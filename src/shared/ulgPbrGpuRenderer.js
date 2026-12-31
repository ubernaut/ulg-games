// Shared Native WebGPU Cook-Torrance GGX + Complex (n, k) Fresnel PBR Renderer
// (`src/shared/ulgPbrGpuRenderer.js`).
//
// Strictly consumes ULG2's canonical visualization & shader libraries:
//   - `ULG_MATERIAL_PBR_WGSL` (`@ulg/src/visualization/ulgMaterialPbrWgsl.js`)
//   - `createFacetedShardGeometry` (`@ulg/src/visualization/ulgFacetedShardGeometry.js`)
//   - `buildGgxPrefilteredLatlongMips` (`@ulg/src/visualization/nativeEnvironmentPrefilter.js`)
//   - `ULG_NATIVE_REFRACTION_TRANSPORT_WGSL` (`@ulg/src/visualization/nativeRefractionTransportWgsl.js`)
//   - `buildEmSensorWgsl`, `EM_SENSOR_PRESETS`, `resolveEmSensorPreset` (`@ulg/src/visualization/ulgEmSpectrumWgsl.js`)
//
// Features:
//   - Sky Dome (Rayleigh/Mie scattering + solar disk + GGX IBL latlong prefilter)
//   - 2048x2048 Directional Soft Shadow Map (3x3 PCF with normal-slope bias)
//   - Triplanar procedural PBR surface micro-detail driven by ULG metallic/roughness/rho0
//   - Zero-readback instanced 3D faceted cleavage debris shards with tumble & Kirchhoff glow
//   - Screen-space Beer-Lambert refractive water & glass with animated waves & depth foam
//   - Depth-occluded trilinear jittered volumetric FVM fire/steam/smoke raymarching
//   - Full ULG2 EM-spectrum visor (`vis`, `ir`, `jwst`, `uv`, `xray`, `radio`, `cmb`)

import { ULG_MATERIAL_PBR_WGSL } from '@ulg/src/visualization/ulgMaterialPbrWgsl.js';
import { createFacetedShardGeometry } from '@ulg/src/visualization/ulgFacetedShardGeometry.js';
import { buildGgxPrefilteredLatlongMips } from '@ulg/src/visualization/nativeEnvironmentPrefilter.js';
import { ULG_NATIVE_REFRACTION_TRANSPORT_WGSL } from '@ulg/src/visualization/nativeRefractionTransportWgsl.js';
import {
  EM_SENSOR_PRESETS,
  buildEmSensorWgsl,
  createDefaultEmSensorState,
  packEmSensorUniformVec4,
  resolveEmSensorPreset
} from '@ulg/src/visualization/ulgEmSpectrumWgsl.js';
import {
  GPU_BUFFER_USAGE,
  UNIFIED_FLUID_ABI_WGSL,
  UNIFIED_MAT_ROW_WGSL,
  UNIFIED_MPM_ABI_WGSL
} from '@ulg/src/runtime/unified/unifiedAbi.js';

export const SOLID_VERTEX_FLOATS = 12; // pos(3), nrm(3), uv(2), matId(1), ao(1), tempK(1), stress(1)
export const SOLID_VERTEX_BYTES = SOLID_VERTEX_FLOATS * 4;
export { EM_SENSOR_PRESETS, resolveEmSensorPreset };

const EM_WGSL = buildEmSensorWgsl('fu.em_sensor');
const SHADOW_MAP_SIZE = 2048;
export const FRAME_UNIFORM_FLOATS = 152; // 152 floats = 608 B FrameUniforms struct
export const FRAME_UNIFORM_BYTES = FRAME_UNIFORM_FLOATS * 4;
export const FRAME_UNIFORM_EYE_RECT_OFFSET = 148;

/** Validate & clip a render viewport strictly before allocating targets (rejects BigInt/DataView/booleans/strings). */
export function validateRenderViewport(viewport, width, height) {
  const w = Math.floor(width);
  const h = Math.floor(height);
  if (viewport === null || viewport === undefined) return { ok: true, useVp: false, vx: 0, vy: 0, vw: w, vh: h };
  const isSupportedSeq = Array.isArray(viewport) || (
    ArrayBuffer.isView(viewport) &&
    !(viewport instanceof BigInt64Array) &&
    !(viewport instanceof BigUint64Array) &&
    !(viewport instanceof DataView)
  );
  if (!isSupportedSeq || viewport.length !== 4) return { ok: false };
  const r0 = viewport[0], r1 = viewport[1], r2 = viewport[2], r3 = viewport[3];
  if (
    typeof r0 !== 'number' || typeof r1 !== 'number' || typeof r2 !== 'number' || typeof r3 !== 'number' ||
    !Number.isFinite(r0) || !Number.isFinite(r1) || !Number.isFinite(r2) || !Number.isFinite(r3) ||
    r2 <= 0 || r3 <= 0
  ) {
    return { ok: false };
  }
  const x0 = Math.max(0, Math.floor(r0));
  const y0 = Math.max(0, Math.floor(r1));
  const x1 = Math.min(w, Math.floor(r0 + r2));
  const y1 = Math.min(h, Math.floor(r1 + r3));
  if (x1 <= x0 || y1 <= y0) return { ok: false };
  return { ok: true, useVp: true, vx: x0, vy: y0, vw: x1 - x0, vh: y1 - y0 };
}
export const EYE_UNIFORM_STRIDE = 768; // 256-byte aligned dynamic offset per stereo eye (>= 608 B struct)

const CAMERA_UNIFORM_WGSL = /* wgsl */ `
struct FrameUniforms {
  view_proj: mat4x4<f32>,
  inv_view_proj: mat4x4<f32>,
  shadow_view_proj: mat4x4<f32>,
  cam_pos_time: vec4<f32>,   // xyz = camera world pos (m), w = elapsed time (s)
  sun_dir_mode: vec4<f32>,   // xyz = normalized dir TO sun, w = heatmap_mode (0=PBR, 1=stress, 2=thermal)
  sky_zenith: vec4<f32>,     // xyz = zenith linear rgb, w = z_cutaway_y
  sky_horizon: vec4<f32>,    // xyz = horizon linear rgb, w = fog_density
  ground_col: vec4<f32>,     // xyz = ground bounce rgb, w = vol_intensity
  viewport: vec4<f32>,       // x = full width, y = full height, z = near, w = far
  em_sensor: vec4<f32>,      // x = log10Min, y = log10Max, z = active(0/1), w = gain
  shadow_cfg: vec4<f32>,     // x = shadowEnabled(0/1), y = bias, z = texSize, w = pcfScale
  light_meta: vec4<f32>,     // x = activePointLightCount (0..8)
  point_pos_rad: array<vec4<f32>, 8>,  // xyz = world pos (m), w = light radius (m)
  point_temp_str: array<vec4<f32>, 8>, // x = tempK, y = intensityScale, z = flickerAmp, w = 0
  eye_rect: vec4<f32>,       // x = x0, y = y0, z = x1, w = y1 (px bounds for stereo clamp)
};
`;

const LWIR_HELPER_WGSL = /* wgsl */ `
// Physical monotonic LWIR false-color ironbow ramp fixing Wien-peak inversion at 293 K vs 2170 K:
//   250 K cold sky -> deep indigo
//   293 K ambient  -> cool steel-blue/violet modulated by emissivity & solar/AO relief
//   550 K warm     -> magenta/crimson
//   1000 K hot     -> bright orange
//   1800+ K molten -> amber-yellow -> incandescent white
fn ulg_is_ir_visor(em_cfg: vec4<f32>) -> bool {
  return em_cfg.z >= 0.5 && em_cfg.x > -5.55 && em_cfg.x < -5.20 && em_cfg.y > -4.80 && em_cfg.y < -4.45;
}

fn ulg_lwir_ironbow(temp_k: f32, emiss: f32) -> vec3<f32> {
  let e_scale = clamp(emiss, 0.25, 1.0);
  let t_app = 245.0 + max(0.0, temp_k - 245.0) * mix(0.62, 1.0, e_scale);
  let u = clamp((t_app - 245.0) / 1550.0, 0.0, 1.0);
  if (u < 0.09) {
    return mix(vec3<f32>(0.025, 0.035, 0.14), vec3<f32>(0.11, 0.14, 0.38), u / 0.09);
  } else if (u < 0.30) {
    return mix(vec3<f32>(0.11, 0.14, 0.38), vec3<f32>(0.58, 0.10, 0.52), (u - 0.09) / 0.21);
  } else if (u < 0.62) {
    return mix(vec3<f32>(0.58, 0.10, 0.52), vec3<f32>(1.0, 0.44, 0.06), (u - 0.30) / 0.32);
  }
  return mix(vec3<f32>(1.0, 0.44, 0.06), vec3<f32>(1.0, 0.98, 0.80), (u - 0.62) / 0.38);
}
`;

const IBL_HELPERS_WGSL = /* wgsl */ `
fn dir_to_latlong(d: vec3<f32>) -> vec2<f32> {
  let n = normalize(d);
  let u = atan2(n.z, n.x) * 0.15915494 + 0.5;
  let v = acos(clamp(n.y, -1.0, 1.0)) * 0.31830989;
  return vec2<f32>(u, v);
}
`;

const SHADOW_WGSL = /* wgsl */ `
${CAMERA_UNIFORM_WGSL}
@group(0) @binding(0) var<uniform> fu: FrameUniforms;

@vertex
fn vs_shadow(@location(0) pos: vec3<f32>) -> @builtin(position) vec4<f32> {
  return fu.shadow_view_proj * vec4<f32>(pos, 1.0);
}
`;

