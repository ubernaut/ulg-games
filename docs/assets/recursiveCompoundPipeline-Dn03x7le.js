import{n as e}from"./rolldown-runtime-BLXQ4ufn.js";import{$n as ce,Ct as n,Dt as r,Et as i,Fn as a,Gn as o,In as s,Ot as c,Rn as l,St as u,Tt as d,Un as f,er as p,nr as m,qn as h,rr as g,tr as _,vt as v,wt as y,xt as ee,yt as b,zn as x}from"./compressibleMultiphaseFvmGpu-DJRIO-Yf.js";var S=`ulg.electronic.molecular-hf-webgpu.v1`,C=27.211386245988,w=Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128}),T=`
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
`;function E(e,t){if(!Array.isArray(e)||e.length===0)throw TypeError(`${t} requires non-empty atoms array`);return e.map((e,n)=>{if(!e||typeof e!=`object`)throw TypeError(`${t}: atoms[${n}] must be an object`);let r=e.Z;if(typeof r!=`number`||!Number.isFinite(r)||!Number.isInteger(r)||r<1||r>118)throw RangeError(`${t}: atoms[${n}].Z must be a finite integer in [1, 118] (got ${r})`);let i=Array.isArray(e.position)?e.position:[e.x??0,e.y??0,e.z??0];if(i.length!==3)throw RangeError(`${t}: atoms[${n}] position must have 3 coordinates`);let a=Number(i[0]),o=Number(i[1]),s=Number(i[2]);if(!Number.isFinite(a)||!Number.isFinite(o)||!Number.isFinite(s))throw RangeError(`${t}: atoms[${n}] has non-finite coordinates`);return{Z:r,x:a,y:o,z:s,position:[a,o,s]}})}function D(e,t=`auto`){let n=String(t||`auto`).trim().toLowerCase();if(n===`valence-sto3g`||n===`ecp-sto3g`||e.some(e=>e.Z>18))return`valence-sto3g`;if(n===`auto`){let t=0;for(let n of e)t+=n.Z<=2?1:n.Z<=10?5:9;return t>28?`valence-sto3g`:`sto-3g`}return n}async function O(e,t,{maxScf:n=35,tol:r=1e-5,damping:i=.35,volDim:a=24,volumeMode:s=0,basisName:c=`auto`,charge:d=0,sampleVolume:p=!0,initialP:m=null,moonlabHamiltonian:g=null}={}){if(g&&typeof g==`object`)return A(t,g,{charge:d,basisName:c});if(!e||typeof e.createBuffer!=`function`)throw TypeError(`solveMoleculeRhfWebGpu requires a live WebGPU GPUDevice`);if(typeof n!=`number`||!Number.isFinite(n)||!Number.isInteger(n)||n<=0)throw RangeError(`solveMoleculeRhfWebGpu requires positive integer maxScf (got ${n})`);if(typeof r!=`number`||!Number.isFinite(r)||!(r>0))throw RangeError(`solveMoleculeRhfWebGpu requires finite tol > 0 (got ${r})`);if(typeof i!=`number`||!Number.isFinite(i)||i<0||i>=1)throw RangeError(`solveMoleculeRhfWebGpu requires damping in [0, 1) (got ${i})`);if(p&&(typeof a!=`number`||!Number.isInteger(a)||a<1||a>256))throw RangeError(`solveMoleculeRhfWebGpu requires integer volDim in [1, 256] (got ${a})`);let _=E(t,`solveMoleculeRhfWebGpu`),v=D(_,c),{basis:y,n:b,nElectrons:x,effCharges:O,S:k,Hcore:j,eri:M,idx:N,nuclearRepulsion:P}=ee(_,d,v),F=Array.isArray(O)&&O.length===_.length?O:_.map(e=>e.Z),te=x,ne=Math.max(1,Math.min(b,Math.floor(te/2))),re=new Float32Array(b*b),ie=new Float64Array(b*b);for(let e=0;e<b;e+=1)for(let t=0;t<b;t+=1)re[e*b+t]=k[e][t],ie[e*b+t]=j[e][t];let I=m&&m.length===b*b?new Float64Array(m):new Float64Array(b*b),L=0,ae=new Float32Array(b),oe=new Float32Array(b*b),R=0;for(let t=0;t<n;t+=1){R=t+1;let n=new Float64Array(b*b);for(let e=0;e<b;e+=1)for(let t=0;t<b;t+=1){let r=0;for(let n=0;n<b;n+=1)for(let i=0;i<b;i+=1){let a=I[n*b+i];a!==0&&(r+=a*(M[N(e,t,n,i)]-.5*M[N(e,i,n,t)]))}n[e*b+t]=ie[e*b+t]+r}let a=Float32Array.from(n),o=await f(e,{fockMatrices:a,overlapMatrices:re,n:b,batchCount:1,maxSweeps:28,tolerance:1e-6});ae=o.eigenvalues,oe=o.eigenvectors;let s=new Float64Array(b*b);for(let e=0;e<b;e+=1)for(let t=0;t<b;t+=1){let n=0;for(let r=0;r<Math.min(ne,b);r+=1)n+=2*oe[e*b+r]*oe[t*b+r];s[e*b+t]=(1-i)*n+i*I[e*b+t]}let c=0;for(let e=0;e<b*b;e+=1)c+=.5*s[e]*(ie[e]+n[e]);let l=c+P;if(I=s,t>1&&Math.abs(l-L)<r){L=l;break}L=l}let se=Math.max(0,Math.min(b-1,ne-1)),ce=Math.min(b-1,ne),le=ae[se],ue=ne<b?ae[ce]:le+.4,de=Math.max(.1,(ue-le)*C),z=new Float64Array(_.length);for(let e=0;e<_.length;e+=1)z[e]=F[e];for(let e=0;e<b;e+=1){let t=0;for(let n=0;n<b;n+=1)t+=I[e*b+n]*k[n][e];let n=y[e].atomIndex??0;n<z.length&&(z[n]-=t)}let B=0,V=0,et=0;for(let e=0;e<_.length;e+=1)B+=z[e]*_[e].x,V+=z[e]*_[e].y,et+=z[e]*_[e].z;let tt=2.541746,nt=Object.freeze([B*tt,V*tt,et*tt]),rt=Math.hypot(nt[0],nt[1],nt[2]),{bondOrderMatrix:it,bonds:at}=u(I,k,y,_,b);if(!p)return Object.freeze({schema:S,backend:`webgpu`,basisUsed:v,basisCount:b,electronCount:te,atoms:Object.freeze(_.map(e=>Object.freeze({Z:e.Z,x:e.x,y:e.y,z:e.z}))),scfIterations:R,totalEnergyHa:L,nuclearRepulsionHa:P,homoEnergyHa:le,lumoEnergyHa:ue,homoLumoGapEv:de,dipoleDebye:rt,dipoleVecDebye:nt,mullikenCharges:Array.from(z),bonds:Object.freeze(at),bondOrderMatrix:it,densityMatrix:I,accuracyTier:l.TIER_2_REPRESENTATIVE_EFFECTIVE,usesMoonlabHamiltonianOutput:!1,provenance:Object.freeze({status:`webgpu-derived`,usesMoonlabHamiltonianOutput:!1,scientificValidation:!1,solver:v===`valence-sto3g`?`gpumath-rhf-lowdin-valence-sto3g`:`gpumath-rhf-lowdin-sto3g`})});let ot=[o(0,`uniform`),o(1,`read-only-storage`),o(2,`read-only-storage`),o(3,`storage`),o(4,`read-only-storage`),o(5,`read-only-storage`)],st=h(e,{cacheKey:`ulg-mol-hf-volume.v2`,label:`ulg-mol-hf-volume`,code:T,entryPoint:`sample_molecular_volume`,bindings:ot}),H=new Float32Array(_.length*4),U=new Float32Array(_.length*4),ct=new Float32Array(_.length*4),lt=new Float32Array(_.length*4),ut=1.5;for(let e=0;e<_.length;e+=1){let t=_[e];ut=Math.max(ut,Math.hypot(t.x,t.y,t.z)+2.5);let n=Math.max(.85,Math.min(2.6,.9+.14*Math.sqrt(t.Z)));H[e*4+0]=t.x,H[e*4+1]=t.y,H[e*4+2]=t.z,H[e*4+3]=n;let r=0,i=0,a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0;for(let t=0;t<b;t+=1){if((y[t].atomIndex??0)!==e)continue;let n=y[t].lmn||[0,0,0],p=(n[0]||0)+(n[1]||0)+(n[2]||0),m=oe[t*b+se],h=oe[t*b+ce],g=Math.max(0,I[t*b+t]);p===0?(r+=m,i+=h,a+=g):p===1?(o+=g,n[0]===1?(s+=m,u+=h):n[1]===1?(c+=m,d+=h):n[2]===1&&(l+=m,f+=h)):o+=g*.5}U[e*4+0]=Math.max(.25,a),U[e*4+1]=r,U[e*4+2]=i,U[e*4+3]=t.Z,ct[e*4+0]=s,ct[e*4+1]=c,ct[e*4+2]=l,ct[e*4+3]=o,lt[e*4+0]=u,lt[e*4+1]=d,lt[e*4+2]=f,lt[e*4+3]=Math.max(.55,n*.78)}let dt=a**3,W=new ArrayBuffer(32);new Uint32Array(W,0,4).set([a,_.length,s,0]),new Float32Array(W,16,4).set([ut,0,0,0]);let en=[],G=t=>{let n=e.createBuffer(t);return en.push(n),n};try{let t=G({size:32,usage:w.UNIFORM|w.COPY_DST});e.queue.writeBuffer(t,0,W);let n=G({size:Math.max(16,H.byteLength),usage:w.STORAGE|w.COPY_DST});e.queue.writeBuffer(n,0,H);let r=G({size:Math.max(16,U.byteLength),usage:w.STORAGE|w.COPY_DST});e.queue.writeBuffer(r,0,U);let i=G({size:Math.max(16,ct.byteLength),usage:w.STORAGE|w.COPY_DST});e.queue.writeBuffer(i,0,ct);let o=G({size:Math.max(16,lt.byteLength),usage:w.STORAGE|w.COPY_DST});e.queue.writeBuffer(o,0,lt);let s=G({size:dt*16,usage:w.STORAGE|w.COPY_SRC}),c=G({size:dt*16,usage:w.MAP_READ|w.COPY_DST}),u=e.createBindGroup({layout:st.bindGroupLayout,entries:[t,n,r,s,i,o].map((e,t)=>({binding:t,resource:{buffer:e}}))}),d=e.createCommandEncoder({label:`ulg-mol-hf-volume`}),f=d.beginComputePass({label:`ulg-mol-hf-volume-pass`});f.setPipeline(st.pipeline),f.setBindGroup(0,u),f.dispatchWorkgroups(Math.ceil(dt/64)),f.end(),d.copyBufferToBuffer(s,0,c,0,dt*16),e.queue.submit([d.finish()]),await c.mapAsync(w.MAP_READ);let p=new Float32Array(c.getMappedRange().slice(0,dt*16));return c.unmap(),Object.freeze({schema:S,backend:`webgpu`,basisUsed:v,basisCount:b,electronCount:te,atoms:Object.freeze(_.map(e=>Object.freeze({Z:e.Z,x:e.x,y:e.y,z:e.z}))),scfIterations:R,totalEnergyHa:L,nuclearRepulsionHa:P,homoEnergyHa:le,lumoEnergyHa:ue,homoLumoGapEv:de,dipoleDebye:rt,dipoleVecDebye:nt,mullikenCharges:Array.from(z),bonds:Object.freeze(at),bondOrderMatrix:it,orbitalEnergiesHa:Array.from(ae),volDim:a,boxHalfBohr:ut,volumeData:p,atomOrbitalParams:Object.freeze({posZeta:new Float32Array(H),weights:new Float32Array(U),pHomo:new Float32Array(ct),pLumo:new Float32Array(lt),boxHalfBohr:ut,homoIdx:se,lumoIdx:ce}),accuracyTier:l.TIER_2_REPRESENTATIVE_EFFECTIVE,usesMoonlabHamiltonianOutput:!1,provenance:Object.freeze({status:`webgpu-derived`,usesMoonlabHamiltonianOutput:!1,scientificValidation:!1,solver:v===`valence-sto3g`?`gpumath-rhf-lowdin-valence-sto3g`:`gpumath-rhf-lowdin-sto3g`})})}finally{for(let e of en)e.destroy()}}function k(e,t){let n=Float64Array.from(t),r=new Float64Array(e*e);for(let t=0;t<e;t+=1)r[t*e+t]=1;for(let t=0;t<60;t+=1){let t=0;for(let r=0;r<e;r+=1)for(let i=r+1;i<e;i+=1){let a=n[r*e+i];t+=a*a}if(Math.sqrt(2*t)<1e-13)break;for(let t=0;t<e;t+=1)for(let i=t+1;i<e;i+=1){let a=n[t*e+i];if(Math.abs(a)<1e-15)continue;let o=n[t*e+t],s=n[i*e+i],c=(s-o)/(2*a),l=c>=0?1/(c+Math.sqrt(1+c*c)):-1/(-c+Math.sqrt(1+c*c)),u=1/Math.sqrt(1+l*l),d=l*u;n[t*e+t]=o-l*a,n[i*e+i]=s+l*a,n[t*e+i]=0,n[i*e+t]=0;for(let r=0;r<e;r+=1){if(r===t||r===i)continue;let a=n[r*e+t],o=n[r*e+i],s=u*a-d*o,c=d*a+u*o;n[r*e+t]=s,n[t*e+r]=s,n[r*e+i]=c,n[i*e+r]=c}for(let n=0;n<e;n+=1){let a=r[n*e+t],o=r[n*e+i];r[n*e+t]=u*a-d*o,r[n*e+i]=d*a+u*o}}}let i=new Float64Array(e);for(let t=0;t<e;t+=1)i[t]=n[t*e+t];let a=Array.from({length:e},(e,t)=>t).sort((e,t)=>i[e]-i[t]),o=new Float64Array(e),s=new Float64Array(e*e);for(let t=0;t<e;t+=1){let n=a[t];o[t]=i[n];for(let i=0;i<e;i+=1)s[i*e+t]=r[i*e+n]}return{eigenvalues:o,eigenvectors:s}}function A(e,t,{charge:n=0,basisName:r=null}={}){if(!t||typeof t!=`object`)throw TypeError(`solveMoleculeWithMoonlabHamiltonian requires a MoonLab v1.4.0 Hamiltonian object`);let i=E(e,`solveMoleculeWithMoonlabHamiltonian`),a=Math.max(1,i.reduce((e,t)=>e+t.Z,0)-Math.trunc(Number(n)||0)),o=String(t.encoding||t.fermionMap||`bravyi-kitaev`).toLowerCase(),s=Math.trunc(Number(t.numQubits??t.num_qubits??0)),c=Number(t.nuclearRepulsionHa??t.nuclear_repulsion),u=Number.isFinite(c)?c:function(e){let t=0;for(let n=0;n<e.length;n+=1)for(let r=n+1;r<e.length;r+=1){let i=e[n].x-e[r].x,a=e[n].y-e[r].y,o=e[n].z-e[r].z,s=Math.hypot(i,a,o);s>1e-8&&(t+=e[n].Z*e[r].Z/s)}return t}(i),d=Number(t.electronicHa??t.electronic_ha??NaN),f=Number(t.totalEnergyHa??t.total_energy_ha??NaN),p=Number(t.eigResidual??t.eig_residual??0),m=Number(t.firstExcitedHa??NaN),h=Array.isArray(t.eigenvaluesHa)?t.eigenvaluesHa:null;if(!Number.isFinite(d)&&!Number.isFinite(f)){let e=Array.isArray(t.terms)?t.terms:Array.isArray(t.pauliTerms)?t.pauliTerms:null;if(!e||e.length===0||s<=0)throw TypeError(`MoonLab Hamiltonian must provide either pre-solved energies or non-empty Pauli terms + numQubits`);let n=function(e,t){let n=Number(e);if(!Number.isInteger(n)||!(n>=1&&n<=8))throw RangeError(`MoonLab exact Pauli diagonalizer supports integer 1..8 qubits (got ${e})`);if(!Array.isArray(t)||t.length===0)throw TypeError(`MoonLab exact Pauli diagonalizer requires non-empty terms array`);let r=1<<n,i=new Float64Array(r*r),a=new Float64Array(r*r);for(let e=0;e<t.length;e+=1){let o=t[e];if(!o||typeof o!=`object`)throw TypeError(`Invalid Pauli term at index ${e}`);let s=o.pauliString??o.pauli_string??o.pauli;if(typeof s!=`string`||s.length!==n)throw TypeError(`Pauli term[${e}] string must have exact length ${n} (got ${String(s)})`);let c=o.coefficient??o.coeff;if(typeof c!=`number`||!Number.isFinite(c))throw RangeError(`Pauli term[${e}] has non-finite coefficient (${c})`);for(let t=0;t<n;t+=1){let n=s[t];if(n!==`I`&&n!==`X`&&n!==`Y`&&n!==`Z`)throw TypeError(`Pauli term[${e}] contains unrecognized Pauli character '${n}' in '${s}'`)}if(c!==0)for(let e=0;e<r;e+=1){let t=e,o=c,l=0;for(let r=0;r<n;r+=1){let i=s[r];if(i===`I`)continue;let a=n-1-r,c=e>>a&1;if(i===`Z`)c&&(o=-o,l=-l);else if(i===`X`)t^=1<<a;else if(i===`Y`){t^=1<<a;let e=c===0?l:-l,n=c===0?-o:o;o=e,l=n}}i[e*r+t]+=o,a[e*r+t]+=l}}let o=0,s=0;for(let e=0;e<r;e+=1){a[e*r+e]=0,s+=i[e*r+e]*i[e*r+e];for(let t=e+1;t<r;t+=1){let n=.5*(i[e*r+t]+i[t*r+e]),c=.5*(a[e*r+t]-a[t*r+e]);i[e*r+t]=n,i[t*r+e]=n,a[e*r+t]=c,a[t*r+e]=-c,Math.abs(c)>o&&(o=Math.abs(c)),s+=2*(n*n+c*c)}}if(o<=1e-13){let{eigenvalues:e,eigenvectors:t}=k(r,i),n=0;for(let a=0;a<r;a+=1){let o=0;for(let e=0;e<r;e+=1)o+=i[a*r+e]*t[e*r+0];let s=o-e[0]*t[a*r+0];n+=s*s}return{electronicHa:e[0],firstExcitedHa:r>1?e[1]:e[0],eigenvaluesHa:Array.from(e),eigResidual:Math.sqrt(n/Math.max(s,1e-30))}}let c=2*r,l=new Float64Array(c*c);for(let e=0;e<r;e+=1)for(let t=0;t<r;t+=1)l[e*c+t]=i[e*r+t],l[e*c+(r+t)]=-a[e*r+t],l[(r+e)*c+t]=a[e*r+t],l[(r+e)*c+(r+t)]=i[e*r+t];let{eigenvalues:u,eigenvectors:d}=k(c,l),f=Array(r),p=1e-6*Math.max(1,Math.abs(u[0]),Math.abs(u[c-1]));for(let e=0;e<r;e+=1){let t=u[2*e],n=u[2*e+1];if(!Number.isFinite(t)||!Number.isFinite(n)||Math.abs(n-t)>p)throw Error(`Hermitian 2N eigenvalue pairing invariant violated at pair ${e}: ${t} vs ${n}`);f[e]=.5*(t+n)}let m=0;for(let e=0;e<r;e+=1){let t=0,n=0;for(let o=0;o<r;o+=1){let s=d[o*c+0],l=d[(r+o)*c+0];t+=i[e*r+o]*s-a[e*r+o]*l,n+=i[e*r+o]*l+a[e*r+o]*s}let o=t-f[0]*d[e*c+0],s=n-f[0]*d[(r+e)*c+0];m+=o*o+s*s}return{electronicHa:f[0],firstExcitedHa:r>1?f[1]:f[0],eigenvaluesHa:f,eigResidual:Math.sqrt(m/Math.max(s,1e-30))}}(s,e);d=n.electronicHa,f=d+u,m=n.firstExcitedHa,p=n.eigResidual,h=n.eigenvaluesHa}else Number.isFinite(f)?Number.isFinite(d)||(d=f-u):f=d+u;let g=Number.isFinite(Number(t.homoEnergyHa))?Number(t.homoEnergyHa):d/Math.max(1,a),_=Number.isFinite(Number(t.lumoEnergyHa))?Number(t.lumoEnergyHa):Number.isFinite(m)?g+Math.max(.02,m-d):g+.35,v=Math.max(.05,(_-g)*C),y=Array.isArray(t.dipoleVecDebye)?Object.freeze(t.dipoleVecDebye.map(Number)):Object.freeze([0,0,0]),ee=Number.isFinite(Number(t.dipoleDebye))?Number(t.dipoleDebye):Math.hypot(y[0]||0,y[1]||0,y[2]||0);return Object.freeze({schema:S,backend:`moonlab-v1.4.0`,basisUsed:String(r||t.basis||`moonlab-${o}`),encoding:o,numQubits:s,basisCount:s>0?Math.max(1,Math.floor(s/2)):i.length,electronCount:a,atoms:Object.freeze(i.map(e=>Object.freeze({Z:e.Z,x:e.x,y:e.y,z:e.z}))),scfIterations:1,electronicEnergyHa:d,totalEnergyHa:f,nuclearRepulsionHa:u,eigResidual:p,homoEnergyHa:g,lumoEnergyHa:_,homoLumoGapEv:v,dipoleDebye:ee,dipoleVecDebye:y,mullikenCharges:Array.isArray(t.mullikenCharges)?[...t.mullikenCharges]:Array(i.length).fill(0),bonds:Object.freeze(Array.isArray(t.bonds)?t.bonds:[]),...h?{eigenvaluesHa:Object.freeze(h)}:{},usesMoonlabHamiltonianOutput:!0,accuracyTier:l.TIER_1_QUANTITATIVE,provenance:Object.freeze({status:`moonlab-v1.4.0-hamiltonian-derived`,usesMoonlabHamiltonianOutput:!0,replacedCpuSto3g:!0,encoding:o,scientificValidation:!1,solver:String(t.solver||`moonlab-v1.4.0-${o}-fci`)})})}var j=`ulg.gpumath.molecular-dynamics-webgpu.v1`,M=Object.freeze({LENNARD_JONES:0,MORSE_EAM:1,STILLINGER_WEBER:2}),N=Object.freeze({EQUILIBRIUM:0,STRAIN:1,ACOUSTIC:2,SHEAR_NEMD:3,THERMAL_NEMD:4,SURFACE_SLAB:5}),P=Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128}),F=10.1805057,te=8617333262e-14,ne=131072,re=`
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
`;function ie(e,{positions:t,velocities:n,boxLengthsA:r,potentialModel:i=M.LENNARD_JONES,epsilonEv:a=.0103,sigmaOrR0A:s=3.405,alphaOrLambda:c=1.5,rcutA:l=8.5,eamAEv:u=0,eamBeta:d=1.2,swGamma:f=1.2,dtFs:p=2,targetTemperatureK:m=0,thermostatCouplingFs:g=0,rNearestNeighborA:_=null,idealCoordination:v=null,meltingPointK:y=null,bulkModulusGPa:ee=null,cohesiveEnergyEv:b=null,crystalStructure:x=null,gravityEnabled:S=!1,gravityAccelInternal:C=null}={}){if(!e||typeof e.createBuffer!=`function`)throw TypeError(`createMolecularDynamicsSessionWebGpu requires a live WebGPU GPUDevice`);let w=t instanceof Float32Array?t:Float32Array.from(t),T=n instanceof Float32Array?n:Float32Array.from(n),E=Math.floor(w.length/4);if(!(E>=2&&T.length===E*4))throw RangeError(`Invalid MD buffers: atomCount=${E}, velFloats=${T.length}`);let D=Number(e.limits?.maxStorageBufferBindingSize)||0x8000000;if(E*32>D)throw RangeError(`MD init_state (${E*32} B) exceeds device maxStorageBufferBindingSize (${D} B)`);let O=Array.isArray(r)?[Number(r[0]),Number(r[1]),Number(r[2])]:[Number(r),Number(r),Number(r)],k=String(x||``).toLowerCase(),A=Number.isFinite(Number(_))&&Number(_)>.8?Number(_):i===M.LENNARD_JONES?Number(s)*2**(1/6):Number(s),ie=Number.isFinite(Number(v))&&Number(v)>=4?Number(v):k===`bcc`||k.startsWith(`cscl`)?14:k===`diamond`||k.startsWith(`zincblende`)||k.startsWith(`cristobalite`)?4:12,I=Number.isFinite(Number(y))&&Number(y)>1?Number(y):Math.max(50,Number(m)||600),L=Number.isFinite(Number(ee))&&Number(ee)>.2?Number(ee):Math.max(2,Math.min(350,Number(a)*160.22/Math.max(4,A**3)*28)),ae=Math.max(1,Number(T[3])||28),oe=Number.isFinite(Number(b))&&Number(b)>.01?Number(b):Math.max(.04,Number(a)*6+Number(u)*1.6),R=E<=2e3?1e4:Math.max(10,Math.floor(2e7/E)),se=E<=2e3?1e4:Math.max(2,Math.floor(2e6/E)),ce=E<=2e3?1e5:Math.max(10,Math.floor(2e7/E)),le=E<=8e3?100:10,ue=E<=4096?1:Math.max(2,Math.floor(E/4096)),de=Math.ceil(E/ue),z=[o(0,`uniform`),o(1,`storage`),o(2,`storage`),o(3,`storage`),o(4,`storage`),o(5,`read-only-storage`),o(6,`storage`),o(7,`storage`)],B=t=>h(e,{cacheKey:`ulg-gpumath-md-${t}.v6`,label:`ulg-gpumath-md-${t}`,code:re,entryPoint:t,bindings:z}),V=B(`reset_telemetry`),et=B(`clear_cell_list`),tt=B(`build_cell_list`),nt=B(`apply_affine_strain`),rt=B(`inject_acoustic_pulse`),it=B(`vv_half_kick_drift`),at=B(`compute_eam_density`),ot=B(`compute_forces`),st=B(`vv_second_kick_reduce`),H=E*16,U=(t,n,r)=>{let i=e.createBuffer({label:t,size:Math.max(16,n?n.byteLength:H),usage:r});return n&&e.queue.writeBuffer(i,0,n),i},ct=e.createBuffer({label:`ulg-md-params`,size:176,usage:P.UNIFORM|P.COPY_DST}),lt=U(`ulg-md-pos`,w,P.STORAGE|P.COPY_DST|P.COPY_SRC),ut=U(`ulg-md-vel`,T,P.STORAGE|P.COPY_DST|P.COPY_SRC),dt=U(`ulg-md-force`,new Float32Array(E*4),P.STORAGE|P.COPY_DST|P.COPY_SRC),W=U(`ulg-md-unwrapped`,w,P.STORAGE|P.COPY_DST|P.COPY_SRC),en=new Float32Array(E*8);en.set(w,0),en.set(T,E*4);let G=U(`ulg-md-init-state`,en,P.STORAGE|P.COPY_DST),K=e.createBuffer({label:`ulg-md-telemetry`,size:512,usage:P.STORAGE|P.COPY_SRC}),q=e.createBuffer({label:`ulg-md-telemetry-read`,size:512,usage:P.MAP_READ|P.COPY_DST}),tn=Math.min(D,(ne+E+64)*4),nn=Math.max(1,Math.min(ne,Math.floor(tn/4)-E-16)),rn=e.createBuffer({label:`ulg-md-linked-cell-grid`,size:Math.max(64,(nn+E+16)*4),usage:P.STORAGE}),an=e.createBindGroup({layout:ot.bindGroupLayout,entries:[ct,lt,ut,dt,W,G,K,rn].map((e,t)=>({binding:t,resource:{buffer:e}}))}),J=Number(p)/F,on=[...O],Y=Math.max(1,Number(m)||300),sn=Y*1.25,cn=Math.max(1,Y*.75),ln=0,un=0,dn=!1,X=N.EQUILIBRIUM,er=0,tr=0,Z=0,Q=0,nr=0,rr=!!S,ir=Number.isFinite(Number(C))&&Number(C)>0?Number(C):null,ar=1,or=0,sr=null,cr=!1,lr=()=>{if(!rr)return 0;if(ir!=null)return ir*ar;let e=2*oe/Math.max(1,ae*Math.max(12,O[1])),t=.14*oe/Math.max(1,ae*Math.max(1.5,A));return Math.max(15e-6,Math.min(t,e))*ar},ur=()=>{let e=Math.max(.5,Number(l)),t=Math.max(1,Math.floor(O[0]/e)),n=Math.max(1,Math.floor(O[1]/e)),r=Math.max(1,Math.floor(O[2]/e));if(t*n*r>nn){let e=Math.cbrt(nn/(t*n*r));for(t=Math.max(1,Math.floor(t*e)),n=Math.max(1,Math.floor(n*e)),r=Math.max(1,Math.floor(r*e));t*n*r>nn;)if(t>=n&&t>=r&&t>1)--t;else if(n>=r&&n>1)--n;else if(r>1)--r;else break}let i=t*n*r,a=+(E>=128&&i>=8);return{nx:t,ny:n,nz:r,totalCells:i,useCellList:a,nextBase:a?i:0}},dr=({collectTelemetry:t=!1,scaleVel:n=1,useThermostat:r=!1,hotScale:o=1,coldScale:h=1,strainSx:_=1,strainSy:v=1,strainSz:y=1,shearXY:ee=0,pulseAmp:b=0,pulsePol:x=0,dtScale:S=1}={})=>{let C=Math.max(.05,Math.min(1,Number(S)||1)),w=Number(p)*C,T=J*C,D=ur(),k=r?Math.max(.45,.28*A/Math.max(.02,T)):0,j=lr(),M=rr&&j>0,N=Math.min(.85*A,.14*O[1]),P=M?.025*ae/Math.max(4e-4,T*T):0,F=new ArrayBuffer(176),te=!!r|(M?2:0)|(X&15)<<8;return new Uint32Array(F,0,4).set([E,i,ue,te]),new Float32Array(F,16,4).set([O[0],O[1],O[2],T]),new Float32Array(F,32,4).set([a,s,c,l]),new Float32Array(F,48,4).set([u,d,f,m]),new Float32Array(F,64,4).set([g>0?w/g:0,n,+!!t,er]),new Float32Array(F,80,4).set([o,h,_,v]),new Float32Array(F,96,4).set([y,ee,b,x]),new Uint32Array(F,112,4).set([D.nx,D.ny,D.nz,D.nextBase]),new Float32Array(F,128,4).set([A,ie,I,k]),new Float32Array(F,144,4).set([R,se,ce,le]),new Float32Array(F,160,4).set([j,M?or:0,N,P]),e.queue.writeBuffer(ct,0,F),D},$=Math.ceil(E/64);function ei(e,t){t.nextBase>0&&(e.setPipeline(et.pipeline),e.dispatchWorkgroups(Math.max(1,Math.ceil(t.totalCells/64))),e.setPipeline(tt.pipeline),e.dispatchWorkgroups($)),i===M.MORSE_EAM&&(e.setPipeline(at.pipeline),e.dispatchWorkgroups($)),e.setPipeline(ot.pipeline),e.dispatchWorkgroups($)}function ti(){let e=lr(),t=e*(1e6/(F*F));return{enabled:rr,strength:ar,accelInternal:e,accelAPerPs2:t}}function ni({strainX:t=0,strainY:n=0,strainZ:r=0,shearXY:i=0}={}){if(cr)return;let a=Math.max(.82,Math.min(1.22,1+Number(t||0))),o=Math.max(.82,Math.min(1.22,1+Number(n||0))),s=Math.max(.82,Math.min(1.22,1+Number(r||0))),c=Math.max(-.22,Math.min(.22,Number(i||0))),l=Math.max(on[0]*.78,Math.min(on[0]*2.35,O[0]*a)),u=Math.max(on[1]*.78,Math.min(on[1]*2.35,O[1]*o)),d=Math.max(on[2]*.78,Math.min(on[2]*2.35,O[2]*s)),f=l/Math.max(1e-6,O[0]),p=u/Math.max(1e-6,O[1]),m=d/Math.max(1e-6,O[2]);O[0]=l,O[1]=u,O[2]=d,Z=(O[0]-on[0])/Math.max(1e-6,on[0]),Q=(O[1]-on[1])/Math.max(1e-6,on[1]),nr+=c,dr({strainSx:f,strainSy:p,strainSz:m,shearXY:c});let h=e.createCommandEncoder({label:`ulg-md-apply-strain`}),g=h.beginComputePass();g.setBindGroup(0,an),g.setPipeline(nt.pipeline),g.dispatchWorkgroups($),g.end(),e.queue.submit([h.finish()]),dn=!1}return Object.freeze({schema:j,atomCount:E,rNearestNeighborA:A,idealCoordination:ie,get boxLengthsA(){return[...O]},get initBoxLengthsA(){return[...on]},positionsBuffer:lt,velocitiesBuffer:ut,forcesBuffer:dt,setExperimentMode:function(e,{shearWallVel:t=0,thermalDeltaT:n=0}={}){X=Math.max(0,Math.min(5,Math.trunc(Number(e)||0))),er=Number(t)||0,tr=Number(n)||0},setGravity:function(e,{accelInternal:t=null,strength:n=null}={}){let r=!!e;return t!==void 0&&(ir=t!=null&&Number.isFinite(Number(t))&&Number(t)>0?Number(t):null),n!=null&&Number.isFinite(Number(n))&&Number(n)>0&&(ar=Math.max(.1,Math.min(5,Number(n)))),r!==rr&&(rr=r,or=0,dn=!1),ti()},getGravity:ti,applyStrain:ni,injectAcousticPulse:function({polarization:t=`longitudinal`,amplitude:n=.36}={}){if(cr)return;let r=+(t===`transverse`);dr({pulseAmp:Number(n)||.36,pulsePol:r});let i=e.createCommandEncoder({label:`ulg-md-inject-acoustic`}),a=i.beginComputePass();a.setBindGroup(0,an),a.setPipeline(rt.pipeline),a.dispatchWorkgroups($),a.end(),e.queue.submit([i.finish()])},resetVacfOrigin:function(){if(cr)return;let t=e.createCommandEncoder({label:`ulg-md-reset-vacf`});t.copyBufferToBuffer(ut,0,G,H,H),e.queue.submit([t.finish()])},resetMsdOrigin:function(){if(cr)return;let t=e.createCommandEncoder({label:`ulg-md-reset-msd`});t.copyBufferToBuffer(W,0,G,0,H),t.copyBufferToBuffer(ut,0,G,H,H),e.queue.submit([t.finish()])},stepBatch:async function(t=10,{readTelemetry:n=!0,temperatureK:r=m,nptBarostatGPa:i=null,nonBlocking:a=!1,dtScale:o=1}={}){if(cr)return null;if(n&&sr){if(a)return null;try{await sr}catch{}if(cr)return null}let s=Math.max(1,Math.trunc(Number(t))),c=Math.max(.05,Math.min(1,Number(o)||1)),u=Number(p)*c,d=Number(r)>0&&Number(g)>0,f=1;if(d&&Y>0){let e=Math.max(1,Number(r)),t=Math.max(u,Number(g)),n=Math.exp(-(s*u)/t),i=e+(Y-e)*n;f=Math.max(.15,Math.min(6,i/Math.max(.5,Y)))**(.5/s)}let h=Math.max(5,Number(r)||300),_=Math.max(10,Math.min(h*.65,tr||h*.35)),v=h+_,y=Math.max(5,h-_),ee=Math.max(1,Math.min(s,14)),b=Math.max(.5,Math.min(2.8,v/Math.max(10,sn))),x=Math.max(.3,Math.min(1.6,y/Math.max(10,cn))),S=Math.max(.96,Math.min(1.018,b**(.5/ee))),C=Math.max(.955,Math.min(1.015,x**(.5/ee)));if(!dn||s>1){let t=e.createCommandEncoder({label:`ulg-md-batch-${s}`});if(!dn){let e=dr({collectTelemetry:!1,scaleVel:1,useThermostat:!1,hotScale:1,coldScale:1,dtScale:c}),n=t.beginComputePass({label:`ulg-md-init-forces`});n.setBindGroup(0,an),ei(n,e),n.end(),dn=!0}if(s>1){let e=dr({collectTelemetry:!1,scaleVel:f,useThermostat:d,hotScale:S,coldScale:C,dtScale:c}),n=t.beginComputePass({label:`ulg-md-steps-loop`});n.setBindGroup(0,an);for(let t=0;t<s-1;t+=1)n.setPipeline(it.pipeline),n.dispatchWorkgroups($),ei(n,e),n.setPipeline(st.pipeline),n.dispatchWorkgroups($);n.end()}e.queue.submit([t.finish()])}let w=e.createCommandEncoder({label:`ulg-md-final-step`}),T=dr({collectTelemetry:n,scaleVel:f,useThermostat:d,hotScale:S,coldScale:C,dtScale:c}),D=w.beginComputePass({label:`ulg-md-final-pass`});if(D.setBindGroup(0,an),n&&(D.setPipeline(V.pipeline),D.dispatchWorkgroups(2)),D.setPipeline(it.pipeline),D.dispatchWorkgroups($),ei(D,T),D.setPipeline(st.pipeline),D.dispatchWorkgroups($),D.end(),n&&w.copyBufferToBuffer(K,0,q,0,512),e.queue.submit([w.finish()]),ln+=s,un+=s*u,!n)return null;let k=(async()=>{if(await q.mapAsync(P.MAP_READ),cr){try{q.unmap()}catch{}return null}let e=new Int32Array(q.getMappedRange().slice(0,512));q.unmap();let t=e[0]/R,n=e[1]/R,r=t+n,a=e[2]/R,o=e[3]/(se*E),s=[e[4]/R,e[5]/R,e[6]/R],c=O[0]*O[1]*O[2],d=Math.max(1,3*E-3),f=E*ae,p=s[1]/Math.max(1e-6,f),m=rr?.5*(s[0]*s[0]+s[1]*s[1]+s[2]*s[2])/Math.max(1e-6,f):0,h=2*Math.max(1e-9,t-m)/(d*te);Y=Number.isFinite(h)&&h>0?h:Y,or=rr&&Number.isFinite(p)?p:0;let g=160.2176634,_=(2*t+a)/(3*c)*g,v=[e[7]/R/c*g,e[8]/R/c*g,e[9]/R/c*g],y=[(e[13]/R+e[10]/R)/c*g,(e[14]/R+e[11]/R)/c*g,(e[15]/R+e[12]/R)/c*g],ee=Math.max(0,.5*O[2]*(.5*(y[0]+y[1])-y[2])*.1),b=e[81]/ce,x=b>1e-6?Math.max(-1.2,Math.min(1.2,e[80]/ce/b)):0,S=e[82]/ce,C=e[83]/ce,w=e[116]/(le*E),D=Math.max(0,e[117]),k=Math.max(0,e[118]),M=Math.max(0,e[119]),F=e[120]/(le*E),ne=ti(),re=D/E,I=k/E,oe=M/E,ue=Math.sqrt(Math.max(0,o))/Math.max(1.2,A),z=`solid`;oe>=.45?z=`vapor`:oe>=.18&&I+re>=.25?z=`boiling`:(I>=re||ue>=.28)&&(z=`liquid`);let B=new Float32Array(8),V=new Float32Array(8),et=new Float32Array(8),tt=new Float32Array(8);for(let t=0;t<8;t+=1){let n=84+t*4,r=Math.max(0,e[n]);if(B[t]=r,r>0){let i=e[n+1]/R;V[t]=2*i/(3*r*te),et[t]=e[n+2]/R/r,tt[t]=e[n+3]/R/r}}if(X===N.THERMAL_NEMD){let e=(V[0]+V[1])*.5,t=(V[4]+V[5])*.5;e>1&&(sn=e),t>1&&(cn=t)}let nt=null;if(X===N.SHEAR_NEMD&&er>1e-4){let e=Math.max(10,Math.abs(et[6]-et[1])*9822.7||2*er*9822.7)/Math.max(1e-10,O[1]*.65*1e-10),t=Math.abs(v[0])*1e9;e>1&&t>0&&(nt=t/e)}let rt=null;if(X===N.THERMAL_NEMD){let e=Math.max(1,Math.abs(V[0]-V[4])),t=Math.max(1e-10,.5*O[0]*1e-10),n=Math.max(1e-20,O[1]*O[2]*1e-20),r=.5*(Math.abs(S)+Math.abs(C))*1602176634e-28/(2*n*Math.max(1e-16,u*1e-15));r>0&&(rt=r/(e/t))}if(i!=null&&Number.isFinite(Number(i))){let e=Number(i),t=Math.max(5e-4,Math.min(.012,.065/Math.max(2,L)));if(X===N.STRAIN){let n=Math.max(.99,Math.min(1.01,1+t*(y[1]-e))),r=Math.max(.99,Math.min(1.01,1+t*(y[2]-e)));(Math.abs(n-1)>1e-5||Math.abs(r-1)>1e-5)&&ni({strainY:n-1,strainZ:r-1})}else{let n=Math.max(.985,Math.min(1.018,1+t*(_-e)));Math.abs(n-1)>1e-5&&ni({strainX:n-1,strainY:n-1,strainZ:n-1})}}let it=new Float32Array(64),at=l/64,ot=E/c;for(let t=0;t<64;t+=1){let n=(t+.5)*at,r=4*Math.PI*n*n*at,i=Math.max(1e-9,de*ot*r);it[t]=e[16+t]/i}let st=c/Math.max(1e-6,on[0]*on[1]*on[2]),H=Math.abs(Z)>.005?Math.max(-.2,Math.min(.49,-Q/Z)):null;return Object.freeze({schema:j,backend:`webgpu`,usedCellList:T.nextBase>0,cellDims:Object.freeze([T.nx,T.ny,T.nz]),experimentMode:X,totalSteps:ln,timeFs:un,atomCount:E,boxLengthsA:Object.freeze([...O]),initBoxLengthsA:Object.freeze([...on]),volumeRatio:st,strainX:Z,strainY:Q,shearXY:nr,poissonMeasured:H,kineticEnergyEv:t,potentialEnergyEv:n,totalEnergyEv:r,temperatureK:h,pressureGPa:_,diagPressureGPa:Object.freeze(y),msdA2:o,lindemannRatio:ue,meanCoordination:w,idealCoordination:ie,solidFraction:re,liquidFraction:I,vaporFraction:oe,emergentPhase:z,gravityEnabled:ne.enabled,gravityAccelInternal:ne.accelInternal,gravityAccelAPerPs2:ne.accelAPerPs2,meanYFrac:F,vacf:x,momentum:s,stressOffDiagGPa:v,surfaceTensionNPerM:ee,nemdViscosityPaS:nt,nemdThermalCondWPerMK:rt,slabTempK:V,slabVx:et,slabVy:tt,rdf:it})})();sr=k;try{return await k}finally{sr===k&&(sr=null)}},readPositionsAndVelocities:async function(){let t=e.createBuffer({size:H,usage:P.MAP_READ|P.COPY_DST}),n=e.createBuffer({size:H,usage:P.MAP_READ|P.COPY_DST}),r=e.createCommandEncoder({label:`ulg-md-read-pos-vel`});r.copyBufferToBuffer(lt,0,t,0,H),r.copyBufferToBuffer(ut,0,n,0,H),e.queue.submit([r.finish()]);try{await Promise.all([t.mapAsync(P.MAP_READ),n.mapAsync(P.MAP_READ)]);let e=new Float32Array(t.getMappedRange().slice(0,H)),r=new Float32Array(n.getMappedRange().slice(0,H));return t.unmap(),n.unmap(),{positions:e,velocities:r}}finally{t.destroy(),n.destroy()}},destroy(){cr=!0;for(let e of[ct,lt,ut,dt,W,G,K,q,rn])try{e.destroy()}catch{}}})}function I(e){let t=Math.max(1e-9,e[0]*e[1]*e[2]),n=1/Math.cbrt(t);return[e[0]*n,e[1]*n,e[2]*n]}function L(e,t){let n=1/0,r=t[0],i=t[1],a=t[2];for(let t=0;t<e.length;t+=1){let o=e[t];for(let s=t;s<e.length;s+=1){let c=e[s];for(let e=-1;e<=1;e+=1)for(let l=-1;l<=1;l+=1)for(let u=-1;u<=1;u+=1){if(t===s&&e===0&&l===0&&u===0)continue;let d=(c[0]+e-o[0])*r,f=(c[1]+l-o[1])*i,p=(c[2]+u-o[2])*a,m=Math.hypot(d,f,p);m>1e-6&&m<n&&(n=m)}}}return Number.isFinite(n)?n:1/Math.SQRT2}function ae(e=`fcc`){let t=String(e||`fcc`).trim(),n=t.toLowerCase(),r=d()?.getStructure?.(t)||null;if(r&&Array.isArray(r.basisFractional)&&r.basisFractional.length>0&&n!==`fcc`&&n!==`bcc`&&n!==`hcp`&&n!==`diamond`&&n!==`fcc-a1`&&n!==`bcc-a2`&&n!==`hcp-a3`&&n!==`diamond-a4`){let e=Math.max(.45,Math.min(3.5,Number(r.cOverA)||1)),t=r.crystalSystem===`hexagonal`||r.crystalSystem===`trigonal`,n=[],i=e=>(e%1+1)%1;if(t){let t=new Set,a=(e,r,a)=>{let o=i(e),s=i(r),c=i(a),l=`${Math.round(o*1e3)}:${Math.round(s*1e3)}:${Math.round(c*1e3)}`;t.has(l)||(t.add(l),n.push([o,s,c]))};for(let e of r.basisFractional){let t=Number(e[0])||0,n=Number(e[1])||0,r=Number(e[2])||0;a(t-.5*n,.5*n,r),a(t-.5*n+.5,.5*n+.5,r)}let o=I([1,Math.SQRT3||Math.sqrt(3),e]),s=L(n,o);if(n.length>0&&Number.isFinite(s)&&s>.08)return{basis:n,basisCount:n.length,cellScale:o,rNnPerA:s,idealCoordination:Math.max(2,Math.trunc(Number(r.coordinationNumber)||6)+Math.max(0,Math.trunc(Number(r.secondShellCoord)||0))),ice9StructureId:r.id}}else{for(let e of r.basisFractional)n.push([i(Number(e[0])||0),i(Number(e[1])||0),i(Number(e[2])||0)]);let t=I([1,1,e]),a=L(n,t);if(n.length>0&&Number.isFinite(a)&&a>.08)return{basis:n,basisCount:n.length,cellScale:t,rNnPerA:a,idealCoordination:Math.max(2,Math.trunc(Number(r.coordinationNumber)||6)+Math.max(0,Math.trunc(Number(r.secondShellCoord)||0))),ice9StructureId:r.id}}}if(n===`bcc`||n===`bcc-a2`||n.startsWith(`cscl`)||n===`ice-vii`)return{basis:[[0,0,0],[.5,.5,.5]],basisCount:2,cellScale:[1,1,1],rNnPerA:Math.sqrt(3)/2,idealCoordination:14};if(n===`diamond`||n===`diamond-a4`||n===`lonsdaleite-2h`||n.startsWith(`zincblende`)||n.startsWith(`cristobalite`)||n===`ice-ih`||n===`ice-ic`||n===`ice-ix`||n===`alpha-quartz`)return{basis:[[0,0,0],[.5,.5,0],[.5,0,.5],[0,.5,.5],[.25,.25,.25],[.75,.75,.25],[.75,.25,.75],[.25,.75,.75]],basisCount:8,cellScale:[1,1,1],rNnPerA:Math.sqrt(3)/4,idealCoordination:4};if(n===`graphite-a9`||n===`hexagonal-bk`){let e=[[0,0,0],[.5,.1667,0],[.5,.5,0],[0,.6667,0],[0,.1667,.5],[.5,.3333,.5],[.5,.6667,.5],[0,.8333,.5]],t=I([.78,1.35,1.48]);return{basis:e,basisCount:8,cellScale:t,rNnPerA:L(e,t),idealCoordination:3}}if(n===`amorphous-coal`||n===`fused-silica`){let e=[[.06,.11,.08],[.54,.42,.12],[.46,.09,.57],[.09,.58,.49],[.28,.29,.31],[.79,.71,.27],[.73,.24,.78],[.22,.78,.74]],t=[1,1,1];return{basis:e,basisCount:8,cellScale:t,rNnPerA:L(e,t),idealCoordination:3}}if(n===`rhombohedral-a7-hopper`){let e=[[0,0,0],[.5,.5,.06],[.5,0,.47],[0,.5,.53]],t=I([1,1,1.18]);return{basis:e,basisCount:4,cellScale:t,rNnPerA:L(e,t),idealCoordination:6}}if(n===`bct-a5`){let e=[[0,0,0],[.5,.5,.5],[0,.5,.25],[.5,0,.75]],t=I([1,1,.546]);return{basis:e,basisCount:4,cellScale:t,rNnPerA:L(e,t),idealCoordination:6}}return n===`hcp`||n===`hcp-a3`?{basis:[[0,0,0],[.5,.5,0],[0,1/3,.5],[.5,5/6,.5]],basisCount:4,cellScale:[1/Math.SQRT2,Math.sqrt(3)/Math.SQRT2,Math.sqrt(8/3)/Math.SQRT2],rNnPerA:1/Math.SQRT2,idealCoordination:12}:{basis:[[0,0,0],[.5,.5,0],[.5,0,.5],[0,.5,.5]],basisCount:4,cellScale:[1,1,1],rNnPerA:1/Math.SQRT2,idealCoordination:12}}function oe(e=`fcc`,t=2,n=1.25){let r=ae(e),i=Math.max(2,Math.trunc(Number(t)||2)),a=Math.max(1.15,Number(n)||1.25)/.48;return r.cellScale.map(e=>Math.max(i,Math.ceil(a*r.rNnPerA/Math.max(.25,e))))}function R({crystalStructure:e=`fcc`,latticeConstantA:t=4.05,targetVolumePerSiteA3:n=null}={}){let r=ae(e),i=Number(n),a=Number.isFinite(i)&&i>0?Math.max(2,Math.cbrt(r.basisCount*i)):Math.max(2,Number(t)||4.05);return{basisCount:r.basisCount,cellScale:r.cellScale,latticeConstantA:a,rNearestNeighborA:a*r.rNnPerA,idealCoordination:r.idealCoordination}}function se({crystalStructure:e=`fcc`,cellsPerSide:t=3,cellsVec:n=null,vacuumZFactor:r=1,chamberScale:i=1,vacancyFraction:a=0,latticeConstantA:o=4.05,targetVolumePerSiteA3:s=null,massU:c=26.982,temperatureK:l=300,seed:u=1337}={}){let d=Math.max(2,Math.trunc(t)),f=Array.isArray(n)?Math.max(2,Math.trunc(n[0])):d,p=Array.isArray(n)?Math.max(2,Math.trunc(n[1])):d,m=Array.isArray(n)?Math.max(2,Math.trunc(n[2])):d,h=Math.max(1,Number(r)||1),g=Math.max(1,Math.min(3,Number(i)||1)),_=Math.max(0,Math.min(.08,Number(a)||0)),v=String(e||`fcc`).toLowerCase(),y=ae(v),ee=Number(s),b=Number.isFinite(ee)&&ee>0?Math.max(2,Math.cbrt(y.basisCount*ee)):Number(o),x=y.basis,S=y.cellScale,C=b*y.rNnPerA,w=y.idealCoordination,T=u>>>0,E=()=>((T=Math.imul(1664525,T)+0x3c6ef35f>>>0)+.5)/4294967296,D=()=>Math.sqrt(-2*Math.log(E()))*Math.cos(2*Math.PI*E()),O=x.length,k=O*f*p*m,A=null,j=0;if(_>0&&k>=64){j=Math.max(1,Math.min(Math.floor(k*.05),Math.round(k*_)));let e=Math.max(3,Math.floor(k/(j+1)));A=new Set;for(let t=1;t<=j;t+=1)A.add((t*e+Math.floor(e*.5))%k);j=A.size}let M=k-j,N=new Float32Array(M*4),P=new Float32Array(M*4),F=b*S[0],ne=b*S[1],re=b*S[2],ie=f*F,I=p*ne,L=m*re,oe=ie*g,R=I*g,se=L*h*g,ce=g>1.01?.5*(oe-ie):0,le=g>1.01?.5*(R-I):0,ue=h>1.01||g>1.01?.5*(se-L):0,de=Math.sqrt(Math.max(1e-9,te*l/Math.max(c,1e-6))),z=0,B=0,V=0,et=0,tt=0;for(let e=0;e<f;e+=1)for(let t=0;t<p;t+=1)for(let n=0;n<m;n+=1)for(let r=0;r<O;r+=1){let i=A!==null&&A.has(z);if(z+=1,i)continue;let a=x[r],o=B*4;N[o+0]=(e+a[0])*F+ce,N[o+1]=(t+a[1])*ne+le,N[o+2]=(n+a[2])*re+ue,N[o+3]=1;let s=D()*de,l=D()*de,u=D()*de;P[o+0]=s,P[o+1]=l,P[o+2]=u,P[o+3]=c,V+=s,et+=l,tt+=u,B+=1}V/=M,et/=M,tt/=M;let nt=0;for(let e=0;e<M;e+=1){let t=e*4,n=P[t+0]-V,r=P[t+1]-et,i=P[t+2]-tt;P[t+0]=n,P[t+1]=r,P[t+2]=i,nt+=.5*c*(n*n+r*r+i*i)}let rt=.5*(3*M-3)*te*l,it=nt>0?Math.sqrt(rt/nt):0;for(let e=0;e<M;e+=1){let t=e*4;P[t+0]*=it,P[t+1]*=it,P[t+2]*=it}return{crystalStructure:v,atomCount:M,rNearestNeighborA:C,idealCoordination:w,positions:N,velocities:P,boxLengthsA:[oe,R,se]}}var t=e({deriveCompoundBundleWebGpu:()=>ot}),le=`ulg.compound.recursive-pipeline-webgpu.v1`,ue=`ulg-recursive-compound-feedback-webgpu.v1`,de=602214076e15,z=8.314462618,B=1602176634e-28,V=1602176634e-28,et=88541878128e-22,tt=529177210903e-22;function nt(e){let t=p(e),n=t.reduce((e,t)=>Math.max(e,t.n),0);if(n===1)return!0;let r=t.find(e=>e.n===n&&e.l===1)?.occupancy??0;return r>0&&(r>=n||n===2&&r>=1||n===3&&r>=2||n>=6&&r>=5)}var rt=Object.freeze([{id:`rocksalt-B1`,spaceGroup:`Fm-3m (225)`,madelung:1.74756,coord:6,packing:.68,stoich:`AB`},{id:`cscl-B2`,spaceGroup:`Pm-3m (221)`,madelung:1.76267,coord:8,packing:.72,stoich:`AB`},{id:`zincblende-B3`,spaceGroup:`F-43m (216)`,madelung:1.63806,coord:4,packing:.56,stoich:`AB`},{id:`fluorite-C1`,spaceGroup:`Fm-3m (225)`,madelung:2.51939,coord:8,packing:.66,stoich:`AB2`},{id:`rutile-C4`,spaceGroup:`P4_2/mnm (136)`,madelung:2.408,coord:6,packing:.62,stoich:`AB2`},{id:`corundum-D51`,spaceGroup:`R-3c (167)`,madelung:4.1719,coord:6,packing:.65,stoich:`A2B3`},{id:`cristobalite-C9`,spaceGroup:`Fd-3m (227)`,madelung:2.201,coord:4,packing:.43,stoich:`AX2-covalent`}]);function it(e){let t=a(e).elements.map(e=>({sym:e.symbol,Z:e.Z,count:e.count}));if(t.length===0)throw RangeError(`Cannot parse formula: ${e}`);let n=[];for(let e of t)for(let t=0;t<e.count&&n.length<12;t+=1)n.push({sym:e.sym,Z:e.Z,r:m(e.Z)});if(n.length===1)return[{Z:n[0].Z,x:0,y:0,z:0}];if(n.length===2){let e=Math.max(1.4,(n[0].r+n[1].r)*.88);return[{Z:n[0].Z,x:-.5*e,y:0,z:0},{Z:n[1].Z,x:.5*e,y:0,z:0}]}let r=new Map;for(let e of n)r.set(e.Z,(r.get(e.Z)||0)+1);n.sort((e,t)=>{let n=+(e.Z===1),i=+(t.Z===1);if(n!==i)return n-i;let a=r.get(e.Z)||99,o=r.get(t.Z)||99;if(a!==o)return a-o;let s=_(e.Z),c=_(t.Z);return Math.abs(s-c)>.05?s-c:t.Z-e.Z});let i=n[0],o=n.slice(1),s=[[.8165,.5774,0],[-.8165,.5774,0],[0,-.5774,.8165],[0,-.5774,-.8165],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[.577,.577,.577]],c=g(i.Z),l=o.length===2&&(c===4||c===2),u=[{Z:i.Z,x:0,y:0,z:0}];for(let e=0;e<o.length;e+=1){let t=o[e],n=Math.max(1.75,(i.r+t.r)*1.15),r=s[e%s.length];l&&(r=e===0?[1,0,0]:[-1,0,0]),u.push({Z:t.Z,x:r[0]*n,y:r[1]*n,z:r[2]*n})}return u}function at(e,{crystalStructure:t=null,latticeConstantA:n=5.2,cellsPerSide:r=2,paulingIonicity:i=.65}={}){let o=c(e),s=t||o.impliedStructureId||`rocksalt-B1`,l=d().getStructure(s),u=String(s||``).toLowerCase();if(l&&!u.includes(`molecular`)&&!u.includes(`alloy`))return y(o.expandedFormula,l,{latticeConstantA:n,cellsPerSide:r,paulingIonicity:i});let f=a(o.expandedFormula),p=f.elements.map(e=>({sym:e.symbol,Z:e.Z,count:e.count,en:_(e.Z),rA:Math.max(.45,Math.min(2.3,m(e.Z)*.529177))}));if(p.length===0)throw RangeError(`Cannot build crystal for formula: ${e}`);let h=[...p].sort((e,t)=>e.en-t.en||t.Z-e.Z),g=h[0],v=h[h.length-1],ee=h.length,b=h.map((e,t)=>ee===1?0:t===0?Number((i*(h.length===2?Math.max(1,v.count/g.count):1)).toFixed(2)):t===ee-1?Number((-i*Math.max(1,g.count/v.count)).toFixed(2)):0),x,S=`Fm-3m (225)`,C=1,w=String(s||`rocksalt-B1`).toLowerCase();if(w.includes(`rocksalt`)||w.includes(`b1`))S=`Fm-3m (225)`,x=[[0,0,0,0],[.5,.5,0,0],[.5,0,.5,0],[0,.5,.5,0],[.5,0,0,1],[0,.5,0,1],[0,0,.5,1],[.5,.5,.5,1]];else if(w.includes(`cscl`)||w.includes(`b2`))S=`Pm-3m (221)`,x=[[0,0,0,0],[.5,.5,.5,1]];else if(w.includes(`zincblende`)||w.includes(`b3`))S=`F-43m (216)`,x=[[0,0,0,0],[.5,.5,0,0],[.5,0,.5,0],[0,.5,.5,0],[.25,.25,.25,1],[.75,.75,.25,1],[.75,.25,.75,1],[.25,.75,.75,1]];else if(w.includes(`fluorite`)||w.includes(`c1`))S=`Fm-3m (225)`,x=[[0,0,0,0],[.5,.5,0,0],[.5,0,.5,0],[0,.5,.5,0],[.25,.25,.25,1],[.75,.25,.25,1],[.25,.75,.25,1],[.25,.25,.75,1],[.75,.75,.25,1],[.75,.25,.75,1],[.25,.75,.75,1],[.75,.75,.75,1]];else if(w.includes(`rutile`)||w.includes(`c4`))S=`P4_2/mnm (136)`,C=.65,x=[[0,0,0,0],[.5,.5,.5,0],[.305,.305,0,1],[.695,.695,0,1],[.805,.195,.5,1],[.195,.805,.5,1]];else if(w.includes(`corundum`)||w.includes(`d51`))S=`R-3c (167)`,C=1.35,x=[[.16,.16,.15,0],[.66,.66,.35,0],[.16,.66,.65,0],[.66,.16,.85,0],[0,.42,.25,1],[.42,0,.25,1],[.5,.5,.08,1],[0,.92,.75,1],[.92,0,.75,1],[.5,.5,.58,1]];else if(w.includes(`cristobalite`)||w.includes(`c9`))S=`Fd-3m (227)`,x=[[0,0,0,0],[.5,.5,0,0],[.5,0,.5,0],[0,.5,.5,0],[.25,.25,.25,0],[.75,.75,.25,0],[.75,.25,.75,0],[.25,.75,.75,0],[.125,.125,.125,1],[.875,.875,.125,1],[.875,.125,.875,1],[.125,.875,.875,1],[.625,.625,.125,1],[.375,.375,.125,1],[.375,.625,.875,1],[.625,.375,.875,1],[.625,.125,.625,1],[.375,.875,.625,1],[.375,.125,.375,1],[.625,.875,.375,1],[.125,.625,.625,1],[.875,.375,.625,1],[.875,.625,.375,1],[.125,.375,.375,1]];else{S=w.includes(`alloy`)?`Fm-3m (225)`:`P1 (molecular crystal)`;let e=it(o.expandedFormula),t=[[.25,.25,.25],[.75,.75,.25],[.75,.25,.75],[.25,.75,.75]],r=.529177/Math.max(2.5,n);x=[];for(let n of t)if(w.includes(`alloy`)){let e=x.length%h.length;x.push([n[0],n[1],n[2],e])}else for(let t of e){let e=Math.max(0,h.findIndex(e=>e.Z===t.Z));x.push([n[0]+t.x*r*.72,n[1]+t.y*r*.72,n[2]+t.z*r*.72,e])}}let T=Math.max(2.6,Number(n)||5.2),E=T*C,D=Math.max(1,Math.min(3,Math.trunc(r))),O=D*T,k=D*T,A=D*E,j=[];for(let e=0;e<D;e+=1)for(let t=0;t<D;t+=1)for(let n=0;n<D;n+=1)for(let[r,i,a,o]of x){let s=o===1?h.length-1:Math.min(h.length-1,o),c=h[s],l=(e+r+10)%D*T,u=(t+i+10)%D*T,d=(n+a+10)%D*E;j.push({x:l,y:u,z:d,Z:c.Z,charge:b[s]??0,rA:c.rA,spIdx:s})}let M=j.length,N=new Float32Array(M*4),P=new Float32Array(M*4);for(let e=0;e<M;e+=1){let t=j[e];N[e*4+0]=t.x,N[e*4+1]=t.y,N[e*4+2]=t.z,N[e*4+3]=t.rA,P[e*4+0]=t.Z,P[e*4+1]=t.charge,P[e*4+2]=t.rA,P[e*4+3]=t.spIdx}let F=[],te=T*(w.includes(`cristobalite`)||w.includes(`c9`)?.28:w.includes(`cscl`)||w.includes(`b2`)?.94:w.includes(`rocksalt`)||w.includes(`b1`)?.58:w.includes(`zincblende`)||w.includes(`b3`)||w.includes(`fluorite`)||w.includes(`c1`)?.52:.78);for(let e=0;e<M;e+=1)for(let t=e+1;t<M;t+=1){if(h.length>=2&&!w.includes(`alloy`)&&j[e].spIdx===j[t].spIdx)continue;let n=Math.hypot(j[e].x-j[t].x,j[e].y-j[t].y,j[e].z-j[t].z);n>.55&&n<=te&&F.push(e,t)}let ne=h.map((e,t)=>Object.freeze({Z:e.Z,symbol:e.sym,formalCharge:b[t]??0,radiusA:e.rA,count:j.filter(e=>e.spIdx===t).length}));return Object.freeze({formula:f.canonicalFormula,prototype:t,spaceGroup:S,latticeConstantA:T,boxLengthsA:Object.freeze([O,k,A]),atomCount:M,positions:N,speciesMeta:P,bonds:new Uint32Array(F),bondCount:F.length/2,speciesLegend:Object.freeze(ne)})}async function ot(e,t,{temperatureK:o=300,runLiveMd:u=!0,mdSteps:f=12,mdCellsPerSide:m=3,reactionContext:h=null,crystalStructureId:y=null,ice9Structure:ee=null,oxideFilmThicknessNm:S=null,closureRegistry:C=null}={}){let w=String(t||``).trim(),T=c(w),E=T.expandedFormula||T.asciiInput,D=d(),k=ee||(y?D.getStructure(y):null),A=T.isExpandedAlias;if(!k&&T.impliedStructureId)k=D.getStructure(T.impliedStructureId);else if(!k&&A){let e=D.listPolymorphsForMaterial(T.materialKey);e?.defaultStructureId&&(k=D.getStructure(e.defaultStructureId))}let j=a(E),N=j.elements.map(e=>({sym:e.symbol,Z:e.Z,count:e.count})),P=j.sites,F=Object.fromEntries(N.map(e=>[e.sym,e.count]));if(N.length===0)throw RangeError(`Invalid compound formula: ${t}`);let te=0,ne=0,re=0,I=0,L=0,ae=0,ot=!0,st=1/0,H=-1/0,U=0;for(let e of P){let t=s(e.Z,e.A);te+=e.Z*e.count,ne+=t.A*e.count,re+=t.bindingEnergyMeV*e.count,I+=e.atomicMassU*e.count,L+=(ce[e.Z-1]||t.atomicMassU)*e.count,ae=Math.max(ae,t.chargeRadiusFm),U+=e.count,nt(e.Z)||(ot=!1);let n=_(e.Z);n<st&&(st=n),n>H&&(H=n)}let ct=I/Math.max(1e-6,L),lt=0,ut=0;for(let e of P)e.Z===1&&(lt+=e.atomicMassU*e.count,ut+=e.count);let dt=ut>0?lt/ut:ce[0],W=Math.max(0,H-st),en=1-Math.exp(-.25*W*W),G=function(e){if(!Array.isArray(e)||e.length!==2)return null;let t=[...e].sort((e,t)=>e.count-t.count);if(t[0].count!==1||t[1].count!==2)return null;let n=t[0],r=t[1],i=p(n.Z),a=i.reduce((e,t)=>Math.max(e,t.n),0),o=i.find(e=>e.n===a&&e.l===1)?.occupancy??0,s=i.find(e=>e.n===a&&e.l===0)?.occupancy??0,c=p(r.Z),l=c.reduce((e,t)=>Math.max(e,t.n),0),u=c.find(e=>e.n===l&&e.l===1)?.occupancy??0;return o===2&&s===2&&a>=3&&u===4&&_(r.Z)>_(n.Z)+.35?Object.freeze({center:n,ligand:r,maxNA:a,maxNX:l}):null}(N),K=k?.bondingTopology||null,q=k?K===n.COVALENT_SP3||K===n.COVALENT_SP2_LAYERED||K===n.COVALENT_NETWORK||K===n.AMORPHOUS_SP2_SP3:!!G,tn=k?i(K)||!q&&!r(K)&&K!==n.HBOND_NETWORK&&K!==n.VDW_MOLECULAR&&!ot&&en>=.3:!q&&!ot&&en>=.3,nn=!q&&!tn&&(r(K)||!k&&!ot),rn=I*.001,an=rn/de,J=null,on=U<=10&&te%2==0;if(e&&typeof e.createBuffer==`function`&&on){let t=it(E);try{J=await O(e,t,{maxScf:25,volDim:20,basisName:`auto`})}catch{J=null}}let Y=`molecular-fcc`,sn=`P1 (molecular)`,cn=4.5,ln=1e3,un=22e8,dn=0,X=.45,er=Number.isFinite(J?.homoEnergyHa)&&J.homoEnergyHa<-.05?-J.homoEnergyHa*27.211386245988:null,tr=er==null?J?Math.max(1.2,Math.min(13.5,J.homoLumoGapEv*.45)):5.5:Math.max(1.5,Math.min(13.5,er*.74)),Z=nn,Q=273,nr=373,rr=260,ir=e=>{let t=p(e),n=t.reduce((e,t)=>Math.max(e,t.n),1);if(n===1)return e===1?.37:.32;let r=0,i=0,a=0;for(let e of t)e.n===n&&(e.l===0||e.l===1)?r+=e.occupancy:e.n===n-1?i+=e.occupancy:a+=e.occupancy;let o=Math.max(1,e-(.35*Math.max(0,r-1)+.85*i+a)),s=n<=3?n:3.4+.3*(n-3);return Math.max(.55,Math.min(2.4,.385*s*s/o**.68))},ar=(e,t)=>{let n=p(e),r=n.reduce((e,t)=>Math.max(e,t.n),1);if(t>0){let e=Math.max(1,r-1),i=e<=3?e:3.4+.25*(e-3),a=n.some(e=>e.l===2&&e.occupancy>0&&e.occupancy<10),o=(.275*i*i+.22)*(a?.62:1);return Math.max(.45,Math.min(1.85,o/Math.max(1,t)**.36))}return Math.max(1.25,Math.min(2.25,ir(e)+.72+.08*Math.abs(t)))};if(q){let e=[...N].sort((e,t)=>_(e.Z)-_(t.Z)),t=G?G.center:e[0],r=G?G.ligand:e[e.length-1],i=K===n.COVALENT_SP3,a=K===n.COVALENT_SP2_LAYERED,o=K===n.AMORPHOUS_SP2_SP3||k?.disorderCorrelationLengthA!=null&&Number(k.disorderCorrelationLengthA)>0,s=Math.max(1.15,ir(t.Z)+ir(r.Z)-.045*W),c=Math.max(13e-11,s*(i?1.15:a?1.07:.87)*1e-10),l=(G?8*c:4*c)/Math.sqrt(3),u=G?Math.max(2e-29,l**3/8)*(U/3):Math.max(8e-30,l**3/4)*(U/2),d=k?Math.max(.14,Math.min(.76,k.packingFactor)):G?.43:.36,f=k?(G?.43:.36)/d:1,p=Math.max(8e-30,u*f);Y=k?k.id:`cristobalite-C9`,sn=k?`${k.spaceGroup.symbol} (${k.spaceGroup.number})`:`Fd-3m (227)`;let m=k?Math.max(1,k.atomsPerConventionalCell/Math.max(1,U)):8;cn=Math.cbrt(p*m)*1e10,ln=Math.max(1200,Math.min(9e3,an/p));let h=Math.max(2.2,Math.min(6.4,34e-11/c*(1.28+.46*W))),g=k?Math.sqrt(Math.max(2,k.coordinationNumber)/4):1,v=G?U/3:U/2;X=Math.max(5.5,Math.min(22,2.55*h*v*g));let y=i?2.65:a?2.2/Math.max(1.4,k?.interlayerGapRatio||2.3)**2.1:o?.62:.88;un=Math.max(a||o?14e9:18e9,Math.min(44e10,X*B*y/p*(1/Math.max(.45,f)))),dn=(a?.38:o?.44:.72)*un,tr=Math.max(4.2,Math.min(10.5,4.2+2.6*W+(k?.coordinationNumber>=6?-.4:0))),Z=!1,rr=Math.max(280,Math.min(1950,165*Math.sqrt(un*1e-9/Math.max(.5,ln*.001)))),Q=Math.max(1150,Math.min(3400,145*(3/Math.max(2,U)*X)+220)),nr=Math.max(Q*1.35,Q+750)}else if(tn){let e=[...N].sort((e,t)=>_(e.Z)-_(t.Z)),t=e[0];e[e.length-1];let r=N.map(e=>e.count).sort((e,t)=>e-t),i=r.length>=2&&r[0]===1&&r[1]===2?`AB2`:r.length>=2&&r[0]===2&&r[1]===3?`A2B3`:`AB`,a=.5*(st+H),o=e.filter((t,n)=>n===0||n<e.length-1&&_(t.Z)<=a),s=e.filter((t,n)=>n===e.length-1||n>0&&_(t.Z)>a),c=new Set(o.map(e=>e.Z)),l=Math.max(1,o.reduce((e,t)=>e+t.count,0)),u=s.reduce((e,t)=>e+Math.max(1,Math.min(3,8-g(t.Z)))*t.count,0),d=Math.max(1,s.reduce((e,t)=>e+t.count,0)),f=Math.max(1,Math.min(3,Math.round(u/d))),m=Math.max(1,Math.min(4,Math.round(u/l))),h=Math.max(1,Math.min(6,m*f)),v=o.reduce((e,t)=>{let n=Math.max(1,Math.min(4,g(t.Z)<=4?g(t.Z):m));return e+ar(t.Z,n)*t.count},0)/l,y=s.reduce((e,t)=>{let n=Math.max(1,Math.min(3,8-g(t.Z)));return e+ar(t.Z,-n)*t.count},0)/d,ee=v/Math.max(.5,y),b=Math.max(175e-12,(v+y)*1e-10),x,S;if(k){let e=Math.max(1.4,Math.abs(Number(k.madelungAlpha)||2.1));x={id:k.id,spaceGroup:`${k.spaceGroup.symbol} (${k.spaceGroup.number})`,madelung:e,coord:k.coordinationNumber,packing:Math.max(.35,Math.min(.76,k.packingFactor))},S=-(x.madelung*h*V*V/(4*Math.PI*et*b))*(1-1/9)}else{let e=rt.filter(e=>!(e.stoich!==i||e.id===`cscl-B2`&&ee<.732));x=e[0]||rt[0],S=1/0;for(let t of e.length?e:rt){let e=-(t.madelung*h*V*V/(4*Math.PI*et*b))*(1-1/9);e<S&&(S=e,x=t)}}Y=x.id,sn=x.spaceGroup;let C=N.length>2&&U>6?Math.max(1,U/5.5):1;X=Math.max(1.8,Math.min(14,Math.abs(S)/B/(N.length>2?1.8:Math.max(1,i===`A2B3`?2.5:1))));let w=K===n.IONIC_SPINEL?.72:i===`A2B3`&&m>=3||K===n.IONIC_CORUNDUM?.58:i===`AB2`&&m>=4&&x.coord===6?.62:1,T=Math.max(18e-30,N.reduce((e,t)=>{let n=c.has(t.Z),r=n?Math.max(1,Math.min(4,g(t.Z)<=4?g(t.Z):m)):Math.max(1,Math.min(3,8-g(t.Z))),i=ar(t.Z,n?r:-r)*1e-10;return e+4*Math.PI/3*i**3*t.count},0)*w/x.packing);ln=Math.max(600,Math.min(24e3,an/T));let E=T/C,D=k?Math.max(.5,k.atomsPerConventionalCell/Math.max(1,U)):null;cn=D==null?Math.cbrt(Math.max(16e-30,E)*4)*1e10:Math.cbrt(Math.max(16e-30,T*D))*1e10,un=Math.max(8e9,8*Math.abs(S)/(9*Math.max(16e-30,E))),dn=(K===n.IONIC_SPINEL||K===n.IONIC_CORUNDUM?.56:.44)*un,tr=p(t.Z).find(e=>e.l===2&&e.occupancy>0&&e.occupancy<10)?Math.max(1.8,Math.min(4.2,1.55+1.15*en)):Math.max(2.5,Math.min(11.5,3.2+5.5*en)),Z=!1,rr=Math.max(150,Math.min(K===n.IONIC_SPINEL?1250:950,120*Math.sqrt(un*1e-9/(ln*.001)))),Q=Math.max(450,Math.min(3100,145*X+120)),nr=Math.max(Q*1.45,Q+550)}else if(nn){Y=k?k.id:`fcc-alloy`,sn=k?`${k.spaceGroup.symbol} (${k.spaceGroup.number})`:`Fm-3m (225)`;let e=k?.7405/Math.max(.18,Math.min(.8,k.packingFactor)):1,t=N.reduce((e,t)=>{let n=Math.max(1.05,Math.min(1.65,ir(t.Z)*1.04))*1e-10;return e+4*Math.PI/3*n**3*t.count},0)*e,n=N.reduce((e,t)=>e+Math.max(1,g(t.Z))*t.count,0)/Math.max(1,U),r=Math.cbrt(t/Math.max(1,U)*3/(4*Math.PI))/tt;ln=Math.max(600,Math.min(24e3,an/Math.max(1e-29,t)));let i=k?Math.max(1,k.atomsPerConventionalCell):4;cn=Math.cbrt(t/Math.max(1,U)*i)*1e10,X=Math.max(.6,Math.min(9.5,1.45*n/Math.max(1.4,r)*U*.65)),un=Math.max(5e9,1.9*X*B/Math.max(1e-29,t)/Math.max(.6,e)),dn=.44*un,tr=0,Z=!0,rr=Math.max(60,Math.min(1200,118*Math.sqrt(un*1e-9/(ln*.001)))),Q=Math.max(250,Math.min(3600,360*X/Math.max(1,U)+120)),nr=Math.max(Q*1.5,Q+600)}else{let e=J?.dipoleDebye??(W>.3?1.4*W:0),t=!!F.H,n=!!(F.N||F.O||F.F),r=(F.N||0)*1+(F.O||0)*2+(F.F||0)*3,i=t&&n?.21*Math.min(F.H,r):0,a=i>0?i*.095*(1-Math.sqrt(ce[0]/Math.max(.5,dt))):0,s=.012*L**.72+.045*e*e;X=Math.max(.01,s+i+a);let c=t&&n?.52:.64,l=N.reduce((e,t)=>{let n=t.Z===1?1.15:Math.min(2.3,ir(t.Z)+.85);return e+4*Math.PI/3*n**3*t.count*(U>1?c:1)},0),u=k?Math.max(.24,Math.min(.76,k.packingFactor*(t&&n?1.24:1))):t&&n?.44:.5,d=Math.max(12e-30,l*1e-30/u);k&&(Y=k.id,sn=`${k.spaceGroup.symbol} (${k.spaceGroup.number})`),ln=Math.max(40,Math.min(4500,an/d));let f=k?Math.max(1,k.atomsPerConventionalCell/Math.max(1,U)):4;cn=Math.cbrt(d*f)*1e10;let p=k?(u/.44)**1.6:1;un=Math.max(2e8,X*B/d*1.8*p),Q=Math.max(12,Math.min(600,460*X+12)),dn=o<Q?.35*un:0,nr=Math.max(Q*1.18+5,X*B*de/(t&&n?132:94)),rr=Math.max(60,Math.min(450,Q*.9*Math.sqrt(p)/Math.sqrt(Math.max(.2,ct))))}let or=Math.max(2,N.reduce((e,t)=>e+Math.max(1,g(t.Z))*t.count,0)),sr=ln/Math.max(1e-27,an),cr=sr*or,lr=3713e-17*Math.sqrt(Math.max(1e24,cr)),ur=1,dr=1/0;if(!Z){if(tn||q){let e=Math.max(2.854,Math.max(tr+1.8,(tr>6.8&&tn?1.56:1.25)*tr)),t=1/Math.max(.25,1-(2.254/e)**2),n=1+(lr/e)**2*(.34+.08*t);ur=Math.max(1.15,Math.min(3.4,Math.sqrt(n))),dr=n+(q?1.15*en**2+.7:Math.max(1.2,5.4*en**1.6*(.65+.35*Math.min(2.5,or/8))))}else{let e=Math.max(12,tr+10.5),t=Math.min(.65,.22*(lr/e)**2),n=(1+2*t)/Math.max(.18,1-t);ur=Math.max(1.02,Math.min(2.2,Math.sqrt(n)));let r=U===3&&!F.H&&N.some(e=>e.count===1&&g(e.Z)===4)||U===5&&F.H===4&&N.length===2,i=J?.dipoleDebye??(W>.3?1.4*W:0),a=r?0:i,s=!!F.H,c=!!(F.N||F.O||F.F),l=s&&c&&a>.8?2.65:1,u=a*(s&&c&&J?.dipoleDebye!=null?1.45:1)*333564e-35,d=Math.max(80,Math.min(450,Math.max(o,Q*1.05))),f=n+sr*l*u*u/(9*et*1380649e-29*d)*(n+2)**2;dr=Math.max(n,(f+Math.sqrt(f*f+8*n*n))/4)}}let $=null;if(e&&typeof e.createBuffer==`function`){let t=Z?{mode:0,conductionElectronDensityPerM3:Math.max(1e27,ln/Math.max(1e-27,an)*U),interbandOscillators:[],pathLengthM:.2}:{mode:2,electronicGapEv:Math.max(.25,tr),refractiveIndex:ur,densityCrossSectionPerM:.0072973525693*Math.cbrt(Math.max(1e24,sr)),pathLengthM:.2};$=(await b(e,[t]))?.results?.[0]??null}let ei=Math.max(15,Math.min(o,.65*Q)),ti=an/Math.max(1,ln)*1e30,ni=R({crystalStructure:Y,targetVolumePerSiteA3:ti}),ri=ni.latticeConstantA,ii=ni.rNearestNeighborA,ai=Math.max(2,Math.trunc(Number(m)||3)),oi=oe(Y,ai,1.25),si=Math.min(oi[0]*ni.cellScale[0],oi[1]*ni.cellScale[1],oi[2]*ni.cellScale[2]),ci=Math.max(1.2,.48*si*ri),li=q?Math.min(ri*1.35,ii/1.1225*1.8):Math.max(4.5,ri*1.25),ui=Object.freeze({crystalStructure:Y,latticeConstantA:ri,targetVolumePerSiteA3:ti,probeCellsVec:Object.freeze(oi),massU:Math.max(2,I),potentialModel:q?M.STILLINGER_WEBER:tn?M.MORSE_EAM:M.LENNARD_JONES,modelName:q?`Stillinger-Weber (Tetrahedral Covalent Network)`:tn?`Morse+EAM (Ionic Lattice)`:`Lennard-Jones (Molecular/Dispersion)`,epsilonEv:q?Math.max(.35,Math.min(2.6,X/5)):Math.max(.005,Math.min(1.5,X/8)),sigmaOrR0A:q?Math.max(1.5,ii/1.1225):tn?Math.max(1.8,ii*1.08):Math.max(1.8,ii/2**(1/6)),alphaOrLambda:q?21:1.4,eamAEv:tn?X*.2:0,eamBeta:1.4,swGamma:q?1.2:0,rcutA:Math.min(li,ci),dtFs:Math.min(2,Math.max(.5,.14*Math.sqrt(Math.max(2,I)))),defaultTemperatureK:ei}),di=null;if(u&&e&&typeof e.createBuffer==`function`){let t=ie(e,{...se({crystalStructure:ui.crystalStructure,cellsVec:ui.probeCellsVec,cellsPerSide:m,latticeConstantA:ui.latticeConstantA,targetVolumePerSiteA3:ti,massU:ui.massU,temperatureK:ei}),potentialModel:ui.potentialModel,epsilonEv:ui.epsilonEv,sigmaOrR0A:ui.sigmaOrR0A,alphaOrLambda:ui.alphaOrLambda,eamAEv:ui.eamAEv,eamBeta:ui.eamBeta,swGamma:ui.swGamma,rcutA:ui.rcutA,dtFs:ui.dtFs,targetTemperatureK:ei,thermostatCouplingFs:40});try{di=await t.stepBatch(f,{readTelemetry:!0,temperatureK:ei})}finally{t.destroy()}}let ea=Math.max(2e3,X*B*de*.92),ta=z*1.4*Q/rn,na=ea/rn,ra=(e,t)=>{let n=Math.max(.001,Math.min(40,t/Math.max(1,e))),r=n/16,i=0;for(let e=0;e<16;e+=1){let t=(e+.5)*r,n=Math.exp(Math.min(60,t)),a=(n-1)*(n-1);a>1e-18&&Number.isFinite(a)&&(i+=t**4*n/a*r)}return Math.max(.01,Math.min(1,3/n**3*i))},ia=(e,t)=>{let n=Math.min(50,Math.max(.001,t/Math.max(1,e))),r=Math.exp(n);return n*n*r/Math.max(1e-18,(r-1)*(r-1))},aa;if(q||tn||Z||o<Q*.96){let e=ra(o,Math.max(80,rr*(q?1.85:tn?1.24:1))),t=1+.045*Math.min(1.5,o/Math.max(250,Q));aa=3*U*z*e*t}else{let e=U===2||U===3&&!F.H&&N.some(e=>e.count===1&&g(e.Z)===4),t=U<=1?0:e?2:3,n=Math.max(0,3*U-3-t),r=!!F.H,i=r?4200:1950,a=r?1950:960,s=Math.min(n,Math.max(1,U-1)),c=Math.max(0,n-s),l=s*ia(o,i)+c*ia(o,a);if(o<nr*1.04){let e=F.H&&(F.N||F.O||F.F)&&W>.5?6:3.2;aa=((3+t)*.5+l+e)*z}else aa=((3+t)*.5+l+1)*z}let oa=aa/rn,sa=ln*.92,ca=1/Math.max(1,sa)-1/Math.max(1,ln),la=Math.max(-40,Math.min(180,Q*ca/Math.max(1e3,ta)*101325*Math.LN10)),ua=Math.max(8,Math.min(600,z*nr*nr*Math.LN10/ea)),da=$?.spectralSamples?.find(e=>Math.abs(e.wavelengthNm-550)<=6)||$?.spectralSamples?.[Math.floor(($?.spectralSamples?.length||1)/2)]||null,eo=Array.isArray($?.baseColorSrgb)&&$.baseColorSrgb.length===3?$.baseColorSrgb.map(e=>Math.max(0,Math.min(1,Number(e)||0))):Z?[.74,.76,.79]:[.85,.9,.96],to=Number.isFinite(da?.nRe)&&da.nRe>0?da.nRe:ur,no=Number.isFinite(da?.reflectance)?da.reflectance:Number.isFinite($?.reflectance)?$.reflectance:Z?.72:.04,ro=Z?Math.max(5e5,300/Math.max(50,o)*25e6*(rr/300)):Math.max(1e-16,1e-4*Math.exp(-tr/(17234e-8*Math.max(100,o)))),io=Z?2.44300455e-8*ro*o:0,ao=tn?1.5:2,oo=Math.cbrt(an/Math.max(1,ln)/Math.max(1,U))*1e10,so=k||D.getStructure(Y)||null,co=Number(so?.disorderCorrelationLengthA),lo=Number.isFinite(co)&&co>0?Math.max(.015,Math.min(1,co/32*(co/32))):1,uo=Math.max(.04,Math.min(120,I/Math.max(1,U)*31e-9*oo*rr**3/Math.max(1,ao*ao*o*U**(2/3))*lo)),es=Math.min(1200,io+uo),ts=so?D.getNativeOxideFilmForMaterial(T.materialKey||j.canonicalFormula,so.id):null,ns=null;if(ts?.oxideFormula){let e=S!=null&&Number.isFinite(Number(S))?Math.max(0,Number(S)):Math.max(0,Number(ts.defaultThicknessNm)||0),t=$?.spectralSamples?.map(e=>e.wavelengthNm)||Array.from({length:41},(e,t)=>380+t*10),n=$?.spectralSamples?.map(e=>Number.isFinite(e.nRe)&&e.nRe>0?e.nRe:to)||t.map(()=>to),r=$?.spectralSamples?.map(e=>Number.isFinite(e.kIm)&&e.kIm>=0?e.kIm:0)||t.map(()=>0);ns=v({substrateWavelengthsNm:t,substrateNRe:n,substrateKIm:r,oxideFormula:ts.oxideFormula,filmThicknessNm:e,terraceGradientNm:Number(ts.terraceGradientNm)||0,incidenceAngleDeg:18})}let rs=null;C&&so&&(rs=await D.registerIce9ClosureArtifact(C,so,A?T.materialKey:j.canonicalFormula));let is=x({materialKey:A?T.materialKey:j.canonicalIsotopologue,formula:A?T.materialKey:E,canonicalFormula:j.canonicalFormula,canonicalIsotopologue:j.canonicalIsotopologue,hasExplicitIsotopes:j.hasExplicitIsotopes,family:`compound`,accuracyTier:l.TIER_2_REPRESENTATIVE_EFFECTIVE,generatorFingerprint:ue,nuclear:{totalProtonsZ:te,totalNucleonsA:ne,molarMassU:I,isotopeMassRatio:ct,totalBindingEnergyMeV:re,maxNuclearRadiusFm:ae,stoichiometry:F,isotopologueSites:P},atomic:{molecularRhfSolvedOnGpu:!!J,basisUsed:J?.basisUsed??null,totalEnergyHa:J?.totalEnergyHa??null,homoLumoGapEv:J?.homoLumoGapEv??tr,dipoleDebye:J?.dipoleDebye??0,dipoleVecDebye:J?.dipoleVecDebye??null,paulingIonicity:en,mullikenCharges:J?.mullikenCharges??null,bonds:J?.bonds??null},electromagnetic:{isMetal:Z,bandGapEv:tr,plasmaEnergyEv:Z?Math.max(1.5,Number($?.plasmaEnergyEv)||8):0,drudeDampingEv:Z?.45:.08,interbandOscillators:[],electricalConductivitySPerM:ro,staticDielectricConstant:dr,magneticPhase:te%2==1?`paramagnetic`:`diamagnetic`,opticalSrgb:eo,refractiveIndex550Nm:to,reflectance550Nm:no,thinFilmOptics:ns,spectralWavelengthsNm:$?.spectralSamples?.map(e=>e.wavelengthNm)??null,spectralReflectance:$?.spectralSamples?.map(e=>e.reflectance??0)??null,spectralNRe:$?.spectralSamples?.map(e=>e.nRe??to)??null,spectralAbsorptionPerM:$?.spectralSamples?.map(e=>e.absorptionCoefficientPerM??e.absorptionPerM??0)??null},mechanical:{crystalStructure:Y,ice9StructureId:so?.id??null,ice9StructureName:so?.name??null,bondingTopology:so?.bondingTopology??null,disorderCorrelationLengthA:so?.disorderCorrelationLengthA??null,opticallyIsotropic:!!(so?.opticallyIsotropic??!0),habitKind:so?.wulffHabit?.habitKind??null,spaceGroup:sn,latticeConstantA:cn,densityKgPerM3:ln,cohesiveEnergyEv:X,bulkModulusPa:un,shearModulusPa:dn,debyeTemperatureK:rr},thermodynamic:{temperatureK:o,heatCapacityCvJPerKgK:oa*.92,heatCapacityCpJPerKgK:oa,meltingPointK:Q,boilingPointK:nr,latentHeatFusionJPerKg:ta,latentHeatVaporizationJPerKg:na,meltingSlopeKPerLogP:la,boilingSlopeKPerLogP:ua,liquidDensityKgPerM3:sa,dynamicViscosityLiquidPaS:Math.max(1e-4,4e-4*Math.exp(Q/Math.max(o,Q)*1.8)),surfaceTensionNPerM:Math.max(.005,.14*X*B/(an/sa)**(2/3)),thermalConductivityWPerMK:es,mdTempK:di?.temperatureK??null,mdEnergyEv:di?.totalEnergyEv??null,mdPressureGPa:di?.pressureGPa??null},provenance:{status:J||di||$?`hybrid-empirical-with-gpu-stages`:`reduced-estimate`,empiricalModelComponent:!0,gpuStagesExecuted:{molecularRhf:!!J,opticalSpectrum:!!$,molecularDynamics:!!di},scientificValidation:!1,extrapolationPolicy:`fail-closed`,reactionContext:h}}),as=at(E,{crystalStructure:Y,latticeConstantA:cn,cellsPerSide:2,paulingIonicity:en});return Object.freeze({schema:le,bundle:is,ice9ClosureRef:rs,visualData:Object.freeze({molQm:J,optics:$,mdTelemetry:di,mdConfig:ui,multiSpeciesCrystal:as,ice9Structure:so})})}export{t};