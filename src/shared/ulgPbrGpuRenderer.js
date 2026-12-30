// Shared Native WebGPU Cook-Torrance GGX + Complex (n, k) Fresnel PBR Renderer
// (`src/shared/ulgPbrGpuRenderer.js`).
//
// Strictly dogfoods ULG2's `ULG_MATERIAL_PBR_WGSL` (`@ulg/src/visualization/ulgMaterialPbrWgsl.js`)
// and `unifiedAbi.js` structs directly in WGSL with zero Three.js dependency:
//   - Sky Dome (Rayleigh/Mie physical scattering + solar disk)
//   - Solid Chunk/Voxel PBR Pass (per-vertex AO, live temperature Kirchhoff blackbody glow, stress heatmap)
//   - Zero-readback GPU MPM Particle/Debris/Molten Droplet Pass (reads live `world.mpmParticlesBuf`)
//   - Translucent Water/Glass Pass (Fresnel reflection/transmission + animated wave normals)
//   - Depth-Occluded Volumetric FVM Fire/Steam/Smoke Raymarch Pass (reads live `world.fluidReadBuf`)
//   - Optional Wireframe Line Pass (block selection, designations, gizmos)

import { ULG_MATERIAL_PBR_WGSL } from '@ulg/src/visualization/ulgMaterialPbrWgsl.js';
import {
  GPU_BUFFER_USAGE,
  UNIFIED_FLUID_ABI_WGSL,
  UNIFIED_MAT_ROW_WGSL,
  UNIFIED_MPM_ABI_WGSL
} from '@ulg/src/runtime/unified/unifiedAbi.js';

export const SOLID_VERTEX_FLOATS = 12; // pos(3), nrm(3), uv(2), matId(1), ao(1), tempK(1), stress(1)
export const SOLID_VERTEX_BYTES = SOLID_VERTEX_FLOATS * 4;

const CAMERA_UNIFORM_WGSL = /* wgsl */ `
struct FrameUniforms {
  view_proj: mat4x4<f32>,
  inv_view_proj: mat4x4<f32>,
  cam_pos_time: vec4<f32>,   // xyz = camera world pos (m), w = elapsed time (s)
  sun_dir_mode: vec4<f32>,   // xyz = normalized dir TO sun, w = heatmap_mode (0=PBR, 1=stress, 2=thermal)
  sky_zenith: vec4<f32>,     // xyz = zenith linear rgb, w = z_cutaway_y (very large if disabled)
  sky_horizon: vec4<f32>,    // xyz = horizon linear rgb, w = fog_density
  ground_col: vec4<f32>,     // xyz = ground bounce rgb, w = vol_intensity
  viewport: vec4<f32>,       // x = width, y = height, z = near, w = far
};
`;

const SKY_WGSL = /* wgsl */ `
${ULG_MATERIAL_PBR_WGSL}
${CAMERA_UNIFORM_WGSL}

@group(0) @binding(0) var<uniform> fu: FrameUniforms;

struct SkyOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) ndc: vec2<f32>,
};

@vertex
fn vs_sky(@builtin(vertex_index) vid: u32) -> SkyOut {
  let pts = array<vec2<f32>, 3>(
    vec2<f32>(-1.0, -1.0),
    vec2<f32>(3.0, -1.0),
    vec2<f32>(-1.0, 3.0)
  );
  var out: SkyOut;
  out.ndc = pts[vid];
  out.pos = vec4<f32>(pts[vid], 0.99999, 1.0);
  return out;
}

@fragment
fn fs_sky(inp: SkyOut) -> @location(0) vec4<f32> {
  let p_far = fu.inv_view_proj * vec4<f32>(inp.ndc, 1.0, 1.0);
  let world_p = p_far.xyz / max(1.0e-5, p_far.w);
  let rd = normalize(world_p - fu.cam_pos_time.xyz);
  let sun_d = normalize(fu.sun_dir_mode.xyz);
  let up = clamp(rd.y, -1.0, 1.0);
  var col = select(
    mix(fu.sky_horizon.xyz, fu.ground_col.xyz, clamp(-up * 2.5, 0.0, 1.0)),
    mix(fu.sky_horizon.xyz, fu.sky_zenith.xyz, pow(max(0.0, up), 0.55)),
    up >= 0.0
  );
  let mu = max(0.0, dot(rd, sun_d));
  let mie = pow(mu, 16.0) * 0.35 + pow(mu, 220.0) * 3.8;
  col = col + vec3<f32>(1.0, 0.92, 0.78) * mie;
  col = ulg_linear_to_srgb(ulg_aces_filmic(col));
  return vec4<f32>(col, 1.0);
}
`;

