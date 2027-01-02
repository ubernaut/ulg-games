import{n as e}from"./rolldown-runtime-BLXQ4ufn.js";import{$n as se,Ct as n,Dt as r,Et as i,Fn as a,Hn as o,In as s,Kn as c,Ot as l,Qn as u,Rn as d,St as f,Tt as p,Wn as m,er as h,nr as g,tr as _,vt as v,wt as y,xt as b,yt as x,zn as S}from"./compressibleMultiphaseFvmGpu-Dvr9D1yt.js";var C=`ulg.electronic.molecular-hf-webgpu.v1`,w=27.211386245988,T=Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128}),E=`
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
`;function D(e,t){if(!Array.isArray(e)||e.length===0)throw TypeError(`${t} requires non-empty atoms array`);return e.map((e,n)=>{if(!e||typeof e!=`object`)throw TypeError(`${t}: atoms[${n}] must be an object`);let r=e.Z;if(typeof r!=`number`||!Number.isFinite(r)||!Number.isInteger(r)||r<1||r>118)throw RangeError(`${t}: atoms[${n}].Z must be a finite integer in [1, 118] (got ${r})`);let i=Array.isArray(e.position)?e.position:[e.x??0,e.y??0,e.z??0];if(i.length!==3)throw RangeError(`${t}: atoms[${n}] position must have 3 coordinates`);let a=Number(i[0]),o=Number(i[1]),s=Number(i[2]);if(!Number.isFinite(a)||!Number.isFinite(o)||!Number.isFinite(s))throw RangeError(`${t}: atoms[${n}] has non-finite coordinates`);return{Z:r,x:a,y:o,z:s,position:[a,o,s]}})}function O(e,t=`auto`){let n=String(t||`auto`).trim().toLowerCase();if(n===`valence-sto3g`||n===`ecp-sto3g`||e.some(e=>e.Z>18))return`valence-sto3g`;if(n===`auto`){let t=0;for(let n of e)t+=n.Z<=2?1:n.Z<=10?5:9;return t>28?`valence-sto3g`:`sto-3g`}return n}async function k(e,t,{maxScf:n=35,tol:r=1e-5,damping:i=.35,volDim:a=24,volumeMode:s=0,basisName:l=`auto`,charge:u=0,sampleVolume:p=!0,initialP:h=null,moonlabHamiltonian:g=null}={}){if(g&&typeof g==`object`)return j(t,g,{charge:u,basisName:l});if(!e||typeof e.createBuffer!=`function`)throw TypeError(`solveMoleculeRhfWebGpu requires a live WebGPU GPUDevice`);if(typeof n!=`number`||!Number.isFinite(n)||!Number.isInteger(n)||n<=0)throw RangeError(`solveMoleculeRhfWebGpu requires positive integer maxScf (got ${n})`);if(typeof r!=`number`||!Number.isFinite(r)||!(r>0))throw RangeError(`solveMoleculeRhfWebGpu requires finite tol > 0 (got ${r})`);if(typeof i!=`number`||!Number.isFinite(i)||i<0||i>=1)throw RangeError(`solveMoleculeRhfWebGpu requires damping in [0, 1) (got ${i})`);if(p&&(typeof a!=`number`||!Number.isInteger(a)||a<1||a>256))throw RangeError(`solveMoleculeRhfWebGpu requires integer volDim in [1, 256] (got ${a})`);let _=D(t,`solveMoleculeRhfWebGpu`),v=O(_,l),{basis:y,n:x,nElectrons:S,effCharges:k,S:A,Hcore:M,eri:N,idx:P,nuclearRepulsion:F}=b(_,u,v),I=Array.isArray(k)&&k.length===_.length?k:_.map(e=>e.Z),ee=S,te=Math.max(1,Math.min(x,Math.floor(ee/2))),ne=new Float32Array(x*x),re=new Float64Array(x*x);for(let e=0;e<x;e+=1)for(let t=0;t<x;t+=1)ne[e*x+t]=A[e][t],re[e*x+t]=M[e][t];let L=h&&h.length===x*x?new Float64Array(h):new Float64Array(x*x),R=0,ie=new Float32Array(x),ae=new Float32Array(x*x),z=0;for(let t=0;t<n;t+=1){z=t+1;let n=new Float64Array(x*x);for(let e=0;e<x;e+=1)for(let t=0;t<x;t+=1){let r=0;for(let n=0;n<x;n+=1)for(let i=0;i<x;i+=1){let a=L[n*x+i];a!==0&&(r+=a*(N[P(e,t,n,i)]-.5*N[P(e,i,n,t)]))}n[e*x+t]=re[e*x+t]+r}let a=Float32Array.from(n),s=await o(e,{fockMatrices:a,overlapMatrices:ne,n:x,batchCount:1,maxSweeps:28,tolerance:1e-6});ie=s.eigenvalues,ae=s.eigenvectors;let c=new Float64Array(x*x);for(let e=0;e<x;e+=1)for(let t=0;t<x;t+=1){let n=0;for(let r=0;r<Math.min(te,x);r+=1)n+=2*ae[e*x+r]*ae[t*x+r];c[e*x+t]=(1-i)*n+i*L[e*x+t]}let l=0;for(let e=0;e<x*x;e+=1)l+=.5*c[e]*(re[e]+n[e]);let u=l+F;if(L=c,t>1&&Math.abs(u-R)<r){R=u;break}R=u}let oe=Math.max(0,Math.min(x-1,te-1)),se=Math.min(x-1,te),ce=ie[oe],le=te<x?ie[se]:ce+.4,ue=Math.max(.1,(le-ce)*w),B=new Float64Array(_.length);for(let e=0;e<_.length;e+=1)B[e]=I[e];for(let e=0;e<x;e+=1){let t=0;for(let n=0;n<x;n+=1)t+=L[e*x+n]*A[n][e];let n=y[e].atomIndex??0;n<B.length&&(B[n]-=t)}let V=0,H=0,de=0;for(let e=0;e<_.length;e+=1)V+=B[e]*_[e].x,H+=B[e]*_[e].y,de+=B[e]*_[e].z;let et=2.541746,tt=Object.freeze([V*et,H*et,de*et]),nt=Math.hypot(tt[0],tt[1],tt[2]),{bondOrderMatrix:rt,bonds:it}=f(L,A,y,_,x);if(!p)return Object.freeze({schema:C,backend:`webgpu`,basisUsed:v,basisCount:x,electronCount:ee,atoms:Object.freeze(_.map(e=>Object.freeze({Z:e.Z,x:e.x,y:e.y,z:e.z}))),scfIterations:z,totalEnergyHa:R,nuclearRepulsionHa:F,homoEnergyHa:ce,lumoEnergyHa:le,homoLumoGapEv:ue,dipoleDebye:nt,dipoleVecDebye:tt,mullikenCharges:Array.from(B),bonds:Object.freeze(it),bondOrderMatrix:rt,densityMatrix:L,accuracyTier:d.TIER_2_REPRESENTATIVE_EFFECTIVE,usesMoonlabHamiltonianOutput:!1,provenance:Object.freeze({status:`webgpu-derived`,usesMoonlabHamiltonianOutput:!1,scientificValidation:!1,solver:v===`valence-sto3g`?`gpumath-rhf-lowdin-valence-sto3g`:`gpumath-rhf-lowdin-sto3g`})});let at=[m(0,`uniform`),m(1,`read-only-storage`),m(2,`read-only-storage`),m(3,`storage`),m(4,`read-only-storage`),m(5,`read-only-storage`)],ot=c(e,{cacheKey:`ulg-mol-hf-volume.v2`,label:`ulg-mol-hf-volume`,code:E,entryPoint:`sample_molecular_volume`,bindings:at}),U=new Float32Array(_.length*4),W=new Float32Array(_.length*4),st=new Float32Array(_.length*4),ct=new Float32Array(_.length*4),lt=1.5;for(let e=0;e<_.length;e+=1){let t=_[e];lt=Math.max(lt,Math.hypot(t.x,t.y,t.z)+2.5);let n=Math.max(.85,Math.min(2.6,.9+.14*Math.sqrt(t.Z)));U[e*4+0]=t.x,U[e*4+1]=t.y,U[e*4+2]=t.z,U[e*4+3]=n;let r=0,i=0,a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0;for(let t=0;t<x;t+=1){if((y[t].atomIndex??0)!==e)continue;let n=y[t].lmn||[0,0,0],p=(n[0]||0)+(n[1]||0)+(n[2]||0),m=ae[t*x+oe],h=ae[t*x+se],g=Math.max(0,L[t*x+t]);p===0?(r+=m,i+=h,a+=g):p===1?(o+=g,n[0]===1?(s+=m,u+=h):n[1]===1?(c+=m,d+=h):n[2]===1&&(l+=m,f+=h)):o+=g*.5}W[e*4+0]=Math.max(.25,a),W[e*4+1]=r,W[e*4+2]=i,W[e*4+3]=t.Z,st[e*4+0]=s,st[e*4+1]=c,st[e*4+2]=l,st[e*4+3]=o,ct[e*4+0]=u,ct[e*4+1]=d,ct[e*4+2]=f,ct[e*4+3]=Math.max(.55,n*.78)}let ut=a**3,dt=new ArrayBuffer(32);new Uint32Array(dt,0,4).set([a,_.length,s,0]),new Float32Array(dt,16,4).set([lt,0,0,0]);let en=[],G=t=>{let n=e.createBuffer(t);return en.push(n),n};try{let t=G({size:32,usage:T.UNIFORM|T.COPY_DST});e.queue.writeBuffer(t,0,dt);let n=G({size:Math.max(16,U.byteLength),usage:T.STORAGE|T.COPY_DST});e.queue.writeBuffer(n,0,U);let r=G({size:Math.max(16,W.byteLength),usage:T.STORAGE|T.COPY_DST});e.queue.writeBuffer(r,0,W);let i=G({size:Math.max(16,st.byteLength),usage:T.STORAGE|T.COPY_DST});e.queue.writeBuffer(i,0,st);let o=G({size:Math.max(16,ct.byteLength),usage:T.STORAGE|T.COPY_DST});e.queue.writeBuffer(o,0,ct);let s=G({size:ut*16,usage:T.STORAGE|T.COPY_SRC}),c=G({size:ut*16,usage:T.MAP_READ|T.COPY_DST}),l=e.createBindGroup({layout:ot.bindGroupLayout,entries:[t,n,r,s,i,o].map((e,t)=>({binding:t,resource:{buffer:e}}))}),u=e.createCommandEncoder({label:`ulg-mol-hf-volume`}),f=u.beginComputePass({label:`ulg-mol-hf-volume-pass`});f.setPipeline(ot.pipeline),f.setBindGroup(0,l),f.dispatchWorkgroups(Math.ceil(ut/64)),f.end(),u.copyBufferToBuffer(s,0,c,0,ut*16),e.queue.submit([u.finish()]),await c.mapAsync(T.MAP_READ);let p=new Float32Array(c.getMappedRange().slice(0,ut*16));return c.unmap(),Object.freeze({schema:C,backend:`webgpu`,basisUsed:v,basisCount:x,electronCount:ee,atoms:Object.freeze(_.map(e=>Object.freeze({Z:e.Z,x:e.x,y:e.y,z:e.z}))),scfIterations:z,totalEnergyHa:R,nuclearRepulsionHa:F,homoEnergyHa:ce,lumoEnergyHa:le,homoLumoGapEv:ue,dipoleDebye:nt,dipoleVecDebye:tt,mullikenCharges:Array.from(B),bonds:Object.freeze(it),bondOrderMatrix:rt,orbitalEnergiesHa:Array.from(ie),volDim:a,boxHalfBohr:lt,volumeData:p,atomOrbitalParams:Object.freeze({posZeta:new Float32Array(U),weights:new Float32Array(W),pHomo:new Float32Array(st),pLumo:new Float32Array(ct),boxHalfBohr:lt,homoIdx:oe,lumoIdx:se}),accuracyTier:d.TIER_2_REPRESENTATIVE_EFFECTIVE,usesMoonlabHamiltonianOutput:!1,provenance:Object.freeze({status:`webgpu-derived`,usesMoonlabHamiltonianOutput:!1,scientificValidation:!1,solver:v===`valence-sto3g`?`gpumath-rhf-lowdin-valence-sto3g`:`gpumath-rhf-lowdin-sto3g`})})}finally{for(let e of en)e.destroy()}}function A(e,t){let n=Float64Array.from(t),r=new Float64Array(e*e);for(let t=0;t<e;t+=1)r[t*e+t]=1;for(let t=0;t<60;t+=1){let t=0;for(let r=0;r<e;r+=1)for(let i=r+1;i<e;i+=1){let a=n[r*e+i];t+=a*a}if(Math.sqrt(2*t)<1e-13)break;for(let t=0;t<e;t+=1)for(let i=t+1;i<e;i+=1){let a=n[t*e+i];if(Math.abs(a)<1e-15)continue;let o=n[t*e+t],s=n[i*e+i],c=(s-o)/(2*a),l=c>=0?1/(c+Math.sqrt(1+c*c)):-1/(-c+Math.sqrt(1+c*c)),u=1/Math.sqrt(1+l*l),d=l*u;n[t*e+t]=o-l*a,n[i*e+i]=s+l*a,n[t*e+i]=0,n[i*e+t]=0;for(let r=0;r<e;r+=1){if(r===t||r===i)continue;let a=n[r*e+t],o=n[r*e+i],s=u*a-d*o,c=d*a+u*o;n[r*e+t]=s,n[t*e+r]=s,n[r*e+i]=c,n[i*e+r]=c}for(let n=0;n<e;n+=1){let a=r[n*e+t],o=r[n*e+i];r[n*e+t]=u*a-d*o,r[n*e+i]=d*a+u*o}}}let i=new Float64Array(e);for(let t=0;t<e;t+=1)i[t]=n[t*e+t];let a=Array.from({length:e},(e,t)=>t).sort((e,t)=>i[e]-i[t]),o=new Float64Array(e),s=new Float64Array(e*e);for(let t=0;t<e;t+=1){let n=a[t];o[t]=i[n];for(let i=0;i<e;i+=1)s[i*e+t]=r[i*e+n]}return{eigenvalues:o,eigenvectors:s}}function j(e,t,{charge:n=0,basisName:r=null}={}){if(!t||typeof t!=`object`)throw TypeError(`solveMoleculeWithMoonlabHamiltonian requires a MoonLab v1.4.0 Hamiltonian object`);let i=D(e,`solveMoleculeWithMoonlabHamiltonian`),a=Math.max(1,i.reduce((e,t)=>e+t.Z,0)-Math.trunc(Number(n)||0)),o=String(t.encoding||t.fermionMap||`bravyi-kitaev`).toLowerCase(),s=Math.trunc(Number(t.numQubits??t.num_qubits??0)),c=Number(t.nuclearRepulsionHa??t.nuclear_repulsion),l=Number.isFinite(c)?c:function(e){let t=0;for(let n=0;n<e.length;n+=1)for(let r=n+1;r<e.length;r+=1){let i=e[n].x-e[r].x,a=e[n].y-e[r].y,o=e[n].z-e[r].z,s=Math.hypot(i,a,o);s>1e-8&&(t+=e[n].Z*e[r].Z/s)}return t}(i),u=Number(t.electronicHa??t.electronic_ha??NaN),f=Number(t.totalEnergyHa??t.total_energy_ha??NaN),p=Number(t.eigResidual??t.eig_residual??0),m=Number(t.firstExcitedHa??NaN),h=Array.isArray(t.eigenvaluesHa)?t.eigenvaluesHa:null;if(!Number.isFinite(u)&&!Number.isFinite(f)){let e=Array.isArray(t.terms)?t.terms:Array.isArray(t.pauliTerms)?t.pauliTerms:null;if(!e||e.length===0||s<=0)throw TypeError(`MoonLab Hamiltonian must provide either pre-solved energies or non-empty Pauli terms + numQubits`);let n=function(e,t){let n=Number(e);if(!Number.isInteger(n)||!(n>=1&&n<=8))throw RangeError(`MoonLab exact Pauli diagonalizer supports integer 1..8 qubits (got ${e})`);if(!Array.isArray(t)||t.length===0)throw TypeError(`MoonLab exact Pauli diagonalizer requires non-empty terms array`);let r=1<<n,i=new Float64Array(r*r),a=new Float64Array(r*r);for(let e=0;e<t.length;e+=1){let o=t[e];if(!o||typeof o!=`object`)throw TypeError(`Invalid Pauli term at index ${e}`);let s=o.pauliString??o.pauli_string??o.pauli;if(typeof s!=`string`||s.length!==n)throw TypeError(`Pauli term[${e}] string must have exact length ${n} (got ${String(s)})`);let c=o.coefficient??o.coeff;if(typeof c!=`number`||!Number.isFinite(c))throw RangeError(`Pauli term[${e}] has non-finite coefficient (${c})`);for(let t=0;t<n;t+=1){let n=s[t];if(n!==`I`&&n!==`X`&&n!==`Y`&&n!==`Z`)throw TypeError(`Pauli term[${e}] contains unrecognized Pauli character '${n}' in '${s}'`)}if(c!==0)for(let e=0;e<r;e+=1){let t=e,o=c,l=0;for(let r=0;r<n;r+=1){let i=s[r];if(i===`I`)continue;let a=n-1-r,c=e>>a&1;if(i===`Z`)c&&(o=-o,l=-l);else if(i===`X`)t^=1<<a;else if(i===`Y`){t^=1<<a;let e=c===0?l:-l,n=c===0?-o:o;o=e,l=n}}i[e*r+t]+=o,a[e*r+t]+=l}}let o=0,s=0;for(let e=0;e<r;e+=1){a[e*r+e]=0,s+=i[e*r+e]*i[e*r+e];for(let t=e+1;t<r;t+=1){let n=.5*(i[e*r+t]+i[t*r+e]),c=.5*(a[e*r+t]-a[t*r+e]);i[e*r+t]=n,i[t*r+e]=n,a[e*r+t]=c,a[t*r+e]=-c,Math.abs(c)>o&&(o=Math.abs(c)),s+=2*(n*n+c*c)}}if(o<=1e-13){let{eigenvalues:e,eigenvectors:t}=A(r,i),n=0;for(let a=0;a<r;a+=1){let o=0;for(let e=0;e<r;e+=1)o+=i[a*r+e]*t[e*r+0];let s=o-e[0]*t[a*r+0];n+=s*s}return{electronicHa:e[0],firstExcitedHa:r>1?e[1]:e[0],eigenvaluesHa:Array.from(e),eigResidual:Math.sqrt(n/Math.max(s,1e-30))}}let c=2*r,l=new Float64Array(c*c);for(let e=0;e<r;e+=1)for(let t=0;t<r;t+=1)l[e*c+t]=i[e*r+t],l[e*c+(r+t)]=-a[e*r+t],l[(r+e)*c+t]=a[e*r+t],l[(r+e)*c+(r+t)]=i[e*r+t];let{eigenvalues:u,eigenvectors:d}=A(c,l),f=Array(r),p=1e-6*Math.max(1,Math.abs(u[0]),Math.abs(u[c-1]));for(let e=0;e<r;e+=1){let t=u[2*e],n=u[2*e+1];if(!Number.isFinite(t)||!Number.isFinite(n)||Math.abs(n-t)>p)throw Error(`Hermitian 2N eigenvalue pairing invariant violated at pair ${e}: ${t} vs ${n}`);f[e]=.5*(t+n)}let m=0;for(let e=0;e<r;e+=1){let t=0,n=0;for(let o=0;o<r;o+=1){let s=d[o*c+0],l=d[(r+o)*c+0];t+=i[e*r+o]*s-a[e*r+o]*l,n+=i[e*r+o]*l+a[e*r+o]*s}let o=t-f[0]*d[e*c+0],s=n-f[0]*d[(r+e)*c+0];m+=o*o+s*s}return{electronicHa:f[0],firstExcitedHa:r>1?f[1]:f[0],eigenvaluesHa:f,eigResidual:Math.sqrt(m/Math.max(s,1e-30))}}(s,e);u=n.electronicHa,f=u+l,m=n.firstExcitedHa,p=n.eigResidual,h=n.eigenvaluesHa}else Number.isFinite(f)?Number.isFinite(u)||(u=f-l):f=u+l;let g=Number.isFinite(Number(t.homoEnergyHa))?Number(t.homoEnergyHa):u/Math.max(1,a),_=Number.isFinite(Number(t.lumoEnergyHa))?Number(t.lumoEnergyHa):Number.isFinite(m)?g+Math.max(.02,m-u):g+.35,v=Math.max(.05,(_-g)*w),y=Array.isArray(t.dipoleVecDebye)?Object.freeze(t.dipoleVecDebye.map(Number)):Object.freeze([0,0,0]),b=Number.isFinite(Number(t.dipoleDebye))?Number(t.dipoleDebye):Math.hypot(y[0]||0,y[1]||0,y[2]||0);return Object.freeze({schema:C,backend:`moonlab-v1.4.0`,basisUsed:String(r||t.basis||`moonlab-${o}`),encoding:o,numQubits:s,basisCount:s>0?Math.max(1,Math.floor(s/2)):i.length,electronCount:a,atoms:Object.freeze(i.map(e=>Object.freeze({Z:e.Z,x:e.x,y:e.y,z:e.z}))),scfIterations:1,electronicEnergyHa:u,totalEnergyHa:f,nuclearRepulsionHa:l,eigResidual:p,homoEnergyHa:g,lumoEnergyHa:_,homoLumoGapEv:v,dipoleDebye:b,dipoleVecDebye:y,mullikenCharges:Array.isArray(t.mullikenCharges)?[...t.mullikenCharges]:Array(i.length).fill(0),bonds:Object.freeze(Array.isArray(t.bonds)?t.bonds:[]),...h?{eigenvaluesHa:Object.freeze(h)}:{},usesMoonlabHamiltonianOutput:!0,accuracyTier:d.TIER_1_QUANTITATIVE,provenance:Object.freeze({status:`moonlab-v1.4.0-hamiltonian-derived`,usesMoonlabHamiltonianOutput:!0,replacedCpuSto3g:!0,encoding:o,scientificValidation:!1,solver:String(t.solver||`moonlab-v1.4.0-${o}-fci`)})})}var M=`ulg.gpumath.molecular-dynamics-webgpu.v1`,N=Object.freeze({LENNARD_JONES:0,MORSE_EAM:1,STILLINGER_WEBER:2}),P=Object.freeze({EQUILIBRIUM:0,STRAIN:1,ACOUSTIC:2,SHEAR_NEMD:3,THERMAL_NEMD:4,SURFACE_SLAB:5}),F=Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128}),I=10.1805057,ee=8617333262e-14,te=131072,ne=`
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
`;function re(e,{positions:t,velocities:n,boxLengthsA:r,potentialModel:i=N.LENNARD_JONES,epsilonEv:a=.0103,sigmaOrR0A:o=3.405,alphaOrLambda:s=1.5,rcutA:l=8.5,eamAEv:u=0,eamBeta:d=1.2,swGamma:f=1.2,dtFs:p=2,targetTemperatureK:h=0,thermostatCouplingFs:g=0,rNearestNeighborA:_=null,idealCoordination:v=null,meltingPointK:y=null,bulkModulusGPa:b=null,cohesiveEnergyEv:x=null,crystalStructure:S=null,gravityEnabled:C=!1,gravityAccelInternal:w=null}={}){if(!e||typeof e.createBuffer!=`function`)throw TypeError(`createMolecularDynamicsSessionWebGpu requires a live WebGPU GPUDevice`);let T=t instanceof Float32Array?t:Float32Array.from(t),E=n instanceof Float32Array?n:Float32Array.from(n),D=Math.floor(T.length/4);if(!(D>=2&&E.length===D*4))throw RangeError(`Invalid MD buffers: atomCount=${D}, velFloats=${E.length}`);let O=Number(e.limits?.maxStorageBufferBindingSize)||0x8000000;if(D*32>O)throw RangeError(`MD init_state (${D*32} B) exceeds device maxStorageBufferBindingSize (${O} B)`);let k=Array.isArray(r)?[Number(r[0]),Number(r[1]),Number(r[2])]:[Number(r),Number(r),Number(r)],A=String(S||``).toLowerCase(),j=Number.isFinite(Number(_))&&Number(_)>.8?Number(_):i===N.LENNARD_JONES?Number(o)*2**(1/6):Number(o),re=Number.isFinite(Number(v))&&Number(v)>=4?Number(v):A===`bcc`||A.startsWith(`cscl`)?14:A===`diamond`||A.startsWith(`zincblende`)||A.startsWith(`cristobalite`)?4:12,L=Number.isFinite(Number(y))&&Number(y)>1?Number(y):Math.max(50,Number(h)||600),R=Number.isFinite(Number(b))&&Number(b)>.2?Number(b):Math.max(2,Math.min(350,Number(a)*160.22/Math.max(4,j**3)*28)),ie=Math.max(1,Number(E[3])||28),ae=Number.isFinite(Number(x))&&Number(x)>.01?Number(x):Math.max(.04,Number(a)*6+Number(u)*1.6),z=D<=2e3?1e4:Math.max(10,Math.floor(2e7/D)),oe=D<=2e3?1e4:Math.max(2,Math.floor(2e6/D)),se=D<=2e3?1e5:Math.max(10,Math.floor(2e7/D)),ce=D<=8e3?100:10,le=D<=4096?1:Math.max(2,Math.floor(D/4096)),ue=Math.ceil(D/le),B=[m(0,`uniform`),m(1,`storage`),m(2,`storage`),m(3,`storage`),m(4,`storage`),m(5,`read-only-storage`),m(6,`storage`),m(7,`storage`)],V=t=>c(e,{cacheKey:`ulg-gpumath-md-${t}.v6`,label:`ulg-gpumath-md-${t}`,code:ne,entryPoint:t,bindings:B}),H=V(`reset_telemetry`),de=V(`clear_cell_list`),et=V(`build_cell_list`),tt=V(`apply_affine_strain`),nt=V(`inject_acoustic_pulse`),rt=V(`vv_half_kick_drift`),it=V(`compute_eam_density`),at=V(`compute_forces`),ot=V(`vv_second_kick_reduce`),U=D*16,W=(t,n,r)=>{let i=e.createBuffer({label:t,size:Math.max(16,n?n.byteLength:U),usage:r});return n&&e.queue.writeBuffer(i,0,n),i},st=e.createBuffer({label:`ulg-md-params`,size:176,usage:F.UNIFORM|F.COPY_DST}),ct=W(`ulg-md-pos`,T,F.STORAGE|F.COPY_DST|F.COPY_SRC),lt=W(`ulg-md-vel`,E,F.STORAGE|F.COPY_DST|F.COPY_SRC),ut=W(`ulg-md-force`,new Float32Array(D*4),F.STORAGE|F.COPY_DST|F.COPY_SRC),dt=W(`ulg-md-unwrapped`,T,F.STORAGE|F.COPY_DST|F.COPY_SRC),en=new Float32Array(D*8);en.set(T,0),en.set(E,D*4);let G=W(`ulg-md-init-state`,en,F.STORAGE|F.COPY_DST),K=e.createBuffer({label:`ulg-md-telemetry`,size:512,usage:F.STORAGE|F.COPY_SRC}),q=e.createBuffer({label:`ulg-md-telemetry-read`,size:512,usage:F.MAP_READ|F.COPY_DST}),tn=Math.min(O,(te+D+64)*4),nn=Math.max(1,Math.min(te,Math.floor(tn/4)-D-16)),rn=e.createBuffer({label:`ulg-md-linked-cell-grid`,size:Math.max(64,(nn+D+16)*4),usage:F.STORAGE}),an=e.createBindGroup({layout:at.bindGroupLayout,entries:[st,ct,lt,ut,dt,G,K,rn].map((e,t)=>({binding:t,resource:{buffer:e}}))}),J=Number(p)/I,on=[...k],Y=Math.max(1,Number(h)||300),sn=Y*1.25,cn=Math.max(1,Y*.75),ln=0,un=0,dn=!1,X=P.EQUILIBRIUM,er=0,tr=0,Z=0,Q=0,nr=0,rr=!!C,ir=Number.isFinite(Number(w))&&Number(w)>0?Number(w):null,ar=1,or=0,sr=null,cr=!1,lr=()=>{if(!rr)return 0;if(ir!=null)return ir*ar;let e=2*ae/Math.max(1,ie*Math.max(12,k[1])),t=.14*ae/Math.max(1,ie*Math.max(1.5,j));return Math.max(15e-6,Math.min(t,e))*ar},ur=()=>{let e=Math.max(.5,Number(l)),t=Math.max(1,Math.floor(k[0]/e)),n=Math.max(1,Math.floor(k[1]/e)),r=Math.max(1,Math.floor(k[2]/e));if(t*n*r>nn){let e=Math.cbrt(nn/(t*n*r));for(t=Math.max(1,Math.floor(t*e)),n=Math.max(1,Math.floor(n*e)),r=Math.max(1,Math.floor(r*e));t*n*r>nn;)if(t>=n&&t>=r&&t>1)--t;else if(n>=r&&n>1)--n;else if(r>1)--r;else break}let i=t*n*r,a=+(D>=128&&i>=8);return{nx:t,ny:n,nz:r,totalCells:i,useCellList:a,nextBase:a?i:0}},dr=({collectTelemetry:t=!1,scaleVel:n=1,useThermostat:r=!1,hotScale:c=1,coldScale:m=1,strainSx:_=1,strainSy:v=1,strainSz:y=1,shearXY:b=0,pulseAmp:x=0,pulsePol:S=0,dtScale:C=1}={})=>{let w=Math.max(.05,Math.min(1,Number(C)||1)),T=Number(p)*w,E=J*w,O=ur(),A=r?Math.max(.45,.28*j/Math.max(.02,E)):0,M=lr(),N=rr&&M>0,P=Math.min(.85*j,.14*k[1]),F=N?.025*ie/Math.max(4e-4,E*E):0,I=new ArrayBuffer(176),ee=!!r|(N?2:0)|(X&15)<<8;return new Uint32Array(I,0,4).set([D,i,le,ee]),new Float32Array(I,16,4).set([k[0],k[1],k[2],E]),new Float32Array(I,32,4).set([a,o,s,l]),new Float32Array(I,48,4).set([u,d,f,h]),new Float32Array(I,64,4).set([g>0?T/g:0,n,+!!t,er]),new Float32Array(I,80,4).set([c,m,_,v]),new Float32Array(I,96,4).set([y,b,x,S]),new Uint32Array(I,112,4).set([O.nx,O.ny,O.nz,O.nextBase]),new Float32Array(I,128,4).set([j,re,L,A]),new Float32Array(I,144,4).set([z,oe,se,ce]),new Float32Array(I,160,4).set([M,N?or:0,P,F]),e.queue.writeBuffer(st,0,I),O},$=Math.ceil(D/64);function ei(e,t){t.nextBase>0&&(e.setPipeline(de.pipeline),e.dispatchWorkgroups(Math.max(1,Math.ceil(t.totalCells/64))),e.setPipeline(et.pipeline),e.dispatchWorkgroups($)),i===N.MORSE_EAM&&(e.setPipeline(it.pipeline),e.dispatchWorkgroups($)),e.setPipeline(at.pipeline),e.dispatchWorkgroups($)}function ti(){let e=lr(),t=e*(1e6/(I*I));return{enabled:rr,strength:ar,accelInternal:e,accelAPerPs2:t}}function ni({strainX:t=0,strainY:n=0,strainZ:r=0,shearXY:i=0}={}){if(cr)return;let a=Math.max(.82,Math.min(1.22,1+Number(t||0))),o=Math.max(.82,Math.min(1.22,1+Number(n||0))),s=Math.max(.82,Math.min(1.22,1+Number(r||0))),c=Math.max(-.22,Math.min(.22,Number(i||0))),l=Math.max(on[0]*.78,Math.min(on[0]*2.35,k[0]*a)),u=Math.max(on[1]*.78,Math.min(on[1]*2.35,k[1]*o)),d=Math.max(on[2]*.78,Math.min(on[2]*2.35,k[2]*s)),f=l/Math.max(1e-6,k[0]),p=u/Math.max(1e-6,k[1]),m=d/Math.max(1e-6,k[2]);k[0]=l,k[1]=u,k[2]=d,Z=(k[0]-on[0])/Math.max(1e-6,on[0]),Q=(k[1]-on[1])/Math.max(1e-6,on[1]),nr+=c,dr({strainSx:f,strainSy:p,strainSz:m,shearXY:c});let h=e.createCommandEncoder({label:`ulg-md-apply-strain`}),g=h.beginComputePass();g.setBindGroup(0,an),g.setPipeline(tt.pipeline),g.dispatchWorkgroups($),g.end(),e.queue.submit([h.finish()]),dn=!1}return Object.freeze({schema:M,atomCount:D,rNearestNeighborA:j,idealCoordination:re,get boxLengthsA(){return[...k]},get initBoxLengthsA(){return[...on]},positionsBuffer:ct,velocitiesBuffer:lt,forcesBuffer:ut,setExperimentMode:function(e,{shearWallVel:t=0,thermalDeltaT:n=0}={}){X=Math.max(0,Math.min(5,Math.trunc(Number(e)||0))),er=Number(t)||0,tr=Number(n)||0},setGravity:function(e,{accelInternal:t=null,strength:n=null}={}){let r=!!e;return t!==void 0&&(ir=t!=null&&Number.isFinite(Number(t))&&Number(t)>0?Number(t):null),n!=null&&Number.isFinite(Number(n))&&Number(n)>0&&(ar=Math.max(.1,Math.min(5,Number(n)))),r!==rr&&(rr=r,or=0,dn=!1),ti()},getGravity:ti,applyStrain:ni,injectAcousticPulse:function({polarization:t=`longitudinal`,amplitude:n=.36}={}){if(cr)return;let r=+(t===`transverse`);dr({pulseAmp:Number(n)||.36,pulsePol:r});let i=e.createCommandEncoder({label:`ulg-md-inject-acoustic`}),a=i.beginComputePass();a.setBindGroup(0,an),a.setPipeline(nt.pipeline),a.dispatchWorkgroups($),a.end(),e.queue.submit([i.finish()])},resetVacfOrigin:function(){if(cr)return;let t=e.createCommandEncoder({label:`ulg-md-reset-vacf`});t.copyBufferToBuffer(lt,0,G,U,U),e.queue.submit([t.finish()])},resetMsdOrigin:function(){if(cr)return;let t=e.createCommandEncoder({label:`ulg-md-reset-msd`});t.copyBufferToBuffer(dt,0,G,0,U),t.copyBufferToBuffer(lt,0,G,U,U),e.queue.submit([t.finish()])},stepBatch:async function(t=10,{readTelemetry:n=!0,temperatureK:r=h,nptBarostatGPa:i=null,nonBlocking:a=!1,dtScale:o=1}={}){if(cr)return null;if(n&&sr){if(a)return null;try{await sr}catch{}if(cr)return null}let s=Math.max(1,Math.trunc(Number(t))),c=Math.max(.05,Math.min(1,Number(o)||1)),u=Number(p)*c,d=Number(r)>0&&Number(g)>0,f=1;if(d&&Y>0){let e=Math.max(1,Number(r)),t=Math.max(u,Number(g)),n=Math.exp(-(s*u)/t),i=e+(Y-e)*n;f=Math.max(.15,Math.min(6,i/Math.max(.5,Y)))**(.5/s)}let m=Math.max(5,Number(r)||300),_=Math.max(10,Math.min(m*.65,tr||m*.35)),v=m+_,y=Math.max(5,m-_),b=Math.max(1,Math.min(s,14)),x=Math.max(.5,Math.min(2.8,v/Math.max(10,sn))),S=Math.max(.3,Math.min(1.6,y/Math.max(10,cn))),C=Math.max(.96,Math.min(1.018,x**(.5/b))),w=Math.max(.955,Math.min(1.015,S**(.5/b)));if(!dn||s>1){let t=e.createCommandEncoder({label:`ulg-md-batch-${s}`});if(!dn){let e=dr({collectTelemetry:!1,scaleVel:1,useThermostat:!1,hotScale:1,coldScale:1,dtScale:c}),n=t.beginComputePass({label:`ulg-md-init-forces`});n.setBindGroup(0,an),ei(n,e),n.end(),dn=!0}if(s>1){let e=dr({collectTelemetry:!1,scaleVel:f,useThermostat:d,hotScale:C,coldScale:w,dtScale:c}),n=t.beginComputePass({label:`ulg-md-steps-loop`});n.setBindGroup(0,an);for(let t=0;t<s-1;t+=1)n.setPipeline(rt.pipeline),n.dispatchWorkgroups($),ei(n,e),n.setPipeline(ot.pipeline),n.dispatchWorkgroups($);n.end()}e.queue.submit([t.finish()])}let T=e.createCommandEncoder({label:`ulg-md-final-step`}),E=dr({collectTelemetry:n,scaleVel:f,useThermostat:d,hotScale:C,coldScale:w,dtScale:c}),O=T.beginComputePass({label:`ulg-md-final-pass`});if(O.setBindGroup(0,an),n&&(O.setPipeline(H.pipeline),O.dispatchWorkgroups(2)),O.setPipeline(rt.pipeline),O.dispatchWorkgroups($),ei(O,E),O.setPipeline(ot.pipeline),O.dispatchWorkgroups($),O.end(),n&&T.copyBufferToBuffer(K,0,q,0,512),e.queue.submit([T.finish()]),ln+=s,un+=s*u,!n)return null;let A=(async()=>{if(await q.mapAsync(F.MAP_READ),cr){try{q.unmap()}catch{}return null}let e=new Int32Array(q.getMappedRange().slice(0,512));q.unmap();let t=e[0]/z,n=e[1]/z,r=t+n,a=e[2]/z,o=e[3]/(oe*D),s=[e[4]/z,e[5]/z,e[6]/z],c=k[0]*k[1]*k[2],d=Math.max(1,3*D-3),f=D*ie,p=s[1]/Math.max(1e-6,f),m=rr?.5*(s[0]*s[0]+s[1]*s[1]+s[2]*s[2])/Math.max(1e-6,f):0,h=2*Math.max(1e-9,t-m)/(d*ee);Y=Number.isFinite(h)&&h>0?h:Y,or=rr&&Number.isFinite(p)?p:0;let g=160.2176634,_=(2*t+a)/(3*c)*g,v=[e[7]/z/c*g,e[8]/z/c*g,e[9]/z/c*g],y=[(e[13]/z+e[10]/z)/c*g,(e[14]/z+e[11]/z)/c*g,(e[15]/z+e[12]/z)/c*g],b=Math.max(0,.5*k[2]*(.5*(y[0]+y[1])-y[2])*.1),x=e[81]/se,S=x>1e-6?Math.max(-1.2,Math.min(1.2,e[80]/se/x)):0,C=e[82]/se,w=e[83]/se,T=e[116]/(ce*D),O=Math.max(0,e[117]),A=Math.max(0,e[118]),N=Math.max(0,e[119]),I=e[120]/(ce*D),te=ti(),ne=O/D,L=A/D,ae=N/D,le=Math.sqrt(Math.max(0,o))/Math.max(1.2,j),B=`solid`;ae>=.45?B=`vapor`:ae>=.18&&L+ne>=.25?B=`boiling`:(L>=ne||le>=.28)&&(B=`liquid`);let V=new Float32Array(8),H=new Float32Array(8),de=new Float32Array(8),et=new Float32Array(8);for(let t=0;t<8;t+=1){let n=84+t*4,r=Math.max(0,e[n]);if(V[t]=r,r>0){let i=e[n+1]/z;H[t]=2*i/(3*r*ee),de[t]=e[n+2]/z/r,et[t]=e[n+3]/z/r}}if(X===P.THERMAL_NEMD){let e=(H[0]+H[1])*.5,t=(H[4]+H[5])*.5;e>1&&(sn=e),t>1&&(cn=t)}let tt=null;if(X===P.SHEAR_NEMD&&er>1e-4){let e=Math.max(10,Math.abs(de[6]-de[1])*9822.7||2*er*9822.7)/Math.max(1e-10,k[1]*.65*1e-10),t=Math.abs(v[0])*1e9;e>1&&t>0&&(tt=t/e)}let nt=null;if(X===P.THERMAL_NEMD){let e=Math.max(1,Math.abs(H[0]-H[4])),t=Math.max(1e-10,.5*k[0]*1e-10),n=Math.max(1e-20,k[1]*k[2]*1e-20),r=.5*(Math.abs(C)+Math.abs(w))*1602176634e-28/(2*n*Math.max(1e-16,u*1e-15));r>0&&(nt=r/(e/t))}if(i!=null&&Number.isFinite(Number(i))){let e=Number(i),t=Math.max(5e-4,Math.min(.012,.065/Math.max(2,R)));if(X===P.STRAIN){let n=Math.max(.99,Math.min(1.01,1+t*(y[1]-e))),r=Math.max(.99,Math.min(1.01,1+t*(y[2]-e)));(Math.abs(n-1)>1e-5||Math.abs(r-1)>1e-5)&&ni({strainY:n-1,strainZ:r-1})}else{let n=Math.max(.985,Math.min(1.018,1+t*(_-e)));Math.abs(n-1)>1e-5&&ni({strainX:n-1,strainY:n-1,strainZ:n-1})}}let rt=new Float32Array(64),it=l/64,at=D/c;for(let t=0;t<64;t+=1){let n=(t+.5)*it,r=4*Math.PI*n*n*it,i=Math.max(1e-9,ue*at*r);rt[t]=e[16+t]/i}let ot=c/Math.max(1e-6,on[0]*on[1]*on[2]),U=Math.abs(Z)>.005?Math.max(-.2,Math.min(.49,-Q/Z)):null;return Object.freeze({schema:M,backend:`webgpu`,usedCellList:E.nextBase>0,cellDims:Object.freeze([E.nx,E.ny,E.nz]),experimentMode:X,totalSteps:ln,timeFs:un,atomCount:D,boxLengthsA:Object.freeze([...k]),initBoxLengthsA:Object.freeze([...on]),volumeRatio:ot,strainX:Z,strainY:Q,shearXY:nr,poissonMeasured:U,kineticEnergyEv:t,potentialEnergyEv:n,totalEnergyEv:r,temperatureK:h,pressureGPa:_,diagPressureGPa:Object.freeze(y),msdA2:o,lindemannRatio:le,meanCoordination:T,idealCoordination:re,solidFraction:ne,liquidFraction:L,vaporFraction:ae,emergentPhase:B,gravityEnabled:te.enabled,gravityAccelInternal:te.accelInternal,gravityAccelAPerPs2:te.accelAPerPs2,meanYFrac:I,vacf:S,momentum:s,stressOffDiagGPa:v,surfaceTensionNPerM:b,nemdViscosityPaS:tt,nemdThermalCondWPerMK:nt,slabTempK:H,slabVx:de,slabVy:et,rdf:rt})})();sr=A;try{return await A}finally{sr===A&&(sr=null)}},readPositionsAndVelocities:async function(){let t=e.createBuffer({size:U,usage:F.MAP_READ|F.COPY_DST}),n=e.createBuffer({size:U,usage:F.MAP_READ|F.COPY_DST}),r=e.createCommandEncoder({label:`ulg-md-read-pos-vel`});r.copyBufferToBuffer(ct,0,t,0,U),r.copyBufferToBuffer(lt,0,n,0,U),e.queue.submit([r.finish()]);try{await Promise.all([t.mapAsync(F.MAP_READ),n.mapAsync(F.MAP_READ)]);let e=new Float32Array(t.getMappedRange().slice(0,U)),r=new Float32Array(n.getMappedRange().slice(0,U));return t.unmap(),n.unmap(),{positions:e,velocities:r}}finally{t.destroy(),n.destroy()}},destroy(){cr=!0;for(let e of[st,ct,lt,ut,dt,G,K,q,rn])try{e.destroy()}catch{}}})}function L(e){let t=Math.max(1e-9,e[0]*e[1]*e[2]),n=1/Math.cbrt(t);return[e[0]*n,e[1]*n,e[2]*n]}function R(e,t){let n=1/0,r=t[0],i=t[1],a=t[2];for(let t=0;t<e.length;t+=1){let o=e[t];for(let s=t;s<e.length;s+=1){let c=e[s];for(let e=-1;e<=1;e+=1)for(let l=-1;l<=1;l+=1)for(let u=-1;u<=1;u+=1){if(t===s&&e===0&&l===0&&u===0)continue;let d=(c[0]+e-o[0])*r,f=(c[1]+l-o[1])*i,p=(c[2]+u-o[2])*a,m=Math.hypot(d,f,p);m>1e-6&&m<n&&(n=m)}}}return Number.isFinite(n)?n:1/Math.SQRT2}function ie(e=`fcc`){let t=String(e||`fcc`).trim(),n=t.toLowerCase(),r=p()?.getStructure?.(t)||null;if(r&&Array.isArray(r.basisFractional)&&r.basisFractional.length>0&&n!==`fcc`&&n!==`bcc`&&n!==`hcp`&&n!==`diamond`&&n!==`fcc-a1`&&n!==`bcc-a2`&&n!==`hcp-a3`&&n!==`diamond-a4`){let e=Math.max(.45,Math.min(3.5,Number(r.cOverA)||1)),t=r.crystalSystem===`hexagonal`||r.crystalSystem===`trigonal`,n=[],i=e=>(e%1+1)%1;if(t){let t=new Set,a=(e,r,a)=>{let o=i(e),s=i(r),c=i(a),l=`${Math.round(o*1e3)}:${Math.round(s*1e3)}:${Math.round(c*1e3)}`;t.has(l)||(t.add(l),n.push([o,s,c]))};for(let e of r.basisFractional){let t=Number(e[0])||0,n=Number(e[1])||0,r=Number(e[2])||0;a(t-.5*n,.5*n,r),a(t-.5*n+.5,.5*n+.5,r)}let o=L([1,Math.SQRT3||Math.sqrt(3),e]),s=R(n,o);if(n.length>0&&Number.isFinite(s)&&s>.08)return{basis:n,basisCount:n.length,cellScale:o,rNnPerA:s,idealCoordination:Math.max(2,Math.trunc(Number(r.coordinationNumber)||6)+Math.max(0,Math.trunc(Number(r.secondShellCoord)||0))),ice9StructureId:r.id}}else{for(let e of r.basisFractional)n.push([i(Number(e[0])||0),i(Number(e[1])||0),i(Number(e[2])||0)]);let t=L([1,1,e]),a=R(n,t);if(n.length>0&&Number.isFinite(a)&&a>.08)return{basis:n,basisCount:n.length,cellScale:t,rNnPerA:a,idealCoordination:Math.max(2,Math.trunc(Number(r.coordinationNumber)||6)+Math.max(0,Math.trunc(Number(r.secondShellCoord)||0))),ice9StructureId:r.id}}}if(n===`bcc`||n===`bcc-a2`||n.startsWith(`cscl`)||n===`ice-vii`)return{basis:[[0,0,0],[.5,.5,.5]],basisCount:2,cellScale:[1,1,1],rNnPerA:Math.sqrt(3)/2,idealCoordination:14};if(n===`diamond`||n===`diamond-a4`||n===`lonsdaleite-2h`||n.startsWith(`zincblende`)||n.startsWith(`cristobalite`)||n===`ice-ih`||n===`ice-ic`||n===`ice-ix`||n===`alpha-quartz`)return{basis:[[0,0,0],[.5,.5,0],[.5,0,.5],[0,.5,.5],[.25,.25,.25],[.75,.75,.25],[.75,.25,.75],[.25,.75,.75]],basisCount:8,cellScale:[1,1,1],rNnPerA:Math.sqrt(3)/4,idealCoordination:4};if(n===`graphite-a9`||n===`hexagonal-bk`){let e=[[0,0,0],[.5,.1667,0],[.5,.5,0],[0,.6667,0],[0,.1667,.5],[.5,.3333,.5],[.5,.6667,.5],[0,.8333,.5]],t=L([.78,1.35,1.48]);return{basis:e,basisCount:8,cellScale:t,rNnPerA:R(e,t),idealCoordination:3}}if(n===`amorphous-coal`||n===`fused-silica`){let e=[[.06,.11,.08],[.54,.42,.12],[.46,.09,.57],[.09,.58,.49],[.28,.29,.31],[.79,.71,.27],[.73,.24,.78],[.22,.78,.74]],t=[1,1,1];return{basis:e,basisCount:8,cellScale:t,rNnPerA:R(e,t),idealCoordination:3}}if(n===`rhombohedral-a7-hopper`){let e=[[0,0,0],[.5,.5,.06],[.5,0,.47],[0,.5,.53]],t=L([1,1,1.18]);return{basis:e,basisCount:4,cellScale:t,rNnPerA:R(e,t),idealCoordination:6}}if(n===`bct-a5`){let e=[[0,0,0],[.5,.5,.5],[0,.5,.25],[.5,0,.75]],t=L([1,1,.546]);return{basis:e,basisCount:4,cellScale:t,rNnPerA:R(e,t),idealCoordination:6}}return n===`hcp`||n===`hcp-a3`?{basis:[[0,0,0],[.5,.5,0],[0,1/3,.5],[.5,5/6,.5]],basisCount:4,cellScale:[1/Math.SQRT2,Math.sqrt(3)/Math.SQRT2,Math.sqrt(8/3)/Math.SQRT2],rNnPerA:1/Math.SQRT2,idealCoordination:12}:{basis:[[0,0,0],[.5,.5,0],[.5,0,.5],[0,.5,.5]],basisCount:4,cellScale:[1,1,1],rNnPerA:1/Math.SQRT2,idealCoordination:12}}function ae(e=`fcc`,t=2,n=1.25){let r=ie(e),i=Math.max(2,Math.trunc(Number(t)||2)),a=Math.max(1.15,Number(n)||1.25)/.48;return r.cellScale.map(e=>Math.max(i,Math.ceil(a*r.rNnPerA/Math.max(.25,e))))}function z({crystalStructure:e=`fcc`,latticeConstantA:t=4.05,targetVolumePerSiteA3:n=null}={}){let r=ie(e),i=Number(n),a=Number.isFinite(i)&&i>0?Math.max(2,Math.cbrt(r.basisCount*i)):Math.max(2,Number(t)||4.05);return{basisCount:r.basisCount,cellScale:r.cellScale,latticeConstantA:a,rNearestNeighborA:a*r.rNnPerA,idealCoordination:r.idealCoordination}}function oe({crystalStructure:e=`fcc`,cellsPerSide:t=3,cellsVec:n=null,vacuumZFactor:r=1,chamberScale:i=1,vacancyFraction:a=0,latticeConstantA:o=4.05,targetVolumePerSiteA3:s=null,massU:c=26.982,temperatureK:l=300,seed:u=1337}={}){let d=Math.max(2,Math.trunc(t)),f=Array.isArray(n)?Math.max(2,Math.trunc(n[0])):d,p=Array.isArray(n)?Math.max(2,Math.trunc(n[1])):d,m=Array.isArray(n)?Math.max(2,Math.trunc(n[2])):d,h=Math.max(1,Number(r)||1),g=Math.max(1,Math.min(3,Number(i)||1)),_=Math.max(0,Math.min(.08,Number(a)||0)),v=String(e||`fcc`).toLowerCase(),y=ie(v),b=Number(s),x=Number.isFinite(b)&&b>0?Math.max(2,Math.cbrt(y.basisCount*b)):Number(o),S=y.basis,C=y.cellScale,w=x*y.rNnPerA,T=y.idealCoordination,E=u>>>0,D=()=>((E=Math.imul(1664525,E)+0x3c6ef35f>>>0)+.5)/4294967296,O=()=>Math.sqrt(-2*Math.log(D()))*Math.cos(2*Math.PI*D()),k=S.length,A=k*f*p*m,j=null,M=0;if(_>0&&A>=64){M=Math.max(1,Math.min(Math.floor(A*.05),Math.round(A*_)));let e=Math.max(3,Math.floor(A/(M+1)));j=new Set;for(let t=1;t<=M;t+=1)j.add((t*e+Math.floor(e*.5))%A);M=j.size}let N=A-M,P=new Float32Array(N*4),F=new Float32Array(N*4),I=x*C[0],te=x*C[1],ne=x*C[2],re=f*I,L=p*te,R=m*ne,ae=re*g,z=L*g,oe=R*h*g,se=g>1.01?.5*(ae-re):0,ce=g>1.01?.5*(z-L):0,le=h>1.01||g>1.01?.5*(oe-R):0,ue=Math.sqrt(Math.max(1e-9,ee*l/Math.max(c,1e-6))),B=0,V=0,H=0,de=0,et=0;for(let e=0;e<f;e+=1)for(let t=0;t<p;t+=1)for(let n=0;n<m;n+=1)for(let r=0;r<k;r+=1){let i=j!==null&&j.has(B);if(B+=1,i)continue;let a=S[r],o=V*4;P[o+0]=(e+a[0])*I+se,P[o+1]=(t+a[1])*te+ce,P[o+2]=(n+a[2])*ne+le,P[o+3]=1;let s=O()*ue,l=O()*ue,u=O()*ue;F[o+0]=s,F[o+1]=l,F[o+2]=u,F[o+3]=c,H+=s,de+=l,et+=u,V+=1}H/=N,de/=N,et/=N;let tt=0;for(let e=0;e<N;e+=1){let t=e*4,n=F[t+0]-H,r=F[t+1]-de,i=F[t+2]-et;F[t+0]=n,F[t+1]=r,F[t+2]=i,tt+=.5*c*(n*n+r*r+i*i)}let nt=.5*(3*N-3)*ee*l,rt=tt>0?Math.sqrt(nt/tt):0;for(let e=0;e<N;e+=1){let t=e*4;F[t+0]*=rt,F[t+1]*=rt,F[t+2]*=rt}return{crystalStructure:v,atomCount:N,rNearestNeighborA:w,idealCoordination:T,positions:P,velocities:F,boxLengthsA:[ae,z,oe]}}var t=e({deriveCompoundBundleWebGpu:()=>at}),ce=`ulg.compound.recursive-pipeline-webgpu.v1`,le=`ulg-recursive-compound-feedback-webgpu.v1`,ue=602214076e15,B=8.314462618,V=1602176634e-28,H=1602176634e-28,de=88541878128e-22,et=529177210903e-22;function tt(e){let t=se(e),n=t.reduce((e,t)=>Math.max(e,t.n),0);if(n===1)return!0;let r=t.find(e=>e.n===n&&e.l===1)?.occupancy??0;return r>0&&(r>=n||n===2&&r>=1||n===3&&r>=2||n>=6&&r>=5)}var nt=Object.freeze([{id:`rocksalt-B1`,spaceGroup:`Fm-3m (225)`,madelung:1.74756,coord:6,packing:.68,stoich:`AB`},{id:`cscl-B2`,spaceGroup:`Pm-3m (221)`,madelung:1.76267,coord:8,packing:.72,stoich:`AB`},{id:`zincblende-B3`,spaceGroup:`F-43m (216)`,madelung:1.63806,coord:4,packing:.56,stoich:`AB`},{id:`fluorite-C1`,spaceGroup:`Fm-3m (225)`,madelung:2.51939,coord:8,packing:.66,stoich:`AB2`},{id:`rutile-C4`,spaceGroup:`P4_2/mnm (136)`,madelung:2.408,coord:6,packing:.62,stoich:`AB2`},{id:`corundum-D51`,spaceGroup:`R-3c (167)`,madelung:4.1719,coord:6,packing:.65,stoich:`A2B3`},{id:`cristobalite-C9`,spaceGroup:`Fd-3m (227)`,madelung:2.201,coord:4,packing:.43,stoich:`AX2-covalent`}]);function rt(e){let t=a(e).elements.map(e=>({sym:e.symbol,Z:e.Z,count:e.count}));if(t.length===0)throw RangeError(`Cannot parse formula: ${e}`);let n=[];for(let e of t)for(let t=0;t<e.count&&n.length<12;t+=1)n.push({sym:e.sym,Z:e.Z,r:_(e.Z)});if(n.length===1)return[{Z:n[0].Z,x:0,y:0,z:0}];if(n.length===2){let e=Math.max(1.4,(n[0].r+n[1].r)*.88);return[{Z:n[0].Z,x:-.5*e,y:0,z:0},{Z:n[1].Z,x:.5*e,y:0,z:0}]}let r=new Map;for(let e of n)r.set(e.Z,(r.get(e.Z)||0)+1);n.sort((e,t)=>{let n=+(e.Z===1),i=+(t.Z===1);if(n!==i)return n-i;let a=r.get(e.Z)||99,o=r.get(t.Z)||99;if(a!==o)return a-o;let s=h(e.Z),c=h(t.Z);return Math.abs(s-c)>.05?s-c:t.Z-e.Z});let i=n[0],o=n.slice(1),s=[[.8165,.5774,0],[-.8165,.5774,0],[0,-.5774,.8165],[0,-.5774,-.8165],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[.577,.577,.577]],c=g(i.Z),l=o.length===2&&(c===4||c===2),u=[{Z:i.Z,x:0,y:0,z:0}];for(let e=0;e<o.length;e+=1){let t=o[e],n=Math.max(1.75,(i.r+t.r)*1.15),r=s[e%s.length];l&&(r=e===0?[1,0,0]:[-1,0,0]),u.push({Z:t.Z,x:r[0]*n,y:r[1]*n,z:r[2]*n})}return u}function it(e,{crystalStructure:t=null,latticeConstantA:n=5.2,cellsPerSide:r=2,paulingIonicity:i=.65}={}){let o=l(e),s=t||o.impliedStructureId||`rocksalt-B1`,c=p().getStructure(s),u=String(s||``).toLowerCase();if(c&&!u.includes(`molecular`)&&!u.includes(`alloy`))return y(o.expandedFormula,c,{latticeConstantA:n,cellsPerSide:r,paulingIonicity:i});let d=a(o.expandedFormula),f=d.elements.map(e=>({sym:e.symbol,Z:e.Z,count:e.count,en:h(e.Z),rA:Math.max(.45,Math.min(2.3,_(e.Z)*.529177))}));if(f.length===0)throw RangeError(`Cannot build crystal for formula: ${e}`);let m=[...f].sort((e,t)=>e.en-t.en||t.Z-e.Z),g=m[0],v=m[m.length-1],b=m.length,x=m.map((e,t)=>b===1?0:t===0?Number((i*(m.length===2?Math.max(1,v.count/g.count):1)).toFixed(2)):t===b-1?Number((-i*Math.max(1,g.count/v.count)).toFixed(2)):0),S,C=`Fm-3m (225)`,w=1,T=String(s||`rocksalt-B1`).toLowerCase();if(T.includes(`rocksalt`)||T.includes(`b1`))C=`Fm-3m (225)`,S=[[0,0,0,0],[.5,.5,0,0],[.5,0,.5,0],[0,.5,.5,0],[.5,0,0,1],[0,.5,0,1],[0,0,.5,1],[.5,.5,.5,1]];else if(T.includes(`cscl`)||T.includes(`b2`))C=`Pm-3m (221)`,S=[[0,0,0,0],[.5,.5,.5,1]];else if(T.includes(`zincblende`)||T.includes(`b3`))C=`F-43m (216)`,S=[[0,0,0,0],[.5,.5,0,0],[.5,0,.5,0],[0,.5,.5,0],[.25,.25,.25,1],[.75,.75,.25,1],[.75,.25,.75,1],[.25,.75,.75,1]];else if(T.includes(`fluorite`)||T.includes(`c1`))C=`Fm-3m (225)`,S=[[0,0,0,0],[.5,.5,0,0],[.5,0,.5,0],[0,.5,.5,0],[.25,.25,.25,1],[.75,.25,.25,1],[.25,.75,.25,1],[.25,.25,.75,1],[.75,.75,.25,1],[.75,.25,.75,1],[.25,.75,.75,1],[.75,.75,.75,1]];else if(T.includes(`rutile`)||T.includes(`c4`))C=`P4_2/mnm (136)`,w=.65,S=[[0,0,0,0],[.5,.5,.5,0],[.305,.305,0,1],[.695,.695,0,1],[.805,.195,.5,1],[.195,.805,.5,1]];else if(T.includes(`corundum`)||T.includes(`d51`))C=`R-3c (167)`,w=1.35,S=[[.16,.16,.15,0],[.66,.66,.35,0],[.16,.66,.65,0],[.66,.16,.85,0],[0,.42,.25,1],[.42,0,.25,1],[.5,.5,.08,1],[0,.92,.75,1],[.92,0,.75,1],[.5,.5,.58,1]];else if(T.includes(`cristobalite`)||T.includes(`c9`))C=`Fd-3m (227)`,S=[[0,0,0,0],[.5,.5,0,0],[.5,0,.5,0],[0,.5,.5,0],[.25,.25,.25,0],[.75,.75,.25,0],[.75,.25,.75,0],[.25,.75,.75,0],[.125,.125,.125,1],[.875,.875,.125,1],[.875,.125,.875,1],[.125,.875,.875,1],[.625,.625,.125,1],[.375,.375,.125,1],[.375,.625,.875,1],[.625,.375,.875,1],[.625,.125,.625,1],[.375,.875,.625,1],[.375,.125,.375,1],[.625,.875,.375,1],[.125,.625,.625,1],[.875,.375,.625,1],[.875,.625,.375,1],[.125,.375,.375,1]];else{C=T.includes(`alloy`)?`Fm-3m (225)`:`P1 (molecular crystal)`;let e=rt(o.expandedFormula),t=[[.25,.25,.25],[.75,.75,.25],[.75,.25,.75],[.25,.75,.75]],r=.529177/Math.max(2.5,n);S=[];for(let n of t)if(T.includes(`alloy`)){let e=S.length%m.length;S.push([n[0],n[1],n[2],e])}else for(let t of e){let e=Math.max(0,m.findIndex(e=>e.Z===t.Z));S.push([n[0]+t.x*r*.72,n[1]+t.y*r*.72,n[2]+t.z*r*.72,e])}}let E=Math.max(2.6,Number(n)||5.2),D=E*w,O=Math.max(1,Math.min(3,Math.trunc(r))),k=O*E,A=O*E,j=O*D,M=[];for(let e=0;e<O;e+=1)for(let t=0;t<O;t+=1)for(let n=0;n<O;n+=1)for(let[r,i,a,o]of S){let s=o===1?m.length-1:Math.min(m.length-1,o),c=m[s],l=(e+r+10)%O*E,u=(t+i+10)%O*E,d=(n+a+10)%O*D;M.push({x:l,y:u,z:d,Z:c.Z,charge:x[s]??0,rA:c.rA,spIdx:s})}let N=M.length,P=new Float32Array(N*4),F=new Float32Array(N*4);for(let e=0;e<N;e+=1){let t=M[e];P[e*4+0]=t.x,P[e*4+1]=t.y,P[e*4+2]=t.z,P[e*4+3]=t.rA,F[e*4+0]=t.Z,F[e*4+1]=t.charge,F[e*4+2]=t.rA,F[e*4+3]=t.spIdx}let I=[],ee=E*(T.includes(`cristobalite`)||T.includes(`c9`)?.28:T.includes(`cscl`)||T.includes(`b2`)?.94:T.includes(`rocksalt`)||T.includes(`b1`)?.58:T.includes(`zincblende`)||T.includes(`b3`)||T.includes(`fluorite`)||T.includes(`c1`)?.52:.78);for(let e=0;e<N;e+=1)for(let t=e+1;t<N;t+=1){if(m.length>=2&&!T.includes(`alloy`)&&M[e].spIdx===M[t].spIdx)continue;let n=Math.hypot(M[e].x-M[t].x,M[e].y-M[t].y,M[e].z-M[t].z);n>.55&&n<=ee&&I.push(e,t)}let te=m.map((e,t)=>Object.freeze({Z:e.Z,symbol:e.sym,formalCharge:x[t]??0,radiusA:e.rA,count:M.filter(e=>e.spIdx===t).length}));return Object.freeze({formula:d.canonicalFormula,prototype:t,spaceGroup:C,latticeConstantA:E,boxLengthsA:Object.freeze([k,A,j]),atomCount:N,positions:P,speciesMeta:F,bonds:new Uint32Array(I),bondCount:I.length/2,speciesLegend:Object.freeze(te)})}async function at(e,t,{temperatureK:o=300,runLiveMd:c=!0,mdSteps:f=12,mdCellsPerSide:m=3,reactionContext:_=null,crystalStructureId:y=null,ice9Structure:b=null,oxideFilmThicknessNm:C=null,closureRegistry:w=null}={}){let T=String(t||``).trim(),E=l(T),D=E.expandedFormula||E.asciiInput,O=p(),A=b||(y?O.getStructure(y):null),j=E.isExpandedAlias;if(!A&&E.impliedStructureId)A=O.getStructure(E.impliedStructureId);else if(!A&&j){let e=O.listPolymorphsForMaterial(E.materialKey);e?.defaultStructureId&&(A=O.getStructure(e.defaultStructureId))}let M=a(D),P=M.elements.map(e=>({sym:e.symbol,Z:e.Z,count:e.count})),F=M.sites,I=Object.fromEntries(P.map(e=>[e.sym,e.count]));if(P.length===0)throw RangeError(`Invalid compound formula: ${t}`);let ee=0,te=0,ne=0,L=0,R=0,ie=0,at=!0,ot=1/0,U=-1/0,W=0;for(let e of F){let t=s(e.Z,e.A);ee+=e.Z*e.count,te+=t.A*e.count,ne+=t.bindingEnergyMeV*e.count,L+=e.atomicMassU*e.count,R+=(u[e.Z-1]||t.atomicMassU)*e.count,ie=Math.max(ie,t.chargeRadiusFm),W+=e.count,tt(e.Z)||(at=!1);let n=h(e.Z);n<ot&&(ot=n),n>U&&(U=n)}let st=L/Math.max(1e-6,R),ct=0,lt=0;for(let e of F)e.Z===1&&(ct+=e.atomicMassU*e.count,lt+=e.count);let ut=lt>0?ct/lt:u[0],dt=Math.max(0,U-ot),en=1-Math.exp(-.25*dt*dt),G=function(e){if(!Array.isArray(e)||e.length!==2)return null;let t=[...e].sort((e,t)=>e.count-t.count);if(t[0].count!==1||t[1].count!==2)return null;let n=t[0],r=t[1],i=se(n.Z),a=i.reduce((e,t)=>Math.max(e,t.n),0),o=i.find(e=>e.n===a&&e.l===1)?.occupancy??0,s=i.find(e=>e.n===a&&e.l===0)?.occupancy??0,c=se(r.Z),l=c.reduce((e,t)=>Math.max(e,t.n),0),u=c.find(e=>e.n===l&&e.l===1)?.occupancy??0;return o===2&&s===2&&a>=3&&u===4&&h(r.Z)>h(n.Z)+.35?Object.freeze({center:n,ligand:r,maxNA:a,maxNX:l}):null}(P),K=A?.bondingTopology||null,q=A?K===n.COVALENT_SP3||K===n.COVALENT_SP2_LAYERED||K===n.COVALENT_NETWORK||K===n.AMORPHOUS_SP2_SP3:!!G,tn=A?i(K)||!q&&!r(K)&&K!==n.HBOND_NETWORK&&K!==n.VDW_MOLECULAR&&!at&&en>=.3:!q&&!at&&en>=.3,nn=!q&&!tn&&(r(K)||!A&&!at),rn=L*.001,an=rn/ue,J=null,on=W<=10&&ee%2==0;if(e&&typeof e.createBuffer==`function`&&on){let t=rt(D);try{J=await k(e,t,{maxScf:25,volDim:20,basisName:`auto`})}catch{J=null}}let Y=`molecular-fcc`,sn=`P1 (molecular)`,cn=4.5,ln=1e3,un=22e8,dn=0,X=.45,er=Number.isFinite(J?.homoEnergyHa)&&J.homoEnergyHa<-.05?-J.homoEnergyHa*27.211386245988:null,tr=er==null?J?Math.max(1.2,Math.min(13.5,J.homoLumoGapEv*.45)):5.5:Math.max(1.5,Math.min(13.5,er*.74)),Z=nn,Q=273,nr=373,rr=260,ir=e=>{let t=se(e),n=t.reduce((e,t)=>Math.max(e,t.n),1);if(n===1)return e===1?.37:.32;let r=0,i=0,a=0;for(let e of t)e.n===n&&(e.l===0||e.l===1)?r+=e.occupancy:e.n===n-1?i+=e.occupancy:a+=e.occupancy;let o=Math.max(1,e-(.35*Math.max(0,r-1)+.85*i+a)),s=n<=3?n:3.4+.3*(n-3);return Math.max(.55,Math.min(2.4,.385*s*s/o**.68))},ar=(e,t)=>{let n=se(e),r=n.reduce((e,t)=>Math.max(e,t.n),1);if(t>0){let e=Math.max(1,r-1),i=e<=3?e:3.4+.25*(e-3),a=n.some(e=>e.l===2&&e.occupancy>0&&e.occupancy<10),o=(.275*i*i+.22)*(a?.62:1);return Math.max(.45,Math.min(1.85,o/Math.max(1,t)**.36))}return Math.max(1.25,Math.min(2.25,ir(e)+.72+.08*Math.abs(t)))};if(q){let e=[...P].sort((e,t)=>h(e.Z)-h(t.Z)),t=G?G.center:e[0],r=G?G.ligand:e[e.length-1],i=K===n.COVALENT_SP3,a=K===n.COVALENT_SP2_LAYERED,o=K===n.AMORPHOUS_SP2_SP3||A?.disorderCorrelationLengthA!=null&&Number(A.disorderCorrelationLengthA)>0,s=Math.max(1.15,ir(t.Z)+ir(r.Z)-.045*dt),c=Math.max(13e-11,s*(i?1.15:a?1.07:.87)*1e-10),l=(G?8*c:4*c)/Math.sqrt(3),u=G?Math.max(2e-29,l**3/8)*(W/3):Math.max(8e-30,l**3/4)*(W/2),d=A?Math.max(.14,Math.min(.76,A.packingFactor)):G?.43:.36,f=A?(G?.43:.36)/d:1,p=Math.max(8e-30,u*f);Y=A?A.id:`cristobalite-C9`,sn=A?`${A.spaceGroup.symbol} (${A.spaceGroup.number})`:`Fd-3m (227)`;let m=A?Math.max(1,A.atomsPerConventionalCell/Math.max(1,W)):8;cn=Math.cbrt(p*m)*1e10,ln=Math.max(1200,Math.min(9e3,an/p));let g=Math.max(2.2,Math.min(6.4,34e-11/c*(1.28+.46*dt))),_=A?Math.sqrt(Math.max(2,A.coordinationNumber)/4):1,v=G?W/3:W/2;X=Math.max(5.5,Math.min(22,2.55*g*v*_));let y=i?2.65:a?2.2/Math.max(1.4,A?.interlayerGapRatio||2.3)**2.1:o?.62:.88;un=Math.max(a||o?14e9:18e9,Math.min(44e10,X*V*y/p*(1/Math.max(.45,f)))),dn=(a?.38:o?.44:.72)*un,tr=Math.max(4.2,Math.min(10.5,4.2+2.6*dt+(A?.coordinationNumber>=6?-.4:0))),Z=!1,rr=Math.max(280,Math.min(1950,165*Math.sqrt(un*1e-9/Math.max(.5,ln*.001)))),Q=Math.max(1150,Math.min(3400,145*(3/Math.max(2,W)*X)+220)),nr=Math.max(Q*1.35,Q+750)}else if(tn){let e=[...P].sort((e,t)=>h(e.Z)-h(t.Z)),t=e[0];e[e.length-1];let r=P.map(e=>e.count).sort((e,t)=>e-t),i=r.length>=2&&r[0]===1&&r[1]===2?`AB2`:r.length>=2&&r[0]===2&&r[1]===3?`A2B3`:`AB`,a=.5*(ot+U),o=e.filter((t,n)=>n===0||n<e.length-1&&h(t.Z)<=a),s=e.filter((t,n)=>n===e.length-1||n>0&&h(t.Z)>a),c=new Set(o.map(e=>e.Z)),l=Math.max(1,o.reduce((e,t)=>e+t.count,0)),u=s.reduce((e,t)=>e+Math.max(1,Math.min(3,8-g(t.Z)))*t.count,0),d=Math.max(1,s.reduce((e,t)=>e+t.count,0)),f=Math.max(1,Math.min(3,Math.round(u/d))),p=Math.max(1,Math.min(4,Math.round(u/l))),m=Math.max(1,Math.min(6,p*f)),_=o.reduce((e,t)=>{let n=Math.max(1,Math.min(4,g(t.Z)<=4?g(t.Z):p));return e+ar(t.Z,n)*t.count},0)/l,v=s.reduce((e,t)=>{let n=Math.max(1,Math.min(3,8-g(t.Z)));return e+ar(t.Z,-n)*t.count},0)/d,y=_/Math.max(.5,v),b=Math.max(175e-12,(_+v)*1e-10),x,S;if(A){let e=Math.max(1.4,Math.abs(Number(A.madelungAlpha)||2.1));x={id:A.id,spaceGroup:`${A.spaceGroup.symbol} (${A.spaceGroup.number})`,madelung:e,coord:A.coordinationNumber,packing:Math.max(.35,Math.min(.76,A.packingFactor))},S=-(x.madelung*m*H*H/(4*Math.PI*de*b))*(1-1/9)}else{let e=nt.filter(e=>!(e.stoich!==i||e.id===`cscl-B2`&&y<.732));x=e[0]||nt[0],S=1/0;for(let t of e.length?e:nt){let e=-(t.madelung*m*H*H/(4*Math.PI*de*b))*(1-1/9);e<S&&(S=e,x=t)}}Y=x.id,sn=x.spaceGroup;let C=P.length>2&&W>6?Math.max(1,W/5.5):1;X=Math.max(1.8,Math.min(14,Math.abs(S)/V/(P.length>2?1.8:Math.max(1,i===`A2B3`?2.5:1))));let w=K===n.IONIC_SPINEL?.72:i===`A2B3`&&p>=3||K===n.IONIC_CORUNDUM?.58:i===`AB2`&&p>=4&&x.coord===6?.62:1,T=Math.max(18e-30,P.reduce((e,t)=>{let n=c.has(t.Z),r=n?Math.max(1,Math.min(4,g(t.Z)<=4?g(t.Z):p)):Math.max(1,Math.min(3,8-g(t.Z))),i=ar(t.Z,n?r:-r)*1e-10;return e+4*Math.PI/3*i**3*t.count},0)*w/x.packing);ln=Math.max(600,Math.min(24e3,an/T));let E=T/C,D=A?Math.max(.5,A.atomsPerConventionalCell/Math.max(1,W)):null;cn=D==null?Math.cbrt(Math.max(16e-30,E)*4)*1e10:Math.cbrt(Math.max(16e-30,T*D))*1e10,un=Math.max(8e9,8*Math.abs(S)/(9*Math.max(16e-30,E))),dn=(K===n.IONIC_SPINEL||K===n.IONIC_CORUNDUM?.56:.44)*un,tr=se(t.Z).find(e=>e.l===2&&e.occupancy>0&&e.occupancy<10)?Math.max(1.8,Math.min(4.2,1.55+1.15*en)):Math.max(2.5,Math.min(11.5,3.2+5.5*en)),Z=!1,rr=Math.max(150,Math.min(K===n.IONIC_SPINEL?1250:950,120*Math.sqrt(un*1e-9/(ln*.001)))),Q=Math.max(450,Math.min(3100,145*X+120)),nr=Math.max(Q*1.45,Q+550)}else if(nn){Y=A?A.id:`fcc-alloy`,sn=A?`${A.spaceGroup.symbol} (${A.spaceGroup.number})`:`Fm-3m (225)`;let e=A?.7405/Math.max(.18,Math.min(.8,A.packingFactor)):1,t=P.reduce((e,t)=>{let n=Math.max(1.05,Math.min(1.65,ir(t.Z)*1.04))*1e-10;return e+4*Math.PI/3*n**3*t.count},0)*e,n=P.reduce((e,t)=>e+Math.max(1,g(t.Z))*t.count,0)/Math.max(1,W),r=Math.cbrt(t/Math.max(1,W)*3/(4*Math.PI))/et;ln=Math.max(600,Math.min(24e3,an/Math.max(1e-29,t)));let i=A?Math.max(1,A.atomsPerConventionalCell):4;cn=Math.cbrt(t/Math.max(1,W)*i)*1e10,X=Math.max(.6,Math.min(9.5,1.45*n/Math.max(1.4,r)*W*.65)),un=Math.max(5e9,1.9*X*V/Math.max(1e-29,t)/Math.max(.6,e)),dn=.44*un,tr=0,Z=!0,rr=Math.max(60,Math.min(1200,118*Math.sqrt(un*1e-9/(ln*.001)))),Q=Math.max(250,Math.min(3600,360*X/Math.max(1,W)+120)),nr=Math.max(Q*1.5,Q+600)}else{let e=J?.dipoleDebye??(dt>.3?1.4*dt:0),t=!!I.H,n=!!(I.N||I.O||I.F),r=(I.N||0)*1+(I.O||0)*2+(I.F||0)*3,i=t&&n?.21*Math.min(I.H,r):0,a=i>0?i*.095*(1-Math.sqrt(u[0]/Math.max(.5,ut))):0,s=.012*R**.72+.045*e*e;X=Math.max(.01,s+i+a);let c=t&&n?.52:.64,l=P.reduce((e,t)=>{let n=t.Z===1?1.15:Math.min(2.3,ir(t.Z)+.85);return e+4*Math.PI/3*n**3*t.count*(W>1?c:1)},0),d=A?Math.max(.24,Math.min(.76,A.packingFactor*(t&&n?1.24:1))):t&&n?.44:.5,f=Math.max(12e-30,l*1e-30/d);A&&(Y=A.id,sn=`${A.spaceGroup.symbol} (${A.spaceGroup.number})`),ln=Math.max(40,Math.min(4500,an/f));let p=A?Math.max(1,A.atomsPerConventionalCell/Math.max(1,W)):4;cn=Math.cbrt(f*p)*1e10;let m=A?(d/.44)**1.6:1;un=Math.max(2e8,X*V/f*1.8*m),Q=Math.max(12,Math.min(600,460*X+12)),dn=o<Q?.35*un:0,nr=Math.max(Q*1.18+5,X*V*ue/(t&&n?132:94)),rr=Math.max(60,Math.min(450,Q*.9*Math.sqrt(m)/Math.sqrt(Math.max(.2,st))))}let or=Math.max(2,P.reduce((e,t)=>e+Math.max(1,g(t.Z))*t.count,0)),sr=ln/Math.max(1e-27,an),cr=sr*or,lr=3713e-17*Math.sqrt(Math.max(1e24,cr)),ur=1,dr=1/0;if(!Z){if(tn||q){let e=Math.max(2.854,Math.max(tr+1.8,(tr>6.8&&tn?1.56:1.25)*tr)),t=1/Math.max(.25,1-(2.254/e)**2),n=1+(lr/e)**2*(.34+.08*t);ur=Math.max(1.15,Math.min(3.4,Math.sqrt(n))),dr=n+(q?1.15*en**2+.7:Math.max(1.2,5.4*en**1.6*(.65+.35*Math.min(2.5,or/8))))}else{let e=Math.max(12,tr+10.5),t=Math.min(.65,.22*(lr/e)**2),n=(1+2*t)/Math.max(.18,1-t);ur=Math.max(1.02,Math.min(2.2,Math.sqrt(n)));let r=W===3&&!I.H&&P.some(e=>e.count===1&&g(e.Z)===4)||W===5&&I.H===4&&P.length===2,i=J?.dipoleDebye??(dt>.3?1.4*dt:0),a=r?0:i,s=!!I.H,c=!!(I.N||I.O||I.F),l=s&&c&&a>.8?2.65:1,u=a*(s&&c&&J?.dipoleDebye!=null?1.45:1)*333564e-35,d=Math.max(80,Math.min(450,Math.max(o,Q*1.05))),f=n+sr*l*u*u/(9*de*1380649e-29*d)*(n+2)**2;dr=Math.max(n,(f+Math.sqrt(f*f+8*n*n))/4)}}let $=null;if(e&&typeof e.createBuffer==`function`){let t=Z?{mode:0,conductionElectronDensityPerM3:Math.max(1e27,ln/Math.max(1e-27,an)*W),interbandOscillators:[],pathLengthM:.2}:{mode:2,electronicGapEv:Math.max(.25,tr),refractiveIndex:ur,densityCrossSectionPerM:.0072973525693*Math.cbrt(Math.max(1e24,sr)),pathLengthM:.2};$=(await x(e,[t]))?.results?.[0]??null}let ei=Math.max(15,Math.min(o,.65*Q)),ti=an/Math.max(1,ln)*1e30,ni=z({crystalStructure:Y,targetVolumePerSiteA3:ti}),ri=ni.latticeConstantA,ii=ni.rNearestNeighborA,ai=Math.max(2,Math.trunc(Number(m)||3)),oi=ae(Y,ai,1.25),si=Math.min(oi[0]*ni.cellScale[0],oi[1]*ni.cellScale[1],oi[2]*ni.cellScale[2]),ci=Math.max(1.2,.48*si*ri),li=q?Math.min(ri*1.35,ii/1.1225*1.8):Math.max(4.5,ri*1.25),ui=Object.freeze({crystalStructure:Y,latticeConstantA:ri,targetVolumePerSiteA3:ti,probeCellsVec:Object.freeze(oi),massU:Math.max(2,L),potentialModel:q?N.STILLINGER_WEBER:tn?N.MORSE_EAM:N.LENNARD_JONES,modelName:q?`Stillinger-Weber (Tetrahedral Covalent Network)`:tn?`Morse+EAM (Ionic Lattice)`:`Lennard-Jones (Molecular/Dispersion)`,epsilonEv:q?Math.max(.35,Math.min(2.6,X/5)):Math.max(.005,Math.min(1.5,X/8)),sigmaOrR0A:q?Math.max(1.5,ii/1.1225):tn?Math.max(1.8,ii*1.08):Math.max(1.8,ii/2**(1/6)),alphaOrLambda:q?21:1.4,eamAEv:tn?X*.2:0,eamBeta:1.4,swGamma:q?1.2:0,rcutA:Math.min(li,ci),dtFs:Math.min(2,Math.max(.5,.14*Math.sqrt(Math.max(2,L)))),defaultTemperatureK:ei}),di=null;if(c&&e&&typeof e.createBuffer==`function`){let t=re(e,{...oe({crystalStructure:ui.crystalStructure,cellsVec:ui.probeCellsVec,cellsPerSide:m,latticeConstantA:ui.latticeConstantA,targetVolumePerSiteA3:ti,massU:ui.massU,temperatureK:ei}),potentialModel:ui.potentialModel,epsilonEv:ui.epsilonEv,sigmaOrR0A:ui.sigmaOrR0A,alphaOrLambda:ui.alphaOrLambda,eamAEv:ui.eamAEv,eamBeta:ui.eamBeta,swGamma:ui.swGamma,rcutA:ui.rcutA,dtFs:ui.dtFs,targetTemperatureK:ei,thermostatCouplingFs:40});try{di=await t.stepBatch(f,{readTelemetry:!0,temperatureK:ei})}finally{t.destroy()}}let ea=Math.max(2e3,X*V*ue*.92),ta=B*1.4*Q/rn,na=ea/rn,ra=(e,t)=>{let n=Math.max(.001,Math.min(40,t/Math.max(1,e))),r=n/16,i=0;for(let e=0;e<16;e+=1){let t=(e+.5)*r,n=Math.exp(Math.min(60,t)),a=(n-1)*(n-1);a>1e-18&&Number.isFinite(a)&&(i+=t**4*n/a*r)}return Math.max(.01,Math.min(1,3/n**3*i))},ia=(e,t)=>{let n=Math.min(50,Math.max(.001,t/Math.max(1,e))),r=Math.exp(n);return n*n*r/Math.max(1e-18,(r-1)*(r-1))},aa;if(q||tn||Z||o<Q*.96){let e=ra(o,Math.max(80,rr*(q?1.85:tn?1.24:1))),t=1+.045*Math.min(1.5,o/Math.max(250,Q));aa=3*W*B*e*t}else{let e=W===2||W===3&&!I.H&&P.some(e=>e.count===1&&g(e.Z)===4),t=W<=1?0:e?2:3,n=Math.max(0,3*W-3-t),r=!!I.H,i=r?4200:1950,a=r?1950:960,s=Math.min(n,Math.max(1,W-1)),c=Math.max(0,n-s),l=s*ia(o,i)+c*ia(o,a);if(o<nr*1.04){let e=I.H&&(I.N||I.O||I.F)&&dt>.5?6:3.2;aa=((3+t)*.5+l+e)*B}else aa=((3+t)*.5+l+1)*B}let oa=aa/rn,sa=ln*.92,ca=1/Math.max(1,sa)-1/Math.max(1,ln),la=Math.max(-40,Math.min(180,Q*ca/Math.max(1e3,ta)*101325*Math.LN10)),ua=Math.max(8,Math.min(600,B*nr*nr*Math.LN10/ea)),da=$?.spectralSamples?.find(e=>Math.abs(e.wavelengthNm-550)<=6)||$?.spectralSamples?.[Math.floor(($?.spectralSamples?.length||1)/2)]||null,eo=Array.isArray($?.baseColorSrgb)&&$.baseColorSrgb.length===3?$.baseColorSrgb.map(e=>Math.max(0,Math.min(1,Number(e)||0))):Z?[.74,.76,.79]:[.85,.9,.96],to=Number.isFinite(da?.nRe)&&da.nRe>0?da.nRe:ur,no=Number.isFinite(da?.reflectance)?da.reflectance:Number.isFinite($?.reflectance)?$.reflectance:Z?.72:.04,ro=Z?Math.max(5e5,300/Math.max(50,o)*25e6*(rr/300)):Math.max(1e-16,1e-4*Math.exp(-tr/(17234e-8*Math.max(100,o)))),io=Z?2.44300455e-8*ro*o:0,ao=tn?1.5:2,oo=Math.cbrt(an/Math.max(1,ln)/Math.max(1,W))*1e10,so=A||O.getStructure(Y)||null,co=Number(so?.disorderCorrelationLengthA),lo=Number.isFinite(co)&&co>0?Math.max(.015,Math.min(1,co/32*(co/32))):1,uo=Math.max(.04,Math.min(120,L/Math.max(1,W)*31e-9*oo*rr**3/Math.max(1,ao*ao*o*W**(2/3))*lo)),es=Math.min(1200,io+uo),ts=so?O.getNativeOxideFilmForMaterial(E.materialKey||M.canonicalFormula,so.id):null,ns=null;if(ts?.oxideFormula){let e=C!=null&&Number.isFinite(Number(C))?Math.max(0,Number(C)):Math.max(0,Number(ts.defaultThicknessNm)||0),t=$?.spectralSamples?.map(e=>e.wavelengthNm)||Array.from({length:41},(e,t)=>380+t*10),n=$?.spectralSamples?.map(e=>Number.isFinite(e.nRe)&&e.nRe>0?e.nRe:to)||t.map(()=>to),r=$?.spectralSamples?.map(e=>Number.isFinite(e.kIm)&&e.kIm>=0?e.kIm:0)||t.map(()=>0);ns=v({substrateWavelengthsNm:t,substrateNRe:n,substrateKIm:r,oxideFormula:ts.oxideFormula,filmThicknessNm:e,terraceGradientNm:Number(ts.terraceGradientNm)||0,incidenceAngleDeg:18})}let rs=null;w&&so&&(rs=await O.registerIce9ClosureArtifact(w,so,j?E.materialKey:M.canonicalFormula));let is=S({materialKey:j?E.materialKey:M.canonicalIsotopologue,formula:j?E.materialKey:D,canonicalFormula:M.canonicalFormula,canonicalIsotopologue:M.canonicalIsotopologue,hasExplicitIsotopes:M.hasExplicitIsotopes,family:`compound`,accuracyTier:d.TIER_2_REPRESENTATIVE_EFFECTIVE,generatorFingerprint:le,nuclear:{totalProtonsZ:ee,totalNucleonsA:te,molarMassU:L,isotopeMassRatio:st,totalBindingEnergyMeV:ne,maxNuclearRadiusFm:ie,stoichiometry:I,isotopologueSites:F},atomic:{molecularRhfSolvedOnGpu:!!J,basisUsed:J?.basisUsed??null,totalEnergyHa:J?.totalEnergyHa??null,homoLumoGapEv:J?.homoLumoGapEv??tr,dipoleDebye:J?.dipoleDebye??0,dipoleVecDebye:J?.dipoleVecDebye??null,paulingIonicity:en,mullikenCharges:J?.mullikenCharges??null,bonds:J?.bonds??null},electromagnetic:{isMetal:Z,bandGapEv:tr,plasmaEnergyEv:Z?Math.max(1.5,Number($?.plasmaEnergyEv)||8):0,drudeDampingEv:Z?.45:.08,interbandOscillators:[],electricalConductivitySPerM:ro,staticDielectricConstant:dr,magneticPhase:ee%2==1?`paramagnetic`:`diamagnetic`,opticalSrgb:eo,refractiveIndex550Nm:to,reflectance550Nm:no,thinFilmOptics:ns,spectralWavelengthsNm:$?.spectralSamples?.map(e=>e.wavelengthNm)??null,spectralReflectance:$?.spectralSamples?.map(e=>e.reflectance??0)??null,spectralNRe:$?.spectralSamples?.map(e=>e.nRe??to)??null,spectralAbsorptionPerM:$?.spectralSamples?.map(e=>e.absorptionCoefficientPerM??e.absorptionPerM??0)??null},mechanical:{crystalStructure:Y,ice9StructureId:so?.id??null,ice9StructureName:so?.name??null,bondingTopology:so?.bondingTopology??null,disorderCorrelationLengthA:so?.disorderCorrelationLengthA??null,opticallyIsotropic:!!(so?.opticallyIsotropic??!0),habitKind:so?.wulffHabit?.habitKind??null,spaceGroup:sn,latticeConstantA:cn,densityKgPerM3:ln,cohesiveEnergyEv:X,bulkModulusPa:un,shearModulusPa:dn,debyeTemperatureK:rr},thermodynamic:{temperatureK:o,heatCapacityCvJPerKgK:oa*.92,heatCapacityCpJPerKgK:oa,meltingPointK:Q,boilingPointK:nr,latentHeatFusionJPerKg:ta,latentHeatVaporizationJPerKg:na,meltingSlopeKPerLogP:la,boilingSlopeKPerLogP:ua,liquidDensityKgPerM3:sa,dynamicViscosityLiquidPaS:Math.max(1e-4,4e-4*Math.exp(Q/Math.max(o,Q)*1.8)),surfaceTensionNPerM:Math.max(.005,.14*X*V/(an/sa)**(2/3)),thermalConductivityWPerMK:es,mdTempK:di?.temperatureK??null,mdEnergyEv:di?.totalEnergyEv??null,mdPressureGPa:di?.pressureGPa??null},provenance:{status:J||di||$?`hybrid-empirical-with-gpu-stages`:`reduced-estimate`,empiricalModelComponent:!0,gpuStagesExecuted:{molecularRhf:!!J,opticalSpectrum:!!$,molecularDynamics:!!di},scientificValidation:!1,extrapolationPolicy:`fail-closed`,reactionContext:_}}),as=it(D,{crystalStructure:Y,latticeConstantA:cn,cellsPerSide:2,paulingIonicity:en});return Object.freeze({schema:ce,bundle:is,ice9ClosureRef:rs,visualData:Object.freeze({molQm:J,optics:$,mdTelemetry:di,mdConfig:ui,multiSpeciesCrystal:as,ice9Structure:so})})}export{t};