// Shared ULG2 Live WebGPU Physics Bridge (`src/shared/ulgPhysicsBridge.js`).
//
// Directly executes ULG2's canonical Schroeder SS-epoch Law-DAG (`createUnifiedLawGraph`):
//   1. `game-solid-world-coupling` (solid-voxel -> FVM wall porosity + blast/thermal + MPM collision + fluid probes)
//   2. `createUnifiedMlsMpmContinuumOperator`
//   3. `createCompressibleMultiphaseFvmOperator`
//   4. `createGate2ChemistryOperator`

import {
  GPU_BUFFER_USAGE,
  UNIFIED_FLUID_ABI_WGSL,
  UNIFIED_MAT_ROW_WGSL,
  UNIFIED_MPM_ABI_WGSL,
  UNIFIED_MPM_GEOM_FLOATS,
  UNIFIED_MPM_META_U32S,
  UNIFIED_MPM_PARTICLE_FLOATS
} from '@ulg/src/runtime/unified/unifiedAbi.js';
import { LAW_SPATIAL_AUTHORITIES } from '@ulg/src/runtime/sph/lawAdapterContract.js';
import { createUnifiedLawGraph } from '@ulg/src/runtime/unified/unifiedLawGraph.js';
import { createSpatialWorldGpu } from '@ulg/src/runtime/unified/spatialWorldGpu.js';
import { createUnifiedMlsMpmContinuumOperator } from '@ulg/src/runtime/unified/operators/unifiedMlsMpmContinuumGpu.js';
import { createCompressibleMultiphaseFvmOperator } from '@ulg/src/runtime/unified/operators/compressibleMultiphaseFvmGpu.js';
import { createGate2ChemistryOperator } from '@ulg/src/runtime/unified/operators/gate2ChemistryOperatorGpu.js';

export const MAX_FLUID_PROBES = 16;