const SOLID_VOXEL_WGSL = /* wgsl */ `
${ULG_MATERIAL_PBR_WGSL}
${UNIFIED_MAT_ROW_WGSL}
${CAMERA_UNIFORM_WGSL}

@group(0) @binding(0) var<uniform> fu: FrameUniforms;
@group(0) @binding(1) var<storage, read> materials: array<UnifiedMatRow>;

struct VIn {
  @location(0) pos: vec3<f32>,
  @location(1) nrm: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(3) mat_info: vec4<f32>, // x = mat_id, y = ao, z = temp_k, w = stress_ratio
};

struct VOut {
  @builtin(position) clip_pos: vec4<f32>,
  @location(0) world_pos: vec3<f32>,
  @location(1) nrm: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(3) mat_info: vec4<f32>,
};

fn hash21(p: vec2<f32>) -> f32 {
  var q = fract(p * vec2<f32>(123.34, 456.21));
  q = q + dot(q, q + 45.32);
  return fract(q.x * q.y);
}

fn thermal_palette(t_k: f32) -> vec3<f32> {
  let u = clamp((t_k - 260.0) / 1400.0, 0.0, 1.0);
  if (u < 0.33) { return mix(vec3<f32>(0.05, 0.15, 0.75), vec3<f32>(0.05, 0.75, 0.55), u * 3.0); }
  if (u < 0.66) { return mix(vec3<f32>(0.05, 0.75, 0.55), vec3<f32>(0.95, 0.78, 0.08), (u - 0.33) * 3.0); }
  return mix(vec3<f32>(0.95, 0.78, 0.08), vec3<f32>(1.0, 0.12, 0.04), (u - 0.66) * 3.0);
}

@vertex
fn vs_solid(vin: VIn) -> VOut {
  var out: VOut;
  out.clip_pos = fu.view_proj * vec4<f32>(vin.pos, 1.0);
  out.world_pos = vin.pos;
  out.nrm = vin.nrm;
  out.uv = vin.uv;
  out.mat_info = vin.mat_info;
  return out;
}

@fragment
fn fs_solid(inp: VOut) -> @location(0) vec4<f32> {
  let n_mats = max(1u, arrayLength(&materials));
  let m_idx = min(u32(max(0.0, round(inp.mat_info.x))), n_mats - 1u);
  let mat = materials[m_idx];
  let n = normalize(inp.nrm);
  let v = normalize(fu.cam_pos_time.xyz - inp.world_pos);
  let l = normalize(fu.sun_dir_mode.xyz);

  // Micro-surface procedural variation strictly preserving derived ULG albedo & roughness mean
  let tile_uv = floor(inp.uv * 8.0);
  let micro = (hash21(tile_uv + vec2<f32>(inp.mat_info.x * 7.3, 1.9)) - 0.5) * 0.12;
  let edge_u = min(fract(inp.uv.x), 1.0 - fract(inp.uv.x));
  let edge_v = min(fract(inp.uv.y), 1.0 - fract(inp.uv.y));
  let bevel = smoothstep(0.0, 0.045, min(edge_u, edge_v));
  var albedo_lin = clamp(mat.pbr0.xyz * (1.0 + micro * (0.9 - mat.pbr0.w * 0.6)) * mix(0.86, 1.0, bevel), vec3<f32>(0.015), vec3<f32>(0.98));
  let metallic = clamp(mat.pbr0.w, 0.0, 1.0);
  let roughness = clamp(mat.pbr1.w + micro * 0.25, 0.06, 0.98);
  let f0_rgb = mat.pbr1.xyz;
  let temp_k = inp.mat_info.z;
  let stress = clamp(inp.mat_info.w, 0.0, 1.5);
  let t_melt = max(250.0, mat.thermo.x);
  let ao = clamp(inp.mat_info.y, 0.25, 1.0);

  // Ice vs liquid visual darkening for frozen H2O below T_melt (derived from ULG T_melt)
  if (t_melt < 300.0 && temp_k < t_melt) {
    albedo_lin = mix(albedo_lin, vec3<f32>(0.55, 0.72, 0.92), 0.55);
  }

  // Optional structural stress / thermal heatmap mode
  let hm_mode = fu.sun_dir_mode.w;
  if (hm_mode > 0.5 && hm_mode < 1.5) {
    let sc = mix(vec3<f32>(0.10, 0.62, 0.24), mix(vec3<f32>(0.96, 0.78, 0.08), vec3<f32>(0.96, 0.12, 0.08), clamp((stress - 0.55) / 0.45, 0.0, 1.0)), clamp(stress / 0.6, 0.0, 1.0));
    albedo_lin = mix(albedo_lin, sc, 0.72);
  } else if (hm_mode >= 1.5) {
    albedo_lin = mix(albedo_lin, thermal_palette(temp_k), 0.80);
  }

  var col = ulg_pbr_direct(n, v, l, albedo_lin, f0_rgb, metallic, roughness, vec3<f32>(2.85, 2.72, 2.48));
  col = col + ulg_pbr_env_hemi(n, v, albedo_lin, f0_rgb, metallic, roughness, fu.sky_zenith.xyz, fu.sky_horizon.xyz, fu.ground_col.xyz) * ao;

  // Real Kirchhoff blackbody incandescence from voxel temperature (magma, forged ore, blast-heated walls)
  col = col + ulg_thermal_emission_lin(temp_k, 0.0);

  // Subtle molten surface darkening when rocky/silicate material exceeds T_melt
  if (temp_k > t_melt && t_melt > 700.0 && metallic < 0.5) {
    col = col + ulg_planck_emission_lin(max(temp_k, 1380.0)) * 0.45;
  }

  // Exponential distance atmospheric haze
  let dist = length(inp.world_pos - fu.cam_pos_time.xyz);
  let fog_f = 1.0 - exp(-dist * max(0.0, fu.sky_horizon.w));
  col = mix(col, fu.sky_horizon.xyz * 0.85, clamp(fog_f, 0.0, 0.82));

  return vec4<f32>(ulg_linear_to_srgb(ulg_aces_filmic(col)), 1.0);
}

@fragment
fn fs_translucent(inp: VOut) -> @location(0) vec4<f32> {
  let n_mats = max(1u, arrayLength(&materials));
  let m_idx = min(u32(max(0.0, round(inp.mat_info.x))), n_mats - 1u);
  let mat = materials[m_idx];
  let t = fu.cam_pos_time.w;
  var n = normalize(inp.nrm);
  let t_melt = max(250.0, mat.thermo.x);
  let is_liquid = inp.mat_info.z >= t_melt && t_melt < 350.0;
  if (is_liquid && abs(n.y) > 0.5) {
    let wx = sin(inp.world_pos.x * 2.1 + t * 2.4) * 0.06 + cos(inp.world_pos.z * 3.3 - t * 1.9) * 0.04;
    let wz = cos(inp.world_pos.z * 2.2 + t * 2.1) * 0.06 + sin(inp.world_pos.x * 2.9 + t * 1.7) * 0.04;
    n = normalize(vec3<f32>(wx, n.y, wz));
  }
  let v = normalize(fu.cam_pos_time.xyz - inp.world_pos);
  let l = normalize(fu.sun_dir_mode.xyz);
  let ndv = max(0.0, dot(n, v));
  let f = ulg_fresnel_schlick(ndv, mat.pbr1.xyz);
  let rough_tr = select(0.14, 0.07, is_liquid);
  var col = ulg_pbr_direct(n, v, l, mat.pbr0.xyz, mat.pbr1.xyz, 0.0, rough_tr, vec3<f32>(2.9, 2.75, 2.5));
  col = col + ulg_pbr_env_hemi(n, v, mat.pbr0.xyz, mat.pbr1.xyz, 0.0, rough_tr, fu.sky_zenith.xyz, fu.sky_horizon.xyz, fu.ground_col.xyz);
  let alpha = clamp(select(0.42, 0.56, !is_liquid) + f.r * 0.45, 0.25, 0.90);
  return vec4<f32>(ulg_linear_to_srgb(ulg_aces_filmic(col)), alpha);
}
`;

