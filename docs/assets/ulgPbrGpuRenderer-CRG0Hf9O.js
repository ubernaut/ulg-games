import{n as u}from"./ulgGpuContext-BgGZhRtH.js";import{$ as e,A as f,B as _,E as i,Ln as a,M as o,Pn as s,Q as c,R as l,V as t,X as d,Z as n,_ as p,_t as m,c as h,ct as g,et as r,gt as v,i as y,j as b,lt as x,n as S,rt as C,st as w,t as T}from"./compressibleMultiphaseFvmGpu-DJRIO-Yf.js";var E=Object.freeze([`KAlSi3O8`,`FeMgSiO4`,`Al2FeSi4O13`,`Ca3SiO5`,`CaCO3`,`C10H14O5`,`Fe`,`Cu`,`Au`,`SiO2`,`H2O`,`Na`,`C`,`W`,`Pb`,`Al`,`Ti`,`Ag`,`C8H18`]),D=Object.freeze(`KAlSi3O8.FeMgSiO4.Al2FeSi4O13.CaCO3.Ca3SiO5.SiO2.C10H14O5.C.H2O.Fe2O3.Fe.Cu.Au.Sn.Pb.Al.W.Na.NaCl.Al2O3.Ti.Ag.Zn.SiC.MgO.C8H18`.split(`.`)),O=Object.freeze([`KAlSi3O8`,`FeMgSiO4`,`Al2FeSi4O13`,`CaCO3`,`Fe2O3`,`Cu`,`Sn`,`Au`,`C`,`C10H14O5`,`H2O`,`Fe`,`SiO2`,`Al2O3`,`W`,`Na`,`Ti`,`Ag`,`Zn`,`SiC`]),k=Object.freeze([`FeMgSiO4`,`Ca3SiO5`,`C`,`Fe`,`Al`,`Ti`,`C8H18`,`SiO2`,`C10H14O5`,`Cu`,`H2O`,`Au`]);function A(e,t,n){return Math.max(t,Math.min(n,e))}function j(e){let t=A(e,0,1),n=t<=.0031308?t*12.92:1.055*t**(1/2.4)-.055;return Math.round(A(n,0,1)*255).toString(16).padStart(2,`0`)}function ee(e){return!Array.isArray(e)||e.length<3?`#888888`:`#${j(e[0])}${j(e[1])}${j(e[2])}`}function M(e,t){if(String(t||``).toLowerCase()===`h2o`)return m(`H2O`);let n=v(t);if(n&&Number.isFinite(n.refractiveIndex550Nm)&&n.refractiveIndex550Nm>=1.05)return n.refractiveIndex550Nm;let r=A(((Number(e?.[0])||.04)+(Number(e?.[1])||.04)+(Number(e?.[2])||.04))/3,.005,.35),i=Math.sqrt(r);return A((1+i)/Math.max(.05,1-i),1.05,2.8)}function te(e,t=null){if(!Array.isArray(e)||e.length===0)throw TypeError(`[ulgMaterialLibrary] Non-empty materialKeys array required`);let n=o(e),r=l(t?{materials:n.materials.map((e,r)=>({...e,...t.get(n.keys[r])}))}:n),i=Object.create(null),a=[];for(let e=0;e<n.keys.length;e+=1){let o=n.keys[e];i[o]=e;let s=_(o),c=e*32,l=r[c+0],u=r[c+1],d=r[c+2],f=r[c+3],p=r[c+4],m=r[c+5],h=r[c+6],g=r[c+7],v=r[c+8],y=r[c+9],x=r[c+10],S=r[c+11],C=r[c+12],w=[r[c+24],r[c+25],r[c+26]],T=r[c+27],E=[r[c+28],r[c+29],r[c+30]],D=r[c+31],O=u>0?d/u:.5,k=M(E,o),A=b.find(e=>e.key===o);a.push(Object.freeze({index:e,key:o,closureHash:t?.get(o)?.closureHash,mdEnergyEv:t?.get(o)?.mdEnergyEv,label:A?.label||s?.label||o,formula:s?.formula||o,category:A?.category||`structural`,rho0:l,kVol:u,gShear:d,yieldSigma:f,pughRatio:O,tMelt:p,tBoil:m,cp:h,kTh:g,dhFus:v,dhVap:y,alphaTh:x,molarMass:S,sigmaE:C,albedoLinear:Object.freeze(w),albedoHex:ee(w),f0Rgb:Object.freeze(E),metallic:T,roughness:D,ior:k,transmission:o===`H2O`?.82:0}))}return Object.freeze({keys:Object.freeze([...n.keys]),ids:Object.freeze(i),count:a.length,rows:Object.freeze(a),workshopBank:n,unifiedPacked:r,packed:r,getMaterialInfo(e){if(typeof e==`number`){let t=Math.trunc(e);return a[t>=0&&t<a.length?t:0]}let t=i[e];return Number.isInteger(t)?a[t]:a[0]}})}function ne(e,{gravityMs2:t=9.81,voxelSizeM:n=1}={}){let r=Math.max(100,Number(e?.rho0)||2500),i=Math.max(1e4,Number(e?.yieldSigma)||1e6),a=A(Number(e?.pughRatio)||.5,.05,1.5),o=Math.max(.1,Number(t)||9.81),s=Math.max(.1,Number(n)||1),c=A(.65/a**.9,.12,1.35),l=i*((e?.metallic||0)>.5?.35:.008)*c;return A(Math.sqrt(Math.max(0,l*s/(3*r*o))),.5,24)}function N(e){let t=Math.max(1e4,Number(e?.yieldSigma)||1e6),n=Math.max(1e6,Number(e?.kVol)||1e10),r=A(Number(e?.pughRatio)||.5,.05,1.5),i=Math.max(1e6,Number(e?.gShear)||5e9),a=9*n*i/Math.max(1,3*n+i),o=t*t/Math.max(1e5,2*a),s=(e?.metallic||0)>.5?A(4.5/Math.max(.2,r),4,18):A(.22/Math.max(.2,r),.15,.75);return Math.max(100,o*s)}function P(e,t,n={}){if(!e||!t||e===t)return[];try{let r=_(e)?.formula||String(e),i=_(t)?.formula||String(t),a=x(r,i,n);return(Array.isArray(a?.candidates)?a.candidates:[]).map(e=>{let t=Number(e?.energetics?.reactionEnthalpyJPerBalancedEquation),n=Number(e?.energetics?.specificEnthalpyJPerKgProduct),a=(Array.isArray(e?.products)?e.products:[]).filter(e=>[`H2`,`CO2`,`CO`,`H2O`,`SO2`,`NH3`,`O2`].includes(e.formula)).map(e=>e.formula),o=(Array.isArray(e?.products)?e.products:[]).filter(e=>!a.includes(e.formula)).map(e=>e.formula);return{equation:e.equation||`${r} + ${i}`,familyId:e.familyId||`unknown`,enthalpyJKg:Number.isFinite(n)?Math.abs(n):0,isExothermic:Number.isFinite(t)?t<0:Number.isFinite(n)?n<0:!1,productFormula:e.productFormula||o[0]||a[0]||null,gasProducts:a,solidProducts:o,activationK:e.familyId===`active-metal-water-hydroxide`?280:e.familyId===`metal-oxide-redox-displacement`?1150:620}})}catch{return[]}}function F(e,t){let n=Math.max(1e5,Number(e?.yieldSigma)||1e7),r=Math.max(1e5,Number(t?.yieldSigma)||5e6),i=n*(Math.max(1e8,Number(e?.kVol)||1e10)/1e10)**.35,a=r*(Math.max(1e8,Number(t?.kVol)||1e10)/1e10)**.35,o=i/Math.max(1e4,a);return{speedMultiplier:A(o**.42,.2,6),wearPerStrike:A(.015/o**.65,.001,.25),canHarvest:o>=.14||(e?.metallic||0)>.5||r<4e7,hardnessRatio:o}}function I(e){let t=Math.max(0,Number(e?.sigmaE)||0),n=String(e?.key||``);return t>=1e5||(e?.metallic||0)>.55?{kind:`conductor`,sigmaE:Math.max(t,1e6),arcMultiplier:2.2}:n===`H2O`||n===`NaCl`||t>=.05?{kind:`electrolyte`,sigmaE:Math.max(t,.5),arcMultiplier:1.6}:{kind:`insulator`,sigmaE:t,arcMultiplier:.25}}var re=!1;function ie({mode:e=`fps`,container:t=document.body,actions:n=[],onMove:r=null,onSecondary:i=null,onLook:a=null}={}){if(typeof document>`u`||!t)return{setVisible(){},getMove:()=>({x:0,y:0}),dispose(){}};(function(){if(re||typeof document>`u`)return;re=!0;let e=document.createElement(`style`);e.id=`ulg-touch-controls-css`,e.textContent=`
    .ulg-touch-toggle {
      position: fixed;
      left: 12px;
      bottom: 12px;
      z-index: 45;
      background: rgba(12, 18, 28, 0.72);
      color: #cfe0f5;
      border: 1px solid rgba(130, 170, 220, 0.35);
      border-radius: 8px;
      padding: 5px 10px;
      font: 600 11px/1.2 ui-sans-serif, system-ui, sans-serif;
      backdrop-filter: blur(8px);
      cursor: pointer;
    }
    .ulg-touch-root {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 40;
      display: none;
      user-select: none;
      touch-action: none;
    }
    .ulg-touch-root.visible { display: block; }
    .ulg-touch-stick, .ulg-touch-secondary {
      position: absolute;
      left: 22px;
      bottom: 58px;
      width: 112px;
      height: 112px;
      border-radius: 50%;
      background: rgba(14, 22, 34, 0.42);
      border: 1.5px solid rgba(140, 190, 245, 0.45);
      pointer-events: auto;
      touch-action: none;
    }
    .ulg-touch-knob {
      position: absolute;
      left: 34px;
      top: 34px;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: rgba(120, 185, 255, 0.55);
      border: 1px solid rgba(220, 240, 255, 0.75);
      pointer-events: none;
      transform: translate(0, 0);
    }
    .ulg-touch-look {
      position: absolute;
      right: 0;
      top: 22%;
      width: 46vw;
      height: 56vh;
      pointer-events: auto;
      touch-action: none;
    }
    .ulg-touch-actions {
      position: absolute;
      right: 18px;
      bottom: 58px;
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 8px;
      max-width: 210px;
      pointer-events: auto;
    }
    .ulg-touch-btn {
      min-width: 58px;
      height: 44px;
      padding: 0 12px;
      border-radius: 10px;
      border: 1px solid rgba(145, 195, 250, 0.45);
      background: rgba(16, 26, 40, 0.68);
      color: #e8f1fb;
      font: 700 12px/1 ui-sans-serif, system-ui, sans-serif;
      backdrop-filter: blur(8px);
      touch-action: none;
    }
    .ulg-touch-btn:active {
      background: rgba(68, 148, 255, 0.78);
    }
  `,document.head.appendChild(e)})();let o=!!(window.matchMedia?.(`(pointer: coarse)`)?.matches||navigator.maxTouchPoints>1),s=document.createElement(`div`);s.className=`ulg-touch-root${o?` visible`:``}`,t.appendChild(s);let c=document.createElement(`button`);c.type=`button`,c.className=`ulg-touch-toggle`,c.textContent=o?`Hide Touch`:`Touch UI`,c.addEventListener(`click`,()=>f(!o)),t.appendChild(c);let l={x:0,y:0},u=[];function d(e,t,n){let r=document.createElement(`div`);r.className=e;let i=document.createElement(`div`);i.className=`ulg-touch-knob`,r.appendChild(i),s.appendChild(r);let a=null,o=(e,a)=>{let o=r.getBoundingClientRect(),s=o.left+o.width*.5,c=o.top+o.height*.5,l=e-s,u=a-c,d=Math.hypot(l,u);d>34&&(l=l/d*34,u=u/d*34),i.style.transform=`translate(${l}px, ${u}px)`,t.x=l/34,t.y=-u/34,n?.({x:t.x,y:t.y})},c=()=>{a=null,i.style.transform=`translate(0, 0)`,t.x=0,t.y=0,n?.({x:0,y:0})};r.addEventListener(`pointerdown`,e=>{a===null&&(a=e.pointerId,r.setPointerCapture?.(e.pointerId),o(e.clientX,e.clientY))}),r.addEventListener(`pointermove`,e=>{e.pointerId===a&&o(e.clientX,e.clientY)}),r.addEventListener(`pointerup`,e=>{e.pointerId===a&&c()}),r.addEventListener(`pointercancel`,c),r.addEventListener(`lostpointercapture`,e=>{e.pointerId===a&&c()}),u.push(c)}if(e===`fps`){d(`ulg-touch-stick`,l,r),i&&d(`ulg-touch-secondary`,{x:0,y:0},i);let e=document.createElement(`div`);e.className=`ulg-touch-look`,s.appendChild(e);let t=null,n=0,o=0;e.addEventListener(`pointerdown`,r=>{t=r.pointerId,n=r.clientX,o=r.clientY,e.setPointerCapture?.(r.pointerId)}),e.addEventListener(`pointermove`,e=>{if(e.pointerId!==t)return;let r=e.clientX-n,i=e.clientY-o;n=e.clientX,o=e.clientY,a?.({dx:r,dy:i})});let c=e=>{e.pointerId===t&&(t=null)};e.addEventListener(`pointerup`,c),e.addEventListener(`pointercancel`,c)}if(n.length>0){let e=document.createElement(`div`);e.className=`ulg-touch-actions`;for(let t of n){let n=document.createElement(`button`);n.type=`button`,n.className=`ulg-touch-btn`,n.textContent=t.label,t.onPress&&n.addEventListener(`pointerdown`,e=>{e.preventDefault(),t.onPress()}),t.onRelease&&(n.addEventListener(`pointerup`,()=>t.onRelease()),n.addEventListener(`pointercancel`,()=>t.onRelease())),e.appendChild(n)}s.appendChild(e)}function f(e){if(!(o=!!e))for(let e of u)e();s.classList.toggle(`visible`,o),c.textContent=o?`Hide Touch`:`Touch UI`}return{setVisible:f,isVisible:()=>o,getMove:()=>({x:l.x,y:l.y}),dispose:function(){s.remove(),c.remove()}}}var ae=`unified-gate2-chemistry`,oe=`ulg.unified.gate2-chemistry-gpu.v1`,se=Object.freeze({id:`eshkol-stiff-rosenbrock2-chemistry@2`,schema:S,targetModule:`ulg-core/operators/facilitiesOperatorsGpu.js`,capabilities:Object.freeze([`l-stable-rosenbrock2-stiff-ode`,`exact-analytical-arrhenius-jacobian`,`exact-elemental-conservation-c-h-o-n-fe`,`strict-species-non-negativity`])}),ce=new Set([`H2`,`O2`,`N2`,`CO`,`CO2`,`SO2`,`NO`,`NO2`,`CH4`,`H2S`,`HCl`,`HF`,`Cl2`,`F2`]),le=Object.freeze({"active-metal-water-hydroxide":Object.freeze({eaOverRK:2100,preExpS1:600}),"acid-base-neutralization":Object.freeze({eaOverRK:2200,preExpS1:500}),"metal-acid-displacement":Object.freeze({eaOverRK:2400,preExpS1:400}),"fuel-and-hydrocarbon-combustion":Object.freeze({eaOverRK:9400,preExpS1:1e8}),"binary-covalent-synthesis":Object.freeze({eaOverRK:7800,preExpS1:4e5}),"metal-oxide-redox-displacement":Object.freeze({eaOverRK:9800,preExpS1:18e5}),"high-temp-gasification-and-nox":Object.freeze({eaOverRK:13200,preExpS1:1e6}),"binary-ionic-synthesis":Object.freeze({eaOverRK:16500,preExpS1:2e5})}),L=Object.freeze(Object.assign(Object.create(null),{FLiBe:`Li2BeF4`,Graphite:`C`,C_graphite:`C`,"316LN":`Fe`,Steel:`Fe`,Brass:`Cu`}));function R(e){let t=function(e){let t=String(e||``).trim();return t?Object.hasOwn(L,t)?L[t]:t:``}(e);if(!t)return null;try{let e=s(t);if(e&&e.elementCount>0)return e}catch{}return null}function ue(e,t,n){let r=e.reactants.find(e=>e.formula===t),i=e.reactants.find(e=>e.formula===n);if(!r||!i)return null;let o=r.coefficient*Math.max(1e-4,a(r.atomCounts)),s=i.coefficient*Math.max(1e-4,a(i.atomCounts)),c=function(e){let t=g({equation:e.equation,reactants:e.reactants,products:e.products});if(t&&Number.isFinite(t.reactionEnthalpyJPerBalancedEquation))return{dHJPerEq:t.reactionEnthalpyJPerBalancedEquation,source:t.model};if(e.familyId===`fuel-and-hydrocarbon-combustion`&&e.reactants?.length===2){let t=e.reactants.find(e=>e.formula!==`O2`),n=t?R(t.formula):null,r=Number(n?.atomCounts?.[6])||0,i=Number(n?.atomCounts?.[1])||0,a=w(`CO2`),o=w(`H2O`,`gas`),s=w(`CH4`);if(n?.elementCount===2&&r>=1&&i===2*r+2&&a&&o&&s){let e=s.standardFormationEnthalpyJPerMol+(r-1)*-20630,n=r*a.standardFormationEnthalpyJPerMol+.5*i*o.standardFormationEnthalpyJPerMol-e;if(Number.isFinite(n)&&n<0)return{dHJPerEq:n*t.coefficient,source:`nist-janaf-alkane-homologous-series`}}}let n=Number(e?.energetics?.reactionEnthalpyJPerBalancedEquation);return Number.isFinite(n)?{dHJPerEq:n,source:e?.energetics?.model||`gate2-candidate-energetics`}:null}(e);if(!c||!Number.isFinite(c.dHJPerEq))return null;let l=-c.dHJPerEq/o,u=0,d=null;for(let t of e.products){let n=t.coefficient*Math.max(1e-4,a(t.atomCounts));ce.has(t.formula)||t.formula===`H2O`&&e.familyId===`fuel-and-hydrocarbon-combustion`?u+=n:d||=t.formula}let f=le[e.familyId]||{eaOverRK:12e3,preExpS1:1e5};return{stoichRatioBPerA:s/o,qRxnJKgA:l,gasYieldPerA:Math.min(4,u/o),eaOverRK:f.eaOverRK,preExpS1:f.preExpS1,solidProductFormula:d,enthalpySource:c.source}}function de(e=[],{includeFuelCombustion:t=!0,includeAmbientO2:n=!0,includeAmbientH2O:r=!0}={}){let i=Array.isArray(e)?e:[],a=new Map,o=[];for(let e=0;e<i.length;e+=1){let t=R(i[e]);o.push(t?t.formula:null),t&&!a.has(t.formula)&&a.set(t.formula,e)}let s=[],c=new Set,l=e=>{if(s.length>=64)return;let t=`${e.kind}:${e.matA}:${e.matB}:${e.equation}`;c.has(t)||(c.add(t),s.push(e))};if(t){let e=x(`C8H18`,`O2`,{includeHighTempGasification:!1}).candidates.find(e=>e.atomBalance?.balanced);if(e){let t=ue(e,`C8H18`,`O2`);t&&t.qRxnJKgA>1e5&&l({kind:0,matA:0,matB:1,prodMatId:-1,equation:e.equation,familyId:e.familyId,...t})}}let u=[];r&&u.push({formula:`H2O`,specId:0}),n&&u.push({formula:`O2`,specId:1});for(let e=0;e<o.length;e+=1){let t=o[e];if(t)for(let n of u){if(t===n.formula)continue;let r=x(t,n.formula,{includeHighTempGasification:!0}).candidates.find(e=>e.atomBalance?.balanced);if(!r)continue;let i=ue(r,t,n.formula);if(!i||i.qRxnJKgA<=0)continue;let o=i.solidProductFormula&&a.has(i.solidProductFormula)?a.get(i.solidProductFormula):-1,s=n.specId===1&&(r.familyId===`fuel-and-hydrocarbon-combustion`||r.familyId===`binary-covalent-synthesis`)?Math.max(i.eaOverRK,14800):i.eaOverRK;l({kind:1,matA:e,matB:n.specId,prodMatId:o,equation:r.equation,familyId:r.familyId,...i,eaOverRK:s})}}for(let e=0;e<o.length;e+=1){let t=o[e];if(t)for(let n=e+1;n<o.length;n+=1){let r=o[n];if(!r||t===r)continue;let i=x(t,r,{includeHighTempGasification:!1}).candidates.find(e=>e.atomBalance?.balanced);if(!i)continue;let s=ue(i,t,r);if(!s||s.qRxnJKgA<=1e5)continue;let c=-1;for(let e of i.products)if(a.has(e.formula)){c=a.get(e.formula);break}l({kind:2,matA:e,matB:n,prodMatId:c,equation:i.equation,familyId:i.familyId,...s})}}let d=new Float32Array(Math.max(1,s.length)*12);for(let e=0;e<s.length;e+=1){let t=s[e],n=e*12;d[n+0]=t.kind,d[n+1]=t.matA,d[n+2]=t.matB,d[n+3]=t.prodMatId,d[n+4]=t.eaOverRK,d[n+5]=t.preExpS1,d[n+6]=t.stoichRatioBPerA,d[n+7]=t.gasYieldPerA,d[n+8]=t.qRxnJKgA,d[n+9]=.25,d[n+10]=+(t.qRxnJKgA<0),d[n+11]=0}return Object.freeze({schema:oe,ruleCount:s.length,rules:Object.freeze(s),packed:d})}var z=`
struct Gate2ReactionRule {
  ids: vec4<f32>,    // x = kind (0=fluid, 1=solid-fluid, 2=solid-solid), y = matA, z = matB/fluidSpec, w = prodMatId (<0 none)
  kin: vec4<f32>,    // x = ea_over_r_k, y = pre_exp_s1, z = stoich_b_per_a, w = gas_yield_per_a
  thermo: vec4<f32>, // x = q_rxn_j_per_kg_a, y = max_frac_step, z = is_endo, w = reserved
};

struct Gate2ChemParams {
  counts: vec4<u32>,  // x = rule_count, y = mpm_cap, z = body_count, w = has_solid_voxels
  timing: vec4<f32>,  // x = dt_s, y = mpm_grid_flag, z = fluid_flag, w = sim_time_s
};

fn atomic_add_f32_chem(ptr: ptr<storage, atomic<u32>, read_write>, delta: f32) {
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

fn cidx_chem(ix: u32, iy: u32, iz: u32, dims: vec4<u32>) -> u32 {
  return (iz * dims.y + iy) * dims.x + ix;
}
`,B=`
${c}
${n}
${C}
${t}
${z}

@group(0) @binding(0) var<uniform> grid: ActiveGridHeader;
@group(0) @binding(1) var<uniform> cp: Gate2ChemParams;
@group(0) @binding(2) var<storage, read> rules: array<Gate2ReactionRule>;
@group(0) @binding(3) var<storage, read> vox: array<UnifiedSolidVoxel>;
@group(0) @binding(4) var<storage, read_write> fluid_cells: array<UnifiedFluidCell>;
@group(0) @binding(5) var<storage, read_write> wrenches: array<atomic<u32>>;
@group(0) @binding(6) var<storage, read_write> stats_accum: array<atomic<u32>>; // 8 u32 (f32 CAS): 0=reacted_kg, 1=heat_j, 2=gas_kg, 3=peak_q_wm3, 4=comb_w
@group(0) @binding(7) var<storage, read> em_cells: array<UnifiedEmCell>;

@compute @workgroup_size(4, 4, 4)
fn chem_fluid_and_voxel_iface(@builtin(global_invocation_id) gid: vec3<u32>) {
  let nx = grid.dims.x; let ny = grid.dims.y; let nz = grid.dims.z;
  if (gid.x >= nx || gid.y >= ny || gid.z >= nz) { return; }
  if (cp.timing.z < 0.5 || cp.counts.x == 0u) { return; }

  let idx = cidx_chem(gid.x, gid.y, gid.z, grid.dims);
  var fc = fluid_cells[idx];
  if (fc.prim.w < 0.5) { return; }
  let has_solid_vox = (cp.counts.w & 1u) != 0u;
  let has_em = (cp.counts.w & 2u) != 0u;
  if (has_solid_vox && idx < arrayLength(&vox) && vox[idx].occ_ids.x > 0.5) { return; }

  let dt = max(1.0e-5, cp.timing.x);
  let dvol = max(1.0e-7, grid.spacing_g.x * grid.spacing_g.y * grid.spacing_g.z);
  let rho = max(0.05, fc.cons0.x);
  let t_c = clamp(fc.prim.y, 200.0, 4500.0);
  let r_count = min(cp.counts.x, arrayLength(&rules));
  let eos_mode = u32(round(grid.mode_p.x));

  var d_e_vol = 0.0;
  var d_rho_gas = 0.0;
  var d_fuel = 0.0;
  var d_ox = 0.0;
  var d_prod = 0.0;
  var q_vol_rate = 0.0;

  // 1. Kind 0: Homogeneous Fluid-Fluid Gate 2 Combustion (fuel in cons1.y, air/O2 in cons1.z -> products in cons1.w)
  if (fc.cons1.y > 1.0e-4 && fc.cons1.z > 0.05) {
    for (var ri = 0u; ri < r_count; ri = ri + 1u) {
      let rl = rules[ri];
      if (u32(round(rl.ids.x)) != 0u) { continue; }
      let rate = rl.kin.y * exp(-rl.kin.x / max(260.0, t_c));
      if (rate * dt < 1.0e-7) { continue; }
      let fuel_avail = clamp(fc.cons1.y, 0.0, rho * 0.25);
      // Exact stoichiometric air-to-fuel mass ratio (Gate 2 O2 ratio / 0.232 atmospheric O2 mass fraction -> ~15.1 for C8H18 in air!)
      let afr = max(1.0, rl.kin.z / 0.232);
      let burn_rho = min(fuel_avail * rl.thermo.y, min(fc.cons1.z / afr, fuel_avail * (1.0 - exp(-rate * dt))));
      if (burn_rho > 1.0e-7) {
        let q_sub = burn_rho * rl.thermo.x;
        d_e_vol += q_sub;
        d_fuel -= burn_rho;
        d_ox -= burn_rho * afr;
        d_prod += burn_rho * (1.0 + afr);
        q_vol_rate += q_sub / dt;
        atomic_add_f32_chem(&stats_accum[0u], burn_rho * dvol);
        atomic_add_f32_chem(&stats_accum[1u], q_sub * dvol);
        atomic_add_f32_chem(&stats_accum[2u], burn_rho * rl.kin.w * dvol);
        atomic_add_f32_chem(&stats_accum[4u], (q_sub / dt) * dvol);
      }
      break;
    }
  }

  // 2. Kind 1: Solid-Voxel <-> Fluid Interface Gate 2 Reactions & 1st-Law Ohmic Joule Boundary Heating (6 face neighbors)
  if (has_solid_vox && arrayLength(&vox) >= grid.dims.w) {
    let rho_nc = max(0.0, fc.cons1.z);
    let rho_h2o = select(0.0, max(0.0, rho - rho_nc - max(0.0, fc.cons1.w)), eos_mode == 0u);
    let rho_o2 = select(max(0.0, fc.cons1.z) * 0.232, max(0.0, fc.cons1.z) * 0.232, eos_mode == 0u);
    let dirs = array<vec3<i32>, 6>(
      vec3<i32>(-1, 0, 0), vec3<i32>(1, 0, 0),
      vec3<i32>(0, -1, 0), vec3<i32>(0, 1, 0),
      vec3<i32>(0, 0, -1), vec3<i32>(0, 0, 1)
    );
    let face_areas = array<f32, 6>(
      grid.spacing_g.y * grid.spacing_g.z, grid.spacing_g.y * grid.spacing_g.z,
      grid.spacing_g.x * grid.spacing_g.z, grid.spacing_g.x * grid.spacing_g.z,
      grid.spacing_g.x * grid.spacing_g.y, grid.spacing_g.x * grid.spacing_g.y
    );
    for (var f = 0u; f < 6u; f = f + 1u) {
      let sx = i32(gid.x) + dirs[f].x;
      let sy = i32(gid.y) + dirs[f].y;
      let sz = i32(gid.z) + dirs[f].z;
      if (sx < 0 || sy < 0 || sz < 0 || sx >= i32(nx) || sy >= i32(ny) || sz >= i32(nz)) { continue; }
      let nidx = cidx_chem(u32(sx), u32(sy), u32(sz), grid.dims);
      let vn = vox[nidx];
      if (vn.occ_ids.x < 0.5 || vn.occ_ids.y < 0.0) { continue; }
      // 1st-Law Ohmic Joule dissipation at exposed energized resistive solid-fluid boundary (q = |J|^2 / sigma):
      // Strictly non-superconducting, non-electrolyte electronic conductors (abs(em_prop.z) < 0.5); conserves
      // total Joule energy by transferring 1/6 of the neighbor solid voxel's Joule heat across the exposed face.
      if (has_em && nidx < arrayLength(&em_cells) && abs(vn.em_prop.z) < 0.5 && vn.em_prop.x > 1.0e-2) {
        let j_vec = em_cells[nidx].j_eta.xyz;
        let j2 = dot(j_vec, j_vec);
        if (j2 > 1.0e2) {
          let q_em_face_wm3 = clamp((j2 / max(1.0, vn.em_prop.x)) * (1.0 / 6.0), 0.0, 2.5e6);
          if (q_em_face_wm3 > 1.0) {
            d_e_vol += q_em_face_wm3 * dt;
            let bi_em = u32(round(vn.occ_ids.y));
            if (bi_em < cp.counts.z) {
              atomic_add_f32_chem(&wrenches[bi_em * 8u + 6u], -q_em_face_wm3 * dvol);
            }
          }
        }
      }
      let mat_s = u32(round(vn.occ_ids.w));
      let t_if = max(t_c, vn.vel_t.w);
      for (var ri = 0u; ri < r_count; ri = ri + 1u) {
        let rl = rules[ri];
        if (u32(round(rl.ids.x)) != 1u || u32(round(rl.ids.y)) != mat_s) { continue; }
        let fl_spec = u32(round(rl.ids.z));
        let fl_avail = select(rho_o2, rho_h2o, fl_spec == 0u);
        if (fl_avail < 0.05) { continue; }
        let rate = rl.kin.y * exp(-rl.kin.x / max(260.0, t_if));
        if (rate * dt < 1.0e-6) { continue; }
        // Surface-area-limited solid-fluid heterogeneous consumption (kg/m^2*s -> kg/m^3 in fluid cell)
        let surf_flux_kg_m2s = min(4.0, 0.25 * rate * min(1.0, fl_avail / 1.0));
        let dm_solid_kg = min(fl_avail * dvol * 0.15 / max(0.05, rl.kin.z), surf_flux_kg_m2s * face_areas[f] * dt);
        if (dm_solid_kg <= 1.0e-7) { continue; }
        let q_tot_j = dm_solid_kg * rl.thermo.x;
        let gas_kg = dm_solid_kg * rl.kin.w;
        d_e_vol += (0.65 * q_tot_j) / dvol;
        d_rho_gas += gas_kg / dvol;
        if (fl_spec == 1u) {
          d_ox -= (dm_solid_kg * rl.kin.z) / dvol;
        }
        q_vol_rate += (0.65 * q_tot_j) / (dvol * dt);
        let bi = u32(round(vn.occ_ids.y));
        if (bi < cp.counts.z) {
          atomic_add_f32_chem(&wrenches[bi * 8u + 6u], clamp((0.35 * q_tot_j) / dt, 0.0, 5.0e6));
        }
        atomic_add_f32_chem(&stats_accum[0u], dm_solid_kg);
        atomic_add_f32_chem(&stats_accum[1u], q_tot_j);
        atomic_add_f32_chem(&stats_accum[2u], gas_kg);
      }
    }
  }

  if (abs(d_e_vol) > 1.0e-5 || abs(d_rho_gas) > 1.0e-7 || abs(d_fuel) > 1.0e-7) {
    fc.cons0.x = clamp(fc.cons0.x + d_rho_gas, 0.05, 1100.0);
    fc.cons1.x = max(1.0e3, fc.cons1.x + d_e_vol);
    fc.cons1.y = clamp(fc.cons1.y + d_fuel, 0.0, fc.cons0.x * 0.25);
    fc.cons1.z = clamp(fc.cons1.z + d_ox, 0.0, max(0.0, fc.cons0.x - fc.cons1.y));
    fc.cons1.w = clamp(fc.cons1.w + d_prod + d_rho_gas, 0.0, max(0.0, fc.cons0.x - fc.cons1.y - fc.cons1.z));
    fc.aux.w = q_vol_rate;
    // Stoichiometric combustion soot / solid-oxide smoke aerosol injection into conserved FVM aux.y (kg/m^3)
    if (d_e_vol > 1.0e3) {
      let smoke_add = clamp(max(abs(d_fuel), abs(d_ox)) * 0.45 + (d_e_vol / 1.8e7) * 0.35, 0.0, 0.35);
      fc.aux.y = clamp(max(0.0, fc.aux.y) + smoke_add, 0.0, max(0.25, fc.cons0.x * 0.85));
    }

    let rho_new = max(0.05, fc.cons0.x);
    let vel = fc.cons0.yzw / rho_new;
    let e_int = max(2.0e4, (fc.cons1.x - 0.5 * rho_new * dot(vel, vel)) / rho_new);
    let is_hc = (fc.cons1.y > 1.0e-4 || fc.cons1.w > 1.0e-4) && eos_mode != 0u;
    if (eos_mode == 0u && !is_hc) {
      let r_nc = max(0.0, fc.cons1.z);
      let r_h2 = max(0.0, fc.cons1.w);
      let r_h2o = max(0.0, rho_new - r_nc - r_h2);
      let prim = eval_unified_h2o_dalton_eos(r_h2o, r_nc, r_h2, 0.0, max(500.0, rho_new * e_int));
      fc.prim = vec4<f32>(prim.x, prim.y, prim.z, 1.0);
    } else {
      let r_gas = 287.0;
      let cv = r_gas / 0.34;
      let t_new = clamp(e_int / cv, 220.0, 4000.0);
      let p_new = clamp(rho_new * r_gas * t_new, 1.0e4, 3.5e7);
      fc.prim = vec4<f32>(p_new, t_new, clamp(fc.cons1.w / rho_new, 0.0, 1.0), 1.0);
    }
    fluid_cells[idx] = fc;
  } else if (fc.aux.w != 0.0) {
    fc.aux.w = 0.0;
    fluid_cells[idx] = fc;
  }
}
`,V=`
${e}
${c}
${r}
${t}
${z}

@group(0) @binding(0) var<uniform> grid: ActiveGridHeader;
@group(0) @binding(1) var<uniform> cp: Gate2ChemParams;
@group(0) @binding(2) var<storage, read> rules: array<Gate2ReactionRule>;
@group(0) @binding(3) var<storage, read> materials: array<UnifiedMatRow>;
@group(0) @binding(4) var<storage, read_write> particles: array<UnifiedMpmParticle>;
@group(0) @binding(5) var<storage, read_write> mpm_meta: array<UnifiedMpmMeta>;
@group(0) @binding(6) var<storage, read_write> cell_scratch: array<atomic<u32>>;
@group(0) @binding(7) var<storage, read_write> fluid_cells: array<UnifiedFluidCell>;
@group(0) @binding(8) var<storage, read_write> stats_accum: array<atomic<u32>>;

fn atomic_max_pos_f32(ptr: ptr<storage, atomic<u32>, read_write>, val: f32) {
  if (!(val > 0.0 && val < 1.0e28)) { return; }
  // Positive IEEE-754 f32 values are strictly order-preserving under unsigned u32 max!
  atomicMax(ptr, bitcast<u32>(val));
}

fn particle_in_fluid_grid(pos: vec3<f32>) -> bool {
  let fx = i32(floor((pos.x - grid.origin_dt.x) / max(1.0e-4, grid.spacing_g.x)));
  let fy = i32(floor((pos.y - grid.origin_dt.y) / max(1.0e-4, grid.spacing_g.y)));
  let fz = i32(floor((pos.z - grid.origin_dt.z) / max(1.0e-4, grid.spacing_g.z)));
  return fx >= 0 && fy >= 0 && fz >= 0
    && fx < i32(grid.dims.x) && fy < i32(grid.dims.y) && fz < i32(grid.dims.z);
}

fn particle_cell_coords(pos: vec3<f32>) -> vec3<i32> {
  let fx = i32(floor((pos.x - grid.origin_dt.x) / max(1.0e-4, grid.spacing_g.x)));
  let fy = i32(floor((pos.y - grid.origin_dt.y) / max(1.0e-4, grid.spacing_g.y)));
  let fz = i32(floor((pos.z - grid.origin_dt.z) / max(1.0e-4, grid.spacing_g.z)));
  return vec3<i32>(
    clamp(fx, 0, i32(grid.dims.x) - 1),
    clamp(fy, 0, i32(grid.dims.y) - 1),
    clamp(fz, 0, i32(grid.dims.z) - 1)
  );
}

@compute @workgroup_size(64)
fn chem_clear_scratch(@builtin(global_invocation_id) gid: vec3<u32>) {
  let ci = gid.x;
  if (ci >= grid.dims.w) { return; }
  let b = ci * 8u;
  for (var k = 0u; k < 8u; k = k + 1u) {
    atomicStore(&cell_scratch[b + k], 0u);
  }
}

@compute @workgroup_size(64)
fn chem_splat_mpm(@builtin(global_invocation_id) gid: vec3<u32>) {
  let pi = gid.x;
  if (pi >= cp.counts.y || pi >= arrayLength(&particles)) { return; }
  let p = particles[pi];
  if (p.pos_m.w <= 1.0e-5) { return; }
  if (!particle_in_fluid_grid(p.pos_m.xyz)) { return; }
  let mt = mpm_meta[pi];
  let m_tag = mt.mat_id + 1u;
  let cc = particle_cell_coords(p.pos_m.xyz);
  let ci = cidx_chem(u32(cc.x), u32(cc.y), u32(cc.z), grid.dims);
  let b = ci * 8u;

  // Claim slot 0 or slot 1 for this material ID (up to 2 reacting solid species per grid cell)
  let r0 = atomicCompareExchangeWeak(&cell_scratch[b + 0u], 0u, m_tag);
  if (r0.exchanged || r0.old_value == m_tag) {
    atomic_add_f32_chem(&cell_scratch[b + 1u], p.pos_m.w);
    atomic_max_pos_f32(&cell_scratch[b + 2u], max(1.9, p.c2_t.w));
    return;
  }
  let r1 = atomicCompareExchangeWeak(&cell_scratch[b + 3u], 0u, m_tag);
  if (r1.exchanged || r1.old_value == m_tag) {
    atomic_add_f32_chem(&cell_scratch[b + 4u], p.pos_m.w);
    atomic_max_pos_f32(&cell_scratch[b + 5u], max(1.9, p.c2_t.w));
  }
}

fn find_partner_in_neighborhood(cc: vec3<i32>, partner_mat: u32) -> vec2<f32> {
  // Returns (total_partner_mass_kg, max_partner_temp_k) across own cell + 6 face neighbors
  let p_tag = partner_mat + 1u;
  let nx = i32(grid.dims.x); let ny = i32(grid.dims.y); let nz = i32(grid.dims.z);
  let offs = array<vec3<i32>, 7>(
    vec3<i32>(0, 0, 0),
    vec3<i32>(-1, 0, 0), vec3<i32>(1, 0, 0),
    vec3<i32>(0, -1, 0), vec3<i32>(0, 1, 0),
    vec3<i32>(0, 0, -1), vec3<i32>(0, 0, 1)
  );
  var m_sum = 0.0;
  var t_max = 0.0;
  for (var k = 0u; k < 7u; k = k + 1u) {
    let q = cc + offs[k];
    if (q.x < 0 || q.y < 0 || q.z < 0 || q.x >= nx || q.y >= ny || q.z >= nz) { continue; }
    let ci = cidx_chem(u32(q.x), u32(q.y), u32(q.z), grid.dims);
    let b = ci * 8u;
    if (atomicLoad(&cell_scratch[b + 0u]) == p_tag) {
      m_sum += bitcast<f32>(atomicLoad(&cell_scratch[b + 1u]));
      t_max = max(t_max, bitcast<f32>(atomicLoad(&cell_scratch[b + 2u])));
    }
    if (atomicLoad(&cell_scratch[b + 3u]) == p_tag) {
      m_sum += bitcast<f32>(atomicLoad(&cell_scratch[b + 4u]));
      t_max = max(t_max, bitcast<f32>(atomicLoad(&cell_scratch[b + 5u])));
    }
  }
  return vec2<f32>(m_sum, t_max);
}

@compute @workgroup_size(64)
fn chem_react_mpm(@builtin(global_invocation_id) gid: vec3<u32>) {
  let pi = gid.x;
  if (pi >= cp.counts.y || pi >= arrayLength(&particles)) { return; }
  var p = particles[pi];
  if (p.pos_m.w <= 1.0e-5) { return; }
  if (!particle_in_fluid_grid(p.pos_m.xyz)) { return; }
  var mt = mpm_meta[pi];
  let r_count = min(cp.counts.x, arrayLength(&rules));
  if (r_count == 0u) { return; }

  let dt = max(1.0e-5, cp.timing.x);
  let dvol = max(1.0e-7, grid.spacing_g.x * grid.spacing_g.y * grid.spacing_g.z);
  let cc = particle_cell_coords(p.pos_m.xyz);
  let ci = cidx_chem(u32(cc.x), u32(cc.y), u32(cc.z), grid.dims);
  let eos_mode = u32(round(grid.mode_p.x));

  var dh_particle = 0.0;
  var dm_consumed_total = 0.0;
  var new_prod_mat = -1;

  for (var ri = 0u; ri < r_count; ri = ri + 1u) {
    let rl = rules[ri];
    let kind = u32(round(rl.ids.x));
    let mat_a = u32(round(rl.ids.y));
    let mat_b = u32(round(rl.ids.z));

    // Kind 1: MPM Solid <-> Fluid cell reaction (e.g., Na + H2O -> NaOH + H2, C + O2 -> CO2)
    // Strictly skip out-of-domain and 1-cell Schroeder ghost collar cells (iy == ny-1, ix/iz == 0/n-1)
    // so flying hot droplets NEVER inject fake heat into a nested level's boundary collar!
    let on_top_or_side_collar = cc.x == 0 || cc.x + 1 == i32(grid.dims.x) || cc.y + 1 == i32(grid.dims.y) || cc.z == 0 || cc.z + 1 == i32(grid.dims.z);
    if (kind == 1u && mt.mat_id == mat_a && cp.timing.z > 0.5 && !on_top_or_side_collar) {
      let fc = fluid_cells[ci];
      if (fc.prim.w < 0.5) { continue; }
      let rho_f = max(0.05, fc.cons0.x);
      let rho_nc = max(0.0, fc.cons1.z);
      let rho_h2o = select(0.0, max(0.0, rho_f - rho_nc - max(0.0, fc.cons1.w)), eos_mode == 0u);
      let rho_o2 = max(0.0, fc.cons1.z) * 0.232;
      let fl_avail = select(rho_o2, rho_h2o, mat_b == 0u);
      if (fl_avail < 0.05) { continue; }
      let t_if = max(max(200.0, p.c2_t.w), clamp(fc.prim.y, 200.0, 4500.0));
      let rate = rl.kin.y * exp(-rl.kin.x / t_if);
      let frac = min(rl.thermo.y, 1.0 - exp(-rate * dt));
      if (frac < 1.0e-6) { continue; }
      // Conserve local fluid oxidizer mass: solid-oxide-passivating metal droplets (mat_b == 1, gasYield == 0)
      // oxidize at realistic boundary-layer-limited surface rates, while gas-evolving combustion (C + O2 -> CO2)
      // and alkali-water reactions (Na + H2O) proceed at full stoichiometric kinetics!
      let o2_frac_cap = select(0.20, select(0.008, 0.12, rl.kin.w > 0.05), mat_b == 1u);
      let dm = min(p.pos_m.w * frac, (fl_avail * dvol * o2_frac_cap) / max(0.05, rl.kin.z));
      if (dm <= 1.0e-7) { continue; }
      let q_j = dm * rl.thermo.x;
      let gas_kg = dm * rl.kin.w;
      dm_consumed_total += dm;
      dh_particle += (0.45 * q_j) / max(1.0e-4, p.pos_m.w);
      let b = ci * 8u;
      atomic_add_f32_chem(&cell_scratch[b + 6u], gas_kg / dvol);
      atomic_add_f32_chem(&cell_scratch[b + 7u], (0.55 * q_j) / dvol);
      atomic_add_f32_chem(&stats_accum[0u], dm);
      atomic_add_f32_chem(&stats_accum[1u], q_j);
      atomic_add_f32_chem(&stats_accum[2u], gas_kg);
      if (rl.ids.w >= 0.0) { new_prod_mat = i32(round(rl.ids.w)); }
    }

    // Kind 2: MPM Solid-Solid Contact Reaction (e.g., 2 Al + Fe2O3 -> Al2O3 + 2 Fe thermite!)
    if (kind == 2u && (mt.mat_id == mat_a || mt.mat_id == mat_b)) {
      let is_a = (mt.mat_id == mat_a);
      let partner_mat = select(mat_a, mat_b, is_a);
      let pt_info = find_partner_in_neighborhood(cc, partner_mat);
      if (pt_info.x <= 1.0e-5) { continue; }
      let t_if = max(max(200.0, p.c2_t.w), pt_info.y);
      let rate = rl.kin.y * exp(-rl.kin.x / t_if);
      let frac = min(rl.thermo.y, 1.0 - exp(-rate * dt));
      if (frac < 1.0e-6) { continue; }
      // Stoichiometric limiting reactant mass for this particle
      let max_partner_equiv = select(pt_info.x * rl.kin.z, pt_info.x / max(0.05, rl.kin.z), is_a);
      let dm = min(p.pos_m.w * frac, max_partner_equiv * 0.25);
      if (dm <= 1.0e-7) { continue; }
      // Split exothermic heat proportionally across A and B so total Q_released === dm_A * q_rxn_A!
      let q_per_kg_this = select(rl.thermo.x / max(0.05, rl.kin.z), rl.thermo.x, is_a) * 0.5;
      let q_j = dm * q_per_kg_this;
      dm_consumed_total += dm;
      dh_particle += q_j / max(1.0e-4, p.pos_m.w);
      atomic_add_f32_chem(&stats_accum[0u], dm);
      atomic_add_f32_chem(&stats_accum[1u], q_j);
      if (rl.ids.w >= 0.0) { new_prod_mat = i32(round(rl.ids.w)); }
    }
  }

  if (dm_consumed_total > 0.0 || dh_particle > 0.0) {
    // Apply exact Stefan enthalpy heating to the particle (naturally melts produced iron/metals past T_melt!)
    let mat_idx = min(mt.mat_id, max(1u, arrayLength(&materials)) - 1u);
    let mat = materials[mat_idx];
    let t_melt = max(250.0, mat.thermo.x);
    let cp_mat = max(120.0, mat.thermo.z);
    let dh_fus = max(2.0e4, mat.phase.x);
    let h_sol = cp_mat * t_melt;
    let h_liq = h_sol + dh_fus;
    let h_new = clamp(cp_mat * max(1.9, p.c2_t.w) + clamp(p.c0_mf.w, 0.0, 1.0) * dh_fus + dh_particle, cp_mat * 1.9, h_liq + cp_mat * 5500.0);
    if (h_new <= h_sol) {
      p.c2_t.w = max(1.9, h_new / cp_mat);
      p.c0_mf.w = 0.0;
    } else if (h_new >= h_liq) {
      p.c2_t.w = min(6500.0, t_melt + (h_new - h_liq) / cp_mat);
      p.c0_mf.w = 1.0;
    } else {
      p.c2_t.w = t_melt;
      p.c0_mf.w = clamp((h_new - h_sol) / dh_fus, 0.0, 1.0);
    }

    // Deplete reactant mass honestly: gas-evolving solid-fluid reactions shed reacted mass into gas/fluid;
    // solid-solid reactions transmute depleted reactant particle into solid/molten product material when converted!
    if (new_prod_mat >= 0 && dm_consumed_total > 0.05 * p.pos_m.w) {
      mt.mat_id = u32(new_prod_mat);
      mpm_meta[pi] = mt;
    } else {
      let m_rem = max(0.0, p.pos_m.w - dm_consumed_total);
      let ratio = m_rem / max(1.0e-6, p.pos_m.w);
      p.pos_m.w = select(m_rem, 0.0, m_rem < 1.0e-4);
      p.vel_v0.w = p.vel_v0.w * ratio;
    }
    particles[pi] = p;
  }
}

@compute @workgroup_size(64)
fn chem_commit_mpm_to_fluid(@builtin(global_invocation_id) gid: vec3<u32>) {
  let ci = gid.x;
  if (ci >= grid.dims.w || cp.timing.z < 0.5) { return; }
  let b = ci * 8u;
  let d_rho_gas = bitcast<f32>(atomicLoad(&cell_scratch[b + 6u]));
  let d_e_fl = bitcast<f32>(atomicLoad(&cell_scratch[b + 7u]));
  if (d_rho_gas <= 1.0e-7 && d_e_fl <= 1.0e-5) { return; }
  var fc = fluid_cells[ci];
  if (fc.prim.w < 0.5) { return; }
  // Bound total per-cell chemical heat addition by the cell's physical single-voxel oxidizer inventory
  // (prevents N overlapping metal droplets from consuming N*100% of one voxel's O2 in a single step!)
  let e_cell_o2_cap = max(2.5e5, fc.cons0.x * 0.232 * 0.25 * 2.0e7);
  let d_e_fl_bounded = min(d_e_fl, select(e_cell_o2_cap, 2.5e7, d_rho_gas > 1.0e-5));
  fc.cons0.x = clamp(fc.cons0.x + d_rho_gas, 0.05, 1100.0);
  // Physical adiabatic flame enthalpy bound (3,600 K max for open-air metal/fuel oxidation)
  let rho_c_pre = max(0.05, fc.cons0.x);
  let ke_pre = 0.5 * dot(fc.cons0.yzw, fc.cons0.yzw) / rho_c_pre;
  let e_ox_cap = ke_pre + rho_c_pre * 717.5 * 3600.0;
  let e_add_eff = select(0.0, max(0.0, min(d_e_fl_bounded, e_ox_cap - fc.cons1.x)), fc.cons1.x < e_ox_cap);
  fc.cons1.x = max(1.0e3, fc.cons1.x + e_add_eff);
  fc.cons1.w = clamp(fc.cons1.w + d_rho_gas, 0.0, max(0.0, fc.cons0.x));
  // Condensed metal-oxide / combustion soot aerosol (kg/m^3)
  if (e_add_eff > 1.0e3) {
    fc.aux.y = clamp(fc.aux.y + clamp(e_add_eff * 1.4e-7, 0.0, 0.08), 0.0, max(0.25, fc.cons0.x * 0.70));
  }
  fc.aux.w = fc.aux.w + e_add_eff / max(1.0e-5, cp.timing.x);
  let eos_mode = u32(round(grid.mode_p.x));
  let rho_new = max(0.05, fc.cons0.x);
  let vel = fc.cons0.yzw / rho_new;
  let e_int = max(2.0e4, (fc.cons1.x - 0.5 * rho_new * dot(vel, vel)) / rho_new);
  if (eos_mode == 0u) {
    let r_nc = max(0.0, fc.cons1.z);
    let r_h2 = max(0.0, fc.cons1.w);
    let r_h2o = max(0.0, rho_new - r_nc - r_h2);
    let prim = eval_unified_h2o_dalton_eos(r_h2o, r_nc, r_h2, 0.0, max(500.0, rho_new * e_int));
    fc.prim = vec4<f32>(prim.x, prim.y, prim.z, 1.0);
  } else {
    let t_new = clamp(e_int / (287.0 / 0.34), 220.0, 4000.0);
    let p_new = clamp(rho_new * 287.0 * t_new, 1.0e4, 3.5e7);
    fc.prim = vec4<f32>(p_new, t_new, clamp(fc.cons1.w / rho_new, 0.0, 1.0), 1.0);
  }
  fluid_cells[ci] = fc;
}
`,et=new WeakMap;function tt(e,{id:t=ae,materialKeys:n=null,includeFuelCombustion:r=!0,includeAmbientO2:i=!0,includeAmbientH2O:a=!0,after:o=[]}={}){if(!e||!e.device)throw TypeError(`createGate2ChemistryOperator requires a live SpatialWorld`);let{device:s,grid:c}=e,l=de(Array.isArray(n)?n:Array.isArray(e.materialBank?.keys)?e.materialBank.keys:[],{includeFuelCombustion:r,includeAmbientO2:i,includeAmbientH2O:a}),u=d.STORAGE|d.COPY_DST|d.COPY_SRC,p=s.createBuffer({label:`${e.label}-gate2-chem-params`,size:32,usage:d.UNIFORM|d.COPY_DST}),m=s.createBuffer({label:`${e.label}-gate2-chem-rules`,size:Math.max(64,l.packed.byteLength),usage:u});s.queue.writeBuffer(m,0,l.packed);let h=Math.max(64,c.cellCount*32),g=s.createBuffer({label:`${e.label}-gate2-chem-scratch`,size:h,usage:u}),_=s.createBuffer({label:`${e.label}-gate2-chem-stats`,size:32,usage:u}),v=s.createBuffer({label:`${e.label}-gate2-chem-stats-read`,size:32,usage:d.MAP_READ|d.COPY_DST});s.queue.writeBuffer(_,0,new Uint32Array(8));let b=et.get(s);if(!b){let e=s.createShaderModule({label:`ulg-gate2-fluid-chem`,code:B}),t=s.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:4,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:5,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:6,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:7,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}}]}),n=s.createComputePipeline({label:`ulg-gate2-fluid-chem-pipe`,layout:s.createPipelineLayout({bindGroupLayouts:[t]}),compute:{module:e,entryPoint:`chem_fluid_and_voxel_iface`}}),r=s.createShaderModule({label:`ulg-gate2-mpm-chem`,code:V}),i=s.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:4,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:5,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:6,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:7,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:8,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}}]}),a=s.createPipelineLayout({bindGroupLayouts:[i]});b={bglFluid:t,fluidPipe:n,bglMpm:i,mpmClearPipe:s.createComputePipeline({label:`ulg-gate2-mpm-clear`,layout:a,compute:{module:r,entryPoint:`chem_clear_scratch`}}),mpmSplatPipe:s.createComputePipeline({label:`ulg-gate2-mpm-splat`,layout:a,compute:{module:r,entryPoint:`chem_splat_mpm`}}),mpmReactPipe:s.createComputePipeline({label:`ulg-gate2-mpm-react`,layout:a,compute:{module:r,entryPoint:`chem_react_mpm`}}),mpmCommitPipe:s.createComputePipeline({label:`ulg-gate2-mpm-commit`,layout:a,compute:{module:r,entryPoint:`chem_commit_mpm_to_fluid`}})},et.set(s,b)}let{bglFluid:x,fluidPipe:S,bglMpm:C,mpmClearPipe:w,mpmSplatPipe:T,mpmReactPipe:E,mpmCommitPipe:D}=b,O=t=>{let n=e.schroederFieldTree;return s.createBindGroup({layout:x,entries:[{binding:0,resource:n?n.getLevelHeaderBinding(0):{buffer:e.gridHeaderBuf}},{binding:1,resource:{buffer:p}},{binding:2,resource:{buffer:m}},{binding:3,resource:n?n.getLevelSolidVoxelBinding(0):{buffer:e.solidVoxelBuf}},{binding:4,resource:n?n.getLevelFluidBinding(0,t):{buffer:t===0?e.fluidBufA:e.fluidBufB}},{binding:5,resource:{buffer:e.wrenchBuf}},{binding:6,resource:{buffer:_}},{binding:7,resource:n?n.getLevelEmBinding(0):{buffer:e.emBufA}}]})},k=O(0),A=O(1),j=t=>{let n=e.schroederFieldTree;return s.createBindGroup({layout:C,entries:[{binding:0,resource:n?n.getLevelHeaderBinding(0):{buffer:e.gridHeaderBuf}},{binding:1,resource:{buffer:p}},{binding:2,resource:{buffer:m}},{binding:3,resource:{buffer:e.materialBuf}},{binding:4,resource:{buffer:e.mpmParticlesBuf}},{binding:5,resource:{buffer:e.mpmMetaBuf}},{binding:6,resource:{buffer:g}},{binding:7,resource:n?n.getLevelFluidBinding(0,t):{buffer:t===0?e.fluidBufA:e.fluidBufB}},{binding:8,resource:{buffer:_}}]})},ee=j(0),M=j(1),te=e.treeEpoch||0,ne=()=>{let t=e.treeEpoch||0;t!==te&&(k=O(0),A=O(1),ee=j(0),M=j(1),te=t)},N=new ArrayBuffer(32),P=new Uint32Array(N,0,4),F=new Float32Array(N,16,4),I=!1,re=!1,ie={schema:oe,hasReadback:!1,ruleCount:l.ruleCount,rules:l.rules,reactedMassKg:0,heatReleasedJ:0,gasEvolvedKg:0,combustionPowerW:0},ce=new Uint32Array(1);return Object.freeze({id:t,schema:oe,canonicalSolver:se,spatialAuthority:f.CANONICAL_SS_EPOCH,after:Object.freeze([...o]),compiled:l,isActive:e=>!!((e.hasFluid||e.hasMpm)&&l.ruleCount>0),prepareStep:function(e,t){re||(P[0]=l.ruleCount,P[1]=e.hasMpm?e.mpmCapacity:0,P[2]=e.solidBodyCount||0,P[3]=+!!e.hasSolidVoxels|(e.hasEm?2:0),F[0]=Math.max(1e-5,Number(t)||.001),F[1]=+!!e.hasMpm,F[2]=+!!e.hasFluid,F[3]=e.simTimeS,s.queue.writeBuffer(p,0,N),s.queue.writeBuffer(_,16,ce))},encodeStep:function(e,t,n,{readTelemetry:r=!1}={}){if(re||l.ruleCount===0)return null;ne();let i=t.fluidPing===0?k:A,a=t.fluidPing===0?ee:M,o=e.beginComputePass({label:`${t.label}-gate2-chem`});if(t.hasFluid&&(o.setPipeline(S),o.setBindGroup(0,i),o.dispatchWorkgroups(Math.ceil(c.nx/4),Math.ceil(c.ny/4),Math.ceil(c.nz/4))),t.hasMpm&&t.mpmCapacity>0){let e=Math.max(1,Math.ceil(c.cellCount/64)),n=Math.max(1,Math.ceil(t.mpmCapacity/64));o.setBindGroup(0,a),o.setPipeline(w),o.dispatchWorkgroups(e),o.setPipeline(T),o.dispatchWorkgroups(n),o.setPipeline(E),o.dispatchWorkgroups(n),t.hasFluid&&(o.setPipeline(D),o.dispatchWorkgroups(e))}return o.end(),r&&!I&&v.mapState===`unmapped`?(I=!0,e.copyBufferToBuffer(_,0,v,0,32),async()=>{try{if(re)return ie;await v.mapAsync(GPUMapMode.READ);let e=new Float32Array(v.getMappedRange().slice(0));v.unmap(),ie={schema:oe,hasReadback:!0,ruleCount:l.ruleCount,rules:l.rules,reactedMassKg:e[0],heatReleasedJ:e[1],gasEvolvedKg:e[2],combustionPowerW:e[4]}}catch{try{v.mapState===`mapped`&&v.unmap()}catch{}}finally{I=!1}return ie}):null},createCanonicalRosenbrockOperator:(e={})=>y(s,e),resetStats(){s.queue.writeBuffer(_,0,new Uint32Array(8)),ie={...ie,hasReadback:!1,reactedMassKg:0,heatReleasedJ:0,gasEvolvedKg:0,combustionPowerW:0}},getTelemetry:()=>({...ie}),dispose(){if(!re){re=!0;for(let e of[p,m,g,_,v])try{e.destroy()}catch{}}}})}var nt=`
${e}
${c}
${r}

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
`;function rt(e,{ambientPressurePa:t=101325,ambientTempK:n=293.15}={}){let[r,i,a]=e,o=r*i*a,s=new Float32Array(o*16),c=t/(287*n),l=c*896.875*n;for(let e=0;e<o;e+=1){let r=e*16;s[r+0]=c,s[r+1]=0,s[r+2]=0,s[r+3]=0,s[r+4]=l,s[r+5]=0,s[r+6]=c*.232,s[r+7]=0,s[r+8]=t,s[r+9]=n,s[r+10]=0,s[r+11]=1,s[r+12]=n,s[r+13]=0,s[r+14]=0,s[r+15]=0}return s}function it(e,{label:t=`ulg-game`,materialBank:n,domainMinM:r=[-16,0,-16],domainMaxM:a=[16,20,16],fluidGridDims:o=[16,12,16],mpmGridDims:s=[24,16,24],mpmCapacity:c=16384,occGridDims:l=[32,20,32],occCellSizeM:m=1,gravityY:g=-9.81,ambientTempK:_=293.15,mpmSubsteps:v=8,enableChemistry:y=!0}={}){if(!e)throw TypeError(`[ulgPhysicsBridge] Live GPUDevice required`);if(!n||!n.unifiedPacked)throw TypeError(`[ulgPhysicsBridge] materialBank from createGameMaterialBank required`);let b=rt(o,{ambientTempK:_}),x=p(e,{label:t,gridDims:o,domainMinM:r,domainMaxM:a,eosMode:1,ambientPressurePa:101325,ambientTempK:_,gravityY:g,enableFluid:!0,enableMpm:!0,enableSolidVoxels:!0,fluidCellsInit:b,mpmCapacity:c,mpmGridDims:s,mpmMeltGridDims:[24,24,24],mpmDomainMinM:r,mpmDomainMaxM:a,customMaterialPacked:n.unifiedPacked,customMaterialBank:n}),S=h(x,{substeps:v,floorYM:r[1],muFriction:.55,velDragS1:.25,fluidFsiDragCd:.9,enableShellSpawning:!1,xpbdIters:0,ambientTempK:_}),C=T(x,{substeps:1,reactionMode:0,wallBcMask:7,cflAcousticCap:450,darcyDragS:0,outletPressurePa:101325}),w=null;if(y)try{w=tt(x,{materialKeys:n.keys,includeFuelCombustion:!0,includeAmbientO2:!0,includeAmbientH2O:!0})}catch(e){console.warn(`[${t}] Gate 2 Chemistry operator disabled:`,e?.message||e),w=null}let[E,D,O]=l,k=Math.max(1,E*D*O),A=new Uint32Array(k),j=e.createBuffer({label:`${t}-solid-occ`,size:Math.max(64,k*4),usage:d.STORAGE|d.COPY_DST}),ee=e.createBuffer({label:`${t}-game-params`,size:96,usage:d.UNIFORM|d.COPY_DST}),M=new Float32Array(64),te=e.createBuffer({label:`${t}-probe-pos`,size:256,usage:d.STORAGE|d.COPY_DST}),ne=e.createBuffer({label:`${t}-probe-out`,size:512,usage:d.STORAGE|d.COPY_SRC}),N=e.createBuffer({label:`${t}-probe-read`,size:512,usage:d.MAP_READ|d.COPY_DST}),P=e.createShaderModule({label:`${t}-collide-blast`,code:nt}),F=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:4,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:5,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:6,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:7,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:8,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}}]}),I=e.createPipelineLayout({bindGroupLayouts:[F]}),re=e.createComputePipeline({label:`${t}-collide-blast-pipe`,layout:I,compute:{module:P,entryPoint:`collide_and_blast_mpm`}}),ie=e.createComputePipeline({label:`${t}-blast-fluid-pipe`,layout:I,compute:{module:P,entryPoint:`blast_fluid`}}),ae=e.createComputePipeline({label:`${t}-sync-solid-fvm-pipe`,layout:I,compute:{module:P,entryPoint:`sync_solid_to_fvm`}}),oe=e.createComputePipeline({label:`${t}-sample-probes-pipe`,layout:I,compute:{module:P,entryPoint:`sample_fvm_probes`}}),se=t=>e.createBindGroup({layout:F,entries:[{binding:0,resource:{buffer:ee}},{binding:1,resource:{buffer:x.materialBuf}},{binding:2,resource:{buffer:j}},{binding:3,resource:{buffer:x.mpmParticlesBuf}},{binding:4,resource:{buffer:x.mpmMetaBuf}},{binding:5,resource:{buffer:t===0?x.fluidBufA:x.fluidBufB}},{binding:6,resource:{buffer:x.gridHeaderBuf}},{binding:7,resource:{buffer:te}},{binding:8,resource:{buffer:ne}}]}),ce=se(0),le=se(1),L=0,R=0,ue=1,de=[],z=new ArrayBuffer(96),B=new Uint32Array(z,0,4),V=new Float32Array(z,16,20),et=[...r],it=[...a],H=m,U=!1,W=!1,G=!1,at=0,ot=!1,K=Array.from({length:16},()=>({pressurePa:101325,tempK:_,vel:[0,0,0],smoke:0,openFrac:1,overpressurePa:0})),q=0,st=0,J=0,ct=null,lt={activeCount:0,moltenCount:0,fracturedCount:0,totalMassKg:0,moltenMassKg:0,maxTempK:_,maxDamage:0,kineticEnergyJ:0},ut={totalMassKg:0,totalEnergyJ:0,meanPressurePa:101325,maxPressurePa:101325,meanTempK:_,maxTempK:_,meanPhaseFrac:1,totalSpecies2Kg:0,liquidCellCount:0,maxWaveSpeedMs:343},dt=0,Y=0,X=!1,en=!1,tn=!1,nn=!1,rn=S.getTelemetry(),an=C.getTelemetry(),on=w?w.getTelemetry():{ruleCount:0,reactedMassKg:0,heatReleasedJ:0,gasEvolvedKg:0,combustionPowerW:0},sn=_,cn=101325,Z=i(x,{label:`${t}-law-dag`}),Q=null,ln=!1,un={id:`game-solid-world-coupling`,after:[],spatialAuthority:f.CANONICAL_SS_EPOCH,reads:[`solid-occ`,`fluid-state`,`mpm-particles`],writes:[`fluid-state`,`mpm-particles`,`fluid-probes`],isActive:()=>!0,prepareStep(t,n){B[0]=E>>>0,B[1]=D>>>0,B[2]=O>>>0,B[3]=c>>>0,V[0]=et[0],V[1]=et[1],V[2]=et[2],V[3]=H,V[4]=it[0],V[5]=it[1],V[6]=it[2],V[7]=n,Q?(V[8]=Q.posM[0],V[9]=Q.posM[1],V[10]=Q.posM[2],V[11]=Q.radiusM,V[12]=Q.energyJ,V[13]=Q.peakPressurePa,V[14]=Q.heatJ,V[15]=1):(V[8]=0,V[9]=0,V[10]=0,V[11]=0,V[12]=0,V[13]=0,V[14]=0,V[15]=0),V[16]=.25,V[17]=.35,V[18]=Q?Q.impulseScale:.0025,V[19]=x.grid.cellCount,e.queue.writeBuffer(ee,0,z)},encodeStep(e,n){let r=e.beginComputePass({label:`${t}-collide-blast`}),i=n.fluidPing===0?ce:le,a=Math.max(1,Math.ceil(n.grid.cellCount/64));W&&G&&(r.setPipeline(ae),r.setBindGroup(0,ce),r.dispatchWorkgroups(a),r.setBindGroup(0,le),r.dispatchWorkgroups(a),W=!1),Q&&(r.setPipeline(ie),r.setBindGroup(0,i),r.dispatchWorkgroups(a)),J>0&&(r.setPipeline(re),r.setBindGroup(0,i),r.dispatchWorkgroups(Math.max(1,Math.ceil(c/64))));let o=ln&&at>0&&!ot&&N.mapState===`unmapped`;if(o&&(r.setPipeline(oe),r.setBindGroup(0,i),r.dispatchWorkgroups(1)),r.end(),o){let t=q,n=st;return e.copyBufferToBuffer(ne,0,N,0,512),ot=!0,async()=>{try{await N.mapAsync(GPUMapMode.READ);let e=N.getMappedRange().slice(0);if(N.unmap(),t!==q||n!==st)return K;let r=new Float32Array(e);for(let e=0;e<16;e+=1){let t=e*8;K[e]={pressurePa:r[t+0],tempK:r[t+1],vel:[r[t+2],r[t+3],r[t+4]],smoke:r[t+5],openFrac:r[t+6],overpressurePa:r[t+7]}}}catch(e){try{N.mapState===`mapped`&&N.unmap()}catch{}ct=String(e?.message||e)}finally{ot=!1,dn()}return K}}return null},getTelemetry:()=>({probeCount:at,solidWallCoupled:G})};Z.registerOperator(un),Z.registerOperator({...S,after:[`game-solid-world-coupling`],isActive:()=>J>0,encodeStep(e,t,n,r){let i=S.encodeStep(e,t,n,r);if(i){let e=q;return X=!0,async()=>{try{let t=await i();return t&&e===q&&(rn=t),t}finally{X=!1,dn()}}}return null}}),Z.registerOperator({...C,after:[`game-solid-world-coupling`],isActive:()=>!!x.hasFluid,encodeStep(e,t,n,r){let i=C.encodeStep(e,t,n,r);if(i){let e=q;return en=!0,tn&&=!1,async()=>{try{let t=await i();return t&&e===q&&(an=t,t.maxTempK>sn&&(sn=t.maxTempK),t.maxPressurePa>cn&&(cn=t.maxPressurePa)),t}finally{en=!1,dn()}}}return null}}),w&&Z.registerOperator({...w,after:[`game-solid-world-coupling`],isActive:()=>J>0,encodeStep(e,t,n,r){let i=w.encodeStep(e,t,n,r);if(i){let e=q;return nn=!0,async()=>{try{let t=await i();return t&&e===q&&(on=t),t}finally{nn=!1,dn()}}}return null}});function dn(){if(!(!U||ot||X||en||nn)){try{Z.dispose()}catch{}try{j.destroy()}catch{}try{ee.destroy()}catch{}try{te.destroy()}catch{}try{ne.destroy()}catch{}try{N.destroy()}catch{}try{x.dispose()}catch{}}}return{world:x,materialBank:n,lawGraph:Z,mpmOp:S,fvmOp:C,chemOp:w,occGridDims:[E,D,O],get occCellSizeM(){return H},get domainMinM(){return[...et]},get domainMaxM(){return[...it]},recenterDomain(e,t,n=H){et=[...e],it=[...t],H=n,x.adaptMpmDomain(e,t),x.recenterGridOrigin(e,t),G&&(W=!0)},spawnMpmCluster:function({positions:t,velocities:r=null,matKeyOrId:i,tempK:a=293.15,radiusM:o=.22,massScale:s=1,damageInit:l=0,flags:u=0}={}){if(U||!Array.isArray(t)||t.length===0)return 0;let d=n.getMaterialInfo(i),f=d.index>>>0,p=ue++>>>0,m=Math.max(1e-4,4/3*Math.PI*o**3),h=Math.max(.25,Math.min(2500,d.rho0*m*s)),g=+(a>=d.tMelt),_=t.length,v=Math.min(_,c),y=new Float32Array(v*32),b=new Uint32Array(v*4),S=new Float32Array(v*8),C=0;for(;C<_;){let n=L,i=Math.min(_-C,c-n,v);for(let e=0;e<i;e+=1){let n=t[C+e],i=r&&r[C+e]||[0,0,0],s=e*32,c=e*4,d=e*8;y[s+0]=n[0],y[s+1]=n[1],y[s+2]=n[2],y[s+3]=h,y[s+4]=i[0]||0,y[s+5]=i[1]||0,y[s+6]=i[2]||0,y[s+7]=m,y[s+8]=1,y[s+9]=0,y[s+10]=0,y[s+11]=1,y[s+12]=0,y[s+13]=1,y[s+14]=0,y[s+15]=0,y[s+16]=0,y[s+17]=0,y[s+18]=1,y[s+19]=o,y[s+20]=0,y[s+21]=0,y[s+22]=0,y[s+23]=g,y[s+24]=0,y[s+25]=0,y[s+26]=0,y[s+27]=l,y[s+28]=0,y[s+29]=0,y[s+30]=0,y[s+31]=a,b[c+0]=f,b[c+1]=p,b[c+2]=u>>>0,b[c+3]=0xffffffff,S[d+0]=o,S[d+1]=o,S[d+2]=o,S[d+3]=0,S[d+4]=1,S[d+5]=0,S[d+6]=0,S[d+7]=0}i*32*4,i*4*4,i*8*4,e.queue.writeBuffer(x.mpmParticlesBuf,n*128,y,0,i*32),e.queue.writeBuffer(x.mpmMetaBuf,n*16,b,0,i*4),e.queue.writeBuffer(x.mpmGeomBuf,n*32,S,0,i*8),L=(L+i)%c,R+=i,J=Math.min(c,J+i),C+=i}return e.queue.writeBuffer(x.mpmHeaderBuf,0,new Uint32Array([J>>>0,c>>>0,R>>>0,0])),_},injectBlastAndThermal:function({posM:e,radiusM:t=4,energyJ:n=45e4,peakPressurePa:r=12e5,heatJ:i=8e5,impulseScale:a=.0025}={}){!U&&e&&de.push({posM:[Number(e[0])||0,Number(e[1])||0,Number(e[2])||0],radiusM:Math.max(.4,Number(t)||4),energyJ:Math.max(0,Number(n)||0),peakPressurePa:Math.max(0,Number(r)||0),heatJ:Math.max(0,Number(i)||0),impulseScale:Math.max(0,Number(a)||.0025)})},uploadSolidOccupancy:function(t){if(U||!t)return;let n=Math.min(A.length,t.length);A.set(t.subarray(0,n)),e.queue.writeBuffer(j,0,A),G=!0,W=!0},updateSolidCell:function(t,n,r,i){if(U||t<0||t>=E||n<0||n>=D||r<0||r>=O)return;let a=(r*D+n)*E+t;A[a]=i>>>0,e.queue.writeBuffer(j,a*4,A,a,1),G=!0,W=!0},setFluidProbes:function(t=[]){if(U)return;let n=Array.isArray(t)?t:[];at=Math.min(16,n.length);for(let e=0;e<16;e+=1){let t=e*4;e<at&&n[e]?(M[t+0]=Number(n[e][0])||0,M[t+1]=Number(n[e][1])||0,M[t+2]=Number(n[e][2])||0,M[t+3]=1):(M[t+0]=0,M[t+1]=0,M[t+2]=0,M[t+3]=0)}e.queue.writeBuffer(te,0,M)},getFluidProbes:()=>K.slice(0,at),clearParticles:function({preserveTelemetry:t=!1}={}){if(U)return;if(L=0,J=0,de.length=0,Q=null,st+=1,!t){q+=1,R=0,Y=0,tn=!1,sn=_,cn=101325,rn={...lt},an={...ut},on=w?{...on,reactedMassKg:0,heatReleasedJ:0,gasEvolvedKg:0,combustionPowerW:0}:{ruleCount:0,reactedMassKg:0,heatReleasedJ:0,gasEvolvedKg:0,combustionPowerW:0};try{w?.resetStats?.()}catch{}K=Array.from({length:16},()=>({pressurePa:101325,tempK:_,vel:[0,0,0],smoke:0,openFrac:1,overpressurePa:0}))}let n=new Float32Array(Math.min(c,4096)*32);for(let t=0;t<c;t+=4096){let r=Math.min(4096,c-t);e.queue.writeBuffer(x.mpmParticlesBuf,t*128,n,0,r*32)}e.queue.writeBuffer(x.mpmHeaderBuf,0,new Uint32Array([0,c>>>0,0,0])),e.queue.writeBuffer(x.fluidBufA,0,b),e.queue.writeBuffer(x.fluidBufB,0,b),G&&(W=!0)},step:function(n=1/60,{readTelemetry:r=!1}={}){if(U)return;let i=Math.max(1e-4,Math.min(.033,Number(n)||1/60));(Q=de.length>0?de.shift():null)&&(Y+=1,tn=!0);let a=r&&!X,o=(r||tn)&&!en,s=!!(w&&r&&!nn);ln=r||!!Q;let c={[S.id]:{readTelemetry:a},[C.id]:{readTelemetry:o}};w&&(c[w.id]={readTelemetry:s}),Z.executeStep(i,{readTelemetry:a||o||s||ln,operatorParams:c}).catch(async n=>{await u(e,n)||(ct=String(n?.message||n),console.warn(`[${t}] lawGraph step error:`,ct))}),dt+=1},getTelemetry:function(){return{stepCount:dt,simTimeS:x.simTimeS,totalSpawned:R,activeEstimate:J,totalBlastsInjected:Y,solidWallCoupled:G,lastError:ct,lawGraph:{order:Z.getTopologicalOrder(),...Z.getStats()},mpm:{...rn},fvm:{...an,peakTempK:sn,peakPressurePa:cn},chem:{...on}}},dispose:function(){U||(U=!0,dn())}}}var H=`
const ULG_PI: f32 = 3.14159265359;

fn ulg_srgb_to_linear(c: vec3<f32>) -> vec3<f32> {
  return pow(max(c, vec3<f32>(0.0)), vec3<f32>(2.2));
}

fn ulg_linear_to_srgb(c: vec3<f32>) -> vec3<f32> {
  return pow(max(c, vec3<f32>(0.0)), vec3<f32>(1.0 / 2.2));
}

fn ulg_aces_filmic(x: vec3<f32>) -> vec3<f32> {
  let c = max(x, vec3<f32>(0.0));
  return clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), vec3<f32>(0.0), vec3<f32>(1.0));
}

fn ulg_complex_f0(n_rgb: vec3<f32>, k_rgb: vec3<f32>) -> vec3<f32> {
  let num = (n_rgb - vec3<f32>(1.0)) * (n_rgb - vec3<f32>(1.0)) + k_rgb * k_rgb;
  let den = (n_rgb + vec3<f32>(1.0)) * (n_rgb + vec3<f32>(1.0)) + k_rgb * k_rgb;
  return clamp(num / max(den, vec3<f32>(1e-5)), vec3<f32>(0.02), vec3<f32>(0.995));
}

fn ulg_dielectric_f0(ior: f32) -> f32 {
  let n = max(1.0, ior);
  let r = (n - 1.0) / (n + 1.0);
  return clamp(r * r, 0.015, 0.35);
}

fn ulg_fresnel_schlick(cos_theta: f32, f0: vec3<f32>) -> vec3<f32> {
  let x = clamp(1.0 - max(0.0, cos_theta), 0.0, 1.0);
  let x2 = x * x;
  return f0 + (vec3<f32>(1.0) - f0) * (x2 * x2 * x);
}

fn ulg_fresnel_schlick_rough(cos_theta: f32, f0: vec3<f32>, roughness: f32) -> vec3<f32> {
  let x = clamp(1.0 - max(0.0, cos_theta), 0.0, 1.0);
  let x2 = x * x;
  let max_f = max(vec3<f32>(1.0 - clamp(roughness, 0.04, 1.0)), f0);
  return f0 + (max_f - f0) * (x2 * x2 * x);
}

fn ulg_d_ggx(ndh: f32, roughness: f32) -> f32 {
  let r = clamp(roughness, 0.04, 1.0);
  let a = r * r;
  let a2 = a * a;
  let d = ndh * ndh * (a2 - 1.0) + 1.0;
  return a2 / max(ULG_PI * d * d, 1e-5);
}

fn ulg_v_smith_ggx(ndv: f32, ndl: f32, roughness: f32) -> f32 {
  let r = clamp(roughness, 0.04, 1.0);
  let a = r * r;
  let a2 = a * a;
  let ggx_v = ndl * sqrt(max(1e-6, ndv * ndv * (1.0 - a2) + a2));
  let ggx_l = ndv * sqrt(max(1e-6, ndl * ndl * (1.0 - a2) + a2));
  return 0.5 / max(ggx_v + ggx_l, 1e-5);
}

// Energy-conserving direct Cook-Torrance GGX + Lambert BRDF in linear light space
fn ulg_pbr_direct(
  n: vec3<f32>,
  v: vec3<f32>,
  l: vec3<f32>,
  albedo_lin: vec3<f32>,
  f0_rgb: vec3<f32>,
  metallic: f32,
  roughness: f32,
  radiance: vec3<f32>
) -> vec3<f32> {
  let ndl = max(0.0, dot(n, l));
  if (ndl <= 0.0) { return vec3<f32>(0.0); }
  let ndv = max(1e-4, dot(n, v));
  let h = normalize(l + v);
  let ndh = max(0.0, dot(n, h));
  let vdh = max(0.0, dot(v, h));

  let F = ulg_fresnel_schlick(vdh, f0_rgb);
  let D = ulg_d_ggx(ndh, roughness);
  let V = ulg_v_smith_ggx(ndv, ndl, roughness);
  let spec = D * V * F;
  let k_d = (vec3<f32>(1.0) - F) * (1.0 - clamp(metallic, 0.0, 1.0));
  let diff = k_d * albedo_lin / ULG_PI;
  return (diff + spec) * radiance * ndl;
}

// Analytic split-sum studio/sky hemisphere IBL (gives true colored conductor reflections & dielectric glazing)
fn ulg_pbr_env_hemi(
  n: vec3<f32>,
  v: vec3<f32>,
  albedo_lin: vec3<f32>,
  f0_rgb: vec3<f32>,
  metallic: f32,
  roughness: f32,
  sky_zen_lin: vec3<f32>,
  sky_hor_lin: vec3<f32>,
  ground_lin: vec3<f32>
) -> vec3<f32> {
  let ndv = max(1e-4, dot(n, v));
  let r_dir = reflect(-v, n);
  let r_up = clamp(r_dir.y, -1.0, 1.0);
  let n_up = clamp(n.y, -1.0, 1.0);

  let env_sharp = select(
    mix(sky_hor_lin, ground_lin, clamp(-r_up * 1.4, 0.0, 1.0)),
    mix(sky_hor_lin, sky_zen_lin, pow(clamp(r_up, 0.0, 1.0), 0.65)),
    r_up >= 0.0
  );
  let env_blur = mix(ground_lin, mix(sky_hor_lin, sky_zen_lin, 0.55), n_up * 0.5 + 0.5);
  let env_spec = mix(env_sharp, env_blur, clamp(roughness * roughness, 0.0, 1.0));

  let F_env = ulg_fresnel_schlick_rough(ndv, f0_rgb, roughness);
  let k_d = (vec3<f32>(1.0) - F_env) * (1.0 - clamp(metallic, 0.0, 1.0));
  let spec_atten = 1.0 - clamp(roughness, 0.04, 1.0) * 0.42;
  return k_d * albedo_lin * env_blur + F_env * env_spec * spec_atten;
}

// First-principles Planck blackbody spectral radiance B(lambda, T) integrated at sRGB
// primary wavelengths (615 nm, 540 nm, 455 nm) with D65 white balance (6500 K -> white),
// gated smoothly at the ~760 K Draper point! Shared across all ULG WebGPU renderers.
fn ulg_planck_emission_lin(temp_k: f32) -> vec3<f32> {
  if (temp_k <= 760.0) { return vec3<f32>(0.0); }
  let t_clamped = clamp(temp_k, 760.0, 6500.0);
  // Exact radiation constant c2 = h*c/k_B = 14387.769 um*K
  let c2 = 14387.769;
  let lam = vec3<f32>(0.615, 0.540, 0.455);
  let lam5 = lam * lam * lam * lam * lam;
  let ex = min(vec3<f32>(70.0), vec3<f32>(c2) / (lam * t_clamped));
  let b_raw = vec3<f32>(1.0) / (lam5 * max(vec3<f32>(1e-6), exp(ex) - vec3<f32>(1.0)));
  // D65 daylight white-balance reference at 6500 K: B(lam, 6500 K) normalized to max channel
  let ex65 = vec3<f32>(c2) / (lam * 6500.0);
  let b65 = vec3<f32>(1.0) / (lam5 * (exp(ex65) - vec3<f32>(1.0)));
  let wb_ref = b65 / max(1e-12, max(b65.r, max(b65.g, b65.b)));
  let wb = b_raw / max(vec3<f32>(1e-12), wb_ref);
  let max_c = max(1e-20, max(wb.r, max(wb.g, wb.b)));
  let chrom = wb / max_c;
  let ramp = smoothstep(760.0, 1140.0, t_clamped);
  let sb = pow(t_clamped / 1200.0, 3.2);
  return chrom * (ramp * sb * 1.45);
}

// Kirchhoff's Law of Thermal Radiation: visible emissivity scales with visible absorptivity (1 - transmission).
// Opaque metals & ceramics (trans = 0) radiate full Planck incandescence; transparent wide-bandgap
// dielectrics (H2O, condensing rain, aqueous salts, crystal glass) emit near-zero visible glow!
fn ulg_kirchhoff_emissivity(transmission: f32) -> f32 {
  return pow(clamp(1.0 - transmission, 0.0, 1.0), 3.0);
}

fn ulg_thermal_emission_lin(temp_k: f32, transmission: f32) -> vec3<f32> {
  return ulg_planck_emission_lin(temp_k) * ulg_kirchhoff_emissivity(transmission);
}

// Physical glowing-body blackbody point light evaluator (Cook-Torrance GGX + surface-area luminosity
// + inverse-square distance attenuation + translucent dielectric subsurface wrap).
fn ulg_pbr_blackbody_point_light(
  world_pos: vec3<f32>,
  n: vec3<f32>,
  v: vec3<f32>,
  light_pos: vec3<f32>,
  light_radius: f32,
  light_temp_k: f32,
  albedo_lin: vec3<f32>,
  f0_rgb: vec3<f32>,
  metallic: f32,
  roughness: f32,
  transmission: f32
) -> vec3<f32> {
  if (light_radius <= 0.0 || light_temp_k <= 760.0) { return vec3<f32>(0.0); }
  let em_rad = ulg_planck_emission_lin(light_temp_k);
  let to_l = light_pos - world_pos;
  let dist_c = length(to_l);
  let d_eff = max(0.25, dist_c - light_radius * 0.65);
  let l_dir = to_l / max(1e-4, dist_c);
  let r_norm = light_radius / 1.6;
  let area_scale = clamp(r_norm * r_norm, 0.25, 3.6);
  let point_atten = (14.5 * area_scale) / (1.0 + 0.28 * d_eff * d_eff);
  let rad = em_rad * point_atten;
  var contrib = ulg_pbr_direct(n, v, l_dir, albedo_lin, f0_rgb, metallic, roughness, rad);
  if (transmission > 0.05) {
    let wrap = clamp(dot(n, l_dir) * 0.45 + 0.55, 0.0, 1.0);
    contrib = contrib + albedo_lin * transmission * rad * wrap * 0.14;
  }
  return contrib;
}

// Inverse-square volumetric Mie scattering of glowing-body Planck point light in steam/plumes/nebulae.
fn ulg_volumetric_blackbody_scatter(
  world_pos: vec3<f32>,
  light_pos: vec3<f32>,
  light_radius: f32,
  light_temp_k: f32,
  scatter_albedo: vec3<f32>
) -> vec3<f32> {
  if (light_radius <= 0.0 || light_temp_k <= 760.0) { return vec3<f32>(0.0); }
  let d_eff = max(0.35, length(light_pos - world_pos) - light_radius * 0.5);
  let r_norm = light_radius / 1.6;
  let area_s = clamp(r_norm * r_norm, 0.25, 3.6);
  let sp_rad = ulg_planck_emission_lin(light_temp_k) * ((3.6 * area_s) / (1.0 + 0.22 * d_eff * d_eff));
  return scatter_albedo * sp_rad;
}
`;function U({asymmetry:e=.34,seedOffset:t=.7}={}){let n=Math.max(0,Math.min(.6,Number(e)||.34)),r=Number.isFinite(Number(t))?Number(t):.7,i=(1+Math.sqrt(5))*.5,a=[[-1,i,0],[1,i,0],[-1,-i,0],[1,-i,0],[0,-1,i],[0,1,i],[0,-1,-i],[0,1,-i],[i,0,-1],[i,0,1],[-i,0,-1],[-i,0,1]].map(([e,t,i],a)=>{let o=Math.hypot(e,t,i)||1,s=1-n*.47+n*(Math.sin(a*4.17+r)*.5+.5);return[e/o*s*1.12,t/o*s*.92,i/o*s*1.06]}),o=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]],s=[],c=[];for(let e=0;e<o.length;e+=1){let[t,n,r]=o[e],i=a[t],l=a[n],u=a[r],d=l[0]-i[0],f=l[1]-i[1],p=l[2]-i[2],m=u[0]-i[0],h=u[1]-i[1],g=u[2]-i[2],_=f*g-p*h,v=p*m-d*g,y=d*h-f*m;if(_*(i[0]+l[0]+u[0])+v*(i[1]+l[1]+u[1])+y*(i[2]+l[2]+u[2])<0){let e=l;l=u,u=e,_=-_,v=-v,y=-y}let b=Math.hypot(_,v,y)||1;_/=b,v/=b,y/=b;let x=e*3;s.push(i[0],i[1],i[2],_,v,y),s.push(l[0],l[1],l[2],_,v,y),s.push(u[0],u[1],u[2],_,v,y),c.push(x,x+1,x+2)}return{vertices:new Float32Array(s),indices:new Uint16Array(c),vertexCount:o.length*3,triangleCount:o.length}}function W({pixels:e,width:t,height:n,mipLevelCount:r,sampleCount:i=64}={}){let a=Math.max(1,Math.round(Number(t)||0)),o=Math.max(1,Math.round(Number(n)||0)),s=Math.max(1,Math.round(Number(r)||1)),c=Math.max(1,Math.round(Number(i)||1)),l=new Float32Array(a*o*3);for(let t=0;t<a*o;t+=1)l[t*3+0]=((e[t*4+0]||0)/255)**2.2,l[t*3+1]=((e[t*4+1]||0)/255)**2.2,l[t*3+2]=((e[t*4+2]||0)/255)**2.2;let u=(e,t,n)=>{let r=e*a-.5,i=Math.min(Math.max(t*o-.5,0),o-1),s=Math.floor(r),c=Math.floor(i),u=r-s,d=i-c,f=(s%a+a)%a,p=(f+1)%a,m=Math.min(Math.max(c,0),o-1),h=Math.min(m+1,o-1);for(let e=0;e<3;e+=1){let t=l[(m*a+f)*3+e]*(1-u)+l[(m*a+p)*3+e]*u,r=l[(h*a+f)*3+e]*(1-u)+l[(h*a+p)*3+e]*u;n[e]=t*(1-d)+r*d}},d=[],f=a,p=o,m=[0,0,0];for(let t=0;t<s;t+=1){let n=new Uint8ClampedArray(f*p*4);if(t===0)for(let t=0;t<f*p;t+=1)n[t*4+0]=e[t*4+0],n[t*4+1]=e[t*4+1],n[t*4+2]=e[t*4+2],n[t*4+3]=255;else{let e=t/Math.max(1,s-1),r=e*e,i=new Float32Array(c*3);for(let e=0;e<c;e+=1){let t=(e+.5)/c,n=e;n=(n<<16|n>>>16)>>>0,n=((n&0x55555555)<<1|(n&0xaaaaaaaa)>>>1)>>>0,n=((n&858993459)<<2|(n&0xcccccccc)>>>2)>>>0,n=((n&0xf0f0f0f)<<4|(n&0xf0f0f0f0)>>>4)>>>0,n=((n&0xff00ff)<<8|(n&0xff00ff00)>>>8)>>>0;let a=n*23283064365386963e-26,o=2*Math.PI*t,s=Math.sqrt((1-a)/(1+(r*r-1)*a)),l=Math.sqrt(Math.max(0,1-s*s));i[e*3+0]=Math.cos(o)*l,i[e*3+1]=Math.sin(o)*l,i[e*3+2]=s}for(let e=0;e<p;e+=1){let t=(e+.5)/p*Math.PI,r=Math.cos(t),a=Math.sin(t);for(let t=0;t<f;t+=1){let o=((t+.5)/f-.5)*2*Math.PI,s=Math.cos(o)*a,l=Math.sin(o)*a,d=Math.abs(r)<.999,p=+!d,h=+!!d,g=h*l-0*r,_=0*s-p*l,v=p*r-h*s,y=Math.hypot(g,_,v)||1;g/=y,_/=y,v/=y;let b=r*v-l*_,x=l*g-s*v,S=s*_-r*g,C=0,w=0,T=0,E=0;for(let e=0;e<c;e+=1){let t=i[e*3+0]*g+i[e*3+1]*b+i[e*3+2]*s,n=i[e*3+0]*_+i[e*3+1]*x+i[e*3+2]*r,a=i[e*3+0]*v+i[e*3+1]*S+i[e*3+2]*l,o=s*t+r*n+l*a,c=2*o*t-s,d=2*o*n-r,f=2*o*a-l,p=s*c+r*d+l*f;p<=0||(u(Math.atan2(f,c)*.15915494+.5,Math.acos(Math.min(Math.max(d,-1),1))*.31830989,m),C+=m[0]*p,w+=m[1]*p,T+=m[2]*p,E+=p)}let D=E>0?1/E:0,O=(e*f+t)*4;n[O+0]=Math.round(Math.min(Math.max(C*D,0),1)**(1/2.2)*255),n[O+1]=Math.round(Math.min(Math.max(w*D,0),1)**(1/2.2)*255),n[O+2]=Math.round(Math.min(Math.max(T*D,0),1)**(1/2.2)*255),n[O+3]=255}}}d.push({width:f,height:p,pixels:n}),f=Math.max(1,f>>1),p=Math.max(1,p>>1)}return d}var G=-6.42,at=-6.12,ot=.15,K=Object.freeze([`vis`,`jwst`,`ir`,`uv`,`xray`,`radio`,`cmb`]),q=Object.freeze({vis:Object.freeze({key:`vis`,min:G,max:at,active:!1,shortLabel:`VIS`,buttonLabel:`👁 Visible`,label:`👁 Human Visible (380–750 nm)`}),jwst:Object.freeze({key:`jwst`,min:-6,max:-4.7,active:!0,shortLabel:`JWST IR`,buttonLabel:`🔭 JWST IR`,label:`🔭 JWST NIRCam / MIRI IR (1–20 μm)`}),ir:Object.freeze({key:`ir`,min:-5.45,max:-4.6,active:!0,shortLabel:`Thermal IR`,buttonLabel:`🔥 Thermal IR`,label:`🔥 Thermal IR (3.5–25 μm)`}),uv:Object.freeze({key:`uv`,min:-7.9,max:-6.5,active:!0,shortLabel:`UV`,buttonLabel:`⚡ UV / Aurora`,label:`⚡ UV / Aurora (12–320 nm)`}),xray:Object.freeze({key:`xray`,min:-12,max:-8.2,active:!0,shortLabel:`X-Ray / γ`,buttonLabel:`☢️ X-Ray / γ`,label:`☢️ X-Ray / Gamma (1 pm–6 nm)`}),radio:Object.freeze({key:`radio`,min:-1.1,max:.8,active:!0,shortLabel:`21cm Radio`,buttonLabel:`📡 21cm Radio`,label:`📡 21 cm Radio / Synchrotron (8 cm–6 m)`}),cmb:Object.freeze({key:`cmb`,min:-3.2,max:-2,active:!0,shortLabel:`CMB μW`,buttonLabel:`🌌 CMB μW`,label:`🌌 CMB / mm Microwave (0.6–10 mm)`})});function st(){return{log10LambdaMin:G,log10LambdaMax:at,active:!1,gain:1,preset:`vis`}}function J(e,t,{active:n=null,preset:r=`custom`,gain:i=1}={}){let a=Number(e),o=Number(t),s=Number.isFinite(a)?Math.max(-13,Math.min(.85,a)):G,c=Number.isFinite(o)?Math.max(s+ot,Math.min(1,o)):at;Number.isFinite(s)&&Number.isFinite(c)||(s=G,c=at);let l=Math.abs(s- -6.42)<.08&&Math.abs(c- -6.12)<.08,u=n===null?!l:!!n,d=u?String(r||`custom`):`vis`;if(u&&d===`custom`)for(let e of K){let t=q[e];if(t.active&&Math.abs(s-t.min)<.04&&Math.abs(c-t.max)<.04){d=e;break}}let f=Number(i);return{log10LambdaMin:s,log10LambdaMax:c,active:u,gain:Number.isFinite(f)?Math.max(.2,Math.min(4,f)):1,preset:d}}function ct(e,{gain:t=1}={}){let n=String(e||``).trim().toLowerCase();if(!Object.prototype.hasOwnProperty.call(q,n))return null;let r=q[n];return J(r.min,r.max,{active:r.active,preset:n,gain:t})}function lt(e=`cam.em_sensor`){let t=String(e||`cam.em_sensor`).trim();return`
fn em_band_weight(log_lam: f32, center: f32, half_w: f32) -> f32 {
  let d = (log_lam - center) / max(0.08, half_w);
  return exp(-(d * d));
}

fn em_planck_response(log_lam: f32, temp_k: f32) -> f32 {
  let t_safe = max(2.7, temp_k);
  // x = h c / (lambda k_B T); log10(h c / k_B) = -1.842006
  let log10_x = clamp(-1.842006 - log_lam - log(t_safe) * 0.43429448, -8.0, 1.86);
  let x = pow(10.0, log10_x);
  // Exact dimensionless Planck spectral brightness B_nu(x) / B_nu(x_peak) = (x^3 / (exp(x) - 1)) / 1.421435:
  //   - Peaks cleanly at 1.0 when x = 2.82144 (exact Wien frequency peak!)
  //   - Falls smoothly as x^2 -> 0 in Rayleigh-Jeans radio (so 2.725 K empty space is pitch-black in 21cm Radio!)
  //   - Falls exponentially as x^3 exp(-x) -> 0 on the Wien short-wavelength side (honest thermal contrast!)
  var rel = 0.0;
  if (x < 0.01) {
    rel = (x * x) / (1.421435 * (1.0 + 0.5 * x));
  } else {
    rel = ((x * x * x) / max(1e-6, exp(x) - 1.0)) / 1.421435;
  }
  return clamp(pow(max(0.0, rel), 0.55) * 1.15, 0.0, 2.4);
}

fn em_channel_at(
  log_lam: f32,
  vis_lum: f32,
  temp_k: f32,
  uv_aur: f32,
  xray_synch: f32,
  radio_hi: f32,
  gamma_511: f32
) -> f32 {
  let w_vis = em_band_weight(log_lam, -6.26, 0.28);
  let w_uv  = em_band_weight(log_lam, -7.25, 0.72);
  let w_xr  = em_band_weight(log_lam, -9.45, 1.25);
  let w_gam = clamp((1.0 - smoothstep(-13.1, -10.8, log_lam)) * 0.65 + em_band_weight(log_lam, -13.35, 0.52) * 0.85, 0.0, 1.65);
  let w_rad = smoothstep(-2.4, -0.6, log_lam);
  let thermal = em_planck_response(log_lam, temp_k);
  return vis_lum * w_vis * 1.15
    + thermal
    + uv_aur * w_uv * 1.65
    + xray_synch * w_xr * 1.85
    + radio_hi * w_rad * 1.75
    + gamma_511 * w_gam * 2.10;
}

fn em_sensor_map_rgb(
  vis_rgb: vec3<f32>,
  temp_k: f32,
  uv_aur: f32,
  xray_synch: f32,
  radio_hi: f32,
  gamma_511: f32
) -> vec3<f32> {
  if (${t}.z < 0.5) {
    return vis_rgb;
  }
  let l_min = min(${t}.x, ${t}.y);
  let l_max = max(l_min + 0.12, max(${t}.x, ${t}.y));
  let gain = max(0.2, ${t}.w);
  let vis_lum = dot(vis_rgb, vec3<f32>(0.2126, 0.7152, 0.0722));
  // Shortest wavelength caret (lambda_min, highest energy) -> Blue/Violet; Mid -> Green; Longest (lambda_max) -> Red
  let l_b = mix(l_min, l_max, 0.17);
  let l_g = mix(l_min, l_max, 0.50);
  let l_r = mix(l_min, l_max, 0.83);
  let sb = em_channel_at(l_b, vis_rgb.b, temp_k, uv_aur, xray_synch, radio_hi, gamma_511);
  let sg = em_channel_at(l_g, vis_rgb.g, temp_k, uv_aur, xray_synch, radio_hi, gamma_511);
  let sr = em_channel_at(l_r, vis_rgb.r, temp_k, uv_aur, xray_synch, radio_hi, gamma_511);
  // Subtle spectral false-color contrast boost when the active window is narrowband
  let base_e = vec3<f32>(sr, sg, sb) * gain;
  let mean_e = (sr + sg + sb) * 0.333333;
  let vivid = mix(vec3<f32>(mean_e), base_e, 1.28);
  return max(vec3<f32>(0.0), vivid) + vec3<f32>(0.003, 0.005, 0.010) * clamp(vis_lum, 0.0, 0.25);
}
`}lt(`cam.em_sensor`);var ut=lt(`fu.em_sensor`),dt=2048,Y=`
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
`,X=`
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
`,en=`
fn dir_to_latlong(d: vec3<f32>) -> vec2<f32> {
  let n = normalize(d);
  let u = atan2(n.z, n.x) * 0.15915494 + 0.5;
  let v = acos(clamp(n.y, -1.0, 1.0)) * 0.31830989;
  return vec2<f32>(u, v);
}
`,tn=`
${Y}
@group(0) @binding(0) var<uniform> fu: FrameUniforms;

@vertex
fn vs_shadow(@location(0) pos: vec3<f32>) -> @builtin(position) vec4<f32> {
  return fu.shadow_view_proj * vec4<f32>(pos, 1.0);
}
`,nn=`
${H}
${Y}
${ut}
${X}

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
`,rn=`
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
`,an=`
${H}
${e}
${Y}
${en}
${ut}
${X}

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
`,on=`
${H}

struct RefractionProjectedPoint {
  uv: vec2<f32>,
  depth: f32,
  valid: f32,
};

struct RefractionWorldPoint {
  world_position: vec3<f32>,
  valid: f32,
};

struct RefractionSurfacePixel {
  pixel: vec2<u32>,
  uv: vec2<f32>,
  valid: f32,
};

struct RefractedPath {
  exit_uv: vec2<f32>,
  path_m: f32,
  valid: f32,
  exit_world: vec3<f32>,
  lateral_displacement_m: f32,
};

fn invalid_refracted_path() -> RefractedPath {
  return RefractedPath(
    vec2<f32>(0.0),
    0.0,
    0.0,
    vec3<f32>(0.0),
    0.0
  );
}

fn refraction_project_world_to_uv(
  world_position: vec3<f32>,
  view_projection: mat4x4<f32>
) -> RefractionProjectedPoint {
  let clip = view_projection * vec4<f32>(world_position, 1.0);
  if (!(clip.w > 1.0e-6)) {
    return RefractionProjectedPoint(vec2<f32>(0.0), 0.0, 0.0);
  }
  let ndc = clip.xyz / clip.w;
  let uv = vec2<f32>(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
  let depth = ndc.z * 0.5 + 0.5;
  let finite = all(uv == uv) && depth == depth
    && all(abs(uv) < vec2<f32>(1.0e20)) && abs(depth) < 1.0e20;
  let inside_view = all(uv >= vec2<f32>(0.001))
    && all(uv <= vec2<f32>(0.999))
    && depth >= 0.0 && depth <= 1.0;
  return RefractionProjectedPoint(
    uv,
    depth,
    select(0.0, 1.0, finite && inside_view)
  );
}

fn refraction_unproject_uv_depth(
  uv: vec2<f32>,
  depth: f32,
  inverse_view_projection: mat4x4<f32>
) -> RefractionWorldPoint {
  let input_valid = all(uv == uv) && depth == depth
    && all(uv >= vec2<f32>(0.0)) && all(uv <= vec2<f32>(1.0))
    && depth >= 0.0 && depth <= 1.0;
  if (!input_valid) {
    return RefractionWorldPoint(vec3<f32>(0.0), 0.0);
  }
  let ndc = vec3<f32>(
    uv.x * 2.0 - 1.0,
    1.0 - uv.y * 2.0,
    depth * 2.0 - 1.0
  );
  let world_h = inverse_view_projection * vec4<f32>(ndc, 1.0);
  if (!(abs(world_h.w) > 1.0e-8)) {
    return RefractionWorldPoint(vec3<f32>(0.0), 0.0);
  }
  let world_position = world_h.xyz / world_h.w;
  let finite = all(world_position == world_position)
    && all(abs(world_position) < vec3<f32>(1.0e20));
  return RefractionWorldPoint(
    world_position,
    select(0.0, 1.0, finite)
  );
}

fn refraction_surface_pixel(
  fragment_position_px: vec2<f32>,
  target_dimensions: vec2<u32>
) -> RefractionSurfacePixel {
  let finite = all(fragment_position_px == fragment_position_px)
    && all(abs(fragment_position_px) < vec2<f32>(1.0e20));
  if (!finite || target_dimensions.x <= 1u || target_dimensions.y <= 1u) {
    return RefractionSurfacePixel(vec2<u32>(0u), vec2<f32>(0.0), 0.0);
  }
  let floored = floor(fragment_position_px);
  let dimensions_f = vec2<f32>(target_dimensions);
  if (any(floored < vec2<f32>(0.0)) || any(floored >= dimensions_f)) {
    return RefractionSurfacePixel(vec2<u32>(0u), vec2<f32>(0.0), 0.0);
  }
  let pixel = vec2<u32>(floored);
  return RefractionSurfacePixel(
    pixel,
    (vec2<f32>(pixel) + vec2<f32>(0.5)) / dimensions_f,
    1.0
  );
}

fn refraction_rear_surface_admitted(
  front_depth: f32,
  back_depth: f32,
  entry_world: vec3<f32>,
  back_world: vec3<f32>,
  outward_normal: vec3<f32>,
  view_direction_to_camera: vec3<f32>,
  max_path_m: f32
) -> f32 {
  let scalar_inputs_finite = front_depth == front_depth
    && back_depth == back_depth
    && max_path_m == max_path_m
    && abs(front_depth) < 1.0e20
    && abs(back_depth) < 1.0e20
    && abs(max_path_m) < 1.0e20;
  let vector_inputs_finite = all(entry_world == entry_world)
    && all(back_world == back_world)
    && all(outward_normal == outward_normal)
    && all(view_direction_to_camera == view_direction_to_camera)
    && all(abs(entry_world) < vec3<f32>(1.0e20))
    && all(abs(back_world) < vec3<f32>(1.0e20))
    && all(abs(outward_normal) < vec3<f32>(1.0e20))
    && all(abs(view_direction_to_camera) < vec3<f32>(1.0e20));
  if (!scalar_inputs_finite || !vector_inputs_finite) {
    return 0.0;
  }
  if (!(front_depth >= 0.0 && front_depth <= 1.0
    && back_depth >= 0.0 && back_depth < 0.999999
    && back_depth > front_depth + 1.0e-7
    && max_path_m > 1.0e-6)) {
    return 0.0;
  }
  let normal_length_squared = dot(outward_normal, outward_normal);
  let view_length_squared = dot(view_direction_to_camera, view_direction_to_camera);
  if (!(normal_length_squared > 1.0e-8 && view_length_squared > 1.0e-8)) {
    return 0.0;
  }
  let normal = outward_normal / sqrt(normal_length_squared);
  let view_direction = view_direction_to_camera / sqrt(view_length_squared);
  if (!(dot(normal, view_direction) > 1.0e-5)) {
    return 0.0;
  }
  let to_back = back_world - entry_world;
  let rear_distance_m = length(to_back);
  let behind_entry = dot(to_back, -view_direction) > 1.0e-6;
  return select(
    0.0,
    1.0,
    rear_distance_m > 1.0e-6 && rear_distance_m <= max_path_m && behind_entry
  );
}

fn refracted_path_to_back_plane(
  entry_world: vec3<f32>,
  back_world: vec3<f32>,
  rear_surface_valid: f32,
  internal_direction: vec3<f32>,
  view_projection: mat4x4<f32>,
  max_path_m: f32
) -> RefractedPath {
  if (!(rear_surface_valid > 0.5)) {
    return invalid_refracted_path();
  }
  let thickness_axis = back_world - entry_world;
  let view_thickness_m = length(thickness_axis);
  if (!(view_thickness_m > 1.0e-6 && max_path_m > 1.0e-6)) {
    return invalid_refracted_path();
  }
  let axis = thickness_axis / view_thickness_m;
  let direction_length_squared = dot(internal_direction, internal_direction);
  if (!(direction_length_squared > 1.0e-8)) {
    return invalid_refracted_path();
  }
  let direction = internal_direction / sqrt(direction_length_squared);
  let axial_rate = dot(direction, axis);
  if (!(axial_rate > 1.0e-4)) {
    return invalid_refracted_path();
  }
  let path_m = view_thickness_m / axial_rate;
  if (!(path_m > 0.0 && path_m <= max_path_m)) {
    return invalid_refracted_path();
  }
  let exit_world = entry_world + direction * path_m;
  let projected = refraction_project_world_to_uv(exit_world, view_projection);
  if (!(projected.valid > 0.5)) {
    return invalid_refracted_path();
  }
  let lateral_displacement_m = length(exit_world - back_world);
  return RefractedPath(
    projected.uv,
    path_m,
    1.0,
    exit_world,
    lateral_displacement_m
  );
}

fn refraction_beer_lambert_transmission_rgb(
  absorption_coefficient_per_m: vec3<f32>,
  path_m: vec3<f32>
) -> vec3<f32> {
  let valid = all(absorption_coefficient_per_m == absorption_coefficient_per_m)
    && all(path_m == path_m)
    && all(absorption_coefficient_per_m >= vec3<f32>(0.0))
    && all(path_m >= vec3<f32>(0.0));
  if (!valid) {
    return vec3<f32>(0.0);
  }
  let optical_depth = min(
    absorption_coefficient_per_m * path_m,
    vec3<f32>(80.0)
  );
  return exp(-optical_depth);
}

fn refraction_beer_lambert_from_extinction_rgb(
  extinction_k: vec3<f32>,
  wavelength_m: vec3<f32>,
  path_m: vec3<f32>
) -> vec3<f32> {
  let valid = all(extinction_k == extinction_k)
    && all(wavelength_m == wavelength_m)
    && all(extinction_k >= vec3<f32>(0.0))
    && all(wavelength_m > vec3<f32>(0.0));
  if (!valid) {
    return vec3<f32>(0.0);
  }
  let absorption_coefficient_per_m = 12.566370614359172
    * extinction_k / wavelength_m;
  return refraction_beer_lambert_transmission_rgb(
    absorption_coefficient_per_m,
    path_m
  );
}

struct RefractionBilinearFootprint {
  p00: vec2<i32>,
  p10: vec2<i32>,
  p01: vec2<i32>,
  p11: vec2<i32>,
  weights: vec4<f32>,
};

fn refraction_linear_eye_depth(
  depth_01: f32,
  inverse_view_projection: mat4x4<f32>
) -> f32 {
  let persp_z = inverse_view_projection[2].w;
  if (abs(persp_z) <= 1.0e-7) {
    // Orthographic / identity VP fallback preserves raw NDC depth comparison.
    return depth_01;
  }
  if (depth_01 >= 0.999999) {
    return 1.0e12;
  }
  let ndc_z = depth_01 * 2.0 - 1.0;
  let inv_z = ndc_z * persp_z + inverse_view_projection[3].w;
  return select(1.0e12, 1.0 / inv_z, inv_z > 1.0e-9);
}

fn refraction_opaque_depth_is_behind(
  opaque_depth: f32,
  surface_front_depth: f32,
  epsilon: f32
) -> f32 {
  let finite = opaque_depth == opaque_depth
    && surface_front_depth == surface_front_depth
    && epsilon == epsilon
    && abs(opaque_depth) < 1.0e20
    && abs(surface_front_depth) < 1.0e20
    && epsilon >= 0.0;
  if (!finite) {
    return 0.0;
  }
  return select(0.0, 1.0, opaque_depth >= surface_front_depth - epsilon);
}

fn refraction_bilinear_footprint(
  uv: vec2<f32>,
  dimensions: vec2<u32>
) -> RefractionBilinearFootprint {
  let dims_i = max(vec2<i32>(dimensions), vec2<i32>(1));
  let max_coord = dims_i - vec2<i32>(1);
  let uv_c = clamp(uv, vec2<f32>(0.0), vec2<f32>(1.0));
  let texel_f = uv_c * vec2<f32>(dims_i) - vec2<f32>(0.5);
  let base_f = floor(texel_f);
  let base = vec2<i32>(base_f);
  let frac = clamp(texel_f - base_f, vec2<f32>(0.0), vec2<f32>(1.0));
  let p00 = clamp(base, vec2<i32>(0), max_coord);
  let p10 = clamp(base + vec2<i32>(1, 0), vec2<i32>(0), max_coord);
  let p01 = clamp(base + vec2<i32>(0, 1), vec2<i32>(0), max_coord);
  let p11 = clamp(base + vec2<i32>(1, 1), vec2<i32>(0), max_coord);
  let w00 = (1.0 - frac.x) * (1.0 - frac.y);
  let w10 = frac.x * (1.0 - frac.y);
  let w01 = (1.0 - frac.x) * frac.y;
  let w11 = frac.x * frac.y;
  return RefractionBilinearFootprint(
    p00, p10, p01, p11,
    vec4<f32>(w00, w10, w01, w11)
  );
}

fn refraction_depth_filtered_weights(
  bilinear_weights: vec4<f32>,
  opaque_depths: vec4<f32>,
  surface_front_depth: f32,
  epsilon: f32
) -> vec4<f32> {
  let mask = vec4<f32>(
    refraction_opaque_depth_is_behind(opaque_depths.x, surface_front_depth, epsilon),
    refraction_opaque_depth_is_behind(opaque_depths.y, surface_front_depth, epsilon),
    refraction_opaque_depth_is_behind(opaque_depths.z, surface_front_depth, epsilon),
    refraction_opaque_depth_is_behind(opaque_depths.w, surface_front_depth, epsilon)
  );
  return max(bilinear_weights, vec4<f32>(0.0)) * mask;
}

${e}
${Y}
${en}
${ut}
${X}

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
`,sn=`
${H}
${e}
${r}
${Y}
${en}
${ut}
${X}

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
`,cn=`
${H}
${c}
${Y}
${ut}
${X}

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

    if (temp_k < ${410 .toFixed(1)} && smoke_acc < 0.08) { continue; }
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
`,Z=`
${Y}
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
`,Q=`
${Y}
@group(0) @binding(0) var<uniform> fu: FrameUniforms;
@vertex
fn vs_occ(@location(0) pos: vec3<f32>) -> @builtin(position) vec4<f32> {
  return fu.view_proj * vec4<f32>(pos, 1.0);
}
@fragment
fn fs_occ() -> @location(0) vec4<f32> {
  return vec4<f32>(0.0);
}
`;function ln(e,t,n,{transparentCanvas:r=!1,enableSky:i=!0,cullClearAir:a=!1,label:o=`ulg-pbr-renderer`}={}){let s=e.createBuffer({label:`${o}-frame-uniform`,size:1536,usage:d.UNIFORM|d.COPY_DST}),l=n.world,u=a?function(e,t,n){let r=e.createBuffer({label:n+`-air-draw`,size:16,usage:d.INDIRECT|d.STORAGE|d.COPY_DST|d.COPY_SRC});e.queue.writeBuffer(r,0,new Uint32Array([3,0,0,0]));let i=e.createShaderModule({label:n+`-air-check`,code:`
${c}
@group(0) @binding(0) var<storage,read> cells: array<UnifiedFluidCell>;
@group(0) @binding(1) var<storage,read_write> args: array<atomic<u32>>;
@compute @workgroup_size(64)
fn check_air(@builtin(global_invocation_id) id: vec3<u32>) {
  if (id.x >= arrayLength(&cells)) { return; }
  let cell = cells[id.x];
  if (cell.prim.y >= 409.99 || cell.cons1.y >= 0.07999) {
    atomicStore(&args[1], 1u);
  }
}`}),a=e.createComputePipeline({layout:`auto`,compute:{module:i,entryPoint:`check_air`}}),o=[t.fluidBufA,t.fluidBufB].map(t=>e.createBindGroup({layout:a.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:t}},{binding:1,resource:{buffer:r}}]}));return{encode(e){e.clearBuffer(r,4,4);let i=e.beginComputePass({label:n+`-air-check`});return i.setPipeline(a),i.setBindGroup(0,o[t.fluidPing]),i.dispatchWorkgroups(Math.ceil(t.grid.cellCount/64)),i.end(),r},dispose:()=>r.destroy()}}(e,l,o):null,f=function(e,t){let n=new Uint8ClampedArray(32768),r=Math.hypot(.55,.72,.42),i=.55/r,a=.72/r,o=.42/r;for(let e=0;e<64;e+=1){let t=(e+.5)/64*Math.PI,r=Math.cos(t),s=Math.sin(t);for(let t=0;t<128;t+=1){let c=((t+.5)/128-.5)*2*Math.PI,l=Math.cos(c)*s,u=Math.sin(c)*s,d,f,p;if(r>=0){let e=r**.55;d=.62*(1-e)+.14*e,f=.76*(1-e)+.34*e,p=.92*(1-e)+.76*e}else{let e=Math.min(1,-r*2.2);d=.42*(1-e)+.16*e,f=.4*(1-e)+.14*e,p=.38*(1-e)+.11*e}let m=Math.max(0,l*i+r*a+u*o),h=m**18*.45+m**180*1.4;d=Math.min(1,d+h*1),f=Math.min(1,f+h*.92),p=Math.min(1,p+h*.75);let g=(e*128+t)*4;n[g+0]=Math.round(d**(1/2.2)*255),n[g+1]=Math.round(f**(1/2.2)*255),n[g+2]=Math.round(p**(1/2.2)*255),n[g+3]=255}}let s=W({pixels:n,width:128,height:64,mipLevelCount:5,sampleCount:32}),c=e.createTexture({label:`${t}-ibl-ggx`,size:[128,64],mipLevelCount:s.length,format:`rgba8unorm`,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});for(let t=0;t<s.length;t+=1){let n=s[t];e.queue.writeTexture({texture:c,mipLevel:t},n.pixels,{bytesPerRow:n.width*4,rowsPerImage:n.height},[n.width,n.height])}let l=e.createSampler({label:`${t}-ibl-sampler`,magFilter:`linear`,minFilter:`linear`,mipmapFilter:`linear`,addressModeU:`repeat`,addressModeV:`clamp-to-edge`});return{tex:c,view:c.createView(),sampler:l}}(e,o),p=e.createTexture({label:`${o}-shadow-map`,size:[dt,dt],format:`depth32float`,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),m=p.createView(),h=e.createSampler({label:`${o}-shadow-sampler`,compare:`less-equal`,magFilter:`linear`,minFilter:`linear`}),g=e.createShaderModule({label:`${o}-shadow`,code:tn}),_=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:`uniform`,hasDynamicOffset:!0,minBindingSize:608}}]}),v=e.createBindGroup({layout:_,entries:[{binding:0,resource:{buffer:s,size:608}}]}),y=e.createRenderPipeline({label:`${o}-shadow-pipe`,layout:e.createPipelineLayout({bindGroupLayouts:[_]}),vertex:{module:g,entryPoint:`vs_shadow`,buffers:[{arrayStride:48,attributes:[{shaderLocation:0,offset:0,format:`float32x3`}]}]},depthStencil:{format:`depth32float`,depthWriteEnabled:!0,depthCompare:`less`},primitive:{topology:`triangle-list`,cullMode:`back`}}),b=e.createShaderModule({label:`${o}-sky`,code:nn}),x=e.createRenderPipeline({label:`${o}-sky-pipe`,layout:e.createPipelineLayout({bindGroupLayouts:[_]}),vertex:{module:b,entryPoint:`vs_sky`},fragment:{module:b,entryPoint:`fs_sky`,targets:[{format:t}]},depthStencil:{format:`depth24plus`,depthWriteEnabled:!1,depthCompare:`always`},primitive:{topology:`triangle-list`}}),S=e.createShaderModule({label:`${o}-solid`,code:an}),C=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:`uniform`,hasDynamicOffset:!0,minBindingSize:608}},{binding:1,visibility:GPUShaderStage.FRAGMENT,buffer:{type:`read-only-storage`}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:`float`}},{binding:3,visibility:GPUShaderStage.FRAGMENT,sampler:{type:`filtering`}},{binding:4,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:`depth`}},{binding:5,visibility:GPUShaderStage.FRAGMENT,sampler:{type:`comparison`}}]}),w=[{arrayStride:48,attributes:[{shaderLocation:0,offset:0,format:`float32x3`},{shaderLocation:1,offset:12,format:`float32x3`},{shaderLocation:2,offset:24,format:`float32x2`},{shaderLocation:3,offset:32,format:`float32x4`}]}],T=e.createRenderPipeline({label:`${o}-solid-pipe`,layout:e.createPipelineLayout({bindGroupLayouts:[C]}),vertex:{module:S,entryPoint:`vs_solid`,buffers:w},fragment:{module:S,entryPoint:`fs_solid`,targets:[{format:t}]},depthStencil:{format:`depth24plus`,depthWriteEnabled:!0,depthCompare:`less`},primitive:{topology:`triangle-list`,cullMode:`back`}}),E=e.createBindGroup({layout:C,entries:[{binding:0,resource:{buffer:s,size:608}},{binding:1,resource:{buffer:l.materialBuf}},{binding:2,resource:f.view},{binding:3,resource:f.sampler},{binding:4,resource:m},{binding:5,resource:h}]}),D=e.createShaderModule({label:`${o}-blit`,code:rn}),O=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:`float`}}]}),k=e.createRenderPipeline({label:`${o}-blit-pipe`,layout:e.createPipelineLayout({bindGroupLayouts:[O]}),vertex:{module:D,entryPoint:`vs_blit`},fragment:{module:D,entryPoint:`fs_blit`,targets:[{format:t}]},primitive:{topology:`triangle-list`}}),A=e.createShaderModule({label:`${o}-tr-refract`,code:on}),j=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:`uniform`,hasDynamicOffset:!0,minBindingSize:608}},{binding:1,visibility:GPUShaderStage.FRAGMENT,buffer:{type:`read-only-storage`}},{binding:2,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:`float`}},{binding:3,visibility:GPUShaderStage.FRAGMENT,sampler:{type:`filtering`}},{binding:4,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:`float`}},{binding:5,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:`depth`}}]}),ee=e.createRenderPipeline({label:`${o}-tr-refract-pipe`,layout:e.createPipelineLayout({bindGroupLayouts:[j]}),vertex:{module:A,entryPoint:`vs_tr`,buffers:w},fragment:{module:A,entryPoint:`fs_tr`,targets:[{format:t,blend:{color:{srcFactor:`src-alpha`,dstFactor:`one-minus-src-alpha`,operation:`add`},alpha:{srcFactor:`one`,dstFactor:`one-minus-src-alpha`,operation:`add`}}}]},primitive:{topology:`triangle-list`,cullMode:`none`}}),M=e.createShaderModule({label:`${o}-occ`,code:Q}),te=e.createRenderPipeline({label:`${o}-occ-pipe`,layout:e.createPipelineLayout({bindGroupLayouts:[_]}),vertex:{module:M,entryPoint:`vs_occ`,buffers:[{arrayStride:12,attributes:[{shaderLocation:0,offset:0,format:`float32x3`}]}]},fragment:{module:M,entryPoint:`fs_occ`,targets:[{format:t,writeMask:0}]},depthStencil:{format:`depth24plus`,depthWriteEnabled:!0,depthCompare:`less`},primitive:{topology:`triangle-list`,cullMode:`none`}}),ne=U({asymmetry:.36,seedOffset:.7}),N=e.createBuffer({label:`${o}-shard-verts`,size:ne.vertices.byteLength,usage:d.VERTEX|d.COPY_DST});e.queue.writeBuffer(N,0,ne.vertices);let P=e.createBuffer({label:`${o}-shard-idx`,size:Math.max(4,ne.indices.byteLength),usage:d.INDEX|d.COPY_DST});e.queue.writeBuffer(P,0,ne.indices);let F=e.createShaderModule({label:`${o}-mpm-shards`,code:sn}),I=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:`uniform`,hasDynamicOffset:!0,minBindingSize:608}},{binding:1,visibility:GPUShaderStage.FRAGMENT,buffer:{type:`read-only-storage`}},{binding:2,visibility:GPUShaderStage.VERTEX,buffer:{type:`read-only-storage`}},{binding:3,visibility:GPUShaderStage.VERTEX,buffer:{type:`read-only-storage`}},{binding:4,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:`float`}},{binding:5,visibility:GPUShaderStage.FRAGMENT,sampler:{type:`filtering`}}]}),re=e.createRenderPipeline({label:`${o}-mpm-shard-pipe`,layout:e.createPipelineLayout({bindGroupLayouts:[I]}),vertex:{module:F,entryPoint:`vs_shard`,buffers:[{arrayStride:24,attributes:[{shaderLocation:0,offset:0,format:`float32x3`},{shaderLocation:1,offset:12,format:`float32x3`}]}]},fragment:{module:F,entryPoint:`fs_shard`,targets:[{format:t}]},depthStencil:{format:`depth24plus`,depthWriteEnabled:!0,depthCompare:`less`},primitive:{topology:`triangle-list`,cullMode:`back`}}),ie=e.createBindGroup({layout:I,entries:[{binding:0,resource:{buffer:s,size:608}},{binding:1,resource:{buffer:l.materialBuf}},{binding:2,resource:{buffer:l.mpmParticlesBuf}},{binding:3,resource:{buffer:l.mpmMetaBuf}},{binding:4,resource:f.view},{binding:5,resource:f.sampler}]}),ae=e.createShaderModule({label:`${o}-vol`,code:cn}),oe=e.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,buffer:{type:`uniform`,hasDynamicOffset:!0,minBindingSize:608}},{binding:1,visibility:GPUShaderStage.FRAGMENT,buffer:{type:`uniform`}},{binding:2,visibility:GPUShaderStage.FRAGMENT,buffer:{type:`read-only-storage`}},{binding:3,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:`depth`}}]}),se=e.createRenderPipeline({label:`${o}-vol-pipe`,layout:e.createPipelineLayout({bindGroupLayouts:[oe]}),vertex:{module:ae,entryPoint:`vs_vol`},fragment:{module:ae,entryPoint:`fs_vol`,targets:[{format:t,blend:{color:{srcFactor:`src-alpha`,dstFactor:`one-minus-src-alpha`,operation:`add`},alpha:{srcFactor:`one`,dstFactor:`one-minus-src-alpha`,operation:`add`}}}]},primitive:{topology:`triangle-list`}}),ce=e.createShaderModule({label:`${o}-line`,code:Z}),le=e.createRenderPipeline({label:`${o}-line-pipe`,layout:e.createPipelineLayout({bindGroupLayouts:[_]}),vertex:{module:ce,entryPoint:`vs_line`,buffers:[{arrayStride:28,attributes:[{shaderLocation:0,offset:0,format:`float32x3`},{shaderLocation:1,offset:12,format:`float32x4`}]}]},fragment:{module:ce,entryPoint:`fs_line`,targets:[{format:t,blend:{color:{srcFactor:`src-alpha`,dstFactor:`one-minus-src-alpha`,operation:`add`},alpha:{srcFactor:`one`,dstFactor:`one-minus-src-alpha`,operation:`add`}}}]},depthStencil:{format:`depth24plus`,depthWriteEnabled:!1,depthCompare:`less-equal`},primitive:{topology:`line-list`}}),L=null,R=null,ue=null,de=null,z=null,B=null,V=0,et=0,tt=null,nt=null,rt=null,it=null,H=new Float32Array(152),ot=!1,K=st();function q(e){if(!e||e===`vis`)return K=st();let t=ct(e,{gain:e===`ir`?.52:.75});return t&&(K=t),K}function J({colorView:a,width:c,height:d,viewProj:p,invViewProj:h,cameraPos:g,timeS:_=0,sunDir:b=[.55,.72,.42],heatmapMode:S=0,cutawayMaxY:C=1e6,fogDensity:w=.0085,volIntensity:D=1,skyZenith:A=[.11,.28,.68],skyHorizon:M=[.62,.76,.92],groundCol:F=[.16,.14,.12],emSensorPreset:I=null,enableShadows:ae=!r,updateShadows:ce=!0,shadowCenter:U=null,shadowExtent:W=44,opaqueMeshes:J=[],translucentMeshes:ct=[],viewmodelMeshes:lt=[],occluderMeshes:ut=[],pointLights:Y=[],lineBuffer:X=null,drawMpm:en=!0,drawVolumetric:tn=!0,viewport:nn=null,clearTarget:rn=!0,uniformSlot:an=0}){if(ot||!Number.isFinite(c)||!Number.isFinite(d)||c<1||d<1)return;let on=Math.floor(c),sn=Math.floor(d),cn=function(e,t,n){let r=Math.floor(t),i=Math.floor(n);if(e==null)return{ok:!0,useVp:!1,vx:0,vy:0,vw:r,vh:i};if(!(Array.isArray(e)||ArrayBuffer.isView(e)&&!(e instanceof BigInt64Array)&&!(e instanceof BigUint64Array)&&!(e instanceof DataView))||e.length!==4)return{ok:!1};let a=e[0],o=e[1],s=e[2],c=e[3];if(typeof a!=`number`||typeof o!=`number`||typeof s!=`number`||typeof c!=`number`||!Number.isFinite(a)||!Number.isFinite(o)||!Number.isFinite(s)||!Number.isFinite(c)||s<=0||c<=0)return{ok:!1};let l=Math.max(0,Math.floor(a)),u=Math.max(0,Math.floor(o)),d=Math.min(r,Math.floor(a+s)),f=Math.min(i,Math.floor(o+c));return d<=l||f<=u?{ok:!1}:{ok:!0,useVp:!0,vx:l,vy:u,vw:d-l,vh:f-u}}(nn,on,sn);if(!cn.ok)return;let{useVp:Z,vx:Q,vy:ln,vw:un,vh:tr}=cn;(function(n,i){let a=Math.max(1,n|0),c=Math.max(1,i|0);if(!(L&&ue&&V===a&&et===c&&(r||z))){try{L?.destroy?.()}catch{}try{ue?.destroy?.()}catch{}try{z?.destroy?.()}catch{}V=a,et=c,L=e.createTexture({label:`${o}-depth`,size:[a,c],format:`depth24plus`,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),R=L.createView(),ue=e.createTexture({label:`${o}-vm-depth`,size:[a,c],format:`depth24plus`,usage:GPUTextureUsage.RENDER_ATTACHMENT}),de=ue.createView(),tt=e.createBindGroup({layout:oe,entries:[{binding:0,resource:{buffer:s,size:608}},{binding:1,resource:{buffer:l.gridHeaderBuf}},{binding:2,resource:{buffer:l.fluidBufA}},{binding:3,resource:R}]}),nt=e.createBindGroup({layout:oe,entries:[{binding:0,resource:{buffer:s,size:608}},{binding:1,resource:{buffer:l.gridHeaderBuf}},{binding:2,resource:{buffer:l.fluidBufB}},{binding:3,resource:R}]}),r||(z=e.createTexture({label:`${o}-scene-color`,size:[a,c],format:t,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),B=z.createView(),rt=e.createBindGroup({layout:O,entries:[{binding:0,resource:B}]}),it=e.createBindGroup({layout:j,entries:[{binding:0,resource:{buffer:s,size:608}},{binding:1,resource:{buffer:l.materialBuf}},{binding:2,resource:f.view},{binding:3,resource:f.sampler},{binding:4,resource:B},{binding:5,resource:R}]}))}})(on,sn),I!==null&&q(I);let nr=function(e){let t=e&&typeof e==`object`?e:st(),n=+!!t.active;return[Number.isFinite(t.log10LambdaMin)?t.log10LambdaMin:G,Number.isFinite(t.log10LambdaMax)?t.log10LambdaMax:at,n,Number.isFinite(t.gain)?Math.max(.2,Math.min(4,t.gain)):1]}(K),rr=(an&1)*768,ir=Math.hypot(b[0],b[1],b[2])||1,ar=b[0]/ir,or=b[1]/ir,sr=b[2]/ir,cr=U?U[0]:Math.round(g[0]/2)*2,lr=U?U[1]:Math.max(8,Math.round(g[1]/2)*2-4),ur=U?U[2]:Math.round(g[2]/2)*2,dr=dn([cr+ar*65,lr+or*65,ur+sr*65],[cr,lr,ur],[0,1,0]),ei=er(function(e,t,n,r,i,a){let o=new Float32Array(16),s=1/Math.max(1e-5,t-e),c=1/Math.max(1e-5,r-n),l=1/1e-5;return o[0]=2*s,o[5]=2*c,o[10]=l,o[12]=-(t+e)*s,o[13]=-(r+n)*c,o[14]=i*l,o[15]=1,o}(-W,W,-W,W,5,160),dr);H.set(p,0),H.set(h,16),H.set(ei,32),H[48]=g[0],H[49]=g[1],H[50]=g[2],H[51]=_,H[52]=ar,H[53]=or,H[54]=sr,H[55]=S,H[56]=A[0],H[57]=A[1],H[58]=A[2],H[59]=C,H[60]=M[0],H[61]=M[1],H[62]=M[2],H[63]=w,H[64]=F[0],H[65]=F[1],H[66]=F[2],H[67]=D,H[68]=on,H[69]=sn,H[70]=.1,H[71]=400,H[72]=nr[0],H[73]=nr[1],H[74]=nr[2],H[75]=nr[3],H[76]=ae&&J.length>0?1:0,H[77]=.0022,H[78]=dt,H[79]=1.25;let ti=Array.isArray(Y)?Y.slice(0,8):[];H[80]=ti.length,H[81]=+!!r,H[82]=0,H[83]=0;for(let e=0;e<8;e+=1){let t=84+e*4,n=116+e*4,r=ti[e];r&&Array.isArray(r.pos)?(H[t+0]=Number(r.pos[0])||0,H[t+1]=Number(r.pos[1])||0,H[t+2]=Number(r.pos[2])||0,H[t+3]=Math.max(.2,Number(r.radius)||2),H[n+0]=Math.max(800,Number(r.tempK)||1400),H[n+1]=Math.max(0,Number(r.intensity??1)),H[n+2]=Math.max(0,Number(r.flicker??.08))):(H[t+0]=0,H[t+1]=0,H[t+2]=0,H[t+3]=0,H[n+0]=0,H[n+1]=0,H[n+2]=0),H[n+3]=0}H[148]=Q,H[149]=ln,H[150]=Q+un,H[151]=ln+tr,e.queue.writeBuffer(s,rr,H);let ni=e.createCommandEncoder({label:`${o}-render`}),ri=e=>{Z&&(e.setViewport(Q,ln,un,tr,0,1),e.setScissorRect(Q,ln,un,tr))};if(ae&&ce&&J.length>0){let e=ni.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:m,depthLoadOp:`clear`,depthStoreOp:`store`,depthClearValue:1}});e.setPipeline(y),e.setBindGroup(0,v,[rr]);for(let t of J)t&&t.vertexBuf&&(e.setVertexBuffer(0,t.vertexBuf),t.indexBuf&&t.indexCount>0?(e.setIndexBuffer(t.indexBuf,t.indexFormat||`uint32`),e.drawIndexed(t.indexCount)):t.vertexCount>0&&e.draw(t.vertexCount));e.end()}let ii=r?{r:0,g:0,b:0,a:0}:{r:M[0]*.6,g:M[1]*.6,b:M[2]*.6,a:1},ai=r?a:B,$=ni.beginRenderPass({colorAttachments:[{view:ai,loadOp:rn?`clear`:`load`,storeOp:`store`,clearValue:ii}],depthStencilAttachment:{view:R,depthLoadOp:rn?`clear`:`load`,depthStoreOp:`store`,depthClearValue:1}});if(ri($),i&&!r&&($.setPipeline(x),$.setBindGroup(0,v,[rr]),$.draw(3)),ut.length>0){$.setPipeline(te),$.setBindGroup(0,v,[rr]);for(let e of ut)!e||!e.vertexBuf||e.vertexCount<=0||($.setVertexBuffer(0,e.vertexBuf),$.draw(e.vertexCount))}if(J.length>0){$.setPipeline(T),$.setBindGroup(0,E,[rr]);for(let e of J)e&&e.vertexBuf&&($.setVertexBuffer(0,e.vertexBuf),e.indexBuf&&e.indexCount>0?($.setIndexBuffer(e.indexBuf,e.indexFormat||`uint32`),$.drawIndexed(e.indexCount)):e.vertexCount>0&&$.draw(e.vertexCount))}let oi=n.getTelemetry(),si=Math.min(l.mpmCapacity,Math.max(0,oi.activeEstimate??oi.totalSpawned??0));if(en&&si>0&&($.setPipeline(re),$.setBindGroup(0,ie,[rr]),$.setVertexBuffer(0,N),$.setIndexBuffer(P,`uint16`),$.drawIndexed(ne.indices.length,si)),X&&X.buffer&&X.vertexCount>0&&($.setPipeline(le),$.setBindGroup(0,v,[rr]),$.setVertexBuffer(0,X.buffer),$.draw(X.vertexCount)),$.end(),!r){let e=ni.beginRenderPass({colorAttachments:[{view:a,loadOp:rn?`clear`:`load`,storeOp:`store`,clearValue:ii}]});if(ri(e),e.setPipeline(k),e.setBindGroup(0,rt),e.draw(3),ct.length>0){e.setPipeline(ee),e.setBindGroup(0,it,[rr]);for(let t of ct)t&&t.vertexBuf&&(e.setVertexBuffer(0,t.vertexBuf),t.indexBuf&&t.indexCount>0?(e.setIndexBuffer(t.indexBuf,t.indexFormat||`uint32`),e.drawIndexed(t.indexCount)):t.vertexCount>0&&e.draw(t.vertexCount))}e.end()}if(tn&&D>.001&&tt&&nt){let e=u?.encode(ni),t=ni.beginRenderPass({colorAttachments:[{view:a,loadOp:`load`,storeOp:`store`}]});ri(t),t.setPipeline(se),t.setBindGroup(0,l.fluidPing===0?tt:nt,[rr]),e?t.drawIndirect(e,0):t.draw(3),t.end()}if(lt.length>0&&de){let e=ni.beginRenderPass({colorAttachments:[{view:a,loadOp:`load`,storeOp:`store`}],depthStencilAttachment:{view:de,depthLoadOp:`clear`,depthStoreOp:`store`,depthClearValue:1}});ri(e),e.setPipeline(T),e.setBindGroup(0,E,[rr]);for(let t of lt)t&&t.vertexBuf&&(e.setVertexBuffer(0,t.vertexBuf),t.indexBuf&&t.indexCount>0?(e.setIndexBuffer(t.indexBuf,t.indexFormat||`uint32`),e.drawIndexed(t.indexCount)):t.vertexCount>0&&e.draw(t.vertexCount));e.end()}e.queue.submit([ni.finish()])}return{renderFrame:J,renderStereoFrame:function({colorView:e,width:t,height:n,left:r,right:i,...a}){if(ot||!Number.isFinite(t)||!Number.isFinite(n)||t<1||n<1)return;let o=Math.floor(t),s=Math.floor(n);if(o<2){J({...a,viewmodelMeshes:r.viewmodelMeshes??a.viewmodelMeshes??[],colorView:e,width:o,height:s,viewProj:r.viewProj,invViewProj:r.invViewProj,cameraPos:r.cameraPos,viewport:null,clearTarget:!0,updateShadows:!0,uniformSlot:0});return}let c=(r.cameraPos[0]+i.cameraPos[0])*.5,l=(r.cameraPos[1]+i.cameraPos[1])*.5,u=(r.cameraPos[2]+i.cameraPos[2])*.5,d=a.shadowCenter||[Math.round(c/2)*2,Math.max(8,Math.round(l/2)*2-4),Math.round(u/2)*2],f=Math.floor(o*.5);J({...a,viewmodelMeshes:r.viewmodelMeshes??a.viewmodelMeshes??[],shadowCenter:d,colorView:e,width:o,height:s,viewProj:r.viewProj,invViewProj:r.invViewProj,cameraPos:r.cameraPos,viewport:[0,0,f,s],clearTarget:!0,updateShadows:!0,uniformSlot:0}),J({...a,viewmodelMeshes:i.viewmodelMeshes??a.viewmodelMeshes??[],shadowCenter:d,colorView:e,width:o,height:s,viewProj:i.viewProj,invViewProj:i.invViewProj,cameraPos:i.cameraPos,viewport:[f,0,o-f,s],clearTarget:!1,updateShadows:!1,uniformSlot:1})},setEmSensorPreset:q,getEmSensorState:()=>({...K}),dispose:function(){ot=!0,u?.dispose();try{s.destroy()}catch{}try{L?.destroy?.()}catch{}try{ue?.destroy?.()}catch{}try{z?.destroy?.()}catch{}L=null,R=null,ue=null,de=null,z=null,B=null,tt=null,nt=null,rt=null,it=null,V=0,et=0;try{p.destroy()}catch{}try{f.tex.destroy()}catch{}try{N.destroy()}catch{}try{P.destroy()}catch{}},frameBuf:s}}function un(e,t,n,r){let i=1/Math.tan(e*.5),a=new Float32Array(16);return a[0]=i/Math.max(1e-4,t),a[5]=i,a[10]=r/(n-r),a[11]=-1,a[14]=r*n/(n-r),a}function dn(e,t,n=[0,1,0]){let r=e[0]-t[0],i=e[1]-t[1],a=e[2]-t[2],o=Math.hypot(r,i,a)||1;r/=o,i/=o,a/=o;let s=n[1]*a-n[2]*i,c=n[2]*r-n[0]*a,l=n[0]*i-n[1]*r,u=Math.hypot(s,c,l)||1;s/=u,c/=u,l/=u;let d=i*l-a*c,f=a*s-r*l,p=r*c-i*s,m=new Float32Array(16);return m[0]=s,m[1]=d,m[2]=r,m[3]=0,m[4]=c,m[5]=f,m[6]=i,m[7]=0,m[8]=l,m[9]=p,m[10]=a,m[11]=0,m[12]=-(s*e[0]+c*e[1]+l*e[2]),m[13]=-(d*e[0]+f*e[1]+p*e[2]),m[14]=-(r*e[0]+i*e[1]+a*e[2]),m[15]=1,m}function er(e,t){let n=new Float32Array(16);for(let r=0;r<4;r+=1){let i=t[r*4+0],a=t[r*4+1],o=t[r*4+2],s=t[r*4+3];n[r*4+0]=e[0]*i+e[4]*a+e[8]*o+e[12]*s,n[r*4+1]=e[1]*i+e[5]*a+e[9]*o+e[13]*s,n[r*4+2]=e[2]*i+e[6]*a+e[10]*o+e[14]*s,n[r*4+3]=e[3]*i+e[7]*a+e[11]*o+e[15]*s}return n}function tr(e){let t=new Float32Array(16),n=e[0],r=e[1],i=e[2],a=e[3],o=e[4],s=e[5],c=e[6],l=e[7],u=e[8],d=e[9],f=e[10],p=e[11],m=e[12],h=e[13],g=e[14],_=e[15],v=n*s-r*o,y=n*c-i*o,b=n*l-a*o,x=r*c-i*s,S=r*l-a*s,C=i*l-a*c,w=u*h-d*m,T=u*g-f*m,E=u*_-p*m,D=d*g-f*h,O=d*_-p*h,k=f*_-p*g,A=v*k-y*O+b*D+x*E-S*T+C*w;return!Number.isFinite(A)||Math.abs(A)<1e-12||(A=1/A,t[0]=(s*k-c*O+l*D)*A,t[1]=(i*O-r*k-a*D)*A,t[2]=(h*C-g*S+_*x)*A,t[3]=(f*S-d*C-p*x)*A,t[4]=(c*E-o*k-l*T)*A,t[5]=(n*k-i*E+a*T)*A,t[6]=(g*b-m*C-_*y)*A,t[7]=(u*C-f*b+p*y)*A,t[8]=(o*O-s*E+l*w)*A,t[9]=(r*E-n*O-a*w)*A,t[10]=(m*S-h*b+_*v)*A,t[11]=(d*b-u*S-p*v)*A,t[12]=(s*T-o*D-c*w)*A,t[13]=(n*D-r*T+i*w)*A,t[14]=(h*y-m*x-g*v)*A,t[15]=(u*x-d*y+f*v)*A),t}export{P as _,un as a,O as c,D as d,I as f,te as g,F as h,er as i,E as l,ne as m,tr as n,it as o,N as p,dn as r,ie as s,ln as t,k as u};