// Shared ULG2 Live WebGPU Physics Bridge (`src/shared/ulgPhysicsBridge.js`).
//
// Directly executes ULG2's canonical WebGPU multiphysics stack:
//   - `createSpatialWorldGpu`
//   - `createUnifiedMlsMpmContinuumOperator`
//   - `createCompressibleMultiphaseFvmOperator`
//   - `createGate2ChemistryOperator`
// Plus one fused GPU compute module for:
//   - Blast overpressure + thermal energy injection into FVM fluid AND MPM particles
//   - Solid voxel occupancy collision (destructible terrain / BSP walls) against MPM particles

import {
  GPU_BUFFER_USAGE,
  UNIFIED_FLUID_ABI_WGSL,
  UNIFIED_MAT_ROW_WGSL,
  UNIFIED_MPM_ABI_WGSL,
  UNIFIED_MPM_GEOM_FLOATS,
  UNIFIED_MPM_META_U32S,
  UNIFIED_MPM_PARTICLE_FLOATS
} from '@ulg/src/runtime/unified/unifiedAbi.js';
import { createSpatialWorldGpu } from '@ulg/src/runtime/unified/spatialWorldGpu.js';
import { createUnifiedMlsMpmContinuumOperator } from '@ulg/src/runtime/unified/operators/unifiedMlsMpmContinuumGpu.js';
import { createCompressibleMultiphaseFvmOperator } from '@ulg/src/runtime/unified/operators/compressibleMultiphaseFvmGpu.js';
import { createGate2ChemistryOperator } from '@ulg/src/runtime/unified/operators/gate2ChemistryOperatorGpu.js';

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
  let h2_add = 0.015 * falloff;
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
  fc.prim = vec4<f32>(p_new, t_new, clamp(fc.prim.z + 0.65 * falloff, 0.0, 1.0), 1.0);
  // Leave fc.aux.y untouched (0.0): ULG2 FVM reserves aux.y > 0.25/0.5 for reactor/port HX cooling channels!
  fluid_cells[ci] = fc;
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

  // Solid voxel occupancy buffer for MPM <-> destructible world collisions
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
      { binding: 6, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform' } }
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

  const makeBg = (ping) => device.createBindGroup({
    layout: bgl,
    entries: [
      { binding: 0, resource: { buffer: paramsBuf } },
      { binding: 1, resource: { buffer: world.materialBuf } },
      { binding: 2, resource: { buffer: solidOccBuf } },
      { binding: 3, resource: { buffer: world.mpmParticlesBuf } },
      { binding: 4, resource: { buffer: world.mpmMetaBuf } },
      { binding: 5, resource: { buffer: ping === 0 ? world.fluidBufA : world.fluidBufB } },
      { binding: 6, resource: { buffer: world.gridHeaderBuf } }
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
      written += take;
    }

    const activeEst = Math.min(mpmCapacity, totalSpawned);
    device.queue.writeBuffer(world.mpmHeaderBuf, 0, new Uint32Array([activeEst >>> 0, mpmCapacity >>> 0, totalSpawned >>> 0, 0]));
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

  function uploadSolidOccupancy(u32Array) {
    if (disposed || !u32Array) return;
    const n = Math.min(solidOccData.length, u32Array.length);
    solidOccData.set(u32Array.subarray(0, n));
    device.queue.writeBuffer(solidOccBuf, 0, solidOccData);
  }

  function updateSolidCell(ix, iy, iz, packedVal) {
    if (disposed) return;
    if (ix < 0 || ix >= ox || iy < 0 || iy >= oy || iz < 0 || iz >= oz) return;
    const idx = (iz * oy + iy) * ox + ix;
    solidOccData[idx] = packedVal >>> 0;
    device.queue.writeBuffer(solidOccBuf, idx * 4, solidOccData, idx, 1);
  }

  function clearParticles() {
    if (disposed) return;
    ringCursor = 0;
    totalSpawned = 0;
    const zeros = new Float32Array(Math.min(mpmCapacity, 4096) * UNIFIED_MPM_PARTICLE_FLOATS);
    for (let off = 0; off < mpmCapacity; off += 4096) {
      const cnt = Math.min(4096, mpmCapacity - off);
      device.queue.writeBuffer(world.mpmParticlesBuf, off * 128, zeros, 0, cnt * UNIFIED_MPM_PARTICLE_FLOATS);
    }
    device.queue.writeBuffer(world.mpmHeaderBuf, 0, new Uint32Array([0, mpmCapacity >>> 0, 0, 0]));
    device.queue.writeBuffer(world.fluidBufA, 0, fluidCellsInit);
    device.queue.writeBuffer(world.fluidBufB, 0, fluidCellsInit);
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

  function step(dtS = 1 / 60, { readTelemetry = false } = {}) {
    if (disposed) return;
    const clampedDt = Math.max(1e-4, Math.min(0.033, Number(dtS) || 1 / 60));
    const blast = pendingBlasts.length > 0 ? pendingBlasts.shift() : null;
    if (blast) totalBlastsInjected += 1;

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

    if (blast) {
      paramsF32[8] = blast.posM[0];
      paramsF32[9] = blast.posM[1];
      paramsF32[10] = blast.posM[2];
      paramsF32[11] = blast.radiusM;
      paramsF32[12] = blast.energyJ;
      paramsF32[13] = blast.peakPressurePa;
      paramsF32[14] = blast.heatJ;
      paramsF32[15] = 1.0;
    } else {
      paramsF32[8] = 0; paramsF32[9] = 0; paramsF32[10] = 0; paramsF32[11] = 0;
      paramsF32[12] = 0; paramsF32[13] = 0; paramsF32[14] = 0; paramsF32[15] = 0;
    }
    paramsF32[16] = 0.25; // restitution
    paramsF32[17] = 0.35; // friction
    paramsF32[18] = blast ? blast.impulseScale : 0.0025;
    paramsF32[19] = world.grid.cellCount;
    device.queue.writeBuffer(paramsBuf, 0, paramsAb);

    const doReadMpm = readTelemetry && !mpmReadPending;
    const doReadFvm = readTelemetry && !fvmReadPending;
    const doReadChem = Boolean(chemOp && readTelemetry && !chemReadPending);

    // Prepare all ULG2 operators
    world.writeGridHeader(clampedDt, world.simTimeS);
    mpmOp.prepareStep(world, clampedDt);
    fvmOp.prepareStep(world, clampedDt);
    if (chemOp) chemOp.prepareStep(world, clampedDt);

    const encoder = device.createCommandEncoder({ label: `${label}-step-${stepCount}` });

    // 1. Blast fluid + MPM collide/blast pass
    const cPass = encoder.beginComputePass({ label: `${label}-collide-blast` });
    const bg = world.fluidPing === 0 ? bgA : bgB;
    if (blast) {
      cPass.setPipeline(blastFluidPipe);
      cPass.setBindGroup(0, bg);
      cPass.dispatchWorkgroups(Math.max(1, Math.ceil(world.grid.cellCount / 64)));
    }
    if (totalSpawned > 0) {
      cPass.setPipeline(collideBlastPipe);
      cPass.setBindGroup(0, bg);
      cPass.dispatchWorkgroups(Math.max(1, Math.ceil(mpmCapacity / 64)));
    }
    cPass.end();

    // 2. Canonical ULG2 MLS-MPM continuum operator (only when particles exist!)
    let mpmDone = null;
    if (totalSpawned > 0) {
      mpmDone = mpmOp.encodeStep(encoder, world, clampedDt, { readTelemetry: doReadMpm });
    }

    // 3. Canonical ULG2 Compressible Multiphase FVM operator
    // Always read FVM telemetry right after a blast (or retry next free step if a readback is already in flight)
    if (blast) forceNextFvmRead = true;
    const wantFvmRead = (doReadFvm || forceNextFvmRead) && !fvmReadPending;
    const fvmDone = fvmOp.encodeStep(encoder, world, clampedDt, { readTelemetry: wantFvmRead });
    if (fvmDone && forceNextFvmRead) forceNextFvmRead = false;

    // 4. Canonical ULG2 Gate 2 Chemistry operator
    let chemDone = null;
    if (chemOp && totalSpawned > 0) {
      chemDone = chemOp.encodeStep(encoder, world, clampedDt, { readTelemetry: doReadChem });
    }

    device.queue.submit([encoder.finish()]);
    world.advanceClock(clampedDt);
    stepCount += 1;

    if (mpmDone) {
      mpmReadPending = true;
      mpmDone().then((tel) => { if (tel) lastMpmTel = tel; }).catch(() => {}).finally(() => { mpmReadPending = false; });
    }
    if (fvmDone) {
      fvmReadPending = true;
      fvmDone().then((tel) => {
        if (tel) {
          lastFvmTel = tel;
          if (tel.maxTempK > peakFvmTempK) peakFvmTempK = tel.maxTempK;
          if (tel.maxPressurePa > peakFvmPressurePa) peakFvmPressurePa = tel.maxPressurePa;
        }
      }).catch(() => {}).finally(() => { fvmReadPending = false; });
    }
    if (chemDone) {
      chemReadPending = true;
      chemDone().then((tel) => { if (tel) lastChemTel = tel; }).catch(() => {}).finally(() => { chemReadPending = false; });
    }
  }

  function getTelemetry() {
    return {
      stepCount,
      simTimeS: world.simTimeS,
      totalSpawned,
      activeEstimate: Math.min(mpmCapacity, totalSpawned),
      totalBlastsInjected,
      mpm: { ...lastMpmTel },
      fvm: { ...lastFvmTel, peakTempK: peakFvmTempK, peakPressurePa: peakFvmPressurePa },
      chem: { ...lastChemTel }
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    try { mpmOp.dispose(); } catch {}
    try { fvmOp.dispose(); } catch {}
    try { chemOp?.dispose?.(); } catch {}
    try { solidOccBuf.destroy(); } catch {}
    try { paramsBuf.destroy(); } catch {}
    try { world.dispose(); } catch {}
  }

  // Silence unused scratch variables
  void pTmp; void mTmp; void gTmp;

  return {
    world,
    materialBank,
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
    },
    spawnMpmCluster,
    injectBlastAndThermal,
    uploadSolidOccupancy,
    updateSolidCell,
    clearParticles,
    step,
    getTelemetry,
    dispose
  };
}