const MPM_PARTICLE_WGSL = /* wgsl */ `
${ULG_MATERIAL_PBR_WGSL}
${UNIFIED_MAT_ROW_WGSL}
${UNIFIED_MPM_ABI_WGSL}
${CAMERA_UNIFORM_WGSL}

@group(0) @binding(0) var<uniform> fu: FrameUniforms;
@group(0) @binding(1) var<storage, read> materials: array<UnifiedMatRow>;
@group(0) @binding(2) var<storage, read> particles: array<UnifiedMpmParticle>;
@group(0) @binding(3) var<storage, read> mpm_meta: array<UnifiedMpmMeta>;

struct POut {
  @builtin(position) clip_pos: vec4<f32>,
  @location(0) local_uv: vec2<f32>,
  @location(1) world_pos: vec3<f32>,
  @location(2) center_pos: vec3<f32>,
  @location(3) mat_temp: vec4<f32>, // x = mat_id, y = temp_k, z = melt_frac, w = damage
  @location(4) radius_v: vec4<f32>, // x = radius, yzw = velocity
};

@vertex
fn vs_mpm(@builtin(vertex_index) vid: u32, @builtin(instance_index) iid: u32) -> POut {
  var out: POut;
  let p = particles[iid];
  let mass = p.pos_m.w;
  if (!(mass > 1.0e-5) || p.pos_m.y > fu.sky_zenith.w + 0.5) {
    out.clip_pos = vec4<f32>(2.0, 2.0, 2.0, 1.0);
    out.local_uv = vec2<f32>(0.0);
    out.world_pos = vec3<f32>(0.0);
    out.center_pos = vec3<f32>(0.0);
    out.mat_temp = vec4<f32>(0.0);
    out.radius_v = vec4<f32>(0.0);
    return out;
  }

  let corners = array<vec2<f32>, 6>(
    vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, -1.0), vec2<f32>(1.0, 1.0),
    vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, 1.0), vec2<f32>(-1.0, 1.0)
  );
  let uv = corners[vid];
  let center = p.pos_m.xyz;
  let rad = clamp(p.f2_r.w * 1.15, 0.08, 0.65);

  let to_cam = normalize(fu.cam_pos_time.xyz - center);
  let up_ref = select(vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(1.0, 0.0, 0.0), abs(to_cam.y) > 0.95);
  let right = normalize(cross(up_ref, to_cam));
  let up = normalize(cross(to_cam, right));
  let wp = center + (right * uv.x + up * uv.y) * rad;

  let mt = mpm_meta[iid];
  out.clip_pos = fu.view_proj * vec4<f32>(wp, 1.0);
  out.local_uv = uv;
  out.world_pos = wp;
  out.center_pos = center;
  out.mat_temp = vec4<f32>(f32(mt.mat_id), p.c2_t.w, p.c0_mf.w, p.c1_dm.w);
  out.radius_v = vec4<f32>(rad, p.vel_v0.x, p.vel_v0.y, p.vel_v0.z);
  return out;
}

@fragment
fn fs_mpm(inp: POut) -> @location(0) vec4<f32> {
  let r2 = dot(inp.local_uv, inp.local_uv);
  if (r2 > 1.0) { discard; }
  let z_sph = sqrt(max(0.0, 1.0 - r2));
  let to_cam = normalize(fu.cam_pos_time.xyz - inp.center_pos);
  let up_ref = select(vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(1.0, 0.0, 0.0), abs(to_cam.y) > 0.95);
  let right = normalize(cross(up_ref, to_cam));
  let up = normalize(cross(to_cam, right));
  let n = normalize(right * inp.local_uv.x + up * inp.local_uv.y + to_cam * z_sph);
  let l = normalize(fu.sun_dir_mode.xyz);

  let m_idx = min(u32(max(0.0, round(inp.mat_temp.x))), max(1u, arrayLength(&materials)) - 1u);
  let mat = materials[m_idx];
  let temp_k = inp.mat_temp.y;
  let melt_f = clamp(inp.mat_temp.z, 0.0, 1.0);
  let dmg = clamp(inp.mat_temp.w, 0.0, 1.0);

  let rough = clamp(mix(mat.pbr1.w, 0.09, melt_f), 0.06, 0.95);
  let albedo = mat.pbr0.xyz * mix(1.0, 0.72, dmg * 0.65);
  var col = ulg_pbr_direct(n, to_cam, l, albedo, mat.pbr1.xyz, mat.pbr0.w, rough, vec3<f32>(2.9, 2.75, 2.5));
  col = col + ulg_pbr_env_hemi(n, to_cam, albedo, mat.pbr1.xyz, mat.pbr0.w, rough, fu.sky_zenith.xyz, fu.sky_horizon.xyz, fu.ground_col.xyz);
  col = col + ulg_thermal_emission_lin(temp_k, 0.0);
  return vec4<f32>(ulg_linear_to_srgb(ulg_aces_filmic(col)), 1.0);
}
`;

