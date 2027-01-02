const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./recursiveCompoundPipeline-Dn03x7le.js","./rolldown-runtime-BLXQ4ufn.js","./compressibleMultiphaseFvmGpu-DJRIO-Yf.js","./roadCompute-DrZCPrdL.js","./peercomputeCore-DgFwPTqS.js","./WorldKnowledgeStore-Hb8yMlhx.js","./preload-helper-Tajvzt7p.js"])))=>i.map(i=>d[i]);
import{n as e}from"./rolldown-runtime-BLXQ4ufn.js";import{n as h,t as _}from"./ulgGpuContext-BgGZhRtH.js";import{A as k,B as i,C as a,D as o,F as s,Gn as c,Hn as l,I as u,Kn as d,L as f,M as p,N as m,O as t,P as g,Q as n,R as v,Rn as y,S as b,X as x,_ as S,a as C,at as w,b as T,c as E,fn as D,it as O,k as r,l as A,mn as j,mt as M,ot as N,pn as P,pt as F,qn as I,ut as L,v as R,w as z,x as B,y as V,z as ee}from"./compressibleMultiphaseFvmGpu-DJRIO-Yf.js";import{$ as H,A as U,C as W,D as te,E as ne,F as G,G as re,I as ie,K as ae,M as oe,N as se,O as ce,P as le,Q as ue,R as K,S as q,T as de,V as J,W as fe,X as pe,Y,Z as me,b as he,c as ge,ct as _e,d as ve,dt as X,et as ye,f as be,g as xe,h as Z,i as Se,j as Ce,k as we,l as Te,m as Ee,n as et,nt as Q,o as tt,p as nt,rt,s as it,st as at,t as ot,tt as st,u as ct,ut as lt,v as ut,w as dt,x as ft,y as pt}from"./RoomEnvironment-DZFpmuFf.js";import{i as mt,r as ht,t as gt}from"./ipcPpfContactGpu-CglA2saD.js";import{t as _t}from"./preload-helper-Tajvzt7p.js";import{a as vt,g as yt,i as bt,n as xt,o as St,p as Ct,r as wt,s as Tt,t as Et,u as en}from"./ulgPbrGpuRenderer-CRG0Hf9O.js";import{n as tn,r as nn,t as rn}from"./ulgWebXr-B38oBOTo.js";var an=`
${n}

struct MpParams {
  dims_cfg: vec4<u32>,    // x=nx, y=ny, z=nz, w=solid_count
  emit_cfg: vec4<u32>,    // x=emitter_count, y=query_count, z=shift_flags, w=step_index
  origin_dt: vec4<f32>,   // xyz=local origin min (m), w=dt_s
  spacing_g: vec4<f32>,   // xyz=dx,dy,dz (m), w=gravity_y (m/s^2)
  phys: vec4<f32>,        // x=rho_water, y=rho_gas, z=gas_slip_vy (m/s), w=dye_diff_m2s
  shift_delta: vec4<f32>, // xyz=origin shift deltaM (world moves by -deltaM), w=air_rho_bg
  params2: vec4<f32>,     // x=fluid_drag_s1, yzw=reserved
};

struct MpSolidBody {
  pos_m: vec4<f32>,  // xyz=local pos (m), w=mass_kg (<=0 static/inactive)
  vel_r: vec4<f32>,  // xyz=linear vel (m/s), w=radius_m
  ext_id: vec4<f32>, // xyz=half_ext (box), w=shape (0=sphere, 1=box)
  diag: vec4<f32>,   // x=submerged_frac_01, y=buoyancy_fy_n, z=splash_imp_ns, w=entrained_gas_kg
};

struct MpEmitter {
  pos_r: vec4<f32>, // xyz=local pos (m), w=radius_m
  rates: vec4<f32>, // x=water_kg_s, y=gas_kg_s, z=dye_kg_s, w=enabled_01
};

struct MpQuery {
  probe_pos: vec4<f32>, // xyz=local query pos (m), w=body_radius_m
  surf_info: vec4<f32>, // x=surf_height_m, y=submersion_m, z=alpha_liq, w=wet_flag
  norm_conc: vec4<f32>, // xyz=outward normal, w=dye_kg_m3
};

@group(0) @binding(0) var<uniform> mp: MpParams;

fn mp_idx(ix: u32, iy: u32, iz: u32) -> u32 {
  return (iz * mp.dims_cfg.y + iy) * mp.dims_cfg.x + ix;
}

fn mp_cell_center(ix: u32, iy: u32, iz: u32) -> vec3<f32> {
  return mp.origin_dt.xyz + (vec3<f32>(f32(ix), f32(iy), f32(iz)) + 0.5) * mp.spacing_g.xyz;
}

fn mp_atomic_add_f32(ptr: ptr<storage, atomic<u32>, read_write>, delta: f32) {
  if (delta == 0.0 || !(abs(delta) < 1.0e28)) { return; }
  var old_u = atomicLoad(ptr);
  loop {
    let next_f = bitcast<f32>(old_u) + delta;
    if (!(abs(next_f) < 1.0e32)) { break; }
    let res = atomicCompareExchangeWeak(ptr, old_u, bitcast<u32>(next_f));
    if (res.exchanged) { break; }
    old_u = res.old_value;
  }
}

fn mp_compute_prim_aux(c0: vec4<f32>, c1: vec4<f32>, y_c: f32, open0: f32) -> vec4<f32> {
  let rho_w = max(10.0, mp.phys.x);
  let rho_g = max(0.05, mp.phys.y);
  let r_liq = max(0.0, c1.w);
  let r_gas = max(0.0, c1.z);
  let r_dye = max(0.0, c1.y);
  let a_liq = clamp(r_liq / rho_w, 0.0, 1.0);
  let a_gas = clamp(r_gas / max(0.5, rho_g * 10.0), 0.0, 1.0);
  let p_hy = 101325.0 + max(0.0, r_liq + r_dye) * abs(mp.spacing_g.w) * mp.spacing_g.y;
  return vec4<f32>(p_hy, 293.15, a_liq, a_gas);
}

// ---- Pass 1: Conservative Upwind Advection + Buoyant Gas Slip + Dye Diffusion ----
@group(0) @binding(1) var<storage, read> cells_in: array<UnifiedFluidCell>;
@group(0) @binding(2) var<storage, read_write> cells_out: array<UnifiedFluidCell>;
@group(0) @binding(3) var<storage, read_write> ledger: array<atomic<u32>>;

@compute @workgroup_size(64)
fn mp_advect_buoyant_multiphase(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  let nx = mp.dims_cfg.x;
  let ny = mp.dims_cfg.y;
  let nz = mp.dims_cfg.z;
  let n_cells = nx * ny * nz;
  if (idx >= n_cells) { return; }

  let ix = idx % nx;
  let iy = (idx / nx) % ny;
  let iz = idx / (nx * ny);
  let dx = mp.spacing_g.x;
  let dy = mp.spacing_g.y;
  let dz = mp.spacing_g.z;
  let vol = dx * dy * dz;
  let dt = max(1.0e-5, mp.origin_dt.w);
  let c0 = cells_in[idx];

  var d_liq = 0.0;
  var d_gas = 0.0;
  var d_dye = 0.0;
  var d_mom = vec3<f32>(0.0);
  let slip_vy = max(0.0, mp.phys.z);
  let diff_d = max(0.0, mp.phys.w);

  // Symmetric telescoping face fluxes along X, Y, Z
  let dirs = array<vec3<i32>, 6>(
    vec3<i32>(-1, 0, 0), vec3<i32>(1, 0, 0),
    vec3<i32>(0, -1, 0), vec3<i32>(0, 1, 0),
    vec3<i32>(0, 0, -1), vec3<i32>(0, 0, 1)
  );
  let inv_d = array<f32, 6>(1.0 / dx, 1.0 / dx, 1.0 / dy, 1.0 / dy, 1.0 / dz, 1.0 / dz);

  let rho_c = max(0.05, c0.cons0.x);
  let u_c = c0.cons0.yzw / rho_c;

  for (var f = 0u; f < 6u; f = f + 1u) {
    let df = dirs[f];
    let n_out = vec3<f32>(f32(df.x), f32(df.y), f32(df.z));
    let nxi = i32(ix) + df.x;
    let nyi = i32(iy) + df.y;
    let nzi = i32(iz) + df.z;
    let id_scale = dt * inv_d[f];

    if (nxi < 0 || nyi < 0 || nzi < 0 || nxi >= i32(nx) || nyi >= i32(ny) || nzi >= i32(nz)) {
      // Closed walls reflect cleanly; top sky vents entrained gas ONLY once it crosses top boundary!
      if (nyi >= i32(ny) && c0.cons1.z > 0.0) {
        let u_out_g = max(0.0, u_c.y + slip_vy);
        let dm_vent_spec = min(c0.cons1.z * 0.5, c0.cons1.z * u_out_g * id_scale);
        d_gas = d_gas - dm_vent_spec;
        if (dm_vent_spec > 0.0) {
          mp_atomic_add_f32(&ledger[4], dm_vent_spec * vol);
        }
      }
      continue;
    }

    let cnb = cells_in[mp_idx(u32(nxi), u32(nyi), u32(nzi))];
    let rho_n = max(0.05, cnb.cons0.x);
    let u_n = cnb.cons0.yzw / rho_n;
    let u_face_mix = 0.5 * dot(u_c + u_n, n_out);
    // Symmetric positivity-preserving face-CFL limiter (6 * 0.15 = 0.90 < 1.0) guarantees F(L->R) === -F(R->L) and rho >= 0!
    let cfl_max_u = 0.15 / max(1.0e-5, id_scale);
    let un_mix = clamp(u_face_mix, -cfl_max_u, cfl_max_u);

    // Liquid & momentum upwind flux (donor cell)
    let liq_donor = select(cnb.cons1.w, c0.cons1.w, un_mix >= 0.0);
    let dye_donor = select(cnb.cons1.y, c0.cons1.y, un_mix >= 0.0);
    let mom_donor = select(cnb.cons0.yzw, c0.cons0.yzw, un_mix >= 0.0);
    let f_liq = un_mix * liq_donor;
    let f_dye_adv = un_mix * dye_donor;
    let f_dye_diff = -diff_d * (cnb.cons1.y - c0.cons1.y) * inv_d[f];
    let f_dye_lim = clamp(f_dye_diff, -0.25 * max(c0.cons1.y, cnb.cons1.y) / max(1.0e-5, id_scale), 0.25 * max(c0.cons1.y, cnb.cons1.y) / max(1.0e-5, id_scale));

    // Entrained gas buoyancy slip strictly along +Y relative to mixture!
    let slip_n = select(0.0, slip_vy * n_out.y, df.y != 0);
    let un_gas = clamp(u_face_mix + slip_n, -cfl_max_u, cfl_max_u);
    let gas_donor = select(cnb.cons1.z, c0.cons1.z, un_gas >= 0.0);
    let f_gas = un_gas * gas_donor;

    d_liq = d_liq - f_liq * id_scale;
    d_gas = d_gas - f_gas * id_scale;
    d_dye = d_dye - (f_dye_adv + f_dye_lim) * id_scale;
    d_mom = d_mom - un_mix * mom_donor * id_scale;
  }

  let r_liq_n = max(0.0, c0.cons1.w + d_liq);
  let r_gas_n = max(0.0, c0.cons1.z + d_gas);
  let r_dye_n = max(0.0, c0.cons1.y + d_dye);
  let rho_bg = max(0.05, mp.shift_delta.w);
  let rho_n = max(rho_bg, r_liq_n + r_gas_n + r_dye_n + rho_bg * max(0.0, 1.0 - r_liq_n / max(10.0, mp.phys.x)));

  // Configurable viscous damping on mixture momentum & wall reflection (0.0 allows exact momentum conservation A/B!)
  var mom_n = c0.cons0.yzw + d_mom;
  mom_n = mom_n * exp(-max(0.0, mp.params2.x) * dt);
  if (ix == 0u && mom_n.x < 0.0) { mom_n.x = 0.0; }
  if (ix + 1u == nx && mom_n.x > 0.0) { mom_n.x = 0.0; }
  if (iy == 0u && mom_n.y < 0.0) { mom_n.y = 0.0; }
  if (iy + 1u == ny && mom_n.y > 0.0) { mom_n.y = 0.0; }
  if (iz == 0u && mom_n.z < 0.0) { mom_n.z = 0.0; }
  if (iz + 1u == nz && mom_n.z > 0.0) { mom_n.z = 0.0; }
  let spd_lim = 32.0;
  let u_n_mag = length(mom_n) / rho_n;
  if (u_n_mag > spd_lim) { mom_n = mom_n * (spd_lim / u_n_mag); }

  var out_c = c0;
  out_c.cons0 = vec4<f32>(rho_n, mom_n);
  out_c.cons1 = vec4<f32>(c0.cons1.x, r_dye_n, r_gas_n, r_liq_n);
  let p_c = mp_cell_center(ix, iy, iz);
  let prim_n = mp_compute_prim_aux(out_c.cons0, out_c.cons1, p_c.y, c0.aux.x);
  out_c.prim = prim_n;
  out_c.aux.y = clamp(r_dye_n / max(1.0, mp.phys.x * 0.01), 0.0, 1.0);
  out_c.aux.w = select(0.0, 1.0, prim_n.z > 0.02);
  cells_out[idx] = out_c;
}

// ---- Pass 2: Exact Conservative Moving Local-Origin Shift ----
@group(0) @binding(4) var<storage, read_write> shift_bodies: array<MpSolidBody>;
@group(0) @binding(5) var<storage, read_write> shift_emitters: array<MpEmitter>;

var<workgroup> sh_esc_w: array<f32, 64>;
var<workgroup> sh_esc_g: array<f32, 64>;
var<workgroup> sh_esc_d: array<f32, 64>;

@compute @workgroup_size(64)
fn mp_shift_local_origin(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>
) {
  let idx = gid.x;
  let tid = lid.x;
  let nx = mp.dims_cfg.x;
  let ny = mp.dims_cfg.y;
  let nz = mp.dims_cfg.z;
  let n_cells = nx * ny * nz;
  let d = mp.spacing_g.xyz;
  let inv_d = vec3<f32>(1.0) / max(d, vec3<f32>(1.0e-5));
  let vol = d.x * d.y * d.z;
  let delta = mp.shift_delta.xyz;

  // Shift solid bodies & emitters in lockstep without resetting unrelated bodies!
  if (idx < mp.dims_cfg.w && idx < arrayLength(&shift_bodies)) {
    shift_bodies[idx].pos_m = vec4<f32>(shift_bodies[idx].pos_m.xyz - delta, shift_bodies[idx].pos_m.w);
  }
  if (idx < mp.emit_cfg.x && idx < arrayLength(&shift_emitters)) {
    shift_emitters[idx].pos_r = vec4<f32>(shift_emitters[idx].pos_r.xyz - delta, shift_emitters[idx].pos_r.w);
  }

  var esc_w = 0.0;
  var esc_g = 0.0;
  var esc_d = 0.0;

  if (idx < n_cells) {
    let ix = idx % nx;
    let iy = (idx / nx) % ny;
    let iz = idx / (nx * ny);

    // Pull conserved mass/species/momentum from old grid shifted by +delta (new coords p_new = p_old - delta)
    let new_lo = mp.origin_dt.xyz + vec3<f32>(f32(ix), f32(iy), f32(iz)) * d;
    let new_hi = new_lo + d;
    let src_lo = new_lo + delta;
    let src_hi = new_hi + delta;

    let ox_lo = max(0i, i32(floor((src_lo.x - mp.origin_dt.x) * inv_d.x)));
    let ox_hi = min(i32(nx) - 1i, i32(floor((src_hi.x - mp.origin_dt.x) * inv_d.x)));
    let oy_lo = max(0i, i32(floor((src_lo.y - mp.origin_dt.y) * inv_d.y)));
    let oy_hi = min(i32(ny) - 1i, i32(floor((src_hi.y - mp.origin_dt.y) * inv_d.y)));
    let oz_lo = max(0i, i32(floor((src_lo.z - mp.origin_dt.z) * inv_d.z)));
    let oz_hi = min(i32(nz) - 1i, i32(floor((src_hi.z - mp.origin_dt.z) * inv_d.z)));

    var mom_sum = vec3<f32>(0.0);
    var r_liq_sum = 0.0;
    var r_gas_sum = 0.0;
    var r_dye_sum = 0.0;
    var e_sum = 0.0;

    for (var oz = oz_lo; oz <= oz_hi; oz = oz + 1i) {
      let oz0 = mp.origin_dt.z + f32(oz) * d.z;
      let wz = max(0.0, min(src_hi.z, oz0 + d.z) - max(src_lo.z, oz0)) * inv_d.z;
      if (wz <= 0.0) { continue; }
      for (var oy = oy_lo; oy <= oy_hi; oy = oy + 1i) {
        let oy0 = mp.origin_dt.y + f32(oy) * d.y;
        let wy = max(0.0, min(src_hi.y, oy0 + d.y) - max(src_lo.y, oy0)) * inv_d.y;
        if (wy <= 0.0) { continue; }
        let wyz = wy * wz;
        for (var ox = ox_lo; ox <= ox_hi; ox = ox + 1i) {
          let ox0 = mp.origin_dt.x + f32(ox) * d.x;
          let wx = max(0.0, min(src_hi.x, ox0 + d.x) - max(src_lo.x, ox0)) * inv_d.x;
          if (wx <= 0.0) { continue; }
          let w = wx * wyz;
          let sc = cells_in[mp_idx(u32(ox), u32(oy), u32(oz))];
          mom_sum = mom_sum + w * sc.cons0.yzw;
          e_sum = e_sum + w * sc.cons1.x;
          r_dye_sum = r_dye_sum + w * sc.cons1.y;
          r_gas_sum = r_gas_sum + w * sc.cons1.z;
          r_liq_sum = r_liq_sum + w * sc.cons1.w;
        }
      }
    }

    // Track any mass shifted outside the trailing boundary into workgroup-reduced escaped ledger counters!
    let self_c = cells_in[idx];
    let dst_lo = new_lo - delta;
    let dst_hi = new_hi - delta;
    let grid_hi = mp.origin_dt.xyz + vec3<f32>(f32(nx), f32(ny), f32(nz)) * d;
    let ox_k = max(0.0, min(dst_hi.x, grid_hi.x) - max(dst_lo.x, mp.origin_dt.x)) * inv_d.x;
    let oy_k = max(0.0, min(dst_hi.y, grid_hi.y) - max(dst_lo.y, mp.origin_dt.y)) * inv_d.y;
    let oz_k = max(0.0, min(dst_hi.z, grid_hi.z) - max(dst_lo.z, mp.origin_dt.z)) * inv_d.z;
    let keep_frac = clamp(ox_k * oy_k * oz_k, 0.0, 1.0);
    let esc_frac = 1.0 - keep_frac;
    if (esc_frac > 1.0e-6) {
      esc_w = max(0.0, self_c.cons1.w) * vol * esc_frac;
      esc_g = max(0.0, self_c.cons1.z) * vol * esc_frac;
      esc_d = max(0.0, self_c.cons1.y) * vol * esc_frac;
    }

    let rho_bg = max(0.05, mp.shift_delta.w);
    let rho_n = max(rho_bg, r_liq_sum + r_gas_sum + r_dye_sum + rho_bg * max(0.0, 1.0 - r_liq_sum / max(10.0, mp.phys.x)));
    var out_c = self_c;
    out_c.cons0 = vec4<f32>(rho_n, mom_sum);
    out_c.cons1 = vec4<f32>(e_sum, r_dye_sum, r_gas_sum, r_liq_sum);
    out_c.prim = mp_compute_prim_aux(out_c.cons0, out_c.cons1, new_lo.y + 0.5 * d.y, 1.0);
    out_c.aux.y = clamp(r_dye_sum / max(1.0, mp.phys.x * 0.01), 0.0, 1.0);
    out_c.aux.w = select(0.0, 1.0, out_c.prim.z > 0.02);
    cells_out[idx] = out_c;
  }

  sh_esc_w[tid] = esc_w;
  sh_esc_g[tid] = esc_g;
  sh_esc_d[tid] = esc_d;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (tid < s) {
      sh_esc_w[tid] += sh_esc_w[tid + s];
      sh_esc_g[tid] += sh_esc_g[tid + s];
      sh_esc_d[tid] += sh_esc_d[tid + s];
    }
    workgroupBarrier();
  }
  if (tid == 0u) {
    if (sh_esc_w[0] > 0.0) { mp_atomic_add_f32(&ledger[5], sh_esc_w[0]); }
    if (sh_esc_g[0] > 0.0) { mp_atomic_add_f32(&ledger[4], sh_esc_g[0]); }
    if (sh_esc_d[0] > 0.0) { mp_atomic_add_f32(&ledger[6], sh_esc_d[0]); }
  }
}
`,on=`
${n}

struct MpParams {
  dims_cfg: vec4<u32>,
  emit_cfg: vec4<u32>,
  origin_dt: vec4<f32>,
  spacing_g: vec4<f32>,
  phys: vec4<f32>,
  shift_delta: vec4<f32>,
  params2: vec4<f32>,
};

struct MpSolidBody {
  pos_m: vec4<f32>,
  vel_r: vec4<f32>,
  ext_id: vec4<f32>,
  diag: vec4<f32>,
};

struct MpEmitter {
  pos_r: vec4<f32>,
  rates: vec4<f32>,
};

struct MpQuery {
  probe_pos: vec4<f32>,
  surf_info: vec4<f32>,
  norm_conc: vec4<f32>,
};

@group(0) @binding(0) var<uniform> mp: MpParams;

fn mp_idx(ix: u32, iy: u32, iz: u32) -> u32 {
  return (iz * mp.dims_cfg.y + iy) * mp.dims_cfg.x + ix;
}

fn mp_cell_center(ix: u32, iy: u32, iz: u32) -> vec3<f32> {
  return mp.origin_dt.xyz + (vec3<f32>(f32(ix), f32(iy), f32(iz)) + 0.5) * mp.spacing_g.xyz;
}

fn mp_atomic_add_f32(ptr: ptr<storage, atomic<u32>, read_write>, delta: f32) {
  if (delta == 0.0 || !(abs(delta) < 1.0e28)) { return; }
  var old_u = atomicLoad(ptr);
  loop {
    let next_f = bitcast<f32>(old_u) + delta;
    if (!(abs(next_f) < 1.0e32)) { break; }
    let res = atomicCompareExchangeWeak(ptr, old_u, bitcast<u32>(next_f));
    if (res.exchanged) { break; }
    old_u = res.old_value;
  }
}

// ---- Pass 3: Immersed Liquid/Gas/Dye Emitters (exact mass ledger!) ----
@group(0) @binding(1) var<storage, read_write> cells: array<UnifiedFluidCell>;
@group(0) @binding(2) var<storage, read> emitters: array<MpEmitter>;
@group(0) @binding(3) var<storage, read_write> ledger: array<atomic<u32>>;

@compute @workgroup_size(64)
fn mp_apply_emitters(@builtin(global_invocation_id) gid: vec3<u32>) {
  let ei = gid.x;
  if (ei >= mp.emit_cfg.x || ei >= arrayLength(&emitters)) { return; }
  let em = emitters[ei];
  if (em.rates.w < 0.5) { return; }
  let nx = mp.dims_cfg.x; let ny = mp.dims_cfg.y; let nz = mp.dims_cfg.z;
  let d = mp.spacing_g.xyz;
  let vol = d.x * d.y * d.z;
  let dt = max(1.0e-5, mp.origin_dt.w);

  let rel = (em.pos_r.xyz - mp.origin_dt.xyz) / d;
  let ix_i = i32(floor(rel.x));
  let iy_i = i32(floor(rel.y));
  let iz_i = i32(floor(rel.z));
  if (ix_i < 0 || iy_i < 0 || iz_i < 0 || ix_i >= i32(nx) || iy_i >= i32(ny) || iz_i >= i32(nz)) { return; }

  let idx = mp_idx(u32(ix_i), u32(iy_i), u32(iz_i));
  let dm_w = max(0.0, em.rates.x) * dt;
  let dm_g = max(0.0, em.rates.y) * dt;
  let dm_d = max(0.0, em.rates.z) * dt;
  var c = cells[idx];
  c.cons1.w = c.cons1.w + dm_w / vol;
  c.cons1.z = c.cons1.z + dm_g / vol;
  c.cons1.y = c.cons1.y + dm_d / vol;
  let rho_bg = max(0.05, mp.shift_delta.w);
  c.cons0.x = max(rho_bg, c.cons1.w + c.cons1.z + c.cons1.y + rho_bg * max(0.0, 1.0 - c.cons1.w / max(10.0, mp.phys.x)));
  c.prim.z = clamp(c.cons1.w / max(10.0, mp.phys.x), 0.0, 1.0);
  c.prim.w = clamp(c.cons1.z / max(0.5, mp.phys.y * 10.0), 0.0, 1.0);
  c.aux.y = clamp(c.cons1.y / max(1.0, mp.phys.x * 0.01), 0.0, 1.0);
  c.aux.w = select(0.0, 1.0, c.prim.z > 0.02);
  cells[idx] = c;

  if (dm_w > 0.0) { mp_atomic_add_f32(&ledger[0], dm_w); }
  if (dm_g > 0.0) { mp_atomic_add_f32(&ledger[1], dm_g); }
  if (dm_d > 0.0) { mp_atomic_add_f32(&ledger[2], dm_d); }
}

// ---- Pass 4: Moving Solid Two-Way Conservative Exchange (buoyancy, drag, splash, gas entrainment) ----
@group(0) @binding(4) var<storage, read_write> bodies: array<MpSolidBody>;
@group(0) @binding(5) var<storage, read_write> fluid_imp: array<atomic<u32>>;

@compute @workgroup_size(64)
fn mp_exchange_moving_solids(@builtin(global_invocation_id) gid: vec3<u32>) {
  let bi = gid.x;
  if (bi >= mp.dims_cfg.w || bi >= arrayLength(&bodies)) { return; }
  var b = bodies[bi];
  let m = b.pos_m.w;
  if (m <= 0.0) { return; }

  let nx = mp.dims_cfg.x; let ny = mp.dims_cfg.y; let nz = mp.dims_cfg.z;
  let d = mp.spacing_g.xyz;
  let vol = d.x * d.y * d.z;
  let dt = max(1.0e-5, mp.origin_dt.w);
  let r_b = max(0.05, b.vel_r.w);
  let is_box = b.ext_id.w > 0.5;
  let half_e = select(vec3<f32>(r_b), max(vec3<f32>(0.05), b.ext_id.xyz), is_box);

  let lo_f = (b.pos_m.xyz - half_e - mp.origin_dt.xyz) / d;
  let hi_f = (b.pos_m.xyz + half_e - mp.origin_dt.xyz) / d;
  let x0 = max(0i, i32(floor(lo_f.x))); let x1 = min(i32(nx) - 1i, i32(floor(hi_f.x)));
  let y0 = max(0i, i32(floor(lo_f.y))); let y1 = min(i32(ny) - 1i, i32(floor(hi_f.y)));
  let z0 = max(0i, i32(floor(lo_f.z))); let z1 = min(i32(nz) - 1i, i32(floor(hi_f.z)));

  var f_buoy = vec3<f32>(0.0);
  var f_drag = vec3<f32>(0.0);
  var wet_vol_tot = 0.0;
  var splash_imp = 0.0;
  var gas_entrained = 0.0;
  let v_body = b.vel_r.xyz;
  let body_vol = select(4.18879 * r_b * r_b * r_b, 8.0 * half_e.x * half_e.y * half_e.z, is_box);
  let grav = vec3<f32>(0.0, mp.spacing_g.w, 0.0);

  if (x0 <= x1 && y0 <= y1 && z0 <= z1) {
    for (var iz = z0; iz <= z1; iz = iz + 1i) {
      let cz0 = mp.origin_dt.z + f32(iz) * d.z;
      let oz = max(0.0, min(b.pos_m.z + half_e.z, cz0 + d.z) - max(b.pos_m.z - half_e.z, cz0));
      for (var iy = y0; iy <= y1; iy = iy + 1i) {
        let cy0 = mp.origin_dt.y + f32(iy) * d.y;
        let oy = max(0.0, min(b.pos_m.y + half_e.y, cy0 + d.y) - max(b.pos_m.y - half_e.y, cy0));
        for (var ix = x0; ix <= x1; ix = ix + 1i) {
          let cx0 = mp.origin_dt.x + f32(ix) * d.x;
          let ox = max(0.0, min(b.pos_m.x + half_e.x, cx0 + d.x) - max(b.pos_m.x - half_e.x, cx0));
          let v_ov = ox * oy * oz;
          if (v_ov <= 1.0e-7) { continue; }
          let cidx = mp_idx(u32(ix), u32(iy), u32(iz));
          let c = cells[cidx];
          let a_liq = c.prim.z;
          // Strict dry pass: zero immersion force, zero splash, zero gas entrainment!
          if (a_liq <= 0.005) { continue; }

          let rho_eff = max(10.0, c.cons1.w + c.cons1.y);
          let u_fl = c.cons0.yzw / max(0.05, c.cons0.x);
          let v_rel = u_fl - v_body;
          let v_rel_len = length(v_rel);
          let v_wet = v_ov * a_liq;
          wet_vol_tot = wet_vol_tot + v_wet;

          let df_b = -grav * (rho_eff * v_ov * a_liq);
          let area_ov = max(1.0e-4, pow(v_ov, 0.6666667));
          let df_d = v_rel * (0.5 * 1.05 * rho_eff * a_liq * v_rel_len * area_ov);
          // Exact equal-and-opposite impulse onto fluid cell (scaled by dt, stabilized so it cannot overshoot v_rel)
          let df_d_lim = select(df_d, df_d * min(1.0, (0.45 * m * v_rel_len) / max(1.0e-4, length(df_d) * dt)), length(df_d) * dt > 1.0e-4);
          let df_tot = df_b + df_d_lim;

          f_buoy = f_buoy + df_b;
          f_drag = f_drag + df_d_lim;

          let imp_off = cidx * 4u;
          let dp_fluid = -df_tot * dt;
          mp_atomic_add_f32(&fluid_imp[imp_off + 0u], dp_fluid.x);
          mp_atomic_add_f32(&fluid_imp[imp_off + 1u], dp_fluid.y);
          mp_atomic_add_f32(&fluid_imp[imp_off + 2u], dp_fluid.z);

          // Free-surface plunging splash + gas entrainment (only at liquid-air interface 0.05..0.92!)
          if (a_liq >= 0.05 && a_liq <= 0.92 && v_body.y < -0.35 && v_rel_len > 0.5) {
            let p_sp = rho_eff * a_liq * v_ov * abs(v_body.y) * 0.12;
            splash_imp = splash_imp + p_sp;
            // Lateral/upward splash jet impulse strictly balanced with gas entrainment accounting
            let dm_ent = clamp(0.0025 * abs(v_body.y) * a_liq * v_ov * mp.phys.y, 0.0, 0.15 * mp.phys.y * vol);
            if (dm_ent > 1.0e-7) {
              gas_entrained = gas_entrained + dm_ent;
              mp_atomic_add_f32(&fluid_imp[imp_off + 3u], dm_ent / vol);
              mp_atomic_add_f32(&ledger[1], dm_ent);
              mp_atomic_add_f32(&ledger[3], dm_ent);
            }
            if (p_sp > 1.0e-5) {
              mp_atomic_add_f32(&ledger[7], p_sp);
            }
          }
        }
      }
    }
  }

  let sub_frac = clamp(wet_vol_tot / max(1.0e-6, body_vol), 0.0, 1.0);
  let f_tot = f_buoy + f_drag + grav * m;
  let v_next = v_body + (f_tot / m) * dt;
  let v_lim = 40.0;
  let v_spd = length(v_next);
  let v_clamped = select(v_next, v_next * (v_lim / v_spd), v_spd > v_lim);
  b.pos_m = vec4<f32>(b.pos_m.xyz + v_clamped * dt, m);
  b.vel_r = vec4<f32>(v_clamped, r_b);
  b.diag = vec4<f32>(sub_frac, f_buoy.y, splash_imp, b.diag.w + gas_entrained);
  bodies[bi] = b;
}

@compute @workgroup_size(64)
fn mp_apply_fluid_impulses(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  let nx = mp.dims_cfg.x; let ny = mp.dims_cfg.y; let nz = mp.dims_cfg.z;
  let n_cells = nx * ny * nz;
  if (idx >= n_cells) { return; }
  let d = mp.spacing_g.xyz;
  let vol = d.x * d.y * d.z;
  let off = idx * 4u;
  let dp_x = bitcast<f32>(atomicExchange(&fluid_imp[off + 0u], 0u));
  let dp_y = bitcast<f32>(atomicExchange(&fluid_imp[off + 1u], 0u));
  let dp_z = bitcast<f32>(atomicExchange(&fluid_imp[off + 2u], 0u));
  let d_rho_gas = bitcast<f32>(atomicExchange(&fluid_imp[off + 3u], 0u));
  if (dp_x == 0.0 && dp_y == 0.0 && dp_z == 0.0 && d_rho_gas == 0.0) { return; }

  var c = cells[idx];
  c.cons0 = vec4<f32>(c.cons0.x + max(0.0, d_rho_gas), c.cons0.yzw + vec3<f32>(dp_x, dp_y, dp_z) / vol);
  if (d_rho_gas > 0.0) {
    c.cons1.z = c.cons1.z + d_rho_gas;
    c.prim.w = clamp(c.cons1.z / max(0.5, mp.phys.y * 10.0), 0.0, 1.0);
  }
  cells[idx] = c;
}

// ---- Pass 5: Free-Surface Query (height, outward normal, submersion depth, wet flag, dye) ----
@group(0) @binding(6) var<storage, read_write> queries: array<MpQuery>;

@compute @workgroup_size(64)
fn mp_query_free_surface(@builtin(global_invocation_id) gid: vec3<u32>) {
  let qi = gid.x;
  if (qi >= mp.emit_cfg.y || qi >= arrayLength(&queries)) { return; }
  var q = queries[qi];
  let nx = mp.dims_cfg.x; let ny = mp.dims_cfg.y; let nz = mp.dims_cfg.z;
  let d = mp.spacing_g.xyz;
  let rel = (q.probe_pos.xyz - mp.origin_dt.xyz) / d;
  if (rel.x < 0.0 || rel.z < 0.0 || rel.x >= f32(nx) || rel.z >= f32(nz)) {
    q.surf_info = vec4<f32>(0.0, 0.0, 0.0, 0.0);
    q.norm_conc = vec4<f32>(0.0, 1.0, 0.0, 0.0);
    queries[qi] = q;
    return;
  }
  let ix = min(nx - 1u, u32(max(0.0, floor(rel.x))));
  let iz = min(nz - 1u, u32(max(0.0, floor(rel.z))));
  let iy_q = min(ny - 1u, u32(clamp(floor(rel.y), 0.0, f32(ny - 1u))));

  // Scan vertical column for exact alpha_liq == 0.5 free surface crossing
  var surf_y = mp.origin_dt.y;
  var found = false;
  for (var iy = ny - 1u; iy > 0u; iy = iy - 1u) {
    let a_hi = cells[mp_idx(ix, iy, iz)].prim.z;
    let a_lo = cells[mp_idx(ix, iy - 1u, iz)].prim.z;
    if (a_lo >= 0.5 && a_hi < 0.5) {
      let t = clamp((0.5 - a_lo) / max(-1.0e-5, a_hi - a_lo), 0.0, 1.0);
      surf_y = mp.origin_dt.y + (f32(iy - 1u) + 0.5 + t) * d.y;
      found = true;
      break;
    } else if (a_lo > 0.02 && !found) {
      surf_y = mp.origin_dt.y + (f32(iy - 1u) + 0.5 + clamp(a_lo, 0.0, 1.0)) * d.y;
      found = true;
    }
  }
  let qc = cells[mp_idx(ix, iy_q, iz)];
  let xm = cells[mp_idx(select(0u, ix - 1u, ix > 0u), iy_q, iz)].prim.z;
  let xp = cells[mp_idx(min(nx - 1u, ix + 1u), iy_q, iz)].prim.z;
  let ym = cells[mp_idx(ix, select(0u, iy_q - 1u, iy_q > 0u), iz)].prim.z;
  let yp = cells[mp_idx(ix, min(ny - 1u, iy_q + 1u), iz)].prim.z;
  let zm = cells[mp_idx(ix, iy_q, select(0u, iz - 1u, iz > 0u))].prim.z;
  let zp = cells[mp_idx(ix, iy_q, min(nz - 1u, iz + 1u))].prim.z;
  let grad_a = vec3<f32>((xp - xm) / (2.0 * d.x), (yp - ym) / (2.0 * d.y), (zp - zm) / (2.0 * d.z));
  let gn = length(grad_a);
  let n_surf = select(vec3<f32>(0.0, 1.0, 0.0), -grad_a / gn, gn > 1.0e-3);
  let submersion = max(0.0, surf_y - (q.probe_pos.y - max(0.0, q.probe_pos.w)));
  let wet = select(0.0, 1.0, found && submersion > 0.0 && qc.prim.z >= 0.0);
  q.surf_info = vec4<f32>(surf_y, select(0.0, submersion, found), qc.prim.z, wet);
  q.norm_conc = vec4<f32>(n_surf, qc.cons1.y);
  queries[qi] = q;
}

// ---- Pass 6: Parallel 64-Thread Conservation Ledger Reduction ----
var<workgroup> sh_w: array<f32, 64>;
var<workgroup> sh_g: array<f32, 64>;
var<workgroup> sh_d: array<f32, 64>;
var<workgroup> sh_fpx: array<f32, 64>;
var<workgroup> sh_fpy: array<f32, 64>;
var<workgroup> sh_fpz: array<f32, 64>;
var<workgroup> sh_gy: array<f32, 64>;

@compute @workgroup_size(64)
fn mp_reduce_conservation_ledger(@builtin(local_invocation_id) lid: vec3<u32>) {
  let tid = lid.x;
  let nx = mp.dims_cfg.x; let ny = mp.dims_cfg.y; let nz = mp.dims_cfg.z;
  let n_cells = nx * ny * nz;
  let vol = mp.spacing_g.x * mp.spacing_g.y * mp.spacing_g.z;

  var w_sum = 0.0; var g_sum = 0.0; var d_sum = 0.0;
  var fpx = 0.0; var fpy = 0.0; var fpz = 0.0;
  var gy_sum = 0.0;
  for (var i = tid; i < n_cells; i = i + 64u) {
    let c = cells[i];
    let iy = (i / nx) % ny;
    let cy = mp.origin_dt.y + (f32(iy) + 0.5) * mp.spacing_g.y;
    let gm = max(0.0, c.cons1.z) * vol;
    w_sum = w_sum + max(0.0, c.cons1.w) * vol;
    g_sum = g_sum + gm;
    d_sum = d_sum + max(0.0, c.cons1.y) * vol;
    fpx = fpx + c.cons0.y * vol;
    fpy = fpy + c.cons0.z * vol;
    fpz = fpz + c.cons0.w * vol;
    gy_sum = gy_sum + gm * cy;
  }
  sh_w[tid] = w_sum; sh_g[tid] = g_sum; sh_d[tid] = d_sum;
  sh_fpx[tid] = fpx; sh_fpy[tid] = fpy; sh_fpz[tid] = fpz;
  sh_gy[tid] = gy_sum;
  workgroupBarrier();

  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (tid < s) {
      sh_w[tid] += sh_w[tid + s];
      sh_g[tid] += sh_g[tid + s];
      sh_d[tid] += sh_d[tid + s];
      sh_fpx[tid] += sh_fpx[tid + s];
      sh_fpy[tid] += sh_fpy[tid + s];
      sh_fpz[tid] += sh_fpz[tid + s];
      sh_gy[tid] += sh_gy[tid + s];
    }
    workgroupBarrier();
  }

  if (tid == 0u) {
    var spx = 0.0; var spy = 0.0; var spz = 0.0; var wet_cnt = 0.0;
    let bcnt = min(mp.dims_cfg.w, arrayLength(&bodies));
    for (var bi = 0u; bi < bcnt; bi = bi + 1u) {
      let b = bodies[bi];
      if (b.pos_m.w > 0.0) {
        spx = spx + b.pos_m.w * b.vel_r.x;
        spy = spy + b.pos_m.w * b.vel_r.y;
        spz = spz + b.pos_m.w * b.vel_r.z;
        if (b.diag.x > 0.01) { wet_cnt = wet_cnt + 1.0; }
      }
    }
    atomicStore(&ledger[8], bitcast<u32>(sh_w[0]));
    atomicStore(&ledger[9], bitcast<u32>(sh_g[0]));
    atomicStore(&ledger[10], bitcast<u32>(sh_d[0]));
    atomicStore(&ledger[11], bitcast<u32>(sh_fpx[0]));
    atomicStore(&ledger[12], bitcast<u32>(sh_fpy[0]));
    atomicStore(&ledger[13], bitcast<u32>(sh_fpz[0]));
    atomicStore(&ledger[14], bitcast<u32>(spx));
    atomicStore(&ledger[15], bitcast<u32>(spy));
    atomicStore(&ledger[16], bitcast<u32>(spz));
    atomicStore(&ledger[17], bitcast<u32>(wet_cnt));
    atomicStore(&ledger[18], bitcast<u32>(select(0.0, sh_gy[0] / sh_g[0], sh_g[0] > 1.0e-9)));
    atomicStore(&ledger[19], bitcast<u32>(sh_g[0]));
  }
}
`;function sn(e,{label:t=`ulg-mp-exchange`,gridDims:n=[24,16,24],domainMinM:r=[-3,0,-3],domainMaxM:i=[3,4,3],waterLevelM:a=1.6,rhoWater:o=998,rhoGas:s=1.2,rhoAirBg:c=1.2,gasSlipVy:l=1.4,dyeDiffM2S:u=.08,fluidDragS1:d=.18,gravityY:f=-9.81,maxSolids:p=16,maxEmitters:m=8,maxQueries:h=16}={}){if(!e||typeof e.createBuffer!=`function`)throw TypeError(`createMultiphaseExchangeOperator requires a live WebGPU GPUDevice`);let g=Math.max(4,Math.trunc(Number(n[0])||24)),_=Math.max(4,Math.trunc(Number(n[1])||16)),v=Math.max(4,Math.trunc(Number(n[2])||24)),y=g*_*v,b=[Number(r[0])||0,Number(r[1])||0,Number(r[2])||0],S=[Number(i[0])||1,Number(i[1])||1,Number(i[2])||1],C=Math.max(.001,(S[0]-b[0])/g),w=Math.max(.001,(S[1]-b[1])/_),T=Math.max(.001,(S[2]-b[2])/v),E=C*w*T,D=(n,r,i=0)=>e.createBuffer({label:`${t}-${n}`,size:Math.max(64,Math.ceil(r/16)*16),usage:x.STORAGE|x.COPY_DST|x.COPY_SRC|i}),O=e.createBuffer({label:`${t}-params`,size:112,usage:x.UNIFORM|x.COPY_DST}),A=D(`cells-a`,y*64),j=D(`cells-b`,y*64),M=D(`fluid-imp`,y*16),N=D(`bodies`,Math.max(1,p)*64),P=D(`emitters`,Math.max(1,m)*32),F=D(`queries`,Math.max(1,h)*48),I=D(`ledger`,80),L=e.createBuffer({label:`${t}-ledger-read`,size:80,usage:x.MAP_READ|x.COPY_DST}),R=e.createBuffer({label:`${t}-bodies-read`,size:Math.max(64,Math.max(1,p)*64),usage:x.MAP_READ|x.COPY_DST}),z=e.createBuffer({label:`${t}-queries-read`,size:Math.max(64,Math.max(1,h)*48),usage:x.MAP_READ|x.COPY_DST}),B=new Float32Array(y*16),V=0;for(let e=0;e<v;e+=1)for(let t=0;t<_;t+=1){let n=b[1]+(t+.5)*w,r=Math.max(0,Math.min(1,(a-(n-.5*w))/w)),i=r*o,s=i+c*(1-r);for(let n=0;n<g;n+=1){let a=((e*_+t)*g+n)*16;B[a+0]=s,B[a+4]=s*717.5*293.15,B[a+7]=i,B[a+8]=101325+i*Math.abs(f)*w,B[a+9]=293.15,B[a+10]=r,B[a+12]=1,B[a+15]=+(r>.02),V+=i*E}}e.queue.writeBuffer(A,0,B),e.queue.writeBuffer(j,0,B),e.queue.writeBuffer(M,0,new Uint32Array(y*4)),e.queue.writeBuffer(I,0,new Uint32Array(20));let ee=e.createShaderModule({label:`${t}-adv-wgsl`,code:an}),H=e.createShaderModule({label:`${t}-int-wgsl`,code:on}),U=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}}]}),W=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:4,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:5,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}}]}),te=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}}]}),ne=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:4,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:5,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}}]}),G=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:5,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}}]}),re=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:6,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}}]}),ie=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:4,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}}]}),ae=e.createComputePipeline({layout:e.createPipelineLayout({bindGroupLayouts:[U]}),compute:{module:ee,entryPoint:`mp_advect_buoyant_multiphase`}}),oe=e.createComputePipeline({layout:e.createPipelineLayout({bindGroupLayouts:[W]}),compute:{module:ee,entryPoint:`mp_shift_local_origin`}}),se=e.createComputePipeline({layout:e.createPipelineLayout({bindGroupLayouts:[te]}),compute:{module:H,entryPoint:`mp_apply_emitters`}}),ce=e.createComputePipeline({layout:e.createPipelineLayout({bindGroupLayouts:[ne]}),compute:{module:H,entryPoint:`mp_exchange_moving_solids`}}),le=e.createComputePipeline({layout:e.createPipelineLayout({bindGroupLayouts:[G]}),compute:{module:H,entryPoint:`mp_apply_fluid_impulses`}}),ue=e.createComputePipeline({layout:e.createPipelineLayout({bindGroupLayouts:[re]}),compute:{module:H,entryPoint:`mp_query_free_surface`}}),K=e.createComputePipeline({layout:e.createPipelineLayout({bindGroupLayouts:[ie]}),compute:{module:H,entryPoint:`mp_reduce_conservation_ledger`}}),q=(t,n)=>e.createBindGroup({layout:U,entries:[{binding:0,resource:{buffer:O}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:n}},{binding:3,resource:{buffer:I}}]}),de=(t,n)=>e.createBindGroup({layout:W,entries:[{binding:0,resource:{buffer:O}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:n}},{binding:3,resource:{buffer:I}},{binding:4,resource:{buffer:N}},{binding:5,resource:{buffer:P}}]}),J=t=>e.createBindGroup({layout:te,entries:[{binding:0,resource:{buffer:O}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:P}},{binding:3,resource:{buffer:I}}]}),fe=t=>e.createBindGroup({layout:ne,entries:[{binding:0,resource:{buffer:O}},{binding:1,resource:{buffer:t}},{binding:3,resource:{buffer:I}},{binding:4,resource:{buffer:N}},{binding:5,resource:{buffer:M}}]}),pe=t=>e.createBindGroup({layout:G,entries:[{binding:0,resource:{buffer:O}},{binding:1,resource:{buffer:t}},{binding:5,resource:{buffer:M}}]}),Y=t=>e.createBindGroup({layout:re,entries:[{binding:0,resource:{buffer:O}},{binding:1,resource:{buffer:t}},{binding:6,resource:{buffer:F}}]}),me=t=>e.createBindGroup({layout:ie,entries:[{binding:0,resource:{buffer:O}},{binding:1,resource:{buffer:t}},{binding:3,resource:{buffer:I}},{binding:4,resource:{buffer:N}}]}),he=[q(A,j),q(j,A)],ge=[de(A,j),de(j,A)],_e=[J(A),J(j)],ve=[fe(A),fe(j)],X=[pe(A),pe(j)],ye=[Y(A),Y(j)],be=[me(A),me(j)],xe=0,Z=0,Se=0,Ce=0,we=0,Te=[0,0,0],Ee=!1,et=new ArrayBuffer(112),Q=new Uint32Array(et),tt=new Float32Array(et),nt=(t,n=[0,0,0])=>{Q[0]=g,Q[1]=_,Q[2]=v,Q[3]=Z,Q[4]=Se,Q[5]=Ce,Q[6]=0,Q[7]=we,tt[8]=b[0],tt[9]=b[1],tt[10]=b[2],tt[11]=t,tt[12]=C,tt[13]=w,tt[14]=T,tt[15]=f,tt[16]=o,tt[17]=s,tt[18]=l,tt[19]=u,tt[20]=n[0]||0,tt[21]=n[1]||0,tt[22]=n[2]||0,tt[23]=c,tt[24]=Math.max(0,Number(d)||0),tt[25]=0,tt[26]=0,tt[27]=0,e.queue.writeBuffer(O,0,et)},rt=(t=[])=>{Z=Math.min(p,t.length);let n=new Float32Array(Math.max(1,Z)*16);for(let e=0;e<Z;e+=1){let r=t[e],i=e*16;n[i+0]=r.pos?.[0]??0,n[i+1]=r.pos?.[1]??0,n[i+2]=r.pos?.[2]??0,n[i+3]=r.massKg??0,n[i+4]=r.vel?.[0]??0,n[i+5]=r.vel?.[1]??0,n[i+6]=r.vel?.[2]??0,n[i+7]=r.radiusM??.25,n[i+8]=r.halfExt?.[0]??r.radiusM??.25,n[i+9]=r.halfExt?.[1]??r.radiusM??.25,n[i+10]=r.halfExt?.[2]??r.radiusM??.25,n[i+11]=+(r.shape===`box`)}e.queue.writeBuffer(N,0,n)},it=(t,n={})=>{let r=Math.trunc(Number(t));if(!Number.isInteger(r)||r<0||r>=p)throw RangeError(`updateSolid index ${t} out of bounds [0, ${p-1}]`);r+1>Z&&(Z=r+1);let i=new Float32Array(16);i[0]=n.pos?.[0]??0,i[1]=n.pos?.[1]??0,i[2]=n.pos?.[2]??0,i[3]=n.massKg??0,i[4]=n.vel?.[0]??0,i[5]=n.vel?.[1]??0,i[6]=n.vel?.[2]??0,i[7]=n.radiusM??.25,i[8]=n.halfExt?.[0]??n.radiusM??.25,i[9]=n.halfExt?.[1]??n.radiusM??.25,i[10]=n.halfExt?.[2]??n.radiusM??.25,i[11]=+(n.shape===`box`),e.queue.writeBuffer(N,r*64,i)},at=(t=[])=>{Se=Math.min(m,t.length);let n=new Float32Array(Math.max(1,Se)*8);for(let e=0;e<Se;e+=1){let r=t[e],i=e*8;n[i+0]=r.pos?.[0]??0,n[i+1]=r.pos?.[1]??0,n[i+2]=r.pos?.[2]??0,n[i+3]=r.radiusM??.2,n[i+4]=r.waterKgS??0,n[i+5]=r.gasKgS??0,n[i+6]=r.dyeKgS??0,n[i+7]=r.enabled===!1?0:1}e.queue.writeBuffer(P,0,n)},ot=(t=[])=>{Ce=Math.min(h,t.length);let n=new Float32Array(Math.max(1,Ce)*12);for(let e=0;e<Ce;e+=1){let r=t[e],i=e*12;n[i+0]=r.pos?.[0]??0,n[i+1]=r.pos?.[1]??0,n[i+2]=r.pos?.[2]??0,n[i+3]=r.radiusM??0}e.queue.writeBuffer(F,0,n)},st=Math.max(1,Math.ceil(y/64));return Object.freeze({id:`unified-multiphase-solid-fluid-exchange`,schema:`ulg.unified.multiphase-exchange.v1`,spatialAuthority:k.CANONICAL_SS_EPOCH,initWaterKg:V,cellCount:y,setSolids:rt,updateSolid:it,setEmitters:at,setQueries:ot,step:({dt:n=1/120,substeps:r=1,encoder:i=null}={})=>{if(Ee)return;let a=Math.max(1,Math.min(32,Math.trunc(r))),o=Math.max(1e-5,Number(n)||1/120),s=!i,c=i||e.createCommandEncoder({label:`${t}-step`});nt(o);let l=c.beginComputePass({label:`${t}-pass`});for(let e=0;e<a;e+=1)l.setPipeline(ae),l.setBindGroup(0,he[xe]),l.dispatchWorkgroups(st),xe^=1,Se>0&&(l.setPipeline(se),l.setBindGroup(0,_e[xe]),l.dispatchWorkgroups(Math.max(1,Math.ceil(Se/64)))),Z>0&&(l.setPipeline(ce),l.setBindGroup(0,ve[xe]),l.dispatchWorkgroups(Math.max(1,Math.ceil(Z/64))),l.setPipeline(le),l.setBindGroup(0,X[xe]),l.dispatchWorkgroups(st)),we+=1;Ce>0&&(l.setPipeline(ue),l.setBindGroup(0,ye[xe]),l.dispatchWorkgroups(Math.max(1,Math.ceil(Ce/64)))),l.setPipeline(K),l.setBindGroup(0,be[xe]),l.dispatchWorkgroups(1),l.end(),s&&e.queue.submit([c.finish()])},shiftLocalOrigin:(n=[0,0,0],{encoder:r=null}={})=>{if(Ee)return;let i=[Number(n[0])||0,Number(n[1])||0,Number(n[2])||0];Te[0]+=i[0],Te[1]+=i[1],Te[2]+=i[2],nt(1/120,i);let a=!r,o=r||e.createCommandEncoder({label:`${t}-shift`}),s=o.beginComputePass({label:`${t}-shift-pass`});s.setPipeline(oe),s.setBindGroup(0,ge[xe]),s.dispatchWorkgroups(Math.max(st,Math.ceil(Math.max(Z,Se,1)/64))),xe^=1,s.setPipeline(K),s.setBindGroup(0,be[xe]),s.dispatchWorkgroups(1),s.end(),a&&e.queue.submit([o.finish()])},readState:async()=>{let n=e.createCommandEncoder({label:`${t}-read`});n.copyBufferToBuffer(I,0,L,0,80),Z>0&&n.copyBufferToBuffer(N,0,R,0,Z*64),Ce>0&&n.copyBufferToBuffer(F,0,z,0,Ce*48),e.queue.submit([n.finish()]),await Promise.all([L.mapAsync(GPUMapMode.READ),Z>0?R.mapAsync(GPUMapMode.READ):Promise.resolve(),Ce>0?z.mapAsync(GPUMapMode.READ):Promise.resolve()]);let r=new Float32Array(L.getMappedRange(0,80).slice(0));L.unmap();let i=[];if(Z>0){let e=new Float32Array(R.getMappedRange(0,Z*64).slice(0));R.unmap();for(let t=0;t<Z;t+=1){let n=t*16;i.push({pos:[e[n+0],e[n+1],e[n+2]],massKg:e[n+3],vel:[e[n+4],e[n+5],e[n+6]],radiusM:e[n+7],submergedFrac:e[n+12],buoyancyFyN:e[n+13],splashImpulseNs:e[n+14],entrainedGasKg:e[n+15]})}}let a=[];if(Ce>0){let e=new Float32Array(z.getMappedRange(0,Ce*48).slice(0));z.unmap();for(let t=0;t<Ce;t+=1){let n=t*12;a.push({surfHeightM:e[n+4],submersionM:e[n+5],alphaLiq:e[n+6],isWet:e[n+7]>.5,normal:[e[n+8],e[n+9],e[n+10]],dyeKgM3:e[n+11]})}}return{ledger:{injectedWaterKg:r[0],injectedGasKg:r[1],injectedDyeKg:r[2],entrainedGasEventsKg:r[3],escapedGasKg:r[4],escapedWaterKg:r[5],escapedDyeKg:r[6],splashImpulseNs:r[7],liveWaterKg:r[8],liveGasKg:r[9],liveDyeKg:r[10],fluidMomentum:[r[11],r[12],r[13]],solidMomentum:[r[14],r[15],r[16]],wetBodyCount:Math.round(r[17]),gasCentroidY:r[18],initWaterKg:V,waterMassResidualKg:r[8]+r[5]-(V+r[0]),gasMassResidualKg:r[9]+r[4]-r[1],dyeMassResidualKg:r[10]+r[6]-r[2]},bodies:i,queries:a,localOriginOffsetM:[...Te]}},getActiveCellsBuffer:()=>xe===0?A:j,getLedgerBuffer:()=>I,dispose:()=>{if(!Ee){Ee=!0;for(let e of[O,A,j,M,N,P,F,I,L,R,z])try{e.destroy()}catch{}}}})}var cn=.35,ln=cn,un=32*cn/2,dn=-8.5*ln,fn=e=>(e+.5)*cn-un,pn=(e,t,n)=>Math.floor((e+un)/cn)+32*(Math.floor((t-dn)/ln)+16*Math.floor((n+un)/cn)),mn=new WeakMap,hn=new WeakMap;function gn(e){let t=hn.get(e);if(hn.delete(e),t)for(let e of t.ready)e.close()}function _n(e,t){let n=hn.get(e);return n&&n.density!==t&&(gn(e),n=null),n||hn.set(e,n={ready:[],density:t}),n.loading||(n.loading=(async()=>{for(let r=n.ready.length;r<2;r++){let r=vn(e,t),i=[0,1.5,0];try{await r.solve([{pos:i,massKg:1,radiusM:.08}],[{pos:i,radiusM:.08}],1/60)}catch(e){throw r.close(),e}if(n!==hn.get(e)){r.close();break}n.ready.push(r)}})().finally(()=>n.loading=null)),n.loading}function vn(e,t,{capacity:n=192}={}){let r=function(e){let t=mn.get(e);if(t)return t;let n=`
    struct Cell { cons0:vec4f, cons1:vec4f, prim:vec4f, aux:vec4f };
    struct Column { gas:vec4f, dye:vec4f };
    @group(0) @binding(0) var<storage,read> cells:array<Cell>;
    @group(0) @binding(1) var<storage,read_write> result:array<Column>;
    @compute @workgroup_size(64)
    fn main(@builtin(global_invocation_id) id:vec3u) {
      let k=id.x;
      if(k>=1024u){return;}
      let x=k%32u;
      let z=k/32u;
      var gas=vec4f(0);
      var dye=vec4f(0);
      for(var j=0u;j<16u;j++) {
        let c=cells[x+32u*(j+16u*z)];
        let y=${dn.toFixed(6)}+(f32(j)+0.5)*${ln};
        let rho=c.cons1.yz;
        let air=rho.y*${(cn*cn*ln).toFixed(9)};
        let blood=rho.x*${(cn*cn*ln).toFixed(9)};
        let submerged=select(0.,1.,y<=0.22);
        gas+=vec4f(air*submerged,air*y*submerged,air*y*y*submerged,
          c.prim.z*${ln});
        dye+=vec4f(blood,blood*y,blood*y*y,blood*smoothstep(-.48,.01,y));
      }
      gas.w+=${dn.toFixed(6)};
      result[k]=Column(gas,dye);
    }
  `,r=e.createShaderModule({label:`road-sea-columns`,code:n});return t=e.createComputePipeline({layout:`auto`,compute:{module:r,entryPoint:`main`}}),mn.set(e,t),t}(e),i=function(e,t,n,r){let i=l(e,t),a=`
    struct Cell { cons0:vec4f, cons1:vec4f, prim:vec4f, aux:vec4f };
    @group(0) @binding(0) var<storage,read_write> cells:array<Cell>;
    @group(0) @binding(1) var<storage,read_write> values:array<vec2f>;
    const N:i32=${t};
    const HALF:i32=N/2;
    const WATER:i32=N/4;
    const H:f32=${n};
    const INV_D:f32=0.5/H;
    const RHO:f32=${r.toFixed(5)};
    const X=vec3i(1,0,0);
    const Y=vec3i(0,1,0);
    const Z=vec3i(0,0,1);
    fn index(q:vec3i)->i32 {
      let p=clamp(q,vec3i(0),vec3i(N-1,HALF-1,N-1));
      return p.x+N*(p.y+HALF*p.z);
    }
    fn velocity(q:vec3i)->vec3f {
      var flow=cells[index(q)].cons0.yzw/RHO;
      if(q.y<0){flow.y=-cells[index(q+2*Y)].cons0.z/RHO;}
      return flow;
    }
    fn potential(q:vec3i)->f32 {
      let p=(q+vec3i(N))%vec3i(N);
      return values[p.x+N*(p.y+N*p.z)].x;
    }

    @compute @workgroup_size(128)
    fn divergence(@builtin(global_invocation_id) id:vec3u) {
      let i=i32(id.x);
      let y=(i/N)%N;
      let b=min(y,N-y);
      let depth=min(b,HALF-b);
      let p=vec3i(i%N,depth,i/(N*N));
      let div=(velocity(p+X).x-velocity(p-X).x+
               velocity(p+Y).y-velocity(p-Y).y+
               velocity(p+Z).z-velocity(p-Z).z)*INV_D;
      // Advective splitting can leave a density defect even after
      // projection. Return it by divergence over a gravity wave transit
      // of one cell. Neither this nor the projection writes liquid mass.
      let residual=cells[index(p)].cons1.w/RHO-1.;
      let c=sqrt(9.81*H*f32(WATER));
      let rhs=div-residual*c/H;
      values[i]=vec2f(select(select(-rhs,rhs,b<WATER),0.,b==WATER),0.);
    }

    @compute @workgroup_size(128)
    fn project(@builtin(global_invocation_id) id:vec3u) {
      let i=i32(id.x);
      let p=vec3i(i%N,(i/N)%HALF,i/(N*HALF));
      if(p.y>WATER){return;}
      let grad=vec3f(potential(p+X)-potential(p-X),potential(p+Y)-potential(p-Y),
                     potential(p+Z)-potential(p-Z))*INV_D;
      var m=cells[i].cons0;
      let rho=min(RHO,cells[i].cons1.w);
      m=vec4f(m.x,m.yzw-grad*rho);
      if(p.y==0){m.z=0.;}
      cells[i].cons0=m;
    }
  `,o=e.createShaderModule({label:`road-surf-divergence`,code:a});function s(t,n){let r=e.createComputePipeline({layout:`auto`,compute:{module:o,entryPoint:t}}),i=new WeakMap;return(t,a,o)=>{let s=i.get(a);s||(s=e.createBindGroup({layout:r.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:a}},{binding:1,resource:{buffer:o}}]}),i.set(a,s));let c=t.beginComputePass();c.setPipeline(r),c.setBindGroup(0,s),c.dispatchWorkgroups(n/128),c.end()}}let c=s(`divergence`,t**3),u=s(`project`,t**3/2);return{encode(e,r){c(e,r,i.inputBuffer);let a=i.encodePoissonSolve(e,{boxLength:t*n});u(e,r,a)},close(){i.destroy()}}}(e,32,cn,t),a=sn(e,{label:`road-surf`,gridDims:[32,16,32],waterLevelM:0,domainMinM:[-5.6,dn,-5.6],domainMaxM:[un,2.625,un],rhoWater:t,gravityY:-9.81,maxSolids:n,maxEmitters:n,maxQueries:1}),o=new WeakMap,s=e.createBuffer({label:`road-water-columns`,size:32768,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC}),c=e.createBuffer({label:`road-water-read`,size:32768,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST});function u(t){let n=a.getActiveCellsBuffer(),i=o.get(n);i||(i=e.createBindGroup({layout:r.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:n}},{binding:1,resource:{buffer:s}}]}),o.set(n,i));let l=t.beginComputePass();l.setPipeline(r),l.setBindGroup(0,i),l.dispatchWorkgroups(16),l.end(),t.copyBufferToBuffer(s,0,c,0,32768)}let d=!1,f=!1;function p(){i.close(),a.dispose(),s.destroy(),c.destroy()}async function m(){await c.mapAsync(GPUMapMode.READ);try{return new Float32Array(c.getMappedRange().slice(0))}finally{c.unmap()}}return{solve:async function(t,r,o,s=!0,c=!0){if(d||f||t.length>n||r.length>n)throw Error(`Invalid sea exchange step`);d=!0;try{a.setSolids(t),a.setEmitters(r);let n=e.createCommandEncoder({label:`road-ocean`}),l=Math.max(2,Math.ceil(o*180-1e-6));a.step({dt:o/l,substeps:l,encoder:n}),c&&i.encode(n,a.getActiveCellsBuffer()),s&&u(n),e.queue.submit([n.finish()]);let[d,f]=await Promise.allSettled([a.readState(),s?m():null]);if(d.status===`rejected`)throw d.reason;if(f.status===`rejected`)throw f.reason;return{...d.value,columns:f.value}}finally{d=!1,f&&p()}},close:function(){f||(f=!0,d||p())},capacity:n}}var yn={cactus:{height:4.64,r:.34,top:.34,step:.17,width:1.12},redwood:{height:20.7,r:.874,top:.31,step:.39,width:.9},palm:{height:9,r:.414,top:.18,step:.18,width:1.2},maple:{height:6.85,r:.385,top:.13,step:.17,width:.39},pine:{height:7.6,r:.377,top:.13,step:.17,width:.39}},bn=new Map;function xn(e){if(bn.has(e))return bn.get(e);let t=yn[e]||yn.palm,n=[],r=(e,t,r,i)=>n.push({x:e,y:t,z:r,r:i});if(e===`cactus`){for(let e=0;e<=16;e++)r(0,4.3*e/16,0,.34);for(let e of[-1,1]){let t=1.5+e*.38;for(let n=1;n<=5;n++)r(e*n*.18,t,0,.22);for(let n=1;n<=8;n++)r(e*.9,t+n*.165,0,.22)}}else{let n=t.height-t.top;for(let i=0;;){let a=t.r+(t.top-t.r)*i/n;if(r(e===`palm`?(4-i)*Math.tan(.11):0,i,0,a),i>=n)break;i=Math.min(n,i+a*.82)}}return bn.set(e,n),n}function Sn(e,t,n,r,i,a){let o=Math.cos(i),s=Math.sin(i),c;for(let i of e.samples){let e=i.pos.x-t.x,l=i.pos.y-t.y,u=i.pos.z-t.z,d=i.vel.x*o-i.vel.z*s,f=i.vel.y,p=i.vel.x*s+i.vel.z*o,m=e*o-u*s,h=e*s+u*o;for(let e of n){let t=e.vx||0,n=e.vy||0,u=e.vz||0,g=d-t,_=f-n,v=p-u,y=l-e.y*r-n*a,b=i.r+e.r*r;if(Math.abs(y)>b+Math.abs(_)*a)continue;let x=g*g+_*_+v*v;if(x<1e-12)continue;let S=m-e.x*r-t*a,C=h-e.z*r-u*a,w=g*S+_*y+v*C,T=w*w-x*(S*S+y*y+C*C-b*b);if(T<=0)continue;let E=Math.max(-a,(-w-Math.sqrt(T))/x);if(E>(c?.t??0))continue;let D=S+g*E,O=y+_*E,k=C+v*E,A=-(E*x+w)/(Math.hypot(D,O,k)||1);A<=0||c&&E===c.t&&A<=c.speed||(c={one:i,n:new X(D*o+k*s,O,k*o-D*s).normalize(),speed:A,t:E,ball:e})}}return c}var Cn={rho:420,K:15e7,G:35e6,yieldPa:8e6,anisotropyRatio:2,skeleton:.24,fiberStrengthScale:1.8,transverseStrengthScale:.55,wearCoeff:.008},wn={rho:680,K:45e8,G:16e8,yieldPa:42e6,anisotropyRatio:4.5,skeleton:.46,fiberStrengthScale:2.8,transverseStrengthScale:.3,wearCoeff:.018};function Tn(e,t,n,r,i){if(e!==`cactus`){let a=r/t.height,o=t.r+(t.top-t.r)*a,s=e===`palm`?(r-4)*Math.tan(.11):0;return r<=t.height&&(n+s)**2+i*i<=o*o}if(n*n+i*i+Math.max(0,r-4.3)**2<=t.r**2)return!0;let a=1.5+Math.sign(n)*.38,o=Math.abs(n);return Math.min((r-a)**2+Math.max(0,o-.9)**2,(o-.9)**2+Math.max(0,a-r,r-a-1.32)**2)+i*i<=.22**2}function En(e,t,n){let r=new Uint32Array(t.bondsInit),i=new Float32Array(t.bondsInit),a=new Float64Array(e.length);for(let e=0;e<8*t.bondCount;e+=8){let t=i[e+4]*i[e+5]*.5;a[r[e]]+=t,a[r[e+1]]+=t}for(let o=0;o<8*t.bondCount;o+=8){let t=r[o],s=r[o+1];i[o+5]*=n*(e[t].vol0+e[s].vol0)/(a[t]+a[s])}}var er=new Map;function tr(e){er.has(e)||nr(e)}function nr(e,t=1,n=null){(t!==1||n)&&tr(e);let r=function(e){return e?(t,n,r,i)=>{let a=(.685*i-t*e.x-r*e.z)/e.y-.5*i,o=Math.max(0,1-(n-.5*i)/(9*i));return n+a*o*o}:null}(n),i=er.get(e),a=e===`cactus`?Cn:wn,{rho:o,K:s,G:c,yieldPa:l}=a,u=yn[e]||yn.palm,d=new Float32Array([o,s,c,l,1600,3e3,900,12,2e5,4e6,1e-5,.05,0,0,0,0,0,0,0,0,0,0,0,0,.5,.5,.5,0,.04,.04,.04,.5]),f={count:1,ids:{fiber:0},rows:[{rho0:o,Tm:1600,cp:900,kTh:12}]},p=u.step*t,m=p**3,h=Math.ceil(u.width/u.step),g=Math.ceil(u.height/u.step),_=[],v=e===`palm`?[-Math.sin(.11),Math.cos(.11),0]:[0,1,0];for(let n=0;n<g;n++)for(let i=-h;i<h;i++)for(let s=-h;s<h;s++){let c=(i+.5)*u.step,l=(n+.5)*u.step,d=(s+.5)*u.step;if(!Tn(e,u,c,l,d))continue;let f=n===0,h=e===`cactus`&&Math.abs(c)>.34&&Math.abs(c)<.78,g=r?r(c,l,d,u.step):l;_.push({pinned:f,pos:[t*c,t*g,t*d],massKg:o*m,vol0:m,radiusVis:p*.64,bondPitchM:p,matId:0,bodyId:0,flags:f?C.PINNED:C.ANISOTROPIC_FIBER,...a,fiberDir:h?[Math.sign(c),0,0]:v})}let y=A(_,{materialBank:f,enableBonds:!i,...a,fiberDir:v,layerAxis:[1,0,0]});if(i){y.bondCount=i.bondCount,y.bondsInit=i.bondsInit.slice(0);let e=new Float32Array(y.bondsInit),n=new Uint32Array(y.bondsInit);for(let i=0;i<y.bondCount*8;i+=8){let a=e[i+4]*t,o=_[n[i]].pos,s=_[n[i+1]].pos,c=r?Math.hypot(o[0]-s[0],o[1]-s[1],o[2]-s[2]):a;e[i+4]=c,e[i+5]*=t*t*a/c}}else En(_,y,a.skeleton),er.set(e,{bondCount:y.bondCount,bondsInit:y.bondsInit.slice(0),unitMass:o*m*_.length});return{kind:e,scale:t,pitch:p,bank:f,packedMaterial:d,points:_,packed:y,height:u.height*t}}var rr={origin:[7084981,-39210320,21837],tile:128,scale:30,tiles:[[-17,9],[-17,10],[-17,11],[-16,9],[-16,10],[-16,11],[-15,8],[-15,9],[-15,10],[-15,11],[-14,8],[-14,9],[-14,10],[-14,11],[-13,8],[-13,9],[-13,10],[-13,11],[-12,8],[-12,9],[-12,10],[-11,8],[-11,9],[-11,10],[-10,8],[-10,9],[-10,10],[-9,8],[-9,9],[-9,10],[-8,8],[-8,9],[-8,10],[-7,8],[-7,9],[-7,10],[-6,8],[-6,9],[-6,10],[-5,8],[-5,9],[-5,10],[-4,8],[-4,9],[-4,10],[-4,11],[-3,8],[-3,9],[-3,10],[-3,11],[-2,8],[-2,9],[-2,10],[-2,11],[-1,9],[-1,10],[-1,11],[0,-12],[0,-11],[0,-10],[0,-9],[0,9],[0,10],[0,11],[1,-12],[1,-11],[1,-10],[1,-9],[1,-8],[1,-7],[1,-6],[1,-5],[1,9],[1,10],[1,11],[2,-12],[2,-11],[2,-10],[2,-9],[2,-8],[2,-7],[2,-6],[2,-5],[2,-4],[2,9],[2,10],[2,11],[3,-11],[3,-10],[3,-9],[3,-8],[3,-7],[3,-6],[3,-5],[3,-4],[3,8],[3,9],[3,10],[3,11],[4,-7],[4,-6],[4,-5],[4,-4],[4,-3],[4,7],[4,8],[4,9],[4,10],[4,11],[5,-6],[5,-5],[5,-4],[5,-3],[5,5],[5,6],[5,7],[5,8],[5,9],[5,10],[5,11],[6,-6],[6,-5],[6,-4],[6,-3],[6,1],[6,2],[6,3],[6,4],[6,5],[6,6],[6,7],[6,8],[6,9],[6,10],[7,-6],[7,-5],[7,-4],[7,-3],[7,-2],[7,0],[7,1],[7,2],[7,3],[7,4],[7,5],[7,6],[7,7],[7,8],[7,9],[7,10],[8,-5],[8,-4],[8,-3],[8,-2],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,6],[8,7],[9,-5],[9,-4],[9,-3],[9,-2],[9,0],[9,1],[9,2],[9,3],[9,4],[10,-4],[10,-3],[10,-2],[10,-1],[10,0],[10,1],[10,2],[10,3],[10,4],[11,-4],[11,-3],[11,-2],[11,-1],[11,0],[11,1],[11,2],[11,3],[11,4],[12,-4],[12,-3],[12,-2],[12,-1],[12,0],[12,1],[12,2],[12,3],[13,-4],[13,-3],[13,-2],[13,-1],[13,0],[13,1],[14,-3],[14,-2],[14,-1],[14,0],[14,1],[15,-2],[15,-1],[15,0],[15,1]],samples:58456,routes:[{id:`seward`,name:`Anchorage to Girdwood`,region:`Alaska`,climate:`boreal`,roadClass:`trunk`,first:0,n:14451,lengthM:57800,gain:519,low:4,high:69,bend:31,lat:61.2018205,lon:-149.8682211,start:[61.2018205,-149.8682211],end:[60.9402806,-149.1732924]},{id:`turnagain`,name:`Girdwood to Summit Lake`,region:`Alaska`,climate:`boreal`,roadClass:`trunk`,first:14450,n:17623,lengthM:70488,gain:856,low:4,high:406,bend:24,lat:60.9402806,lon:-149.1732924,start:[60.9402806,-149.1732924],end:[60.6404603,-149.500232]},{id:`sterling`,name:`Summit Lake to Soldotna`,region:`Alaska`,climate:`boreal`,roadClass:`trunk`,first:32072,n:26384,lengthM:105532,gain:655,low:26,high:411,bend:32,lat:60.6404603,lon:-149.500232,start:[60.6404603,-149.500232],end:[60.4839494,-151.0652104]},{id:`kenai`,name:`Kenai Endurance`,region:`Alaska`,climate:`boreal`,roadClass:`trunk`,first:0,n:58456,lengthM:233820,gain:2030,low:4,high:411,bend:30,lat:61.2018205,lon:-149.8682211,start:[61.2018205,-149.8682211],end:[60.4839494,-151.0652104],checkpoints:[{name:`Girdwood`,station:57800},{name:`Summit Lake`,station:128288}]}],apron:[-84480,-69120,240,577,705]},ir=new URL(new URL(`alaska-q1Q81eCX.bin`,import.meta.url).href,``+import.meta.url),ar=new URL(new URL(`alaska-DJ8ZYdEt.json`,import.meta.url).href,``+import.meta.url),or=new Map(rr.routes.map(e=>[e.id,e])),{tile:sr,scale:cr,origin:lr,tiles:ur,samples:dr}=rr,[fr,pr,mr,hr,gr]=rr.apron,_r=cr*sr,vr=sr+1,yr=(e,t)=>e*65536+t,br,xr;function Sr(e){return globalThis.crossOriginIsolated&&typeof SharedArrayBuffer<`u`?new SharedArrayBuffer(e):new ArrayBuffer(e)}async function Cr(e){let t=dr*3+hr*gr+ur.length*vr*vr,n=new Blob([e]).stream().pipeThrough(new DecompressionStream(`gzip`)).getReader(),r=new Uint8Array(Sr(t*2)),i=0;for(;;){let{value:e,done:t}=await n.read();if(t)break;if(i+e.byteLength>r.length)throw await n.cancel(),Error(`Oversized Alaska atlas`);r.set(e,i),i+=e.byteLength}if(i!==r.length)throw Error(`Truncated Alaska atlas`);let a=new Int16Array(r.buffer),o=new Int32Array(Sr(dr*3*4)),[s,c,l]=lr;for(let e=0;e<o.length;e+=3){let t=a[e],n=a[e+1],r=a[e+2],i=t*t+n*n;if((e?i<3500**2||i>4500**2:i!==0||r!==0)||Math.abs(r)>450)throw Error(`Invalid Seward or Sterling Highway samples`);o[e]=s+=t,o[e+1]=c+=n,o[e+2]=l+=r}let u=new Map,d=o.length,f=a.subarray(d,d+hr*gr);for(let e=0;e<f.length;e+=gr)for(let t=1;t<gr;t++)f[e+t]+=f[e+t-1];d+=f.length;for(let[e,t]of ur){let n=a.subarray(d,d+vr*vr);for(let e=0;e<n.length;e+=vr)for(let t=1;t<vr;t++)n[e+t]+=n[e+t-1];u.set(yr(e,t),n),d+=n.length}br={points:o,terrain:u,far:f}}function wr(e,t=1){if(!br)throw Error(`Load the Alaska atlas before selecting a stage`);let n=[],r=br.points;for(let i=0;;i=Math.min(i+t,e.n-1)){let t=(e.first+i)*3;if(n.push({s:i*4,x:r[t]/1e3,z:r[t+1]/1e3,y:r[t+2]/1e3}),i===e.n-1)return n}}function Tr(e,t){let n=Math.floor(e/_r),r=Math.floor(t/_r),i=br.terrain.get(yr(n,r));return i?Er(i,(e-n*_r)/cr,(t-r*_r)/cr,vr,vr):Er(br.far,Math.max(0,Math.min(gr-1,(e-fr)/mr)),Math.max(0,Math.min(hr-1,(t-pr)/mr)),gr,hr)}function Er(e,t,n,r,i){let a=Math.min(r-2,Math.floor(t)),o=Math.min(i-2,Math.floor(n)),s=o*r+a,c=t-a,l=n-o;return((1-l)*((1-c)*e[s]+c*e[s+1])+l*((1-c)*e[s+r]+c*e[s+r+1]))/10}var ei=JSON.parse(`[{"id":"dragon","name":"Tail of the Dragon","region":"United States","climate":"forest","index":0,"lat":35.49,"lon":-83.95,"roadClass":"primary","start":[35.49864,-83.934925],"end":[35.504456,-83.956119],"lengthM":4748,"gain":173,"low":415,"high":550,"bend":923,"n":1188,"scale":31.11816,"offset":[-1195.006,-2632.481],"grid":[81,107],"origin":[13664,-9618]},{"id":"iroha","name":"Irohazaka","region":"Japan","climate":"autumn","index":12231,"lat":36.72954,"lon":139.52358,"roadClass":"trunk","start":[36.736378,139.532361],"end":[36.730699,139.516352],"lengthM":4752,"gain":374,"low":922,"high":1223,"bend":930,"n":1189,"scale":30.63089,"offset":[-1328.821,-1423.133],"grid":[77,94],"origin":[7834,-7612]},{"id":"stelvio","name":"Stelvio Pass","region":"Italy","climate":"alpine","index":23036,"lat":46.534,"lon":10.467,"roadClass":"secondary","start":[46.533754,10.486638],"end":[46.530118,10.456451],"lengthM":5900,"gain":516,"low":2160,"high":2652,"bend":761,"n":1476,"scale":26.29143,"offset":[-1468.303,-651.61],"grid":[68,139],"origin":[15038,274]},{"id":"furka","name":"Furka Pass","region":"Switzerland","climate":"alpine","index":36916,"lat":46.572,"lon":8.419,"roadClass":"primary","start":[46.585888,8.430239],"end":[46.575456,8.39478],"lengthM":3972,"gain":168,"low":2317,"high":2444,"bend":401,"n":994,"scale":26.27303,"offset":[-2512.092,-2202.561],"grid":[111,154],"origin":[8601,-15462]},{"id":"cherohala","name":"Cherohala Skyway","region":"United States","climate":"forest","index":56992,"lat":35.318,"lon":-84.024,"roadClass":"secondary","start":[35.331583,-84.023666],"end":[35.317576,-84.030493],"lengthM":2688,"gain":115,"low":1355,"high":1429,"bend":263,"n":673,"scale":31.18463,"offset":[-1430.177,-2159.161],"grid":[93,69],"origin":[304,-15122]},{"id":"blueridge","name":"Blue Ridge Parkway","region":"United States","climate":"autumn","index":65428,"lat":35.369,"lon":-82.996,"roadClass":"secondary","start":[35.354714,-82.983736],"end":[35.379148,-83.017113],"lengthM":4780,"gain":81,"low":1698,"high":1848,"bend":175,"n":1196,"scale":31.16495,"offset":[-2559.534,-1811.503],"grid":[131,140],"origin":[11133,15902]},{"id":"diamonds","name":"Diamondback","region":"United States","climate":"autumn","index":87356,"lat":35.805,"lon":-82.085,"roadClass":"secondary","start":[35.811471,-82.051015],"end":[35.831711,-82.084937],"lengthM":6372,"gain":210,"low":440,"high":626,"bend":383,"n":1594,"scale":30.9957,"offset":[-638.773,-3611.666],"grid":[133,142],"origin":[30682,-7204]},{"id":"blackdragon","name":"Back of the Dragon","region":"United States","climate":"forest","index":111024,"lat":37.012,"lon":-81.538,"roadClass":"secondary","start":[37.011317,-81.521558],"end":[37.024691,-81.529294],"lengthM":3568,"gain":166,"low":623,"high":776,"bend":518,"n":893,"scale":30.51784,"offset":[-270.432,-2076.473],"grid":[101,82],"origin":[14615,760]},{"id":"beartooth","name":"Beartooth Highway","region":"United States","climate":"alpine","index":121985,"lat":44.978,"lon":-109.451,"roadClass":"secondary","start":[44.969614,-109.435994],"end":[44.972401,-109.462091],"lengthM":3572,"gain":93,"low":3206,"high":3293,"bend":398,"n":894,"scale":27.03495,"offset":[-1577.656,-382.415],"grid":[76,127],"origin":[11816,9335]},{"id":"chief","name":"Chief Joseph Scenic Byway","region":"United States","climate":"alpine","index":134319,"lat":44.75,"lon":-109.411,"roadClass":"secondary","start":[44.755988,-109.403098],"end":[44.765472,-109.426323],"lengthM":6380,"gain":96,"low":1835,"high":2007,"bend":139,"n":1596,"scale":27.14223,"offset":[-1869.139,-2635.573],"grid":[112,136],"origin":[6247,-6666]},{"id":"poudre","name":"Poudre Canyon","region":"United States","climate":"forest","index":154339,"lat":40.682,"lon":-105.338,"roadClass":"primary","start":[40.687346,-105.309822],"end":[40.691776,-105.370933],"lengthM":6380,"gain":102,"low":1735,"high":1809,"bend":141,"n":1596,"scale":28.9826,"offset":[-3574.626,-2007.591],"grid":[75,229],"origin":[23787,-5951]},{"id":"million","name":"Million Dollar Highway","region":"United States","climate":"alpine","index":176302,"lat":37.899,"lon":-107.714,"roadClass":"trunk","start":[37.87893,-107.72493],"end":[37.915771,-107.70332],"lengthM":5176,"gain":140,"low":3250,"high":3386,"bend":289,"n":1295,"scale":30.15803,"offset":[-1620.553,-2544.871],"grid":[181,110],"origin":[-9601,22339]},{"id":"pikes","name":"Pikes Peak Highway","region":"United States","climate":"alpine","index":200097,"lat":38.863,"lon":-105.05,"roadClass":"secondary","start":[38.856177,-105.06308],"end":[38.872709,-105.071713],"lengthM":5152,"gain":13,"low":3560,"high":3948,"bend":531,"n":1289,"scale":29.75879,"offset":[-2535.383,-2064.778],"grid":[118,70],"origin":[-11338,7595]},{"id":"peak","name":"Mount Blue Sky Road","region":"United States","climate":"alpine","index":212224,"lat":39.597,"lon":-105.64,"roadClass":"tertiary","start":[39.584128,-105.627985],"end":[39.606949,-105.626037],"lengthM":3980,"gain":26,"low":3899,"high":4013,"bend":186,"n":996,"scale":29.44915,"offset":[-727.342,-1747.627],"grid":[133,88],"origin":[10306,14327]},{"id":"arches","name":"Scenic Byway 12","region":"United States","climate":"desert","index":226916,"lat":37.754,"lon":-111.438,"roadClass":"primary","start":[37.793492,-111.413364],"end":[37.753492,-111.437167],"lengthM":5980,"gain":215,"low":1582,"high":1762,"bend":149,"n":1496,"scale":30.21735,"offset":[-598.279,-5048.817],"grid":[192,115],"origin":[21683,-43974]},{"id":"monument","name":"Monument Valley","region":"United States","climate":"desert","index":253484,"lat":37.101,"lon":-109.988,"roadClass":"primary","start":[37.088565,-110.010102],"end":[37.11308,-109.966178],"lengthM":4784,"gain":68,"low":1529,"high":1591,"bend":3,"n":1197,"scale":30.48207,"offset":[-2628.478,-2018.124],"grid":[135,173],"origin":[-19623,13842]},{"id":"coronado","name":"Coronado Trail","region":"United States","climate":"desert","index":280430,"lat":33.4,"lon":-109.355,"roadClass":"primary","start":[33.398322,-109.336159],"end":[33.417099,-109.369904],"lengthM":5568,"gain":135,"low":2149,"high":2219,"bend":362,"n":1393,"scale":31.90664,"offset":[-2041.274,-2559.421],"grid":[108,141],"origin":[17510,1868]},{"id":"yarnell","name":"Yarnell Hill","region":"United States","climate":"desert","index":299837,"lat":34.192,"lon":-112.761,"roadClass":"primary","start":[34.201558,-112.7639],"end":[34.20655,-112.802177],"lengthM":4820,"gain":38,"low":1088,"high":1388,"bend":355,"n":1206,"scale":31.61279,"offset":[-4466.331,-2441.721],"grid":[67,155],"origin":[-2670,-10641]},{"id":"angeles","name":"Angeles Crest Highway","region":"United States","climate":"chaparral","index":313840,"lat":34.274,"lon":-118.156,"roadClass":"primary","start":[34.270346,-118.152591],"end":[34.263696,-118.109651],"lengthM":6372,"gain":326,"low":1063,"high":1359,"bend":296,"n":1594,"scale":31.58202,"offset":[-353.907,-263.636],"grid":[77,168],"origin":[3136,4067]},{"id":"mulholland","name":"Mulholland Highway","region":"United States","climate":"chaparral","index":331558,"lat":34.103,"lon":-118.805,"roadClass":"secondary","start":[34.095116,-118.818752],"end":[34.101289,-118.792104],"lengthM":3572,"gain":38,"low":361,"high":546,"bend":546,"n":894,"scale":31.64611,"offset":[-1925.87,-489.655],"grid":[65,121],"origin":[-12676,8777]},{"id":"bigsur","name":"Big Sur Coast","region":"United States","climate":"coast","index":342105,"lat":36.371,"lon":-121.903,"roadClass":"primary","start":[36.332555,-121.88538],"end":[36.37027,-121.90168],"lengthM":5176,"gain":187,"low":9,"high":175,"bend":263,"n":1295,"scale":30.77332,"offset":[-624.004,-567.789],"grid":[179,94],"origin":[15793,42786]},{"id":"skaggs","name":"Skaggs Springs Road","region":"United States","climate":"forest","index":362816,"lat":38.671,"lon":-123.148,"roadClass":"secondary","start":[38.679359,-123.140305],"end":[38.674868,-123.167603],"lengthM":3568,"gain":22,"low":414,"high":588,"bend":519,"n":893,"scale":29.83898,"offset":[-2355.85,-1600.463],"grid":[71,128],"origin":[6688,-9305]},{"id":"tioga","name":"Tioga Pass","region":"United States","climate":"alpine","index":374583,"lat":37.931,"lon":-119.208,"roadClass":"secondary","start":[37.941621,-119.229583],"end":[37.945007,-119.185941],"lengthM":5180,"gain":14,"low":2453,"high":2835,"bend":150,"n":1296,"scale":30.14491,"offset":[-2563.339,-3082.024],"grid":[86,172],"origin":[-18951,-11825]},{"id":"ebbets","name":"Ebbetts Pass","region":"United States","climate":"forest","index":393263,"lat":38.544,"lon":-119.8,"roadClass":"secondary","start":[38.547694,-119.83542],"end":[38.569632,-119.8072],"lengthM":5580,"gain":165,"low":2444,"high":2669,"bend":210,"n":1396,"scale":29.89184,"offset":[-3727.778,-3497.728],"grid":[142,139],"origin":[-30839,-4113]},{"id":"cascades","name":"North Cascades Highway","region":"United States","climate":"alpine","index":417189,"lat":48.521,"lon":-120.647,"roadClass":"primary","start":[48.523654,-120.666021],"end":[48.547594,-120.63133],"lengthM":6380,"gain":43,"low":1341,"high":1661,"bend":71,"n":1596,"scale":25.31386,"offset":[-2066.689,-3624.202],"grid":[200,154],"origin":[-14025,-2954]},{"id":"spiral","name":"Old Spiral Highway","region":"United States","climate":"desert","index":452777,"lat":46.45,"lon":-117.004,"roadClass":"tertiary","start":[46.443394,-117.01249],"end":[46.455673,-117.01552],"lengthM":4772,"gain":248,"low":410,"high":645,"bend":429,"n":1194,"scale":26.33207,"offset":[-1544.354,-1400.088],"grid":[111,88],"origin":[-6512,7353]},{"id":"needles","name":"Needles Highway","region":"United States","climate":"forest","index":466127,"lat":43.841,"lon":-103.544,"roadClass":"secondary","start":[43.83937,-103.534249],"end":[43.842391,-103.55954],"lengthM":3568,"gain":121,"low":1882,"high":1955,"bend":638,"n":893,"scale":27.56567,"offset":[-1922.449,-974.732],"grid":[67,123],"origin":[7829,1814]},{"id":"kanc","name":"Kancamagus Highway","region":"United States","climate":"autumn","index":477047,"lat":44.024,"lon":-71.494,"roadClass":"secondary","start":[44.020983,-71.446677],"end":[44.030933,-71.498915],"lengthM":5580,"gain":282,"low":594,"high":871,"bend":122,"n":1396,"scale":27.48098,"offset":[-1047.9,-1434.713],"grid":[108,201],"origin":[37879,3358]},{"id":"hawk","name":"Hawk’s Nest","region":"United States","climate":"autumn","index":502943,"lat":41.427,"lon":-74.73,"roadClass":"primary","start":[41.427717,-74.753906],"end":[41.405517,-74.732913],"lengthM":4780,"gain":93,"low":156,"high":232,"bend":114,"n":1196,"scale":28.65622,"offset":[-2653.527,-1392.662],"grid":[156,108],"origin":[-19954,-799]},{"id":"storm","name":"Storm King Highway","region":"United States","climate":"autumn","index":523379,"lat":41.428,"lon":-73.983,"roadClass":"secondary","start":[41.440798,-74.003048],"end":[41.407623,-73.972103],"lengthM":5580,"gain":147,"low":36,"high":121,"bend":232,"n":1396,"scale":28.65578,"offset":[-2332.404,-2083.683],"grid":[176,140],"origin":[-16733,-14248]},{"id":"hana","name":"Hāna Highway","region":"United States","climate":"tropical","index":552207,"lat":20.846,"lon":-156.147,"roadClass":"tertiary","start":[20.856169,-156.157221],"end":[20.851495,-156.137859],"lengthM":3568,"gain":97,"low":16,"high":82,"bend":455,"n":893,"scale":35.71674,"offset":[-1728.624,-2158.456],"grid":[66,95],"origin":[-10633,-11321]},{"id":"cabot","name":"Cabot Trail","region":"Canada","climate":"coast","index":561156,"lat":46.759,"lon":-60.841,"roadClass":"primary","start":[46.744876,-60.822156],"end":[46.777321,-60.839668],"lengthM":3984,"gain":33,"low":353,"high":409,"bend":45,"n":997,"scale":26.1823,"offset":[-556.198,-2700.425],"grid":[189,104],"origin":[14370,15721]},{"id":"icefields","name":"Icefields Parkway","region":"Canada","climate":"alpine","index":583803,"lat":52.151,"lon":-117.048,"roadClass":"primary","start":[52.135286,-116.992374],"end":[52.160314,-117.021977],"lengthM":3584,"gain":58,"low":1560,"high":1588,"bend":30,"n":897,"scale":23.45021,"offset":[1114.123,-1697.469],"grid":[176,144],"origin":[37995,17490]},{"id":"seatosky","name":"Sea to Sky Highway","region":"Canada","climate":"coast","index":611838,"lat":49.589,"lon":-123.217,"roadClass":"motorway","start":[49.582429,-123.221597],"end":[49.609057,-123.207733],"lengthM":3488,"gain":114,"low":21,"high":129,"bend":79,"n":873,"scale":24.77577,"offset":[-990.412,-2900.405],"grid":[175,95],"origin":[-3317,7315]},{"id":"duffey","name":"Duffey Lake Road","region":"Canada","climate":"alpine","index":631082,"lat":50.37,"lon":-122.5,"roadClass":"trunk","start":[50.367978,-122.50488],"end":[50.386719,-122.455959],"lengthM":4776,"gain":136,"low":1200,"high":1289,"bend":229,"n":1195,"scale":24.37681,"offset":[-1008.929,-2570.928],"grid":[143,198],"origin":[-3465,2250]},{"id":"ens","name":"Espinazo del Diablo","region":"Mexico","climate":"forest","index":662981,"lat":23.687,"lon":-105.743,"roadClass":"primary","start":[23.661561,-105.734457],"end":[23.691869,-105.732334],"lengthM":5968,"gain":209,"low":2586,"high":2743,"bend":355,"n":1493,"scale":34.99875,"offset":[220.878,-1204.672],"grid":[136,75],"origin":[8709,28315]},{"id":"graciosa","name":"Estrada da Graciosa","region":"Brazil","climate":"tropical","index":677660,"lat":-25.347,"lon":-48.903,"roadClass":"primary","start":[-25.351856,-48.886203],"end":[-25.33045,-48.900173],"lengthM":3952,"gain":316,"low":568,"high":850,"bend":764,"n":989,"scale":34.53928,"offset":[-386.444,-2558.841],"grid":[113,81],"origin":[16898,5406]},{"id":"libertadores","name":"Los Caracoles","region":"Chile","climate":"alpine","index":689780,"lat":-32.852,"lon":-70.15,"roadClass":"trunk","start":[-32.858918,-70.143726],"end":[-32.848363,-70.134353],"lengthM":3568,"gain":222,"low":2406,"high":2609,"bend":593,"n":893,"scale":32.1064,"offset":[-154.61,-1086.312],"grid":[81,75],"origin":[5867,7701]},{"id":"siete","name":"Seven Lakes Route","region":"Argentina","climate":"forest","index":698534,"lat":-40.443,"lon":-71.535,"roadClass":"primary","start":[-40.41566,-71.503075],"end":[-40.439738,-71.535934],"lengthM":4380,"gain":32,"low":929,"high":1024,"bend":110,"n":1096,"scale":29.08626,"offset":[-747.827,-3705.395],"grid":[139,143],"origin":[27047,-30429]},{"id":"losalta","name":"Cuesta de Lipán","region":"Argentina","climate":"desert","index":721699,"lat":-23.687,"lon":-65.64,"roadClass":"trunk","start":[-23.698584,-65.643927],"end":[-23.682234,-65.629033],"lengthM":3576,"gain":10,"low":3892,"high":4097,"bend":250,"n":895,"scale":34.99875,"offset":[-1054.956,-1350.237],"grid":[95,84],"origin":[-4003,12895]},{"id":"susten","name":"Susten Pass","region":"Switzerland","climate":"alpine","index":732364,"lat":46.73,"lon":8.45,"roadClass":"primary","start":[46.732425,8.435222],"end":[46.734551,8.454905],"lengthM":4372,"gain":213,"low":2075,"high":2266,"bend":358,"n":1094,"scale":26.19639,"offset":[-1778.968,-1765.785],"grid":[107,115],"origin":[-11276,-2700]},{"id":"grimsel","name":"Grimsel Pass","region":"Switzerland","climate":"alpine","index":747951,"lat":46.562,"lon":8.338,"roadClass":"primary","start":[46.565049,8.356141],"end":[46.566691,8.333483],"lengthM":4772,"gain":136,"low":1971,"high":2165,"bend":420,"n":1194,"scale":26.27787,"offset":[-1069.122,-1345.424],"grid":[81,130],"origin":[13885,-3394]},{"id":"gotthard","name":"Tremola","region":"Switzerland","climate":"alpine","index":762063,"lat":46.544,"lon":8.576,"roadClass":"secondary","start":[46.534901,8.583606],"end":[46.548861,8.568119],"lengthM":5504,"gain":438,"low":1557,"high":1958,"bend":1028,"n":1377,"scale":26.28659,"offset":[-1364.55,-1194.452],"grid":[123,103],"origin":[5823,10128]},{"id":"bernina","name":"Bernina Pass","region":"Switzerland","climate":"alpine","index":778863,"lat":46.41,"lon":10.034,"roadClass":"primary","start":[46.411052,10.050363],"end":[46.416523,10.021023],"lengthM":4368,"gain":296,"low":2059,"high":2325,"bend":518,"n":1093,"scale":26.3514,"offset":[-1677.09,-1375.791],"grid":[75,137],"origin":[12560,-1171]},{"id":"sanber","name":"San Bernardino Pass","region":"Switzerland","climate":"alpine","index":792417,"lat":46.493,"lon":9.171,"roadClass":"primary","start":[46.507409,9.179653],"end":[46.481751,9.172497],"lengthM":4744,"gain":139,"low":1919,"high":2069,"bend":694,"n":1187,"scale":26.31128,"offset":[-867.577,-2271.059],"grid":[160,84],"origin":[6632,-16042]},{"id":"pordoi","name":"Passo Pordoi","region":"Italy","climate":"alpine","index":809418,"lat":46.486,"lon":11.805,"roadClass":"primary","start":[46.483821,11.817671],"end":[46.483192,11.787332],"lengthM":5532,"gain":78,"low":1917,"high":2244,"bend":904,"n":1384,"scale":26.31466,"offset":[-2001.353,-1129.668],"grid":[88,139],"origin":[9712,2425]},{"id":"sella","name":"Passo Sella","region":"Italy","climate":"alpine","index":825802,"lat":46.51,"lon":11.758,"roadClass":"primary","start":[46.522364,11.773309],"end":[46.504501,11.77334],"lengthM":3968,"gain":245,"low":2008,"high":2245,"bend":558,"n":993,"scale":26.30305,"offset":[-740.621,-2035.306],"grid":[128,99],"origin":[11729,-13765]},{"id":"gardena","name":"Passo Gardena","region":"Italy","climate":"alpine","index":841453,"lat":46.548,"lon":11.812,"roadClass":"primary","start":[46.54789,11.803487],"end":[46.550254,11.827024],"lengthM":4336,"gain":86,"low":1902,"high":2121,"bend":1116,"n":1085,"scale":26.28465,"offset":[-1299.609,-1064.519],"grid":[71,119],"origin":[-6517,122]},{"id":"falzarego","name":"Passo Falzarego","region":"Italy","climate":"alpine","index":853157,"lat":46.518,"lon":12.01,"roadClass":"primary","start":[46.519061,12.031514],"end":[46.513705,11.999172],"lengthM":4756,"gain":190,"low":1946,"high":2102,"bend":635,"n":1190,"scale":26.29918,"offset":[-1739.965,-960.422],"grid":[84,155],"origin":[16480,-1181]},{"id":"amalfi","name":"Amalfi Drive","region":"Italy","climate":"coast","index":869747,"lat":40.616,"lon":14.553,"roadClass":"primary","start":[40.610479,14.533635],"end":[40.614314,14.573139],"lengthM":4356,"gain":279,"low":24,"high":104,"bend":762,"n":1090,"scale":29.01127,"offset":[-2297.252,-685.925],"grid":[69,162],"origin":[-16364,6146]},{"id":"futa","name":"Passo della Futa","region":"Italy","climate":"forest","index":884195,"lat":44.091,"lon":11.28,"roadClass":"primary","start":[44.119045,11.289448],"end":[44.094423,11.276163],"lengthM":3428,"gain":85,"low":852,"high":913,"bend":311,"n":858,"scale":27.4499,"offset":[-1067.289,-3778.518],"grid":[149,91],"origin":[7554,-31227]},{"id":"glockner","name":"Grossglockner High Alpine Road","region":"Austria","climate":"alpine","index":900328,"lat":47.112,"lon":12.826,"roadClass":"tertiary","start":[47.100949,12.837118],"end":[47.12536,12.818268],"lengthM":5564,"gain":170,"low":2210,"high":2428,"bend":522,"n":1392,"scale":26.01028,"offset":[-1246.743,-2141.663],"grid":[156,106],"origin":[8423,12300]},{"id":"silvretta","name":"Silvretta High Alpine Road","region":"Austria","climate":"alpine","index":921040,"lat":46.919,"lon":10.05,"roadClass":"secondary","start":[46.919621,10.076843],"end":[46.942423,10.060112],"lengthM":5960,"gain":9,"low":1637,"high":1980,"bend":544,"n":1491,"scale":26.10445,"offset":[-424.11,-3415.852],"grid":[158,120],"origin":[20410,-691]},{"id":"nockalm","name":"Nockalm Road","region":"Austria","climate":"alpine","index":944473,"lat":46.908,"lon":13.748,"roadClass":"tertiary","start":[46.913077,13.76454],"end":[46.894138,13.790564],"lengthM":5568,"gain":421,"low":1527,"high":1947,"bend":315,"n":1393,"scale":26.10981,"offset":[614.825,-1220.807],"grid":[136,130],"origin":[12579,-5651]},{"id":"timmels","name":"Timmelsjoch","region":"Austria","climate":"alpine","index":966332,"lat":46.905,"lon":11.091,"roadClass":"secondary","start":[46.918914,11.074122],"end":[46.900569,11.102321],"lengthM":4764,"gain":372,"low":2108,"high":2476,"bend":450,"n":1192,"scale":26.11127,"offset":[-1942.129,-2207.625],"grid":[129,133],"origin":[-12837,-15491]},{"id":"galibier","name":"Col du Galibier","region":"France","climate":"alpine","index":987065,"lat":45.064,"lon":6.407,"roadClass":"secondary","start":[45.062971,6.40692],"end":[45.088793,6.430172],"lengthM":5932,"gain":59,"low":2106,"high":2586,"bend":617,"n":1484,"scale":26.99437,"offset":[-654.346,-3421.924],"grid":[156,124],"origin":[-63,1145]},{"id":"telegraphe","name":"Col du Télégraphe","region":"France","climate":"alpine","index":1010861,"lat":45.203,"lon":6.444,"roadClass":"secondary","start":[45.197123,6.46687],"end":[45.202647,6.444775],"lengthM":3968,"gain":304,"low":1312,"high":1558,"bend":539,"n":993,"scale":26.92865,"offset":[-592.71,-615.509],"grid":[88,120],"origin":[17938,6542]},{"id":"bonette","name":"Col de la Bonette","region":"France","climate":"alpine","index":1024400,"lat":44.328,"lon":6.805,"roadClass":"secondary","start":[44.342202,6.794462],"end":[44.326841,6.807458],"lengthM":3960,"gain":231,"low":2499,"high":2700,"bend":650,"n":991,"scale":27.33967,"offset":[-1517.327,-2586.199],"grid":[124,97],"origin":[-8391,-15812]},{"id":"turini","name":"Col de Turini","region":"France","climate":"forest","index":1039401,"lat":43.977,"lon":7.391,"roadClass":"tertiary","start":[43.95314,7.368788],"end":[43.97678,7.391578],"lengthM":4752,"gain":235,"low":1506,"high":1639,"bend":676,"n":1189,"scale":27.50275,"offset":[-2429.808,-646.835],"grid":[145,115],"origin":[-17794,26556]},{"id":"roset","name":"Cormet de Roselend","region":"France","climate":"alpine","index":1059643,"lat":45.692,"lon":6.692,"roadClass":"secondary","start":[45.694451,6.715284],"end":[45.693444,6.681633],"lengthM":3720,"gain":158,"low":1817,"high":1972,"bend":317,"n":931,"scale":26.69621,"offset":[-1611.457,-951.27],"grid":[70,154],"origin":[18105,-2728]},{"id":"tourmalet","name":"Col du Tourmalet","region":"France","climate":"alpine","index":1073216,"lat":42.909,"lon":0.146,"roadClass":"secondary","start":[42.909494,0.163495],"end":[42.906131,0.138497],"lengthM":5560,"gain":273,"low":1872,"high":2116,"bend":668,"n":1391,"scale":27.99261,"offset":[-1420.788,-1152.172],"grid":[81,127],"origin":[14264,-550]},{"id":"pour","name":"Col du Pourtalet","region":"France","climate":"alpine","index":1087676,"lat":42.811,"lon":-0.414,"roadClass":"secondary","start":[42.806333,-0.418478],"end":[42.834466,-0.383153],"lengthM":5968,"gain":33,"low":1417,"high":1790,"bend":324,"n":1493,"scale":28.03708,"offset":[-1111.323,-3296.363],"grid":[161,154],"origin":[-3657,5195]},{"id":"blackforest","name":"Black Forest High Road","region":"Germany","climate":"forest","index":1116949,"lat":48.595,"lon":8.202,"roadClass":"primary","start":[48.623118,8.200688],"end":[48.595437,8.194092],"lengthM":3580,"gain":162,"low":892,"high":1007,"bend":140,"n":896,"scale":25.27686,"offset":[-1429.571,-3779.204],"grid":[175,80],"origin":[-966,-31310]},{"id":"rossfeld","name":"Rossfeld Panorama Road","region":"Germany","climate":"alpine","index":1133637,"lat":47.64,"lon":13.089,"roadClass":"tertiary","start":[47.652518,13.067678],"end":[47.642275,13.092224],"lengthM":4380,"gain":438,"low":770,"high":1185,"bend":204,"n":1096,"scale":25.75113,"offset":[-2265.474,-2788.168],"grid":[131,124],"origin":[-15993,-13936]},{"id":"ronda","name":"Ronda Road","region":"Spain","climate":"chaparral","index":1153169,"lat":36.605,"lon":-5.103,"roadClass":"primary","start":[36.621293,-5.069016],"end":[36.63294,-5.092664],"lengthM":5172,"gain":177,"low":1025,"high":1074,"bend":379,"n":1294,"scale":30.6805,"offset":[32.669,-3795.194],"grid":[88,132],"origin":[30370,-18139]},{"id":"tossa","name":"Costa Brava","region":"Spain","climate":"coast","index":1168667,"lat":41.742,"lon":2.973,"roadClass":"secondary","start":[41.739601,2.950643],"end":[41.751884,2.967001],"lengthM":4356,"gain":238,"low":47,"high":125,"bend":848,"n":1090,"scale":28.51676,"offset":[-2566.227,-1766.577],"grid":[100,99],"origin":[-18570,2671]},{"id":"toses","name":"Collada de Toses","region":"Spain","climate":"alpine","index":1181837,"lat":42.335,"lon":1.991,"roadClass":"primary","start":[42.332604,2.013718],"end":[42.347994,1.98418],"lengthM":5960,"gain":209,"low":1728,"high":1801,"bend":434,"n":1491,"scale":28.25188,"offset":[-1715.11,-2098.728],"grid":[114,151],"origin":[18695,2667]},{"id":"pyrenees","name":"Puerto del Cantó","region":"Spain","climate":"alpine","index":1203524,"lat":42.369,"lon":1.202,"roadClass":"primary","start":[42.37469,1.206092],"end":[42.374485,1.181772],"lengthM":4776,"gain":36,"low":1320,"high":1588,"bend":280,"n":1195,"scale":28.23661,"offset":[-2303.507,-1419.78],"grid":[72,135],"origin":[3366,-6335]},{"id":"douro","name":"Douro Valley","region":"Portugal","climate":"forest","index":1216829,"lat":41.155,"lon":-7.613,"roadClass":"primary","start":[41.155173,-7.588918],"end":[41.157097,-7.634872],"lengthM":3984,"gain":57,"low":74,"high":89,"bend":37,"n":997,"scale":28.77594,"offset":[-2504.379,-1151.662],"grid":[66,181],"origin":[20184,-193]},{"id":"estrela","name":"Serra da Estrela","region":"Portugal","climate":"alpine","index":1231766,"lat":40.321,"lon":-7.581,"roadClass":"secondary","start":[40.335985,-7.568683],"end":[40.32451,-7.575537],"lengthM":3568,"gain":247,"low":1273,"high":1486,"bend":416,"n":893,"scale":29.13899,"offset":[-1143.328,-2334.164],"grid":[92,99],"origin":[10454,-16684]},{"id":"applecross","name":"Bealach na Bà","region":"United Kingdom","climate":"alpine","index":1243553,"lat":57.417,"lon":-5.693,"roadClass":"tertiary","start":[57.407411,-5.672649],"end":[57.428373,-5.728347],"lengthM":5164,"gain":296,"low":346,"high":624,"bend":394,"n":1292,"scale":20.58146,"offset":[-2787.464,-1929.071],"grid":[181,228],"origin":[12200,10673]},{"id":"glencoe","name":"Glencoe","region":"United Kingdom","climate":"alpine","index":1288697,"lat":56.664,"lon":-4.975,"roadClass":"trunk","start":[56.66995,-5.017318],"end":[56.663299,-4.93414],"lengthM":5580,"gain":207,"low":106,"high":299,"bend":130,"n":1396,"scale":21.0029,"offset":[-3229.453,-1308.547],"grid":[104,305],"origin":[-25888,-6624]},{"id":"cat","name":"Cat and Fiddle","region":"United Kingdom","climate":"forest","index":1324605,"lat":53.245,"lon":-1.999,"roadClass":"trunk","start":[53.254088,-2.0128],"end":[53.235973,-1.978561],"lengthM":3580,"gain":68,"low":448,"high":514,"bend":193,"n":896,"scale":22.86975,"offset":[-1669.274,-1667.446],"grid":[147,163],"origin":[-9192,-10118]},{"id":"snake","name":"Snake Pass","region":"United Kingdom","climate":"forest","index":1351254,"lat":53.424,"lon":-1.829,"roadClass":"primary","start":[53.43234,-1.856414],"end":[53.405129,-1.82068],"lengthM":4380,"gain":18,"low":296,"high":453,"bend":143,"n":1096,"scale":22.77397,"offset":[-2485.811,-1634.979],"grid":[194,163],"origin":[-18185,-9285]},{"id":"blackmountain","name":"Black Mountain Pass","region":"United Kingdom","climate":"forest","index":1386164,"lat":51.85,"lon":-3.86,"roadClass":"primary","start":[51.831852,-3.861963],"end":[51.857648,-3.845487],"lengthM":3580,"gain":155,"low":341,"high":496,"bend":260,"n":896,"scale":23.60843,"offset":[-883.784,-1521.52],"grid":[179,119],"origin":[-1350,20198]},{"id":"snaefell","name":"Snaefell Mountain Road","region":"Isle of Man","climate":"coast","index":1410153,"lat":54.255,"lon":-4.453,"roadClass":"trunk","start":[54.272058,-4.445355],"end":[54.238479,-4.472948],"lengthM":4380,"gain":67,"low":405,"high":430,"bend":96,"n":1096,"scale":22.32645,"offset":[-1946.809,-2556.01],"grid":[227,139],"origin":[4972,-18993]},{"id":"troll","name":"Trollstigen","region":"Norway","climate":"alpine","index":1444994,"lat":62.459,"lon":7.669,"roadClass":"primary","start":[62.4592,7.677598],"end":[62.443453,7.660659],"lengthM":5556,"gain":412,"low":353,"high":762,"bend":473,"n":1390,"scale":17.6716,"offset":[-1167.766,-1036.76],"grid":[195,134],"origin":[4425,-223]},{"id":"geiranger","name":"Eagle Road","region":"Norway","climate":"alpine","index":1475294,"lat":62.121,"lon":7.168,"roadClass":"primary","start":[62.118651,7.182812],"end":[62.133083,7.182109],"lengthM":5160,"gain":471,"low":141,"high":611,"bend":471,"n":1291,"scale":17.8712,"offset":[-693.639,-1999.887],"grid":[165,125],"origin":[7710,2615]},{"id":"trans","name":"Transfăgărășan","region":"Romania","climate":"alpine","index":1499792,"lat":45.613,"lon":24.614,"roadClass":"primary","start":[45.609302,24.614461],"end":[45.62088,24.613058],"lengthM":3560,"gain":28,"low":1613,"high":1840,"bend":778,"n":891,"scale":26.7339,"offset":[-908.185,-1545.749],"grid":[99,67],"origin":[359,4117]},{"id":"transalp","name":"Transalpina","region":"Romania","climate":"alpine","index":1509098,"lat":45.346,"lon":23.672,"roadClass":"primary","start":[45.358118,23.663995],"end":[45.336898,23.673712],"lengthM":5536,"gain":230,"low":1936,"high":2128,"bend":711,"n":1385,"scale":26.86088,"offset":[-2342.2,-2067.458],"grid":[141,118],"origin":[-6263,-13491]},{"id":"adriatic","name":"Adriatic Highway","region":"Croatia","climate":"coast","index":1529891,"lat":44.578,"lon":15.015,"roadClass":"primary","start":[44.590689,14.997614],"end":[44.562867,15.023869],"lengthM":3980,"gain":15,"low":28,"high":212,"bend":200,"n":996,"scale":27.22288,"offset":[-2037.832,-2054.95],"grid":[162,126],"origin":[-13786,-14127]},{"id":"vrsic","name":"Vršič Pass","region":"Slovenia","climate":"alpine","index":1553291,"lat":46.435,"lon":13.744,"roadClass":"secondary","start":[46.440171,13.760024],"end":[46.412585,13.745585],"lengthM":6324,"gain":354,"low":1305,"high":1620,"bend":834,"n":1582,"scale":26.33932,"offset":[-890.309,-1358.44],"grid":[173,106],"origin":[12294,-5756]},{"id":"kotor","name":"Kotor Serpentine","region":"Montenegro","climate":"coast","index":1576375,"lat":42.4,"lon":18.786,"roadClass":"secondary","start":[42.421936,18.799021],"end":[42.403197,18.780979],"lengthM":6344,"gain":192,"low":697,"high":923,"bend":654,"n":1587,"scale":28.22267,"offset":[-1091.961,-3077.33],"grid":[137,101],"origin":[10704,-24423]},{"id":"tizi","name":"Tizi n’Tichka","region":"Morocco","climate":"desert","index":1594973,"lat":31.286,"lon":-7.384,"roadClass":"primary","start":[31.297353,-7.372961],"end":[31.27798,-7.376581],"lengthM":3576,"gain":141,"low":2103,"high":2211,"bend":293,"n":895,"scale":32.661,"offset":[-687.225,-1930.652],"grid":[107,74],"origin":[10502,-12639]},{"id":"chapman","name":"Chapman’s Peak Drive","region":"South Africa","climate":"coast","index":1605576,"lat":-34.078,"lon":18.361,"roadClass":"primary","start":[-34.067599,18.369946],"end":[-34.088443,18.355669],"lengthM":3576,"gain":151,"low":105,"high":173,"bend":506,"n":895,"scale":31.65546,"offset":[-1196.219,-1823.331],"grid":[116,86],"origin":[8248,-11578]},{"id":"frans","name":"Franschhoek Pass","region":"South Africa","climate":"chaparral","index":1618237,"lat":-33.915,"lon":19.166,"roadClass":"primary","start":[-33.93553,19.163443],"end":[-33.908583,19.157503],"lengthM":4376,"gain":252,"low":474,"high":723,"bend":332,"n":1095,"scale":31.71625,"offset":[-1538.909,-1393.742],"grid":[138,67],"origin":[-2362,22856]},{"id":"longtom","name":"Long Tom Pass","region":"South Africa","climate":"forest","index":1630768,"lat":-25.145,"lon":30.616,"roadClass":"primary","start":[-25.152314,30.624777],"end":[-25.141521,30.602609],"lengthM":3584,"gain":169,"low":2016,"high":2148,"bend":129,"n":897,"scale":34.59675,"offset":[-2008.804,-1542.469],"grid":[88,104],"origin":[8845,8143]},{"id":"hafeet","name":"Jebel Hafeet","region":"United Arab Emirates","climate":"desert","index":1642611,"lat":24.067,"lon":55.778,"roadClass":"tertiary","start":[24.058649,55.777189],"end":[24.087444,55.762926],"lengthM":5568,"gain":64,"low":685,"high":1033,"bend":443,"n":1393,"scale":34.89615,"offset":[-2257.793,-2965.996],"grid":[132,84],"origin":[-824,9296]},{"id":"jais","name":"Jebel Jais","region":"United Arab Emirates","climate":"desert","index":1657878,"lat":25.928,"lon":56.127,"roadClass":"tertiary","start":[25.937437,56.130724],"end":[25.920959,56.132507],"lengthM":6368,"gain":29,"low":873,"high":1231,"bend":421,"n":1593,"scale":34.3716,"offset":[-592.447,-1712.333],"grid":[103,57],"origin":[3729,-10506]},{"id":"hakone","name":"Hakone Turnpike","region":"Japan","climate":"forest","index":1668528,"lat":35.2,"lon":139.075,"roadClass":"tertiary","start":[35.213436,139.097837],"end":[35.186088,139.051534],"lengthM":5980,"gain":366,"low":705,"high":1000,"bend":158,"n":1496,"scale":31.23006,"offset":[-2804.39,-2159.711],"grid":[141,178],"origin":[20773,-14958]},{"id":"venus","name":"Venus Line","region":"Japan","climate":"alpine","index":1698114,"lat":36.109,"lon":138.18,"roadClass":"secondary","start":[36.115066,138.163717],"end":[36.096054,138.172508],"lengthM":3980,"gain":106,"low":1617,"high":1702,"bend":171,"n":996,"scale":30.87664,"offset":[-2128.059,-1315.997],"grid":[111,84],"origin":[-14644,-6753]},{"id":"bandai","name":"Bandai Azuma Skyline","region":"Japan","climate":"autumn","index":1710426,"lat":37.72,"lon":140.246,"roadClass":"primary","start":[37.694692,140.247109],"end":[37.732795,140.265565],"lengthM":6360,"gain":107,"low":1448,"high":1620,"bend":343,"n":1591,"scale":30.23123,"offset":[-561.771,-2095.304],"grid":[185,99],"origin":[976,28168]},{"id":"aso","name":"Milk Road","region":"Japan","climate":"alpine","index":1733514,"lat":32.995,"lon":131.0,"roadClass":"primary","start":[33.003769,131.00121],"end":[33.010573,131.039645],"lengthM":4780,"gain":53,"low":872,"high":934,"bend":126,"n":1196,"scale":32.05456,"offset":[-565.941,-2434.686],"grid":[91,155],"origin":[1129,-9762]},{"id":"hai","name":"Hải Vân Pass","region":"Vietnam","climate":"tropical","index":1751207,"lat":16.205,"lon":108.134,"roadClass":"primary","start":[16.196838,108.119659],"end":[16.185609,108.131584],"lengthM":4368,"gain":191,"low":336,"high":483,"bend":466,"n":1093,"scale":36.70007,"offset":[-2187.445,262.556],"grid":[73,87],"origin":[-15330,9086]},{"id":"oxley","name":"Oxley Highway","region":"Australia","climate":"forest","index":1760837,"lat":-31.458,"lon":152.167,"roadClass":"primary","start":[-31.414227,152.165595],"end":[-31.428463,152.192849],"lengthM":3972,"gain":128,"low":772,"high":846,"bend":316,"n":994,"scale":32.60127,"offset":[-782.81,-5791.854],"grid":[98,120],"origin":[-1334,-48717]},{"id":"gillies","name":"Gillies Range","region":"Australia","climate":"tropical","index":1775579,"lat":-17.213,"lon":145.718,"roadClass":"primary","start":[-17.219456,145.689993],"end":[-17.198458,145.698929],"lengthM":3960,"gain":33,"low":583,"high":787,"bend":587,"n":991,"scale":36.50675,"offset":[-3648.401,-2286.956],"grid":[104,63],"origin":[-29781,7187]},{"id":"ocean","name":"Great Ocean Road","region":"Australia","climate":"coast","index":1785104,"lat":-38.59,"lon":143.915,"roadClass":"primary","start":[-38.572117,143.963369],"end":[-38.600942,143.920812],"lengthM":5968,"gain":106,"low":2,"high":64,"bend":370,"n":1493,"scale":29.87271,"offset":[-308.273,-2639.24],"grid":[152,174],"origin":[42086,-19905]},{"id":"glorious","name":"Mount Glorious Road","region":"Australia","climate":"forest","index":1816031,"lat":-27.331,"lon":152.762,"roadClass":"secondary","start":[-27.332893,152.761666],"end":[-27.351014,152.769699],"lengthM":3448,"gain":40,"low":539,"high":683,"bend":234,"n":863,"scale":33.95214,"offset":[-681.581,-434.959],"grid":[98,70],"origin":[-330,2107]},{"id":"crown","name":"Crown Range Road","region":"New Zealand","climate":"alpine","index":1825480,"lat":-44.989,"lon":168.941,"roadClass":"secondary","start":[-44.995584,168.920637],"end":[-44.974017,168.950662],"lengthM":3980,"gain":156,"low":863,"high":1079,"bend":262,"n":996,"scale":27.02976,"offset":[-2238.816,-2328.692],"grid":[139,136],"origin":[-16032,7330]},{"id":"takaka","name":"Tākaka Hill","region":"New Zealand","climate":"forest","index":1847372,"lat":-41.026,"lon":172.907,"roadClass":"primary","start":[-41.020838,172.883852],"end":[-41.029454,172.929681],"lengthM":5560,"gain":55,"low":462,"high":677,"bend":561,"n":1391,"scale":28.8325,"offset":[-2613.38,-1482.937],"grid":[89,182],"origin":[-19440,-5746]}]`),ti=`C14H10Si2O4`,ni=`C50H80S`,ri=`Ca10P6O26H2`,ii=`C5H9NO2`,ai=e=>i(e).frictionMu,oi=Object.fromEntries([ti,`SiO2`,`H2O`].map(e=>[e,Math.sqrt(ai(e)*ai(ni))]));async function si(e){let{deriveCompoundBundleWebGpu:t}=await _t(async()=>{let{deriveCompoundBundleWebGpu:e}=await import(`./recursiveCompoundPipeline-Dn03x7le.js`).then(e=>e.t);return{deriveCompoundBundleWebGpu:e}},__vite__mapDeps([0,1,2]),import.meta.url),n=new Map;for(let r of[ni,ti,ri,ii]){let{bundle:i}=await t(e,r,{runLiveMd:!0,mdCellsPerSide:2,mdSteps:12,temperatureK:293}),a=i.mechanical,o=i.thermodynamic,s={rhoSolid:a.densityKgPerM3,bulkModulusPa:a.bulkModulusPa,shearModulusPa:a.shearModulusPa,meltTempK:o.meltingPointK,boilTempK:o.boilingPointK,cpJKgK:o.heatCapacityCpJPerKgK,thermalCondWMK:o.thermalConductivityWPerMK,latentHeatFusionJKg:o.latentHeatFusionJPerKg,latentHeatVapJKg:o.latentHeatVaporizationJPerKg};if(!Object.values(s).every(Number.isFinite)||s.rhoSolid<=0||s.shearModulusPa<=0)throw Error(`Invalid ULG mechanical closure for `+r);n.set(r,{...s,mdEnergyEv:o.mdEnergyEv,closureHash:i.closureHash})}return n}function ci(e,t=293){return mt({bulkModulusPa:e.kVol,shearModulusPa:e.gShear,temperatureK:t,meltTemperatureK:e.tMelt})}function li(e,t=.0055,n=.018){let r=(ci(e.getMaterialInfo(ni)).friction+ci(e.getMaterialInfo(ti)).friction)/2,i=t/n;return(r+i)/(1-r*i)}function ui(e,t){return(N(`SiO2`).frictionMu+ci(e.getMaterialInfo(ni)).friction)*t/2}function di(e,t){return t===`Ca10P6O26H2`&&(t=ii),t===`C50H80S`||t===`C14H10Si2O4`||t===`C5H9NO2`?ci(e.getMaterialInfo(t)).friction:N(t).frictionMu}function fi(e,t,n,r){let i=w(t.map(t=>{if(t===`SiO2`&&r)return{...N(t),frictionMu:2*r-ci(e.getMaterialInfo(ni)).friction};if(![`C50H80S`,`C14H10Si2O4`,`C5H9NO2`,`Ca10P6O26H2`].includes(t))return t;let i=N(t),a=e.getMaterialInfo(t),{rho0:o,kVol:s,gShear:c,tMelt:l,cp:u,kTh:d}=a,f=t===`Ca10P6O26H2`?e.getMaterialInfo(ii):a,p=ci(f),m=9*f.kVol*f.gShear/(3*f.kVol+f.gShear),h=Math.max(.42,Math.min(2.35,(m/35e9)**.26));return{...i,rhoSolid:o,bulkModulusPa:s,shearModulusPa:c,meltTempK:l,cpJKgK:u,thermalCondWMK:d,youngsEffNorm:h,frictionMu:t===`C14H10Si2O4`&&n?2*n-ci(e.getMaterialInfo(ni)).friction:p.friction,restitution:p.restitution}}));return t.forEach((e,t)=>i.indexByKey.set(e,t)),i}var pi=new Map(ei.map(e=>[e.id,e])),mi=new Map([...pi,...or]),hi=e=>or.has(e)?!!br:!!vi,gi=new URL(new URL(`roads-CZb_0jg_.bin`,import.meta.url).href,``+import.meta.url),_i=new URL(new URL(`index-m1pY4tWW.json`,import.meta.url).href,``+import.meta.url),vi,yi,bi=e=>or.has(e)?`alaska`:pi.has(e)?`world`:null,xi=e=>or.has(e)?br:vi;function Si(e){let t=ei.at(-1),n=t.index+t.n*3+t.grid[0]*t.grid[1];if(e.byteLength!==n*2)throw Error(`Incomplete course data`);let r=ArrayBuffer.isView(e)?new Int16Array(e.buffer,e.byteOffset,n):new Int16Array(e);for(let e of ei){let t=e.low*10;for(let n=0;n<e.n;n++){let i=e.index+n*3,a=r[i],o=r[i+1],s=a*a+o*o;if(t+=r[i+2],(n===0?s!==0:s<1156||s>2116)||t<e.low*10-6||t>e.high*10+6)throw Error(`Invalid road data for `+e.name)}}globalThis.crossOriginIsolated&&typeof SharedArrayBuffer<`u`&&!(r.buffer instanceof SharedArrayBuffer)?(vi=new Int16Array(new SharedArrayBuffer(r.byteLength))).set(r):vi=r}async function Ci(e){if(or.has(e))return function(){if(!br)return xr??=fetch(ir,{signal:AbortSignal.timeout(45e3)}).then(e=>{if(!e.ok)throw Error(`Could not load Alaska (`+e.status+`)`);return e.arrayBuffer()}).then(Cr).finally(()=>{xr=null})}();vi||await(yi||=fetch(gi,{signal:AbortSignal.timeout(15e3)}).then(e=>{if(!e.ok)throw Error(`Could not load roads (`+e.status+`)`);return e.arrayBuffer()}).then(Si).finally(()=>{yi=null}))}var wi={boreal:[6517850,8419697,0xb6c8d0,`pine`],alpine:[8821091,9143931,0xbfd7ed,`redwood`],autumn:[8945745,8546131,0xf3dfbd,`maple`],forest:[6193227,7763046,0xabc6c5,`redwood`],tropical:[4819e3,7894360,0xb6e4ea,`palm`],desert:[0xc48e58,0xac6746,0xf6cb9e,`cactus`],chaparral:[0xb3a269,9598554,0xeedabe,`pine`],coast:[8558425,8814449,0xaddef0,`pine`]},Ti=(e,t,n)=>Math.min(n,Math.max(t,e)),Ei=(e,t,n)=>e+(t-e)*n,ea=(e,t)=>e*1048576+t,ta={tertiary:11,secondary:12,primary:13,trunk:13.5,motorway:13.5},na=e=>ta[e.roadClass];function ra(e){if(or.has(e.id))return wr(e);let t=[],n=0,r=0,i=e.low*10;for(let a=0;a<e.n;a++){let o=e.index+a*3;n+=vi[o],r+=vi[o+1],i+=vi[o+2],t.push({s:a*4,x:n/10,z:r/10,y:i/10})}return t}var ia=13.5,aa=ia*.5,oa=2.8,sa=9.55,ca=Object.freeze([`pacific`,`sierra`,`redwood`]);function la(e,t,n){let r=n?-1:1;return r*(e.world?e.world.halfWidthAt(t,r)/2:3.4)}var ua=Object.freeze({pacific:Object.freeze({id:`pacific`,name:`Pacific Coast Highway`,lengthM:4500,prizeCash:600,skyTop:1920728,skyHorizon:0xfdba74,fogHex:0xe8cca6,groundHex:9141851,cliffHex:8154973,hasOcean:!0,baseElevationM:16,treeKind:`palm`,sunHex:0xfff0d4,curveAmp1:.0082,curveAmp2:.0046,hillAmp1:8.5,hillAmp2:4.8,seed:101}),sierra:Object.freeze({id:`sierra`,name:`Sierra Nevada Pass`,lengthM:4500,prizeCash:900,skyTop:988970,skyHorizon:0xf97316,fogHex:0xd6a67d,groundHex:0xa45b38,cliffHex:8665892,hasOcean:!1,treeKind:`cactus`,sunHex:0xffd19b,curveAmp1:.0108,curveAmp2:.0062,hillAmp1:11.2,hillAmp2:6,seed:207}),redwood:Object.freeze({id:`redwood`,name:`Redwood Highway`,lengthM:4500,prizeCash:1200,skyTop:413243,skyHorizon:0x99d5c9,fogHex:7642256,groundHex:3886379,cliffHex:4932152,hasOcean:!1,treeKind:`redwood`,sunHex:0xe6f7da,curveAmp1:.0096,curveAmp2:.0055,hillAmp1:9.8,hillAmp2:5.4,seed:319})});function da(e,t){let n=Math.sin(e*127.1+t*311.7)*43758.5453123;return n-Math.floor(n)}function fa(e=`pacific`,{wet:t=!1}={}){if(mi.has(e))return function(e){if(!hi(e))throw Error(`Call loadAtlas before selecting a world road`);let t=mi.get(e),n=function(e){let t=ra(e),n=0;for(let e=0;e<t.length;e++){let r=t[Math.max(e-1,0)],i=t[Math.min(e+1,t.length-1)],a=Math.atan2(i.x-r.x,r.z-i.z);n+=Math.atan2(Math.sin(a-n),Math.cos(a-n));let o=(i.y-r.y)/(i.s-r.s);Object.assign(t[e],{yaw:n,slope:o,pitch:Math.atan(o),rightX:Math.cos(n),rightZ:Math.sin(n)})}for(let e=0;e<t.length;e++){let n=t[Math.max(e-1,0)],r=t[Math.min(e+1,t.length-1)];t[e].curvature=(r.yaw-n.yaw)/(r.s-n.s)}return t}(t),[r,i,a,o]=wi[t.climate],s=na(t)/2,c=function(e,t,n){let r=new Map,i=new Map,a=or.has(t.id)?Tr:function(e){let[t,n]=e.grid,r=vi.subarray(e.index+e.n*3,e.index+e.n*3+t*n),i=e.offset[0]-e.origin[0]/10,a=e.offset[1]-e.origin[1]/10;return(o,s)=>{let c=Ti((o-i)/e.scale,0,n-1.001),l=Ti((s-a)/e.scale,0,t-1.001),u=Math.floor(c),d=Math.floor(l),f=u+d*n;return Ei(Ei(r[f],r[f+1],c-u),Ei(r[f+n],r[f+n+1],c-u),l-d)}}(t),o=e.length-1;for(let t=0;t<o;t++){let n=e[t],i=e[t+1];n.dx=i.x-n.x,n.dz=i.z-n.z,n.invLength2=1/(n.dx*n.dx+n.dz*n.dz);for(let e=Math.floor(n.x/32)-1;e<=Math.floor(n.x/32)+1;e++)for(let i=Math.floor(n.z/32)-1;i<=Math.floor(n.z/32)+1;i++){let n=ea(e,i);r.has(n)||r.set(n,[]),r.get(n).push(t)}}let s=function(e){function t(n,r){let i={lo:n,hi:r,x0:1/0,x1:-1/0,z0:1/0,z1:-1/0};if(r-n<=24)for(let t=n;t<=r;t++){let{x:n,z:r}=e[t];i.x0=Math.min(i.x0,n),i.x1=Math.max(i.x1,n),i.z0=Math.min(i.z0,r),i.z1=Math.max(i.z1,r)}else{let e=n+r>>1,a=i.a=t(n,e),o=i.b=t(e,r);i.x0=Math.min(a.x0,o.x0),i.x1=Math.max(a.x1,o.x1),i.z0=Math.min(a.z0,o.z0),i.z1=Math.max(a.z1,o.z1)}return i}let n=t(0,e.length-1);function r(e,t,n){let r=Math.max(e.x0-t,0,t-e.x1),i=Math.max(e.z0-n,0,n-e.z1);return r*r+i*i}function i(t,n,a,o){if(t.a){let e=r(t.a,n,a),s=r(t.b,n,a);Math.min(e,s)<=o.distance&&i(e<=s?t.a:t.b,n,a,o),Math.max(e,s)<=o.distance&&i(e<=s?t.b:t.a,n,a,o)}else for(let r=t.lo;r<t.hi;r++){let t=e[r],i=n-t.x,s=a-t.z,c=Math.min(1,Math.max(0,(i*t.dx+s*t.dz)*t.invLength2)),l=i-t.dx*c,u=s-t.dz*c,d=l*l+u*u;(d<o.distance||d===o.distance&&r<o.index)&&(o.distance=d,o.index=r)}}return function(e,t){let r={distance:1/0,index:0};return i(n,e,t,r),r.index}}(e),c=function(e,t,n){let r=new Float32Array(e.length).fill(n),i=r.slice(),a=2/Math.SQRT2,o=(2*(n+a))**2;for(let n=0;n<e.length;n++){let s=e[n],c=e[n+1];if(c&&s.yaw!==c.yaw){let e=c.yaw>s.yaw?i:r,t=4/(2*Math.sin(Math.abs(c.yaw-s.yaw)/2))*.7;e[n]=Math.min(e[n],t),e[n+1]=Math.min(e[n+1],t)}let l=t.get(ea(Math.floor(s.x/32),Math.floor(s.z/32)));for(let t of l){if(t>=n-5&&t<n+5)continue;let c=e[t],l=s.x-c.x,u=s.z-c.z,d=Ti((l*c.dx+u*c.dz)*c.invLength2,0,1),f=c.dx*d-l,p=c.dz*d-u,m=f*f+p*p;if(m>=o)continue;let h=f*s.rightX+p*s.rightZ>0?i:r;h[n]=Math.min(h[n],Math.sqrt(m)/2-a)}}for(let e of[r,i]){let t=4/12;for(let r=0;r<e.length;r++)e[r]=Math.max(2.6,Math.min(e[r],r?e[r-1]+t:n));for(let n=e.length-2;n>=0;n--)e[n]=Math.min(e[n],e[n+1]+t)}return(e,t)=>{let n=t<0?r:i,a=Ti(e/4,0,n.length-1),o=Math.min(Math.floor(a),n.length-2);return Ei(n[o],n[o+1],a-o)}}(e,r,n),l=(n+17)**2;function u(t){let n=Ti(Math.floor(t/4),0,o-1),r=e[n],i=e[n+1],a=(t-r.s)/4,s=Ti(a,0,1),c=Ei(r.yaw,i.yaw,s),l=Math.cos(c),u=Math.sin(c),d=4*(a-s);return{s:t,x:r.x+r.dx*s+u*d,z:r.z+r.dz*s-l*d,yaw:c,rightX:l,rightZ:u,fwdX:u,fwdZ:-l,curvature:d?0:Ei(r.curvature,i.curvature,s)}}function d(e,t,n){return(t-e.x)*e.rightZ-(n-e.z)*e.rightX}function f(t,n,i=!1){let a=r.get(ea(Math.floor(t/32),Math.floor(n/32)));if(!a&&i)return null;let c=1/0,u=0,f=0,p=1,m=a?.length??0;for(let r=0;r<=m&&!(r===m&&(i||c<=729));r++){let i=r<m?a[r]:s(t,n),o=e[i],l=t-o.x,d=n-o.z,h=Ti((l*o.dx+d*o.dz)*o.invLength2,0,1),g=l-h*o.dx,_=d-h*o.dz,v=g*g+_*_;v<c&&(c=v,u=i,f=h,p=d*o.dx-l*o.dz>=0?1:-1)}if(i&&c>l)return null;if(c<=l){let r=u;r>0&&d(e[r],t,n)<0?r--:r<o-1&&d(e[r+1],t,n)>0&&r++;let i=e[r],a=e[r+1],s=d(i,t,n),l=d(a,t,n);if(s>=0&&l<=0&&s>l){let e=s/(s-l),a=t-i.x-i.dx*e,o=n-i.z-i.dz*e;u=r,f=e,c=a*a+o*o,p=o*i.dx-a*i.dz>=0?1:-1}}let h=e[u],g=e[u+1];return{s:(u+f)*4,lateral:p*Math.sqrt(c),roadY:Ei(h.y,g.y,f)}}function p(e,t){if(Math.min(e.edge,t.edge)>2)return!1;let n=e.x===t.x||e.z===t.z?2:2*Math.SQRT2;return e.edge<=0!=t.edge<=0&&Math.abs(e.y-t.y)>.2*n||Math.abs(e.s-t.s)>1.4*n}function m(e,t){let n=h(e,t);if(n.size)return n.size;let r=h(e+2,t),i=h(e,t+2),a=h(e+2,t+2);return n.size=p(n,r)||p(n,i)||p(r,a)||p(i,a)||p(r,i)?.5:2}function h(e,t){let r=ea(e,t),o=i.get(r);if(o)return o;if(e%2==0!=(t%2==0)){let n=Math.floor(e/2)*2,a=Math.floor(t/2)*2,s=h(n,a),c=h(e===n?e:n+2,t===a?t:a+2);if(!p(s,c)){let l=(e-n+t-a)/2;return o={x:e,z:t,y:Ei(s.y,c.y,l),s:Ei(s.s,c.s,l),lateral:Ei(s.lateral,c.lateral,l),dist:Ei(s.dist,c.dist,l),edge:Ei(s.edge,c.edge,l)},i.set(r,o),o}}let s=f(e,t,!0),l=s?.lateral??100,u=Math.abs(l),d=u-(s?c(s.s,l):n),m=Ti(d/17,0,1),g=a(e,t);return o={x:e,y:m===1?g:Ei(s.roadY,g,m*m*(3-2*m)),z:t,dist:u,edge:d,lateral:l,s:s?.s??0},i.size>=38e4&&i.clear(),i.set(r,o),o}function g(e,t){let n=m(Math.floor(e/2)*2,Math.floor(t/2)*2),r=Math.floor(e/n)*n,i=Math.floor(t/n)*n,a=(e-r)/n,o=(t-i)/n,s=h(r+n,i),c=h(r,i+n);if(a+o<=1){let e=h(r,i);return{y:e.y+a*(s.y-e.y)+o*(c.y-e.y),dx:(s.y-e.y)/n,dz:(c.y-e.y)/n,edge:e.edge+a*(s.edge-e.edge)+o*(c.edge-e.edge),dist:e.dist+a*(s.dist-e.dist)+o*(c.dist-e.dist)}}let l=h(r+n,i+n);return{y:l.y+(a-1)*(l.y-c.y)+(o-1)*(l.y-s.y),dx:(l.y-c.y)/n,dz:(l.y-s.y)/n,edge:l.edge+(a-1)*(l.edge-c.edge)+(o-1)*(l.edge-s.edge),dist:l.dist+(a-1)*(l.dist-c.dist)+(o-1)*(l.dist-s.dist)}}function _(e,t,n){let r=g(e,t),i=r.dx*n.fwdX+r.dz*n.fwdZ,a=r.dx*n.rightX+r.dz*n.rightZ,o=r.edge<=0?ti:`SiO2`;return{x:e,z:t,y:r.y,slope:i,grade:i,cross:a,pitch:Math.atan(i),hasPuddle:!1,surfaceMatKey:o,frictionCoeff:oi[o]}}function v(t){let n=new Float32Array(e.length),r=1600;for(let i=0;i<=o;i++){let a=t?i:o-i;r=Math.min(3.2/Math.max(.001,Math.abs(e[a].curvature)),r+26.4),n[a]=Math.sqrt(r)}return n}let y=v(!1),b=v(!0);return{frame:u,vertex:h,cellSize:m,ground:g,project:f,locate:function(e,t){let n=f(e,t),r=u(n.s),i=r.x,a=r.z;return Object.assign(r,_(e,t,r),{lateral:n.lateral,centerX:i,centerZ:a})},sample:function(e,t){let n=u(e),r=n.x,i=n.z,a=r+n.rightX*t,o=i+n.rightZ*t;return Object.assign(n,_(a,o,n),{lateral:t,centerX:r,centerZ:i})},patch:_,height:a,advisory:function(e,t=1){return(t<0?b:y)[Ti(Math.round(e/4),0,o)]},halfWidthAt:c}}(n,t,s);return{...t,samples:n,halfWidth:s,world:c,seed:Math.round(t.lat*137+t.lon*11),groundHex:r,cliffHex:i,fogHex:a,treeKind:o,skyHorizon:a,skyTop:4288170,sunHex:0xfff2df,hasOcean:!1,baseElevationM:n[0].y,props:[],puddles:[],prizeCash:Math.round((t.lengthM/8+t.bend/4)/10)*10}}(e);let n=ua[e]||ua.pacific,r=Math.floor(n.lengthM/4)+1,i=Array(r),a=0,o=0;for(let e=0;e<r;e+=1){let t=e*4,r=Math.min(1,t/240,(n.lengthM-t)/240),s=r*r*(3-2*r),c=Math.max(0,Math.min(1,(t-(n.id===`sierra`?395:155))/260,(n.lengthM-t)/260)),l=-c*c*(3-2*c)*.65*(Math.cos(.47*t*.012+n.seed*.1)*n.curveAmp1/.012+Math.cos(.47*t*.025+n.seed*.37)*n.curveAmp2/.025),u=(n.baseElevationM||0)+s*(Math.sin(t*.0085+n.seed*.2)*n.hillAmp1+Math.sin(t*.0235+n.seed*.45)*n.hillAmp2);if(e>0){let t=(i[e-1].yaw+l)/2;a+=Math.sin(t)*4,o-=Math.cos(t)*4}i[e]={s:t,x:a,y:u,z:o,yaw:l}}for(let e=0;e<r;e+=1){let t=i[Math.max(0,e-1)],n=i[Math.min(r-1,e+1)],a=i[e];a.curvature=(n.yaw-t.yaw)/(n.s-t.s),a.slope=(n.y-t.y)/(n.s-t.s),a.pitch=Math.atan(a.slope)}let s=[];for(let e=210;t&&e<n.lengthM-160;e+=260){let t=da(e,n.seed);t<.72&&s.push({sStart:e,sEnd:e+22+t*18,laneOffset:(da(e+9,n.seed)-.5)*7.2,halfWidth:2.3+da(e+17,n.seed)*1.1})}let c=[],l=1;for(let e=48;e<n.lengthM-40;e+=22){let t=i[Math.min(r-1,Math.floor(e/4))],a=da(e,n.seed+5),o=a<.5?-1:1;n.hasOcean&&o===-1||Math.abs(t.curvature)>.00175?c.push({id:l++,kind:`barrier`,matKey:`Ca3SiO5`,s:e,lateral:o*7.9,broken:!1}):a>.36&&c.push({id:l++,kind:`fence`,matKey:`C10H14O5`,s:e,lateral:o*8.25,broken:!1}),Math.abs(t.curvature)>.00225&&(e%44==4||e%44==26)&&c.push({id:l++,kind:`sign`,matKey:`Fe`,s:e,lateral:(t.curvature>0?-1:1)*8.95,broken:!1})}return{...n,samples:i,puddles:s,props:c}}var pa=e=>Math.max(-96,Math.min(96,e));function ma(e,t,n,r){let i=pa(t);return(n-(i===t?0:r*e.rightZ/e.rightX))/(1-e.curvature*i)}function ha(e,t,n){return Math.abs(t)>96?n/e.rightX:n}var ga=e=>Math.max(0,Math.min(1,e));function _a(e,t,n,r){let i=Math.abs(n);if(e.hasOcean&&n<0){let e=ga((i-13)/30);return(-3.5-r)*e*e*(3-2*e)}let a=ga((i-sa)/8),o=ga((i-16)/60),s=Math.sin(.032*t+.026*n)+Math.sin(.039*n-.022*t+e.seed),c=Math.sin(t*.23+n*.15)*Math.cos(.33*n-t*.15),l=da(t*17+n,e.seed)-.5;return a*(c*.24+l*.18)+o*(3.6+2.25*s)}function va(e,t,n,r,i){let a=Math.sign(n),o=Math.floor(Math.abs(n)/4)*4,s=Math.max(sa,o)*a,c=(o+4)*a,l=Math.floor(t/4)*4,u=(n-s)/(c-s),d=(t-l)/4,f=_a(e,l,s,r-i*d*4),p=_a(e,l,c,r-i*d*4),m=_a(e,l+4,s,r+i*(1-d)*4),h=_a(e,l+4,c,r+i*(1-d)*4),g=a>0?u+d<=1:u<=d,_=a>0?g?p-f:h-m:g?h-m:p-f,v=g?m-f:h-p;return{offset:g?f+u*_+d*v:h+(u-1)*_+(d-1)*v,side:_/(c-s),grade:v/4}}function $(e,t,n=0){let r=Number(t)||0;if(e.world)return e.world.sample(r,n);let i=Math.max(0,Math.min(e.lengthM,r)),a=i/4,o=Math.min(e.samples.length-2,Math.floor(a)),s=o+1,c=Math.max(0,Math.min(1,a-o)),l=e.samples[o],u=e.samples[s],d=l.x+(u.x-l.x)*c,f=(u.y-l.y)/4,p=3*f-2*l.slope-u.slope,m=l.slope+u.slope-2*f,h=Math.abs(n),g=ga((h-aa)/oa),_=1-g*g*(3-2*g),v=4*c*(l.slope-f+c*(p+c*m)),y=l.y+(u.y-l.y)*c+v*_,b=r===i?f+_*(l.slope-f+c*(2*p+3*c*m)):0,x=-6*g*(1-g)*Math.sign(n)*v/oa,S=l.z+(u.z-l.z)*c-(r-i),C=l.yaw+(u.yaw-l.yaw)*c,w=l.curvature+(u.curvature-l.curvature)*c,T=ti,E=!1;if(h>6.75)T=`SiO2`;else for(let t=0;t<e.puddles.length;t+=1){let i=e.puddles[t];if(r>=i.sStart&&r<=i.sEnd&&Math.abs(n-i.laneOffset)<=i.halfWidth){T=`H2O`,E=!0;break}}let D=Math.cos(C),O=Math.sin(C),k=pa(n),A=h>9.55?va(e,r,n,y,b):null,j=(b+(A?.grade||0))/(1-k*w),M=k===n?A?.side||x:((A?.side||0)-j*O)/D;return{s:r,x:d+D*k+(n-k),centerX:d,y:y+(A?.offset||0),z:S+O*k,centerZ:S,yaw:C,pitch:Math.atan(j),curvature:w,grade:j,cross:M,slope:j,rightX:D,rightZ:O,fwdX:Math.sin(C),fwdZ:-Math.cos(C),surfaceMatKey:T,frictionCoeff:oi[T],hasPuddle:E}}function ya(e,t){let n=t.bike;return e.world&&n.lastS===t.s&&n.lastLateral===t.lateral&&!t.crash?e.world.locate(n.worldX,n.worldZ):$(e,t.s,t.lateral)}var ba={fence:[...[-1.58,1.58].map(e=>({size:[.2,1.28,.2],center:[0,.64,e],cells:[2,13,2],grain:[0,1,0],fixed:!0})),...[.48,1.04].map(e=>({size:[.17,.19,3.6],center:[0,e,0],cells:[2,2,36],grain:[0,0,1]}))],barrier:[{size:[.75,.32,4.2],center:[0,.16,0],cells:[4,2,21]},{size:[.41,.72,4.2],center:[0,.68,0],cells:[2,4,21]}],sign:[{size:[.12,2.41,.12],center:[0,1.205,0],cells:[2,24,2],fixed:!0,fill:1-(.116/.12)**2},{size:[1.2,1.4,.14],center:[0,1.84,0],cells:[12,14,2],fill:.0018/.14}]},xa=Object.fromEntries(Object.entries(ba).map(([e,t])=>[e,t.map(e=>[...e.center,...e.size.map(e=>e/2)])])),Sa={fence:`C10H14O5`,barrier:`Ca3SiO5`,sign:`Fe`},Ca=new Map,wa=new X(0,1,0),Ta={barrier:2.55,sign:2.8,fence:2.28};function Ea(e){return Ca.has(e)||Ca.set(e,function(e){let t=i(Sa[e]),n=v({materials:[t]}),r={count:1,ids:{[Sa[e]]:0},rows:[{rho0:t.rhoSolid,Tm:t.meltTempK,cp:t.cpJKgK,kTh:t.thermalCondWMK}]},a=e===`barrier`?.2:.1,o=[],s=ba[e];for(let n of s){let[r,i,s]=n.cells,[c,l,u]=n.size.map((e,t)=>e/n.cells[t]),[d,f,p]=n.center,m=e===`sign`&&n.fixed?Math.sqrt((.12**2+.116**2)/12):0,h=c*l*u*(n.fill??1),g=.62*Math.max(c,l,u);for(let _=0;_<i;_++)for(let v=0;v<r;v++)for(let y=0;y<s;y++){let b=d+(v+.5-r/2)*(2*m||c),x=f+(_+.5-i/2)*l,S=p+(y+.5-s/2)*(2*m||u);if(e===`fence`&&!n.fixed&&Math.abs(Math.abs(S)-1.58)<.1)continue;let w=n.fixed&&_===0,T=n.grain,E=(w?C.PINNED:0)|(T?C.ANISOTROPIC_FIBER:0);o.push({member:n,i:v,j:_,k:y,pos:[b,x+a*.24,S],pinned:w,flags:E,massKg:t.rhoSolid*h,vol0:h,halfExt:[c/2,l/2,u/2],matId:0,bodyId:0,bondPitchM:a,radiusVis:g,...T?{fiberDir:T,anisotropyRatio:4.5,fiberStrengthScale:1,transverseStrengthScale:.3/2.8}:{}})}}o.sort((e,t)=>Number(!!t.pinned)-Number(!!e.pinned));let c=A(o,{materialBank:r,maxBondsPerParticle:18});return e!==`barrier`&&function(e,t){let n=new Uint32Array(t.bondsInit),r=[],i=new Uint16Array(e.length),a=new Map,o=(e,t,n)=>e+64*(t+64*n);for(let e=0;e<n.length;e+=8)i[n[e]]++,i[n[e+1]]++;for(let[t,n]of e.entries()){let{member:e,i:r,j:i,k:s}=n;a.has(e)||a.set(e,new Map),a.get(e).set(o(r,i,s),t)}function s(t,n){if(n==null)return;let a=e[t],o=e[n],s=Math.hypot(...a.pos.map((e,t)=>e-o.pos[t]));r.push([t,n,s,.65*Math.min(a.vol0,o.vol0)/s]),i[t]++,i[n]++}for(let[t,n]of e.entries()){let{member:e,i:r,j:i,k:c}=n,l=a.get(e),u=e.cells;for(let e of[2,4,8,16])u[1]>i+e&&(s(t,l.get(o(r,i+e,c))),u[0]===2&&s(t,l.get(o(1-r,i+e,1-c)))),u[0]>r+e&&s(t,l.get(o(r+e,i,c))),u[2]>c+e&&(s(t,l.get(o(r,i,c+e))),u[1]===2&&s(t,l.get(o(1-r,1-i,c+e))))}let c=new Uint32Array(n.length+r.length*8),l=new Float32Array(c.buffer);c.set(n);for(let[t,[i,a,o,s]]of r.entries()){let r=n.length+8*t;c.set([i,a,e[i].fiberDir?7:3],r),l.set([o,s],r+4)}for(let e=0;e<c.length;e+=8)c[e+3]=i[c[e]]|i[c[e+1]]<<16;t.bondsInit=c.buffer,t.bondCount=c.length/8}(o,c),En(o,c,e===`fence`?.46:1),e===`fence`&&function(e,t){let n=new Uint32Array(t.bondsInit),r=new Float32Array(t.bondsInit),i=new Map;for(let t=0;t<n.length;t+=8){let r=e[n[t]].member,a=e[n[t+1]].member;if(r===a){n[t+2]&4||(n[t+2]|=8);continue}let o=(r.fixed?r.center[2]:a.center[2])+`,`+(r.fixed?a.center[1]:r.center[1]);i.has(o)||i.set(o,[]),i.get(o).push(t)}for(let e of i.values()){let t=e.reduce((e,t)=>e+r[t+5],0),i=2*Math.PI*.009**2/t;for(let t of e)n[t+2]&=-13,r[t+5]*=i}}(o,c),{kind:e,pitch:a,scale:1,height:Ta[e],points:o,bank:r,packedMaterial:n,packed:c,volume:o.reduce((e,t)=>e+t.vol0,0),freestanding:e===`barrier`}}(e)),Ca.get(e)}function eo(e,t){return e===`sign`?new Y:new Y().setFromUnitVectors(wa,t)}function to(e,t=wa){let n=Ea(e),r=eo(e,t),i=e=>new X().fromArray(e).applyQuaternion(r).toArray(),a=n.packed.particlesInit.slice(),o=n.packed.fibersInit.slice(),s=n.points.map((e,t)=>{let n=i(e.pos);return a.set(n,32*t),e.fiberDir&&o.set(i(e.fiberDir),8*t),{...e,pos:n}});return{...n,rotation:r,points:s,packed:{...n.packed,particlesInit:a,fibersInit:o}}}function no(e,t){let{s:n,lateral:r,kind:i}=t,a=$(e,n,r),o=new X(-a.cross,1,a.slope).normalize();return{s:n,x:r,id:`P`+t.id,origin:a,prop:t,normal:o,fixture:i,scale:1,angle:-a.yaw,radius:Ta[i]}}var ro=new WeakMap;function io(e){let{prop:t,origin:n}=e,r=ro.get(t);if(!r||r.grade!==n.slope||r.cross!==n.cross){let i=eo(t.kind,e.normal),a=Ea(t.kind).points.map(e=>{let{x:t,y:n,z:r}=new X().fromArray(e.pos).applyQuaternion(i);return{x:t,y:n,z:r,r:e.radiusVis}});ro.set(t,r={cloud:a,grade:n.slope,cross:n.cross})}return r.cloud}function ao(e,t,{substeps:n=20,xpbdIters:r=3,capacity:i=96,resume:a,normal:o}={}){let{pitch:s,packed:c,bank:l,packedMaterial:u,height:d}=t,f=s*1.7,p=Math.ceil(d/f)+4,m=o?Math.hypot(o.x,o.z)/o.y:0,h=8*d**2/s,g=m*d>s*.15?{pos:o.clone().multiplyScalar(-h).toArray(),radiusM:h,isStatic:!0,mu:.6,abrasiveness:.08}:null,_=g?Math.ceil((d*m+s)/f):0,v=p*f,y=Math.ceil(d/f)+8+_,b=S(e,{label:`road-stem`,gridDims:[4,4,4],gravityY:-9.81,domainMinM:[-v,-(4+_)*f,-v],domainMaxM:[v,(y-4-_)*f,v],enableMpm:!0,enableMpmStructural:!0,mpmCapacity:c.initCount,mpmParticlesInit:a?.points??c.particlesInit,mpmMetaInit:c.metaInit,mpmGeomInit:c.geomInit,mpmBondsInit:a?.bonds??c.bondsInit,mpmBondCount:c.bondCount,mpmFibersInit:c.fibersInit,mpmSurfaceStateInit:a?.surface??c.surfaceStateInit,mpmColliderCount:i+Number(!!g),mpmGridDims:[p*2,y,p*2],mpmGridSpacingMode:`cell-span`,mpmMeltGridDims:[4,4,4],customMaterialPacked:u,customMaterialBank:l}),x,C,w=c.initCount,T=[[`points`,b.mpmParticlesBuf,32*w],[`surface`,b.mpmSurfaceStateBuf,8*w],[`bonds`,b.mpmBondsBuf,8*c.bondCount],[`tools`,b.mpmCollidersBuf,16*i]];try{x=E(b,{substeps:n,enableShellSpawning:!1,xpbdIters:r,openBoundaryMask:5,floorYM:-_*f,velDragS1:.65,fluidFsiDragCd:0});let t=T.reduce((e,[,,t])=>e+4*t,0);C=e.createBuffer({label:`road-stem-state`,size:t,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})}catch(e){throw x?.dispose(),b.dispose(),e}let D=!1,O=!1;function k(){C.destroy(),x.dispose(),b.dispose()}return{solve:async function(t,n,r=1){if(D||O||t.length>i)throw Error(`Invalid structural step`);O=!0;try{x.setColliders(g?[...t,g]:t),x.prepareStep(b,n);let i=e.createCommandEncoder({label:`road-stem-step`});for(let e=0;e<r;e++)x.encodeStep(i,b,n,{readTelemetry:!1});let a=0;for(let[,e,t]of T)i.copyBufferToBuffer(e,0,C,a,4*t),a+=4*t;e.queue.submit([i.finish()]),await C.mapAsync(GPUMapMode.READ);let o=C.getMappedRange().slice(0);C.unmap();let s={};a=0;for(let[e,,t]of T)s[e]=e===`bonds`?new Uint32Array(o,a,t):new Float32Array(o,a,t),a+=4*t;return s}finally{O=!1,D&&k()}},close:function(){D||(D=!0,O||k())},capacity:i}}var oo=new WeakMap,so=new X(0,1,0);function co(e,t){let{points:n,pitch:r,scale:i}=e.column,{points:a,surface:o,bonds:s}=t,c=e.roots??=new Int32Array(n.length);for(let e=0;e<c.length;e++)c[e]=e;function l(e){for(;c[e]!==e;)c[e]=c[c[e]],e=c[e];return e}let u=0;for(let e=0;e<s.length;e+=8){if(!(s[e+2]&1)){u++;continue}let t=l(s[e]),n=l(s[e+1]);c[Math.max(t,n)]=Math.min(t,n)}let d=0;if(e.column.freestanding&&u){let t=e.totals??=new Float64Array(n.length);t.fill(0);for(let e=0;e<n.length;e++){let r=l(e);t[r]+=n[e].massKg,t[r]>t[d]&&(d=r)}}let f=e.cloud??=[],p=0,m=0,h=0,g=0,_=0,v=0,y=0;for(let t=0;t<n.length;t++){let r=t*32,s=f[t]??={};s.group=l(t),s.free=e.column.freestanding?s.group!==d:!n[s.group].pinned,s.cut=!1,s.damage=o[8*t+4],s.wear=o[8*t+5],s.face=o[8*t+3],s.x=a[r]/i,s.y=a[r+1]/i,s.z=a[r+2]/i,s.r=a[r+19]/i,s.vx=a[r+4],s.vy=a[r+5],s.vz=a[r+6],s.free&&_++,s.face===2&&p++,m=Math.max(m,s.damage),h=Math.max(h,Math.hypot(s.x,s.z)+s.r);let c=s.vx*s.vx+s.vy*s.vy+s.vz*s.vz;g=Math.max(g,c),v+=.5*a[r+3]*c,y+=9.81*a[r+3]}if(u)for(let e=0;e<s.length;e+=8){if(s[e+2]&1)continue;let t=f[s[e]],n=f[s[e+1]];(t.group!==n.group||(t.x-n.x)**2+(t.y-n.y)**2+(t.z-n.z)**2>4*(r/i)**2)&&(t.cut=n.cut=!0)}if(!Number.isFinite(h+v+m))throw Error(`Invalid ULG plant state`);return e.revision++,e.frame=t,Object.assign(e,{broken:u,detached:_,peak:m,extent:h,faces:p,kineticJ:v,weight:y,maxSpeed:Math.sqrt(g)}),v<y*r*.001}function lo(e,t){let n=e.profile?.skin===`black`,r=[0,e.s-4.6,e.s+29];return Array.from({length:n?3:1},(e,i)=>({id:i?`cop-`+i:`cop`,isCop:!0,index:i,pursuit:n,skill:1,maxNitro:0,nitro:0,tireTempK:293,bike:t(),ownedUpgrades:new Set,crash:null,dead:!1,wrecked:!1,lateralVel:0,pitchRad:0,yAir:0,vyAir:0,wipeoutTimer:0,name:`OFFICER`,s:r[i],lateral:[-3.2,3.7,-2.3][i],speedMs:0,rollRad:0,wheelAngle:0,active:!0,strobePhase:2.1*i,attackCooldown:.42+.2*i,attackTimer:0,attackSide:1,attempts:0,weapon:n?`club`:`fist`}))}function uo(e,t,n){let r=ya(e,t),i=ya(e,n);return Math.hypot(r.x-i.x,r.z-i.z,r.y-i.y+(t.yAir||0)-(n.yAir||0))}function fo(e,t,n,r,i){if(e.attackCooldown-=n,!e.pursuit||e.snag||e.attackCooldown>0||e.attackTimer>0||t.yAir>=1.35)return;let a=t.lateral-e.lateral,o=t.s-e.s,s=r.volume?1.69:1.08;Math.abs(a)>s||o<-.28||o>.73||(e.attackCooldown=.89+.08*e.index,e.attempts++,e.attackTimer=.34,e.attackSide=a>=0?1:-1,i(e,t,r))}var po={outfit:[`leathers`,`club`,`road`,`enduro`],helmet:[`full`,`jet`,`steel`,`bare`],skin:[`fair`,`peach`,`olive`,`tan`,`brown`,`black`],cut:[`crop`,`swept`,`long`,`hawk`,`shaved`],beard:[`clean`,`moustache`,`trimmed`,`full`,`braided`],hair:[`coal`,`chestnut`,`copper`,`gold`,`silver`,`white`],eyes:[`brown`,`hazel`,`blue`,`green`,`gray`],paint:[`bike`,`carbon`,`bone`,`wine`,`marine`,`copper`,`teal`,`plum`]},mo={skin:[0xffd6bc,0xe9a17b,0xc58b5e,0xb36843,8930860,5384736],hair:[2169371,5056796,0x9b4020,0xd89a4b,7894903,0xe2d9ca],eyes:[5188890,9991235,4953284,5275746,9936558],paint:[null,2369323,0xf3edda,9840689,2382741,0xdf7025,1214081,7488633]},ho=Object.freeze({outfit:`leathers`,helmet:`full`,skin:`olive`,cut:`crop`,beard:`clean`,hair:`chestnut`,eyes:`brown`,paint:`bike`,bulk:0,muscle:0}),go={lean:{bulk:-85,muscle:5},regular:{bulk:0,muscle:0},muscular:{bulk:5,muscle:95},heavy:{bulk:95,muscle:20}};function _o(e){let t={...ho};if(!e||typeof e!=`object`)return t;for(let[n,r]of Object.entries(po))r.includes(e[n])&&(t[n]=e[n]);for(let n of[`bulk`,`muscle`])Number.isFinite(e[n])&&(t[n]=Math.round(Math.max(n===`bulk`?-100:0,Math.min(100,e[n]))));return t}var vo=(e,t)=>mo[t][po[t].indexOf(e[t])],yo=`ulg-road-gash:rider:1`,bo={pelvis:14,torso:24.5,neck:1.5,head:6,arm:2.1,fore:1.9,leg:5.9,calf:4.1};function xo(e){return e.pelvis+e.torso+e.neck+e.head+2*(e.arm+e.fore+e.leg+e.calf)}var So=xo(bo);function Co(e){let t=_o(e),n=Math.max(0,t.bulk*.01),r=Math.max(0,-t.bulk*.01),i=t.muscle*.01,a={arm:1+.16*n-.15*r+.25*i,fore:1+.09*n-.11*r+.14*i,leg:1+.16*n-.11*r+.13*i,calf:1+.095*n-.08*r+.12*i,pelvis:1+.18*n-.105*r+.04*i,chest:1+.13*n-.12*r+.145*i,waist:1+.41*n-.18*r+.03*i,neck:1+.09*n-.08*r+.11*i},o={};for(let e of[`arm`,`fore`,`leg`,`calf`,`pelvis`,`neck`])o[e]=bo[e]*a[e]**2;o.torso=bo.torso*(.52*a.chest**2+.48*a.waist**2),o.head=4.55+{bare:0,steel:.91,jet:1.14,full:1.45}[t.helmet];let s=xo(o);return{mass:o,kg:s,extra:s-So,girth:a,helmet:t.helmet,shoulder:.228+.022*n-.021*r+.037*i,hip:.217+.019*n-.012*r+.009*i,belly:.049*n,drag:1+.084*n-.052*r+.045*i}}var wo=Co(ho),To=e=>e?.physique??wo;function Eo(e,t){let n=_o(t);e.profile=n,e.bike.physique=Co(n),e.bike.inertia=null}var es=.895,ts=.335,ns=e=>e.kind===`van`?2.4:2.1;function rs(e){return e.kind===`van`?.26:.18}function is(e,t,n){let r=.195,i=ts,a=e?.016:.012,o=e?.006:.004,s=Math.PI*((i*i-(i-a)**2)*.23+2*((i-a)**2-r*r)*.006),c=Math.PI*(r*r-(r-o)**2)*.23,l=Math.PI*(.135**2-.053**2)*(e?.045:.032);return s*n+(c+l)*t}function as(e,t,n,r){for(let i of t){let t=e.startS-i.s;if(i.wreckTimer>0||t>130||t<-360)continue;let a=i.kind===`van`,o=ns(i),s=[],c=(e,t,n,r,i=1)=>s.push({localPos:[e,t,n],radius:r,mass:i});for(let e of[-.63,0,.63]){for(let t=-3;t<=3;t++)c(e,.622,t*(o-.346)/3,.346);for(let t of a?[1.14,1.64]:[1.13])for(let n=-2;n<=2;n++)c(e,t,.24+n*(a?.74:.49),.32,.35)}for(let e of[-1,1]){for(let t=-7;t<=7;t++)c(t*.865/7,.42,e*o,.075,.066);for(let t=-3;t<=3;t++)c(t*.254,.82,e*(o-.151),.174,.15);c(e*.988,1.06,-.85,.092,.036)}let l=rs(i)*n,u=is(a,n,r),d=s.reduce((e,t)=>e+t.mass,0);for(let e of s)e.mass*=(l-4*u)/d;let f=(a?1.36:1)*180;for(let e of s)e.mass*=1-f/(l-4*u);let p=s.filter(e=>e.radius===.346&&e.localPos[2]<-.85);for(let e of p)e.mass+=f/p.length;for(let e of[-.895,es])for(let t of[-1,1])for(let n=0;n<12;n++){let r=n*Math.PI/6;c(e,.34+.22000000000000003*Math.cos(r),t*o*.64+.22000000000000003*Math.sin(r),.115,u/12)}let m=new X,h=0;for(let e of s)h+=e.mass,m.addScaledVector(new X(...e.localPos),e.mass);m.divideScalar(h);for(let e of s)new X(...e.localPos).sub(m).toArray(e.localPos);let g=new Y().setFromAxisAngle(new X(0,1,0),i.heading===void 0?i.oncoming?Math.PI:0:-i.heading),_=m.clone().applyQuaternion(g).add(new X(i.lateral-e.startX,0,t)),v=new X(i.lateralVel||0,0,-i.speedMs),y={index:e.bodies.length,name:i.id,car:i,pos:_,vel:v,quat:g,omega:new X(0,-(i.yawRate||0),0),mass:l,origin:m,radius:m.y,materialKey:`Fe`,halfLength:o};e.vehicles.set(i.id,y),e.parts.push(y),e.bodies.push(y.spec={shapeId:10,particles:s,mass:l,materialKey:`Fe`,velocity:v.toArray(),position:_.toArray(),quaternion:g.toArray(),angularVelocity:y.omega.toArray(),linearDrag:0,angularDrag:.09})}}var os=new X;function ss(e,t,n,r){if(!r)return n.copy(t.omega).normalize(),t.omega.length();if(!t.axis||t!==e.poses.front&&t!==e.poses.rear)return 0;n.fromArray(t.axis).applyQuaternion(t.quat).normalize();let i=os.subVectors(t.omega,e.poses.frame.omega).dot(n);return i<0&&n.negate(),Math.abs(i)}function cs(e,t,n,r){let i=new X,a=new X,o=new X,s=new X,c=new X,l=new Y,u=t.spec.particles.map(e=>({center:new X().fromArray(e.localPos).applyQuaternion(t.quat).add(t.pos),radius:e.radius})),d=0;for(let f of e.parts){r?s.copy(r):s.subVectors(f.vel,t.vel);let p=ss(e,f,c,r),m=f.particles||e.bodies[f.index].particles;for(let e of m){let t=o.fromArray(e.localPos).length(),r=Math.max(1,Math.ceil(p*n*Math.sqrt(t/.008))),m=n/r;function h(t,n){return p&&l.setFromAxisAngle(c,n*p).multiply(f.quat),t.fromArray(e.localPos).applyQuaternion(p?l:f.quat).add(f.pos).addScaledVector(s,n)}h(i,-n);for(let t=0;t<r;t++){let r=-n+m*t;if(r>=d)break;h(a,r+m).sub(i);let s=a.lengthSq();for(let t of u){o.subVectors(t.center,i);let n=o.lengthSq()-(e.radius+t.radius+.004)**2;if(n<=0){d=r;break}let c=o.dot(a);if(c<=0)continue;let l=c*c-s*n;if(l<0)continue;let u=n/(c+Math.sqrt(l));u<=1&&(d=Math.min(d,r+u*m))}i.add(a)}}}return d}function ls(e,t,n,r=!1){if(!(n>0))return;let i=e.poses.frame,a=new X,o=new Y,s=new X,c=0;for(let a of t){let t=a.pos.clone().sub(i.pos),o=i.vel.clone().sub(a.vel),l=a.halfLength;if(r){let t=0;o.set(0,0,0);for(let n of e.parts){let e=n.mass||1;t+=e,o.addScaledVector(n.vel,e)}if(o.divideScalar(t).sub(a.vel),e.road&&!e.airborne){let t=e.road.at(i.pos.z,i.pos.x),n=new X(-(t.dx||0),1,-(t.dz??-Math.tan(t.pitch||0)));o.projectOnPlane(n.normalize())}}let u=l+3+o.length()*n;if(t.lengthSq()>u*u)continue;let d=n,f=cs(e,a,d,r?o:null),p=l/Math.max(l/.35,o.length());for(;f===-d&&d<p&&(r||o.dot(t)>0);)d=Math.min(2*d,p),f=cs(e,a,d,r?o:null);f<c&&(c=f,r&&s.copy(o).multiplyScalar(f))}if(c){for(let t of e.parts){r?t.pos.add(s):t.pos.addScaledVector(t.vel,c);let n=ss(e,t,a,r);n&&t.quat.premultiply(o.setFromAxisAngle(a,c*n))}if(!r)for(let t of e.vehicles.values())t.pos.addScaledVector(t.vel,c)}}function us(e,t){let n=new X,r=new X,i=new X,a=new X,o=new Y;function s(e,t,n){let r=t.length();r&&e.hingeMoment&&(o.setFromAxisAngle(t.divideScalar(r),n*r/e.hingeMoment),e.quat.premultiply(o))}let c=e.blocked||=new Uint8Array(e.parts.length**2),l=(t,n)=>Math.min(t.index,n.index)*e.parts.length+Math.max(t.index,n.index);c.fill(0);for(let t of e.links)t.broken||(c[l(t.a,t.b)]=1);for(let o of e.parts)for(let u of e.parts){if(u.index>=o.index||c[l(u,o)])continue;let d=t=>t.extent??=Math.max(...e.bodies[t.index].particles.map(e=>Math.hypot(...e.localPos)+e.radius)),f=d(o)+d(u);if(u.pos.distanceToSquared(o.pos)>f*f)continue;let p=e.bodies[o.index].particles,m=e.bodies[u.index].particles;for(let e of p)if(r.fromArray(e.localPos).applyQuaternion(o.quat).add(o.pos),!(r.distanceToSquared(u.pos)>(u.extent+e.radius)**2))for(let c of m){i.fromArray(c.localPos).applyQuaternion(u.quat),n.copy(i).add(u.pos).sub(r);let l=n.lengthSq(),d=e.radius+c.radius;if(l>=d*d)continue;let f=Math.sqrt(l);f<1e-8?n.set(1,0,0):n.divideScalar(f),i.cross(n),a.subVectors(r,o.pos).cross(n);let p=1/u.mass+1/o.mass+i.lengthSq()/(u.hingeMoment||1/0)+a.lengthSq()/(o.hingeMoment||1/0);t?.(u,o);let m=(d-f)/p;u.pos.addScaledVector(n,m/u.mass),o.pos.addScaledVector(n,-m/o.mass),s(u,i,m),s(o,a,-m),r.fromArray(e.localPos).applyQuaternion(o.quat).add(o.pos)}}}function ds(e){for(let{car:t,pos:n,origin:r,quat:i}of e.vehicles.values()){let a=n.clone().sub(r.clone().applyQuaternion(i)),o=e.road?.mapped&&e.road.locate(a);t.s=o?o.s:e.startS-a.z,t.lateral=o?o.lateral:e.startX+a.x}}function fs(e,t,n=1){let r=i(e).yieldPa*n*n;return{yieldPa:r,k:t,wear:t/r}}var ps={suit:fs(`C12H22N2O2`,.018,.27),fabric:fs(`C10H14O5`,.03,.2),shell:fs(`C12H22N2O2`,.007,.8),tissue:fs(ii,.012,.23),paint:fs(`C10H14O5`,.02,.63),tread:fs(ni,.008,.72),Fe:fs(`Fe`,.004),Al:fs(`Al`,.004)},ms=new X,hs=new Y,gs=new X,_s=new X(0,-1,0),vs=new W;function ys(e,t,n){if(t.materialKey===`C50H80S`)return[0,ps.tread,ps.tread];if(t.materialKey!==`Ca10P6O26H2`)return[85e-6,ps.paint,ps[t.materialKey]];let r=e.profile||{},i=t.name===`neck`||r.outfit===`club`&&/^(arm|fore)/.test(t.name);if(t.name===`head`){let e=r.helmet||`full`;return[e===`full`||e===`jet`&&n.z>-.45||e===`steel`&&n.y>.22?.003:0,ps.shell,ps.tissue]}if(i)return[0,ps.fabric,ps.tissue];let a=!r.outfit||r.outfit===`leathers`;return[a?.0015:67e-5,a?ps.suit:ps.fabric,ps.tissue]}function bs(e,t,n,r,i,a,o,s,c){if(!(i>0)||!(s>0)||!(Math.max(a,o)>.001))return;if(t.strand){e.smear?.(t,n,i,0);return}let l=t.materialKey===ri;if(!l&&t.materialKey!==`C50H80S`&&!ps[t.materialKey])return;ms.copy(r).negate().applyQuaternion(hs.copy(t.quat).invert()).normalize(),l&&function(e,t,n){if(t.span)hs.setFromUnitVectors(_s,gs.copy(t.span).normalize());else if(e.pose&&(t.name===`torso`||t.name===`neck`))hs.setFromEuler(vs.set(-e.pose.tuck,0,e.pose.shift,`ZXY`));else if(e.pose&&t.name===`head`)hs.setFromEuler(vs.set(-e.pose.tuck*.19,0,e.pose.shift*.7,`XYZ`));else return;n.applyQuaternion(hs.invert())}(e,t,ms);let u=function(e){let t=Math.abs(e.x),n=Math.abs(e.y),r=Math.abs(e.z);return t>=n&&t>=r?e.x>0?0:1:n>=r?e.y>0?2:3:e.z>0?4:5}(ms),d=e.wear??={},f=d[t.name]??={faces:[],work:0,removed:0,depth:0,peak:0,index:u},p=f.faces[u];if(!p){let[n,r,i]=ys(e,t,ms);p=f.faces[u]={cover:n,top:r,core:i,axis:ms.clone(),cut:0,depth:0,work:0}}let m=2*Math.PI*t.radius*.004,h=c===`C14H10Si2O4`?1:.45,g=i*(a+o)*.5*h/m,_=Math.max(0,p.cover-p.cut)/p.top.wear,v=Math.min(g,_)*p.top.wear,y=Math.min(Math.max(0,g-_)*p.core.wear,Math.max(0,t.radius*.7-p.depth));p.cut+=v,p.depth+=y;let b=s/(s+p.work);p.axis.lerp(ms,b).normalize(),p.work+=s,f.work+=s,f.removed+=m*(v+y);let x=p.cut+p.depth;x>=f.peak&&(f.index=u,f.peak=x,f.depth=p.depth),l&&p.depth>32e-5&&e.wounds.add(t.name);let S=e.separations?.has(`torso`)&&(t.name===`pelvis`||t.name===`torso`);if(l&&(S||p.depth>32e-5||e.wounds.has(t.name))){let a=t.stain??={where:new X,normal:new X,joules:0,removed:0};a.normal.copy(r),a.where.copy(n),a.joules+=s,a.removed+=y*m,e.smear?.(t,n,i,y*m)}}var xs=i(`C10H14O5`),Ss=Math.PI*55e-5**2,Cs=Math.PI**2*xs.youngsModulusPa*(Math.PI*.0011**4/4)/.058**2,ws=new X(0,-1,0);function Ts(e,t,n,r){let i=t.replace(/Tip$/,``);if(r.identity(),e[i]){n.copy(e[i]),(i===`torso`||i===`neck`)&&r.setFromEuler(nc.set(-e.tuck,0,e.shift,`ZXY`)),i===`head`&&r.setFromEuler(nc.set(-e.tuck*.19,0,e.shift*.7,`XYZ`));return}let a=e[i.at(-1)],o=i.slice(0,-1),[s,c]=o===`arm`?[a.shoulder,a.elbow]:o===`fore`?[a.elbow,a.hand]:o===`leg`?[a.hip,a.knee]:[a.knee,a.ankle];n.lerpVectors(s,c,.5),r.setFromUnitVectors(ws,Es.subVectors(c,s).normalize())}var Es=new X,ec=new X,tc=new Y,nc=new W;function rc(e,t,n,r,i,a,o,s,c){let l=function(e,t,n,r,i,a,o){let s=2*Math.PI*r*.004,c=Math.min(7,Math.max(1,Math.round(s/.021**2))),[l,u,d]=ys({profile:e},{name:t,materialKey:ri},n),f=Math.min(Cs,i/(c*o))/Ss;if(f<d.yieldPa||l&&f<u.yieldPa)return;let p=a/s*4,m=Math.min(.01856,(p-u.yieldPa*l)/d.yieldPa);if(!(m<=.00165))return{count:c,depth:m,length:.058-m-l}}(e.profile,n,i,a,o,s,c);if(!l)return;let u=e.thorns??=[];if(u.length>=24)return;Ts(t,n,ec,tc);let d=r.clone().sub(ec).applyQuaternion(tc.invert());if(/^(fore|calf)[LR]$/.test(n)&&d.y<0&&(n+=`Tip`),u.some(e=>e.name===n&&e.offset.distanceToSquared(d)<.021**2))return;let f=i.clone().applyQuaternion(tc).normalize();u.push({name:n,offset:d,axis:f,...l,age:0})}function ic(e,t,n,r,i){Ts(e,t.name,ec,tc),n.copy(t.offset).applyQuaternion(tc).add(ec),r.copy(t.axis).applyQuaternion(tc),i&&n.sub(i.origin)}function ac(e,t,n){let r=new WeakMap;function i(i){if(r.has(i))return r.get(i);let a=t?.[i.name]??n?.[i.name.replace(/Tip$/,``)];if(!a)return 0;a.updateWorldMatrix(!0,!0);let o=u.clone().negate().transformDirection(e.matrixWorld),s=l.clone().addScaledVector(u,.095).applyMatrix4(e.matrixWorld),c=new me(s,o,0,.16625).intersectObject(a,!0)[0],d=c?.095-c.distance:0;return r.set(i,d),d}let a,o;function s(t,n,r,i){let a=new U(t,new K({color:n,roughness:i}),r);return a.frustumCulled=!1,a.instanceMatrix.setUsage(q),e.add(a),a}let c=new X(0,1,0),l=new X,u=new X,d=new X,f=new X,p=new X,m=new J;return function(e,n){let r=e?.thorns;if(!a&&!r?.length)return;a||(a=s(new ut(.52,1,1,5),0xffda8d,168,.74),o=s(new rt(1,9,6),0xa20811,24,.31),a.name=`cactus.spines`,o.name=`cactus.punctures`);let h=0,g=0;for(let s=0;s<(r?.length||0);s++){let _=r[s],v=e.poses?.[_.name];if(ic(n,_,l,u,v),t){let e=t[_.name];if(!e?.visible)continue;l.applyQuaternion(e.quaternion).add(e.position),u.applyQuaternion(e.quaternion)}l.addScaledVector(u,i(_));let y=.011+.5*_.depth*(1-Math.exp(-_.age*5));m.position.copy(l).addScaledVector(u,-.002),m.quaternion.setFromUnitVectors(c,u),m.scale.set(y,.012,y*1.3),m.updateMatrix(),o.setMatrixAt(g++,m.matrix),d.set(1,0,0),Math.abs(u.y)<.96&&d.copy(c),d.cross(u).normalize(),f.crossVectors(d,u);for(let e=0;e<_.count;e++){let t=s*3.874+e*2.4,n=Math.cos(t),r=Math.sin(t),i=.11*e,o=_.length*(.91+.15*Math.cos(t*6.1));p.copy(u).addScaledVector(d,i*n).addScaledVector(f,i*r).normalize(),m.position.copy(l).addScaledVector(p,.5*o-.004).addScaledVector(d,.009*n).addScaledVector(f,.009*r),m.quaternion.setFromUnitVectors(c,p),m.scale.set(.0026,o,.0026),m.updateMatrix(),a.setMatrixAt(h++,m.matrix)}}o.visible=!!g,a.visible=!!h,o.count=g,a.count=h,o.instanceMatrix.needsUpdate=a.instanceMatrix.needsUpdate=!0}}var oc=1119516,sc=1514530,cc=0xf7e8c6,lc=8621198,uc=2*Math.PI;function dc(e){let t=[],n=[],r=[],i=new Map,a=new X;function o(e,r,a,o){t.push(e,r,a);let s=i.get(o);s||i.set(o,s=new Z(o)),n.push(s.r,s.g,s.b)}function s(e,n,i,s,c,l=0,u=0,d=0){let f=e.attributes.position,p=t.length/3,m=new W(l,u,d);for(let e=0;e<f.count;e++)a.fromBufferAttribute(f,e).applyEuler(m),o(i+a.x,s+a.y,c+a.z,n);for(let t of e.index.array)r.push(p+t);e.dispose()}return{rings:function(e,i=24){for(let n=0;n<e.length;n++){let[a,s,c,l,u,d]=e[n],f=t.length/3;for(let e=0;e<i;e++){let t=uc*e/i,p=Math.sin(t),m=-Math.cos(t),[h,g]=d?d(p,m,a,c):[a,c];if(o(p*s,h,l+m*g,typeof u==`function`?u(p,m,e):u),n){let t=f+e,n=f+(e+1)%i;r.push(t-i,n-i,t,n-i,n,t)}}}let a=t.length/3-i,s=a-(e.length-1)*i;for(let e of[s,a]){let a=t.length/3;for(let r=0;r<3*i;r++)t.push(t[3*e+r]),n.push(n[3*e+r]);for(let t=1;t<i-1;t++)e===s?r.push(a,a+t+1,a+t):r.push(a,a+t,a+t+1)}},oval:function(e,t,n,r,i,a,o,c=0,l=0,u=0){s(new rt(1,10,7).scale(i,a,o),e,t,n,r,l,u,c)},add:s,panel:function(e,n){let i=t.length/3;for(let t of n)o(t[0],t[1],t[2],e);for(let e=1;e<n.length-1;e++){let[t,a,o]=[n[0],n[e],n[e+1]],s=(a[0]-t[0])*(o[1]-t[1])>(o[0]-t[0])*(a[1]-t[1]);r.push(i,i+e+Number(s),i+e+Number(!s))}},finish:function(i=.62,a=.025){let o=new Te;o.setAttribute(`position`,new dt(t,3)),o.setAttribute(`color`,new dt(n,3)),o.setIndex(r),o.computeVertexNormals();let s=new G(o,new K({vertexColors:!0,roughness:i,metalness:a}));return s.name=e,s}}}function fc(e){let{rings:t,oval:n,add:r,panel:i,finish:a}=dc(`rider.jacket`),{profile:o,colors:s,build:c}=e,{coat:l,accent:u,skin:d}=s,{girth:f,belly:p}=c,m=o.outfit===`club`,h=o.outfit===`leathers`,g=o.outfit===`enduro`,_=m?0xad8a5b:h?0xe9dcc9:0xc5b497,v=m?2574178:oc,y=f.waist,b=f.chest,x=.5*(y+b),S=(e,t)=>m&&Math.abs(e)>.96?d:l,C=(e,t)=>h&&Math.abs(e)>.45?u:S(e,t),w=(e,t)=>Math.abs(e)>.87&&!m?oc:l,T=(e,t,n)=>!m&&n===0?lc:!m&&Math.abs(e)>.81?sc:l,E=.125*b;t([[.274,.066*f.neck,.072*f.neck,0,oc],[.266,.086*f.neck,.089*f.neck,0,v],[.249,.094*f.neck,.091*f.neck,0,v],[.245,.098*f.neck,.096*f.neck,0,_],[.241,.105*f.neck,.098*f.neck,0,v],[.205,.162*b,.109,0,C],[.177,.215*b,.122*b,0,C],[.145,.224*b,.129*b,-.003,C],[.128,.222*b,.13*b,-.004,C],[.118,.216*b,.131*b,-.005,h?cc:S],[.109,.209*b,.132*b,-.006,S],[.077,.202*b,.135*b,-.009,S],[.041,.19*x,.134*x,-.01-p*.23,T],[-.015,.171*x,.129*x,-.009-p*.55,T],[-.081,.162*y,.121*y,-.007-p*.88,w],[-.138,.158*y,.114*y,-.005-p,w],[-.165,.153*y,.109*y,-p*.88,m?_:sc],[-.174,.15*y,.107*y,-p*.76,v],[-.19,.149*y,.104*y,-p*.67,oc],[-.202,.143*y,.102*y,-p*.6,oc]],36);let D=-.143*b;for(let e of[-1,1]){let t=.09*b*e,r=m?2638686:v,a=(t,n,r=0)=>[e*t*b,n,D+(.29*t-.019-r)*b];i(r,[a(.042,.106),a(.14,.108),a(.132,.082),a(.093,.071),a(.049,.081)]),i(_,[a(.044,.104,.001),a(.138,.106,.001),a(.138,.103,.001),a(.044,.101,.001)]),n(lc,t,.086,a(.09,.086,.001)[2],.005,.005,.004),i(m?5272723:g?u:oc,[[e*.096,.233,-.069],[e*.04,.235,-.101],[e*.009,.12,D-.004],[e*.08,.18,D+.009]]),i(v,[[e*.103,.221,-.079],[e*.065,.19,D+.02],[e*.013,.123,D-.003],[e*.101,.185,D+.021]]),m&&n(_,e*.18*b,.131,-.062*b,.0035,.065,.009,e*.18)}for(let e=0;e<6;e++){let t=.126-e*.052,r=e<2?D:e===2?-.145*x-p*.35:e===3?-.139*x-p*.66:e===4?-.126*y-p*.91:-.121*y-p;n(m?lc:oc,0,t,r,.009,.01,.006)}if(m){let e=.052,t=E+.002;n(oc,0,e,t,.126*b,.093,.014),n(1845820,0,e,t+.004,.121*b,.087,.015);let i=0xf3b24f;for(let e of[-1,1])for(let r=0;r<3;r++)n(r===1?cc:i,(.079-.006*r)*e,.077-.016*r,t+.017,.041-.004*r,.008,.004,e*(.45-.08*r));r(new at(.041,.008,7,24),cc,0,e,t+.023),r(new at(.032,.003,5,20),i,0,e,t+.024);for(let r=0;r<4;r++)n(lc,0,e,t+.024,.002,.034,.002,Math.PI*r/4);n(i,0,e,t+.027,.014,.014,.004);for(let e=-3;e<=3;e++)n(cc,e*.02,.12-.0019*e*e,t+.016,.006,.005,.002,-.16*e);n(0x9e3725,0,-.011000000000000003,t+.016,.049,.009,.005)}else{n(g?2435115:oc,0,.046,E,.113*b,.141,.022);for(let e=0;e<3;e++)for(let t of[-1,1])n(e===0?cc:g?0xe8ce6c:u,t*.044*b,.094-.048*e,E+.023,.061*b,.016,.005,t*.48)}return a(m?.91:.64)}function pc(e){let t=dc(`rider.head`),{rings:n,oval:r,finish:i}=t,{profile:a,colors:o}=e,{accent:s}=o;if(a.helmet!==`full`&&function(e,t,n){let{rings:r,oval:i,panel:a}=t,{skin:o}=n,s=vo(e,`hair`),c=vo(e,`eyes`),l=new Z(o),u=l.clone().multiplyScalar(.48).getHex(),d=l.clone().multiply(new Z(0xf6bfb6)).getHex(),f=l.clone().multiplyScalar(1.12).getHex(),p=new Z(s).multiplyScalar(.57).getHex(),m=new Z(s).multiplyScalar(1.33).getHex(),h=(e,t,n,r)=>[n,t<0?r*(1+.2*e*e):r],g=e.bulk>0?.96+.18*e.bulk/100:.96;r([[.126,.042,.067,.006,o],[.104,.081,.089,.006,o],[.072,.095,.099,.006,o],[.038,.096,.101,.002,o],[.019,.095,.102,0,f,h],[.01,.094,.098,0,o,h],[.002,.093,.094,.001,u,h],[-.01,.093,.097,.001,o,h],[-.022,.093,.098,-.003,f,h],[-.04,.088,.096,-.008,o,h],[-.063,.08*g,.092,-.012,o],[-.088,.073*g,.082,-.019,o],[-.105,.047*g,.066,-.033,f],[-.117,.031,.045,-.043,o]],32),i(o,0,-.008,-.098,.012,.034,.015,0,.22),i(f,0,-.031,-.114,.015,.012,.014);for(let e of[-1,1]){i(d,.093*e,-.014,.005,.013,.031,.019,-e*.15),i(u,.102*e,-.014,.002,.006,.017,.009),i(o,.012*e,-.033,-.108,.01,.007,.009),i(u,.01*e,-.039,-.115,.004,.0018,.005);let t=e*.034,n=-e*.275;i(u,t,.003,-.087,.022,.012,.009,e*.072,0,n),i(0xd9cfbd,t,.002,-.089,.017,.0064,.008,e*.07,0,n),i(c,t,.002,-.095,.0065,.0067,.003,0,0,n),i(1052172,t,.002,-.098,.0032,.0036,.0015,0,0,n),i(0xffffff,t-.0017,.0035,-.0994,.001,.001,6e-4),i(o,t,.012,-.091,.025,.006,.008,e*.07,0,n),i(f,t,-.008,-.089,.025,.0057,.007,e*.06,0,n),i(p,e*.034,.018,-.095,.024,.0045,.006,e*.14,0,n),i(s,e*.055,.017,-.087,.013,.0035,.005,-e*.16,0,-e*.53),a(d,[[0,-.052,-.105],[0,-.061,-.107],[e*.026,-.06,-.1],[e*.008,-.051,-.105]])}if(i(d,0,-.065,-.103,.022,.005,.0035),i(u,0,-.06,-.104,.026,.0016,.004),e.cut!==`shaved`){let t=e.cut===`long`?.138:e.cut===`swept`?.072:.038;if(e.cut!==`hawk`)for(let e=-5;e<=5;e++){let n=e*.295;i(e%2?s:p,.084*Math.sin(n),.024-t*.33,.081*Math.cos(n)+.017,.026,t+.041,.032,-n*.08,-.17)}if(e.helmet===`bare`){if(e.cut===`hawk`)for(let e=-5;e<=5;e++)i(e%2?m:s,0,.132-.0019*e*e,.021*e,.015,.05,.016,0,.05*e);else{i(s,0,.079,.013,.106,.067,.114);for(let t=-4;t<=4;t++){let n=e.cut===`swept`?.039:.012;i(t%2?s:m,t*.019,.096-.0018*t*t,0,.027,.031+n,.104,-.24,.25)}}}}if(e.beard===`clean`)return;let _=e.beard===`trimmed`,v=e.beard===`braided`;if(e.beard!==`moustache`){for(let e of[-1,1])i(p,e*.077,-.056,-.044,.016,.057,.036,-e*.32,.29),i(s,e*.053,-.086,-.079,.029,.04,.031,-e*.55);let e=_?-.133:v?-.17:-.205;r([[-.072,.065*g,.019,-.085,p],[-.091,.079*g,.04,-.073,s],[-.118,.064*g,.05,-.065,s],[e,.034,.028,-.072,p]],18);for(let e=-5;e<=5;e++){let t=_?.022:v?.045:.07;i(e%2?s:m,e*.011,-.09-t*.64+Math.abs(e)*t*.06,-.105+e*e*9e-4,.012,t,.011,-.044*e,.16)}if(v)for(let e=0;e<7;e++)i(e===5?0xcc9948:e%2?s:p,e%2?.007:-.007,-.162-.011*e,-.084,.017,.011,.015,e%2?.51:-.51)}for(let e of[-1,1])i(s,e*.021,-.051,-.106,.025,.01,.011,-e*.26,0,-e*.15),i(p,e*.04,-.059,-.101,.014,.009,.009,-e*.74,0,-e*.32)}(a,t,o),a.helmet===`bare`)return i(.8);if(a.helmet===`steel`){let e=a.paint===`bike`?3949639:s,t=(e,t,n,r)=>{let i=Math.min(1,Math.max(0,(t+.55)*1.43)),a=i*i*(3-2*i);return[n-(.069-n)*(.25+3.9*a),r+.014*a]};n([[.162,.026,.029,.014,e],[.158,.055,.068,.014,e],[.139,.092,.105,.012,e],[.108,.115,.128,.012,e],[.08,.123,.139,.012,e],[.069,.125,.14,.012,e],[.057,.128,.145,.009,e,t],[.05,.134,.156,.003,e,t],[.049,.136,.158,.003,oc,t],[.048,.133,.156,.003,oc,t],[.05,.129,.148,.003,oc,t],[.057,.123,.139,.009,sc,t],[.069,.12,.136,.012,sc],[.078,.115,.134,.012,sc]],40);for(let e of[-1,1])r(oc,e*.093,-.027,-.015,.005,.082,.008,-e*.19,-.31),r(lc,e*.12,.087,.012,.006,.006,.006);return i(.49,.18)}let c=(e,t)=>Math.abs(e)<.077?sc:Math.abs(e)<.25?cc:s;if(n([[.168,.016,.018,.006,c],[.16,.06,.072,.006,c],[.139,.099,.113,.008,c],[.11,.122,.141,.009,c],[.079,.135,.153,.01,c],[.049,.141,.157,.01,c],[.042,.142,.158,.01,sc]],32),a.helmet===`full`)r(sc,0,-.018,.006,.143,.137,.163),r(s,0,-.026,.03,.148,.125,.14),r(1386296,0,.001,-.054,.15,.063,.137),r(4613498,0,.03,-.078,.123,.008,.092),r(s,0,-.093,-.036,.139,.06,.135),r(oc,0,-.094,-.161,.055,.014,.014);else{r(s,0,.015,.098,.121,.127,.074);for(let e of[-1,1])r(s,e*.112,-.008,.032,.037,.096,.095,-.16*e),r(oc,e*.098,-.067,-.006,.012,.069,.014,-.32*e,-.21)}for(let e of[-1,1])r(oc,e*.142,.018,-.022,.01,.028,.028),r(lc,e*.15,.018,-.022,.006,.016,.016);return i(.35,.15)}var mc=Object.freeze({street:{name:`Kestrel 750`,type:`Standard`,color:0xff840b,mass:164,torque:131,redline:1340,final:1,area:.402,front:.78,rear:.74,height:.54,spring:29600,damping:1940,travel:.093,trail:.105,section:1,tread:.0055,block:.018,gravel:1,brake:1040},cruiser:{name:`Longspur 1600`,type:`Cruiser`,color:0x9c2632,mass:277,torque:162,redline:706,final:.74,area:.61,front:.97,rear:.78,height:.44,spring:43700,damping:2830,travel:.063,trail:.157,section:1.47,tread:.005,block:.021,gravel:.76,brake:1120},sport:{name:`Vector RR`,type:`Sport`,color:0xe13036,mass:182,torque:156,redline:1580,final:1.06,area:.293,front:.7,rear:.75,height:.55,spring:41400,damping:2470,travel:.077,trail:.092,section:.89,tread:.0047,block:.012,gravel:.66,brake:1420},tour:{name:`Atlas 1300`,type:`Touring`,color:3958945,mass:334,torque:154,redline:970,final:.9,area:.71,front:.86,rear:.82,height:.55,spring:48900,damping:3410,travel:.112,trail:.128,section:1.7,tread:.006,block:.022,gravel:.85,brake:1370},adventure:{name:`Ridgeline 900`,type:`Adventure`,color:0xcaa959,mass:202,torque:107,redline:1080,final:1.13,area:.59,front:.83,rear:.73,height:.66,spring:22e3,damping:2140,travel:.174,trail:.114,section:1.36,tread:.008,block:.03,gravel:1.48,brake:1070},dirt:{name:`Lynx 450`,type:`Dirt`,color:3258744,mass:111,torque:58,redline:1230,final:1.58,area:.57,front:.79,rear:.69,height:.74,spring:13800,damping:1390,travel:.225,trail:.089,section:.91,tread:.011,block:.052,gravel:1.8,brake:590}});function hc(e){return mc[e?.model]??mc.street}var gc=(e,t)=>e.redline*(t?1.06:1),_c=(e,t=!1)=>Math.round(2*gc(e,t)*.34/(5.85*e.final))/2,vc=.078,yc=.34,bc=2.916/Math.PI,xc=.036,Sc=e=>(e+xc)/yc;function Cc(e,t,n,r,i,a){return e*(1/t+n*n/r)+Math.max(2.5,Math.abs(i))/Math.max(1,14*a)}function wc(e,t,n){return e*(1/t+yc*yc/n)}function Tc(e,t){let n=Math.sqrt(1+e*e),r=n*t,i=Math.sin(r)/n;return{x:-Math.cos(r),y:e*i,z:-i}}function Ec(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h=.58){let g=a.yaw*n,_=a.roll,v=a.moment,y=e.steerRate||0,b=e.rollRate,x=e.yawRate,S=t/2,C=Tc(i,e.steer),w=c*(n*C.x-r*C.y),T=c*C.z,E=(l-c)*n-w,D=-i*w-r*T,O=-C.x*c,k=m+S*p,A=S*E,j=g-S*D,M=-S*E,N=_-S*O,P=g+S*D,F=_+S*O,I=v+S*k,L=t*(u-E*b+D*y),R=t*(d+E*x+O*y),z=t*(f-p*e.steer-k*y-O*b-D*x),B=1/(s*o-A*M),V=(L*o-A*R)*B,ee=(j*o-A*N)*B,H=(s*R-L*M)*B,U=(s*N-j*M)*B,W=y+(z-P*V-F*H)/(I-P*ee-F*U),te=e.steer+S*(y+W),ne=Math.min(h,Math.max(-h,te)),G=Math.abs(ne)===h&&W*ne>0?0:W;e.steerRate=G,e.steer=ne,e.yawRate=x+V-ee*(G-y),e.rollRate=b+H-U*(G-y),e.rollStep=S*(b+e.rollRate),e.yawStep=S*(x+e.yawRate),e.rollTorque=d,e.gyroRoll=E*(x+e.yawRate)*.5+O*(y+G)*.5}var el=new X(0,1,0),tl=new X(1,0,0),nl=e=>e.model===`cruiser`?1.13:1.02,rl=e=>Sc(hc(e).trail);function il(e,t,n){return new X(e.pitchRate,-e.yawRate-e.rollRate*Math.sin(t),e.rollRate*Math.cos(t)).applyAxisAngle(el,-n)}function al(e,t,n=new Y){let r=Math.sqrt(1+t*t),i=.5*e*r,a=-Math.sin(i)/r;return n.set(0,a,t*a,Math.cos(i))}function ol(e,t,n,r=new Y){return al(t,n,r).multiply(sl.setFromAxisAngle(tl,-e.angle))}var sl=new Y;function cl(e,t){return-(e.front?.arm??hc(e).front)+xc+rl(e)*(t-yc)}function ll(e,t,n){let r=cl(e,t.y),i=t.y;return t.y=0,t.z-=r,t.applyQuaternion(n),t.z+=r,t.y+=i,t}function ul(e,t,n=new X){let r=e[t];return n.set(0,yc+r.travel,-r.arm),t===`front`&&(n.z+=rl(e)*r.travel,ll(e,n,al(e.steer,rl(e),dl))),n}var dl=new Y;function fl(e){let t=e.steerRate||0;return new X(0,-t,-t*rl(e))}function pl(e,t,n){return n.clone().cross(new X(t.x,0,t.z-cl(e,t.y)))}function ml(e,t,n){let r=t<0?1:2;return e.support?.broken&r?0:pl(e,ll(e,new X(.36*t,nl(e),-.46),al(e.steer,rl(e),dl)),new X(0,-1,-rl(e))).dot(n)}function hl(e,t,n,r,i=0){let a=e.bike.front.head,o=a.yaw*Math.cos(e.rollRad),s=a.roll,c=a.moment-o*o*t.y-s*s*t.z,l=(i-o*n*t.y-s*r*t.z)/c,u=(n-o*l)*t.y,d=(r-s*l)*t.z;return{yaw:u,roll:d,steer:l,inverse:u*n+d*r+l*i}}function gl(e,t,n=1){e.yawRate+=t.yaw*n,e.rollRate+=t.roll*n,e.steerRate=(e.steerRate||0)+t.steer*n}var _l={arm:.318,fore:.348,leg:.423,calf:.443};function vl(e,t){let n=t<0?`L`:`R`,r=e.pegs?.[n]?.angle||0;return{x:t*(.219+.09*Math.cos(r)),y:.289+.09*Math.sin(r),z:e.model===`cruiser`?-.07:.118,r:.032,angle:r,key:n,side:t,span:.09}}var yl=()=>new X,bl=-.8,xl=e=>e.model===`cruiser`?.92:e.model===`dirt`?1.02:.99,Sl=()=>({shoulder:yl(),elbow:yl(),hand:yl(),hip:yl(),knee:yl(),ankle:yl()});function Cl(){return{L:Sl(),R:Sl(),pelvis:yl(),spine:yl(),neck:yl(),collar:yl(),skull:yl(),torso:yl(),head:yl()}}var wl=yl(),Tl=yl();function El(e,t,n,r,i,a,o,s){wl.subVectors(n,e);let c=Math.max(Math.abs(r-i)+1e-5,Math.min(r+i-1e-5,wl.length()));wl.normalize(),n.copy(e).addScaledVector(wl,c);let l=(r*r-i*i+c*c)/(2*c),u=Math.sqrt(Math.max(0,r*r-l*l));Tl.set(a,o,s),Tl.addScaledVector(wl,-Tl.dot(wl)).normalize(),t.copy(e).addScaledVector(wl,l).addScaledVector(Tl,u)}function eu(e,t=Cl(),n=!1){let r=e.bike,i=t.build=To(r),a=r.leanX||0,o=r.leanY||0,s=r.model===`cruiser`,c=xl(r),l=s?-.16:r.model===`sport`?.26:0,u=Math.min(.84,.43+l+(s?.2:.31)*o),d=e.weapon===`chain`&&e.aimLow,f=e.attackTimer>0&&(e.weapon!==`chain`||d)?e.attackSide*Math.sin(Math.PI*e.attackTimer/.34):0,p=-.225*a-(d?.39:.235)*f,m=Math.sin(p),h=Math.cos(p);t.pelvis.set(a*.04,c,.18-.052*o);let g=!n&&r.support;g&&t.pelvis.add(g.offset);let _=(_l.arm+_l.fore-.004)**2,v=al(r.steer,rl(r));for(let e of[-1,1])ll(r,t[e<0?`L`:`R`].hand.set(e*.36,nl(r),-.46),v);for(let n of[-1,1]){if(e.attackSide===n&&e.attackTimer>0||g?.broken&(n<0?1:2))continue;let r=t[n<0?`L`:`R`].hand,a=t.pelvis.x+n*i.shoulder*h-r.x,o=t.pelvis.y+n*i.shoulder*m-r.y,s=t.pelvis.z-r.z,c=e=>{let t=.43*Math.cos(e);return(a-m*t)**2+(o+h*t)**2+(s-.43*Math.sin(e))**2};if(c(u)<=_)continue;let l=u,d=1.18;for(let e=0;e<9;e++){let e=(l+d)/2;c(e)>_?l=e:d=e}u=d}let y=Math.cos(u),b=Math.sin(u);t.tuck=u,t.shift=p;let x=(e,n,r=0)=>e.copy(t.pelvis).addScaledVector(wl.set(-m*y,h*y,-b),n).addScaledVector(Tl.set(0,b,y),r);x(t.spine,.11),x(t.torso,.266),x(t.collar,.458),x(t.neck,.512),x(t.skull,.566),x(t.head,.684,-.031);for(let n of[-1,1]){let o=n<0?t.L:t.R;x(o.shoulder,.43),o.shoulder.x+=n*i.shoulder*h,o.shoulder.y+=n*i.shoulder*m,o.hip.copy(t.pelvis),o.hip.x+=n*i.hip-a*.024,o.hip.y-=.022;let s=e.attackSide===n&&e.attackTimer>0?Math.sin(Math.min(1,e.attackTimer/.34)*Math.PI):0,c=e.kickSide===n&&e.kickTimer>0?Math.sin(Math.min(1,e.kickTimer/.32)*Math.PI):0;if(o.hand.x+=n*.62*s,o.hand.y+=.25*s,o.hand.z+=.32*s,s&&e.weapon===`chain`){let t=Math.PI*(1-e.attackTimer/.34);d?(o.hand.x+=n*(.2*s-.26*Math.sin(t*2)),o.hand.y+=.02*Math.sin(t*2)-.13*s):(o.hand.x-=n*.29*Math.sin(t*2),o.hand.y+=.36*Math.sin(t*2)),o.hand.z-=.18*s}s&&e.aimLow&&e.weapon!==`chain`&&(o.hand.y-=.4*s);let l=vl(r,n);if(o.ankle.set(l.x+n*.69*c,l.y+l.r+.069+.004+.28*c,l.z-.22*c),o.toePitch=0,r.feet&&!c&&!(g?.broken&(n<0?4:8))){let e=n<0?`left`:`right`,t=r.feet[e+`Reach`],i=Math.min(1,3.5*t),a=Math.max(0,(t-.26)/.74);o.ankle.x+=i*(n*r.feet.width-o.ankle.x),o.ankle.y=r.feet[e+`Y`],o.ankle.z+=i*(.12-o.ankle.z),o.toePitch=bl*a}g?.broken&(n<0?1:2)&&o.hand.add(g.offset),g?.broken&(n<0?4:8)&&o.ankle.add(g.offset),El(o.shoulder,o.elbow,o.hand,_l.arm,_l.fore,n*(.78+.6*Math.abs(a)),-.67,1),El(o.hip,o.knee,o.ankle,_l.leg,_l.calf,n*.31,0,-1)}return t}var tu={arm:[[-.2,20,24,0,2],[-.14,64,70,0,2],[0,83,86,0,2],[.17,82,87,0,2],[.2,79,87,0,3],[.23,78,85,0,3],[.24,75,81,0,1],[.34,71,77,-2],[.5,71,79,-6],[.68,64,71,-2],[.79,58,63,4,1],[.82,62,64,4],[.89,59,64,5],[1,61,63,3,1],[1.12,47,47,0,1],[1.16,21,23,0,1]],fore:[[-.12,27,27,0,1],[-.07,54,58,4,1],[0,63,67,4,1],[.17,68,72,3],[.31,64,69,0],[.44,59,62,0],[.49,58,61,0,1],[.5,59,62,0,1],[.54,64,67,0,2],[.61,63,65,0,2],[.63,60,63,0,1],[.79,53,56,0,1],[.82,54,58,0,3],[.85,54,57,0,3],[.88,49,51,0,1],[1,43,46,0,1],[1.06,32,34,0,1]],leg:[[-.14,56,57,0],[-.06,92,97,0],[.03,97,106,0],[.23,96,108,-5],[.44,89,100,-6],[.62,76,87,-7],[.68,71,82,-4,1],[.71,75,85,-3],[.75,70,79,0,1],[.78,74,84,0],[.81,73,80,0,3],[.84,76,84,-3,3],[.86,78,87,-4,2],[.99,78,89,-6,2],[1.09,62,68,-7,1],[1.15,30,36,0,1]],calf:[[-.12,36,39,0],[-.04,64,68,0],[0,72,76,0],[.12,71,80,5],[.24,74,83,9],[.32,74,81,8,1],[.34,77,83,7,2],[.4,76,83,6,2],[.42,71,78,5,1],[.5,69,74,4,1],[.67,60,66,1,1],[.73,58,64,0,3],[.76,58,64,0,3],[.78,55,62,0,1],[.87,51,59,0,1],[.92,57,62,0,1],[1.05,52,57,0,1]]},nu=()=>new K({vertexColors:!0,roughness:.58,metalness:.08}),ru=new Z(0xf3edda),iu=new Z(1053723),au=new Z(3423047);function ou(e,t,n,r=0){let i=r===2?.5:0,a=r===1?.5:1,o=tu[e].filter(([e])=>(!i||e>=i)&&(a===1||e<=a));r===1&&o.push([.511,o.at(-1)[1]*.91,o.at(-1)[2]*.91,0,1]),r===2&&o.unshift([.489,o[0][1]*.91,o[0][2]*.91,0,1]);let s=_l[e],c=n.profile?.outfit,l=(n.build??wo).girth[e],u=e===`arm`||e===`fore`,d=c===`club`||c===`road`,f=new Z(u?n.colors?.coat:n.colors?.jeans),p=f.clone().multiplyScalar(1.19),m=f.clone().multiplyScalar(.76),h=new Z(n.colors?.skin),g=new Z(n.colors?.accent),_=h.clone().multiplyScalar(1.11),v=new Z(9925718),y=[n.leather.color,iu,n.paint.color,ru],b=[],x=[],S=[];n.colors&&(y[0]=f,y[2]=g);for(let[n,r,C,w,T=0]of o){let o=b.length/3;for(let E=0;E<16;E++){let D=E*2*Math.PI/16,O=Math.cos(D),k=Math.sin(D),A=e===`fore`||e===`calf`,j=1+(l-1)*(A?Math.min(1,2*(1-Math.min(n,1))):1);b.push(O*r*.001*j,((i+a)/2-n)*s,(k*C*j+w)*.001);let M=t===`L`?-O:O,N=M<-.35&&T>=2?iu:!T&&M>.88?au:y[T];if(d&&(N=e===`calf`&&n>.37||e===`fore`&&n>.73?T===3?g:iu:u&&c===`club`?k>.7?_:h:!u&&M>.98?v:T===1||M<-.9?m:M>.66?p:f),x.push(N.r,N.g,N.b),o){let e=o+E,t=o+(E+1)%16;S.push(e-16,t-16,e,t-16,t,e)}}}let C=b.length/3-16;for(let e=1;e<15;e++)S.push(0,e+1,e,C,C+e,C+e+1);let w=new Te;return w.setAttribute(`position`,new dt(b,3)),w.setAttribute(`color`,new dt(x,3)),w.setIndex(S),w.computeVertexNormals(),w}var su=new X;function cu(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;su.copy(t),su[r]=0,su.normalize();let l=.5*o/(o+s),u=1-su.angleTo(e)/c;return Math.sign(su[n])===1?u*l:s/(o+s)+l+l*(1-u)}var lu=class e extends it{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new X,c=new X,l=new X(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new X,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=cu(m,c,`z`,`y`,i,n),f[a+1]=1-cu(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-cu(m,c,`z`,`y`,i,n),f[a+1]=1-cu(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-cu(m,c,`x`,`z`,i,e),f[a+1]=cu(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-cu(m,c,`x`,`z`,i,e),f[a+1]=1-cu(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-cu(m,c,`x`,`y`,i,e),f[a+1]=1-cu(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=cu(m,c,`x`,`y`,i,e),f[a+1]=1-cu(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function uu(e,t,n,r=.06){return new lu(e,t,n,2,r)}function du(){let e=document.createElement(`canvas`);e.width=e.height=64;let t=e.getContext(`2d`),n=t.createRadialGradient(32,32,0,32,32,32);return n.addColorStop(0,`#03060bea`),n.addColorStop(.52,`#03060b9c`),n.addColorStop(1,`#03060b00`),t.fillStyle=n,t.fillRect(0,0,64,64),new ct(e)}function fu(e,t,n){let r=new G(new re(t,n),new ie({map:e,transparent:!0,depthWrite:!1}));return r.rotation.x=-Math.PI/2,r.position.y=.035,r}function pu(e,t,n,r,i,a){let o=new G(t,n);return o.position.set(r,i,a),e.add(o),o}function mu(e,t,n){let r=new te,i=new K({color:0xf4edd4,roughness:.4}),a=new K({color:1053984,roughness:.52}),o=_o(n),s=Co(o),c=function(e,t){let n=vo(e,`paint`),r=n===null?t.color.getHex():n;return{skin:vo(e,`skin`),coat:{club:3497082,leathers:2435376,road:7551016,enduro:r}[e.outfit],jeans:{club:2571610,leathers:2435376,road:3490648,enduro:4935766}[e.outfit],accent:r}}(o,t),{pelvis:l,neck:u}=s.girth,d=Cl(),f={},p=new X(0,-1,0),m=new X,h={leather:e,paint:t,material:nu(),bones:f,profile:o,build:s,colors:c},g=new te,_=new te;g.add(fc(h)),_.add(pc(h)),r.add(g,_);let v=new K({color:c.skin,roughness:.86}),y=pu(r,new ut(.067*u,.084*u,.16,14),o.helmet===`full`?a:v,0,0,0),b=new K({color:c.jeans,roughness:.75}),x=h.hips=pu(r,uu(.384*l,.194,.248*l,.078),b,0,0,0);pu(x,uu(.39*l,.057,.251*l),a,0,.058,0);function S(e,t){let n=new te;return pu(n,ou(e,t,h),h.material,0,0,0),r.add(n),n}for(let n of[`L`,`R`]){let o=n===`L`?-1:1,s=S(`arm`,n),c=S(`fore`,n),l=S(`leg`,n),u=S(`calf`,n),d=pu(r,uu(.124,.113,.148,.05),a,0,0,0);pu(d,uu(.105,.042,.098,.018),t,0,.043,-.018),pu(d,uu(.044,.065,.092,.02),e,-o*.056,-.008,.017);let p=pu(r,uu(.141,.146,.308,.046),a,0,0,0);pu(p,uu(.147,.039,.313,.018),e,0,-.058,0),pu(p,uu(.023,.059,.104),i,o*.068,.006,.065),f[n]={upper:s,fore:c,thigh:l,shin:u,hand:d,boot:p}}function C(e,t,n){e.position.lerpVectors(t,n,.5),e.quaternion.setFromUnitVectors(p,m.subVectors(n,t).normalize())}let w={pelvis:x,torso:g,head:_,neck:y};for(let e of[`L`,`R`]){let t=f[e];w[`arm`+e]=t.upper,w[`fore`+e]=t.fore,w[`leg`+e]=t.thigh,w[`calf`+e]=t.shin}let T=ac(r,null,w);return{rider:r,torso:g,neck:y,head:_,fit:function(e,t){t?t(d,s):eu(e,d),x.position.copy(d.pelvis),g.position.copy(d.torso),g.rotation.set(-d.tuck,0,d.shift,`ZXY`),y.position.copy(d.neck),y.quaternion.copy(g.quaternion),_.position.copy(d.head),_.rotation.set(-d.tuck*.19,0,d.shift*.7);for(let e of[`L`,`R`]){let{upper:t,fore:n,thigh:r,shin:i,hand:a,boot:o}=f[e],{shoulder:s,elbow:c,hip:l,knee:u,ankle:p}=d[e];C(t,s,c),C(n,c,d[e].hand),C(r,l,u),C(i,u,p),a.position.copy(d[e].hand),o.position.copy(p),o.rotation.x=d[e].toePitch,o.position.y+=.068*Math.sin(o.rotation.x),o.position.z-=.068*Math.cos(o.rotation.x)}return T(e,d),d},suit:h,armL:f.L.hand,armR:f.R.hand}}var hu=e=>document.getElementById(e),gu={leathers:`Race suit`,club:`Denim vest`,road:`Leather jacket`,enduro:`Enduro jersey`,full:`Full face`,jet:`Open face`,steel:`Steel half`,bare:`No helmet`,clean:`Clean shaven`,hawk:`Mohawk`,bike:`Match bike`,fair:`Fair`};function _u(e,t){return e===`beard`&&t===`full`?`Full beard`:gu[t]||t[0].toUpperCase()+t.slice(1)}function vu(e,t){e.tuck=e.shift=0,e.pelvis.set(0,.97,0),e.torso.set(0,1.236,0),e.neck.set(0,1.482,0),e.head.set(0,1.634,-.031);for(let n of[-1,1]){let r=n<0?e.L:e.R,i=t.shoulder;r.shoulder.set(i*n,1.4,0),r.elbow.set(n*(i+.072),1.091,.026),r.hand.set(n*(i+.072),.753,-.068),r.hip.set(n*(.117+.022*(t.girth.pelvis-1)),.949,0),r.knee.set(n*.147,.528,-.048),r.ankle.set(n*.162,.089,0)}}function yu({open:e,get:t,apply:n}){let r=hu(`rider-room`),i=hu(`rider-form`),a=hu(`rider-photo`),o=r.querySelector(`.rider-scroll`),s=Array.from(r.querySelectorAll(`[data-sheet]`)),c={},l={},u=[],d,f,p,m=`build`,h=!1,g,_=0;function v(e){let t=document.createElement(`div`);return t.className=`rider-fields`,o.append(t),c[e]=t}function y(e,t,n,r=po[n]){let i=document.createElement(`fieldset`),a=document.createElement(`legend`);a.textContent=t,i.append(a);let o=document.createElement(`div`);o.className=mo[n]?`rider-paints`:`rider-choices`;for(let[e,t]of r.entries()){let r=document.createElement(`button`);r.type=`button`,r.dataset[n]=t;let i=_u(n,t);if(r.setAttribute(`aria-label`,i),r.title=i,mo[n]){let t=document.createElement(`span`);t.style.background=mo[n][e]===null?`linear-gradient(130deg,#e4c779 0 50%,#2a4561 50%)`:`#`+mo[n][e].toString(16).padStart(6,`0`),r.append(t),n===`skin`&&r.append(i)}else r.textContent=i;r.onclick=()=>{n===`preset`?Object.assign(d,go[t]):d[n]=t,w()},u.push({btn:r,key:n,value:t}),o.append(r)}i.append(o),e.append(i)}function b(e,t,n,r){let i=document.createElement(`label`);i.className=`rider-slider`;let a=document.createElement(`input`);a.type=`range`,a.min=r,a.max=100,a.id=`rider-`+n,a.oninput=()=>{d[n]=a.valueAsNumber,w()},i.append(t,a),e.append(i),l[n]=a}let x=v(`build`);y(x,`Build`,`preset`,Object.keys(go)),b(x,`Body size`,`bulk`,-100),b(x,`Muscle`,`muscle`,0),y(x,`Skin`,`skin`);let S=v(`face`);y(S,`Hair`,`cut`),y(S,`Facial hair`,`beard`),y(S,`Hair color`,`hair`),y(S,`Eyes`,`eyes`);let C=v(`kit`);y(C,`Outfit`,`outfit`),y(C,`Helmet`,`helmet`),y(C,`Accent`,`paint`);function w(){for(let{btn:e,key:t,value:n}of u){let r=t===`preset`?Object.entries(go[n]).every(([e,t])=>d[e]===t):d[t]===n;e.setAttribute(`aria-pressed`,String(r))}for(let[e,t]of Object.entries(l))t.value=d[e];let e=++_;requestAnimationFrame(()=>{e===_&&function(){if(!p)return;let e=m===`face`?{...d,helmet:`bare`}:d;hu(`rider-weight`).textContent=Co(d).kg.toFixed(1)+` kg`,p.dress(e,f,h)}()})}function T(e){h=e,hu(`rider-zoom`).textContent=e?`Full view`:`Face view`,p?.zoom(h)}function E(e){m=e;for(let t of s)t.setAttribute(`aria-pressed`,String(t.dataset.sheet===e));for(let[t,n]of Object.entries(c))n.hidden=e!==t;o.scrollTop=0,T(e===`face`),w()}for(let e of s)e.onclick=()=>E(e.dataset.sheet);function D(){++_,p?.close(),p=null,g=null}return hu(`rider-left`).onclick=()=>p.turn(-Math.PI/3),hu(`rider-right`).onclick=()=>p.turn(Math.PI/3),hu(`rider-zoom`).onclick=()=>T(!h),hu(`rider-reset`).onclick=()=>{d=_o(),w()},a.onpointerdown=e=>{g={id:e.pointerId,x:e.clientX},a.setPointerCapture(e.pointerId)},a.onpointermove=e=>{g?.id===e.pointerId&&(p?.turn((g.x-e.clientX)*Math.PI*2/a.clientWidth),g.x=e.clientX)},a.onlostpointercapture=()=>{g=null},hu(`rider-close`).onclick=()=>r.close(),r.onclose=()=>{r.open||D()},i.onsubmit=e=>{e.preventDefault(),r.close(),D(),n(_o(d))},e.onclick=()=>{let{current:e,color:n,racing:i}=t();if(d=_o(e),f=n,hu(`rider-apply`).textContent=i?`Save & restart`:`Save rider`,r.showModal(),s[0].focus(),!p){let e=a.cloneNode(!1);for(let t of[`onpointerdown`,`onpointermove`,`onlostpointercapture`])e[t]=a[t];a.replaceWith(e),a=e,p=function(e){let t=new Se({canvas:e,antialias:!0,alpha:!0}),n=new ye,r=new fe(24,1,.01,20);t.setPixelRatio(Math.min(devicePixelRatio||1,2)),t.setClearColor(0,0);let i=(e,t,r,i,a)=>{let o=new he(e,t);o.position.set(r,i,a),n.add(o)};n.add(new ce(0xe2edff,0xffdcc5,1.35)),i(0xffe9d4,2.04,4,5,-5),i(0xb1dcff,2.76,-3,2.5,1.8),i(0xffca87,1.42,1,1,3);let a=du(),o=fu(a,1.3,.89);o.position.y=.004,n.add(o);let s,c=!1,l=.34,u=()=>{if(!s)return;n.remove(s);let e=new Set,t=new Set;s.traverse(n=>{n.geometry&&e.add(n.geometry),n.material&&t.add(n.material)});for(let t of e)t.dispose();for(let e of t)e.dispose();s=null};function d(){let i=e.clientWidth,a=e.clientHeight;if(!s||!i||!a||!e.isConnected)return;let o=r.aspect=i/a,u=Math.max(c?.695:2.24,(c?.49:.98)/o)/.425;(Math.abs(e.width-i*t.getPixelRatio())>=1||Math.abs(e.height-a*t.getPixelRatio())>=1)&&t.setSize(i,a,!1);let d=c?1.588:.95;r.position.set(0,d+(c?.065:.29),-u),r.lookAt(0,d-.065,0),r.updateProjectionMatrix(),s.rotation.y=l,t.render(n,r)}let f=new ResizeObserver(d);return f.observe(e),{turn(e){l+=e,d()},zoom(e){c=e,d()},dress(e,t,r){u();let i=mu(new K({color:2040877}),new K({color:t}),e);s=i.rider,i.fit(null,vu),s.visible=!0,n.add(s),c=r,d()},close(){f.disconnect(),u(),o.geometry.dispose(),o.material.dispose(),a.dispose(),t.dispose(),t.forceContextLoss()}}}(a)}E(`build`)},{room:r,dismiss:D}}var bu={tail:{bit:1,mass:6,label:`tail`,center:[0,.85,.65]},pannierL:{bit:2,mass:7,label:`left case`,center:[-.43,.74,.68],size:[.29,.42,.64],mount:[-.25,.77,.64]},pannierR:{bit:4,mass:7,label:`right case`,center:[.43,.74,.68],size:[.29,.42,.64],mount:[.25,.77,.64]},topBox:{bit:8,mass:5,label:`top box`,center:[0,1.1,.84],size:[.74,.29,.38],mount:[0,.97,.79]}},xu=[`pannierL`,`pannierR`],Su=[...xu,`topBox`];function Cu(e){return e===`tour`?Su:e===`adventure`?xu:wu}var wu=[],Tu=e=>e===`tour`?65:e===`adventure`?55:0;function Eu(e){let t=e?.damage?.lost||0;return e?.model===`tour`&&e.luggage&&t&bu.tail.bit&&(t|=bu.topBox.bit),e?.luggage||(e?.model===`tour`&&(t|=14),e?.model===`adventure`&&(t|=6)),t}function ed(e){if(!e?.luggage)return wu;let t=Eu(e);return t?Cu(e.model).filter(e=>!(t&bu[e].bit)):Cu(e.model)}var td=(e,t)=>bu[t].mass+(e.cargo?.[t]?.mass||0);function nd(e,t){let n={},r=0;for(let i of ed(e))t?.[i]&&(n[i]=t[i],r+=t[i].mass);e.packing=(e.packing??0)+1,e.cargo=n,e.payload=r,e.inertia=null}function rd(e,t){return e.mass-ad(Eu(t))+(t?.payload||0)}var id=Array.from({length:16},(e,t)=>Object.values(bu).reduce((e,n)=>e+(t&n.bit?n.mass:0),0));function ad(e=0){return id[e]}function od(e,t){e.damage.lost&bu[t].bit||(e.damage.lost|=bu[t].bit,t===`tail`&&e.luggage&&e.model===`tour`&&(e.damage.lost|=bu.topBox.bit),nd(e,e.cargo))}function sd({size:e}){let t=[],n=Math.min(...e)*.44,r=e.map(e=>e/2-n),i=r.map(e=>Math.max(1,Math.ceil(2*e/(1.25*n))));for(let e=0;e<=i[0];e++)for(let a=0;a<=i[1];a++)for(let o=0;o<=i[2];o++){let s=[e,a,o].map((e,t)=>(2*e/i[t]-1)*r[t]);t.push({localPos:s,radius:n,mass:1})}return t}function cd(e,t){let[n,r]=e===`topBox`?[.003,5e-4]:[.004,7e-4];return 2*Math.PI*((n-.9382*r)/2)**2*t/Math.sqrt(3)}var ld={};for(let e of Su){let t=bu[e],[n,r,i]=t.center;ld[e]=sd(t).filter(({localPos:[e,t]})=>e*n>=0&&t<0).map(({localPos:[e,t,a],radius:o})=>[n+e,r+t,i+a,o])}function ud(e,t,n,r){let i=-1,a=()=>e.bike,o=n=>n===`fist`||Object.hasOwn(t,n)&&e.ownedUpgrades.has(n),s=e=>({id:e,mass:n(t[e].matKey)*t[e].volume}),c=()=>`luggage:`+a().model,l=()=>e.ownedUpgrades.has(c()),u=()=>!!(e.dead||e.wrecked||e.busted||e.crash||e.wipeoutTimer||e.snag||e.attackTimer>0);function d(t,n){let r=a(),i={...r.cargo};if(u()||!ed(r).includes(t))return!1;if(n){if(!o(n)||n===`fist`||e.weapon===n||Object.values(i).some(e=>e.id===n))return!1;i[t]=s(n)}else delete i[t];return nd(r,i),!0}function f(t){let n=a(),o={...n.cargo},c=ed(n),l=c.find(e=>o[e]?.id===t)||c.find(e=>!o[e]);return l&&(e.weapon===`fist`?delete o[l]:o[l]=s(e.weapon),i=c.indexOf(l)),nd(n,o),r(t),!0}return{change:function(t){let n=a(),r=Tu(n.model);if(!r||u()||typeof t!=`boolean`)return!1;if(t&&!l()){if(e.cash<r)return!1;e.cash-=r,e.ownedUpgrades.add(c())}return n.luggage=t,nd(n,n.cargo),i=-1,!0},stow:d,select:function(t){return u()||!o(t)?!1:e.weapon===t||f(t)},cycle:function(){if(u())return!1;let e=a(),t=ed(e);for(let n=1;n<=t.length;n++){let r=e.cargo[t[(i+n)%t.length]];if(r)return f(r.id)}return!1},locked:u,owned:l,snapshot:function(){let t=a(),n={};for(let e of ed(t))t.cargo[e]&&(n[e]=t.cargo[e].id);return{weapon:e.weapon,luggage:t.luggage,lost:t.damage.lost,cargo:n}},restore:function(e={},t=`fist`){let n=a();n.luggage=!!Tu(n.model)&&e.luggage===!0&&l();let s=1+(Cu(n.model).length===3?14:Cu(n.model).length===2?6:0);n.damage.lost=(Number.isInteger(e.lost)?e.lost:0)&(l()?s:1),n.damage.lost&1&&n.model===`tour`&&l()&&(n.damage.lost|=8);let c=e.weapon??t;r(o(c)?c:`fist`),i=-1,nd(n,{});for(let t of ed(n)){let n=e.cargo?.[t];n&&d(t,n)}}}}var dd=`ulg-road-gash:garage:1`;function fd(e,t,n){let r=Sc(t.trail),i=Tc(r,e.steer),a=Math.cos(n),o=Math.sin(n),s=-xc*i.z,c=xc*(1+i.x)/(1+r*r),l=-r*c,u=e.front,d=e.rear;u.bankX=u.bankY=u.bankRise=d.bankX=d.bankY=d.bankRise=0,u.hubX=s,u.hubY=l,u.hubZ=c,u.toe=Math.atan2(-i.z,-i.x*a+o*i.y),u.camber=Math.asin(Math.max(-1,Math.min(1,-o*i.x-a*i.y)));let f=Math.sin(u.camber),p=Math.cos(u.camber),m=Math.cos(u.toe),h=Math.sin(u.toe),g=yc-vc,_=s*a-l*o+g*f*m,v=s*o+l*a-g*p-vc,y=c-xc+g*f*h;u.patchX=_-yc*o,u.patchZ=y+xc+r*u.travel,u.rise=v+g*a+vc,u.steerX=r*v-a*y,u.steerY=-r*_-o*y,u.steerZ=o*v+a*_,d.toe=0,d.camber=n,d.patchX=-vc*o,d.patchZ=d.rise=0}function pd(e,t,n,r,i){let a=Math.cos(n),o=Math.sin(n),s=t.grade??t.slope,c=s*a+t.cross*o,l=t.cross*a-s*o,u=Math.hypot(1,c),d=Math.hypot(u,l),f=vc*l/d,p=f*Math.cos(e.toe),m=f*Math.sin(e.toe),h=vc*(1-u/d);if(e.patchX+=p,e.patchZ+=m,e.bankX=p,e.bankY=h,e.bankRise=vc*(d-u),e.arm>0){let t=Math.sin(r),n=Math.cos(r);e.steerX+=i*h-n*m,e.steerY-=i*p+t*m,e.steerZ+=t*h+n*p}}function md(e,t,n,r){let i=Math.cos(t),a=Math.sin(t),o=n.grade??n.slope,s=o*i+n.cross*a,c=n.cross*i-o*a,l=e.camber-Math.atan2(c,Math.hypot(1,s)),u=Math.sin(l);e.rollingRadius=yc-vc+vc*Math.cos(l);let d=e.load/25e4,f=2*Math.sqrt(d*Math.sqrt(yc/vc)/Math.PI),p=Math.abs(e.rollingRadius*e.omega)*r,m=e.treadDeflection||0;e.treadDeflection=d>0?m+(u-m)*-Math.expm1(-p/f):0}function hd(e,t){let n=e.bike,r=n.heading,i=r+(t.toe||0),a=Math.cos(i),o=Math.sin(i),s=Math.sin(r),c=Math.cos(r),l=t.camber||0,u=yc-vc,d=(t.patchX||0)-(t.bankX||0)-u*Math.sin(l)*Math.cos(t.toe||0),f=t.arm-(t.patchZ||0)+u*Math.sin(l)*Math.sin(t.toe||0),p=f*s+d*c,m=d*s-f*c,h=u*(1-Math.cos(l)),g=e.lateralVel+t.arm*n.yawRate*c+(t.hubForward||0)*o+(t.hubSlip||0)*a,_=-e.speedMs+t.arm*n.yawRate*s-(t.hubForward||0)*a+(t.hubSlip||0)*o;return{angle:i,c:a,s:o,x:p,y:t.y-h,z:m,vx:g,vz:_,rise:h,camber:l}}var gd=36,_d=()=>new Float64Array(gd);function vd(e,t,n){for(let r=0;r<gd;r+=6)for(let i=0;i<6;i++){let a=0;for(let e=0;e<6;e++)a+=t[r+e]*n[e*6+i];e[r+i]=a}return e}function yd(e,t){for(let n=0;n<6;n++)for(let r=0;r<6;r++)e[r*6+n]=t[n*6+r];return e}function bd(e,t){let n=t.length/6;for(let r=0;r<6;r++){let i=r;for(let t=r+1;t<6;t++)Math.abs(e[t*6+r])>Math.abs(e[i*6+r])&&(i=t);if(r!==i){for(let t=r;t<6;t++){let n=e[i*6+t];e[i*6+t]=e[r*6+t],e[r*6+t]=n}for(let e=0;e<n;e++){let a=t[i*n+e];t[i*n+e]=t[r*n+e],t[r*n+e]=a}}let a=1/e[r*6+r];for(let t=r;t<6;t++)e[r*6+t]*=a;for(let e=0;e<n;e++)t[r*n+e]*=a;for(let i=0;i<6;i++)if(r!==i){let a=e[i*6+r];for(let t=r;t<6;t++)e[i*6+t]-=a*e[r*6+t];for(let e=0;e<n;e++)t[i*n+e]-=a*t[r*n+e]}}return t}function xd(e,t,n,r){let i=e.slice(),a=_d(),o=_d(),s=_d(),c=_d(),l=_d(),u=_d(),d=_d();for(let e=0;e<6;e++){o[e*6+e]=n[e]**2;for(let n=0;n<6;n++)a[e*6+n]=t[e]*t[n]}for(let e=0;e<18;e++){vd(d,a,o);for(let e=0;e<gd;e+=7)d[e]++;s.fill(0);for(let e=0;e<gd;e+=7)s[e]=1;let e=vd(c,i,bd(d,s));vd(d,yd(u,i),vd(l,o,vd(d,s,i)));let t=0;for(let e=0;e<gd;e++)t=Math.max(t,Math.abs(d[e])),o[e]+=d[e];if(t<1e-8)break;vd(d,vd(l,e,a),u);for(let e=0;e<gd;e++)a[e]+=d[e];vd(d,e,i),i.set(d)}let f=new Float64Array(6),p=new Float64Array(7),m=1;for(let e=0;e<6;e++){for(let n=0;n<6;n++)f[e]+=t[n]*o[n*6+e];m+=f[e]*t[e]}for(let t=0;t<6;t++)for(let n=0;n<6;n++)p[t]+=f[n]*e[n*6+t]/m;r&&r(p);for(let n=0;n<6;n++)for(let r=0;r<6;r++)d[n*6+r]=+(n===r)-e[n*6+r]+t[n]*p[r];return p[6]=1/bd(d,t.slice())[2],p}var Sd=[2,3,4,5,6,8,10,12,15,20,25,30,35,40,50,60,75,90],Cd=[13,33,683,40,90,1],wd=new WeakMap;function Td(e,t,n,r,i,a,o,s,c){let l=e.front,u=e.rear,d=t.trail,f=Sc(d),p=-u.arm/(l.arm-u.arm),m=n*9.81,h=m*p,g=m-h,_=l.inertia*c/yc,v=_+u.inertia*c/yc,y=t.height,b=(e,t)=>o?wc(a,e.mass,(i+r)/2):Cc(a,n,e.arm,i,c,s*t),x=b(l,h),S=b(u,g),C=new Float64Array(36),w=new Float64Array(6),T=new Float64Array(7);for(let e=0;e<7;e++){T[e]=1;let[t,o,s,p,b,E,D]=T;T[e]=0;let O=t+y*p-a*c*o/2,k=s-b*f,A=-(O+l.arm*o-c*b-(d+a*c/2)*E)/x-bc*h*k,j=-(O+u.arm*o)/S-bc*g*s,M=l.arm*A+u.arm*j,N=d-f*vc,P=(A+j)*y+m*(y-vc)*s-h*N*b,F=D-d*A-N*h*k,I={yawRate:o,rollRate:p,steer:b,steerRate:E};Ec(I,a,1,0,f,l.head,r,i,_,v,M,P,F,65,14,1/0);let L=[t+(A+j)*a/n-c*I.yawStep,I.yawRate,s+I.rollStep,I.rollRate,I.steer,I.steerRate];if(e===6)w.set(L);else for(let t=0;t<6;t++)C[6*t+e]=L[t]}return{A:C,B:w}}var Ed=(e,t,n)=>Math.min(n,Math.max(t,e));function ef(e){return vc*(1-Math.cos(e))}function tf(e,t,n,r,i,a){let o=e.bike,s=e.rollRad,c=Math.cos(s),l=Math.sin(s),u=To(o).kg/n*(.04*o.leanX+.204*Math.sin(.225*o.leanX)+(o.support?.offset.x||0)),d=t.height-.075*o.leanY,f=d*l-u*c,p=o.lateralMass===void 0?f:o.centreHeight*l-o.lateralMass*c;o.lateralMass=u,o.centreHeight=d;let m=f-vc*l,h=(d-vc)*c+vc+u*l,g=h*o.rollRate+(f-p)/r,_=.5*(e.speedMs*Math.cos(o.heading)+e.lateralVel*Math.sin(o.heading))*r,v=o.front,y=o.rear,b=o.steerRate||0,x=y.hubSlip=g-(y.bankY||0)*o.rollRate-_*o.yawRate,S=y.hubForward=h*o.pitchRate-(m+(y.bankX||0))*o.yawRate,C=x+((y.bankY||0)-(v.bankY||0))*o.rollRate+(v.steerX-_)*b+(v.arm-v.patchZ)*o.yawRate,w=S-v.steerZ*b-(v.patchX-y.patchX)*o.yawRate,T=Math.cos(v.toe),E=Math.sin(v.toe);return v.hubSlip=C*T-w*E-v.arm*o.yawRate,v.hubForward=w*T+C*E,o.rollArm=h,o.sideArm=m,md(o.front,o.heading+o.front.toe,i,r),md(o.rear,o.heading,a,r),p}function nf(e,t,n){let r=Ed(Math.abs((e.rollingRadius||.34)*e.omega)/Math.max(2.5,Math.abs(n)),-1,1),i=bc*e.load*t*r*(e.treadDeflection||0);return(e.hubSlip||0)+i}function rf(e,t,n,r,i,a,o,s,c,l,u,d,f){let p=e.bike,m=p.front,h=p.rear,g=m.inertia*m.omega,_=g+h.inertia*h.omega,v=Sc(t.trail),y=Math.hypot(e.speedMs,e.lateralVel),b=r.countersteer&&a!==0,x=Ed((1.75-y)/.75,0,1),S=Math.cos(e.rollRad),C=Math.sin(e.rollRad),w=m.fy*Math.cos(p.heading)-m.fx*Math.sin(p.heading),T=l*(p.rollArm-(h.bankY||0))+w*((h.bankY||0)-(m.bankY||0))+(m.load+h.load)*(p.sideArm+(h.bankX||0))+m.load*(m.patchX-h.patchX)+(p.feet?.moment||0),E=function(e,t,n){let r=e.fy*t-e.fx*n,i=e.fx*t+e.fy*n;return r*e.steerX+e.load*e.steerY-i*e.steerZ}(m,Math.cos(p.heading),Math.sin(p.heading)),D=2-Number(!!(p.support?.broken&1))-Number(!!(p.support?.broken&2)),O=i?.32*D*To(p).kg*9.81*.225:0,k=0;if(!i||b)p.effort=0,i&&(k=35*a);else{let r=Ed(y,3,80),i=Math.atan(.63*(e.frictionCoeff||.72)),l=Math.min(i,Math.atan(.53*y*y/((m.arm-h.arm)*9.81))),u=function(e,t,n,r,i,a,o,s,c){let l=wd.get(t);l||wd.set(t,l=[]);let u=e.front,d=e.rear,f;for(let e=0;e<l.length;e++){let t=l[e];if(t.h===o&&t.native===s&&t.mass===r&&t.rollI===i&&t.yawI===a&&t.arm===u.arm&&t.grip===c&&t.front===u.inertia&&t.rear===d.inertia&&t.head===u.mass&&t.swing===d.mass&&t.rearArm===d.arm){f=t,e&&l.unshift(l.splice(e,1)[0]);break}}f||(f={h:o,native:s,mass:r,rollI:i,yawI:a,grip:c,arm:u.arm,rearArm:d.arm,head:u.mass,swing:d.mass,front:u.inertia,rear:d.inertia,rows:[],gains:new Float64Array(7)},l.length>=12&&l.pop(),l.unshift(f));let p=0;for(;p<Sd.length-2&&n>Sd[p+1];)p++;let{rows:m,gains:h}=f;for(let n=p;n<=p+1;n++)if(!m[n]){let{A:l,B:u}=Td(e,t,r,i,a,o,s,c,Sd[n]);m[n]=xd(l,u,Cd,e=>{let t=Sd[n];e[0]*=(s?2.52:1.42)*Math.min(1,Math.max(0,(t-12)/10)),e[1]=e[0]*(d.arm-t*o/2),e[3]*=1.5+Math.max(0,Math.min(1,(9-Sd[n])/4)),e[4]+=Math.min(240,30+Math.max(0,(Sd[n]-5)*20));let r=Math.min(1,Math.max(0,(Sd[n]-10)/12));e[4]*=1+.13*r,e[5]*=.8-.44*r})}let g=Math.min(1,Math.max(0,(n-Sd[p])/(Sd[p+1]-Sd[p])));for(let e=0;e<7;e++)h[e]=m[p][e]+(m[p+1][e]-m[p][e])*g;return h}(p,t,y,n,s,c,o,d,f),g=d?Ed((y-16)/12,0,1):0,_=u[2]*(1-.14*g),v=u[3]*(1-.31*g),b=u[4]*(1+.84*g),x=u[5]*(1-.6*g),S=u[6]*(1-.16*g),C=O*Math.max(.47+.53*r/(15+r),Math.min(1,(12-y)/6)),w=e.rollRad+a*l*(1-.01*g),T=(1+.85*g)*(w*e.rollRad>0?Math.max(.8*O,C):C),E=Ed(-S*w,-T,T),D=1260*(1+.95*g)*o;k=(p.effort=Ed(E,(p.effort||0)-D,(p.effort||0)+D))+(h.load>10?Ed(-u[0]*(h.sideSlip||0),-.5*O,.5*O):0)*(1+g*(.7-.89*Math.abs(a)))-(_-S)*e.rollRad-v*p.rollRate-b*p.steer-x*p.steerRate}let A=255*.32*a-123*p.steer,j=Ed((1-x)*k+x*A,-O,O);return p.steerTorque=j,Ec(p,o,S,C,v,m.head,s,c,g,_,u,T,E+j,i?65:0,i?14+x*9:3.4),e.rollRad+=p.rollStep,p.centreHeight*Math.sin(e.rollRad)-p.lateralMass*Math.cos(e.rollRad)}var af=`peercompute.ulg.ppf-contact-solver-gpu.v1`,of=`peercompute.ulg.ppf-contact-events.v1`,sf=Object.freeze({id:`ipc-ppf-contact-zero-cas@2`,schema:`ulg2.ipc-ppf-contact-zero-cas.v2`,targetModule:`ulg-core/operators/ipcPpfContactGpu.js`,ipcStatusBits:gt,capabilities:Object.freeze([`ipc-c2-log-barrier-symbolic-ad`,`zero-cas-colored-gauss-seidel`,`newton3-linear-angular-conservation`,`fail-closed-err-capacity`])}),cf=Object.freeze({HERTZ_MINDLIN:`hertz-mindlin`,PPF:`ppf`});function lf(e,t=cf.PPF){let n=String(e??``).trim().toLowerCase();return n===`ppf`||n===`cubic-barrier`||n===`peercompute-ppf`||n===`1`?cf.PPF:n===`hertz-mindlin`||n===`hertz`||n===`penalty`||n===`dem`||n===`0`?cf.HERTZ_MINDLIN:t}var uf=Object.freeze({id:`ppf-contact-solver`,lawNodeId:`law:ppf-contact-solver`,orderConstraint:`after:hybrid-rigid-integrate`,adapterMode:t.SOLID_PROXY,spatialAuthority:k.CANONICAL_SS_EPOCH,reads:Object.freeze([`hybrid-rigid-frames`,`solid-local-particles`,`hybrid-world-particles`,`gate12-material-lut`,`canonical-ss-epoch`]),writes:Object.freeze([`hybrid-rigid-frames`,`hybrid-world-particles`]),accumulates:Object.freeze([`ppf-contact-manifolds`,`ppf-support-bracing`]),pairedVolumeState:Object.freeze({v0Lane:`local-particles.rest_vol`,jLane:`hybrid-rigid-frames.thermo_scale.y`}),conservedQuantities:Object.freeze([`linear-momentum`,`angular-momentum`]),validityDomain:Object.freeze({barrierGapRangeM:[.004,.12],iterationsRange:[1,24]}),fallbackPolicy:r.EXACT_SUBSTEP,scaleRangeM:Object.freeze([.01,100]),fundamentalLaws:Object.freeze([`ando-2024-cubic-barrier-ppf`,`regularized-coulomb-friction`,`exact-analytic-obb-cylinder-sphere-sdf`,`directional-gram-jacobi-shock-bracing`,`split-impulse-se3-restitution`,`pugh-brittle-impact-fracture`])});function df(e,t){if(typeof e==`number`)return Number.isFinite(e)?e:t;if(typeof e==`string`){let n=e.trim();if(!n)return t;let r=Number(n);return Number.isFinite(r)?r:t}return t}var ff=Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128,INDIRECT:256}),pf=`
struct PpfParams {
  body_count: u32,
  particle_count: u32,
  mat_count: u32,
  bgrid_x: u32,

  bgrid_y: u32,
  bgrid_z: u32,
  bcell_count: u32,
  max_contacts: u32,

  pgrid_x: u32,
  pgrid_y: u32,
  pgrid_z: u32,
  max_bsorted: u32,

  dt: f32,
  ghat: f32,
  stiffness_scale: f32,
  friction_eps: f32,

  friction_scale: f32,
  fracture_gain: f32,
  thermal_gain: f32,
  shock_eos_gain: f32,

  box_min: vec4<f32>,          // xyz, w = enable_box_bounds (1/0)
  box_max: vec4<f32>,          // xyz, w = max_speed
  bgrid_origin_inv: vec4<f32>, // xyz = coarse body grid min, w = 1 / bcell_size
  pgrid_origin_inv: vec4<f32>, // xyz = particle grid min, w = 1 / pcell_size
  sphere_pos_r: vec4<f32>,     // xyz = wrecking sphere pos, w = radius (<=0 off)
  sphere_vel_jcnt: vec4<f32>,  // xyz = wrecking sphere vel, w = joint_count
  event_cfg: vec4<f32>,        // x = base_sim_time_s, y = max_contact_events, z = record_events_flag, w = reserved
};

struct JointRow {
  ids_type: vec4<f32>,    // x=body_a, y=body_b, z=joint_type, w=color_group
  anchor_a: vec4<f32>,
  anchor_b: vec4<f32>,
  axis_a: vec4<f32>,
  axis_b: vec4<f32>,
  motor_state: vec4<f32>, // x=target_vel, y=max_force, z=damping, w=broken_flag
};

struct MaterialRow {
  mech: vec4<f32>,      // x=rho_solid, y=rho_liquid, z=youngs_eff_norm, w=pugh_ratio
  thermo: vec4<f32>,    // x=melt_temp_k, y=boil_temp_k, z=cp_j_kg_k, w=thermal_cond_w_mk
  phase: vec4<f32>,     // x=latent_fus_j_kg, y=visc_liq_pa_s, z=surf_tension_n_m, w=fracture_stress_norm
  albedo: vec4<f32>,
  optics: vec4<f32>,
  surf: vec4<f32>,      // x=ior, y=transmission, z=restitution, w=friction_mu
  em_shock: vec4<f32>,  // x=sigma_s_m, y=chi_mag_eff, z=curie_temp_k, w=gruneisen_gamma
  plast_eos: vec4<f32>, // x=yield_stress_norm, y=hugoniot_s, z=c0_shock_ms, w=contact_angle_cos
};

struct HybridBody {
  pos_m: vec4<f32>,        // xyz = COM, w = mass_eff (<=0 static/dissolved)
  quat: vec4<f32>,         // principal -> world
  lin_mom_drag: vec4<f32>, // xyz = world P, w = linear_drag
  ang_mom_drag: vec4<f32>, // xyz = world L, w = angular_drag
  inertia_r: vec4<f32>,    // xyz = principal moments I1,I2,I3, w = particle bound_r
  info: vec4<f32>,         // x=mat_id, y=shape_id, z=p_off, w=p_cnt
  thermo_scale: vec4<f32>, // x=avg_temp_k, y=intact_frac, z=render_scale, w=init_mass
  mesh_q_off: vec4<f32>,   // principal -> mesh quat
};

struct LocalPart {
  lpos_r: vec4<f32>,  // xyz = principal-frame local pos, w = radius
  pmeta: vec4<f32>,   // x = body_id (-1/-2 if free), y = mass_i, z = mat_id, w = rest_vol_i
};

struct WorldPart {
  pos_r: vec4<f32>,   // xyz = world pos, w = radius
  vel_b: vec4<f32>,   // xyz = world vel, w = body_id (-1 if free)
  thermo: vec4<f32>,  // x = temp_k, y = melt_frac, z = damage, w = regime (0=rigid,1=sph,2=fractured,3=vapor)
};

// Compact 96-byte local-frame Contact Manifold Row (re-evaluated live across all PPF iterations!)
struct ContactRow {
  cinfo: vec4<f32>,        // x=body_a_f32, y=body_b_f32 (<0 static), z=e_pair, w=mu_pair
  ra_rest: vec4<f32>,      // xyz=principal-frame contact point on A, w=restit_pair
  rb_kind: vec4<f32>,      // xyz=principal-frame contact point on B (or world static pt), w=kind|man_cnt<<4
  n_ref: vec4<f32>,        // xyz=unit normal B->A, w=ref_len
  part_ids_imp: vec4<f32>, // x=partIdA (-1 if none), y=partIdB (-1 if none), z=jn_accum_ns, w=jt_accum_ns
  pre_kin: vec4<f32>,      // x=g_pre_m, y=vn_pre_ms, z=vt_pre_ms, w=toi_frac (<0 inactive)
};

// Bounded 80-byte per-contact work event row emitted after restitution (zero host hot-loop readback!)
struct ContactEventRow {
  ids: vec4<u32>,          // x=bodyA, y=bodyB (0xffffffff static), z=partIdA, w=partIdB
  pos_toi: vec4<f32>,      // xyz=world contact position, w=toiSimTimeS
  n_overlap: vec4<f32>,    // xyz=unit normal B->A, w=residualOverlapM
  impulses: vec4<f32>,     // x=normalImpulseNs, y=tangentialImpulseNs, z=dissipatedEnergyJ, w=kind|substep<<4|multi<<20
  slip_flags: vec4<f32>,   // x=preSlipMs, y=postSlipMs, z=preCloseMs, w=postSepMs
};

const PPF_PI: f32 = 3.14159265359;

fn q_mul(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(
    a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz),
    a.w * b.w - dot(a.xyz, b.xyz)
  );
}

fn q_conj(q: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(-q.xyz, q.w);
}

fn q_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn q_rot_inv(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  return q_rot(vec4<f32>(-q.xyz, q.w), v);
}

fn q_norm(q: vec4<f32>) -> vec4<f32> {
  let l = length(q);
  if (l > 1e-7) { return q / l; }
  return vec4<f32>(0.0, 0.0, 0.0, 1.0);
}

fn safe_norm3(v: vec3<f32>, fallback: vec3<f32>) -> vec3<f32> {
  let l = length(v);
  if (l > 1e-6) { return v / l; }
  return fallback;
}

fn body_eff_inertia(b: HybridBody) -> vec3<f32> {
  let ratio = clamp(b.pos_m.w / max(1e-5, b.thermo_scale.w), 0.15, 1.0);
  return max(b.inertia_r.xyz * ratio, vec3<f32>(1e-5));
}

fn apply_inv_I_world(q: vec4<f32>, inv_I_prin: vec3<f32>, v_world: vec3<f32>) -> vec3<f32> {
  let v_b = q_rot_inv(q, v_world);
  return q_rot(q, v_b * inv_I_prin);
}

fn apply_I_world(q: vec4<f32>, I_prin: vec3<f32>, v_world: vec3<f32>) -> vec3<f32> {
  let v_b = q_rot_inv(q, v_world);
  return q_rot(q, v_b * I_prin);
}

fn body_vis_scale(b: HybridBody) -> f32 {
  let erode = pow(max(0.0, clamp(b.thermo_scale.y, 0.25, 1.0)), 0.3333);
  return max(0.02, b.thermo_scale.z * erode);
}

fn body_vis_quat(b: HybridBody) -> vec4<f32> {
  return q_norm(q_mul(b.quat, b.mesh_q_off));
}

fn body_bound_radius(b: HybridBody) -> f32 {
  let sid = u32(round(b.info.y));
  let s = body_vis_scale(b);
  if (sid == 0u) { return s * 1.7321; }
  if (sid == 1u) { return s * 1.4143; }
  if (sid == 2u) { return s; }
  if (sid == 3u) { return s * 2.13; }
  if (sid >= 4u && sid <= 9u) { return s * 2.06; }
  return max(b.inertia_r.w, s);
}

// ---- PeerCompute / Ando (2024) Cubic Barrier Potential (Canonical Shared Core) ----

// Ando (2024) C^2 cubic-barrier stiffness factor for positive clearance gap g in (0, ghat)
// with smooth monotonic continuation into negative overlap (g <= 0) for deep initial contacts.
fn ppf_cubic_barrier_weight(gap: f32, ghat: f32) -> f32 {
  let g_safe = max(1.0e-5, ghat);
  if (gap >= g_safe) {
    return 0.0;
  }
  let x = clamp(1.0 - gap / g_safe, 0.0, 4.0);
  return x * x;
}

// PeerCompute / Ando (2024) regularized Coulomb tangential friction slip factor in [0, 1].
fn ppf_coulomb_slip_fraction(slip_mag: f32, mu_normal_cap: f32, eps_slip: f32) -> f32 {
  let denom = max(max(1.0e-7, eps_slip), slip_mag);
  return clamp(mu_normal_cap / denom, 0.0, 1.0);
}

// Exact SO(3)-invariant 3x3 symmetric Contact Gram Matrix eigensolve via 4-sweep Jacobi
// diagonalization: solves M * x = rhs where M is symmetric positive semi-definite
// (diag = (d00, d11, d22), off-diag = (m01, m02, m12)), clamping eigenvalues to >= min_eig.
// Uses asymptotic t = 0.5 / tau for |tau| > 1e4 so tiny off-diagonals stay C^infinity smooth
// down to 1e-12 * scale with zero threshold cliffs and zero f32 tau*tau overflow!
fn ppf_jacobi_t(diff_diag: f32, off: f32) -> f32 {
  let tau = diff_diag / (2.0 * off);
  if (abs(tau) > 1.0e4) {
    return 0.5 / tau;
  }
  return select(-1.0, 1.0, tau >= 0.0) / (abs(tau) + sqrt(1.0 + tau * tau));
}

fn ppf_solve_sym3_gram_jacobi(
  rhs: vec3<f32>,
  d00: f32,
  d11: f32,
  d22: f32,
  m01: f32,
  m02: f32,
  m12: f32,
  min_eig: f32
) -> vec3<f32> {
  var a00 = d00;
  var a11 = d11;
  var a22 = d22;
  var a01 = m01;
  var a02 = m02;
  var a12 = m12;

  var v0 = vec3<f32>(1.0, 0.0, 0.0);
  var v1 = vec3<f32>(0.0, 1.0, 0.0);
  var v2 = vec3<f32>(0.0, 0.0, 1.0);

  for (var sweep = 0u; sweep < 4u; sweep = sweep + 1u) {
    // Rotate (0, 1)
    let sc01 = max(1.0, abs(a00) + abs(a11));
    if (abs(a01) > 1.0e-12 * sc01) {
      let t = ppf_jacobi_t(a11 - a00, a01);
      let c = 1.0 / sqrt(1.0 + t * t);
      let s = t * c;
      a00 = a00 - t * a01;
      a11 = a11 + t * a01;
      a01 = 0.0;
      let n02 = c * a02 - s * a12;
      let n12 = s * a02 + c * a12;
      a02 = n02;
      a12 = n12;
      let nv0 = c * v0 - s * v1;
      let nv1 = s * v0 + c * v1;
      v0 = nv0;
      v1 = nv1;
    }
    // Rotate (0, 2)
    let sc02 = max(1.0, abs(a00) + abs(a22));
    if (abs(a02) > 1.0e-12 * sc02) {
      let t = ppf_jacobi_t(a22 - a00, a02);
      let c = 1.0 / sqrt(1.0 + t * t);
      let s = t * c;
      a00 = a00 - t * a02;
      a22 = a22 + t * a02;
      a02 = 0.0;
      let n01 = c * a01 - s * a12;
      let n12 = s * a01 + c * a12;
      a01 = n01;
      a12 = n12;
      let nv0 = c * v0 - s * v2;
      let nv2 = s * v0 + c * v2;
      v0 = nv0;
      v2 = nv2;
    }
    // Rotate (1, 2)
    let sc12 = max(1.0, abs(a11) + abs(a22));
    if (abs(a12) > 1.0e-12 * sc12) {
      let t = ppf_jacobi_t(a22 - a11, a12);
      let c = 1.0 / sqrt(1.0 + t * t);
      let s = t * c;
      a11 = a11 - t * a12;
      a22 = a22 + t * a12;
      a12 = 0.0;
      let n01 = c * a01 - s * a02;
      let n02 = s * a01 + c * a02;
      a01 = n01;
      a02 = n02;
      let nv1 = c * v1 - s * v2;
      let nv2 = s * v1 + c * v2;
      v1 = nv1;
      v2 = nv2;
    }
  }

  let eig_floor = max(1.0e-6, min_eig);
  let l0 = max(eig_floor, a00);
  let l1 = max(eig_floor, a11);
  let l2 = max(eig_floor, a22);
  return v0 * (dot(v0, rhs) / l0) + v1 * (dot(v1, rhs) / l1) + v2 * (dot(v2, rhs) / l2);
}


fn ppf_cubic_gradient(g: f32, ghat: f32) -> f32 {
  let g_safe = max(1e-5, ghat);
  return -2.0 * g_safe * ppf_cubic_barrier_weight(g, g_safe);
}

fn ppf_barrier_step(g: f32, ghat: f32, e_pair: f32, stiff_scale: f32) -> f32 {
  if (!(g < ghat)) { return 0.0; }
  let g_safe = max(1e-4, ghat);
  let alpha = max(1e-4, stiff_scale * clamp(e_pair, 0.35, 2.5) * 0.0022);
  // Strictly monotone decreasing & C0-continuous across g = 0 and the entire domain (-inf, ghat]:
  // phi(gn) = 2*alpha*(1 - gn)^2 / max(gn, gn_min)^2 is strictly decreasing, and phi/(1 + c_sat*phi)
  // is strictly increasing in phi and strictly bounded below g_safe / c_sat (never overshoots ghat).
  let gn_min = 0.064;
  let c_sat = 20.0;
  let inv_min2 = 1.0 / (gn_min * gn_min);
  let phi_zero = alpha * 2.0 * inv_min2;
  let zero_cushion = g_safe * (phi_zero / (1.0 + c_sat * phi_zero));
  if (g > 0.0) {
    let gn = g / g_safe;
    let gn_c = max(gn, gn_min);
    let grad_pos = -ppf_cubic_gradient(g, g_safe);
    let phi = alpha * (grad_pos / g_safe) / (gn_c * gn_c);
    return g_safe * (phi / (1.0 + c_sat * phi));
  }
  return (-g) + zero_cushion;
}

// ---- Exact Analytic Shape Geometry (1:1 with ulgDynamicsRenderer.js!) ----

fn tetris_block_center(sid: u32, k: u32) -> vec3<f32> {
  if (sid == 3u) {
    if (k == 0u) { return vec3<f32>(-1.5, 0.0, 0.0); }
    if (k == 1u) { return vec3<f32>(-0.5, 0.0, 0.0); }
    if (k == 2u) { return vec3<f32>(0.5, 0.0, 0.0); }
    return vec3<f32>(1.5, 0.0, 0.0);
  }
  if (sid == 4u) {
    if (k == 0u) { return vec3<f32>(-0.75, 0.75, 0.0); }
    if (k == 1u) { return vec3<f32>(-0.75, -0.25, 0.0); }
    if (k == 2u) { return vec3<f32>(0.25, -0.25, 0.0); }
    return vec3<f32>(1.25, -0.25, 0.0);
  }
  if (sid == 5u) {
    if (k == 0u) { return vec3<f32>(0.75, 0.75, 0.0); }
    if (k == 1u) { return vec3<f32>(0.75, -0.25, 0.0); }
    if (k == 2u) { return vec3<f32>(-0.25, -0.25, 0.0); }
    return vec3<f32>(-1.25, -0.25, 0.0);
  }
  if (sid == 6u) {
    if (k == 0u) { return vec3<f32>(-0.5, 0.5, 0.0); }
    if (k == 1u) { return vec3<f32>(0.5, 0.5, 0.0); }
    if (k == 2u) { return vec3<f32>(-0.5, -0.5, 0.0); }
    return vec3<f32>(0.5, -0.5, 0.0);
  }
  if (sid == 7u) {
    if (k == 0u) { return vec3<f32>(1.0, 0.5, 0.0); }
    if (k == 1u) { return vec3<f32>(0.0, 0.5, 0.0); }
    if (k == 2u) { return vec3<f32>(0.0, -0.5, 0.0); }
    return vec3<f32>(-1.0, -0.5, 0.0);
  }
  if (sid == 8u) {
    if (k == 0u) { return vec3<f32>(0.0, 0.75, 0.0); }
    if (k == 1u) { return vec3<f32>(-1.0, -0.25, 0.0); }
    if (k == 2u) { return vec3<f32>(0.0, -0.25, 0.0); }
    return vec3<f32>(1.0, -0.25, 0.0);
  }
  if (k == 0u) { return vec3<f32>(-1.0, 0.5, 0.0); }
  if (k == 1u) { return vec3<f32>(0.0, 0.5, 0.0); }
  if (k == 2u) { return vec3<f32>(0.0, -0.5, 0.0); }
  return vec3<f32>(1.0, -0.5, 0.0);
}

fn box_sdf_grad(p: vec3<f32>, h: vec3<f32>) -> vec4<f32> {
  let q = abs(p) - h;
  let sx = select(-1.0, 1.0, p.x >= 0.0);
  let sy = select(-1.0, 1.0, p.y >= 0.0);
  let sz = select(-1.0, 1.0, p.z >= 0.0);
  let m = max(q.x, max(q.y, q.z));
  if (m > 0.0) {
    let o = max(q, vec3<f32>(0.0));
    let d = length(o);
    let n = safe_norm3(vec3<f32>(sx * o.x, sy * o.y, sz * o.z), vec3<f32>(0.0, 1.0, 0.0));
    return vec4<f32>(n, d);
  }
  if (q.x >= q.y && q.x >= q.z) { return vec4<f32>(sx, 0.0, 0.0, q.x); }
  if (q.y >= q.z) { return vec4<f32>(0.0, sy, 0.0, q.y); }
  return vec4<f32>(0.0, 0.0, sz, q.z);
}

fn cyl_sdf_grad(p: vec3<f32>, r: f32, hy: f32) -> vec4<f32> {
  let r_xz = length(p.xz);
  let dr = r_xz - r;
  let dy = abs(p.y) - hy;
  let sy = select(-1.0, 1.0, p.y >= 0.0);
  let n_xz = select(vec2<f32>(1.0, 0.0), p.xz / max(1e-6, r_xz), r_xz > 1e-6);
  if (dr > 0.0 || dy > 0.0) {
    let ox = max(dr, 0.0);
    let oy = max(dy, 0.0);
    let d = length(vec2<f32>(ox, oy));
    let n = safe_norm3(vec3<f32>(n_xz.x * ox, sy * oy, n_xz.y * ox), vec3<f32>(0.0, sy, 0.0));
    return vec4<f32>(n, d);
  }
  if (dy > dr) { return vec4<f32>(0.0, sy, 0.0, dy); }
  return vec4<f32>(n_xz.x, 0.0, n_xz.y, dr);
}

fn eval_shape_sdf_local(sid: u32, s: f32, p: vec3<f32>) -> vec4<f32> {
  if (sid == 0u) { return box_sdf_grad(p, vec3<f32>(s)); }
  if (sid == 1u) { return cyl_sdf_grad(p, s, s); }
  if (sid == 2u) {
    let l = length(p);
    return vec4<f32>(select(vec3<f32>(0.0, 1.0, 0.0), p / max(1e-6, l), l > 1e-6), l - s);
  }
  let hs = vec3<f32>(0.498 * s);
  var best = vec4<f32>(0.0, 1.0, 0.0, 1e9);
  for (var k = 0u; k < 4u; k = k + 1u) {
    let ck = tetris_block_center(sid, k) * s;
    let lp = p - ck;
    var res = box_sdf_grad(lp, hs);
    if (res.w < 0.0) {
      var best_d = -1e9;
      var best_n = vec3<f32>(0.0, 0.0, 1.0);
      let dz_p = lp.z - hs.z;
      let dz_n = -lp.z - hs.z;
      if (dz_p > best_d) { best_d = dz_p; best_n = vec3<f32>(0.0, 0.0, 1.0); }
      if (dz_n > best_d) { best_d = dz_n; best_n = vec3<f32>(0.0, 0.0, -1.0); }
      let dirs = array<vec3<f32>, 4>(
        vec3<f32>(1.0, 0.0, 0.0), vec3<f32>(-1.0, 0.0, 0.0),
        vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(0.0, -1.0, 0.0)
      );
      let dvals = array<f32, 4>(lp.x - hs.x, -lp.x - hs.x, lp.y - hs.y, -lp.y - hs.y);
      for (var f = 0u; f < 4u; f = f + 1u) {
        let nb_pos = ck + dirs[f] * s;
        var has_nb = false;
        for (var m = 0u; m < 4u; m = m + 1u) {
          if (m != k && length(tetris_block_center(sid, m) * s - nb_pos) < 0.25 * s) {
            has_nb = true;
            break;
          }
        }
        if (!has_nb && dvals[f] > best_d) { best_d = dvals[f]; best_n = dirs[f]; }
      }
      res = vec4<f32>(best_n, best_d);
    }
    if (res.w < best.w) { best = res; }
  }
  return best;
}

struct SegClosest {
  pA: vec3<f32>,
  pB: vec3<f32>,
};

fn seg_seg_closest(a0: vec3<f32>, a1: vec3<f32>, b0: vec3<f32>, b1: vec3<f32>) -> SegClosest {
  let d1 = a1 - a0;
  let d2 = b1 - b0;
  let r = a0 - b0;
  let a = dot(d1, d1);
  let e = dot(d2, d2);
  let f = dot(d2, r);
  var s = 0.0;
  var t = 0.0;
  if (a <= 1e-8 && e <= 1e-8) { return SegClosest(a0, b0); }
  if (a <= 1e-8) {
    t = clamp(f / max(1e-8, e), 0.0, 1.0);
  } else {
    let c = dot(d1, r);
    if (e <= 1e-8) {
      s = clamp(-c / a, 0.0, 1.0);
    } else {
      let b = dot(d1, d2);
      let denom = a * e - b * b;
      s = select(0.5, clamp((b * f - c * e) / max(1e-8, denom), 0.0, 1.0), denom > 1e-8);
      t = (b * s + f) / e;
      if (t < 0.0) {
        t = 0.0;
        s = clamp(-c / a, 0.0, 1.0);
      } else if (t > 1.0) {
        t = 1.0;
        s = clamp((b - c) / a, 0.0, 1.0);
      }
    }
  }
  return SegClosest(a0 + d1 * s, b0 + d2 * t);
}
`,mf=`
${pf}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(2) var<storage, read_write> prev_bodies: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> body_stats: array<vec4<f32>>;

@compute @workgroup_size(64)
fn snapshot_pre_step_bodies(@builtin(global_invocation_id) gid: vec3<u32>) {
  let bi = gid.x;
  if (bi >= ppf.body_count) { return; }
  let b = bodies[bi];
  prev_bodies[bi * 4u + 0u] = vec4<f32>(b.pos_m.xyz, 1.0);
  prev_bodies[bi * 4u + 1u] = b.quat;
  body_stats[bi * 2u + 0u] = vec4<f32>(0.0);
  body_stats[bi * 2u + 1u] = vec4<f32>(0.0);
}

@compute @workgroup_size(64)
fn capture_predicted_bodies(@builtin(global_invocation_id) gid: vec3<u32>) {
  let bi = gid.x;
  if (bi >= ppf.body_count) { return; }
  let b = bodies[bi];
  var v_pred = vec3<f32>(0.0);
  var w_pred = vec3<f32>(0.0);
  if (b.pos_m.w > 0.0 && b.thermo_scale.y > 0.05) {
    v_pred = b.lin_mom_drag.xyz / b.pos_m.w;
    let I_eff = body_eff_inertia(b);
    w_pred = apply_inv_I_world(b.quat, vec3<f32>(1.0) / I_eff, b.ang_mom_drag.xyz);
  }
  prev_bodies[bi * 4u + 2u] = vec4<f32>(v_pred, 0.0);
  prev_bodies[bi * 4u + 3u] = vec4<f32>(w_pred, 0.0);
}
`,hf=B({bufferName:`ss_dir`}),gf=`
${pf}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(2) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(3) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(4) var<storage, read_write> contacts: array<ContactRow>;
@group(0) @binding(5) var<storage, read_write> contact_meta: array<atomic<u32>>;
@group(0) @binding(6) var<storage, read_write> pair_meta: array<atomic<u32>>;
@group(0) @binding(7) var<storage, read_write> event_meta: array<atomic<u32>>;

fn emit_static_contact(
  bi: u32, b: HybridBody, p_a_world: vec3<f32>, p_static_world: vec3<f32>,
  n_to_a: vec3<f32>, mat: MaterialRow, kind: f32, man_cnt: u32, ref_len: f32, part_id_a: u32
) {
  let slot = atomicAdd(&contact_meta[0], 1u);
  if (slot >= ppf.max_contacts) {
    atomicAdd(&contact_meta[3], 1u);
    return;
  }
  let ra_loc = q_rot_inv(b.quat, p_a_world - b.pos_m.xyz);
  let kind_pack = f32((u32(round(kind)) & 15u) | (max(1u, man_cnt) << 4u));
  contacts[slot] = ContactRow(
    vec4<f32>(f32(bi), -1.0, mat.mech.z, mat.surf.w),
    vec4<f32>(ra_loc, mat.surf.z),
    vec4<f32>(p_static_world, kind_pack),
    vec4<f32>(n_to_a, ref_len),
    vec4<f32>(select(f32(part_id_a), -1.0, part_id_a == 0xffffffffu), -1.0, 0.0, 0.0),
    vec4<f32>(-1e9, 0.0, 0.0, -1.0)
  );
}

fn check_body_plane(
  bi: u32, b: HybridBody, sid: u32, s: f32, q_vis: vec4<f32>,
  n_plane: vec3<f32>, d_plane: f32, kind: f32, mat: MaterialRow, margin: f32
) {
  let br_r = body_bound_radius(b);
  let center_g = dot(b.pos_m.xyz, n_plane) - d_plane;
  if (center_g - br_r >= margin) { return; }

  if (sid == 2u) {
    let g = center_g - s;
    if (g < margin) {
      let pa = b.pos_m.xyz - n_plane * s;
      emit_static_contact(bi, b, pa, pa - n_plane * g, n_plane, mat, kind, 1u, s, 0xffffffffu);
    }
  } else if (sid == 0u) {
    // Keep up to 4 deepest corners of the Box against the plane
    var pts: array<vec3<f32>, 4>;
    var gs = array<f32, 4>(1e9, 1e9, 1e9, 1e9);
    var cnt = 0u;
    for (var c = 0u; c < 8u; c = c + 1u) {
      let lp = vec3<f32>(
        select(-s, s, (c & 1u) != 0u),
        select(-s, s, (c & 2u) != 0u),
        select(-s, s, (c & 4u) != 0u)
      );
      let wp = b.pos_m.xyz + q_rot(q_vis, lp);
      let g = dot(wp, n_plane) - d_plane;
      if (g < margin) {
        if (cnt < 4u) {
          pts[cnt] = wp; gs[cnt] = g; cnt = cnt + 1u;
        } else {
          var worst = 0u;
          for (var m = 1u; m < 4u; m = m + 1u) {
            if (gs[m] > gs[worst]) { worst = m; }
          }
          if (g < gs[worst]) { pts[worst] = wp; gs[worst] = g; }
        }
      }
    }
    for (var k = 0u; k < cnt; k = k + 1u) {
      emit_static_contact(bi, b, pts[k], pts[k] - n_plane * gs[k], n_plane, mat, kind, cnt, s, 0xffffffffu);
    }
  } else if (sid == 1u) {
    let cyl_ax = safe_norm3(q_rot(q_vis, vec3<f32>(0.0, 1.0, 0.0)), vec3<f32>(0.0, 1.0, 0.0));
    let ad = dot(cyl_ax, n_plane);
    let abs_ad = abs(ad);
    let n_perp = n_plane - cyl_ax * ad;
    let np_len = length(n_perp);
    if (abs_ad > 0.96) {
      let cap_sign = select(1.0, -1.0, ad >= 0.0);
      var u1 = safe_norm3(q_rot(q_vis, vec3<f32>(1.0, 0.0, 0.0)), vec3<f32>(1.0, 0.0, 0.0));
      var u2 = safe_norm3(q_rot(q_vis, vec3<f32>(0.0, 0.0, 1.0)), vec3<f32>(0.0, 0.0, 1.0));
      if (np_len > 1e-5) {
        // Align rim basis directly with steepest-descent tilt direction for 0-azimuth error!
        u1 = -(n_perp / np_len);
        u2 = safe_norm3(cross(cyl_ax, u1), u2);
      }
      let cap_c = b.pos_m.xyz + cyl_ax * (cap_sign * s);
      let rim = array<vec3<f32>, 4>(u1, -u1, u2, -u2);
      var pts: array<vec3<f32>, 4>;
      var gs = array<f32, 4>(1e9, 1e9, 1e9, 1e9);
      var cnt = 0u;
      for (var k = 0u; k < 4u; k = k + 1u) {
        let wp = cap_c + rim[k] * s;
        let g = dot(wp, n_plane) - d_plane;
        if (g < margin) {
          pts[cnt] = wp; gs[cnt] = g; cnt = cnt + 1u;
        }
      }
      for (var k = 0u; k < cnt; k = k + 1u) {
        emit_static_contact(bi, b, pts[k], pts[k] - n_plane * gs[k], n_plane, mat, kind, cnt, s, 0xffffffffu);
      }
    } else if (abs_ad < 0.12 && np_len > 1e-5) {
      let r_dir = -(n_perp / np_len) * s;
      var pts: array<vec3<f32>, 2>;
      var gs = array<f32, 2>(1e9, 1e9);
      var cnt = 0u;
      for (var side = 0u; side < 2u; side = side + 1u) {
        let wp = b.pos_m.xyz + cyl_ax * select(-s, s, side == 1u) + r_dir;
        let g = dot(wp, n_plane) - d_plane;
        if (g < margin) {
          pts[cnt] = wp; gs[cnt] = g; cnt = cnt + 1u;
        }
      }
      for (var k = 0u; k < cnt; k = k + 1u) {
        emit_static_contact(bi, b, pts[k], pts[k] - n_plane * gs[k], n_plane, mat, kind, cnt, s, 0xffffffffu);
      }
    } else {
      let cap_sign = select(1.0, -1.0, ad >= 0.0);
      let r_hat = select(vec3<f32>(0.0), -(n_perp / max(1e-5, np_len)), np_len > 1e-5);
      let wp = b.pos_m.xyz + cyl_ax * (cap_sign * s) + r_hat * s;
      let g = dot(wp, n_plane) - d_plane;
      if (g < margin) {
        emit_static_contact(bi, b, wp, wp - n_plane * g, n_plane, mat, kind, 1u, s, 0xffffffffu);
      }
    }
  } else if (sid >= 3u && sid <= 9u) {
    // Keep up to 4 deepest corners across the 4 tetromino sub-boxes
    let hs = 0.498 * s;
    var pts: array<vec3<f32>, 4>;
    var gs = array<f32, 4>(1e9, 1e9, 1e9, 1e9);
    var cnt = 0u;
    for (var k = 0u; k < 4u; k = k + 1u) {
      let bc = tetris_block_center(sid, k) * s;
      let bc_w = b.pos_m.xyz + q_rot(q_vis, bc);
      if (dot(bc_w, n_plane) - d_plane - s * 0.87 >= margin) { continue; }
      for (var c = 0u; c < 8u; c = c + 1u) {
        let lp = bc + vec3<f32>(
          select(-hs, hs, (c & 1u) != 0u),
          select(-hs, hs, (c & 2u) != 0u),
          select(-hs, hs, (c & 4u) != 0u)
        );
        let wp = b.pos_m.xyz + q_rot(q_vis, lp);
        let g = dot(wp, n_plane) - d_plane;
        if (g < margin) {
          if (cnt < 4u) {
            pts[cnt] = wp; gs[cnt] = g; cnt = cnt + 1u;
          } else {
            var worst = 0u;
            for (var m = 1u; m < 4u; m = m + 1u) {
              if (gs[m] > gs[worst]) { worst = m; }
            }
            if (g < gs[worst]) { pts[worst] = wp; gs[worst] = g; }
          }
        }
      }
    }
    for (var k = 0u; k < cnt; k = k + 1u) {
      emit_static_contact(bi, b, pts[k], pts[k] - n_plane * gs[k], n_plane, mat, kind, cnt, s, 0xffffffffu);
    }
  } else {
    // Custom voxelized concave mesh (>= 10): scan ALL constituent spheres (zero truncation on 280-pt Crucibles/Gears!)
    let p_off = u32(round(b.info.z));
    let p_cnt = u32(round(b.info.w));
    let k_stride = max(1u, p_cnt / 512u);
    var pts: array<vec3<f32>, 4>;
    var pids = array<u32, 4>(0xffffffffu, 0xffffffffu, 0xffffffffu, 0xffffffffu);
    var gs = array<f32, 4>(1e9, 1e9, 1e9, 1e9);
    var cnt = 0u;
    for (var k = 0u; k < p_cnt; k = k + k_stride) {
      let pidx = p_off + k;
      if (pidx >= ppf.particle_count) { break; }
      let lp = local_parts[pidx];
      let wp = b.pos_m.xyz + q_rot(b.quat, lp.lpos_r.xyz);
      let g = (dot(wp, n_plane) - d_plane) - lp.lpos_r.w;
      if (g < margin) {
        let pa = wp - n_plane * lp.lpos_r.w;
        if (cnt < 4u) {
          pts[cnt] = pa; pids[cnt] = pidx; gs[cnt] = g; cnt = cnt + 1u;
        } else {
          var worst = 0u;
          for (var m = 1u; m < 4u; m = m + 1u) {
            if (gs[m] > gs[worst]) { worst = m; }
          }
          if (g < gs[worst]) { pts[worst] = pa; pids[worst] = pidx; gs[worst] = g; }
        }
      }
    }
    for (var k = 0u; k < cnt; k = k + 1u) {
      emit_static_contact(bi, b, pts[k], pts[k] - n_plane * gs[k], n_plane, mat, kind, cnt, s, pids[k]);
    }
  }
}

@compute @workgroup_size(64)
fn ppf_clear_contacts(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x == 0u) {
    atomicStore(&contact_meta[0], 0u);
    atomicStore(&contact_meta[1], 0u);
    atomicStore(&contact_meta[2], 0u);
    atomicStore(&contact_meta[3], 0u);
    atomicStore(&pair_meta[0], 0u);
    atomicStore(&pair_meta[1], 0u);
    atomicStore(&pair_meta[2], 0u);
    atomicStore(&pair_meta[3], 0u);
    let prev_ev = atomicLoad(&event_meta[7]);
    let next_sub = ((prev_ev >> 16u) + 1u) & 0xffffu;
    atomicStore(&event_meta[7], (prev_ev & 0xffffu) | (next_sub << 16u));
  }
}

@compute @workgroup_size(64)
fn ppf_build_static_contacts(@builtin(global_invocation_id) gid: vec3<u32>) {
  let bi = gid.x;
  if (bi >= ppf.body_count) { return; }
  let b = bodies[bi];
  if (b.thermo_scale.y <= 0.05 || b.pos_m.w <= 0.0) { return; }

  let sid = u32(round(b.info.y));
  let s = body_vis_scale(b);
  let q_vis = body_vis_quat(b);
  let mat = materials[min(u32(round(b.info.x)), ppf.mat_count - 1u)];
  let margin = ppf.ghat + 0.025;

  // 1. 6 Domain Containment Box Planes
  if (ppf.box_min.w > 0.5) {
    check_body_plane(bi, b, sid, s, q_vis, vec3<f32>(0.0, 1.0, 0.0), ppf.box_min.y, 1.0, mat, margin);
    check_body_plane(bi, b, sid, s, q_vis, vec3<f32>(0.0, -1.0, 0.0), -ppf.box_max.y, 2.0, mat, margin);
    check_body_plane(bi, b, sid, s, q_vis, vec3<f32>(1.0, 0.0, 0.0), ppf.box_min.x, 2.0, mat, margin);
    check_body_plane(bi, b, sid, s, q_vis, vec3<f32>(-1.0, 0.0, 0.0), -ppf.box_max.x, 2.0, mat, margin);
    check_body_plane(bi, b, sid, s, q_vis, vec3<f32>(0.0, 0.0, 1.0), ppf.box_min.z, 2.0, mat, margin);
    check_body_plane(bi, b, sid, s, q_vis, vec3<f32>(0.0, 0.0, -1.0), -ppf.box_max.z, 2.0, mat, margin);
  }

  // 2. Interactive Kinematic Wrecking Sphere
  let sp_r = ppf.sphere_pos_r.w;
  if (sp_r > 0.0) {
    let sp_pos = ppf.sphere_pos_r.xyz;
    let br_r = body_bound_radius(b);
    if (length(b.pos_m.xyz - sp_pos) < br_r + sp_r + margin) {
      if (sid < 10u) {
        let p_loc = q_rot_inv(q_vis, sp_pos - b.pos_m.xyz);
        let res = eval_shape_sdf_local(sid, s, p_loc);
        let g = res.w - sp_r;
        if (g < margin) {
          let n_out_b = safe_norm3(q_rot(q_vis, res.xyz), safe_norm3(sp_pos - b.pos_m.xyz, vec3<f32>(0.0, 1.0, 0.0)));
          let n_to_a = -n_out_b;
          let p_sp = sp_pos + n_to_a * sp_r;
          let p_a = p_sp + n_to_a * g;
          emit_static_contact(bi, b, p_a, p_sp, n_to_a, mat, 3.0, 1u, s, 0xffffffffu);
        }
      } else {
        let p_off = u32(round(b.info.z));
        let p_cnt = u32(round(b.info.w));
        let k_stride = max(1u, p_cnt / 512u);
        var best_g = margin;
        var best_pa = vec3<f32>(0.0);
        var best_ps = vec3<f32>(0.0);
        var best_n = vec3<f32>(0.0, 1.0, 0.0);
        var best_pid = 0xffffffffu;
        for (var k = 0u; k < p_cnt; k = k + k_stride) {
          let pidx = p_off + k;
          if (pidx >= ppf.particle_count) { break; }
          let lp = local_parts[pidx];
          let wp = b.pos_m.xyz + q_rot(b.quat, lp.lpos_r.xyz);
          let diff = wp - sp_pos;
          let d = length(diff);
          let g = d - (sp_r + lp.lpos_r.w);
          if (g < best_g) {
            best_g = g;
            best_n = safe_norm3(diff, vec3<f32>(0.0, 1.0, 0.0));
            best_ps = sp_pos + best_n * sp_r;
            best_pa = best_ps + best_n * g;
            best_pid = pidx;
          }
        }
        if (best_g < margin) {
          emit_static_contact(bi, b, best_pa, best_ps, best_n, mat, 3.0, 1u, s, best_pid);
        }
      }
    }
  }
}
`,_f=`
${pf}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(2) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(3) var<storage, read> joints: array<JointRow>;
@group(0) @binding(4) var<storage, read_write> candidate_pairs: array<vec2<u32>>;
@group(0) @binding(5) var<storage, read_write> pair_meta: array<atomic<u32>>;
@group(0) @binding(6) var<storage, read_write> contact_meta: array<atomic<u32>>;
${hf}

fn body_aabb_min_c(b: HybridBody, ppf_p: PpfParams) -> vec3<i32> {
  let r = body_bound_radius(b) + ppf_p.ghat + 0.03;
  return ss_dir_pos_to_cell_clamped(b.pos_m.xyz - vec3<f32>(r));
}

fn body_aabb_max_c(b: HybridBody, cmin: vec3<i32>, ppf_p: PpfParams) -> vec3<i32> {
  let r = body_bound_radius(b) + ppf_p.ghat + 0.03;
  return min(ss_dir_pos_to_cell_clamped(b.pos_m.xyz + vec3<f32>(r)), cmin + vec3<i32>(1));
}

@compute @workgroup_size(64)
fn ppf_collect_candidate_pairs(@builtin(global_invocation_id) gid: vec3<u32>) {
  let ia = gid.x;
  if (ia >= ppf.body_count) { return; }
  let ba = bodies[ia];
  if (ba.thermo_scale.y <= 0.05) { return; }
  if (!ss_dir_is_valid()) { return; }

  let cmin_a = body_aabb_min_c(ba, ppf);
  let cmax_a = body_aabb_max_c(ba, cmin_a, ppf);
  let bound_a = body_bound_radius(ba);
  let margin = ppf.ghat + 0.025;
  let j_cnt = u32(round(ppf.sphere_vel_jcnt.w));
  let dir_view = ss_dir_load_fast_view();

  for (var cz = cmin_a.z; cz <= cmax_a.z; cz = cz + 1) {
    for (var cy = cmin_a.y; cy <= cmax_a.y; cy = cy + 1) {
      for (var cx = cmin_a.x; cx <= cmax_a.x; cx = cx + 1) {
        let cell_c = vec3<i32>(cx, cy, cz);
        let compact_cell = ss_dir_lookup_cell_fast(dir_view, cell_c);
        if (compact_cell == SS_DIR_INVALID_CELL) { continue; }
        let rng = ss_dir_cell_member_range_fast(dir_view, compact_cell);

        for (var slot = rng.x; slot < rng.y; slot = slot + 1u) {
          let ib = ss_dir_member_at_fast(dir_view, slot);
          if (ib <= ia) { continue; }
          let bb = bodies[ib];
          if (bb.thermo_scale.y <= 0.05) { continue; }
          if (!(ba.pos_m.w > 0.0) && !(bb.pos_m.w > 0.0)) { continue; }

          // Deduplicate multi-cell pairs strictly in canonical cell max(cmin_a, cmin_b)
          let cmin_b = body_aabb_min_c(bb, ppf);
          let canon_c = max(cmin_a, cmin_b);
          if (cell_c.x != canon_c.x || cell_c.y != canon_c.y || cell_c.z != canon_c.z) { continue; }

          // Reject by bounding sphere FIRST before scanning articulated joints!
          let bound_b = body_bound_radius(bb);
          let dist_c = length(ba.pos_m.xyz - bb.pos_m.xyz);
          if (dist_c >= bound_a + bound_b + margin) { continue; }

          // Exclude pairs linked by an intact non-spring joint; reactivate automatically on snap!
          if (j_cnt > 0u) {
            var joint_excluded = false;
            for (var ji = 0u; ji < j_cnt; ji = ji + 1u) {
              let jr = joints[ji];
              if (jr.motor_state.w < 0.5 && u32(round(jr.ids_type.z)) != 3u) {
                let ja = i32(round(jr.ids_type.x));
                let jb = i32(round(jr.ids_type.y));
                if ((ja == i32(ia) && jb == i32(ib)) || (ja == i32(ib) && jb == i32(ia))) {
                  joint_excluded = true;
                  break;
                }
              }
            }
            if (joint_excluded) { continue; }
          }

          let p_slot = atomicAdd(&pair_meta[0], 1u);
          if (p_slot >= ppf.max_bsorted) {
            atomicAdd(&pair_meta[2], 1u);
            atomicAdd(&contact_meta[2], 1u);
            continue;
          }
          candidate_pairs[p_slot] = vec2<u32>(ia, ib);
        }
      }
    }
  }
}
`,vf=`
${pf}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read_write> pair_meta: array<u32>;
@group(0) @binding(2) var<storage, read_write> pair_indirect_args: array<u32>;

@compute @workgroup_size(64)
fn ppf_prepare_pair_indirect(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x == 0u) {
    let clamped = min(pair_meta[0], ppf.max_bsorted);
    pair_meta[1] = clamped;
    pair_indirect_args[0] = clamped;
    pair_indirect_args[1] = 1u;
    pair_indirect_args[2] = 1u;
  }
}
`,yf=`
${pf}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(2) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(3) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(4) var<storage, read> candidate_pairs: array<vec2<u32>>;
@group(0) @binding(5) var<storage, read_write> contacts: array<ContactRow>;
@group(0) @binding(6) var<storage, read_write> contact_meta: array<atomic<u32>>;

// Workgroup shared reduction memory: 128*16*3 + 128*8 + 32*4 = 7,296 B (< 16 KB WebGPU minimum!)
var<workgroup> wg_pa_g: array<vec4<f32>, 128>;
var<workgroup> wg_pb: array<vec4<f32>, 128>;
var<workgroup> wg_n: array<vec4<f32>, 128>;
var<workgroup> wg_pid: array<vec2<u32>, 128>;
var<workgroup> wg_cnt: array<u32, 32>;

fn emit_pair_contact_pid(
  ia: u32, ba: HybridBody, ib: u32, bb: HybridBody,
  p_a_w: vec3<f32>, p_b_w: vec3<f32>, n_b_to_a: vec3<f32>,
  e_pair: f32, mu_pair: f32, restit_pair: f32, man_cnt: u32, ref_len: f32,
  part_id_a: u32, part_id_b: u32
) {
  let slot = atomicAdd(&contact_meta[0], 1u);
  if (slot >= ppf.max_contacts) {
    atomicAdd(&contact_meta[3], 1u);
    return;
  }
  let ra_loc = q_rot_inv(ba.quat, p_a_w - ba.pos_m.xyz);
  let rb_loc = q_rot_inv(bb.quat, p_b_w - bb.pos_m.xyz);
  let kind_pack = f32(max(1u, man_cnt) << 4u);
  contacts[slot] = ContactRow(
    vec4<f32>(f32(ia), f32(ib), e_pair, mu_pair),
    vec4<f32>(ra_loc, restit_pair),
    vec4<f32>(rb_loc, kind_pack),
    vec4<f32>(n_b_to_a, ref_len),
    vec4<f32>(select(f32(part_id_a), -1.0, part_id_a == 0xffffffffu), select(f32(part_id_b), -1.0, part_id_b == 0xffffffffu), 0.0, 0.0),
    vec4<f32>(-1e9, 0.0, 0.0, -1.0)
  );
}

fn emit_pair_contact(
  ia: u32, ba: HybridBody, ib: u32, bb: HybridBody,
  p_a_w: vec3<f32>, p_b_w: vec3<f32>, n_b_to_a: vec3<f32>,
  e_pair: f32, mu_pair: f32, restit_pair: f32, man_cnt: u32, ref_len: f32
) {
  emit_pair_contact_pid(ia, ba, ib, bb, p_a_w, p_b_w, n_b_to_a, e_pair, mu_pair, restit_pair, man_cnt, ref_len, 0xffffffffu, 0xffffffffu);
}

fn obb_axis(q: vec4<f32>, ax: u32) -> vec3<f32> {
  if (ax == 0u) { return q_rot(q, vec3<f32>(1.0, 0.0, 0.0)); }
  if (ax == 1u) { return q_rot(q, vec3<f32>(0.0, 1.0, 0.0)); }
  return q_rot(q, vec3<f32>(0.0, 0.0, 1.0));
}

fn obb_proj_r(ax0: vec3<f32>, ax1: vec3<f32>, ax2: vec3<f32>, h: vec3<f32>, axis: vec3<f32>) -> f32 {
  return abs(dot(ax0, axis)) * h.x + abs(dot(ax1, axis)) * h.y + abs(dot(ax2, axis)) * h.z;
}

fn obb_support_edge(pos: vec3<f32>, axes: array<vec3<f32>, 3>, h: vec3<f32>, ei: u32, dir: vec3<f32>) -> array<vec3<f32>, 2> {
  var c = pos;
  for (var k = 0u; k < 3u; k = k + 1u) {
    if (k != ei) {
      let sgn = select(-1.0, 1.0, dot(axes[k], dir) >= 0.0);
      c = c + axes[k] * (sgn * h[k]);
    }
  }
  let he = axes[ei] * h[ei];
  return array<vec3<f32>, 2>(c - he, c + he);
}

// Exact 15-axis OBB-vs-OBB SAT + 2D Sutherland-Hodgman clipped manifold (emits <= 4 contacts!)
fn solve_obb_pair_emit(
  ia: u32, ba: HybridBody, pos_a: vec3<f32>, qv_a: vec4<f32>, h_a: vec3<f32>,
  ib: u32, bb: HybridBody, pos_b: vec3<f32>, qv_b: vec4<f32>, h_b: vec3<f32>,
  e_pair: f32, mu_pair: f32, restit_pair: f32, man_mult: u32, ref_len: f32, margin: f32
) {
  let d_vec = pos_a - pos_b; // B -> A
  if (length(d_vec) >= length(h_a) + length(h_b) + margin) { return; }

  let a = array<vec3<f32>, 3>(obb_axis(qv_a, 0u), obb_axis(qv_a, 1u), obb_axis(qv_a, 2u));
  let b = array<vec3<f32>, 3>(obb_axis(qv_b, 0u), obb_axis(qv_b, 1u), obb_axis(qv_b, 2u));

  var best_sep = -1e9;
  var best_n = vec3<f32>(0.0, 1.0, 0.0); // points B -> A!
  var best_code = 0u; // 0..2: face of A, 3..5: face of B, 6..14: edge-edge

  for (var i = 0u; i < 3u; i = i + 1u) {
    let ax = a[i];
    let dist_ax = dot(d_vec, ax);
    let sep = abs(dist_ax) - (h_a[i] + obb_proj_r(b[0], b[1], b[2], h_b, ax));
    if (sep >= margin) { return; }
    if (sep > best_sep) {
      best_sep = sep;
      best_n = select(-ax, ax, dist_ax >= 0.0);
      best_code = i;
    }
  }
  for (var j = 0u; j < 3u; j = j + 1u) {
    let ax = b[j];
    let dist_ax = dot(d_vec, ax);
    let sep = abs(dist_ax) - (obb_proj_r(a[0], a[1], a[2], h_a, ax) + h_b[j]);
    if (sep >= margin) { return; }
    if (sep > best_sep) {
      best_sep = sep;
      best_n = select(-ax, ax, dist_ax >= 0.0);
      best_code = 3u + j;
    }
  }
  let face_sep_ref = best_sep;
  for (var i = 0u; i < 3u; i = i + 1u) {
    for (var j = 0u; j < 3u; j = j + 1u) {
      let c = cross(a[i], b[j]);
      let cl = length(c);
      if (cl < 1e-3) { continue; }
      let ax = c / cl;
      let dist_ax = dot(d_vec, ax);
      let sep = abs(dist_ax) - (obb_proj_r(a[0], a[1], a[2], h_a, ax) + obb_proj_r(b[0], b[1], b[2], h_b, ax));
      if (sep >= margin) { return; }
      if (sep > best_sep + 0.002 && sep > face_sep_ref + 0.002) {
        best_sep = sep;
        best_n = select(-ax, ax, dist_ax >= 0.0);
        best_code = 6u + i * 3u + j;
      }
    }
  }

  let m_scale = max(1u, man_mult);

  // Case A: Exact Edge-Edge closest points
  if (best_code >= 6u) {
    let ei = (best_code - 6u) / 3u;
    let ej = (best_code - 6u) % 3u;
    let seg_a = obb_support_edge(pos_a, a, h_a, ei, -best_n);
    let seg_b = obb_support_edge(pos_b, b, h_b, ej, best_n);
    let cl = seg_seg_closest(seg_a[0], seg_a[1], seg_b[0], seg_b[1]);
    let pt_m = 0.5 * (cl.pA + cl.pB);
    let g_ee = select(best_sep, length(cl.pA - cl.pB), best_sep > 0.0);
    emit_pair_contact(
      ia, ba, ib, bb,
      pt_m + best_n * (0.5 * g_ee), pt_m - best_n * (0.5 * g_ee),
      best_n, e_pair, mu_pair, restit_pair, m_scale, ref_len
    );
    return;
  }

  // Case B: Face contact -> 2D Sutherland-Hodgman quad clip against reference face (<= 4 pts!)
  let ref_is_a = best_code < 3u;
  let ref_ax = select(best_code - 3u, best_code, ref_is_a);
  let pos_ref = select(pos_b, pos_a, ref_is_a);
  let pos_inc = select(pos_a, pos_b, ref_is_a);
  let h_ref = select(h_b, h_a, ref_is_a);
  let h_inc = select(h_a, h_b, ref_is_a);
  var ref_axes = b;
  var inc_axes = a;
  if (ref_is_a) { ref_axes = a; inc_axes = b; }
  // Outward normal of reference face pointing toward incident box
  let n_ref = select(best_n, -best_n, ref_is_a);

  let u_idx = (ref_ax + 1u) % 3u;
  let v_idx = (ref_ax + 2u) % 3u;
  let u_ax = ref_axes[u_idx];
  let v_ax = ref_axes[v_idx];
  let hu = h_ref[u_idx];
  let hv = h_ref[v_idx];
  let h_face = h_ref[ref_ax];

  var inc_ax = 0u;
  var best_ad = -1.0;
  var inc_dot = 0.0;
  for (var k = 0u; k < 3u; k = k + 1u) {
    let dk = dot(inc_axes[k], n_ref);
    if (abs(dk) > best_ad) { best_ad = abs(dk); inc_ax = k; inc_dot = dk; }
  }
  let inc_s = select(1.0, -1.0, inc_dot > 0.0);
  let it1 = (inc_ax + 1u) % 3u;
  let it2 = (inc_ax + 2u) % 3u;
  let c_inc = pos_inc + inc_axes[inc_ax] * (inc_s * h_inc[inc_ax]);
  let e1 = inc_axes[it1] * h_inc[it1];
  let e2 = inc_axes[it2] * h_inc[it2];
  let wv = array<vec3<f32>, 4>(c_inc + e1 + e2, c_inc - e1 + e2, c_inc - e1 - e2, c_inc + e1 - e2);

  var polyA: array<vec3<f32>, 8>;
  var polyB: array<vec3<f32>, 8>;
  var n_pts = 4u;
  for (var k = 0u; k < 4u; k = k + 1u) {
    let rel = wv[k] - pos_ref;
    polyA[k] = vec3<f32>(dot(rel, u_ax), dot(rel, v_ax), dot(rel, n_ref) - h_face);
  }

  // 4-plane box clip in reference face (u, v)
  var n_out = 0u;
  for (var k = 0u; k < n_pts; k = k + 1u) {
    let p0 = polyA[k]; let p1 = polyA[(k + 1u) % n_pts];
    let d0 = p0.x + hu; let d1 = p1.x + hu;
    if (d0 >= 0.0 && n_out < 8u) { polyB[n_out] = p0; n_out = n_out + 1u; }
    if ((d0 >= 0.0) != (d1 >= 0.0) && n_out < 8u) { polyB[n_out] = mix(p0, p1, clamp(d0 / (d0 - d1), 0.0, 1.0)); n_out = n_out + 1u; }
  }
  n_pts = n_out;
  if (n_pts > 0u) {
    n_out = 0u;
    for (var k = 0u; k < n_pts; k = k + 1u) {
      let p0 = polyB[k]; let p1 = polyB[(k + 1u) % n_pts];
      let d0 = hu - p0.x; let d1 = hu - p1.x;
      if (d0 >= 0.0 && n_out < 8u) { polyA[n_out] = p0; n_out = n_out + 1u; }
      if ((d0 >= 0.0) != (d1 >= 0.0) && n_out < 8u) { polyA[n_out] = mix(p0, p1, clamp(d0 / (d0 - d1), 0.0, 1.0)); n_out = n_out + 1u; }
    }
    n_pts = n_out;
  }
  if (n_pts > 0u) {
    n_out = 0u;
    for (var k = 0u; k < n_pts; k = k + 1u) {
      let p0 = polyA[k]; let p1 = polyA[(k + 1u) % n_pts];
      let d0 = p0.y + hv; let d1 = p1.y + hv;
      if (d0 >= 0.0 && n_out < 8u) { polyB[n_out] = p0; n_out = n_out + 1u; }
      if ((d0 >= 0.0) != (d1 >= 0.0) && n_out < 8u) { polyB[n_out] = mix(p0, p1, clamp(d0 / (d0 - d1), 0.0, 1.0)); n_out = n_out + 1u; }
    }
    n_pts = n_out;
  }
  if (n_pts > 0u) {
    n_out = 0u;
    for (var k = 0u; k < n_pts; k = k + 1u) {
      let p0 = polyB[k]; let p1 = polyB[(k + 1u) % n_pts];
      let d0 = hv - p0.y; let d1 = hv - p1.y;
      if (d0 >= 0.0 && n_out < 8u) { polyA[n_out] = p0; n_out = n_out + 1u; }
      if ((d0 >= 0.0) != (d1 >= 0.0) && n_out < 8u) { polyA[n_out] = mix(p0, p1, clamp(d0 / (d0 - d1), 0.0, 1.0)); n_out = n_out + 1u; }
    }
    n_pts = n_out;
  }

  // Select up to 4 DEEPEST clipped vertices across ALL n_pts (never skip odd-indexed deepest corners!)
  var sel_vp: array<vec3<f32>, 4>;
  var sel_cnt = 0u;
  for (var k = 0u; k < n_pts; k = k + 1u) {
    let vp = polyA[k];
    if (vp.z < margin) {
      if (sel_cnt < 4u) {
        sel_vp[sel_cnt] = vp;
        sel_cnt = sel_cnt + 1u;
      } else {
        var worst = 0u;
        for (var m = 1u; m < 4u; m = m + 1u) {
          if (sel_vp[m].z > sel_vp[worst].z) { worst = m; }
        }
        if (vp.z < sel_vp[worst].z) {
          sel_vp[worst] = vp;
        }
      }
    }
  }
  for (var k = 0u; k < sel_cnt; k = k + 1u) {
    let vp = sel_vp[k];
    let p_ref_w = pos_ref + u_ax * vp.x + v_ax * vp.y + n_ref * h_face;
    let p_inc_w = p_ref_w + n_ref * vp.z;
    let p_a_w = select(p_inc_w, p_ref_w, ref_is_a);
    let p_b_w = select(p_ref_w, p_inc_w, ref_is_a);
    emit_pair_contact(ia, ba, ib, bb, p_a_w, p_b_w, best_n, e_pair, mu_pair, restit_pair, sel_cnt * m_scale, ref_len);
  }

  // Fallback for diagonal corner-to-corner approach or clipped-out penetrating corner (strict sign guard!)
  if (sel_cnt == 0u && best_sep < margin) {
    var best_k = 0u;
    var best_g = 1e9;
    for (var k = 0u; k < 4u; k = k + 1u) {
      let gk = dot(wv[k] - pos_ref, n_ref) - h_face;
      if (gk < best_g) { best_g = gk; best_k = k; }
    }
    if (best_g < 0.0) {
      // Penetrating corner: ALWAYS use exact outward SAT face normal best_n (never inverted diff!)
      let p_inc_w = wv[best_k];
      let p_ref_w = p_inc_w - n_ref * best_g;
      let p_a_w = select(p_inc_w, p_ref_w, ref_is_a);
      let p_b_w = select(p_ref_w, p_inc_w, ref_is_a);
      emit_pair_contact(ia, ba, ib, bb, p_a_w, p_b_w, best_n, e_pair, mu_pair, restit_pair, m_scale, ref_len);
    } else {
      // Strictly separated (best_g >= 0): Euclidean closest point on reference face
      let rel_p = wv[best_k] - pos_ref;
      let p_ref_w = pos_ref + u_ax * clamp(dot(rel_p, u_ax), -hu, hu) + v_ax * clamp(dot(rel_p, v_ax), -hv, hv) + n_ref * h_face;
      let diff = wv[best_k] - p_ref_w;
      let g_euc = length(diff);
      if (g_euc < margin) {
        let n_euc = safe_norm3(diff, n_ref);
        let n_ba = select(n_euc, -n_euc, ref_is_a);
        let p_a_w = select(wv[best_k], p_ref_w, ref_is_a);
        let p_b_w = select(p_ref_w, wv[best_k], ref_is_a);
        emit_pair_contact(ia, ba, ib, bb, p_a_w, p_b_w, n_ba, e_pair, mu_pair, restit_pair, m_scale, ref_len);
      }
    }
  }
}

struct BestSlot4 {
  pa: array<vec3<f32>, 4>,
  pb: array<vec3<f32>, 4>,
  n: array<vec3<f32>, 4>,
  g: array<f32, 4>,
  pid_a: array<u32, 4>,
  pid_b: array<u32, 4>,
  cnt: u32,
};

fn make_empty_best4() -> BestSlot4 {
  return BestSlot4(
    array<vec3<f32>, 4>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)),
    array<vec3<f32>, 4>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)),
    array<vec3<f32>, 4>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)),
    array<f32, 4>(1e9, 1e9, 1e9, 1e9),
    array<u32, 4>(0xffffffffu, 0xffffffffu, 0xffffffffu, 0xffffffffu),
    array<u32, 4>(0xffffffffu, 0xffffffffu, 0xffffffffu, 0xffffffffu),
    0u
  );
}

fn best4_is_worse(g_a: f32, pa_a: u32, pb_a: u32, g_b: f32, pa_b: u32, pb_b: u32) -> bool {
  if (g_a != g_b) { return g_a > g_b; }
  if (pa_a != pa_b) { return pa_a > pa_b; }
  return pb_a > pb_b;
}

fn push_best4_pid(bs: ptr<function, BestSlot4>, pa: vec3<f32>, pb: vec3<f32>, n: vec3<f32>, g: f32, pid_a: u32, pid_b: u32) {
  if ((*bs).cnt < 4u) {
    let k = (*bs).cnt;
    (*bs).pa[k] = pa; (*bs).pb[k] = pb; (*bs).n[k] = n; (*bs).g[k] = g;
    (*bs).pid_a[k] = pid_a; (*bs).pid_b[k] = pid_b;
    (*bs).cnt = k + 1u;
    return;
  }
  var worst = 0u;
  for (var m = 1u; m < 4u; m = m + 1u) {
    if (best4_is_worse((*bs).g[m], (*bs).pid_a[m], (*bs).pid_b[m], (*bs).g[worst], (*bs).pid_a[worst], (*bs).pid_b[worst])) {
      worst = m;
    }
  }
  if (best4_is_worse((*bs).g[worst], (*bs).pid_a[worst], (*bs).pid_b[worst], g, pid_a, pid_b)) {
    (*bs).pa[worst] = pa; (*bs).pb[worst] = pb; (*bs).n[worst] = n; (*bs).g[worst] = g;
    (*bs).pid_a[worst] = pid_a; (*bs).pid_b[worst] = pid_b;
  }
}

fn push_best4(bs: ptr<function, BestSlot4>, pa: vec3<f32>, pb: vec3<f32>, n: vec3<f32>, g: f32) {
  push_best4_pid(bs, pa, pb, n, g, 0xffffffffu, 0xffffffffu);
}

// Fast feature sampler for Cylinder-vs-Analytic pairs (emits <= 4 best contacts!)
fn sample_cyl_features_into_sdf(
  bs: ptr<function, BestSlot4>,
  sid_x: u32, s_x: f32, pos_x: vec3<f32>, qv_x: vec4<f32>,
  sid_y: u32, s_y: f32, pos_y: vec3<f32>, qv_y: vec4<f32>,
  x_is_a: bool, margin: f32
) {
  if (sid_x == 1u) {
    // 8 top-rim + 8 mid-barrel + 8 bottom-rim + 2 cap centers = 26 exact surface points (catches sideways barrel-edge!)
    for (var k = 0u; k < 8u; k = k + 1u) {
      let th = f32(k) * (2.0 * PPF_PI / 8.0);
      let cx = cos(th) * s_x;
      let cz = sin(th) * s_x;
      for (var ring = 0u; ring < 3u; ring = ring + 1u) {
        let ry = select(select(-s_x, 0.0, ring == 1u), s_x, ring == 2u);
        let wp = pos_x + q_rot(qv_x, vec3<f32>(cx, ry, cz));
        let res = eval_shape_sdf_local(sid_y, s_y, q_rot_inv(qv_y, wp - pos_y));
        if (res.w < margin) {
          let ny = safe_norm3(q_rot(qv_y, res.xyz), vec3<f32>(0.0, 1.0, 0.0));
          let n_ba = select(-ny, ny, x_is_a);
          let p_on_y = wp - ny * res.w;
          push_best4(bs, select(p_on_y, wp, x_is_a), select(wp, p_on_y, x_is_a), n_ba, res.w);
        }
      }
    }
    for (var side = 0u; side < 2u; side = side + 1u) {
      let wp = pos_x + q_rot(qv_x, vec3<f32>(0.0, select(-s_x, s_x, side == 1u), 0.0));
      let res = eval_shape_sdf_local(sid_y, s_y, q_rot_inv(qv_y, wp - pos_y));
      if (res.w < margin) {
        let ny = safe_norm3(q_rot(qv_y, res.xyz), vec3<f32>(0.0, 1.0, 0.0));
        let n_ba = select(-ny, ny, x_is_a);
        let p_on_y = wp - ny * res.w;
        push_best4(bs, select(p_on_y, wp, x_is_a), select(wp, p_on_y, x_is_a), n_ba, res.w);
      }
    }
  } else if (sid_x == 0u) {
    // 8 Box corners + 6 face centers + 12 edge midpoints = 26 points (catches cylinder resting across box edge!)
    for (var c = 0u; c < 8u; c = c + 1u) {
      let lp = vec3<f32>(
        select(-s_x, s_x, (c & 1u) != 0u),
        select(-s_x, s_x, (c & 2u) != 0u),
        select(-s_x, s_x, (c & 4u) != 0u)
      );
      let wp = pos_x + q_rot(qv_x, lp);
      let res = eval_shape_sdf_local(sid_y, s_y, q_rot_inv(qv_y, wp - pos_y));
      if (res.w < margin) {
        let ny = safe_norm3(q_rot(qv_y, res.xyz), vec3<f32>(0.0, 1.0, 0.0));
        let n_ba = select(-ny, ny, x_is_a);
        let p_on_y = wp - ny * res.w;
        push_best4(bs, select(p_on_y, wp, x_is_a), select(wp, p_on_y, x_is_a), n_ba, res.w);
      }
    }
    let faces = array<vec3<f32>, 6>(
      vec3<f32>(1.0, 0.0, 0.0), vec3<f32>(-1.0, 0.0, 0.0),
      vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(0.0, -1.0, 0.0),
      vec3<f32>(0.0, 0.0, 1.0), vec3<f32>(0.0, 0.0, -1.0)
    );
    for (var f = 0u; f < 6u; f = f + 1u) {
      let wp = pos_x + q_rot(qv_x, faces[f] * s_x);
      let res = eval_shape_sdf_local(sid_y, s_y, q_rot_inv(qv_y, wp - pos_y));
      if (res.w < margin) {
        let ny = safe_norm3(q_rot(qv_y, res.xyz), vec3<f32>(0.0, 1.0, 0.0));
        let n_ba = select(-ny, ny, x_is_a);
        let p_on_y = wp - ny * res.w;
        push_best4(bs, select(p_on_y, wp, x_is_a), select(wp, p_on_y, x_is_a), n_ba, res.w);
      }
    }
    let edges = array<vec3<f32>, 12>(
      vec3<f32>(0.0, -1.0, -1.0), vec3<f32>(0.0, 1.0, -1.0), vec3<f32>(0.0, -1.0, 1.0), vec3<f32>(0.0, 1.0, 1.0),
      vec3<f32>(-1.0, 0.0, -1.0), vec3<f32>(1.0, 0.0, -1.0), vec3<f32>(-1.0, 0.0, 1.0), vec3<f32>(1.0, 0.0, 1.0),
      vec3<f32>(-1.0, -1.0, 0.0), vec3<f32>(1.0, -1.0, 0.0), vec3<f32>(-1.0, 1.0, 0.0), vec3<f32>(1.0, 1.0, 0.0)
    );
    for (var e = 0u; e < 12u; e = e + 1u) {
      let wp = pos_x + q_rot(qv_x, edges[e] * s_x);
      let res = eval_shape_sdf_local(sid_y, s_y, q_rot_inv(qv_y, wp - pos_y));
      if (res.w < margin) {
        let ny = safe_norm3(q_rot(qv_y, res.xyz), vec3<f32>(0.0, 1.0, 0.0));
        let n_ba = select(-ny, ny, x_is_a);
        let p_on_y = wp - ny * res.w;
        push_best4(bs, select(p_on_y, wp, x_is_a), select(wp, p_on_y, x_is_a), n_ba, res.w);
      }
    }
  } else if (sid_x >= 3u && sid_x <= 9u) {
    let hs = 0.498 * s_x;
    for (var k = 0u; k < 4u; k = k + 1u) {
      let bc = tetris_block_center(sid_x, k) * s_x;
      let bc_w = pos_x + q_rot(qv_x, bc);
      if (length(bc_w - pos_y) >= s_x * 0.87 + s_y * 1.45 + margin) { continue; }
      for (var c = 0u; c < 8u; c = c + 1u) {
        let lp = bc + vec3<f32>(
          select(-hs, hs, (c & 1u) != 0u),
          select(-hs, hs, (c & 2u) != 0u),
          select(-hs, hs, (c & 4u) != 0u)
        );
        let wp = pos_x + q_rot(qv_x, lp);
        let res = eval_shape_sdf_local(sid_y, s_y, q_rot_inv(qv_y, wp - pos_y));
        if (res.w < margin) {
          let ny = safe_norm3(q_rot(qv_y, res.xyz), vec3<f32>(0.0, 1.0, 0.0));
          let n_ba = select(-ny, ny, x_is_a);
          let p_on_y = wp - ny * res.w;
          push_best4(bs, select(p_on_y, wp, x_is_a), select(wp, p_on_y, x_is_a), n_ba, res.w);
        }
      }
    }
  }
}

fn store_best4_wg(lid: u32, bs: BestSlot4) {
  let base = lid * 4u;
  for (var k = 0u; k < 4u; k = k + 1u) {
    if (k < bs.cnt) {
      wg_pa_g[base + k] = vec4<f32>(bs.pa[k], bs.g[k]);
      wg_pb[base + k] = vec4<f32>(bs.pb[k], 0.0);
      wg_n[base + k] = vec4<f32>(bs.n[k], 0.0);
      wg_pid[base + k] = vec2<u32>(bs.pid_a[k], bs.pid_b[k]);
    }
  }
  wg_cnt[lid] = bs.cnt;
}

@compute @workgroup_size(32)
fn ppf_build_pair_contacts(
  @builtin(workgroup_id) wg_id: vec3<u32>,
  @builtin(local_invocation_id) local_id: vec3<u32>
) {
  let pair_idx = wg_id.x;
  let lid = local_id.x;
  let pair_cnt = min(arrayLength(&candidate_pairs), ppf.max_bsorted);
  if (pair_idx >= pair_cnt) { return; }
  let pair = candidate_pairs[pair_idx];
  let ia = pair.x;
  let ib = pair.y;
  if (ia >= ppf.body_count || ib >= ppf.body_count) { return; }

  let ba = bodies[ia];
  let bb = bodies[ib];
  let bound_a = body_bound_radius(ba);
  let bound_b = body_bound_radius(bb);
  let sid_a = u32(round(ba.info.y));
  let sid_b = u32(round(bb.info.y));
  let s_a = body_vis_scale(ba);
  let s_b = body_vis_scale(bb);
  let qv_a = body_vis_quat(ba);
  let qv_b = body_vis_quat(bb);
  let mat_a = materials[min(u32(round(ba.info.x)), ppf.mat_count - 1u)];
  let mat_b = materials[min(u32(round(bb.info.x)), ppf.mat_count - 1u)];
  let e_pair = (2.0 * mat_a.mech.z * mat_b.mech.z) / max(0.1, mat_a.mech.z + mat_b.mech.z);
  let mu_pair = 0.5 * (mat_a.surf.w + mat_b.surf.w);
  let restit_pair = 0.5 * (mat_a.surf.z + mat_b.surf.z);
  let ref_len = max(0.05, min(s_a, s_b));
  let margin = ppf.ghat + 0.025;
  let dist_c = length(ba.pos_m.xyz - bb.pos_m.xyz);

  // Cases 1-3: Analytic (< 10) vs Analytic (< 10) — exact existing single-lane manifold (workgroup-uniform branch!)
  if (sid_a < 10u && sid_b < 10u) {
    if (lid == 0u) {
      if ((sid_a == 2u) || (sid_b == 2u)) {
        if (sid_a == 2u && sid_b == 2u) {
          let g = dist_c - (s_a + s_b);
          if (g < margin) {
            let n = safe_norm3(ba.pos_m.xyz - bb.pos_m.xyz, vec3<f32>(0.0, 1.0, 0.0));
            emit_pair_contact(ia, ba, ib, bb, ba.pos_m.xyz - n * s_a, bb.pos_m.xyz + n * s_b, n, e_pair, mu_pair, restit_pair, 1u, ref_len);
          }
        } else if (sid_a == 2u) {
          let res = eval_shape_sdf_local(sid_b, s_b, q_rot_inv(qv_b, ba.pos_m.xyz - bb.pos_m.xyz));
          let g = res.w - s_a;
          if (g < margin) {
            let n = safe_norm3(q_rot(qv_b, res.xyz), safe_norm3(ba.pos_m.xyz - bb.pos_m.xyz, vec3<f32>(0.0, 1.0, 0.0)));
            let pa = ba.pos_m.xyz - n * s_a;
            emit_pair_contact(ia, ba, ib, bb, pa, pa - n * g, n, e_pair, mu_pair, restit_pair, 1u, ref_len);
          }
        } else {
          let res = eval_shape_sdf_local(sid_a, s_a, q_rot_inv(qv_a, bb.pos_m.xyz - ba.pos_m.xyz));
          let g = res.w - s_b;
          if (g < margin) {
            let n_out_a = safe_norm3(q_rot(qv_a, res.xyz), safe_norm3(bb.pos_m.xyz - ba.pos_m.xyz, vec3<f32>(0.0, 1.0, 0.0)));
            let n = -n_out_a;
            let pb = bb.pos_m.xyz + n * s_b;
            emit_pair_contact(ia, ba, ib, bb, pb + n * g, pb, n, e_pair, mu_pair, restit_pair, 1u, ref_len);
          }
        }
      } else if ((sid_a == 0u || (sid_a >= 3u && sid_a <= 9u)) && (sid_b == 0u || (sid_b >= 3u && sid_b <= 9u))) {
        let n_sub_a = select(4u, 1u, sid_a == 0u);
        let n_sub_b = select(4u, 1u, sid_b == 0u);
        let h_a = vec3<f32>(select(0.498 * s_a, s_a, sid_a == 0u));
        let h_b = vec3<f32>(select(0.498 * s_b, s_b, sid_b == 0u));
        let sub_r_sum = length(h_a) + length(h_b) + margin;
        var sub_mult = 1u;
        if (n_sub_a > 1u || n_sub_b > 1u) {
          var near_pairs = 0u;
          for (var ka = 0u; ka < n_sub_a; ka = ka + 1u) {
            let c_a = select(ba.pos_m.xyz + q_rot(qv_a, tetris_block_center(sid_a, ka) * s_a), ba.pos_m.xyz, sid_a == 0u);
            if (n_sub_a > 1u && length(c_a - bb.pos_m.xyz) >= length(h_a) + bound_b + margin) { continue; }
            for (var kb = 0u; kb < n_sub_b; kb = kb + 1u) {
              let c_b = select(bb.pos_m.xyz + q_rot(qv_b, tetris_block_center(sid_b, kb) * s_b), bb.pos_m.xyz, sid_b == 0u);
              if (length(c_a - c_b) < sub_r_sum) { near_pairs = near_pairs + 1u; }
            }
          }
          sub_mult = max(1u, near_pairs);
        }
        for (var ka = 0u; ka < n_sub_a; ka = ka + 1u) {
          let c_a = select(ba.pos_m.xyz + q_rot(qv_a, tetris_block_center(sid_a, ka) * s_a), ba.pos_m.xyz, sid_a == 0u);
          if (n_sub_a > 1u && length(c_a - bb.pos_m.xyz) >= length(h_a) + bound_b + margin) { continue; }
          for (var kb = 0u; kb < n_sub_b; kb = kb + 1u) {
            let c_b = select(bb.pos_m.xyz + q_rot(qv_b, tetris_block_center(sid_b, kb) * s_b), bb.pos_m.xyz, sid_b == 0u);
            solve_obb_pair_emit(ia, ba, c_a, qv_a, h_a, ib, bb, c_b, qv_b, h_b, e_pair, mu_pair, restit_pair, sub_mult, ref_len, margin);
          }
        }
      } else {
        var bs = make_empty_best4();
        if (sid_a == 1u && sid_b == 1u) {
          let ax_a = safe_norm3(q_rot(qv_a, vec3<f32>(0.0, 1.0, 0.0)), vec3<f32>(0.0, 1.0, 0.0));
          let ax_b = safe_norm3(q_rot(qv_b, vec3<f32>(0.0, 1.0, 0.0)), vec3<f32>(0.0, 1.0, 0.0));
          let cl = seg_seg_closest(ba.pos_m.xyz - ax_a * s_a, ba.pos_m.xyz + ax_a * s_a, bb.pos_m.xyz - ax_b * s_b, bb.pos_m.xyz + ax_b * s_b);
          let diff = cl.pA - cl.pB;
          let d_seg = length(diff);
          let g_seg = d_seg - (s_a + s_b);
          if (g_seg < margin && d_seg > 1e-5) {
            let n = diff / d_seg;
            if (abs(dot(n, ax_a)) < 0.72 && abs(dot(n, ax_b)) < 0.72) {
              push_best4(&bs, cl.pA - n * s_a, cl.pB + n * s_b, n, g_seg);
            }
          }
        }
        sample_cyl_features_into_sdf(&bs, sid_a, s_a, ba.pos_m.xyz, qv_a, sid_b, s_b, bb.pos_m.xyz, qv_b, true, margin);
        sample_cyl_features_into_sdf(&bs, sid_b, s_b, bb.pos_m.xyz, qv_b, sid_a, s_a, ba.pos_m.xyz, qv_a, false, margin);
        for (var k = 0u; k < bs.cnt; k = k + 1u) {
          emit_pair_contact(ia, ba, ib, bb, bs.pa[k], bs.pb[k], bs.n[k], e_pair, mu_pair, restit_pair, bs.cnt, ref_len);
        }
      }
    }
    return;
  }

  // Cases 4 & 5: All 32 warp lanes cooperate across cloud particles with uniform tree reduction!
  var bs = make_empty_best4();
  if (sid_a < 10u && sid_b >= 10u) {
    let p_off = u32(round(bb.info.z));
    let p_cnt = u32(round(bb.info.w));
    let k_stride = max(1u, p_cnt / 512u);
    for (var k = lid * k_stride; k < p_cnt; k = k + 32u * k_stride) {
      let pidx = p_off + k;
      if (pidx >= ppf.particle_count) { break; }
      let lp = local_parts[pidx];
      let wp = bb.pos_m.xyz + q_rot(bb.quat, lp.lpos_r.xyz);
      let res = eval_shape_sdf_local(sid_a, s_a, q_rot_inv(qv_a, wp - ba.pos_m.xyz));
      let g = res.w - lp.lpos_r.w;
      if (g < margin) {
        let n_out_a = safe_norm3(q_rot(qv_a, res.xyz), safe_norm3(wp - ba.pos_m.xyz, vec3<f32>(0.0, 1.0, 0.0)));
        let n = -n_out_a;
        let pb = wp + n * lp.lpos_r.w;
        push_best4_pid(&bs, pb + n * g, pb, n, g, 0xffffffffu, pidx);
      }
    }
  } else if (sid_a >= 10u && sid_b < 10u) {
    let p_off = u32(round(ba.info.z));
    let p_cnt = u32(round(ba.info.w));
    let k_stride = max(1u, p_cnt / 512u);
    for (var k = lid * k_stride; k < p_cnt; k = k + 32u * k_stride) {
      let pidx = p_off + k;
      if (pidx >= ppf.particle_count) { break; }
      let lp = local_parts[pidx];
      let wp = ba.pos_m.xyz + q_rot(ba.quat, lp.lpos_r.xyz);
      let res = eval_shape_sdf_local(sid_b, s_b, q_rot_inv(qv_b, wp - bb.pos_m.xyz));
      let g = res.w - lp.lpos_r.w;
      if (g < margin) {
        let n = safe_norm3(q_rot(qv_b, res.xyz), safe_norm3(wp - bb.pos_m.xyz, vec3<f32>(0.0, 1.0, 0.0)));
        let pa = wp - n * lp.lpos_r.w;
        push_best4_pid(&bs, pa, pa - n * g, n, g, pidx, 0xffffffffu);
      }
    }
  } else {
    let p_off_a = u32(round(ba.info.z));
    let p_cnt_a = u32(round(ba.info.w));
    let ka_stride = max(1u, p_cnt_a / 512u);
    let p_off_b = u32(round(bb.info.z));
    let p_cnt_b = u32(round(bb.info.w));
    let kb_stride = max(1u, p_cnt_b / 512u);
    let na_steps = (p_cnt_a + ka_stride - 1u) / ka_stride;
    let nb_steps = (p_cnt_b + kb_stride - 1u) / kb_stride;
    let total_pairs = na_steps * nb_steps;

    if (na_steps < 16u || total_pairs <= 1024u) {
      for (var flat = lid; flat < total_pairs; flat = flat + 32u) {
        let ka = (flat / max(1u, nb_steps)) * ka_stride;
        let kb = (flat % max(1u, nb_steps)) * kb_stride;
        let idx_a = p_off_a + ka;
        let idx_b = p_off_b + kb;
        if (idx_a >= ppf.particle_count || idx_b >= ppf.particle_count) { continue; }
        let lpa = local_parts[idx_a];
        let lpb = local_parts[idx_b];
        let wpa = ba.pos_m.xyz + q_rot(ba.quat, lpa.lpos_r.xyz);
        let wpb = bb.pos_m.xyz + q_rot(bb.quat, lpb.lpos_r.xyz);
        let diff = wpa - wpb;
        let d = length(diff);
        let g = d - (lpa.lpos_r.w + lpb.lpos_r.w);
        if (g < margin) {
          let n = safe_norm3(diff, vec3<f32>(0.0, 1.0, 0.0));
          push_best4_pid(&bs, wpa - n * lpa.lpos_r.w, wpb + n * lpb.lpos_r.w, n, g, idx_a, idx_b);
        }
      }
    } else {
      for (var ka_i = lid; ka_i < na_steps; ka_i = ka_i + 32u) {
        let idx_a = p_off_a + ka_i * ka_stride;
        if (idx_a >= ppf.particle_count) { break; }
        let lpa = local_parts[idx_a];
        let wpa = ba.pos_m.xyz + q_rot(ba.quat, lpa.lpos_r.xyz);
        if (length(wpa - bb.pos_m.xyz) >= bound_b + lpa.lpos_r.w + margin) { continue; }
        for (var kb_i = 0u; kb_i < nb_steps; kb_i = kb_i + 1u) {
          let idx_b = p_off_b + kb_i * kb_stride;
          if (idx_b >= ppf.particle_count) { break; }
          let lpb = local_parts[idx_b];
          let wpb = bb.pos_m.xyz + q_rot(bb.quat, lpb.lpos_r.xyz);
          let diff = wpa - wpb;
          let d = length(diff);
          let g = d - (lpa.lpos_r.w + lpb.lpos_r.w);
          if (g < margin) {
            let n = safe_norm3(diff, vec3<f32>(0.0, 1.0, 0.0));
            push_best4_pid(&bs, wpa - n * lpa.lpos_r.w, wpb + n * lpb.lpos_r.w, n, g, idx_a, idx_b);
          }
        }
      }
    }
  }

  // Deterministic 5-step workgroup tree reduction merging 32 lanes' BestSlot4 manifolds (uniform barrier!)
  store_best4_wg(lid, bs);
  workgroupBarrier();
  for (var stride = 16u; stride >= 1u; stride = stride >> 1u) {
    if (lid < stride) {
      let other_lid = lid + stride;
      let other_cnt = wg_cnt[other_lid];
      let obase = other_lid * 4u;
      for (var k = 0u; k < other_cnt; k = k + 1u) {
        let pag = wg_pa_g[obase + k];
        let pb = wg_pb[obase + k].xyz;
        let nn = wg_n[obase + k].xyz;
        let pid = wg_pid[obase + k];
        push_best4_pid(&bs, pag.xyz, pb, nn, pag.w, pid.x, pid.y);
      }
      store_best4_wg(lid, bs);
    }
    workgroupBarrier();
  }

  if (lid == 0u) {
    for (var k = 0u; k < bs.cnt; k = k + 1u) {
      emit_pair_contact_pid(ia, ba, ib, bb, bs.pa[k], bs.pb[k], bs.n[k], e_pair, mu_pair, restit_pair, bs.cnt, ref_len, bs.pid_a[k], bs.pid_b[k]);
    }
  }
}
`,bf=`
${pf}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read_write> contact_meta: array<u32>;
@group(0) @binding(2) var<storage, read_write> indirect_args: array<u32>;

@compute @workgroup_size(64)
fn ppf_prepare_indirect(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x == 0u) {
    let clamped = min(contact_meta[0], ppf.max_contacts);
    contact_meta[1] = clamped;
    indirect_args[0] = (clamped + 63u) / 64u;
    indirect_args[1] = 1u;
    indirect_args[2] = 1u;
  }
}
`,xf=`
${pf}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(2) var<storage, read> prev_bodies: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(4) var<storage, read> body_stats: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read_write> contacts: array<ContactRow>;
@group(0) @binding(6) var<storage, read> contact_meta: array<u32>;
@group(0) @binding(7) var<storage, read_write> body_accum: array<atomic<u32>>;

// Exact IEEE-754 CAS float atomic add & max with strict NaN/Inf guards and high-contention spin bound!
fn atomic_add_f32(idx: u32, delta: f32) {
  if (!(abs(delta) > 1e-12) || !(abs(delta) < 1e20)) { return; }
  var old_bits = atomicLoad(&body_accum[idx]);
  for (var spin = 0u; spin < 256u; spin = spin + 1u) {
    let next_val = bitcast<f32>(old_bits) + delta;
    if (!(abs(next_val) < 1e20)) { break; }
    let next_bits = bitcast<u32>(next_val);
    let res = atomicCompareExchangeWeak(&body_accum[idx], old_bits, next_bits);
    if (res.exchanged) { break; }
    old_bits = res.old_value;
  }
}

fn atomic_max_f32(idx: u32, val: f32) {
  if (!(val > 0.0) || !(val < 1e20)) { return; }
  var old_bits = atomicLoad(&body_accum[idx]);
  for (var spin = 0u; spin < 256u; spin = spin + 1u) {
    let cur = bitcast<f32>(old_bits);
    if (!(val > cur)) { break; }
    let next_bits = bitcast<u32>(val);
    let res = atomicCompareExchangeWeak(&body_accum[idx], old_bits, next_bits);
    if (res.exchanged) { break; }
    old_bits = res.old_value;
  }
}

@compute @workgroup_size(64)
fn ppf_clear_accum(@builtin(global_invocation_id) gid: vec3<u32>) {
  let bi = gid.x;
  if (bi >= ppf.body_count) { return; }
  let base = bi * 20u;
  for (var k = 0u; k < 20u; k = k + 1u) {
    atomicStore(&body_accum[base + k], 0u);
  }
}

@compute @workgroup_size(64)
fn ppf_iter_contacts(@builtin(global_invocation_id) gid: vec3<u32>) {
  let ci = gid.x;
  let total_c = contact_meta[1];
  if (ci >= total_c) { return; }

  let c = contacts[ci];
  let ia = u32(round(c.cinfo.x));
  let ib_i = i32(round(c.cinfo.y));
  let has_b = (ib_i >= 0 && u32(ib_i) < ppf.body_count);
  let ba = bodies[ia];
  if (ba.thermo_scale.y <= 0.05) { return; }

  let a_dyn = ba.pos_m.w > 0.0;
  let inv_m_a = select(0.0, 1.0 / max(1e-6, ba.pos_m.w), a_dyn);
  let inv_I_a = select(vec3<f32>(0.0), vec3<f32>(1.0) / body_eff_inertia(ba), a_dyn);

  var bb: HybridBody;
  var b_dyn = false;
  var inv_m_b = 0.0;
  var inv_I_b = vec3<f32>(0.0);
  if (has_b) {
    bb = bodies[u32(ib_i)];
    if (bb.thermo_scale.y <= 0.05) { return; }
    b_dyn = bb.pos_m.w > 0.0;
    inv_m_b = select(0.0, 1.0 / max(1e-6, bb.pos_m.w), b_dyn);
    inv_I_b = select(vec3<f32>(0.0), vec3<f32>(1.0) / body_eff_inertia(bb), b_dyn);
  }
  if (!a_dyn && !b_dyn) { return; }

  let n = c.n_ref.xyz; // unit normal B -> A
  let r_a_w = q_rot(ba.quat, c.ra_rest.xyz);
  let p_a = ba.pos_m.xyz + r_a_w;
  var r_b_w = vec3<f32>(0.0);
  var p_b = c.rb_kind.xyz;
  if (has_b) {
    r_b_w = q_rot(bb.quat, c.rb_kind.xyz);
    p_b = bb.pos_m.xyz + r_b_w;
  }

  // Exact live SE(3) signed gap g = dot(p_a - p_b, n) (NaN-safe negated predicate!)
  let g = dot(p_a - p_b, n);
  if (!(g < ppf.ghat)) { return; }

  let dg = ppf_barrier_step(g, ppf.ghat, c.cinfo.z, ppf.stiffness_scale);
  if (!(dg > 1e-7)) { return; }

  // Generalized inverse masses
  let rna = cross(r_a_w, n);
  let wa_raw = select(0.0, inv_m_a + dot(rna, apply_inv_I_world(ba.quat, inv_I_a, rna)), a_dyn);
  let rnb = cross(r_b_w, n);
  let wb_raw = select(0.0, inv_m_b + dot(rnb, apply_inv_I_world(bb.quat, inv_I_b, rnb)), b_dyn);

  // Directional support bracing (strictly guarded against OOB static-contact reads!)
  let br_a_vec = body_stats[ia * 2u + 0u].xyz;
  var br_b_vec = vec3<f32>(0.0);
  if (has_b) {
    br_b_vec = body_stats[u32(ib_i) * 2u + 0u].xyz;
  }
  let br_a = select(1.0, clamp(dot(br_a_vec, -n), 0.0, 1.0), a_dyn);
  let br_b = select(1.0, clamp(dot(br_b_vec, n), 0.0, 1.0), b_dyn);

  // Exact Newton's 3rd Law on all free/glancing dynamic-dynamic pairs (share_a == share_b == 1.0 -> j_n_a == -j_n_b).
  // Only when a body is directly braced against an infinite-mass static floor along -n (br >= 0.72), bounded
  // Guendelman-Bridson static-support shock propagation transfers the excess normal reaction to the static floor!
  let br_a_strong = smoothstep(0.72, 0.96, br_a);
  let br_b_strong = smoothstep(0.72, 0.96, br_b);
  let share_a = mix(1.0, 0.25, br_a_strong);
  let share_b = mix(1.0, 0.25, br_b_strong);
  let wa_eff = wa_raw * share_a;
  let wb_eff = wb_raw * share_b;
  let w_tot = wa_eff + wb_eff;
  if (!(w_tot > 1e-9)) { return; }

  let lam_n = dg / w_tot;
  let w_raw_tot = max(1e-9, wa_raw + wb_raw);
  let lam_n_phys = dg / w_raw_tot;

  // PeerCompute Regularized Coulomb Friction from pre-step poses
  let p_a_prev = prev_bodies[ia * 4u + 0u].xyz + q_rot(prev_bodies[ia * 4u + 1u], c.ra_rest.xyz);
  let kind_pack = u32(round(c.rb_kind.w));
  let kind = kind_pack & 15u;
  var p_b_prev = p_b;
  if (has_b) {
    let ib = u32(ib_i);
    p_b_prev = prev_bodies[ib * 4u + 0u].xyz + q_rot(prev_bodies[ib * 4u + 1u], c.rb_kind.xyz);
  } else if (kind == 3u) {
    p_b_prev = p_b - ppf.sphere_vel_jcnt.xyz * ppf.dt;
  }
  let rel_disp = (p_a - p_a_prev) - (p_b - p_b_prev);
  let tang = rel_disp - n * dot(rel_disp, n);
  let t_len = length(tang);
  let mu_eff = c.cinfo.w * ppf.friction_scale;

  var j_t = vec3<f32>(0.0);
  // Full SO(3)-invariant 3x3 symmetric PSD Contact Gram Matrix M = sum(n*n^T + t_hat*t_hat^T)
  // guarantees exact orientation invariance, 0 deg tilted-face deflection, and spectral radius < 1!
  var m_diag = n * n;
  var m_off = vec3<f32>(n.x * n.y, n.x * n.z, n.y * n.z);
  if (mu_eff > 1e-4 && t_len > 1e-6) {
    let t_hat = tang / t_len;
    let rta = cross(r_a_w, t_hat);
    var wt = select(0.0, inv_m_a + dot(rta, apply_inv_I_world(ba.quat, inv_I_a, rta)), a_dyn);
    if (b_dyn) {
      let rtb = cross(r_b_w, t_hat);
      wt = wt + inv_m_b + dot(rtb, apply_inv_I_world(bb.quat, inv_I_b, rtb));
    }
    if (wt > 1e-9) {
      let lam_stick = t_len / wt;
      let reg = t_len / max(ppf.friction_eps, t_len);
      let lam_t = min(lam_stick, mu_eff * lam_n_phys * reg);
      if (lam_t > 0.0) {
        j_t = -t_hat * lam_t;
        m_diag = m_diag + t_hat * t_hat;
        m_off = m_off + vec3<f32>(t_hat.x * t_hat.y, t_hat.x * t_hat.z, t_hat.y * t_hat.z);
      }
    }
  }

  let j_n_a = n * (lam_n * share_a);
  let j_n_b = -n * (lam_n * share_b);

  // Galilean-invariant relative velocity & normal impact speed at contact point
  let va_c = prev_bodies[ia * 4u + 2u].xyz + cross(prev_bodies[ia * 4u + 3u].xyz, r_a_w);
  var vb_c = vec3<f32>(0.0);
  if (has_b) {
    let ib = u32(ib_i);
    vb_c = prev_bodies[ib * 4u + 2u].xyz + cross(prev_bodies[ib * 4u + 3u].xyz, r_b_w);
  } else if (kind == 3u) {
    vb_c = ppf.sphere_vel_jcnt.xyz;
  }
  let v_rel_vec = va_c - vb_c;
  let v_rel_mag = length(v_rel_vec);
  let vn_pre_c = dot(v_rel_vec, n);
  let vt_pre_c = length(v_rel_vec - n * vn_pre_c);
  let impact_v = max(0.0, -vn_pre_c);

  // Race-free per-contact work & TOI tracking (each ci is uniquely owned by gid.x == ci!)
  if (c.pre_kin.w < -0.5) {
    let g_pre = dot(p_a_prev - p_b_prev, n);
    let toi_frac = select(0.0, clamp(g_pre / max(1e-5, -vn_pre_c * max(1e-5, ppf.dt)), 0.0, 1.0), g_pre > 0.0 && vn_pre_c < -1e-5);
    contacts[ci].pre_kin = vec4<f32>(g_pre, vn_pre_c, vt_pre_c, toi_frac);
  }
  let inv_dt_imp = 0.94 / max(1e-5, ppf.dt);
  contacts[ci].part_ids_imp.z = contacts[ci].part_ids_imp.z + lam_n_phys * inv_dt_imp;
  contacts[ci].part_ids_imp.w = contacts[ci].part_ids_imp.w + length(j_t) * inv_dt_imp;
  let pen_strain = clamp(max(0.0, -g) / max(0.05, c.n_ref.w), 0.0, 1.0);
  let kinetic_stress_on = (impact_v > 2.2) || (impact_v > 0.85 && pen_strain > 0.35);
  let track_stress = kinetic_stress_on && (ppf.fracture_gain > 0.001 || ppf.thermal_gain > 0.001);

  // Accumulate onto Body A (stride 20u: 0..2 dx, 3..5 dth, 6..11 sym3 Gram M, 12..14 brace, 15 v_rel, 16 impact_v, 17 stress)
  if (a_dyn) {
    let base_a = ia * 20u;
    let dx_a = (j_n_a + j_t) * inv_m_a;
    let dth_a = apply_inv_I_world(ba.quat, inv_I_a, cross(r_a_w, j_n_a + j_t));
    atomic_add_f32(base_a + 0u, dx_a.x);
    atomic_add_f32(base_a + 1u, dx_a.y);
    atomic_add_f32(base_a + 2u, dx_a.z);
    atomic_add_f32(base_a + 3u, dth_a.x);
    atomic_add_f32(base_a + 4u, dth_a.y);
    atomic_add_f32(base_a + 5u, dth_a.z);
    atomic_add_f32(base_a + 6u, m_diag.x);
    atomic_add_f32(base_a + 7u, m_diag.y);
    atomic_add_f32(base_a + 8u, m_diag.z);
    atomic_add_f32(base_a + 9u, m_off.x);
    atomic_add_f32(base_a + 10u, m_off.y);
    atomic_add_f32(base_a + 11u, m_off.z);
    if (!b_dyn || br_b > 0.15) {
      let inh = select(0.92 * br_b, 1.0, !b_dyn);
      atomic_add_f32(base_a + 12u, n.x * inh);
      atomic_add_f32(base_a + 13u, n.y * inh);
      atomic_add_f32(base_a + 14u, n.z * inh);
    }
    atomic_max_f32(base_a + 15u, v_rel_mag);
    atomic_max_f32(base_a + 16u, impact_v);
    if (track_stress) {
      let mat_a = materials[min(u32(round(ba.info.x)), ppf.mat_count - 1u)];
      var coeff = 0.14;
      var m_imp = 1.0;
      if (kind == 3u) { coeff = 0.22; m_imp = 1.5; }
      else if (has_b) {
        let mat_b = materials[min(u32(round(bb.info.x)), ppf.mat_count - 1u)];
        coeff = 0.16;
        m_imp = sqrt(clamp(mat_b.mech.x / max(100.0, mat_a.mech.x), 0.15, 12.0));
      }
      // Unscaled physical impact stress (fracture_gain applied in recover_velocity so ductile heating works even when fractureGain==0!)
      let raw_stress_a = impact_v * coeff * m_imp + max(0.0, pen_strain - 0.25) * 0.9 * c.cinfo.z;
      atomic_max_f32(base_a + 17u, raw_stress_a);
    }
  }

  // Accumulate exact opposite onto Body B!
  if (b_dyn) {
    let ib = u32(ib_i);
    let base_b = ib * 20u;
    let dx_b = (j_n_b - j_t) * inv_m_b;
    let dth_b = apply_inv_I_world(bb.quat, inv_I_b, cross(r_b_w, j_n_b - j_t));
    atomic_add_f32(base_b + 0u, dx_b.x);
    atomic_add_f32(base_b + 1u, dx_b.y);
    atomic_add_f32(base_b + 2u, dx_b.z);
    atomic_add_f32(base_b + 3u, dth_b.x);
    atomic_add_f32(base_b + 4u, dth_b.y);
    atomic_add_f32(base_b + 5u, dth_b.z);
    atomic_add_f32(base_b + 6u, m_diag.x);
    atomic_add_f32(base_b + 7u, m_diag.y);
    atomic_add_f32(base_b + 8u, m_diag.z);
    atomic_add_f32(base_b + 9u, m_off.x);
    atomic_add_f32(base_b + 10u, m_off.y);
    atomic_add_f32(base_b + 11u, m_off.z);
    if (!a_dyn || br_a > 0.15) {
      let inh = select(0.92 * br_a, 1.0, !a_dyn);
      atomic_add_f32(base_b + 12u, -n.x * inh);
      atomic_add_f32(base_b + 13u, -n.y * inh);
      atomic_add_f32(base_b + 14u, -n.z * inh);
    }
    atomic_max_f32(base_b + 15u, v_rel_mag);
    atomic_max_f32(base_b + 16u, impact_v);
    if (track_stress) {
      let mat_a = materials[min(u32(round(ba.info.x)), ppf.mat_count - 1u)];
      let mat_b = materials[min(u32(round(bb.info.x)), ppf.mat_count - 1u)];
      let m_imp = sqrt(clamp(mat_a.mech.x / max(100.0, mat_b.mech.x), 0.15, 12.0));
      let raw_stress_b = impact_v * 0.16 * m_imp + max(0.0, pen_strain - 0.25) * 0.9 * c.cinfo.z;
      atomic_max_f32(base_b + 17u, raw_stress_b);
    }
  }
}

// Shared eligibility & base impulse evaluator so ppf_count_restitution and ppf_restitution_contacts
// share bit-identical predicates and exact zero-drift midpoint angular momentum!
struct RestContactEval {
  valid: u32,
  ia: u32,
  ib: u32,
  flags: u32,
  inv_man: f32,
  j_base: f32,
  n: vec3<f32>,
  r_a_e: vec3<f32>,
  r_b_e: vec3<f32>,
};

fn eval_restitution_contact(ci: u32) -> RestContactEval {
  var out = RestContactEval(0u, 0u, 0u, 0u, 0.0, 0.0, vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0));
  let total_c = contact_meta[1];
  if (ci >= total_c) { return out; }

  let c = contacts[ci];
  let ia = u32(round(c.cinfo.x));
  let ib_i = i32(round(c.cinfo.y));
  let has_b = (ib_i >= 0 && u32(ib_i) < ppf.body_count);
  let ba = bodies[ia];
  if (ba.thermo_scale.y <= 0.05) { return out; }

  let a_dyn = ba.pos_m.w > 0.0;
  let inv_m_a = select(0.0, 1.0 / max(1e-6, ba.pos_m.w), a_dyn);
  let inv_I_a = select(vec3<f32>(0.0), vec3<f32>(1.0) / body_eff_inertia(ba), a_dyn);

  var bb: HybridBody;
  var b_dyn = false;
  var inv_m_b = 0.0;
  var inv_I_b = vec3<f32>(0.0);
  if (has_b) {
    bb = bodies[u32(ib_i)];
    if (bb.thermo_scale.y <= 0.05) { return out; }
    b_dyn = bb.pos_m.w > 0.0;
    inv_m_b = select(0.0, 1.0 / max(1e-6, bb.pos_m.w), b_dyn);
    inv_I_b = select(vec3<f32>(0.0), vec3<f32>(1.0) / body_eff_inertia(bb), b_dyn);
  }
  if (!a_dyn && !b_dyn) { return out; }

  // Gate strictly to contacts that were active in this substep (prevents premature bounce before impact!)
  let a_hit = a_dyn && (body_stats[ia * 2u + 0u].w > 0.5);
  var b_hit = false;
  if (b_dyn) {
    b_hit = body_stats[u32(ib_i) * 2u + 0u].w > 0.5;
  }
  if (!a_hit && !b_hit) { return out; }

  let n = c.n_ref.xyz;
  let r_a_w = q_rot(ba.quat, c.ra_rest.xyz);
  let p_a = ba.pos_m.xyz + r_a_w;
  var r_b_w = vec3<f32>(0.0);
  var p_b = c.rb_kind.xyz;
  if (has_b) {
    r_b_w = q_rot(bb.quat, c.rb_kind.xyz);
    p_b = bb.pos_m.xyz + r_b_w;
  }
  let g = dot(p_a - p_b, n);
  if (!(g < ppf.ghat)) { return out; }

  let e_rest = clamp(c.ra_rest.w, 0.0, 1.0);
  if (!(e_rest > 0.01)) { return out; }

  let kind_pack = u32(round(c.rb_kind.w));
  let kind = kind_pack & 15u;
  let man_cnt = max(1u, kind_pack >> 4u);

  // Use shared contact midpoint on dynamic-dynamic pairs so world angular momentum change
  // Delta L_world = (p_m - p_m) x imp === 0 identically even after tangential projection drift!
  var r_a_e = r_a_w;
  var r_b_e = r_b_w;
  if (a_dyn && b_dyn) {
    let p_m = 0.5 * (p_a + p_b);
    r_a_e = p_m - ba.pos_m.xyz;
    r_b_e = p_m - bb.pos_m.xyz;
  }

  // Pre-impact relative closing speed along pure contact normal n (zero friction contamination!)
  let va_pre = prev_bodies[ia * 4u + 2u].xyz + cross(prev_bodies[ia * 4u + 3u].xyz, r_a_e);
  var vb_pre = vec3<f32>(0.0);
  if (has_b) {
    let ib = u32(ib_i);
    vb_pre = prev_bodies[ib * 4u + 2u].xyz + cross(prev_bodies[ib * 4u + 3u].xyz, r_b_e);
  } else if (kind == 3u) {
    vb_pre = ppf.sphere_vel_jcnt.xyz;
  }
  let v_close = -dot(va_pre - vb_pre, n);
  if (!(v_close > 0.85)) { return out; }

  // Live post-recovery relative normal velocity at contact point
  var va_now = vec3<f32>(0.0);
  if (a_dyn) {
    let wa_now = apply_inv_I_world(ba.quat, inv_I_a, ba.ang_mom_drag.xyz);
    va_now = ba.lin_mom_drag.xyz * inv_m_a + cross(wa_now, r_a_e);
  }
  var vb_now = vec3<f32>(0.0);
  if (b_dyn) {
    let wb_now = apply_inv_I_world(bb.quat, inv_I_b, bb.ang_mom_drag.xyz);
    vb_now = bb.lin_mom_drag.xyz * inv_m_b + cross(wb_now, r_b_e);
  } else if (kind == 3u) {
    vb_now = ppf.sphere_vel_jcnt.xyz;
  }
  let v_now_n = dot(va_now - vb_now, n);
  // Only apply elastic rebound once PPF compression actually arrested the impact (prevents premature firing in 0 < g < ghat cushion!)
  if (!(v_now_n >= -0.25 * v_close)) { return out; }
  let dv_need = e_rest * v_close - v_now_n;
  if (!(dv_need > 1e-4)) { return out; }

  // Exact Cauchy-Schwarz energy-passive Delassus diagonal (W <= K * diag(W_kk))
  let inv_man = 1.0 / f32(man_cnt);
  let rna = cross(r_a_e, n);
  let wa_rest = select(0.0, inv_m_a + dot(rna, apply_inv_I_world(ba.quat, inv_I_a, rna)), a_dyn);
  let rnb = cross(r_b_e, n);
  let wb_rest = select(0.0, inv_m_b + dot(rnb, apply_inv_I_world(bb.quat, inv_I_b, rnb)), b_dyn);
  let w_rest_tot = wa_rest + wb_rest;
  if (!(w_rest_tot > 1e-9)) { return out; }

  out.valid = 1u;
  out.ia = ia;
  out.ib = select(0u, u32(ib_i), b_dyn);
  out.flags = select(0u, 1u, a_dyn) | select(0u, 2u, b_dyn);
  out.inv_man = inv_man;
  out.j_base = (dv_need / w_rest_tot) * inv_man;
  out.n = n;
  out.r_a_e = r_a_e;
  out.r_b_e = r_b_e;
  return out;
}

// Pass 5b-1: Accumulate per-body active restitution partner multiplicity into body_accum[base + 18u]
// so simultaneous multi-partner impacts satisfy sum_{c ni i} w_tilde_c <= 1 (global multi-body KE passivity!).
@compute @workgroup_size(64)
fn ppf_count_restitution(@builtin(global_invocation_id) gid: vec3<u32>) {
  let ev = eval_restitution_contact(gid.x);
  if (ev.valid == 0u) { return; }
  if ((ev.flags & 1u) != 0u) {
    atomic_add_f32(ev.ia * 20u + 18u, ev.inv_man);
  }
  if ((ev.flags & 2u) != 0u) {
    atomic_add_f32(ev.ib * 20u + 18u, ev.inv_man);
  }
}

// Pass 5b-2: Exact Newton's-3rd-Law Globally Energy-Passive Pairwise Normal Restitution (reuses bgIter & indirectArgsBuf!)
@compute @workgroup_size(64)
fn ppf_restitution_contacts(@builtin(global_invocation_id) gid: vec3<u32>) {
  let ev = eval_restitution_contact(gid.x);
  if (ev.valid == 0u) { return; }

  let a_dyn = (ev.flags & 1u) != 0u;
  let b_dyn = (ev.flags & 2u) != 0u;
  var mult_a = 1.0;
  if (a_dyn) {
    mult_a = max(1.0, bitcast<f32>(atomicLoad(&body_accum[ev.ia * 20u + 18u])));
  }
  var mult_b = 1.0;
  if (b_dyn) {
    mult_b = max(1.0, bitcast<f32>(atomicLoad(&body_accum[ev.ib * 20u + 18u])));
  }

  // Symmetric partner multiplicity divisor guarantees BOTH exact Delta P_A + Delta P_B === 0, Delta L_world === 0
  // AND global spectral passivity rho(W_tilde_d^{1/2} A W_tilde_d^{1/2}) <= 1 across ALL N-partner contact graphs!
  let j_e = ev.j_base / max(mult_a, mult_b);
  let imp_vec = ev.n * j_e;
  contacts[gid.x].part_ids_imp.z = contacts[gid.x].part_ids_imp.z + j_e;

  if (a_dyn) {
    let base_a = ev.ia * 20u;
    let tau_a = cross(ev.r_a_e, imp_vec);
    atomic_add_f32(base_a + 0u, imp_vec.x);
    atomic_add_f32(base_a + 1u, imp_vec.y);
    atomic_add_f32(base_a + 2u, imp_vec.z);
    atomic_add_f32(base_a + 3u, tau_a.x);
    atomic_add_f32(base_a + 4u, tau_a.y);
    atomic_add_f32(base_a + 5u, tau_a.z);
    atomic_add_f32(base_a + 6u, 1.0);
  }
  if (b_dyn) {
    let base_b = ev.ib * 20u;
    let tau_b = cross(ev.r_b_e, -imp_vec);
    atomic_add_f32(base_b + 0u, -imp_vec.x);
    atomic_add_f32(base_b + 1u, -imp_vec.y);
    atomic_add_f32(base_b + 2u, -imp_vec.z);
    atomic_add_f32(base_b + 3u, tau_b.x);
    atomic_add_f32(base_b + 4u, tau_b.y);
    atomic_add_f32(base_b + 5u, tau_b.z);
    atomic_add_f32(base_b + 6u, 1.0);
  }
}
`,Sf=`
${pf}
${L}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> prev_bodies: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> body_accum: array<u32>;
@group(0) @binding(4) var<storage, read_write> bodies: array<HybridBody>;
@group(0) @binding(5) var<storage, read_write> body_stats: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> world_parts: array<WorldPart>;
@group(0) @binding(7) var<storage, read> local_parts: array<LocalPart>;

// Delegates to ULG's ONE canonical SO(3)-invariant 3x3 symmetric Contact Gram Jacobi solver (ppfCoreWgsl.js)!
fn solve_sym3_gram_clamped(dx_raw: vec3<f32>, m_diag: vec3<f32>, m_off: vec3<f32>) -> vec3<f32> {
  return ppf_solve_sym3_gram_jacobi(dx_raw, m_diag.x, m_diag.y, m_diag.z, m_off.x, m_off.y, m_off.z, 1.0);
}

fn clear_body_accum_row(base: u32) {
  for (var k = 0u; k < 20u; k = k + 1u) {
    body_accum[base + k] = 0u;
  }
}

@compute @workgroup_size(64)
fn ppf_commit_bodies_iter(@builtin(global_invocation_id) gid: vec3<u32>) {
  let bi = gid.x;
  if (bi >= ppf.body_count) { return; }

  let base = bi * 20u;
  var b = bodies[bi];
  if (b.thermo_scale.y <= 0.05 || b.pos_m.w <= 0.0) {
    clear_body_accum_row(base);
    return;
  }

  let m_diag = vec3<f32>(
    bitcast<f32>(body_accum[base + 6u]),
    bitcast<f32>(body_accum[base + 7u]),
    bitcast<f32>(body_accum[base + 8u])
  );
  let trace_m = m_diag.x + m_diag.y + m_diag.z;
  if (trace_m > 0.5) {
    let dx_raw = vec3<f32>(
      bitcast<f32>(body_accum[base + 0u]),
      bitcast<f32>(body_accum[base + 1u]),
      bitcast<f32>(body_accum[base + 2u])
    );
    let dth_raw = vec3<f32>(
      bitcast<f32>(body_accum[base + 3u]),
      bitcast<f32>(body_accum[base + 4u]),
      bitcast<f32>(body_accum[base + 5u])
    );
    let m_off = vec3<f32>(
      bitcast<f32>(body_accum[base + 9u]),
      bitcast<f32>(body_accum[base + 10u]),
      bitcast<f32>(body_accum[base + 11u])
    );
    let br_raw = vec3<f32>(
      bitcast<f32>(body_accum[base + 12u]),
      bitcast<f32>(body_accum[base + 13u]),
      bitcast<f32>(body_accum[base + 14u])
    );
    let max_v_rel_iter = bitcast<f32>(body_accum[base + 15u]);
    let max_imp_v_iter = bitcast<f32>(body_accum[base + 16u]);
    let stress_iter = bitcast<f32>(body_accum[base + 17u]);

    // Full SO(3)-invariant 3x3 symmetric Contact Gram spectral Jacobi scaling!
    let omega_p = 0.94;
    let dx = solve_sym3_gram_clamped(dx_raw, m_diag, m_off) * omega_p;
    let rot_denom = max(1.0, trace_m * 0.55);
    let dth = (dth_raw / rot_denom) * 0.82;

    let s_ref = max(0.06, body_vis_scale(b));
    let dx_len = length(dx);
    let dx_c = select(dx, dx * (s_ref * 0.50 / max(1e-6, dx_len)), dx_len > s_ref * 0.50);
    let th_len = length(dth);
    let dth_c = select(dth, dth * (0.35 / max(1e-6, th_len)), th_len > 0.35);

    b.pos_m = vec4<f32>(b.pos_m.xyz + dx_c, b.pos_m.w);
    if (th_len > 1e-7) {
      let dq = vec4<f32>(0.5 * dth_c, 0.0);
      b.quat = q_norm(b.quat + q_mul(dq, b.quat));
    }
    bodies[bi] = b;

    var st0 = body_stats[bi * 2u + 0u];
    var st1 = body_stats[bi * 2u + 1u];
    let br_len = length(br_raw);
    let br_new = select(vec3<f32>(0.0), br_raw / max(1.0, br_len), br_len > 1e-4);
    st0 = vec4<f32>(br_new, 1.0);
    st1.x = max(st1.x, stress_iter);
    st1.y = max(st1.y, max_v_rel_iter);
    st1.z = max(st1.z, max_imp_v_iter);
    body_stats[bi * 2u + 0u] = st0;
    body_stats[bi * 2u + 1u] = st1;
  } else {
    var st0 = body_stats[bi * 2u + 0u];
    st0 = vec4<f32>(st0.xyz * 0.5, st0.w);
    body_stats[bi * 2u + 0u] = st0;
  }
  clear_body_accum_row(base);
}

@compute @workgroup_size(64)
fn ppf_recover_velocity(@builtin(global_invocation_id) gid: vec3<u32>) {
  let bi = gid.x;
  if (bi >= ppf.body_count) { return; }

  var b = bodies[bi];
  if (b.thermo_scale.y <= 0.05 || b.pos_m.w <= 0.0) { return; }

  let st0 = body_stats[bi * 2u + 0u];
  let st1 = body_stats[bi * 2u + 1u];
  if (st0.w < 0.5) { return; } // Zero contacts -> preserve exact DLM (1997) symplectic momentum!

  let dt = max(1e-5, ppf.dt);
  let inv_dt = 1.0 / dt;
  let m = b.pos_m.w;
  let I_eff = body_eff_inertia(b);

  let prev_pos = prev_bodies[bi * 4u + 0u].xyz;
  let prev_q = prev_bodies[bi * 4u + 1u];
  let v_pred = prev_bodies[bi * 4u + 2u].xyz;
  let w_pred = prev_bodies[bi * 4u + 3u].xyz;

  // Strictly Galilean-invariant split-impulse velocity recovery:
  // st1.y holds max |va_c - vb_c| across all active contacts (incl. wrecking sphere!), with ZERO lab-frame leakage.
  let v_geom = (b.pos_m.xyz - prev_pos) * inv_dt;
  let dv_proj = v_geom - v_pred;
  let dv_len = length(dv_proj);
  var dv_safe = dv_proj;
  if (dv_len > 1e-5) {
    let max_dv = st1.y * 1.12 + 0.55;
    if (dv_len > max_dv) {
      dv_safe = (dv_proj / dv_len) * max_dv;
    }
  }
  var v_new = v_pred + dv_safe;

  let vm = length(v_new);
  if (ppf.box_max.w > 0.0 && vm > ppf.box_max.w) {
    v_new = v_new * (ppf.box_max.w / vm);
  }

  var dq = q_mul(b.quat, q_conj(prev_q));
  if (dq.w < 0.0) { dq = -dq; }
  let w_geom = 2.0 * dq.xyz * inv_dt;
  let dw_proj = w_geom - w_pred;
  let dw_len = length(dw_proj);
  let br_r = max(0.12, body_bound_radius(b));
  let max_dw = max((length(dv_safe) / br_r) * 1.4, 3.8);
  var w_new = w_pred + select(dw_proj, dw_proj * (max_dw / max(1e-6, dw_len)), dw_len > max_dw);
  let w_mag = length(w_new);
  let w_cap = select(28.0, min(28.0, ppf.box_max.w / max(0.15, br_r)), ppf.box_max.w > 0.0);
  if (w_mag > w_cap) {
    w_new = w_new * (w_cap / w_mag);
  }
  // Gate micro-jitter sleep damping strictly on static support (length(st0.xyz) > 0.5) so free-space collisions stay 100% Galilean invariant!
  if (length(st0.xyz) > 0.5 && vm < 0.14 && w_mag < 0.40) {
    v_new = v_new * 0.93;
    w_new = w_new * 0.88;
  }

  b.lin_mom_drag = vec4<f32>(v_new * m, b.lin_mom_drag.w);
  b.ang_mom_drag = vec4<f32>(apply_I_world(b.quat, I_eff, w_new), b.ang_mom_drag.w);

  // Pugh-Ratio Brittle Impact Fracture, Ductile Taylor-Quinney Plastic Heating & Rankine-Hugoniot Shock Heating
  let raw_stress = st1.x;
  let frac_stress = raw_stress * ppf.fracture_gain;
  let mid = min(u32(round(b.info.x)), ppf.mat_count - 1u);
  let mat = materials[mid];
  let sigma_frac = max(0.2, mat.phase.w);
  let is_ductile = mat.mech.w >= 1.75;
  let yield_norm = max(0.15, mat.plast_eos.x);
  let cp = max(100.0, mat.thermo.z);

  let do_frac = (frac_stress > sigma_frac) && (ppf.fracture_gain > 0.001);
  let d_dmg = select(0.0, (frac_stress - sigma_frac) * 0.85, do_frac);
  // Gate ductile & Rankine-Hugoniot shock heating strictly on true contact normal closing speed st1.z
  // (never motor/PPF position-projection dv_len!) and localize contact energy over body particle count!
  let imp_v = st1.z;
  let p_cnt_body = max(1.0, b.info.w);
  let body_vol_share = 1.0 / max(1.0, p_cnt_body * 0.25);
  var dT_impact = 0.0;
  if (!do_frac && is_ductile && raw_stress > yield_norm && ppf.thermal_gain > 0.001 && imp_v > 2.2) {
    dT_impact = dT_impact + clamp(0.90 * (raw_stress - yield_norm) * imp_v * 28.0 * ppf.thermal_gain * dt * body_vol_share / cp, 0.0, 22.0);
  }
  if (ppf.shock_eos_gain > 0.001 && ppf.thermal_gain > 0.001 && imp_v > 8.5) {
    let rho0 = max(100.0, mat.mech.x);
    let c0 = max(400.0, mat.plast_eos.z);
    let s_hug = max(0.8, mat.plast_eos.y);
    let gamma_mg = max(0.3, mat.em_shock.w);
    let eta_shock = clamp(imp_v * 0.0045, 0.0, 0.38);
    // Rankine-Hugoniot specific shock internal energy dE_RH = 0.5 * P_H * eta / rho0 [J/kg] -> dT = dE_RH / cp [K]
    let p_mg = eval_mie_gruneisen_shock_pressure(eta_shock, rho0, c0, s_hug, gamma_mg, 0.0, 0.0).x;
    dT_impact = dT_impact + clamp((0.5 * p_mg * eta_shock / rho0) * 0.025 * ppf.shock_eos_gain * ppf.thermal_gain * body_vol_share / cp, 0.0, 85.0);
  }

  if (do_frac || dT_impact > 0.001) {
    let p_off = u32(round(b.info.z));
    let p_cnt = u32(round(b.info.w));
    var intact_cnt = 0u;
    var shattered_any = false;
    for (var k = 0u; k < p_cnt; k = k + 1u) {
      let idx = p_off + k;
      if (idx >= ppf.particle_count) { break; }
      var wp = world_parts[idx];
      if (u32(round(wp.thermo.w)) == 0u) {
        if (dT_impact > 0.001) {
          wp.thermo.x = clamp(wp.thermo.x + dT_impact, 20.0, 5500.0);
        }
        if (do_frac) {
          let next_dmg = min(1.0, wp.thermo.z + d_dmg);
          wp.thermo.z = next_dmg;
          if (next_dmg >= 1.0) {
            // Scatter exact live post-PPF shard position & rotational surface velocity immediately!
            let lp = local_parts[idx];
            let r_w = q_rot(b.quat, lp.lpos_r.xyz);
            wp.pos_r = vec4<f32>(b.pos_m.xyz + r_w, lp.lpos_r.w);
            wp.vel_b = vec4<f32>(v_new + cross(w_new, r_w), -1.0);
            wp.thermo.w = 2.0;
            shattered_any = true;
          } else {
            intact_cnt = intact_cnt + 1u;
          }
        } else {
          intact_cnt = intact_cnt + 1u;
        }
        world_parts[idx] = wp;
      }
    }
    if (shattered_any) {
      let next_intact = f32(intact_cnt) / max(1.0, f32(p_cnt));
      if (intact_cnt == 0u || (p_cnt > 1u && next_intact < 0.16)) {
        // Dissolve shell immediately so zero ghost mesh renders on top of shards & joints release cleanly!
        for (var k = 0u; k < p_cnt; k = k + 1u) {
          let idx = p_off + k;
          if (idx >= ppf.particle_count) { break; }
          var wp = world_parts[idx];
          if (u32(round(wp.thermo.w)) == 0u) {
            let lp = local_parts[idx];
            let r_w = q_rot(b.quat, lp.lpos_r.xyz);
            wp.pos_r = vec4<f32>(b.pos_m.xyz + r_w, lp.lpos_r.w);
            wp.vel_b = vec4<f32>(v_new + cross(w_new, r_w), -1.0);
            wp.thermo.w = 2.0;
            world_parts[idx] = wp;
          }
        }
        b.pos_m.w = 0.0;
        b.thermo_scale.y = 0.0;
      } else {
        b.thermo_scale.y = next_intact;
      }
    }
  }
  bodies[bi] = b;
}

// Apply Exact Pairwise Newton's-3rd-Law Normal Restitution Impulses (reuses bgCommit!)
@compute @workgroup_size(64)
fn ppf_apply_restitution(@builtin(global_invocation_id) gid: vec3<u32>) {
  let bi = gid.x;
  if (bi >= ppf.body_count) { return; }

  let base = bi * 20u;
  var b = bodies[bi];
  if (b.thermo_scale.y <= 0.05 || b.pos_m.w <= 0.0) {
    clear_body_accum_row(base);
    return;
  }

  let r_cnt = bitcast<f32>(body_accum[base + 6u]);
  if (!(r_cnt > 0.5)) {
    clear_body_accum_row(base);
    return;
  }

  let dP = vec3<f32>(
    bitcast<f32>(body_accum[base + 0u]),
    bitcast<f32>(body_accum[base + 1u]),
    bitcast<f32>(body_accum[base + 2u])
  );
  let dL = vec3<f32>(
    bitcast<f32>(body_accum[base + 3u]),
    bitcast<f32>(body_accum[base + 4u]),
    bitcast<f32>(body_accum[base + 5u])
  );
  clear_body_accum_row(base);

  let m = b.pos_m.w;
  let I_eff = body_eff_inertia(b);
  let inv_I = vec3<f32>(1.0) / I_eff;

  var v_new = (b.lin_mom_drag.xyz + dP) / m;
  let vm = length(v_new);
  if (ppf.box_max.w > 0.0 && vm > ppf.box_max.w) {
    v_new = v_new * (ppf.box_max.w / vm);
  }
  var w_new = apply_inv_I_world(b.quat, inv_I, b.ang_mom_drag.xyz + dL);
  let br_r = max(0.12, body_bound_radius(b));
  let w_mag = length(w_new);
  let w_cap = select(28.0, min(28.0, ppf.box_max.w / max(0.15, br_r)), ppf.box_max.w > 0.0);
  if (w_mag > w_cap) {
    w_new = w_new * (w_cap / w_mag);
  }

  b.lin_mom_drag = vec4<f32>(v_new * m, b.lin_mom_drag.w);
  b.ang_mom_drag = vec4<f32>(apply_I_world(b.quat, I_eff, w_new), b.ang_mom_drag.w);
  bodies[bi] = b;
}
`,Cf=`
${pf}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(3) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(4) var<storage, read> world_parts_in: array<WorldPart>;
@group(0) @binding(5) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(6) var<storage, read> active_counters: array<u32>;
@group(0) @binding(7) var<storage, read_write> grain_deltas: array<vec4<f32>>;
${hf}

@compute @workgroup_size(64)
fn ppf_solve_free_grains(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= ppf.particle_count) { return; }
  if (ppf.body_count == 0u || active_counters[2] == 0u) { return; }

  let wp = world_parts_in[i];
  if (u32(round(wp.thermo.w)) != 2u) { return; }

  let lp = local_parts[i];
  let pi = wp.pos_r.xyz;
  let vi = wp.vel_b.xyz;
  let ri = wp.pos_r.w;
  let mat_i = materials[min(u32(round(lp.pmeta.z)), ppf.mat_count - 1u)];
  // Scale-invariant crisp grain-vs-rigid-body barrier (<= 5% of grain radius!)
  let ghat = min(ppf.ghat * 0.25, max(0.002, ri * 0.05));

  var dx_acc = vec3<f32>(0.0);
  var cnt = 0.0;
  var dv_acc = vec3<f32>(0.0);
  var v_cnt = 0.0;

  // Resolve free solid grains (reg == 2u) against exact LIVE rigid bodies (reg == 0u) via canonical SSE1 directory!
  if (!ss_dir_is_valid()) {
    grain_deltas[i * 2u + 0u] = vec4<f32>(0.0);
    grain_deltas[i * 2u + 1u] = vec4<f32>(0.0);
    return;
  }
  let cc = ss_dir_pos_to_cell_clamped(pi);
  let dir_view = ss_dir_load_fast_view();
  var seen_b = array<i32, 8>(-1, -1, -1, -1, -1, -1, -1, -1);
  var seen_cnt = 0u;

  for (var dz: i32 = -1; dz <= 1; dz = dz + 1) {
    for (var dy: i32 = -1; dy <= 1; dy = dy + 1) {
      for (var dx: i32 = -1; dx <= 1; dx = dx + 1) {
        let compact_cell = ss_dir_lookup_cell_fast(dir_view, cc + vec3<i32>(dx, dy, dz));
        if (compact_cell == SS_DIR_INVALID_CELL) { continue; }
        let rng = ss_dir_cell_member_range_fast(dir_view, compact_cell);
        for (var slot = rng.x; slot < rng.y; slot = slot + 1u) {
          let j = ss_dir_member_at_fast(dir_view, slot);
          if (j == i) { continue; }
          let wp_j = world_parts_in[j];
          let reg_j = u32(round(wp_j.thermo.w));
          if (reg_j != 0u) { continue; }

          let lp_j = local_parts[j];
          let mat_j = materials[min(u32(round(lp_j.pmeta.z)), ppf.mat_count - 1u)];
          let e_pair = (2.0 * mat_i.mech.z * mat_j.mech.z) / max(0.1, mat_i.mech.z + mat_j.mech.z);

          var p_j_live = wp_j.pos_r.xyz;
          var v_j_live = wp_j.vel_b.xyz;
          if (wp_j.vel_b.w >= 0.0) {
            let bj_i = i32(round(wp_j.vel_b.w));
            if (bj_i >= 0 && u32(bj_i) < ppf.body_count) {
              let b_j = bodies[u32(bj_i)];
              if (b_j.thermo_scale.y <= 0.05) { continue; }
              var v_cm_j = vec3<f32>(0.0);
              var w_j = vec3<f32>(0.0);
              if (b_j.pos_m.w > 0.0) {
                v_cm_j = b_j.lin_mom_drag.xyz / b_j.pos_m.w;
                w_j = apply_inv_I_world(b_j.quat, vec3<f32>(1.0) / body_eff_inertia(b_j), b_j.ang_mom_drag.xyz);
              }
              let sid_j = u32(round(b_j.info.y));
              if (sid_j < 10u) {
                var dup = false;
                for (var s = 0u; s < seen_cnt; s = s + 1u) {
                  if (seen_b[s] == bj_i) { dup = true; break; }
                }
                if (dup) { continue; }
                if (seen_cnt < 8u) { seen_b[seen_cnt] = bj_i; seen_cnt = seen_cnt + 1u; }
                let qv_j = body_vis_quat(b_j);
                let s_j = body_vis_scale(b_j);
                let res = eval_shape_sdf_local(sid_j, s_j, q_rot_inv(qv_j, pi - b_j.pos_m.xyz));
                let g = res.w - ri;
                if (g < ghat) {
                  let n = safe_norm3(q_rot(qv_j, res.xyz), vec3<f32>(0.0, 1.0, 0.0));
                  let dg = ppf_barrier_step(g, ghat, e_pair, ppf.stiffness_scale);
                  dx_acc = dx_acc + n * dg;
                  cnt = cnt + 1.0;
                  let v_surf_j = v_cm_j + cross(w_j, pi - b_j.pos_m.xyz);
                  let v_rel_b = vi - v_surf_j;
                  let vn_b = dot(v_rel_b, n);
                  if (vn_b < 0.0) {
                    let e_p = clamp(0.5 * (mat_i.surf.z + mat_j.surf.z) * 0.5, 0.0, 0.5);
                    let jn_dv = -(1.0 + e_p) * vn_b;
                    var dv_t = vec3<f32>(0.0);
                    if (g <= 0.0) {
                      let vt = v_rel_b - n * vn_b;
                      let vtl = length(vt);
                      let mu_pair = 0.5 * (mat_i.surf.w + mat_j.surf.w) * ppf.friction_scale;
                      if (vtl > 1e-5 && mu_pair > 1e-4) {
                        dv_t = -(vt / vtl) * min(vtl, mu_pair * jn_dv);
                      }
                    }
                    dv_acc = dv_acc + n * jn_dv + dv_t;
                    v_cnt = v_cnt + 1.0;
                  }
                }
                continue;
              }
              // Live post-PPF constituent particle pose & surface velocity for concave custom meshes (>= 10)!
              let r_pj = q_rot(b_j.quat, lp_j.lpos_r.xyz);
              p_j_live = b_j.pos_m.xyz + r_pj;
              v_j_live = v_cm_j + cross(w_j, r_pj);
            }
          }

          // Custom voxelized concave rigid body (shape_id >= 10): exact live particle-sphere barrier!
          let diff = pi - p_j_live;
          let d = length(diff);
          let r_sum = ri + lp_j.lpos_r.w;
          let g = d - r_sum;
          if (g < ghat) {
            let n = safe_norm3(diff, vec3<f32>(0.0, 1.0, 0.0));
            let v_rel = vi - v_j_live;
            let vn = dot(v_rel, n);
            if (g <= 0.0 || vn < -0.02) {
              let dg = ppf_barrier_step(g, ghat, e_pair, ppf.stiffness_scale);
              dx_acc = dx_acc + n * dg;
              cnt = cnt + 1.0;
              if (vn < 0.0) {
                let e_p = clamp(0.5 * (mat_i.surf.z + mat_j.surf.z) * 0.5, 0.0, 0.5);
                let jn_dv = -(1.0 + e_p) * vn;
                var dv_t = vec3<f32>(0.0);
                if (g <= 0.0) {
                  let vt = v_rel - n * vn;
                  let vtl = length(vt);
                  let mu_pair = 0.5 * (mat_i.surf.w + mat_j.surf.w) * ppf.friction_scale;
                  if (vtl > 1e-5 && mu_pair > 1e-4) {
                    dv_t = -(vt / vtl) * min(vtl, mu_pair * jn_dv);
                  }
                }
                dv_acc = dv_acc + n * jn_dv + dv_t;
                v_cnt = v_cnt + 1.0;
              }
            }
          }
        }
      }
    }
  }

  grain_deltas[i * 2u + 0u] = vec4<f32>(dx_acc, cnt);
  grain_deltas[i * 2u + 1u] = vec4<f32>(dv_acc, v_cnt);
}
`,wf=`
${pf}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read> grain_deltas: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> active_counters: array<u32>;
@group(0) @binding(3) var<storage, read_write> world_parts: array<WorldPart>;

@compute @workgroup_size(64)
fn ppf_commit_free_grains(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= ppf.particle_count || ppf.body_count == 0u || active_counters[2] == 0u) { return; }

  let gd = grain_deltas[i * 2u + 0u];
  let gv = grain_deltas[i * 2u + 1u];
  if (gd.w <= 0.5 && gv.w <= 0.5) { return; }

  var wp = world_parts[i];
  if (u32(round(wp.thermo.w)) != 2u) { return; }

  if (gd.w > 0.5) {
    let scale = min(1.0, 0.92 / max(1.0, gd.w));
    let dx = gd.xyz * scale;
    let ri = max(0.03, wp.pos_r.w);
    let dx_len = length(dx);
    let dx_c = select(dx, dx * (ri * 0.55 / max(1e-6, dx_len)), dx_len > ri * 0.55);
    wp.pos_r = vec4<f32>(wp.pos_r.xyz + dx_c, wp.pos_r.w);
  }
  if (gv.w > 0.5) {
    let v_scale = min(1.0, 1.0 / max(1.0, gv.w));
    var v_new = wp.vel_b.xyz + gv.xyz * v_scale;
    let vm = length(v_new);
    if (ppf.box_max.w > 0.0 && vm > ppf.box_max.w) {
      v_new = v_new * (ppf.box_max.w / vm);
    }
    wp.vel_b = vec4<f32>(v_new, -1.0);
  }
  world_parts[i] = wp;
}
`,Tf=`
${pf}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(2) var<storage, read> prev_bodies: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> contacts: array<ContactRow>;
@group(0) @binding(4) var<storage, read> contact_meta: array<u32>;
@group(0) @binding(5) var<storage, read_write> contact_events: array<ContactEventRow>;
@group(0) @binding(6) var<storage, read_write> event_meta: array<atomic<u32>>;

fn ev_atomic_add_f32(slot: u32, delta: f32) {
  if (!(delta > 0.0) || !(delta < 1e20)) { return; }
  var old_bits = atomicLoad(&event_meta[slot]);
  for (var spin = 0u; spin < 256u; spin = spin + 1u) {
    let next_val = bitcast<f32>(old_bits) + delta;
    if (!(next_val < 1e20)) { break; }
    let res = atomicCompareExchangeWeak(&event_meta[slot], old_bits, bitcast<u32>(next_val));
    if (res.exchanged) { break; }
    old_bits = res.old_value;
  }
}

fn ev_atomic_max_f32(slot: u32, val: f32) {
  if (!(val > 0.0) || !(val < 1e20)) { return; }
  var old_bits = atomicLoad(&event_meta[slot]);
  for (var spin = 0u; spin < 256u; spin = spin + 1u) {
    let cur = bitcast<f32>(old_bits);
    if (!(val > cur)) { break; }
    let res = atomicCompareExchangeWeak(&event_meta[slot], old_bits, bitcast<u32>(val));
    if (res.exchanged) { break; }
    old_bits = res.old_value;
  }
}

@compute @workgroup_size(64)
fn ppf_clear_contact_events(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x == 0u) {
    for (var k = 0u; k < 8u; k = k + 1u) {
      atomicStore(&event_meta[k], 0u);
    }
  }
}

@compute @workgroup_size(64)
fn ppf_emit_contact_events(@builtin(global_invocation_id) gid: vec3<u32>) {
  let ci = gid.x;
  let total_c = contact_meta[1];
  if (ci >= total_c) { return; }

  let c = contacts[ci];
  if (c.pre_kin.w < -0.5) { return; } // Contact never activated inside barrier gap!

  let ia = u32(round(c.cinfo.x));
  let ib_i = i32(round(c.cinfo.y));
  let has_b = (ib_i >= 0 && u32(ib_i) < ppf.body_count);
  let ba = bodies[ia];
  if (ba.thermo_scale.y <= 0.05) { return; }

  let n = c.n_ref.xyz;
  let r_a_w = q_rot(ba.quat, c.ra_rest.xyz);
  let p_a = ba.pos_m.xyz + r_a_w;
  var r_b_w = vec3<f32>(0.0);
  var p_b = c.rb_kind.xyz;
  var bb: HybridBody;
  if (has_b) {
    bb = bodies[u32(ib_i)];
    if (bb.thermo_scale.y <= 0.05) { return; }
    r_b_w = q_rot(bb.quat, c.rb_kind.xyz);
    p_b = bb.pos_m.xyz + r_b_w;
  }

  let kind_pack = u32(round(c.rb_kind.w));
  let kind = kind_pack & 15u;
  let man_cnt = max(1u, kind_pack >> 4u);

  let g_post = dot(p_a - p_b, n);
  let residual_ov = max(0.0, -g_post);
  let jn_tot = max(0.0, c.part_ids_imp.z);
  let jt_tot = max(0.0, c.part_ids_imp.w);
  if (jn_tot <= 1e-6 && jt_tot <= 1e-6 && residual_ov <= 1e-6) { return; }

  // Exact post-step velocities at the contact point (common translation & pure rolling -> zero slip!)
  var va_post = vec3<f32>(0.0);
  if (ba.pos_m.w > 0.0) {
    let inv_m_a = 1.0 / max(1e-6, ba.pos_m.w);
    let inv_I_a = vec3<f32>(1.0) / body_eff_inertia(ba);
    let wa_post = apply_inv_I_world(ba.quat, inv_I_a, ba.ang_mom_drag.xyz);
    va_post = ba.lin_mom_drag.xyz * inv_m_a + cross(wa_post, r_a_w);
  }
  var vb_post = vec3<f32>(0.0);
  if (has_b && bb.pos_m.w > 0.0) {
    let inv_m_b = 1.0 / max(1e-6, bb.pos_m.w);
    let inv_I_b = vec3<f32>(1.0) / body_eff_inertia(bb);
    let wb_post = apply_inv_I_world(bb.quat, inv_I_b, bb.ang_mom_drag.xyz);
    vb_post = bb.lin_mom_drag.xyz * inv_m_b + cross(wb_post, r_b_w);
  } else if (!has_b && kind == 3u) {
    vb_post = ppf.sphere_vel_jcnt.xyz;
  }
  let v_rel_post = va_post - vb_post;
  let vn_post = dot(v_rel_post, n);
  let v_slip_post = length(v_rel_post - n * vn_post);
  let v_slip_pre = max(0.0, c.pre_kin.z);
  let v_close_pre = max(0.0, -c.pre_kin.y);
  let v_sep_post = max(0.0, vn_post);

  // Zero sliding wear for pure rolling or common translation (|v_slip| <= 1e-3 m/s)
  let e_slide = select(0.0, jt_tot * 0.5 * (v_slip_pre + v_slip_post), max(v_slip_pre, v_slip_post) > 1e-3);
  let e_norm_diss = max(0.0, 0.5 * jn_tot * max(0.0, v_close_pre - v_sep_post));
  let e_diss = e_slide + e_norm_diss;

  let cur_sub_raw = atomicLoad(&event_meta[7]) >> 16u;
  let sub_idx = select(0u, cur_sub_raw - 1u, cur_sub_raw > 0u);
  let toi_sim_s = ppf.event_cfg.x + (f32(sub_idx) + clamp(c.pre_kin.w, 0.0, 1.0)) * ppf.dt;

  atomicAdd(&event_meta[6], 1u);
  ev_atomic_max_f32(2u, residual_ov);
  ev_atomic_add_f32(3u, e_diss);
  ev_atomic_add_f32(4u, jn_tot);
  ev_atomic_add_f32(5u, jt_tot);

  let max_ev = u32(max(0.0, round(ppf.event_cfg.y)));
  let slot = atomicAdd(&event_meta[0], 1u);
  if (slot >= max_ev) {
    atomicAdd(&event_meta[1], 1u);
    atomicOr(&event_meta[7], 1u);
    return;
  }

  let ib_u = select(0xffffffffu, u32(ib_i), has_b);
  let pid_a = select(0xffffffffu, u32(round(c.part_ids_imp.x)), c.part_ids_imp.x >= 0.0);
  let pid_b = select(0xffffffffu, u32(round(c.part_ids_imp.y)), c.part_ids_imp.y >= 0.0);
  let packed_kind = f32((kind & 15u) | ((sub_idx & 0xffffu) << 4u) | (select(0u, 1u, man_cnt > 1u) << 20u));
  let p_mid = 0.5 * (p_a + p_b);

  contact_events[slot] = ContactEventRow(
    vec4<u32>(ia, ib_u, pid_a, pid_b),
    vec4<f32>(p_mid, toi_sim_s),
    vec4<f32>(n, residual_ov),
    vec4<f32>(jn_tot, jt_tot, e_diss, packed_kind),
    vec4<f32>(v_slip_pre, v_slip_post, v_close_pre, v_sep_post)
  );
}
`;function Ef(e,{bodiesBuf:t,localPartBuf:n,worldPartBuf:r,matLutBuf:i,particleDirectoryBuf:a,scaleChart:o=null,activeCntBuf:s,jointsBuf:l=null,jointCount:u=0,bodyCount:f=0,particleCount:p=0,matCount:m=1,maxBodyBoundRadius:h=.65,boxMin:g=[-6.5,0,-6.5],boxMax:_=[6.5,16,6.5],pGridOrigin:v=[-7,-.5,-7],pCellSize:y=.5,pGridX:x=8,pGridY:S=8,pGridZ:C=8,iterations:w=8,barrierGap:E=.016,stiffnessScale:D=1,frictionEps:O=.002,frictionScale:A=1,maxContacts:j=null,maxCandidatePairs:M=null,maxContactEvents:N=null,enableContactEvents:P=!1,label:F=`ulg-ppf-contact`}={}){if(!a)throw TypeError(`createPpfContactSolverWebGpu requires canonical SSE1 particleDirectoryBuf`);let L=Math.max(16777216,Number(e.limits?.maxStorageBufferBindingSize)||0x8000000),R=(e,t)=>Math.min(L,Math.max(t,e)),z=Math.max(.15,df(h,.65)),B=Math.max(.48,2.04*z+.32),ee=2,H=2,U=2;for(let e=0;e<32;e+=1){let t=Math.max(1,_[0]-g[0]+B*2),n=Math.max(1,_[1]-g[1]+B*2),r=Math.max(1,_[2]-g[2]+B*2);if(ee=Math.max(2,Math.ceil(t/B)),H=Math.max(2,Math.ceil(n/B)),U=Math.max(2,Math.ceil(r/B)),ee*H*U<=32e3)break;e<31&&(B*=1.15)}let W=ee*H*U,te=M!==null&&Number.isFinite(Number(M))&&Number(M)>0?Math.max(1,Math.trunc(Number(M))):Math.min(262144,Math.max(2048,f*32)),ne=j!==null&&Number.isFinite(Number(j))&&Number(j)>0?Math.max(1,Math.trunc(Number(j))):Math.min(262144,Math.max(2048,f*36)),G=N!==null&&Number.isFinite(Number(N))&&Number(N)>0?Math.max(1,Math.trunc(Number(N))):Math.min(65536,Math.max(1024,f*24)),re=!!P,ie=Math.max(1,Math.min(re?12:13,Math.trunc(df(w,8)))),ae=Math.max(.004,Math.min(.12,df(E,.016))),oe=Math.max(.1,Math.min(10,df(D,1))),se=Math.max(1e-4,Math.min(.05,df(O,.002))),ce=Math.max(0,Math.min(2.5,df(A,1))),le=e.createBuffer({label:`${F}-params`,size:192,usage:ff.UNIFORM|ff.COPY_DST}),ue=e.createBuffer({label:`${F}-prev-bodies`,size:R(Math.max(1,f)*64,64),usage:ff.STORAGE}),K=e.createBuffer({label:`${F}-body-stats`,size:R(Math.max(1,f)*32,32),usage:ff.STORAGE}),q=e.createBuffer({label:`${F}-body-accum`,size:R(Math.max(1,f)*80,80),usage:ff.STORAGE}),de=e.createBuffer({label:`${F}-grain-deltas`,size:R(Math.max(1,p)*32,32),usage:ff.STORAGE}),J=b(e,{label:`${F}-bodies-ss`,chart:o,level:1,domainMinM:[g[0]-B,g[1]-B,g[2]-B],domainMaxM:[_[0]+B,_[1]+B,_[2]+B],cellSizeM:B,tileDims:[ee,H,U],entityBuf:t,entityCount:f,entityCapacity:Math.max(1,f),entityStrideFloats:32,ingestionMode:T.AABB_BODIES,activeFilter:V.HYBRID_BODY_INTACT,aabbPadM:ae+.03,radiusScale:1}),fe=e.createBuffer({label:`${F}-candidate-pairs`,size:R(te*8,8),usage:ff.STORAGE}),pe=Math.min(te,Math.floor(fe.size/8)),Y=e.createBuffer({label:`${F}-pair-meta`,size:16,usage:ff.STORAGE|ff.COPY_SRC|ff.COPY_DST}),me=e.createBuffer({label:`${F}-pair-indirect-args`,size:16,usage:ff.STORAGE|ff.INDIRECT|ff.COPY_DST}),he=e.createBuffer({label:`${F}-contacts`,size:R(ne*96,96),usage:ff.STORAGE}),ge=Math.min(ne,Math.floor(he.size/96)),_e=e.createBuffer({label:`${F}-contact-meta`,size:16,usage:ff.STORAGE|ff.COPY_SRC|ff.COPY_DST}),ve=e.createBuffer({label:`${F}-indirect-args`,size:16,usage:ff.STORAGE|ff.INDIRECT|ff.COPY_DST}),X=e.createBuffer({label:`${F}-contact-events`,size:R(G*80,80),usage:ff.STORAGE|ff.COPY_SRC}),ye=Math.min(G,Math.floor(X.size/80)),be=e.createBuffer({label:`${F}-event-meta`,size:32,usage:ff.STORAGE|ff.COPY_SRC|ff.COPY_DST});e.queue.writeBuffer(be,0,new Uint32Array(8));let xe=null,Z=null,Se=null,Ce=l?null:e.createBuffer({label:`${F}-dummy-joints`,size:96,usage:ff.STORAGE}),we=l||Ce,Te=l?Math.max(0,Math.trunc(Number(u)||0)):0,Ee=[c(0,`uniform`),c(1,`read-only-storage`),c(2,`storage`),c(3,`storage`)],et=I(e,{cacheKey:`ulg-ppf2-snap-bodies-sse1.v1`,label:`${F}-snap-bodies`,code:mf,entryPoint:`snapshot_pre_step_bodies`,bindings:Ee}),Q=I(e,{cacheKey:`ulg-ppf2-capture-pred-sse1.v1`,label:`${F}-capture-pred`,code:mf,entryPoint:`capture_predicted_bodies`,bindings:Ee}),tt=[c(0,`uniform`),c(1,`read-only-storage`),c(2,`read-only-storage`),c(3,`read-only-storage`),c(4,`storage`),c(5,`storage`),c(6,`storage`),c(7,`storage`)],nt=I(e,{cacheKey:`ulg-ppf2-clear-contacts-sse1.v2`,label:`${F}-clear-contacts`,code:gf,entryPoint:`ppf_clear_contacts`,bindings:tt}),rt=I(e,{cacheKey:`ulg-ppf2-build-static-sse1.v2`,label:`${F}-build-static`,code:gf,entryPoint:`ppf_build_static_contacts`,bindings:tt}),it=I(e,{cacheKey:`ulg-ppf2-collect-pairs-sse1.v1`,label:`${F}-collect-pairs`,code:_f,entryPoint:`ppf_collect_candidate_pairs`,bindings:[c(0,`uniform`),c(1,`read-only-storage`),c(2,`read-only-storage`),c(3,`read-only-storage`),c(4,`storage`),c(5,`storage`),c(6,`storage`)]}),at=I(e,{cacheKey:`ulg-ppf2-prep-pair-indirect-sse1.v1`,label:`${F}-prep-pair-indirect`,code:vf,entryPoint:`ppf_prepare_pair_indirect`,bindings:[c(0,`uniform`),c(1,`storage`),c(2,`storage`)]}),ot=I(e,{cacheKey:`ulg-ppf2-build-pairs-sse1.v3`,label:`${F}-build-pairs`,code:yf,entryPoint:`ppf_build_pair_contacts`,bindings:[c(0,`uniform`),c(1,`read-only-storage`),c(2,`read-only-storage`),c(3,`read-only-storage`),c(4,`read-only-storage`),c(5,`storage`),c(6,`storage`)]}),st=I(e,{cacheKey:`ulg-ppf2-prep-indirect-sse1.v2`,label:`${F}-prep-indirect`,code:bf,entryPoint:`ppf_prepare_indirect`,bindings:[c(0,`uniform`),c(1,`storage`),c(2,`storage`)]}),ct=[c(0,`uniform`),c(1,`read-only-storage`),c(2,`read-only-storage`),c(3,`read-only-storage`),c(4,`read-only-storage`),c(5,`storage`),c(6,`read-only-storage`),c(7,`storage`)];I(e,{cacheKey:`ulg-ppf2-clear-accum-sse1.v2`,label:`${F}-clear-accum`,code:xf,entryPoint:`ppf_clear_accum`,bindings:ct});let lt=I(e,{cacheKey:`ulg-ppf2-iter-contacts-sse1.v2`,label:`${F}-iter-contacts`,code:xf,entryPoint:`ppf_iter_contacts`,bindings:ct}),ut=I(e,{cacheKey:`ulg-ppf2-count-rest-sse1.v2`,label:`${F}-count-rest`,code:xf,entryPoint:`ppf_count_restitution`,bindings:ct}),dt=I(e,{cacheKey:`ulg-ppf2-rest-contacts-sse1.v2`,label:`${F}-rest-contacts`,code:xf,entryPoint:`ppf_restitution_contacts`,bindings:ct}),ft=[c(0,`uniform`),c(1,`read-only-storage`),c(2,`read-only-storage`),c(3,`read-only-storage`),c(4,`read-only-storage`),c(5,`storage`),c(6,`storage`)],pt=I(e,{cacheKey:`ulg-ppf2-clear-events-sse1.v1`,label:`${F}-clear-events`,code:Tf,entryPoint:`ppf_clear_contact_events`,bindings:ft}),mt=I(e,{cacheKey:`ulg-ppf2-emit-events-sse1.v1`,label:`${F}-emit-events`,code:Tf,entryPoint:`ppf_emit_contact_events`,bindings:ft}),gt=[c(0,`uniform`),c(1,`read-only-storage`),c(2,`read-only-storage`),c(3,`storage`),c(4,`storage`),c(5,`storage`),c(6,`storage`),c(7,`read-only-storage`)],_t=I(e,{cacheKey:`ulg-ppf2-commit-bodies-sse1.v2`,label:`${F}-commit-bodies`,code:Sf,entryPoint:`ppf_commit_bodies_iter`,bindings:gt}),vt=I(e,{cacheKey:`ulg-ppf2-recover-vel-sse1.v2`,label:`${F}-recover-vel`,code:Sf,entryPoint:`ppf_recover_velocity`,bindings:gt}),yt=I(e,{cacheKey:`ulg-ppf2-apply-rest-sse1.v2`,label:`${F}-apply-rest`,code:Sf,entryPoint:`ppf_apply_restitution`,bindings:gt}),bt=I(e,{cacheKey:`ulg-ppf2-solve-grains-sse1.v2`,label:`${F}-solve-grains`,code:Cf,entryPoint:`ppf_solve_free_grains`,bindings:[c(0,`uniform`),c(1,`read-only-storage`),c(2,`read-only-storage`),c(3,`read-only-storage`),c(4,`read-only-storage`),c(5,`read-only-storage`),c(6,`read-only-storage`),c(7,`storage`)]}),xt=[c(0,`uniform`),c(1,`read-only-storage`),c(2,`read-only-storage`),c(3,`storage`)],St=I(e,{cacheKey:`ulg-ppf2-commit-grains-sse1.v1`,label:`${F}-commit-grains`,code:wf,entryPoint:`ppf_commit_free_grains`,bindings:xt}),Ct=d(e,{layout:et.bindGroupLayout,label:`${F}-bg-snap`,entries:[{binding:0,resource:{buffer:le}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:ue}},{binding:3,resource:{buffer:K}}]}),wt=d(e,{layout:nt.bindGroupLayout,label:`${F}-bg-static`,entries:[{binding:0,resource:{buffer:le}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:i}},{binding:3,resource:{buffer:n}},{binding:4,resource:{buffer:he}},{binding:5,resource:{buffer:_e}},{binding:6,resource:{buffer:Y}},{binding:7,resource:{buffer:be}}]}),Tt=d(e,{layout:it.bindGroupLayout,label:`${F}-bg-collect-pairs`,entries:[{binding:0,resource:{buffer:le}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:J.directoryBuf}},{binding:3,resource:{buffer:we}},{binding:4,resource:{buffer:fe}},{binding:5,resource:{buffer:Y}},{binding:6,resource:{buffer:_e}}]}),Et=d(e,{layout:at.bindGroupLayout,label:`${F}-bg-prep-pair-indirect`,entries:[{binding:0,resource:{buffer:le}},{binding:1,resource:{buffer:Y}},{binding:2,resource:{buffer:me}}]}),en=d(e,{layout:ot.bindGroupLayout,label:`${F}-bg-pairs`,entries:[{binding:0,resource:{buffer:le}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:i}},{binding:3,resource:{buffer:n}},{binding:4,resource:{buffer:fe}},{binding:5,resource:{buffer:he}},{binding:6,resource:{buffer:_e}}]}),tn=d(e,{layout:mt.bindGroupLayout,label:`${F}-bg-events`,entries:[{binding:0,resource:{buffer:le}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:ue}},{binding:3,resource:{buffer:he}},{binding:4,resource:{buffer:_e}},{binding:5,resource:{buffer:X}},{binding:6,resource:{buffer:be}}]}),nn=d(e,{layout:st.bindGroupLayout,label:`${F}-bg-prep-indirect`,entries:[{binding:0,resource:{buffer:le}},{binding:1,resource:{buffer:_e}},{binding:2,resource:{buffer:ve}}]}),rn=d(e,{layout:lt.bindGroupLayout,label:`${F}-bg-iter`,entries:[{binding:0,resource:{buffer:le}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:ue}},{binding:3,resource:{buffer:i}},{binding:4,resource:{buffer:K}},{binding:5,resource:{buffer:he}},{binding:6,resource:{buffer:_e}},{binding:7,resource:{buffer:q}}]}),an=d(e,{layout:_t.bindGroupLayout,label:`${F}-bg-commit`,entries:[{binding:0,resource:{buffer:le}},{binding:1,resource:{buffer:i}},{binding:2,resource:{buffer:ue}},{binding:3,resource:{buffer:q}},{binding:4,resource:{buffer:t}},{binding:5,resource:{buffer:K}},{binding:6,resource:{buffer:r}},{binding:7,resource:{buffer:n}}]}),on=d(e,{layout:bt.bindGroupLayout,label:`${F}-bg-solve-grains`,entries:[{binding:0,resource:{buffer:le}},{binding:1,resource:{buffer:i}},{binding:2,resource:{buffer:t}},{binding:3,resource:{buffer:n}},{binding:4,resource:{buffer:r}},{binding:5,resource:{buffer:a}},{binding:6,resource:{buffer:s}},{binding:7,resource:{buffer:de}}]}),sn=d(e,{layout:St.bindGroupLayout,label:`${F}-bg-commit-grains`,entries:[{binding:0,resource:{buffer:le}},{binding:1,resource:{buffer:de}},{binding:2,resource:{buffer:s}},{binding:3,resource:{buffer:r}}]}),cn=Math.max(1,Math.ceil(Math.max(1,f)/64)),ln=Math.max(1,Math.ceil(Math.max(1,p)/64)),un=!1;return Object.freeze({schema:af,canonicalSolver:sf,lawAdapter:uf,spatialAuthority:k.CANONICAL_SS_EPOCH,createCanonicalIpcContactOperator:(t={})=>ht(e,t),get bCellCount(){return W},get maxContacts(){return ge},get maxCandidatePairs(){return pe},get maxContactEvents(){return ye},get iterations(){return ie},get barrierGap(){return ae},getResidentBodyDirectoryBuffer:()=>J.directoryBuf,getContactEventsBuffer:()=>X,getContactEventMetaBuffer:()=>be,getContactMetaBuffer:()=>_e,getPairMetaBuffer:()=>Y,writeParams:function(t,n,{baseSimTimeS:r=0,recordContactEvents:i=re}={}){if(un)return;re=!!i,ie=Math.max(1,Math.min(re?12:13,Math.trunc(df(n.ppfIterations,ie)))),ae=Math.max(.004,Math.min(.12,df(n.ppfBarrierGap,ae))),oe=Math.max(.1,Math.min(10,df(n.ppfStiffnessScale,oe))),ce=Math.max(0,Math.min(2.5,df(n.ppfFrictionScale,ce)));let a=[n.boxMin[0]-B,n.boxMin[1]-B,n.boxMin[2]-B];J.writeParams({aabbPadM:ae+.03,chartOrigin:a,tileMin:[0,0,0]});let o=new ArrayBuffer(192);new Uint32Array(o,0,12).set([f,p,m,ee,H,U,W,ge,x,S,C,pe]),new Float32Array(o,48,36).set([t,ae,oe,se,ce,df(n.fractureGain,0),df(n.thermalGain,0),df(n.shockEosGain,0),n.boxMin[0],n.boxMin[1],n.boxMin[2],+!!n.enableBoxBounds,n.boxMax[0],n.boxMax[1],n.boxMax[2],Math.max(0,df(n.maxSpeed,36)),a[0],a[1],a[2],1/B,v[0],v[1],v[2],1/y,n.spherePos[0],n.spherePos[1],n.spherePos[2],df(n.sphereRadius,0),n.sphereVel[0],n.sphereVel[1],n.sphereVel[2],Te,df(r,0),ye,+!!re,0]),e.queue.writeBuffer(le,0,o)},clearContactEventsInPass:function(e){un||(e.setBindGroup(0,tn),e.setPipeline(pt.pipeline),e.dispatchWorkgroups(1))},encodePreStepSnapshot:function(e){un||f===0||(e.setBindGroup(0,Ct),e.setPipeline(et.pipeline),e.dispatchWorkgroups(cn))},encodeSolveIntoPass:function(e,{skipFreeGrains:t=!1,recordContactEvents:n=re}={}){if(!(un||p===0)){if(f>0){e.setBindGroup(0,Ct),e.setPipeline(Q.pipeline),e.dispatchWorkgroups(cn),J.encodeBuildInPass(e),e.setBindGroup(0,wt),e.setPipeline(nt.pipeline),e.dispatchWorkgroups(1),e.setPipeline(rt.pipeline),e.dispatchWorkgroups(cn),e.setBindGroup(0,Tt),e.setPipeline(it.pipeline),e.dispatchWorkgroups(cn),e.setBindGroup(0,Et),e.setPipeline(at.pipeline),e.dispatchWorkgroups(1),e.setBindGroup(0,en),e.setPipeline(ot.pipeline),e.dispatchWorkgroupsIndirect(me,0),e.setBindGroup(0,nn),e.setPipeline(st.pipeline),e.dispatchWorkgroups(1);for(let t=0;t<ie;t+=1)e.setBindGroup(0,rn),e.setPipeline(lt.pipeline),e.dispatchWorkgroupsIndirect(ve,0),e.setBindGroup(0,an),e.setPipeline(_t.pipeline),e.dispatchWorkgroups(cn);e.setBindGroup(0,an),e.setPipeline(vt.pipeline),e.dispatchWorkgroups(cn),e.setBindGroup(0,rn),e.setPipeline(ut.pipeline),e.dispatchWorkgroupsIndirect(ve,0),e.setPipeline(dt.pipeline),e.dispatchWorkgroupsIndirect(ve,0),e.setBindGroup(0,an),e.setPipeline(yt.pipeline),e.dispatchWorkgroups(cn),n&&(e.setBindGroup(0,tn),e.setPipeline(mt.pipeline),e.dispatchWorkgroupsIndirect(ve,0))}f>0&&!t&&(e.setBindGroup(0,on),e.setPipeline(bt.pipeline),e.dispatchWorkgroups(ln),e.setBindGroup(0,sn),e.setPipeline(St.pipeline),e.dispatchWorkgroups(ln))}},readContactEvents:async function(){if(un)return Object.freeze({schema:of,writtenCount:0,overflowCount:0,saturated:!1,activeContactCount:0,maxResidualOverlapM:0,totalDissipatedEnergyJ:0,totalNormalImpulseNs:0,totalTangentialImpulseNs:0,events:Object.freeze([])});Z||(Z=e.createBuffer({label:`${F}-ev-meta-read`,size:32,usage:ff.MAP_READ|ff.COPY_DST}),Se=e.createBuffer({label:`${F}-ev-data-read`,size:X.size,usage:ff.MAP_READ|ff.COPY_DST}));let t=e.createCommandEncoder({label:`${F}-read-events`});t.copyBufferToBuffer(be,0,Z,0,32),t.copyBufferToBuffer(X,0,Se,0,X.size),e.queue.submit([t.finish()]),await Promise.all([Z.mapAsync(ff.MAP_READ),Se.mapAsync(ff.MAP_READ)]);let n=Z.getMappedRange(0,32),r=new Uint32Array(n),i=new Float32Array(n),a=r[0],o=Math.min(a,ye),s=r[1],c=i[2],l=i[3],u=i[4],d=i[5],f=r[6],p=!!(r[7]&1)||s>0,m=Se.getMappedRange(0,o*80),h=new Uint32Array(m),g=new Float32Array(m),_=Array(o);for(let e=0;e<o;e+=1){let t=e*20,n=Math.round(g[t+15]);_[e]=Object.freeze({bodyA:h[t+0],bodyB:h[t+1]===0xffffffff?-1:h[t+1],partIdA:h[t+2]===0xffffffff?-1:h[t+2],partIdB:h[t+3]===0xffffffff?-1:h[t+3],position:Object.freeze([g[t+4],g[t+5],g[t+6]]),toiSimTimeS:g[t+7],normal:Object.freeze([g[t+8],g[t+9],g[t+10]]),residualOverlapM:g[t+11],normalImpulseNs:g[t+12],tangentialImpulseNs:g[t+13],dissipatedEnergyJ:g[t+14],kind:n&15,substepIndex:n>>>4&65535,multiManifold:!!(n>>>20&1),preSlipMs:g[t+16],postSlipMs:g[t+17],preCloseMs:g[t+18],postSepMs:g[t+19]})}try{Z.unmap()}catch{}try{Se.unmap()}catch{}return Object.freeze({schema:of,writtenCount:o,rawWrittenCount:a,overflowCount:s,saturated:p,activeContactCount:f,maxResidualOverlapM:c,totalDissipatedEnergyJ:l,totalNormalImpulseNs:u,totalTangentialImpulseNs:d,events:Object.freeze(_)})},readDiagnostics:async function(){if(un)return{rawContacts:0,clampedContacts:0,pairOverflowCount:0,contactOverflowCount:0,rawPairs:0,clampedPairs:0,eventWrittenCount:0,eventOverflowCount:0,eventSaturated:!1};xe||=e.createBuffer({label:`${F}-diag-read`,size:64,usage:ff.MAP_READ|ff.COPY_DST});let t=e.createCommandEncoder({label:`${F}-read-diag`});t.copyBufferToBuffer(_e,0,xe,0,16),t.copyBufferToBuffer(Y,0,xe,16,16),t.copyBufferToBuffer(be,0,xe,32,32),e.queue.submit([t.finish()]),await xe.mapAsync(ff.MAP_READ);let n=xe.getMappedRange(0,64),r=new Uint32Array(n),i=new Float32Array(n),a=Object.freeze({rawContacts:r[0],clampedContacts:r[1],pairOverflowCount:r[2],contactOverflowCount:r[3],rawPairs:r[4],clampedPairs:r[5],pairMetaOverflowCount:r[6],eventWrittenCount:r[8],eventOverflowCount:r[9],maxResidualOverlapM:i[10],totalDissipatedEnergyJ:i[11],totalNormalImpulseNs:i[12],totalTangentialImpulseNs:i[13],activeContactCount:r[14],eventSaturated:!!(r[15]&1)});try{xe.unmap()}catch{}return a},dispose:function(){if(!un){un=!0;try{J.dispose()}catch{}for(let e of[le,ue,K,q,de,fe,Y,me,he,_e,ve,X,be,xe,Z,Se,Ce])try{e?.destroy()}catch{}}}})}function ep(e,t,n,r,i,a){let o=[[e,r,i],[r,t,a],[i,a,n]],s=[[1,0,0],[0,1,0],[0,0,1]];for(let e=0;e<14;e+=1)for(let e=0;e<3;e+=1)for(let t=e+1;t<3;t+=1){let n=o[e][t];if(Math.abs(n)<1e-12)continue;let r=(o[t][t]-o[e][e])/(2*n),i=r>=0?1/(r+Math.sqrt(1+r*r)):-1/(-r+Math.sqrt(1+r*r)),a=1/Math.sqrt(1+i*i),c=i*a,l=o[e][e],u=o[t][t];o[e][e]=l-i*n,o[t][t]=u+i*n,o[e][t]=0,o[t][e]=0;for(let n=0;n<3;n+=1){if(n===e||n===t)continue;let r=o[n][e],i=o[n][t];o[n][e]=a*r-c*i,o[e][n]=o[n][e],o[n][t]=c*r+a*i,o[t][n]=o[n][t]}for(let n=0;n<3;n+=1){let r=s[n][e],i=s[n][t];s[n][e]=a*r-c*i,s[n][t]=c*r+a*i}}s[0][0]*(s[1][1]*s[2][2]-s[1][2]*s[2][1])-s[0][1]*(s[1][0]*s[2][2]-s[1][2]*s[2][0])+s[0][2]*(s[1][0]*s[2][1]-s[1][1]*s[2][0])<0&&(s[0][2]=-s[0][2],s[1][2]=-s[1][2],s[2][2]=-s[2][2]);let c=s[0][0]+s[1][1]+s[2][2],l,u,d,f;if(c>0){let e=Math.sqrt(c+1)*2;f=.25*e,l=(s[2][1]-s[1][2])/e,u=(s[0][2]-s[2][0])/e,d=(s[1][0]-s[0][1])/e}else if(s[0][0]>s[1][1]&&s[0][0]>s[2][2]){let e=Math.sqrt(1+s[0][0]-s[1][1]-s[2][2])*2;f=(s[2][1]-s[1][2])/e,l=.25*e,u=(s[0][1]+s[1][0])/e,d=(s[0][2]+s[2][0])/e}else if(s[1][1]>s[2][2]){let e=Math.sqrt(1+s[1][1]-s[0][0]-s[2][2])*2;f=(s[0][2]-s[2][0])/e,l=(s[0][1]+s[1][0])/e,u=.25*e,d=(s[1][2]+s[2][1])/e}else{let e=Math.sqrt(1+s[2][2]-s[0][0]-s[1][1])*2;f=(s[1][0]-s[0][1])/e,l=(s[0][2]+s[2][0])/e,u=(s[1][2]+s[2][1])/e,d=.25*e}let p=Math.hypot(l,u,d,f)||1;return{moments:[Math.max(1e-8,o[0][0]),Math.max(1e-8,o[1][1]),Math.max(1e-8,o[2][2])],R:s,quat:[l/p,u/p,d/p,f/p]}}function tp(e,t){return[e[3]*t[0]+t[3]*e[0]+(e[1]*t[2]-e[2]*t[1]),e[3]*t[1]+t[3]*e[1]+(e[2]*t[0]-e[0]*t[2]),e[3]*t[2]+t[3]*e[2]+(e[0]*t[1]-e[1]*t[0]),e[3]*t[3]-(e[0]*t[0]+e[1]*t[1]+e[2]*t[2])]}function np(e,t){let n=2*(e[1]*t[2]-e[2]*t[1]),r=2*(e[2]*t[0]-e[0]*t[2]),i=2*(e[0]*t[1]-e[1]*t[0]);return[t[0]+e[3]*n+(e[1]*i-e[2]*r),t[1]+e[3]*r+(e[2]*n-e[0]*i),t[2]+e[3]*i+(e[0]*r-e[1]*n)]}function rp(e=[]){let t=e.length,n=0;for(let t of e)n+=t.particles?.length||0;let r=new Float32Array(Math.max(1,t)*24),i=new Float32Array(Math.max(1,n)*4),a=new Float32Array(Math.max(1,n)*4),o=new Float32Array(Math.max(1,n)*8),s=0,c=.05;for(let n=0;n<t;n+=1){let t=e[n],l=t.particles||[],u=s,d=l.length,f=t.isStatic===!0||Number(t.mass)===0,p=0,m=0,h=0,g=0;for(let e of l){let t=Math.max(1e-8,Number(e.mass??1));p+=t,m+=t*(Number(e.localPos?.[0])||0),h+=t*(Number(e.localPos?.[1])||0),g+=t*(Number(e.localPos?.[2])||0)}p>0&&(m/=p,h/=p,g/=p);let _=Number(t.mass)>0?Number(t.mass)/Math.max(1e-12,p):1,v=f?0:p*_,y=0,b=0,x=0,S=0,C=0,w=0,T=0,E=[];for(let e of l){let n=Math.max(1e-8,Number(e.mass??1))*_,r=Math.max(1e-4,Number(e.radius??.25));r>c&&(c=r);let i=(Number(e.localPos?.[0])||0)-m,a=(Number(e.localPos?.[1])||0)-h,o=(Number(e.localPos?.[2])||0)-g,s=.4*n*r*r;y+=n*(a*a+o*o)+s,b+=n*(i*i+o*o)+s,x+=n*(i*i+a*a)+s,S-=n*i*a,C-=n*i*o,w-=n*a*o,T=Math.max(T,Math.hypot(i,a,o)+r),E.push({rx:i,ry:a,rz:o,r,m:n,cohesion:Number(e.cohesion??t.cohesion??0),matId:Number(e.materialId??t.materialId??0)})}let D=ep(y,b,x,S,C,w),O=t.quaternion||[0,0,0,1],k=Math.hypot(...O)||1,A=O.map(e=>e/k),j=tp(A,D.quat),M=Math.hypot(...j)||1,N=j.map(e=>e/M),P=np(A,[m,h,g]),F=[(Number(t.position?.[0])||0)+P[0],(Number(t.position?.[1])||0)+P[1],(Number(t.position?.[2])||0)+P[2]],I=[Number(t.velocity?.[0])||0,Number(t.velocity?.[1])||0,Number(t.velocity?.[2])||0],L=[Number(t.angularVelocity?.[0])||0,Number(t.angularVelocity?.[1])||0,Number(t.angularVelocity?.[2])||0],R=np([-N[0],-N[1],-N[2],N[3]],L),z=[D.moments[0]*R[0],D.moments[1]*R[1],D.moments[2]*R[2]],B=f?[0,0,0]:np(N,z),V=n*24;r[V+0]=F[0],r[V+1]=F[1],r[V+2]=F[2],r[V+3]=v,r[V+4]=N[0],r[V+5]=N[1],r[V+6]=N[2],r[V+7]=N[3],r[V+8]=v*I[0],r[V+9]=v*I[1],r[V+10]=v*I[2],r[V+11]=Number(t.linearDrag??0),r[V+12]=B[0],r[V+13]=B[1],r[V+14]=B[2],r[V+15]=Number(t.angularDrag??0),r[V+16]=D.moments[0],r[V+17]=D.moments[1],r[V+18]=D.moments[2],r[V+19]=T,r[V+20]=Number(t.materialId??0),r[V+21]=Number(t.flags??0),r[V+22]=u,r[V+23]=d;let ee=[-D.quat[0],-D.quat[1],-D.quat[2],D.quat[3]];for(let e of E){let t=np(ee,[e.rx,e.ry,e.rz]),r=s*4;i[r+0]=t[0],i[r+1]=t[1],i[r+2]=t[2],i[r+3]=e.r,a[r+0]=n,a[r+1]=e.m,a[r+2]=e.matId,a[r+3]=e.cohesion;let c=np(N,t),l=s*8;o[l+0]=F[0]+c[0],o[l+1]=F[1]+c[1],o[l+2]=F[2]+c[2],o[l+3]=e.r,o[l+4]=I[0]+(L[1]*c[2]-L[2]*c[1]),o[l+5]=I[1]+(L[2]*c[0]-L[0]*c[2]),o[l+6]=I[2]+(L[0]*c[1]-L[1]*c[0]),o[l+7]=n,s+=1}}return Object.freeze({bodyCount:t,particleCount:n,maxParticleRadius:c,bodiesBufData:r,localPosBufData:i,localMetaBufData:a,worldParticlesInit:o})}Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,VERTEX:32,UNIFORM:64,STORAGE:128}),Object.freeze({id:`particle-rigid-dynamics`,lawNodeId:`law:particle-rigid-dynamics`,orderConstraint:`after:scale-atlas-multipole-gravity`,adapterMode:t.SOLID_PROXY,spatialAuthority:k.CANONICAL_SS_EPOCH,reads:Object.freeze([`solid-rigid-frames`,`solid-local-particles`,`solid-external-wrench`,`canonical-ss-epoch`]),writes:Object.freeze([`solid-rigid-frames`,`solid-world-particles`]),accumulates:Object.freeze([`solid-wrench-accumulators`,`solid-rigid-telemetry`]),pairedVolumeState:Object.freeze({v0Lane:`solid-local-particles.radius`,jLane:`solid-rigid-frames.quat`}),conservedQuantities:Object.freeze([`mass`,`linear-momentum`,`angular-momentum`]),validityDomain:Object.freeze({requiresNonDegenerateInertia:!0,maxCflDisplacementRadii:.5}),fallbackPolicy:r.EXACT_SUBSTEP,scaleRangeM:Object.freeze([.001,1e8]),fundamentalLaws:Object.freeze([`rigid-body-se3-dlm-symplectic`,`hertz-mindlin-jkr-cohesive-contact`,`coulomb-friction-rolling-resistance`,`mutual-gravitational-coupling`])}),`${B({bufferName:`ss_dir`})}`;var ip=`peercompute.ulg.articulated-rigid-joints.v1`,ap=Object.freeze({BALL_SOCKET:0,REVOLUTE_HINGE:1,PRISMATIC_SLIDER:2,SPRING_DAMPER:3,BREAKABLE_WELD:4});function op(e){if(typeof e==`number`)return Number.isFinite(e)?e:null;if(typeof e==`string`){let t=e.trim();if(!t)return null;let n=Number(t);return Number.isFinite(n)?n:null}return null}function sp(e,t=[0,0,1]){let n=Number(e?.[0])||0,r=Number(e?.[1])||0,i=Number(e?.[2])||0,a=Math.hypot(n,r,i);return a>1e-8?[n/a,r/a,i/a]:[...t]}function cp(e){if(typeof e==`number`&&Number.isInteger(e)&&e>=0&&e<=4)return e;let t=String(e||`ball`).trim().toLowerCase();return t===`hinge`||t===`revolute`||t===`revolute_hinge`?ap.REVOLUTE_HINGE:t===`slider`||t===`prismatic`||t===`piston`||t===`prismatic_slider`?ap.PRISMATIC_SLIDER:t===`spring`||t===`spring_damper`?ap.SPRING_DAMPER:t===`weld`||t===`breakable_weld`||t===`fixed`?ap.BREAKABLE_WELD:ap.BALL_SOCKET}function lp(e=[],t=null,n=32){let r=e=>!Number.isInteger(e)||e<0?!1:!t||(t[e*n+3]||0)>0,i=new Map,a=new Int32Array(e.length),o=0;for(let t=0;t<e.length;t+=1){let n=e[t],s=Number.isInteger(n.bodyA)?n.bodyA:-1,c=Number.isInteger(n.bodyB)?n.bodyB:-1,l=r(s)?i.get(s)||new Set:null,u=r(c)?i.get(c)||new Set:null,d=0;for(;l&&l.has(d)||u&&u.has(d);)d+=1;a[t]=d,d+1>o&&(o=d+1),l&&(l.add(d),i.set(s,l)),u&&(u.add(d),i.set(c,u))}return{colors:a,colorCount:Math.max(0,o)}}function up(e=[],t=null,n=32){let r=Array.isArray(e)?e.length:0,i=new Float32Array(Math.max(1,r)*24);if(r===0)return Object.freeze({schema:ip,count:0,colorCount:0,data:i});let{colors:a,colorCount:o}=lp(e,t,n),s=(e,r,i)=>{let a=[Number(r?.[0])||0,Number(r?.[1])||0,Number(r?.[2])||0];return i||!t||e<0||e*n+31>=t.length?a:function(e,t){let n=2*(e[1]*t[2]-e[2]*t[1]),r=2*(e[2]*t[0]-e[0]*t[2]),i=2*(e[0]*t[1]-e[1]*t[0]);return[t[0]+e[3]*n+(e[1]*i-e[2]*r),t[1]+e[3]*r+(e[2]*n-e[0]*i),t[2]+e[3]*i+(e[0]*r-e[1]*n)]}([t[e*n+28],t[e*n+29],t[e*n+30],t[e*n+31]],a)};for(let t=0;t<r;t+=1){let n=e[t],r=Number.isInteger(n.bodyA)?n.bodyA:0,o=Number.isInteger(n.bodyB)?n.bodyB:-1,c=cp(n.type),l=n.inPrincipalFrame===!0,u=s(r,n.anchorA||[0,0,0],l),d=o>=0?s(o,n.anchorB||[0,0,0],l):[Number(n.anchorB?.[0])||0,Number(n.anchorB?.[1])||0,Number(n.anchorB?.[2])||0],f=sp(s(r,n.axisA||[0,0,1],l),[0,0,1]),p=sp(o>=0?s(o,n.axisB||n.axisA||[0,0,1],l):n.axisB||n.axisA||[0,0,1],[0,0,1]),m=c===ap.SPRING_DAMPER?Math.max(.1,Number(n.stiffness??60)):Math.max(0,Number(n.compliance??0)),h=Math.max(0,Number(n.breakImpulse??0)),g=c===ap.SPRING_DAMPER?Math.max(0,Number(n.restLength??1.5)):Number.isFinite(Number(n.limitMin))?Number(n.limitMin):1,_=Number.isFinite(Number(n.limitMax))?Number(n.limitMax):-1,v=Number.isFinite(Number(n.motorTargetVel))?Number(n.motorTargetVel):0,y=Math.max(0,Number(n.motorMaxTorque??n.motorMaxForce??0)),b=Math.max(0,Number(n.damping??(c===ap.SPRING_DAMPER?3.5:.08))),x=t*24;i[x+0]=r,i[x+1]=o,i[x+2]=c,i[x+3]=a[t],i[x+4]=u[0],i[x+5]=u[1],i[x+6]=u[2],i[x+7]=m,i[x+8]=d[0],i[x+9]=d[1],i[x+10]=d[2],i[x+11]=h,i[x+12]=f[0],i[x+13]=f[1],i[x+14]=f[2],i[x+15]=g,i[x+16]=p[0],i[x+17]=p[1],i[x+18]=p[2],i[x+19]=_,i[x+20]=v,i[x+21]=y,i[x+22]=b,i[x+23]=n.broken?1:n.reverseAtLimits?-1:0}return Object.freeze({schema:ip,count:r,colorCount:o,data:i})}var dp=Object.freeze({COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128});function fp(e,{bodiesBuf:t,bodyCount:n=0,jointSpecs:r=[],bodiesData:i=null,bodyStride:a=32,iterations:o=4,label:s=`ulg-articulated-joints`}={}){let l=up(r,i,a),u=l.count,f=l.colorCount,p=Math.max(1,Math.min(12,Math.trunc(o))),m=e.createBuffer({label:`${s}-joints`,size:Math.max(96,l.data.byteLength),usage:dp.STORAGE|dp.COPY_DST|dp.COPY_SRC});e.queue.writeBuffer(m,0,l.data);let h=Math.max(1,p*Math.max(1,f)),g=[],_=I(e,{cacheKey:`ulg-articulated-joints.v1`,label:`${s}-pipe`,code:`
struct JointParams {
  body_count: u32,
  joint_count: u32,
  active_color: u32,
  iter_index: u32,
  dt: f32,
  baumgarte_pos: f32,
  baumgarte_ang: f32,
  slop: f32,
};

struct HybridBody {
  pos_m: vec4<f32>,
  quat: vec4<f32>,
  lin_mom_drag: vec4<f32>,
  ang_mom_drag: vec4<f32>,
  inertia_r: vec4<f32>,
  info: vec4<f32>,
  thermo_scale: vec4<f32>,
  mesh_q_off: vec4<f32>,
};

struct JointRow {
  ids_type: vec4<f32>,    // x=body_a, y=body_b (<0 world), z=type, w=color_group
  anchor_a: vec4<f32>,    // xyz=principal-frame anchor A, w=compliance or spring k
  anchor_b: vec4<f32>,    // xyz=principal-frame anchor B (or world pos), w=break_impulse
  axis_a: vec4<f32>,      // xyz=principal-frame axis A, w=limit_min or rest_len
  axis_b: vec4<f32>,      // xyz=principal-frame axis B (or world axis), w=limit_max
  motor_state: vec4<f32>, // x=target_vel, y=max_torque_or_force, z=damping, w=broken_flag
};

@group(0) @binding(0) var<uniform> jp: JointParams;
@group(0) @binding(1) var<storage, read_write> bodies: array<HybridBody>;
@group(0) @binding(2) var<storage, read_write> joints: array<JointRow>;

fn q_mul(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(
    a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz),
    a.w * b.w - dot(a.xyz, b.xyz)
  );
}

fn q_rot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn q_rot_inv(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  return q_rot(vec4<f32>(-q.xyz, q.w), v);
}

fn eff_inertia(b: HybridBody) -> vec3<f32> {
  let ratio = clamp(b.pos_m.w / max(1e-5, b.thermo_scale.w), 0.15, 1.0);
  return max(b.inertia_r.xyz * ratio, vec3<f32>(1e-5));
}

fn apply_inv_I_world(q: vec4<f32>, inv_I_prin: vec3<f32>, v_world: vec3<f32>) -> vec3<f32> {
  let v_b = q_rot_inv(q, v_world);
  return q_rot(q, v_b * inv_I_prin);
}

fn body_omega(b: HybridBody) -> vec3<f32> {
  if (b.pos_m.w <= 0.0) { return vec3<f32>(0.0); }
  let I_e = eff_inertia(b);
  return apply_inv_I_world(b.quat, vec3<f32>(1.0) / I_e, b.ang_mom_drag.xyz);
}

fn integrate_small_rot(q: vec4<f32>, dtheta: vec3<f32>) -> vec4<f32> {
  let dq = vec4<f32>(0.5 * dtheta, 0.0);
  return normalize(q + q_mul(dq, q));
}

fn make_perp_basis(axis: vec3<f32>) -> vec3<f32> {
  let ref_v = select(vec3<f32>(1.0, 0.0, 0.0), vec3<f32>(0.0, 1.0, 0.0), abs(axis.x) > 0.85);
  return normalize(cross(axis, ref_v));
}

@compute @workgroup_size(64)
fn solve_articulated_joints(@builtin(global_invocation_id) gid: vec3<u32>) {
  let ji = gid.x;
  if (ji >= jp.joint_count) { return; }

  var j = joints[ji];
  if (j.motor_state.w >= 0.5) { return; } // Already broken
  if (u32(round(j.ids_type.w)) != jp.active_color) { return; }

  let ia = i32(round(j.ids_type.x));
  let ib = i32(round(j.ids_type.y));
  if (ia < 0 || u32(ia) >= jp.body_count) { return; }

  var ba = bodies[u32(ia)];
  // Thermo-mechanical fracture: if body A melted/dissolved, snap joint immediately!
  if (ba.thermo_scale.y <= 0.05) {
    j.motor_state.w = 1.0;
    joints[ji] = j;
    return;
  }

  let has_b = (ib >= 0 && u32(ib) < jp.body_count);
  var bb: HybridBody;
  if (has_b) {
    bb = bodies[u32(ib)];
    if (bb.thermo_scale.y <= 0.05) {
      j.motor_state.w = 1.0;
      joints[ji] = j;
      return;
    }
  }

  let inv_m_a = select(0.0, 1.0 / ba.pos_m.w, ba.pos_m.w > 0.0);
  let inv_I_a = select(vec3<f32>(0.0), vec3<f32>(1.0) / eff_inertia(ba), ba.pos_m.w > 0.0);
  let inv_m_b = select(0.0, select(0.0, 1.0 / bb.pos_m.w, bb.pos_m.w > 0.0), has_b);
  let inv_I_b = select(vec3<f32>(0.0), select(vec3<f32>(0.0), vec3<f32>(1.0) / eff_inertia(bb), bb.pos_m.w > 0.0), has_b);

  if (inv_m_a <= 0.0 && inv_m_b <= 0.0) { return; }

  let jtype = u32(round(j.ids_type.z));
  let dt = max(1e-5, jp.dt);
  let compliance = max(0.0, j.anchor_a.w);
  let break_imp = j.anchor_b.w;

  let r_a = q_rot(ba.quat, j.anchor_a.xyz);
  let p_a = ba.pos_m.xyz + r_a;
  var r_b = vec3<f32>(0.0);
  var p_b = j.anchor_b.xyz;
  if (has_b) {
    r_b = q_rot(bb.quat, j.anchor_b.xyz);
    p_b = bb.pos_m.xyz + r_b;
  }

  var va = select(vec3<f32>(0.0), ba.lin_mom_drag.xyz * inv_m_a, inv_m_a > 0.0);
  var wa = body_omega(ba);
  var vb = select(vec3<f32>(0.0), bb.lin_mom_drag.xyz * inv_m_b, inv_m_b > 0.0);
  var wb = select(vec3<f32>(0.0), body_omega(bb), has_b);

  var max_impulse_applied = 0.0;

  // ---- TYPE 3: COMPLIANT SPRING-DAMPER (Hooke + Viscous Damper) ----
  if (jtype == 3u) {
    if (jp.iter_index == 0u) {
      let diff = p_a - p_b;
      let dist = length(diff);
      if (dist > 1e-5) {
        let dir = diff / dist;
        let rest_len = j.axis_a.w;
        let stretch = dist - rest_len;
        let k_sp = max(0.1, j.anchor_a.w);
        let c_sp = max(0.0, j.motor_state.z);
        let v_rel = (va + cross(wa, r_a)) - (vb + cross(wb, r_b));
        let vn = dot(v_rel, dir);
        let f_mag = -(k_sp * stretch + c_sp * vn);
        let imp = dir * (f_mag * dt);
        max_impulse_applied = max(max_impulse_applied, length(imp));
        if (inv_m_a > 0.0) {
          ba.lin_mom_drag = vec4<f32>(ba.lin_mom_drag.xyz + imp, ba.lin_mom_drag.w);
          ba.ang_mom_drag = vec4<f32>(ba.ang_mom_drag.xyz + cross(r_a, imp), ba.ang_mom_drag.w);
        }
        if (has_b && inv_m_b > 0.0) {
          bb.lin_mom_drag = vec4<f32>(bb.lin_mom_drag.xyz - imp, bb.lin_mom_drag.w);
          bb.ang_mom_drag = vec4<f32>(bb.ang_mom_drag.xyz - cross(r_b, imp), bb.ang_mom_drag.w);
        }
      }
    }
  } else {
    // ---- 1. POSITIONAL / POINT-TO-POINT CONSTRAINT (Ball, Hinge, Weld: 3 axes; Slider: 2 perp axes) ----
    let axis_a_w = normalize(q_rot(ba.quat, j.axis_a.xyz));
    let axis_b_w = select(normalize(j.axis_b.xyz), normalize(q_rot(bb.quat, j.axis_b.xyz)), has_b);
    let err_p = p_a - p_b;

    var lock_axes: array<vec3<f32>, 3>;
    var lock_count = 3u;
    if (jtype == 2u) {
      // Prismatic slider: lock the 2 axes perpendicular to axis_b_w; allow sliding along axis_b_w!
      let u1 = make_perp_basis(axis_b_w);
      let u2 = normalize(cross(axis_b_w, u1));
      lock_axes[0] = u1;
      lock_axes[1] = u2;
      lock_axes[2] = axis_b_w;
      lock_count = 2u;
    } else {
      lock_axes[0] = vec3<f32>(1.0, 0.0, 0.0);
      lock_axes[1] = vec3<f32>(0.0, 1.0, 0.0);
      lock_axes[2] = vec3<f32>(0.0, 0.0, 1.0);
      lock_count = 3u;
    }

    let alpha_p = compliance / (dt * dt);
    for (var k = 0u; k < lock_count; k = k + 1u) {
      let n = lock_axes[k];
      let ra_x_n = cross(r_a, n);
      let rb_x_n = cross(r_b, n);
      let w_a = inv_m_a + dot(ra_x_n, apply_inv_I_world(ba.quat, inv_I_a, ra_x_n));
      let w_b = inv_m_b + select(0.0, dot(rb_x_n, apply_inv_I_world(bb.quat, inv_I_b, rb_x_n)), has_b);
      let denom = w_a + w_b + alpha_p;
      if (denom <= 1e-8) { continue; }

      // Refresh velocities
      va = select(vec3<f32>(0.0), ba.lin_mom_drag.xyz * inv_m_a, inv_m_a > 0.0);
      wa = body_omega(ba);
      vb = select(vec3<f32>(0.0), bb.lin_mom_drag.xyz * inv_m_b, inv_m_b > 0.0);
      wb = select(vec3<f32>(0.0), body_omega(bb), has_b);

      let v_rel = (va + cross(wa, r_a)) - (vb + cross(wb, r_b));
      let c_val = dot(err_p, n);
      let bias = (jp.baumgarte_pos / dt) * c_val;
      let lambda = -(dot(v_rel, n) + bias) / denom;
      let imp = n * lambda;
      max_impulse_applied = max(max_impulse_applied, abs(lambda));

      if (inv_m_a > 0.0) {
        ba.lin_mom_drag = vec4<f32>(ba.lin_mom_drag.xyz + imp, ba.lin_mom_drag.w);
        ba.ang_mom_drag = vec4<f32>(ba.ang_mom_drag.xyz + cross(r_a, imp), ba.ang_mom_drag.w);
        // Mild XPBD position nudge for rock-solid zero-drift anchor lock
        let dp_a = n * (-c_val * (inv_m_a / denom) * 0.35);
        ba.pos_m = vec4<f32>(ba.pos_m.xyz + dp_a, ba.pos_m.w);
      }
      if (has_b && inv_m_b > 0.0) {
        bb.lin_mom_drag = vec4<f32>(bb.lin_mom_drag.xyz - imp, bb.lin_mom_drag.w);
        bb.ang_mom_drag = vec4<f32>(bb.ang_mom_drag.xyz - cross(r_b, imp), bb.ang_mom_drag.w);
        let dp_b = n * (c_val * (inv_m_b / denom) * 0.35);
        bb.pos_m = vec4<f32>(bb.pos_m.xyz + dp_b, bb.pos_m.w);
      }
    }

    // ---- 2. PRISMATIC SLIDER LIMITS + LINEAR MOTOR (Type 2) ----
    if (jtype == 2u) {
      let s_pos = dot(p_a - p_b, axis_b_w);
      let s_min = j.axis_a.w;
      let s_max = j.axis_b.w;
      let ra_x_a = cross(r_a, axis_b_w);
      let rb_x_a = cross(r_b, axis_b_w);
      let w_slide = inv_m_a + inv_m_b
        + dot(ra_x_a, apply_inv_I_world(ba.quat, inv_I_a, ra_x_a))
        + select(0.0, dot(rb_x_a, apply_inv_I_world(bb.quat, inv_I_b, rb_x_a)), has_b);

      if (w_slide > 1e-8) {
        va = select(vec3<f32>(0.0), ba.lin_mom_drag.xyz * inv_m_a, inv_m_a > 0.0);
        wa = body_omega(ba);
        vb = select(vec3<f32>(0.0), bb.lin_mom_drag.xyz * inv_m_b, inv_m_b > 0.0);
        wb = select(vec3<f32>(0.0), body_omega(bb), has_b);
        let v_slide = dot((va + cross(wa, r_a)) - (vb + cross(wb, r_b)), axis_b_w);

        // Linear piston motor
        let max_f = j.motor_state.y;
        if (max_f > 0.0) {
          let v_err = j.motor_state.x - v_slide;
          let max_imp_m = max_f * dt;
          let imp_m = clamp(v_err / w_slide, -max_imp_m, max_imp_m);
          let iv = axis_b_w * imp_m;
          if (inv_m_a > 0.0) {
            ba.lin_mom_drag = vec4<f32>(ba.lin_mom_drag.xyz + iv, ba.lin_mom_drag.w);
            ba.ang_mom_drag = vec4<f32>(ba.ang_mom_drag.xyz + cross(r_a, iv), ba.ang_mom_drag.w);
          }
          if (has_b && inv_m_b > 0.0) {
            bb.lin_mom_drag = vec4<f32>(bb.lin_mom_drag.xyz - iv, bb.lin_mom_drag.w);
            bb.ang_mom_drag = vec4<f32>(bb.ang_mom_drag.xyz - cross(r_b, iv), bb.ang_mom_drag.w);
          }
        }

        // Stroke limits when s_min <= s_max
        if (s_min <= s_max) {
          var lim_err = 0.0;
          if (s_pos < s_min) { lim_err = s_pos - s_min; }
          else if (s_pos > s_max) { lim_err = s_pos - s_max; }
          if (abs(lim_err) > 1e-4) {
            let bias_l = (jp.baumgarte_pos / dt) * lim_err;
            let raw_l = -(v_slide + bias_l) / w_slide;
            let lim_imp = select(min(0.0, raw_l), max(0.0, raw_l), lim_err < 0.0);
            let iv = axis_b_w * lim_imp;
            if (inv_m_a > 0.0) {
              ba.lin_mom_drag = vec4<f32>(ba.lin_mom_drag.xyz + iv, ba.lin_mom_drag.w);
              ba.ang_mom_drag = vec4<f32>(ba.ang_mom_drag.xyz + cross(r_a, iv), ba.ang_mom_drag.w);
            }
            if (has_b && inv_m_b > 0.0) {
              bb.lin_mom_drag = vec4<f32>(bb.lin_mom_drag.xyz - iv, bb.lin_mom_drag.w);
              bb.ang_mom_drag = vec4<f32>(bb.ang_mom_drag.xyz - cross(r_b, iv), bb.ang_mom_drag.w);
            }
          }
          // Generic GPU mechanical endstop limit-switch reversal (motor_state.w < -0.5)
          if (jp.iter_index == 0u && j.motor_state.w < -0.5 && abs(j.motor_state.x) > 1e-4) {
            let speed_m = abs(j.motor_state.x);
            if (s_pos <= s_min + 0.03 && j.motor_state.x < 0.0) {
              j.motor_state.x = speed_m;
              joints[ji] = j;
            } else if (s_pos >= s_max - 0.03 && j.motor_state.x > 0.0) {
              j.motor_state.x = -speed_m;
              joints[ji] = j;
            }
          }
        }
      }
    }

    // ---- 3. ANGULAR ALIGNMENT (Revolute Hinge locks 2 perp axes; Slider & Weld lock all 3!) ----
    if (jtype == 1u || jtype == 2u || jtype == 4u) {
      let ax_a_now = normalize(q_rot(ba.quat, j.axis_a.xyz));
      let ax_b_now = select(normalize(j.axis_b.xyz), normalize(q_rot(bb.quat, j.axis_b.xyz)), has_b);
      let align_err = cross(ax_a_now, ax_b_now); // vector that rotates ax_a -> ax_b!

      let u1 = make_perp_basis(ax_b_now);
      let u2 = normalize(cross(ax_b_now, u1));
      var ang_axes = array<vec3<f32>, 3>(u1, u2, ax_b_now);
      let ang_lock_cnt = select(3u, 2u, jtype == 1u);

      for (var k = 0u; k < ang_lock_cnt; k = k + 1u) {
        let ax = ang_axes[k];
        let w_ang = dot(ax, apply_inv_I_world(ba.quat, inv_I_a, ax))
          + select(0.0, dot(ax, apply_inv_I_world(bb.quat, inv_I_b, ax)), has_b)
          + alpha_p;
        if (w_ang <= 1e-8) { continue; }
        wa = body_omega(ba);
        wb = select(vec3<f32>(0.0), body_omega(bb), has_b);
        let rel_w = dot(wa - wb, ax);
        let err_a = select(0.0, -dot(align_err, ax), k < 2u);
        let tau_imp = -(rel_w + (jp.baumgarte_ang / dt) * err_a) / w_ang;
        let tv = ax * tau_imp;
        max_impulse_applied = max(max_impulse_applied, abs(tau_imp));
        if (inv_m_a > 0.0) {
          ba.ang_mom_drag = vec4<f32>(ba.ang_mom_drag.xyz + tv, ba.ang_mom_drag.w);
          if (k < 2u) {
            let dth_a = apply_inv_I_world(ba.quat, inv_I_a, ax * (-err_a / w_ang * 0.30));
            ba.quat = integrate_small_rot(ba.quat, dth_a);
          }
        }
        if (has_b && inv_m_b > 0.0) {
          bb.ang_mom_drag = vec4<f32>(bb.ang_mom_drag.xyz - tv, bb.ang_mom_drag.w);
          if (k < 2u) {
            let dth_b = apply_inv_I_world(bb.quat, inv_I_b, ax * (err_a / w_ang * 0.30));
            bb.quat = integrate_small_rot(bb.quat, dth_b);
          }
        }
      }

      // ---- 4. REVOLUTE HINGE MOTOR + DAMPING (Type 1) ----
      if (jtype == 1u) {
        let w_hinge = dot(ax_b_now, apply_inv_I_world(ba.quat, inv_I_a, ax_b_now))
          + select(0.0, dot(ax_b_now, apply_inv_I_world(bb.quat, inv_I_b, ax_b_now)), has_b);
        if (w_hinge > 1e-8) {
          wa = body_omega(ba);
          wb = select(vec3<f32>(0.0), body_omega(bb), has_b);
          let w_rel = dot(wa - wb, ax_b_now);

          // Motor torque-limited velocity drive
          let max_tau = j.motor_state.y;
          if (max_tau > 0.0) {
            let w_err = j.motor_state.x - w_rel;
            let max_imp_t = max_tau * dt;
            let imp_t = clamp(w_err / w_hinge, -max_imp_t, max_imp_t);
            let tv = ax_b_now * imp_t;
            if (inv_m_a > 0.0) { ba.ang_mom_drag = vec4<f32>(ba.ang_mom_drag.xyz + tv, ba.ang_mom_drag.w); }
            if (has_b && inv_m_b > 0.0) { bb.ang_mom_drag = vec4<f32>(bb.ang_mom_drag.xyz - tv, bb.ang_mom_drag.w); }
          } else if (j.motor_state.z > 0.0) {
            // Passive rotational damping
            let damp_imp = -w_rel * clamp(j.motor_state.z * dt * 8.0, 0.0, 0.35) / w_hinge;
            let tv = ax_b_now * damp_imp;
            if (inv_m_a > 0.0) { ba.ang_mom_drag = vec4<f32>(ba.ang_mom_drag.xyz + tv, ba.ang_mom_drag.w); }
            if (has_b && inv_m_b > 0.0) { bb.ang_mom_drag = vec4<f32>(bb.ang_mom_drag.xyz - tv, bb.ang_mom_drag.w); }
          }

          // Angular limits (when limit_min <= limit_max): measure twist angle via perpendicular reference vectors
          let a_min = j.axis_a.w;
          let a_max = j.axis_b.w;
          if (a_min <= a_max) {
            let ref_loc_a = make_perp_basis(j.axis_a.xyz);
            let ref_loc_b = make_perp_basis(j.axis_b.xyz);
            let ra_ref = normalize(q_rot(ba.quat, ref_loc_a));
            let rb_ref = select(normalize(ref_loc_b), normalize(q_rot(bb.quat, ref_loc_b)), has_b);
            let sin_a = dot(cross(rb_ref, ra_ref), ax_b_now);
            let cos_a = clamp(dot(rb_ref, ra_ref), -1.0, 1.0);
            let angle = atan2(sin_a, cos_a);
            var a_err = 0.0;
            if (angle < a_min) { a_err = angle - a_min; }
            else if (angle > a_max) { a_err = angle - a_max; }
            if (abs(a_err) > 1e-4) {
              wa = body_omega(ba);
              wb = select(vec3<f32>(0.0), body_omega(bb), has_b);
              let raw_t = -(dot(wa - wb, ax_b_now) + (jp.baumgarte_ang / dt) * a_err) / w_hinge;
              let lim_t = select(min(0.0, raw_t), max(0.0, raw_t), a_err < 0.0);
              let tv = ax_b_now * lim_t;
              if (inv_m_a > 0.0) { ba.ang_mom_drag = vec4<f32>(ba.ang_mom_drag.xyz + tv, ba.ang_mom_drag.w); }
              if (has_b && inv_m_b > 0.0) { bb.ang_mom_drag = vec4<f32>(bb.ang_mom_drag.xyz - tv, bb.ang_mom_drag.w); }
            }
            // Generic GPU mechanical endstop limit-switch reversal for revolute joints (motor_state.w < -0.5)
            if (jp.iter_index == 0u && j.motor_state.w < -0.5 && abs(j.motor_state.x) > 1e-4) {
              let speed_r = abs(j.motor_state.x);
              if (angle <= a_min + 0.035 && j.motor_state.x < 0.0) {
                j.motor_state.x = speed_r;
                joints[ji] = j;
              } else if (angle >= a_max - 0.035 && j.motor_state.x > 0.0) {
                j.motor_state.x = -speed_r;
                joints[ji] = j;
              }
            }
          }
        }
      }
    }
  }

  // Breakable weld / overload snap check
  if (break_imp > 0.0 && max_impulse_applied > break_imp) {
    j.motor_state.w = 1.0;
    joints[ji] = j;
  }

  bodies[u32(ia)] = ba;
  if (has_b) {
    bodies[u32(ib)] = bb;
  }
}
`,entryPoint:`solve_articulated_joints`,bindings:[c(0,`uniform`),c(1,`storage`),c(2,`storage`)]}),v=[];for(let n=0;n<h;n+=1){let r=e.createBuffer({label:`${s}-params-${n}`,size:32,usage:dp.UNIFORM|dp.COPY_DST});g.push(r),v.push(d(e,{layout:_.bindGroupLayout,label:`${s}-bg-${n}`,entries:[{binding:0,resource:{buffer:r}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:m}}]}))}let y=-1,b=Math.max(1,Math.ceil(u/64)),x=!1;return Object.freeze({schema:ip,jointCount:u,colorCount:f,getResidentJointsBuffer:()=>m,encodeIntoPass:function(t,r){if(x||u===0||f===0)return;(function(t){if(u===0||Math.abs(t-y)<1e-9)return;y=t;let r=0;for(let i=0;i<p;i+=1)for(let a=0;a<f;a+=1){let o=new ArrayBuffer(32);new Uint32Array(o,0,4).set([n,u,a,i]),new Float32Array(o,16,4).set([t,.24,.26,.002]),e.queue.writeBuffer(g[r],0,o),r+=1}})(r),t.setPipeline(_.pipeline);let i=0;for(let e=0;e<p;e+=1)for(let e=0;e<f;e+=1)t.setBindGroup(0,v[i]),t.dispatchWorkgroups(b),i+=1},setJointMotor:function(t,{targetVel:n=0,maxTorque:r=null,maxForce:i=null,damping:a=null}={}){if(x||t<0||t>=u)return;let o=t*24,s=op(n),c=op(r??i),d=op(a),f=new Float32Array([s===null?l.data[o+20]:s,c===null?l.data[o+21]:Math.max(0,c),d===null?l.data[o+22]:Math.max(0,d),l.data[o+23]]);l.data[o+20]=f[0],l.data[o+21]=f[1],l.data[o+22]=f[2],e.queue.writeBuffer(m,t*96+80,f)},dispose:function(){if(!x){x=!0;try{m.destroy()}catch{}for(let e of g)try{e.destroy()}catch{}}}})}var pp=Object.freeze({Gear:10,Torus:11,GripperJaw:12,Crucible:13,Beam:14,Arch:15});function mp(e){if(typeof e==`number`)return Number.isFinite(e)?e:null;if(typeof e==`string`){let t=e.trim();if(!t)return null;let n=Number(t);return Number.isFinite(n)?n:null}return null}var hp=`peercompute.ulg.hybrid-rigid-sph-dynamics-gpu.v1`,gp=Object.freeze({Box:0,Cylinder:1,Sphere:2,Tetris_I:3,Tetris_J:4,Tetris_L:5,Tetris_O:6,Tetris_S:7,Tetris_T:8,Tetris_Z:9});Object.freeze([`I`,`J`,`L`,`O`,`S`,`T`,`Z`]);var _p=Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,VERTEX:32,UNIFORM:64,STORAGE:128}),vp=Object.freeze({id:`hybrid-rigid-sph-dynamics`,lawNodeId:`law:hybrid-rigid-sph-dynamics`,orderConstraint:`after:material-polytope-lut-pack`,adapterMode:t.COUPLED_CONTINUUM_SOLID,spatialAuthority:k.CANONICAL_SS_EPOCH,reads:Object.freeze([`hybrid-rigid-frames`,`hybrid-world-particles`,`gate12-material-lut`,`canonical-ss-epoch`]),writes:Object.freeze([`hybrid-rigid-frames`,`hybrid-world-particles`,`sph-density-pressure`]),accumulates:Object.freeze([`particle-wrenches`,`hybrid-dynamics-telemetry`]),pairedVolumeState:Object.freeze({v0Lane:`local-particles.rest_vol`,jLane:`sph-density-pressure.rho`}),conservedQuantities:Object.freeze([`mass`,`linear-momentum`,`angular-momentum`]),validityDomain:Object.freeze({requiresNonDegenerateInertia:!0,maxCflDisplacementRadii:.45}),fallbackPolicy:r.EXACT_SUBSTEP,scaleRangeM:Object.freeze([.01,100]),fundamentalLaws:Object.freeze([`rigid-body-se3-dlm-symplectic`,`hertz-mindlin-reduced-mass-coulomb-contact`,`localized-wcsph-poly6-spiky-akinci-buoyancy`,`fourier-heat-conduction-latent-melting`,`pugh-ductility-brittle-fracture`,`gate2-arrhenius-exothermic-chemical-reactions`])});function yp(e){return[-e[0],-e[1],-e[2],e[3]]}function bp(e,t){return[e[3]*t[0]+t[3]*e[0]+(e[1]*t[2]-e[2]*t[1]),e[3]*t[1]+t[3]*e[1]+(e[2]*t[0]-e[0]*t[2]),e[3]*t[2]+t[3]*e[2]+(e[0]*t[1]-e[1]*t[0]),e[3]*t[3]-(e[0]*t[0]+e[1]*t[1]+e[2]*t[2])]}function xp({rigidBodySpecs:e=[],freeFluidParticles:t=[],materialTable:n=null}={}){let r=n||w(),i=e=>{if(typeof e==`number`&&Number.isInteger(e)&&e>=0&&e<r.count)return e;let t=String(e??`Fe`).trim(),n=M(t)||t,i=F(n);return r.indexByKey.get(t)??r.indexByKey.get(n)??(i?void 0:r.indexByKey.get(n.toLowerCase())??r.indexByKey.get(t.toLowerCase()))??0},a=rp(e.map(e=>({...e,materialId:i(e.materialId??e.materialKey??`Fe`)}))),o=a.bodyCount,s=a.particleCount,c=t.length,l=s+c,u=new Float32Array(Math.max(1,o)*32),d=new Float32Array(Math.max(1,l)*8),f=new Float32Array(Math.max(1,l)*12),p=a.maxParticleRadius||.14;for(let t=0;t<o;t+=1){let n=e[t],o=t*24,s=t*32,c=i(n.materialId??n.materialKey??`Fe`),l=r.materials[c],p=Number.isFinite(Number(n.temperatureK))?Number(n.temperatureK):293.15,m=mp(n.shapeId),h=m===null?gp[n.shape]??pp[n.shape]??0:m,g=Number(n.renderScale)||.28;for(let e=0;e<20;e+=1)u[s+e]=a.bodiesBufData[o+e];let _=a.bodiesBufData[o+3];u[s+20]=c,u[s+21]=h,u[s+22]=a.bodiesBufData[o+22],u[s+23]=a.bodiesBufData[o+23],u[s+24]=p,u[s+25]=1,u[s+26]=g,u[s+27]=_;let v=[a.bodiesBufData[o+4],a.bodiesBufData[o+5],a.bodiesBufData[o+6],a.bodiesBufData[o+7]],y=n.quaternion||[0,0,0,1],b=Math.hypot(...y)||1,x=y.map(e=>e/b),S=bp(yp(v),x),C=Math.hypot(...S)||1;u[s+28]=S[0]/C,u[s+29]=S[1]/C,u[s+30]=S[2]/C,u[s+31]=S[3]/C;let w=Math.trunc(a.bodiesBufData[o+22]),T=Math.trunc(a.bodiesBufData[o+23]),E=n.isStatic===!0||Number(n.mass)===0,D=+(!E&&p>=l.meltTempK),O=+(D===1);E?(u[s+3]=0,u[s+25]=1,u[s+27]=0):D===1&&(u[s+3]=0,u[s+25]=0);for(let e=0;e<T;e+=1){let r=w+e,i=a.localPosBufData[r*4+3],o=a.localMetaBufData[r*4+1],s=Number(n.particles?.[e]?.restVol)||(2*i)**3*.96,l=r*8;d[l+0]=a.localPosBufData[r*4+0],d[l+1]=a.localPosBufData[r*4+1],d[l+2]=a.localPosBufData[r*4+2],d[l+3]=i,d[l+4]=t,d[l+5]=o,d[l+6]=c,d[l+7]=s;let u=r*12,m=r*8;f[u+0]=a.worldParticlesInit[m+0],f[u+1]=a.worldParticlesInit[m+1],f[u+2]=a.worldParticlesInit[m+2],f[u+3]=i,f[u+4]=a.worldParticlesInit[m+4],f[u+5]=a.worldParticlesInit[m+5],f[u+6]=a.worldParticlesInit[m+6],f[u+7]=t,f[u+8]=p,f[u+9]=O,f[u+10]=0,f[u+11]=D}}for(let e=0;e<c;e+=1){let n=t[e],a=s+e,o=i(n.materialId??n.materialKey??`H2O`),c=r.materials[o],l=Math.max(.03,Number(n.radius)||.14);l>p&&(p=l);let u=Number(n.restVol)||(2*l)**3*.96,m=Number.isFinite(Number(n.regime))?Number(n.regime):1,h=m===1?c.rhoLiquid:c.rhoSolid,g=Number(n.mass)||h*u,_=Number.isFinite(Number(n.temperatureK))?Number(n.temperatureK):m===1?Math.max(295,c.meltTempK+20):293.15,v=a*8;d[v+0]=0,d[v+1]=0,d[v+2]=0,d[v+3]=l,d[v+4]=n.isBath?-2:-1,d[v+5]=g,d[v+6]=o,d[v+7]=u;let y=a*12;f[y+0]=Number(n.position?.[0])||0,f[y+1]=Number(n.position?.[1])||0,f[y+2]=Number(n.position?.[2])||0,f[y+3]=l,f[y+4]=Number(n.velocity?.[0])||0,f[y+5]=Number(n.velocity?.[1])||0,f[y+6]=Number(n.velocity?.[2])||0,f[y+7]=-1,f[y+8]=_,f[y+9]=m===3?2:+(m===1),f[y+10]=0,f[y+11]=m}return Object.freeze({bodyCount:o,rigidParticleCount:s,freeParticleCount:c,particleCount:l,maxParticleRadius:p,materialTable:r,bodiesData:u,localPartData:d,worldPartData:f})}var Sp=`
struct HybridParams {
  body_count: u32,
  particle_count: u32,
  grid_x: u32,
  grid_y: u32,
  grid_z: u32,
  cell_count: u32,
  mat_count: u32,
  step_index: u32,

  dt: f32,
  contact_omega: f32,    // natural contact frequency sqrt(k / m_eff) -> CFL-stable across 20x density contrast!
  sph_h: f32,            // SPH smoothing kernel radius (~2.65 * r)
  sph_c_sound: f32,      // WCSPH speed of sound (~20 m/s)

  thermal_gain: f32,     // visual/interactive Fourier thermal conduction rate
  fracture_gain: f32,    // impact stress -> brittle fracture sensitivity
  drag_linear: f32,
  max_speed: f32,

  gravity: vec4<f32>,    // xyz = gravity m/s^2, w = enable_box_bounds (1 or 0)
  box_min: vec4<f32>,    // xyz = domain min corner, w = sph_visc_scale
  box_max: vec4<f32>,    // xyz = domain max corner, w = sph_tension_scale
  grid_origin_inv: vec4<f32>, // xyz = grid min corner, w = inv_cell_size
  sphere_pos_r: vec4<f32>,    // xyz = wrecking sphere world pos, w = sphere radius (<=0 disables)
  sphere_vel_t: vec4<f32>,    // xyz = wrecking sphere velocity, w = sphere temperature K
  env_thermo: vec4<f32>,      // x = floor temp K, y = ambient temp K, z = floor_heat_gain, w = general_rxn_gain
  bath_flags: vec4<f32>,      // x = bath_thermal_on (1/0), y = bath_chem_gain, z = bath_conv_nu, w = ceiling_temp_k
  em_shock_flags: vec4<f32>,  // x = shock_eos_gain, y = capillary_wetting_gain, z = em_coil_current_a, w = em_freq_hz
  em_coil_pos_r: vec4<f32>,   // xyz = induction coil center, w = coil radius (<=0 disables analytical coil)
  fourier_scale_pad: vec4<f32>, // x = explicit Fourier length-scale factor (1.0 for 1:1 full-scale machines; 1/L^2 ONLY for 10cm tabletop!), y = contact_solver_mode (0=Hertz-Mindlin, 1=PPF), zw = pad
};

struct MaterialRow {
  mech: vec4<f32>,      // x=rho_solid, y=rho_liquid, z=youngs_eff_norm, w=pugh_ratio
  thermo: vec4<f32>,    // x=melt_temp_k, y=boil_temp_k, z=cp_j_kg_k, w=thermal_cond_w_mk
  phase: vec4<f32>,     // x=latent_fus_j_kg, y=visc_liq_pa_s, z=surf_tension_n_m, w=fracture_stress_norm
  albedo: vec4<f32>,    // xyz=albedo_linear, w=metallic
  optics: vec4<f32>,    // xyz=f0_rgb, w=roughness
  surf: vec4<f32>,      // x=ior, y=transmission, z=restitution, w=friction_mu
  em_shock: vec4<f32>,  // x=sigma_s_m, y=chi_mag_eff, z=curie_temp_k, w=gruneisen_gamma
  plast_eos: vec4<f32>, // x=yield_stress_norm, y=hugoniot_s, z=c0_shock_ms, w=contact_angle_cos
};

struct HybridBody {
  pos_m: vec4<f32>,        // xyz = COM, w = mass_eff (<=0 inactive/static)
  quat: vec4<f32>,         // principal -> world
  lin_mom_drag: vec4<f32>, // xyz = world linear momentum P, w = linear_drag
  ang_mom_drag: vec4<f32>, // xyz = world angular momentum L, w = angular_drag
  inertia_r: vec4<f32>,    // xyz = principal moments I1,I2,I3, w = bounding radius
  info: vec4<f32>,         // x=mat_id, y=shape_id, z=p_off, w=p_cnt
  thermo_scale: vec4<f32>, // x=avg_temp_k, y=intact_frac, z=render_scale, w=init_mass
  mesh_q_off: vec4<f32>,   // principal -> mesh quat
};

struct LocalPart {
  lpos_r: vec4<f32>,  // xyz = principal-frame local pos, w = radius
  pmeta: vec4<f32>,   // x = body_id (-1 if free), y = mass_i, z = mat_id, w = rest_vol_i
};

struct WorldPart {
  pos_r: vec4<f32>,   // xyz = world pos, w = radius
  vel_b: vec4<f32>,   // xyz = world vel, w = body_id (-1 if free)
  thermo: vec4<f32>,  // x = temp_k, y = melt_frac [0..1], z = damage [0..1], w = regime (0=rigid,1=sph,2=fractured,3=vapor)
};

struct PartWrench {
  force_dt: vec4<f32>,   // xyz = total force (N), w = dT (K) thermal increment
  torque_str: vec4<f32>, // xyz = body contact torque (N*m), w = peak impact stress norm
  rxn_out: vec4<f32>,    // x = next_mat_id (-1 if unchanged), y = exothermic rxn_dT (K), z = impulse flag, w = reacted (0 or 1)
};

const PI_F: f32 = 3.14159265359;

fn quat_mul(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> {
  return vec4<f32>(
    a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz),
    a.w * b.w - dot(a.xyz, b.xyz)
  );
}

fn quat_rotate(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  let t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

fn quat_rotate_inv(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> {
  return quat_rotate(vec4<f32>(-q.xyz, q.w), v);
}

fn axis_quat(axis_idx: u32, theta: f32) -> vec4<f32> {
  let s = sin(0.5 * theta);
  let c = cos(0.5 * theta);
  if (axis_idx == 0u) { return vec4<f32>(s, 0.0, 0.0, c); }
  if (axis_idx == 1u) { return vec4<f32>(0.0, s, 0.0, c); }
  return vec4<f32>(0.0, 0.0, s, c);
}

fn world_omega_from_L(q: vec4<f32>, I_prin: vec3<f32>, L_world: vec3<f32>) -> vec3<f32> {
  let L_b = quat_rotate_inv(q, L_world);
  let w_b = L_b / max(I_prin, vec3<f32>(1e-6));
  return quat_rotate(q, w_b);
}

// Dullweber-Leimkuhler-McLachlan (1997) 5-stage symmetric symplectic principal-axis free rotation
fn dlm_free_rotate(q_in: vec4<f32>, I_prin: vec3<f32>, L_world: vec3<f32>, dt: f32) -> vec4<f32> {
  var q = normalize(q_in);
  var L_b = quat_rotate_inv(q, L_world);

  let r0a = axis_quat(0u, (L_b.x / max(1e-6, I_prin.x)) * (0.5 * dt));
  q = quat_mul(q, r0a); L_b = quat_rotate_inv(r0a, L_b);

  let r1a = axis_quat(1u, (L_b.y / max(1e-6, I_prin.y)) * (0.5 * dt));
  q = quat_mul(q, r1a); L_b = quat_rotate_inv(r1a, L_b);

  let r2 = axis_quat(2u, (L_b.z / max(1e-6, I_prin.z)) * dt);
  q = quat_mul(q, r2); L_b = quat_rotate_inv(r2, L_b);

  let r1b = axis_quat(1u, (L_b.y / max(1e-6, I_prin.y)) * (0.5 * dt));
  q = quat_mul(q, r1b); L_b = quat_rotate_inv(r1b, L_b);

  let r0b = axis_quat(0u, (L_b.x / max(1e-6, I_prin.x)) * (0.5 * dt));
  q = normalize(quat_mul(q, r0b));
  return q;
}
`,Cp=B({bufferName:`ss_dir`}),wp=`
${Sp}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(2) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(3) var<storage, read_write> world_parts: array<WorldPart>;
@group(0) @binding(4) var<storage, read_write> active_counters: array<atomic<u32>>;

@compute @workgroup_size(64)
fn clear_active_counters(@builtin(global_invocation_id) gid: vec3<u32>) {
  let c = gid.x;
  if (c < 5u) {
    // Clear per-substep regime counts [0..3] and step reaction count [4]; preserve [5] cumulative reaction count!
    atomicStore(&active_counters[c], 0u);
  }
}

@compute @workgroup_size(64)
fn scatter_world_parts(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.particle_count) { return; }

  let lp = local_parts[i];
  var wp = world_parts[i];
  let reg = u32(round(wp.thermo.w));

  if (reg == 0u && lp.pmeta.x >= 0.0) {
    let bi = u32(round(lp.pmeta.x));
    if (bi < params.body_count) {
      let b = bodies[bi];
      let m = b.pos_m.w;
      if (b.thermo_scale.y > 0.05) {
        let r_w = quat_rotate(b.quat, lp.lpos_r.xyz);
        let pos_w = b.pos_m.xyz + r_w;
        var vel_w = vec3<f32>(0.0);
        if (m > 0.0) {
          let v_cm = b.lin_mom_drag.xyz / m;
          let omega = world_omega_from_L(b.quat, b.inertia_r.xyz, b.ang_mom_drag.xyz);
          vel_w = v_cm + cross(omega, r_w);
        }
        wp.pos_r = vec4<f32>(pos_w, lp.lpos_r.w);
        wp.vel_b = vec4<f32>(vel_w, lp.pmeta.x);
        world_parts[i] = wp;
      } else {
        // Parent body dissolved -> ensure particle runs as free continuum/granular!
        wp.thermo.w = select(2.0, 1.0, wp.thermo.y >= 0.5);
        wp.vel_b.w = -1.0;
        world_parts[i] = wp;
      }
    }
  }

  let final_reg = u32(round(wp.thermo.w));
  if (final_reg == 0u) {
    atomicAdd(&active_counters[0], 1u);
  } else if (final_reg == 1u) {
    atomicAdd(&active_counters[1], 1u);
  } else if (final_reg == 2u) {
    atomicAdd(&active_counters[2], 1u);
  } else {
    atomicAdd(&active_counters[3], 1u);
  }
}
`,Tp=`
${Sp}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(3) var<storage, read> world_parts: array<WorldPart>;
@group(0) @binding(4) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(5) var<storage, read_write> sph_state: array<vec4<f32>>; // (rho, pressure, neighbor_cnt, boundary_psi)
@group(0) @binding(6) var<storage, read> active_counters: array<u32>;
${Cp}

@compute @workgroup_size(64)
fn sph_density_pressure(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.particle_count) { return; }

  // Scale-adaptive dormancy: 0 fluid pressure work when no liquid continuum particles exist!
  if (active_counters[1] == 0u) {
    sph_state[i] = vec4<f32>(0.0);
    return;
  }

  let wp_i = world_parts[i];
  let reg_i = u32(round(wp_i.thermo.w));
  if (reg_i == 3u) {
    sph_state[i] = vec4<f32>(0.0);
    return;
  }

  let lp_i = local_parts[i];
  let mat_i = materials[min(u32(round(lp_i.pmeta.z)), params.mat_count - 1u)];
  let h = params.sph_h;
  let h2 = h * h;
  let h9 = h2 * h2 * h2 * h2 * h;
  let poly6_c = 315.0 / (64.0 * PI_F * max(1e-9, h9));

  let pi = wp_i.pos_r.xyz;
  if (!ss_dir_is_valid()) {
    sph_state[i] = vec4<f32>(0.0);
    return;
  }
  let cc = ss_dir_pos_to_cell_clamped(pi);
  let dir_view = ss_dir_load_fast_view();

  var sigma = 0.0;
  var w_liq_vol = 0.0;
  var w_sol_vol = 0.0;
  var n_cnt = 0.0;

  for (var dz = -1; dz <= 1; dz = dz + 1) {
    for (var dy = -1; dy <= 1; dy = dy + 1) {
      for (var dx = -1; dx <= 1; dx = dx + 1) {
        let compact_cell = ss_dir_lookup_cell_fast(dir_view, cc + vec3<i32>(dx, dy, dz));
        if (compact_cell == SS_DIR_INVALID_CELL) { continue; }
        let rng = ss_dir_cell_member_range_fast(dir_view, compact_cell);
        for (var s = rng.x; s < rng.y; s = s + 1u) {
          let j = ss_dir_member_at_fast(dir_view, s);
          let wp_j = world_parts[j];
          let reg_j = u32(round(wp_j.thermo.w));
          if (reg_j == 3u) { continue; } // Vapor does not pressurize liquid hydrostatic density!
          let d = pi - wp_j.pos_r.xyz;
          let r2 = dot(d, d);
          if (r2 >= h2) { continue; }
          let diff = h2 - r2;
          let w = poly6_c * diff * diff * diff;
          let lp_j = local_parts[j];
          let vj_w = lp_j.pmeta.w * w;
          sigma = sigma + vj_w;
          if (reg_j == 1u) {
            w_liq_vol = w_liq_vol + vj_w;
          } else if (j != i) {
            w_sol_vol = w_sol_vol + vj_w;
          }
          n_cnt = n_cnt + 1.0;
        }
      }
    }
  }

  // For SOLID particles (reg == 0u rigid or 2u frozen/shattered): store exact local liquid submersion
  // fraction sub_frac in sph_state.y and total liquid kernel volume w_liq_vol in sph_state.z
  // so coupled forces distribute EXACT momentum-conserving Archimedes buoyancy across liquid neighbors!
  if (reg_i != 1u) {
    if (w_liq_vol <= 1e-7) {
      sph_state[i] = vec4<f32>(0.0);
      return;
    }
    // Exact SPH partition-of-unity submersion fraction:
    // In bulk fluid, self_w + w_liq_vol + w_sol_vol ~= 0.92..1.00. Subtracting self_w and neighboring
    // solid volume w_sol_vol yields exact available liquid kernel volume for BOTH multi-particle rigid
    // bodies (reg == 0u, high w_sol_vol) and isolated free grains (reg == 2u, low w_sol_vol), preventing
    // half-exposed free-surface grains from receiving 100% full-submersion Archimedes buoyancy!
    let self_w = lp_i.pmeta.w * poly6_c * h2 * h2 * h2;
    let w_avail = max(0.08, (0.92 - self_w) - w_sol_vol);
    let sub_frac = clamp(w_liq_vol / w_avail, 0.0, 1.0);
    sph_state[i] = vec4<f32>(0.0, sub_frac, w_liq_vol, n_cnt);
    return;
  }

  // Analytical boundary volume displacement from the moving Actuator / Wrecking Sphere -> smooth bow wave & wake!
  let sp_r = params.sphere_pos_r.w;
  if (sp_r > 0.0) {
    let d_surf = length(pi - params.sphere_pos_r.xyz) - sp_r;
    if (d_surf < h) {
      let q_s = clamp(1.0 - max(0.0, d_surf) / max(1e-4, h), 0.0, 1.0);
      sigma = sigma + 0.50 * q_s * q_s * q_s;
    }
  }

  let rho0 = max(100.0, mat_i.mech.y);
  let rho_raw = rho0 * sigma;
  let ratio = clamp(sigma, 0.5, 2.2);
  // Calm, CFL-stable Weakly-Compressible Tait EOS (gamma = 3, strictly non-negative -> zero tensile clumping!)
  let c_s = params.sph_c_sound * sqrt(clamp(mat_i.mech.z, 0.45, 1.45));
  let B = (rho0 * c_s * c_s) / 3.0;
  let pressure = max(0.0, B * (ratio * ratio * ratio - 1.0));
  sph_state[i] = vec4<f32>(rho_raw, pressure, n_cnt, rho0);
}
`,Ep=`

${Sp}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(3) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(4) var<storage, read> world_parts: array<WorldPart>;
@group(0) @binding(5) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(6) var<storage, read> sph_state: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> part_wrench: array<PartWrench>;
${Cp}

${L}

fn zeta_from_restitution(e: f32) -> f32 {
  let ec = clamp(e, 0.08, 0.95);
  let ln_e = log(ec);
  return clamp(-ln_e / sqrt(PI_F * PI_F + ln_e * ln_e), 0.05, 0.95);
}

@compute @workgroup_size(64)
fn solve_coupled_forces(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.particle_count) { return; }

  let wp_i = world_parts[i];
  let lp_i = local_parts[i];
  let pi = wp_i.pos_r.xyz;
  let ri = wp_i.pos_r.w;
  let vi = wp_i.vel_b.xyz;
  let bi_f = wp_i.vel_b.w;
  let reg_i = u32(round(wp_i.thermo.w));
  let Ti = wp_i.thermo.x;
  let mi = max(1e-4, lp_i.pmeta.y);
  let Vi = max(1e-6, lp_i.pmeta.w);
  let mat_i = materials[min(u32(round(lp_i.pmeta.z)), params.mat_count - 1u)];

  let is_rigid_i = (reg_i == 0u && bi_f >= 0.0);
  let is_rigid_outer = (reg_i == 0u);
  let ppf_active = (params.fourier_scale_pad.y > 0.5);
  var lever_i = vec3<f32>(0.0);
  var omega_i = vec3<f32>(0.0);
  if (is_rigid_i) {
    let b_i = bodies[u32(round(bi_f))];
    lever_i = pi - b_i.pos_m.xyz;
    if (b_i.pos_m.w > 0.0) {
      omega_i = world_omega_from_L(b_i.quat, b_i.inertia_r.xyz, b_i.ang_mom_drag.xyz);
    }
  }

  let h = params.sph_h;
  let h2 = h * h;
  let h6 = h2 * h2 * h2;
  let h9 = h6 * h2 * h;
  let poly6_c = 315.0 / (64.0 * PI_F * max(1e-9, h9));
  let spiky_grad_c = -45.0 / (PI_F * max(1e-9, h6));
  let visc_lap_c = 45.0 / (PI_F * max(1e-9, h6));
  let sph_i = sph_state[i];
  let p_i = sph_i.y;

  var f_sum = vec3<f32>(0.0);
  var t_sum = vec3<f32>(0.0);
  var heat_power_w = 0.0; // External reservoir / dissipative Watts (J/s)
  var pair_dQ_j = 0.0;    // Exact pairwise-conserving Joules (dQ_ij === -dQ_ji!)
  var peak_stress = 0.0;
  let heat_cap_j_k = max(0.05, mi * mat_i.thermo.z);
  let fourier_sc = max(0.01, params.fourier_scale_pad.x);
  let th_dt_scale = params.dt * params.thermal_gain * fourier_sc;

  let omega_n = params.contact_omega;
  let k_cond_i = mat_i.thermo.w;
  let is_bath_i = (lp_i.pmeta.x < -1.5);
  let bath_thermo_on = (params.bath_flags.x > 0.5);
  let bath_nu = max(1.0, params.bath_flags.z);
  let thermo_active_i = (!is_bath_i) || bath_thermo_on;

  let dir_ok = ss_dir_is_valid();
  let cc = select(vec3<i32>(0), ss_dir_pos_to_cell_clamped(pi), dir_ok);
  let dir_view = ss_dir_load_fast_view();
  for (var dz = -1; dz <= 1 && dir_ok; dz = dz + 1) {
    for (var dy = -1; dy <= 1; dy = dy + 1) {
      for (var dx = -1; dx <= 1; dx = dx + 1) {
        let compact_cell = ss_dir_lookup_cell_fast(dir_view, cc + vec3<i32>(dx, dy, dz));
        if (compact_cell == SS_DIR_INVALID_CELL) { continue; }
        let rng = ss_dir_cell_member_range_fast(dir_view, compact_cell);

        for (var s = rng.x; s < rng.y; s = s + 1u) {
          let j = ss_dir_member_at_fast(dir_view, s);
          if (j == i) { continue; }

          let wp_j = world_parts[j];
          let bj_f = wp_j.vel_b.w;
          let reg_j = u32(round(wp_j.thermo.w));
          // Skip rigid intra-body pairs except internal Fourier thermal diffusion!
          let same_rigid_body = (is_rigid_i && reg_j == 0u && bi_f == bj_f);

          let dp = pi - wp_j.pos_r.xyz;
          let dist2 = dot(dp, dp);
          let rj = wp_j.pos_r.w;
          let r_sum = ri + rj;
          if (dist2 >= h2 || dist2 < 1e-10) { continue; }
          let dist = sqrt(dist2);
          let n = dp / dist;

          let lp_j = local_parts[j];
          let mat_j = materials[min(u32(round(lp_j.pmeta.z)), params.mat_count - 1u)];
          let Tj = wp_j.thermo.x;
          let is_bath_j = (lp_j.pmeta.x < -1.5);
          let thermo_pair_ok = thermo_active_i && ((!is_bath_j) || bath_thermo_on);

          // 1. Pairwise Energy-Conserving Semi-Implicit Fourier + Convective Nusselt + Stefan-Boltzmann Exchange
          //    Uses exact harmonic heat capacity C_harm = C_i*C_j/(C_i+C_j) and exponential relaxation
          //    dQ_ij = (Tj - Ti) * C_harm * min(0.08, 1 - exp(-G_pair * dt * gain * fourier / C_harm)):
          //    strictly symmetric (dQ_ij == -dQ_ji bit-for-bit!), unconditionally stable (zero Euler blowup!),
          //    and exact small-dt Fourier + Stefan-Boltzmann limit!
          if (thermo_pair_ok) {
            let r_pair = 0.5 * (ri + rj);
            let area_eff = PI_F * r_pair * r_pair;
            var G_pair = 0.0;
            if (dist < r_sum * 1.42) {
              let k_eff = (2.0 * k_cond_i * mat_j.thermo.w) / max(0.05, k_cond_i + mat_j.thermo.w);
              let ratio_d = dist / max(1e-4, r_sum);
              let rigid_ppf_pair = ppf_active && reg_i == 0u && reg_j == 0u;
              let contact_w = select(
                clamp(1.38 - ratio_d, 0.0, 1.0),
                clamp((1.42 - ratio_d) * 1.65, 0.0, 1.0),
                rigid_ppf_pair
              );
              let v_rel_th = length(vi - wp_j.vel_b.xyz);
              // Wall-to-bath interface carries full nucleate-boiling Nusselt (bath_nu), while bulk
              // bath-to-bath liquid uses bounded natural convection (min(bath_nu, 8.0)) so boiling
              // boundary layers aren't unphysically shorted into bulk water (100% symmetric in i <-> j!)
              let bath_pair_nu = select(min(bath_nu, 8.0), bath_nu, is_bath_i != is_bath_j);
              let conv_mult = select(1.0, bath_pair_nu * (1.0 + clamp(v_rel_th * 0.25, 0.0, 1.2)), is_bath_i || is_bath_j);
              G_pair = G_pair + k_eff * area_eff / max(0.04, dist) * contact_w * conv_mult;
            }
            // Exact symmetric Stefan-Boltzmann radiative conductance:
            //   sigma * (Tj^4 - Ti^4) == (56.70374 * (ti_k + tj_k) * (ti_k^2 + tj_k^2)) * (Tj - Ti)
            let ti_k = min(Ti, 2800.0) * 1e-3;
            let tj_k = min(Tj, 2800.0) * 1e-3;
            let rad_w = clamp(1.0 - dist / max(1e-4, h), 0.0, 1.0);
            let eps_rad = select(0.55, 0.24, reg_i == 3u || reg_j == 3u);
            G_pair = G_pair + eps_rad * 56.70374 * area_eff * (ti_k + tj_k) * (ti_k * ti_k + tj_k * tj_k) * rad_w * rad_w;

            let C_j = max(0.05, max(1e-4, lp_j.pmeta.y) * mat_j.thermo.z);
            let C_harm = (heat_cap_j_k * C_j) / max(1e-6, heat_cap_j_k + C_j);
            let alpha_pair = (G_pair * th_dt_scale) / max(1e-6, C_harm);
            let relax_pair = min(0.10, 1.0 - exp(-alpha_pair));
            pair_dQ_j = pair_dQ_j + (Tj - Ti) * C_harm * relax_pair;
          }

          if (same_rigid_body) { continue; }

          // 1b. Impermeable static solid wall reflection for gas/vapor (reg == 3u) so gases flow around
          //     and transfer heat along static metal baffles/tubes instead of ghosting through solid walls!
          if (reg_i == 3u && reg_j == 0u && bj_f >= 0.0 && dist < r_sum * 0.98) {
            let b_wall = bodies[u32(round(bj_f))];
            if (!(b_wall.pos_m.w > 0.0)) {
              let ov_g = min(r_sum * 0.98 - dist, 0.55 * r_sum);
              let vn_g = dot(vi, n);
              let k_g = mi * omega_n * omega_n * 0.55;
              let c_g = 1.15 * sqrt(max(1e-6, k_g * mi));
              let fn_g = max(0.0, k_g * ov_g + select(0.0, -c_g * vn_g, vn_g < 0.0));
              f_sum = f_sum + fn_g * n;
            }
            continue;
          }

          let mj = max(1e-4, lp_j.pmeta.y);
          let Vj = max(1e-6, lp_j.pmeta.w);
          let is_fluid_i = (reg_i == 1u);
          let is_fluid_j = (reg_j == 1u);
          let is_solid_i = (reg_i == 0u || reg_i == 2u);
          let is_solid_j = (reg_j == 0u || reg_j == 2u);

          // 2. LOCALIZED MULTIPHASE SPH FLUID <-> FLUID (Symmetric Hu-Adams Volume Form -> exact Newton's 3rd Law across all densities!)
          if (is_fluid_i && is_fluid_j) {
            let sph_j = sph_state[j];
            let p_j = sph_j.y;
            let q = h - dist;
            let grad_w_mag = spiky_grad_c * q * q; // negative
            let f_press = -Vi * Vj * (p_i + p_j) * grad_w_mag * n;

            // Physical dynamic viscosity Laplacian + Andrade sub-melting thickening when cooling near T_m!
            let cool_factor = clamp((mat_i.thermo.x - Ti) / 35.0, 0.0, 1.0);
            let mu_eff = (0.5 * (mat_i.phase.y + mat_j.phase.y) * 20.0 + 0.09 + 0.90 * cool_factor) * params.box_min.w;
            let lap_w = visc_lap_c * q;
            let f_visc = Vi * Vj * mu_eff * (wp_j.vel_b.xyz - vi) * lap_w;

            // Akinci (2013) surface tension cohesion scaled by real Gate 1-2 gamma_surf (N/m) with exact
            // Newton's 3rd Law mass symmetry min(mi, mj) and zero-pow Metal-safe polynomial evaluation!
            let gamma_pair = 0.5 * (mat_i.phase.z + mat_j.phase.z) * params.box_max.w;
            let u = clamp(dist / max(1e-4, h), 0.0, 1.0);
            let om = max(0.0, 1.0 - u);
            let u3 = u * u * u;
            let om3 = om * om * om;
            let coh_k = select(
              2.0 * om3 * u3 - (1.0 / 64.0),
              om3 * u3,
              u > 0.5
            );
            let m_pair_ff = min(mi, mj);
            let f_coh = -gamma_pair * m_pair_ff * 10.0 * clamp(coh_k, -0.012, 0.045) * n;

            // Mild core separation preventing complete overlap under heavy compression (symmetric m_pair_ff!)
            var f_core = vec3<f32>(0.0);
            if (dist < r_sum * 0.72) {
              let ov = r_sum * 0.72 - dist;
              f_core = n * (m_pair_ff * omega_n * omega_n * 0.35 * ov);
            }
            f_sum = f_sum + f_press + f_visc + f_coh + f_core;
            continue;
          }

          // 3. TWO-WAY FLUID <-> SOLID COUPLING (Exact Momentum-Conserving Archimedes Buoyancy + Critically-Damped Volume Displacement!)
          //    - Exact Newton's 3rd Law pair exchange: F_ij == -F_ji for EVERY solid/fluid pair!
          //    - Zero floor suction cup, zero free-surface half-buoyancy, exact 1.000x rho_fluid * V_solid * (-g)
          //      for ALL materials & phases (Li 534, K 862, rigid & newly frozen H2O Ice 917, Na 968 float;
          //      Ca 1550, Al 2700, Fe 7874, Au 19300, and frozen Sn 7265 in molten Sn 6990 sink cleanly)!
          if (is_fluid_i && is_solid_j) {
            let sph_j = sph_state[j];
            let sub_j = sph_j.y;
            let w_liq_j = sph_j.z;
            let q = h - dist;
            let diff_p6 = h2 - dist2;
            let w_ij = poly6_c * diff_p6 * diff_p6 * diff_p6;
            // Equal-and-opposite Archimedes reaction pulling displaced fluid DOWN underneath buoyant solids!
            var f_arch_react = vec3<f32>(0.0);
            if (sub_j > 0.0 && w_liq_j > 1e-7) {
              let share_ij = clamp((Vi * w_ij) / w_liq_j, 0.0, 1.0);
              f_arch_react = params.gravity.xyz * (sub_j * mat_i.mech.y * Vj * share_ij);
            }
            let mu_sf = (mat_i.phase.y * 20.0 + 0.08) * params.box_min.w;
            // Hydrophobic Cassie-Baxter / Navier slip vs hydrophilic wetting pinning when capillary regime is active:
            // bit-exact Newton's 3rd Law mirror between fluid-solid and solid-fluid pairs!
            let slip_sf = select(1.0, clamp(0.5 * (1.0 + mat_j.plast_eos.w), 0.08, 1.0), params.em_shock_flags.y > 0.001);
            let f_v = Vi * Vj * mu_sf * slip_sf * (wp_j.vel_b.xyz - vi) * (visc_lap_c * q);
            // Exact Newton's-3rd-law Akinci (2013) Young-Dupre solid-fluid wetting adhesion:
            // self-melt crystal wetting (same_mat -> 1.0) & Gate 1-2 contact_angle_cos prevent high-gamma
            // liquid metals (Sn 0.49, Cu 1.3, Fe 1.8 N/m) from unphysically expelling their own denser solid phase!
            let same_mat_sf = (min(u32(round(lp_i.pmeta.z)), params.mat_count - 1u) == min(u32(round(lp_j.pmeta.z)), params.mat_count - 1u));
            let wet_w = select(clamp(0.5 * (1.0 + mat_j.plast_eos.w), 0.0, 1.0), 1.0, same_mat_sf);
            let u_sf = dist / max(1e-4, h);
            let om_sf = max(0.0, 1.0 - u_sf);
            let u3_sf = u_sf * u_sf * u_sf;
            let om3_sf = om_sf * om_sf * om_sf;
            let coh_k_sf = select(2.0 * om3_sf * u3_sf - (1.0 / 64.0), om3_sf * u3_sf, u_sf > 0.5);
            let f_coh_sf = -(mat_i.phase.z * params.box_max.w) * wet_w * min(mi, mj) * 10.0 * clamp(coh_k_sf, -0.012, 0.045) * n;
            var f_rep = vec3<f32>(0.0);
            // Smooth fluid-scale volume exclusion (1.02 for rigid bodies; 0.72 matching fluid-fluid f_core with low hydrodynamic slip damping
            // for free frozen/shattered grains so small-Δρ/ρ buoyant H2O ice floats & dense frozen Sn sinks strictly by Archimedes buoyancy!)
            let is_free_sol_j = reg_j == 2u;
            let r_excl = r_sum * select(1.02, 0.72, is_free_sol_j);
            if (dist < r_excl) {
              let ov = min(r_excl - dist, 0.65 * r_sum);
              let m_eff_sf = (mi * mj) / max(1e-5, mi + mj);
              let k_sf = m_eff_sf * omega_n * omega_n * select(0.75, 0.15, is_free_sol_j);
              let c_sf = select(0.95, 0.24, is_free_sol_j) * sqrt(max(1e-6, k_sf * m_eff_sf));
              let v_rel = vi - wp_j.vel_b.xyz;
              let vn = dot(v_rel, n);
              let f_n = max(0.0, k_sf * ov - c_sf * vn);
              let f_d = -(v_rel - vn * n) * (m_eff_sf * select(0.65 * slip_sf, 0.0, is_free_sol_j));
              f_rep = f_n * n + f_d;
            }
            f_sum = f_sum + f_arch_react + f_v + f_coh_sf + f_rep;
            continue;
          }
          if (is_solid_i && is_fluid_j) {
            let sub_i = sph_i.y;
            let w_liq_i = sph_i.z;
            let q = h - dist;
            let diff_p6 = h2 - dist2;
            let w_ij = poly6_c * diff_p6 * diff_p6 * diff_p6;
            // Exact Archimedes upward buoyancy F = -sub_i * rho_fluid * V_solid * g distributed over liquid neighbors!
            var f_arch = vec3<f32>(0.0);
            if (sub_i > 0.0 && w_liq_i > 1e-7) {
              let share_ij = clamp((Vj * w_ij) / w_liq_i, 0.0, 1.0);
              f_arch = -params.gravity.xyz * (sub_i * mat_j.mech.y * Vi * share_ij);
            }
            let mu_sf = (mat_j.phase.y * 20.0 + 0.08) * params.box_min.w;
            let slip_sf = select(1.0, clamp(0.5 * (1.0 + mat_i.plast_eos.w), 0.08, 1.0), params.em_shock_flags.y > 0.001);
            let f_v = Vi * Vj * mu_sf * slip_sf * (wp_j.vel_b.xyz - vi) * (visc_lap_c * q);
            // Exact Newton's-3rd-law Akinci (2013) Young-Dupre solid-fluid wetting adhesion (bit-exact -f_coh_sf of fluid-solid pair!)
            let same_mat_sf = (min(u32(round(lp_i.pmeta.z)), params.mat_count - 1u) == min(u32(round(lp_j.pmeta.z)), params.mat_count - 1u));
            let wet_w = select(clamp(0.5 * (1.0 + mat_i.plast_eos.w), 0.0, 1.0), 1.0, same_mat_sf);
            let u_sf = dist / max(1e-4, h);
            let om_sf = max(0.0, 1.0 - u_sf);
            let u3_sf = u_sf * u_sf * u_sf;
            let om3_sf = om_sf * om_sf * om_sf;
            let coh_k_sf = select(2.0 * om3_sf * u3_sf - (1.0 / 64.0), om3_sf * u3_sf, u_sf > 0.5);
            let f_coh_sf = -(mat_j.phase.z * params.box_max.w) * wet_w * min(mi, mj) * 10.0 * clamp(coh_k_sf, -0.012, 0.045) * n;
            var f_rep = vec3<f32>(0.0);
            let is_free_sol_i = reg_i == 2u;
            let r_excl = r_sum * select(1.02, 0.72, is_free_sol_i);
            if (dist < r_excl) {
              let ov = min(r_excl - dist, 0.65 * r_sum);
              let m_eff_sf = (mi * mj) / max(1e-5, mi + mj);
              let k_sf = m_eff_sf * omega_n * omega_n * select(0.75, 0.15, is_free_sol_i);
              let c_sf = select(0.95, 0.24, is_free_sol_i) * sqrt(max(1e-6, k_sf * m_eff_sf));
              let v_rel = vi - wp_j.vel_b.xyz;
              let vn = dot(v_rel, n);
              let f_n = max(0.0, k_sf * ov - c_sf * vn);
              let f_d = -(v_rel - vn * n) * (m_eff_sf * select(0.65 * slip_sf, 0.0, is_free_sol_i));
              f_rep = f_n * n + f_d;
            }
            let f_fluid = f_arch + f_v + f_coh_sf + f_rep;
            f_sum = f_sum + f_fluid;
            if (is_rigid_i) {
              t_sum = t_sum + cross(lever_i - ri * n, f_fluid);
            }
            continue;
          }

          // 4. SOLID <-> SOLID REDUCED-MASS HERTZ-MINDLIN + COULOMB FRICTION + VON MISES PLASTICITY + MIE-GRUNEISEN SHOCK
          //    When PeerCompute PPF is active, rigid-rigid contacts (reg 0u <-> 0u) run in PPF's exact analytic SE(3)
          //    solver; free continuum/granular solid pairs (reg 2u <-> 2u and two-way reg 0u <-> 2u) remain force-coupled
          //    in the SPH pass for exact Newton's-3rd-law momentum conservation & rigid support over grain beds!
          let pair_handled_by_ppf = ppf_active && (reg_i == 0u && reg_j == 0u);
          if (!pair_handled_by_ppf && dist < r_sum && reg_i != 3u && reg_j != 3u) {
            let overlap = min(r_sum - dist, 0.55 * r_sum);
            var is_static_j = false;
            var omega_j = vec3<f32>(0.0);
            if (reg_j == 0u && bj_f >= 0.0) {
              let b_j = bodies[u32(round(bj_f))];
              if (b_j.pos_m.w > 0.0) {
                omega_j = world_omega_from_L(b_j.quat, b_j.inertia_r.xyz, b_j.ang_mom_drag.xyz);
              } else {
                is_static_j = true;
              }
            }
            let m_eff = select((mi * mj) / max(1e-5, mi + mj), mi, is_static_j);
            // Pairwise effective Young's modulus scale from Gate 1-2 bank
            let e_pair = (2.0 * mat_i.mech.z * mat_j.mech.z) / max(0.1, mat_i.mech.z + mat_j.mech.z);
            let k_pair = m_eff * omega_n * omega_n * e_pair;
            let e_rest = 0.5 * (mat_i.surf.z + mat_j.surf.z);
            let zeta = zeta_from_restitution(e_rest);
            let c_pair = 2.0 * zeta * sqrt(max(1e-6, k_pair * m_eff));
            let mu_pair = 0.5 * (mat_i.surf.w + mat_j.surf.w);

            let r_arm_i = ri - 0.5 * overlap;
            let r_arm_j = rj - 0.5 * overlap;
            let vc_i = vi + cross(omega_i, -r_arm_i * n);
            let vc_j = wp_j.vel_b.xyz + cross(omega_j, r_arm_j * n);
            let v_rel = vc_i - vc_j;
            let vn = dot(v_rel, n);

            // Normalized impact stress sigma ~ (impact_speed * sqrt(rho_j / rho_i) + strain * E_pair)
            let strain = overlap / max(1e-4, r_sum);
            let impact_v = max(0.0, -vn);
            let mass_imp = sqrt(clamp(mat_j.mech.x / max(100.0, mat_i.mech.x), 0.15, 12.0));
            let stress_ij = (impact_v * 0.16 * mass_imp + strain * 1.4 * e_pair) * params.fracture_gain;
            peak_stress = max(peak_stress, stress_ij);

            // Von Mises ductile plastic yield (for Pugh K/G >= 1.75 metals) -> inelastic indentation + Taylor-Quinney heating!
            let is_ductile_i = (mat_i.mech.w >= 1.75);
            let yield_norm_i = max(0.15, mat_i.plast_eos.x);
            let yield_excess = select(0.0, max(0.0, stress_ij - yield_norm_i), is_ductile_i);
            let plast_soften = 1.0 / (1.0 + yield_excess * 0.45);
            if (thermo_active_i && yield_excess > 0.01 && impact_v > 0.25) {
              // Taylor-Quinney beta = 0.90 of plastic work converts irreversibly into thermal heat!
              heat_power_w = heat_power_w + 0.90 * yield_excess * impact_v * mi * 28.0;
            }

            // Nonlinear Hertzian softening + optional Mie-Gruneisen Rankine-Hugoniot shock stiffening & shock heating!
            var f_spring = k_pair * overlap * (0.65 + 0.70 * sqrt(strain)) * plast_soften;
            if (params.em_shock_flags.x > 0.001 && (impact_v > 8.5 || strain > 0.14)) {
              let shock_g = params.em_shock_flags.x;
              let rho0_i = max(100.0, mat_i.mech.x);
              let c0_i = max(400.0, mat_i.plast_eos.z);
              let s_hug = max(0.8, mat_i.plast_eos.y);
              let gamma_mg = max(0.3, mat_i.em_shock.w);
              // Map contact volumetric compression & shock Mach number into Rankine-Hugoniot Hugoniot compression eta
              let eta_shock = clamp(strain * 0.42 + impact_v * 0.0045, 0.0, 0.38);
              let p_mg = eval_mie_gruneisen_shock_pressure(eta_shock, rho0_i, c0_i, s_hug, gamma_mg, 0.0, 0.0).x;
              let p_ref = rho0_i * c0_i * c0_i;
              let shock_boost = clamp((p_mg / max(1e5, p_ref)) * 3.2 * shock_g, 0.0, 2.8);
              f_spring = f_spring * (1.0 + shock_boost);
              if (thermo_active_i && impact_v > 8.5) {
                // Rankine-Hugoniot shock specific internal energy dE = 0.5 * P_H * eta / rho0 -> shock heating!
                let shock_w = (0.5 * p_mg * eta_shock / rho0_i) * mi * 0.025 * shock_g;
                heat_power_w = heat_power_w + clamp(shock_w, 0.0, 2.5e5);
              }
            }
            let f_damp = select(0.0, -c_pair * vn, vn < 0.0);
            let f_n = max(0.0, f_spring + f_damp);

            let vt = v_rel - vn * n;
            let vtm = length(vt);
            var f_t = vec3<f32>(0.0);
            if (vtm > 1e-5) {
              let f_t_mag = min(mu_pair * f_n, c_pair * 1.6 * vtm);
              f_t = -(vt / vtm) * f_t_mag;
            }
            let f_c = f_n * n + f_t;
            f_sum = f_sum + f_c;
            if (is_rigid_i) {
              t_sum = t_sum + cross(lever_i - r_arm_i * n, f_c);
            }
          }
        }
      }
    }
  }

  // 5. INTERACTIVE THERMAL / KINETIC WRECKING SPHERE COLLISION + FOURIER HEATING
  let sp_r = params.sphere_pos_r.w;
  if (sp_r > 0.0) {
    let dp_s = pi - params.sphere_pos_r.xyz;
    let d_s = length(dp_s);
    let touch_r = sp_r + ri;
    if (d_s > 1e-5 && d_s < touch_r + ri * 0.85) {
      let n_s = dp_s / d_s;
      let T_sphere = params.sphere_vel_t.w;
      // Direct thermal conduction + convective boundary-layer heating from the sphere
      if (thermo_active_i) {
        let prox = clamp(1.0 - max(0.0, d_s - touch_r) / max(0.05, ri * 0.85), 0.0, 1.0);
        let k_sp = max(25.0, k_cond_i);
        let sp_conv = select(1.0, bath_nu * 0.65, is_bath_i);
        heat_power_w = heat_power_w + k_sp * (PI_F * ri * ri) * (T_sphere - Ti) / max(0.06, ri) * prox * 2.4 * sp_conv;
      }

      let touch_eff = select(touch_r, sp_r + ri * 1.06, reg_i == 1u);
      if (d_s < touch_eff && (!ppf_active || !is_rigid_outer)) {
        let ov = min(touch_eff - d_s, 0.72 * ri);
        let v_rel = (vi + cross(omega_i, -ri * n_s)) - params.sphere_vel_t.xyz;
        let vn = dot(v_rel, n_s);
        let k_w = select(
          mi * omega_n * omega_n * clamp(mat_i.mech.z, 0.5, 2.2) * 1.25,
          mi * omega_n * omega_n * 1.15,
          reg_i == 1u
        );
        let c_w = select(
          2.0 * zeta_from_restitution(mat_i.surf.z) * sqrt(max(1e-6, k_w * mi)),
          2.0 * sqrt(max(1e-6, k_w * mi)),
          reg_i == 1u
        );
        let f_n = select(
          max(0.0, k_w * ov + select(0.0, -c_w * vn, vn < 0.0)),
          max(0.0, k_w * ov - c_w * vn),
          reg_i == 1u
        );
        let vt = v_rel - vn * n_s;
        let vtm = length(vt);
        let f_t = select(
          select(vec3<f32>(0.0), -(vt / max(1e-5, vtm)) * min(mat_i.surf.w * f_n, c_w * 1.4 * vtm), vtm > 1e-5),
          -vt * (mi * 4.2),
          reg_i == 1u
        );
        let f_sp = f_n * n_s + f_t;
        f_sum = f_sum + f_sp;
        if (is_rigid_i) {
          t_sum = t_sum + cross(lever_i - ri * n_s, f_sp);
        }
        let impact_v = max(0.0, -vn);
        peak_stress = max(peak_stress, (impact_v * 0.22 + (ov / max(1e-4, ri)) * 0.8) * params.fracture_gain);
      }
    }
  }

  // 6. CONTAINMENT BOX WALLS + HEATED/COOLED LABORATORY FLOOR PLATE
  if (params.gravity.w > 0.5) {
    let bmin = params.box_min.xyz;
    let bmax = params.box_max.xyz;
    let k_wall = mi * omega_n * omega_n * clamp(mat_i.mech.z, 0.5, 2.0);
    let c_wall = 2.0 * zeta_from_restitution(mat_i.surf.z) * sqrt(max(1e-6, k_wall * mi));
    let mu_wall = mat_i.surf.w;

    // Floor thermal conduction when particle rests within 1.8*r of floor y = bmin.y,
    // plus convective / radiative heat exchange with heated/cryogenic laboratory plate,
    // AND cold condenser ceiling plate at y = bmax.y so rising steam condenses and rains back down!
    if (thermo_active_i) {
      let floor_gap = max(0.0, pi.y - (bmin.y + ri));
      let T_floor = params.env_thermo.x;
      let fl_conv = select(1.0, bath_nu * 0.55, is_bath_i);
      if (floor_gap < ri * 1.8) {
        let f_prox = clamp(1.0 - floor_gap / max(0.04, ri * 1.8), 0.0, 1.0);
        let k_fl = max(18.0, k_cond_i);
        heat_power_w = heat_power_w + k_fl * (PI_F * ri * ri) * (T_floor - Ti) / max(0.05, ri) * f_prox * params.env_thermo.z * fl_conv;
      }
      if (floor_gap < 3.5) {
        let rad_view = 1.0 / (1.0 + floor_gap * floor_gap * 0.65);
        heat_power_w = heat_power_w + 22.0 * (PI_F * ri * ri) * (T_floor - Ti) * rad_view * select(1.0, 2.2, is_bath_i) * min(1.0, params.env_thermo.z);
      }

      // Cold condenser ceiling plate at y = bmax.y (Nusselt film condensation for rising vapor reg == 3u!)
      let T_ceil = params.bath_flags.w;
      let ceil_gap = max(0.0, (bmax.y - ri) - pi.y);
      if (ceil_gap < ri * 3.0) {
        let c_prox = clamp(1.0 - ceil_gap / max(0.05, ri * 3.0), 0.0, 1.0);
        let k_cl = max(24.0, k_cond_i);
        let cl_conv = select(1.0, max(5.5, bath_nu) * 2.4, reg_i == 3u);
        heat_power_w = heat_power_w + k_cl * (PI_F * ri * ri) * (T_ceil - Ti) / max(0.05, ri) * c_prox * params.env_thermo.z * cl_conv;
      }
      if (ceil_gap < 4.0) {
        let ceil_view = 1.0 / (1.0 + ceil_gap * ceil_gap * 0.45);
        // Cold condenser ceiling (T_ceil < Ti) condenses rising vapor ONLY when plate thermal coupling (floorHeatGain) is active!
        // Insulated adiabatic chambers (floorHeatGain == 0.0, e.g., steam boiler jacket) have zero spurious ceiling heat sink!
        let ceil_gain = select(0.0, select(min(1.0, params.env_thermo.z), 1.0, T_ceil <= Ti), params.env_thermo.z > 0.001);
        heat_power_w = heat_power_w + 42.0 * (PI_F * ri * ri) * (T_ceil - Ti) * ceil_view * select(1.0, 3.6, reg_i == 3u) * ceil_gain;
      }
    }

    if (!ppf_active || !is_rigid_outer) {
      for (var ax = 0u; ax < 3u; ax = ax + 1u) {
        let c = pi[ax];
        if (c - ri < bmin[ax]) {
          let ov = min((bmin[ax] + ri) - c, ri);
          var n = vec3<f32>(0.0); n[ax] = 1.0;
          let vc = vi + cross(omega_i, -ri * n);
          let vn = dot(vc, n);
          let fn_w = max(0.0, k_wall * ov + select(0.0, -c_wall * vn, vn < 0.0));
          let vt = vc - vn * n;
          let vtm = length(vt);
          let ft = select(vec3<f32>(0.0), -(vt / max(1e-5, vtm)) * min(mu_wall * fn_w, c_wall * 1.4 * vtm), vtm > 1e-5);
          let fw = fn_w * n + ft;
          f_sum = f_sum + fw;
          if (is_rigid_i) {
            t_sum = t_sum + cross(lever_i - ri * n, fw);
          }
          if (ax == 1u) {
            peak_stress = max(peak_stress, max(0.0, -vn) * 0.14 * params.fracture_gain);
          }
        } else if (c + ri > bmax[ax]) {
          let ov = min((c + ri) - bmax[ax], ri);
          var n = vec3<f32>(0.0); n[ax] = -1.0;
          let vc = vi + cross(omega_i, -ri * n);
          let vn = dot(vc, n);
          let fn_w = max(0.0, k_wall * ov + select(0.0, -c_wall * vn, vn < 0.0));
          let vt = vc - vn * n;
          let vtm = length(vt);
          let ft = select(vec3<f32>(0.0), -(vt / max(1e-5, vtm)) * min(mu_wall * fn_w, c_wall * 1.4 * vtm), vtm > 1e-5);
          let fw = fn_w * n + ft;
          f_sum = f_sum + fw;
          if (is_rigid_i) {
            t_sum = t_sum + cross(lever_i - ri * n, fw);
          }
        }
      }
    }
  }

  // 7. ELECTROMAGNETIC INDUCTION FORGE & LORENTZ MAGNETIC LEVITATION (Gate 1-2 sigma, chi, Curie T_C!)
  //    Dormant (0 cost) when params.em_shock_flags.z <= 0 or coil radius <= 0.
  //    High-conductivity metals (Cu, Al, Au, Fe) experience eddy-current Joule heating (P ~ sigma * (w * B)^2 * V)
  //    and repulsive AC Lorentz eddy levitation + ferromagnetic Kelvin dipole pull below Curie temp T_C;
  //    insulating dielectrics (SiO2 glass, NaCl, H2O) have sigma ~ 0 and stay completely cold!
  let coil_I = params.em_shock_flags.z;
  let coil_r = params.em_coil_pos_r.w;
  if (coil_I > 0.001 && coil_r > 0.05) {
    let rel_c = pi - params.em_coil_pos_r.xyz;
    let rho_xz = length(rel_c.xz);
    let dy_c = rel_c.y;
    let mu0_f = 4.0e-7 * PI_F;
    // Multi-turn industrial smelting induction coil Biot-Savart axial profile B(r, y) (0.5 T @ 1,850 A, R = 2.8 m)
    let d_eff2 = rho_xz * rho_xz + dy_c * dy_c + coil_r * coil_r;
    let B_peak = (mu0_f * coil_I * 1200.0) / max(0.25, 2.0 * coil_r);
    let r_rat = (coil_r * coil_r) / d_eff2;
    let falloff = r_rat * sqrt(r_rat);
    let B_loc = B_peak * falloff;
    let sigma_i = max(0.0, mat_i.em_shock.x);
    let omega_em = 2.0 * PI_F * max(50.0, params.em_shock_flags.w);

    // Eddy-current Joule heating with skin-depth saturation for high-sigma metals (insulators sigma ~ 0 stay 0 W!)
    if (thermo_active_i && sigma_i > 10.0) {
      let delta_skin = sqrt(2.0 / max(1e-6, omega_em * mu0_f * sigma_i));
      let eff_frac = clamp(delta_skin / max(0.02, ri), 0.06, 1.0);
      // Scale smoothly across real metallic conductivities (sigma ~ 1e6..6e7 S/m) while keeping insulators at 0 W!
      let cond_factor = clamp(log(1.0 + sigma_i * 1e-4) / 8.8, 0.0, 1.4);
      let p_eddy = cond_factor * eff_frac * (B_loc * B_loc) * (omega_em * 1e-3) * Vi * 3.8e6;
      heat_power_w = heat_power_w + clamp(p_eddy, 0.0, 4.5e5);
    }

    // Exact Maxwell magnetic-pressure AC Lenz-law eddy levitation + ferromagnetic Kelvin pull below Curie T_C!
    if (sigma_i > 100.0 || abs(mat_i.em_shock.y) > 1e-4) {
      let grad_dir = normalize(rel_c + vec3<f32>(0.0, 0.15, 0.0));
      let grad_B2 = (3.0 * B_loc * B_loc) / max(0.25, sqrt(d_eff2));
      let p_mag = (B_loc * B_loc) / (2.0 * mu0_f);
      // Size-invariant magnetic-pressure levitation thrust (a_em ~ B^2/(mu0*rho*R) -> stable hover saddle above coil!)
      let eddy_rep = min(
        clamp(log(1.0 + sigma_i * 1e-4) / 8.8, 0.0, 1.25) * p_mag * ((3.0 * Vi) / max(0.4, coil_r)) * 1.15,
        mi * 26.0
      );
      let radial_center = vec2<f32>(-rel_c.x, -rel_c.z) * (0.45 / max(0.5, coil_r));
      var f_em = vec3<f32>(radial_center.x, 1.0, radial_center.y) * eddy_rep;
      // Ferromagnetic Kelvin attraction below Curie temperature T_C (collapses above T_C!)
      let T_c = mat_i.em_shock.z;
      let chi_raw = mat_i.em_shock.y;
      var chi_eff = chi_raw;
      if (T_c > 1.0 && chi_raw > 0.01) {
        chi_eff = select(chi_raw * 0.002, chi_raw * clamp(1.0 - Ti / T_c, 0.0, 1.0), Ti < T_c);
      }
      if (chi_eff > 1e-4) {
        let f_kelvin = -grad_dir * min(clamp(chi_eff, 0.0, 2.5) * (grad_B2 / (2.0 * mu0_f)) * Vi * 0.40, mi * 22.0);
        f_em = f_em + f_kelvin;
      }
      f_sum = f_sum + f_em;
      if (is_rigid_i) {
        t_sum = t_sum + cross(lever_i, f_em);
      }
    }
  }

  // Gentle ambient convective relaxation toward env_thermo.y (ambient room air)
  if (thermo_active_i) {
    let T_amb = params.env_thermo.y;
    heat_power_w = heat_power_w + 1.8 * (PI_F * ri * ri) * (T_amb - Ti);
  }

  // Pairwise exchange pair_dQ_j / heat_cap_j_k is ALREADY unconditionally stable & strictly conservative
  // (zero asymmetric clamp breaking dQ_ij == -dQ_ji!); external reservoir/dissipative sources stay cleanly bounded.
  let dT_ext = clamp((heat_power_w * th_dt_scale) / heat_cap_j_k, -65.0, 65.0);
  let dT = (pair_dQ_j / heat_cap_j_k) + dT_ext;

  part_wrench[i].force_dt = vec4<f32>(f_sum, dT);
  part_wrench[i].torque_str = vec4<f32>(t_sum, peak_stress);
  part_wrench[i].rxn_out = vec4<f32>(-1.0, 0.0, 0.0, 0.0);
}
`,em=`
${Sp}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(3) var<storage, read> world_parts: array<WorldPart>;
@group(0) @binding(4) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(5) var<storage, read_write> part_wrench: array<PartWrench>;
@group(0) @binding(6) var<storage, read> active_counters: array<u32>;
${Cp}

@compute @workgroup_size(64)
fn solve_capillary_wetting(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.particle_count) { return; }
  let cap_gain = params.em_shock_flags.y;
  if (cap_gain <= 0.001 || active_counters[1] == 0u) { return; }

  let wp_i = world_parts[i];
  let reg_i = u32(round(wp_i.thermo.w));
  let is_fluid_i = reg_i == 1u;
  let is_solid_i = reg_i == 0u || reg_i == 2u;
  if (!is_fluid_i && !is_solid_i) { return; }

  let lp_i = local_parts[i];
  let mi = max(1e-4, lp_i.pmeta.y);
  let Vi = max(1e-6, lp_i.pmeta.w);
  let mat_i = materials[min(u32(round(lp_i.pmeta.z)), params.mat_count - 1u)];
  let gamma_i = max(0.01, mat_i.phase.z) * params.box_max.w * cap_gain;

  let pi = wp_i.pos_r.xyz;
  let ri = wp_i.pos_r.w;
  let h = params.sph_h;
  let h2 = h * h;
  let h6 = h2 * h2 * h2;
  let spiky_grad_c = -45.0 / (PI_F * max(1e-9, h6));

  if (!ss_dir_is_valid()) { return; }
  let cc = ss_dir_pos_to_cell_clamped(pi);
  let dir_view = ss_dir_load_fast_view();
  var grad_c = vec3<f32>(0.0);
  var lap_c = 0.0;
  var f_coh_cap = vec3<f32>(0.0);
  var f_wet = vec3<f32>(0.0);

  for (var dz = -1; dz <= 1; dz = dz + 1) {
    for (var dy = -1; dy <= 1; dy = dy + 1) {
      for (var dx = -1; dx <= 1; dx = dx + 1) {
        let compact_cell = ss_dir_lookup_cell_fast(dir_view, cc + vec3<i32>(dx, dy, dz));
        if (compact_cell == SS_DIR_INVALID_CELL) { continue; }
        let rng = ss_dir_cell_member_range_fast(dir_view, compact_cell);
        for (var s = rng.x; s < rng.y; s = s + 1u) {
          let j = ss_dir_member_at_fast(dir_view, s);
          if (j == i) { continue; }
          let wp_j = world_parts[j];
          let reg_j = u32(round(wp_j.thermo.w));
          let dp = pi - wp_j.pos_r.xyz;
          let d2 = dot(dp, dp);
          if (d2 >= h2 || d2 < 1e-10) { continue; }
          let dist = sqrt(d2);
          let n = dp / dist;
          let lp_j = local_parts[j];
          let mj = max(1e-4, lp_j.pmeta.y);
          let Vj = max(1e-6, lp_j.pmeta.w);
          let q = h - dist;

          if (is_fluid_i && reg_j == 1u) {
            // Color-field gradient & discrete Laplacian + exact Newton's-3rd-law Akinci (2013) capillary-regime
            // fluid-fluid cohesion (scales physically to O(1) Bond number droplets under cap_gain!)
            let gw = spiky_grad_c * q * q;
            grad_c = grad_c + Vj * gw * n;
            lap_c = lap_c + Vj * (45.0 / (PI_F * max(1e-9, h6))) * q;

            let mat_j_f = materials[min(u32(round(lp_j.pmeta.z)), params.mat_count - 1u)];
            let gamma_ff = 0.5 * (max(0.01, mat_i.phase.z) + max(0.01, mat_j_f.phase.z)) * params.box_max.w * cap_gain;
            let u_ff = clamp(dist / max(1e-4, h), 0.0, 1.0);
            let om_ff = max(0.0, 1.0 - u_ff);
            let u3_ff = u_ff * u_ff * u_ff;
            let om3_ff = om_ff * om_ff * om_ff;
            let coh_k_ff = select(2.0 * om3_ff * u3_ff - (1.0 / 64.0), om3_ff * u3_ff, u_ff > 0.5);
            f_coh_cap = f_coh_cap - n * (gamma_ff * min(mi, mj) * 4400.0 * clamp(coh_k_ff, -0.014, 0.018));
          } else {
            // Foreign-substrate Young-Dupre wetting adhesion (cos_theta > 0 -> spreads flat) vs hydrophobic
            // dewetting (cos_theta < 0 -> curls into high-contact-angle bead!), exact Newton's-3rd-law pair!
            // Skip same-substance crystal-in-own-melt pairs (mat_id_i == mat_id_j), which are already balanced
            // symmetrically against fluid-fluid Akinci cohesion in solve_coupled_forces (same_mat_sf -> wet_w = 1.0).
            let mat_id_i = min(u32(round(lp_i.pmeta.z)), params.mat_count - 1u);
            let mat_id_j = min(u32(round(lp_j.pmeta.z)), params.mat_count - 1u);
            if (mat_id_i != mat_id_j) {
              if (is_fluid_i && (reg_j == 0u || reg_j == 2u)) {
                let mat_s = materials[mat_id_j];
                let cos_theta = mat_s.plast_eos.w;
                let u = clamp(dist / h, 0.0, 1.0);
                let one_m_u = max(0.0, 1.0 - u);
                let adh_w = one_m_u * one_m_u * u;
                f_wet = f_wet - n * (gamma_i * cos_theta * min(mi, mj) * 1050.0 * adh_w);
              } else if (is_solid_i && reg_j == 1u) {
                let mat_f = materials[mat_id_j];
                let gamma_f = max(0.01, mat_f.phase.z) * params.box_max.w * cap_gain;
                let cos_theta = mat_i.plast_eos.w;
                let u = clamp(dist / h, 0.0, 1.0);
                let one_m_u = max(0.0, 1.0 - u);
                let adh_w = one_m_u * one_m_u * u;
                f_wet = f_wet - n * (gamma_f * cos_theta * min(mi, mj) * 1050.0 * adh_w);
              }
            }
          }
        }
      }
    }
  }

  let gn = length(grad_c);
  var f_csf = vec3<f32>(0.0);
  if (is_fluid_i && gn > 0.25) {
    // Explicit discrete CSF curvature force pulling free-surface crests smoothly inward toward spherical minimum energy
    let kappa = clamp(-lap_c / max(0.5, gn), -12.0 / max(0.05, h), 12.0 / max(0.05, h));
    let n_surf = grad_c / gn;
    f_csf = n_surf * (-gamma_i * kappa * Vi * 0.42);
  }
  let f_cap = clamp(f_coh_cap + f_csf + f_wet, vec3<f32>(-mi * 125.0), vec3<f32>(mi * 125.0));
  part_wrench[i].force_dt = vec4<f32>(part_wrench[i].force_dt.xyz + f_cap, part_wrench[i].force_dt.w);
}
`,tm=`
${Sp}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> reaction_lut: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(4) var<storage, read> world_parts: array<WorldPart>;
@group(0) @binding(5) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(6) var<storage, read_write> part_wrench: array<PartWrench>;
@group(0) @binding(7) var<storage, read_write> active_counters: array<atomic<u32>>;
${Cp}

fn rxn_hash01(a: u32, b: u32, s: u32) -> f32 {
  // Symmetric pair hash so BOTH reactants (i, j) and (j, i) evaluate identical reaction probability!
  let lo = min(a, b);
  let hi = max(a, b);
  var h = lo * 747796405u + hi * 2891336453u + s * 1664525u + 1013904223u;
  h = ((h >> ((h >> 28u) + 4u)) ^ h) * 277803737u;
  h = (h >> 22u) ^ h;
  return f32(h & 0x00ffffffu) / 16777216.0;
}

@compute @workgroup_size(64)
fn evaluate_chemical_reactions(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.particle_count) { return; }
  let general_rxn_gain = params.env_thermo.w;
  let bath_rxn_gain = params.bath_flags.y;
  if (general_rxn_gain <= 0.0001 && bath_rxn_gain <= 0.0001) { return; }
  if (!ss_dir_is_valid()) { return; }

  let wp_i = world_parts[i];
  let lp_i = local_parts[i];
  let is_bath_i = (lp_i.pmeta.x < -1.5);
  let mi_id = min(u32(round(lp_i.pmeta.z)), params.mat_count - 1u);
  let mi = max(1e-4, lp_i.pmeta.y);
  let mat_i = materials[mi_id];
  let pi = wp_i.pos_r.xyz;
  let ri = wp_i.pos_r.w;
  let Ti = wp_i.thermo.x;
  let cc = ss_dir_pos_to_cell_clamped(pi);
  let dir_view = ss_dir_load_fast_view();

  // Pass 1: count local reactive contact partners (for packing-invariant surface kinetics)
  // and surrounding evolved vapor/gas blanket neighbors (Leidenfrost film mass-transfer impedance!)
  var n_rxn_nbrs = 0u;
  var n_gas_nbrs = 0u;
  for (var dz = -1; dz <= 1; dz = dz + 1) {
    for (var dy = -1; dy <= 1; dy = dy + 1) {
      for (var dx = -1; dx <= 1; dx = dx + 1) {
        let compact_cell = ss_dir_lookup_cell_fast(dir_view, cc + vec3<i32>(dx, dy, dz));
        if (compact_cell == SS_DIR_INVALID_CELL) { continue; }
        let rng = ss_dir_cell_member_range_fast(dir_view, compact_cell);
        for (var s = rng.x; s < rng.y; s = s + 1u) {
          let j = ss_dir_member_at_fast(dir_view, s);
          if (j == i) { continue; }
          let wp_j = world_parts[j];
          let dp = pi - wp_j.pos_r.xyz;
          let dist2 = dot(dp, dp);
          let r_sum = ri + wp_j.pos_r.w;
          if (u32(round(wp_j.thermo.w)) == 3u) {
            let r_gas = r_sum * 2.1;
            if (dist2 <= r_gas * r_gas) {
              n_gas_nbrs = n_gas_nbrs + 1u;
            }
          }
          let r_contact = r_sum * 1.34;
          if (dist2 > r_contact * r_contact || dist2 < 1e-10) { continue; }
          let lp_j = local_parts[j];
          let is_bath_j = (lp_j.pmeta.x < -1.5);
          let pair_rxn_gain = select(general_rxn_gain, bath_rxn_gain, is_bath_i || is_bath_j);
          if (pair_rxn_gain <= 0.0001) { continue; }
          let mj_id = min(u32(round(lp_j.pmeta.z)), params.mat_count - 1u);
          let rxn = reaction_lut[mi_id * params.mat_count + mj_id];
          if (rxn.x >= -0.5) {
            n_rxn_nbrs = n_rxn_nbrs + 1u;
          }
        }
      }
    }
  }
  if (n_rxn_nbrs == 0u) { return; }
  // Planar-contact-normalized shrinking-core surface rate (caps dense 3D immersion coordination
  // to a 4-neighbor contact face) damped by real Leidenfrost gas film blanketing!
  let surface_norm = 1.0 / (max(1.0, 0.25 * f32(n_rxn_nbrs)) * (1.0 + 8.0 * f32(n_gas_nbrs)));

  var triggered = false;
  var chosen_mat = -1.0;
  var chosen_dT = 0.0;
  var recoil_f = vec3<f32>(0.0);

  for (var dz = -1; dz <= 1 && !triggered; dz = dz + 1) {
    for (var dy = -1; dy <= 1 && !triggered; dy = dy + 1) {
      for (var dx = -1; dx <= 1 && !triggered; dx = dx + 1) {
        let compact_cell = ss_dir_lookup_cell_fast(dir_view, cc + vec3<i32>(dx, dy, dz));
        if (compact_cell == SS_DIR_INVALID_CELL) { continue; }
        let rng = ss_dir_cell_member_range_fast(dir_view, compact_cell);
        for (var s = rng.x; s < rng.y; s = s + 1u) {
          let j = ss_dir_member_at_fast(dir_view, s);
          if (j == i) { continue; }
          let lp_j = local_parts[j];
          let is_bath_j = (lp_j.pmeta.x < -1.5);
          let pair_rxn_gain = select(general_rxn_gain, bath_rxn_gain, is_bath_i || is_bath_j);
          if (pair_rxn_gain <= 0.0001) { continue; }
          let mj_id = min(u32(round(lp_j.pmeta.z)), params.mat_count - 1u);
          let rxn = reaction_lut[mi_id * params.mat_count + mj_id];
          if (rxn.x < -0.5) { continue; }

          let wp_j = world_parts[j];
          let dp = pi - wp_j.pos_r.xyz;
          let dist2 = dot(dp, dp);
          let r_contact = (ri + wp_j.pos_r.w) * 1.34;
          if (dist2 > r_contact * r_contact || dist2 < 1e-10) { continue; }

          let T_act = rxn.y;
          let Tj = wp_j.thermo.x;
          let T_iface = max(Ti, Tj) + 0.15 * abs(Ti - Tj);
          // Strict Arrhenius ignition gate (e.g., Thermite stays inert at 293 K until heated past ~860 K!)
          if (T_iface < T_act * 0.88) { continue; }

          let arrh = clamp((T_iface - T_act * 0.86) / max(35.0, T_act * 0.18), 0.0, 1.0);
          let rate_k = rxn.w;
          // Physical Leidenfrost film-boiling & heterogeneous gas-bubble boundary-layer impedance:
          // when a hot reactant exceeds its liquid partner's boiling point (T > T_boil_liq),
          // vapor film cushioning throttles liquid-solid mass transfer; gasless condensed redox
          // (e.g. solid-solid aluminothermic reactions) has t_superheat == 0 and runs unimpeded.
          let reg_i_rxn = u32(round(wp_i.thermo.w));
          let reg_j_rxn = u32(round(wp_j.thermo.w));
          let mat_j_rxn = materials[mj_id];
          let t_superheat = select(0.0, max(0.0, Ti - mat_j_rxn.thermo.y), reg_j_rxn == 1u)
            + select(0.0, max(0.0, Tj - mat_i.thermo.y), reg_i_rxn == 1u);
          let prod_mat_pre = materials[min(u32(round(rxn.x)), params.mat_count - 1u)];
          let partner_rxn_pre = reaction_lut[mj_id * params.mat_count + mi_id];
          let partner_tb_pre = select(9999.0, materials[min(u32(round(partner_rxn_pre.x)), params.mat_count - 1u)].thermo.y, partner_rxn_pre.x >= 0.0);
          let gas_evol_pre = (prod_mat_pre.thermo.y < 600.0) || (partner_tb_pre < 600.0);
          let liquid_gas_film = select(1.0, 0.22 / (1.0 + 0.16 * t_superheat), gas_evol_pre && (reg_i_rxn == 1u || reg_j_rxn == 1u));
          let p_react = clamp(arrh * rate_k * pair_rxn_gain * params.dt * 22.0 * surface_norm * liquid_gas_film, 0.0, 0.92);
          if (rxn_hash01(i, j, params.step_index) < p_react) {
            let dist = sqrt(dist2);
            let n = dp / dist;
            chosen_mat = rxn.x;
            let prod_mat = materials[min(u32(round(rxn.x)), params.mat_count - 1u)];
            // Signed reaction enthalpy release (-DeltaH_rxn / C_p):
            //   rxn.z >= 0 -> exothermic heating surge (+140..+2850 K)
            //   rxn.z <  0 -> endothermic cooling absorption (-650..-35 K, e.g., Boudouard / Zeldovich NOx!)
            let raw_dT = (rxn.z / max(220.0, mat_i.thermo.z)) * 0.62;
            chosen_dT = select(
              clamp(raw_dT, -650.0, -35.0),
              clamp(raw_dT, 140.0, 2850.0),
              rxn.z >= 0.0
            );
            // Physical gas-generation vs condensed-phase recoil:
            // Reactions evolving low-boiling gas (e.g., H2 T_b=20 K, CO2) drive vigorous expansion recoil,
            // while gasless condensed redox (e.g., Thermite Al+Fe2O3 -> Al2O3 + molten Fe) stays in contact and propagates!
            let partner_rxn = reaction_lut[mj_id * params.mat_count + mi_id];
            let partner_prod_tb = select(9999.0, materials[min(u32(round(partner_rxn.x)), params.mat_count - 1u)].thermo.y, partner_rxn.x >= 0.0);
            let gas_evolving = (prod_mat.thermo.y < 600.0) || (partner_prod_tb < 600.0);
            let imp_mag = select(
              mi * 2.2,
              mi * clamp(sqrt(abs(rxn.z) * 1e-4) * 28.0, 14.0, 180.0),
              gas_evolving && rxn.z > 0.0
            );
            recoil_f = n * imp_mag;
            triggered = true;
            break;
          }
        }
      }
    }
  }

  if (triggered) {
    let pw = part_wrench[i];
    part_wrench[i].force_dt = vec4<f32>(pw.force_dt.xyz + recoil_f, pw.force_dt.w);
    part_wrench[i].rxn_out = vec4<f32>(chosen_mat, chosen_dT, 1.0, 1.0);
    atomicAdd(&active_counters[4], 1u);
    atomicAdd(&active_counters[5], 1u);
  }
}
`,nm=`
${Sp}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read_write> bodies: array<HybridBody>;
@group(0) @binding(3) var<storage, read_write> local_parts: array<LocalPart>;
@group(0) @binding(4) var<storage, read_write> world_parts: array<WorldPart>;
@group(0) @binding(5) var<storage, read> part_wrench: array<PartWrench>;

@compute @workgroup_size(64)
fn update_particles_and_phase(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= params.particle_count) { return; }

  var wp = world_parts[i];
  var lp = local_parts[i];
  let pw = part_wrench[i];

  var mat_idx = min(u32(round(lp.pmeta.z)), params.mat_count - 1u);
  let is_bath = (lp.pmeta.x < -1.5);
  let bath_thermo_on = (params.bath_flags.x > 0.5);
  var dT = select(pw.force_dt.w, 0.0, is_bath && !bath_thermo_on);
  var reacted = false;
  if (pw.rxn_out.w > 0.5 && pw.rxn_out.x >= 0.0) {
    let next_mat = min(u32(round(pw.rxn_out.x)), params.mat_count - 1u);
    if (is_bath) {
      lp.pmeta.x = -1.0; // Reacted bath product (e.g. H2 gas) detaches from bath thermal/chem tag
    }
    lp.pmeta.z = f32(next_mat);
    local_parts[i] = lp;
    mat_idx = next_mat;
    dT = dT + pw.rxn_out.y;
    reacted = true;
  }
  let mat = materials[mat_idx];

  let Tm = mat.thermo.x;
  let Tb = mat.thermo.y;
  let cp = max(100.0, mat.thermo.z);
  let dH_fus = max(1e4, mat.phase.x);
  let dT_latent = max(8.0, dH_fus / cp);         // Equivalent temperature width of latent heat of fusion (melt: 0 -> 1)
  let dT_vap = max(120.0, dT_latent * 6.5);      // Trouton vaporization enthalpy plateau at T_b (melt: 1 -> 2)
  let sigma_frac = max(0.2, mat.phase.w);

  var T = wp.thermo.x;
  var melt = wp.thermo.y; // [0..1] fusion solid->liquid, [1..2] vaporization liquid->vapor
  var dmg = wp.thermo.z;
  var reg = u32(round(wp.thermo.w));

  // 1. Exact Two-Plateau Enthalpy-Method Melting, Boiling, Condensation & Freezing!
  //    Holds T isothermally at T_m while absorbing/releasing dH_fus, and at T_b while absorbing/releasing dH_vap!
  if (dT > 0.0) {
    var rem = dT;
    if (melt < 1.0) {
      if (T + rem < Tm) {
        T = T + rem;
        rem = 0.0;
      } else {
        rem = (T + rem) - Tm;
        T = Tm;
        let dm = rem / dT_latent;
        if (melt + dm >= 1.0) {
          rem = (melt + dm - 1.0) * dT_latent;
          melt = 1.0;
        } else {
          melt = melt + dm;
          rem = 0.0;
        }
      }
    }
    if (rem > 0.0 && melt >= 1.0 && melt < 2.0) {
      if (T + rem < Tb) {
        T = T + rem;
        rem = 0.0;
      } else {
        rem = (T + rem) - Tb;
        T = Tb;
        let dv = rem / dT_vap;
        if (melt + dv >= 2.0) {
          rem = (melt + dv - 2.0) * dT_vap;
          melt = 2.0;
        } else {
          melt = melt + dv;
          rem = 0.0;
        }
      }
    }
    if (rem > 0.0) {
      T = T + rem;
    }
  } else if (dT < 0.0) {
    var rem = -dT;
    if (melt > 1.0) {
      if (T - rem > Tb) {
        T = T - rem;
        rem = 0.0;
      } else {
        rem = Tb - (T - rem);
        T = Tb;
        let dv = rem / dT_vap;
        if (melt - dv <= 1.0) {
          rem = (dv - (melt - 1.0)) * dT_vap;
          melt = 1.0;
        } else {
          melt = melt - dv;
          rem = 0.0;
        }
      }
    }
    if (rem > 0.0 && melt > 0.0 && melt <= 1.0) {
      if (T - rem > Tm) {
        T = T - rem;
        rem = 0.0;
      } else {
        rem = Tm - (T - rem);
        T = Tm;
        let dm = rem / dT_latent;
        if (melt - dm <= 0.0) {
          rem = (dm - melt) * dT_latent;
          melt = 0.0;
        } else {
          melt = melt - dm;
          rem = 0.0;
        }
      }
    }
    if (rem > 0.0) {
      T = T - rem;
    }
  }
  T = clamp(T, 20.0, 5500.0);
  // Physical undercooling recalescence: any supercooled liquid (T < Tm, melt > 0) converts sensible
  // undercooling into latent fusion crystallization so liquid cannot stay spuriously unfrozen below T_m!
  if (melt > 0.0 && melt <= 1.0 && T < Tm - 0.5) {
    let dm_rec = min(melt, (Tm - T) / dT_latent);
    melt = melt - dm_rec;
    T = T + dm_rec * dT_latent;
  }

  // 2. Pugh-Ratio Brittle Impact Fracture Accumulation (strictly from material fracture_stress_norm!)
  let stress = pw.torque_str.w;
  if (reg == 0u && stress > sigma_frac) {
    dmg = min(1.0, dmg + (stress - sigma_frac) * 0.85);
  }

  // 3. Regime State Transitions (ZERO material-name checks!)
  let reg_prev = reg;
  if (reacted) {
    wp.vel_b.w = -1.0;
    if (T >= Tb || melt >= 1.92) {
      melt = 2.0;
      reg = 3u; // Exothermic gas product (e.g., H2 bubbles / CO2) rises buoyantly!
    } else if (T >= Tm || melt >= 0.85) {
      melt = max(melt, 1.0);
      reg = 1u; // Exothermic molten product enters localized SPH liquid!
    } else {
      reg = 2u; // Solid granular reaction product (slag/salt) detaches cleanly!
    }
  } else if (reg == 3u) {
    // Rising vapor condenses on the cold condenser ceiling back into falling liquid SPH rain droplets!
    if (melt <= 1.65) {
      reg = 1u;
      wp.vel_b = vec4<f32>(wp.vel_b.x * 0.5, min(wp.vel_b.y, -0.5), wp.vel_b.z * 0.5, -1.0);
    }
  } else if (melt >= 1.98) {
    reg = 3u; // Boiling vapor plume after absorbing full Trouton vaporization enthalpy!
    wp.vel_b.w = -1.0;
  } else if (melt >= 0.95) {
    reg = 1u; // LOCALIZED SPH LIQUID ACTIVATED! (Inherits exact rigid velocity v_cm + omega x r!)
    wp.vel_b.w = -1.0;
  } else if (reg == 1u && melt <= 0.05) {
    reg = 2u; // Re-solidified frozen grain
    wp.vel_b.w = -1.0;
  } else if (reg == 0u && dmg >= 1.0) {
    reg = 2u; // Brittle shattered solid fragment!
    wp.vel_b.w = -1.0;
  }

  // Exact Mass-Conserving Phase-Change Volume Expansion / Contraction (general for ALL Gate 1-2 materials!):
  //   V_phase = mass / rho_phase -> e.g. H2O expands +9.05% upon freezing (1000 -> 917 kg/m^3 -> floats!),
  //   while metals like Sn contract -3.8% upon freezing (6990 -> 7265 kg/m^3 -> sinks!)
  if (reg != reg_prev || reacted) {
    let rho_phase = select(mat.mech.x, mat.mech.y, reg == 1u || reg == 3u);
    let r_init = max(0.03, lp.lpos_r.w);
    let V_ref = (2.0 * r_init) * (2.0 * r_init) * (2.0 * r_init) * 0.96;
    let V_new = clamp(lp.pmeta.y / max(50.0, rho_phase), V_ref * 0.45, V_ref * 1.65);
    lp.pmeta.w = V_new;
    local_parts[i] = lp;
    let r_new = clamp(r_init * pow(V_new / max(1e-6, V_ref), 0.3333333), 0.03, r_init * 1.15);
    wp.pos_r.w = r_new;
  }

  // 4. Advect Free Particles (Localized SPH Liquid, Fractured Debris, or Vapor!)
  if (reg != 0u) {
    let dt = params.dt;
    let mi = max(1e-4, lp.pmeta.y);
    // Temperature-driven Archimedes gas buoyancy: hot flue/steam rises briskly, cool dense gas settles smoothly
    let gas_buoy = clamp(-0.24 - 0.56 * clamp((T - 300.0) / 700.0, -0.35, 1.15), -0.85, 0.12);
    let g_scale = select(1.0, gas_buoy, reg == 3u);
    let acc = pw.force_dt.xyz / mi + params.gravity.xyz * g_scale;
    let drag = select(params.drag_linear, params.drag_linear + 0.65, reg == 3u);
    var v_new = (wp.vel_b.xyz + acc * dt) / (1.0 + drag * dt);
    let vm = length(v_new);
    if (params.max_speed > 0.0 && vm > params.max_speed) {
      v_new = v_new * (params.max_speed / vm);
    }
    var p_new = wp.pos_r.xyz + v_new * dt;
    if (params.gravity.w > 0.5) {
      let ri = wp.pos_r.w;
      p_new = clamp(p_new, params.box_min.xyz + vec3<f32>(ri * 0.5), params.box_max.xyz - vec3<f32>(ri * 0.5));
    }
    wp.pos_r = vec4<f32>(p_new, wp.pos_r.w);
    wp.vel_b = vec4<f32>(v_new, -1.0);
  }

  wp.thermo = vec4<f32>(T, melt, dmg, f32(reg));
  world_parts[i] = wp;
}

@compute @workgroup_size(64)
fn integrate_rigid_bodies(@builtin(global_invocation_id) gid: vec3<u32>) {
  let bi = gid.x;
  if (bi >= params.body_count) { return; }

  var b = bodies[bi];
  let m_prev = b.pos_m.w;
  if (b.thermo_scale.y <= 0.05) { return; } // Already dissolved

  let p_off = u32(round(b.info.z));
  let p_cnt = u32(round(b.info.w));

  // Static / anchored bodies (m_prev <= 0 && intact_frac > 0.05): keep pose locked, track avg temp & dissolve if melted!
  if (!(m_prev > 0.0)) {
    var st_intact = 0u;
    var st_tsum = 0.0;
    for (var k = 0u; k < p_cnt; k = k + 1u) {
      let idx = p_off + k;
      let wp = world_parts[idx];
      if (u32(round(wp.thermo.w)) == 0u) {
        st_intact = st_intact + 1u;
        st_tsum = st_tsum + wp.thermo.x;
      }
    }
    let st_frac = f32(st_intact) / max(1.0, f32(p_cnt));
    if (st_intact == 0u || (p_cnt > 1u && st_frac < 0.16)) {
      b.thermo_scale.y = 0.0;
    } else {
      b.thermo_scale.x = st_tsum / f32(st_intact);
      b.thermo_scale.y = st_frac;
    }
    bodies[bi] = b;
    return;
  }

  var f_tot = vec3<f32>(0.0);
  var t_tot = vec3<f32>(0.0);
  var intact_cnt = 0u;
  var m_intact = 0.0;
  var t_sum = 0.0;
  var com_intact_sum = vec3<f32>(0.0);
  var detached_cnt = 0u;
  var detached_P = vec3<f32>(0.0);
  var detached_L = vec3<f32>(0.0);
  let old_com = b.pos_m.xyz;

  for (var k = 0u; k < p_cnt; k = k + 1u) {
    let idx = p_off + k;
    let wp = world_parts[idx];
    let reg = u32(round(wp.thermo.w));
    if (reg == 0u) {
      let mk = max(1e-5, local_parts[idx].pmeta.y);
      intact_cnt = intact_cnt + 1u;
      m_intact = m_intact + mk;
      com_intact_sum = com_intact_sum + mk * wp.pos_r.xyz;
      t_sum = t_sum + wp.thermo.x;
      let pw = part_wrench[idx];
      f_tot = f_tot + pw.force_dt.xyz;
      t_tot = t_tot + pw.torque_str.xyz;
    } else if (local_parts[idx].pmeta.x >= 0.0) {
      // Exact one-shot momentum transfer on particle peel/fracture/melt detachment!
      // Deduct detached particle's exact linear momentum & angular momentum about old COM,
      // then mark local_parts[idx].pmeta.x = -1.0 so it is NEVER double-subtracted.
      let mk = max(0.0, local_parts[idx].pmeta.y);
      let pk = mk * wp.vel_b.xyz;
      detached_P = detached_P + pk;
      detached_L = detached_L + cross(wp.pos_r.xyz - old_com, pk);
      local_parts[idx].pmeta.x = -1.0;
      detached_cnt = detached_cnt + 1u;
    }
  }

  let intact_frac = f32(intact_cnt) / max(1.0, f32(p_cnt));
  // Dissolve rigid shell when > 85% of particles have melted/shattered -> release remaining core cleanly!
  if (intact_cnt == 0u || (p_cnt > 1u && intact_frac < 0.16)) {
    for (var k = 0u; k < p_cnt; k = k + 1u) {
      let idx = p_off + k;
      var wp = world_parts[idx];
      if (u32(round(wp.thermo.w)) == 0u) {
        let next_reg = select(2u, 1u, wp.thermo.y >= 0.45);
        wp.thermo.w = f32(next_reg);
        wp.vel_b.w = -1.0;
        var lp_k = local_parts[idx];
        lp_k.pmeta.x = -1.0;
        if (next_reg == 1u) {
          let mat_k = materials[min(u32(round(lp_k.pmeta.z)), params.mat_count - 1u)];
          let r_init_k = max(0.03, lp_k.lpos_r.w);
          let V_ref_k = (2.0 * r_init_k) * (2.0 * r_init_k) * (2.0 * r_init_k) * 0.96;
          let V_new_k = clamp(lp_k.pmeta.y / max(50.0, mat_k.mech.y), V_ref_k * 0.45, V_ref_k * 1.65);
          lp_k.pmeta.w = V_new_k;
          wp.pos_r.w = clamp(r_init_k * pow(V_new_k / max(1e-6, V_ref_k), 0.3333333), 0.03, r_init_k * 1.15);
        }
        local_parts[idx] = lp_k;
        world_parts[idx] = wp;
      }
    }
    b.pos_m.w = 0.0;
    b.thermo_scale.y = 0.0;
    bodies[bi] = b;
    return;
  }

  // Exact linear momentum, angular momentum, COM shift, and parallel-axis Steiner inertia conservation!
  var P = b.lin_mom_drag.xyz;
  var L = b.ang_mom_drag.xyz;
  var cur_com = old_com;
  var I_eff = b.inertia_r.xyz * max(0.15, m_intact / max(1e-5, b.thermo_scale.w));
  if (detached_cnt > 0u) {
    P = P - detached_P;
    let new_com = com_intact_sum / max(1e-5, m_intact);
    // Parallel-axis angular momentum shift: L_about_new_com = (L_old - detached_L) - (new_com - old_com) x P_remaining
    L = (L - detached_L) - cross(new_com - old_com, P);
    // Re-center intact particle local coordinates & recompute exact diagonal Steiner inertia tensor
    var i_diag = vec3<f32>(0.0);
    for (var k = 0u; k < p_cnt; k = k + 1u) {
      let idx = p_off + k;
      if (u32(round(world_parts[idx].thermo.w)) == 0u) {
        let lp_i = local_parts[idx];
        let mk = max(1e-5, lp_i.pmeta.y);
        let r_rel_b = quat_rotate_inv(b.quat, world_parts[idx].pos_r.xyz - new_com);
        local_parts[idx].lpos_r = vec4<f32>(r_rel_b, lp_i.lpos_r.w);
        let rr = 0.4 * lp_i.lpos_r.w * lp_i.lpos_r.w;
        i_diag.x = i_diag.x + mk * (r_rel_b.y * r_rel_b.y + r_rel_b.z * r_rel_b.z + rr);
        i_diag.y = i_diag.y + mk * (r_rel_b.x * r_rel_b.x + r_rel_b.z * r_rel_b.z + rr);
        i_diag.z = i_diag.z + mk * (r_rel_b.x * r_rel_b.x + r_rel_b.y * r_rel_b.y + rr);
      }
    }
    I_eff = max(vec3<f32>(1e-5), i_diag);
    b.inertia_r = vec4<f32>(I_eff, b.inertia_r.w);
    b.thermo_scale.w = max(1e-5, m_intact);
    cur_com = new_com;
  }

  let dt = params.dt;
  f_tot = f_tot + params.gravity.xyz * m_intact;

  let drag_l = 1.0 / (1.0 + max(0.0, b.lin_mom_drag.w + params.drag_linear) * dt);
  let drag_a = 1.0 / (1.0 + max(0.0, b.ang_mom_drag.w + params.drag_linear * 1.2) * dt);
  P = (P + f_tot * dt) * drag_l;
  L = (L + t_tot * dt) * drag_a;

  let v_new = P / m_intact;
  let vm = length(v_new);
  if (params.max_speed > 0.0 && vm > params.max_speed) {
    P = v_new * (params.max_speed / vm) * m_intact;
  }

  var pos_new = cur_com + (P / m_intact) * dt;
  if (params.gravity.w > 0.5) {
    pos_new = clamp(pos_new, params.box_min.xyz, params.box_max.xyz);
  }
  let q_new = dlm_free_rotate(b.quat, I_eff, L, dt);

  b.pos_m = vec4<f32>(pos_new, m_intact);
  b.quat = q_new;
  b.lin_mom_drag = vec4<f32>(P, b.lin_mom_drag.w);
  b.ang_mom_drag = vec4<f32>(L, b.ang_mom_drag.w);
  b.thermo_scale.x = t_sum / f32(intact_cnt);
  b.thermo_scale.y = intact_frac;
  bodies[bi] = b;
}
`,rm=`
${Sp}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read_write> bodies: array<HybridBody>;

@compute @workgroup_size(64)
fn integrate_rigid_bodies_dry_ppf(@builtin(global_invocation_id) gid: vec3<u32>) {
  let bi = gid.x;
  if (bi >= params.body_count) { return; }

  var b = bodies[bi];
  let m_prev = b.pos_m.w;
  if (b.thermo_scale.y <= 0.05 || !(m_prev > 0.0)) { return; }

  let I_eff = b.inertia_r.xyz * max(0.15, m_prev / max(1e-5, b.thermo_scale.w));
  let dt = params.dt;
  let f_tot = params.gravity.xyz * m_prev;

  let drag_l = 1.0 / (1.0 + max(0.0, b.lin_mom_drag.w + params.drag_linear) * dt);
  let drag_a = 1.0 / (1.0 + max(0.0, b.ang_mom_drag.w + params.drag_linear * 1.2) * dt);
  var P = (b.lin_mom_drag.xyz + f_tot * dt) * drag_l;
  let L = b.ang_mom_drag.xyz * drag_a;

  let v_new = P / m_prev;
  let vm = length(v_new);
  if (params.max_speed > 0.0 && vm > params.max_speed) {
    P = v_new * (params.max_speed / vm) * m_prev;
  }

  var pos_new = b.pos_m.xyz + (P / m_prev) * dt;
  if (params.gravity.w > 0.5) {
    pos_new = clamp(pos_new, params.box_min.xyz, params.box_max.xyz);
  }
  let q_new = dlm_free_rotate(b.quat, I_eff, L, dt);

  b.pos_m = vec4<f32>(pos_new, m_prev);
  b.quat = q_new;
  b.lin_mom_drag = vec4<f32>(P, b.lin_mom_drag.w);
  b.ang_mom_drag = vec4<f32>(L, b.ang_mom_drag.w);
  bodies[bi] = b;
}
`,im=`
${Sp}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(2) var<storage, read_write> substep_snapshots: array<HybridBody>;
@group(0) @binding(3) var<storage, read_write> substep_meta: array<atomic<u32>>;

@compute @workgroup_size(64)
fn reset_substep_snapshots(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x == 0u) {
    atomicStore(&substep_meta[0], 0u);
    atomicStore(&substep_meta[2], 0u);
    atomicStore(&substep_meta[3], 0u);
  }
}

@compute @workgroup_size(64)
fn snapshot_bodies_slot(@builtin(global_invocation_id) gid: vec3<u32>) {
  let bi = gid.x;
  if (bi >= params.body_count) { return; }
  let slot = atomicLoad(&substep_meta[0]);
  let max_slots = atomicLoad(&substep_meta[1]);
  if (slot >= max_slots) { return; }
  substep_snapshots[slot * params.body_count + bi] = bodies[bi];
}

@compute @workgroup_size(64)
fn advance_substep_snapshot_slot(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x == 0u) {
    let slot = atomicAdd(&substep_meta[0], 1u);
    let max_slots = atomicLoad(&substep_meta[1]);
    if (slot >= max_slots) {
      atomicAdd(&substep_meta[2], 1u);
    } else {
      atomicStore(&substep_meta[3], slot + 1u);
    }
  }
}
`,am=`
${Sp}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(2) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(3) var<storage, read> world_parts: array<WorldPart>;
@group(0) @binding(4) var<storage, read> active_counters: array<u32>;
@group(0) @binding(5) var<storage, read_write> telemetry: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read> materials: array<MaterialRow>;

var<workgroup> wg_ke: array<f32, 64>;
var<workgroup> wg_t: array<f32, 64>;
var<workgroup> wg_intact: array<f32, 64>;
var<workgroup> wg_px: array<f32, 64>;
var<workgroup> wg_py: array<f32, 64>;
var<workgroup> wg_pz: array<f32, 64>;
var<workgroup> wg_hx: array<f32, 64>;
var<workgroup> wg_hy: array<f32, 64>;
var<workgroup> wg_hz: array<f32, 64>;
var<workgroup> wg_hw: array<f32, 64>;
var<workgroup> wg_ht: array<f32, 64>;

@compute @workgroup_size(64)
fn reduce_telemetry(@builtin(local_invocation_id) lid: vec3<u32>) {
  let tid = lid.x;
  var ke = 0.0;
  var t_acc = 0.0;
  var intact_b = 0.0;
  var px = 0.0; var py = 0.0; var pz = 0.0;
  var hx = 0.0; var hy = 0.0; var hz = 0.0;
  var hw = 0.0; var ht = 0.0;

  var b = tid;
  loop {
    if (b >= params.body_count) { break; }
    let body = bodies[b];
    if (body.pos_m.w > 0.0) {
      intact_b = intact_b + 1.0;
      let P = body.lin_mom_drag.xyz;
      ke = ke + 0.5 * dot(P, P) / body.pos_m.w;
      px = px + P.x; py = py + P.y; pz = pz + P.z;
    }
    b = b + 64u;
  }

  var p = tid;
  loop {
    if (p >= params.particle_count) { break; }
    let wp = world_parts[p];
    let lp = local_parts[p];
    let T_p = wp.thermo.x;
    t_acc = t_acc + T_p;
    if (u32(round(wp.thermo.w)) != 0u) {
      let m = lp.pmeta.y;
      let v = wp.vel_b.xyz;
      ke = ke + 0.5 * m * dot(v, v);
      px = px + m * v.x; py = py + m * v.y; pz = pz + m * v.z;
    }
    // Kirchhoff-weighted glowing-material point light centroid (opaque emitters above 760 K Draper point!)
    if (T_p > 760.0) {
      let mid = min(u32(round(lp.pmeta.z)), params.mat_count - 1u);
      let trans_p = materials[mid].surf.y;
      let eps_vis = pow(clamp(1.0 - trans_p, 0.0, 1.0), 3.0);
      if (eps_vis > 0.12) {
        let dt_draper = T_p - 760.0;
        let w_em = eps_vis * dt_draper * dt_draper;
        hx = hx + wp.pos_r.x * w_em;
        hy = hy + wp.pos_r.y * w_em;
        hz = hz + wp.pos_r.z * w_em;
        hw = hw + w_em;
        ht = ht + T_p * w_em;
      }
    }
    p = p + 64u;
  }

  wg_ke[tid] = ke;
  wg_t[tid] = t_acc;
  wg_intact[tid] = intact_b;
  wg_px[tid] = px; wg_py[tid] = py; wg_pz[tid] = pz;
  wg_hx[tid] = hx; wg_hy[tid] = hy; wg_hz[tid] = hz;
  wg_hw[tid] = hw; wg_ht[tid] = ht;
  workgroupBarrier();

  var s = 32u;
  loop {
    if (s == 0u) { break; }
    if (tid < s) {
      wg_ke[tid] += wg_ke[tid + s];
      wg_t[tid] += wg_t[tid + s];
      wg_intact[tid] += wg_intact[tid + s];
      wg_px[tid] += wg_px[tid + s];
      wg_py[tid] += wg_py[tid + s];
      wg_pz[tid] += wg_pz[tid + s];
      wg_hx[tid] += wg_hx[tid + s];
      wg_hy[tid] += wg_hy[tid + s];
      wg_hz[tid] += wg_hz[tid + s];
      wg_hw[tid] += wg_hw[tid + s];
      wg_ht[tid] += wg_ht[tid + s];
    }
    workgroupBarrier();
    s = s >> 1u;
  }

  if (tid == 0u) {
    let n_p = max(1.0, f32(params.particle_count));
    telemetry[0] = vec4<f32>(wg_ke[0], wg_t[0] / n_p, wg_intact[0], f32(params.particle_count));
    telemetry[1] = vec4<f32>(
      f32(active_counters[0]), // rigid particle count
      f32(active_counters[1]), // localized SPH liquid count
      f32(active_counters[2]), // brittle fractured solid count
      f32(active_counters[3])  // boiling vapor count
    );
    telemetry[2] = vec4<f32>(wg_px[0], wg_py[0], wg_pz[0], f32(active_counters[5]));
    if (wg_hw[0] > 1e-4) {
      let inv_w = 1.0 / wg_hw[0];
      telemetry[3] = vec4<f32>(wg_hx[0] * inv_w, wg_hy[0] * inv_w, wg_hz[0] * inv_w, wg_ht[0] * inv_w);
    } else {
      telemetry[3] = vec4<f32>(0.0, 0.0, 0.0, 0.0);
    }
  }
}
`;function om(e,t=`auto`){let n=String(e??``).trim().toLowerCase();return n===`rigid-ppf`||n===`rigid_ppf`||n===`dry-ppf`||n===`specialized`?`rigid-ppf`:n===`full`||n===`coupled`?`full`:n===`auto`?`auto`:t}function sm({requestedSchedule:e=`auto`,contactSolver:t=cf.PPF,bodyCount:n=0,freeParticleCount:r=0,thermalGain:i=0,fractureGain:a=0,reactionGain:o=0,bathChemGain:s=0,capillaryWettingGain:c=0,shockEosGain:l=0,emCoilCurrentA:u=0,sphereRadius:d=0,hasInitialHotOrDissolvedBodies:f=!1,coupledWorkTriggered:p=!1}={}){let m=om(e,`auto`);if(m===`full`)return Object.freeze({requestedSchedule:m,activeSchedule:`full`,specialized:!1,fallbackReasons:Object.freeze([]),elidedStages:Object.freeze([])});let h=[];t!==cf.PPF&&h.push(`contact-solver-not-ppf`),n>0||h.push(`no-rigid-bodies`),r>0&&h.push(`has-free-particles`),Math.abs(Number(i)||0)>0&&h.push(`thermal-active`),Math.abs(Number(a)||0)>0&&h.push(`fracture-active`),(Math.abs(Number(o)||0)>0||Math.abs(Number(s)||0)>0)&&h.push(`reactions-active`),Math.abs(Number(c)||0)>0&&h.push(`capillary-active`),Math.abs(Number(l)||0)>0&&h.push(`shock-eos-active`),Math.abs(Number(u)||0)>0&&h.push(`em-coil-active`),(Number(d)||0)>0&&h.push(`external-sphere-active`),f&&h.push(`hot-or-dissolved-body`),p&&h.push(`coupled-work-triggered`);let g=h.length===0;return Object.freeze({requestedSchedule:m,activeSchedule:g?`rigid-ppf-specialized`:`full`,specialized:g,fallbackReasons:Object.freeze(h),elidedStages:Object.freeze(g?[`clear-scatter-per-substep`,`particle-directory-per-substep`,`sph-density-pressure`,`coupled-forces`,`capillary-wetting`,`chemical-reactions`,`update-particles-and-phase`,`ppf-free-grains`]:[])})}function cm(e,{rigidBodySpecs:t=[],freeFluidParticles:n=[],jointSpecs:r=[],jointIterations:i=4,materialTable:a=null,reactionTable:s=null,boxMin:l=[-6.5,0,-6.5],boxMax:u=[6.5,16,6.5],enableBoxBounds:f=!0,gravity:p=[0,-9.81,0],contactOmega:m=62,contactSolver:h=cf.PPF,executionSchedule:g=`auto`,ppfIterations:_=8,ppfBarrierGap:v=.016,ppfStiffnessScale:x=1,ppfFrictionScale:S=1,maxContacts:C=void 0,maxCandidatePairs:w=void 0,enableContactEvents:E=!1,maxContactEvents:A=512,enableSubstepSnapshots:j=!1,maxSubstepSnapshots:M=24,sphSoundSpeed:N=22,sphViscScale:P=1,sphTensionScale:F=1,shockEosGain:L=0,capillaryWettingGain:R=0,emCoilCurrentA:z=0,emFreqHz:B=25e3,emCoilPos:ee=[0,1.8,0],emCoilRadius:H=0,thermalGain:U=12,fractureGain:W=1,reactionGain:te=0,waterBathThermal:ne=!0,waterBathChemical:G=null,bathConvectionNu:re=6.5,dragLinear:ie=.08,maxSpeed:ae=36,fourierScale:oe=26.2,floorTempK:se=293.15,ceilingTempK:ce=180,ambientTempK:le=293.15,floorHeatGain:ue=2.6,spherePos:K=[0,2.2,0],sphereRadius:q=2.2,sphereTempK:de=293.15,label:J=`ulg-hybrid-dynamics`}={}){if(!e||typeof e.createBuffer!=`function`)throw TypeError(`createHybridRigidSphSessionWebGpu requires a live WebGPU GPUDevice`);let fe=a,pe=s;if(!fe&&!pe){let e=O();fe=e.materialTable,pe=e.reactionTable}else if(fe&&!pe){let e=fe.count,t=new Float32Array(Math.max(1,e*e)*4);for(let n=0;n<e*e;n+=1)t[n*4+0]=-1,t[n*4+1]=99999;pe={matCount:e,reactionCount:0,reactions:[],data:t}}let Y=xp({rigidBodySpecs:t,freeFluidParticles:n,materialTable:fe}),me=Y.bodyCount,he=Y.particleCount,ge=Y.materialTable.count,_e=Y.maxParticleRadius,ve=Math.max(.14,_e*3.15),X=Math.max(1,u[0]-l[0]+ve*2),ye=Math.max(1,u[1]-l[1]+ve*2),be=Math.max(1,u[2]-l[2]+ve*2),xe=ve,Z=Math.max(4,Math.ceil(X/xe)),Se=Math.max(4,Math.ceil(ye/xe)),Ce=Math.max(4,Math.ceil(be/xe));for(;Z*Se*Ce>13e4;)xe*=1.12,Z=Math.max(4,Math.ceil(X/xe)),Se=Math.max(4,Math.ceil(ye/xe)),Ce=Math.max(4,Math.ceil(be/xe));let we=Z*Se*Ce,Te=[l[0]-ve,l[1]-ve,l[2]-ve],Ee=o({epochId:J,epochGeneration:1,stages:[vp,uf],requiredStageOrder:[vp.id,uf.id],requireExtendedMetadata:!0,requireCanonicalSsAuthority:!0}),et=D({chartId:0,globalBaseLevel:0,localMinLevel:0,localMaxLevel:2,referenceSpacingM:xe,localBaseSpacingM:xe,originInParentUnits:Te,label:`${J}-ss-chart`}),Q={enableBoxBounds:!!f,gravity:[...p],boxMin:[...l],boxMax:[...u],contactOmega:m,contactSolver:lf(h,cf.PPF),executionSchedule:om(g,`auto`),enableContactEvents:!!E,ppfIterations:Math.max(1,Math.min(24,Math.trunc(mp(_)??8))),ppfBarrierGap:Math.max(.004,Math.min(.12,mp(v)??.016)),ppfStiffnessScale:Math.max(.1,Math.min(10,mp(x)??1)),ppfFrictionScale:Math.max(0,Math.min(2.5,mp(S)??1)),sphSoundSpeed:N,sphViscScale:P,sphTensionScale:F,shockEosGain:L,capillaryWettingGain:R,emCoilCurrentA:z,emFreqHz:B,emCoilPos:[...ee],emCoilRadius:H,thermalGain:U,fractureGain:W,reactionGain:te,waterBathThermal:!!ne,waterBathChemical:G==null?null:!!G,bathConvectionNu:Math.max(1,Number(re)||6.5),dragLinear:ie,maxSpeed:ae,fourierScale:Math.max(.01,Number(oe)||1),floorTempK:se,ceilingTempK:ce,ambientTempK:le,floorHeatGain:ue,spherePos:[...K],spherePrevPos:[...K],sphereVel:[0,0,0],sphereRadius:q,sphereTempK:de},tt=[c(0,`uniform`),c(1,`read-only-storage`),c(2,`read-only-storage`),c(3,`storage`),c(4,`storage`)],nt=I(e,{cacheKey:`ulg-hybrid-clear-active-sse1.v1`,label:`${J}-clear-active`,code:wp,entryPoint:`clear_active_counters`,bindings:tt}),rt=I(e,{cacheKey:`ulg-hybrid-scatter-world-sse1.v1`,label:`${J}-scatter-world`,code:wp,entryPoint:`scatter_world_parts`,bindings:tt}),it=I(e,{cacheKey:`ulg-hybrid-sph-dens-sse1.v2`,label:`${J}-sph-dens`,code:Tp,entryPoint:`sph_density_pressure`,bindings:[c(0,`uniform`),c(1,`read-only-storage`),c(2,`read-only-storage`),c(3,`read-only-storage`),c(4,`read-only-storage`),c(5,`storage`),c(6,`read-only-storage`)]}),at=I(e,{cacheKey:`ulg-hybrid-coupled-forces-sse1.v2`,label:`${J}-coupled-forces`,code:Ep,entryPoint:`solve_coupled_forces`,bindings:[c(0,`uniform`),c(1,`read-only-storage`),c(2,`read-only-storage`),c(3,`read-only-storage`),c(4,`read-only-storage`),c(5,`read-only-storage`),c(6,`read-only-storage`),c(7,`storage`)]}),ot=I(e,{cacheKey:`ulg-hybrid-capillary-wetting-sse1.v2`,label:`${J}-capillary-wetting`,code:em,entryPoint:`solve_capillary_wetting`,bindings:[c(0,`uniform`),c(1,`read-only-storage`),c(2,`read-only-storage`),c(3,`read-only-storage`),c(4,`read-only-storage`),c(5,`storage`),c(6,`read-only-storage`)]}),st=I(e,{cacheKey:`ulg-hybrid-chem-rxn-sse1.v2`,label:`${J}-chem-rxn`,code:tm,entryPoint:`evaluate_chemical_reactions`,bindings:[c(0,`uniform`),c(1,`read-only-storage`),c(2,`read-only-storage`),c(3,`read-only-storage`),c(4,`read-only-storage`),c(5,`read-only-storage`),c(6,`storage`),c(7,`storage`)]}),ct=[c(0,`uniform`),c(1,`read-only-storage`),c(2,`storage`),c(3,`storage`),c(4,`storage`),c(5,`read-only-storage`)],lt=I(e,{cacheKey:`ulg-hybrid-update-parts-sse1.v1`,label:`${J}-update-parts`,code:nm,entryPoint:`update_particles_and_phase`,bindings:ct}),ut=I(e,{cacheKey:`ulg-hybrid-integrate-bodies-sse1.v1`,label:`${J}-integrate-bodies`,code:nm,entryPoint:`integrate_rigid_bodies`,bindings:ct}),dt=I(e,{cacheKey:`ulg-hybrid-integrate-bodies-dry-ppf.v1`,label:`${J}-integrate-bodies-dry-ppf`,code:rm,entryPoint:`integrate_rigid_bodies_dry_ppf`,bindings:[c(0,`uniform`),c(1,`storage`)]}),ft=[c(0,`uniform`),c(1,`read-only-storage`),c(2,`storage`),c(3,`storage`)],pt=I(e,{cacheKey:`ulg-hybrid-reset-substep-snapshots.v1`,label:`${J}-reset-substep-snaps`,code:im,entryPoint:`reset_substep_snapshots`,bindings:ft}),mt=I(e,{cacheKey:`ulg-hybrid-snapshot-bodies-slot.v1`,label:`${J}-substep-snap-slot`,code:im,entryPoint:`snapshot_bodies_slot`,bindings:ft}),ht=I(e,{cacheKey:`ulg-hybrid-advance-substep-snapshot-slot.v1`,label:`${J}-advance-substep-snap-slot`,code:im,entryPoint:`advance_substep_snapshot_slot`,bindings:ft}),gt=I(e,{cacheKey:`ulg-hybrid-telemetry-sse1.v1`,label:`${J}-telemetry`,code:am,entryPoint:`reduce_telemetry`,bindings:[c(0,`uniform`),c(1,`read-only-storage`),c(2,`read-only-storage`),c(3,`read-only-storage`),c(4,`read-only-storage`),c(5,`storage`),c(6,`read-only-storage`)]}),_t=Math.max(16777216,Number(e.limits?.maxStorageBufferBindingSize)||0x8000000),vt=(e,t)=>Math.min(_t,Math.max(t,e)),yt=e.createBuffer({label:`${J}-params`,size:256,usage:_p.UNIFORM|_p.COPY_DST}),bt=e.createBuffer({label:`${J}-mat-lut`,size:vt(Y.materialTable.data.byteLength,128),usage:_p.STORAGE|_p.COPY_DST}),xt=e.createBuffer({label:`${J}-rxn-lut`,size:vt(pe.data.byteLength,16),usage:_p.STORAGE|_p.COPY_DST}),St=e.createBuffer({label:`${J}-bodies`,size:vt(Y.bodiesData.byteLength,128),usage:_p.STORAGE|_p.COPY_DST|_p.COPY_SRC}),Ct=e.createBuffer({label:`${J}-local-parts`,size:vt(Y.localPartData.byteLength,32),usage:_p.STORAGE|_p.COPY_DST|_p.COPY_SRC}),wt=e.createBuffer({label:`${J}-world-parts`,size:vt(Y.worldPartData.byteLength,48),usage:_p.STORAGE|_p.VERTEX|_p.COPY_DST|_p.COPY_SRC}),Tt=e.createBuffer({label:`${J}-sph-state`,size:vt(he*16,16),usage:_p.STORAGE}),Et=e.createBuffer({label:`${J}-part-wrench`,size:vt(he*48,48),usage:_p.STORAGE}),en=e.createBuffer({label:`${J}-active-cnt`,size:32,usage:_p.STORAGE|_p.COPY_DST}),tn=e.createBuffer({label:`${J}-tel`,size:64,usage:_p.STORAGE|_p.COPY_SRC}),nn=e.createBuffer({label:`${J}-tel-read`,size:64,usage:_p.MAP_READ|_p.COPY_DST}),rn=j?Math.max(1,Math.min(64,Math.trunc(mp(M)??24))):0,an=Math.max(128,Math.max(1,me)*128),on=rn>0?e.createBuffer({label:`${J}-substep-snaps`,size:vt(rn*an,128),usage:_p.STORAGE|_p.COPY_SRC}):null,sn=rn>0?e.createBuffer({label:`${J}-substep-snap-meta`,size:16,usage:_p.STORAGE|_p.COPY_SRC|_p.COPY_DST}):null;sn&&e.queue.writeBuffer(sn,0,new Uint32Array([0,rn,0,0]));let cn=null,ln=null,un=null,dn=null,fn=null;e.queue.writeBuffer(bt,0,Y.materialTable.data),e.queue.writeBuffer(xt,0,pe.data),e.queue.writeBuffer(St,0,Y.bodiesData),e.queue.writeBuffer(Ct,0,Y.localPartData),e.queue.writeBuffer(wt,0,Y.worldPartData),e.queue.writeBuffer(en,0,new Uint32Array(8));let pn=b(e,{label:`${J}-particles-ss`,chart:et,level:0,domainMinM:Te,domainMaxM:[u[0]+ve,u[1]+ve,u[2]+ve],cellSizeM:xe,tileDims:[Z,Se,Ce],entityBuf:wt,entityCount:he,entityCapacity:Math.max(1,he),entityStrideFloats:12,posFloatOffset:0,ingestionMode:T.POINTS,activeFilter:V.ALWAYS}),mn=d(e,{layout:nt.bindGroupLayout,label:`${J}-bg-cs`,entries:[{binding:0,resource:{buffer:yt}},{binding:1,resource:{buffer:St}},{binding:2,resource:{buffer:Ct}},{binding:3,resource:{buffer:wt}},{binding:4,resource:{buffer:en}}]}),hn=d(e,{layout:it.bindGroupLayout,label:`${J}-bg-sph`,entries:[{binding:0,resource:{buffer:yt}},{binding:1,resource:{buffer:bt}},{binding:2,resource:{buffer:Ct}},{binding:3,resource:{buffer:wt}},{binding:4,resource:{buffer:pn.directoryBuf}},{binding:5,resource:{buffer:Tt}},{binding:6,resource:{buffer:en}}]}),gn=d(e,{layout:at.bindGroupLayout,label:`${J}-bg-forces`,entries:[{binding:0,resource:{buffer:yt}},{binding:1,resource:{buffer:bt}},{binding:2,resource:{buffer:St}},{binding:3,resource:{buffer:Ct}},{binding:4,resource:{buffer:wt}},{binding:5,resource:{buffer:pn.directoryBuf}},{binding:6,resource:{buffer:Tt}},{binding:7,resource:{buffer:Et}}]}),_n=d(e,{layout:ot.bindGroupLayout,label:`${J}-bg-capillary`,entries:[{binding:0,resource:{buffer:yt}},{binding:1,resource:{buffer:bt}},{binding:2,resource:{buffer:Ct}},{binding:3,resource:{buffer:wt}},{binding:4,resource:{buffer:pn.directoryBuf}},{binding:5,resource:{buffer:Et}},{binding:6,resource:{buffer:en}}]}),vn=Math.max(.35,_e*2.5);for(let e=0;e<me;e+=1){let t=e*32,n=Math.round(Y.bodiesData[t+21]),r=Y.bodiesData[t+26]||.28,i=Y.bodiesData[t+19]||r,a=i;n===0?a=r*1.7321:n===1?a=r*1.4143:n===2?a=r:n===3?a=r*2.13:n>=4&&n<=9&&(a=r*2.06),vn=Math.max(vn,a,i,r)}let yn=Array.isArray(r)&&r.length>0?fp(e,{bodiesBuf:St,bodyCount:me,jointSpecs:r,bodiesData:Y.bodiesData,bodyStride:32,iterations:i,label:`${J}-joints`}):null,bn=Ef(e,{bodiesBuf:St,localPartBuf:Ct,worldPartBuf:wt,matLutBuf:bt,particleDirectoryBuf:pn.directoryBuf,scaleChart:et,activeCntBuf:en,jointsBuf:yn?.getResidentJointsBuffer()||null,jointCount:yn?.jointCount||0,bodyCount:me,particleCount:he,matCount:ge,maxBodyBoundRadius:vn,boxMin:l,boxMax:u,pGridOrigin:Te,pCellSize:xe,pGridX:Z,pGridY:Se,pGridZ:Ce,iterations:Q.ppfIterations,barrierGap:Q.ppfBarrierGap,stiffnessScale:Q.ppfStiffnessScale,frictionScale:Q.ppfFrictionScale,maxContacts:C,maxCandidatePairs:w,enableContactEvents:Q.enableContactEvents,maxContactEvents:A,label:`${J}-ppf`}),xn=d(e,{layout:st.bindGroupLayout,label:`${J}-bg-rxn`,entries:[{binding:0,resource:{buffer:yt}},{binding:1,resource:{buffer:bt}},{binding:2,resource:{buffer:xt}},{binding:3,resource:{buffer:Ct}},{binding:4,resource:{buffer:wt}},{binding:5,resource:{buffer:pn.directoryBuf}},{binding:6,resource:{buffer:Et}},{binding:7,resource:{buffer:en}}]}),Sn=d(e,{layout:lt.bindGroupLayout,label:`${J}-bg-int`,entries:[{binding:0,resource:{buffer:yt}},{binding:1,resource:{buffer:bt}},{binding:2,resource:{buffer:St}},{binding:3,resource:{buffer:Ct}},{binding:4,resource:{buffer:wt}},{binding:5,resource:{buffer:Et}}]}),Cn=d(e,{layout:dt.bindGroupLayout,label:`${J}-bg-int-dry`,entries:[{binding:0,resource:{buffer:yt}},{binding:1,resource:{buffer:St}}]}),wn=on&&sn?d(e,{layout:mt.bindGroupLayout,label:`${J}-bg-substep-snaps`,entries:[{binding:0,resource:{buffer:yt}},{binding:1,resource:{buffer:St}},{binding:2,resource:{buffer:on}},{binding:3,resource:{buffer:sn}}]}):null,Tn=d(e,{layout:gt.bindGroupLayout,label:`${J}-bg-tel`,entries:[{binding:0,resource:{buffer:yt}},{binding:1,resource:{buffer:St}},{binding:2,resource:{buffer:Ct}},{binding:3,resource:{buffer:wt}},{binding:4,resource:{buffer:en}},{binding:5,resource:{buffer:tn}},{binding:6,resource:{buffer:bt}}]}),En=Math.max(1,Math.ceil(he/64)),er=Math.max(1,Math.ceil(Math.max(1,me)/64)),tr=!1;for(let e=0;e<me;e+=1){let t=e*32;if((Y.bodiesData[t+25]??1)<=.999){tr=!0;break}}if(!tr)for(let e=0;e<he;e+=1){let t=e*12,n=Math.round(Y.worldPartData[t+11]||0),r=Y.worldPartData[t+9]||0,i=Y.worldPartData[t+10]||0;if(n!==0||r>.001||i>.001){tr=!0;break}}let nr=!1,rr=0,ir=0,ar=!1,or=!1,sr=null,cr=Object.freeze({schema:hp,stepIndex:0,simTime:0,bodyCount:me,intactBodyCount:me,particleCount:he,rigidParticleCount:Y.rigidParticleCount,sphLiquidCount:Y.freeParticleCount,fracturedCount:0,vaporCount:0,reactionEventCount:0,kineticEnergy:0,avgTempK:293.15,linearMomentum:Object.freeze([0,0,0]),hotLightPos:Object.freeze([0,0,0]),hotLightTempK:0,cellCount:we,contactSolver:Q.contactSolver,ppfIterations:Q.ppfIterations,ppfBarrierGap:Q.ppfBarrierGap,accuracyTier:y.TIER_2_REPRESENTATIVE_EFFECTIVE,scientificValidation:!1});function lr(){return pe.reactionCount<=0?0:Q.waterBathChemical===null?Q.reactionGain:Q.waterBathChemical?Q.reactionGain>0?Q.reactionGain:1:0}function ur(){return sm({requestedSchedule:Q.executionSchedule,contactSolver:Q.contactSolver,bodyCount:me,freeParticleCount:Y.freeParticleCount,thermalGain:Q.thermalGain,fractureGain:Q.fractureGain,reactionGain:Q.reactionGain,bathChemGain:lr(),capillaryWettingGain:Q.capillaryWettingGain,shockEosGain:Q.shockEosGain,emCoilCurrentA:Q.emCoilCurrentA,sphereRadius:Q.sphereRadius,hasInitialHotOrDissolvedBodies:tr,coupledWorkTriggered:nr})}function dr(t,{recordContactEvents:n=Q.enableContactEvents}={}){let r=new ArrayBuffer(256);new Uint32Array(r,0,8).set([me,he,Z,Se,Ce,we,ge,rr]);let i=lr();new Float32Array(r,32,52).set([t,Q.contactOmega,ve,Q.sphSoundSpeed,Q.thermalGain,Q.fractureGain,Q.dragLinear,Q.maxSpeed,Q.gravity[0],Q.gravity[1],Q.gravity[2],+!!Q.enableBoxBounds,Q.boxMin[0],Q.boxMin[1],Q.boxMin[2],Q.sphViscScale,Q.boxMax[0],Q.boxMax[1],Q.boxMax[2],Q.sphTensionScale,Te[0],Te[1],Te[2],1/xe,Q.spherePos[0],Q.spherePos[1],Q.spherePos[2],Q.sphereRadius,Q.sphereVel[0],Q.sphereVel[1],Q.sphereVel[2],Q.sphereTempK,Q.floorTempK,Q.ambientTempK,Q.floorHeatGain,pe.reactionCount>0?Q.reactionGain:0,+!!Q.waterBathThermal,i,Q.waterBathThermal?Q.bathConvectionNu:1,Q.ceilingTempK,Q.shockEosGain,Q.capillaryWettingGain,Q.emCoilCurrentA,Q.emFreqHz,Q.emCoilPos[0],Q.emCoilPos[1],Q.emCoilPos[2],Q.emCoilRadius,Q.fourierScale,+(Q.contactSolver===cf.PPF),0,0]),e.queue.writeBuffer(yt,0,r),pn.writeParams({chartOrigin:[Q.boxMin[0]-ve,Q.boxMin[1]-ve,Q.boxMin[2]-ve],tileMin:[0,0,0]}),Q.contactSolver===cf.PPF&&bn.writeParams(t,Q,{baseSimTimeS:ir,recordContactEvents:!!n})}function fr(e,{dt:t=1/240,substeps:n=4,readTelemetry:r=!1,recordSubstepSnapshots:i=!1,recordContactEvents:a=null,clearContactEvents:o=!0}={}){if(ar||he===0||!e)return{stepIndex:rr,simTime:ir,substepsRun:0,doTel:!1,schedule:ur(),usedSubstepSnapshots:!1,usedContactEvents:!1};let s=Math.max(1,Math.min(24,Math.trunc(n))),c=Math.max(1e-4,Math.min(.012,Number(t)||1/240)),l=a===null?!!Q.enableContactEvents:!!a,u=!!(i&&wn&&me>0),d=ur(),f=d.specialized,p=!(!r||or||nn.mapState!==`unmapped`);dr(c,{recordContactEvents:l});let m=e.beginComputePass({label:`${J}-pass`});l&&o&&Q.contactSolver===cf.PPF&&bn.clearContactEventsInPass(m),u&&(m.setBindGroup(0,wn),m.setPipeline(pt.pipeline),m.dispatchWorkgroups(1));for(let e=0;e<s;e+=1){let e=Q.contactSolver===cf.PPF;f?(bn.encodePreStepSnapshot(m),m.setBindGroup(0,Cn),m.setPipeline(dt.pipeline),m.dispatchWorkgroups(er),bn.encodeSolveIntoPass(m,{skipFreeGrains:!0,recordContactEvents:l})):(m.setBindGroup(0,mn),m.setPipeline(nt.pipeline),m.dispatchWorkgroups(1),m.setPipeline(rt.pipeline),m.dispatchWorkgroups(En),pn.encodeBuildInPass(m),m.setBindGroup(0,hn),m.setPipeline(it.pipeline),m.dispatchWorkgroups(En),m.setBindGroup(0,gn),m.setPipeline(at.pipeline),m.dispatchWorkgroups(En),Q.capillaryWettingGain>.001&&(m.setBindGroup(0,_n),m.setPipeline(ot.pipeline),m.dispatchWorkgroups(En)),pe.reactionCount>0&&(Q.reactionGain>0||lr()>0)&&(m.setBindGroup(0,xn),m.setPipeline(st.pipeline),m.dispatchWorkgroups(En)),e&&bn.encodePreStepSnapshot(m),m.setBindGroup(0,Sn),m.setPipeline(lt.pipeline),m.dispatchWorkgroups(En),me>0&&(m.setPipeline(ut.pipeline),m.dispatchWorkgroups(er)),e&&bn.encodeSolveIntoPass(m,{skipFreeGrains:!1,recordContactEvents:l})),yn&&yn.encodeIntoPass(m,c),u&&(m.setBindGroup(0,wn),m.setPipeline(mt.pipeline),m.dispatchWorkgroups(er),m.setPipeline(ht.pipeline),m.dispatchWorkgroups(1)),rr+=1,ir+=c}return m.setBindGroup(0,mn),m.setPipeline(nt.pipeline),m.dispatchWorkgroups(1),m.setPipeline(rt.pipeline),m.dispatchWorkgroups(En),p&&(m.setBindGroup(0,Tn),m.setPipeline(gt.pipeline),m.dispatchWorkgroups(1)),m.end(),p&&e.copyBufferToBuffer(tn,0,nn,0,64),{stepIndex:rr,simTime:ir,substepsRun:s,doTel:p,schedule:d,usedSubstepSnapshots:u,usedContactEvents:l}}return Object.freeze({schema:hp,lawAdapter:vp,spatialAuthority:k.CANONICAL_SS_EPOCH,scaleChart:et,epochScheduler:Ee,get bodyCount(){return me},get particleCount(){return he},get jointCount(){return yn?.jointCount||0},get maxSubstepSnapshots(){return rn},get materialTable(){return Y.materialTable},get reactionTable(){return pe},get maxParticleRadius(){return _e},get stepIndex(){return rr},get simTime(){return ir},getStateParams:()=>({...Q,hotLightPos:cr.hotLightPos,hotLightTempK:cr.hotLightTempK}),getScheduleInfo:ur,notifyPhysicalStateMutation:function({coupledWork:e=!0}={}){e&&(nr=!0)},getResidentBodiesBuffer:()=>St,getResidentLocalParticlesBuffer:()=>Ct,getResidentWorldParticlesBuffer:()=>wt,getResidentMaterialLutBuffer:()=>bt,getResidentSphStateBuffer:()=>Tt,getResidentSpatialDirectoryBuffer:()=>pn.directoryBuf,getResidentJointsBuffer:()=>yn?.getResidentJointsBuffer()||null,getSubstepSnapshotsBuffer:()=>on,getContactEventsBuffer:()=>bn?.getContactEventsBuffer()||null,getContactEventMetaBuffer:()=>bn?.getContactEventMetaBuffer()||null,getContactMetaBuffer:()=>bn?.getContactMetaBuffer()||null,getPairMetaBuffer:()=>bn?.getPairMetaBuffer()||null,setJointMotor:(e,t)=>yn?.setJointMotor(e,t),getTelemetry:()=>cr,setRuntimeParams:function(e={}){if(!e||typeof e!=`object`||Array.isArray(e))return;Array.isArray(e.gravity)&&(Q.gravity=[...e.gravity]),Array.isArray(e.boxMin)&&(Q.boxMin=[...e.boxMin]),Array.isArray(e.boxMax)&&(Q.boxMax=[...e.boxMax]),e.enableBoxBounds!==void 0&&(Q.enableBoxBounds=!!e.enableBoxBounds),Number.isFinite(Number(e.contactOmega))&&(Q.contactOmega=Number(e.contactOmega));let t=!1;if(e.contactSolver!==void 0){let n=lf(e.contactSolver,Q.contactSolver);n!==Q.contactSolver&&(t=!0),Q.contactSolver=n}e.executionSchedule!==void 0&&(Q.executionSchedule=om(e.executionSchedule,Q.executionSchedule)),e.enableContactEvents!==void 0&&(Q.enableContactEvents=!!e.enableContactEvents);let n=mp(e.ppfIterations);if(n!==null){let e=Math.max(1,Math.min(24,Math.trunc(n)));e!==Q.ppfIterations&&(t=!0),Q.ppfIterations=e}let r=mp(e.ppfBarrierGap);if(r!==null){let e=Math.max(.004,Math.min(.12,r));e!==Q.ppfBarrierGap&&(t=!0),Q.ppfBarrierGap=e}let i=mp(e.ppfStiffnessScale);i!==null&&(Q.ppfStiffnessScale=Math.max(.1,Math.min(10,i)));let a=mp(e.ppfFrictionScale);if(a!==null&&(Q.ppfFrictionScale=Math.max(0,Math.min(2.5,a))),t&&(cr=Object.freeze({...cr,contactSolver:Q.contactSolver,ppfIterations:Q.ppfIterations,ppfBarrierGap:Q.ppfBarrierGap})),Number.isFinite(Number(e.sphSoundSpeed))&&(Q.sphSoundSpeed=Number(e.sphSoundSpeed)),Number.isFinite(Number(e.sphViscScale))&&(Q.sphViscScale=Number(e.sphViscScale)),Number.isFinite(Number(e.sphTensionScale))&&(Q.sphTensionScale=Number(e.sphTensionScale)),Number.isFinite(Number(e.shockEosGain))&&(Q.shockEosGain=Math.max(0,Number(e.shockEosGain))),Number.isFinite(Number(e.capillaryWettingGain))&&(Q.capillaryWettingGain=Math.max(0,Number(e.capillaryWettingGain))),Number.isFinite(Number(e.emCoilCurrentA))&&(Q.emCoilCurrentA=Math.max(0,Number(e.emCoilCurrentA))),Number.isFinite(Number(e.emFreqHz))&&(Q.emFreqHz=Math.max(10,Number(e.emFreqHz))),Array.isArray(e.emCoilPos)&&(Q.emCoilPos=[...e.emCoilPos]),Number.isFinite(Number(e.emCoilRadius))&&(Q.emCoilRadius=Math.max(0,Number(e.emCoilRadius))),Number.isFinite(Number(e.thermalGain))&&(Q.thermalGain=Number(e.thermalGain)),Number.isFinite(Number(e.fourierScale))&&(Q.fourierScale=Math.max(.01,Number(e.fourierScale))),Number.isFinite(Number(e.fractureGain))&&(Q.fractureGain=Number(e.fractureGain)),Number.isFinite(Number(e.reactionGain))&&(Q.reactionGain=Number(e.reactionGain)),e.waterBathThermal!==void 0&&(Q.waterBathThermal=!!e.waterBathThermal),e.waterBathChemical!==void 0&&(Q.waterBathChemical=e.waterBathChemical===null?null:!!e.waterBathChemical),Number.isFinite(Number(e.bathConvectionNu))&&(Q.bathConvectionNu=Math.max(1,Number(e.bathConvectionNu))),Number.isFinite(Number(e.dragLinear))&&(Q.dragLinear=Number(e.dragLinear)),Number.isFinite(Number(e.floorTempK))&&(Q.floorTempK=Number(e.floorTempK)),Number.isFinite(Number(e.ceilingTempK))&&(Q.ceilingTempK=Number(e.ceilingTempK)),Number.isFinite(Number(e.ambientTempK))&&(Q.ambientTempK=Number(e.ambientTempK)),Number.isFinite(Number(e.floorHeatGain))&&(Q.floorHeatGain=Number(e.floorHeatGain)),Number.isFinite(Number(e.sphereRadius))&&(Q.sphereRadius=Number(e.sphereRadius)),Number.isFinite(Number(e.sphereTempK))&&(Q.sphereTempK=Number(e.sphereTempK)),Array.isArray(e.spherePos)){let t=Math.max(.001,Number(e.sphereDt)||1/60);Q.sphereVel=[(e.spherePos[0]-Q.spherePos[0])/t,(e.spherePos[1]-Q.spherePos[1])/t,(e.spherePos[2]-Q.spherePos[2])/t],Q.spherePrevPos=[...Q.spherePos],Q.spherePos=[...e.spherePos]}Array.isArray(e.sphereVel)&&(Q.sphereVel=[...e.sphereVel])},writeResidentState:function({bodiesData:t=null,worldPartData:n=null,localPartData:r=null,jointsData:i=null}={}){ar||(t&&e.queue.writeBuffer(St,0,t),n&&e.queue.writeBuffer(wt,0,n),r&&e.queue.writeBuffer(Ct,0,r),i&&yn?.getResidentJointsBuffer?.()&&e.queue.writeBuffer(yn.getResidentJointsBuffer(),0,i))},readSnapshot:async function(){if(ar||he===0)return{bodies:new Float32Array,worldParticles:new Float32Array,localParticles:new Float32Array};un||(un=e.createBuffer({label:`${J}-bodies-read`,size:vt(Y.bodiesData.byteLength,128),usage:_p.MAP_READ|_p.COPY_DST}),dn=e.createBuffer({label:`${J}-world-read`,size:vt(Y.worldPartData.byteLength,48),usage:_p.MAP_READ|_p.COPY_DST}),fn=e.createBuffer({label:`${J}-local-read`,size:vt(Y.localPartData.byteLength,32),usage:_p.MAP_READ|_p.COPY_DST}));let t=e.createCommandEncoder({label:`${J}-snapshot`});t.copyBufferToBuffer(St,0,un,0,Y.bodiesData.byteLength),t.copyBufferToBuffer(wt,0,dn,0,Y.worldPartData.byteLength),t.copyBufferToBuffer(Ct,0,fn,0,Y.localPartData.byteLength),e.queue.submit([t.finish()]),await Promise.all([un.mapAsync(_p.MAP_READ),dn.mapAsync(_p.MAP_READ),fn.mapAsync(_p.MAP_READ)]);let n=new Float32Array(un.getMappedRange().slice(0)),r=new Float32Array(dn.getMappedRange().slice(0)),i=new Float32Array(fn.getMappedRange().slice(0));try{un.unmap()}catch{}try{dn.unmap()}catch{}try{fn.unmap()}catch{}return{bodies:n,worldParticles:r,localParticles:i}},readSubstepSnapshots:async function(t=null){if(ar||!on||!sn||me===0)return Object.freeze({count:0,maxSlots:rn,overflowCount:0,slots:Object.freeze([])});ln||(ln=e.createBuffer({label:`${J}-substep-meta-read`,size:16,usage:_p.MAP_READ|_p.COPY_DST}),cn=e.createBuffer({label:`${J}-substep-snap-read`,size:on.size,usage:_p.MAP_READ|_p.COPY_DST}));let n=e.createCommandEncoder({label:`${J}-read-substep-snaps`});n.copyBufferToBuffer(sn,0,ln,0,16),n.copyBufferToBuffer(on,0,cn,0,on.size),e.queue.submit([n.finish()]),await Promise.all([ln.mapAsync(_p.MAP_READ),cn.mapAsync(_p.MAP_READ)]);let r=new Uint32Array(ln.getMappedRange(0,16)),i=Math.min(r[3],rn),a=t===null?i:Math.max(0,Math.min(i,Math.trunc(Number(t)||0))),o=r[2],s=me*32,c=new Float32Array(cn.getMappedRange(0,a*an)),l=Array(a);for(let e=0;e<a;e+=1)l[e]=c.slice(e*s,(e+1)*s);try{ln.unmap()}catch{}try{cn.unmap()}catch{}return Object.freeze({count:a,writtenCount:i,maxSlots:rn,overflowCount:o,slots:Object.freeze(l)})},readContactEvents:()=>bn.readContactEvents(),readDiagnostics:()=>bn.readDiagnostics(),encodeStep:fr,step:async function({dt:t=1/240,substeps:n=4,readTelemetry:r=!1,asyncTelemetry:i=!1,onTelemetry:a=null,commandEncoder:o=null,recordSubstepSnapshots:s=!1,recordContactEvents:c=null,clearContactEvents:l=!0}={}){if(ar||he===0||r&&!i&&sr&&(await sr.catch(()=>{}),ar))return cr;let u=!o,d=o||e.createCommandEncoder({label:`${J}-step-${rr}`}),f=fr(d,{dt:t,substeps:n,readTelemetry:r,recordSubstepSnapshots:s,recordContactEvents:c,clearContactEvents:l}),p=f.doTel,m=f.stepIndex,h=f.simTime;if(p&&(or=!0),!u)return cr;if(e.queue.submit([d.finish()]),p){let e=nn.mapAsync(_p.MAP_READ).then(()=>{if(!ar){let e=new Float32Array(nn.getMappedRange(0,64));if(cr=Object.freeze({schema:hp,stepIndex:m,simTime:h,bodyCount:me,intactBodyCount:Math.round(e[2]),particleCount:he,rigidParticleCount:Math.round(e[4]),sphLiquidCount:Math.round(e[5]),fracturedCount:Math.round(e[6]),vaporCount:Math.round(e[7]),reactionEventCount:Math.round(e[11]),kineticEnergy:e[0],avgTempK:e[1],linearMomentum:Object.freeze([e[8],e[9],e[10]]),hotLightPos:Object.freeze([e[12],e[13],e[14]]),hotLightTempK:e[15],cellCount:we,contactSolver:Q.contactSolver,ppfIterations:Q.ppfIterations,ppfBarrierGap:Q.ppfBarrierGap,accuracyTier:y.TIER_2_REPRESENTATIVE_EFFECTIVE,scientificValidation:!1}),typeof a==`function`)try{a(cr)}catch{}}try{nn.unmap()}catch{}}).catch(e=>{if(!i&&!ar&&e?.name!==`AbortError`)throw e}).finally(()=>{or=!1,sr===e&&(sr=null)});sr=e,i||await e}return cr},dispose:function(){if(!ar){ar=!0;try{bn?.dispose()}catch{}try{yn?.dispose()}catch{}try{pn?.dispose()}catch{}for(let e of[yt,bt,xt,St,Ct,wt,Tt,Et,en,tn,nn,on,sn,cn,ln,un,dn,fn])try{e?.destroy()}catch{}}}})}var lm=af===`peercompute.ulg.ppf-contact-solver-gpu.v1`,um=new WeakMap;function dm(e,t){let n=function(e){let t=e.rigidBodySpecs.length;if(e.maxContacts!==void 0)return e.maxContacts;let n=Math.min(262144,Math.max(2048,36*t));return!lm||e.label!==`road-spindles`||e.sphereRadius!==0||e.contactSolver!==`ppf`||e.freeFluidParticles?.length||t!==4&&t!==6?n:4*(6*t+t*(t-1)/2)}(t),r=cm(e,{...t,maxContacts:n});return um.set(r,{label:t.label,capacity:n}),r}function fm(e,t,n){let r=um.get(e),i=r&&e.getScheduleInfo().specialized;return e.encodeStep(i?function(e,t,n){if(!lm||!Number.isSafeInteger(n)||n<1||n>8192)return e;let r=Math.ceil(n/64),i=t+`-ppf-indirect-args`;return{beginComputePass(t){let n=e.beginComputePass(t);return{setPipeline:e=>n.setPipeline(e),setBindGroup:(...e)=>n.setBindGroup(...e),dispatchWorkgroups:(...e)=>n.dispatchWorkgroups(...e),dispatchWorkgroupsIndirect(e,t){return e.label===i&&t===0&&e.size===16?n.dispatchWorkgroups(r):n.dispatchWorkgroupsIndirect(e,t)},end:()=>n.end()}}}}(t,r.label,r.capacity):t,n)}var pm=e=>(e%4-1.5)*18,mm=e=>(Math.floor(e/4)-1.5)*18;function hm(e){return Math.abs(e.x)<=.18&&Math.abs(e.z)<=.18}function gm(e){return Math.hypot(Math.max(0,Math.abs(e.x)-.18),Math.max(0,Math.abs(.1+e.y+.18)-.18),Math.max(0,Math.abs(e.z)-.18))<=.10400000000000001}function _m(e,t){let n=[],r=[];for(let e=0;e<13;e++){n.push({shapeId:2,materialKey:ii,mass:50,position:[pm(e),.1,mm(e)],angularDrag:0,linearDrag:0,renderScale:.1,particles:[{radius:.1,mass:1,localPos:[0,0,0]}]},{shapeId:0,materialKey:ni,mass:0,isStatic:!0,position:[pm(e),-.18,mm(e)],renderScale:.18,particles:[{radius:.18,mass:1,localPos:[0,0,0]}]});for(let t=0;t<4;t++)r.push({type:ap.SPRING_DAMPER,bodyA:2*e,bodyB:-1,anchorA:[0,0,0],anchorB:[pm(e),.1,mm(e)+.5],restLength:.5})}let i={materialTable:fi(t,[ii,ni]),rigidBodySpecs:n,jointSpecs:r},{bodiesData:a}=xp(i),{data:o}=up(r,a,32),s=dm(e,{...i,label:`road-rider-support`,boxMin:[-37,-10,-37],boxMax:[37,10,37],gravity:[0,-9.81,0],thermalGain:0,waterBathThermal:!1,fractureGain:0,sphereRadius:0,dragLinear:0,maxSpeed:160,contactSolver:`ppf`,ppfIterations:4,ppfBarrierGap:.001,jointIterations:1}),c=e.createCommandEncoder();fm(s,c,{dt:1/240,substeps:1}),e.queue.submit([c.finish()]);let l=a.byteLength+o.byteLength,u=e.createBuffer({label:`road-rider-support-poses`,size:l,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),d=s.getResidentBodiesBuffer(),f=s.getResidentJointsBuffer(),p=!1;return{solve:async function(t,n,r){for(let i=0;i<t.length&&!p;i+=13){let c=t.slice(i,i+13);for(let e=c.length;e<13;e++){a.set([pm(e),.1,mm(e)],e*2*32),a.fill(0,e*2*32+8,e*2*32+11);for(let t=0;t<4;t++)o[24*(4*e+t)+23]=1}for(let[e,{offset:t,velocity:r,inertia:i,links:s}]of c.entries()){let c=e*2*32;a.set([pm(e)+t.x,.1+t.y,mm(e)+t.z,i],c),a.set([r.x*i,r.y*i,r.z*i],c+8),a[c+27]=i;for(let[t,r]of s.entries()){let i=24*(4*e+t);o[i+7]=r.k,o.set([pm(e)+r.anchor.x,.1+r.anchor.y,mm(e)+r.anchor.z,r.limit*n],i+8),o[i+15]=r.length,o[i+22]=r.damping,o[i+23]=Number(r.broken)}}e.queue.writeBuffer(d,0,a),e.queue.writeBuffer(f,0,o);let l=e.createCommandEncoder();if(fm(s,l,{dt:n,substeps:r}),l.copyBufferToBuffer(d,0,u,0,a.byteLength),l.copyBufferToBuffer(f,0,u,a.byteLength,o.byteLength),e.queue.submit([l.finish()]),await u.mapAsync(GPUMapMode.READ),p)return;try{let e=new Float32Array(u.getMappedRange());for(let[t,n]of c.entries()){let r=t*2*32;n.offset.set(e[r]-pm(t),e[r+1]-.1,e[r+2]-mm(t)),n.velocity.fromArray(e,r+8).divideScalar(n.inertia);for(let r=0;r<4;r++)n.links[r].broken=e[a.length+24*(4*t+r)+23]>.5}}finally{u.unmap()}}},dispose(){p=!0,u.destroy(),s.dispose()}}}var vm=e=>!!(e?.crash&&(e.wipeoutTimer||e.dead||e.wrecked)),ym=(...e)=>new X(...e),bm=ym();function xm(e,t){for(let n of t.particles){bm.fromArray(n.localPos).applyQuaternion(t.quat).add(t.pos);let r=e.road?.at(bm.z,bm.x);if(bm.y-(r?.height||0)<=(n.radius+.004)*Math.hypot(1,r?.dx||0,r?.dz??-Math.tan(r?.pitch||0)))return!0}return!1}function Sm(e,t,{base:n,inv:r,offset:i}){let a=e.crash,o=e.bike,{frame:s,pelvis:c}=a.poses,l=a.road?.mapped?a.road.locate(n):$(t,a.startS-n.z,a.startX+n.x),u=new W().setFromQuaternion(s.quat,`YXZ`);o.heading=-u.y-(a.road?.mapped?l.yaw:0),o.pitch=u.x+(a.road?0:l.pitch),e.rollRad=u.z;let d=s.omega.clone().applyAxisAngle(ym(0,1,0),-u.y);o.pitchRate=d.x,o.rollRate=d.z/Math.cos(u.x),o.yawRate=-d.y-Math.sin(u.x)*o.rollRate,e.s=l.s,e.lateral=a.road?.mapped?l.lateral:a.startX+n.x,Object.assign(o,{ready:!0,lastS:e.s,lastLateral:e.lateral,worldX:l.x,worldZ:l.z,lastAir:0});let f=0,p=ym();for(let e of a.parts)bu[e.name]?.bit&o.damage.lost||(p.addScaledVector(e.vel,e.mass),f+=e.mass);p.divideScalar(f),a.road?.mapped&&p.applyAxisAngle(ym(0,1,0),l.yaw),e.lateralVel=p.x,e.speedMs=-p.z,o.vy=p.y,e.yAir=e.vyAir=0,e.pitchRad=o.pitch-Math.atan(l.slope*Math.cos(o.heading)+l.cross*Math.sin(o.heading)),o.heave=(a.road?.mapped?a.road.origin.y:a.road?$(t,a.startS,a.startX).y:l.y)+n.y-ef(e.rollRad);let m=c.pos.clone().sub(s.pos);o.support={offset:i,velocity:c.vel.clone().sub(s.vel).sub(s.omega.clone().cross(m)).applyQuaternion(r),broken:a.attachments.reduce((e,t)=>t.broken?e|t.spec.attachment:e,0),backend:a.backend};for(let e of[`front`,`rear`]){let t=o[e],i=a.poses[e],c=ym(...i.axis).applyQuaternion(i.quat),l=e===`front`,u=l?a.poses.slider:s;t.omega=-i.omega.clone().sub(u.omega).dot(c),c.applyQuaternion(r);let d=ym(0,1,0).applyEuler(i.rotation).applyQuaternion(i.quat).applyQuaternion(r),f=i.pos.clone().sub(n).applyQuaternion(r);if(l){let e=rl(o),n=Math.sqrt(1+e*e);o.steer=Math.atan2((c.z-e*c.y)/n,c.x)/n,o.steerRate=u.omega.clone().sub(s.omega).applyQuaternion(r).dot(ym(0,-1,-e))/(n*n);let i=al(-o.steer,e);d.applyQuaternion(i);let a=-t.arm+.036+e*(f.y-.34);f.z-=a;let l=f.y;f.y=0,f.applyQuaternion(i),f.y+=l}t.angle=Math.atan2(-d.z,d.y),t.travel=f.y-.34,t.y=o.heave+t.arm*Math.sin(o.pitch)+.34+t.travel,t.speedY=i.vel.y}}function Cm(e){return e.hasOcean?-1.5:e.world&&e.climate===`coast`?0:-1/0}function wm(e,t,n){let r=Cm(e);return Number.isFinite(r)?t.road?.mapped?r-t.road.origin.y-n.y:r-$(e,t.startS-n.z,t.startX+n.x).y+(t.road?.at(n.z,n.x)?.height||0)-n.y:-1/0}function Tm(e,t){return!t||!Number.isFinite(Cm(e))?!1:wm(e,t,t.poses.torso.pos)>0||!t.separations.has(`head`)&&wm(e,t,t.poses.head.pos)>-.1}var Em={dragon:{turns:41},iroha:{turns:32},stelvio:{turns:40},furka:{turns:26},cherohala:{turns:7},blueridge:{turns:14},diamonds:{turns:32},blackdragon:{turns:23},beartooth:{turns:13},chief:{turns:8},poudre:{turns:16},million:{turns:22},pikes:{turns:25},peak:{turns:6},arches:{turns:13},monument:{turns:0},coronado:{turns:26},yarnell:{turns:23},angeles:{turns:23},mulholland:{turns:20},bigsur:{turns:23},skaggs:{turns:29},tioga:{turns:13},ebbets:{turns:21},cascades:{turns:5},spiral:{turns:19},needles:{turns:24},kanc:{turns:9},hawk:{turns:10},storm:{turns:22},hana:{turns:16},cabot:{turns:4},icefields:{turns:1},seatosky:{turns:5},duffey:{turns:17},ens:{turns:32},graciosa:{turns:41},libertadores:{turns:12},siete:{turns:8},losalta:{turns:10},susten:{turns:23},grimsel:{turns:26},gotthard:{turns:45},bernina:{turns:30},sanber:{turns:34},pordoi:{turns:48},sella:{turns:36},gardena:{turns:46},falzarego:{turns:33},amalfi:{turns:50},futa:{turns:18},glockner:{turns:27},silvretta:{turns:42},nockalm:{turns:18},timmels:{turns:21},galibier:{turns:42},telegraphe:{turns:31},bonette:{turns:34},turini:{turns:44},roset:{turns:18},tourmalet:{turns:52},pour:{turns:26},blackforest:{turns:10},rossfeld:{turns:13},ronda:{turns:25},tossa:{turns:37},toses:{turns:36},pyrenees:{turns:18},douro:{turns:3},estrela:{turns:20},applecross:{turns:30},glencoe:{turns:12},cat:{turns:10},snake:{turns:11},blackmountain:{turns:19},snaefell:{turns:7},troll:{turns:32},geiranger:{turns:23},trans:{turns:21},transalp:{turns:43},adriatic:{turns:17},vrsic:{turns:61},kotor:{turns:55},tizi:{turns:12},chapman:{turns:27},frans:{turns:20},longtom:{turns:8},hafeet:{turns:26},jais:{turns:30},hakone:{turns:13},venus:{turns:7},bandai:{turns:27},aso:{turns:11},hai:{turns:26},oxley:{turns:23},gillies:{turns:35},ocean:{turns:39},glorious:{turns:10},crown:{turns:21},takaka:{turns:42},seward:{turns:24},turnagain:{turns:15},sterling:{turns:35},kenai:{turns:72},pacific:{turns:8,low:2,high:30,gain:170,bend:94},sierra:{turns:8,low:-18,high:18,gain:215,bend:117},redwood:{turns:10,low:-16,high:16,gain:195,bend:114}},eh=[...mi.values(),...ca.map(e=>({...ua[e],classic:!0,region:`Classic`,climate:{pacific:`coast`,redwood:`forest`,sierra:`desert`}[e]}))].map(e=>({...e,...Em[e.id]})),th=e=>e.classic?ia:na(e);function nh(e,t){return e.turns-t.turns||e.bend-t.bend||e.lengthM-t.lengthM||e.id.localeCompare(t.id)}var rh=eh.reduce((e,t)=>nh(e,t)<=0?e:t),ih=e=>e.turns+(e.turns===1?` turn`:` turns`),ah=e=>e.turns<10?`Easy`:e.turns<25?`Moderate`:e.turns<40?`Hard`:`Expert`;async function oh(e){if(e.length>262144)throw RangeError(`Field exceeded the pose budget`);let t=new Blob([e]).stream().pipeThrough(new CompressionStream(`deflate`)),n=await new Response(t).arrayBuffer();if(n.byteLength>56e3)throw RangeError(`Compressed field exceeded the transport budget`);return n}async function sh(e){if(!(e instanceof ArrayBuffer)||e.byteLength>56e3)throw RangeError(`Invalid field packet`);let t=new Blob([e]).stream().pipeThrough(new DecompressionStream(`deflate`)).getReader(),n=new TextDecoder(`utf-8`,{fatal:!0}),r=0,i=``;try{for(;;){let{done:e,value:a}=await t.read();if(e)return i+n.decode();if((r+=a.byteLength)>262144)throw RangeError(`Field exceeded the pose budget`);i+=n.decode(a,{stream:!0})}}finally{await t.cancel().catch(()=>{})}}var ch=(e,t)=>typeof e!=`number`||!Number.isFinite(e)?t:Math.max(1,Math.min(60,e)),lh={snapshotHz:20,commandHz:30,keepaliveMs:1e3,maxEventsPerTick:20,eventRetryMs:500,eventRetryMax:5,reliableEventTypes:[],reconnectStallMs:8e3,reconnectBackoffMs:5e3,snapshotsRequireAuthority:!1,snapshotTopic:null,commandTopic:null,eventTopic:null},uh=512,dh=256,fh=2048,ph=class{constructor(e,t={}){this.adapter=e,this.stateProviders=new Map,this.commandProviders=new Map,this.eventQueue=[],this.pendingReliableEvents=new Map,this.seenReliableEventIds=new Set,this.reliabilityStats={sent:0,acked:0,dropped:0},this.snapshotHandlers=[],this.commandHandlers=[],this.eventHandlers=[],this.seq={snapshot:0,command:0,event:0},this.lastSnapshotAt=-1/0,this.lastCommandAt=-1/0,this.lastEventAt=-1/0,this.lastRxAt=0,this.lastTxAt=0,this.lastReconnectAt=-1/0,this.stateDirty=!0,this.authorityId=null,this.configure(t)}configure(e={}){let t=Number.isFinite(e.eventRetryMs)?e.eventRetryMs:lh.eventRetryMs,n=Number.isFinite(e.eventRetryMax)?e.eventRetryMax:lh.eventRetryMax;this.profile={...lh,...e,snapshotHz:ch(e.snapshotHz,lh.snapshotHz),commandHz:ch(e.commandHz,lh.commandHz),eventRetryMs:Math.max(0,t),eventRetryMax:Math.max(1,n),reliableEventTypes:Array.isArray(e.reliableEventTypes)?e.reliableEventTypes:lh.reliableEventTypes},this.snapshotIntervalMs=Math.round(1e3/this.profile.snapshotHz),this.commandIntervalMs=Math.round(1e3/this.profile.commandHz);let r=Math.max(this.profile.snapshotHz,this.profile.commandHz);this.tickIntervalMs=Math.max(10,Math.round(1e3/r))}getProfile(){return{...this.profile}}getTickIntervalMs(){return this.tickIntervalMs}setAuthority(e){this.authorityId=e||null}getAuthority(){return this.authorityId}registerStateProvider(e,t={}){let n=t.id||`state-${Math.random().toString(36).slice(2)}`;return this.stateProviders.set(n,{fn:e,options:t}),n}registerCommandProvider(e,t={}){let n=t.id||`cmd-${Math.random().toString(36).slice(2)}`;return this.commandProviders.set(n,{fn:e,options:t}),n}unregisterStateProvider(e){this.stateProviders.delete(e)}unregisterCommandProvider(e){this.commandProviders.delete(e)}addSnapshotHandler(e){return typeof e==`function`?(this.snapshotHandlers.push(e),()=>{let t=this.snapshotHandlers.indexOf(e);t!==-1&&this.snapshotHandlers.splice(t,1)}):()=>{}}addCommandHandler(e){return typeof e==`function`?(this.commandHandlers.push(e),()=>{let t=this.commandHandlers.indexOf(e);t!==-1&&this.commandHandlers.splice(t,1)}):()=>{}}addEventHandler(e){return typeof e==`function`?(this.eventHandlers.push(e),()=>{let t=this.eventHandlers.indexOf(e);t!==-1&&this.eventHandlers.splice(t,1)}):()=>{}}markStateDirty(){this.stateDirty=!0}queueEvent(e,t={}){let n=Date.now(),r=t.reliable||t.critical,i=t.id||`evt-${n}-${Math.random().toString(36).slice(2,8)}`;if(r){if(!this.pendingReliableEvents.has(i)){if(this.pendingReliableEvents.size>=dh){let e=this.pendingReliableEvents.keys().next().value;e!==void 0&&(this.pendingReliableEvents.delete(e),this.reliabilityStats.dropped+=1)}this.pendingReliableEvents.set(i,{id:i,payload:e,options:t,createdAt:n,lastSentAt:0,attempts:0,nextSendAt:0})}return i}return this.eventQueue.length>=uh&&this.eventQueue.shift(),this.eventQueue.push({id:i,payload:e,options:t,reliable:!1}),i}recordRx(e=Date.now()){this.lastRxAt=e}recordTx(e=Date.now()){this.lastTxAt=e}handleMessage(e,t){if(!e||typeof e.type!=`string`||!e.type.startsWith(`pc-`))return!1;if(this.adapter?.isInScope&&!this.adapter.isInScope(e)||e.target&&this.adapter?.getPeerId&&e.target!==this.adapter.getPeerId())return!0;if(this.recordRx(Date.now()),e.type===`pc-snapshot`){for(let n of[...this.snapshotHandlers])try{n(t,e)}catch{}return!0}if(e.type===`pc-command`){for(let n of[...this.commandHandlers])try{n(t,e)}catch{}return!0}if(e.type===`pc-ack`){let t=e?.payload?.eventIds;if(Array.isArray(t)){let e=0;t.forEach(t=>{this.pendingReliableEvents.delete(t)&&(e+=1)}),this.reliabilityStats.acked+=e}return!0}if(e.type===`pc-event`){let n=Array.isArray(e.payload)?e.payload:null,r=e;if(n){let i=[];for(let e of n){if(e?.reliable&&e?.id){let n=`${t||``}:${e.id}`;if(this.seenReliableEventIds.has(n))continue;if(this.seenReliableEventIds.size>=fh){let e=this.seenReliableEventIds.values().next().value;e!==void 0&&this.seenReliableEventIds.delete(e)}this.seenReliableEventIds.add(n)}i.push(e)}r=i.length===n.length?e:{...e,payload:i}}if(!n||r.payload.length>0)for(let e of[...this.eventHandlers])try{e(t,r)}catch{}return this._ackReliableEvents(e,t),!0}return!0}tick(e=Date.now()){this._flushCommands(e),this._flushSnapshots(e),this._flushEvents(e),this._checkReconnect(e)}_buildHeader(e,t){return{type:e,seq:this.seq[e]++,ts:t,peerId:this.adapter?.getPeerId?.()||null,authorityId:this.authorityId||this.adapter?.getAuthority?.()||null,topologyId:this.adapter?.getTopologyId?.()||null,topologyType:this.adapter?.getTopologyType?.()||null}}_collectStatePayload(){let e=[];for(let[t,n]of this.stateProviders.entries())try{let r=n.fn();if(r==null)continue;e.push({id:t,data:r})}catch{}return e}_collectCommandPayload(){let e=[];for(let[t,n]of this.commandProviders.entries())try{let r=n.fn();if(r==null)continue;Array.isArray(r)?r.forEach(n=>e.push({id:t,data:n})):e.push({id:t,data:r})}catch{}return e}_flushSnapshots(e){if(this.stateProviders.size===0)return;let t=this.authorityId||this.adapter?.getAuthority?.()||null,n=this.adapter?.getPeerId?.()||null;if(this.profile.snapshotsRequireAuthority&&t&&n&&t!==n||e-this.lastSnapshotAt<this.snapshotIntervalMs)return;let r=e-this.lastSnapshotAt>=this.profile.keepaliveMs;if(!this.stateDirty&&!r)return;let i=this._collectStatePayload();if(i.length===0&&!r)return;let a={type:`pc-snapshot`,header:this._buildHeader(`snapshot`,e),gameId:this.adapter?.getGameId?.()||null,roomId:this.adapter?.getRoomId?.()||null,topologyId:this.adapter?.getTopologyId?.()||null,payload:i,keepalive:r};this.lastSnapshotAt=e,this.stateDirty=!1,this.adapter?.sendSnapshot?.(a),this.recordTx(e)}_flushCommands(e){if(this.commandProviders.size===0||e-this.lastCommandAt<this.commandIntervalMs)return;let t=this._collectCommandPayload();if(t.length===0)return;let n={type:`pc-command`,header:this._buildHeader(`command`,e),gameId:this.adapter?.getGameId?.()||null,roomId:this.adapter?.getRoomId?.()||null,topologyId:this.adapter?.getTopologyId?.()||null,payload:t};this.lastCommandAt=e,this.adapter?.sendCommand?.(n),this.recordTx(e)}_flushEvents(e){if(this.eventQueue.length===0&&this.pendingReliableEvents.size===0)return;let t=this.profile.maxEventsPerTick,n=[],r=[];for(let t of this.pendingReliableEvents.values())t.attempts>=this.profile.eventRetryMax?(this.reliabilityStats.dropped+=1,this.pendingReliableEvents.delete(t.id)):e>=t.nextSendAt&&r.push(t);let i=e=>n.length>=t?!1:(n.push(e),!0);for(let t of r){if(!i({id:t.id,payload:t.payload,reliable:!0,ts:e}))break;t.attempts+=1,t.lastSentAt=e,this.reliabilityStats.sent+=1,t.nextSendAt=e+(t.options?.retryMs??this.profile.eventRetryMs)*2**Math.max(0,t.attempts-1)}for(;n.length<t&&this.eventQueue.length>0;){let t=this.eventQueue.shift();if(!t)break;n.push({id:t.id,payload:t.payload,reliable:!1,ts:e})}if(n.length===0)return;let a={type:`pc-event`,header:this._buildHeader(`event`,e),gameId:this.adapter?.getGameId?.()||null,roomId:this.adapter?.getRoomId?.()||null,topologyId:this.adapter?.getTopologyId?.()||null,payload:n};this.lastEventAt=e,this.adapter?.sendEvent?.(a),this.recordTx(e)}getReliabilityStats(){return{sent:this.reliabilityStats.sent,acked:this.reliabilityStats.acked,dropped:this.reliabilityStats.dropped,pending:this.pendingReliableEvents.size,retryMs:this.profile.eventRetryMs,retryMax:this.profile.eventRetryMax}}_checkReconnect(e){if(!this.adapter?.reconnect||this.profile.reconnectStallMs<=0||e-(this.lastRxAt||0)<this.profile.reconnectStallMs||e-this.lastReconnectAt<this.profile.reconnectBackoffMs)return;this.lastReconnectAt=e;let t=e=>{try{Promise.resolve(this.adapter.onReconnectError?.(e)).catch(()=>{})}catch{}};try{Promise.resolve(this.adapter.reconnect()).catch(t)}catch(e){t(e)}}_ackReliableEvents(e,t){let n=(Array.isArray(e?.payload)?e.payload:[]).filter(e=>e?.reliable&&e?.id).map(e=>e.id);if(n.length===0)return;let r=Date.now(),i={type:`pc-ack`,header:this._buildHeader(`event`,r),gameId:this.adapter?.getGameId?.()||null,roomId:this.adapter?.getRoomId?.()||null,topologyId:this.adapter?.getTopologyId?.()||null,target:t||null,payload:{eventIds:n}};this.adapter?.sendEvent?.(i)}},mh=`roads-of-rage-v2`,hh=`pc-snapshot`,gh=`pc-command`,_h=`pc-event`,vh={[hh]:262144,[gh]:1800,[_h]:12e3},yh=new TextEncoder,bh=e=>e&&typeof e==`object`&&!Array.isArray(e);function xh({local:e,remote:t,room:n,fast:r,control:i,state:a,command:o,onState:s,onCommand:c,onEvent:l,onProblem:u}){let d=e===0,f=`s`+e,p=`s`+t,m=new Map,h={bytesIn:0,bytesOut:0,stale:0,dropped:0,invalid:0,rx:0,tx:0,rtt:0,latest:0},g=!1,_=0,v=0,y=0,b;function x(){return h.invalid++,!1}let S=!1,C=!1,w,T;function E(e,t,n){if(!(g||e.readyState!==`open`)){if(e.bufferedAmount>96e3)h.dropped++,e===i&&u(`Reliable race data stalled`);else try{e.send(t),h.bytesOut+=n,h.tx++}catch(e){g||u(e.message)}}}function D(e){if(e.type!==_h&&!e.payload?.[0]?.data)return;if(e.type===hh){if(S||r.bufferedAmount>48e3){h.dropped++;return}let t=e.payload[0].data;if(t===T)return;T=t}let t=e.type===_h?i:r;if(g||t.readyState!==`open`)return;let n=JSON.stringify(e),a=yh.encode(n);a.length>vh[e.type]?u(`Race packet too large`):e.type!==hh||a.length<1024?E(t,n,a.length):(S=!0,oh(a).then(e=>E(t,e,e.byteLength)).catch(e=>{g||u(e.message)}).finally(()=>{S=!1}))}let O=new ph({getPeerId:()=>f,getGameId:()=>mh,getRoomId:()=>n,getAuthority:()=>`s0`,sendSnapshot:D,sendCommand:D,sendEvent:D,isInScope:e=>e.roomId===n&&e.gameId===mh},{snapshotHz:64,commandHz:64,keepaliveMs:1e3,maxEventsPerTick:8,snapshotsRequireAuthority:!0});function k(e,t){try{e?.(t)===!1&&x()}catch(e){u(e.message)}}function A(e,t,r=performance.now(),i=0){if(g||typeof e!=`string`||(r-_>=1e3&&(_=r,v=0),++v>125||e.length>(t?vh[_h]:vh[d?gh:hh])))return x();let a;try{a=JSON.parse(e)}catch{return x()}let o=t?_h:d?gh:hh;if(!bh(a)||a.type!==o||a.gameId!==mh||a.roomId!==n||a.header?.peerId!==p||a.header?.authorityId!==`s0`||a.target!=null||!Number.isSafeInteger(a.header.seq)||a.header.seq<0||!Array.isArray(a.payload))return x();if(t){if(!a.payload.length||a.payload.length>8||a.payload.some(e=>!bh(e?.payload)||typeof e.payload.k!=`string`||e.reliable))return x()}else if(a.payload.length!==1||a.payload[0]?.id!==(d?`bars`:`field`)||!bh(a.payload[0].data))return x();let s=yh.encode(e).length;return s>vh[o]?x():a.header.seq<=(m.get(o)??-1)?(h.stale++,!1):(m.set(o,a.header.seq),h.rx++,h.latest=r,h.bytesIn+=i||s,O.handleMessage(a,p))}async function j(e){for(C=!0;e&&!g;){try{let t=await sh(e);g||A(t,!1,performance.now(),e.byteLength)}catch{x()}e=w,w=null}C=!1}O.setAuthority(`s0`),d?(O.registerStateProvider(a,{id:`field`}),O.addCommandHandler((e,t)=>k(c,t.payload[0].data))):(O.registerCommandProvider(o,{id:`bars`}),O.addSnapshotHandler((e,t)=>k(s,t.payload[0].data))),O.addEventHandler((e,t)=>{for(let e of t.payload){let t=e.payload;t.k===`ping`?Number.isSafeInteger(t.t)&&O.queueEvent({k:`pong`,t:t.t}):t.k===`pong`?t.t===b&&(h.rtt=Math.round(performance.now()-b),b=void 0):k(l,t)}}),r.binaryType=`arraybuffer`,r.onmessage=e=>{let t=e.data;if(typeof t==`string`)return t.length>56e3?x():A(t,!1);if(d||!(t instanceof ArrayBuffer)||t.byteLength>56e3)return x();if(!C)return j(t);w&&h.dropped++,w=t},i.onmessage=e=>A(e.data,!0);function M(e=performance.now()){g||r.readyState!==`open`||i.readyState!==`open`||(e-y>=1250&&(b=Math.floor(e),y=e,O.queueEvent({k:`ping`,t:b})),O.markStateDirty(),O.tick(e))}return{budget:h,accept:A,tick:M,event:function(e){g||(O.queueEvent(e),M())},close:function(){g=!0,w=null,r.onmessage=i.onmessage=null}}}var Sh=`RG1.`,Ch=()=>Error(`This is not a valid Roads of Rage invite or reply.`);function wh(){return Array.from(crypto.getRandomValues(new Uint8Array(12)),e=>e.toString(16).padStart(2,`0`)).join(``)}async function Th({room:e,seat:t,nonce:n},r){let i=JSON.stringify([e,t,n,r.type,r.sdp]),a=await new Response(new Blob([i]).stream().pipeThrough(new CompressionStream(`gzip`))).arrayBuffer();return Sh+btoa(String.fromCharCode(...new Uint8Array(a))).replaceAll(`+`,`-`).replaceAll(`/`,`_`).replace(/=+$/,``)}async function Eh(e,t){try{let n=e.trim().split(`#ride=`).at(-1);if(!n.startsWith(Sh)||n.length>16e3)throw Ch();let r=atob(n.slice(4).replaceAll(`-`,`+`).replaceAll(`_`,`/`)),i=Uint8Array.from(r,e=>e.charCodeAt(0)),a=new Blob([i]).stream().pipeThrough(new DecompressionStream(`gzip`)).getReader(),o=new Uint8Array(32768),s=0;for(;;){let e=await a.read();if(e.done)break;if(s+e.value.length>o.length)throw await a.cancel(),Ch();o.set(e.value,s),s+=e.value.length}let[c,l,u,d,f]=JSON.parse(new TextDecoder().decode(o.subarray(0,s)));if(![c,u].every(e=>typeof e==`string`&&/^[0-9a-f]{24}$/.test(e))||!Number.isInteger(l)||l<1||l>=4||d!==t||typeof f!=`string`||!f.startsWith(`v=0`)||!/^m=application /m.test(f)||/^m=(?!application |audio )/m.test(f)||(f.match(/^m=/gm)||[]).length!==5||(f.match(/^m=audio /gm)||[]).length!==4)throw Ch();return{room:c,seat:l,nonce:u,description:{type:t,sdp:f}}}catch{throw Ch()}}function eg({room:e,seat:t,nonce:n=wh(),host:r,internet:i=!1},a){let o=new RTCPeerConnection({iceServers:i?[{urls:`stun:stun.l.google.com:19302`}]:[]}),s=r?Array.from({length:4},(e,n)=>o.addTransceiver(`audio`,{direction:n===t?`recvonly`:`sendonly`})):null,c=o.createDataChannel(`motion`,{negotiated:!0,id:0,ordered:!1,maxRetransmits:0}),l=o.createDataChannel(`race`,{negotiated:!0,id:1,ordered:!0}),u=xh({...a,room:e,local:r?0:t,remote:r?t:0,fast:c,control:l,onProblem:_}),d={room:e,seat:t,nonce:n},f,p=!1,m=!1,h=!1;function g(){p||(p=!0,clearTimeout(f),u.close(),o.onconnectionstatechange=null,c.close(),l.close(),o.close())}function _(e){p||(g(),a.onDrop(e||`Connection closed`))}c.onclose=l.onclose=()=>_(`Rider left the room`),c.onopen=l.onopen=()=>{!m&&!p&&c.readyState===`open`&&l.readyState===`open`&&(m=!0,u.budget.latest=performance.now(),a.onReady())},o.onconnectionstatechange=()=>{clearTimeout(f);let e=o.connectionState;e===`failed`||e===`closed`?_(`Connection failed. Try a new invite or the same network.`):e===`disconnected`&&(f=setTimeout(()=>_(`Connection lost`),6e3))};async function v(){if(await o.setLocalDescription(),await function(e){if(e.iceGatheringState!==`complete`)return new Promise(t=>{let n=setTimeout(r,3800);function r(){clearTimeout(n),e.removeEventListener(`icegatheringstatechange`,i),t()}function i(){(e.iceGatheringState===`complete`||e.signalingState===`closed`)&&r()}e.addEventListener(`icegatheringstatechange`,i)})}(o),p)throw Error(`Invite closed`);return Th(d,o.localDescription)}let y=r=>r.room===e&&r.seat===t&&r.nonce===n;return{...d,offer:async function(){if(!r||h)throw Ch();return h=!0,v()},answer:async function(e){if(r||h||!y(e)||(h=!0,await o.setRemoteDescription(e.description),s=o.getTransceivers().filter(e=>e.receiver.track.kind===`audio`),s.length!==4))throw Ch();return s.forEach((e,n)=>{e.direction=n===t?`sendonly`:`recvonly`}),v()},accept:async function(e){if(!r||!y(e)||o.signalingState!==`have-local-offer`)throw Ch();await o.setRemoteDescription(e.description)},close:g,drop:_,tick:function(e){m&&!p&&(e-u.budget.latest>16e3?_(`Rider timed out`):u.tick(e))},stats:u.budget,event:u.event,get open(){return m&&!p},incoming:e=>s[e].receiver.track,sendAudio:(e,t)=>s[e].sender.replaceTrack(t)}}var tg=e=>document.getElementById(`crew-`+e),ng=`Biff.Natasha.Viper.Axle.Rhonda.Slash.Bruiser.Kestrel.Diesel.Rocco.Jinx.Iggy.Ripley.Clover.Taz.Dahlia.Finn.Tess.Yuki.Howl.Hawk.Ace.Doc.Beau.Rosa.Niko.Mara.Uma.Dante.Tala.Sparks.Knox.Yana.Cole.Zuri.Rosa Lee.Kiyo.Owen.Bee.Greta.Cal.Gus.Flynn.Jan.Vera.Junior`.split(`.`),rg=[0xd32c33,8731340,3712084,1798596,0xd44083,0xe5601c,6122105,42419,0xffbe19,0x9d37a3,2141572,8073787,9815867,0xecdfc2,3620167,0xac7539],ig=[.94,.98,.89,.96,.86,.92,.91,.84,.88,.82,.8],ag={street:[`road`,`leathers`,`club`,`enduro`],sport:[`leathers`,`leathers`,`road`],tour:[`road`,`enduro`,`leathers`],cruiser:[`club`,`club`,`leathers`,`road`],adventure:[`enduro`,`road`,`club`],dirt:[`enduro`,`enduro`,`road`]},og={sport:[`full`,`full`,`jet`],cruiser:[`steel`,`jet`,`bare`,`full`],tour:[`full`,`jet`],adventure:[`full`,`jet`,`steel`],dirt:[`full`,`full`,`jet`],street:[`bare`,`full`,`jet`,`steel`]},sg=[`fist`,`club`,`chain`,`crowbar`,`fist`,`fist`,`club`,`fist`,`chain`,`fist`,`crowbar`];function cg(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,t|1);return(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}function lg(e,t=[]){let n=cg(e),r=e=>e[Math.floor(e.length*n())];function i(e){let t=e.slice();for(let e=t.length-1;e>0;e--){let r=Math.floor(n()*(e+1));[t[e],t[r]]=[t[r],t[e]]}return t}let a=new Set(t.filter(e=>e.seat).map(e=>e.seat+2)),o=new Set(t.map(e=>e.name?.toLowerCase())),s=i(ng.filter(e=>!o.has(e.toLowerCase()))),c=i(rg),l=i(po.skin),u=i([-80,-50,-20,5,40,75,90,15,-30,60,-60]),d=[...i(Object.keys(mc)),...i(Object.keys(mc))],f=[...i(sg.slice(0,5)),...i(sg.slice(5))],p=i(po.outfit),m=i(po.helmet),h=0;return ig.map((e,t)=>{if(a.has(t))return{skill:e,model:`street`,weapon:`fist`,owned:[]};let i=h++,o=d[i],g=f[i],_=_o({outfit:p[i]||r(ag[o]),helmet:m[i]||r(og[o]),paint:r(po.paint),bulk:u[i],muscle:Math.floor(n()*101),skin:l[i]||r(po.skin),hair:r(po.hair),eyes:r(po.eyes),cut:r(po.cut),beard:n()<.38?`clean`:r(po.beard)}),v=g===`fist`?[]:[g];n()<.24&&v.push(`frame`),n()<.2&&v.push(`exhaust`);let y=Cu(o),b=!!y.length&&n()<.46,x={};if(b){let e=r([`chain`,`club`,`crowbar`].filter(e=>e!==g));x[r(y)]=e,v.push(`luggage:`+o,e)}return{name:s[i],color:c[i],skill:e,weapon:g,profile:_,model:o,owned:v,load:{weapon:g,luggage:b,cargo:x}}})}var ug=`ulg.workshop.wings-mesh.v1`;Object.freeze([`body`,`face`,`edge`,`vertex`]),Object.freeze([`Cube`,`Tetrahedron`,`Octahedron`,`Icosahedron`,`Dodecahedron`,`Cylinder`,`Sphere`,`Cone`,`Torus`,`Tube`,`Gear`,`HollowPipe`,`Wedge`,`Arch`]);var dg=1e-8;function fg(e,t){return[e[0]+t[0],e[1]+t[1],e[2]+t[2]]}function pg(e,t){return[e[0]-t[0],e[1]-t[1],e[2]-t[2]]}function mg(e,t){return[e[0]*t,e[1]*t,e[2]*t]}function hg(e,t){return e[0]*t[0]+e[1]*t[1]+e[2]*t[2]}function gg(e,t){return[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]]}function _g(e){return Math.hypot(e[0],e[1],e[2])}function vg(e,t){return Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2])}function yg(e,t=[0,1,0]){let n=Math.hypot(e[0],e[1],e[2]);return n>dg?[e[0]/n,e[1]/n,e[2]/n]:[...t]}function bg(e,t,n){return Math.max(t,Math.min(n,Number.isFinite(e)?e:t))}function xg(e,t){let n=e|0,r=t|0;return n<r?`${n}:${r}`:`${r}:${n}`}function Sg(e){let t=String(e).split(`:`);return[Number(t[0])|0,Number(t[1])|0]}var Cg=1e25;function wg({verts:e=[],faces:t=[],hardEdges:n=[],creases:r={},virtualMirrorPlane:i=null}={}){let a=e.map(e=>[bg(Number(e[0])||0,-1e25,Cg),bg(Number(e[1])||0,-1e25,Cg),bg(Number(e[2])||0,-1e25,Cg)]),o=a.length,s=[];for(let e=0;e<t.length;e+=1){let n=t[e];if(!Array.isArray(n)||n.length<3)continue;let r=[];for(let e=0;e<n.length;e+=1){let t=Math.trunc(Number(n[e]));t<0||t>=o||(r.length===0||r[r.length-1]!==t)&&r.push(t)}r.length>=3&&r[0]===r[r.length-1]&&r.pop(),r.length>=3&&s.push(r)}let c=new Set;if(Array.isArray(n))for(let e of n){let[t,n]=Sg(e);t>=0&&n>=0&&t<o&&n<o&&t!==n&&c.add(xg(t,n))}let l=Object.create(null);if(r&&typeof r==`object`)for(let[e,t]of Object.entries(r)){if(e===`__proto__`||e===`constructor`||e===`prototype`)continue;let[n,r]=Sg(e),i=bg(Number(t)||0,0,1);i>1e-4&&n>=0&&r>=0&&n<o&&r<o&&n!==r&&(l[xg(n,r)]=i)}let u=null;i&&Array.isArray(i.normal)&&Number.isFinite(i.d)&&(u={normal:yg(i.normal,[1,0,0]),d:bg(Number(i.d),-1e25,Cg)});let d={schema:ug,verts:a,faces:s,hardEdges:Array.from(c),creases:{...l},virtualMirrorPlane:u},f=1e-16;for(let e=0;e<a.length;e+=1){let t=a[e],n=Math.max(Math.abs(t[0]),Math.abs(t[1]),Math.abs(t[2]));n>f&&(f=n)}if(function(e){let t=0;for(let n=0;n<e.faces.length;n+=1){let r=e_(e.verts,e.faces[n]);for(let n=0;n<r.length;n+=1){let i=e.verts[r[n][0]],a=e.verts[r[n][1]],o=e.verts[r[n][2]];t+=hg(i,gg(a,o))}}return t/6}(d)<-(1e-12*f*f*f))for(let e=0;e<d.faces.length;e+=1)d.faces[e]=[...d.faces[e]].reverse();return d}function Tg(e,t){let n=0,r=0,i=0,a=t.length;for(let o=0;o<a;o+=1){let a=e[t[o]];n+=a[0],r+=a[1],i+=a[2]}let o=1/Math.max(1,a),s=[n*o,r*o,i*o],c=0,l=0,u=0;for(let n=0;n<a;n+=1){let r=e[t[n]],i=e[t[(n+1)%a]];c+=(r[1]-i[1])*(r[2]+i[2]),l+=(r[2]-i[2])*(r[0]+i[0]),u+=(r[0]-i[0])*(r[1]+i[1])}let d=Math.hypot(c,l,u);return{center:s,normal:d>dg?[c/d,l/d,u/d]:[0,1,0],area:.5*d}}function Eg(e,t,n,r,i,a,o,s){let c=(e-i)*(r-a)-(n-i)*(t-a),l=(e-o)*(a-s)-(i-o)*(t-s),u=(e-n)*(s-r)-(o-n)*(t-r);return!((c<-1e-9||l<-1e-9||u<-1e-9)&&(c>1e-9||l>1e-9||u>1e-9))}function e_(e,t){let n=t.length;if(n<3)return[];if(n===3)return[[t[0],t[1],t[2]]];if(n===4){let n=e[t[0]],r=e[t[1]],i=e[t[2]],a=e[t[3]],{normal:o}=Tg(e,t),s=hg(gg(pg(r,n),pg(i,n)),o),c=hg(gg(pg(i,n),pg(a,n)),o),l=hg(gg(pg(r,n),pg(a,n)),o),u=hg(gg(pg(i,r),pg(a,r)),o),d=s>-1e-10&&c>-1e-10,f=l>-1e-10&&u>-1e-10;if(d&&!f)return[[t[0],t[1],t[2]],[t[0],t[2],t[3]]];if(f&&!d)return[[t[0],t[1],t[3]],[t[1],t[2],t[3]]];let p=vg(n,i);return vg(r,a)<p?[[t[0],t[1],t[3]],[t[1],t[2],t[3]]]:[[t[0],t[1],t[2]],[t[0],t[2],t[3]]]}let{center:r,normal:i}=Tg(e,t),a=yg(gg(Math.abs(i[1])<.9?[0,1,0]:[1,0,0],i),[1,0,0]),o=gg(i,a),s=t.map(t=>{let n=pg(e[t],r);return{vi:t,x:hg(n,a),y:hg(n,o)}}),c=[],l=s.length*s.length+16;for(;s.length>3&&l>0;){--l;let e=!1,t=s.length;for(let n=0;n<t;n+=1){let r=s[(n+t-1)%t],i=s[n],a=s[(n+1)%t];if((i.x-r.x)*(a.y-r.y)-(i.y-r.y)*(a.x-r.x)<=1e-10)continue;let o=!1;for(let e=0;e<t;e+=1){if(e===n||e===(n+t-1)%t||e===(n+1)%t)continue;let c=s[e];if(Eg(c.x,c.y,r.x,r.y,i.x,i.y,a.x,a.y)){o=!0;break}}if(!o){c.push([r.vi,i.vi,a.vi]),s.splice(n,1),e=!0;break}}e||(c.push([s[0].vi,s[1].vi,s[2].vi]),s.splice(1,1))}return s.length===3&&c.push([s[0].vi,s[1].vi,s[2].vi]),c}function t_(e){let t=e.verts.map(e=>[e[0],e[1],e[2]]),n=[],r=[];for(let i=0;i<e.faces.length;i+=1){let a=e_(t,e.faces[i]);for(let e=0;e<a.length;e+=1){let[t,o,s]=a[e];t!==o&&o!==s&&s!==t&&(n.push([t,o,s]),r.push(i))}}return{verts:t,tris:n,triToFace:r}}function n_(e,t=7850){let{verts:n,tris:r}=t_(e),i=1/0,a=1/0,o=1/0,s=-1/0,c=-1/0,l=-1/0;for(let e=0;e<n.length;e+=1){let t=n[e];t[0]<i&&(i=t[0]),t[0]>s&&(s=t[0]),t[1]<a&&(a=t[1]),t[1]>c&&(c=t[1]),t[2]<o&&(o=t[2]),t[2]>l&&(l=t[2])}let u=.5*(s-i),d=.5*(c-a),f=.5*(l-o),p=Math.max(1e-16,u,d,f,Math.abs(i),Math.abs(s),Math.abs(a),Math.abs(c),Math.abs(o),Math.abs(l)),m=p>=.015?.015:Math.max(1e-16,p*.001),h=[Math.max(m,u),Math.max(m,d),Math.max(m,f)],g=[.5*(i+s),.5*(a+c),.5*(o+l)],_=1/p,v=p*p*p,y=v*p*p,b=0,x=0,S=0,C=0;for(let e=0;e<r.length;e+=1){let t=n[r[e][0]],i=n[r[e][1]],a=n[r[e][2]],o=[t[0]*_,t[1]*_,t[2]*_],s=[i[0]*_,i[1]*_,i[2]*_],c=[a[0]*_,a[1]*_,a[2]*_],l=hg(o,gg(s,c));b+=l,x+=l*(o[0]+s[0]+c[0]),S+=l*(o[1]+s[1]+c[1]),C+=l*(o[2]+s[2]+c[2])}let w=b/6,T=w*v,E=Math.max(1e-7,Math.abs(w))*v,D=Math.abs(b)>1e-12?[x/(4*b),S/(4*b),C/(4*b)]:[g[0]*_,g[1]*_,g[2]*_],O=[D[0]*p,D[1]*p,D[2]*p],k=0,A=0,j=0,M=0,N=0,P=0,F=w<0?-1:1;for(let e=0;e<r.length;e+=1){let t=n[r[e][0]],i=n[r[e][1]],a=n[r[e][2]],o=[t[0]*_-D[0],t[1]*_-D[1],t[2]*_-D[2]],s=[i[0]*_-D[0],i[1]*_-D[1],i[2]*_-D[2]],c=[a[0]*_-D[0],a[1]*_-D[1],a[2]*_-D[2]],l=F*hg(o,gg(s,c))/120,u=o[0],d=o[1],f=o[2],p=s[0],m=s[1],h=s[2],g=c[0],v=c[1],y=c[2];k+=l*(2*(u*u+p*p+g*g)+2*(u*p+u*g+p*g)),A+=l*(2*(d*d+m*m+v*v)+2*(d*m+d*v+m*v)),j+=l*(2*(f*f+h*h+y*y)+2*(f*h+f*y+h*y)),M+=l*(2*(u*d+p*m+g*v)+u*m+p*d+u*v+g*d+p*v+g*m),N+=l*(2*(u*f+p*h+g*y)+u*h+p*f+u*y+g*f+p*y+g*h),P+=l*(2*(d*f+m*h+v*y)+d*h+m*f+d*y+v*f+m*y+v*h)}let I=Math.max(.001,Number(t)||7850),L=Math.max(1e-4*v,E*I),R=1e-6*y,z=Math.max(R,I*(A+j)*y),B=Math.max(R,I*(k+j)*y),V=Math.max(R,I*(k+A)*y),ee=-I*M*y,H=-I*N*y,U=-I*P*y,W=m;for(let e=0;e<n.length;e+=1){let t=vg(n[e],O);t>W&&(W=t)}return{vol:E,signedVol:T,mass:L,comLocal:O,inertiaLocal:[z,B,V],inertiaTensor3x3:[z,ee,H,ee,B,U,H,U,V],boundR:W,bboxMin:[i,a,o],bboxMax:[s,c,l],halfExtents:h}}function r_(e,t,n,r,i,a,o,s,c,l,u){let d=pg(n,t),f=pg(r,t),p=pg(e,t),m=hg(d,p),h=hg(f,p);if(m<=0&&h<=0){let n=pg(e,t);return{q:t,n:a,d2:hg(n,n)}}let g=pg(e,n),_=hg(d,g),v=hg(f,g);if(_>=0&&v<=_){let t=pg(e,n);return{q:n,n:o,d2:hg(t,t)}}if(m*v-_*h<=0&&m>=0&&_<=0){let n=fg(t,mg(d,m/Math.max(1e-12,m-_))),r=pg(e,n);return{q:n,n:c,d2:hg(r,r)}}let y=pg(e,r),b=hg(d,y),x=hg(f,y);if(x>=0&&b<=x){let t=pg(e,r);return{q:r,n:s,d2:hg(t,t)}}if(b*h-m*x<=0&&h>=0&&x<=0){let n=fg(t,mg(f,h/Math.max(1e-12,h-x))),r=pg(e,n);return{q:n,n:u,d2:hg(r,r)}}if(_*x-b*v<=0&&v-_>=0&&b-x>=0){let t=(v-_)/Math.max(1e-12,v-_+(b-x)),i=fg(n,mg(pg(r,n),t)),a=pg(e,i);return{q:i,n:l,d2:hg(a,a)}}let S=hg(p,i);return{q:pg(e,mg(i,S)),n:i,d2:S*S}}function i_(e){let{verts:t,tris:n}=t_(e),r=Array.from({length:t.length},()=>[0,0,0]),i=new Map,a=Array(n.length);for(let e=0;e<n.length;e+=1){let[o,s,c]=n[e],l=t[o],u=t[s],d=t[c],f=pg(u,l),p=pg(d,l),m=pg(d,u),h=yg(gg(f,p));a[e]=h;let g=Math.max(dg,_g(f)),_=Math.max(dg,_g(p)),v=Math.max(dg,_g(m)),y=Math.acos(bg(hg(f,p)/(g*_),-1,1)),b=Math.acos(bg(-hg(f,m)/(g*v),-1,1)),x=Math.max(0,Math.PI-y-b);r[o]=fg(r[o],mg(h,y)),r[s]=fg(r[s],mg(h,b)),r[c]=fg(r[c],mg(h,x));for(let[e,t]of[[o,s],[s,c],[c,o]]){let n=xg(e,t),r=i.get(n);i.set(n,r?fg(r,h):[...h])}}for(let e=0;e<r.length;e+=1)r[e]=yg(r[e]);for(let[e,t]of i.entries())i.set(e,yg(t));return{verts:t,triData:n.map(([e,n,o],s)=>({a:t[e],b:t[n],c:t[o],nf:a[s],nA:r[e],nB:r[n],nC:r[o],nAB:i.get(xg(e,n))||a[s],nBC:i.get(xg(n,o))||a[s],nCA:i.get(xg(o,e))||a[s]}))}}function a_(e,t,n=null){let r=n||i_(e),i=1/0,a=[0,0,0],o=[0,1,0];for(let e=0;e<r.triData.length;e+=1){let n=r.triData[e],s=r_(t,n.a,n.b,n.c,n.nf,n.nA,n.nB,n.nC,n.nAB,n.nBC,n.nCA);s.d2<i&&(i=s.d2,a=s.q,o=s.n)}return(hg(pg(t,a),o)<0?-1:1)*Math.sqrt(Math.max(0,i))}Object.freeze([`dome`,`bell`,`straight`,`spike`]);var o_=1e-15,s_=1e25;function c_(e){let t=Number(e);return!Number.isFinite(t)||t<=0?1:Math.max(o_,Math.min(s_,t))}Object.freeze([Object.freeze({id:`nuclear`,label:`Nuclear`,shortLabel:`1 fm`,scaleM:1e-15,log10:-15}),Object.freeze({id:`atomic`,label:`Atomic`,shortLabel:`1 Å`,scaleM:1e-10,log10:-10}),Object.freeze({id:`nano`,label:`Nanoscale`,shortLabel:`1 nm`,scaleM:1e-9,log10:-9}),Object.freeze({id:`micro`,label:`Microscale`,shortLabel:`1 µm`,scaleM:1e-6,log10:-6}),Object.freeze({id:`milli`,label:`Millimeter`,shortLabel:`1 mm`,scaleM:.001,log10:-3}),Object.freeze({id:`lab`,label:`Lab Bench`,shortLabel:`1 m`,scaleM:1,log10:0}),Object.freeze({id:`geo`,label:`Kilometer`,shortLabel:`1 km`,scaleM:1e3,log10:3}),Object.freeze({id:`planetary`,label:`Planetary`,shortLabel:`10 Mm`,scaleM:1e7,log10:7}),Object.freeze({id:`solar`,label:`Solar System`,shortLabel:`1 AU`,scaleM:0x22d4ba5a6c,log10:11.1749}),Object.freeze({id:`stellar`,label:`Interstellar`,shortLabel:`1 ly`,scaleM:0x219c7bf72246c0,log10:15.9759}),Object.freeze({id:`galactic`,label:`Galactic`,shortLabel:`10 kpc`,scaleM:308567758149e9,log10:20.4894}),Object.freeze({id:`cosmic`,label:`Cosmic Web`,shortLabel:`10²⁵ m`,scaleM:1e25,log10:25})]),Object.freeze({fm:1e-15,pm:1e-12,å:1e-10,angstrom:1e-10,ang:1e-10,nm:1e-9,µm:1e-6,μm:1e-6,um:1e-6,mm:.001,cm:.01,dm:.1,m:1,km:1e3,mm_big:1e6,au:0x22d4ba5a6c,ly:0x219c7bf72246c0,pc:0x6da012f95c9e88,kpc:3085677581491367e4,mpc:3085677581491367e7,gpc:3085677581491367e10}),Object.freeze({A:1e-10,Å:1e-10,Mm:1e6,Gm:1e9,Tm:1e12,Pm:1e15,Em:1e18,Zm:1e21,Ym:1e24,Mpc:3085677581491367e7,Gpc:3085677581491367e10,kpc:3085677581491367e4}),Object.freeze({fs:1e-15,ps:1e-12,ns:1e-9,us:1e-6,µs:1e-6,μs:1e-6,ms:.001,s:1,sec:1,secs:1,min:60,mins:60,m:60,h:3600,hr:3600,hrs:3600,hour:3600,hours:3600,d:86400,day:86400,days:86400,wk:604800,week:604800,weeks:604800,mo:2629800,mon:2629800,month:2629800,months:2629800,y:31557600,yr:31557600,yrs:31557600,year:31557600,years:31557600,ky:315576e5,kyr:315576e5,my:315576e8,myr:315576e8,gy:315576e11,gyr:315576e11}),Object.freeze({1:`gear-bearing-bench`,gears:`gear-bearing-bench`,gear:`gear-bearing-bench`,"gear-bench":`gear-bearing-bench`,2:`electric-motor-cart`,cart:`electric-motor-cart`,"motor-cart":`electric-motor-cart`,"ev-cart":`electric-motor-cart`,3:`fission-reactor-turbine`,fission:`fission-reactor-turbine`,reactor:`fission-reactor-turbine`,bwr:`fission-reactor-turbine`,"fission-reactor":`fission-reactor-turbine`,4:`fusion-tokamak`,fusion:`fusion-tokamak`,tokamak:`fusion-tokamak`,5:`steam-piston-engine`,steam:`steam-piston-engine`,"steam-engine":`steam-piston-engine`,6:`two-stroke-engine`,"two-stroke":`two-stroke-engine`,"2-stroke":`two-stroke-engine`,"2stroke":`two-stroke-engine`,7:`four-stroke-engine`,"four-stroke":`four-stroke-engine`,"4-stroke":`four-stroke-engine`,"4stroke":`four-stroke-engine`,8:`diesel-engine`,diesel:`diesel-engine`,9:`u235-critical-drop`,critical:`u235-critical-drop`,criticality:`u235-critical-drop`,"critical-mass":`u235-critical-drop`,u235:`u235-critical-drop`,"u235-drop":`u235-critical-drop`,10:`nano-atp-synthase`,atp:`nano-atp-synthase`,"atp-synthase":`nano-atp-synthase`,protein:`nano-atp-synthase`,nanomotor:`nano-atp-synthase`,11:`nano-diamondoid-gears`,nanogear:`nano-diamondoid-gears`,diamondoid:`nano-diamondoid-gears`,"nano-gears":`nano-diamondoid-gears`,12:`hoover-dam-hydro`,hoover:`hoover-dam-hydro`,"hoover-dam":`hoover-dam-hydro`,dam:`hoover-dam-hydro`,hydro:`hoover-dam-hydro`,13:`protoplanetary-disk-planet`,planet:`protoplanetary-disk-planet`,protoplanetary:`protoplanetary-disk-planet`,"planetary-nebula":`protoplanetary-disk-planet`,14:`stellar-nebula-star`,star:`stellar-nebula-star`,"stellar-nebula":`stellar-nebula-star`,nebula:`stellar-nebula-star`,15:`stellar-dyson-ring`,dyson:`stellar-dyson-ring`,"dyson-ring":`stellar-dyson-ring`,16:`galactic-nebula-spiral`,galaxy:`galactic-nebula-spiral`,"galactic-nebula":`galactic-nebula-spiral`,"spiral-galaxy":`galactic-nebula-spiral`,17:`big-bang-cosmic-web`,"big-bang":`big-bang-cosmic-web`,bigbang:`big-bang-cosmic-web`,"cosmic-web":`big-bang-cosmic-web`,cosmology:`big-bang-cosmic-web`,18:`deuterium-xray-fusion`,icf:`deuterium-xray-fusion`,deuterium:`deuterium-xray-fusion`,"deuterium-sphere":`deuterium-xray-fusion`,"deuterium-fusion":`deuterium-xray-fusion`,"xray-fusion":`deuterium-xray-fusion`,"x-ray-fusion":`deuterium-xray-fusion`,hohlraum:`deuterium-xray-fusion`,19:`thermonuclear-two-stage-drop`,hb:`thermonuclear-two-stage-drop`,thermonuclear:`thermonuclear-two-stage-drop`,"two-stage":`thermonuclear-two-stage-drop`,"h-bomb":`thermonuclear-two-stage-drop`,hbomb:`thermonuclear-two-stage-drop`,"thermonuclear-drop":`thermonuclear-two-stage-drop`});var l_=`ulg.workshop.emergent-assembly.v1`;Object.freeze([`peercompute.ulg.sph-static-table-cache.v1`,`peercompute.ulg.sph-cold-start-cache.v1`,`peercompute.ulg.sph-derived-closure-cache.v1`]);var u_=`ulg.workshop.eshkol-distilled-closure.v1`,d_=1e-16,f_=s_,p_=1e26,m_=299792458,h_=1e12,g_=66743e-15,__=1380649e-29,v_=602214076e15,y_=198847e25,b_=1e7,x_=1e-30,S_=1e18,C_=.0015,w_=Object.freeze({Box:0,Cylinder:1,Sphere:2,Tube:3,Cone:4,Torus:5,Gear:6,Blade:7,CustomMesh:8}),T_=Object.freeze([`Box`,`Cylinder`,`Sphere`,`Tube`,`Cone`,`Torus`,`Gear`,`Blade`,`CustomMesh`]),E_=Object.freeze({none:0,h2o:1,fuel_air:2,dt_plasma:3}),e1=Object.freeze({earth_lab:Object.freeze({id:`earth_lab`,label:`Earth Lab (1 atm Air, 9.81 m/s²)`,gravityY:-9.81,ambientPressurePa:101325,ambientTempK:300,floorMuScale:1,floorEnabled:!0,gravityEnabled:!0}),moon_vac:Object.freeze({id:`moon_vac`,label:`Lunar Vacuum (0 Pa, 1.62 m/s²)`,gravityY:-1.62,ambientPressurePa:100,ambientTempK:250,floorMuScale:1,floorEnabled:!0,gravityEnabled:!0}),mars_atmo:Object.freeze({id:`mars_atmo`,label:`Mars Bench (610 Pa, 3.72 m/s²)`,gravityY:-3.72,ambientPressurePa:610,ambientTempK:240,floorMuScale:1,floorEnabled:!0,gravityEnabled:!0}),zero_g:Object.freeze({id:`zero_g`,label:`Orbital Micro-G (1 atm, 0 m/s²)`,gravityY:0,ambientPressurePa:101325,ambientTempK:300,floorMuScale:1,floorEnabled:!0,gravityEnabled:!1}),deep_space:Object.freeze({id:`deep_space`,label:`Deep Space Vacuum (0 Pa, 20 K, 0 m/s²)`,gravityY:0,ambientPressurePa:0,ambientTempK:20,floorMuScale:1,floorEnabled:!1,gravityEnabled:!1}),high_grip:Object.freeze({id:`high_grip`,label:`High-Traction Test Track (9.81 m/s²)`,gravityY:-9.81,ambientPressurePa:101325,ambientTempK:300,floorMuScale:3,floorEnabled:!0,gravityEnabled:!0})});function t1(e=`earth_lab`,t={}){let n=!!(e&&typeof e==`object`),r=e1[n?e.environment:e]||e1.earth_lab,i=n&&typeof e.floorEnabled==`boolean`?e.floorEnabled:void 0,a=n&&typeof e.gravityEnabled==`boolean`?e.gravityEnabled:void 0,o=typeof t?.floorEnabled==`boolean`?t.floorEnabled:i===void 0?r.floorEnabled!==!1:i,s=typeof t?.gravityEnabled==`boolean`?t.gravityEnabled:a===void 0?r.gravityEnabled!==!1:a,c=Math.abs(r.gravityY)>1e-6?r.gravityY:-9.81,l=s?c:0;return Object.freeze({...r,floorEnabled:o,gravityEnabled:s,baseGravityY:c,gravityY:l,floorPlaneNormal:Object.freeze(o?[0,1,0]:[0,0,0])})}function n1(e){if(typeof e==`number`)return Number.isFinite(e)?e:null;if(typeof e==`string`){let t=e.trim();if(!t)return null;let n=Number(t);return Number.isFinite(n)?n:null}return null}function r1(e,t){let n=n1(e);return n===null?t:n}function i1(e,t,n){return Math.max(t,Math.min(n,Number.isFinite(e)?e:t))}function a1(e=[0,0,0]){let t=r1(e[0],0)*Math.PI/180,n=r1(e[1],0)*Math.PI/180,r=r1(e[2],0)*Math.PI/180,i=Math.cos(t*.5),a=Math.sin(t*.5),o=Math.cos(n*.5),s=Math.sin(n*.5),c=Math.cos(r*.5),l=Math.sin(r*.5),u=c*o*a-l*s*i,d=c*s*i+l*o*a,f=l*o*i-c*s*a,p=c*o*i+l*s*a,m=Math.hypot(u,d,f,p)||1;return[u/m,d/m,f/m,p/m]}function o1(e,t){return[e[3]*t[0]+t[3]*e[0]+e[1]*t[2]-e[2]*t[1],e[3]*t[1]+t[3]*e[1]+e[2]*t[0]-e[0]*t[2],e[3]*t[2]+t[3]*e[2]+e[0]*t[1]-e[1]*t[0],e[3]*t[3]-e[0]*t[0]-e[1]*t[1]-e[2]*t[2]]}function s1(e){return[-e[0],-e[1],-e[2],e[3]]}function c1(e){let t=Math.hypot(e[0],e[1],e[2],e[3]);return t>1e-8?[e[0]/t,e[1]/t,e[2]/t,e[3]/t]:[0,0,0,1]}function l1(e,t){let n=2*(e[1]*t[2]-e[2]*t[1]),r=2*(e[2]*t[0]-e[0]*t[2]),i=2*(e[0]*t[1]-e[1]*t[0]);return[t[0]+e[3]*n+(e[1]*i-e[2]*r),t[1]+e[3]*r+(e[2]*n-e[0]*i),t[2]+e[3]*i+(e[0]*r-e[1]*n)]}function u1(e){let[t,n,r,i]=e,a=t+t,o=n+n,s=r+r,c=t*a,l=t*o,u=t*s,d=n*o,f=n*s,p=r*s,m=i*a,h=i*o,g=i*s;return[1-(d+p),l-g,u+h,l+g,1-(c+p),f-m,u-h,f+m,1-(c+d)]}function d1(e){let t=[e[0],e[1],e[2],e[3],e[4],e[5],e[6],e[7],e[8]],n=[1,0,0,0,1,0,0,0,1],r=[[0,1],[0,2],[1,2]];for(let e=0;e<8;e+=1)for(let[e,i]of r){let r=t[e*3+i];if(Math.abs(r)<1e-12)continue;let a=t[e*3+e],o=t[i*3+i],s=(o-a)/(2*r),c=s>=0?1/(s+Math.sqrt(1+s*s)):-1/(-s+Math.sqrt(1+s*s)),l=1/Math.sqrt(1+c*c),u=c*l;t[e*3+e]=a-c*r,t[i*3+i]=o+c*r,t[e*3+i]=0,t[i*3+e]=0;let d=3-e-i,f=t[d*3+e],p=t[d*3+i];t[d*3+e]=l*f-u*p,t[e*3+d]=t[d*3+e],t[d*3+i]=u*f+l*p,t[i*3+d]=t[d*3+i];for(let t=0;t<3;t+=1){let r=n[t*3+e],a=n[t*3+i];n[t*3+e]=l*r-u*a,n[t*3+i]=u*r+l*a}}let i=Math.abs(t[0])+Math.abs(t[4])+Math.abs(t[8]),a=i>1e-4?1e-5:Math.max(1e-24,i*1e-4);return{diag:[Math.max(a,t[0]),Math.max(a,t[4]),Math.max(a,t[8])],quat:function(e){let t=e[0]*(e[4]*e[8]-e[5]*e[7])-e[1]*(e[3]*e[8]-e[5]*e[6])+e[2]*(e[3]*e[7]-e[4]*e[6])<0?-1:1,n=e[0],r=e[1],i=e[2]*t,a=e[3],o=e[4],s=e[5]*t,c=e[6],l=e[7],u=e[8]*t,d=n+o+u,f,p,m,h;if(d>0){let e=Math.sqrt(d+1)*2;h=.25*e,f=(l-s)/e,p=(i-c)/e,m=(a-r)/e}else if(n>o&&n>u){let e=Math.sqrt(1+n-o-u)*2;h=(l-s)/e,f=.25*e,p=(r+a)/e,m=(i+c)/e}else if(o>u){let e=Math.sqrt(1+o-n-u)*2;h=(i-c)/e,f=(r+a)/e,p=.25*e,m=(s+l)/e}else{let e=Math.sqrt(1+u-n-o)*2;h=(a-r)/e,f=(i+c)/e,p=(s+l)/e,m=.25*e}return c1([f,p,m,h])}(n)}}function f1(e,t){let n=e.shape||`Box`;if(n===`CustomMesh`&&e.customMesh){let n=n_(e.customMesh,t);return{vol:n.vol,mass:n.mass,inertiaLocal:n.inertiaLocal,inertiaTensor3x3:n.inertiaTensor3x3,comLocal:n.comLocal,boundR:n.boundR}}let r=r1(e.scale?.[0],.12),i=r1(e.scale?.[1],.12),a=r1(e.scale?.[2],.12),o=Math.max(Math.abs(r),Math.abs(i),Math.abs(a),d_),s=o>=.015,c=s?.015:d_,l=Math.max(c,r),u=Math.max(c,i),d=Math.max(c,a),f=s?1:o*o*o,p=i1(r1(e.innerRadiusRatio,.65),.15,.92),m=0,h=0,g=0,_=0,v=e=>Math.max(t<1?1e-30:1e-4*f,e*t);if(n===`Sphere`){let e=Math.max(c,(l+u+d)/3);m=4/3*Math.PI*e*e*e;let t=v(m);return g=h=.4*t*e*e,_=h,{vol:m,mass:t,inertiaLocal:[h,g,_],boundR:e}}if(n===`Cylinder`||n===`Gear`){let e=.5*(l+d),t=2*u;m=Math.PI*e*e*t*(n===`Gear`?.92:1);let r=v(m);return g=.5*r*e*e,_=h=1/12*r*(3*e*e+t*t),{vol:m,mass:r,inertiaLocal:[h,g,_],boundR:Math.hypot(e,u)}}if(n===`Tube`){let e=.5*(l+d),t=e*p,n=2*u;m=Math.max(1e-6*f,Math.PI*(e*e-t*t)*n);let r=v(m);return g=.5*r*(e*e+t*t),_=h=1/12*r*(3*(e*e+t*t)+n*n),{vol:m,mass:r,inertiaLocal:[h,g,_],boundR:Math.hypot(e,u)}}if(n===`Torus`){let e=.5*(l+d),t=Math.max(s?.02:d_,e*.72),n=Math.max(s?.012:d_,Math.min(u,e*.28));m=2*Math.PI*Math.PI*t*n*n;let r=v(m);return g=r*(t*t+.75*n*n),_=h=r*(.5*t*t+.625*n*n),{vol:m,mass:r,inertiaLocal:[h,g,_],boundR:Math.hypot(t+n,n)}}if(n===`Cone`){let e=.5*(l+d),t=2*u;m=1/3*Math.PI*e*e*t;let n=v(m);return g=.3*n*e*e,_=h=.15*n*e*e+.0375*n*t*t,{vol:m,mass:n,inertiaLocal:[h,g,_],comLocal:[0,-.5*u,0],boundR:Math.hypot(e,1.5*u)}}m=8*l*u*d;let y=v(m);return h=1/3*y*(u*u+d*d),g=1/3*y*(l*l+d*d),_=1/3*y*(l*l+u*u),{vol:m,mass:y,inertiaLocal:[h,g,_],comLocal:[0,0,0],boundR:Math.hypot(l,u,d)}}function p1(e,t,n=``){return typeof e==`string`&&e.trim().slice(0,t).trim()||n}function m1(e={},t=0){let n=e&&typeof e==`object`&&!Array.isArray(e)?e:{},r=T_.includes(n.shape)?n.shape:`Box`,i=r===`CustomMesh`?function(e){if(!e||typeof e!=`object`||Array.isArray(e)||!Array.isArray(e.verts)||!Array.isArray(e.faces)||e.verts.length<4||e.verts.length>2048||e.faces.length<4||e.faces.length>2048)return null;for(let t=0;t<e.verts.length;t+=1){let n=e.verts[t];if(!Array.isArray(n)||n.length<3||!Number.isFinite(Number(n[0]))||!Number.isFinite(Number(n[1]))||!Number.isFinite(Number(n[2])))return null}let t=wg(e);return t.verts.length<4||t.faces.length<4?null:function(e){let t=new Int32Array(e.verts.length).fill(-1),n=[];for(let r=0;r<e.faces.length;r+=1){let i=e.faces[r];for(let r=0;r<i.length;r+=1){let a=i[r];t[a]===-1&&(t[a]=n.length,n.push([...e.verts[a]]))}}let r=[];for(let n=0;n<e.faces.length;n+=1){let i=e.faces[n],a=[];for(let e=0;e<i.length;e+=1){let n=t[i[e]];(a.length===0||a[a.length-1]!==n)&&a.push(n)}a.length>=3&&a[0]===a[a.length-1]&&a.pop(),a.length>=3&&r.push(a)}let i=[];for(let n of e.hardEdges||[]){let[e,r]=Sg(n),a=e>=0&&e<t.length?t[e]:-1,o=r>=0&&r<t.length?t[r]:-1;a>=0&&o>=0&&a!==o&&i.push(xg(a,o))}let a={};for(let[n,r]of Object.entries(e.creases||{})){let[e,i]=Sg(n),o=e>=0&&e<t.length?t[e]:-1,s=i>=0&&i<t.length?t[i]:-1;o>=0&&s>=0&&o!==s&&(a[xg(o,s)]=r)}return{schema:ug,verts:n,faces:r,hardEdges:Array.from(new Set(i)),creases:a,virtualMirrorPlane:e.virtualMirrorPlane?{normal:[...e.virtualMirrorPlane.normal],d:e.virtualMirrorPlane.d}:null}}(t)}(n.customMesh):null;r===`CustomMesh`&&!i&&(r=`Box`);let a=String(n.cavityFill||`none`).trim().toLowerCase(),o=Object.prototype.hasOwnProperty.call(E_,a)?a:`none`,s=(typeof n.id==`string`?n.id.trim().slice(0,64).trim():``)||`part-${t+1}`,c=typeof n.material==`string`?n.material.trim().slice(0,48).trim():``,l=ee(c||`Fe`,n.isotope??null,n.polytopeId??null),u=l.material,d=f(u,l.isotope),p=l.polytopeId||null,m=(typeof n.name==`string`?n.name.trim().slice(0,64).trim():``)||`${d||u} ${r} ${t+1}`,h=(typeof n.weldGroupId==`string`?n.weldGroupId.trim().slice(0,48).trim():``)||null,g=Array.isArray(n.pos)?n.pos:[],_=Array.isArray(n.rotDeg)?n.rotDeg:[],v=Array.isArray(n.scale)?n.scale:[],y=Array.isArray(n.magnetizationT)?n.magnetizationT:[0,0,0],b=Array.isArray(n.initVel)?n.initVel:[0,0,0],x=Array.isArray(n.initAngVel)?n.initAngVel:[0,0,0],S=n1(n.densityKgM3),C=S!==null&&S>0?i1(S,x_,S_):null;return{id:s,name:m,shape:r,material:u,isotope:d,...p?{polytopeId:p}:{},pos:[i1(r1(g[0],0),-1e26,p_),i1(r1(g[1],.3),-1e26,p_),i1(r1(g[2],0),-1e26,p_)],rotDeg:[i1(r1(_[0],0),-360,360),i1(r1(_[1],0),-360,360),i1(r1(_[2],0),-360,360)],scale:i?(()=>{let e=n_(i,1e3);return[i1(e.halfExtents[0],d_,f_),i1(e.halfExtents[1],d_,f_),i1(e.halfExtents[2],d_,f_)]})():[i1(r1(v[0],.14),d_,f_),i1(r1(v[1],.14),d_,f_),i1(r1(v[2],.14),d_,f_)],customMesh:i,innerRadiusRatio:i1(r1(n.innerRadiusRatio,.68),.18,.9),teeth:Math.max(6,Math.min(24,Math.round(r1(n.teeth,12)))),weldGroupId:h,isStatic:!!n.isStatic,tempK:i1(r1(n.tempK,300),1.8,3e9),initVel:[i1(r1(b[0],0),-299792458,m_),i1(r1(b[1],0),-299792458,m_),i1(r1(b[2],0),-299792458,m_)],initAngVel:[i1(r1(x[0],0),-1e12,h_),i1(r1(x[1],0),-1e12,h_),i1(r1(x[2],0),-1e12,h_)],magnetizationT:[i1(r1(y[0],0),-2.5,2.5),i1(r1(y[1],0),-2.5,2.5),i1(r1(y[2],0),-2.5,2.5)],coilCurrentA:i1(r1(n.coilCurrentA,0),-5e6,5e6),cavityFill:o,continuum:!!n.continuum,densityKgM3:C}}function h1(e,t=null,n=null){let r=t||i(e?.material||`Fe`,e?.isotope||null,e?.polytopeId||null),a=f1(e,1),o=Math.max(1e-48,a.vol),s=Math.cbrt(3*o/(4*Math.PI)),c=Math.max(1.8,Number(e?.tempK)||300),l=Math.max(1,Number(r?.boilTempK)||100),u=Math.max(1,Number(r?.rhoSolid)||1e3),d=e?.densityKgM3!=null&&Number.isFinite(e.densityKgM3)&&e.densityKgM3>0?e.densityKgM3:null,f=d!==null&&d<.1*u,p=c>((n&&Number.isFinite(Number(n.ambientPressurePa))?Number(n.ambientPressurePa):101325)<100&&l<120?l*.45:l),m=!!(!e?.isStatic&&!e?.weldGroupId&&s>=1e7&&(f||p)),h=Array.isArray(r?.species)?r.species:[],_=h.length===1&&h[0].Z===1&&(Number(h[0].count)||1)===1&&c<1800?2:1,v=Math.max(1e-28,(Number(r?.molarMassKgMol)||.002)*_/v_),y=2*s*__*c/(v*g_),b=y/y_,x=Math.min(.01*u,Math.max(x_,1.15*y/o)),S=d===null?m?x:u:d,C=S*o,w=C/y_,T=Math.sqrt(3*Math.PI/(32*g_*Math.max(1e-30,S))),E=g(r);return{volumeM3:o,rEffM:s,boundRSi:a.boundR,tempK:c,boilTempK:l,rhoSolid:u,densityKgM3:S,hasExplicitDensity:d!==null,massKg:C,massSolar:w,jeansMassKg:y,jeansMassSolar:b,jeansSupercritical:C>=y,freeFallTimeS:T,isSelfGravitatingGasCloud:m,xH:E.xH,xHe:E.xHe,xZ:E.xZ}}function g1(e,t,n=[],r=null){let i=e?.scale||[.1,.1,.1],a=Math.max(d_,(Math.abs(i[0]||0)+Math.abs(i[1]||0)+Math.abs(i[2]||0))/3),o=s(t),c=Math.max(4,Number(e?.tempK)||Number(r?.ambientTempK)||300),l=4/3*Math.PI*a*a*a,u=h1(e,t,r),d=a>=1e-6&&a<=.05,f=!(!e||e.shape!==`Sphere`&&e.shape!==`Cylinder`||e.isStatic||e.weldGroupId||u.isSelfGravitatingGasCloud),p=Array.isArray(n)&&n.some(t=>t&&t!==e&&(Number(t.tempK)||0)>=5e4),m=Array.isArray(n)&&n.some(t=>{if(!t||t===e)return!1;let n=Math.abs(Number(t.coilCurrentA)||0),r=Array.isArray(t.magnetizationT)?Math.hypot(Number(t.magnetizationT[0])||0,Number(t.magnetizationT[1])||0,Number(t.magnetizationT[2])||0):0;return n>=1e4||r>=.5}),h=!!(f&&d&&(e.continuum||o.isFusionFuel&&(p||m))),g=Number.isFinite(Number(e?.densityKgM3))&&Number(e.densityKgM3)>0?Number(e.densityKgM3):Number(t?.rhoSolid)||170;!(Number(e?.densityKgM3)>0)&&t?.species?.length===1&&t.species[0].Z<=2&&(c<=35&&t.species[0].Z===1?g=85*(o.meanIonMassAmu/1.007825):c>50&&(g=i1(+o.meanIonMassAmu,1,6))),g=i1(g,.5,25e3);let _=g*l,v=i1(240*o.avgZ**.65/Math.sqrt(Math.max(1,o.meanIonMassAmu/2.0141)),80,640);return{isIcfTarget:h,rEffM:a,boundRSi:Math.hypot(i[0]||0,i[1]||0,i[2]||0),volM3:l,rho0KgM3:g,massKg:_,tempK:c,meanIonMassAmu:o.meanIonMassAmu,avgZ:o.avgZ,fD:o.fD,fT:o.fT,fHe3:o.fHe3,isFusionFuel:o.isFusionFuel,kappaXrayM2Kg:v}}function _1(e={}){let t=e&&typeof e==`object`&&!Array.isArray(e)?e:{},n=Array.isArray(t.parts)?t.parts.filter(e=>e&&typeof e==`object`&&!Array.isArray(e)).slice(0,384):[],r=new Set,i=n.map((e,t)=>{let n=m1(e,t),i=n.id,a=1;for(;r.has(i);)i=`${n.id.slice(0,56)}-${a}`,a+=1;return r.add(i),{...n,id:i}}),a=typeof t.environment==`string`&&Object.prototype.hasOwnProperty.call(e1,t.environment)?t.environment:`earth_lab`,o=p1(t.id,64,``),s=p1(t.name,80,``),c=n1(t.workingScaleM),l=c!==null&&c>0?c_(c):null,u=n1(t.simDtSec),d=u!==null&&u>0?i1(u,1e-12,1e16):null,f=n1(t.savedAtMs),p={schema:l_,id:o||`custom-assembly`,name:s||`Untitled Assembly`,description:p1(t.description,320,``),environment:a,parts:i,eshkolClosure:function(e){if(!e||typeof e!=`object`||Array.isArray(e)||e.schema!==`ulg.workshop.eshkol-distilled-closure.v1`||!Array.isArray(e.validityBox)||e.validityBox.length<2)return null;let t=n1(e.validityBox[0]),n=n1(e.validityBox[1]);if(t===null||n===null||!(n>t)||!Array.isArray(e.coefficients)||e.coefficients.length===0||e.coefficients.length>64)return null;let r=[];for(let t=0;t<e.coefficients.length;t+=1){let n=n1(e.coefficients[t]);if(n===null)return null;r.push(n)}let i=n1(e.degree),a=n1(e.maxRelError),o=n1(e.maxAbsError);if(i===null||a===null||a<0)return null;let s=p1(e.axisName,48,`temperatureK`),c=p1(e.axisUnit,16,``),l=p1(e.observable,48,`observable`),u=p1(e.outputUnit,16,``),d=p1(e.geometryFingerprint,128,``),f=Array.isArray(e.packedGpuTable)&&e.packedGpuTable.length<=256?e.packedGpuTable.map(e=>r1(e,0)):[];return Object.freeze({schema:u_,lawId:p1(e.lawId,128,`workshop-distilled:${l}`),sourceHash:p1(e.sourceHash,128,``),domainHash:p1(e.domainHash,128,``),invalidationKey:p1(e.invalidationKey,128,``),geometryFingerprint:d,axisName:s,axisUnit:c,observable:l,outputUnit:u,validityBox:Object.freeze([t,n]),degree:Math.max(1,Math.min(32,Math.trunc(i))),coefficients:Object.freeze(r),packedGpuTable:Object.freeze(f),maxAbsError:o===null?0:Math.max(0,o),maxRelError:Math.max(0,a),certifiedWithinTolerance:!!(e.certifiedWithinTolerance&&a<=.25),fallbackPolicy:`strict`,scientificValidation:!1,distilledAtIso:p1(e.distilledAtIso,40,``)})}(t.eshkolClosure)};return l!==null&&(p.workingScaleM=l),d!==null&&(p.simDtSec=d),f!==null&&f>0&&(p.savedAtMs=Math.trunc(f)),typeof t.floorEnabled==`boolean`&&(p.floorEnabled=t.floorEnabled),typeof t.gravityEnabled==`boolean`&&(p.gravityEnabled=t.gravityEnabled),p}var v1=Math.cos(-.45),y1=Math.sin(-.45),b1=Math.cos(.45),x1=Math.sin(.45);function S1(e,t,n=null){let r=t[0],i=t[1],a=t[2],o=e.scale,s=Math.max(Math.abs(o[0]),Math.abs(o[1]),Math.abs(o[2]),d_)>=.015,c=s?.015:d_,l=Math.max(c,o[0]),u=Math.max(c,o[1]),d=Math.max(c,o[2]),f=e.shape;if(f===`CustomMesh`&&e.customMesh)return a_(e.customMesh,[r,i,a],n);if(f===`Sphere`){let e=Math.max(c,(l+u+d)/3);return Math.hypot(r,i,a)-e}if(f===`Cylinder`||f===`Gear`){let e=.5*(l+d),t=Math.hypot(r,a)-e,n=Math.abs(i)-u;return Math.hypot(Math.max(t,0),Math.max(n,0))+Math.min(Math.max(t,n),0)}if(f===`Tube`){let t=.5*(l+d),n=t*i1(e.innerRadiusRatio||.65,.15,.92),o=Math.hypot(r,a),s=Math.max(o-t,n-o),c=Math.abs(i)-u;return Math.hypot(Math.max(s,0),Math.max(c,0))+Math.min(Math.max(s,c),0)}if(f===`Torus`){let e=.5*(l+d),t=Math.max(s?.02:d_,e*.72),n=Math.max(s?.012:d_,Math.min(u,e*.28));return Math.hypot(Math.hypot(r,a)-t,i)-n}if(f===`Cone`){let e=.5*(l+d),t=2*u,n=Math.hypot(r,a),o=i-u,s=-t,c=e*e+s*s,f=i1((n*e+o*s)/Math.max(1e-60,c),0,1),p=n-e*f,m=o-s*f,h=n-e*i1(n/Math.max(1e-30,e),0,1),g=o+t,_=Math.min(p*p+m*m,h*h+g*g),v=Math.max(s*(n-e)-e*(o+t),-(o+t),o);return Math.sqrt(_)*(v<=0?-1:1)}if(f===`Blade`){let e=r*v1-a*y1,t=r*y1+a*v1;r=e,a=t}let p=Math.abs(r)-l,m=Math.abs(i)-u,h=Math.abs(a)-d;return Math.hypot(Math.max(p,0),Math.max(m,0),Math.max(h,0))+Math.min(Math.max(p,m,h),0)}function C1(e){let t=a1(e.rotDeg),n=s1(t),r=e.pos,i=e.scale,a=Math.max(Math.abs(i[0]),Math.abs(i[1]),Math.abs(i[2]),d_)>=.015,o=a?.015:d_,s=Math.max(o,i[0]),c=Math.max(o,i[1]),l=Math.max(o,i[2]),u=e.shape,d=[],f=null;if(u===`CustomMesh`&&e.customMesh){f=i_(e.customMesh);for(let t=0;t<e.customMesh.verts.length;t+=1)d.push([...e.customMesh.verts[t]]);for(let t=0;t<e.customMesh.faces.length;t+=1){let{center:n}=Tg(e.customMesh.verts,e.customMesh.faces[t]);d.push(n)}}else if(u===`Sphere`){let e=Math.max(o,(s+c+l)/3);d.push([0,0,0],[e,0,0],[-e,0,0],[0,e,0],[0,-e,0],[0,0,e],[0,0,-e]);let t=e/Math.sqrt(3);for(let e of[-t,t])for(let n of[-t,t])for(let r of[-t,t])d.push([e,n,r])}else if(u===`Tube`){let t=.5*(s+l),n=t*i1(e.innerRadiusRatio||.65,.15,.92),r=.5*(t+n);for(let e of[-c,0,c])for(let i=0;i<12;i+=1){let a=i/12*Math.PI*2,o=Math.cos(a),s=Math.sin(a);d.push([t*o,e,t*s]),d.push([r*o,e,r*s]),d.push([n*o,e,n*s])}}else if(u===`Cylinder`||u===`Gear`){let e=.5*(s+l);d.push([0,0,0],[0,-c,0],[0,c,0]);for(let t of[-c,0,c])for(let n=0;n<12;n+=1){let r=n/12*Math.PI*2;d.push([e*Math.cos(r),t,e*Math.sin(r)])}}else if(u===`Cone`){let e=.5*(s+l);d.push([0,c,0],[0,-c,0],[0,0,0]);for(let t=0;t<12;t+=1){let n=t/12*Math.PI*2,r=Math.cos(n),i=Math.sin(n);d.push([e*r,-c,e*i],[.5*e*r,0,.5*e*i])}}else if(u===`Torus`){let e=.5*(s+l),t=Math.max(a?.02:d_,e*.72),n=Math.max(a?.012:d_,Math.min(c,e*.28));for(let e=0;e<16;e+=1){let r=e/16*Math.PI*2,i=Math.cos(r),a=Math.sin(r);d.push([t*i,0,t*a],[(t+n)*i,0,(t+n)*a],[(t-n)*i,0,(t-n)*a],[t*i,n,t*a],[t*i,-n,t*a])}}else for(let e of[-1,0,1])for(let t of[-1,0,1])for(let n of[-1,0,1]){let r=e*s,i=t*c,a=n*l;if(u===`Blade`){let e=r*b1-a*x1,t=r*x1+a*b1;r=e,a=t}d.push([r,i,a])}let p=1/0,m=1/0,h=1/0,g=-1/0,_=-1/0,v=-1/0,y=Array(d.length);for(let e=0;e<d.length;e+=1){let n=l1(t,d[e]),i=n[0]+r[0],a=n[1]+r[1],o=n[2]+r[2];y[e]=[i,a,o],i<p&&(p=i),i>g&&(g=i),a<m&&(m=a),a>_&&(_=a),o<h&&(h=o),o>v&&(v=o)}return{part:e,pos:r,invQ:n,customSdfCache:f,worldPts:y,min:[p,m,h],max:[g,_,v]}}function w1(e,t){let n=[t[0]-e.pos[0],t[1]-e.pos[1],t[2]-e.pos[2]];return S1(e.part,l1(e.invQ,n),e.customSdfCache)}function T1(e,t,n=C_,r=null,i=null){let a=r||C1(e),o=i||C1(t),s=Math.max(0,a.min[0]-o.max[0],o.min[0]-a.max[0]),c=Math.max(0,a.min[1]-o.max[1],o.min[1]-a.max[1]),l=Math.max(0,a.min[2]-o.max[2],o.min[2]-a.max[2]);if(s*s+c*c+l*l>n*n)return!1;for(let e=0;e<a.worldPts.length;e+=1)if(w1(o,a.worldPts[e])<=n)return!0;for(let e=0;e<o.worldPts.length;e+=1)if(w1(a,o.worldPts[e])<=n)return!0;let u=.5*n,d=Math.max(a.min[0],o.min[0])-u,f=Math.min(a.max[0],o.max[0])+u,p=Math.max(a.min[1],o.min[1])-u,m=Math.min(a.max[1],o.max[1])+u,h=Math.max(a.min[2],o.min[2])-u,g=Math.min(a.max[2],o.max[2])+u;if(d<=f&&p<=m&&h<=g)for(let e=0;e<3;e+=1){let t=d+(f-d)*(e*.5);for(let e=0;e<3;e+=1){let n=p+(m-p)*(e*.5);for(let e=0;e<3;e+=1){let r=[t,n,h+(g-h)*(e*.5)];if(w1(a,r)<=u&&w1(o,r)<=u)return!0}}}return!1}function E1(e=[],t=C_){let n=Array.isArray(e)?e:[],r=n.map(e=>C1(m1(e))),i=new Map,a=[];for(let e=0;e<n.length;e+=1){let t=r[e].part;if(t.weldGroupId){let n=i.get(t.weldGroupId);n||(n={weldGroupId:t.weldGroupId,partIndices:[]},i.set(t.weldGroupId,n),a.push({kind:`weld`,bucket:n})),n.partIndices.push(e)}else a.push({kind:`single`,partIndex:e,key:t.id})}let o=[],s=[];for(let e of a){if(e.kind===`single`){o.push({key:e.key,weldGroupId:null,partIndices:[e.partIndex]});continue}let{weldGroupId:n,partIndices:i}=e.bucket;if(i.length<=1){o.push({key:n,weldGroupId:n,partIndices:[...i]});continue}let a=new Uint8Array(i.length),c=[];for(let e=0;e<i.length;e+=1){if(a[e])continue;a[e]=1;let n=[e],o=[];for(;n.length>0;){let e=i[n.shift()];o.push(e);for(let o=0;o<i.length;o+=1){if(a[o])continue;let s=i[o],c=t;if(t===.0015){let t=Math.max(r[e].part.scale[0],r[e].part.scale[1],r[e].part.scale[2]),n=Math.max(r[s].part.scale[0],r[s].part.scale[1],r[s].part.scale[2]),i=Math.min(t,n);(i<.005||i>6)&&(c=Math.max(d_,i*.015))}T1(r[e].part,r[s].part,c,r[e],r[s])&&(a[o]=1,n.push(o))}}c.push(o)}if(c.length===1)o.push({key:n,weldGroupId:n,partIndices:c[0]});else{s.push({weldGroupId:n,componentCount:c.length,components:c.map(e=>e.map(e=>r[e].part.id))});for(let e=0;e<c.length;e+=1)o.push({key:`${n}#${e}`,weldGroupId:n,partIndices:c[e]})}}return{groups:o,disconnectedWeldSplits:s,probes:r}}function e0(e){let t=Math.max(d_,Math.abs(e.scale?.[0]||0),Math.abs(e.scale?.[1]||0),Math.abs(e.scale?.[2]||0));return Math.max(-64,Math.min(96,Math.round(Math.log2(t/.14))))}function t0(e,t){return!e||t===1?e:{...e,verts:e.verts.map(e=>[e[0]*t,e[1]*t,e[2]*t]),virtualMirrorPlane:e.virtualMirrorPlane?{normal:[...e.virtualMirrorPlane.normal],d:e.virtualMirrorPlane.d*t}:null}}function n0(e=[],t=null,n=[0,0,0],{excludeOrigIndices:r=null,liveBodiesByOrigIdx:i=null}={}){let a=[],o=4*Math.PI*1e-7,s=0,c=0,l=0,d=0,f=0,p=0,m=0;for(let h=0;h<e.length;h+=1){if(r&&r.has(h))continue;let g=e[h];if(!g)continue;let _=i?i.get(h):null,v=!!(_&&Number(_.tempK)>=1e5);if(_&&(_.outsideActiveChart||!v&&Number.isFinite(_.intactFrac)&&_.intactFrac<.05))continue;let y=u(g.material,g.isotope,g.polytopeId||null),b=t?.materials?t.materials[t.keyToIndex.get(y)??0]:null,x=_?.pos||g.pos||[0,0,0],S=_?.quat||a1(g.rotDeg||[0,0,0]),C=g.scale||[.001,.001,.001],w=Math.abs(C[0]||0),T=Math.abs(C[1]||0),E=Math.abs(C[2]||0),D=8*(w*T+T*E+E*w);if(g.shape===`Sphere`){let e=(w+T+E)/3;D=4*Math.PI*e*e}else if(g.shape===`Cylinder`||g.shape===`Gear`){let e=.5*(w+E);D=2*Math.PI*e*e+4*Math.PI*e*T}else if(g.shape===`Tube`){let e=.5*(w+E),t=e*i1(g.innerRadiusRatio||.65,.15,.92);D=4*Math.PI*(e+t)*T+2*Math.PI*Math.max(0,e*e-t*t)}else if(g.shape===`Torus`){let e=.5*(w+E),t=e*.72,n=Math.min(T,e*.28);D=4*Math.PI*Math.PI*t*n}let O=b?.f0Rgb?(b.f0Rgb[0]+b.f0Rgb[1]+b.f0Rgb[2])/3:.2,k=Math.max(4,Number(_?.tempK??g.tempK)||300),A=i1(1-O*.75,.22,.96),j=k>=5e4?Math.max(.85,A):A,M=Math.max(1e-12,D);if(g.shape===`Tube`||g.shape===`Torus`){let e=.5*(w+E),t=g.shape===`Torus`?Math.max(0,e*.44):e*i1(g.innerRadiusRatio||.65,.15,.92),n=.5*(e+t),r=M*.25,i=Math.max(1e-6,Math.hypot(Math.max(1e-6,e-t)*.5,T)*.8),o=[[n,0,0],[-n,0,0],[0,0,n],[0,0,-n]];for(let e=0;e<o.length;e+=1){let t=l1(S,o[e]);a.push(Object.freeze({origPartIndex:h,posSi:Object.freeze([x[0]+t[0],x[1]+t[1],x[2]+t[2]]),radiusM:i,areaM2:r,tempK:k,emissivity:j}))}}else a.push(Object.freeze({origPartIndex:h,posSi:Object.freeze([x[0],x[1],x[2]]),radiusM:Math.max(1e-6,Math.hypot(w,T,E)*.6),areaM2:M,tempK:k,emissivity:j}));let N=n[0]-(Number(x[0])||0),P=n[1]-(Number(x[1])||0),F=n[2]-(Number(x[2])||0),I=Math.hypot(N,P,F),L=Number(g.coilCurrentA)||0;if(Math.abs(L)>1&&(b?.sigmaSPerM||0)>1){let e=Number(b?.tcScK)||0,t=L*(e>1?k<e?1:.02:1),n=l1(S,[0,1,0]),r=Math.max(1e-6,.5*(w+E)),i=g.shape===`Torus`?r*.44:g.shape===`Tube`?r*i1(g.innerRadiusRatio||.65,.15,.92):0,a=Math.max(1e-6,g.shape===`Tube`||g.shape===`Torus`?.5*(r+i):r),u=N*n[0]+P*n[1]+F*n[2],h=Math.max(0,I*I-u*u),_=(a*a+u*u+.5*h)**1.5,v=o*t*a*a/Math.max(1e-24,2*_);s+=n[0]*v,c+=n[1]*v,l+=n[2]*v;let y=a/Math.max(a,Math.hypot(a,I)),x=Math.abs(t)*y;d+=x,f+=n[0]*x,p+=n[1]*x,m+=n[2]*x}let R=Array.isArray(g.magnetizationT)?g.magnetizationT:[0,0,0],z=Math.hypot(R[0]||0,R[1]||0,R[2]||0);if(z>1e-4&&(b?.mSatT||0)>.05){let e=Number(b?.curieTK)||0;if(e>1&&k<e){let t=Math.sqrt(Math.max(0,1-k/e*(k/e))),n=Math.min(1,(b.mSatT||1)/z)*t,r=l1(S,[R[0]*n,R[1]*n,R[2]*n]),i=Math.max(1e-6,Math.hypot(w,T,E));if(I<=i*1.15)s+=.667*r[0],c+=.667*r[1],l+=.667*r[2];else{let e=Math.max(1e-18,8*w*T*E),t=Math.max(i,I),n=N/t,a=P/t,o=F/t,u=r[0]*n+r[1]*a+r[2]*o,d=e/(4*Math.PI*t*t*t);s+=d*(3*u*n-r[0]),c+=d*(3*u*a-r[1]),l+=d*(3*u*o-r[2])}}}}let h=0;for(let e=0;e<a.length;e+=1)a[e].tempK>h&&(h=a[e].tempK);let g=Math.hypot(s,c,l),_=Math.hypot(f,p,m),v=_>1e-6?[f/_,p/_,m/_]:g>1e-6?[s/g,c/g,l/g]:[0,1,0],y=g>=.05||d>=1e4,b=Object.freeze({bExtT:Object.freeze([i1(s,-2e3,2e3),i1(c,-2e3,2e3),i1(l,-2e3,2e3)]),bExtMagT:i1(g,0,2e3),pinchCurrentA:i1(d,0,5e7),pinchAxis:Object.freeze(v),hasExternalEm:y});return{emittersSi:a,maxEmitterTempK:h,externalEm:b}}function r0(e,{gridDims:t=[24,18,24],domainPaddingM:n=.55}={}){let r=_1(e),i=t1(r),a=r.parts.map(e=>u(e.material,e.isotope,e.polytopeId||null)),o=p(a),c=function(e){let t=Array.isArray(e?.parts)?e.parts:[],n=e?.workingScaleM!=null&&Number.isFinite(e.workingScaleM)&&e.workingScaleM>0?c_(e.workingScaleM):null,r=!0,i=!0,a=!0,o=!1,s=1/0,c=-1/0,l=Array(t.length);for(let e=0;e<t.length;e+=1){let n=t[e],u=Math.max(d_,Math.abs(n.scale?.[0]||0),Math.abs(n.scale?.[1]||0),Math.abs(n.scale?.[2]||0));(u<.005||u>6)&&(r=!1);let d=Math.max(Math.abs(n.pos?.[0]||0),Math.abs(n.pos?.[1]||0),Math.abs(n.pos?.[2]||0));(d>24||(n.pos?.[1]||0)<-.5)&&(i=!1);let f=n.isStatic?2e3:96;(u<.005||u>f||d>12e3||(n.pos?.[1]||0)<-.5)&&(a=!1);let p=e0(n);l[e]=p,p>=-2&&p<=2&&d<=12e3&&(o=!0),p<s&&(s=p),p>c&&(c=p)}let u=n===null||n>=.1&&n<=10,d=t.length>0?r&&i||a&&o:u,f=0;if(!d){if(t.length>0){let e=[...l].sort((e,t)=>e-t);f=e[Math.floor(e.length/2)]}else n!==null&&(f=Math.max(-64,Math.min(96,Math.round(Math.log2(n)))))}let p=f===0?1:2**f,m=f===0?1:p<=1?Math.sqrt(p):Math.min(Math.sqrt(p),1e8),h=p/m,g=p*p*p,_=g*h*h,v=[0,0,0];if(!d&&t.length>0){let e=1/0,n=-1/0,r=1/0,i=-1/0,a=1/0,o=-1/0,s=0;for(let c=0;c<t.length;c+=1){if(Math.abs(l[c]-f)>12)continue;let u=t[c],d=Math.hypot(u.scale[0],u.scale[1],u.scale[2]);e=Math.min(e,u.pos[0]-d),n=Math.max(n,u.pos[0]+d),r=Math.min(r,u.pos[1]-d),i=Math.max(i,u.pos[1]+d),a=Math.min(a,u.pos[2]-d),o=Math.max(o,u.pos[2]+d),s+=1}if(s===0){let s=t[0];e=n=s.pos[0],r=i=s.pos[1],a=o=s.pos[2]}let c=.5*(e+n),u=.5*(a+o);v=[c,r>=-2*p&&i<=32*p?0:Math.floor(r/p)*p,u]}let y=Math.max(-7,-64-f),b=Math.min(8,y+15,96-f),x=R({referenceSpacingM:.14,rootGlobalBaseLevel:f,rootLocalMinLevel:y,rootLocalMaxLevel:Math.max(y,b),maxActiveCharts:64,minIdleEpochsBeforeRetire:16}),S=new Map,C=Array(t.length);for(let e=0;e<t.length;e+=1){let t=l[e],n=x.ensureChartForScaleLevel({targetGlobalLevel:t,localSpanLevels:16,label:`workshop-L${t}`});C[e]=n.chartId,S.set(n.chartId,(S.get(n.chartId)||0)+1)}if(t.length===0)x.setChartOccupancy(0,1);else for(let[e,t]of S.entries())x.setChartOccupancy(e,t);let w=x.snapshotAtlas(),T=P(w),E=j(v[0]),D=j(v[1]),O=j(v[2]),k=Number.isFinite(s)?s:f,A=Number.isFinite(c)?c:f,M=Math.max(0,(A-k)*Math.LOG10E*Math.LN2),N=f>=10?g_*m*m:0,F=(0-v[1])/p;return{globalBaseLevel:f,chartScaleM:p,chartOriginM:v,chartOriginHi:[E[0],D[0],O[0]],chartOriginLo:[E[1],D[1],O[1]],timeScaleS:m,velocityScaleMS:h,massScaleKg:g,energyScaleJ:_,selfGravityGChart:N,floorYChart:F,isIdentityChart:d,minPartLevel:k,maxPartLevel:A,spanOrdersOfMagnitude:Number(M.toFixed(2)),activeChartCount:w.chartCount,partLevels:l,partChartIds:C,scaleAtlas:w,packedScaleCharts:T}}(r),{globalBaseLevel:l,chartScaleM:d,chartOriginM:f,timeScaleS:m,isIdentityChart:h,partLevels:g,partChartIds:_,scaleAtlas:v,packedScaleCharts:y}=c,b=1/d,x=m/d,S=[],C=[],w=[],T=[],E=[],D=[];for(let e=0;e<r.parts.length;e+=1){let t=r.parts[e],n=g[e],a=!h&&Math.abs(n-l)>12,s=u(t.material,t.isotope,t.polytopeId||null),c=o.keyToIndex.get(s)??0,d=o.materials[c],p=h1(t,d,i);if(p.isSelfGravitatingGasCloud&&!a){T.push({...t,origPartIndex:e,shapeId:w_[t.shape]??2,matIdx:c,scaleLevel:n,chartId:_[e],densityKgM3:p.densityKgM3,massKg:p.massKg,massSolar:p.massSolar,jeansMassKg:p.jeansMassKg,jeansMassSolar:p.jeansMassSolar,jeansSupercritical:p.jeansSupercritical,freeFallTimeS:p.freeFallTimeS,rEffM:p.rEffM,boundRSi:p.boundRSi,xH:p.xH,xHe:p.xHe,xZ:p.xZ});continue}let v=g1(t,d,r.parts,i);if(v.isIcfTarget&&!a){E.push({...t,origPartIndex:e,shapeId:w_[t.shape]??2,matIdx:c,scaleLevel:n,chartId:_[e],densityKgM3:v.rho0KgM3,massKg:v.massKg,rEffM:v.rEffM,boundRSi:v.boundRSi,meanIonMassAmu:v.meanIonMassAmu,avgZ:v.avgZ,fD:v.fD,fT:v.fT,fHe3:v.fHe3,isFusionFuel:v.isFusionFuel,kappaXrayM2Kg:v.kappaXrayM2Kg});continue}!a&&(t.shape===`Sphere`||t.shape===`Cylinder`)&&!t.isStatic&&!t.weldGroupId&&!p.isSelfGravitatingGasCloud&&v.rEffM>=1e-6&&v.rEffM<=.05&&(v.isFusionFuel||t.continuum)&&D.push(Object.freeze({origPartIndex:e,matIdx:c,pos:Object.freeze([...t.pos]),rEffM:v.rEffM,rho0KgM3:v.rho0KgM3,massKg:v.massKg,tempK:v.tempK,meanIonMassAmu:v.meanIonMassAmu,avgZ:v.avgZ,fD:v.fD,fT:v.fT,fHe3:v.fHe3,isFusionFuel:v.isFusionFuel,kappaXrayM2Kg:v.kappaXrayM2Kg}));let y=t;if(!h){let e=a?[.14,.14,.14]:[i1(t.scale[0]*b,1e-4,2048),i1(t.scale[1]*b,1e-4,2048),i1(t.scale[2]*b,1e-4,2048)],n=a?[0,-1e5,0]:[i1((t.pos[0]-f[0])*b,-4096,4096),i1((t.pos[1]-f[1])*b,-4096,4096),i1((t.pos[2]-f[2])*b,-4096,4096)];y={...t,pos:n,scale:e,customMesh:!a&&t.customMesh?t0(t.customMesh,b):null,isStatic:a?!0:t.isStatic,initVel:a?[0,0,0]:[i1(t.initVel[0]*x,-5e6,5e6),i1(t.initVel[1]*x,-5e6,5e6),i1(t.initVel[2]*x,-5e6,5e6)],initAngVel:a?[0,0,0]:[i1(t.initAngVel[0]*m,-80,80),i1(t.initAngVel[1]*m,-80,80),i1(t.initAngVel[2]*m,-80,80)]}}y.continuum&&!a?w.push({...y,matIdx:c}):(S.push(y),C.push({origPartIndex:e,posSi:[...t.pos],scaleSi:[...t.scale],scaleLevel:n,chartId:_[e],outsideActiveChart:a}))}let{groups:O,disconnectedWeldSplits:k}=E1(S,C_);if(O.length>96)throw RangeError(`Assembly exceeds 96 rigid body limit (${O.length} physical bodies)`);let A=[],M=[],N=1/0,F=0,I=1/0,L=1/0,z=-1/0,B=1.6,V=-1/0,ee=1/0,H=1/0,U=1/0,W=-1/0,te=1.6,ne=-1/0;for(let e=0;e<w.length;e+=1){let t=w[e],n=Math.hypot(t.scale[0],t.scale[1],t.scale[2]);N=Math.min(N,t.pos[0]-n),z=Math.max(z,t.pos[0]+n),L=Math.min(L,t.pos[1]-n),F=Math.min(F,Math.max(0,t.pos[1]-n)),B=Math.max(B,t.pos[1]+n),I=Math.min(I,t.pos[2]-n),V=Math.max(V,t.pos[2]+n)}let G=!1,re=!1,ie=!1,ae=!1,oe=!1,se=!1,ce=1/0,le=-1/0;for(let e=0;e<O.length;e+=1){let t=O[e],n=t.partIndices.map(e=>{let t=S[e],n=C[e],r=u(t.material,t.isotope,t.polytopeId||null),i=o.keyToIndex.get(r)??0,a=o.materials[i],s=f1(t,t.densityKgM3!=null&&t.densityKgM3>0?t.densityKgM3:a.rhoSolid),c=a1(t.rotDeg);return{partIndex:e,origPartIndex:n.origPartIndex,meta:n,part:t,matIdx:i,mat:a,geom:s,qWorld:c}}),a=n.every(e=>e.meta.outsideActiveChart),c=a||n.some(e=>e.part.isStatic),l=0,p=0,m=0,g=0,_=0,v=0,y=0,b=0,x=0,w=0,T=0;for(let e of n){let t=e.geom.comLocal?l1(e.qWorld,e.geom.comLocal):[0,0,0];e.posCm=[e.part.pos[0]+t[0],e.part.pos[1]+t[1],e.part.pos[2]+t[2]],l+=e.geom.mass,p+=e.geom.mass*e.posCm[0],m+=e.geom.mass*e.posCm[1],g+=e.geom.mass*e.posCm[2],_+=e.geom.mass*e.part.tempK,v+=e.geom.mass*e.part.initVel[0],y+=e.geom.mass*e.part.initVel[1],b+=e.geom.mass*e.part.initVel[2],x+=e.geom.mass*e.part.initAngVel[0],w+=e.geom.mass*e.part.initAngVel[1],T+=e.geom.mass*e.part.initAngVel[2];let n=Math.hypot(e.part.magnetizationT[0],e.part.magnetizationT[1],e.part.magnetizationT[2]);(e.mat.nuclear.macroSigF2>1e-4||e.mat.nuclear.macroSigF1>1e-4)&&(G=!0),(e.mat.isElectrolyte||e.mat.mSatT>.05&&n>1e-4||Math.abs(e.part.coilCurrentA)>1)&&(re=!0),!e.mat.isElectrolyte&&e.mat.sigmaSPerM>10&&(e.part.tempK<ce&&(ce=e.part.tempK),e.part.tempK>le&&(le=e.part.tempK)),e.part.cavityFill===`h2o`&&(se=ie=!0),e.part.cavityFill===`fuel_air`&&(oe=ie=!0),e.part.cavityFill===`dt_plasma`&&(ae=re=!0)}let E=l>0?1/l:0;p*=E,m*=E,g*=E,_*=E,v*=E,y*=E,b*=E,x*=E,w*=E,T*=E;let D=[0,Math.sin(-.225),0,Math.cos(-.225)],k=[0,0,0,0,0,0,0,0,0],j=!1;for(let e of n){let t=e.part.shape===`Blade`?c1(o1(e.qWorld,D)):e.qWorld;e.qInertia=t;let n=u1(t);if(e.geom.inertiaTensor3x3){j=!0;let t=e.geom.inertiaTensor3x3,r=[0,0,0,0,0,0,0,0,0];for(let e=0;e<3;e+=1)for(let i=0;i<3;i+=1)r[e*3+i]=n[e*3+0]*t[0+i]+n[e*3+1]*t[3+i]+n[e*3+2]*t[6+i];for(let e=0;e<3;e+=1)for(let t=0;t<3;t+=1)k[e*3+t]+=r[e*3+0]*n[t*3+0]+r[e*3+1]*n[t*3+1]+r[e*3+2]*n[t*3+2]}else{let[t,r,i]=e.geom.inertiaLocal;for(let e=0;e<3;e+=1)for(let a=0;a<3;a+=1)k[e*3+a]+=n[e*3+0]*t*n[a*3+0]+n[e*3+1]*r*n[a*3+1]+n[e*3+2]*i*n[a*3+2]}let r=e.posCm[0]-p,i=e.posCm[1]-m,a=e.posCm[2]-g,o=r*r+i*i+a*a;k[0]+=e.geom.mass*(o-r*r),k[1]+=e.geom.mass*(-r*i),k[2]+=e.geom.mass*(-r*a),k[3]+=e.geom.mass*(-i*r),k[4]+=e.geom.mass*(o-i*i),k[5]+=e.geom.mass*(-i*a),k[6]+=e.geom.mass*(-a*r),k[7]+=e.geom.mass*(-a*i),k[8]+=e.geom.mass*(o-a*a)}let{diag:P,quat:F}=n.length===1&&!j?{diag:n[0].geom.inertiaLocal,quat:n[0].qInertia}:d1(k),R=s1(F),ue=M.length,K=.05;for(let t of n){let n=l1(R,[t.part.pos[0]-p,t.part.pos[1]-m,t.part.pos[2]-g]),a=c1(o1(R,t.qWorld)),c=Math.hypot(n[0],n[1],n[2])+t.geom.boundR;c>K&&(K=c),t.meta.outsideActiveChart||(N=Math.min(N,t.part.pos[0]-t.geom.boundR),z=Math.max(z,t.part.pos[0]+t.geom.boundR),L=Math.min(L,t.part.pos[1]-t.geom.boundR),B=Math.max(B,t.part.pos[1]+t.geom.boundR),I=Math.min(I,t.part.pos[2]-t.geom.boundR),V=Math.max(V,t.part.pos[2]+t.geom.boundR));let l=s(t.mat),f=!!((l.isFusionFuel||l.isTritiumBreeder)&&r.parts.some(e=>{if(!e||e===t.part)return!1;let n=u(e.material,e.isotope,e.polytopeId||null),r=o.materials[o.keyToIndex.get(n)??0];if(!((r?.nuclear?.macroSigF1||0)>1e-4||(r?.nuclear?.macroSigF2||0)>1e-4||e.cavityFill===`dt_plasma`||Math.abs(Number(e.coilCurrentA)||0)>1||Math.abs((Number(e.tempK)||0)-i.ambientTempK)>1e3))return!1;let a=Array.isArray(t.meta?.posSi)?t.meta.posSi:t.part.pos,s=(a[0]||0)-(e.pos?.[0]||0),c=(a[1]||0)-(e.pos?.[1]||0),l=(a[2]||0)-(e.pos?.[2]||0);return Math.hypot(s,c,l)<=4*d}));!t.meta.outsideActiveChart&&(t.mat.nuclear.macroSigF2>1e-4||t.mat.nuclear.macroSigF1>1e-4||t.part.cavityFill!==`none`||t.mat.isElectrolyte||t.mat.mSatT>.05&&Math.hypot(t.part.magnetizationT[0],t.part.magnetizationT[1],t.part.magnetizationT[2])>1e-4||Math.abs(t.part.coilCurrentA)>1||Math.abs(t.part.tempK-i.ambientTempK)>25||f)&&(ee=Math.min(ee,t.part.pos[0]-t.geom.boundR),W=Math.max(W,t.part.pos[0]+t.geom.boundR),H=Math.min(H,t.part.pos[1]-t.geom.boundR),te=Math.max(te,t.part.pos[1]+t.geom.boundR),U=Math.min(U,t.part.pos[2]-t.geom.boundR),ne=Math.max(ne,t.part.pos[2]+t.geom.boundR));let h=t.part.magnetizationT,_=Math.hypot(h[0],h[1],h[2]),v=t.mat.mSatT>1e-4&&_>1e-6?Math.min(_,t.mat.mSatT)/_:0,y=[h[0]*v,h[1]*v,h[2]*v],b=l1(s1(t.qWorld),y);M.push({partIndex:t.partIndex,origPartIndex:t.origPartIndex,partId:t.part.id,bodyIdx:e,shapeId:w_[t.part.shape]??0,customMesh:t.part.customMesh||null,matIdx:t.matIdx,localPos:n,localQuat:a,scale:[...t.part.scale],scaleSi:[...t.meta.scaleSi],scaleLevel:t.meta.scaleLevel,chartId:t.meta.chartId,outsideActiveChart:t.meta.outsideActiveChart,innerRadiusRatio:t.part.innerRadiusRatio,teeth:t.part.teeth,cavityFillId:E_[t.part.cavityFill]??0,magLocal:b,coilCurrentA:t.part.coilCurrentA,tempK:t.part.tempK})}let q=l1(R,[x,w,T]),de=l1(F,[P[0]*q[0],P[1]*q[1],P[2]*q[2]]),J=a?[...n[0].meta.posSi]:[f[0]+p*d,f[1]+m*d,f[2]+g*d];A.push({bodyIdx:e,key:t.key,isStatic:c,outsideActiveChart:a,scaleLevel:n[0].meta.scaleLevel,chartId:n[0].meta.chartId,pos:[p,m,g],posSi:J,quat:F,mass:c?0:l,initMass:l,linMom:c?[0,0,0]:[l*v,l*y,l*b],angMom:c?[0,0,0]:de,inertiaPrin:(()=>{let e=h?1e-5:Math.max(1e-24,l*K*K*1e-4);return[Math.max(e,P[0]),Math.max(e,P[1]),Math.max(e,P[2])]})(),boundR:K,boundRSi:a?Math.hypot(n[0].meta.scaleSi[0],n[0].meta.scaleSi[1],n[0].meta.scaleSi[2]):K*d,subOff:ue,subCnt:n.length,primaryMatIdx:n[0].matIdx,avgTempK:_})}let ue=A.length,K=M.length,q=new Float32Array(Math.max(1,ue)*32);for(let e=0;e<ue;e+=1){let t=A[e],n=e*32;q[n+0]=t.pos[0],q[n+1]=t.pos[1],q[n+2]=t.pos[2],q[n+3]=t.mass,q[n+4]=t.quat[0],q[n+5]=t.quat[1],q[n+6]=t.quat[2],q[n+7]=t.quat[3];let r=i.ambientPressurePa<10;q[n+8]=t.linMom[0],q[n+9]=t.linMom[1],q[n+10]=t.linMom[2],q[n+11]=r?0:.015,q[n+12]=t.angMom[0],q[n+13]=t.angMom[1],q[n+14]=t.angMom[2],q[n+15]=r?0:.012,q[n+16]=t.inertiaPrin[0],q[n+17]=t.inertiaPrin[1],q[n+18]=t.inertiaPrin[2],q[n+19]=t.boundR,q[n+20]=t.subOff,q[n+21]=t.subCnt,q[n+22]=t.primaryMatIdx,q[n+23]=+!!t.isStatic,q[n+24]=t.avgTempK,q[n+25]=+!t.outsideActiveChart,q[n+26]=t.initMass,q[n+27]=0,q[n+28]=0,q[n+29]=0,q[n+30]=0,q[n+31]=0}let de=new Float32Array(Math.max(1,K)*24);for(let e=0;e<K;e+=1){let t=M[e],n=e*24;de[n+0]=t.localPos[0],de[n+1]=t.localPos[1],de[n+2]=t.localPos[2],de[n+3]=t.shapeId,de[n+4]=t.localQuat[0],de[n+5]=t.localQuat[1],de[n+6]=t.localQuat[2],de[n+7]=t.localQuat[3],de[n+8]=t.scale[0],de[n+9]=t.scale[1],de[n+10]=t.scale[2],de[n+11]=t.innerRadiusRatio,de[n+12]=t.bodyIdx,de[n+13]=t.matIdx,de[n+14]=t.teeth,de[n+15]=t.cavityFillId,de[n+16]=t.magLocal[0],de[n+17]=t.magLocal[1],de[n+18]=t.magLocal[2],de[n+19]=t.coilCurrentA,de[n+20]=t.tempK,de[n+21]=A[t.bodyIdx]?.avgTempK??t.tempK,de[n+22]=0,de[n+23]=0}Number.isFinite(N)||(N=-1.2,z=1.2,I=-1.2,V=1.2,B=1.8);let J=!i.floorEnabled,fe=J?Math.floor(Math.min(0,(Number.isFinite(L)?L:0)-n)*2)*.5:0,pe=Math.ceil(Math.max(2.2,z-N+2*n)*2)*.5,Y=Math.ceil(Math.max(1.8,B-fe+n)*2)*.5,me=Math.ceil(Math.max(2.2,V-I+2*n)*2)*.5,he=.5*(N+z),ge=.5*(I+V),_e=[he-.5*pe-.25,fe,ge-.5*me],ve=[he+.5*pe+.75,fe+Y,ge+.5*me],X=Number.isFinite(ee)?W-ee+2*n:1/0,ye=Number.isFinite(H)?te-H+2*n:1/0,be=Number.isFinite(U)?ne-U+2*n:1/0,xe=!!(Number.isFinite(ee)&&(pe>4&&X<pe-.5||Y>4&&ye<Y-.5||me>4&&be<me-.5)),Z=xe?ee-.52:N,Se=xe?W+.52:z,Ce=xe?U-.52:I,we=xe?ne+.52:V,Te=Number.isFinite(H)&&H-.55>fe+.5,Ee=xe||Te?J?Math.floor((H-.55)*2)*.5:Math.max(fe,Math.floor((H-.55)*2)*.5):fe,et=xe||Te?Math.max(Ee+1.6,te+.25):B,Q=Math.ceil(Math.max(2.2,Se-Z+2*n)*2)*.5,tt=Math.ceil(Math.max(1.8,et-Ee+n)*2)*.5,nt=Math.ceil(Math.max(2.2,we-Ce+2*n)*2)*.5,rt=.5*(Z+Se),it=.5*(Ce+we),at=[rt-.5*Q-.25,Ee,it-.5*nt],ot=[rt+.5*Q+.75,Ee+tt,it+.5*nt],st=se?0:+!!oe;Number.isFinite(ce)&&Number.isFinite(le)&&le-ce>10&&(re=!0);let ct=[f[0]+at[0]*d,f[1]+at[1]*d,f[2]+at[2]*d],lt=[f[0]+ot[0]*d,f[1]+ot[1]*d,f[2]+ot[2]*d],ut=Object.freeze({globalBaseLevel:l,chartScaleM:d,chartOriginM:Object.freeze([...f]),chartOriginHi:Object.freeze([...c.chartOriginHi]),chartOriginLo:Object.freeze([...c.chartOriginLo]),timeScaleS:m,velocityScaleMS:c.velocityScaleMS,massScaleKg:c.massScaleKg,energyScaleJ:c.energyScaleJ,selfGravityGChart:c.selfGravityGChart,floorYChart:c.floorYChart,isIdentityChart:h,minPartLevel:c.minPartLevel,maxPartLevel:c.maxPartLevel,spanOrdersOfMagnitude:c.spanOrdersOfMagnitude,activeChartCount:c.activeChartCount}),dt=null;if(T.length>0){let e=0,t=0,n=0,r=0,i=0,a=0,o=0,s=0,c=0;for(let l of T){let u=Math.max(1e-30,l.massKg);e+=u,t+=4/3*Math.PI*l.rEffM*l.rEffM*l.rEffM,n+=u*l.pos[0],r+=u*l.pos[1],i+=u*l.pos[2],a+=u*l.xH,o+=u*l.xHe,s+=u*l.xZ,c+=u*l.tempK}let l=1/Math.max(1e-30,e),u=[n*l,r*l,i*l],d=0;for(let e of T){let t=Math.hypot(e.pos[0]-u[0],e.pos[1]-u[1],e.pos[2]-u[2])+e.boundRSi;t>d&&(d=t)}d=Math.max(b_,d);let f=e/Math.max(1e-30,t),p=Math.sqrt(3*Math.PI/(32*g_*Math.max(1e-30,f))),m=e/y_,h=d/8.8,g=a*l,_=o*l,v=Math.max(0,1-g-_),y=`stellar-hydro`,b=null;if(d>=5e22)y=`cosmology-treepm`;else if(d>=5e18)y=`galactic-pm`;else if(d>=1e10&&d<=5e14&&T.length>=2){let e=T.find(e=>e.xH+e.xHe>=.5&&e.shape===`Sphere`),t=T.filter(t=>t!==e&&(t.xZ>=.15||t.shape===`Torus`||t.shape===`Cylinder`));if(e&&t.length>=1){y=`protoplanetary-disk`;let n=0x22d4ba5a6c,r=1/0,i=0;for(let e of t){let t=Math.max(e.scale[0],e.scale[2]),n=e.shape===`Torus`?t*.44:t*.25;n<r&&(r=n),t>i&&(i=t)}let a=Math.max(.15,Math.min(8,e.massSolar||1)),o=Math.max(.05,Math.min(40,a**3.2*(Math.max(2500,e.tempK)/5778)**.5));b=Object.freeze({starMassSolar:a,starTempK:e.tempK,starLuminositySolar:o,rMinAu:Math.max(.15,Math.min(2,(Number.isFinite(r)?r:.6*n)/n)),rMaxAu:Math.max(3.5,Math.min(40,Math.max(i,4*n)/n)),snowLineTempK:170})}}let x=0;for(let e of T){let t=Math.max(Math.abs(e.scale?.[0]||0),Math.abs(e.scale?.[1]||0),Math.abs(e.scale?.[2]||0));t>x&&(x=t)}let S=Math.max(10,Math.min(2e3,2*Math.max(x,d/Math.sqrt(3))/3085677581491367e7));dt=Object.freeze({partCount:T.length,astroRegime:y,totalMassKg:e,totalMassSolar:m,comSiM:Object.freeze(u),boundingRadiusM:d,meanRhoKgM3:f,log10MeanRho:Math.log10(Math.max(1e-30,f)),freeFallTimeS:p,hydroOriginM:Object.freeze([...u]),hydroScaleM:h,boxLengthMpc:S,protoDiskMeta:b,meanXH:g,meanXHe:_,meanXZ:v,meanTempK:c*l})}let ft=null;if(E.length>0){let e=0,t=0,n=0,i=0,a=0,s=0,c=0,l=0,u=0,d=0,f=0;for(let r of E){let o=Math.max(1e-24,r.massKg);e+=o,t+=r.pos[0]*o,n+=r.pos[1]*o,i+=r.pos[2]*o,a+=r.tempK*o,s+=r.fD*o,c+=r.fT*o,l+=r.fHe3*o,u+=r.meanIonMassAmu*o,d+=r.avgZ*o,f+=r.kappaXrayM2Kg*o}let p=1/Math.max(1e-30,e),m=[t*p,n*p,i*p],h=E[0].rEffM;for(let e of E){let t=Math.hypot(e.pos[0]-m[0],e.pos[1]-m[1],e.pos[2]-m[2])+e.rEffM;t>h&&(h=t)}let g=i1(e/Math.max(1e-30,4/3*Math.PI*h*h*h),1,25e3),_=new Set;for(let e=0;e<S.length;e+=1){let t=C[e];t&&!t.outsideActiveChart&&_.add(t.origPartIndex)}let v=new Set;for(let e=0;e<r.parts.length;e+=1)_.has(e)||v.add(e);let{emittersSi:y,maxEmitterTempK:b,externalEm:x}=n0(r.parts,o,m,{excludeOrigIndices:v}),w=a*p,T=b>=8e3||w>=8e3||x.hasExternalEm;T&&(re=!0),ft=Object.freeze({targetOrigPartIndex:E[0]?.origPartIndex,partCount:E.length,totalMassKg:e,comSiM:Object.freeze(m),originM:Object.freeze([...m]),hydroOriginM:Object.freeze([...m]),hydroScaleM:h,radiusM:h,boundingRadiusM:h,rho0KgM3:g,tempInitK:w,maxEmitterTempK:b,hasIonizingDrive:T,externalEm:x,meanIonMassAmu:u*p,avgZ:d*p,fD:s*p,fT:c*p,fHe3:l*p,isFusionFuel:(s+c+l)*p>1e-6,kappaXrayM2Kg:f*p,emittersSi:Object.freeze(y)})}let pt=!1,mt=!1,ht=!1,gt=!1,_t=!1,vt=!1;for(let e of r.parts){let t=u(e.material,e.isotope,e.polytopeId||null),n=o.materials[o.keyToIndex.get(t)??0],r=s(n);r.fB11>1e-4&&(ht=!0),r.fH1>1e-4&&(gt=!0),r.isFusionFuel&&(pt=!0,(Number(e.tempK)||0)>=3500&&(_t=!0)),r.isTritiumBreeder&&(mt=!0),(Array.isArray(e.initVel)?Math.hypot(Number(e.initVel[0])||0,Number(e.initVel[1])||0,Number(e.initVel[2])||0):0)>=2e3&&(vt=!0)}let yt=ht&&gt;yt&&(pt=!0,r.parts.some(e=>(Number(e.tempK)||0)>=3500)&&(_t=!0)),_t&&(re=!0);let bt=!!(re||G||pt||mt||vt||E.length>0||D.length>0);return{schema:l_,assembly:r,environment:i,materialBank:o,bodies:A,subPrims:M,continuumParts:w,selfGravitatingHydroParts:T,selfGravitatingHydroConfig:dt,icfHydroParts:E,icfCandidateParts:Object.freeze(D),icfHydroConfig:ft,bodyCount:ue,subCount:K,bodiesPacked:q,subsPacked:de,gridDims:[...t],domainMinM:at,domainMaxM:ot,domainMinSiM:ct,domainMaxSiM:lt,assemblyBoundsMinM:_e,assemblyBoundsMaxM:ve,scaleChart:ut,scaleAtlas:v,packedScaleCharts:y,eosMode:st,disconnectedWeldSplits:k,activePhysics:Object.freeze({mechanics:ue>0,continuum:w.length>0,selfGravitatingHydro:T.length>0,icfRadiationHydro:E.length>0,astroRegime:dt?.astroRegime||`none`,em:re,emDynamicCapable:bt,allLawsArmed:!0,hasAnyFusionFuelPart:pt,hasAnyBreederPart:mt,hasCrossPartPB11:yt,hasThermalPlasmaInit:_t,hasHypervelocityInit:vt,neutronics:G,fluid:ie||G,plasma:ae,fuelAir:oe,h2o:se})}}Object.freeze([Object.freeze({from:`gate1-mat`,to:`rigid-ppf`}),Object.freeze({from:`gate1-mat`,to:`self-grav-hydro`}),Object.freeze({from:`gate1-mat`,to:`em-mhd`}),Object.freeze({from:`gate1-mat`,to:`neutronics-2g`}),Object.freeze({from:`gate1-mat`,to:`gate2-chem`}),Object.freeze({from:`gate1-mat`,to:`mpm-melt`}),Object.freeze({from:`ss-atlas`,to:`gravity-floor`}),Object.freeze({from:`ss-atlas`,to:`rigid-ppf`}),Object.freeze({from:`ss-atlas`,to:`self-grav-hydro`}),Object.freeze({from:`ss-atlas`,to:`neutronics-2g`}),Object.freeze({from:`ss-atlas`,to:`fvm-fsi`}),Object.freeze({from:`gravity-floor`,to:`rigid-ppf`}),Object.freeze({from:`gravity-floor`,to:`mpm-melt`}),Object.freeze({from:`em-mhd`,to:`rigid-ppf`}),Object.freeze({from:`em-mhd`,to:`bosch-hale`}),Object.freeze({from:`em-mhd`,to:`rad-sb`}),Object.freeze({from:`neutronics-2g`,to:`fvm-fsi`}),Object.freeze({from:`neutronics-2g`,to:`mpm-melt`}),Object.freeze({from:`neutronics-2g`,to:`rad-sb`}),Object.freeze({from:`self-grav-hydro`,to:`bosch-hale`}),Object.freeze({from:`self-grav-hydro`,to:`rad-sb`}),Object.freeze({from:`fvm-fsi`,to:`rigid-ppf`}),Object.freeze({from:`fvm-fsi`,to:`gate2-chem`}),Object.freeze({from:`gate2-chem`,to:`fvm-fsi`}),Object.freeze({from:`rad-sb`,to:`mpm-melt`}),Object.freeze({from:`mpm-melt`,to:`rigid-ppf`})]),Object.freeze([Object.freeze({tier:0,id:`foundation`,label:`Tier 0 · Foundations, Spatial Spine & PeerCompute`,y:68}),Object.freeze({tier:1,id:`continuum`,label:`Tier 1 · Mechanics, Continuum, Fluids & Chemistry`,y:194}),Object.freeze({tier:2,id:`em-nuclear`,label:`Tier 2 · Electromagnetism, Plasma MHD, Nuclear & ICF`,y:320}),Object.freeze({tier:3,id:`astrophysics`,label:`Tier 3 · Multi-Scale Astrophysics & Cosmology`,y:446}),Object.freeze({tier:4,id:`optics-closures`,label:`Tier 4 · Radiative Optics & Eshkol Closure Economy`,y:564})]),Object.freeze([Object.freeze({from:`gate1-mat`,to:`rigid-ppf`}),Object.freeze({from:`gate1-mat`,to:`mpm-melt`}),Object.freeze({from:`gate1-mat`,to:`fvm-fsi`}),Object.freeze({from:`gate1-mat`,to:`gate2-chem`}),Object.freeze({from:`ss-atlas`,to:`rigid-ppf`}),Object.freeze({from:`ss-atlas`,to:`fvm-fsi`}),Object.freeze({from:`gravity-floor`,to:`rigid-ppf`}),Object.freeze({from:`gravity-floor`,to:`fvm-fsi`}),Object.freeze({from:`peercompute-pool`,to:`rigid-ppf`}),Object.freeze({from:`peercompute-pool`,to:`eshkol-closures`}),Object.freeze({from:`gate1-mat`,to:`em-mhd`}),Object.freeze({from:`gate1-mat`,to:`neutronics-2g`}),Object.freeze({from:`gate1-mat`,to:`rad-hydro-icf`}),Object.freeze({from:`ss-atlas`,to:`rad-hydro-icf`}),Object.freeze({from:`rigid-ppf`,to:`em-mhd`}),Object.freeze({from:`fvm-fsi`,to:`plasma-mhd`}),Object.freeze({from:`fvm-fsi`,to:`mpm-melt`}),Object.freeze({from:`fvm-fsi`,to:`gate2-chem`}),Object.freeze({from:`gate2-chem`,to:`fvm-fsi`}),Object.freeze({from:`em-mhd`,to:`plasma-mhd`}),Object.freeze({from:`plasma-mhd`,to:`bosch-hale`}),Object.freeze({from:`neutronics-2g`,to:`em-mhd`}),Object.freeze({from:`neutronics-2g`,to:`fvm-fsi`}),Object.freeze({from:`neutronics-2g`,to:`mpm-melt`}),Object.freeze({from:`rad-hydro-icf`,to:`plasma-mhd`}),Object.freeze({from:`rad-hydro-icf`,to:`bosch-hale`}),Object.freeze({from:`ss-atlas`,to:`proto-disk`}),Object.freeze({from:`ss-atlas`,to:`stellar-hydro`}),Object.freeze({from:`ss-atlas`,to:`galactic-ss`}),Object.freeze({from:`ss-atlas`,to:`flrw-treepm`}),Object.freeze({from:`gravity-floor`,to:`proto-disk`}),Object.freeze({from:`gravity-floor`,to:`stellar-hydro`}),Object.freeze({from:`gravity-floor`,to:`galactic-ss`}),Object.freeze({from:`gravity-floor`,to:`flrw-treepm`}),Object.freeze({from:`stellar-hydro`,to:`bosch-hale`}),Object.freeze({from:`em-mhd`,to:`rad-sb`}),Object.freeze({from:`plasma-mhd`,to:`rad-sb`}),Object.freeze({from:`rad-hydro-icf`,to:`rad-sb`}),Object.freeze({from:`bosch-hale`,to:`rad-sb`}),Object.freeze({from:`stellar-hydro`,to:`rad-sb`}),Object.freeze({from:`flrw-treepm`,to:`rad-sb`}),Object.freeze({from:`gate1-mat`,to:`eshkol-closures`}),Object.freeze({from:`bosch-hale`,to:`eshkol-closures`}),Object.freeze({from:`rad-hydro-icf`,to:`eshkol-closures`}),Object.freeze({from:`fvm-fsi`,to:`eshkol-closures`})]);var i0=2,a0=e=>e?3:-3,o0={front:3.4,rear:5.6},s0=(e,t,n,r)=>({localPos:[0,e,t],radius:n,mass:r}),c0=(e,t,n,r)=>Array.from({length:e},(i,a)=>{let o=2*Math.PI*a/e;return s0(t*Math.cos(o),t*Math.sin(o),n,r)}),l0=[...c0(16,.262,.078,1),s0(0,0,.072,1),...c0(6,.147,.057,.27)];function u0(e=[ti,ti],t){return _1({environment:`earth_lab`,parts:[0,1].flatMap(n=>{let r=n?.06:.054,i=(.34-r)/.72;return[{shape:`Torus`,material:ni,densityKgM3:t?.getMaterialInfo(ni).rho0,pos:[a0(n),4.34,0],scale:[i,r,i],rotDeg:[0,0,90]},{shape:`Box`,material:e[n],densityKgM3:t?.getMaterialInfo(e[n]).rho0,isStatic:!0,pos:[a0(n),i0,0],scale:[i0,i0,i0]}]})})}var d0={street:[[10.5,1150,560,233],[14,1290,620,135]],cruiser:[[12,1560,790,246],[16,1910,830,151]],sport:[[9.8,940,480,222],[13,1130,514,126]],tour:[[12.2,1540,710,265],[15.4,1730,750,163]],adventure:[[11,1180,575,205],[15,1430,632,141]],dirt:[[10.6,780,468,94],[13.4,890,510,99]]},f0=new Map;function p0(e){if(!e?.casingKg)return l0;let t=e.wheelKey,n=f0.get(t);return n&&n[0].mass===e.casingKg/16||(n=[...c0(16,.262,.078,e.casingKg/16),s0(0,0,.072,e.hubKg),...c0(6,.147,.057,e.discKg/6),...c0(8,.207,.046,e.rimKg/8)],f0.set(t,n)),n}var m0=new WeakMap;function h0(e,t=`street`){let n=e??l0,r=m0.get(n);if(r||m0.set(n,r=new Map),!r.has(t)){let{bodies:n}=r0(u0(void 0,e)),i=t=>(e?.getMaterialInfo(t)?.rho0??N(t).rhoSolid)/1e6,a=i(`Al`),o=i(`Fe`),s={};for(let[e,r]of[[`front`,0],[`rear`,1]]){let[i,c,l,u]=(d0[t]||d0.street)[r],d=1-i/(r?60:54),f=n[2*r].mass*(1-d*d),p=c*a,m=l*a,h=u*o,g={airToCasing:d*d/(1-d*d),wheelKey:t+`/`+e,casingKg:f,rimKg:p,hubKg:m,discKg:h},{bodiesBufData:_}=rp([{mass:f+p+m+h,particles:p0(g)}]),v=_[3];s[e]={...g,rotorMass:v,inertia:_[16],mass:v+o0[e]}}r.set(t,s)}return r.get(t)}var g0=(e,t=0,n=0,r=0,i=1)=>({radius:e,localPos:[t,n,r],mass:i});function _0(e,t){let n=new X,r=new X,i=0;for(let e of t)n.addScaledVector(r.fromArray(e.localPos),e.mass),i+=e.mass;n.divideScalar(i);for(let e of t)r.fromArray(e.localPos).sub(n).toArray(e.localPos);e.add(n)}function v0(e,t,n,r=0){let i=Math.ceil(e.length()/(t*1.25)),a=[];for(let n=0;n<i;n++){let r=e.clone().multiplyScalar((n+.5)/i-.5);a.push(g0(t,r.x,r.y,r.z))}if(n){let t=e.clone().multiplyScalar(.5);if(a.push(g0(.069,t.x,t.y,t.z,.55)),n===`boot`)for(let e of[-.077,-.151]){let n=Math.cos(r),i=Math.sin(r);a.push(g0(.07,t.x,t.y-.004*n-e*i,t.z+e*n-.004*i,.38))}}return a}function y0(e,t){if(!e.span||!t)return;let n=e.span.clone().normalize().cross(t.direction),r=n.length(),i=t.peak*r;if(!(i>=.004))return;n.normalize();let a=[];for(let t of e.particles){let e=Math.min(i,t.radius*.25,t.radius-.03);if(e<=0)a.push(t);else for(let r of[-1,1]){let i=new X().fromArray(t.localPos).addScaledVector(n,r*e);a.push(g0(t.radius-e,i.x,i.y,i.z,t.mass/2))}}return a}function b0(e,t){let n=new W(-e.tuck,0,e.shift,`ZXY`);return t.map(([e,t,r,i,a])=>{let o=new X(t,r,i).applyEuler(n);return g0(e,o.x,o.y,o.z,a)})}function x0(e){let{helmet:t}=e.build??wo;return t===`full`?b0(e,[[.136,0,.027,.008,2],[.106,-.053,-.007,.014,1],[.106,.053,-.007,.014,1],[.091,0,-.04,-.044,1]]):b0(e,[[t===`bare`?.105:t===`steel`?.122:.132,0,.035,.009,2],[.086,0,-.035,-.022,1],...[-1,1].map(e=>[t===`jet`?.072:.05,.065*e,.004,.02,1])])}function S0(e){let t=.052*(e.build??wo).girth.neck;return b0(e,[[t,0,-.008,0],[t,0,.008,0]])}function C0(e){let t=[],n=new W(-e.tuck,0,e.shift,`ZXY`),{girth:r,belly:i}=e.build??wo;for(let e of[-.088,.088])for(let a of[-.115,.024,.117]){let o=a<0?r.waist:a>.1?r.chest:(r.waist+r.chest)/2,s=new X((a<0?e*.74:a>.1?e*1.39:e)*o,a,a<0?-i:a>.1?0:-.45*i).applyEuler(n);t.push(g0(o*(a<0?.096:a>.1?.107:.121),s.x,s.y,s.z))}return t}function w0(e,t,n=0){let r=ol(e,t,n);return p0(e).map(e=>({...e,localPos:new X(...e.localPos).applyQuaternion(r).toArray()}))}function T0(e){let t=[],n=[],r=[],i=e.model===`cruiser`?.07:0;for(let a of[-1,1]){let o=vl(e,a);for(let e of[o.x*.82,o.x])t.push({...g0(o.r,e,o.y-.63,o.z-.02,.04),peg:a});for(let e of[-.285,-.115,.055,.225])t.push(g0(.129,a*.092,-.026,e)),t.push(g0(.106,a*.082,.084,e));for(let e of[-.253,-.122])t.push(g0(.111,a*.084,.262,e,.48));for(let e of[.14,.273,.407])t.push({...g0(.078,a*.069,.18-i,e,.44),saddle:!0});for(let e of[.3,.396,.492,.588,.684,.78,.876])t.push(g0(.067,a*.274,-.162-e*.062,e,.12));for(let e of[-.077,.105])for(let t of[-.078,.05])n.push(g0(.122,a*.129,t,e));for(let t=1;t<=2;t++){let r=t/6;n.push(g0(.05,a*.117,-.53*r,.07-(e.front.arm-.49)*r,.24))}for(let e of[-.149,.016,.181])r.push(g0(.112,a*.118,e*.12,e))}for(let t=-.24;t<=.241;t+=.06)n.push(g0(.034,t,nl(e)-.9,.1,.085));for(let e=-.16;e<=.161;e+=.08)n.push(g0(.051,e,.178,.004,.04)),n.push(g0(.05,e,.242,.047,.04));let a=al(e.steer,rl(e)),o=new X(0,.9,-.56);for(let t of n)t.localPos=ll(e,new X(...t.localPos).add(o),a).sub(o).toArray();return{frame:t,nose:n,tail:r}}function E0(e){if(e.isStatic||!(e.mass>0)||!e.particles?.length)return e;let t=Math.fround(e.mass),n=2**(Math.floor(Math.log2(t))-23),r=t/n,i=0,a=0,o=0;for(let t of e.particles)i+=t.mass??1;let s=e.particles.map(e=>{o+=e.mass??1;let t=Math.round(r*o/i),s=t-a;return a=t,{...e,mass:s*n}});return{...e,mass:t,particles:s}}var ev=new Y(0,0,1,0),tv=([e,t,n])=>[-e,-t,n];function nv({parts:e,bodies:t,joints:n}){return{specs:t.map(E0).map((t,n)=>e[n].halfTurn?{...t,quaternion:new Y().fromArray(t.quaternion).multiply(ev).toArray(),particles:t.particles.map(e=>({...e,localPos:tv(e.localPos)}))}:t),constraints:n.map(t=>{let n={...t};return e[t.bodyA].halfTurn&&(n.anchorA=tv(t.anchorA),n.axisA=tv(t.axisA)),e[t.bodyB].halfTurn&&(n.anchorB=tv(t.anchorB),n.axisB=tv(t.axisB)),n})}}function rv(e){e.halfTurn&&e.quat.multiply(ev)}var iv=(...e)=>new X(...e),av=(e,t,n)=>Math.max(t,Math.min(e,n));function ov(e,t){e[t];let n=t===`front`,r=ul(e,t),i=n?r.clone().addScaledVector(iv(0,1,rl(e)),1.02-r.y):iv(0,.5,.06),a=i.clone().sub(r),o=n?a.clone().normalize():iv(1,0,0),s=[],c=al(n?e.steer:0,rl(e));for(let e of[-1,1]){let t=iv(e*(n?.134:.142),0,0).applyQuaternion(c),r=n?.28:a.length(),i=Math.ceil(r/.06);for(let e=0;e<=i;e++){let n=t.clone().addScaledVector(a,r/a.length()*e/i);s.push({radius:e?.034:.048,mass:e?1:1.5,localPos:n.toArray()})}}return{hub:r,crown:i,span:a,axis:o,parts:s,key:n?`slider`:`swingarm`,parent:n?`nose`:`frame`}}function sv(e,t,n,r,i,a,o){let s=t===`front`,c=e[t],l=hc(e),{key:u,hub:d,crown:f,axis:p,parts:m,span:h,parent:g}=ov(e,t),_=l.travel,v=_*(s?1-.65*e.damage.fork:1)-c.travel,y=_*.56+c.travel,b=e.ready?c.speedY-e.vy-c.arm*e.pitchRate*Math.cos(e.pitch):0,x=s?0:b/h.z,S=s?fl(e):iv(x,0,0),C=r(u,d.toArray(),o0[t],m,`Al`,S),w=s?e.steer:0,T=rl(e),E=iv(1,0,0).applyQuaternion(al(w,T)),D=r(t,d.toArray(),c.rotorMass,w0(c,w,T),ni,E.clone().multiplyScalar(-c.omega).add(s?S:iv()));D.axis=E.toArray(),D.rotation=new W().setFromQuaternion(ol(c,w,T),`YXZ`);let O=s?p.clone().multiplyScalar(b/p.y):iv(x,0,0).cross(d.clone().sub(f)),k=C.origin.clone().sub(d);if(s&&O.add(pl(e,d,S)),C.vel.add(S.clone().cross(k).add(O).applyQuaternion(o)),D.vel.add(O.applyQuaternion(o)),s)i(g,u,d.toArray(),ap.PRISMATIC_SLIDER,305,!1,{suspension:`slider`,axisA:p.toArray(),axisB:p.toArray(),limitMin:-v/p.y,limitMax:y/p.y});else{let e=h.length(),t=t=>Math.asin(av((t-h.y)/e,-1,1));i(g,u,f.toArray(),ap.REVOLUTE_HINGE,440,!1,{suspension:`pivot`,limitMin:t(-y)-t(0),limitMax:t(v)-t(0)})}i(u,t,d.toArray(),ap.REVOLUTE_HINGE,s?330:465,!1,{axisA:D.axis,axisB:D.axis,suspension:`axle`});let A=s?p.y:1,j=(s?-e.rear.arm:e.front.arm)/(e.front.arm-e.rear.arm),M=a*9.81*j,N=s?f:iv(d.x,.86,d.z),P=N.distanceTo(d)+(M/c.spring+c.travel)/A;i(g,u,d.toArray(),ap.SPRING_DAMPER,s?305:440,!1,{suspension:`spring`,anchorA:N.clone().sub(n[g].origin).toArray(),reducedMass:1/(1/c.mass+1/a),stiffness:c.spring*A*A,damping:c.damper*A*A,restLength:P})}var cv=iv(),lv=iv();function uv({a:e,b:t,spec:n},r){let i=cv.fromArray(n.axisA).applyQuaternion(e.quat);return r.fromArray(n.anchorA).applyQuaternion(e.quat).add(e.pos).sub(lv.fromArray(n.anchorB).applyQuaternion(t.quat).add(t.pos)),r.addScaledVector(i,-av(r.dot(i),n.limitMin,n.limitMax)),r.negate()}var dv=(e,t,n)=>Math.min(n,Math.max(t,e)),fv=_l.leg+_l.calf,pv=.07+.004*Math.cos(bl)-.151*Math.sin(bl),mv=.12-.151*Math.cos(bl)-.004*Math.sin(bl);function hv(e,t,n,r,i,a){let o=e.bike,s=dv((2.62-Math.hypot(e.speedMs,e.lateralVel))/.78,0,1);if(!s&&!o.feet){o.feet=null;return}let c=o.feet===void 0?s:0,l=o.feet??={reach:c},u=l.reach=dv(s,l.reach-4.3*i,l.reach+5*i);if(!u){o.feet=null;return}let d=Math.cos(o.heading),f=Math.sin(o.heading),p=Math.cos(e.rollRad),m=Math.sin(e.rollRad),h=Math.cos(o.pitch),g=Math.sin(o.pitch),_=To(o),v=1.9*Math.sqrt(32500*_.kg),y=xl(o)-.022+(o.support?.offset.y||0),b=.06-.052*o.leanY+(o.support?.offset.z||0),x=.016*o.leanX+(o.support?.offset.x||0),S=l.width=Math.max(.415,_.hip+.202),C=(r,i)=>{let a=r*d-i*f,o=i*d+r*f;return n.world?n.world.patch(t.x+a*t.rightX-o*t.fwdX,t.z+a*t.rightZ-o*t.fwdZ,t):$(n,e.s+ma(t,e.lateral,-o,a),e.lateral+ha(t,e.lateral,a))};l.load=l.moment=l.forward=l.side=l.turn=l.pitch=0;for(let n of[-1,1]){let s=n<0?`left`:`right`,w=n*S,T=y-Math.sqrt(Math.max(0,fv*fv-((S-_.hip)*n-x)**2-b*b)),E=C(w*p-.07*m,(w*m+.07*p)*g+mv*h),D=Math.hypot(1,E.slope,E.cross),O=Math.max(T,pv-.07+(E.y-t.y+.07*D+mv*g)/Math.max(.6,h)+.008),k=oi[E.surfaceMatKey]||0,A=Math.hypot(E.slope,E.cross)>k||O>.31?0:u,j=l[s+`Reach`]??(c?A:0),M=l[s+`Reach`]=dv(A,j-8*i,j+5*i),N=Math.max(0,(M-.26)/.74),P=vl(o,n),F=P.y+P.r+.073;if(l[s+`Y`]=F+=N*(O-F),l[s]=0,!N||o.support?.broken&(n<0?4:8)||e.kickTimer>0&&e.kickSide===n)continue;let I=Math.cos(bl*N),L=Math.sin(bl*N),R=F-.004*I+.151*L,z=.12-.151*I-.004*L,B=w*p-R*m,V=w*m+R*p,ee=V*g+z*h,H=V*h-z*g,U=C(B,ee),W=1/Math.hypot(1,U.slope,U.cross),te=(o.heave+vc*(1-p)+H-U.y)*W-.07;if(te>=0)continue;let ne=U.cross*d-U.slope*f;l[s+`Y`]-=te/Math.max(.55,W*(p*(h+g*(U.cross*f+U.slope*d))+m*ne));let G=oi[U.surfaceMatKey]||0,re=B+o.sideArm+vc*m,ie=o.rollArm-H,ae=-U.cross*W,oe=-U.slope*W,se=re*W+ie*(ae*d-oe*f),ce=e.lateralVel+(ie*o.rollRate-ee*o.yawRate)*d-re*o.yawRate*f,le=e.speedMs-(ie*o.rollRate-ee*o.yawRate)*f-re*o.yawRate*d,ue=o.vy+(B+vc*m)*o.rollRate-ee*o.pitchRate,K=ce*ae+ue*W+le*oe,q=l[s]=dv((-32500*te-v*K)/(1+v*i*(1/r+se**2/a)),0,_.kg*9.81*1.7),de=ce-ae*K,J=ue-W*K,fe=le-oe*K,pe=Math.min(q*G/Math.max(.001,Math.hypot(de,J,fe)),_.mass.calf/i),Y=q*W-pe*J,me=q*ae-pe*de,he=q*oe-pe*fe,ge=me*d-he*f,_e=me*f+he*d;l.load+=Y,l.forward+=he,l.side+=me,l.moment+=re*Y+ie*ge,l.turn-=re*_e+ee*ge,l.pitch+=ie*_e-ee*Y}}function gv(e,t,n){if(!e.moments){let r=e.hingeMoment||.4*e.mass*e.radius**2;return t.multiplyScalar(n?1/r:r)}let r=new Y().multiplyQuaternions(e.quat,e.principal);return t.applyQuaternion(r.invert()),n?t.divide(e.moments):t.multiply(e.moments),t.applyQuaternion(r.invert())}function _v(e,t,n){t.copy(e.vel),n.copy(e.omega),e.pendingKick&&(t.addScaledVector(e.pendingKick,1/e.mass),n.add(gv(e,e.pendingSpin.clone(),!0)))}function vv(e,t=!0){e.vel.addScaledVector(e.pendingKick,1/e.mass);let n=t&&e.angularMomentum||gv(e,e.omega.clone(),!1);e.angularMomentum=t?n:null,n.add(e.pendingSpin),gv(e,e.omega.copy(n),!0),e.pendingKick=e.pendingSpin=null}function yv(e){if(!e.hingeMoment&&!e.moments)return;let t=gv(e,new X(1,0,0),!0),n=gv(e,new X(0,1,0),!0),r=gv(e,new X(0,0,1),!0);return[t.x,n.y,r.z,t.y,t.z,n.z]}function bv(e,t,n,r){if(!e.inverse)return;let[i,a,o,s,c,l]=e.inverse,{ax:u,ay:d,az:f,right:p=1,forward:m=0}=e,h=p*t-m*r,g=m*t+p*r,_=d*g-f*n,v=f*h-u*g,y=u*n-d*h,b=i*_+s*v+c*y,x=s*_+a*v+l*y,S=c*_+l*v+o*y;return{dx:b,dy:x,dz:S,rot:Math.max(0,_*b+v*x+y*S)}}var xv=(...e)=>new X(...e),Sv=xv(0,1,0),Cv=(e,t,n)=>Math.max(t,Math.min(e,n));function wv(e,t){return e?t.bike?ya(e,t):$(e,t.s,t.lateral):{x:t.lateral,y:0,z:-t.s,yaw:0,curvature:0,rightX:1,rightZ:0}}function Tv(e,t,n,r){return xv(e.rightX*t-e.rightZ*r,n,e.rightZ*t+e.rightX*r)}function Ev(e,t){return{nx:e.rightX*t.x+e.rightZ*t.z,ny:t.y,nz:e.rightX*t.z-e.rightZ*t.x}}function ey(e,t,n,r=!0){let i=t.bike,a=hc(i),o=e.yaw+i.heading,s=i.ready?i.pitch:t.pitchRad,c=new Y().setFromEuler(new W(s,-o,t.rollRad,`YXZ`)),l=(i.ready?i.heave:e.y+t.yAir)+ef(t.rollRad),u=xv(e.x,l,e.z),d=xv(0,a.height,0).applyQuaternion(c).add(u),f=Tv(e,t.lateralVel,i.ready?i.vy:t.vyAir,-t.speedMs),p=il(i,s,o),m=fl(i),h=rl(i),g=xv(0,-1,-h),_=[];function v(e,t,n,r=!1){let a,o;(e===`front`||e===`slider`||e===`nose`)&&(o=pl(i,t,g).applyQuaternion(c),a=o.clone().multiplyScalar(-m.y)),t.applyQuaternion(c).add(u);let s=t.clone().sub(d),l=p.clone().cross(s).add(f);a&&l.add(a),_.push({pos:t,vel:l,r:n,arm:s,part:e,body:r,head:o})}function y(e,t,n,r=!1){for(let i of n)v(e,xv(...i.localPos).add(t),i.radius,r)}let{frame:b,nose:x,tail:S}=T0(i);y(`frame`,xv(0,.63,.02),b),y(`nose`,xv(0,.9,-.56),x),i.damage.lost&bu.tail.bit||y(`tail`,xv(...bu.tail.center),S);for(let e of ed(i)){let t=bu[e];y(e,xv(...t.center),sd(t))}for(let e of[`front`,`rear`]){let t=i[e],{key:n,parts:a,hub:o}=ov(i,e);y(n,o,a),r&&y(e,o,w0(t,e===`front`?i.steer:0,h))}let C=eu(t);y(`torso`,C.torso,C0(C),!0),y(`neck`,C.neck,S0(C),!0),y(`head`,C.head,x0(C),!0);for(let e of[`L`,`R`]){let t=C[e];for(let[n,r,i,a,o]of[[`arm`,t.shoulder,t.elbow,.073],[`fore`,t.elbow,t.hand,.063,`hand`],[`leg`,t.hip,t.knee,.087],[`calf`,t.knee,t.ankle,.069,`boot`]])y(n+e,r.clone().lerp(i,.5),v0(i.clone().sub(r),a*C.build.girth[n],o,t.toePitch),!0)}let w=n.mass(t),{pitch:T,yaw:E,roll:D}=Cy(i,a);return{p:t,tr:e,mass:w,yaw:o,inv:xv(1/T,1/E,1/(D+w*a.height**2)),samples:_,v:f,tilt:c,root:u,pose:C}}function ty(e,t,n,r){let i,a=e.v||e.samples[0].vel,{left:o,bottom:s,back:c,right:l,top:u,front:d}=function(e,t,n){let r=1/0,i=1/0,a=1/0,o=-1/0,s=-1/0,c=-1/0;for(let{pos:l,vel:u,r:d}of e){let e=(t.x-u.x)*n,f=(t.y-u.y)*n,p=(t.z-u.z)*n;r=Math.min(r,l.x-d+Math.min(0,e)),i=Math.min(i,l.y-d+Math.min(0,f)),a=Math.min(a,l.z-d+Math.min(0,p)),o=Math.max(o,l.x+d+Math.max(0,e)),s=Math.max(s,l.y+d+Math.max(0,f)),c=Math.max(c,l.z+d+Math.max(0,p))}return{left:r,bottom:i,back:a,right:o,top:s,front:c}}(t.samples,a,n);for(let f of e.samples){let{pos:e,vel:p,r:m}=f,h=(a.x-p.x)*n,g=(a.y-p.y)*n,_=(a.z-p.z)*n;if(!(e.x+m+Math.max(0,h)<o||e.x-m+Math.min(0,h)>l||e.z+m+Math.max(0,_)<c||e.z-m+Math.min(0,_)>d||e.y+m+Math.max(0,g)<s||e.y-m+Math.min(0,g)>u))for(let e of t.samples){let t=f.r+e.r,a=f.pos.x-e.pos.x,o=f.vel.x-e.vel.x;if(Math.abs(a)>t+Math.abs(o)*n)continue;let s=f.pos.z-e.pos.z,c=f.vel.z-e.vel.z;if(Math.abs(s)>t+Math.abs(c)*n)continue;let l=f.pos.y-e.pos.y,u=f.vel.y-e.vel.y;if(Math.abs(l)>t+Math.abs(u)*n)continue;let d=a*a+l*l+s*s;r&&d<t*t&&r.push({line:xv(a,l,s),radius:t});let p=o*o+u*u+c*c;if(!p)continue;let m=a*o+l*u+s*c,h=m*m-p*(d-t*t);if(h<=0)continue;let g=Math.max(-n,(-m-Math.sqrt(h))/p);if(g>0||g>(i?.t??0))continue;let _=xv(a+g*o,l+g*u,s+g*c).normalize(),v=-(_.x*o+_.y*u+_.z*c);v<=0||i&&g===i.t&&v<=i.speed||(i={one:f,two:e,n:_,speed:v,t:g})}}return i}function ny({p:e,tr:t}){let n=e.bike;if(n.ready&&!n.front.load&&!n.rear.load)return xv();let{rightX:r,rightZ:i,slope:a=0,cross:o=0}=t;return xv(-i*a-r*o,1,r*a-i*o).normalize()}function ry({p:e,tr:t},n,r){if(n.lengthSq()<1e-16)return;let i=e.bike;if(r?.world){let t=ya(r,e),a=r.world.locate(t.x+n.x,t.z+n.z),o=t.yaw-a.yaw,s=Math.cos(o),c=Math.sin(o),l=e.speedMs,u=e.lateralVel;e.speedMs=l*s-u*c,e.lateralVel=l*c+u*s,i.heading+=o,i.worldX=a.x,i.worldZ=a.z,e.s=i.lastS=a.s,e.lateral=i.lastLateral=a.lateral}else{let{nx:r,nz:i}=Ev(t,n);e.s+=ma(t,e.lateral,-i,r),e.lateral+=ha(t,e.lateral,r)}i.heave+=n.y,i.front.y+=n.y,i.rear.y+=n.y}function iy(e,t,n,r,i,a=0){if(!n.length)return;let o=ny(e),s=ny(t),c=o.clone().add(s).normalize(),l=xv(e.tr.x-t.tr.x,e.tr.y-t.tr.y,e.tr.z-t.tr.z),u=xv(),d=xv();i&&d.copy(i.n).multiplyScalar(-i.t*a*(1/e.mass+1/t.mass));let f=0;for(let{line:e,radius:t}of n){let n=e.add(d).length();n>=t||(f=Math.max(f,t-n),n>0&&u.addScaledVector(e,(t-n)/n))}if(!f)return;c.lengthSq()&&(u.projectOnPlane(c),l.projectOnPlane(c)),u.dot(l)<=0&&u.copy(l),u.lengthSq()<1e-12&&u.set(e.tr.rightX,0,e.tr.rightZ),u.normalize();let p=0;for(let{line:e,radius:t}of n){let n=t*t-e.lengthSq();if(n<=0)continue;let r=e.dot(u);p=Math.max(p,Math.sqrt(r*r+n)-r)}let m=e.mass+t.mass;u.multiplyScalar(Math.min(p,f)/m),ry(e,u.clone().multiplyScalar(t.mass),r),ry(t,u.multiplyScalar(-e.mass),r)}function ay(e,t,n,r,i=xa[n.kind]){let a,o=Tv(t,n.lateralVel||0,0,-(n.speedMs||0)),s=t.yaw+(n.heading||0),c=xv(t.x,t.y,t.z);for(let t of e.samples){let e=t.pos.clone().sub(c).applyAxisAngle(Sv,s),n=t.vel.clone().sub(o).applyAxisAngle(Sv,s);for(let[o,c,l,u,d,f]of i){if(Math.abs(e.x-o)>u+t.r+Math.abs(n.x)*r||Math.abs(e.z-l)>f+t.r+Math.abs(n.z)*r||Math.abs(e.y-c)>d+t.r+Math.abs(n.y)*r)continue;let i=-r;for(let r=0;r<8&&i<=(a?.t??0);r++){let r=e.x+n.x*i-o,p=e.z+n.z*i-l,m=e.y+n.y*i-c,h=xv(r-Cv(r,-u,u),m-Cv(m,-d,d),p-Cv(p,-f,f)),g=h.length()-t.r,_=-h.normalize().dot(n);if(_<=0)break;if(g<1e-6){(!a||i<a.t||_>a.speed)&&(a={one:t,n:h.applyAxisAngle(Sv,-s),speed:_,t:i});break}i+=g/_}}}return a}function oy(e,t,n,r){let i=t.arm.clone().addScaledVector(n,-t.r).cross(n);r&&i.sub(r),i.applyAxisAngle(Sv,e.yaw);let{p:a}=e,o=a.bike,s=t.head?.dot(n)||0;if(t.part.startsWith(`fore`)){let r=t.part.endsWith(`L`)?-1:1;a.attackTimer>0&&a.attackSide===r||(s=ml(o,r,n.clone().applyQuaternion(e.tilt.clone().invert())))}let c=hl(a,e.inv,-i.y,i.z,s),l=i.x*e.inv.x,u=t.body?To(e.p?.bike).mass[t.part.replace(/[LR]$/,``)]:e.mass,d=c.inverse+i.x*l+1/u-1/e.mass;return{...Ev(e.tr,n),part:t.part,body:t.body,response:c,pitch:l,rot:d}}function sy(e,t,n,r){let{p:i,mass:a,tr:o}=e,s=i.bike,{nx:c,ny:l,nz:u,impulse:d}=t,f=d/a;i.lateralVel+=c*f,s.vy+=l*f,i.speedMs-=u*f,gl(s,t.response,d),s.pitchRate+=t.pitch*d;let p=-n*c*f,m=-n*u*f;if(r?.world){let e=r.world.locate(o.x+p*o.rightX-m*o.rightZ,o.z+p*o.rightZ+m*o.rightX);i.s=e.s,i.lateral=e.lateral,s.lastS=i.s,s.lastLateral=i.lateral,s.worldX=e.x,s.worldZ=e.z}else i.s+=ma(o,i.lateral,-m,p),i.lateral+=ha(o,i.lateral,p);s.heave-=n*l*f}var cy=(e,t,n)=>Math.max(t,Math.min(n,e));function ly(e,t,n,r,i=0){if(!n)return;let a=hd(e,t),{c:o,s,vx:c,vz:l,camber:u}=a,d=a.x+c*i,f=a.z+l*i,p=Math.cos(u),m=Math.sin(u),h=1/0,g;for(let e of n){let n=e.x+e.vx*i-d,u=e.z+e.vz*i-f,_=n*o+u*s,v=u*o-n*s,y=e.y+e.vy*i-a.y,b=(e.vx-c)*o+(e.vz-l)*s,x=e.vy-t.speedY,S=(e.vz-l)*o-(e.vx-c)*s,C=cy(-(_*b+v*S+y*x)/(b*b+x*x+S*S+1e-8),0,r),w=Math.abs((_+C*b)*p+(y+C*x)*m),T=e.r+.34;if(w>e.r+.085||y>.32+e.r)continue;let E=Math.hypot(_+C*b,y+C*x,v+C*S)-T;E>.018||E>=h||(h=E,g={pt:e,c:o,s,hx:_,hy:y,hz:v,u:b,v:x,a:S})}return g}function uy(e,t,n,r,i){if(n*n+r*r+i*i<1e-5)return;let{pt:a,c:o,s}=t;(e.contacts||=[]).push({pt:a,x:o*n-s*i,y:r,z:s*n+o*i})}function dy(e,t,n,r,i,a,o){if(!n)return;let{hx:s,hy:c,hz:l,pt:u,u:d,v:f,a:p,c:m,s:h}=n,g=Math.hypot(s,c,l)||1,_=s/g,v=c/g,y=l/g,b=-(_*d+v*f+y*p),x=g-u.r-.34;if(b<=0||x>b*r+.003)return;let S=bv(u,m*_-h*y,v,h*_+m*y),C=b/(1/u.mass+(S?.rot||0)+v*v/t.mass+(1-v*v)/i);t.speedY-=v*C/t.mass,t.fy-=(m*_-h*y)*C/r,t.fx+=(h*_+m*y)*C/r;let w=(m*_-h*y)*C/u.mass,T=v*C/u.mass,E=(h*_+m*y)*C/u.mass;for(let e of a)if(e.slot===u.slot){let t=w,n=T,r=E;if(S){let{right:i=1,forward:a=0,ax:o,ay:s,az:c}=e,l=(S.dy*c-S.dz*s)*C,u=(S.dx*s-S.dy*o)*C;t+=i*l+a*u,r+=i*u-a*l,n+=(S.dz*o-S.dx*c)*C}e.x-=t*o,e.y-=n*o,e.z-=r*o,e.vx+=t,e.vy+=n,e.vz+=r}uy(e,n,_*C,v*C,y*C)}function fy(e,t,n,r,i){let{a,c:o,s}=e,c=new X(o*n-s*i,r,s*n+o*i);(a.pendingKick||=new X).add(c),(a.pendingSpin||=new X).add(new X(t.ax,t.ay,t.az).cross(c))}var py=9.81,my=.34,hy=[14.5,11.4,9.2,7.7,6.65,5.85],gy=(e,t,n)=>Math.max(t,Math.min(e,n)),_y=(e,t,n,r,i)=>({localPos:[e,t,n],radius:r,mass:i}),vy=[-1,1].flatMap(e=>[-1,1].flatMap(t=>[-1,1].map(n=>_y(e*.118,t*.128,n*.284,.122,1))));function yy(e,t){let{bodiesBufData:n}=rp([{particles:e,mass:t}]),[r,i,a,o]=n.slice(4,8),s=(e,t,r)=>e*e*n[16]+t*t*n[17]+r*r*n[18];return[s(1-2*(i*i+a*a),2*(r*i-a*o),2*(r*a+i*o)),s(2*(r*i+a*o),1-2*(r*r+a*a),2*(i*a-r*o)),s(2*(r*a-i*o),2*(i*a+r*o),1-2*(r*r+i*i))]}function by(e,t,n=0,r=e.front,i,a=0,o=So,s=h0(void 0,t)){let c=s.front.mass+s.rear.mass,l=Cu(t),u=l.reduce((e,t)=>e+bu[t].mass,0),d=l.filter(e=>!(n&bu[e].bit)).map(e=>{let t=bu[e];return{center:t.center,mass:t.mass+(i?.[e]?.mass||0)}}),f=l.reduce((e,t)=>e+(n&bu[t].bit?0:i?.[t]?.mass||0),0),p=ad(n)-f,m=n&bu.tail.bit?bu.tail.mass:0,h=[...vy.map(t=>({...t,mass:(e.mass-c-19-u-m)/8})),...d.map(({center:[t,n,r],mass:i})=>_y(t,n-e.height,r,.21,i))],g=_y(0,0,-.54,.16,19),[_,v,y]=yy([...h,_y(0,1.06-e.height,.06,.35,o),...a?[_y(0,1.1-e.height,-.4,.08,a)]:[],_y(0,my-e.height,-r,my,s.front.mass),_y(0,my-e.height,e.rear,my,s.rear.mass),g],e.mass+o+a-p),[b]=yy([...h,g],e.mass-c-p);return{pitch:_,yaw:v,roll:y,barePitch:b}}var xy=new Map(Object.entries(mc).map(([e,t])=>[t,by(t,e)])),Sy=new Map;function Cy(e,t){let n=Eu(e);if(e.front.mass!==h0(void 0,e.model).front.mass||e.front.arm!==t.front||e.payload||e.handMass||To(e).extra)return(e.inertia?.mask!==n||e.inertia.arm!==e.front.arm)&&(e.inertia={mask:n,arm:e.front.arm,...by(t,e.model,n,e.front.arm,e.cargo,e.handMass,To(e).kg,e)}),e.inertia;if(!n)return xy.get(t);let r=e.model+n;return Sy.has(r)||Sy.set(r,by(t,e.model,n)),Sy.get(r)}function wy(e,t){let{yaw:n,roll:r}=t?Cy(t,e):xy.get(e);return(n+r)/2}function Ty(e,t,n,r){return{arm:e,...t,spring:n,damper:r,omega:0,angle:0,clampImpulse:0,coupledInertia:0,shear:0,sideSlip:0,slidingPower:0,travel:0,load:0,speedY:0,y:0,slip:0,force:0,corner:0}}function Ey(e=`street`,t={lost:0,fork:0,frame:0,engine:0,frontLost:!1,rearLost:!1},n){let r=h0(n,e),i=hc({model:e}),a={model:e,luggage:!1,cargo:{},payload:0,handMass:0,leanX:0,leanY:0,support:null,scrape:null,front:Ty(i.front-.24*t.fork,r.front,i.spring,i.damping),rear:Ty(-i.rear,r.rear,i.spring*1.19,i.damping*1.13),crank:150,gear:1,shift:0,torque:0,clutch:0,steer:0,steerRate:0,heading:0,yawRate:0,pitchRate:0,rollRate:0,pitch:0,heave:0,vy:0,ready:!1,damage:t};return a.front.head=function(e){let t={...e,steer:0,front:{...e.front,travel:0}},n=hc(t),r=rl(t),i=new X(0,-1,-r),{hub:a,parts:o}=ov(t,`front`),s=[];function c(e,t,n){let r=n/e.reduce((e,t)=>e+t.mass,0);for(let n of e)s.push({mass:n.mass*r,radius:n.radius,localPos:new X().fromArray(n.localPos).add(t).toArray()})}c(p0(t.front),a,t.front.rotorMass),c(o,a,o0.front),c(T0(t).nose,new X(0,.9,-.56),11);let l=11+t.front.mass,{bodiesBufData:u}=rp([{particles:s,mass:l,angularVelocity:i.toArray()}]),d=new X().fromArray(u),f=new X().fromArray(u,12),p=pl(t,d,i),m=f.dot(i)+l*p.lengthSq(),h=p.clone().multiplyScalar(l);return f.add(d.clone().sub(new X(0,n.height,0)).cross(h)),{arm:t.front.arm,moment:m,yaw:-f.y,roll:f.z,side:h.x}}(a),a}function e2(e,t){for(let n of e){let e=n.bike;if(e.ready)continue;n.speedMs=t,e.front.omega=e.rear.omega=t/my;let r=hc(e);e.gear=hy.findIndex(t=>t*r.final*e.rear.omega<r.redline*.79)+1||hy.length,e.crank=Math.max(150,e.rear.omega*hy[e.gear-1]*r.final)}}function t2(e){return{gear:e.gear,rpm:Math.round(e.crank*30/Math.PI),rpmPct:Math.min(100,Math.round(e.crank*100/hc(e).redline))}}function n2(e,t,n,r,i,a,o){let s=e.rear,c=hc(e);e.shift=Math.max(0,e.shift-i),e.shift||(e.gear<6&&s.omega*hy[e.gear-1]*c.final>.89*c.redline?(e.gear++,e.shift=.085):e.gear>1&&s.omega*hy[e.gear-1]*c.final<.45*c.redline&&(e.gear--,e.shift=.07));let l=hy[e.gear-1]*c.final,u=e.plate=e.shift||a?0:Math.min(1,(e.plate??1)+i/.22),d=!!e.matching||e.shift>0,f=d||e.crank>gc(c,r>1)?0:t*u,p=r*(1-.62*e.damage.engine)*c.torque*(.68+.32*Math.sin(Math.PI*e.crank/c.redline)),m=gy((156-e.crank)*1.4,0,85);e.torque=f*(p+n)+m-6-.012*e.crank;let h=.095*c.torque/131;e.crank+=e.torque*i/h;let g=e.crank-l*s.omega,_=gy((e.crank-150)*.66,0,Math.min(182*u,d?o/l:182)),v=Math.min(_,o*.52/l),y=g/(i*(1/h+l*l/s.inertia));return e.clutch=gy(y,-v,_),e.matching=e.shift>0||d&&g>1&&y>=_&&!a,e.crank-=e.clutch*i/h,e.clutch*l*.955}function r2(e,t,n,r,i,a){let o=Cy(t,hc(t)).pitch,s=(e.arm>0?-t.rear.arm:t.front.arm)/(t.front.arm-t.rear.arm)*r*py,c=e.y-(t.heave+e.arm*Math.sin(t.pitch)+my+(e.rise||0)),l=e.speedY-t.vy-e.arm*t.pitchRate*Math.cos(t.pitch),u=s+e.spring*c+e.damper*l;if(e.travel=c,a){let a=e.spring,s=e.damper+a*i,c=1/r+(e.arm*Math.cos(t.pitch))**2/o,d=(u+a*i*l)/(1+s*i*(c+1/e.mass)),f=n.slope*t.forward+n.cross*t.side+(n.y+my-e.y)/i,p=(u+a*i*l+s*(f-e.speedY+py*i))/(1+s*i*c);return e.springForce=Math.max(d,p),e.springForce}let d=n.y+my-e.y+(s+e.mass*py)/195e3,f=n.slope*t.forward+n.cross*t.side-e.speedY;return e.load=d>0?Math.max(0,d*195e3+870*f):0,e.speedY+=((e.load-u)/e.mass-py)*i,e.y+=e.speedY*i,e.clearance=Math.max(0,e.y-n.y-my),u}function i2(e,t,n,r,i){let a=e.arm*Math.cos(t.pitch),o=e.y-t.heave-e.arm*Math.sin(t.pitch)-my-(e.rise||0),s=i*(e.arm>0?1-.65*t.damage.fork:1),c=o-gy(o,-i*.56,s);if(e.travel=o,!c)return 0;let l=1/n+a*a/r,u=c/(1+e.mass*l),d=c>0&&e.load>1?Math.min(u,e.clearance||0):u,f=(c-d)/l,p=c>0&&e.load>1&&d<u?0:1/e.mass,m=1/(l+p);t.heave+=f/n,t.pitch+=f*a/r,e.y-=d,e.clearance=Math.max(0,(e.clearance||0)-d),e.travel-=c;let h=e.speedY-t.vy-a*t.pitchRate;if(h*c<=0)return 0;let g=m*h;return t.stopLoad+=g,t.stopPitch+=a*g,t.vy+=g/n,t.pitchRate+=a*g/r,e.speedY-=g*p,Math.abs(g)}function a2(e,t){return(t-gy(t,-e.clampImpulse,e.clampImpulse))/e.inertia}function o2(e,t,n,r,i,a,o,s,c,l,u=my){let d=Math.cos(r),f=Math.sin(r),p=t*d+n*f+(e.hubForward||0),m=e.omega,h=u*m-p,g=Math.max(2.5,Math.abs(p)),_=e.load*a,v=l?h*o/s*e.load/l:h/(s*(1/o+u*u/(e.inertia+e.coupledInertia))+g/Math.max(1,23*_)),y=Cc(s,o,e.arm,c,p,_),b=n*d-t*f+i*e.arm,x=-(b+nf(e,y,p))/y,S=Math.min(1,_/Math.max(.001,Math.hypot(v,x)));return e.force=v*S,e.corner=x*S,e.omega=e.clampImpulse?a2(e,-e.force*u*s):m-e.force*u*s/e.inertia,e.angle=(e.angle+e.omega*s)%(2*Math.PI),e.slip=(u*e.omega-p)/g,e.fx=e.force*d-e.corner*f,e.fy=e.force*f+e.corner*d,e.sideSlip=b+(e.hubSlip||0),Math.max(0,e.force*(u*e.omega-p)-e.corner*e.sideSlip)}function s2(e,t,n,r,i=0){let a=t.bike,o=a.heading+(a.yawRate||0)*i,s=Math.cos(o),c=Math.sin(o),l=n.patchX||0,u=n.arm-(n.patchZ||0),d=u*s-l*c+t.speedMs*i,f=u*c+l*s+t.lateralVel*i;return e.world?e.world.patch(r.x+d*r.fwdX+f*r.rightX,r.z+d*r.fwdZ+f*r.rightZ,r):$(e,t.s+ma(r,t.lateral,d,f),t.lateral+ha(r,t.lateral,f))}function c2(e,t,n,r,i,a,o){let s=l2(e,t,n,r,i,a,o);function c(e){let t=s.next(e);return t.done?t.value:t.value.then(c)}return c()}function*l2(e,t,n,r,i,a,o){let s=e.bike,c=s.front,l=s.rear;e.contacts=null;let u=hc(s),{pitch:d,yaw:f,roll:p}=Cy(s,u),m=To(s),h=i.mass(e),g=h-c.mass-l.mass,_=gy(n.brake||0,0,1),v=s.support?.broken||0,y=!(v&2),b=(v&3)!=3,x=y?gy(n.throttle||0,0,1):0,S=_>0&&x>0,C=S?0:_*u.brake*.45,w=b?gy(n.steer||0,-1,1):0,T=ya(t,e),E=!n.obstacles&&(t.world||T.surfaceMatKey!==`C14H10Si2O4`),D=o?E?function(e,t,n,r){let i=Math.hypot(t.speedMs,t.lateralVel),a=Math.ceil(r*60),o=Math.ceil(r*Math.min(180,Math.max(60,i*2/my)));if(o<=a||!t.bike.ready)return o;let s=t.bike;for(let i of[s.front,s.rear]){let a=s2(e,t,i,n),c=t.speedMs-i.arm*s.yawRate*Math.sin(s.heading),l=t.lateralVel+i.arm*s.yawRate*Math.cos(s.heading),u=c*a.grade+l*a.cross;if(Math.abs(u-i.speedY)*r>my*.045||i.clearance>.007||Math.abs(i.travel)>.027||Math.abs(i.speedY-s.vy)>.48||Math.abs(s.rollRate)*r>.08||Math.abs(s.pitchRate)*r>.055)return o;for(let s=1;s<=o;s++){let c=r*s/o,l=s2(e,t,i,n,c);if(l.surfaceMatKey!==a.surfaceMatKey||Math.abs(l.y-a.y-u*c)>.002||Math.hypot(l.grade-a.grade,l.cross-a.cross)*my>.002)return o}}return a}(t,e,T,r):Math.ceil(r*60):Math.ceil(r*300),O=r/D,k=()=>Math.atan(T.slope*Math.cos(s.heading)+T.cross*Math.sin(s.heading));if(!s.ready||Math.abs(e.s-s.lastS)>3||Math.abs(e.yAir-s.lastAir)>.2){!s.ready&&e.speedMs>0&&e2([e],e.speedMs),fd(s,u,e.rollRad),s.heave=T.y+e.yAir,s.pitch=k(),s.vy=e.yAir?e.vyAir:T.slope*e.speedMs+T.cross*e.lateralVel;for(let n of[c,l])n.y=s2(t,e,n,T).y+my+e.yAir,n.speedY=s.vy,n.clearance=e.yAir,n.omega=(e.speedMs*Math.cos(s.heading)+e.lateralVel*Math.sin(s.heading))/my,n.load=e.yAir>0?0:py*h/2;s.ready=!0}e.braking=_>0,e.brakePressure=_,e.hasPuddle=T.hasPuddle,e.surfaceMatKey=T.surfaceMatKey;let A=e.ownedUpgrades.has(`exhaust`)?1.13:1,j=a*.0011*(e.ownedUpgrades.has(`nitro`)?1.25:1)/1e3;s.stopLoad=s.stopPitch=0,s.stopImpulse=i2(c,s,g,d,u.travel)+i2(l,s,g,d,u.travel);let M=0;for(let r=0;r<D;r++){let a=e.speedMs,E=e.lateralVel;s.forward=a,s.side=E;let D=Math.hypot(a,E);s.leanX+=gy((n.leanX||0)-s.leanX,-5*O,5*O),s.leanY+=gy((n.leanY||0)-s.leanY,-4*O,4*O);let k=Math.sin(s.heading),N=Math.cos(s.heading);fd(s,u,e.rollRad);let P=s2(t,e,c,T),F=s2(t,e,l,T);pd(c,P,s.heading+c.toe,e.rollRad,Sc(u.trail)),pd(l,F,s.heading,e.rollRad,0),P.y+=c.bankRise,F.y+=l.bankRise;let I=r2(c,s,P,g,O,o),L=r2(l,s,F,g,O,o),R=c.load+l.load>0,z=y&&n.nitro&&!_&&e.nitro>.1&&l.load>0;e.nitroActive=!!z,e.nitro=gy(e.nitro+(z?-28:3.2)*O,0,e.maxNitro);let B=i.tireGrip(e,P,n.airTempK,0,_,!0),V=i.tireGrip(e,F,n.airTempK,0,_,!0),ee=(e,t)=>e.load>1?Math.min(1,Math.abs(e.corner)/(t*e.load)):0,H=Math.max(ee(c,B),ee(l,V)),U=S?1:Math.sqrt(1-H*H);s.driveSlip=l.load>1?l.slip:0;let W=S?1:gy(1-9*(s.driveSlip-.045*U),0,1),te=U*(z?1:x)*W,ne=S||l.load<10?1/0:my*Math.sqrt(Math.max(0,(V*l.load)**2-l.corner*l.corner))*.84,G=c.omega,re=l.omega,ie=n2(s,te,z?j:0,A,O,_>0&&!S,ne),ae=tf(e,u,h,O,P,F);hv(e,T,t,h,O,p);let oe=0;for(let e of[c,l]){let t=e===c?0:ie,n=e.omega+t*O/e.inertia,r=e===c?y?_*u.brake:0:v&8?0:C,i=Math.max(0,a*N+E*k)/my,o=ee(e,e===c?B:V),s=(n-i*(1-.09*(1-.82*o)))*e.inertia/O,l=Math.max(0,e.load)*(e===c?B:V)*my,f=i<14||!R?r:gy(s+l*(.93-.56*o),0,r);e.omega=Math.sign(n)*Math.max(0,Math.abs(n)-f*O/e.inertia),e.clampImpulse=Math.max(0,f*O-Math.abs(n)*e.inertia),e.coupledInertia=e.clampImpulse>l*O?d+g*(e.arm*e.arm+(u.height-my)**2):0}let se=I+L,ce=u.height-.075*s.leanY,le=m.kg*(.46*s.leanY-(s.support?.offset.z||0))/g,ue=ce*Math.sin(s.pitch)-le*Math.cos(s.pitch),K=(I*c.arm+L*l.arm+(s.feet?.pitch||0))*Math.cos(s.pitch)+se*ue,q=o?0:c.load*P.slope+l.load*F.slope,de=o?0:c.load*P.cross+l.load*F.cross;if(o){let r=n.obstacles&&[c,l].map(t=>ly(e,t,n.obstacles,O)),i=yield o.advance(t,e,O,[P,F],r);for(let[e,t]of[c,l].entries())Object.assign(t,i[e]),t.angle=(t.angle+t.omega*O)%(2*Math.PI),oe+=t.slidingPower;R=c.load+l.load>1}else{let t=0;if(c.coupledInertia&&l.coupledInertia){let e=s.rollArm;t=(c.load+l.load)*(1+h*e*e/d);let n=e*O*(K-e*(q*N+de*k))/d;c.hubForward+=n*Math.cos(c.toe),l.hubForward+=n}let i=t?a-O*q/h:a,o=t?E-O*de/h:E;if(oe=o2(c,i,o,s.heading+c.toe,s.yawRate,B,h,O,f,t,c.rollingRadius),oe+=o2(l,i,o,s.heading,s.yawRate,V,h,O,f,t,l.rollingRadius),n.obstacles)for(let t of[c,l])dy(e,t,ly(e,t,n.obstacles,O,r*O),O,h,n.obstacles,r*O)}i.coolTires(e,T,n.airTempK,oe,O),e.frictionCoeff=R?(B*c.load+V*l.load)/(c.load+l.load):0;let J=c.fx+l.fx,fe=c.fy+l.fy,pe=.612*u.area*m.drag*(1-.14*s.leanY)*D*D+(!o&&R?.014*(c.load+l.load):0),Y=Math.min(1,pe*O/(h*Math.max(.01,D))),me=a*(1-Y)+O*(J-q+(s.feet?.forward||0))/h,he=E*(1-Y)+O*(fe-de+(s.feet?.side||0))/h,ge=(s.feet?.turn||0)+(c.arm-c.patchZ)*(c.fy*N-c.fx*k)+l.arm*(l.fy*N-l.fx*k)-(s.sideArm+l.bankX)*(J*N+fe*k)-(c.patchX-l.patchX)*(c.fx*N+c.fy*k);s.vy+=((I+L+(s.feet?.load||0))/g-py)*O,s.heave+=s.vy*O;let _e=((J-q)*N+(fe-de)*k)*s.rollArm,ve=l.inertia*(l.omega-re)*Math.cos(e.rollRad)+c.inertia*(c.omega-G)*Math.cos(c.camber)*Math.cos(c.toe);s.pitchRate+=(O*(K+_e)+ve)/d,s.pitch+=s.pitchRate*O;for(let e=0;e<3;e++){let e=i2(c,s,g,d,u.travel),t=i2(l,s,g,d,u.travel);if(s.stopImpulse+=e+t,!e&&!t)break}let X=rf(e,u,h,n,b,w,O,p,f,(fe-de)*N-(J-q)*k,ge,!!o,i.dryGrip(u)),ye=s.heading+s.yawStep,be=me*O-X*Math.sin(ye)+ae*k,xe=he*O+X*Math.cos(ye)-ae*N,Z;t.world?(s.worldX=T.x+be*T.fwdX+xe*T.rightX,s.worldZ=T.z+be*T.fwdZ+xe*T.rightZ,Z=t.world.locate(s.worldX,s.worldZ),e.s=Z.s,e.lateral=s.lastLateral=Z.lateral):(e.s+=ma(T,e.lateral,be,xe),e.lateral+=ha(T,e.lateral,xe),Z=$(t,e.s,e.lateral)),s.path=(s.path||0)+Math.hypot(me,he)*O;let Se=Z.yaw-T.yaw;s.heading+=s.yawStep-Se,e.speedMs=me*Math.cos(Se)+he*Math.sin(Se),e.lateralVel=he*Math.cos(Se)-me*Math.sin(Se),R&&e.yAir>0&&(M=Math.max(M,me*T.slope+he*T.cross-s.vy)),e.yAir=R?0:Math.max(0,s.heave-Z.y),e.vyAir=s.vy,T=Z}return s.lastS=e.s,s.lastAir=e.yAir,e.pitchRad=s.pitch-k(),M}var u2=e=>!!(e&&!e.role&&!e.finished&&(e.dead||e.busted||e.wrecked||e.withdrawn)),d2=e=>e===`car`||e===`cop`;function f2(e,t){let n=e.car,r=e.bike;e.s=n.s,e.lateral=n.lateral,e.speedMs=n.speedMs,e.lateralVel=n.lateralVel,e.frictionCoeff=n.grip||0,e.braking=!!n.braking;let i=$(t,e.s,e.lateral);e.surfaceMatKey=i.surfaceMatKey,e.hasPuddle=i.hasPuddle,r.heading=n.heading,r.steer=n.steer,r.yawRate=n.yawRate,r.front.omega=n.frontOmega||0,r.rear.omega=n.rearOmega||0,r.front.angle=n.frontSpin||0,r.rear.angle=n.rearSpin||0,r.gear=Math.min(5,Math.floor(Math.abs(n.rearOmega||0)/38)+1),r.crank=Math.max(115,Math.abs(n.rearOmega||0)*[0,12.4,8.2,5.6,4,3.4][r.gear]),r.lastS=void 0}var p2=9.81,m2=(e,t,n)=>Math.min(n,Math.max(e,t));function h2(e,t,n,r,i){return e.world?e.world.patch(n.x+r*n.fwdX+i*n.rightX,n.z+r*n.fwdZ+i*n.rightZ,n):$(e,t.s+ma(n,t.lateral,r,i),t.lateral+ha(n,t.lateral,i))}function g2(e,t,n,r,i,a,o){let s=e.drive||=function(e,t){let n=t.steelDensity*rs(e),r=ns(e),i=.63*is(e.kind===`van`,t.steelDensity,t.density(ni))*ts**2,a=[];for(let e of[-1,1])for(let t of[1,-1])a.push({end:t,arm:.64*r*t,x:es*e,angle:0,omega:0,inertia:i,coupledInertia:0,load:n*p2*.25,travel:0,slip:0});return{mass:n,wheels:a,yawI:n*(r*r+1)/3,accel:0,turn:0}}(e,r),{wheels:c,mass:l,yawI:u}=s,d=Math.abs(c[0].arm),f=i/4,p=t.steer||0,m=t.throttle||0,h=t.brake||0,g=$(n,e.s,e.lateral);a&&function(e,t,n){let r=new X,i=new X;_v(t,r,i);let a=new X(0,0,-1).applyQuaternion(t.quat);e.heading=Math.atan2(a.x,-a.z)-(n?.yaw||0),e.yawRate=-i.y,e.speedMs=n?r.x*n.fwdX+r.z*n.fwdZ:-r.z,e.lateralVel=n?r.x*n.rightX+r.z*n.rightZ:r.x}(e,a,n.world&&g);let _=!a||new X(0,1,0).applyQuaternion(a.quat).y>.62,v=a?.pos.y-(a?.origin.y||0),y=a&&o?.at(a.pos.z,a.pos.x).height,b=_&&(!a||v-(y||0)<.17);for(let i=0;i<4;i++){let i=Math.sin(e.heading),o=Math.cos(e.heading),_=e.speedMs,v=e.lateralVel,y=_*o+v*i,x=v*o-_*i,S=p*.55/(1+.004*y**2);e.steer+=m2(S-e.steer,-1.94*f,1.94*f);let C=Math.max(1,Math.abs(c[1].omega)+Math.abs(c[3].omega)),w=m*Math.min(1390,143e3/C),T=.55*s.accel/d,E=.55*s.turn/es,D=0,O=0;for(let t of c)t.dx=t.arm*i+t.x*o,t.du=t.arm*o-t.x*i,t.patch=h2(n,e,g,t.du,t.dx),t.travel=m2(t.patch.y-g.y-t.du*g.slope-t.dx*g.cross,-.115,.115),t.load=b?Math.max(0,l*(p2-t.end*T-Math.sign(t.x)*E)/4+t.travel*29400):0,D+=t.load;let k=0,A=0,j=0;for(let s of c){D&&(s.load*=l*p2/D);let c=r.tireGrip(e,s.patch,293,0,h,!0);O+=c*s.load;let p=s.end>0,m=p?Math.atan2(Math.sin(e.steer),Math.cos(e.steer)-s.x*Math.sin(e.steer)/(2*d)):0,_=p?0:w,v=h*(p?2130:1500)+(!p&&t.handbrake?2380:0),b=s.omega+s.inertia**-1*_*f,S=v*f/s.inertia;s.omega=b-m2(b,-S,S);let C=S>0&&s.omega===0;o2(s,y-e.yawRate*s.x,x,m,e.yawRate,c,l,f,u,C?l*p2:0,ts),C&&(s.omega=0);let T=s.fx*o-s.fy*i,E=s.fx*i+s.fy*o;if(k+=T,A+=E,j+=s.du*E-s.dx*T,a&&s.load>0&&Math.abs(E)+Math.abs(T)>.01){let e=n.world?g.rightX:1,t=n.world?g.rightZ:0;fy({a,c:e,s:t},{ax:e*s.dx+t*s.du,ay:-a.origin.y,az:t*s.dx-e*s.du},E*f,0,-T*f)}}e.grip=O/(l*p2);let M=.43*Math.hypot(_,v);if(s.accel=(k*o+A*i)/l,s.turn=(A*o-k*i)/l,a)continue;let N=_+f*((k-M*_)/l-p2*g.slope),P=v+f*((A-M*v)/l-p2*g.cross),F;e.yawRate+=f*j/u,n.world?(e.worldX=g.x+f*(N*g.fwdX+P*g.rightX),e.worldZ=g.z+f*(N*g.fwdZ+P*g.rightZ),F=n.world.locate(e.worldX,e.worldZ),e.s=F.s,e.lateral=F.lateral):(e.s+=f*ma(g,e.lateral,N,P),e.lateral+=f*ha(g,e.lateral,P),F=$(n,e.s,e.lateral));let I=F.yaw-g.yaw;e.heading+=f*e.yawRate-I,e.speedMs=N*Math.cos(I)+P*Math.sin(I),e.lateralVel=P*Math.cos(I)-N*Math.sin(I),g=F}e.frontSpin=c[0].angle,e.rearSpin=c[1].angle,e.frontOmega=c[0].omega,e.rearOmega=c[1].omega,e.braking=h>.05}var _2=/^[A-Za-z0-9 _.-]+$/,v2=(e,t,n)=>Number.isFinite(e)?Math.min(n,Math.max(t,e)):0;function y2(e,t=0){if(typeof e!=`string`)return`Rider `+(t+1);let n=e.trim().replace(/\s+/g,` `).slice(0,16);return _2.test(n)?n:`Rider `+(t+1)}function b2(e){return!e||![`throttle`,`brake`,`steer`,`leanX`,`leanY`].every(t=>Number.isFinite(e[t]))?null:{throttle:v2(e.throttle,0,1),brake:v2(e.brake,0,1),steer:v2(e.steer,-1,1),leanX:v2(e.leanX,-1,1),leanY:v2(e.leanY,-1,1),countersteer:e.countersteer===!0,handbrake:e.handbrake===!0,nitro:e.nitro===!0,lookAround:e.lookAround===!0}}function x2(e,t=performance.now()){let n=e.controls;return!n||t-e.received>320||e.departed?{brake:.8}:n}var S2=.069,C2=.007,w2=new X(0,-1,0),T2=new X(0,1,0),E2=()=>new X;function e4(e){let t=2*Math.PI*e;return new X(.022*Math.cos(t),.0415*Math.sin(t),0)}function t4(e,t,n){let r=dm(t,{...function(e){let t=[],n=[];for(let r=0;r<16;r++){let i=e.rings[r],a=Array.from({length:16},(e,t)=>({radius:C2,mass:1,localPos:e4(t/16).toArray()}));t.push({materialKey:`Fe`,shapeId:10,particles:a,mass:e.mass,position:i.pos.toArray(),velocity:i.vel.toArray(),quaternion:i.quat.toArray(),angularDrag:.22}),n.push({type:ap.BALL_SOCKET,bodyA:r,bodyB:r-1,anchorA:[0,S2/2,0],anchorB:r?[0,-.0345,0]:e.grip.toArray(),compliance:1e-8})}let r=T0(e.bike),i=[];for(let[e,t,n]of[[r.frame,.61,0],[r.nose,.9,-.56]])for(let r of e)i.push(g0(r.radius,r.localPos[0],r.localPos[1]+t,r.localPos[2]+n));for(let{knee:t,ankle:n}of[e.pose.L,e.pose.R])for(let e=0;e<=5;e++)i.push(g0(.071,...n.clone().lerp(t,e/5).toArray()));let a=E2();return _0(a,i),t.push({materialKey:`Fe`,shapeId:10,particles:i,isStatic:!0,position:a.toArray()}),{rigidBodySpecs:t,jointSpecs:n}}(e),materialTable:fi(n,[`Fe`]),label:`rash-chain`,boxMin:[-4,0,-4],boxMax:[4,5,4],gravity:[0,-9.81,0],thermalGain:0,waterBathThermal:!1,fractureGain:0,contactSolver:`ppf`,sphereRadius:0,ppfIterations:3,ppfBarrierGap:.004,jointIterations:10,maxSpeed:45,dragLinear:.75}),i=t.createBuffer({size:2048,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),a=e.anchors[0].clone(),o=E2(),s=new Y,c=new Float32Array(45),l=t.createBuffer({size:c.byteLength,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC}),u=!1,d=!1,f=0;e.backend=`ulg-toychest`;function p(){d||(d=!0,r.dispose(),i.destroy(),l.destroy())}return{step:function(n,m){if(f=Math.min(f+n,.05),u||d)return;u=!0;let h=f;f=0;let g=Math.ceil(h*300);r.setRuntimeParams({gravity:m.toArray()});for(let[n,i]of e.rings.entries()){if(!i.push)continue;let a=i.vel.clone().multiplyScalar(e.mass).add(i.push);t.queue.writeBuffer(r.getResidentBodiesBuffer(),(32*n+8)*4,new Float32Array(a.toArray())),i.push=null}for(let t=0;t<g;t++)o.lerpVectors(a,e.grip,(t+1)/g).toArray(c,3*t);t.queue.writeBuffer(l,0,c);let _=t.createCommandEncoder({label:`road-chain`});for(let e=0;e<g;e++)_.copyBufferToBuffer(l,12*e,r.getResidentJointsBuffer(),32,12),fm(r,_,{dt:h/g,substeps:1});a.copy(e.grip),e.anchors[0].copy(e.grip),_.copyBufferToBuffer(r.getResidentBodiesBuffer(),0,i,0,2048),t.queue.submit([_.finish()]),i.mapAsync(GPUMapMode.READ).then(()=>{if(d)return;let t=new Float32Array(i.getMappedRange());e.rings.forEach((n,r)=>{let i=r*32;if(n.last.copy(n.pos),n.pos.fromArray(t,i),n.quat.fromArray(t,i+4).multiply(s.fromArray(t,i+28)).normalize(),n.vel.fromArray(t,i+8).divideScalar(e.mass),!Number.isFinite(n.pos.lengthSq()+n.vel.lengthSq()))throw Error(`Invalid chain pose`);e.anchors[r+1].copy(w2).multiplyScalar(S2/2).applyQuaternion(n.quat).add(n.pos)}),i.unmap(),e.interval=h,e.steps+=g,u=!1,e.version++}).catch(t=>{d||(e.error=String(t),p())})},dispose:p}}var n4=E2(),r4=E2(),i4=E2();function a4(e,t,n,r){let i=e.chain||=function(e){return{rings:Array.from({length:16},(e,t)=>({pos:E2(),vel:E2(),last:E2(),quat:new Y,twist:new Y().setFromAxisAngle(T2,t%2*Math.PI/2)})),grip:E2(),anchors:Array.from({length:17},E2),pose:Cl(),mass:464e-6*e.getMaterialInfo(`Fe`).rho0/16,backend:`reduced`,error:null,steps:0,side:0,version:0,active:0}}(r);i.bike=e.bike;let a=e.attackSide||1,o=eu(e,i.pose)[a<0?`L`:`R`].hand;i.grip.copy(o),i.grip.x+=.035*a,i.side!==a&&function(e,t){e.gpu?.dispose(),e.gpu=null,e.side=t,e.backend=`reduced`,e.anchors[0].copy(e.grip),e.rings.forEach((t,n)=>{let r=e.anchors[n],i=e.anchors[n+1],a=Math.min(S2,Math.max(0,r.y-2*C2));i.set(r.x,r.y-a,r.z+Math.sqrt(Math.max(0,S2*S2-a*a))),t.pos.lerpVectors(r,i,.5),t.last.copy(t.pos),t.vel.set(0,0,0),t.push=null,t.quat.setFromUnitVectors(w2,r4.subVectors(i,r).normalize()).multiply(t.twist)})}(i,a);let s=e.speedMs,c=e.rollRad,l=.0011025*s*Math.abs(s)/i.mass;if(i4.set(-9.81*Math.sin(c)-s*e.bike.yawRate,-9.81*Math.cos(c),l+9.81*Math.sin(e.bike.pitch)),i.active=e.attackTimer>0?.85:Math.max(0,i.active-t),n&&i.active&&!i.error)try{return i.gpu||=t4(i,n,r),i.gpu.step(t,i4),i}catch(e){i.error=String(e)}return i.gpu&&(i.gpu.dispose(),i.gpu=null,i.backend=`reduced`),function(e,t){let{rings:n,anchors:r}=e,i=Math.ceil(t*120),a=t/i;for(let e of n)e.last.copy(e.pos);for(let t=0;t<i;t++){r[0].copy(e.grip);for(let t=1;t<=16;t++){let i=n[t-1];i.push&&=(i.vel.addScaledVector(i.push,1/e.mass),null),i.vel.addScaledVector(i4,a).multiplyScalar(Math.exp(-a*1.3)),i.pos.copy(r[t]),r[t].addScaledVector(i.vel,a)}for(let e=0;e<10;e++)for(let e=1;e<=16;e++){n4.subVectors(r[e],r[e-1]);let t=n4.length();t<1e-8||(n4.multiplyScalar((1-S2/t)/(e===1?1:2)),r[e].sub(n4),e>1&&r[e-1].add(n4),r[e].y=Math.max(C2,r[e].y))}n.forEach((e,t)=>{e.vel.subVectors(r[t+1],e.pos).divideScalar(a).clampLength(0,35),e.pos.lerpVectors(r[t],r[t+1],.5),r4.subVectors(r[t+1],r[t]).normalize(),e.quat.setFromUnitVectors(w2,r4).multiply(e.twist)})}e.interval=t,e.version++}(i,t),i}function o4(e){e.chain?.gpu?.dispose(),e.chain=null}var s4=(...e)=>new X(...e),c4=.062,l4=.021,u4=s4(0,0,1),d4=[1,2,2,3,-2,-2,-2,3,2,2,1,-3,-2,-2,3];d4.length*c4;var f4=d4.length+1,p4=s4();function m4(e){p4.copy(u4).applyQuaternion(e.quat);let t=Math.abs(p4.dot(e.vel)),n=Math.sqrt(Math.max(0,e.vel.lengthSq()-t*t));return .612*(Math.PI*(l4*l4-.018000000000000002**2)*t+2*l4*c4*n)/e.mass}function h4(e,t,n){let r=[];for(let e of n)for(let n of e.particles||e.spec?.particles||[]){let i=s4(...n.localPos).applyQuaternion(e.quat).add(e.pos);i.distanceToSquared(t.pos)>(.6+n.radius)**2||r.push({a:e,x:i,limit:(n.radius+l4+.004)**2})}return(n,i)=>{let a=e.road?.at(n.z,n.x);if(n.y-(a?.height||0)<.025*Math.hypot(1,a?.dx||0,a?.dz||0))return!0;for(let{a:e,x:a,limit:o}of r)if((!i||e!==t)&&a.distanceToSquared(n)<o)return!0;return!1}}function g4(e,t,n){if(e.strand||!e.rupture)return!1;let r=e.wounds.has(`pelvis`)||e.separations.has(`torso`)?e.poses.pelvis:e.poses.torso,i=function(e,t,n){let r=h4(e,t,n),i=t===e.poses.torso,a=t.quat.clone();i&&a.multiply(new Y().setFromEuler(new W(-e.pose.tuck,0,e.pose.shift,`ZXY`)));let o=s4(0,i?-.105:.04,0).applyQuaternion(a).add(t.pos),s=s4(0,1,0).applyQuaternion(a),c=s4();for(let e of[0,.55,-.55,1.1,-1.1,1.65,-1.65]){let n=s4(Math.sin(e),0,-Math.cos(e)).applyQuaternion(a),i=0;for(let e of t.particles){c.fromArray(e.localPos).applyQuaternion(t.quat).add(t.pos).sub(o);let r=n.dot(c),a=e.radius**2+r**2-c.lengthSq();a>0&&(i=Math.max(i,r+Math.sqrt(a)))}if(!i)continue;let l=o.clone().addScaledVector(n,i);for(let e=0;e<8;e++){let t=s.clone().applyAxisAngle(n,e*Math.PI/4),i=[null,n,t,n.clone().cross(t)],a=[l];for(let e of d4){let t=a.at(-1),n=i[Math.abs(e)],o=t.clone().addScaledVector(n,Math.sign(e)*c4);if(r(c.lerpVectors(t,o,.25),a.length===1)||r(c.lerpVectors(t,o,.75),a.length===1))break;a.push(o)}if(a.length===d4.length+1)return a}}}(e,r,t);return i?(e.strand=x4(e,r,n,i,`strand`),!0):!1}var _4=[11,7];function v4(e,t,n,r){let i=h4(e,t,n),a=t.quat.clone().multiply(new Y().setFromEuler(new W(-e.pose.tuck,0,e.pose.shift,`ZXY`))),o=e.pose.torso.clone().sub(t.origin).applyQuaternion(t.quat).add(t.pos),s=(_4[r]-3)/2,c=r?1:-1,l=s4(),u=e.pose.build?.girth.waist||1,d=Math.max(.216,.127+.096*u),f=e.pose.build?.belly||0;for(let e of[0,.44,-.44,.93,-.93,Math.PI/2]){let t=s4(Math.cos(e),0,Math.sin(e)).applyQuaternion(a),n=s4(-Math.sin(e),0,Math.cos(e)).applyQuaternion(a);for(let e of[c*.044,0,-c*.044]){let u=s4(0,-d,-.6*f).applyQuaternion(a).add(o).addScaledVector(n,e).addScaledVector(t,-.062);for(let e of[c*.24,0,c*.65,-c*.65,1,-1]){let o=s4(0,-Math.cos(e),0).applyQuaternion(a).addScaledVector(n,Math.sin(e)),c=[u];for(let e=0;e<_4[r];e++){let n=Math.PI*Math.min(1,Math.max(0,(e-s+.5)/3)),r=c.at(-1),a=r.clone().addScaledVector(o,c4*Math.cos(n)).addScaledVector(t,c4*Math.sin(n));if(i(l.lerpVectors(r,a,.25),!1)||i(l.lerpVectors(r,a,.75),!1))break;c.push(a)}if(c.length===_4[r]+1)return c}}}}function y4(e,t,n){if(!e.separations.has(`torso`))return!1;let r=e.poses.torso,i=e.loops??=[],a=!1;for(;i.length<_4.length;){let o=v4(e,r,t,i.length);if(!o)break;let s=x4(e,r,n,o,`bow`+i.length+`-`),c=s.segments.at(-1).b,l={...s.segments[0].spec,bodyB:c.index,anchorA:o.at(-1).clone().sub(r.pos).applyQuaternion(r.quat.clone().invert()).toArray(),anchorB:[0,0,c4*.5]};s.returnLink={a:r,b:c,index:e.links.length,spec:l,broken:!1},e.joints.push(l),e.links.push(s.returnLink),i.push(s),t=t.concat(s.segments.map(e=>e.b)),a=!0}return a}function*b4(e){e.strand&&(yield e.strand),e.loops&&(yield*e.loops)}function x4(e,t,n,r,i){let a=n.getMaterialInfo(ii),o=Math.PI*(l4**2-.018000000000000002**2),s=a.rho0*o*c4,c=c4/(9*a.kVol*a.gShear/(3*a.kVol+a.gShear)*o),l=[],u=s4(),d=t;for(let n=0;n<r.length-1;n++){let a=r[n],o=r[n+1],f=a.clone().lerp(o,.5),p=o.clone().sub(a).normalize(),m=new Y().setFromUnitVectors(u4,p),h=t.omega.clone(),g=h.clone().cross(f.clone().sub(t.pos));u.addScaledVector(g,s);let _=t.vel.clone().add(g),v=[g0(l4,0,0,-.0155),g0(l4,0,0,c4*.25)],y={name:i+n,strand:!0,owner:t.owner,index:e.parts.length,mass:s,pos:f,quat:m,vel:_,omega:h,lastVel:_.clone(),materialKey:ii,radius:l4,particles:v,hingeMoment:s*(.4*l4*l4+(c4*.25)**2)},b={bodyA:e.parts.indexOf(d),bodyB:y.index,type:ap.BALL_SOCKET,compliance:c,anchorA:a.clone().sub(d.pos).applyQuaternion(d.quat.clone().invert()).toArray(),anchorB:[0,0,-.031],axisA:[1,0,0],axisB:[1,0,0]},x={a:d,b:y,index:e.links.length,spec:b,broken:!1};l.push(x),e.parts.push(y),e.bodies.push({shapeId:10,materialKey:ii,particles:v,mass:s,angularDrag:.32,linearDrag:m4(y),position:f.toArray(),velocity:_.toArray(),quaternion:m.toArray(),angularVelocity:h.toArray()}),e.links.push(x),e.joints.push(b),d=y}let f=e.bodies[e.parts.indexOf(t)];return t.mass-=s*l.length,f.mass=t.mass,t.vel.addScaledVector(u,-1/t.mass),t.lastVel.copy(t.vel),f.velocity=t.vel.toArray(),e.atRest=e.settled=!1,e.still=0,{source:t,segments:l}}function S4(e,t,n){if(e.points)return n.copy(e.points[t]);let{segments:r}=e;if(t===r.length){let{b:e}=r.at(-1);return n.set(0,0,c4*.5).applyQuaternion(e.quat).add(e.pos)}let{a:i,b:a,spec:o}=r[t];return n.fromArray(o.anchorA).applyQuaternion(i.quat).add(i.pos).lerp(C4.fromArray(o.anchorB).applyQuaternion(a.quat).add(a.pos),.5)}var C4=s4();function w4(e,t=[0,0,0]){return[Number.isFinite(Number(e?.[0]))?Number(e[0]):t[0],Number.isFinite(Number(e?.[1]))?Number(e[1]):t[1],Number.isFinite(Number(e?.[2]))?Number(e[2]):t[2]]}function T4(e){let t=Math.max(.25,Number(e?.renderScale)||.25),n=e?.particles;if(Array.isArray(n))for(let e=0;e<n.length;e+=1){let r=n[e],i=r?.localPos||[0,0,0],a=Number(r?.radius)||.14,o=Math.hypot(Number(i[0])||0,Number(i[1])||0,Number(i[2])||0)+a;o>t&&(t=o)}return t}function E4(e,t){return typeof e?.materialKey==`string`&&e.materialKey.trim()?e.materialKey.trim():typeof e?.material==`string`&&e.material.trim()?e.material.trim():t&&Number.isInteger(e?.matId)&&t.materials?.[e.matId]?.key?t.materials[e.matId].key:`Fe`}function e3(e=[],{dt:t=1/240,maxSubsteps:n=8,paddingM:r=4}={}){let i=new Set,a=[],o=[],s=[],c=[],l=[],u=[],d=[],f=[1/0,1/0,1/0],p=[-1/0,-1/0,-1/0],m=0,h=0,g=0,_=0;for(let v=0;v<e.length;v+=1){let y=e[v],b=y.sessionOptions||{},x=w4(b.boxMin,[-6.5,0,-6.5]),S=w4(b.boxMax,[6.5,16,6.5]),C=Math.max(0,Number(b.maxSpeed??36))*Math.max(1e-4,Number(t)||1/240)*Math.max(1,Number(n)||1),w=x[0],T=S[0],E=.5,D=Array.isArray(y.rigidBodySpecs)?y.rigidBodySpecs:[],O=Array.isArray(y.freeFluidParticles)?y.freeFluidParticles:[],k=Array.isArray(y.jointSpecs)?y.jointSpecs:[];for(let e=0;e<D.length;e+=1){let t=D[e],n=w4(t?.position,[0,0,0]),r=T4(t);E=Math.max(E,r),w=Math.min(w,n[0]-r),T=Math.max(T,n[0]+r),i.add(E4(t,b.materialTable))}for(let e=0;e<O.length;e+=1){let t=O[e],n=w4(t?.pos??t?.position,[0,0,0]),r=Math.max(.05,Number(t?.radius)||.14);w=Math.min(w,n[0]-r),T=Math.max(T,n[0]+r),i.add(E4(t,b.materialTable))}if(b.materialTable?.materials)for(let e of b.materialTable.materials)e?.key&&i.add(e.key);let A=Math.max(.5*(T-w),E+C),j=Math.ceil(A+E+C+r),M=v===0?0:Math.ceil(m+j-w),N=[M,0,0];a.push(N);let P=w+M,F=T+M,I=F+E+C+r;m=Math.ceil(Math.max(m+2*(E+C)+r,I)),f=[Math.min(f[0],x[0]+M,P),Math.min(f[1],x[1]),Math.min(f[2],x[2])],p=[Math.max(p[0],S[0]+M,F),Math.max(p[1],S[1]),Math.max(p[2],S[2])];let L=h,R=g,z=_;for(let e=0;e<D.length;e+=1){let t=D[e],n=w4(t?.position,[0,0,0]);l.push({...t,position:[n[0]+M,n[1],n[2]],materialKey:E4(t,b.materialTable)}),g+=Array.isArray(t?.particles)?t.particles.length:0}h+=D.length;for(let e=0;e<O.length;e+=1){let t=O[e],n=w4(t?.pos??t?.position,[0,0,0]);u.push({...t,pos:[n[0]+M,n[1],n[2]],position:[n[0]+M,n[1],n[2]],materialKey:E4(t,b.materialTable)}),g+=1}for(let e=0;e<k.length;e+=1){let t=k[e],n=Number.isInteger(t?.bodyA)?t.bodyA+L:t.bodyA,r=Number.isInteger(t?.bodyB)&&t.bodyB>=0?t.bodyB+L:t.bodyB,i=r<0&&Array.isArray(t?.anchorB)?[Number(t.anchorB[0])+M,Number(t.anchorB[1]),Number(t.anchorB[2])]:t?.anchorB;d.push({...t,bodyA:n,bodyB:r,...i?{anchorB:i}:{}})}_+=k.length,o.push({id:y.id,start:L,count:D.length}),s.push({id:y.id,start:R,count:g-R}),c.push({id:y.id,start:z,count:k.length})}return Number.isFinite(f[0])||(f=[-6.5,0,-6.5],p=[6.5,16,6.5]),Object.freeze({slotOffsets:Object.freeze(a),mergedBoxMin:Object.freeze(f),mergedBoxMax:Object.freeze(p),totalBodies:h,totalParticles:g,totalJoints:_,materialKeys:Object.freeze([...i]),mergedRigidBodySpecs:l,mergedFreeFluidParticles:u,mergedJointSpecs:d,bodyRanges:Object.freeze(o),particleRanges:Object.freeze(s),jointRanges:Object.freeze(c)})}var t3=1/60;function n3(e,t=!1){let n=6,r=Array.from({length:n},()=>Array(e.length)),i=0,a=0,o=0;function s(){if(!a)return;let e=r[i];return i=(i+1)%n,a--,e}return{push:function(c){for(o+=c;o+1e-9>=t3;){if(o-=t3,a===n){if(!t)s();else{let t=r.splice(0,i);r.push(...t,...Array.from({length:n},()=>Array(e.length))),n*=2,i=0}}let c=r[(i+a++)%n];for(let t=0;t<e.length;t++)c[t]=e[t].command??null}return Math.min(a,3)},pop:s,active:function(){for(let e=0;e<Math.min(a,3);e++)for(let t of r[(i+e)%n])if(t)return!0;return!1},get queued(){return a}}}function r3(e){let t=0;for(let n of e.particles)t=Math.max(t,Math.hypot(...n.localPos)+n.radius);return t}function i3(e){return e.shapeId!==0||!e.isStatic?e:{...e,particles:[{mass:1,radius:.12,localPos:[0,0,0]}]}}function a3(e){let t=e.parts.map((t,n)=>{let r=7+r3(e.bodies[n]),i=e=>{let n=t.pos[e],i=n+t.vel[e]*.5;return[Math.min(n,i)-r-3,Math.max(n,i)+r+3]},[a,o]=i(`x`),[s,c]=i(`z`),[l,u]=i(`y`);return{left:a,right:o,top:s,bottom:c,low:l,high:u,extent:r}}),{road:n}=e,r=n.collect?n.collect(t):n.bodies.filter(e=>{let[n,,r]=e.position,i=e.shapeId===0?Math.sqrt(3)*e.renderScale:r3(e);return t.some(e=>n+i>=e.left&&n-i<=e.right&&r+i>=e.top&&r-i<=e.bottom)}),i=!n.collect&&r.length===n.bodies.length,a=e=>Math.min(...t.map(t=>t[e]))-24,o=e=>Math.max(...t.map(t=>t[e]))+24;return{solids:r.map(i3),coversBatch:function(){if(i)return!0;for(let n=0;n<e.parts.length;n++){let{x:r,y:i,z:a}=e.parts[n].pos,{left:o,right:s,top:c,bottom:l,low:u,high:d,extent:f}=t[n];if(r-f<o||r+f>s||a-f<c||a+f>l||i-f<u||i+f>d)return!1}return!0},min:n.collect?[a(`left`),a(`low`),a(`top`)]:n.min,max:n.collect?[o(`right`),o(`high`),o(`bottom`)]:n.max}}function o3(e,t){if(t&&Math.abs(e.startX)>6.75)return function(e,t){let n=$(t,e.startS,e.startX).y,r=[],i=new Map,a=ia/2;for(let o=-8;o<=8;o++)for(let s=-5;s<=5;s++){let c=o*ia,l=s*ia,u=$(t,e.startS-c,e.startX+l),d=Math.abs(e.startX+l)<=a,f=d?0:u.cross,p=Math.atan(u.grade),m=u.y-n,h=new X(-f,1,u.grade).normalize(),g=new Y().setFromUnitVectors(new X(0,1,0),h),_=a*Math.sqrt(1+f*f+u.grade*u.grade),v=new X(l,m,c).addScaledVector(h,-_);r.push({shapeId:0,renderScale:_,position:v.toArray(),quaternion:g.toArray(),isStatic:!0,mass:0,materialKey:d?ti:`SiO2`,particles:[{mass:1,radius:_,localPos:[0,0,0]}]}),i.set(20*o+s,{x:l,y:m,z:c,rise:f,pitch:p,grade:u.grade,onRoad:d})}return{at:function(e,t=0){let n=Math.max(-8,Math.min(8,Math.round(e/ia))),r=Math.max(-5,Math.min(5,Math.round(t/ia))),a=i.get(20*n+r);return{height:a.y+a.grade*(a.z-e)+a.rise*(t-a.x),pitch:a.pitch,dx:a.rise,dz:-a.grade,edge:a.onRoad?-1:1}},bodies:r,min:[-72,-85,-112],max:[72,90,112]}}(e,t);let n=t?$(t,e.startS).y:0,r=r=>t?$(t,e.startS+r).y-n:0,i=[],a=[];for(let t=-15;t<36;t++){let n=r(t*ia),o=r((t+1)*ia),s=Math.atan2(o-n,ia),c=ia/(2*Math.cos(s)),l=new Y().setFromAxisAngle(new X(1,0,0),s);i.push({y0:n,y1:o,pitch:s});for(let r of[-1,0,1])a.push({materialKey:r?`SiO2`:ti,shapeId:0,renderScale:c,position:[r*ia-e.startX,(n+o-ia)*.5,-(t+.5)*ia-c*Math.sin(s)],quaternion:l.toArray(),isStatic:!0,mass:0,particles:[{mass:1,radius:c,localPos:[0,0,0]}]})}return{bodies:a,at:function(t,n=0){let r=Math.max(0,Math.min(i.length-1e-6,15-t/ia)),{y0:a,y1:o,pitch:s}=i[Math.floor(r)];return{height:a+(o-a)*(r%1),pitch:s,dx:0,dz:(a-o)/ia,edge:Math.abs(e.startX+n)-ia/2}}}}function s3(e,t,n=0){e.road??=o3(e,t);let r=new X(1,0,0),i=new Y;for(let t of e.parts){let a=t.car&&t.pos.sub(t.origin.clone().applyQuaternion(t.quat)),{height:o,pitch:s}=e.road.at(a?a.z:n,t.pos.x);i.setFromAxisAngle(r,s),t.car?(t.quat.premultiply(i),a.add(t.origin.clone().applyQuaternion(t.quat)),t.pos.y+=o):(t.pos.applyQuaternion(i),t.pos.z+=n,t.pos.y+=o,t.quat.premultiply(i)),t.vel.applyQuaternion(i),t.omega.applyQuaternion(i),t.lastVel?.copy(t.vel),Object.assign(e.bodies[t.index],{shapeId:10,position:t.pos.toArray(),velocity:t.vel.toArray(),quaternion:t.quat.toArray(),angularVelocity:t.omega.toArray()})}}function c3(e){if(!e.road||e.road.mapped)return;let t=new X,n=0;for(let r of e.parts){if(!r.car&&r.name!==`front`&&r.name!==`rear`)continue;let i=0;for(let n of r.particles||r.spec.particles){t.fromArray(n.localPos).applyQuaternion(r.quat).add(r.pos);let{height:a,pitch:o}=e.road.at(t.z,t.x);i=Math.max(i,a+(n.radius+.004)/Math.cos(o)-t.y)}r.car?r.pos.y+=i:n=Math.max(n,i)}if(n)for(let t of e.parts)t.car||(t.pos.y+=n)}var l3=()=>new X,u3=l3(),d3=l3(),f3=l3(),p3=l3(),m3=new Y,h3=e=>e.hingeMoment||e.mass*e.radius**2*.4;function g3(e,t,n){let r=e.road?.at(t.pos.z,t.pos.x),i=t.normal||=l3();i.set(-(r?.dx||0),1,-(r?.dz??-Math.tan(r?.pitch||0))).normalize(),t.base=u3.set(t.pos.x,r?.height||0,t.pos.z).dot(i),(t.pressure||=l3()).set(0,0,0),t.reaction=0;let a=r?.edge>0?`SiO2`:ti;(t.mu===void 0||t.surface!==a)&&(t.mu=(di(n,t.materialKey)+di(n,a))*.5,t.surface=a)}function _3(e,t){let{normal:n}=t,r=t.pos.dot(n)-t.base;if(r>t.extent)return;let i=0;for(let a of e.bodies[t.index].particles){u3.fromArray(a.localPos).applyQuaternion(t.quat);let e=a.radius-r-u3.dot(n);e<=i||(i=e,d3.copy(u3).addScaledVector(n,-a.radius))}if(i<=0)return;f3.crossVectors(d3,n);let a=1/h3(t),o=i/(1/t.mass+a*f3.lengthSq());t.pos.addScaledVector(n,o/t.mass);let s=f3.length();s&&t.quat.premultiply(m3.setFromAxisAngle(f3.divideScalar(s),s*a*o)),t.reaction+=o,t.pressure.addScaledVector(d3,o)}function v3(e,t,n){if(!e.reaction)return;d3.copy(e.pressure).divideScalar(e.reaction),p3.crossVectors(e.omega,d3).add(e.vel).projectOnPlane(e.normal);let r=p3.length();if(!r)return;p3.divideScalar(r),f3.crossVectors(d3,p3);let i=1/h3(e),a=1/e.mass+i*f3.lengthSq(),o=Math.min(r/a,e.mu*e.reaction/t);if(n&&o>0&&r>.001){let i=9*e.index,s=e.reaction/t;u3.addVectors(e.pos,d3),n[i]+=s,n[i+1]+=s*(r-.5*o*a),n[i+2]+=o*(r-.5*o*a),n[i+3]+=s*u3.x,n[i+4]+=s*u3.y,n[i+5]+=s*u3.z,n[i+6]+=s*e.normal.x,n[i+7]+=s*e.normal.y,n[i+8]+=s*e.normal.z}e.vel.addScaledVector(p3,-o/e.mass),e.omega.addScaledVector(f3,-o*i)}function y3(e,t){let n=t?e.clone().cross(t):new X;return n.lengthSq()<1e-9&&(n.set(1,0,0).projectOnPlane(e),n.lengthSq()<1e-9&&n.set(0,0,1).projectOnPlane(e)),n.x<0&&n.negate(),n.normalize().toArray()}function b3(e,t,n,r){let i=y3(e,t),a=e.clone().cross(t).dot(new X(...i))>=0,o=e.angleTo(t),s=Math.max(0,n-o),c=o+.035;return{axisA:i,axisB:i,damping:r,limitMin:a?-s:-c,limitMax:a?c:s}}var x3=new X,S3=new X,C3=new X,w3=new Y,T3=new Y,E3=new Y,e6=(e,t,n)=>Math.min(n,Math.max(t,e));function t6(e,t){let{a:n,b:r,spec:i}=e,a=i.type===ap.BREAKABLE_WELD||i.type===ap.PRISMATIC_SLIDER;if(!a&&i.type!==ap.REVOLUTE_HINGE)return;let o=a?0:i.flexMin??-1/0,s=a?0:i.flexMax??1/0,c=e.axis||=new X(...i.axisA);x3.copy(c).applyQuaternion(r.quat),w3.copy(r.quat).invert().multiply(n.quat);let l=Math.atan2(w3.x*c.x+w3.y*c.y+w3.z*c.z,w3.w),u=e6(Math.atan2(Math.sin(2*l),Math.cos(2*l)),o,s),d=r.hingeMoment/(n.hingeMoment+r.hingeMoment);w3.setFromAxisAngle(c,u),T3.copy(r.quat).multiply(w3),E3.copy(n.quat).multiply(w3.invert()),n.quat.slerp(T3,d),r.quat.slerp(E3,1-d),S3.subVectors(n.omega,r.omega);let f=e6(S3.dot(x3)/(1+i.damping*t*8),(o-u)/t,(s-u)/t);C3.copy(x3).multiplyScalar(f).sub(S3),n.omega.addScaledVector(C3,d),r.omega.addScaledVector(C3,d-1)}var n6=new X,r6=new X,i6=new X,a6=new X;function o6(e,t,n){let r=t.length();r&&(w3.setFromAxisAngle(t.divideScalar(r),r*n/e.hingeMoment),e.quat.premultiply(w3).normalize())}function s6(e,t){let{a:n,b:r,spec:i}=e;n6.fromArray(i.anchorA).applyQuaternion(n.quat),r6.fromArray(i.anchorB).applyQuaternion(r.quat),x3.subVectors(r.pos,n.pos).add(r6).sub(n6);let a=x3.length();if(a<1e-9)return;x3.divideScalar(a),i6.crossVectors(n6,x3),a6.crossVectors(r6,x3);let o=a/(1/n.mass+1/r.mass+i6.lengthSq()/n.hingeMoment+a6.lengthSq()/r.hingeMoment+(i.compliance||0)/(t*t));n.pos.addScaledVector(x3,o/n.mass),r.pos.addScaledVector(x3,-o/r.mass),o6(n,i6,o),o6(r,a6,-o);let s=o/t*Math.max(Math.abs(x3.x),Math.abs(x3.y),Math.abs(x3.z));e.peakImpulse=Math.max(e.peakImpulse||0,s),i.breakImpulse&&s>i.breakImpulse&&(e.broken=!0)}function c6(e,t){w3.copy(e.previousQuat).invert().premultiply(e.quat),e.omega.set(w3.x,w3.y,w3.z);let n=e.omega.length();n&&e.omega.multiplyScalar(2*Math.sign(w3.w)*Math.atan2(n,Math.abs(w3.w))/(n*t))}function l6({a:e,b:t,spec:n},r){n6.fromArray(n.anchorA).applyQuaternion(e.quat),r6.fromArray(n.anchorB).applyQuaternion(t.quat),x3.subVectors(t.pos,e.pos).add(r6).sub(n6);let i=x3.length();if(i<1e-8)return 0;x3.divideScalar(i),i6.crossVectors(n6,x3),a6.crossVectors(r6,x3);let a=1/e.mass+1/t.mass+i6.lengthSq()/e.hingeMoment+a6.lengthSq()/t.hingeMoment,o=S3.subVectors(t.vel,e.vel).dot(x3)+a6.dot(t.omega)-i6.dot(e.omega),s=n.damping+n.stiffness*r,c=((i-n.restLength)*n.stiffness+o*s)/(1+r*s*a),l=n.breakImpulse/.006,u=e6(c,-l,l)*r*r;return e.pos.addScaledVector(x3,u/e.mass),t.pos.addScaledVector(x3,-u/t.mass),o6(e,i6,u),o6(t,a6,-u),Math.abs(c)}var u6=32,d6=e=>Math.min(8192,Math.max(768,e.parts.length*30)),f6=e=>u6+80*e;function p6(e,t,n,r,i){e.copyBufferToBuffer(t.getContactEventMetaBuffer(),0,n,r,u6),e.copyBufferToBuffer(t.getContactEventsBuffer(),0,n,r+u6,i*80)}function m6(e){let t=new Map;for(let n of e.members){n.work??={events:0,overflow:0,slideJ:0,groundJ:0,normalJ:0,maxRows:0,turns:0};for(let e of n.parts)e.car||t.set(e,n)}return e.parts.map(e=>t.get(e))}var h6=new X,g6=new X;function _6(e,t){if(!t||t.length!==9*e.parts.length)throw Error(`Invalid pressure frame`);let n=e.contactOwners??=m6(e);for(let t of e.members)t.work.turns++;for(let r=0,i=0;r<n.length;r++,i+=9){let a=n[r],o=t[i],s=t[i+2];if(!a||!(o>0&&s>0))continue;let c=t[i+1]/o;h6.fromArray(t,i+3).divideScalar(o),g6.fromArray(t,i+6).normalize();let l=a.road,u=l?.mapped?l.at(h6.z,h6.x).edge>0?`SiO2`:ti:Math.abs(a.startX+h6.x)>6.75?`SiO2`:ti;bs(a,e.parts[r],h6,g6,o,c,c,s,u||`C14H10Si2O4`),a.work.groundJ+=s,a.work.slideJ+=s}}var v6=e({fittedCrush:()=>tb,prepareImpactFits:()=>eb,tensileLimit:()=>E6}),y6=245,b6=`road-cell-12x12x12-dt.0016x16-open4-v1`,x6=[[3,15]],S6=new WeakMap,C6={motionM:5e-5,relative:.01,damage:5e-4},w6=(e,t)=>Array(e).fill(t),T6=e=>[e.peak,e.strain,e.tension,e.fracture,e.surfaceDamage,...e.field];function E6(e){let{kVol:t,gShear:n}=e.getMaterialInfo(ii);return i(ii).yieldPa*(3*t+n)/(9*t*n)}function eb(e,t,n){let r=S6.get(e);if(r?.bank===t)return r;let i=z({solverVersion:b6,maxEntries:2}),o={training:!0,hits:0,exact:0,fallThrough:{},fits:{}},s=new Map;async function c(r){let c=r===ri,l={material:(c?[ii,`H2O`]:[`Al`]).map(e=>{let n=t.getMaterialInfo(e);return[e,n.closureHash,n.rho0,n.kVol,n.gShear]}),geometry:`7x7x5@18mm`,initialState:{kelvin:300,soft:c},domain:x6,tolerances:C6},u=[{component:0,value:.012,name:`permanent-set`}];c&&u.push({component:2,value:E6(t),name:`membrane-yield`},{component:4,value:.65,name:`surface-break`});let d=await i.prepareAsync(l,()=>a({id:c?`rider-membrane`:`al-panel`,inputs:[{name:`speed`,unit:`m/s`}],domain:x6,degrees:[6],outputDim:250,maxSubranges:4,heldOutPerAxis:6,relFloor:1e-4,relativeTolerance:C6.relative,absTolerance:C6.motionM,componentRelTolerances:[.01,.01,.01,...w6(247,1/0)],componentAbsTolerances:[C6.motionM,1/0,1/0,C6.damage,C6.damage,...w6(y6,C6.motionM)],thresholds:u,sampleBatch:async i=>(await n(e,t,i.map(([e])=>({materialKey:r,peak:e})))).map(T6)}));s.set(r,d),o.fits[r]={certified:d.certified,intervals:d.subranges.length,admitted:d.subranges.filter(e=>e.certified).length,samples:d.totalSamples,ms:d.buildMs}}r={bank:t,stats:o,fits:s},S6.set(e,r);let l=performance.now();return r.ready=(async()=>{try{for(let e of[`Al`,ri])await c(e)}catch(e){o.error=String(e)}finally{o.training=!1,o.trainingMs=performance.now()-l}return o})(),r}async function tb(e,t,n,r){let i=S6.get(e);if(!i||t!==i.bank)return r(e,t,n);let{stats:a,fits:o}=i,s=[],c=[],l=Array(n.length);for(let[e,t]of n.entries()){let n=o.get(t.materialKey===`Ca10P6O26H2`?ri:`Al`)?.evaluateHost([t.peak]);if(!n?.admitted){let r=n?.cause||`preparing`;a.fallThrough[r]=(a.fallThrough[r]||0)+1,s.push(t),c.push(e);continue}a.hits++;let[r,i,u,d,f,...p]=n.values;l[e]={name:t.name,speed:t.peak,direction:t.direction,field:p,peak:Math.max(0,r),strain:Math.max(0,i),tension:Math.max(0,u),fracture:Math.min(1,Math.max(0,d)),surfaceDamage:Math.min(1,Math.max(0,f)),fitted:!0}}if(s.length){a.exact+=s.length;let n=await r(e,t,s);c.forEach((e,t)=>{l[e]=n[t]})}return l}var nb=e=>Math.max(0,Math.min(1,e)),rb=/^(arm|fore|leg|calf)(L|R)$/;function ib(e,t,n,r){if(r<1.5||e.trauma>=1||e.vitalLoss)return;let i=t.name,a=i===`head`,o=i.includes(`L`)?-1:i.includes(`R`)?1:Math.sign(-n.x||e.side||1),s=a&&r>4.5?`fencing`:r>3.2&&!a?`guard`:`twitch`,c=nb((r-1.3)/6),l=(s===`fencing`?3:+(s===`guard`))+c,u=e.response,d=e.loadTime||0;u&&d<u.end&&l<=u.strength+.12||(e.response={kind:s,side:o,site:i,severity:c,strength:l,start:d,end:d+(s===`fencing`?1.45:s===`guard`?1.35:.37)*(.78+.4*c)})}function ab(e,t){let n=t.b.name;if(t.broken||e.trauma>=1||e.injuries.has(`torso`))return!1;let r=n.match(rb);if(!r)return n===`torso`;let[,i,a]=r,o=i===`arm`||i===`fore`?`arm`:`leg`;return!e.injuries.has(o+a)&&!e.injuries.has(n)}function ob(e,t){if(e.trauma>=1||e.vitalLoss||e.injuries.has(`torso`))return;let n=t.steer||0,r=(t.throttle||0)-(t.brake||0),i=t.lookAround?-n:t.leanX||0,a=t.lookAround?r:t.leanY||0;if(Math.max(Math.abs(n),Math.abs(r),Math.abs(i),Math.abs(a))<=.08)return;let o={x:n,y:r,u:i,v:a};for(let t of e.links){if(t.spec.sleeve||t.spec.type!==ap.REVOLUTE_HINGE||!ab(e,t))continue;let n=t.b.name.match(rb);if(n&&cb(o,n[1]===`arm`||n[1]===`fore`,n[2]===`R`?1:-1))return o}}function sb(e,t){e.command=ob(e,t)||null}function cb(e,t,n){if(!e)return 0;let{x:r,y:i,u:a,v:o}=e,s=t?i+r*n:o+a*n;return Math.abs(s)>.08?Math.max(-1,Math.min(1,s)):0}function lb(e,t,n=e.command,r=0){let i=e.response;if(!i&&!e.activation&&!n)return;let a=(e.loadTime||0)+r;i&&(a>=i.end||e.trauma>=1||e.vitalLoss||e.injuries.has(`torso`))&&(e.response=null);let o=a-(i?.start||0);if(e.response||n)for(let t of e.links)!t.spec.sleeve&&t.broken&&(t.b.name===`torso`||rb.test(t.b.name))&&e.injuries.add(t.b.name);let s=e.response?nb((o-.035)*14)*nb((i.end-a)*4)*(.4+.6*i.severity):0;(e.trauma>=1||e.vitalLoss||e.injuries.has(`torso`))&&(e.command=n=null);let c=0,l=0;for(let r of e.links){if(r.spec.sleeve||r.spec.type!==ap.REVOLUTE_HINGE)continue;let a=0,u=0;if((s||n)&&ab(e,r)){let e=r.b.name,t=e.endsWith(`R`)?1:-1,c=t===i?.side,d=e.startsWith(`arm`),f=e.startsWith(`fore`),p=e.startsWith(`leg`),m=e.startsWith(`calf`),h=e===`torso`?0:cb(n,d||f,t);if(h)u=(d?-3.3:f?5.4:p?-2.7:-4.2)*h,a=(d?33:f?19:p?72:48)*Math.abs(h),l++;else if(!s)a=0;else if(i.kind===`fencing`)(d||f)&&(u=(d?-3.6:5.2)*(c?1:-1),a=d?29:16);else if(i.kind===`guard`){let t=Math.sin(o*(6+i.severity*2)+(c?0:1.4));u=(p||m?1:-1)*(t*3+1.3),a=p||m?28:13,e===`torso`&&(u=-t*1.8,a=34),c||(a*=.55)}else c&&(f||m)&&(a=m?19:11,u=-4*Math.sin(o*38));h||(a*=s)}a&&c++,(a||r.motorOn)&&(r.motorOn=!!a,t(r,u,a))}e.activation=c,e.voluntary=l}function ub(e,t,n,r,i,a,o=0){lb(e,(e,i,a)=>{let s=e.motorRow||=new Float32Array(2);s[0]=i,s[1]=a/r,n.writeBuffer(t,(24*(o+e.index)+20)*4,s)},i,a)}function db(e,t){lb(e,({a:e,b:n,length:r,spec:i},a,o)=>{if(!o)return;let s=new X(...i.axisA).applyQuaternion(e.quat),c=n.pos.clone().sub(e.pos),l=c.clone().cross(s).normalize(),u=Math.max(r,.07),d=c.angleTo(n.origin.clone().sub(e.origin).applyQuaternion(e.quat)),f=n.origin.clone().sub(e.origin).applyQuaternion(e.quat);if(d>1.32&&Math.sign(f.dot(l))===-Math.sign(a))return;let p=1/(1/e.mass+1/n.mass),m=(a*u-l.dot(n.vel.clone().sub(e.vel)))*p,h=o*t/u,g=Math.max(-h,Math.min(h,m));e.vel.addScaledVector(l,-g/e.mass),n.vel.addScaledVector(l,g/n.mass);let _=g/(p*u);n.omega.addScaledVector(s,-_*e.mass/(e.mass+n.mass)),e.omega.addScaledVector(s,_*n.mass/(e.mass+n.mass))})}var fb=Math.sqrt(5),pb=.0062,mb=.96*(2*pb)**3,hb=(...e)=>new X(...e);function gb(e,t,n,r,i,a,o){if(e.sites.has(t)||!n)return;let s=r.clone().normalize();s.lengthSq()||s.set(0,1,0),e.sites.set(t,{source:n,offset:r,normal:s,area:Math.PI*i**2,pressure:a,sequence:0,elapsed:0,due:o,emitted:0})}function _b(e){return e.stain?.where?e.stain.where.clone().sub(e.pos).applyQuaternion(e.quat.clone().invert()).clampLength(0,e.radius):(e.direction?.clone().negate()||hb(0,1,0)).normalize().multiplyScalar(e.radius*.8)}var vb=hb(),yb=hb(),bb=hb(),xb=hb(),Sb=hb();function Cb(e,t,n,r,i,a=!0){let o=t.source;vb.copy(t.normal).applyQuaternion(o.quat);let s=Math.abs(vb.y)<.82;yb.set(+!s,+!!s,0).cross(vb).normalize(),bb.crossVectors(vb,yb);let c=n*2.399963229728653,l=Math.sqrt((n*17%64+.5)/64);if(Sb.copy(yb).multiplyScalar(Math.cos(c)).addScaledVector(bb,Math.sin(c)),xb.copy(t.offset).applyQuaternion(o.quat).addScaledVector(Sb,Math.min(.045,o.radius*.45)*l).addScaledVector(vb,pb*(1+n%5)),r.copy(o.pos).add(xb),i.crossVectors(o.omega,xb).add(o.vel).addScaledVector(vb,t.speed*(1-.4*l)).addScaledVector(Sb,l*(.4*t.speed+Math.min(3,(o.peak||0)*.075))),!a)return;let u=e.road?.at(r.z,r.x);r.y=Math.max(pb,r.y-(u?.height||0)),u&&(i.y-=i.z*(u.dz??-Math.tan(u.pitch||0))+i.x*(u.dx||0))}function wb(e,t){return e.road?.at(t.z,t.x).height??0}var Tb=hb();function Eb(e,t,n){let r=t.y-pb-wb(e,t),i=n.y-pb-wb(e,n);if(r<=0){if(i>0&&i>r)return!1;n.copy(t)}else{let a=e.road?Math.max(1,Math.min(32,Math.ceil(t.distanceTo(n)/.35))):1,o=r;for(let r=1;r<=a;r++){let s=r===a?n:Tb.lerpVectors(t,n,r/a),c=r===a?i:s.y-pb-wb(e,s);if(c<=0){let i=(r-1+o/(o-c))/a;return n.copy(Tb.lerpVectors(t,n,i)),n.y=wb(e,n),!0}o=c}return!1}return n.y=wb(e,n),!0}function e8(e,t){return e.surfaceDamage>=.65||e.tension>E6(t)}var t8=i(ri),n8=.5*t8.yieldPa**2/t8.youngsModulusPa,r8={head:.003,torso:.016},i8=new X,a8=new X,o8=new X;function s8(e,t,n){if(e.pos.distanceToSquared(t.pos)>36)return!1;let r=t.quat.clone().invert(),i=n.clone().applyQuaternion(r),a=(t.previousQuat||t.quat).clone().invert();for(let n of e.particles){i8.fromArray(n.localPos).applyQuaternion(e.quat).add(e.pos).sub(t.pos).applyQuaternion(r),a8.fromArray(n.localPos).applyQuaternion(e.previousQuat||e.quat).add(e.previousPos||e.pos).sub(t.previousPos||t.pos).applyQuaternion(a).sub(i8);let o=a8.lengthSq();for(let e of t.spec.particles){o8.fromArray(e.localPos).sub(i8);let t=o8.dot(a8),r=n.radius+e.radius+.004,a=o8.lengthSq()-r*r,s=t*t-o*a;if(s<0)continue;let c=1;if(o>1e-12){let e=Math.sqrt(s);if(t+e<0||t-e>o)continue;c=Math.min(1,(t+e)/o)}else if(a>0)continue;if(o8.addScaledVector(a8,-c).dot(i)<0)return!0}}return!1}function c8(e,t,n){if(!(n.lengthSq()<=1))for(let r of e.vehicles.values())e.riderHits.has(r.name)||t.materialKey!==`Ca10P6O26H2`&&e.hitCars.has(r.name)||s8(t,r,n)&&(e.hitCars.add(r.name),t.materialKey===`Ca10P6O26H2`&&e.riderHits.add(r.name))}function l8(e,t,n=!1){e.loadTime=(e.loadTime||0)+t;for(let r of e.parts){if(r.car||t===0&&r.vel.equals(r.lastVel))continue;let i=r.vel.clone().sub(r.lastVel);i.y+=9.81*t,r.lastVel.copy(r.vel);let a=i.length();if(n||c8(e,r,i),r.materialKey!==`Ca10P6O26H2`&&r.materialKey!==`Fe`&&r.materialKey!==`Al`)continue;a>r.peak&&(r.materialKey===`Ca10P6O26H2`&&e.backend!==`cpu`&&ib(e,r,i,a),r.peak=a,r.direction=i.normalize().applyQuaternion(r.quat.clone().invert()));let o=e.externalLoads?.get(r);if(o?.energy>0){let e=Math.sqrt(2*o.energy/r.mass);e>r.peak&&(r.peak=e,r.direction=o.normal.clone().applyQuaternion(r.quat.clone().invert()).normalize()),o.energy=o.peak=0}let s=r8[r.name];if(!s)continue;if(a<1){r.load=0;continue}let c=.5*r.mass*a**2/(n8*s);e.trauma+=Math.max(0,c-r.load),r.load=Math.max(r.load,c),e.trauma>=1&&(e.response=null)}}function u8(e,t){let n=Array.from({length:256},(e,t)=>({materialKey:`H2O`,position:[-739+t%16*.18,-599.968,-1870+.18*(t>>4)],radius:.031})),r=cm(t,{label:`road-liquid`,freeFluidParticles:n,materialTable:w([`H2O`]),boxMin:[-740,-600,-1880],boxMax:[740,610,1150],waterBathThermal:!1,thermalGain:0,sphereRadius:0,contactSolver:`hertz-mindlin`,contactOmega:220,maxSpeed:110*fb}),i=n.map((e,t)=>({i:t,last:new X,at:new X,speed:new X,park:e.position,active:!1})),a=i.slice(),o=[],s=new Float32Array(3072),c=r.getResidentWorldParticlesBuffer(),l=t.createBuffer({label:`road-liquid-positions`,size:12288,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),u=!1,d=0,f=!1,p=!1;e.drops=[];function m(e,t,n){let r=e.i*12;t?(t.toArray(s,r),n.toArray(s,r+4)):(s.set(e.park,r),s.fill(0,r+4,r+7)),s[r+3]=.031,s[r+7]=-1,s[r+8]=300,s[r+9]=s[r+11]=1,p=!0}for(let e of i)m(e,null);let g=new X,_=new X;function v(t,n){if(Cb(e,t,n,g,_,!1),e.offerDrop?.(g))return;let r=a.pop();r.last.copy(g),r.at.velocity=r.speed,r.at.copy(g),r.at.y=Math.max(pb,g.y-wb(e,g)),r.speed.copy(_),r.active=!0,m(r,g.multiplyScalar(5),_.multiplyScalar(fb)),e.drops.length===256&&e.drops.pop(),e.drops.push(r.at)}function y(){l.destroy(),r.dispose()}e.stopLiquid=()=>{f||(f=!0,e.stepLiquid=e.stopLiquid=null,u||y())},e.stepLiquid=n=>{d+=n;let b=e.backgroundIterations<5||e.parked||e.settled||e.closed;if(u||f||b&&d<.045)return;let x=Math.min(.075,d);d-=x;let S=e.closed?e.flow:function(e){let t=e.flow??={sites:new Map,remaining:6e-5*(e.riderMass||78),serial:0,emitted:0,landed:0,travel:0};for(let n of e.wounds){let r=e.poses[n];if(!r)continue;if(e.separations.has(n)){let i=e.links.find(e=>e.b===r&&e.broken&&!e.spec.sleeve&&!e.spec.attachment);if(i){let e=Math.min(i.a.radius,r.radius);gb(t,`proximal/`+n,i.a,hb(...i.spec.anchorA),.11*e,4.3,32),gb(t,`distal/`+n,r,hb(...i.spec.anchorB),.082*e,2.5,18);continue}}let i=e.wear?.[n]?.depth||0,a=Math.min(.004,.0017+i*.11);gb(t,`cut/`+n,r,_b(r),a,1.65,6)}if(e.thorns)for(let[n,r]of e.thorns.entries()){let i=e.poses[r.name],a=`spines/`+n;if(!i||t.sites.has(a))continue;let o=hb(),s=hb();ic(e.pose,r,o,s,i);let c=.65*Math.exp(-r.age/.94);gb(t,a,i,o,75e-5*Math.sqrt(r.count),c,c*r.count*.6),t.sites.get(a).normal.copy(s)}return t}(e),C=!e.closed&&function(e,t,n,r){let i=!1,a=[...e.sites.values()];for(let e of a){let n=e.elapsed;e.elapsed+=t;let r=e.pressure>2?1.5:.94,a=Math.exp(-n/r),o=Math.exp(-e.elapsed/r),s=.64*e.area*e.pressure*r/mb;e.due+=s*(a-o),e.speed=e.pressure*o,e.due+s*o>=1&&(i=!0)}let o=0;for(;o<a.length&&n>0&&e.remaining>=mb;){let t=a[e.serial++%a.length];t.due<1?o++:(r(t,t.sequence++),t.due--,t.emitted++,e.remaining-=mb,e.emitted++,n--,o=0)}return i&&e.remaining>=mb}(S,x,a.length,v);if(a.length===256){C||e.stopLiquid();return}u=!0,p&&=(t.queue.writeBuffer(c,0,s),!1);let w=x*fb,T=Math.min(24,Math.ceil(w*(b?100:165))),E=t.createCommandEncoder({label:`road-liquid`});r.encodeStep(E,{dt:w/T,substeps:T}),E.copyBufferToBuffer(c,0,l,0,12288),t.queue.submit([E.finish()]),l.mapAsync(GPUMapMode.READ).then(()=>{if(!f)try{s.set(new Float32Array(l.getMappedRange())),e.drops.length=0;for(let t of i){if(!t.active)continue;let n=t.i*12;if(g.fromArray(s,n).divideScalar(5),_.fromArray(s,n+4).divideScalar(fb),!Number.isFinite(g.lengthSq()+_.lengthSq()))throw Error(`Invalid liquid state`);let r=Eb(e,t.last,g),i=e.offerDrop?.(g,t.last);if(S.travel+=g.distanceTo(t.last),i)t.active=!1,a.push(t),m(t,null);else if(r){let n=.016+Math.min(.044,.0035*t.speed.length()),r=.72+.56*(t.i*.618034%1);if(e.pool?.(g,n*r,.76)!==!1){let e=o[S.landed%48]??=new X;e.copy(g),e.y=.004}S.landed++,t.active=!1,a.push(t),m(t,null)}else t.last.copy(g),t.at.copy(g),t.at.y-=wb(e,g),t.speed.copy(_),e.drops.push(t.at)}for(let t of o)t&&e.drops.length<256&&e.drops.push(t)}finally{l.unmap()}}).catch(async n=>{f||await h(t,n)||(e.error=String(n),e.stopLiquid())}).finally(()=>{u=!1,f&&y()})}}var d8=e({solveCrush:()=>h8,updateCrush:()=>g8}),f8=245,p8=.024*12,m8=new WeakMap;async function h8(e,t,n){let r=n.length*f8,i=Math.ceil(Math.sqrt(n.length)),a=Math.ceil(n.length/i),o=[i*p8/2,a*p8/2,p8/2],s=new Float32Array(r*32),c=new Uint32Array(r*4),l=new Float32Array(r*8),u=0;for(let[e,r]of n.entries()){let n=(e%i+.5)*p8-o[0],a=(Math.floor(e/i)+.5)*p8-o[1],d=r.materialKey===ri,f=t.getMaterialInfo(d?ii:`Al`),p=t.getMaterialInfo(`H2O`);for(let t=-3;t<=3;t++)for(let i=-3;i<=3;i++)for(let o=-2;o<=2;o++,u++){let m=d&&Math.abs(i)<3&&Math.abs(t)<3&&Math.abs(o)<2?p:f,h=.009,g=(h*2)**3,_=Math.exp(-(i*i+t*t)/8)*(2-o)/(d?2:4)*r.peak;s.set([i*.018+n,t*.018+a,o*.018,g*m.rho0,0,0,_,g,1,0,0,1,0,1,0,0,0,0,1,h,0,0,0,0,0,0,0,0,0,0,0,300],u*32),c.set([m.index,e+1,0,0xffffffff],u*4),l.set([h,h,h,0,1,0,0,0],u*8)}}let d=S(e,{...function(e,t){let n=t.reduce((e,t)=>e+Number(t.materialKey===ri),0);if(!n)return{};let r=m8.get(e);if(!r){let t=[],n=e.getMaterialInfo(ii),i=.018**3;for(let e=-3;e<=3;e++)for(let r=-3;r<=3;r++)for(let a=-2;a<=2;a++){let o=Math.abs(r)<3&&Math.abs(e)<3&&Math.abs(a)<2;t.push({matId:n.index,meltFrac:+!!o,massKg:n.rho0*i,vol0:i,pos:[r*.018,e*.018,a*.018]})}let a=A(t,{materialBank:e,maxBondsPerParticle:8});r=new Uint32Array(a.bondsInit),m8.set(e,r)}let i=new Uint32Array(r.length*n),a=0;for(let[e,n]of t.entries()){if(n.materialKey!==`Ca10P6O26H2`)continue;i.set(r,a);let t=a+r.length;for(;a<t;a+=8)i[a]+=e*f8,i[a+1]+=e*f8}return{mpmBondsInit:i,mpmBondCount:i.length/8}}(t,n),label:`moto-crush`,domainMinM:o.map(e=>-e),domainMaxM:o,gridDims:[4,4,4],gravityY:0,enableMpm:!0,mpmParticlesInit:s,mpmMetaInit:c,mpmGeomInit:l,mpmCapacity:r,mpmGridSpacingMode:`cell-span`,mpmGridDims:[i*12,a*12,12],mpmMeltGridDims:[4,4,4],customMaterialPacked:t.unifiedPacked,customMaterialBank:t}),f,p;try{(f=E(d,{substeps:16,enableShellSpawning:!1,floorYM:-o[1],fluidFsiDragCd:0,xpbdIters:1,openBoundaryMask:4})).prepareStep(d,.0016);let t=e.createCommandEncoder({label:`road-crush`});f.encodeStep(t,d,.0016),p=e.createBuffer({size:s.byteLength,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),t.copyBufferToBuffer(d.mpmParticlesBuf,0,p,0,s.byteLength),e.queue.submit([t.finish()]),await p.mapAsync(GPUMapMode.READ);let r=new Float32Array(p.getMappedRange());return n.map(({name:e,peak:t,direction:i},a)=>{let o=[],c=a*f8,l=0,u=0,d=0,f=0,p=n[a].materialKey===ri;for(let e=c;e<c+f8;e++){let t=r[e*32+2]-s[e*32+2];if(!Number.isFinite(t))throw Error(`Non-finite MLS-MPM displacement`);if(o.push(t),l+=t/f8,u=Math.max(u,r[e*32+27]),!p)continue;let n=e-c,i=Math.floor(n/5)%7,a=Math.floor(n/35),m=n%5,h=m===0||m===4;if(!h&&i>0&&i<6&&a>0&&a<6)continue;f=Math.max(f,r[e*32+27]);let g=e*32,_=e=>{let t=g-e*32;return Math.hypot(r[g]-r[t],r[g+1]-r[t+1],r[g+2]-r[t+2])/.018-1};i&&(h||a===0||a===6)&&(d=Math.max(d,_(5))),a&&(h||i===0||i===6)&&(d=Math.max(d,_(35))),m&&(i===0||i===6||a===0||a===6)&&(d=Math.max(d,_(1)))}let m=o.map(e=>e-l),h=0;for(let e=1;e<m.length;e++)e%5&&(h=Math.max(h,Math.abs(m[e]-m[e-1])/.018));return{name:e,speed:t,direction:i,field:m,peak:Math.max(...m),fracture:u,strain:h,tension:d,surfaceDamage:f}})}finally{p?.destroy(),f?.dispose(),d.dispose()}}function g8(e,t,n){if(e.crushing||e.closed)return;let r=[];for(let t of e.parts)t.car||!t.direction||t.peak<Math.max(3,(t.sampledSpeed||0)*1.25)||(r.push({name:t.name,materialKey:t.materialKey,peak:t.peak,direction:t.direction.clone(),previous:t.sampledSpeed}),t.sampledSpeed=t.peak);r.length&&(e.crushing=!0,tb(t,n,r,h8).then(t=>{if(e.closed)return;let n={...e.mpm?.regions};for(let e of t)n[e.name]=e;let r=e=>e.map(e=>n[e]).filter(Boolean).sort((e,t)=>t.peak-e.peak)[0],i=r([`frame`,`nose`,`tail`]),a=r([`pelvis`,`torso`]);e.mpm={regions:n,count:Object.keys(n).length*f8,shell:i,tissue:a}}).catch(async n=>{if(await h(t,n))for(let t of r)e.poses[t.name].sampledSpeed=t.previous;else e.closed||(e.error=String(n))}).finally(()=>{e.crushing=!1}))}var _8=i(ri).yieldPa,v8=i(ii);function y8(e,t){return _8*(Math.PI*(e**4-(e*.66)**4)/(4*e))*.006/t}var b8=Math.PI/(2*Math.SQRT2)-1;function x8(e,t,n,r=0){let i=n*Math.PI*(.33999999999999997*e/2)**2+2*r*.002,a=v8.yieldPa/Math.sqrt(3)*i;return{force:a,compliance:t/(v8.youngsModulusPa*i)+b8*t/a}}var S8=(e=0,t=0,n=0)=>new X(e,t,n);function C8(e,t,n){let r=e.bike.damage,i=n.yieldPa,a=hc(e.bike).section*(e.ownedUpgrades.has(`frame`)?1.38:1);if(t.body||!t.energyJ||t.absorbed)return r;let o=t.energyJ*(t.share??1)/a,s=(e,t)=>Math.max(0,e-n.elasticJm3*t),c=t.nz>=0,l=Math.abs(t.nz),u=o*(c?.31:.04)*(.45+.55*l);return r.fork=Math.min(1,r.fork+s(u,72e-5)/(i*72e-5*.12)),r.frame=Math.min(1,r.frame+s(o,.006)/(i*.006*.22)),r.engine=Math.min(1,r.engine+Math.max(0,o-11e3)/(i*.004*.28)),r}function w8(e,t,n,r=[],i){let a=e.bike,o={},s=[],c=[],l=S8(t.nx,t.ny||0,t.nz),u=i&&a.ready,d=new Y().setFromEuler(new W(u?a.pitch:e.pitchRad,-a.heading,e.rollRad,`YXZ`)),f=S8(e.lateralVel,u?a.vy:e.yAir?e.vyAir:0,-e.speedMs),p=il(a,u?a.pitch:e.pitchRad,a.heading),{kg:m,girth:h,mass:g}=To(a),_=n.mass(e),v=t.car||t.rider||t.applied?0:t.impulse,y=S8(0,.68,0),b=(u?a.heave-i.y:e.yAir)+ef(e.rollRad)+(t.clearance||0);function x(e,t,n,r,i,a=S8()){let c=S8(...t);_0(c,r);let l=c.clone().sub(y).applyQuaternion(d),u=c.clone().applyQuaternion(d);u.y+=b;let m=f.clone().add(p.clone().cross(l)),h=a.clone().applyQuaternion(d).add(p),g=s.length;return s.push({shapeId:10,position:u.toArray(),mass:n,particles:r,materialKey:i,quaternion:d.toArray(),velocity:m.toArray(),angularVelocity:h.toArray(),angularDrag:.18}),o[e]={index:g,name:e,origin:c,pos:u,particles:r,vel:m,omega:h,quat:d.clone(),mass:n,radius:r[0].radius,materialKey:i}}function S(t,n,r,i,a=0,s=!1,l={}){let u=o[t],d=o[n],f=S8(...r);u.materialKey!==`Ca10P6O26H2`&&!bu[n]?.mount&&(a*=hc(e.bike).section),c.push({bodyA:u.index,bodyB:d.index,type:i,anchorA:f.clone().sub(u.origin).toArray(),anchorB:f.clone().sub(d.origin).toArray(),axisA:[1,0,0],axisB:[1,0,0],damping:.15,breakImpulse:a,broken:s,...l})}let{frame:C,nose:w,tail:T}=T0(a),E=ed(a),D=E.reduce((e,t)=>e+td(a,t),0),O=a.damage.lost&bu.tail.bit?0:bu.tail.mass;x(`frame`,[0,.63,.02],_-m-(a.handMass||0)-11-O-D-a.front.mass-a.rear.mass,C,`Fe`);let k=fl(a),A=x(`nose`,[0,.9,-.56],11,w,`Al`,k);A.vel.add(pl(a,A.origin,k).applyQuaternion(d)),O&&x(`tail`,bu.tail.center,O,T,`Al`);for(let e of E){let t=bu[e];x(e,t.center,td(a,e),sd(t),`Al`)}let j=S8(0,-1,-rl(a)),M=j.length(),N=j.normalize().toArray();S(`frame`,`nose`,[0,.83,cl(a,.83)],ap.REVOLUTE_HINGE,190,!1,{suspension:`head`,axisA:N,axisB:N.slice(),limitMin:(-.58-a.steer)*M,limitMax:(.58-a.steer)*M}),O&&S(`frame`,`tail`,[0,.78,.41],ap.BREAKABLE_WELD,148);for(let e of E)S(e===`topBox`?`tail`:`frame`,e,bu[e].mount,ap.BREAKABLE_WELD,cd(e,n.yieldPa)*.006);for(let e of[`front`,`rear`])sv(a,e,o,x,S,_-a.front.mass-a.rear.mass,d);let P=t.nz>=0?[o.front,o.nose,o.frame]:[o.rear,o.tail,o.frame].filter(Boolean),F=P.reduce((e,t)=>e+t.mass,0);for(let e of P)e.vel.addScaledVector(l,v/F);let I=eu(e);function L(e,t,n,r,i,a,s,c,l){let u=Math.min(o[e].radius,o[t].radius),{force:d,compliance:f}=x8(i,4*(l||i),c,u),p=o[t].span?o[e].radius+o[t].radius:2*i,m=l?0:2*Math.asin(Math.min(1,d*f/(2*p)));S(e,t,n,ap.REVOLUTE_HINGE,d*.006,!1,{axisA:r,axisB:r,limitMin:a-m,limitMax:s+m,compliance:f,damping:1.7,sleeve:!0})}function R(e,t,n,r,i,a,s,c,l=4){let u=y8(r,i),d=o[t].span?y3(o[t].span):[1,0,0];S(e,t,n,ap.REVOLUTE_HINGE,u,!1,{axisA:d,axisB:d,limitMin:a,limitMax:s,damping:c}),L(e,t,n,d,r,a,s,l)}x(`pelvis`,I.pelvis.toArray(),g.pelvis,[g0(.099*h.pelvis,-.09*h.pelvis),g0(.099*h.pelvis,.09*h.pelvis)],ri),x(`torso`,I.torso.toArray(),g.torso,C0(I),ri),x(`neck`,I.neck.toArray(),g.neck,S0(I),ri),x(`head`,I.head.toArray(),g.head,x0(I),ri),R(`pelvis`,`torso`,I.spine.toArray(),.036,.16,-.44,.82,1.2,10),R(`torso`,`neck`,I.collar.toArray(),.026,.2,-.34,.42,1.1,8),R(`neck`,`head`,I.skull.toArray(),.024,.12,-.24,.33,.85,6);function z(t,n,r,i,o,s){let c=r.clone().sub(n);function l(r,s,l){let u=s===.75?t.startsWith(`calf`)?`boot`:`glove`:null,d=c.clone().multiplyScalar(l),f=n.clone().addScaledVector(c,s),p=s===.75&&t===(e.attackSide<0?`foreL`:`foreR`)&&a.handMass||0,m=u===`boot`?I[t.at(-1)].toePitch:0,h=x(r,f.toArray(),i*l+p,v0(d,o,u,m),ri);m&&(h.toePitch=m),h.span=d,h.offset=f.sub(h.origin)}if(!s){l(t,.5,1);return}let u=t+`Tip`;l(t,.25,.5),l(u,.75,.5);let d=n.clone().lerp(r,.5).toArray(),f=y3(c),p=c.length()/2,m=t.startsWith(`fore`)?.0075:.007,h=y8(s,p)+y8(m,p);S(t,u,d,ap.REVOLUTE_HINGE,h,e.fractures?.has(u),{axisA:f,axisB:f,limitMin:-.014,limitMax:.014,damping:1.15}),L(t,u,d,f,Math.hypot(s,m),-1.18,1.18,2,s)}for(let e of[-1,1]){let t=e===1?`R`:`L`,n=`arm`+t,r=`fore`+t,i=`leg`+t,a=`calf`+t,{shoulder:s,elbow:c,hand:l,hip:u,knee:d,ankle:f}=I[t];function p(e,t,n,r,i,a,s){let c=y8(r,i),l=b3(o[e].span,o[t].span,a,s);S(e,t,n,ap.REVOLUTE_HINGE,c,!1,l),L(e,t,n,l.axisA,r,l.limitMin,l.limitMax,2)}z(n,s,c,g.arm,.073*h.arm),z(r,c,l,g.fore,.063*h.fore,.009),z(i,u,d,g.leg,.087*h.leg),z(a,d,f,g.calf,.069*h.calf,.013),R(`torso`,n,s.toArray(),.016,.16,-.9,2.2,.55),R(`pelvis`,i,u.toArray(),.023,.2,-1.2,.92,.65),p(n,r,c.toArray(),.013,.13,2.39,.68),p(i,a,d.toArray(),.019,.16,2.44,.8)}let B=[];if(t.mounted){let t=eu(e,void 0,!0);for(let r of[-1,1]){let i=r<0?1:2,s=r<0?`L`:`R`,c=o[`calf`+s+`Tip`],l=C.filter(e=>e.peg===r),u=S8(),d=S8();if(B.push({spec:{attachment:i*4},get broken(){for(let e of l){d.fromArray(e.localPos).applyQuaternion(o.frame.quat).add(o.frame.pos);for(let t of c.particles)if(u.fromArray(t.localPos).applyQuaternion(c.quat).add(c.pos),u.distanceTo(d)<=t.radius+e.radius+.004001)return!1}return!0}}),a.support?.broken&i||e.attackTimer>0&&e.attackSide===r)continue;let f=`fore`+s+`Tip`,p=y8(.013,.16)*n.gripMu,m=p/228e-6;S(f,`nose`,t[s].hand.toArray(),ap.SPRING_DAMPER,p,!1,{attachment:i,restLength:0,stiffness:m,damping:1.1*Math.sqrt(m*o[f].mass)})}}let V=Object.values(o);if(function(e,t,n){let{bodiesBufData:r}=rp(e.map(E0));if(n)for(let t of n){let n=t.index*24;t.hingeMoment=Math.max(r[n+16],r[n+17],r[n+18]),t.principal=new Y().fromArray(e[t.index].quaternion).invert().multiply(new Y().fromArray(r,n+4)).normalize(),t.moments=new X().fromArray(r,n+16).clampScalar(1e-8,1/0)}function i(t,n){let i=new Y().fromArray(e[t].quaternion).invert().multiply(new Y().fromArray(r,t*24+4)).normalize(),a=n.clone().applyQuaternion(i.clone().invert()),o=Math.abs(a.x)>.85?new X(0,1,0):new X(1,0,0);return a.cross(o).normalize().applyQuaternion(i)}let a=t.filter(e=>e.limitMin!==void 0&&e.suspension!==`slider`).sort((e,t)=>e.bodyB-t.bodyB);for(let e of a){e.flexMin=e.limitMin,e.flexMax=e.limitMax;let t=new X(...e.axisA),r=i(e.bodyA,t),a=i(e.bodyB,t);n[e.bodyA].halfTurn&&r.negate();let o=(e.flexMin+e.flexMax)/2,s=Math.cos(Math.atan2(a.clone().cross(r).dot(t),a.dot(r))+o)<0,c=n[e.bodyB];c.halfTurn??=s,c.halfTurn&&a.negate();let l=Math.atan2(a.clone().cross(r).dot(t),a.dot(r));e.limitMin=Math.max(-Math.PI,l+e.limitMin),e.limitMax=Math.min(Math.PI,l+e.limitMax)}}(s,c,V),a.support){let e=S8().copy(a.support.velocity).applyQuaternion(d),t=S8();for(let e of V){let n=e.materialKey===ri;t.addScaledVector(e.pos,e.mass/(n?m:-(_-m)))}e.sub(p.clone().cross(t));for(let t of V)t.materialKey===`Ca10P6O26H2`&&t.vel.add(e)}let ee=f.clone().addScaledVector(l,v/_);for(let e of V)ee.addScaledVector(e.vel,-e.mass/_);for(let e of V)s[e.index].velocity=e.vel.add(ee).toArray();let H=c.map((e,t)=>({a:V[e.bodyA],b:V[e.bodyB],broken:e.broken,length:V[e.bodyA].pos.distanceTo(V[e.bodyB].pos),spec:e,index:t}));for(let e of V)Object.assign(e,{lastVel:e.vel.clone(),peak:0,load:0});if(v&&t.normalSpeed>0){let e=t.nz>=0?o.nose:o.tail||o.frame;e.direction=l.clone().applyQuaternion(d.clone().invert()),e.peak=t.normalSpeed}let U={pose:I,riderMass:m,absolute:u,attachments:H.filter(e=>e.spec.attachment).concat(B),thorns:e.thorns??=[],wounds:new Set,poses:o,parts:V,links:H,bodies:s,joints:c,startS:e.s,startX:e.lateral,side:t.nx,normalSpeed:t.normalSpeed,energyJ:t.energyJ,age:0,still:0,steps:0,injuries:new Set,vehicles:new Map,hitCars:new Set,riderHits:new Set,separations:new Set,trauma:0,backend:`cpu`,error:null,mpm:null,dents:e.dents,profile:e.profile,wear:e.wear??={},closed:!1};return as(U,r,n.steelDensity,n.density(ni)),U}function T8(e){(e.previousQuat||=new Y).copy(e.quat),(e.previousPos||=S8()).copy(e.pos)}function E8(e,t){for(let t of e.parts)t.root=t,t.inertia=t.hingeMoment||t.mass*t.radius**2*.4,t.work=0,t.totalMass=0,(t.drift||=S8()).set(0,0,0),t.sum=0,t.beginY=t.pos.y,t.budget=t.mass*t.vel.lengthSq()+t.inertia*t.omega.lengthSq();for(let n of e.links)n.broken||(rx(n.a,n.b),n.stored=ex(n,t))}function ex({a:e,b:t,spec:n},r){if(n.type!==ap.SPRING_DAMPER)return 0;let i=r.fromArray(n.anchorA).applyQuaternion(e.quat).add(e.pos).distanceTo(tx.fromArray(n.anchorB).applyQuaternion(t.quat).add(t.pos));return n.stiffness*(i-n.restLength)**2}var tx=S8();function nx(e){for(;e.root!==e;)e.root=e.root.root,e=e.root;return e}function rx(e,t){nx(e).root=nx(t)}function ix(e,t){for(let t of e.parts){let e=nx(t);e.totalMass+=t.mass,e.drift.addScaledVector(t.vel,t.mass),e.work+=t.budget+2*t.mass*9.81*(t.beginY-t.pos.y),e.sum+=t.mass*t.vel.lengthSq()+t.inertia*t.omega.lengthSq()}for(let n of e.links)!n.broken&&n.spec.type===ap.SPRING_DAMPER&&(nx(n.a).work+=n.stored-ex(n,t));for(let t of e.parts)if(t.root===t){if(t.loss=1,t.sum<=t.work||t.sum<=1e-10)continue;t.drift.divideScalar(t.totalMass);let e=t.totalMass*t.drift.lengthSq();t.work<=e?(t.loss=0,t.drift.multiplyScalar(Math.sqrt(Math.max(0,t.work)/(e||1)))):(t.loss=Math.sqrt((t.work-e)/(t.sum-e)),t.drift.multiplyScalar(1-t.loss))}for(let t of e.parts){let{loss:e,drift:n}=nx(t);e!==1&&(t.vel.multiplyScalar(e).add(n),t.omega.multiplyScalar(e))}}function ax(e,t,n,r=null){let i=r;!i&&e.members?.some(e=>e.smear)&&(i=e.groundRows??=new Float64Array(9*e.parts.length)).fill(0);let a=hx(e,t),o=e.passive?Math.max(3,Math.min(a,mx(e,t))):Math.max(Math.ceil(t*300),a),s=t/o,c=S8(),l=S8(),u=new Y;for(let t=0;t<o;t++){if(e.passive)E8(e,c);else for(let t of e.members)db(t,s);for(let t of e.parts)T8(t),t.vel.multiplyScalar(t.strand?1/(1+(.08+m4(t))*s):Math.exp(-.08*s)),t.omega.multiplyScalar(Math.exp(-.18*s)),t.vel.y-=9.81*s,t.pos.addScaledVector(t.vel,s),u.setFromAxisAngle(l.copy(t.omega).normalize(),t.omega.length()*s),t.quat.premultiply(u).normalize(),g3(e,t,n);for(let t=0;t<7;t++){for(let n of e.links){if(n.broken)continue;let{a:e,b:r,spec:i}=n;if(t6(n,s),i.type===ap.SPRING_DAMPER){!t&&l6(n,s)*.006>i.breakImpulse&&(n.broken=!0);continue}if(i.suspension!==`slider`){s6(n,s);continue}uv(n,c);let a=c.length();if(!a)continue;let o=a/(1/e.mass+1/r.mass);i.breakImpulse&&Math.abs(o)/s>i.breakImpulse?n.broken=!0:(e.pos.addScaledVector(c,o/(a*e.mass)),r.pos.addScaledVector(c,-o/(a*r.mass)))}(t===0||t===6||!e.passive&&t===3)&&us(e,e.passive?rx:null);for(let t of e.parts)_3(e,t)}for(let t of e.parts)t.vel.subVectors(t.pos,t.previousPos).divideScalar(s),c6(t,s),v3(t,s,i);if(e.passive)ix(e,c);else for(let t of e.members)l8(t,s);e.steps++}i&&!r&&_6(e,i)}var ox=S8(),sx=S8(),cx=36;function lx(e,t,n,r,i,a,o){for(let s of e.sweepPoints){let e=n+s.speed;if(!(s.distanceToSquared(t.pos)>(t.extent+s.radius+e*r+.004)**2))for(let n of t.sweepPoints){let t=e+n.speed,c=a?Math.min(t,s.velocity.distanceTo(n.velocity)+r*(s.acceleration+n.acceleration)):t,l=s.radius+n.radius+.004,u=2*c/(o?l:Math.min(s.radius,n.radius)+.004);if(!(u<=i||s.distanceToSquared(n)>(l+c*r)**2)){if(o){dx.subVectors(s.velocity,n.velocity),ux.subVectors(s,n);let e=Math.max(0,Math.min(r,-ux.dot(dx)/(dx.lengthSq()||1))),t=(s.acceleration+n.acceleration)*r*r/2;if(ux.addScaledVector(dx,e).lengthSq()>(l+t)**2)continue}if((i=u)*r>=cx)return i}}}return i}var ux=S8(),dx=S8(),fx=S8(),px=S8();function mx(e,t){let n=120,r=.025;for(let i=0;i<e.parts.length;i++){let a=e.parts[i],o=e.road?.at(a.pos.z,a.pos.x),s=o?.dx||0,c=o?.dz??-Math.tan(o?.pitch||0),l=1/Math.hypot(1,s,c);for(let e of a.sweepPoints){let i=e.radius+.004,u=(e.y-(o?.height||0)-(e.x-a.pos.x)*s-(e.z-a.pos.z)*c)*l,d=e.velocity,f=Math.max(0,-(d.y-d.x*s-d.z*c)*l)+Math.min(a.spinSpeed,e.acceleration*t)+9.81*t;u<i+r+f*t&&(n=Math.max(n,f/(r+.5*i)))}for(let o=0;o<i;o++){let s=e.parts[o];if(e.excluded[i*e.parts.length+o])continue;let c=a.vel.distanceTo(s.vel),l=a.extent+s.extent+c*t+r+.004;if(!(a.pos.distanceToSquared(s.pos)>l*l)){for(let e of a.sweepPoints)if(!(e.distanceToSquared(s.pos)>(s.extent+e.radius+(c+e.speed)*t+r+.004)**2))for(let i of s.sweepPoints){let a=c+e.speed+i.speed,o=e.radius+i.radius+.004,s=o+r;if(e.distanceToSquared(i)>(a*t+s)**2)continue;dx.subVectors(e.velocity,i.velocity),ux.subVectors(e,i);let l=Math.min(a,(e.acceleration+i.acceleration)*t),u=Math.max(0,Math.min(t,-ux.dot(dx)/(dx.lengthSq()||1)));if(ux.addScaledVector(dx,u).lengthSq()>(s+l*t*.5)**2)continue;let d=Math.max(0,-ux.subVectors(e,i).dot(dx)/(ux.length()||1)),f=dx.length()/(2*Math.sqrt(r*(r+2*o)));n=Math.max(n,Math.min(a,d+l)/(r+.25*o),f)}}}}for(let r of e.members)for(let{segments:e,source:i}of b4(r))for(let{a:r,b:a,spec:o}of e)fx.fromArray(o.anchorA).applyQuaternion(r.quat).add(r.pos),px.fromArray(o.anchorB).applyQuaternion(a.quat).add(a.pos),n=Math.max(n,a.vel.distanceTo(i.vel)/.062,a.vel.distanceTo(r.vel)/.032,fx.distanceTo(px)/(.001*t));return Math.ceil(n*t)}function hx(e,t,n=!1){let r=0,i=0,a=e.parts,o=e.backend===`ulg-toychest`||e.passive,s=o&&(e.backgroundIterations<5||e.vehicles?.size===0||e.vehicles&&e.members?.length&&e.members.every(t=>t.trauma>=1&&t.loadTime>.052&&[...e.vehicles.keys()].every(e=>t.riderHits.has(e)))),c=a.length**2;o&&e.excluded?.length!==c&&(e.excluded=new Uint8Array(c));let l=o&&e.excluded;if(o&&l.fill(0),o)for(let t of e.links||[]){if(t.broken||t.spec.type===ap.SPRING_DAMPER)continue;let e=t.a.index,n=t.b.index;l[Math.max(e,n)*a.length+Math.min(e,n)]=1}for(let n=0;n<a.length;n++){let c=a[n],u=0,d=1/0,f=0,p=c.omega.length(),m=c.sweepPoints||=[];for(let t of e.bodies[n].particles){let e=ox.fromArray(t.localPos);d=Math.min(d,t.radius),c.extentReady||(c.extent=Math.max(c.extent||0,e.length()+t.radius));let n=m[f++]||=S8();n.copy(e).applyQuaternion(c.quat),n.radius=t.radius,n.speed=sx.crossVectors(c.omega,n).length(),o&&((n.velocity||=S8()).copy(sx).add(c.vel),n.acceleration=n.speed*p),u=Math.max(u,n.speed),n.add(c.pos)}m.length=f,c.extentReady=!0,c.spacing=(d+.004)/2,c.spinSpeed=u;let h=c.vel.length(),g=e.road?.at(c.pos.z,c.pos.x);if(c.pos.y-(g?.height||0)<c.extent+h*t+.01){let e=g?.dx||0,n=g?.dz??-Math.tan(g?.pitch||0),a=1/Math.hypot(1,e,n),o=Math.abs(c.vel.y-c.vel.x*e-c.vel.z*n)*a,l=o+c.spinSpeed;if(r=Math.max(r,l),!s)i=Math.max(i,l/c.spacing);else for(let r of m){let s=(r.y-(g?.height||0)-(r.x-c.pos.x)*e-(r.z-c.pos.z)*n)*a,l=r.velocity,u=Math.max(0,-(l.y-l.x*e-l.z*n)*a),d=Math.min(o+r.speed,u+r.acceleration*t)+9.81*t;s<r.radius+.004+d*t&&(i=Math.max(i,2*d/(r.radius+.004)))}}for(let e=0;e<n;e++){if(o&&l[n*a.length+e])continue;let u=a[e],d=c.vel.distanceTo(u.vel),f=c.extent+u.extent+d*t+.01;if(c.pos.distanceToSquared(u.pos)>f*f)continue;let p=d+c.spinSpeed+u.spinSpeed;r=Math.max(r,p);let m=p/Math.min(c.spacing,u.spacing);m<=i||i*t>=cx||(i=m*t<=5?m:lx(c,u,d,t,i,o,s))}}if(o)for(let t of e.members||[])for(let{segments:e,source:n}of b4(t))for(let{b:t}of e)i=Math.max(i,t.vel.distanceTo(n.vel)/t.spacing);let u=!n&&e.members?.every(e=>e.trauma>=1||e.vitalLoss||r<5&&(e.atRest||e.loadTime>2)&&!e.command&&!e.activation&&!e.response),d=o&&!e.passive&&e.members?.some(e=>e.poses?.neck),f=d&&(n||e.members.some(e=>{let{neck:n,torso:r,head:i}=e.poses||{};return n?!e.loadTime||e.loadTime<.1||e.response||e.activation||e.command||n.omega.distanceTo(r.omega)*t>.12||n.omega.distanceTo(i.omega)*t>.12:!1}));return Math.min(cx,Math.max(d?u?3:f?8:4:u?2:5,Math.ceil(i*t)))}function gx(e,t){for(let n of e.vehicles.values())if(!e.members.every(e=>e.riderHits.has(n.name)))for(let r of e.parts){if(r.car)continue;let e=n.vel.distanceTo(r.vel)+r.spinSpeed+n.spinSpeed;if(e*t<.052)continue;let i=n.extent+r.extent+e*t+.12;if(r.pos.distanceToSquared(n.pos)<i*i)return!0}return!1}function _x(e,t,n){let r=fi(n,[`Fe`,`Al`,ni,ri,ti,`SiO2`,`C10H14O5`,ii]),i=e.members?.some(e=>e.strand||e.loops?.length)?12:6,a=d6(e),o=function(e){let t=m6(e),n=new X,r=new X;function i(i,a,o,s,c,l){let u=t[i];if(!u)return;let d=e.parts[i],f=e.parts[a],p=o?.isStatic&&(o.materialKey===`C14H10Si2O4`||o.materialKey===`SiO2`),m=c[l+12],h=Math.max(0,c[l+16]),g=Math.max(0,c[l+17]),_=Math.max(h,g)>.001?c[l+13]*(h+g)*.5:0,v=Math.max(0,c[l+14]-_);if(!(m>0)||!Number.isFinite(_+v+m))return;let y=u.work;if(y.events++,y.slideJ+=_,y.normalJ+=v,p&&(y.groundJ+=_),f?.car&&(u.hitCars.add(f.name),d.materialKey===`Ca10P6O26H2`&&u.riderHits.add(f.name)),n.fromArray(c,l+4),e.shifts&&(n.x-=e.shifts[i]),r.fromArray(c,l+8).multiplyScalar(s),p&&_>0&&bs(u,d,n,r,m,h,g,_,o.materialKey),v>0&&(f?.car||o)){let e=u.externalLoads??=new Map,t=e.get(d);t||e.set(d,t={energy:0,peak:0,normal:new X,where:new X}),t.energy+=v,v>t.peak&&(t.peak=v,t.normal.copy(r),t.where.copy(n))}}return function(t,n,r,a,o){let s=r/4,c=Math.min(a,n[s]),l=Math.max(n[s+1],n[s]-c);for(let t of e.members)t.beginWet?.(),t.work.turns++,t.work.overflow+=l,t.work.maxRows=Math.max(t.work.maxRows,c);for(let r=0,a=s+u6/4;r<c;r++,a+=20){let r=n[a],s=n[a+1],c=e.parts.length;r<c&&i(r,s,s>=c?o[s-c]:null,1,t,a),s<c&&i(s,r,r>=c?o[r-c]:null,-1,t,a)}for(let t of e.members)t.endWet?.()}}(e),{specs:s,constraints:c}=nv(e);function l(n){let o={label:`road-impact`,rigidBodySpecs:[...s,...n.solids],jointSpecs:c,materialTable:r,enableContactEvents:!0,maxContactEvents:a,boxMin:n.min||[-18-e.startX,-85,-478],boxMax:n.max||[18-e.startX,90,194],gravity:[0,-9.81,0],sphereRadius:0,thermalGain:0,waterBathThermal:!1,fractureGain:0,contactSolver:`ppf`,ppfIterations:5,ppfBarrierGap:.004,jointIterations:i,maxSpeed:125,dragLinear:.08},l=function(e,t){return dm(e,{...t,executionSchedule:function(e){let{rigidBodySpecs:t,materialTable:n}=e;if(e.label!==`road-impact`||e.contactSolver!==`ppf`||e.thermalGain!==0||e.fractureGain!==0||e.sphereRadius!==0||e.shockEosGain||e.capillaryWettingGain||e.emCoilCurrentA||e.reactionGain||e.waterBathChemical||e.waterBathThermal||e.freeFluidParticles?.length||!t?.length)return!1;let r=!1;for(let e of t){let t=e.particles?.length;if(!t||t>=1024||e.materialId!=null)return!1;if(e.isStatic&&e.mass===0){if(r=!0,e.shapeId!==0&&e.shapeId!==10)return!1}else{let t=n?.materials.find(t=>t.key===e.materialKey);if(r||e.isStatic||!(e.mass>0)||e.shapeId!==10||!((e.temperatureK??293.15)<t?.meltTempK))return!1}}return!0}(t)?`rigid-ppf`:`full`})}(t,o);return e.pairKernel=l.getScheduleInfo().activeSchedule,e.ppfIterations=o.ppfIterations,l}let u=e.domain||a3(e),d=l(u);for(let[n,r]of e.parts.entries())r.angularMomentum&&t.queue.writeBuffer(d.getResidentBodiesBuffer(),(n*32+12)*4,new Float32Array(r.angularMomentum.toArray()));e.particles=d.particleCount,e.backend=`ulg-toychest`;for(let t of e.members)t.backend=e.backend,l8(t,0,!0);let f=e.joints.length*24*4,p=e.parts.length*32*4,m=p+f+f6(a),g=t.createBuffer({label:`road-impact-poses`,size:3*m,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),_=new Y,v=new Y,y=S8(),b=!1,x=0,S=e.scenes?function(e){let t=e.map(e=>e.inputs=n3(e.members,!0)),n=[];return{push(e){let n=0;for(let r of t)n=r.push(e);return n},active:()=>t.some(e=>e.active()),pop(){n.length=0;for(let e of t)n.push(...e.pop());return n}}}(e.scenes):e.inputs??n3(e.members,!0),C=new Float32Array(1);function w(){d.dispose(),g.destroy()}function T(){e.closed||(e.closed=!0,b||w())}e.close=T,e.hasPendingRead=()=>b;let E=t3;e.advance=n=>{let r=S.push(n);if(b||!r||e.closed)return;if(!u.coversBatch()){u=a3(e);let n=l(u),r=t.createCommandEncoder();r.copyBufferToBuffer(d.getResidentBodiesBuffer(),0,n.getResidentBodiesBuffer(),0,p),f&&r.copyBufferToBuffer(d.getResidentJointsBuffer(),0,n.getResidentJointsBuffer(),0,f),t.queue.submit([r.finish()]),d.dispose(),d=n,e.particles=d.particleCount}b=!0;let s=!1;for(let[n,r]of e.parts.entries())if(r.pendingKick){s=!0;let e=n*32,i=r.kickRow||=new Float32Array(3),a=d.getResidentBodiesBuffer();vv(r),r.vel.toArray(i);for(let e=0;e<3;e++)i[e]*=r.mass;t.queue.writeBuffer(a,(e+8)*4,i),r.angularMomentum.toArray(i),t.queue.writeBuffer(a,(e+12)*4,i)}if(s)for(let t of e.members)l8(t,0,!0);for(let[n,r]of e.parts.entries())r.strand&&(C[0]=m4(r),t.queue.writeBuffer(d.getResidentBodiesBuffer(),(n*32+11)*4,C));let c=S.active(),D=e.scenes?Math.max(...e.scenes.map(e=>hx(e,E,c))):hx(e,E,c),O=e.scenes?e.scenes.some(e=>gx(e,E*r)):gx(e,E*r),k=c||s||O||!e.solved||e.members.some(e=>e.command||e.loadTime<.2)?5:e.backgroundIterations??5;k!==e.ppfIterations&&(d.setRuntimeParams({ppfIterations:k}),e.ppfIterations=k),function(n){if(n===x)return;x=n;let r=d.getResidentJointsBuffer();for(let i=0;i<e.joints.length;i++){let{a,b:o,spec:s}=e.links[i];if(s.type===ap.SPRING_DAMPER){let e=s.reducedMass||1/(1/a.mass+1/o.mass),c=E/n;C[0]=-Math.expm1(-s.damping*c/e)*e/c,t.queue.writeBuffer(r,4*(i*24+22),C)}s.breakImpulse&&(a.materialKey===`Ca10P6O26H2`||bu[o.name]?.mount)&&(C[0]=e.joints[i].breakImpulse*E/(n*.006),t.queue.writeBuffer(r,4*(i*24+11),C))}}(D);for(let n=0;n<r;n++){let r=t.createCommandEncoder({label:`road-impact-frame`}),o=S.pop();for(let r=0;r<e.members.length;r++)ub(e.members[r],d.getResidentJointsBuffer(),t.queue,i,o[r],n*E,e.jointBase?.[r]);for(let e=0;e<D;e+=24){let t=Math.min(D-e,24);if(!fm(d,r,{dt:E/D,substeps:t,recordContactEvents:!0,clearContactEvents:e===0}).usedContactEvents)throw Error(`Missing ULG contact events`)}let s=n*m;p6(r,d,g,s+p+f,a),r.copyBufferToBuffer(d.getResidentBodiesBuffer(),0,g,s,p),f&&r.copyBufferToBuffer(d.getResidentJointsBuffer(),0,g,s+p,f),t.queue.submit([r.finish()])}e.readback=g.mapAsync(GPUMapMode.READ).then(()=>{if(e.closed)return;let t=new Float32Array(g.getMappedRange()),n=new Uint32Array(t.buffer);for(let i=0;i<r;i++){let r=i*m/4;for(let n=0;n<e.parts.length;n++){let i=e.parts[n],a=r+n*32;if(!Number.isFinite(t[a]+t[a+1]+t[a+2]+t[a+4]+t[a+8]))throw Error(`Invalid ULG rigid pose`);T8(i),i.pos.fromArray(t,a),e.shifts&&(i.pos.x-=e.shifts[n]),i.vel.fromArray(t,a+8).divideScalar(i.mass),(i.angularMomentum||=S8()).fromArray(t,a+12),i.quat.fromArray(t,a+4).normalize(),i.omega.copy(i.angularMomentum).applyQuaternion(v.copy(i.quat).invert()).divide(y.fromArray(t,a+16).clampScalar(1e-8,1/0)).applyQuaternion(i.quat),i.quat.multiply(_.fromArray(t,a+28)).normalize(),rv(i)}for(let n=0;n<e.links.length;n++)e.links[n].broken=t[r+p/4+n*24+23]>.5;o(t,n,i*m+p+f,a,u.solids);for(let t of e.members)l8(t,E,!0);e.steps+=D,e.solved=(e.solved||0)+E}g.unmap()}).catch(async n=>{await h(t,n)||e.closed||(e.error=String(n),T(),e.backend=`cpu`,e.advance=null)}).finally(()=>{if(b=!1,e.readback=null,e.closed)w();else if(!e.scenes||e.domain.coversBatch()&&e.scenes.every(e=>e.backgroundIterations<5))return e.advance(0),e.readback})}}function vx(e,t,n){let r=function(e){let t=e.map(a3),n=e3(e.map((e,n)=>({id:n,rigidBodySpecs:[...e.bodies,...t[n].solids],sessionOptions:{boxMin:t[n].min||[-18-e.startX,-85,-478],boxMax:t[n].max||[18-e.startX,90,194],maxSpeed:125}})),{dt:t3,maxSubsteps:3}),r=[],i=[],a=[],o=[],s=[];for(let[t,c]of e.entries()){let e=n.bodyRanges[t].start,l=e+c.parts.length,u=i.length;for(let e=0;e<c.members.length;e++)s.push(a.length);for(let e of c.joints)a.push({...e,bodyA:e.bodyA+u,bodyB:e.bodyB+u});for(let e=0;e<c.parts.length;e++)o.push(n.slotOffsets[t][0]);i.push(...n.mergedRigidBodySpecs.slice(e,l)),r.push(...n.mergedRigidBodySpecs.slice(l,e+n.bodyRanges[t].count))}return{scenes:e,parts:e.flatMap(e=>e.parts),links:e.flatMap(e=>e.links),members:e.flatMap(e=>e.members),bodies:i,joints:a,shifts:o,jointBase:s,vehicles:new Map(e.flatMap(e=>[...e.vehicles])),domain:{solids:r,min:n.mergedBoxMin,max:n.mergedBoxMax,coversBatch:()=>t.every(e=>e.coversBatch())},backgroundIterations:Math.max(...e.map(e=>e.backgroundIterations)),steps:0}}(e);_x(r,t,n);for(let t of e){t.shared=r;for(let n of t.members)n.batchWidth=Math.max(n.batchWidth||1,e.length);t.started=!0,t.close=r.close,t.hasPendingRead=r.hasPendingRead,t.particles=t.bodies.reduce((e,t)=>e+t.particles.length,0),t.backend=r.backend,t.pairKernel=r.pairKernel,t.advance=n=>{t===e[0]&&r.advance(n),t.readback=r.readback,t.steps=r.steps,t.solved=r.solved,t.ppfIterations=r.ppfIterations}}}function yx(e,t,n,r){if(!e.started&&n)try{_x(e,n,r)}catch(t){e.error=String(t)}if(e.started=!0,e.advance)e.advance(t);else{for(let t of e.parts)t.pendingKick&&vv(t,!1);ax(e,t,r)}bx(e,t)}function bx(e,t){let n=e.steps-(e.previousSteps||0);e.previousSteps=e.steps;let r=(e.solved||0)-(e.prevSolved||0);e.prevSolved=e.solved;for(let i of e.members)i.backgroundIterations=e.backgroundIterations,i.pairKernel=e.pairKernel,i.ppfIterations=e.ppfIterations,i.steps+=n,i.solvedTime=e.advance?r:t,i.age+=t,i.backend=e.backend,i.error||=e.error,i.particles=e.particles}function xx(e){let t=0,n=0;for(let r of e)if(!r.car){if(r.pendingKick||r.vel.lengthSq()>=4)return!0;n+=r.mass,t+=.5*r.mass*r.vel.lengthSq(),r.angularMomentum&&r.materialKey!==`C50H80S`&&(t+=.5*Math.max(0,r.angularMomentum.dot(r.omega)))}return t>n*9.81*.004}function Sx(e,t,n,r){let i=e.crash,{torso:a}=i.poses;for(let t of i.links)t.broken&&!t.spec.attachment&&(bu[t.b.name]&&od(e.bike,t.b.name),(t.b.name===`front`||t.b.name===`nose`||t.b.name===`slider`)&&(e.bike.damage.frontLost=!0),(t.b.name===`rear`||t.b.name===`swingarm`)&&(e.bike.damage.rearLost=!0),t.b.materialKey===`Ca10P6O26H2`&&(t.spec.sleeve||i.injuries.add(t.b.name),i.links.some(e=>e.a===t.a&&e.b===t.b&&!e.broken)||i.separations.add(t.b.name)));if(i.vitalLoss=i.separations.has(`head`)||i.separations.has(`neck`)||i.separations.has(`torso`),i.vitalLoss&&(i.response=null),n&&!i.closed&&g8(i,n,r),i.mpm&&i.mpm!==i.crushApplied){let t=i.crushApplied;i.crushApplied=i.mpm;let{regions:n,shell:a}=i.mpm,o=e.bike.damage;if(a){o.frame=Math.min(1,o.frame+Math.max(0,a.peak-(t?.shell?.peak||0))/.16),o.engine=Math.min(1,o.engine+Math.max(0,a.fracture-(t?.shell?.fracture||0))*.4),i.dents=e.dents={...e.dents};for(let t of[`frame`,`nose`,`tail`])n[t]?.peak>(e.dents[t]?.peak||0)&&(e.dents[t]=n[t]);let r=(n.nose?.peak||0)-(t?.regions.nose?.peak||0);o.fork=Math.min(1,o.fork+Math.max(0,r)/.072)}for(let e of Object.values(n))i.poses[e.name].materialKey===`Ca10P6O26H2`&&e8(e,r)&&i.wounds.add(e.name)}for(let e of i.separations)i.wounds.add(e);i.rupture=i.wounds.has(`pelvis`)||i.wounds.has(`torso`);let o=i.wounds.size+i.separations.size+(i.thorns?.length||0);if(n&&!i.closed&&o){if(!i.stepLiquid&&!i.liquidError&&(i.outlets??0)<o)try{u8(i,n)}catch(e){i.error=i.liquidError=String(e),i.drops=[]}i.outlets=o,i.stepLiquid?.(t)}let s=i.road?.mapped&&i.road.locate(a.pos);return e.s=s?s.s:i.startS-a.pos.z,e.lateral=s?s.lateral:i.startX+a.pos.x,e.speedMs=Math.hypot(a.vel.x,a.vel.z),e.yAir=Math.max(0,a.pos.y-function(e,t){return e.road?e.road.at(t.z,t.x).height:0}(i,a.pos)-1.24),i.still=xx(i.parts)||i.immersed&&function(e){let t=!1;for(let n of e.parts)n.strand||n.car||(n.fluidLevel===void 0&&(n.fluidLevel=n.pos.y),Math.abs(n.fluidLevel-n.pos.y)>.004&&(n.fluidLevel=n.pos.y,t=!0));return t}(i)||[...i.vehicles.values()].some(e=>{let t=e.pos.clone().sub(a.pos);return t.length()<32&&t.dot(e.vel)<-t.length()*2})||i.voluntary&&i.command||i.response&&i.backend===`ulg-toychest`?0:i.still+i.solvedTime,i.atRest=i.still>.28&&i.steps>0,!e.wrecked&&!e.dead&&(i.separations.size||e.bike.damage.frontLost||e.bike.damage.rearLost)&&(i.core||=[a,i.poses.pelvis,i.poses.head],i.coreStill=xx(i.core)?0:(i.coreStill||0)+i.solvedTime),i.atRest}var Cx=()=>new X;new X(1,0,0);var wx=new X(0,1,0),Tx=(e,t,n)=>Math.max(t,Math.min(e,n)),Ex=Cl();function e5(e,t,n,r){let i=e.attackSide,a=e.aimLow,o=Math.sin(Math.PI*e.attackTimer/.34);n.copy(t[i<0?`L`:`R`].hand),a?r.set(i*o*.68,-1.08,-.58+.6*o):r.set(i*o,.86-1.18*o,-.58+.56*o),r.setLength(e.weapon===`club`?.86:.67).add(n)}function t5(e,t){let n=ya(e,t),r=t.bike,i=Math.atan(n.slope*Math.cos(r.heading)+n.cross*Math.sin(r.heading)),a=new Y().setFromEuler(new W(i,-n.yaw-r.heading,0,`YXZ`)),o=new X(n.x,n.y,n.z),s=(r.ready?r.heave-n.y:t.yAir||0)+ef(t.rollRad);return o.addScaledVector(wx.clone().applyQuaternion(a),s),a.multiply(new Y().setFromEuler(new W(t.pitchRad,0,t.rollRad,`XZY`))),{t:n,origin:o,rot:a,vel:new X(n.rightX*t.lateralVel+n.fwdX*t.speedMs,t.vyAir||0,n.rightZ*t.lateralVel+n.fwdZ*t.speedMs)}}function n5(e,t,n){let r=t5(e,t),i=t5(e,n),a=i.rot.clone().invert(),o=a.clone().multiply(r.rot),s=r.origin.clone().sub(i.origin).applyQuaternion(a);return{A:r,B:i,rotation:o,offset:s,drift:r.vel.clone().sub(i.vel).applyQuaternion(a),local:e=>e.clone().applyQuaternion(o).add(s)}}function r5(e){let t=eu(e,Ex),{girth:n,helmet:r}=t.build,i=[[`head`,t.head,t.head,r===`bare`?.126:r===`full`?.164:.149],[`neck`,t.collar,t.skull,.072*n.neck],[`torso`,t.spine,t.collar,.196*n.chest]];n.waist>n.chest&&i.push([`torso`,t.spine,t.torso,.17*n.waist]);for(let e of[`L`,`R`]){let{shoulder:r,elbow:a,hand:o,hip:s,knee:c,ankle:l}=t[e];i.push([`arm`+e,r,a,.073*n.arm],[`fore`+e,a,o,.069*n.fore],[`leg`+e,s,c,.087*n.leg],[`calf`+e,c,l,.07*n.calf],[`calf`+e,l,l.clone().add(new X(0,.15*Math.sin(t[e].toePitch),-.15*Math.cos(t[e].toePitch))),.075])}return i.map(([e,t,n,r])=>{let i=n.clone().sub(t);return{limb:e,base:t,span:i,r,denom:i.lengthSq()||1}})}var i5=Cx(),a5=Cx();function o5(e,t,n,r){let i=Math.max(1,Math.ceil(n.distanceTo(t)/.045));for(let a=1;a<=i;a++){i5.lerpVectors(t,n,a/i);for(let{limb:t,base:n,span:i,r:a,denom:o}of e){a5.subVectors(i5,n);let e=Tx(a5.dot(i)/o,0,1);if(a5.addScaledVector(i,-e).lengthSq()<(r+a)**2)return{point:i5.clone(),limb:t}}}}function s5(e,t,n,r,i){for(let a of[`front`,`rear`]){let o=e[a],s=a===`front`,c=ul(e,a),l=al(s?e.steer:0,rl(e)),u=l.clone().invert(),d=t.clone().sub(c).applyQuaternion(u),f=n.clone().sub(c).applyQuaternion(u),p=r+.02;if(Math.min(d.x,f.x)>p||Math.max(d.x,f.x)<-p)continue;let m=Math.max(1,Math.ceil((d.distanceTo(f)+Math.abs(o.omega)*.2*i)/p));for(let e=0;e<=m;e++){let t=e/m;i5.lerpVectors(d,f,t);let n=Math.hypot(i5.y,i5.z);if(Math.abs(i5.x)>p||n<.08||n>.16)continue;let r=Math.atan2(i5.z,i5.y),s=o.angle-o.omega*(1-t)*i,u=Math.PI/3,h=Math.round((r+s)/u)*u;if(!(Math.hypot(i5.x,n*Math.sin(r+s-h))>p))return{w:o,name:a,r:n,spoke:h,point:i5.clone().applyQuaternion(l).add(c)}}}}function c5(e,t,n,r,i,a){let{t:o}=t,s=i.mass(e);e.lateralVel+=(n.x*o.rightX+n.z*o.rightZ)/s,e.speedMs+=(n.x*o.fwdX+n.z*o.fwdZ)/s;let c=e.bike,l=hc(c),u=Cy(c,l),d=n.clone().applyQuaternion(t.rot.clone().invert()),f=r.clone().sub(new X(0,l.height,0)).cross(d).applyQuaternion(t.rot).applyAxisAngle(wx,o.yaw+c.heading),p={y:1/u.yaw,z:1/u.roll},m=0;if(a===`axle`)m=pl(c,r,new X(0,-1,-rl(c))).dot(d);else if(a){let t=r.x<0?-1:1;e.attackTimer>0&&e.attackSide===t||(m=ml(c,t,d))}c.vy+=n.y/s,c.pitchRate+=f.x/u.pitch,gl(c,hl(e,p,-f.y,f.z,m))}function l5(e,t,n,r,i,a,o){let s=i.clone().applyQuaternion(n.B.rot),c=r.clone().sub(n.offset).applyQuaternion(n.rotation.clone().invert());c5(t,n.B,s,r,a,o),c5(e,n.A,s.negate(),c,a,!0)}function u5(e,t,n,r,i,a,o,s,c){let{point:l,limb:u}=a,d=-Math.sign(n.offset.x),f=d*o.x,p=ci(i),m=(1+Math.sqrt(p.restitution*r.steel.restitution))*Math.max(0,f)/(1/s+1/r.mass(t)),h=new X(d*m,0,Tx(s*o.z,-p.friction*m,p.friction*m));if(!m)return;if(c){c.push=h.clone().multiplyScalar(-c.mass/s).applyQuaternion(n.rotation.clone().invert()),c5(t,n.B,h.clone().applyQuaternion(n.B.rot),l,r,u.startsWith(`fore`));let i=h.clone().multiplyScalar(c.mass/s-1).applyQuaternion(n.B.rot);c5(e,n.A,i,e.chain.grip,r,!0)}else l5(e,t,n,l,h,r,u.startsWith(`fore`));let g=u.startsWith(`fore`)?.009:u.startsWith(`calf`)?.013:0;return g&&m*.5*i.rho0/r.steelDensity>y8(g,.19)&&(t.fractures??=new Set,t.fractures.add(u+`Tip`)),{impulse:h.x,limb:u}}function d5(e,t,n,r,i,a,o,s,c){let{w:l,r:u,name:d,spoke:f,point:p}=r,m=al(d===`front`?t.bike.steer:0,rl(t.bike)),h=new X(0,Math.sin(f-l.angle),-Math.cos(f-l.angle)).applyQuaternion(m),g=(l.omega*u-i.dot(h))/(u*u/l.inertia+1/a);if(Math.abs(g)<.01)return;let _=c===void 0?Math.PI*(e.weapon===`club`?.022:.012)**3*s.yieldSigma/2.08:2*Math.PI*C2*C2*s.yieldSigma,v=Math.min(_,y8(.009,.19)/.006),y=Tx(g,-v*.012,v*.012);return l.omega-=y*u/l.inertia,l5(e,t,n,p,h.multiplyScalar(-y),o,d===`front`&&`axle`),Math.abs(g)>v*.012?f5(e):e.snag={target:t,name:d,r:u,spoke:f,index:c,load:v},{limb:d,impulse:y,snag:!0}}function f5(e){e.ownedUpgrades.delete(e.weapon),e.weapon=`fist`,e.snag=null}function p5(e,t,n,r,i){let a=n5(e,t,n),o=r5(n),s=t.chain,c=s.interval||1/60;for(let e=s.rings.length-1;e>=0;e--){let l=s.rings[e],u=a.local(l.last).addScaledVector(a.drift,-c),d=a.local(l.pos),f=d.clone().sub(u).divideScalar(c),p=s5(n.bike,u,d,2*C2,c),m=Tx((l.pos.distanceTo(s.grip)/S2-e+.5)/.9,0,1),h=s.mass*(1+m*e);if(p)return d5(t,n,a,p,f,h,r,i,e);let g=o5(o,u,d,.033);if(!g)continue;l.mass=s.mass;let _=u5(t,n,a,r,i,g,f,h,l);if(_)return _}}function m5(e,t,n,r,i,a,o=!1){let s=n5(e,t,n),c=r5(n),l=Cl(),u=(o?10:4)+a.volume*i.rho0,d={...t},f=o?t.kickSide:t.attackSide,p=o?.11:a.volume?.033:.098,m=a.volume?14:1,h=Array.from({length:m},Cx),g=Cx(),_=Cx(),v=(o?.16:.17)/20;for(let e=0;e<=20;e++){o?d.kickTimer=.32-v*e:d.attackTimer=.34-v*e;let y=eu(d,l)[f<0?`L`:`R`];a.volume?e5(d,l,g,_):g.copy(_.copy(o?y.ankle:y.hand));for(let o=m-1;o>=0;o--){let l=s.local(Cx().lerpVectors(g,_,(o+1)/m)),d=h[o];if(e){let e=l.clone().sub(d).divideScalar(v).add(s.drift),o=a.volume&&s5(n.bike,d,l,p,v);if(o)return d5(t,n,s,o,e,u,r,i);let f=o5(c,d,l,p);if(f){let a=u5(t,n,s,r,i,f,e,u);if(a)return a}}d.copy(l)}}}var h5=(...e)=>new X(...e);function g5(e,t,n,r){let i=function(e,t){let n=[e];for(;n.length<t;){let e=-1,t=0,r;for(let[i,a]of n.entries()){let n=h5(1/0,1/0,1/0),o=n.clone().negate();for(let e of a)n.min(e.pos),o.max(e.pos);let s=o.sub(n);for(let n of[`x`,`y`,`z`])s[n]>t&&(t=s[n],r=n,e=i)}if(e<0)break;let i=n[e];i.sort((e,t)=>e.pos[r]-t.pos[r]),n.push(i.splice(i.length>>1))}return n.map(e=>{let t=h5(),n=h5(),r=h5(),i=e[0].head&&h5(),a=0;for(let o of e){let e=o.r**3;a+=e,t.addScaledVector(o.pos,e),n.addScaledVector(o.vel,e),r.addScaledVector(o.arm,e),i&&i.addScaledVector(o.head,e)}for(let e of[t,n,r,i])e&&e.divideScalar(a);return{...e[0],pos:t,vel:n,arm:r,head:i,r:0,total:a}})}(e,Math.min(4,Math.floor(n/.0025))),a=i.reduce((e,t)=>e+t.total,0);for(let e of i){let i=e.total/a,o=t*i,s=n*i,c=Math.max(.05,.5*Math.cbrt(s));r(e,o,c,o*8*c**3/s)}}function _5(e,t,n,r){let i=t.road;if(i?.mapped)return{x:i.origin.x+n.x,z:i.origin.z+n.z,y:i.origin.y+n.y-r,rightX:1,rightZ:0};let a=$(e,t.startS-n.z,t.startX+n.x);return{x:a.x,z:a.z,y:a.y+n.y-(i?.at(n.z,n.x)?.height||0)-r,rightX:a.rightX,rightZ:a.rightZ}}function v5(e,t){let n=e.p.bike,r=t===`front`||t===`slider`,i=r?`front`:`rear`;if(!r&&t!==`rear`&&t!==`swingarm`)return;let a=n[i],o=rl(n),s=h5(1,0,0).applyQuaternion(al(r?n.steer:0,o)).applyQuaternion(e.tilt),c=ul(n,i).applyQuaternion(e.tilt).add(e.root),l=h5(0,-1,-o).applyQuaternion(e.tilt),u=n.ready?a.speedY-n.vy-a.arm*n.pitchRate*Math.cos(n.pitch):0;return{wheel:a,hub:c,pole:s,spin:i===t,speed:u,fork:l,omega:a.omega}}function y5(e,t){if(e.vel.y+=t.speed,!t.spin)return;let n=e.pos.clone().sub(t.hub);e.tangent=t.pole.clone().cross(n),e.vel.addScaledVector(e.tangent,-t.omega),e.head&&e.head.addScaledVector(e.tangent,-t.fork.dot(t.pole))}var b5=dn+ln*.5,x5=un-1.25,S5={head:[.00125,24e-5],torso:[.002,32e-5],frame:[.003,85e-5]};function C5(e,t,n,r,i){let a=S5[n];if(!a||r.y>=0||n===`head`&&t.profile?.helmet===`bare`)return 0;let o=e.get(t);o||e.set(t,o={});let[s,c]=a,l=o[n]??s,u=Math.min(l,.62*c*i*Math.sqrt(-19.62*r.y));return o[n]=l-u,u*1.2}function w5(e,t,n,r){let i=e.vel,a=t.vel,o=new X(a[0]-i[0],a[1]-i[1]+9.81*n,a[2]-i[2]).multiplyScalar(r);return o.lengthSq()>(2e-5*r)**2?o:null}var T5=new WeakMap;function E5(e){if(!e.members.length||e.parts.some(e=>e.pendingKick))return!1;for(let t of e.members){if(!(t.loadTime>.052)||t.command||t.activation||t.response||!t.vitalLoss&&t.trauma<1&&(!(t.loadTime>.28)||t.contact?.attached||t.contact?.seated||t.parts.some(e=>e.vel.lengthSq()>25)))return!1;for(let n of e.vehicles.keys())if(!t.riderHits.has(n))return!1}return!0}function e7(e,t,n,r,i){for(let a of e){let e=a.pos.x-t,o=a.pos.z-n,s=a.vel.x-r,c=a.vel.z-i,l=Math.min(.25,Math.max(0,-(e*s+o*c)/Math.max(1e-12,s*s+c*c))),u=16+(a.extent??a.radius??0);if((e+s*l)**2+(o+c*l)**2<=u*u)return!0}return!1}function t7(e,t,n){for(let[r,i]of e.parts.entries()){let e=r*13;n&&((i.previousPos||=new X).copy(i.pos),(i.previousQuat||=new Y).copy(i.quat),i.angularMomentum=null),i.pos.fromArray(t,e),i.quat.fromArray(t,e+3),i.vel.fromArray(t,e+7),i.omega.fromArray(t,e+10)}for(let[n,r]of e.links.entries())r.broken=!!t[e.parts.length*13+n]}function n7(e,t,n,r){e.current=()=>t.current,e.started=!0,e.backend=`peercompute-projection`,e.pairKernel=`particle`,e.particles=e.bodies.reduce((e,t)=>e+t.particles.length,0),e.close=()=>{e.closed=!0,t.close()},e.hasPendingRead=()=>!!e.job;let i=[],a=e.inputs=n3(e.members,!0);e.needsWorkerSync=()=>e.job&&(i.length>=2||e.parts.some(e=>e.pendingKick)),e.advance=o=>{if(e.closed||(i.push(o),a.push(o),e.job))return;o=i.shift();let s=1;for(;s<3&&i[0]===o;)i.shift(),s++;for(let e=0;e<s;e++)a.pop();let c=function(e){let t=new Float64Array(13*e.parts.length+e.links.length);for(let[n,r]of e.parts.entries()){let e=n*13;r.pos.toArray(t,e),r.quat.toArray(t,e+3),r.vel.toArray(t,e+7),r.omega.toArray(t,e+10)}for(let[n,r]of e.links.entries())t[e.parts.length*13+n]=Number(!!r.broken);return t}(e),l=t.ready?void 0:function(e,t){let{startS:n,startX:r,joints:i}=e,a=e.parts.map(({mass:t,materialKey:n,hingeMoment:r,radius:i,car:a,strand:o},s)=>({mass:t,materialKey:n,hingeMoment:r,radius:i,strand:o,car:!!a,particles:e.bodies[s].particles})),o=e.members.flatMap(e=>[...b4(e)]).map(e=>({source:e.source.index,segments:e.segments.map(e=>e.index)}));return{track:t.id,startS:n,startX:r,parts:a,joints:i,strands:o}}(e,n);e.job=t.step({data:c,dt:o,layout:l,frames:s}).then(n=>{if(e.closed||!t.current)return;let i=[...n.previous,n.data];if(i.length!==s||i.some(e=>e?.length!==c.length||!e.every(Number.isFinite)))throw Error(`Invalid impact frame`);for(let[t,r]of i.entries()){t7(e,r,!0),n.pressure&&_6(e,n.pressure[t]);for(let t of e.members)l8(t,o)}e.solved=(e.solved||0)+s*o,e.steps+=n.steps,r.peakWorkerMs=Math.max(r.peakWorkerMs||0,n.ms)}).catch(n=>{!e.closed&&t.current&&(r.islandError=String(n),e.failed=!0)}).finally(()=>{e.job=null})}}function r7(e,t,n){let r=Math.sin(e*132.59+t*74.31+n)*3893.212;return r-Math.floor(r)}function i7(e){return e.world?e.climate===`forest`?14:e.climate===`desert`?36:21:e.treeKind===`redwood`?15:26}function a7(e,t,n,r,i,a){if(e.world)return function(e,t,n,r){let i=i7(e);for(let a=Math.floor((t.x-n)/i);a<=(t.x+n)/i;a++)for(let o=Math.floor((t.z-n)/i);o<=(t.z+n)/i;o++){let s=r7(a,o,e.seed);if(s<.26)continue;let c=(a+s)*i,l=(o+r7(a,o,e.seed+29))*i;if(Math.abs(c-t.x)>n||Math.abs(l-t.z)>n)continue;let{y:u,edge:d,dx:f,dz:p}=e.world.ground(c,l);if(d<4||u<1||Math.hypot(f,p)>.58||e.climate===`alpine`&&u>1780+s*310)continue;let m=.58+.52*r7(a,o,e.seed+11);r(0,0,(e.treeKind===`redwood`?.84:.35)*m,m,s*6.28,{x:c,y:u,z:l},a+`,`+o)}}(e,a||e.world.sample(t,n),r,i);let o=e.treeKind===`redwood`,s=i7(e),c=Math.floor((t-r)/s),l=Math.floor((t+r)/s),u=Math.max(0,Math.floor((Math.abs(n)-r-13)/s)),d=Math.floor((Math.abs(n)+r-13)/s),f=o?.84:e.hasOcean?.39:.32;for(let a=u;a<=d;a++)for(let o=e.hasOcean?1:-1;o<=1;o+=2){let u=o*(a+1);for(let d=c;d<=l;d++){let c=r7(d,u,e.seed);if(c<.17)continue;let l=o*(13+s*(a+.76*r7(d,u,e.seed+3)));if(Math.abs(n-l)>r)continue;let p=(d+.08+c*.84)*s;if(Math.abs(t-p)>r)continue;let m=.68+.61*r7(d,u,e.seed+11);i(p,l,f*m,m,c*6.28,null,d+`,`+u)}}}var o7=y8(.013,.16)/.006,s7=y8(.019,.16)/.006,c7=1/240;function l7(e,t=e.bike.stopLoad){return{part:`suspension`,nx:0,ny:1,nz:0,impulse:t,angular:e.bike.stopPitch||0,applied:!0}}function u7(e,t){let n=e.bike,r=t.mass(e),{kg:i}=To(n),a=i*(r-i)/r,o=eu(e,void 0,!0),s=n.support,c=[];for(let r of[!0,!1])for(let i of[-1,1]){let l=i<0?o.L:o.R,u=r?e.attackTimer>0&&e.attackSide===i:e.kickTimer>0&&e.kickSide===i||!!l.toePitch,d=r?l.hand.clone().sub(l.shoulder):l.ankle.clone().sub(l.hip),f=r?o7:s7,p=d.length(),m=f/(p*(r?.21:.26)),h=Math.abs(d.x*Math.cos(n.steer)+d.z*Math.sin(n.steer))/p,g=r?f*Math.min(1,t.gripMu/(h||1e-9)):f;c.push({anchor:d,length:p,limit:g,k:m,damping:.48*Math.sqrt(m*a),free:u,broken:u||!!(s?.broken&1<<c.length)})}return{p:e,inertia:a,links:c,last:s?.last,offset:new X().copy(s?.offset||new X),velocity:new X().copy(s?.velocity||new X)}}function d7(e,t,n){let{p:r}=e,i=r.bike;if(t.energyJ>(e.last?.energyJ||0)){let{nx:n,ny:r,nz:i,part:a,energyJ:o,normalSpeed:s,impulse:c}=t;e.last={nx:n,ny:r,nz:i,part:a,energyJ:o,normalSpeed:s,impulse:c,applied:!0,absorbed:!0}}if(e.impacted=!0,t.part===`suspension`)return function(e,t,n){let{p:r,velocity:i}=e,a=r.bike,o=hc(a),s=eu(r),{kg:c,mass:l}=To(a),u=new X;for(let e of[`pelvis`,`torso`,`neck`,`head`])u.addScaledVector(s[e],l[e]);for(let e of[s.L,s.R])for(let[t,n,r]of[[`arm`,`shoulder`,`elbow`],[`fore`,`elbow`,`hand`],[`leg`,`hip`,`knee`],[`calf`,`knee`,`ankle`]])u.addScaledVector(e[n],l[t]/2).addScaledVector(e[r],l[t]/2);u.divideScalar(c),u.y-=o.height;let d=n.mass(r)-c-a.front.mass-a.rear.mass,{barePitch:f}=Cy(a,o),p=t.impulse/d,m=t.angular/f,h=new Y().setFromEuler(new W(a.pitch,0,r.rollRad,`YXZ`)).invert(),g=new X(m,0,0).applyQuaternion(h),_=new X(0,p,0).applyQuaternion(h).add(g.cross(u));i.sub(_)}(e,t,n);let{kg:a}=To(i),o=t.body?-t.impulse/a:t.impulse/(n.mass(r)-a),s=new Y().setFromEuler(new W(i.ready?i.pitch:r.pitchRad,-i.heading,r.rollRad,`YXZ`)).invert(),c=new X(t.nx,t.ny||0,t.nz).applyQuaternion(s);e.velocity.addScaledVector(c,-o)}function f7(e,t,n,r){let{offset:i,velocity:a,inertia:o,links:s}=e,c=new X;for(let e=0;e<n;e++){for(let e of s){if(e.broken)continue;c.subVectors(i,e.anchor);let n=c.length();if(!n)continue;c.multiplyScalar(1/n);let r=-e.k*(n-e.length)-e.damping*a.dot(c);a.addScaledVector(c,r*t/o),Math.abs(r)>e.limit&&(e.broken=!0)}if(a.y-=9.81*t,i.addScaledVector(a,t),i.y<0&&hm(i)){let e=Math.hypot(a.x,a.z),t=a.y<-r.threshold?-a.y*r.restitution:0,n=Math.min(1,r.friction*Math.max(0,t-a.y)/(e||1));a.x*=1-n,a.z*=1-n,i.y=0,a.y=Math.max(t,a.y)}}}function p7(e,t,n){let{p:r,offset:i,velocity:a,links:o}=e,s=r.bike,c=0;for(let[e,t]of o.entries())t.broken&&!t.free&&(c|=1<<e);e.independent=!o.some(e=>!e.broken)&&!gm(i),e.expand=!hm(i);let l=function(e,t){let n=e.bike.support?.offset||new X,r=t.clone().sub(n),i=r.lengthSq();if(i<1e-12)return!1;let a=eu(e),{frame:o,nose:s}=T0(e.bike),c=new X,l=new X,u=1,d;function f(e,t){for(let n of[o,s])for(let a of n){l.fromArray(a.localPos),l.y+=n===o?.63:.9,l.z+=n===o?.02:-.56,c.subVectors(e,l);let s=-c.dot(r);if(s<=0)continue;let f=c.lengthSq()-(t+a.radius+.004)**2;if(a.saddle)continue;let p=s**2-i*f;if(p<=0)continue;let m=Math.max(0,f)/(s+Math.sqrt(p));m>=u||(u=m,d=c.clone().addScaledVector(r,m).normalize())}}for(let e of[-.09,.09])f(new X(e,0,0).add(a.pelvis),.099);for(let e of C0(a))f(new X(...e.localPos).add(a.torso),e.radius);return u!==1&&(t.copy(n).addScaledVector(r,u),d)}(r,i);if(l&&o[0].broken&&o[1].broken&&(e.expand=!0),l&&!e.independent&&!e.expand){let e=-a.dot(l),t=e>n.tank.threshold?n.tank.restitution:0;e>0&&a.addScaledVector(l,(1+t)*e)}e.independent&&e.impacted?e.outgoing={offset:i,velocity:a,broken:c,backend:t,last:e.last}:s.support=i.lengthSq()<.012**2&&a.lengthSq()<.08**2&&!e.impacted?null:{offset:i,velocity:a,broken:c,backend:t,last:e.last}}function m7(e,t){let n=new Map,r=[],i=new Map,a,o,s;function c(t){return n.has(t)||n.set(t,u7(t,e)),n.get(t)}function l(e){if(e&&o!==e){a?.dispose(),o=e,s=null;try{a=_m(e,t)}catch(e){u(e)}}}function u(e){s||(s=String(e),console.warn(`[road] Reduced rider supports`,e),a?.dispose(),a=null)}async function d(e,t,n,r){if(l(r),!a||o!==r)return!1;try{return await a.solve(e,t,n),o===r}catch(e){return o===r&&u(e),!1}}return{contact:function(t,n,i,a,o){let s=c(t),l=a&&c(a);(s.sources||=new Set).add(a||n.car||n.source||n.part||`stop`),d7(s,n,e),l&&((l.sources||=new Set).add(t),d7(l,o,e)),r.push(()=>{s.outgoing&&(n.applied||l&&!l.independent)&&!t.crash&&(t.bike.support=s.outgoing),l?.outgoing&&(o.applied||!s.independent)&&!a.crash&&(a.bike.support=l.outgoing),!s.independent&&!t.crash&&C8(t,n,e),l&&!l.independent&&!a.crash&&C8(a,o,e),i(!s.independent,!l||!l.independent)})},predict:function(t,n,r){if(!r||s)return;let i=[];for(let n of t)n.bike.support&&!n.crash&&!n.finished&&i.push(u7(n,e));if(!i.length)return;let a=Math.ceil(n/c7);return d(i,n/a,a,r).then(e=>e?new Map(i.map(e=>[e.p,e])):null)},prepare:l,finish:function(t,a,l,u,f){let p=[];for(let e of t){if(!e.bike.support||e.crash||e.finished||n.has(e))continue;let t=f?.get(e);t?p.push(t):c(e)}let m=[],h=r.splice(0),g=Math.ceil(a/c7),_=a/g;for(let e of n.values()){let{p:t,sources:n}=e,r=i.get(t),a=t.bike.support;if(!a||!r||!n||[...n].some(e=>!r.has(e))){m.push(e);continue}let o=f?.get(t);o?(e.velocity.sub(a.velocity).add(o.velocity),e.offset.copy(o.offset),e.links=o.links,p.push(e)):m.push(e)}i.clear();for(let e of n.values())e.sources&&i.set(e.p,e.sources);n.clear();function v(t){for(let n of m)t||f7(n,_,g,e.seat),p7(n,t?`ulg-joints`:`reduced`,e);for(let t of p)p7(t,`ulg-joints`,e);for(let e of h)e();for(let{p:e,independent:t,expand:n,last:r}of[...m,...p]){if(e.crash||!t&&!n)continue;let i=r||{nx:0,nz:0,impulse:0,normalSpeed:0,energyJ:0};u(e,i.part||`support`,i.nx,{...i,mounted:!t})}}return!m.length||!l||s?v(!1):d(m,_,g,l).then(e=>{l===o&&v(e)})},close:function(){n.clear(),i.clear(),r.length=0,a?.dispose(),a=o=s=null},get error(){return s}}}var h7=1.22;function g7(e,t,n){let r=e.bike,i=n.key,a=r.pegs??={},o=a[i]??={angle:0,speed:0},s=t.density(`Al`)*Math.PI*.014**2*n.span,c=e.kickTimer>0&&e.kickSide===n.side?0:To(e.bike).mass.calf/3;return{state:o,moment:(c+s/3)*n.span**2,weight:(c+s/2)*9.81*n.span,spring:t.youngPa*.0024**4/(1.088*6)}}function _7(e,t,n,r,i,a=1/60){if(e.bike.pegs)for(let t of[-1,1]){let{state:r,moment:i,spring:o,weight:s}=g7(e,n,vl(e.bike,t)),c=.55*Math.sqrt(o*i),l=-o*r.angle-s*Math.cos(e.rollRad+t*r.angle);r.speed=(i*r.speed+a*l)/(i+a*(c+a*o)),r.angle+=a*r.speed,(r.angle<=0||r.angle>=h7)&&(r.angle=Math.max(0,Math.min(h7,r.angle)),r.speed=0)}let o=function(e,t){let n=e.bike,r=t?.world,i=t&&n.ready,a=i?ya(t,e):null,o=i?(r?a.yaw:0)+n.heading:0,s=Math.cos(o),c=Math.sin(o),l=i?n.pitch:e.pitchRad,u=Math.cos(l),d=Math.sin(l),f=Math.cos(e.rollRad),p=Math.sin(e.rollRad),m=(i?n.heave:e.yAir)+ef(e.rollRad),h;function g(o,l,g,_,v,y){let b=l*f-g*p,x=l*p+g*f,S=x*d+_*u,C=x*u-_*d,w=m+C-v,T=0,E=1,D=0,O=e.surfaceMatKey||`C14H10Si2O4`;if(i&&r){let e=r.ground(a.x+b*s-S*c,a.z+b*c+S*s);E=1/Math.sqrt(1+e.dx*e.dx+e.dz*e.dz),w=(m+C-e.y)*E-v,T=-(e.dx*s+e.dz*c)*E,D=(e.dx*c-e.dz*s)*E,O=e.edge<=0?ti:`SiO2`}else if(i){let n=b*s-S*c,r=b*c+S*s,i=$(t,e.s+ma(a,e.lateral,-r,n),e.lateral+ha(a,e.lateral,n));E=1/Math.hypot(i.slope,i.cross,1),w=(m+C-i.y)*E-v,T=E*(i.slope*c-i.cross*s),D=E*(i.slope*s+i.cross*c),O=i.surfaceMatKey}if(w>=0||h&&w>=h.gap)return;let k=hc(n).height;h={name:o,gap:w,material:O,peg:y,across:b-v*T,rise:C-v*E,n:new X(T,E,D),arm:new X(b+k*p,C-k*f*u,S-k*f*d)}}for(let e of[-1,1]){let t=vl(n,e);g(`peg`,t.x,t.y,t.z,t.r,t);let r=al(n.steer,rl(n)),i=ll(n,new X(e*.44,nl(n),-.46),r);g(`bar`,i.x,i.y,i.z,.035),g(`exhaust`,e*.274,.414,.896,.067);let a=new X(e*.134,0,0).applyQuaternion(r).add(ul(n,`front`));g(`fork`,a.x,a.y+.12,a.z+.12*rl(n),.05)}for(let e of ed(n))for(let[t,n,r,i]of ld[e])g(e,t,n,r,i);return h}(e,t);if(!o)return;let{arm:s,n:c,material:l,gap:u}=o,d=e.bike,f=hc(d),p=n.mass(e),m=f.height,h=Math.cos(d.heading),g=Math.sin(d.heading),_=function(e,t,n){let r=e.bike,i=hc(r),a=n.mass(e),{across:o,rise:s,n:c}=t,l=o*c.y-s*c.x,u=Math.sin(e.rollRad),d=Math.cos(e.rollRad),f=eu(e),p=i.height+(f.torso.y-i.height)*f.build.kg/a,m=f.torso.x*f.build.kg/a,h=Math.cos(r.heading),g=Math.sin(r.heading),_=((r.front.fy||0)+(r.rear.fy||0))*h-((r.front.fx||0)+(r.rear.fx||0))*g,v=Math.max(0,r.front.load+r.rear.load),y=p*u-m*d,b=p*d+m*u,x=v?y+_*b/v:0,S=l+y*c.y-b*c.x,C=c.y*x-S,w=x*l<0&&v?x*S>=0?v/c.y:v*x/C:0;return{hardpoint:w,tyres:Math.max(0,v-w*c.y),normal:v}}(e,o,n),v=Cy(d,f),y=new X(1/v.pitch,1/v.yaw,1/(v.roll+p*m*m)),b=new X(e.lateralVel*h-e.speedMs*g,d.vy,-e.speedMs*h-e.lateralVel*g);b.add(il(d,d.pitch,0).cross(s));let x=o.peg,S=x&&g7(e,n,x),C=x&&x.angle+e.rollRad*x.side,w=x&&new X(-x.side*Math.sin(C),Math.cos(C)*Math.cos(d.pitch),Math.cos(C)*Math.sin(d.pitch)).multiplyScalar(x.span),T=w?.dot(c)||0,E=S&&(T>0?x.angle<h7:x.angle>0);E&&b.addScaledVector(w,S.state.speed);let D=-b.dot(c),O=s.clone().cross(c),k=1/p+O.dot(O.clone().multiply(y))+(E?T**2/S.moment:0),A=-u/k,j=n.surfaces.get(l)||n.steel,M=_.hardpoint*a,N=Math.max(0,D)*(1+j.restitution)/k+M,P=b.addScaledVector(c,D),F=P.clone().normalize(),I=s.clone().cross(F),L=P.length()/(1/p+I.dot(I.clone().multiply(y))+(E?w.dot(F)**2/S.moment:0)),R=c.clone().multiplyScalar(N).addScaledVector(F,-Math.min(L,j.friction*N)),z=s.clone().cross(R).multiply(y);R.y-=M*c.y;let B=R.length(),V=h*R.x-g*R.z,ee=g*R.x+h*R.z,H={part:o.name,nx:V/(B||1),ny:R.y/(B||1),nz:ee/(B||1),impulse:B,clearance:-u/c.y,energyJ:.5*(1-j.restitution**2)*Math.max(0,D)**2/k,normalSpeed:Math.max(0,D)};if(d.scrape={part:o.name,impulse:B,slip:P.length(),..._},!_.tyres&&_.hardpoint){i(e,o.name,Math.sign(V),{...H,applied:!0,mounted:!0});return}function U(n){if(!(e.crash||e.finished)){if(!n)i(e,o.name,Math.sign(V),{...H,applied:!0});else{if(d.heave+=A*c.y/p,E&&(S.state.angle=Math.min(h7,Math.max(0,x.angle+A*T/S.moment)),S.state.speed+=w.dot(R)/S.moment),t?.world){let n=ya(t,e),r=(c.x*h-c.z*g)*A/p,i=(c.x*g+c.z*h)*A/p,a=t.world.locate(n.x+r*n.rightX-i*n.rightZ,n.z+r*n.rightZ+i*n.rightX);d.worldX=a.x,d.worldZ=a.z,d.lastS=e.s=a.s,d.lastLateral=e.lateral=a.lateral}d.pitch+=A*O.x*y.x,e.rollRad+=A*O.z*y.z,e.lateralVel+=V/p,e.speedMs-=ee/p,d.vy+=R.y/p,d.pitchRate+=z.x,d.yawRate-=z.y,d.rollRate+=z.z,_.normal&&(d.front.load*=_.tyres/_.normal,d.rear.load*=_.tyres/_.normal)}}}B?r.contact(e,H,U):U(!0)}function v7(e){return!(e.crash||e.wipeoutTimer||e.finished||e.busted||e.wrecked||e.dead)}function y7(e,t,n,r,i,a,o,s,c){let l=e||m7(t);l.contact(i,a,o,s,c),e||l.finish(s?[i,s]:[i],r,null,n)}function b7(e,t,n,r,i,a,o,s,c,l,u){let{one:d,n:f,speed:p,t:m}=n,h=oy(t,d,f),g=d.body?0:1/(t.mass-To(t.p.bike).kg)-1/t.mass,_={...o.impact(t.p,i,p,a,h.rot+g),...h,...u};return y7(c,o,s,l,t.p,_,function(n){v7(t.p)&&(n?sy(t,_,m,e):s(t.p,r,_.nx,_))}),_}function x7(e,t,n,r,i,a=1/60,o=null){if(!v7(e))return;let s=Math.abs(e.lateral)>=(t.world?t.world.halfWidthAt(e.s,e.lateral)+1:10);if(!s&&!t.stems?.size&&!(o&&t.props?.length))return;let c=s?ya(t,e):null,l,u;function d(r,i,o,s,d,f,p,m){c??=ya(t,e);let h=f||$(t,r,i),g=1.8+s*(m?.extent??m?.radius??1.25)+a*(Math.hypot(e.lateralVel,e.speedMs)+(m?.maxSpeed||0));if((c.x-h.x)**2+(c.z-h.z)**2>g*g)return;l??=ey(c,e,n);let _=m?.cloud??(m?.fixture?io(m):xn(t.treeKind)),v=Sn(l,h,_,s,d,a);v&&(!u||v.t<u.patch.t)&&(u={patch:v,site:m??{s:r,x:i,id:p,origin:h,radius:o,scale:s,angle:d}})}if(s&&a7(t,e.s,e.lateral,6,(e,n,r,i,a,o,s)=>{t.stems?.get(s)?.cloud||d(e,n,r,i,a,o,s)},c),o)for(let n of t.props??[]){if(n.broken||Math.abs(n.s-e.s)>5+a*Math.abs(e.speedMs)||Math.abs(n.lateral-e.lateral)>2.9+a*Math.abs(e.lateralVel)||t.stems?.get(`P`+n.id)?.cloud)continue;let r=no(t,n);d(r.s,r.x,r.radius,1,r.angle,r.origin,r.id,r)}if(t.stems?.size)for(let e of t.stems.values())e.cloud&&d(e.s,e.x,e.radius,e.scale,e.angle,e.origin,e.id,e);if(!u)return;let{patch:f,site:p}=u,m=p.prop?.matKey??`C10H14O5`,h=p.fixture??`tree`;f.striker=e.id;let g=()=>b7(t,l,f,h,m,p.fixture?Ea(h).volume:function(e,t){return tr(e),er.get(e).unitMass*t**3}(t.treeKind,p.scale)/n.density(m),n,r,i,a);if(!o)return g();let{one:_,n:v,speed:y,t:b}=f,x=oy(l,_,v),S=1/(1/(_.body?l.mass:l.mass-To(e.bike).kg)+x.rot);o.contact(p,f,S,(o,s)=>{if(!v7(e))return;if(!o)return g();let c=o.length();if(!(c>1e-5))return;if(_.body&&!p.fixture&&t.treeKind===`cactus`){let t=l.tilt.clone().invert(),n=v.clone().negate().applyQuaternion(t),r=_.pos.clone().sub(l.root).applyQuaternion(t).addScaledVector(n,_.r);rc(e,l.pose,_.part,r,n,_.r,c,s,a)}let u={...oy(l,_,o.divideScalar(c)),impulse:c,energyJ:s,normalSpeed:y,source:(p.fixture?`fixture:`:`plant:`)+p.id};y7(i,n,r,a,e,u,n=>{v7(e)&&(n?sy(l,u,b,t):r(e,h,u.nx,u))})})}function S7(e,t,n,r,i,a,o){let s=wv(n,t),c=ey(wv(n,e),e,r),l=ay(c,s,t,o);if(!l)return;let u=Ea(t.kind).volume,d=b7(n,c,l,t.kind,t.matKey,u,r,i,a,o);return t.broken=d.fractures&&t.kind!==`barrier`,d}function C7(e,t,n,r,i,a=1/60,o){if(!v7(e)||!v7(t))return!1;let s=3.4+Math.hypot(e.speedMs-t.speedMs,e.lateralVel-t.lateralVel)*a;if(Math.abs(e.s-t.s)>s*2||Math.abs(e.lateral-t.lateral)>s)return!1;let c=wv(i,e),l=wv(i,t);if((c.x-l.x)**2+(c.z-l.z)**2>s*s)return!1;let u=ey(c,e,n),d=ey(l,t,n),f=[],p=ty(u,d,a,f);if(!p)return iy(u,d,f,i),!1;let{one:m,two:h,n:g,speed:_,t:v}=p,y=oy(u,m,g),b=oy(d,h,g.clone().negate()),x=n.impact(e,`Fe`,_,d.mass/n.steelDensity,y.rot+b.rot),S={...x,...y,rider:t,share:d.mass/(u.mass+d.mass)},C={...x,...b,rider:e,share:u.mass/(u.mass+d.mass)};return y7(o,n,r,a,e,S,function(n,a){v7(e)&&v7(t)&&((n||a)&&(sy(u,S,v,i),sy(d,C,v,i),iy(u,d,f,i,p,x.impulse),S.applied=C.applied=!0),n||r(e,`bike`,S.nx,S),a||r(t,`bike`,C.nx,C))},t,C),_>.5}function w7(e,t,n,r,i,a,o=1/60,s){var c,l;if(!v7(e)||Math.abs(e.lateral-t.lateral)>2.8+o*Math.abs(e.lateralVel)||Math.abs(e.s-t.s)>5+o*Math.abs(e.speedMs-t.speedMs))return!1;let u=wv(a,t),d=ey(wv(a,e),e,n),f=i&&a?.world?.frame(t.s),p=i?{...t,speedMs:f?i.vel.x*f.fwdX+i.vel.z*f.fwdZ:-i.vel.z,lateralVel:f?i.vel.x*f.rightX+i.vel.z*f.rightZ:i.vel.x}:t,m=(c=ns(t),l=t.kind===`van`,[[0,.6,0,.94,.31,c],[0,l?1.39:1.13,l?.18:.05,.84,l?.5:.24,l?c-.27:1.24]]),h=e.speedMs-p.speedMs,g=t.s-e.s+o*h,_=e.lateral-t.lateral-o*(e.lateralVel-p.lateralVel),v=ay(d,u,p,Math.abs(g)<m[0][5]&&Math.abs(_)<m[0][3]&&g*h>0?o+Math.min(.35,4/Math.abs(h)):o,m);if(!v)return!1;let{one:y,n:b,speed:x,t:S}=v,C=oy(d,y,b),w={...n.impact(e,`Fe`,x,rs(t),C.rot),...C,car:t,interval:o},T=function(e,t){return Ev(e,t.clone().negate())}(u,b),E;return y7(s,n,r,o,e,w,function(o){if(!v7(e))return;if(E=o,!o){r(e,`traffic`,Math.sign(e.lateral-t.lateral||1),w);return}sy(d,w,S,a);let{nx:s,ny:c,nz:l}=T;if(i){let e=y.pos.clone().addScaledVector(b,-y.r);e.x-=u.x,e.y-=u.y+.72,e.z-=u.z,fy({a:i,c:f?.rightX??1,s:f?.rightZ??0},{ax:e.x,ay:e.y,az:e.z},s*w.impulse,c*w.impulse,l*w.impulse)}else{let e=w.impulse/(n.steelDensity*rs(t));t.speedMs-=l*e,t.lateralVel=(t.lateralVel||0)+s*e,t.lateral-=S*s*e,t.s+=S*l*e/Math.max(.5,1-t.lateral*(u.curvature||0))}}),!E&&w}function T7(e,t,n,r,i=0){let a=(e.lateralVel||0)-(e.laneVelocity||0);if(e.lateral+=i,e.lateralVel=e.laneVelocity=r?i/r:0,!a)return;let o=$(t,e.s,e.lateral),s=9.81*n.tireGrip(e,o,293,0,0,!0),c=Math.min(r,Math.abs(a)/s);e.lateral+=c*(a-.5*Math.sign(a)*s*c),e.lateralVel+=Math.sign(a)*Math.max(0,Math.abs(a)-s*r)}function E7(e,t,n){if(!e.world||e.lengthM<=1e4)return!0;let r=t.bike?ya(e,t):e.world.sample(t.s,t.lateral??0),i=e.world.frame(n);return(r.x-i.x)**2+(r.z-i.z)**2>175**2}function e9(e,t,n,r,i){let a=i.lengthM,o=Math.max(r.s,...n.filter(e=>v7(e)).map(e=>e.s)),s=(i.lengthM>1e4?Math.min(r.s+840,o):o)+260+(e.oncoming?80:0);for(let o of[1,-1]){let c=o>0?Math.min(a-40,s):r.s-260;if(!(Math.abs(c-r.s)<220))for(;c>30&&c<a-35;c+=o*18){if(n.some(e=>Math.abs(e.s-c)<45)||!E7(i,r,c))continue;let a=la(i,c,e.oncoming);if(t.some(t=>t!==e&&Math.abs(t.s-c)<18&&Math.abs(t.lateral-a)<2.5))continue;let o=e.oncoming?-1:1,s=i.world?o*Math.min(Math.abs(e.cruise),i.world.advisory(c,o)):e.cruise;Object.assign(e,{s:c,lateral:a,lateralVel:0,laneVelocity:0,speedMs:s});return}}e.wreckTimer=.5}function t9(e,t,n){let r=[],i=1/0,a=-1/0,o=1/0,s=-1/0;for(let n of e)for(let{localPos:e,radius:c}of t[n.index].particles){let t=new X().fromArray(e).applyQuaternion(n.quat).add(n.pos);r.push({p:t,radius:c}),i=Math.min(i,t.x-c),a=Math.max(a,t.x+c),o=Math.min(o,t.z-c),s=Math.max(s,t.z+c)}let c=[];for(let e=Math.floor(i/4)-1;e<=Math.floor(a/4)+1;e++)for(let t=Math.floor(o/4)-1;t<=Math.floor(s/4)+1;t++){let r=n(e*4+2,t*4+2,2),i=new Y().fromArray(r.quaternion).invert();c.push({center:new X().fromArray(r.position),inv:i,r:r.renderScale,rise:new X(0,1,0).applyQuaternion(i)})}let l=new X,u=0,d;do{d=u;for(let{center:e,inv:t,r:n,rise:i}of c)for(let{p:a,radius:o}of r){l.copy(a).sub(e).applyQuaternion(t);let r=e=>{let t=Math.max(0,Math.abs(l.x+e*i.x)-n),r=Math.max(0,Math.abs(l.y+e*i.y)-n),a=Math.max(0,Math.abs(l.z+e*i.z)-n);return t*t+r*r+a*a<o*o};if(!r(u))continue;let s=u,c=(n+o-l.y)/i.y;for(;c-s>5e-4;){let e=(c+s)/2;r(e)?s=e:c=e}u=c+1e-4}}while(u>d);for(let n of e)n.pos.y+=u,t[n.index].position[1]=n.pos.y}function n9(e,t){let{world:n}=e,r=new X(0,1,0),i=e=>n.locate(t.x+e.x,t.z+e.z),a=e=>new X(e.x-t.x,e.y-t.y,e.z-t.z);function o(e,r=0){let i=n.ground(t.x+r,t.z+e);return{height:i.y-t.y,pitch:Math.atan(-i.dz),dx:i.dx,dz:i.dz,edge:i.edge}}function s(e,t,n){let i=o(t,e),a=new X(-i.dx,1,-i.dz).normalize(),s=new Y().setFromUnitVectors(r,a),c=n/a.y;return{position:new X(e,i.height,t).addScaledVector(a,-c).toArray(),quaternion:s.toArray(),shapeId:0,renderScale:c,materialKey:i.edge<=0?ti:`SiO2`,mass:0,isStatic:!0,particles:[{mass:1,radius:c,localPos:[0,0,0]}]}}return{mapped:!0,locate:i,local:a,at:o,origin:t,place:function(e,t){for(let r of e.parts){let i=r.car?n.sample(r.car.s,r.car.lateral):t,o=new Y().setFromEuler(new W(e.absolute&&!r.car?0:i.pitch,-i.yaw,0,`YXZ`));r.car&&r.pos.copy(r.origin).applyQuaternion(r.quat),r.pos.applyQuaternion(o).add(a(i)),r.quat.premultiply(o),r.vel.applyQuaternion(o),r.omega.applyQuaternion(o),r.lastVel?.copy(r.vel),Object.assign(e.bodies[r.index],{position:r.pos.toArray(),velocity:r.vel.toArray(),quaternion:r.quat.toArray(),angularVelocity:r.omega.toArray()}),r.car&&t9([r],e.bodies,s)}t&&t9(e.parts.filter(e=>!e.car),e.bodies,s)},collect:function(e){let t=new Map;for(let{left:n,right:r,top:i,bottom:a}of e)for(let e=Math.floor(n/4);e<=Math.floor(r/4);e++)for(let n=Math.floor(i/4);n<=Math.floor(a/4);n++){let r=e+`,`+n;t.has(r)||t.set(r,s(e*4+2,n*4+2,2))}return[...t.values()]}}}var r9=()=>new X;function i9(e,t){let n=r9(),r=r9();_v(e,n,r);let i=e.name===`front`||e.name===`rear`;return(e.particles||e.spec.particles).map(a=>{let o=r9().fromArray(a.localPos).applyQuaternion(e.quat),s=i?n:r9().crossVectors(r,o).add(n);return{arm:o,vel:s,r:a.radius,pos:o.clone().add(e.pos).addScaledVector(s,t)}})}function a9(e,t,n,r,i,a,o){if(!r||r.lengthSq()<1e-12)return;let s=r.clone().normalize(),c=n.arm.clone().addScaledVector(s,-n.r);if((t.pendingKick??=r9()).add(r),(t.pendingSpin??=r9()).add(r9().crossVectors(c,r)),!e||!(i>0))return;if(a&&t.materialKey===`Ca10P6O26H2`){let a=t.quat.clone().invert(),l=c.clone().applyQuaternion(a).add(t.origin),u=s.clone().negate().applyQuaternion(a);rc(e,e.pose,t.name,l,u,n.r,r.length(),i,o)}let l=e.externalLoads??=new Map,u=l.get(t);u||l.set(t,u={energy:0,peak:0,normal:r9(),where:r9()}),u.energy+=i,i>u.peak&&(u.peak=i,u.normal.copy(s),u.where.addVectors(c,t.pos))}function o9(e,t,n,r){if(!e.road||e.hasPendingRead?.())return!1;e.nearStructure=!1;let i=function(e,t){let n=e.road,r=e.vegetation??={covered:new Set,trees:new Map};function i(t){if(r.trees.has(t.id))return;let{origin:i,s:a,x:o,angle:s}=t,c=n.mapped?{origin:n.local(i),angle:s}:{origin:new X(o-e.startX,n.at(e.startS-a,o-e.startX).height,e.startS-a),angle:s+i.yaw};r.trees.set(t.id,{site:t,local:c})}for(let e of t.stems.values())e.cloud&&i(e);for(let a of e.parts){let o=Math.round(a.pos.x/12),s=Math.round(a.pos.z/12),c=o+`,`+s;if(r.covered.has(c))continue;r.covered.add(c);let l=n.mapped?{x:n.origin.x+o*12,z:n.origin.z+s*12}:null;for(let n of t.props??[])n.broken||r.trees.has(`P`+n.id)||Math.abs(n.s-e.startS+s*12)>16||Math.abs(n.lateral-e.startX-o*12)>16||i(no(t,n));t.treeKind&&a7(t,e.startS-s*12,e.startX+o*12,16,(e,n,a,o,s,c,l)=>{r.trees.has(l)||i({s:e,x:n,radius:a,scale:o,angle:s,origin:c||$(t,e,n),id:l})},l)}return r.trees}(e,t),a=!1;for(let o of e.parts){if(o.strand||o.car&&!o.spec||!o.mass)continue;let s,c;for(let{site:n,local:a}of i.values()){let i=t.stems.get(n.id),l=(o.car?3.5:1.5)+(i?.extent??(n.fixture?n.radius:1.25))*n.scale+r*(o.vel.length()+(i?.maxSpeed||0)),u=Math.max(Math.abs(o.pos.x-a.origin.x),Math.abs(o.pos.z-a.origin.z));if(u>l+r*(o.vel.length()+(i?.maxSpeed||0))||(e.nearStructure=!0,u>l))continue;c??={samples:i9(o,r)};let d=i?.cloud??(n.fixture?io(n):xn(t.treeKind)),f=Sn(c,a.origin,d,n.scale,a.angle,r);f&&(!s||f.t<s.t)&&(s={...f,local:a,site:n})}if(!s)continue;let{one:l,n:u,site:d}=s,{x:f,y:p,z:m}=l.arm,h=bv({ax:f,ay:p,az:m,inverse:yv(o)},u.x,u.y,u.z).rot,g=1/(1/o.mass+h),_=e.members.find(e=>e.parts.includes(o)),v=t.stems.get(d.id);if(_?.atRest&&s.speed<2&&v&&v.kineticJ<v.weight*.004){let e=_.parts.reduce((e,t)=>e+(t.car?0:t.mass),0);if(.5*g*s.speed**2<e*9.81*.004)continue}s.striker=_?.rider?.id,n.contact(d,s,g,(e,n)=>a9(_,o,l,e,n,!d.fixture&&t.treeKind===`cactus`,r)),a=!0}return a}var s9=8192,c9=new X,l9=new X,u9=new X,d9=new X;function f9(e){let t=[],n=[],r=[],i=[],a=[];function o(e,r){e.index=t.length,t.push(e),n.push({...r,position:e.pos.toArray(),quaternion:e.quat.toArray(),velocity:e.vel.toArray(),angularVelocity:e.omega.toArray()})}for(let t of e.riders){let e=t.crash;if(!e.parked){a.push(e),e.parts.forEach((t,n)=>o(t,e.bodies[n]));for(let t of e.links)t.index=r.length,r.push(t),i.push({...t.spec,bodyA:t.a.index,bodyB:t.b.index,broken:!!t.broken})}}for(let t of e.loose)o(t,t.spec);for(let t of e.vehicles.values())o(t,t.spec);return{parts:t,bodies:n,links:r,joints:i,members:a,steps:0,backend:`cpu`,error:null,startS:e.startS,startX:e.startX,road:e.road,vehicles:e.vehicles}}function p9(e){e.scene?.close?.(),e.scene=null,e.asleep=!1;for(let t of e.riders)t.crash.still=0,t.crash.parked=!1,t.crash.atRest=!1,t.crash.settled=!1}function m9(e){if(e.extentReady)return e.extent;let t=e.radius||0;for(let n of e.particles||e.spec.particles)t=Math.max(t,Math.hypot(...n.localPos)+n.radius);return e.extentReady=!0,e.extent=t}function h9(e,t){for(let n of e){let e=m9(n)+.18;for(let r of t){let t=e+m9(r)+r.vel.length()*.15;if(n.pos.distanceToSquared(r.pos)<t*t)return!0}}return!1}function g9(e,t){if(!e.scene?.steps||e.scene.hasPendingRead?.()||e.scene.inputs?.queued)return;let n=e.scene,r=n.parts;for(let i of n.members){g4(i,r,t)&&(e.scene=null,r=r.concat(i.strand.segments.map(e=>e.b)));let n=i.parts.length;y4(i,r,t)&&(e.scene=null,r=r.concat(i.parts.slice(n)))}if(n.backend===`ulg-toychest`&&n.members.some(e=>e.mpm&&e.separations.size)&&n.parts.every(e=>e.car||e.vel.lengthSq()<(.063*60)**2)&&!gx(n,1/60)){for(let t of n.members)if(t.mpm&&t.separations.size)for(let n of t.separations){let r=t.poses[n];if(r.compressed||!r.span||t.links.some(e=>!e.broken&&(e.a===r||e.b===r)))continue;let i=y0(r,t.mpm.regions[n]);i&&(t.bodies[t.parts.indexOf(r)].particles=r.particles=i,r.compressed=!0,r.extentReady=!1,r.extent=0,e.scene=null)}}if(e.scene||n.close?.(),e.riders.size<2)return;let i=[...e.loose,...e.vehicles.values()],a=new Set,o;for(let t of e.riders){let e=t.crash;e.still>.55&&!e.command&&!e.response&&!e.parts.some(e=>e.pendingKick)?a.add(e):i.push(...e.parts)}do{o=!1;for(let e of a)h9(e.parts,i)&&(a.delete(e),i.push(...e.parts),o=!0)}while(o);if(a.size!==e.riders.size)for(let t of e.riders){let n=t.crash,r=a.has(n);r!==!!n.parked&&(e.scene?.close?.(),e.scene=null,n.parked=r,r||(n.still=0,n.atRest=!1))}}var _9=e=>e?3:-3;function v9(e,t,n,r=!1){let i,a=hc(n),o=h0(t,n.model),s=fi(t,[ni,ti,`SiO2`,`H2O`,ri,`Fe`,`Al`,ii],li(t,a.tread,a.block),ui(t,a.gravel)),c=[0,1].flatMap(e=>[{position:[_9(e),.34,0],particles:p0(e?o.rear:o.front),mass:(e?o.rear:o.front).rotorMass,materialKey:ni,shapeId:10,renderScale:.34,angularDrag:0,linearDrag:0},{position:[_9(e),-2,0],particles:[{radius:2,mass:1,localPos:[0,0,0]}],isStatic:!0,mass:0,materialKey:ti,shapeId:0,renderScale:2}]);if(r)for(let e=0;e<2;e++)c.push({position:[_9(e),18,0],materialKey:ri,particles:[{radius:.15,mass:1,localPos:[0,0,0]}],mass:1,shapeId:2,renderScale:.15,angularDrag:0,linearDrag:0});let{bodiesData:l}=xp({materialTable:s,rigidBodySpecs:c}),u=dm(e,{label:`road-spindles`,materialTable:s,rigidBodySpecs:c,boxMin:[-7,-5,-6],boxMax:[7,32,6],gravity:[0,-9.81,0],thermalGain:0,waterBathThermal:!1,fractureGain:0,sphereRadius:0,dragLinear:0,maxSpeed:160,contactSolver:`ppf`,ppfIterations:4,ppfBarrierGap:.004});for(let e of[0,64]){let t=e?o.rear:o.front;l[e+3]=t.mass,l[e+16]=t.inertia,l[e+17]=l[e+18]=wy(a,n)}let d=l.byteLength,f=e.createBuffer({label:`road-wheel-poses`,size:d,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),p,m,h=new X(0,1,0),g=new X,_=new Y,v=new W,y=new X;return{attach:function(e){[e.bike.front,e.bike.rear].forEach((e,t)=>{let n=t?o.rear:o.front;e.rotorMass=n.rotorMass,e.mass=n.mass,e.inertia=n.inertia})},advance:async function(o,c,p,b,x){if(!r&&x?.some(Boolean)){let r=function(e){let t=e?.find(Boolean);if(!t)return;let n=T5.get(t.pt);if(n&&!e.some(e=>e&&T5.get(e.pt)?.group!==n.group))return n}(x);if(r){let e=await r.solve(r.group,c,p,b,x);if(e)return m&&await m,e}return(i||=v9(e,t,n,!0)).advance(o,c,p,b,x)}let S=c.bike,C=[S.front,S.rear],w=!!(S.front.coupledInertia&&S.rear.coupledInertia),T=r?Math.min(16,Math.max(4,Math.ceil(Math.hypot(c.speedMs,c.lateralVel)*p/.045))):w?Math.ceil(p/.012):Math.max(1,Math.round(p*180)),E=r?0:(S.front.springForce+S.rear.springForce)/(S.front.mass+S.rear.mass);u.setRuntimeParams({gravity:[0,-(9.81+E),0]});let D=C.map((e,t)=>{let n=t*2*32,i=b[t],o=S.heading+(e.toe||0),u=Math.cos(o),d=Math.sin(o);g.set(i.grade*d-i.cross*u,1,i.grade*u+i.cross*d).normalize(),_.setFromUnitVectors(h,g),y.set(0,-2,0).applyQuaternion(_),y.x+=_9(t),y.toArray(l,n+32),_.toArray(l,n+32+4),l[n+32+20]=s.indexByKey.get(i.surfaceMatKey);let f=c.lateralVel+e.arm*S.yawRate*Math.cos(S.heading),m=c.speedMs-e.arm*S.yawRate*Math.sin(S.heading),C=-m*u-f*d-(e.hubForward||0),T=wc(p,e.mass,wy(a,S)),D=f*u-m*d,O=D+nf(e,T,-C),k=D+(e.hubSlip||0),A=e.speedY-(e.springForce/e.mass-E)*p,{pitch:j,axle:M,arm:N,spinArmY:P,spinArmZ:F,rolling:I}=function(e,t){let n=Math.atan2(e.z,e.y),r=Math.cos(n),i=Math.sin(n),a=Math.cos(t),o=Math.sin(t),s=new X(a,o*r,o*i),c=new X(-o,a*r,a*i),l=c.clone().multiplyScalar(vc-yc).addScaledVector(e,-vc),u=yc-vc+vc*e.dot(c);return{pitch:n,axle:s,arm:l,spinArmY:-u*r,spinArmZ:-u*i,rolling:u}}(g,e.camber||0),L=C*I/P+F/I*(g.x/g.y)*k,R=-N.y-yc;l[n]=_9(t)-N.x,l[n+1]=e.y-i.y+R,l[n+2]=-N.z,l[n+16]=e.inertia+e.coupledInertia,l[n+17]=l[n+18]=wy(a,S);let z=x?.[t]?-e.angle:0;_.setFromEuler(v.set(j,0,e.camber||0,`XZY`)),_.multiply(new Y().setFromAxisAngle(new X(1,0,0),z)).toArray(l,n+4);let B=x?.[t],V=B||e.coupledInertia?{spin:0,vz:0,vy:0}:function(e,t,n,r){let i=Math.max(e-15,Math.min(e+15,t/n));return{spin:i,vy:-i*r,vz:i*n}}(e.omega,C,P,F),ee=w&&!r&&e.material===i.surfaceMatKey&&e.shear||0;if(V.vy-=ee*F/(I*p),V.vz+=ee*P/(I*p),r){let e=(4+t)*32;if(!B)l[e+1]=18,l.fill(0,e+8,e+11);else{let{hx:t,hy:r,hz:i,pt:a,u:o,a:c}=B,u=a.r,d=a.mass,f=.4*d*u*u;l.set([l[n]+t,l[n+1]+r,l[n+2]+i,d],e),l.set([(O+o)*d,a.vy*d,(C+c)*d],e+8),l.set([f,f,f,u],e+16),l[e+20]=s.indexByKey.get(a.material),l[e+26]=u,l[e+27]=d}}return l.set([O*e.mass,(A-V.vy)*e.mass,(C-V.vz)*e.mass],n+8),y.copy(M).multiplyScalar(-(e.omega-V.spin)*e.inertia).toArray(l,n+12),{road:i,c:u,sn:d,vx:O,vy:A,vz:C,armY:P,armZ:F,ref:V,heightShift:R,axle:M,rolling:I,sideSlip:k,shear:ee,pathSpeed:L}});e.queue.writeBuffer(u.getResidentBodiesBuffer(),0,l);let O=e.createCommandEncoder({label:`road-spindles`});fm(u,O,{dt:p/T,substeps:T}),O.copyBufferToBuffer(u.getResidentBodiesBuffer(),0,f,0,d),e.queue.submit([O.finish()]),await f.mapAsync(GPUMapMode.READ);let k=new Float32Array(f.getMappedRange()),A;S.contactCount=0;try{A=C.map((e,t)=>{let{road:n,c:i,sn:a,vx:o,vy:s,vz:u,armY:d,armZ:f,ref:m,heightShift:h,axle:g,rolling:_,sideSlip:v,shear:b,pathSpeed:C}=D[t],T=2*t*32,O=k[T+8]/e.mass,A=k[T+9]/e.mass+m.vy,j=k[T+10]/e.mass+m.vz,M=k[T+1]+n.y+m.vy*p-h,N=(u-j)*e.mass/p,P=(O-o)*e.mass/p,F=N*i-P*a,I=N*a+P*i,L=Math.max(0,(A-s+(9.81+E)*p)*e.mass/p),R=-d*N-f*L,z=x?.[t],B=z?a2(e,-g.dot(y.fromArray(k,T+12))):e.clampImpulse?a2(e,-R*p):e.omega-R*p/e.inertia;if(z){let e=(4+t)*32,r=t=>k[e+t]-l[e+t],i=z.pt.r,a=k[e+1]>i+.008?r(9)+9.81*p*z.pt.mass:M-n.y>.345?-L*p:Math.min(0,r(9));uy(c,z,r(8),a,r(10))}if(!Number.isFinite(M+B+O+A+j))throw Error(`Invalid ULG wheel state`);L>1&&S.contactCount++;let V=(d*j-f*A)/_,ee=R/_,H=_*(e.clampImpulse||z?B:m.spin-g.dot(y.fromArray(k,T+12))/l[T+16])-V;return{y:M,omega:B,shear:w&&!r&&L>1?Math.max(-.002,Math.min(.002,b+(_*B-C)*p)):0,reactionNm:R,fx:F,fy:I,load:L,sideSlip:v,slidingPower:Math.max(0,ee*H-P*v),speedY:A,force:N,corner:P,clearance:Math.max(0,M-n.y-.341),slip:H/Math.max(2.5,Math.abs(V)),material:z?.pt.material||n.surfaceMatKey}})}finally{f.unmap()}return m&&await m,A},setPaused(e){(function(e){e&&!m&&(m=new Promise(e=>{p=e})),!e&&m&&(m=null,p())})(e),i?.setPaused(e)},dispose(){i?.dispose(),f.destroy(),u.dispose()}}}function y9(e){let t=e.getMaterialInfo(ni),n=e.getMaterialInfo(`Fe`),r=ci(n),i=ci(e.getMaterialInfo(ii)),a=ci(t),o=Math.sqrt(a.friction*i.friction),s={friction:o,restitution:Math.sqrt(a.restitution*i.restitution),threshold:Math.max(a.restitutionThresholdMPerS,i.restitutionThresholdMPerS)},c={restitution:Math.sqrt(r.restitution*i.restitution),threshold:Math.max(r.restitutionThresholdMPerS,i.restitutionThresholdMPerS)},l=9*n.kVol*n.gShear/(3*n.kVol+n.gShear),u=n.yieldSigma**2/(2*l),d=new Map([ti,`SiO2`,`H2O`].map(t=>{let n=ci(e.getMaterialInfo(t));return[t,{friction:Math.sqrt(r.friction*n.friction),restitution:Math.sqrt(r.restitution*n.restitution)}]})),f=new Map(Object.values(mc).map(t=>[t,{dry:li(e,t.tread,t.block),gravel:ui(e,t.gravel)}])),p=t=>rd(hc(t.bike),t.bike)+(t.bike?.handMass||0)+(t.bike?.physique?.extra||0)+6+.007*n.rho0+.0016*(t.ownedUpgrades.has(`exhaust`)?e.getMaterialInfo(`Ti`):n).rho0;function m(e,n,r,i,a){let o=Math.hypot(e.speedMs,e.lateralVel||0),s=Number.isFinite(r)?Math.max(270,Math.min(450,r)):293,c=(18+o+(n.hasPuddle?360:0))*(e.tireTempK-s);e.tireTempK+=(i-c)*a/(.003*t.rho0*t.cp)}return{dryGrip:e=>f.get(e).dry,density:t=>e.getMaterialInfo(t).rho0,tireGrip:function(t,n,r,i,a,o=!1){let s=e.getMaterialInfo(n.surfaceMatKey),c=Math.hypot(t.speedMs,t.lateralVel||0),l=1/(1+(n.hasPuddle?.5*s.rho0*c**2/25e4:0)),u=hc(t.bike),{dry:d,gravel:h}=f.get(u),g=o?d:oi[ti]*d/f.get(mc.street).dry,_=n.hasPuddle?n.frictionCoeff+(g-n.frictionCoeff)*l:n.surfaceMatKey===`C14H10Si2O4`?g:n.surfaceMatKey===`SiO2`?o?h:n.frictionCoeff*u.gravel:n.frictionCoeff;if(i>0){let e=Math.abs(t.lateralVel)+a*c*.08;m(t,n,r,t.yAir>0?0:_*p(t)*9.81*e,i)}return _},coolTires:m,impact:function(t,n,i,a,o=0){let s=e.getMaterialInfo(n),c=Math.sqrt(r.restitution*ci(s).restitution),l=p(t),u=s.rho0*a,d=1/(1/l+1/u+o),f=.5*d*i**2*(1-c**2);return{energyJ:f,restitution:c,normalSpeed:Math.abs(i),impulse:d*(1+c)*Math.abs(i),fractures:f>Ct(s)*a}},mass:p,surfaces:d,elasticJm3:u,gripMu:o,seat:s,tank:c,steelDensity:n.rho0,steel:r,youngPa:l,yieldPa:n.yieldSigma}}var b9=null;function x9(e){return e?yt([...en,ti,ni,ri,ii],e):b9||=yt([...en,ti,ni,ri,ii])}var S9=Object.freeze({fist:Object.freeze({id:`fist`,label:`FIST`,matKey:`C`,volume:0,reachLat:2.25,reachLong:2.5,cost:0}),club:Object.freeze({id:`club`,label:`CLUB`,matKey:`C10H14O5`,volume:.00135,reachLat:2.65,reachLong:2.9,cost:180}),chain:Object.freeze({id:`chain`,label:`CHAIN`,matKey:`Fe`,volume:464e-6,reachLat:3.1,reachLong:3.3,cost:240}),crowbar:Object.freeze({id:`crowbar`,label:`CROWBAR`,matKey:`Fe`,volume:35e-5,reachLat:2.8,reachLong:3.1,cost:520})}),C9=Object.freeze([{id:`club`,label:`Hardwood Club (C10H14O5)`,meta:`Light wood · longer reach`,cost:180,kind:`weapon`,weaponId:`club`},{id:`chain`,label:`Steel Chain (Fe)`,meta:`16 swinging links · can snag spokes`,cost:240,kind:`weapon`,weaponId:`chain`},{id:`crowbar`,label:`Forged Crowbar (Fe)`,meta:`Heavy steel · short reach`,cost:520,kind:`weapon`,weaponId:`crowbar`},{id:`frame`,label:`Reinforced Frame (Fe)`,meta:`Braced engine cradle · resists bending`,cost:280,kind:`part`,stat:`frame`},{id:`exhaust`,label:`Titanium Exhaust (Ti)`,meta:`More torque · lighter mass`,cost:420,kind:`part`,stat:`exhaust`},{id:`nitro`,label:`High-Octane Tank (C8H18)`,meta:`+40% nitro reserve & thrust`,cost:320,kind:`part`,stat:`nitro`}]),w9=[0xe2e8f0,3900150,0xdc2626,1483594,0xd97706,4674921];function T9(e,{model:t=`street`,profile:n,grid:r,raceSeed:i=e.seed??0,onEvent:a=null,device:o=null,compute:s=null,bank:c=x9()}={}){let l=y9(c),u=(e,t)=>Ey(e,t,c),d=m7(l,c);d.prepare(o);let f=m(`C8H18`)||447e5,p={id:`player`,bike:u(t),name:`YOU`,s:36,lateral:2.2,speedMs:0,lateralVel:0,yAir:0,vyAir:0,rollRad:0,pitchRad:0,wheelAngle:0,nitro:100,maxNitro:100,nitroActive:!1,weapon:`fist`,attackTimer:0,attackSide:1,kickTimer:0,kickSide:1,wipeoutTimer:0,crash:null,busted:!1,wrecked:!1,dead:!1,finished:!1,finishOrder:0,finishTimeS:0,finishPosition:0,lastPrizeCash:0,cash:250,topSpeedMs:_c(hc({model:t})),ownedUpgrades:new Set,surfaceMatKey:ti,frictionCoeff:oi[ti],tireTempK:293,braking:!1,hasPuddle:!1};Eo(p,n);let g=null,_=!1,v=!1,y=0;function b(e){g?.dispose(),g=null,p.bike.solverError=String(e),console.error(`[road] ULG axle solve failed`,e)}function x(){if(o)try{g=v9(o,c,p.bike),g.attach(p)}catch(e){b(e)}}x();let S=[8,14,20,26,46,58,76,98,124,154,188],C=lg(i,r),w=cg(i^544256265),T=C.map((e,t)=>({bike:u(e.model),ownedUpgrades:new Set(e.owned),tireTempK:293,yAir:0,vyAir:0,maxNitro:0,nitro:0,id:`rival-${t}`,name:e.name,color:e.color,weapon:e.weapon,skill:e.skill,s:S[t]??48+t*24,lateral:(t%2==0?1:-1)*(1.8+t%3*1.1),targetLane:(t%2==0?1:-1)*(1.8+t%3*1.1),speedMs:0,lateralVel:0,rollRad:0,wheelAngle:0,wipeoutTimer:0,attackTimer:0,attackCooldown:1.5+t*.35,attackSide:1,laneTimer:1.5+t%4*.9,pitchRad:0,crash:null,dead:!1,wrecked:!1,finished:!1,finishOrder:0}));for(let[e,t]of T.entries())Eo(t,C[e].profile);let E=r?.filter(e=>e.profile?.skin===`black`),D=lo(E?.length?{s:p.s,profile:E[0].profile}:p,u),O=new Map,k=new Map;function A(){for(let e of k.values())e.setPaused(!1),e.dispose();k.clear()}let j=e=>e!==p&&e.seat!=null,M=()=>r&&[...O.values()].some(e=>e!==p&&!e.car&&v7(e));function N(e){if(!r||!e.isCop)return p;let t=E.length?E:r;for(let n=0;n<t.length;n++){let r=O.get(t[(n+e.index)%t.length].seat);if(r&&!r.role&&!r.departed&&!r.finished&&!r.withdrawn)return r}return p}function P(t,n){return j(t)?x2(t):function(e,t,n,r,i){let a=e.speedMs,o=e.isCop?function(e,t){let n=t.s-e.s,r=t.lateral;if(t.crash||t.busted||t.dead){let t=e.index===1?1:-1,i=n+[1.9,-1.5,-3.7][e.index],a=Math.sqrt(12.8*Math.max(0,i));return{goal:Math.min(53,a),lane:r+t*(e.index===2?.7:2.25),stop:!0}}if(!e.pursuit)return{goal:n>0?Math.min(60,t.speedMs+3.5):34,lane:r*.6};let i=Math.max(-2.2,Math.min(2.2,(t.lateralVel||0)*.42)),a=Math.max(0,t.speedMs),o=Math.max(-15,Math.min(16,(n+.36)*.96)),s=e.index===0?-.35:e.index===1?1.08:-1.14;return{goal:Math.max(0,Math.min(69,a+o)),lane:r+i+s,press:!0}}(e,i):null,s=e.skill,c=o&&function(e,t,n,r){if(!r.press&&!r.stop)return;let i=ya(n,e),a=ya(n,t),o=e.bike.heading,s=Math.hypot(e.speedMs,e.lateralVel),c=r.stop||Math.abs(t.speedMs)<1.4,l=t.speedMs<-1.8||c&&t.s<e.s-4,u=Math.abs(t.lateral)>9||Math.abs(e.lateral)>9;if(!l&&!u&&Math.cos(o)>.65)return;let d=Math.min(1,s*.073),f=c?0:t.speedMs*d,p=r.lane-t.lateral,m=a.x-i.x+f*a.fwdX+p*a.rightX,h=a.z-i.z+f*a.fwdZ+p*a.rightZ,g=Math.atan2(m,-h)-i.yaw-o,_=Math.atan2(Math.sin(g),Math.cos(g)),v=Math.max(0,Math.hypot(m,h)-(c?1.35:.3)),y=Math.min(36,Math.sqrt(10*v),Math.max(4.8,3.4/(Math.abs(_)+.04))),b=y-s,x=1.62*_-.38*e.bike.yawRate;return{barTravel:2.2,steer:l?Math.max(-1,Math.min(1,x))*Math.min(1,(y/Math.max(.1,s))**2):x*Math.min(1,7/Math.max(1,s)),throttle:Math.max(0,Math.min(1,b*.35)),brake:Math.max(0,Math.min(1,-b*.2))}}(e,i,t,o);if(c)return c;let l=$(t,e.s),u=$(t,e.s+Math.max(6,a*.35)),d=$(t,e.s+Math.max(15,a*1.1)),f=Math.max(Math.abs(l.curvature),Math.abs(u.curvature),Math.abs(d.curvature)),p=o?.goal??20+s*18,m=e.bike,h=hc(m),g=e.frictionCoeff||l.frictionCoeff,_=Math.min(Math.atan(.63*g),Math.atan(.48*a*a/((m.front.arm-m.rear.arm)*9.81))),v=(m.front.inertia+m.rear.inertia)/((h.mass+74)*yc),y=e=>9.81*(h.height-vc)*Math.sin(e)/(vc+(h.height-vc+v)*Math.cos(e)),b=y(Math.atan(.63*g)),x=Math.min(p,Math.sqrt(.8*b*s/Math.max(.001,f)));if(t.world){let n=Math.min(t.world.advisory(e.s),t.world.advisory(e.s+a*.7));x=Math.min(x,n*Math.sqrt(s))}let S=o?.lane??e.targetLane*Math.max(.28,1-a*a*f/7),C=(t.world?.halfWidthAt(u.s,-1)??6.75)-1.15,w=(t.world?.halfWidthAt(u.s,1)??6.75)-1.15,T=1/0,E=-C,D=w;function O(t,n,r,i){let o=t-e.s,s=Math.max(2,a-r);if(o<-4||o>Math.max(18,s*4.5+5))return;let c=Math.max(0,(o-3)/s),l=e.lateral+Math.min(c,.85)*e.lateralVel;if(c>=T||Math.abs(n-e.lateral)>i+1.2&&Math.abs(n-S)>i+.85&&Math.abs(n-l)>i+.55)return;let u=Math.abs(e.lateral-n)>.5?e.lateral-n:e.targetLane-n,d=Math.abs(n)>1.25?-Math.sign(n):Math.sign(u||1);S=n+d*(i+1.5),T=c;let f=Math.max(0,i+.3-(e.lateral-n)*d),p=Math.sqrt(2*f/Math.max(1,b));f>0&&c<.36+p&&(x=Math.min(x,r+(o-3)/(.36+p)))}for(let t of n){if(t.wreckTimer)continue;O(t.s,t.lateral,t.speedMs,1.65);let n=a-t.speedMs,r=t.s-e.s;t.speedMs>=0||r<-4||r>n*3.1+4||(t.lateral<-.5&&(E=Math.max(E,t.lateral+2.45)),t.lateral>.5&&(D=Math.min(D,t.lateral-2.45)))}for(let t of r)t===e||t.finished||o?.press&&t.isCop&&!t.crash&&Math.abs(t.lateral-S)>1.8||(t.crash||a-t.speedMs>4)&&O(t.s,t.lateral,t.speedMs,1.35);!o?.press&&!o?.stop&&(i.crash||a-i.speedMs>3||i.braking)&&O(i.s,i.lateral,i.speedMs,1.35);let k=0;function A(t){let n=t.s-e.s;if(n<=0||n>Math.max(8,a*1.6))return;let r=a-t.speedMs,i=7*(t.brakePressure||0);if(r<=0&&!i)return;let o=Math.max(.1,n-3.5),s=i?(Math.sqrt(r*r+2*i*o)-r)/i:o/r;if(s>2.8)return;let c=t.lateral-e.lateral,l=c+(t.lateralVel-e.lateralVel)*Math.min(s,1.35);if(c*l>0&&Math.min(Math.abs(c),Math.abs(l))>2.1)return;let u=Math.max(0,r)**2/(2*o)+i;k=Math.max(k,Math.min(1,u/6.8))}for(let t of r)t===e||t.finished||o?.press&&t.isCop&&!t.crash&&Math.abs(t.lateral-S)>1.8||A(t);if(!o?.press&&!o?.stop&&A(i),o&&E===-C&&D===w){let e=Math.min(10,Math.abs(i.lateral));E-=e,D+=e}E<=D?S=Math.max(E,Math.min(D,S)):k=1;let j=o?.press||o?.stop?Math.min(10,Math.abs(i.lateral)):0;S=Math.max(-C-j,Math.min(w+j,S));let M=e.bike.heading;if(Math.cos(M)<.68||e.lateral<-C-1.3||e.lateral>w+1.3){let t=Math.max(0,-Math.cos(M)),n=Math.atan2(S-e.lateral,3.3-5.3*t)-M,r=1.5*Math.atan2(Math.sin(n),Math.cos(n))-.46*e.bike.yawRate,i=Math.min(4.3,x)-Math.hypot(a,e.lateralVel),o=Math.min(1,Math.max(k,-i*.22));return{barTravel:1.85,steer:r,throttle:o?0:Math.min(.5,i*.25),brake:o}}let N=T<1.6?.24:.45,P=u.curvature,F=y(Math.max(-.75,Math.min(.75,-e.rollRad-.12*m.rollRate))),I=F-a*a*l.curvature,L=e.lateral+N*(e.lateralVel+.5*N*I),R=e.lateralVel+N*I,z=T<1.6?(S-L)*5.6-3.9*R:(S-L)*3.15-3.3*R,B=(a*a*P+z)/Math.max(.65,y(_)),V=Math.min(1,(a-x)/(t.world?2.3:5),Math.max(.25,1-Math.abs(F)/7)),ee=Math.max(k,V);return{barTravel:1.85+(t.world?Math.min(1.55,16*f):0),steer:B,throttle:ee>0?0:Math.min(s,(x-a)/3),brake:ee}}(t,e,F,n,N(t))}let F=[];for(let t=0;t<24;t+=1){let n=t%2==0,r=215+t*175,i=n?-(22+t%4*3):18+t%3*4;F.push({id:`car-${t}`,oncoming:n,s:r,lateral:la(e,r,n),lateralVel:0,cruise:i,speedMs:i,color:w9[t%w9.length],kind:t%5==0?`van`:`sedan`,wreckTimer:0})}if(e.world){p.lateral=e.world.halfWidthAt(p.s,1)*.38;for(let t of T)t.lateral*=e.world.halfWidthAt(t.s,t.lateral)/aa,t.targetLane=t.lateral;for(let t of D){let n=Math.sign(t.lateral);t.lateral=n*e.world.halfWidthAt(t.s,n)*.48}F.length=Math.min(F.length,Math.max(1,Math.floor((e.lengthM-260)/175)));for(let t of F){let n=t.oncoming?-1:1;t.speedMs=n*Math.min(Math.abs(t.cruise),e.world.advisory(t.s,n))}}function I(e,t,n){e.kind===`fence`&&n===p.id&&G++,ie({kind:e.kind===`fence`?`wood_break`:`prop_broken`,structural:!!o,posWorld:[t.x,t.y+.8,t.z]})}let L=function(e,t){e.treeKind&&tr(e.treeKind);let n=e.stems=new Map,r=0,i=new Set,a={solves:0,strikes:0,transfers:0,peakDebt:0,error:null};function o(e,t,n){let{one:r,local:i=e}=t.patch,a=r.vel.clone().applyAxisAngle(so,-i.angle),o=r.pos.clone().sub(i.origin).applyAxisAngle(so,-i.angle).addScaledVector(a,-n);return t.incoming=a.toArray().map(Math.fround),{pos:o.toArray(),vel:t.incoming,radiusM:r.r,massKg:t.massKg,shape:`sphere`,mu:.35,abrasiveness:2}}function s(e,t,n,r){let i=new X().fromArray(t.incoming),a=new X().fromArray(e.tools,n*16+4),o=a.clone().sub(i).multiplyScalar(t.massKg).applyAxisAngle(so,(t.patch.local??r).angle),s=.5*t.massKg*(i.lengthSq()-a.lengthSq());t.apply(o,Math.max(0,s),r)}function c(e){if(i.delete(e),e.session?.close(),e.session=null,e.maxSpeed=0,e.cloud)for(let t of e.cloud)t.vx=t.vy=t.vz=0;e.debt=0}async function l(e,n,i){let l=Math.min(e.debt,1/60),u=e.queue.length?1:Math.min(3,Math.max(1,Math.floor((e.debt+1e-8)/l)));e.debt-=l*u;let d=e.queue.splice(0);try{e.session&&d.length>e.session.capacity&&(e.session.close(),e.session=null),e.session??=ao(n,e.column,{resume:e.frame,normal:e.normal,capacity:Math.max(64,d.length)});let f=await e.session.solve(d.map(t=>o(e,t,l)),l,u);if(r!==i)return;a.solves+=u;for(let e of d)e.patch.local?a.transfers++:a.strikes++;e.time+=l*u;let p=co(e,f);e.prop&&e.detached&&!e.prop.broken&&(e.prop.broken=!0,t?.(e.prop,e.origin,e.striker)),e.quiet=p&&!d.length?e.quiet+l*u:0;for(let[t,n]of d.entries())s(f,n,t,e);e.quiet>.2&&!e.queue.length&&c(e)}catch(t){if(r!==i)return;a.error=String(t),c(e);for(let e of d)e.apply(null)}}return{contact:function(t,r,a,o){let s=function(t){let r=n.get(t.id);if(!r){let i=e.world?.ground(t.origin.x,t.origin.z),{rightX:a=1,rightZ:o=0,cross:s=0,slope:c=0}=t.origin,l=i?.dx??s*a+c*o,u=i?.dz??s*o-c*a,d=t.normal??new X(-l,1,-u).normalize().applyAxisAngle(so,-t.angle),f=t.fixture?to(t.fixture,d):nr(e.treeKind,t.scale,d);r={...t,column:f,normal:d,revision:0,queue:[],quiet:0,time:0,debt:0},n.set(t.id,r)}return r.quiet=0,i.add(r),r}(t);t.prop&&r.striker!=null&&(s.striker=r.striker),s.queue.push({patch:r,massKg:a,apply:o})},step:function(e,t){if(!t||!i.size)return;let n=[];for(let o of i){o.debt+=e,a.peakDebt=Math.max(a.peakDebt,o.debt);let s=!!o.queue.length;if(!o.job){let e=r,n=(async()=>{for(;o.debt>1e-8&&e===r&&i.has(o);)await l(o,t,e)})().finally(()=>{o.job===n&&(o.job=null)});o.job=n}s&&n.push(o.job)}if(n.length)return Promise.all(n)},close:function(){r++;for(let e of i)c(e),e.job=null,e.queue.length=0},stats:a,get moving(){return i.size>0}}}(e,I),R=function(e,t,n){let r=Cm(e),i=new Set,a=new WeakMap,o=new WeakMap;if(!Number.isFinite(r))return null;let s=function(e){let t=t=>1/e.density(t),n=.7*t(`H2O`)+.17*t(ri)+.13*t(ii),r=t(`Fe`),i=t(`Al`),a=t(ni);return(e,t,o,s)=>{if(o)return t*n;if(e===`front`||e===`rear`){let n=s?.[e];return n?.casingKg&&n.airToCasing?n.casingKg*a*(1+n.airToCasing)+(n.rimKg+n.hubKg)*i+n.discKg*r:t*a}return e===`frame`?t*r:t*i}}(t),c=t.density(`H2O`),l={steps:0,wet:0,buoyancyN:0,splashNs:0,gasKg:0,dyeKg:0,ventedKg:0,contactNs:0,submergedDrops:0,enteredDrops:0,dispersedKg:0},u,d=0,f,p=0;function m(e,t=!1){let n=null,r=x5;for(let a of i){if(t&&a.solids.length===192||!t&&a.doses.size===192)continue;let i=Math.max(Math.abs(e.x-a.x),Math.abs(e.z-a.z));i<r&&(r=i,n=a)}if(n)return n;let a={serial:++p,x:Math.round(e.x/cn)*cn,z:Math.round(e.z/cn)*cn,age:0,quiet:0,solids:[],loads:[],doses:new Map};return i.add(a),a}function h(e,t,n){let r=m(e),i=[e.x-r.x,Math.max(b5,e.y),e.z-r.z],a=pn(...i),o=r.doses.get(a);o||r.doses.set(a,o={pos:i,gas:0,dye:0}),o.gas+=t,o.dye+=n}function g(e,t,n,r,i,a,o,s){if(n.y-i+Math.min(0,r.y*d)>.175)return!1;let c=m(n,!0),l={pos:[n.x-c.x,Math.max(b5,n.y),n.z-c.z],vel:r.clampLength(0,39).toArray(),shape:`box`,halfExt:[i,i,i],massKg:o};return c.solids.push(l),c.loads.push({owner:e,key:t,pos:n,mass:a,apply:s}),!0}async function _(e,t,n,r){e.basin??=function(e,t,n){let r=hn.get(e);return r?.density===t&&r.ready.at(-1)?.capacity===n?r.ready.pop():vn(e,t,{capacity:n})}(t,c,192);let o=e.solids.splice(0),s=e.loads.splice(0),l=!o.length&&!e.doses.size,d=e.deferred||0;if(l&&e.quiet>1&&e.ledger?.liveGasKg<1e-6&&d+n<.125){e.deferred=d+n,r.gasKg+=e.ledger.liveGasKg,r.dyeKg+=e.ledger.liveDyeKg;return}if(e.deferred=0,d){if(l&&d+n<.17)n+=d;else{if(await e.basin.solve([],[],d,!1,!1),!i.has(e)||t!==u)return;e.age+=d,e.quiet+=d}}let f=new Map;for(let{owner:e,key:t}of s)if(S5[t]){f.has(e)||f.set(e,{});let n=f.get(e);n[t]=(n[t]||0)+1}for(let{owner:e,key:t,pos:r}of s)if(S5[t]){let i=C5(a,e,t,r,n/f.get(e)[t]);i&&h(r,i,0)}let p=Array.from(e.doses.values(),({gas:e,dye:t,pos:r})=>({pos:r,radiusM:cn/2,dyeKgS:t/n,gasKgS:e/n}));e.doses.clear(),e.age+=n,e.quiet=o.length||p.length?0:e.quiet+n;let m=e.age>=(e.next??0),g=await e.basin.solve(o,p,n,m,m||o.length>0);if(!i.has(e)||t!==u)return;let{ledger:_,bodies:v,columns:y}=g;y&&(e.columns=y,e.next=e.age+1/30-1e-5),r.wet+=_.wetBodyCount,r.gasKg+=_.liveGasKg,r.dyeKg+=_.liveDyeKg,r.splashNs+=_.splashImpulseNs-(e.ledger?.splashImpulseNs||0),r.ventedKg+=_.escapedGasKg-(e.ledger?.escapedGasKg||0),e.ledger=_;for(let[e,t]of v.entries()){r.buoyancyN+=t.buoyancyFyN;let{apply:i,mass:a}=s[e],c=w5(o[e],t,n,a);c&&(r.contactNs+=c.length(),i(c))}}function v(){for(let e of i)e.basin?.close();i.clear(),l.wet=l.buoyancyN=l.gasKg=l.dyeKg=l.dispersedKg=0,u=f=null}return{y:r,patches:i,stats:l,step:function(e,t){if(!t||!i.size||f)return;u=t;let n={steps:l.steps+1,wet:0,buoyancyN:0,gasKg:0,dyeKg:0,splashNs:l.splashNs,ventedKg:l.ventedKg,contactNs:l.contactNs};return Promise.all(Array.from(i,r=>_(r,t,e,n))).then(()=>{u===t&&(Object.assign(l,n),function(){let e=[];for(let t of i)t.quiet<=8||t.doses.size||t.solids.length||(t.ledger.liveDyeKg>0||t.ledger.liveGasKg>1e-6?e.push(t):(t.basin.close(),i.delete(t)));if(!(e.length<=12)){e.sort((e,t)=>t.quiet-e.quiet);for(let t=0;t<e.length-12;t++){let n=e[t];l.dispersedKg+=n.ledger.liveDyeKg,l.dyeKg-=n.ledger.liveDyeKg,l.gasKg-=n.ledger.liveGasKg,n.basin.close(),i.delete(n)}}}())}).catch(e=>{u===t&&(v(),f=String(e),console.warn(`[road] Water coupling unavailable`,e))})},close:v,attach:function(t,n){o.set(t,n),t.offerDrop=(n,i)=>{if(f)return!1;let a=_5(e,t,n,r);if(a.y>0)return!1;if(i){let n=_5(e,t,i,r);if(n.y>0){let e=n.y/(n.y-a.y);a.x=n.x+(a.x-n.x)*e,a.z=n.z+(a.z-n.z)*e,a.y=0,l.enteredDrops++}}return l.submergedDrops++,h(a,0,mb*1060),!0}},mounted:function(i,a){d=a,f||function(e,t,n,r,i,a,o,s){let c=t.bike;if(c.ready&&c.heave>n+1.7+r*Math.abs(c.vy))return;let l=ya(e,t);if(!c.ready&&l.y+t.yAir>n+1.7+r*Math.abs(t.vyAir))return;let u=ey(l,t,o),d=new Map;for(let e of u.samples)d.has(e.part)||d.set(e.part,[]),d.get(e.part).push(e);let f=function(e,t){let n=e.p.bike,r=To(n),i={front:n.front.rotorMass,rear:n.rear.rotorMass,nose:11,slider:o0.front,swingarm:o0.rear};for(let[e,a]of t)a[0].body?(i[e]=r.mass[e.replace(/[LR]$/,``)],e===`torso`&&(i[e]+=r.mass.pelvis)):bu[e]&&(i[e]=td(n,e));return i.frame=e.mass-Object.values(i).reduce((e,t)=>e+t,0),i}(u,d);for(let[e,r]of d){let o=v5(u,e),l=f[e];g5(r,l,i(e,l,r[0].body,c),(r,i,l,d)=>{o&&y5(r,o),r.pos.y-=n,a(t,e,r.pos,r.vel,l,i,d,e=>{if(t.crash||t.finished)return;let n=e.length(),i=e.y,a=e.divideScalar(n),l;if(o?.spin){let e=a.dot(r.tangent);o.wheel.omega-=e*n/o.wheel.inertia,l=o.pole.clone().multiplyScalar(e)}let d={...oy(u,r,a,l),impulse:n,applied:!0,source:`water`,normalSpeed:0,energyJ:0},f=u.mass-c.front.mass-c.rear.mass;o?(o.wheel.speedY+=i/o.wheel.mass,d.pitch-=a.y*o.wheel.arm*Math.cos(c.pitch)*u.inv.x,d.ny=0):c.vy+=i*(1/f-1/u.mass),sy(u,d,0),s.contact(t,d,()=>{})})})}}(e,i,r,a,s,g,t,n)},falling:function(t,n){return d=n,!f&&function(e,t,n,r,i,a,o){if(t.hasPendingRead?.())return!1;let s=!1;for(let c of t.parts){if(!c.mass||c.strand||c.car&&!c.spec||_5(e,t,c.pos,n).y>(c.car?2.5:1.5)+r*Math.abs(c.vel.y))continue;let l=h5(),u=h5();_v(c,l,u);let d=(c.particles||c.spec.particles).map(e=>{let t=h5(...e.localPos).applyQuaternion(c.quat),n=u.clone().cross(t).add(l);return{arm:t,pos:t.clone().add(c.pos),vel:n,r:e.radius}}),f=o.get(t.members.find(e=>e.parts.includes(c))),p=i(c.name,c.mass,c.materialKey===ri,f?.bike);g5(d,c.mass,p,(r,i,o,l)=>{let{x:u,y:d,z:p,rightX:m,rightZ:h}=_5(e,t,r.pos,n),g=h5(m*r.vel.x-h*r.vel.z,r.vel.y,h*r.vel.x+m*r.vel.z),_=a(f||c,c.name,h5(u,d,p),g,o,i,l,e=>{if(t.closed)return;let n=h5(m*e.x+h*e.z,e.y,m*e.z-h*e.x);(c.pendingKick??=h5()).add(n),(c.pendingSpin??=h5()).add(r.arm.clone().cross(n))});s||=_})}return s}(e,t,r,n,s,g,o)},get moving(){return l.gasKg>1e-6||[...i].some(e=>e.doses.size)},get error(){return f}}}(e,l,d),z=function(e,t,n,r,i,a,o,s,c){let l=function(){let e=new Float32Array(s9*11),t=0;return{rows:e,put:function(n,r,i,a,o=0,s=0,c=0){let l=t%s9*11;n.toArray(e,l),r.toArray(e,l+3),e[l+6]=i,e[l+7]=a,e[l+8]=o,e[l+9]=s,e[l+10]=c,t++},get serial(){return t},set serial(e){t=e}}}(),u=new Set;function d(){for(let e of u)e.stopLiquid?.();u.clear()}let f=new Set,p=new Map,m=new Map,h=new WeakMap,g=[];function _(t,r){let a={startS:t.startS,startX:t.startX,vehicles:new Map,parts:[],bodies:[],road:t.road};if(as(a,r,i.steelDensity,i.density(ni)),a.parts.length){p9(t),t.road?.mapped?t.road.place(a):e&&s3(a,n),c3(a);for(let e of a.parts)e.spec=a.bodies[e.index],t.vehicles.set(e.name,e),m.set(e.car,t)}}function v(e,t=!1){for(let r of e.vehicles.values()){let i=n.world?.frame(r.car.s),a=t&&r.vel.lengthSq()<19.62*.004;r.car.speedMs=a?0:i?r.vel.x*i.fwdX+r.vel.z*i.fwdZ:-r.vel.z,r.car.lateralVel=a?0:i?r.vel.x*i.rightX+r.vel.z*i.rightZ:r.vel.x,r.car.laneVelocity=0,a||(m.delete(r.car),e.vehicles.delete(r.name))}}function y(e,t=!1){let n=p.get(e);n&&(p9(n),n.riders.delete(e),p.delete(e),t&&e.crash.parts.forEach((t,r)=>{bu[t.name]?.bit&e.bike.damage.lost&&(Object.assign(t,{spec:e.crash.bodies[r],startS:n.startS,startX:n.startX,road:n.road}),n.loose.push(t),g.push(t))}),e.crash.closed=!0,t&&e.crash.stepLiquid?u.add(e.crash):e.crash.stopLiquid?.(),n.riders.size||(v(n,t),n.loose.length||n.vehicles.size?n.asleep=!0:f.delete(n)))}function b(e,t){let n=f9(e);return t.inputs?.queued&&n.members.length===t.members.length&&n.members.every((e,n)=>e===t.members[n])&&(n.inputs=t.inputs),n.backgroundIterations=t.backgroundIterations,n}let x=e=>e?.immersed||e?.nearStructure;async function S(r,i,a,o,s){if(!e||!r.road||r.spindles||Math.abs(a-1/60)>1e-8||!r.riders.size)return;let c=e;if((r.scene?.readback||r.scene?.job)&&await(r.scene.readback||r.scene.job),e!==c||!f.has(r))return;p9(r);let l=f9(r),u=function(e,t,n,r,i,a){let o=n.bike,s=e.road,c=ya(t,n),l=s.mapped?s.local(c):new X(n.lateral-e.startX,0,e.startS-n.s),u=s.mapped?s.origin.y:c.y-s.at(l.z,l.x).height,d=s.mapped?c.yaw:0,f=new X(Math.cos(d),0,Math.sin(d)),p=new X(Math.sin(d),0,-Math.cos(d)),m=new X(0,1,0);return[o.front,o.rear].map((t,s)=>{let{angle:c,c:h,s:g,x:_,y:v,z:y,vx:b,vz:x,rise:S,camber:C}=hd(n,t),w=l.clone().addScaledVector(f,_).addScaledVector(p,-y);w.y=v-u;let T=new Y().setFromEuler(new W(-t.angle,-d-c,C,`YZX`)),E=new X(1,0,0).applyQuaternion(T),D=t.speedY-t.springForce/t.mass*r,O=f.clone().multiplyScalar(b).addScaledVector(p,-x).addScaledVector(m,D),k=E.clone().multiplyScalar(-t.omega),A=e.parts.length,j=p0(t),M={index:A,pos:w,vel:O,quat:T,omega:k,mass:t.mass,radius:.34,particles:j,materialKey:ni};e.parts.push(M),e.bodies.push({shapeId:10,particles:j,materialKey:ni,mass:t.mass,position:w.toArray(),velocity:O.toArray(),quaternion:T.toArray(),angularVelocity:k.toArray(),angularDrag:0});let N=a[s]&&T5.get(a[s].pt).a;return()=>{let c=(M.vel.dot(p)+x)*t.mass/r,l=(M.vel.dot(f)-b)*t.mass/r,d=M.pos.y+u+S,m=Math.max(0,(M.vel.y-D+9.81*r)*t.mass/r),_=c*h+l*g,v=l*h-c*g,y=(t.mass/t.rotorMass-1)*t.inertia*t.omega,C=-M.angularMomentum.dot(E)-y,w=a2(t,C),T=-x*h+b*g,O=b*h+x*g,k=(t.rollingRadius||.34)*w-T,A=Math.max(0,_*k-v*O),j=a[s];if(m>1&&o.contactCount++,j&&function(e,t){let n=new X,r=new X,i=new X;for(let a of e.particles)for(let o of t.particles){n.fromArray(a.localPos).applyQuaternion(e.previousQuat).add(e.previousPos).sub(i.fromArray(o.localPos).applyQuaternion(t.previousQuat).add(t.previousPos)),r.fromArray(a.localPos).applyQuaternion(e.quat).add(e.pos).sub(i.fromArray(o.localPos).applyQuaternion(t.quat).add(t.pos)).sub(n);let s=Math.max(0,Math.min(1,-r.dot(n)/(r.lengthSq()||1)));if(n.addScaledVector(r,s).lengthSq()<=(.004+o.radius+a.radius)**2)return!0}return!1}(M,N)){let t=N,i=t.vel.clone().sub(new X(...e.bodies[t.index].velocity));i.y+=9.81*r,i.lengthSq()>1e-6&&(n.contacts||=[]).push({pt:j.pt,resident:!0,part:t.name,x:i.dot(f)*t.mass,y:i.y*t.mass,z:-i.dot(p)*t.mass})}return{y:d,omega:w,shear:0,load:m,sideSlip:O,slidingPower:A,force:_,corner:v,fx:c,fy:l,speedY:M.vel.y,reactionNm:(t.inertia*t.omega-C)/r,clearance:Math.max(0,d-i[s].y-.344),slip:k/Math.max(2.5,Math.abs(T)),material:j?.pt.material||i[s].surfaceMatKey}}})}(l,n,i,a,o,s);l.backgroundIterations=5,r.scene=l;try{return yx(l,a,e,t),await l.readback,e!==c||r.scene!==l||l.error||!l.steps||l.backend!==`ulg-toychest`?void 0:(bx(l,0),r.spindles=!0,u.map(e=>e()))}finally{l.close?.(),r.scene===l&&(r.scene=null)}}return{release:function(t,a){let o=n.world&&ya(n,t),s=a.group||m.get(a.car)||p.get(a.rider);s||=[...f].find(e=>Math.abs(e.startS-t.s)<100&&[...e.riders].some(e=>Math.abs(e.s-t.s)<16&&Math.abs(e.lateral-t.lateral)<12));let u=!s;s||(s={startS:t.s,startX:t.lateral,loose:[],riders:new Set,vehicles:new Map},o?s.road=n9(n,o):e&&(s.road=o3(s,n)),f.add(s)),p9(s);let d=t.crash=w8(t,a,i,[],o),h=s.startS-t.s;for(let n of d.parts)n.owner=t.id,o||(n.pos.x+=t.lateral-s.startX,e||(n.pos.z+=h));Object.assign(d,{airborne:t.yAir>0,startS:s.startS,startX:s.startX,road:s.road,vehicles:s.vehicles}),o?s.road.place(d,o):e&&s3(d,n,h),c3(d),function(e,t,n){let r=0,i=0;function a(t){let a=n.road;if(a?.mapped){let e=a.at(t.z,t.x);r=e.dx||0,i=e.dz||0,c9.set(t.x,e.height,t.z).add(a.origin)}else{let a=$(e,n.startS-t.z,n.startX+t.x);r=a.fwdX*a.grade+a.rightX*a.cross,i=a.fwdZ*a.grade+a.rightZ*a.cross,c9.set(a.x,a.y,a.z)}return c9.y<Cm(e)?!1:(c9.y+=.012,!0)}n.pool=(e,n,o)=>a(e)?(t.put(c9,c9,n,o,r,i),!0):!1;let o=!1,s=new Map;n.beginWet=()=>{o=!0},n.endWet=()=>{o=!1;for(let[e,t]of s)t.load&&(n.smear(e,t.point.divideScalar(t.load),t.load,t.removed),t.load=t.removed=0,t.point.set(0,0,0))},n.smear=(e,c,l,u)=>{if(o){let t=s.get(e);t||s.set(e,t={point:new X,load:0,removed:0}),t.load+=l,t.removed+=u,t.point.addScaledVector(c,l);return}if(!a(c))return;let d=e.lastStain,f=d?d.distanceToSquared(c9):1/0,p=f<4&&n.work.turns-e.lastWetTick<=1;if(e.lastWetTick=n.work.turns,e.residue=(e.residue||0)+u,p&&f<.0016)return;let m=(e.name===`torso`||e.name===`pelvis`)&&(n.rupture||n.separations?.has(`torso`))?1.06:e.strand?.98:.55,h=Math.min(.196,e.radius*(m+Math.min(.81,Math.sqrt(l)*.19))),g=Math.min(.95,.39+.56*(1-Math.exp(-e.residue/18e-7)));(function(e,t,n,r,i,a,o,s,c,l){let u=t.strand||(e.rupture||e.separations?.has(`torso`))&&(t.name===`torso`||t.name===`pelvis`);if(s(n,c9,r,i,c,l),!u)return;t.supply===void 0&&(t.supply=t.strand?7e-6:12e-5);let d=(a+r*.22)*r*22e-6,f=o/(o+.012*(t.mass||1)),p=Math.min(t.supply,d*f);if(!(p>0))return;t.supply-=p;let m=t.sweep||0,h=t.sweep=m+a/r,g=(t.index||0)*1.618,_=e=>r*(.22*Math.sin(.9*e+g)+.13*Math.sin(.36*e+g));d9.set(c9.z-n.z,0,n.x-c9.x).normalize(),d9.y=d9.x*c+d9.z*l,l9.copy(n).addScaledVector(d9,_(m)),u9.copy(c9).addScaledVector(d9,_(h)),s(l9,u9,r*(.43+.18*Math.cos(.48*h+g)+.18*f)*Math.sqrt(p/d),i,c,l,t.strand?.73+.24*Math.sin(h+g):.96+.04*Math.sin(.71*h+g))})(n,e,p?d:c9,h,g,p?Math.sqrt(f):0,l,t.put,r,i),d?d.copy(c9):e.lastStain=c9.clone(),e.residue=0}}(n,l,d),e&&c?.attach(d,t),p.set(t,s),s.riders.add(t),_(s,r.filter(e=>{if(m.has(e))return!1;if(e===a.car)return!0;let n=e.s-t.s,r=t.speedMs-e.speedMs;if(n*r<=0||Math.abs(n)>85)return!1;let i=e.lateral-t.lateral,o=t.lateralVel*Math.min(1.5,n/r);return i*o>0?Math.abs(i)<3+Math.abs(o):Math.abs(i)<3})),(a.car||!u)&&(ls(d,s.vehicles.values(),a.interval||1/60,!u),c3(d),u&&c3({parts:s.vehicles.values(),road:s.road}))},remove:y,advance:function(r,i,a){let l;for(let e of u)e.stepLiquid?.(r),e.stepLiquid||u.delete(e);let d=[],p=i&&o&&f.size?ya(n,i):null;for(let a of f){if(a.asleep){if(![...a.riders].some(e=>e.crash.command)&&![...a.vehicles.values()].some(e=>e.pendingKick)){for(let e of a.riders)e.crash.stepLiquid?.(r);continue}p9(a)}if(g9(a,t),a.scene||=f9(a),p){let t=a.road?.mapped,r=t?p.x-a.road.origin.x:i.lateral-a.startX,c=t?p.z-a.road.origin.z:a.startS-i.s,l=a.scene,u=t?p.fwdX*i.speedMs+p.rightX*i.lateralVel:i.lateralVel,d=t?p.fwdZ*i.speedMs+p.rightZ*i.lateralVel:-i.speedMs,f=a.riders.has(i)||e7(l.parts,r,c,u,d),m=!f&&e&&s?.stats.active&&!o.islandError&&!t&&E5(l),h=o.waitStats??={},g=f?`local`:t?`mapped`:m?l.backend===`peercompute-projection`?`projection`:`handoff`:`active`;if(h[g]=(h[g]||0)+1,!l.hasPendingRead?.()){if(m&&!l.inputs?.queued&&l.backend!==`peercompute-projection`){let e=s.reserveIsland?.();e&&(l.close?.(),n7(a.scene=f9(a),e,n,o))}else l.backend!==`peercompute-projection`||m&&l.current()||(l.close(),a.scene=b(a,l))}a.scene.backgroundIterations=f?5:Math.min(4,o.background)}d.push(a)}if(e&&p){let n=[];for(let e of d){let t=e.scene,r=t.shared;if(!r||r.closed||r.hasPendingRead()||r.domain.coversBatch()&&!r.scenes.some(e=>e.backgroundIterations===5)||r.close(),r?.closed){if(r.error)for(let e of t.members)e.error||=r.error;e.scene=b(e,t)}!e.spindles&&!e.scene.started&&!e.scene.inputs&&e.scene.backgroundIterations<5&&e.scene.members.length&&n.push(e.scene)}for(let r=0;r+1<n.length;r+=3){let i=n.slice(r,r+3);try{vx(i,e,t)}catch(e){o.batchError=String(e)}}}for(let i of d){if(i.spindles){i.spindles=!1;continue}let o=e&&a&&o9(i.scene,n,a,r),s=e&&c?.falling(i.scene,r);if(i.scene.immersed=!!s,i.scene.struckStem=!!o,c)for(let e of i.scene.members)e.immersed=!!s;o||s?(l??=new Map).set(i,i.scene):yx(i.scene,r,e,t)}for(let n of d){ds(n);let i=n.scene.steps>0;for(let e of n.vehicles.values()){if(e.pendingKick&&(i=!1),e.vel.lengthSq()<19.62*.004)continue;let t=t=>t!==e&&t.pos.distanceToSquared(e.pos)<(t.car?49:25);(n.loose.some(t)||[...n.vehicles.values()].some(t))&&(i=!1)}for(let e of n.loose)e.quiet=e.pendingKick||e.vel.length()>.18||e.omega.length()>.65?0:(e.quiet||0)+r,e.quiet<.45&&(i=!1);for(let a of n.riders){let n=a.crash;n.parked?(n.stepLiquid?.(r),(n.command||n.parts.some(e=>e.pendingKick))&&(i=!1)):Sx(a,r,e,t)||(i=!1)}if(i&&(!l?.has(n)||n.scene.immersed&&!n.scene.struckStem)){n.scene.close?.(),l?.delete(n),n.asleep=!0,v(n,!0);for(let e of n.riders)e.crash.settled=!0}}if(l)return()=>{for(let[n,i]of l)n.scene===i&&!i.closed&&yx(i,r,e,t)}},inFlight:function(){for(let{scene:e}of f)if(e?.needsWorkerSync?.()||x(e)&&e.hasPendingRead?.())return!0;return!1},finishStep:function(e=!1){return Promise.all([...f].map(({scene:t})=>t?.job||(e||x(t))&&t?.readback))},approach:function(e){if(m.has(e))return!0;for(let t of f){if(Math.abs(e.s-t.startS)>430||Math.abs(t.startX-e.lateral)>52)continue;let r=t.road?.mapped&&n.world.sample(e.s,e.lateral),i=r&&t.road.local(r),a=i?i.x:e.lateral-t.startX,o=i?i.z:t.startS-e.s,s=r?r.fwdX:0,c=r?r.fwdZ:-1,l=n=>{let r=n.pos.x-a,i=n.pos.z-o;if(Math.abs(r*c-i*s)>(n.car?2.2:1.4)||Math.abs(r*s+i*c)>(n.car?6:5))return!1;let l=e.lateralVel||0,u=(t.asleep?0:n.vel.x)-s*e.speedMs+c*l,d=(t.asleep?0:n.vel.z)-c*e.speedMs-s*l;return r*u+i*d<0};if([...t.riders].some(e=>e.crash.parts.some(l))||t.loose.some(l)||[...t.vehicles.values()].some(l))return _(t,[e]),m.has(e)}return!1},prepare:function(t,r,a){let o=function(e,t,n){if(!n.size)return;let r=ya(e,t),i=[],a=[];for(let e of n){let n=e.road?.mapped,o=n?e.road.local(r):new X(t.lateral-e.startX,0,e.startS-t.s),s=n?e.road.origin.y:r.y-(e.road?.at(o.z,o.x).height||0),c=n?r.rightX:1,l=n?r.rightZ:0,u=new X,d=new X,f=new X,p=new X,m=new X;function h(n,h){if((n.pos.z-o.z)**2+(n.pos.x-o.x)**2>16||Math.abs(n.pos.y+s-r.y-t.yAir)>3)return;let g=i.length;i.push({a:n,owner:h,group:e,c,s:l});let _=yv(n);_v(n,p,m);for(let e of n.particles)d.fromArray(e.localPos).applyQuaternion(n.quat),u.copy(n.pos).sub(o).add(d),u.x**2+u.z**2>10||(f.crossVectors(m,d).add(p),a.push({slot:g,r:e.radius,mass:n.mass,material:n.materialKey,x:c*u.x+l*u.z,y:n.pos.y+d.y+s,z:c*u.z-l*u.x,vx:c*f.x+l*f.z,vy:f.y,vz:c*f.z-l*f.x,ax:d.x,ay:d.y,az:d.z,inverse:_,right:c,forward:l}))}for(let n of e.riders)if(n!==t)for(let e of n.crash.parts)h(e,n);for(let t of e.loose)h(t,null)}if(a.length)return{points:a,sources:i}}(n,t,f);return o?(e&&function(e,t){for(let n of e.sources)n.solve=t;for(let t of e.points)T5.set(t,e.sources[t.slot])}(o,S),o.dt=a,o.strike=t.bike.ready&&function(e,t,n,r){let i=ey({x:0,y:e.bike.heave-e.yAir,z:0,yaw:0,rightX:1,rightZ:0},e,r,!1);for(let e of i.samples)e.pos.addScaledVector(e.vel,n);let a=ty(i,{samples:t.points.map(e=>{let t=new X(e.vx,e.vy,e.vz);return{pos:new X(e.x,e.y,e.z).addScaledVector(t,n),vel:t,r:e.r,pt:e}})},n);if(!a)return;let{one:o,two:s,n:c,speed:l,t:u}=a,{pt:d}=s,f=oy(i,o,c),p=f.rot+(bv(d,c.x,c.y,c.z)?.rot||0);return{pt:d,hit:{...r.impact(e,d.material,l,d.mass/r.density(d.material),p),...f},machine:i,t:u}}(t,o,a,i),h.set(t,o),{...r,obstacles:o.points}):(h.delete(t),r)},apply:function(e,t){let r=h.get(e);if(!r)return;h.delete(e);for(let{pt:t,x:n,y:i,z:a,resident:o}of e.contacts||[]){if(o)continue;let e=r.sources[t.slot];e&&f.has(e.group)&&(e.group.asleep&&p9(e.group),fy(e,t,n,i,a))}e.contacts=null;let o=r.strike;if(!o)return;let{pt:s,machine:c,hit:l,t:u}=o,d=r.sources[s.slot];if(!f.has(d.group))return;let{nx:p,ny:m,nz:g,impulse:_}=l;y7(a,i,t,r.dt,e,l,function(r){e.crash||(r?(d.group.asleep&&p9(d.group),fy(d,s,-p*_,-m*_,-g*_),c.tr=ya(n,e),sy(c,l,u,n)):t(e,`pileup`,p,{...l,rider:d.owner||d.a,group:d.group}))})},debris:g,stains:l,dispose:function(){d();for(let e of p.keys())y(e);for(let e of f)e.scene?.close?.();f.clear(),m.clear()},setDevice:function(t){d(),e=t;for(let t of f){t.scene?.close?.(),t.scene=null;for(let n of t.riders){let t=n.crash;t.stopLiquid?.(),t.offerDrop=null,e&&c?.attach(t,n)}}},vehicle:e=>m.get(e)}}(o,c,e,F,l,d,s?.stats.physics,s,R),B=0,V=[],ee=e.checkpoints||[],H=0,U=0,te=0,ne=0,G=0,re=null;function ie(e){a?.(e)}function ae(){p.topSpeedMs=_c(hc(p.bike),p.ownedUpgrades.has(`exhaust`)),p.maxNitro=p.ownedUpgrades.has(`nitro`)?140:100}function oe(e,t){let n=S9[t];e.weapon=t,e.bike.handMass=n?.volume?l.density(n.matKey)*n.volume:0,e.bike.inertia=null}for(let e of[...T,...D])oe(e,e.weapon);function se(e,t=p){t.weapon!==e&&(t.snag=null,t.attackTimer=0,o4(t),oe(t,e),e===`chain`&&a4(t,1/60,null,c))}for(let[e,t]of T.entries()){let n=C[e].load;n?.luggage&&(t.inventory=ud(t,S9,l.density,e=>se(e,t)),t.inventory.restore(n))}let ce=ud(p,S9,l.density,se);if(r)for(let e of r){let{seat:t,name:n,model:r,profile:i,owned:a,load:o}=e,s=t===0?p:T[t+2];s!==p&&(s.bike=u(r),s.weapon=`fist`,s.color=hc(s.bike).color,Eo(s,i)),s.surfaceMatKey=ti,s.frictionCoeff=oi[ti],s.hasPuddle=!1,s.cash=250,s.lastPrizeCash=0,s.finishTimeS=s.finishPosition=0,s.seat=t,s.name=n,s.s=36-7*(t>>1),s.targetLane=s.lateral=t%2?-2:2,s.ownedUpgrades=new Set(a),s.topSpeedMs=_c(hc(s.bike),s.ownedUpgrades.has(`exhaust`)),s.nitro=s.maxNitro=s.ownedUpgrades.has(`nitro`)?140:100,s.inventory=s===p?ce:ud(s,S9,l.density,e=>se(e,s)),s.inventory.restore(o),O.set(t,s)}function le(e,t=`crash`,n=1,r){if(!v7(e))return;let i=r??{nx:0,nz:0,impulse:0,normalSpeed:0,energyJ:0},{energyJ:a}=i;i.mounted||C8(e,i,l),z.release(e,i),e.crash.originContact={cause:t,energyJ:a},e.crash.attachments.length||ue(e)}function ue(t){if(t.wipeoutTimer)return;let{cause:n,energyJ:r}=t.crash.originContact;if(t.wipeoutTimer=1,t.nitroActive=t.braking=!1,t.attackTimer=t.kickTimer=0,t.snag=null,o4(t),t===p){te++;let i=$(e,t.s,t.lateral);ie({kind:`wipeout`,posWorld:[i.x,i.y+t.yAir+.5,i.z],speedMs:t.speedMs,energyJ:r,cause:n})}else{re===t&&(re=null);let r=$(e,t.s,t.lateral);ie({kind:`rival_down`,cause:n,rival:t,posWorld:[r.x,r.y+.5,r.z]})}}function K(t){let n=t.crash;if(!n||!n.attachments.length||t.dead||t.wrecked)return;let r=function(e){let t=e.crash;if(!t.steps||!t.solvedTime)return;let{frame:n,pelvis:r,front:i,rear:a}=t.poses,o=n.pos.clone().sub(n.origin.clone().applyQuaternion(n.quat)),s=n.quat.clone().invert(),c=r.pos.clone().sub(o).applyQuaternion(s).sub(eu(e,void 0,!0).pelvis),l=gm(c),u=t.attachments.some(e=>!e.broken),d=xm(t,i)&&xm(t,a),f=!1,p=!1,m=!1;for(let e of t.parts)e.materialKey===`C50H80S`||e.car||e.strand||!xm(t,e)||(e.materialKey===`Ca10P6O26H2`?(f=!0,(e===r||e===t.poses.torso)&&(m=!0)):p=!0);if(t.contact={seated:l,attached:u,wheels:d,rider:f,core:m,shell:p},u&&l&&hm(c)&&d&&!f&&!p&&!t.separations.size&&!e.bike.damage.frontLost&&!e.bike.damage.rearLost)return{base:o,inv:s,offset:c}}(t);r&&!Tm(e,n)?(Sm(t,e,r),z.remove(t,!0),t.crash=null,t.wipeoutTimer=0):(n.contact?.core||n.contact&&!n.contact.seated&&!n.contact.attached)&&ue(t)}function q(e,t,n=!1){let r=n?2.5:t.reachLat,i=n?2.3:t.reachLong,a=[];if(e.yAir<1.35)for(let t of[p,...T,...D]){if(t===e||!v7(t))continue;let n=t.s-e.s,o=t.lateral-e.lateral;Math.abs(n)<=i&&Math.abs(o)<=r&&a.push({other:t,distance:n*n+o*o,side:o<0?-1:1})}a.sort((e,t)=>e.distance-t.distance);let o=n?`kickSide`:`attackSide`;if(e[n?`kickTimer`:`attackTimer`]=n?.32:.34,!a.length)return e[o]=n?1:-e[o],fe(e,null,t,n),{};for(let r of a){e[o]=r.side;let i=fe(e,r.other,t,n);if(i)return{tgt:r.other,result:i};if(t.id===`chain`)break}return e[o]=a[0].side,n||J(e,a[0].other,t),{}}function de(t,n,r,i){t===p&&(U++,re=n);let a=$(e,n.s,n.lateral);ie({kind:`melee_hit`,posWorld:[a.x,a.y+(i.snag?.35:1.1),a.z],matKey:r.matKey,metallic:c.getMaterialInfo(r.matKey).metallic>.5}),i.snag&&(t===p||n===p)&&ie({kind:`banner`,text:i.limb.toUpperCase()+` SPOKES`})}function J(e,t,n){e.aimLow=n.volume>0&&!!t&&Math.abs(e.lateral-t.lateral)<1.47&&Math.abs(Math.abs(e.s-t.s)-.69)<.37,e.swingRate=e.aimLow&&n.id===`chain`?.46:1,e.chainHit=!1}function fe(t,n,r,i=!1){if(i||J(t,n,r),!n||r.id===`chain`)return;let a=m5(e,t,n,l,c.getMaterialInfo(r.matKey),r,i);return a&&de(t,n,r,a),a}function pe(t,n,r){if(t.snag&&(!v7(t)||!v7(t.snag.target)||t.weapon===`fist`?t.snag=null:function(e,t,n,r){let{target:i,name:a,r:o,spoke:s,index:c,load:l}=e.snag,u=n5(t,e,i),d=i.bike[a],f=a===`front`,p=s-d.angle,m=al(f?i.bike.steer:0,rl(i.bike)),h=new X(0,o*Math.cos(p),o*Math.sin(p)),g=new X(0,h.z,-h.y).applyQuaternion(m),_=h.applyQuaternion(m).add(ul(i.bike,a)),v=c==null?eu(e,Ex)[e.attackSide<0?`L`:`R`].hand:e.chain.grip,y=c==null?e.weapon===`club`?.86:.67:(c+.5)*S2,b=u.local(v).sub(_),x=b.length()-y;b.normalize();let S=_.clone().sub(u.offset).applyQuaternion(u.rotation.clone().invert());if(c!=null){let t=e.chain.rings[c];t.push=S.clone().sub(t.pos).multiplyScalar(e.chain.mass/r).addScaledVector(t.vel,-e.chain.mass)}else e.snag.end=S;if(x<=0)return;let C=g.dot(b),w=u.drift.dot(b)-C*d.omega,T=Math.max(0,w+x/r)/(1/n.mass(e)+1/n.mass(i)+C*C/d.inertia),E=Math.min(T,l*r);d.omega+=C*E/d.inertia,l5(e,i,u,_,b.multiplyScalar(E),n,f?`axle`:!1),E<T&&f5(e)}(t,e,l,r)),t.weapon!==`chain`||!v7(t)){t.chain&&o4(t);return}let i=a4(t,r,o,c);if(!(t.snag||t.chainHit||!i.active||i.checked===i.version)){i.checked=i.version;for(let r of n){if(r===t||!v7(r)||Math.abs(r.s-t.s)>3.3||Math.abs(r.lateral-t.lateral)>3.1)continue;let n=p5(e,t,r,l,c.getMaterialInfo(`Fe`));if(n){t.chainHit=!0,de(t,r,S9.chain,n);break}}}}function me(e=p){if(e.withdrawn||e.dead||e.wrecked||e.busted)return e.finishPosition;let t=1;for(let n of[p,...T])n===e||n.dead||n.wrecked||n.withdrawn||n.busted||(e.finished?n.finished&&n.finishOrder<e.finishOrder&&(t+=1):(n.finished||n.s>e.s)&&(t+=1));return t}function he(t){t.finishOrder=++H,t.finishTimeS=B,t.finishPosition=me(t),t.lastPrizeCash=Math.round(e.prizeCash*Math.max(.15,(13-t.finishPosition)/12)),t.cash+=t.lastPrizeCash}function ge(){if(p.dead||p.finished||p.withdrawn)return;z.remove(p),p.crash=null,p.finished=!0,p.nitroActive=!1,p.braking=!1,p.wipeoutTimer=0,p.rollRad=0,he(p);let{finishPosition:e,lastPrizeCash:t}=p;ie({kind:`finish`,position:e,prize:t,finishTimeS:B}),ie({kind:`banner`,text:`FINISH #${e}! +$${t}`})}let _e,ve,ye=!1;function be(e){(ye=e)&&(y=0),g?.setPaused(e);for(let t of k.values())t.setPaused(e)}function xe(e,t={}){let n=Math.min(.05,Math.max(.001,e));if(!(v||ye)){if(ve)return ve.then(()=>xe(n,t));if(_e=t,_)y=Math.min(.075,y+n);else{if(!g&&!s?.stats.active||!v7(p)&&!(s?.stats.active&&M())){y=0;let e=z.inFlight()?z.finishStep().then(()=>{if(!v&&!ye)return Q(n,t)}):Q(n,t);return e&&(ve=e.finally(()=>{ve=null})),ve}return y+=n,_=!0,Se()}}}async function Z(t,n){let i=o,a=[...T,...D],u=v7(p)?[{rider:p,input:n}]:[];for(let e of a)j(e)&&v7(e)&&u.push({rider:e,input:x2(e)});let m=u.length;for(let e of a)!j(e)&&v7(e)&&u.push({rider:e,input:P(e,a)});for(let e of u)e.input=z.prepare(e.rider,e.input,t);let h=u.map(({rider:e})=>({lateral:e.lateralVel,speed:e.speedMs,front:e.bike.front.omega,rear:e.bike.rear.omega,steer:e.bike.steer,steerRate:e.bike.steerRate,pitchRate:e.bike.pitchRate,rollRate:e.bike.rollRate,yawRate:e.bike.yawRate})),_=s.run(e.id,t,f,u,async({state:n,input:r},i=0)=>{let a=function(e){if(e===p)return g;if(!o||!e||!O.has(e.seat))return null;if(!k.has(e)){let t=v9(o,c,e.bike);t.attach(e),k.set(e,t)}return k.get(e)}(u[i].rider);return n.bike=structuredClone(n.bike),a?.attach(n),n.landing=await c2(n,e,r,t,l,f,a),[n]},m),y=d.predict([p,...a],t,i),b=await _.catch(async e=>{throw await y,e}),x=await y;if(z.inFlight()&&await z.finishStep(),v||ye||i!==o||!r&&!v7(p))return;let S=new Set;for(let e=0;e<b.length;e++){let{rider:t}=u[e];if(!v7(t))continue;let{ownedUpgrades:n,maxNitro:r,landing:i,...a}=b[e];a.lateralVel+=t.lateralVel-h[e].lateral,a.speedMs+=t.speedMs-h[e].speed;for(let n of[`front`,`rear`])a.bike[n].omega+=t.bike[n].omega-h[e][n];for(let n of[`rollRate`,`yawRate`,`pitchRate`,`steer`,`steerRate`])a.bike[n]+=t.bike[n]-h[e][n];if(t.bike.packing!==a.bike.packing||t.bike.handMass!==a.bike.handMass){let{luggage:e,cargo:n,payload:r,packing:i,handMass:o}=t.bike;Object.assign(a.bike,{luggage:e,cargo:n,payload:r,packing:i,handMass:o,inertia:null})}Object.assign(t,a),z.apply(t,le),S.add(t)}await Q(t,n,u[0].rider===p?b[0].landing:void 0,S,x)}async function Se(){let e=o;try{for(;y>=1/120&&!ye&&!v&&(v7(p)||s?.stats.active&&M());){let t=1/60;y-=t;let n=_e;if(s?.stats.active)try{await Z(t,n);continue}catch(t){if(v||e!==o)return;if(t.localAxle)throw t.cause;s.recover?s.recover(t):(s.stats.error=String(t),s.dispose()),console.warn(`[road] Reverting to local dynamics`,t),g||x()}let[i,a]=await Promise.all([v7(p)?Ce(p,n,t,g):0,d.predict([p,...T,...D],t,e)]);!v&&e===o&&!ye&&(r||v7(p))&&await Q(t,n,i,void 0,a)}}catch(t){if(await h(e,t))return;!v&&e===o&&b(t)}finally{_=!1,v&&g?.dispose()}}function Ce(t,n,r,i){let a=c2(t,e,z.prepare(t,n,r),r,l,f,i),o=e=>(z.apply(t,le),e);return i?a.then(o):o(a)}function we(t){let n=t.bike.heading,r;if(t.crash){let{poses:e,road:i,startS:a,startX:o}=t.crash,{pos:s,quat:c}=e.frame,l=i?.mapped&&i.locate(s);r=l,t.s=l?l.s:a-s.z,t.lateral=l?l.lateral:o+s.x;let u=new X(0,0,-1).applyQuaternion(c);n=Math.atan2(u.x,-u.z)-(l?l.yaw:0)}z.remove(t,!0),t.crash=null,t.wipeoutTimer=0,t.rollRad=t.lateralVel=t.speedMs=t.yAir=t.vyAir=t.pitchRad=0;let i=t.bike;t.bike=u(i.model,i.damage),t.bike.physique=i.physique,t.bike.luggage=i.luggage,t.bike.handMass=i.handMass,nd(t.bike,i.cargo),t.bike.heading=n,r&&Object.assign(t.bike,{worldX:r.x,worldZ:r.z,lastS:t.s,lastLateral:t.lateral}),function(e,t,n){let r=ya(t,e),i=e.bike.heading+r.yaw,a=e.bike.front.arm-e.bike.rear.arm,o=Math.sin(i),s=-Math.cos(i),c=[];function l(e,t,n,i,o){if(Math.hypot(e.x-r.x,e.z-r.z)>2.4+a+1.8+o*n)return;let s=Math.cos(t),l=Math.sin(t);for(let t of i){let i=e.x+n*(s*t.x+l*t.z),o=e.z+n*(s*t.z-l*t.x),u=n*t.r;(i-r.x)**2+(o-r.z)**2>(2.4+u+a+1.8)**2||c.push({x:i,y:e.y+t.y*n,z:o,r:u})}}for(let e of t.stems?.values()??[])e.cloud&&l(e.origin,e.angle,e.scale,e.cloud,e.extent);for(let n of t.props??[]){if(n.broken||t.stems?.get(`P`+n.id)?.cloud||Math.abs(n.s-e.s)>8||Math.abs(n.lateral-e.lateral)>6)continue;let r=no(t,n);l(r.origin,r.angle,1,io(r),r.radius)}if(t.treeKind&&a7(t,e.s,e.lateral,7,(e,n,r,i,a,o,s)=>{t.stems?.get(s)?.cloud||l(o||$(t,e,n),a,i,xn(t.treeKind),1.4)},r),!c.length)return;let{samples:u}=ey(r,e,n);function d(e){let t=e.x-r.x,n=e.y-r.y,i=e.z-r.z;for(let e of c){let c=e.x-t,l=e.z-i;if(!((c-r.x)**2+(l-r.z)**2>(1.85+a+e.r)**2))for(let t of u){let r=t.r+e.r+.13,i=t.pos.x-c,u=t.pos.z-l,d=Math.max(0,Math.min(a,-i*o-u*s));if(i+=o*d,u+=s*d,i*i+u*u+(t.pos.y+n-e.y)**2<r*r)return!0}}return!1}if(d(r))for(let n of[.08,.16,.25,.36,.49,.64,.82,1.02,1.26,1.55,1.9,2.4])for(let a of[0,8,1,9,15,7,2,10,14,6,3,11,13,5,4,12]){let o=i+a*Math.PI/8,s=n*Math.cos(o),c=n*Math.sin(o),l=e.s+s*r.rightZ-c*r.rightX,u=e.lateral+s*r.rightX+c*r.rightZ,f=t.world?t.world.locate(r.x+s,r.z+c):$(t,l,u);if(!d(f)){e.s=t.world?f.s:l,e.lateral=t.world?f.lateral:u,e.bike.heading=i-f.yaw,t.world&&Object.assign(e.bike,{lastS:e.s,lastLateral:e.lateral,worldX:f.x,worldZ:f.z});return}}}(t,e,l),t===p?g?.attach(t):k.get(t)?.attach(t)}function Te(e){e.finishPosition=me(e),e.finishTimeS=B,e.finalDistance=e.s,e.busted=!0,e===p&&ie({kind:`banner`,text:`BUSTED! -$100 FINE`}),e.cash=Math.max(0,e.cash-100)}let Ee=t=>D.some(n=>v7(n)&&!j(n)&&N(n)===t&&function(e,t,n){if(!e.active||Math.hypot(e.speedMs,e.lateralVel)>2.2)return!1;let r=t.crash?.poses?.torso.vel;return(!r||r.length()<1.4)&&uo(n,e,t)<3.25}(n,t,e));function et(t){let n=t.crash;if(n&&!t.dead){if(n.trauma>=1||n.vitalLoss)t.wrecked||((t===p||j(t))&&(t.finishPosition=me(t)),t.finalDistance=t.s,t.finishTimeS=B),t.dead=!0;else if(!t.wrecked&&(n.atRest||n.coreStill>.28)){if(t.flooded=!!(n.atRest&&function(e,t){let n=t.poses?.frame;return!n||!Number.isFinite(Cm(e))?!1:wm(e,t,n.pos.clone().set(0,.82,-.12).sub(n.origin).applyQuaternion(n.quat).add(n.pos))>0}(e,n)),!t.flooded&&!n.separations.size&&!t.bike.damage.frontLost&&!t.bike.damage.rearLost)return;t.injured=n.separations.size>0,(t===p||j(t))&&(t.finishPosition=me(t)),t.wrecked=!0,(t===p||j(t))&&!t.injured&&(t.cash=Math.max(0,t.cash-120),t===p&&ie({kind:`banner`,text:t.flooded?`SUBMERGED · $120 TOW`:`BIKE TOTALED! −$120 TOW`})),t.finalDistance=t.s,t.finishTimeS=B}}}function Q(t,n,i,a,s){if(p.crash&&sb(p.crash,p.dead?{}:n),r)for(let e of O.values())j(e)&&e.crash&&sb(e.crash,e.dead?{}:x2(e));let c=z.advance(t,p,L);for(let e of[...T,...D])if(et(e),K(e),(e.crash?.settled||e.crash?.parked)&&!e.dead&&!e.wrecked&&(r||!p.dead)){let t=j(e)&&!e.role&&!e.finished&&!e.withdrawn&&Ee(e);we(e),t&&Te(e)}et(p),K(p);let u=p.dead||p.wrecked&&p.crash||p.busted;for(let e of[p,...T,...D])if(e.bike.scrape=null,e.thorns)for(let n of e.thorns)n.age+=t;(!u||r)&&(B+=t);for(let e of D)e.strobePhase+=t*11;p.attackTimer>0&&(p.attackTimer=Math.max(0,p.attackTimer-t*(p.swingRate||1))),p.kickTimer>0&&(p.kickTimer=Math.max(0,p.kickTimer-t));let f=$(e,p.s,p.lateral);if(p.surfaceMatKey=f.surfaceMatKey,p.hasPuddle=f.hasPuddle,!u){if(p.finished||p.wrecked)p.nitroActive=!1,p.speedMs*=Math.max(0,1-1.6*t),p.s=Math.min(e.lengthM,p.s+p.speedMs*t),p.wheelAngle+=p.speedMs/.34*t,p.rollRad*=.9,(p.yAir>0||p.vyAir>0)&&(p.vyAir-=14.2245*t,p.yAir+=p.vyAir*t,p.yAir<=0&&(p.yAir=0,p.vyAir=0));else if(p.crash||p.wipeoutTimer>0){let t=p.crash,n=!t||t.settled||t.parked;if(p.s>=e.lengthM-6)ge();else if(n){let t=Ee(p);we(p),p.finished||(p.s>=e.lengthM-6?ge():t&&Te(p))}}else if(!p.busted){let r=i??Ce(p,n,t);_7(p,e,l,d,le,t),r>4&&ie({kind:`landing_sparks`,posWorld:[f.x,f.y+.1,f.z]}),(p.nitroActive||p.hasPuddle&&p.speedMs>18&&!p.yAir)&&ie({kind:p.nitroActive?`nitro_plume`:`puddle_spray`,posWorld:[f.x-f.fwdX,f.y+(p.nitroActive?.4:.12),f.z-f.fwdZ],speedMs:p.speedMs});let a=ee[V.length];if(a&&!p.crash&&p.s>=a.station){let e=B,t={...a,time:e,elapsed:e-(V.at(-1)?.time??0)};V.push(t),ie({kind:`checkpoint`,split:t})}!p.finished&&p.s>=e.lengthM-6&&(!e.world||Math.abs(p.lateral)<=e.world.halfWidthAt(p.s,p.lateral))&&ge()}}let m=[...T,...D],h=null,g=11;for(let n of T){if(n.attackTimer>0&&(n.attackTimer=Math.max(0,n.attackTimer-t*(n.swingRate||1))),!v7(n)||(n.kickTimer>0&&(n.kickTimer=Math.max(0,n.kickTimer-t)),j(n)||(n.laneTimer-=t),!j(n)&&n.laneTimer<=0&&(n.laneTimer=1.8+w()*2.5,n.targetLane=(w()-.5)*((e.halfWidth??6.75)*1.45)),a?.has(n)||Ce(n,P(n,m),t),_7(n,e,l,d,le,t),!v7(n)))continue;!n.withdrawn&&!n.finished&&n.s>=e.lengthM-6&&(!j(n)||!e.world||Math.abs(n.lateral)<=e.world.halfWidthAt(n.s,n.lateral))&&(n.finished=!0,j(n)?he(n):(n.finishOrder=++H,n.finishTimeS=B,n.finishPosition=me(n)));let i=Math.abs(n.s-p.s);if(Math.abs(n.lateral-p.lateral),i<g&&(g=i,h=n),C7(p,n,l,le,e,t,d)&&ie({kind:`scrape_sparks`,posWorld:[f.x,f.y+.65,f.z],speedMs:22}),!v7(n)||j(n)||(n.attackCooldown-=t,n.snag||n.attackCooldown>0))continue;let o,s=1/0;for(let e of r?O.values():[p]){if(e.role||e.departed||e.withdrawn||!v7(e)||e.yAir>=1.35)continue;let t=Math.abs(n.s-e.s),r=Math.abs(n.lateral-e.lateral),i=t*t+r*r;t<2.6&&r<2.6&&i<s&&(o=e,s=i)}o&&(n.attackCooldown=2.4+w()*1.8,n.attackTimer=.34,n.attackSide=o.lateral>=n.lateral?1:-1,fe(n,o,S9[n.weapon]||S9.fist))}h&&g<12&&(re=h);for(let n of D){if(!v7(n))continue;n.kickTimer>0&&(n.kickTimer=Math.max(0,n.kickTimer-t)),n.attackTimer=Math.max(0,n.attackTimer-t*(n.swingRate||1)),a?.has(n)||Ce(n,P(n,m),t),_7(n,e,l,d,le,t),C7(p,n,l,le,e,t,d);let r=N(n);!j(n)&&v7(n)&&v7(r)&&fo(n,r,t,S9[n.weapon],fe)}for(let n=0;n<m.length;n++)for(let r=0;r<n;r++)C7(m[n],m[r],l,le,e,t,d);m.push(p);for(let e of m)pe(e,m,t);for(let n of m){if(!v7(n))continue;if(x7(n,e,l,le,d,t,o&&L),o&&v7(n)&&R?.mounted(n,t),!o)for(let r of e.props)r.broken||Math.abs(r.s-n.s)>4.2+Math.abs(n.speedMs)*t||Math.abs(r.lateral-n.lateral)>2.4+Math.abs(n.lateralVel)*t||S7(n,r,e,l,le,d,t)&&r.broken&&I(r,$(e,r.s,r.lateral),n.id);let{stopLoad:r,stopPitch:i}=n.bike;(r||i)&&d.contact(n,l7(n),e=>{e||le(n,`suspension`)})}let _=[];for(let n of F){if(n.wreckTimer>0){n.wreckTimer=Math.max(0,n.wreckTimer-t);continue}let r=z.approach(n);if(n.seat!=null){let i=O.get(n.seat),a=r&&z.vehicle(n);g2(n,x2(i),e,l,t,a?.vehicles?.get(n.id),a?.road),f2(i,e)}else if(!r){let r=0;if(e.world){let i=n.oncoming?-1:1,a=Math.min(Math.abs(n.cruise),e.world.advisory(n.s+.3*n.speedMs,i));n.speedMs+=i*Math.max(-5*t,Math.min(2*t,a-i*n.speedMs));let o=e.world.frame(n.s);n.s+=n.speedMs*t/Math.max(.5,1-n.lateral*o.curvature),r=la(e,n.s,n.oncoming)-la(e,o.s,n.oncoming)}else n.s+=n.speedMs*t;if(T7(n,e,l,t,r),e.lengthM>1e4&&Math.abs(n.s-p.s)>4800&&!m.some(e=>Math.abs(n.s-e.s)<640)&&E7(e,p,n.s)||n.s<20||n.s>e.lengthM-30){e9(n,F,m,p,e);continue}}_.push(n)}for(let n of _)for(let r of m){let i=z.vehicle(n)?.vehicles.get(n.id),a=w7(r,n,l,le,i,e,t,d);if(a?.energyJ>150&&Math.abs(n.s-p.s)<60){let t=$(e,n.s,n.lateral);ie({kind:`car_crash`,posWorld:[t.x,t.y+1,t.z],fwdWorld:[t.fwdX,0,t.fwdZ],speedMs:r.speedMs,energyJ:a.energyJ})}}let y=o,b=L.step(t,o),x=R?.step(t,o),S=b&&x?Promise.all([b,x]):b||x;function C(){if(v||y!==o)return;c?.();let e=d.finish(m,t,i===void 0?null:o,le,s);return e?e.then(E):E()}function E(){let e=p.bike.scrape;e&&e.slip>3&&e.impulse>0&&ie({kind:`scrape_sparks`,posWorld:[f.x,f.y+.085,f.z],speedMs:e.slip})}return S?S.then(C):C()}return{bank:c,track:e,raceSeed:i,player:p,rivals:T,cops:D,cop:D[0],drivers:O,respawn:function(t){if(r)return function(e,t,n){if(!t||!d2(t.role))return;let{seat:r,role:i,s:a,lateral:o}=t,s=e.drivers.get(r);if(!Number.isInteger(r)||!s||s.role||!Number.isFinite(a)||a<0||a>e.track.lengthM||!Number.isFinite(o)||Math.abs(o)>25)return;let c={seat:r,role:i,s:a,lateral:o,pursuit:!1,name:s.name,id:`relief-`+r,weapon:i===`cop`?`club`:`fist`,cash:s.cash,topSpeedMs:70,strobePhase:0,surfaceMatKey:ti,frictionCoeff:oi[ti],maxNitro:100,nitro:0,kickTimer:0,braking:!1},l=Object.assign(lo({},Ey)[0],c);if(Eo(l,s.profile),l.inventory=n(l),i===`cop`)e.cops.push(l);else{l.isCop=!1;let t={id:`sedan-`+r,kind:`sedan`,seat:r,s:a,lateral:o,speedMs:0,lateralVel:0,heading:0,steer:0,cruise:0,yawRate:0,wreckTimer:0,oncoming:!1,color:[8414154,3448231,0x9c4121,6446163][r]};e.traffic.push(t),l.car=t}return e.drivers.set(r,l),l}({drivers:O,track:e,traffic:F,cops:D},t,e=>(oe(e,e.weapon),ud(e,S9,l.density,t=>se(t,e))))},traffic:F,step:xe,setPaused:be,setDevice:function(e){if(!(v||e===o)){A(),o=e,g?.setPaused(!1),g?.dispose(),g=null,d.close(),d.prepare(e),L.close(),R?.close(),z.setDevice(e);for(let e of[p,...T])e.chain&&(e.chain.gpu?.dispose(),e.chain.gpu=null,e.chain.error=null);e&&(p.bike.solverError=null,x())}},plants:L,water:R,stains:z.stains,debris:z.debris,vehicleScene:z.vehicle,get raceTime(){return B},get solver(){return g||s?.gpuWorker&&s.stats.active?`ulg-ppf`:`reduced`},dispose(){v=!0,A();for(let e of[p,...T,...D])o4(e);be(!1),d.close(),L.close(),R?.close(),z.dispose(),_||g?.dispose()},triggerAttack:function(e=p){if(!v7(e)||e.snag||e.attackTimer>0)return{hit:!1};let t=S9[e.weapon],{tgt:n,result:r}=q(e,t);if(!r)return{hit:!1,weapon:t.id,pending:t.id===`chain`};if(n.attackTimer>0&&n.weapon!==`fist`&&t.id===`fist`){e.ownedUpgrades.add(n.weapon);let t=Object.keys(e.bike.cargo).find(t=>e.bike.cargo[t].id===n.weapon);if(t){let n={...e.bike.cargo};delete n[t],nd(e.bike,n)}oe(e,n.weapon),oe(n,`fist`),n.snag=null,o4(n),ne++,ie({kind:`banner`,text:`STOLE ${e.weapon.toUpperCase()}!`})}return{hit:!0,target:n.name,...r,weapon:t.id,stolen:ne}},triggerKick:function(e=p){if(!v7(e)||e.kickTimer>0)return{hit:!1};let{tgt:t,result:n}=q(e,S9.fist,!0);return n?{hit:!0,target:t.name,...n,shove:!0}:{hit:!1}},triggerCrashDemo:function(){if(!v7(p))return;let t=F.find(e=>e.kind===`van`&&e.oncoming&&!z.vehicle(e)),n;if(p.speedMs<20){let e=(20-p.speedMs)*Math.cos(p.bike.heading);for(let t of[p.bike.front,p.bike.rear])t.omega+=e/(t.rollingRadius||.34);p.speedMs=20}if(t){let e=(p.speedMs+22)/60,n=ns(t)+p.bike.front.arm+.34;Object.assign(t,{s:p.s+n-e*.2,lateral:p.lateral,speedMs:-22,wreckTimer:0})}if(t&&p.yAir<=1.3){if(!(n=w7(p,t,l,le,null,e)))return}else n=l.impact(p,`Fe`,42,.26),le(p,`impact test`,1,{...n,car:t,nx:0,nz:1});let r=$(e,p.s,p.lateral);ie({kind:`car_crash`,posWorld:[r.x,r.y+.9,r.z],speedMs:p.speedMs,energyJ:n.energyJ})},applyUpgrades:ae,buyUpgrade:function(e){if(e===`luggage`)return{ok:ce.change(!0),cash:p.cash};if(p.dead||p.wrecked||p.busted)return{ok:!1,reason:`Race ended`};let t=C9.find(t=>t.id===e);return t?t.kind===`weapon`&&ce.locked()?{ok:!1,reason:`Weapon in use`}:p.ownedUpgrades.has(t.id)?(t.kind===`weapon`&&ce.select(t.weaponId),{ok:!0,equipped:!0}):p.cash<t.cost?{ok:!1,reason:`Insufficient cash`}:(p.cash-=t.cost,p.ownedUpgrades.add(t.id),t.kind===`weapon`&&ce.select(t.weaponId),ae(),t.stat===`nitro`&&(p.nitro=Math.min(p.maxNitro,p.nitro+40)),{ok:!0,cash:p.cash,weapon:p.weapon}):{ok:!1,reason:`Unknown upgrade`}},inventory:ce,getPosition:me,getHudSnapshot:function(t=p){return{simTimeS:B,supportError:d.error,splits:V,nextGate:ee[V.length],speedMph:t.dead?0:Math.round(Math.hypot(t.speedMs,t.lateralVel)*2.23694),...t2(t.bike),position:me(t),totalRacers:T.length+1,distanceRemainMi:Math.max(0,(e.lengthM-(t.finalDistance??t.s))/1609.344),distanceM:t.finalDistance??t.s,nitroPct:Math.round(t.nitro/t.maxNitro*100),weapon:t.weapon,weaponLabel:(S9[t.weapon]||S9.fist).label,cash:t.cash,surfaceMatKey:t.surfaceMatKey,frictionCoeff:t.frictionCoeff,tireTempK:t.tireTempK,focusedRival:re?{name:re.name,visible:Math.abs(re.s-t.s)<12}:null,combatHits:U,wipeouts:te,stolenWeapons:ne,fenceBreaks:G,busted:t.busted,wrecked:t.wrecked,flooded:!!t.flooded,dead:t.dead,injured:!!t.injured,retirements:T.filter(e=>e.dead||e.wrecked).length,finished:t.finished,finishPosition:t.finishPosition,finishTimeS:t.finishTimeS,lastPrizeCash:t.lastPrizeCash}}}}var E9=e=>Math.round(Math.min(255,Math.max(0,e))),eS=e=>E9((e-dn)*64),tS=e=>e>0?Math.max(1,E9(255+9*Math.log2(e))):0,nS=e=>e?2**((e-255)/9):0;function rS(e,{ids:t,row:n}){if(e){for(let r of e.patches)t.includes(r.serial)&&r.serial!==n?.serial||e.patches.delete(r);n&&e.patches.add(n)}}function iS(e){return btoa(String.fromCharCode(...new Uint8Array(e.buffer)))}function aS(e,t,n){if(!(typeof e!=`string`||e.length>t))try{return new n(Uint8Array.from(atob(e),e=>e.charCodeAt(0)).buffer)}catch{}}var oS=e=>Number.isFinite(e)&&Math.abs(e)<2,sS=/^(?:torso|head|pelvis|neck|(?:arm|leg)[LR]|(?:fore|calf)[LR](?:Tip)?)$/,cS=e=>Math.round(e*1e3)/1e3,lS=new WeakMap,uS=new Map;function dS(e,t){if(!t)return;t.sea&&rS(e.water,t.sea);let{stem:n,wet:r,end:i}=t,a=e.stains;if(r&&i>(a.received??0)){let e=Math.max(a.received??0,i-r.length/11);for(let t=r.length-(i-e)*11;t<r.length;t+=11){let e=a.serial%s9*11;a.rows.set(r.subarray(t,t+11),e),a.serial++}a.received=i}if(!n)return;let{site:o,data:s,revision:c}=n,l=e.track.stems,u=l.get(o.id);if(!u){o.origin??=$(e.track,o.s,o.x);let t=o.fixture?to(o.fixture,o.normal):nr(e.track.treeKind,o.scale),n=t.points.map(e=>({r:e.radiusVis/o.scale}));u={...o,cloud:n,column:t,revision:0},l.set(o.id,u)}if(!(c<=u.revision)){u.revision=c,u.extent=0;for(let e=0;e<u.cloud.length;e++){let t=u.cloud[e];t.x=s[4*e]*.01,t.y=s[4*e+1]*.01,t.z=s[4*e+2]*.01,u.extent=Math.max(u.extent,Math.hypot(t.x,t.z)+t.r),t.group=s[4*e+3]>>1,t.cut=!!(s[4*e+3]&1)}}}var fS=`frame.nose.tail.slider.swingarm.front.rear.torso.pelvis.head.neck.armL.armR.foreL.foreR.foreLTip.foreRTip.legL.legR.calfL.calfR.calfLTip.calfRTip.pannierL.pannierR.topBox`.split(`.`),pS=84*fS.length,mS=new WeakMap,hS=new WeakMap,gS=new WeakMap,_S=e=>Math.min(65535,Math.round(e*1e6));function vS(e){if(!e)return``;let t=0;for(let n of fS)t+=e[n]?.removed||0;if(!t)return``;let n=mS.get(e);if(n?.total===t)return n.text;let r=new Uint8Array(pS),i=new DataView(r.buffer),a=0;for(let[t,n]of fS.entries()){let o=e[n]?.faces;if(o)for(let[s,c]of o.entries()){if(!c)continue;let o=_S(c.cut),l=_S(.25*c.depth);if(o||l){r[a]=t*6+s;for(let e=0;e<3;e++)r[a+1+e]=128+Math.round(127*c.axis.getComponent(e));i.setUint16(a+4,_S(c.cover),!0),i.setUint16(a+6,o,!0),i.setUint16(a+8,l,!0),i.setFloat32(a+10,e[n].removed,!0),a+=14}}}let o=btoa(String.fromCharCode(...r.subarray(0,a)));return mS.set(e,{total:t,text:o}),o}var yS=new X;function bS(e){if(typeof e!=`string`||e.length>4*Math.ceil(pS/3))return!1;if(!e)return;let t;try{t=Uint8Array.from(atob(e),e=>e.charCodeAt(0))}catch{return!1}if(!t.length||t.length>pS||t.length%14)return!1;let n=new DataView(t.buffer),r={},i=-1;for(let e=0;e<t.length;e+=14){let a=t[e];if(a<=i||a>=6*fS.length)return!1;i=a;let o=fS[Math.floor(a/6)],s=n.getUint16(e+4,!0)*1e-6,c=n.getUint16(e+6,!0)*1e-6,l=n.getUint16(e+8,!0)*4e-6;if(yS.set(t[e+1]-128,t[e+2]-128,t[e+3]-128),s>.004||c>s||c+l===0||Math.abs(yS.length()-127)>1)return!1;let u=n.getFloat32(e+10,!0);if(!(u>0&&u<.1))return!1;let d=r[o]??={faces:[],peak:0,removed:u};if(u!==d.removed)return!1;d.faces[a%6]={cover:s,cut:c,depth:l,axis:yS.clone().normalize()},d.peak=Math.max(d.peak,c+l)}return r}var xS=[`frame`,`nose`,`tail`],SS=new WeakMap;function CS(e){let t=SS.get(e);if(t)return t;let{field:n,direction:r}=e,i=Math.max(1e-6,...n.map(Math.abs)),a=``;for(let e of n)a+=String.fromCharCode(128+Math.round(127*e/i));return t=[r.toArray(),i,btoa(a)],SS.set(e,t),t}var wS=new X,TS=`s lateral speedMs lateralVel yAir vyAir rollRad pitchRad nitro tireTempK attackSide attackTimer swingRate kickSide kickTimer wipeoutTimer finishTimeS finishOrder finishPosition frictionCoeff cash lastPrizeCash`.split(` `),ES=[`width`,`leftReach`,`rightReach`,`leftY`,`rightY`],eC=`heave pitch heading steer steerRate rollRate yawRate pitchRate leanX leanY path crank gear worldX worldZ torque contactCount`.split(` `),tC=[`arm`,`travel`,`angle`,`omega`,`load`,`slip`],nC=[`lost`,`frontLost`,`rearLost`,`fork`,`engine`,`frame`],rC=[ti,`SiO2`,`H2O`],iC=`withdrawn hasPuddle braking nitroActive aimLow dead wrecked busted injured finished departed flooded`.split(` `),aC=[`s`,`lateral`,`speedMs`,`lateralVel`,`wreckTimer`,`heading`,`steer`,`yawRate`,`grip`,`frontSpin`,`rearSpin`,`frontOmega`,`rearOmega`,`braking`],oC=e=>Math.round((Number(e)||0)*1e3)/1e3,sC=(e,t)=>t.map(t=>oC(e[t])),cC=e=>Number.isFinite(e)&&Math.abs(e)<1e7,lC=(e,t)=>Array.isArray(e)&&e.length===t,uC=(e,t)=>lC(e,t.length)&&e.every(cC),dC=(e,t)=>t.reduce((t,n,r)=>t|(e[n]?1<<r:0),0),fC=[`x`,`y`,`z`],pC=()=>({pos:new X,quat:new Y}),mC=e=>[oC(e.pos.x),oC(e.pos.y),oC(e.pos.z),oC(e.quat.x),oC(e.quat.y),oC(e.quat.z),oC(e.quat.w)],hC=e=>lC(e,7)&&e.every(cC)&&Math.abs(Math.hypot(...e.slice(3))-1)<.01,gC=e=>Array.isArray(e)&&e.length<=72&&e.every(e=>typeof e==`string`&&/^[\w-]{1,36}$/.test(e));function _C(e,t,n,r){e.pos.fromArray(t),e.quat.fromArray(t,3).normalize(),n&&r>0&&(e.pos.lerp(vC.fromArray(n),r),e.quat.slerp(yC.fromArray(n,3).normalize(),r))}var vC=new X,yC=new Y,bC=new Set([`braking`,`gear`,`contactCount`,`finishOrder`,`finishPosition`,`attackSide`,`kickSide`]);function xC(e,t,n,r,i){for(let a=0;a<t.length;a++){let o=t[a],s=r?r[a]-n[a]:0,c=o===`heading`||o===`angle`;e[o]=bC.has(o)?n[a]:n[a]+i*(c?Math.atan2(Math.sin(s),Math.cos(s)):s)}}var SC=new X;function CC(e){let t=e.bike;return[sC(e,TS),sC(t,eC),sC(t.front,tC),sC(t.rear,tC),sC(t.damage,nC),dC(e,iC),e.weapon,+!!t.ready,function(e){if(!e)return null;let t=e.parts.filter(e=>!e.car&&!e.strand);return{patch:[oC(e.startS),oC(e.startX),oC(e.trauma),e.steps||0,+!!e.settled],origin:e.road?.mapped?sC(e.road.origin,fC):null,names:t.map(e=>e.name),transforms:t.map(mC),sets:[e.riderHits,e.hitCars,e.separations,e.injuries,e.wounds].map(e=>[...e]),drops:e.drops?.slice(0,64).map(e=>sC(e,fC))||[],strand:e.strand?[e.strand.source.name,Array.from({length:f4},(t,n)=>sC(S4(e.strand,n,SC),fC))]:null,loops:e.loops?.map(e=>Array.from({length:e.segments.length+1},(t,n)=>sC(S4(e,n,SC),fC))),broken:e.links.map(e=>+!!e.broken)}}(e.crash),e.chain?[sC(e.chain.grip,fC),e.chain.rings.map(mC)]:null,ed(t).map(e=>t.cargo?.[e]?.id||``),e.finalDistance??null,Math.max(0,rC.indexOf(e.surfaceMatKey)),t.feet?sC(t.feet,ES):null,e.thorns?.length?e.thorns.map(e=>[e.name,e.count,cS(e.depth),cS(e.length),cS(Math.min(20,e.age)),...e.offset.toArray().map(cS),...e.axis.toArray().map(cS)]):null]}var wC=e=>[e.player,...e.rivals,...e.cops];function TC(e){return[e.owner,e.name,mC(e),sC(e.origin,fC),oC(e.startS),oC(e.startX),e.road?.mapped?sC(e.road.origin,fC):null]}function EC(e){return lC(e,2)&&uC(e[0],aC)&&(e[1]===null||lC(e[1],4)&&hC(e[1][0])&&uC(e[1][1],fC)&&cC(e[1][2])&&(e[1][3]===null||uC(e[1][3],fC)))}function ew(e,t,n=[0,0,0,0]){return{round:t,inputs:n,time:oC(e.raceTime),riders:wC(e).map(CC),cars:e.traffic.map(t=>function(e,t){let n=e.vehicleScene(t),r=n?.vehicles.get(t.id);return[sC(t,aC),r?[mC(r),sC(r.origin,fC),oC(n.startS),n.road?.mapped?sC(n.road.origin,fC):null]:null]}(e,t)),pieces:e.debris.slice(0,80).map(TC),effects:function(e){let t=lS.get(e);t||lS.set(e,t={time:0,index:0,last:0,repeats:0,rows:null});let{serial:n,rows:r}=e.stains;if(n!==t.last){let e=Math.min(n,128,Math.max(32,2*(n-t.last))),i=new Float32Array(e*11),a=(n-e)%s9;i.set(r.subarray(a*11,(a+e)*11)),a+e>8192&&i.set(r.subarray(0,(a+e-s9)*11),(s9-a)*11),t.rows=[n,iS(i)],t.last=n,t.repeats=3}let i=t.repeats>0?t.rows:null;t.repeats&&t.repeats--;let a=e.track.stems,o=null;if(a?.size&&e.raceTime>=t.time){let n=Array.from(a.values()).filter(e=>e.cloud),r=n.filter(e=>e.session);r.length&&t.index%5!=4&&n.splice(0,n.length,...r);let i=n[t.index++%n.length];if(i){let n=new Int16Array(4*i.cloud.length);for(let e=0;e<i.cloud.length;e++){let t=i.cloud[e];for(let[r,i]of[t.x,t.y,t.z].entries())n[4*e+r]=Math.min(32767,Math.max(-32767,Math.round(i*100)));n[4*e+3]=t.group*2+Number(t.cut)}o=[i.id,i.revision,iS(n)],t.time=e.raceTime+(r.length?1/18:.35)}}let s=function(e,t){if(!e?.patches.size&&!t.wet)return;let n=[...e.patches].filter(e=>e.columns).slice(-12);if(!n.length)return t.wet>0?(t.wet--,[]):void 0;t.wet=4,t.indexSea=(t.indexSea??0)+1;let r=n[(t.indexSea-1)%n.length];return[n.map(e=>e.serial),r.serial,r.x,r.z,function(e){let t=[];for(let n=0;n<1024;n++){let r=8*n,i=e[r]*1e7+e[r+4]*1e5+Math.abs(e[r+3])*52;i>.8&&t.push({score:i,i:n})}t.sort((e,t)=>t.score-e.score);let n=Math.min(t.length,96),r=new Uint8Array(n*10);for(let i=0;i<n;i++){let n=t[i].i,a=n*8,o=i*10;r[o]=n&255,r[o+1]=n>>8;for(let t of[0,1]){let n=a+4*t,i=o+2+t*4,s=e[n];if(s>0){let t=e[n+1]/s;r[i]=tS(s),r[i+1]=eS(t),r[i+2]=E9(Math.sqrt(Math.max(0,e[n+2]/s-t*t))*100)}}r[o+5]=E9(Math.abs(e[a+3])*255),r[o+9]=tS(e[a+7])}return btoa(String.fromCharCode(...r))}(r.columns)]}(e.water,t);return s?[i,o,s]:i||o?[i,o]:null}(e),wear:function(e){let t=e.map(()=>null),n=gS.get(e[0])||0,r=0;for(let i=0;i<e.length;i++){let a=(n+i)%e.length,o=e[a],s=vS(o.crash?.wear??o.wear);if((r+=s.length)>5936){gS.set(e[0],a);break}t[a]=s}return t}(wC(e)),fields:function(e,t){let n=[];for(let[t,r]of e.entries()){for(let e of xS){let i=r.dents?.[e];i?.direction&&i.field?.length===245&&n.push([t,e,null,...CS(i)])}let e=r.crash;if(e?.mpm?.regions)for(let[r,i]of Object.entries(e.mpm.regions))!xS.includes(r)&&e.poses[r]&&i.direction&&i.field?.length===245&&n.push([t,r,Math.round(e.startS*1e3)/1e3,...CS(i)])}if(n.length<=6)return n;let r=Math.round(t*19)%n.length;return Array.from({length:6},(e,t)=>n[(t+r)%n.length])}(wC(e),e.raceTime),props:e.track.props.flatMap((e,t)=>e.broken?[t]:[]).slice(-1024)}}var tw=(e,t)=>function(e,t,n,r){if(!e||typeof e.model!=`string`||!Object.hasOwn(mc,e.model))return null;let{model:i}=e,a=r.map(e=>e.id).filter(t=>Array.isArray(e.owned)&&e.owned.includes(t));Tu(i)&&Array.isArray(e.owned)&&e.owned.includes(`luggage:`+i)&&a.push(`luggage:`+i);let o=e.load||{},s={},c=e=>typeof e==`string`&&a.includes(e)&&Object.hasOwn(n,e),l=c(o.weapon)?o.weapon:`fist`;for(let e of Cu(i)){let t=o.cargo?.[e];c(t)&&t!==l&&!Object.values(s).includes(t)&&(s[e]=t)}let u=Number.isInteger(o.lost)?o.lost&15:0;return{seat:t,name:y2(e.name,t),profile:_o(e.profile),model:i,owned:a,load:{weapon:l,luggage:o.luggage===!0,lost:u,cargo:s}}}(e,t,S9,C9),nw={throttle:0,brake:1,steer:0,leanX:0,leanY:0};function rw({seat:e,round:t,grid:n,track:r,room:i},{compute:a,device:o,bank:s,event:c,send:l,rebind:u=()=>{}}){let d=e===0,f=T9(fa(r),{grid:n,raceSeed:((parseInt(i?.slice(0,8),16)||0)^Math.imul(t,0x9e3779b1))>>>0,model:n[0].model,profile:n[0].profile,device:d?o:null,bank:s,compute:d?a:null,onEvent:e=>{d&&c(e)}});f.player.color=hc(f.player.bike).color;let p=d?null:function(e,t){let n=y9(e.bank),r=[],i=-1,a=0,o=18,s=2,c=-1/0,l=new Map;return{push:function(n,a=performance.now()){let c=wC(e),l=e.track.world;if(!n||n.round!==t||!cC(n.time)||n.time<i||!lC(n.inputs,4)||!n.inputs.every(e=>Number.isSafeInteger(e)&&e>=0)||!lC(n.riders,c.length)||!n.riders.every(e=>{var t,n;return(lC(e,14)||lC(e,15)&&((t=e[14])===null||Array.isArray(t)&&t.length<=24&&t.every(e=>Array.isArray(e)&&e.length===11&&typeof e[0]==`string`&&sS.test(e[0])&&Number.isInteger(e[1])&&e[1]>0&&e[1]<=7&&e[2]>0&&e[2]<.04&&e[3]>0&&e[3]<.11&&Number.isFinite(e[4])&&e[4]>=0&&e[4]<=20&&e.slice(2,4).every(oS)&&e.slice(5).every(oS)&&Math.abs(Math.hypot(e[8],e[9],e[10])-1)<.01)))&&(e[13]===null||uC(e[13],ES))&&Number.isInteger(e[12])&&rC[e[12]]!==void 0&&uC(e[0],TS)&&uC(e[1],eC)&&uC(e[2],tC)&&uC(e[3],tC)&&uC(e[4],nC)&&Number.isSafeInteger(e[5])&&typeof e[6]==`string`&&Object.hasOwn(S9,e[6])&&(e[7]===0||e[7]===1)&&((n=e[8])===null||n&&lC(n.patch,5)&&n.patch.every(cC)&&(n.origin===null||uC(n.origin,fC))&&gC(n.names)&&lC(n.transforms,n.names.length)&&n.transforms.every(hC)&&Array.isArray(n.drops)&&n.drops.length<=64&&n.drops.every(e=>uC(e,fC))&&(n.strand===null||lC(n.strand,2)&&[`pelvis`,`torso`].includes(n.strand[0])&&lC(n.strand[1],f4)&&n.strand[1].every(e=>uC(e,fC)))&&(n.loops===void 0||Array.isArray(n.loops)&&n.loops.length<=_4.length&&n.loops.every((e,t)=>lC(e,_4[t]+1)&&e.every(e=>uC(e,fC))))&&lC(n.sets,5)&&n.sets.every(gC)&&Array.isArray(n.broken)&&n.broken.length<=256&&n.broken.every(e=>e===0||e===1))&&(e[9]===null||lC(e[9],2)&&uC(e[9][0],fC)&&lC(e[9][1],16)&&e[9][1].every(hC))&&Array.isArray(e[10])&&e[10].length<=3&&e[10].every(e=>e===``||typeof e==`string`&&Object.hasOwn(S9,e))&&(e[11]===null||cC(e[11]))&&(!e[8]?.origin||l)})||!function(e,t){return Array.isArray(e)&&e.length<=6&&e.every(e=>{if(!Array.isArray(e)||e.length!==6)return!1;let[n,r,i,a,o,s]=e;return Number.isInteger(n)&&n>=0&&n<t&&typeof r==`string`&&/^[a-zA-Z][a-zA-Z0-9]{0,18}$/.test(r)&&(xS.includes(r)?i===null:Number.isFinite(i))&&Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)&&Math.abs(Math.hypot(...a)-1)<.02&&Number.isFinite(o)&&o>0&&o<10&&typeof s==`string`&&/^[A-Za-z0-9+/]{327}=$/.test(s)})}(n.fields,c.length)||!Array.isArray(n.pieces)||n.pieces.length>80||!n.pieces.every(e=>function(e,t,n){return lC(e,7)&&t.some(t=>t.id===e[0])&&typeof e[1]==`string`&&Object.hasOwn(bu,e[1])&&hC(e[2])&&uC(e[3],fC)&&cC(e[4])&&cC(e[5])&&(e[6]===null||n&&uC(e[6],fC))}(e,c,l))||!lC(n.cars,e.traffic.length)||!n.cars.every(EC)||!Array.isArray(n.props)||n.props.length>1024||!n.props.every(t=>Number.isInteger(t)&&t>=0&&t<e.track.props.length))return!1;let u=function(e,t){if(e==null)return null;if(!Array.isArray(e)||e.length!==2&&e.length!==3)return!1;let[n,r]=e,i={};if(e.length===3&&(i.sea=function(e,t){if(!Number.isFinite(Cm(t))||!Array.isArray(e))return!1;if(!e.length)return{ids:[]};let[n,r,i,a,o]=e,s;if(e.length!==5||!Array.isArray(n)||n.length>12||!n.every(e=>Number.isSafeInteger(e)&&e>0)||!n.includes(r)||!Number.isFinite(i)||!Number.isFinite(a)||Math.max(Math.abs(i),Math.abs(a))>1e7||typeof o!=`string`||o.length>1280)return!1;try{s=Uint8Array.from(atob(o),e=>e.charCodeAt(0))}catch{return!1}if(s.length%10)return!1;let c=new Float32Array(8192);for(let e=0;e<s.length;e+=10){let t=s[e]+256*s[e+1],n=t*8;if(t>=1024)return!1;for(let t of[0,1]){let r=e+2+4*t,i=n+4*t,a=nS(s[r]),o=dn+s[r+1]/64,l=s[r+2]*.01;c[i]=a,c[i+1]=o*a,c[i+2]=a*(o*o+l*l)}c[n+3]=s[e+5]/255,c[n+7]=nS(s[e+9])}return{ids:n,row:{x:i,z:a,serial:r,columns:c}}}(e[2],t),!i.sea))return!1;if(n!==null){if(!Array.isArray(n)||n.length!==2||!Number.isSafeInteger(n[0])||n[0]<1)return!1;let e=aS(n[1],7600,Float32Array);if(!e?.length||e.length%11||e.length>Math.min(n[0],128)*11)return!1;for(let t=0;t<e.length;t+=11){for(let n=0;n<11;n++)if(!(Math.abs(e[t+n])<1e7))return!1;if(e[t+6]<0||e[t+6]>2||e[t+7]<0||e[t+7]>2||Math.abs(e[t+8])>128||Math.abs(e[t+9])>128||e[t+10]<0||e[t+10]>1)return!1}i.end=n[0],i.wet=e}if(r!==null){if(!Array.isArray(r)||r.length!==3||!Number.isSafeInteger(r[1])||r[1]<1)return!1;let e=r[0],n=typeof e==`string`&&/^P[1-9]\d{0,5}$/.test(e)&&t.props?.find(t=>`P`+t.id===e),a=n?no(t,n):function(e,t){if(typeof t!=`string`||!/^-?\d{1,6},-?\d{1,6}$/.test(t))return;let[n,r]=t.split(`,`).map(Number),i=i7(e),a={x:(n+.5)*i,z:(r+.5)*i},o=Math.sign(r)*(13+(Math.abs(r)-.5)*i),s;return a7(e,a.x,o,i*.51,(e,n,r,i,a,o,c)=>{t===c&&(s={id:t,s:e,x:n,radius:r,scale:i,angle:a,origin:o})},a),s}(t,e);if(!a)return!1;let o=aS(r[2],5100,Int16Array),s=a.fixture??t.treeKind;if(uS.has(s)||uS.set(s,(n?Ea(s):nr(s)).points.length),o?.length!==uS.get(s)*4)return!1;for(let e=3;e<o.length;e+=4)if(o[e]<0||o[e]>=o.length/2)return!1;i.stem={site:a,data:o,revision:r[1]}}return i}(n.effects,e.track);if(u===!1)return!1;let d=n.wear===void 0?[]:function(e,t){if(!Array.isArray(e)||e.length!==t.length)return!1;let n=0,r=[];for(let[i,a]of e.entries()){if(a===null)continue;if(typeof a!=`string`||(n+=a.length)>5936)return!1;let e=t[i],o=hS.get(e);if(o?.text!==a){let t=bS(a);if(t===!1)return!1;o={text:a,wear:t,i},hS.set(e,o)}r.push(o)}return r}(n.wear,c);if(d===!1)return!1;if(n.time===i)return!0;if(i=n.time,r.length){let e=a-r.at(-1).now,t=Math.max(-24,Math.min(35,e-o));o+=.16*t,s+=.13*(Math.abs(t)-s)}return r.push({f:n,now:a,effects:u,wear:d}),r.length>5&&dS(e,r.shift().effects),!0},render:function(t=performance.now()){if(!r.length)return;let i=Math.min(54,Math.max(16,o+.65*s)),u=c=Math.max(c,t-i);for(;r.length>1&&r[1].now<=u;)dS(e,r.shift().effects);dS(e,r[0].effects),r[0].effects=null;let[{f:d,now:f},p]=r,m=p?.f,h=p?Math.max(0,Math.min(1,(u-f)/Math.max(1,p.now-f))):0;a=d.time+h*((m?.time??d.time)-d.time);for(let t of d.props)e.track.props[t].broken=!0;let g=wC(e);return g.forEach((t,r)=>function(e,t,n,r,i,a){let o=e.bike;if(Math.abs(t[0][0]-(n?.[0][0]??0))>20&&(r=0),xC(e,TS,t[0],n?.[0],r),xC(o,eC,t[1],n?.[1],r),t[13]?xC(o.feet??={},ES,t[13],n?.[13],r):o.feet=null,xC(o.front,tC,t[2],n?.[2],r),xC(o.rear,tC,t[3],n?.[3],r),xC(o.damage,nC,t[4],null,0),iC.forEach((n,r)=>{e[n]=!!(t[5]&1<<r)}),e.surfaceMatKey=rC[t[12]],e.weapon=t[6],o.ready=!!t[7],o.lastS=o.ready?e.s:void 0,o.lastLateral=o.ready?e.lateral:void 0,e.finalDistance=t[11]??void 0,function(e,t){if(!t&&!e.thorns)return;let n=e.thorns??=[];n.length=t?.length||0;for(let e=0;e<n.length;e++){let r=t[e],i=n[e];(!i||i.name!==r[0]||i.count!==r[1]||i.age>r[4])&&(i=n[e]={name:r[0],count:r[1],depth:r[2],length:r[3],offset:new X().fromArray(r,5),axis:new X().fromArray(r,8).normalize()}),i.age=r[4]}}(e,t[14]),function(e,t,n,r,i,a){if(!t){e.crash=null;return}let[o,s,c,l,u]=t.patch;if(!e.crash||e.crash.startS!==o||e.crash.startX!==s){let{damage:n}=e.bike,{lost:r}=n;for(let e of t.names)Object.hasOwn(bu,e)&&(n.lost&=~bu[e].bit);try{e.crash=w8(e,{nx:0,nz:0,impulse:0},a)}finally{n.lost=r}let c=t.origin?n9(i.track,new X().fromArray(t.origin)):o3({startS:o,startX:s},i.track);Object.assign(e.crash,{startS:o,startX:s,road:c,backend:`peercompute-host`})}let d=e.crash;if((n?.patch[0]!==o||n?.patch[1]!==s)&&(n=null),d.drops||=[],t.drops.forEach((e,t)=>xC(d.drops[t]||=new X,fC,e,n?.drops[t],r)),d.drops.length=t.drops.length,t.strand){let[e,i]=t.strand;d.strand||={source:d.poses[e],segments:Array(f4-1),points:i.map(()=>new X)},i.forEach((e,t)=>xC(d.strand.points[t],fC,e,n?.strand?.[1][t],r))}if(t.loops){d.loops??=[];for(let[e,i]of t.loops.entries()){let t=d.loops[e]??={source:d.poses.torso,segments:Array(_4[e]),points:i.map(()=>new X)};i.forEach((i,a)=>xC(t.points[a],fC,i,n?.loops?.[e]?.[a],r))}d.loops.length=t.loops.length}else d.loops=void 0;d.steps=l,d.trauma=c,d.settled=!!u;for(let e=0;e<t.names.length;e++){let i=t.names[e];Object.hasOwn(d.poses,i)&&_C(d.poses[i],t.transforms[e],n?.names[e]===i?n.transforms[e]:null,r)}[d.riderHits,d.hitCars,d.separations,d.injuries,d.wounds]=t.sets.map(e=>new Set(e));for(let[e,n]of d.links.entries())n.broken=!!t.broken[e]}(e,t[8],n?.[8],r,i,a),t[9]){let i=e.chain||={grip:new X,rings:Array.from({length:16},pC)};i.grip.fromArray(t[9][0]),i.rings.forEach((e,i)=>_C(e,t[9][1][i],n?.[9]?.[1][i],r))}else e.chain&&o4(e);let s=t[10].join(`/`)+`:`+o.damage.lost;if(o.remotePacking!==s){let e={};ed(o).forEach((n,r)=>{let i=t[10][r];if(!i)return;let o=S9[i];e[n]={id:i,mass:a.density(o.matKey)*o.volume}}),nd(o,e),o.remotePacking=s}}(t,d.riders[r],m?.riders[r],h,e,n)),function(e,t){for(let[n,r,i,a,o,s]of e){let e=t[n],c=e.crash;if(i!==null&&(i!==c?.startS||!Object.hasOwn(c.poses,r)))continue;let l=(i===null?e.dents:c?.mpm?.regions)?.[r];if(l?.data===s&&l.range===o&&l.direction.equals(wS.fromArray(a)))continue;let u=Float32Array.from(atob(s),e=>(e.charCodeAt(0)-128)*o/127),d={data:s,name:r,range:o,field:u,direction:new X().fromArray(a),peak:Math.max(...u)};if(i===null&&(e.dents={...e.dents,[r]:d}),c){c.dents=e.dents;let t={...c.mpm?.regions,[r]:d};c.mpm={regions:t,count:Object.keys(t).length*245}}}}(d.fields,g),function(e,t){for(let{wear:n,i:r}of e){let e=t[r];e.wear=n,e.crash&&(e.crash.wear=n)}}(r[0].wear,g),d.pieces.forEach((t,n)=>function(e,t,n,r,i){let a=e.debris[n];a||(a=e.debris[n]={...pC(),owner:t[0],name:t[1],origin:new X().fromArray(t[3]),startS:t[4],startX:t[5]},a.road=t[6]?n9(e.track,new X().fromArray(t[6])):o3(a,e.track)),_C(a,t[2],r?.[2],i)}(e,t,n,m?.pieces[n],h)),e.traffic.forEach((t,n)=>{let[r,i]=d.cars[n],a=m?.cars[n];if(xC(t,aC,r,a?.[0],a&&Math.abs(r[0]-a[0][0])<15?h:0),t.seat!=null&&f2(e.drivers.get(t.seat),e.track),!i){l.delete(t);return}let o=l.get(t);if(!o||o.startS!==i[2]){let n={...pC(),origin:new X().fromArray(i[1])},r=i[3]?{mapped:!0,origin:new X().fromArray(i[3])}:o3({startS:i[2],startX:0},e.track);o={startS:i[2],vehicles:new Map([[t.id,n]]),road:r},l.set(t,o)}_C(o.vehicles.get(t.id),i[0],a?.[1]?.[0],h)}),d.inputs},clear:function(){r=[],c=-1/0,i=-1},vehicleScene:e=>l.get(e),get time(){return a}}}(f,t),m=f.drivers.get(e),h,g=!0,_=nw,v=!1,y=new Map(f.drivers),b=[f.player,...f.rivals].filter(e=>e!==m),x=[...f.cops],S=m;function C(t){let n=f.respawn(t);return n?(p?.clear(),t.seat===e&&(m=n,_=nw,b=[f.player,...f.rivals]),x=f.cops.filter(e=>e!==m),g=!0,u(t),!0):!1}let w=new Set(n.map(e=>e.seat)),T={accepted:0,packets:0,samples:0},E=new Float64Array(128),D=[0,0,0,0],O=0,k=0,A=[0,0,0,0];function j(e,n){let r=f.drivers.get(e);return!d||!v||!r||r.departed||!w.has(e)?!1:n===`withdraw`?function(e){if(!d||!v||!w.has(e))return!1;let t=f.drivers.get(e);return!t||t.role||u2(t)||t.departed||t.finished?!1:(t.finishPosition=f.getPosition(t),t.finishTimeS=f.raceTime,t.finalDistance=t.s,t.withdrawn=!0,t.controls=nw,g=!0,!0)}(e):n===`cop`||n===`car`?function(e,n){if(!d||!v||!w.has(e))return!1;let r=function(e,t,n){let{player:r,rivals:i,cops:a,traffic:o,track:s}=e,c=e.drivers.get(t);if(!d2(n)||!u2(c)||c.departed)return;let l=[r,...i],u=l.filter(e=>!e.finished&&!u2(e)&&!e.departed&&!e.crash);if(!u.length)return;let d=Math.max(...u.map(e=>e.s)),f=s.lengthM-6;if(f-d<2)return;let p=[...l,...a,...o,...s.props.filter(e=>!e.broken)].map(e=>{let t=$(s,e.s,e.lateral),n=e.speedMs||0,r=e.lateralVel||0;return{x:t.x,z:t.z,y:t.y,vx:t.fwdX*n+t.rightX*r,vz:t.fwdZ*n+t.rightZ*r,gap:e.bike?5.6:e.cruise===void 0?3.5:7}});for(let e of s.stems?.values()??[]){if(!e.cloud)continue;let t=Math.sin(e.angle),n=Math.cos(e.angle);for(let r of e.cloud){let{vx:i=0,vz:a=0}=r;p.push({x:e.origin.x+e.scale*(r.x*n+r.z*t),z:e.origin.z+e.scale*(r.z*n-r.x*t),y:e.origin.y+e.scale*r.y,vx:i*n+a*t,vz:a*n-i*t,gap:2.75+r.r*e.scale})}}let m=Math.min(f-.1,d+Math.max(52,...u.map(e=>e.speedMs*2.8)));for(let e of[1,-1])for(let r=0;r<46;r++){let i=m+r*e*8;if(i>f-.1||i<d+1.9)break;for(let e of[!1,!0]){let r=la(s,i,e),a=$(s,i,r);if(p.every(e=>{if(Math.abs(a.y-e.y)>4)return!0;let t=a.x-e.x,n=a.z-e.z,r=Math.min(1,Math.max(0,(t*e.vx+n*e.vz)/(e.vx*e.vx+e.vz*e.vz+.001)));return Math.hypot(t-r*e.vx,n-r*e.vz)>e.gap}))return{seat:t,role:n,s:i,lateral:r}}}}(f,e,n);return!r||!C(r)?!1:(l({k:`vehicle`,round:t,slot:r}),!0)}(e,n):r.car||u2(r)||r.finished?!1:n===`attack`?f.triggerAttack(r):n===`kick`?f.triggerKick(r):n===`swap`&&r.inventory?.cycle()}function M(e){return v?d?j(0,e):(l({k:`action`,round:t,what:e}),!0):!1}let N={...f,online:!0,get player(){return m},get rivals(){return b},get cops(){return x},get origin(){return S},get role(){return m.role||`rider`},get raceTime(){return p?.time??f.raceTime},get solver(){return d?f.solver:`peercompute-host`},get inventory(){return m.inventory},getHudSnapshot(){let e=f.getHudSnapshot(m);return e.simTimeS=this.raceTime,m.role&&(e.position=`—`,e.weaponLabel=m.car?`Sedan`:`Patrol`),m.car&&(e.nitroPct=0),e.focusedRival=null,e},getPosition:()=>f.getPosition(m),vehicleScene:d?f.vehicleScene:p.vehicleScene,triggerAttack:()=>M(`attack`),triggerKick:()=>M(`kick`),triggerCrashDemo:()=>{d&&v&&f.triggerCrashDemo()},buyUpgrade:()=>({ok:!1,reason:`Return to solo to change your bike`}),setDevice:e=>{d&&f.setDevice(e)},async step(e,t){if(v&&(_=m.withdrawn?nw:b2(t)||nw,d)){m!==S&&(m.controls=_,m.received=performance.now());let n=D.slice();await f.step(e,m===S&&!S.withdrawn?t:nw),A=n,g=!0}}};return{sim:f,view:N,round:t,mounts:y,stats:T,receive:function(e,n){if(!v||!n||n.round!==t)return!1;if(d){let t=f.drivers.get(e),r=b2(n.axes);if(!e||!t||!r||t.departed)return!1;if(n.index!==void 0){if(!Number.isSafeInteger(n.index)||n.index<=D[e])return!1;D[e]=n.index}t.controls=t.withdrawn?nw:r,t.received=performance.now()}else if(e!==0||!p.push(n))return!1;return T.accepted++,!0},snapshot:function(){if(d&&v)return(g||!h)&&(h=ew(f,t,A),g=!1,T.packets++),h},acceptAction:j,action:M,leave:function(e){let t=f.drivers.get(e);t&&(t.departed=!0,t.controls=null,t.received=0),w.delete(e)},applySlot:e=>!d&&v&&C(e),stopInput(){_=nw},status:()=>({role:N.role,out:u2(S),finish:!!S.finished,place:S.finishPosition,elapsed:S.finishTimeS,reason:S.finished?`Finished`:S.dead?`Fatal crash`:S.busted?`Arrested`:S.wrecked?`Wrecked`:S.withdrawn?`Retired`:``}),command:function(){return!v||d?null:(E[++O%E.length]=performance.now(),{round:t,index:O,axes:_})},start(){v=!0},sample:function(){let t=p?.render()?.[e];!t||t<=k||t>O||O-t>=E.length||(k=t,T.inputMs=Math.round(performance.now()-E[t%E.length]),T.samples++)},stop(){v=!1,f.dispose()}}}function iw(e,t){let n=t.crash,r=n?.poses.head.pos;if(!r){let n=ya(e,t);return{x:n.x,y:n.y+(t.yAir||0)+1.48,z:n.z}}if(n.road?.mapped){let e=n.road.origin;return{x:e.x+r.x,y:e.y+r.y,z:e.z+r.z}}let i=$(e,n.startS-r.z,n.startX+r.x);return{x:i.x,y:i.y+r.y-(n.road?.at(r.z,r.x)?.height||0),z:i.z}}function aw(e,t,n){let r=t.x-e.x,i=t.y-e.y,a=t.z-e.z,o=Math.hypot(r,i,a),s=Math.min(1,Math.max(0,(o-3)/52)),c=o>.1?Math.max(-1,Math.min(1,(r*n[0]+i*n[1]+a*n[2])/o)):0;return{gain:(1-s*s*(3-2*s))/(1+o/15),pan:c}}function ow({changed:e,error:t}){let n,r,i=0,a=0,o=!1,s=new Map,c=new Map,l=new Set,u=()=>r?.getAudioTracks()[0]||null;function d(){globalThis.AudioContext&&(n||=new AudioContext).state===`suspended`&&n.resume().catch(()=>{})}function f(e){let t=c.get(e);if(t){t.el.pause(),t.el.srcObject=null;for(let e of[t.input,t.gain,t.pan])e.disconnect();c.delete(e)}}function p(){for(let[e,n]of s)for(let r of a===0?[0,1,2,3]:[a]){if(e===r)continue;let i=r===a?u():c.get(r)?.track||null;n.sendAudio(r,i).catch(()=>{n.open&&t(`Voice channel unavailable`)})}}function m(){++i;let t=r;r=void 0,o=!1,t?.getTracks().forEach(e=>e.stop()),p(),e()}return{listen:d,add:function(e,t,r){if(a=t,s.set(r,e),n)for(let t of a===0?[r]:[0,1,2,3]){if(t===a)continue;let r=e.incoming(t),i=new MediaStream([r]),o=new Audio;o.srcObject=i,o.muted=!0,o.play().catch(()=>{});let s=n.createMediaStreamSource(i),l=n.createGain(),u=n.createStereoPanner();l.gain.value=0,s.connect(l).connect(u).connect(n.destination),f(t),c.set(t,{track:r,input:s,gain:l,pan:u,el:o})}p()},drop:function(e){if(s.delete(e),a!==0)for(let e of c.keys())f(e);else f(e);p()},off:m,toggle:async function(){if(r||o){m();return}if(d(),!navigator.mediaDevices?.getUserMedia||!n){t(`Voice needs microphone access over HTTPS or localhost.`);return}let a=++i;o=!0,e();try{let e=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!0,noiseSuppression:!0,autoGainControl:!0},video:!1});if(a!==i||!s.size||document.hidden){e.getTracks().forEach(e=>e.stop());return}r=e,u().onended=()=>{e===r&&m()},p()}catch{i===a&&t(`Microphone unavailable. You can keep riding and listening.`)}finally{i===a&&(o=!1,e())}},mix:function(e,t){if(!n||!c.size)return;let r=e?.drivers.get(a),i=r&&iw(e.track,r),o=t?.matrixWorld.elements||[1,0,0];for(let[t,a]of c){let s=e?.drivers.get(t),{gain:c,pan:u}=s&&r&&!s.departed&&!r.departed&&!l.has(t)&&!document.hidden?aw(i,iw(e.track,s),o):{gain:0,pan:0};(a.level===void 0||Math.abs(a.level-c)>.005||c===0&&a.level!==0)&&(a.gain.gain.setTargetAtTime(c,n.currentTime,.035),a.level=c),(a.side===void 0||Math.abs(a.side-u)>.01)&&(a.pan.pan.setTargetAtTime(u,n.currentTime,.035),a.side=u)}},silence:function(t){l.has(t)?l.delete(t):l.add(t),e()},close:function(){s.clear(),m();for(let e of c.keys())f(e);l.clear(),n?.close().catch(()=>{}),n=null},get live(){return u()?.readyState===`live`},get pending(){return o},quiet:e=>l.has(e),levels:()=>[...c].map(([e,t])=>[e,t.level||0,t.side||0])}}var sw=e=>document.getElementById(e),cw=e=>e.normalize(`NFD`).replace(/\p{Diacritic}/gu,``).toLowerCase().trim(),lw=e=>(e.lengthM/1e3).toFixed(2)+` km`,uw=e=>th(e)+` m wide`;function dw(e,{change:t,pause:n,resume:r,error:i}){let a=sw(`road-book`),o=sw(`road-find`),s=sw(`road-list`),c=sw(`road-biome`),l=sw(`road-sort`),u=sw(`ride-road`),d=eh;sw(`course-total`).textContent=d.length;let f=d[0],p,m=0,h=e.value,g=new Map,_=new Set,v=e=>or.has(e)?`Alaska`:`Atlas`,y=e=>e.classic||hi(e.id),b=sw(`alaska-race`),x=new URL(`./road-credits.html`,location.href);x.searchParams.set(`data`,gi.href),x.searchParams.set(`index`,_i.href),x.searchParams.set(`alaska`,ir.href),x.searchParams.set(`stages`,ar.href),sw(`world-credit`).href=sw(`road-credits`).href=x.href;for(let e of[...new Set(d.map(e=>e.climate))].sort())c.add(new Option(e[0].toUpperCase()+e.slice(1),e));for(let t of[...new Set(d.filter(e=>!e.classic).map(e=>e.region))].sort()){let n=document.createElement(`optgroup`);n.label=t;for(let e of d.filter(e=>e.region===t).sort((e,t)=>e.name.localeCompare(t.name)))n.append(new Option(e.name,e.id));e.append(n)}function S(e,t){f=e,p?.setAttribute(`aria-pressed`,`false`),p=t,p?.setAttribute(`aria-pressed`,`true`),sw(`road-name`).textContent=e.name,sw(`road-place`).textContent=e.region+` · `+e.climate+` · `+ah(e),sw(`road-stats`).replaceChildren(...[ih(e),lw(e),uw(e),e.gain+` m ascent`].map(e=>{let t=document.createElement(`span`);return t.textContent=e,t}));let n=y(e),r=v(e.id),i=_.has(r),a=sw(`road-stops`);a.hidden=!e.checkpoints,a.textContent=e.checkpoints?`Anchorage → Girdwood → Summit Lake → Soldotna`:``;let o=sw(`road-plot`);n?function(e,t){let{samples:n,low:r,high:i}=t,{width:a,height:o}=e,s=e.getContext(`2d`);s.clearRect(0,0,a,o);let c=n.map(e=>e.x),l=n.map(e=>e.z),u=Math.min(...c),d=Math.max(...c),f=Math.min(...l),p=Math.max(...l),m=Math.min((a-70)/Math.max(1,d-u),(o-185)/Math.max(1,p-f)),h=e=>a/2+(e.x-(d+u)/2)*m,g=e=>(o-126)/2+(e.z-(p+f)/2)*m;s.fillStyle=`#243749`;for(let e=10;e<a;e+=31)for(let t=10;t<o-124;t+=31)s.fillRect(e,t,3,3);s.lineJoin=s.lineCap=`round`,s.beginPath();for(let e of n)s.lineTo(h(e),g(e));s.strokeStyle=`#ffba49`,s.lineWidth=5,s.stroke();for(let e of[n[0],n.at(-1)])s.fillStyle=e.s?`#fff`:`#38e6bc`,s.strokeStyle=`#122332`,s.beginPath(),s.arc(h(e),g(e),10,0,2*Math.PI),s.fill(),s.stroke();for(let[e,r]of(t.checkpoints||[]).entries()){let t=n.find(e=>e.s>=r.station);s.beginPath(),s.arc(h(t),g(t),16,0,Math.PI*2),s.fillStyle=`#f7b44e`,s.fill(),s.stroke(),s.font=`bold 21px system-ui`,s.fillStyle=`#131d28`,s.fillText(e+1,h(t)-6,g(t)+8)}s.beginPath();for(let e=0;e<n.length;e++)s.lineTo(e*(a-2)/(n.length-1),o-8-80*(n[e].y-r)/Math.max(i-r,1));s.strokeStyle=`#98cfef`,s.lineWidth=3,s.stroke(),s.lineTo(a,o),s.lineTo(0,o),s.closePath(),s.fillStyle=`#66c6ff26`,s.fill(),s.font=`bold 20px system-ui`,s.fillStyle=`#b8cce1`,s.fillText(`ELEVATION   `+r+` – `+i+` m`,0,o-100),s.fillStyle=`#38e6bc`,s.fillText(`●  START`,a-108,o-100)}(o,e.classic?fa(e.id):function(e){let t=or.has(e.id)?wr(e,Math.ceil(e.n/800)):ra(e);return{...e,samples:t}}(e)):(o.getContext(`2d`).clearRect(0,0,o.width,o.height),!i&&!g.has(r)&&D(e)),u.disabled=!n&&!i||!p,u.textContent=n?e.checkpoints?`Race all three stages`:`Ride this road`:i?`Retry terrain download`:`Loading terrain…`}function C(e){let t=l.value===`width`?th:e=>e[l.value];return l.value===`easy`?e.sort(nh):l.value===`hard`?e.sort((e,t)=>nh(t,e)):l.value!==`suggest`&&e.sort((e,n)=>t(n)-t(e)),e}function w(){let e=cw(o.value);b.setAttribute(`aria-pressed`,String(c.value===`boreal`));let t=C(d.filter(t=>(!c.value||t.climate===c.value)&&cw(t.name+` `+t.region+` `+(or.has(t.id)?`AK 1 Seward Highway`+([`kenai`,`sterling`].includes(t.id)?` Sterling Highway`:``):``)).includes(e)));if(sw(`road-count`).textContent=t.length+` / `+d.length,s.replaceChildren(),!t.length){sw(`road-stops`).hidden=!0,s.textContent=`No matching roads`,sw(`road-name`).textContent=`No matching roads`,sw(`road-place`).textContent=`Try another name or scenery`,sw(`road-stats`).replaceChildren();let e=sw(`road-plot`);e.getContext(`2d`).clearRect(0,0,e.width,e.height),u.disabled=!0,p=null}else{t.includes(f)||(f=t[0]);for(let e of t){let t=document.createElement(`button`),n=document.createElement(`small`);t.textContent=e.name,t.dataset.course=e.id,t.dataset.turns=e.turns,n.textContent=ih(e)+` · `+e.region+` · `+lw(e),l.value===`width`&&(n.textContent+=` · `+uw(e)),t.append(n),t.onclick=()=>S(e,t),s.append(t),e===f&&S(e,t)}s.scrollTop=p?Math.max(0,p.offsetTop-s.offsetTop-s.clientHeight/2):0}}async function T(n){let r=++m;if([...e.options].some(e=>e.value===n)){if(mi.has(n))try{await Ci(n),_.delete(v(n))}catch(e){_.add(v(n)),r===m&&i(e.message);return}return m===r&&(t(n),!0)}}function E(t){++m,h=e.value=t}async function D(e){let t=v(e.id);if(!g.has(t)){_.delete(t),g.set(t,e.id);try{await Ci(e.id)}catch{_.add(t)}finally{g.delete(t)}a.open&&p&&v(f.id)===t&&S(f,p)}}return b.onclick=()=>{o.value=``,c.value=c.value===`boreal`?``:`boreal`,f=c.value?d.find(e=>e.id===`kenai`):null,w()},sw(`open-roads`).onclick=()=>{E(h),n(),a.showModal(),f=d.find(t=>t.id===e.value)||f,o.value=c.value=``,w(),f.classic&&!hi(`monument`)&&D({id:`monument`})},a.onclose=r,sw(`close-roads`).onclick=()=>a.close(),u.onclick=()=>{p&&(y(f)?(a.close(),T(f.id)):(D(f),S(f,p)))},o.oninput=c.onchange=w,l.onchange=()=>{f=null,w()},e.onchange=()=>{T(e.value),e.blur()},{pick:T,sync:E,dialog:a,next:function(e){let t=C(d.filter(e=>y(e)||!_.has(v(e.id)))),n=t[(t.findIndex(t=>t.id===e)+1)%t.length].id;return T(n),n}}}var fw=1e3/60,pw=(e,t,n)=>e+(t-e)*n,mw=(e,t)=>Math.abs(t.deadline-e.deadline-fw)<1e-5;function hw(e,{now:t=()=>performance.now(),schedule:n=setTimeout,cancel:r=clearTimeout}={}){let i=1/60,a=i*1e3,o,s=!1,c,l=0,u={steps:0,lagMs:0,late:0};function d(){s=!1,l++,r(c),u.lagMs=0}async function f(r){if(s&&r===l)try{for(let n=0;n<4&&t()>=o-.25;n++){let n=t()-o;u.lagMs=Math.max(0,n),n>a&&u.late++,o+=a;let c=await e(i,o-a);if(!s||r!==l)return;if(u.steps++,c===!1){d();return}}c=n(()=>f(r),Math.max(0,o-t()))}catch(e){throw d(),e}}return{start:function(){if(s)return;s=!0,o=t()+a;let e=++l;c=n(()=>f(e),a)},stop:d,stats:u}}function gw(e,t){let n=Number(e[t])||0,r=-(Number(e[t+1])||0),i=Math.hypot(n,r);if(i<=.12)return[0,0];let a=Math.min(1,(i-.12)/.88)/i;return[n*a,r*a]}function _w(e,t){let n,r,i;if(t)for(let n of t)e.some(e=>e?.index===n&&e.connected!==!1&&e.mapping===`standard`)||t.delete(n);for(let a of e){if(!a||a.connected===!1||a.mapping!==`standard`)continue;let[e,o]=gw(a.axes,0),[s,c]=gw(a.axes,2),l=e=>a.buttons[e]?.pressed||a.buttons[e]?.value>.5,u=e=>Math.max(0,((a.buttons[e]?.value??+l(e))-.04)/.96),d={index:a.index,steer:e,leanX:s,leanY:c,throttle:Math.max(o,u(7)),brake:Math.max(-o,u(6)),swap:l(5),strike:l(0),kick:l(1),boost:l(2),view:l(3),menu:l(9),inspect:l(11),next:l(15)||l(13),previous:l(14)||l(12)};if(t&&!t.has(a.index)){if(d.throttle||d.boost){r??={index:a.index,held:!0};continue}t.add(a.index)}Object.keys(d).some(e=>e!==`index`&&d[e])&&(i??=d),n??=d}return i??r??n}function vw(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new Te,l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let e in d.morphAttributes){if(!i.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;o[e]===void 0&&(o[e]=[]),o[e].push(d.morphAttributes[e])}if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=yw(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=yw(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function yw(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new ge(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function bw(e,t){let n=[],r=new le;e.updateMatrixWorld(!0);let i=e.matrixWorld.clone().invert();e.traverseVisible(e=>{if(!e.isMesh||e.material.transparent||e.isInstancedMesh)return;let t=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();t.applyMatrix4(r.multiplyMatrices(i,e.matrixWorld));for(let e of Object.keys(t.attributes))e!==`position`&&e!==`normal`&&e!==`color`&&t.deleteAttribute(e);if(!e.material.vertexColors||!t.attributes.color){let n=new Float32Array(t.attributes.position.count*3);for(let t=0;t<n.length;t+=3)e.material.color.toArray(n,t);t.setAttribute(`color`,new dt(n,3))}n.push(t)});let a=new G(vw(n),new K({vertexColors:!0,roughness:.55,metalness:.32}));for(let e of n)e.dispose();let o=new te;return o.add(a,t.clone()),o.visible=!1,{root:o,body:a}}function xw(e,t,n,r,i,a){let{body:o,root:s}=e;s.visible=t.visible&&n&&t.position.distanceToSquared(r)>i*i,s.visible&&(t.visible=!1,s.position.copy(t.position),s.quaternion.copy(t.quaternion),a&&(o.position.copy(a.position),o.quaternion.copy(a.quaternion)))}var Sw=()=>new X,Cw=new X(0,1,0);function ww(e){return new K({color:e,metalness:.84,roughness:.27})}var Tw=new J,Ew=Sw(),eT=Sw(),tT=Sw(),nT=Sw(),rT=Sw();function iT(e,t,n,r,i,a=!1,o,s=0){let c=a?1:Math.max(1,.85/i),l=a?1.25:2.35*c,u=r*(a?2.2:2.45*c),d=Math.hypot(l,u)*Math.cos(s),f=o===void 0?-l*t.fwdX+u*t.rightX:d*Math.sin(o),p=o===void 0?-l*t.fwdZ+u*t.rightZ:d*Math.cos(o),m=n.y+(a?.95:1.5*c)+Math.hypot(l,u)*Math.sin(s);if(e.world)for(let t=1;t<=4;t++){let r=t/4,i=e.world.ground(n.x+f*r,n.z+p*r);m=Math.max(m,n.y+(i.y-n.y)/r+.6)}else m=Math.max(m,t.y+(s<0?.55:1.55));return m=Math.max(m,Cm(e)+.68),{eyeWorld:[n.x+f,m,n.z+p],targetWorld:n.toArray()}}function aT(e,t,n,r=0){let i=e.x-t.x,a=e.z-t.z,o=Math.hypot(i,a),s=Math.atan2(i,a);if(n===void 0)return s;if(o<.08||o>2.4)return n;let c=Math.atan2(Math.sin(s-n),Math.cos(s-n)),l=Math.max(0,Math.abs(c)-Math.PI/3);return n+Math.sign(c)*Math.min(l,2.8*r)}var oT=`
  varying vec3 world;
  void main(){
    world=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`,sT=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,cT=`
  uniform float clock;
  uniform vec3 solar;
  uniform vec3 horizon;
  uniform vec3 zenith;
  varying vec3 world;
  vec2 slope(vec2 p,float d) {
    float t=clock;
    vec2 s=vec2(.041,.016)*cos(dot(vec2(1.9,.77),p)-4.5*t);
    s+=vec2(-.022,.035)*cos(dot(vec2(-2.4,3.8),p)-6.6*t);
    float a=cos(dot(vec2(7.4,6.3),p)+s.x*21.-9.7*t);
    float b=cos(dot(vec2(14.5,-4.3),p)+s.y*35.-12.2*t);
    float c=cos(dot(vec2(-20.3,31.1),p)+b*.93-18.8*t);
    s+=vec2(.054*a+.038*b,.042*a-.016*b)*exp(-.027*d);
    return s+vec2(-.029,.047)*c*exp(-.091*d);
  }`;function lT(e,t,n,r){let i=new Uint8Array(4096),a=new pt(i,32,32);a.minFilter=a.magFilter=Ce,r.push(a);let o=new G(new re(un*2,un*2),new st({uniforms:{...n,cloud:{value:a},scale:{value:1/(2*un)}},transparent:!0,depthWrite:!1,vertexShader:`varying vec2 st;
`+oT.replace(`world=`,`st=vec2(uv.x,1.-uv.y);world=`),fragmentShader:cT+`
    varying vec2 st;
    uniform sampler2D cloud;
    uniform float scale;
    void main() {
      vec2 p=world.xz;
      float d=distance(world,cameraPosition);
      vec2 q=st+scale*slope(p,d)*.81;
      vec4 cell=texture2D(cloud,q);
      float dark=cell.r*cell.r;
      float arterial=cell.g*cell.g;
      float edge=smoothstep(.0,.085,.5-max(abs(st.x-.5),abs(st.y-.5)));
      float froth=cell.b*cell.b*.78+cell.a*cell.a*.22;
      float absorption=1.-exp(-2.*(dark+2.35*arterial));
      vec3 tint=mix(vec3(.18,.003,.012),vec3(.56,.008,.011),clamp(arterial*1.6,0.,1.));
      tint=mix(tint,vec3(.78,.94,.98),smoothstep(.025,.58,froth));
      float opacity=edge*clamp(absorption+froth,0.,.91);
      if(opacity<.003)discard;
      gl_FragColor=vec4(tint*(.22+.78*solar),opacity);
    `+sT}));o.rotation.x=-Math.PI*.5,o.renderOrder=4,o.position.y=t.y+.002,e.add(o);let s,c=e=>Math.round(255*Math.sqrt(Math.min(1,Math.max(0,e))));return e=>{if(o.visible=!!e,e&&s!==e.columns){o.position.x=e.x,o.position.z=e.z,s=e.columns;for(let e=0;e<1024;e++){let t=e*8,n=e*4,r=s[t+4],a=s[t];i[n]=c(r>0?r*Math.exp(s[t+5]/r*4)/.006:0),i[n+1]=c(s[t+7]/.0016),i[n+2]=c(a>0?a*Math.exp(s[t+1]/a*4)/15e-5:0),i[n+3]=c(Math.abs(s[t+3])/.32)}a.needsUpdate=!0}}}var uT=e=>(Math.imul(e,0x6e624eb7)>>>0)/4294967296;function dT(e){let t=`
    varying vec3 band;
    varying vec2 ground;
    varying vec2 fiber;
  `;e.vertexShader=t+e.vertexShader.replace(`#include <begin_vertex>`,`
    #include <begin_vertex>
    vec3 world=(instanceMatrix*vec4(position,1.)).xyz;
    ground=world.xz;
    vec3 u=instanceMatrix[0].xyz, v=instanceMatrix[1].xyz;
    float ratio=length(v)/max(length(u),.00001);
    band=vec3(position.x*3.,position.y*3.*ratio,(ratio-1.)*1.5);
    fiber=vec2(dot(world,normalize(u)),dot(world,normalize(v)));
  `),e.fragmentShader=t+e.fragmentShader.replace(`#include <map_fragment>`,``).replace(`#include <color_fragment>`,`
    #include <color_fragment>
    vec2 cap=vec2(band.x,max(0.,abs(band.y)-band.z));
    float r=length(cap);
    // Grit, larger irregular margins and narrow streaks along the
    // surface velocity. Keep the central band continuous on long slides.
    vec4 pore=texture2D(map,ground*1.26);
    vec4 mottling=texture2D(map,ground*.16);
    vec4 stria=texture2D(map,fiber*vec2(.86,.05));
    float wet=clamp(.52+.68*(mottling.g-.5)+.76*(stria.g-.5),0.,1.);
    float edge=r+.36*(pore.r-.5)+.54*(stria.r-.5)+.4*(mottling.r-.5);
    float cover=1.-smoothstep(.70,1.04,edge);
    float flecks=smoothstep(.76,.94,pore.b)*(1.-smoothstep(1.,1.47,edge));
    float thick=step(.013,diffuseColor.g);
    float opacity=mix(.55+.35*wet,.79+.20*wet,thick);
    diffuseColor.a*=max(flecks,cover)*opacity;
    vec3 tint=diffuseColor.rgb;
    float clump=smoothstep(.45,.83,mottling.b+.35*(pore.r-.5));
    float bleed=thick*smoothstep(.28,.83,mottling.a+.37*(pore.b-.5));
    tint=mix(tint,vec3(.16,.009,.006),bleed*.43);
    diffuseColor.rgb=tint*(.37+wet*.73+.25*(pore.g-.5)+thick*(.18+.25*clump));
    float glint=smoothstep(.62,.86,wet)*smoothstep(.62,.97,pore.a);
    diffuseColor.rgb+=vec3(.15,.085,.06)*glint*(1.-thick*.77);
  `)}function fT(e,t){let n=Math.min(6,Math.max(0,t.x*6+3)),r=Math.min(6,Math.max(0,t.y*6+3)),i=Math.min(4,Math.max(0,t.z*4+2)),a=Math.min(5,n|0),o=Math.min(5,r|0),s=Math.min(3,i|0),c=n-a,l=r-o,u=i-s,d=35*o+5*a+s,f=(1-u)*e[d]+u*e[d+1],p=(1-u)*e[d+5]+u*e[d+6],m=(1-u)*e[d+35]+u*e[d+36],h=(1-u)*e[d+40]+u*e[d+41];return(1-l)*((1-c)*f+c*p)+l*((1-c)*m+c*h)}function pT(e){let{position:t,normal:n}=e.attributes;if(t.needsUpdate=!0,t.itemSize!==3||t.isInterleavedBufferAttribute||t.normalized||n&&(n.itemSize!==3||n.isInterleavedBufferAttribute||n.normalized)){e.computeVertexNormals(),e.computeBoundingBox(),e.computeBoundingSphere();return}let r=t.array,i=e.index?.array;n||e.setAttribute(`normal`,new ge(new Float32Array(r.length),3));let a=e.attributes.normal.array;a.fill(0);let o=i?i.length:t.count;for(let e=0;e<o;e+=3){let t=i?3*i[e]:3*e,n=i?3*i[e+1]:t+3,o=i?3*i[e+2]:t+6,s=r[o]-r[n],c=r[o+1]-r[n+1],l=r[o+2]-r[n+2],u=r[t]-r[n],d=r[t+1]-r[n+1],f=r[t+2]-r[n+2],p=c*f-l*d,m=l*u-s*f,h=s*d-c*u;a[t]+=p,a[t+1]+=m,a[t+2]+=h,a[n]+=p,a[n+1]+=m,a[n+2]+=h,a[o]+=p,a[o+1]+=m,a[o+2]+=h}let s=e.boundingBox??=new tt;s.setFromArray(r);let c=e.boundingSphere??=new Q,l=s.getCenter(c.center),u=0;for(let e=0;e<r.length;e+=3){let t=a[e],n=a[e+1],i=a[e+2],o=1/(Math.sqrt(t*t+n*n+i*i)||1);a[e]=t*o,a[e+1]=n*o,a[e+2]=i*o;let s=r[e]-l.x,c=r[e+1]-l.y,d=r[e+2]-l.z;u=Math.max(u,s*s+c*c+d*d)}e.attributes.normal.needsUpdate=!0,c.radius=Math.sqrt(u)}var mT=(...e)=>new X(...e),hT=Math.PI*2,gT=e=>Math.min(1,Math.max(0,e));function _T(e,t,n){let{axis:r,xyz:i,width:a,radius:o,shaft:s,flat:c,seed:l}=t,u=c?56:32,d=n?a:a*.6,f=n?o:o*.58,p=mT(...i),m=mT(...r).normalize(),h=(Math.abs(m.x)>.8?mT(0,0,1):mT(1,0,0)).projectOnPlane(m).normalize().multiplyScalar(d),g=mT().crossVectors(m,h).normalize().multiplyScalar(f),_=c?()=>0:function(e,t,n,r,i){let a=new Float32Array(441).fill(-.04),o=e.position,s=e.index?.array,c=new Float32Array(o.count*3),l=mT(),u=10/n.lengthSq(),d=10/r.lengthSq();for(let e=0;e<o.count;e++)l.fromBufferAttribute(o,e).sub(t),c[e*3]=l.dot(n)*u+10,c[e*3+1]=l.dot(r)*d+10,c[e*3+2]=l.dot(i);let f=s?.length??o.count;for(let e=0;e<f;e+=3){let t=(s?s[e]:e)*3,n=(s?s[e+1]:e+1)*3,r=(s?s[e+2]:e+2)*3,i=c[t],o=c[t+1],l=c[n],u=c[n+1],d=c[r],f=c[r+1],p=(l-i)*(f-o)-(u-o)*(d-i);if(p<=1e-8)continue;let m=Math.max(0,Math.ceil(Math.min(i,l,d))),h=Math.min(20,Math.max(i,l,d)),g=Math.max(0,Math.ceil(Math.min(o,u,f))),_=Math.min(20,Math.max(o,u,f));for(let e=g;e<=_;e++)for(let s=m;s<=h;s++){let m=((s-i)*(f-o)-(e-o)*(d-i))/p,h=((l-i)*(e-o)-(u-o)*(s-i))/p;if(m<0||h<0||m+h>1)continue;let g=e*21+s;a[g]=Math.max(a[g],(1-m-h)*c[t+2]+m*c[n+2]+h*c[r+2])}}return(e,t)=>{let n=gT(e*.5+.5)*20,r=gT(t*.5+.5)*20,i=Math.min(19,n|0),o=Math.min(19,r|0),s=i+o*21,c=n-i,l=r-o;return(1-l)*((1-c)*a[s]+c*a[s+1])+l*((1-c)*a[s+21]+c*a[s+21+1])}}(e,p,h,g,m),v=[],y=[],b=[],x=mT(),S=new Z,C=new Z(0xffb280),w=new Z(2884360),T=Math.min(d,f),E=c?-.41*m.y:.19;function D(e,t,n,r,i){if(x.copy(p).addScaledVector(h,e).addScaledVector(g,t),x.addScaledVector(m,_(e,t)+n),S.setHex(r).multiplyScalar(i),r===0xc73528||r===9703460){let n=Math.sin(e*17+t*4+l+1.4*Math.sin(t*15))+.7*Math.cos(t*16-e*3);n>1.12?S.lerp(C,(n-1.12)*1.3):n<-.71&&S.lerp(w,Math.min(.89,-n-.69))}v.push(x.x,x.y,x.z),y.push(S.r,S.g,S.b)}let O=0;function k(e,r,i,a,o=1){let s=v.length/3;for(let c=0;c<u;c++){let d=hT*c/u,f=d+l,p=.35*Math.sin(3*f)+.25*Math.sin(8*d-l)+.4*Math.cos(13*d+l),m=p*o,h=e*(1+.052*m),g=Math.abs(Math.sin(f*3+.49*Math.sin(5*d)+e*2)),_=Math.sin(3*f+e*1.3+.74*Math.cos(d*6+e*3.1)+.33*Math.sin(d*7)),v=Math.cos(d*13+2*l+e*2.2),y=1-Math.abs(_),x=h*Math.cos(d)+.055*(1-e),S=h*Math.sin(d)+E*(1-e),C=t.joint===`torso`&&n&&e>.32,w=C?Math.sin(S*9+.78*Math.cos(x*6+l)+.64*Math.sin(S*8-x*6)):0,k=C?.071+.06*w+.029*Math.sin(x*13+S*5):0,A=gT((1-e)*7);if(D(x,S,T*(r+Math.min(.05,.11*h)*m+a*(y+.63*g)+A*k),i,gT(.76+.48*p+.25*v-.19*_+.47*w)*1.31+.13),s){let e=(c+1)%u;b.push(O+c,O+e,s+c,s+c,O+e,s+e)}}O=s}if(k(1,-.055,4522251,0,0),k(.967,.054,9504534,.023,.26),k(.903,.072,0xb10b21,.051,.83),k(.841,.086,0xc73528,.048,1.2),k(.767,.064,5309197,.015),k(.706,.067,9504275,.042),k(.606,.075,9703460,.074),k(.51,.08,7865101,.083),k(.44,.076,9703460,.069),k(.341,.081,5571084,.068),n&&s){let e=Math.min(.29,s/T);k(e,.147,0xa9241c,.059),k(.82*e,.236,0xd48969,.05),k(.72*e,.297,0xffe8c1,.031),k(.45*e,.293,0xffd3a4,.034),k(.31*e,.236,9315350,.018)}let A=v.length/3;D(.055,E,T*(n&&s?.17:.05),5309966,1);for(let e=0;e<u;e++)b.push(O+e,O+(e+1)%u,A);let j=new Te;return j.setAttribute(`position`,new dt(v,3)),j.setAttribute(`color`,new dt(y,3)),j.setIndex(b),j.computeVertexNormals(),j}var vT=new Z(9705765),yT=new Z(0xb94238),bT=new Z(0xe2c6ab),xT=new Z(0xb7b9b0),ST=new Z(6511696),CT=new Z(0x9b816b);function wT(e,t,n){let r=e.geometry,i=r.attributes.color,a=e.material.clone(),o=a.color.clone(),s=r.boundingBox.getCenter(new X),c=new Float32Array(t.length),l=new Z;for(let e=0;e<c.length/3;e++)l.copy(o),i&&l.multiply(new Z().fromBufferAttribute(i,e)),l.toArray(c,e*3);let u=new ge(c.slice(),3);r.setAttribute(`color`,u),a.vertexColors=!0,a.color.set(0xffffff),e.material=a;let d=new X,f=new X,p=new Y,m=new Float64Array(t.length),h=new Float64Array(t.length/3);for(let e=0;e<t.length;e+=3)d.fromArray(t,e).sub(s),d.set(d.x/Math.max(1e-4,n.x),d.y/Math.max(1e-4,n.y),d.z/Math.max(1e-4,n.z)).normalize().toArray(m,e),h[e/3]=.5+.5*Math.sin(414*t[e]+167*t[e+1]+8*t[e+2]);return function(e,r,i){i?p.copy(r).invert():p.identity();let a=[];for(let t of e?.faces||[]){if(!t||t.cut+t.depth<=0)continue;let e=t.axis.clone().applyQuaternion(p),r=Math.min(1,t.depth/(i?18e-5:.0017)),o=t.cover>0?Math.min(1,t.cut/t.cover):0,s=(i?.47:.56)-.12*r,c=i?xT:t.depth>.022?bT:t.depth>5e-4?vT:yT,l=Math.min(.32*f.copy(n).multiply(e).length(),t.cut+t.depth);a.push({dir:e,inner:r,ratio:o,edge:s,scar:c,lost:l,half:t.half})}return u.needsUpdate=!0,function(e,n){let r=3*n;l.fromArray(c,r),d.fromArray(m,r);for(let o of a){if(o.half&&t[r+1]*o.half<0)continue;let a=d.dot(o.dir);if(a<=o.edge)continue;let s=Math.min(1,(a-o.edge)*2.7),c=s*(.54+.46*h[n]);o.ratio&&l.lerp(i?ST:CT,o.ratio*c),o.inner&&l.lerp(o.scar,o.inner*s),e.addScaledVector(o.dir,-o.lost*s*s)}u.array[r]=l.r,u.array[r+1]=l.g,u.array[r+2]=l.b}}}var TT=(e,t,n)=>new X(e,t,n),ET=(e,t=.48)=>new K({color:e,roughness:t});function eE(e,t,n,r,i){if(n.road?.mapped){let{origin:t}=n.road;if(e.position.set(t.x+r.x,t.y+r.y,t.z+r.z),i)e.quaternion.copy(i);else{let t=n.road.at(r.z,r.x);e.position.y+=t.height,e.quaternion.setFromEuler(new W(t.pitch,0,Math.atan(t.dx)))}return}let a=$(t,n.startS-r.z,n.startX+r.x),o=i&&n.road?.at(r.z,r.x);e.position.set(a.x,a.y+r.y-(o?.height||0),a.z),e.quaternion.setFromEuler(new W(a.pitch-(o?.pitch||0),-a.yaw,0,`YXZ`)),i&&e.quaternion.multiply(i)}var tE=new WeakMap;function nE(e,t=e.quaternion,n=!0,r=null){n&&(e.geometry=e.geometry.clone());let i=e.geometry;i.computeBoundingBox();let a=r?tE.get(r).size:i.boundingBox.getSize(TT()),o=i.attributes.position,s=o.array.slice();r||tE.set(e,{size:a,position:new ge(s,3),index:i.index});let c=TT(),l=TT(),u=new Y,d=t.clone(),f=TT(),p=TT(0,0,1),m=Math.max(1e-6,a.z),h,g=0,_,v,y,b;return(n,r=0,x,S=!1)=>{let C=n!==h||!d.equals(t);if(!C&&r===g&&x===v&&y===x?.removed)return;v=x,y=x?.removed,x?.peak&&!_&&(_=wT(e,s,a));let w=_?.(x,t,S);if(d.copy(t),h=n,g=r,n&&C){b??=new Float64Array(s.length),f.copy(n.direction).applyQuaternion(u.copy(d).invert()),u.setFromUnitVectors(f,p);let e=l.copy(f).multiply(a).length();for(let t=0;t<s.length;t+=3)c.fromArray(s,t),l.copy(c).divide(a).applyQuaternion(u),c.addScaledVector(f,fT(n.field,l)*e/.072),b[t]=c.x,b[t+1]=c.y,b[t+2]=c.z}let T=n?b:s;if(w||r){let e=o.array;for(let t=0,n=0;t<o.count;t++,n+=3)c.set(T[n],T[n+1],T[n+2]),w?.(c,t),e[n]=c.x,e[n+1]=c.y-r*(c.z/m)**2,e[n+2]=c.z}else o.array.set(T);pT(i)}}var rE={chassis:`frame`,tank:`frame`,engineBlock:`frame`,fairing:`nose`,tail:`tail`};function iE(e,t){return e===`nose`?t.fork*.38:t.frame*.42}function aE(e,t){if(!e&&!t)return;let n=[];for(let[r,i]of[[e,1],[t,-1]])for(let e of r?.faces||[])e&&n.push({...e,half:i});return{faces:n,peak:Math.max(e?.peak||0,t?.peak||0)}}function oE(e,t,n,r=!1){let i=Array.from({length:t.segments.length+1},()=>TT()),a=new be(i),o=6*t.segments.length,s=new Te,c=[],l=new dt(new Float32Array(3*(o+1)*16),3);s.setAttribute(`position`,l.setUsage(q));for(let e=0;e<o;e++)for(let t=0;t<16;t++){let n=e*16+t,r=e*16+(t+1)%16;c.push(n,r,n+16,r,r+16,n+16)}let u=new Z,d=new Z(6685458),f=[];for(let e=0;e<=o;e++)for(let t=0;t<16;t++){let n=t*Math.PI*2/16,i=Math.max(0,Math.cos(n*3+.76*Math.sin(e*.42)))**9,a=Math.min(1,e/5,r?(o-e)/5:1),s=.92+.08*Math.cos(e*2.07+.61*Math.sin(n*4));u.setHex(r?0xd6696b:0xbc4849).lerp(d,.63*i+.55*(1-a)),u.multiplyScalar(s*(.93+.07*Math.sin(e*.54+t*1.3))),f.push(u.r,u.g,u.b)}s.setAttribute(`color`,new dt(f,3)),s.setIndex(c);let p=new G(s,n);p.name=r?`waist.loop`:`injury.strand`,e.add(p);let m=new J,h=new Y,g=TT(),_=TT(),v=TT(),y=TT(),b=TT();return{tube:p,update:function(e,t,n){for(let r=0;r<i.length;r++)eE(m,e,t,S4(n,r,b),h),i[r].copy(m.position);v.set(1,0,0);for(let e=0;e<=o;e++){a.getPoint(e/o,_),a.getTangent(e/o,g),v.projectOnPlane(g),v.lengthSq()<1e-8&&v.set(0,1,0).projectOnPlane(g),v.normalize(),y.crossVectors(g,v);let t=.021*(e===o&&!r?.01:1-.055*Math.cos(e*2.07)+.06*Math.sin(e*.46));for(let n=0;n<16;n++){let r=n*Math.PI*2/16;b.copy(_).addScaledVector(v,Math.cos(r)*t).addScaledVector(y,Math.sin(r)*t),l.setXYZ(e*16+n,b.x,b.y,b.z)}}pT(s)}}}function sE(e,t){let n={},r=new te,i={},a=[],o={},s={},c=ET(0x9f0717,.31),l=new K({roughness:.24,vertexColors:!0}),u=e=>{let t=i[e]=new te;return r.add(t),t},d=(e,t,n,r=0,i=0,a=0)=>{let o=new G(t,n);return o.position.set(r,i,a),e.add(o),o};for(let e of[`frame`,`nose`,`tail`,`front`,`rear`,`slider`,`swingarm`,`pelvis`,`torso`,`neck`,`head`])u(e);let f=[];for(let t of e.bodyTilt.children){if(t.userData.handheld||[e.rider,e.nitroFlame,e.secondFlame].includes(t)||t.position.z<-1)continue;let n=t.userData.mount||(t===e.fWheel?`front`:t===e.rWheel?`rear`:t.position.z<-.4?`nose`:t.position.z>.58?`tail`:`frame`);i[n]||u(n);let r=t.clone();r.visible=!0,i[n].add(r),a.push({copy:r,target:n,position:t.position.clone()});for(let[n,i]of Object.entries(rE))t===e[n]&&f.push({apply:nE(r),panel:i})}let p=e.torso.clone(),m=e.neck.clone(),h=e.head.clone();m.position.set(0,0,0),i.neck.add(m),o.neck=nE(m),p.position.set(0,0,0),h.position.set(0,0,0),i.torso.add(p),i.head.add(h),o.torso=nE(p.children[0],p.quaternion);let g=e.suit.hips.clone();g.position.set(0,0,0),i.pelvis.add(g),o.pelvis=nE(g);let _=h.children.map(e=>nE(e));o.head=(e,t,n)=>_.forEach(r=>r(e,t,n));let v=function(e,t,n,r,i,a,o){let s=[],c=[0,1,0],l=[0,-1,0],u=e.suit.build,d=u.girth,f;function p(e,t,n,r,i,a,o,c,l,u=!1,d=!1){s.push({joint:e,name:t,skin:n,rotation:r,axis:i,xyz:a,width:o,radius:c,shaft:l,flat:u,tear:d,seed:s.length*2.47})}let m=t.children[0];p(`torso`,`torso`,m,t.quaternion,l,[0,-.202,-u.belly*.6],.143*d.waist,.102*d.waist,.027,!0),p(`torso`,`pelvis`,i,i.quaternion,c,[0,.097,0],.148*d.pelvis,.101*d.pelvis,.026),p(`neck`,`torso`,m,t.quaternion,c,[0,.274,0],.066*d.neck,.072*d.neck,.018,!0),p(`neck`,`neck`,n,n.quaternion,l,[0,-.08,0],.081*d.neck,.081*d.neck,.018,!0),p(`head`,`neck`,n,n.quaternion,c,[0,.08,0],.066*d.neck,.066*d.neck,.017,!0),p(`head`,`head`,r.children[0],r.quaternion,l,[0,-.106,.009],.066*d.neck,.067*d.neck,.016),p(`torso`,`torso`,m,t.quaternion,[0,0,-1],[0,-.107,-.105*d.waist-u.belly],.118*d.waist,.096,0,!1,!0),p(`pelvis`,`pelvis`,i,i.quaternion,[0,0,-1],[0,0,-.112*d.pelvis],.137*d.pelvis,.113,0,!1,!0);for(let e of[`L`,`R`]){let n=e===`L`?-1:1;p(`arm`+e,`torso`,m,t.quaternion,[n,.18,0],[n*.194*d.chest,.143,-.004],.072*d.arm,.077*d.arm,.014),p(`leg`+e,`pelvis`,i,i.quaternion,[n*.18,-1,0],[n*.1*d.pelvis,-.073,0],.081*d.leg,.088*d.leg,.018)}return{limb:function(e,t,n,r,i,a){let o=e.startsWith(`leg`)?.018:.013;p(e,e,t,n,c,[0,i*.5,0],a,a,o),r&&p(r,e,t,n,l,[0,-i*.5,0],a,a,o)},update:function(e){for(let t of s){let n=e.separations.has(t.joint),r=!n&&e.wounds.has(t.joint)&&t.name===t.joint&&t.name!==`neck`&&t.name!==`head`&&!t.flat,i=t.tear?r:n||r;if(t.patch&&(t.patch.visible=i),i){if(!t.patch||t.open!==n){t.patch&&(t.patch.geometry.dispose(),t.skin.remove(t.patch)),f??=new K({vertexColors:!0,roughness:.34,metalness:0});let e=t.patch=new G(_T(o.get(t.skin),t,n),f);e.name=`injury.`+t.joint+`.`+t.name,t.skin.add(e),t.open=n,t.apply=a(e,t.rotation,!1,t.skin)}t.apply(e.mpm?.regions[t.name])}}}}}(e,p,m,h,g,nE,tE);for(let t of[`L`,`R`])for(let[n,r,a]of[[`arm`,.073,_l.arm],[`fore`,.063,_l.fore/2],[`fore`+t+`Tip`,.063,_l.fore/2],[`leg`,.087,_l.leg],[`calf`,.069,_l.calf/2],[`calf`+t+`Tip`,.069,_l.calf/2]]){let c=n.endsWith(`Tip`)?n:n+t,l=new te;u(c).add(l);let f=s[c]={segment:l},p=n.replace(/[LR]Tip$/,``),m=p===n?+(n===`fore`||n===`calf`):2,h=d(l,ou(p,t,e.suit,m),e.suit.material);o[c]=nE(h,l.quaternion);let g=n.endsWith(`Tip`)?null:n===`arm`?`fore`+t:n===`leg`?`calf`+t:c+`Tip`;if(v.limb(c,h,l.quaternion,g,a,r*e.suit.build.girth[p]),n.endsWith(`Tip`)){let r=n.startsWith(`calf`);f.end=e.suit.bones[t][r?`boot`:`hand`].clone(),i[c].add(f.end),f.toe=r?-.068:0}}let y,b=[],x=d(r,new rt(.073,14,9),c);x.scale.set(1.35,1,.85);let S=new U(new rt(1,7,5),c,256);S.frustumCulled=!1,r.add(S);let C=new J,w=TT(0,0,1),T=TT(),E=new Y;for(let e of Object.keys(i)){let i=e===`frame`?1.25:e===`torso`?.96:e===`head`?.68:.5,a=n[e]=fu(t,i,i*1.25);r.add(a)}let D=TT(0,-1,0),O,k,A,j,M=ac(r,i);return r.visible=!1,{root:r,nodes:i,head:h,update:function(e,t,c){if(r.visible=!!t,!t)O=null;else{if(O!==t){{let{pose:e,poses:n}=t;p.rotation.set(-e.tuck,0,e.shift,`ZXY`),p.position.subVectors(e.torso,n.torso.origin),m.quaternion.copy(p.quaternion),h.rotation.set(-e.tuck*.19,0,e.shift*.7),h.position.subVectors(e.head,n.head.origin);for(let[e,{segment:t,end:r,toe:i}]of Object.entries(s)){let{span:a,offset:o}=n[e];if(t.position.copy(o),t.quaternion.setFromUnitVectors(D,a.clone().normalize()),r){r.position.copy(o).addScaledVector(a,.5);let t=n[e].toePitch||0;r.rotation.x=t,r.position.y-=i*Math.sin(t),r.position.z+=i*Math.cos(t)}}}for(let[e,r]of Object.entries(i))r.visible=n[e].visible=!!t.poses[e];for(let{copy:e,target:n,position:r}of a){let i=t.poses[n];i&&(i.rotation?(e.position.set(0,0,0),e.rotation.copy(i.rotation)):e.position.copy(r).sub(i.origin))}O=t,k=null,A=-1}if(k!==t.mpm||A!==t.work?.turns||j!==t.wear){j=t.wear,A=t.work?.turns,k=t.mpm;for(let{apply:e,panel:n}of f)e(t.dents?.[n]||k?.regions[n],iE(n,c),t.wear?.[n],!0);for(let[e,n]of Object.entries(o))n(k?.regions[e],0,t.wear?.[e]);i.frame.scale.z=1-c.frame*.26,i.nose.scale.z=1-c.fork*.47}for(let r of t.parts){if(r.car||r.strand)continue;let a=i[r.name],o=n[r.name];eE(a,e,t,r.pos,r.quat),C.position.copy(r.pos),C.position.y=.023,eE(o,e,t,C.position),o.rotateX(-Math.PI/2);let s=Math.max(0,a.position.y-o.position.y);o.material.opacity=.64/(1+s*s),o.scale.setScalar(1+.4*s)}v.update(t),M(t,t.pose),x.visible=!!t.strand,t.strand&&((y||=oE(r,t.strand,l)).update(e,t,t.strand),eE(x,e,t,S4(t.strand,0,C.position),t.strand.source.quat)),y&&(y.tube.visible=!!t.strand);for(let n=0;n<Math.max(b.length,t.loops?.length||0);n++){let i=t.loops?.[n],a=b[n]??=oE(r,i,l,!0);a.tube.visible=!!i,i&&a.update(e,t,i)}S.count=t.drops?.length||0,t.drops?.forEach((n,r)=>{eE(C,e,t,n);let i=.0062+.003*(r*.618%1);if(C.scale.setScalar(i),n.y<.016)C.scale.set(2.6*i,.002,3.2*i);else if(n.velocity){let e=1+.002*n.velocity.length()/i;if(e>1){let t=i/Math.sqrt(e);C.scale.set(t,t,i*e),C.quaternion.multiply(E.setFromUnitVectors(w,T.copy(n.velocity).normalize()))}}C.updateMatrix(),S.setMatrixAt(r,C.matrix)}),S.instanceMatrix.needsUpdate=!0}}}}function cE(e,t,n,r,i){let a=new te;for(let e of t.bodyTilt.children){if(e.userData.mount!==r.name)continue;let t=e.clone();t.visible=!0,t.position.sub(r.origin),a.add(t)}let o=fu(i,.65,.82),s=r.pos.clone();return e.add(a,o),()=>{eE(a,n,r,r.pos,r.quat),s.copy(r.pos),s.y=.02,eE(o,n,r,s),o.rotateX(-Math.PI/2)}}function lE(e,t,{from:n=0,to:r=e.lengthM,lift:i=0,profile:a,step:o=4,stitch:s=0}={}){let c=[],l=[],u=[],d=[],f=t.length,p=new Z,m=n,h=[];for(let g=n,_=0;;_++){let n=$(e,g);for(let e=0;e<f;e++){let r=t[e],o=a?a(n,e,p):0,v=pa(r);if(c.push(n.x+n.rightX*v+(r-v),n.y+i+o,n.z+n.rightZ*v),a&&l.push(p.r,p.g,p.b),u.push(e/(f-1),g*.085),_&&e){let t=(_-1)*f+e-1;s>0&&e===1?h.push([m,g,t,t+1,0]):d.push(t,t+1,t+f),s<0&&e===f-1?h.push([m,g,t+1,t+f,e]):d.push(t+1,t+f+1,t+f)}}if(g>=r)break;m=g,g=Math.min(r,(Math.floor(g/o)+1)*o)}for(let[n,r,o,m,g]of h){let h=o;for(let o=(Math.floor(n/.5)+1)*.5;o<r;o+=.5){let n=$(e,o),r=a(n,g,p),_=t[g],v=c.length/3;c.push(n.x+n.rightX*_,n.y+i+r,n.z+n.rightZ*_),l.push(p.r,p.g,p.b),u.push(g/(f-1),o*.085),s>0?d.push(h,m,v):d.push(h,v,m),h=v}s>0?d.push(h,m,o+f):d.push(h,o+f,m)}let g=new Te;return g.setAttribute(`position`,new dt(c,3)),g.setAttribute(`uv`,new dt(u,2)),a&&g.setAttribute(`color`,new dt(l,3)),g.setIndex(d),g.computeVertexNormals(),g}function uE(e,t,{from:n,to:r,inner:i=0,outer:a=96,stitch:o=!1}={}){let s=i?[]:[aa,sa];for(let e=i||12;e<=a;e+=4)s.push(e);let c=t<0?s.reverse().map(e=>-e):s,l=new Z(e.groundHex),u=new Z(e.cliffHex),d=l.clone().lerp(new Z(0x9b8871),.58);return lE(e,c,{from:n,to:r,stitch:o&&!i?t:0,profile(t,n,r){let i=c[n],a=Math.sin(t.s*.044+i*.18)+.36*Math.sin(t.s*.13),o=Math.sin(t.s*4.61+i*5.3);if(r.copy(Math.abs(i)<=9.55?d:Math.abs(i)<38?l:u),r.multiplyScalar(1+.13*o+.12*a),e.treeKind===`redwood`&&Math.abs(i)>9.55){let e=Math.sin(t.s*.33+i*.51)+Math.cos(i*.65-t.s*.23);r.multiplyScalar(.62+.15*e)}return $(e,t.s,i).y-t.y}})}function dE(e,t,n){let r=[],i=[],a=[],o=(e,t,a,o)=>{r.push(e,t,a),i.push(o*(1+.04*n),o,o*.92)};o(0,t,0,1.19),o(0,t*.18,0,.34);for(let r=0;r<20;r++){let i=2*Math.PI*r/20,s=e*(r%2?.56:.92)*(1+.13*Math.sin(7*r+n)),c=t*((r%2?.26:.04)+.062*Math.cos(13*r+n*9));o(s*Math.cos(i),c,s*Math.sin(i),r%2?.6:1.05+Math.sin(i+n)*.23);let l=r+2,u=2+(r+1)%20;a.push(0,u,l,1,l,u)}let s=new Te;return s.setAttribute(`position`,new dt(r,3)),s.setAttribute(`color`,new dt(i,3)),s.setIndex(a),s.computeVertexNormals(),s}function fE(e,t,n,r){let i=new ve(e,t,4,2*n,r),a=i.attributes.position,o=new Float32Array(3*a.count);for(let r=0;r<a.count;r++){let i=a.getX(r),s=a.getZ(r),c=Math.round(n*Math.atan2(i,s)/Math.PI)&1,l=c?.89:1;a.setXYZ(r,i*l,a.getY(r),s*l);let u=Math.max(0,a.getY(r)/(t*.5+e));o[3*r]=c?.59:1+.18*u,o[3*r+1]=c?.7:.98+.13*u,o[3*r+2]=c?.69:.89}return i.setAttribute(`color`,new ge(o,3)),i.computeVertexNormals(),i}function pE(e,t=!1){let n=new te,r=new K({color:e===`cactus`?4816976:6832427,roughness:.94,flatShading:!0}),i=new K({color:e===`maple`?0xba4721:e===`redwood`?1660473:5668910,roughness:.86,flatShading:!0,side:2});function a(e,t,r,i,a){let o=new G(e,t);return o.position.set(r,i,a),n.add(o),o}if(e===`maple`)a(new ut(.13,.39,7,7,t?40:1),r,0,3.35,0),a(new ft(3.4),i,0,7.1,0),a(new ft(2.35),i,1.5,5.7,.7);else if(e===`pine`||e===`redwood`){let n=e===`redwood`;r.vertexColors=i.vertexColors=!0,r.color.setHex(n?7422250:6308909),i.color.setHex(n?2119481:4615737),a(function(e){let t=e.attributes.position,n=[];for(let e=0;e<t.count;e++){let r=Math.atan2(t.getZ(e),t.getX(e)),i=(.91+.17*Math.sin(r*7))*(t.getY(e)<0?.58:1.1);n.push(i,i*.94,i*.88)}return e.setAttribute(`color`,new dt(n,3)),e}(new ut(...n?[.31,.91,22,12]:[.13,.39,8,8],t?n?52:45:1)),r,0,n?9.7:3.6,0);let o=n?6:4;for(let e=0;e<o;e++){let t=n?4.15-e*.41:2.6-e*.39,r=n?7.2-e*.44:4.1-e*.2;a(dE(t,r,e),i,0,n?7.5+e*2.72:2.2+e*1.58,0).rotation.y=e*2.4}}else if(e===`cactus`){r.vertexColors=!0,a(fE(.34,5.2,12,t?30:1),r,0,1.7,0);for(let e of[-1,1]){let n=1.5+e*.38;a(fE(.22,.88,8,t?6:1),r,e*.45,n,0).rotation.z=Math.PI/2,a(fE(.22,1.32,8,t?8:1),r,e*.9,n+.66,0)}}else{a(new ut(.18,.44,10,8,t?56:1),r,0,4,0).rotation.z=.11;let e=new Te;e.setAttribute(`position`,new dt([0,0,0,-.63,.75,1.8,0,1.06,1.8,.63,.75,1.8,0,-.8,4.1],3)),e.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]),e.computeVertexNormals();for(let t=0;t<11;t++)a(e,i,-.55,8.9,0).rotation.set((t%3-1)*.32,t*2.4,0,`YXZ`)}return n}function mE(e,t){let n=e.geometry.clone();e.updateMatrix(),n.applyMatrix4(e.matrix),e.position.set(0,0,0),e.quaternion.identity(),e.geometry=n;let{points:r,scale:i,pitch:a}=t,o=n.attributes.position,s=o.array.slice(),c=n.index?.array.slice(),l=new Uint16Array(o.count*4),u=new Float32Array(l.length),d=new Float64Array(4),f=.03*a*a;for(let e=0;e<o.count;e++){let t=e*3,n=e*4;d.fill(1/0);for(let e=0;e<r.length;e++){let a=r[e].pos,o=(a[0]-s[t]*i)**2+(a[1]-s[t+1]*i)**2+(a[2]-s[t+2]*i)**2;if(o>=d[3])continue;let c=3;for(;c&&o<d[c-1];c--)d[c]=d[c-1],l[n+c]=l[n+c-1];d[c]=o,l[n+c]=e}for(let e=0;e<4;e++)u[n+e]=1/(f+d[e])}let p=e=>l[4*e],m=new Float32Array(c?.length||0);if(c)for(let e=0;e<c.length;e++){let t=3*c[e],n=3*c[e-e%3+(e%3+1)%3];m[e]=Math.max((1.95*a/i)**2,3*((s[t]-s[n])**2+(s[t+1]-s[n+1])**2+(s[t+2]-s[n+2])**2))}function h(e,t,n){let r=3*e,i=3*t,a=o.array;return(a[r]-a[i])**2+(a[r+1]-a[i+1])**2+(a[r+2]-a[i+2])**2>m[n]}return e=>{for(let t=0;t<o.count;t++){let n=e[p(t)].group,a=0,c=0,d=0,f=0;for(let o=4*t;o<4*t+4;o++){let t=e[l[o]],s=r[l[o]].pos;if(t.group!==n)continue;let p=u[o];a+=(t.x-s[0]/i)*p,c+=(t.y-s[1]/i)*p,d+=(t.z-s[2]/i)*p,f+=p}o.setXYZ(t,s[3*t]+a/f,s[3*t+1]+c/f,s[3*t+2]+d/f)}if(c){let t=n.index.array;for(let n=0;n<c.length;n+=3){let r=c[n],i=c[n+1],a=c[n+2],o=e[p(r)].group,s=e[p(i)].group===o&&e[p(a)].group===o&&!h(r,i,n)&&!h(i,a,n+1)&&!h(a,r,n+2);t[n]=r,t[n+1]=s?i:r,t[n+2]=s?a:r}n.index.needsUpdate=!0}pT(n)}}function hE(e,t,n){let r=pE(e.column.kind,!0);r.name=`plant.`+e.id,r.position.copy(e.origin),r.rotation.y=e.angle,r.scale.setScalar(e.scale);let i=new Set,a=new Set,o=r.children.map(t=>(i.add(t.geometry),a.add(t.material),mE(t,e.column)));for(let e of i)e.dispose();for(let e of a)e.color.multiply(n);return _E(e,r,o,t,e.column.kind===`cactus`?0xbfcf6e:0xcba068)}function gE(e,t){let{rotation:n,pitch:r,kind:i}=e.column;return t.rotation.set(0,e.angle,0),_E(e,t,t.children.map(t=>{let{width:i,height:a,depth:o}=t.geometry.parameters,s=e=>Math.max(1,Math.ceil(e/r)),c=new it(i,a,o,s(i),s(a),s(o));t.geometry=c,t.position.applyQuaternion(n),t.quaternion.premultiply(n);let l=mE(t,e.column);return c.dispose(),l}),null,i===`sign`?8884892:i===`barrier`?9471352:0xc99762)}function _E(e,t,n,r,i){let a=new U(new we(1,0),new K({color:i,flatShading:!0,roughness:.91}),e.column.points.length);a.frustumCulled=!1,t.add(a),r?.add(t);let o=new J,s=-1;return{tree:t,update:function(){if(e.revision===s)return;s=e.revision;for(let t of n)t(e.cloud);let r=0;for(let t of e.cloud){if(!t.cut)continue;o.position.set(t.x,t.y,t.z);let e=t.r*(.85+.19*Math.sin(r*32.7));o.rotation.set(r*37,r*71,r*97),o.scale.set(e,e*1.13,e),o.updateMatrix(),a.setMatrixAt(r++,o.matrix)}a.count=r,a.instanceMatrix.needsUpdate=!0,t.updateMatrixWorld(!0)}}}function vE(e){if(!e)return;let t=new Set,n=new Set;e.traverse(e=>{e.isInstancedMesh&&e.dispose(),e.geometry&&t.add(e.geometry);let r=Array.isArray(e.material)?e.material:e.material?[e.material]:[];for(let e of r)n.add(e)});for(let e of t)try{e.dispose()}catch{}for(let e of n)try{e.dispose()}catch{}}var yE=null;function bE(e,t,n=!1,r,i){let a=new te,o=new te,s=fu(t,1.9,3.25);a.add(o,s);let c=new K({color:e,metalness:.72,roughness:.28}),l=new K({color:0xb8c0cc,metalness:.88,roughness:.22}),u=new K({color:1447964,metalness:.05,roughness:.9}),d=new K({color:n?1920728:2040877,metalness:.12,roughness:.62}),f=new K({color:n?0xf8fafc:e,metalness:.55,roughness:.22}),p=new at(.262,.078,12,24),m=new ut(.08,.08,.18,10),h=new it(.04,.56,.04),g=e=>{let t=new te;t.position.set(0,.34,e);let n=new G(p,u);n.rotation.y=Math.PI*.5;let r=new G(m,l);r.rotation.z=Math.PI*.5,t.add(n,r);for(let e=0;e<3;e+=1){let n=new G(h,l);n.rotation.x=e/3*Math.PI,t.add(n)}return t},_=hc(r),v=g(-_.front),y=g(_.rear),b=[],x=new te;x.position.set(0,1.02,-.46),o.add(x),o.add(v,y);let S=new G(uu(.46,.34,1.38,.13),c);S.position.set(0,.64,.02);let C=new G(uu(.56,.44,.62,.14),c);C.position.set(0,.88,-.45),C.rotation.x=.25;let w=new K({color:988970,metalness:.9,roughness:.12,transparent:!0,opacity:.34}),T=new G(new it(.46,.26,.06),w);T.position.set(0,1.15,-.58),T.rotation.x=-.55;let E=new K({color:1120295,metalness:.45,roughness:.55}),D=new ie({color:0xfbbf24}),O=new G(new ut(.065,.065,.05,10),E);O.rotation.x=1.05,O.position.set(-.09,1.06,-.51);let k=O.clone();k.position.x=.09;let A=new G(new nt(.048,10),D);A.position.set(-.09,1.07,-.478),A.rotation.x=-.5;let j=A.clone();j.position.x=.09;let M=new G(new it(.11,.07,.03),l);M.position.set(-.42,1.14,-.48);let N=M.clone();N.position.x=.42;let P=new ut(.032,.028,.68,8),F=new G(P,l);F.position.set(-.18,.66,-.66),F.rotation.x=.34;let I=F.clone();I.position.x=.18;let L=new G(new ut(.025,.025,.78,8),l);L.rotation.z=Math.PI*.5,L.position.set(0,1.02,-.46);let R=new ut(.034,.034,.14,8),z=new G(R,u);z.rotation.z=Math.PI*.5,z.position.set(-.36,1.02,-.46);let B=z.clone();B.position.x=.36;let V=new G(new it(.24,.13,.06),new ie({color:0xfff4cc}));V.position.set(0,.88,-.77);let ee=new G(new re(2.2,6.8),new ie({map:function(){if(yE)return yE;let e=document.createElement(`canvas`);e.width=64,e.height=128;let t=e.getContext(`2d`),n=t.createLinearGradient(32,128,32,0);return n.addColorStop(0,`rgba(255, 244, 196, 0.34)`),n.addColorStop(.55,`rgba(255, 232, 165, 0.14)`),n.addColorStop(1,`rgba(255, 232, 165, 0.0)`),t.fillStyle=n,t.beginPath(),t.moveTo(26,128),t.lineTo(38,128),t.lineTo(62,0),t.lineTo(2,0),t.closePath(),t.fill(),yE=new ct(e),yE.colorSpace=H,yE}(),transparent:!0,opacity:.65,depthWrite:!1,blending:2}));ee.rotation.x=-Math.PI*.5,ee.position.set(0,.05,-4.3);let W=new G(uu(.44,.26,.66,.13),c);W.position.set(0,.92,-.05);let ne=new G(new it(.4,.26,.42),l);ne.position.set(0,.52,-.08);let ae=new G(new ut(.06,.075,.85,8),l);ae.rotation.x=Math.PI*.5+.12,ae.position.set(-.28,.45,.58);let oe=ae.clone();oe.position.x=.28;let se=new G(new it(.28,.11,.08),new ie({color:0xff2211})),ce=new G(uu(.48,.16,.72),u);ce.position.set(0,.838,.37);let le=new G(uu(.52,.235,.64,.105),c);le.position.set(0,.86,.67),le.rotation.x=-.22,se.position.set(0,.932,.99);let ue=new nt(.049,12);for(let e of[-1,1]){let t=new G(ue,u);t.position.set(e*.28,.399,1.008);let n=new G(uu(.06,.105,.77),l);n.position.set(e*.156,.426,.41),n.rotation.x=.22;let r=new G(new ut(.014,.014,.16,6),l);r.position.set(e*.395,1.08,-.47),r.rotation.z=-e*.4,b.push(n),o.add(t,n,r)}le.userData.mount=se.userData.mount=`tail`,o.add(ce,le),r&&function(e,t){let{bodyTilt:n,frameMat:r,tireMat:i,steelMat:a,tail:o,tank:s,saddle:c,fairing:l,windscreen:u,fWheel:d,rWheel:f,tailLight:p}=t,m;function h(e,t,r,i,a,o,s,c=.025){let l=new G(uu(a,o,s,c),e);return l.position.set(t,r,i),m&&(l.userData.mount=m),n.add(l),l}if(e===`cruiser`){c.position.y-=.07,s.scale.set(1.24,1.04,1.12),o.scale.set(1.24,.72,1.06),o.rotation.x=0,u.visible=!1,l.scale.set(.73,.8,.88),f.scale.x=1.42;for(let e of[-1,1]){let t=h(i,e*.36,.68,.64,.2,.36,.56,.052);t.rotation.x=-.08,h(a,e*.36,.79,.64,.21,.035,.57),h(a,e*.38,.38,.11,.17,.046,.44)}}if(e===`sport`){o.scale.set(.73,.74,.96),o.rotation.x=-.38,o.position.y+=.05,p.position.y+=.07,l.scale.set(1.28,1.15,1),f.scale.x=1.24;for(let e of[-1,1])h(r,e*.24,.54,-.23,.12,.43,.69,.055).rotation.x=-.44,h(i,e*.296,.58,-.23,.028,.15,.35).rotation.x=-.69}if(e===`tour`||e===`adventure`){let t=e===`tour`;u.scale.set(1.3,1.75,1),u.position.y+=.11;for(let e of[-1,1]){m=null,h(a,e*.24,.78,.66,.028,.03,.48,.009),h(a,e*.24,.735,.81,.03,.14,.03,.008).rotation.x=.38,m=e<0?`pannierL`:`pannierR`;let[n]=bu[m].center;h(t?r:a,...bu[m].center,...bu[m].size,t?.08:.025),h(i,n,.9,.68,.297,.054,.66),h(p.material,n,.8,1.006,.2,.048,.02),h(i,n,.89,1.013,.09,.092,.023)}t&&(m=`topBox`,h(r,...bu[m].center,...bu[m].size,.078),h(i,0,1.11,.84,.75,.035,.39),h(p.material,0,1.11,1.04,.47,.049,.02))}if(m=null,e===`dirt`||e===`adventure`){let t=e===`dirt`;t&&(o.scale.set(.54,.52,1.1),c.scale.set(.62,.85,1.1),u.visible=!1,l.scale.set(.62,.95,.78),s.scale.set(.71,.92,1),p.scale.set(.7,.43,1)),h(r,0,.81,-.86,.22,.058,.58).rotation.x=.05,h(a,0,.33,-.12,.44,.056,.48);for(let e of[d,f]){t&&(e.scale.x=.74);let n=new U(new it(.105,.043,.041),i,40),r=new J;for(let e=0;e<40;e++){let t=e*Math.PI/20;r.position.set(e%2==0?.039:-.039,.32*Math.cos(t),.32*Math.sin(t)),r.rotation.x=t,r.updateMatrix(),n.setMatrixAt(e,r.matrix)}e.add(n)}}}(r.model,{bodyTilt:o,frameMat:c,tireMat:u,steelMat:l,tail:le,tank:W,saddle:ce,fairing:C,windscreen:T,fWheel:v,rWheel:y,tailLight:se});let de=new G(new xe(.069,.75,12),new ie({color:3718648,transparent:!0,opacity:.88}));de.rotation.x=Math.PI*.5,de.position.set(-.28,.4,1.38);let fe=de.clone();fe.position.x=.28,o.add(fe),de.visible=!1,o.add(S,C,T,O,k,A,j,M,N,F,I,L,z,B,V,ee,W,ne,ae,oe,se,de);for(let e of[L,z,B])x.attach(e);let{rider:pe,torso:Y,neck:me,head:he,armL:ge,armR:ve,suit:X,fit:ye}=mu(d,f,i),Z=function(e){let t=new be(Array.from({length:20},(e,t)=>e4(t/20)),!0),n=new U(new _e(t,20,C2,6,!0),ww(0xf1eade),16);n.instanceMatrix.setUsage(q),n.frustumCulled=!1;let r=new te,i=new te,a=new K({color:0xaa5d2b,roughness:.78}),o=ww(0xc0ccd7),s=new K({color:1909289,roughness:.68});function c(e,t,n,r,i,a){let o=new G(new ut(n,t,i-r,10),a);o.position.y=(r+i)/2,e.add(o)}c(r,.017,.039,-.065,.86,a),c(r,.02,.023,-.054,.14,s),c(r,.038,.039,.76,.781,o),c(i,.015,.015,-.065,.63,o),c(i,.017,.017,-.03,.14,s);let l=new G(new at(.048,.015,8,12,Math.PI*.84),o);l.position.set(-.048,.63,0),i.add(l);for(let t of[n,r,i])t.visible=!1,t.userData.handheld=!0,e.add(t);let u=Sw(),d=Sw();return(e,t)=>{if(n.visible=e.weapon===`chain`&&!!e.chain,r.visible=e.weapon===`club`,i.visible=e.weapon===`crowbar`,n.visible&&function(e,t){let{rings:n,grip:r}=t,i=Ew.copy(r);for(let t=0;t<16;t++){let r=n[t],a=n[t+1];tT.copy(Cw).applyQuaternion(r.quat),eT.copy(r.pos).addScaledVector(tT,-S2/2),a&&(nT.copy(Cw).applyQuaternion(a.quat).multiplyScalar(S2/2).add(a.pos),eT.lerp(nT,.5)),Tw.position.lerpVectors(i,eT,.5),rT.subVectors(i,eT),Tw.scale.y=Math.max(.7,rT.length()/S2),Tw.quaternion.setFromUnitVectors(tT,rT.normalize()).multiply(r.quat),Tw.updateMatrix(),e.setMatrixAt(t,Tw.matrix),i.copy(eT)}e.instanceMatrix.needsUpdate=!0}(n,e.chain),!r.visible&&!i.visible)return;let a=r.visible?r:i;e5(e,t,u,d),e.snag?.end&&d.copy(e.snag.end),a.position.copy(u),a.quaternion.setFromUnitVectors(Cw,d.sub(u).normalize())}}(o);o.add(pe);let Se=null,Ce=null;return n&&((Se=new G(new rt(.12,8,8),new ie({color:0xff2222}))).position.set(-.24,1.24,-.58),(Ce=new G(new rt(.12,8,8),new ie({color:2254591}))).position.set(.24,1.24,-.58),o.add(Se,Ce)),{root:a,bodyTilt:o,bars:x,swingarms:b,forkL:F,forkR:I,chassis:S,tank:W,fairing:C,windscreen:T,headLens:V,engineBlock:ne,shadow:s,tail:le,tailLight:se,secondFlame:fe,fWheel:v,rWheel:y,rider:pe,torso:Y,neck:me,head:he,armL:ge,armR:ve,suit:X,fit:ye,equip:Z,nitroFlame:de,strobeL:Se,strobeR:Ce}}function xE(e,{container:t=document.body}={}){let n=e,r=new Se({antialias:!0});r.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),r.setSize(window.innerWidth,window.innerHeight),r.toneMapping=4,r.toneMappingExposure=1.08,t.appendChild(r.domElement);let i=new ye;r.xr.setReferenceSpaceType(`local`);let a=new te,o=function(e){let t=document.createElement(`canvas`);t.width=768,t.height=144;let n=t.getContext(`2d`),r=new ct(t);r.colorSpace=H,r.generateMipmaps=!1,r.minFilter=Ce;let i=new ie({map:r,toneMapped:!1,transparent:!0}),a=new G(new re(.64,.12),i);a.visible=!1,a.position.set(0,-.31,-1.02),a.rotation.x=-.28,a.renderOrder=10,e.add(a);let o;return{show:function(e,t){if(a.visible=t,!t)return;let i=e.player,s=i.dead?`FATAL CRASH`:i.wrecked?`OUT OF RACE`:i.busted?`BUSTED`:i.finished?`FINISH #`+i.finishPosition:``,c=Math.round(Math.hypot(i.speedMs,i.lateralVel)*2.237),l=s||(i.crash?`RIDER DOWN`:c+` MPH   G`+i.bike.gear+`   #`+e.getPosition()+`   `+i.weapon.toUpperCase()),u=s?`A  /  Replay race`:e.raceTime>0?`LT Kick    RT Strike    R grip Nitro`:`Left stick to ride    /    Right stick to lean`,d=l+u;d!==o&&(o=d,n.clearRect(0,0,768,144),n.fillStyle=`#07101aed`,n.beginPath(),n.roundRect(0,0,768,144,23),n.fill(),n.textAlign=`center`,n.fillStyle=s?`#ffa998`:`#ffbf54`,n.font=`bold 50px system-ui`,n.fillText(l,384,66,738),n.fillStyle=`#ecf4fc`,n.font=`600 27px system-ui`,n.fillText(u,384,115,732),r.needsUpdate=!0)},dispose:function(){a.removeFromParent(),a.geometry.dispose(),i.dispose(),r.dispose()}}}(a),s=new fe(66,window.innerWidth/Math.max(1,window.innerHeight),.15,480),c=new fe(66,1,.15,480);a.add(s),i.add(a);let l=null;try{let e=new et(r),t=new ot;try{l=e.fromScene(t,.035)}finally{t.dispose(),e.dispose()}i.environment=l.texture,i.environmentIntensity=.68}catch{}let u=function(){let e=document.createElement(`canvas`);e.width=512,e.height=512;let t=e.getContext(`2d`);t.fillStyle=`#2c2f36`,t.fillRect(0,0,512,512);for(let e=0;e<32e3;e+=1){let n=Math.imul(e^e<<13,73244475),r=32+(n>>>6&31);t.fillStyle=`rgb(${r},${r+1},${r+3})`,t.fillRect((n>>>12)%512,(n>>>22)%512,2,2)}t.fillStyle=`rgba(18, 20, 24, 0.21)`,t.fillRect(96,0,48,512),t.fillRect(190,0,48,512),t.fillRect(280,0,48,512),t.fillRect(374,0,48,512),t.fillStyle=`#e2e8f0`,t.fillRect(18,0,10,512),t.fillRect(484,0,10,512),t.fillStyle=`#f59e0b`,t.fillRect(245,0,6,512),t.fillRect(261,0,6,512);let n=new ct(e);n.wrapS=Ee,n.wrapT=ue,n.colorSpace=H,n.anisotropy=4;let r=t.getImageData(0,0,512,512).data,i=new Float32Array(262144);for(let e=0;e<262144;e+=1){let t=e*4;i[e]=(r[t]*.299+r[t+1]*.587+r[t+2]*.114)/255}let a=new Uint8Array(1048576),o=(e,t)=>i[(t+512)%512*512+(e+512)%512];for(let e=0;e<512;e+=1)for(let t=0;t<512;t+=1){let n=(o(t+1,e)-o(t-1,e))*2.2,r=(o(t,e+1)-o(t,e-1))*2.2,i=-n,s=1/Math.hypot(i,r,1),c=(e*512+t)*4;a[c]=Math.round((i*s*.5+.5)*255),a[c+1]=Math.round((r*s*.5+.5)*255),a[c+2]=Math.round((s*.5+.5)*255),a[c+3]=255}let s=new pt(a,512,512,pe);return s.wrapS=Ee,s.wrapT=ue,s.colorSpace=``,s.needsUpdate=!0,{map:n,normalMap:s}}(),d,f=du(),p=`chase`;i.matrixWorldAutoUpdate=!1;let m,h=null,g=null,_=null,v=null,y=null,b=[],x=[],S=[],C=new Map,w,T,E,D=[],O=[];function k(e){O.length=0,h&&(i.remove(h),vE(h));for(let e of D)try{e.dispose()}catch{}D=[],h=new te,m=new te,h.add(m),n=e,T=function(e,t,n){let r,i=0,a=new X,o=new X,s=new X,c=new X,l=new le,u=new Z,d=new Z;return function(){if(!t||i===t.serial)return;if(!r){let t=function(){let e=new Uint8Array(65536),t=6256609;for(let n=0;n<e.length;n++)t=Math.imul(t,1664525)+0x3c6ef35f>>>0,e[n]=t>>>24;let n=new pt(e,128,128);return n.wrapS=n.wrapT=ue,n.generateMipmaps=!0,n.minFilter=oe,n.magFilter=Ce,n.needsUpdate=!0,n}();n.push(t);let i=new ie({map:t,transparent:!0,depthWrite:!1,alphaTest:.015,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1,side:2});i.forceSinglePass=!0,i.onBeforeCompile=dT,r=new U(new re,i,s9),r.frustumCulled=!1,r.instanceMatrix.setUsage(q),r.name=`surface.stains`,e.add(r)}let{serial:f,rows:p}=t,m=Math.max(i,f-s9);for(let e=m;e<f;e++){let t=e%s9,n=t*11,i=p[n+6],f=p[n+7];s.set(-p[n+8],1,-p[n+9]).normalize(),a.fromArray(p,n),o.fromArray(p,n+3).sub(a),a.addScaledVector(o,.5);let m=o.length();m<1e-4&&o.set(Math.sin(e*7.3),0,Math.cos(e*7.3)),o.projectOnPlane(s).normalize(),c.crossVectors(o,s).multiplyScalar(3*i),o.multiplyScalar(m+3*i),l.makeBasis(c,o,s).setPosition(a),r.setMatrixAt(t,l),u.setRGB(.095+.325*f,.002+.003*f,.006+.004*f),d.setRGB(.128+.067*f,.052+.026*f,.007+.008*f),r.setColorAt(t,u.lerp(d,Math.sqrt(p[n+10])))}for(let e of[r.instanceMatrix,r.instanceColor]){e.clearUpdateRanges();let t=m%s9,n=f-m,r=e.itemSize,i=Math.min(n,s9-t);e.addUpdateRange(t*r,i*r),n>i&&e.addUpdateRange(0,(n-i)*r),e.needsUpdate=!0}i=f,r.count=Math.min(s9,f)}}(h,n.stains,D);let t=n.track;i.background=new Z(t.skyHorizon),i.fog=new de(t.fogHex,.006);let r=function(e){let t=document.createElement(`canvas`);t.width=2048,t.height=512;let n=t.getContext(`2d`),r=e=>`#`+e.toString(16).padStart(6,`0`),i=n.createLinearGradient(0,95,0,285);i.addColorStop(0,r(e.skyTop)),i.addColorStop(.47,e.hasOcean?`#5da8d7`:e.id===`sierra`?`#995772`:`#6da5ac`),i.addColorStop(.86,r(e.skyHorizon)),i.addColorStop(1,r(e.fogHex)),n.fillStyle=i,n.fillRect(0,0,t.width,t.height);let a=e.climate===`alpine`?205:e.world?222:244;for(let r=0;r<3;r++){n.beginPath(),n.moveTo(0,512);for(let i=0;i<=t.width;i+=4){let o=i/t.width*2*Math.PI,s=Math.sin(13*o+r)*5+Math.sin(28*o-r)*3+Math.sin(63*o)*1.8;n.lineTo(i,a+r*5+s*(e.hasOcean?.5:1.4))}n.lineTo(t.width,512),n.fillStyle=[`#846f8040`,`#6b728344`,`#52657655`][r],n.fill()}n.translate(1430,0),n.scale(2,1),n.translate(-1430,0);let o=n.createRadialGradient(1430,222,0,1430,222,84);if(o.addColorStop(0,`#fffdea`),o.addColorStop(.095,`#fff7c7`),o.addColorStop(.1,`#fff5b988`),o.addColorStop(1,`#ffd59200`),n.fillStyle=o,n.fillRect(1340,132,180,180),e.world){n.resetTransform();let i=n.createLinearGradient(0,a-12,0,a+30);i.addColorStop(0,r(e.fogHex)+`00`),i.addColorStop(1,r(e.fogHex)),n.fillStyle=i,n.fillRect(0,a-12,t.width,t.height-a+12)}let s=new ct(t);return s.colorSpace=H,s}(t);D.push(r),g=new G(new rt(420,72,48),new ie({map:r,side:1,fog:!1,depthWrite:!1,toneMapped:!t.world})),m.add(g);let a=new ce(t.skyTop,t.groundHex,1.05),o=new he(t.sunHex,1.9);o.position.set(45,72,-35),_=new ae(0xff2222,0,26,.8),h.add(a,o),m.add(_);let s=new K({map:u.map,normalMap:u.normalMap,normalScale:new lt(.75,.75),roughness:.78,metalness:.05}),c=new K({map:t.world?d||=function(){let e=new Uint8Array(262144),t=2077;function n(e){let n=Float32Array.from({length:e*e},()=>(t=Math.imul(1664525,t)+0x3c6ef35f>>>0)/4294967296-.5),r=e-1;return(t,i)=>{let a=t*e/256,o=i*e/256,s=Math.floor(a),c=Math.floor(o),l=s&r,u=s+1&r,d=(c&r)*e,f=(c+1&r)*e,p=a-s,m=o-c;return(n[l+d]*(1-p)+n[u+d]*p)*(1-m)+(n[l+f]*(1-p)+n[u+f]*p)*m}}let r=n(8),i=n(32),a=n(128),o=n(256);for(let t=0;t<256;t++)for(let n=0;n<256;n++){let s=4*(t*256+n),c=r(n,t),l=180+65*c+75*i(n,t)+71*a(n,t)+98*o(n,t);e[s]=Math.min(255,l+12*c),e[s+1]=Math.min(255,l),e[s+2]=Math.min(255,l-15*c),e[s+3]=255}let s=new pt(e,256,256);return s.wrapS=s.wrapT=ue,s.generateMipmaps=!0,s.minFilter=oe,s.magFilter=Ce,s.needsUpdate=!0,s}():null,vertexColors:!0,roughness:.96,metalness:0,flatShading:!0}),l=new K({color:9132587,roughness:.88}),f=new K({color:9741240,roughness:.86}),p=new K({color:0xfacc15,roughness:.45,metalness:.2}),v=new te;w=function(e,t,n,r){let i=function(e,t){let n=pE(e.treeKind),r=new tt().setFromObject(n).getBoundingSphere(new Q),i=new Map,a=new Set;for(let e of n.children){i.has(e.material)||i.set(e.material,[]),e.updateMatrix();let t=e.geometry.clone().applyMatrix4(e.matrix);t.deleteAttribute(`uv`),i.get(e.material).push(t),a.add(e.geometry)}for(let e of a)e.dispose();let o=[];for(let[e,n]of i){let r=vw(n);for(let e of n)e.dispose();let i=new U(r,e,2304);i.frustumCulled=!1,i.instanceMatrix.setUsage(q),i.setColorAt(0,new Z),i.instanceColor.setUsage(q),t.add(i),o.push(i)}let s=new J,c=[],l=new Map,u=new ne,d=new le,f=new Int32Array(o[0].instanceMatrix.count),p=0,m=-1;function h(t,n,i){p=0,m=-1,a7(e,t,n,328,(t,n,i,a,o,l,u)=>{let d=l||$(e,t,n);s.position.set(d.x,d.y,d.z),s.rotation.y=o,s.scale.setScalar(a),s.updateMatrix();let f=c[p++]||={matrix:new le,sphere:new Q,tint:new Z};f.id=u,f.matrix.copy(s.matrix),f.sphere.copy(r).applyMatrix4(f.matrix);let m=Math.sin(o*3.1);f.tint.setRGB(1+.18*m,1+.055*m,1-.09*m).multiplyScalar(.86+.21*Math.sin(a*61))},i)}return h.view=n=>{n&&u.setFromProjectionMatrix(d.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse));for(let e of l.values())e.tree.visible=!1;let r=0,i=!1;for(let a=0;a<p;a++){let s=c[a],d=e.stems?.get(s.id);if(d?.cloud){let e=l.get(d);e||l.set(d,e=hE(d,t,s.tint)),e.tree.visible=!0,e.update()}else if(!n||u.intersectsSphere(s.sphere)){if(r>=m||f[r]!==a){i=!0,f[r]=a;for(let e of o)e.setMatrixAt(r,s.matrix),e.setColorAt(r,s.tint)}r++}}m=r;for(let e of o)e.count=r,i&&(e.instanceMatrix.needsUpdate=!0,e.instanceColor.needsUpdate=!0)},h}(e,t),a=new Map,o,s,c,l;function u(e,i=!1){let a=new G(e,i?n:r);return t.add(a),a}if(e.world){let t=function(e,t,n){let r,i,a=new Map,o=[];function s({i:n,j:r,key:i}){let o=[];(function(e,t,n){let{world:r}=e,i=new Z(e.groundHex),a=new Z(e.cliffHex),o=new Z(0xab967f),s=new Z(0xe3edf0),c=new Z,l=[!1,!0].map(t=>{let n=[],l=[],u=[],d=[],f=new Map;function p(d){let p=f.get(d);if(p!==void 0)return p;let m=n.length/3,{x:h,y:g,z:_,lateral:v,s:y,edge:b,dist:x}=d;if(n.push(h,g,_),t)l.push(.5+.5*(b===0?Math.sign(v):v/(x-b)),y*.085);else{let t=r.ground(h,_),n=Math.hypot(t.dx,t.dz);c.copy(i).lerp(a,se.smoothstep(n,.08,.45)),e.climate===`alpine`&&c.lerp(s,se.smoothstep(g,2210,2910)*.82),c.lerp(o,1-se.smoothstep(b,0,3.5));let d=se.smoothstep(n,.19,.64),f=Math.sin(g*1.3+Math.sin(.11*h)+Math.cos(.18*_)),p=1.33+.13*Math.sin(h*.25+_*.18)+.12*Math.sin(_*11+h*47)+d*f*.18;l.push(c.r*p,c.g*p,c.b*p),u.push(h/16,_/16)}return f.set(d,m),m}return{triangle:function(e,t,n){d.push(p(e),p(t),p(n))},finish:function(){if(!d.length)return null;let e=new Te;return e.setAttribute(`position`,new dt(n,3)),e.setAttribute(t?`uv`:`color`,new dt(l,t?2:3)),t||e.setAttribute(`uv`,new dt(u,2)),e.setIndex(d),e.computeVertexNormals(),e}}});function u(e,t){let n=e.edge/(e.edge-t.edge),r=Math.abs(t.s-e.s)<=8,i=r?e.s+n*(t.s-e.s):e.s;return{x:e.x+n*(t.x-e.x),y:e.y+n*(t.y-e.y),z:e.z+n*(t.z-e.z),lateral:r?t.lateral:e.lateral,s:i,edge:0}}function d(e,t,n){let r=+(e.edge<=0),i=+(t.edge<=0),a=+(n.edge<=0);if(r===i&&r===a){l[r].triangle(e,t,n);return}if(r===i)return d(n,e,t);if(a===r)return d(t,n,e);let o=r?u(e,t):u(t,e),s=r?u(e,n):u(n,e);l[r].triangle(e,o,s),l[i].triangle(o,t,n),l[i].triangle(n,s,o)}let f=t*64,p=n*64;for(let e=f;e<f+64;e+=2)for(let t=p;t<p+64;t+=2){let n=r.cellSize(e,t);for(let i=e;i<e+2;i+=n)for(let e=t;e<t+2;e+=n){let t=r.vertex(i,e),a=r.vertex(i+n,e),o=r.vertex(i,e+n),s=r.vertex(i+n,e+n);d(t,o,a),d(s,a,o)}}return l.map(e=>e.finish())})(e,n,r).forEach((e,n)=>{e&&o.push(t(e,!!n))}),a.set(i,{i:n,j:r,meshes:o})}return(t,c,l=e.world.sample(t,c))=>{let u=Math.floor(l.x/64),d=Math.floor(l.z/64);if(u===r&&d===i){o.length&&s(o.pop());return}let f=r===void 0;o.length=0,r=u,i=d,n(t,c,l);for(let[e,{i:t,j:n,meshes:r}]of a)if(!(Math.abs(t-u)<=5&&Math.abs(n-d)<=5)){for(let e of r)e.geometry.dispose(),e.removeFromParent();a.delete(e)}for(let e=u-5;e<=u+5;e++)for(let t=d-5;t<=d+5;t++){let n=e+`,`+t;if(a.has(n))continue;let r=Math.abs(e-u),i=Math.abs(t-d);f||Math.max(r,i)<5?s({i:e,j:t,key:n}):o.push({i:e,j:t,key:n,distance:r*r+i*i})}o.sort((e,t)=>t.distance-e.distance),o.length&&s(o.pop())}}(e,u,i);return t(36,0),Object.assign(t,{view:i.view})}function d(t,n){let r=t*128,i=r+128;if(n===0)return[u(uE(e,-1,{from:r,to:i,stitch:!0})),u(lE(e,[-aa,aa],{from:r,to:i,step:.5}),!0),u(uE(e,1,{from:r,to:i,stitch:!0}))];let a=Math.abs(n)*96;return[u(uE(e,Math.sign(n),{from:r,to:i,inner:a,outer:a+96}))]}function f(e,t){let n=Math.round(e/48),r=Math.round(t/48);(n!==c||r!==l)&&(c=n,l=r,i(n*48,r*48));let u=Math.floor(e/128),f=Math.trunc(t/96);if(u!==o||f!==s){o=u,s=f;for(let[e,t]of a)if(!(Math.abs(t.i-u)<=3&&Math.abs(t.j-f)<=3)){for(let e of t.parts)e.geometry.dispose(),e.removeFromParent();a.delete(e)}for(let e=u-3;e<=u+3;e++)for(let t=f-3;t<=f+3;t++){let n=e+`,`+t;a.has(n)||a.set(n,{i:e,j:t,parts:d(e,t)})}}}return f(36,0),Object.assign(f,{view:i.view})}(t,v,s,c),E=Number.isFinite(Cm(t))?function(e,t,n){let{water:r,track:i}=t,a={clock:{value:0},solar:{value:new Z(i.sunHex)},horizon:{value:new Z(i.skyHorizon)},zenith:{value:new Z(i.skyTop)}},o=function(e,t,n){let r=new G(new re(1500,1500),new st({uniforms:n,transparent:!0,depthWrite:!1,vertexShader:oT,fragmentShader:cT+`
    void main() {
      vec3 ray=cameraPosition-world;
      float dist=length(ray);
      vec3 v=ray/dist;
      vec2 lean=slope(world.xz,dist);
      vec3 n=normalize(vec3(-lean.x,1.,-lean.y));
      float angle=clamp(dot(v,n),0.,1.);
      vec3 r=reflect(-v,n);
      float fresnel=.04+.96*pow(1.-angle,5.);
      float glint=max(0.,dot(r,normalize(vec3(45.,72.,-35.))));
      float sky=clamp(.18+1.15*r.y,0.,1.);
      vec3 reflected=mix(horizon,zenith,sky);
      vec3 sea=vec3(.006,.177,.217)*(.14+.86*solar);
      float sparkle=1.6*pow(glint,105.)+3.5*pow(glint,650.);
      float opacity=mix(.34,.91,smoothstep(1.,30.,dist));
      vec3 color=mix(sea,reflected,fresnel)+sparkle*solar;
      color=mix(color,horizon,smoothstep(96.,398.,dist));
      gl_FragColor=vec4(color,min(.99,opacity+.57*fresnel+.32*sparkle));
    `+sT}));return r.rotation.x=-Math.PI*.5,r.position.y=Cm(e),r.renderOrder=3,t.add(r),r}(i,e,a),s=[],c,l=[];return(t,i)=>{if(a.clock.value+=t,o.position.x=i[0],o.position.z=i[2],!r?.patches?.size&&!c)return;let u=[...r.patches].filter(e=>e.columns);if(!(u.length===l.length&&u.every((e,t)=>l[t]===e.columns))){for(l=u.map(e=>e.columns);s.length<u.length;)s.push(lT(e,r,a,n));for(let[e,t]of s.entries())t(u[e]);c??=function(e,t,n){let r=3072,i=new U(new re(2,2),new st({uniforms:n,transparent:!0,depthWrite:!1,vertexShader:`
    varying vec2 q;
    varying float depth;
    varying vec2 dye;
    void main() {
      q=position.xy;
      dye=instanceMatrix[2].xy;
      vec4 center=viewMatrix*instanceMatrix[3];
      center.xy+=q*instanceMatrix[0].x;
      depth=instanceMatrix[1].y;
      gl_Position=projectionMatrix*center;
    }`,fragmentShader:`
    varying vec2 q;
    varying float depth;
    uniform vec3 solar;
    varying vec2 dye;
    uniform float clock;
    void main() {
      float r=length(q);
      if(r>1.)discard;
      if(dye.x>0.) {
        // Reconstruct an optical slice, with softly varying extinction
        // inside the cell. Transport and total dye come from the GPU.
        float t=clock*.82+dye.y;
        float v=sin(3.3*q.x+2.2*q.y+t);
        float w=cos(9.9*q.y-4.5*q.x+v*3.-t);
        float extinction=dye.x*(1.11+.37*v+.25*w)*(1.-smoothstep(.02,1.,r));
        vec3 cloud=mix(vec3(.12,.0006,.001),vec3(.62,.006,.015),.46+.26*w+.27*v);
        gl_FragColor=vec4(cloud*(.3+solar),1.-exp(-extinction));
      } else {
      float rim=smoothstep(.56,.9,r);
      float glint=1.-smoothstep(.08,.30,length(q-vec2(-.36,.49)));
      float a=(.15+rim*.87+glint*.87)*(1.-smoothstep(.89,1.,r));
      vec3 hue=mix(vec3(.19,.57,.69),vec3(.96,1.,1.),rim+glint);
      gl_FragColor=vec4((.44+solar)*hue,a*exp(.15*depth));
      }
    `+sT}),r);i.instanceMatrix.setUsage(q),i.frustumCulled=!1,i.renderOrder=2,e.add(i);let a=new le;return e=>{let n=0;for(let o of e){let e=o.columns;for(let s=0;s<1024&&n<r;s++){let c=s*8,l=e[c],u=e[c+4],d=o.x+fn(s%32),f=o.z+fn(Math.floor(s/32));if(u>4e-6){let o=e[c+5]/u,l=Math.sqrt(Math.max(0,e[c+6]/u-o*o)),p=l>.35*.24?3:1;for(let e=0;e<p&&n<r;e++){let r=p===1?1:e===0?.5:.25,c=Math.min(0,o+l*Math.SQRT2*(e===2?1:-e)),m=1027*s+379*e,h=cn*(.89+.44*uT(m)),g=r*u*117/h**2;a.makeScale(h,c,0),a.elements[8]=g,a.elements[9]=uT(m+31)*Math.PI*2,a.setPosition(d+(uT(m*17+46)-.5)*cn*.47,t.y+c,f+(uT(m*29+5)-.5)*cn*.47),i.setMatrixAt(n++,a)}}if(l<15e-8)continue;let p=e[c+1]/l,m=Math.sqrt(Math.max(0,e[c+2]/l-p*p)),h=Math.min(19,Math.ceil(l/31e-7)),g=Math.cbrt(3*l/(4*Math.PI*1.2*h));for(let e=0;e<h&&n<r;e++){let r=s*341+e*475,o=uT(r+6),c=uT(3*r-4),l=Math.min(.008,p+m*(uT(179*r+89)-.5)*3.46),u=Math.min(.047,g*(.52+.9*uT(r-3)));a.makeScale(u,l,1),a.setPosition(d+(o-.5)*cn,t.y+l,f+(c-.5)*cn),i.setMatrixAt(n++,a)}}}i.visible=n>0,i.count=n,n&&(i.instanceMatrix.clearUpdateRanges(),i.instanceMatrix.addUpdateRange(0,n*16),i.instanceMatrix.needsUpdate=!0)}}(e,r,a),c(u)}}}(v,n,D):null;let y=[t.id===`sierra`?`SIERRA PASS`:t.id===`redwood`?`REDWOOD 101`:`PACIFIC HWY 1`,`NEXT FUEL 2 MI`,`CURVE AHEAD`,`ULG2 EXPRESSWAY`,`SPEED LIMIT 55`],k=(e,t)=>{let n=document.createElement(`canvas`);n.width=512,n.height=224;let r=n.getContext(`2d`);r.fillStyle=`#0f3d2e`,r.fillRect(0,0,512,224),r.strokeStyle=`#f8fafc`,r.lineWidth=10,r.strokeRect(14,14,484,196),r.fillStyle=`#f8fafc`,r.font=`bold 46px ui-sans-serif, system-ui, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(e,256,94,452),r.fillStyle=`#fbbf24`,r.font=`bold 28px ui-monospace, monospace`,r.fillText(t,256,156,452);let i=new ct(n);return i.colorSpace=H,i.needsUpdate=!0,D.push(i),i},N=new it(.32,6.2,.32),P=new it(7.2,3.1,.28);for(let e=180;!t.world&&e<t.lengthM-160;e+=360){let n=(e/360|0)%2==0?1:-1,r=$(t,e,n*(aa+4.8)),i=Math.floor(e/360),a=Math.max(.2,(t.lengthM-e)/1609.344).toFixed(1),o=k(y[i%y.length],`FINISH ${a} MI`),s=new te,c=new G(N,l);c.position.set(-2.6,3.1,0);let u=new G(N,l);u.position.set(2.6,3.1,0);let d=new K({map:o,roughness:.45,metalness:.1}),f=new G(P,[l,l,l,l,d,d]);f.position.set(0,5.4,0),s.add(c,u,f),s.position.set(r.x,r.y,r.z),s.rotation.y=-r.yaw,v.add(s)}function F(e,n,r){let i=$(t,e,0),a=t.world?.halfWidthAt(i.s,-1)??6.75,o=t.world?.halfWidthAt(i.s,1)??6.75,s=(o-a)/2,c=new te,l=new it(1.1,9,1.1),u=new G(l,p);u.position.set(-a-1,4.5,0);let d=u.clone();d.position.x=o+1;let f=new G(new it(a+o+3,1.8,.9),p);f.position.set(s,8.6,0);let m=new G(new re(7.5,2.6),new ie({map:k(n,r)}));m.position.set(s,8.6,.46),c.add(u,d,f,m),c.position.set(i.centerX,i.y,i.centerZ),c.rotation.y=-i.yaw,v.add(c)}F(t.lengthM-6,`FINISH`,t.name.toUpperCase());for(let[e,n]of(t.checkpoints||[]).entries())F(n.station,n.name.toUpperCase(),`SPLIT `+(e+1));h.add(v),C=new Map;let I=function(e,t,n){let r=new K({color:1120034});function i(e,t,n,r){let i=new G(new it(...n),t);return i.position.set(...r),e.add(i),i}function a(e,t){let n=new te;for(let r of ba[e])i(n,t,r.size,r.center);return n}let o=a(`fence`,e),s=a(`barrier`,t);for(let e of[-1.65,1.65])i(s,n,[.43,.14,.34],[0,.86,e]);function c(e){let o=a(`sign`,r);o.children[0].material=t;for(let t of[-1,1]){i(o,n,[1.1,1.3,.01],[0,1.84,t*.07]);for(let n of[-1,1])i(o,r,[.26,.71,.008],[0,1.84+n*.22,t*.075]).rotation.z=e*n*.82}return o}return{fence:o,barrier:s,left:c(-1),right:c(1)}}(l,f,p);for(let e of t.props){let n=$(t,e.s,e.lateral),r=I[e.kind===`sign`?n.curvature>0?`right`:`left`:e.kind].clone();r.position.set(n.x,n.y,n.z),r.name=`fixture.`+e.id,r.quaternion.copy(eo(e.kind,new X(-n.cross,1,n.slope).normalize())),r.rotateOnWorldAxis(new X(0,1,0),-n.yaw),h.add(r),C.set(e.id,{mesh:r,id:`P`+e.id})}A(),b=n.cops.map(j),x=n.rivals.map(j),S=n.traffic.map(M),i.add(h),i.updateMatrixWorld(!0)}function A(){let e=n.player;v=bE(e.isCop?1976635:hc(e.bike).color,f,!!e.isCop,e.bike,e.profile),v.owner=e,v.head.name=`player.helmet`,y=sE(v,f),y.head.name=`wreck.helmet`,m.add(v.root,y.root)}function j(e){let t=bE(e.isCop?1976635:e.color,f,!!e.isCop,e.bike,e.profile);return t.root.name=e.id,t.owner=e,m.add(t.root),e.isCop||(t.fit(e),t.far=bw(t.bodyTilt,t.shadow),m.add(t.far.root)),t}function M(e){let t=function(e,t){let n=new te,r=e.kind===`van`,i=new K({color:e.color,metalness:.45,roughness:.29}),a=new K({color:1385522,metalness:.78,roughness:.16}),o=new K({color:1185054,roughness:.87}),s=new K({color:0xbac0c7,metalness:.8,roughness:.25}),c=r?1.97:1.44,l=2*ns(e);n.add(fu(t,3.1,l*1.35)),pu(n,uu(1.93,.69,l,.14),i,0,.645,0),pu(n,uu(1.77,c-.76,r?3.85:2.52,.26),a,0,(c+.76)/2,.25),pu(n,uu(1.56,.105,r?3.46:1.98),i,0,c,.25),pu(n,uu(1.75,.15,.95),i,0,.95,-l/2+.55);let u=new ie({color:0xfff4cf}),d=new ie({color:0xff2336});n.wheels=[],n.eye=new J,n.eye.position.set(-.37,1.31,-.93),n.add(n.eye);let f=new ut(ts,ts,.23,16),p=new ut(.195,.195,.25,12);for(let e of[-1,1]){pu(n,uu(1.88,.15,.14),s,0,.42,e*l/2),pu(n,uu(.56,.185,.05),o,0,.68,e*l/2),pu(n,uu(.085,c-.96,.13),i,e*.88,(c+.92)/2,.14),pu(n,uu(.23,.13,.14),i,e*.98,1.06,-.85),pu(n,uu(.47,.15,.09),u,e*.63,.77,-l/2),pu(n,uu(.46,.17,.09),d,e*.63,.77,l/2);for(let t of[-1,1]){let r=t*l*.32,a=new te;a.position.set(e*es,.34,r),a.rotation.order=`YXZ`,n.add(a),pu(a,f,o,0,0,0).rotation.z=Math.PI/2,pu(a,p,s,0,0,0).rotation.z=Math.PI/2,pu(a,uu(.012,.29,.066,.01),i,.129*e,0,0),n.wheels.push(a)}}return n}(e,f);return t.far=bw(t,t.children[0]),m.add(t,t.far.root),t}k(n);let N=function(e,t){let n=new fe(40,1,.035,520),r=document.getElementById(`impact-lens`),i=document.getElementById(`rash-finish`),a=i?.querySelector(`.finish-card`),o,s=!1,c,l=()=>{s=!s};r?.addEventListener(`click`,l);function u(e,t,n,r,i,a=!1){let o=r?`frame`:`torso`,s=t.poses[o].pos,l=n.nodes[o].position.clone();return!r&&!t.separations.has(`torso`)&&l.lerp(n.nodes.pelvis.position,.55),iT(e,t.road?.mapped?t.road.origin:$(e,t.startS-s.z,t.startX+s.x),l,1,i,a,r?c+Math.PI:c)}return{follow:function(l,d,f,p,m,h){if(d!==o&&(s=!1,o=d,c=void 0),r&&(r.hidden=!d),!d)return;let{torso:g,pelvis:_,frame:v}=f.nodes,y=g.position.clone();d.separations.has(`torso`)||y.lerp(_.position,.55),c=aT(y,v.position,c,h);let b=document.body.classList.contains(`rash-down`)&&document.querySelector(`.ulg-touch-root.visible`),x=a&&i.matches(`.compact:not(.hidden)`)&&b?a.getBoundingClientRect():null,S=Math.round(Math.min(380,p*(p<720?.36:.27),m*.53)),C=Math.round(S*.63),w=p-S-14,T=x&&x.right+8>w?Math.ceil(x.bottom)+8:62,E=b?Math.max(14,m-C-T):14;if(r){r.style.width!==S+`px`&&(r.style.width=S+`px`,r.style.height=C+`px`);let e=s?`Rider`:`Bike`;r.textContent!==e&&(r.textContent=e)}let D=u(l,d,f,s,Math.max(p,1)/Math.max(m,1)),O=u(l,d,f,!s,S/C,!0);return r&&r.style.bottom!==E+`px`&&(r.style.bottom=E+`px`),{...D,renderInset:function(){n.aspect=S/C,n.updateProjectionMatrix(),n.position.set(...O.eyeWorld),n.lookAt(...O.targetWorld),e.setScissorTest(!0),e.setScissor(w,E,S,C),e.setViewport(w,E,S,C),e.render(t,n),e.setScissorTest(!1),e.setViewport(0,0,p,m)}}},dispose:()=>r?.removeEventListener(`click`,l)}}(r,i),P=function(){let e,t=0,n=0;return(r,i,a,o,s,c)=>{if(!i){e=null;return}e!==i&&(e=i,t=-$(r,i.startS).yaw,n=.34);let l=e=>Math.abs(e)>.08?Math.sign(e)*(Math.min(1,Math.abs(e))-.08)/.92:0;t+=l(o.leanX)*s*2.6,n=Math.max(-.32,Math.min(1.32,n+l(o.leanY)*s*1.6));let u=i.poses.torso.pos;return iT(r,i.road?.mapped?i.road.origin:$(r,i.startS-u.z,i.startX+u.x),a,1,c,!1,t,n)}}(),F=0,I=e=>{F=Math.min(.65,Math.max(F,e))},L=()=>{r.setSize(window.innerWidth,window.innerHeight),s.aspect=window.innerWidth/Math.max(1,window.innerHeight),s.updateProjectionMatrix()};window.addEventListener(`resize`,L);function R(e,t,n,r,i){let a=t-r.position.y,o=n-r.position.z;e.position.y=t-a/2,e.position.z=n-o/2,e.isMesh&&e.geometry.type===`CylinderGeometry`?(e.rotation.x=Math.atan2(o,a),e.scale.y=Math.hypot(a,o)/i):(e.rotation.x=Math.atan2(a,-o),e.scale.z=Math.hypot(a,o)/i)}let z=new X,B=new X(0,1,0);function V(e,t,n,r=0,i=ya(n,t)){e.root.position.set(i.x,i.y,i.z),e.root.rotation.order=`YXZ`;let a=t.bike;e.root.rotation.y=-i.yaw-(a?.heading||0);let o=n.world&&a?.ready;if(e.root.rotation.x=o?0:Math.atan(i.slope*Math.cos(a.heading)+i.cross*Math.sin(a.heading)),e.bodyTilt.rotation.order=`XZY`,e.bodyTilt.rotation.x=o?a.pitch:t.pitchRad||r,e.bodyTilt.position.y=(a?.ready?(i.heave??a.heave)-i.y:t.yAir||0)+ef(t.rollRad||0),e.shadow.material.opacity=1/(1+(t.yAir||0)),e.tailLight.material.color.setHex(t.braking?0xff4932:0xcd1322),e.bodyTilt.rotation.z=t.rollRad||0,e.fWheel.rotation.order=`YXZ`,e.fWheel.rotation.x=-(a?a.front.angle:t.wheelAngle||0),e.rWheel.rotation.x=-(a?a.rear.angle:t.wheelAngle||0),a){if(e.lost!==Eu(a)){e.lost=Eu(a);for(let t of e.bodyTilt.children){let n=bu[t.userData.mount];n&&(t.visible=!(e.lost&n.bit))}}let n=rl(a);al(a.steer,n,e.bars.quaternion),ll(a,e.bars.position.set(0,nl(a),-.46),e.bars.quaternion),ol(a.front,a.steer,n,e.fWheel.quaternion),ul(a,`front`,e.fWheel.position),ul(a,`rear`,e.rWheel.position),function(e,t){e.suit&&function(e,t){let n=t.wear;if(!(t.crash||!n&&!e.usedGear)){if(!e.usedGear){let t=[],n=(e,n,r=!1)=>t.push({name:e,mesh:n,split:r});n(`torso`,e.torso.children[0]),n(`head`,e.head.children[0]),n(`pelvis`,e.suit.hips),n(`neck`,e.neck);for(let t of[`L`,`R`]){let{upper:r,fore:i,thigh:a,shin:o}=e.suit.bones[t];n(`arm`+t,r.children[0]),n(`fore`+t,i.children[0],!0),n(`leg`+t,a.children[0]),n(`calf`+t,o.children[0],!0)}e.usedGear=t}for(let t of e.usedGear){let e=n?.[t.name],r=t.split&&n?.[t.name+`Tip`],i=(e?.removed||0)+(r?.removed||0);!i&&!t.apply||t.last===i&&t.wear===n||(t.wear=n,t.last=i,t.apply??=nE(t.mesh,t.mesh.quaternion.clone(),!1),t.apply(null,0,t.split?aE(e,r):e))}}}(e,t);let{damage:n}=t.bike,r=t.wear,i=(r?.frame?.removed||0)+(r?.nose?.removed||0)+(r?.tail?.removed||0);if(!(t.crash||e.wear===r&&e.dents===t.dents&&e.fork===n.fork&&e.bend===n.frame&&e.loss===i)&&(e.wear=r,e.loss=i,e.dents=t.dents,e.fork=n.fork,e.bend=n.frame,e.panels||i||n.fork||n.frame||t.dents)){e.panels||(e.panels=Object.entries(rE).map(([t,n])=>{let r=e[t];return{apply:nE(r,r.quaternion.clone(),!1),panel:n,mesh:r,scale:r.scale.clone()}}),e.mounts=[e.windscreen,e.headLens,e.fairing].map(e=>({mesh:e,position:e.position.clone(),pitch:e.rotation.x})));for(let{apply:i,panel:a,mesh:o,scale:s}of e.panels)i(t.dents?.[a],iE(a,n),r?.[a],!0),o.scale.z=s.z*(1-(a===`nose`?n.fork*.47:n.frame*.26));for(let{mesh:t,position:r,pitch:i}of e.mounts)t.position.copy(r),t.position.z+=Math.max(0,-r.z-.37)*.47*n.fork,t.position.y-=.09*n.fork,t.rotation.x=i-.31*n.fork}}(e,t),z.set(0,1,n);for(let t of[e.forkL,e.forkR]){let r=1.02-e.fWheel.position.y;t.position.set(t===e.forkL?-.134:.134,0,0).applyQuaternion(e.bars.quaternion).add(e.fWheel.position).addScaledVector(z,r/2),t.scale.y=r*z.length()/.68,t.quaternion.setFromUnitVectors(B,z.normalize()),z.set(0,1,n)}for(let t of e.swingarms)R(t,.51,.04,e.rWheel,.77)}return e.nitroFlame.visible=e.secondFlame.visible=!!t.nitroActive,e.equip(t,e.fit(t)),i}function ee(e,t,r,i,a,o){let s=a?.sample(r,e,o)??ya(r,e),c=(s.x-i.x)**2+(s.z-i.z)**2<122500;if(function(e,t,r){r&&e.crash&&!t.wreck&&(t.wreck=sE(t,f),t.wreck.root.name=e.id+`.wreck`,m.add(t.wreck.root)),t.wreck?.update(n.track,r?e.crash:null,e.bike.damage)}(e,t,c||e.crash&&function(e,t,n,r){let i=t.road?.mapped&&t.road.origin;for(let a of t.parts){if(a.car)continue;let o=a.pos,s,c;if(i)s=i.x+o.x,c=i.z+o.z;else{let n=$(e,t.startS-o.z,t.startX+o.x);s=n.x,c=n.z}if((s-n.x)**2+(c-n.z)**2<=(r+(a.extent||a.radius||0))**2)return!0}return!1}(r,e.crash,i,350)),t.root.visible=!e.crash&&c,t.root.visible&&V(t,e,r,e.pitchRad,s),t.far){let n=!e.dents&&!e.bike.damage.lost&&!e.bike.damage.frame;xw(t.far,t.root,n,i,34,t.bodyTilt)}return s}let W=new Y,me=new X,ge=new X,_e=new X;return{scene:i,camera:s,renderer:r,refitField:function(){let e=new Map([...x,...b].map(e=>[e.owner,e]));if(n.player!==v.owner){let t=v.owner.id;v.head.visible=y.head.visible=!0,v.head.name=t+`.helmet`,v.root.name=t,y.head.name=t+`.wreck.helmet`,y.root.name=t+`.wreck`,v.wreck=y,e.set(v.owner,v),A()}let t=t=>e.get(t)||j(t);for(x=n.rivals.map(t),b=n.cops.map(t);S.length<n.traffic.length;)S.push(M(n.traffic[S.length]));m.updateMatrixWorld(!0)},setSimulation:e=>k(e),setCameraMode:e=>p=e===`cockpit`?`cockpit`:`chase`,getCameraMode:()=>p,render:function(e,{travel:t,frameMs:l,xrMode:u=`flat`,ipdM:d=rn,controls:h={}}={}){var D;let k=n.player.crash,A=h.submerged??Tm(n.track,k),j=A||vm(n.player)?k:null,M=n.player.bike.heading,I=Math.cos(M),L=Math.sin(M),R=Math.hypot(n.player.speedMs,n.player.lateralVel),z=V(v,n.player,n.track,n.player.pitchRad,t?.sample(n.track,n.player,l)),B=n.player.car;for(v.root.visible=!k&&!B,v.strobeL&&(v.strobeL.visible=Math.sin(n.player.strobePhase)>0,v.strobeR.visible=!v.strobeL.visible),y.update(n.track,k,n.player.bike.damage);O.length<n.debris.length;){let e=n.debris[O.length],t=e.owner===n.player.id?v:b.find(t=>t.root.name===e.owner)??x[n.rivals.findIndex(t=>t.id===e.owner)];O.push(cE(m,t,n.track,e,f))}for(let e of O)e();T();for(let e=0;e<n.rivals.length;e+=1)ee(n.rivals[e],x[e],n.track,v.root.position,t,l);let H=60;_&&(_.intensity=0);for(let[e,r]of n.cops.entries()){let i=b[e],a=ee(r,i,n.track,v.root.position,t,l),o=Math.sin(r.strobePhase)>0;i.strobeL.visible=o,i.strobeR.visible=!o;let s=Math.hypot(a.x-z.x,a.z-z.z);_&&!r.crash&&s<H&&(H=s,_.position.set(a.x,a.y+1.8,a.z),_.color.setHex(o?0xff2222:2254591),_.intensity=18)}for(let r=0;r<n.traffic.length;r+=1){let i=n.traffic[r],a=t?.sample(n.track,i,l,!0)??$(n.track,i.s,i.lateral),o=S[r];o.visible=i.wreckTimer<=0,o.position.set(a.x,a.y,a.z);let s=n.vehicleScene(i),c=s?.vehicles.get(i.id);if(o.rotation.set(a.pitch,-a.yaw,0,`YXZ`),c&&s.road?.mapped){let{origin:e}=s.road;o.position.set(e.x,e.y,e.z).add(c.pos).sub(c.origin.clone().applyQuaternion(c.quat)),o.quaternion.copy(c.quat)}else if(c){let e=s.road?.at(s.startS-i.s);o.position.y+=c.pos.y-c.origin.clone().applyQuaternion(c.quat).y-(e?.height||0),o.rotation.x-=e?.pitch||0,o.quaternion.multiply(c.quat)}else i.seat==null?i.oncoming&&o.rotateY(Math.PI):o.rotation.set(Math.atan(a.slope*Math.cos(i.heading)+a.cross*Math.sin(i.heading)),-a.yaw-i.heading,0,`YXZ`);for(let[t,n]of o.wheels.entries()){let r=t%2==0;n.rotation.y=r?-(i.steer||0):0,n.rotation.x=i.seat==null?(n.rotation.x-e*Math.abs(i.speedMs)/.335)%(2*Math.PI):-(r?i.frontSpin||0:i.rearSpin||0)}xw(o.far,o,!0,v.root.position,45)}w(n.player.s,n.player.lateral,z);for(let e of n.track.props){let t=C.get(e.id);if(!t)continue;let r=n.track.stems?.get(t.id);t.mesh.visible=(!e.broken||!!r?.cloud)&&Math.abs(e.s-n.player.s)<380+(r?.extent||0),t.mesh.visible&&r?.cloud&&(t.skin??=gE(r,t.mesh),t.skin.update())}let U=Cm(n.track),te=j&&(h.lookAround||A),ne=!te&&(u===`immersive-vr`?!j:p===`cockpit`),G=k?y.head:v.head;G.visible=!ne,s.near=ne?.035:.15;let re=j&&!ne&&u===`flat`?45:u===`flat`?(ne?72:64)+Math.min(18,R*.22)+(n.player.nitroActive?5:0):72;s.fov+=(re-s.fov)*.12,s.updateProjectionMatrix(),F>0&&(F=Math.max(0,F-e*1.8));let ie=u===`flat`?(Math.random()-.5)*F:0,ae=u===`flat`?(Math.random()-.5)*F:0,oe,ce,le=N.follow(n.track,u===`flat`&&!ne&&!te?j:null,y,r.domElement.clientWidth,r.domElement.clientHeight,e),ue=P(n.track,te?j:null,y.nodes.torso.position,h,e,u===`stereo-preview`?s.aspect*.5:s.aspect),K=B&&S[n.traffic.indexOf(B)],q=ne&&((D=K?.eye||G).updateWorldMatrix(!0,!1),W.setFromRotationMatrix(D.matrixWorld),{eyeWorld:me.set(0,.012,-.078).applyMatrix4(D.matrixWorld).toArray(),targetWorld:ge.set(0,0,-1).applyQuaternion(W).add(me).toArray(),up:ge.set(0,1,0).applyQuaternion(W).toArray()});if(ue)({eyeWorld:oe,targetWorld:ce}=ue);else if(le)({eyeWorld:oe,targetWorld:ce}=le);else if(ne)({eyeWorld:oe,targetWorld:ce}=q);else{let e=5.55+Math.min(.65,R/130),{s:t=n.player.s,lateral:r=n.player.lateral}=z,i=n.player.lateralVel*I-n.player.speedMs*L,a=se.clamp(i*.18,-.9,.9),o=z.yaw+M,s=(e,i)=>n.track.world?n.track.world.ground(z.x+e*z.fwdX+i*z.rightX,z.z+e*z.fwdZ+i*z.rightZ):$(n.track,t+ma(z,r,e,i),r+ha(z,r,i)),c=s(-e*I+a*L,-e*L-a*I),l=s(16*I+a*L*.25,16*L-a*I*.25),u=z.air??n.player.yAir??0;oe=[z.x-Math.sin(o)*e-Math.cos(o)*a+ie,Math.max(c.y+1.5,z.y+2.42+u*.92)+ae,z.z+Math.cos(o)*e-Math.sin(o)*a],ce=[z.x+16*Math.sin(o)-Math.cos(o)*a*.25,l.y+u*.52+.24,z.z-16*Math.cos(o)-Math.sin(o)*a*.25]}if(oe[1]<U+.32){let e=U+.32-oe[1];oe[1]+=e,ce[1]+=e}E?.(e,oe);let de=ce[0]-oe[0],J=ce[1]-oe[1],fe=ce[2]-oe[2],pe=Math.hypot(de,J,fe)||1,Y=[de/pe,J/pe,fe/pe],he=u===`flat`&&!j?-n.player.rollRad*.18:0,_e=q?q.up:function(e,t){let n=Math.cos(t),r=Math.sin(t),i=-e[2],a=e[0],o=e[1],s=0*n+i*r+e[0]*o*(1-n),c=+n+0*r+e[1]*o*(1-n),l=0*n+a*r+e[2]*o*(1-n),u=1/(Math.hypot(s,c,l)||1);return[s*u,c*u,l*u]}(Y,he),ve=r.domElement.clientWidth||window.innerWidth,X=r.domElement.clientHeight||window.innerHeight,ye=!1,be=oe,xe=oe,Z=ve/Math.max(1,X);g&&g.position.set(oe[0],oe[1]-20,oe[2]),u!==`flat`&&w.view(null),o.show(n,u===`immersive-vr`);for(let e of m.children)e.visible&&e.updateMatrixWorld();if(u===`immersive-vr`)q?(a.position.fromArray(oe),a.quaternion.copy(W)):ue?(a.position.fromArray(oe),a.rotation.set(0,Math.atan2(-de,-fe),0,`YXZ`)):(a.position.set(z.x-z.fwdX*3.6,Math.max(U+.68,z.y+1.54),z.z-z.fwdZ*3.6),a.rotation.set(0,-z.yaw,0,`YXZ`)),r.setScissorTest(!1),r.setViewport(0,0,ve,X),a.updateMatrixWorld(),r.render(i,s);else if(u===`stereo-preview`&&ve>=2){ye=!0,a.position.set(0,0,0),a.rotation.set(0,0,0),a.updateMatrixWorld();let e=r.getPixelRatio(),t=Math.max(2,Math.round(ve*e)),n=Math.max(1,Math.round(X*e)),o=Math.floor(t*.5),l=o/e;Z=Math.max(.25,o/n);let u=tn(oe,Y,_e,d);be=u.leftEye,xe=u.rightEye,c.fov=s.fov,c.near=s.near,c.far=s.far,c.aspect=Z,c.updateProjectionMatrix(),s.position.set(oe[0],oe[1],oe[2]),s.up.set(_e[0],_e[1],_e[2]),s.lookAt(ce[0],ce[1],ce[2]),r.setScissorTest(!0),r.setViewport(0,0,l,X),r.setScissor(0,0,l,X),c.position.set(be[0],be[1],be[2]),c.up.set(u.up[0],u.up[1],u.up[2]),c.lookAt(be[0]+u.forward[0]*30,be[1]+u.forward[1]*30,be[2]+u.forward[2]*30),r.render(i,c),r.setViewport(l,0,ve-l,X),r.setScissor(l,0,ve-l,X),c.position.set(xe[0],xe[1],xe[2]),c.up.set(u.up[0],u.up[1],u.up[2]),c.lookAt(xe[0]+u.forward[0]*30,xe[1]+u.forward[1]*30,xe[2]+u.forward[2]*30),r.render(i,c),r.setScissorTest(!1),r.setViewport(0,0,ve,X)}else a.position.set(0,0,0),a.rotation.set(0,0,0),s.position.set(oe[0],oe[1],oe[2]),s.up.set(_e[0],_e[1],_e[2]),s.lookAt(ce[0],ce[1],ce[2]),r.setScissorTest(!1),r.setViewport(0,0,ve,X),a.updateMatrixWorld(),w.view(j?null:s),r.render(i,s),le?.renderInset();return{playerWorldPos:[z.x,z.y+(z.air??n.player.yAir??0),z.z],playerFwdWorld:[z.fwdX,0,z.fwdZ],cameraEyeWorld:oe,cameraTargetWorld:ce,cameraUpWorld:_e,fovYDeg:s.fov,stereoActive:ye,hideOverlay:u===`immersive-vr`,leftEye:be,rightEye:xe,fwdWorld:Y,halfAspect:Z}},projectToScreen:function(e){return!e||(_e.set(e[0],e[1],e[2]).project(s),_e.z<-1||_e.z>1)?null:{x:(_e.x*.5+.5)*window.innerWidth,y:(-_e.y*.5+.5)*window.innerHeight}},addShake:I,dispose:function(){o.dispose(),N.dispose(),window.removeEventListener(`resize`,L),h&&=(i.remove(h),vE(h),null);for(let e of D)try{e.dispose()}catch{}if(D=[],l){try{l.dispose()}catch{}l=null}if(i.environment=null,yE){try{yE.dispose()}catch{}yE=null}f.dispose(),u.map.dispose(),u.normalMap.dispose(),d?.dispose(),r.dispose()}}}var SE=[72,32,72],CE=[-36,-14,-36],wE=[36,18,36];async function TE({container:e=document.body}={}){let t=await _({label:`ulg-rash-webgpu`,optionalFeatures:[`shader-f16`]}),n=await si(t.device),r=x9(n),i=document.createElement(`canvas`);i.id=`ulg-rash-overlay`,i.style.cssText=`position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:6;`,e.appendChild(i);let a=1,o=()=>{let e=Math.min(window.devicePixelRatio||1,1.5)*a;i.width=Math.max(1,Math.floor(window.innerWidth*e)),i.height=Math.max(1,Math.floor(window.innerHeight*e))};o(),window.addEventListener(`resize`,o);let s=i.getContext(`webgpu`),c=t.configureCanvas(s,{preferCopySrc:!1})?.format||navigator.gpu.getPreferredCanvasFormat();s.configure({device:t.device,format:c,alphaMode:`premultiplied`});let l=St(t.device,{label:`ulg-rash-physics`,materialBank:r,domainMinM:CE,domainMaxM:wE,fluidGridDims:[14,10,14],mpmGridDims:[20,12,20],mpmCapacity:1536,occGridDims:SE,occCellSizeM:1,gravityY:-9.81,mpmSubsteps:5,enableChemistry:!0}),[u,d,f]=SE,p=new Uint32Array(u*d*f),m=null,h=!0,g=!1,v=0,y=Et(t.device,c,l,{transparentCanvas:!0,enableSky:!1,cullClearAir:!0,label:`ulg-rash-renderer`}),b=[0,0,0],x=[0,0,-1];function S(e){return[e[0]-b[0],e[1]-b[1],e[2]-b[2]]}let C=0,w=0,T=0;return{gpu:t,materialBank:r,compounds:n,setScale(e){e!==a&&(a=e,o())},physics:l,renderer:y,overlayCanvas:i,prepareRoad:function(e,n){if(!t.lost){if(m===null||Math.abs(n-m)>23){m!==null&&l.clearParticles({preserveTelemetry:!0}),g=!1,m=Math.min(e.lengthM,n+12);let t=$(e,m);b[0]=t.x,b[1]=t.y,b[2]=t.z,h=!0}h&&(function(e,t,n,r,i){let[a,o,s]=SE,[c,l,u]=CE.map((e,t)=>e+r[t]),d=e=>n.ids[e]<<8|1,f=d(ti),p=d(`SiO2`),m=Math.max(0,Math.floor((i-80)/4)),h=Math.min(t.samples.length-1,Math.ceil((i+80)/4));e.fill(0);for(let n=0;n<s;n++)for(let r=0;r<a;r++){let i=c+r+.5,s=u+n+.5,d=sa**2,g,_;if(t.world){let e=t.world.ground(i,s);g=e.y,_=e.edge<=0?f:p}else for(let e=m;e<h;e++){let n=t.samples[e],r=t.samples[e+1],a=r.x-n.x,o=r.z-n.z,c=Math.max(0,Math.min(1,((i-n.x)*a+(s-n.z)*o)/16)),l=(i-n.x-c*a)**2+(s-n.z-c*o)**2;l<d&&(d=l,g=n.y+c*(r.y-n.y))}if(g===void 0)continue;let v=Math.min(o,Math.round(g-l));t.world||(_=d<=6.75**2?f:p);for(let t=0;t<v;t++)e[(n*o+t)*a+r]=_}for(let n of t.props){let f=t.stems?.get(`P`+n.id);if(Math.abs(n.s-i)>76+(f?.extent||0))continue;if(f?.cloud){let{origin:t,angle:r,cloud:i}=f,p=Math.cos(r),m=Math.sin(r);for(let r of i){let i=Math.floor(t.x+r.x*p+r.z*m-c),f=Math.floor(t.z+r.z*p-r.x*m-u),h=Math.floor(t.y+r.y-l);i>=0&&i<a&&f>=0&&f<s&&h>=0&&h<o&&(e[(f*o+h)*a+i]=d(n.matKey))}continue}if(n.broken)continue;let p=n.kind===`sign`?0:n.kind===`barrier`?2:1.8,m=Math.ceil(p*2);for(let i=-m;i<=m;i++){let c=m?i*p/m:0,l=$(t,n.s+c,n.lateral),u=Math.floor(l.x-r[0]-CE[0]),f=Math.floor(l.z-r[2]-CE[2]),h=Math.round(l.y-r[1]-CE[1]);u>=0&&u<a&&f>=0&&f<s&&h>=0&&h<o&&(e[(f*o+h)*a+u]=d(n.matKey))}}}(p,e,r,b,m),l.uploadSolidOccupancy(p),h=!1,v++)}},spawnEventBurst:function(e){if((e?.kind===`prop_broken`||e?.kind===`wood_break`)&&(h=!0),e?.structural||!e?.posWorld||t.lost||m===null)return;let n=S(e.posWorld);if(!(n[0]<-34||n[0]>34||n[2]<-34||n[2]>34)){if(g=!0,e.kind===`scrape_sparks`||e.kind===`landing_sparks`){let t=e.kind===`scrape_sparks`?14:18,r=[],i=[];for(let e=0;e<t;e+=1){let e=4+Math.random()*8;r.push([n[0]+(Math.random()-.5)*.4,n[1],n[2]+(Math.random()-.5)*.4]),i.push([-x[0]*e+(Math.random()-.5)*6.5,2.2+Math.random()*5,-x[2]*e+(Math.random()-.5)*6.5])}l.spawnMpmCluster({positions:r,velocities:i,matKeyOrId:`Fe`,tempK:1920,radiusM:.025,damageInit:.8})}else if(e.kind===`melee_hit`){let t=e.metallic?`Fe`:e.matKey===`C10H14O5`?`C10H14O5`:`Cu`,r=[],i=[];for(let e=0;e<12;e+=1)r.push([n[0],n[1],n[2]]),i.push([(Math.random()-.5)*7.5,2+Math.random()*4.5,(Math.random()-.5)*7.5]);l.spawnMpmCluster({positions:r,velocities:i,matKeyOrId:t,tempK:e.metallic?1850:340,radiusM:e.metallic?.026:.036,damageInit:.7})}else if(e.kind===`wood_break`){let e=[],t=[];for(let r=0;r<20;r+=1)e.push([n[0]+(Math.random()-.5)*.5,n[1],n[2]+(Math.random()-.5)*.5]),t.push([(Math.random()-.5)*8,3+Math.random()*5.5,(Math.random()-.5)*8]);l.spawnMpmCluster({positions:e,velocities:t,matKeyOrId:`C10H14O5`,tempK:310,radiusM:.042,damageInit:.9})}else if(e.kind===`car_crash`||e.kind===`wipeout`&&![`traffic`,`demo_crash`].includes(e.cause)||e.kind===`rival_down`){let t=e.energyJ??24e4,r=Math.min(1.4,Math.max(.12,t/48e4)),i=[],a=[],o=[],s=[];for(let e=0;e<26*r;e+=1)i.push([n[0]+(Math.random()-.5)*.9,n[1],n[2]+(Math.random()-.5)*.9]),a.push([(Math.random()-.5)*11,3.2+Math.random()*7.5,(Math.random()-.5)*11]);for(let e=0;e<16*r;e+=1)o.push([n[0]+(Math.random()-.5)*.9,n[1],n[2]+(Math.random()-.5)*.9]),s.push([(Math.random()-.5)*10,3.5+Math.random()*6.5,(Math.random()-.5)*10]);l.spawnMpmCluster({positions:i,velocities:a,matKeyOrId:`Fe`,tempK:2050,radiusM:.032,damageInit:.85}),l.spawnMpmCluster({positions:o,velocities:s,matKeyOrId:`SiO2`,tempK:360,radiusM:.036,damageInit:.95}),l.injectBlastAndThermal({posM:[n[0],n[1],n[2]],radiusM:4.5,energyJ:t,peakPressurePa:16e5*r,heatJ:42e5*r,impulseScale:2e-4})}else if(e.kind===`nitro_plume`)l.injectBlastAndThermal({posM:[n[0],n[1],n[2]],radiusM:2.2,energyJ:14e4,peakPressurePa:45e4,heatJ:24e5,impulseScale:1e-4});else if(e.kind===`puddle_spray`){let e=[],t=[];for(let r=0;r<8;r+=1){let r=2.5+Math.random()*4.2;e.push([n[0]+(Math.random()-.5)*.35,n[1],n[2]+(Math.random()-.5)*.25]),t.push([-x[0]*r+(Math.random()-.5)*3.8,1.8+Math.random()*2.8,-x[2]*r+(Math.random()-.5)*3.8])}l.spawnMpmCluster({positions:e,velocities:t,matKeyOrId:`H2O`,tempK:288,radiusM:.08,damageInit:.3})}}},updateAndRender:function({dtS:e=1/60,playerWorldPos:n,playerFwdWorld:r=[0,0,-1],cameraEyeWorld:a,cameraTargetWorld:o,cameraUpWorld:c=[0,1,0],fovYDeg:u=66,stereoActive:d=!1,hideOverlay:f=!1,leftEye:p=null,rightEye:m=null,fwdWorld:h=null,halfAspect:_=1}){if(t.lost)return;if(f){i.style.display=`none`;return}i.style.display=g?`block`:`none`,C+=1,x[0]=r[0],x[1]=0,x[2]=r[2],l.setFluidProbes([S(n)]);let v=performance.now();if(g)for(T+=e;T>=1/60;)l.step(1/60,{readTelemetry:v>=w}),v>=w&&(w=v+100),T-=1/60;else v>=w&&(w=v+150,l.step(1/60,{readTelemetry:!0}));if(!g)return;let b=s.getCurrentTexture(),E=u*Math.PI/180;if(d&&i.width>=2&&p&&m&&h){let e=S(p),t=S(m),n=[e[0]+h[0]*30,e[1]+h[1]*30,e[2]+h[2]*30],r=[t[0]+h[0]*30,t[1]+h[1]*30,t[2]+h[2]*30],a=vt(E,_,.15,260),o=bt(a,wt(e,n,c)),s=bt(a,wt(t,r,c));y.renderStereoFrame({colorView:b.createView(),width:i.width,height:i.height,left:{viewProj:o,invViewProj:xt(o),cameraPos:e},right:{viewProj:s,invViewProj:xt(s),cameraPos:t},timeS:performance.now()/1e3,volIntensity:1.35,occluderMeshes:[],drawMpm:!0,drawVolumetric:!0})}else{let e=S(a),t=S(o),n=i.width/Math.max(1,i.height),r=wt(e,t,c),s=vt(E,n,.15,260),l=bt(s,r),u=xt(l);y.renderFrame({colorView:b.createView(),width:i.width,height:i.height,viewProj:l,invViewProj:u,cameraPos:e,timeS:performance.now()/1e3,volIntensity:1.35,occluderMeshes:[],drawMpm:!0,drawVolumetric:!0})}},reset:function(){b[0]=0,b[1]=0,b[2]=0,m=null,g=!1,h=!0,v=0,l.clearParticles()},getAirTempK:()=>l.getFluidProbes()[0]?.tempK,getTelemetry:()=>({...l.getTelemetry(),gridUploads:v,airTempK:l.getFluidProbes()[0]?.tempK}),dispose:function(){window.removeEventListener(`resize`,o),y.dispose(),l.dispose(),i.remove()}}}var EE=e=>String(e??``).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]);function eD(e){let t=Math.floor(e*10),n=Math.floor(t/36e3),r=Math.floor(t/600)%60;return(n?n+`:`+String(r).padStart(2,`0`):r)+`:`+(t%600/10).toFixed(1).padStart(4,`0`)}var tD=document.getElementById(`race-startup`),nD=e=>{document.getElementById(`startup-status`).textContent=e};(async function(){let e=document.getElementById(`rash-root`),t=document.getElementById(`rash-banner`),n=document.getElementById(`rash-surface-readout`),r=document.getElementById(`rash-phys-readout`),i=document.getElementById(`track-select`),a=document.getElementById(`btn-cam`),o=document.getElementById(`btn-audio`),s=document.getElementById(`rash-garage`),c=document.getElementById(`garage-body`),l=document.getElementById(`garage-cash`),u=document.getElementById(`rash-finish`),d=document.getElementById(`finish-title`),f=document.getElementById(`finish-cash`),p=document.getElementById(`finish-stats`),m=document.getElementById(`rash-labels`),h=function(e){let t=e.querySelector(`canvas`),n=t.getContext(`2d`),r=t.width,i=t.height,a=document.createElement(`canvas`);a.width=r,a.height=i;let o=a.getContext(`2d`),s,c,l,u,d,f,p,m=0,h=e=>d+e*l,g=e=>f+e*u;function _(t){let n=t??e.getAttribute(`aria-expanded`)!==`true`;e.setAttribute(`aria-expanded`,String(n)),e.parentNode.classList.toggle(`expanded`,n),e.blur()}return e.onclick=()=>_(),{paint:function(_,v){if(s===_.track&&v-m<.08)return;m=v;let y=_.player,b=ya(_.track,y);(s!==_.track||b.x<p.left||b.x>p.right||b.z<p.top||b.z>p.bottom)&&function(n,m){s=n,r=a.width=t.width=n.world?768:256,i=a.height=t.height=n.world?768:856,e.classList.toggle(`mapped`,!!n.world);let _=s.samples,v=Math.ceil(_.length/3e3),y=c=v===1?_:_.filter((e,t)=>t%v===0||t===_.length-1),b=y.map(e=>e.x),x=Math.min(...b,m.x)-20,S=Math.max(...b,m.x)+20,C=y.map(e=>e.z),w=Math.min(...C,m.z)-48,T=Math.max(...C,m.z)+48;p={left:x,right:S,top:w,bottom:T},l=(r-86)/(S-x),u=(i-86)/(T-w),s.world&&(l=u=Math.min(l,u)),d=(r-(x+S)*l)/2,f=(i-(w+T)*u)/2,o.fillStyle=`#111f2c`,o.fillRect(0,0,r,i),o.fillStyle=`#1b3241`;for(let e=0;e<i;e+=40)for(let t=0;t<r;t+=40)o.fillRect(t,e,5,5);o.lineJoin=o.lineCap=`round`,o.beginPath();for(let e of y)o.lineTo(h(e.x),g(e.z));o.strokeStyle=`#08111b`,o.lineWidth=23,o.stroke(),o.strokeStyle=`#bfcdd2`,o.lineWidth=12,o.stroke();for(let e=250;e<y.length&&!s.checkpoints;e+=250){let t=y[e];o.fillStyle=`#384b58`,o.beginPath(),o.arc(h(t.x),g(t.z),9,0,Math.PI*2),o.fill()}let E=y.at(-1),D=h(E.x),O=g(E.z);for(let e=0;e<6;e++)for(let t=0;t<2;t++)o.fillStyle=(e+t)%2?`#10161d`:`white`,o.fillRect(D+e*10-30,O+t*10-10,10,10);let k=y[0];o.strokeStyle=`white`,o.lineWidth=6,o.beginPath(),o.moveTo(h(k.x)-21,g(k.z)),o.lineTo(h(k.x)+21,g(k.z)),o.stroke()}(_.track,b),n.drawImage(a,0,0),n.lineWidth=10,n.lineJoin=`round`,n.beginPath();for(let e of c){if(e.s>y.s)break;n.lineTo(h(e.x),g(e.z))}if(n.strokeStyle=`#ffac34`,n.stroke(),s.checkpoints)for(let[e,t]of s.checkpoints.entries()){let r=s.world.frame(t.station),i=h(r.x),a=g(r.z);n.beginPath(),n.arc(i,a,23,0,Math.PI*2),n.fillStyle=y.s>=t.station?`#ffc44c`:`#9adeff`,n.fill(),n.fillStyle=`#142132`,n.font=`900 33px system-ui`,n.fillText(e+1,i-10,a+11)}for(let e of _.rivals){if(e.dead||e.wrecked||e.finished)continue;let t=ya(s,e);n.fillStyle=`#fb6250`,n.beginPath(),n.arc(h(t.x),g(t.z),7,0,2*Math.PI),n.fill()}let x=b.yaw+y.bike.heading;n.save(),n.translate(h(b.x),g(b.z)),n.rotate(Math.atan2(l*Math.sin(x),u*Math.cos(x))),n.beginPath(),n.moveTo(0,-29),n.lineTo(21,20),n.lineTo(0,12),n.lineTo(-21,20),n.closePath(),n.strokeStyle=`#060f17`,n.lineWidth=11,n.stroke(),n.fillStyle=`#ffbf40`,n.fill(),n.strokeStyle=`#fff0be`,n.lineWidth=3,n.stroke(),n.restore()},toggle:_}}(document.getElementById(`course-toggle`)),g=document.getElementById(`rash-radar`),_=g?.getContext?.(`2d`)||null,v=document.getElementById(`hydroplane-badge`),y=function(){let e=null,t=null,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null,u=null,d=!1,f=!1,p=0;function m(e,t=.8){let n=Math.max(1,Math.floor(e.sampleRate*t)),r=e.createBuffer(1,n,e.sampleRate),i=r.getChannelData(0);for(let e=0;e<n;e+=1)i[e]=Math.random()*2-1;return r}function h(n,r,i,a,o=i){if(f&&e&&u&&!d)try{let s=e.currentTime,c=e.createBufferSource();c.buffer=u;let l=e.createBiquadFilter();l.type=r,l.frequency.setValueAtTime(i,s),l.frequency.exponentialRampToValueAtTime(Math.max(60,o),s+n);let d=e.createGain();d.gain.setValueAtTime(a,s),d.gain.exponentialRampToValueAtTime(.001,s+n),c.connect(l),l.connect(d),d.connect(t),c.start(s),c.stop(s+n+.02)}catch{}}function g(n){d=!!n;try{t&&e&&t.gain.setTargetAtTime(d?0:.24,e.currentTime,.03),d&&l&&e&&l.gain.setTargetAtTime(0,e.currentTime,.02)}catch{}return d}return{unlock:function(){if(f){try{e&&e.state===`suspended`&&e.resume()}catch{}return!0}try{let p=window.AudioContext||window.webkitAudioContext;if(!p)return!1;e=new p,e.state===`suspended`&&e.resume(),t=e.createGain(),t.gain.value=d?0:.24,t.connect(e.destination),u=m(e,1),n=e.createOscillator(),n.type=`sawtooth`,n.frequency.value=58,r=e.createOscillator(),r.type=`triangle`,r.frequency.value=29,i=e.createBiquadFilter(),i.type=`lowpass`,i.frequency.value=260,i.Q.value=2.4,a=e.createGain(),a.gain.value=0,n.connect(i),r.connect(i),i.connect(a),a.connect(t),n.start(),r.start(),o=e.createBufferSource(),o.buffer=u,o.loop=!0;let h=e.createBiquadFilter();return h.type=`bandpass`,h.frequency.value=1400,h.Q.value=1.2,s=e.createGain(),s.gain.value=0,o.connect(h),h.connect(s),s.connect(t),o.start(),c=e.createOscillator(),c.type=`triangle`,c.frequency.value=720,l=e.createGain(),l.gain.value=0,c.connect(l),l.connect(t),c.start(),f=!0,!0}catch{return e=null,f=!1,!1}},update:function({speedMs:t=0,rpm:o=1400,rpmPct:u=0,nitroActive:m=!1,wipeout:h=!1,copDistM:g=999,dtS:_=.016}={}){if(f&&e&&!d)try{let d=e.currentTime,f=Math.min(1,Math.max(0,t/75)),v=Math.min(1,Math.max(0,u/100)),y=Math.max(24,o/60),b=o?h?.025:.08+f*.14+(m?.05:0):0;if(n.frequency.setTargetAtTime(y,d,.04),r.frequency.setTargetAtTime(y*.5,d,.04),i.frequency.setTargetAtTime(220+v*680+(m?600:0),d,.05),a.gain.setTargetAtTime(b,d,.05),s.gain.setTargetAtTime(m&&!h?.22:0,d,.06),g<65){p+=Math.min(.05,Math.max(.001,_))*4.8;let e=835+Math.sin(p)*185,t=Math.max(0,1-g/65);c.frequency.setTargetAtTime(e,d,.03),l.gain.setTargetAtTime(t*t*.11,d,.06)}else l.gain.setTargetAtTime(0,d,.08)}catch{}},playMeleeHit:function(n=!1){if(f&&e&&!d)try{let r=e.currentTime,i=e.createOscillator(),a=e.createGain();if(i.type=n?`square`:`triangle`,i.frequency.setValueAtTime(n?520:170,r),i.frequency.exponentialRampToValueAtTime(n?185:58,r+.14),a.gain.setValueAtTime(n?.34:.42,r),a.gain.exponentialRampToValueAtTime(.001,r+.16),i.connect(a),a.connect(t),i.start(r),i.stop(r+.17),n){let n=e.createOscillator(),i=e.createGain();n.type=`sine`,n.frequency.setValueAtTime(1180,r),n.frequency.exponentialRampToValueAtTime(760,r+.22),i.gain.setValueAtTime(.16,r),i.gain.exponentialRampToValueAtTime(.001,r+.24),n.connect(i),i.connect(t),n.start(r),n.stop(r+.25)}h(.08,`highpass`,n?1800:400,.22)}catch{}},playCrash:function(){h(.45,`lowpass`,920,.52,120),h(.28,`bandpass`,2200,.26,480)},playWoodBreak:function(){h(.22,`bandpass`,1100,.34,240)},playGearShift:function(){if(f&&e&&!d)try{let n=e.currentTime,r=e.createOscillator(),i=e.createGain();r.type=`triangle`,r.frequency.setValueAtTime(240,n),r.frequency.exponentialRampToValueAtTime(140,n+.08),i.gain.setValueAtTime(.11,n),i.gain.exponentialRampToValueAtTime(.001,n+.09),r.connect(i),i.connect(t),r.start(n),r.stop(n+.1)}catch{}},playFinishFanfare:function(){if(f&&e&&!d)try{[392,523.25,659.25,783.99].forEach((n,r)=>{let i=e.currentTime+r*.11,a=e.createOscillator(),o=e.createGain();a.type=`triangle`,a.frequency.setValueAtTime(n,i),o.gain.setValueAtTime(.22,i),o.gain.exponentialRampToValueAtTime(.001,i+.34),a.connect(o),o.connect(t),a.start(i),a.stop(i+.36)})}catch{}},setMuted:g,isMuted:()=>d,toggleMute:()=>g(!d),dispose:function(){try{n?.stop(),r?.stop(),o?.stop(),c?.stop(),e?.close?.()}catch{}e=null,f=!1}}}(),b={ready:!1,webgpuReady:!1,uncapturedErrors:[],trackId:`pacific`,speedMph:0,position:12,distanceM:0,cash:250,weapon:`fist`,combatHits:0,wipeouts:0,physicsTelemetry:null,fps:0,frames:0,audioMuted:!1,finishState:null,cameraMode:`chase`,webxr:null,setCameraMode:null,triggerNitro:null,triggerAttack:null,triggerKick:null,triggerCrashDemo:null,toggleAudio:null,selectTrack:null,nextTrack:null,buyUpgrade:null,restartRace:null};window.__ULG_ROADRASH__=b;let x=0,S=(e,n=2)=>{t&&(t.textContent=e,t.classList.add(`show`),x=n)};nD(`Preparing materials and graphics…`);let C=null;try{C=await TE({container:e}),b.webgpuReady=!0,b.compounds=[ni,ti,ri,ii].map(e=>{let{rho0:t,gShear:n,kVol:r,cp:i,closureHash:a,mdEnergyEv:o}=C.materialBank.getMaterialInfo(e);return{key:e,rho0:t,gShear:n,kVol:r,cp:i,closureHash:a,mdEnergyEv:o}})}catch(e){console.error(`[Roads of Rage] WebGPU overlay failed:`,e),b.uncapturedErrors.push(`WebGPU init: ${e?.message||e}`)}let w=e=>function(e){let t=oo.get(e);return t||(t=(async()=>{let t=ao(e,nr(`cactus`,.75));try{let e=t.solve([{pos:[-.48,.67,0],vel:[6,0,0],radiusM:.22,massKg:45}],1/60);for(let e of[`barrier`,`sign`,`fence`])Ea(e);await e}finally{t.close()}})(),oo.set(e,t)),t}(e).catch(e=>{b.uncapturedErrors.push(`Structural warmup `+e.message)}),T=C&&w(C.gpu.device);nD(`Starting physics workers…`);let E;if(C&&typeof Worker==`function`&&!new URLSearchParams(location.search).has(`direct`))try{let{createRoadCompute:e}=await _t(async()=>{let{createRoadCompute:e}=await import(`./roadCompute-DrZCPrdL.js`);return{createRoadCompute:e}},__vite__mapDeps([3,4,1,5,6]),import.meta.url);E=await e(C.compounds),b.compute=E.stats}catch(e){b.compute={active:!1,error:String(e)},console.warn(`[road] Local workers unavailable`,e)}let D=null,O,k,A=null,j=null,M=`chase`,N=`flat`,P=!1,F=0,I=!1,L=!1,R=!1,z={},B={},V=new Set,ee=function(){let e=new WeakMap;function t(t,n,r=!1){let i=t.bike;if(r?t.wreckTimer>0:!i?.ready||t.crash||t.car||t.finished||t.dead){e.delete(t);return}let a=e.get(t),o=r&&a&&(Math.abs(t.s-a.now.s)>8||Math.abs(t.lateral-a.now.lateral)>8);(!a||o||!r&&i.path<a.now.path)&&e.set(t,a={past:{},last:{},now:{}});let s=a.past;a.past=a.last,a.last=a.now,a.now=s,s.s=t.s,s.lateral=t.lateral,s.deadline=n,r||(s.heave=i.heave,s.air=t.yAir||0,s.path=i.path,s.x=i.worldX,s.z=i.worldZ)}return{commit:function(n,r){t(n.player,r);for(let e of n.rivals)t(e,r);for(let e of n.cops)t(e,r);for(let i of n.traffic||[])n.vehicleScene?.(i)?e.delete(i):t(i,r,!0)},sample:function(t,n,r,i=!1){let a=()=>i?$(t,n.s,n.lateral):ya(t,n),o=e.get(n);if(!o||!Number.isFinite(r)||n.crash||n.car||!i&&!n.bike?.ready)return a();let{past:s,last:c,now:l}=o;if(!mw(c,l)||l.s!==n.s||l.lateral!==n.lateral||!i&&(n.bike.path!==l.path||!(l.path>=c.path)))return a();let u=c,d=l,f=(r-l.deadline)/fw-.5;if(f>=1)return a();f<0&&mw(s,c)&&(u=s,d=c,f+=1),f=Math.max(0,f);let p=pw(u.s,d.s,f),m=pw(u.lateral,d.lateral,f);if(i)return $(t,p,m);let h=a();if(t.world){if(!Number.isFinite(u.x+u.z+d.x+d.z))return h;h.x=pw(u.x,d.x,f),h.z=pw(u.z,d.z,f),h.y=t.world.ground(h.x,h.z).y}else{h.s=p,h.lateral=m;let e=$(t,p,m);h.x=e.x,h.y=e.y,h.z=e.z}return h.heave=pw(u.heave,d.heave,f),h.air=pw(u.air,d.air,f),h}}}(),H=hw(async(e,t)=>{let n=D,r=dn(!0);F>0&&(F=Math.max(0,F-e)),await n.step(e,r),n===D&&ee.commit(n,t);let i=n.player,a=(i.dead||i.wrecked)&&!U(i.crash)&&!n.plants?.moving&&!n.water?.moving;return n===D&&(n.online||!(i.finished||i.busted||a))});function U(e){return!!e&&(!e.settled||!!e.stepLiquid)}b.clock=H.stats;let W=null,te=!1,ne=document.getElementById(`btn-counter`),G=new Set;function re(){te=!te,G.clear(),ne.textContent=te?`Steering · Countersteer`:`Steering · Rider`,ne.setAttribute(`aria-pressed`,String(te)),document.getElementById(`counter-tip`).hidden=!te,document.getElementById(`steering-label`).textContent=te?`COUNTERSTEER`:`STATUS`,S(te?`Countersteer · Press left to tip right`:`Rider steering`,2)}ne.addEventListener(`click`,re);let ie=!0,ae=document.getElementById(`btn-grid`);ae.addEventListener(`click`,()=>{ie=!ie,ae.textContent=ie?`Start · Rolling`:`Start · Standing`,ae.setAttribute(`aria-pressed`,String(ie)),ft(b.trackId),Y(!1)}),document.getElementById(`btn-impact`).addEventListener(`click`,()=>{Y(!1),D.triggerCrashDemo(),fn()});let oe=0,se=0,ce=0,le=0,ue=new Set;function K(){ue.clear(),G.clear(),se=ce=oe=le=F=0}let q=document.getElementById(`rash-hint`),de=q.querySelector(`.pad-hint`),J=de.textContent,fe=document.getElementById(`hud-body`),pe=document.getElementById(`hud-toggle`);function Y(e){fe.classList.toggle(`collapsed`,!e),pe.setAttribute(`aria-expanded`,String(e)),pe.textContent=e?`Close`:`Menu`}function me(){O?.active||O?.open||(H.stop(),D.setPaused(!0),K(),Y(!1),s.classList.remove(`hidden`),Q())}function he(){s.classList.add(`hidden`),St(),b.finishState&&(f.textContent=`$`+D.player.cash,u.classList.remove(`hidden`))}let ge=()=>{P||(P=!0,document.body.classList.remove(`rash-booting`),tD.dispatchEvent(new Event(`ready`)))},_e=document.getElementById(`garage-bikes`),ve=document.getElementById(`garage-select`),X=`street`,ye=function(e){try{return _o(JSON.parse(localStorage.getItem(yo)))}catch{return _o()}}(),be=yu({open:document.getElementById(`edit-rider`),get:()=>({current:ye,color:mc[D.player.bike.model].color,racing:I}),apply(e){ye=e,b.riderSaved=function(e,t){try{return localStorage.setItem(yo,JSON.stringify(_o(e))),!0}catch{return!1}}(ye),ft(b.trackId),he(),b.riderSaved||S(`Storage unavailable · Rider kept this session`,3)}}),xe=function(e,t,n){let r;try{r=JSON.parse(localStorage.getItem(dd))}catch{}if(r?.version!==1)return{cash:250,model:`street`,owned:[],bikes:new Map};let i=Number.isSafeInteger(r.cash)&&r.cash>=0?r.cash:250,a=Object.keys(e),o=new Set([...t.map(e=>e.id),...a.filter(Tu).map(e=>`luggage:`+e)]),s=[...new Set(Array.isArray(r.owned)?r.owned.filter(e=>o.has(e)):[])],c=new Map;for(let e of a){let t=r.bikes?.[e];t&&typeof t==`object`&&c.set(e,t)}return{cash:i,model:a.includes(r.model)?r.model:`street`,owned:s,bikes:c}}(mc,C9),Z=xe.bikes,Se=document.getElementById(`swap-weapon`),Ce=document.getElementById(`weapon-hint`),we;function Te(){if(!D||D.online)return;let e=D.player,t=e.bike,n=[t.model,t.damage.lost,t.packing,e.cash,e.weapon,e.ownedUpgrades.size].join(`/`);we!==n&&(b.loadout=D.inventory.snapshot(),we===void 0?Z.set(t.model,b.loadout):b.garageSaved=function(e,t,n){let{player:r,inventory:i}=t;e.set(r.bike.model,i.snapshot());let a={version:1,cash:r.cash,model:r.bike.model,owned:[...r.ownedUpgrades],bikes:Object.fromEntries(e)};try{return localStorage.setItem(dd,JSON.stringify(a)),!0}catch{return!1}}(Z,D),we=n)}function Ee(){D?.online?xt()||O.swap():D&&!xt()&&D.inventory.cycle()&&(Te(),S(D.player.weapon.toUpperCase(),1))}Se.onclick=()=>{Ee(),Se.blur()};function et(e){X=e;let t=D.player.bike.model===e;for(let t of _e.children)t.setAttribute(`aria-pressed`,String(t.dataset.model===e));let n=mc[e],r=t?D.player.bike.damage:null,i=Z.get(e),a=r?r.lost:i?.lost||0,o=t?D.player.bike:{model:e,luggage:i?.luggage,damage:{lost:a}};(function(e,t,n,r){let i=document.getElementById(`garage-luggage`),a=Tu(t),o=e.player,s=o.bike,c=e.inventory;if(i.replaceChildren(),i.hidden=!a,!a)return;let l=s.model===t,u=l&&s.luggage,d=Cu(t).length,f=document.createElement(`div`);f.className=`rack-head`;let p=document.createElement(`strong`);p.textContent=d===3?`Panniers + top box`:`Twin panniers`;let m=document.createElement(`button`);m.type=`button`,m.className=`hud-btn`,m.id=`garage-fit`,m.disabled=!l||c.locked()||!c.owned()&&o.cash<a,m.textContent=l?u?`Remove cases`:c.owned()?`Fit cases`:`Fit · $`+a:`Ride to equip`,m.onclick=()=>{c.change(!u)&&r()},f.append(p,m),i.append(f);let h=ed(s),g=document.createElement(`div`);if(g.className=`garage-meta`,g.textContent=u?`Switch with Q, RB, left XR grip or tap the weapon display. Removed cases return their tools to the garage.`:d+` extra weapons · `+(d===3?19:14)+` kg empty`,i.append(g),!u)return;let _=document.createElement(`div`);_.className=`rack-slots`;let v=new Set([o.weapon,...Object.values(s.cargo).map(e=>e.id)]);for(let e of Cu(t)){let t=document.createElement(`label`);t.textContent=bu[e].label;let i=document.createElement(`select`);i.dataset.mount=e;let a=!h.includes(e);i.disabled=a||c.locked(),i.add(new Option(a?`Lost`:`Empty`,``));for(let t of n)t.kind===`weapon`&&o.ownedUpgrades.has(t.id)&&(v.has(t.id)&&s.cargo[e]?.id!==t.id||i.add(new Option(t.weaponId,t.weaponId)));i.value=s.cargo[e]?.id??``,i.onchange=()=>{c.stow(e,i.value),r()},t.append(i),_.append(t)}i.append(_)})(D,e,C9,Q);let s=Object.values(bu).filter(e=>e.bit&a).map(e=>e.label),c=Math.round(_c(n,D.player.ownedUpgrades.has(`exhaust`))*2.237),l=[];a&&l.push(`Missing `+s.join(`, `)),r?.frontLost||r?.rearLost?l.push(`Axle torn off`):r?.fork&&l.push(`Fork bent `+Math.max(1,Math.round(240*r.fork))+` mm`),r?.frame&&l.push(`Dented frame`),r?.engine&&l.push(`Engine damaged`);let u=Math.round(n.travel*1e3*(1-.65*(r?.fork||0)));document.getElementById(`garage-spec`).textContent=[`${+rd(n,o).toFixed(1)} kg · ${n.torque} Nm · ${u} mm travel · ${c} mph gearing`,...l].join(` · `),ve.disabled=t&&!l.length,ve.textContent=t?l.length?`Refit & restart`:`Selected`:I?`Restart on this bike`:`Ride this bike`}for(let[e,t]of Object.entries(mc)){let n=document.createElement(`button`);n.className=`machine`,n.type=`button`,n.dataset.model=e,n.style.setProperty(`--paint`,`#`+t.color.toString(16).padStart(6,`0`)),n.innerHTML=`<small>${t.type}</small><strong>${t.name}</strong>`,n.addEventListener(`click`,()=>et(e)),_e.appendChild(n)}ve.addEventListener(`click`,()=>{X===D.player.bike.model&&(D.player.bike.damage.lost=0),ft(b.trackId,X),he()});let Q=()=>{if(c&&D){Te(),et(D.player.bike.model),l.textContent=`$${D.player.cash}`,c.innerHTML=``;for(let e of C9){let t=D.player.ownedUpgrades.has(e.id),n=document.createElement(`div`);n.className=`garage-row`,n.innerHTML=`<div><div><strong>${e.label}</strong></div><div class="garage-meta">${e.meta}</div></div>`;let r=document.createElement(`button`);r.className=`hud-btn`;let i=!!(D.player.dead||D.player.wrecked||D.player.busted);r.dataset.upgrade=e.id;let a=e.kind===`weapon`,o=a&&D.player.weapon===e.weaponId;r.textContent=t?a?o?`In hand`:`Equip`:`Owned`:`$`+e.cost,r.disabled=i||a&&D.inventory.locked()||(t?!a||o:D.player.cash<e.cost),r.addEventListener(`click`,()=>{D.buyUpgrade(e.id).ok&&S(t?`EQUIPPED ${e.id.toUpperCase()}`:`BOUGHT ${e.id.toUpperCase()}`),Q()}),n.appendChild(r),c.appendChild(n)}}},tt=e=>{let t=A?A.setCameraMode(e):e===`cockpit`?`cockpit`:`chase`;return b.cameraMode=t,a&&(a.textContent=`Cam: ${t===`cockpit`?`Cockpit`:`Chase`}`),t};b.setCameraMode=tt;function nt(){let e=D?.player;return e?.wrecked&&!e.dead&&e.crash&&!e.crash.injuries.has(`torso`)}let rt=document.getElementById(`limb-view`),it=document.querySelector(`#limb-controls small`),at=document.querySelector(`#limb-controls .limb-keys`),ot=document.querySelector(`#limb-controls .limb-sticks`),st;function ct(){if(!vm(D?.player))return;let e=D.player.crash;Tm(D.track,e)||(st=st===e?null:e),rt.blur()}rt.addEventListener(`click`,ct);let lt=e=>{if(!u)return;let t=e.wrecked&&vm(D.player);if(u.classList.toggle(`compact`,!!(e.dead||e.injured||t||e.flooded)),u.classList.toggle(`fatal`,e.dead||e.injured),(t||e.flooded)&&Y(!1),e.dead||e.injured){b.finishState=e.dead?`fatal`:`injured`,e.dead&&K(),Y(!1),d.textContent=e.dead?`FATAL CRASH`:`INJURED · DNF`,f.textContent=(Math.floor(e.finishTimeS*10)/10).toFixed(1)+` s`,p.textContent=``,u.classList.remove(`hidden`);return}let n=!(!e.wrecked||e.finished),r=!(!e.busted||e.finished||n);if(b.finishState=n?`wrecked`:r?`busted`:`finished`,d&&(d.textContent=n?e.flooded?`BIKE SUBMERGED`:`BIKE TOTALED!`:r?`BUSTED!`:`FINISH #${e.finishPosition||e.position}!`),f&&(f.textContent=`$${e.cash}`),p){let t=(e.finishTimeS||e.simTimeS||0).toFixed(1),i=n?`−$120 TOW`:r?`−$100 FINE`:`+$${e.lastPrizeCash||0}`;p.innerHTML=`<div class="finish-stat"><span>Rank</span>#${e.finishPosition||e.position} / ${e.totalRacers}</div><div class="finish-stat"><span>Time</span>${t} s</div><div class="finish-stat"><span>${n||r?`Penalty`:`Prize`}</span>${i}</div><div class="finish-stat"><span>Hits / Stolen</span>${e.combatHits} / ${e.stolenWeapons||0}</div>`}if(D.track.checkpoints){let t=e.splits.slice();e.finished&&t.push({name:`Soldotna`,time:e.finishTimeS});for(let e of t){let t=document.createElement(`div`),n=document.createElement(`span`);t.className=`finish-stat`,n.textContent=e.name,t.append(n,eD(e.time)),p.append(t)}}u.classList.remove(`hidden`)},ut=()=>(y.unlock(),b.audioMuted=y.toggleMute(),o&&(o.textContent=`Sound: ${b.audioMuted?`OFF`:`ON`}`),b.audioMuted);b.toggleAudio=ut;let dt=1;function ft(n,r=D?.player.bike.model??xe.model){var i;if(O?.active||O?.open)return;Te();let a=D?.player.cash??xe.cash,o=D?.player.ownedUpgrades??xe.owned,s=D?.player?.weapon??`fist`;H.stop(),D?.dispose(),K(),F=0,I=!1,V.clear(),B={...B,throttle:0,boost:!1},W=b.timing=null,b.trackId=n,b.model=r,b.finishState=null,b.viewOnly=b.viewEnded=void 0,document.body.classList.remove(`rash-view-only`),b.impact=null,document.body.classList.remove(`rash-down`),dt=1,u?.classList.add(`hidden`),pt.sync(n);let c=fa(n);C&&(c.hasOcean||c.world&&c.climate===`coast`)&&_n(C.gpu.device,C.materialBank.getMaterialInfo(`H2O`).rho0).catch(e=>{b.uncapturedErrors.push(`Water warmup `+e.message)}),E?.prepareTrack(n),document.getElementById(`world-credit`).hidden=!c.world,D=T9(c,{model:r,profile:ye,raceSeed:typeof(i=new URLSearchParams(location.search).get(`field`))==`string`&&/^\d{1,10}$/.test(i)&&Number(i)<=0xffffffff?Number(i):crypto.getRandomValues(new Uint32Array(1))[0],device:C?.gpu.device,bank:C?.materialBank,compute:E,onEvent(e){e.kind===`banner`?S(e.text,2.2):e.kind===`checkpoint`?S(e.split.name+` · `+eD(e.split.time),4):e.kind===`finish`?(y.playFinishFanfare(),lt(D.getHudSnapshot())):(C?.spawnEventBurst(e),e.kind===`wipeout`?(F=0,A?.addShake(.42),y.playCrash()):e.kind===`melee_hit`?(A?.addShake(.16),y.playMeleeHit(!!e.metallic)):e.kind===`wood_break`&&y.playWoodBreak())}}),b.riderProfile={...D.player.profile},D.player.cash=a;for(let e of o)D.player.ownedUpgrades.add(e);D.inventory.restore(Z.get(r),s),D.applyUpgrades(),D.player.nitro=D.player.maxNitro,Te(),A?A.setSimulation(D):A=xE(D,{container:e}),C?.reset(),C?.prepareRoad(c,D.player.s),Y(!1),t.classList.remove(`show`),x=0,q.hidden=!1,Q()}let pt=dw(i,{change:ft,pause(){H.stop(),D.setPaused(!0),K(),Y(!1)},resume:St,error(e){i.value=b.trackId,S(e,3)}}),mt=new URLSearchParams(location.search).get(`course`),ht=[...i.options].find(e=>e.value===mt)?.value??rh.id;nD(`Loading the course…`),await pt.pick(ht)||(ft(`pacific`),S(`Map unavailable · Riding Pacific Coast Highway`,4)),T&&await T,nD(`Drawing the starting grid…`),await(j=nn({mode:`three-webgl`,renderer:A.renderer,onSessionChange({mode:e,stereoActive:t}){document.body.classList.toggle(`rash-stereo`,e===`stereo-preview`),t?(N===`flat`&&(M=b.cameraMode),tt(`cockpit`)):tt(M),N=e}})).probeSupport();let gt=document.getElementById(`xr-btn-slot`);gt&&j.mountVrButton(gt,{className:`hud-btn`}),b.webxr={getMode:()=>j.getMode(),isStereoActive:()=>j.isStereoActive(),setStereoPreview:e=>j.setStereoPreview(e),toggleVr:()=>j.toggleVr(),injectVirtualInput:e=>j.injectVirtualInput(e),getSupport:()=>j.getSupport()},j.isStereoActive()&&(document.body.classList.toggle(`rash-stereo`,j.getMode()===`stereo-preview`),tt(`cockpit`));let vt=()=>pt.next(b.trackId);b.nextTrack=vt;let yt=()=>{y.unlock()};window.addEventListener(`keydown`,yt,{once:!0}),window.addEventListener(`mousedown`,yt,{once:!0}),window.addEventListener(`touchstart`,yt,{once:!0});let bt=e=>e&&[`SELECT`,`INPUT`,`TEXTAREA`].includes(e.tagName),xt=()=>!!(O?.open||pt.dialog.open||s&&!s.classList.contains(`hidden`)||u&&!u.classList.contains(`hidden`));function St(){document.hidden||L||R||b.reconnecting||pt.dialog.open||O?.open&&!O.playing||!s.classList.contains(`hidden`)||(D.setPaused(!1),I&&(!b.finishState||U(D.player.crash)||D.plants?.moving||D.water?.moving)&&H.start())}function Ct(){H.stop(),K(),D.setPaused(!0),b.raceTime=D.raceTime}document.querySelectorAll(`.hud-btn`).forEach(e=>{e.addEventListener(`click`,()=>e.blur())}),window.addEventListener(`blur`,K),document.addEventListener(`visibilitychange`,()=>{document.hidden?(O?.blur(),Ct()):St(),W=null}),window.addEventListener(`keydown`,e=>{if(!(O?.open||pt.dialog.open||be.room.open)&&!(e.repeat&&[`KeyG`,`KeyC`,`KeyM`].includes(e.code))){if(e.code===`Escape`)s.classList.contains(`hidden`)?(Y(!1),h.toggle(!1)):he();else if(!(bt(e.target)||bt(document.activeElement))&&(e.code!==`Space`&&e.code!==`Enter`||e.target?.tagName!==`BUTTON`&&document.activeElement?.tagName!==`BUTTON`)){if(e.code===`KeyG`&&!j.isStereoActive()&&(!u||u.classList.contains(`hidden`))){if(!s.classList.contains(`hidden`)){he();return}me()}else(!xt()||s.classList.contains(`hidden`)&&!pt.dialog.open&&(nt()&&/^(Key[WASDV]|Arrow(Up|Down|Left|Right))$/.test(e.code)||D&&e.code.startsWith(`Arrow`)&&Tm(D.track,D.player.crash)))&&(e.code===`KeyV`&&!e.repeat&&!e.ctrlKey&&!e.metaKey?ct():e.code===`KeyQ`&&!e.ctrlKey&&!e.metaKey&&!e.altKey?e.repeat||Ee():e.code===`KeyB`?e.repeat||e.ctrlKey||e.metaKey||e.altKey||re():(e.code.startsWith(`Arrow`)&&e.preventDefault(),!te||e.repeat||e.code!==`KeyA`&&e.code!==`KeyD`||D?.player.crash||G.add(e.code),ue.add(e.code),fn(),e.code===`Space`&&(e.preventDefault(),D?.triggerAttack()),e.code===`KeyP`&&(e.preventDefault(),e.repeat||h.toggle()),e.code===`KeyK`&&D?.triggerKick(),e.code===`KeyC`&&tt(b.cameraMode===`cockpit`?`chase`:`cockpit`),e.code===`KeyM`&&ut()))}}}),window.addEventListener(`keyup`,e=>ue.delete(e.code)),window.addEventListener(`mousedown`,e=>{e.target!==A?.renderer?.domElement||xt()||(e.button===0&&D?.triggerAttack(),e.button===2&&D?.triggerKick())}),window.addEventListener(`contextmenu`,e=>{e.target===A?.renderer?.domElement&&e.preventDefault()}),pe.addEventListener(`click`,()=>Y(fe.classList.contains(`collapsed`))),fe.addEventListener(`click`,e=>{e.target.closest(`#btn-nitro, #xr-btn-slot, .ulg-touch-toggle`)&&Y(!1)}),window.addEventListener(`pointerdown`,e=>{e.target.closest(`#ulg-hud`)||Y(!1)}),document.getElementById(`btn-garage`)?.addEventListener(`click`,()=>{(!u||u.classList.contains(`hidden`))&&me()}),document.getElementById(`btn-garage-close`)?.addEventListener(`click`,he),document.getElementById(`btn-nitro`)?.addEventListener(`click`,()=>{F=1.6}),a?.addEventListener(`click`,()=>tt(b.cameraMode===`cockpit`?`chase`:`cockpit`)),o?.addEventListener(`click`,ut),document.getElementById(`btn-reset`)?.addEventListener(`click`,()=>ft(b.trackId)),document.getElementById(`btn-next-track`)?.addEventListener(`click`,vt),document.getElementById(`btn-finish-replay`)?.addEventListener(`click`,()=>ft(b.trackId)),document.getElementById(`btn-finish-garage`)?.addEventListener(`click`,()=>{u?.classList.add(`hidden`),me()});let wt=Tt({mode:`fps`,onSecondary:e=>{se=e.x,ce=e.y},onMove:e=>{oe=e.x,le=e.y,e.y>0&&fn()},actions:[{label:`Punch`,onPress:()=>D?.triggerAttack()},{label:`Kick`,onPress:()=>D?.triggerKick()},{label:`Nitro`,onPress:()=>{F=1.5,fn()}}]});for(let e of document.querySelectorAll(`.ulg-touch-btn`))e.addEventListener(`pointerdown`,t=>e.setPointerCapture(t.pointerId));function Et(e){K(),D=e,b.trackId=D.track.id,pt.sync(b.trackId),b.model=D.player.bike.model,b.riderProfile={...D.player.profile},b.finishState=null,b.impact=null,W=b.timing=null,u?.classList.add(`hidden`),document.getElementById(`world-credit`).hidden=!D.track.world;for(let t of[`track-select`,`btn-reset`,`btn-grid`,`open-roads`,`btn-garage`,`btn-impact`])document.getElementById(t).disabled=!!e.online;A.setSimulation(D),C?.reset(),C?.prepareRoad(D.track,D.player.s),E?.prepareTrack(b.trackId)}if(fe.querySelector(`.hud-actions`).append(document.querySelector(`.ulg-touch-toggle`)),b.triggerNitro=(e=1.4)=>{F=Math.max(F,e)},b.triggerAttack=()=>D?.triggerAttack(),b.triggerKick=()=>D?.triggerKick(),b.triggerCrashDemo=()=>D?.triggerCrashDemo(),b.selectTrack=e=>!O?.active&&pt.pick(e),b.buyUpgrade=e=>{let t=D?.buyUpgrade(e);return Te(),t},b.restartRace=()=>ft(b.trackId),O=function(e){let{dialog:t,get:n,note:r,display:i,populate:a}=function(){document.querySelector(`#hud-body .hud-actions`).insertAdjacentHTML(`afterbegin`,`<button id="crew-open" class="hud-btn">Group ride</button>`),document.body.insertAdjacentHTML(`beforeend`,`
    <button id="crew-strip" hidden type="button" aria-label="Ride room and voice settings"></button>
    <section id="crew-result" hidden aria-label="Race result">
      <span id="crew-score" role="status"></span>
      <div id="crew-return">
        <button id="crew-cop">Ride patrol</button>
        <button id="crew-car">Drive a car</button>
      </div>
      <button id="crew-review" aria-label="Hide result and watch">Watch</button>
    </section>
    <dialog id="crew-room" aria-labelledby="crew-heading">
      <div class="crew-intro">
        <div><small>ROADS OF RAGE · UP TO 4 RIDERS</small>
          <h2 id="crew-heading">Group ride</h2></div>
        <button id="crew-back" aria-label="Close group ride">×</button>
      </div>
      <p id="crew-route"></p>
      <div id="crew-welcome">
        <label for="crew-name">Rider name</label>
        <input id="crew-name" maxlength="16" spellcheck="false" autocomplete="off" placeholder="Road name">
        <label class="crew-option"><input type="checkbox" id="crew-internet"> Try internet routing with Google STUN</label>
        <p>Leave this off for the same network. The host picks the road. Each rider brings their own bike and gear.</p>
        <div class="crew-row">
          <button id="crew-host" class="crew-primary">Host ride</button>
          <button id="crew-guest">Join ride</button>
        </div>
      </div>
      <div id="crew-roster"></div>
      <p id="crew-record" hidden></p>
      <div class="crew-row" id="crew-actions" hidden>
        <button id="crew-retire">Retire from race</button>
        <button id="crew-show">View result</button>
      </div>
      <div id="crew-outbox" hidden>
        <label for="crew-out" id="crew-out-name">Your invite</label>
        <div class="crew-row"><input readonly id="crew-out" autocomplete="off" spellcheck="false"><button id="crew-copy">Copy</button></div>
      </div>
      <div id="crew-inbox" hidden>
        <label for="crew-in" id="crew-in-name">Host invite</label>
        <div class="crew-row"><input id="crew-in" maxlength="17000" spellcheck="false" autocomplete="off" placeholder="Paste here">
          <button id="crew-connect" class="crew-primary">Connect</button></div>
      </div>
      <p id="crew-guide" hidden>Use a fresh invite for each rider. Share the invite and reply privately. Both include connection details.</p>
      <p id="crew-status" role="status"></p>
      <div id="crew-sound" hidden>
        <div class="crew-row"><button id="crew-mic">Mic off</button><span>PeerCompute voice · fades at 55 m<br>Audio passes through the host.</span></div>
      </div>
      <div class="crew-row">
        <button id="crew-leave" hidden>Leave</button>
        <button id="crew-invite" hidden>Invite rider</button>
        <button id="crew-launch" class="crew-primary" hidden>Start race</button>
      </div>
    </dialog>`);let e=e=>tg(e),t=tg(`room`),n=(e,t=!1)=>{tg(`status`).textContent=e,tg(`status`).classList.toggle(`problem`,t)};function r(e,t){let n=tg(e);n.hidden===!!t&&(n.hidden=!t)}return tg(`copy`).onclick=async()=>{try{await navigator.clipboard.writeText(tg(`out`).value),n(`Copied. Send this privately to the other rider.`)}catch{tg(`out`).focus(),tg(`out`).select(),n(`Selected the code. Copy it to share.`)}},tg(`out`).onclick=()=>tg(`out`).select(),{dialog:t,get:e,note:n,display:r,populate:function(e,t,n,i){tg(`roster`).replaceChildren();for(let r of e){let e=document.createElement(`div`),i=document.createElement(`b`),a=document.createElement(`span`);if(i.textContent=r.seat===t?`You`:r.seat===0?`Host`:`P`+(r.seat+1),a.textContent=r.name+` · `+hc(r).name,e.append(i,a),r.seat!==t){let t=document.createElement(`button`);t.textContent=n.quiet(r.seat)?`Unmute`:`Mute`,t.setAttribute(`aria-label`,t.textContent+` `+r.name),t.onclick=()=>n.silence(r.seat),e.append(t)}tg(`roster`).append(e)}r(`sound`,!i&&e.length>1);let a=tg(`mic`);a.classList.toggle(`live`,!!n.live),a.textContent=n.pending?`Cancel mic`:n.live?`Mute mic`:`Mic off · enable`,a.setAttribute(`aria-pressed`,String(!!n.live))}}}(),o=e=>r(e,!0),s=ow({changed:M,error:o}),c=new Map,l=new Set,u,d=``,f=``,p,m,h=[],g=0,_=0,v=``,y=!1,b=0,x=!1,S=!1,C,w,T,E,D=0,O=()=>d===`host`,k=t=>tw({...e.capture(),name:n(`name`).value},t),A=()=>[...c.values()].filter(e=>e.open),j=e=>{for(let t of A())t.event(e)};function M(){let t=h.length>=2,r=d&&!S&&!x;(function(){let t=[...document.getElementById(`track-select`).options].find(e=>e.value===w);n(`route`).textContent=t?.textContent||e.title()})(),i(`welcome`,!d),i(`host`,!d),i(`guest`,!d),i(`inbox`,r&&(O()?!!p:!c.size)),i(`outbox`,r&&!!n(`out`).value&&!!p),i(`guide`,r&&(!t||!!p)),i(`leave`,!!d),i(`back`,!d||S),i(`strip`,S),N(),i(`actions`,S),i(`retire`,S&&!v),i(`show`,S&&!!v&&C.view.role===`rider`),i(`record`,S&&!!v),i(`launch`,O()&&t&&!x&&!p),i(`invite`,O()&&!p&&r&&h.length<4),n(`launch`).textContent=S?`Race again`:`Start race`,n(`leave`).textContent=S?`Leave race`:`Cancel`,n(`in-name`).textContent=O()?`Reply from the other rider`:`Host invite`,n(`out-name`).textContent=O()?`Share this invite link`:`Send this reply back to the host`,n(`connect`).textContent=O()?`Accept reply`:`Connect`,a(h,u,s,!d),n(`strip`).classList.toggle(`live`,!!s.live),D=0}function N(){let e=S&&C.status(),r=``;e&&(e.out||e.finish)&&(r=(e.finish?`Finish · #`+e.place:e.reason+` · DNF`)+` · `+(e.elapsed||0).toFixed(1)+` s`),r!==v&&(v=r,y=!1,n(`score`).textContent=r,n(`record`).textContent=r,i(`retire`,S&&!r),i(`show`,S&&!!r&&C.view.role===`rider`),i(`record`,S&&!!r)),i(`return`,!!e.out),i(`result`,!!r&&e.role===`rider`&&!y&&!t.open)}function P(n){e.rebind(n),n.seat===u&&(y=!0,t.open&&t.close()),M()}function F(t=performance.now()){if(!d||t-D<220)return;D=t;let r=A().map(e=>({seat:O()?e.seat:0,...e.stats}));e.state.room={role:d,seat:u,round:g,playing:S,peers:r,track:w,status:S?C.status():null,voice:!!s.live,levels:s.levels(),transport:`PeerCompute WebRTC`,riders:h.map(({seat:e,name:t,model:n})=>({seat:e,name:t,model:n})),...C?.stats},n(`strip`).textContent=h.length+` riders · `+(s.live?`● MIC LIVE`:`Mic off`)+(r.some(e=>e.rtt)?` · `+Math.max(...r.map(e=>e.rtt))+` ms`:``)}function I(){t.open||(b=0,n(`retire`).textContent=`Retire from race`,e.hold(),t.showModal()),d||(w=e.course()),M(),d||r(``)}function L(){m?.close(),m=null,clearTimeout(T)}function R(r,i=!1){++_,d=``,L(),clearInterval(E),p=null,x=S=!1;for(let e of c.values())e.close();c.clear(),h=[],l.clear(),s.close(),n(`in`).value=n(`out`).value=``,t.open&&t.close(),i||e.restore(),C?.stop(),C=null,e.state.room=null,r&&!i&&e.notify(r),M()}function z(){j({k:`grid`,route:w,grid:h})}function B(){x&&C&&C.round===g&&(x=!1,S=!0,C.start(),M(),t.open&&t.close(),r(`Ride together. Open this panel to change voice settings.`),e.go())}function V(){!O()||!x||h.length<2||!h.every(e=>l.has(e.seat))||(j({k:`go`,round:g}),B())}async function ee(n){let i=++_;l.clear(),g=n,S=!1,x=!0,t.open||I(),e.pause(),M(),r(`Loading the grid…`);try{if(mi.has(w)&&await Ci(w),i!==_)return;let t=rw({seat:u,round:g,track:w,grid:h,room:f},{...e.resources(),send:j,rebind:P});C?.stop(),C=t,e.bind(C.view),l.add(u),r(`Waiting for all bikes…`),O()?V():j({k:`ready`,round:g})}catch(e){i===_&&R(`Could not load race · `+e.message)}}function H(t){let i=O()?t.seat:0,a=eg({...t,host:O(),internet:n(`internet`).checked},{command:()=>C?.command(),state:()=>C?.snapshot(),onCommand:e=>!S||e.round!==g||C.receive(i,e),onState:e=>!S||e.round!==g||C.receive(i,e),onEvent:e=>function(e,t){if(O()){if(t.k===`hello`&&p?.seat===e&&!S&&!x){let i=tw(t.rider,e);return i?(p=null,L(),h.push(i),h.sort((e,t)=>e.seat-t.seat),n(`in`).value=n(`out`).value=``,z(),r(i.name+` joined. Start the race or invite another rider.`),M(),!0):(c.get(e)?.drop(`Invalid rider`),!1)}return t.round===g?t.k===`ready`&&x&&h.some(t=>t.seat===e)?(l.add(e),V(),!0):t.k===`action`&&S?(C.acceptAction(e,t.what)||t.what!==`cop`&&t.what!==`car`||c.get(e)?.event({k:`blocked`,round:g}),!0):!1:!1}if(e!==0)return!1;if(t.k===`grid`&&!S&&!x){let e=function(e,t){if(!Array.isArray(e)||e.length<2||e.length>4)return;let n=new Set,r=[];for(let t of e){if(!Number.isInteger(t?.seat)||t.seat<0||t.seat>3||n.has(t.seat))return;n.add(t.seat);let e=tw(t,t.seat);if(!e)return;r.push(e)}if(r[0].seat===0&&n.has(t))return r}(t.grid,u);return!e||!(e=>typeof e==`string`&&[...document.getElementById(`track-select`).options].some(t=>t.value===e))(t.route)?!1:(w=t.route,h=e,p=null,L(),r(`Connected. Waiting for the host to start.`),M(),!0)}return t.k===`load`&&!x&&Number.isSafeInteger(t.round)&&t.round>g&&h.length>=2?(ee(t.round),!0):t.k===`go`&&t.round===g&&l.has(u)?(B(),!0):t.k===`vehicle`&&S&&t.round===g?C.applySlot(t.slot):t.k===`blocked`&&S&&t.round===g?(G(),!0):t.k===`left`&&Number.isInteger(t.seat)&&t.seat!==u?(h=h.filter(e=>e.seat!==t.seat),C?.leave(t.seat),M(),!0):!1}(i,e),onReady(){O()||a.event({k:`hello`,rider:k(u)}),s.add(a,u,i)},onDrop:t=>function(t,n){c.has(t)&&(c.delete(t),s.drop(t),O()?(p?.seat===t&&(p=null,L()),l.delete(t),h=h.filter(e=>e.seat!==t),C?.leave(t),S?j({k:`left`,seat:t}):z(),x&&h.length<2?(x=!1,_++):V(),M(),r(n,!0),S&&e.notify(n)):R(n))}(i,t)});return c.set(i,a),clearTimeout(T),T=setTimeout(()=>{p===a&&a.drop(`Invite expired. Create a new invite.`)},18e4),a}async function U(e){let t=p;if(O()&&t&&!t.open)try{let n=await Eh(e,`answer`);t===p&&(await t.accept(n),r(`Linking bikes…`))}catch{t===p&&o(`Paste the reply for this invite.`)}}async function W(){if(!O()||p||S||h.length>=4)return;let e=1;for(;c.has(e);)e++;let t=p=H({room:f,seat:e});n(`out`).value=n(`in`).value=``,r(`Making a single-use invite…`),M();try{let e=await t.offer();if(p!==t)return;let i=new URL(location.href);i.pathname=i.pathname.replace(/roadrash\.html$/,`roads-of-rage.html`),i.search=``,i.hash=`ride=`+e,n(`out`).value=i.href,globalThis.BroadcastChannel&&(m=new BroadcastChannel(`roads-of-rage-`+t.nonce),m.onmessage=e=>U(e.data)),r(`Send the link, then paste the rider’s reply below.`),M()}catch(e){t.drop(e.message)}}async function te(){if(d!==`guest`||c.size)return;s.listen();let e=_;try{let t=await Eh(n(`in`).value,`offer`);if(e!==_||c.size)return;f=t.room,u=t.seat;let i=p=H(t);r(`Making your reply…`),M();let a=await i.answer(t);if(p!==i)return;n(`out`).value=a,globalThis.BroadcastChannel&&(m=new BroadcastChannel(`roads-of-rage-`+i.nonce),m.postMessage(a)),r(`Copy the reply to the host to finish connecting.`),M()}catch(t){if(e!==_)return;p?p.drop(t.message):o(`Paste the complete invite link first.`)}}function ne(e){d||(!window.RTCPeerConnection||!window.CompressionStream?o(`This browser needs WebRTC and compression support.`):(d=e?`host`:`guest`,s.listen(),u=e?0:null,g=0,E=setInterval(()=>{let e=performance.now();for(let t of c.values())t.tick(e);F(e)},8),e?(f=wh(),h=[k(0)],W().catch(e=>R(e.message))):(r(`Paste the invite and send your reply back to the host.`),M(),n(`in`).focus())))}function G(){n(`score`).textContent=`No clear space ahead. Watch or try again.`}n(`open`).onclick=n(`strip`).onclick=I,n(`host`).onclick=()=>ne(!0),n(`guest`).onclick=()=>{ne(!1),n(`in`).value&&te()},n(`connect`).onclick=()=>O()?U(n(`in`).value):te(),n(`invite`).onclick=()=>W().catch(e=>R(e.message)),n(`launch`).onclick=()=>{!O()||h.length<2||x||p||(j({k:`load`,round:g+1}),ee(g+1))},n(`review`).onclick=()=>{y=!0,N()},n(`show`).onclick=()=>{y=!1,t.close(),N()},n(`retire`).onclick=()=>{if(!S||v)return;let e=performance.now();e>=b?(n(`retire`).textContent=`Confirm DNF`,b=e+4500):(b=0,C.action(`withdraw`),t.close())};for(let e of[`cop`,`car`])n(e).onclick=()=>{S&&C.view.role===`rider`&&!C.action(e)&&G()};function re(){d?S&&t.close():R()}n(`mic`).onclick=()=>s.toggle(),n(`leave`).onclick=()=>R(),n(`back`).onclick=re,t.oncancel=e=>{e.preventDefault(),re()};let ie=location.hash.startsWith(`#ride=`)?location.hash.slice(6):``;return ie&&(history.replaceState(null,``,location.pathname+location.search),I(),n(`in`).value=ie,r(`Invite received. Set a name, then choose Join ride.`)),{get playing(){return S},get open(){return t.open},get active(){return!!d},get local(){return u},sample(e){S&&(C.sample(),N(),s.mix(C.sim,e))},blur(){C?.stopInput(),s.off()},swap:()=>C?.action(`swap`),dispose(){R(null,!0)}}}({state:b,course:()=>b.trackId,title:()=>D.track.name,capture:()=>({profile:D.player.profile,model:D.player.bike.model,owned:[...D.player.ownedUpgrades],load:D.inventory.snapshot()}),resources:()=>({device:C?.gpu.device,compute:E,bank:C?.materialBank,event(e){e.kind===`melee_hit`&&y.playMeleeHit(!!e.metallic),e.kind===`wipeout`&&y.playCrash(),e.posWorld&&C?.spawnEventBurst(e)}}),hold(){Y(!1),K(),D.online||Ct()},pause(){H.stop(),K(),I=!1},bind(e){D.online||(k||={view:D,racing:!!b.raceTime||!!D.raceTime}),Et(e)},rebind(e){A.refitField(),O.local===e.seat&&(K(),b.impact=b.finishState=null,b.model=D.player.bike.model,S(e.role===`car`?`Sedan · drive`:`Patrol · ride`,1.5))},go(){K(),I=!0,q.hidden=!0,St(),S(`Group ride · GO`,2)},restore(){k&&=(H.stop(),I=k.racing,Et(k.view),q.hidden=I,null),St()},notify:e=>S(e,3)}),b.ready=!0,C&&!new URLSearchParams(location.search).has(`exactMPM`)){let e=async()=>{let[{prepareImpactFits:e},{solveCrush:t}]=await Promise.all([_t(()=>Promise.resolve().then(()=>v6),void 0,import.meta.url),_t(()=>Promise.resolve().then(()=>d8),void 0,import.meta.url)]);!R&&C?.gpu.device&&(b.impactFit=e(C.gpu.device,C.materialBank,t).stats)},t=()=>e().catch(e=>{b.impactFit={error:String(e)}});`requestIdleCallback`in window?window.requestIdleCallback(t,{timeout:1600}):setTimeout(t,240)}let en=performance.now()/1e3,tn=0,rn=0,an=0,on=!1,sn=!1,cn=!1,ln=!1,un=(e,t)=>{let n=document.getElementById(e);n&&(n.style.width=`${Math.max(0,Math.min(100,t))}%`)};function dn(e=!1){if(O?.open)return{throttle:0,brake:1,steer:0,leanX:0,leanY:0,countersteer:te,lookAround:!1,submerged:!1};let t=!!D&&Tm(D.track,D.player.crash),n=t||vm(D?.player),r=wt.isVisible()?le:0,i=ue.has(`KeyS`)?1:Math.max(0,-r,-z.moveY||0,B.brake||0);(n||i>.04)&&(F=0);let a=ue.has(`KeyW`)||F>0?1:Math.max(0,r,z.moveY||0,B.throttle||0),o=(wt.isVisible()?oe:0)+(z.moveX||0)+(B.steer||0),s=Math.min(1,Math.max(0,(Math.abs(o)-.04)/.96)),c=Math.sign(o)*s*(.78+.22*s);(ue.has(`KeyA`)||G.has(`KeyA`))&&--c,(ue.has(`KeyD`)||G.has(`KeyD`))&&(c+=1),e&&G.clear(),c=Math.max(-1,Math.min(1,c));let l=ue.has(`ShiftLeft`)||ue.has(`ShiftRight`)||F>0||!!(z.gripRight||B.boost),u=Math.min(1,Math.max(-1,se+(B.leanX||0)+(z.turnAxis||0)+Number(ue.has(`ArrowRight`))-Number(ue.has(`ArrowLeft`)))),d=Math.min(1,Math.max(-1,ce+(B.leanY||0)+(z.rightY||0)+Number(ue.has(`ArrowUp`))-Number(ue.has(`ArrowDown`))));n||(st=null);let f=t||n&&st===D.player.crash;return{throttle:a,brake:i,steer:c,countersteer:te,leanX:u,leanY:d,nitro:l,submerged:t,lookAround:f,handbrake:!!D.player.car&&d<-.48,airTempK:C?.getAirTempK()}}function fn(){if(!D||D.online||O?.open||I||L||b.reconnecting||pt.dialog.open||document.hidden||!s.classList.contains(`hidden`))return;let{throttle:e,nitro:t}=dn();if(e||t||D.player.crash){if(ie&&!D.player.crash&&!D.player.bike.ready&&!D.player.speedMs&&!D.player.lateralVel){let e=D.track.world?Math.min(22,Math.sqrt(3.4/Math.max(.01,...D.track.samples.slice(9,31).map(e=>Math.abs(e.curvature))))):25;e2([D.player],e);for(let t of[...D.rivals,...D.cops])e2([t],D.track.world?Math.min(e,D.track.world.advisory(t.s)):e)}I=!0,q.hidden=!0,H.start()}}function pn(t){t&&t.gpu.device.lost.then(async()=>{if(!(R||C!==t)){H.stop(),b.reconnecting=!0,b.webgpuReady=!1,W=b.timing=null,D.setPaused(!0),D.setDevice(null),C=null,S(`Reconnecting to WebGPU…`);try{gn(t.gpu.device),t.dispose();let n=await TE({container:e});if(R||(await w(n.gpu.device),D?.water&&await _n(n.gpu.device,n.materialBank.getMaterialInfo(`H2O`).rho0),R)){n.dispose(),n.gpu.device.destroy();return}C=n,D.setDevice(n.gpu.device),n.prepareRoad(D.track,D.player.s),b.webgpuReady=!0,pn(n),S(`WebGPU restored`)}catch(e){b.uncapturedErrors.push(String(e)),S(`WebGPU offline · reduced physics`,6)}finally{b.reconnecting=!1,St()}}})}A.renderer.setAnimationLoop(()=>{let e=performance.now()/1e3,i=e-en,o=Math.min(.05,Math.max(.001,i));en=e,pt.dialog.open||function(){let e=B;if(B=function(e){try{return _w(navigator.getGamepads?.()||[],e)}catch{}}(V)||{},B.held!==e.held&&(de.textContent=B.held?`Release throttle and nitro to start`:J),b.gamepad!==B.index&&(b.gamepad=B.index,document.body.classList.toggle(`rash-gamepad`,B.index!==void 0)),B.index===void 0||document.hidden||O?.open)return;let t=t=>B[t]&&!e[t];if(be.room.open)(t(`kick`)||t(`menu`))&&be.room.close();else if(t(`inspect`)&&s.classList.contains(`hidden`)&&ct(),s.classList.contains(`hidden`))b.finishState?t(`strike`)?ft(b.trackId):t(`view`)&&b.finishState===`finished`&&vt():!j.isStereoActive()&&t(`menu`)?me():(t(`swap`)&&Ee(),t(`strike`)&&D.triggerAttack(),t(`kick`)&&D.triggerKick(),t(`view`)&&!j.isStereoActive()&&a.click());else if(t(`menu`)||t(`kick`))he();else if(t(`strike`))ve.disabled?he():ve.click();else if(t(`previous`)||t(`next`)){let e=Object.keys(mc);et(e[(e.indexOf(X)+e.length+(t(`next`)?1:-1))%e.length])}}();let c=!!(pt.dialog.open||s&&!s.classList.contains(`hidden`));x>0&&(x-=o)<=0&&t?.classList.remove(`show`),z=j.pollInput(o),c||b.finishState||O?.open||(z.gripLeft&&!on&&Ee(),z.fire&&!sn&&D?.triggerAttack(),z.altFire&&!cn&&D?.triggerKick()),z.buttonA&&!ln&&!c&&!O?.open&&(b.finishState?ft(b.trackId):j.isStereoActive()||a.click()),on=!!z.gripLeft,sn=!!z.fire,cn=!!z.altFire,ln=!!z.buttonA,fn(),O?.sample(A.camera);let l=dn(),{steer:d,countersteer:f}=l;if(!c&&!document.hidden&&!L&&!b.reconnecting&&nt()&&D.player.crash.settled&&ob(D.player.crash,l)&&H.start(),I&&!c&&C?.prepareRoad(D.track,D.player.s),E?.stats.active&&!c&&!document.hidden&&j.getMode()===`flat`){let e=E.sample(i*1e3,H.stats.lagMs),t=Math.min(window.devicePixelRatio||1,2)*e;Math.abs(A.renderer.getPixelRatio()-t)>.005&&(A.renderer.setPixelRatio(t),C?.setScale(e))}let p=A.render(o,{travel:ee,frameMs:I&&!c?e*1e3:null,xrMode:j.getMode(),ipdM:j.ipdM,controls:l});c||C?.updateAndRender({dtS:o,...p}),ge();let{gear:S,rpmPct:w,rpm:T}=t2(D.player.bike);S!==dt&&(S>dt&&y.playGearShift(),dt=S);let k=!!(D.player.dead||D.player.finished||D.player.busted||D.player.wrecked),M=k||c;y.update({speedMs:M?0:Math.hypot(D.player.speedMs,D.player.lateralVel),gear:S,rpmPct:M?0:w,rpm:M?0:T,nitroActive:!M&&!!D.player.nitroActive,wipeout:!M&&D.player.wipeoutTimer>0,copDistM:M?999:function(e,t,n){let r=999;for(let i of e)!i.active||i.crash||i.finished||i.dead||i.wrecked||(r=Math.min(r,uo(n,i,t)));return r}(D.cops,D.player,D.track),dtS:o});let N=k&&(!b.finishState||D.player.dead&&b.finishState!==`fatal`)?D.getHudSnapshot():null;N&&!D.online&&lt(N);let P=D.player,F=l.submerged||vm(P),R=l.submerged&&(P.dead||P.crash.vitalLoss||P.crash.trauma>=1||P.crash.injuries.has(`torso`));(l.lookAround!==b.looking||b.submerged!==l.submerged||F&&(b.viewPad!==B.index||b.viewEnded!==k||b.viewOnly!==R))&&(b.viewOnly=R,document.body.classList.toggle(`rash-view-only`,R),b.viewEnded=k,l.submerged&&k&&!D.online&&(u.classList.add(`compact`),Y(!1)),it.textContent=k?`Replay to race again`:l.submerged?`Submerged`:`Release to recover`,b.looking=l.lookAround,b.submerged=l.submerged,b.viewPad=B.index,document.body.classList.toggle(`rash-orbit`,b.looking),at.textContent=R?`Arrows look`:b.looking?`WASD limbs · Arrows look`:`WASD arms · Arrows legs`,ot.textContent=R?`R stick look`:b.looking?`L stick limbs · R stick look`:`L stick arms · R stick legs`,rt.hidden=b.submerged,rt.setAttribute(`aria-pressed`,String(b.looking)),rt.textContent=(b.looking?`Arm & leg controls`:`Look around`)+(B.index===void 0?wt.isVisible()?``:` · V`:` · R3`)),document.body.classList.toggle(`rash-down`,F&&(l.submerged||!k||nt()));let U=Math.cos(P.bike.heading)<0?-1:1,te=D.traffic.some(e=>U*e.speedMs<0&&e.wreckTimer<=0&&U*(e.s-P.s)>0&&U*(e.s-P.s)<U*(P.speedMs-e.speedMs)*1.25&&Math.abs(e.lateral-P.lateral)<2.15),ne=F?P.crash.injuries.size?`Fractures · `+P.crash.injuries.size:`Rider down`:te?`Oncoming traffic`:P.yAir>.25?`Airborne`:P.hasPuddle&&P.speedMs>18?`Wet road · Low grip`:P.surfaceMatKey===`SiO2`?`Off road · `+Math.round(Math.abs(P.lateral))+` m from center`:U<0?`Toward the start`:``;if(v.classList.toggle(`hidden`,!ne||k),v.classList.toggle(`danger`,te||P.wipeoutTimer>0),v.textContent!==ne&&(v.textContent=ne),h.paint(D,e),_&&b.frames%2==0){let e=g.width,t=g.height,n=P.s-(U>0?30:260),r=e=>t*(1-(30+U*(e-P.s))/290),i=Math.max(aa+2.2,Math.abs(P.lateral)),a=t=>e*(.5+t/i*U*.42);_.clearRect(0,0,e,t),_.fillStyle=`#1f2531`;let o=D.track.world;if(o){_.beginPath();for(let e=0;e<=290;e+=5){let t=n+e;_.lineTo(a(-o.halfWidthAt(t,-1)),r(t))}for(let e=290;e>=0;e-=5){let t=n+e;_.lineTo(a(o.halfWidthAt(t,1)),r(t))}_.fill()}else _.fillRect(a(-aa),0,a(aa)-a(-aa),t);_.strokeStyle=`rgba(245, 158, 11, 0.55)`,_.setLineDash([5,5]),_.beginPath(),_.moveTo(e*.5,0),_.lineTo(e*.5,t),_.stroke(),_.setLineDash([]),_.fillStyle=`rgba(56, 189, 248, 0.48)`;for(let e of D.track.puddles){if(e.sEnd<n||e.sStart>n+290)continue;let t=r(e.sEnd),i=r(e.sStart);_.fillRect(a(e.laneOffset-e.halfWidth),t,Math.max(4,e.halfWidth*3.8),Math.max(4,i-t))}_.fillStyle=`#94a3b8`;for(let e of D.traffic)e.wreckTimer>0||e.s<n||e.s>n+290||_.fillRect(a(e.lateral)-2.5,r(e.s)-4,5,8);_.fillStyle=`#f87171`;for(let e of D.rivals)e.dead||e.wrecked||e.s<n||e.s>n+290||(_.beginPath(),_.arc(a(e.lateral),r(e.s),3,0,Math.PI*2),_.fill());for(let e of D.cops)e.crash||e.s<n||e.s>n+290||(_.fillStyle=Math.sin(e.strobePhase)>0?`#ef4444`:`#3b82f6`,_.beginPath(),_.arc(a(e.lateral),r(e.s),3.6,0,Math.PI*2),_.fill());let s=a(D.player.lateral),c=r(D.player.s);_.fillStyle=`#fbbf24`,_.beginPath(),_.save(),_.translate(s,c),_.rotate(P.bike.heading+(U<0?Math.PI:0)),_.moveTo(0,-5),_.lineTo(-4,4),_.lineTo(4,4),_.closePath(),_.fill(),_.restore()}if(m&&b.frames%2==0&&A?.projectToScreen){if(j.getMode()===`stereo-preview`)m.innerHTML=``;else{let e=``,t=[...D.rivals,...D.cops],n=[];for(let r of t.sort((e,t)=>e.s-t.s)){let t=U*(r.s-D.player.s);if(t<3||t>32)continue;let i=$(D.track,r.s,r.lateral),a=A.projectToScreen([i.x,i.y+2.05,i.z]);if(!a||a.x<58||a.x>window.innerWidth-58||a.y<100||a.y>window.innerHeight-112||n.some(e=>Math.abs(e.x-a.x)<105&&Math.abs(e.y-a.y)<21))continue;n.push(a);let o=r.dead?` · DNF`:r.wrecked?` · OUT`:vm(r)?` · DOWN`:r.weapon&&r.weapon!==`fist`?` [${r.weapon.toUpperCase()}]`:``;e+=`<div class="rash-tag${r.isCop?` cop`:``}" style="left:${a.x.toFixed(1)}px;top:${a.y.toFixed(1)}px">${EE(r.name)}${EE(o)}</div>`}m.innerHTML=e}}if(!I||c||k||P.crash||document.hidden||i>.25)W=b.timing=null;else{let t=D.raceTime;W??={now:e,t,last:t,s:P.bike.path||0,poses:0},t!==W.last&&W.poses++,W.last=t;let n=e-W.now;n>=1&&(b.timing={ratio:(t-W.t)/n,posesPerSecond:W.poses/n,roadMph:2.23694*Math.max(0,(P.bike.path||0)-W.s)/n},W={now:e,t,last:t,s:P.bike.path||0,poses:0})}b.debris=D.debris.length,b.raceTime=D.raceTime,b.distanceM=P.finalDistance??P.s,b.speedMph=P.dead?0:Math.round(Math.hypot(P.speedMs,P.lateralVel)*2.23694),b.frames+=1,tn+=i,rn+=1;let G=P.bike;if(b.motorcycle={s:P.s,forward:P.speedMs,path:G.path,input:d,countersteer:f,lateralVelocity:P.lateralVel,yawRate:G.yawRate,solver:D.solver,error:G.solverError,contacts:G.contactCount,lateral:P.lateral,sideslip:P.lateralVel*Math.cos(G.heading)-P.speedMs*Math.sin(G.heading),rpm:T,gear:S,torqueNm:G.torque,heading:G.heading,steer:G.steer,pitch:P.pitchRad,steerRate:G.steerRate,rollRate:G.rollRate,pitchRate:G.pitchRate,barTorqueNm:G.steerTorque,rollTorqueNm:G.rollTorque,gyroTorqueNm:G.gyroRoll,feet:G.feet,scrape:G.scrape,support:G.support,leanX:G.leanX,leanY:G.leanY,roll:P.rollRad,front:{...G.front},rear:{...G.rear},damage:{...G.damage}},N||e-an>=.12){an=e,tn>0&&(b.fps=Math.round(rn/tn),tn=0,rn=0);let t=N||D.getHudSnapshot();b.motorcycle.supportError=t.supportError;let i=C?.getTelemetry?.()||null;b.raceSeed=D.raceSeed,b.otherRiders=[...D.rivals,...D.cops].map(e=>({model:e.bike.model,color:e.color,helmet:e.profile?.helmet,outfit:e.profile?.outfit,weapon:e.weapon,id:e.id,name:e.name,s:e.s,lateral:e.lateral,speed:e.speedMs,dead:e.dead,out:e.wrecked,crash:e.crash?{steps:e.crash.steps,backend:e.crash.backend,trauma:e.crash.trauma,work:e.crash.work,strikes:[...e.crash.riderHits],broken:[...e.crash.injuries],error:e.crash.error,settled:!!e.crash.settled,parts:e.crash.parts.length,response:e.crash.response?.kind,motors:e.crash.activation||0}:null}));let a=P.crash;b.impact=a?{down:F,contact:a.contact,mounts:a.attachments?.filter(e=>!e.broken).length,backend:a.backend,error:a.error,steps:a.steps,bodies:a.parts.length,strand:a.strand?.segments.length||0,loops:a.loops?.map(e=>e.segments.length),response:a.response?.kind,motors:a.activation||0,voluntary:a.voluntary||0,limbs:a.command,dead:P.dead,trauma:a.trauma,detached:[...a.separations],work:a.work,wear:a.wear,vehicles:[...a.hitCars],riderHits:[...a.riderHits],settled:!!a.settled,broken:a.links.filter(e=>e.broken).map(e=>e.b.name),injuries:Array.from(a.injuries),wounds:[...a.wounds],shellM:a.mpm?.shell?.peak,fleshM:a.mpm?.tissue?.peak,particles:a.mpm?.count,droplets:a.drops?.length,emitted:a.flow?.emitted,landed:a.flow?.landed,frame:a.poses.frame.pos.toArray(),torso:a.poses.torso.pos.toArray()}:null,b.position=t.position,b.cash=t.cash,b.weapon=t.weapon,b.combatHits=t.combatHits,b.wipeouts=t.wipeouts,b.physicsTelemetry=i,C?.gpu&&(b.uncapturedErrors=C.gpu.uncapturedErrors);let o=D.online&&(D.origin.dead||D.origin.busted||D.origin.withdrawn||D.origin.wrecked);document.querySelector(`#rash-dash .dash-pos .dash-k`).textContent=P.role?`RACE`:`POS`,document.getElementById(`dash-pos`).textContent=o||t.dead?`DNF`:`${t.position} / ${t.totalRacers}`,document.getElementById(`dash-time`).textContent=eD(t.finishTimeS||t.simTimeS),b.splits=t.splits;let s=document.getElementById(`dash-stage`);if(s.hidden=!D.track.checkpoints,!s.hidden){let e=t.nextGate,n=Math.max(0,(e?.station??D.track.lengthM-6)-t.distanceM);s.textContent=`Stage `+(t.splits.length+1)+`/3 · `+(e?.name??`Soldotna`)+` · `+(n<160?Math.ceil(n)+` m`:(n/1609.344).toFixed(1)+` mi`)}document.getElementById(`dash-dist`).textContent=t.distanceRemainMi.toFixed(2)+` mi left`,document.getElementById(`dash-road`).textContent=P.yAir>.01?`Air`:P.hasPuddle?`Wet`:t.surfaceMatKey===`SiO2`?`Gravel`:`Asphalt`,un(`dash-progress`,100*(t.distanceM-36)/(D.track.lengthM-42)),document.getElementById(`dash-mph`).textContent=String(t.speedMph),document.getElementById(`dash-gear`).textContent=P.car?l.handbrake?`Handbrake`:`Gear `+t.gear+` · R↓ brake`:`Gear ${t.gear} · Nitro ${t.nitroPct}%`,Te();let c=Object.keys(P.bike.cargo).length;Se.toggleAttribute(`data-packed`,!!c),Se.disabled=!c||D.inventory.locked();let u=wt.isVisible()?`TAP`:j.isStereoActive()?`GRIP`:B.index===void 0?`Q`:`RB`;Ce.textContent=P.car?`VEHICLE`:c?wt.isVisible()?`SWAP `+c:u+` · SWAP `+c:`WEAPON`,document.getElementById(`dash-weapon`).textContent=P.isCop?`Club`:t.weaponLabel,document.getElementById(`dash-cash`).textContent=`$${t.cash}`,un(`dash-rpm-fill`,t.rpmPct),un(`dash-nitro-fill`,t.nitroPct);let d=P.bike.damage,f=P.withdrawn?`Retired`:P.car?P.braking?`Braking`:`Driving`:P.isCop&&!P.crash?`Patrol`:G.scrape?`Scraping`:G.support?.broken?`Regripping`:P.fractures?.size?`Fracture`:d.fork>.1?`Bent fork`:d.frame>.1?`Bent frame`:d.lost?`Parts lost`:P.braking?`Braking`:P.yAir>0?`Airborne`:G.ready&&G.front.load<1?`Front up`:G.driveSlip>.18?`Wheelspin`:Math.hypot(P.speedMs,P.lateralVel)<.1?`Ready`:`Running`;if(document.getElementById(`bike-state`).textContent=f,document.getElementById(`rival-name`).textContent=t.focusedRival?.visible?t.focusedRival.name:t.retirements?t.retirements+` out`:`Clear`,n&&(n.textContent=`${t.surfaceMatKey} · μ=${t.frictionCoeff.toFixed(2)} · Tire ${t.tireTempK.toFixed(0)} K`),r){let e=i?.mpm?.activeCount||i?.activeEstimate||0,n=i?.mpm?.moltenCount||0,a=Math.max(i?.fvm?.peakTempK||293,i?.fvm?.maxTempK||293);r.textContent=(b.compute?.active?`PeerCompute · ${b.compute.workers.length} workers · ${b.compute.ms.toFixed(1)} ms
`:`Local loop
`)+`Engine ${T} rpm · ${G.torque.toFixed(0)} Nm
F/R load ${G.front.load.toFixed(0)} / ${G.rear.load.toFixed(0)} N
MPM: ${e} pts (${n} molten)
Hits: ${t.combatHits} · Wipeouts: ${t.wipeouts}
FVM Peak: ${a.toFixed(0)} K
Display ${b.fps} fps · ${b.webgpuReady?`WebGPU`:`CPU`}`+(b.timing?`
Physics ${Math.round(b.timing.ratio*100)}% · ${Math.round(b.timing.posesPerSecond)} updates/s
Road average ${b.timing.roadMph.toFixed(1)} mph`:``)}}}),pn(C);let mn=()=>{R||(R=!0,be.dismiss(),O?.dispose(),k?.view.dispose(),A?.renderer?.setAnimationLoop?.(null),j?.dispose?.(),H.stop(),D?.dispose(),C&&gn(C.gpu.device),E?.dispose(),C?.dispose?.(),A?.dispose?.(),wt.dispose(),y?.dispose?.())};window.addEventListener(`pagehide`,e=>{if(Te(),!e.persisted)return mn();L=!0,O?.blur(),Ct()}),window.addEventListener(`pageshow`,e=>{e.persisted&&(L=!1,en=performance.now()/1e3,W=null,St())})})().catch(e=>{tD.dispatchEvent(new Event(`failed`)),console.error(`[Roads of Rage] Startup failed`,e)});export{xi as n,bi as t};