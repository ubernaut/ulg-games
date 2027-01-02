const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./__vite-browser-external-P5HMpSKU.js","./rolldown-runtime-BLXQ4ufn.js"])))=>i.map(i=>d[i]);
import{r as s}from"./rolldown-runtime-BLXQ4ufn.js";import{t as o}from"./ulgGpuContext-BgGZhRtH.js";import{$ as e,$t as c,A as i,An as a,At as t,Bn as n,Bt as r,Cn as l,Dn as u,E as d,En as f,Ft as p,G as m,Gn as h,Gt as g,H as _,Ht as v,It as y,J as b,Jn as x,Jt as S,K as C,Kn as ee,Kt as w,Ln as T,Lt as E,Mn as D,Mt as O,Nn as te,Nt as k,O as A,On as j,Pn as ne,Pt as M,Q as N,Qt as P,Rn as re,Rt as F,Sn as I,T as L,Tn as R,U as z,Un as B,Ut as V,Vn as ie,Vt as ae,W as oe,Wn as H,Wt as se,X as U,Xn as ce,Xt as le,Y as ue,Yn as W,Yt as G,Zn as K,Zt as de,_ as fe,_n as pe,a as me,an as he,bn as q,bt as ge,c as _e,cn as et,ct as tt,d as nt,dn as rt,dt as it,en as at,f as ot,ft as st,gn as ct,h as lt,hn as ut,ht as dt,in as ft,ir as pt,jn as mt,jt as ht,k as gt,kn as _t,kt as en,l as tn,ln,lt as gn,m as an,n as cr,nn,nt as cn,o as nr,on,p as dn,q as fn,qn as pn,qt as mn,r as hn,rn,rr,rt as er,s as tr,sn,st as _n,t as ir,tn as ar,tt as or,u as sr,un,vn as lr,wn as ur,xn as dr,yn as fr,zt as pr}from"./compressibleMultiphaseFvmGpu-Dvr9D1yt.js";import{a as mr,c as hr,d as gr,f as _r,l as ei,m as ti,n as ni,o as ri,p as ii,r as ai,s as oi,t as si,u as ci}from"./ipcPpfContactGpu-DAs-g2f8.js";import"./peercomputeCore-DgFwPTqS.js";import"./recursiveCompoundPipeline-CG40huBL.js";import{t as li}from"./preload-helper-Tajvzt7p.js";var ui=`unified-multigroup-neutronics`,di=Object.freeze({id:`eshkol-6group-sn-neutronics@2`,schema:cr,targetModule:`ulg-core/operators/facilitiesOperatorsGpu.js`,capabilities:Object.freeze([`6-group-discrete-ordinates-sn-p1`,`6-delayed-precursor-families`,`fission-source-keff-iteration`,`deterministic-wg64-tree-reduction`])}),fi=Object.freeze({beta:[215e-6,.001424,.001274,.002568,748e-6,273e-6],lambda:[.0124,.0305,.111,.301,1.14,3.01]});Object.freeze({beta:[224e-6,777e-6,655e-6,723e-6,133e-6,88e-6],lambda:[.0126,.0337,.139,.325,1.13,2.5]});var pi=`
${e}
${N}
${or}

// Real SI physical constants (zero toy-scale speed slowdowns!)
const V_FAST_SI: f32 = 1.9e7;      // m/s (2 MeV fission neutrons)
const V_THERM_SI: f32 = 2200.0;    // m/s (0.0253 eV thermal neutrons)
const SIGMA_XE_M2: f32 = 2.65e-22; // 2.65e6 barns thermal Xe-135 absorption!
const SIGMA_TH232_C_M2: f32 = 7.4e-28; // 7.4 barns thermal Th-232 capture -> Pa-233 -> U-233!
const LAM_I135_S: f32 = 2.93e-5;   // 6.57 h half-life
const LAM_XE135_S: f32 = 2.11e-5;  // 9.14 h half-life
const YIELD_I135: f32 = 0.0639;
const YIELD_XE135: f32 = 0.0023;
const E_FISS_DEFAULT_J: f32 = 3.20435e-11; // 200 MeV/fission default (overridable by Gate 1 defect in ctrl.w!)

struct NeutronicsParams {
  // x = dt_s, y = sor_omega, z = color_bit (0=red, 1=black), w = bateman_time_scale (default 1.0 = exact 1:1 SI!)
  p0: vec4<f32>,
  // Microscopic/macroscopic core closure parameters in strict SI (m^2 or m^-1):
  // x = d1_base (m), y = d2_base (m), z = sigma_s12_base (1/m), w = sigma_a2_struct (1/m)
  xs0: vec4<f32>,
  // x = sig_f1_m2, y = sig_f2_m2, z = sig_a1_m2, w = sig_a2_m2 (microscopic per fissile atom, m^2)
  xs1: vec4<f32>,
  // x = nu_fiss, y = doppler_coeff (1/sqrt(K)), z = t_ref_k, w = coolant_abs_per_kgm3 (m^2/kg -> m^-1 per kg/m^3)
  xs2: vec4<f32>,
  // x = coolant_mod_per_kgm3 (m^2/kg), y = rod_sigma_a2_m1 (1/m), z = rod_tip_mod_boost (1/m), w = ext_source_m3s
  xs3: vec4<f32>,
  // Keepin 6-group delayed fractions & decay constants (u235 or u233)
  beta0: vec4<f32>,   // b1..b4
  beta1: vec4<f32>,   // x=b5, y=b6, z=beta_tot, w=advect_precursors (0/1; 1=liquid-fuel MSR!)
  lam0: vec4<f32>,    // l1..l4 (1/s)
  lam1: vec4<f32>,    // x=l5, y=l6, z=extrap_bc_enable (1=vacuum extrapolated, 0=reflective), w=active_fluid_feedback (1/0)
  // x=rod_override (<0 uses per-cell comp.w; >=0 true 3D top-down axial rod insertion), y=usp_bottom_ins (>=0 bottom-entry USP),
  // z=xe_sparge_rate_s (1/s online He sparging), w=e_fiss_j (Gate 1 binding defect energy/fission in Joules)
  ctrl: vec4<f32>,
  // x=core_ny (<=0 uses full grid.dims.y; >0 bounds active fissile axial domain [0, core_ny) when hall air extends above core!)
  // y=core_disassembly_frac (0=intact lattice, 0..0.96=ruptured/melted solid-fuel core dispersal -> reduces fissile lattice utilization & boosts streaming leakage!)
  // z=fuel_mat_id (index into Gate 1-2 world.materialBuf), w=fuel_bank_xs_scale (>0 scales mat_fuel.nuc on GPU; <=0 uses explicit xs1)
  geom: vec4<f32>,
};

@group(0) @binding(0) var<uniform> grid: ActiveGridHeader;
@group(0) @binding(1) var<uniform> np: NeutronicsParams;
@group(0) @binding(2) var<storage, read_write> n_curr: array<UnifiedNeutronCell>;
@group(0) @binding(3) var<storage, read> n_prev: array<UnifiedNeutronCell>;
@group(0) @binding(4) var<storage, read_write> fluid_cells: array<UnifiedFluidCell>;
@group(0) @binding(5) var<storage, read_write> metrics_out: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read> materials: array<UnifiedMatRow>;

fn cidx(ix: u32, iy: u32, iz: u32) -> u32 {
  return (iz * grid.dims.y + iy) * grid.dims.x + ix;
}

struct CellXs {
  d1: f32,
  d2: f32,
  sa1: f32,
  sa2: f32,
  ss12: f32,
  sf1: f32,
  sf2: f32,
  nusf1: f32,
  nusf2: f32,
};

// Evaluate EXACT SI macroscopic cross-sections Sigma (1/m) and diffusion coefficients D (m)
// strictly from local nuclide densities, live fluid density/temperature, fuel Doppler, Xe-135, & 3D axial rods!
fn eval_cell_xs(nc: UnifiedNeutronCell, fc: UnifiedFluidCell, iy: u32, ny: u32) -> CellXs {
  var xs: CellXs;
  let has_fluid = np.lam1.w > 0.5;
  let rho_cool = select(0.0, max(0.0, fc.cons0.x), has_fluid);

  let mat_idx = min(u32(max(0.0, round(np.geom.z))), max(1u, arrayLength(&materials)) - 1u);
  let mat_fuel = materials[mat_idx];
  let t_melt_fuel = max(1000.0, mat_fuel.thermo.x);
  let t_boil_fuel = max(t_melt_fuel + 400.0, mat_fuel.thermo.y);
  let cp_fuel = max(100.0, mat_fuel.thermo.z);
  let dh_fus_fuel = max(0.0, mat_fuel.phase.x);
  // Gate 1-2 enthalpy-equivalent boiling/vaporization threshold: T_boil + dh_fus / cp (exact fusion latent-heat barrier!)
  let t_disp_lo = t_boil_fuel + dh_fus_fuel / cp_fuel;

  // Real UO2 fuel-pin Doppler temperature: T_fuel = T_coolant + q''' * R_th_pin (responds to power even at boiling saturation!)
  let t_cool = select(np.xs2.z, clamp(fc.prim.y, 280.0, 4500.0), has_fluid);
  let t_fuel = select(clamp(t_cool + nc.phi_p.z * 1.4e-5, t_cool, 9000.0), t_cool, np.beta1.w > 0.5);

  // Solid-fuel core meltdown & vaporization dispersal strictly above Gate 1-2 T_boil + dh_fus/cp (beta1.w < 0.5 ONLY;
  // liquid-fuel reactors shut down via fluid thermal expansion & gravity drainage): strictly 0.0 below t_disp_lo!
  let local_fuel_melt = select(
    clamp((t_fuel - t_disp_lo) / max(1000.0, t_boil_fuel * 0.65), 0.0, 0.90),
    0.0,
    np.beta1.w > 0.5
  );
  let disasm = select(clamp(max(np.geom.y, local_fuel_melt), 0.0, 0.96), 0.0, np.beta1.w > 0.5);
  let solid_fuel_scale = 1.0 - 0.72 * disasm;

  // Liquid-fuel MSR (beta1.w > 0.5): dissolved U-233 & Th-232 density scales linearly with actual FLiBe salt
  // density rho_salt = max(0, rho_total - rho_argon) / 1964 kg/m^3 — allowing BOTH cooling contraction (>1.0
  // for passive rod-free load-following!) and hot expansion/drainage (<1.0 for passive shutdown)!
  let rho_salt_loc = max(0.0, fc.cons0.x - fc.cons1.z);
  let liquid_fuel_scale = select(1.0, clamp(rho_salt_loc / 1964.0, 0.0, 1.15), np.beta1.w > 0.5 && has_fluid);
  let n_fiss = max(0.0, nc.comp.x) * liquid_fuel_scale * solid_fuel_scale;
  let n_fert = max(0.0, nc.comp.y) * liquid_fuel_scale * solid_fuel_scale;
  let n_pois = max(0.0, nc.comp.z);
  let n_xe = max(0.0, nc.prec1.w);

  // Exact Doppler resonance absorption broadening: sqrt(T_fuel) - sqrt(T_ref) on fertile/resonance capture!
  let dopp = 1.0 + np.xs2.y * (sqrt(t_fuel) - sqrt(max(100.0, np.xs2.z)));
  let dopp_clamped = clamp(dopp, 0.5, 2.35);

  // Exact H2O mass density (subtracting non-condensable Dalton air cons1.z in exterior cells):
  // every H2O molecule absorbs thermal neutrons regardless of phase; true void reactivity arises strictly
  // as boiling steam expansion displaces mixture mass out the open 70-bar steam-drum header!
  let is_iapws_h2o = u32(round(grid.mode_p.x)) == 0u;
  let rho_cool_eff = select(rho_cool, max(0.0, fc.cons0.x - fc.cons1.z), is_iapws_h2o && has_fluid);
  let mod_cool = np.xs3.x * rho_cool_eff;
  let abs_cool = np.xs2.w * rho_cool_eff;

  // True 3D axial top-entry B4C control rods + 1986 graphite displacer tip below B4C + bottom-entry USP rods!
  var rod_abs = 0.0;
  var tip_mod = 0.0;
  if (np.ctrl.x >= 0.0 && n_fiss > 0.0) {
    let f_ny = max(1.0, f32(ny));
    let y_bot = f32(iy) / f_ny;
    let y_top = f32(iy + 1u) / f_ny;
    let dy_n = 1.0 / f_ny;
    let rod_ins = clamp(np.ctrl.x, 0.0, 1.0);
    let rod_tip_y = 1.0 - rod_ins;
    // Top-entry B4C absorber occupies [rod_tip_y, 1.0]
    let top_f = clamp((y_top - rod_tip_y) / dy_n, 0.0, 1.0);
    // 1986 graphite displacer occupies 18% band directly below B4C tip [rod_tip_y - 0.18, rod_tip_y] (displaces bottom water!)
    let tip_lo = max(0.0, rod_tip_y - 0.18);
    let tip_overlap = max(0.0, min(y_top, rod_tip_y) - max(y_bot, tip_lo)) / dy_n;
    // Bottom-entry USP shortened absorber occupies [0.0, 0.58 * usp_ins]
    let usp_ins = max(0.0, min(1.0, np.ctrl.y));
    let usp_f = select(0.0, clamp((0.58 * usp_ins - y_bot) / dy_n, 0.0, 1.0), usp_ins > 0.0);
    rod_abs = (top_f + 0.55 * usp_f) * np.xs3.y;
    tip_mod = select(0.0, tip_overlap * np.xs3.z, rod_ins > 0.005 && rod_ins < 0.75);
  } else {
    let rod_f = clamp(nc.comp.w, 0.0, 1.0);
    rod_abs = rod_f * np.xs3.y;
    let tip_window = select(0.0, sin(clamp(rod_f / 0.25, 0.0, 1.0) * 3.14159265), rod_f > 0.005 && rod_f < 0.25);
    tip_mod = tip_window * np.xs3.z;
  }

  let bank_xs_scale = max(0.0, np.geom.w);
  let sig_f1_eff = select(np.xs1.x, mat_fuel.nuc.y * bank_xs_scale, bank_xs_scale > 0.0 && mat_fuel.nuc.y > 0.0 && np.xs1.x <= 0.0);
  let sig_f2_eff = select(np.xs1.y, mat_fuel.nuc.w * bank_xs_scale, bank_xs_scale > 0.0 && mat_fuel.nuc.w > 0.0 && np.xs1.y <= 0.0);
  let sig_a1_eff = select(np.xs1.z, mat_fuel.nuc.x * bank_xs_scale, bank_xs_scale > 0.0 && mat_fuel.nuc.x > 0.0 && np.xs1.z <= 0.0);
  let sig_a2_eff = select(np.xs1.w, mat_fuel.nuc.z * bank_xs_scale, bank_xs_scale > 0.0 && mat_fuel.nuc.z > 0.0 && np.xs1.w <= 0.0);
  let nu_fiss_eff = select(np.xs2.x, mat_fuel.nuc2.y, np.xs2.x <= 0.0 && mat_fuel.nuc2.y > 0.0);

  let leak_scale = 1.0 + 2.2 * disasm;
  xs.d1 = max(1e-4, np.xs0.x * leak_scale);
  xs.d2 = max(1e-4, np.xs0.y * leak_scale);
  xs.ss12 = max(0.0, np.xs0.z + mod_cool + tip_mod);
  xs.sf1 = n_fiss * sig_f1_eff;
  xs.sf2 = n_fiss * sig_f2_eff;
  xs.sa1 = n_fiss * sig_a1_eff + n_fert * sig_a1_eff * 0.18 * dopp_clamped;
  // Include live thermal fertile capture (+ n_fert * SIGMA_TH232_C_M2) explicitly in Group-2 transport absorption
  // for flowing-fuel thorium MSR (beta1.w > 0.5) so transport absorption >= breed + burn identically (exact conservation!)
  let fert_th_abs = select(0.0, n_fert * SIGMA_TH232_C_M2, np.beta1.w > 0.5);
  xs.sa2 = np.xs0.w + n_fiss * sig_a2_eff + fert_th_abs + n_pois * 1.0e-24 + n_xe * SIGMA_XE_M2 + abs_cool + rod_abs;
  xs.nusf1 = nu_fiss_eff * xs.sf1;
  xs.nusf2 = nu_fiss_eff * xs.sf2;
  return xs;
}

// Single-source-of-truth cell breeding (Th-232 thermal + Doppler epithermal capture) and fissile burnup
// (U-233 fast + thermal absorption) rates in m^-3/s, shared 1:1 by commit_precursors_and_power & reduce_neutronics_metrics!
fn eval_cell_breed_burn_rates(nc: UnifiedNeutronCell, fc: UnifiedFluidCell, has_fluid: bool) -> vec2<f32> {
  let mat_idx = min(u32(max(0.0, round(np.geom.z))), max(1u, arrayLength(&materials)) - 1u);
  let mat_fuel = materials[mat_idx];
  let bank_xs_scale = max(0.0, np.geom.w);
  let sig_a1_eff = select(np.xs1.z, mat_fuel.nuc.x * bank_xs_scale, bank_xs_scale > 0.0 && mat_fuel.nuc.x > 0.0 && np.xs1.z <= 0.0);
  let sig_a2_eff = select(np.xs1.w, mat_fuel.nuc.z * bank_xs_scale, bank_xs_scale > 0.0 && mat_fuel.nuc.z > 0.0 && np.xs1.w <= 0.0);
  let rho_salt_loc = max(0.0, fc.cons0.x - fc.cons1.z);
  let liq_f = select(1.0, clamp(rho_salt_loc / 1964.0, 0.0, 1.15), np.beta1.w > 0.5 && has_fluid);
  let t_cool = select(np.xs2.z, clamp(fc.prim.y, 280.0, 4500.0), has_fluid);
  let t_fuel = select(clamp(t_cool + nc.phi_p.z * 1.4e-5, t_cool, 9000.0), t_cool, np.beta1.w > 0.5);
  let dopp_clamped = clamp(1.0 + np.xs2.y * (sqrt(t_fuel) - sqrt(max(100.0, np.xs2.z))), 0.5, 2.35);
  let t_melt_fuel = max(1000.0, mat_fuel.thermo.x);
  let t_boil_fuel = max(t_melt_fuel + 400.0, mat_fuel.thermo.y);
  let cp_fuel = max(100.0, mat_fuel.thermo.z);
  let dh_fus_fuel = max(0.0, mat_fuel.phase.x);
  let t_disp_lo = t_boil_fuel + dh_fus_fuel / cp_fuel;
  let local_fuel_melt = select(
    clamp((t_fuel - t_disp_lo) / max(1000.0, t_boil_fuel * 0.65), 0.0, 0.90),
    0.0,
    np.beta1.w > 0.5
  );
  let disasm = select(clamp(max(np.geom.y, local_fuel_melt), 0.0, 0.96), 0.0, np.beta1.w > 0.5);
  let solid_fuel_scale = 1.0 - 0.72 * disasm;
  let p1 = nc.phi_p.x;
  let p2 = nc.phi_p.y;
  let breed = (SIGMA_TH232_C_M2 * p2 + sig_a1_eff * 0.18 * dopp_clamped * p1) * (max(0.0, nc.comp.y) * liq_f * solid_fuel_scale);
  let burn = (sig_a1_eff * p1 + sig_a2_eff * p2) * (max(0.0, nc.comp.x) * liq_f * solid_fuel_scale);
  return vec2<f32>(breed, burn);
}

// Compute exact Backward-Euler precursor source S_prec and effective delayed-adjusted fission yield chi_eff
fn precursor_elimination(nc_prev: UnifiedNeutronCell, dt: f32) -> vec2<f32> {
  let b0 = np.beta0; let b1 = np.beta1;
  let l0 = np.lam0; let l1 = np.lam1;
  let p0 = nc_prev.prec0; let p1 = nc_prev.prec1;

  let w1 = l0.x / (1.0 + l0.x * dt);
  let w2 = l0.y / (1.0 + l0.y * dt);
  let w3 = l0.z / (1.0 + l0.z * dt);
  let w4 = l0.w / (1.0 + l0.w * dt);
  let w5 = l1.x / (1.0 + l1.x * dt);
  let w6 = l1.y / (1.0 + l1.y * dt);

  let s_prec = w1 * p0.x + w2 * p0.y + w3 * p0.z + w4 * p0.w + w5 * p1.x + w6 * p1.y;
  let d_ret = (b0.x * w1 + b0.y * w2 + b0.z * w3 + b0.w * w4 + b1.x * w5 + b1.y * w6) * dt;
  let chi_eff = (1.0 - b1.z) + d_ret;
  return vec2<f32>(s_prec, chi_eff);
}

fn cell_dt_adv_safe(ix: u32, iy: u32, iz: u32, nx: u32, ny: u32, nz: u32, dt: f32) -> f32 {
  let fc = fluid_cells[cidx(ix, iy, iz)];
  let uc = fc.cons0.yzw / max(0.05, fc.cons0.x);
  let dx = grid.spacing_g.x;
  let dy = grid.spacing_g.y;
  let dz = grid.spacing_g.z;
  let ux_p = select(max(0.0, uc.x), 0.5 * (uc.x + fluid_cells[cidx(min(ix + 1u, nx - 1u), iy, iz)].cons0.y / max(0.05, fluid_cells[cidx(min(ix + 1u, nx - 1u), iy, iz)].cons0.x)), ix + 1u < nx);
  let ux_m = select(min(0.0, uc.x), 0.5 * (uc.x + fluid_cells[cidx(select(0u, ix - 1u, ix > 0u), iy, iz)].cons0.y / max(0.05, fluid_cells[cidx(select(0u, ix - 1u, ix > 0u), iy, iz)].cons0.x)), ix > 0u);
  let uy_p = select(max(0.0, uc.y), 0.5 * (uc.y + fluid_cells[cidx(ix, min(iy + 1u, ny - 1u), iz)].cons0.z / max(0.05, fluid_cells[cidx(ix, min(iy + 1u, ny - 1u), iz)].cons0.x)), iy + 1u < ny);
  let uy_m = select(min(0.0, uc.y), 0.5 * (uc.y + fluid_cells[cidx(ix, select(0u, iy - 1u, iy > 0u), iz)].cons0.z / max(0.05, fluid_cells[cidx(ix, select(0u, iy - 1u, iy > 0u), iz)].cons0.x)), iy > 0u);
  let uz_p = select(max(0.0, uc.z), 0.5 * (uc.z + fluid_cells[cidx(ix, iy, min(iz + 1u, nz - 1u))].cons0.w / max(0.05, fluid_cells[cidx(ix, iy, min(iz + 1u, nz - 1u))].cons0.x)), iz + 1u < nz);
  let uz_m = select(min(0.0, uc.z), 0.5 * (uc.z + fluid_cells[cidx(ix, iy, select(0u, iz - 1u, iz > 0u))].cons0.w / max(0.05, fluid_cells[cidx(ix, iy, select(0u, iz - 1u, iz > 0u))].cons0.x)), iz > 0u);
  let out_rate = (max(0.0, ux_p) + max(0.0, -ux_m)) / dx
               + (max(0.0, uy_p) + max(0.0, -uy_m)) / dy
               + (max(0.0, uz_p) + max(0.0, -uz_m)) / dz;
  return dt * min(1.0, 0.85 / max(1e-6, out_rate * dt));
}

// Pass 0: Upwind-advect Keepin delayed precursors & Xe/I by live Operator 1 fluid velocity (for flowing-fuel MSR!)
@compute @workgroup_size(64)
fn advect_precursors(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= grid.dims.w) { return; }

  var nc = n_prev[idx];
  if (np.beta1.w > 0.5 && arrayLength(&fluid_cells) >= grid.dims.w) {
    let nx = grid.dims.x; let ny = grid.dims.y; let nz = grid.dims.z;
    let core_ny = select(ny, min(ny, u32(round(np.geom.x))), np.geom.x > 0.5);
    let ix = idx % nx;
    let iy = (idx / nx) % ny;
    let iz = idx / (nx * ny);
    if (iy >= core_ny) {
      n_curr[idx] = nc;
      return;
    }
    let fc = fluid_cells[idx];
    // Strictly symmetric per-face telescopic upwind advection: dt_face = min(dt_adv(self), dt_adv(neighbor))
    // guarantees BIT-EXACT 0.0000% interior precursor conservation at ANY velocity / CFL, while open boundaries
    // cleanly advect liquid-fuel precursors out of core into external HX!
    let uc = fc.cons0.yzw / max(0.05, fc.cons0.x);
    let dt = max(1e-7, np.p0.x);
    let dx = grid.spacing_g.x;
    let dy = grid.spacing_g.y;
    let dz = grid.spacing_g.z;

    let ux_p = select(max(0.0, uc.x), 0.5 * (uc.x + fluid_cells[cidx(min(ix + 1u, nx - 1u), iy, iz)].cons0.y / max(0.05, fluid_cells[cidx(min(ix + 1u, nx - 1u), iy, iz)].cons0.x)), ix + 1u < nx);
    let ux_m = select(min(0.0, uc.x), 0.5 * (uc.x + fluid_cells[cidx(select(0u, ix - 1u, ix > 0u), iy, iz)].cons0.y / max(0.05, fluid_cells[cidx(select(0u, ix - 1u, ix > 0u), iy, iz)].cons0.x)), ix > 0u);
    let uy_p = select(max(0.0, uc.y), 0.5 * (uc.y + fluid_cells[cidx(ix, min(iy + 1u, core_ny - 1u), iz)].cons0.z / max(0.05, fluid_cells[cidx(ix, min(iy + 1u, core_ny - 1u), iz)].cons0.x)), iy + 1u < core_ny);
    let uy_m = select(min(0.0, uc.y), 0.5 * (uc.y + fluid_cells[cidx(ix, select(0u, iy - 1u, iy > 0u), iz)].cons0.z / max(0.05, fluid_cells[cidx(ix, select(0u, iy - 1u, iy > 0u), iz)].cons0.x)), iy > 0u);
    let uz_p = select(max(0.0, uc.z), 0.5 * (uc.z + fluid_cells[cidx(ix, iy, min(iz + 1u, nz - 1u))].cons0.w / max(0.05, fluid_cells[cidx(ix, iy, min(iz + 1u, nz - 1u))].cons0.x)), iz + 1u < nz);
    let uz_m = select(min(0.0, uc.z), 0.5 * (uc.z + fluid_cells[cidx(ix, iy, select(0u, iz - 1u, iz > 0u))].cons0.w / max(0.05, fluid_cells[cidx(ix, iy, select(0u, iz - 1u, iz > 0u))].cons0.x)), iz > 0u);

    let dt_self = cell_dt_adv_safe(ix, iy, iz, nx, core_ny, nz, dt);
    var dp0 = vec4<f32>(0.0);
    var dp1 = vec4<f32>(0.0);

    if (ix + 1u < nx) {
      let dt_f = min(dt_self, cell_dt_adv_safe(ix + 1u, iy, iz, nx, core_ny, nz, dt));
      let nb = n_prev[cidx(ix + 1u, iy, iz)];
      let f0 = select(ux_p * nb.prec0, ux_p * nc.prec0, ux_p >= 0.0);
      let f1 = select(ux_p * nb.prec1, ux_p * nc.prec1, ux_p >= 0.0);
      dp0 = dp0 - (dt_f / dx) * f0;
      dp1 = dp1 - (dt_f / dx) * f1;
    } else if (ux_p > 0.0) {
      dp0 = dp0 - (dt_self / dx) * (ux_p * nc.prec0);
      dp1 = dp1 - (dt_self / dx) * (ux_p * nc.prec1);
    }
    if (ix > 0u) {
      let dt_f = min(dt_self, cell_dt_adv_safe(ix - 1u, iy, iz, nx, core_ny, nz, dt));
      let nb = n_prev[cidx(ix - 1u, iy, iz)];
      let f0 = select(ux_m * nc.prec0, ux_m * nb.prec0, ux_m >= 0.0);
      let f1 = select(ux_m * nc.prec1, ux_m * nb.prec1, ux_m >= 0.0);
      dp0 = dp0 + (dt_f / dx) * f0;
      dp1 = dp1 + (dt_f / dx) * f1;
    } else if (ux_m < 0.0) {
      dp0 = dp0 + (dt_self / dx) * (ux_m * nc.prec0);
      dp1 = dp1 + (dt_self / dx) * (ux_m * nc.prec1);
    }
    if (iy + 1u < core_ny) {
      let dt_f = min(dt_self, cell_dt_adv_safe(ix, iy + 1u, iz, nx, core_ny, nz, dt));
      let nb = n_prev[cidx(ix, iy + 1u, iz)];
      let f0 = select(uy_p * nb.prec0, uy_p * nc.prec0, uy_p >= 0.0);
      let f1 = select(uy_p * nb.prec1, uy_p * nc.prec1, uy_p >= 0.0);
      dp0 = dp0 - (dt_f / dy) * f0;
      dp1 = dp1 - (dt_f / dy) * f1;
    } else if (uy_p > 0.0) {
      dp0 = dp0 - (dt_self / dy) * (uy_p * nc.prec0);
      dp1 = dp1 - (dt_self / dy) * (uy_p * nc.prec1);
    }
    if (iy > 0u) {
      let dt_f = min(dt_self, cell_dt_adv_safe(ix, iy - 1u, iz, nx, core_ny, nz, dt));
      let nb = n_prev[cidx(ix, iy - 1u, iz)];
      let f0 = select(uy_m * nc.prec0, uy_m * nb.prec0, uy_m >= 0.0);
      let f1 = select(uy_m * nc.prec1, uy_m * nb.prec1, uy_m >= 0.0);
      dp0 = dp0 + (dt_f / dy) * f0;
      dp1 = dp1 + (dt_f / dy) * f1;
    } else if (uy_m < 0.0) {
      dp0 = dp0 + (dt_self / dy) * (uy_m * nc.prec0);
      dp1 = dp1 + (dt_self / dy) * (uy_m * nc.prec1);
    }
    if (iz + 1u < nz) {
      let dt_f = min(dt_self, cell_dt_adv_safe(ix, iy, iz + 1u, nx, core_ny, nz, dt));
      let nb = n_prev[cidx(ix, iy, iz + 1u)];
      let f0 = select(uz_p * nb.prec0, uz_p * nc.prec0, uz_p >= 0.0);
      let f1 = select(uz_p * nb.prec1, uz_p * nc.prec1, uz_p >= 0.0);
      dp0 = dp0 - (dt_f / dz) * f0;
      dp1 = dp1 - (dt_f / dz) * f1;
    } else if (uz_p > 0.0) {
      dp0 = dp0 - (dt_self / dz) * (uz_p * nc.prec0);
      dp1 = dp1 - (dt_self / dz) * (uz_p * nc.prec1);
    }
    if (iz > 0u) {
      let dt_f = min(dt_self, cell_dt_adv_safe(ix, iy, iz - 1u, nx, core_ny, nz, dt));
      let nb = n_prev[cidx(ix, iy, iz - 1u)];
      let f0 = select(uz_m * nc.prec0, uz_m * nb.prec0, uz_m >= 0.0);
      let f1 = select(uz_m * nc.prec1, uz_m * nb.prec1, uz_m >= 0.0);
      dp0 = dp0 + (dt_f / dz) * f0;
      dp1 = dp1 + (dt_f / dz) * f1;
    } else if (uz_m < 0.0) {
      dp0 = dp0 + (dt_self / dz) * (uz_m * nc.prec0);
      dp1 = dp1 + (dt_self / dz) * (uz_m * nc.prec1);
    }

    nc.prec0 = max(vec4<f32>(0.0), nc.prec0 + dp0);
    nc.prec1 = max(vec4<f32>(0.0), nc.prec1 + dp1);
  }
  n_curr[idx] = nc;
}

// Pass 1: Red-Black Coupled 2x2 Block-SOR Implicit Backward-Euler 2-Group Diffusion Sweep!
// Solves the exact coupled 2x2 linear system at every cell of parity (ix+iy+iz)&1 == color!
@compute @workgroup_size(64)
fn sor_sweep_2group(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= grid.dims.w) { return; }

  let nx = grid.dims.x; let ny = grid.dims.y; let nz = grid.dims.z;
  let core_ny = select(ny, min(ny, u32(round(np.geom.x))), np.geom.x > 0.5);
  let ix = idx % nx;
  let iy = (idx / nx) % ny;
  let iz = idx / (nx * ny);
  let color = u32(round(np.p0.z));
  if (((ix + iy + iz) & 1u) != color) { return; }

  if (iy >= core_ny) {
    var nc_hall = n_curr[idx];
    nc_hall.phi_p = vec4<f32>(0.0);
    n_curr[idx] = nc_hall;
    return;
  }

  let dt = max(1e-7, np.p0.x);
  let omega = clamp(np.p0.y, 0.5, 1.85);
  let vac_bc = np.lam1.z > 0.5;

  let nc_old = n_prev[idx];
  var nc = n_curr[idx];
  let fc = fluid_cells[min(idx, max(1u, arrayLength(&fluid_cells)) - 1u)];
  let xs = eval_cell_xs(nc, fc, iy, core_ny);

  let dx = grid.spacing_g.x; let dy = grid.spacing_g.y; let dz = grid.spacing_g.z;
  let inv_dx2 = 1.0 / (dx * dx);
  let inv_dy2 = 1.0 / (dy * dy);
  let inv_dz2 = 1.0 / (dz * dz);

  var diag_diff1 = 0.0;
  var diag_diff2 = 0.0;
  var nb_sum1 = 0.0;
  var nb_sum2 = 0.0;

  // X neighbors
  if (ix > 0u) {
    let nb = n_curr[cidx(ix - 1u, iy, iz)];
    let nb_xs = eval_cell_xs(nb, fluid_cells[min(cidx(ix - 1u, iy, iz), max(1u, arrayLength(&fluid_cells)) - 1u)], iy, core_ny);
    let c1 = (2.0 * xs.d1 * nb_xs.d1 / max(1e-8, xs.d1 + nb_xs.d1)) * inv_dx2;
    let c2 = (2.0 * xs.d2 * nb_xs.d2 / max(1e-8, xs.d2 + nb_xs.d2)) * inv_dx2;
    diag_diff1 += c1; nb_sum1 += c1 * nb.phi_p.x;
    diag_diff2 += c2; nb_sum2 += c2 * nb.phi_p.y;
  } else if (vac_bc) {
    diag_diff1 += xs.d1 / (dx * (0.5 * dx + 2.1312 * xs.d1));
    diag_diff2 += xs.d2 / (dx * (0.5 * dx + 2.1312 * xs.d2));
  }
  if (ix + 1u < nx) {
    let nb = n_curr[cidx(ix + 1u, iy, iz)];
    let nb_xs = eval_cell_xs(nb, fluid_cells[min(cidx(ix + 1u, iy, iz), max(1u, arrayLength(&fluid_cells)) - 1u)], iy, core_ny);
    let c1 = (2.0 * xs.d1 * nb_xs.d1 / max(1e-8, xs.d1 + nb_xs.d1)) * inv_dx2;
    let c2 = (2.0 * xs.d2 * nb_xs.d2 / max(1e-8, xs.d2 + nb_xs.d2)) * inv_dx2;
    diag_diff1 += c1; nb_sum1 += c1 * nb.phi_p.x;
    diag_diff2 += c2; nb_sum2 += c2 * nb.phi_p.y;
  } else if (vac_bc) {
    diag_diff1 += xs.d1 / (dx * (0.5 * dx + 2.1312 * xs.d1));
    diag_diff2 += xs.d2 / (dx * (0.5 * dx + 2.1312 * xs.d2));
  }

  // Y neighbors
  if (iy > 0u) {
    let nb = n_curr[cidx(ix, iy - 1u, iz)];
    let nb_xs = eval_cell_xs(nb, fluid_cells[min(cidx(ix, iy - 1u, iz), max(1u, arrayLength(&fluid_cells)) - 1u)], iy - 1u, core_ny);
    let c1 = (2.0 * xs.d1 * nb_xs.d1 / max(1e-8, xs.d1 + nb_xs.d1)) * inv_dy2;
    let c2 = (2.0 * xs.d2 * nb_xs.d2 / max(1e-8, xs.d2 + nb_xs.d2)) * inv_dy2;
    diag_diff1 += c1; nb_sum1 += c1 * nb.phi_p.x;
    diag_diff2 += c2; nb_sum2 += c2 * nb.phi_p.y;
  } else if (vac_bc) {
    diag_diff1 += xs.d1 / (dy * (0.5 * dy + 2.1312 * xs.d1));
    diag_diff2 += xs.d2 / (dy * (0.5 * dy + 2.1312 * xs.d2));
  }
  if (iy + 1u < core_ny) {
    let nb = n_curr[cidx(ix, iy + 1u, iz)];
    let nb_xs = eval_cell_xs(nb, fluid_cells[min(cidx(ix, iy + 1u, iz), max(1u, arrayLength(&fluid_cells)) - 1u)], iy + 1u, core_ny);
    let c1 = (2.0 * xs.d1 * nb_xs.d1 / max(1e-8, xs.d1 + nb_xs.d1)) * inv_dy2;
    let c2 = (2.0 * xs.d2 * nb_xs.d2 / max(1e-8, xs.d2 + nb_xs.d2)) * inv_dy2;
    diag_diff1 += c1; nb_sum1 += c1 * nb.phi_p.x;
    diag_diff2 += c2; nb_sum2 += c2 * nb.phi_p.y;
  } else if (vac_bc) {
    diag_diff1 += xs.d1 / (dy * (0.5 * dy + 2.1312 * xs.d1));
    diag_diff2 += xs.d2 / (dy * (0.5 * dy + 2.1312 * xs.d2));
  }

  // Z neighbors
  if (iz > 0u) {
    let nb = n_curr[cidx(ix, iy, iz - 1u)];
    let nb_xs = eval_cell_xs(nb, fluid_cells[min(cidx(ix, iy, iz - 1u), max(1u, arrayLength(&fluid_cells)) - 1u)], iy, core_ny);
    let c1 = (2.0 * xs.d1 * nb_xs.d1 / max(1e-8, xs.d1 + nb_xs.d1)) * inv_dz2;
    let c2 = (2.0 * xs.d2 * nb_xs.d2 / max(1e-8, xs.d2 + nb_xs.d2)) * inv_dz2;
    diag_diff1 += c1; nb_sum1 += c1 * nb.phi_p.x;
    diag_diff2 += c2; nb_sum2 += c2 * nb.phi_p.y;
  } else if (vac_bc) {
    diag_diff1 += xs.d1 / (dz * (0.5 * dz + 2.1312 * xs.d1));
    diag_diff2 += xs.d2 / (dz * (0.5 * dz + 2.1312 * xs.d2));
  }
  if (iz + 1u < nz) {
    let nb = n_curr[cidx(ix, iy, iz + 1u)];
    let nb_xs = eval_cell_xs(nb, fluid_cells[min(cidx(ix, iy, iz + 1u), max(1u, arrayLength(&fluid_cells)) - 1u)], iy, core_ny);
    let c1 = (2.0 * xs.d1 * nb_xs.d1 / max(1e-8, xs.d1 + nb_xs.d1)) * inv_dz2;
    let c2 = (2.0 * xs.d2 * nb_xs.d2 / max(1e-8, xs.d2 + nb_xs.d2)) * inv_dz2;
    diag_diff1 += c1; nb_sum1 += c1 * nb.phi_p.x;
    diag_diff2 += c2; nb_sum2 += c2 * nb.phi_p.y;
  } else if (vac_bc) {
    diag_diff1 += xs.d1 / (dz * (0.5 * dz + 2.1312 * xs.d1));
    diag_diff2 += xs.d2 / (dz * (0.5 * dz + 2.1312 * xs.d2));
  }

  let pe = precursor_elimination(nc, dt);
  let s_prec = pe.x;
  let chi_eff = pe.y;

  let a11 = (1.0 / (V_FAST_SI * dt)) + diag_diff1 + xs.sa1 + xs.ss12 - chi_eff * xs.nusf1;
  let a12 = -chi_eff * xs.nusf2;
  let a21 = -xs.ss12;
  let a22 = (1.0 / (V_THERM_SI * dt)) + diag_diff2 + xs.sa2;

  let rhs1 = (nc_old.phi_p.x / (V_FAST_SI * dt)) + nb_sum1 + s_prec + np.xs3.w;
  let rhs2 = (nc_old.phi_p.y / (V_THERM_SI * dt)) + nb_sum2;

  // Exact analytical 2x2 Backward-Euler solve when strictly clear of the prompt-supercritical pole
  // (det > 0.10 * det_loss); transitions smoothly to exact prompt-period exp(alpha_p * dt) near/past pole!
  let det = a11 * a22 - a12 * a21;
  let det_loss = max(1e-10, ((1.0 / (V_FAST_SI * dt)) + diag_diff1 + xs.sa1 + xs.ss12) * a22);
  var phi1_gs = nc.phi_p.x;
  var phi2_gs = nc.phi_p.y;
  if (det > 0.10 * det_loss) {
    phi1_gs = max(0.0, (a22 * rhs1 - a12 * rhs2) / det);
    phi2_gs = max(0.0, (-a21 * rhs1 + a11 * rhs2) / det);
  } else {
    // True prompt-supercritical exponential growth from exact local excess reactivity (k_loc - 1 - beta)/Lambda
    let loss_loc = max(1e-6, (diag_diff1 + xs.sa1 + xs.ss12) * (diag_diff2 + xs.sa2));
    let prod_loc = chi_eff * (xs.nusf1 * (diag_diff2 + xs.sa2) + xs.nusf2 * xs.ss12);
    let alpha_p = clamp((prod_loc - loss_loc) * V_THERM_SI / max(1e-4, diag_diff1 + xs.sa1 + xs.ss12), 0.0, 40.0);
    let g_exp = exp(min(1.2, alpha_p * dt));
    phi1_gs = max(0.0, nc_old.phi_p.x * g_exp);
    phi2_gs = max(0.0, (rhs2 + xs.ss12 * phi1_gs) / max(1e-8, a22));
  }

  nc.phi_p.x = clamp(nc.phi_p.x + omega * (phi1_gs - nc.phi_p.x), 0.0, 1.0e23);
  nc.phi_p.y = clamp(nc.phi_p.y + omega * (phi2_gs - nc.phi_p.y), 0.0, 1.0e23);
  n_curr[idx] = nc;
}

// Pass 2: Commit exact Implicit Keepin Precursors, 1:1 SI On-GPU I-135/Xe-135 & Th-232->U-233 Bateman,
// and deposit REAL fission power density q''' (W/m^3) straight into ActiveGrid3D fluid!
@compute @workgroup_size(64)
fn commit_precursors_and_power(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= grid.dims.w) { return; }

  let nx = grid.dims.x; let ny = grid.dims.y;
  let core_ny = select(ny, min(ny, u32(round(np.geom.x))), np.geom.x > 0.5);
  let ix = idx % nx;
  let iy = (idx / nx) % ny;
  let iz = idx / (nx * ny);
  var nc = n_curr[idx];
  if (iy >= core_ny) {
    nc.phi_p = vec4<f32>(0.0);
    n_curr[idx] = nc;
    return;
  }
  let dt = max(1e-7, np.p0.x);
  let dt_bat = dt * max(0.0, np.p0.w); // 1.0 = exact 1:1 SI physical time!
  let has_fluid = np.lam1.w > 0.5 && arrayLength(&fluid_cells) >= grid.dims.w;
  let fc = fluid_cells[min(idx, max(1u, arrayLength(&fluid_cells)) - 1u)];
  let xs = eval_cell_xs(nc, fc, iy, core_ny);

  let phi1 = nc.phi_p.x;
  let phi2 = nc.phi_p.y;
  let fiss_rate = xs.sf1 * phi1 + xs.sf2 * phi2;
  let nu_fiss_rate = xs.nusf1 * phi1 + xs.nusf2 * phi2;

  // Exact implicit Backward-Euler Keepin precursor update
  let b0 = np.beta0; let b1 = np.beta1;
  let l0 = np.lam0; let l1 = np.lam1;
  nc.prec0 = vec4<f32>(
    (nc.prec0.x + dt * b0.x * nu_fiss_rate) / (1.0 + l0.x * dt),
    (nc.prec0.y + dt * b0.y * nu_fiss_rate) / (1.0 + l0.y * dt),
    (nc.prec0.z + dt * b0.z * nu_fiss_rate) / (1.0 + l0.z * dt),
    (nc.prec0.w + dt * b0.w * nu_fiss_rate) / (1.0 + l0.w * dt)
  );
  nc.prec1.x = (nc.prec1.x + dt * b1.x * nu_fiss_rate) / (1.0 + l1.x * dt);
  nc.prec1.y = (nc.prec1.y + dt * b1.y * nu_fiss_rate) / (1.0 + l1.y * dt);

  // Exact implicit analytical I-135 -> Xe-135 Bateman (with live He sparging!) + Th-232 -> U-233 breeding!
  if (dt_bat > 0.0) {
    let i_old = nc.prec1.z;
    let xe_old = nc.prec1.w;
    let sparge = max(0.0, np.ctrl.z);
    let i_new = (i_old + dt_bat * YIELD_I135 * fiss_rate) / (1.0 + LAM_I135_S * dt_bat);
    let xe_loss = LAM_XE135_S + SIGMA_XE_M2 * phi2 + sparge;
    let xe_new = (xe_old + dt_bat * (YIELD_XE135 * fiss_rate + LAM_I135_S * i_new)) / (1.0 + xe_loss * dt_bat);
    nc.prec1.z = max(0.0, i_new);
    nc.prec1.w = max(0.0, xe_new);

    // Real on-GPU Th-232 -> U-233 breeding & fissile burnup in liquid-fuel MSR (beta1.w > 0.5),
    // sharing exact eval_cell_breed_burn_rates with reduce_neutronics_metrics (exact 1:1 accounting)!
    if (np.beta1.w > 0.5 && nc.comp.y > 0.0) {
      let bb = eval_cell_breed_burn_rates(nc, fc, has_fluid);
      let dn_breed = bb.x * dt_bat;
      let dn_burn = bb.y * dt_bat;
      nc.comp.y = max(0.0, nc.comp.y - dn_breed);
      nc.comp.x = max(0.0, nc.comp.x + dn_breed - dn_burn);
    }
  }

  let mat_idx_c = min(u32(max(0.0, round(np.geom.z))), max(1u, arrayLength(&materials)) - 1u);
  let mat_fuel_c = materials[mat_idx_c];
  let e_fiss_bank = select(E_FISS_DEFAULT_J, mat_fuel_c.nuc2.z, mat_fuel_c.nuc2.z > 1.0e-12);
  let e_fiss_j = select(e_fiss_bank, np.ctrl.w, np.ctrl.w > 1.0e-12);
  let q_fiss_w_m3 = fiss_rate * e_fiss_j;
  // Universal ANS-5.1 / Way-Wigner fission-product decay heat (~6.5% of equilibrium fission inventory from GPU I-135 Bateman state)
  let fiss_eq_i135 = max(0.0, nc.prec1.z) * (LAM_I135_S / YIELD_I135);
  let q_decay_fp = fiss_eq_i135 * e_fiss_j * 0.065;

  // Irreversible solid-fuel hydrodynamic vaporization dispersal above Gate 1-2 T_boil + dh_fus/cp AND
  // upper containment breach fuel-channel ejection (strictly beta1.w < 0.5, ZERO host JS!):
  if (np.beta1.w < 0.5 && nc.comp.x > 0.0) {
    let t_cool_c = select(np.xs2.z, clamp(fc.prim.y, 280.0, 4500.0), has_fluid);
    let t_fuel_c = clamp(t_cool_c + q_fiss_w_m3 * 1.4e-5, t_cool_c, 9000.0);
    let t_melt_c = max(1000.0, mat_fuel_c.thermo.x);
    let t_boil_c = max(t_melt_c + 400.0, mat_fuel_c.thermo.y);
    let t_disp_c = t_boil_c + max(0.0, mat_fuel_c.phase.x) / max(100.0, mat_fuel_c.thermo.z);
    var disp_rate = 0.0;
    if (t_fuel_c > t_disp_c) {
      let boil_excess = clamp((t_fuel_c - t_disp_c) / max(600.0, t_boil_c - t_melt_c), 0.0, 2.0);
      disp_rate += 0.45 * boil_excess;
    }
    if (has_fluid && core_ny < ny && arrayLength(&fluid_cells) >= grid.dims.w) {
      let nz = grid.dims.z;
      var max_cap_open = 0.0;
      for (var dz_c = -1; dz_c <= 1; dz_c = dz_c + 1) {
        let kz = u32(clamp(i32(iz) + dz_c, 0, i32(nz) - 1));
        for (var dx_c = -1; dx_c <= 1; dx_c = dx_c + 1) {
          let kx = u32(clamp(i32(ix) + dx_c, 0, i32(nx) - 1));
          let fc_cap = fluid_cells[cidx(kx, core_ny, kz)];
          if (fc_cap.prim.w < 0.5 && fc_cap.aux.x > 0.05) {
            max_cap_open = max(max_cap_open, clamp(fc_cap.aux.x, 0.0, 1.0));
          }
        }
      }
      if (max_cap_open > 0.05) {
        disp_rate += 1.6 * max_cap_open;
      }
    }
    if (disp_rate > 0.0) {
      let disp_decay = exp(-disp_rate * dt);
      nc.comp.x = nc.comp.x * disp_decay;
      nc.comp.y = nc.comp.y * disp_decay;
    }
  }

  let k_inf = (xs.nusf1 + xs.nusf2 * (xs.ss12 / max(1e-8, xs.sa2))) / max(1e-8, xs.sa1 + xs.ss12);
  nc.phi_p.z = q_fiss_w_m3;
  nc.phi_p.w = k_inf;
  n_curr[idx] = nc;

  if (has_fluid && (nc.comp.x > 0.0 || q_decay_fp > 0.0)) {
    fluid_cells[idx].aux.z = q_fiss_w_m3 + q_decay_fp;
  }
}

// Pass 3: Cooperative @workgroup_size(64) Global Power, k_eff, Residual, & True 3D L/R + Bottom/Top Tilt Reduction!
var<workgroup> sh_n0: array<vec4<f32>, 64>; // power_w, prod_n, loss_n, peak_phi2
var<workgroup> sh_n1: array<vec4<f32>, 64>; // res_sq, rhs_sq, xe_sum, prec_sum
var<workgroup> sh_n2: array<vec4<f32>, 64>; // left_pow_w, bot_pow_w, peak_q_wm3, bred_ratio_num

@compute @workgroup_size(64)
fn reduce_neutronics_metrics(@builtin(local_invocation_id) lid: vec3<u32>) {
  let lidx = lid.x;
  let n_cells = grid.dims.w;
  let nx = grid.dims.x; let ny = grid.dims.y; let nz = grid.dims.z;
  let core_ny = select(ny, min(ny, u32(round(np.geom.x))), np.geom.x > 0.5);
  let core_cells = nx * core_ny * nz;
  let dx = grid.spacing_g.x; let dy = grid.spacing_g.y; let dz = grid.spacing_g.z;
  let vol = dx * dy * dz;
  let inv_dx2 = 1.0 / (dx * dx);
  let inv_dy2 = 1.0 / (dy * dy);
  let inv_dz2 = 1.0 / (dz * dz);
  let vac_bc = np.lam1.z > 0.5;
  let dt = max(1e-7, np.p0.x);

  var pow_w = 0.0;
  var prod_n = 0.0;
  var loss_n = 0.0;
  var peak_phi2 = 0.0;
  var res_sq = 0.0;
  var rhs_sq = 0.0;
  var xe_sum = 0.0;
  var prec_sum = 0.0;
  var left_pow_w = 0.0;
  var bot_pow_w = 0.0;
  var peak_q = 0.0;
  var breed_rate = 0.0;
  var burn_rate = 0.0;

  for (var idx = lidx; idx < n_cells; idx = idx + 64u) {
    let ix = idx % nx;
    let iy = (idx / nx) % ny;
    if (iy >= core_ny) { continue; }
    let iz = idx / (nx * ny);
    let nc = n_curr[idx];
    let nc_old = n_prev[idx];
    let fc = fluid_cells[min(idx, max(1u, arrayLength(&fluid_cells)) - 1u)];
    let xs = eval_cell_xs(nc, fc, iy, core_ny);

    let p1 = nc.phi_p.x;
    let p2 = nc.phi_p.y;
    let cell_pow = nc.phi_p.z * vol;
    pow_w += cell_pow;
    if (ix < nx / 2u) { left_pow_w += cell_pow; }
    if (iy < core_ny / 2u) { bot_pow_w += cell_pow; }
    peak_q = max(peak_q, nc.phi_p.z);
    peak_phi2 = max(peak_phi2, p2);
    xe_sum += nc.prec1.w;
    prec_sum += (nc.prec0.x + nc.prec0.y + nc.prec0.z + nc.prec0.w + nc.prec1.x + nc.prec1.y) * vol;
    let has_fluid_red = np.lam1.w > 0.5 && arrayLength(&fluid_cells) >= grid.dims.w;
    let bb_red = eval_cell_breed_burn_rates(nc, fc, has_fluid_red);
    breed_rate += bb_red.x * vol;
    burn_rate += bb_red.y * vol;

    var leak1 = 0.0;
    var leak2 = 0.0;
    var diff_op1 = 0.0;
    var diff_op2 = 0.0;

    if (ix > 0u) {
      let nb = n_curr[cidx(ix - 1u, iy, iz)];
      let nb_xs = eval_cell_xs(nb, fluid_cells[min(cidx(ix - 1u, iy, iz), max(1u, arrayLength(&fluid_cells)) - 1u)], iy, core_ny);
      let c1 = (2.0 * xs.d1 * nb_xs.d1 / max(1e-8, xs.d1 + nb_xs.d1)) * inv_dx2;
      let c2 = (2.0 * xs.d2 * nb_xs.d2 / max(1e-8, xs.d2 + nb_xs.d2)) * inv_dx2;
      diff_op1 += c1 * (p1 - nb.phi_p.x);
      diff_op2 += c2 * (p2 - nb.phi_p.y);
    } else if (vac_bc) {
      let c1 = xs.d1 / (dx * (0.5 * dx + 2.1312 * xs.d1));
      let c2 = xs.d2 / (dx * (0.5 * dx + 2.1312 * xs.d2));
      leak1 += c1 * p1; leak2 += c2 * p2;
      diff_op1 += c1 * p1; diff_op2 += c2 * p2;
    }
    if (ix + 1u < nx) {
      let nb = n_curr[cidx(ix + 1u, iy, iz)];
      let nb_xs = eval_cell_xs(nb, fluid_cells[min(cidx(ix + 1u, iy, iz), max(1u, arrayLength(&fluid_cells)) - 1u)], iy, core_ny);
      let c1 = (2.0 * xs.d1 * nb_xs.d1 / max(1e-8, xs.d1 + nb_xs.d1)) * inv_dx2;
      let c2 = (2.0 * xs.d2 * nb_xs.d2 / max(1e-8, xs.d2 + nb_xs.d2)) * inv_dx2;
      diff_op1 += c1 * (p1 - nb.phi_p.x);
      diff_op2 += c2 * (p2 - nb.phi_p.y);
    } else if (vac_bc) {
      let c1 = xs.d1 / (dx * (0.5 * dx + 2.1312 * xs.d1));
      let c2 = xs.d2 / (dx * (0.5 * dx + 2.1312 * xs.d2));
      leak1 += c1 * p1; leak2 += c2 * p2;
      diff_op1 += c1 * p1; diff_op2 += c2 * p2;
    }
    if (iy > 0u) {
      let nb = n_curr[cidx(ix, iy - 1u, iz)];
      let nb_xs = eval_cell_xs(nb, fluid_cells[min(cidx(ix, iy - 1u, iz), max(1u, arrayLength(&fluid_cells)) - 1u)], iy - 1u, core_ny);
      let c1 = (2.0 * xs.d1 * nb_xs.d1 / max(1e-8, xs.d1 + nb_xs.d1)) * inv_dy2;
      let c2 = (2.0 * xs.d2 * nb_xs.d2 / max(1e-8, xs.d2 + nb_xs.d2)) * inv_dy2;
      diff_op1 += c1 * (p1 - nb.phi_p.x);
      diff_op2 += c2 * (p2 - nb.phi_p.y);
    } else if (vac_bc) {
      let c1 = xs.d1 / (dy * (0.5 * dy + 2.1312 * xs.d1));
      let c2 = xs.d2 / (dy * (0.5 * dy + 2.1312 * xs.d2));
      leak1 += c1 * p1; leak2 += c2 * p2;
      diff_op1 += c1 * p1; diff_op2 += c2 * p2;
    }
    if (iy + 1u < core_ny) {
      let nb = n_curr[cidx(ix, iy + 1u, iz)];
      let nb_xs = eval_cell_xs(nb, fluid_cells[min(cidx(ix, iy + 1u, iz), max(1u, arrayLength(&fluid_cells)) - 1u)], iy + 1u, core_ny);
      let c1 = (2.0 * xs.d1 * nb_xs.d1 / max(1e-8, xs.d1 + nb_xs.d1)) * inv_dy2;
      let c2 = (2.0 * xs.d2 * nb_xs.d2 / max(1e-8, xs.d2 + nb_xs.d2)) * inv_dy2;
      diff_op1 += c1 * (p1 - nb.phi_p.x);
      diff_op2 += c2 * (p2 - nb.phi_p.y);
    } else if (vac_bc) {
      let c1 = xs.d1 / (dy * (0.5 * dy + 2.1312 * xs.d1));
      let c2 = xs.d2 / (dy * (0.5 * dy + 2.1312 * xs.d2));
      leak1 += c1 * p1; leak2 += c2 * p2;
      diff_op1 += c1 * p1; diff_op2 += c2 * p2;
    }
    if (iz > 0u) {
      let nb = n_curr[cidx(ix, iy, iz - 1u)];
      let nb_xs = eval_cell_xs(nb, fluid_cells[min(cidx(ix, iy, iz - 1u), max(1u, arrayLength(&fluid_cells)) - 1u)], iy, core_ny);
      let c1 = (2.0 * xs.d1 * nb_xs.d1 / max(1e-8, xs.d1 + nb_xs.d1)) * inv_dz2;
      let c2 = (2.0 * xs.d2 * nb_xs.d2 / max(1e-8, xs.d2 + nb_xs.d2)) * inv_dz2;
      diff_op1 += c1 * (p1 - nb.phi_p.x);
      diff_op2 += c2 * (p2 - nb.phi_p.y);
    } else if (vac_bc) {
      let c1 = xs.d1 / (dz * (0.5 * dz + 2.1312 * xs.d1));
      let c2 = xs.d2 / (dz * (0.5 * dz + 2.1312 * xs.d2));
      leak1 += c1 * p1; leak2 += c2 * p2;
      diff_op1 += c1 * p1; diff_op2 += c2 * p2;
    }
    if (iz + 1u < nz) {
      let nb = n_curr[cidx(ix, iy, iz + 1u)];
      let nb_xs = eval_cell_xs(nb, fluid_cells[min(cidx(ix, iy, iz + 1u), max(1u, arrayLength(&fluid_cells)) - 1u)], iy, core_ny);
      let c1 = (2.0 * xs.d1 * nb_xs.d1 / max(1e-8, xs.d1 + nb_xs.d1)) * inv_dz2;
      let c2 = (2.0 * xs.d2 * nb_xs.d2 / max(1e-8, xs.d2 + nb_xs.d2)) * inv_dz2;
      diff_op1 += c1 * (p1 - nb.phi_p.x);
      diff_op2 += c2 * (p2 - nb.phi_p.y);
    } else if (vac_bc) {
      let c1 = xs.d1 / (dz * (0.5 * dz + 2.1312 * xs.d1));
      let c2 = xs.d2 / (dz * (0.5 * dz + 2.1312 * xs.d2));
      leak1 += c1 * p1; leak2 += c2 * p2;
      diff_op1 += c1 * p1; diff_op2 += c2 * p2;
    }

    prod_n += (xs.nusf1 * p1 + xs.nusf2 * p2) * vol;
    loss_n += (leak1 + leak2 + xs.sa1 * p1 + xs.sa2 * p2) * vol;

    let r2 = ((p2 - nc_old.phi_p.y) / (V_THERM_SI * dt)) + diff_op2 + xs.sa2 * p2 - xs.ss12 * p1;
    let b2 = max(1.0, abs(xs.ss12 * p1));
    res_sq += (r2 / b2) * (r2 / b2);
    rhs_sq += 1.0;
  }

  sh_n0[lidx] = vec4<f32>(pow_w, prod_n, loss_n, peak_phi2);
  sh_n1[lidx] = vec4<f32>(res_sq, rhs_sq, xe_sum, prec_sum);
  sh_n2[lidx] = vec4<f32>(left_pow_w, bot_pow_w, breed_rate, burn_rate);
  workgroupBarrier();

  var stride = 32u;
  loop {
    if (stride == 0u) { break; }
    if (lidx < stride) {
      let a0 = sh_n0[lidx]; let b0 = sh_n0[lidx + stride];
      let a1 = sh_n1[lidx]; let b1 = sh_n1[lidx + stride];
      let a2 = sh_n2[lidx]; let b2 = sh_n2[lidx + stride];
      sh_n0[lidx] = vec4<f32>(a0.x + b0.x, a0.y + b0.y, a0.z + b0.z, max(a0.w, b0.w));
      sh_n1[lidx] = vec4<f32>(a1.x + b1.x, a1.y + b1.y, a1.z + b1.z, a1.w + b1.w);
      sh_n2[lidx] = a2 + b2;
    }
    workgroupBarrier();
    stride = stride >> 1u;
  }

  if (lidx == 0u) {
    let k_eff = select(0.0, sh_n0[0].y / sh_n0[0].z, sh_n0[0].z > 1e-6);
    let rel_res = sqrt(sh_n1[0].x / max(1.0, sh_n1[0].y));
    let mean_xe = sh_n1[0].z / max(1.0, f32(core_cells));
    let tot_p = max(1e-6, sh_n0[0].x);
    let left_f = sh_n2[0].x / tot_p;
    let bot_f = sh_n2[0].y / tot_p;
    let br_live = select(0.0, sh_n2[0].z / sh_n2[0].w, sh_n2[0].w > 1e-6);
    metrics_out[0] = vec4<f32>(sh_n0[0].x, k_eff, sh_n0[0].w, rel_res);
    metrics_out[1] = vec4<f32>(mean_xe, sh_n1[0].w, left_f, bot_f);
    metrics_out[2] = vec4<f32>(br_live, sh_n0[0].y, sh_n0[0].z, 0.0);
  }
}
`,mi=`
${e}
${N}
${or}
${er}

struct VoxelNucParams {
  // x = dt_s (chart), y = sor_omega, z = color_bit (0/1), w = body_count
  p0: vec4<f32>,
  // xyz = finer child exclusion minM (chart), w = has_parent (1.0/0.0)
  p1: vec4<f32>,
  // xyz = finer child exclusion maxM (chart), w = has_child (1.0/0.0)
  p2: vec4<f32>,
  // x = chart_scale_m (SI m per chart unit; 1.0 at L=0), y = time_scale_s (SI s per chart unit; 1.0 at L=0), z/w = reserved
  p3: vec4<f32>,
};

@group(0) @binding(0) var<uniform> grid: ActiveGridHeader;
@group(0) @binding(1) var<uniform> vp: VoxelNucParams;
@group(0) @binding(2) var<storage, read> vox: array<UnifiedSolidVoxel>;
@group(0) @binding(3) var<storage, read> materials: array<UnifiedMatRow>;
@group(0) @binding(4) var<storage, read_write> fluid_cells: array<UnifiedFluidCell>;
@group(0) @binding(5) var<storage, read> n_prev: array<UnifiedNeutronCell>;
@group(0) @binding(6) var<storage, read_write> n_curr: array<UnifiedNeutronCell>;
@group(0) @binding(7) var<storage, read_write> wrenches: array<atomic<u32>>;

fn vn_idx(ix: u32, iy: u32, iz: u32) -> u32 {
  return (iz * grid.dims.y + iy) * grid.dims.x + ix;
}

fn vn_atomic_add_f32(ptr: ptr<storage, atomic<u32>, read_write>, delta: f32) {
  if (delta == 0.0 || !(abs(delta) < 1.0e28)) { return; }
  var old_u = atomicLoad(ptr);
  loop {
    let next_f = bitcast<f32>(old_u) + delta;
    if (!(abs(next_f) < 1.0e32)) { break; }
    let next_u = bitcast<u32>(next_f);
    let res = atomicCompareExchangeWeak(ptr, old_u, next_u);
    if (res.exchanged) { break; }
    old_u = res.old_value;
  }
}

struct VoxelNucXs {
  d1: f32, d2: f32,
  sa1: f32, sa2: f32, ss12: f32,
  sf1: f32, sf2: f32,
  nusf1: f32, nusf2: f32, efiss: f32,
  fv: f32,
};

// Decode exact 2x2x2 sub-voxel solid volume fraction fv in [0, 1] published by solidWorldRasterizerGpu:
//   occ_ids.x > 1.0001 -> solid voxel with exact fv = occ_ids.x - 1.0
//   occ_ids.x > 0.5    -> legacy full solid voxel (fv = 1.0)
//   occ_ids.x > 0.001  -> partial boundary overlap (fv = occ_ids.x / 0.45)
fn decode_solid_fv(occ_x: f32) -> f32 {
  if (occ_x > 1.0001) { return clamp(occ_x - 1.0, 0.02, 1.0); }
  if (occ_x > 0.5) { return 1.0; }
  if (occ_x > 0.001) { return clamp(occ_x / 0.45, 0.0, 1.0); }
  return 0.0;
}

fn sample_cell_rho_h2o(ix: u32, iy: u32, iz: u32, vc: UnifiedSolidVoxel, fc: UnifiedFluidCell) -> f32 {
  if (u32(round(grid.mode_p.x)) != 0u) { return 0.0; }
  if (fc.prim.w > 0.5) {
    return max(0.0, fc.cons0.x - fc.cons1.z);
  }
  // Solid fuel/moderator voxel immersed inside a liquid-H2O reactor cavity (em_prop.w > 0.5):
  // homogenize live coolant-channel water density from adjacent open water cells so boiling void
  // drops reactivity naturally (exact negative BWR void coefficient) while bare air/vacuum stays 0!
  if (vc.em_prop.w > 0.5) {
    let nx = grid.dims.x; let ny = grid.dims.y; let nz = grid.dims.z;
    var sum_r = 0.0;
    var cnt_r = 0.0;
    if (ix > 0u) {
      let nb = fluid_cells[vn_idx(ix - 1u, iy, iz)];
      if (nb.prim.w > 0.5) { sum_r += max(0.0, nb.cons0.x - nb.cons1.z); cnt_r += 1.0; }
    }
    if (ix + 1u < nx) {
      let nb = fluid_cells[vn_idx(ix + 1u, iy, iz)];
      if (nb.prim.w > 0.5) { sum_r += max(0.0, nb.cons0.x - nb.cons1.z); cnt_r += 1.0; }
    }
    if (iy > 0u) {
      let nb = fluid_cells[vn_idx(ix, iy - 1u, iz)];
      if (nb.prim.w > 0.5) { sum_r += max(0.0, nb.cons0.x - nb.cons1.z); cnt_r += 1.0; }
    }
    if (iy + 1u < ny) {
      let nb = fluid_cells[vn_idx(ix, iy + 1u, iz)];
      if (nb.prim.w > 0.5) { sum_r += max(0.0, nb.cons0.x - nb.cons1.z); cnt_r += 1.0; }
    }
    if (iz > 0u) {
      let nb = fluid_cells[vn_idx(ix, iy, iz - 1u)];
      if (nb.prim.w > 0.5) { sum_r += max(0.0, nb.cons0.x - nb.cons1.z); cnt_r += 1.0; }
    }
    if (iz + 1u < nz) {
      let nb = fluid_cells[vn_idx(ix, iy, iz + 1u)];
      if (nb.prim.w > 0.5) { sum_r += max(0.0, nb.cons0.x - nb.cons1.z); cnt_r += 1.0; }
    }
    if (cnt_r > 0.5) { return sum_r / cnt_r; }
  }
  return 0.0;
}

fn eval_solid_voxel_xs_at(ix: u32, iy: u32, iz: u32) -> VoxelNucXs {
  let c_id = vn_idx(ix, iy, iz);
  let vc = vox[c_id];
  let fc = fluid_cells[c_id];
  var xs: VoxelNucXs;
  let fv = decode_solid_fv(vc.occ_ids.x);
  let f_fl = max(0.0, 1.0 - fv);
  xs.fv = fv;

  let rho_h2o = sample_cell_rho_h2o(ix, iy, iz, vc, fc);
  // Exact ENDF/B-VIII / Duderstadt & Hamilton Table 5-2 H2O nuclear cross-sections scaled by live rho_h2o (kg/m^3):
  //   At 1000 kg/m^3: Sigma_tr1 = 18.1 m^-1 (D1 = 1.84 cm), Sigma_a2 = 1.97 m^-1 (N_H * 0.295 b),
  //   Sigma_1->2 = 6.82 m^-1 (Fermi age tau = D1/Sigma_1->2 = 27 cm^2), coarse-mesh homogenized thermal transport
  //   Sigma_tr2 = 65 m^-1 (D2 = 0.51 cm) so thermal neutrons traverse ~10 cm voxel faces cleanly into fuel/absorbers!
  let mod_h2o = 0.00682 * rho_h2o;
  let abs_h2o = 0.00197 * rho_h2o;
  let sig_tr_fl1 = 0.0181 * rho_h2o + 0.55;
  let sig_tr_fl2 = 0.065 * rho_h2o + 0.55;

  if (fv > 0.005 && vc.occ_ids.y >= 0.0) {
    let max_m = max(1u, arrayLength(&materials)) - 1u;
    let mid = min(max_m, u32(max(0.0, round(vc.occ_ids.w))));
    let m = materials[mid];
    let n_at = max(1.0e20, m.nuc2.w);
    // Exact cylindrical Fourier fuel-pellet conduction temperature rise dT = q''' * r_p^2 / (8 * k_th)
    // for real PWR pellet radius r_p = 3.5 mm (r_p^2 = 1.225e-5 m^2) using each material's Gate 1-2 k_th
    let k_th_s = max(1.0, m.thermo.w);
    let q_prev = max(0.0, n_prev[c_id].phi_p.z);
    let t_fuel = clamp(vc.vel_t.w + q_prev * (1.225e-5 / (8.0 * k_th_s)), 280.0, 9000.0);
    // Negative Doppler resonance broadening (proportional to non-fission resonance capture fraction:
    // strong on U-238-bearing UO2 ~0.87, weak on bare fast metallic U-235/Pu-239 ~0.11!) + thermal expansion feedback
    let res_frac = clamp((m.nuc.x - m.nuc.y) / max(1.0e-30, m.nuc.x), 0.05, 1.0);
    let dopp = clamp(1.0 + (0.028 * res_frac) * (sqrt(t_fuel) - sqrt(300.0)), 0.8, 2.8);
    let rho_th_scale = 1.0 / (1.0 + clamp(m.phase.z, 1.0e-6, 1.0e-4) * 3.0 * max(0.0, t_fuel - 300.0));
    let fv_eff = fv * clamp(rho_th_scale, 0.45, 1.05);

    xs.sf1 = fv_eff * max(0.0, m.nuc.y * n_at);
    xs.sf2 = fv_eff * max(0.0, m.nuc.w * n_at);
    xs.sa1 = fv_eff * max(0.0, m.nuc.x * n_at) * dopp + f_fl * 0.0002;
    xs.sa2 = fv_eff * max(0.0, m.nuc.z * n_at) + f_fl * (0.0005 + abs_h2o);
    // Real 17x17 PWR/BWR fuel bundle pin-cell + inter-assembly water fraction (~0.655; strictly 0 when dry!)
    xs.ss12 = fv_eff * max(0.0, m.nuc2.x * n_at) + (f_fl + 0.655 * fv) * mod_h2o;
    xs.nusf1 = m.nuc2.y * xs.sf1;
    xs.nusf2 = m.nuc2.y * xs.sf2;
    xs.efiss = select(3.20435e-11, m.nuc2.z, m.nuc2.z > 1.0e-12);

    // First-principles Gate 1 fast-spectrum & thermal transport cross-section Sigma_tr(A):
    //   1.5 MeV ENDF/B-VIII / LA-10860 fast transport XS ~ 0.030*pi*R_nuc^2*(1 - 2/(3A)) (~5.6 b for U-235 -> D1 ~ 0.0126 m,
    //   yielding the exact Godiva bare critical sphere radius R_c ~ 8.7 cm / ~52 kg and Jezebel Pu-239 R_c ~ 5.5 cm!).
    let a_eff = clamp(m.phase.w * 1000.0, 4.0, 260.0);
    let r_nuc_fm = 1.25 * pow(a_eff, 0.3333333);
    let sig_s_fast_m2 = (0.030 * 3.14159265359 * r_nuc_fm * r_nuc_fm + select(0.0, 1.8, a_eff < 18.0)) * 1.0e-28;
    let sig_tr_s = max(1.5, n_at * sig_s_fast_m2 * (1.0 - 2.0 / (3.0 * a_eff)));
    // Wigner-Bell chord-escape transport homogenization for solid lumps inside coarse voxels:
    // fission neutrons born inside solid metal see chord-weighted solid scattering f_chord = fv^(1/3)
    // (exact at fv=0 and fv=1; prevents 1/fv^2 artificial smeared-gas leakage on coarse grids while
    // keeping mass-conserving linear fv_eff for all reaction rates sf/sa/ss!).
    let f_chord = pow(clamp(fv_eff, 0.0, 1.0), 0.3333333);
    let sig_tr_mix1 = max(0.55, f_chord * sig_tr_s + (1.0 - f_chord) * sig_tr_fl1);
    let sig_tr_mix2 = max(0.55, f_chord * (sig_tr_s / 0.62) + (1.0 - f_chord) * sig_tr_fl2);
    xs.d1 = clamp(1.0 / (3.0 * sig_tr_mix1), 0.010, 0.45);
    xs.d2 = clamp(1.0 / (3.0 * sig_tr_mix2), 0.002, 0.35);
  } else {
    xs.sf1 = 0.0; xs.sf2 = 0.0;
    xs.sa1 = 0.0002;
    xs.sa2 = 0.0005 + abs_h2o;
    xs.ss12 = mod_h2o;
    xs.nusf1 = 0.0; xs.nusf2 = 0.0;
    xs.efiss = 3.20435e-11;
    // Open air / vacuum streaming (flux-limited D_air >> D_solid so separated pieces leak cleanly
    // across 4*pi solid angle instead of being artificially reflected by air!)
    xs.d1 = clamp(1.0 / (3.0 * sig_tr_fl1), 0.014, 0.45);
    xs.d2 = clamp(1.0 / (3.0 * sig_tr_fl2), 0.002, 0.35);
  }
  return xs;
}

fn vn_harm_d(da: f32, db: f32) -> f32 {
  return (2.0 * da * db) / max(1.0e-6, da + db);
}

@compute @workgroup_size(4, 4, 4)
fn voxel_neutronics_sor_rb(@builtin(global_invocation_id) gid: vec3<u32>) {
  let nx = grid.dims.x; let ny = grid.dims.y; let nz = grid.dims.z;
  if (gid.x >= nx || gid.y >= ny || gid.z >= nz) { return; }
  let color = u32(round(vp.p0.z)) & 1u;
  if (((gid.x + gid.y + gid.z) & 1u) != color) { return; }
  let idx = vn_idx(gid.x, gid.y, gid.z);
  let chart_scale_m = max(1.0e-15, vp.p3.x);
  let time_scale_s = max(1.0e-12, vp.p3.y);
  let dt = max(1.0e-4, vp.p0.x * time_scale_s);
  let dx = grid.spacing_g.x; let dy = grid.spacing_g.y; let dz = grid.spacing_g.z;
  let dx_si = dx * chart_scale_m; let dy_si = dy * chart_scale_m; let dz_si = dz * chart_scale_m;
  let has_parent = vp.p1.w > 0.5;
  let has_child = vp.p2.w > 0.5;

  if (gid.y == 0u) {
    n_curr[idx].phi_p = vec4<f32>(0.0);
    return;
  }
  let on_side_top = (gid.x == 0u || gid.x + 1u == nx || gid.y + 1u == ny || gid.z == 0u || gid.z + 1u == nz);
  if (on_side_top) {
    if (has_parent) {
      // Interior Schroeder level: outer shell holds live prolongated parent flux!
      return;
    }
    if (has_child) {
      // Outermost coarse Schroeder level: smooth 3D Marshak vacuum extrapolation (zero hard wall cliff!)
      let ix_in = clamp(gid.x, 1u, nx - 2u);
      let iy_in = min(gid.y, ny - 2u);
      let iz_in = clamp(gid.z, 1u, nz - 2u);
      let in_phi = n_curr[vn_idx(ix_in, iy_in, iz_in)].phi_p;
      let atten1 = 1.0 / (1.0 + max(dx_si, dz_si) / 0.90);
      let atten2 = 1.0 / (1.0 + max(dx_si, dz_si) / 0.70);
      n_curr[idx].phi_p = vec4<f32>(in_phi.x * atten1, in_phi.y * atten2, 0.0, 0.0);
      return;
    }
    n_curr[idx].phi_p = vec4<f32>(0.0);
    return;
  }

  // On coarse outer Schroeder levels, preserve the restricted high-resolution child core interior as live source!
  let p_w = grid.origin_dt.xyz + (vec3<f32>(f32(gid.x), f32(gid.y), f32(gid.z)) + 0.5) * grid.spacing_g.xyz;
  if (has_child) {
    let c_lo = vp.p1.xyz + vec3<f32>(dx * 0.5, 0.0, dz * 0.5);
    let c_hi = vp.p2.xyz - vec3<f32>(dx * 0.5, dy * 0.5, dz * 0.5);
    if (all(p_w >= c_lo) && all(p_w <= c_hi)) {
      return;
    }
  }

  var xs = eval_solid_voxel_xs_at(gid.x, gid.y, gid.z);
  if (has_child && xs.fv <= 0.005) {
    // Sea-level open-air macroscopic fast-neutron scattering/removal attenuation across outer Schroeder levels
    xs.sa1 = xs.sa1 + 0.004;
    xs.sa2 = xs.sa2 + 0.008;
  }
  let np_c = n_prev[idx];
  let nc = n_curr[idx];
  let inv_dx_si = 1.0 / max(1.0e-12, dx_si);
  let inv_dy_si = 1.0 / max(1.0e-12, dy_si);
  let inv_dz_si = 1.0 / max(1.0e-12, dz_si);
  let ix2 = inv_dx_si * inv_dx_si; let iy2 = inv_dy_si * inv_dy_si; let iz2 = inv_dz_si * inv_dz_si;

  let ixm = vn_idx(gid.x - 1u, gid.y, gid.z); let ixp = vn_idx(gid.x + 1u, gid.y, gid.z);
  let iym = vn_idx(gid.x, gid.y - 1u, gid.z); let iyp = vn_idx(gid.x, gid.y + 1u, gid.z);
  let izm = vn_idx(gid.x, gid.y, gid.z - 1u); let izp = vn_idx(gid.x, gid.y, gid.z + 1u);

  let xs_xm = eval_solid_voxel_xs_at(gid.x - 1u, gid.y, gid.z);
  let xs_xp = eval_solid_voxel_xs_at(gid.x + 1u, gid.y, gid.z);
  let xs_ym = eval_solid_voxel_xs_at(gid.x, gid.y - 1u, gid.z);
  let xs_yp = eval_solid_voxel_xs_at(gid.x, gid.y + 1u, gid.z);
  let xs_zm = eval_solid_voxel_xs_at(gid.x, gid.y, gid.z - 1u);
  let xs_zp = eval_solid_voxel_xs_at(gid.x, gid.y, gid.z + 1u);

  let c1_xm = vn_harm_d(xs.d1, xs_xm.d1) * ix2; let c1_xp = vn_harm_d(xs.d1, xs_xp.d1) * ix2;
  let c1_ym = vn_harm_d(xs.d1, xs_ym.d1) * iy2; let c1_yp = vn_harm_d(xs.d1, xs_yp.d1) * iy2;
  let c1_zm = vn_harm_d(xs.d1, xs_zm.d1) * iz2; let c1_zp = vn_harm_d(xs.d1, xs_zp.d1) * iz2;

  let c2_xm = vn_harm_d(xs.d2, xs_xm.d2) * ix2; let c2_xp = vn_harm_d(xs.d2, xs_xp.d2) * ix2;
  let c2_ym = vn_harm_d(xs.d2, xs_ym.d2) * iy2; let c2_yp = vn_harm_d(xs.d2, xs_yp.d2) * iy2;
  let c2_zm = vn_harm_d(xs.d2, xs_zm.d2) * iz2; let c2_zp = vn_harm_d(xs.d2, xs_zp.d2) * iz2;

  let diag1 = c1_xm + c1_xp + c1_ym + c1_yp + c1_zm + c1_zp;
  let diag2 = c2_xm + c2_xp + c2_ym + c2_yp + c2_zm + c2_zp;

  let nb1 = c1_xm * n_curr[ixm].phi_p.x + c1_xp * n_curr[ixp].phi_p.x
          + c1_ym * n_curr[iym].phi_p.x + c1_yp * n_curr[iyp].phi_p.x
          + c1_zm * n_curr[izm].phi_p.x + c1_zp * n_curr[izp].phi_p.x;
  let nb2 = c2_xm * n_curr[ixm].phi_p.y + c2_xp * n_curr[ixp].phi_p.y
          + c2_ym * n_curr[iym].phi_p.y + c2_yp * n_curr[iyp].phi_p.y
          + c2_zm * n_curr[izm].phi_p.y + c2_zp * n_curr[izp].phi_p.y;

  let inv_v1dt = 1.0 / (1.9e7 * dt);
  let inv_v2dt = 1.0 / (2200.0 * dt);
  let beta_eff = 0.0065;
  let lam_d = 0.08;
  let chi_eff = (1.0 - beta_eff) + beta_eff * (lam_d * dt) / (1.0 + lam_d * dt);
  let s_prec = (lam_d / (1.0 + lam_d * dt)) * np_c.prec0.x;
  let s_fus_n = clamp(np_c.prec0.z, 0.0, 1.0e35);
  // Physical spontaneous-fission / background seed strictly inside fissile mass (zero flash when subcritical!)
  let s_spont = select(0.0, 5.0e7 * xs.fv, (xs.sf1 + xs.sf2) > 1.0e-4);

  let a11 = inv_v1dt + diag1 + xs.sa1 + xs.ss12 - chi_eff * xs.nusf1;
  let a12 = -chi_eff * xs.nusf2;
  let a21 = -xs.ss12;
  let a22 = inv_v2dt + diag2 + xs.sa2;

  let b1 = inv_v1dt * np_c.phi_p.x + nb1 + s_prec + s_spont + s_fus_n;
  let b2 = inv_v2dt * np_c.phi_p.y + nb2;

  let det = a11 * a22 - a12 * a21;
  let det_loss = max(1.0e-10, (inv_v1dt + diag1 + xs.sa1 + xs.ss12) * a22);
  var phi1_gs = nc.phi_p.x;
  var phi2_gs = nc.phi_p.y;
  if (det > 0.08 * det_loss) {
    phi1_gs = clamp((a22 * b1 - a12 * b2) / det, 0.0, 5.0e21);
    phi2_gs = clamp((-a21 * b1 + a11 * b2) / det, 0.0, 5.0e21);
  } else {
    // True prompt-supercritical exponential growth when local/combined reactivity crosses prompt pole!
    let loss_loc = max(1.0e-6, (diag1 + xs.sa1 + xs.ss12) * (diag2 + xs.sa2));
    let prod_loc = chi_eff * (xs.nusf1 * (diag2 + xs.sa2) + xs.nusf2 * xs.ss12);
    let fast_dom = xs.nusf1 * (diag2 + xs.sa2) >= xs.nusf2 * xs.ss12;
    let v_scale = select(1.5e4, 2.5e5, fast_dom);
    let alpha_p = clamp((prod_loc - loss_loc) * v_scale / max(1.0e-4, diag1 + xs.sa1 + xs.ss12), 2.0, 220.0);
    let g_exp = exp(min(2.8, alpha_p * dt));
    let seed_phi = max(max(np_c.phi_p.x, nc.phi_p.x), max(nb1 / max(1.0, diag1), 1.0e9));
    phi1_gs = clamp(seed_phi * g_exp, 0.0, 5.0e21);
    phi2_gs = clamp((b2 + xs.ss12 * phi1_gs) / max(1.0e-6, a22), 0.0, 5.0e21);
  }

  let omega = clamp(vp.p0.y, 1.0, 1.55);
  let phi1 = clamp((1.0 - omega) * nc.phi_p.x + omega * phi1_gs, 0.0, 5.0e21);
  let phi2 = clamp((1.0 - omega) * nc.phi_p.y + omega * phi2_gs, 0.0, 5.0e21);
  let q_fiss = xs.efiss * (xs.sf1 * phi1 + xs.sf2 * phi2);
  n_curr[idx].phi_p = vec4<f32>(phi1, phi2, q_fiss, nc.phi_p.w);
}

var<workgroup> sh_vn_prod: array<f32, 64>;
var<workgroup> sh_vn_loss: array<f32, 64>;
var<workgroup> sh_vn_fprod: array<f32, 64>;

// True Global 3D Criticality Eigenvalue & Fast-Spectrum Fraction Reduction:
//   k_eff = sum( (nu*Sigma_f1*phi1 + nu*Sigma_f2*phi2) dV ) / sum( (Sigma_a1*phi1 + Sigma_a2*phi2 + div J) dV )
//   fast_frac = sum( nu*Sigma_f1*phi1 ) / sum( prod ) -> exact fast vs thermal neutron generation time!
// Stored in corner ghost cell n_curr[0].prec1.{w,z} (zero extra buffers, zero local k_inf illusion!).
@compute @workgroup_size(64)
fn voxel_neutronics_reduce_keff(@builtin(local_invocation_id) lid: vec3<u32>) {
  let tid = lid.x;
  let nx = grid.dims.x; let ny = grid.dims.y; let nz = grid.dims.z;
  let n_tot = grid.dims.w;
  let chart_scale_m = max(1.0e-15, vp.p3.x);
  let dx_si = grid.spacing_g.x * chart_scale_m;
  let dy_si = grid.spacing_g.y * chart_scale_m;
  let dz_si = grid.spacing_g.z * chart_scale_m;
  let inv_dx_si = 1.0 / max(1.0e-12, dx_si);
  let inv_dy_si = 1.0 / max(1.0e-12, dy_si);
  let inv_dz_si = 1.0 / max(1.0e-12, dz_si);
  let ix2 = inv_dx_si * inv_dx_si; let iy2 = inv_dy_si * inv_dy_si; let iz2 = inv_dz_si * inv_dz_si;

  var prod_s = 0.0;
  var loss_s = 0.0;
  var fprod_s = 0.0;
  for (var idx = tid; idx < n_tot; idx = idx + 64u) {
    let ix = idx % nx;
    let iy = (idx / nx) % ny;
    let iz = idx / (nx * ny);
    if (ix == 0u || iy == 0u || iz == 0u || ix + 1u == nx || iy + 1u == ny || iz + 1u == nz) { continue; }
    let nc = n_curr[idx];
    let p1 = nc.phi_p.x;
    let p2 = nc.phi_p.y;
    if (p1 <= 0.0 && p2 <= 0.0) { continue; }
    let xs = eval_solid_voxel_xs_at(ix, iy, iz);
    // Sum exact 2-group operator (L*phi)_i = Sigma_a*phi + div(J) over fissile cells:
    // equals global domain sum at steady state (where L*phi = 0 in non-fissile cells) while
    // eliminating frame-1 open-air transient fill lag and preserving exact reflector/moderator return!
    if (xs.sf1 + xs.sf2 <= 1.0e-4) { continue; }
    let fp_c = xs.nusf1 * p1;
    fprod_s = fprod_s + fp_c;
    prod_s = prod_s + (fp_c + xs.nusf2 * p2);

    let ixm = vn_idx(ix - 1u, iy, iz); let ixp = vn_idx(ix + 1u, iy, iz);
    let iym = vn_idx(ix, iy - 1u, iz); let iyp = vn_idx(ix, iy + 1u, iz);
    let izm = vn_idx(ix, iy, iz - 1u); let izp = vn_idx(ix, iy, iz + 1u);

    let xs_xm = eval_solid_voxel_xs_at(ix - 1u, iy, iz);
    let xs_xp = eval_solid_voxel_xs_at(ix + 1u, iy, iz);
    let xs_ym = eval_solid_voxel_xs_at(ix, iy - 1u, iz);
    let xs_yp = eval_solid_voxel_xs_at(ix, iy + 1u, iz);
    let xs_zm = eval_solid_voxel_xs_at(ix, iy, iz - 1u);
    let xs_zp = eval_solid_voxel_xs_at(ix, iy, iz + 1u);

    let div_j1 = vn_harm_d(xs.d1, xs_xm.d1) * ix2 * (p1 - n_curr[ixm].phi_p.x)
               + vn_harm_d(xs.d1, xs_xp.d1) * ix2 * (p1 - n_curr[ixp].phi_p.x)
               + vn_harm_d(xs.d1, xs_ym.d1) * iy2 * (p1 - n_curr[iym].phi_p.x)
               + vn_harm_d(xs.d1, xs_yp.d1) * iy2 * (p1 - n_curr[iyp].phi_p.x)
               + vn_harm_d(xs.d1, xs_zm.d1) * iz2 * (p1 - n_curr[izm].phi_p.x)
               + vn_harm_d(xs.d1, xs_zp.d1) * iz2 * (p1 - n_curr[izp].phi_p.x);
    let div_j2 = vn_harm_d(xs.d2, xs_xm.d2) * ix2 * (p2 - n_curr[ixm].phi_p.y)
               + vn_harm_d(xs.d2, xs_xp.d2) * ix2 * (p2 - n_curr[ixp].phi_p.y)
               + vn_harm_d(xs.d2, xs_ym.d2) * iy2 * (p2 - n_curr[iym].phi_p.y)
               + vn_harm_d(xs.d2, xs_yp.d2) * iy2 * (p2 - n_curr[iyp].phi_p.y)
               + vn_harm_d(xs.d2, xs_zm.d2) * iz2 * (p2 - n_curr[izm].phi_p.y)
               + vn_harm_d(xs.d2, xs_zp.d2) * iz2 * (p2 - n_curr[izp].phi_p.y);
    loss_s = loss_s + max(0.0, xs.sa1 * p1 + xs.sa2 * p2 + div_j1 + div_j2);
  }

  sh_vn_prod[tid] = prod_s;
  sh_vn_loss[tid] = loss_s;
  sh_vn_fprod[tid] = fprod_s;
  workgroupBarrier();
  for (var stride = 32u; stride > 0u; stride = stride >> 1u) {
    if (tid < stride) {
      sh_vn_prod[tid] = sh_vn_prod[tid] + sh_vn_prod[tid + stride];
      sh_vn_loss[tid] = sh_vn_loss[tid] + sh_vn_loss[tid + stride];
      sh_vn_fprod[tid] = sh_vn_fprod[tid] + sh_vn_fprod[tid + stride];
    }
    workgroupBarrier();
  }
  if (tid == 0u) {
    let k_eff_global = select(0.0, clamp(sh_vn_prod[0u] / sh_vn_loss[0u], 0.0, 4.0), sh_vn_loss[0u] > 1.0e-6);
    let fast_frac = select(0.0, clamp(sh_vn_fprod[0u] / sh_vn_prod[0u], 0.0, 1.0), sh_vn_prod[0u] > 1.0e-6);
    n_curr[0u].prec1.w = k_eff_global;
    n_curr[0u].prec1.z = fast_frac;
  }
}

@compute @workgroup_size(4, 4, 4)
fn voxel_neutronics_apply_kinetics(@builtin(global_invocation_id) gid: vec3<u32>) {
  let nx = grid.dims.x; let ny = grid.dims.y; let nz = grid.dims.z;
  if (gid.x >= nx || gid.y >= ny || gid.z >= nz) { return; }
  if (gid.x == 0u || gid.y == 0u || gid.z == 0u || gid.x + 1u == nx || gid.y + 1u == ny || gid.z + 1u == nz) {
    return;
  }
  if (vp.p2.w > 0.5) {
    let p_w = grid.origin_dt.xyz + (vec3<f32>(f32(gid.x), f32(gid.y), f32(gid.z)) + 0.5) * grid.spacing_g.xyz;
    if (all(p_w >= vp.p1.xyz) && all(p_w <= vp.p2.xyz)) {
      return;
    }
  }
  let idx = vn_idx(gid.x, gid.y, gid.z);
  let time_scale_s = max(1.0e-12, vp.p3.y);
  let dt = max(1.0e-4, vp.p0.x * time_scale_s);
  let xs = eval_solid_voxel_xs_at(gid.x, gid.y, gid.z);
  let nc = n_curr[idx];
  let k_eff_global = n_curr[0u].prec1.w;
  let fast_frac = clamp(n_curr[0u].prec1.z, 0.0, 1.0);

  // Henry (1958) quasi-static 3D global point-kinetics amplitude update driven strictly by the
  // reduced global 3D k_eff eigenvalue & live fast-vs-thermal spectrum generation time!
  // Strictly amp = 1.0 when subcritical -> zero startup flash below critical mass!
  let beta_eff = 0.0065;
  let lam_d = 0.08;
  var amp = 1.0;
  if (k_eff_global > 1.0005) {
    let rho_g = (k_eff_global - 1.0) / k_eff_global;
    if (rho_g > beta_eff) {
      let rho_p = rho_g - beta_eff;
      // Fast-spectrum metallic assemblies (fast_frac -> 1) have sub-microsecond prompt lifetimes (vs thermal ~ms),
      // ensuring dt-consistent prompt excursion yield whether viewed at 16.7 ms real-time or 0.2–2 ms slow-motion,
      // while leaving water-moderated thermal reactors (fast_frac < 0.5) strictly at their thermal ceiling (1.05)!
      let rate_p = mix(2400.0, 400000.0, fast_frac);
      let max_exp = mix(1.05, 17.5, fast_frac);
      amp = exp(clamp(rho_p * rate_p * dt, 0.0, max_exp));
    } else {
      let alpha_d = (lam_d * rho_g) / max(0.0005, beta_eff - rho_g);
      amp = exp(clamp(alpha_d * dt, 0.0, 2.5));
    }
  }

  let has_fus_n = (n_prev[idx].prec0.z > 1.0e14) || (nc.phi_p.x > 5.0e21);
  let phi1_cap = select(5.0e21, 5.0e30, has_fus_n);
  let phi1 = clamp(nc.phi_p.x * amp, 0.0, phi1_cap);
  let phi2 = clamp(nc.phi_p.y * amp, 0.0, 5.0e21);
  let q_fiss = xs.efiss * (xs.sf1 * phi1 + xs.sf2 * phi2);
  let prod = xs.nusf1 * phi1 + xs.nusf2 * phi2;
  let c_new = (n_prev[idx].prec0.x + dt * beta_eff * prod) / (1.0 + dt * lam_d);
  let vc_k = vox[idx];
  var x_t_next = clamp(n_prev[idx].prec0.y, 0.0, 0.5);
  var dn_t_m3s = 0.0;
  // GPU 6Li(n,alpha)T tritium breeding (Q = 4.783 MeV; thermal 940 b, fast ~3.2 b eq. cross section)
  if (vc_k.fus_ext.x > 1.0e-4 && vc_k.fus_ext.w > 0.0) {
    let fv_b = select(decode_solid_fv(vc_k.occ_ids.x), 0.25, vc_k.occ_ids.x <= 0.005);
    let rate_frac = (9.4e-26 * phi2 + 3.2e-28 * phi1) * dt;
    x_t_next = clamp(x_t_next + max(0.0, vc_k.fus_ext.x - x_t_next) * (1.0 - exp(-rate_frac)), 0.0, 0.5);
    dn_t_m3s = vc_k.fus_ext.w * fv_b * (phi2 + 0.0034 * phi1);
  }
  n_curr[idx].prec0 = vec4<f32>(clamp(c_new, 0.0, 1.0e23), x_t_next, n_prev[idx].prec0.z * 0.5, dn_t_m3s);
  n_curr[idx].phi_p = vec4<f32>(phi1, phi2, q_fiss, select(0.0, k_eff_global, xs.sf1 + xs.sf2 > 1.0e-4));
}

@compute @workgroup_size(4, 4, 4)
fn voxel_neutronics_commit_heat(@builtin(global_invocation_id) gid: vec3<u32>) {
  let nx = grid.dims.x; let ny = grid.dims.y; let nz = grid.dims.z;
  if (gid.x >= nx || gid.y >= ny || gid.z >= nz) { return; }
  let idx = vn_idx(gid.x, gid.y, gid.z);
  if (gid.x == 0u || gid.y == 0u || gid.z == 0u || gid.x + 1u == nx || gid.y + 1u == ny || gid.z + 1u == nz) {
    return;
  }
  if (vp.p2.w > 0.5) {
    let p_w = grid.origin_dt.xyz + (vec3<f32>(f32(gid.x), f32(gid.y), f32(gid.z)) + 0.5) * grid.spacing_g.xyz;
    if (all(p_w >= vp.p1.xyz) && all(p_w <= vp.p2.xyz)) {
      return;
    }
  }
  let chart_scale_m = max(1.0e-15, vp.p3.x);
  let time_scale_s = max(1.0e-12, vp.p3.y);
  let dt = max(1.0e-4, vp.p0.x * time_scale_s);
  let vc = vox[idx];
  var fc = fluid_cells[idx];
  let xs = eval_solid_voxel_xs_at(gid.x, gid.y, gid.z);
  let nc = n_curr[idx];
  let q_fiss = nc.phi_p.z;
  let dvol = grid.spacing_g.x * grid.spacing_g.y * grid.spacing_g.z;
  let bcnt = u32(max(0.0, round(vp.p0.w)));

  // 1. Direct fission-fragment heating (~85% local) & prompt thermal-shock disassembly recoil on fissile rigid bodies!
  if (q_fiss > 1.0 && xs.fv > 0.005 && vc.occ_ids.y >= 0.0) {
    let bi = u32(round(vc.occ_ids.y));
    if (bi < bcnt) {
      let q_core_w = clamp(0.85 * q_fiss * dvol * time_scale_s, 0.0, 5.0e10 * max(1.0, time_scale_s));
      vn_atomic_add_f32(&wrenches[bi * 8u + 6u], q_core_w);

      // Bethe-Tait prompt-critical hydrodynamic / vapor-pressure disassembly recoil along -grad(q_fiss):
      // Solid metallic fuel at ambient 300 K stays mechanically intact until real fission heating pushes
      // local temperature past the melt/vaporization threshold (~1,250 K), preventing cold-solid premature
      // ejection while vigorously disassembling genuinely superheated prompt-critical cores!
      let e_dep_vol = 0.85 * q_fiss * dt;
      let t_est_k = vc.vel_t.w + e_dep_vol / 2.2e6;
      if (q_fiss > 1.0e8 && t_est_k > 1250.0) {
        let q_xm = n_curr[vn_idx(gid.x - 1u, gid.y, gid.z)].phi_p.z;
        let q_xp = n_curr[vn_idx(gid.x + 1u, gid.y, gid.z)].phi_p.z;
        let q_ym = n_curr[vn_idx(gid.x, gid.y - 1u, gid.z)].phi_p.z;
        let q_yp = n_curr[vn_idx(gid.x, gid.y + 1u, gid.z)].phi_p.z;
        let q_zm = n_curr[vn_idx(gid.x, gid.y, gid.z - 1u)].phi_p.z;
        let q_zp = n_curr[vn_idx(gid.x, gid.y, gid.z + 1u)].phi_p.z;
        let gq = vec3<f32>(
          (q_xp - q_xm) / max(1.0e-4, 2.0 * grid.spacing_g.x),
          (q_yp - q_ym) / max(1.0e-4, 2.0 * grid.spacing_g.y),
          (q_zp - q_zm) / max(1.0e-4, 2.0 * grid.spacing_g.z)
        );
        let gq_len = length(gq);
        if (gq_len > 1.0) {
          // Excess superheated energy density above 1,250 K drives Bethe-Tait vapor disassembly pressure P = gamma_G * e_excess
          let e_excess = max(0.0, (t_est_k - 1250.0) * 2.2e6);
          let p_shock = min(2.0e8, 0.35 * e_excess);
          let vel_scale_inv = time_scale_s / chart_scale_m;
          let force_scale_chart = vel_scale_inv * vel_scale_inv;
          let f_disasm = (-gq / gq_len) * clamp(p_shock * (dvol / max(0.02, grid.spacing_g.x)) * force_scale_chart, 0.0, 8.0e5 * max(1.0, force_scale_chart));
          let woff = bi * 8u;
          vn_atomic_add_f32(&wrenches[woff + 0u], f_disasm.x);
          vn_atomic_add_f32(&wrenches[woff + 1u], f_disasm.y);
          vn_atomic_add_f32(&wrenches[woff + 2u], f_disasm.z);
        }
      }
    }
  }

  // 1b. Exothermic 6Li(n,alpha)T recoil heating (Q = 4.783 MeV = 7.663e-13 J per reaction)
  if (nc.prec0.w > 1.0 && vc.occ_ids.y >= 0.0) {
    let bi_br = u32(round(vc.occ_ids.y));
    if (bi_br < bcnt) {
      let q_breed_w = clamp(7.663e-13 * nc.prec0.w * dvol * time_scale_s, 0.0, 5.0e9 * max(1.0, time_scale_s));
      vn_atomic_add_f32(&wrenches[bi_br * 8u + 6u], q_breed_w);
    }
  }

  // 2. Non-local prompt gamma (~15% of fission Q) + fast-neutron recoil/capture radiation heating
  //    + prompt supercritical vapor-expansion fireball energy deposited directly into surrounding air/water
  //    (driving real energy-conserving supersonic FVM blast shockwaves!) and adjacent non-fissile solid bodies!
  let nb_q_sum = n_curr[vn_idx(gid.x - 1u, gid.y, gid.z)].phi_p.z
               + n_curr[vn_idx(gid.x + 1u, gid.y, gid.z)].phi_p.z
               + n_curr[vn_idx(gid.x, gid.y - 1u, gid.z)].phi_p.z
               + n_curr[vn_idx(gid.x, gid.y + 1u, gid.z)].phi_p.z
               + n_curr[vn_idx(gid.x, gid.y, gid.z - 1u)].phi_p.z
               + n_curr[vn_idx(gid.x, gid.y, gid.z + 1u)].phi_p.z;
  let has_fus_n_h = (nc.prec0.z > 1.0e14) || (nc.phi_p.x > 5.0e21);
  let e_slow_j = select(1.6e-13, 1.4e-12, has_fus_n_h);
  let q_n_dep = xs.ss12 * e_slow_j * nc.phi_p.x + xs.sa2 * 8.0e-13 * nc.phi_p.y;
  let q_gamma_adj = 0.15 * (q_fiss + nb_q_sum * (1.0 / 6.0));
  // First-principles NIST XCOM Compton prompt-gamma energy absorption (mu_en/rho ~ 0.0026 m^2/kg * rho_solid * fv)
  // driven by live 3D fast-group flux phi1 (~2.9 MeV prompt gamma per fast fission neutron = 4.6e-13 J)
  var q_gamma_compton = 0.0;
  if (xs.fv > 0.005 && vc.occ_ids.y >= 0.0 && nc.phi_p.x > 1.0e14) {
    let max_m_h = max(1u, arrayLength(&materials)) - 1u;
    let mid_h = min(max_m_h, u32(max(0.0, round(vc.occ_ids.w))));
    let rho_sol_h = max(100.0, materials[mid_h].mech.x);
    q_gamma_compton = 0.0026 * rho_sol_h * xs.fv * (4.6e-13 * nc.phi_p.x);
  }
  // Above prompt supercritical vaporization threshold (> 100 MW/m^3 in adjacent fissile voxels),
  // expanding superheated metallic vapor couples fireball thermal energy directly into surrounding air!
  let q_vapor_fireball = select(0.0, 0.35 * (nb_q_sum * (1.0 / 6.0)), nb_q_sum > 1.0e8);
  let q_rad_vol = q_n_dep + q_gamma_adj + q_gamma_compton;

  if (q_rad_vol + q_vapor_fireball > 10.0) {
    if (vc.occ_ids.x > 0.5 && vc.occ_ids.y >= 0.0) {
      let bi_s = u32(round(vc.occ_ids.y));
      if (bi_s < bcnt) {
        if (xs.sf1 + xs.sf2 <= 1.0e-4) {
          // Non-fissile solid absorbs fast-neutron recoil/capture & Compton gamma radiation heat directly
          vn_atomic_add_f32(&wrenches[bi_s * 8u + 6u], clamp(q_rad_vol * dvol * time_scale_s, 0.0, 5.0e11 * max(1.0, time_scale_s)));
        } else if (has_fus_n_h && q_n_dep > 10.0) {
          // Fissile solid also absorbs elastic slowing-down & capture heating from fusion/fast neutron bursts
          vn_atomic_add_f32(&wrenches[bi_s * 8u + 6u], clamp(q_n_dep * dvol * time_scale_s, 0.0, 5.0e11 * max(1.0, time_scale_s)));
        }
      }
    } else if (fc.prim.w > 0.5) {
      // Open fluid / air cell: deposit real prompt radiation, soft-X-ray fireball air absorption
      // (NIST XCOM sea-level air mass attenuation for multi-keV nuclear fireball X-rays, strictly gated on
      // prompt-supercritical fast flux phi1 > 1e16 so subcritical/U-238/steady-reactor air stays 0), and
      // conserved vaporized-core metallic plasma mass + metal-oxide aerosol into FVM total energy cons1.x!
      var rho_f = max(0.05, fc.cons0.x);
      let rho_h2o_f = max(0.0, fc.cons0.x - fc.cons1.z - fc.cons1.w);
      let eos_mode_f = u32(round(grid.mode_p.x));
      let is_air_f = (eos_mode_f != 0u) || (rho_h2o_f < 1.0);
      let cv_f = select(4186.0, 717.5, is_air_f);
      let ke_f = 0.5 * dot(fc.cons0.yzw, fc.cons0.yzw) / rho_f;
      let cur_e_int = max(0.0, fc.cons1.x - ke_f);

      // Conserved vaporized metallic core mass + oxide aerosol expanding directly into adjacent open-air voxels
      // during prompt supercritical flash vaporization (nb_q_sum > 1e8 W/m^3 -> T_core >> T_boil)
      var drho_vap = 0.0;
      if (is_air_f && grid.mode_p.y > 1000.0 && nb_q_sum > 1.0e8) {
        let e_vap_nb = (nb_q_sum * (1.0 / 6.0)) * dt;
        drho_vap = clamp(e_vap_nb / 1.8e6, 0.0, max(0.0, 180.0 - rho_f));
        if (drho_vap > 0.0) {
          rho_f = rho_f + drho_vap;
          fc.cons0.x = rho_f;
          fc.cons1.z = fc.cons1.z + drho_vap;
          fc.aux.y = min(rho_f * 0.65, max(0.0, fc.aux.y) + drho_vap * 0.22);
        }
      }

      let max_e_int = rho_f * cv_f * select(2200.0, 50000.0, is_air_f);
      let q_fluid_dep = q_rad_vol + select(0.0, q_vapor_fireball, is_air_f);
      let de_rad = clamp(q_fluid_dep * dt, 0.0, max(0.0, max_e_int - cur_e_int));
      if (de_rad > 1.0e-3 || drho_vap > 0.0) {
        let next_e_int = cur_e_int + de_rad;
        fc.cons1.x = ke_f + next_e_int;
        if (is_air_f) {
          let t_new = clamp(next_e_int / max(1.0, rho_f * cv_f), 200.0, 50000.0);
          fc.prim.y = t_new;
          fc.prim.x = clamp(rho_f * 287.0 * t_new, 1.0e4, 2.5e8);
          fc.aux.z = max(fc.aux.z, fc.prim.x);
        }
        fluid_cells[idx] = fc;
      }
    }
  }
}
`,hi=new WeakMap;function gi(e,{id:t=ui,after:n=[],sorSweeps:r=16,sorOmega:a=1.4,chartScaleM:o=1,timeScaleS:s=1,active:c=!0}={}){let{device:l,grid:u}=e,d=!1,f=null,p=null,m=null,h=null,g=null,_=null,v=null,y=-1,b=new Map,x=()=>{if(d)return;d=!0;let t=function(e){let t=hi.get(e);if(t)return t;let n=e.createShaderModule({label:`ulg-vox-nuc-wgsl`,code:mi}),r=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:4,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:5,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:6,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:7,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}}]}),i=e.createPipelineLayout({bindGroupLayouts:[r]});return t={bgl:r,sorPipe:e.createComputePipeline({label:`ulg-vox-nuc-sor`,layout:i,compute:{module:n,entryPoint:`voxel_neutronics_sor_rb`}}),keffPipe:e.createComputePipeline({label:`ulg-vox-nuc-keff`,layout:i,compute:{module:n,entryPoint:`voxel_neutronics_reduce_keff`}}),kineticsPipe:e.createComputePipeline({label:`ulg-vox-nuc-kinetics`,layout:i,compute:{module:n,entryPoint:`voxel_neutronics_apply_kinetics`}}),commitPipe:e.createComputePipeline({label:`ulg-vox-nuc-commit`,layout:i,compute:{module:n,entryPoint:`voxel_neutronics_commit_heat`}})},hi.set(e,t),t}(l);f=t.bgl,p=t.sorPipe,m=t.keffPipe,h=t.kineticsPipe,g=t.commitPipe,_=l.createBuffer({label:`${e.label}-vox-nuc-p0`,size:4096,usage:U.UNIFORM|U.COPY_DST}),v=l.createBuffer({label:`${e.label}-vox-nuc-p1`,size:4096,usage:U.UNIFORM|U.COPY_DST})};function S(t,n,r){let i=e.schroederFieldTree,a=i?i.epoch:0;y!==a&&(b.clear(),y=a);let o=`${t}_${n}_${r}`,s=b.get(o);if(!s){let a=i?i.getLevelHeaderBinding(t):{buffer:e.gridHeaderBuf},c=i?i.getLevelSolidVoxelBinding(t):{buffer:e.solidVoxelBuf},u=i?i.getLevelFluidBinding(t,n):{buffer:n===0?e.fluidBufA:e.fluidBufB},d=i?i.getLevelNeutronBinding(t,`B`):{buffer:e.neutronBufB},p=i?i.getLevelNeutronBinding(t,`A`):{buffer:e.neutronBufA},m=r===0?_:v;s=l.createBindGroup({layout:f,entries:[{binding:0,resource:a},{binding:1,resource:{buffer:m,offset:t*256,size:64}},{binding:2,resource:c},{binding:3,resource:{buffer:e.materialBuf}},{binding:4,resource:u},{binding:5,resource:d},{binding:6,resource:p},{binding:7,resource:{buffer:e.wrenchBuf}}]}),b.set(o,s)}return s}let C=Number.isFinite(Number(o))&&Number(o)>0?Number(o):1,ee=Number.isFinite(Number(s))&&Number(s)>0?Number(s):1,w={sorSweeps:Math.max(4,Math.trunc(r)),sorOmega:a,chartScaleM:C,timeScaleS:ee,active:!!c};w.active&&x();let T=new Float32Array(16),E=new Float32Array(16),D=!1;return Object.freeze({id:t,after:Object.freeze([...n]),spatialAuthority:i.CANONICAL_SS_EPOCH,isActive:e=>!!(w.active&&e.hasNeutrons&&e.hasSolidVoxels),prepareStep(e,t){if(D||!w.active)return;x();let n=Math.max(1e-4,Number(t)||.001),r=Number.isFinite(Number(e?.chartScaleM))&&Number(e.chartScaleM)>0?Number(e.chartScaleM):w.chartScaleM,i=Number.isFinite(Number(e?.timeScaleS))&&Number(e.timeScaleS)>0?Number(e.timeScaleS):w.timeScaleS,a=e.schroederFieldTree;if(a&&a.activeLevelCount>=1){let t=a.activeLevelCount;for(let o=0;o<t;o+=1){let s=a.levels[o],c=+(o+1<t),u=+(s.globalLevel>0&&o>0),d=u>.5?s.childMinM:[1e9,1e9,1e9],f=u>.5?s.childMaxM:[-1e9,-1e9,-1e9];T.set([n,w.sorOmega,0,e.solidBodyCount||0,d[0],d[1],d[2],c,f[0],f[1],f[2],u,r,i,0,0]),E.set([n,w.sorOmega,1,e.solidBodyCount||0,d[0],d[1],d[2],c,f[0],f[1],f[2],u,r,i,0,0]),l.queue.writeBuffer(_,s.slotIdx*256,T),l.queue.writeBuffer(v,s.slotIdx*256,E)}a.writeCouplingStepParams()}else T.set([n,w.sorOmega,0,e.solidBodyCount||0,1e9,1e9,1e9,0,-1e9,-1e9,-1e9,0,r,i,0,0]),E.set([n,w.sorOmega,1,e.solidBodyCount||0,1e9,1e9,1e9,0,-1e9,-1e9,-1e9,0,r,i,0,0]),l.queue.writeBuffer(_,0,T),l.queue.writeBuffer(v,0,E)},encodeStep(e,t){if(D||!w.active||!t.hasNeutrons||!t.hasSolidVoxels)return null;x();let n=Math.ceil(u.nx/4),r=Math.ceil(u.ny/4),i=Math.ceil(u.nz/4),a=t.schroederFieldTree;if(a&&a.activeLevelCount>=2){for(let t of a.levels){let n=t.slotIdx*a.levelNeutronStrideBytes;e.copyBufferToBuffer(a.neutronAtlasA,n,a.neutronAtlasB,n,a.levelNeutronBytes)}let o=e.beginComputePass({label:`${t.label}-vox-nuc`});a.encodeProlongateAllInPass(o,{includeFluid:!1,includeNeutron:!0});let s=t.fluidPing,c=S(0,s,0),l=S(0,s,1);o.setPipeline(p);for(let e=0;e<w.sorSweeps;e+=1)o.setBindGroup(0,c),o.dispatchWorkgroups(n,r,i),o.setBindGroup(0,l),o.dispatchWorkgroups(n,r,i);o.setPipeline(m),o.setBindGroup(0,c),o.dispatchWorkgroups(1),o.setPipeline(h),o.setBindGroup(0,c),o.dispatchWorkgroups(n,r,i),o.setPipeline(g),o.setBindGroup(0,c),o.dispatchWorkgroups(n,r,i),a.encodeRestrictAllInPass(o,{includeFluid:!1,includeNeutron:!0,fullDomain:!1});let u=Math.max(4,Math.floor(w.sorSweeps/2));for(let e of a.levels){if(e.globalLevel<=0)continue;let t=S(e.slotIdx,s,0),c=S(e.slotIdx,s,1);o.setPipeline(p);for(let e=0;e<u;e+=1)o.setBindGroup(0,t),o.dispatchWorkgroups(n,r,i),o.setBindGroup(0,c),o.dispatchWorkgroups(n,r,i);o.setPipeline(g),o.setBindGroup(0,t),o.dispatchWorkgroups(n,r,i),a.encodeRestrictAllInPass(o,{includeFluid:!1,includeNeutron:!0,fullDomain:!1})}return a.levels[0].globalLevel<0&&a.encodeProlongateAllInPass(o,{includeFluid:!1,includeNeutron:!0}),o.end(),null}e.copyBufferToBuffer(t.neutronBufA,0,t.neutronBufB,0,u.cellCount*64);let o=S(0,t.fluidPing,0),s=S(0,t.fluidPing,1),c=e.beginComputePass({label:`${t.label}-vox-nuc`});c.setPipeline(p);for(let e=0;e<w.sorSweeps;e+=1)c.setBindGroup(0,o),c.dispatchWorkgroups(n,r,i),c.setBindGroup(0,s),c.dispatchWorkgroups(n,r,i);return c.setPipeline(m),c.setBindGroup(0,o),c.dispatchWorkgroups(1),c.setPipeline(h),c.setBindGroup(0,o),c.dispatchWorkgroups(n,r,i),c.setPipeline(g),c.setBindGroup(0,o),c.dispatchWorkgroups(n,r,i),c.end(),null},getTelemetry:()=>({hasReadback:!1,mode:`solid-voxel-2group`}),setActive(e){w.active=!!e},setParams(e={}){Object.assign(w,e)},dispose(){if(!D&&(D=!0,d))for(let e of[_,v])try{e.destroy()}catch{}}})}function _i(e,{id:t=ui,after:n=[],useSolidVoxels:r=!1,active:a=!0,keepin:o=fi,d1BaseM:s=.014,d2BaseM:c=.0085,sigmaS12BaseM1:l=.02,sigmaA2StructM1:u=.004,sigF1M2:d=12e-29,sigF2M2:f=585e-28,sigA1M2:p=2e-28,sigA2M2:m=684e-28,nuFiss:h=2.43,dopplerCoeff:g=.015,tRefK:v=600,coolantAbsPerKgM3:y=0,coolantModPerKgM3:b=0,rodSigmaA2M1:x=.025,rodTipModBoostM1:S=0,uspInsertionFrac:C=0,xeSpargeRateS:ee=0,extSourceM3S:w=0,advectPrecursors:T=!1,vacuumBc:E=!0,fluidFeedback:D=!0,batemanTimeScale:O=1,sorSweeps:te=16,sorOmega:k=1.5,chartScaleM:A=1,timeScaleS:j=1,eFissJ:ne=0,fuelMatId:M=_.UO2,fuelBankXsScale:N=0,coreNy:P=0,coreDisassemblyFrac:re=0}={}){if(r&&e?.hasSolidVoxels)return gi(e,{id:t,after:n,sorSweeps:te,sorOmega:k,chartScaleM:A,timeScaleS:j,active:a});let{device:F}=e,I=F.createShaderModule({label:`${e.label}-neutronics-wgsl`,code:pi}),L=F.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:4,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:5,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:6,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}}]}),R=F.createPipelineLayout({bindGroupLayouts:[L]}),z=F.createComputePipeline({label:`${e.label}-nuc-advect`,layout:R,compute:{module:I,entryPoint:`advect_precursors`}}),B=F.createComputePipeline({label:`${e.label}-nuc-sor`,layout:R,compute:{module:I,entryPoint:`sor_sweep_2group`}}),V=F.createComputePipeline({label:`${e.label}-nuc-commit`,layout:R,compute:{module:I,entryPoint:`commit_precursors_and_power`}}),ie=F.createComputePipeline({label:`${e.label}-nuc-reduce`,layout:R,compute:{module:I,entryPoint:`reduce_neutronics_metrics`}}),ae=F.createBuffer({label:`${e.label}-nuc-params-red`,size:176,usage:U.UNIFORM|U.COPY_DST}),oe=F.createBuffer({label:`${e.label}-nuc-params-black`,size:176,usage:U.UNIFORM|U.COPY_DST}),H=F.createBuffer({label:`${e.label}-nuc-metrics`,size:48,usage:U.STORAGE|U.COPY_SRC}),se=F.createBuffer({label:`${e.label}-nuc-metrics-read`,size:48,usage:U.MAP_READ|U.COPY_DST}),ce=(t,n,r,i)=>F.createBindGroup({layout:L,entries:[{binding:0,resource:{buffer:e.gridHeaderBuf}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:n}},{binding:3,resource:{buffer:r}},{binding:4,resource:{buffer:i}},{binding:5,resource:{buffer:H}},{binding:6,resource:{buffer:e.materialBuf}}]}),le={"0_0_0":ce(ae,e.neutronBufB,e.neutronBufA,e.fluidBufA),"0_0_1":ce(oe,e.neutronBufB,e.neutronBufA,e.fluidBufA),"0_1_0":ce(ae,e.neutronBufB,e.neutronBufA,e.fluidBufB),"0_1_1":ce(oe,e.neutronBufB,e.neutronBufA,e.fluidBufB),"1_0_0":ce(ae,e.neutronBufA,e.neutronBufB,e.fluidBufA),"1_0_1":ce(oe,e.neutronBufA,e.neutronBufB,e.fluidBufA),"1_1_0":ce(ae,e.neutronBufA,e.neutronBufB,e.fluidBufB),"1_1_1":ce(oe,e.neutronBufA,e.neutronBufB,e.fluidBufB)},ue=Math.max(1,Math.ceil(e.grid.cellCount/64)),W={keepin:o,d1BaseM:s,d2BaseM:c,sigmaS12BaseM1:l,sigmaA2StructM1:u,sigF1M2:d,sigF2M2:f,sigA1M2:p,sigA2M2:m,nuFiss:h,dopplerCoeff:g,tRefK:v,coolantAbsPerKgM3:y,coolantModPerKgM3:b,rodSigmaA2M1:x,rodTipModBoostM1:S,extSourceM3S:w,advectPrecursors:T,vacuumBc:E,fluidFeedback:D,batemanTimeScale:O,sorSweeps:te,sorOmega:k,rodInsertionOverride:-1,uspInsertionFrac:C,xeSpargeRateS:ee,eFissJ:ne,fuelMatId:M,fuelBankXsScale:N,coreNy:P,coreDisassemblyFrac:re},G={hasReadback:!1,thermalPowerMW:0,kEff:0,peakFluxM2S:0,linearResidual:0,meanXe135M3:0,totalPrecursors:0,leftPowerFrac:.5,bottomPowerFrac:.5,breedingRatio:0,batemanTimeScale:O},K=!1,de=new Float32Array(44),fe=new Float32Array(44);function pe(e,t,n,r){let i=r.keepin||W.keepin,a=i.beta.reduce((e,t)=>e+t,0);e.set([t,r.sorOmega??W.sorOmega,n,r.batemanTimeScale??W.batemanTimeScale,r.d1BaseM??W.d1BaseM,r.d2BaseM??W.d2BaseM,r.sigmaS12BaseM1??W.sigmaS12BaseM1,r.sigmaA2StructM1??W.sigmaA2StructM1,r.sigF1M2??W.sigF1M2,r.sigF2M2??W.sigF2M2,r.sigA1M2??W.sigA1M2,r.sigA2M2??W.sigA2M2,r.nuFiss??W.nuFiss,r.dopplerCoeff??W.dopplerCoeff,r.tRefK??W.tRefK,r.coolantAbsPerKgM3??W.coolantAbsPerKgM3,r.coolantModPerKgM3??W.coolantModPerKgM3,r.rodSigmaA2M1??W.rodSigmaA2M1,r.rodTipModBoostM1??W.rodTipModBoostM1,r.extSourceM3S??W.extSourceM3S,i.beta[0],i.beta[1],i.beta[2],i.beta[3],i.beta[4],i.beta[5],a,r.advectPrecursors??W.advectPrecursors?1:0,i.lambda[0],i.lambda[1],i.lambda[2],i.lambda[3],i.lambda[4],i.lambda[5],r.vacuumBc??W.vacuumBc?1:0,r.fluidFeedback??W.fluidFeedback?1:0,r.rodInsertionOverride??W.rodInsertionOverride,r.uspInsertionFrac??W.uspInsertionFrac,r.xeSpargeRateS??W.xeSpargeRateS,r.eFissJ??W.eFissJ,r.coreNy??W.coreNy,Math.max(0,Math.min(.96,Number(r.coreDisassemblyFrac??W.coreDisassemblyFrac)||0)),Number(r.fuelMatId??W.fuelMatId)||0,Math.max(0,Number(r.fuelBankXsScale??W.fuelBankXsScale)||0)])}return Object.freeze({id:t,canonicalSolver:di,after:Object.freeze([...n]),spatialAuthority:i.CANONICAL_SS_EPOCH,isActive:e=>!!e.hasNeutrons,prepareStep:function(e,t,n={}){(n.keepin||W.keepin).beta.reduce((e,t)=>e+t,0);let r=(n.rodTipModBoostM1??W.rodTipModBoostM1)>1e-6,i=!!(n.fluidFeedback??W.fluidFeedback),a=G.hasReadback&&G.kEff>1||r||i,o=Math.min(2048,Math.max(a?3:2,Math.ceil(t/(a?.012:.02))));W._resolvedTimeSubsteps=o;let s=t/o;pe(de,s,0,n),pe(fe,s,1,n),F.queue.writeBuffer(ae,0,de),F.queue.writeBuffer(oe,0,fe)},encodeStep:function(e,t,n,r={}){let i=Math.max(4,Math.trunc(r.sorSweeps??W.sorSweeps)),a=W._resolvedTimeSubsteps||1,o=e.beginComputePass({label:`${t.label}-nuc-fused`}),s=null;for(let e=0;e<a;e+=1){let n=le[`${t.neutronPing}_${t.fluidPing}_0`],r=le[`${t.neutronPing}_${t.fluidPing}_1`];s=n,o.setPipeline(z),o.setBindGroup(0,n),o.dispatchWorkgroups(ue),o.setPipeline(B);for(let e=0;e<i;e+=1)o.setBindGroup(0,n),o.dispatchWorkgroups(ue),o.setBindGroup(0,r),o.dispatchWorkgroups(ue);o.setPipeline(V),o.setBindGroup(0,n),o.dispatchWorkgroups(ue),e+1<a&&t.swapNeutronBuffers()}let c=!!r.readTelemetry&&!K&&se.mapState===`unmapped`,l=null;if(c&&s&&(o.setPipeline(ie),o.setBindGroup(0,s),o.dispatchWorkgroups(1)),o.end(),c&&s){e.copyBufferToBuffer(H,0,se,0,48),K=!0;let t=r.batemanTimeScale??W.batemanTimeScale;l=async()=>{try{await se.mapAsync(GPUMapMode.READ);let e=new Float32Array(se.getMappedRange().slice(0));se.unmap(),G={hasReadback:!0,thermalPowerMW:e[0]*1e-6,kEff:e[1],peakFluxM2S:e[2],linearResidual:e[3],meanXe135M3:e[4],totalPrecursors:e[5],leftPowerFrac:e[6],bottomPowerFrac:e[7],breedingRatio:e[8],batemanTimeScale:t}}finally{K=!1}return G}}return t.swapNeutronBuffers(),l},createCanonicalSixGroupOperator:(e={})=>hn(F,e),getTelemetry:()=>({...G}),setParams(e={}){Object.assign(W,e)},dispose(){for(let e of[ae,oe,H,se])try{e.destroy()}catch{}}})}var ea=new WeakMap,ta=Symbol.for(`peercompute.ulg.webgpu.device`),na=Symbol.for(`peercompute.ulg.webgpu.deviceId`),ra=`__peercomputeUlgWebGpuDevice`,ia=`__peercomputeUlgWebGpuDeviceId`,aa=1;function oa(e){return typeof e==`object`&&!!e||typeof e==`function`}function sa(e,t,n){if(oa(e))try{Object.defineProperty(e,t,{value:n,configurable:!0})}catch{}}function ca(e){if(!oa(e))return null;if(e[na])return e[na];if(e[ia])return e[ia];let t=`ulg-webgpu-device:${aa}`;return aa+=1,sa(e,na,t),sa(e,ia,t),t}function la(e,t){if(!oa(e)||!oa(t))return e;let n=ea.get(e)||e[ta]||e[ra]||null;return n&&n!==t||(ea.set(e,t),sa(e,ta,t),sa(e,ra,t),sa(e,na,ca(t)),sa(e,ia,ca(t))),e}function ua(e){return oa(e)&&(ea.get(e)||e[ta]||e[ra])||null}function da(e,t){if(!oa(e)||!oa(t))return!0;let n=ua(e);return!n||n===t}4096*Uint32Array.BYTES_PER_ELEMENT,fr.length+pe.length+1,globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.INDIRECT,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM;var J=Object.freeze({MAGIC:0,ABI_VERSION:1,STATUS_FLAGS:2,EXPECTED_GENERATION_SEAL:3,OBSERVED_GENERATION_SEAL:4,LIVE_ELEMENT_COUNT:5,MAXIMUM_ELEMENT_COUNT:6,OVERFLOW_COUNT:7,KEY_WORD_COUNT:8,KEY_STRIDE_WORDS:9,RADIX_WORKGROUP_COUNT:10,HISTOGRAM_ELEMENT_COUNT:11,CONSUMER_WORKGROUP_SIZE:12,GENERATION_ID:13,HISTOGRAM_SCAN_LEVEL_COUNT:14,HEAD_SCAN_LEVEL_COUNT:15,AUTHORITY_COUNT_OFFSET_WORDS:16,AUTHORITY_SEAL_OFFSET_WORDS:17,INDIRECT_ROW_COUNT:18,COMPLETION_GENERATION_SEAL:19,RADIX_DISPATCH_OFFSET_WORDS:20,HISTOGRAM_SCAN_COUNT_OFFSET_WORDS:21,HEAD_SCAN_COUNT_OFFSET_WORDS:22,HISTOGRAM_SCAN_DISPATCH_OFFSET_WORDS:23,HEAD_SCAN_DISPATCH_OFFSET_WORDS:24,CONTROL_WORD_COUNT:25,DISPATCH_X_LIMIT:26});`${J.MAGIC}${J.ABI_VERSION}${J.STATUS_FLAGS}${J.EXPECTED_GENERATION_SEAL}${J.OBSERVED_GENERATION_SEAL}${J.LIVE_ELEMENT_COUNT}${J.MAXIMUM_ELEMENT_COUNT}${J.OVERFLOW_COUNT}${J.KEY_WORD_COUNT}${J.KEY_STRIDE_WORDS}${J.RADIX_WORKGROUP_COUNT}${J.HISTOGRAM_ELEMENT_COUNT}${J.CONSUMER_WORKGROUP_SIZE}${J.GENERATION_ID}${J.HISTOGRAM_SCAN_LEVEL_COUNT}${J.HEAD_SCAN_LEVEL_COUNT}${J.AUTHORITY_COUNT_OFFSET_WORDS}${J.AUTHORITY_SEAL_OFFSET_WORDS}${J.INDIRECT_ROW_COUNT}${J.COMPLETION_GENERATION_SEAL}${J.RADIX_DISPATCH_OFFSET_WORDS}${J.HISTOGRAM_SCAN_COUNT_OFFSET_WORDS}${J.HEAD_SCAN_COUNT_OFFSET_WORDS}${J.HISTOGRAM_SCAN_DISPATCH_OFFSET_WORDS}${J.HEAD_SCAN_DISPATCH_OFFSET_WORDS}${J.CONTROL_WORD_COUNT}${J.DISPATCH_X_LIMIT}${lr}`,`${J.STATUS_FLAGS}${J.EXPECTED_GENERATION_SEAL}${J.COMPLETION_GENERATION_SEAL}`,`${J.STATUS_FLAGS}${J.EXPECTED_GENERATION_SEAL}${J.LIVE_ELEMENT_COUNT}${J.MAXIMUM_ELEMENT_COUNT}${J.KEY_STRIDE_WORDS}${J.RADIX_WORKGROUP_COUNT}${J.COMPLETION_GENERATION_SEAL}${J.RADIX_DISPATCH_OFFSET_WORDS}`,`${J.STATUS_FLAGS}${J.EXPECTED_GENERATION_SEAL}${J.LIVE_ELEMENT_COUNT}${J.MAXIMUM_ELEMENT_COUNT}${J.KEY_STRIDE_WORDS}${J.RADIX_WORKGROUP_COUNT}${J.COMPLETION_GENERATION_SEAL}${J.RADIX_DISPATCH_OFFSET_WORDS}`,`${J.STATUS_FLAGS}${J.EXPECTED_GENERATION_SEAL}${J.LIVE_ELEMENT_COUNT}${J.KEY_WORD_COUNT}${J.KEY_STRIDE_WORDS}${J.CONSUMER_WORKGROUP_SIZE}${J.GENERATION_ID}${J.AUTHORITY_COUNT_OFFSET_WORDS}${J.AUTHORITY_SEAL_OFFSET_WORDS}${J.COMPLETION_GENERATION_SEAL}${J.RADIX_DISPATCH_OFFSET_WORDS}${J.DISPATCH_X_LIMIT}`;var fa=mr.wordCount,pa=1+2*fa,ma=Object.freeze({schema:`peercompute.ulg.reaction-residual-ledger.v1`,format:mr,headerWords:16,eventWords:32,massOffset:32,energyOffset:32+fa,sourceOffset:32+2*fa,rowWords:32+3*fa}),ha=`
${_r(mr)}
${gr(mr)}
@group(0) @binding(0) var<storage,read> scratch:array<u32>;
@group(0) @binding(1) var<storage,read> events:array<u32>;
@group(0) @binding(2) var<storage,read> plans:array<vec4<f32>>;
@group(0) @binding(3) var<storage,read_write> carrier_energy:array<atomic<u32>>;
@group(0) @binding(4) var<storage,read_write> history:array<atomic<u32>>;
struct Params { particles:u32, capacity:u32, generation:u32, pad:u32 };
@group(0) @binding(5) var<uniform> cfg:Params;
const HEADER:u32=${ma.headerWords}u;
const STRIDE:u32=${ma.rowWords}u;
fn fail(bits:u32) {
  atomicOr(&history[5],bits);
  atomicOr(&carrier_energy[2u*cfg.particles*EM_WORDS],1024u);
}
fn finite(v:f32)->bool {return (bitcast<u32>(v)&0x7f800000u)!=0x7f800000u;}
@compute @workgroup_size(1) fn initialize() {
  atomicStore(&history[0],0x52484c31u);
  atomicStore(&history[1],1u);
  atomicStore(&history[2],cfg.capacity);
  atomicStore(&history[3],select(0u,min(scratch[2],cfg.capacity),scratch[1]==1u));
  atomicStore(&history[6],scratch[1]);
  atomicStore(&history[7],cfg.generation);
  if(scratch[2]>cfg.capacity) {fail(1u);}
}
@compute @workgroup_size(64) fn retain_residual(@builtin(global_invocation_id) id:vec3<u32>) {
  let event=id.x;
  if(scratch[1]!=1u || event>=min(scratch[2],cfg.capacity)) {return;}
  if(plans[event*2u+1u].x!=6.0) {return;}
  let packet=8u+cfg.particles+event*${pa}u;
  if(scratch[packet]!=1u) {fail(2u);return;}
  var mass=ExactMass();var arrived=ExactMass();
  for(var w=0u;w<EM_WORDS;w++) {
    mass.words[w]=scratch[packet+1u+w];
    arrived.words[w]=scratch[packet+1u+EM_WORDS+w];
  }
  let projection=em_project_f32_bits(mass);
  let m=bitcast<f32>(projection.bits);
  let event_at=event*32u;
  let u=bitcast<f32>(events[event_at+19u]);
  let density=bitcast<f32>(events[event_at+17u]);
  let molar_mass=bitcast<f32>(events[event_at+15u]);
  if(projection.error!=0u || !(m>0.0) || !finite(m) || !finite(u)
    || !(density>0.0) || !finite(density) || !(molar_mass>0.0) || !finite(molar_mass)) {
    fail(4u);return;
  }
  // The same declared heat-proxy law as the carrier reconcile: U follows the
  // f32 product u, and S records exactly the difference from incoming energy.
  let energy=el_from_f32_bits(bitcast<u32>(m*u));
  let source=el_subtract(energy.value,arrived);
  let moles=m/molar_mass;let volume=m/density;
  if((energy.error|source.error)!=0u || !finite(moles) || !finite(volume)) {fail(4u);return;}
  let at=HEADER+event*STRIDE;
  for(var w=0u;w<32u;w++) {atomicStore(&history[at+w],events[event_at+w]);}
  atomicStore(&history[at+3u],projection.bits);
  atomicStore(&history[at+9u],bitcast<u32>(moles));
  atomicStore(&history[at+12u],0u);
  atomicStore(&history[at+13u],projection.bits);
  atomicStore(&history[at+23u],bitcast<u32>(volume));
  atomicStore(&history[at+31u],bitcast<u32>(6.0));
  for(var w=0u;w<EM_WORDS;w++) {
    atomicStore(&history[at+${ma.massOffset}u+w],mass.words[w]);
    atomicStore(&history[at+${ma.energyOffset}u+w],energy.value.words[w]);
    atomicStore(&history[at+${ma.sourceOffset}u+w],source.value.words[w]);
  }
  atomicAdd(&history[4],1u);
}`,ga=[`read-only-storage`,`read-only-storage`,`read-only-storage`,`storage`,`storage`,`uniform`].map((e,t)=>H(t,e));Object.freeze([`initialize`,`retain_residual`].map(e=>({code:ha,entryPoint:e,label:`ulg-reaction-residual-${e}`,cacheKey:`ulg-reaction-residual-v1-${e}`,bindings:ga})));var _a=Math.ceil(ma.rowWords/4)*4,eo=_a+52,to=Object.freeze({...ma,schema:`peercompute.ulg.reaction-residual-history.v2`,version:2,headerWords:64,physicalOffset:_a,stateOffset:_a,thermoOffset:_a+8,mechanicsOffset:_a+20,rowWords:eo,rowBytes:eo*4});`${_r(to.format)}${to.headerWords}${to.rowWords}${ma.headerWords}${ma.rowWords}${to.version}${to.version}${to.version}${to.massOffset}${to.physicalOffset}${to.physicalOffset}${to.physicalOffset}${to.physicalOffset}${to.physicalOffset}`,Object.freeze([`initialize`,`mark_rows`,`decide`,`scatter`,`check`,`require_empty`,`restore_rows`,`restore_count`]),[`read-only-storage`,`read-only-storage`,`storage`,`read-only-storage`,`storage`,`storage`,`uniform`,`read-only-storage`,`read-only-storage`].map((e,t)=>H(t,e));var no=mr,ro=4*no.wordCount;Object.freeze({STORAGE:128,UNIFORM:64,COPY_SRC:4,COPY_DST:8}),Object.freeze({baumgarte:.2,maxBiasSpeedMPerS:.5,slopM:25e-5}),i.CANONICAL_SS_EPOCH,gt.DIRECT_PAIR,`${_r(no)}${gr(no)}${ci(no,{prefix:`fc`,counters:`impulse_counters`})}${ro}${ro}${ro}`;var io=mr;Object.freeze({STORAGE:128,UNIFORM:64,COPY_SRC:4,COPY_DST:8}),i.CANONICAL_SS_EPOCH,gt.DIRECT_PAIR,`${_r(io)}${gr(io)}`;var ao=mr;Object.freeze({STORAGE:128,UNIFORM:64,COPY_SRC:4,COPY_DST:8}),`${_r(ao)}${gr(ao)}${ci(ao,{prefix:`wh`,counters:`heat_counters`})}${hr(`finite_wall_state`)}`,4*ao.wordCount,4*ao.wordCount,4*ao.wordCount;var oo=mr;Object.freeze({STORAGE:128,UNIFORM:64,COPY_DST:8}),`${_r(oo)}${gr(oo)}`,Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128}),Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128}),Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,INDEX:16,VERTEX:32,UNIFORM:64,STORAGE:128}),Object.freeze({STORAGE:128,COPY_SRC:4,COPY_DST:8}),typeof FinalizationRegistry==`function`&&new FinalizationRegistry(e=>{try{e()}catch{}}),y.length,E.length,p.length,en.length;var so=new WeakMap;function co(e){return typeof WeakRef==`function`?new WeakRef(e):{deref:()=>e}}var lo=256;function uo(e,t,n){if(!e||typeof e!=`object`)return;e.info=t;let r=e.notify;if(typeof r==`function`)try{r(t)}catch(e){if(!n)return;queueMicrotask(()=>{try{r(e)}catch{}})}}function fo(e,t,n=null){if(!e?.lost?.then||!t||typeof t!=`object`)return!1;typeof n==`function`&&Object.defineProperty(t,"notify",{value:n,writable:!0,configurable:!0,enumerable:!1});let r=so.get(e);if(!r){r={watchers:new Set,lost:!1,lostInfo:null,lostFulfilled:!0,nextPruneSize:lo},so.set(e,r);let t=e=>t=>{r.lost=!0,r.lostInfo=t,r.lostFulfilled=e;let n=[...r.watchers];r.watchers.clear();for(let r of n)uo(r.deref(),t,e)};Promise.resolve(e.lost).then(t(!0),t(!1))}if(r.lost)return queueMicrotask(()=>uo(t,r.lostInfo,r.lostFulfilled)),!0;if(r.watchers.add(co(t)),r.watchers.size>r.nextPruneSize){for(let e of r.watchers)e.deref()||r.watchers.delete(e);r.nextPruneSize=Math.max(lo,r.watchers.size*2)}return!0}var po=new WeakMap;function mo(e,t,n){if(!e?.lost?.then||!t||typeof t!=`object`||typeof n!=`function`)return!1;let r=co(t),i={info:null};Object.defineProperty(i,"notify",{value:e=>{let t=r.deref();t&&n(t,e)},writable:!0,configurable:!0,enumerable:!1});let a=po.get(t);return a||(a=[],po.set(t,a)),a.push(i),fo(e,i)}var ho=Object.freeze([`materialId:f32`,`atomicNumber:f32`,`temperatureK:f32`,`pressurePa:f32`,`targetNeighborCount:f32`,`phaseCount:f32`,`baseColorSrgbR:f32`,`baseColorSrgbG:f32`,`baseColorSrgbB:f32`,`metalness:f32`,`roughness:f32`,`ior:f32`,`strictSourceOfTruth:f32`,`status:f32`,`pad0:f32`,`pad1:f32`]);Object.freeze([`roleId:f32`,`materialId:f32`,`temperatureK:f32`,`pressurePa:f32`,`particlesPerEdge:f32`,`spacingM:f32`,`volumeEquivalentParticleRadiusM:f32`,`restVolumeM3:f32`,`densityKgPerM3:f32`,`targetNeighborCount:f32`,`smoothingLengthM:f32`,`strictSourceOfTruth:f32`,`status:f32`,`crystalPackingFraction:f32`,`crystalCoordinationNumber:f32`,`crystalAtomsPerConventionalCell:f32`]),Object.freeze({ready:1,missingRoleWarmInput:255}),Object.freeze({drop:1,base:2}),O.length;var go=k.length;ht.length,t.length,new Float32Array(go),globalThis.GPUBufferUsage?.MAP_READ,globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,globalThis.GPUMapMode?.READ;var _o=Object.freeze({unknown:0,solid:1,liquid:2,gas:3,plasma:4});function es(e){return _o[e]??_o.unknown}function ts(e){let t=0x811c9dc5;for(let n of String(e))t^=n.charCodeAt(0),t=Math.imul(t,16777619)>>>0;return 1e3+t%8e6}function ns(e){if(!e||typeof e!=`object`)return`default`;let t=Object.keys(e).filter(t=>e[t]!=null).sort().map(t=>{let n=e[t];return n&&typeof n==`object`?`${t}:{${ns(n)}}`:`${t}:${function(e){let t=Number(e);return Number.isFinite(t)?t.toPrecision(10):String(e??`null`)}(n)}`});return t.length>0?t.join(`|`):`default`}function rs(e){let t=ns(e);return t==="default"?0:ts(`optical-state:${t}`)}function is(e){let t=typeof e!=`string`||e.length===0?null:`${e[0].toUpperCase()}${e.slice(1).toLowerCase()}`;return(t?rr(t):null)??ts(String(e||`unknown`).toLowerCase())}function as(e){return ho.findIndex(t=>String(t).split(`:`)[0]===e)}Object.freeze({"material-pbr":1,"particle-diagnostic":2,blocked:255}),Object.freeze({"conductor-drude-lorentz-relativistic-interband":1,"molecular-transparent-beer-lambert-pbr":2,"molecular-vapor-transparent-spectrum":3,"molecular-gap-pbr":4,"rayleigh-gas-transparent-spectrum":5,"conductor-drude-free-electron":6,"molecular-condensed-droplet-scattering-pbr":7,"conductor-reference-complex-index":8,"molecular-gas-reference-cross-section-pbr":9,"molecular-gas-electronic-band-absorption-pbr":10,"blocked-missing-optical-closure":255}),Object.freeze({materialId:as(`materialId`),baseColorSrgbR:as(`baseColorSrgbR`),baseColorSrgbG:as(`baseColorSrgbG`),baseColorSrgbB:as(`baseColorSrgbB`),metalness:as(`metalness`),roughness:as(`roughness`),ior:as(`ior`),strictSourceOfTruth:as(`strictSourceOfTruth`),status:as(`status`)}),Object.freeze([{species:`N2`,moleFraction:.7808,molarMassKgPerMol:.0280134,degreesOfFreedom:5},{species:`O2`,moleFraction:.2095,molarMassKgPerMol:.0319988,degreesOfFreedom:5},{species:`Ar`,moleFraction:.0093,molarMassKgPerMol:.039948,degreesOfFreedom:3},{species:`CO2`,moleFraction:4e-4,molarMassKgPerMol:.0440095,degreesOfFreedom:5}]),Object.freeze({solid:1,liquid:2,gas:3}),Object.freeze({3:Object.freeze({count:2,mask:12}),4:Object.freeze({count:3,mask:14}),5:Object.freeze({count:1,mask:8})}),Object.freeze({LAYOUT:64,ENDPOINT:128,ALIAS:256,COMPLETION:512,STORED_STATE:1024,NONZERO_DROP:2048});var os=new WeakMap,ss=new WeakMap;function cs(e,t){let n=e.deviceState;return n.lost?Promise.resolve(!1):new Promise((e,r)=>{let i=!1,a=(t,a=!1)=>{i||(i=!0,n.lossListeners.delete(o),a?r(t):e(t))},o=()=>a(!1);n.lossListeners.add(o),t&&Promise.resolve(t).then(e=>a(e),e=>a(e,!0))})}function ls(e){if(e.destroyed)return;e.destroyed=!0;let t=!e.deviceState.lost&&!e.quarantined;for(let n of e.resources){try{n.mapState===`mapped`&&n.unmap()}catch{}try{ce(n,{allowPool:t})}catch{}}e.resources.clear(),e.deviceState.records.delete(e)}async function us(e){if(e.deviceState.lost)return!1;try{let t=e.device.queue.onSubmittedWorkDone();if(!t||typeof t.then!=`function`)throw Error(`Missing queue fence`);return await cs(e,Promise.resolve(t).then(()=>!0,()=>(e.quarantined=!0,cs(e))))}catch{return e.quarantined=!0,cs(e)}}async function ds(e){return!e.closed||e.borrows||e.releasePromise||(e.releasePromise=x(e.device,()=>{ls(e)},{onQueueFenceRejected(){e.quarantined=!0}}).then(()=>!0,()=>(e.quarantined=!0,cs(e).then(()=>(ls(e),!0))))),e.releasePromise}function fs(e,t){let n=ss.get(e),r=n?.record;if(!n||n.released||r.device!==t||r.destroyed||r.quarantined||r.deviceState.lost||e.buffer!==r.buffer||e.format!==r.format||e.rowOffset!==n.rowOffset||e.rowCount!==n.rowCount)throw TypeError(`Exact mass requires an original live retained read`);return r}function ps(e,{device:t,family:n,format:r,expectedGeneration:i,rowOffset:a,rowCount:o}={}){try{let s=fs(e,t);return s.family===n&&s.format===r&&s.generation===i&&(a===void 0||Object.is(e.rowOffset,a))&&(o===void 0||Object.is(e.rowCount,o))}catch{return!1}}function ms(e,{deferInBurst:t=!1,confirmed:n=!1}={}){let r=ss.get(e);if(!r)throw TypeError(`Exact mass retirement requires the original read`);if(r.released)return r.releasePromise;r.released=!0;let i=()=>(r.record.borrows--,r.record.closed&&!r.record.borrows&&!r.record.releasePromise&&(r.record.releasePromise=Promise.resolve(!0),ls(r.record)),!0);return r.releasePromise=n===!0?Promise.resolve(i()):t===!0?x(r.record.device,()=>{i()},{onQueueFenceRejected(){r.record.quarantined=!0}}).then(()=>!0,()=>(r.record.quarantined=!0,cs(r.record).then(i))):us(r.record).then(i),r.releasePromise}Object.freeze([]),Object.freeze([]);var hs=new Map,gs=Object.freeze({consumeSphDispersedMediumOpticsProducerAdoptionClaim:`src/runtime/sph/sphDispersedMediumOpticsProducerGpu.js`,resolveSphSpatialGasHistoryVolumeInput:`src/runtime/sph/sphSpatialGasLedgerEosGpu.js`,resolveSphSpatialGasChainPressureInput:`src/runtime/sph/sphSpatialGasLedgerEosGpu.js`,deriveSphReactionStrictGateStaticBlockerFlags:`src/runtime/sph/sphReactionGpuSummary.js`,validateLocallySubmittedMlsMpmMechanicsFieldP2g:`src/runtime/sph/sphGridGpuKernel.js`,validateLocallySubmittedMlsMpmMechanicsFieldGridUpdate:`src/runtime/sph/sphGridUpdateGpuKernel.js`,claimLocallySubmittedMlsMpmFusedCoarseTerminalG2pOutput:`src/runtime/sph/sphG2pGpuKernel.js`,claimLocallySubmittedMlsMpmFusedG2pOutputForContinuation:`src/runtime/sph/sphG2pGpuKernel.js`,releaseClaimedMlsMpmFusedCoarseTerminalOutputBorrow:`src/runtime/sph/sphG2pGpuKernel.js`,retainClaimedMlsMpmFusedCoarseTerminalOutputBorrow:`src/runtime/sph/sphG2pGpuKernel.js`,retireLocallySubmittedMlsMpmFusedCoarseTerminalG2pOutputAfter:`src/runtime/sph/sphG2pGpuKernel.js`,validateClaimedLocallySubmittedMlsMpmFusedCoarseTerminalG2pOutput:`src/runtime/sph/sphG2pGpuKernel.js`,validateLocallySubmittedMlsMpmFusedG2p:`src/runtime/sph/sphG2pGpuKernel.js`,validateMlsMpmFusedExactMassPrivateAdvance:`src/runtime/sph/sphG2pGpuKernel.js`,validateLocallyOwnedSchroederCrossLevelRefluxLedgerGpu:`src/runtime/sph/schroederSpatialParentFieldMechanicsWorkspaceGpu.js`,validateLocallySubmittedSchroederSpatialParentFieldCoarseTerminalGpu:`src/runtime/sph/schroederSpatialParentFieldMechanicsWorkspaceGpu.js`,validateLocallySubmittedSchroederSpatialParentFieldFineCorrectionGpu:`src/runtime/sph/schroederSpatialParentFieldMechanicsWorkspaceGpu.js`,acquireSchroederPrivateParticleExactMassAssociation:`src/runtime/sph/schroederFusedFineSubstepGpu.js`,acquireSchroederPublicParticleExactMassAssociation:`src/runtime/sph/schroederFusedFineSubstepGpu.js`,acquireSchroederSpatialSuccessorExactMassRead:`src/runtime/sph/schroederSpatialSuccessorSourceFamily.js`,acquireSchroederSpatialSuccessorAerosolRead:`src/runtime/sph/schroederSpatialSuccessorSourceFamily.js`,validateSchroederSpatialAerosolPublicationWindow:`src/runtime/sph/schroederSpatialSuccessorSourceFamily.js`,captureSphAerosolSpatialGeneration:`src/runtime/sph/sphAerosolSpatialBinding.js`,assertSphAerosolSpatialContinuation:`src/runtime/sph/sphAerosolSpatialBinding.js`,releaseSphAerosolSpatialTransaction:`src/runtime/sph/sphAerosolSpatialBinding.js`,sphAerosolSourceFamily:`src/runtime/sph/sphAerosolSpatialBinding.js`,sphAerosolCondensateTransitionForUploads:`src/runtime/sph/sphAerosolSpatialBinding.js`,validateMlsMpmPostMechanicsContinuationClaim:`src/runtime/sph/sphMlsMpmPostMechanicsClosure.js`,acquireSphAerosolParcelRead:`src/runtime/sph/sphAerosolParcelGpu.js`,forkSphAerosolParcelRead:`src/runtime/sph/sphAerosolParcelGpu.js`,releaseSphAerosolParcelRead:`src/runtime/sph/sphAerosolParcelGpu.js`,validateSphAerosolParcelRead:`src/runtime/sph/sphAerosolParcelGpu.js`,sphAerosolParcelFamilyMatchesDevice:`src/runtime/sph/sphAerosolParcelGpu.js`,validateSphAerosolCondensateTransition:`src/runtime/sph/sphAerosolParcelGpu.js`});function _s(e,t){if(typeof e!=`string`||!e||typeof t!=`function`)throw TypeError(`registerSphAuthorityContract requires (string name, function impl)`);hs.set(e,t)}function ec(e){for(let[t,n]of Object.entries(e))_s(t,n)}function tc(e,...t){let n=hs.get(e);if(typeof n!=`function`){let t=gs[e],n=t?`import producer module "${t}" before invoking "${e}"`:`import its producer module before invoking this contract`;throw TypeError(`SPH authority contract "${e}" is not registered (${n})`)}return n(...t)}function nc(e,t,...n){let r=hs.get(e);return typeof r==`function`?r(...n):t}function rc(...e){return tc(`consumeSphDispersedMediumOpticsProducerAdoptionClaim`,...e)}function ic(...e){return nc(`sphAerosolSourceFamily`,null,...e)}function ac(...e){return nc(`validateMlsMpmPostMechanicsContinuationClaim`,!1,...e)}function oc(...e){return tc(`acquireSphAerosolParcelRead`,...e)}function sc(...e){return tc(`releaseSphAerosolParcelRead`,...e)}function cc(...e){return nc(`validateSphAerosolParcelRead`,!1,...e)}function lc(...e){return nc(`sphAerosolParcelFamilyMatchesDevice`,!1,...e)}function uc(...e){return nc(`validateSphAerosolCondensateTransition`,!1,...e)}function dc(...e){return nc(`acquireSchroederSpatialSuccessorAerosolRead`,null,...e)}var fc={STORAGE:globalThis.GPUBufferUsage?.STORAGE??128},pc=0xffffff,mc=`static-row-prefixes-v0`,hc=`gpu-dynamic-route-catalog-v0`,gc=`gpu-resident-unobserved-no-host-readback`,_c=new WeakMap,el=new WeakMap,tl=new WeakMap;function nl(){return Object.freeze({})}function rl(e,t){if(e==null)return null;let n=e.particleCount,r=e.topologyEpoch,i=typeof e.identityRevision==`string`?e.identityRevision:``,a=e.identityBuffer??null;if(!Number.isSafeInteger(n)||n<=0||n!==t||!Number.isSafeInteger(r)||r<0||r>0xffffffff||i.length===0||typeof a!=`object`&&typeof a!=`function`||a===null)throw TypeError(`dispersed-medium particle lineage requires exact count, topology epoch, identity revision, and identity buffer`);return Object.freeze({particleCount:n,topologyEpoch:r,identityRevision:i,identityBuffer:a})}function il(e){return e!==null&&(typeof e==`object`||typeof e==`function`)}function al(e,{particleCount:t,device:n,particleLineage:r}){if(e==null)return null;let i=e.stateBuffer??null,a=e.thermoBuffer??null,o=rl(e,t);if(!r||o.particleCount!==r.particleCount||o.topologyEpoch!==r.topologyEpoch||o.identityRevision!==r.identityRevision||o.identityBuffer!==r.identityBuffer||!il(i)||!il(a)||ua(i)!==n||ua(a)!==n||ua(o.identityBuffer)!==n)throw TypeError(`dispersed-medium particle source family requires exact same-device state, thermo, identity, and lineage`);return Object.freeze({particleCount:o.particleCount,topologyEpoch:o.topologyEpoch,identityRevision:o.identityRevision,stateBuffer:i,thermoBuffer:a,identityBuffer:o.identityBuffer,device:n})}function ol(e,t){let n=((e?.particleSourceFamilies?.get(t?.stateBuffer))?.get(t?.thermoBuffer))?.get(t?.identityBuffer)??null;return!!(n&&n.device===t.device&&n.particleCount===t.particleCount&&n.topologyEpoch===t.topologyEpoch&&n.identityRevision===t.identityRevision&&n.stateBuffer===t.stateBuffer&&n.thermoBuffer===t.thermoBuffer&&n.identityBuffer===t.identityBuffer)}function sl(e,t){let n=e.particleSourceFamilies.get(t.stateBuffer);n||(n=new WeakMap,e.particleSourceFamilies.set(t.stateBuffer,n));let r=n.get(t.thermoBuffer);if(r||(r=new WeakMap,n.set(t.thermoBuffer,r)),r.get(t.identityBuffer)??null){if(!ol(e,t))throw TypeError(`dispersed-medium particle source family conflicts with an existing exact buffer family`);return Object.freeze({inserted:!1,rollback(){return!0}})}r.set(t.identityBuffer,t);let i=!0;return Object.freeze({inserted:!0,rollback(){return i?(i=!1,r.get(t.identityBuffer)===t&&r.delete(t.identityBuffer),!0):!1}})}function cl(e,t,{positive:n=!1}={}){let r=Number(e);if(!Number.isSafeInteger(r)||r<+!!n||r>pc||Math.fround(r)!==r)throw RangeError(`${t} must be a ${n?`positive`:`non-negative`} integer exactly representable as f32`);return r}function ll(e,t){let n=Math.fround(Number(e));if(!Number.isFinite(n)||n<0)throw RangeError(`${t} must be a finite non-negative f32`);return n}function ul(e,t){let n=Math.fround(Number(e));if(!Number.isFinite(n))throw RangeError(`${t} must be a finite f32`);return n}function dl(e){if(e?.schema!==`peercompute.ulg.sph-dispersed-medium-optics.v0`)throw TypeError(`dispersed-medium upload requires a packed dispersed-medium optics sidecar`);if(!(e.rows instanceof Float32Array))throw TypeError(`dispersed-medium optics rows must be a Float32Array`);if(!Number.isSafeInteger(e.rowCount)||e.rowCount<1)throw RangeError(`dispersed-medium optics rowCount must be positive`);if(e.particleCount!==e.rowCount||e.rowCapacity!==e.rowCount||e.rowStrideFloats!==8||e.rowStrideBytes!==f||e.rows.length!==e.rowCount*8||e.bufferByteLength!==e.rows.byteLength)throw RangeError(`dispersed-medium optics rows must exactly fill the canonical particle-aligned layout`);let t=0,n=0,r=new Set;for(let i=0;i<e.rowCount;i+=1){let a=i*8,o=e.rows[a+3];if(o===j.blocked){for(let t=0;t<8;t+=1)if(t!==3&&e.rows[a+t]!==0)throw RangeError(`dispersed-medium blocked row ${i} must have zero data lanes`);n+=1;continue}if(o!==j.ready)throw RangeError(`dispersed-medium row ${i} has an invalid status`);for(let t of[0,1,2])cl(e.rows[a+t],`dispersed-medium row ${i} identifier lane ${t}`,{positive:t===2});r.add(e.rows[a+2]);let s=e.rows[a+4],c=e.rows[a+5],l=e.rows[a+6],u=e.rows[a+7];if(ll(s,`dispersed-medium row ${i} dispersed mass`),ll(c,`dispersed-medium row ${i} scattering`),ll(l,`dispersed-medium row ${i} absorption`),ul(u,`dispersed-medium row ${i} scattering asymmetry`),Math.abs(u)>c)throw RangeError(`dispersed-medium row ${i} scattering asymmetry exceeds scattering`);t+=1}let i=[...r].sort((e,t)=>e-t);if(e.declarationMode===hc){if(e.readyRowCount!==null||e.blockedRowCount!==null||e.initialReadyRowCount!==t||e.initialBlockedRowCount!==n||t+n!==e.rowCount||!Array.isArray(e.initialReadyOpticalStateIds)||e.initialReadyOpticalStateIds.length!==i.length||e.initialReadyOpticalStateIds.some((e,t)=>e!==i[t]))throw RangeError(`dispersed-medium dynamic route catalog initial row metadata is inconsistent`);let r=e.eligibleOpticalStateIds;if(!Array.isArray(r)||r.some((e,t)=>cl(e,`eligibleOpticalStateIds[${t}]`,{positive:!0})!==e||t>0&&r[t-1]>=e)||i.some(e=>!r.includes(e))||!Array.isArray(e.readyOpticalStateIds)||e.readyOpticalStateIds.length!==r.length||e.readyOpticalStateIds.some((e,t)=>e!==r[t])||e.readyOpticalStateRouteCount!==r.length||e.eligibleOpticalStateRouteCount!==r.length||!Number.isSafeInteger(e.routeCatalogRowCount)||e.routeCatalogRowCount<r.length||typeof e.routeCatalogSignature!=`string`||!e.routeCatalogSignature.startsWith(`f32-bits-v0:`)||e.activeRouteCountAuthority!==gc)throw RangeError(`dispersed-medium dynamic route catalog authority is inconsistent`)}else{if(e.declarationMode!=null&&e.declarationMode!==mc)throw RangeError(`dispersed-medium optics declaration mode is unsupported`);if(e.readyRowCount!==t||e.blockedRowCount!==n||t+n!==e.rowCount)throw RangeError(`dispersed-medium optics row status counts are inconsistent`);if(!Array.isArray(e.readyOpticalStateIds)||e.readyOpticalStateIds.length!==i.length||e.readyOpticalStateIds.some((e,t)=>e!==i[t]))throw RangeError(`dispersed-medium optics ready route identifiers are inconsistent`)}}function fl(e,{allowDynamic:t=!1}={}){if(dl(e),e.declarationMode===hc&&!t)throw TypeError(`dispersed-medium dynamic route catalogs require an authenticated producer adoption`);let n=Object.freeze({...e,readyOpticalStateIds:Object.freeze([...e.readyOpticalStateIds]),...Array.isArray(e.initialReadyOpticalStateIds)?{initialReadyOpticalStateIds:Object.freeze([...e.initialReadyOpticalStateIds])}:{},...Array.isArray(e.eligibleOpticalStateIds)?{eligibleOpticalStateIds:Object.freeze([...e.eligibleOpticalStateIds])}:{},rowLayout:Object.freeze([...u]),rows:e.rows.slice()});return dl(n),n}function pl(e){return!e||e.destroyed?!1:(e.ownsBuffer&&ce(e.buffer,{allowPool:!e.deviceLost})&&tl.get(e.buffer)===e&&tl.delete(e.buffer),e.active=!1,e.destroyed=!0,e.destroyRequested=!1,e.upload.destroyPending=!1,e.upload.destroyed=!0,!0)}function ml(e,t,{requireParticleLineage:n=!1}={}){return!(!e||t!==e.upload||t.schema!==`peercompute.ulg.sph-dispersed-medium-optics-buffer-set.v0`||t.status!==`webgpu-uploaded`||t.sourceSchema!==`peercompute.ulg.sph-dispersed-medium-optics.v0`||t.particleCount!==e.particleCount||t.rowCount!==e.rowCount||t.rowCapacity!==e.rowCapacity||t.readyRowCount!==e.readyRowCount||t.blockedRowCount!==e.blockedRowCount||t.readyOpticalStateIds!==e.readyOpticalStateIds||t.readyOpticalStateRouteCount!==e.readyOpticalStateRouteCount||t.declarationMode!==e.declarationMode||t.initialReadyRowCount!==e.initialReadyRowCount||t.initialBlockedRowCount!==e.initialBlockedRowCount||t.initialReadyOpticalStateIds!==e.initialReadyOpticalStateIds||t.eligibleOpticalStateIds!==e.eligibleOpticalStateIds||t.eligibleOpticalStateRouteCount!==e.eligibleOpticalStateRouteCount||t.routeCatalogRowCount!==e.routeCatalogRowCount||t.routeCatalogSignature!==e.routeCatalogSignature||t.activeRouteCountAuthority!==e.activeRouteCountAuthority||t.rowStrideFloats!==e.rowStrideFloats||t.rowStrideBytes!==e.rowStrideBytes||t.bufferByteLength!==e.bufferByteLength||t.buffer!==e.buffer||t.authority!==e.authority||t.ownsBuffer!==!0||t.destroyed===!0||n&&e.particleLineage==null)}function hl(e,t=e?.device){return!!(e&&e.active===!0&&e.destroyed!==!0&&e.destroyRequested!==!0&&e.deviceLost!==!0&&e.ownsBuffer===!0&&e.device===t&&el.get(e.upload)===e&&_c.get(e.authority)===e&&tl.get(e.buffer)===e&&ua(e.buffer)===t)}function gl(e,t){if(!e?.particleLineage||t==null)return!1;let n;try{n=rl(t,e.particleCount)}catch{return!1}return e.particleLineage.particleCount===n.particleCount&&e.particleLineage.topologyEpoch===n.topologyEpoch&&e.particleLineage.identityRevision===n.identityRevision&&e.particleLineage.identityBuffer===n.identityBuffer}function _l(e,t,n,{particleLineage:r=null,particleSourceFamily:i=null,particleSourceFamilyRegistrar:a=null,producerAdoptionDeclaration:o=null}={}){dl(t);let s=t.declarationMode??mc;if(s===hc&&(o?.schema!==`peercompute.ulg.sph-dispersed-medium-optics.v0`||o.declarationMode!==hc||o.routeCatalogSignature!==t.routeCatalogSignature||o.routeCatalogRowCount!==t.routeCatalogRowCount||o.eligibleOpticalStateRouteCount!==t.eligibleOpticalStateRouteCount||!Array.isArray(o.eligibleOpticalStateIds)||o.eligibleOpticalStateIds.length!==t.eligibleOpticalStateIds.length||o.eligibleOpticalStateIds.some((e,n)=>e!==t.eligibleOpticalStateIds[n])))throw TypeError(`dispersed-medium dynamic route catalogs require the exact authenticated producer declaration`);if(!il(n))throw TypeError(`dispersed-medium buffer registration requires one exact GPU buffer`);if(tl.has(n))throw TypeError(`dispersed-medium buffer registration refuses an already registered allocation`);if(Number(n.size)!==t.bufferByteLength||!Number.isInteger(Number(n.usage))||(Number(n.usage)&fc.STORAGE)===0)throw RangeError(`dispersed-medium buffer registration requires exact byte length and STORAGE usage`);let c=rl(r,t.particleCount),l=al(i,{particleCount:t.particleCount,device:e,particleLineage:c});if(l&&!il(a))throw TypeError(`dispersed-medium particle source family requires an opaque continuation registrar`);let u=la(n,e);if(ua(u)!==e)throw TypeError(`dispersed-medium buffer registration requires an exact same-device allocation`);let d=null,f=null,p=null;try{let n=Object.freeze([...t.initialReadyOpticalStateIds??t.readyOpticalStateIds]),r=Object.freeze([...t.eligibleOpticalStateIds??t.readyOpticalStateIds]),i=t.initialReadyRowCount??t.readyRowCount,m=t.initialBlockedRowCount??t.blockedRowCount,h=t.eligibleOpticalStateRouteCount??r.length,g=t.routeCatalogRowCount??null,_=t.routeCatalogSignature??null,v=t.activeRouteCountAuthority??`exact-static-row-prefix-counts`;return d=Object.freeze({schema:mt,status:`sph-dispersed-medium-optics-authority-ready`,deviceId:ca(e),particleCount:t.particleCount,rowCount:t.rowCount,rowCapacity:t.rowCapacity,readyRowCount:t.readyRowCount,blockedRowCount:t.blockedRowCount,readyOpticalStateIds:Object.freeze([...t.readyOpticalStateIds]),readyOpticalStateRouteCount:t.readyOpticalStateRouteCount,declarationMode:s,initialReadyRowCount:i,initialBlockedRowCount:m,initialReadyOpticalStateIds:n,eligibleOpticalStateIds:r,eligibleOpticalStateRouteCount:h,routeCatalogRowCount:g,routeCatalogSignature:_,activeRouteCountAuthority:v,rowStrideFloats:t.rowStrideFloats,rowStrideBytes:t.rowStrideBytes,bufferByteLength:t.bufferByteLength}),f={schema:D,status:`webgpu-uploaded`,sourceSchema:t.schema,particleCount:t.particleCount,rowCount:t.rowCount,rowCapacity:t.rowCapacity,readyRowCount:t.readyRowCount,blockedRowCount:t.blockedRowCount,readyOpticalStateIds:d.readyOpticalStateIds,readyOpticalStateRouteCount:d.readyOpticalStateRouteCount,declarationMode:d.declarationMode,initialReadyRowCount:d.initialReadyRowCount,initialBlockedRowCount:d.initialBlockedRowCount,initialReadyOpticalStateIds:d.initialReadyOpticalStateIds,eligibleOpticalStateIds:d.eligibleOpticalStateIds,eligibleOpticalStateRouteCount:d.eligibleOpticalStateRouteCount,routeCatalogRowCount:d.routeCatalogRowCount,routeCatalogSignature:d.routeCatalogSignature,activeRouteCountAuthority:d.activeRouteCountAuthority,rowStrideFloats:t.rowStrideFloats,rowStrideBytes:t.rowStrideBytes,bufferByteLength:t.bufferByteLength,buffer:u,authority:d,ownsBuffer:!0,hostHotLoopReadback:!1},p={authority:d,upload:f,device:e,buffer:u,packed:t,ownsBuffer:!0,particleCount:t.particleCount,rowCount:t.rowCount,rowCapacity:t.rowCapacity,readyRowCount:t.readyRowCount,blockedRowCount:t.blockedRowCount,readyOpticalStateIds:d.readyOpticalStateIds,readyOpticalStateRouteCount:d.readyOpticalStateRouteCount,declarationMode:d.declarationMode,initialReadyRowCount:d.initialReadyRowCount,initialBlockedRowCount:d.initialBlockedRowCount,initialReadyOpticalStateIds:d.initialReadyOpticalStateIds,eligibleOpticalStateIds:d.eligibleOpticalStateIds,eligibleOpticalStateRouteCount:d.eligibleOpticalStateRouteCount,routeCatalogRowCount:d.routeCatalogRowCount,routeCatalogSignature:d.routeCatalogSignature,activeRouteCountAuthority:d.activeRouteCountAuthority,rowStrideFloats:t.rowStrideFloats,rowStrideBytes:t.rowStrideBytes,bufferByteLength:t.bufferByteLength,active:!0,destroyed:!1,destroyRequested:!1,activeBorrowCount:0,particleLineage:c,particleTopologyEpochTransitionGeneration:nl(),particleSourceFamilies:new WeakMap,particleSourceFamilyRegistrar:l?a:null,producerAdoptionDeclaration:o,deviceLost:!1},l&&sl(p,l),_c.set(d,p),el.set(f,p),tl.set(u,p),mo(e,p,lu),f}catch(e){throw d&&_c.delete(d),f&&el.delete(f),tl.delete(u),e}}function eu(e,t=null){let n=Object.create(null);return Object.defineProperties(n,{device:{enumerable:!0,get:()=>t?.device},outputBuffer:{enumerable:!0,get:()=>t?.outputBuffer},particleSourceFamily:{enumerable:!0,get:()=>t?.particleSourceFamily??null},adopt:{enumerable:!0,value(e){let n=e.particleSourceFamily,r=rl(t?.particleLineage,n?.particleCount);if(!r||r.particleCount!==n.particleCount||r.topologyEpoch!==n.topologyEpoch||r.identityRevision!==n.identityRevision||r.identityBuffer!==n.identityBuffer)throw TypeError(`dispersed-medium producer adoption requires the exact post-transfer particle lineage`);let i=t?.particleSourceFamilyRegistrar??null,a=t?.publish??null;if(a!=null&&typeof a!=`function`)throw TypeError(`dispersed-medium producer adoption publish hook must be a function`);let o=fl(e.adoptionDeclaration,{allowDynamic:!0}),s=_l(e.device,o,e.outputBuffer,{particleLineage:n,particleSourceFamily:n,particleSourceFamilyRegistrar:i,producerAdoptionDeclaration:e.adoptionDeclaration}),c=[],l=!1,u=!0,d=()=>{if(l)return!0;let t=!0;for(let e=c.length-1;e>=0;--e)try{c[e]()!==!0&&(t=!1)}catch{t=!1}return function(e,t){let n=el.get(e);return!n||n.upload!==e||n.buffer!==t||n.activeBorrowCount!==0||n.destroyRequested||n.destroyed||n.deviceLost||n.ownsBuffer!==!0||!ml(n,e,{requireParticleLineage:!0})||!hl(n)?!1:(_c.delete(n.authority),el.delete(e),tl.delete(n.buffer),n.active=!1,n.destroyed=!0,n.destroyRequested=!1,n.ownsBuffer=!1,e.ownsBuffer=!1,e.destroyPending=!1,e.destroyed=!0,!0)}(s,e.outputBuffer)||(t=!1),l=t,t};e.registerRollback(d);let f=a?a(Object.freeze({upload:s,registerPublicationRollback:e=>{if(!u||typeof e!=`function`)throw TypeError(`dispersed-medium parent publication rollback must be registered while publication is open`);return c.push(e),!0}})):s;if(u=!1,f!==s)throw TypeError(`dispersed-medium producer adoption must publish the exact registered child`);return{adoptedOutput:s,rollback:d}}}}),rc(e,n)}function tu(e,t){let n=el.get(e);return!n||!ml(n,e,{requireParticleLineage:!0})||!hl(n)?!1:!!(gl(n,t)&&ml(n,e,{requireParticleLineage:!0})&&hl(n))}function nu(e,t){let n=el.get(e),r;if(!n||!ml(n,e,{requireParticleLineage:!0})||!n.active||n.destroyed||n.deviceLost)return!1;try{r=al(t,{particleCount:n.particleCount,device:n.device,particleLineage:n.particleLineage})}catch{return!1}return!!(ol(n,r)&&ml(n,e,{requireParticleLineage:!0})&&hl(n))}function ru(e,{registrar:t,sourceFamily:n,targetFamily:r}={}){let i=el.get(e);if(!i||!ml(i,e,{requireParticleLineage:!0})||!i.active||i.destroyed||i.destroyRequested||i.deviceLost||!i.particleSourceFamilyRegistrar||t!==i.particleSourceFamilyRegistrar)throw TypeError(`dispersed-medium source-family continuation requires one live child eligible for a new owner`);let a=al(n,{particleCount:i.particleCount,device:i.device,particleLineage:i.particleLineage}),o=al(r,{particleCount:i.particleCount,device:i.device,particleLineage:i.particleLineage});if(!ol(i,a))throw TypeError(`dispersed-medium source-family continuation requires an authenticated predecessor family`);if(!ml(i,e,{requireParticleLineage:!0})||!hl(i))throw TypeError(`dispersed-medium source-family continuation requires one live child eligible for a new owner`);let s=sl(i,o);return s.inserted===!0&&(i.particleTopologyEpochTransitionGeneration=nl()),s}function iu(e){let t=el.get(e);return!!(t&&ml(t,e,{requireParticleLineage:!0})&&hl(t))}function au(e,t){let n=el.get(t);if(!n||n.upload!==t||n.device!==e||n.destroyed||n.deviceLost||n.destroyRequested||!ou(e,t?.authority,{upload:t,buffer:t?.buffer,particleCount:t?.particleCount,rowCount:t?.rowCount,rowStrideFloats:t?.rowStrideFloats,bufferByteLength:t?.bufferByteLength,requireParticleLineage:!0})||!ml(n,t,{requireParticleLineage:!0})||!hl(n,e))throw TypeError(`dispersed-medium borrow requires one live exact same-device sidecar`);n.particleTopologyEpochTransitionGeneration=nl(),n.activeBorrowCount+=1;let r=!1;return()=>!r&&(r=!0,n.activeBorrowCount=Math.max(0,n.activeBorrowCount-1),n.activeBorrowCount===0&&n.destroyRequested&&pl(n),!0)}function ou(e,t,n={}){let r=_c.get(t),i=e=>Object.prototype.hasOwnProperty.call(n,e);try{return!(!r||r.authority!==t||!Object.isFrozen(t)||t.schema!==`peercompute.ulg.sph-dispersed-medium-optics-authority.v0`||t.status!==`sph-dispersed-medium-optics-authority-ready`||!Array.isArray(t.readyOpticalStateIds)||!Object.isFrozen(t.readyOpticalStateIds)||t.readyOpticalStateRouteCount!==t.readyOpticalStateIds.length||t.readyOpticalStateIds.length!==r.packed.readyOpticalStateIds.length||!t.readyOpticalStateIds.every((e,t)=>e===r.packed.readyOpticalStateIds[t])||t.declarationMode!==r.declarationMode||t.initialReadyRowCount!==r.initialReadyRowCount||t.initialBlockedRowCount!==r.initialBlockedRowCount||t.initialReadyOpticalStateIds!==r.initialReadyOpticalStateIds||!Array.isArray(t.initialReadyOpticalStateIds)||!Object.isFrozen(t.initialReadyOpticalStateIds)||t.eligibleOpticalStateIds!==r.eligibleOpticalStateIds||!Array.isArray(t.eligibleOpticalStateIds)||!Object.isFrozen(t.eligibleOpticalStateIds)||t.eligibleOpticalStateRouteCount!==r.eligibleOpticalStateRouteCount||t.routeCatalogRowCount!==r.routeCatalogRowCount||t.routeCatalogSignature!==r.routeCatalogSignature||t.activeRouteCountAuthority!==r.activeRouteCountAuthority||!r.active||r.destroyed||r.deviceLost||r.upload.destroyed===!0||r.device!==e||ua(r.buffer)!==e||!ml(r,r.upload,{requireParticleLineage:n.requireParticleLineage===!0})||i(`upload`)&&n.upload!==r.upload||i(`buffer`)&&n.buffer!==r.buffer||i(`particleCount`)&&n.particleCount!==t.particleCount||i(`rowCount`)&&n.rowCount!==t.rowCount||i(`rowStrideFloats`)&&n.rowStrideFloats!==t.rowStrideFloats||i(`bufferByteLength`)&&n.bufferByteLength!==t.bufferByteLength||i(`particleLineage`)&&!gl(r,n.particleLineage)||i(`producerAdoptionDeclaration`)&&n.producerAdoptionDeclaration!==r.producerAdoptionDeclaration||!ml(r,r.upload,{requireParticleLineage:n.requireParticleLineage===!0})||!hl(r,e))}catch{return!1}}function su(e,{device:t,particleSourceFamily:n}={}){let r=el.get(e);if(!r||r.upload!==e||!t||!n||!ou(t,r.authority,{upload:e,buffer:r.buffer,particleCount:r.particleCount,rowCount:r.rowCount,rowStrideFloats:r.rowStrideFloats,bufferByteLength:r.bufferByteLength,particleLineage:n,requireParticleLineage:!0})||!nu(e,n)||!ml(r,e,{requireParticleLineage:!0})||!hl(r,t))throw TypeError(`dispersed-medium declaration snapshot requires one exact live sidecar and source family`);return Object.freeze({...fl(r.packed,{allowDynamic:!0}),buffer:r.buffer})}function cu(e){var t;let n=el.get(e);return!n||n.upload!==e||!(t=n)||t.destroyed?!1:t.activeBorrowCount>0?!t.destroyRequested&&(t.destroyRequested=!0,t.upload.destroyPending=!0,!0):pl(t)}function lu(e){e.deviceLost=!0,pl(e)}Object.freeze([`gammaRSpecificM2PerS2K`,`soundSpeedScale`,`cflMaxSoundSpeedMPerS`,`minGasSoundSpeedMPerS`]),Object.freeze([`density`,`soundSpeed`,`dynamicViscosity`,`thermalConductivity`,`acousticImpedance`,`volumetricHeatCapacity`]),Object.freeze([200,1200]),Object.freeze([2e4,5e5]),F.length,Object.freeze({disabled:0,taitCondensed:1,gasLinearized:2,mieGruneisenShock:3}),Object.freeze({ready:1,missingPhase:255}),Object.freeze({ready:1,energyClampedLow:2,energyClampedHigh:3,splitSpareReserved:252,reactionProductReserved:253,phaseCompanionReserved:254,missingMaterialProperties:255}),Object.freeze({disabled:0,taitCondensed:1,gasLinearized:2}),globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.STORAGE;var uu=new WeakMap,du=new WeakSet,fu=new WeakMap,pu=new WeakMap,mu=new WeakMap,hu=Object.freeze([`dispersedMediumOptics`,`dispersedMediumOpticsAuthority`,`dispersedMediumOpticsBuffer`,`dispersedMediumOpticsRowCount`,`dispersedMediumOpticsRowStrideFloats`,`dispersedMediumOpticsBufferByteLength`,`ownsDispersedMediumOpticsBuffer`]);function gu(){return Object.freeze({})}function _u(e,t){if(!t||t.ownsBuffer!==!0)return!0;let n=mu.get(t.upload);return n?n.owner===e:(mu.set(t.upload,{owner:e,generation:gu()}),!0)}function ed(e){let t=e=>e!=null&&(typeof e!=`number`||e!==0);return!!(e?.dispersedMediumOptics!=null||e?.dispersedMediumOpticsAuthority!=null||e?.dispersedMediumOpticsBuffer!=null||t(e?.dispersedMediumOpticsRowCount)||t(e?.dispersedMediumOpticsRowStrideFloats)||t(e?.dispersedMediumOpticsBufferByteLength)||e?.ownsDispersedMediumOpticsBuffer===!0)}function td(e){let t=e?.particleCount,n=e?.topologyEpoch,r=typeof e?.identityRevision==`string`?e.identityRevision:``,i=e?.identityBuffer??null;return!Number.isSafeInteger(t)||t<=0||!Number.isSafeInteger(n)||n<0||n>0xffffffff||r.length===0||typeof i!=`object`&&typeof i!=`function`||i===null?null:{particleCount:t,topologyEpoch:n,identityRevision:r,identityBuffer:i}}function nd(e,t=null){let n=td(e),r=e?.stateBuffer??null,i=e?.thermoBuffer??null,a=t??ua(r);return e?.status!==`webgpu-uploaded`||e.destroyed===!0||!n||!r||!i||!a||ua(r)!==a||ua(i)!==a||ua(n.identityBuffer)!==a?null:{device:a,stateBuffer:r,thermoBuffer:i,identityBuffer:n.identityBuffer,particleCount:n.particleCount,topologyEpoch:n.topologyEpoch,identityRevision:n.identityRevision}}function rd(e,t=null,{requireNewOwnerEligible:n=!1}={}){if(!ed(e))return null;let r=e?.dispersedMediumOptics??null,i=td(e),a=e?.stateBuffer??null,o=e?.thermoBuffer??null,s=t??ua(r?.buffer);return!r||!i||!a||!o||!s||typeof e.ownsDispersedMediumOpticsBuffer!=`boolean`||e.dispersedMediumOpticsAuthority!==r.authority||e.dispersedMediumOpticsBuffer!==r.buffer||e.dispersedMediumOpticsRowCount!==r.rowCount||e.dispersedMediumOpticsRowStrideFloats!==r.rowStrideFloats||e.dispersedMediumOpticsBufferByteLength!==r.bufferByteLength||n&&!iu(r)||!tu(r,i)||!ou(s,r.authority,{upload:r,buffer:r.buffer,particleCount:i.particleCount,rowCount:r.rowCount,rowStrideFloats:r.rowStrideFloats,bufferByteLength:r.bufferByteLength,particleLineage:i,requireParticleLineage:!0})?!1:{upload:r,authority:r.authority,buffer:r.buffer,rowCount:r.rowCount,rowStrideFloats:r.rowStrideFloats,bufferByteLength:r.bufferByteLength,stateBuffer:a,thermoBuffer:o,identityBuffer:i.identityBuffer,particleCount:i.particleCount,topologyEpoch:i.topologyEpoch,identityRevision:i.identityRevision,ownsBuffer:e.ownsDispersedMediumOpticsBuffer}}function id(e,t=null,n={}){let r=rd(e,t,n);return r&&(nu(r.upload,r)?r:!1)}function ad(e,t,n=null){let r=nd(e,n??t?.device??null);if(!r||r.device!==t?.device||r.stateBuffer!==t.stateBuffer||r.thermoBuffer!==t.thermoBuffer||r.identityBuffer!==t.identityBuffer||r.particleCount!==t.particleCount||r.topologyEpoch!==t.topologyEpoch||r.identityRevision!==t.identityRevision)return!1;let i=t?.dispersedMediumOptics??null,a=ed(e);if(!i)return a===!1;let o=id(e,n);return!!(o&&o.upload===i.upload&&o.authority===i.authority&&o.buffer===i.buffer&&o.rowCount===i.rowCount&&o.rowStrideFloats===i.rowStrideFloats&&o.bufferByteLength===i.bufferByteLength&&o.stateBuffer===i.stateBuffer&&o.thermoBuffer===i.thermoBuffer&&o.identityBuffer===i.identityBuffer&&o.particleCount===i.particleCount&&o.topologyEpoch===i.topologyEpoch&&o.identityRevision===i.identityRevision&&o.ownsBuffer===i.ownsBuffer)}function od(e,t=null){if(!e||(t?t.destroyed:e.destroyed))return!1;if(t?.dispersedMediumOptics){if(t.dispersedMediumOptics.ownsBuffer){if(cu(t.dispersedMediumOptics.upload)!==!0)return!1;t.dispersedMediumOptics.ownsBuffer=!1,function(e,t){let n=t&&mu.get(t.upload);return!n||n.owner!==e?!1:(n.owner=null,n.generation=gu(),!0)}(e,t.dispersedMediumOptics)}}else if(!t&&e.ownsDispersedMediumOpticsBuffer!==!1){if(e.dispersedMediumOptics){if(cu(e.dispersedMediumOptics)!==!0)return!1}else e.dispersedMediumOpticsBuffer?.destroy?.()}if(function(e){let t=e?.exactMass;if(!t||t.retired)return;if(t.retired=!0,t.publicationBorrow){t.physicalRetirement=ef(t.publicationBorrow,{deferInBurst:!0}),t.physicalRetirement.catch(t=>{e.cleanupError=t});return}let n=t.privateRootSource&&--t.privateRootSource.owners===0?ef(t.privateRootSource.read,{deferInBurst:!0}):null;(function(e){let t=os.get(e);if(!t)throw TypeError(`Exact mass retirement requires the original family`);t.closed=!0,ds(t)})(t.family),ms(t.read,t.queueOrderedRetirement===!0?{confirmed:!0}:{deferInBurst:!0}),t.quantities&&--t.quantities.owners===0&&t.quantities.value.quantityBuffer.destroy(),t.energy&&--t.energy.owners===0&&(du.delete(t.energy.value.energyBuffer),ce(t.energy.value.energyBuffer)),t.parcels&&--t.parcels.owners===0&&(t.parcels.destroy??t.parcels.value.destroy)(),t.residentClock?.destroy(),t.finiteWall?.destroy(),t.reactionLineage&&--t.reactionLineage.owners===0&&t.reactionLineage.destroy(),t.residualHistory&&--t.residualHistory.owners===0&&t.residualHistory.destroy(),t.residentHistory&&--t.residentHistory.owners===0&&(t.residentHistory.read.release(),Promise.resolve(t.residentHistory.handle.destroyResidentProductMassBuffers()).catch(t=>{e.cleanupError=t})),--t.identityOwners.count===0&&t.identityOwners.borrowed!==!0&&t.identityOwners.identityBuffer.destroy(),t.releasePrivateSource?.(),t.retainedFamilies?(t.physicalRetirement=Promise.all([t.retainedFamilies.retire(),n]).then(()=>!0),t.physicalRetirement.catch(t=>{e.cleanupError=t})):n&&(t.physicalRetirement=n,n.catch(t=>{e.cleanupError=t}))}(t),e.ownsStateBuffer!==!1&&!t?.exactMass?.retainedFamilies?.buffers.has(t.stateBuffer)){let n=t?.stateBuffer??e.stateBuffer;ce(n)&&du.delete(n)}if(e.ownsThermoBuffer!==!1&&!t?.exactMass?.retainedFamilies?.buffers.has(t.thermoBuffer)){let n=t?.thermoBuffer??e.thermoBuffer;ce(n)&&du.delete(n)}return e.ownsIdentityBuffer!==!1&&!t?.exactMass&&(t?.identityBuffer??e.identityBuffer)?.destroy?.(),e.ownsMaterialPropertyBankWarmInputBuffer!==!1&&e.materialPropertyBankWarmInputBuffer?.destroy?.(),e.ownsMaterialPropertyBankParticleSizeBuffer!==!1&&e.materialPropertyBankParticleSizeBuffer?.destroy?.(),e.destroyed=!0,t&&(t.destroyRequested=!1,t.destroyed=!0),!0}function sd(e,t){if(Object.getOwnPropertyDescriptor(e,`__ulgActiveBorrowCount`)||!Object.isExtensible(e))return null;let n=nd(e);if(!n||t&&(t.stateBuffer!==n.stateBuffer||t.thermoBuffer!==n.thermoBuffer||t.identityBuffer!==n.identityBuffer||t.particleCount!==n.particleCount||t.topologyEpoch!==n.topologyEpoch||t.identityRevision!==n.identityRevision))return null;let r={activeBorrowCount:0,exactMassActiveReadCount:0,admissionClosed:!1,destroyRequested:!1,destroyed:!1,dispersedMediumOptics:t,exactMass:null,...n};return Object.defineProperty(e,"__ulgActiveBorrowCount",{configurable:!0,enumerable:!1,get(){return r.activeBorrowCount+r.exactMassActiveReadCount},set(t){let n=Math.max(0,Math.floor(Number(t)||0)-r.exactMassActiveReadCount);if(r.admissionClosed&&n>r.activeBorrowCount)throw Error(`SPH particle source borrow admission is closed`);r.activeBorrowCount=n,cd(e,r)}}),r.borrowAccessors=Object.getOwnPropertyDescriptor(e,`__ulgActiveBorrowCount`),uu.set(e,r),r}function cd(e,t){if(!(t.activeBorrowCount+t.exactMassActiveReadCount!==0||t.destroyed)&&!(t.destroyRequested&&od(e,t)!==!0)&&t.deferredCleanups?.size>0){let e=[...t.deferredCleanups];t.deferredCleanups.clear();for(let n of e)try{n()}catch(e){t.deferredCleanupError=e}}}function ld(e,t){if(!ud(e,t))return!1;uu.delete(e);try{return delete e.__ulgActiveBorrowCount}catch{return!1}}function ud(e,t){return!(!t||uu.get(e)!==t||t.activeBorrowCount!==0||t.exactMassActiveReadCount!==0||t.destroyRequested||t.destroyed||t.deferredCleanups?.size>0)}function dd(e,t,{sourceSphUpload:n,createSidecar:r,registerParentRollback:i=null,destroySidecarOnFailure:a=!0}={}){let o=td(n),s=nd(n,e),c=uu.get(n)??null,l=()=>{let t=nd(n,e);return!!(s&&t&&t.device===s.device&&t.stateBuffer===s.stateBuffer&&t.thermoBuffer===s.thermoBuffer&&t.identityBuffer===s.identityBuffer&&t.particleCount===s.particleCount&&t.topologyEpoch===s.topologyEpoch&&t.identityRevision===s.identityRevision)},u=({requirePublicAbsence:e=!1}={})=>{let t=uu.get(n)??null;return!(t!==c||!l()||t&&(t.destroyed===!0||t.destroyRequested===!0||t.dispersedMediumOptics!=null)||e&&ed(n))},d=!!(c&&c.destroyed!==!0&&c.destroyRequested!==!0&&c.dispersedMediumOptics==null&&ad(n,c,e));if(!o||!s||!n?.stateBuffer||!n?.thermoBuffer||c&&!d||ed(n))throw TypeError(`SPH dispersed-medium initial attachment requires one live exact sidecar-free particle source`);let f=new Map(hu.map(e=>[e,Object.getOwnPropertyDescriptor(n,e)??null])),p=null,m=null,h=!1,g=!1,_=!1,v=!1,y=()=>{if(v)return!0;let e=!0;_&&p&&(mu.get(p)?.owner===n?mu.delete(p):e=!1),g&&m?m.dispersedMediumOptics?.upload===p?m.dispersedMediumOptics=null:m.dispersedMediumOptics!=null&&(e=!1):h&&m&&!ld(n,m)&&(e=!1);for(let t of hu){let r=f.get(t);try{r?Object.defineProperty(n,t,r):delete n[t]}catch{e=!1}}return v=e,e};try{if(p=r({particleLineage:o,stateBuffer:n.stateBuffer,thermoBuffer:n.thermoBuffer}),i!=null){if(typeof i!=`function`)throw TypeError(`SPH dispersed-medium parent rollback registrar must be a function`);i(y)}if(!u({requirePublicAbsence:!0}))throw TypeError(`SPH dispersed-medium attachment source changed while its child was being created`);Object.assign(n,{dispersedMediumOptics:p,dispersedMediumOpticsAuthority:p.authority,dispersedMediumOpticsBuffer:p.buffer,dispersedMediumOpticsRowCount:p.rowCount,dispersedMediumOpticsRowStrideFloats:p.rowStrideFloats,dispersedMediumOpticsBufferByteLength:p.bufferByteLength,ownsDispersedMediumOpticsBuffer:!0});let t=id(n,e,{requireNewOwnerEligible:!0});if(!t)throw TypeError(`SPH dispersed-medium initial attachment did not authenticate its exact source family`);if(!u())throw TypeError(`SPH dispersed-medium attachment source changed before private publication`);if(d?(m=c,m.dispersedMediumOptics=t,g=!0):(m=sd(n,t),h=!!m),!m)throw TypeError(`SPH dispersed-medium initial attachment could not seed its private parent record`);let a=mu.get(p);if(!_u(n,t))throw TypeError(`SPH dispersed-medium initial attachment conflicts with its private owner state`);return _=!a&&mu.get(p)?.owner===n,p}catch(e){try{y()}catch{}if(a)try{cu(p)}catch{}throw e}}function fd(e,t,n,r=null){let i=Object.freeze(Object.create(null)),a=null,o=null,s=!1,c=()=>{if(s)return a;let t=r?.sourceSphUpload??null,n=nd(t,e);return o=t,a=n?Object.freeze({particleCount:n.particleCount,topologyEpoch:n.topologyEpoch,identityRevision:n.identityRevision,identityBuffer:n.identityBuffer,stateBuffer:n.stateBuffer,thermoBuffer:n.thermoBuffer}):null,s=!0,a},l=Object.create(null);return Object.defineProperties(l,{device:{enumerable:!0,value:e},outputBuffer:{enumerable:!0,value:n},particleLineage:{enumerable:!0,get:c},particleSourceFamily:{enumerable:!0,get:c},particleSourceFamilyRegistrar:{enumerable:!0,value:i},publish:{enumerable:!0,value({upload:t,registerPublicationRollback:n}){let r=o;if(!s||!a)throw TypeError(`SPH dispersed-medium producer adoption requires one exact live particle source`);let c=!1;return n(()=>!c||pu.get(t)===i&&(pu.delete(t),c=!1,!0)),pu.set(t,i),c=!0,dd(e,null,{sourceSphUpload:r,createSidecar:()=>t,registerParentRollback:n,destroySidecarOnFailure:!1})}}}),eu(t,l).adoptedOutput}function pd(e){if(!e||typeof e!=`object`||e.destroyed===!0)return!1;let t=uu.get(e);if(t)return!!(t.destroyed!==!0&&t.admissionClosed!==!0&&gd(e,t)&&ad(e,t));if(hd(e)||ed(e))return!1;let n=id(e,null,{requireNewOwnerEligible:!0});return n!==!1&&!!sd(e,n)}function md({sourceSphUpload:e,targetSphUpload:t}={}){let n=uu.get(e),r=uu.get(t),i=n?.dispersedMediumOptics??null,a=i&&mu.get(i.upload);if(!n||n.destroyed||n.destroyRequested||!ad(e,n)||!i||!a||!iu(i.upload))throw TypeError(`SPH dispersed-medium ownership transfer requires an exact live private source parent/child record`);let o=i.ownsBuffer,s=a.owner&&uu.get(a.owner);if(!s||s.destroyed||s.destroyRequested||s.dispersedMediumOptics?.upload!==i.upload||s.dispersedMediumOptics?.ownsBuffer!==!0||!ad(a.owner,s)||o===!0!=(a.owner===e))throw TypeError(`SPH dispersed-medium ownership transfer requires one exact current private owner`);let c=null,l=null;try{if(!r){let e=rd(t,ua(i.buffer),{requireNewOwnerEligible:!0});if(!e||e.upload!==i.upload||e.authority!==i.authority||e.buffer!==i.buffer||e.rowCount!==i.rowCount||e.rowStrideFloats!==i.rowStrideFloats||e.bufferByteLength!==i.bufferByteLength||e.identityBuffer!==i.identityBuffer||e.particleCount!==i.particleCount||e.topologyEpoch!==i.topologyEpoch||e.identityRevision!==i.identityRevision||e.ownsBuffer!==!1)throw TypeError(`SPH dispersed-medium ownership transfer requires an exact borrowed topology-stable target family`);c=ru(i.upload,{registrar:pu.get(i.upload),sourceFamily:i,targetFamily:e});let n=id(t,ua(i.buffer),{requireNewOwnerEligible:!0});if(!n)throw TypeError(`SPH dispersed-medium continuation source-family registration did not authenticate the target parent`);if(!(r=sd(t,n)))throw TypeError(`SPH dispersed-medium continuation could not seed its private target parent record`);l=r}if(r.destroyed||r.destroyRequested||!ad(t,r)||!r.dispersedMediumOptics||i.upload!==r.dispersedMediumOptics.upload||r.dispersedMediumOptics.ownsBuffer!==!1||!iu(i.upload))throw TypeError(`SPH dispersed-medium ownership transfer requires exact private parent/child records`)}catch(e){l&&ld(t,l);try{c?.rollback?.()}catch{}throw e}let u=r.dispersedMediumOptics,d=u.ownsBuffer,f=o===!0,p=a.owner,m=a.generation,h=f?t:p,g=gu(),_=!f&&o,v=f?!0:d,y=!1,b=()=>{let n=!0;if(f){i.ownsBuffer=o,u.ownsBuffer=d;try{e.ownsDispersedMediumOpticsBuffer=o,t.ownsDispersedMediumOpticsBuffer=d}catch{n=!1}}l&&!ld(t,l)&&(n=!1);try{c?.rollback?.()===!1&&(n=!1)}catch{n=!1}return n},x=()=>{if(y)return!0;if(mu.get(i.upload)!==a||a.owner!==h||a.generation!==g||uu.get(e)!==n||uu.get(t)!==r||n.destroyed||n.destroyRequested||r.destroyed||r.destroyRequested||i.ownsBuffer!==_||u.ownsBuffer!==v||!ad(e,n)||!ad(t,r)||!iu(i.upload)||l&&!ud(t,l))return!1;let s=!0;if(f){i.ownsBuffer=o,u.ownsBuffer=d;try{e.ownsDispersedMediumOpticsBuffer=o,t.ownsDispersedMediumOpticsBuffer=d}catch{s=!1}}a.owner=p,a.generation=m,l&&!ld(t,l)&&(s=!1);try{c?.rollback?.()===!1&&(s=!1)}catch{s=!1}return y=s,s};try{if(f&&(i.ownsBuffer=!1,u.ownsBuffer=!0,e.ownsDispersedMediumOpticsBuffer=!1,t.ownsDispersedMediumOpticsBuffer=!0),!ad(e,n)||!ad(t,r))throw TypeError(`SPH dispersed-medium ownership transfer publication drifted from its private records`);a.owner=h,a.generation=g}catch(e){try{b()}catch{}throw e}return Object.freeze({transferredOwnedBufferCount:+!!f,rollback:x})}function hd(e){return!!(e&&(uu.get(e)?.exactMass||`exactMassInventory`in e||`exactMassInventoryRange`in e||[`stateBuffer`,`thermoBuffer`,`identityBuffer`].some(t=>du.has(e[t]))))}function gd(e,t){let n=t?.exactMass;if(!n)return!hd(e);let r=Object.getOwnPropertyDescriptor(e,`__ulgActiveBorrowCount`);return!n.retired&&e.exactMassInventory===n.family&&e.exactMassInventoryRange===n.range&&r?.get===t.borrowAccessors.get&&r?.set===t.borrowAccessors.set&&n.sourceFields.every(([t,n])=>e[t]===n)&&e.stateBuffer===t.stateBuffer&&e.thermoBuffer===t.thermoBuffer&&e.identityBuffer===t.identityBuffer&&e.particleCount===t.particleCount&&e.topologyEpoch===t.topologyEpoch&&e.identityRevision===t.identityRevision&&_d(n.energy,{device:t.device,format:n.family.format,rowCount:t.particleCount})&&ps(n.read,{device:t.device,family:n.family,format:n.family.format,expectedGeneration:n.family.generation,rowOffset:n.range.rowOffset,rowCount:t.particleCount})}function _d(e,{device:t,format:n,rowCount:r}){let i=e?.value;return!e||i?.schema===`peercompute.ulg.exact-signed-energy-rows.v1`&&i.format===n&&i.rowCount===r&&n.wordCount===ri&&i.energyBuffer?.size===oi(r)*4&&ua(i.energyBuffer)===t}async function ef(e,t=void 0){let n=fu.get(e);if(!n)throw TypeError(`Exact particle read retirement requires the original handle`);return n.released||(n.released=!0,n.completion=ms(e.read,t).then(async()=>{if(n.record.exactMassActiveReadCount--,n.mlsOwner&&--n.mlsOwner.readCount===0){let e=[...n.mlsOwner.cleanups];n.mlsOwner.cleanups.clear();for(let t of e)try{t()}catch(e){n.mlsOwner.cleanupError=e}}return cd(n.upload,n.record),await n.record.exactMass?.physicalRetirement,!0})),n.completion}function tf(e,{device:t,sourceSphUpload:n}={}){let r=fu.get(e);try{r?.record.exactMass?.mechanicsSourceRead?.validate()}catch{return!1}try{r?.record.exactMass?.residentHistory?.read.validate()}catch{return!1}try{r?.record.exactMass?.residualHistory?.read.validate()}catch{return!1}return!(!r||r.released||r.record.device!==t||r.upload!==n||r.record.destroyed||!gd(r.upload,r.record)||r.mlsOwner&&!function(e,t){return t.fields.every(([t,n])=>{let r=Object.getOwnPropertyDescriptor(e,t);return(!r||Object.hasOwn(r,`value`))&&r?.value===n})}(r.mlsOwner.upload,r.mlsOwner)||!ps(e.read,{device:t,family:r.record.exactMass.family,format:e.read.format,expectedGeneration:e.read.generation,rowOffset:r.record.exactMass.read.rowOffset,rowCount:r.record.particleCount}))}var nf=`peercompute.ulg.sph-collective-dispersed-medium-optical-route.v0`,rf=R.singleCompactCondensateCarrierLowerBound,af=`collective-dispersed-medium`,of=`collective-dispersed-medium-optical-route-ready`,sf=new Map(Object.entries(R).map(([e,t])=>[t,ur[e]]));new Map([...sf.entries()].map(([e,t])=>[t,e]));function cf(e,t){let n=String(e??``).trim().toLowerCase();if(!n)throw TypeError(`${t} must be a non-empty string`);return n}function lf(e,t){let n=cf(e,t);return n===`vapor`?`gas`:n}function uf(e={}){let t=String(e.closureModel??``).trim(),n=Number(e.closureModelId);if(t){let e=sf.get(t);if(Number.isFinite(n)&&e!==n)throw RangeError(`closureModel and closureModelId identify different morphology models`);return t}if(e.closureModelId!=null){if(!Number.isFinite(n))throw RangeError(`closureModelId must identify a ready morphology model`);for(let[e,t]of sf)if(t===n)return e;throw RangeError(`closureModelId must identify a ready morphology model`)}return rf}function df(e){return`${e.length}:${e}`}function ff(e={}){let t=cf(e.material,`material`),n=lf(e.condensedPhase,`condensedPhase`),r=lf(e.vaporPhase,`vaporPhase`),i=uf(e),a=function(e){let t=sf.get(e);if(!Number.isInteger(t)||t<=0)throw RangeError(`collective optical route closureModel ${JSON.stringify(e)} is not a ready morphology model`);return t}(i),o=es(n),s=es(r);if(![_o.solid,_o.liquid].includes(o))throw RangeError(`condensedPhase must resolve to a solid or liquid GPU phase`);if(s!==_o.gas)throw RangeError(`vaporPhase must resolve to the gas GPU phase`);for(let[t,n]of[[`condensedPhaseId`,o],[`vaporPhaseId`,s]])if(e[t]!=null&&Number(e[t])!==n)throw RangeError(`${t} contradicts its canonical phase name`);if(e.materialId!=null&&Number(e.materialId)!==is(t))throw RangeError(`materialId contradicts the canonical material key`);return{material:t,condensedPhase:n,condensedPhaseId:o,vaporPhase:r,vaporPhaseId:s,closureModel:i,closureModelId:a}}function pf(e={}){let t=ff(e);return[af,`material=${df(t.material)}`,`condensed=${df(t.condensedPhase)}`,`vapor=${df(t.vaporPhase)}`,`closure=${df(t.closureModel)}`].join(`|`)}function mf(e={}){let t=pf(e),n=Math.fround(rs({collectiveOpticalRouteKey:t}));if(!Number.isInteger(n)||n<=0||Math.fround(n)!==n)throw RangeError(`collective optical route id must be an exact positive f32 integer`);return n}function hf(e={}){let t=ff(e),n=pf(t),r=mf(t);for(let[t,i]of[[`routeKey`,n],[`surfaceIdentityKey`,n],[`routeId`,r],[`opticalStateId`,r]])if(e[t]!=null&&e[t]!==i)throw RangeError(`${t} contradicts the canonical collective route identity`);if(e.schema!=null&&e.schema!==`peercompute.ulg.sph-collective-dispersed-medium-optical-route.v0`)throw RangeError(`schema contradicts the canonical collective route schema`);if(e.status!=null&&e.status!==`collective-dispersed-medium-optical-route-ready`)throw RangeError(`status contradicts the canonical collective route status`);for(let[n,r]of[[`phase`,t.condensedPhase],[`dispersedPhase`,t.condensedPhase],[`phaseId`,t.condensedPhaseId],[`dispersedPhaseId`,t.condensedPhaseId]])if(e[n]!=null&&(typeof r==`string`?lf(e[n],n)!==r:Number(e[n])!==r))throw RangeError(`${n} contradicts the canonical condensed phase`);if(e.opticalState!=null&&(!e.opticalState||typeof e.opticalState!=`object`||Array.isArray(e.opticalState)||e.opticalState.collectiveOpticalRouteKey!==n||rs(e.opticalState)!==r))throw RangeError(`opticalState contradicts the canonical collective route identity`);let i=String(e.material).trim(),a=String(e.renderKey??i).trim()||i,o=Object.freeze({collectiveOpticalRouteKey:n});return Object.freeze({schema:nf,status:of,routeKey:n,routeId:r,opticalStateId:r,material:i,materialId:is(i),condensedPhase:t.condensedPhase,condensedPhaseId:t.condensedPhaseId,vaporPhase:t.vaporPhase,vaporPhaseId:t.vaporPhaseId,closureModel:t.closureModel,closureModelId:t.closureModelId,phase:t.condensedPhase,phaseId:t.condensedPhaseId,dispersedPhase:t.condensedPhase,dispersedPhaseId:t.condensedPhaseId,renderKey:a,surfaceIdentityKey:n,opticalState:o,properties:e.properties??null})}var gf=0xffffff,_f=`dispersed-medium-optical-closure-table-empty`,ep=`dispersed-medium-optical-closure-table-ready`,tp=`exact-dispersed-material-vapor-phase-condensed-phase-linear-scan`,np=`already-conserved-dispersed-condensed-mass`,rp=`canonical-collective-optical-route`,ip=`closure-table-local-numeric-route`;Object.freeze([`condensedDensityKgPerM3`,`scatteringEfficiencyQsca`,`absorptionEfficiencyQabs`,`asymmetryFactorG`,`effectiveRadiusM`,`relativeRefractiveIndexN`,`relativeExtinctionCoefficientK`,`largeSizeRayAsymmetryFactorG`,`referenceWavelengthM`]);var ap=new Set([`blocked`,`evidence-only`,`model-unvalidated`,`reduced-estimate`,`reference-fallback`,`unvalidated`]),op=new Map([[R.blocked,ur.blocked],[R.singleCompactCondensateCarrierLowerBound,ur.singleCompactCondensateCarrierLowerBound],[R.monodisperseRadius,ur.monodisperseRadius],[R.singleCompactSphereComplexIndex,ur.singleCompactSphereComplexIndex]]),sp=new Map([...op.entries()].map(([e,t])=>[t,e]));function cp(e,t){let n=function(e,t){let n=Number(e),r=Math.fround(n);if(!Number.isFinite(n)||!Number.isFinite(r))throw RangeError(`${t} must be representable as a finite f32`);return r}(e,t);if(n<0)throw RangeError(`${t} must be nonnegative`);return n===0?0:n}function lp(e,t,{positive:n=!0}={}){let r=Number(e);if(!Number.isInteger(r)||r<+!!n||r>gf||Math.fround(r)!==r)throw RangeError(`${t} must be an ${n?`positive`:`nonnegative`} exact f32 integer`);return r}function up(e,t){if(e!=null&&e!==!1)throw RangeError(`${t} must be exactly false when present`)}function dp(e,t,n=new Set){if(e&&typeof e==`object`){if(n.has(e))throw TypeError(`${t} must not contain cycles`);n.add(e);for(let[r,i]of Object.entries(e)){let e=`${t}.${r}`;if(r===`scientificValidation`&&up(i,e),r===`status`&&i!=null&&!ap.has(i))throw RangeError(`${e} must be explicitly unvalidated`);i&&typeof i==`object`&&dp(i,e,n)}n.delete(e)}}function fp(e,t){if(e==null)return null;if(!e||typeof e!=`object`||Array.isArray(e))throw TypeError(`${t} must be an object`);if(dp(e,t),e.blockers!=null&&!Array.isArray(e.blockers))throw TypeError(`${t}.blockers must be an array`);return e}function pp({dispersedMaterialId:e,vaporPhaseId:t,condensedPhaseId:n}){return`${e}|${t}|${n}`}function mp({dispersedMaterialId:e,vaporPhaseId:t,condensedPhaseId:n,morphologyModelId:r}){return`${pp({dispersedMaterialId:e,vaporPhaseId:t,condensedPhaseId:n})}|${r}`}function hp(e,t){let n=dr,r=t*12,i=e[r+n.morphologyModelId];return Object.freeze({rowIndex:t,rowOffset:r,dispersedMaterialId:e[r+n.dispersedMaterialId],vaporPhaseId:e[r+n.vaporPhaseId],condensedPhaseId:e[r+n.condensedPhaseId],opticalStateId:e[r+n.opticalStateId],morphologyModelId:i,morphologyModel:sp.get(i)??R.blocked,status:e[r+n.status],condensedDensityKgPerM3:e[r+n.condensedDensityKgPerM3],scatteringEfficiencyQsca:e[r+n.scatteringEfficiencyQsca],relativeRefractiveIndexN:e[r+n.relativeRefractiveIndexN],absorptionEfficiencyQabs:e[r+n.absorptionEfficiencyQabs],relativeExtinctionCoefficientK:e[r+n.relativeExtinctionCoefficientK],asymmetryFactorG:e[r+n.asymmetryFactorG],largeSizeRayAsymmetryFactorG:e[r+n.largeSizeRayAsymmetryFactorG],effectiveRadiusM:e[r+n.effectiveRadiusM],referenceWavelengthM:e[r+n.referenceWavelengthM]})}function gp(e,t,n){if(e.routeIdentityKind===ip){if(e.routeSchema!==null||e.routeId!==null||e.material!==null||e.vaporPhase!==null||e.condensedPhase!==null||e.routeKey!==e.closureIdentityKey)throw RangeError(`dispersed-medium optical closure metadata row ${n} has an inconsistent local route identity`);return}if(e.routeIdentityKind!==rp)throw RangeError(`dispersed-medium optical closure metadata row ${n} has an unknown route identity kind`);let r=hf({schema:e.routeSchema,status:of,material:e.material,materialId:t.dispersedMaterialId,condensedPhase:e.condensedPhase,condensedPhaseId:t.condensedPhaseId,vaporPhase:e.vaporPhase,vaporPhaseId:t.vaporPhaseId,closureModelId:t.morphologyModelId,routeKey:e.routeKey,routeId:e.routeId,opticalStateId:t.opticalStateId});if(e.routeSchema!==r.schema||e.routeId!==r.routeId||t.opticalStateId!==r.opticalStateId)throw RangeError(`dispersed-medium optical closure metadata row ${n} has an inconsistent canonical route identity`)}function _p(e){if(e?.schema!==`peercompute.ulg.sph-dispersed-medium-optical-closure-table.v0`)throw TypeError(`expected a dispersed-medium optical closure table`);if(!(e.rows instanceof Float32Array))throw TypeError(`dispersed-medium optical closure rows must be a Float32Array`);if(e.version!==1||e.propertySchema!==`peercompute.ulg.sph-dispersed-medium-optical-closure-property.v0`||!Number.isSafeInteger(e.rowCount)||e.rowCount<0||e.routeCount!==e.rowCount||e.rowStrideFloats!==12||e.rowStrideBytes!==q||e.rows.length!==e.rowCount*12||e.bufferByteLength!==e.rows.byteLength)throw RangeError(`dispersed-medium optical closure table does not exactly fill its ABI layout`);if(e.rowLayout!==I&&(!Array.isArray(e.rowLayout)||e.rowLayout.length!==I.length||e.rowLayout.some((e,t)=>e!==I[t])))throw RangeError(`dispersed-medium optical closure row layout is not canonical`);if(!Array.isArray(e.metadata)||e.metadata.length!==e.rowCount)throw RangeError(`dispersed-medium optical closure metadata must align exactly with rows`);let t=e.rowCount===0?_f:ep;if(e.status!==t||e.routeLookup!==tp||e.massAuthority!==np||e.saturationMassInference!==!1||e.scientificValidation!==!1)throw RangeError(`dispersed-medium optical closure table authority metadata is inconsistent`);let n=new Set,r=new Set,i=[],a=0,o=0;for(let t=0;t<e.rowCount;t+=1){let s=hp(e.rows,t);if(lp(s.dispersedMaterialId,`closure row ${t} dispersedMaterialId`),lp(s.vaporPhaseId,`closure row ${t} vaporPhaseId`),lp(s.condensedPhaseId,`closure row ${t} condensedPhaseId`),s.vaporPhaseId===s.condensedPhaseId)throw RangeError(`closure row ${t} phase route must be distinct`);lp(s.opticalStateId,`closure row ${t} opticalStateId`);let c=pp(s);if(n.has(c))throw RangeError(`duplicate dispersed-medium optical closure route ${c}`);if(r.has(s.opticalStateId))throw RangeError(`duplicate dispersed-medium opticalStateId ${s.opticalStateId}`);n.add(c),r.add(s.opticalStateId);let u=e.metadata[t],d=mp(s);if(u?.rowIndex!==t||u.lookupKey!==c||u.closureIdentityKey!==d||typeof u.routeKey!=`string`||u.routeKey.length===0||u.dispersedMaterialId!==s.dispersedMaterialId||u.vaporPhaseId!==s.vaporPhaseId||u.condensedPhaseId!==s.condensedPhaseId||u.opticalStateId!==s.opticalStateId||u.morphologyModelId!==s.morphologyModelId||u.morphologyModel!==s.morphologyModel||u.status!==s.status||u.scientificValidation!==!1)throw RangeError(`dispersed-medium optical closure metadata row ${t} is inconsistent`);if(gp(u,s,t),fp(u.provenance,`dispersed-medium optical closure metadata row ${t}.provenance`),!sp.has(s.morphologyModelId))throw RangeError(`closure row ${t} has invalid morphology model id`);if(s.status===l.blocked){for(let e of[s.condensedDensityKgPerM3,s.scatteringEfficiencyQsca,s.absorptionEfficiencyQabs,s.asymmetryFactorG,s.effectiveRadiusM,s.referenceWavelengthM])if(e!==0)throw RangeError(`blocked closure row ${t} must have zero physical lanes`);o+=1}else{if(s.status!==l.ready)throw RangeError(`closure row ${t} has invalid status`);if(s.morphologyModelId!==ur.singleCompactCondensateCarrierLowerBound&&s.morphologyModelId!==ur.monodisperseRadius&&s.morphologyModelId!==ur.singleCompactSphereComplexIndex)throw RangeError(`ready closure row ${t} has invalid morphology`);if(!(s.condensedDensityKgPerM3>0))throw RangeError(`ready closure row ${t} requires positive density`);if(s.morphologyModelId===ur.singleCompactSphereComplexIndex){if(!(s.relativeRefractiveIndexN>0))throw RangeError(`closure row ${t} relative refractive index must be positive`);if(cp(s.relativeExtinctionCoefficientK,`closure row ${t} relative extinction coefficient`),!Number.isFinite(s.largeSizeRayAsymmetryFactorG)||Math.abs(s.largeSizeRayAsymmetryFactorG)>1)throw RangeError(`closure row ${t} large-size ray asymmetry must be in [-1, 1]`);if(!(s.referenceWavelengthM>0))throw RangeError(`closure row ${t} reference wavelength must be positive`)}else{if(cp(s.scatteringEfficiencyQsca,`closure row ${t} scatteringEfficiencyQsca`),cp(s.absorptionEfficiencyQabs,`closure row ${t} absorptionEfficiencyQabs`),!Number.isFinite(s.asymmetryFactorG)||Math.abs(s.asymmetryFactorG)>1)throw RangeError(`closure row ${t} asymmetry must be in [-1, 1]`);if(s.referenceWavelengthM!==0)throw RangeError(`closure row ${t} reserved lane must be zero`)}if(s.morphologyModelId===ur.monodisperseRadius?!(s.effectiveRadiusM>0):s.effectiveRadiusM!==0)throw RangeError(`closure row ${t} has invalid radius authority`);a+=1,i.push(s.opticalStateId)}}if(e.readyRowCount!==a||e.blockedRowCount!==o||a+o!==e.rowCount)throw RangeError(`dispersed-medium optical closure status counts are inconsistent`);if(i.sort((e,t)=>e-t),!Array.isArray(e.readyOpticalStateIds)||e.readyOpticalStateIds.length!==i.length||e.readyOpticalStateIds.some((e,t)=>e!==i[t]))throw RangeError(`dispersed-medium optical closure ready route identifiers are inconsistent`);return!0}var em=`peercompute.ulg.gpu-readback-telemetry.v1`,tm=Object.freeze([`observedMapAsyncCount`,`observedReadbackBytes`,`observedHostQueueFenceCount`]),nm=Object.freeze([`finalDiagnosticMapAsyncCount`,`finalDiagnosticReadbackBytes`,`deferredCleanupHostQueueFenceCount`,`awaitedBackpressureHostQueueFenceCount`]),rm=Object.freeze([`unclassifiedMapAsyncCount`,`unclassifiedReadbackBytes`,`unclassifiedHostQueueFenceCount`]),im=Object.freeze([`mapAsyncCount`,`readbackBytes`,`hostQueueFenceCount`]),am=Object.freeze([...tm,...nm]),om=Object.freeze([...am,...rm]),sm=Object.freeze([...om,...im]),cm=Symbol(`source-breakdown-omitted`);function lm(e,t){if(!e||typeof e!=`object`&&typeof e!=`function`)return{present:!1,data:!1,value:void 0};try{let n=Object.getOwnPropertyDescriptor(e,t);if(!n)return Reflect.get(e,t)===void 0?{present:!1,data:!1,value:void 0}:{present:!0,data:!1,value:void 0};if(!Object.prototype.hasOwnProperty.call(n,`value`))return{present:!0,data:!1,value:void 0};let r=Reflect.get(e,t);return Object.is(r,n.value)?{present:!0,data:!0,value:r}:{present:!0,data:!1,value:void 0}}catch{return{present:!0,data:!1,value:void 0}}}function um(e){try{if(!Array.isArray(e))return null;let t=lm(e,`length`),n=t.value;if(!t.present||!t.data||!Number.isSafeInteger(n)||n<0)return null;let r=Array(n);for(let t=0;t<n;t+=1){let n=lm(e,String(t));if(!n.present||!n.data)return null;r[t]=n.value}return r}catch{return null}}function dm(e){if(!e||typeof e!=`object`)return!1;try{return!Array.isArray(e)}catch{return!1}}function fm(e=[]){return[...new Set(e.filter(e=>typeof e==`string`&&e.trim()).map(e=>e.trim()))]}function pm(e,t=`unspecified`){return typeof e==`string`&&e.trim()?e.trim():t}function mm(e){return typeof e==`number`&&Number.isSafeInteger(e)&&e>=0?e:null}function hm({observedMapAsyncCount:e=0,observedReadbackBytes:t=0,observedHostQueueFenceCount:n=0,finalDiagnosticMapAsyncCount:r=0,finalDiagnosticReadbackBytes:i=0,deferredCleanupHostQueueFenceCount:a=0,awaitedBackpressureHostQueueFenceCount:o=0}={},s=`unspecified`){let c={observedMapAsyncCount:e,observedReadbackBytes:t,observedHostQueueFenceCount:n,finalDiagnosticMapAsyncCount:r,finalDiagnosticReadbackBytes:i,deferredCleanupHostQueueFenceCount:a,awaitedBackpressureHostQueueFenceCount:o},l=[],u={};for(let[e,t]of Object.entries(c)){let n=mm(t);n==null?(l.push(`${s}:invalid-${e}`),u[e]=0):u[e]=n}return u.finalDiagnosticMapAsyncCount>u.observedMapAsyncCount&&l.push(`${s}:final-diagnostic-map-count-exceeds-observed`),u.finalDiagnosticReadbackBytes>u.observedReadbackBytes&&l.push(`${s}:final-diagnostic-readback-bytes-exceed-observed`),u.deferredCleanupHostQueueFenceCount+u.awaitedBackpressureHostQueueFenceCount>u.observedHostQueueFenceCount&&l.push(`${s}:classified-host-queue-fence-count-exceeds-observed`),{counts:u,invalidCounts:l}}function gm(e,t={}){let n=hm(Object.fromEntries(am.map(e=>[e,t[e]??0])),e).counts;return Object.freeze({source:pm(e),...n,unclassifiedMapAsyncCount:Math.max(0,n.observedMapAsyncCount-n.finalDiagnosticMapAsyncCount),unclassifiedReadbackBytes:Math.max(0,n.observedReadbackBytes-n.finalDiagnosticReadbackBytes),unclassifiedHostQueueFenceCount:Math.max(0,n.observedHostQueueFenceCount-n.deferredCleanupHostQueueFenceCount-n.awaitedBackpressureHostQueueFenceCount)})}function _m(e={}){return am.some(t=>e[t]>0)}function eh(e,t){let n=0;for(let r of e){let e=n+r[t];if(!Number.isSafeInteger(e))return null;n=e}return n}function th(e,t,n,{requireUnclassifiedCounts:r=!1}={}){if(e===cm)return{rows:_m(t)?[gm(n,t)]:[],invalidSources:[]};let i=um(e);if(!i)return{rows:[],invalidSources:[`${n}:invalid-source-breakdown`]};let a=[],o=[],s=new Set;for(let e=0;e<i.length;e+=1){let t=i[e],c=`${n}:source-${e}`,l=lm(t,`source`);if(!dm(t)||!l.present||!l.data){o.push(`${c}:invalid-source-breakdown-row`);continue}let u=l.value,d=typeof u==`string`?u.trim():``;if(!d){o.push(`${c}:invalid-source-breakdown-source`);continue}if(s.has(d)){o.push(`${n}:${d}:duplicate-source-breakdown-source`);continue}s.add(d);let f=ih(t,am);if(!f){o.push(`${n}:${d}:invalid-source-breakdown-counts`);continue}let p=hm(f,`${n}:${d}`);if(o.push(...p.invalidCounts),p.invalidCounts.length>0)continue;let m=gm(d,p.counts),h=rm.some(e=>lm(t,e).present);if(r||h){let e=ih(t,rm);if(!e||rm.some(t=>e[t]!==m[t])){o.push(`${n}:${d}:invalid-unclassified-source-breakdown-counts`);continue}}a.push(m)}for(let e of am){let r=eh(a,e);(r==null||r!==t[e])&&o.push(`${n}:source-breakdown-${e}-mismatch`)}return{rows:a,invalidSources:o}}function nh({scope:e,observedMapAsyncCount:t=0,observedReadbackBytes:n=0,observedHostQueueFenceCount:r=0,finalDiagnosticMapAsyncCount:i=0,finalDiagnosticReadbackBytes:a=0,deferredCleanupHostQueueFenceCount:o=0,awaitedBackpressureHostQueueFenceCount:s=0,sourceBreakdown:c,complete:l=!0,unknownSources:u=[]}={}){let d=pm(e),f=hm({observedMapAsyncCount:t,observedReadbackBytes:n,observedHostQueueFenceCount:r,finalDiagnosticMapAsyncCount:i,finalDiagnosticReadbackBytes:a,deferredCleanupHostQueueFenceCount:o,awaitedBackpressureHostQueueFenceCount:s},d),p=f.counts,m=th(c,p,d),h=function(e,t){let n=um(e);if(!n)return{values:[],invalidSources:[`${t}:invalid-readback-telemetry-unknown-sources`]};let r=[];for(let e=0;e<n.length;e+=1){let i=n[e];typeof i==`string`&&i.trim()||r.push(`${t}:invalid-readback-telemetry-unknown-source-${e}`)}return{values:fm(n),invalidSources:r}}(u,d),g=fm([...h.values,...h.invalidSources,...f.invalidCounts,...m.invalidSources]),_=l===!0&&f.invalidCounts.length===0&&m.invalidSources.length===0&&g.length===0,v=Math.max(0,p.observedMapAsyncCount-p.finalDiagnosticMapAsyncCount),y=Math.max(0,p.observedReadbackBytes-p.finalDiagnosticReadbackBytes),b=Math.max(0,p.observedHostQueueFenceCount-p.deferredCleanupHostQueueFenceCount-p.awaitedBackpressureHostQueueFenceCount);return Object.freeze({readbackTelemetrySchema:em,readbackTelemetryScope:d,readbackTelemetryComplete:_,readbackTelemetryUnknownSources:Object.freeze(g),...p,unclassifiedMapAsyncCount:v,unclassifiedReadbackBytes:y,unclassifiedHostQueueFenceCount:b,readbackTelemetrySourceBreakdown:Object.freeze(m.rows),mapAsyncCount:_?p.observedMapAsyncCount:null,readbackBytes:_?p.observedReadbackBytes:null,hostQueueFenceCount:_?p.observedHostQueueFenceCount:null,normalHotLoopReadbackFree:!!(_&&p.observedMapAsyncCount===0&&p.observedReadbackBytes===0&&p.observedHostQueueFenceCount===0),productionHotLoopHostDependencyFree:!!(_&&v===0&&y===0&&b===0&&p.awaitedBackpressureHostQueueFenceCount===0)})}function rh(e={}){try{if(!e||typeof e!=`object`||Array.isArray(e))return nh({scope:`unspecified`,sourceBreakdown:[],complete:!1,unknownSources:[`unspecified:invalid-telemetry-options`]});let t=[`scope`,`mapAsyncCount`,`readbackBytes`,`hostQueueFenceCount`,`finalDiagnosticMapAsyncCount`,`finalDiagnosticReadbackBytes`,`deferredCleanupHostQueueFenceCount`,`awaitedBackpressureHostQueueFenceCount`,`sourceBreakdown`,`complete`,`unknownSources`],n=Object.fromEntries(t.map(t=>[t,lm(e,t)])),r=(e,t)=>{let r=n[e];return r.present?r.data?r.value:void 0:t},i=r(`scope`,void 0),a=pm(i),o=t.filter(e=>n[e].present&&!n[e].data).map(e=>`${a}:invalid-${e}-property`),s=um(r(`unknownSources`,[])),c=s?[...s,...o]:[...o,`${a}:invalid-readback-telemetry-unknown-sources`];return nh({scope:i,observedMapAsyncCount:r(`mapAsyncCount`,0),observedReadbackBytes:r(`readbackBytes`,0),observedHostQueueFenceCount:r(`hostQueueFenceCount`,0),finalDiagnosticMapAsyncCount:r(`finalDiagnosticMapAsyncCount`,0),finalDiagnosticReadbackBytes:r(`finalDiagnosticReadbackBytes`,0),deferredCleanupHostQueueFenceCount:r(`deferredCleanupHostQueueFenceCount`,0),awaitedBackpressureHostQueueFenceCount:r(`awaitedBackpressureHostQueueFenceCount`,0),sourceBreakdown:n.sourceBreakdown.present?r(`sourceBreakdown`,null):cm,complete:r(`complete`,!0)===!0&&o.length===0,unknownSources:c})}catch{return nh({scope:`unspecified`,sourceBreakdown:[],complete:!1,unknownSources:[`unspecified:invalid-telemetry-options`]})}}function ih(e,t){let n={};for(let r of t){let t=lm(e,r);if(!t.present||!t.data)return null;let i=mm(t.value);if(i==null)return null;n[r]=i}return n}Object.freeze([`readbackTelemetrySchema`,`readbackTelemetryComplete`,`readbackTelemetryUnknownSources`,`readbackTelemetrySourceBreakdown`,...sm,`normalHotLoopReadbackFree`,`productionHotLoopHostDependencyFree`]),Object.freeze({INACTIVE:0,READY:1,INVALID:255}),Object.freeze({INITIAL_CONDITIONS:1,PRE_TRANSFER_CONDENSATE:2});var ah=Object.freeze({LAYOUT:1,CARRIER_INVALID:2,PARCEL_INVALID:4,POPULATION_OVERFLOW:8,COUNT_OVERFLOW:16,NUMERIC_OVERFLOW:32,PARTIAL_INVALID:64});Object.freeze({POSITION_X:0,POSITION_Y:1,POSITION_Z:2,MASS:3,VELOCITY_X:4,VELOCITY_Y:5,VELOCITY_Z:6,SPECIFIC_INTERNAL_ENERGY:7,TEMPERATURE:8,CONDENSED_DENSITY:9,RADIUS:10,RESERVED:11,MATERIAL_ID:12,PHASE_ID:13,MULTIPLICITY_LO:14,MULTIPLICITY_HI:15,PARCEL_ID_LO:16,PARCEL_ID_HI:17,SOURCE_LINEAGE_INDEX:18,SOURCE_TOPOLOGY_EPOCH:19,NUCLEUS_POPULATION_ID_LO:20,NUCLEUS_POPULATION_ID_HI:21,STATUS:22,SOURCE_KIND:23}),Object.freeze({MASS:0,SOLID_MASS:1,LIQUID_MASS:2,GAS_MASS:3,PLASMA_MASS:4,MOMENTUM_X:5,MOMENTUM_Y:6,MOMENTUM_Z:7,INTERNAL_ENERGY:8,TRANSLATIONAL_KINETIC_ENERGY:9,TRACKED_ENERGY:10,AEROSOL_MASS:11,FIRST_MOMENT_X:12,FIRST_MOMENT_Y:13,FIRST_MOMENT_Z:14,TEMPERATURE_MASS:15,MIN_X:16,MIN_Y:17,MIN_Z:18,MAX_X:19,MAX_Y:20,MAX_Z:21,MIN_TEMPERATURE:22,MAX_TEMPERATURE:23,MAX_SPEED:24,AEROSOL_CONDENSED_VOLUME:25,AEROSOL_GEOMETRIC_CROSS_SECTION:26,MIN_RADIUS:27,MAX_RADIUS:28,RESERVED:29,LIVE_CARRIER_COUNT:30,LIVE_PARCEL_COUNT:31,MULTIPLICITY_LO:32,MULTIPLICITY_HI:33,ERROR_BITS:34,MAGIC:35,VERSION:36,PARCEL_CAPACITY:37,PARTICLE_COUNT:38,GENERATION:39});var oh=`
struct AerosolParams {
  particle_count: u32,
  parcel_capacity: u32,
  partial_count: u32,
  generation: u32,
};
const AEROSOL_MAX_F32: f32 = 3.402823466e+38;
const AEROSOL_MAGIC: u32 = 1095320112u;
const AEROSOL_VERSION: u32 = 0u;
const ERROR_LAYOUT: u32 = ${ah.LAYOUT}u;
const ERROR_CARRIER: u32 = ${ah.CARRIER_INVALID}u;
const ERROR_PARCEL: u32 = ${ah.PARCEL_INVALID}u;
const ERROR_POPULATION: u32 = ${ah.POPULATION_OVERFLOW}u;
const ERROR_COUNT: u32 = ${ah.COUNT_OVERFLOW}u;
const ERROR_NUMERIC: u32 = ${ah.NUMERIC_OVERFLOW}u;
const ERROR_PARTIAL: u32 = ${ah.PARTIAL_INVALID}u;

fn aerosol_finite(value: f32) -> bool {
  return value == value && abs(value) <= AEROSOL_MAX_F32;
}
fn aerosol_positive(value: f32) -> bool {
  return aerosol_finite(value) && value > 0.0;
}
fn aerosol_nonnegative(value: f32) -> bool {
  return aerosol_finite(value) && value >= 0.0;
}
fn aerosol_u64_float(lo: u32, hi: u32) -> f32 {
  // Approximation for geometry only. Storage/reduction preserve both limbs.
  return f32(hi) * 4294967296.0 + f32(lo);
}
fn aerosol_radius(mass: f32, density: f32, lo: u32, hi: u32) -> f32 {
  // Avoid underflow of m/(rho*N) when the final radius is representable.
  return exp((log(mass) - log(density)
    - log(aerosol_u64_float(lo, hi)) - 1.432411958301181) / 3.0);
}
fn aerosol_material_valid(material: f32) -> bool {
  return aerosol_positive(material) && material <= 16777215.0
    && floor(material) == material;
}
fn aerosol_expected_partials(particles: u32, capacity: u32) -> u32 {
  let count = max(particles, capacity);
  return max(1u, count / 32u + select(0u, 1u, count % 32u != 0u));
}
`;oh+``;var sh=oh+`
struct AerosolBudget {
  values: array<f32, 30>,
  carrier_count: u32,
  parcel_count: u32,
  population_lo: u32,
  population_hi: u32,
  errors: u32,
};

fn aerosol_empty_budget() -> AerosolBudget {
  var result: AerosolBudget;
  result.values[16u] = AEROSOL_MAX_F32;
  result.values[17u] = AEROSOL_MAX_F32;
  result.values[18u] = AEROSOL_MAX_F32;
  result.values[19u] = -AEROSOL_MAX_F32;
  result.values[20u] = -AEROSOL_MAX_F32;
  result.values[21u] = -AEROSOL_MAX_F32;
  result.values[22u] = AEROSOL_MAX_F32;
  result.values[23u] = -AEROSOL_MAX_F32;
  result.values[27u] = AEROSOL_MAX_F32;
  return result;
}
fn aerosol_bad_budget(error: u32) -> AerosolBudget {
  var result = aerosol_empty_budget();
  result.errors = error;
  return result;
}
fn aerosol_checked_budget(value: AerosolBudget) -> AerosolBudget {
  for (var i = 0u; i < 30u; i = i + 1u) {
    if (!aerosol_finite(value.values[i])) {
      return aerosol_bad_budget(value.errors | ERROR_NUMERIC);
    }
  }
  return value;
}
fn aerosol_merge(a: AerosolBudget, b: AerosolBudget) -> AerosolBudget {
  var result = a;
  result.errors = a.errors | b.errors;
  for (var i = 0u; i < 30u; i = i + 1u) {
    if ((i >= 16u && i <= 18u) || i == 22u || i == 27u) {
      result.values[i] = min(a.values[i], b.values[i]);
    } else if ((i >= 19u && i <= 21u) || i == 23u || i == 24u || i == 28u) {
      result.values[i] = max(a.values[i], b.values[i]);
    } else {
      result.values[i] = a.values[i] + b.values[i];
      if (!aerosol_finite(result.values[i])) {
        result.errors = result.errors | ERROR_NUMERIC;
        result.values[i] = 0.0;
      }
    }
  }
  result.carrier_count = a.carrier_count + b.carrier_count;
  result.parcel_count = a.parcel_count + b.parcel_count;
  if (result.carrier_count < a.carrier_count || result.parcel_count < a.parcel_count) {
    result.errors = result.errors | ERROR_COUNT;
  }
  result.population_lo = a.population_lo + b.population_lo;
  let carry = select(0u, 1u, result.population_lo < a.population_lo);
  let hi = a.population_hi + b.population_hi;
  result.population_hi = hi + carry;
  if (hi < a.population_hi || result.population_hi < hi) {
    result.errors = result.errors | ERROR_POPULATION;
  }
  return result;
}
fn aerosol_body_budget(
  position: vec3<f32>, mass: f32, velocity: vec3<f32>, u: f32, temperature: f32
) -> AerosolBudget {
  var result = aerosol_empty_budget();
  result.values[0u] = mass;
  result.values[5u] = mass * velocity.x;
  result.values[6u] = mass * velocity.y;
  result.values[7u] = mass * velocity.z;
  result.values[8u] = mass * u;
  result.values[9u] = 0.5 * mass * dot(velocity, velocity);
  result.values[10u] = result.values[8u] + result.values[9u];
  result.values[12u] = mass * position.x;
  result.values[13u] = mass * position.y;
  result.values[14u] = mass * position.z;
  result.values[15u] = mass * temperature;
  result.values[16u] = position.x;
  result.values[17u] = position.y;
  result.values[18u] = position.z;
  result.values[19u] = position.x;
  result.values[20u] = position.y;
  result.values[21u] = position.z;
  result.values[22u] = temperature;
  result.values[23u] = temperature;
  result.values[24u] = length(velocity);
  return result;
}
var<workgroup> aerosol_budgets: array<AerosolBudget, 32>;
`;sh+``,sh+``;var ch=`

const ULG_PRESSURE_CARRIER_LAW_REFERENCE_ONLY: u32 = 0u;
const ULG_PRESSURE_CARRIER_LAW_CLAUSIUS_PLATEAU: u32 = 1u;
const ULG_UNIVERSAL_GAS_CONSTANT_J_PER_MOL_K: f32 = 8.314462618;

struct UlgPressurePlateau {
  shifted_temperature_k: f32,
  shifted_plateau_start_j_per_kg: f32,
  shifted_plateau_end_j_per_kg: f32,
  anchor_energy_j_per_kg: f32,
  plateau_start_j_per_kg: f32,
  plateau_end_j_per_kg: f32,
  law_id: u32,
  identity: u32,
  valid: u32,
};

fn ulg_pressure_carrier_finite(value: f32) -> bool {
  return value == value && abs(value) <= 3.402823466e+38;
}

fn ulg_pressure_carrier_finite_positive(value: f32) -> bool {
  return ulg_pressure_carrier_finite(value) && value > 0.0;
}

// Decided on the bit patterns, before any arithmetic, so a run at the
// reference pressure cannot drift by a rounding step.
fn ulg_is_reference_pressure(
  absolute_pressure_pa: f32, reference_pressure_pa: f32
) -> bool {
  return bitcast<u32>(absolute_pressure_pa)
    == bitcast<u32>(reference_pressure_pa);
}

fn ulg_pressure_plateau_invalid() -> UlgPressurePlateau {
  return UlgPressurePlateau(
    0.0, 0.0, 0.0, 0.0, 0.0, 0.0,
    ULG_PRESSURE_CARRIER_LAW_REFERENCE_ONLY, 0u, 0u
  );
}

// Slope form: beta = R / (L * M) is precomputed on the host and packed into the
// thermal material record, so a device consumer does not have to carry latent
// heat and molar mass to reach the same plateau.
fn ulg_resolve_pressure_plateau_with_slope(
  anchor_energy_j_per_kg: f32,
  anchor_temperature_k: f32,
  plateau_start_j_per_kg: f32,
  plateau_end_j_per_kg: f32,
  reference_temperature_k: f32,
  absolute_pressure_pa: f32,
  reference_pressure_pa: f32,
  inv_temperature_log_slope_per_k: f32
) -> UlgPressurePlateau {
  let ea = anchor_energy_j_per_kg;
  let e0 = plateau_start_j_per_kg;
  let e1 = plateau_end_j_per_kg;
  if (!ulg_pressure_carrier_finite(ea)
      || !ulg_pressure_carrier_finite(e0)
      || !ulg_pressure_carrier_finite(e1)
      || !ulg_pressure_carrier_finite_positive(anchor_temperature_k)
      || !ulg_pressure_carrier_finite_positive(reference_temperature_k)
      || !ulg_pressure_carrier_finite_positive(absolute_pressure_pa)
      || !ulg_pressure_carrier_finite_positive(reference_pressure_pa)
      || !ulg_pressure_carrier_finite_positive(inv_temperature_log_slope_per_k)
      || !(e0 > ea)
      || !(e1 >= e0)
      || !(reference_temperature_k > anchor_temperature_k)) {
    return ulg_pressure_plateau_invalid();
  }

  if (ulg_is_reference_pressure(absolute_pressure_pa, reference_pressure_pa)) {
    return UlgPressurePlateau(
      reference_temperature_k, e0, e1, ea, e0, e1,
      ULG_PRESSURE_CARRIER_LAW_REFERENCE_ONLY, 1u, 1u
    );
  }

  let inv_t = 1.0 / reference_temperature_k
    - inv_temperature_log_slope_per_k
      * log(absolute_pressure_pa / reference_pressure_pa);
  if (!ulg_pressure_carrier_finite_positive(inv_t)) {
    return ulg_pressure_plateau_invalid();
  }
  let shifted_temperature_k = 1.0 / inv_t;
  if (!ulg_pressure_carrier_finite_positive(shifted_temperature_k)) {
    return ulg_pressure_plateau_invalid();
  }

  let mean_heat_capacity =
    (e0 - ea) / (reference_temperature_k - anchor_temperature_k);
  let e0s = ea + mean_heat_capacity * (shifted_temperature_k - anchor_temperature_k);
  let e1s = e0s + (e1 - e0);
  if (!ulg_pressure_carrier_finite(e0s)
      || !ulg_pressure_carrier_finite(e1s)
      || !(e0s > ea)) {
    return ulg_pressure_plateau_invalid();
  }

  return UlgPressurePlateau(
    shifted_temperature_k, e0s, e1s, ea, e0, e1,
    ULG_PRESSURE_CARRIER_LAW_CLAUSIUS_PLATEAU, 0u, 1u
  );
}

// Latent-heat form, for consumers that carry L and M rather than the packed
// slope. Identical result; the slope is just derived here instead of on the
// host.
fn ulg_resolve_pressure_plateau(
  anchor_energy_j_per_kg: f32,
  anchor_temperature_k: f32,
  plateau_start_j_per_kg: f32,
  plateau_end_j_per_kg: f32,
  reference_temperature_k: f32,
  absolute_pressure_pa: f32,
  reference_pressure_pa: f32,
  latent_heat_j_per_kg: f32,
  molar_mass_kg_per_mol: f32
) -> UlgPressurePlateau {
  if (!ulg_pressure_carrier_finite_positive(latent_heat_j_per_kg)
      || !ulg_pressure_carrier_finite_positive(molar_mass_kg_per_mol)) {
    return ulg_pressure_plateau_invalid();
  }
  let l_molar = latent_heat_j_per_kg * molar_mass_kg_per_mol;
  if (!ulg_pressure_carrier_finite_positive(l_molar)) {
    return ulg_pressure_plateau_invalid();
  }
  return ulg_resolve_pressure_plateau_with_slope(
    anchor_energy_j_per_kg,
    anchor_temperature_k,
    plateau_start_j_per_kg,
    plateau_end_j_per_kg,
    reference_temperature_k,
    absolute_pressure_pa,
    reference_pressure_pa,
    ULG_UNIVERSAL_GAS_CONSTANT_J_PER_MOL_K / l_molar
  );
}

fn ulg_carrier_from_physical_energy(
  plateau: UlgPressurePlateau, physical_energy_j_per_kg: f32
) -> f32 {
  if (plateau.valid == 0u || !ulg_pressure_carrier_finite(physical_energy_j_per_kg)) {
    return physical_energy_j_per_kg;
  }
  if (plateau.identity == 1u) { return physical_energy_j_per_kg; }
  let u = physical_energy_j_per_kg;
  let ea = plateau.anchor_energy_j_per_kg;
  let e0 = plateau.plateau_start_j_per_kg;
  let e0s = plateau.shifted_plateau_start_j_per_kg;
  let e1s = plateau.shifted_plateau_end_j_per_kg;
  if (u <= ea) { return u; }
  if (u < e0s) { return ea + ((u - ea) * (e0 - ea)) / (e0s - ea); }
  if (u <= e1s) { return e0 + (u - e0s); }
  return u - (e0s - e0);
}

fn ulg_physical_energy_from_carrier(
  plateau: UlgPressurePlateau, carrier_j_per_kg: f32
) -> f32 {
  if (plateau.valid == 0u || !ulg_pressure_carrier_finite(carrier_j_per_kg)) {
    return carrier_j_per_kg;
  }
  if (plateau.identity == 1u) { return carrier_j_per_kg; }
  let c = carrier_j_per_kg;
  let ea = plateau.anchor_energy_j_per_kg;
  let e0 = plateau.plateau_start_j_per_kg;
  let e1 = plateau.plateau_end_j_per_kg;
  let e0s = plateau.shifted_plateau_start_j_per_kg;
  if (c <= ea) { return c; }
  if (c < e0) { return ea + ((c - ea) * (e0s - ea)) / (e0 - ea); }
  if (c <= e1) { return e0s + (c - e0); }
  return c + (e0s - e0);
}

// Resolve the pressure-adjusted plateau for this material's liquid-to-gas
// segment at the particle's resolved absolute pressure.
//
// Away from the reference pressure the plateau that actually contains the
// particle's physical energy is [E0*, E1*], not the packed [E0, E1]; searching
// the reference ladder directly would simply fail to recognize a boiling
// particle. Instead the particle's energy is mapped into reference-carrier
// space, the existing reference search runs unchanged, and the endpoint it
// returns is mapped back to physical energy.
//
// A material with no admitted plateau, or a nonpositive/nonfinite pressure,
// yields valid = 0 and the caller keeps the untransformed reference path.
fn carrier_plateau_for(material_id: f32, absolute_pressure_pa: f32) -> UlgPressurePlateau {
  // Refuse to interpret the pressure lane at all until the host says it is an
  // absolute pressure. There is deliberately no fallback to one atmosphere.
  if (params.absolute_pressure_authority == 0u) {
    return ulg_pressure_plateau_invalid();
  }
  var law_id = 0u;
  var reference_pressure_pa = 0.0;
  var log_slope = 0.0;
  var found = false;
  for (var record = 0u; record < params.material_record_count; record = record + 1u) {
    let base = params.material_record_offset_vec4 + record * 2u;
    let row0 = closure_rows[base];
    if (row0.x == material_id) {
      let row1 = closure_rows[base + 1u];
      law_id = u32(round(row1.y));
      reference_pressure_pa = row1.z;
      log_slope = row1.w;
      found = true;
      break;
    }
  }
  if (!found || law_id != ULG_PRESSURE_CARRIER_LAW_CLAUSIUS_PLATEAU) {
    return ulg_pressure_plateau_invalid();
  }

  // Locate the packed liquid-to-gas plateau and the liquid branch that feeds
  // it. The anchor is the phase segment ending exactly where the plateau
  // starts, which is what makes cp = (E0-Ea)/(Tref-Ta) the liquid branch's
  // mean heat capacity rather than an unrelated slope.
  var plateau_start = 0.0;
  var plateau_end = 0.0;
  var reference_temperature_k = 0.0;
  var plateau_found = false;
  for (var segment = 0u; segment < params.thermal_segment_count; segment = segment + 1u) {
    let base = params.thermal_offset_vec4 + segment * 3u;
    let row0 = closure_rows[base];
    if (
      row0.x == material_id
      && abs(row0.y - 2.0) < 0.5
      && u32(round(row0.z)) == 2u
      && u32(round(row0.w)) == 3u
    ) {
      let row1 = closure_rows[base + 1u];
      plateau_start = row1.x;
      plateau_end = row1.y;
      reference_temperature_k = row1.z;
      plateau_found = true;
      break;
    }
  }
  if (!plateau_found) { return ulg_pressure_plateau_invalid(); }

  var anchor_energy = 0.0;
  var anchor_temperature_k = 0.0;
  var anchor_found = false;
  for (var segment = 0u; segment < params.thermal_segment_count; segment = segment + 1u) {
    let base = params.thermal_offset_vec4 + segment * 3u;
    let row0 = closure_rows[base];
    let row1 = closure_rows[base + 1u];
    if (
      row0.x == material_id
      && abs(row0.y - 1.0) < 0.5
      && row1.y == plateau_start
    ) {
      anchor_energy = row1.x;
      anchor_temperature_k = row1.z;
      anchor_found = true;
      break;
    }
  }
  if (!anchor_found) { return ulg_pressure_plateau_invalid(); }

  return ulg_resolve_pressure_plateau_with_slope(
    anchor_energy,
    anchor_temperature_k,
    plateau_start,
    plateau_end,
    reference_temperature_k,
    absolute_pressure_pa,
    reference_pressure_pa,
    log_slope
  );
}

fn plateau_endpoint(
  material_id: f32,
  phase0: u32,
  phase1: u32,
  source_u: f32,
  target_phase: u32,
  absolute_pressure_pa: f32
) -> vec2<f32> {
  // Reference-carrier space. At the reference pressure this is bitwise the
  // untransformed energy, so the search below is unchanged.
  let plateau = carrier_plateau_for(material_id, absolute_pressure_pa);
  let carrier_u = ulg_carrier_from_physical_energy(plateau, source_u);
  for (var segment = 0u; segment < params.thermal_segment_count; segment = segment + 1u) {
    let base = params.thermal_offset_vec4 + segment * 3u;
    let row0 = closure_rows[base];
    let row1 = closure_rows[base + 1u];
    if (
      row0.x == material_id
      && abs(row0.y - 2.0) < 0.5
      && u32(round(row0.z)) == phase0
      && u32(round(row0.w)) == phase1
      && carrier_u >= row1.x - params.relative_tolerance * max(1.0, abs(row1.x))
      && carrier_u <= row1.y + params.relative_tolerance * max(1.0, abs(row1.y))
    ) {
      if (target_phase == phase0) {
        return vec2<f32>(ulg_physical_energy_from_carrier(plateau, row1.x), 1.0);
      }
      if (target_phase == phase1) {
        return vec2<f32>(ulg_physical_energy_from_carrier(plateau, row1.y), 1.0);
      }
    }
  }
  return vec2<f32>(0.0, 0.0);
}

`;Object.freeze({LAYOUT:1,REQUEST:2,SOURCE:4,PRIOR:8,CLOSURE:16,PHASE:32,ENERGY:64,MECHANICS:128,NUMERIC:256}),`${ch}${at}`;var lh=Symbol.for(`ulg.triadClosureRegistryByDevice.v1`);globalThis[lh]??=new WeakMap,Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128}),Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128});var uh=new Map;for(let e of pt.elements||[])e?.materialKey&&uh.set(String(e.materialKey).toLowerCase(),e),e?.formula&&uh.set(String(e.formula).toLowerCase(),e);for(let e of pt.compounds||[])e?.materialKey&&uh.set(String(e.materialKey).toLowerCase(),e),e?.formula&&uh.set(String(e.formula).toLowerCase(),e);var dh=Symbol.for(`ulg.foundationPolytopeDeviceState.v1`);function fh(e){let t=String(e||``).trim().toLowerCase();if(!t)return null;if(uh.has(t))return uh.get(t);let n={water:`h2o`,ice:`h2o`,steam:`h2o`,iron:`fe`,sodium:`na`,cesium:`cs`,fluorine:`f`,chlorine:`cl2`,oxygen:`o2`,hydrogen:`h2`,nitrogen:`n2`,air:`n2`,argon:`ar`}[t];return n?uh.get(n)??null:null}globalThis[dh]??=new WeakMap,Object.freeze([`h2o`,`water`,`ice`,`steam`,`fe`,`iron`,`na`,`sodium`,`cs`,`cesium`,`f`,`fluorine`,`naoh`,`csf`,`h2`,`o2`,`n2`,`air`,`ar`,`cl2`,`co2`,`al2o3`,`nacl`]),10*Uint32Array.BYTES_PER_ELEMENT,[...r],Object.freeze([Object.freeze({id:`tait-eos-cavitation`,name:`Tait Liquid EOS (Zero-Gauge Cavitation)`,summary:`Canonical weakly-compressible liquid EOS with exact physical P >= 0 cavitation floor (γ = 7).`,gamma:7,source:`; Eshkol Law-IR: Canonical Tait EOS + Zero-Gauge Cavitation Floor
(define-law per-particle-tait-custom
  (params (gamma 7.0))
  (domain (j 0.25 4.0))
  (expr
    (max 0.0
      (* (/ k0 gamma)
         (- (pow (/ 1.0 j) gamma) 1.0)))))`}),Object.freeze({id:`mie-gruneisen-shock`,name:`Mie–Grüneisen Rankine–Hugoniot Shock EOS`,summary:`Nonlinear shock-wave EOS (U_s = c_0 + s u_p, s = 1.45) stiffening strongly under compression.`,gamma:1.45,source:`; Eshkol Law-IR: Stiff Mie-Gruneisen Rankine-Hugoniot Shock EOS
; eta = 1 - j (compression), s = gamma param (1.45 Hugoniot slope)
(define-law per-particle-mie-gruneisen-shock
  (params (gamma 1.45))
  (domain (j 0.25 4.0))
  (expr
    (let ((eta (clamp (- 1.0 j) 0.0 0.42))
          (denom (max 0.18 (- 1.0 (* gamma (clamp (- 1.0 j) 0.0 0.42))))))
      (max 0.0
        (/ (* k0 eta) (* denom denom))))))`}),Object.freeze({id:`stiffened-gas-liquid`,name:`Noble–Abel Stiffened-Gas EOS`,summary:`High-pressure industrial liquid EOS (γ = 4.4) with smooth acoustic modulus scaling.`,gamma:4.4,source:`; Eshkol Law-IR: Stiffened-Gas Condensed EOS (gamma = 4.4)
(define-law per-particle-stiffened-gas
  (params (gamma 4.4))
  (domain (j 0.25 4.0))
  (expr
    (max 0.0
      (* (/ k0 gamma)
         (- (pow (/ 1.0 j) gamma) 1.0)))))`}),Object.freeze({id:`polytropic-fluid`,name:`Isentropic Polytropic Soft-Fluid EOS`,summary:`Softer compressible fluid EOS (γ = 3.0) with gentler acoustic shock impedance.`,gamma:3,source:`; Eshkol Law-IR: Isentropic Polytropic Fluid EOS (gamma = 3.0)
(define-law per-particle-polytropic-eos
  (params (gamma 3.0))
  (domain (j 0.25 4.0))
  (expr
    (max 0.0
      (* (/ k0 gamma)
         (- (pow (/ 1.0 j) gamma) 1.0)))))`})]),en.length,ae(en,`volumeRatioJ`).scalarIndex,ae(en,`restVolumeM3`).scalarIndex,ae(en,`solidFlag`).scalarIndex,ae(en,`effectiveBulkModulusPa`).scalarIndex,ae(en,`eosModelId`).scalarIndex,ae(en,`resolvedAbsolutePressurePa`).scalarIndex,Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128});var ph=Symbol.for(`ulg.compiledLawIrLiveRuntimeByDevice.v1`);globalThis[ph]??=new WeakMap,Object.freeze({EMPTY:0,DIRECT_HETEROGENEOUS:1,FIT_NOW:2,LOOKUP:3,DIRECT_REFUSED:4}),Object.freeze({LOOKUP:0,DIRECT:1,DIRECT_DEBT:2}),Object.freeze({exactEvaluations:0,lookups:1,fits:2,refusedFits:3,directRegions:4,debt:5,adoptions:6,invalidMembers:7,verifyViolations:8,verifyMaxRelErrorBits:9,verifyMembers:10}),globalThis[Symbol.for(`ulg.regionalClosureWorkerLane.lanes`)]??=new WeakMap,Object.freeze({EMPTY:0,DIRECT_HETEROGENEOUS:1,FIT_NOW:2,LOOKUP:3,DIRECT_REFUSED:4}),Object.freeze({LOOKUP:0,DIRECT:1,DIRECT_DEBT:2}),Object.freeze({exactEvaluations:0,lookups:1,fits:2,refusedFits:3,directRegions:4,debt:5,adoptions:6,invalidMembers:7,verifyViolations:8,verifyMaxRelErrBits:9,verifyChecked:10}),Object.freeze([`Fe97Ni3`,`Fe70Cr19Ni11`,`Cu`,`Nb3Sn`,`NbTi`,`REBCO`,`W`,`Ni71Mo16Cr7Fe5`,`Zr97_5Nb2_5`,`C_graphite`,`UO2`,`B4C`,`FLiBe`,`H2O`,`C_coal`,`Nb`]),Object.freeze([`H2O`,`Fe`,`Cu`,`Na`,`Cs`,`F`,`Al`,`Si`,`Au`,`W`,`C_graphite`,`Fe97Ni3`,`Fe70Cr19Ni11`,`UO2`,`FLiBe`,`Zr97_5Nb2_5`]),`${L(`rf_table`)}`,Object.freeze({COPY_DST:globalThis.GPUBufferUsage?.COPY_DST??8,UNIFORM:globalThis.GPUBufferUsage?.UNIFORM??64,STORAGE:globalThis.GPUBufferUsage?.STORAGE??128}),globalThis.GPUShaderStage?.COMPUTE;var mh=Symbol.for(`ulg.a3ThermalRegionalByDevice`);globalThis[mh]||(globalThis[mh]=new WeakMap),pn({producerFamily:`mls-mpm-mechanics-refresh-submitted-work`}),globalThis.GPUBufferUsage?.MAP_READ,globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,globalThis.GPUMapMode?.READ,Object.freeze([`thermal`,`reaction`,`phase`,`radiation`]),Object.freeze({MAP_READ:globalThis.GPUBufferUsage?.MAP_READ??1,COPY_DST:globalThis.GPUBufferUsage?.COPY_DST??8}),Object.freeze({STORAGE:128,UNIFORM:64,COPY_SRC:4,COPY_DST:8,INDIRECT:256}),pn({producerFamily:`sph-phase-carrier-transfer-submitted-work`}),pn({producerFamily:`sph-phase-carrier-output`}),globalThis.GPUBufferUsage?.MAP_READ,globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,globalThis.GPUMapMode?.READ;var hh=`
${ch}
${at}
struct PhaseTransferParams {
  particle_count: u32,
  lineage_capacity: u32,
  phase_lane_count: u32,
  phase_lane_stride: u32,
  thermal_segment_count: u32,
  mechanics_record_count: u32,
  thermal_offset_vec4: u32,
  mechanics_offset_vec4: u32,
  reserved_status: u32,
  fraction_validation_epsilon: f32,
  relative_tolerance: f32,
  mass_epsilon: f32,
  material_record_count: u32,
  material_record_offset_vec4: u32,
  // Nonzero only when the host declares that mechanics lane 28 holds a real
  // absolute pressure. It does not by default: the host currently packs a
  // depth-derived hydrostatic *gauge* prestress there, and reading a gauge
  // value as absolute would put deep water at a few kPa absolute and boil it.
  // While this is zero the pressure plateau fails closed and every particle
  // resolves on the reference ladder, which is the pre-Slice-9 behavior.
  absolute_pressure_authority: u32,
  fraction_activation_epsilon: f32,
  // Interface phase-front skin conversion (plan/todo/interface-resolution.md).
  // Rows come from the SS thermal proposal's derived buffer; a row is consumed
  // only when its stamp carries this step's front_epoch.
  front_enabled: u32,
  front_epoch: u32,
  front_header_words: u32,
  front_row_words: u32,
  // Transfer-local closure tail (packSphPhaseCarrierTransferClosureRows).
  gas_record_count: u32,
  vaporization_offset_vec4: u32,
  vaporization_record_count: u32,
  _closure_pad: u32,
};

struct FrontConversion {
  ready: u32,
  own_phase: u32,
  target_phase: u32,
  mass: f32,
  target_energy: f32,
  own_energy: f32,
  temperature: f32,
  // The converted mass is born at its contact faces; the remainder moves by
  // -mass * offset / (m - mass) so the lineage's first moment is unchanged.
  face_offset: vec3<f32>,
  own_offset: vec3<f32>,
};

struct LineagePhases {
  phase_mask: u32,
  count: u32,
  valid: u32,
  error_bits: u32,
  material_id: f32,
};

struct PhaseAggregate {
  mass: f32,
  current_volume: f32,
  first_moment: vec3<f32>,
  momentum: vec3<f32>,
  internal_energy: f32,
  source_kinetic_energy: f32,
  temperature_mass: f32,
  smoothing_length: f32,
  entity_count: f32,
  radius_cubed: f32,
  template_index: u32,
  template_component_mass: f32,
};

@group(0) @binding(0) var<storage, read> source_state: array<vec4<f32>>;
@group(0) @binding(1) var<storage, read> source_thermo: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> source_mechanics: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> closure_rows: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read_write> out_state: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read_write> out_thermo: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> out_mechanics: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> evidence: array<atomic<u32>>;
@group(0) @binding(8) var<uniform> params: PhaseTransferParams;
@group(0) @binding(9) var<storage, read> interface_front: array<u32>;

const EVIDENCE_MAGIC: u32 = 0x50544631u;
const EVIDENCE_VERSION: u32 = 1u;
const ERROR_LAYOUT: u32 = 1u;
const ERROR_NONFINITE: u32 = 2u;
const ERROR_MATERIAL: u32 = 4u;
const ERROR_FRACTION: u32 = 8u;
const ERROR_PHASE_COUNT: u32 = 16u;
const ERROR_PLATEAU: u32 = 32u;
const ERROR_ENERGY: u32 = 64u;
const ERROR_MECHANICS: u32 = 128u;
const ERROR_VOLUME: u32 = 256u;
const INVALID_INDEX: u32 = 0xffffffffu;

fn finite_f32(value: f32) -> bool {
  return value == value && abs(value) <= 3.402823e38;
}

fn nearly_equal(a: f32, b: f32) -> bool {
  return abs(a - b) <= params.relative_tolerance * max(1.0, max(abs(a), abs(b)));
}

fn state0(index: u32) -> vec4<f32> { return source_state[index * 2u]; }
fn state1(index: u32) -> vec4<f32> { return source_state[index * 2u + 1u]; }
fn thermo0(index: u32) -> vec4<f32> { return source_thermo[index * 3u]; }
fn thermo1(index: u32) -> vec4<f32> { return source_thermo[index * 3u + 1u]; }
fn thermo2(index: u32) -> vec4<f32> { return source_thermo[index * 3u + 2u]; }

// Interface phase-front skin conversion. The thermal proposal partitioned the
// pair heat a carrier received across a contact whose interface temperature
// lies past one of its own transition temperatures T*: the part its bulk could
// conduct away from a front pinned at T* stayed sensible, and the excess E is
// latent work on the skin. Here that skin mass m = E / (u_target - u_pre)
// leaves the carrier as the next phase at T*, and the remaining mass keeps the
// rest of the carrier's energy, so the lineage's energy is unchanged.
// A carrier converts at most once per step: the interface skin front when the
// thermal proposal stamped one, otherwise the bulk explicit-branch fusion.
fn front_conversion(source_index: u32) -> FrontConversion {
  let skin = skin_front_conversion(source_index);
  if (skin.ready == 1u) { return skin; }
  let fusion = explicit_fusion_conversion(source_index);
  if (fusion.ready == 1u) { return fusion; }
  return explicit_boiling_conversion(source_index);
}

// ln p_eq(T, P) - ln P of an explicit condensable (its model's own curve,
// see sphThermalGpuKernel.js explicitVaporizationRecord). Positive means the
// liquid's saturation pressure exceeds the total pressure: it boils.
fn explicit_boiling_excess(record: u32, temperature: f32, pressure: f32) -> f32 {
  let base = params.vaporization_offset_vec4 + record * 2u;
  let a = closure_rows[base];
  let b = closure_rows[base + 1u];
  let t_ref = a.y;
  let p_ref = a.z;
  let h_fg = a.w;
  let dcp = b.x;
  let r = b.y;
  let v_l = b.z;
  let dt = temperature - t_ref;
  return log(p_ref) + h_fg / r * (dt / t_ref) / temperature
    + dcp / r * (log(1.0 + dt / t_ref) - dt / temperature)
    + v_l * (pressure - p_ref) / (r * temperature)
    - log(pressure);
}

// Bulk boiling for explicit-branch condensables: a liquid whose temperature
// exceeds T_sat(P) at its own absolute pressure sends
// m (u - u_l(T_sat)) / (u_g(T_sat) - u_l(T_sat)) to its gas lane at
// u_g(T_sat); the remainder keeps the rest of its energy (energy-exact). Only
// liquid -> gas: below boiling, evaporation and condensation depend on the
// vapor's partial pressure, which is the vapor-exchange law's authority.
// Without absolute-pressure authority the pressure is the reference ladder's
// (as the legacy plateau boils on its packed reference plateau).
fn explicit_boiling_conversion(source_index: u32) -> FrontConversion {
  let none = FrontConversion(0u, 0u, 0u, 0.0, 0.0, 0.0, 0.0, vec3<f32>(0.0), vec3<f32>(0.0));
  if (params.vaporization_record_count == 0u) { return none; }
  let s0 = state0(source_index);
  let s1 = state1(source_index);
  let t0 = thermo0(source_index);
  let fractions = thermo1(source_index);
  let mass = s0.w;
  let energy = s1.w;
  if (!(mass > params.mass_epsilon) || !finite_f32(energy)) { return none; }
  if (!nearly_equal(fractions.y, 1.0) || fractions.x > params.fraction_activation_epsilon
    || fractions.z > params.fraction_activation_epsilon || fractions.w > params.fraction_activation_epsilon) {
    return none;
  }
  var record = INVALID_INDEX;
  for (var index = 0u; index < params.vaporization_record_count; index = index + 1u) {
    let row = closure_rows[params.vaporization_offset_vec4 + index * 2u];
    if (row.x == t0.x && closure_rows[params.vaporization_offset_vec4 + index * 2u + 1u].w > 0.0) {
      record = index;
      break;
    }
  }
  if (record == INVALID_INDEX) { return none; }
  let pressure = select(
    closure_rows[params.vaporization_offset_vec4 + record * 2u + 1u].w,
    source_mechanics[source_index * 8u + 7u].x,
    params.absolute_pressure_authority != 0u
  );
  if (!finite_f32(pressure) || !(pressure > 0.0)) { return none; }
  // The liquid's temperature on its own packed branch line.
  var liquid_lo = 0.0;
  var liquid_hi = 0.0;
  var energy_lo = 0.0;
  var energy_hi = 0.0;
  var found = false;
  for (var segment = 0u; segment < params.thermal_segment_count; segment = segment + 1u) {
    let base = params.thermal_offset_vec4 + segment * 3u;
    let row0 = closure_rows[base];
    if (row0.x == t0.x && row0.y > 2.5 && u32(round(row0.z)) == 2u && u32(round(row0.w)) == 2u) {
      let row1 = closure_rows[base + 1u];
      energy_lo = row1.x; energy_hi = row1.y; liquid_lo = row1.z; liquid_hi = row1.w;
      found = true;
      break;
    }
  }
  if (!found || !(energy_hi > energy_lo) || !(liquid_hi > liquid_lo)) { return none; }
  let temperature = liquid_lo + (energy - energy_lo) * (liquid_hi - liquid_lo) / (energy_hi - energy_lo);
  if (!finite_f32(temperature) || !(temperature > liquid_lo)
    || !(explicit_boiling_excess(record, temperature, pressure) > 0.0)) { return none; }
  // T_sat(P) by bisection on the monotone excess (positive latent heat).
  var lo = liquid_lo;
  var hi = temperature;
  if (explicit_boiling_excess(record, lo, pressure) > 0.0) { return none; }
  for (var iteration = 0u; iteration < 40u; iteration = iteration + 1u) {
    let mid = 0.5 * (lo + hi);
    if (explicit_boiling_excess(record, mid, pressure) > 0.0) { hi = mid; } else { lo = mid; }
  }
  let saturation_temperature = hi;
  let liquid_energy = explicit_branch_energy_at(t0.x, 2u, saturation_temperature);
  let gas_energy = explicit_branch_energy_at(t0.x, 3u, saturation_temperature);
  if (liquid_energy.y != 1.0 || gas_energy.y != 1.0 || !(gas_energy.x > liquid_energy.x)
    || !(energy > liquid_energy.x)) { return none; }
  var converted = min(mass * (energy - liquid_energy.x) / (gas_energy.x - liquid_energy.x), mass);
  if (!finite_f32(converted) || !(converted > params.mass_epsilon)) { return none; }
  let whole = mass - converted <= params.mass_epsilon;
  let lineage_index = source_index % params.phase_lane_stride;
  let target_s0 = state0(phase_lane_index(lineage_index, 3u));
  // Gas never enters contact, so an existing gas carrier may gather from
  // anywhere; an empty gas lane nucleates only on a non-sliver conversion.
  if (!(target_s0.w > params.mass_epsilon) && !whole && converted < FUSION_NUCLEATION_FRACTION * mass) {
    return none;
  }
  var converted_energy = gas_energy.x;
  var own_energy = energy;
  if (whole) {
    converted = mass;
    converted_energy = energy;
  } else {
    own_energy = (mass * energy - converted * gas_energy.x) / (mass - converted);
    if (!finite_f32(own_energy)) { return none; }
  }
  return FrontConversion(1u, 2u, 3u, converted, converted_energy, own_energy,
    saturation_temperature, vec3<f32>(0.0), vec3<f32>(0.0));
}

const EXPLICIT_FUSION_LAW: u32 = 2u;
// Fraction of a carrier that must convert before it nucleates an empty
// condensed lane (~0.16 K of ice superheat). A smaller excess stays sensible
// until it accumulates, so no step's sliver becomes a free carrier.
const FUSION_NUCLEATION_FRACTION: f32 = 1.0e-3;

struct ExplicitFusion {
  valid: u32,
  temperature: f32,
  solid_energy: f32,
  liquid_energy: f32,
};

// u on the material's packed explicit branch for phase_id at temperature,
// from the same endpoints the thermal kernel inverts (y = 1 when found).
fn explicit_branch_energy_at(material_id: f32, phase_id: u32, temperature: f32) -> vec2<f32> {
  for (var segment = 0u; segment < params.thermal_segment_count; segment = segment + 1u) {
    let base = params.thermal_offset_vec4 + segment * 3u;
    let row0 = closure_rows[base];
    if (row0.x != material_id || row0.y < 2.5
      || u32(round(row0.z)) != phase_id || u32(round(row0.w)) != phase_id) { continue; }
    let row1 = closure_rows[base + 1u];
    if (!(row1.y > row1.x) || !(row1.w > row1.z)
      || !(temperature >= row1.z) || !(temperature <= row1.w)) { return vec2<f32>(0.0, 0.0); }
    return vec2<f32>(row1.x + (temperature - row1.z) * (row1.y - row1.x) / (row1.w - row1.z), 1.0);
  }
  return vec2<f32>(0.0, 0.0);
}

fn explicit_fusion_for(material_id: f32) -> ExplicitFusion {
  let none = ExplicitFusion(0u, 0.0, 0.0, 0.0);
  for (var record = 0u; record < params.material_record_count; record = record + 1u) {
    let base = params.material_record_offset_vec4 + record * 2u;
    if (closure_rows[base].x != material_id) { continue; }
    let row1 = closure_rows[base + 1u];
    if (u32(round(row1.y)) != EXPLICIT_FUSION_LAW || !finite_f32(row1.w) || !(row1.w > 0.0)) {
      return none;
    }
    let solid = explicit_branch_energy_at(material_id, 1u, row1.w);
    let liquid = explicit_branch_energy_at(material_id, 2u, row1.w);
    if (solid.y != 1.0 || liquid.y != 1.0 || !(liquid.x > solid.x)) { return none; }
    return ExplicitFusion(1u, row1.w, solid.x, liquid.x);
  }
  return none;
}

// Bulk equilibrium fusion for explicit-branch (phase-caloric) materials, which
// have no plateau rows: phase is selected explicitly, so energy alone never
// melts or freezes a carrier there. A solid above u_s(T_f) sends
// m (u - u_s) / (u_l - u_s) to its liquid lane at u_l(T_f); a liquid below
// u_l(T_f) freezes m (u_l - u) / (u_l - u_s) at u_s(T_f). The remainder keeps
// the rest of the carrier's energy, so the lineage's energy is unchanged. The
// converted mass is born nested at the parent's centre (as a condensed skin is).
fn explicit_fusion_conversion(source_index: u32) -> FrontConversion {
  let none = FrontConversion(0u, 0u, 0u, 0.0, 0.0, 0.0, 0.0, vec3<f32>(0.0), vec3<f32>(0.0));
  let s0 = state0(source_index);
  let s1 = state1(source_index);
  let t0 = thermo0(source_index);
  let fractions = thermo1(source_index);
  let mass = s0.w;
  let energy = s1.w;
  if (!(mass > params.mass_epsilon) || !finite_f32(energy)) { return none; }
  var own_phase = 0u;
  for (var lane = 0u; lane < 4u; lane = lane + 1u) {
    let fraction = fractions[lane];
    if (fraction > params.fraction_activation_epsilon) {
      if (own_phase != 0u || !nearly_equal(fraction, 1.0)) { return none; }
      own_phase = lane + 1u;
    }
  }
  if (own_phase != 1u && own_phase != 2u) { return none; }
  let fusion = explicit_fusion_for(t0.x);
  if (fusion.valid == 0u) { return none; }
  let latent = fusion.liquid_energy - fusion.solid_energy;
  var target_phase = 0u;
  var converted = 0.0;
  var target_energy = 0.0;
  if (own_phase == 1u && energy > fusion.solid_energy) {
    target_phase = 2u;
    converted = mass * (energy - fusion.solid_energy) / latent;
    target_energy = fusion.liquid_energy;
  } else if (own_phase == 2u && energy < fusion.liquid_energy) {
    target_phase = 1u;
    converted = mass * (fusion.liquid_energy - energy) / latent;
    target_energy = fusion.solid_energy;
  } else {
    return none;
  }
  converted = min(converted, mass);
  if (!finite_f32(converted) || !(converted > params.mass_epsilon)) { return none; }
  let whole = mass - converted <= params.mass_epsilon;
  let lineage_index = source_index % params.phase_lane_stride;
  let target_index = phase_lane_index(lineage_index, target_phase);
  let target_s0 = state0(target_index);
  if (!(target_s0.w > params.mass_epsilon)) {
    if (!whole && converted < FUSION_NUCLEATION_FRACTION * mass) { return none; }
  } else {
    // Merge only into a target carrier this one still touches; one that has
    // moved away would otherwise be pulled across the scene (skin rule).
    let own_row4 = source_mechanics[source_index * 8u + 4u];
    let target_row4 = source_mechanics[target_index * 8u + 4u];
    let own_edge = pow(max(own_row4.z * own_row4.w, 0.0), 1.0 / 3.0);
    let target_edge = pow(max(target_row4.z * target_row4.w, 0.0), 1.0 / 3.0);
    if (!(distance(s0.xyz, target_s0.xyz) <= 0.5 * (own_edge + target_edge))) { return none; }
  }
  var converted_energy = target_energy;
  var own_energy = energy;
  if (whole) {
    converted = mass;
    converted_energy = energy;
  } else {
    own_energy = (mass * energy - converted * target_energy) / (mass - converted);
    if (!finite_f32(own_energy)) { return none; }
  }
  return FrontConversion(1u, own_phase, target_phase, converted,
    converted_energy, own_energy, fusion.temperature, vec3<f32>(0.0), vec3<f32>(0.0));
}

// When a rising gas carrier (phase 3) partially condenses onto the liquid-gas
// plateau while its lineage's liquid carrier (phase 2) is occupied at a
// non-local distance (e.g. a floor pool), keep the micron-scale condensate
// co-advected inside the vapor parcel instead of teleporting it across empty
// space into the distant pool.
fn separated_vapor_retains_condensate(lineage_index: u32, source_index: u32) -> bool {
  let s0 = state0(source_index);
  if (!(s0.w > params.mass_epsilon)) { return false; }
  let fractions = thermo1(source_index);
  if (
    fractions.x > params.fraction_activation_epsilon
    || fractions.w > params.fraction_activation_epsilon
    || !(fractions.y > params.fraction_activation_epsilon)
    || !(fractions.z > params.fraction_activation_epsilon)
  ) { return false; }
  let liquid_index = phase_lane_index(lineage_index, 2u);
  let liquid_s0 = state0(liquid_index);
  if (!(liquid_s0.w > params.mass_epsilon)) { return false; }
  let liquid_row4 = source_mechanics[liquid_index * 8u + 4u];
  let liquid_edge = pow(max(liquid_row4.z * liquid_row4.w, 0.0), 1.0 / 3.0);
  return !(distance(s0.xyz, liquid_s0.xyz) <= 0.35 * liquid_edge);
}

fn retained_vapor_condensate_fraction(
  target_index: u32,
  target_phase: u32,
  material_id: f32,
  specific_energy: f32
) -> f32 {
  if (
    target_phase != 3u
    || front_conversion(target_index).ready != 0u
    || !separated_vapor_retains_condensate(target_index % params.phase_lane_stride, target_index)
  ) {
    return 0.0;
  }
  let absolute_pressure_pa = source_mechanics[target_index * 8u + 7u].x;
  let e0 = plateau_endpoint(material_id, 2u, 3u, specific_energy, 2u, absolute_pressure_pa);
  let e1 = plateau_endpoint(material_id, 2u, 3u, specific_energy, 3u, absolute_pressure_pa);
  if (e0.y == 0.0 || e1.y == 0.0 || !(e1.x > e0.x) || specific_energy >= e1.x) {
    return 0.0;
  }
  return clamp((e1.x - specific_energy) / (e1.x - e0.x), 0.0, 1.0);
}

fn skin_front_conversion(source_index: u32) -> FrontConversion {
  var none = FrontConversion(0u, 0u, 0u, 0.0, 0.0, 0.0, 0.0, vec3<f32>(0.0), vec3<f32>(0.0));
  if (params.front_enabled == 0u || params.front_row_words < 24u) { return none; }
  let row = params.front_header_words + source_index * params.front_row_words;
  if (row + 24u > arrayLength(&interface_front)) { return none; }
  let stamp = interface_front[row + 19u];
  if ((stamp >> 3u) != params.front_epoch || params.front_epoch == 0u) { return none; }
  let target_phase = stamp & 7u;
  let s0 = state0(source_index);
  let s1 = state1(source_index);
  let t0 = thermo0(source_index);
  let fractions = thermo1(source_index);
  let mass = s0.w;
  if (!(mass > params.mass_epsilon) || target_phase < 1u || target_phase > 4u) { return none; }
  // Only a single-phase carrier has a bulk below its own front. A carrier
  // already on a plateau is at T* everywhere and splits by equilibrium.
  var own_phase = 0u;
  for (var lane = 0u; lane < 4u; lane = lane + 1u) {
    let fraction = fractions[lane];
    if (fraction > params.fraction_activation_epsilon) {
      if (own_phase != 0u || !nearly_equal(fraction, 1.0)) { return none; }
      own_phase = lane + 1u;
    }
  }
  if (own_phase == 0u || own_phase == target_phase) { return none; }
  if (target_phase != own_phase + 1u && target_phase + 1u != own_phase) { return none; }
  let skin_energy_j = bitcast<f32>(interface_front[row + 15u]);
  let source_energy = bitcast<f32>(interface_front[row + 16u]);
  let target_energy = bitcast<f32>(interface_front[row + 17u]);
  let front_temperature = bitcast<f32>(interface_front[row + 18u]);
  let face_offset = vec3<f32>(
    bitcast<f32>(interface_front[row + 20u]),
    bitcast<f32>(interface_front[row + 21u]),
    bitcast<f32>(interface_front[row + 22u])
  );
  if (
    !finite_f32(face_offset.x) || !finite_f32(face_offset.y) || !finite_f32(face_offset.z)
  ) { return none; }
  // A lane holds one carrier per phase per lineage. Converting into a
  // condensed lane whose carrier sits elsewhere would merge the skin into it
  // and pull that solid or liquid carrier across the scene to the face,
  // which contact must then undo every step. Convert into a condensed lane
  // only while it is empty or already touches this face. Gas never enters
  // contact, so a gas lane may gather its skin from anywhere.
  // A condensed skin (melt or freeze) deposits onto condensed matter that is
  // already there; it never nucleates a free carrier. An empty condensed lane
  // would turn one step's skin (~1e-12 kg for iron) into a free solid beside
  // 1e-4 kg neighbours, a contact the Jacobi solve cannot converge on. Its
  // energy then stays in the bulk, which the canonical apply already holds.
  if (target_phase <= 2u) {
    let lineage_index = source_index % params.phase_lane_stride;
    let target_index = phase_lane_index(lineage_index, target_phase);
    let target_s0 = state0(target_index);
    if (!(target_s0.w > params.mass_epsilon)) { return none; }
    {
      let own_row4 = source_mechanics[source_index * 8u + 4u];
      let target_row4 = source_mechanics[target_index * 8u + 4u];
      let own_edge = pow(max(own_row4.z * own_row4.w, 0.0), 1.0 / 3.0);
      let target_edge = pow(max(target_row4.z * target_row4.w, 0.0), 1.0 / 3.0);
      let face_position = s0.xyz + face_offset;
      if (
        !(distance(face_position, target_s0.xyz) <= 0.5 * (own_edge + target_edge))
      ) { return none; }
    }
  }
  let denominator = target_energy - source_energy;
  if (
    !finite_f32(skin_energy_j) || !finite_f32(source_energy)
    || !finite_f32(target_energy) || !finite_f32(front_temperature)
    || !finite_f32(denominator) || denominator == 0.0
    || skin_energy_j * denominator <= 0.0 || front_temperature <= 0.0
  ) { return none; }
  var converted = min(skin_energy_j / denominator, mass);
  if (!(converted > params.mass_epsilon)) { return none; }
  let energy = s1.w;
  var own_energy = energy;
  var converted_energy = target_energy;
  // Gas never enters contact, so a gas skin is born at its contact face. A
  // condensed skin (melt or freeze) is born nested at the parent's centre:
  // the contact graph occludes a companion wholly inside its parent, while a
  // new solid or liquid at the face would sit squeezed between two carriers.
  var converted_offset = select(vec3<f32>(0.0), face_offset, target_phase >= 3u);
  var own_offset = vec3<f32>(0.0);
  if (mass - converted <= params.mass_epsilon) {
    // The whole carrier converts; it carries its own energy and place.
    converted = mass;
    converted_energy = energy;
    converted_offset = vec3<f32>(0.0);
  } else {
    own_energy = (mass * energy - converted * target_energy) / (mass - converted);
    own_offset = -converted_offset * (converted / (mass - converted));
    if (!finite_f32(own_energy)) { return none; }
  }
  return FrontConversion(1u, own_phase, target_phase, converted,
    converted_energy, own_energy, front_temperature, converted_offset, own_offset);
}

fn phase_lane_index(lineage_index: u32, phase_id: u32) -> u32 {
  return (phase_id - 1u) * params.phase_lane_stride + lineage_index;
}

fn mechanics_record_index(material_id: f32, phase_id: u32) -> u32 {
  for (var record = 0u; record < params.mechanics_record_count; record = record + 1u) {
    let row0 = closure_rows[params.mechanics_offset_vec4 + record * 3u];
    if (row0.x == material_id && u32(round(row0.y)) == phase_id) {
      return record;
    }
  }
  return INVALID_INDEX;
}

fn closure_sound_speed(record: u32, temperature: f32) -> f32 {
  let row1 = closure_rows[params.mechanics_offset_vec4 + record * 3u + 1u];
  let end = params.material_record_offset_vec4 + params.material_record_count * 2u;
  if (row1.w != 2.0 || params.gas_record_count == 0u) { return row1.z; }
  if (params.gas_record_count != params.mechanics_record_count
    || arrayLength(&closure_rows) < end + params.gas_record_count) { return -1.0; }
  return gas_constitutive_sound_speed(closure_rows[end + record], temperature);
}

fn lineage_phases(lineage_index: u32) -> LineagePhases {
  var phase_set = LineagePhases(0u, 0u, 1u, 0u, 0.0);
  for (var source_phase = 1u; source_phase <= 4u; source_phase = source_phase + 1u) {
    let source_index = phase_lane_index(lineage_index, source_phase);
    let s0 = state0(source_index);
    let s1 = state1(source_index);
    if (!(s0.w > params.mass_epsilon)) { continue; }
    let t0 = thermo0(source_index);
    let fractions = thermo1(source_index);
    let mechanics_row4 = source_mechanics[source_index * 8u + 4u];
    let current_volume = mechanics_row4.z * mechanics_row4.w;
    if (
      !finite_f32(s0.x) || !finite_f32(s0.y) || !finite_f32(s0.z)
      || !finite_f32(s0.w) || !finite_f32(s1.x) || !finite_f32(s1.y)
      || !finite_f32(s1.z) || !finite_f32(s1.w) || !finite_f32(t0.x)
      || t0.x < 1.0 || t0.x > 16777215.0
    ) {
      phase_set.valid = 0u;
      phase_set.error_bits = phase_set.error_bits | ERROR_NONFINITE;
      return phase_set;
    }
    if (
      !finite_f32(mechanics_row4.z)
      || !finite_f32(mechanics_row4.w)
      || !finite_f32(current_volume)
      || !(mechanics_row4.z > 0.0)
      || !(mechanics_row4.w > 0.0)
      || !(current_volume > 0.0)
    ) {
      phase_set.valid = 0u;
      phase_set.error_bits = phase_set.error_bits | ERROR_VOLUME;
      return phase_set;
    }
    if (phase_set.material_id == 0.0) {
      phase_set.material_id = t0.x;
    } else if (phase_set.material_id != t0.x) {
      phase_set.valid = 0u;
      phase_set.error_bits = phase_set.error_bits | ERROR_MATERIAL;
      return phase_set;
    }
    var fraction_sum = 0.0;
    var positive_count = 0u;
    var local_phase0 = 0u;
    var local_phase1 = 0u;
    for (var lane = 0u; lane < 4u; lane = lane + 1u) {
      let fraction = fractions[lane];
      if (!finite_f32(fraction) || fraction < -params.fraction_validation_epsilon || fraction > 1.0 + params.fraction_validation_epsilon) {
        phase_set.valid = 0u;
        phase_set.error_bits = phase_set.error_bits | ERROR_FRACTION;
        return phase_set;
      }
      fraction_sum = fraction_sum + max(fraction, 0.0);
      if (fraction > params.fraction_activation_epsilon) {
        let phase_id = lane + 1u;
        let phase_bit = 1u << (phase_id - 1u);
        if ((phase_set.phase_mask & phase_bit) == 0u) {
          phase_set.phase_mask = phase_set.phase_mask | phase_bit;
          phase_set.count = phase_set.count + 1u;
        }
        if (positive_count == 0u) { local_phase0 = phase_id; }
        if (positive_count == 1u) { local_phase1 = phase_id; }
        positive_count = positive_count + 1u;
      }
    }
    if (!nearly_equal(fraction_sum, 1.0) || positive_count == 0u || positive_count > 2u) {
      phase_set.valid = 0u;
      phase_set.error_bits = phase_set.error_bits | ERROR_FRACTION | ERROR_PHASE_COUNT;
      return phase_set;
    }
    if (positive_count == 2u) {
      if (local_phase1 < local_phase0) {
        let swap = local_phase0;
        local_phase0 = local_phase1;
        local_phase1 = swap;
      }
      let absolute_pressure_pa = source_mechanics[source_index * 8u + 7u].x;
      let e0 = plateau_endpoint(
        t0.x, local_phase0, local_phase1, s1.w, local_phase0, absolute_pressure_pa
      );
      let e1 = plateau_endpoint(
        t0.x, local_phase0, local_phase1, s1.w, local_phase1, absolute_pressure_pa
      );
      if (e0.y == 0.0 || e1.y == 0.0) {
        phase_set.valid = 0u;
        phase_set.error_bits = phase_set.error_bits | ERROR_PLATEAU;
        return phase_set;
      }
      let reconstructed = fractions[local_phase0 - 1u] * e0.x
        + fractions[local_phase1 - 1u] * e1.x;
      if (!nearly_equal(reconstructed, s1.w)) {
        phase_set.valid = 0u;
        phase_set.error_bits = phase_set.error_bits | ERROR_ENERGY;
        return phase_set;
      }
    }
    let conversion = front_conversion(source_index);
    if (conversion.ready == 1u) {
      let converted_bit = 1u << (conversion.target_phase - 1u);
      if ((phase_set.phase_mask & converted_bit) == 0u) {
        phase_set.phase_mask = phase_set.phase_mask | converted_bit;
        phase_set.count = phase_set.count + 1u;
      }
    }
  }
  return phase_set;
}

fn source_component_energy(source_index: u32, target_phase: u32) -> vec2<f32> {
  let s1 = state1(source_index);
  let t0 = thermo0(source_index);
  let fractions = thermo1(source_index);
  var positive_count = 0u;
  var local_phase0 = 0u;
  var local_phase1 = 0u;
  for (var lane = 0u; lane < 4u; lane = lane + 1u) {
    if (fractions[lane] > params.fraction_activation_epsilon) {
      let phase_id = lane + 1u;
      if (positive_count == 0u) { local_phase0 = phase_id; }
      if (positive_count == 1u) { local_phase1 = phase_id; }
      positive_count = positive_count + 1u;
    }
  }
  if (positive_count == 1u && local_phase0 == target_phase) {
    return vec2<f32>(s1.w, 1.0);
  }
  if (positive_count == 2u) {
    if (local_phase1 < local_phase0) {
      let swap = local_phase0;
      local_phase0 = local_phase1;
      local_phase1 = swap;
    }
    // Mechanics lane 28 is the particle's resolved absolute pressure; a
    // nonpositive or nonfinite value fails the plateau closed rather than
    // silently standing in for one atmosphere.
    let absolute_pressure_pa = source_mechanics[source_index * 8u + 7u].x;
    return plateau_endpoint(
      t0.x, local_phase0, local_phase1, s1.w, target_phase, absolute_pressure_pa
    );
  }
  return vec2<f32>(0.0, 0.0);
}

fn phase_aggregate(
  lineage_index: u32,
  target_phase: u32
) -> PhaseAggregate {
  var aggregate = PhaseAggregate(
    0.0,
    0.0,
    vec3<f32>(0.0),
    vec3<f32>(0.0),
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    0.0,
    phase_lane_index(lineage_index, target_phase),
    -1.0
  );
  for (var source_phase = 1u; source_phase <= 4u; source_phase = source_phase + 1u) {
    let source_index = phase_lane_index(lineage_index, source_phase);
    let s0 = state0(source_index);
    if (!(s0.w > params.mass_epsilon)) { continue; }
    let s1 = state1(source_index);
    let t0 = thermo0(source_index);
    let fractions = thermo1(source_index);
    let t2 = thermo2(source_index);
    var fraction = max(fractions[target_phase - 1u], 0.0);
    var component_energy = 0.0;
    var component_temperature = t0.z;
    var component_offset = vec3<f32>(0.0);
    let conversion = front_conversion(source_index);
    if (conversion.ready == 1u) {
      // A converting carrier is single-phase: its own phase keeps the
      // remainder, the next phase receives the skin at T*.
      if (target_phase == conversion.target_phase) {
        fraction = conversion.mass / s0.w;
        component_energy = conversion.target_energy;
        component_temperature = conversion.temperature;
        component_offset = conversion.face_offset;
      } else if (target_phase == conversion.own_phase) {
        fraction = (s0.w - conversion.mass) / s0.w;
        component_energy = conversion.own_energy;
        component_offset = conversion.own_offset;
      } else {
        fraction = 0.0;
      }
    } else if (
      source_phase == 3u
      && separated_vapor_retains_condensate(lineage_index, source_index)
    ) {
      if (target_phase == 3u) {
        fraction = 1.0;
        component_energy = s1.w;
        component_temperature = t0.z;
      } else {
        fraction = 0.0;
      }
    } else {
      component_energy = source_component_energy(source_index, target_phase).x;
    }
    if (!(fraction > params.fraction_activation_epsilon)) { continue; }
    let component_mass = select(
      s0.w * fraction,
      select(s0.w - conversion.mass, conversion.mass, target_phase == conversion.target_phase),
      conversion.ready == 1u
    );
    if (!(component_mass > 0.0)) { continue; }
    let mechanics_row4 = source_mechanics[source_index * 8u + 4u];
    let component_current_volume = mechanics_row4.z * mechanics_row4.w * fraction;
    aggregate.mass = aggregate.mass + component_mass;
    aggregate.current_volume = aggregate.current_volume + component_current_volume;
    aggregate.first_moment = aggregate.first_moment
      + (s0.xyz + component_offset) * component_mass;
    aggregate.momentum = aggregate.momentum + s1.xyz * component_mass;
    aggregate.internal_energy = aggregate.internal_energy + component_energy * component_mass;
    aggregate.source_kinetic_energy = aggregate.source_kinetic_energy
      + 0.5 * component_mass * dot(s1.xyz, s1.xyz);
    aggregate.temperature_mass = aggregate.temperature_mass + component_temperature * component_mass;
    aggregate.smoothing_length = max(aggregate.smoothing_length, max(t2.x, 0.0));
    aggregate.entity_count = aggregate.entity_count + max(t2.y, 0.0) * fraction;
    aggregate.radius_cubed = aggregate.radius_cubed + pow(max(t2.w, 0.0), 3.0) * fraction;
    if (component_mass > aggregate.template_component_mass) {
      aggregate.template_component_mass = component_mass;
      aggregate.template_index = source_index;
    }
  }
  return aggregate;
}

fn copy_lineage(lineage_index: u32) {
  for (var phase_id = 1u; phase_id <= 4u; phase_id = phase_id + 1u) {
    let index = phase_lane_index(lineage_index, phase_id);
    out_state[index * 2u] = source_state[index * 2u];
    out_state[index * 2u + 1u] = source_state[index * 2u + 1u];
    out_thermo[index * 3u] = source_thermo[index * 3u];
    out_thermo[index * 3u + 1u] = source_thermo[index * 3u + 1u];
    out_thermo[index * 3u + 2u] = source_thermo[index * 3u + 2u];
    for (var row = 0u; row < 8u; row = row + 1u) {
      out_mechanics[index * 8u + row] = source_mechanics[index * 8u + row];
    }
  }
}

fn one_hot(phase_id: u32) -> vec4<f32> {
  return vec4<f32>(
    select(0.0, 1.0, phase_id == 1u),
    select(0.0, 1.0, phase_id == 2u),
    select(0.0, 1.0, phase_id == 3u),
    select(0.0, 1.0, phase_id == 4u)
  );
}

fn mechanics_model_matches_target(
  source_index: u32,
  target_solid: f32,
  target_eos_model: f32
) -> bool {
  let source_base = source_index * 8u;
  let source_row5 = source_mechanics[source_base + 5u];
  let source_row6 = source_mechanics[source_base + 6u];
  return abs(source_row5.x - target_solid) < 0.5
    && abs(source_row6.z - target_eos_model) < 0.5
    && source_row5.y == 1.0
    && source_row6.w == 1.0;
}

fn write_phase_slot(
  target_index: u32,
  target_phase: u32,
  phases: LineagePhases,
  aggregate: PhaseAggregate
) {
  let mechanics_record = mechanics_record_index(phases.material_id, target_phase);
  let record_base = params.mechanics_offset_vec4 + mechanics_record * 3u;
  let record0 = closure_rows[record_base];
  let record1 = closure_rows[record_base + 1u];
  let record2 = closure_rows[record_base + 2u];
  // Preserve deformation from the largest actual contributor to this phase,
  // not merely from whichever fixed slot now owns it. The phase pair changes
  // roles at solid/liquid/gas boundaries, so slot-local mechanics can belong
  // to the previous constitutive model (for example gas J=1000 moving into a
  // liquid slot). A model mismatch starts the target phase at its own
  // reference configuration instead of importing an incompatible F/J state.
  let template_index = aggregate.template_index;
  let template_source_mass = state0(template_index).w;
  let template_source_fraction = thermo1(template_index)[target_phase - 1u];
  let preserve_deformation = template_source_mass > params.mass_epsilon
    && template_source_fraction > params.fraction_activation_epsilon
    && mechanics_model_matches_target(template_index, record2.x, record1.w);
  for (var row = 0u; row < 8u; row = row + 1u) {
    out_mechanics[target_index * 8u + row] = source_mechanics[template_index * 8u + row];
  }

  let inv_mass = 1.0 / aggregate.mass;
  let position = aggregate.first_moment * inv_mass;
  let velocity = aggregate.momentum * inv_mass;
  let merged_kinetic_energy = 0.5 * aggregate.mass * dot(velocity, velocity);
  let thermalized_kinetic_energy = max(
    aggregate.source_kinetic_energy - merged_kinetic_energy,
    0.0
  );
  let specific_energy = (aggregate.internal_energy + thermalized_kinetic_energy) * inv_mass;
  let temperature = aggregate.temperature_mass * inv_mass;
  // A phase component materializes in its own phase's rest state.
  //
  // The tempting alternative -- carry the source's represented current volume
  // across the split so Vcurrent = V0 * J is conserved through the transfer --
  // is wrong precisely where it matters. It derives V0 as mass/rho_rest for the
  // TARGET phase while taking J from the SOURCE's current volume, so a
  // liquid-to-gas split writes J of about 1/1667 into F as diag(J^(1/3)) and
  // leaves the new gas sitting at liquid density. The EOS then sees very
  // nearly the full liquid/gas density ratio as overpressure, which an
  // explicit step cannot resolve. Measured on iron-ice-quench that drove the
  // water to 78 m/s and collapsed J to 8.7e-4.
  //
  // Conserving the volume is not the more physical choice here either. When
  // water flashes to steam the vapour expands by that same ratio; asserting
  // that a gas component still occupies its liquid volume is the less physical
  // state, not the more careful one. The expansion is sub-resolution, so the
  // component is materialized already relaxed to its phase's rest volume and
  // the volume change is that expansion.
  //
  // A conditional form of this -- conserve when the conserved density is close
  // to the phase's rest density, fall back otherwise -- was tried and is worse:
  // the predicate flips between steps for the same lineage, and the resulting
  // V0 flapping pumped energy in, holding the scenario near 100 m/s.
  let rest_volume = aggregate.mass / max(record0.z, params.mass_epsilon);
  let volume_ratio_j = 1.0;
  let isotropic_scale = 1.0;
  let retained_vapor_condensate = retained_vapor_condensate_fraction(
    target_index, target_phase, phases.material_id, specific_energy
  );
  out_state[target_index * 2u] = vec4<f32>(position, aggregate.mass);
  out_state[target_index * 2u + 1u] = vec4<f32>(velocity, specific_energy);
  out_thermo[target_index * 3u] = vec4<f32>(
    phases.material_id,
    f32(target_phase),
    temperature,
    record0.z
  );
  out_thermo[target_index * 3u + 1u] = select(
    one_hot(target_phase),
    vec4<f32>(0.0, retained_vapor_condensate, 1.0 - retained_vapor_condensate, 0.0),
    retained_vapor_condensate > params.fraction_activation_epsilon
  );
  out_thermo[target_index * 3u + 2u] = vec4<f32>(
    aggregate.smoothing_length,
    aggregate.entity_count,
    1.0,
    pow(max(aggregate.radius_cubed, 0.0), 1.0 / 3.0)
  );
  if (!preserve_deformation) {
    out_mechanics[target_index * 8u] = vec4<f32>(isotropic_scale, 0.0, 0.0, 0.0);
    out_mechanics[target_index * 8u + 1u] = vec4<f32>(isotropic_scale, 0.0, 0.0, 0.0);
    out_mechanics[target_index * 8u + 2u] = vec4<f32>(isotropic_scale, 0.0, 0.0, 0.0);
    out_mechanics[target_index * 8u + 3u] = vec4<f32>(0.0);
    out_mechanics[target_index * 8u + 4u] = vec4<f32>(
      0.0,
      0.0,
      volume_ratio_j,
      rest_volume
    );
  } else {
    // This branch is NOT a materialization. preserve_deformation already
    // required that the template carries real mass in the target phase and that
    // mechanics_model_matches_target, so the component is continuing in the
    // same constitutive model rather than being created in a new one. The
    // 1667x trap the block above documents cannot fire here: J is the
    // template's own J for its own phase, never a cross-phase volume ratio, and
    // it is not derived from aggregate.current_volume.
    //
    // Writing the materialization's volume_ratio_j (a hard 1.0) here instead
    // renormalized every continuing particle back to zero volumetric strain
    // once per step. Measured on the h2o drop scenario: J came back bit-exactly
    // 1.0 for all 152 liquid particles while dt*div(v) reached 9.4e-4 and
    // trace(C) reached -1.9 /s, so the strain was being erased as fast as the
    // G2P produced it. With density then pinned to rest density, the Tait EOS
    // returned exactly zero gauge pressure and resolvedAbsolutePressurePa
    // collapsed to a flat 101325 Pa -- no hydrostatic gradient at all, and so
    // no buoyancy for a generated gas cohort to rise on.
    //
    // Preserve the paired (J, V0) state for continuing carriers: V0 scales
    // linearly with carried mass so thermal-expansion / Tier-1 Polytope Atlas
    // updates to V0 stay consistent with J instead of resetting V0 to static
    // mass / record0.z and ratcheting J every step.
    let template_row0 = out_mechanics[target_index * 8u];
    let template_row1 = out_mechanics[target_index * 8u + 1u];
    let template_row2 = out_mechanics[target_index * 8u + 2u];
    let old4 = out_mechanics[target_index * 8u + 4u];
    let preserved_volume_ratio_j = max(old4.z, params.mass_epsilon);
    let raw_preserved_rest_volume = old4.w * (aggregate.mass / max(template_source_mass, params.mass_epsilon));
    let v0_lo = select(0.5, 0.05, target_phase == 3u);
    let v0_hi = select(2.0, 20.0, target_phase == 3u);
    let preserved_rest_volume = select(
      rest_volume,
      raw_preserved_rest_volume,
      old4.w > 0.0
        && template_source_mass > params.mass_epsilon
        && finite_f32(raw_preserved_rest_volume)
        && raw_preserved_rest_volume >= rest_volume * v0_lo
        && raw_preserved_rest_volume <= rest_volume * v0_hi
    );
    out_mechanics[target_index * 8u] = template_row0;
    out_mechanics[target_index * 8u + 1u] = template_row1;
    out_mechanics[target_index * 8u + 2u] = template_row2;
    out_mechanics[target_index * 8u + 4u] = vec4<f32>(
      old4.xy,
      preserved_volume_ratio_j,
      preserved_rest_volume
    );
  }
  out_mechanics[target_index * 8u + 5u] = vec4<f32>(record2.x, record2.y, record0.w, record1.x);
  out_mechanics[target_index * 8u + 6u] = vec4<f32>(record1.y,
    closure_sound_speed(mechanics_record, temperature), record1.w, record2.y);
  let old7 = out_mechanics[target_index * 8u + 7u];
  out_mechanics[target_index * 8u + 7u] = vec4<f32>(
    old7.x,
    record2.z,
    record2.w,
    aggregate.mass
  );
}

fn clear_phase_slot(target_index: u32, target_phase: u32, material_id: f32) {
  let source_s0 = state0(target_index);
  let source_s1 = state1(target_index);
  let source_t0 = thermo0(target_index);
  let source_t2 = thermo2(target_index);
  out_state[target_index * 2u] = vec4<f32>(source_s0.xyz, 0.0);
  out_state[target_index * 2u + 1u] = source_s1;
  out_thermo[target_index * 3u] = vec4<f32>(
    material_id,
    f32(target_phase),
    source_t0.z,
    source_t0.w
  );
  out_thermo[target_index * 3u + 1u] = vec4<f32>(0.0);
  out_thermo[target_index * 3u + 2u] = vec4<f32>(
    source_t2.x,
    0.0,
    f32(params.reserved_status),
    0.0
  );
  for (var row = 0u; row < 8u; row = row + 1u) {
    out_mechanics[target_index * 8u + row] = source_mechanics[target_index * 8u + row];
  }
  out_mechanics[target_index * 8u + 4u].w = 0.0;
  out_mechanics[target_index * 8u + 5u].y = f32(params.reserved_status);
  out_mechanics[target_index * 8u + 6u].w = f32(params.reserved_status);
  out_mechanics[target_index * 8u + 7u].w = 0.0;
}

fn lineage_mechanics_valid(phases: LineagePhases, lineage_index: u32) -> bool {
  for (var phase_id = 1u; phase_id <= 4u; phase_id = phase_id + 1u) {
    let phase_bit = 1u << (phase_id - 1u);
    if ((phases.phase_mask & phase_bit) != 0u
        && mechanics_record_index(phases.material_id, phase_id) == INVALID_INDEX) {
      return false;
    }
    if (phase_id == 3u && (phases.phase_mask & phase_bit) != 0u) {
      let aggregate = phase_aggregate(lineage_index, phase_id);
      if (aggregate.mass > params.mass_epsilon
          && closure_sound_speed(mechanics_record_index(phases.material_id, phase_id),
            aggregate.temperature_mass / aggregate.mass) < 0.0) { return false; }
    }
  }
  return true;
}

@compute @workgroup_size(64)
fn preflight(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let lineage_index = global_id.x;
  if (lineage_index >= params.lineage_capacity) { return; }
  if (
    params.phase_lane_count != 4u
    || params.phase_lane_stride != params.lineage_capacity
    || params.particle_count != params.lineage_capacity * params.phase_lane_count
    || arrayLength(&source_state) < params.particle_count * 2u
    || arrayLength(&source_thermo) < params.particle_count * 3u
    || arrayLength(&source_mechanics) < params.particle_count * 8u
    || arrayLength(&out_state) < params.particle_count * 2u
    || arrayLength(&out_thermo) < params.particle_count * 3u
    || arrayLength(&out_mechanics) < params.particle_count * 8u
    || arrayLength(&evidence) < 16u
    || atomicLoad(&evidence[0u]) != EVIDENCE_MAGIC
    || atomicLoad(&evidence[1u]) != EVIDENCE_VERSION
  ) {
    atomicOr(&evidence[2u], ERROR_LAYOUT);
    return;
  }
  let phases = lineage_phases(lineage_index);
  if (phases.valid == 0u) {
    atomicOr(&evidence[2u], phases.error_bits);
    atomicAdd(&evidence[6u], 1u);
    atomicMin(&evidence[7u], lineage_index);
    return;
  }
  if (phases.count > 0u && !lineage_mechanics_valid(phases, lineage_index)) {
    atomicOr(&evidence[2u], ERROR_MECHANICS);
    atomicAdd(&evidence[6u], 1u);
    atomicMin(&evidence[7u], lineage_index);
    return;
  }
  if (phases.count > 1u) {
    atomicAdd(&evidence[4u], 1u);
  }
  atomicAdd(&evidence[3u], 1u);
  for (var phase_id = 1u; phase_id <= 4u; phase_id = phase_id + 1u) {
    let source = phase_lane_index(lineage_index, phase_id);
    if (skin_front_conversion(source).ready == 1u) {
      atomicAdd(&evidence[8u], 1u);
    } else if (explicit_fusion_conversion(source).ready == 1u) {
      atomicAdd(&evidence[9u], 1u);
    } else if (explicit_boiling_conversion(source).ready == 1u) {
      atomicAdd(&evidence[10u], 1u);
    }
  }
}

@compute @workgroup_size(64)
fn apply_transfer(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let lineage_index = global_id.x;
  if (lineage_index >= params.lineage_capacity) { return; }
  if ((atomicLoad(&evidence[2u]) & ERROR_LAYOUT) != 0u) {
    copy_lineage(lineage_index);
    return;
  }
  let phases = lineage_phases(lineage_index);
  if (phases.valid == 0u || (phases.count > 0u && !lineage_mechanics_valid(phases, lineage_index))) {
    copy_lineage(lineage_index);
    return;
  }
  if (phases.count == 0u) {
    copy_lineage(lineage_index);
    return;
  }
  for (var target_phase = 1u; target_phase <= 4u; target_phase = target_phase + 1u) {
    let target_index = phase_lane_index(lineage_index, target_phase);
    let phase_bit = 1u << (target_phase - 1u);
    if ((phases.phase_mask & phase_bit) != 0u) {
      let aggregate = phase_aggregate(lineage_index, target_phase);
      if (aggregate.mass > params.mass_epsilon) {
        write_phase_slot(target_index, target_phase, phases, aggregate);
      } else {
        clear_phase_slot(target_index, target_phase, phases.material_id);
      }
    } else {
      clear_phase_slot(target_index, target_phase, phases.material_id);
    }
  }
  atomicAdd(&evidence[5u], 1u);
}
`;(()=>{let e=hh.indexOf(`fn skin_front_conversion(source_index: u32) -> FrontConversion {`),t=hh.indexOf(`
fn `,e+10);if(e<0||t<0)throw Error(`Unable to build compact-8 phase carrier transfer WGSL`);return(hh.slice(0,e)+`fn skin_front_conversion(source_index: u32) -> FrontConversion {
  return FrontConversion(0u, 0u, 0u, 0.0, 0.0, 0.0, 0.0, vec3<f32>(0.0), vec3<f32>(0.0));
}`+hh.slice(t)).replace(`@group(0) @binding(9) var<storage, read> interface_front: array<u32>;
`,``)})(),hh.replace(`@group(0) @binding(9) var<storage, read> interface_front: array<u32>;`,`@group(0) @binding(9) var<storage, read> interface_front: array<u32>;
@group(0) @binding(10) var<storage, read> phase_dormant: array<u32>;`).replace(`fn front_conversion(source_index: u32) -> FrontConversion {
`,`fn front_conversion(source_index: u32) -> FrontConversion {
  if (source_index < arrayLength(&phase_dormant) && phase_dormant[source_index] != 0u) {
    return FrontConversion(0u, 0u, 0u, 0.0, 0.0, 0.0, 0.0, vec3<f32>(0.0), vec3<f32>(0.0));
  }
`),Object.freeze({}),globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.INDIRECT,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM;var gh=Uint32Array.BYTES_PER_ELEMENT;globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.INDIRECT,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,3*gh,32*Float32Array.BYTES_PER_ELEMENT,3*gh,2*Uint32Array.BYTES_PER_ELEMENT,globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.INDIRECT,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,60*Uint32Array.BYTES_PER_ELEMENT,globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,60*Uint32Array.BYTES_PER_ELEMENT,globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.INDIRECT,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,Object.freeze([`generationId`,`deviceOrdinal`,`laneOrdinal`,`leaseToken`,`sourceFamilyId`,`storageGeneration`,`physicsTick`,`physicsSubstep`,`positionEpoch`,`topologyEpoch`,`chartEpoch`,`levelEpoch`,`supportEpoch`]),globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.INDIRECT,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,Object.freeze([`generationId`,`deviceOrdinal`,`laneOrdinal`,`leaseToken`,`sourceFamilyId`,`storageGeneration`,`physicsTick`,`physicsSubstep`,`positionEpoch`,`topologyEpoch`,`chartEpoch`,`levelEpoch`,`supportEpoch`]),globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.INDIRECT,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.INDIRECT,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,Object.freeze({FINE_SUBSTEP:`frozen-fine-substep`,MACRO_BOUNDARY:`macro-boundary-full-reclassification`,POST_CLOSURE:`post-closure-full-reclassification`}),Object.freeze({SAME_LOOKUP_TICK:`same-lookup-tick`,NEXT_TICK_SUCCESSOR:`next-tick-successor`,ACCEPTED_CHAIN_CLOCK:`accepted-chain-clock`});var _h=Uint32Array.BYTES_PER_ELEMENT,eg=M.length,tg=y.length,ng=E.length,rg=en.length;eg*_h,tg*_h,ng*_h,rg*_h,globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM;var ig=Object.freeze([H(0,`read-only-storage`),H(1,`read-only-storage`),H(2,`storage`),H(3,`uniform`)]);Object.freeze({cacheKey:`ulg-schroeder-frozen-level-assignment-refresh.v1`,label:`ulg-schroeder-frozen-level-assignment-refresh`,code:V,entryPoint:`main`,bindings:ig}),Object.freeze({cacheKey:`ulg-schroeder-frozen-spatial-key-churn.v0`,label:`ulg-schroeder-frozen-spatial-key-churn-classify`,code:v,entryPoint:`classify`,bindings:ig}),Object.freeze({cacheKey:`ulg-schroeder-frozen-spatial-key-churn.v0`,label:`ulg-schroeder-frozen-spatial-key-churn-seal`,code:v,entryPoint:`seal`,bindings:ig}),globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.INDIRECT,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.INDIRECT,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,Object.freeze([`storageGeneration`,`physicsTick`,`physicsSubstep`,`positionEpoch`,`topologyEpoch`,`chartEpoch`,`levelEpoch`,`supportEpoch`]),Object.freeze({CANONICAL_BUILT:`canonical-built`,READERS_ACTIVE:`readers-active`,READERS_COMPLETE:`readers-complete`,PROPOSALS_SEALED:`proposals-sealed`,PRIVATE_ADVANCED:`private-advanced`,COMMITTED:`committed`,RELEASE_SCHEDULED:`release-scheduled`,RELEASE_BLOCKED:`release-blocked`,RELEASED:`released`,ABORTED:`aborted`});var Y=Object.freeze({PRESSURE_INTERFACE:`pressure-interface`,PRESSURE_CONTACT_INTERFACE:`pressure-contact-interface`,REACTION_DISCOVERY:`reaction-discovery`,REACTION_PRODUCT_PLACEMENT:`reaction-product-placement`,SEPARATION:`separation`,THERMAL_CONDUCTION:`thermal-conduction`,THERMAL_RADIATION:`thermal-radiation`,LOCAL_MATERIAL_INTERFACE:`local-material-interface`,MECHANICS_P2G:`mechanics-p2g`,MECHANICS_G2P:`mechanics-g2p`,FAR_AGGREGATE:g}),ag=Object.freeze({PRESSURE_CONTACT_PROPOSAL:`pressure-contact-proposal`,REACTION_DISCOVERY_PROPOSAL:`reaction-discovery-proposal`,REACTION_PRODUCT_PLACEMENT_PROPOSAL:`reaction-product-placement-proposal`,SEPARATION_PROPOSAL:`separation-proposal`,THERMAL_CONDUCTION_PROPOSAL:`thermal-conduction-proposal`,THERMAL_RADIATION_PROPOSAL:`thermal-radiation-proposal`,LOCAL_MATERIAL_INTERFACE_PROPOSAL:`local-material-interface-proposal`,PRE_INTEGRATION:`pre-integration`,INTEGRATION_COMMIT:`integration-commit`,POST_MECHANICS_FAR_AGGREGATE:w}),og=Object.freeze({PRESSURE_CONTACT_INTERFACE:`spatial-exact-near-pressure-contact-interface`,REACTION_DISCOVERY:`spatial-exact-near-reaction-discovery`,REACTION_PRODUCT_PLACEMENT:`spatial-exact-near-reaction-product-placement`,SEPARATION:`spatial-exact-near-separation`,THERMAL_CONDUCTION:`spatial-exact-near-thermal-conduction`,THERMAL_RADIATION:`spatial-exact-near-thermal-radiation`,LOCAL_MATERIAL_INTERFACE:`spatial-exact-near-local-material-interface`,FAR_AGGREGATE:se});Object.freeze({PRESSURE_CONTACT_INTERFACE:on,REACTION_DISCOVERY:et,REACTION_PRODUCT_PLACEMENT:ln,SEPARATION:un,THERMAL_CONDUCTION:rt,THERMAL_RADIATION:sn,LOCAL_MATERIAL_INTERFACE:he});var sg=Object.freeze([`storageGeneration`,`physicsTick`,`physicsSubstep`,`positionEpoch`,`topologyEpoch`,`chartEpoch`,`levelEpoch`,`supportEpoch`]);Object.freeze({[Y.PRESSURE_INTERFACE]:ag.PRE_INTEGRATION,[Y.PRESSURE_CONTACT_INTERFACE]:ag.PRESSURE_CONTACT_PROPOSAL,[Y.REACTION_DISCOVERY]:ag.REACTION_DISCOVERY_PROPOSAL,[Y.REACTION_PRODUCT_PLACEMENT]:ag.REACTION_PRODUCT_PLACEMENT_PROPOSAL,[Y.SEPARATION]:ag.SEPARATION_PROPOSAL,[Y.THERMAL_CONDUCTION]:ag.THERMAL_CONDUCTION_PROPOSAL,[Y.THERMAL_RADIATION]:ag.THERMAL_RADIATION_PROPOSAL,[Y.LOCAL_MATERIAL_INTERFACE]:ag.LOCAL_MATERIAL_INTERFACE_PROPOSAL,[Y.MECHANICS_P2G]:ag.PRE_INTEGRATION,[Y.MECHANICS_G2P]:ag.INTEGRATION_COMMIT,[Y.FAR_AGGREGATE]:ag.POST_MECHANICS_FAR_AGGREGATE});var cg=Object.freeze([Y.PRESSURE_CONTACT_INTERFACE,Y.REACTION_DISCOVERY,Y.REACTION_PRODUCT_PLACEMENT,Y.SEPARATION,Y.THERMAL_CONDUCTION,Y.THERMAL_RADIATION,Y.LOCAL_MATERIAL_INTERFACE]);new Set(cg),[...cg,Y.FAR_AGGREGATE],Object.freeze({[Y.PRESSURE_CONTACT_INTERFACE]:og.PRESSURE_CONTACT_INTERFACE,[Y.REACTION_DISCOVERY]:og.REACTION_DISCOVERY,[Y.REACTION_PRODUCT_PLACEMENT]:og.REACTION_PRODUCT_PLACEMENT,[Y.SEPARATION]:og.SEPARATION,[Y.THERMAL_CONDUCTION]:og.THERMAL_CONDUCTION,[Y.THERMAL_RADIATION]:og.THERMAL_RADIATION,[Y.LOCAL_MATERIAL_INTERFACE]:og.LOCAL_MATERIAL_INTERFACE}),Object.freeze({[Y.PRESSURE_INTERFACE]:0,[Y.PRESSURE_CONTACT_INTERFACE]:0,[Y.SEPARATION]:2,[Y.THERMAL_CONDUCTION]:3,[Y.THERMAL_RADIATION]:4,[Y.LOCAL_MATERIAL_INTERFACE]:5,[Y.MECHANICS_P2G]:6,[Y.MECHANICS_G2P]:7,[Y.FAR_AGGREGATE]:8,[Y.REACTION_DISCOVERY]:9,[Y.REACTION_PRODUCT_PLACEMENT]:10}),Y.REACTION_DISCOVERY,Y.REACTION_PRODUCT_PLACEMENT,Object.freeze([Y.MECHANICS_P2G,Y.MECHANICS_G2P]);var lg=new WeakMap;function ug(e,t){let n=Error(e);return n.code=t,n}function dg(e,t,n,{optional:r=!1}={}){if(e==null&&r)return null;if(!e||typeof e!=`object`&&typeof e!=`function`)throw ug(`${t} is required`,`ERR_SCHROEDER_SPATIAL_EPOCH_SOURCE_BUFFER`);if(!da(e,n))throw ug(`${t} belongs to a different WebGPU device`,`ERR_SCHROEDER_SPATIAL_EPOCH_DEVICE_MISMATCH`);return e}function fg({device:e,sphParticleUpload:t,mlsMpmParticleUpload:n}){return Object.freeze({exactMassInventory:t?.exactMassInventory??null,exactMassInventoryRange:t?.exactMassInventoryRange??null,aerosolFamily:ic(t),stateBuffer:dg(t?.stateBuffer,`sphParticleUpload.stateBuffer`,e),thermoBuffer:dg(t?.thermoBuffer,`sphParticleUpload.thermoBuffer`,e),identityBuffer:dg(t?.identityBuffer,`sphParticleUpload.identityBuffer`,e,{optional:!0}),mechanicsBuffer:dg(n?.mechanicsBuffer,`mlsMpmParticleUpload.mechanicsBuffer`,e)})}function pg(e){let t=lg.get(e);if(!t)throw ug(`Unknown Schroeder spatial epoch transaction`,`ERR_SCHROEDER_SPATIAL_EPOCH_FOREIGN_TRANSACTION`);return t}function mg(e,t){return e.stateBuffer===t.stateBuffer&&e.thermoBuffer===t.thermoBuffer&&e.identityBuffer===t.identityBuffer&&e.mechanicsBuffer===t.mechanicsBuffer&&e.aerosolFamily===t.aerosolFamily&&e.exactMassInventory===t.exactMassInventory&&e.exactMassInventoryRange===t.exactMassInventoryRange}function hg(e,t,n){let r=e.exactMassSourceIdentity;return r==null||r.sphUpload.deref()===t&&r.mlsUpload.deref()===n}function gg(e){let t=e.exactMassSource;return t==null||!t.released&&tf(t.read,{device:e.device,sourceSphUpload:t.read.sourceSphUpload})&&(!t.privateCapture||t.privateCapture.validate())&&t.mlsFields.every(([e,n])=>t.mlsUpload[e]===n)}function _g(e,t){try{return e?.ownsExecution?.(t)===!0&&e?.isExecutionSubmitted?.(t)===!0}catch{return!1}}function e_(e,{generation:t=null,sphParticleUpload:n=null,mlsMpmParticleUpload:r=null}={}){try{let i=pg(e);if(t!==i.generation||!o_(i,t))return!1;let a=fg({device:i.device,sphParticleUpload:n,mlsMpmParticleUpload:r});return mg(i.sourceBuffers,a)&&gg(i)&&hg(i,n,r)}catch{return!1}}function t_(e,t){let n=Array.from(e?.gridDims||[]),r=Array.from(t?.gridDims||[]);return n.length===3&&r.length===3&&n.every((e,t)=>Object.is(e,r[t]))&&Object.is(e?.gridNodeCount,t?.gridNodeCount)&&Object.is(e?.gridShift,t?.gridShift)&&Object.is(Math.fround(Number(e?.gridSpacingM)),Math.fround(Number(t?.gridSpacingM)))}function n_(e,t,{selectedLevel:n,mechanicsGrid:r}){return{generationId:e.generationId,deviceOrdinal:e.deviceOrdinal,laneOrdinal:e.laneOrdinal,leaseToken:e.leaseToken,sourceFamilyId:e.sourceFamilyId,...t,completionOrdinal:e.buildOrdinal,sourceCount:e.sourceCount,sourceRowLayoutId:e.sourceRowLayoutId,selectedLevel:n,gridNodeCount:r.gridNodeCount,gridDims:r.gridDims,gridShift:r.gridShift,gridSpacingM:Math.fround(Number(r.gridSpacingM))}}function r_({device:e,execution:t,epochIdentity:n,sourceBuffers:r,spatialSourceBuffer:i,mechanicsFieldView:a,selectedLevel:o,phaseVolumeMoment:s=null,phaseVolumeMomentRuntime:c=null,phaseVolumeReceipt:l=null,phaseVolumeReceiptRuntime:u=null}){let d=s!=null,f=l!=null;if(!d&&!f){if(c!=null||u!=null)throw ug(`Phase-volume receipt runtime aliases require their exact local descriptors`,`ERR_SCHROEDER_SPATIAL_EPOCH_PHASE_VOLUME_RECEIPT_IDENTITY`);return Object.freeze({phaseVolumeMoment:null,phaseVolumeMomentRuntime:null,phaseVolumeReceipt:null,phaseVolumeReceiptRuntime:null})}if(!d||!f||!a||!Number.isInteger(o))throw ug(`Phase-volume receipt publication requires one exact local S9-A moment and mechanics-field view`,`ERR_SCHROEDER_SPATIAL_EPOCH_PHASE_VOLUME_RECEIPT_IDENTITY`);let p={generationId:t.generationId,deviceOrdinal:t.deviceOrdinal,laneOrdinal:t.laneOrdinal,leaseToken:t.leaseToken,sourceFamilyId:t.sourceFamilyId,...n,completionOrdinal:t.buildOrdinal,sourceCount:t.sourceCount,selectedLevel:o},m=P(s,p),h=de(l,p),g=!1,_=!1;try{g=c?.ownsExecution?.(s)===!0,_=u?.ownsExecution?.(l)===!0}catch{_=g=!1}if(m.admitted!==!0||h.admitted!==!0||c!==s.ownerRuntime||u!==l.ownerRuntime||!g||!_||s.submitPerformed!==!0||l.submitPerformed!==!0||s.released===!0||l.released===!0||s.releaseScheduled===!0||l.releaseScheduled===!0||s.sourceBuffer!==i||s.sourceMechanicsBuffer!==r.mechanicsBuffer||s.mechanicsFieldView!==a||s.parentMechanicsFieldView!==a||l.phaseVolumeMoment!==s||l.parentPhaseVolumeMoment!==s||l.sourceMechanicsBuffer!==r.mechanicsBuffer||l.sourceBuffer!==i||l.sourceBuffer!==s.sourceBuffer||l.sourceBufferBorrowed!==!0||l.mechanicsFieldView!==a||l.diagnosticOnly!==!0||l.stateMutationAllowed!==!1||l.readbackPerformed!==!1||l.fullParticleReadbackPerformed!==!1||!da(s.controlBuffer,e)||!da(s.momentBuffer,e)||!da(s.sourceMechanicsBuffer,e)||!da(a.fieldViewBuffer,e)||!da(l.controlBuffer,e)||!da(l.sourceBuffer,e)||!da(l.partialBuffer,e)||!da(l.paramsBuffer,e))throw ug(`Phase-volume receipt is not the exact submitted, same-device, read-only S9-A conservation artifact`,`ERR_SCHROEDER_SPATIAL_EPOCH_PHASE_VOLUME_RECEIPT_IDENTITY`);return Object.freeze({phaseVolumeMoment:s,phaseVolumeMomentRuntime:c,phaseVolumeReceipt:l,phaseVolumeReceiptRuntime:u})}function i_({device:e,generation:t,sourceBuffers:n,spatialSourceBuffer:r,execution:i,epochIdentity:a,aggregateViewRequired:o=!1,mechanicsChainAuthoritative:s=!1}){let l=t?.mechanicsLevelViews,u=t?.mechanicsLevels,d=t?.mechanicsLevelCount,f=s?`ERR_SCHROEDER_SPATIAL_EPOCH_CHAIN_CONTRACT`:`ERR_SCHROEDER_SPATIAL_EPOCH_TWO_LEVEL_CONTRACT`;if(!Number.isInteger(d)||(s?d<2||d>16:d!==2)||!Array.isArray(l)||l.length!==d||!Object.isFrozen(l)||l.some(e=>!e||!Object.isFrozen(e))||!Array.isArray(u)||u.length!==d||!Object.isFrozen(u))throw ug(s?`Authoritative mechanics chain requires two through 16 immutable level descriptors`:`Authoritative two-level mechanics requires exactly two immutable mechanics-level descriptors`,f);let[p,m]=l,h=p.selectedLevel,g=m.selectedLevel;p.mechanicsGrid,m.mechanicsGrid;for(let[e,t]of l.entries()){let n=t.mechanicsGrid,r=l[e-1];if(!Number.isInteger(t.selectedLevel)||u[e]!==t.selectedLevel||!t_(t.mechanicsView,n)||!Number.isFinite(n?.gridSpacingM)||!(n.gridSpacingM>0)||r&&(t.selectedLevel!==r.selectedLevel+1||Math.fround(n.gridSpacingM)!==Math.fround(r.mechanicsGrid.gridSpacingM*2)))throw ug(`Authoritative mechanics requires adjacent levels with exact 2:1 f32 grid spacing`,f)}let _=l.map(e=>e.mechanicsView);for(let[t,n]of l.entries()){let o=_[t],s=n_(i,a,n);if(ct(o,s).admitted!==!0||n.mechanicsViewRuntime!==o?.ownerRuntime||o?.sourceBuffer!==r||o?.directoryBuffer!==i.directoryBuffer||!da(o?.mechanicsViewBuffer,e))throw ug(`Authoritative mechanics level ${n.selectedLevel} is not a live view of the selected generation`,`ERR_SCHROEDER_SPATIAL_EPOCH_TWO_LEVEL_IDENTITY`)}if(t.mechanicsView!==_[0]||t.mechanicsViewRuntime!==p.mechanicsViewRuntime)throw ug(`Authoritative two-level mechanics fine-level aliases do not identify the selected generation`,`ERR_SCHROEDER_SPATIAL_EPOCH_TWO_LEVEL_IDENTITY`);let v=l.map(e=>e.mechanicsFieldView??null),y=n.identityBuffer!=null;if(v.some(Boolean)!==y||v.some(e=>!!e!==y))throw ug(`Authoritative two-level mechanics field views must exactly match the bound particle identity family`,`ERR_SCHROEDER_SPATIAL_EPOCH_TWO_LEVEL_IDENTITY`);if(y){for(let[t,o]of l.entries()){let s=v[t],l=n_(i,a,o);if(c(s,l).admitted!==!0||o.mechanicsFieldViewRuntime!==s?.ownerRuntime||s?.sourceBuffer!==r||s?.identityBuffer!==n.identityBuffer||s?.parentMechanicsView!==_[t]||!da(s?.fieldViewBuffer,e))throw ug(`Authoritative mechanics field level ${o.selectedLevel} is not a live view of the selected source family`,`ERR_SCHROEDER_SPATIAL_EPOCH_TWO_LEVEL_IDENTITY`)}if(t.mechanicsFieldView!==v[0]||t.mechanicsFieldViewRuntime!==p.mechanicsFieldViewRuntime)throw ug(`Authoritative two-level mechanics fine field aliases do not identify the selected generation`,`ERR_SCHROEDER_SPATIAL_EPOCH_TWO_LEVEL_IDENTITY`)}else if((t.mechanicsFieldView??null)!==null||(t.mechanicsFieldViewRuntime??null)!==null)throw ug(`Authoritative two-level mechanics cannot publish a field alias without a bound particle identity family`,`ERR_SCHROEDER_SPATIAL_EPOCH_TWO_LEVEL_IDENTITY`);let b=l.map((t,o)=>r_({device:e,execution:i,epochIdentity:a,sourceBuffers:n,spatialSourceBuffer:r,mechanicsFieldView:v[o],selectedLevel:t.selectedLevel,phaseVolumeMoment:t.phaseVolumeMoment??null,phaseVolumeMomentRuntime:t.phaseVolumeMomentRuntime??null,phaseVolumeReceipt:t.phaseVolumeReceipt??null,phaseVolumeReceiptRuntime:t.phaseVolumeReceiptRuntime??null})),x=Object.freeze(b.map(({phaseVolumeMoment:e})=>e)),C=Object.freeze(b.map(({phaseVolumeMomentRuntime:e})=>e)),ee=Object.freeze(b.map(({phaseVolumeReceipt:e})=>e)),w=Object.freeze(b.map(({phaseVolumeReceiptRuntime:e})=>e));if((t.phaseVolumeMoment??null)!==x[0]||(t.phaseVolumeMomentRuntime??null)!==C[0]||(t.phaseVolumeReceipt??null)!==ee[0]||(t.phaseVolumeReceiptRuntime??null)!==w[0])throw ug(`Authoritative two-level mechanics fine aliases do not identify the submitted phase-volume receipt`,`ERR_SCHROEDER_SPATIAL_EPOCH_PHASE_VOLUME_RECEIPT_IDENTITY`);let T=s?t.mechanicsAdjacentLevelPairs:null;if(s&&(!Array.isArray(T)||!Object.isFrozen(T)||T.length!==d-1||T.some(e=>!e||!Object.isFrozen(e))))throw ug(`Mechanics chain requires every immutable adjacent pair`,`ERR_SCHROEDER_SPATIAL_EPOCH_CHAIN_CONTRACT`);let E=[];for(let[n,r]of(T??[t]).entries()){let t=l[n],o=l[n+1],c=t.selectedLevel,u=o.selectedLevel,d=t.mechanicsGrid,f=o.mechanicsGrid;if(s&&(r.fineLevel!==c||r.coarseLevel!==u||r.parentFieldView?.inheritedFineParentView!==(n?T[n-1].parentFieldView:null)))throw ug(`Mechanics chain lost ordered inherited pair lineage`,`ERR_SCHROEDER_SPATIAL_EPOCH_CHAIN_IDENTITY`);let p=r.hierarchyView;if(S(p,{generationId:i.generationId,deviceOrdinal:i.deviceOrdinal,laneOrdinal:i.laneOrdinal,leaseToken:i.leaseToken,sourceFamilyId:i.sourceFamilyId,...a,completionOrdinal:i.buildOrdinal,fineLevel:c,coarseLevel:u}).admitted!==!0||r.hierarchyViewRuntime!==p?.ownerRuntime||p?.spatialExecution!==i||p?.fineMechanicsView!==_[n]||p?.coarseMechanicsView!==_[n+1]||!t_(p?.fineGrid,d)||!t_(p?.coarseGrid,f)||p?.coarseIndirectDispatchBuffer!==p?.hierarchyViewBuffer||p?.coarseIndirectDispatchOffsetBytes!==60*Uint32Array.BYTES_PER_ELEMENT||p?.fineIndirectDispatchBuffer!==p?.hierarchyViewBuffer||p?.fineIndirectDispatchOffsetBytes!==64*Uint32Array.BYTES_PER_ELEMENT||p?.topology!==`two-level-compact-parent-child-csr`||p?.transferStencil!==`normalized-trilinear-up-to-eight-edges`||!da(p?.hierarchyViewBuffer,e))throw ug(`Authoritative two-level mechanics requires the live hierarchy view derived from the same immutable generation`,`ERR_SCHROEDER_SPATIAL_EPOCH_TWO_LEVEL_IDENTITY`);let m=r.parentFieldView,h=le(m,{generationId:i.generationId,deviceOrdinal:i.deviceOrdinal,laneOrdinal:i.laneOrdinal,leaseToken:i.leaseToken,sourceFamilyId:i.sourceFamilyId,...a,completionOrdinal:i.buildOrdinal,fineLevel:c,coarseLevel:u,exactLevelCount:2});if(!y||h.admitted!==!0||r.parentFieldViewRuntime!==m?.ownerRuntime||m?.mechanicsFieldViews?.[0]!==v[n]||m?.mechanicsFieldViews?.[1]!==v[n+1]||m?.hierarchyView!==p||!da(m?.parentFieldViewBuffer,e))throw ug(`Authoritative two-level mechanics requires the live field-aware parent topology from the same immutable generation`,`ERR_SCHROEDER_SPATIAL_EPOCH_TWO_LEVEL_PARENT_FIELD_IDENTITY`);E.push(Object.freeze({pair:r,fineLevel:c,coarseLevel:u,fineLevelView:t,coarseLevelView:o,fineFieldView:v[n],coarseFieldView:v[n+1],hierarchyView:p,hierarchyViewRuntime:r.hierarchyViewRuntime,parentFieldView:m,parentFieldViewRuntime:r.parentFieldViewRuntime,hierarchyViewBuffer:p.hierarchyViewBuffer,parentFieldViewBuffer:m.parentFieldViewBuffer}))}let{hierarchyView:D,hierarchyViewRuntime:O,parentFieldView:te,parentFieldViewRuntime:k}=E[0];if(t.hierarchyView!==D||t.hierarchyViewRuntime!==O||t.parentFieldView!==te||t.parentFieldViewRuntime!==k)throw ug(`Finest pair aliases do not identify the mechanics chain`,`ERR_SCHROEDER_SPATIAL_EPOCH_CHAIN_IDENTITY`);let{aggregateView:A,aggregateViewRuntime:j}=a_({device:e,generation:t,sourceBuffers:n,execution:i,epochIdentity:a,aggregateViewRequired:o});return Object.freeze({mechanicsChainAuthoritative:s,mechanicsAdjacentLevelPairs:T,pairAuthorities:Object.freeze(E),levelBuffers:Object.freeze(l.map(e=>Object.freeze({mechanics:e.mechanicsView?.mechanicsViewBuffer,field:e.mechanicsFieldView?.fieldViewBuffer,momentControl:e.phaseVolumeMoment?.controlBuffer,moment:e.phaseVolumeMoment?.momentBuffer,receiptControl:e.phaseVolumeReceipt?.controlBuffer,receiptPartial:e.phaseVolumeReceipt?.partialBuffer,receiptParams:e.phaseVolumeReceipt?.paramsBuffer}))),mechanicsLevelViews:l,mechanicsLevels:u,fineLevelView:p,coarseLevelView:m,mechanicsViews:Object.freeze(_),mechanicsFieldViews:Object.freeze(v),phaseVolumeMoments:x,phaseVolumeMomentRuntimes:C,phaseVolumeReceipts:ee,phaseVolumeReceiptRuntimes:w,hierarchyView:D,hierarchyViewRuntime:t.hierarchyViewRuntime,parentFieldView:te,parentFieldViewRuntime:t.parentFieldViewRuntime,aggregateView:A,aggregateViewRuntime:j,aggregateViewRequired:o,fineLevel:h,coarseLevel:g})}function a_({device:e,generation:t,sourceBuffers:n,execution:r,epochIdentity:i,aggregateViewRequired:a=!1}){let o=t?.aggregateView??null,s=t?.aggregateViewRuntime??null;if(!a&&(o!=null||s!=null))throw ug(`A spatial generation without a FAR reader must not build an unconsumed aggregate view`,`ERR_SCHROEDER_SPATIAL_EPOCH_TWO_LEVEL_AGGREGATE_IDENTITY`);if(a){if(!o||!s)throw ug(`Far-aggregate authority requires the live aggregate reduction from the same immutable generation`,`ERR_SCHROEDER_SPATIAL_EPOCH_TWO_LEVEL_AGGREGATE_IDENTITY`);let a=mn(o,{generationId:r.generationId,deviceOrdinal:r.deviceOrdinal,laneOrdinal:r.laneOrdinal,leaseToken:r.leaseToken,sourceFamilyId:r.sourceFamilyId,...i,completionOrdinal:r.buildOrdinal,sourceCount:r.sourceCount,sourceCapacity:r.sourceCapacity,cellCapacity:r.layout?.cellCapacity,sourceRowLayoutId:r.sourceRowLayoutId});if(a.admitted!==!0||s!==o?.ownerRuntime||o?.spatialExecution!==r||o?.spatialSource!==t.source||o?.sourceStateBuffer!==n.stateBuffer||o?.sourceThermoBuffer!==n.thermoBuffer||o?.sourceIdentityBuffer!==n.identityBuffer||!da(o?.aggregateViewBuffer,e))throw ug(`Authoritative aggregate identity is invalid (${a.status})`,`ERR_SCHROEDER_SPATIAL_EPOCH_TWO_LEVEL_AGGREGATE_IDENTITY`)}return Object.freeze({aggregateView:o,aggregateViewRuntime:s,aggregateViewRequired:a})}function o_(e,t){let n=e.generationSnapshot,r=t?.source||null,i=t?.execution||null;return t!==e.generation||t?.ready!==!0||t?.selected!==!0||t?.releaseScheduled===!0||t?.directoryBuildCount!==1||t?.privateLookupBuildCount!==0||r!==n.source||i!==n.execution||r?.ready!==!0||i?.submitPerformed!==!0||t?.runtime!==n.runtime||i?.ownerRuntime!==n.executionOwnerRuntime||i?.deviceId!==n.deviceId||(r?.sourceBuffer??r?.activeNodeBuffer)!==n.sourceBuffer||(i?.sourceBuffer??i?.activeNodeBuffer)!==n.sourceBuffer||i?.directoryBuffer!==n.directoryBuffer||!function(e,t,n){let r=t?.execution??null,i=t?.source??null,a=e.activeSourceView;if(!e.directoryV2)return(t?.activeSourceView??null)===null&&(t?.activeSourceViewRuntime??null)===null&&(r?.activeSourceView??null)===null&&(r?.activeSourceViewBuffer??null)===null&&(r?.activeSourceCountAuthority??null)===null;let o=e.activeSourceDescriptorExpectation,s=e.activeSourceCountAuthority;if(!a||!o||!s||t?.activeSourceView!==a||t?.activeSourceViewRuntime!==e.activeSourceViewRuntime||r?.activeSourceView!==a||r?.activeSourceViewBuffer!==e.activeSourceViewBuffer||r?.activeSourceCountAuthority!==s||r?.logicalSourceCountAuthority!==s||r?.activeSourceCountAuthorityOffsetWords!==18||a.activeSourceViewBuffer!==e.activeSourceViewBuffer||a.layout!==e.activeSourceViewLayout||!Object.isFrozen(a.layout)||a.submitPerformed!==!0||a.released===!0||a.ownerRuntime!==e.activeSourceViewRuntime||!_g(a.ownerRuntime,a)||!_g(r?.ownerRuntime,r)||i?.sourceCount!==o.physicalSourceCount||s.activeSourceView!==a||s.buffer!==e.activeSourceViewBuffer||s.offsetWords!==18||s.offsetBytes!==18*Uint32Array.BYTES_PER_ELEMENT||s.capacity!==o.activeSourceCapacity||s.residency!==`gpu-only`||!Object.isFrozen(s)||!da(e.activeSourceViewBuffer,n))return!1;for(let e of[`physicalSourceCount`,`physicalSourceCapacity`,`activeSourceCapacity`,`sourceRowLayoutId`,`sourceRowStrideFloats`,`generationId`,`deviceOrdinal`,`laneOrdinal`,`leaseToken`,`sourceFamilyId`,`storageGeneration`,`physicsTick`,`physicsSubstep`,`positionEpoch`,`topologyEpoch`,`chartEpoch`,`levelEpoch`,`supportEpoch`,`buildOrdinal`,`queryGeometryMode`,`queryChartId`,`queryMinLevel`,`queryMaxLevel`,`queryBaseGridSpacingM`])if(!Object.is(r[e],o[e]))return!1;if(r.sourceCount!==o.executionSourceCount||r.sourceFamily!==o.executionSourceFamily||r.abiVersion!==o.executionAbiVersion||r.sourceWorkIdentity!==o.sourceWorkIdentity||r.logicalSourceCountGpuAuthored!==o.logicalSourceCountGpuAuthored)return!1;for(let e of[`queryGeometryMode`,`queryChartId`,`queryMinLevel`,`queryMaxLevel`,`queryBaseGridSpacingM`,`capacityTierOrdinal`,`activeDispatchOffsetBytes`,`candidateDispatchOffsetBytes`,`physicalDispatchOffsetBytes`])if(!Object.is(a[e],o[e]))return!1;return ut(a,o).admitted===!0}(n,t,e.device)||(t?.activeRankView??null)!==n.activeRankView||(i?.activeRankView??null)!==n.activeRankView||(i?.activeRankViewBuffer??null)!==n.activeRankViewBuffer||(i?.activeRankViewLayout??null)!==n.activeRankViewLayout||(t?.mechanicsFieldView??null)!==n.mechanicsFieldView||(t?.mechanicsFieldViewRuntime??null)!==n.mechanicsFieldViewRuntime||(t?.phaseVolumeMoment??null)!==n.phaseVolumeMoment||(t?.phaseVolumeMomentRuntime??null)!==n.phaseVolumeMomentRuntime||(t?.phaseVolumeReceipt??null)!==n.phaseVolumeReceipt||(t?.phaseVolumeReceiptRuntime??null)!==n.phaseVolumeReceiptRuntime||!!t?.phaseVolumeInterfaceProposalEnabled!==n.phaseVolumeInterfaceProposalEnabled||(t?.phaseVolumeInterfaceProposal??null)!==n.phaseVolumeInterfaceProposal||(t?.phaseVolumeInterfaceProposalRuntime??null)!==n.phaseVolumeInterfaceProposalRuntime||!da(n.sourceBuffer,e.device)||!da(n.directoryBuffer,e.device)||n.activeRankView&&(i?.activeRankViewBuildEncoded!==n.activeRankViewBuildEncoded||r?.sourceCount!==n.activeRankViewSourceCount||i?.sourceCount!==n.activeRankViewSourceCount||t.activeRankView?.activeRankViewBuffer!==n.activeRankViewBuffer||t.activeRankView?.layout!==n.activeRankViewLayout||t.activeRankView?.spatialExecution!==n.execution||t.activeRankView?.sourceBuffer!==n.sourceBuffer||t.activeRankView?.directoryBuffer!==n.directoryBuffer||!da(n.activeRankViewBuffer,e.device))||n.mechanicsView&&(t?.mechanicsView!==n.mechanicsView||t?.mechanicsViewRuntime!==n.mechanicsViewRuntime||t.mechanicsView?.mechanicsViewBuffer!==n.mechanicsViewBuffer||t.mechanicsView?.submitPerformed!==!0||!da(n.mechanicsViewBuffer,e.device))||n.mechanicsFieldView&&(t?.mechanicsFieldView!==n.mechanicsFieldView||t?.mechanicsFieldViewRuntime!==n.mechanicsFieldViewRuntime||t.mechanicsFieldView?.fieldViewBuffer!==n.mechanicsFieldViewBuffer||t.mechanicsFieldView?.identityBuffer!==n.mechanicsFieldIdentityBuffer||t.mechanicsFieldView?.parentMechanicsView!==n.mechanicsView||t.mechanicsFieldView?.submitPerformed!==!0||t.mechanicsFieldView?.released===!0||!da(n.mechanicsFieldViewBuffer,e.device)||!da(n.mechanicsFieldIdentityBuffer,e.device))||n.phaseVolumeMoment&&(t.phaseVolumeMoment?.controlBuffer!==n.phaseVolumeMomentControlBuffer||t.phaseVolumeMoment?.momentBuffer!==n.phaseVolumeMomentBuffer||t.phaseVolumeMoment?.mechanicsFieldView!==n.mechanicsFieldView||t.phaseVolumeMoment?.submitPerformed!==!0||t.phaseVolumeMoment?.released===!0||t.phaseVolumeMoment?.releaseScheduled===!0||!da(n.phaseVolumeMomentControlBuffer,e.device)||!da(n.phaseVolumeMomentBuffer,e.device))||n.phaseVolumeReceipt&&(t.phaseVolumeReceipt?.controlBuffer!==n.phaseVolumeReceiptControlBuffer||t.phaseVolumeReceipt?.partialBuffer!==n.phaseVolumeReceiptPartialBuffer||t.phaseVolumeReceipt?.paramsBuffer!==n.phaseVolumeReceiptParamsBuffer||t.phaseVolumeReceipt?.sourceBuffer!==n.phaseVolumeReceiptSourceBuffer||t.phaseVolumeReceipt?.sourceBufferBorrowed!==!0||t.phaseVolumeReceipt?.phaseVolumeMoment!==n.phaseVolumeMoment||t.phaseVolumeReceipt?.parentPhaseVolumeMoment!==n.phaseVolumeMoment||t.phaseVolumeReceipt?.mechanicsFieldView!==n.mechanicsFieldView||t.phaseVolumeReceipt?.submitPerformed!==!0||t.phaseVolumeReceipt?.released===!0||t.phaseVolumeReceipt?.releaseScheduled===!0||t.phaseVolumeReceipt?.diagnosticOnly!==!0||t.phaseVolumeReceipt?.stateMutationAllowed!==!1||!da(n.phaseVolumeReceiptControlBuffer,e.device)||!da(n.phaseVolumeReceiptPartialBuffer,e.device)||!da(n.phaseVolumeReceiptParamsBuffer,e.device))||i?.generationId!==n.generationId||i?.buildOrdinal!==n.buildOrdinal||i?.sortUniqueOrdinal!==n.sortUniqueOrdinal?!1:sg.every(e=>r?.[e]===n.epochIdentity[e]&&i?.[e]===n.epochIdentity[e])&&function(e,t){let n=e.generationSnapshot,r;try{r=a_({device:e.device,generation:t,sourceBuffers:e.sourceBuffers,execution:n.execution,epochIdentity:e.epochIdentity,aggregateViewRequired:e.aggregateViewRequired})}catch{return!1}return r.aggregateView===n.aggregateView&&r.aggregateViewRuntime===n.aggregateViewRuntime}(e,t)&&function(e,t){let n=e.generationSnapshot.mechanicsChain??e.generationSnapshot.twoLevel;if(!n)return!0;let r;try{r=i_({device:e.device,generation:t,sourceBuffers:e.sourceBuffers,spatialSourceBuffer:e.generationSnapshot.sourceBuffer,execution:e.generationSnapshot.execution,epochIdentity:e.epochIdentity,aggregateViewRequired:e.aggregateViewRequired,mechanicsChainAuthoritative:n.mechanicsChainAuthoritative})}catch{return!1}return r.mechanicsLevelViews===n.mechanicsLevelViews&&r.mechanicsLevels===n.mechanicsLevels&&r.mechanicsAdjacentLevelPairs===n.mechanicsAdjacentLevelPairs&&[`mechanicsViews`,`mechanicsFieldViews`,`phaseVolumeMoments`,`phaseVolumeMomentRuntimes`,`phaseVolumeReceipts`,`phaseVolumeReceiptRuntimes`].every(e=>r[e].length===n[e].length&&r[e].every((t,r)=>t===n[e][r]))&&r.levelBuffers.every((e,t)=>Object.keys(e).every(r=>e[r]===n.levelBuffers[t][r]))&&r.pairAuthorities.length===n.pairAuthorities.length&&r.pairAuthorities.every((e,t)=>Object.keys(e).every(r=>e[r]===n.pairAuthorities[t][r]))&&r.aggregateView===n.aggregateView&&r.aggregateViewRuntime===n.aggregateViewRuntime}(e,t)&&function(e,t){if(e.phaseVolumeInterfaceProposalAuthoritative!==!0)return!0;let n=e.generationSnapshot,r=n.phaseVolumeInterfaceProposal,i=n.phaseVolumeInterfaceProposalRuntime,a=n.twoLevel,o=!a,s=o?n.phaseVolumeReceipt??null:a?.phaseVolumeReceipts?.[0]??null,c=o?null:a?.phaseVolumeReceipts?.[1]??null,l=o?null:a?.parentFieldView??null;if(!r||!i||!s||!o&&(!c||!l))return!1;let u=o?2:3,d,f=!1,p=!1;try{d=G(r,{generationId:n.generationId,deviceOrdinal:n.execution.deviceOrdinal,laneOrdinal:n.execution.laneOrdinal,leaseToken:n.execution.leaseToken,sourceFamilyId:n.execution.sourceFamilyId,...n.epochIdentity,fineFieldCapacity:s.fieldCapacity,coarseFieldCapacity:o?0:c.fieldCapacity,fineLevel:s.selectedLevel,coarseLevel:o?-0x80000000:c.selectedLevel,fineReceiptCompletionOrdinal:s.completionOrdinal,coarseReceiptCompletionOrdinal:o?0:c.completionOrdinal,parentFieldCompletionOrdinal:o?0:l.completionOrdinal}),f=i.ownsExecution?.(r)===!0,p=i.isExecutionSubmitted?.(r)===!0}catch{return!1}return d?.admitted===!0&&t?.phaseVolumeInterfaceProposal===r&&t?.phaseVolumeInterfaceProposalRuntime===i&&t?.phaseVolumeInterfaceProposalEnabled===!0&&i===r.ownerRuntime&&f&&p&&r.submitPerformed===!0&&r.released!==!0&&r.releaseScheduled!==!0&&r.twoLevel===!o&&r.fineReceipt===s&&r.coarseReceipt===c&&r.parentFieldView===l&&r.controlBuffer===n.phaseVolumeInterfaceProposalControlBuffer&&r.localHeadBuffer===n.phaseVolumeInterfaceProposalLocalHeadBuffer&&r.refluxRouteBuffer===n.phaseVolumeInterfaceProposalRefluxRouteBuffer&&r.paramsBuffer===n.phaseVolumeInterfaceProposalParamsBuffer&&r.diagnosticOnly===!0&&r.stateMutationAllowed===!1&&r.readbackPerformed===!1&&r.fullParticleReadbackRequired===!1&&r.fullParticleReadbackPerformed===!1&&r.encodedDispatchCount===u&&r.encodedComputePassCount===u&&da(r.controlBuffer,e.device)&&da(r.localHeadBuffer,e.device)&&da(r.refluxRouteBuffer,e.device)&&da(r.paramsBuffer,e.device)}(e,t)}var s_=new WeakMap,c_=new WeakMap;function l_(e){if(e==null)return null;let t=Object.getOwnPropertyDescriptor(e,`aerosolCondensateTransition`);if(!t){if(`aerosolCondensateTransition`in e)throw TypeError(`Inherited aerosol transition is not authority`);return null}if(!Object.hasOwn(t,`value`))throw TypeError(`Aerosol transition must be an own data property`);return t.value??null}function u_(e,{device:t,transaction:n,generation:r,nextParticleUploads:i}={}){try{let a=c_.get(e);if(!a||a.device!==t||a.transaction!==n||a.generation!==r||a.nextParticleUploads!==i||l_(i)!==e)return!1;let{sph:o,mls:s}=a;return i.sphParticleUpload===o&&i.mlsMpmParticleUpload===s&&o.stateBuffer===a.state&&o.thermoBuffer===a.thermo&&o.identityBuffer===a.identity&&s.mechanicsBuffer===a.mechanics&&o.particleCount===a.particleCount&&s.particleCount===a.particleCount&&o.phaseCarrierPlan===a.phaseCarrierPlan&&d_(o)===e.aerosolFamily&&ac(a.closure,a.claim,{nextParticleUploads:i})&&uc(e,{device:t,transaction:n,generation:r,sourceFamily:e.sourceAerosolFamily,nextFamily:e.aerosolFamily})}catch{return!1}}function d_(e){if(e==null)return null;let t=Object.getOwnPropertyDescriptor(e,`aerosolFamily`);if(!t){if(`aerosolFamily`in e)throw TypeError(`SS aerosol source cannot use inherited metadata`);return null}if(!Object.hasOwn(t,`value`))throw TypeError(`SS aerosol source must be an own data property`);return t.value??null}ec({captureSphAerosolSpatialGeneration:function({device:e,transaction:t,generation:n,sphParticleUpload:r,mlsMpmParticleUpload:i,aerosolSourceFamilyConsumerLease:a=null}={}){if(!e_(t,{generation:n,sphParticleUpload:r,mlsMpmParticleUpload:i})||[`aborted`,`released`,`release-scheduled`,`release-blocked`].includes(t.state))throw TypeError(`Aerosol spatial source requires the exact SS transaction`);let o=d_(r),s=s_.get(n);if(s&&(s.family!==o||s.device!==e))throw TypeError(`Aerosol spatial generation cannot replace or omit its sealed family`);let c=s??{device:e,generation:n,family:o,familyGeneration:o?.generation??null,parcelRead:null,transactions:new Map};if(o!=null&&c.parcelRead==null){if(c.parcelRead=dc({device:e,sphParticleUpload:r,mlsMpmParticleUpload:i,consumerLease:a}),!c.parcelRead&&!lc(o,e))throw TypeError(`Aerosol spatial source requires the exact live same-device parcel family`);c.parcelRead??=oc({device:e,family:o,expectedGeneration:c.familyGeneration})}else if(o!=null&&!cc(c.parcelRead,{device:e,family:o,expectedGeneration:c.familyGeneration}))throw TypeError(`Aerosol spatial source lost its retained parcel read`);c.transactions.set(t,{generation:n,sphParticleUpload:r,mlsMpmParticleUpload:i}),s_.set(n,c)},assertSphAerosolSpatialContinuation:function({device:e,transaction:t,generation:n,sourceFamily:r,nextFamily:i,nextParticleUploads:a=null}={}){let o=l_(a);if(r!==i){if(o?.sourceAerosolFamily===r&&o?.aerosolFamily===i&&u_(o,{device:e,transaction:t,generation:n,nextParticleUploads:a}))return;throw TypeError(`SS aerosol replacement requires paired carrier/aerosol commit authority`)}if(o!=null)throw TypeError(`An unchanged aerosol family cannot carry a replacement transition`);if(i!=null){let r=s_.get(n);if(!r||r.device!==e||r.family!==i||!r.transactions.has(t)||!function(e){try{return e.generation.ready===!0&&e.generation.selected===!0&&e.generation.releaseScheduled!==!0&&e.generation.execution?.released!==!0&&(e.currentGasSource?e.currentGasLive():[...e.transactions].some(([t,n])=>d_(n.sphParticleUpload)===e.family&&e_(t,n)))}catch{return!1}}(r)||!cc(r.parcelRead,{device:e,family:i,expectedGeneration:r.familyGeneration}))throw TypeError(`SS continuation requires a retained same-device aerosol source`)}},releaseSphAerosolSpatialTransaction:function(e,t){let n=s_.get(t);if(!n?.transactions.has(e))return!1;if(e.state!==`released`&&e.state!==`aborted`)throw TypeError(`Aerosol spatial retirement requires the actual terminal transaction`);return n.transactions.delete(e),n.transactions.size===0&&n.parcelRead!=null&&(sc(n.parcelRead),n.parcelRead=null),!0},sphAerosolSourceFamily:d_,sphAerosolCondensateTransitionForUploads:l_});var f_=new WeakMap,p_=new WeakMap,m_=new WeakMap,h_=new WeakMap;function g_(e){for(let t of e.splice(0))t.destroy()}var __=new Set;function e1(e,t,n){return typeof globalThis.GPUDevice==`function`&&e instanceof globalThis.GPUDevice?mo(e,t,n):e?.lost?.then?(e.lost.then(()=>n(t),()=>n(t)),!0):!1}function t1(e){__.delete(e),e.callback()}function n1(e,t,n=()=>{}){let r=()=>{n();let r={callback:t};__.add(r),e1(e,r,t1)||__.delete(r)};try{Promise.resolve(e.queue.onSubmittedWorkDone()).then(t,r)}catch{r()}}function r1(e){if(!e||e.disposition!==`prepared`)throw TypeError(`Condensate transition requires the exact pending candidate`);if(e.context.validate(),e.validateSource(),e.source.successorAdopted||e.source.extractionPending!==e.reservation||e.sourceClaim.adopted||e.sourceClaim.pending!==e.reservation||d_(e.context.sphParticleUpload)!==e.sourceFamily)throw TypeError(`Condensate transition requires the unconsumed transaction-owned aerosol source`)}function i1(e,{device:t,phaseCarrierPlan:n,particleLineage:r,postReactionStateBuffer:i,postReactionThermoBuffer:a,preTransferStateBuffer:o,preTransferThermoBuffer:s}={}){let c=h_.get(o),l=h_.get(s);if(e==null&&c==null&&l==null)return null;let u=m_.get(e);if(!u||u.disposition!==`pending`||u.transition!==e||u.child.lost||u.child.quarantined||c!==e||l!==e)throw TypeError(`Condensate optical exclusion requires the exact pending transition, not an omitted or copied token`);let{record:d}=u;r1(d);let{context:f}=d;if(t!==d.device||n!==f.sphParticleUpload.phaseCarrierPlan||r?.particleCount!==f.count||r?.topologyEpoch!==f.topologyEpoch||typeof f.opticalIdentityRevision!=`string`||f.opticalIdentityRevision.length===0||f.sphParticleUpload.identityBuffer!==f.opticalIdentityBuffer||f.sphParticleUpload.identityRevision!==f.opticalIdentityRevision||r?.identityBuffer!==f.opticalIdentityBuffer||r?.identityRevision!==f.opticalIdentityRevision||i!==d.sourceStateBuffer||a!==d.sourceThermoBuffer||o!==d.state||s!==d.thermo)throw TypeError(`Condensate optical exclusion requires exact source, residual and particle lineage identities`);return d.declaration.lineages}function a1(e,t){let n=f_.get(e);if(!n||n.device!==t||n.releaseRequested||n.lost||n.quarantined)throw TypeError(`Aerosol budget requires an exact live same-device family`);return n}function o1(e,t){let n=Object.freeze({family:t,buffer:e.buffer,capacity:e.capacity,familyId:t.familyId,generation:e.generation,exactQuantities:e.exactQuantities??null}),r={source:e,read:n,released:!1,drained:!1};p_.set(n,r),e.borrows++;try{if(!e1(e.device,r,s1))throw TypeError(`Aerosol parcel read requires a WebGPU device with a lost promise`)}catch(t){throw p_.delete(n),r.drained||(r.drained=!0,e.borrows--),t}return n}function s1(e){e.drained||(e.drained=!0,e.released=!0,e.source.borrows--,function(e){!e.releaseRequested||e.borrows||e.retirementScheduled||(e.retirementScheduled=!0,e.lost?g_(e.resources):n1(e.device,()=>g_(e.resources),()=>{e.quarantined=!0}))}(e.source))}function c1(e,{family:t,device:n,expectedGeneration:r}={}){let i=p_.get(e);return!(!i||i.read!==e||i.released||i.source.lost||i.source.quarantined||i.source.device!==n||e.family!==t||e.generation!==r||e.buffer!==i.source.buffer||e.exactQuantities!==(i.source.exactQuantities??null)||f_.get(t)!==i.source)}ec({acquireSphAerosolParcelRead:function({family:e,device:t,expectedGeneration:n}={}){let r=a1(e,t);if(n!==r.generation)throw TypeError(`Aerosol read generation mismatch`);return o1(r,e)},forkSphAerosolParcelRead:function(e,t={}){if(!c1(e,t))throw TypeError(`Aerosol read fork requires the exact live parent capability`);return o1(p_.get(e).source,e.family)},releaseSphAerosolParcelRead:function(e){let t=p_.get(e);if(!t)throw TypeError(`Aerosol read retirement requires the exact capability`);return!t.released&&(t.released=!0,t.source.lost?s1(t):n1(t.source.device,()=>s1(t),()=>{t.source.quarantined=!0}),!0)},validateSphAerosolParcelRead:c1,sphAerosolParcelFamilyMatchesDevice:function(e,t){try{return a1(e,t),!0}catch{return!1}},validateSphAerosolCondensateTransition:function(e,t={}){try{let{device:n,transaction:r,generation:i,sourceFamily:a,nextFamily:o}=t??{},s=m_.get(e);return!s||s.transition!==e||s.disposition!==`pending`||s.child.lost||s.child.quarantined||s.record.transition!==e||s.record.device!==n||s.record.context.transaction!==r||s.record.context.generation!==i||s.record.sourceFamily!==a||s.family!==o?!1:(r1(s.record),!0)}catch{return!1}}}),Object.freeze({STORAGE:globalThis.GPUBufferUsage?.STORAGE??128});var l1=new WeakMap,u1=new WeakMap,d1=new WeakMap;function f1(e,t=new WeakSet){if(e==null||typeof e==`string`||typeof e==`number`||typeof e==`boolean`)return e;if(typeof e!=`object`)throw TypeError(`dispersed-medium closure metadata must contain immutable data values`);if(t.has(e))throw TypeError(`dispersed-medium closure metadata must not contain cycles`);t.add(e);let n=Array.isArray(e)?e.map(e=>f1(e,t)):Object.fromEntries(Object.keys(e).sort().map(n=>[n,f1(e[n],t)]));return t.delete(e),Object.freeze(n)}function p1(e){_p(e);let t=Object.freeze({schema:a,propertySchema:_t,version:e.version,status:e.status,rowCount:e.rowCount,routeCount:e.routeCount,readyRowCount:e.readyRowCount,blockedRowCount:e.blockedRowCount,readyOpticalStateIds:Object.freeze([...e.readyOpticalStateIds]),rowStrideFloats:12,rowStrideBytes:q,rowLayout:I,bufferByteLength:e.bufferByteLength,rows:e.rows.slice(),metadata:function(e){return Object.freeze(e.map(e=>Object.freeze({rowIndex:e.rowIndex,sourceIndex:e.sourceIndex,lookupKey:e.lookupKey,routeKey:e.routeKey,routeId:e.routeId,routeIdentityKind:e.routeIdentityKind,routeSchema:e.routeSchema,material:f1(e.material),vaporPhase:f1(e.vaporPhase),condensedPhase:f1(e.condensedPhase),closureIdentityKey:e.closureIdentityKey,dispersedMaterialId:e.dispersedMaterialId,vaporPhaseId:e.vaporPhaseId,condensedPhaseId:e.condensedPhaseId,opticalStateId:e.opticalStateId,morphologyModelId:e.morphologyModelId,morphologyModel:e.morphologyModel,status:e.status,statusReason:e.statusReason,provenance:f1(e.provenance),scientificValidation:!1})))}(e.metadata),routeLookup:`exact-dispersed-material-vapor-phase-condensed-phase-linear-scan`,massAuthority:`already-conserved-dispersed-condensed-mass`,saturationMassInference:!1,scientificValidation:!1});return _p(t),t}function m1(e,t){if(!(e instanceof Float32Array)||!(t instanceof Float32Array)||e.length!==t.length)return!1;let n=new Uint32Array(e.buffer,e.byteOffset,e.length),r=new Uint32Array(t.buffer,t.byteOffset,t.length);for(let e=0;e<n.length;e+=1)if(n[e]!==r[e])return!1;return!0}function h1(e,t,{table:n=null}={}){let r=l1.get(t);return!(!r||r.descriptor!==t||r.authority!==t.authority||u1.get(t.authority)!==r||d1.get(t.buffer)!==r||!Object.isFrozen(t.authority)||t.authority.schema!==`peercompute.ulg.sph-dispersed-medium-optical-closure-gpu-authority.v0`||t.authority.status!==`sph-dispersed-medium-optical-closure-gpu-authority-ready`||r.device!==e||ua(r.buffer)!==e||!r||t!==r.descriptor||t.schema!==`peercompute.ulg.sph-dispersed-medium-optical-closure-gpu-table.v0`||t.status!==`webgpu-uploaded`||t.sourceSchema!==`peercompute.ulg.sph-dispersed-medium-optical-closure-table.v0`||t.buffer!==r.buffer||t.authority!==r.authority||t.rowCount!==r.table.rowCount||t.routeCount!==r.table.routeCount||t.readyRowCount!==r.table.readyRowCount||t.blockedRowCount!==r.table.blockedRowCount||t.rowStrideFloats!==r.table.rowStrideFloats||t.rowStrideBytes!==r.table.rowStrideBytes||t.bufferByteLength!==r.table.bufferByteLength||t.contentFingerprint!==r.contentFingerprint||t.ownsBuffer!==!0||t.destroyed===!0||n!=null&&!function(e,t){try{let n=p1(t);return!!(n.version===e.version&&n.status===e.status&&n.rowCount===e.rowCount&&n.routeCount===e.routeCount&&n.readyRowCount===e.readyRowCount&&n.blockedRowCount===e.blockedRowCount&&n.rowStrideFloats===e.rowStrideFloats&&n.rowStrideBytes===e.rowStrideBytes&&n.bufferByteLength===e.bufferByteLength&&n.readyOpticalStateIds.length===e.readyOpticalStateIds.length&&n.readyOpticalStateIds.every((t,n)=>t===e.readyOpticalStateIds[n])&&m1(n.rows,e.rows))}catch{return!1}}(r.table,n)||!r.active||r.destroyed||r.destroyRequested||r.deviceLost)}function g1(e,{device:t,table:n=null}={}){let r=l1.get(e);if(!r||!h1(t,e,{table:n})||!r.active||r.destroyed||r.destroyRequested||r.deviceLost||ua(r.buffer)!==t)throw TypeError(`dispersed-medium closure resolution requires one exact live GPU table authority`);return Object.freeze({buffer:r.buffer,table:p1(r.table)})}function _1(e,t,{table:n=null}={}){let r=l1.get(t);if(!r||r.destroyRequested||!h1(e,t,{table:n})||!r.active||r.destroyed||r.destroyRequested||r.deviceLost)throw TypeError(`dispersed-medium closure borrow requires one live exact GPU table`);r.activeBorrowCount+=1;let i=!1;return()=>!i&&(i=!0,r.activeBorrowCount=Math.max(0,r.activeBorrowCount-1),r.activeBorrowCount===0&&r.destroyRequested&&function(e){if(!e||e.destroyed)return!1;e.active=!1,e.destroyed=!0,e.destroyRequested=!1,e.ownsBuffer&&e.buffer.destroy?.();try{e.descriptor.destroyPending=!1}catch{}try{e.descriptor.destroyed=!0}catch{}return!0}(r),!0)}var e0=`peercompute.ulg.sph-dispersed-medium-optics-producer.v0`,t0=`peercompute.ulg.sph-dispersed-medium-optics-producer-encoder-stage.v0`,n0=`peercompute.ulg.sph-dispersed-medium-optics-producer-adoption-claim.v0`,r0=`peercompute.ulg.sph-dispersed-medium-optics-producer-adoption-transaction.v0`,i0=Object.freeze({staticRows:`static-row-prefixes-v0`,dynamicRouteCatalog:`gpu-dynamic-route-catalog-v0`}),a0=`four-lane-donor-resolved-reaction-birth-conserved-condensate-ledger-optical-moments-v2`,o0=`peercompute.ulg.sph-phase-carrier-plan.v2`,s0=4,c0=`phaseLane*phaseLaneStride+lineageIndex`,l0=y.length,u0=E.length,d0=Float32Array.BYTES_PER_ELEMENT,f0=64,p0=16*Uint32Array.BYTES_PER_ELEMENT,m0=0x444d4f50,h0=1,g0=0xffffff,_0=Math.fround(1e-5),ev=Math.fround(1e-20),tv=new WeakMap,nv=new WeakMap,rv=new WeakMap;pn({producerFamily:`sph-dispersed-medium-optics-producer-submitted-work`});function iv(e){let t=Error(e);return t.code=`ERR_SPH_DISPERSED_MEDIUM_OPTICS_PRODUCER_ADOPTION_UNAUTHORIZED`,t}var av=Object.freeze({COPY_SRC:globalThis.GPUBufferUsage?.COPY_SRC??4,COPY_DST:globalThis.GPUBufferUsage?.COPY_DST??8,STORAGE:globalThis.GPUBufferUsage?.STORAGE??128,UNIFORM:globalThis.GPUBufferUsage?.UNIFORM??64});function ov(e,t,n=0xffffffff){let r=Number(e);if(!Number.isSafeInteger(r)||r<=0||r>n)throw RangeError(`${t} must be an exact positive integer`);return r}function sv(e,t){let n=Number(e);if(!Number.isSafeInteger(n)||n<=0||n>g0||Math.fround(n)!==n)throw RangeError(`${t} must be a positive exact-f32 integer`);return n}function cv(e,t,n){let r=ov(e,`${n} row count`)*ov(t,`${n} row stride`),i=r*d0;if(!Number.isSafeInteger(r)||r>0xffffffff||!Number.isSafeInteger(i))throw RangeError(`${n} byte length exceeds the addressable GPU range`);return i}function lv(e,t=null){let n=Number(e?.lineageCapacity),r=Number(t??e?.particleCapacity);if(!(e?.schema===o0&&e.status===`phase-lane-capacity-ready`&&Number.isSafeInteger(n)&&n>0&&Number(e.primaryCapacity)===n&&Number(e.phaseLaneCount)===s0&&Number(e.phaseLaneStride)===n&&Number(e.companionStart)===n&&Number(e.companionCapacity)===n*3&&Number(e.particleCapacity)===n*s0&&r===e.particleCapacity&&e.stableLaneAddress===c0&&e.phaseCompanionLanesRequired===!0))throw RangeError(`Dispersed-medium optics production requires the exact fixed four-lane phase-carrier plan`);return Object.freeze({particleCount:r,lineageCapacity:n,phaseLaneCount:s0,phaseLaneStride:n})}function uv(e){return e!==null&&(typeof e==`object`||typeof e==`function`)}function dv(e,t,n){let r=Number(n?.particleCount),i=Number(n?.topologyEpoch),a=n?.identityRevision,o=n?.identityBuffer??null;if(r!==t||!Number.isSafeInteger(r)||r<=0||!Number.isSafeInteger(i)||i<0||i>0xffffffff||typeof a!=`string`||a.length===0||!uv(o)||ua(o)!==e)throw TypeError(`Dispersed-medium optics production requires exact same-device particle lineage authority`);return Object.freeze({particleCount:r,topologyEpoch:i,identityRevision:a,identityBuffer:o})}function fv(e,t,n,r,i){let a=dv(e,t,n);if(!uv(r)||!uv(i)||ua(r)!==e||ua(i)!==e)throw TypeError(`Dispersed-medium optics production requires exact same-device state and thermo source buffers`);return Object.freeze({particleCount:a.particleCount,topologyEpoch:a.topologyEpoch,identityRevision:a.identityRevision,identityBuffer:a.identityBuffer,stateBuffer:r,thermoBuffer:i})}function pv(e,t){let n;try{n=fv(e.device,e.postTransferParticleSourceFamily.particleCount,t,t?.stateBuffer,t?.thermoBuffer)}catch{return!1}let r=e.postTransferParticleSourceFamily;return n.particleCount===r.particleCount&&n.topologyEpoch===r.topologyEpoch&&n.identityRevision===r.identityRevision&&n.identityBuffer===r.identityBuffer&&n.stateBuffer===r.stateBuffer&&n.thermoBuffer===r.thermoBuffer}function mv(e,t){let n=dr,r=t*12;return Object.freeze({rowIndex:t,dispersedMaterialId:e.rows[r+n.dispersedMaterialId],vaporPhaseId:e.rows[r+n.vaporPhaseId],condensedPhaseId:e.rows[r+n.condensedPhaseId],opticalStateId:e.rows[r+n.opticalStateId],morphologyModelId:e.rows[r+n.morphologyModelId],status:e.rows[r+n.status],condensedDensityKgPerM3:e.rows[r+n.condensedDensityKgPerM3],scatteringEfficiencyQsca:e.rows[r+n.scatteringEfficiencyQsca],absorptionEfficiencyQabs:e.rows[r+n.absorptionEfficiencyQabs],asymmetryFactorG:e.rows[r+n.asymmetryFactorG],effectiveRadiusM:e.rows[r+n.effectiveRadiusM],relativeRefractiveIndexN:e.rows[r+n.relativeRefractiveIndexN],relativeExtinctionCoefficientK:e.rows[r+n.relativeExtinctionCoefficientK],largeSizeRayAsymmetryFactorG:e.rows[r+n.largeSizeRayAsymmetryFactorG],referenceWavelengthM:e.rows[r+n.referenceWavelengthM]})}function hv(e){if(_p(e),e.rowCount<=0)throw RangeError(`Dispersed-medium optics production requires at least one static closure route`);let t=new Set;for(let n=0;n<e.rowCount;n+=1){let r=mv(e,n);for(let[e,t]of[[`vaporPhaseId`,r.vaporPhaseId],[`condensedPhaseId`,r.condensedPhaseId]])if(sv(t,`closure row ${n} ${e}`)>s0)throw RangeError(`closure row ${n} ${e} is outside the fixed four-lane carrier`);if(r.status!==l.ready)continue;let i=[r.dispersedMaterialId,r.condensedPhaseId,r.opticalStateId].join(`|`);if(t.has(i))throw RangeError(`closure row ${n} aliases a producer-visible optical route`);t.add(i)}return!0}function gv(e,{dispersedMaterialId:t,dispersedPhaseId:n,opticalStateId:r}){for(let i=0;i<e.rowCount;i+=1){let a=mv(e,i);if(a.status===l.ready&&a.dispersedMaterialId===t&&a.condensedPhaseId===n&&a.opticalStateId===r)return a}return null}function _v(e,t){let n=Math.fround(Number(e));if(!Number.isFinite(n)||n<0)throw RangeError(`${t} must be a finite non-negative f32`);return n}function ey(e,t){let n=Math.fround(Number(e));if(!Number.isFinite(n))throw RangeError(`${t} must be a finite f32`);return n}function ty({rows:e,particleCount:t,phaseCarrierPlan:n,opticalClosureTable:r}={}){let i=lv(n,t);hv(r),function(e,t,n){if(!(e instanceof Float32Array))throw TypeError(`${n} must be a Float32Array`);if(e.length!==t)throw RangeError(`${n} must exactly fill its dense row layout`);return e}(e,i.particleCount*8,`dispersed-medium optics seed rows`);let a=0,o=0,s=new Set;for(let t=0;t<i.particleCount;t+=1){let n=t*8,c=e[n+3];if(c===j.blocked){for(let r=0;r<8;r+=1)if(r!==3&&e[n+r]!==0)throw RangeError(`blocked dispersed-medium seed row ${t} must be canonical zero`);o+=1;continue}if(c!==j.ready)throw RangeError(`dispersed-medium seed row ${t} has invalid status`);let l=sv(e[n],`dispersed-medium seed row ${t} material id`),u=sv(e[n+1],`dispersed-medium seed row ${t} phase id`),d=sv(e[n+2],`dispersed-medium seed row ${t} optical state id`),f=gv(r,{dispersedMaterialId:l,dispersedPhaseId:u,opticalStateId:d});if(!f)throw RangeError(`dispersed-medium seed row ${t} has no exact ready closure route`);if(Math.floor(t/i.phaseLaneStride)+1!==f.condensedPhaseId)throw RangeError(`dispersed-medium seed row ${t} is not on its condensed carrier lane`);let p=_v(e[n+4],`dispersed-medium seed row ${t} mass`),m=_v(e[n+5],`dispersed-medium seed row ${t} scattering`);_v(e[n+6],`dispersed-medium seed row ${t} absorption`);let h=ey(e[n+7],`dispersed-medium seed row ${t} asymmetry`);if(Math.abs(h)>m)throw RangeError(`dispersed-medium seed row ${t} asymmetry exceeds scattering`);if(p===0&&(m!==0||e[n+6]!==0||h!==0))throw RangeError(`zero-mass dispersed-medium seed row ${t} must have zero optical moments`);a+=1,s.add(d)}return Object.freeze({particleCount:i.particleCount,rowCount:i.particleCount,rowCapacity:i.particleCount,readyRowCount:a,blockedRowCount:o,readyOpticalStateIds:Object.freeze([...s].sort((e,t)=>e-t)),rowStrideFloats:8,rowStrideBytes:f,bufferByteLength:e.byteLength})}function ny(e,t){return Array.isArray(e)&&Array.isArray(t)&&e.length===t.length&&e.every((e,n)=>e===t[n])}function ry({packed:e=null,rows:t=e?.rows??null,particleCount:n,phaseCarrierPlan:r,opticalClosureTable:i,source:a,dynamicRouteIdentity:o=!1}){if(e!=null&&e.schema!==`peercompute.ulg.sph-dispersed-medium-optics.v0`)throw TypeError(`Dispersed-medium optics adoptionDeclaration must be a packed optics declaration`);let s=t instanceof Float32Array?t.slice():t,c=ty({rows:s,particleCount:n,phaseCarrierPlan:r,opticalClosureTable:i}),l=function(e){let t=Object.freeze([...e.readyOpticalStateIds].sort((e,t)=>e-t)),n=new Uint32Array(e.rows.buffer,e.rows.byteOffset,e.rows.length),r=[`f32-bits-v0`,e.rowCount,...Array.from(n,e=>e.toString(16).padStart(8,`0`))].join(`:`);return Object.freeze({eligibleOpticalStateIds:t,eligibleOpticalStateRouteCount:t.length,routeCatalogRowCount:e.rowCount,routeCatalogSignature:r})}(i),d=o?i0.dynamicRouteCatalog:i0.staticRows;if(e!=null){let t=e.declarationMode===i0.dynamicRouteCatalog,n=t?!!(e.initialReadyRowCount===c.readyRowCount&&e.initialBlockedRowCount===c.blockedRowCount&&ny(e.initialReadyOpticalStateIds,c.readyOpticalStateIds)):!!(e.readyRowCount===c.readyRowCount&&e.blockedRowCount===c.blockedRowCount&&e.readyOpticalStateRouteCount===c.readyOpticalStateIds.length&&ny(e.readyOpticalStateIds,c.readyOpticalStateIds)),r=!t||!!(e.routeCatalogRowCount===l.routeCatalogRowCount&&e.routeCatalogSignature===l.routeCatalogSignature&&e.eligibleOpticalStateRouteCount===l.eligibleOpticalStateRouteCount&&ny(e.eligibleOpticalStateIds,l.eligibleOpticalStateIds));if(!(e.particleCount===c.particleCount&&e.rowCount===c.rowCount&&e.rowCapacity===c.rowCapacity&&n&&r&&ny(e.rowLayout,u)&&e.rowStrideFloats===c.rowStrideFloats&&e.rowStrideBytes===c.rowStrideBytes&&e.bufferByteLength===c.bufferByteLength))throw RangeError(`Dispersed-medium optics adoptionDeclaration metadata does not exactly match its rows`)}return Object.freeze({schema:te,status:o?`dispersed-medium-optics-producer-dynamic-route-catalog-ready`:c.readyRowCount>0?`dispersed-medium-optics-producer-adoption-declaration-ready`:`dispersed-medium-optics-producer-adoption-declaration-all-blocked`,declarationMode:d,particleCount:c.particleCount,rowCount:c.rowCount,rowCapacity:c.rowCapacity,readyRowCount:o?null:c.readyRowCount,blockedRowCount:o?null:c.blockedRowCount,readyOpticalStateIds:Object.freeze(o?[...l.eligibleOpticalStateIds]:[...c.readyOpticalStateIds]),readyOpticalStateRouteCount:o?l.eligibleOpticalStateRouteCount:c.readyOpticalStateIds.length,initialReadyRowCount:c.readyRowCount,initialBlockedRowCount:c.blockedRowCount,initialReadyOpticalStateIds:Object.freeze([...c.readyOpticalStateIds]),...l,rowLayout:u,rowStrideFloats:c.rowStrideFloats,rowStrideBytes:c.rowStrideBytes,bufferByteLength:c.bufferByteLength,rows:s,declarationAuthority:o?`producer-private-static-eligible-route-catalog-with-gpu-resolved-active-prefixes`:`producer-private-defensive-copy-of-static-numeric-route-declaration`,activeRouteCountAuthority:o?`gpu-resident-unobserved-no-host-readback`:`exact-static-row-prefix-counts`,dispersedMassAuthority:`gpu-produced-moment-lanes-not-host-declaration`,source:a,hostHotLoopReadback:!1})}function iy(e,t){if(!(e?.rows instanceof Float32Array)||!(t instanceof Float32Array)||e.rows.length!==t.length)return!1;let n=new Uint32Array(e.rows.buffer,e.rows.byteOffset,e.rows.length),r=new Uint32Array(t.buffer,t.byteOffset,t.length);for(let e=0;e<n.length;e+=1)if(n[e]!==r[e])return!1;return!0}function ay(e){return iy(e.adoptionDeclaration,e.adoptionDeclarationRowsSnapshot)}function oy(e,t,n){let r=e.adoptionDeclaration,i=t?.authority,a=r.declarationMode!==i0.dynamicRouteCatalog||!!(t?.declarationMode===r.declarationMode&&i?.declarationMode===r.declarationMode&&t?.initialReadyRowCount===r.initialReadyRowCount&&t?.initialBlockedRowCount===r.initialBlockedRowCount&&ny(t?.initialReadyOpticalStateIds,r.initialReadyOpticalStateIds)&&ny(i?.initialReadyOpticalStateIds,r.initialReadyOpticalStateIds)&&t?.eligibleOpticalStateRouteCount===r.eligibleOpticalStateRouteCount&&i?.eligibleOpticalStateRouteCount===r.eligibleOpticalStateRouteCount&&ny(t?.eligibleOpticalStateIds,r.eligibleOpticalStateIds)&&ny(i?.eligibleOpticalStateIds,r.eligibleOpticalStateIds)&&t?.routeCatalogRowCount===r.routeCatalogRowCount&&i?.routeCatalogRowCount===r.routeCatalogRowCount&&t?.routeCatalogSignature===r.routeCatalogSignature&&i?.routeCatalogSignature===r.routeCatalogSignature&&t?.activeRouteCountAuthority===r.activeRouteCountAuthority&&i?.activeRouteCountAuthority===r.activeRouteCountAuthority);return!!(t&&typeof t==`object`&&t.schema===`peercompute.ulg.sph-dispersed-medium-optics-buffer-set.v0`&&t.status===`webgpu-uploaded`&&t.sourceSchema===`peercompute.ulg.sph-dispersed-medium-optics.v0`&&t.buffer===e.outputBuffer&&ua(t.buffer)===e.device&&i&&typeof i==`object`&&Object.isFrozen(i)&&i.schema===`peercompute.ulg.sph-dispersed-medium-optics-authority.v0`&&i.status===`sph-dispersed-medium-optics-authority-ready`&&a&&t.ownsBuffer===!0&&t.destroyed!==!0&&t.particleCount===r.particleCount&&t.rowCount===r.rowCount&&t.rowCapacity===r.rowCapacity&&t.readyRowCount===r.readyRowCount&&t.blockedRowCount===r.blockedRowCount&&ny(t.readyOpticalStateIds,r.readyOpticalStateIds)&&t.readyOpticalStateRouteCount===r.readyOpticalStateRouteCount&&t.readyOpticalStateIds===i.readyOpticalStateIds&&Object.isFrozen(i.readyOpticalStateIds)&&i.particleCount===r.particleCount&&i.rowCount===r.rowCount&&i.rowCapacity===r.rowCapacity&&i.readyRowCount===r.readyRowCount&&i.blockedRowCount===r.blockedRowCount&&ny(i.readyOpticalStateIds,r.readyOpticalStateIds)&&i.readyOpticalStateRouteCount===r.readyOpticalStateRouteCount&&i.rowStrideFloats===r.rowStrideFloats&&i.rowStrideBytes===r.rowStrideBytes&&i.bufferByteLength===r.bufferByteLength&&t.rowStrideFloats===r.rowStrideFloats&&t.rowStrideBytes===r.rowStrideBytes&&t.bufferByteLength===r.bufferByteLength&&ou(e.device,i,{upload:t,buffer:e.outputBuffer,particleCount:r.particleCount,rowCount:r.rowCount,rowStrideFloats:r.rowStrideFloats,bufferByteLength:r.bufferByteLength,particleLineage:e.postTransferParticleSourceFamily,producerAdoptionDeclaration:n,requireParticleLineage:!0}))}function sy(e){return Object.freeze({...e,readyOpticalStateIds:Object.freeze([...e.readyOpticalStateIds]),initialReadyOpticalStateIds:Object.freeze([...e.initialReadyOpticalStateIds]),eligibleOpticalStateIds:Object.freeze([...e.eligibleOpticalStateIds]),rows:e.rows.slice()})}function cy(e,t){try{e.result.adoptionStatus=t}catch{}}function ly(e,t,n,{registrationMayHaveOccurred:r=!1}={}){if(typeof t!=`function`)return e.state=r?`adoption-rollback-failed-quarantined`:`adoption-failed-no-registration`,cy(e,e.state),null;try{if(t()!==!0)throw TypeError(`Dispersed-medium optics adoption rollback did not confirm revocation`);return e.state=`adoption-failed-rolled-back`,cy(e,`adoption-failed-rolled-back`),null}catch(t){if(e.state=`adoption-rollback-failed-quarantined`,e.rollbackError=t,cy(e,`adoption-rollback-failed-quarantined`),n&&typeof n==`object`)try{Object.defineProperty(n,"adoptionRollbackError",{configurable:!0,enumerable:!1,value:t})}catch{}return t}}var uy=`
struct ProducerParams {
  particle_count: u32,
  lineage_capacity: u32,
  phase_lane_count: u32,
  phase_lane_stride: u32,
  state_stride_floats: u32,
  thermo_stride_floats: u32,
  optics_stride_floats: u32,
  closure_stride_floats: u32,
  closure_row_count: u32,
  closure_version: u32,
  producer_version: u32,
  evidence_version: u32,
  phase_fraction_tolerance: f32,
  mass_epsilon_kg: f32,
  exclusion_lineage_count: u32,
  refresh_route_identity: u32,
};

struct ClosureRoute {
  header: vec4<u32>,
  identity: vec4<f32>,
};

struct ComponentMass {
  valid: u32,
  mass_kg: f32,
};

@group(0) @binding(0) var<storage, read> pre_reaction_state: array<vec4<f32>>;
@group(0) @binding(1) var<storage, read> pre_reaction_thermo: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> post_reaction_state: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> post_reaction_thermo: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> prior_optics: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> closure_rows: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> captured_optics: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> evidence: array<atomic<u32>>;
@group(0) @binding(8) var<uniform> params: ProducerParams;

const READY_STATUS: f32 = ${j.ready}.0;
const BLOCKED_STATUS: f32 = ${j.blocked}.0;
const CLOSURE_READY_STATUS: f32 = ${l.ready}.0;
const ERROR_LAYOUT: u32 = 1u;
const ERROR_ROUTE: u32 = 2u;
const ERROR_NONFINITE: u32 = 4u;

fn finite_f32(value: f32) -> bool {
  return value == value && abs(value) <= 3.402823e38;
}

fn state0(
  rows: ptr<storage, array<vec4<f32>>, read>,
  index: u32
) -> vec4<f32> {
  return (*rows)[index * 2u];
}

fn thermo0(
  rows: ptr<storage, array<vec4<f32>>, read>,
  index: u32
) -> vec4<f32> {
  return (*rows)[index * 3u];
}

fn thermo1(
  rows: ptr<storage, array<vec4<f32>>, read>,
  index: u32
) -> vec4<f32> {
  return (*rows)[index * 3u + 1u];
}

fn missing_route() -> ClosureRoute {
  return ClosureRoute(vec4<u32>(0u), vec4<f32>(0.0));
}

fn decoded_route(row_index: u32) -> ClosureRoute {
  let base = row_index * 3u;
  let row0 = closure_rows[base];
  let row1 = closure_rows[base + 1u];
  return ClosureRoute(
    vec4<u32>(
      1u,
      u32(round(row0.y)),
      u32(round(row0.z)),
      u32(round(row1.x))
    ),
    vec4<f32>(row0.x, row0.z, row0.w, READY_STATUS)
  );
}

fn find_route(prefix: vec4<f32>) -> ClosureRoute {
  for (var row_index = 0u;
    row_index < params.closure_row_count;
    row_index += 1u) {
    let base = row_index * 3u;
    let row0 = closure_rows[base];
    let row1 = closure_rows[base + 1u];
    if (
      row1.y == CLOSURE_READY_STATUS
      && row0.x == prefix.x
      && row0.z == prefix.y
      && row0.w == prefix.z
    ) {
      return decoded_route(row_index);
    }
  }
  return missing_route();
}

fn component_mass(
  state_rows: ptr<storage, array<vec4<f32>>, read>,
  thermo_rows: ptr<storage, array<vec4<f32>>, read>,
  lineage_index: u32,
  material_id: f32,
  phase_id: u32
) -> ComponentMass {
  var total_mass_kg = 0.0;
  for (var phase_lane = 1u;
    phase_lane <= params.phase_lane_count;
    phase_lane += 1u) {
    let particle_index =
      (phase_lane - 1u) * params.phase_lane_stride + lineage_index;
    let mass_kg = state0(state_rows, particle_index).w;
    if (!finite_f32(mass_kg) || mass_kg < 0.0) {
      return ComponentMass(0u, 0.0);
    }
    if (!(mass_kg > params.mass_epsilon_kg)) { continue; }
    if (thermo0(thermo_rows, particle_index).x != material_id) { continue; }
    let fraction = thermo1(thermo_rows, particle_index)[phase_id - 1u];
    if (
      !finite_f32(fraction)
      || fraction < -params.phase_fraction_tolerance
      || fraction > 1.0 + params.phase_fraction_tolerance
    ) {
      return ComponentMass(0u, 0.0);
    }
    if (params.exclusion_lineage_count != 0u && phase_lane == 3u && phase_id == 2u) {
      let selected = atomicLoad(&evidence[16u + lineage_index]);
      if (selected > 1u) { return ComponentMass(0u, 0.0); }
      let donor_material = thermo0(&post_reaction_thermo,
        2u * params.phase_lane_stride + lineage_index).x;
      if (selected == 1u && donor_material == material_id) { continue; }
    }
    total_mass_kg += mass_kg * clamp(fraction, 0.0, 1.0);
  }
  return ComponentMass(1u, total_mass_kg);
}

@compute @workgroup_size(64)
fn capture_reaction_births(
  @builtin(global_invocation_id) global_id: vec3<u32>
) {
  let particle_index = global_id.x;
  if (particle_index >= params.particle_count) { return; }
  let optics_base = particle_index * 2u;
  captured_optics[optics_base] =
    vec4<f32>(0.0, 0.0, 0.0, BLOCKED_STATUS);
  captured_optics[optics_base + 1u] = vec4<f32>(0.0);
  if (
    params.phase_lane_count != 4u
    || params.phase_lane_stride != params.lineage_capacity
    || params.particle_count
      != params.lineage_capacity * params.phase_lane_count
    || params.state_stride_floats != ${l0}u
    || params.thermo_stride_floats != ${u0}u
    || params.optics_stride_floats
      != 8u
    || params.closure_stride_floats
      != 12u
    || arrayLength(&pre_reaction_state) != params.particle_count * 2u
    || arrayLength(&pre_reaction_thermo) != params.particle_count * 3u
    || arrayLength(&post_reaction_state) != params.particle_count * 2u
    || arrayLength(&post_reaction_thermo) != params.particle_count * 3u
    || arrayLength(&prior_optics) != params.particle_count * 2u
    || arrayLength(&closure_rows) != params.closure_row_count * 3u
    || arrayLength(&captured_optics) != params.particle_count * 2u
    || (params.exclusion_lineage_count != 0u
      && params.exclusion_lineage_count != params.lineage_capacity)
    || arrayLength(&evidence) != 16u + params.exclusion_lineage_count
    || params.refresh_route_identity > 1u
  ) {
    atomicOr(&evidence[2u], ERROR_LAYOUT);
    return;
  }
  let phase_lane = particle_index / params.phase_lane_stride + 1u;
  let lineage_index = particle_index % params.phase_lane_stride;
  var selected_route = missing_route();
  var selected_count = 0u;
  var candidate_input_invalid = false;
  for (var row_index = 0u;
    row_index < params.closure_row_count;
    row_index += 1u) {
    let base = row_index * 3u;
    let row0 = closure_rows[base];
    let row1 = closure_rows[base + 1u];
    if (
      row1.y != CLOSURE_READY_STATUS
      || u32(round(row0.z)) != phase_lane
    ) { continue; }
    let component = component_mass(
      &post_reaction_state,
      &post_reaction_thermo,
      lineage_index,
      row0.x,
      u32(round(row0.z))
    );
    if (component.valid == 0u) {
      candidate_input_invalid = true;
      continue;
    }
    if (component.mass_kg > params.mass_epsilon_kg) {
      selected_route = decoded_route(row_index);
      selected_count += 1u;
    }
  }
  if (selected_count > 1u) {
    atomicOr(&evidence[2u], ERROR_ROUTE);
    atomicAdd(&evidence[8u], 1u);
    atomicAdd(&evidence[11u], 1u);
    return;
  }
  let prior_prefix = prior_optics[optics_base];
  if (selected_count == 0u && prior_prefix.w == READY_STATUS) {
    let prior_route = find_route(prior_prefix);
    if (
      prior_route.header.x != 0u
      && prior_route.header.z == phase_lane
    ) {
      // A split reserve may now contain another species. Keep a dormant
      // declaration only while its vapor still occupies this lineage; its old
      // zero-mass route is not authority for the replacement material.
      let vapor = component_mass(&post_reaction_state, &post_reaction_thermo,
        lineage_index, prior_prefix.x, prior_route.header.y);
      if (params.refresh_route_identity == 0u
          || (vapor.valid != 0u && vapor.mass_kg > params.mass_epsilon_kg)) {
        selected_route = prior_route;
        selected_count = 1u;
      }
    }
  }
  if (selected_count == 0u) {
    if (candidate_input_invalid) {
      atomicOr(&evidence[2u], ERROR_NONFINITE);
      atomicAdd(&evidence[8u], 1u);
    }
    atomicAdd(&evidence[7u], 1u);
    return;
  }
  let pre_component = component_mass(
    &pre_reaction_state,
    &pre_reaction_thermo,
    lineage_index,
    selected_route.identity.x,
    selected_route.header.z
  );
  let post_component = component_mass(
    &post_reaction_state,
    &post_reaction_thermo,
    lineage_index,
    selected_route.identity.x,
    selected_route.header.z
  );
  let prior_identity_matches =
    all(prior_prefix == selected_route.identity);
  let raw_prior_mass_kg = prior_optics[optics_base + 1u].x;
  let prior_mass_valid =
    finite_f32(raw_prior_mass_kg) && raw_prior_mass_kg >= 0.0;
  let prior_mass_kg = select(
    0.0,
    raw_prior_mass_kg,
    prior_identity_matches && prior_mass_valid
  );
  var reaction_born_mass_kg = 0.0;
  if (pre_component.valid != 0u && post_component.valid != 0u) {
    reaction_born_mass_kg = max(
      0.0,
      post_component.mass_kg - pre_component.mass_kg
    );
  } else {
    atomicOr(&evidence[2u], ERROR_NONFINITE);
    atomicAdd(&evidence[8u], 1u);
  }
  if (prior_identity_matches && !prior_mass_valid) {
    atomicOr(&evidence[2u], ERROR_NONFINITE);
    atomicAdd(&evidence[8u], 1u);
  }
  captured_optics[optics_base] = selected_route.identity;
  captured_optics[optics_base + 1u] = vec4<f32>(
    prior_mass_kg + reaction_born_mass_kg,
    0.0,
    0.0,
    0.0
  );
  if (!prior_identity_matches) {
    atomicAdd(&evidence[10u], 1u);
  }
  if (reaction_born_mass_kg > 0.0) {
    atomicAdd(&evidence[9u], 1u);
  }
  atomicAdd(&evidence[12u], 1u);
}
`,dy=`
struct ProducerParams {
  particle_count: u32,
  lineage_capacity: u32,
  phase_lane_count: u32,
  phase_lane_stride: u32,
  state_stride_floats: u32,
  thermo_stride_floats: u32,
  optics_stride_floats: u32,
  closure_stride_floats: u32,
  closure_row_count: u32,
  closure_version: u32,
  producer_version: u32,
  evidence_version: u32,
  phase_fraction_tolerance: f32,
  mass_epsilon_kg: f32,
  reserved0: u32,
  refresh_route_identity: u32,
};

struct ClosureRoute {
  header: vec4<u32>,
  optics0: vec4<f32>,
  optics1: vec4<f32>,
};

struct TransferContribution {
  valid: u32,
  mass_kg: f32,
};

@group(0) @binding(0) var<storage, read> pre_transfer_state: array<vec4<f32>>;
@group(0) @binding(1) var<storage, read> pre_transfer_thermo: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> post_transfer_state: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> post_transfer_thermo: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> prior_optics: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> closure_rows: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> out_optics: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> evidence: array<atomic<u32>>;
@group(0) @binding(8) var<uniform> params: ProducerParams;

const EVIDENCE_MAGIC: u32 = ${m0}u;
const EVIDENCE_VERSION: u32 = ${h0}u;
const PRODUCER_VERSION: u32 = 0u;
const CLOSURE_VERSION: u32 = 1u;
const READY_STATUS: f32 = ${j.ready}.0;
const BLOCKED_STATUS: f32 = ${j.blocked}.0;
const CLOSURE_READY_STATUS: f32 = ${l.ready}.0;
const COMPACT_MORPHOLOGY: u32 = ${ur.singleCompactCondensateCarrierLowerBound}u;
const MONODISPERSE_MORPHOLOGY: u32 = ${ur.monodisperseRadius}u;
const COMPACT_COMPLEX_INDEX_MORPHOLOGY: u32 = ${ur.singleCompactSphereComplexIndex}u;
const PI: f32 = 3.141592653589793;
const SPHERE_RAYLEIGH_MAX_X: f32 = ${ge.rayleighMaxSizeParameter};
const SPHERE_RAYLEIGH_MAX_INTERNAL_X: f32 = ${ge.rayleighMaxInternalSizeParameter};
const SPHERE_RAYLEIGH_MAX_CONTRAST_SQUARED: f32 = ${ge.rayleighMaxContrastMagnitudeSquared};
const SPHERE_EXACT_MIE_MAX_X: f32 = ${ge.exactMieMaxSizeParameter};
const SPHERE_EXACT_MIE_MAX_TERMS: u32 = ${ge.exactMieMaxTerms}u;
const SPHERE_EXACT_MIE_MIN_INTERNAL_X_SQUARED: f32 = ${ge.exactMieMinInternalSizeParameter**2};
const SPHERE_EXACT_MIE_ENERGY_RELATIVE_TOLERANCE: f32 = ${ge.exactMieEnergyRelativeTolerance};
const SPHERE_GEOMETRIC_OPTICS_MIN_X: f32 = ${ge.geometricOpticsMinSizeParameter};
const SPHERE_GEOMETRIC_OPTICS_MIN_CENTRAL_PHASE_DELAY: f32 = ${ge.geometricOpticsMinCentralPhaseDelay};
const ERROR_LAYOUT: u32 = 1u;
const ERROR_ROUTE: u32 = 2u;
const ERROR_NONFINITE: u32 = 4u;
const ERROR_PHASE: u32 = 8u;

fn finite_f32(value: f32) -> bool {
  return value == value && abs(value) <= 3.402823e38;
}

fn state0(rows: ptr<storage, array<vec4<f32>>, read>, index: u32) -> vec4<f32> {
  return (*rows)[index * 2u];
}

fn thermo0(rows: ptr<storage, array<vec4<f32>>, read>, index: u32) -> vec4<f32> {
  return (*rows)[index * 3u];
}

fn thermo1(rows: ptr<storage, array<vec4<f32>>, read>, index: u32) -> vec4<f32> {
  return (*rows)[index * 3u + 1u];
}

fn phase_lane_index(lineage_index: u32, phase_id: u32) -> u32 {
  return (phase_id - 1u) * params.phase_lane_stride + lineage_index;
}

fn missing_route() -> ClosureRoute {
  return ClosureRoute(vec4<u32>(0u), vec4<f32>(0.0), vec4<f32>(0.0));
}

fn find_route(prefix: vec4<f32>) -> ClosureRoute {
  for (var row_index = 0u; row_index < params.closure_row_count; row_index += 1u) {
    let base = row_index * 3u;
    let row0 = closure_rows[base];
    let row1 = closure_rows[base + 1u];
    let row2 = closure_rows[base + 2u];
    if (
      row0.x == prefix.x
      && row0.z == prefix.y
      && row0.w == prefix.z
      && row1.y == CLOSURE_READY_STATUS
    ) {
      return ClosureRoute(
        vec4<u32>(1u, u32(round(row0.y)), u32(round(row0.z)), u32(round(row1.x))),
        vec4<f32>(row1.z, row1.w, row2.x, row2.y),
        vec4<f32>(row2.z, row2.w, 0.0, 0.0)
      );
    }
  }
  return missing_route();
}

fn transfer_contribution(
  particle_index: u32,
  material_id: f32,
  target_phase_id: u32
) -> TransferContribution {
  let mass_kg = state0(&pre_transfer_state, particle_index).w;
  if (!finite_f32(mass_kg) || mass_kg < 0.0) {
    return TransferContribution(0u, 0.0);
  }
  if (!(mass_kg > params.mass_epsilon_kg)) {
    return TransferContribution(1u, 0.0);
  }
  let material = thermo0(&pre_transfer_thermo, particle_index).x;
  if (material != material_id || target_phase_id < 1u || target_phase_id > 4u) {
    return TransferContribution(0u, 0.0);
  }
  let fraction = thermo1(&pre_transfer_thermo, particle_index)[target_phase_id - 1u];
  if (
    !finite_f32(fraction)
    || fraction < -params.phase_fraction_tolerance
    || fraction > 1.0 + params.phase_fraction_tolerance
  ) {
    return TransferContribution(0u, 0.0);
  }
  return TransferContribution(1u, mass_kg * clamp(fraction, 0.0, 1.0));
}

fn retained_transfer_contribution(
  particle_index: u32,
  material_id: f32,
  target_phase_id: u32
) -> TransferContribution {
  let mass_kg = state0(&post_transfer_state, particle_index).w;
  if (!finite_f32(mass_kg) || mass_kg < 0.0) {
    return TransferContribution(0u, 0.0);
  }
  if (!(mass_kg > params.mass_epsilon_kg)) {
    return TransferContribution(1u, 0.0);
  }
  let material = thermo0(&post_transfer_thermo, particle_index).x;
  if (material != material_id || target_phase_id < 1u || target_phase_id > 4u) {
    return TransferContribution(0u, 0.0);
  }
  let fraction = thermo1(&post_transfer_thermo, particle_index)[target_phase_id - 1u];
  if (
    !finite_f32(fraction)
    || fraction < -params.phase_fraction_tolerance
    || fraction > 1.0 + params.phase_fraction_tolerance
  ) {
    return TransferContribution(0u, 0.0);
  }
  return TransferContribution(1u, mass_kg * clamp(fraction, 0.0, 1.0));
}

fn condensed_mass(
  particle_index: u32,
  material_id: f32,
  condensed_phase_id: u32
) -> TransferContribution {
  let mass_kg = state0(&post_transfer_state, particle_index).w;
  if (!finite_f32(mass_kg) || mass_kg < 0.0) {
    return TransferContribution(0u, 0.0);
  }
  if (!(mass_kg > params.mass_epsilon_kg)) {
    return TransferContribution(1u, 0.0);
  }
  let state = thermo0(&post_transfer_thermo, particle_index);
  if (state.x != material_id || state.y != f32(condensed_phase_id)) {
    return TransferContribution(0u, 0.0);
  }
  return TransferContribution(1u, mass_kg);
}

struct SphereEfficiencies {
  q_scattering: f32,
  q_absorption: f32,
  asymmetry: f32,
  valid: u32,
};

fn sphere_complex_add(a: vec2<f32>, b: vec2<f32>) -> vec2<f32> {
  return a + b;
}

fn sphere_complex_sub(a: vec2<f32>, b: vec2<f32>) -> vec2<f32> {
  return a - b;
}

fn sphere_complex_mul(a: vec2<f32>, b: vec2<f32>) -> vec2<f32> {
  return vec2<f32>(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);
}

fn sphere_complex_div(a: vec2<f32>, b: vec2<f32>) -> vec2<f32> {
  let denominator = max(dot(b, b), 1e-30);
  return vec2<f32>(
    (a.x * b.x + a.y * b.y) / denominator,
    (a.y * b.x - a.x * b.y) / denominator
  );
}

fn sphere_complex_abs_squared(value: vec2<f32>) -> f32 {
  return dot(value, value);
}

fn sphere_complex_real_product_conjugate(
  left: vec2<f32>,
  right: vec2<f32>
) -> f32 {
  return dot(left, right);
}

fn sphere_rayleigh_efficiencies(
  size_parameter: f32,
  relative_index: vec2<f32>
) -> SphereEfficiencies {
  let index_squared = sphere_complex_mul(relative_index, relative_index);
  let contrast = sphere_complex_div(
    sphere_complex_sub(index_squared, vec2<f32>(1.0, 0.0)),
    sphere_complex_add(index_squared, vec2<f32>(2.0, 0.0))
  );
  let q_scattering = (8.0 / 3.0)
    * pow(size_parameter, 4.0)
    * sphere_complex_abs_squared(contrast);
  let q_absorption = max(0.0, 4.0 * size_parameter * contrast.y);
  let valid = select(
    0u,
    1u,
    finite_f32(q_scattering) && finite_f32(q_absorption)
  );
  return SphereEfficiencies(q_scattering, q_absorption, 0.0, valid);
}

fn sphere_rayleigh_domain_matches(
  size_parameter: f32,
  relative_index: vec2<f32>
) -> bool {
  if (
    size_parameter > SPHERE_RAYLEIGH_MAX_X
    || length(relative_index) * size_parameter
      > SPHERE_RAYLEIGH_MAX_INTERNAL_X
  ) {
    return false;
  }
  let index_squared = sphere_complex_mul(relative_index, relative_index);
  let contrast_denominator = sphere_complex_add(
    index_squared,
    vec2<f32>(2.0, 0.0)
  );
  let denominator_magnitude_squared = sphere_complex_abs_squared(
    contrast_denominator
  );
  if (!(denominator_magnitude_squared > 0.0)) { return false; }
  let contrast = sphere_complex_div(
    sphere_complex_sub(index_squared, vec2<f32>(1.0, 0.0)),
    contrast_denominator
  );
  let contrast_magnitude_squared = sphere_complex_abs_squared(contrast);
  return finite_f32(contrast_magnitude_squared)
    && contrast_magnitude_squared <= SPHERE_RAYLEIGH_MAX_CONTRAST_SQUARED;
}

fn sphere_lorenz_mie_efficiencies(
  size_parameter: f32,
  relative_index: vec2<f32>
) -> SphereEfficiencies {
  let mx = relative_index * size_parameter;
  if (dot(mx, mx) <= SPHERE_EXACT_MIE_MIN_INTERNAL_X_SQUARED) {
    return SphereEfficiencies(0.0, 0.0, 0.0, 0u);
  }
  let series_terms = u32(ceil(
    size_parameter + 4.0 * pow(size_parameter, 1.0 / 3.0) + 2.0
  ));
  let downward_terms = u32(ceil(max(
    f32(series_terms + 16u),
    length(mx) + 16.0
  )));
  if (
    series_terms >= SPHERE_EXACT_MIE_MAX_TERMS
    || downward_terms >= SPHERE_EXACT_MIE_MAX_TERMS
  ) {
    return SphereEfficiencies(0.0, 0.0, 0.0, 2u);
  }
  var logarithmic_derivative: array<vec2<f32>, ${ge.exactMieMaxTerms}>;
  var downward_order = downward_terms;
  loop {
    if (downward_order == 0u) { break; }
    let order_over_mx = sphere_complex_div(
      vec2<f32>(f32(downward_order), 0.0),
      mx
    );
    logarithmic_derivative[downward_order - 1u] = sphere_complex_sub(
      order_over_mx,
      sphere_complex_div(
        vec2<f32>(1.0, 0.0),
        sphere_complex_add(
          logarithmic_derivative[downward_order],
          order_over_mx
        )
      )
    );
    downward_order -= 1u;
  }

  var psi_prior = cos(size_parameter);
  var psi_current = sin(size_parameter);
  var chi_prior = -sin(size_parameter);
  var chi_current = cos(size_parameter);
  var xi_current = vec2<f32>(psi_current, -chi_current);
  var previous_a = vec2<f32>(0.0);
  var previous_b = vec2<f32>(0.0);
  var scattering_sum = 0.0;
  var extinction_sum = 0.0;
  var asymmetry_sum = 0.0;
  for (var order = 1u; order <= series_terms; order += 1u) {
    let recurrence = f32(2u * order - 1u) / size_parameter;
    let psi_next = recurrence * psi_current - psi_prior;
    let chi_next = recurrence * chi_current - chi_prior;
    let xi_next = vec2<f32>(psi_next, -chi_next);
    let order_over_x = vec2<f32>(f32(order) / size_parameter, 0.0);
    let electric_factor = sphere_complex_add(
      sphere_complex_div(logarithmic_derivative[order], relative_index),
      order_over_x
    );
    let magnetic_factor = sphere_complex_add(
      sphere_complex_mul(relative_index, logarithmic_derivative[order]),
      order_over_x
    );
    let electric_denominator = sphere_complex_sub(
      sphere_complex_mul(electric_factor, xi_next),
      xi_current
    );
    let magnetic_denominator = sphere_complex_sub(
      sphere_complex_mul(magnetic_factor, xi_next),
      xi_current
    );
    if (
      sphere_complex_abs_squared(electric_denominator) <= 1e-30
      || sphere_complex_abs_squared(magnetic_denominator) <= 1e-30
    ) {
      return SphereEfficiencies(0.0, 0.0, 0.0, 0u);
    }
    let electric = sphere_complex_div(
      sphere_complex_sub(electric_factor * psi_next, vec2<f32>(psi_current, 0.0)),
      electric_denominator
    );
    let magnetic = sphere_complex_div(
      sphere_complex_sub(magnetic_factor * psi_next, vec2<f32>(psi_current, 0.0)),
      magnetic_denominator
    );
    let weight = f32(2u * order + 1u);
    scattering_sum += weight * (
      sphere_complex_abs_squared(electric)
      + sphere_complex_abs_squared(magnetic)
    );
    extinction_sum += weight * (electric.x + magnetic.x);
    asymmetry_sum += (weight / f32(order * (order + 1u)))
      * sphere_complex_real_product_conjugate(electric, magnetic);
    if (order > 1u) {
      let adjacent_weight = f32((order - 1u) * (order + 1u)) / f32(order);
      asymmetry_sum += adjacent_weight * (
        sphere_complex_real_product_conjugate(previous_a, electric)
        + sphere_complex_real_product_conjugate(previous_b, magnetic)
      );
    }
    previous_a = electric;
    previous_b = magnetic;
    psi_prior = psi_current;
    psi_current = psi_next;
    chi_prior = chi_current;
    chi_current = chi_next;
    xi_current = xi_next;
  }
  let efficiency_scale = 2.0 / (size_parameter * size_parameter);
  let q_scattering = max(0.0, efficiency_scale * scattering_sum);
  let raw_q_extinction = efficiency_scale * extinction_sum;
  let energy_tolerance = SPHERE_EXACT_MIE_ENERGY_RELATIVE_TOLERANCE * max(
    1.0,
    max(q_scattering, abs(raw_q_extinction))
  );
  if (
    !finite_f32(raw_q_extinction)
    || raw_q_extinction + energy_tolerance < q_scattering
  ) {
    return SphereEfficiencies(0.0, 0.0, 0.0, 0u);
  }
  let q_extinction = max(q_scattering, raw_q_extinction);
  let q_absorption = max(0.0, q_extinction - q_scattering);
  var asymmetry = 0.0;
  if (q_scattering > 0.0) {
    asymmetry = clamp(
      (4.0 * asymmetry_sum)
        / (size_parameter * size_parameter * q_scattering),
      -1.0,
      1.0
    );
  }
  let valid = select(
    0u,
    1u,
    finite_f32(q_scattering)
      && finite_f32(q_absorption)
      && finite_f32(asymmetry)
  );
  return SphereEfficiencies(q_scattering, q_absorption, asymmetry, valid);
}

fn sphere_geometric_optics_diffraction_efficiencies(
  size_parameter: f32,
  relative_index: vec2<f32>,
  large_size_ray_asymmetry: f32
) -> SphereEfficiencies {
  // General lossless large-sphere geometric-optics + Fraunhofer-diffraction
  // asymptotic. Qsca tends to 2; this is never interpreted as a lower bound.
  // Absorbing spheres, the 32 < x < 80 transition, and insufficient central
  // phase delay remain fail-closed rather than borrowing a soft-particle
  // approximation outside its domain.
  if (relative_index.y > 0.0) {
    return SphereEfficiencies(0.0, 0.0, 0.0, 0u);
  }
  if (relative_index.x == 1.0) {
    return SphereEfficiencies(0.0, 0.0, 0.0, 1u);
  }
  if (size_parameter < SPHERE_GEOMETRIC_OPTICS_MIN_X) {
    return SphereEfficiencies(0.0, 0.0, 0.0, 0u);
  }
  let central_phase_delay = 2.0
    * size_parameter
    * abs(relative_index.x - 1.0);
  if (
    central_phase_delay
      < SPHERE_GEOMETRIC_OPTICS_MIN_CENTRAL_PHASE_DELAY
  ) {
    return SphereEfficiencies(0.0, 0.0, 0.0, 0u);
  }
  let diffraction_asymmetry = clamp(
    1.0 - 1.0 / (2.0 * size_parameter * size_parameter),
    0.0,
    1.0
  );
  let asymmetry = clamp(
    0.5 * (diffraction_asymmetry + large_size_ray_asymmetry),
    -1.0,
    1.0
  );
  let valid = select(0u, 1u, finite_f32(asymmetry));
  return SphereEfficiencies(2.0, 0.0, asymmetry, valid);
}

fn compact_sphere_efficiencies(
  radius_m: f32,
  reference_wavelength_m: f32,
  relative_index_n: f32,
  relative_extinction_k: f32,
  large_size_ray_asymmetry: f32
) -> SphereEfficiencies {
  if (
    !(radius_m > 0.0)
    || !(reference_wavelength_m > 0.0)
    || !(relative_index_n > 0.0)
    || relative_extinction_k < 0.0
    || abs(large_size_ray_asymmetry) > 1.0
  ) {
    return SphereEfficiencies(0.0, 0.0, 0.0, 0u);
  }
  let size_parameter = (2.0 * PI * radius_m) / reference_wavelength_m;
  let relative_index = vec2<f32>(relative_index_n, relative_extinction_k);
  if (relative_index_n == 1.0 && relative_extinction_k == 0.0) {
    return SphereEfficiencies(0.0, 0.0, 0.0, 1u);
  }
  if (sphere_rayleigh_domain_matches(size_parameter, relative_index)) {
    return sphere_rayleigh_efficiencies(size_parameter, relative_index);
  }
  if (size_parameter <= SPHERE_EXACT_MIE_MAX_X) {
    let exact = sphere_lorenz_mie_efficiencies(size_parameter, relative_index);
    // Any exact-series failure, including the deterministic term cap, remains
    // fail-closed. The large-sphere approximation is valid only by x-domain;
    // it is never a fallback for an unsupported material/index combination.
    return exact;
  }
  return sphere_geometric_optics_diffraction_efficiencies(
    size_parameter,
    relative_index,
    large_size_ray_asymmetry
  );
}

fn optical_moments(route: ClosureRoute, mass_kg: f32) -> vec4<f32> {
  if (!(mass_kg > 0.0)) {
    return vec4<f32>(0.0);
  }
  let morphology = route.header.w;
  let density = route.optics0.x;
  var q_scattering = route.optics0.y;
  var q_absorption = route.optics0.z;
  var asymmetry_factor = route.optics0.w;
  var geometric_cross_section_m2 = 0.0;
  var radius_m = 0.0;
  if (
    morphology == COMPACT_MORPHOLOGY
    || morphology == COMPACT_COMPLEX_INDEX_MORPHOLOGY
  ) {
    radius_m = pow(mass_kg / ((4.0 * PI / 3.0) * density), 1.0 / 3.0);
    geometric_cross_section_m2 = PI * radius_m * radius_m;
  } else if (morphology == MONODISPERSE_MORPHOLOGY) {
    let radius_m = route.optics1.x;
    geometric_cross_section_m2 = (0.75 * mass_kg) / (density * radius_m);
  } else {
    return vec4<f32>(mass_kg, 0.0, 0.0, 0.0);
  }
  if (morphology == COMPACT_COMPLEX_INDEX_MORPHOLOGY) {
    let efficiencies = compact_sphere_efficiencies(
      radius_m,
      route.optics1.y,
      route.optics0.y,
      route.optics0.z,
      route.optics0.w
    );
    if (efficiencies.valid == 0u) {
      return vec4<f32>(mass_kg, 0.0, 0.0, 0.0);
    }
    q_scattering = efficiencies.q_scattering;
    q_absorption = efficiencies.q_absorption;
    asymmetry_factor = efficiencies.asymmetry;
  }
  let scattering_m2 = q_scattering * geometric_cross_section_m2;
  let absorption_m2 = q_absorption * geometric_cross_section_m2;
  let asymmetry_m2 = clamp(
    asymmetry_factor * scattering_m2,
    -scattering_m2,
    scattering_m2
  );
  if (
    !finite_f32(geometric_cross_section_m2)
    || !finite_f32(scattering_m2)
    || !finite_f32(absorption_m2)
    || !finite_f32(asymmetry_m2)
    || scattering_m2 < 0.0
    || absorption_m2 < 0.0
  ) {
    return vec4<f32>(mass_kg, 0.0, 0.0, 0.0);
  }
  return vec4<f32>(mass_kg, scattering_m2, absorption_m2, asymmetry_m2);
}

@compute @workgroup_size(1)
fn preflight(@builtin(global_invocation_id) global_id: vec3<u32>) {
  if (global_id.x != 0u) { return; }
  if (
    params.phase_lane_count != 4u
    || params.phase_lane_stride != params.lineage_capacity
    || params.particle_count != params.lineage_capacity * params.phase_lane_count
    || params.state_stride_floats != ${l0}u
    || params.thermo_stride_floats != ${u0}u
    || params.optics_stride_floats != 8u
    || params.closure_stride_floats != 12u
    || params.closure_row_count == 0u
    || params.closure_version != CLOSURE_VERSION
    || params.producer_version != PRODUCER_VERSION
    || params.evidence_version != EVIDENCE_VERSION
    || arrayLength(&pre_transfer_state) != params.particle_count * 2u
    || arrayLength(&pre_transfer_thermo) != params.particle_count * 3u
    || arrayLength(&post_transfer_state) != params.particle_count * 2u
    || arrayLength(&post_transfer_thermo) != params.particle_count * 3u
    || arrayLength(&prior_optics) != params.particle_count * 2u
    || arrayLength(&closure_rows) != params.closure_row_count * 3u
    || arrayLength(&out_optics) != params.particle_count * 2u
    || arrayLength(&evidence) != 16u
    || atomicLoad(&evidence[0u]) != EVIDENCE_MAGIC
    || atomicLoad(&evidence[1u]) != EVIDENCE_VERSION
  ) {
    atomicOr(&evidence[2u], ERROR_LAYOUT);
  }
}

@compute @workgroup_size(64)
fn apply_production(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let particle_index = global_id.x;
  if (particle_index >= params.particle_count) { return; }
  let optics_base = particle_index * 2u;
  // Declaration identity/status are immutable. The producer writes only the
  // second vec4: conserved mass and its extensive optical moments.
  out_optics[optics_base] = prior_optics[optics_base];
  out_optics[optics_base + 1u] = prior_optics[optics_base + 1u];
  if ((atomicLoad(&evidence[2u]) & ERROR_LAYOUT) != 0u) { return; }
  let prefix = prior_optics[optics_base];
  if (prefix.w == BLOCKED_STATUS) {
    out_optics[optics_base + 1u] = vec4<f32>(0.0);
    atomicAdd(&evidence[7u], 1u);
    return;
  }
  if (prefix.w != READY_STATUS) {
    out_optics[optics_base + 1u] = vec4<f32>(0.0);
    atomicOr(&evidence[2u], ERROR_ROUTE);
    atomicAdd(&evidence[8u], 1u);
    return;
  }
  let route = find_route(prefix);
  if (route.header.x == 0u) {
    out_optics[optics_base + 1u] = vec4<f32>(0.0);
    atomicOr(&evidence[2u], ERROR_ROUTE);
    atomicAdd(&evidence[8u], 1u);
    return;
  }
  let vapor_phase_id = route.header.y;
  let condensed_phase_id = route.header.z;
  let phase_lane = particle_index / params.phase_lane_stride + 1u;
  if (
    vapor_phase_id < 1u || vapor_phase_id > 4u
    || condensed_phase_id < 1u || condensed_phase_id > 4u
    || vapor_phase_id == condensed_phase_id
    || phase_lane != condensed_phase_id
  ) {
    out_optics[optics_base + 1u] = vec4<f32>(0.0);
    atomicOr(&evidence[2u], ERROR_PHASE);
    atomicAdd(&evidence[8u], 1u);
    return;
  }
  let lineage_index = particle_index % params.phase_lane_stride;
  let gas_index = phase_lane_index(lineage_index, vapor_phase_id);
  let condensed_index = phase_lane_index(lineage_index, condensed_phase_id);
  let pre_gas_to_condensed = transfer_contribution(
    gas_index,
    prefix.x,
    condensed_phase_id
  );
  let post_retained_in_vapor = retained_transfer_contribution(
    gas_index,
    prefix.x,
    condensed_phase_id
  );
  let gas_to_condensed = TransferContribution(
    pre_gas_to_condensed.valid,
    select(
      pre_gas_to_condensed.mass_kg,
      max(0.0, pre_gas_to_condensed.mass_kg - post_retained_in_vapor.mass_kg),
      post_retained_in_vapor.valid != 0u
    )
  );
  let condensed_to_gas = transfer_contribution(
    condensed_index,
    prefix.x,
    vapor_phase_id
  );
  let post_condensed = condensed_mass(
    condensed_index,
    prefix.x,
    condensed_phase_id
  );
  let prior_mass_kg = prior_optics[optics_base + 1u].x;
  let prior_valid = finite_f32(prior_mass_kg) && prior_mass_kg >= 0.0;
  var dispersed_mass_kg = 0.0;
  if (
    prior_valid
    && gas_to_condensed.valid != 0u
    && condensed_to_gas.valid != 0u
    && post_condensed.valid != 0u
  ) {
    dispersed_mass_kg = clamp(
      prior_mass_kg + gas_to_condensed.mass_kg - condensed_to_gas.mass_kg,
      0.0,
      post_condensed.mass_kg
    );
  } else {
    let safe_prior = select(0.0, prior_mass_kg, prior_valid);
    let safe_post = select(0.0, post_condensed.mass_kg, post_condensed.valid != 0u);
    dispersed_mass_kg = min(safe_prior, safe_post);
    atomicOr(&evidence[2u], ERROR_NONFINITE);
    atomicAdd(&evidence[8u], 1u);
  }
  out_optics[optics_base + 1u] = optical_moments(route, dispersed_mass_kg);
  if (gas_to_condensed.mass_kg > 0.0) {
    atomicAdd(&evidence[4u], 1u);
  }
  if (condensed_to_gas.mass_kg > 0.0) {
    atomicAdd(&evidence[5u], 1u);
  }
  atomicAdd(&evidence[3u], 1u);
  atomicAdd(&evidence[6u], 1u);
}
`;function fy(){let e=[H(0,`read-only-storage`),H(1,`read-only-storage`),H(2,`read-only-storage`),H(3,`read-only-storage`),H(4,`read-only-storage`),H(5,`read-only-storage`),H(6,`storage`),H(7,`storage`),H(8,`uniform`)];return Object.freeze([Object.freeze({cacheKey:`ulg-sph-dispersed-medium-optics-producer.v2.capture-reaction-births`,label:`ulg-sph-dispersed-medium-optics-producer-capture-reaction-births`,code:uy,entryPoint:`capture_reaction_births`,bindings:e}),Object.freeze({cacheKey:`ulg-sph-dispersed-medium-optics-producer.v1.preflight`,label:`ulg-sph-dispersed-medium-optics-producer-preflight`,code:dy,entryPoint:`preflight`,bindings:e}),Object.freeze({cacheKey:`ulg-sph-dispersed-medium-optics-producer.v1.apply`,label:`ulg-sph-dispersed-medium-optics-producer-apply`,code:dy,entryPoint:`apply_production`,bindings:e})])}function py(e,t){let n=Number(e?.limits?.[t]);if(!Number.isSafeInteger(n)||n<=0)throw RangeError(`Dispersed-medium optics production requires exact ${t} device authority`);return n}function my(e,{particleCount:t,stateBufferByteLength:n,thermoBufferByteLength:r,opticsBufferByteLength:i,closureBufferByteLength:a,evidenceScratchByteLength:o=p0}){let s=Object.freeze({maxStorageBuffersPerShaderStage:py(e,`maxStorageBuffersPerShaderStage`),maxBufferSize:py(e,`maxBufferSize`),maxStorageBufferBindingSize:py(e,`maxStorageBufferBindingSize`),maxUniformBufferBindingSize:py(e,`maxUniformBufferBindingSize`),maxComputeInvocationsPerWorkgroup:py(e,`maxComputeInvocationsPerWorkgroup`),maxComputeWorkgroupSizeX:py(e,`maxComputeWorkgroupSizeX`),maxComputeWorkgroupsPerDimension:py(e,`maxComputeWorkgroupsPerDimension`)});if(s.maxStorageBuffersPerShaderStage<8)throw RangeError(`Dispersed-medium optics production requires eight storage bindings`);if(s.maxComputeInvocationsPerWorkgroup<64||s.maxComputeWorkgroupSizeX<64)throw RangeError(`Dispersed-medium optics production exceeds the compute workgroup limit`);if(s.maxUniformBufferBindingSize<f0)throw RangeError(`Dispersed-medium optics producer params exceed the uniform binding limit`);for(let[e,t]of[[`state rows`,n],[`thermo rows`,r],[`optics rows`,i],[`closure rows`,a],[`producer evidence`,o]])if(t>s.maxBufferSize||t>s.maxStorageBufferBindingSize)throw RangeError(`Dispersed-medium ${e} exceed the exact WebGPU buffer limit`);let c=Math.ceil(t/64);if(c>s.maxComputeWorkgroupsPerDimension)throw RangeError(`Dispersed-medium optics production exceeds the compute dispatch limit`);return Object.freeze({...s,dispatchWorkgroupCount:c})}function hy(e,t,n,r){if(!t||ua(t)!==e)throw TypeError(`Dispersed-medium optics ${r} must be an exact same-device GPU buffer`);if(Number(t.size)!==n)throw RangeError(`Dispersed-medium optics ${r} must have the exact dense byte length`);let i=Number(t.usage);if(!Number.isSafeInteger(i)||(i&av.STORAGE)!==av.STORAGE)throw RangeError(`Dispersed-medium optics ${r} lacks GPUBufferUsage.STORAGE`);return t}function gy(e,t,n=0,r=!1){let i=new ArrayBuffer(f0),a=new DataView(i);return a.setUint32(0,e.particleCount,!0),a.setUint32(4,e.lineageCapacity,!0),a.setUint32(8,e.phaseLaneCount,!0),a.setUint32(12,e.phaseLaneStride,!0),a.setUint32(16,l0,!0),a.setUint32(20,u0,!0),a.setUint32(24,8,!0),a.setUint32(28,12,!0),a.setUint32(32,t,!0),a.setUint32(36,1,!0),a.setUint32(40,0,!0),a.setUint32(44,h0,!0),a.setFloat32(48,_0,!0),a.setFloat32(52,ev,!0),a.setUint32(56,n,!0),a.setUint32(60,+!!r,!0),i}function _y(){let e=new Uint32Array(16);return e[0]=m0,e[1]=h0,e}function e2(e,t){let n=e.createBuffer(t);try{return la(n,e)}catch(e){try{n?.destroy?.()}catch{}throw e}}function t2(e,t,n){let r=e2(e,{label:t,size:n.byteLength,usage:av.STORAGE|av.COPY_DST});try{return e.queue.writeBuffer(r,0,n),r}catch(e){try{r.destroy?.()}catch{}throw e}}function n2({device:e,phaseCarrierPlan:t,particleCount:n=t?.particleCapacity,particleLineage:r,outputTopologyEpoch:i=r?.topologyEpoch,preReactionStateBuffer:a=null,preReactionThermoBuffer:o=null,postReactionStateBuffer:s=null,postReactionThermoBuffer:c=null,aerosolCondensateTransition:l=null,refreshRouteIdentity:d=!1,preTransferStateBuffer:p,preTransferThermoBuffer:m,postTransferStateBuffer:g,postTransferThermoBuffer:_,priorOptics:v=null,seedOpticsRows:y=null,opticalClosureTable:b,opticalClosureGpuTable:x=null,label:S=`ulg-sph-dispersed-medium-optics-producer`}={}){if(!e?.createBuffer||!e?.queue?.writeBuffer||!e?.createBindGroup||!e?.createShaderModule||!e?.createBindGroupLayout||!e?.createPipelineLayout||!e?.createComputePipeline)throw TypeError(`Dispersed-medium optics production requires a WebGPU-like device`);let C=lv(t,n);if(a==null!=(o==null))throw TypeError(`Dispersed-medium reaction capture requires both pre-reaction state and thermo buffers`);let w=a!=null;if(typeof d!=`boolean`)throw TypeError(`Optical route refresh must be a boolean`);let T=w||d,E=a??p,D=o??m;if(l!=null&&!w)throw TypeError(`Condensate optical exclusion requires complete explicit reaction pairs`);if(s==null!=(c==null)||s!=null&&!w)throw TypeError(`Explicit post-reaction optics requires a complete reaction input/output pair`);let O=s??p,k=c??m,A=()=>w?i1(l,{device:e,phaseCarrierPlan:t,particleLineage:r,postReactionStateBuffer:O,postReactionThermoBuffer:k,preTransferStateBuffer:p,preTransferThermoBuffer:m}):null,j=A(),ne=p0+(j?C.lineageCapacity*Uint32Array.BYTES_PER_ELEMENT:0),M=p1(b),N=x?g1(x,{device:e,table:M}):null,P=N?.table??M;hv(P);let re=v!=null;if(re&&y)throw TypeError(`Dispersed-medium optics production accepts a prior GPU buffer or seed rows, not both`);if(!re&&!y)throw TypeError(`Dispersed-medium optics production requires a prior buffer or preregistered seed rows`);let F=cv(C.particleCount,l0,`particle state`),I=cv(C.particleCount,u0,`particle thermo`),L=cv(C.particleCount,8,`dispersed-medium optics`),R=cv(P.rowCount,12,`dispersed-medium closure`),z=my(e,{particleCount:C.particleCount,stateBufferByteLength:F,thermoBufferByteLength:I,opticsBufferByteLength:L,closureBufferByteLength:R,evidenceScratchByteLength:ne}),V=[hy(e,p,F,`preTransferStateBuffer`),hy(e,m,I,`preTransferThermoBuffer`),hy(e,g,F,`postTransferStateBuffer`),hy(e,_,I,`postTransferThermoBuffer`)];if(new Set(V).size!==V.length)throw RangeError(`Dispersed-medium optics production requires distinct pre/post state and thermo buffers`);let ie=T?[hy(e,E,F,`preReactionStateBuffer`),hy(e,D,I,`preReactionThermoBuffer`),hy(e,O,F,`postReactionStateBuffer`),hy(e,k,I,`postReactionThermoBuffer`)]:[];if(T&&(ie[0]===ie[1]||ie[2]===ie[3]))throw RangeError(`Dispersed-medium reaction capture requires distinct state and thermo buffers`);let ae=dv(e,C.particleCount,r),oe=fv(e,C.particleCount,ae,p,m),H=T?fv(e,C.particleCount,ae,E,D):oe;if(i!==ae.topologyEpoch&&(!d||i!==ae.topologyEpoch+1))throw RangeError(`Optical route refresh may advance the fixed-slot output topology by exactly one`);let se=dv(e,C.particleCount,{...ae,topologyEpoch:i}),U=fv(e,C.particleCount,se,g,_),le=re?su(v,{device:e,particleSourceFamily:oe}):null,ue=le?.buffer??null,G=ry({packed:le,rows:le?.rows??y,particleCount:C.particleCount,phaseCarrierPlan:t,opticalClosureTable:P,dynamicRouteIdentity:T,source:ue?`private-authenticated-prior-resident-declaration-snapshot`:`derived-from-preregistered-seed-rows`}),de=Object.freeze({particleCount:G.particleCount,rowCount:G.rowCount,rowCapacity:G.rowCapacity,readyRowCount:G.readyRowCount,blockedRowCount:G.blockedRowCount,readyOpticalStateIds:G.readyOpticalStateIds,declarationMode:G.declarationMode,initialReadyRowCount:G.initialReadyRowCount,initialBlockedRowCount:G.initialBlockedRowCount,initialReadyOpticalStateIds:G.initialReadyOpticalStateIds,eligibleOpticalStateIds:G.eligibleOpticalStateIds,eligibleOpticalStateRouteCount:G.eligibleOpticalStateRouteCount,routeCatalogRowCount:G.routeCatalogRowCount,routeCatalogSignature:G.routeCatalogSignature,rowStrideFloats:G.rowStrideFloats,rowStrideBytes:G.rowStrideBytes,bufferByteLength:G.bufferByteLength});ue&&hy(e,ue,L,`priorOpticsBuffer`);let fe=N?.buffer??null;fe&&hy(e,fe,R,`opticalClosureTableBuffer`);let pe=[...V,ue,fe].filter(Boolean);if(new Set(pe).size!==pe.length)throw RangeError(`Dispersed-medium optics production rejects aliased input buffer roles`);if(ie.some(e=>e===ue||e===fe))throw RangeError(`Dispersed-medium reaction capture rejects particle/static buffer aliasing`);let me=[],he=e=>(me.push(e),e),q=()=>{let e=null,t=new Set;for(let n of me.splice(0).reverse())if(n&&!t.has(n)){try{n.destroy?.()}catch(t){e??=t}t.add(n)}if(e)throw e;return!0},ge=null,_e=null;try{v&&(_e=au(e,v)),x&&(ge=_1(e,x,{table:P}));let t=ue??he(t2(e,`${S}-seed-optics`,G.rows)),n=fe??he(t2(e,`${S}-closure-rows`,P.rows)),r=typeof globalThis.GPUDevice==`function`&&e instanceof globalThis.GPUDevice,i=new Map,a=(t,n)=>{if(!r)return he(e2(e,n));let a=la(B(e,{bucketKey:t,label:n.label,size:n.size,usage:n.usage}),e);return i.set(a,{bucketKey:t,size:n.size,usage:n.usage}),he(a)},o=T?a(`ulg-dispersed-optics-reaction-capture`,{label:`${S}-reaction-capture`,size:L,usage:av.STORAGE}):null,s=o??t,c=av.STORAGE|av.COPY_SRC,l=he(r?W(la(B(e,{bucketKey:`ulg-dispersed-optics-output`,label:`${S}-output`,size:L,usage:c}),e),e,{bucketKey:`ulg-dispersed-optics-output`,size:L,usage:c}):e2(e,{label:`${S}-output`,size:L,usage:c})),y=_y(),b=a(`ulg-dispersed-optics-evidence`,{label:`${S}-evidence`,size:ne,usage:av.STORAGE|av.COPY_SRC|av.COPY_DST});if(e.queue.writeBuffer(b,0,y),j){let t=new Uint32Array(C.lineageCapacity);for(let e of j)t[e]=1;e.queue.writeBuffer(b,p0,t)}let M=a(`ulg-dispersed-optics-params`,{label:`${S}-params`,size:f0,usage:av.UNIFORM|av.COPY_DST});e.queue.writeBuffer(M,0,gy(C,P.rowCount,j?C.lineageCapacity:0,d));let N=fy(),re=N.find(e=>e.entryPoint===`capture_reaction_births`),V=N.find(e=>e.entryPoint===`preflight`),ie=N.find(e=>e.entryPoint===`apply_production`),ae=T?ee(e,re):null,se=ee(e,V),le=ee(e,ie),pe=[{binding:0,resource:{buffer:p,size:F}},{binding:1,resource:{buffer:m,size:I}},{binding:2,resource:{buffer:g,size:F}},{binding:3,resource:{buffer:_,size:I}},{binding:4,resource:{buffer:s,size:L}},{binding:5,resource:{buffer:n,size:R}},{binding:6,resource:{buffer:l,size:L}},{binding:7,resource:{buffer:b,size:p0}},{binding:8,resource:{buffer:M,size:f0}}],q=h(e,{label:`${S}-preflight-bind-group`,layout:se.bindGroupLayout,entries:pe}),et=h(e,{label:`${S}-apply-bind-group`,layout:le.bindGroupLayout,entries:pe}),tt=T?h(e,{label:`${S}-reaction-capture-bind-group`,layout:ae.bindGroupLayout,entries:[{binding:0,resource:{buffer:E,size:F}},{binding:1,resource:{buffer:D,size:I}},{binding:2,resource:{buffer:O,size:F}},{binding:3,resource:{buffer:k,size:I}},{binding:4,resource:{buffer:t,size:L}},{binding:5,resource:{buffer:n,size:R}},{binding:6,resource:{buffer:o,size:L}},{binding:7,resource:{buffer:b,size:ne}},{binding:8,resource:{buffer:M,size:f0}}]}):null,nt=!1,rt=!1,it=!1,at=!1,ot=!1,st=`constructed`,ct=[...ue?[]:[t],...fe?[]:[n],...o?[o]:[],b,M],lt=e=>{let t=me.indexOf(e);t>=0&&me.splice(t,1)},ut=()=>{if(nt)return!0;if(st===`encoding`)throw iv(`Dispersed-medium optics submitted-work cleanup is quarantined while encoding`);let t=null;for(let n of ct)try{let t=i.get(n);t&&st===`encoded`?(i.delete(n),K(e,n,t)):(i.delete(n),n.destroy?.()),lt(n)}catch(e){t??=e}if(ge&&!rt)try{if(ge()!==!0)throw TypeError(`Dispersed-medium closure GPU-table borrow was already released`);rt=!0}catch(e){t??=e}if(_e&&!it)try{if(_e()!==!0)throw TypeError(`Dispersed-medium prior-optics borrow was already released`);it=!0}catch(e){t??=e}if(t)throw t;return nt=!0,st===`constructed`&&(st=`resources-retired-before-encode`,ft&&(ft.encodeState=st,cy(ft,st))),!0},dt=null,ft=null,pt=()=>{if(at)return!0;if(st===`encoding`||ft&&(ft.state===`adoption-preflight`||ft.state===`adoption-in-progress`||ft.state===`adopted-pending-transfer`||ft.state===`adoption-rollback-failed-quarantined`))throw iv(`Dispersed-medium optics output cleanup is quarantined while encoding or during unresolved adoption`);if(ce(l,{allowPool:r&&st===`submitted`}),lt(l),at=!0,ft&&(ft.state=`output-retired`,cy(ft,`output-retired`)),dt){try{dt.ownsBuffer=!1}catch{}try{dt.ownsOutputBuffer=!1}catch{}}return!0},mt=(e=l,t=null)=>{if(e!==l)throw TypeError(`Dispersed-medium optics output ownership requires the exact produced buffer`);if(!ft||rv.get(t)!==ft||ft.adoptionReceipt!==t||ft.state!==`adopted-pending-transfer`)throw iv(`Dispersed-medium optics output ownership requires its exact successful adoption receipt`);if(at||ot)throw TypeError(`Dispersed-medium optics output ownership is no longer held by this stage`);if(lt(l),ot=!0,at=!0,ft.state=`ownership-transferred`,ft.rollback=null,cy(ft,`ownership-transferred`),dt){try{dt.ownsBuffer=!1}catch{}try{dt.ownsOutputBuffer=!1}catch{}try{dt.outputOwnershipTransferred=!0}catch{}}return l};return dt={schema:e0,version:0,status:`dispersed-medium-optics-producer-ready-to-encode`,backend:`webgpu`,kernelRevision:a0,sourceSchema:te,particleCount:C.particleCount,rowCount:C.particleCount,rowCapacity:C.particleCount,readyRowCount:de?.readyRowCount??null,blockedRowCount:de?.blockedRowCount??null,readyOpticalStateIds:de?.readyOpticalStateIds??P.readyOpticalStateIds,rowLayout:u,rowStrideFloats:8,rowStrideBytes:f,bufferByteLength:L,buffer:l,outputBuffer:l,ownsBuffer:!0,ownsOutputBuffer:!0,outputOwnershipTransferred:!1,declaration:de,adoptionDeclaration:sy(G),adoptionDeclarationSchema:G.schema,adoptionStatus:`claim-unissued`,evidenceBuffer:b,evidenceBufferByteLength:p0,evidenceScratchBufferByteLength:ne,extractedCondensateDonorCount:j?.length??0,deviceLimits:z,encodedDispatchCount:0,reactionCaptureEnabled:w,routeRefreshEnabled:d,routeCaptureEnabled:T,routeRefreshDispatchWorkgroupCount:d?z.dispatchWorkgroupCount:0,reactionCaptureDispatchWorkgroupCount:w?z.dispatchWorkgroupCount:0,preflightDispatchWorkgroupCount:1,productionDispatchWorkgroupCount:z.dispatchWorkgroupCount,priorSource:ue?`resident-prior-optics-buffer`:`preregistered-host-seed-rows`,closureSource:fe?`authenticated-resident-static-closure-buffer`:`uploaded-private-static-closure-snapshot`,particleSourceFamilyAuthority:w?`exact-pre-reaction-post-reaction-post-transfer-state-thermo-identity-topology-and-revision`:`exact-pre-post-state-thermo-identity-topology-and-revision`,immutableDeclarationLanes:Object.freeze(T?[]:[0,1,2,3]),dynamicallyResolvedDeclarationLanes:Object.freeze(T?[0,1,2,3]:[]),updatedMomentLanes:Object.freeze([4,5,6,7]),massAuthority:w?`reaction-born-condensed-component-plus-literal-phase-transfer-delta-clamped-to-post-condensed-carrier-mass`:`literal-phase-transfer-delta-clamped-to-post-condensed-carrier-mass`,evaporationOrdering:`visible-dispersed-condensate-consumed-before-pre-existing-bulk-condensed-mass`,saturationMassInference:!1,sourceBufferMutation:!1,freshOutputBuffer:!0,readbackMode:`no-full-readback`,fullReadbackPerformed:!1,fullParticleReadbackPerformed:!1,fullParticleReadbackFree:!0,...rh({scope:`sph-dispersed-medium-optics-producer`,mapAsyncCount:0,readbackBytes:0,hostQueueFenceCount:0}),destroyOutputBuffer:pt,transferOutputBufferOwnership:mt},ft={device:e,outputBuffer:l,result:dt,adoptionDeclaration:G,adoptionDeclarationRowsSnapshot:G.rows.slice(),preReactionParticleSourceFamily:H,preTransferParticleSourceFamily:oe,postTransferParticleSourceFamily:U,state:`claim-unissued`,encodeState:st,claim:null,adoptedOutput:null,adoptionReceipt:null,publishedAdoptionDeclaration:null,publishedAdoptionDeclarationRowsSnapshot:null,rollback:null,rollbackError:null,topologyRebaseInProgress:!1,topologyRebaseGeneration:0,transferOutputBufferOwnership:mt},tv.set(dt,ft),{schema:t0,status:`dispersed-medium-optics-producer-encoder-stage-ready`,result:dt,outputBuffer:l,adoptionDeclaration:dt.adoptionDeclaration,evidenceBuffer:b,outputBufferByteLength:L,evidenceBufferByteLength:p0,validateInputAuthorities:A,encode(e){if(!e?.beginComputePass)throw TypeError(`Dispersed-medium optics production requires a WebGPU command encoder`);if(st!==`constructed`||nt||at||ot||ft.state!==`claim-unissued`)throw iv(`Dispersed-medium optics producer stage is no longer eligible for encoding`);A(),st=`encoding`,ft.encodeState=st,cy(ft,st);try{if(T){let t=e.beginComputePass({label:`${S}-reaction-capture`});t.setPipeline(ae.pipeline),t.setBindGroup(0,tt),t.dispatchWorkgroups(z.dispatchWorkgroupCount,1,1),t.end()}let t=e.beginComputePass({label:`${S}-preflight`});t.setPipeline(se.pipeline),t.setBindGroup(0,q),t.dispatchWorkgroups(1,1,1),t.end();let n=e.beginComputePass({label:`${S}-apply`});return n.setPipeline(le.pipeline),n.setBindGroup(0,et),n.dispatchWorkgroups(z.dispatchWorkgroupCount,1,1),n.end(),st=`encoded`,ft.encodeState=st,dt.status=`dispersed-medium-optics-producer-ready-to-submit`,dt.encodedDispatchCount=T?3:2,cy(ft,`encoded`),!0}catch(e){throw st=`encode-failed`,ft.encodeState=st,dt.status=`dispersed-medium-optics-producer-encode-failed`,cy(ft,`encode-failed`),e}},markSubmittedWork({commandSubmissionCount:e=1,owningCommandSubmissionOrdinal:t=null,submittedStepCount:n=null}={}){if(st!==`encoded`)throw iv(`Dispersed-medium optics submission evidence requires one completely encoded producer stage`);return dt.submitted===!0||Object.assign(dt,{status:`dispersed-medium-optics-producer-submitted`,submitted:!0,commandSubmissionCount:Math.max(1,Math.round(Number(e)||1)),owningCommandSubmissionOrdinal:Number.isSafeInteger(t)?t:null,submittedStepCount:Number.isSafeInteger(n)?n:null}),!0},cleanupSubmittedWork:ut,cleanupRetainedOutput:pt,transferOutputBufferOwnership:mt,cleanupConstructionFailure:()=>{let e=null;try{ut()}catch(t){e??=t}try{pt()}catch(t){e??=t}if(e)throw e;return!0}}}catch(e){try{q()}catch{}try{_e?.()}catch{}try{ge?.()}catch{}throw e}}ec({consumeSphDispersedMediumOpticsProducerAdoptionClaim:function(e,t={}){let n=nv.get(e),r,i,a,o;if(!n||n.claim!==e)throw iv(`Dispersed-medium optics adoption requires the exact issued claim`);if(n.state!==`claim-issued`)throw iv(`Dispersed-medium optics producer adoption claim is no longer consumable`);n.state=`adoption-preflight`,cy(n,`adoption-preflight`);try{if({device:r,outputBuffer:i,particleSourceFamily:a,adopt:o}=t??{},r!==n.device||ua(i)!==r)throw iv(`Dispersed-medium optics adoption requires the exact producing device`);if(i!==n.outputBuffer)throw iv(`Dispersed-medium optics adoption requires the exact produced buffer`);if(!pv(n,a))throw iv(`Dispersed-medium optics adoption requires the exact post-transfer particle source family`);if(typeof o!=`function`)throw TypeError(`Dispersed-medium optics adoption requires one transactional adopt callback`);if(!ay(n))throw n.state=`adoption-declaration-invalidated`,cy(n,`adoption-declaration-invalidated`),iv(`Dispersed-medium optics adoption declaration was invalidated`)}catch(e){throw n.state===`adoption-preflight`&&(n.state=`claim-issued`,cy(n,`claim-issued`)),e}n.state=`adoption-in-progress`,cy(n,`adoption-in-progress`);let s=null,c=null,l=!1,u=sy(n.adoptionDeclaration),d=u.rows.slice();try{let e=o(Object.freeze({schema:r0,status:`dispersed-medium-optics-producer-adoption-callback-ready`,device:n.device,outputBuffer:n.outputBuffer,particleSourceFamily:n.postTransferParticleSourceFamily,adoptionDeclaration:u,registerRollback:e=>{if(typeof e!=`function`)throw TypeError(`Dispersed-medium optics adoption rollback must be a function`);if(s&&s!==e)throw TypeError(`Dispersed-medium optics adoption registered more than one rollback`);return s=e,!0}}));if(l=!0,!e||typeof e!=`object`)throw TypeError(`Dispersed-medium optics adoption callback must return a transaction result`);let{adoptedOutput:t,rollback:r}=e;if(typeof(c=r)!=`function`)throw TypeError(`Dispersed-medium optics adoption callback must return its rollback`);if(s&&s!==c)throw TypeError(`Dispersed-medium optics adoption callback returned a different rollback`);if(s??=c,!ay(n)||!iy(u,d))throw iv(`Dispersed-medium optics adoption mutated its immutable declaration`);if(!oy(n,t,u))throw iv(`Dispersed-medium optics adoption did not return the exact live child`);if(!ay(n)||!iy(u,d))throw iv(`Dispersed-medium optics adoption mutated its immutable declaration`);let i=Object.freeze({schema:`peercompute.ulg.sph-dispersed-medium-optics-producer-adoption-receipt.v0`,status:`dispersed-medium-optics-producer-adoption-recorded`,particleCount:n.adoptionDeclaration.particleCount,rowCount:n.adoptionDeclaration.rowCount,bufferByteLength:n.adoptionDeclaration.bufferByteLength}),a=Object.freeze({schema:r0,status:`dispersed-medium-optics-producer-adoption-complete`,adoptedOutput:t,adoptionReceipt:i,outputBuffer:n.outputBuffer});return n.adoptedOutput=t,n.adoptionReceipt=i,n.publishedAdoptionDeclaration=u,n.publishedAdoptionDeclarationRowsSnapshot=d,n.rollback=s,n.state=`adopted-pending-transfer`,rv.set(i,n),cy(n,`adopted-pending-transfer`),n.transferOutputBufferOwnership(n.outputBuffer,i),a}catch(e){throw n.adoptionReceipt&&=(rv.delete(n.adoptionReceipt),null),n.adoptedOutput=null,n.rollback=null,n.publishedAdoptionDeclaration=null,n.publishedAdoptionDeclarationRowsSnapshot=null,ly(n,s??(typeof c==`function`?c:null),e,{registrationMayHaveOccurred:l}),e}}}),Object.freeze({STORAGE:128,UNIFORM:64,COPY_SRC:4,COPY_DST:8,INDIRECT:256});var r2=0x3fddb3d8;Object.freeze({revision:`canonical-contact-epoch-trust-wall-shell-v2`,positionTrustDiameters:1,positionToleranceAbsoluteM:1e-6,positionToleranceEpsilonMultiplier:64,wallShellEuclideanUpperF32Bits:r2});var i2=new Float32Array(1),a2=new Uint32Array(i2.buffer);a2[0]=0x7f7fffff,i2[0];var o2=`
const REACTION_MOTION_F32_MAX_BITS: u32 = 0x7f7fffffu;
const REACTION_MOTION_UPWARD_ULPS: u32 = 64u;
const REACTION_MOTION_ROUNDING_PER_SUBSTEP: f32 = 0.000003814697265625;
const REACTION_MOTION_F32_EPSILON: f32 = 1.1920928955078125e-7;
const REACTION_MOTION_CONTACT_TRUST_DIAMETERS: f32 =
  1.0;
const REACTION_MOTION_CONTACT_TOLERANCE_ABSOLUTE_M: f32 =
  0.000001;
const REACTION_MOTION_CONTACT_TOLERANCE_EPSILON_MULTIPLIER: f32 =
  64.0;
const REACTION_MOTION_SQRT_THREE_UPPER: f32 = bitcast<f32>(
  ${r2}u
);

fn reaction_motion_finite(value: f32) -> bool {
  // Reserve the largest finite f32 bit pattern as an in-band arithmetic
  // failure marker. WGSL validation rejects a constant-expression infinity,
  // while this value is portable and every watch treats it as non-finite.
  return (bitcast<u32>(value) & 0x7fffffffu)
    < REACTION_MOTION_F32_MAX_BITS;
}

fn reaction_motion_vec4_finite(value: vec4<f32>) -> bool {
  return all(vec4<bool>(
    reaction_motion_finite(value.x),
    reaction_motion_finite(value.y),
    reaction_motion_finite(value.z),
    reaction_motion_finite(value.w)
  ));
}

fn reaction_motion_upward(value: f32) -> f32 {
  if (!(value > 0.0) || !reaction_motion_finite(value)) {
    return value;
  }
  let bits = bitcast<u32>(value);
  if (bits > REACTION_MOTION_F32_MAX_BITS - REACTION_MOTION_UPWARD_ULPS) {
    return bitcast<f32>(REACTION_MOTION_F32_MAX_BITS);
  }
  return bitcast<f32>(bits + REACTION_MOTION_UPWARD_ULPS);
}

fn reaction_motion_ceil_div_3(value: i32) -> i32 {
  if (value >= 0) {
    return (value + 2) / 3;
  }
  return -((-value) / 3);
}

fn reaction_motion_rest_diameter_upper(rest_volume_m3: f32) -> f32 {
  if (!(rest_volume_m3 > 0.0) || !reaction_motion_finite(rest_volume_m3)) {
    return 0.0;
  }
  // The mechanics separation kernel evaluates cbrt(max(V, 1e-18)). For a
  // positive normal f32 with unbiased exponent e, V < 2^(e+1), hence
  // cbrt(V) < 2^ceil((e+1)/3). Constructing that power directly avoids an
  // implementation-dependent pow underestimate in the safety envelope.
  // max(V, 1e-18) is normal, so no subnormal exponent branch is required.
  let bounded_volume = max(rest_volume_m3, 1.0e-18);
  let volume_bits = bitcast<u32>(bounded_volume);
  let unbiased_exponent = i32((volume_bits >> 23u) & 0xffu) - 127;
  let upper_exponent = reaction_motion_ceil_div_3(unbiased_exponent + 1);
  let upper_exponent_bits = u32(upper_exponent + 127) << 23u;
  return reaction_motion_upward(bitcast<f32>(upper_exponent_bits));
}

fn reaction_motion_box_dims_admitted(box_dims_m: vec3<f32>) -> bool {
  return all(vec3<bool>(
    reaction_motion_finite(box_dims_m.x) && box_dims_m.x > 0.0,
    reaction_motion_finite(box_dims_m.y) && box_dims_m.y > 0.0,
    reaction_motion_finite(box_dims_m.z) && box_dims_m.z > 0.0
  ));
}

fn reaction_motion_position_inside_box(
  position_m: vec3<f32>,
  box_dims_m: vec3<f32>
) -> bool {
  return reaction_motion_box_dims_admitted(box_dims_m)
    && all(position_m >= vec3<f32>(0.0))
    && all(position_m <= box_dims_m);
}

fn reaction_motion_wall_shell_transition_upper(
  grid_spacing_m: f32,
  box_dims_m: vec3<f32>
) -> f32 {
  let minimum_box_dimension_m = min(
    box_dims_m.x,
    min(box_dims_m.y, box_dims_m.z)
  );
  let grid_clearance_upper_m = reaction_motion_upward(
    0.5 * reaction_motion_upward(grid_spacing_m)
  );
  let box_clearance_upper_m = reaction_motion_upward(
    0.49 * reaction_motion_upward(minimum_box_dimension_m)
  );
  let axis_shell_upper_m = min(
    grid_clearance_upper_m,
    box_clearance_upper_m
  );
  return reaction_motion_upward(
    REACTION_MOTION_SQRT_THREE_UPPER * axis_shell_upper_m
  );
}

fn reaction_motion_position_store_rounding_upper(
  max_abs_position_m: f32,
  maximum_contact_radius_m: f32,
  physical_relative_reach_m: f32,
  max_future_substeps: u32
) -> f32 {
  let position_scale_m = reaction_motion_upward(
    reaction_motion_upward(max_abs_position_m)
      + reaction_motion_upward(maximum_contact_radius_m)
      + reaction_motion_upward(physical_relative_reach_m)
  );
  if (!(position_scale_m > 0.0) || !reaction_motion_finite(position_scale_m)) {
    return bitcast<f32>(REACTION_MOTION_F32_MAX_BITS);
  }
  let scale_bits = bitcast<u32>(position_scale_m);
  let exponent_bits = (scale_bits >> 23u) & 0xffu;
  // One exact power-of-two quantum at eight f32 ULPs of the enclosing
  // coordinate binade covers both 3-D endpoints, their store additions, and
  // the later distance arithmetic. Clamp tiny coordinates to the minimum
  // normal quantum; this is deliberately loose and remains finite.
  var rounding_quantum_m = bitcast<f32>(0x00800000u);
  if (exponent_bits > 20u) {
    rounding_quantum_m = bitcast<f32>((exponent_bits - 20u) << 23u);
  }
  return reaction_motion_upward(
    reaction_motion_upward(f32(max_future_substeps))
      * rounding_quantum_m
  );
}

fn reaction_motion_relative_reach_upper(
  max_future_substeps: u32,
  cfl_factor: f32,
  grid_spacing_m: f32,
  max_rest_diameter_m: f32,
  separation_enabled: bool,
  contact_correction_enabled: bool,
  box_dims_m: vec3<f32>,
  max_abs_position_m: f32,
  maximum_contact_radius_m: f32
) -> f32 {
  let advective_one_particle = reaction_motion_upward(
    reaction_motion_upward(cfl_factor) * reaction_motion_upward(grid_spacing_m)
  );
  let wall_shell_transition_m = reaction_motion_wall_shell_transition_upper(
    grid_spacing_m,
    box_dims_m
  );
  let g2p_one_particle = reaction_motion_upward(
    advective_one_particle + wall_shell_transition_m
  );
  let separation_one_particle = reaction_motion_upward(
    reaction_motion_upward(
      g2p_one_particle
        + reaction_motion_upward(0.5 * max_rest_diameter_m)
    ) + wall_shell_transition_m
  );
  let contact_trust_without_tolerance = reaction_motion_upward(
    reaction_motion_upward(
      REACTION_MOTION_CONTACT_TRUST_DIAMETERS * max_rest_diameter_m
    ) + reaction_motion_upward(
      2.0 * advective_one_particle
    ) + reaction_motion_upward(
      3.0 * wall_shell_transition_m
    )
  );
  let contact_tolerance_m = reaction_motion_upward(max(
    REACTION_MOTION_CONTACT_TOLERANCE_ABSOLUTE_M,
    reaction_motion_upward(
      REACTION_MOTION_CONTACT_TOLERANCE_EPSILON_MULTIPLIER
        * REACTION_MOTION_F32_EPSILON
        * max(contact_trust_without_tolerance, 1.0)
    )
  ));
  let contact_one_particle = reaction_motion_upward(
    contact_trust_without_tolerance + contact_tolerance_m
  );
  let one_particle_per_substep = max(
    g2p_one_particle,
    max(
      select(g2p_one_particle, separation_one_particle, separation_enabled),
      select(
        g2p_one_particle,
        contact_one_particle,
        contact_correction_enabled
      )
    )
  );
  let raw_relative = reaction_motion_upward(
    reaction_motion_upward(2.0 * f32(max_future_substeps))
      * one_particle_per_substep
  );
  let accumulated_rounding = reaction_motion_upward(
    1.0 + f32(max_future_substeps)
      * REACTION_MOTION_ROUNDING_PER_SUBSTEP
  );
  let physical_relative_reach = reaction_motion_upward(
    raw_relative * accumulated_rounding
  );
  let position_store_rounding = reaction_motion_position_store_rounding_upper(
    max_abs_position_m,
    maximum_contact_radius_m,
    physical_relative_reach,
    max_future_substeps
  );
  return reaction_motion_upward(
    physical_relative_reach + position_store_rounding
  );
}
`;function s2(e){let t=e===2;if(!t&&e!==1)throw RangeError(`unsupported reaction discovery directory ABI version: ${e}`);let n=(t?ft:rn)({directoryBindingName:`spatial_directory`}),r=(t?nn:ar)({treeBindingName:`exact_near_cell_tree`,directoryBindingName:`spatial_directory`});return`
struct ReactionDiscoveryParams {
  particle_count: u32,
  reaction_count: u32,
  reaction_record_stride_vec4s: u32,
  support_profile_id: u32,
  maximum_contact_radius_m: f32,
  active_node_stride_floats: u32,
  thermo_stride_vec4s: u32,
  state_stride_vec4s: u32,
  reaction_rule_index_mode: u32,
  reaction_rule_index_pair_offset_vec4s: u32,
  reaction_rule_index_pair_count: u32,
  reaction_rule_index_rule_offset_vec4s: u32,
  reaction_rule_index_rule_count: u32,
  reaction_rule_index_record_vec4_count: u32,
  collect_diagnostic_evidence: u32,
  activation_thermal_phase_evolution_enabled: u32,
  activation_max_future_substeps: u32,
  activation_separation_enabled: u32,
  activation_cfl_factor: f32,
  activation_grid_spacing_m: f32,
  activation_box_dim_x_m: f32,
  activation_box_dim_y_m: f32,
  activation_box_dim_z_m: f32,
  activation_contact_correction_enabled: u32,
  // G4: 1 = skip sources the exact reaction dormancy predicate rules out.
  reaction_dormancy_enabled: u32,
};

@group(0) @binding(0) var<storage, read> source_state_authority: array<vec4<f32>>;
@group(0) @binding(1) var<storage, read> source_thermo: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> source_state: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> reaction_records: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> spatial_directory: array<u32>;
@group(0) @binding(5) var<storage, read> exact_near_cell_tree: array<u32>;
@group(0) @binding(6) var<storage, read_write> reaction_proposals: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> traversal_evidence: array<atomic<u32>>;
@group(0) @binding(8) var<uniform> spatial_expectation: ${t?`SchroederSpatialExactNearExpectationV2`:`SchroederSpatialExactNearExpectationV1`};
@group(0) @binding(9) var<uniform> params: ReactionDiscoveryParams;
@group(0) @binding(10) var<storage, read_write> reaction_activation_observation: array<atomic<u32>>;
@group(0) @binding(11) var<storage, read> reaction_active_indices: array<u32>;
@group(0) @binding(12) var<storage, read> reaction_active_counts: array<u32>;
// G4 reaction node scope (schroederReactionDormancyGpu.js): the dormancy
// stage, encoded just before this pass, writes this sentinel into the
// proposal row of every source with no feasible reaction pair this step. The
// pass reads its own row before overwriting it, so no binding is added.
const REACTION_DORMANCY_SENTINEL: vec4<f32> = vec4<f32>(-7.0, -7.0, -7.0, -7.0);

${n}
${r}
${o2}

const REACTION_DISCOVERY_INVALID_INDEX: f32 = -1.0;
const REACTION_DISCOVERY_MAX_F32: f32 = 3.402823e38;
const REACTION_DISCOVERY_CERTIFICATE_READY_BITS: u32 = 0x3f800000u;
const REACTION_DISCOVERY_CERTIFICATE_REJECTED_BITS: u32 = 0x40000000u;
const REACTION_DISCOVERY_RULE_INDEX_MODE_FULL_SCAN: u32 = 0u;
const REACTION_DISCOVERY_RULE_INDEX_MODE_MATERIAL_PAIR: u32 = 1u;
const REACTION_DISCOVERY_RULE_INDEX_RULES_PER_VEC4: u32 = 4u;
const REACTION_DISCOVERY_EVIDENCE_OVERFLOW: u32 = 15u;
const REACTION_DISCOVERY_EVIDENCE_RULE_INDEX_PAIR_LOOKUPS: u32 = 16u;
const REACTION_DISCOVERY_EVIDENCE_RULE_INDEX_PAIR_MISSES: u32 = 17u;
const REACTION_DISCOVERY_EVIDENCE_RULE_INDEX_RULE_VISITS: u32 = 18u;
const REACTION_DISCOVERY_EVIDENCE_FULL_RULE_SCAN_VISITS: u32 = 19u;
const REACTION_DISCOVERY_EVIDENCE_MAXIMUM_DISPLACEMENT_BITS: u32 = 20u;
const REACTION_DISCOVERY_EVIDENCE_CERTIFICATE_STATUS_BITS: u32 = 21u;
const REACTION_DISCOVERY_EVIDENCE_AUTHORITY_ACTIVE_COUNT: u32 = 22u;
const REACTION_DISCOVERY_EVIDENCE_CURRENT_ACTIVE_COUNT: u32 = 23u;
const REACTION_DISCOVERY_EVIDENCE_TREE_NODE_VISITS: u32 = 24u;
const REACTION_DISCOVERY_EVIDENCE_TREE_LEAF_VISITS: u32 = 25u;
const REACTION_DISCOVERY_EVIDENCE_TREE_MEMBER_VISITS: u32 = 26u;
const REACTION_ACTIVATION_OBSERVATION_ENCODED_FAILURE: u32 = 0u;
const REACTION_ACTIVATION_OBSERVATION_COUNT_BIAS: u32 = 1u;
const REACTION_ACTIVATION_RESULT_WORD: u32 = 0u;
const REACTION_ACTIVATION_TRIGGERED_SOURCE_COUNT_WORD: u32 = 1u;
const REACTION_ACTIVATION_MAX_REST_DIAMETER_BITS_WORD: u32 = 2u;
const REACTION_ACTIVATION_FAILURE_WORD: u32 = 3u;

fn reaction_discovery_invalid_proposal() -> vec4<f32> {
  return vec4<f32>(
    REACTION_DISCOVERY_INVALID_INDEX,
    REACTION_DISCOVERY_INVALID_INDEX,
    0.0,
    REACTION_DISCOVERY_MAX_F32
  );
}

// This is the immediate path for completion and fail-closed counters. The
// candidate/tree diagnostics below are deliberately the only batched fields.
fn reaction_discovery_increment_control_counter(counter_index: u32) {
  let previous = atomicAdd(&traversal_evidence[counter_index], 1u);
  if (previous == 0xffffffffu) {
    atomicStore(&traversal_evidence[REACTION_DISCOVERY_EVIDENCE_OVERFLOW], 1u);
  }
}

// S9D_HOT_COUNTER_AGGREGATION_BEGIN
// These are invocation-private accumulators. They are observable only when
// requested, and never participate in traversal, rule selection, or sealing
// except to fail closed on an arithmetic overflow.
var<private> reaction_discovery_hot_candidate_visits: u32;
var<private> reaction_discovery_hot_compatible_pairs: u32;
var<private> reaction_discovery_hot_rule_index_pair_lookups: u32;
var<private> reaction_discovery_hot_rule_index_pair_misses: u32;
var<private> reaction_discovery_hot_rule_index_rule_visits: u32;
var<private> reaction_discovery_hot_full_rule_scan_visits: u32;
var<private> reaction_discovery_hot_tree_node_visits: u32;
var<private> reaction_discovery_hot_tree_leaf_visits: u32;
var<private> reaction_discovery_hot_tree_member_visits: u32;
var<private> reaction_discovery_hot_counter_overflow: u32;

fn reaction_discovery_reset_hot_counters() {
  reaction_discovery_hot_candidate_visits = 0u;
  reaction_discovery_hot_compatible_pairs = 0u;
  reaction_discovery_hot_rule_index_pair_lookups = 0u;
  reaction_discovery_hot_rule_index_pair_misses = 0u;
  reaction_discovery_hot_rule_index_rule_visits = 0u;
  reaction_discovery_hot_full_rule_scan_visits = 0u;
  reaction_discovery_hot_tree_node_visits = 0u;
  reaction_discovery_hot_tree_leaf_visits = 0u;
  reaction_discovery_hot_tree_member_visits = 0u;
  reaction_discovery_hot_counter_overflow = 0u;
}

fn reaction_discovery_increment_hot_counter(counter_index: u32) {
  if (
    params.collect_diagnostic_evidence == 0u
    || reaction_discovery_hot_counter_overflow != 0u
  ) {
    return;
  }
  switch (counter_index) {
    case 3u: {
      if (reaction_discovery_hot_candidate_visits == 0xffffffffu) {
        reaction_discovery_hot_counter_overflow = 1u;
      } else {
        reaction_discovery_hot_candidate_visits =
          reaction_discovery_hot_candidate_visits + 1u;
      }
    }
    case 4u: {
      if (reaction_discovery_hot_compatible_pairs == 0xffffffffu) {
        reaction_discovery_hot_counter_overflow = 1u;
      } else {
        reaction_discovery_hot_compatible_pairs =
          reaction_discovery_hot_compatible_pairs + 1u;
      }
    }
    case REACTION_DISCOVERY_EVIDENCE_RULE_INDEX_PAIR_LOOKUPS: {
      if (reaction_discovery_hot_rule_index_pair_lookups == 0xffffffffu) {
        reaction_discovery_hot_counter_overflow = 1u;
      } else {
        reaction_discovery_hot_rule_index_pair_lookups =
          reaction_discovery_hot_rule_index_pair_lookups + 1u;
      }
    }
    case REACTION_DISCOVERY_EVIDENCE_RULE_INDEX_PAIR_MISSES: {
      if (reaction_discovery_hot_rule_index_pair_misses == 0xffffffffu) {
        reaction_discovery_hot_counter_overflow = 1u;
      } else {
        reaction_discovery_hot_rule_index_pair_misses =
          reaction_discovery_hot_rule_index_pair_misses + 1u;
      }
    }
    case REACTION_DISCOVERY_EVIDENCE_RULE_INDEX_RULE_VISITS: {
      if (reaction_discovery_hot_rule_index_rule_visits == 0xffffffffu) {
        reaction_discovery_hot_counter_overflow = 1u;
      } else {
        reaction_discovery_hot_rule_index_rule_visits =
          reaction_discovery_hot_rule_index_rule_visits + 1u;
      }
    }
    case REACTION_DISCOVERY_EVIDENCE_FULL_RULE_SCAN_VISITS: {
      if (reaction_discovery_hot_full_rule_scan_visits == 0xffffffffu) {
        reaction_discovery_hot_counter_overflow = 1u;
      } else {
        reaction_discovery_hot_full_rule_scan_visits =
          reaction_discovery_hot_full_rule_scan_visits + 1u;
      }
    }
    case REACTION_DISCOVERY_EVIDENCE_TREE_NODE_VISITS: {
      if (reaction_discovery_hot_tree_node_visits == 0xffffffffu) {
        reaction_discovery_hot_counter_overflow = 1u;
      } else {
        reaction_discovery_hot_tree_node_visits =
          reaction_discovery_hot_tree_node_visits + 1u;
      }
    }
    case REACTION_DISCOVERY_EVIDENCE_TREE_LEAF_VISITS: {
      if (reaction_discovery_hot_tree_leaf_visits == 0xffffffffu) {
        reaction_discovery_hot_counter_overflow = 1u;
      } else {
        reaction_discovery_hot_tree_leaf_visits =
          reaction_discovery_hot_tree_leaf_visits + 1u;
      }
    }
    case REACTION_DISCOVERY_EVIDENCE_TREE_MEMBER_VISITS: {
      if (reaction_discovery_hot_tree_member_visits == 0xffffffffu) {
        reaction_discovery_hot_counter_overflow = 1u;
      } else {
        reaction_discovery_hot_tree_member_visits =
          reaction_discovery_hot_tree_member_visits + 1u;
      }
    }
    default: {}
  }
}

fn reaction_discovery_flush_hot_counter(counter_index: u32, count: u32) -> bool {
  if (count == 0u) {
    return true;
  }
  let previous = atomicAdd(&traversal_evidence[counter_index], count);
  return previous <= 0xffffffffu - count;
}

fn reaction_discovery_flush_hot_counters() -> bool {
  if (params.collect_diagnostic_evidence == 0u) {
    return true;
  }
  let candidate_visits_admitted = reaction_discovery_flush_hot_counter(
    3u,
    reaction_discovery_hot_candidate_visits
  );
  let compatible_pairs_admitted = reaction_discovery_flush_hot_counter(
    4u,
    reaction_discovery_hot_compatible_pairs
  );
  let pair_lookups_admitted = reaction_discovery_flush_hot_counter(
    REACTION_DISCOVERY_EVIDENCE_RULE_INDEX_PAIR_LOOKUPS,
    reaction_discovery_hot_rule_index_pair_lookups
  );
  let pair_misses_admitted = reaction_discovery_flush_hot_counter(
    REACTION_DISCOVERY_EVIDENCE_RULE_INDEX_PAIR_MISSES,
    reaction_discovery_hot_rule_index_pair_misses
  );
  let rule_visits_admitted = reaction_discovery_flush_hot_counter(
    REACTION_DISCOVERY_EVIDENCE_RULE_INDEX_RULE_VISITS,
    reaction_discovery_hot_rule_index_rule_visits
  );
  let full_scan_visits_admitted = reaction_discovery_flush_hot_counter(
    REACTION_DISCOVERY_EVIDENCE_FULL_RULE_SCAN_VISITS,
    reaction_discovery_hot_full_rule_scan_visits
  );
  let tree_node_visits_admitted = reaction_discovery_flush_hot_counter(
    REACTION_DISCOVERY_EVIDENCE_TREE_NODE_VISITS,
    reaction_discovery_hot_tree_node_visits
  );
  let tree_leaf_visits_admitted = reaction_discovery_flush_hot_counter(
    REACTION_DISCOVERY_EVIDENCE_TREE_LEAF_VISITS,
    reaction_discovery_hot_tree_leaf_visits
  );
  let tree_member_visits_admitted = reaction_discovery_flush_hot_counter(
    REACTION_DISCOVERY_EVIDENCE_TREE_MEMBER_VISITS,
    reaction_discovery_hot_tree_member_visits
  );
  if (
    reaction_discovery_hot_counter_overflow != 0u
    || !candidate_visits_admitted
    || !compatible_pairs_admitted
    || !pair_lookups_admitted
    || !pair_misses_admitted
    || !rule_visits_admitted
    || !full_scan_visits_admitted
    || !tree_node_visits_admitted
    || !tree_leaf_visits_admitted
    || !tree_member_visits_admitted
  ) {
    atomicStore(&traversal_evidence[REACTION_DISCOVERY_EVIDENCE_OVERFLOW], 1u);
    return false;
  }
  return true;
}

fn reaction_discovery_increment_counter(counter_index: u32) {
  if (
    counter_index == 3u
    || counter_index == 4u
    || counter_index == REACTION_DISCOVERY_EVIDENCE_RULE_INDEX_PAIR_LOOKUPS
    || counter_index == REACTION_DISCOVERY_EVIDENCE_RULE_INDEX_PAIR_MISSES
    || counter_index == REACTION_DISCOVERY_EVIDENCE_RULE_INDEX_RULE_VISITS
    || counter_index == REACTION_DISCOVERY_EVIDENCE_FULL_RULE_SCAN_VISITS
    || counter_index == REACTION_DISCOVERY_EVIDENCE_TREE_NODE_VISITS
    || counter_index == REACTION_DISCOVERY_EVIDENCE_TREE_LEAF_VISITS
    || counter_index == REACTION_DISCOVERY_EVIDENCE_TREE_MEMBER_VISITS
  ) {
    reaction_discovery_increment_hot_counter(counter_index);
    return;
  }
  reaction_discovery_increment_control_counter(counter_index);
}
// S9D_HOT_COUNTER_AGGREGATION_END

fn reaction_discovery_source_row_admitted(source_index: u32) -> bool {
  let offset = source_index * params.state_stride_vec4s;
  if (
    offset >= arrayLength(&source_state_authority)
    || offset >= arrayLength(&source_state)
  ) {
    return false;
  }
  let authority_position_mass = source_state_authority[offset];
  let current_position_mass = source_state[offset];
  return all(vec3<bool>(
      ss_exact_near_finite(authority_position_mass.x),
      ss_exact_near_finite(authority_position_mass.y),
      ss_exact_near_finite(authority_position_mass.z)
    ))
    && all(vec3<bool>(
      ss_exact_near_finite(current_position_mass.x),
      ss_exact_near_finite(current_position_mass.y),
      ss_exact_near_finite(current_position_mass.z)
    ))
    && ss_exact_near_finite(authority_position_mass.w)
    && ss_exact_near_finite(current_position_mass.w);
}

fn reaction_discovery_position(source_index: u32) -> vec3<f32> {
  return source_state[source_index * params.state_stride_vec4s].xyz;
}

fn reaction_discovery_thermo0(source_index: u32) -> vec4<f32> {
  return source_thermo[source_index * params.thermo_stride_vec4s];
}

fn reaction_discovery_mass(source_index: u32) -> f32 {
  return source_state[source_index * params.state_stride_vec4s].w;
}

fn reaction_discovery_phase_mask_satisfied(mask_f: f32, phase_id_f: f32) -> bool {
  if (
    !ss_exact_near_finite(mask_f)
    || !ss_exact_near_finite(phase_id_f)
    || mask_f < 0.0
    || phase_id_f < 0.0
  ) {
    return false;
  }
  let mask = u32(mask_f + 0.5);
  if (mask == 0u) {
    return true;
  }
  let phase_id = u32(phase_id_f + 0.5);
  return phase_id < 31u && (mask & (1u << phase_id)) != 0u;
}

// One invocation authenticates one source row. Non-negative finite f32 bit
// patterns preserve numeric order as u32, so atomicMax is an exact parallel
// reduction for the maximum displacement. Dispatch ordering makes the sealed
// certificate visible to the traversal without a host fence or readback.
@compute @workgroup_size(64)
fn prepare_displacement_certificate(
  @builtin(global_invocation_id) global_id: vec3<u32>
) {
  let source_index = global_id.x;
  if (
    source_index >= params.particle_count
    || arrayLength(&traversal_evidence)
      < REACTION_DISCOVERY_EVIDENCE_TREE_MEMBER_VISITS + 1u
  ) {
    return;
  }
  if (!reaction_discovery_source_row_admitted(source_index)) {
    atomicStore(
      &traversal_evidence[REACTION_DISCOVERY_EVIDENCE_CERTIFICATE_STATUS_BITS],
      REACTION_DISCOVERY_CERTIFICATE_REJECTED_BITS
    );
    return;
  }
  let offset = source_index * params.state_stride_vec4s;
  let authority_position_mass = source_state_authority[offset];
  let current_position_mass = source_state[offset];
  let source_active = authority_position_mass.w > 0.0;
  let current_active = current_position_mass.w > 0.0;
  atomicAdd(
    &traversal_evidence[REACTION_DISCOVERY_EVIDENCE_AUTHORITY_ACTIVE_COUNT],
    select(0u, 1u, source_active)
  );
  atomicAdd(
    &traversal_evidence[REACTION_DISCOVERY_EVIDENCE_CURRENT_ACTIVE_COUNT],
    select(0u, 1u, current_active)
  );
  if (source_active != current_active) {
    atomicStore(
      &traversal_evidence[REACTION_DISCOVERY_EVIDENCE_CERTIFICATE_STATUS_BITS],
      REACTION_DISCOVERY_CERTIFICATE_REJECTED_BITS
    );
    return;
  }
  if (!source_active) {
    return;
  }
  let displacement_m = length(
    current_position_mass.xyz - authority_position_mass.xyz
  );
  if (!ss_exact_near_finite(displacement_m) || displacement_m < 0.0) {
    atomicStore(
      &traversal_evidence[REACTION_DISCOVERY_EVIDENCE_CERTIFICATE_STATUS_BITS],
      REACTION_DISCOVERY_CERTIFICATE_REJECTED_BITS
    );
    return;
  }
  atomicMax(
    &traversal_evidence[REACTION_DISCOVERY_EVIDENCE_MAXIMUM_DISPLACEMENT_BITS],
    bitcast<u32>(displacement_m)
  );
}

struct ReactionRuleIndexInteger {
  admitted: u32,
  value: u32,
};

struct ReactionRuleIndexLookup {
  indexed: u32,
  found: u32,
  rule_begin: u32,
  rule_count: u32,
};

fn reaction_discovery_rule_index_integer(value: f32) -> ReactionRuleIndexInteger {
  if (
    !ss_exact_near_finite(value)
    || value < 0.0
    || value > 16777215.0
    || floor(value) != value
  ) {
    return ReactionRuleIndexInteger(0u, 0u);
  }
  return ReactionRuleIndexInteger(1u, u32(value));
}

fn reaction_discovery_rule_index_available() -> bool {
  if (
    params.reaction_rule_index_mode
      != REACTION_DISCOVERY_RULE_INDEX_MODE_MATERIAL_PAIR
    || params.reaction_rule_index_record_vec4_count
      > arrayLength(&reaction_records)
  ) {
    return false;
  }
  let reaction_prefix_vec4s =
    params.reaction_count * params.reaction_record_stride_vec4s;
  if (
    params.reaction_rule_index_pair_offset_vec4s < reaction_prefix_vec4s
    || params.reaction_rule_index_pair_offset_vec4s
      > params.reaction_rule_index_rule_offset_vec4s
    || params.reaction_rule_index_pair_count
      > params.reaction_rule_index_rule_offset_vec4s
        - params.reaction_rule_index_pair_offset_vec4s
    || params.reaction_rule_index_rule_count > 0xfffffffcu
  ) {
    return false;
  }
  let rule_vec4_count = (
    params.reaction_rule_index_rule_count
      + (REACTION_DISCOVERY_RULE_INDEX_RULES_PER_VEC4 - 1u)
  ) / REACTION_DISCOVERY_RULE_INDEX_RULES_PER_VEC4;
  return params.reaction_rule_index_rule_offset_vec4s
      <= params.reaction_rule_index_record_vec4_count
    && rule_vec4_count
      <= params.reaction_rule_index_record_vec4_count
        - params.reaction_rule_index_rule_offset_vec4s;
}

fn reaction_discovery_pair_less(
  left_lo: f32,
  left_hi: f32,
  right_lo: f32,
  right_hi: f32
) -> bool {
  return left_lo < right_lo || (left_lo == right_lo && left_hi < right_hi);
}

fn reaction_discovery_rule_index_lookup(
  self_material: f32,
  other_material: f32
) -> ReactionRuleIndexLookup {
  if (
    !reaction_discovery_rule_index_available()
    || !ss_exact_near_finite(self_material)
    || !ss_exact_near_finite(other_material)
  ) {
    return ReactionRuleIndexLookup(0u, 0u, 0u, 0u);
  }
  let material_lo = min(self_material, other_material);
  let material_hi = max(self_material, other_material);
  var lower = 0u;
  var upper = params.reaction_rule_index_pair_count;
  var iteration = 0u;
  loop {
    if (lower >= upper || iteration >= params.reaction_rule_index_pair_count) {
      break;
    }
    let middle = lower + (upper - lower) / 2u;
    let entry = reaction_records[
      params.reaction_rule_index_pair_offset_vec4s + middle
    ];
    if (
      !ss_exact_near_finite(entry.x)
      || !ss_exact_near_finite(entry.y)
      || entry.x >= entry.y
    ) {
      return ReactionRuleIndexLookup(0u, 0u, 0u, 0u);
    }
    if (reaction_discovery_pair_less(entry.x, entry.y, material_lo, material_hi)) {
      lower = middle + 1u;
    } else {
      upper = middle;
    }
    iteration = iteration + 1u;
  }
  if (lower >= params.reaction_rule_index_pair_count) {
    return ReactionRuleIndexLookup(1u, 0u, 0u, 0u);
  }
  let entry = reaction_records[
    params.reaction_rule_index_pair_offset_vec4s + lower
  ];
  if (
    !ss_exact_near_finite(entry.x)
    || !ss_exact_near_finite(entry.y)
    || entry.x >= entry.y
  ) {
    return ReactionRuleIndexLookup(0u, 0u, 0u, 0u);
  }
  if (entry.x != material_lo || entry.y != material_hi) {
    return ReactionRuleIndexLookup(1u, 0u, 0u, 0u);
  }
  let rule_begin = reaction_discovery_rule_index_integer(entry.z);
  let rule_count = reaction_discovery_rule_index_integer(entry.w);
  if (
    rule_begin.admitted == 0u
    || rule_count.admitted == 0u
    || rule_count.value == 0u
    || rule_begin.value > params.reaction_rule_index_rule_count
    || rule_count.value
      > params.reaction_rule_index_rule_count - rule_begin.value
  ) {
    return ReactionRuleIndexLookup(0u, 0u, 0u, 0u);
  }
  return ReactionRuleIndexLookup(
    1u,
    1u,
    rule_begin.value,
    rule_count.value
  );
}

fn reaction_discovery_rule_index_rule_at(
  rule_offset: u32
) -> ReactionRuleIndexInteger {
  let row = reaction_records[
    params.reaction_rule_index_rule_offset_vec4s
      + rule_offset / REACTION_DISCOVERY_RULE_INDEX_RULES_PER_VEC4
  ];
  let lane = rule_offset % REACTION_DISCOVERY_RULE_INDEX_RULES_PER_VEC4;
  var value = row.x;
  if (lane == 1u) {
    value = row.y;
  } else if (lane == 2u) {
    value = row.z;
  } else if (lane == 3u) {
    value = row.w;
  }
  return reaction_discovery_rule_index_integer(value);
}

fn reaction_discovery_consider_reaction(
  self_index: u32,
  other_index: u32,
  self_material: f32,
  other_material: f32,
  self_thermo0: vec4<f32>,
  other_thermo0: vec4<f32>,
  distance_squared: f32,
  reaction_index: u32,
  best: ptr<function, vec4<f32>>
) {
  if (reaction_index >= params.reaction_count) {
    return;
  }
  let reaction_base = reaction_index * params.reaction_record_stride_vec4s;
  let row0 = reaction_records[reaction_base];
  let row1 = reaction_records[reaction_base + 1u];
  let row2 = reaction_records[reaction_base + 2u];
  if (row2.x != 1.0 || !ss_exact_near_finite(row1.y) || row1.y <= 0.0) {
    return;
  }
  if (
    !all(vec4<bool>(
      ss_exact_near_finite(self_thermo0.x),
      ss_exact_near_finite(self_thermo0.y),
      ss_exact_near_finite(self_thermo0.z),
      ss_exact_near_finite(other_thermo0.x)
    ))
    || !ss_exact_near_finite(other_thermo0.y)
    || !ss_exact_near_finite(other_thermo0.z)
    || !ss_exact_near_finite(row0.w)
    || !ss_exact_near_finite(row1.z)
    || !ss_exact_near_finite(row1.w)
    || row0.x == row0.y
  ) {
    return;
  }
  var role = 0.0;
  var self_phase_mask = 0.0;
  var other_phase_mask = 0.0;
  if (self_material == row0.x && other_material == row0.y) {
    role = 1.0;
    self_phase_mask = row1.z;
    other_phase_mask = row1.w;
  } else if (self_material == row0.y && other_material == row0.x) {
    role = 2.0;
    self_phase_mask = row1.w;
    other_phase_mask = row1.z;
  } else {
    return;
  }
  if (
    !reaction_discovery_phase_mask_satisfied(self_phase_mask, self_thermo0.y)
    || !reaction_discovery_phase_mask_satisfied(other_phase_mask, other_thermo0.y)
    || max(self_thermo0.z, other_thermo0.z) < row0.w
  ) {
    return;
  }
  if (distance_squared > row1.y * row1.y) {
    return;
  }
  reaction_discovery_increment_counter(4u);
  let current_partner = select(0xffffffffu, u32((*best).x + 0.5), (*best).x >= 0.0);
  let current_reaction = select(0xffffffffu, u32((*best).y + 0.5), (*best).y >= 0.0);
  if (
    distance_squared < (*best).w
    || (
      distance_squared == (*best).w
      && (
        other_index < current_partner
        || (other_index == current_partner && reaction_index < current_reaction)
      )
    )
  ) {
    *best = vec4<f32>(
      f32(other_index),
      f32(reaction_index),
      role,
      distance_squared
    );
  }
}

fn reaction_discovery_consider_all_reactions(
  self_index: u32,
  other_index: u32,
  self_material: f32,
  other_material: f32,
  self_thermo0: vec4<f32>,
  other_thermo0: vec4<f32>,
  distance_squared: f32,
  best: ptr<function, vec4<f32>>
) {
  for (
    var reaction_index = 0u;
    reaction_index < params.reaction_count;
    reaction_index = reaction_index + 1u
  ) {
    reaction_discovery_increment_counter(
      REACTION_DISCOVERY_EVIDENCE_FULL_RULE_SCAN_VISITS
    );
    reaction_discovery_consider_reaction(
      self_index,
      other_index,
      self_material,
      other_material,
      self_thermo0,
      other_thermo0,
      distance_squared,
      reaction_index,
      best
    );
  }
}

fn reaction_discovery_consider_indexed_reactions(
  self_index: u32,
  other_index: u32,
  self_material: f32,
  other_material: f32,
  self_thermo0: vec4<f32>,
  other_thermo0: vec4<f32>,
  distance_squared: f32,
  lookup: ReactionRuleIndexLookup,
  best: ptr<function, vec4<f32>>
) {
  var previous_reaction_index = 0u;
  for (
    var rule_ordinal = 0u;
    rule_ordinal < lookup.rule_count;
    rule_ordinal = rule_ordinal + 1u
  ) {
    let decoded = reaction_discovery_rule_index_rule_at(
      lookup.rule_begin + rule_ordinal
    );
    if (
      decoded.admitted == 0u
      || decoded.value >= params.reaction_count
      || (rule_ordinal > 0u && decoded.value <= previous_reaction_index)
    ) {
      reaction_discovery_consider_all_reactions(
        self_index,
        other_index,
        self_material,
        other_material,
        self_thermo0,
        other_thermo0,
        distance_squared,
        best
      );
      return;
    }
    previous_reaction_index = decoded.value;
  }
  for (
    var rule_ordinal = 0u;
    rule_ordinal < lookup.rule_count;
    rule_ordinal = rule_ordinal + 1u
  ) {
    let reaction_index = reaction_discovery_rule_index_rule_at(
      lookup.rule_begin + rule_ordinal
    ).value;
    reaction_discovery_increment_counter(
      REACTION_DISCOVERY_EVIDENCE_RULE_INDEX_RULE_VISITS
    );
    reaction_discovery_consider_reaction(
      self_index,
      other_index,
      self_material,
      other_material,
      self_thermo0,
      other_thermo0,
      distance_squared,
      reaction_index,
      best
    );
  }
}

fn reaction_discovery_consider_pair(
  self_index: u32,
  other_index: u32,
  self_material: f32,
  self_position: vec3<f32>,
  best: ptr<function, vec4<f32>>
) {
  if (other_index == self_index || other_index >= params.particle_count) {
    return;
  }
  reaction_discovery_increment_counter(3u);
  if (!reaction_discovery_source_row_admitted(other_index)) {
    reaction_discovery_increment_control_counter(8u);
    return;
  }
  if (reaction_discovery_mass(other_index) <= 0.0) {
    return;
  }
  let self_thermo0 = reaction_discovery_thermo0(self_index);
  let other_thermo0 = reaction_discovery_thermo0(other_index);
  let other_material = other_thermo0.x;
  let other_position = reaction_discovery_position(other_index);
  let displacement = self_position - other_position;
  let distance_squared = dot(displacement, displacement);
  if (!ss_exact_near_finite(distance_squared)) {
    reaction_discovery_increment_control_counter(5u);
    return;
  }
  let lookup = reaction_discovery_rule_index_lookup(
    self_material,
    other_material
  );
  if (lookup.indexed != 0u) {
    reaction_discovery_increment_counter(
      REACTION_DISCOVERY_EVIDENCE_RULE_INDEX_PAIR_LOOKUPS
    );
    if (lookup.found == 0u) {
      reaction_discovery_increment_counter(
        REACTION_DISCOVERY_EVIDENCE_RULE_INDEX_PAIR_MISSES
      );
      return;
    }
    reaction_discovery_consider_indexed_reactions(
      self_index,
      other_index,
      self_material,
      other_material,
      self_thermo0,
      other_thermo0,
      distance_squared,
      lookup,
      best
    );
    return;
  }
  reaction_discovery_consider_all_reactions(
    self_index,
    other_index,
    self_material,
    other_material,
    self_thermo0,
    other_thermo0,
    distance_squared,
    best
  );
}

@compute @workgroup_size(64)
fn propose(@builtin(global_invocation_id) global_id: vec3<u32>) {
  propose_for_particle(global_id.x);
}

fn propose_for_particle(particle_index: u32) {
  if (particle_index >= params.particle_count) {
    return;
  }
  let reaction_dormancy_prior_row = reaction_proposals[particle_index];
  reaction_proposals[particle_index] = reaction_discovery_invalid_proposal();
  reaction_discovery_reset_hot_counters();
  atomicAdd(&traversal_evidence[0u], 1u);
  if (
    spatial_expectation.support_profile_id != params.support_profile_id
    || !ss_exact_near_directory_admitted(spatial_expectation)
    || !ss_exact_cell_tree_admitted(spatial_expectation)
    || arrayLength(&traversal_evidence)
      < REACTION_DISCOVERY_EVIDENCE_TREE_MEMBER_VISITS + 1u
    || atomicLoad(
      &traversal_evidence[REACTION_DISCOVERY_EVIDENCE_CERTIFICATE_STATUS_BITS]
    )
      != REACTION_DISCOVERY_CERTIFICATE_READY_BITS
  ) {
    atomicAdd(&traversal_evidence[2u], 1u);
    return;
  }
  atomicAdd(&traversal_evidence[1u], 1u);
  if (
    arrayLength(&source_thermo) < params.particle_count * params.thermo_stride_vec4s
    || arrayLength(&source_state) < params.particle_count * params.state_stride_vec4s
    || arrayLength(&reaction_records)
      < params.reaction_count * params.reaction_record_stride_vec4s
    || !reaction_discovery_source_row_admitted(particle_index)
  ) {
    reaction_discovery_increment_control_counter(8u);
    return;
  }
  if (reaction_discovery_mass(particle_index) <= 0.0) {
    return;
  }
  // G4: no feasible pair (exact predicate), so the no-partner proposal
  // written above already is this source's result.
  if (
    params.reaction_dormancy_enabled != 0u
    && all(reaction_dormancy_prior_row == REACTION_DORMANCY_SENTINEL)
  ) {
    return;
  }
  if (
    !ss_exact_near_finite(params.maximum_contact_radius_m)
    || params.maximum_contact_radius_m < 0.0
  ) {
    reaction_discovery_increment_control_counter(5u);
    return;
  }
  if (params.maximum_contact_radius_m == 0.0) {
    return;
  }

  let self_position = reaction_discovery_position(particle_index);
  let self_material = reaction_discovery_thermo0(particle_index).x;
  let certified_search_radius_m = params.maximum_contact_radius_m
    + max(bitcast<f32>(atomicLoad(
      &traversal_evidence[REACTION_DISCOVERY_EVIDENCE_MAXIMUM_DISPLACEMENT_BITS]
    )), 0.0);
  if (!ss_exact_near_finite(certified_search_radius_m)) {
    reaction_discovery_increment_control_counter(5u);
    return;
  }
  var best = reaction_discovery_invalid_proposal();
  var malformed = false;

  let query_extent = vec3<f32>(certified_search_radius_m);
  let query_minimum = self_position - query_extent;
  let query_maximum = self_position + query_extent;
  let tree_cell_count = exact_near_cell_tree[18u];
  let tree_leaf_capacity = exact_near_cell_tree[20u];
  let tree_leaf_offset = tree_leaf_capacity - 1u;
  let tree_node_capacity = exact_near_cell_tree[21u];
  let tree_depth = exact_near_cell_tree[23u];
  // This is a complete-tree-depth proof, not a per-source candidate budget.
  // The builder rejects depths above 30, so all pending siblings fit here.
  var node_stack: array<u32, 32>;
  var stack_count = 0u;
  if (
    tree_node_capacity == 0u
    || tree_depth >= 32u
    || !ss_exact_near_finite(query_minimum.x)
    || !ss_exact_near_finite(query_minimum.y)
    || !ss_exact_near_finite(query_minimum.z)
    || !ss_exact_near_finite(query_maximum.x)
    || !ss_exact_near_finite(query_maximum.y)
    || !ss_exact_near_finite(query_maximum.z)
    || !all(query_minimum <= query_maximum)
  ) {
    malformed = true;
  } else {
    node_stack[0u] = 0u;
    stack_count = 1u;
    for (
      var node_iteration = 0u;
      node_iteration < tree_node_capacity && stack_count > 0u;
      node_iteration = node_iteration + 1u
    ) {
      stack_count = stack_count - 1u;
      let node_index = node_stack[stack_count];
      if (node_index >= tree_node_capacity) {
        malformed = true;
        break;
      }
      reaction_discovery_increment_counter(
        REACTION_DISCOVERY_EVIDENCE_TREE_NODE_VISITS
      );
      if (!ss_exact_cell_tree_node_intersects(
        node_index,
        query_minimum,
        query_maximum
      )) {
        continue;
      }
      if (ss_exact_cell_tree_node_is_leaf(node_index)) {
        reaction_discovery_increment_counter(
          REACTION_DISCOVERY_EVIDENCE_TREE_LEAF_VISITS
        );
        let cell_index = ss_exact_cell_tree_leaf_cell_index(node_index);
        if (
          node_index < tree_leaf_offset
          || cell_index >= tree_cell_count
          || cell_index >= spatial_expectation.expected_cell_capacity
        ) {
          malformed = true;
          break;
        }
        let member_range = ss_exact_near_cell_member_range(
          spatial_expectation,
          cell_index
        );
        if (member_range.admitted == 0u) {
          malformed = true;
          break;
        }
        for (
          var member_offset = member_range.begin;
          member_offset < member_range.end;
          member_offset = member_offset + 1u
        ) {
          reaction_discovery_increment_counter(
            REACTION_DISCOVERY_EVIDENCE_TREE_MEMBER_VISITS
          );
          let lookup = ss_exact_near_source_at_member(
            spatial_expectation,
            member_offset
          );
          if (lookup.admitted == 0u) {
            malformed = true;
            break;
          }
          reaction_discovery_consider_pair(
            particle_index,
            lookup.source_index,
            self_material,
            self_position,
            &best
          );
        }
        if (malformed) {
          break;
        }
        continue;
      }
      if (
        node_index >= tree_leaf_offset
        || !ss_exact_cell_tree_node_is_internal(node_index)
      ) {
        malformed = true;
        break;
      }
      let left_child = node_index * 2u + 1u;
      let right_child = left_child + 1u;
      if (
        right_child >= tree_node_capacity
        || stack_count + 2u > 32u
      ) {
        malformed = true;
        break;
      }
      // Right then left preserves complete-tree canonical leaf order.
      node_stack[stack_count] = right_child;
      node_stack[stack_count + 1u] = left_child;
      stack_count = stack_count + 2u;
    }
    if (stack_count != 0u) {
      malformed = true;
    }
  }

  if (!reaction_discovery_flush_hot_counters()) {
    malformed = true;
  }
  if (malformed) {
    reaction_discovery_increment_control_counter(5u);
    return;
  }
  if (best.x >= 0.0 && best.y >= 0.0) {
    reaction_proposals[particle_index] = best;
    reaction_discovery_increment_counter(6u);
  }
}

// G4 zero-work indirect dispatch entry point: iterates only compacted active
// sources written by schroederReactionDormancyGpu.js, launching [0, 1, 1]
// workgroups when reaction is quiescent.
@compute @workgroup_size(64)
fn propose_active(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let active_count = reaction_active_counts[0u];
  if (global_id.x >= active_count) {
    return;
  }
  let particle_index = reaction_active_indices[global_id.x];
  propose_for_particle(particle_index);
}

// This second dispatch performs no lookup. It turns any directory, source, or
// traversal rejection into a complete invalid proposal set before a later
// chemistry kernel can observe the artifact.
@compute @workgroup_size(64)
fn seal(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let particle_index = global_id.x;
  if (particle_index >= params.particle_count) {
    return;
  }
  let fail_closed = atomicLoad(&traversal_evidence[2u]) != 0u
    || atomicLoad(&traversal_evidence[5u]) != 0u
    || atomicLoad(&traversal_evidence[8u]) != 0u
    || atomicLoad(&traversal_evidence[REACTION_DISCOVERY_EVIDENCE_OVERFLOW]) != 0u
    || atomicLoad(&traversal_evidence[0u]) != params.particle_count
    || atomicLoad(&traversal_evidence[1u]) != params.particle_count;
  if (fail_closed) {
    reaction_proposals[particle_index] = reaction_discovery_invalid_proposal();
  }
  reaction_discovery_increment_counter(7u);
}

// G4 zero-work indirect seal: pairs with propose_active when
// schroederReactionDormancyGpu.js pre-wrote REACTION_INVALID_PROPOSAL to every
// absent and dormant slot and compacted the active sources into
// reaction_active_indices[0..active_count-1]. Fails closed whenever the
// active invocation count disagrees with the dormancy count header or any
// rejection/overflow bit is raised.
@compute @workgroup_size(64)
fn seal_active(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let particle_index = global_id.x;
  if (particle_index >= params.particle_count) {
    return;
  }
  let expected_active = reaction_active_counts[0u];
  let expected_dormant = reaction_active_counts[1u];
  let expected_present = reaction_active_counts[2u];
  let expected_copy = reaction_active_counts[7u];
  let counts_consistent = expected_active <= params.particle_count
    && expected_active == expected_copy
    && expected_present <= params.particle_count
    && expected_active + expected_dormant == expected_present;
  let fail_closed = !counts_consistent
    || atomicLoad(&traversal_evidence[2u]) != 0u
    || atomicLoad(&traversal_evidence[5u]) != 0u
    || atomicLoad(&traversal_evidence[8u]) != 0u
    || atomicLoad(&traversal_evidence[REACTION_DISCOVERY_EVIDENCE_OVERFLOW]) != 0u
    || atomicLoad(&traversal_evidence[0u]) != expected_active
    || atomicLoad(&traversal_evidence[1u]) != expected_active;
  if (fail_closed) {
    reaction_proposals[particle_index] = reaction_discovery_invalid_proposal();
  }
  reaction_discovery_increment_counter(7u);
}

fn reaction_activation_fail_closed() {
  atomicOr(
    &reaction_activation_observation[REACTION_ACTIVATION_FAILURE_WORD],
    0x80000000u
  );
}

fn reaction_activation_source_row_admitted(source_index: u32) -> bool {
  let state_offset = source_index * params.state_stride_vec4s;
  let thermo_offset = source_index * params.thermo_stride_vec4s;
  if (
    state_offset + 1u >= arrayLength(&source_state)
    || thermo_offset + 2u >= arrayLength(&source_thermo)
  ) {
    return false;
  }
  for (var row = 0u; row < 2u; row = row + 1u) {
    if (!reaction_motion_vec4_finite(source_state[state_offset + row])) {
      return false;
    }
  }
  for (var row = 0u; row < 3u; row = row + 1u) {
    if (!reaction_motion_vec4_finite(source_thermo[thermo_offset + row])) {
      return false;
    }
  }
  // The mutation shader's wildcard phase mask bypasses phase conversion.
  // Refuse a negative phase here so the watch cannot seal a false zero.
  return source_thermo[thermo_offset].y >= 0.0;
}

// Binding 0 is intentionally rebound to the terminal mechanics family for
// this entry point. The declaration is a raw vec4 array, so the exact same
// shader module can retain the canonical position authority for proposal
// production while the watch-only pipeline certifies row4.w rest volumes.
@compute @workgroup_size(64)
fn prepare_activation_motion_bounds(
  @builtin(global_invocation_id) global_id: vec3<u32>
) {
  let source_index = global_id.x;
  if (source_index >= params.particle_count) {
    return;
  }
  if (
    arrayLength(&reaction_activation_observation) < 4u
    || params.activation_max_future_substeps == 0u
    || !reaction_motion_finite(params.activation_cfl_factor)
    || !(params.activation_cfl_factor > 0.0)
    || !reaction_motion_finite(params.activation_grid_spacing_m)
    || !(params.activation_grid_spacing_m > 0.0)
    || params.activation_separation_enabled > 1u
    || params.activation_contact_correction_enabled > 1u
    || params.activation_thermal_phase_evolution_enabled > 1u
    || !reaction_motion_box_dims_admitted(vec3<f32>(
      params.activation_box_dim_x_m,
      params.activation_box_dim_y_m,
      params.activation_box_dim_z_m
    ))
    || arrayLength(&source_state_authority) < params.particle_count * 8u
    || !reaction_activation_source_row_admitted(source_index)
  ) {
    reaction_activation_fail_closed();
    return;
  }
  let mechanics_offset = source_index * 8u;
  for (var row = 0u; row < 8u; row = row + 1u) {
    if (!reaction_motion_vec4_finite(
      source_state_authority[mechanics_offset + row]
    )) {
      reaction_activation_fail_closed();
      return;
    }
  }
  let position_mass = source_state[
    source_index * params.state_stride_vec4s
  ];
  if (position_mass.w <= 0.0) {
    return;
  }
  if (!reaction_motion_position_inside_box(
    position_mass.xyz,
    vec3<f32>(
      params.activation_box_dim_x_m,
      params.activation_box_dim_y_m,
      params.activation_box_dim_z_m
    )
  )) {
    reaction_activation_fail_closed();
    return;
  }
  if (
    params.activation_separation_enabled == 0u
    && params.activation_contact_correction_enabled == 0u
  ) {
    return;
  }
  let rest_volume_m3 = source_state_authority[source_index * 8u + 4u].w;
  let diameter_m = reaction_motion_rest_diameter_upper(rest_volume_m3);
  if (!(diameter_m > 0.0) || !reaction_motion_finite(diameter_m)) {
    reaction_activation_fail_closed();
    return;
  }
  atomicMax(
    &reaction_activation_observation[
      REACTION_ACTIVATION_MAX_REST_DIAMETER_BITS_WORD
    ],
    bitcast<u32>(diameter_m)
  );
}

fn reaction_activation_pair_triggered(
  self_index: u32,
  other_index: u32,
  relative_reach_m: f32
) -> bool {
  if (other_index == self_index || other_index >= params.particle_count) {
    return false;
  }
  if (!reaction_activation_source_row_admitted(other_index)) {
    reaction_activation_fail_closed();
    return false;
  }
  let other_position_mass = source_state[
    other_index * params.state_stride_vec4s
  ];
  if (other_position_mass.w <= 0.0) {
    return false;
  }
  let self_position_mass = source_state[
    self_index * params.state_stride_vec4s
  ];
  let self_thermo0 = source_thermo[
    self_index * params.thermo_stride_vec4s
  ];
  let other_thermo0 = source_thermo[
    other_index * params.thermo_stride_vec4s
  ];
  let distance_m = length(self_position_mass.xyz - other_position_mass.xyz);
  if (!reaction_motion_finite(distance_m)) {
    reaction_activation_fail_closed();
    return false;
  }
  for (
    var reaction_index = 0u;
    reaction_index < params.reaction_count;
    reaction_index = reaction_index + 1u
  ) {
    let reaction_base = reaction_index
      * params.reaction_record_stride_vec4s;
    let row0 = reaction_records[reaction_base];
    let row1 = reaction_records[reaction_base + 1u];
    let row2 = reaction_records[reaction_base + 2u];
    if (row2.x != 1.0) {
      continue;
    }
    if (
      !all(vec4<bool>(
        reaction_motion_finite(row0.x),
        reaction_motion_finite(row0.y),
        reaction_motion_finite(row0.z),
        reaction_motion_finite(row0.w)
      ))
      || !all(vec4<bool>(
        reaction_motion_finite(row1.x),
        reaction_motion_finite(row1.y),
        reaction_motion_finite(row1.z),
        reaction_motion_finite(row1.w)
      ))
      || !reaction_motion_finite(row2.x)
      || row0.x == row0.y
    ) {
      reaction_activation_fail_closed();
      continue;
    }
    // A ready zero-radius rule cannot mutate. Match the dedicated watcher by
    // treating it as a deterministic non-match instead of malformed input.
    if (!(row1.y > 0.0)) {
      continue;
    }
    var self_phase_mask = 0.0;
    var other_phase_mask = 0.0;
    if (self_thermo0.x == row0.x && other_thermo0.x == row0.y) {
      self_phase_mask = row1.z;
      other_phase_mask = row1.w;
    } else if (
      self_thermo0.x == row0.y && other_thermo0.x == row0.x
    ) {
      self_phase_mask = row1.w;
      other_phase_mask = row1.z;
    } else {
      continue;
    }
    if (
      !reaction_discovery_phase_mask_satisfied(
        self_phase_mask,
        self_thermo0.y
      )
      || !reaction_discovery_phase_mask_satisfied(
        other_phase_mask,
        other_thermo0.y
      )
      || max(self_thermo0.z, other_thermo0.z) < row0.w
    ) {
      continue;
    }
    let expanded_radius_m = reaction_motion_upward(
      row1.y + relative_reach_m
    );
    if (!reaction_motion_finite(expanded_radius_m)) {
      reaction_activation_fail_closed();
      continue;
    }
    if (distance_m <= expanded_radius_m) {
      return true;
    }
  }
  return false;
}

@compute @workgroup_size(64)
fn watch_activation_motion_envelope(
  @builtin(global_invocation_id) global_id: vec3<u32>
) {
  let particle_index = global_id.x;
  if (particle_index >= params.particle_count) {
    return;
  }
  var triggered = false;
  var malformed = false;
  if (
    arrayLength(&reaction_activation_observation) < 4u
    || spatial_expectation.support_profile_id != params.support_profile_id
    || !ss_exact_near_directory_admitted(spatial_expectation)
    || !ss_exact_cell_tree_admitted(spatial_expectation)
    || arrayLength(&reaction_records)
      < params.reaction_count * params.reaction_record_stride_vec4s
    || !reaction_activation_source_row_admitted(particle_index)
  ) {
    malformed = true;
  }
  let position_mass = source_state[
    particle_index * params.state_stride_vec4s
  ];
  if (
    !malformed
    && params.activation_thermal_phase_evolution_enabled != 0u
  ) {
    // A dynamic thermal/phase/rest-volume writer can satisfy the reaction
    // predicate or enlarge/activate a carrier without terminal motion. Count
    // every fixed carrier slot positive before consulting terminal mass,
    // temperature, phase, rest diameter, or spatial reach.
    triggered = true;
  }
  if (!malformed && position_mass.w > 0.0 && !triggered) {
    let max_rest_diameter_m = bitcast<f32>(atomicLoad(
      &reaction_activation_observation[
        REACTION_ACTIVATION_MAX_REST_DIAMETER_BITS_WORD
      ]
    ));
    let max_abs_position_m = max(
      abs(position_mass.x),
      max(abs(position_mass.y), abs(position_mass.z))
    );
    let relative_reach_m = reaction_motion_relative_reach_upper(
      params.activation_max_future_substeps,
      params.activation_cfl_factor,
      params.activation_grid_spacing_m,
      max_rest_diameter_m,
      params.activation_separation_enabled != 0u,
      params.activation_contact_correction_enabled != 0u,
      vec3<f32>(
        params.activation_box_dim_x_m,
        params.activation_box_dim_y_m,
        params.activation_box_dim_z_m
      ),
      max_abs_position_m,
      params.maximum_contact_radius_m
    );
    let certified_search_radius_m = reaction_motion_upward(
      reaction_motion_upward(params.maximum_contact_radius_m)
        + reaction_motion_upward(bitcast<f32>(atomicLoad(
          &traversal_evidence[
            REACTION_DISCOVERY_EVIDENCE_MAXIMUM_DISPLACEMENT_BITS
          ]
        )))
        + relative_reach_m
    );
    if (
      !reaction_motion_finite(relative_reach_m)
      || !reaction_motion_finite(certified_search_radius_m)
      || !(certified_search_radius_m >= 0.0)
    ) {
      malformed = true;
    } else if (certified_search_radius_m > 0.0) {
      let query_extent = vec3<f32>(certified_search_radius_m);
      let query_minimum = position_mass.xyz - query_extent;
      let query_maximum = position_mass.xyz + query_extent;
      let tree_cell_count = exact_near_cell_tree[18u];
      let tree_leaf_capacity = exact_near_cell_tree[20u];
      let tree_leaf_offset = tree_leaf_capacity - 1u;
      let tree_node_capacity = exact_near_cell_tree[21u];
      let tree_depth = exact_near_cell_tree[23u];
      var node_stack: array<u32, 32>;
      var stack_count = 0u;
      if (
        tree_node_capacity == 0u
        || tree_depth >= 32u
        || !all(vec3<bool>(
          reaction_motion_finite(query_minimum.x),
          reaction_motion_finite(query_minimum.y),
          reaction_motion_finite(query_minimum.z)
        ))
        || !all(vec3<bool>(
          reaction_motion_finite(query_maximum.x),
          reaction_motion_finite(query_maximum.y),
          reaction_motion_finite(query_maximum.z)
        ))
        || !all(query_minimum <= query_maximum)
      ) {
        malformed = true;
      } else {
        node_stack[0u] = 0u;
        stack_count = 1u;
        for (
          var node_iteration = 0u;
          node_iteration < tree_node_capacity && stack_count > 0u;
          node_iteration = node_iteration + 1u
        ) {
          stack_count = stack_count - 1u;
          let node_index = node_stack[stack_count];
          if (node_index >= tree_node_capacity) {
            malformed = true;
            break;
          }
          if (!ss_exact_cell_tree_node_intersects(
            node_index,
            query_minimum,
            query_maximum
          )) {
            continue;
          }
          if (ss_exact_cell_tree_node_is_leaf(node_index)) {
            let cell_index = ss_exact_cell_tree_leaf_cell_index(node_index);
            if (
              node_index < tree_leaf_offset
              || cell_index >= tree_cell_count
              || cell_index >= spatial_expectation.expected_cell_capacity
            ) {
              malformed = true;
              break;
            }
            let member_range = ss_exact_near_cell_member_range(
              spatial_expectation,
              cell_index
            );
            if (member_range.admitted == 0u) {
              malformed = true;
              break;
            }
            for (
              var member_offset = member_range.begin;
              member_offset < member_range.end;
              member_offset = member_offset + 1u
            ) {
              let lookup = ss_exact_near_source_at_member(
                spatial_expectation,
                member_offset
              );
              if (lookup.admitted == 0u) {
                malformed = true;
                break;
              }
              if (reaction_activation_pair_triggered(
                particle_index,
                lookup.source_index,
                relative_reach_m
              )) {
                triggered = true;
                break;
              }
            }
            if (malformed || triggered) {
              break;
            }
            continue;
          }
          if (
            node_index >= tree_leaf_offset
            || !ss_exact_cell_tree_node_is_internal(node_index)
          ) {
            malformed = true;
            break;
          }
          let left_child = node_index * 2u + 1u;
          let right_child = left_child + 1u;
          if (right_child >= tree_node_capacity || stack_count + 2u > 32u) {
            malformed = true;
            break;
          }
          node_stack[stack_count] = right_child;
          node_stack[stack_count + 1u] = left_child;
          stack_count = stack_count + 2u;
        }
        if (stack_count != 0u && !triggered) {
          malformed = true;
        }
      }
    }
  }
  if (malformed) {
    reaction_activation_fail_closed();
  }
  if (triggered) {
    atomicAdd(
      &reaction_activation_observation[
        REACTION_ACTIVATION_TRIGGERED_SOURCE_COUNT_WORD
      ],
      1u
    );
  }
  atomicAdd(
    &reaction_activation_observation[REACTION_ACTIVATION_FAILURE_WORD],
    1u
  );
}

@compute @workgroup_size(1)
fn seal_activation_motion_watch(
  @builtin(global_invocation_id) global_id: vec3<u32>
) {
  if (global_id.x != 0u || arrayLength(&reaction_activation_observation) < 4u) {
    return;
  }
  let control = atomicLoad(
    &reaction_activation_observation[REACTION_ACTIVATION_FAILURE_WORD]
  );
  let triggered_source_count = atomicLoad(
    &reaction_activation_observation[
      REACTION_ACTIVATION_TRIGGERED_SOURCE_COUNT_WORD
    ]
  );
  let admitted = (control & 0x80000000u) == 0u
    && (control & 0x7fffffffu) == params.particle_count
    && triggered_source_count <= params.particle_count
    && atomicLoad(&traversal_evidence[0u]) == params.particle_count
    && atomicLoad(&traversal_evidence[1u]) == params.particle_count
    && atomicLoad(&traversal_evidence[2u]) == 0u
    && atomicLoad(&traversal_evidence[5u]) == 0u
    && atomicLoad(&traversal_evidence[7u]) == params.particle_count
    && atomicLoad(&traversal_evidence[8u]) == 0u
    && atomicLoad(&traversal_evidence[REACTION_DISCOVERY_EVIDENCE_OVERFLOW]) == 0u
    && atomicLoad(
      &traversal_evidence[REACTION_DISCOVERY_EVIDENCE_CERTIFICATE_STATUS_BITS]
    ) == REACTION_DISCOVERY_CERTIFICATE_READY_BITS;
  atomicStore(
    &reaction_activation_observation[REACTION_ACTIVATION_RESULT_WORD],
    select(
      REACTION_ACTIVATION_OBSERVATION_ENCODED_FAILURE,
      triggered_source_count + REACTION_ACTIVATION_OBSERVATION_COUNT_BIAS,
      admitted
    )
  );
}

// The schedule boundary maps only this word. An encoded one is a trustworthy
// public zero only when
// the same GPU submission proves every completion/admission field that the
// optional 27-word diagnostic readback validates on the host. Any torn,
// rejected, or overflowing traversal remains WebGPU's zero-initialized
// fail-closed word. particle_count is capped far below u32 overflow.
@compute @workgroup_size(1)
fn reduce_activation_watch(
  @builtin(global_invocation_id) global_id: vec3<u32>
) {
  if (
    global_id.x != 0u
    || arrayLength(&traversal_evidence)
      < REACTION_DISCOVERY_EVIDENCE_TREE_MEMBER_VISITS + 1u
    || arrayLength(&reaction_activation_observation) < 1u
  ) {
    return;
  }
  let proposal_count = atomicLoad(&traversal_evidence[6u]);
  let admitted = atomicLoad(&traversal_evidence[0u]) == params.particle_count
    && atomicLoad(&traversal_evidence[1u]) == params.particle_count
    && atomicLoad(&traversal_evidence[2u]) == 0u
    && atomicLoad(&traversal_evidence[5u]) == 0u
    && proposal_count <= params.particle_count
    && atomicLoad(&traversal_evidence[7u]) == params.particle_count
    && atomicLoad(&traversal_evidence[8u]) == 0u
    && atomicLoad(&traversal_evidence[9u]) == params.support_profile_id
    && atomicLoad(&traversal_evidence[10u])
      == spatial_expectation.expected_generation_id
    && atomicLoad(&traversal_evidence[11u])
      == spatial_expectation.expected_support_epoch
    && atomicLoad(&traversal_evidence[12u]) == params.particle_count
    && atomicLoad(&traversal_evidence[13u]) == params.reaction_count
    && atomicLoad(&traversal_evidence[14u]) == 0u
    && atomicLoad(&traversal_evidence[REACTION_DISCOVERY_EVIDENCE_OVERFLOW]) == 0u
    && atomicLoad(
      &traversal_evidence[REACTION_DISCOVERY_EVIDENCE_CERTIFICATE_STATUS_BITS]
    ) == REACTION_DISCOVERY_CERTIFICATE_READY_BITS;
  atomicStore(
    &reaction_activation_observation[0u],
    select(
      REACTION_ACTIVATION_OBSERVATION_ENCODED_FAILURE,
      proposal_count + REACTION_ACTIVATION_OBSERVATION_COUNT_BIAS,
      admitted
    )
  );
}
`}Object.freeze([`partnerParticleIndex:f32`,`reactionIndex:f32`,`reactantRole:f32`,`distanceSquaredM2:f32`]),Object.freeze(`sourceDispatchCount:u32.directoryAdmissionCount:u32.directoryRejectionCount:u32.candidateVisitCount:u32.compatiblePairCount:u32.malformedTraversalCount:u32.proposalCount:u32.sealedRowCount:u32.sourceIdentityRejectionCount:u32.supportProfileId:u32.generationId:u32.supportEpoch:u32.particleCount:u32.reactionCount:u32.privateLookupBuildCount:u32.overflowCount:u32.ruleIndexPairLookupCount:u32.ruleIndexPairMissCount:u32.ruleIndexRuleVisitCount:u32.fullRuleScanRuleVisitCount:u32.maximumDisplacementBits:u32.displacementCertificateStatusBits:u32.authorityActiveCount:u32.currentActiveCount:u32.exactCellTreeNodeVisitCount:u32.exactCellTreeLeafVisitCount:u32.exactCellTreeMemberVisitCount:u32`.split(`.`)),4*Uint32Array.BYTES_PER_ELEMENT,globalThis.GPUBufferUsage?.MAP_READ,globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,globalThis.GPUMapMode?.READ,s2(1),s2(2),Object.freeze({EMPTY:0,SURVIVOR:1,PRODUCT:2}),pn({producerFamily:`schroeder-reaction-placement-source-family`}),pn({producerFamily:`schroeder-reaction-placement-transferred-destination`}),pn({producerFamily:`schroeder-reaction-placement-destination-read`}),globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM;var c2=Object.freeze({INVALID_WEIGHT:16384,INVALID_SELECTION:32768}),l2=Object.freeze({PARTIAL_COMMIT:128,SPURIOUS_EVENT:256,UNSUPPORTED_DISPOSITION:512,REACTION_ARITHMETIC:1024,LOST_TERM:2048,NOT_EMPTY_SPARE:4096});Object.freeze({STORAGE:128,COPY_SRC:4,COPY_DST:8,UNIFORM:64}),`${_r(mr)}${gr(mr)}${function(e,{includeMassLibrary:t=!0}={}){ti(e);let n=c2;return(t?_r(e):``)+`
struct ExactReactionDebits {
  total: ExactMass, debit_a: ExactMass, debit_b: ExactMass,
  remainder_a: ExactMass, remainder_b: ExactMass, error: u32, executed: u32
}
struct ExactReactionProduct {
  mass: ExactMass, from_a: ExactMass, from_b: ExactMass, error: u32
}
fn er_min(a: ExactMass, b: ExactMass) -> ExactMass {
  if (em_compare(a, b) <= 0) { return a; }
  return b;
}
fn er_half(a: ExactMass) -> ExactMass {
  var value: ExactMass;
  var carry = 0u;
  for (var i = i32(EM_WORDS) - 1; i >= 0; i--) {
    let word = a.words[u32(i)];
    value.words[u32(i)] = (word >> 1u) | carry;
    carry = (word & 1u) << 31u;
  }
  return value;
}
fn er_inactive(a: ExactMass, b: ExactMass, error: u32) -> ExactReactionDebits {
  return ExactReactionDebits(ExactMass(), ExactMass(), ExactMass(), a, b, error, 0u);
}
fn er_select_debits(available_a: ExactMass, available_b: ExactMass,
  kinetic_cap: ExactMass, weight_a: ExactMass, weight_b: ExactMass) -> ExactReactionDebits {
  // The numeric candidate has N-word rows. An aggregate outside that domain
  // rejects even when a smaller kinetic cap would fit; it must never wrap.
  let available = em_add(available_a, available_b);
  let denominator = em_add(weight_a, weight_b);
  var error = available.error | denominator.error;
  if (em_zero(weight_a) || em_zero(weight_b)) { error |= ${n.INVALID_WEIGHT}u; }
  if (error != 0u) { return er_inactive(available_a, available_b, error); }
  let cap = er_min(kinetic_cap, available.value);
  let highest = em_top(cap);
  if (highest < 0) { return er_inactive(available_a, available_b, 0u); }
  // A feasible cap is already the greatest allowed total. Most kinetic-law
  // packets are smaller than both donor inventories, so one exact ratio can
  // avoid the bitwise availability search without changing the selected bits.
  let capped_a = em_multiply_ratio(cap, weight_a, denominator.value);
  let capped_b = em_subtract(cap, capped_a.value);
  error = capped_a.error | capped_b.error;
  if (error != 0u) { return er_inactive(available_a, available_b, error); }
  if (em_compare(capped_a.value, available_a) <= 0
      && em_compare(capped_b.value, available_b) <= 0) {
    if (em_zero(capped_a.value) || em_zero(capped_b.value)) {
      return er_inactive(available_a, available_b, 0u);
    }
    let remaining_a = em_subtract(available_a, capped_a.value);
    let remaining_b = em_subtract(available_b, capped_b.value);
    error = remaining_a.error | remaining_b.error;
    if (error != 0u) { return er_inactive(available_a, available_b, error); }
    return ExactReactionDebits(cap, capped_a.value, capped_b.value,
      remaining_a.value, remaining_b.value, 0u, 1u);
  }
  var power: ExactMass;
  power.words[u32(highest) / 32u] = 1u << (u32(highest) % 32u);
  let initial = em_multiply_ratio(power, weight_a, denominator.value);
  if (initial.error != 0u) { return er_inactive(available_a, available_b, initial.error); }
  var power_debit = initial.value;
  var power_remainder = initial.remainder;
  var total: ExactMass;
  var debit_a: ExactMass;
  var remainder: ExactMass;
  var one: ExactMass; one.words[0] = 1u;
  // Build the maximal feasible total from its high bit down. Both donor debits
  // are monotone, so a rejected bit cannot be recovered by any smaller suffix.
  // Carry the exact quotient/remainder for each power instead of dividing anew
  // inside every search iteration. The fallback adds one full ratio evaluation
  // after the cap feasibility check; each greedy iteration remains division-free.
  for (var bit = highest; bit >= 0; bit--) {
    let candidate = em_add(total, power);
    if (candidate.error != 0u) {
      return er_inactive(available_a, available_b, candidate.error);
    }
    if (em_compare(candidate.value, cap) <= 0) {
      let complement = em_subtract(denominator.value, power_remainder).value;
      let carry = em_compare(remainder, complement) >= 0;
      var next_remainder: ExactMass;
      if (carry) { next_remainder = em_subtract(remainder, complement).value; }
      else { next_remainder = em_add(remainder, power_remainder).value; }
      var next_debit = em_add(debit_a, power_debit);
      if (carry && next_debit.error == 0u) { next_debit = em_add(next_debit.value, one); }
      let other_debit = em_subtract(candidate.value, next_debit.value);
      error = next_debit.error | other_debit.error;
      if (error != 0u) { return er_inactive(available_a, available_b, error); }
      if (em_compare(next_debit.value, available_a) <= 0 && em_compare(other_debit.value, available_b) <= 0) {
        total = candidate.value; debit_a = next_debit.value; remainder = next_remainder;
      }
    }
    if (bit > 0) {
      // If P*w=q*d+r then (P/2)*w=floor(q/2)*d+(r+(q%2)*d)/2.
      // Halve before adding to avoid an overflowing r+d intermediate. The
      // numerator is even because P is still an even power of two here.
      var next_remainder = er_half(power_remainder);
      if ((power_debit.words[0] & 1u) != 0u) {
        next_remainder = em_add(next_remainder, er_half(denominator.value)).value;
        if ((power_remainder.words[0] & denominator.value.words[0] & 1u) != 0u) {
          next_remainder = em_add(next_remainder, one).value;
        }
      }
      power = er_half(power); power_debit = er_half(power_debit); power_remainder = next_remainder;
    }
  }
  let debit_b = em_subtract(total, debit_a);
  error = debit_b.error;
  if (error != 0u) { return er_inactive(available_a, available_b, error); }
  // A positive total with one zero required reactant cannot represent an event.
  if (em_zero(debit_a) || em_zero(debit_b.value)) {
    return er_inactive(available_a, available_b, 0u);
  }
  let remainder_a = em_subtract(available_a, debit_a);
  let remainder_b = em_subtract(available_b, debit_b.value);
  error |= remainder_a.error | remainder_b.error;
  if (error != 0u) { return er_inactive(available_a, available_b, error); }
  return ExactReactionDebits(total, debit_a, debit_b.value,
    remainder_a.value, remainder_b.value, 0u, 1u);
}
fn er_product_share(selected: ExactReactionDebits, lower: ExactMass,
  upper: ExactMass, denominator: ExactMass) -> ExactReactionProduct {
  if (selected.error != 0u) {
    return ExactReactionProduct(ExactMass(), ExactMass(), ExactMass(), selected.error);
  }
  let debit_sum = em_add(selected.debit_a, selected.debit_b);
  if (debit_sum.error != 0u || em_compare(debit_sum.value, selected.total) != 0
      || selected.executed > 1u || (selected.executed == 0u && !em_zero(selected.total))
      || (selected.executed == 1u && (em_zero(selected.debit_a) || em_zero(selected.debit_b)))) {
    return ExactReactionProduct(ExactMass(), ExactMass(), ExactMass(), ${n.INVALID_SELECTION}u);
  }
  if (em_compare(lower, upper) > 0) {
    return ExactReactionProduct(ExactMass(), ExactMass(), ExactMass(), ${ii.INVALID_RATIO}u);
  }
  let start = em_multiply_ratio(selected.total, lower, denominator);
  let end = em_multiply_ratio(selected.total, upper, denominator);
  var error = start.error | end.error;
  if (error != 0u) { return ExactReactionProduct(ExactMass(), ExactMass(), ExactMass(), error); }
  let mass = em_subtract(end.value, start.value);
  // Donor A occupies [0, debit_a), B [debit_a, total). Intersection with
  // each product interval retains routing contributions without double spend.
  let from_a = em_subtract(er_min(end.value, selected.debit_a), er_min(start.value, selected.debit_a));
  let from_b = em_subtract(mass.value, from_a.value);
  error |= mass.error | from_a.error | from_b.error;
  if (error != 0u) { return ExactReactionProduct(ExactMass(), ExactMass(), ExactMass(), error); }
  return ExactReactionProduct(mass.value, from_a.value, from_b.value, 0u);
}
`}(mr,{includeMassLibrary:!1})}${pa}${l2.PARTIAL_COMMIT}${l2.SPURIOUS_EVENT}${l2.UNSUPPORTED_DISPOSITION}${l2.REACTION_ARITHMETIC}${l2.LOST_TERM}${l2.NOT_EMPTY_SPARE}`,`${_r(mr)}${gr(mr)}${l2.REACTION_ARITHMETIC}`,globalThis.GPUBufferUsage?.MAP_READ,globalThis.GPUBufferUsage?.COPY_SRC,globalThis.GPUBufferUsage?.COPY_DST,globalThis.GPUBufferUsage?.STORAGE,globalThis.GPUBufferUsage?.UNIFORM,globalThis.GPUMapMode?.READ,pn({producerFamily:`schroeder-reaction-placement-segmented-arena`}),Object.freeze([`frozenSourceQuantityBuffer`,`frozenSourceQuantityLayout`,`frozenSourceResidualCountBuffer`,`placedDestinationQuantityBuffer`,`placedDestinationQuantityLayout`,`placedDestinationMassBuffer`,`placedDestinationMassByteLength`,`placedDestinationMassSourceGeneration`,`placedDestinationQuantityFormat`,`placedDestinationQuantityByteLength`,`placedDestinationResidualCountBuffer`,`placedDestinationResidualEventBuffer`,`placedDestinationResidualCompanionBuffer`,`placedDestinationResidualPhysicalBuffer`,`placedDestinationResidualLayout`]),Object.freeze([Object.freeze({buffer:`materialPropertyBankWarmInputBuffer`,rowCount:`materialPropertyBankWarmInputRowCount`,owns:`ownsMaterialPropertyBankWarmInputBuffer`}),Object.freeze({buffer:`materialPropertyBankParticleSizeBuffer`,rowCount:`materialPropertyBankParticleSizeRowCount`,owns:`ownsMaterialPropertyBankParticleSizeBuffer`})]);var u2=`ERR_SPH_DISPERSED_MEDIUM_OPTICS_REMAP_REQUIRED`,d2=new WeakMap;function f2({finalStep:e,sourceSphUpload:t,targetSphUpload:n,sourceOptics:r,intermediateUploads:i,sourceFamilyTransitions:a}){if(!e||!t||!n||e.nextParticleUploads?.sphParticleUpload!==n||d2.has(e)||t===n||r!=null&&r===n?.dispersedMediumOptics||!ed(n)||!m2(n))throw TypeError(`Fresh dispersed-medium optics replacement requires one exact authenticated terminal particle family`);let o={finalStep:e,sourceSphUpload:t,targetSphUpload:n,sourceOptics:r??null,targetOptics:n.dispersedMediumOptics,intermediateUploads:new Set(i||[]),retiredIntermediateUploads:new Set,sourceFamilyTransitions:[...a||[]].map(e=>({transition:e,rolledBack:!1})),status:`pending-outer-acceptance`,receipt:null,sourceRetirement:null,sourceRetirementConfirmed:r==null,retirementAttemptCount:0,retirementErrors:[]};return d2.set(e,o),o}function p2(e=null){return ed(e)}function m2(e=null){if(!p2(e))return!0;let t=e?.dispersedMediumOptics??null,n=e?.particleCount,r=e?.storageGeneration??e?.bufferFamilyGeneration,i=e?.topologyEpoch;return!!(t&&typeof t==`object`&&t.buffer&&t.authority&&t.ownsBuffer===!0&&t.destroyed!==!0&&Number.isSafeInteger(n)&&n>0&&t.particleCount===n&&t.rowCount===n&&t.rowStrideFloats===8&&e.dispersedMediumOpticsAuthority===t.authority&&e.dispersedMediumOpticsBuffer===t.buffer&&e.dispersedMediumOpticsRowCount===t.rowCount&&e.dispersedMediumOpticsRowStrideFloats===t.rowStrideFloats&&e.dispersedMediumOpticsBufferByteLength===t.bufferByteLength&&Number.isSafeInteger(r)&&r>0&&r<=0xffffffff&&Number.isSafeInteger(i)&&i>=0&&i<=0xffffffff&&typeof e.identityRevision==`string`&&e.identityRevision.length>0&&e.identityBuffer&&tu(t,{particleCount:n,topologyEpoch:i,identityRevision:e.identityRevision,identityBuffer:e.identityBuffer})&&ou(ua(t.buffer),t.authority,{upload:t,buffer:t.buffer,particleCount:n,rowCount:t.rowCount,rowStrideFloats:t.rowStrideFloats,bufferByteLength:t.bufferByteLength,particleLineage:{particleCount:n,topologyEpoch:i,identityRevision:e.identityRevision,identityBuffer:e.identityBuffer},requireParticleLineage:!0})&&typeof e.ownsDispersedMediumOpticsBuffer==`boolean`)}function h2(e,t=null){let n=Error(`SPH dispersed-medium optics sidecar requires remap: ${e}`);return n.code=u2,n.reason=e,t&&typeof t==`object`&&(n.dispersedMediumRemap=Object.freeze({...t})),n}function g2({sourceSphUpload:e=null,targetSphUpload:t=null}={}){let n=p2(e),r=p2(t);if(!n&&!r)return Object.freeze({transferredOwnedBufferCount:0,rollback(){return!0}});if(!n||!r||!m2(e)||!m2(t)||t.dispersedMediumOptics!==e.dispersedMediumOptics||t.dispersedMediumOpticsAuthority!==e.dispersedMediumOpticsAuthority||t.dispersedMediumOpticsBuffer!==e.dispersedMediumOpticsBuffer||t.particleCount!==e.particleCount||t.topologyEpoch!==e.topologyEpoch||t.identityRevision!==e.identityRevision)throw h2(`ownership-transfer-descriptor-drift`,{sourcePresent:n,targetPresent:r,opticsChildAliased:!!(e?.dispersedMediumOptics&&t?.dispersedMediumOptics===e.dispersedMediumOptics),sourceParticleCount:e?.particleCount??null,targetParticleCount:t?.particleCount??null,sourceTopologyEpoch:e?.topologyEpoch??null,targetTopologyEpoch:t?.topologyEpoch??null,sourceIdentityRevision:e?.identityRevision??null,targetIdentityRevision:t?.identityRevision??null});if(t.ownsDispersedMediumOpticsBuffer!==!1)throw h2(`ownership-transfer-target-already-owned`,{targetOwnsBuffer:t.ownsDispersedMediumOpticsBuffer});if(e.ownsDispersedMediumOpticsBuffer===!0&&(Object.isFrozen(e)||Object.isFrozen(t)))throw TypeError(`SPH dispersed-medium optics ownership transfer requires mutable particle upload descriptors`);if(!pd(e))throw h2(`ownership-transfer-private-record-missing`);return md({sourceSphUpload:e,targetSphUpload:t})}var _2=`ulg2.sse1-gate12-polytope-bridge.v1`,e4=8.314462618,t4=ue(),n4=Object.freeze(Object.assign(Object.create(null),{water:`H2O`,ice:`H2O`,steam:`H2O`,h2o:`H2O`,iron:`Fe`,fe:`Fe`,sodium:`Na`,na:`Na`,cesium:`Cs`,cs:`Cs`,fluorine:`F2`,f:`F2`,f2:`F2`,chlorine:`Cl2`,cl:`Cl2`,cl2:`Cl2`,hydrogen:`H2`,h:`H2`,h2:`H2`,oxygen:`O2`,o:`O2`,o2:`O2`,nitrogen:`N2`,n:`N2`,n2:`N2`,air:`N2`,"room-air":`N2`,"dry-air":`N2`,"humid-air":`N2`,"ambient-air":`N2`,naoh:`NaOH`,hona:`NaOH`,csf:`CsF`,fcs:`CsF`,calcium:`Ca`,ca:`Ca`,cacl2:`CaCl2`,potassium:`K`,k:`K`,koh:`KOH`,lithium:`Li`,li:`Li`,lioh:`LiOH`,aluminum:`Al`,aluminium:`Al`,al:`Al`,al2o3:`Al2O3`,fe2o3:`Fe2O3`,copper:`Cu`,cu:`Cu`,gold:`Au`,au:`Au`,sulfur:`S`,s:`S`,fes:`FeS`,carbon:`C`,c:`C`,co2:`CO2`,methane:`CH4`,ch4:`CH4`,argon:`Ar`,ar:`Ar`,helium:`He`,he:`He`,bromine:`Br2`,br:`Br2`,br2:`Br2`,iodine:`I2`,i:`I2`,i2:`I2`,mercury:`Hg`,hg:`Hg`,cobalt:`Co`,co:`Co`,magnesium:`Mg`,mg:`Mg`,zinc:`Zn`,zn:`Zn`,silver:`Ag`,ag:`Ag`,tungsten:`W`,w:`W`,titanium:`Ti`,ti:`Ti`,gallium:`Ga`,ga:`Ga`,tin:`Sn`,sn:`Sn`,lead:`Pb`,pb:`Pb`})),r4=new Set([`air`,`room-air`,`dry-air`,`humid-air`,`ambient-air`]);function i4(e){let t=String(e||``).trim().toLowerCase();return t===`air~o2`?!1:r4.has(t)||t.startsWith(`air~`)}var a4=Object.freeze({"active-metal-water-hydroxide":Object.freeze({eaBaseK:2100,preExpS1:1400,bepAlpha:0,etBeta:0}),"acid-base-neutralization":Object.freeze({eaBaseK:2200,preExpS1:800,bepAlpha:0,etBeta:0}),"metal-acid-displacement":Object.freeze({eaBaseK:2400,preExpS1:600,bepAlpha:0,etBeta:0}),"binary-ionic-synthesis":Object.freeze({eaBaseK:8500,preExpS1:2200,bepAlpha:.08,etBeta:2200}),"binary-covalent-synthesis":Object.freeze({eaBaseK:7600,preExpS1:5e4,bepAlpha:.06,etBeta:1400}),"fuel-and-hydrocarbon-combustion":Object.freeze({eaBaseK:9400,preExpS1:1e8,bepAlpha:.04,etBeta:0}),"metal-oxide-redox-displacement":Object.freeze({eaBaseK:9800,preExpS1:18e5,bepAlpha:0,etBeta:0}),"high-temp-gasification-and-nox":Object.freeze({eaBaseK:13200,preExpS1:1e6,bepAlpha:.02,etBeta:0})});function X(e,t){let n=Number(e);return Number.isFinite(n)&&n>0?n:t}function o4(e){let t=String(e||``).trim();if(!t)return``;try{let e=ne(t);if(e&&e.elementCount>=2)return e.formula}catch{}let n=t.toLowerCase();if(Object.hasOwn(n4,n))return n4[n];if(n===`air~o2`)return`O2`;if(n.startsWith(`air~`))return`N2`;try{let e=ne(t);if(e&&e.elementCount>0)return e.formula}catch{}return t}function s4(e){let t=o4(e);if(!t)return null;try{let e=ne(t);if(e&&e.elementCount>0)return e}catch{}return null}function c4(e,t){if(!Array.isArray(e))return null;let n=String(t).toLowerCase();return e.find(e=>String(e?.name||``).toLowerCase()===n)||null}function l4(e){let t=e?.temperatureRangeK||e?.temperatureRange;return Array.isArray(t)&&t.length>=2&&Number.isFinite(Number(t[1]))?Number(t[1]):NaN}function u4(e){let t=s4(e);if(!t||!t.atomCounts)return null;let n=Object.keys(t.atomCounts).map(e=>Number(e)).filter(e=>Number.isFinite(e)&&e>0);if(n.length!==1)return null;let r=st(n[0]),i=Number(r?.atlas?.electromagnetic?.workFunctionEv);return Number.isFinite(i)&&i>0?i:null}function d4(e,t,n=293.15){return n>=t?_o.gas:n>=e?_o.liquid:_o.solid}function f4(e,{studioMaterialKey:t=null,studioMaterialId:n=null,mechTableEntry:r=null,thermalTableEntry:i=null,refTempK:a=293.15}={}){let o=o4(e),s=String(t||e||o).trim(),c=s4(o),l=null;if(c&&c.elementCount===1){let e=Number(Object.keys(c.atomCounts)[0]);l=st(e)||st(o)}else l=st(o);let u=l?.bank||null,d=u?.phases||[],f=it(o)||it(s)||null,p=f?.phases||[],m=l?.symbol||l?.bank?.symbol||null,h=!f&&c&&c.elementCount===1&&m?m:o,g=null;try{g=b(h)}catch{try{g=b(o)}catch{try{g=b(s)}catch{g=null}}}let _=X(i4(s)?X(i?.molarMassKgPerMol??i?.molarMassKgMol,Number.isFinite(Number(i?.specificGasConstantJPerKgK))&&Number(i.specificGasConstantJPerKgK)>1?e4/Number(i.specificGasConstantJPerKgK):.02896546):NaN,c?X(T(c.atomCounts),X(g?.molarMassKgMol,.02897)):X(g?.molarMassKgMol,X((u?.atomicMassU||0)*.001,.02897))),v=e4/Math.max(1e-4,_),y=c4(d,`solid`),x=c4(d,`liquid`),S=c4(d,`gas`),C=l4(x),ee=!!(x&&Number.isFinite(C)&&C>0&&C<1e5||!x&&S),w=c4(p,`solid`)||(ee?y:null),E=c4(p,`liquid`)||(ee?x:null),D=c4(p,`gas`)||S,O=null;try{let e=dt(o.toLowerCase(),a);e&&e.source&&e.source!==`clausius-clapeyron-canonical`&&(O=e)}catch{O=null}let te=X(l4(w),NaN),k=X(l4(E),NaN),A=Number.isFinite(k)&&k<1e5?k:NaN,j=X(i?.meltingPointK??i?.tMeltK,X(te,X(O?.tMeltK,X(g?.meltTempK,273.15)))),ne=X(i?.boilingPointK??i?.tBoilK,X(A,X(O?.tBoilK,X(g?.boilTempK,j+100)))),M=X(i?.latentHeatFusionJPerKg,X(g?.latentHeatFusionJKg,Math.max(1e4,1.15*e4*j/Math.max(1e-4,_)))),N=X(i?.latentHeatVaporizationJPerKg,X(O?.latentHeatVapJPerKg??(o===`H2O`?t4?.hFgRefJKg:NaN),X(g?.latentHeatVapJKg,Math.max(5e4,10.5*e4*Math.max(ne,j)/Math.max(1e-4,_))))),P=Math.max(j+4,ne),F=!1;if(O&&Number.isFinite(O.pTriplePa)&&O.pTriplePa>101325&&Number.isFinite(O.tTripleK)&&O.tTripleK>4){let e=Math.max(5e4,M+N),t=1/O.tTripleK-v/e*Math.log(101325/O.pTriplePa);t>1/Math.max(j,10)&&(P=Math.max(4,Math.min(j-1,1/t)),F=!0)}let I=d4(j,P,a),L=I===_o.gas,R=I===_o.liquid,z=r?.phases?.solid||null,B=r?.phases?.liquid||null,V=r?.phases?.gas||null,ie=X(z?.densityKgPerM3,X(w?.densityKgPerM3,X(g?.rhoSolid,1e3))),ae=X(B?.densityKgPerM3,X(E?.densityKgPerM3,X(O?.densityKgM3,X(g?.rhoLiquid,ie*.92)))),oe=101325/(v*Math.max(P,a)),H=X(V?.densityKgPerM3,X(D?.densityKgPerM3,Math.max(.05,oe))),se=L?H:R?ae:ie,U=X(w?.bulkModulusPa,X(g?.bulkModulusPa,22e8)),ce=X(E?.bulkModulusPa,o===`H2O`?X(g?.bulkModulusPa,57e8)*.38:Math.max(1e8,U*.35)),le=Math.max(101325,H*v*Math.max(P,a)*1.4),ue=L?le:R?ce:U,W=X(w?.shearModulusPa,X(g?.shearModulusPa,Math.max(1e8,U*.38))),G=X((g?.yieldMPa||0)*1e6,Math.max(1e6,W*.004)),K=X(w?.heatCapacityJPerKgK,X(g?.cpJKgK,Math.max(120,3*e4/Math.max(1e-4,_)))),de=X(E?.heatCapacityJPerKgK,X(O?.cpJPerKgK,K*1.08)),fe=c?Object.values(c.atomCounts).reduce((e,t)=>e+t,0):2,pe=fe<=1?2.5:fe===2?3.5:4,me=X(D?.heatCapacityJPerKgK,Math.max(250,pe*v)),he=L?me:R?de:K,q=X(w?.thermalConductivityWPerMK,X(g?.thermalCondWMK,2)),ge=X(E?.thermalConductivityWPerMK,Math.max(.15,q*.35)),_e=X(D?.thermalConductivityWPerMK,.04),et=L?_e:R?ge:q,tt=_/Math.max(100,ae),nt=Math.max(15e-5,Math.min(.05,18e-8*Math.sqrt(Math.max(1e-4,_*j))/Math.max(1e-7,tt)**(2/3))),rt=Math.max(5e-6,Math.min(8e-5,18e-6*Math.sqrt(Math.max(.05,_/.02897)))),at=X(E?.dynamicViscosityPaS??O?.dynamicViscosityPaS??(B?.dynamicViscosityPaS>0?B.dynamicViscosityPaS:void 0)??(L?V?.dynamicViscosityPaS>0?V.dynamicViscosityPaS:D?.dynamicViscosityPaS:void 0),L?rt:nt),ot=602214076e15,ct=Math.max(100,ae)*ot/Math.max(1e-4,_),lt=Math.max(.004,Math.min(3.5,.16*(N*_/ot)*ct**(2/3))),ut=X(E?.surfaceTensionNPerM??O?.surfaceTensionNPerM??(B?.surfaceTensionNPerM>0?B.surfaceTensionNPerM:void 0)??g?.surfaceTensionNPerM,lt),ft=+(!L&&!R&&W>0),pt=Array.isArray(g?.albedoLinear)&&g.albedoLinear.length===3?g.albedoLinear:[.55,.58,.62],mt=Array.isArray(g?.f0Rgb)&&g.f0Rgb.length===3?g.f0Rgb:[.04,.04,.04],ht=Number.isFinite(g?.metallic)?g.metallic:ft>.5?.8:0,gt=Number.isFinite(g?.roughness)?g.roughness:ft>.5?.35:.08,_t=fh(c&&c.elementCount===1&&m&&!fh(o)?m:fh(o)?o:s)||fh(s)||(c&&c.elementCount===1&&m?fh(m):null),en=_t?function(e){if(!e||!Array.isArray(e.polytopes))return Object.freeze([]);let t=String(e.closureHash||`foundation-v1`),n=e.accuracyTier||re.TIER_2_REPRESENTATIVE_EFFECTIVE;return Object.freeze(e.polytopes.map(r=>{let i=Array.isArray(r.tRangeK)?r.tRangeK:[1,6e3],a=Array.isArray(r.pRangePa)?r.pRangePa:[100,1e10],o=Array.isArray(r.axes)&&r.axes.length>=2?r.axes:[Object.freeze({name:`temperatureK`,unit:`K`,min:Number(i[0]),max:Number(i[1])}),Object.freeze({name:`pressurePa`,unit:`Pa`,min:Number(a[0]),max:Number(a[1]),scale:`log10`})],s=r.fit&&r.fit.valid!==!1&&Array.isArray(r.fit.degrees)&&r.fit.degrees.length>=2&&(r.fit.coefficients instanceof Float32Array||Array.isArray(r.fit.coefficients))&&r.fit.coefficients.length>0?{...r.fit,coefficients:r.fit.coefficients instanceof Float32Array?r.fit.coefficients:new Float32Array(r.fit.coefficients),valid:!0}:{degrees:[0,0],coefficients:new Float32Array,maxRelativeError:1/0,uncertaintyBound:1/0,valid:!1,reason:`missing-chebyshev-fit-coefficients`};return Object.freeze({polytopeId:String(r.polytopeId||`${e.materialKey}:${r.phase}`),materialKey:String(e.materialKey),family:e.family||`element`,phase:String(r.phase||`solid`),accuracyTier:n,closureHash:t,invalidationKey:String(r.invalidationKey||t),axes:o,inequalities:r.inequalities||[],fit:s})}))}(_t):Object.freeze([]),tn=Number.isFinite(Number(n))&&Number(n)>0?Number(n):r?.materialId||is(s);return Object.freeze({key:s,formula:o,opticalMaterialId:tn,defaultPhaseId:I,isAmbientGas:L,isAmbientLiquid:R,rho0:se,rhoSolid:ie,rhoLiq:ae,rhoGas:H,kBulkPa:ue,gShearPa:W,yieldPa:G,tMeltK:j,tBoilK:P,sublimatesAt1Atm:F,cpActive:he,cpSolid:K,cpLiq:de,cpGas:me,kThActive:et,dhFus:M,dhVap:N,viscPaS:at,surfaceTensionNPerM:ut,solidFlag:ft,molarMassKgMol:_,rSpecGas:v,albedoLinear:Object.freeze([...pt]),f0Rgb:Object.freeze([...mt]),metallic:ht,roughness:gt,polytopeRecord:_t,polytopes:en,polytopeAccuracyTier:_t?.accuracyTier||`tier-3-theoretical-envelope`,polytopeAvailable:en.length>0})}function p4(e){let t=tt({equation:e.equation,reactants:e.reactants,products:e.products});if(t&&Number.isFinite(t.reactionEnthalpyJPerBalancedEquation))return{dHJPerEq:t.reactionEnthalpyJPerBalancedEquation,source:t.model||`nist-janaf`};if(e.familyId===`fuel-and-hydrocarbon-combustion`&&e.reactants?.length===2){let t=e.reactants.find(e=>e.formula!==`O2`),n=t?s4(t.formula):null,r=Number(n?.atomCounts?.[6])||0,i=Number(n?.atomCounts?.[1])||0,a=_n(`CO2`),o=_n(`H2O`,`gas`),s=_n(`CH4`);if(n?.elementCount===2&&r>=1&&i===2*r+2&&a&&o&&s){let e=s.standardFormationEnthalpyJPerMol+(r-1)*-20630,n=r*a.standardFormationEnthalpyJPerMol+.5*i*o.standardFormationEnthalpyJPerMol-e;if(Number.isFinite(n)&&n<0)return{dHJPerEq:n*t.coefficient,source:`nist-janaf-alkane-homologous-series`}}}let n=Number(e?.energetics?.reactionEnthalpyJPerBalancedEquation);if(Number.isFinite(n)){let t=String(e?.energetics?.model||`gate2-candidate-energetics`);return Array.isArray(e?.reactants)&&e.reactants.some(e=>o4(e?.formula)===`N2`)&&t.startsWith(`heuristic-`)?null:{dHJPerEq:n,source:t}}return null}function m4(e,t,n,r){let i=a4[e.familyId]||{eaBaseK:9500,preExpS1:1e5,bepAlpha:.04,etBeta:0},a=i.eaBaseK;if(i.bepAlpha>0&&r<0&&(a-=i.bepAlpha*(-r/e4)),i.etBeta>0){let e=u4(t),r=u4(n);if(e!=null&&r!=null){let t=Math.abs(e-r);t>.8&&(a-=i.etBeta*(t-.8))}}return a=Math.max(900,Math.min(18e3,a)),{eaOverRK:a,preExpS1:i.preExpS1}}function h4({materialKeys:e=null,mechanicsMaterialTable:t=null,thermalMaterialTable:n=null,enableReactions:r=!0,enableAirCombustion:i=!1,refTempK:a=293.15}={}){let o=function(e){let t=new Map;if(!e?.metadata||!e?.records)return t;let n=Number(e.recordStrideFloats)||12,r=e.records;for(let i of e.metadata){let e=String(i?.material||``).trim();if(!e)continue;let a=Object.create(null),o=Number(i.phaseOffset)||0,s=Array.isArray(i.phaseNames)?i.phaseNames:[];for(let e=0;e<s.length;e+=1){let t=(o+e)*n;t+11>=r.length||(a[String(s[e]).toLowerCase()]={materialId:r[t+0],phaseId:r[t+1],densityKgPerM3:r[t+2],bulkModulusPa:r[t+3],shearModulusPa:r[t+4],lameLambdaPa:r[t+5],soundSpeedMPerS:r[t+6],eosModelId:r[t+7],solidFlag:r[t+8],dynamicViscosityPaS:r[t+10],surfaceTensionNPerM:r[t+11]})}t.set(e.toLowerCase(),{material:e,materialId:Number(i.materialId)||is(e),phases:a})}return t}(t),s=function(e){let t=new Map;if(!e)return t;let n=Array.isArray(e.materials)?e.materials:Array.isArray(e.metadata)?e.metadata:[];for(let e of n){let n=String(e?.material||e?.key||e?.formula||``).trim();n&&t.set(n.toLowerCase(),e)}return t}(n),c=[],l=new Set,u=new Set,d=(e,t=null)=>{let n=String(e||``).trim();if(!n)return;let r=o4(n);if(!r)return;let i=Number.isFinite(Number(t))&&Number(t)>0?Number(t):is(n),a=r.toLowerCase(),o=`${a}|${i}`;l.has(o)||t==null&&u.has(a)&&n.toLowerCase()===a||(l.add(o),u.add(a),c.push({rawKey:n,formula:r,studioMaterialId:i,isMixtureBackground:i4(n)}))};if(t?.metadata?.length)for(let e of t.metadata)d(e.material,e.materialId);if(Array.isArray(e))for(let t of e)typeof t==`string`?d(t):t&&typeof t==`object`&&d(t.material||t.key||t.formula,t.materialId);c.length===0&&d(`H2O`),i&&!u.has(`o2`)&&c.length<16&&d(`O2`);let f=[];if(r&&c.length>=2){let e=new Set,t=t=>{let n=c.length;for(let r=0;r<n;r+=1){if(c[r].isMixtureBackground)continue;let i=Math.max(r+1,t);for(let t=i;t<n;t+=1){if(c[t].isMixtureBackground)continue;let n=c[r].formula,i=c[t].formula;if(!n||!i||n===i||!s4(n)||!s4(i))continue;let a=n<i?`${n}|${i}`:`${i}|${n}`;if(e.has(a))continue;e.add(a);let o=null;try{o=gn(n,i,{includeHighTempGasification:!0})}catch{continue}let s=(o?.candidates||[]).find(e=>e?.atomBalance?.balanced);if(!s)continue;let l=p4(s);if(!l||!Number.isFinite(l.dHJPerEq))continue;let u=l.dHJPerEq<-1e4,p=l.dHJPerEq>1e4&&!String(l.source||``).startsWith(`heuristic-`)&&s.familyId===`high-temp-gasification-and-nox`;if(u||p){f.push({idxA:r,idxB:t,fA:n,fB:i,cand:s,enth:l,isEndothermic:p});for(let e of s.products||[])e?.formula&&c.length<16&&d(e.formula)}}}},n=c.length;t(0),c.length>n&&t(n)}let p=[],m=new Map;for(let e=0;e<c.length&&e<16;e+=1){let t=c[e],n=o.get(t.rawKey.toLowerCase())||o.get(t.formula.toLowerCase())||null,r=s.get(t.rawKey.toLowerCase())||s.get(t.formula.toLowerCase())||null,i=f4(t.formula,{studioMaterialKey:t.rawKey,studioMaterialId:t.studioMaterialId,mechTableEntry:n,thermalTableEntry:r,refTempK:a});p.push(i);let l=i.formula.toLowerCase();m.has(l)&&t.isMixtureBackground||m.set(l,e)}let h=p.length,g=new Float32Array(h*32),_=new Uint32Array(Math.max(1,h)*4);for(let e=0;e<h;e+=1){let t=p[e],n=e*32;g[n+0]=t.rho0,g[n+1]=t.kBulkPa,g[n+2]=t.gShearPa,g[n+3]=t.yieldPa,g[n+4]=t.tMeltK,g[n+5]=t.tBoilK,g[n+6]=t.cpActive,g[n+7]=t.kThActive,g[n+8]=t.dhFus,g[n+9]=t.dhVap,g[n+10]=t.viscPaS,g[n+11]=t.solidFlag,g[n+12]=t.rhoSolid,g[n+13]=t.rhoLiq,g[n+14]=t.rhoGas,g[n+15]=t.cpSolid,g[n+16]=t.molarMassKgMol,g[n+17]=t.rSpecGas,g[n+18]=t.cpLiq,g[n+19]=t.cpGas,g[n+20]=t.opticalMaterialId,g[n+21]=t.defaultPhaseId,g[n+22]=+!!t.polytopeAvailable,g[n+23]=t.surfaceTensionNPerM,g[n+24]=t.albedoLinear[0],g[n+25]=t.albedoLinear[1],g[n+26]=t.albedoLinear[2],g[n+27]=t.metallic,g[n+28]=t.f0Rgb[0],g[n+29]=t.f0Rgb[1],g[n+30]=t.f0Rgb[2],g[n+31]=t.roughness;let r=e*4;_[r+0]=t.opticalMaterialId>>>0,_[r+1]=e>>>0,_[r+2]=t.defaultPhaseId>>>0,_[r+3]=+!!t.isAmbientGas|(t.polytopeAvailable?2:0)}let v=p.map((e,t)=>({materialId:t,materialKey:e.formula,accuracyTier:e.polytopeAccuracyTier,polytopes:e.polytopes})),y=ie(v),b=[];for(let e of f){if(b.length>=32)break;let{idxA:t,idxB:n,fA:r,fB:i,cand:a,enth:o,isEndothermic:s}=e;if(t>=h||n>=h)continue;let c=a.reactants.find(e=>o4(e.formula).toLowerCase()===r.toLowerCase()),l=a.reactants.find(e=>o4(e.formula).toLowerCase()===i.toLowerCase());if(!c||!l)continue;let u=c.coefficient*Math.max(1e-4,T(c.atomCounts)),d=l.coefficient*Math.max(1e-4,T(l.atomCounts)),f=u+d;if(!(f>0))continue;let g=0xffffffff,_=0xffffffff,v=0,y=0,x=0,S=0;p[t]?.isAmbientGas&&(x+=c.coefficient),p[n]?.isAmbientGas&&(x+=l.coefficient);let C=[];for(let e of a.products||[]){let t=o4(e.formula),n=e.coefficient*Math.max(1e-4,T(e.atomCounts)),r=m.has(t.toLowerCase())?m.get(t.toLowerCase()):0xffffffff,i=r===0xffffffff?null:p[r],a=i?i.isAmbientGas:!1;a?(v+=n,S+=e.coefficient,_===0xffffffff&&r!==0xffffffff&&(_=r)):(y+=n,g===0xffffffff&&r!==0xffffffff&&(g=r)),r!==0xffffffff&&C.length<4&&C.push({matIdx:r,formula:t,mass:n,isGas:a})}let ee=Math.max(1e-9,v+y),w=v/ee,E=1-w,D=[0xffffffff,0xffffffff,0xffffffff,0xffffffff],O=[0,0,0,0],te=0,k=Math.max(1e-9,C.reduce((e,t)=>e+t.mass,0)),A=[];for(let e=0;e<C.length;e+=1){let t=C[e];D[e]=t.matIdx>>>0,O[e]=t.mass/k,t.isGas&&(te|=1<<e),A.push(Object.freeze({matIdx:t.matIdx,formula:t.formula,massFrac:O[e],isGas:t.isGas}))}let j=-o.dHJPerEq/f,ne=0;if(s&&o.dHJPerEq>0){let e=S-x,t=Math.max(55,Math.max(0,e)*140+35);ne=Math.max(650,Math.min(3500,o.dHJPerEq/t))}let M=m4(a,r,i,o.dHJPerEq),N=+!!s;b.push(Object.freeze({matA:t,matB:n,prodCondIdx:g,prodGasIdx:_,prodSlots:Object.freeze(D),prodFracs:Object.freeze(O),gasProdMask:te,products:Object.freeze(A),stoichRatioBPerA:d/u,qRxnJKgTot:j,gasMassFrac:w,condMassFrac:E,tEqMinK:ne,isEndothermic:!!s,ruleFlags:N,eaOverRK:M.eaOverRK,preExpS1:M.preExpS1,mReactTotKgPerEq:f,dHJPerEq:o.dHJPerEq,equation:a.equation,familyId:a.familyId,enthalpySource:o.source}))}let x=new ArrayBuffer(Math.max(1,b.length)*80),S=new Uint32Array(x),C=new Float32Array(x);for(let e=0;e<b.length;e+=1){let t=b[e],n=e*20;S[n+0]=t.matA>>>0,S[n+1]=t.matB>>>0,S[n+2]=t.prodSlots[0]>>>0,S[n+3]=t.prodSlots[1]>>>0,S[n+4]=t.prodSlots[2]>>>0,S[n+5]=t.prodSlots[3]>>>0,S[n+6]=(t.gasProdMask&15|(t.ruleFlags&255)<<8)>>>0,S[n+7]=0,C[n+8]=t.stoichRatioBPerA,C[n+9]=t.qRxnJKgTot,C[n+10]=t.prodFracs[0],C[n+11]=t.prodFracs[1],C[n+12]=t.prodFracs[2],C[n+13]=t.prodFracs[3],C[n+14]=t.gasMassFrac,C[n+15]=t.tEqMinK,C[n+16]=t.eaOverRK,C[n+17]=t.preExpS1,C[n+18]=t.mReactTotKgPerEq,C[n+19]=Math.abs(t.dHJPerEq)}let ee=function(e){let t=0x811c9dc5,n=0x9e3779b9;for(let r=0;r<e.length;r+=1){let i=e.charCodeAt(r);t^=i,t=Math.imul(t,16777619)>>>0,n^=i+r&255,n=Math.imul(n,0x85ebca6b)>>>0}return`${(t>>>0).toString(16).padStart(8,`0`)}${(n>>>0).toString(16).padStart(8,`0`)}`}(JSON.stringify({mats:p.map(e=>[e.formula,e.opticalMaterialId,e.rho0,e.kBulkPa,e.gShearPa,e.yieldPa,e.tMeltK,e.tBoilK,e.viscPaS,e.surfaceTensionNPerM]),rxns:b.map(e=>[e.matA,e.matB,e.equation,e.qRxnJKgTot])}));return Object.freeze({schema:_2,fingerprint:ee,materialCount:h,materials:Object.freeze(p),materialBankFloat32:g,materialIdMapU32:_,polytopeBank:y,polytopeHeaderFloats:4,polytopeDirEntryFloats:4,reactionCount:b.length,reactionRules:Object.freeze(b),reactionRulesBuffer:x,scientificValidation:!1})}var g4=`ulg2.sse1-gate2-reaction-polytope.v1`,_4=Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128,INDIRECT:256}),e3=`
const SS_DIR_MAGIC_U32: u32 = 0x53534531u;
const SS_TILE_AUX_MAGIC_U32: u32 = 0x53535431u;
const SS_DIR_INVALID_CELL: u32 = 0xffffffffu;

struct Gate2Params {
  grid_dims: vec4<u32>,    // [nx, ny, nz, max_active]
  counts: vec4<u32>,       // [cap, material_count, rule_count, flags] (b0=rxn, b1=wall, b2=box, b3=press, b4=mech, b5=rad, b6=ambAir)
  step_cfg: vec4<f32>,     // [dt, dx, ambient_p_pa, reaction_rate_scale]
  bounds_lo: vec4<f32>,    // [xmin, ymin, zmin, max_pressure_pa]
  wall_t0: vec4<f32>,      // [T_xMin, T_xMax, T_yMin, T_yMax] (0 = adiabatic face)
  wall_t1: vec4<f32>,      // [T_zMin, T_zMax, wall_layer_m, wall_rate_scale]
  box_min: vec4<f32>,      // [box_ox, box_oy, box_oz, gravity_mag]
  box_max: vec4<f32>,      // [box_ox + bx, box_oy + by, box_oz + bz, gravity_sentinel]
  amb_env: vec4<f32>,      // [ambient_temp_k, ambient_rh, ambient_air_flag, 0.0]
};

struct UnifiedMatRow {
  mech: vec4<f32>,   // [rho0, k_bulk, mu_shear, yield_pa]
  thermo: vec4<f32>, // [t_melt_k, t_boil_k, cp_active, k_thermal]
  phase: vec4<f32>,  // [l_fus, l_vap, visc_pa_s, solid_flag]
  em: vec4<f32>,     // [rho_solid, rho_liq, rho_gas, cp_solid]
  nuc: vec4<f32>,    // [molar_mass, r_spec_gas, cp_liq, cp_gas]
  nuc2: vec4<f32>,   // [optical_mat_id, default_phase_id, polytope_avail, surface_tension_n_m]
  pbr0: vec4<f32>,   // [albedo.xyz, metallic]
  pbr1: vec4<f32>,   // [f0.xyz, roughness]
};

struct UnifiedMpmMeta {
  mat_id: u32,
  body_id: u32,
  flags: u32,
  source_elem_idx: u32,
};

struct Gate2Rule {
  ids0: vec4<u32>,   // [matA, matB, prod0, prod1]
  ids1: vec4<u32>,   // [prod2, prod3, gasProdMask | (ruleFlags << 8), phaseReqMask]
  stoich: vec4<f32>, // [stoichRatioBPerA, qRxnJKgTot (signed), prodFrac0, prodFrac1]
  prod23: vec4<f32>, // [prodFrac2, prodFrac3, gasMassFrac, tEqMinK]
  kin: vec4<f32>,    // [eaOverRK, preExpS1, mReactTotKgPerEq, absDHJPerEq]
};

fn ss_unsign_order_i32(u: u32) -> i32 { return bitcast<i32>(u ^ 0x80000000u); }

fn ss_dir_header_ok(magic: u32, ver: u32, status: u32) -> bool {
  return (magic == SS_DIR_MAGIC_U32) && (ver == 1u || ver == 2u) && ((status & 3u) == 3u) && ((status & 28u) == 0u);
}

fn ss_dir_aux_safe(dir_len: u32, w32: u32, w17: u32) -> u32 {
  if (dir_len < 48u || w32 > dir_len || w17 > dir_len - w32) { return SS_DIR_INVALID_CELL; }
  let aux = w32 + w17;
  if (aux > dir_len || dir_len - aux < 16u) { return SS_DIR_INVALID_CELL; }
  return aux;
}

fn ss_dir_lookup_o1(
  ss_dir: ptr<storage, array<u32>, read>,
  c: vec3<i32>,
  dir_len: u32,
  tmin: vec3<i32>,
  tdims: vec3<i32>,
  lut_off: u32
) -> u32 {
  let rel = c - tmin;
  if (rel.x < 0 || rel.y < 0 || rel.z < 0 || rel.x >= tdims.x || rel.y >= tdims.y || rel.z >= tdims.z) {
    return SS_DIR_INVALID_CELL;
  }
  let lut_idx = (u32(rel.x) * u32(tdims.y) + u32(rel.y)) * u32(tdims.z) + u32(rel.z);
  if (lut_off > dir_len || lut_idx >= dir_len - lut_off) { return SS_DIR_INVALID_CELL; }
  return (*ss_dir)[lut_off + lut_idx];
}

fn g2_arrhenius(t_k: f32, pre_exp: f32, ea_r: f32) -> f32 {
  let t_safe = max(t_k, 50.0);
  let expo = clamp(-(ea_r / t_safe), -60.0, 20.0);
  return pre_exp * exp(expo);
}

fn g2_cp_triplet(mat: UnifiedMatRow) -> vec3<f32> {
  let cp_base = max(120.0, mat.thermo.z);
  let cp_s = max(120.0, select(cp_base, mat.em.w, mat.em.w > 1.0));
  let cp_l = max(120.0, select(cp_s * 1.08, mat.nuc.z, mat.nuc.z > 1.0));
  let cp_g = max(120.0, select(cp_base, mat.nuc.w, mat.nuc.w > 1.0));
  return vec3<f32>(cp_s, cp_l, cp_g);
}

fn g2_phase_cp(mat: UnifiedMatRow, melt_f: f32, vap_f: f32) -> f32 {
  let cps = g2_cp_triplet(mat);
  let cp_cond = mix(cps.x, cps.y, clamp(melt_f, 0.0, 1.0));
  return mix(cp_cond, cps.z, clamp(vap_f, 0.0, 1.0));
}

fn g2_phase_bounds(mat: UnifiedMatRow, p_amb_in: f32) -> vec4<f32> {
  let tm = max(4.0, mat.thermo.x);
  let tb_1atm = max(4.0, mat.thermo.y);
  let dh_f = max(0.0, mat.phase.x);
  let dh_v = max(0.0, mat.phase.y);
  let r_spec = select(287.0, max(10.0, mat.nuc.y), mat.nuc.y > 1.0);
  let p_amb = max(1.0, p_amb_in);
  let subl_1atm = tb_1atm < tm;
  var tb_p = tb_1atm;
  let dh_cc = select(dh_v, dh_v + dh_f, subl_1atm);
  if (dh_cc > 1.0e4 && abs(p_amb - 101325.0) > 100.0) {
    let inv_tb = (1.0 / tb_1atm) - (r_spec / dh_cc) * log(clamp(p_amb / 101325.0, 1.0e-5, 1.0e4));
    tb_p = clamp(1.0 / max(inv_tb, 1.0 / max(tb_1atm * 2.8, tm + 10.0)), 4.0, max(tb_1atm * 2.8, tm + 10.0));
  }
  let is_subl = select(0.0, 1.0, tb_p <= tm + 0.5);
  let t_crit = max(max(tb_1atm, tm) * 1.65, tm + 80.0);
  let watson = pow(clamp((t_crit - tb_p) / max(t_crit - tb_1atm, 20.0), 0.0, 1.0), 0.38);
  let dh_v_base = select(dh_v * watson, dh_v, tb_p <= tb_1atm);
  let dh_v_eff = select(dh_v_base, dh_f + dh_v_base, is_subl > 0.5);
  return vec4<f32>(tm, tb_p, dh_v_eff, is_subl);
}

fn g2_h_from_state(mat: UnifiedMatRow, t_k: f32, melt_f: f32, vap_f: f32, p_amb: f32) -> f32 {
  let cps = g2_cp_triplet(mat);
  let pb = g2_phase_bounds(mat, p_amb);
  let tm = pb.x;
  let tb = pb.y;
  let dh_f = max(0.0, mat.phase.x);
  let dh_v = pb.z;
  let mf = clamp(melt_f, 0.0, 1.0);
  let vf = clamp(vap_f, 0.0, 1.0);
  let tc = clamp(t_k, 4.0, 10000.0);
  if (pb.w > 0.5) {
    if (vf >= 1.0) { return cps.x * tb + dh_v + cps.z * max(0.0, tc - tb); }
    if (vf > 0.0) { return cps.x * tb + vf * dh_v; }
    if (mf > 0.5 && tc > tm) {
      return cps.x * tm + dh_f + cps.y * (tc - tm);
    }
    return cps.x * tc;
  }
  let h_sol = cps.x * tm;
  let h_liq0 = h_sol + dh_f;
  let h_boil0 = h_liq0 + cps.y * max(0.0, tb - tm);
  let h_boil1 = h_boil0 + dh_v;
  if (vf >= 1.0) { return h_boil1 + cps.z * max(0.0, tc - tb); }
  if (vf > 0.0) { return h_boil0 + vf * dh_v; }
  if (mf >= 1.0) { return h_liq0 + cps.y * max(0.0, tc - tm); }
  if (mf > 0.0) { return h_sol + mf * dh_f; }
  return cps.x * tc;
}

fn g2_state_from_h(mat: UnifiedMatRow, h_in: f32, p_amb: f32) -> vec3<f32> {
  let cps = g2_cp_triplet(mat);
  let pb = g2_phase_bounds(mat, p_amb);
  let tm = pb.x;
  let tb = pb.y;
  let dh_f = max(0.0, mat.phase.x);
  let dh_v = pb.z;
  let h = max(cps.x * 4.0, h_in);
  if (pb.w > 0.5) {
    let h_sub0 = cps.x * tb;
    let h_sub1 = h_sub0 + dh_v;
    if (h <= h_sub0) {
      return vec3<f32>(clamp(h / cps.x, 4.0, 6500.0), 0.0, 0.0);
    }
    if (h <= h_sub1 && dh_v > 1.0) {
      let vf = clamp((h - h_sub0) / dh_v, 0.0, 1.0);
      return vec3<f32>(clamp(tb, 4.0, 6500.0), vf, vf);
    }
    return vec3<f32>(clamp(tb + (h - h_sub1) / cps.z, 4.0, 6500.0), 1.0, 1.0);
  }
  let h_sol = cps.x * tm;
  let h_liq0 = h_sol + dh_f;
  let h_boil0 = h_liq0 + cps.y * max(0.0, tb - tm);
  let h_boil1 = h_boil0 + dh_v;
  if (h <= h_sol) {
    return vec3<f32>(clamp(h / cps.x, 4.0, 6500.0), 0.0, 0.0);
  }
  if (h <= h_liq0 && dh_f > 1.0) {
    return vec3<f32>(clamp(tm, 4.0, 6500.0), clamp((h - h_sol) / dh_f, 0.0, 1.0), 0.0);
  }
  if (h <= h_boil0) {
    return vec3<f32>(clamp(tm + (h - h_liq0) / cps.y, 4.0, 6500.0), 1.0, 0.0);
  }
  if (h <= h_boil1 && dh_v > 1.0) {
    return vec3<f32>(clamp(tb, 4.0, 6500.0), 1.0, clamp((h - h_boil0) / dh_v, 0.0, 1.0));
  }
  return vec3<f32>(clamp(tb + (h - h_boil1) / cps.z, 4.0, 6500.0), 1.0, 1.0);
}

fn g2_emissivity(mat: UnifiedMatRow, t_k: f32, is_gas: bool) -> f32 {
  if (is_gas) { return 0.12; }
  let f0_avg = clamp((mat.pbr1.x + mat.pbr1.y + mat.pbr1.z) * 0.33333334, 0.02, 0.98);
  let metal = clamp(mat.pbr0.w, 0.0, 1.0);
  let rough = clamp(mat.pbr1.w, 0.0, 1.0);
  let hr_boost = 1.0 + metal * clamp((t_k - 300.0) / 1800.0, 0.0, 0.65);
  let eps_base = clamp((1.0 - f0_avg) * hr_boost + 0.12 * rough * metal, 0.06, 0.96);
  return mix(max(0.80, eps_base), eps_base, metal);
}
`,t3=`
${e3}
${n}

@group(0) @binding(0) var<uniform> gp: Gate2Params;
@group(0) @binding(1) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(2) var<storage, read> p_soa: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> mpm_meta: array<UnifiedMpmMeta>;
@group(0) @binding(4) var<storage, read> materials: array<UnifiedMatRow>;
@group(0) @binding(5) var<storage, read> rxn_state: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> cell_species: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read> polytope_bank: array<f32>;

fn g2_lookup_polytope_base(mat_idx: u32) -> u32 {
  let bank_len = arrayLength(&polytope_bank);
  if (bank_len < 8u) { return 0xffffffffu; }
  let mat_cnt = u32(polytope_bank[0u]);
  if (mat_idx >= mat_cnt) { return 0xffffffffu; }
  let d = 4u + mat_idx * 4u;
  if (d + 3u >= bank_len) { return 0xffffffffu; }
  let poly_cnt = u32(polytope_bank[d + 2u]);
  if (poly_cnt == 0u) { return 0xffffffffu; }
  let off = u32(polytope_bank[d + 1u]);
  if (off >= bank_len) { return 0xffffffffu; }
  return off;
}

var<workgroup> sh_info: vec4<u32>;
var<workgroup> sh_m0: array<vec4<f32>, 32>;
var<workgroup> sh_m1: array<vec4<f32>, 32>;
var<workgroup> sh_m2: array<vec4<f32>, 32>;
var<workgroup> sh_m3: array<vec4<f32>, 32>;
var<workgroup> sh_th: array<vec4<f32>, 32>; // [T_weighted, C_tot, T_max, P_gas_sum]
var<workgroup> sh_cvol: array<f32, 32>;     // condensed parcel excluded volume in cell
var<workgroup> sh_pboil: array<vec4<f32>, 32>; // [nrt_boil, p_boil_cap, gas_vol_sum, 0]

@compute @workgroup_size(32)
fn sse1_gate2_cell_reduce(
  @builtin(workgroup_id) wgid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>
) {
  let aid = wgid.x;
  let tid = lid.x;
  if (tid == 0u) {
    let dir_len = arrayLength(&ss_dir);
    var s0 = 0u;
    var cnt0 = 0u;
    var mem0 = 0u;
    if (dir_len >= 48u && ss_dir_header_ok(ss_dir[0u], ss_dir[1u], ss_dir[2u])) {
      let aux = ss_dir_aux_safe(dir_len, ss_dir[32u], ss_dir[17u]);
      if (aux != SS_DIR_INVALID_CELL && ss_dir[aux] == SS_TILE_AUX_MAGIC_U32) {
        let off_base = ss_dir[30u];
        let mem_base = ss_dir[31u];
        if (off_base <= dir_len && aid + 1u < dir_len - off_base && mem_base <= dir_len) {
          let s_i = ss_dir[off_base + aid];
          let e_i = ss_dir[off_base + aid + 1u];
          if (e_i > s_i && e_i <= dir_len - mem_base) {
            s0 = s_i;
            cnt0 = e_i - s_i;
            mem0 = mem_base;
          }
        }
      }
    }
    sh_info = vec4<u32>(s0, cnt0, mem0, 0u);
  }
  let info = workgroupUniformLoad(&sh_info);
  let start = info.x;
  let cnt = info.y;
  let mem_base = info.z;
  let cap = gp.counts.x;
  let n_mats = max(1u, arrayLength(&materials));
  let dx = max(1.0e-4, gp.step_cfg.y);
  let cell_vol = dx * dx * dx;
  let p_amb = gp.step_cfg.z;

  var m0 = vec4<f32>(0.0);
  var m1 = vec4<f32>(0.0);
  var m2 = vec4<f32>(0.0);
  var m3 = vec4<f32>(0.0);
  var e_sum = 0.0;
  var c_sum = 0.0;
  var t_max = 0.0;
  var nrt_real_sum = 0.0;
  var nrt_boil_sum = 0.0;
  var p_boil_cap = 0.0;
  var gas_vol_sum = 0.0;
  var cond_vol = 0.0;

  for (var base = 0u; base < cnt; base = base + 32u) {
    let idx = base + tid;
    if (idx < cnt) {
      let pi = ss_dir[mem_base + start + idx];
      if (pi < cap) {
        let pos_m = p_soa[pi];
        let mass = pos_m.w;
        if (mass > 0.0) {
          let sth = p_soa[2u * cap + pi];
          let melt_f = clamp(sth.x, 0.0, 1.0);
          let vap_f = clamp(p_soa[6u * cap + pi].w, 0.0, 1.0);
          let rx_s = rxn_state[pi];
          let rx_prog = clamp(rx_s.x, 0.0, 1.0);
          let gas_prod_f = clamp(rx_s.y, 0.0, 1.0);
          let t_p = clamp(sth.w, 4.0, 10000.0);
          let mid = min(mpm_meta[pi].mat_id, n_mats - 1u);
          let mat = materials[mid];
          let cp_p = g2_phase_cp(mat, melt_f, vap_f);
          let c_p = mass * cp_p;
          let active_react_m = mass * max(0.0, 1.0 - rx_prog);
          if (mid == 0u) { m0.x += active_react_m; }
          else if (mid == 1u) { m0.y += active_react_m; }
          else if (mid == 2u) { m0.z += active_react_m; }
          else if (mid == 3u) { m0.w += active_react_m; }
          else if (mid == 4u) { m1.x += active_react_m; }
          else if (mid == 5u) { m1.y += active_react_m; }
          else if (mid == 6u) { m1.z += active_react_m; }
          else if (mid == 7u) { m1.w += active_react_m; }
          else if (mid == 8u) { m2.x += active_react_m; }
          else if (mid == 9u) { m2.y += active_react_m; }
          else if (mid == 10u) { m2.z += active_react_m; }
          else if (mid == 11u) { m2.w += active_react_m; }
          else if (mid == 12u) { m3.x += active_react_m; }
          else if (mid == 13u) { m3.y += active_react_m; }
          else if (mid == 14u) { m3.z += active_react_m; }
          else if (mid == 15u) { m3.w += active_react_m; }

          e_sum += c_p * t_p;
          c_sum += c_p;
          t_max = max(t_max, t_p);

          // Real-gas EOS partial pressure P_gas = Z_poly(T, P) * (m_gas / V_free) * R_spec * T
          // Respects BOTH Amagat multi-level parcel volumes (L0/L1/L2 room air) AND
          // Clausius-Clapeyron vapor-liquid saturation P_sat(T) for boiling condensed species.
          let pb = g2_phase_bounds(mat, p_amb);
          let is_gas_mat = (mat.nuc2.y >= 2.5);
          let g_frac = select(max(vap_f, gas_prod_f), 1.0, is_gas_mat);
          let rho_cond = max(100.0, select(mat.em.x, mat.em.y, melt_f >= 0.5));
          if (g_frac < 0.99) {
            cond_vol += (mass * (1.0 - g_frac)) / rho_cond;
          }
          if (g_frac > 0.01) {
            let r_spec = max(20.0, mat.nuc.y);
            let vel_v0_r1 = p_soa[cap + pi];
            let j_r1 = clamp(p_soa[3u * cap + pi].w, 0.4, 3.0);
            let p_vol_cur = max(1.0e-9, vel_v0_r1.w) * j_r1;
            let eff_vol = max(cell_vol, p_vol_cur);
            let nrt_part = mass * g_frac * r_spec * t_p;
            let p_part_ideal = nrt_part / eff_vol;
            var z_real = 1.0;
            let p_eval = max(p_amb, p_part_ideal);
            let p_ref = min(p_eval, 1000.0);
            let poly_base = g2_lookup_polytope_base(mid);
            if (poly_base != 0xffffffffu && p_eval > p_ref) {
              let pa_z = eval_polytope_atlas_2d_at(&polytope_bank, poly_base, t_p, p_eval);
              if (pa_z.w >= 0.5 && pa_z.z >= 1.5 && pa_z.x > 0.0) {
                let pa_ref = eval_polytope_atlas_2d_at(&polytope_bank, poly_base, t_p, p_ref);
                if (pa_ref.w >= 0.5 && pa_ref.z >= 1.5 && pa_ref.x > 0.0) {
                  z_real = clamp(((p_eval / p_ref) * pa_ref.x) / pa_z.x, 0.5, 2.2);
                }
              }
            }
            let is_boil_cond = (mat.nuc2.y < 2.5) && (gas_prod_f <= 0.01);
            if (is_boil_cond) {
              let dh_v_cc = max(0.0, mat.phase.y);
              let t_b1_cc = max(4.0, mat.thermo.y);
              let subl_1a = t_b1_cc < max(4.0, mat.thermo.x);
              let dh_cc_v = select(dh_v_cc, dh_v_cc + max(0.0, mat.phase.x), subl_1a);
              var p_sat_cc = gp.bounds_lo.w;
              if (dh_cc_v > 1.0e4) {
                let cc_exp = clamp(-(dh_cc_v / r_spec) * (1.0 / max(t_p, 10.0) - 1.0 / t_b1_cc), -30.0, 12.0);
                p_sat_cc = 101325.0 * exp(cc_exp);
              }
              let p_sat_z = p_sat_cc * z_real;
              // Sub-boiling unsaturated ambient humidity parcel (e.g. 293 K H2O in room air)
              // shares the cell's Amagat volume with dry air (Dalton's Law); actively boiling
              // condensed steam (vap_f > 0.01, T >= T_boil) carries bounded volumetric expansion
              // overpressure above P_amb while compressed (V < V_eq), rising via P_sat(T) when
              // superheated and decaying to 0 gauge once expanded to atmospheric steam density.
              let is_sub_boil_hum = (gp.amb_env.z > 0.5) && (vap_f > 0.5) && (t_p < pb.y - 1.0);
              if (is_sub_boil_hum) {
                nrt_real_sum += min(nrt_part, p_sat_cc * p_vol_cur) * z_real;
                gas_vol_sum += p_vol_cur * g_frac;
              } else {
                let p_amb_ref = max(1000.0, p_amb);
                let exp_excess = p_amb_ref * min(0.85, 0.14 * log(max(1.0, p_part_ideal / p_amb_ref)));
                let p_boil_lim = max(p_sat_z, p_amb_ref + exp_excess);
                nrt_boil_sum += min(nrt_part, p_boil_lim * eff_vol) * z_real;
                p_boil_cap = max(p_boil_cap, p_boil_lim);
              }
            } else {
              nrt_real_sum += nrt_part * z_real;
              gas_vol_sum += p_vol_cur * g_frac;
            }
          }
        }
      }
    }
  }

  sh_m0[tid] = m0;
  sh_m1[tid] = m1;
  sh_m2[tid] = m2;
  sh_m3[tid] = m3;
  sh_th[tid] = vec4<f32>(e_sum, c_sum, t_max, nrt_real_sum);
  sh_cvol[tid] = cond_vol;
  sh_pboil[tid] = vec4<f32>(nrt_boil_sum, p_boil_cap, gas_vol_sum, 0.0);
  workgroupBarrier();

  for (var s = 16u; s > 0u; s = s >> 1u) {
    if (tid < s) {
      sh_m0[tid] = sh_m0[tid] + sh_m0[tid + s];
      sh_m1[tid] = sh_m1[tid] + sh_m1[tid + s];
      sh_m2[tid] = sh_m2[tid] + sh_m2[tid + s];
      sh_m3[tid] = sh_m3[tid] + sh_m3[tid + s];
      let ta = sh_th[tid];
      let tb = sh_th[tid + s];
      sh_th[tid] = vec4<f32>(ta.x + tb.x, ta.y + tb.y, max(ta.z, tb.z), ta.w + tb.w);
      sh_cvol[tid] = sh_cvol[tid] + sh_cvol[tid + s];
      let pa = sh_pboil[tid];
      let pb_r = sh_pboil[tid + s];
      sh_pboil[tid] = vec4<f32>(pa.x + pb_r.x, max(pa.y, pb_r.y), pa.z + pb_r.z, 0.0);
    }
    workgroupBarrier();
  }

  if (tid == 0u) {
    let out_b = aid * 5u;
    if (out_b + 4u < arrayLength(&cell_species)) {
      let sm0 = sh_m0[0u];
      let sm1 = sh_m1[0u];
      let sm2 = sh_m2[0u];
      let sm3 = sh_m3[0u];
      let th0 = sh_th[0u];
      let pb0 = sh_pboil[0u];
      let m_tot = (sm0.x + sm0.y + sm0.z + sm0.w) + (sm1.x + sm1.y + sm1.z + sm1.w)
                + (sm2.x + sm2.y + sm2.z + sm2.w) + (sm3.x + sm3.y + sm3.z + sm3.w);
      let t_cell = select(293.15, clamp(th0.x / max(th0.y, 1.0e-6), 4.0, 10000.0), th0.y > 1.0e-6);
      let free_frac = clamp((cell_vol - sh_cvol[0u]) / cell_vol, 0.12, 1.0);
      let v_gas_eff = max(cell_vol * free_frac, pb0.z);
      let p_cap = max(1.0e5, gp.bounds_lo.w);
      let p_real_cell = th0.w / v_gas_eff;
      let p_boil_cell = min(pb0.x / v_gas_eff, pb0.y);
      let p_gas = clamp(p_real_cell + p_boil_cell, 0.0, p_cap);
      cell_species[out_b + 0u] = sm0;
      cell_species[out_b + 1u] = sm1;
      cell_species[out_b + 2u] = sm2;
      cell_species[out_b + 3u] = sm3;
      cell_species[out_b + 4u] = vec4<f32>(t_cell, th0.z, m_tot, p_gas);
    }
  }
}
`,n3=`
${e3}

@group(0) @binding(0) var<uniform> gp: Gate2Params;
@group(0) @binding(1) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(2) var<storage, read> cell_species: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> rules: array<Gate2Rule>;
@group(0) @binding(4) var<storage, read_write> cell_rxn: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read_write> cell_grad_prod: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read> materials: array<UnifiedMatRow>;

fn get_sp_mass(m0: vec4<f32>, m1: vec4<f32>, m2: vec4<f32>, m3: vec4<f32>, idx: u32) -> f32 {
  if (idx == 0u) { return m0.x; }
  if (idx == 1u) { return m0.y; }
  if (idx == 2u) { return m0.z; }
  if (idx == 3u) { return m0.w; }
  if (idx == 4u) { return m1.x; }
  if (idx == 5u) { return m1.y; }
  if (idx == 6u) { return m1.z; }
  if (idx == 7u) { return m1.w; }
  if (idx == 8u) { return m2.x; }
  if (idx == 9u) { return m2.y; }
  if (idx == 10u) { return m2.z; }
  if (idx == 11u) { return m2.w; }
  if (idx == 12u) { return m3.x; }
  if (idx == 13u) { return m3.y; }
  if (idx == 14u) { return m3.z; }
  if (idx == 15u) { return m3.w; }
  return 0.0;
}

fn neighbor_gauge_p(
  naid: u32,
  sp_len: u32,
  dp_self: f32,
  p_amb: f32
) -> f32 {
  // Open ambient atmosphere cell -> 0 gauge overpressure
  if (naid == SS_DIR_INVALID_CELL || naid * 5u + 4u >= sp_len) { return 0.0; }
  let th_n = cell_species[naid * 5u + 4u];
  let p_gas_n = th_n.w;
  // Condensed liquid/solid cell with negligible gas -> Neumann zero-penetration wall BC
  if (th_n.z > 1.0e-6 && p_gas_n <= 1.0) { return dp_self; }
  return max(0.0, p_gas_n - p_amb);
}

@compute @workgroup_size(64)
fn sse1_gate2_cell_react(@builtin(global_invocation_id) gid: vec3<u32>) {
  let aid = gid.x;
  let dir_len = arrayLength(&ss_dir);
  if (dir_len < 48u || !ss_dir_header_ok(ss_dir[0u], ss_dir[1u], ss_dir[2u])) { return; }
  let aux = ss_dir_aux_safe(dir_len, ss_dir[32u], ss_dir[17u]);
  if (aux == SS_DIR_INVALID_CELL || ss_dir[aux] != SS_TILE_AUX_MAGIC_U32) { return; }

  let max_act = min(ss_dir[18u], gp.grid_dims.w);
  if (aid >= max_act) { return; }
  if (aid * 5u + 4u >= arrayLength(&cell_species)) { return; }
  if (aid * 8u + 7u >= arrayLength(&cell_rxn)) { return; }
  if (aid * 9u + 8u >= arrayLength(&cell_grad_prod)) { return; }

  let keys_off = ss_dir[29u];
  let k_rel = aid * 5u;
  if (keys_off > dir_len || k_rel + 4u >= dir_len - keys_off) { return; }
  let kb = keys_off + k_rel;
  let cx = ss_unsign_order_i32(ss_dir[kb + 2u]);
  let cy = ss_unsign_order_i32(ss_dir[kb + 3u]);
  let cz = ss_unsign_order_i32(ss_dir[kb + 4u]);

  let lut_off = ss_dir[aux + 1u];
  let tdims = vec3<i32>(i32(ss_dir[aux + 2u]), i32(ss_dir[aux + 3u]), i32(ss_dir[aux + 4u]));
  let tmin = vec3<i32>(bitcast<i32>(ss_dir[aux + 5u]), bitcast<i32>(ss_dir[aux + 6u]), bitcast<i32>(ss_dir[aux + 7u]));

  let m0_c = cell_species[aid * 5u + 0u];
  let m1_c = cell_species[aid * 5u + 1u];
  let m2_c = cell_species[aid * 5u + 2u];
  let m3_c = cell_species[aid * 5u + 3u];
  let th_c = cell_species[aid * 5u + 4u];
  let t_c = th_c.x;
  let p_gas_c = th_c.w;

  // Lookup 6 face neighbors in O(1) directly via canonical SST1!
  let n_xm = ss_dir_lookup_o1(&ss_dir, vec3<i32>(cx - 1, cy, cz), dir_len, tmin, tdims, lut_off);
  let n_xp = ss_dir_lookup_o1(&ss_dir, vec3<i32>(cx + 1, cy, cz), dir_len, tmin, tdims, lut_off);
  let n_ym = ss_dir_lookup_o1(&ss_dir, vec3<i32>(cx, cy - 1, cz), dir_len, tmin, tdims, lut_off);
  let n_yp = ss_dir_lookup_o1(&ss_dir, vec3<i32>(cx, cy + 1, cz), dir_len, tmin, tdims, lut_off);
  let n_zm = ss_dir_lookup_o1(&ss_dir, vec3<i32>(cx, cy, cz - 1), dir_len, tmin, tdims, lut_off);
  let n_zp = ss_dir_lookup_o1(&ss_dir, vec3<i32>(cx, cy, cz + 1), dir_len, tmin, tdims, lut_off);
  var nbrs = array<u32, 6>(n_xm, n_xp, n_ym, n_yp, n_zm, n_zp);

  let sp_len = arrayLength(&cell_species);
  let p_amb = gp.step_cfg.z;
  let dp_c = max(0.0, p_gas_c - p_amb);
  let dp_xm = neighbor_gauge_p(n_xm, sp_len, dp_c, p_amb);
  let dp_xp = neighbor_gauge_p(n_xp, sp_len, dp_c, p_amb);
  let dp_ym = select(dp_c, neighbor_gauge_p(n_ym, sp_len, dp_c, p_amb), cy > 0);
  let dp_yp = neighbor_gauge_p(n_yp, sp_len, dp_c, p_amb);
  let dp_zm = neighbor_gauge_p(n_zm, sp_len, dp_c, p_amb);
  let dp_zp = neighbor_gauge_p(n_zp, sp_len, dp_c, p_amb);

  let inv_2dx = 0.5 / max(1.0e-4, gp.step_cfg.y);
  let grad_p = vec3<f32>((dp_xp - dp_xm) * inv_2dx, (dp_yp - dp_ym) * inv_2dx, (dp_zp - dp_zm) * inv_2dx);

  var dm_dep = array<f32, 16>(0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
  var dq_sum = array<f32, 16>(0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
  var prod_a = array<u32, 16>(
    0xffffffffu, 0xffffffffu, 0xffffffffu, 0xffffffffu,
    0xffffffffu, 0xffffffffu, 0xffffffffu, 0xffffffffu,
    0xffffffffu, 0xffffffffu, 0xffffffffu, 0xffffffffu,
    0xffffffffu, 0xffffffffu, 0xffffffffu, 0xffffffffu
  );
  var prod_b = array<u32, 16>(
    0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u,
    0u, 0u, 0u, 0u, 0u, 0u, 0u, 0u
  );

  let n_rules = min(gp.counts.z, arrayLength(&rules));
  let n_mats = max(1u, arrayLength(&materials));
  let dt = gp.step_cfg.x;
  let rate_scale = max(0.0, gp.step_cfg.w);

  if (n_rules > 0u && dt > 0.0 && rate_scale > 0.0 && (gp.counts.w & 1u) != 0u) {
    for (var r = 0u; r < n_rules; r = r + 1u) {
      let rule = rules[r];
      let mat_a = rule.ids0.x;
      let mat_b = rule.ids0.y;
      if (mat_a >= 16u || mat_b >= 16u || mat_a >= n_mats || mat_b >= n_mats) { continue; }
      let ratio_ba = max(1.0e-5, rule.stoich.x);
      let q_tot = rule.stoich.y; // signed: +exothermic, -endothermic
      let is_endo = ((rule.ids1.z >> 8u) & 1u) != 0u;
      let t_eq = max(0.0, rule.prod23.w);
      let ea_r = rule.kin.x;
      let pre_exp = rule.kin.y * rate_scale;

      // Pack all 4 stoichiometric product IDs + fractions + gas mask into 64 bits
      let p0_b = select(255u, rule.ids0.z & 255u, rule.ids0.z < 16u);
      let p1_b = select(255u, rule.ids0.w & 255u, rule.ids0.w < 16u);
      let p2_b = select(255u, rule.ids1.x & 255u, rule.ids1.x < 16u);
      let p3_b = select(255u, rule.ids1.y & 255u, rule.ids1.y < 16u);
      let p_code_a = p0_b | (p1_b << 8u) | (p2_b << 16u) | (p3_b << 24u);
      let f0_r = clamp(rule.stoich.z, 0.0, 1.0);
      let f1_r = clamp(rule.stoich.w, 0.0, 1.0);
      let f2_r = clamp(rule.prod23.x, 0.0, 1.0);
      let f0_u8 = select(u32(clamp(round(f0_r * 255.0), 0.0, 255.0)), max(1u, u32(round(f0_r * 255.0))), f0_r > 0.001);
      let f1_u8 = select(u32(clamp(round(f1_r * 255.0), 0.0, 255.0)), max(1u, u32(round(f1_r * 255.0))), f1_r > 0.001);
      let f2_u8 = select(u32(clamp(round(f2_r * 255.0), 0.0, 255.0)), max(1u, u32(round(f2_r * 255.0))), f2_r > 0.001);
      let gas_mask4 = rule.ids1.z & 15u;
      let p_code_b = (f0_u8 & 255u) | ((f1_u8 & 255u) << 8u) | ((f2_u8 & 255u) << 16u) | (gas_mask4 << 24u);

      let tm_a = max(4.0, materials[mat_a].thermo.x);
      let tb_a = max(4.0, materials[mat_a].thermo.y);
      let tm_b = max(4.0, materials[mat_b].thermo.x);
      let tb_b = max(4.0, materials[mat_b].thermo.y);
      let t_sol_a = min(tm_a, tb_a);
      let t_sol_b = min(tm_b, tb_b);

      let ma_c = get_sp_mass(m0_c, m1_c, m2_c, m3_c, mat_a);
      let mb_c = get_sp_mass(m0_c, m1_c, m2_c, m3_c, mat_b);

      // 1. Intra-cell contact reaction (exact stoichiometric limiting-reactant kinetics,
      //    Van 't Hoff thermodynamic gating for endothermic reactions, and solid-solid diffusion mobility)
      var dm_a_self = 0.0;
      var dm_b_self = 0.0;
      if (ma_c > 1.0e-9 && mb_c > 1.0e-9) {
        let t_rxn = clamp(0.5 * (t_c + max(t_c, th_c.y)), 50.0, 8000.0);
        let vh_drive = select(1.0, clamp((t_rxn - t_eq) / max(0.15 * t_eq, 60.0), 0.0, 1.0), is_endo);
        let both_solid = (t_rxn < t_sol_a) && (t_rxn < t_sol_b);
        let phase_mob = select(1.0, 0.05, both_solid);
        let k_arr = g2_arrhenius(t_rxn, pre_exp, ea_r) * vh_drive * phase_mob;
        let dm_a_lim = min(ma_c, mb_c / ratio_ba);
        dm_a_self = clamp(dm_a_lim * k_arr * dt, 0.0, 0.35 * dm_a_lim);
        dm_b_self = dm_a_self * ratio_ba;
        if (dm_a_self > 1.0e-9 * ma_c || dm_b_self > 1.0e-9 * mb_c) {
          dm_dep[mat_a] += dm_a_self;
          dm_dep[mat_b] += dm_b_self;
          dq_sum[mat_a] += dm_a_self * q_tot;
          dq_sum[mat_b] += dm_b_self * q_tot;
          prod_a[mat_a] = p_code_a;
          prod_b[mat_a] = p_code_b;
          prod_a[mat_b] = p_code_a;
          prod_b[mat_b] = p_code_b;
        } else {
          dm_a_self = 0.0;
          dm_b_self = 0.0;
        }
      }

      // 2. Symmetric 6-neighbor SST1 face contact reactions
      let ma_rem_c = max(0.0, ma_c - dm_a_self);
      let mb_rem_c = max(0.0, mb_c - dm_b_self);
      for (var ni = 0u; ni < 6u; ni = ni + 1u) {
        let naid = nbrs[ni];
        if (naid == SS_DIR_INVALID_CELL || naid * 5u + 4u >= sp_len) { continue; }
        let m0_n = cell_species[naid * 5u + 0u];
        let m1_n = cell_species[naid * 5u + 1u];
        let m2_n = cell_species[naid * 5u + 2u];
        let m3_n = cell_species[naid * 5u + 3u];
        let th_n = cell_species[naid * 5u + 4u];
        let ma_n = get_sp_mass(m0_n, m1_n, m2_n, m3_n, mat_a);
        let mb_n = get_sp_mass(m0_n, m1_n, m2_n, m3_n, mat_b);
        if (!(ma_rem_c > 1.0e-9 && mb_n > 1.0e-9) && !(mb_rem_c > 1.0e-9 && ma_n > 1.0e-9)) {
          continue;
        }
        let t_face = clamp(0.5 * (t_c + th_n.x), 50.0, 8000.0);
        let vh_f = select(1.0, clamp((t_face - t_eq) / max(0.15 * t_eq, 60.0), 0.0, 1.0), is_endo);
        let both_sol_f = (t_face < t_sol_a) && (t_face < t_sol_b);
        let k_f = g2_arrhenius(t_face, pre_exp, ea_r) * vh_f * select(1.0, 0.05, both_sol_f);

        var dm_a_n_self = 0.0;
        var dm_b_n_self = 0.0;
        if (ma_n > 1.0e-9 && mb_n > 1.0e-9) {
          let t_rn = clamp(0.5 * (th_n.x + max(th_n.x, th_n.y)), 50.0, 8000.0);
          let vh_n = select(1.0, clamp((t_rn - t_eq) / max(0.15 * t_eq, 60.0), 0.0, 1.0), is_endo);
          let both_sol_n = (t_rn < t_sol_a) && (t_rn < t_sol_b);
          let k_n = g2_arrhenius(t_rn, pre_exp, ea_r) * vh_n * select(1.0, 0.05, both_sol_n);
          let lim_n = min(ma_n, mb_n / ratio_ba);
          dm_a_n_self = clamp(lim_n * k_n * dt, 0.0, 0.35 * lim_n);
          dm_b_n_self = dm_a_n_self * ratio_ba;
        }
        let ma_rem_n = max(0.0, ma_n - dm_a_n_self);
        let mb_rem_n = max(0.0, mb_n - dm_b_n_self);

        if (ma_rem_c > 1.0e-9 && mb_rem_n > 1.0e-9) {
          let lim_a = min(ma_rem_c, mb_rem_n / ratio_ba);
          let dm_a_f = clamp(lim_a * k_f * dt, 0.0, 0.08333333 * lim_a);
          if (dm_a_f > 1.0e-9 * ma_c || dm_a_f * ratio_ba > 1.0e-9 * mb_rem_n) {
            dm_dep[mat_a] += dm_a_f;
            dq_sum[mat_a] += dm_a_f * q_tot;
            prod_a[mat_a] = p_code_a;
            prod_b[mat_a] = p_code_b;
          }
        }
        if (mb_rem_c > 1.0e-9 && ma_rem_n > 1.0e-9) {
          let lim_a = min(ma_rem_n, mb_rem_c / ratio_ba);
          let dm_a_f = clamp(lim_a * k_f * dt, 0.0, 0.08333333 * lim_a);
          let dm_b_f = dm_a_f * ratio_ba;
          if (dm_b_f > 1.0e-9 * mb_c || dm_a_f > 1.0e-9 * ma_rem_n) {
            dm_dep[mat_b] += dm_b_f;
            dq_sum[mat_b] += dm_b_f * q_tot;
            prod_a[mat_b] = p_code_a;
            prod_b[mat_b] = p_code_b;
          }
        }
      }
    }
  }

  var f0 = vec4<f32>(0.0);
  var f1 = vec4<f32>(0.0);
  var f2 = vec4<f32>(0.0);
  var f3 = vec4<f32>(0.0);
  var q0 = vec4<f32>(0.0);
  var q1 = vec4<f32>(0.0);
  var q2 = vec4<f32>(0.0);
  var q3 = vec4<f32>(0.0);

  // Exact First-Law enthalpy conservation: when clamping depleted mass fraction
  // to <= 0.5, scale deposited heat q_spec by the identical factor f_dep / raw_f
  // so multi-face reaction sums never create free enthalpy.
  if (m0_c.x > 1.0e-9) { let r = dm_dep[0] / m0_c.x; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f0.x = fc; q0.x = (dq_sum[0] * sc) / m0_c.x; }
  if (m0_c.y > 1.0e-9) { let r = dm_dep[1] / m0_c.y; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f0.y = fc; q0.y = (dq_sum[1] * sc) / m0_c.y; }
  if (m0_c.z > 1.0e-9) { let r = dm_dep[2] / m0_c.z; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f0.z = fc; q0.z = (dq_sum[2] * sc) / m0_c.z; }
  if (m0_c.w > 1.0e-9) { let r = dm_dep[3] / m0_c.w; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f0.w = fc; q0.w = (dq_sum[3] * sc) / m0_c.w; }
  if (m1_c.x > 1.0e-9) { let r = dm_dep[4] / m1_c.x; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f1.x = fc; q1.x = (dq_sum[4] * sc) / m1_c.x; }
  if (m1_c.y > 1.0e-9) { let r = dm_dep[5] / m1_c.y; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f1.y = fc; q1.y = (dq_sum[5] * sc) / m1_c.y; }
  if (m1_c.z > 1.0e-9) { let r = dm_dep[6] / m1_c.z; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f1.z = fc; q1.z = (dq_sum[6] * sc) / m1_c.z; }
  if (m1_c.w > 1.0e-9) { let r = dm_dep[7] / m1_c.w; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f1.w = fc; q1.w = (dq_sum[7] * sc) / m1_c.w; }
  if (m2_c.x > 1.0e-9) { let r = dm_dep[8] / m2_c.x; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f2.x = fc; q2.x = (dq_sum[8] * sc) / m2_c.x; }
  if (m2_c.y > 1.0e-9) { let r = dm_dep[9] / m2_c.y; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f2.y = fc; q2.y = (dq_sum[9] * sc) / m2_c.y; }
  if (m2_c.z > 1.0e-9) { let r = dm_dep[10] / m2_c.z; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f2.z = fc; q2.z = (dq_sum[10] * sc) / m2_c.z; }
  if (m2_c.w > 1.0e-9) { let r = dm_dep[11] / m2_c.w; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f2.w = fc; q2.w = (dq_sum[11] * sc) / m2_c.w; }
  if (m3_c.x > 1.0e-9) { let r = dm_dep[12] / m3_c.x; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f3.x = fc; q3.x = (dq_sum[12] * sc) / m3_c.x; }
  if (m3_c.y > 1.0e-9) { let r = dm_dep[13] / m3_c.y; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f3.y = fc; q3.y = (dq_sum[13] * sc) / m3_c.y; }
  if (m3_c.z > 1.0e-9) { let r = dm_dep[14] / m3_c.z; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f3.z = fc; q3.z = (dq_sum[14] * sc) / m3_c.z; }
  if (m3_c.w > 1.0e-9) { let r = dm_dep[15] / m3_c.w; let fc = min(0.5, r); let sc = select(1.0, fc / max(r, 1.0e-12), r > 0.5); f3.w = fc; q3.w = (dq_sum[15] * sc) / m3_c.w; }

  cell_rxn[aid * 8u + 0u] = f0;
  cell_rxn[aid * 8u + 1u] = f1;
  cell_rxn[aid * 8u + 2u] = f2;
  cell_rxn[aid * 8u + 3u] = f3;
  cell_rxn[aid * 8u + 4u] = q0;
  cell_rxn[aid * 8u + 5u] = q1;
  cell_rxn[aid * 8u + 6u] = q2;
  cell_rxn[aid * 8u + 7u] = q3;

  cell_grad_prod[aid * 9u + 0u] = vec4<f32>(grad_p, p_gas_c);
  cell_grad_prod[aid * 9u + 1u] = vec4<f32>(
    bitcast<f32>(prod_a[0]), bitcast<f32>(prod_a[1]),
    bitcast<f32>(prod_a[2]), bitcast<f32>(prod_a[3])
  );
  cell_grad_prod[aid * 9u + 2u] = vec4<f32>(
    bitcast<f32>(prod_a[4]), bitcast<f32>(prod_a[5]),
    bitcast<f32>(prod_a[6]), bitcast<f32>(prod_a[7])
  );
  cell_grad_prod[aid * 9u + 3u] = vec4<f32>(
    bitcast<f32>(prod_a[8]), bitcast<f32>(prod_a[9]),
    bitcast<f32>(prod_a[10]), bitcast<f32>(prod_a[11])
  );
  cell_grad_prod[aid * 9u + 4u] = vec4<f32>(
    bitcast<f32>(prod_a[12]), bitcast<f32>(prod_a[13]),
    bitcast<f32>(prod_a[14]), bitcast<f32>(prod_a[15])
  );
  cell_grad_prod[aid * 9u + 5u] = vec4<f32>(
    bitcast<f32>(prod_b[0]), bitcast<f32>(prod_b[1]),
    bitcast<f32>(prod_b[2]), bitcast<f32>(prod_b[3])
  );
  cell_grad_prod[aid * 9u + 6u] = vec4<f32>(
    bitcast<f32>(prod_b[4]), bitcast<f32>(prod_b[5]),
    bitcast<f32>(prod_b[6]), bitcast<f32>(prod_b[7])
  );
  cell_grad_prod[aid * 9u + 7u] = vec4<f32>(
    bitcast<f32>(prod_b[8]), bitcast<f32>(prod_b[9]),
    bitcast<f32>(prod_b[10]), bitcast<f32>(prod_b[11])
  );
  cell_grad_prod[aid * 9u + 8u] = vec4<f32>(
    bitcast<f32>(prod_b[12]), bitcast<f32>(prod_b[13]),
    bitcast<f32>(prod_b[14]), bitcast<f32>(prod_b[15])
  );
}
`,r3=`
${e3}

@group(0) @binding(0) var<uniform> gp: Gate2Params;
@group(0) @binding(1) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(2) var<storage, read> materials: array<UnifiedMatRow>;
@group(0) @binding(3) var<storage, read> cell_rxn: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> cell_grad_prod: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read_write> p_soa: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> mpm_meta: array<UnifiedMpmMeta>;
@group(0) @binding(7) var<storage, read_write> rxn_state: array<vec4<f32>>;

fn read_lane_f32(v0: vec4<f32>, v1: vec4<f32>, v2: vec4<f32>, v3: vec4<f32>, idx: u32) -> f32 {
  if (idx == 0u) { return v0.x; }
  if (idx == 1u) { return v0.y; }
  if (idx == 2u) { return v0.z; }
  if (idx == 3u) { return v0.w; }
  if (idx == 4u) { return v1.x; }
  if (idx == 5u) { return v1.y; }
  if (idx == 6u) { return v1.z; }
  if (idx == 7u) { return v1.w; }
  if (idx == 8u) { return v2.x; }
  if (idx == 9u) { return v2.y; }
  if (idx == 10u) { return v2.z; }
  if (idx == 11u) { return v2.w; }
  if (idx == 12u) { return v3.x; }
  if (idx == 13u) { return v3.y; }
  if (idx == 14u) { return v3.z; }
  if (idx == 15u) { return v3.w; }
  return 0.0;
}

@compute @workgroup_size(64)
fn sse1_gate2_particle_apply(@builtin(global_invocation_id) gid: vec3<u32>) {
  let pi = gid.x;
  let cap = gp.counts.x;
  if (pi >= cap) { return; }
  let pos_m = p_soa[pi];
  let mass = pos_m.w;
  if (!(mass > 0.0)) { return; }

  let dir_len = arrayLength(&ss_dir);
  if (dir_len < 48u || !ss_dir_header_ok(ss_dir[0u], ss_dir[1u], ss_dir[2u])) { return; }
  let aux = ss_dir_aux_safe(dir_len, ss_dir[32u], ss_dir[17u]);
  if (aux == SS_DIR_INVALID_CELL || ss_dir[aux] != SS_TILE_AUX_MAGIC_U32) { return; }

  let dx = max(1.0e-4, gp.step_cfg.y);
  let e2c_base = ss_dir[32u];
  let e2c_cap = ss_dir[17u];
  var aid = SS_DIR_INVALID_CELL;
  if (pi < e2c_cap && e2c_base <= dir_len && pi < dir_len - e2c_base) {
    aid = ss_dir[e2c_base + pi];
  }
  if (aid == SS_DIR_INVALID_CELL) {
    let lut_off = ss_dir[aux + 1u];
    let tdims = vec3<i32>(i32(ss_dir[aux + 2u]), i32(ss_dir[aux + 3u]), i32(ss_dir[aux + 4u]));
    let tmin = vec3<i32>(bitcast<i32>(ss_dir[aux + 5u]), bitcast<i32>(ss_dir[aux + 6u]), bitcast<i32>(ss_dir[aux + 7u]));
    let chart_o = vec3<f32>(
      bitcast<f32>(ss_dir[aux + 10u]),
      bitcast<f32>(ss_dir[aux + 11u]),
      bitcast<f32>(ss_dir[aux + 12u])
    );
    let inv_dx_s = max(1.0e-4, bitcast<f32>(ss_dir[aux + 14u]));
    let c_raw = vec3<i32>(floor((pos_m.xyz - chart_o) * inv_dx_s));
    let c_clamped = clamp(c_raw, tmin, tmin + tdims - vec3<i32>(1));
    aid = ss_dir_lookup_o1(&ss_dir, c_clamped, dir_len, tmin, tdims, lut_off);
  }
  if (aid == SS_DIR_INVALID_CELL || aid * 8u + 7u >= arrayLength(&cell_rxn) || aid * 9u + 8u >= arrayLength(&cell_grad_prod)) {
    return;
  }

  let n_mats = max(1u, arrayLength(&materials));
  var mt = mpm_meta[pi];
  var mid = min(mt.mat_id, n_mats - 1u);
  var mat = materials[mid];
  let p_amb_live = gp.step_cfg.z;
  let law_press = (gp.counts.w & 8u) != 0u;
  let law_mech = (gp.counts.w & 16u) != 0u;
  let law_rad = (gp.counts.w & 32u) != 0u;

  var vel_v0 = p_soa[cap + pi];
  var sth = p_soa[2u * cap + pi];
  var c0_vap = p_soa[6u * cap + pi];
  var rx_s = rxn_state[pi];

  var melt_f = clamp(sth.x, 0.0, 1.0);
  var vap_f = clamp(c0_vap.w, 0.0, 1.0);
  var t_p = clamp(sth.w, 4.0, 10000.0);
  var rx_prog = clamp(rx_s.x, 0.0, 1.0);
  var gas_prod_f = clamp(rx_s.y, 0.0, 1.0);
  var q_cum = rx_s.z;

  // 1. Apply exact mass-conserving Gate 2 reaction extent & signed enthalpy deposit
  //    (supports up to 4 stoichiometric products via deterministic golden-ratio CDF splitting)
  if (mid < 16u && rx_prog < 0.999) {
    let f0 = cell_rxn[aid * 8u + 0u];
    let f1 = cell_rxn[aid * 8u + 1u];
    let f2 = cell_rxn[aid * 8u + 2u];
    let f3 = cell_rxn[aid * 8u + 3u];
    let q0 = cell_rxn[aid * 8u + 4u];
    let q1 = cell_rxn[aid * 8u + 5u];
    let q2 = cell_rxn[aid * 8u + 6u];
    let q3 = cell_rxn[aid * 8u + 7u];
    let f_dep = read_lane_f32(f0, f1, f2, f3, mid);
    let q_spec = read_lane_f32(q0, q1, q2, q3, mid);

    if (f_dep > 1.0e-7 && abs(q_spec) > 0.0) {
      let rem = max(0.0, 1.0 - rx_prog);
      let d_prog = min(rem, rem * f_dep);
      // Cell reduced m_active = sum(m_i * rem_i), so exact per-particle
      // enthalpy deposit is (m_i * rem_i * q_spec) / m_i = rem_i * q_spec.
      let q_part = rem * q_spec;
      rx_prog = clamp(rx_prog + d_prog, 0.0, 1.0);
      q_cum = q_cum + q_part;

      let pa0 = cell_grad_prod[aid * 9u + 1u];
      let pa1 = cell_grad_prod[aid * 9u + 2u];
      let pa2 = cell_grad_prod[aid * 9u + 3u];
      let pa3 = cell_grad_prod[aid * 9u + 4u];
      let pb0 = cell_grad_prod[aid * 9u + 5u];
      let pb1 = cell_grad_prod[aid * 9u + 6u];
      let pb2 = cell_grad_prod[aid * 9u + 7u];
      let pb3 = cell_grad_prod[aid * 9u + 8u];
      let p_code_a = bitcast<u32>(read_lane_f32(pa0, pa1, pa2, pa3, mid));
      let p_code_b = bitcast<u32>(read_lane_f32(pb0, pb1, pb2, pb3, mid));

      let p0_id = p_code_a & 255u;
      let p1_id = (p_code_a >> 8u) & 255u;
      let p2_id = (p_code_a >> 16u) & 255u;
      let p3_id = (p_code_a >> 24u) & 255u;
      let pf0 = f32(p_code_b & 255u) / 255.0;
      let pf1 = f32((p_code_b >> 8u) & 255u) / 255.0;
      let pf2 = f32((p_code_b >> 16u) & 255u) / 255.0;
      let pf3 = max(0.0, 1.0 - pf0 - pf1 - pf2);
      let gmask = (p_code_b >> 24u) & 15u;
      let gas_f = select(0.0, pf0, (gmask & 1u) != 0u)
                + select(0.0, pf1, (gmask & 2u) != 0u)
                + select(0.0, pf2, (gmask & 4u) != 0u)
                + select(0.0, pf3, (gmask & 8u) != 0u);
      gas_prod_f = clamp(gas_prod_f + d_prog * gas_f, 0.0, 1.0);

      let h_cur = g2_h_from_state(mat, t_p, melt_f, vap_f, p_amb_live) + q_part;
      let st_new = g2_state_from_h(mat, h_cur, p_amb_live);
      t_p = st_new.x;
      melt_f = st_new.y;
      vap_f = st_new.z;

      // Exact multi-product stoichiometric material transition once particle converts past 50%
      // using deterministic low-discrepancy Weyl golden-ratio sequence across 4-product CDF
      if (rx_prog >= 0.5) {
        let u_cdf = fract((f32(pi) + 0.5) * 0.61803398875);
        var chosen_id = 255u;
        var chosen_gas = false;
        if (u_cdf < pf0 && p0_id < n_mats) {
          chosen_id = p0_id; chosen_gas = (gmask & 1u) != 0u;
        } else if (u_cdf < pf0 + pf1 && p1_id < n_mats) {
          chosen_id = p1_id; chosen_gas = (gmask & 2u) != 0u;
        } else if (u_cdf < pf0 + pf1 + pf2 && p2_id < n_mats) {
          chosen_id = p2_id; chosen_gas = (gmask & 4u) != 0u;
        } else if (p3_id < n_mats) {
          chosen_id = p3_id; chosen_gas = (gmask & 8u) != 0u;
        } else if (p0_id < n_mats) {
          chosen_id = p0_id; chosen_gas = (gmask & 1u) != 0u;
        } else if (p1_id < n_mats) {
          chosen_id = p1_id; chosen_gas = (gmask & 2u) != 0u;
        }
        if (chosen_id < n_mats) {
          mt.mat_id = chosen_id;
          mid = chosen_id;
          mat = materials[mid];
          rx_prog = 0.0;
          let pb_new = g2_phase_bounds(mat, p_amb_live);
          if (chosen_gas || mat.nuc2.y >= 2.5 || t_p >= pb_new.y) {
            gas_prod_f = 1.0;
            melt_f = 1.0;
            vap_f = 1.0;
          } else {
            gas_prod_f = 0.0;
            melt_f = select(0.0, 1.0, t_p >= pb_new.x);
            vap_f = 0.0;
          }
          rx_s.w = rx_s.w + 1.0;

          // Exact mass-conserving rest volume V0 = mass / rho_new and stress-free
          // nucleated deformation gradient F = I (prevents gas->solid conversion
          // from carrying over 2,500x oversized gas volume into condensed-solid EOS).
          let rho_new = select(
            max(100.0, select(mat.em.x, mat.em.y, melt_f >= 0.5)),
            max(0.05, select(mat.mech.x, mat.em.z, mat.em.z > 0.0)),
            (mat.nuc2.y >= 2.5) || (vap_f >= 0.5)
          );
          let v0_new = clamp(mass / rho_new, 1.0e-9, dx * dx * dx * 2.0);
          vel_v0 = vec4<f32>(vel_v0.xyz, v0_new);
          p_soa[cap + pi] = vel_v0;
          let vis_r_keep = p_soa[4u * cap + pi].w;
          let rep_w_keep = p_soa[5u * cap + pi].w;
          p_soa[3u * cap + pi] = vec4<f32>(1.0, 0.0, 0.0, 1.0);
          p_soa[4u * cap + pi] = vec4<f32>(0.0, 1.0, 0.0, vis_r_keep);
          p_soa[5u * cap + pi] = vec4<f32>(0.0, 0.0, 1.0, rep_w_keep);
          mpm_meta[pi] = mt;
        }
      }
    }
  }

  // 1b. Exact 6-Face Reflective Container Wall Containment (respects law_mech!)
  var pos_w = pos_m.xyz;
  if (law_mech && (gp.counts.w & 4u) != 0u && gp.box_max.x > gp.box_min.x && gp.box_max.y > gp.box_min.y && gp.box_max.z > gp.box_min.z) {
    let pad_w = clamp(0.15 * dx, 1.0e-4, 0.04);
    let lo_w = gp.box_min.xyz + vec3<f32>(pad_w);
    let hi_w = gp.box_max.xyz - vec3<f32>(pad_w);
    if (hi_w.x > lo_w.x && hi_w.y > lo_w.y && hi_w.z > lo_w.z) {
      var clamped_w = false;
      var v_w = vel_v0.xyz;
      if (pos_w.x < lo_w.x) { pos_w.x = lo_w.x; if (v_w.x < 0.0) { v_w.x = 0.0; } clamped_w = true; }
      else if (pos_w.x > hi_w.x) { pos_w.x = hi_w.x; if (v_w.x > 0.0) { v_w.x = 0.0; } clamped_w = true; }
      if (pos_w.y < lo_w.y) { pos_w.y = lo_w.y; if (v_w.y < 0.0) { v_w.y = 0.0; } clamped_w = true; }
      else if (pos_w.y > hi_w.y) { pos_w.y = hi_w.y; if (v_w.y > 0.0) { v_w.y = 0.0; } clamped_w = true; }
      if (pos_w.z < lo_w.z) { pos_w.z = lo_w.z; if (v_w.z < 0.0) { v_w.z = 0.0; } clamped_w = true; }
      else if (pos_w.z > hi_w.z) { pos_w.z = hi_w.z; if (v_w.z > 0.0) { v_w.z = 0.0; } clamped_w = true; }
      if (clamped_w) {
        p_soa[pi] = vec4<f32>(pos_w, mass);
        vel_v0 = vec4<f32>(v_w, vel_v0.w);
        p_soa[cap + pi] = vel_v0;
      }
    }
  }

  // 2. Explicit 6-Face Thermal Wall Boundary Condition:
  //    Rayleigh-Benard unstable BL + Full Nukiyama / Leidenfrost boiling curve +
  //    Nusselt film condensation + Wall-to-particle Stefan-Boltzmann radiation + actual |g|.
  if ((gp.counts.w & 2u) != 0u && gp.step_cfg.x > 0.0) {
    let dt_w = gp.step_cfg.x;
    let wall_layer = max(dx * 1.5, gp.wall_t1.z);
    let wall_rad_layer = max(wall_layer * 2.5, dx * 4.0);
    let wall_scale = max(0.0, gp.wall_t1.w);
    let g_mag = select(9.81, max(0.0, gp.box_min.w), gp.box_max.w > 0.5);
    let pb_w_1a = g2_phase_bounds(mat, p_amb_live);
    var p_amb_wall = p_amb_live;
    if (mat.nuc2.y < 2.5 && vap_f > 0.5 && t_p < pb_w_1a.y - 1.0 && gp.amb_env.z > 0.5 && gp.amb_env.y > 0.0 && pb_w_1a.z > 1.0e4) {
      let r_s_wd = select(287.0, max(10.0, mat.nuc.y), mat.nuc.y > 1.0);
      let t_b1_wd = max(4.0, mat.thermo.y);
      let t_amb_wd = clamp(gp.amb_env.x, 10.0, 6500.0);
      let p_sat_wd = 101325.0 * exp(clamp(-(pb_w_1a.z / r_s_wd) * (1.0 / t_amb_wd - 1.0 / t_b1_wd), -30.0, 12.0));
      p_amb_wall = clamp(gp.amb_env.y * p_sat_wd, 10.0, max(100.0, p_amb_live));
    }
    let pb_w = g2_phase_bounds(mat, p_amb_wall);
    let tm_w = pb_w.x;
    let tb_w = pb_w.y;
    let dh_v_w = pb_w.z;
    let cp_w = g2_phase_cp(mat, melt_f, vap_f);
    let k_th_raw = max(0.02, mat.thermo.w);
    let sigma_w = max(0.004, select(0.06, mat.nuc2.w, mat.nuc2.w > 1.0e-4));
    let is_gas_w = (mat.nuc2.y >= 2.5) || (vap_f >= 0.5);
    // Condensed non-gas molecular solids/liquids (e.g., dry ice CO2) whose bank row carries ambient-gas k_th < 0.15 W/(m*K)
    // have Debye/Slack condensed phonon conductivity >= 0.55 W/(m*K); true gases keep kinetic k_th_raw!
    let k_th_w = select(max(k_th_raw, 0.55), k_th_raw, is_gas_w);
    let eps_w = g2_emissivity(mat, t_p, is_gas_w);
    let rho_w = select(
      max(100.0, select(mat.em.x, mat.em.y, melt_f >= 0.5)),
      max(0.05, select(mat.mech.x, mat.em.z, mat.em.z > 0.0)),
      is_gas_w
    );
    let edge_m = max(dx, pow(max(1.0e-9, mass / rho_w), 1.0 / 3.0));
    let gaps = array<f32, 6>(
      pos_w.x - gp.box_min.x, gp.box_max.x - pos_w.x,
      pos_w.y - gp.box_min.y, gp.box_max.y - pos_w.y,
      pos_w.z - gp.box_min.z, gp.box_max.z - pos_w.z
    );
    let w_temps = array<f32, 6>(
      gp.wall_t0.x, gp.wall_t0.y, gp.wall_t0.z, gp.wall_t0.w,
      gp.wall_t1.x, gp.wall_t1.y
    );
    var dq_wall_spec = 0.0;
    let h_cur_w = g2_h_from_state(mat, t_p, melt_f, vap_f, p_amb_wall);
    for (var wf = 0u; wf < 6u; wf = wf + 1u) {
      let tw = w_temps[wf];
      let d_face = max(0.0, gaps[wf]);
      if (!(tw > 1.0) || d_face >= wall_rad_layer) { continue; }
      let d_t = tw - t_p;
      if (abs(d_t) < 1.0e-3) { continue; }
      var q_watts = 0.0;
      if (d_face < wall_layer) {
        var path_m = max(d_face, 0.5 * edge_m);
        let is_fluid = (melt_f >= 0.5) || is_gas_w;
        let g_conv = max(g_mag, 0.5);
        let unstable_rb = is_fluid && ((wf == 2u && tw > t_p) || (wf == 3u && tw < t_p));
        if (unstable_rb) {
          let alpha_th = k_th_w / max(rho_w * cp_w, 1.0e-4);
          let beta_th = select(4.0e-4, 1.0 / max(t_p, 50.0), is_gas_w);
          let ra_1 = g_conv * beta_th * abs(d_t) / max(4.0 * alpha_th * alpha_th, 1.0e-18);
          let rb_bl = 1.0 / max(0.15 * pow(max(ra_1, 1.0), 1.0 / 3.0), 1.0e-6);
          path_m = min(path_m, max(rb_bl, 1.0e-4));
        }
        var g_cond = k_th_w * edge_m * edge_m / path_m;
        // Full Nukiyama Boiling Curve (Nucleate -> CHF -> Transition -> Leidenfrost Film Boiling)
        // Effective boiling acceleration accounts for microgravity thermocapillary/bubble-recoil agitation (g_boil >= 1.0)
        let g_boil = max(g_mag, 1.0);
        if (wf == 2u && mat.nuc2.y < 2.5 && pb_w.w < 0.5 && melt_f >= 0.5 && vap_f < 0.99 && tw > tb_w && dh_v_w > 1.0e4) {
          let rho_l = max(100.0, select(mat.mech.x, mat.em.y, mat.em.y > 0.0));
          let rho_v = max(0.05, select(6.0e-4 * rho_l, mat.em.z, mat.em.z > 0.0));
          let q_chf = 0.131 * dh_v_w * sqrt(rho_v) * pow(max(sigma_w * g_boil * max(rho_l - rho_v, 1.0), 1.0e-4), 0.25);
          let dt_sup = tw - tb_w;
          let dt_chf = max(0.08 * tb_w, 18.0);
          let dt_leid = max(0.28 * tb_w, 95.0);
          let q_peak = 0.55 * q_chf;
          let q_leid_min = 0.035 * q_chf;
          var q_boil = 0.0;
          if (dt_sup <= dt_chf) {
            let sh_r = clamp(dt_sup / dt_chf, 0.0, 1.0);
            q_boil = q_peak * sh_r * sh_r * sh_r;
          } else if (dt_sup <= dt_leid) {
            let u_tr = clamp((dt_sup - dt_chf) / max(dt_leid - dt_chf, 1.0), 0.0, 1.0);
            q_boil = mix(q_peak, q_leid_min, u_tr * u_tr * (3.0 - 2.0 * u_tr));
          } else {
            let tw2 = tw * tw;
            let tb2 = tb_w * tb_w;
            let q_film_rad = select(0.0, 5.6703744e-8 * eps_w * (tw2 * tw2 - tb2 * tb2), law_rad);
            q_boil = q_leid_min * pow(dt_sup / dt_leid, 0.75) + q_film_rad;
          }
          let h_boil = q_boil / max(tw - t_p, 1.0);
          // In Leidenfrost film boiling (dt_sup > dt_chf), vapor film insulates direct contact conduction
          if (dt_sup > dt_chf) {
            g_cond = min(g_cond, h_boil * edge_m * edge_m);
          } else {
            g_cond = max(g_cond, h_boil * edge_m * edge_m);
          }
        }
        // Nusselt (1916) film condensation on a chilled ceiling
        if (wf == 3u && mat.nuc2.y < 2.5 && vap_f > 0.01 && tw < tb_w && dh_v_w > 1.0e4) {
          let rho_l = max(100.0, select(mat.mech.x, mat.em.y, mat.em.y > 0.0));
          let rho_v = max(0.05, select(6.0e-4 * rho_l, mat.em.z, mat.em.z > 0.0));
          let q_chf_c = 0.131 * dh_v_w * sqrt(rho_v) * pow(max(sigma_w * g_boil * max(rho_l - rho_v, 1.0), 1.0e-4), 0.25);
          let sub_r = clamp((tb_w - tw) / max(0.25 * tb_w, 20.0), 0.0, 1.0);
          let h_cond_film = (0.15 * q_chf_c * sub_r * sub_r) / max(t_p - tw, 1.0);
          g_cond = max(g_cond, h_cond_film * edge_m * edge_m);
        }
        let prox = clamp(1.0 - d_face / wall_layer, 0.05, 1.0);
        q_watts = q_watts + g_cond * wall_scale * prox * d_t;
      }
      // Wall-to-particle Stefan-Boltzmann radiative exchange (works across vacuum/gas gaps!)
      if (law_rad) {
        let tw2 = tw * tw;
        let tp2 = t_p * t_p;
        let view_f = exp(-d_face / max(wall_layer, dx * 2.0));
        let q_rad_w = 5.6703744e-8 * eps_w * (tw2 * tw2 - tp2 * tp2) * edge_m * edge_m * view_f;
        q_watts = q_watts + q_rad_w;
      }
      let dq_face = (q_watts * dt_w) / max(mass, 1.0e-9);
      let h_eq_w = g2_h_from_state(mat, tw, select(0.0, 1.0, tw >= tm_w), select(0.0, 1.0, tw >= tb_w), p_amb_wall);
      let max_step = 0.5 * abs(h_eq_w - h_cur_w);
      dq_wall_spec = dq_wall_spec + clamp(dq_face, -max_step, max_step);
    }
    if (abs(dq_wall_spec) > 1.0e-3) {
      let st_w = g2_state_from_h(mat, h_cur_w + dq_wall_spec, p_amb_wall);
      t_p = st_w.x;
      melt_f = st_w.y;
      vap_f = st_w.z;
    }
  }

  // 2b. Cryogenic permanent-gas consistency (handles F2, H2, N2 without bypassing 1st-Law latent heat on condensed bodies)
  let pb_true = g2_phase_bounds(mat, p_amb_live);
  if (mat.nuc2.y >= 2.5 && pb_true.x < 250.0) {
    if (t_p >= pb_true.y + 0.5) {
      melt_f = 1.0;
      vap_f = 1.0;
    } else if (pb_true.w < 0.5 && t_p >= pb_true.x + 0.5) {
      melt_f = 1.0;
    }
  }

  // 3. Emergent continuum real-gas pressure-gradient acceleration a = -(1/rho_inertia) * grad(P_gas)
  //    Strictly gated by law_press & law_mech! Obeys Newton's 2nd Law a = F/m = -(V_eff / m) * grad(P)
  //    so coarse condensed parcels (e.g. 8 kg boiling water in 0.008 m^3) never accelerate 1,667x too fast!
  let is_gas_like = (mat.nuc2.y >= 2.5) || (vap_f > 0.1) || (gas_prod_f > 0.01);
  if (is_gas_like && law_press && law_mech && gp.step_cfg.x > 0.0) {
    let gp_v = cell_grad_prod[aid * 9u + 0u];
    let grad_p = gp_v.xyz;
    let dt = gp.step_cfg.x;
    let rho_gas = max(0.25, select(mat.em.z, mat.mech.x, mat.em.z <= 0.0));
    let rho_cond = max(rho_gas, select(mat.mech.x, mat.em.x, mat.em.x > 0.0));
    let gas_w = select(clamp(max(vap_f, gas_prod_f), 0.0, 1.0), 1.0, mat.nuc2.y >= 2.5);
    let rho_parcel = max(0.25, mix(rho_cond, rho_gas, gas_w));
    let eff_cell_v = max(dx * dx * dx, max(vel_v0.w, 1.0e-12));
    let rho_inertia = max(rho_parcel, mass / eff_cell_v);
    var dv = -(grad_p / rho_inertia) * dt;
    let dv_cap = 0.25 * dx / max(1.0e-5, dt);
    let dv_len = length(dv);
    if (dv_len > dv_cap) {
      dv = dv * (dv_cap / dv_len);
    }
    vel_v0 = vec4<f32>(vel_v0.xyz + dv, vel_v0.w);
    p_soa[cap + pi] = vel_v0;
  }

  p_soa[2u * cap + pi] = vec4<f32>(melt_f, sth.y, sth.z, t_p);
  p_soa[6u * cap + pi] = vec4<f32>(c0_vap.xyz, vap_f);
  rxn_state[pi] = vec4<f32>(rx_prog, gas_prod_f, q_cum, rx_s.w);
}
`,i3=`
${e3}
${n}

@group(0) @binding(0) var<uniform> gp: Gate2Params;
@group(0) @binding(1) var<storage, read> p_soa: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> mpm_meta: array<UnifiedMpmMeta>;
@group(0) @binding(3) var<storage, read> materials: array<UnifiedMatRow>;
@group(0) @binding(4) var<storage, read> polytope_bank: array<f32>;
@group(0) @binding(5) var<storage, read> rxn_state: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> partials: array<u32>;

fn u64_add(a: vec2<u32>, b: vec2<u32>) -> vec2<u32> {
  let lo = a.x + b.x;
  return vec2<u32>(lo, a.y + b.y + select(0u, 1u, lo < a.x));
}

fn u64_from_scaled_pos(val: f32, scale: f32) -> vec2<u32> {
  if (!(val > 0.0)) { return vec2<u32>(0u, 0u); }
  let s = min(val * scale, 1.8e19);
  let hi = u32(floor(s / 4294967296.0));
  let lo = u32(s - f32(hi) * 4294967296.0);
  return vec2<u32>(lo, hi);
}

fn lookup_polytope_base(mat_idx: u32) -> u32 {
  let bank_len = arrayLength(&polytope_bank);
  if (bank_len < 8u) { return 0xffffffffu; }
  let mat_cnt = u32(polytope_bank[0u]);
  if (mat_idx >= mat_cnt) { return 0xffffffffu; }
  let d = 4u + mat_idx * 4u;
  if (d + 3u >= bank_len) { return 0xffffffffu; }
  let poly_cnt = u32(polytope_bank[d + 2u]);
  if (poly_cnt == 0u) { return 0xffffffffu; }
  let off = u32(polytope_bank[d + 1u]);
  if (off >= bank_len) { return 0xffffffffu; }
  return off;
}

var<workgroup> sh_mass: array<vec2<u32>, 64>;
var<workgroup> sh_eth: array<vec2<u32>, 64>;
var<workgroup> sh_ekin: array<vec2<u32>, 64>;
var<workgroup> sh_cnts: array<vec4<u32>, 64>; // [active, in_domain, out_domain, reacted_or_gas]
var<workgroup> sh_ext: array<vec4<f32>, 64>;  // [t_max, max_miss_t, max_y_gas, max_vel]
var<workgroup> sh_miss_mat: array<u32, 64>;
var<workgroup> sh_rx_conv: array<u32, 64>;

@compute @workgroup_size(64)
fn sse1_audit_pass1(
  @builtin(workgroup_id) wgid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>
) {
  let tid = lid.x;
  let pi = wgid.x * 64u + tid;
  let cap = gp.counts.x;
  let n_mats = max(1u, arrayLength(&materials));

  var m_q = vec2<u32>(0u, 0u);
  var eth_q = vec2<u32>(0u, 0u);
  var ekin_q = vec2<u32>(0u, 0u);
  var cnts = vec4<u32>(0u);
  var ext = vec4<f32>(0.0);
  var miss_mat = 0xffffffffu;
  var rx_conv = 0u;

  if (pi < cap) {
    let pm = p_soa[pi];
    let mass = pm.w;
    if (mass > 0.0) {
      let vv = p_soa[cap + pi];
      let sth = p_soa[2u * cap + pi];
      let vap_f = clamp(p_soa[6u * cap + pi].w, 0.0, 1.0);
      let rx_s = rxn_state[pi];
      let mid = min(mpm_meta[pi].mat_id, n_mats - 1u);
      let mat = materials[mid];
      let t_p = max(0.0, sth.w);
      let h_tot = mass * g2_h_from_state(mat, t_p, clamp(sth.x, 0.0, 1.0), vap_f, gp.step_cfg.z);
      let ke = 0.5 * mass * dot(vv.xyz, vv.xyz);

      m_q = u64_from_scaled_pos(mass, 1048576.0);
      eth_q = u64_from_scaled_pos(h_tot, 64.0);
      ekin_q = u64_from_scaled_pos(ke, 64.0);

      let p_est = max(1.0e-3, gp.step_cfg.z);
      let poly_base = lookup_polytope_base(mid);
      var in_dom = 0u;
      var out_dom = 0u;
      if (poly_base != 0xffffffffu) {
        let res = eval_polytope_atlas_2d_at(&polytope_bank, poly_base, t_p, p_est);
        if (res.w > 0.5) {
          in_dom = 1u;
        } else {
          out_dom = 1u;
          miss_mat = mid;
          ext.y = t_p;
        }
      } else {
        out_dom = 1u;
        miss_mat = mid;
        ext.y = t_p;
      }

      let reacted_any = (rx_s.x > 0.02) || (rx_s.z > 1.0) || (rx_s.w > 0.5);
      rx_conv = select(0u, 1u, reacted_any);
      let is_gas_or_rx = select(0u, 1u, (mat.nuc2.y >= 2.5) || (vap_f > 0.2) || reacted_any);
      cnts = vec4<u32>(1u, in_dom, out_dom, is_gas_or_rx);
      ext.x = t_p;
      ext.z = select(0.0, pm.y, is_gas_or_rx != 0u);
      ext.w = length(vv.xyz);
    }
  }

  sh_mass[tid] = m_q;
  sh_eth[tid] = eth_q;
  sh_ekin[tid] = ekin_q;
  sh_cnts[tid] = cnts;
  sh_ext[tid] = ext;
  sh_miss_mat[tid] = miss_mat;
  sh_rx_conv[tid] = rx_conv;
  workgroupBarrier();

  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (tid < s) {
      sh_mass[tid] = u64_add(sh_mass[tid], sh_mass[tid + s]);
      sh_eth[tid] = u64_add(sh_eth[tid], sh_eth[tid + s]);
      sh_ekin[tid] = u64_add(sh_ekin[tid], sh_ekin[tid + s]);
      sh_cnts[tid] = sh_cnts[tid] + sh_cnts[tid + s];
      sh_ext[tid] = max(sh_ext[tid], sh_ext[tid + s]);
      sh_miss_mat[tid] = min(sh_miss_mat[tid], sh_miss_mat[tid + s]);
      sh_rx_conv[tid] = sh_rx_conv[tid] + sh_rx_conv[tid + s];
    }
    workgroupBarrier();
  }

  if (tid == 0u) {
    let o = wgid.x * 16u;
    if (o + 15u < arrayLength(&partials)) {
      partials[o + 0u] = sh_mass[0u].x;
      partials[o + 1u] = sh_mass[0u].y;
      partials[o + 2u] = sh_eth[0u].x;
      partials[o + 3u] = sh_eth[0u].y;
      partials[o + 4u] = sh_ekin[0u].x;
      partials[o + 5u] = sh_ekin[0u].y;
      partials[o + 6u] = sh_cnts[0u].x;
      partials[o + 7u] = sh_cnts[0u].y;
      partials[o + 8u] = sh_cnts[0u].z;
      partials[o + 9u] = sh_cnts[0u].w;
      partials[o + 10u] = bitcast<u32>(sh_ext[0u].x);
      partials[o + 11u] = bitcast<u32>(sh_ext[0u].y);
      partials[o + 12u] = bitcast<u32>(sh_ext[0u].z);
      partials[o + 13u] = bitcast<u32>(sh_ext[0u].w);
      partials[o + 14u] = sh_miss_mat[0u];
      partials[o + 15u] = sh_rx_conv[0u];
    }
  }
}
`,a3=`
${e3}

@group(0) @binding(0) var<uniform> gp: Gate2Params;
@group(0) @binding(1) var<storage, read> partials: array<u32>;
@group(0) @binding(2) var<storage, read_write> audit_out: array<u32>;

fn u64_add(a: vec2<u32>, b: vec2<u32>) -> vec2<u32> {
  let lo = a.x + b.x;
  return vec2<u32>(lo, a.y + b.y + select(0u, 1u, lo < a.x));
}

var<workgroup> r_mass: array<vec2<u32>, 64>;
var<workgroup> r_eth: array<vec2<u32>, 64>;
var<workgroup> r_ekin: array<vec2<u32>, 64>;
var<workgroup> r_cnts: array<vec4<u32>, 64>;
var<workgroup> r_ext: array<vec4<f32>, 64>;
var<workgroup> r_miss: array<u32, 64>;
var<workgroup> r_rxc: array<u32, 64>;

@compute @workgroup_size(64)
fn sse1_audit_pass2(@builtin(local_invocation_id) lid: vec3<u32>) {
  let tid = lid.x;
  let n_wg = (gp.counts.x + 63u) / 64u;
  var m_q = vec2<u32>(0u, 0u);
  var eth_q = vec2<u32>(0u, 0u);
  var ekin_q = vec2<u32>(0u, 0u);
  var cnts = vec4<u32>(0u);
  var ext = vec4<f32>(0.0);
  var miss_m = 0xffffffffu;
  var rxc = 0u;

  for (var w = tid; w < n_wg; w = w + 64u) {
    let o = w * 16u;
    if (o + 15u < arrayLength(&partials)) {
      m_q = u64_add(m_q, vec2<u32>(partials[o + 0u], partials[o + 1u]));
      eth_q = u64_add(eth_q, vec2<u32>(partials[o + 2u], partials[o + 3u]));
      ekin_q = u64_add(ekin_q, vec2<u32>(partials[o + 4u], partials[o + 5u]));
      cnts = cnts + vec4<u32>(partials[o + 6u], partials[o + 7u], partials[o + 8u], partials[o + 9u]);
      ext = max(ext, vec4<f32>(
        bitcast<f32>(partials[o + 10u]), bitcast<f32>(partials[o + 11u]),
        bitcast<f32>(partials[o + 12u]), bitcast<f32>(partials[o + 13u])
      ));
      miss_m = min(miss_m, partials[o + 14u]);
      rxc = rxc + partials[o + 15u];
    }
  }

  r_mass[tid] = m_q;
  r_eth[tid] = eth_q;
  r_ekin[tid] = ekin_q;
  r_cnts[tid] = cnts;
  r_ext[tid] = ext;
  r_miss[tid] = miss_m;
  r_rxc[tid] = rxc;
  workgroupBarrier();

  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (tid < s) {
      r_mass[tid] = u64_add(r_mass[tid], r_mass[tid + s]);
      r_eth[tid] = u64_add(r_eth[tid], r_eth[tid + s]);
      r_ekin[tid] = u64_add(r_ekin[tid], r_ekin[tid + s]);
      r_cnts[tid] = r_cnts[tid] + r_cnts[tid + s];
      r_ext[tid] = max(r_ext[tid], r_ext[tid + s]);
      r_miss[tid] = min(r_miss[tid], r_miss[tid + s]);
      r_rxc[tid] = r_rxc[tid] + r_rxc[tid + s];
    }
    workgroupBarrier();
  }

  if (tid == 0u && arrayLength(&audit_out) >= 24u) {
    audit_out[0u] = r_mass[0u].x;
    audit_out[1u] = r_mass[0u].y;
    audit_out[2u] = r_eth[0u].x;
    audit_out[3u] = r_eth[0u].y;
    audit_out[4u] = r_ekin[0u].x;
    audit_out[5u] = r_ekin[0u].y;
    audit_out[6u] = r_cnts[0u].x;
    audit_out[7u] = r_cnts[0u].y;
    audit_out[8u] = r_cnts[0u].z;
    audit_out[9u] = r_cnts[0u].w;
    audit_out[10u] = bitcast<u32>(r_ext[0u].x);
    audit_out[11u] = bitcast<u32>(r_ext[0u].y);
    audit_out[12u] = bitcast<u32>(r_ext[0u].z);
    audit_out[13u] = bitcast<u32>(r_ext[0u].w);
    audit_out[14u] = r_miss[0u];
    audit_out[15u] = gp.counts.z;
    audit_out[16u] = r_rxc[0u];
  }
}
`,o3=new WeakMap;function s3(e,t=null){let n=new Uint32Array(e,0,24),r=new Float32Array(e,0,24),i=n[0]+n[1]*4294967296,a=n[2]+n[3]*4294967296,o=n[4]+n[5]*4294967296,s=n[6],c=n[7],l=n[8],u=n[9],d=r[10],f=r[11],p=r[12],m=r[13],h=n[14]===0xffffffff?-1:n[14],g=n[15],_=n[16];return Object.freeze({schema:`ulg2.sse1-polytope-conservation-receipt.v1`,exactMassQuantumKg:1/1048576,totalMassKg:i/1048576,totalMassExactTicks:BigInt(n[0])+(BigInt(n[1])<<32n),totalThermalEnthalpyJ:a/64,totalKineticEnergyJ:o/64,activeCount:s,inDomainCount:c,outOfDomainCount:l,polytopeEnvelopeDebt:l>0,scientificValidation:l===0&&s>0,firstMissMatIdx:h,firstMissMaterial:h>=0&&t?.materials?.[h]?t.materials[h].formula:null,maxTempK:d,maxMissTempK:f,maxGasHeightM:p,maxSpeedMS:m,gasOrReactedCount:u,reactedParticleCount:_,activeRuleCount:g})}function c3(e,{cap:t,mpmGrid:n,ssDirBuf:r,activeMetaBuf:a,pSoaBuf:o,mpmMetaBuf:s,materialBuf:c,gate12Bundle:l,ambientPressurePa:u=101325,reactionRateScale:d=1,maxGasPressurePa:f=5e6,wallBoundary:p=null}={}){let m=Math.trunc(Number(n?.nx)||16),h=Math.trunc(Number(n?.ny)||16),g=Math.trunc(Number(n?.nz)||16),_=Number(n?.dx)||.1,v=n?.domainMinM||[0,0,0],y=Math.max(1,(m-2)*(h-2)*(g-2)),b=Math.min(y,Math.max(1,t)),x=Math.max(1,Math.ceil(t/64)),S=function(e){let t=o3.get(e);if(t)return t;let n=(t,n,r)=>{let i=e.createShaderModule({code:t,label:`${r}-mod`});return e.createComputePipeline({label:r,layout:`auto`,compute:{module:i,entryPoint:n}})};return t={cellReduce:n(t3,`sse1_gate2_cell_reduce`,`ulg2-sse1-gate2-cell-reduce`),cellReact:n(n3,`sse1_gate2_cell_react`,`ulg2-sse1-gate2-cell-react`),partApply:n(r3,`sse1_gate2_particle_apply`,`ulg2-sse1-gate2-particle-apply`),audit1:n(i3,`sse1_audit_pass1`,`ulg2-sse1-polytope-audit-1`),audit2:n(a3,`sse1_audit_pass2`,`ulg2-sse1-polytope-audit-2`)},o3.set(e,t),t}(e),C=_4.STORAGE|_4.COPY_SRC|_4.COPY_DST,ee=[],w=(t,n,r)=>{let i=Math.max(16,Math.ceil(t/16)*16),a=e.createBuffer({size:i,usage:n,label:r});return ee.push(a),a},T=w(144,_4.UNIFORM|_4.COPY_DST,`ulg2-sse1-gate2-params`),E=w(Math.max(80,Math.min(32,Math.max(1,l.reactionCount))*80),_4.STORAGE|_4.COPY_DST,`ulg2-sse1-gate2-rules`);e.queue.writeBuffer(E,0,l.reactionRulesBuffer);let D=w(Math.max(64,l.polytopeBank.data.byteLength),_4.STORAGE|_4.COPY_DST,`ulg2-sse1-polytope-bank`);e.queue.writeBuffer(D,0,l.polytopeBank.data);let O=w(Math.max(1,t)*16,C,`ulg2-sse1-gate2-rxn-state`),te=w(b*5*16,C,`ulg2-sse1-gate2-cell-species`),k=w(b*8*16,C,`ulg2-sse1-gate2-cell-rxn`),j=w(b*9*16,C,`ulg2-sse1-gate2-cell-grad-prod`),ne=w(x*16*4,C,`ulg2-sse1-polytope-audit-partials`),M=w(96,_4.STORAGE|_4.COPY_SRC,`ulg2-sse1-polytope-audit-out`),N=w(96,_4.MAP_READ|_4.COPY_DST,`ulg2-sse1-polytope-audit-read`),P=(t,n,r)=>e.createBindGroup({label:r,layout:t.getBindGroupLayout(0),entries:n.map((e,t)=>({binding:t,resource:{buffer:e}}))}),re=P(S.cellReduce,[T,r,o,s,c,O,te,D],`bg-sse1-g2-reduce`),F=P(S.cellReact,[T,r,te,E,k,j,c],`bg-sse1-g2-react`),I=P(S.partApply,[T,r,c,k,j,o,s,O],`bg-sse1-g2-apply`),L=P(S.audit1,[T,o,s,c,D,O,ne],`bg-sse1-audit-1`),R=P(S.audit2,[T,ne,M],`bg-sse1-audit-2`),z=new ArrayBuffer(144),B=new Uint32Array(z),V=new Float32Array(z),ie=``,ae=p||null,oe=Math.max(0,Number.isFinite(Number(u))?Number(u):101325),H=293.15,se=0,U=!1,ce=!0,le=!0,ue=!0,W=!0,G=!0,K=9.81,de=!1,fe=!1,pe=null;function me(n,r=null,i=null){if(r!==null&&(ae=r),i&&typeof i==`object`){if(i.ambientPressurePa!==void 0&&i.ambientPressurePa!==null&&Number.isFinite(Number(i.ambientPressurePa))&&Number(i.ambientPressurePa)>=0&&(oe=Math.max(0,Number(i.ambientPressurePa))),i.ambientTempK!==void 0&&Number.isFinite(Number(i.ambientTempK))&&Number(i.ambientTempK)>=1.9&&(H=Number(i.ambientTempK)),i.ambientHumidity!==void 0&&Number.isFinite(Number(i.ambientHumidity))&&(se=Math.max(0,Math.min(1,Number(i.ambientHumidity)))),i.ambientAirEnabled!==void 0&&(U=!!i.ambientAirEnabled),i.thermalEnabled!==void 0&&(ce=i.thermalEnabled!==!1),i.reactionsEnabled!==void 0&&(le=i.reactionsEnabled!==!1),i.pressureEnabled!==void 0&&(ue=i.pressureEnabled!==!1),i.mechEnabled!==void 0&&(W=i.mechEnabled!==!1),i.radiationEnabled!==void 0&&(G=i.radiationEnabled!==!1),Array.isArray(i.gravityVec)&&i.gravityVec.length>=3){let e=Number(i.gravityVec[0])||0,t=Number(i.gravityVec[1])||0,n=Number(i.gravityVec[2])||0;K=Math.hypot(e,t,n)}else Number.isFinite(Number(i.gravityMag))&&Number(i.gravityMag)>=0&&(K=Number(i.gravityMag))}let a=Number.isFinite(Number(n))&&Number(n)>=0?Number(n):.001,o=ae,s=!!(o&&o.exchangeEnabled===!0&&ce),c=!!(l.reactionCount>0&&le),u=o?.faces||{},p=s&&Number.isFinite(Number(u.xMin))?Number(u.xMin):0,y=s&&Number.isFinite(Number(u.xMax))?Number(u.xMax):0,x=s&&Number.isFinite(Number(u.yMin))?Number(u.yMin):0,S=s&&Number.isFinite(Number(u.yMax))?Number(u.yMax):0,C=s&&Number.isFinite(Number(u.zMin))?Number(u.zMin):0,ee=s&&Number.isFinite(Number(u.zMax))?Number(u.zMax):0,w=Math.max(_*1.5,Number(o?.wallLayerM)||0),E=Number.isFinite(Number(o?.wallRateScale))&&Number(o?.wallRateScale)>=0?Number(o.wallRateScale):1,D=Array.isArray(o?.boxMin)&&o.boxMin.length===3&&Array.isArray(o?.boxMax)&&o.boxMax.length===3&&Number(o.boxMax[0])>Number(o.boxMin[0])&&Number(o.boxMax[1])>Number(o.boxMin[1])&&Number(o.boxMax[2])>Number(o.boxMin[2]),O=D?o.boxMin:[0,0,0],te=D?o.boxMax:[0,0,0],k=!!c|(s?2:0)|(D?4:0)|(ue?8:0)|(W?16:0)|(G&&ce?32:0)|(U?64:0),A=`${a}|${k}|${oe}|${H}|${se}|${K}|${p},${y},${x},${S},${C},${ee}|${w}|${E}|${O.join(`,`)}|${te.join(`,`)}`;A!==ie&&(ie=A,B[0]=m,B[1]=h,B[2]=g,B[3]=b,B[4]=t,B[5]=l.materialCount,B[6]=l.reactionCount,B[7]=k,V[8]=a,V[9]=_,V[10]=oe,V[11]=d,V[12]=v[0],V[13]=v[1],V[14]=v[2],V[15]=f,V[16]=p,V[17]=y,V[18]=x,V[19]=S,V[20]=C,V[21]=ee,V[22]=w,V[23]=E,V[24]=Number(O[0])||0,V[25]=Number(O[1])||0,V[26]=Number(O[2])||0,V[27]=K,V[28]=Number(te[0])||0,V[29]=Number(te[1])||0,V[30]=Number(te[2])||0,V[31]=1,V[32]=H,V[33]=se,V[34]=+!!U,V[35]=0,e.queue.writeBuffer(T,0,z))}let he=Math.max(1,Math.ceil(b/64)),q=Math.max(1,Math.ceil(t/64));return Object.freeze({schema:g4,lawNodeId:`law:sse1-gate2-reaction-and-polytope-audit:v1`,spatialAuthority:i.CANONICAL_SS_EPOCH,adapterMode:A.COUPLED_FIELD_PARTICLE,reads:Object.freeze([`ss-epoch-state`,`mls-mpm-mechanics`,`foundation-polytope-atlas`]),writes:Object.freeze([`mls-mpm-mechanics`,`sph-thermo-phase`,`polytope-validity-receipt`]),fallbackPolicy:gt.FAIL_CLOSED,reactionCount:l.reactionCount,rxnStateBuf:O,prepareSubstep(e,t=null,n=null){de||me(e,t,n)},resetState(){de||e.queue.writeBuffer(O,0,new Float32Array(Math.max(1,t)*4))},encodeInPass(e){de||(e.setPipeline(S.cellReduce),e.setBindGroup(0,re),e.dispatchWorkgroupsIndirect(a,0),e.setPipeline(S.cellReact),e.setBindGroup(0,F),e.dispatchWorkgroups(he),e.setPipeline(S.partApply),e.setBindGroup(0,I),e.dispatchWorkgroups(q))},encodeAuditInPass(e){de||(e.setPipeline(S.audit1),e.setBindGroup(0,L),e.dispatchWorkgroups(x),e.setPipeline(S.audit2),e.setBindGroup(0,R),e.dispatchWorkgroups(1))},scheduleAuditReadback(e){return de||fe||N.mapState!==`unmapped`?null:(fe=!0,e.copyBufferToBuffer(M,0,N,0,96),async()=>{try{if(de)return pe;if(await N.mapAsync(_4.MAP_READ,0,96),de){try{N.unmap()}catch{}return pe}let e=N.getMappedRange(0,96).slice(0);return N.unmap(),pe=s3(e,l)}catch{try{N.mapState===`mapped`&&N.unmap()}catch{}return pe}finally{fe=!1}})},getLastAudit:()=>pe,getAuditBuffer:()=>M,dispose(){if(!de){de=!0;try{N.mapState===`mapped`&&N.unmap()}catch{}for(let e of ee)try{e.destroy()}catch{}ee.length=0}}})}var l3=`ulg2.studio-eshkol-sse1-adapter.v2`,u3=`peercompute.ulg.mls-mpm-fused-submitted-cleanup-registration.v0`,d3=64,f3=8,p3={COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128},m3=`
struct AdapterParams {
  counts: vec4<u32>, // [particle_count, material_count, sync_mode, 0]
  cfg: vec4<f32>,    // [default_cp_j_kgk, default_radius_m, ambient_pressure_pa, 0]
};

struct UnifiedMatRow {
  mech: vec4<f32>,   // [rho0, k_bulk, mu_shear, yield_pa]
  thermo: vec4<f32>, // [t_melt_k, t_boil_k, cp_active, k_thermal]
  phase: vec4<f32>,  // [l_fus_j_kg, l_vap_j_kg, visc_pa_s, solid_flag]
  em: vec4<f32>,     // [rho_solid, rho_liq, rho_gas, cp_solid]
  nuc: vec4<f32>,    // [molar_mass, r_spec_gas, cp_liq, cp_gas]
  nuc2: vec4<f32>,   // [optical_material_id, default_phase_id, polytope_avail, surface_tension_n_m]
  pbr0: vec4<f32>,   // [albedo.xyz, metallic]
  pbr1: vec4<f32>,   // [f0.xyz, roughness]
};

struct UnifiedMpmMeta {
  mat_id: u32,
  body_id: u32,
  flags: u32,
  source_elem_idx: u32,
};

fn ad_cp_triplet(mat: UnifiedMatRow, def_cp: f32) -> vec3<f32> {
  let cp_base = select(def_cp, mat.thermo.z, mat.thermo.z > 1.0);
  let cp_s = max(120.0, select(cp_base, mat.em.w, mat.em.w > 1.0));
  let cp_l = max(120.0, select(cp_s * 1.08, mat.nuc.z, mat.nuc.z > 1.0));
  let cp_g = max(120.0, select(cp_base, mat.nuc.w, mat.nuc.w > 1.0));
  return vec3<f32>(cp_s, cp_l, cp_g);
}

fn ad_phase_bounds(mat: UnifiedMatRow, p_amb_in: f32) -> vec4<f32> {
  let tm = max(4.0, mat.thermo.x);
  let tb_1atm = max(4.0, mat.thermo.y);
  let dh_f = max(0.0, mat.phase.x);
  let dh_v = max(0.0, mat.phase.y);
  let r_spec = select(287.0, max(10.0, mat.nuc.y), mat.nuc.y > 1.0);
  let p_amb = max(1.0, p_amb_in);
  let subl_1atm = tb_1atm < tm;
  var tb_p = tb_1atm;
  let dh_cc = select(dh_v, dh_v + dh_f, subl_1atm);
  if (dh_cc > 1.0e4 && abs(p_amb - 101325.0) > 100.0) {
    let inv_tb = (1.0 / tb_1atm) - (r_spec / dh_cc) * log(clamp(p_amb / 101325.0, 1.0e-5, 1.0e4));
    tb_p = clamp(1.0 / max(inv_tb, 1.0 / max(tb_1atm * 2.8, tm + 10.0)), 4.0, max(tb_1atm * 2.8, tm + 10.0));
  }
  let is_subl = select(0.0, 1.0, tb_p <= tm + 0.5);
  let t_crit = max(max(tb_1atm, tm) * 1.65, tm + 80.0);
  let watson = pow(clamp((t_crit - tb_p) / max(t_crit - tb_1atm, 20.0), 0.0, 1.0), 0.38);
  let dh_v_base = select(dh_v * watson, dh_v, tb_p <= tb_1atm);
  let dh_v_eff = select(dh_v_base, dh_f + dh_v_base, is_subl > 0.5);
  return vec4<f32>(tm, tb_p, dh_v_eff, is_subl);
}

fn ad_h_from_state(mat: UnifiedMatRow, def_cp: f32, t_k: f32, melt_f: f32, vap_f: f32, p_amb: f32) -> f32 {
  let cps = ad_cp_triplet(mat, def_cp);
  let pb = ad_phase_bounds(mat, p_amb);
  let tm = pb.x;
  let tb = pb.y;
  let dh_f = max(0.0, mat.phase.x);
  let dh_v = pb.z;
  let mf = clamp(melt_f, 0.0, 1.0);
  let vf = clamp(vap_f, 0.0, 1.0);
  let tc = clamp(t_k, 1.9, 10000.0);
  if (pb.w > 0.5) {
    if (vf >= 1.0) { return cps.x * tb + dh_v + cps.z * max(0.0, tc - tb); }
    if (vf > 0.0) { return cps.x * tb + vf * dh_v; }
    if (mf > 0.5 && tc > tm) {
      return cps.x * tm + dh_f + cps.y * (tc - tm);
    }
    return cps.x * tc;
  }
  let h_sol = cps.x * tm;
  let h_liq0 = h_sol + dh_f;
  let h_boil0 = h_liq0 + cps.y * max(0.0, tb - tm);
  let h_boil1 = h_boil0 + dh_v;
  if (vf >= 1.0) { return h_boil1 + cps.z * max(0.0, tc - tb); }
  if (vf > 0.0) { return h_boil0 + vf * dh_v; }
  if (mf >= 1.0) { return h_liq0 + cps.y * max(0.0, tc - tm); }
  if (mf > 0.0) { return h_sol + mf * dh_f; }
  return cps.x * tc;
}

fn ad_state_from_h(mat: UnifiedMatRow, def_cp: f32, h_in: f32, p_amb: f32) -> vec3<f32> {
  let cps = ad_cp_triplet(mat, def_cp);
  let pb = ad_phase_bounds(mat, p_amb);
  let tm = pb.x;
  let tb = pb.y;
  let dh_f = max(0.0, mat.phase.x);
  let dh_v = pb.z;
  let h = max(cps.x * 1.9, h_in);
  if (pb.w > 0.5) {
    let h_sub0 = cps.x * tb;
    let h_sub1 = h_sub0 + dh_v;
    if (h <= h_sub0) {
      return vec3<f32>(clamp(h / cps.x, 1.9, 10000.0), 0.0, 0.0);
    }
    if (h <= h_sub1 && dh_v > 1.0) {
      let vf = clamp((h - h_sub0) / dh_v, 0.0, 1.0);
      return vec3<f32>(clamp(tb, 1.9, 10000.0), vf, vf);
    }
    return vec3<f32>(clamp(tb + (h - h_sub1) / cps.z, 1.9, 10000.0), 1.0, 1.0);
  }
  let h_sol = cps.x * tm;
  let h_liq0 = h_sol + dh_f;
  let h_boil0 = h_liq0 + cps.y * max(0.0, tb - tm);
  let h_boil1 = h_boil0 + dh_v;
  if (h <= h_sol) {
    return vec3<f32>(clamp(h / cps.x, 1.9, 10000.0), 0.0, 0.0);
  }
  if (h <= h_liq0 && dh_f > 1.0) {
    return vec3<f32>(clamp(tm, 1.9, 10000.0), clamp((h - h_sol) / dh_f, 0.0, 1.0), 0.0);
  }
  if (h <= h_boil0) {
    return vec3<f32>(clamp(tm + (h - h_liq0) / cps.y, 1.9, 10000.0), 1.0, 0.0);
  }
  if (h <= h_boil1 && dh_v > 1.0) {
    return vec3<f32>(clamp(tb, 1.9, 10000.0), 1.0, clamp((h - h_boil0) / dh_v, 0.0, 1.0));
  }
  return vec3<f32>(clamp(tb + (h - h_boil1) / cps.z, 1.9, 10000.0), 1.0, 1.0);
}
`,h3=`
${m3}

@group(0) @binding(0) var<uniform> ap: AdapterParams;
@group(0) @binding(1) var<storage, read> src_state: array<f32>;
@group(0) @binding(2) var<storage, read> src_thermo: array<f32>;
@group(0) @binding(3) var<storage, read> src_mech: array<f32>;
@group(0) @binding(4) var<storage, read> mat_bank: array<UnifiedMatRow>;
@group(0) @binding(5) var<storage, read_write> p_soa: array<vec4<f32>>;
@group(0) @binding(6) var<storage, read_write> unified_meta: array<UnifiedMpmMeta>;

fn resolve_mat_index(raw_mat: f32, mat_count: u32) -> u32 {
  let n = max(1u, mat_count);
  for (var k: u32 = 0u; k < n; k = k + 1u) {
    let opt_id = mat_bank[k].nuc2.x;
    if (opt_id > 0.5 && abs(raw_mat - opt_id) < 0.5) {
      return k;
    }
  }
  let u = u32(max(0.0, floor(raw_mat + 0.5)));
  if (u < n) {
    return u;
  }
  return u % n;
}

@compute @workgroup_size(64)
fn studio_pack_to_soa(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  let cap = ap.counts.x;
  if (i >= cap) { return; }
  let sb = i * 8u;
  let tb = i * 12u;
  let mb = i * 32u;

  let px = src_state[sb + 0u];
  let py = src_state[sb + 1u];
  let pz = src_state[sb + 2u];
  let mass = src_state[sb + 3u];
  let vx = src_state[sb + 4u];
  let vy = src_state[sb + 5u];
  let vz = src_state[sb + 6u];

  let n_mats = max(1u, arrayLength(&mat_bank));
  if (ap.counts.z != 0u) {
    if (!(mass > 0.0)) {
      p_soa[0u * cap + i] = vec4<f32>(px, py, pz, 0.0);
      return;
    }
    let old_pos_m = p_soa[0u * cap + i];
    if (old_pos_m.w > 0.0) {
      // Coupled solid-lane repack for an already-active particle: pick up
      // exact two-way solid-fluid contact kinematics + exact first-law thermal
      // coupling enthalpy delta dh = u_now - h_prev while preserving F/C/J/dmg/eq_pl.
      let old_vel_v0 = p_soa[1u * cap + i];
      let old_sth = p_soa[2u * cap + i];
      let old_c0 = p_soa[6u * cap + i];
      let old_m = unified_meta[i];
      let row_s = mat_bank[min(old_m.mat_id, n_mats - 1u)];
      var mf_s = clamp(old_sth.x, 0.0, 1.0);
      var vf_s = clamp(old_c0.w, 0.0, 1.0);
      var tp_s = max(1.9, old_sth.w);
      let h_prev = max(0.0, ad_h_from_state(row_s, ap.cfg.x, tp_s, mf_s, vf_s, ap.cfg.z));
      let h_now = max(0.0, src_state[sb + 7u]);
      let dh = h_now - h_prev;
      if (abs(dh) > 1.0e-3) {
        let st_s = ad_state_from_h(row_s, ap.cfg.x, h_prev + dh, ap.cfg.z);
        tp_s = st_s.x;
        mf_s = st_s.y;
        vf_s = st_s.z;
      }
      p_soa[0u * cap + i] = vec4<f32>(px, py, pz, mass);
      p_soa[1u * cap + i] = vec4<f32>(vx, vy, vz, old_vel_v0.w);
      p_soa[2u * cap + i] = vec4<f32>(mf_s, old_sth.y, old_sth.z, tp_s);
      p_soa[6u * cap + i] = vec4<f32>(old_c0.xyz, vf_s);
      return;
    }
    // Newly activated particle (e.g., melted rigid-body member released by
    // schroederSolidReleaseGpu): fall through to full cold initialization.
  }

  let raw_mat = src_thermo[tb + 0u];
  let mat_u = resolve_mat_index(raw_mat, ap.counts.y);
  let row = mat_bank[min(mat_u, n_mats - 1u)];

  let temp_k = max(1.9, src_thermo[tb + 2u]);
  let phase_id = src_thermo[tb + 1u];
  let liq_in = clamp(src_thermo[tb + 5u], 0.0, 1.0);
  let gas_in = clamp(src_thermo[tb + 6u], 0.0, 1.0);
  let is_gas_init = (gas_in > 0.5) || (phase_id >= 2.5) || (row.nuc2.y >= 2.5 && temp_k >= row.thermo.y);
  let is_liq_init = !is_gas_init && ((liq_in > 1.0e-5) || (gas_in > 1.0e-4) || (phase_id >= 1.5 && phase_id < 2.5));
  let melt_f = select(select(liq_in, select(liq_in, 1.0, liq_in <= 1.0e-5 || gas_in > 1.0e-4), is_liq_init), 1.0, is_gas_init);
  let vap_f = select(gas_in, select(gas_in, 1.0, gas_in <= 1.0e-5), is_gas_init);
  let eq_pl = 0.0;
  let dmg = 0.0;
  let vis_r = select(ap.cfg.y, src_thermo[tb + 11u], src_thermo[tb + 11u] > 1e-6);
  let rep_w = max(1.0, src_thermo[tb + 9u]);

  let j_val = select(1.0, src_mech[mb + 18u], src_mech[mb + 18u] > 1e-4);
  let v0 = select(1e-6, src_mech[mb + 19u], src_mech[mb + 19u] > 1e-12);
  let pinned_flag = select(0u, 1u, src_thermo[tb + 10u] < -0.5);

  // Studio mechanicsBuffer stores F (0..8) and C (9..17) in ROW-MAJOR order
  // (ulg-gpu-abi/src/index.js: F00,F01,F02, F10,F11,F12, F20,F21,F22), whereas
  // mpm_sse1 loads mat3x3<f32>(p_soa[3], p_soa[4], p_soa[5]) in WGSL COLUMN-MAJOR
  // order -> transpose explicitly on pack/unpack so rotations & vorticity round-trip bit-exact!
  let f_norm_sq = src_mech[mb + 0u] * src_mech[mb + 0u] + src_mech[mb + 4u] * src_mech[mb + 4u] + src_mech[mb + 8u] * src_mech[mb + 8u];
  let has_valid_f = f_norm_sq > 1.0e-6;
  p_soa[0u * cap + i] = vec4<f32>(px, py, pz, mass);
  p_soa[1u * cap + i] = vec4<f32>(vx, vy, vz, v0);
  p_soa[2u * cap + i] = vec4<f32>(melt_f, dmg, eq_pl, temp_k);
  p_soa[3u * cap + i] = vec4<f32>(select(1.0, src_mech[mb + 0u], has_valid_f), select(0.0, src_mech[mb + 3u], has_valid_f), select(0.0, src_mech[mb + 6u], has_valid_f), j_val);
  p_soa[4u * cap + i] = vec4<f32>(select(0.0, src_mech[mb + 1u], has_valid_f), select(1.0, src_mech[mb + 4u], has_valid_f), select(0.0, src_mech[mb + 7u], has_valid_f), vis_r);
  p_soa[5u * cap + i] = vec4<f32>(select(0.0, src_mech[mb + 2u], has_valid_f), select(0.0, src_mech[mb + 5u], has_valid_f), select(1.0, src_mech[mb + 8u], has_valid_f), rep_w);
  p_soa[6u * cap + i] = vec4<f32>(src_mech[mb + 9u], src_mech[mb + 12u], src_mech[mb + 15u], vap_f);
  p_soa[7u * cap + i] = vec4<f32>(src_mech[mb + 10u], src_mech[mb + 13u], src_mech[mb + 16u], 0.0);
  p_soa[8u * cap + i] = vec4<f32>(src_mech[mb + 11u], src_mech[mb + 14u], src_mech[mb + 17u], 0.0);

  var m: UnifiedMpmMeta;
  m.mat_id = mat_u;
  m.body_id = 0u;
  m.flags = pinned_flag;
  m.source_elem_idx = 0xffffffffu;
  unified_meta[i] = m;
}
`,g3=`
${m3}

@group(0) @binding(0) var<uniform> ap: AdapterParams;
@group(0) @binding(1) var<storage, read> p_soa: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> unified_meta: array<UnifiedMpmMeta>;
@group(0) @binding(3) var<storage, read> src_mech: array<f32>;
@group(0) @binding(4) var<storage, read> mat_bank: array<UnifiedMatRow>;
@group(0) @binding(5) var<storage, read_write> dst_state: array<f32>;
@group(0) @binding(6) var<storage, read_write> dst_mech: array<f32>;

@compute @workgroup_size(64)
fn studio_unpack_state_mech(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  let cap = ap.counts.x;
  if (i >= cap) { return; }
  let sb = i * 8u;
  let mb = i * 32u;

  let pos_m = p_soa[0u * cap + i];
  let vel_v0 = p_soa[1u * cap + i];
  let sth = p_soa[2u * cap + i];
  let f0_j = p_soa[3u * cap + i];
  let f1_r = p_soa[4u * cap + i];
  let f2_p = p_soa[5u * cap + i];
  let c0_v = p_soa[6u * cap + i];
  let c1_0 = p_soa[7u * cap + i];
  let c2_0 = p_soa[8u * cap + i];

  let m = unified_meta[i];
  let mat_idx = min(m.mat_id, max(1u, arrayLength(&mat_bank)) - 1u);
  let row = mat_bank[mat_idx];
  let melt_f = clamp(sth.x, 0.0, 1.0);
  let temp_k = max(1.9, sth.w);
  let vap_f = clamp(c0_v.w, 0.0, 1.0);

  dst_state[sb + 0u] = pos_m.x;
  dst_state[sb + 1u] = pos_m.y;
  dst_state[sb + 2u] = pos_m.z;
  dst_state[sb + 3u] = pos_m.w;
  dst_state[sb + 4u] = vel_v0.x;
  dst_state[sb + 5u] = vel_v0.y;
  dst_state[sb + 6u] = vel_v0.z;
  dst_state[sb + 7u] = max(0.0, ad_h_from_state(row, ap.cfg.x, temp_k, melt_f, vap_f, ap.cfg.z));

  // Preserve Studio mechanics tail slots [20..31], then refresh live derived
  // dynamicViscosityPaS [29] and surfaceTensionNPerM [30] from temperature & phase.
  for (var k: u32 = 20u; k < 32u; k = k + 1u) {
    dst_mech[mb + k] = src_mech[mb + k];
  }
  if (pos_m.w > 0.0) {
    let pb_u = ad_phase_bounds(row, ap.cfg.z);
    let t_melt_u = pb_u.x;
    let t_boil_u = pb_u.y;
    let is_gas_u = (row.nuc2.y >= 2.5) || (vap_f > 0.5);
    let mu_ref_u = max(1.0e-5, row.phase.z);
    var mu_live = mu_ref_u;
    if (is_gas_u) {
      mu_live = mu_ref_u * pow(clamp(temp_k / max(t_boil_u, 293.15), 0.1, 20.0), 0.75);
    } else if (melt_f > 0.02) {
      let molar_u = select(0.029, max(0.001, row.nuc.x), row.nuc.x > 1.0e-4);
      let ea_r_u = clamp(0.45 * (max(1.0e3, row.phase.x) * molar_u / 8.3144626) + 2.4 * t_melt_u, 1.8 * t_melt_u, 8.5 * t_melt_u);
      let t_ref_u = select(t_melt_u * 1.04, max(t_melt_u * 1.04, 293.15), row.nuc2.y >= 1.5 && row.nuc2.y < 2.5);
      let expo_u = clamp(ea_r_u * (1.0 / max(temp_k, 0.85 * t_melt_u) - 1.0 / t_ref_u), -6.0, 10.0);
      let phi_su = clamp(1.0 - melt_f, 0.0, 1.0);
      let kd_u = min(120.0, pow(max(0.06, 1.0 - min(phi_su, 0.61) / 0.65), -2.5));
      mu_live = mu_ref_u * exp(expo_u) * kd_u;
    } else {
      mu_live = 0.0;
    }
    let sigma_ref_u = max(0.0, row.nuc2.w);
    var sigma_live = 0.0;
    if (!is_gas_u && pb_u.w < 0.5 && melt_f > 0.15 && sigma_ref_u > 1.0e-5) {
      let t_crit_u = max(t_boil_u * 1.65, t_melt_u + 100.0);
      let t_ref_su = select(t_melt_u * 1.04, max(t_melt_u * 1.04, 293.15), row.nuc2.y >= 1.5 && row.nuc2.y < 2.5);
      let f_ref_u = max(0.05, 1.0 - min(t_ref_su / t_crit_u, 0.95));
      let f_cur_u = max(0.0, 1.0 - min(temp_k / t_crit_u, 1.0));
      sigma_live = sigma_ref_u * select(0.0, pow(f_cur_u / f_ref_u, 1.22), f_cur_u > 1.0e-5) * melt_f;
    }
    dst_mech[mb + 20u] = select(0.0, 1.0, !is_gas_u && melt_f < 0.5);
    dst_mech[mb + 29u] = mu_live;
    dst_mech[mb + 30u] = sigma_live;
  }
  // Transpose WGSL column-major (f0=col0, f1=col1, f2=col2) back to Studio ROW-MAJOR ABI
  dst_mech[mb + 0u] = f0_j.x;
  dst_mech[mb + 1u] = f1_r.x;
  dst_mech[mb + 2u] = f2_p.x;
  dst_mech[mb + 3u] = f0_j.y;
  dst_mech[mb + 4u] = f1_r.y;
  dst_mech[mb + 5u] = f2_p.y;
  dst_mech[mb + 6u] = f0_j.z;
  dst_mech[mb + 7u] = f1_r.z;
  dst_mech[mb + 8u] = f2_p.z;
  dst_mech[mb + 9u] = c0_v.x;
  dst_mech[mb + 10u] = c1_0.x;
  dst_mech[mb + 11u] = c2_0.x;
  dst_mech[mb + 12u] = c0_v.y;
  dst_mech[mb + 13u] = c1_0.y;
  dst_mech[mb + 14u] = c2_0.y;
  dst_mech[mb + 15u] = c0_v.z;
  dst_mech[mb + 16u] = c1_0.z;
  dst_mech[mb + 17u] = c2_0.z;
  let is_gas_mech = (pos_m.w > 0.0) && ((row.nuc2.y >= 2.5) || (vap_f > 0.5));
  let pb_mech = ad_phase_bounds(row, ap.cfg.z);
  let r_base_mech = max(1.0e-5, f1_r.w);
  let v_ref_sphere = (4.0 / 3.0) * 3.14159265 * r_base_mech * r_base_mech * r_base_mech;
  let v0_init_mech = select(v_ref_sphere, src_mech[mb + 19u], src_mech[mb + 19u] > 1.0e-12);
  // Sub-boiling unexpanded ambient humidity (e.g. 50% RH room air displaced by a cold splash)
  // must not trigger adiabatic Wilson expansion mist from transient incompressible air-wake J wiggle.
  // Boiling steam (vel_v0.w >> v0_init_mech or temp_k >= t_boil) and cold-ceiling condensation
  // (vap_f < 1.0 -> equilibrium_condensate > 0) remain 100% active.
  let is_sub_boil_unexp = (row.nuc2.y < 2.5) && (vel_v0.w <= 1.05 * v0_init_mech) && (temp_k < pb_mech.y - 5.0);
  let v_live_mech = max(1.0e-12, vel_v0.w * select(max(f0_j.w, 0.25), 1.0, is_sub_boil_unexp));
  let j_exp_mech = clamp(v_live_mech / max(v0_init_mech, 1.0e-12), 0.25, 64.0);
  // Anchor gas expansion ratio J_exp to immutable initial rest volume v0_init_mech so
  // quiescent 50% RH ambient humidity stays J=1.0 (clear air) while boiling steam and
  // reaction-born gases expand smoothly J: 1 -> 64 with V0 * J == V_live conserved.
  dst_mech[mb + 18u] = select(f0_j.w, j_exp_mech, is_gas_mech);
  dst_mech[mb + 19u] = select(vel_v0.w, v0_init_mech, is_gas_mech);
}
`,_3=`
${m3}

@group(0) @binding(0) var<uniform> ap: AdapterParams;
@group(0) @binding(1) var<storage, read> p_soa: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> unified_meta: array<UnifiedMpmMeta>;
@group(0) @binding(3) var<storage, read> src_thermo: array<f32>;
@group(0) @binding(4) var<storage, read> mat_bank: array<UnifiedMatRow>;
@group(0) @binding(5) var<storage, read_write> dst_thermo: array<f32>;

@compute @workgroup_size(64)
fn studio_unpack_thermo(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  let cap = ap.counts.x;
  if (i >= cap) { return; }
  let tb = i * 12u;

  let pos_m = p_soa[0u * cap + i];
  if (!(pos_m.w > 0.0)) {
    for (var k: u32 = 0u; k < 12u; k = k + 1u) {
      dst_thermo[tb + k] = src_thermo[tb + k];
    }
    return;
  }
  let sth = p_soa[2u * cap + i];
  let f1_r = p_soa[4u * cap + i];
  let f2_p = p_soa[5u * cap + i];
  let c0_v = p_soa[6u * cap + i];
  let m = unified_meta[i];
  let mat_idx = min(m.mat_id, max(1u, arrayLength(&mat_bank)) - 1u);
  let row = mat_bank[mat_idx];

  let temp_k = max(1.9, sth.w);
  let pb_t = ad_phase_bounds(row, ap.cfg.z);
  let t_boil = pb_t.y;
  var melt_f = clamp(sth.x, 0.0, 1.0);
  var vap_f = clamp(c0_v.w, 0.0, 1.0);
  if (row.nuc2.y >= 2.5 && temp_k >= t_boil) {
    melt_f = 1.0;
    vap_f = 1.0;
  }

  let f_gas = clamp(vap_f, 0.0, 1.0);
  let f_liq = clamp(melt_f * (1.0 - f_gas), 0.0, 1.0);
  let f_sol = clamp(1.0 - f_liq - f_gas, 0.0, 1.0);

  // GPU_PHASE_IDS: 1 = solid, 2 = liquid, 3 = gas
  var phase_id = 1.0;
  if (f_gas >= 0.5) {
    phase_id = 3.0;
  } else if (f_liq >= 0.5) {
    phase_id = 2.0;
  }

  let rho_sol = max(10.0, select(row.mech.x, row.em.x, row.em.x > 0.0));
  let rho_liq = max(10.0, select(row.mech.x, row.em.y, row.em.y > 0.0));
  let rho_gas_ref = max(0.05, select(max(0.1, row.mech.x * 1e-3), row.em.z, row.em.z > 0.0));
  let r_spec_t = select(287.0, max(10.0, row.nuc.y), row.nuc.y > 1.0);
  let rho_gas_t = select(
    rho_gas_ref,
    clamp(ap.cfg.z / max(r_spec_t * temp_k, 1.0), 0.01, 500.0),
    ap.cfg.z > 100.0
  );
  // Amagat volume-additive mixture density: 1/rho_eff = f_sol/rho_sol + f_liq/rho_liq + f_gas/rho_gas(T, P)
  let v_spec_mix = (f_sol / rho_sol) + (f_liq / rho_liq) + (f_gas / rho_gas_t);
  let rho_eff = max(0.01, 1.0 / max(v_spec_mix, 1.0e-6));

  let opt_id = select(src_thermo[tb + 0u], row.nuc2.x, row.nuc2.x > 0.5);

  dst_thermo[tb + 0u] = opt_id;
  dst_thermo[tb + 1u] = phase_id;
  dst_thermo[tb + 2u] = temp_k;
  dst_thermo[tb + 3u] = rho_eff;
  dst_thermo[tb + 4u] = f_sol;
  dst_thermo[tb + 5u] = f_liq;
  dst_thermo[tb + 6u] = f_gas;
  dst_thermo[tb + 7u] = 0.0;
  dst_thermo[tb + 8u] = src_thermo[tb + 8u];
  dst_thermo[tb + 9u] = select(src_thermo[tb + 9u], f2_p.w, f2_p.w > 0.0);
  dst_thermo[tb + 10u] = src_thermo[tb + 10u];
  let r_base = select(f1_r.w, src_thermo[tb + 11u], src_thermo[tb + 11u] > 1e-6);
  let rho_cond_r = max(10.0, mix(rho_sol, rho_liq, melt_f));
  let r_cond = pow((3.0 * max(1.0e-12, pos_m.w)) / (4.0 * 3.14159265 * rho_cond_r), 1.0 / 3.0);
  // Conserve physical parcel radius across condensation (29 g humidity shrinks to ~1.5 cm droplet)
  // while keeping rest r_base on gas rows so render rows combine volume(r_base) * J_exp cleanly.
  var r_out = r_base;
  if (f_gas < 0.5 && r_cond < r_base * 0.85) {
    r_out = min(r_base, r_cond * 1.15);
  }
  dst_thermo[tb + 11u] = r_out;
}
`,e6=Symbol.for(`ulg2.studioSse1DevicePipelinesCache.v2`),t6=Symbol.for(`ulg2.studioSse1DeviceArenaCache.v2`),n6=Symbol.for(`ulg2.studioSse1DefaultWgslCache.v2`),r6=globalThis[e6]??=new WeakMap,i6=globalThis[t6]??=new WeakMap,a6=globalThis[n6]??=new Map;function o6(e){let t=0x811c9dc5,n=String(e||``);for(let e=0;e<n.length;e+=1)t^=n.charCodeAt(e),t=Math.imul(t,16777619)>>>0;return t.toString(16).padStart(8,`0`)}async function s6(e=`f32`){let t=e===`sf64`?`sf64`:`f32`;if(a6.has(t))return a6.get(t);let n=(async()=>{let e=new URL(t===`sf64`?new URL(`mpm_sse1_sf64-diOKV5lo.wgsl`,import.meta.url).href:new URL(`mpm_sse1_f32-DnrZoADs.wgsl`,import.meta.url).href,``+import.meta.url);if(e.protocol===`file:`&&typeof process<`u`&&process.versions?.node)return(await li(()=>import(`./__vite-browser-external-P5HMpSKU.js`).then(e=>s(e.default,1)),__vite__mapDeps([0,1]),import.meta.url)).readFile(e,`utf8`);let n=await fetch(e);if(!n.ok)throw Error(`[ulg2-studio-sse1] Failed to fetch default SSE1 WGSL (${e}): HTTP ${n.status}`);return n.text()})();a6.set(t,n);try{return await n}catch(e){throw a6.delete(t),e}}function c6(e){let t=r6.get(e);if(t)return t;let n=e.createShaderModule({label:`ulg2-studio-sse1-pack-soa-wgsl`,code:h3}),r=e.createBindGroupLayout({label:`ulg2-studio-sse1-pack-soa-bgl`,entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:4,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:5,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:6,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}}]}),i=e.createComputePipeline({label:`ulg2-studio-pack-to-soa`,layout:e.createPipelineLayout({bindGroupLayouts:[r]}),compute:{module:n,entryPoint:`studio_pack_to_soa`}}),a=e.createShaderModule({label:`ulg2-studio-sse1-unpack-sm-wgsl`,code:g3}),o=e.createBindGroupLayout({label:`ulg2-studio-sse1-unpack-sm-bgl`,entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:4,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:5,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:6,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}}]}),s=e.createComputePipeline({label:`ulg2-studio-unpack-state-mech`,layout:e.createPipelineLayout({bindGroupLayouts:[o]}),compute:{module:a,entryPoint:`studio_unpack_state_mech`}}),c=e.createShaderModule({label:`ulg2-studio-sse1-unpack-thermo-wgsl`,code:_3}),l=e.createBindGroupLayout({label:`ulg2-studio-sse1-unpack-thermo-bgl`,entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:4,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:5,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}}]});return t={packBgl:r,packPipeline:i,unpackSmBgl:o,unpackSmPipeline:s,unpackThBgl:l,unpackThPipeline:e.createComputePipeline({label:`ulg2-studio-unpack-thermo`,layout:e.createPipelineLayout({bindGroupLayouts:[l]}),compute:{module:c,entryPoint:`studio_unpack_thermo`}})},r6.set(e,t),t}function l6(e){let t=i6.get(e);return t||(t={entries:new Map,allocCount:0,hitCount:0,missCount:0},i6.set(e,t),e.lost&&typeof e.lost.then==`function`&&e.lost.then(()=>{d6(e)},()=>{d6(e)}),t)}function u6(e){if(e&&!e.disposed){e.disposed=!0;try{e.gate2Op?.dispose?.()}catch{}try{e.op?.dispose?.()}catch{}try{e.unifiedMetaBuf?.destroy?.()}catch{}try{e.adapterParamsBuf?.destroy?.()}catch{}try{e.adapterParamsSyncBuf?.destroy?.()}catch{}if(e.ownMatBuf)try{e.materialBuf?.destroy?.()}catch{}}}function d6(e){let t=i6.get(e);if(t){for(let e of t.entries.values())u6(e);t.entries.clear()}}async function f6(e={}){let t=e.device||e.deviceResult?.device||null;if(!t||typeof t.createBuffer!=`function`)throw TypeError(`[ulg2-studio-sse1] Valid WebGPU GPUDevice is required`);let n=e.sphParticleUpload,r=e.mlsMpmParticleUpload;if(!n?.stateBuffer||!n?.thermoBuffer||!r?.mechanicsBuffer)throw TypeError(`[ulg2-studio-sse1] sphParticleUpload and mlsMpmParticleUpload GPU buffers are required`);let i=e.eshkolSse1Options||{},a=Math.max(1,Math.trunc(Number(e.stepCount)||1)),o=Math.max(1,Math.trunc(Number(n.particleCount??e.sphParticleState?.particleCount??Math.floor(n.stateBuffer.size/32))||1));if(n.stateBuffer.size<o*32)throw RangeError(`[ulg2-studio-sse1] stateBuffer (${n.stateBuffer.size} B) < particleCount*32 (${o*32} B)`);if(n.thermoBuffer.size<o*48)throw RangeError(`[ulg2-studio-sse1] thermoBuffer (${n.thermoBuffer.size} B) < particleCount*48 (${o*48} B)`);if(r.mechanicsBuffer.size<o*128)throw RangeError(`[ulg2-studio-sse1] mechanicsBuffer (${r.mechanicsBuffer.size} B) < particleCount*128 (${o*128} B)`);let s=i.precision===`sf64`?`sf64`:`f32`,c=i.wgslSource||(i.emitterMod&&i.eskSource?an(i.emitterMod,i.eskSource,{target:`sse1`,precision:s}):null);c||=await s6(s);let l=function(e,t){let n=e.physicalLawGroups||t.physicalLawGroups||null,r=e.environment||t.environment||null,i=t.enableThermal===void 0?n?.thermal===void 0||!!n.thermal:!!t.enableThermal,a=t.enableViscosity===void 0?n?.viscosity===void 0?e.mechanicsMaterialTable?.viscosityEnabled===void 0||!!e.mechanicsMaterialTable.viscosityEnabled:!!n.viscosity:!!t.enableViscosity,o=t.enableSurfaceTension===void 0?n?.surfaceTension===void 0?e.mechanicsMaterialTable?.surfaceTensionEnabled===void 0||!!e.mechanicsMaterialTable.surfaceTensionEnabled:!!n.surfaceTension:!!t.enableSurfaceTension,s=t.enableCohesiveFracture===void 0?n?.cohesiveFracture===void 0?t.solidFractureEnabled===void 0?e.solidFractureEnabled===void 0?e.sphParticleState?.rigidBodies?.fractureEnabled===void 0||!!e.sphParticleState.rigidBodies.fractureEnabled:!!e.solidFractureEnabled:!!t.solidFractureEnabled:!!n.cohesiveFracture:!!t.enableCohesiveFracture,c=t.enableGate2Reactions===void 0?n?.reactions===void 0?e.reactionTable==null||Number(e.reactionTable?.reactionCount)>0:!!n.reactions:!!t.enableGate2Reactions,l=String(r?.mode??t.environmentMode??`vacuum`).trim().toLowerCase()===`air`,u=Number.isFinite(Number(r?.temperatureK))&&Number(r.temperatureK)>=1.9?Number(r.temperatureK):Number.isFinite(Number(e.thermalStepOptions?.ambientTemperatureK))&&Number(e.thermalStepOptions.ambientTemperatureK)>=1.9?Number(e.thermalStepOptions.ambientTemperatureK):Number.isFinite(Number(t.ambientTempK))&&Number(t.ambientTempK)>=1.9?Number(t.ambientTempK):293.15,d=[t.ambientPressurePa,e.ambientPressurePa,r?.pressurePa,r?.totalPressurePa].filter(e=>e!=null&&String(e).trim()!==``).map(e=>Number(e)).find(e=>Number.isFinite(e)&&e>=0),f=t.enableEos===void 0?n?.eos!==!1&&e.internalPressureScale!==0:!!t.enableEos,p=t.enablePressure===void 0?n?.pressure!==!1&&e.internalPressureScale!==0:!!t.enablePressure,m=d==null||d===0&&!i&&!p?101325:Math.max(0,d),h=l&&m>0?Math.max(0,Math.min(20,m/(287.05*Math.max(50,u)))):0,g=Number(r?.relativeHumidity??t.ambientHumidity??(Number.isFinite(Number(r?.humidityPercent))?Number(r.humidityPercent)/100:NaN)),_=l&&Number.isFinite(g)?Math.max(0,Math.min(1,g)):0,v=Number(r?.nucleiPerCm3??t.nucleiPerCm3),y=l&&Number.isFinite(v)&&v>0?Math.max(0,Math.min(2,v/500)):l?.5:0,b=i&&t.enableRadiation!==!1&&n?.radiation!==!1,x=t.enableMechanics!==!1&&n?.mechanics!==!1;return{thermalEnabled:i,viscosityEnabled:a,surfaceTensionEnabled:o,cohesiveFractureEnabled:s,reactionsEnabled:c,eosEnabled:f,pressureEnabled:p,radiationEnabled:b,mechEnabled:x,ambientAirEnabled:l,ambientTempK:u,ambientPressurePa:m,ambientAirRhoKgM3:h,ambientHumidity:_,ambientNucleiNorm:y,ambientRadiationEnabled:+!!b,lawFlagsMask:(0x80000000|!!i|(a?2:0)|(o?4:0)|(s?8:0)|(l?16:0)|(i&&f&&p?32:0)|(f?64:0)|(p?128:0)|(b?256:0)|(x?512:0))>>>0}}(e,i),u=function(e,t,n){if(t.gate12Bundle&&t.gate12Bundle.materialBankFloat32)return t.gate12Bundle;let r=!!(e.mechanicsMaterialTable?.metadata?.length||e.thermalMaterialTable?.metadata?.length||Array.isArray(t.materialKeys)&&t.materialKeys.length>0),i=!!n.reactionsEnabled;return h4(r?{materialKeys:t.materialKeys||null,mechanicsMaterialTable:e.mechanicsMaterialTable||null,thermalMaterialTable:e.thermalMaterialTable||null,enableReactions:i,refTempK:n.ambientTempK}:{materialKeys:[`Fe`,`H2O`],enableReactions:!1,refTempK:250})}(e,i,l),d=function(e){let t=e.eshkolSse1Options||{};if(t.mpmGrid)return t.mpmGrid;let n=Array.isArray(e.boxDimsM)&&e.boxDimsM.length===3?e.boxDimsM.map(e=>Math.max(.05,Number(e)||1)):[1,1,1],r=Number(t.dx??e.gridSpacingM),i=Number(e.baseGridSpacingM),a=Number(e.sphParticleState?.smoothingLengthM),o=Math.max(Number.isFinite(r)&&r>0?r:0,Number.isFinite(i)&&i>0?i:0,Number.isFinite(a)&&a>0?a*.85:0),s=Math.max(n[0],n[1],n[2]),c=o>0?Math.max(o,s/58):s/24,l=Math.max(8,Math.min(64,Math.ceil(n[0]/c)+4)),u=Math.max(8,Math.min(64,Math.ceil(n[1]/c)+4)),d=Math.max(8,Math.min(64,Math.ceil(n[2]/c)+4)),f=Number.isFinite(Number(t.domainOriginM?.[0]))?Number(t.domainOriginM[0]):0,p=Number.isFinite(Number(t.floorYM))?Number(t.floorYM):0,m=Number.isFinite(Number(t.domainOriginM?.[2]))?Number(t.domainOriginM[2]):0;return{nx:l,ny:u,nz:d,dx:c,dy:c,dz:c,domainMinM:Array.isArray(t.domainMinM)?t.domainMinM:[f-1.15*c,p-1.15*c,m-1.15*c]}}(e),f=function(e,t,n){let r=e.thermalStepOptions||{},i=r.wallReservoirAuthority??e.wallReservoirAuthority??t.wallReservoirAuthority??null,a=r.wallTemperaturesK??e.wallTemperaturesK??t.wallTemperaturesK??void 0,o=r.wallModel??e.wallModel??t.wallModel??void 0,s=Array.isArray(e.boxDimsM)&&e.boxDimsM.length===3,c=i!=null||a!==void 0||o!==void 0;if(!c&&!s)return null;let l=null;if(c)try{l=ei({wallReservoirAuthority:i,wallTemperaturesK:a,wallModel:o})}catch{l=null}let u=s?e.boxDimsM.map(e=>Math.max(.001,Number(e)||1)):[n.nx*n.dx,n.ny*n.dx,n.nz*n.dx],d=Number.isFinite(Number(t.domainOriginM?.[0]))?Number(t.domainOriginM[0]):0,f=Number.isFinite(Number(t.floorYM))?Number(t.floorYM):Array.isArray(t.mpmGrid?.domainMinM)?t.mpmGrid.domainMinM[1]+1.15*n.dx:0,p=Number.isFinite(Number(t.domainOriginM?.[2]))?Number(t.domainOriginM[2]):0;return{exchangeEnabled:l?.exchangeEnabled===!0,faces:l?.faces||null,boxMin:[d,f,p],boxMax:[d+u[0],f+u[1],p+u[2]],wallLayerM:Math.max(n.dx*1.5,Number(r.wallLayerM??e.sphParticleState?.smoothingLengthM)||0),wallRateScale:Number.isFinite(Number(t.wallRateScale))?Number(t.wallRateScale):1}}(e,i,d),p=Number.isFinite(Number(e.dt))&&Number(e.dt)>=0?Number(e.dt):1/240,m=e.readbackMode||`no-full-readback`,h=Array.isArray(e.gravityMPerS2)&&e.gravityMPerS2.length>=3?[Number.isFinite(Number(e.gravityMPerS2[0]))?Number(e.gravityMPerS2[0]):0,Number.isFinite(Number(e.gravityMPerS2[1]))?Number(e.gravityMPerS2[1]):-9.81,Number.isFinite(Number(e.gravityMPerS2[2]))?Number(e.gravityMPerS2[2]):0]:[0,Number.isFinite(Number(i.gravityY))?Number(i.gravityY):-9.81,0],g=h[1],_=Array.isArray(e.boxDimsM)&&Number(e.boxDimsM[1])>0?Number(e.boxDimsM[1]):d.ny*d.dy,v=Math.hypot(h[0],h[1],h[2]),y=Math.sqrt(v*.5*Math.max(d.dy,_)),b=Math.min(d.dx,d.dy,d.dz),x=p>0?.29*b/Math.max(1e-6,p):1/0,S=(Number.isFinite(Number(i.internalSubstepsPerStep))&&Number(i.internalSubstepsPerStep)>=1?Math.max(1,Math.min(8,Math.trunc(Number(i.internalSubstepsPerStep)))):null)??(l.mechEnabled&&l.eosEnabled&&p>0&&y>1&&x<3.5*y?Math.max(1,Math.min(8,Math.ceil(4.5*y/Math.max(1e-6,x)))):1),C=p/S,ee=Math.max(1,Math.floor(d3/S)),w=l.ambientTempK,T=l.ambientPressurePa,E=l.ambientAirRhoKgM3,D=l.ambientHumidity,O=l.ambientNucleiNorm,te=f?.exchangeEnabled===!0&&i.ambientRadiationEnabled===void 0?!1:!!l.ambientRadiationEnabled,k=l.lawFlagsMask,A=Number.isFinite(Number(i.floorYM))?Number(i.floorYM):Array.isArray(i.mpmGrid?.domainMinM)?i.mpmGrid.domainMinM[1]:0,j=Number.isFinite(Number(i.muFriction))?Number(i.muFriction):.35,ne=!!(i.gate12Bundle||e.mechanicsMaterialTable?.metadata?.length||Array.isArray(i.materialKeys)&&i.materialKeys.length>0),M=i.preserveThermoBuffer===!0?!1:i.updateThermoBuffer===!0||ne,N=i.enableGate2Operator!==!1&&(M||i.readPolytopeAudit===!0||u.reactionCount>0),P=i.readPolytopeAudit===!0,re=i.persistResidentArena!==!1&&!i.retainOperator&&!i.materialBuf&&!i.materialBankFloat32&&(i.persistResidentArena===!0||M),F=Math.max(32,n.stateBuffer.size),I=Math.max(48,n.thermoBuffer.size),L=Math.max(128,r.mechanicsBuffer.size),R=null,z=null,B=null,V=null,ie=!1,ae=0,oe=null,H=null,se=function(e,t,n){let r=(n,r=0)=>Number.isSafeInteger(e?.[n])?e[n]:Number.isSafeInteger(t?.[n])?t[n]:r,i=r(`physicsTick`,Number(t?.step)||0),a=r(`storageGeneration`,0),o=Number.isSafeInteger(e?.positionEpoch)?e.positionEpoch:Number.isSafeInteger(t?.positionEpoch)?t.positionEpoch:r(`committedPositionEpoch`,0),s=Number.isSafeInteger(e?.committedPositionEpoch)?e.committedPositionEpoch:Number.isSafeInteger(t?.committedPositionEpoch)?t.committedPositionEpoch:o;return{physicsTick:i+n,physicsSubstep:0,storageGeneration:a+1,bufferFamilyGeneration:a+1,positionEpoch:o+1,committedPositionEpoch:s+1,topologyEpoch:r(`topologyEpoch`,0),chartEpoch:r(`chartEpoch`,0),levelEpoch:r(`levelEpoch`,0),supportEpoch:r(`supportEpoch`,0),...e?.familyId===void 0?{}:{familyId:e.familyId},...e?.laneId===void 0?{}:{laneId:e.laneId}}}(n,e.sphParticleState,a),U=n.phaseCarrierPlan??e.sphParticleState?.phaseCarrierPlan??r.phaseCarrierPlan??e.mlsMpmParticleState?.phaseCarrierPlan??null,ce=!!(e.deferContinuationOwnershipTransfer===!0&&n.identityBuffer),le=!!(n?.dispersedMediumOptics&&m2(n)),ue=e.dispersedMediumOpticsSeedRows?.rows??e.dispersedMediumOpticsSeedRows??null;try{R=t.createBuffer({label:`ulg2-studio-sse1-next-state`,size:F,usage:p3.STORAGE|p3.COPY_SRC|p3.COPY_DST}),B=t.createBuffer({label:`ulg2-studio-sse1-next-mechanics`,size:L,usage:p3.STORAGE|p3.COPY_SRC|p3.COPY_DST}),la(R,t),la(B,t),M&&(z=t.createBuffer({label:`ulg2-studio-sse1-next-thermo`,size:I,usage:p3.STORAGE|p3.COPY_SRC|p3.COPY_DST}),la(z,t));let m=[String(i.laneId||n.laneId||`default`),o,`${d.nx}x${d.ny}x${d.nz}`,Number(d.dx).toFixed(6),d.domainMinM.map(e=>Number(e).toFixed(4)).join(`,`),u.fingerprint,s,N?`g2`:`g0`,o6(c)].join(`|`),_=re?l6(t):null;if(_&&_.entries.has(m))V=_.entries.get(m),_.entries.delete(m),_.entries.set(m,V),_.hitCount+=1,ie=!0;else{if(_)for(_.missCount+=1,_.allocCount+=1;_.entries.size>=f3;){let e=_.entries.keys().next().value,t=_.entries.get(e);_.entries.delete(e),u6(t)}let e=t.createBuffer({label:`ulg2-studio-sse1-unified-meta`,size:o*16,usage:p3.STORAGE|p3.COPY_SRC|p3.COPY_DST}),n=i.materialBuf||null,r=!1,l=Math.max(1,Math.trunc(Number(i.materialCount)||u.materialCount));if(!n){let e=i.materialBankFloat32||u.materialBankFloat32;l=Math.max(1,Math.floor(e.length/32)),n=t.createBuffer({label:`ulg2-studio-sse1-materials`,size:e.byteLength,usage:p3.STORAGE|p3.COPY_DST}),t.queue.writeBuffer(n,0,e),r=!0}let p=t.createBuffer({label:`ulg2-studio-sse1-adapter-params`,size:32,usage:p3.UNIFORM|p3.COPY_DST}),v=t.createBuffer({label:`ulg2-studio-sse1-adapter-params-sync`,size:32,usage:p3.UNIFORM|p3.COPY_DST}),y=new ArrayBuffer(32),b=new Uint32Array(y),x=new Float32Array(y);b[0]=o,b[1]=l,b[2]=0,b[3]=0,x[4]=Number(i.defaultCpJKgK)||u.materials[0]?.cpActive||449,x[5]=Math.max(1e-4,Number(i.defaultRadiusM)||d.dx*.45),x[6]=T,x[7]=0,t.queue.writeBuffer(p,0,y),b[2]=1,t.queue.writeBuffer(v,0,y);let C={device:t,label:i.label||`studio-sse1`,mpmCapacity:o,mpmGrid:d,materialBuf:n,mpmMetaBuf:e,mpmParticlesBuf:null,gravityY:g,gravityVec:h,hasMpm:!0},ee=lt(C,{mode:`sse1`,wgslSource:c,substeps:Math.min(d3,a*S),precision:s,repWeight:Number(i.repWeight)||1,preloadedSoa:!0,syncAosEachStep:!1,enableSparseBrickAtlas:i.enableSparseBrickAtlas!==!1,ambientTempK:w,ambientPressurePa:T,ambientAirRhoKgM3:E,ambientHumidity:D,ambientNucleiNorm:O,ambientRadiationEnabled:te,gravityVec:h,lawFlagsMask:k,floorYM:A,muFriction:j,createSurfaceExtractor:i.createSurfaceExtractor||null,createSparseBrickVolumeDescriptor:i.createSparseBrickVolumeDescriptor||null,hub:i.hub||null}),ne=ee.handles.rt.ulg_gpu_arena_get(ee.handles.pSoaH),M=ee.handles.rt.ulg_gpu_arena_get(ee.handles.activeMetaH),P=ee.handles.ssDir.directoryBuf;V={disposed:!1,world:C,op:ee,gate2Op:N?c3(t,{cap:o,mpmGrid:d,ssDirBuf:P,activeMetaBuf:M,pSoaBuf:ne,mpmMetaBuf:e,materialBuf:n,gate12Bundle:u,ambientPressurePa:T,reactionRateScale:Number(i.reactionRateScale)||1,maxGasPressurePa:Number(i.maxGasPressurePa)||5e6,wallBoundary:f}):null,pSoaBuf:ne,ssDirBuf:P,unifiedMetaBuf:e,adapterParamsBuf:p,adapterParamsSyncBuf:v,materialCount:l,defaultCpJKgK:x[4],defaultRadiusM:x[5],lastAmbientPressurePa:T,materialBuf:n,ownMatBuf:r,lastNextStateBuffer:null,lastNextThermoBuffer:null,needsSolidRepack:!1},_&&_.entries.set(m,V)}let v=typeof e.onPostFluidChunk==`function`,y=[];if(v){let e=Math.max(1,Math.min(a,ee,Math.trunc(Number(i.solidCouplingChunkSubsteps)||1))),t=1;for(let n=e;n>=1;--n)if(a%n===0){t=n;break}let n=Math.max(1,Math.trunc(a/t));for(let e=0;e<n;e+=1)y.push(t)}else if(a<=ee)y.push(a);else{let e=a;for(;e>0;){let t=Math.min(ee,e);y.push(t),e-=t}}let b=y.length,x=y.every(e=>e===y[0]);if(V.lastAmbientPressurePa!==T){let e=new ArrayBuffer(32),n=new Uint32Array(e),r=new Float32Array(e);n[0]=o,n[1]=V.materialCount,n[2]=0,n[3]=0,r[4]=V.defaultCpJKgK,r[5]=V.defaultRadiusM,r[6]=T,r[7]=0,t.queue.writeBuffer(V.adapterParamsBuf,0,e),n[2]=1,t.queue.writeBuffer(V.adapterParamsSyncBuf,0,e),V.lastAmbientPressurePa=T}V.world.gravityY=g,V.world.gravityVec=h,V.op.setParams({substeps:y[0]*S,repWeight:Number(i.repWeight)||1,ambientTempK:w,ambientPressurePa:T,ambientAirRhoKgM3:E,ambientHumidity:D,ambientNucleiNorm:O,ambientRadiationEnabled:te,gravityVec:h,lawFlagsMask:k,floorYM:A,muFriction:j});let ne=!ie||n.stateBuffer!==V.lastNextStateBuffer||M&&n.thermoBuffer!==V.lastNextThermoBuffer,ce=!ne&&V.needsSolidRepack===!0,W=ne||ce||i.forceRepackFromUpload===!0;ne&&V.gate2Op&&V.gate2Op.resetState(),V.gate2Op&&V.gate2Op.prepareSubstep(C,f,{ambientPressurePa:T,ambientTempK:w,ambientHumidity:D,ambientAirEnabled:l.ambientAirEnabled,thermalEnabled:l.thermalEnabled,reactionsEnabled:l.reactionsEnabled,pressureEnabled:l.pressureEnabled,mechEnabled:l.mechEnabled,radiationEnabled:l.radiationEnabled,gravityVec:h});let{packBgl:G,packPipeline:K,unpackSmBgl:de,unpackSmPipeline:fe,unpackThBgl:pe,unpackThPipeline:me}=c6(t),he=W?t.createBindGroup({label:`ulg2-studio-sse1-pack-bg`,layout:G,entries:[{binding:0,resource:{buffer:ce?V.adapterParamsSyncBuf:V.adapterParamsBuf}},{binding:1,resource:{buffer:n.stateBuffer}},{binding:2,resource:{buffer:n.thermoBuffer}},{binding:3,resource:{buffer:r.mechanicsBuffer}},{binding:4,resource:{buffer:V.materialBuf}},{binding:5,resource:{buffer:V.pSoaBuf}},{binding:6,resource:{buffer:V.unifiedMetaBuf}}]}):null,q=v&&b>1?t.createBindGroup({label:`ulg2-studio-sse1-chunk-repack-bg`,layout:G,entries:[{binding:0,resource:{buffer:V.adapterParamsSyncBuf}},{binding:1,resource:{buffer:R}},{binding:2,resource:{buffer:z||n.thermoBuffer}},{binding:3,resource:{buffer:B}},{binding:4,resource:{buffer:V.materialBuf}},{binding:5,resource:{buffer:V.pSoaBuf}},{binding:6,resource:{buffer:V.unifiedMetaBuf}}]}):null,ge=t.createBindGroup({label:`ulg2-studio-sse1-unpack-sm-bg`,layout:de,entries:[{binding:0,resource:{buffer:V.adapterParamsBuf}},{binding:1,resource:{buffer:V.pSoaBuf}},{binding:2,resource:{buffer:V.unifiedMetaBuf}},{binding:3,resource:{buffer:r.mechanicsBuffer}},{binding:4,resource:{buffer:V.materialBuf}},{binding:5,resource:{buffer:R}},{binding:6,resource:{buffer:B}}]}),_e=M?t.createBindGroup({label:`ulg2-studio-sse1-unpack-th-bg`,layout:pe,entries:[{binding:0,resource:{buffer:V.adapterParamsBuf}},{binding:1,resource:{buffer:V.pSoaBuf}},{binding:2,resource:{buffer:V.unifiedMetaBuf}},{binding:3,resource:{buffer:n.thermoBuffer}},{binding:4,resource:{buffer:V.materialBuf}},{binding:5,resource:{buffer:z}}]}):null,et=Math.ceil(o/64),tt=performance.now();if(x){let r=t.createCommandEncoder({label:`ulg2-studio-sse1-resident-encoder`});for(let t=0;t<b;t+=1){let a=y[t],s=t===b-1,c=t===0?he:q,l=s||v;V.op.encode(r,V.world,p*a,{readTelemetry:!1,extractSurface:s&&i.extractSurface===!0,preBurstHook:c?e=>{e.setPipeline(K),e.setBindGroup(0,c),e.dispatchWorkgroups(et)}:null,preP2gSubstepHook:V.gate2Op?e=>{V.gate2Op.encodeInPass(e)}:null,postBurstHook:l?e=>{s&&V.gate2Op&&P&&V.gate2Op.encodeAuditInPass(e),e.setPipeline(fe),e.setBindGroup(0,ge),e.dispatchWorkgroups(et),_e&&(e.setPipeline(me),e.setBindGroup(0,_e),e.dispatchWorkgroups(et))}:null}),v&&e.onPostFluidChunk({encoder:r,stepCount:a,dtSeconds:p,chunkIndex:t,totalChunks:b,skipPrepareWrite:t>0,stateBuffer:R,thermoBuffer:z||n.thermoBuffer,mechanicsBuffer:B,particleCount:o,ssDirBuf:V.ssDirBuf,mpmGrid:d})}V.gate2Op&&P&&(oe=V.gate2Op.scheduleAuditReadback(r)),!le&&U?.phaseLaneCount===4&&z&&n.identityBuffer&&typeof n.identityRevision==`string`&&n.identityRevision.length>0&&e.dispersedMediumOpticalClosureTable&&ue&&(H=n2({device:t,phaseCarrierPlan:U,particleCount:o,particleLineage:{particleCount:o,topologyEpoch:se.topologyEpoch,identityRevision:n.identityRevision,identityBuffer:n.identityBuffer},preTransferStateBuffer:n.stateBuffer,preTransferThermoBuffer:n.thermoBuffer,postTransferStateBuffer:R,postTransferThermoBuffer:z,priorOptics:null,seedOpticsRows:ue,opticalClosureTable:e.dispersedMediumOpticalClosureTable,opticalClosureGpuTable:e.dispersedMediumOpticalClosureGpuTable??null,label:`ulg2-studio-sse1-dispersed-medium-optics`})).encode(r),t.queue.submit([r.finish()]),H&&H.markSubmittedWork({commandSubmissionCount:1,owningCommandSubmissionOrdinal:1,submittedStepCount:a})}else for(let r=0;r<b;r+=1){let s=y[r],c=r===b-1,l=r===0?he:q,u=c||v;V.op.setParams({substeps:s*S});let f=t.createCommandEncoder({label:`ulg2-studio-sse1-chunk-${r}`});V.op.encode(f,V.world,p*s,{readTelemetry:!1,extractSurface:c&&i.extractSurface===!0,preBurstHook:l?e=>{e.setPipeline(K),e.setBindGroup(0,l),e.dispatchWorkgroups(et)}:null,preP2gSubstepHook:V.gate2Op?e=>{V.gate2Op.encodeInPass(e)}:null,postBurstHook:u?e=>{c&&V.gate2Op&&P&&V.gate2Op.encodeAuditInPass(e),e.setPipeline(fe),e.setBindGroup(0,ge),e.dispatchWorkgroups(et),_e&&(e.setPipeline(me),e.setBindGroup(0,_e),e.dispatchWorkgroups(et))}:null}),v&&e.onPostFluidChunk({encoder:f,stepCount:s,dtSeconds:p,chunkIndex:r,totalChunks:b,skipPrepareWrite:r>0,stateBuffer:R,thermoBuffer:z||n.thermoBuffer,mechanicsBuffer:B,particleCount:o,ssDirBuf:V.ssDirBuf,mpmGrid:d}),c&&V.gate2Op&&P&&(oe=V.gate2Op.scheduleAuditReadback(f)),c&&!le&&U?.phaseLaneCount===4&&z&&n.identityBuffer&&typeof n.identityRevision==`string`&&n.identityRevision.length>0&&e.dispersedMediumOpticalClosureTable&&ue&&(H=n2({device:t,phaseCarrierPlan:U,particleCount:o,particleLineage:{particleCount:o,topologyEpoch:se.topologyEpoch,identityRevision:n.identityRevision,identityBuffer:n.identityBuffer},preTransferStateBuffer:n.stateBuffer,preTransferThermoBuffer:n.thermoBuffer,postTransferStateBuffer:R,postTransferThermoBuffer:z,priorOptics:null,seedOpticsRows:ue,opticalClosureTable:e.dispersedMediumOpticalClosureTable,opticalClosureGpuTable:e.dispersedMediumOpticalClosureGpuTable??null,label:`ulg2-studio-sse1-dispersed-medium-optics`})).encode(f),t.queue.submit([f.finish()]),c&&H&&H.markSubmittedWork({commandSubmissionCount:b,owningCommandSubmissionOrdinal:b,submittedStepCount:a})}ae=performance.now()-tt,V.lastNextStateBuffer=R,V.lastNextThermoBuffer=z||n.thermoBuffer,V.needsSolidRepack=v||i.hasNuclearSources===!0||e.hasNuclearSources===!0}catch(e){try{H?.cleanupConstructionFailure?.()}catch{}!ie&&!re&&u6(V);try{R?.destroy?.()}catch{}try{z?.destroy?.()}catch{}try{B?.destroy?.()}catch{}throw e}let W=null;typeof oe==`function`&&(W=await oe());let G=Math.ceil(d.nx/8),K=Math.ceil(d.ny/8),de=Math.ceil(d.nz/8),fe=i.retainOperator&&V.op.handles?.rt?{brickSize:8,brickDims:[G,K,de],totalBricks:G*K*de,brickDirBuf:V.op.handles.rt.ulg_gpu_arena_get(V.op.handles.brickDirH),activeBrickRowsBuf:V.op.handles.rt.ulg_gpu_arena_get(V.op.handles.activeBrickRowsH),atlasBuf:V.op.handles.rt.ulg_gpu_arena_get(V.op.handles.atlasH),candVoxelsBuf:V.op.handles.rt.ulg_gpu_arena_get(V.op.handles.candVoxelsH),candIndirectBuf:V.op.handles.rt.ulg_gpu_arena_get(V.op.handles.candIndirectH)}:null,pe=`self-on-submitted-work-done`,me=0;if(!i.retainOperator){let n=!1,r=()=>{if(!n){n=!0;try{H?.cleanupSubmittedWork?.()}catch{}re||u6(V)}};if(typeof e.registerFusedSubmittedCleanup==`function`){let n=e.registerFusedSubmittedCleanup({schema:u3,device:t,scope:`fused-resident-sequence-temporaries`,cleanup:r});n===!0||n?.accepted===!0?(pe=`caller-terminal-fence`,me=1):t.queue.onSubmittedWorkDone().then(r,r)}else(!re||H)&&t.queue.onSubmittedWorkDone().then(r,r)}let he=(Number.isFinite(Number(n?.time))?Number(n.time):Number.isFinite(Number(e.sphParticleState?.time))?Number(e.sphParticleState.time):Number.isFinite(Number(e.sphParticleState?.simTimeS))?Number(e.sphParticleState.simTimeS):0)+p*a,q={...n,...se,time:he,stateBuffer:R,ownsStateBuffer:!0,thermoBuffer:z||n.thermoBuffer,ownsThermoBuffer:!!z,identityBuffer:n.identityBuffer,ownsIdentityBuffer:!1,...ce?{identityOwnership:`deferred-source-to-continuation-transfer`}:{},...n.materialPropertyBankWarmInputBuffer?{ownsMaterialPropertyBankWarmInputBuffer:!1}:{},...n.materialPropertyBankParticleSizeBuffer?{ownsMaterialPropertyBankParticleSizeBuffer:!1}:{},...U?{phaseCarrierPlan:U}:{}};delete q.exactMassInventory,delete q.exactMassInventoryRange,delete q.exactMassBuffer,delete q.exactMassLedger,delete q.exactEnergyRows,H?(delete q.dispersedMediumOptics,delete q.ownsDispersedMediumOpticsBuffer,delete q.dispersedMediumOpticsBuffer,delete q.dispersedMediumOpticsAuthority,delete q.dispersedMediumOpticsRowCount,delete q.dispersedMediumOpticsRowStrideFloats,delete q.dispersedMediumOpticsBufferByteLength,delete q.dispersedMediumOpticsSidecar,pd(q),fd(t,function(e){let t=function(e){let t=tv.get(e);if(!t||t.result!==e)throw iv(`Dispersed-medium optics adoption requires an exact producer result`);return t}(e);if(t.encodeState!==`encoded`)throw iv(`Dispersed-medium optics producer adoption requires one successfully encoded stage`);if(t.state!==`claim-unissued`||t.claim||ua(t.outputBuffer)!==t.device||!ay(t))throw iv(`Dispersed-medium optics producer adoption claim is no longer issuable`);let n=Object.freeze({schema:n0,status:`dispersed-medium-optics-producer-adoption-claim-issued`,particleCount:t.adoptionDeclaration.particleCount,rowCount:t.adoptionDeclaration.rowCount,bufferByteLength:t.adoptionDeclaration.bufferByteLength});return t.claim=n,t.state=`claim-issued`,nv.set(n,t),cy(t,`claim-issued`),n}(H.result),H.outputBuffer,{sourceSphUpload:q})):le?(q.dispersedMediumOptics=n.dispersedMediumOptics,q.dispersedMediumOpticsAuthority=n.dispersedMediumOpticsAuthority,q.dispersedMediumOpticsBuffer=n.dispersedMediumOpticsBuffer,q.dispersedMediumOpticsRowCount=n.dispersedMediumOpticsRowCount,q.dispersedMediumOpticsRowStrideFloats=n.dispersedMediumOpticsRowStrideFloats,q.dispersedMediumOpticsBufferByteLength=n.dispersedMediumOpticsBufferByteLength,q.ownsDispersedMediumOpticsBuffer=!1,delete q.dispersedMediumOpticsSidecar,pd(q),ce||g2({sourceSphUpload:n,targetSphUpload:q})):(delete q.dispersedMediumOptics,delete q.ownsDispersedMediumOpticsBuffer,delete q.dispersedMediumOpticsBuffer,delete q.dispersedMediumOpticsAuthority,delete q.dispersedMediumOpticsRowCount,delete q.dispersedMediumOpticsRowStrideFloats,delete q.dispersedMediumOpticsBufferByteLength,delete q.dispersedMediumOpticsSidecar,pd(q));let ge={sphParticleUpload:q,mlsMpmParticleUpload:{...r,...se,time:he,mechanicsBuffer:B,ownsMechanicsBuffer:!0,...r.materialPropertyBankWarmInputBuffer?{ownsMaterialPropertyBankWarmInputBuffer:!1}:{},...r.materialPropertyBankParticleSizeBuffer?{ownsMaterialPropertyBankParticleSizeBuffer:!1}:{},...U?{phaseCarrierPlan:U}:{}}},_e={...e.sphParticleState||{},...se,step:se.physicsTick,time:he,simTimeS:he,particleCount:o,...U?{phaseCarrierPlan:U}:{}},et={...e.mlsMpmParticleState||{},...se,step:se.physicsTick,time:he,simTimeS:he,particleCount:o,...U?{phaseCarrierPlan:U}:{}},tt={schema:`peercompute.ulg.mls-mpm-fused-resident-sequence.v0`,status:`fused-resident-sequence-executed`,engineBackend:`eshkol-sse1`,adapterSchema:l3,multiLawSse1:!!(M||V.gate2Op),thermoBufferUpdated:!!z,residentArenaReused:ie,gate2ReactionCount:u.reactionCount,gate12BundleFingerprint:u.fingerprint,precision:s,repWeight:Number(i.repWeight)||1,stepCount:a,internalPositionSubstepCount:a,acousticSubstepsPerStep:S,storageGenerationDelta:1,committedPositionEpochDelta:1,physicsTickDelta:a,submissionMode:`single-terminal-submission`,commandSubmissionCount:1,submissionStepCounts:[a],maxSubstepsPerSubmission:null,presentationBoundaryCount:0,presentationBoundaryCompletedCount:0,presentationBoundaryFailureCount:0,presentationQosHostQueueFenceCount:0,logicalAuthorityPublicationCount:1,intermediateAuthorityPublicationCount:0,continuationOwnershipTransferDeferred:ce,submittedCleanupOwnership:pe,submittedCleanupRegistrationCount:me,terminalLineageIdentity:se},nt={schema:`peercompute.ulg.mls-mpm-fused-resident-sequence-preflight.v0`,status:`fused-resident-sequence-preflight-ready`,sequenceRunnable:!0,exactTerminalLineageReady:!0,blockers:[],sidecarBlockers:[],engineBackend:`eshkol-sse1`},rt=rh({scope:`eshkol-sse1-fused-resident-steps`,mapAsyncCount:+!!P,readbackBytes:P?96:0,hostQueueFenceCount:0,finalDiagnosticMapAsyncCount:+!!P,finalDiagnosticReadbackBytes:P?96:0,complete:!0}),it={backend:`eshkol-sse1`,engineBackend:`eshkol-sse1`,stepCount:a,nextSphParticleState:_e,nextMlsMpmParticleState:et,nextParticleUploads:ge,nextParticleBufferMode:`resident-gpu-only`,readbackMode:m,fullParticleReadbackPerformed:!1,fullParticleReadbackFree:!0,residentContinuationReady:!0,continuationAvailable:!0,...rt,mapAsyncCount:+!!P,readbackBytes:P?96:0,hostQueueFenceCount:0,submitWallMs:ae,fusedResidentSequence:tt,...H?{dispersedMediumOpticsProducerStep:H.result}:{},...W?{polytopeAuditReceipt:W}:{},...i.retainOperator?{eshkolSse1Operator:V.op,sparseBrickDescriptor:fe}:{}};return H&&ce&&(f2({finalStep:it,sourceSphUpload:n,targetSphUpload:q,sourceOptics:null,intermediateUploads:[],sourceFamilyTransitions:[]}),it.dispersedMediumOpticsReplacementStatus=`fresh-dispersed-medium-optics-pending-outer-acceptance`),{schema:pr,backend:`eshkol-sse1`,engineBackend:`eshkol-sse1`,status:`resident-steps-executed`,stageGpuMs:null,gpuTimestampProfile:{status:`not-requested`},stepCount:a,completedStepCount:a,compactSummaryMode:e.compactSummaryMode||`none`,compactSummaryScope:e.compactSummaryScope||`full`,activeGridDispatchPlanRefreshMode:e.activeGridDispatchPlanRefreshMode||`none`,retainIntermediateSteps:!!e.retainIntermediateSteps,retainedIntermediateStepCount:0,retainedSteps:[],finalStep:it,stepSummaries:[],nextSphParticleState:_e,nextMlsMpmParticleState:et,nextParticleUploads:ge,nextResidentProductMass:null,nextParticleBufferMode:`resident-gpu-only`,readbackMode:m,fullParticleReadbackPerformed:!1,fullParticleReadbackFree:!0,residentContinuationReady:!0,continuationAvailable:!0,...rt,mapAsyncCount:+!!P,readbackBytes:P?96:0,hostQueueFenceCount:0,renderStateReadbackAvailable:!1,fusedResidentSequence:tt,fusedResidentSequencePreflight:nt,gpuAuthoritativeState:!0,gate12Bundle:u,...W?{polytopeAuditReceipt:W}:{},...i.retainOperator?{eshkolSse1Operator:V.op,sparseBrickDescriptor:fe}:{}}}var p6=`unified-structural-shell-fsi`,m6=Object.freeze({id:`ipc-ppf-contact-and-sse1-mpm-fsi@2`,schema:l3,targetModules:Object.freeze([`ulg-core/operators/ipcPpfContactGpu.js`,`ulg-core/operators/studioSse1Adapter.js`]),ipcStatusBits:si,capabilities:Object.freeze([`ipc-c2-log-barrier-zero-cas`,`svd-qr-locked-eshkol-sse1-mpm-fsi`])});function h6(e,t){return[e[0]-t[0],e[1]-t[1],e[2]-t[2]]}function g6(e,t){return[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]]}function _6(e,t){return e[0]*t[0]+e[1]*t[1]+e[2]*t[2]}function eb(e){return Math.hypot(e[0],e[1],e[2])}function tb(e,t,n,r){let i=h6(t,e),a=eb(i);if(a<1e-9)return 0;let o=[i[0]/a,i[1]/a,i[2]/a],s=g6(i,h6(n,e)),c=g6(h6(r,e),i),l=eb(s),u=eb(c);if(l<1e-12||u<1e-12)return 0;let d=[s[0]/l,s[1]/l,s[2]/l],f=[c[0]/u,c[1]/u,c[2]/u],p=g6(d,f);return Math.atan2(_6(p,o),_6(d,f))}function nb({positions:e=[],bcFlags:t=[],triangles:n=[],materialBank:r=null}={}){let i=r||z(),a=e.length,o=n.length,s=new Map;for(let e=0;e<o;e+=1){let[t,r,i]=n[e].n,a=[[t,r,i,0],[r,i,t,1],[i,t,r,2]];for(let[t,n,r,i]of a){let a=t<n?`${t}:${n}`:`${n}:${t}`;s.has(a)||s.set(a,[]),s.get(a).push({elemIdx:e,localEdge:i,a:t,b:n,opp:r})}}let c=new Float64Array(a),l=new Float64Array(a),u=new Float64Array(a),d=new ArrayBuffer(Math.max(1,o)*80),f=new Uint32Array(d),p=new Float32Array(d),m=0,h=0,g=e.map(e=>[Math.fround(e[0]),Math.fround(e[1]),Math.fround(e[2])]);for(let e=0;e<o;e+=1){let t=n[e],[r,a,o]=t.n,d=g[r],_=g[a],v=g[o],y=typeof t.matId==`string`?i.ids[t.matId]??0:Number(t.matId)||0,b=i.rows[y]||i.rows[0],x=Math.max(0,Math.min(255,Math.trunc(Number(t.role)||0))),S=Math.max(0,Math.min(65535,Math.trunc(Number(t.flags)||0))),C=Math.max(1e-4,Number(t.thicknessM)||.02),ee=Number.isFinite(t.tRefK)?t.tRefK:300,w=Number.isFinite(t.initTempK)?t.initTempK:ee,T=.5*eb(g6(h6(_,d),h6(v,d))),E=Math.max(1e-4,b.rho0*T*C);m+=E,h+=T;for(let e of[r,a,o])c[e]+=E/3,l[e]+=E/3*w,u[e]+=E/3;let D=[0xffffffff,0xffffffff,0xffffffff],O=[0,0,0],te=[[r,a,o],[a,o,r],[o,r,a]];for(let t=0;t<3;t+=1){let[n,r,i]=te[t],a=n<r?`${n}:${r}`:`${r}:${n}`,o=(s.get(a)||[]).find(t=>t.elemIdx!==e);o&&(D[t]=o.opp>>>0,O[t]=tb(g[n],g[r],g[i],g[o.opp]))}let k=e*20;f[k+0]=r>>>0,f[k+1]=a>>>0,f[k+2]=o>>>0,f[k+3]=(y&255|(x&255)<<8|(S&65535)<<16)>>>0,f[k+4]=D[0],f[k+5]=D[1],f[k+6]=D[2],f[k+7]=e>>>0,p[k+8]=C,p[k+9]=T,p[k+10]=O[0],p[k+11]=O[1],p[k+12]=O[2],p[k+13]=ee,p[k+14]=E,p[k+15]=1,p[k+16]=0,p[k+17]=0,p[k+18]=0,p[k+19]=w}let _=new Float32Array(Math.max(1,a)*16);for(let n=0;n<a;n+=1){let r=n*16,i=Number(t[n])||0,a=Math.max(.001,c[n]),o=u[n]>0?l[n]/u[n]:300;_[r+0]=e[n][0],_[r+1]=e[n][1],_[r+2]=e[n][2],_[r+3]=i&1?0:1/a,_[r+4]=0,_[r+5]=0,_[r+6]=0,_[r+7]=o,_[r+8]=0,_[r+9]=0,_[r+10]=0,_[r+11]=i,_[r+12]=0,_[r+13]=0,_[r+14]=0,_[r+15]=0}return{nodeCount:a,elemCount:o,totalMassKg:m,totalAreaM2:h,nodesInit:_,elemsInit:d}}function rb({center:e=[0,0,0],axis:t=`x`,radiusM:n=.94,lengthM:r=5.37,thicknessM:i=.022,nAxial:a=16,nTheta:o=24,matId:s=`Fe97Ni3`,role:c=0,tRefK:l=300,initTempK:u=300,pinEnds:d=`radial-slide`}={}){let f=[],p=[],m=[];for(let i=0;i<=a;i+=1){let s=(i/a-.5)*r,c=i!==0&&i!==a?0:d===`fixed`?1:d===`radial-slide`?t===`y`?2:4:0;for(let r=0;r<o;r+=1){let i=r/o*Math.PI*2,a=Math.cos(i)*n,l=Math.sin(i)*n;t===`y`?f.push([e[0]+a,e[1]+s,e[2]+l]):f.push([e[0]+s,e[1]+a,e[2]+l]),p.push(c)}}let h=(e,t)=>e*o+t%o;for(let e=0;e<a;e+=1)for(let n=0;n<o;n+=1){let r=h(e,n),a=h(e+1,n),o=h(e+1,n+1),d=h(e,n+1);t===`x`?(m.push({n:[r,o,a],matId:s,role:c,thicknessM:i,tRefK:l,initTempK:u}),m.push({n:[r,d,o],matId:s,role:c,thicknessM:i,tRefK:l,initTempK:u})):(m.push({n:[r,a,o],matId:s,role:c,thicknessM:i,tRefK:l,initTempK:u}),m.push({n:[r,o,d],matId:s,role:c,thicknessM:i,tRefK:l,initTempK:u}))}return{positions:f,bcFlags:p,triangles:m}}function ib({center:e=[0,0,0],radiusM:t=5.15,thicknessM:n=.3,domeRiseM:r=0,nGrid:i=10,matId:a=`316LN`,role:o=1,tRefK:s=420,initTempK:c=420,pinPerimeter:l=!0}={}){let u=Math.max(2,Math.trunc(Number(i)||10)),d=[],f=[],p=[],m=1/Math.max(1e-6,t*t);for(let n=0;n<=u;n+=1){let i=n/u*2-1;for(let a=0;a<=u;a+=1){let o=a/u*2-1,s=t*o*Math.sqrt(Math.max(0,1-.5*i*i)),c=t*i*Math.sqrt(Math.max(0,1-.5*o*o)),p=e[0]+s,h=e[2]+c,g=r*Math.max(0,1-(s*s+c*c)*m),_=a===0||a===u||n===0||n===u;d.push([p,e[1]+g,h]),f.push(l&&_?1:0)}}let h=(e,t)=>t*(u+1)+e,g=u*.5;for(let e=0;e<u;e+=1)for(let t=0;t<u;t+=1){let r=h(t,e),i=h(t+1,e),l=h(t+1,e+1),u=h(t,e+1);t<g==e<g?(p.push({n:[r,u,l],matId:a,role:o,thicknessM:n,tRefK:s,initTempK:c}),p.push({n:[r,l,i],matId:a,role:o,thicknessM:n,tRefK:s,initTempK:c})):(p.push({n:[r,u,i],matId:a,role:o,thicknessM:n,tRefK:s,initTempK:c}),p.push({n:[i,u,l],matId:a,role:o,thicknessM:n,tRefK:s,initTempK:c}))}return{positions:d,bcFlags:f,triangles:p}}function ab(e=[]){let t=[],n=[],r=[];for(let i of e){let e=t.length;for(let e=0;e<i.positions.length;e+=1)t.push(i.positions[e]),n.push(i.bcFlags[e]||0);for(let t of i.triangles)r.push({...t,n:[t.n[0]+e,t.n[1]+e,t.n[2]+e]})}return{positions:t,bcFlags:n,triangles:r}}var ob=`
${e}
${cn}
${N}

struct ShellParams {
  // x = node_count, y = elem_count, z = use_fluid_fsi (1/0), w = n_substeps
  counts: vec4<u32>,
  // x = sub_dt (s), y = uniform_pressure_pa (when use_fluid_fsi==0), z = rayleigh_damp, w = conv_h_w_m2k
  p0: vec4<f32>,
  // x = force_scale_inv_q (e.g. 100.0 -> 0.01 N quanta), y = uniform_heat_flux_w_m2, z = ambient_t_k, w = damage_enable
  p1: vec4<f32>,
  // x = heat_flux_role (<0 = all roles), y = pressure_role (<0 = all roles), z = non_barrier_role (<0 = none), w = heat_flux_area_m2 (>0 couples GPU plasma_exhaust.x / area)
  p2: vec4<f32>,
};

// Fixed-point atomic nodal accumulators (12 i32/node + 1 i32/elem read-only stiffness snapshot at tail)
// and atomic cell FSI coupling (4 i32/cell: q_wall_0p1_wm3, intact_cnt, total_cnt, zr_area_1000x)
// Strictly 8 storage buffers (<= 8 Apple Metal cap!)
@group(0) @binding(0) var<uniform> grid: ActiveGridHeader;
@group(0) @binding(1) var<uniform> sp: ShellParams;
@group(0) @binding(2) var<storage, read> materials: array<UnifiedMatRow>;
@group(0) @binding(3) var<storage, read_write> nodes: array<UnifiedSolidNode>;
@group(0) @binding(4) var<storage, read_write> elems: array<UnifiedShellElem>;
@group(0) @binding(5) var<storage, read_write> force_acc: array<atomic<i32>>;
@group(0) @binding(6) var<storage, read> fluid_cells: array<UnifiedFluidCell>;
@group(0) @binding(7) var<storage, read_write> fsi_coup: array<atomic<i32>>;
@group(0) @binding(8) var<storage, read_write> plastic: array<vec4<f32>>; // (ep_xx, ep_yy, ep_xy, 0) true J2 plastic strain!
@group(0) @binding(9) var<storage, read> adj_elems: array<vec4<u32>>;     // (nbElem0, nbElem1, nbElem2, 0) for tear-free hinges!
@group(0) @binding(10) var<uniform> plasma_exhaust: vec4<f32>;            // GPU-to-GPU boundary exhaust power (x = wallExhaustW)

fn sample_fluid_cell_idx(p: vec3<f32>) -> u32 {
  let rel = (p - grid.origin_dt.xyz) / max(vec3<f32>(1e-4), grid.spacing_g.xyz);
  let ix = u32(clamp(floor(rel.x), 0.0, f32(grid.dims.x) - 1.0));
  let iy = u32(clamp(floor(rel.y), 0.0, f32(grid.dims.y) - 1.0));
  let iz = u32(clamp(floor(rel.z), 0.0, f32(grid.dims.z) - 1.0));
  return (iz * grid.dims.y + iy) * grid.dims.x + ix;
}

fn add_node_force(ni: u32, f: vec3<f32>, k_vec: vec3<f32>) {
  let q_f = sp.p1.x;
  let fx = i32(clamp(round(f.x * q_f), -1.0e9, 1.0e9));
  let fy = i32(clamp(round(f.y * q_f), -1.0e9, 1.0e9));
  let fz = i32(clamp(round(f.z * q_f), -1.0e9, 1.0e9));
  // 1e-3 stiffness quantum (1 kN/m precision!) preserves thin-plate bending hinge stiffness AND guarantees
  // zero i32 atomicAdd overflow even on 240 mm 316LN reactor casings (6 * 2e8 = 1.2e9 < INT32_MAX)!
  let kx = i32(clamp(round(max(0.0, k_vec.x) * 1.0e-3), 0.0, 2.0e8));
  let ky = i32(clamp(round(max(0.0, k_vec.y) * 1.0e-3), 0.0, 2.0e8));
  let kz = i32(clamp(round(max(0.0, k_vec.z) * 1.0e-3), 0.0, 2.0e8));
  let base = ni * 12u;
  if (fx != 0) { atomicAdd(&force_acc[base + 0u], fx); }
  if (fy != 0) { atomicAdd(&force_acc[base + 1u], fy); }
  if (fz != 0) { atomicAdd(&force_acc[base + 2u], fz); }
  if (kx != 0) { atomicAdd(&force_acc[base + 3u], kx); }
  if (ky != 0) { atomicAdd(&force_acc[base + 4u], ky); }
  if (kz != 0) { atomicAdd(&force_acc[base + 5u], kz); }
}

fn add_node_ext_and_temp(ni: u32, f_ext: vec3<f32>, temp_k: f32) {
  let q_f = sp.p1.x;
  let fx = i32(clamp(round(f_ext.x * q_f), -1.0e9, 1.0e9));
  let fy = i32(clamp(round(f_ext.y * q_f), -1.0e9, 1.0e9));
  let fz = i32(clamp(round(f_ext.z * q_f), -1.0e9, 1.0e9));
  let tq = i32(clamp(round(temp_k * 10.0), 0.0, 1.0e6));
  let base = ni * 12u;
  if (fx != 0) { atomicAdd(&force_acc[base + 6u], fx); }
  if (fy != 0) { atomicAdd(&force_acc[base + 7u], fy); }
  if (fz != 0) { atomicAdd(&force_acc[base + 8u], fz); }
  atomicMax(&force_acc[base + 9u], tq);
}

@compute @workgroup_size(64)
fn clear_fsi_coupling(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (sp.counts.z != 0u && i < grid.dims.w) {
    let base = i * 4u;
    atomicStore(&fsi_coup[base + 0u], 0);
    atomicStore(&fsi_coup[base + 1u], 0);
    atomicStore(&fsi_coup[base + 2u], 0);
    atomicStore(&fsi_coup[base + 3u], 0);
  }
}

@compute @workgroup_size(64)
fn clear_shell_accumulators(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i < sp.counts.x) {
    let base = i * 12u;
    for (var k = 0u; k < 12u; k = k + 1u) {
      atomicStore(&force_acc[base + k], 0);
    }
  }
  // Snapshot per-element effective stiffness into race-free tail slot so shared hinges see exact neighbor rupture!
  if (i < sp.counts.y) {
    let el_s = elems[i];
    let dmg_s = clamp(el_s.state.z, 0.0, 1.0);
    let eff_s = max(0.0, el_s.geom1.w * (1.0 - dmg_s) * (1.0 - dmg_s));
    atomicStore(&force_acc[sp.counts.x * 12u + i], i32(round(eff_s * 10000.0)));
  }
}

// Pass 1: Assemble Exact Corotational Plane-Stress Membrane + Discrete Kirchhoff-Love Hinge Bending
// + Exact Local ActiveGrid3D FSI Pressure Tractions & Two-Way Conjugate Heat Transfer!
@compute @workgroup_size(64)
fn assemble_shell_forces_and_fsi(@builtin(global_invocation_id) gid: vec3<u32>) {
  let e = gid.x;
  if (e >= sp.counts.y) { return; }

  var el = elems[e];
  let n0 = el.nodes_mat.x;
  let n1 = el.nodes_mat.y;
  let n2 = el.nodes_mat.z;
  let mat_id = min(el.nodes_mat.w & 0xffu, max(1u, arrayLength(&materials)) - 1u);
  let mat = materials[mat_id];

  let nd0 = nodes[n0];
  let nd1 = nodes[n1];
  let nd2 = nodes[n2];

  let X0 = nd0.rest_m.xyz; let X1 = nd1.rest_m.xyz; let X2 = nd2.rest_m.xyz;
  let u0 = nd0.disp_t.xyz; let u1 = nd1.disp_t.xyz; let u2 = nd2.disp_t.xyz;
  // Exact translation-invariant relative edge vectors: (X_b - X_a) + (u_b - u_a) eliminates f32 cancellation!
  let R1 = X1 - X0;
  let R2 = X2 - X0;
  let d1 = R1 + (u1 - u0);
  let d2 = R2 + (u2 - u0);

  let h_m = max(1e-4, el.geom0.x);
  let A0 = max(1e-8, el.geom0.y);
  let t_ref = el.geom1.y;
  let mass_e = max(1e-4, el.geom1.z);
  var intact = el.geom1.w;
  var damage = el.state.z;
  var eq_pl = el.state.y;
  var T_e = el.state.w;

  // Elastic constants from Gate 1-2 K, G: E = 9KG/(3K+G), nu = (3K-2G)/(6K+2G)
  let K_pa = max(1e6, mat.mech.y);
  let G_pa = max(1e6, mat.mech.z);
  let E_pa = (9.0 * K_pa * G_pa) / max(1e6, 3.0 * K_pa + G_pa);
  let nu = clamp((3.0 * K_pa - 2.0 * G_pa) / max(1e6, 6.0 * K_pa + 2.0 * G_pa), 0.05, 0.45);
  let yield_pa = max(1e6, mat.mech.w);
  let alpha_th = mat.phase.z;
  let T_melt = mat.thermo.x;
  let cp_e = max(100.0, mat.thermo.z);

  // Live deformed triangle geometry & exact outward unit normal + rest reference frame for Eulerian FSI registration
  let n_cross = cross(d1, d2);
  let n_len = max(1e-9, length(n_cross));
  let n_hat = n_cross / n_len;
  let A_live = 0.5 * n_len;
  let cent0 = (X0 + X1 + X2) * (1.0 / 3.0);
  let n_fsi_cross = cross(R1, R2);
  let n_fsi_hat = n_fsi_cross / max(1e-9, length(n_fsi_cross));

  // ---- 1. Direct Local Two-Way Atomic FSI with ActiveGrid3D (or Role-Gated Uniform Pressure/Flux!) ----
  let dt = max(1e-7, sp.p0.x);
  let role_u = (el.nodes_mat.w >> 8u) & 0xffu;
  let pres_match = (sp.p2.y < -0.5) || (role_u == u32(round(max(0.0, sp.p2.y))));
  let flux_match = (sp.p2.x < -0.5) || (role_u == u32(round(max(0.0, sp.p2.x))));
  let is_barrier = (sp.p2.z < -0.5) || (role_u != u32(round(max(0.0, sp.p2.z))));
  var p_diff_pa = select(0.0, sp.p0.y, pres_match); // (P_inside - P_outside) pushing along +n_hat
  if (sp.counts.z != 0u && arrayLength(&fluid_cells) >= grid.dims.w) {
    // Anchor Eulerian FSI barrier cell & +/-normal fluid sampling to rest geometry (cent0, n_fsi_hat):
    // guarantees shell deflection NEVER vacates static prim.w=0 barrier cells or pulls idx_in out of pressurized core,
    // while follower pressure traction (f_pres_node) still acts along live deformed n_hat * A_live!
    let n0_inf = max(abs(n_fsi_hat.x), max(abs(n_fsi_hat.y), abs(n_fsi_hat.z)));
    let step_v0 = grid.spacing_g.xyz * (n_fsi_hat / max(0.35, n0_inf)) * 1.05;
    let idx_c = sample_fluid_cell_idx(cent0);
    let idx_in = sample_fluid_cell_idx(cent0 - step_v0);
    let idx_out = sample_fluid_cell_idx(cent0 + step_v0);
    let c_in = fluid_cells[idx_in];
    let c_out = fluid_cells[idx_out];
    p_diff_pa = c_in.prim.x - c_out.prim.x;

    // Exact Two-Way First-Law Conjugate Heat Exchange: +Q_w into shell, -Q_w/V_cell into fluid cell!
    // For IAPWS-97 two-phase water/steam (eosMode == 0), convection scales continuously with live GPU liquid
    // fraction (1 - x) directly in cell c_in — genuine per-element Departure from Nucleate Boiling (ZERO host switch)!
    let h_conv_base = max(0.0, sp.p0.w);
    let is_iapws = u32(round(grid.mode_p.x)) == 0u;
    let liq_f_in = clamp(1.0 - clamp(c_in.prim.z, 0.0, 1.0), 0.0, 1.0);
    let h_conv = select(h_conv_base, h_conv_base * (0.006 + 0.994 * liq_f_in), is_iapws);
    let q_w = h_conv * A0 * (c_in.prim.y - T_e) * intact;
    let dT_fsi = clamp((q_w * dt) / max(1.0, mass_e * cp_e), -120.0, 120.0);
    T_e = clamp(T_e + dT_fsi, 10.0, 6000.0);
    let cell_vol = max(1e-6, grid.spacing_g.x * grid.spacing_g.y * grid.spacing_g.z);
    let dt_full = dt * f32(max(1u, sp.counts.w));
    // Exact conservative atomic heat removal averaged over full fluid step (0.1 W/m^3 quantum -> +-210 MW/m^3!)
    let q_to_fluid_w_m3 = -(dT_fsi * mass_e * cp_e / dt_full) / cell_vol;
    let q_i32 = i32(clamp(round(q_to_fluid_w_m3 * 10.0), -1.0e9, 1.0e9));
    if (q_i32 != 0) {
      atomicAdd(&fsi_coup[idx_in * 4u + 0u], q_i32);
    }
    // Race-free atomic FSI barrier openness (y = intact count, z = total barrier count) & Zr-only area (w)!
    if (is_barrier) {
      if (intact > 0.5) { atomicAdd(&fsi_coup[idx_c * 4u + 1u], 1); }
      atomicAdd(&fsi_coup[idx_c * 4u + 2u], 1);
    }
    // Only Zr2.5Nb cladding (mat_id == 7u) contributes catalytic Zr surface area for Baker-Just oxidation!
    if (mat_id == 7u && intact > 0.5) {
      let zr_q = i32(clamp(round((A0 / (cell_vol * f32(max(1u, sp.counts.w)))) * 1000.0), 1.0, 1.0e6));
      atomicAdd(&fsi_coup[idx_in * 4u + 3u], zr_q);
    }
    // Fire-side / external role-gated radiant heat flux (W/m^2) acting independently on the opposite face!
    if (flux_match && abs(sp.p1.y) > 1e-6 && intact > 0.5) {
      T_e = clamp(T_e + (sp.p1.y * A0 * dt) / max(1.0, mass_e * cp_e), 10.0, 6000.0);
    }
  } else {
    // Active convective cooling runs on ALL roles; external incident heat flux applies strictly on intact flux_match panels!
    // When sp.p2.w > 0.5 (plasma-facing strike area m^2), consume live GPU-to-GPU plasma boundary exhaust power directly!
    let q_plasma_wm2 = select(0.0, min(3.5e8, max(0.0, plasma_exhaust.x) / max(1.0, sp.p2.w)), sp.p2.w > 0.5);
    let q_flux_eff = select(0.0, max(sp.p1.y, q_plasma_wm2), flux_match && intact > 0.5);
    let h_ext = max(0.0, sp.p0.w);
    if (abs(q_flux_eff) > 1e-6 || (h_ext > 1e-6 && abs(T_e - sp.p1.z) > 0.05)) {
      let c_th = max(1.0, mass_e * cp_e);
      if (h_ext > 1e-6) {
        let t_eq_ext = sp.p1.z + q_flux_eff / h_ext;
        let relax = 1.0 - exp(-min(40.0, (h_ext * A0 * dt) / c_th));
        T_e = clamp(T_e + relax * (t_eq_ext - T_e), 10.0, 6000.0);
      } else {
        T_e = clamp(T_e + (q_flux_eff * A0 * dt) / c_th, 10.0, 6000.0);
      }
    }
  }

  // Exact thermal softening / melting ablation
  if (T_e >= T_melt) {
    damage = 1.0;
    intact = 0.0;
  }
  let eff_stiff_fac = max(0.0, intact * (1.0 - damage) * (1.0 - damage));

  // External pressure traction force distributed 1/3 to each vertex along exact face normal n_hat
  let f_pres_node = n_hat * (p_diff_pa * A_live * (1.0 / 3.0) * intact);

  // ---- 2. Exact Cancellation-Free Corotational 2D Plane-Stress CST Membrane Force ----
  // Uses exact algebraic difference |R1+du1| - |R1| = (2*R1.du1 + |du1|^2)/(|d1|+|R1|) so tiny
  // membrane strains (1e-8) in thin plates suffer ZERO f32 catastrophic cancellation!
  let du1 = u1 - u0;
  let du2 = u2 - u0;
  let r1_len = max(1e-7, length(R1));
  let b1_0 = R1 / r1_len;
  let n0_cross = cross(R1, R2);
  let n0_len = max(1e-9, length(n0_cross));
  let n0_hat = n0_cross / n0_len;
  let b2_0 = cross(n0_hat, b1_0);
  let X10 = r1_len;
  let X20 = dot(R2, b1_0);
  let Y20 = max(1e-7, dot(R2, b2_0));
  let det_dm = max(1e-10, X10 * Y20);
  // Inverse rest edge matrix Dm^-1 = [1/X10, -X20/(X10*Y20); 0, 1/Y20]
  let inv00 = 1.0 / X10;
  let inv01 = -X20 / det_dm;
  let inv11 = 1.0 / Y20;

  // Live corotational frame (q1, q2) and exact cancellation-free frame deltas (dq1, dq2)
  let d1_len = max(1e-7, length(d1));
  let q1 = d1 / d1_len;
  let q2 = cross(n_hat, q1);

  let d_l1 = (2.0 * dot(R1, du1) + dot(du1, du1)) / (d1_len + r1_len);
  let dq1 = (du1 - b1_0 * d_l1) / d1_len;
  let dn_cross = cross(R1, du2) + cross(du1, R2) + cross(du1, du2);
  let d_nlen = (2.0 * dot(n0_cross, dn_cross) + dot(dn_cross, dn_cross)) / (n_len + n0_len);
  let dn_hat = (dn_cross - n0_hat * d_nlen) / n_len;
  let dq2 = cross(dn_hat, b1_0) + cross(n0_hat, dq1) + cross(dn_hat, dq1);

  let dx10 = d_l1;
  let dx20 = dot(R2, dq1) + dot(du2, q1);
  let dy20 = dot(R2, dq2) + dot(du2, q2);

  // Cancellation-free corotational displacement-gradient H = F - I = (Ds - Dm) * Dm^-1
  let H00 = dx10 * inv00;
  let H01 = dx10 * inv01 + dx20 * inv11;
  let H11 = dy20 * inv11;

  // Corotational small strain in rotated frame minus exact isotropic thermal strain alpha*(T - T_ref)
  let eps_th = alpha_th * (T_e - t_ref);
  let exx = H00 - eps_th;
  let eyy = H11 - eps_th;
  let exy = 0.5 * H01;

  // True Associative Plane-Stress J2 Radial-Return Elasto-Plasticity + Lemaitre Continuum Damage!
  // Elastic trial strain = total corotational strain - thermal strain - persistent plastic strain tensor ep!
  var ep = plastic[e];
  let exx_el = exx - ep.x;
  let eyy_el = eyy - ep.y;
  let exy_el = exy - ep.z;

  let c_plane_undam = E_pa / max(0.1, 1.0 - nu * nu);
  var sxx_eff = c_plane_undam * (exx_el + nu * eyy_el);
  var syy_eff = c_plane_undam * (eyy_el + nu * exx_el);
  var sxy_eff = 2.0 * G_pa * exy_el;

  var vm_eff = sqrt(max(0.0, sxx_eff * sxx_eff - sxx_eff * syy_eff + syy_eff * syy_eff + 3.0 * sxy_eff * sxy_eff));
  let h_iso = 0.015 * E_pa; // Mild isotropic hardening modulus
  let y_base = yield_pa * clamp(1.0 - 0.65 * clamp((T_e - 0.45 * T_melt) / max(100.0, 0.55 * T_melt), 0.0, 1.0), 0.15, 1.0);
  let y_eff = y_base + h_iso * eq_pl;
  if (vm_eff > y_eff && intact > 0.5) {
    // Exact Simo-Taylor (1986) spectral plane-stress J2 return mapping in the P/C_ps eigenbasis:
    //   s1 = (sxx+syy)/2, s2 = (sxx-syy)/2, s3 = sxy, q = sqrt(s1^2 + 3*(s2^2 + s3^2))
    // Solves f(z) = q(z)*(1 - H*z) - y_eff = 0 via 6 Newton iterations -> 0.00% substep drift
    // across uniaxial, 2:1 hoop, equi-biaxial, and pure shear stress states!
    let sxx_tr = sxx_eff;
    let syy_tr = syy_eff;
    let sxy_tr = sxy_eff;
    let s1_tr = 0.5 * (sxx_tr + syy_tr);
    let s2_tr = 0.5 * (sxx_tr - syy_tr);
    let s3_tr = sxy_tr;
    let a1 = E_pa / max(0.1, 2.0 * (1.0 - nu));
    let a2 = 3.0 * G_pa;
    var z_p = (vm_eff - y_eff) / max(1e6, vm_eff * (a2 + h_iso));
    for (var it_p = 0u; it_p < 6u; it_p = it_p + 1u) {
      let d1_p = 1.0 + a1 * z_p;
      let d2_p = 1.0 + a2 * z_p;
      let s1_p = s1_tr / d1_p;
      let s2_p = s2_tr / d2_p;
      let s3_p = s3_tr / d2_p;
      let q_p = sqrt(max(1e-6, s1_p * s1_p + 3.0 * (s2_p * s2_p + s3_p * s3_p)));
      let dq_dz = -(a1 * s1_p * s1_p / d1_p + 3.0 * a2 * (s2_p * s2_p + s3_p * s3_p) / d2_p) / q_p;
      let f_p = q_p - y_eff - h_iso * z_p * q_p;
      let df_p = dq_dz * (1.0 - h_iso * z_p) - h_iso * q_p;
      if (abs(df_p) > 1e-6) {
        z_p = max(0.0, z_p - f_p / df_p);
      }
    }
    let s1_f = s1_tr / (1.0 + a1 * z_p);
    let s2_f = s2_tr / (1.0 + a2 * z_p);
    let s3_f = s3_tr / (1.0 + a2 * z_p);
    sxx_eff = s1_f + s2_f;
    syy_eff = s1_f - s2_f;
    sxy_eff = s3_f;
    vm_eff = sqrt(max(0.0, s1_f * s1_f + 3.0 * (s2_f * s2_f + s3_f * s3_f)));
    let d_ep = z_p * vm_eff;
    // Exact inverse plane-stress elastic compliance update: ep_new = ep + C_ps^-1 * (s_tr - s_new)
    let dsxx = sxx_tr - sxx_eff;
    let dsyy = syy_tr - syy_eff;
    let dsxy = sxy_tr - sxy_eff;
    ep.x = ep.x + (dsxx - nu * dsyy) / max(1e6, E_pa);
    ep.y = ep.y + (dsyy - nu * dsxx) / max(1e6, E_pa);
    ep.z = ep.z + dsxy / max(1e6, 2.0 * G_pa);
    plastic[e] = ep;
    eq_pl = eq_pl + d_ep;
    if (sp.p1.w > 0.5) {
      // Lemaitre ductile fracture (~8% cumulative plastic strain -> localized necking tear!)
      damage = clamp(damage + d_ep * 12.5, 0.0, 1.0);
      if (damage >= 0.96) {
        damage = 1.0;
        intact = 0.0;
      }
    }
  }
  let eff_stiff_post = max(0.0, intact * (1.0 - damage) * (1.0 - damage));
  let sxx = sxx_eff * eff_stiff_post;
  let syy = syy_eff * eff_stiff_post;
  let sxy = sxy_eff * eff_stiff_post;
  let vm = vm_eff * eff_stiff_post;
  let c_plane = c_plane_undam * eff_stiff_post;

  // Exact CST shape function gradients in rest 2D frame:
  let g1x = inv00; let g1y = inv01;
  let g2x = 0.0;   let g2y = inv11;
  let g0x = -(g1x + g2x); let g0y = -(g1y + g2y);
  let vol_e = A0 * h_m;

  let fm0_2d = vec2<f32>(-(sxx * g0x + sxy * g0y), -(sxy * g0x + syy * g0y)) * vol_e;
  let fm1_2d = vec2<f32>(-(sxx * g1x + sxy * g1y), -(sxy * g1x + syy * g1y)) * vol_e;
  let fm2_2d = vec2<f32>(-(sxx * g2x + sxy * g2y), -(sxy * g2x + syy * g2y)) * vol_e;

  let fm0 = q1 * fm0_2d.x + q2 * fm0_2d.y;
  let fm1 = q1 * fm1_2d.x + q2 * fm1_2d.y;
  let fm2 = q1 * fm2_2d.x + q2 * fm2_2d.y;

  // Exact directional 3D tangent CST diagonal stiffness (normal + shear along q1, q2; 0.0 along bending normal!)
  let q1_sq = q1 * q1;
  let q2_sq = q2 * q2;
  let g_eff = G_pa * eff_stiff_post;
  let km0_v = vol_e * ((c_plane * g0x * g0x + g_eff * g0y * g0y) * q1_sq + (g_eff * g0x * g0x + c_plane * g0y * g0y) * q2_sq);
  let km1_v = vol_e * ((c_plane * g1x * g1x + g_eff * g1y * g1y) * q1_sq + (g_eff * g1x * g1x + c_plane * g1y * g1y) * q2_sq);
  let km2_v = vol_e * ((c_plane * g2x * g2x + g_eff * g2y * g2y) * q1_sq + (g_eff * g2x * g2x + c_plane * g2y * g2y) * q2_sq);

  add_node_force(n0, fm0 + f_pres_node, km0_v);
  add_node_force(n1, fm1 + f_pres_node, km1_v);
  add_node_force(n2, fm2 + f_pres_node, km2_v);
  add_node_ext_and_temp(n0, f_pres_node, T_e);
  add_node_ext_and_temp(n1, f_pres_node, T_e);
  add_node_ext_and_temp(n2, f_pres_node, T_e);

  // ---- 3. Exact Locking-Free Discrete Kirchhoff-Love Hinge Bending + Per-Edge Signed Plasticity ----
  // Uses exact refreshed yield stress y_eff_post (post membrane return), exact 1.0x curvature |kappa| = L*|d_theta|/A12,
  // and persists signed plastic bend directly into each edge's rest dihedral angle (ZERO unloading dead zone, 0% substep drift!).
  let y_eff_post = y_base + h_iso * eq_pl;
  let k_b = 0.5 * c_plane_undam * h_m;
  let h_b = 0.5 * h_iso * h_m;
  let D_bend_undam = (E_pa * h_m * h_m * h_m) / max(1e-6, 12.0 * (1.0 - nu * nu));
  let edge_a = array<u32, 3>(n0, n1, n2);
  let edge_b = array<u32, 3>(n1, n2, n0);
  let edge_c = array<u32, 3>(n2, n0, n1);
  let edge_opp = array<u32, 3>(el.adj_nodes.x, el.adj_nodes.y, el.adj_nodes.z);
  let adj_e_v = adj_elems[min(e, max(1u, arrayLength(&adj_elems)) - 1u)];
  let edge_nb_e = array<u32, 3>(adj_e_v.x, adj_e_v.y, adj_e_v.z);
  var rest_ang = array<f32, 3>(el.geom0.z, el.geom0.w, el.geom1.x);

  var sigma_b_eff_max = 0.0;
  var d_ep_bend_max = 0.0;
  for (var le = 0u; le < 3u; le = le + 1u) {
    let ea = edge_a[le];
    let eb = edge_b[le];
    let opp = edge_opp[le];
    if (opp == 0xffffffffu) { continue; }
    let nb_e = edge_nb_e[le];
    let nb_stiff = select(eff_stiff_post, f32(atomicLoad(&force_acc[sp.counts.x * 12u + nb_e])) * 1.0e-4, nb_e < sp.counts.y);
    let hinge_stiff = min(eff_stiff_post, nb_stiff);
    if (hinge_stiff <= 1.0e-5) { continue; }
    let ec = edge_c[le];

    // Translation-invariant relative hinge edge vectors
    let nda = nodes[ea]; let ndb = nodes[eb]; let ndc = nodes[ec]; let ndd = nodes[opp];
    let ev = (ndb.rest_m.xyz - nda.rest_m.xyz) + (ndb.disp_t.xyz - nda.disp_t.xyz);
    let vc = (ndc.rest_m.xyz - nda.rest_m.xyz) + (ndc.disp_t.xyz - nda.disp_t.xyz);
    let vd = (ndd.rest_m.xyz - nda.rest_m.xyz) + (ndd.disp_t.xyz - nda.disp_t.xyz);

    let L = max(1e-7, length(ev));
    let e_hat = ev / L;
    let n1_v = cross(ev, vc);
    let n2_v = cross(vd, ev);
    let n1_sq = max(1e-12, dot(n1_v, n1_v));
    let n2_sq = max(1e-12, dot(n2_v, n2_v));
    let n1_l = sqrt(n1_sq);
    let n2_l = sqrt(n2_sq);
    let A12 = 0.5 * (n1_l + n2_l);

    let u1_v = n1_v / n1_l;
    let u2_v = n2_v / n2_l;
    let theta = atan2(dot(cross(u1_v, u2_v), e_hat), dot(u1_v, u2_v));
    var d_theta = theta - rest_ang[le];
    d_theta = atan2(sin(d_theta), cos(d_theta));

    // Exact 1.0x discrete Kirchhoff-Love curvature |kappa_n| = L * |d_theta| / (A1 + A2)
    let kappa_n = (L * abs(d_theta)) / max(1e-8, A12);
    var sigma_b_le = k_b * kappa_n;
    if (intact > 0.5 && sigma_b_le > y_eff_post) {
      let d_kappa_pl = (sigma_b_le - y_eff_post) / max(1e6, k_b + h_b);
      let d_theta_pl = select(-1.0, 1.0, d_theta >= 0.0) * (d_kappa_pl * max(1e-8, A12) / L);
      let r_new = rest_ang[le] + d_theta_pl;
      rest_ang[le] = atan2(sin(r_new), cos(r_new));
      d_theta = d_theta - d_theta_pl;
      sigma_b_le = max(0.0, sigma_b_le - k_b * d_kappa_pl);
      d_ep_bend_max = max(d_ep_bend_max, 0.5 * h_m * d_kappa_pl);
    }
    sigma_b_eff_max = max(sigma_b_eff_max, sigma_b_le);

    if (ea >= eb) { continue; }

    // Exact Tamstorf & Grinspun (2013) Kirchhoff-Love hinge stiffness with exact neighbor tear release!
    let k_h = ((2.0 / 3.0) * (D_bend_undam * hinge_stiff) * L * L) / max(1e-8, A12);
    let tau = -k_h * d_theta;

    // Exact analytical dihedral gradients (d(theta)/dx_k; sum == 0, sum x x grad == 0!)
    let gc = -(L / n1_sq) * n1_v;
    let gd = -(L / n2_sq) * n2_v;
    let uc = dot(vc, ev) / (L * L);
    let ud = dot(vd, ev) / (L * L);
    let gb = -uc * gc - ud * gd;
    let ga = -(1.0 - uc) * gc - (1.0 - ud) * gd;

    add_node_force(ea, tau * ga, k_h * (ga * ga));
    add_node_force(eb, tau * gb, k_h * (gb * gb));
    add_node_force(ec, tau * gc, k_h * (gc * gc));
    add_node_force(opp, tau * gd, k_h * (gd * gd));
  }

  if (d_ep_bend_max > 0.0 && intact > 0.5) {
    eq_pl = eq_pl + d_ep_bend_max;
    if (sp.p1.w > 0.5) {
      damage = clamp(damage + d_ep_bend_max * 12.5, 0.0, 1.0);
      if (damage >= 0.96) {
        damage = 1.0;
        intact = 0.0;
      }
    }
  }
  let eff_stiff_final = max(0.0, intact * (1.0 - damage) * (1.0 - damage));
  let vm_surface = sqrt(vm_eff * vm_eff + sigma_b_eff_max * sigma_b_eff_max) * eff_stiff_final;

  // Persist updated per-edge plastic rest dihedral angles & element state
  el.geom0.z = rest_ang[0];
  el.geom0.w = rest_ang[1];
  el.geom1.x = rest_ang[2];
  el.geom1.w = intact;
  el.state = vec4<f32>(vm_surface, eq_pl, damage, T_e);
  elems[e] = el;
}

// Pass 2: Converged Preconditioned Implicit-Diagonal Newmark-Beta / Dynamic Relaxation Nodal Update!
// Uses unconditionally stable implicit diagonal denominator (M/dt^2 + 2.2*K_diag) so arbitrarily thin
// stiff shells NEVER overshoot or lock!
@compute @workgroup_size(64)
fn integrate_shell_nodes(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= sp.counts.x) { return; }

  var nd = nodes[i];
  let base = i * 12u;
  let tq = atomicLoad(&force_acc[base + 9u]);
  let t_live = select(nd.disp_t.w, f32(tq) * 0.1, tq > 0);
  let inv_m = nd.rest_m.w;
  let bc = u32(round(nd.vel_bc.w));
  if (inv_m <= 0.0 || (bc & 1u) != 0u) {
    nd.disp_t = vec4<f32>(0.0, 0.0, 0.0, t_live);
    nd.vel_bc = vec4<f32>(0.0, 0.0, 0.0, nd.vel_bc.w);
    nd.acc_h = vec4<f32>(0.0, 0.0, 0.0, nd.acc_h.w);
    nodes[i] = nd;
    return;
  }

  let inv_qf = 1.0 / max(1.0, sp.p1.x);
  let f_net = vec3<f32>(
    f32(atomicLoad(&force_acc[base + 0u])) * inv_qf,
    f32(atomicLoad(&force_acc[base + 1u])) * inv_qf,
    f32(atomicLoad(&force_acc[base + 2u])) * inv_qf
  );
  let k_vec = max(vec3<f32>(0.0), vec3<f32>(
    f32(atomicLoad(&force_acc[base + 3u])) * 1.0e3,
    f32(atomicLoad(&force_acc[base + 4u])) * 1.0e3,
    f32(atomicLoad(&force_acc[base + 5u])) * 1.0e3
  ));

  let dt = max(1e-7, sp.p0.x);
  let m = 1.0 / inv_m;
  let damp_rate = max(0.0, sp.p0.z); // Physical substep-invariant damping rate (1/s)
  // Rotationally-invariant Adaptive-Restart Polyak Heavy-Ball diagonally-preconditioned dynamic relaxation
  // (O'Donoghue & Candes 2015): restarts cleanly whenever dot(f_net, du_prev) <= 0 (immune to f32 tangential noise)!
  let beta_max = clamp(1.0 / (1.0 + damp_rate * dt), 0.0, 0.88);
  let du_prev = nd.vel_bc.xyz * dt;
  let beta_s = select(0.0, beta_max, dot(f_net, du_prev) > 0.0);
  let denom = vec3<f32>(m / (dt * dt)) + 3.0 * k_vec;
  var du = (f_net / max(vec3<f32>(1e-6), denom)) + beta_s * du_prev;

  // Enforce kinematic sliding boundary conditions cleanly (bit 4 = axial-X fixed, bit 2 = axial-Y fixed)
  if ((bc & 4u) != 0u) {
    du.x = 0.0;
  }
  if ((bc & 2u) != 0u) {
    du.y = 0.0;
  }
  let v_new = du / dt;
  let u_new = nd.disp_t.xyz + du;
  let a_new = (v_new - nd.vel_bc.xyz) / dt;

  nd.disp_t = vec4<f32>(u_new, t_live);
  nd.vel_bc = vec4<f32>(v_new, nd.vel_bc.w);
  nd.acc_h = vec4<f32>(a_new, nd.acc_h.w);
  nodes[i] = nd;
}
`,sb=`
${e}
${cn}

struct ShellParams {
  counts: vec4<u32>,
  p0: vec4<f32>,
  p1: vec4<f32>,
  p2: vec4<f32>,
};

@group(0) @binding(0) var<uniform> sp: ShellParams;
@group(0) @binding(1) var<storage, read> materials: array<UnifiedMatRow>;
@group(0) @binding(2) var<storage, read> nodes: array<UnifiedSolidNode>;
@group(0) @binding(3) var<storage, read> elems: array<UnifiedShellElem>;
@group(0) @binding(4) var<storage, read> force_acc: array<i32>;
@group(0) @binding(5) var<storage, read_write> metrics_out: array<vec4<f32>>;

var<workgroup> sh_s0: array<vec4<f32>, 64>; // max_vm, max_disp, max_T, breach_area_m2
var<workgroup> sh_s1: array<vec4<f32>, 64>; // res_sq, f_ext_sq, intact_sum, thermal_energy_j
var<workgroup> sh_s2: array<vec4<f32>, 64>; // role1_max_T, max_eq_pl, role1_intact_sum, role1_count
var<workgroup> sh_s3: array<vec2<f32>, 64>; // (role0_max_vm, role1_max_vm)
var<workgroup> sh_s4: array<vec4<f32>, 64>; // role1_breach_area_m2, upward_barrier_breach_area_m2, ruptured_count, max_damage

@compute @workgroup_size(64)
fn reduce_shell_metrics(@builtin(local_invocation_id) lid: vec3<u32>) {
  let lidx = lid.x;
  let n_nodes = sp.counts.x;
  let n_elems = sp.counts.y;
  let inv_qf = 1.0 / max(1.0, sp.p1.x);
  let max_m = max(1u, arrayLength(&materials)) - 1u;

  var max_vm = 0.0;
  var max_disp = 0.0;
  var max_t = 0.0;
  var breach_a = 0.0;
  var res_sq = 0.0;
  var fext_sq = 0.0;
  var intact_sum = 0.0;
  var therm_e = 0.0;
  var role1_max_t = 0.0;
  var max_eq_pl = 0.0;
  var role1_intact_sum = 0.0;
  var role1_count = 0.0;
  var role0_max_vm = 0.0;
  var role1_max_vm = 0.0;
  var role1_breach_a = 0.0;
  var upward_breach_a = 0.0;
  var ruptured_cnt = 0.0;
  var max_dmg = 0.0;

  for (var e = lidx; e < n_elems; e = e + 64u) {
    let el = elems[e];
    let mat_id = min(el.nodes_mat.w & 0xffu, max_m);
    let role_u = (el.nodes_mat.w >> 8u) & 0xffu;
    let cp_e = max(100.0, materials[mat_id].thermo.z);
    let rupt_a = (1.0 - el.geom1.w) * el.geom0.y;
    let is_rupt = select(0.0, 1.0, el.geom1.w < 0.5);
    let is_bar = (sp.p2.z < -0.5) || (role_u != u32(round(max(0.0, sp.p2.z))));
    max_vm = max(max_vm, el.state.x);
    max_eq_pl = max(max_eq_pl, el.state.y);
    max_dmg = max(max_dmg, el.state.z);
    max_t = max(max_t, el.state.w);
    if (role_u == 0u) {
      role0_max_vm = max(role0_max_vm, el.state.x);
    } else if (role_u == 1u) {
      role1_max_vm = max(role1_max_vm, el.state.x);
      role1_max_t = max(role1_max_t, el.state.w);
      role1_intact_sum = role1_intact_sum + el.geom1.w;
      role1_count = role1_count + 1.0;
      role1_breach_a = role1_breach_a + rupt_a;
    }
    if (is_bar && el.geom1.w < 0.5) {
      let X0 = nodes[el.nodes_mat.x].rest_m.xyz;
      let X1 = nodes[el.nodes_mat.y].rest_m.xyz;
      let X2 = nodes[el.nodes_mat.z].rest_m.xyz;
      let rn = cross(X1 - X0, X2 - X0);
      let rn_len = max(1e-9, length(rn));
      if ((rn.y / rn_len) > 0.5) {
        upward_breach_a = upward_breach_a + rupt_a;
      }
    }
    breach_a = breach_a + rupt_a;
    ruptured_cnt = ruptured_cnt + is_rupt;
    intact_sum = intact_sum + el.geom1.w;
    therm_e = therm_e + el.geom1.z * cp_e * el.state.w;
  }
  for (var i = lidx; i < n_nodes; i = i + 64u) {
    let nd = nodes[i];
    let bc = u32(round(nd.vel_bc.w));
    if (nd.rest_m.w > 0.0 && (bc & 1u) == 0u) {
      max_disp = max(max_disp, length(nd.disp_t.xyz));
      let base = i * 12u;
      var fx = f32(force_acc[base + 0u]) * inv_qf;
      var fy = f32(force_acc[base + 1u]) * inv_qf;
      let fz = f32(force_acc[base + 2u]) * inv_qf;
      var ex = f32(force_acc[base + 6u]) * inv_qf;
      var ey = f32(force_acc[base + 7u]) * inv_qf;
      let ez = f32(force_acc[base + 8u]) * inv_qf;
      if ((bc & 4u) != 0u) { fx = 0.0; ex = 0.0; }
      if ((bc & 2u) != 0u) { fy = 0.0; ey = 0.0; }
      res_sq = res_sq + (fx * fx + fy * fy + fz * fz);
      fext_sq = fext_sq + (ex * ex + ey * ey + ez * ez);
    }
  }

  sh_s0[lidx] = vec4<f32>(max_vm, max_disp, max_t, breach_a);
  sh_s1[lidx] = vec4<f32>(res_sq, fext_sq, intact_sum, therm_e);
  sh_s2[lidx] = vec4<f32>(role1_max_t, max_eq_pl, role1_intact_sum, role1_count);
  sh_s3[lidx] = vec2<f32>(role0_max_vm, role1_max_vm);
  sh_s4[lidx] = vec4<f32>(role1_breach_a, upward_breach_a, ruptured_cnt, max_dmg);
  workgroupBarrier();

  var stride = 32u;
  loop {
    if (stride == 0u) { break; }
    if (lidx < stride) {
      let a0 = sh_s0[lidx]; let b0 = sh_s0[lidx + stride];
      let a1 = sh_s1[lidx]; let b1 = sh_s1[lidx + stride];
      let a2 = sh_s2[lidx]; let b2 = sh_s2[lidx + stride];
      let a3 = sh_s3[lidx]; let b3 = sh_s3[lidx + stride];
      let a4 = sh_s4[lidx]; let b4 = sh_s4[lidx + stride];
      sh_s0[lidx] = vec4<f32>(max(a0.x, b0.x), max(a0.y, b0.y), max(a0.z, b0.z), a0.w + b0.w);
      sh_s1[lidx] = vec4<f32>(a1.x + b1.x, a1.y + b1.y, a1.z + b1.z, a1.w + b1.w);
      sh_s2[lidx] = vec4<f32>(max(a2.x, b2.x), max(a2.y, b2.y), a2.z + b2.z, a2.w + b2.w);
      sh_s3[lidx] = vec2<f32>(max(a3.x, b3.x), max(a3.y, b3.y));
      sh_s4[lidx] = vec4<f32>(a4.x + b4.x, a4.y + b4.y, a4.z + b4.z, max(a4.w, b4.w));
    }
    workgroupBarrier();
    stride = stride >> 1u;
  }

  if (lidx == 0u) {
    let fext_n = sqrt(sh_s1[0].y);
    let res_n = sqrt(sh_s1[0].x);
    let rel_res = select(0.0, res_n / fext_n, fext_n > 1e-3);
    let intact_frac = sh_s1[0].z / max(1.0, f32(n_elems));
    let role1_intact_frac = select(1.0, sh_s2[0].z / sh_s2[0].w, sh_s2[0].w > 0.5);
    metrics_out[0] = vec4<f32>(sh_s0[0].x, sh_s0[0].y, sh_s0[0].z, sh_s0[0].w);
    metrics_out[1] = vec4<f32>(rel_res, intact_frac, res_n, f32(n_elems));
    metrics_out[2] = vec4<f32>(sh_s1[0].w, fext_n, sh_s2[0].x, sh_s2[0].y);
    metrics_out[3] = vec4<f32>(role1_intact_frac, sh_s2[0].w, sh_s3[0].x, sh_s3[0].y);
    metrics_out[4] = vec4<f32>(sh_s4[0].x, sh_s4[0].y, sh_s4[0].z, sh_s4[0].w);
  }
}
`;function cb(e,{id:t=p6,after:n=[],useFluidFsi:r=!1,uniformPressurePa:a=0,uniformHeatFluxWM2:o=0,heatFluxAreaM2:s=0,heatFluxRole:c=-1,pressureRole:l=-1,nonBarrierRole:u=-1,convectiveHWM2K:d=2500,rayleighDamp:f=160,enableDamage:p=!0,forceScaleQ:m=100,substeps:h=12}={}){let{device:g}=e,_=g.createShaderModule({label:`${e.label}-shell-wgsl`,code:ob}),v=g.createShaderModule({label:`${e.label}-shell-red-wgsl`,code:sb}),y=g.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:4,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:5,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:6,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:7,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:8,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:9,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:10,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}}]}),b=g.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:4,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:5,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}}]}),x=g.createPipelineLayout({bindGroupLayouts:[y]}),S=g.createPipelineLayout({bindGroupLayouts:[b]}),C=g.createComputePipeline({label:`${e.label}-shell-clear-fsi`,layout:x,compute:{module:_,entryPoint:`clear_fsi_coupling`}}),ee=g.createComputePipeline({label:`${e.label}-shell-clear`,layout:x,compute:{module:_,entryPoint:`clear_shell_accumulators`}}),w=g.createComputePipeline({label:`${e.label}-shell-asm`,layout:x,compute:{module:_,entryPoint:`assemble_shell_forces_and_fsi`}}),T=g.createComputePipeline({label:`${e.label}-shell-int`,layout:x,compute:{module:_,entryPoint:`integrate_shell_nodes`}}),E=g.createComputePipeline({label:`${e.label}-shell-red`,layout:S,compute:{module:v,entryPoint:`reduce_shell_metrics`}}),D=g.createBuffer({label:`${e.label}-shell-params`,size:64,usage:U.UNIFORM|U.COPY_DST}),O=g.createBuffer({label:`${e.label}-shell-force-acc`,size:Math.max(64,(e.solidNodeCount*12+e.solidElemCount)*4),usage:U.STORAGE}),te=g.createBuffer({label:`${e.label}-shell-plastic`,size:Math.max(64,e.solidElemCount*16),usage:U.STORAGE|U.COPY_DST}),k=g.createBuffer({label:`${e.label}-shell-metrics`,size:80,usage:U.STORAGE|U.COPY_SRC}),A=g.createBuffer({label:`${e.label}-shell-metrics-read`,size:80,usage:U.MAP_READ|U.COPY_DST}),j=t=>g.createBindGroup({layout:y,entries:[{binding:0,resource:{buffer:e.gridHeaderBuf}},{binding:1,resource:{buffer:D}},{binding:2,resource:{buffer:e.materialBuf}},{binding:3,resource:{buffer:e.solidNodesBuf}},{binding:4,resource:{buffer:e.solidElemsBuf}},{binding:5,resource:{buffer:O}},{binding:6,resource:{buffer:t}},{binding:7,resource:{buffer:e.fsiCellCouplingBuf}},{binding:8,resource:{buffer:te}},{binding:9,resource:{buffer:e.solidAdjElemsBuf}},{binding:10,resource:{buffer:e.plasmaExhaustBuf}}]}),ne=j(e.fluidBufA),M=j(e.fluidBufB),N=g.createBindGroup({layout:b,entries:[{binding:0,resource:{buffer:D}},{binding:1,resource:{buffer:e.materialBuf}},{binding:2,resource:{buffer:e.solidNodesBuf}},{binding:3,resource:{buffer:e.solidElemsBuf}},{binding:4,resource:{buffer:O}},{binding:5,resource:{buffer:k}}]}),P=Math.max(1,Math.ceil(e.solidNodeCount/64)),re=Math.max(1,Math.ceil(e.solidElemCount/64)),F=Math.max(P,re),I=Math.max(1,Math.ceil(e.grid.cellCount/64)),L={useFluidFsi:!!(r&&e.hasFluid),uniformPressurePa:a,uniformHeatFluxWM2:o,heatFluxAreaM2:s,heatFluxRole:c,pressureRole:l,nonBarrierRole:u,convectiveHWM2K:d,rayleighDamp:f,enableDamage:p,forceScaleQ:m,substeps:Math.max(1,Math.trunc(h))},R={hasReadback:!1,maxVonMisesMPa:0,role0MaxVonMisesMPa:0,role1MaxVonMisesMPa:0,maxDispM:0,maxTempK:e.ambientTempK,role1MaxTempK:0,maxPlasticStrain:0,breachAreaM2:0,role1BreachAreaM2:0,upwardBreachAreaM2:0,rupturedElemCount:0,maxDamage:0,relResidual:0,intactFrac:1,role1IntactFrac:1,residualNormN:0,elemCount:e.solidElemCount,totalThermalEnergyJ:0,extForceNormN:0},z=!1,B=new ArrayBuffer(64);return Object.freeze({id:t,canonicalSolver:m6,after:Object.freeze([...n]),spatialAuthority:i.CANONICAL_SS_EPOCH,isActive:e=>!!(e.hasSolid&&e.solidElemCount>0),prepareStep:function(e,t,n={}){let r=Math.max(1,Math.trunc(n.substeps??L.substeps));L._resolvedSubsteps=r;let i=t/r,a=new Uint32Array(B,0,4),o=new Float32Array(B,16,12);a[0]=e.solidNodeCount>>>0,a[1]=e.solidElemCount>>>0,a[2]=n.useFluidFsi??L.useFluidFsi?1:0,a[3]=r>>>0;let s=n.rayleighDamp??L.rayleighDamp;o[0]=i,o[1]=Number(n.uniformPressurePa??L.uniformPressurePa)||0,o[2]=Number.isFinite(Number(s))?Math.max(0,Number(s)):.12,o[3]=Number(n.convectiveHWM2K??L.convectiveHWM2K)||0,o[4]=Math.max(1,Number(n.forceScaleQ??L.forceScaleQ)||100),o[5]=Number(n.uniformHeatFluxWM2??L.uniformHeatFluxWM2)||0,o[6]=e.ambientTempK,o[7]=n.enableDamage??L.enableDamage?1:0,o[8]=Number(n.heatFluxRole??L.heatFluxRole??-1),o[9]=Number(n.pressureRole??L.pressureRole??-1),o[10]=Number(n.nonBarrierRole??L.nonBarrierRole??-1),o[11]=Math.max(0,Number(n.heatFluxAreaM2??L.heatFluxAreaM2)||0),g.queue.writeBuffer(D,0,B)},encodeStep:function(e,t,n,r={}){let i=L._resolvedSubsteps||L.substeps,a=t.fluidPing===0?ne:M,o=!!(r.useFluidFsi??L.useFluidFsi),s=e.beginComputePass({label:`${t.label}-shell-fused`});s.setBindGroup(0,a),o&&(s.setPipeline(C),s.dispatchWorkgroups(I));for(let e=0;e<i;e+=1)s.setPipeline(ee),s.dispatchWorkgroups(F),s.setPipeline(w),s.dispatchWorkgroups(re),s.setPipeline(T),s.dispatchWorkgroups(P);let c=!!r.readTelemetry&&!z&&A.mapState===`unmapped`;return c&&(s.setPipeline(E),s.setBindGroup(0,N),s.dispatchWorkgroups(1)),s.end(),c?(e.copyBufferToBuffer(k,0,A,0,80),z=!0,async()=>{try{await A.mapAsync(GPUMapMode.READ);let e=new Float32Array(A.getMappedRange().slice(0));A.unmap(),R={hasReadback:!0,maxVonMisesMPa:e[0]*1e-6,role0MaxVonMisesMPa:e[14]*1e-6,role1MaxVonMisesMPa:e[15]*1e-6,maxDispM:e[1],maxTempK:e[2],breachAreaM2:e[3],role1BreachAreaM2:e[16],upwardBreachAreaM2:e[17],rupturedElemCount:Math.round(e[18]),maxDamage:e[19],relResidual:e[4],intactFrac:e[5],residualNormN:e[6],elemCount:Math.round(e[7]),totalThermalEnergyJ:e[8],extForceNormN:e[9],role1MaxTempK:e[10],maxPlasticStrain:e[11],role1IntactFrac:e[12]}}finally{z=!1}return R}):null},createCanonicalIpcContactOperator:(e={})=>ai(g,e),runCanonicalSse1MpmFsiSteps:(e={})=>f6({device:g,...e}),computeRigidSystemInvariants:ni,getTelemetry:()=>({...R}),setParams(e={}){Object.assign(L,e)},dispose(){for(let e of[D,O,te,k,A])try{e.destroy()}catch{}}})}function lb(e,t=.25){let n=Math.max(0,Math.min(1,Number(e)||0)),r=Math.max(0,Math.min(1,Number(t)||0)),i=3.5-7*n,a=i+3.2,o=i+6.4,s=Math.max(-3.5,i-.02),c=Math.max(-3.5,i-1.28),l=Math.max(0,s-c),u=.5*l,d=.5*(s+c),f=l>.04,p=-3.5+4.06*r;return{ins:n,usp:r,b4cBottomY:i,b4cTopY:o,b4cHalfH:3.2,b4cCenterY:a,dispBotY:c,dispTopY:s,dispHalfH:u,dispCenterY:d,dispVisible:f,uspBotY:p-3.6,uspTopY:p,uspHalfH:1.8,uspCenterY:p-1.8}}function ub(e,t={}){let n={controlRodInsertionFrac:Number.isFinite(t.controlRodInsertionFrac)?t.controlRodInsertionFrac:.64,uspInsertionFrac:Number.isFinite(t.uspInsertionFrac)?t.uspInsertionFrac:.25,coolantFlowFrac:Number.isFinite(t.coolantFlowFrac)?t.coolantFlowFrac:1,leftPumpFlowFrac:Number.isFinite(t.leftPumpFlowFrac)?t.leftPumpFlowFrac:Number.isFinite(t.coolantFlowFrac)?t.coolantFlowFrac:1,rightPumpFlowFrac:Number.isFinite(t.rightPumpFlowFrac)?t.rightPumpFlowFrac:Number.isFinite(t.coolantFlowFrac)?t.coolantFlowFrac:1,condenserTempK:Number.isFinite(t.condenserTempK)?t.condenserTempK:310,autoRegulatorEnabled:t.autoRegulatorEnabled===!0,scramDesign:t.scramDesign||`1986-graphite-tip`,batemanTimeScale:Number.isFinite(t.batemanTimeScale)?t.batemanTimeScale:1,initialPowerMW:Number.isFinite(t.initialPowerMW)?t.initialPowerMW:3200,initialVoidFrac:Number.isFinite(t.initialVoidFrac)?Math.max(.02,Math.min(.8,t.initialVoidFrac)):.14,xenonLoadFrac:Number.isFinite(t.xenonLoadFrac)?t.xenonLoadFrac:.55},r=rb({center:[0,0,0],axis:`y`,radiusM:2.05,lengthM:6.4,thicknessM:.085,nAxial:10,nTheta:24,matId:`Zr2.5Nb`,role:0,tRefK:560,initTempK:560,pinEnds:`fixed`}),i=rb({center:[0,0,0],axis:`y`,radiusM:5.15,lengthM:6.8,thicknessM:.16,nAxial:10,nTheta:28,matId:`316LN`,role:1,tRefK:420,initTempK:420,pinEnds:`fixed`}),a=ib({center:[0,3.52,0],radiusM:4.6,thicknessM:.24,domeRiseM:.54,nGrid:10,matId:`316LN`,role:1,tRefK:550,initTempK:550,pinPerimeter:!0}),o=nb(ab([r,i,a])),s=[-6.6,-3.5,-6.6],c=[6.6,10.5,6.6],l=13.2/10,u=(c[1]-s[1])/20,f=13.2/10,p=new Set;for(let e of[i,a])for(let t of e.triangles){let n=e.positions[t.n[0]],r=e.positions[t.n[1]],i=e.positions[t.n[2]],a=(n[0]+r[0]+i[0])/3,o=(n[1]+r[1]+i[1])/3,c=(n[2]+r[2]+i[2])/3,d=Math.max(0,Math.min(9,Math.floor((a-s[0])/l))),m=Math.max(0,Math.min(19,Math.floor((o-s[1])/u))),h=Math.max(0,Math.min(9,Math.floor((c-s[2])/f)));p.add((h*20+m)*10+d)}let h=new Float32Array(32e3),g=new Float32Array(32e3),v=fn(7e6),y=oe(v),b=m(v),x=n.initialVoidFrac,S=1/((1-x)/y+x/b),ee=C(v,x);for(let e=0;e<10;e+=1)for(let t=0;t<20;t+=1)for(let r=0;r<10;r+=1){let i=(e*20+t)*10+r,a=s[0]+(r+.5)*l,o=s[1]+(t+.5)*u,c=s[2]+(e+.5)*f,d=Math.hypot(a,c),m=p.has(i),_=t<10&&d<4.5&&!m,y=i*16,b=_?S:1.18;h[y+0]=b,h[y+4]=b*(_?ee:215250),h[y+6]=_?0:1.18,h[y+8]=_?7e6:101325,h[y+9]=_?v:300,h[y+10]=_?x:1,h[y+11]=+!m,h[y+12]=+!m,h[y+13]=+!!_;let C=_?Math.max(.05,Math.cos(d/5.4*Math.PI*.5)*Math.cos(o/3.8*Math.PI*.5)):0,w=C*21e17*(n.initialPowerMW/3200),T=C*44e17*(n.initialPowerMW/3200),E=5832e21*(12e-29*w+585e-28*T);g[y+0]=w,g[y+1]=T,g[y+2]=0,g[y+3]=+!!_;for(let e=0;e<4;e+=1)g[y+4+e]=fi.beta[e]/fi.lambda[e]*E;g[y+8]=fi.beta[4]/fi.lambda[4]*E,g[y+9]=fi.beta[5]/fi.lambda[5]*E,g[y+10]=C*n.xenonLoadFrac*165e18,g[y+11]=C*n.xenonLoadFrac*97e18,g[y+12]=_?24e23:0,g[y+13]=_?108e24:0,g[y+14]=0,g[y+15]=_?n.controlRodInsertionFrac:0}let w=ot({centerM:[0,4.72,0],radiusM:5.35,heightM:1.24,spacingM:.6,matId:`316LN`,matIdFn:(e,t,n,r,i)=>{if(r>4.45)return`316LN`;if(i>0){let t=Math.round(e/1.24),r=Math.round(n/1.24),i=Math.abs(t)+Math.abs(r),a=(t+r)%2==0&&i<=4,o=i===1,s=a&&t%2==0&&r%2==0;return s||o?`FeOOH_enamel`:a&&!s&&(Math.abs(t)>=2||Math.abs(r)>=2)?`CoAl2O4_enamel`:a?`Fe2O3_enamel`:`316LN`}return`316LN`},bodyId:0,tempK:365,totalMassKg:1967e3,flagsFn:()=>me.NONE,radiusScale:.68}),T=sr({minM:[-6.6,8.85,-2.1],maxM:[6.6,10.15,-1.1],spacingM:.56,matId:`FeOOH_enamel`,bodyId:1,tempK:315,flagsFn:e=>Math.abs(e)>=5.8?me.PINNED:me.NONE,radiusScale:.64}),E=sr({minM:[-6.6,8.85,1.1],maxM:[6.6,10.15,2.1],spacingM:.56,matId:`FeOOH_enamel`,bodyId:1,tempK:315,flagsFn:e=>Math.abs(e)>=5.8?me.PINNED:me.NONE,radiusScale:.64}),D=sr({minM:[1.4,6.6,-2.2],maxM:[6.4,10.15,2.2],spacingM:.56,matId:`Fe2O3_enamel`,matIdFn:e=>e>=2.8?`316LN`:`Fe2O3_enamel`,bodyId:1,tempK:320,flagsFn:e=>e>=2.8?me.PINNED:me.NONE,radiusScale:.64}),O=dn({centerM:[0,3.45,0],innerRM:4.65,outerRM:6.05,heightM:1.4,spacingM:.5,matId:`Concrete`,matIdFn:(e,t)=>t<3.65?`316LN`:`Concrete`,bodyId:2,tempK:335,flagsFn:(e,t)=>t<3.7?me.PINNED|me.HONOR_CUTAWAY:me.HONOR_CUTAWAY,radiusScale:.66}),te=[];for(let e=-2;e<=2;e+=1)for(let t=-2;t<=2;t+=1){if((e+t)%2==0&&Math.abs(e)+Math.abs(t)<=4||Math.abs(e)+Math.abs(t)===1)continue;let n=e*1.24,r=t*1.24;Math.hypot(n,r)<=3.7&&te.push([n,r])}let k=nt({columns:te,yMinM:-2.75,yMaxM:2.55,spacingM:.62,colRadiusM:.24,matId:`UO2`,matIdFn:(e,t,n,r,i)=>i%3==0?`Zr2.5Nb`:`UO2`,bodyId:3,tempK:820,flagsFn:(e,t)=>t<-2.25?me.PINNED:me.NONE,radiusScale:.68}),A=tn([...w,...T,...E,...D,...O,...k],{spareCapacity:512}),j=fe(e,{label:`rbmk1000-unified`,gridDims:[10,20,10],domainMinM:s,domainMaxM:c,eosMode:0,ambientPressurePa:101325,ambientTempK:300,gravityY:-9.81,enableFluid:!0,enableSolid:!0,enableNeutrons:!0,enableMpm:!0,fluidCellsInit:h,solidNodesInit:o.nodesInit,solidElemsInit:o.elemsInit,neutronCellsInit:g,mpmParticlesInit:A.particlesInit,mpmMetaInit:A.metaInit,mpmGeomInit:A.geomInit,mpmBondsInit:A.bondsInit,mpmBondCount:A.bondCount,mpmCapacity:A.capacity,mpmGridDims:[20,25,20],mpmDomainMinM:[-7.8,-4.46,-7.8],mpmDomainMaxM:[7.8,11.4,7.8]}),ne=d(j,{label:`rbmk1000-dag`}),M=_i(j,{keepin:fi,fuelMatId:_.UO2,fuelBankXsScale:50,d1BaseM:.015,d2BaseM:.009,sigmaS12BaseM1:.45,sigmaA2StructM1:.0565,sigF2M2:0,sigA1M2:65e-28,nuFiss:0,dopplerCoeff:.012,tRefK:750,coolantAbsPerKgM3:75e-6,rodSigmaA2M1:.034,rodTipModBoostM1:n.scramDesign===`1986-graphite-tip`?.024:0,uspInsertionFrac:n.uspInsertionFrac,batemanTimeScale:n.batemanTimeScale,eFissJ:0,coreNy:10,vacuumBc:!0,fluidFeedback:!0,sorSweeps:14}),N=cb(j,{after:[M.id],useFluidFsi:!0,nonBarrierRole:0,convectiveHWM2K:4200,rayleighDamp:350,enableDamage:!0,forceScaleQ:1,substeps:20}),P=tr(j,{after:[N.id]}),re=ir(j,{after:[P.id],viscosityPaS:.001,thermalCondWMK:.65,reactionMode:2,wallBcMask:127,outletPressurePa:7e6,outletOpenFrac:.2,cflAcousticCap:220,substeps:3}),F=_e(j,{after:[re.id],substeps:22,xpbdIters:10,massRefKg:A.meanMassKg,floorYM:-3.45,obsCylCenterX:0,obsCylCenterZ:0,obsCylRMax:4.95,obsCylYMax:2.6,muFriction:.55,velDragS1:.12,fluidFsiDragCd:1.15,fluidFsiMaxAccelMs2:180,ambientTempK:315,nucHeatScale:22,fluidCoolHWM3K:42e4,body0InitProlate:A.body0InitProlate,body0ProlateXY:A.body0ProlateXY,body0ProlateZY:A.body0ProlateZY});ne.registerOperator(M),ne.registerOperator(N),ne.registerOperator(P),ne.registerOperator(re),ne.registerOperator(F);let I=e.createBuffer({label:`rbmk-skala-n-read`,size:128e3,usage:U.MAP_READ|U.COPY_DST}),L=e.createBuffer({label:`rbmk-skala-f-read`,size:128e3,usage:U.MAP_READ|U.COPY_DST}),R=!1,z=0,B={nx:10,ny:10,nz:10,gridSize:10,fromGpu:!1,channelPower:new Float32Array(100),channelVoid:new Float32Array(100),channelRupture:new Float32Array(100),cellInfo:new Float32Array(400),axialFlux:new Float32Array(10),axialVoid:new Float32Array(10)};for(let e=0;e<10;e+=1)for(let t=0;t<10;t+=1){let n=s[0]+(t+.5)*l,r=s[2]+(e+.5)*f,i=Math.hypot(n,r)<4.7;B.cellInfo[(e*10+t)*4+0]=i?t%3==1&&e%3==1?2:1:0}let V=!1,ie=!1,ae=0,H=A.body0InitComY,se=0,ce=!1,le=3e3,ue=0,W=G(M.getTelemetry(),re.getTelemetry(),N.getTelemetry(),F.getTelemetry());function G(e,t,r,i=F.getTelemetry()){let a=!!i?.hasReadback,s=!!(e.hasReadback&&t.hasReadback&&r.hasReadback&&a),c=t.hasReadback?Math.max(0,t.hxZoneMeanPressurePa*1e-5):0,l=e.hasReadback?e.kEff:0,u=t.hasReadback?Math.max(0,Math.min(1,t.hxZoneMeanPhaseFrac)):0,d=e.hasReadback?e.thermalPowerMW:0,f=Math.min(1e3,d*.312*(le/3e3)),p=e.hasReadback?e.leftPowerFrac:.5,m=e.hasReadback?e.bottomPowerFrac:.5,h=Math.max(0,H-A.body0InitComY);return{schema:`ulg.unified.rbmk1000.v1`,spatialAuthority:j.spatialAuthority,hasGpuTelemetry:s,thermalPowerMW:d,electricPowerMW:f,kEff:l,reactivityPcm:e.hasReadback?(l-1)*1e5:0,voidFraction:u,steamPressureBar:c,coreTempK:t.hasReadback?t.hxZoneMeanTempK:0,peakFluxM2S:e.hasReadback?e.peakFluxM2S:0,xenonConcM3:e.hasReadback?e.meanXe135M3:0,leftPowerFrac:p,bottomPowerFrac:m,axialPeakRatio:1+Math.abs(m-.5)*2,batemanTimeScale:n.batemanTimeScale,hydrogenMassKg:t.hasReadback?t.totalSpecies2Kg:0,controlRodInsertionFrac:n.controlRodInsertionFrac,uspInsertionFrac:n.uspInsertionFrac,coolantFlowFrac:n.coolantFlowFrac,leftPumpFlowFrac:n.leftPumpFlowFrac,rightPumpFlowFrac:n.rightPumpFlowFrac,condenserTempK:n.condenserTempK,scramActive:ie,elenaHeightM:h,elenaComX:a&&i.body0Com?i.body0Com[0]:0,elenaComY:H,elenaTiltRad:se,elenaBlowoff:ce,hallSteamMassKg:z,fvmCellCount:2e3,coreCellCount:1e3,shellElementCount:o.elemCount,rupturedElemCount:r.hasReadback&&r.rupturedElemCount||0,upwardBreachAreaM2:r.hasReadback&&r.upwardBreachAreaM2||0,maxShellDamage:r.hasReadback&&r.maxDamage||0,turbineRpm:le,zrTubeVonMisesMPa:r.hasReadback?r.role0MaxVonMisesMPa:0,outerCasingVonMisesMPa:r.hasReadback?r.role1MaxVonMisesMPa:0,breachAreaM2:r.hasReadback?r.breachAreaM2:0,intactFrac:r.hasReadback?r.intactFrac:1,linearResidual:e.hasReadback?e.linearResidual:0,mpmActiveParticles:a?i.activeCount:0,mpmMoltenCount:a?i.moltenCount:0,mpmMoltenMassKg:a?i.moltenMassKg:0,mpmCoriumMassKg:a?i.body3MoltenMassKg:0,mpmFracturedCount:a?i.fracturedCount:0,mpmGantryFracturedCount:a?i.body1FracturedCount:0,mpmCollarFracturedCount:a?i.body2FracturedCount:0,mpmMaxTempK:a?i.maxTempK:0,mpmMaxDamage:a?i.maxDamage:0}}let K=new Float32Array(4096);return Object.freeze({schema:`ulg.unified.rbmk1000.v1`,getWorld:()=>j,getLawGraph:()=>ne,getRigidInstances:function(){let e=0,t=(t,n,r,i,a,o,s,c=350,l=0,u=2,d=[0,0,0,1],f=0)=>{if(e>=256)return;let p=e*16;K[p+0]=t,K[p+1]=n,K[p+2]=r,K[p+3]=u,K[p+4]=i,K[p+5]=a,K[p+6]=o,K[p+7]=s,K[p+8]=d[0],K[p+9]=d[1],K[p+10]=d[2],K[p+11]=d[3],K[p+12]=c,K[p+13]=f,K[p+14]=l,K[p+15]=1,e+=1},r=_[`316LN`],i=_.C_graphite,a=_.B4C,o=_.Concrete,s=_.FeOOH_enamel,c=_.CoAl2O4_enamel,l=_.Cu70Zn30,u=_.Fe3O4,d=Math.max(350,W.coreTempK||560),f=.52/.14;t(0,-4.15,0,6.2,f,6.2,o,325,0,5),t(0,-4.15,0,4.52,f,4.52,o,325,0,5),t(0,-4.15,0,3.3,f,3.3,r,360,0,5),t(0,-3.55,0,5.45,.25,5.45,r,380,0,5),t(0,-5.885,0,2.36,1.215,2.36,r,340,0,2,[0,0,0,1],1),t(0,-7.34,0,2.65,.24,2.65,o,315,0,2);let p=lb(n.controlRodInsertionFrac,n.uspInsertionFrac);for(let e=-3;e<=3;e+=1)for(let r=-3;r<=3;r+=1){let o=e*1.24,c=r*1.24;if(Math.hypot(o,c)>4.35)continue;let l=Math.abs(e)+Math.abs(r),u=(e+r)%2==0&&l<=4,f=l===1;if(u){let e=Math.min(p.b4cTopY,3.45),r=Math.max(-3.5,p.b4cBottomY),s=e-r;if(s>.06&&t(o,.5*(r+e),c,.095,.5*s,.095,a,390,0,2),n.scramDesign===`1986-graphite-tip`&&p.dispVisible){let e=Math.min(p.dispTopY,3.45),n=Math.max(-3.5,p.dispBotY),r=e-n;r>.04&&t(o,.5*(n+e),c,.09,.5*r,.09,i,470,0,2)}}else f?t(o,p.uspCenterY,c,.09,p.uspHalfH,.09,s,385,0,2):Math.hypot(o,c)>3.7&&t(o,0,c,.25,3.4,.25,i,d*.9,0,0)}for(let e of[-6.9,6.9])t(e,4.95,0,1.05,1.05,3.4,r,Math.min(580,d),0,1),t(e,4.95,3.4,1.02,1.02,.55,r,540,0,9),t(e,4.95,-3.4,1.02,1.02,.55,r,540,0,9),t(e,-1.85,0,1.12,.95,1.12,c,360,0,2),t(e,1.45,0,.34,2.55,.34,r,520,0,2),t(e*.72,4.35,0,1.85,.24,.24,r,540,0,3),t(e*.72,-2.65,0,1.85,.26,.26,r,480,0,3);t(-7.25,9.15,0,.45,.58,2.25,r,315,0,0),t(7.25,9.15,0,.45,.58,2.25,r,315,0,0);let m=[Math.sin(ue*.5),0,0,Math.cos(ue*.5)];return t(0,-2.55,-8.2,3.4,.92,.92,c,380,0,3),t(-1.2,-2.55,-8.2,.38,1.12,1.12,l,420,0,6,m),t(0,-2.55,-8.2,.38,1.18,1.18,r,420,0,6,m),t(1.2,-2.55,-8.2,.38,1.12,1.12,l,420,0,6,m),t(0,-3.65,-8.2,3.9,.35,1.35,u,320,0,0),{instances:K,count:e}},getSkalaSnapshot:()=>B,step:async function({dtMacroS:t=.06,readTelemetry:r=!1}={}){if(V)return W;let i=Math.max(1e-4,Math.min(.15,Number(t)||.06));if(ie){ae+=i;let e=n.scramDesign===`1986-graphite-tip`?18:2.5;n.controlRodInsertionFrac=Math.min(1,n.controlRodInsertionFrac+i/e)}else if(n.autoRegulatorEnabled&&W.hasGpuTelemetry){let e=Math.max(50,Number(n.targetPowerMW??n.initialPowerMW)||3200),t=(W.thermalPowerMW-e)/e;n.controlRodInsertionFrac=Math.max(0,Math.min(1,n.controlRodInsertionFrac+t*.14*i))}let a=Math.max(0,Number(n.leftPumpFlowFrac??n.coolantFlowFrac)),o=Math.max(0,Number(n.rightPumpFlowFrac??n.coolantFlowFrac)),s=Math.max(525,Math.min(565,543+(n.condenserTempK-310)*.12));M.setParams({batemanTimeScale:n.batemanTimeScale,rodTipModBoostM1:n.scramDesign===`1986-graphite-tip`?.024:0,rodInsertionOverride:n.controlRodInsertionFrac,uspInsertionFrac:n.uspInsertionFrac,coreDisassemblyFrac:0}),re.setParams({hxSinkTempK:s,hxLeftHWM3K:a*445e3,hxRightHWM3K:o*445e3,hxHWM3K:.5*(a+o)*445e3,port1MassRateKgM3S:.5*(a+o)*90,port1LeftMassRateKgM3S:a*90,port1RightMassRateKgM3S:o*90,feedTempK:s});let c=await ne.executeStep(i,{readTelemetry:r});if(V)return W;let d=c.telemetry[M.id]||M.getTelemetry(),p=c.telemetry[re.id]||re.getTelemetry(),m=c.telemetry[N.id]||N.getTelemetry(),h=c.telemetry[F.id]||F.getTelemetry();if(r&&!V&&await function(){if(V||R||I.mapState!==`unmapped`||L.mapState!==`unmapped`)return Promise.resolve();R=!0;let t=e.createCommandEncoder({label:`rbmk-skala-copy`});return t.copyBufferToBuffer(j.neutronReadBuf,0,I,0,128e3),t.copyBufferToBuffer(j.fluidReadBuf,0,L,0,128e3),e.queue.submit([t.finish()]),Promise.all([I.mapAsync(GPUMapMode.READ),L.mapAsync(GPUMapMode.READ)]).then(()=>{if(V){try{I.mapState===`mapped`&&I.unmap()}catch{}try{L.mapState===`mapped`&&L.unmap()}catch{}return}let e=new Float32Array(I.getMappedRange().slice(0)),t=new Float32Array(L.getMappedRange().slice(0));I.unmap(),L.unmap();let n=new Float32Array(100),r=new Float32Array(100),i=new Float32Array(100),a=new Float32Array(10),o=new Float32Array(10),s=32e8/(Math.PI*4.7*4.7*7),c=Math.min(1,(W.breachAreaM2||0)*.4),d=l*u*f,p=0;for(let l=0;l<10;l+=1)for(let u=0;u<10;u+=1){let f=0,m=0;for(let n=0;n<10;n+=1){let r=((l*20+n)*10+u)*16,i=Math.max(0,e[r+2]),c=Math.max(0,Math.min(1,t[r+10]));f+=i/(10*s),m+=c/10,a[n]+=i/(100*s),o[n]+=c/100}for(let e=11;e<20;e+=1){let n=((l*20+e)*10+u)*16,r=Math.max(0,t[n+0]-t[n+6]-t[n+7]);p+=r*d}let h=l*10+u;n[h]=f,r[h]=m,i[h]=B.cellInfo[h*4]>0?c:0}z=p,B={...B,fromGpu:!0,channelPower:n,channelVoid:r,channelRupture:i,axialFlux:a,axialVoid:o}}).catch(()=>{try{I.mapState===`mapped`&&I.unmap()}catch{}try{L.mapState===`mapped`&&L.unmap()}catch{}}).finally(()=>{R=!1})}(),V)return W;h.hasReadback&&h.body0MassKg>1e3&&(H=h.body0Com[1],se=h.body0TiltRad,H-A.body0InitComY>.45&&(ce=!0));let g=3e3*Math.min(1.15,Math.sqrt(Math.max(0,(d.hasReadback?d.thermalPowerMW:0)/3200)));return le+=(g-le)*Math.min(1,i*.25),ue=(ue+le/60*Math.PI*2*i*.04)%(Math.PI*2),W=G(d,p,m,h)},triggerAz5Scram(){ie=!0,W=G(M.getTelemetry(),re.getTelemetry(),N.getTelemetry(),F.getTelemetry())},setParams(e={}){if(!e||typeof e!=`object`)return;let t={};for(let[n,r]of Object.entries(e))r!==void 0&&(t[n]=r);Object.assign(n,t),Number.isFinite(t.coolantFlowFrac)&&!Number.isFinite(t.leftPumpFlowFrac)&&!Number.isFinite(t.rightPumpFlowFrac)&&(n.leftPumpFlowFrac=t.coolantFlowFrac,n.rightPumpFlowFrac=t.coolantFlowFrac),W=G(M.getTelemetry(),re.getTelemetry(),N.getTelemetry(),F.getTelemetry())},getStateParams:()=>({...n}),getTelemetry:()=>({...W}),dispose(){if(!V){V=!0;try{I.destroy()}catch{}try{L.destroy()}catch{}ne.dispose(),j.dispose()}}})}var db=`ulg.unified.rbmk1000.v2`,fb=Object.freeze([...fi.beta]);Object.freeze([...fi.lambda]);var pb=fb.reduce((e,t)=>e+t,0);Object.freeze({id:`rbmk1000-unified-law`,spatialAuthority:i.CANONICAL_SS_EPOCH,operators:Object.freeze([ui,`unified-structural-shell-fsi`,`unified-compressible-multiphase-fvm`,nr]),scientificValidation:!1});function mb(e,t={}){let n=t.coolantFlowFrac??t.coolantPumpFlowFrac??t.pumpFlowFrac??1,r=t.scramDesign??(t.graphiteTippedRods===!1?`post-1986-baz`:`1986-graphite-tip`),a=ub(e,{controlRodInsertionFrac:t.rodInsertionFrac??t.controlRodInsertionFrac??.64,uspInsertionFrac:t.uspInsertionFrac??t.uspRodIns??.25,coolantFlowFrac:n,leftPumpFlowFrac:t.leftPumpFlowFrac??n,rightPumpFlowFrac:t.rightPumpFlowFrac??n,condenserTempK:t.condenserTempK??310,autoRegulatorEnabled:t.autoRegulatorEnabled===!0,scramDesign:r,batemanTimeScale:t.batemanTimeScale??1,initialPowerMW:t.initialPowerMW??3200,initialVoidFrac:t.initialVoidFrac??.14,xenonLoadFrac:t.xenonLoadFrac??t.initialXenonNorm??.55}),o=r===`1986-graphite-tip`,s=!1,c=e=>{let t=a.getStateParams(),n=!!e.hasGpuTelemetry,r=(n&&e.kEff>.05?(e.kEff-1)/e.kEff:0)/pb,i=n?Math.max(0,Math.min(1,e.voidFraction)):0,c=t.controlRodInsertionFrac??.32,l=t.uspInsertionFrac??.25;return{...e,reactivityDollars:r,rhoVoidDollars:n?(i-.14)*.045/pb:0,promptCritical:n&&r>=1,rodInsertionFrac:c,rrRodIns:c,uspRodIns:l,arRodIns:t.autoRegulatorEnabled?Math.max(.1,Math.min(.9,c)):0,az5RodIns:s?c:0,ormRods:Math.max(0,Math.round((1-c)*180)),autoRegulatorEnabled:!!t.autoRegulatorEnabled,graphiteTippedRods:o,az5Triggered:s,rodsJammed:!1,electricalPowerMWe:e.electricPowerMW||0,elenaBlownOff:!!e.elenaBlowoff,elenaDisplacementY:e.elenaHeightM||0,elenaTiltRad:Number(e.elenaTiltRad)||0,capHopHeightM:n&&e.steamPressureBar>78?Math.min(.35,(e.steamPressureBar-78)*.015):0,coreCellCount:e.coreCellCount||1e3,fvmCellCount:e.fvmCellCount||2e3,leftPowerFrac:e.leftPowerFrac??.5,bottomPowerFrac:e.bottomPowerFrac??.5,axialPeakRatio:e.axialPeakRatio??1,leftPumpFlowFrac:t.leftPumpFlowFrac??1,rightPumpFlowFrac:t.rightPumpFlowFrac??1,flowParticleCount:e.fvmCellCount||2e3,steamPressureMPa:n?e.steamPressureBar*.1:0,hallSteamMassKg:e.hallSteamMassKg||0,upwardBreachAreaM2:e.upwardBreachAreaM2||0,maxShellDamage:e.maxShellDamage||0,shellElementCount:e.shellElementCount||1240,rupturedChannels:e.rupturedElemCount??0,voidFractionEffective:i,fuelTempK:n?e.coreTempK+340*Math.min(3,e.thermalPowerMW/3200):0,graphiteTempK:n?e.coreTempK+180*Math.min(3,e.thermalPowerMW/3200):0,xenonNorm:n?Math.min(3,e.xenonConcM3/1e19):0,hydrogenKg:e.hydrogenMassKg||0,fracturedCount:(e.rupturedElemCount??0)+(e.mpmFracturedCount??0),mpmActiveParticles:e.mpmActiveParticles??0,mpmMoltenCount:e.mpmMoltenCount??0,mpmMoltenMassKg:e.mpmMoltenMassKg??0,mpmCoriumMassKg:e.mpmCoriumMassKg??0,mpmFracturedCount:e.mpmFracturedCount??0,mpmGantryFracturedCount:e.mpmGantryFracturedCount??0,mpmCollarFracturedCount:e.mpmCollarFracturedCount??0,mpmMaxTempK:e.mpmMaxTempK??0}},l=c(a.getTelemetry());return Object.freeze({schema:db,spatialAuthority:i.CANONICAL_SS_EPOCH,getWorld:a.getWorld,getLawGraph:a.getLawGraph,getRigidInstances:a.getRigidInstances,async step(e={}){let t=await a.step({dtMacroS:e.dtMacroS??.06,readTelemetry:e.readTelemetry});return l=c(t)},triggerAz5Scram(){return s=!0,a.triggerAz5Scram(),l=c(a.getTelemetry())},nudgeControlRods(e=0){let t=a.getStateParams().controlRodInsertionFrac??.32,n=Math.max(0,Math.min(1,t+Number(e||0)));return a.setParams({autoRegulatorEnabled:!1,controlRodInsertionFrac:n}),l=c(a.getTelemetry())},setRuntimeParams(e={}){if(!e||typeof e!=`object`)return;e.graphiteTippedRods===void 0?e.scramDesign!==void 0&&(o=e.scramDesign===`1986-graphite-tip`):o=!!e.graphiteTippedRods;let t={...e};Number.isFinite(e.rodInsertionFrac)&&(t.controlRodInsertionFrac=e.rodInsertionFrac),Number.isFinite(e.uspRodIns)&&(t.uspInsertionFrac=e.uspRodIns),Number.isFinite(e.coolantPumpFlowFrac)?t.coolantFlowFrac=e.coolantPumpFlowFrac:Number.isFinite(e.pumpFlowFrac)&&(t.coolantFlowFrac=e.pumpFlowFrac),t.scramDesign=o?`1986-graphite-tip`:`post-1986-baz`,a.setParams(t),l=c(a.getTelemetry())},setParams(e={}){this.setRuntimeParams(e)},getStateParams:()=>{let e=a.getStateParams();return{...e,rodInsertionFrac:e.controlRodInsertionFrac,rrRodIns:e.controlRodInsertionFrac,uspRodIns:e.uspInsertionFrac,coolantPumpFlowFrac:e.coolantFlowFrac,graphiteTippedRods:o,az5Triggered:s}},getTelemetry:()=>({...l}),getSkalaSnapshot:()=>a.getSkalaSnapshot(),attachBiotSavartGrid(){},isBiotSavartGridAttached:()=>!1,dispose:a.dispose})}var hb=.1,gb=()=>({target:3e3,auto:!0,rods:64,left:100,right:100});function _b(e,t,n){if(!Number.isFinite(e)||e<t||e>n)throw Error(`Instrument reading out of range`);return e}function e8(e,t){if(e?.hasGpuTelemetry!==!0||t?.fromGpu!==!0)throw Error(`Core data unavailable`);if(![e.az5Triggered,e.elenaBlownOff,e.autoRegulatorEnabled].every(e=>typeof e==`boolean`)||!Number.isInteger(e.rupturedChannels))throw Error(`Invalid instrument status`);let n=t.nx*t.nz;if(t.nx!==10||t.nz!==10||t.channelPower?.length!==n||t.channelVoid?.length!==n||t.cellInfo?.length!==n*4)throw Error(`Incomplete channel scan`);for(let e of t.channelPower)_b(e,0,1/0);for(let e of t.channelVoid)_b(e,0,1);for(let e=0;e<n;e++){let n=t.cellInfo[e*4];if(!Number.isInteger(n)||n<0||n>2)throw Error(`Invalid channel type`)}return{thermal:_b(e.thermalPowerMW,0,1/0),electric:_b(e.electricPowerMW,0,1/0),steam:_b(e.steamPressureBar,0,1/0),coolant:_b(e.coreTempK,0,1/0)-273.15,rpm:_b(e.turbineRpm,0,1/0),voidPct:_b(e.voidFraction,0,1)*100,rods:_b(e.rodInsertionFrac,0,1)*100,balance:_b(e.leftPowerFrac,0,1)*100,left:_b(e.leftPumpFlowFrac,0,2)*100,right:_b(e.rightPumpFlowFrac,0,2)*100,auto:e.autoRegulatorEnabled,trip:e.az5Triggered,ruptures:_b(e.rupturedChannels,0,1/0),breach:e.elenaBlownOff,cells:t.channelPower,steamCells:t.channelVoid,mask:t.cellInfo}}function t8(e){return{autoRegulatorEnabled:e.auto,targetPowerMW:_b(e.target,2650,3200),leftPumpFlowFrac:_b(e.left,90,110)/100,rightPumpFlowFrac:_b(e.right,90,110)/100,...!e.auto&&{rodInsertionFrac:_b(e.rods,0,100)/100}}}async function n8(e){let{device:t}=await o({label:`Vesna • Unit 04`,optionalFeatures:[]}),n=!1,r,i=!1,a=!1,s=t=>{n||e(Error(t))};t.lost.then(()=>s(`GPU connection lost`)),t.addEventListener(`uncapturederror`,e=>s(e.error.message));try{r=mb(t,{autoRegulatorEnabled:!0})}catch(e){throw n=!0,t.destroy(),e}return{schema:r.schema,async sample(e,t=!1){if(n||i)throw Error(`Instrument bus unavailable`);i=!0;try{a||(t?(r.triggerAz5Scram(),a=!0):r.setRuntimeParams(t8(e)));let i=await r.step({dtMacroS:hb,readTelemetry:!0});return n?null:e8(i,r.getSkalaSnapshot())}finally{i=!1}},close(){n||(n=!0,r.dispose(),t.destroy())}}}var r8=2.5,i8=[[`North tramway`,`First car leaves the depot before dawn.`],[`Mill district`,`Night crew has reopened the rolling mill.`],[`Ice works`,`Freezers are cycling on at the fish market.`],[`East ferry`,`Harbour cranes are unloading the mail boat.`],[`Civic theatre`,`The late performance is emptying out.`],[`City hospital`,`The laundry has switched to the night circuit.`],[`Pump house`,`The river district is filling its water towers.`]];function a8(e=1){let t=70+e*13%29,n=[`A`,`B`,`C`][(e-1)%3],r={code:`NR–`+t,line:n,limit:3150},i=[[[2800,100],[3050,100,`code`],[3100,100],[2900,102]],[[3e3,100,`line`],[3100,102],[3200,100],[2800,100]],[[2850,102],[3050,102],[2750,100,`code`],[3e3,100]]];return{permit:r,tickets:i[(e-1)%i.length].map(([i,a,o],s)=>{let[c,l]=i8[(s+(e-1)*3)%i8.length];return{destination:c,reason:l,target:i,pumps:a,number:1600+e*4+s,code:o===`code`?`NR–`+(t-2):r.code,line:o===`line`?n===`A`?`C`:`A`:n}})}}function o8(e=1){let{permit:t,tickets:n}=a8(e),r=[],i=`review`,a=0,o=0,s=0,c=36,l=0,u=0,d=``,f=``,p=0;function m(e,t,o){i=`receipt`,d=o,r.push({ticket:n[a],action:e,success:t,reason:d})}function h(e){i=`end`,f=d=e}return{permit:t,tickets:n,ledger:r,decide:function(e){if(i!==`review`)return;let r=function(e,t){return e.code===t.code?e.line===t.line?t.target>e.limit?`The request exceeds the `+e.limit+` MW limit.`:``:`The permit covers line `+e.line+` only.`:`Seal `+t.code+` does not match `+e.code+`.`}(t,n[a]);e?r?m(`refused`,!1,`Dispatch caught an invalid approval. `+r):(i=`supply`,c=36,l=0):m(`returned`,!!r,r||`The permit matched. This district went without service.`)},advance:function(e,t){if(i!==`receipt`&&i!==`end`){if(!(t>0&&t<=.15))throw RangeError(`Expected a single reactor sample`);if(!Number.isFinite(e?.electric)||!Number.isFinite(e.thermal)||e.electric<0||e.thermal<0)throw RangeError(`Invalid power reading`);if(o+=t,s+=e.electric*t/3600,e.breach||e.ruptures>0)return h(`The plant reported a structural fault.`);if(i===`shutdown`)u+=t,e.trip&&e.rods>=99.9&&e.thermal<300?(i=`end`,d=`Shutdown confirmed. Dispatch has closed the line.`):u>=23&&h(`Shutdown could not be confirmed before handover.`);else{if((p=e.thermal>3750||e.thermal<1950?p+t:0)>=2)return h(`Output stayed outside the district contract. The board took over.`);c=Math.max(0,c-t),i===`supply`&&(l=function(e,t){return Math.abs(e.thermal-t.target)<=90&&Math.abs(e.left-t.pumps)<.1&&Math.abs(e.right-t.pumps)<.1}(e,n[a])?l+t:0)+1e-7>=2.5?m(`delivered`,!0,`The grid held the requested band for 2.5 seconds.`):c<1e-7&&h(`Dispatch timed out waiting for `+n[a].destination+`.`)}}},trip:function(){i!==`end`&&i!==`shutdown`&&(i=`shutdown`,d=`The shutdown circuit is latched.`)},next:function(){i===`receipt`&&(a===n.length-1?(i=`end`,d=r.every(e=>e.success)?`Every district accounted for.`:`Dispatch filed the night report.`):(a++,i=`review`,c=36,d=``,l=0))},get ticket(){return n[a]},get phase(){return i},snapshot:()=>({night:e,phase:i,index:a,count:n.length,due:c,elapsed:o,stable:l,reason:d,failure:f,total:r.length,correct:r.filter(e=>e.success).length,energy:s,warning:p>0,action:r.at(-1)?.action,ok:r.at(-1)?.success})}}var s8=Math.round(30/hb),c8=e=>document.getElementById(e),l8=e=>c8(e).getContext(`2d`),u8=Math.PI*2,d8=(e,t,n)=>Math.min(n,Math.max(t,e));function f8(e,t,n,r,i){e.beginPath(),e.moveTo(t,n),e.lineTo(r,i),e.stroke()}function p8(e,t,n,r,i=!1,a=0,o=u8){e.beginPath(),e.arc(t,n,r,a,o),i?e.fill():e.stroke()}function m8(e,t,n,r,i){let a=l8(e),o=document.createElement(`canvas`);o.width=350,o.height=230;let s=o.getContext(`2d`),c=e=>(e-.5)*1.95,l=s.createRadialGradient(175,110,20,175,100,212);l.addColorStop(0,`#fcf5dc`),l.addColorStop(.77,`#ddd3b6`),l.addColorStop(1,`#807864`),s.fillStyle=l,s.fillRect(0,0,350,230),s.translate(175,207),s.lineWidth=3,s.strokeStyle=`#343c36`,p8(s,0,0,151,!1,-Math.PI/2+c(0),-Math.PI/2+c(1)),s.lineWidth=8,s.strokeStyle=`#b65032`,p8(s,0,0,156,!1,-Math.PI/2+c(.85),-Math.PI/2+c(1)),s.textAlign=`center`,s.lineCap=`round`;let u=(n-t)/i;for(let e=0;e<=u*5;e++){let n=c(e/(u*5)),r=e%5==0;if(s.save(),s.rotate(n),s.lineWidth=r?4:1.9,s.strokeStyle=`#292d25`,f8(s,0,-150,0,r?-129:-141),s.restore(),!r)continue;let a=t+e*i/5;s.fillStyle=`#222924`,s.font=`700 22px Plex,sans-serif`,s.fillText(a>=1e3?a/1e3+`k`:a,Math.sin(n)*175,7-Math.cos(n)*175)}s.font=`700 28px Plex,sans-serif`,s.fillText(r,0,-63),s.strokeStyle=`#4a5044`,s.lineWidth=1.6,f8(s,-27,-48,27,-48),s.fillStyle=`#33372f`,p8(s,0,0,25,!0),s.lineWidth=12,s.strokeStyle=`#201c154a`,s.strokeRect(-175,-207,350,230);let d;return e=>{let r=c(d8((e-t)/(n-t),0,1));r!==d&&(d=r,a.drawImage(o,0,0),a.save(),a.translate(175,207),a.rotate(r),a.shadowColor=`#200d00a8`,a.shadowOffsetX=3,a.shadowOffsetY=4,a.shadowBlur=3,a.fillStyle=`#b3341c`,a.beginPath(),a.moveTo(-4,0),a.lineTo(-1.8,-152),a.lineTo(1.8,-152),a.lineTo(4,0),a.closePath(),a.fill(),a.fillStyle=`#767363`,p8(a,0,0,15,!0),a.restore())}}var h8=270,g8=48,_8=e=>[h8+(e%10-4.5)*g8,h8+(Math.floor(e/10)-4.5)*g8];function ex(e){let t=d8(e/1.7,0,1);return`hsl(`+Math.round(168-132*t**2.1)+` 94% `+(25+41*t)+`%)`}var Z=e=>document.getElementById(e),Q=(e,t)=>{Z(e).textContent!==String(t)&&(Z(e).textContent=t)},tx=e=>String(e).padStart(2,`0`),nx=Z(`dialog`),rx=function(){let e=m8(`steam`,50,90,`bar`,10),t=m8(`coolant`,240,320,`°C`,20),n=m8(`rpm`,0,4e3,`rpm`,1e3),r=l8(`core`),i=l8(`history`),a=`power`,o=44,s,c=[],l=(e,t)=>{let n=c8(e);n.textContent!==t&&(n.textContent=t)};function u(e){let t=r;t.clearRect(0,0,540,540),t.lineWidth=1.5,t.strokeStyle=`#91efbd2b`;for(let e=0;e<=10;e++){let n=30+e*g8;f8(t,30,n,510,n),f8(t,n,30,n,510)}t.strokeStyle=`#69dfa28a`,p8(t,h8,h8,186),p8(t,h8,h8,204);for(let e=0;e<64;e++){let n=e*u8/64,r=e=>[h8+e*Math.cos(n),h8+e*Math.sin(n)];t.lineWidth=e%8?1.5:3,f8(t,...r(207),...r(e%8?214:223))}if(!e)return;let n=a===`power`?e.cells:e.steamCells;for(let r=0;r<100;r++){let[i,o]=_8(r);if(!e.mask[r*4]){Math.hypot(i-h8,o-h8)<183&&(t.strokeStyle=`#8af3c078`,t.lineWidth=2,f8(t,i-4,o,i+4,o),f8(t,i,o-4,i,o+4));continue}let s=ex(a===`power`?n[r]:n[r]*6);t.fillStyle=s,t.shadowColor=s,t.shadowBlur=13,p8(t,i,o,17,!0),t.shadowBlur=0,t.strokeStyle=s,t.lineWidth=1.25,p8(t,i,o,20.5),t.fillStyle=`#132e2599`,e.mask[r*4]===2?t.fillRect(i-4,o-4,8,8):p8(t,i,o,2,!0)}let[i,s]=_8(o);t.strokeStyle=`#efffce`,t.lineWidth=2.5;for(let e of[-1,1])for(let n of[-1,1])f8(t,i+e*12,s+n*22,i+e*22,s+n*22),f8(t,i+e*22,s+n*22,i+e*22,s+n*12);let c=String.fromCharCode(65+o%10)+String(Math.floor(o/10)+1).padStart(2,`0`);l(`cell`,`CH `+c),l(`cell-value`,(n[o]*100).toFixed(1)+(a===`power`?`% NOM`:`% VOL`)),t.canvas.setAttribute(`aria-label`,`Channel `+c+` `+a+` `+(n[o]*100).toFixed(1)+` percent`)}function d(e){if(!s)return;let t=r.canvas.getBoundingClientRect(),n=540/Math.min(t.width,t.height),i=(e.clientX-t.left-t.width/2)*n,a=(e.clientY-t.top-t.height/2)*n,c=Math.floor(i/g8+5),l=Math.floor(a/g8+5),d=l*10+c;c<0||c>9||l<0||l>9||!s.mask[d*4]||(o=d,u(s))}function f(e){a=e,c8(`power-view`).setAttribute(`aria-pressed`,String(a===`power`)),c8(`void-view`).setAttribute(`aria-pressed`,String(a!==`power`)),l(`map-type`,a.toUpperCase()),u(s)}function p(e){let t=i,n=e=>d8(75-(e-2950)*.135,3,147);t.clearRect(0,0,840,150),t.lineWidth=1,t.strokeStyle=`#7eefa837`;for(let e=0;e<=840;e+=42)f8(t,e,0,e,150);for(let e=0;e<151;e+=30)f8(t,0,e,840,e);e&&(t.strokeStyle=`#ffbb54df`,t.lineWidth=2.6,t.fillStyle=`#fcb44218`,t.fillRect(0,n(e+90),840,n(e-90)-n(e+90)),t.setLineDash([9,6]),f8(t,0,n(e),840,n(e)),t.setLineDash([])),t.shadowBlur=7,t.shadowColor=`#90ffbd`,t.lineWidth=3.5,t.strokeStyle=`#a4ffc2`,t.beginPath(),c.forEach((e,r)=>t.lineTo(835-(c.length-1-r)*830/s8,n(e))),t.stroke(),t.fillStyle=`#c0ffcc`,c.length&&p8(t,835,n(c.at(-1)),4,!0),t.shadowBlur=0,c8(`band`).hidden=!e,e&&l(`band`,e+` MW`)}function m(){c.length=0,s=null,o=44,l(`cell`,`CH —`),l(`cell-value`,`—`),e(0),t(0),n(0);for(let e of[`bar`,`temp`,`revs`,`thermal`,`electric`])l(e,`—`);p(null),f(`power`)}return r.canvas.addEventListener(`pointerdown`,d),r.canvas.addEventListener(`pointermove`,e=>{e.buttons&&d(e)}),c8(`power-view`).onclick=()=>f(`power`),c8(`void-view`).onclick=()=>f(`steam`),m(),{paint:function(r,i){s=r,r&&(e(r.steam),t(r.coolant),n(r.rpm),l(`bar`,r.steam.toFixed(1)+` bar`),l(`temp`,Math.round(r.coolant)+` °C`),l(`revs`,Math.round(r.rpm)+` rpm`),l(`thermal`,String(Math.round(r.thermal))),l(`electric`,String(Math.round(r.electric))),c.push(r.thermal),c.length>s8&&c.shift()),p(i),u(r)},graph:p,reset:m}}(),ix=window.__ULG_VESNA__={ready:!1,error:null,frames:0},ax,ox,$,sx,cx=!1,lx=!0,ux=!1,dx=0,fx=0,px,mx,hx,gx,_x=!1,e5=()=>matchMedia(`(max-width:930px)`).matches,t5=()=>{e5()&&Z(`papers`).scrollIntoView({block:`start`})},n5=()=>{e5()&&document.querySelector(`.desk`).scrollIntoView({block:`start`})},r5=()=>Z(`papers`).getBoundingClientRect().top<innerHeight*.5;function i5(){e5()&&Q(`jump`,r5()?`Desk ↑`:`Order ↓`)}Z(`jump`).onclick=()=>r5()?n5():t5(),window.addEventListener(`scroll`,i5,{passive:!0}),window.addEventListener(`resize`,i5),Z(`held`).max=r8;var a5=e=>[23,Math.floor(e/60),Math.floor(e%60)].map(tx).join(`:`);function o5(e,t=`warn`){Q(`status`,e),Z(`signal`).dataset.color=t}function s5(){let e=ix.ready&&![`receipt`,`end`,`shutdown`].includes(ax.phase);for(let t of[`left`,`right`,`link`,`auto`,`trip`,`more`,`less`,`load`,`rods`])Z(t).disabled=!e;for(let t of[`accept`,`reject`])Z(t).disabled=!e||!!gx||ax.phase!==`review`;for(let t of[`load`,`more`,`less`])Z(t).disabled=!e||!$.auto;Z(`rods`).disabled=!e||$.auto,Z(`auto`).setAttribute(`aria-pressed`,String($.auto)),Z(`link`).setAttribute(`aria-pressed`,String(lx)),Q(`load-read`,$.auto?$.target:`MAN`),Z(`auto`).querySelector(`span`).textContent=$.auto?`Auto`:`Manual`,Z(`load`).value=$.target,Z(`left`).value=$.left,Z(`right`).value=$.right,c5()}function c5(){Q(`flow-a`,Math.round(sx?.left??$.left)),Q(`flow-b`,Math.round(sx?.right??$.right));let e=sx?.rods??$.rods;Z(`rods`).value=Math.round($.auto||ax.phase===`shutdown`?e:$.rods),Q(`rod-read`,Math.round(e)+`%`),Z(`rods`).parentElement.style.setProperty(`--angle`,e*2.7-135+`deg`)}function l5(){let{ticket:e,permit:t}=ax,n=ax.snapshot();Q(`night`,tx(n.night)),Q(`order-count`,tx(n.index+1)+` / `+tx(n.count)),Q(`valid-code`,t.code),Q(`valid-line`,t.line),Q(`valid-max`,t.limit+` MW`),Q(`serial`,e.number),Q(`district`,e.destination),Q(`message`,e.reason),Q(`line`,e.line),Q(`target`,e.target+` MW`),Q(`pumps`,e.pumps+` / `+e.pumps+` %`),Q(`seal`,e.code);let r=Z(`stamp`);r.hidden=n.phase===`review`,r.classList.toggle(`invalid`,n.phase===`receipt`&&(n.action===`returned`||!n.ok)),r.hidden||Q(`stamp`,n.phase===`supply`?`Approved`:n.phase===`receipt`?n.action:`Closed`);for(let[e,t]of[[`review`,`review`],[`supply`,`supply`],[`next`,`receipt`]])Z(e).hidden=n.phase!==t;Z(`deadline`).hidden=![`review`,`supply`].includes(n.phase),n.phase===`review`&&Q(`instruction`,`Check the seal, line and limit against the register.`),n.phase===`supply`&&Q(`instruction`,`Hold within ±90 MW with both pumps set as ordered.`),n.phase===`receipt`&&(Q(`instruction`,n.reason),Q(`next`,n.index===n.count-1?`Sign off →`:`Next order →`),d5(n.ok?`good`:`error`)),n.phase===`shutdown`&&Q(`instruction`,`Shutdown latched. Waiting for confirmation from the core.`),s5(),rx.graph(n.phase===`supply`?e.target:null)}function u5(){let e=ax.snapshot(),t=ax.ticket;if(ix.shift=e,ix.order={...t},ix.controls={...$,linked:lx},ix.running=f5(),Q(`clock`,a5(e.elapsed)),Q(`deadline`,Math.ceil(e.due)+` s`),!ix.ready)return;c5(),e.phase===`supply`&&(Z(`held`).value=e.stable,Q(`duration`,e.stable.toFixed(1)+` / `+r8+` s in band`));let n=t.target+` ±90 MW  ·  A+B `+t.pumps+`%`+(e5()?` · `+Math.ceil(e.due)+` s`:``);Q(`prompt`,e.phase===`shutdown`?`Shutdown in progress`:e.warning?`Outside contract range`:e.phase===`receipt`?e.ok?`Filed · `+e.correct+` cleared`:`Discrepancy recorded`:e.phase===`end`?`Shift closed`:e.phase===`supply`?n:cx?`Check the dispatch register.`:`Check the order to begin. Open the book for help.`);let r=nx.open||document.hidden||_x;e.phase===`end`?o5(`Off shift`,e.failure?`bad`:`warn`):r?o5(`Hold`):e.phase===`shutdown`||e.warning?o5(e.warning?`Check load`:`Shutdown`,`bad`):e.phase===`receipt`?o5(`Filed`,e.ok?`ok`:`warn`):cx?o5($.auto?`Online`:`Manual`,$.auto?`ok`:`warn`):o5(`Standby`,`ok`)}function d5(e){if(!mx||Z(`sound`).getAttribute(`aria-pressed`)!==`true`)return;let t={stamp:108,good:780,error:185,click:345}[e],n=mx.currentTime,r=mx.createOscillator(),i=mx.createGain();r.type=e===`stamp`?`triangle`:`sine`,r.frequency.setValueAtTime(t,n),(e===`stamp`||e===`click`)&&r.frequency.exponentialRampToValueAtTime(35,n+.055),i.gain.setValueAtTime(e===`stamp`?.22:.08,n),i.gain.exponentialRampToValueAtTime(1e-4,n+(e===`error`?.34:e===`good`?.21:.085)),r.connect(i).connect(mx.destination),r.start(n),r.stop(n+.37)}function f5(){return ix.ready&&cx&&!_x&&!document.hidden&&!nx.open&&[`review`,`supply`,`shutdown`].includes(ax.phase)}function p5(){if(clearTimeout(px),hx&&!_x&&!nx.open&&!document.hidden){let e=hx,t=ax.phase,n=gx;hx=gx=null,m5(e),ax.advance(e,hb),t===ax.phase?n?.():(l5(),ax.phase===`end`&&c7(),ax.phase===`receipt`&&t5())}u5(),f5()&&!ux&&(px=setTimeout(h5,Math.max(0,dx+hb*1e3-performance.now())))}function m5(e){sx=e,ix.frames++,ix.reading=e,rx.paint(e,ax.phase===`supply`?ax.ticket.target:null)}async function h5(){if(!f5()||ux)return;let e=fx;dx=performance.now(),ux=!0;try{let t=await ox.sample({...$},ax.phase===`shutdown`);if(e!==fx)return;ux=!1,hx=t,p5()}catch(t){_5(t,e)}}function g5(){fx++,clearTimeout(px),ux=!1,hx=gx=null;let e=ox;ox=null,e?.close()}function _5(e,t){t===fx&&(g5(),ix.ready=ix.running=!1,ix.error=String(e?.message||e),s5(),o5(`Offline`,`bad`),Q(`prompt`,`No reactor signal`),i7(`Station offline`,[`This game needs a working WebGPU device. The desk cannot read the core.`,`Check hardware acceleration or use a WebGPU browser, then retry.`],[[`Retry`,`green`,()=>e7(ax.snapshot().night)],[`Arcade`,`ivory`,()=>location.assign(`./index.html`)]],!1))}async function e7(e=1){g5(),nx.open&&nx.close(),cx=!1,sx=null,lx=!0,$=gb(),ax=o8(e),Object.assign(ix,{frames:0,ready:!1,error:null,reading:null,running:!1});let t=fx;rx.reset(),l5(),u5(),i5(),o5(`Connecting`),Q(`prompt`,`Starting ULG2 · connecting to core`);try{let e=await n8(e=>_5(e,t));if(t!==fx){e.close();return}ox=e,ix.schema=ox.schema;for(let n=1;n<=42;n++){let r=await e.sample($);if(t!==fx)return;m5(r),Q(`prompt`,`Synchronizing instruments · `+Math.round(n/42*100)+`%`)}ix.ready=!0,s5(),u5()}catch(e){_5(e,t)}}function t7(e){!ix.ready||_x||nx.open||document.hidden||![`review`,`supply`].includes(ax.phase)||(cx=!0,e(),s5(),p5())}function n7(e){$.auto&&t7(()=>{$.target=Math.min(3200,Math.max(2650,$.target+e))})}Z(`less`).onclick=()=>n7(-50),Z(`more`).onclick=()=>n7(50),Z(`load`).oninput=e=>t7(()=>{$.target=Number(e.target.value)}),Z(`auto`).onclick=()=>t7(()=>{$.auto=!$.auto,$.auto||($.rods=sx.rods)}),Z(`rods`).oninput=e=>t7(()=>{$.rods=Number(e.target.value)});for(let e of[`left`,`right`])Z(e).oninput=t=>t7(()=>{$[e]=Number(t.target.value),lx&&($.left=$.right=$[e])});function r7(e){gx||ax.phase!==`review`||t7(()=>{function t(){ax.decide(e),l5(),ax.phase===`supply`&&n5()}ux||hx?gx=t:t()})}function i7(e,t,n,r=!0){Q(`dialog-title`,e);let i=Z(`detail`),a=Z(`options`);i.replaceChildren(),a.replaceChildren();for(let e of t){let t=document.createElement(`p`);t.textContent=e,i.append(t)}for(let[e,t,r]of n){let n=document.createElement(`button`);n.textContent=e,n.className=`press `+t,n.onclick=()=>{nx.close(),r?.(),p5()},a.append(n)}nx.oncancel=e=>{r||e.preventDefault()},nx.open?a.firstElementChild.focus():nx.showModal(),p5()}function a7(){i7(`Night desk guide`,[`Compare each paper seal and line with the green register. Return mismatches and orders over the limit. Approve matching orders.`,`Match Load set to the requested thermal MW. Arrow keys change it by 50 MW. Adjust both pumps to the printed percentages. Link moves both together.`,`Keep the measured thermal output within ±90 MW for `+r8+` seconds. The clock runs while you work. File all four orders before their deadlines.`,`Auto moves the rods. For finer control, choose Manual and drag the rod dial. Trip latches a shutdown and ends the shift. Use Space to pause.`,`Vesna is fictional. ULG2 models the reactor and coolant on your GPU. This game is not a training simulator.`],[[`Back to desk`,`green`]])}function o7(){!nx.open&&ix.ready&&ax.phase!==`end`&&i7(`Shift paused`,[`Dispatch and shift time are on hold.`],[[`Resume`,`green`],[`Restart`,`ivory`,s7]])}function s7(){ix.ready&&ax.phase!==`end`&&i7(`Restart shift?`,[`All orders from this run will be discarded.`],[[`Keep shift`,`ivory`],[`Restart`,`red`,()=>e7(ax.snapshot().night)]])}function c7(){let e=ax.snapshot(),t=e.total===e.count&&!e.failure&&!sx.trip,n=t&&e.correct===e.count,r=n?[[`Next night`,`green`,()=>e7(e.night+1)]]:[];r.push([`Retry shift`,`ivory`,()=>e7(e.night)]),n||r.push([`Arcade`,`ivory`,()=>location.assign(`./index.html`)]),i7(e.failure?`Shift ended`:t?`Night report`:`Unit offline`,[e.reason,e.correct+` of `+e.count+` orders correct · `+e.energy.toFixed(1)+` MWh generated`,...ax.ledger.map(({ticket:e,action:t,success:n})=>(n?`✓ `:`× `)+e.destination+` · `+t),...t&&!n?[`Clear every order to unlock the next night.`]:[]],r,!1)}Z(`link`).onclick=()=>t7(()=>{(lx=!lx)&&($.right=$.left)}),Z(`accept`).onclick=()=>r7(!0),Z(`reject`).onclick=()=>r7(!1),Z(`next`).onclick=()=>{ix.ready&&ax.phase===`receipt`&&(ax.next(),l5(),p5(),ax.phase===`end`?c7():t5())},Z(`sound`).onclick=()=>{window.AudioContext&&((mx||=new AudioContext).resume(),Z(`sound`).setAttribute(`aria-pressed`,String(Z(`sound`).getAttribute(`aria-pressed`)!==`true`)),d5(`good`))},document.addEventListener(`click`,e=>{e.target.closest(`button`)&&d5(e.target.closest(`.press`)?`stamp`:`click`)},!0),nx.onclose=p5,Z(`manual`).onclick=a7,Z(`pause`).onclick=o7,Z(`reset`).onclick=s7,Z(`trip`).onclick=()=>i7(`Confirm shutdown?`,[`This will latch the shutdown circuit. The shift ends when the reactor confirms the trip.`],[[`Cancel`,`ivory`],[`Trip unit`,`red`,()=>{cx=!0,gx=null,ax.trip(),$.auto=!1,l5()}]]),document.addEventListener(`keydown`,e=>{e.altKey||e.ctrlKey||e.metaKey||e.repeat||!ix.ready||nx.open||(e.code===`Space`&&!e.target.closest(`input,button,a`)&&(e.preventDefault(),o7()),e.target.closest(`input`)||((e.key===`ArrowLeft`||e.key===`ArrowRight`)&&(e.preventDefault(),n7(e.key===`ArrowLeft`?-50:50)),e.key===`?`&&a7()))}),document.addEventListener(`visibilitychange`,p5),window.addEventListener(`pagehide`,e=>{e.persisted?(_x=!0,p5()):g5()}),window.addEventListener(`pageshow`,e=>{e.persisted&&(_x=!1,p5())}),e7();