const FVM_VOL_WGSL = /* wgsl */ `
${ULG_MATERIAL_PBR_WGSL}
${UNIFIED_FLUID_ABI_WGSL}
${CAMERA_UNIFORM_WGSL}

@group(0) @binding(0) var<uniform> fu: FrameUniforms;
@group(0) @binding(1) var<uniform> fgrid: ActiveGridHeader;
@group(0) @binding(2) var<storage, read> fluid_cells: array<UnifiedFluidCell>;
@group(0) @binding(3) var scene_depth: texture_depth_2d;

struct VOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) ndc: vec2<f32>,
};

@vertex
fn vs_vol(@builtin(vertex_index) vid: u32) -> VOut {
  let pts = array<vec2<f32>, 3>(
    vec2<f32>(-1.0, -1.0),
    vec2<f32>(3.0, -1.0),
    vec2<f32>(-1.0, 3.0)
  );
  var out: VOut;
  out.ndc = pts[vid];
  out.pos = vec4<f32>(pts[vid], 0.0, 1.0);
  return out;
}

fn ray_aabb(ro: vec3<f32>, rd: vec3<f32>, bmin: vec3<f32>, bmax: vec3<f32>) -> vec2<f32> {
  let inv = vec3<f32>(1.0) / select(rd, vec3<f32>(1.0e-5), abs(rd) < vec3<f32>(1.0e-5));
  let t0 = (bmin - ro) * inv;
  let t1 = (bmax - ro) * inv;
  let tmin = max(max(min(t0.x, t1.x), min(t0.y, t1.y)), min(t0.z, t1.z));
  let tmax = min(min(max(t0.x, t1.x), max(t0.y, t1.y)), max(t0.z, t1.z));
  return vec2<f32>(max(0.0, tmin), tmax);
}

@fragment
fn fs_vol(inp: VOut) -> @location(0) vec4<f32> {
  if (fu.ground_col.w <= 0.001) { discard; }
  let ro = fu.cam_pos_time.xyz;
  let p_far = fu.inv_view_proj * vec4<f32>(inp.ndc, 1.0, 1.0);
  let rd = normalize(p_far.xyz / max(1.0e-5, p_far.w) - ro);

  let bmin = fgrid.origin_dt.xyz;
  let bmax = bmin + vec3<f32>(f32(fgrid.dims.x), f32(fgrid.dims.y), f32(fgrid.dims.z)) * fgrid.spacing_g.xyz;
  let hit = ray_aabb(ro, rd, bmin, bmax);
  if (hit.y <= hit.x) { discard; }

  // Linear depth occlusion against opaque scene geometry
  let px = vec2<i32>(clamp(inp.pos.xy, vec2<f32>(0.0), fu.viewport.xy - vec2<f32>(1.0)));
  let d_val = textureLoad(scene_depth, px, 0);
  var t_max = hit.y;
  if (d_val < 0.99999) {
    let p_occ = fu.inv_view_proj * vec4<f32>(inp.ndc, d_val, 1.0);
    let occ_dist = length(p_occ.xyz / max(1.0e-5, p_occ.w) - ro);
    t_max = min(t_max, occ_dist);
  }
  if (t_max <= hit.x) { discard; }

  let steps = 32;
  let step_len = (t_max - hit.x) / f32(steps);
  var acc_rgb = vec3<f32>(0.0);
  var trans = 1.0;

  let nx = i32(fgrid.dims.x);
  let ny = i32(fgrid.dims.y);
  let nz = i32(fgrid.dims.z);
  let cell_inv = vec3<f32>(1.0) / max(vec3<f32>(1.0e-4), fgrid.spacing_g.xyz);

  // Per-pixel hash jitter breaks raymarch banding into soft volumetric plumes
  let jitter = fract(sin(dot(inp.pos.xy, vec2<f32>(12.9898, 78.233)) + fu.cam_pos_time.w * 3.17) * 43758.5453);

  for (var s = 0; s < steps; s = s + 1) {
    let t = hit.x + (f32(s) + jitter) * step_len;
    let wp = ro + rd * t;
    let uvw = (wp - bmin) * cell_inv - vec3<f32>(0.5);
    let base = vec3<i32>(floor(uvw));
    let frac = clamp(uvw - floor(uvw), vec3<f32>(0.0), vec3<f32>(1.0));

    // Trilinear sample across the 8 surrounding FVM cell centers to eliminate voxel box edges
    var temp_k = 0.0;
    var smoke_acc = 0.0;
    for (var dz = 0; dz <= 1; dz = dz + 1) {
      let wz = select(1.0 - frac.z, frac.z, dz == 1);
      let iz = u32(clamp(base.z + dz, 0, nz - 1));
      for (var dy = 0; dy <= 1; dy = dy + 1) {
        let wy = select(1.0 - frac.y, frac.y, dy == 1);
        let iy = u32(clamp(base.y + dy, 0, ny - 1));
        for (var dx = 0; dx <= 1; dx = dx + 1) {
          let wx = select(1.0 - frac.x, frac.x, dx == 1);
          let ix = u32(clamp(base.x + dx, 0, nx - 1));
          let ci = (iz * u32(ny) + iy) * u32(nx) + ix;
          let fc = fluid_cells[ci];
          let w = wx * wy * wz;
          temp_k = temp_k + fc.prim.y * w;
          smoke_acc = smoke_acc + clamp(fc.cons1.y, 0.0, 2.0) * w;
        }
      }
    }

    // Soft edge fade near domain walls so open plumes never clip into flat rectangles
    let edge_lo = (wp - bmin) / max(vec3<f32>(0.1), fgrid.spacing_g.xyz);
    let edge_hi = (bmax - wp) / max(vec3<f32>(0.1), fgrid.spacing_g.xyz);
    let edge_fade = clamp(min(min(edge_lo.x, edge_lo.y), min(edge_lo.z, min(edge_hi.x, min(edge_hi.y, edge_hi.z)))), 0.0, 1.0);

    let smoke = smoothstep(0.08, 0.95, smoke_acc) * edge_fade;
    let hot_f = smoothstep(370.0, 950.0, temp_k) * edge_fade;
    let density = (smoke * 0.24 + hot_f * 0.72) * fu.ground_col.w;
    if (density > 0.01) {
      let em = ulg_planck_emission_lin(max(temp_k, 900.0)) * hot_f * 1.8;
      let sc = vec3<f32>(0.52, 0.50, 0.48) * smoke * 0.28;
      let src_rgb = em + sc;
      let alpha_s = 1.0 - exp(-density * step_len * 0.34);
      acc_rgb = acc_rgb + trans * src_rgb * alpha_s;
      trans = trans * (1.0 - alpha_s);
      if (trans < 0.05) { break; }
    }
  }
  let alpha = clamp(1.0 - trans, 0.0, 0.85);
  if (alpha < 0.01) { discard; }
  return vec4<f32>(ulg_linear_to_srgb(ulg_aces_filmic(acc_rgb)), alpha);
}
`;