const SKY_WGSL = /* wgsl */ `
${ULG_MATERIAL_PBR_WGSL}
${CAMERA_UNIFORM_WGSL}
${EM_WGSL}
${LWIR_HELPER_WGSL}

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
  if (ulg_is_ir_visor(fu.em_sensor)) {
    let sky_t = select(276.0, 246.0 + pow(mu, 80.0) * 320.0, up >= 0.0);
    col = ulg_lwir_ironbow(sky_t, 0.85);
  } else {
    col = em_sensor_map_rgb(col, 250.0 + mie * 1400.0, max(0.0, up) * 0.25, mie * 0.05, max(0.0, 1.0 - abs(up)) * 0.12, 0.0);
  }
  col = ulg_linear_to_srgb(ulg_aces_filmic(col));
  return vec4<f32>(col, 1.0);
}
`;

const BLIT_WGSL = /* wgsl */ `
@group(0) @binding(0) var src_tex: texture_2d<f32>;

@vertex
fn vs_blit(@builtin(vertex_index) vid: u32) -> @builtin(position) vec4<f32> {
  let pts = array<vec2<f32>, 3>(
    vec2<f32>(-1.0, -1.0),
    vec2<f32>(3.0, -1.0),
    vec2<f32>(-1.0, 3.0)
  );
  return vec4<f32>(pts[vid], 0.0, 1.0);
}

@fragment
fn fs_blit(@builtin(position) pos: vec4<f32>) -> @location(0) vec4<f32> {
  let dims = vec2<i32>(textureDimensions(src_tex));
  let px = clamp(vec2<i32>(pos.xy), vec2<i32>(0), max(vec2<i32>(0), dims - vec2<i32>(1)));
  return textureLoad(src_tex, px, 0);
}
`;

const SOLID_VOXEL_WGSL = /* wgsl */ `
${ULG_MATERIAL_PBR_WGSL}
${UNIFIED_MAT_ROW_WGSL}
${CAMERA_UNIFORM_WGSL}
${IBL_HELPERS_WGSL}
${EM_WGSL}
${LWIR_HELPER_WGSL}

@group(0) @binding(0) var<uniform> fu: FrameUniforms;
@group(0) @binding(1) var<storage, read> materials: array<UnifiedMatRow>;
@group(0) @binding(2) var ibl_tex: texture_2d<f32>;
@group(0) @binding(3) var ibl_samp: sampler;
@group(0) @binding(4) var shadow_tex: texture_depth_2d;
@group(0) @binding(5) var shadow_samp: sampler_comparison;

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

fn value_noise2(p: vec2<f32>) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  let a = hash21(i);
  let b = hash21(i + vec2<f32>(1.0, 0.0));
  let c = hash21(i + vec2<f32>(0.0, 1.0));
  let d = hash21(i + vec2<f32>(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

fn fbm2(p: vec2<f32>) -> f32 {
  var v = 0.0;
  var amp = 0.5;
  var pp = p;
  for (var i = 0; i < 3; i = i + 1) {
    v = v + amp * value_noise2(pp);
    pp = pp * 2.07 + vec2<f32>(13.1, 7.7);
    amp = amp * 0.5;
  }
  return v;
}

fn thermal_palette(t_k: f32) -> vec3<f32> {
  let u = clamp((t_k - 260.0) / 1400.0, 0.0, 1.0);
  if (u < 0.33) { return mix(vec3<f32>(0.05, 0.15, 0.75), vec3<f32>(0.05, 0.75, 0.55), u * 3.0); }
  if (u < 0.66) { return mix(vec3<f32>(0.05, 0.75, 0.55), vec3<f32>(0.95, 0.78, 0.08), (u - 0.33) * 3.0); }
  return mix(vec3<f32>(0.95, 0.78, 0.08), vec3<f32>(1.0, 0.12, 0.04), (u - 0.66) * 3.0);
}

fn sample_shadow_pcf(world_pos: vec3<f32>, n: vec3<f32>, l: vec3<f32>) -> f32 {
  let ndl = max(0.0, dot(n, l));
  let bias = max(fu.shadow_cfg.y * (1.0 - ndl), fu.shadow_cfg.y * 0.35);
  let sc = fu.shadow_view_proj * vec4<f32>(world_pos + n * 0.045, 1.0);
  let ndc = sc.xyz / max(1.0e-5, sc.w);
  let uv = vec2<f32>(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
  let z_ref = clamp(ndc.z - bias, 0.0, 1.0);
  let texel = 1.0 / max(1.0, fu.shadow_cfg.z);
  var acc = 0.0;
  for (var dy = -1; dy <= 1; dy = dy + 1) {
    for (var dx = -1; dx <= 1; dx = dx + 1) {
      let suv = uv + vec2<f32>(f32(dx), f32(dy)) * texel * fu.shadow_cfg.w;
      acc = acc + textureSampleCompareLevel(shadow_tex, shadow_samp, suv, z_ref);
    }
  }
  let inside = f32(uv.x >= 0.002 && uv.x <= 0.998 && uv.y >= 0.002 && uv.y <= 0.998 && ndc.z >= 0.0 && ndc.z <= 1.0);
  return mix(1.0, acc / 9.0, inside * fu.shadow_cfg.x);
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

  // World-space triplanar coordinates conditioned on face normal
  let tri_uv = select(
    select(inp.world_pos.xy, inp.world_pos.xz, abs(n.y) > 0.5),
    inp.world_pos.zy,
    abs(n.x) > 0.5
  );
  let rho0 = mat.mech.x;
  let metallic = clamp(mat.pbr0.w, 0.0, 1.0);
  let base_rough = clamp(mat.pbr1.w, 0.06, 0.98);
  let f0_rgb = mat.pbr1.xyz;
  let temp_k = inp.mat_info.z;
  let stress = clamp(inp.mat_info.w, 0.0, 1.5);
  let t_melt = max(250.0, mat.thermo.x);
  // Backward-compatible ecological surface tag packed above ao: floor(mat_info.y * 0.5)
  //   0 = default ULG procedural, 1 = grass-top soil, 2 = forest foliage canopy,
  //   3 = warm coastal silica sand, 4 = fortress carved ashlar masonry, 5 = fractured cracks
  let surface_tag = floor(max(0.0, inp.mat_info.y) * 0.5);
  let ao = clamp(inp.mat_info.y - surface_tag * 2.0, 0.25, 1.0);

  let seed_off = vec2<f32>(inp.mat_info.x * 5.7, inp.mat_info.x * 2.3);
  let fine = fbm2(tri_uv * 4.5 + seed_off);
  let coarse = fbm2(tri_uv * 1.15 + seed_off * 0.4);
  var tex_mod = 1.0;
  var rough_mod = 0.0;
  var base_rgb = mat.pbr0.xyz;

  if (metallic > 0.5) {
    // Brushed/hammered plate grain for forged metals
    let brush = value_noise2(vec2<f32>(tri_uv.x * 18.0, tri_uv.y * 3.0) + seed_off);
    let rivet_u = min(fract(inp.uv.x), 1.0 - fract(inp.uv.x));
    let rivet_v = min(fract(inp.uv.y), 1.0 - fract(inp.uv.y));
    let panel = smoothstep(0.0, 0.055, min(rivet_u, rivet_v));
    tex_mod = (0.88 + 0.16 * brush + 0.08 * fine) * mix(0.76, 1.0, panel);
    rough_mod = (brush - 0.5) * 0.16;
  } else if (rho0 < 1450.0 && metallic < 0.1) {
    // Fibrous timber rings for wood / organic blocks
    let rings = sin((tri_uv.x * 5.5 + coarse * 3.2) * 3.14159) * 0.5 + 0.5;
    let grain = value_noise2(vec2<f32>(tri_uv.x * 3.0, tri_uv.y * 16.0) + seed_off);
    tex_mod = 0.80 + 0.22 * rings + 0.12 * grain;
    rough_mod = (0.5 - rings) * 0.14;
  } else {
    // Sedimentary strata + crystalline mineral speckle for stone, clay, ores, sand
    let strata = sin((inp.world_pos.y * 4.2 + coarse * 2.1) * 3.14159) * 0.5 + 0.5;
    let speck = hash21(floor(tri_uv * 10.0) + seed_off);
    tex_mod = 0.80 + 0.20 * fine + 0.10 * strata + (speck - 0.5) * 0.14;
    rough_mod = (fine - 0.5) * 0.22;
  }

  let edge_u = min(fract(inp.uv.x), 1.0 - fract(inp.uv.x));
  let edge_v = min(fract(inp.uv.y), 1.0 - fract(inp.uv.y));
  let bevel = smoothstep(0.0, 0.048, min(edge_u, edge_v));
  var albedo_lin = clamp(base_rgb * tex_mod * mix(0.80, 1.0, bevel), vec3<f32>(0.015), vec3<f32>(0.98));
  var roughness = clamp(base_rough + rough_mod, 0.06, 0.98);

  if (surface_tag > 0.5 && surface_tag < 1.5) {
    // Tag 1: Lush Grass-Top Soil
    let grass_col = mix(vec3<f32>(0.09, 0.30, 0.06), vec3<f32>(0.21, 0.44, 0.08), clamp(fine * 0.75 + coarse * 0.35, 0.0, 1.0));
    if (n.y > 0.65) {
      albedo_lin = grass_col * mix(0.82, 1.0, bevel);
      roughness = 0.88;
    } else if (abs(n.y) < 0.5) {
      let edge_jag = 0.70 + (value_noise2(vec2<f32>(inp.uv.x * 6.0 + inp.world_pos.x + inp.world_pos.z, 2.3)) - 0.5) * 0.18;
      let is_rim = smoothstep(edge_jag - 0.08, edge_jag + 0.04, inp.uv.y);
      let loam = base_rgb * vec3<f32>(0.68, 0.60, 0.52) * tex_mod;
      albedo_lin = mix(loam, grass_col, is_rim) * mix(0.82, 1.0, bevel);
      roughness = 0.90;
    }
  } else if (surface_tag > 1.5 && surface_tag < 2.5) {
    // Tag 2: Forest Foliage Canopy
    let leaf = fbm2(tri_uv * 6.5 + seed_off);
    let pocket = hash21(floor(tri_uv * 7.0) + seed_off * 0.7);
    let leaf_col = mix(vec3<f32>(0.04, 0.21, 0.05), vec3<f32>(0.15, 0.39, 0.08), clamp(leaf * 0.7 + pocket * 0.35, 0.0, 1.0));
    albedo_lin = leaf_col * mix(0.72, 1.0, bevel);
    roughness = 0.86;
  } else if (surface_tag > 2.5 && surface_tag < 3.5) {
    // Tag 3: Warm Coastal Silica Sand
    let grain = hash21(floor(tri_uv * 16.0) + seed_off);
    albedo_lin = vec3<f32>(0.68, 0.57, 0.36) * (0.84 + 0.24 * fine + (grain - 0.5) * 0.10) * mix(0.86, 1.0, bevel);
    roughness = 0.88;
  } else if (surface_tag > 3.5 && surface_tag < 4.5) {
    // Tag 4: Fortress Carved Ashlar Masonry
    let row_y = floor(inp.world_pos.y * 2.0);
    let ash_u = fract(tri_uv.x * 1.0 + select(0.0, 0.5, (i32(row_y) & 1) == 1));
    let ash_v = fract(tri_uv.y * 2.0);
    let mortar = smoothstep(0.0, 0.06, min(min(ash_u, 1.0 - ash_u), min(ash_v, 1.0 - ash_v)));
    let speck = hash21(floor(vec2<f32>(ash_u * 4.0 + row_y, ash_v * 4.0)) + seed_off);
    albedo_lin = clamp(base_rgb * (0.76 + 0.18 * fine + 0.10 * speck) * mix(0.46, 1.0, mortar), vec3<f32>(0.02), vec3<f32>(0.92));
    roughness = clamp(base_rough + (1.0 - mortar) * 0.15, 0.25, 0.96);
  } else if (surface_tag > 4.5 && surface_tag < 5.5) {
    // Tag 5: Moderate Mining Crack Overlay
    let ridge = abs(fbm2(inp.uv * 5.2 + seed_off) - 0.5) * 2.0;
    let crack = smoothstep(0.03, 0.14, ridge);
    albedo_lin = albedo_lin * mix(0.18, 1.0, crack);
  } else if (surface_tag >= 5.5) {
    // Tag 6: Heavy Near-Break Shatter Web
    let r1 = abs(fbm2(inp.uv * 5.2 + seed_off) - 0.5) * 2.0;
    let uv_rot = vec2<f32>(inp.uv.x * 0.7 - inp.uv.y * 0.7, inp.uv.x * 0.7 + inp.uv.y * 0.7);
    let r2 = abs(fbm2(uv_rot * 6.8 + seed_off * 1.7) - 0.5) * 2.0;
    let crack = min(smoothstep(0.05, 0.22, r1), smoothstep(0.05, 0.20, r2));
    albedo_lin = albedo_lin * mix(0.08, 1.0, crack);
  }

  // Ice vs liquid visual shift for frozen H2O below ULG T_melt
  if (t_melt < 300.0 && temp_k < t_melt) {
    albedo_lin = mix(albedo_lin, vec3<f32>(0.56, 0.76, 0.95), 0.52);
  }

  // Optional structural stress / thermal heatmap mode
  let hm_mode = fu.sun_dir_mode.w;
  if (hm_mode > 0.5 && hm_mode < 1.5) {
    let sc = mix(vec3<f32>(0.10, 0.62, 0.24), mix(vec3<f32>(0.96, 0.78, 0.08), vec3<f32>(0.96, 0.12, 0.08), clamp((stress - 0.55) / 0.45, 0.0, 1.0)), clamp(stress / 0.6, 0.0, 1.0));
    albedo_lin = mix(albedo_lin, sc, 0.72);
  } else if (hm_mode >= 1.5) {
    albedo_lin = mix(albedo_lin, thermal_palette(temp_k), 0.80);
  }

  let shadow_vis = sample_shadow_pcf(inp.world_pos, n, l);
  let sun_elev = smoothstep(-0.04, 0.14, l.y);
  let direct = ulg_pbr_direct(n, v, l, albedo_lin, f0_rgb, metallic, roughness, vec3<f32>(2.95, 2.80, 2.52)) * shadow_vis * sun_elev;

  // GGX prefiltered latlong IBL reflection + hemisphere diffuse irradiance
  let r_dir = reflect(-v, n);
  let ndv = max(1e-4, dot(n, v));
  let ibl_spec = ulg_srgb_to_linear(textureSampleLevel(ibl_tex, ibl_samp, dir_to_latlong(r_dir), roughness * 4.0).rgb);
  let ibl_diff = ulg_srgb_to_linear(textureSampleLevel(ibl_tex, ibl_samp, dir_to_latlong(n), 3.6).rgb);
  let f_env = ulg_fresnel_schlick_rough(ndv, f0_rgb, roughness);
  let k_d = (vec3<f32>(1.0) - f_env) * (1.0 - metallic);
  let ambient = (k_d * albedo_lin * (ibl_diff * 0.72 + fu.sky_horizon.xyz * 0.18) + f_env * ibl_spec * (1.0 - roughness * 0.35)) * ao;

  var col = direct + ambient;

  // Dynamic ULG2 blackbody point lights (furnaces, magma vents, pillar braziers, torches)
  let n_lights = i32(min(8.0, max(0.0, fu.light_meta.x)));
  for (var li = 0; li < 8; li = li + 1) {
    if (li >= n_lights) { break; }
    let lp = fu.point_pos_rad[li];
    let lt = fu.point_temp_str[li];
    let flicker = 1.0 + sin(fu.cam_pos_time.w * 7.3 + f32(li) * 2.1) * lt.z;
    col = col + ulg_pbr_blackbody_point_light(
      inp.world_pos, n, v, lp.xyz, lp.w, lt.x, albedo_lin, f0_rgb, metallic, roughness, 0.0
    ) * (lt.y * flicker);
  }

  // Real Kirchhoff blackbody incandescence + magma crack veins when exceeding T_melt
  var emiss = ulg_thermal_emission_lin(temp_k, 0.0);
  if (temp_k > t_melt && t_melt > 700.0 && metallic < 0.5) {
    let crack = smoothstep(0.32, 0.72, fine);
    emiss = emiss + ulg_planck_emission_lin(max(temp_k, 1420.0)) * (0.28 + 0.75 * crack);
  }
  col = col + emiss;

  // Full ULG2 EM-spectrum sensor remap with monotonic ironbow LWIR relief
  let t_rad = temp_k + shadow_vis * max(0.0, dot(n, l)) * 38.0 - (1.0 - ao) * 24.0 + (fine - 0.5) * 14.0;
  if (ulg_is_ir_visor(fu.em_sensor)) {
    let emiss_mat = mix(0.92, 0.34, metallic);
    col = ulg_lwir_ironbow(t_rad, emiss_mat) * (0.45 + 0.55 * ao);
  } else {
    col = em_sensor_map_rgb(col, t_rad, stress * 0.2, max(0.0, (temp_k - 1200.0) * 0.0005), 0.0, 0.0);
  }

  // Exponential distance atmospheric haze (only in VIS mode)
  let dist = length(inp.world_pos - fu.cam_pos_time.xyz);
  let fog_f = (1.0 - exp(-dist * max(0.0, fu.sky_horizon.w))) * select(0.0, 1.0, fu.em_sensor.z < 0.5);
  col = mix(col, fu.sky_horizon.xyz * 0.85, clamp(fog_f, 0.0, 0.78));

  return vec4<f32>(ulg_linear_to_srgb(ulg_aces_filmic(col)), 1.0);
}
`;

