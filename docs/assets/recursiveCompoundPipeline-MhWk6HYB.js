import{n as e}from"./rolldown-runtime-BLXQ4ufn.js";import{$n as oe,Bn as n,Ct as r,Et as i,Hn as a,In as o,Ln as s,Nn as c,Pn as l,Qn as u,St as d,Tt as f,Wn as p,Xn as m,Zn as h,_t as g,bt as _,er as v,gt as y,wt as b,xt as x,yt as S}from"./compressibleMultiphaseFvmGpu-tYoQsKle.js";var C=`ulg.electronic.molecular-hf-webgpu.v1`,w=27.211386245988,T=Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128}),E=`
struct MolVolParams {
  dim: u32,
  atom_count: u32,
  mode: u32, // 0 = total electron density, 1 = HOMO signed orbital, 2 = LUMO signed orbital
  pad0: u32,
  box_half_bohr: f32,
  pad1: f32,
  pad2: f32,
  pad3: f32,
};

// Per-atom orbital envelopes:
//   atoms_pos_zeta: vec4(x, y, z, zeta_s)
//   atoms_weights:  vec4(occ_s_weight, homo_s, lumo_s, Z)
//   atoms_p_homo:   vec4(homo_px, homo_py, homo_pz, occ_p_weight)
//   atoms_p_lumo:   vec4(lumo_px, lumo_py, lumo_pz, zeta_p)
@group(0) @binding(0) var<uniform> params: MolVolParams;
@group(0) @binding(1) var<storage, read> atoms_pos_zeta: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> atoms_weights: array<vec4<f32>>;
// Output dim^3 vec4(pos_amp, neg_amp, core_norm, density)
@group(0) @binding(3) var<storage, read_write> volume_out: array<vec4<f32>>;
@group(0) @binding(4) var<storage, read> atoms_p_homo: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> atoms_p_lumo: array<vec4<f32>>;

@compute @workgroup_size(64)
fn sample_molecular_volume(@builtin(global_invocation_id) id: vec3<u32>) {
  let dim = params.dim;
  let total = dim * dim * dim;
  let idx = id.x;
  if (idx >= total) { return; }
  let ix = idx % dim;
  let iy = (idx / dim) % dim;
  let iz = idx / (dim * dim);
  let fx = ((f32(ix) + 0.5) / f32(dim)) * 2.0 - 1.0;
  let fy = ((f32(iy) + 0.5) / f32(dim)) * 2.0 - 1.0;
  let fz = ((f32(iz) + 0.5) / f32(dim)) * 2.0 - 1.0;
  let p = vec3<f32>(fx, fy, fz) * params.box_half_bohr;

  var rho_tot = 0.0;
  var psi_orb = 0.0;
  var min_r = 1e9;
  for (var a = 0u; a < params.atom_count; a = a + 1u) {
    let az = atoms_pos_zeta[a];
    let aw = atoms_weights[a];
    let ph = atoms_p_homo[a];
    let pl = atoms_p_lumo[a];
    let dvec = p - az.xyz;
    let r = length(dvec);
    min_r = min(min_r, r);
    let phi_s = exp(-az.w * r);
    let zeta_p = max(0.45, pl.w);
    let phi_p = exp(-zeta_p * r);
    // Total electron density combines contracted s + Cartesian p-shell radial envelopes
    rho_tot = rho_tot + aw.x * phi_s * phi_s + ph.w * (r * r) * phi_p * phi_p * 0.45;
    let c_s = select(aw.z, aw.y, params.mode == 1u);
    let c_p = select(pl.xyz, ph.xyz, params.mode == 1u);
    // Genuine Cartesian s + p_x*dx + p_y*dy + p_z*dz signed molecular orbital (nodal planes & pi-lobes!)
    psi_orb = psi_orb + c_s * phi_s + dot(c_p, dvec) * phi_p * 1.15;
  }
  if (params.mode == 0u) {
    let d = clamp(pow(max(0.0, rho_tot * 0.65), 0.72), 0.0, 1.0);
    let bond_glow = clamp(abs(psi_orb) * 0.85, 0.0, 1.0);
    volume_out[idx] = vec4<f32>(
      clamp(d * 0.82 + bond_glow * 0.25, 0.0, 1.0),
      clamp(d * 0.48 + bond_glow * 0.55, 0.0, 1.0),
      clamp(d * 1.05 + bond_glow * 0.35, 0.0, 1.0),
      d
    );
  } else {
    let pos_a = clamp(max(0.0, psi_orb), 0.0, 1.0);
    let neg_a = clamp(max(0.0, -psi_orb), 0.0, 1.0);
    let d = clamp(abs(psi_orb), 0.0, 1.0);
    volume_out[idx] = vec4<f32>(pos_a, neg_a, clamp(min_r / max(params.box_half_bohr, 1.0), 0.0, 1.0), d);
  }
}
`;function D(e,t){if(!Array.isArray(e)||e.length===0)throw TypeError(`${t} requires non-empty atoms array`);return e.map((e,n)=>{if(!e||typeof e!=`object`)throw TypeError(`${t}: atoms[${n}] must be an object`);let r=e.Z;if(typeof r!=`number`||!Number.isFinite(r)||!Number.isInteger(r)||r<1||r>118)throw RangeError(`${t}: atoms[${n}].Z must be a finite integer in [1, 118] (got ${r})`);let i=Array.isArray(e.position)?e.position:[e.x??0,e.y??0,e.z??0];if(i.length!==3)throw RangeError(`${t}: atoms[${n}] position must have 3 coordinates`);let a=Number(i[0]),o=Number(i[1]),s=Number(i[2]);if(!Number.isFinite(a)||!Number.isFinite(o)||!Number.isFinite(s))throw RangeError(`${t}: atoms[${n}] has non-finite coordinates`);return{Z:r,x:a,y:o,z:s,position:[a,o,s]}})}function O(e,t=`auto`){let n=String(t||`auto`).trim().toLowerCase();if(n===`valence-sto3g`||n===`ecp-sto3g`||e.some(e=>e.Z>18))return`valence-sto3g`;if(n===`auto`){let t=0;for(let n of e)t+=n.Z<=2?1:n.Z<=10?5:9;return t>28?`valence-sto3g`:`sto-3g`}return n}async function k(e,t,{maxScf:r=35,tol:i=1e-5,damping:s=.35,volDim:c=24,volumeMode:l=0,basisName:u=`auto`,charge:d=0,sampleVolume:f=!0,initialP:m=null,moonlabHamiltonian:h=null}={}){if(h&&typeof h==`object`)return j(t,h,{charge:d,basisName:u});if(!e||typeof e.createBuffer!=`function`)throw TypeError(`solveMoleculeRhfWebGpu requires a live WebGPU GPUDevice`);if(typeof r!=`number`||!Number.isFinite(r)||!Number.isInteger(r)||r<=0)throw RangeError(`solveMoleculeRhfWebGpu requires positive integer maxScf (got ${r})`);if(typeof i!=`number`||!Number.isFinite(i)||!(i>0))throw RangeError(`solveMoleculeRhfWebGpu requires finite tol > 0 (got ${i})`);if(typeof s!=`number`||!Number.isFinite(s)||s<0||s>=1)throw RangeError(`solveMoleculeRhfWebGpu requires damping in [0, 1) (got ${s})`);if(f&&(typeof c!=`number`||!Number.isInteger(c)||c<1||c>256))throw RangeError(`solveMoleculeRhfWebGpu requires integer volDim in [1, 256] (got ${c})`);let g=D(t,`solveMoleculeRhfWebGpu`),v=O(g,u),{basis:y,n:b,nElectrons:x,effCharges:k,S:A,Hcore:M,eri:N,idx:P,nuclearRepulsion:F}=S(g,d,v),I=Array.isArray(k)&&k.length===g.length?k:g.map(e=>e.Z),L=x,ee=Math.max(1,Math.min(b,Math.floor(L/2))),te=new Float32Array(b*b),ne=new Float64Array(b*b);for(let e=0;e<b;e+=1)for(let t=0;t<b;t+=1)te[e*b+t]=A[e][t],ne[e*b+t]=M[e][t];let R=m&&m.length===b*b?new Float64Array(m):new Float64Array(b*b),z=0,re=new Float32Array(b),ie=new Float32Array(b*b),B=0;for(let t=0;t<r;t+=1){B=t+1;let r=new Float64Array(b*b);for(let e=0;e<b;e+=1)for(let t=0;t<b;t+=1){let n=0;for(let r=0;r<b;r+=1)for(let i=0;i<b;i+=1){let a=R[r*b+i];a!==0&&(n+=a*(N[P(e,t,r,i)]-.5*N[P(e,i,r,t)]))}r[e*b+t]=ne[e*b+t]+n}let a=Float32Array.from(r),o=await n(e,{fockMatrices:a,overlapMatrices:te,n:b,batchCount:1,maxSweeps:28,tolerance:1e-6});re=o.eigenvalues,ie=o.eigenvectors;let c=new Float64Array(b*b);for(let e=0;e<b;e+=1)for(let t=0;t<b;t+=1){let n=0;for(let r=0;r<Math.min(ee,b);r+=1)n+=2*ie[e*b+r]*ie[t*b+r];c[e*b+t]=(1-s)*n+s*R[e*b+t]}let l=0;for(let e=0;e<b*b;e+=1)l+=.5*c[e]*(ne[e]+r[e]);let u=l+F;if(R=c,t>1&&Math.abs(u-z)<i){z=u;break}z=u}let ae=Math.max(0,Math.min(b-1,ee-1)),oe=Math.min(b-1,ee),se=re[ae],ce=ee<b?re[oe]:se+.4,le=Math.max(.1,(ce-se)*w),V=new Float64Array(g.length);for(let e=0;e<g.length;e+=1)V[e]=I[e];for(let e=0;e<b;e+=1){let t=0;for(let n=0;n<b;n+=1)t+=R[e*b+n]*A[n][e];let n=y[e].atomIndex??0;n<V.length&&(V[n]-=t)}let H=0,U=0,ue=0;for(let e=0;e<g.length;e+=1)H+=V[e]*g[e].x,U+=V[e]*g[e].y,ue+=V[e]*g[e].z;let de=2.541746,et=Object.freeze([H*de,U*de,ue*de]),tt=Math.hypot(et[0],et[1],et[2]),{bondOrderMatrix:nt,bonds:rt}=_(R,A,y,g,b);if(!f)return Object.freeze({schema:C,backend:`webgpu`,basisUsed:v,basisCount:b,electronCount:L,atoms:Object.freeze(g.map(e=>Object.freeze({Z:e.Z,x:e.x,y:e.y,z:e.z}))),scfIterations:B,totalEnergyHa:z,nuclearRepulsionHa:F,homoEnergyHa:se,lumoEnergyHa:ce,homoLumoGapEv:le,dipoleDebye:tt,dipoleVecDebye:et,mullikenCharges:Array.from(V),bonds:Object.freeze(rt),bondOrderMatrix:nt,densityMatrix:R,accuracyTier:o.TIER_2_REPRESENTATIVE_EFFECTIVE,usesMoonlabHamiltonianOutput:!1,provenance:Object.freeze({status:`webgpu-derived`,usesMoonlabHamiltonianOutput:!1,scientificValidation:!1,solver:v===`valence-sto3g`?`gpumath-rhf-lowdin-valence-sto3g`:`gpumath-rhf-lowdin-sto3g`})});let it=[a(0,`uniform`),a(1,`read-only-storage`),a(2,`read-only-storage`),a(3,`storage`),a(4,`read-only-storage`),a(5,`read-only-storage`)],at=p(e,{cacheKey:`ulg-mol-hf-volume.v2`,label:`ulg-mol-hf-volume`,code:E,entryPoint:`sample_molecular_volume`,bindings:it}),W=new Float32Array(g.length*4),G=new Float32Array(g.length*4),ot=new Float32Array(g.length*4),st=new Float32Array(g.length*4),ct=1.5;for(let e=0;e<g.length;e+=1){let t=g[e];ct=Math.max(ct,Math.hypot(t.x,t.y,t.z)+2.5);let n=Math.max(.85,Math.min(2.6,.9+.14*Math.sqrt(t.Z)));W[e*4+0]=t.x,W[e*4+1]=t.y,W[e*4+2]=t.z,W[e*4+3]=n;let r=0,i=0,a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0;for(let t=0;t<b;t+=1){if((y[t].atomIndex??0)!==e)continue;let n=y[t].lmn||[0,0,0],p=(n[0]||0)+(n[1]||0)+(n[2]||0),m=ie[t*b+ae],h=ie[t*b+oe],g=Math.max(0,R[t*b+t]);p===0?(r+=m,i+=h,a+=g):p===1?(o+=g,n[0]===1?(s+=m,u+=h):n[1]===1?(c+=m,d+=h):n[2]===1&&(l+=m,f+=h)):o+=g*.5}G[e*4+0]=Math.max(.25,a),G[e*4+1]=r,G[e*4+2]=i,G[e*4+3]=t.Z,ot[e*4+0]=s,ot[e*4+1]=c,ot[e*4+2]=l,ot[e*4+3]=o,st[e*4+0]=u,st[e*4+1]=d,st[e*4+2]=f,st[e*4+3]=Math.max(.55,n*.78)}let lt=c**3,ut=new ArrayBuffer(32);new Uint32Array(ut,0,4).set([c,g.length,l,0]),new Float32Array(ut,16,4).set([ct,0,0,0]);let dt=[],K=t=>{let n=e.createBuffer(t);return dt.push(n),n};try{let t=K({size:32,usage:T.UNIFORM|T.COPY_DST});e.queue.writeBuffer(t,0,ut);let n=K({size:Math.max(16,W.byteLength),usage:T.STORAGE|T.COPY_DST});e.queue.writeBuffer(n,0,W);let r=K({size:Math.max(16,G.byteLength),usage:T.STORAGE|T.COPY_DST});e.queue.writeBuffer(r,0,G);let i=K({size:Math.max(16,ot.byteLength),usage:T.STORAGE|T.COPY_DST});e.queue.writeBuffer(i,0,ot);let a=K({size:Math.max(16,st.byteLength),usage:T.STORAGE|T.COPY_DST});e.queue.writeBuffer(a,0,st);let s=K({size:lt*16,usage:T.STORAGE|T.COPY_SRC}),l=K({size:lt*16,usage:T.MAP_READ|T.COPY_DST}),u=e.createBindGroup({layout:at.bindGroupLayout,entries:[t,n,r,s,i,a].map((e,t)=>({binding:t,resource:{buffer:e}}))}),d=e.createCommandEncoder({label:`ulg-mol-hf-volume`}),f=d.beginComputePass({label:`ulg-mol-hf-volume-pass`});f.setPipeline(at.pipeline),f.setBindGroup(0,u),f.dispatchWorkgroups(Math.ceil(lt/64)),f.end(),d.copyBufferToBuffer(s,0,l,0,lt*16),e.queue.submit([d.finish()]),await l.mapAsync(T.MAP_READ);let p=new Float32Array(l.getMappedRange().slice(0,lt*16));return l.unmap(),Object.freeze({schema:C,backend:`webgpu`,basisUsed:v,basisCount:b,electronCount:L,atoms:Object.freeze(g.map(e=>Object.freeze({Z:e.Z,x:e.x,y:e.y,z:e.z}))),scfIterations:B,totalEnergyHa:z,nuclearRepulsionHa:F,homoEnergyHa:se,lumoEnergyHa:ce,homoLumoGapEv:le,dipoleDebye:tt,dipoleVecDebye:et,mullikenCharges:Array.from(V),bonds:Object.freeze(rt),bondOrderMatrix:nt,orbitalEnergiesHa:Array.from(re),volDim:c,boxHalfBohr:ct,volumeData:p,atomOrbitalParams:Object.freeze({posZeta:new Float32Array(W),weights:new Float32Array(G),pHomo:new Float32Array(ot),pLumo:new Float32Array(st),boxHalfBohr:ct,homoIdx:ae,lumoIdx:oe}),accuracyTier:o.TIER_2_REPRESENTATIVE_EFFECTIVE,usesMoonlabHamiltonianOutput:!1,provenance:Object.freeze({status:`webgpu-derived`,usesMoonlabHamiltonianOutput:!1,scientificValidation:!1,solver:v===`valence-sto3g`?`gpumath-rhf-lowdin-valence-sto3g`:`gpumath-rhf-lowdin-sto3g`})})}finally{for(let e of dt)e.destroy()}}function A(e,t){let n=Float64Array.from(t),r=new Float64Array(e*e);for(let t=0;t<e;t+=1)r[t*e+t]=1;for(let t=0;t<60;t+=1){let t=0;for(let r=0;r<e;r+=1)for(let i=r+1;i<e;i+=1){let a=n[r*e+i];t+=a*a}if(Math.sqrt(2*t)<1e-13)break;for(let t=0;t<e;t+=1)for(let i=t+1;i<e;i+=1){let a=n[t*e+i];if(Math.abs(a)<1e-15)continue;let o=n[t*e+t],s=n[i*e+i],c=(s-o)/(2*a),l=c>=0?1/(c+Math.sqrt(1+c*c)):-1/(-c+Math.sqrt(1+c*c)),u=1/Math.sqrt(1+l*l),d=l*u;n[t*e+t]=o-l*a,n[i*e+i]=s+l*a,n[t*e+i]=0,n[i*e+t]=0;for(let r=0;r<e;r+=1){if(r===t||r===i)continue;let a=n[r*e+t],o=n[r*e+i],s=u*a-d*o,c=d*a+u*o;n[r*e+t]=s,n[t*e+r]=s,n[r*e+i]=c,n[i*e+r]=c}for(let n=0;n<e;n+=1){let a=r[n*e+t],o=r[n*e+i];r[n*e+t]=u*a-d*o,r[n*e+i]=d*a+u*o}}}let i=new Float64Array(e);for(let t=0;t<e;t+=1)i[t]=n[t*e+t];let a=Array.from({length:e},(e,t)=>t).sort((e,t)=>i[e]-i[t]),o=new Float64Array(e),s=new Float64Array(e*e);for(let t=0;t<e;t+=1){let n=a[t];o[t]=i[n];for(let i=0;i<e;i+=1)s[i*e+t]=r[i*e+n]}return{eigenvalues:o,eigenvectors:s}}function j(e,t,{charge:n=0,basisName:r=null}={}){if(!t||typeof t!=`object`)throw TypeError(`solveMoleculeWithMoonlabHamiltonian requires a MoonLab v1.4.0 Hamiltonian object`);let i=D(e,`solveMoleculeWithMoonlabHamiltonian`),a=Math.max(1,i.reduce((e,t)=>e+t.Z,0)-Math.trunc(Number(n)||0)),s=String(t.encoding||t.fermionMap||`bravyi-kitaev`).toLowerCase(),c=Math.trunc(Number(t.numQubits??t.num_qubits??0)),l=Number(t.nuclearRepulsionHa??t.nuclear_repulsion),u=Number.isFinite(l)?l:function(e){let t=0;for(let n=0;n<e.length;n+=1)for(let r=n+1;r<e.length;r+=1){let i=e[n].x-e[r].x,a=e[n].y-e[r].y,o=e[n].z-e[r].z,s=Math.hypot(i,a,o);s>1e-8&&(t+=e[n].Z*e[r].Z/s)}return t}(i),d=Number(t.electronicHa??t.electronic_ha??NaN),f=Number(t.totalEnergyHa??t.total_energy_ha??NaN),p=Number(t.eigResidual??t.eig_residual??0),m=Number(t.firstExcitedHa??NaN),h=Array.isArray(t.eigenvaluesHa)?t.eigenvaluesHa:null;if(!Number.isFinite(d)&&!Number.isFinite(f)){let e=Array.isArray(t.terms)?t.terms:Array.isArray(t.pauliTerms)?t.pauliTerms:null;if(!e||e.length===0||c<=0)throw TypeError(`MoonLab Hamiltonian must provide either pre-solved energies or non-empty Pauli terms + numQubits`);let n=function(e,t){let n=Number(e);if(!Number.isInteger(n)||!(n>=1&&n<=8))throw RangeError(`MoonLab exact Pauli diagonalizer supports integer 1..8 qubits (got ${e})`);if(!Array.isArray(t)||t.length===0)throw TypeError(`MoonLab exact Pauli diagonalizer requires non-empty terms array`);let r=1<<n,i=new Float64Array(r*r),a=new Float64Array(r*r);for(let e=0;e<t.length;e+=1){let o=t[e];if(!o||typeof o!=`object`)throw TypeError(`Invalid Pauli term at index ${e}`);let s=o.pauliString??o.pauli_string??o.pauli;if(typeof s!=`string`||s.length!==n)throw TypeError(`Pauli term[${e}] string must have exact length ${n} (got ${String(s)})`);let c=o.coefficient??o.coeff;if(typeof c!=`number`||!Number.isFinite(c))throw RangeError(`Pauli term[${e}] has non-finite coefficient (${c})`);for(let t=0;t<n;t+=1){let n=s[t];if(n!==`I`&&n!==`X`&&n!==`Y`&&n!==`Z`)throw TypeError(`Pauli term[${e}] contains unrecognized Pauli character '${n}' in '${s}'`)}if(c!==0)for(let e=0;e<r;e+=1){let t=e,o=c,l=0;for(let r=0;r<n;r+=1){let i=s[r];if(i===`I`)continue;let a=n-1-r,c=e>>a&1;if(i===`Z`)c&&(o=-o,l=-l);else if(i===`X`)t^=1<<a;else if(i===`Y`){t^=1<<a;let e=c===0?l:-l,n=c===0?-o:o;o=e,l=n}}i[e*r+t]+=o,a[e*r+t]+=l}}let o=0,s=0;for(let e=0;e<r;e+=1){a[e*r+e]=0,s+=i[e*r+e]*i[e*r+e];for(let t=e+1;t<r;t+=1){let n=.5*(i[e*r+t]+i[t*r+e]),c=.5*(a[e*r+t]-a[t*r+e]);i[e*r+t]=n,i[t*r+e]=n,a[e*r+t]=c,a[t*r+e]=-c,Math.abs(c)>o&&(o=Math.abs(c)),s+=2*(n*n+c*c)}}if(o<=1e-13){let{eigenvalues:e,eigenvectors:t}=A(r,i),n=0;for(let a=0;a<r;a+=1){let o=0;for(let e=0;e<r;e+=1)o+=i[a*r+e]*t[e*r+0];let s=o-e[0]*t[a*r+0];n+=s*s}return{electronicHa:e[0],firstExcitedHa:r>1?e[1]:e[0],eigenvaluesHa:Array.from(e),eigResidual:Math.sqrt(n/Math.max(s,1e-30))}}let c=2*r,l=new Float64Array(c*c);for(let e=0;e<r;e+=1)for(let t=0;t<r;t+=1)l[e*c+t]=i[e*r+t],l[e*c+(r+t)]=-a[e*r+t],l[(r+e)*c+t]=a[e*r+t],l[(r+e)*c+(r+t)]=i[e*r+t];let{eigenvalues:u,eigenvectors:d}=A(c,l),f=Array(r),p=1e-6*Math.max(1,Math.abs(u[0]),Math.abs(u[c-1]));for(let e=0;e<r;e+=1){let t=u[2*e],n=u[2*e+1];if(!Number.isFinite(t)||!Number.isFinite(n)||Math.abs(n-t)>p)throw Error(`Hermitian 2N eigenvalue pairing invariant violated at pair ${e}: ${t} vs ${n}`);f[e]=.5*(t+n)}let m=0;for(let e=0;e<r;e+=1){let t=0,n=0;for(let o=0;o<r;o+=1){let s=d[o*c+0],l=d[(r+o)*c+0];t+=i[e*r+o]*s-a[e*r+o]*l,n+=i[e*r+o]*l+a[e*r+o]*s}let o=t-f[0]*d[e*c+0],s=n-f[0]*d[(r+e)*c+0];m+=o*o+s*s}return{electronicHa:f[0],firstExcitedHa:r>1?f[1]:f[0],eigenvaluesHa:f,eigResidual:Math.sqrt(m/Math.max(s,1e-30))}}(c,e);d=n.electronicHa,f=d+u,m=n.firstExcitedHa,p=n.eigResidual,h=n.eigenvaluesHa}else Number.isFinite(f)?Number.isFinite(d)||(d=f-u):f=d+u;let g=Number.isFinite(Number(t.homoEnergyHa))?Number(t.homoEnergyHa):d/Math.max(1,a),_=Number.isFinite(Number(t.lumoEnergyHa))?Number(t.lumoEnergyHa):Number.isFinite(m)?g+Math.max(.02,m-d):g+.35,v=Math.max(.05,(_-g)*w),y=Array.isArray(t.dipoleVecDebye)?Object.freeze(t.dipoleVecDebye.map(Number)):Object.freeze([0,0,0]),b=Number.isFinite(Number(t.dipoleDebye))?Number(t.dipoleDebye):Math.hypot(y[0]||0,y[1]||0,y[2]||0);return Object.freeze({schema:C,backend:`moonlab-v1.4.0`,basisUsed:String(r||t.basis||`moonlab-${s}`),encoding:s,numQubits:c,basisCount:c>0?Math.max(1,Math.floor(c/2)):i.length,electronCount:a,atoms:Object.freeze(i.map(e=>Object.freeze({Z:e.Z,x:e.x,y:e.y,z:e.z}))),scfIterations:1,electronicEnergyHa:d,totalEnergyHa:f,nuclearRepulsionHa:u,eigResidual:p,homoEnergyHa:g,lumoEnergyHa:_,homoLumoGapEv:v,dipoleDebye:b,dipoleVecDebye:y,mullikenCharges:Array.isArray(t.mullikenCharges)?[...t.mullikenCharges]:Array(i.length).fill(0),bonds:Object.freeze(Array.isArray(t.bonds)?t.bonds:[]),...h?{eigenvaluesHa:Object.freeze(h)}:{},usesMoonlabHamiltonianOutput:!0,accuracyTier:o.TIER_1_QUANTITATIVE,provenance:Object.freeze({status:`moonlab-v1.4.0-hamiltonian-derived`,usesMoonlabHamiltonianOutput:!0,replacedCpuSto3g:!0,encoding:s,scientificValidation:!1,solver:String(t.solver||`moonlab-v1.4.0-${s}-fci`)})})}var M=`ulg.gpumath.molecular-dynamics-webgpu.v1`,N=Object.freeze({LENNARD_JONES:0,MORSE_EAM:1,STILLINGER_WEBER:2}),P=Object.freeze({EQUILIBRIUM:0,STRAIN:1,ACOUSTIC:2,SHEAR_NEMD:3,THERMAL_NEMD:4,SURFACE_SLAB:5}),F=Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128}),I=10.1805057,L=8617333262e-14,ee=131072,te=`
struct MdParams {
  // x=atomCount, y=potentialModel (0=LJ, 1=Morse+EAM, 2=SW), z=rdfStride (>=1),
  // w=thermostatActive (bit0) | wallYActive (bit1) | (expMode << 8)
  counts: vec4<u32>,
  // x=boxLx, y=boxLy, z=boxLz, w=dt_internal
  box_dt: vec4<f32>,
  // x=epsilon_ev, y=sigma_or_r0_A, z=alpha_or_lambda, w=rcut_A
  pot0: vec4<f32>,
  // x=eam_A_ev, y=eam_beta, z=sw_gamma_or_p, w=target_temp_k
  pot1: vec4<f32>,
  // x=thermostat_alpha (dt / tau), y=scale_factor, z=collect_telemetry, w=shear_wall_vel
  ctrl: vec4<f32>,
  // x=hot_vel_scale, y=cold_vel_scale, z=strain_sx, w=strain_sy
  nemd: vec4<f32>,
  // x=strain_sz, y=shear_xy, z=pulse_amp, w=pulse_pol (0=longitudinal X, 1=transverse Y)
  nemd2: vec4<f32>,
  // x=cellNx, y=cellNy, z=cellNz, w=nextBase (0 = direct O(N^2), >0 = O(N) linked-list active & atom_next base offset)
  cell_cfg: vec4<u32>,
  // x=r_nn_A, y=ideal_coord, z=melting_t_k, w=max_dv_step
  phase_cfg: vec4<f32>,
  // x=energyScale, y=msdScale, z=vacfScale, w=coordScale (dynamic anti-overflow scaling up to 100K+ atoms!)
  scale_cfg: vec4<f32>,
  // x=gravity_acc_int (A/t0^2 along -Y), y=v_cm_y (COM-frame thermostat), z=wall_dc_A, w=wall_k_ev_per_A2
  grav_cfg: vec4<f32>,
};

const EMPTY_CELL_U: u32 = 0xFFFFFFFFu;
const MAX_CELL_WALK_U: u32 = 4096u;

@group(0) @binding(0) var<uniform> params: MdParams;
// pos: xyz in [0, box), w = normalized local first-shell coordination (z_i / Z_ideal)
@group(0) @binding(1) var<storage, read_write> pos: array<vec4<f32>>;
// vel: vxyz (A/t0), w = mass (u)
@group(0) @binding(2) var<storage, read_write> vel: array<vec4<f32>>;
// force: fxyz (eV/A), w = per-atom potential energy (eV)
@group(0) @binding(3) var<storage, read_write> force: array<vec4<f32>>;
// unwrapped: xyz unwrapped coords for exact MSD, w = EAM embedding derivative F'(rho)
@group(0) @binding(4) var<storage, read_write> unwrapped: array<vec4<f32>>;
// init_state: [0..n-1] = pos_init (MSD ref), [n..2n-1] = vel_init (VACF/VDOS ref)
@group(0) @binding(5) var<storage, read> init_state: array<vec4<f32>>;
// telemetry: fixed-point scaled atomic accumulators (scaled dynamically by scale_cfg!)
//   [0]=E_kin*eS, [1]=E_pot*eS, [2]=virial*eS, [3]=msd*mS,
//   [4]=px*eS, [5]=py*eS, [6]=pz*eS, [7]=sxy*eS, [8]=sxz*eS, [9]=syz*eS,
//   [10]=vir_x*eS, [11]=vir_y*eS, [12]=vir_z*eS, [13]=kin_x*eS, [14]=kin_y*eS, [15]=kin_z*eS,
//   [16..79]=RDF histogram bins, [80]=vacf_num*vS, [81]=vacf_den*vS, [82]=heat_add*vS, [83]=heat_rem*vS,
//   [84..115]=8 spatial slabs * 4 (count, ke*eS, vx*eS, vy*eS),
//   [116]=coord_sum*cS, [117]=solid_count, [118]=liquid_count, [119]=vapor_count
@group(0) @binding(6) var<storage, read_write> telemetry: array<atomic<i32>>;
// cell_grid (single lock-free linked-cell buffer — total storage buffers = 7 <= 8 WebGPU baseline!):
//   [0 .. nextBase-1]           = cell_head[cid] (EMPTY_CELL_U if empty)
//   [nextBase .. nextBase+n-1]  = atom_next[i]   (next atom index in cell)
@group(0) @binding(7) var<storage, read_write> cell_grid: array<atomic<u32>>;

fn min_image(d: vec3<f32>, box_l: vec3<f32>) -> vec3<f32> {
  return d - box_l * round(d / box_l);
}

fn min_image_cfg(d: vec3<f32>, box_l: vec3<f32>, wall_y: bool) -> vec3<f32> {
  var out = d - box_l * round(d / box_l);
  if (wall_y) {
    out.y = d.y;
  }
  return out;
}

fn wrap_box(p: vec3<f32>, box_l: vec3<f32>) -> vec3<f32> {
  return p - box_l * floor(p / box_l);
}

fn atom_cell_coord(p: vec3<f32>, box_l: vec3<f32>, dims: vec3<u32>) -> vec3<u32> {
  let f = clamp(p / max(vec3<f32>(1.0e-5), box_l), vec3<f32>(0.0), vec3<f32>(0.999999));
  let c = vec3<u32>(floor(f * vec3<f32>(dims)));
  return min(c, dims - vec3<u32>(1u));
}

fn cell_linear_idx(c: vec3<u32>, dims: vec3<u32>) -> u32 {
  return (c.z * dims.y + c.y) * dims.x + c.x;
}

@compute @workgroup_size(64)
fn reset_telemetry(@builtin(global_invocation_id) id: vec3<u32>) {
  if (id.x < 128u) {
    atomicStore(&telemetry[id.x], 0);
  }
}

@compute @workgroup_size(64)
fn clear_cell_list(@builtin(global_invocation_id) id: vec3<u32>) {
  let total_cells = params.cell_cfg.w;
  if (id.x < total_cells) {
    atomicStore(&cell_grid[id.x], EMPTY_CELL_U);
  }
}

@compute @workgroup_size(64)
fn build_cell_list(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  let next_base = params.cell_cfg.w;
  if (i >= params.counts.x || next_base == 0u) { return; }
  let dims = max(params.cell_cfg.xyz, vec3<u32>(1u));
  let cc = atom_cell_coord(pos[i].xyz, params.box_dt.xyz, dims);
  let cid = cell_linear_idx(cc, dims);
  let prev = atomicExchange(&cell_grid[cid], i);
  atomicStore(&cell_grid[next_base + i], prev);
}

@compute @workgroup_size(64)
fn apply_affine_strain(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  if (i >= params.counts.x) { return; }
  let box_l = params.box_dt.xyz;
  let wall_y = (params.counts.w & 2u) != 0u;
  let s_vec = vec3<f32>(params.nemd.z, params.nemd.w, params.nemd2.x);
  var p3 = pos[i].xyz * s_vec;
  p3.x = p3.x + params.nemd2.y * (p3.y - 0.5 * box_l.y);
  var p_wrapped = wrap_box(p3, box_l);
  if (wall_y) {
    let y_pad = min(0.15, 0.04 * box_l.y);
    p_wrapped.y = clamp(p3.y, y_pad, box_l.y - y_pad);
  }
  pos[i] = vec4<f32>(p_wrapped, pos[i].w);
  var u3 = unwrapped[i].xyz * s_vec;
  u3.x = u3.x + params.nemd2.y * (u3.y - 0.5 * box_l.y);
  unwrapped[i] = vec4<f32>(u3, unwrapped[i].w);
}

@compute @workgroup_size(64)
fn inject_acoustic_pulse(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  if (i >= params.counts.x) { return; }
  let box_l = params.box_dt.xyz;
  let fx = pos[i].x / max(1.0e-5, box_l.x);
  let d = fx - 0.14;
  let env = exp(-(d * d) / (2.0 * 0.055 * 0.055));
  let env_back = exp(-((fx - 0.86) * (fx - 0.86)) / (2.0 * 0.055 * 0.055));
  let amp = params.nemd2.z * (env - 0.25 * env_back);
  var v4 = vel[i];
  if (params.nemd2.w < 0.5) {
    v4.x = v4.x + amp; // Longitudinal P-wave (v_L)
  } else {
    v4.y = v4.y + amp; // Transverse S-wave (v_T)
  }
  vel[i] = v4;
}

@compute @workgroup_size(64)
fn vv_half_kick_drift(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  if (i >= params.counts.x) { return; }
  let dt = params.box_dt.w;
  let box_l = params.box_dt.xyz;
  let wall_y = (params.counts.w & 2u) != 0u;
  let v4 = vel[i];
  let m = max(v4.w, 1.0e-6);
  let f3 = force[i].xyz;
  var dv = (0.5 * dt / m) * f3;
  let max_dv = params.phase_cfg.w;
  if (max_dv > 0.0) {
    let dv_len = length(dv);
    if (dv_len > max_dv) {
      dv = dv * (max_dv / dv_len);
    }
  }
  var v_half = v4.xyz + dv;
  let dr = v_half * dt;
  let p_raw = pos[i].xyz + dr;
  var p_new = wrap_box(p_raw, box_l);
  if (wall_y) {
    let y_pad = min(0.15, 0.04 * box_l.y);
    var py = p_raw.y;
    if (py < y_pad) {
      py = y_pad + (y_pad - py) * 0.5;
      if (v_half.y < 0.0) { v_half.y = -v_half.y * 0.85; }
    } else if (py > box_l.y - y_pad) {
      py = (box_l.y - y_pad) - (py - (box_l.y - y_pad)) * 0.5;
      if (v_half.y > 0.0) { v_half.y = -v_half.y * 0.85; }
    }
    p_new.y = clamp(py, y_pad, box_l.y - y_pad);
  }
  pos[i] = vec4<f32>(p_new, pos[i].w);
  unwrapped[i] = vec4<f32>(unwrapped[i].xyz + dr, unwrapped[i].w);
  vel[i] = vec4<f32>(v_half, m);
}

// Pre-pass for Finnis-Sinclair EAM metallic electron density rho_i = sum_j phi(r_ij)
@compute @workgroup_size(64)
fn compute_eam_density(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  let n = params.counts.x;
  if (i >= n || params.counts.y != 1u) { return; }
  let box_l = params.box_dt.xyz;
  let wall_y = (params.counts.w & 2u) != 0u;
  let r0 = params.pot0.y;
  let rcut = params.pot0.w;
  let rcut2 = rcut * rcut;
  let beta = max(params.pot1.y, 0.25);
  let pi = pos[i].xyz;
  var rho = 0.0;

  let next_base = params.cell_cfg.w;
  if (next_base > 0u) {
    let dims = max(params.cell_cfg.xyz, vec3<u32>(1u));
    let ci = atom_cell_coord(pi, box_l, dims);
    let dx_min = select(0i, -1i, dims.x >= 3u);
    let dx_max = select(i32(dims.x) - 1i, 1i, dims.x >= 3u);
    let dy_min = select(0i, -1i, dims.y >= 3u);
    let dy_max = select(i32(dims.y) - 1i, 1i, dims.y >= 3u);
    let dz_min = select(0i, -1i, dims.z >= 3u);
    let dz_max = select(i32(dims.z) - 1i, 1i, dims.z >= 3u);
    for (var dz = dz_min; dz <= dz_max; dz = dz + 1i) {
      let cz = select(u32(dz), u32((i32(ci.z) + dz + i32(dims.z)) % i32(dims.z)), dims.z >= 3u);
      for (var dy = dy_min; dy <= dy_max; dy = dy + 1i) {
        let cy_raw = select(dy, i32(ci.y) + dy, dims.y >= 3u);
        if (wall_y && (cy_raw < 0i || cy_raw >= i32(dims.y))) { continue; }
        let cy = select(u32(cy_raw), u32((cy_raw + i32(dims.y)) % i32(dims.y)), !wall_y && dims.y >= 3u);
        for (var dx = dx_min; dx <= dx_max; dx = dx + 1i) {
          let cx = select(u32(dx), u32((i32(ci.x) + dx + i32(dims.x)) % i32(dims.x)), dims.x >= 3u);
          let cid = cell_linear_idx(vec3<u32>(cx, cy, cz), dims);
          var j = atomicLoad(&cell_grid[cid]);
          var guard = 0u;
          while (j != EMPTY_CELL_U && guard < MAX_CELL_WALK_U) {
            if (j != i) {
              let d = min_image_cfg(pi - pos[j].xyz, box_l, wall_y);
              let r2 = dot(d, d);
              if (r2 < rcut2 && r2 > 1.0e-8) {
                let r = sqrt(r2);
                let sf = 1.0 - r / rcut;
                rho = rho + exp(-beta * (r - r0)) * sf * sf;
              }
            }
            j = atomicLoad(&cell_grid[next_base + j]);
            guard = guard + 1u;
          }
        }
      }
    }
  } else {
    for (var j = 0u; j < n; j = j + 1u) {
      if (j == i) { continue; }
      let d = min_image_cfg(pi - pos[j].xyz, box_l, wall_y);
      let r2 = dot(d, d);
      if (r2 < rcut2 && r2 > 1.0e-8) {
        let r = sqrt(r2);
        let sf = 1.0 - r / rcut;
        rho = rho + exp(-beta * (r - r0)) * sf * sf;
      }
    }
  }

  let a_eam = params.pot1.x;
  let dF = -0.5 * a_eam / sqrt(max(rho, 1.0e-6));
  unwrapped[i].w = dF;
  force[i].w = -a_eam * sqrt(max(rho, 0.0));
}

@compute @workgroup_size(64)
fn compute_forces(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  let n = params.counts.x;
  if (i >= n) { return; }
  let model = params.counts.y;
  let rdf_stride = max(1u, params.counts.z);
  let sample_rdf = params.ctrl.z > 0.5 && (i % rdf_stride) == 0u;
  let wall_y = (params.counts.w & 2u) != 0u;
  let box_l = params.box_dt.xyz;
  let eps = params.pot0.x;
  let sig = params.pot0.y;
  let alpha = params.pot0.z;
  let rcut = params.pot0.w;
  let rcut2 = rcut * rcut;
  let r_coord_cut = 1.25 * max(1.2, params.phase_cfg.x);
  let r_coord_cut2 = r_coord_cut * r_coord_cut;
  let ideal_coord = max(2.0, params.phase_cfg.y);
  let pi = pos[i].xyz;

  var fi = vec3<f32>(0.0);
  var epot_i = select(0.0, force[i].w, model == 1u);
  var vir_v = vec3<f32>(0.0);
  var sxy = 0.0;
  var sxz = 0.0;
  var syz = 0.0;
  var coord_i = 0u;

  let inv_rc = sig / rcut;
  let sr2_c = inv_rc * inv_rc;
  let sr6_c = sr2_c * sr2_c * sr2_c;
  let lj_ecut = 4.0 * eps * (sr6_c * sr6_c - sr6_c);
  let lj_fcut = 24.0 * eps * (2.0 * sr6_c * sr6_c - sr6_c) / rcut;

  let dFi = unwrapped[i].w;
  let beta = max(params.pot1.y, 0.25);

  var nb_vec: array<vec3<f32>, 16>;
  var nb_r: array<f32, 16>;
  var nb_idx: array<u32, 16>;
  var nb_count = 0u;

  let next_base = params.cell_cfg.w;
  if (next_base > 0u) {
    let dims = max(params.cell_cfg.xyz, vec3<u32>(1u));
    let ci = atom_cell_coord(pi, box_l, dims);
    let dx_min = select(0i, -1i, dims.x >= 3u);
    let dx_max = select(i32(dims.x) - 1i, 1i, dims.x >= 3u);
    let dy_min = select(0i, -1i, dims.y >= 3u);
    let dy_max = select(i32(dims.y) - 1i, 1i, dims.y >= 3u);
    let dz_min = select(0i, -1i, dims.z >= 3u);
    let dz_max = select(i32(dims.z) - 1i, 1i, dims.z >= 3u);
    for (var dz = dz_min; dz <= dz_max; dz = dz + 1i) {
      let cz = select(u32(dz), u32((i32(ci.z) + dz + i32(dims.z)) % i32(dims.z)), dims.z >= 3u);
      for (var dy = dy_min; dy <= dy_max; dy = dy + 1i) {
        let cy_raw = select(dy, i32(ci.y) + dy, dims.y >= 3u);
        if (wall_y && (cy_raw < 0i || cy_raw >= i32(dims.y))) { continue; }
        let cy = select(u32(cy_raw), u32((cy_raw + i32(dims.y)) % i32(dims.y)), !wall_y && dims.y >= 3u);
        for (var dx = dx_min; dx <= dx_max; dx = dx + 1i) {
          let cx = select(u32(dx), u32((i32(ci.x) + dx + i32(dims.x)) % i32(dims.x)), dims.x >= 3u);
          let cid = cell_linear_idx(vec3<u32>(cx, cy, cz), dims);
          var j = atomicLoad(&cell_grid[cid]);
          var guard = 0u;
          while (j != EMPTY_CELL_U && guard < MAX_CELL_WALK_U) {
            if (j != i) {
              let d = min_image_cfg(pi - pos[j].xyz, box_l, wall_y);
              let r2 = dot(d, d);
              if (r2 < rcut2 && r2 > 1.0e-8) {
                let r = sqrt(r2);
                if (r2 < r_coord_cut2) { coord_i = coord_i + 1u; }
                if (model == 2u && nb_count < 16u) {
                  nb_vec[nb_count] = -d;
                  nb_r[nb_count] = r;
                  nb_idx[nb_count] = j;
                  nb_count = nb_count + 1u;
                }
                if (sample_rdf) {
                  let bin = u32(clamp((r / rcut) * 64.0, 0.0, 63.0));
                  atomicAdd(&telemetry[16u + bin], 1);
                }
                var f_scalar = 0.0;
                var u_pair = 0.0;
                if (model == 0u) {
                  let sr = sig / r;
                  let sr2 = sr * sr;
                  let sr6 = sr2 * sr2 * sr2;
                  let sr12 = sr6 * sr6;
                  u_pair = 4.0 * eps * (sr12 - sr6) - lj_ecut + (r - rcut) * lj_fcut;
                  let f_mag = 24.0 * eps * (2.0 * sr12 - sr6) / r - lj_fcut;
                  f_scalar = f_mag / r;
                } else if (model == 1u) {
                  let ex = exp(-alpha * (r - sig));
                  let sf = 1.0 - r / rcut;
                  let sf2 = sf * sf;
                  let u_morse = eps * (ex * ex - 2.0 * ex);
                  let du_morse = 2.0 * eps * alpha * (ex - ex * ex);
                  u_pair = u_morse * sf2;
                  let du_dr = du_morse * sf2 - u_morse * (2.0 * sf / rcut);
                  let ex_rho = exp(-beta * (r - sig));
                  let drho_dr = ex_rho * (-beta * sf2 - 2.0 * sf / rcut);
                  let dFj = unwrapped[j].w;
                  let f_mag = -du_dr - (dFi + dFj) * drho_dr;
                  f_scalar = f_mag / r;
                } else {
                  let rs = r / sig;
                  let a_sw = rcut / sig;
                  let denom = rs - a_sw;
                  if (denom < -1.0e-4) {
                    let ex_sw = exp(1.0 / denom);
                    let inv_r4 = 1.0 / (rs * rs * rs * rs);
                    let term = 0.6022245584 * inv_r4 - 1.0;
                    u_pair = 7.049556277 * eps * term * ex_sw;
                    let dterm = -4.0 * 0.6022245584 * inv_r4 / rs;
                    let du_drs = 7.049556277 * eps * ex_sw * (dterm - term / (denom * denom));
                    f_scalar = -(du_drs / sig) / r;
                  }
                }
                let fij = d * f_scalar;
                fi = fi + fij;
                epot_i = epot_i + 0.5 * u_pair;
                vir_v = vir_v + 0.5 * (d * fij);
                sxy = sxy + 0.5 * d.x * fij.y;
                sxz = sxz + 0.5 * d.x * fij.z;
                syz = syz + 0.5 * d.y * fij.z;
              }
            }
            j = atomicLoad(&cell_grid[next_base + j]);
            guard = guard + 1u;
          }
        }
      }
    }
  } else {
    for (var j = 0u; j < n; j = j + 1u) {
      if (j == i) { continue; }
      let d = min_image_cfg(pi - pos[j].xyz, box_l, wall_y);
      let r2 = dot(d, d);
      if (r2 >= rcut2 || r2 <= 1.0e-8) { continue; }
      let r = sqrt(r2);
      if (r2 < r_coord_cut2) { coord_i = coord_i + 1u; }
      if (model == 2u && nb_count < 16u) {
        nb_vec[nb_count] = -d;
        nb_r[nb_count] = r;
        nb_idx[nb_count] = j;
        nb_count = nb_count + 1u;
      }
      if (sample_rdf) {
        let bin = u32(clamp((r / rcut) * 64.0, 0.0, 63.0));
        atomicAdd(&telemetry[16u + bin], 1);
      }
      var f_scalar = 0.0;
      var u_pair = 0.0;
      if (model == 0u) {
        let sr = sig / r;
        let sr2 = sr * sr;
        let sr6 = sr2 * sr2 * sr2;
        let sr12 = sr6 * sr6;
        u_pair = 4.0 * eps * (sr12 - sr6) - lj_ecut + (r - rcut) * lj_fcut;
        let f_mag = 24.0 * eps * (2.0 * sr12 - sr6) / r - lj_fcut;
        f_scalar = f_mag / r;
      } else if (model == 1u) {
        let ex = exp(-alpha * (r - sig));
        let sf = 1.0 - r / rcut;
        let sf2 = sf * sf;
        let u_morse = eps * (ex * ex - 2.0 * ex);
        let du_morse = 2.0 * eps * alpha * (ex - ex * ex);
        u_pair = u_morse * sf2;
        let du_dr = du_morse * sf2 - u_morse * (2.0 * sf / rcut);
        let ex_rho = exp(-beta * (r - sig));
        let drho_dr = ex_rho * (-beta * sf2 - 2.0 * sf / rcut);
        let dFj = unwrapped[j].w;
        let f_mag = -du_dr - (dFi + dFj) * drho_dr;
        f_scalar = f_mag / r;
      } else {
        let rs = r / sig;
        let a_sw = rcut / sig;
        let denom = rs - a_sw;
        if (denom < -1.0e-4) {
          let ex_sw = exp(1.0 / denom);
          let inv_r4 = 1.0 / (rs * rs * rs * rs);
          let term = 0.6022245584 * inv_r4 - 1.0;
          u_pair = 7.049556277 * eps * term * ex_sw;
          let dterm = -4.0 * 0.6022245584 * inv_r4 / rs;
          let du_drs = 7.049556277 * eps * ex_sw * (dterm - term / (denom * denom));
          f_scalar = -(du_drs / sig) / r;
        }
      }
      let fij = d * f_scalar;
      fi = fi + fij;
      epot_i = epot_i + 0.5 * u_pair;
      vir_v = vir_v + 0.5 * (d * fij);
      sxy = sxy + 0.5 * d.x * fij.y;
      sxz = sxz + 0.5 * d.x * fij.z;
      syz = syz + 0.5 * d.y * fij.z;
    }
  }

  // Stillinger-Weber 3-body tetrahedral term when model == 2 (covalent sp3 bonding):
  //   1. Center-vertex (i) triplets (i, j, k): f_i += grad_j + grad_k + exact triplet virial W_ijk = -r_ij x grad_j - r_ik x grad_k!
  //   2. Outer-arm gather on neighbor j triplets (j, i, k): f_i -= grad_i(j, i, k) -> exact Newton's 3rd Law (f_i + f_j + f_k == 0)!
  if (model == 2u && params.pot0.z > 0.0 && nb_count >= 1u) {
    let lambda_sw = params.pot0.z;
    let gamma_sw = max(params.pot1.z, 1.2);
    let a_sw = rcut / sig;
    if (nb_count >= 2u) {
      for (var a = 0u; a + 1u < nb_count; a = a + 1u) {
        let ra = nb_r[a] / sig;
        let da = ra - a_sw;
        if (da >= -1.0e-3) { continue; }
        let ea = exp(gamma_sw / da);
        let ua = nb_vec[a] / nb_r[a];
        for (var b = a + 1u; b < nb_count; b = b + 1u) {
          let rb = nb_r[b] / sig;
          let db = rb - a_sw;
          if (db >= -1.0e-3) { continue; }
          let eb = exp(gamma_sw / db);
          let ub = nb_vec[b] / nb_r[b];
          let cos_t = clamp(dot(ua, ub), -1.0, 1.0);
          let diff = cos_t + 0.33333333;
          let pre = lambda_sw * eps * ea * eb;
          let u3 = pre * diff * diff;
          epot_i = epot_i + u3;
          let d_cos_dj = (ub - ua * cos_t) / nb_r[a];
          let d_cos_dk = (ua - ub * cos_t) / nb_r[b];
          let d_ea_dr = -(gamma_sw / (da * da * sig));
          let d_eb_dr = -(gamma_sw / (db * db * sig));
          let grad_j = pre * (2.0 * diff * d_cos_dj + diff * diff * d_ea_dr * ua);
          let grad_k = pre * (2.0 * diff * d_cos_dk + diff * diff * d_eb_dr * ub);
          fi = fi + grad_j + grad_k;
          // Exact 3-body virial contribution W_ijk = r_ij * (-grad_j) + r_ik * (-grad_k)
          vir_v = vir_v - nb_vec[a] * grad_j - nb_vec[b] * grad_k;
          sxy = sxy - nb_vec[a].x * grad_j.y - nb_vec[b].x * grad_k.y;
          sxz = sxz - nb_vec[a].x * grad_j.z - nb_vec[b].x * grad_k.z;
          syz = syz - nb_vec[a].y * grad_j.z - nb_vec[b].y * grad_k.z;
        }
      }
    }
    // Outer-arm reciprocal forces from every neighbor j acting as central vertex of (j, i, k):
    for (var a = 0u; a < nb_count; a = a + 1u) {
      let ra = nb_r[a] / sig;
      let da = ra - a_sw;
      if (da >= -1.0e-3) { continue; }
      let j_idx = nb_idx[a];
      let pj = pos[j_idx].xyz;
      let ea = exp(gamma_sw / da);
      let u_ji = -nb_vec[a] / nb_r[a]; // unit vector from j -> i
      let d_ea_dr = -(gamma_sw / (da * da * sig));
      if (next_base > 0u) {
        let dims = max(params.cell_cfg.xyz, vec3<u32>(1u));
        let cj = atom_cell_coord(pj, box_l, dims);
        let dx_min = select(0i, -1i, dims.x >= 3u);
        let dx_max = select(i32(dims.x) - 1i, 1i, dims.x >= 3u);
        let dy_min = select(0i, -1i, dims.y >= 3u);
        let dy_max = select(i32(dims.y) - 1i, 1i, dims.y >= 3u);
        let dz_min = select(0i, -1i, dims.z >= 3u);
        let dz_max = select(i32(dims.z) - 1i, 1i, dims.z >= 3u);
        for (var dz = dz_min; dz <= dz_max; dz = dz + 1i) {
          let cz = select(u32(dz), u32((i32(cj.z) + dz + i32(dims.z)) % i32(dims.z)), dims.z >= 3u);
          for (var dy = dy_min; dy <= dy_max; dy = dy + 1i) {
            let cy_raw = select(dy, i32(cj.y) + dy, dims.y >= 3u);
            if (wall_y && (cy_raw < 0i || cy_raw >= i32(dims.y))) { continue; }
            let cy = select(u32(cy_raw), u32((cy_raw + i32(dims.y)) % i32(dims.y)), !wall_y && dims.y >= 3u);
            for (var dx = dx_min; dx <= dx_max; dx = dx + 1i) {
              let cx = select(u32(dx), u32((i32(cj.x) + dx + i32(dims.x)) % i32(dims.x)), dims.x >= 3u);
              let cid = cell_linear_idx(vec3<u32>(cx, cy, cz), dims);
              var k = atomicLoad(&cell_grid[cid]);
              var guard_k = 0u;
              while (k != EMPTY_CELL_U && guard_k < MAX_CELL_WALK_U) {
                if (k != j_idx && k != i) {
                  let r_jk_vec = min_image_cfg(pos[k].xyz - pj, box_l, wall_y);
                  let r_jk2 = dot(r_jk_vec, r_jk_vec);
                  if (r_jk2 < rcut2 && r_jk2 > 1.0e-8) {
                    let r_jk = sqrt(r_jk2);
                    let db = r_jk / sig - a_sw;
                    if (db < -1.0e-3) {
                      let eb = exp(gamma_sw / db);
                      let u_jk = r_jk_vec / r_jk;
                      let cos_t = clamp(dot(u_ji, u_jk), -1.0, 1.0);
                      let diff = cos_t + 0.33333333;
                      let pre = lambda_sw * eps * ea * eb;
                      let d_cos_di = (u_jk - u_ji * cos_t) / nb_r[a];
                      let grad_i = pre * (2.0 * diff * d_cos_di + diff * diff * d_ea_dr * u_ji);
                      fi = fi - grad_i;
                    }
                  }
                }
                k = atomicLoad(&cell_grid[next_base + k]);
                guard_k = guard_k + 1u;
              }
            }
          }
        }
      } else {
        for (var k = 0u; k < n; k = k + 1u) {
          if (k == j_idx || k == i) { continue; }
          let r_jk_vec = min_image_cfg(pos[k].xyz - pj, box_l, wall_y);
          let r_jk2 = dot(r_jk_vec, r_jk_vec);
          if (r_jk2 >= rcut2 || r_jk2 <= 1.0e-8) { continue; }
          let r_jk = sqrt(r_jk2);
          let db = r_jk / sig - a_sw;
          if (db >= -1.0e-3) { continue; }
          let eb = exp(gamma_sw / db);
          let u_jk = r_jk_vec / r_jk;
          let cos_t = clamp(dot(u_ji, u_jk), -1.0, 1.0);
          let diff = cos_t + 0.33333333;
          let pre = lambda_sw * eps * ea * eb;
          let d_cos_di = (u_jk - u_ji * cos_t) / nb_r[a];
          let grad_i = pre * (2.0 * diff * d_cos_di + diff * diff * d_ea_dr * u_ji);
          fi = fi - grad_i;
        }
      }
    }
  }

  // Optional universal gravity body force (-m * g * y_hat) & smooth C^1 harmonic floor/ceiling walls
  let g_acc = params.grav_cfg.x;
  let m_i = max(vel[i].w, 1.0e-6);
  if (g_acc > 0.0) {
    fi.y = fi.y - m_i * g_acc;
    epot_i = epot_i + m_i * g_acc * pi.y;
  }
  if (wall_y) {
    let dc = max(0.35, params.grav_cfg.z);
    let kw = max(0.0, params.grav_cfg.w);
    if (pi.y < dc) {
      let pen = dc - pi.y;
      fi.y = fi.y + kw * pen;
      epot_i = epot_i + 0.5 * kw * pen * pen;
    } else if (pi.y > box_l.y - dc) {
      let pen = pi.y - (box_l.y - dc);
      fi.y = fi.y - kw * pen;
      epot_i = epot_i + 0.5 * kw * pen * pen;
    }
  }

  pos[i] = vec4<f32>(pi, clamp(f32(coord_i) / ideal_coord, 0.0, 1.5));
  force[i] = vec4<f32>(fi, epot_i);

  if (params.ctrl.z > 0.5) {
    let e_s = params.scale_cfg.x;
    let c_s = params.scale_cfg.w;
    let vir_i = vir_v.x + vir_v.y + vir_v.z;
    atomicAdd(&telemetry[1], i32(clamp(epot_i * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[2], i32(clamp(vir_i * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[7], i32(clamp(sxy * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[8], i32(clamp(sxz * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[9], i32(clamp(syz * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[10], i32(clamp(vir_v.x * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[11], i32(clamp(vir_v.y * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[12], i32(clamp(vir_v.z * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[116], i32(f32(coord_i) * c_s));
  }
}

@compute @workgroup_size(64)
fn vv_second_kick_reduce(@builtin(global_invocation_id) id: vec3<u32>) {
  let i = id.x;
  if (i >= params.counts.x) { return; }
  let dt = params.box_dt.w;
  let box_l = params.box_dt.xyz;
  let v4 = vel[i];
  let m = max(v4.w, 1.0e-6);
  var dv = (0.5 * dt / m) * force[i].xyz;
  let max_dv = params.phase_cfg.w;
  if (max_dv > 0.0) {
    let dv_len = length(dv);
    if (dv_len > max_dv) {
      dv = dv * (max_dv / dv_len);
    }
  }
  var v_new = v4.xyz + dv;
  let therm_on = (params.counts.w & 1u) != 0u;
  let exp_mode = (params.counts.w >> 8u) & 15u;
  let p4 = pos[i];
  let p3 = p4.xyz;
  var heat_delta_add = 0.0;
  var heat_delta_rem = 0.0;

  if (exp_mode == 3u) {
    let fy = p3.y / max(1.0e-5, box_l.y);
    let v_wall = params.ctrl.w;
    let vx_stream_local = v_wall * clamp((fy - 0.5) / 0.32, -1.0, 1.0);
    if (fy < 0.18) {
      v_new.x = mix(v_new.x, -v_wall, 0.25);
    } else if (fy > 0.82) {
      v_new.x = mix(v_new.x, v_wall, 0.25);
    }
    if (therm_on) {
      // Canonical Evans-Morriss (1986) Profile-Unbiased Thermostat (PUT): thermostat all 3 peculiar
      // velocity components so viscous shear heating never runaway-boils the slab!
      v_new.x = vx_stream_local + (v_new.x - vx_stream_local) * params.ctrl.y;
      v_new.y = v_new.y * params.ctrl.y;
      v_new.z = v_new.z * params.ctrl.y;
    }
  } else if (exp_mode == 4u) {
    let fx = p3.x / max(1.0e-5, box_l.x);
    let ke_before = 0.5 * m * dot(v_new, v_new);
    if (fx < 0.20) {
      v_new = v_new * params.nemd.x;
      let ke_after = 0.5 * m * dot(v_new, v_new);
      heat_delta_add = ke_after - ke_before;
    } else if (fx >= 0.50 && fx < 0.70) {
      v_new = v_new * params.nemd.y;
      let ke_after = 0.5 * m * dot(v_new, v_new);
      heat_delta_rem = ke_before - ke_after;
    }
  } else if (therm_on) {
    let vy_cm = select(0.0, params.grav_cfg.y, params.grav_cfg.x > 0.0);
    v_new = vec3<f32>(
      v_new.x * params.ctrl.y,
      vy_cm + (v_new.y - vy_cm) * params.ctrl.y,
      v_new.z * params.ctrl.y
    );
  }

  vel[i] = vec4<f32>(v_new, m);

  if (params.ctrl.z > 0.5) {
    let e_s = params.scale_cfg.x;
    let m_s = params.scale_cfg.y;
    let v_s = params.scale_cfg.z;
    // In Couette shear NEMD (exp_mode == 3), temperature is strictly thermal peculiar kinetic energy
    // (subtracting macroscopic shear streaming profile u_x(y)) — never inflate T with wall drift speed!
    let fy_t = p3.y / max(1.0e-5, box_l.y);
    let vx_stream = select(0.0, params.ctrl.w * clamp((fy_t - 0.5) / 0.32, -1.0, 1.0), exp_mode == 3u);
    let v_pec = vec3<f32>(v_new.x - vx_stream, v_new.y, v_new.z);
    let ekin = 0.5 * m * dot(v_pec, v_pec);
    let kin_v = m * (v_pec * v_pec);
    let disp = unwrapped[i].xyz - init_state[i].xyz;
    let msd_i = dot(disp, disp);
    let v0 = init_state[params.counts.x + i].xyz;
    let vacf_i = dot(v_new, v0);
    let vacf_d = dot(v0, v0);

    let r_nn = max(1.2, params.phase_cfg.x);
    let disp_norm = sqrt(max(0.0, msd_i)) / r_nn;
    let z_norm = p4.w;
    if (z_norm < 0.22) {
      atomicAdd(&telemetry[119], 1i);
    } else if (z_norm >= 0.45 && disp_norm < 0.36) {
      atomicAdd(&telemetry[117], 1i);
    } else {
      atomicAdd(&telemetry[118], 1i);
    }

    atomicAdd(&telemetry[0], i32(clamp(ekin * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[3], i32(clamp(msd_i * m_s, 0.0, 1.0e7)));
    atomicAdd(&telemetry[4], i32(clamp(m * v_new.x * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[5], i32(clamp(m * v_new.y * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[6], i32(clamp(m * v_new.z * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[13], i32(clamp(kin_v.x * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[14], i32(clamp(kin_v.y * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[15], i32(clamp(kin_v.z * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[80], i32(clamp(vacf_i * v_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[81], i32(clamp(vacf_d * v_s, 0.0, 1.0e7)));
    atomicAdd(&telemetry[82], i32(clamp(heat_delta_add * v_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[83], i32(clamp(heat_delta_rem * v_s, -1.0e7, 1.0e7)));

    let coord_f = select(p3.x / max(1.0e-5, box_l.x), p3.y / max(1.0e-5, box_l.y), exp_mode == 3u);
    let slab = u32(clamp(floor(coord_f * 8.0), 0.0, 7.0));
    let sbase = 84u + slab * 4u;
    atomicAdd(&telemetry[sbase + 0u], 1i);
    atomicAdd(&telemetry[sbase + 1u], i32(clamp(ekin * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[sbase + 2u], i32(clamp(v_new.x * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[sbase + 3u], i32(clamp(v_new.y * e_s, -1.0e7, 1.0e7)));
    atomicAdd(&telemetry[120], i32(clamp(p3.y / max(1.0e-5, box_l.y), 0.0, 1.0) * params.scale_cfg.w));
  }
}
`;function ne(e,{positions:t,velocities:n,boxLengthsA:r,potentialModel:i=N.LENNARD_JONES,epsilonEv:o=.0103,sigmaOrR0A:s=3.405,alphaOrLambda:c=1.5,rcutA:l=8.5,eamAEv:u=0,eamBeta:d=1.2,swGamma:f=1.2,dtFs:m=2,targetTemperatureK:h=0,thermostatCouplingFs:g=0,rNearestNeighborA:_=null,idealCoordination:v=null,meltingPointK:y=null,bulkModulusGPa:b=null,cohesiveEnergyEv:x=null,crystalStructure:S=null,gravityEnabled:C=!1,gravityAccelInternal:w=null}={}){if(!e||typeof e.createBuffer!=`function`)throw TypeError(`createMolecularDynamicsSessionWebGpu requires a live WebGPU GPUDevice`);let T=t instanceof Float32Array?t:Float32Array.from(t),E=n instanceof Float32Array?n:Float32Array.from(n),D=Math.floor(T.length/4);if(!(D>=2&&E.length===D*4))throw RangeError(`Invalid MD buffers: atomCount=${D}, velFloats=${E.length}`);let O=Number(e.limits?.maxStorageBufferBindingSize)||0x8000000;if(D*32>O)throw RangeError(`MD init_state (${D*32} B) exceeds device maxStorageBufferBindingSize (${O} B)`);let k=Array.isArray(r)?[Number(r[0]),Number(r[1]),Number(r[2])]:[Number(r),Number(r),Number(r)],A=String(S||``).toLowerCase(),j=Number.isFinite(Number(_))&&Number(_)>.8?Number(_):i===N.LENNARD_JONES?Number(s)*2**(1/6):Number(s),ne=Number.isFinite(Number(v))&&Number(v)>=4?Number(v):A===`bcc`||A.startsWith(`cscl`)?14:A===`diamond`||A.startsWith(`zincblende`)||A.startsWith(`cristobalite`)?4:12,R=Number.isFinite(Number(y))&&Number(y)>1?Number(y):Math.max(50,Number(h)||600),z=Number.isFinite(Number(b))&&Number(b)>.2?Number(b):Math.max(2,Math.min(350,Number(o)*160.22/Math.max(4,j**3)*28)),re=Math.max(1,Number(E[3])||28),ie=Number.isFinite(Number(x))&&Number(x)>.01?Number(x):Math.max(.04,Number(o)*6+Number(u)*1.6),B=D<=2e3?1e4:Math.max(10,Math.floor(2e7/D)),ae=D<=2e3?1e4:Math.max(2,Math.floor(2e6/D)),oe=D<=2e3?1e5:Math.max(10,Math.floor(2e7/D)),se=D<=8e3?100:10,ce=D<=4096?1:Math.max(2,Math.floor(D/4096)),le=Math.ceil(D/ce),V=[a(0,`uniform`),a(1,`storage`),a(2,`storage`),a(3,`storage`),a(4,`storage`),a(5,`read-only-storage`),a(6,`storage`),a(7,`storage`)],H=t=>p(e,{cacheKey:`ulg-gpumath-md-${t}.v6`,label:`ulg-gpumath-md-${t}`,code:te,entryPoint:t,bindings:V}),U=H(`reset_telemetry`),ue=H(`clear_cell_list`),de=H(`build_cell_list`),et=H(`apply_affine_strain`),tt=H(`inject_acoustic_pulse`),nt=H(`vv_half_kick_drift`),rt=H(`compute_eam_density`),it=H(`compute_forces`),at=H(`vv_second_kick_reduce`),W=D*16,G=(t,n,r)=>{let i=e.createBuffer({label:t,size:Math.max(16,n?n.byteLength:W),usage:r});return n&&e.queue.writeBuffer(i,0,n),i},ot=e.createBuffer({label:`ulg-md-params`,size:176,usage:F.UNIFORM|F.COPY_DST}),st=G(`ulg-md-pos`,T,F.STORAGE|F.COPY_DST|F.COPY_SRC),ct=G(`ulg-md-vel`,E,F.STORAGE|F.COPY_DST|F.COPY_SRC),lt=G(`ulg-md-force`,new Float32Array(D*4),F.STORAGE|F.COPY_DST|F.COPY_SRC),ut=G(`ulg-md-unwrapped`,T,F.STORAGE|F.COPY_DST|F.COPY_SRC),dt=new Float32Array(D*8);dt.set(T,0),dt.set(E,D*4);let K=G(`ulg-md-init-state`,dt,F.STORAGE|F.COPY_DST),q=e.createBuffer({label:`ulg-md-telemetry`,size:512,usage:F.STORAGE|F.COPY_SRC}),J=e.createBuffer({label:`ulg-md-telemetry-read`,size:512,usage:F.MAP_READ|F.COPY_DST}),en=Math.min(O,(ee+D+64)*4),tn=Math.max(1,Math.min(ee,Math.floor(en/4)-D-16)),nn=e.createBuffer({label:`ulg-md-linked-cell-grid`,size:Math.max(64,(tn+D+16)*4),usage:F.STORAGE}),rn=e.createBindGroup({layout:it.bindGroupLayout,entries:[ot,st,ct,lt,ut,K,q,nn].map((e,t)=>({binding:t,resource:{buffer:e}}))}),Y=Number(m)/I,an=[...k],X=Math.max(1,Number(h)||300),on=X*1.25,sn=Math.max(1,X*.75),cn=0,ln=0,un=!1,Z=P.EQUILIBRIUM,dn=0,er=0,tr=0,Q=0,nr=0,rr=!!C,ir=Number.isFinite(Number(w))&&Number(w)>0?Number(w):null,ar=1,or=0,sr=null,cr=!1,lr=()=>{if(!rr)return 0;if(ir!=null)return ir*ar;let e=2*ie/Math.max(1,re*Math.max(12,k[1])),t=.14*ie/Math.max(1,re*Math.max(1.5,j));return Math.max(15e-6,Math.min(t,e))*ar},ur=()=>{let e=Math.max(.5,Number(l)),t=Math.max(1,Math.floor(k[0]/e)),n=Math.max(1,Math.floor(k[1]/e)),r=Math.max(1,Math.floor(k[2]/e));if(t*n*r>tn){let e=Math.cbrt(tn/(t*n*r));for(t=Math.max(1,Math.floor(t*e)),n=Math.max(1,Math.floor(n*e)),r=Math.max(1,Math.floor(r*e));t*n*r>tn;)if(t>=n&&t>=r&&t>1)--t;else if(n>=r&&n>1)--n;else if(r>1)--r;else break}let i=t*n*r,a=+(D>=128&&i>=8);return{nx:t,ny:n,nz:r,totalCells:i,useCellList:a,nextBase:a?i:0}},dr=({collectTelemetry:t=!1,scaleVel:n=1,useThermostat:r=!1,hotScale:a=1,coldScale:p=1,strainSx:_=1,strainSy:v=1,strainSz:y=1,shearXY:b=0,pulseAmp:x=0,pulsePol:S=0,dtScale:C=1}={})=>{let w=Math.max(.05,Math.min(1,Number(C)||1)),T=Number(m)*w,E=Y*w,O=ur(),A=r?Math.max(.45,.28*j/Math.max(.02,E)):0,M=lr(),N=rr&&M>0,P=Math.min(.85*j,.14*k[1]),F=N?.025*re/Math.max(4e-4,E*E):0,I=new ArrayBuffer(176),L=!!r|(N?2:0)|(Z&15)<<8;return new Uint32Array(I,0,4).set([D,i,ce,L]),new Float32Array(I,16,4).set([k[0],k[1],k[2],E]),new Float32Array(I,32,4).set([o,s,c,l]),new Float32Array(I,48,4).set([u,d,f,h]),new Float32Array(I,64,4).set([g>0?T/g:0,n,+!!t,dn]),new Float32Array(I,80,4).set([a,p,_,v]),new Float32Array(I,96,4).set([y,b,x,S]),new Uint32Array(I,112,4).set([O.nx,O.ny,O.nz,O.nextBase]),new Float32Array(I,128,4).set([j,ne,R,A]),new Float32Array(I,144,4).set([B,ae,oe,se]),new Float32Array(I,160,4).set([M,N?or:0,P,F]),e.queue.writeBuffer(ot,0,I),O},$=Math.ceil(D/64);function ei(e,t){t.nextBase>0&&(e.setPipeline(ue.pipeline),e.dispatchWorkgroups(Math.max(1,Math.ceil(t.totalCells/64))),e.setPipeline(de.pipeline),e.dispatchWorkgroups($)),i===N.MORSE_EAM&&(e.setPipeline(rt.pipeline),e.dispatchWorkgroups($)),e.setPipeline(it.pipeline),e.dispatchWorkgroups($)}function ti(){let e=lr(),t=e*(1e6/(I*I));return{enabled:rr,strength:ar,accelInternal:e,accelAPerPs2:t}}function ni({strainX:t=0,strainY:n=0,strainZ:r=0,shearXY:i=0}={}){if(cr)return;let a=Math.max(.82,Math.min(1.22,1+Number(t||0))),o=Math.max(.82,Math.min(1.22,1+Number(n||0))),s=Math.max(.82,Math.min(1.22,1+Number(r||0))),c=Math.max(-.22,Math.min(.22,Number(i||0))),l=Math.max(an[0]*.78,Math.min(an[0]*2.35,k[0]*a)),u=Math.max(an[1]*.78,Math.min(an[1]*2.35,k[1]*o)),d=Math.max(an[2]*.78,Math.min(an[2]*2.35,k[2]*s)),f=l/Math.max(1e-6,k[0]),p=u/Math.max(1e-6,k[1]),m=d/Math.max(1e-6,k[2]);k[0]=l,k[1]=u,k[2]=d,tr=(k[0]-an[0])/Math.max(1e-6,an[0]),Q=(k[1]-an[1])/Math.max(1e-6,an[1]),nr+=c,dr({strainSx:f,strainSy:p,strainSz:m,shearXY:c});let h=e.createCommandEncoder({label:`ulg-md-apply-strain`}),g=h.beginComputePass();g.setBindGroup(0,rn),g.setPipeline(et.pipeline),g.dispatchWorkgroups($),g.end(),e.queue.submit([h.finish()]),un=!1}return Object.freeze({schema:M,atomCount:D,rNearestNeighborA:j,idealCoordination:ne,get boxLengthsA(){return[...k]},get initBoxLengthsA(){return[...an]},positionsBuffer:st,velocitiesBuffer:ct,forcesBuffer:lt,setExperimentMode:function(e,{shearWallVel:t=0,thermalDeltaT:n=0}={}){Z=Math.max(0,Math.min(5,Math.trunc(Number(e)||0))),dn=Number(t)||0,er=Number(n)||0},setGravity:function(e,{accelInternal:t=null,strength:n=null}={}){let r=!!e;return t!==void 0&&(ir=t!=null&&Number.isFinite(Number(t))&&Number(t)>0?Number(t):null),n!=null&&Number.isFinite(Number(n))&&Number(n)>0&&(ar=Math.max(.1,Math.min(5,Number(n)))),r!==rr&&(rr=r,or=0,un=!1),ti()},getGravity:ti,applyStrain:ni,injectAcousticPulse:function({polarization:t=`longitudinal`,amplitude:n=.36}={}){if(cr)return;let r=+(t===`transverse`);dr({pulseAmp:Number(n)||.36,pulsePol:r});let i=e.createCommandEncoder({label:`ulg-md-inject-acoustic`}),a=i.beginComputePass();a.setBindGroup(0,rn),a.setPipeline(tt.pipeline),a.dispatchWorkgroups($),a.end(),e.queue.submit([i.finish()])},resetVacfOrigin:function(){if(cr)return;let t=e.createCommandEncoder({label:`ulg-md-reset-vacf`});t.copyBufferToBuffer(ct,0,K,W,W),e.queue.submit([t.finish()])},resetMsdOrigin:function(){if(cr)return;let t=e.createCommandEncoder({label:`ulg-md-reset-msd`});t.copyBufferToBuffer(ut,0,K,0,W),t.copyBufferToBuffer(ct,0,K,W,W),e.queue.submit([t.finish()])},stepBatch:async function(t=10,{readTelemetry:n=!0,temperatureK:r=h,nptBarostatGPa:i=null,nonBlocking:a=!1,dtScale:o=1}={}){if(cr)return null;if(n&&sr){if(a)return null;try{await sr}catch{}if(cr)return null}let s=Math.max(1,Math.trunc(Number(t))),c=Math.max(.05,Math.min(1,Number(o)||1)),u=Number(m)*c,d=Number(r)>0&&Number(g)>0,f=1;if(d&&X>0){let e=Math.max(1,Number(r)),t=Math.max(u,Number(g)),n=Math.exp(-(s*u)/t),i=e+(X-e)*n;f=Math.max(.15,Math.min(6,i/Math.max(.5,X)))**(.5/s)}let p=Math.max(5,Number(r)||300),_=Math.max(10,Math.min(p*.65,er||p*.35)),v=p+_,y=Math.max(5,p-_),b=Math.max(1,Math.min(s,14)),x=Math.max(.5,Math.min(2.8,v/Math.max(10,on))),S=Math.max(.3,Math.min(1.6,y/Math.max(10,sn))),C=Math.max(.96,Math.min(1.018,x**(.5/b))),w=Math.max(.955,Math.min(1.015,S**(.5/b)));if(!un||s>1){let t=e.createCommandEncoder({label:`ulg-md-batch-${s}`});if(!un){let e=dr({collectTelemetry:!1,scaleVel:1,useThermostat:!1,hotScale:1,coldScale:1,dtScale:c}),n=t.beginComputePass({label:`ulg-md-init-forces`});n.setBindGroup(0,rn),ei(n,e),n.end(),un=!0}if(s>1){let e=dr({collectTelemetry:!1,scaleVel:f,useThermostat:d,hotScale:C,coldScale:w,dtScale:c}),n=t.beginComputePass({label:`ulg-md-steps-loop`});n.setBindGroup(0,rn);for(let t=0;t<s-1;t+=1)n.setPipeline(nt.pipeline),n.dispatchWorkgroups($),ei(n,e),n.setPipeline(at.pipeline),n.dispatchWorkgroups($);n.end()}e.queue.submit([t.finish()])}let T=e.createCommandEncoder({label:`ulg-md-final-step`}),E=dr({collectTelemetry:n,scaleVel:f,useThermostat:d,hotScale:C,coldScale:w,dtScale:c}),O=T.beginComputePass({label:`ulg-md-final-pass`});if(O.setBindGroup(0,rn),n&&(O.setPipeline(U.pipeline),O.dispatchWorkgroups(2)),O.setPipeline(nt.pipeline),O.dispatchWorkgroups($),ei(O,E),O.setPipeline(at.pipeline),O.dispatchWorkgroups($),O.end(),n&&T.copyBufferToBuffer(q,0,J,0,512),e.queue.submit([T.finish()]),cn+=s,ln+=s*u,!n)return null;let A=(async()=>{if(await J.mapAsync(F.MAP_READ),cr){try{J.unmap()}catch{}return null}let e=new Int32Array(J.getMappedRange().slice(0,512));J.unmap();let t=e[0]/B,n=e[1]/B,r=t+n,a=e[2]/B,o=e[3]/(ae*D),s=[e[4]/B,e[5]/B,e[6]/B],c=k[0]*k[1]*k[2],d=Math.max(1,3*D-3),f=D*re,p=s[1]/Math.max(1e-6,f),m=rr?.5*(s[0]*s[0]+s[1]*s[1]+s[2]*s[2])/Math.max(1e-6,f):0,h=2*Math.max(1e-9,t-m)/(d*L);X=Number.isFinite(h)&&h>0?h:X,or=rr&&Number.isFinite(p)?p:0;let g=160.2176634,_=(2*t+a)/(3*c)*g,v=[e[7]/B/c*g,e[8]/B/c*g,e[9]/B/c*g],y=[(e[13]/B+e[10]/B)/c*g,(e[14]/B+e[11]/B)/c*g,(e[15]/B+e[12]/B)/c*g],b=Math.max(0,.5*k[2]*(.5*(y[0]+y[1])-y[2])*.1),x=e[81]/oe,S=x>1e-6?Math.max(-1.2,Math.min(1.2,e[80]/oe/x)):0,C=e[82]/oe,w=e[83]/oe,T=e[116]/(se*D),O=Math.max(0,e[117]),A=Math.max(0,e[118]),N=Math.max(0,e[119]),I=e[120]/(se*D),ee=ti(),te=O/D,R=A/D,ie=N/D,ce=Math.sqrt(Math.max(0,o))/Math.max(1.2,j),V=`solid`;ie>=.45?V=`vapor`:ie>=.18&&R+te>=.25?V=`boiling`:(R>=te||ce>=.28)&&(V=`liquid`);let H=new Float32Array(8),U=new Float32Array(8),ue=new Float32Array(8),de=new Float32Array(8);for(let t=0;t<8;t+=1){let n=84+t*4,r=Math.max(0,e[n]);if(H[t]=r,r>0){let i=e[n+1]/B;U[t]=2*i/(3*r*L),ue[t]=e[n+2]/B/r,de[t]=e[n+3]/B/r}}if(Z===P.THERMAL_NEMD){let e=(U[0]+U[1])*.5,t=(U[4]+U[5])*.5;e>1&&(on=e),t>1&&(sn=t)}let et=null;if(Z===P.SHEAR_NEMD&&dn>1e-4){let e=Math.max(10,Math.abs(ue[6]-ue[1])*9822.7||2*dn*9822.7)/Math.max(1e-10,k[1]*.65*1e-10),t=Math.abs(v[0])*1e9;e>1&&t>0&&(et=t/e)}let tt=null;if(Z===P.THERMAL_NEMD){let e=Math.max(1,Math.abs(U[0]-U[4])),t=Math.max(1e-10,.5*k[0]*1e-10),n=Math.max(1e-20,k[1]*k[2]*1e-20),r=.5*(Math.abs(C)+Math.abs(w))*1602176634e-28/(2*n*Math.max(1e-16,u*1e-15));r>0&&(tt=r/(e/t))}if(i!=null&&Number.isFinite(Number(i))){let e=Number(i),t=Math.max(5e-4,Math.min(.012,.065/Math.max(2,z)));if(Z===P.STRAIN){let n=Math.max(.99,Math.min(1.01,1+t*(y[1]-e))),r=Math.max(.99,Math.min(1.01,1+t*(y[2]-e)));(Math.abs(n-1)>1e-5||Math.abs(r-1)>1e-5)&&ni({strainY:n-1,strainZ:r-1})}else{let n=Math.max(.985,Math.min(1.018,1+t*(_-e)));Math.abs(n-1)>1e-5&&ni({strainX:n-1,strainY:n-1,strainZ:n-1})}}let nt=new Float32Array(64),rt=l/64,it=D/c;for(let t=0;t<64;t+=1){let n=(t+.5)*rt,r=4*Math.PI*n*n*rt,i=Math.max(1e-9,le*it*r);nt[t]=e[16+t]/i}let at=c/Math.max(1e-6,an[0]*an[1]*an[2]),W=Math.abs(tr)>.005?Math.max(-.2,Math.min(.49,-Q/tr)):null;return Object.freeze({schema:M,backend:`webgpu`,usedCellList:E.nextBase>0,cellDims:Object.freeze([E.nx,E.ny,E.nz]),experimentMode:Z,totalSteps:cn,timeFs:ln,atomCount:D,boxLengthsA:Object.freeze([...k]),initBoxLengthsA:Object.freeze([...an]),volumeRatio:at,strainX:tr,strainY:Q,shearXY:nr,poissonMeasured:W,kineticEnergyEv:t,potentialEnergyEv:n,totalEnergyEv:r,temperatureK:h,pressureGPa:_,diagPressureGPa:Object.freeze(y),msdA2:o,lindemannRatio:ce,meanCoordination:T,idealCoordination:ne,solidFraction:te,liquidFraction:R,vaporFraction:ie,emergentPhase:V,gravityEnabled:ee.enabled,gravityAccelInternal:ee.accelInternal,gravityAccelAPerPs2:ee.accelAPerPs2,meanYFrac:I,vacf:S,momentum:s,stressOffDiagGPa:v,surfaceTensionNPerM:b,nemdViscosityPaS:et,nemdThermalCondWPerMK:tt,slabTempK:U,slabVx:ue,slabVy:de,rdf:nt})})();sr=A;try{return await A}finally{sr===A&&(sr=null)}},readPositionsAndVelocities:async function(){let t=e.createBuffer({size:W,usage:F.MAP_READ|F.COPY_DST}),n=e.createBuffer({size:W,usage:F.MAP_READ|F.COPY_DST}),r=e.createCommandEncoder({label:`ulg-md-read-pos-vel`});r.copyBufferToBuffer(st,0,t,0,W),r.copyBufferToBuffer(ct,0,n,0,W),e.queue.submit([r.finish()]);try{await Promise.all([t.mapAsync(F.MAP_READ),n.mapAsync(F.MAP_READ)]);let e=new Float32Array(t.getMappedRange().slice(0,W)),r=new Float32Array(n.getMappedRange().slice(0,W));return t.unmap(),n.unmap(),{positions:e,velocities:r}}finally{t.destroy(),n.destroy()}},destroy(){cr=!0;for(let e of[ot,st,ct,lt,ut,K,q,J,nn])try{e.destroy()}catch{}}})}function R(e){let t=Math.max(1e-9,e[0]*e[1]*e[2]),n=1/Math.cbrt(t);return[e[0]*n,e[1]*n,e[2]*n]}function z(e,t){let n=1/0,r=t[0],i=t[1],a=t[2];for(let t=0;t<e.length;t+=1){let o=e[t];for(let s=t;s<e.length;s+=1){let c=e[s];for(let e=-1;e<=1;e+=1)for(let l=-1;l<=1;l+=1)for(let u=-1;u<=1;u+=1){if(t===s&&e===0&&l===0&&u===0)continue;let d=(c[0]+e-o[0])*r,f=(c[1]+l-o[1])*i,p=(c[2]+u-o[2])*a,m=Math.hypot(d,f,p);m>1e-6&&m<n&&(n=m)}}}return Number.isFinite(n)?n:1/Math.SQRT2}function re(e=`fcc`){let t=String(e||`fcc`).trim(),n=t.toLowerCase(),i=r()?.getStructure?.(t)||null;if(i&&Array.isArray(i.basisFractional)&&i.basisFractional.length>0&&n!==`fcc`&&n!==`bcc`&&n!==`hcp`&&n!==`diamond`&&n!==`fcc-a1`&&n!==`bcc-a2`&&n!==`hcp-a3`&&n!==`diamond-a4`){let e=Math.max(.45,Math.min(3.5,Number(i.cOverA)||1)),t=i.crystalSystem===`hexagonal`||i.crystalSystem===`trigonal`,n=[],r=e=>(e%1+1)%1;if(t){let t=new Set,a=(e,i,a)=>{let o=r(e),s=r(i),c=r(a),l=`${Math.round(o*1e3)}:${Math.round(s*1e3)}:${Math.round(c*1e3)}`;t.has(l)||(t.add(l),n.push([o,s,c]))};for(let e of i.basisFractional){let t=Number(e[0])||0,n=Number(e[1])||0,r=Number(e[2])||0;a(t-.5*n,.5*n,r),a(t-.5*n+.5,.5*n+.5,r)}let o=R([1,Math.SQRT3||Math.sqrt(3),e]),s=z(n,o);if(n.length>0&&Number.isFinite(s)&&s>.08)return{basis:n,basisCount:n.length,cellScale:o,rNnPerA:s,idealCoordination:Math.max(2,Math.trunc(Number(i.coordinationNumber)||6)+Math.max(0,Math.trunc(Number(i.secondShellCoord)||0))),ice9StructureId:i.id}}else{for(let e of i.basisFractional)n.push([r(Number(e[0])||0),r(Number(e[1])||0),r(Number(e[2])||0)]);let t=R([1,1,e]),a=z(n,t);if(n.length>0&&Number.isFinite(a)&&a>.08)return{basis:n,basisCount:n.length,cellScale:t,rNnPerA:a,idealCoordination:Math.max(2,Math.trunc(Number(i.coordinationNumber)||6)+Math.max(0,Math.trunc(Number(i.secondShellCoord)||0))),ice9StructureId:i.id}}}if(n===`bcc`||n===`bcc-a2`||n.startsWith(`cscl`)||n===`ice-vii`)return{basis:[[0,0,0],[.5,.5,.5]],basisCount:2,cellScale:[1,1,1],rNnPerA:Math.sqrt(3)/2,idealCoordination:14};if(n===`diamond`||n===`diamond-a4`||n===`lonsdaleite-2h`||n.startsWith(`zincblende`)||n.startsWith(`cristobalite`)||n===`ice-ih`||n===`ice-ic`||n===`ice-ix`||n===`alpha-quartz`)return{basis:[[0,0,0],[.5,.5,0],[.5,0,.5],[0,.5,.5],[.25,.25,.25],[.75,.75,.25],[.75,.25,.75],[.25,.75,.75]],basisCount:8,cellScale:[1,1,1],rNnPerA:Math.sqrt(3)/4,idealCoordination:4};if(n===`graphite-a9`||n===`hexagonal-bk`){let e=[[0,0,0],[.5,.1667,0],[.5,.5,0],[0,.6667,0],[0,.1667,.5],[.5,.3333,.5],[.5,.6667,.5],[0,.8333,.5]],t=R([.78,1.35,1.48]);return{basis:e,basisCount:8,cellScale:t,rNnPerA:z(e,t),idealCoordination:3}}if(n===`amorphous-coal`||n===`fused-silica`){let e=[[.06,.11,.08],[.54,.42,.12],[.46,.09,.57],[.09,.58,.49],[.28,.29,.31],[.79,.71,.27],[.73,.24,.78],[.22,.78,.74]],t=[1,1,1];return{basis:e,basisCount:8,cellScale:t,rNnPerA:z(e,t),idealCoordination:3}}if(n===`rhombohedral-a7-hopper`){let e=[[0,0,0],[.5,.5,.06],[.5,0,.47],[0,.5,.53]],t=R([1,1,1.18]);return{basis:e,basisCount:4,cellScale:t,rNnPerA:z(e,t),idealCoordination:6}}if(n===`bct-a5`){let e=[[0,0,0],[.5,.5,.5],[0,.5,.25],[.5,0,.75]],t=R([1,1,.546]);return{basis:e,basisCount:4,cellScale:t,rNnPerA:z(e,t),idealCoordination:6}}return n===`hcp`||n===`hcp-a3`?{basis:[[0,0,0],[.5,.5,0],[0,1/3,.5],[.5,5/6,.5]],basisCount:4,cellScale:[1/Math.SQRT2,Math.sqrt(3)/Math.SQRT2,Math.sqrt(8/3)/Math.SQRT2],rNnPerA:1/Math.SQRT2,idealCoordination:12}:{basis:[[0,0,0],[.5,.5,0],[.5,0,.5],[0,.5,.5]],basisCount:4,cellScale:[1,1,1],rNnPerA:1/Math.SQRT2,idealCoordination:12}}function ie(e=`fcc`,t=2,n=1.25){let r=re(e),i=Math.max(2,Math.trunc(Number(t)||2)),a=Math.max(1.15,Number(n)||1.25)/.48;return r.cellScale.map(e=>Math.max(i,Math.ceil(a*r.rNnPerA/Math.max(.25,e))))}function B({crystalStructure:e=`fcc`,latticeConstantA:t=4.05,targetVolumePerSiteA3:n=null}={}){let r=re(e),i=Number(n),a=Number.isFinite(i)&&i>0?Math.max(2,Math.cbrt(r.basisCount*i)):Math.max(2,Number(t)||4.05);return{basisCount:r.basisCount,cellScale:r.cellScale,latticeConstantA:a,rNearestNeighborA:a*r.rNnPerA,idealCoordination:r.idealCoordination}}function ae({crystalStructure:e=`fcc`,cellsPerSide:t=3,cellsVec:n=null,vacuumZFactor:r=1,chamberScale:i=1,vacancyFraction:a=0,latticeConstantA:o=4.05,targetVolumePerSiteA3:s=null,massU:c=26.982,temperatureK:l=300,seed:u=1337}={}){let d=Math.max(2,Math.trunc(t)),f=Array.isArray(n)?Math.max(2,Math.trunc(n[0])):d,p=Array.isArray(n)?Math.max(2,Math.trunc(n[1])):d,m=Array.isArray(n)?Math.max(2,Math.trunc(n[2])):d,h=Math.max(1,Number(r)||1),g=Math.max(1,Math.min(3,Number(i)||1)),_=Math.max(0,Math.min(.08,Number(a)||0)),v=String(e||`fcc`).toLowerCase(),y=re(v),b=Number(s),x=Number.isFinite(b)&&b>0?Math.max(2,Math.cbrt(y.basisCount*b)):Number(o),S=y.basis,C=y.cellScale,w=x*y.rNnPerA,T=y.idealCoordination,E=u>>>0,D=()=>((E=Math.imul(1664525,E)+0x3c6ef35f>>>0)+.5)/4294967296,O=()=>Math.sqrt(-2*Math.log(D()))*Math.cos(2*Math.PI*D()),k=S.length,A=k*f*p*m,j=null,M=0;if(_>0&&A>=64){M=Math.max(1,Math.min(Math.floor(A*.05),Math.round(A*_)));let e=Math.max(3,Math.floor(A/(M+1)));j=new Set;for(let t=1;t<=M;t+=1)j.add((t*e+Math.floor(e*.5))%A);M=j.size}let N=A-M,P=new Float32Array(N*4),F=new Float32Array(N*4),I=x*C[0],ee=x*C[1],te=x*C[2],ne=f*I,R=p*ee,z=m*te,ie=ne*g,B=R*g,ae=z*h*g,oe=g>1.01?.5*(ie-ne):0,se=g>1.01?.5*(B-R):0,ce=h>1.01||g>1.01?.5*(ae-z):0,le=Math.sqrt(Math.max(1e-9,L*l/Math.max(c,1e-6))),V=0,H=0,U=0,ue=0,de=0;for(let e=0;e<f;e+=1)for(let t=0;t<p;t+=1)for(let n=0;n<m;n+=1)for(let r=0;r<k;r+=1){let i=j!==null&&j.has(V);if(V+=1,i)continue;let a=S[r],o=H*4;P[o+0]=(e+a[0])*I+oe,P[o+1]=(t+a[1])*ee+se,P[o+2]=(n+a[2])*te+ce,P[o+3]=1;let s=O()*le,l=O()*le,u=O()*le;F[o+0]=s,F[o+1]=l,F[o+2]=u,F[o+3]=c,U+=s,ue+=l,de+=u,H+=1}U/=N,ue/=N,de/=N;let et=0;for(let e=0;e<N;e+=1){let t=e*4,n=F[t+0]-U,r=F[t+1]-ue,i=F[t+2]-de;F[t+0]=n,F[t+1]=r,F[t+2]=i,et+=.5*c*(n*n+r*r+i*i)}let tt=.5*(3*N-3)*L*l,nt=et>0?Math.sqrt(tt/et):0;for(let e=0;e<N;e+=1){let t=e*4;F[t+0]*=nt,F[t+1]*=nt,F[t+2]*=nt}return{crystalStructure:v,atomCount:N,rNearestNeighborA:w,idealCoordination:T,positions:P,velocities:F,boxLengthsA:[ie,B,ae]}}var t=e({deriveCompoundBundleWebGpu:()=>it}),se=`ulg.compound.recursive-pipeline-webgpu.v1`,ce=`ulg-recursive-compound-feedback-webgpu.v1`,le=602214076e15,V=8.314462618,H=1602176634e-28,U=1602176634e-28,ue=88541878128e-22,de=529177210903e-22;function et(e){let t=h(e),n=t.reduce((e,t)=>Math.max(e,t.n),0);if(n===1)return!0;let r=t.find(e=>e.n===n&&e.l===1)?.occupancy??0;return r>0&&(r>=n||n===2&&r>=1||n===3&&r>=2||n>=6&&r>=5)}var tt=Object.freeze([{id:`rocksalt-B1`,spaceGroup:`Fm-3m (225)`,madelung:1.74756,coord:6,packing:.68,stoich:`AB`},{id:`cscl-B2`,spaceGroup:`Pm-3m (221)`,madelung:1.76267,coord:8,packing:.72,stoich:`AB`},{id:`zincblende-B3`,spaceGroup:`F-43m (216)`,madelung:1.63806,coord:4,packing:.56,stoich:`AB`},{id:`fluorite-C1`,spaceGroup:`Fm-3m (225)`,madelung:2.51939,coord:8,packing:.66,stoich:`AB2`},{id:`rutile-C4`,spaceGroup:`P4_2/mnm (136)`,madelung:2.408,coord:6,packing:.62,stoich:`AB2`},{id:`corundum-D51`,spaceGroup:`R-3c (167)`,madelung:4.1719,coord:6,packing:.65,stoich:`A2B3`},{id:`cristobalite-C9`,spaceGroup:`Fd-3m (227)`,madelung:2.201,coord:4,packing:.43,stoich:`AX2-covalent`}]);function nt(e){let t=c(e).elements.map(e=>({sym:e.symbol,Z:e.Z,count:e.count}));if(t.length===0)throw RangeError(`Cannot parse formula: ${e}`);let n=[];for(let e of t)for(let t=0;t<e.count&&n.length<12;t+=1)n.push({sym:e.sym,Z:e.Z,r:oe(e.Z)});if(n.length===1)return[{Z:n[0].Z,x:0,y:0,z:0}];if(n.length===2){let e=Math.max(1.4,(n[0].r+n[1].r)*.88);return[{Z:n[0].Z,x:-.5*e,y:0,z:0},{Z:n[1].Z,x:.5*e,y:0,z:0}]}let r=new Map;for(let e of n)r.set(e.Z,(r.get(e.Z)||0)+1);n.sort((e,t)=>{let n=+(e.Z===1),i=+(t.Z===1);if(n!==i)return n-i;let a=r.get(e.Z)||99,o=r.get(t.Z)||99;if(a!==o)return a-o;let s=u(e.Z),c=u(t.Z);return Math.abs(s-c)>.05?s-c:t.Z-e.Z});let i=n[0],a=n.slice(1),o=[[.8165,.5774,0],[-.8165,.5774,0],[0,-.5774,.8165],[0,-.5774,-.8165],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[.577,.577,.577]],s=v(i.Z),l=a.length===2&&(s===4||s===2),d=[{Z:i.Z,x:0,y:0,z:0}];for(let e=0;e<a.length;e+=1){let t=a[e],n=Math.max(1.75,(i.r+t.r)*1.15),r=o[e%o.length];l&&(r=e===0?[1,0,0]:[-1,0,0]),d.push({Z:t.Z,x:r[0]*n,y:r[1]*n,z:r[2]*n})}return d}function rt(e,{crystalStructure:t=null,latticeConstantA:n=5.2,cellsPerSide:a=2,paulingIonicity:o=.65}={}){let s=i(e),l=t||s.impliedStructureId||`rocksalt-B1`,f=r().getStructure(l),p=String(l||``).toLowerCase();if(f&&!p.includes(`molecular`)&&!p.includes(`alloy`))return d(s.expandedFormula,f,{latticeConstantA:n,cellsPerSide:a,paulingIonicity:o});let m=c(s.expandedFormula),h=m.elements.map(e=>({sym:e.symbol,Z:e.Z,count:e.count,en:u(e.Z),rA:Math.max(.45,Math.min(2.3,oe(e.Z)*.529177))}));if(h.length===0)throw RangeError(`Cannot build crystal for formula: ${e}`);let g=[...h].sort((e,t)=>e.en-t.en||t.Z-e.Z),_=g[0],v=g[g.length-1],y=g.length,b=g.map((e,t)=>y===1?0:t===0?Number((o*(g.length===2?Math.max(1,v.count/_.count):1)).toFixed(2)):t===y-1?Number((-o*Math.max(1,_.count/v.count)).toFixed(2)):0),x,S=`Fm-3m (225)`,C=1,w=String(l||`rocksalt-B1`).toLowerCase();if(w.includes(`rocksalt`)||w.includes(`b1`))S=`Fm-3m (225)`,x=[[0,0,0,0],[.5,.5,0,0],[.5,0,.5,0],[0,.5,.5,0],[.5,0,0,1],[0,.5,0,1],[0,0,.5,1],[.5,.5,.5,1]];else if(w.includes(`cscl`)||w.includes(`b2`))S=`Pm-3m (221)`,x=[[0,0,0,0],[.5,.5,.5,1]];else if(w.includes(`zincblende`)||w.includes(`b3`))S=`F-43m (216)`,x=[[0,0,0,0],[.5,.5,0,0],[.5,0,.5,0],[0,.5,.5,0],[.25,.25,.25,1],[.75,.75,.25,1],[.75,.25,.75,1],[.25,.75,.75,1]];else if(w.includes(`fluorite`)||w.includes(`c1`))S=`Fm-3m (225)`,x=[[0,0,0,0],[.5,.5,0,0],[.5,0,.5,0],[0,.5,.5,0],[.25,.25,.25,1],[.75,.25,.25,1],[.25,.75,.25,1],[.25,.25,.75,1],[.75,.75,.25,1],[.75,.25,.75,1],[.25,.75,.75,1],[.75,.75,.75,1]];else if(w.includes(`rutile`)||w.includes(`c4`))S=`P4_2/mnm (136)`,C=.65,x=[[0,0,0,0],[.5,.5,.5,0],[.305,.305,0,1],[.695,.695,0,1],[.805,.195,.5,1],[.195,.805,.5,1]];else if(w.includes(`corundum`)||w.includes(`d51`))S=`R-3c (167)`,C=1.35,x=[[.16,.16,.15,0],[.66,.66,.35,0],[.16,.66,.65,0],[.66,.16,.85,0],[0,.42,.25,1],[.42,0,.25,1],[.5,.5,.08,1],[0,.92,.75,1],[.92,0,.75,1],[.5,.5,.58,1]];else if(w.includes(`cristobalite`)||w.includes(`c9`))S=`Fd-3m (227)`,x=[[0,0,0,0],[.5,.5,0,0],[.5,0,.5,0],[0,.5,.5,0],[.25,.25,.25,0],[.75,.75,.25,0],[.75,.25,.75,0],[.25,.75,.75,0],[.125,.125,.125,1],[.875,.875,.125,1],[.875,.125,.875,1],[.125,.875,.875,1],[.625,.625,.125,1],[.375,.375,.125,1],[.375,.625,.875,1],[.625,.375,.875,1],[.625,.125,.625,1],[.375,.875,.625,1],[.375,.125,.375,1],[.625,.875,.375,1],[.125,.625,.625,1],[.875,.375,.625,1],[.875,.625,.375,1],[.125,.375,.375,1]];else{S=w.includes(`alloy`)?`Fm-3m (225)`:`P1 (molecular crystal)`;let e=nt(s.expandedFormula),t=[[.25,.25,.25],[.75,.75,.25],[.75,.25,.75],[.25,.75,.75]],r=.529177/Math.max(2.5,n);x=[];for(let n of t)if(w.includes(`alloy`)){let e=x.length%g.length;x.push([n[0],n[1],n[2],e])}else for(let t of e){let e=Math.max(0,g.findIndex(e=>e.Z===t.Z));x.push([n[0]+t.x*r*.72,n[1]+t.y*r*.72,n[2]+t.z*r*.72,e])}}let T=Math.max(2.6,Number(n)||5.2),E=T*C,D=Math.max(1,Math.min(3,Math.trunc(a))),O=D*T,k=D*T,A=D*E,j=[];for(let e=0;e<D;e+=1)for(let t=0;t<D;t+=1)for(let n=0;n<D;n+=1)for(let[r,i,a,o]of x){let s=o===1?g.length-1:Math.min(g.length-1,o),c=g[s],l=(e+r+10)%D*T,u=(t+i+10)%D*T,d=(n+a+10)%D*E;j.push({x:l,y:u,z:d,Z:c.Z,charge:b[s]??0,rA:c.rA,spIdx:s})}let M=j.length,N=new Float32Array(M*4),P=new Float32Array(M*4);for(let e=0;e<M;e+=1){let t=j[e];N[e*4+0]=t.x,N[e*4+1]=t.y,N[e*4+2]=t.z,N[e*4+3]=t.rA,P[e*4+0]=t.Z,P[e*4+1]=t.charge,P[e*4+2]=t.rA,P[e*4+3]=t.spIdx}let F=[],I=T*(w.includes(`cristobalite`)||w.includes(`c9`)?.28:w.includes(`cscl`)||w.includes(`b2`)?.94:w.includes(`rocksalt`)||w.includes(`b1`)?.58:w.includes(`zincblende`)||w.includes(`b3`)||w.includes(`fluorite`)||w.includes(`c1`)?.52:.78);for(let e=0;e<M;e+=1)for(let t=e+1;t<M;t+=1){if(g.length>=2&&!w.includes(`alloy`)&&j[e].spIdx===j[t].spIdx)continue;let n=Math.hypot(j[e].x-j[t].x,j[e].y-j[t].y,j[e].z-j[t].z);n>.55&&n<=I&&F.push(e,t)}let L=g.map((e,t)=>Object.freeze({Z:e.Z,symbol:e.sym,formalCharge:b[t]??0,radiusA:e.rA,count:j.filter(e=>e.spIdx===t).length}));return Object.freeze({formula:m.canonicalFormula,prototype:t,spaceGroup:S,latticeConstantA:T,boxLengthsA:Object.freeze([O,k,A]),atomCount:M,positions:N,speciesMeta:P,bonds:new Uint32Array(F),bondCount:F.length/2,speciesLegend:Object.freeze(L)})}async function it(e,t,{temperatureK:n=300,runLiveMd:a=!0,mdSteps:d=12,mdCellsPerSide:p=3,reactionContext:_=null,crystalStructureId:S=null,ice9Structure:C=null,oxideFilmThicknessNm:w=null,closureRegistry:T=null}={}){let E=String(t||``).trim(),D=i(E),O=D.expandedFormula||D.asciiInput,A=r(),j=C||(S?A.getStructure(S):null),M=D.isExpandedAlias;if(!j&&D.impliedStructureId)j=A.getStructure(D.impliedStructureId);else if(!j&&M){let e=A.listPolymorphsForMaterial(D.materialKey);e?.defaultStructureId&&(j=A.getStructure(e.defaultStructureId))}let P=c(O),F=P.elements.map(e=>({sym:e.symbol,Z:e.Z,count:e.count})),I=P.sites,L=Object.fromEntries(F.map(e=>[e.sym,e.count]));if(F.length===0)throw RangeError(`Invalid compound formula: ${t}`);let ee=0,te=0,R=0,z=0,re=0,oe=0,it=!0,at=1/0,W=-1/0,G=0;for(let e of I){let t=l(e.Z,e.A);ee+=e.Z*e.count,te+=t.A*e.count,R+=t.bindingEnergyMeV*e.count,z+=e.atomicMassU*e.count,re+=(m[e.Z-1]||t.atomicMassU)*e.count,oe=Math.max(oe,t.chargeRadiusFm),G+=e.count,et(e.Z)||(it=!1);let n=u(e.Z);n<at&&(at=n),n>W&&(W=n)}let ot=z/Math.max(1e-6,re),st=0,ct=0;for(let e of I)e.Z===1&&(st+=e.atomicMassU*e.count,ct+=e.count);let lt=ct>0?st/ct:m[0],ut=Math.max(0,W-at),dt=1-Math.exp(-.25*ut*ut),K=function(e){if(!Array.isArray(e)||e.length!==2)return null;let t=[...e].sort((e,t)=>e.count-t.count);if(t[0].count!==1||t[1].count!==2)return null;let n=t[0],r=t[1],i=h(n.Z),a=i.reduce((e,t)=>Math.max(e,t.n),0),o=i.find(e=>e.n===a&&e.l===1)?.occupancy??0,s=i.find(e=>e.n===a&&e.l===0)?.occupancy??0,c=h(r.Z),l=c.reduce((e,t)=>Math.max(e,t.n),0),d=c.find(e=>e.n===l&&e.l===1)?.occupancy??0;return o===2&&s===2&&a>=3&&d===4&&u(r.Z)>u(n.Z)+.35?Object.freeze({center:n,ligand:r,maxNA:a,maxNX:l}):null}(F),q=j?.bondingTopology||null,J=j?q===x.COVALENT_SP3||q===x.COVALENT_SP2_LAYERED||q===x.COVALENT_NETWORK||q===x.AMORPHOUS_SP2_SP3:!!K,en=j?b(q)||!J&&!f(q)&&q!==x.HBOND_NETWORK&&q!==x.VDW_MOLECULAR&&!it&&dt>=.3:!J&&!it&&dt>=.3,tn=!J&&!en&&(f(q)||!j&&!it),nn=z*.001,rn=nn/le,Y=null,an=G<=10&&ee%2==0;if(e&&typeof e.createBuffer==`function`&&an){let t=nt(O);try{Y=await k(e,t,{maxScf:25,volDim:20,basisName:`auto`})}catch{Y=null}}let X=`molecular-fcc`,on=`P1 (molecular)`,sn=4.5,cn=1e3,ln=22e8,un=0,Z=.45,dn=Number.isFinite(Y?.homoEnergyHa)&&Y.homoEnergyHa<-.05?-Y.homoEnergyHa*27.211386245988:null,er=dn==null?Y?Math.max(1.2,Math.min(13.5,Y.homoLumoGapEv*.45)):5.5:Math.max(1.5,Math.min(13.5,dn*.74)),tr=tn,Q=273,nr=373,rr=260,ir=e=>{let t=h(e),n=t.reduce((e,t)=>Math.max(e,t.n),1);if(n===1)return e===1?.37:.32;let r=0,i=0,a=0;for(let e of t)e.n===n&&(e.l===0||e.l===1)?r+=e.occupancy:e.n===n-1?i+=e.occupancy:a+=e.occupancy;let o=Math.max(1,e-(.35*Math.max(0,r-1)+.85*i+a)),s=n<=3?n:3.4+.3*(n-3);return Math.max(.55,Math.min(2.4,.385*s*s/o**.68))},ar=(e,t)=>{let n=h(e),r=n.reduce((e,t)=>Math.max(e,t.n),1);if(t>0){let e=Math.max(1,r-1),i=e<=3?e:3.4+.25*(e-3),a=n.some(e=>e.l===2&&e.occupancy>0&&e.occupancy<10),o=(.275*i*i+.22)*(a?.62:1);return Math.max(.45,Math.min(1.85,o/Math.max(1,t)**.36))}return Math.max(1.25,Math.min(2.25,ir(e)+.72+.08*Math.abs(t)))};if(J){let e=[...F].sort((e,t)=>u(e.Z)-u(t.Z)),t=K?K.center:e[0],n=K?K.ligand:e[e.length-1],r=q===x.COVALENT_SP3,i=q===x.COVALENT_SP2_LAYERED,a=q===x.AMORPHOUS_SP2_SP3||j?.disorderCorrelationLengthA!=null&&Number(j.disorderCorrelationLengthA)>0,o=Math.max(1.15,ir(t.Z)+ir(n.Z)-.045*ut),s=Math.max(13e-11,o*(r?1.15:i?1.07:.87)*1e-10),c=(K?8*s:4*s)/Math.sqrt(3),l=K?Math.max(2e-29,c**3/8)*(G/3):Math.max(8e-30,c**3/4)*(G/2),d=j?Math.max(.14,Math.min(.76,j.packingFactor)):K?.43:.36,f=j?(K?.43:.36)/d:1,p=Math.max(8e-30,l*f);X=j?j.id:`cristobalite-C9`,on=j?`${j.spaceGroup.symbol} (${j.spaceGroup.number})`:`Fd-3m (227)`;let m=j?Math.max(1,j.atomsPerConventionalCell/Math.max(1,G)):8;sn=Math.cbrt(p*m)*1e10,cn=Math.max(1200,Math.min(9e3,rn/p));let h=Math.max(2.2,Math.min(6.4,34e-11/s*(1.28+.46*ut))),g=j?Math.sqrt(Math.max(2,j.coordinationNumber)/4):1,_=K?G/3:G/2;Z=Math.max(5.5,Math.min(22,2.55*h*_*g));let v=r?2.65:i?2.2/Math.max(1.4,j?.interlayerGapRatio||2.3)**2.1:a?.62:.88;ln=Math.max(i||a?14e9:18e9,Math.min(44e10,Z*H*v/p*(1/Math.max(.45,f)))),un=(i?.38:a?.44:.72)*ln,er=Math.max(4.2,Math.min(10.5,4.2+2.6*ut+(j?.coordinationNumber>=6?-.4:0))),tr=!1,rr=Math.max(280,Math.min(1950,165*Math.sqrt(ln*1e-9/Math.max(.5,cn*.001)))),Q=Math.max(1150,Math.min(3400,145*(3/Math.max(2,G)*Z)+220)),nr=Math.max(Q*1.35,Q+750)}else if(en){let e=[...F].sort((e,t)=>u(e.Z)-u(t.Z)),t=e[0];e[e.length-1];let n=F.map(e=>e.count).sort((e,t)=>e-t),r=n.length>=2&&n[0]===1&&n[1]===2?`AB2`:n.length>=2&&n[0]===2&&n[1]===3?`A2B3`:`AB`,i=.5*(at+W),a=e.filter((t,n)=>n===0||n<e.length-1&&u(t.Z)<=i),o=e.filter((t,n)=>n===e.length-1||n>0&&u(t.Z)>i),s=new Set(a.map(e=>e.Z)),c=Math.max(1,a.reduce((e,t)=>e+t.count,0)),l=o.reduce((e,t)=>e+Math.max(1,Math.min(3,8-v(t.Z)))*t.count,0),d=Math.max(1,o.reduce((e,t)=>e+t.count,0)),f=Math.max(1,Math.min(3,Math.round(l/d))),p=Math.max(1,Math.min(4,Math.round(l/c))),m=Math.max(1,Math.min(6,p*f)),g=a.reduce((e,t)=>{let n=Math.max(1,Math.min(4,v(t.Z)<=4?v(t.Z):p));return e+ar(t.Z,n)*t.count},0)/c,_=o.reduce((e,t)=>{let n=Math.max(1,Math.min(3,8-v(t.Z)));return e+ar(t.Z,-n)*t.count},0)/d,y=g/Math.max(.5,_),b=Math.max(175e-12,(g+_)*1e-10),S,C;if(j){let e=Math.max(1.4,Math.abs(Number(j.madelungAlpha)||2.1));S={id:j.id,spaceGroup:`${j.spaceGroup.symbol} (${j.spaceGroup.number})`,madelung:e,coord:j.coordinationNumber,packing:Math.max(.35,Math.min(.76,j.packingFactor))},C=-(S.madelung*m*U*U/(4*Math.PI*ue*b))*(1-1/9)}else{let e=tt.filter(e=>!(e.stoich!==r||e.id===`cscl-B2`&&y<.732));S=e[0]||tt[0],C=1/0;for(let t of e.length?e:tt){let e=-(t.madelung*m*U*U/(4*Math.PI*ue*b))*(1-1/9);e<C&&(C=e,S=t)}}X=S.id,on=S.spaceGroup;let w=F.length>2&&G>6?Math.max(1,G/5.5):1;Z=Math.max(1.8,Math.min(14,Math.abs(C)/H/(F.length>2?1.8:Math.max(1,r===`A2B3`?2.5:1))));let T=q===x.IONIC_SPINEL?.72:r===`A2B3`&&p>=3||q===x.IONIC_CORUNDUM?.58:r===`AB2`&&p>=4&&S.coord===6?.62:1,E=Math.max(18e-30,F.reduce((e,t)=>{let n=s.has(t.Z),r=n?Math.max(1,Math.min(4,v(t.Z)<=4?v(t.Z):p)):Math.max(1,Math.min(3,8-v(t.Z))),i=ar(t.Z,n?r:-r)*1e-10;return e+4*Math.PI/3*i**3*t.count},0)*T/S.packing);cn=Math.max(600,Math.min(24e3,rn/E));let D=E/w,O=j?Math.max(.5,j.atomsPerConventionalCell/Math.max(1,G)):null;sn=O==null?Math.cbrt(Math.max(16e-30,D)*4)*1e10:Math.cbrt(Math.max(16e-30,E*O))*1e10,ln=Math.max(8e9,8*Math.abs(C)/(9*Math.max(16e-30,D))),un=(q===x.IONIC_SPINEL||q===x.IONIC_CORUNDUM?.56:.44)*ln,er=h(t.Z).find(e=>e.l===2&&e.occupancy>0&&e.occupancy<10)?Math.max(1.8,Math.min(4.2,1.55+1.15*dt)):Math.max(2.5,Math.min(11.5,3.2+5.5*dt)),tr=!1,rr=Math.max(150,Math.min(q===x.IONIC_SPINEL?1250:950,120*Math.sqrt(ln*1e-9/(cn*.001)))),Q=Math.max(450,Math.min(3100,145*Z+120)),nr=Math.max(Q*1.45,Q+550)}else if(tn){X=j?j.id:`fcc-alloy`,on=j?`${j.spaceGroup.symbol} (${j.spaceGroup.number})`:`Fm-3m (225)`;let e=j?.7405/Math.max(.18,Math.min(.8,j.packingFactor)):1,t=F.reduce((e,t)=>{let n=Math.max(1.05,Math.min(1.65,ir(t.Z)*1.04))*1e-10;return e+4*Math.PI/3*n**3*t.count},0)*e,n=F.reduce((e,t)=>e+Math.max(1,v(t.Z))*t.count,0)/Math.max(1,G),r=Math.cbrt(t/Math.max(1,G)*3/(4*Math.PI))/de;cn=Math.max(600,Math.min(24e3,rn/Math.max(1e-29,t)));let i=j?Math.max(1,j.atomsPerConventionalCell):4;sn=Math.cbrt(t/Math.max(1,G)*i)*1e10,Z=Math.max(.6,Math.min(9.5,1.45*n/Math.max(1.4,r)*G*.65)),ln=Math.max(5e9,1.9*Z*H/Math.max(1e-29,t)/Math.max(.6,e)),un=.44*ln,er=0,tr=!0,rr=Math.max(60,Math.min(1200,118*Math.sqrt(ln*1e-9/(cn*.001)))),Q=Math.max(250,Math.min(3600,360*Z/Math.max(1,G)+120)),nr=Math.max(Q*1.5,Q+600)}else{let e=Y?.dipoleDebye??(ut>.3?1.4*ut:0),t=!!L.H,r=!!(L.N||L.O||L.F),i=(L.N||0)*1+(L.O||0)*2+(L.F||0)*3,a=t&&r?.21*Math.min(L.H,i):0,o=a>0?a*.095*(1-Math.sqrt(m[0]/Math.max(.5,lt))):0,s=.012*re**.72+.045*e*e;Z=Math.max(.01,s+a+o);let c=t&&r?.52:.64,l=F.reduce((e,t)=>{let n=t.Z===1?1.15:Math.min(2.3,ir(t.Z)+.85);return e+4*Math.PI/3*n**3*t.count*(G>1?c:1)},0),u=j?Math.max(.24,Math.min(.76,j.packingFactor*(t&&r?1.24:1))):t&&r?.44:.5,d=Math.max(12e-30,l*1e-30/u);j&&(X=j.id,on=`${j.spaceGroup.symbol} (${j.spaceGroup.number})`),cn=Math.max(40,Math.min(4500,rn/d));let f=j?Math.max(1,j.atomsPerConventionalCell/Math.max(1,G)):4;sn=Math.cbrt(d*f)*1e10;let p=j?(u/.44)**1.6:1;ln=Math.max(2e8,Z*H/d*1.8*p),Q=Math.max(12,Math.min(600,460*Z+12)),un=n<Q?.35*ln:0,nr=Math.max(Q*1.18+5,Z*H*le/(t&&r?132:94)),rr=Math.max(60,Math.min(450,Q*.9*Math.sqrt(p)/Math.sqrt(Math.max(.2,ot))))}let or=Math.max(2,F.reduce((e,t)=>e+Math.max(1,v(t.Z))*t.count,0)),sr=cn/Math.max(1e-27,rn),cr=sr*or,lr=3713e-17*Math.sqrt(Math.max(1e24,cr)),ur=1,dr=1/0;if(!tr){if(en||J){let e=Math.max(2.854,Math.max(er+1.8,(er>6.8&&en?1.56:1.25)*er)),t=1/Math.max(.25,1-(2.254/e)**2),n=1+(lr/e)**2*(.34+.08*t);ur=Math.max(1.15,Math.min(3.4,Math.sqrt(n))),dr=n+(J?1.15*dt**2+.7:Math.max(1.2,5.4*dt**1.6*(.65+.35*Math.min(2.5,or/8))))}else{let e=Math.max(12,er+10.5),t=Math.min(.65,.22*(lr/e)**2),r=(1+2*t)/Math.max(.18,1-t);ur=Math.max(1.02,Math.min(2.2,Math.sqrt(r)));let i=G===3&&!L.H&&F.some(e=>e.count===1&&v(e.Z)===4)||G===5&&L.H===4&&F.length===2,a=Y?.dipoleDebye??(ut>.3?1.4*ut:0),o=i?0:a,s=!!L.H,c=!!(L.N||L.O||L.F),l=s&&c&&o>.8?2.65:1,u=o*(s&&c&&Y?.dipoleDebye!=null?1.45:1)*333564e-35,d=Math.max(80,Math.min(450,Math.max(n,Q*1.05))),f=r+sr*l*u*u/(9*ue*1380649e-29*d)*(r+2)**2;dr=Math.max(r,(f+Math.sqrt(f*f+8*r*r))/4)}}let $=null;if(e&&typeof e.createBuffer==`function`){let t=tr?{mode:0,conductionElectronDensityPerM3:Math.max(1e27,cn/Math.max(1e-27,rn)*G),interbandOscillators:[],pathLengthM:.2}:{mode:2,electronicGapEv:Math.max(.25,er),refractiveIndex:ur,densityCrossSectionPerM:.0072973525693*Math.cbrt(Math.max(1e24,sr)),pathLengthM:.2};$=(await g(e,[t]))?.results?.[0]??null}let ei=Math.max(15,Math.min(n,.65*Q)),ti=rn/Math.max(1,cn)*1e30,ni=B({crystalStructure:X,targetVolumePerSiteA3:ti}),ri=ni.latticeConstantA,ii=ni.rNearestNeighborA,ai=Math.max(2,Math.trunc(Number(p)||3)),oi=ie(X,ai,1.25),si=Math.min(oi[0]*ni.cellScale[0],oi[1]*ni.cellScale[1],oi[2]*ni.cellScale[2]),ci=Math.max(1.2,.48*si*ri),li=J?Math.min(ri*1.35,ii/1.1225*1.8):Math.max(4.5,ri*1.25),ui=Object.freeze({crystalStructure:X,latticeConstantA:ri,targetVolumePerSiteA3:ti,probeCellsVec:Object.freeze(oi),massU:Math.max(2,z),potentialModel:J?N.STILLINGER_WEBER:en?N.MORSE_EAM:N.LENNARD_JONES,modelName:J?`Stillinger-Weber (Tetrahedral Covalent Network)`:en?`Morse+EAM (Ionic Lattice)`:`Lennard-Jones (Molecular/Dispersion)`,epsilonEv:J?Math.max(.35,Math.min(2.6,Z/5)):Math.max(.005,Math.min(1.5,Z/8)),sigmaOrR0A:J?Math.max(1.5,ii/1.1225):en?Math.max(1.8,ii*1.08):Math.max(1.8,ii/2**(1/6)),alphaOrLambda:J?21:1.4,eamAEv:en?Z*.2:0,eamBeta:1.4,swGamma:J?1.2:0,rcutA:Math.min(li,ci),dtFs:Math.min(2,Math.max(.5,.14*Math.sqrt(Math.max(2,z)))),defaultTemperatureK:ei}),di=null;if(a&&e&&typeof e.createBuffer==`function`){let t=ne(e,{...ae({crystalStructure:ui.crystalStructure,cellsVec:ui.probeCellsVec,cellsPerSide:p,latticeConstantA:ui.latticeConstantA,targetVolumePerSiteA3:ti,massU:ui.massU,temperatureK:ei}),potentialModel:ui.potentialModel,epsilonEv:ui.epsilonEv,sigmaOrR0A:ui.sigmaOrR0A,alphaOrLambda:ui.alphaOrLambda,eamAEv:ui.eamAEv,eamBeta:ui.eamBeta,swGamma:ui.swGamma,rcutA:ui.rcutA,dtFs:ui.dtFs,targetTemperatureK:ei,thermostatCouplingFs:40});try{di=await t.stepBatch(d,{readTelemetry:!0,temperatureK:ei})}finally{t.destroy()}}let ea=Math.max(2e3,Z*H*le*.92),ta=V*1.4*Q/nn,na=ea/nn,ra=(e,t)=>{let n=Math.max(.001,Math.min(40,t/Math.max(1,e))),r=n/16,i=0;for(let e=0;e<16;e+=1){let t=(e+.5)*r,n=Math.exp(Math.min(60,t)),a=(n-1)*(n-1);a>1e-18&&Number.isFinite(a)&&(i+=t**4*n/a*r)}return Math.max(.01,Math.min(1,3/n**3*i))},ia=(e,t)=>{let n=Math.min(50,Math.max(.001,t/Math.max(1,e))),r=Math.exp(n);return n*n*r/Math.max(1e-18,(r-1)*(r-1))},aa;if(J||en||tr||n<Q*.96){let e=ra(n,Math.max(80,rr*(J?1.85:en?1.24:1))),t=1+.045*Math.min(1.5,n/Math.max(250,Q));aa=3*G*V*e*t}else{let e=G===2||G===3&&!L.H&&F.some(e=>e.count===1&&v(e.Z)===4),t=G<=1?0:e?2:3,r=Math.max(0,3*G-3-t),i=!!L.H,a=i?4200:1950,o=i?1950:960,s=Math.min(r,Math.max(1,G-1)),c=Math.max(0,r-s),l=s*ia(n,a)+c*ia(n,o);if(n<nr*1.04){let e=L.H&&(L.N||L.O||L.F)&&ut>.5?6:3.2;aa=((3+t)*.5+l+e)*V}else aa=((3+t)*.5+l+1)*V}let oa=aa/nn,sa=cn*.92,ca=1/Math.max(1,sa)-1/Math.max(1,cn),la=Math.max(-40,Math.min(180,Q*ca/Math.max(1e3,ta)*101325*Math.LN10)),ua=Math.max(8,Math.min(600,V*nr*nr*Math.LN10/ea)),da=$?.spectralSamples?.find(e=>Math.abs(e.wavelengthNm-550)<=6)||$?.spectralSamples?.[Math.floor(($?.spectralSamples?.length||1)/2)]||null,eo=Array.isArray($?.baseColorSrgb)&&$.baseColorSrgb.length===3?$.baseColorSrgb.map(e=>Math.max(0,Math.min(1,Number(e)||0))):tr?[.74,.76,.79]:[.85,.9,.96],to=Number.isFinite(da?.nRe)&&da.nRe>0?da.nRe:ur,no=Number.isFinite(da?.reflectance)?da.reflectance:Number.isFinite($?.reflectance)?$.reflectance:tr?.72:.04,ro=tr?Math.max(5e5,300/Math.max(50,n)*25e6*(rr/300)):Math.max(1e-16,1e-4*Math.exp(-er/(17234e-8*Math.max(100,n)))),io=tr?2.44300455e-8*ro*n:0,ao=en?1.5:2,oo=Math.cbrt(rn/Math.max(1,cn)/Math.max(1,G))*1e10,so=j||A.getStructure(X)||null,co=Number(so?.disorderCorrelationLengthA),lo=Number.isFinite(co)&&co>0?Math.max(.015,Math.min(1,co/32*(co/32))):1,uo=Math.max(.04,Math.min(120,z/Math.max(1,G)*31e-9*oo*rr**3/Math.max(1,ao*ao*n*G**(2/3))*lo)),es=Math.min(1200,io+uo),ts=so?A.getNativeOxideFilmForMaterial(D.materialKey||P.canonicalFormula,so.id):null,ns=null;if(ts?.oxideFormula){let e=w!=null&&Number.isFinite(Number(w))?Math.max(0,Number(w)):Math.max(0,Number(ts.defaultThicknessNm)||0),t=$?.spectralSamples?.map(e=>e.wavelengthNm)||Array.from({length:41},(e,t)=>380+t*10),n=$?.spectralSamples?.map(e=>Number.isFinite(e.nRe)&&e.nRe>0?e.nRe:to)||t.map(()=>to),r=$?.spectralSamples?.map(e=>Number.isFinite(e.kIm)&&e.kIm>=0?e.kIm:0)||t.map(()=>0);ns=y({substrateWavelengthsNm:t,substrateNRe:n,substrateKIm:r,oxideFormula:ts.oxideFormula,filmThicknessNm:e,terraceGradientNm:Number(ts.terraceGradientNm)||0,incidenceAngleDeg:18})}let rs=null;T&&so&&(rs=await A.registerIce9ClosureArtifact(T,so,M?D.materialKey:P.canonicalFormula));let is=s({materialKey:M?D.materialKey:P.canonicalIsotopologue,formula:M?D.materialKey:O,canonicalFormula:P.canonicalFormula,canonicalIsotopologue:P.canonicalIsotopologue,hasExplicitIsotopes:P.hasExplicitIsotopes,family:`compound`,accuracyTier:o.TIER_2_REPRESENTATIVE_EFFECTIVE,generatorFingerprint:ce,nuclear:{totalProtonsZ:ee,totalNucleonsA:te,molarMassU:z,isotopeMassRatio:ot,totalBindingEnergyMeV:R,maxNuclearRadiusFm:oe,stoichiometry:L,isotopologueSites:I},atomic:{molecularRhfSolvedOnGpu:!!Y,basisUsed:Y?.basisUsed??null,totalEnergyHa:Y?.totalEnergyHa??null,homoLumoGapEv:Y?.homoLumoGapEv??er,dipoleDebye:Y?.dipoleDebye??0,dipoleVecDebye:Y?.dipoleVecDebye??null,paulingIonicity:dt,mullikenCharges:Y?.mullikenCharges??null,bonds:Y?.bonds??null},electromagnetic:{isMetal:tr,bandGapEv:er,plasmaEnergyEv:tr?Math.max(1.5,Number($?.plasmaEnergyEv)||8):0,drudeDampingEv:tr?.45:.08,interbandOscillators:[],electricalConductivitySPerM:ro,staticDielectricConstant:dr,magneticPhase:ee%2==1?`paramagnetic`:`diamagnetic`,opticalSrgb:eo,refractiveIndex550Nm:to,reflectance550Nm:no,thinFilmOptics:ns,spectralWavelengthsNm:$?.spectralSamples?.map(e=>e.wavelengthNm)??null,spectralReflectance:$?.spectralSamples?.map(e=>e.reflectance??0)??null,spectralNRe:$?.spectralSamples?.map(e=>e.nRe??to)??null,spectralAbsorptionPerM:$?.spectralSamples?.map(e=>e.absorptionCoefficientPerM??e.absorptionPerM??0)??null},mechanical:{crystalStructure:X,ice9StructureId:so?.id??null,ice9StructureName:so?.name??null,bondingTopology:so?.bondingTopology??null,disorderCorrelationLengthA:so?.disorderCorrelationLengthA??null,opticallyIsotropic:!!(so?.opticallyIsotropic??!0),habitKind:so?.wulffHabit?.habitKind??null,spaceGroup:on,latticeConstantA:sn,densityKgPerM3:cn,cohesiveEnergyEv:Z,bulkModulusPa:ln,shearModulusPa:un,debyeTemperatureK:rr},thermodynamic:{temperatureK:n,heatCapacityCvJPerKgK:oa*.92,heatCapacityCpJPerKgK:oa,meltingPointK:Q,boilingPointK:nr,latentHeatFusionJPerKg:ta,latentHeatVaporizationJPerKg:na,meltingSlopeKPerLogP:la,boilingSlopeKPerLogP:ua,liquidDensityKgPerM3:sa,dynamicViscosityLiquidPaS:Math.max(1e-4,4e-4*Math.exp(Q/Math.max(n,Q)*1.8)),surfaceTensionNPerM:Math.max(.005,.14*Z*H/(rn/sa)**(2/3)),thermalConductivityWPerMK:es,mdTempK:di?.temperatureK??null,mdEnergyEv:di?.totalEnergyEv??null,mdPressureGPa:di?.pressureGPa??null},provenance:{status:Y||di||$?`hybrid-empirical-with-gpu-stages`:`reduced-estimate`,empiricalModelComponent:!0,gpuStagesExecuted:{molecularRhf:!!Y,opticalSpectrum:!!$,molecularDynamics:!!di},scientificValidation:!1,extrapolationPolicy:`fail-closed`,reactionContext:_}}),as=rt(O,{crystalStructure:X,latticeConstantA:sn,cellsPerSide:2,paulingIonicity:dt});return Object.freeze({schema:se,bundle:is,ice9ClosureRef:rs,visualData:Object.freeze({molQm:Y,optics:$,mdTelemetry:di,mdConfig:ui,multiSpeciesCrystal:as,ice9Structure:so})})}export{t};