const LINE_WGSL = /* wgsl */ `
${CAMERA_UNIFORM_WGSL}
@group(0) @binding(0) var<uniform> fu: FrameUniforms;

struct LIn {
  @location(0) pos: vec3<f32>,
  @location(1) col: vec4<f32>,
};
struct LOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) col: vec4<f32>,
};
@vertex
fn vs_line(vin: LIn) -> LOut {
  var out: LOut;
  out.pos = fu.view_proj * vec4<f32>(vin.pos, 1.0);
  out.col = vin.col;
  return out;
}
@fragment
fn fs_line(inp: LOut) -> @location(0) vec4<f32> {
  return inp.col;
}
`;

const DEPTH_OCCLUDER_WGSL = /* wgsl */ `
${CAMERA_UNIFORM_WGSL}
@group(0) @binding(0) var<uniform> fu: FrameUniforms;
@vertex
fn vs_occ(@location(0) pos: vec3<f32>) -> @builtin(position) vec4<f32> {
  return fu.view_proj * vec4<f32>(pos, 1.0);
}
@fragment
fn fs_occ() -> @location(0) vec4<f32> {
  return vec4<f32>(0.0);
}
`;

export function createUlgPbrGpuRenderer(device, format, physicsWorld, {
  transparentCanvas = false,
  enableSky = true,
  label = 'ulg-pbr-renderer'
} = {}) {
  const frameBuf = device.createBuffer({
    label: `${label}-frame-uniform`,
    size: 256,
    usage: GPU_BUFFER_USAGE.UNIFORM | GPU_BUFFER_USAGE.COPY_DST
  });

  const world = physicsWorld.world;

  // Sky pipeline
  const skyMod = device.createShaderModule({ label: `${label}-sky`, code: SKY_WGSL });
  const skyBgl = device.createBindGroupLayout({
    entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } }]
  });
  const skyPipe = device.createRenderPipeline({
    label: `${label}-sky-pipe`,
    layout: device.createPipelineLayout({ bindGroupLayouts: [skyBgl] }),
    vertex: { module: skyMod, entryPoint: 'vs_sky' },
    fragment: { module: skyMod, entryPoint: 'fs_sky', targets: [{ format }] },
    depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'always' },
    primitive: { topology: 'triangle-list' }
  });
  const skyBg = device.createBindGroup({
    layout: skyBgl,
    entries: [{ binding: 0, resource: { buffer: frameBuf } }]
  });

  // Solid & Translucent voxel/mesh pipelines
  const solidMod = device.createShaderModule({ label: `${label}-solid`, code: SOLID_VOXEL_WGSL });
  const solidBgl = device.createBindGroupLayout({
    entries: [
      { binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } },
      { binding: 1, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'read-only-storage' } }
    ]
  });
  const solidVertLayout = [{
    arrayStride: SOLID_VERTEX_BYTES,
    attributes: [
      { shaderLocation: 0, offset: 0, format: 'float32x3' },
      { shaderLocation: 1, offset: 12, format: 'float32x3' },
      { shaderLocation: 2, offset: 24, format: 'float32x2' },
      { shaderLocation: 3, offset: 32, format: 'float32x4' }
    ]
  }];
  const solidPipe = device.createRenderPipeline({
    label: `${label}-solid-pipe`,
    layout: device.createPipelineLayout({ bindGroupLayouts: [solidBgl] }),
    vertex: { module: solidMod, entryPoint: 'vs_solid', buffers: solidVertLayout },
    fragment: { module: solidMod, entryPoint: 'fs_solid', targets: [{ format }] },
    depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
    primitive: { topology: 'triangle-list', cullMode: 'back' }
  });
  const translucentPipe = device.createRenderPipeline({
    label: `${label}-translucent-pipe`,
    layout: device.createPipelineLayout({ bindGroupLayouts: [solidBgl] }),
    vertex: { module: solidMod, entryPoint: 'vs_solid', buffers: solidVertLayout },
    fragment: {
      module: solidMod,
      entryPoint: 'fs_translucent',
      targets: [{
        format,
        blend: {
          color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha', operation: 'add' },
          alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' }
        }
      }]
    },
    depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less' },
    primitive: { topology: 'triangle-list', cullMode: 'none' }
  });
  const solidBg = device.createBindGroup({
    layout: solidBgl,
    entries: [
      { binding: 0, resource: { buffer: frameBuf } },
      { binding: 1, resource: { buffer: world.materialBuf } }
    ]
  });

  // Depth-only occluder pipeline (used by ULG-Quake WebGPU overlay over Three.js canvas)
  const occMod = device.createShaderModule({ label: `${label}-occ`, code: DEPTH_OCCLUDER_WGSL });
  const occPipe = device.createRenderPipeline({
    label: `${label}-occ-pipe`,
    layout: device.createPipelineLayout({ bindGroupLayouts: [skyBgl] }),
    vertex: {
      module: occMod,
      entryPoint: 'vs_occ',
      buffers: [{ arrayStride: 12, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }] }]
    },
    fragment: {
      module: occMod,
      entryPoint: 'fs_occ',
      targets: [{ format, writeMask: 0 }]
    },
    depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
    primitive: { topology: 'triangle-list', cullMode: 'none' }
  });

  // Live MPM Particle/Debris/Molten Droplet pipeline (zero CPU readback!)
  const mpmMod = device.createShaderModule({ label: `${label}-mpm`, code: MPM_PARTICLE_WGSL });
  const mpmBgl = device.createBindGroupLayout({
    entries: [
      { binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } },
      { binding: 1, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'read-only-storage' } },
      { binding: 2, visibility: GPUShaderStage.VERTEX, buffer: { type: 'read-only-storage' } },
      { binding: 3, visibility: GPUShaderStage.VERTEX, buffer: { type: 'read-only-storage' } }
    ]
  });
  const mpmPipe = device.createRenderPipeline({
    label: `${label}-mpm-pipe`,
    layout: device.createPipelineLayout({ bindGroupLayouts: [mpmBgl] }),
    vertex: { module: mpmMod, entryPoint: 'vs_mpm' },
    fragment: { module: mpmMod, entryPoint: 'fs_mpm', targets: [{ format }] },
    depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
    primitive: { topology: 'triangle-list', cullMode: 'none' }
  });
  const mpmBg = device.createBindGroup({
    layout: mpmBgl,
    entries: [
      { binding: 0, resource: { buffer: frameBuf } },
      { binding: 1, resource: { buffer: world.materialBuf } },
      { binding: 2, resource: { buffer: world.mpmParticlesBuf } },
      { binding: 3, resource: { buffer: world.mpmMetaBuf } }
    ]
  });

  // Depth-occluded Volumetric FVM raymarch pipeline
  const volMod = device.createShaderModule({ label: `${label}-vol`, code: FVM_VOL_WGSL });
  const volBgl = device.createBindGroupLayout({
    entries: [
      { binding: 0, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } },
      { binding: 1, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } },
      { binding: 2, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'read-only-storage' } },
      { binding: 3, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'depth' } }
    ]
  });
  const volPipe = device.createRenderPipeline({
    label: `${label}-vol-pipe`,
    layout: device.createPipelineLayout({ bindGroupLayouts: [volBgl] }),
    vertex: { module: volMod, entryPoint: 'vs_vol' },
    fragment: {
      module: volMod,
      entryPoint: 'fs_vol',
      targets: [{
        format,
        blend: {
          color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha', operation: 'add' },
          alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' }
        }
      }]
    },
    primitive: { topology: 'triangle-list' }
  });

  // Wireframe / Selection / Designation Line pipeline
  const lineMod = device.createShaderModule({ label: `${label}-line`, code: LINE_WGSL });
  const linePipe = device.createRenderPipeline({
    label: `${label}-line-pipe`,
    layout: device.createPipelineLayout({ bindGroupLayouts: [skyBgl] }),
    vertex: {
      module: lineMod,
      entryPoint: 'vs_line',
      buffers: [{
        arrayStride: 28,
        attributes: [
          { shaderLocation: 0, offset: 0, format: 'float32x3' },
          { shaderLocation: 1, offset: 12, format: 'float32x4' }
        ]
      }]
    },
    fragment: {
      module: lineMod,
      entryPoint: 'fs_line',
      targets: [{
        format,
        blend: {
          color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha', operation: 'add' },
          alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' }
        }
      }]
    },
    depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less-equal' },
    primitive: { topology: 'line-list' }
  });

  let depthTex = null;
  let depthView = null;
  let depthW = 0;
  let depthH = 0;
  let volBgA = null;
  let volBgB = null;

  function ensureDepth(w, h) {
    const iw = Math.max(1, w | 0);
    const ih = Math.max(1, h | 0);
    if (depthTex && depthW === iw && depthH === ih) return;
    if (depthTex) {
      try { depthTex.destroy(); } catch {}
    }
    depthW = iw;
    depthH = ih;
    depthTex = device.createTexture({
      label: `${label}-depth`,
      size: [iw, ih],
      format: 'depth24plus',
      usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING
    });
    depthView = depthTex.createView();
    volBgA = device.createBindGroup({
      layout: volBgl,
      entries: [
        { binding: 0, resource: { buffer: frameBuf } },
        { binding: 1, resource: { buffer: world.gridHeaderBuf } },
        { binding: 2, resource: { buffer: world.fluidBufA } },
        { binding: 3, resource: depthView }
      ]
    });
    volBgB = device.createBindGroup({
      layout: volBgl,
      entries: [
        { binding: 0, resource: { buffer: frameBuf } },
        { binding: 1, resource: { buffer: world.gridHeaderBuf } },
        { binding: 2, resource: { buffer: world.fluidBufB } },
        { binding: 3, resource: depthView }
      ]
    });
  }

  const uniformF32 = new Float32Array(64);

  function renderFrame({
    colorView,
    width,
    height,
    viewProj,
    invViewProj,
    cameraPos,
    timeS = 0,
    sunDir = [0.55, 0.72, 0.42],
    heatmapMode = 0,
    cutawayMaxY = 1e6,
    fogDensity = 0.0085,
    volIntensity = 1.0,
    skyZenith = [0.11, 0.28, 0.68],
    skyHorizon = [0.62, 0.76, 0.92],
    groundCol = [0.16, 0.14, 0.12],
    opaqueMeshes = [],      // [{ vertexBuf, indexBuf, indexCount, vertexCount, indexFormat }]
    translucentMeshes = [],
    occluderMeshes = [],    // [{ vertexBuf, vertexCount }]
    lineBuffer = null,      // { buffer, vertexCount }
    drawMpm = true,
    drawVolumetric = true
  }) {
    ensureDepth(width, height);
    uniformF32.set(viewProj, 0);
    uniformF32.set(invViewProj, 16);
    uniformF32[32] = cameraPos[0]; uniformF32[33] = cameraPos[1]; uniformF32[34] = cameraPos[2]; uniformF32[35] = timeS;
    uniformF32[36] = sunDir[0]; uniformF32[37] = sunDir[1]; uniformF32[38] = sunDir[2]; uniformF32[39] = heatmapMode;
    uniformF32[40] = skyZenith[0]; uniformF32[41] = skyZenith[1]; uniformF32[42] = skyZenith[2]; uniformF32[43] = cutawayMaxY;
    uniformF32[44] = skyHorizon[0]; uniformF32[45] = skyHorizon[1]; uniformF32[46] = skyHorizon[2]; uniformF32[47] = fogDensity;
    uniformF32[48] = groundCol[0]; uniformF32[49] = groundCol[1]; uniformF32[50] = groundCol[2]; uniformF32[51] = volIntensity;
    uniformF32[52] = width; uniformF32[53] = height; uniformF32[54] = 0.1; uniformF32[55] = 400.0;
    device.queue.writeBuffer(frameBuf, 0, uniformF32);

    const enc = device.createCommandEncoder({ label: `${label}-render` });
    const clearColor = transparentCanvas
      ? { r: 0, g: 0, b: 0, a: 0 }
      : { r: skyHorizon[0] * 0.6, g: skyHorizon[1] * 0.6, b: skyHorizon[2] * 0.6, a: 1 };

    const pass = enc.beginRenderPass({
      colorAttachments: [{
        view: colorView,
        loadOp: 'clear',
        storeOp: 'store',
        clearValue: clearColor
      }],
      depthStencilAttachment: {
        view: depthView,
        depthLoadOp: 'clear',
        depthStoreOp: 'store',
        depthClearValue: 1.0
      }
    });

    if (enableSky && !transparentCanvas) {
      pass.setPipeline(skyPipe);
      pass.setBindGroup(0, skyBg);
      pass.draw(3);
    }

    if (occluderMeshes.length > 0) {
      pass.setPipeline(occPipe);
      pass.setBindGroup(0, skyBg);
      for (const m of occluderMeshes) {
        if (!m || !m.vertexBuf || m.vertexCount <= 0) continue;
        pass.setVertexBuffer(0, m.vertexBuf);
        pass.draw(m.vertexCount);
      }
    }

    if (opaqueMeshes.length > 0) {
      pass.setPipeline(solidPipe);
      pass.setBindGroup(0, solidBg);
      for (const m of opaqueMeshes) {
        if (!m || !m.vertexBuf) continue;
        pass.setVertexBuffer(0, m.vertexBuf);
        if (m.indexBuf && m.indexCount > 0) {
          pass.setIndexBuffer(m.indexBuf, m.indexFormat || 'uint32');
          pass.drawIndexed(m.indexCount);
        } else if (m.vertexCount > 0) {
          pass.draw(m.vertexCount);
        }
      }
    }

    if (drawMpm && world.mpmCapacity > 0 && physicsWorld.getTelemetry().totalSpawned > 0) {
      pass.setPipeline(mpmPipe);
      pass.setBindGroup(0, mpmBg);
      pass.draw(6, world.mpmCapacity);
    }

    if (translucentMeshes.length > 0) {
      pass.setPipeline(translucentPipe);
      pass.setBindGroup(0, solidBg);
      for (const m of translucentMeshes) {
        if (!m || !m.vertexBuf) continue;
        pass.setVertexBuffer(0, m.vertexBuf);
        if (m.indexBuf && m.indexCount > 0) {
          pass.setIndexBuffer(m.indexBuf, m.indexFormat || 'uint32');
          pass.drawIndexed(m.indexCount);
        } else if (m.vertexCount > 0) {
          pass.draw(m.vertexCount);
        }
      }
    }

    if (lineBuffer && lineBuffer.buffer && lineBuffer.vertexCount > 0) {
      pass.setPipeline(linePipe);
      pass.setBindGroup(0, skyBg);
      pass.setVertexBuffer(0, lineBuffer.buffer);
      pass.draw(lineBuffer.vertexCount);
    }
    pass.end();

    // Depth-occluded Volumetric FVM Fluid/Fire/Steam pass
    if (drawVolumetric && volIntensity > 0.001 && volBgA && volBgB) {
      const vPass = enc.beginRenderPass({
        colorAttachments: [{
          view: colorView,
          loadOp: 'load',
          storeOp: 'store'
        }]
      });
      vPass.setPipeline(volPipe);
      vPass.setBindGroup(0, world.fluidPing === 0 ? volBgA : volBgB);
      vPass.draw(3);
      vPass.end();
    }

    device.queue.submit([enc.finish()]);
  }

  function dispose() {
    try { frameBuf.destroy(); } catch {}
    try { depthTex?.destroy?.(); } catch {}
  }

  return { renderFrame, dispose, frameBuf };
}