const ULG_GAME_COLLIDE_AND_BLAST_WGSL = /* wgsl */ `
${UNIFIED_MAT_ROW_WGSL}
${UNIFIED_FLUID_ABI_WGSL}
${UNIFIED_MPM_ABI_WGSL}

struct GameWorldParams {
  grid_dims: vec4<u32>,     // x=nx, y=ny, z=nz, w=mpm_capacity
  domain_min: vec4<f32>,    // xyz = world min (m), w = cell_size (m)
  domain_max: vec4<f32>,    // xyz = world max (m), w = dt_s
  blast_pos: vec4<f32>,     // xyz = blast center (m), w = radius (m)
  blast_cfg: vec4<f32>,     // x = energy_j, y = peak_pressure_pa, z = heat_j, w = active_flag (1/0)
  misc: vec4<f32>,          // x = restitution, y = friction, z = impulse_scale, w = fluid_cell_count
};

@group(0) @binding(0) var<uniform> gp: GameWorldParams;
@group(0) @binding(1) var<storage, read> materials: array<UnifiedMatRow>;
@group(0) @binding(2) var<storage, read> solid_occ: array<u32>;
@group(0) @binding(3) var<storage, read_write> particles: array<UnifiedMpmParticle>;
@group(0) @binding(4) var<storage, read> mpm_meta: array<UnifiedMpmMeta>;
@group(0) @binding(5) var<storage, read_write> fluid_cells: array<UnifiedFluidCell>;
@group(0) @binding(6) var<uniform> fgrid: ActiveGridHeader;
@group(0) @binding(7) var<storage, read> probe_pos: array<vec4<f32>>;
@group(0) @binding(8) var<storage, read_write> probe_out: array<vec4<f32>>;

fn is_cell_solid(ix: i32, iy: i32, iz: i32) -> bool {
  let nx = i32(gp.grid_dims.x);
  let ny = i32(gp.grid_dims.y);
  let nz = i32(gp.grid_dims.z);
  if (ix < 0 || ix >= nx || iy < 0 || iy >= ny || iz < 0 || iz >= nz) {
    return iy < 0;
  }
  let idx = (u32(iz) * u32(ny) + u32(iy)) * u32(nx) + u32(ix);
  if (idx >= arrayLength(&solid_occ)) { return false; }
  return (solid_occ[idx] & 0xffu) != 0u;
}

@compute @workgroup_size(64)
fn collide_and_blast_mpm(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= gp.grid_dims.w) { return; }
  var p = particles[i];
  let mass = p.pos_m.w;
  if (!(mass > 1.0e-5)) { return; }

  let mt = mpm_meta[i];
  let mat_idx = min(mt.mat_id, max(1u, arrayLength(&materials)) - 1u);
  let mat = materials[mat_idx];
  let cp_mat = max(120.0, mat.thermo.z);
  let t_melt = max(250.0, mat.thermo.x);
  let dh_fus = max(1.0e4, mat.phase.x);
  let yield_sig = max(5.0e4, mat.mech.w);

  // 1. Blast impulse, fracture damage & Stefan heating (if active this step)
  if (gp.blast_cfg.w > 0.5) {
    let diff = p.pos_m.xyz - gp.blast_pos.xyz;
    let dist = length(diff);
    let rad = max(0.25, gp.blast_pos.w);
    if (dist < rad) {
      let falloff = pow(1.0 - dist / rad, 1.6);
      let dir = select(vec3<f32>(0.0, 1.0, 0.0), diff / max(1.0e-4, dist), dist > 1.0e-3);
      let dv = (gp.blast_cfg.x * gp.misc.z * falloff) / (max(0.2, mass) * (1.0 + dist * dist));
      p.vel_v0 = vec4<f32>(p.vel_v0.xyz + dir * min(dv, 36.0) + vec3<f32>(0.0, 2.5 * falloff, 0.0), p.vel_v0.w);

      // Fracture damage strictly scaled by local pressure vs real ULG yield_sigma
      let local_p = gp.blast_cfg.y * falloff;
      let dmg_inc = clamp(local_p / max(1.0e5, yield_sig * 0.15), 0.0, 1.0);
      p.c1_dm.w = clamp(p.c1_dm.w + dmg_inc, 0.0, 1.0);

      // Conservative Stefan enthalpy update
      let dq = (gp.blast_cfg.z * falloff) / max(0.1, mass * (1.0 + 2.0 * dist));
      let h_cur = cp_mat * max(1.9, p.c2_t.w) + clamp(p.c0_mf.w, 0.0, 1.0) * dh_fus;
      let h_new = clamp(h_cur + dq, cp_mat * 1.9, cp_mat * (t_melt + 4200.0) + dh_fus);
      let h_sol = cp_mat * t_melt;
      let h_liq = h_sol + dh_fus;
      if (h_new <= h_sol) {
        p.c2_t.w = max(1.9, h_new / cp_mat);
        p.c0_mf.w = 0.0;
      } else if (h_new >= h_liq) {
        p.c2_t.w = min(5500.0, t_melt + (h_new - h_liq) / cp_mat);
        p.c0_mf.w = 1.0;
      } else {
        p.c2_t.w = t_melt;
        p.c0_mf.w = clamp((h_new - h_sol) / dh_fus, 0.0, 1.0);
      }
    }
  }

  // 2. Solid voxel occupancy collision & push-out against destructible terrain / BSP walls
  let cell_sz = max(0.05, gp.domain_min.w);
  let rel = (p.pos_m.xyz - gp.domain_min.xyz) / cell_sz;
  let ix = i32(floor(rel.x));
  let iy = i32(floor(rel.y));
  let iz = i32(floor(rel.z));
  let r_p = clamp(p.f2_r.w, 0.04, 0.45 * cell_sz);

  if (is_cell_solid(ix, iy, iz)) {
    // Push toward nearest open adjacent face
    var best_dir = vec3<f32>(0.0, 1.0, 0.0);
    let frac = rel - vec3<f32>(f32(ix), f32(iy), f32(iz));
    var best_d = 100.0;
    if (!is_cell_solid(ix, iy + 1, iz)) {
      let d = 1.0 - frac.y;
      if (d < best_d) { best_d = d; best_dir = vec3<f32>(0.0, 1.0, 0.0); }
    }
    if (!is_cell_solid(ix, iy - 1, iz)) {
      let d = frac.y;
      if (d < best_d) { best_d = d; best_dir = vec3<f32>(0.0, -1.0, 0.0); }
    }
    if (!is_cell_solid(ix + 1, iy, iz)) {
      let d = 1.0 - frac.x;
      if (d < best_d) { best_d = d; best_dir = vec3<f32>(1.0, 0.0, 0.0); }
    }
    if (!is_cell_solid(ix - 1, iy, iz)) {
      let d = frac.x;
      if (d < best_d) { best_d = d; best_dir = vec3<f32>(-1.0, 0.0, 0.0); }
    }
    if (!is_cell_solid(ix, iy, iz + 1)) {
      let d = 1.0 - frac.z;
      if (d < best_d) { best_d = d; best_dir = vec3<f32>(0.0, 0.0, 1.0); }
    }
    if (!is_cell_solid(ix, iy, iz - 1)) {
      let d = frac.z;
      if (d < best_d) { best_d = d; best_dir = vec3<f32>(0.0, 0.0, -1.0); }
    }
    let push = (best_d + r_p / cell_sz) * cell_sz;
    p.pos_m = vec4<f32>(p.pos_m.xyz + best_dir * push, mass);
    let vn = dot(p.vel_v0.xyz, best_dir);
    if (vn < 0.0) {
      let v_n = best_dir * vn;
      let v_t = p.vel_v0.xyz - v_n;
      let damp = max(0.0, 1.0 - gp.misc.y);
      p.vel_v0 = vec4<f32>(v_t * damp - v_n * gp.misc.x, p.vel_v0.w);
    }
  } else {
    // Check bottom face friction/restitution early so rubble settles crisply
    let frac = rel - vec3<f32>(f32(ix), f32(iy), f32(iz));
    if (frac.y * cell_sz < r_p && is_cell_solid(ix, iy - 1, iz)) {
      p.pos_m.y = gp.domain_min.y + f32(iy) * cell_sz + r_p;
      if (p.vel_v0.y < 0.0) {
        p.vel_v0.y = -p.vel_v0.y * gp.misc.x;
        p.vel_v0.x = p.vel_v0.x * max(0.0, 1.0 - gp.misc.y * 0.65);
        p.vel_v0.z = p.vel_v0.z * max(0.0, 1.0 - gp.misc.y * 0.65);
      }
    }
  }

  // Keep inside domain box
  let eps = r_p + 0.02;
  let lo = gp.domain_min.xyz + vec3<f32>(eps);
  let hi = gp.domain_max.xyz - vec3<f32>(eps);
  if (p.pos_m.x < lo.x) { p.pos_m.x = lo.x; p.vel_v0.x = abs(p.vel_v0.x) * gp.misc.x; }
  if (p.pos_m.x > hi.x) { p.pos_m.x = hi.x; p.vel_v0.x = -abs(p.vel_v0.x) * gp.misc.x; }
  if (p.pos_m.y < lo.y) { p.pos_m.y = lo.y; p.vel_v0.y = abs(p.vel_v0.y) * gp.misc.x; p.vel_v0.x *= 0.85; p.vel_v0.z *= 0.85; }
  if (p.pos_m.y > hi.y) { p.pos_m.y = hi.y; p.vel_v0.y = -abs(p.vel_v0.y) * gp.misc.x; }
  if (p.pos_m.z < lo.z) { p.pos_m.z = lo.z; p.vel_v0.z = abs(p.vel_v0.z) * gp.misc.x; }
  if (p.pos_m.z > hi.z) { p.pos_m.z = hi.z; p.vel_v0.z = -abs(p.vel_v0.z) * gp.misc.x; }

  // Passive radiative cooling to ambient air
  if (p.c2_t.w > 310.0) {
    let dt = max(1.0e-4, gp.domain_max.w);
    p.c2_t.w = max(295.0, p.c2_t.w - (p.c2_t.w - 295.0) * min(0.15, 0.22 * dt));
    if (p.c2_t.w < t_melt && p.c0_mf.w > 0.0) {
      p.c0_mf.w = max(0.0, p.c0_mf.w - 0.18 * dt);
    }
  }

  particles[i] = p;
}

@compute @workgroup_size(64)
fn blast_fluid(@builtin(global_invocation_id) gid: vec3<u32>) {
  let ci = gid.x;
  let cell_count = u32(gp.misc.w);
  if (ci >= cell_count || gp.blast_cfg.w < 0.5) { return; }

  let nx = fgrid.dims.x;
  let ny = fgrid.dims.y;
  let ix = ci % nx;
  let iy = (ci / nx) % ny;
  let iz = ci / (nx * ny);
  let p_cell = fgrid.origin_dt.xyz + (vec3<f32>(f32(ix), f32(iy), f32(iz)) + vec3<f32>(0.5)) * fgrid.spacing_g.xyz;
  let diff = p_cell - gp.blast_pos.xyz;
  let dist = length(diff);
  let rad = max(max(0.5, gp.blast_pos.w), length(fgrid.spacing_g.xyz) * 1.15);
  if (dist >= rad) { return; }

  var fc = fluid_cells[ci];
  let falloff = pow(1.0 - dist / rad, 1.35);
  let dir = select(vec3<f32>(0.0, 1.0, 0.0), diff / max(1.0e-4, dist), dist > 1.0e-3);
  let vol = max(1.0e-4, fgrid.spacing_g.x * fgrid.spacing_g.y * fgrid.spacing_g.z);

  let rho_add = 0.25 * falloff;
  let rho_new = clamp(fc.cons0.x + rho_add, 0.1, 20.0);
  let impulse = (gp.blast_cfg.y * falloff * 0.00018) * (dir + vec3<f32>(0.0, 0.45, 0.0));
  let mom_new = clamp(fc.cons0.yzw + impulse, vec3<f32>(-40.0), vec3<f32>(40.0));
  const h2_add = 0.0; // Explicit chemical H2 comes from Gate 2 chemistry operator, not fabricated on every blast
  let y_h2 = clamp((fc.cons1.w + h2_add) / rho_new, 0.0, 1.0);
  let r_mix = mix(287.0, 4124.0, y_h2 * 0.25);
  let cv = r_mix / 0.32;
  let vel = mom_new / rho_new;
  let ke = 0.5 * rho_new * dot(vel, vel);
  let eff_vol = clamp(vol, 0.25, 4.0);
  let e_add = (gp.blast_cfg.z * falloff) / (eff_vol * max(0.35, 0.45 + 0.04 * dist * dist));
  let e_max = rho_new * cv * 2800.0 + ke;
  let e_new = clamp(fc.cons1.x + rho_add * 896.875 * 293.15 + e_add, 1.0e4, e_max);
  let e_int = max(1.5e5, (e_new - ke) / rho_new);
  let t_new = clamp(e_int / cv, 250.0, 2800.0);
  let p_new = clamp(rho_new * r_mix * t_new, 5.0e4, 1.5e7);

  fc.cons0 = vec4<f32>(rho_new, mom_new.x, mom_new.y, mom_new.z);
  fc.cons1 = vec4<f32>(e_new, clamp(fc.cons1.y + 0.85 * falloff, 0.0, 2.5), fc.cons1.z, clamp(fc.cons1.w + h2_add, 0.0, 0.5));
  fc.prim = vec4<f32>(p_new, t_new, clamp(fc.prim.z + 0.65 * falloff, 0.0, 1.0), fc.prim.w);
  // Leave fc.aux.y untouched (0.0): ULG2 FVM reserves aux.y > 0.25/0.5 for reactor/port HX cooling channels!
  fluid_cells[ci] = fc;
}

@compute @workgroup_size(64)
fn sync_solid_to_fvm(@builtin(global_invocation_id) gid: vec3<u32>) {
  let ci = gid.x;
  let cell_count = u32(gp.misc.w);
  if (ci >= cell_count) { return; }

  let nx = fgrid.dims.x;
  let ny = fgrid.dims.y;
  let ix = ci % nx;
  let iy = (ci / nx) % ny;
  let iz = ci / (nx * ny);
  let cell_sz = max(0.05, gp.domain_min.w);
  let cmin = fgrid.origin_dt.xyz + vec3<f32>(f32(ix), f32(iy), f32(iz)) * fgrid.spacing_g.xyz;

  var open_count = 0.0;
  for (var sz = 0u; sz < 2u; sz = sz + 1u) {
    for (var sy = 0u; sy < 2u; sy = sy + 1u) {
      for (var sx = 0u; sx < 2u; sx = sx + 1u) {
        let f_off = vec3<f32>(select(0.25, 0.75, sx == 1u), select(0.25, 0.75, sy == 1u), select(0.25, 0.75, sz == 1u));
        let wp = cmin + f_off * fgrid.spacing_g.xyz;
        let rel = (wp - gp.domain_min.xyz) / cell_sz;
        if (!is_cell_solid(i32(floor(rel.x)), i32(floor(rel.y)), i32(floor(rel.z)))) {
          open_count = open_count + 1.0;
        }
      }
    }
  }
  var fc = fluid_cells[ci];
  fc.prim.w = open_count * 0.125;
  fluid_cells[ci] = fc;
}

@compute @workgroup_size(16)
fn sample_fvm_probes(@builtin(global_invocation_id) gid: vec3<u32>) {
  let pi = gid.x;
  if (pi >= 16u) { return; }
  let p = probe_pos[pi];
  if (p.w < 0.5) {
    probe_out[pi * 2u + 0u] = vec4<f32>(fgrid.mode_p.y, fgrid.mode_p.z, 0.0, 0.0);
    probe_out[pi * 2u + 1u] = vec4<f32>(0.0, 0.0, 1.0, 0.0);
    return;
  }
  let nx = i32(fgrid.dims.x);
  let ny = i32(fgrid.dims.y);
  let nz = i32(fgrid.dims.z);
  let cpos = (p.xyz - fgrid.origin_dt.xyz) / max(vec3<f32>(1.0e-4), fgrid.spacing_g.xyz);
  let ix = u32(clamp(i32(floor(cpos.x)), 0, nx - 1));
  let iy = u32(clamp(i32(floor(cpos.y)), 0, ny - 1));
  let iz = u32(clamp(i32(floor(cpos.z)), 0, nz - 1));
  let ci = (iz * u32(ny) + iy) * u32(nx) + ix;
  let fc = fluid_cells[ci];
  let rho = max(0.05, fc.cons0.x);
  let vel = fc.cons0.yzw / rho;
  let over_p = fc.prim.x - fgrid.mode_p.y;
  probe_out[pi * 2u + 0u] = vec4<f32>(fc.prim.x, fc.prim.y, vel.x, vel.y);
  probe_out[pi * 2u + 1u] = vec4<f32>(vel.z, max(0.0, fc.cons1.y), fc.prim.w, over_p);
}
`;