const TRANSLUCENT_REFRACT_WGSL = /* wgsl */ `
${ULG_MATERIAL_PBR_WGSL}
${ULG_NATIVE_REFRACTION_TRANSPORT_WGSL}
${UNIFIED_MAT_ROW_WGSL}
${CAMERA_UNIFORM_WGSL}
${IBL_HELPERS_WGSL}
${EM_WGSL}
${LWIR_HELPER_WGSL}

@group(0) @binding(0) var<uniform> fu: FrameUniforms;
@group(0) @binding(1) var<storage, read> materials: array<UnifiedMatRow>;
@group(0) @binding(2) var ibl_tex: texture_2d<f32>;
@group(0) @binding(3) var ibl_samp: sampler;
@group(0) @binding(4) var scene_col_tex: texture_2d<f32>;
@group(0) @binding(5) var scene_depth_tex: texture_depth_2d;

struct VIn {
  @location(0) pos: vec3<f32>,
  @location(1) nrm: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(3) mat_info: vec4<f32>,
};

struct VOut {
  @builtin(position) clip_pos: vec4<f32>,
  @location(0) world_pos: vec3<f32>,
  @location(1) nrm: vec3<f32>,
  @location(2) uv: vec2<f32>,
  @location(3) mat_info: vec4<f32>,
};

@vertex
fn vs_tr(vin: VIn) -> VOut {
  var out: VOut;
  out.clip_pos = fu.view_proj * vec4<f32>(vin.pos, 1.0);
  out.world_pos = vin.pos;
  out.nrm = vin.nrm;
  out.uv = vin.uv;
  out.mat_info = vin.mat_info;
  return out;
}

@fragment
fn fs_tr(inp: VOut) -> @location(0) vec4<f32> {
  let dims = vec2<i32>(textureDimensions(scene_depth_tex));
  let px = clamp(vec2<i32>(inp.clip_pos.xy), vec2<i32>(0), max(vec2<i32>(0), dims - vec2<i32>(1)));
  let bg_depth = textureLoad(scene_depth_tex, px, 0);
  // Manual occlusion against opaque scene depth (avoids read-only depth attachment hazards)
  if (inp.clip_pos.z > bg_depth + 1.0e-5) { discard; }

  let n_mats = max(1u, arrayLength(&materials));
  let m_idx = min(u32(max(0.0, round(inp.mat_info.x))), n_mats - 1u);
  let mat = materials[m_idx];
  let t = fu.cam_pos_time.w;
  var n = normalize(inp.nrm);
  let t_melt = max(250.0, mat.thermo.x);
  let is_liquid = inp.mat_info.z >= t_melt && t_melt < 350.0;

  if (is_liquid && abs(n.y) > 0.5) {
    let wx = sin(inp.world_pos.x * 1.9 + t * 2.2) * 0.055 + cos(inp.world_pos.z * 3.1 - t * 1.7) * 0.038 + sin((inp.world_pos.x + inp.world_pos.z) * 4.7 + t * 3.1) * 0.02;
    let wz = cos(inp.world_pos.z * 2.1 + t * 2.0) * 0.055 + sin(inp.world_pos.x * 2.7 + t * 1.6) * 0.038 + cos((inp.world_pos.x - inp.world_pos.z) * 4.3 - t * 2.8) * 0.02;
    n = normalize(vec3<f32>(wx, n.y, wz));
  }

  let v = normalize(fu.cam_pos_time.xyz - inp.world_pos);
  let l = normalize(fu.sun_dir_mode.xyz);
  let ndv = max(0.0, dot(n, v));
  let f = ulg_fresnel_schlick(ndv, mat.pbr1.xyz);

  // Screen-space depth & Beer-Lambert optical attenuation via ULG2 nativeRefractionTransportWgsl
  let d_bg = refraction_linear_eye_depth(bg_depth, fu.inv_view_proj);
  let d_fg = refraction_linear_eye_depth(inp.clip_pos.z, fu.inv_view_proj);
  let water_thick = clamp(max(0.0, d_bg - d_fg), 0.0, 20.0);

  let eye_lo = vec2<i32>(fu.eye_rect.xy);
  let eye_hi = max(eye_lo, vec2<i32>(fu.eye_rect.zw) - vec2<i32>(1));
  let refract_px = clamp(px + vec2<i32>(n.xz * select(8.0, 18.0, is_liquid)), eye_lo, eye_hi);
  let refract_depth = textureLoad(scene_depth_tex, refract_px, 0);
  let use_px = select(px, refract_px, refract_depth >= inp.clip_pos.z - 1.0e-5);
  let bg_rgb = ulg_srgb_to_linear(textureLoad(scene_col_tex, use_px, 0).rgb);

  let sigma_abs = select(vec3<f32>(0.22, 0.14, 0.10), vec3<f32>(0.42, 0.14, 0.06), is_liquid);
  let transmittance = refraction_beer_lambert_transmission_rgb(sigma_abs, vec3<f32>(water_thick));
  let scatter_tint = mat.pbr0.xyz * 0.45;
  let refracted = bg_rgb * transmittance + scatter_tint * (vec3<f32>(1.0) - transmittance);

  let rough_tr = select(0.10, 0.05, is_liquid);
  let r_dir = reflect(-v, n);
  let ibl_refl = ulg_srgb_to_linear(textureSampleLevel(ibl_tex, ibl_samp, dir_to_latlong(r_dir), rough_tr * 4.0).rgb);
  let sun_elev = smoothstep(-0.04, 0.14, l.y);
  let sun_spec = ulg_pbr_direct(n, v, l, vec3<f32>(0.0), mat.pbr1.xyz, 0.0, rough_tr, vec3<f32>(3.2, 3.0, 2.7)) * sun_elev;

  let foam = select(0.0, (1.0 - smoothstep(0.0, 0.35, water_thick)) * 0.38, is_liquid);
  var col = mix(refracted, ibl_refl, clamp(f.r * 1.15 + 0.06, 0.06, 0.85)) + sun_spec + vec3<f32>(0.75, 0.82, 0.90) * foam;
  if (ulg_is_ir_visor(fu.em_sensor)) {
    col = ulg_lwir_ironbow(inp.mat_info.z - 12.0, 0.55);
  } else {
    col = em_sensor_map_rgb(col, inp.mat_info.z - 16.0, 0.0, 0.0, 0.0, 0.0);
  }
  let alpha = select(clamp(0.45 + f.r * 0.45, 0.35, 0.92), 0.96, is_liquid);
  return vec4<f32>(ulg_linear_to_srgb(ulg_aces_filmic(col)), alpha);
}
`;