// Column-major matrix helpers shared by native WebGPU games (WebGPU clip Z in [0, 1])
export function mat4PerspectiveWebGpu(fovYRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovYRad * 0.5);
  const out = new Float32Array(16);
  out[0] = f / Math.max(1e-4, aspect);
  out[5] = f;
  out[10] = far / (near - far);
  out[11] = -1.0;
  out[14] = (far * near) / (near - far);
  return out;
}

export function mat4LookAt(eye, target, up = [0, 1, 0]) {
  let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
  let zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl; zy /= zl; zz /= zl;
  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  let xl = Math.hypot(xx, xy, xz) || 1;
  xx /= xl; xy /= xl; xz /= xl;
  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;
  const out = new Float32Array(16);
  out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
  out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
  out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
  out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[15] = 1;
  return out;
}

export function mat4Mul(a, b) {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col += 1) {
    const b0 = b[col * 4 + 0], b1 = b[col * 4 + 1], b2 = b[col * 4 + 2], b3 = b[col * 4 + 3];
    out[col * 4 + 0] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

export function mat4Invert(m) {
  const inv = new Float32Array(16);
  const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3];
  const a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7];
  const a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11];
  const a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];
  const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10;
  const b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12;
  const b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30;
  const b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
  let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
  if (!Number.isFinite(det) || Math.abs(det) < 1e-12) return inv;
  det = 1.0 / det;
  inv[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det;
  inv[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
  inv[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det;
  inv[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
  inv[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det;
  inv[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
  inv[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det;
  inv[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
  inv[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det;
  inv[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
  inv[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det;
  inv[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
  inv[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det;
  inv[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
  inv[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det;
  inv[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
  return inv;
}