export function buildAmbientGasFluidInit(gridDims, {
  ambientPressurePa = 101325.0,
  ambientTempK = 293.15
} = {}) {
  const [nx, ny, nz] = gridDims;
  const count = nx * ny * nz;
  const data = new Float32Array(count * 16);
  const rho = ambientPressurePa / (287.0 * ambientTempK);
  // Match ULG2 `eval_ideal_gas_eos` (r_spec=287, gamma=1.32 => cv = 287 / 0.32 = 896.875)
  const eTot = rho * 896.875 * ambientTempK;
  for (let i = 0; i < count; i += 1) {
    const o = i * 16;
    data[o + 0] = rho;
    data[o + 1] = 0;
    data[o + 2] = 0;
    data[o + 3] = 0;
    data[o + 4] = eTot;
    data[o + 5] = 0;            // vapor/smoke tracer
    data[o + 6] = rho * 0.232;  // ambient O2 mass density
    data[o + 7] = 0;            // combustion product / H2
    data[o + 8] = ambientPressurePa;
    data[o + 9] = ambientTempK;
    data[o + 10] = 0;
    data[o + 11] = 1.0;         // open fluid cell
    data[o + 12] = ambientTempK;
    data[o + 13] = 0;           // soot/aerosol optical density
    data[o + 14] = 0;
    data[o + 15] = 0;
  }
  return data;
}