const MPM_SHARD_WGSL = /* wgsl */ `
${ULG_MATERIAL_PBR_WGSL}
${UNIFIED_MAT_ROW_WGSL}
${UNIFIED_MPM_ABI_WGSL}
${CAMERA_UNIFORM_WGSL}
${IBL_HELPERS_WGSL}
${EM_WGSL}
${LWIR_HELPER_WGSL}

@group(0) @binding(0) var<uniform> fu: FrameUniforms;
@group(0) @binding(1) var<storage, read> materials: array<UnifiedMatRow>;
@group(0) @binding(2) var<storage, read> particles: array<UnifiedMpmParticle>;
@group(0) @binding(3) var<storage, read> mpm_meta: array<UnifiedMpmMeta>;
@group(0) @binding(4) var ibl_tex: texture_2d<f32>;
@group(0) @binding(5) var ibl_samp: sampler;

struct ShardIn {
  @location(0) local_pos: vec3<f32>,
  @location(1) local_nrm: vec3<f32>,
};

struct ShardOut {
  @builtin(position) clip_pos: vec4<f32>,
  @location(0) world_pos: vec3<f32>,
  @location(1) world_nrm: vec3<f32>,
  @location(2) mat_temp: vec4<f32>, // x = mat_id, y = temp_k, z = melt_frac, w = damage
};

fn rot_axis_angle(axis: vec3<f32>, angle: f32) -> mat3x3<f32> {
  let c = cos(angle);
  let s = sin(angle);
  let t = 1.0 - c;
  let a = normalize(axis);
  return mat3x3<f32>(
    vec3<f32>(t * a.x * a.x + c,       t * a.x * a.y + s * a.z, t * a.x * a.z - s * a.y),
    vec3<f32>(t * a.x * a.y - s * a.z, t * a.y * a.y + c,       t * a.y * a.z + s * a.x),
    vec3<f32>(t * a.x * a.z + s * a.y, t * a.y * a.z - s * a.x, t * a.z * a.z + c)
  );
}

@vertex
fn vs_shard(vin: ShardIn, @builtin(instance_index) iid: u32) -> ShardOut {
  var out: ShardOut;
  let p = particles[iid];
  let mass = p.pos_m.w;
  let cam_dist = length(p.pos_m.xyz - fu.cam_pos_time.xyz);
  // Skip shards right against the camera lens on transparent overlay passes (keeps FPS explosion view readable)
  if (!(mass > 1.0e-5) || p.pos_m.y > fu.sky_zenith.w + 0.5 || (fu.light_meta.y > 0.5 && cam_dist < 1.15)) {
    out.clip_pos = vec4<f32>(2.0, 2.0, 2.0, 1.0);
    out.world_pos = vec3<f32>(0.0);
    out.world_nrm = vec3<f32>(0.0, 1.0, 0.0);
    out.mat_temp = vec4<f32>(0.0);
    return out;
  }

  let fi = f32(iid);
  let vel = p.vel_v0.xyz;
  let spd = length(vel);
  let axis = normalize(vec3<f32>(sin(fi * 3.17) + 0.15, cos(fi * 2.13) + 0.25, sin(fi * 5.71) + 0.11));
  let spin_rate = select(0.15, clamp(spd * 1.1, 0.6, 8.5), spd > 0.35);
  let rot = rot_axis_angle(axis, fi * 1.7 + fu.cam_pos_time.w * spin_rate * select(1.0, 0.08, spd < 0.25));

  let rad = clamp(p.f2_r.w * 0.85, 0.014, 0.42);
  let stretch = 1.0 + clamp(p.c0_mf.w, 0.0, 1.0) * clamp(spd * 0.08, 0.0, 0.85);
  let scaled = vec3<f32>(vin.local_pos.x, vin.local_pos.y * stretch, vin.local_pos.z) * rad;
  let wp = p.pos_m.xyz + rot * scaled;
  let wn = normalize(rot * vin.local_nrm);

  let mt = mpm_meta[iid];
  out.clip_pos = fu.view_proj * vec4<f32>(wp, 1.0);
  out.world_pos = wp;
  out.world_nrm = wn;
  out.mat_temp = vec4<f32>(f32(mt.mat_id), p.c2_t.w, p.c0_mf.w, p.c1_dm.w);
  return out;
}

@fragment
fn fs_shard(inp: ShardOut) -> @location(0) vec4<f32> {
  let n = normalize(inp.world_nrm);
  let v = normalize(fu.cam_pos_time.xyz - inp.world_pos);
  let l = normalize(fu.sun_dir_mode.xyz);
  let m_idx = min(u32(max(0.0, round(inp.mat_temp.x))), max(1u, arrayLength(&materials)) - 1u);
  let mat = materials[m_idx];
  let temp_k = inp.mat_temp.y;
  let melt_f = clamp(inp.mat_temp.z, 0.0, 1.0);
  let dmg = clamp(inp.mat_temp.w, 0.0, 1.0);

  let rough = clamp(mix(mat.pbr1.w, 0.09, melt_f), 0.06, 0.95);
  let metallic = clamp(mat.pbr0.w, 0.0, 1.0);
  let albedo = mat.pbr0.xyz * mix(1.0, 0.50, dmg * 0.8);

  let sun_elev = smoothstep(-0.04, 0.14, l.y);
  var col = ulg_pbr_direct(n, v, l, albedo, mat.pbr1.xyz, metallic, rough, vec3<f32>(3.0, 2.85, 2.55)) * sun_elev;
  let r_dir = reflect(-v, n);
  let ndv = max(1e-4, dot(n, v));
  let ibl_spec = ulg_srgb_to_linear(textureSampleLevel(ibl_tex, ibl_samp, dir_to_latlong(r_dir), rough * 4.0).rgb);
  let ibl_diff = ulg_srgb_to_linear(textureSampleLevel(ibl_tex, ibl_samp, dir_to_latlong(n), 3.6).rgb);
  let f_env = ulg_fresnel_schlick_rough(ndv, mat.pbr1.xyz, rough);
  let k_d = (vec3<f32>(1.0) - f_env) * (1.0 - metallic);
  col = col + k_d * albedo * ibl_diff * 0.78 + f_env * ibl_spec * (1.0 - rough * 0.3);
  let shard_shade = 0.52 + 0.48 * max(0.0, dot(n, normalize(l + v)));
  let hot_gate = smoothstep(900.0, 1250.0, temp_k);
  col = col + ulg_thermal_emission_lin(temp_k, 0.0) * 0.42 * shard_shade * hot_gate;
  if (fu.em_sensor.z >= 0.5) {
    let ir_emiss = mix(0.88, 0.34, metallic);
    let t_shard = temp_k + (shard_shade - 0.5) * 70.0;
    if (ulg_is_ir_visor(fu.em_sensor)) {
      col = ulg_lwir_ironbow(t_shard, ir_emiss) * mix(0.45 + 0.55 * shard_shade, 1.0, smoothstep(420.0, 950.0, temp_k));
    } else {
      let mapped = em_sensor_map_rgb(col, t_shard, melt_f * 0.3, max(0.0, (temp_k - 1000.0) * 0.0008), 0.0, 0.0);
      let cool_relief = mix(0.22 + 0.58 * shard_shade * ir_emiss, 1.0, smoothstep(340.0, 750.0, temp_k));
      col = mapped * cool_relief;
    }
  }
  return vec4<f32>(ulg_linear_to_srgb(ulg_aces_filmic(col)), 1.0);
}
`;

const FVM_VOL_WGSL = /* wgsl */ `
${ULG_MATERIAL_PBR_WGSL}
${UNIFIED_FLUID_ABI_WGSL}
${CAMERA_UNIFORM_WGSL}
${EM_WGSL}
${LWIR_HELPER_WGSL}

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

fn hash31_v(p: vec3<f32>) -> f32 {
  var q = fract(p * 0.1031);
  q = q + dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

fn vnoise3_v(p: vec3<f32>) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  let c000 = hash31_v(i + vec3<f32>(0.0, 0.0, 0.0));
  let c100 = hash31_v(i + vec3<f32>(1.0, 0.0, 0.0));
  let c010 = hash31_v(i + vec3<f32>(0.0, 1.0, 0.0));
  let c110 = hash31_v(i + vec3<f32>(1.0, 1.0, 0.0));
  let c001 = hash31_v(i + vec3<f32>(0.0, 0.0, 1.0));
  let c101 = hash31_v(i + vec3<f32>(1.0, 0.0, 1.0));
  let c011 = hash31_v(i + vec3<f32>(0.0, 1.0, 1.0));
  let c111 = hash31_v(i + vec3<f32>(1.0, 1.0, 1.0));
  return mix(
    mix(mix(c000, c100, u.x), mix(c010, c110, u.x), u.y),
    mix(mix(c001, c101, u.x), mix(c011, c111, u.x), u.y),
    u.z
  );
}

fn fbm3_vol(p: vec3<f32>) -> f32 {
  var v = vnoise3_v(p) * 0.58;
  v = v + vnoise3_v(p * 2.13 + vec3<f32>(4.1, 7.3, 2.9)) * 0.28;
  v = v + vnoise3_v(p * 4.27 + vec3<f32>(11.2, 1.7, 9.4)) * 0.14;
  return v;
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

  let px = vec2<i32>(clamp(inp.pos.xy, fu.eye_rect.xy, max(fu.eye_rect.xy, fu.eye_rect.zw - vec2<f32>(1.0))));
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
  let jitter = fract(sin(dot(inp.pos.xy, vec2<f32>(12.9898, 78.233)) + fu.cam_pos_time.w * 3.17) * 43758.5453);

  for (var s = 0; s < steps; s = s + 1) {
    let t = hit.x + (f32(s) + jitter) * step_len;
    let wp = ro + rd * t;
    let uvw = (wp - bmin) * cell_inv - vec3<f32>(0.5);
    let base = vec3<i32>(floor(uvw));
    let frac = clamp(uvw - floor(uvw), vec3<f32>(0.0), vec3<f32>(1.0));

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

    if (temp_k < 410.0 && smoke_acc < 0.08) { continue; }
    let edge_lo = (wp - bmin) / max(vec3<f32>(0.2), fgrid.spacing_g.xyz * 2.2);
    let edge_hi = (bmax - wp) / max(vec3<f32>(0.2), fgrid.spacing_g.xyz * 2.2);
    let edge_fade = pow(clamp(min(min(edge_lo.x, edge_lo.y), min(edge_lo.z, min(edge_hi.x, min(edge_hi.y, edge_hi.z)))), 0.0, 1.0), 1.6);

    let turb = fbm3_vol(wp * 0.72 - vec3<f32>(0.0, fu.cam_pos_time.w * 1.45, 0.0));
    let billow = smoothstep(0.24, 0.88, turb);
    let temp_eff = temp_k * (0.62 + 0.78 * turb);
    let smoke = smoothstep(0.14, 1.05, smoke_acc + (temp_k - 390.0) * 0.0014 * (1.0 - billow)) * (0.55 + 0.65 * billow) * edge_fade;
    let hot_f = smoothstep(540.0, 1380.0, temp_eff) * (0.45 + 0.75 * billow) * edge_fade;
    let density = (smoke * 0.28 + hot_f * 0.68) * fu.ground_col.w;
    if (density > 0.01) {
      let em_t = clamp(temp_eff * 1.18, 920.0, 2850.0);
      let core_tint = mix(vec3<f32>(1.0, 0.42, 0.08), vec3<f32>(1.0, 0.92, 0.56), smoothstep(1150.0, 2200.0, temp_eff));
      let em = ulg_planck_emission_lin(em_t) * core_tint * hot_f * 1.15;
      // Billowing dark charcoal soot shell contrasting bright turbulent tongues
      let sc = mix(vec3<f32>(0.10, 0.09, 0.085), vec3<f32>(0.36, 0.34, 0.32), billow) * smoke * 0.42;
      var src_rgb = em + sc;
      if (ulg_is_ir_visor(fu.em_sensor)) {
        src_rgb = ulg_lwir_ironbow(min(temp_eff, 2100.0), 0.92);
      } else {
        src_rgb = em_sensor_map_rgb(src_rgb, min(temp_eff, 1850.0), 0.0, hot_f * 0.35, smoke * 0.18, 0.0);
      }
      let alpha_s = 1.0 - exp(-density * step_len * 0.26);
      acc_rgb = acc_rgb + trans * src_rgb * alpha_s;
      trans = trans * (1.0 - alpha_s);
      if (trans < 0.08) { break; }
    }
  }
  let alpha = clamp(1.0 - trans, 0.0, 0.78);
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

function createProceduralIblTexture(device, label) {
  const w = 128;
  const h = 64;
  const pixels = new Uint8ClampedArray(w * h * 4);
  const sunLen = Math.hypot(0.55, 0.72, 0.42);
  const sx = 0.55 / sunLen, sy = 0.72 / sunLen, sz = 0.42 / sunLen;

  for (let y = 0; y < h; y += 1) {
    const theta = ((y + 0.5) / h) * Math.PI;
    const dy = Math.cos(theta);
    const rh = Math.sin(theta);
    for (let x = 0; x < w; x += 1) {
      const phi = (((x + 0.5) / w) - 0.5) * 2 * Math.PI;
      const dx = Math.cos(phi) * rh;
      const dz = Math.sin(phi) * rh;
      let r, g, b;
      if (dy >= 0) {
        const t = Math.pow(dy, 0.55);
        r = 0.62 * (1 - t) + 0.14 * t;
        g = 0.76 * (1 - t) + 0.34 * t;
        b = 0.92 * (1 - t) + 0.76 * t;
      } else {
        const t = Math.min(1, -dy * 2.2);
        r = 0.42 * (1 - t) + 0.16 * t;
        g = 0.40 * (1 - t) + 0.14 * t;
        b = 0.38 * (1 - t) + 0.11 * t;
      }
      const mu = Math.max(0, dx * sx + dy * sy + dz * sz);
      const glow = Math.pow(mu, 18) * 0.45 + Math.pow(mu, 180) * 1.4;
      r = Math.min(1, r + glow * 1.0);
      g = Math.min(1, g + glow * 0.92);
      b = Math.min(1, b + glow * 0.75);
      const o = (y * w + x) * 4;
      pixels[o + 0] = Math.round(Math.pow(r, 1 / 2.2) * 255);
      pixels[o + 1] = Math.round(Math.pow(g, 1 / 2.2) * 255);
      pixels[o + 2] = Math.round(Math.pow(b, 1 / 2.2) * 255);
      pixels[o + 3] = 255;
    }
  }

  const mips = buildGgxPrefilteredLatlongMips({
    pixels,
    width: w,
    height: h,
    mipLevelCount: 5,
    sampleCount: 32
  });
  const tex = device.createTexture({
    label: `${label}-ibl-ggx`,
    size: [w, h],
    mipLevelCount: mips.length,
    format: 'rgba8unorm',
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
  });
  for (let level = 0; level < mips.length; level += 1) {
    const m = mips[level];
    device.queue.writeTexture(
      { texture: tex, mipLevel: level },
      m.pixels,
      { bytesPerRow: m.width * 4, rowsPerImage: m.height },
      [m.width, m.height]
    );
  }
  const sampler = device.createSampler({
    label: `${label}-ibl-sampler`,
    magFilter: 'linear',
    minFilter: 'linear',
    mipmapFilter: 'linear',
    addressModeU: 'repeat',
    addressModeV: 'clamp-to-edge'
  });
  return { tex, view: tex.createView(), sampler };
}

export function createUlgPbrGpuRenderer(device, format, physicsWorld, {
  transparentCanvas = false,
  enableSky = true,
  label = 'ulg-pbr-renderer'
} = {}) {
  const frameBuf = device.createBuffer({
    label: `${label}-frame-uniform`,
    size: EYE_UNIFORM_STRIDE * 2,
    usage: GPU_BUFFER_USAGE.UNIFORM | GPU_BUFFER_USAGE.COPY_DST
  });

  const world = physicsWorld.world;
  const ibl = createProceduralIblTexture(device, label);

  // Directional soft shadow map (2048x2048 depth32float)
  const shadowTex = device.createTexture({
    label: `${label}-shadow-map`,
    size: [SHADOW_MAP_SIZE, SHADOW_MAP_SIZE],
    format: 'depth32float',
    usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING
  });
  const shadowView = shadowTex.createView();
  const shadowSampler = device.createSampler({
    label: `${label}-shadow-sampler`,
    compare: 'less-equal',
    magFilter: 'linear',
    minFilter: 'linear'
  });

  const shadowMod = device.createShaderModule({ label: `${label}-shadow`, code: SHADOW_WGSL });
  const uniformBgl = device.createBindGroupLayout({
    entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform', hasDynamicOffset: true, minBindingSize: FRAME_UNIFORM_BYTES } }]
  });
  const uniformBg = device.createBindGroup({
    layout: uniformBgl,
    entries: [{ binding: 0, resource: { buffer: frameBuf, size: FRAME_UNIFORM_BYTES } }]
  });
  const shadowPipe = device.createRenderPipeline({
    label: `${label}-shadow-pipe`,
    layout: device.createPipelineLayout({ bindGroupLayouts: [uniformBgl] }),
    vertex: {
      module: shadowMod,
      entryPoint: 'vs_shadow',
      buffers: [{
        arrayStride: SOLID_VERTEX_BYTES,
        attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }]
      }]
    },
    depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'less' },
    primitive: { topology: 'triangle-list', cullMode: 'back' }
  });

  // Sky pipeline
  const skyMod = device.createShaderModule({ label: `${label}-sky`, code: SKY_WGSL });
  const skyPipe = device.createRenderPipeline({
    label: `${label}-sky-pipe`,
    layout: device.createPipelineLayout({ bindGroupLayouts: [uniformBgl] }),
    vertex: { module: skyMod, entryPoint: 'vs_sky' },
    fragment: { module: skyMod, entryPoint: 'fs_sky', targets: [{ format }] },
    depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'always' },
    primitive: { topology: 'triangle-list' }
  });

  // Solid PBR + IBL + PCF Shadow pipeline
  const solidMod = device.createShaderModule({ label: `${label}-solid`, code: SOLID_VOXEL_WGSL });
  const solidBgl = device.createBindGroupLayout({
    entries: [
      { binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform', hasDynamicOffset: true, minBindingSize: FRAME_UNIFORM_BYTES } },
      { binding: 1, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'read-only-storage' } },
      { binding: 2, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
      { binding: 3, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } },
      { binding: 4, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'depth' } },
      { binding: 5, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'comparison' } }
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
  const solidBg = device.createBindGroup({
    layout: solidBgl,
    entries: [
      { binding: 0, resource: { buffer: frameBuf, size: FRAME_UNIFORM_BYTES } },
      { binding: 1, resource: { buffer: world.materialBuf } },
      { binding: 2, resource: ibl.view },
      { binding: 3, resource: ibl.sampler },
      { binding: 4, resource: shadowView },
      { binding: 5, resource: shadowSampler }
    ]
  });

  // Offscreen blit + Screen-Space Refractive Translucent Water/Glass pipeline
  const blitMod = device.createShaderModule({ label: `${label}-blit`, code: BLIT_WGSL });
  const blitBgl = device.createBindGroupLayout({
    entries: [{ binding: 0, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } }]
  });
  const blitPipe = device.createRenderPipeline({
    label: `${label}-blit-pipe`,
    layout: device.createPipelineLayout({ bindGroupLayouts: [blitBgl] }),
    vertex: { module: blitMod, entryPoint: 'vs_blit' },
    fragment: { module: blitMod, entryPoint: 'fs_blit', targets: [{ format }] },
    primitive: { topology: 'triangle-list' }
  });

  const trMod = device.createShaderModule({ label: `${label}-tr-refract`, code: TRANSLUCENT_REFRACT_WGSL });
  const trBgl = device.createBindGroupLayout({
    entries: [
      { binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform', hasDynamicOffset: true, minBindingSize: FRAME_UNIFORM_BYTES } },
      { binding: 1, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'read-only-storage' } },
      { binding: 2, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
      { binding: 3, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } },
      { binding: 4, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
      { binding: 5, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'depth' } }
    ]
  });
  const trPipe = device.createRenderPipeline({
    label: `${label}-tr-refract-pipe`,
    layout: device.createPipelineLayout({ bindGroupLayouts: [trBgl] }),
    vertex: { module: trMod, entryPoint: 'vs_tr', buffers: solidVertLayout },
    fragment: {
      module: trMod,
      entryPoint: 'fs_tr',
      targets: [{
        format,
        blend: {
          color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha', operation: 'add' },
          alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' }
        }
      }]
    },
    primitive: { topology: 'triangle-list', cullMode: 'none' }
  });

  // Depth-only occluder pipeline (for Quake WebGPU overlay)
  const occMod = device.createShaderModule({ label: `${label}-occ`, code: DEPTH_OCCLUDER_WGSL });
  const occPipe = device.createRenderPipeline({
    label: `${label}-occ-pipe`,
    layout: device.createPipelineLayout({ bindGroupLayouts: [uniformBgl] }),
    vertex: {
      module: occMod,
      entryPoint: 'vs_occ',
      buffers: [{ arrayStride: 12, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }] }]
    },
    fragment: { module: occMod, entryPoint: 'fs_occ', targets: [{ format, writeMask: 0 }] },
    depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
    primitive: { topology: 'triangle-list', cullMode: 'none' }
  });

  // Instanced 3D Faceted Cleavage Debris Shard pipeline (`createFacetedShardGeometry`)
  const shardGeo = createFacetedShardGeometry({ asymmetry: 0.36, seedOffset: 0.7 });
  const shardVertBuf = device.createBuffer({
    label: `${label}-shard-verts`,
    size: shardGeo.vertices.byteLength,
    usage: GPU_BUFFER_USAGE.VERTEX | GPU_BUFFER_USAGE.COPY_DST
  });
  device.queue.writeBuffer(shardVertBuf, 0, shardGeo.vertices);
  const shardIdxBuf = device.createBuffer({
    label: `${label}-shard-idx`,
    size: Math.max(4, shardGeo.indices.byteLength),
    usage: GPU_BUFFER_USAGE.INDEX | GPU_BUFFER_USAGE.COPY_DST
  });
  device.queue.writeBuffer(shardIdxBuf, 0, shardGeo.indices);

  const mpmMod = device.createShaderModule({ label: `${label}-mpm-shards`, code: MPM_SHARD_WGSL });
  const mpmBgl = device.createBindGroupLayout({
    entries: [
      { binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform', hasDynamicOffset: true, minBindingSize: FRAME_UNIFORM_BYTES } },
      { binding: 1, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'read-only-storage' } },
      { binding: 2, visibility: GPUShaderStage.VERTEX, buffer: { type: 'read-only-storage' } },
      { binding: 3, visibility: GPUShaderStage.VERTEX, buffer: { type: 'read-only-storage' } },
      { binding: 4, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
      { binding: 5, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } }
    ]
  });
  const mpmPipe = device.createRenderPipeline({
    label: `${label}-mpm-shard-pipe`,
    layout: device.createPipelineLayout({ bindGroupLayouts: [mpmBgl] }),
    vertex: {
      module: mpmMod,
      entryPoint: 'vs_shard',
      buffers: [{
        arrayStride: 24,
        attributes: [
          { shaderLocation: 0, offset: 0, format: 'float32x3' },
          { shaderLocation: 1, offset: 12, format: 'float32x3' }
        ]
      }]
    },
    fragment: { module: mpmMod, entryPoint: 'fs_shard', targets: [{ format }] },
    depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
    primitive: { topology: 'triangle-list', cullMode: 'back' }
  });
  const mpmBg = device.createBindGroup({
    layout: mpmBgl,
    entries: [
      { binding: 0, resource: { buffer: frameBuf, size: FRAME_UNIFORM_BYTES } },
      { binding: 1, resource: { buffer: world.materialBuf } },
      { binding: 2, resource: { buffer: world.mpmParticlesBuf } },
      { binding: 3, resource: { buffer: world.mpmMetaBuf } },
      { binding: 4, resource: ibl.view },
      { binding: 5, resource: ibl.sampler }
    ]
  });

  // Volumetric FVM raymarch pipeline
  const volMod = device.createShaderModule({ label: `${label}-vol`, code: FVM_VOL_WGSL });
  const volBgl = device.createBindGroupLayout({
    entries: [
      { binding: 0, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'uniform', hasDynamicOffset: true, minBindingSize: FRAME_UNIFORM_BYTES } },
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
    layout: device.createPipelineLayout({ bindGroupLayouts: [uniformBgl] }),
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
  let viewmodelDepthTex = null;
  let viewmodelDepthView = null;
  let sceneColorTex = null;
  let sceneColorView = null;
  let rtW = 0;
  let rtH = 0;
  let volBgA = null;
  let volBgB = null;
  let blitBg = null;
  let trBg = null;

  function ensureRenderTargets(w, h) {
    const iw = Math.max(1, w | 0);
    const ih = Math.max(1, h | 0);
    if (depthTex && viewmodelDepthTex && rtW === iw && rtH === ih && (transparentCanvas || sceneColorTex)) return;
    try { depthTex?.destroy?.(); } catch {}
    try { viewmodelDepthTex?.destroy?.(); } catch {}
    try { sceneColorTex?.destroy?.(); } catch {}
    rtW = iw;
    rtH = ih;
    depthTex = device.createTexture({
      label: `${label}-depth`,
      size: [iw, ih],
      format: 'depth24plus',
      usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING
    });
    depthView = depthTex.createView();
    viewmodelDepthTex = device.createTexture({
      label: `${label}-vm-depth`,
      size: [iw, ih],
      format: 'depth24plus',
      usage: GPUTextureUsage.RENDER_ATTACHMENT
    });
    viewmodelDepthView = viewmodelDepthTex.createView();
    volBgA = device.createBindGroup({
      layout: volBgl,
      entries: [
        { binding: 0, resource: { buffer: frameBuf, size: FRAME_UNIFORM_BYTES } },
        { binding: 1, resource: { buffer: world.gridHeaderBuf } },
        { binding: 2, resource: { buffer: world.fluidBufA } },
        { binding: 3, resource: depthView }
      ]
    });
    volBgB = device.createBindGroup({
      layout: volBgl,
      entries: [
        { binding: 0, resource: { buffer: frameBuf, size: FRAME_UNIFORM_BYTES } },
        { binding: 1, resource: { buffer: world.gridHeaderBuf } },
        { binding: 2, resource: { buffer: world.fluidBufB } },
        { binding: 3, resource: depthView }
      ]
    });
    if (!transparentCanvas) {
      sceneColorTex = device.createTexture({
        label: `${label}-scene-color`,
        size: [iw, ih],
        format,
        usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING
      });
      sceneColorView = sceneColorTex.createView();
      blitBg = device.createBindGroup({
        layout: blitBgl,
        entries: [{ binding: 0, resource: sceneColorView }]
      });
      trBg = device.createBindGroup({
        layout: trBgl,
        entries: [
          { binding: 0, resource: { buffer: frameBuf, size: FRAME_UNIFORM_BYTES } },
          { binding: 1, resource: { buffer: world.materialBuf } },
          { binding: 2, resource: ibl.view },
          { binding: 3, resource: ibl.sampler },
          { binding: 4, resource: sceneColorView },
          { binding: 5, resource: depthView }
        ]
      });
    }
  }

  let uniformF32 = new Float32Array(FRAME_UNIFORM_FLOATS); // 152 floats = 608 B struct in 768 B dynamic eye slots
  let disposed = false;
  const defaultEm = createDefaultEmSensorState();
  let curEmState = defaultEm;

  function setEmSensorPreset(presetKey) {
    if (!presetKey || presetKey === 'vis') {
      curEmState = createDefaultEmSensorState();
      return curEmState;
    }
    const resolved = resolveEmSensorPreset(presetKey, { gain: presetKey === 'ir' ? 0.52 : 0.75 });
    if (resolved) curEmState = resolved;
    return curEmState;
  }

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
    emSensorPreset = null,
    enableShadows = !transparentCanvas,
    updateShadows = true,
    shadowCenter = null,
    shadowExtent = 44.0,
    opaqueMeshes = [],
    translucentMeshes = [],
    viewmodelMeshes = [],
    occluderMeshes = [],
    pointLights = [],
    lineBuffer = null,
    drawMpm = true,
    drawVolumetric = true,
    viewport = null,
    clearTarget = true,
    uniformSlot = 0
  }) {
    if (disposed || !Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) return;
    const w = Math.floor(width);
    const h = Math.floor(height);
    const vpCheck = validateRenderViewport(viewport, w, h);
    if (!vpCheck.ok) return;
    const { useVp, vx, vy, vw, vh } = vpCheck;
    ensureRenderTargets(w, h);
    if (emSensorPreset !== null) setEmSensorPreset(emSensorPreset);
    const emVec = packEmSensorUniformVec4(curEmState);
    const dynOff = (uniformSlot & 1) * EYE_UNIFORM_STRIDE;

    // Directional sun orthographic shadow matrix snapped to world texels to eliminate shimmer
    const sl = Math.hypot(sunDir[0], sunDir[1], sunDir[2]) || 1;
    const snx = sunDir[0] / sl, sny = sunDir[1] / sl, snz = sunDir[2] / sl;
    const scx = shadowCenter ? shadowCenter[0] : (Math.round(cameraPos[0] / 2) * 2);
    const scy = shadowCenter ? shadowCenter[1] : Math.max(8, Math.round(cameraPos[1] / 2) * 2 - 4);
    const scz = shadowCenter ? shadowCenter[2] : (Math.round(cameraPos[2] / 2) * 2);
    const sEye = [scx + snx * 65, scy + sny * 65, scz + snz * 65];
    const sView = mat4LookAt(sEye, [scx, scy, scz], [0, 1, 0]);
    const sProj = mat4OrthoWebGpu(-shadowExtent, shadowExtent, -shadowExtent, shadowExtent, 5.0, 160.0);
    const shadowVP = mat4Mul(sProj, sView);

    uniformF32.set(viewProj, 0);
    uniformF32.set(invViewProj, 16);
    uniformF32.set(shadowVP, 32);
    uniformF32[48] = cameraPos[0]; uniformF32[49] = cameraPos[1]; uniformF32[50] = cameraPos[2]; uniformF32[51] = timeS;
    uniformF32[52] = snx; uniformF32[53] = sny; uniformF32[54] = snz; uniformF32[55] = heatmapMode;
    uniformF32[56] = skyZenith[0]; uniformF32[57] = skyZenith[1]; uniformF32[58] = skyZenith[2]; uniformF32[59] = cutawayMaxY;
    uniformF32[60] = skyHorizon[0]; uniformF32[61] = skyHorizon[1]; uniformF32[62] = skyHorizon[2]; uniformF32[63] = fogDensity;
    uniformF32[64] = groundCol[0]; uniformF32[65] = groundCol[1]; uniformF32[66] = groundCol[2]; uniformF32[67] = volIntensity;
    uniformF32[68] = w; uniformF32[69] = h; uniformF32[70] = 0.1; uniformF32[71] = 400.0;
    uniformF32[72] = emVec[0]; uniformF32[73] = emVec[1]; uniformF32[74] = emVec[2]; uniformF32[75] = emVec[3];
    uniformF32[76] = enableShadows && opaqueMeshes.length > 0 ? 1.0 : 0.0;
    uniformF32[77] = 0.0022;
    uniformF32[78] = SHADOW_MAP_SIZE;
    uniformF32[79] = 1.25;
    const activeLights = Array.isArray(pointLights) ? pointLights.slice(0, 8) : [];
    uniformF32[80] = activeLights.length;
    uniformF32[81] = transparentCanvas ? 1.0 : 0.0; // lens-clip flag decoupled from shadow_cfg.x
    uniformF32[82] = 0; uniformF32[83] = 0;
    for (let i = 0; i < 8; i += 1) {
      const po = 84 + i * 4;
      const to = 116 + i * 4;
      const lgt = activeLights[i];
      if (lgt && Array.isArray(lgt.pos)) {
        uniformF32[po + 0] = Number(lgt.pos[0]) || 0;
        uniformF32[po + 1] = Number(lgt.pos[1]) || 0;
        uniformF32[po + 2] = Number(lgt.pos[2]) || 0;
        uniformF32[po + 3] = Math.max(0.2, Number(lgt.radius) || 2.0);
        uniformF32[to + 0] = Math.max(800, Number(lgt.tempK) || 1400);
        uniformF32[to + 1] = Math.max(0, Number(lgt.intensity ?? 1.0));
        uniformF32[to + 2] = Math.max(0, Number(lgt.flicker ?? 0.08));
        uniformF32[to + 3] = 0;
      } else {
        uniformF32[po + 0] = 0; uniformF32[po + 1] = 0; uniformF32[po + 2] = 0; uniformF32[po + 3] = 0;
        uniformF32[to + 0] = 0; uniformF32[to + 1] = 0; uniformF32[to + 2] = 0; uniformF32[to + 3] = 0;
      }
    }
    uniformF32[FRAME_UNIFORM_EYE_RECT_OFFSET + 0] = vx;
    uniformF32[FRAME_UNIFORM_EYE_RECT_OFFSET + 1] = vy;
    uniformF32[FRAME_UNIFORM_EYE_RECT_OFFSET + 2] = vx + vw;
    uniformF32[FRAME_UNIFORM_EYE_RECT_OFFSET + 3] = vy + vh;
    device.queue.writeBuffer(frameBuf, dynOff, uniformF32);

    const enc = device.createCommandEncoder({ label: `${label}-render` });
    const applyVp = (p) => {
      if (useVp) {
        p.setViewport(vx, vy, vw, vh, 0, 1);
        p.setScissorRect(vx, vy, vw, vh);
      }
    };

    // Pass 0: Directional Shadow Map (shared across stereo eyes when updateShadows=false on right eye)
    if (enableShadows && updateShadows && opaqueMeshes.length > 0) {
      const shPass = enc.beginRenderPass({
        colorAttachments: [],
        depthStencilAttachment: {
          view: shadowView,
          depthLoadOp: 'clear',
          depthStoreOp: 'store',
          depthClearValue: 1.0
        }
      });
      shPass.setPipeline(shadowPipe);
      shPass.setBindGroup(0, uniformBg, [dynOff]);
      for (const m of opaqueMeshes) {
        if (!m || !m.vertexBuf) continue;
        shPass.setVertexBuffer(0, m.vertexBuf);
        if (m.indexBuf && m.indexCount > 0) {
          shPass.setIndexBuffer(m.indexBuf, m.indexFormat || 'uint32');
          shPass.drawIndexed(m.indexCount);
        } else if (m.vertexCount > 0) {
          shPass.draw(m.vertexCount);
        }
      }
      shPass.end();
    }

    const clearColor = transparentCanvas
      ? { r: 0, g: 0, b: 0, a: 0 }
      : { r: skyHorizon[0] * 0.6, g: skyHorizon[1] * 0.6, b: skyHorizon[2] * 0.6, a: 1 };
    const mainTargetView = transparentCanvas ? colorView : sceneColorView;

    // Pass 1: Sky + Occluders + Solid PBR + Faceted MPM Shards + Lines
    const pass = enc.beginRenderPass({
      colorAttachments: [{
        view: mainTargetView,
        loadOp: clearTarget ? 'clear' : 'load',
        storeOp: 'store',
        clearValue: clearColor
      }],
      depthStencilAttachment: {
        view: depthView,
        depthLoadOp: clearTarget ? 'clear' : 'load',
        depthStoreOp: 'store',
        depthClearValue: 1.0
      }
    });
    applyVp(pass);

    if (enableSky && !transparentCanvas) {
      pass.setPipeline(skyPipe);
      pass.setBindGroup(0, uniformBg, [dynOff]);
      pass.draw(3);
    }

    if (occluderMeshes.length > 0) {
      pass.setPipeline(occPipe);
      pass.setBindGroup(0, uniformBg, [dynOff]);
      for (const m of occluderMeshes) {
        if (!m || !m.vertexBuf || m.vertexCount <= 0) continue;
        pass.setVertexBuffer(0, m.vertexBuf);
        pass.draw(m.vertexCount);
      }
    }

    if (opaqueMeshes.length > 0) {
      pass.setPipeline(solidPipe);
      pass.setBindGroup(0, solidBg, [dynOff]);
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

    const mpmTelNow = physicsWorld.getTelemetry();
    const activeInst = Math.min(world.mpmCapacity, Math.max(0, mpmTelNow.activeEstimate ?? mpmTelNow.totalSpawned ?? 0));
    if (drawMpm && activeInst > 0) {
      pass.setPipeline(mpmPipe);
      pass.setBindGroup(0, mpmBg, [dynOff]);
      pass.setVertexBuffer(0, shardVertBuf);
      pass.setIndexBuffer(shardIdxBuf, 'uint16');
      pass.drawIndexed(shardGeo.indices.length, activeInst);
    }

    if (lineBuffer && lineBuffer.buffer && lineBuffer.vertexCount > 0) {
      pass.setPipeline(linePipe);
      pass.setBindGroup(0, uniformBg, [dynOff]);
      pass.setVertexBuffer(0, lineBuffer.buffer);
      pass.draw(lineBuffer.vertexCount);
    }
    pass.end();

    // Pass 2 & 3 (opaque worlds): Blit sceneColor -> swapchain, then draw Beer-Lambert refractive water/glass
    if (!transparentCanvas) {
      const bPass = enc.beginRenderPass({
        colorAttachments: [{ view: colorView, loadOp: clearTarget ? 'clear' : 'load', storeOp: 'store', clearValue: clearColor }]
      });
      applyVp(bPass);
      bPass.setPipeline(blitPipe);
      bPass.setBindGroup(0, blitBg);
      bPass.draw(3);
      if (translucentMeshes.length > 0) {
        bPass.setPipeline(trPipe);
        bPass.setBindGroup(0, trBg, [dynOff]);
        for (const m of translucentMeshes) {
          if (!m || !m.vertexBuf) continue;
          bPass.setVertexBuffer(0, m.vertexBuf);
          if (m.indexBuf && m.indexCount > 0) {
            bPass.setIndexBuffer(m.indexBuf, m.indexFormat || 'uint32');
            bPass.drawIndexed(m.indexCount);
          } else if (m.vertexCount > 0) {
            bPass.draw(m.vertexCount);
          }
        }
      }
      bPass.end();
    }

    // Pass 4: Depth-occluded Volumetric FVM Fluid/Fire/Steam raymarch
    if (drawVolumetric && volIntensity > 0.001 && volBgA && volBgB) {
      const vPass = enc.beginRenderPass({
        colorAttachments: [{ view: colorView, loadOp: 'load', storeOp: 'store' }]
      });
      applyVp(vPass);
      vPass.setPipeline(volPipe);
      vPass.setBindGroup(0, world.fluidPing === 0 ? volBgA : volBgB, [dynOff]);
      vPass.draw(3);
      vPass.end();
    }

    // Pass 5: Dedicated depth-cleared viewmodel pass (isolated depth target preserves scene depth across multi-viewport passes)
    if (viewmodelMeshes.length > 0 && viewmodelDepthView) {
      const vmPass = enc.beginRenderPass({
        colorAttachments: [{ view: colorView, loadOp: 'load', storeOp: 'store' }],
        depthStencilAttachment: {
          view: viewmodelDepthView,
          depthLoadOp: 'clear',
          depthStoreOp: 'store',
          depthClearValue: 1.0
        }
      });
      applyVp(vmPass);
      vmPass.setPipeline(solidPipe);
      vmPass.setBindGroup(0, solidBg, [dynOff]);
      for (const m of viewmodelMeshes) {
        if (!m || !m.vertexBuf) continue;
        vmPass.setVertexBuffer(0, m.vertexBuf);
        if (m.indexBuf && m.indexCount > 0) {
          vmPass.setIndexBuffer(m.indexBuf, m.indexFormat || 'uint32');
          vmPass.drawIndexed(m.indexCount);
        } else if (m.vertexCount > 0) {
          vmPass.draw(m.vertexCount);
        }
      }
      vmPass.end();
    }

    device.queue.submit([enc.finish()]);
  }

  function renderStereoFrame({ colorView, width, height, left, right, ...shared }) {
    if (disposed || !Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) return;
    const w = Math.floor(width);
    const h = Math.floor(height);
    if (w < 2) {
      renderFrame({
        ...shared,
        viewmodelMeshes: left.viewmodelMeshes ?? shared.viewmodelMeshes ?? [],
        colorView,
        width: w,
        height: h,
        viewProj: left.viewProj,
        invViewProj: left.invViewProj,
        cameraPos: left.cameraPos,
        viewport: null,
        clearTarget: true,
        updateShadows: true,
        uniformSlot: 0
      });
      return;
    }
    const midX = (left.cameraPos[0] + right.cameraPos[0]) * 0.5;
    const midY = (left.cameraPos[1] + right.cameraPos[1]) * 0.5;
    const midZ = (left.cameraPos[2] + right.cameraPos[2]) * 0.5;
    const stereoShadowCenter = shared.shadowCenter || [
      Math.round(midX / 2) * 2,
      Math.max(8, Math.round(midY / 2) * 2 - 4),
      Math.round(midZ / 2) * 2
    ];
    const halfW = Math.floor(w * 0.5);
    renderFrame({
      ...shared,
      viewmodelMeshes: left.viewmodelMeshes ?? shared.viewmodelMeshes ?? [],
      shadowCenter: stereoShadowCenter,
      colorView,
      width: w,
      height: h,
      viewProj: left.viewProj,
      invViewProj: left.invViewProj,
      cameraPos: left.cameraPos,
      viewport: [0, 0, halfW, h],
      clearTarget: true,
      updateShadows: true,
      uniformSlot: 0
    });
    renderFrame({
      ...shared,
      viewmodelMeshes: right.viewmodelMeshes ?? shared.viewmodelMeshes ?? [],
      shadowCenter: stereoShadowCenter,
      colorView,
      width: w,
      height: h,
      viewProj: right.viewProj,
      invViewProj: right.invViewProj,
      cameraPos: right.cameraPos,
      viewport: [halfW, 0, w - halfW, h],
      clearTarget: false,
      updateShadows: false,
      uniformSlot: 1
    });
  }

  function dispose() {
    disposed = true;
    try { frameBuf.destroy(); } catch {}
    try { depthTex?.destroy?.(); } catch {}
    try { viewmodelDepthTex?.destroy?.(); } catch {}
    try { sceneColorTex?.destroy?.(); } catch {}
    depthTex = null;
    depthView = null;
    viewmodelDepthTex = null;
    viewmodelDepthView = null;
    sceneColorTex = null;
    sceneColorView = null;
    volBgA = null;
    volBgB = null;
    blitBg = null;
    trBg = null;
    rtW = 0;
    rtH = 0;
    try { shadowTex.destroy(); } catch {}
    try { ibl.tex.destroy(); } catch {}
    try { shardVertBuf.destroy(); } catch {}
    try { shardIdxBuf.destroy(); } catch {}
  }

  return {
    renderFrame,
    renderStereoFrame,
    setEmSensorPreset,
    getEmSensorState: () => ({ ...curEmState }),
    dispose,
    frameBuf
  };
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

export function mat4OrthoWebGpu(left, right, bottom, top, near, far) {
  const out = new Float32Array(16);
  const lr = 1.0 / Math.max(1e-5, right - left);
  const bt = 1.0 / Math.max(1e-5, top - bottom);
  const nf = 1.0 / Math.max(1e-5, near - far);
  out[0] = 2.0 * lr;
  out[5] = 2.0 * bt;
  out[10] = nf;
  out[12] = -(right + left) * lr;
  out[13] = -(top + bottom) * bt;
  out[14] = near * nf;
  out[15] = 1.0;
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