/**
 * Create a live ULG2 GPU physics world (SpatialWorld + MLS-MPM + FVM + Gate 2 Chemistry + Voxel Collider).
 */
export function createUlgGamePhysicsWorld(device, {
  label = 'ulg-game',
  materialBank,
  domainMinM = [-16, 0, -16],
  domainMaxM = [16, 20, 16],
  fluidGridDims = [16, 12, 16],
  mpmGridDims = [24, 16, 24],
  mpmCapacity = 16384,
  occGridDims = [32, 20, 32],
  occCellSizeM = 1.0,
  gravityY = -9.81,
  ambientTempK = 293.15,
  mpmSubsteps = 8,
  enableChemistry = true
} = {}) {
  if (!device) throw new TypeError('[ulgPhysicsBridge] Live GPUDevice required');
  if (!materialBank || !materialBank.unifiedPacked) {
    throw new TypeError('[ulgPhysicsBridge] materialBank from createGameMaterialBank required');
  }

  const fluidCellsInit = buildAmbientGasFluidInit(fluidGridDims, { ambientTempK });
  const world = createSpatialWorldGpu(device, {
    label,
    gridDims: fluidGridDims,
    domainMinM,
    domainMaxM,
    eosMode: 1, // Ideal multi-species compressible gas/combustion/steam
    ambientPressurePa: 101325.0,
    ambientTempK,
    gravityY,
    enableFluid: true,
    enableMpm: true,
    enableSolidVoxels: true,
    fluidCellsInit,
    mpmCapacity,
    mpmGridDims,
    mpmMeltGridDims: [24, 24, 24],
    mpmDomainMinM: domainMinM,
    mpmDomainMaxM: domainMaxM,
    customMaterialPacked: materialBank.unifiedPacked,
    customMaterialBank: materialBank
  });

  const mpmOp = createUnifiedMlsMpmContinuumOperator(world, {
    substeps: mpmSubsteps,
    floorYM: domainMinM[1],
    muFriction: 0.55,
    velDragS1: 0.25,
    fluidFsiDragCd: 0.9,
    enableShellSpawning: false,
    xpbdIters: 0,
    ambientTempK
  });

  const fvmOp = createCompressibleMultiphaseFvmOperator(world, {
    substeps: 1,
    reactionMode: 0,
    wallBcMask: 0x07, // Closed reflective box (bit 6 open_sky_top hardcodes gamma=1.4 cv=717.5, incompatible with eosMode=1 gamma=1.32)
    cflAcousticCap: 450.0,
    darcyDragS: 0.0,
    outletPressurePa: 101325.0
  });

  let chemOp = null;
  if (enableChemistry) {
    try {
      chemOp = createGate2ChemistryOperator(world, {
        materialKeys: materialBank.keys,
        includeFuelCombustion: true,
        includeAmbientO2: true,
        includeAmbientH2O: true
      });
    } catch (err) {
      console.warn(`[${label}] Gate 2 Chemistry operator disabled:`, err?.message || err);
      chemOp = null;
    }
  }

  // Solid voxel occupancy buffer for MPM <-> destructible world collisions AND FVM wall porosity
  const [ox, oy, oz] = occGridDims;
  const occCount = Math.max(1, ox * oy * oz);
  const solidOccData = new Uint32Array(occCount);
  const solidOccBuf = device.createBuffer({
    label: `${label}-solid-occ`,
    size: Math.max(64, occCount * 4),
    usage: GPU_BUFFER_USAGE.STORAGE | GPU_BUFFER_USAGE.COPY_DST
  });

  const paramsBuf = device.createBuffer({
    label: `${label}-game-params`,
    size: 96,
    usage: GPU_BUFFER_USAGE.UNIFORM | GPU_BUFFER_USAGE.COPY_DST
  });

  // Live FVM entity probe buffers (up to MAX_FLUID_PROBES = 16 world positions)
  const probePosData = new Float32Array(MAX_FLUID_PROBES * 4);
  const probePosBuf = device.createBuffer({
    label: `${label}-probe-pos`,
    size: MAX_FLUID_PROBES * 16,
    usage: GPU_BUFFER_USAGE.STORAGE | GPU_BUFFER_USAGE.COPY_DST
  });
  const probeOutBuf = device.createBuffer({
    label: `${label}-probe-out`,
    size: MAX_FLUID_PROBES * 32,
    usage: GPU_BUFFER_USAGE.STORAGE | GPU_BUFFER_USAGE.COPY_SRC
  });
  const probeReadBuf = device.createBuffer({
    label: `${label}-probe-read`,
    size: MAX_FLUID_PROBES * 32,
    usage: GPU_BUFFER_USAGE.MAP_READ | GPU_BUFFER_USAGE.COPY_DST
  });

  const shaderMod = device.createShaderModule({
    label: `${label}-collide-blast`,
    code: ULG_GAME_COLLIDE_AND_BLAST_WGSL
  });
  const bgl = device.createBindGroupLayout({
    entries: [
      { binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform' } },
      { binding: 1, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'read-only-storage' } },
      { binding: 2, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'read-only-storage' } },
      { binding: 3, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } },
      { binding: 4, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'read-only-storage' } },
      { binding: 5, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } },
      { binding: 6, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform' } },
      { binding: 7, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'read-only-storage' } },
      { binding: 8, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } }
    ]
  });
  const pLayout = device.createPipelineLayout({ bindGroupLayouts: [bgl] });
  const collideBlastPipe = device.createComputePipeline({
    label: `${label}-collide-blast-pipe`,
    layout: pLayout,
    compute: { module: shaderMod, entryPoint: 'collide_and_blast_mpm' }
  });
  const blastFluidPipe = device.createComputePipeline({
    label: `${label}-blast-fluid-pipe`,
    layout: pLayout,
    compute: { module: shaderMod, entryPoint: 'blast_fluid' }
  });
  const syncSolidToFvmPipe = device.createComputePipeline({
    label: `${label}-sync-solid-fvm-pipe`,
    layout: pLayout,
    compute: { module: shaderMod, entryPoint: 'sync_solid_to_fvm' }
  });
  const sampleProbesPipe = device.createComputePipeline({
    label: `${label}-sample-probes-pipe`,
    layout: pLayout,
    compute: { module: shaderMod, entryPoint: 'sample_fvm_probes' }
  });

  const makeBg = (ping) => device.createBindGroup({
    layout: bgl,
    entries: [
      { binding: 0, resource: { buffer: paramsBuf } },
      { binding: 1, resource: { buffer: world.materialBuf } },
      { binding: 2, resource: { buffer: solidOccBuf } },
      { binding: 3, resource: { buffer: world.mpmParticlesBuf } },
      { binding: 4, resource: { buffer: world.mpmMetaBuf } },
      { binding: 5, resource: { buffer: ping === 0 ? world.fluidBufA : world.fluidBufB } },
      { binding: 6, resource: { buffer: world.gridHeaderBuf } },
      { binding: 7, resource: { buffer: probePosBuf } },
      { binding: 8, resource: { buffer: probeOutBuf } }
    ]
  });
  const bgA = makeBg(0);
  const bgB = makeBg(1);

  // Ring-buffer pool cursor for dynamic MPM particle spawns
  let ringCursor = 0;
  let totalSpawned = 0;
  let nextBodyId = 1;
  const pendingBlasts = [];
  const paramsAb = new ArrayBuffer(96);
  const paramsU32 = new Uint32Array(paramsAb, 0, 4);
  const paramsF32 = new Float32Array(paramsAb, 16, 20);
  let curMinM = [...domainMinM];
  let curMaxM = [...domainMaxM];
  let curOccCellSizeM = occCellSizeM;
  let disposed = false;

  const pTmp = new Float32Array(UNIFIED_MPM_PARTICLE_FLOATS);
  const mTmp = new Uint32Array(UNIFIED_MPM_META_U32S);
  const gTmp = new Float32Array(UNIFIED_MPM_GEOM_FLOATS);

  function spawnMpmCluster({
    positions,
    velocities = null,
    matKeyOrId,
    tempK = 293.15,
    radiusM = 0.22,
    massScale = 1.0,
    damageInit = 0.0,
    flags = 0
  } = {}) {
    if (disposed || !Array.isArray(positions) || positions.length === 0) return 0;
    const matInfo = materialBank.getMaterialInfo(matKeyOrId);
    const matIdx = matInfo.index >>> 0;
    const bodyId = (nextBodyId++) >>> 0;
    const vol0 = Math.max(1e-4, (4 / 3) * Math.PI * Math.pow(radiusM, 3));
    const massKg = Math.max(0.25, Math.min(2500.0, matInfo.rho0 * vol0 * massScale));
    const initMelt = tempK >= matInfo.tMelt ? 1.0 : 0.0;

    // Upload in contiguous ring chunks
    const n = positions.length;
    const maxChunk = Math.min(n, mpmCapacity);
    const pBatch = new Float32Array(maxChunk * UNIFIED_MPM_PARTICLE_FLOATS);
    const mBatch = new Uint32Array(maxChunk * UNIFIED_MPM_META_U32S);
    const gBatch = new Float32Array(maxChunk * UNIFIED_MPM_GEOM_FLOATS);

    let written = 0;
    while (written < n) {
      const startSlot = ringCursor;
      const take = Math.min(n - written, mpmCapacity - startSlot, maxChunk);
      for (let k = 0; k < take; k += 1) {
        const src = positions[written + k];
        const vel = velocities ? (velocities[written + k] || [0, 0, 0]) : [0, 0, 0];
        const po = k * UNIFIED_MPM_PARTICLE_FLOATS;
        const mo = k * UNIFIED_MPM_META_U32S;
        const go = k * UNIFIED_MPM_GEOM_FLOATS;
        pBatch[po + 0] = src[0];
        pBatch[po + 1] = src[1];
        pBatch[po + 2] = src[2];
        pBatch[po + 3] = massKg;
        pBatch[po + 4] = vel[0] || 0;
        pBatch[po + 5] = vel[1] || 0;
        pBatch[po + 6] = vel[2] || 0;
        pBatch[po + 7] = vol0;
        pBatch[po + 8] = 1; pBatch[po + 9] = 0; pBatch[po + 10] = 0; pBatch[po + 11] = 1;
        pBatch[po + 12] = 0; pBatch[po + 13] = 1; pBatch[po + 14] = 0; pBatch[po + 15] = 0;
        pBatch[po + 16] = 0; pBatch[po + 17] = 0; pBatch[po + 18] = 1; pBatch[po + 19] = radiusM;
        pBatch[po + 20] = 0; pBatch[po + 21] = 0; pBatch[po + 22] = 0; pBatch[po + 23] = initMelt;
        pBatch[po + 24] = 0; pBatch[po + 25] = 0; pBatch[po + 26] = 0; pBatch[po + 27] = damageInit;
        pBatch[po + 28] = 0; pBatch[po + 29] = 0; pBatch[po + 30] = 0; pBatch[po + 31] = tempK;

        mBatch[mo + 0] = matIdx;
        mBatch[mo + 1] = bodyId;
        mBatch[mo + 2] = flags >>> 0;
        mBatch[mo + 3] = 0xffffffff;

        gBatch[go + 0] = radiusM;
        gBatch[go + 1] = radiusM;
        gBatch[go + 2] = radiusM;
        gBatch[go + 3] = 0;
        gBatch[go + 4] = 1;
        gBatch[go + 5] = 0;
        gBatch[go + 6] = 0;
        gBatch[go + 7] = 0;
      }

      const pBytes = take * UNIFIED_MPM_PARTICLE_FLOATS * 4;
      const mBytes = take * UNIFIED_MPM_META_U32S * 4;
      const gBytes = take * UNIFIED_MPM_GEOM_FLOATS * 4;
      device.queue.writeBuffer(world.mpmParticlesBuf, startSlot * 128, pBatch, 0, take * UNIFIED_MPM_PARTICLE_FLOATS);
      device.queue.writeBuffer(world.mpmMetaBuf, startSlot * 16, mBatch, 0, take * UNIFIED_MPM_META_U32S);
      device.queue.writeBuffer(world.mpmGeomBuf, startSlot * 32, gBatch, 0, take * UNIFIED_MPM_GEOM_FLOATS);
      void pBytes; void mBytes; void gBytes;

      ringCursor = (ringCursor + take) % mpmCapacity;
      totalSpawned += take;
      liveParticleCount = Math.min(mpmCapacity, liveParticleCount + take);
      written += take;
    }

    device.queue.writeBuffer(world.mpmHeaderBuf, 0, new Uint32Array([liveParticleCount >>> 0, mpmCapacity >>> 0, totalSpawned >>> 0, 0]));
    return n;
  }

  function injectBlastAndThermal({
    posM,
    radiusM = 4.0,
    energyJ = 4.5e5,
    peakPressurePa = 1.2e6,
    heatJ = 8.0e5,
    impulseScale = 0.0025
  } = {}) {
    if (disposed || !posM) return;
    pendingBlasts.push({
      posM: [Number(posM[0]) || 0, Number(posM[1]) || 0, Number(posM[2]) || 0],
      radiusM: Math.max(0.4, Number(radiusM) || 4.0),
      energyJ: Math.max(0, Number(energyJ) || 0),
      peakPressurePa: Math.max(0, Number(peakPressurePa) || 0),
      heatJ: Math.max(0, Number(heatJ) || 0),
      impulseScale: Math.max(0, Number(impulseScale) || 0.0025)
    });
  }

  let solidOccDirty = false;
  let hasSolidUpload = false;
  let probeCount = 0;
  let probeReadPending = false;
  let lastFluidProbes = Array.from({ length: MAX_FLUID_PROBES }, () => ({
    pressurePa: 101325.0,
    tempK: ambientTempK,
    vel: [0, 0, 0],
    smoke: 0,
    openFrac: 1.0,
    overpressurePa: 0
  }));

  function uploadSolidOccupancy(u32Array) {
    if (disposed || !u32Array) return;
    const n = Math.min(solidOccData.length, u32Array.length);
    solidOccData.set(u32Array.subarray(0, n));
    device.queue.writeBuffer(solidOccBuf, 0, solidOccData);
    hasSolidUpload = true;
    solidOccDirty = true;
  }

  function updateSolidCell(ix, iy, iz, packedVal) {
    if (disposed) return;
    if (ix < 0 || ix >= ox || iy < 0 || iy >= oy || iz < 0 || iz >= oz) return;
    const idx = (iz * oy + iy) * ox + ix;
    solidOccData[idx] = packedVal >>> 0;
    device.queue.writeBuffer(solidOccBuf, idx * 4, solidOccData, idx, 1);
    hasSolidUpload = true;
    solidOccDirty = true;
  }

  function setFluidProbes(positions = []) {
    if (disposed) return;
    const list = Array.isArray(positions) ? positions : [];
    probeCount = Math.min(MAX_FLUID_PROBES, list.length);
    for (let i = 0; i < MAX_FLUID_PROBES; i += 1) {
      const o = i * 4;
      if (i < probeCount && list[i]) {
        probePosData[o + 0] = Number(list[i][0]) || 0;
        probePosData[o + 1] = Number(list[i][1]) || 0;
        probePosData[o + 2] = Number(list[i][2]) || 0;
        probePosData[o + 3] = 1.0;
      } else {
        probePosData[o + 0] = 0;
        probePosData[o + 1] = 0;
        probePosData[o + 2] = 0;
        probePosData[o + 3] = 0.0;
      }
    }
    device.queue.writeBuffer(probePosBuf, 0, probePosData);
  }

  let resetEpoch = 0;
  let probeEpoch = 0;
  let liveParticleCount = 0;
  let lastError = null;
  const emptyMpmTel = { activeCount: 0, moltenCount: 0, fracturedCount: 0, totalMassKg: 0, moltenMassKg: 0, maxTempK: ambientTempK, maxDamage: 0, kineticEnergyJ: 0 };
  const emptyFvmTel = { totalMassKg: 0, totalEnergyJ: 0, meanPressurePa: 101325, maxPressurePa: 101325, meanTempK: ambientTempK, maxTempK: ambientTempK, meanPhaseFrac: 1, totalSpecies2Kg: 0, liquidCellCount: 0, maxWaveSpeedMs: 343 };

  function clearParticles({ preserveTelemetry = false } = {}) {
    if (disposed) return;
    ringCursor = 0;
    liveParticleCount = 0;
    pendingBlasts.length = 0;
    curBlast = null;
    probeEpoch += 1;
    if (!preserveTelemetry) {
      resetEpoch += 1;
      totalSpawned = 0;
      totalBlastsInjected = 0;
      forceNextFvmRead = false;
      peakFvmTempK = ambientTempK;
      peakFvmPressurePa = 101325.0;
      lastMpmTel = { ...emptyMpmTel };
      lastFvmTel = { ...emptyFvmTel };
      lastChemTel = chemOp
        ? { ...lastChemTel, reactedMassKg: 0, heatReleasedJ: 0, gasEvolvedKg: 0, combustionPowerW: 0 }
        : { ruleCount: 0, reactedMassKg: 0, heatReleasedJ: 0, gasEvolvedKg: 0, combustionPowerW: 0 };
      try { chemOp?.resetStats?.(); } catch {}
      lastFluidProbes = Array.from({ length: MAX_FLUID_PROBES }, () => ({
        pressurePa: 101325.0,
        tempK: ambientTempK,
        vel: [0, 0, 0],
        smoke: 0,
        openFrac: 1.0,
        overpressurePa: 0
      }));
    }
    const zeros = new Float32Array(Math.min(mpmCapacity, 4096) * UNIFIED_MPM_PARTICLE_FLOATS);
    for (let off = 0; off < mpmCapacity; off += 4096) {
      const cnt = Math.min(4096, mpmCapacity - off);
      device.queue.writeBuffer(world.mpmParticlesBuf, off * 128, zeros, 0, cnt * UNIFIED_MPM_PARTICLE_FLOATS);
    }
    device.queue.writeBuffer(world.mpmHeaderBuf, 0, new Uint32Array([0, mpmCapacity >>> 0, 0, 0]));
    device.queue.writeBuffer(world.fluidBufA, 0, fluidCellsInit);
    device.queue.writeBuffer(world.fluidBufB, 0, fluidCellsInit);
    if (hasSolidUpload) solidOccDirty = true;
  }

  let stepCount = 0;
  let totalBlastsInjected = 0;
  let mpmReadPending = false;
  let fvmReadPending = false;
  let forceNextFvmRead = false;
  let chemReadPending = false;
  let lastMpmTel = mpmOp.getTelemetry();
  let lastFvmTel = fvmOp.getTelemetry();
  let lastChemTel = chemOp ? chemOp.getTelemetry() : { ruleCount: 0, reactedMassKg: 0, heatReleasedJ: 0, gasEvolvedKg: 0, combustionPowerW: 0 };
  let peakFvmTempK = ambientTempK;
  let peakFvmPressurePa = 101325.0;

  // Canonical ULG2 Schroeder SS-epoch Law-DAG scheduler
  const lawGraph = createUnifiedLawGraph(world, { label: `${label}-law-dag` });
  let curBlast = null;
  let curWantProbeRead = false;

  const couplingOp = {
    id: 'game-solid-world-coupling',
    after: [],
    spatialAuthority: LAW_SPATIAL_AUTHORITIES.CANONICAL_SS_EPOCH,
    reads: ['solid-occ', 'fluid-state', 'mpm-particles'],
    writes: ['fluid-state', 'mpm-particles', 'fluid-probes'],
    isActive: () => true,
    prepareStep(_w, clampedDt) {
      paramsU32[0] = ox >>> 0;
      paramsU32[1] = oy >>> 0;
      paramsU32[2] = oz >>> 0;
      paramsU32[3] = mpmCapacity >>> 0;

      paramsF32[0] = curMinM[0];
      paramsF32[1] = curMinM[1];
      paramsF32[2] = curMinM[2];
      paramsF32[3] = curOccCellSizeM;

      paramsF32[4] = curMaxM[0];
      paramsF32[5] = curMaxM[1];
      paramsF32[6] = curMaxM[2];
      paramsF32[7] = clampedDt;

      if (curBlast) {
        paramsF32[8] = curBlast.posM[0];
        paramsF32[9] = curBlast.posM[1];
        paramsF32[10] = curBlast.posM[2];
        paramsF32[11] = curBlast.radiusM;
        paramsF32[12] = curBlast.energyJ;
        paramsF32[13] = curBlast.peakPressurePa;
        paramsF32[14] = curBlast.heatJ;
        paramsF32[15] = 1.0;
      } else {
        paramsF32[8] = 0; paramsF32[9] = 0; paramsF32[10] = 0; paramsF32[11] = 0;
        paramsF32[12] = 0; paramsF32[13] = 0; paramsF32[14] = 0; paramsF32[15] = 0;
      }
      paramsF32[16] = 0.25; // restitution
      paramsF32[17] = 0.35; // friction
      paramsF32[18] = curBlast ? curBlast.impulseScale : 0.0025;
      paramsF32[19] = world.grid.cellCount;
      device.queue.writeBuffer(paramsBuf, 0, paramsAb);
    },
    encodeStep(encoder, w) {
      const cPass = encoder.beginComputePass({ label: `${label}-collide-blast` });
      const bg = w.fluidPing === 0 ? bgA : bgB;
      const cellWg = Math.max(1, Math.ceil(w.grid.cellCount / 64));

      // Keep both ping-pong fluid buffers' wall porosity (`prim.w`) synced with destructible solid occupancy
      if (solidOccDirty && hasSolidUpload) {
        cPass.setPipeline(syncSolidToFvmPipe);
        cPass.setBindGroup(0, bgA);
        cPass.dispatchWorkgroups(cellWg);
        cPass.setBindGroup(0, bgB);
        cPass.dispatchWorkgroups(cellWg);
        solidOccDirty = false;
      }
      if (curBlast) {
        cPass.setPipeline(blastFluidPipe);
        cPass.setBindGroup(0, bg);
        cPass.dispatchWorkgroups(cellWg);
      }
      if (liveParticleCount > 0) {
        cPass.setPipeline(collideBlastPipe);
        cPass.setBindGroup(0, bg);
        cPass.dispatchWorkgroups(Math.max(1, Math.ceil(mpmCapacity / 64)));
      }
      const doProbes = curWantProbeRead && probeCount > 0 && !probeReadPending && probeReadBuf.mapState === 'unmapped';
      if (doProbes) {
        cPass.setPipeline(sampleProbesPipe);
        cPass.setBindGroup(0, bg);
        cPass.dispatchWorkgroups(1);
      }
      cPass.end();

      if (doProbes) {
        const myEpoch = resetEpoch;
        const myProbeEpoch = probeEpoch;
        encoder.copyBufferToBuffer(probeOutBuf, 0, probeReadBuf, 0, MAX_FLUID_PROBES * 32);
        probeReadPending = true;
        return async () => {
          try {
            await probeReadBuf.mapAsync(GPUMapMode.READ);
            const raw = probeReadBuf.getMappedRange().slice(0);
            probeReadBuf.unmap();
            if (myEpoch !== resetEpoch || myProbeEpoch !== probeEpoch) return lastFluidProbes;
            const f = new Float32Array(raw);
            for (let i = 0; i < MAX_FLUID_PROBES; i += 1) {
              const o = i * 8;
              lastFluidProbes[i] = {
                pressurePa: f[o + 0],
                tempK: f[o + 1],
                vel: [f[o + 2], f[o + 3], f[o + 4]],
                smoke: f[o + 5],
                openFrac: f[o + 6],
                overpressurePa: f[o + 7]
              };
            }
          } catch (err) {
            try { if (probeReadBuf.mapState === 'mapped') probeReadBuf.unmap(); } catch {}
            lastError = String(err?.message || err);
          } finally { probeReadPending = false; }
          return lastFluidProbes;
        };
      }
      return null;
    },
    getTelemetry: () => ({ probeCount, solidWallCoupled: hasSolidUpload })
  };

  lawGraph.registerOperator(couplingOp);
  lawGraph.registerOperator({
    ...mpmOp,
    after: ['game-solid-world-coupling'],
    isActive: () => liveParticleCount > 0,
    encodeStep(encoder, w, dtS, opts) {
      const fn = mpmOp.encodeStep(encoder, w, dtS, opts);
      if (fn) {
        const myEpoch = resetEpoch;
        mpmReadPending = true;
        return async () => {
          try {
            const tel = await fn();
            if (tel && myEpoch === resetEpoch) lastMpmTel = tel;
            return tel;
          } finally {
            mpmReadPending = false;
          }
        };
      }
      return null;
    }
  });
  lawGraph.registerOperator({
    ...fvmOp,
    after: ['game-solid-world-coupling'],
    isActive: () => Boolean(world.hasFluid),
    encodeStep(encoder, w, dtS, opts) {
      const fn = fvmOp.encodeStep(encoder, w, dtS, opts);
      if (fn) {
        const myEpoch = resetEpoch;
        fvmReadPending = true;
        if (forceNextFvmRead) forceNextFvmRead = false;
        return async () => {
          try {
            const tel = await fn();
            if (tel && myEpoch === resetEpoch) {
              lastFvmTel = tel;
              if (tel.maxTempK > peakFvmTempK) peakFvmTempK = tel.maxTempK;
              if (tel.maxPressurePa > peakFvmPressurePa) peakFvmPressurePa = tel.maxPressurePa;
            }
            return tel;
          } finally {
            fvmReadPending = false;
          }
        };
      }
      return null;
    }
  });
  if (chemOp) {
    lawGraph.registerOperator({
      ...chemOp,
      after: ['game-solid-world-coupling'],
      isActive: () => liveParticleCount > 0,
      encodeStep(encoder, w, dtS, opts) {
        const fn = chemOp.encodeStep(encoder, w, dtS, opts);
        if (fn) {
          const myEpoch = resetEpoch;
          chemReadPending = true;
          return async () => {
            try {
              const tel = await fn();
              if (tel && myEpoch === resetEpoch) lastChemTel = tel;
              return tel;
            } finally {
              chemReadPending = false;
            }
          };
        }
        return null;
      }
    });
  }

  function step(dtS = 1 / 60, { readTelemetry = false } = {}) {
    if (disposed) return;
    const clampedDt = Math.max(1e-4, Math.min(0.033, Number(dtS) || 1 / 60));
    curBlast = pendingBlasts.length > 0 ? pendingBlasts.shift() : null;
    if (curBlast) {
      totalBlastsInjected += 1;
      forceNextFvmRead = true;
    }
    const doReadMpm = readTelemetry && !mpmReadPending;
    const wantFvmRead = (readTelemetry || forceNextFvmRead) && !fvmReadPending;
    const doReadChem = Boolean(chemOp && readTelemetry && !chemReadPending);
    curWantProbeRead = readTelemetry || Boolean(curBlast);

    const operatorParams = {
      [mpmOp.id]: { readTelemetry: doReadMpm },
      [fvmOp.id]: { readTelemetry: wantFvmRead }
    };
    if (chemOp) operatorParams[chemOp.id] = { readTelemetry: doReadChem };

    // Executes synchronously through device.queue.submit([encoder.finish()]) inside ONE command buffer;
    // any GPU telemetry/probe readbacks resolve cleanly on the returned promise.
    void lawGraph.executeStep(clampedDt, {
      readTelemetry: doReadMpm || wantFvmRead || doReadChem || curWantProbeRead,
      operatorParams
    }).catch((err) => {
      lastError = String(err?.message || err);
      console.warn(`[${label}] lawGraph step error:`, lastError);
    });
    stepCount += 1;
  }

  function getTelemetry() {
    return {
      stepCount,
      simTimeS: world.simTimeS,
      totalSpawned,
      activeEstimate: liveParticleCount,
      totalBlastsInjected,
      solidWallCoupled: hasSolidUpload,
      lastError,
      lawGraph: {
        order: lawGraph.getTopologicalOrder(),
        ...lawGraph.getStats()
      },
      mpm: { ...lastMpmTel },
      fvm: { ...lastFvmTel, peakTempK: peakFvmTempK, peakPressurePa: peakFvmPressurePa },
      chem: { ...lastChemTel }
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    try { lawGraph.dispose(); } catch {}
    try { solidOccBuf.destroy(); } catch {}
    try { paramsBuf.destroy(); } catch {}
    try { probePosBuf.destroy(); } catch {}
    try { probeOutBuf.destroy(); } catch {}
    try { probeReadBuf.destroy(); } catch {}
    try { world.dispose(); } catch {}
  }

  // Silence unused scratch variables
  void pTmp; void mTmp; void gTmp;

  return {
    world,
    materialBank,
    lawGraph,
    mpmOp,
    fvmOp,
    chemOp,
    occGridDims: [ox, oy, oz],
    get occCellSizeM() { return curOccCellSizeM; },
    get domainMinM() { return [...curMinM]; },
    get domainMaxM() { return [...curMaxM]; },
    recenterDomain(nextMin, nextMax, nextCellSizeM = curOccCellSizeM) {
      curMinM = [...nextMin];
      curMaxM = [...nextMax];
      curOccCellSizeM = nextCellSizeM;
      world.adaptMpmDomain(nextMin, nextMax);
      world.recenterGridOrigin(nextMin, nextMax);
      if (hasSolidUpload) solidOccDirty = true;
    },
    spawnMpmCluster,
    injectBlastAndThermal,
    uploadSolidOccupancy,
    updateSolidCell,
    setFluidProbes,
    getFluidProbes: () => lastFluidProbes.slice(0, probeCount),
    clearParticles,
    step,
    getTelemetry,
    dispose
  };
}
