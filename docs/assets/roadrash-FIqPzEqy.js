const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./recursiveCompoundPipeline-MhWk6HYB.js","./rolldown-runtime-BLXQ4ufn.js","./compressibleMultiphaseFvmGpu-tYoQsKle.js","./roadCompute-DmmXfyzs.js","./peercomputeCore-DgFwPTqS.js","./WorldKnowledgeStore-Hb8yMlhx.js","./preload-helper-Tajvzt7p.js"])))=>i.map(i=>d[i]);
import{n as W,t as G}from"./ulgGpuContext-BgGZhRtH.js";import{$ as tt,A as ft,B as i,C as a,D as o,E as s,F as c,G as l,J as u,L as d,M as f,N as p,O as m,P as h,Q as g,S as _,T as v,U as y,W as b,X as x,Y as S,Z as C,at as w,b as T,c as E,ct as D,d as O,et as k,f as A,g as j,h as M,i as N,it as P,j as F,k as I,l as L,m as ee,n as R,o as z,p as B,s as V,st as te,t as H,u as ne,v as re,w as ie,x as ae,y as U}from"./RoomEnvironment-CoRqpz2-.js";import{A as oe,D as e,E as t,F as K,Hn as q,In as se,L as ce,M as J,N as le,O as ue,P as de,R as fe,S as pe,T as me,Un as he,Wn as Y,_ as ge,b as _e,c as et,ct as n,dn as nt,dt as rt,fn as it,ft as at,it as ot,j as st,l as ct,nt as lt,rt as X,un as ut,v as dt,x as r,y as pt}from"./compressibleMultiphaseFvmGpu-tYoQsKle.js";import{i as mt,r as ht,t as gt}from"./ipcPpfContactGpu-s5yvl_ie.js";import{t as _t}from"./preload-helper-Tajvzt7p.js";import{a as en,g as tn,i as nn,n as rn,o as an,p as on,r as sn,s as cn,t as ln,u as un}from"./ulgPbrGpuRenderer-DOjn7jaz.js";import{n as dn,r as fn,t as pn}from"./ulgWebXr-B38oBOTo.js";var Z={tail:{bit:1,mass:6,label:`tail`,center:[0,.85,.65]},pannierL:{bit:2,mass:7,label:`left case`,center:[-.43,.74,.68],size:[.29,.42,.64],mount:[-.25,.77,.64]},pannierR:{bit:4,mass:7,label:`right case`,center:[.43,.74,.68],size:[.29,.42,.64],mount:[.25,.77,.64]},topBox:{bit:8,mass:5,label:`top box`,center:[0,1.1,.84],size:[.74,.29,.38],mount:[0,.97,.79]}},mn=[`pannierL`,`pannierR`],hn=[...mn,`topBox`];function gn(e){return e===`tour`?hn:e===`adventure`?mn:_n}var _n=[],er=e=>e===`tour`?65:e===`adventure`?55:0;function tr(e){let t=e?.damage?.lost||0;return e?.model===`tour`&&e.luggage&&t&Z.tail.bit&&(t|=Z.topBox.bit),e?.luggage||(e?.model===`tour`&&(t|=14),e?.model===`adventure`&&(t|=6)),t}function nr(e){if(!e?.luggage)return _n;let t=tr(e);return t?gn(e.model).filter(e=>!(t&Z[e].bit)):gn(e.model)}var rr=(e,t)=>Z[t].mass+(e.cargo?.[t]?.mass||0);function ir(e,t){let n={},r=0;for(let i of nr(e))t?.[i]&&(n[i]=t[i],r+=t[i].mass);e.packing=(e.packing??0)+1,e.cargo=n,e.payload=r,e.inertia=null}function ar(e,t){return e.mass-sr(tr(t))+(t?.payload||0)}var or=Array.from({length:16},(e,t)=>Object.values(Z).reduce((e,n)=>e+(t&n.bit?n.mass:0),0));function sr(e=0){return or[e]}function cr(e,t){e.damage.lost&Z[t].bit||(e.damage.lost|=Z[t].bit,t===`tail`&&e.luggage&&e.model===`tour`&&(e.damage.lost|=Z.topBox.bit),ir(e,e.cargo))}function lr({size:e}){let t=[],n=Math.min(...e)*.44,r=e.map(e=>e/2-n),i=r.map(e=>Math.max(1,Math.ceil(2*e/(1.25*n))));for(let e=0;e<=i[0];e++)for(let a=0;a<=i[1];a++)for(let o=0;o<=i[2];o++){let s=[e,a,o].map((e,t)=>(2*e/i[t]-1)*r[t]);t.push({localPos:s,radius:n,mass:1})}return t}function ur(e,t){let[n,r]=e===`topBox`?[.003,5e-4]:[.004,7e-4];return 2*Math.PI*((n-.9382*r)/2)**2*t/Math.sqrt(3)}var dr={};for(let e of hn){let t=Z[e],[n,r,i]=t.center;dr[e]=lr(t).filter(({localPos:[e,t]})=>e*n>=0&&t<0).map(({localPos:[e,t,a],radius:o})=>[n+e,r+t,i+a,o])}var fr=`ulg-road-gash:garage:1`,pr={arm:.318,fore:.348,leg:.423,calf:.443};function mr(e,t){let n=t<0?`L`:`R`,r=e.pegs?.[n]?.angle||0;return{x:t*(.219+.09*Math.cos(r)),y:.289+.09*Math.sin(r),z:e.model===`cruiser`?-.07:.118,r:.032,angle:r,key:n,side:t,span:.09}}var hr={pelvis:14,torso:24.5,neck:1.5,head:6,arm:2.1,fore:1.9,leg:5.9,calf:4.1},gr=Object.entries(hr).reduce((e,[t,n])=>e+n*([`arm`,`fore`,`leg`,`calf`].includes(t)?2:1),0),_r=()=>new D,ei=()=>({shoulder:_r(),elbow:_r(),hand:_r(),hip:_r(),knee:_r(),ankle:_r()});function ti(){return{L:ei(),R:ei(),pelvis:_r(),spine:_r(),neck:_r(),collar:_r(),skull:_r(),torso:_r(),head:_r()}}var ni=_r(),ri=_r();function ii(e,t,n,r,i,a,o,s){ni.subVectors(n,e);let c=Math.max(Math.abs(r-i)+1e-5,Math.min(r+i-1e-5,ni.length()));ni.normalize(),n.copy(e).addScaledVector(ni,c);let l=(r*r-i*i+c*c)/(2*c),u=Math.sqrt(Math.max(0,r*r-l*l));ri.set(a,o,s),ri.addScaledVector(ni,-ri.dot(ni)).normalize(),t.copy(e).addScaledVector(ni,l).addScaledVector(ri,u)}function ai(e,t=ti(),n=!1){let r=e.bike,i=r.leanX||0,a=r.leanY||0,o=r.model===`cruiser`,s=o?.92:r.model===`dirt`?1.02:.99,c=o?-.16:r.model===`sport`?.26:0,l=Math.min(.84,.43+c+(o?.2:.31)*a),u=e.weapon===`chain`&&e.aimLow,d=e.attackTimer>0&&(e.weapon!==`chain`||u)?e.attackSide*Math.sin(Math.PI*e.attackTimer/.34):0,f=-.225*i-(u?.39:.235)*d,p=Math.sin(f),m=Math.cos(f);t.pelvis.set(i*.04,s,.18-.052*a);let h=!n&&r.support;h&&t.pelvis.add(h.offset);let g=(pr.arm+pr.fore-.004)**2;for(let n of[-1,1]){if(e.attackSide===n&&e.attackTimer>0||h?.broken&(n<0?1:2))continue;let i=n*.36,a=t.pelvis.x+n*.228*m-i*Math.cos(r.steer),o=t.pelvis.y+n*.228*p-1.02,s=t.pelvis.z+.46-i*Math.sin(r.steer),c=e=>{let t=.43*Math.cos(e);return(a-p*t)**2+(o+m*t)**2+(s-.43*Math.sin(e))**2};if(c(l)<=g)continue;let u=l,d=1.18;for(let e=0;e<9;e++){let e=(u+d)/2;c(e)>g?u=e:d=e}l=d}let _=Math.cos(l),v=Math.sin(l);t.tuck=l,t.shift=f;let y=(e,n,r=0)=>e.copy(t.pelvis).addScaledVector(ni.set(-p*_,m*_,-v),n).addScaledVector(ri.set(0,v,_),r);y(t.spine,.11),y(t.torso,.266),y(t.collar,.458),y(t.neck,.512),y(t.skull,.566),y(t.head,.684,-.031);for(let n of[-1,1]){let a=n<0?t.L:t.R;y(a.shoulder,.43),a.shoulder.x+=n*.228*m,a.shoulder.y+=n*.228*p,a.hip.copy(t.pelvis),a.hip.x+=n*.217-i*.024,a.hip.y-=.022;let o=e.attackSide===n&&e.attackTimer>0?Math.sin(Math.min(1,e.attackTimer/.34)*Math.PI):0,s=e.kickSide===n&&e.kickTimer>0?Math.sin(Math.min(1,e.kickTimer/.32)*Math.PI):0,c=n*.36;if(a.hand.set(c*Math.cos(r.steer)+n*.62*o,1.02+.25*o,-.46+c*Math.sin(r.steer)+o*.32),o&&e.weapon===`chain`){let t=Math.PI*(1-e.attackTimer/.34);u?(a.hand.x+=n*(.2*o-.26*Math.sin(t*2)),a.hand.y+=.02*Math.sin(t*2)-.13*o):(a.hand.x-=n*.29*Math.sin(t*2),a.hand.y+=.36*Math.sin(t*2)),a.hand.z-=.18*o}o&&e.aimLow&&e.weapon!==`chain`&&(a.hand.y-=.4*o);let l=mr(r,n);a.ankle.set(l.x+n*.69*s,l.y+l.r+.069+.004+.28*s,l.z-.22*s),h?.broken&(n<0?1:2)&&a.hand.add(h.offset),h?.broken&(n<0?4:8)&&a.ankle.add(h.offset),ii(a.shoulder,a.elbow,a.hand,pr.arm,pr.fore,n*(.78+.6*Math.abs(i)),-.67,1),ii(a.hip,a.knee,a.ankle,pr.leg,pr.calf,n*.31,0,-1)}return t}var oi={origin:[7084981,-39210320,21837],tile:128,scale:30,tiles:[[-17,9],[-17,10],[-17,11],[-16,9],[-16,10],[-16,11],[-15,8],[-15,9],[-15,10],[-15,11],[-14,8],[-14,9],[-14,10],[-14,11],[-13,8],[-13,9],[-13,10],[-13,11],[-12,8],[-12,9],[-12,10],[-11,8],[-11,9],[-11,10],[-10,8],[-10,9],[-10,10],[-9,8],[-9,9],[-9,10],[-8,8],[-8,9],[-8,10],[-7,8],[-7,9],[-7,10],[-6,8],[-6,9],[-6,10],[-5,8],[-5,9],[-5,10],[-4,8],[-4,9],[-4,10],[-4,11],[-3,8],[-3,9],[-3,10],[-3,11],[-2,8],[-2,9],[-2,10],[-2,11],[-1,9],[-1,10],[-1,11],[0,-12],[0,-11],[0,-10],[0,-9],[0,9],[0,10],[0,11],[1,-12],[1,-11],[1,-10],[1,-9],[1,-8],[1,-7],[1,-6],[1,-5],[1,9],[1,10],[1,11],[2,-12],[2,-11],[2,-10],[2,-9],[2,-8],[2,-7],[2,-6],[2,-5],[2,-4],[2,9],[2,10],[2,11],[3,-11],[3,-10],[3,-9],[3,-8],[3,-7],[3,-6],[3,-5],[3,-4],[3,8],[3,9],[3,10],[3,11],[4,-7],[4,-6],[4,-5],[4,-4],[4,-3],[4,7],[4,8],[4,9],[4,10],[4,11],[5,-6],[5,-5],[5,-4],[5,-3],[5,5],[5,6],[5,7],[5,8],[5,9],[5,10],[5,11],[6,-6],[6,-5],[6,-4],[6,-3],[6,1],[6,2],[6,3],[6,4],[6,5],[6,6],[6,7],[6,8],[6,9],[6,10],[7,-6],[7,-5],[7,-4],[7,-3],[7,-2],[7,0],[7,1],[7,2],[7,3],[7,4],[7,5],[7,6],[7,7],[7,8],[7,9],[7,10],[8,-5],[8,-4],[8,-3],[8,-2],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,6],[8,7],[9,-5],[9,-4],[9,-3],[9,-2],[9,0],[9,1],[9,2],[9,3],[9,4],[10,-4],[10,-3],[10,-2],[10,-1],[10,0],[10,1],[10,2],[10,3],[10,4],[11,-4],[11,-3],[11,-2],[11,-1],[11,0],[11,1],[11,2],[11,3],[11,4],[12,-4],[12,-3],[12,-2],[12,-1],[12,0],[12,1],[12,2],[12,3],[13,-4],[13,-3],[13,-2],[13,-1],[13,0],[13,1],[14,-3],[14,-2],[14,-1],[14,0],[14,1],[15,-2],[15,-1],[15,0],[15,1]],samples:58456,routes:[{id:`seward`,name:`Anchorage to Girdwood`,region:`Alaska`,climate:`boreal`,roadClass:`trunk`,first:0,n:14451,lengthM:57800,gain:519,low:4,high:69,bend:31,lat:61.2018205,lon:-149.8682211,start:[61.2018205,-149.8682211],end:[60.9402806,-149.1732924]},{id:`turnagain`,name:`Girdwood to Summit Lake`,region:`Alaska`,climate:`boreal`,roadClass:`trunk`,first:14450,n:17623,lengthM:70488,gain:856,low:4,high:406,bend:24,lat:60.9402806,lon:-149.1732924,start:[60.9402806,-149.1732924],end:[60.6404603,-149.500232]},{id:`sterling`,name:`Summit Lake to Soldotna`,region:`Alaska`,climate:`boreal`,roadClass:`trunk`,first:32072,n:26384,lengthM:105532,gain:655,low:26,high:411,bend:32,lat:60.6404603,lon:-149.500232,start:[60.6404603,-149.500232],end:[60.4839494,-151.0652104]},{id:`kenai`,name:`Kenai Endurance`,region:`Alaska`,climate:`boreal`,roadClass:`trunk`,first:0,n:58456,lengthM:233820,gain:2030,low:4,high:411,bend:30,lat:61.2018205,lon:-149.8682211,start:[61.2018205,-149.8682211],end:[60.4839494,-151.0652104],checkpoints:[{name:`Girdwood`,station:57800},{name:`Summit Lake`,station:128288}]}],apron:[-84480,-69120,240,577,705]},si=new URL(new URL(`alaska-q1Q81eCX.bin`,import.meta.url).href,``+import.meta.url),ci=new URL(new URL(`alaska-DJ8ZYdEt.json`,import.meta.url).href,``+import.meta.url),li=new Map(oi.routes.map(e=>[e.id,e])),{tile:ui,scale:di,origin:fi,tiles:pi,samples:mi}=oi,[hi,gi,_i,ea,ta]=oi.apron,na=di*ui,ra=ui+1,ia=(e,t)=>e*65536+t,aa,oa;function sa(e){return globalThis.crossOriginIsolated&&typeof SharedArrayBuffer<`u`?new SharedArrayBuffer(e):new ArrayBuffer(e)}async function ca(e){let t=mi*3+ea*ta+pi.length*ra*ra,n=new Blob([e]).stream().pipeThrough(new DecompressionStream(`gzip`)).getReader(),r=new Uint8Array(sa(t*2)),i=0;for(;;){let{value:e,done:t}=await n.read();if(t)break;if(i+e.byteLength>r.length)throw await n.cancel(),Error(`Oversized Alaska atlas`);r.set(e,i),i+=e.byteLength}if(i!==r.length)throw Error(`Truncated Alaska atlas`);let a=new Int16Array(r.buffer),o=new Int32Array(sa(mi*3*4)),[s,c,l]=fi;for(let e=0;e<o.length;e+=3){let t=a[e],n=a[e+1],r=a[e+2],i=t*t+n*n;if((e?i<3500**2||i>4500**2:i!==0||r!==0)||Math.abs(r)>450)throw Error(`Invalid Seward or Sterling Highway samples`);o[e]=s+=t,o[e+1]=c+=n,o[e+2]=l+=r}let u=new Map,d=o.length,f=a.subarray(d,d+ea*ta);for(let e=0;e<f.length;e+=ta)for(let t=1;t<ta;t++)f[e+t]+=f[e+t-1];d+=f.length;for(let[e,t]of pi){let n=a.subarray(d,d+ra*ra);for(let e=0;e<n.length;e+=ra)for(let t=1;t<ra;t++)n[e+t]+=n[e+t-1];u.set(ia(e,t),n),d+=n.length}aa={points:o,terrain:u,far:f}}function la(e,t=1){if(!aa)throw Error(`Load the Alaska atlas before selecting a stage`);let n=[],r=aa.points;for(let i=0;;i=Math.min(i+t,e.n-1)){let t=(e.first+i)*3;if(n.push({s:i*4,x:r[t]/1e3,z:r[t+1]/1e3,y:r[t+2]/1e3}),i===e.n-1)return n}}function ua(e,t){let n=Math.floor(e/na),r=Math.floor(t/na),i=aa.terrain.get(ia(n,r));return i?da(i,(e-n*na)/di,(t-r*na)/di,ra,ra):da(aa.far,Math.max(0,Math.min(ta-1,(e-hi)/_i)),Math.max(0,Math.min(ea-1,(t-gi)/_i)),ta,ea)}function da(e,t,n,r,i){let a=Math.min(r-2,Math.floor(t)),o=Math.min(i-2,Math.floor(n)),s=o*r+a,c=t-a,l=n-o;return((1-l)*((1-c)*e[s]+c*e[s+1])+l*((1-c)*e[s+r]+c*e[s+r+1]))/10}var fa=JSON.parse(`[{"id":"dragon","name":"Tail of the Dragon","region":"United States","climate":"forest","index":0,"lat":35.49,"lon":-83.95,"roadClass":"primary","start":[35.49864,-83.934925],"end":[35.504456,-83.956119],"lengthM":4748,"gain":173,"low":415,"high":550,"bend":923,"n":1188,"scale":31.11816,"offset":[-1195.006,-2632.481],"grid":[81,107],"origin":[13664,-9618]},{"id":"iroha","name":"Irohazaka","region":"Japan","climate":"autumn","index":12231,"lat":36.72954,"lon":139.52358,"roadClass":"trunk","start":[36.736378,139.532361],"end":[36.730699,139.516352],"lengthM":4752,"gain":374,"low":922,"high":1223,"bend":930,"n":1189,"scale":30.63089,"offset":[-1328.821,-1423.133],"grid":[77,94],"origin":[7834,-7612]},{"id":"stelvio","name":"Stelvio Pass","region":"Italy","climate":"alpine","index":23036,"lat":46.534,"lon":10.467,"roadClass":"secondary","start":[46.533754,10.486638],"end":[46.530118,10.456451],"lengthM":5900,"gain":516,"low":2160,"high":2652,"bend":761,"n":1476,"scale":26.29143,"offset":[-1468.303,-651.61],"grid":[68,139],"origin":[15038,274]},{"id":"furka","name":"Furka Pass","region":"Switzerland","climate":"alpine","index":36916,"lat":46.572,"lon":8.419,"roadClass":"primary","start":[46.585888,8.430239],"end":[46.575456,8.39478],"lengthM":3972,"gain":168,"low":2317,"high":2444,"bend":401,"n":994,"scale":26.27303,"offset":[-2512.092,-2202.561],"grid":[111,154],"origin":[8601,-15462]},{"id":"cherohala","name":"Cherohala Skyway","region":"United States","climate":"forest","index":56992,"lat":35.318,"lon":-84.024,"roadClass":"secondary","start":[35.331583,-84.023666],"end":[35.317576,-84.030493],"lengthM":2688,"gain":115,"low":1355,"high":1429,"bend":263,"n":673,"scale":31.18463,"offset":[-1430.177,-2159.161],"grid":[93,69],"origin":[304,-15122]},{"id":"blueridge","name":"Blue Ridge Parkway","region":"United States","climate":"autumn","index":65428,"lat":35.369,"lon":-82.996,"roadClass":"secondary","start":[35.354714,-82.983736],"end":[35.379148,-83.017113],"lengthM":4780,"gain":81,"low":1698,"high":1848,"bend":175,"n":1196,"scale":31.16495,"offset":[-2559.534,-1811.503],"grid":[131,140],"origin":[11133,15902]},{"id":"diamonds","name":"Diamondback","region":"United States","climate":"autumn","index":87356,"lat":35.805,"lon":-82.085,"roadClass":"secondary","start":[35.811471,-82.051015],"end":[35.831711,-82.084937],"lengthM":6372,"gain":210,"low":440,"high":626,"bend":383,"n":1594,"scale":30.9957,"offset":[-638.773,-3611.666],"grid":[133,142],"origin":[30682,-7204]},{"id":"blackdragon","name":"Back of the Dragon","region":"United States","climate":"forest","index":111024,"lat":37.012,"lon":-81.538,"roadClass":"secondary","start":[37.011317,-81.521558],"end":[37.024691,-81.529294],"lengthM":3568,"gain":166,"low":623,"high":776,"bend":518,"n":893,"scale":30.51784,"offset":[-270.432,-2076.473],"grid":[101,82],"origin":[14615,760]},{"id":"beartooth","name":"Beartooth Highway","region":"United States","climate":"alpine","index":121985,"lat":44.978,"lon":-109.451,"roadClass":"secondary","start":[44.969614,-109.435994],"end":[44.972401,-109.462091],"lengthM":3572,"gain":93,"low":3206,"high":3293,"bend":398,"n":894,"scale":27.03495,"offset":[-1577.656,-382.415],"grid":[76,127],"origin":[11816,9335]},{"id":"chief","name":"Chief Joseph Scenic Byway","region":"United States","climate":"alpine","index":134319,"lat":44.75,"lon":-109.411,"roadClass":"secondary","start":[44.755988,-109.403098],"end":[44.765472,-109.426323],"lengthM":6380,"gain":96,"low":1835,"high":2007,"bend":139,"n":1596,"scale":27.14223,"offset":[-1869.139,-2635.573],"grid":[112,136],"origin":[6247,-6666]},{"id":"poudre","name":"Poudre Canyon","region":"United States","climate":"forest","index":154339,"lat":40.682,"lon":-105.338,"roadClass":"primary","start":[40.687346,-105.309822],"end":[40.691776,-105.370933],"lengthM":6380,"gain":102,"low":1735,"high":1809,"bend":141,"n":1596,"scale":28.9826,"offset":[-3574.626,-2007.591],"grid":[75,229],"origin":[23787,-5951]},{"id":"million","name":"Million Dollar Highway","region":"United States","climate":"alpine","index":176302,"lat":37.899,"lon":-107.714,"roadClass":"trunk","start":[37.87893,-107.72493],"end":[37.915771,-107.70332],"lengthM":5176,"gain":140,"low":3250,"high":3386,"bend":289,"n":1295,"scale":30.15803,"offset":[-1620.553,-2544.871],"grid":[181,110],"origin":[-9601,22339]},{"id":"pikes","name":"Pikes Peak Highway","region":"United States","climate":"alpine","index":200097,"lat":38.863,"lon":-105.05,"roadClass":"secondary","start":[38.856177,-105.06308],"end":[38.872709,-105.071713],"lengthM":5152,"gain":13,"low":3560,"high":3948,"bend":531,"n":1289,"scale":29.75879,"offset":[-2535.383,-2064.778],"grid":[118,70],"origin":[-11338,7595]},{"id":"peak","name":"Mount Blue Sky Road","region":"United States","climate":"alpine","index":212224,"lat":39.597,"lon":-105.64,"roadClass":"tertiary","start":[39.584128,-105.627985],"end":[39.606949,-105.626037],"lengthM":3980,"gain":26,"low":3899,"high":4013,"bend":186,"n":996,"scale":29.44915,"offset":[-727.342,-1747.627],"grid":[133,88],"origin":[10306,14327]},{"id":"arches","name":"Scenic Byway 12","region":"United States","climate":"desert","index":226916,"lat":37.754,"lon":-111.438,"roadClass":"primary","start":[37.793492,-111.413364],"end":[37.753492,-111.437167],"lengthM":5980,"gain":215,"low":1582,"high":1762,"bend":149,"n":1496,"scale":30.21735,"offset":[-598.279,-5048.817],"grid":[192,115],"origin":[21683,-43974]},{"id":"monument","name":"Monument Valley","region":"United States","climate":"desert","index":253484,"lat":37.101,"lon":-109.988,"roadClass":"primary","start":[37.088565,-110.010102],"end":[37.11308,-109.966178],"lengthM":4784,"gain":68,"low":1529,"high":1591,"bend":3,"n":1197,"scale":30.48207,"offset":[-2628.478,-2018.124],"grid":[135,173],"origin":[-19623,13842]},{"id":"coronado","name":"Coronado Trail","region":"United States","climate":"desert","index":280430,"lat":33.4,"lon":-109.355,"roadClass":"primary","start":[33.398322,-109.336159],"end":[33.417099,-109.369904],"lengthM":5568,"gain":135,"low":2149,"high":2219,"bend":362,"n":1393,"scale":31.90664,"offset":[-2041.274,-2559.421],"grid":[108,141],"origin":[17510,1868]},{"id":"yarnell","name":"Yarnell Hill","region":"United States","climate":"desert","index":299837,"lat":34.192,"lon":-112.761,"roadClass":"primary","start":[34.201558,-112.7639],"end":[34.20655,-112.802177],"lengthM":4820,"gain":38,"low":1088,"high":1388,"bend":355,"n":1206,"scale":31.61279,"offset":[-4466.331,-2441.721],"grid":[67,155],"origin":[-2670,-10641]},{"id":"angeles","name":"Angeles Crest Highway","region":"United States","climate":"chaparral","index":313840,"lat":34.274,"lon":-118.156,"roadClass":"primary","start":[34.270346,-118.152591],"end":[34.263696,-118.109651],"lengthM":6372,"gain":326,"low":1063,"high":1359,"bend":296,"n":1594,"scale":31.58202,"offset":[-353.907,-263.636],"grid":[77,168],"origin":[3136,4067]},{"id":"mulholland","name":"Mulholland Highway","region":"United States","climate":"chaparral","index":331558,"lat":34.103,"lon":-118.805,"roadClass":"secondary","start":[34.095116,-118.818752],"end":[34.101289,-118.792104],"lengthM":3572,"gain":38,"low":361,"high":546,"bend":546,"n":894,"scale":31.64611,"offset":[-1925.87,-489.655],"grid":[65,121],"origin":[-12676,8777]},{"id":"bigsur","name":"Big Sur Coast","region":"United States","climate":"coast","index":342105,"lat":36.371,"lon":-121.903,"roadClass":"primary","start":[36.332555,-121.88538],"end":[36.37027,-121.90168],"lengthM":5176,"gain":187,"low":9,"high":175,"bend":263,"n":1295,"scale":30.77332,"offset":[-624.004,-567.789],"grid":[179,94],"origin":[15793,42786]},{"id":"skaggs","name":"Skaggs Springs Road","region":"United States","climate":"forest","index":362816,"lat":38.671,"lon":-123.148,"roadClass":"secondary","start":[38.679359,-123.140305],"end":[38.674868,-123.167603],"lengthM":3568,"gain":22,"low":414,"high":588,"bend":519,"n":893,"scale":29.83898,"offset":[-2355.85,-1600.463],"grid":[71,128],"origin":[6688,-9305]},{"id":"tioga","name":"Tioga Pass","region":"United States","climate":"alpine","index":374583,"lat":37.931,"lon":-119.208,"roadClass":"secondary","start":[37.941621,-119.229583],"end":[37.945007,-119.185941],"lengthM":5180,"gain":14,"low":2453,"high":2835,"bend":150,"n":1296,"scale":30.14491,"offset":[-2563.339,-3082.024],"grid":[86,172],"origin":[-18951,-11825]},{"id":"ebbets","name":"Ebbetts Pass","region":"United States","climate":"forest","index":393263,"lat":38.544,"lon":-119.8,"roadClass":"secondary","start":[38.547694,-119.83542],"end":[38.569632,-119.8072],"lengthM":5580,"gain":165,"low":2444,"high":2669,"bend":210,"n":1396,"scale":29.89184,"offset":[-3727.778,-3497.728],"grid":[142,139],"origin":[-30839,-4113]},{"id":"cascades","name":"North Cascades Highway","region":"United States","climate":"alpine","index":417189,"lat":48.521,"lon":-120.647,"roadClass":"primary","start":[48.523654,-120.666021],"end":[48.547594,-120.63133],"lengthM":6380,"gain":43,"low":1341,"high":1661,"bend":71,"n":1596,"scale":25.31386,"offset":[-2066.689,-3624.202],"grid":[200,154],"origin":[-14025,-2954]},{"id":"spiral","name":"Old Spiral Highway","region":"United States","climate":"desert","index":452777,"lat":46.45,"lon":-117.004,"roadClass":"tertiary","start":[46.443394,-117.01249],"end":[46.455673,-117.01552],"lengthM":4772,"gain":248,"low":410,"high":645,"bend":429,"n":1194,"scale":26.33207,"offset":[-1544.354,-1400.088],"grid":[111,88],"origin":[-6512,7353]},{"id":"needles","name":"Needles Highway","region":"United States","climate":"forest","index":466127,"lat":43.841,"lon":-103.544,"roadClass":"secondary","start":[43.83937,-103.534249],"end":[43.842391,-103.55954],"lengthM":3568,"gain":121,"low":1882,"high":1955,"bend":638,"n":893,"scale":27.56567,"offset":[-1922.449,-974.732],"grid":[67,123],"origin":[7829,1814]},{"id":"kanc","name":"Kancamagus Highway","region":"United States","climate":"autumn","index":477047,"lat":44.024,"lon":-71.494,"roadClass":"secondary","start":[44.020983,-71.446677],"end":[44.030933,-71.498915],"lengthM":5580,"gain":282,"low":594,"high":871,"bend":122,"n":1396,"scale":27.48098,"offset":[-1047.9,-1434.713],"grid":[108,201],"origin":[37879,3358]},{"id":"hawk","name":"Hawk’s Nest","region":"United States","climate":"autumn","index":502943,"lat":41.427,"lon":-74.73,"roadClass":"primary","start":[41.427717,-74.753906],"end":[41.405517,-74.732913],"lengthM":4780,"gain":93,"low":156,"high":232,"bend":114,"n":1196,"scale":28.65622,"offset":[-2653.527,-1392.662],"grid":[156,108],"origin":[-19954,-799]},{"id":"storm","name":"Storm King Highway","region":"United States","climate":"autumn","index":523379,"lat":41.428,"lon":-73.983,"roadClass":"secondary","start":[41.440798,-74.003048],"end":[41.407623,-73.972103],"lengthM":5580,"gain":147,"low":36,"high":121,"bend":232,"n":1396,"scale":28.65578,"offset":[-2332.404,-2083.683],"grid":[176,140],"origin":[-16733,-14248]},{"id":"hana","name":"Hāna Highway","region":"United States","climate":"tropical","index":552207,"lat":20.846,"lon":-156.147,"roadClass":"tertiary","start":[20.856169,-156.157221],"end":[20.851495,-156.137859],"lengthM":3568,"gain":97,"low":16,"high":82,"bend":455,"n":893,"scale":35.71674,"offset":[-1728.624,-2158.456],"grid":[66,95],"origin":[-10633,-11321]},{"id":"cabot","name":"Cabot Trail","region":"Canada","climate":"coast","index":561156,"lat":46.759,"lon":-60.841,"roadClass":"primary","start":[46.744876,-60.822156],"end":[46.777321,-60.839668],"lengthM":3984,"gain":33,"low":353,"high":409,"bend":45,"n":997,"scale":26.1823,"offset":[-556.198,-2700.425],"grid":[189,104],"origin":[14370,15721]},{"id":"icefields","name":"Icefields Parkway","region":"Canada","climate":"alpine","index":583803,"lat":52.151,"lon":-117.048,"roadClass":"primary","start":[52.135286,-116.992374],"end":[52.160314,-117.021977],"lengthM":3584,"gain":58,"low":1560,"high":1588,"bend":30,"n":897,"scale":23.45021,"offset":[1114.123,-1697.469],"grid":[176,144],"origin":[37995,17490]},{"id":"seatosky","name":"Sea to Sky Highway","region":"Canada","climate":"coast","index":611838,"lat":49.589,"lon":-123.217,"roadClass":"motorway","start":[49.582429,-123.221597],"end":[49.609057,-123.207733],"lengthM":3488,"gain":114,"low":21,"high":129,"bend":79,"n":873,"scale":24.77577,"offset":[-990.412,-2900.405],"grid":[175,95],"origin":[-3317,7315]},{"id":"duffey","name":"Duffey Lake Road","region":"Canada","climate":"alpine","index":631082,"lat":50.37,"lon":-122.5,"roadClass":"trunk","start":[50.367978,-122.50488],"end":[50.386719,-122.455959],"lengthM":4776,"gain":136,"low":1200,"high":1289,"bend":229,"n":1195,"scale":24.37681,"offset":[-1008.929,-2570.928],"grid":[143,198],"origin":[-3465,2250]},{"id":"ens","name":"Espinazo del Diablo","region":"Mexico","climate":"forest","index":662981,"lat":23.687,"lon":-105.743,"roadClass":"primary","start":[23.661561,-105.734457],"end":[23.691869,-105.732334],"lengthM":5968,"gain":209,"low":2586,"high":2743,"bend":355,"n":1493,"scale":34.99875,"offset":[220.878,-1204.672],"grid":[136,75],"origin":[8709,28315]},{"id":"graciosa","name":"Estrada da Graciosa","region":"Brazil","climate":"tropical","index":677660,"lat":-25.347,"lon":-48.903,"roadClass":"primary","start":[-25.351856,-48.886203],"end":[-25.33045,-48.900173],"lengthM":3952,"gain":316,"low":568,"high":850,"bend":764,"n":989,"scale":34.53928,"offset":[-386.444,-2558.841],"grid":[113,81],"origin":[16898,5406]},{"id":"libertadores","name":"Los Caracoles","region":"Chile","climate":"alpine","index":689780,"lat":-32.852,"lon":-70.15,"roadClass":"trunk","start":[-32.858918,-70.143726],"end":[-32.848363,-70.134353],"lengthM":3568,"gain":222,"low":2406,"high":2609,"bend":593,"n":893,"scale":32.1064,"offset":[-154.61,-1086.312],"grid":[81,75],"origin":[5867,7701]},{"id":"siete","name":"Seven Lakes Route","region":"Argentina","climate":"forest","index":698534,"lat":-40.443,"lon":-71.535,"roadClass":"primary","start":[-40.41566,-71.503075],"end":[-40.439738,-71.535934],"lengthM":4380,"gain":32,"low":929,"high":1024,"bend":110,"n":1096,"scale":29.08626,"offset":[-747.827,-3705.395],"grid":[139,143],"origin":[27047,-30429]},{"id":"losalta","name":"Cuesta de Lipán","region":"Argentina","climate":"desert","index":721699,"lat":-23.687,"lon":-65.64,"roadClass":"trunk","start":[-23.698584,-65.643927],"end":[-23.682234,-65.629033],"lengthM":3576,"gain":10,"low":3892,"high":4097,"bend":250,"n":895,"scale":34.99875,"offset":[-1054.956,-1350.237],"grid":[95,84],"origin":[-4003,12895]},{"id":"susten","name":"Susten Pass","region":"Switzerland","climate":"alpine","index":732364,"lat":46.73,"lon":8.45,"roadClass":"primary","start":[46.732425,8.435222],"end":[46.734551,8.454905],"lengthM":4372,"gain":213,"low":2075,"high":2266,"bend":358,"n":1094,"scale":26.19639,"offset":[-1778.968,-1765.785],"grid":[107,115],"origin":[-11276,-2700]},{"id":"grimsel","name":"Grimsel Pass","region":"Switzerland","climate":"alpine","index":747951,"lat":46.562,"lon":8.338,"roadClass":"primary","start":[46.565049,8.356141],"end":[46.566691,8.333483],"lengthM":4772,"gain":136,"low":1971,"high":2165,"bend":420,"n":1194,"scale":26.27787,"offset":[-1069.122,-1345.424],"grid":[81,130],"origin":[13885,-3394]},{"id":"gotthard","name":"Tremola","region":"Switzerland","climate":"alpine","index":762063,"lat":46.544,"lon":8.576,"roadClass":"secondary","start":[46.534901,8.583606],"end":[46.548861,8.568119],"lengthM":5504,"gain":438,"low":1557,"high":1958,"bend":1028,"n":1377,"scale":26.28659,"offset":[-1364.55,-1194.452],"grid":[123,103],"origin":[5823,10128]},{"id":"bernina","name":"Bernina Pass","region":"Switzerland","climate":"alpine","index":778863,"lat":46.41,"lon":10.034,"roadClass":"primary","start":[46.411052,10.050363],"end":[46.416523,10.021023],"lengthM":4368,"gain":296,"low":2059,"high":2325,"bend":518,"n":1093,"scale":26.3514,"offset":[-1677.09,-1375.791],"grid":[75,137],"origin":[12560,-1171]},{"id":"sanber","name":"San Bernardino Pass","region":"Switzerland","climate":"alpine","index":792417,"lat":46.493,"lon":9.171,"roadClass":"primary","start":[46.507409,9.179653],"end":[46.481751,9.172497],"lengthM":4744,"gain":139,"low":1919,"high":2069,"bend":694,"n":1187,"scale":26.31128,"offset":[-867.577,-2271.059],"grid":[160,84],"origin":[6632,-16042]},{"id":"pordoi","name":"Passo Pordoi","region":"Italy","climate":"alpine","index":809418,"lat":46.486,"lon":11.805,"roadClass":"primary","start":[46.483821,11.817671],"end":[46.483192,11.787332],"lengthM":5532,"gain":78,"low":1917,"high":2244,"bend":904,"n":1384,"scale":26.31466,"offset":[-2001.353,-1129.668],"grid":[88,139],"origin":[9712,2425]},{"id":"sella","name":"Passo Sella","region":"Italy","climate":"alpine","index":825802,"lat":46.51,"lon":11.758,"roadClass":"primary","start":[46.522364,11.773309],"end":[46.504501,11.77334],"lengthM":3968,"gain":245,"low":2008,"high":2245,"bend":558,"n":993,"scale":26.30305,"offset":[-740.621,-2035.306],"grid":[128,99],"origin":[11729,-13765]},{"id":"gardena","name":"Passo Gardena","region":"Italy","climate":"alpine","index":841453,"lat":46.548,"lon":11.812,"roadClass":"primary","start":[46.54789,11.803487],"end":[46.550254,11.827024],"lengthM":4336,"gain":86,"low":1902,"high":2121,"bend":1116,"n":1085,"scale":26.28465,"offset":[-1299.609,-1064.519],"grid":[71,119],"origin":[-6517,122]},{"id":"falzarego","name":"Passo Falzarego","region":"Italy","climate":"alpine","index":853157,"lat":46.518,"lon":12.01,"roadClass":"primary","start":[46.519061,12.031514],"end":[46.513705,11.999172],"lengthM":4756,"gain":190,"low":1946,"high":2102,"bend":635,"n":1190,"scale":26.29918,"offset":[-1739.965,-960.422],"grid":[84,155],"origin":[16480,-1181]},{"id":"amalfi","name":"Amalfi Drive","region":"Italy","climate":"coast","index":869747,"lat":40.616,"lon":14.553,"roadClass":"primary","start":[40.610479,14.533635],"end":[40.614314,14.573139],"lengthM":4356,"gain":279,"low":24,"high":104,"bend":762,"n":1090,"scale":29.01127,"offset":[-2297.252,-685.925],"grid":[69,162],"origin":[-16364,6146]},{"id":"futa","name":"Passo della Futa","region":"Italy","climate":"forest","index":884195,"lat":44.091,"lon":11.28,"roadClass":"primary","start":[44.119045,11.289448],"end":[44.094423,11.276163],"lengthM":3428,"gain":85,"low":852,"high":913,"bend":311,"n":858,"scale":27.4499,"offset":[-1067.289,-3778.518],"grid":[149,91],"origin":[7554,-31227]},{"id":"glockner","name":"Grossglockner High Alpine Road","region":"Austria","climate":"alpine","index":900328,"lat":47.112,"lon":12.826,"roadClass":"tertiary","start":[47.100949,12.837118],"end":[47.12536,12.818268],"lengthM":5564,"gain":170,"low":2210,"high":2428,"bend":522,"n":1392,"scale":26.01028,"offset":[-1246.743,-2141.663],"grid":[156,106],"origin":[8423,12300]},{"id":"silvretta","name":"Silvretta High Alpine Road","region":"Austria","climate":"alpine","index":921040,"lat":46.919,"lon":10.05,"roadClass":"secondary","start":[46.919621,10.076843],"end":[46.942423,10.060112],"lengthM":5960,"gain":9,"low":1637,"high":1980,"bend":544,"n":1491,"scale":26.10445,"offset":[-424.11,-3415.852],"grid":[158,120],"origin":[20410,-691]},{"id":"nockalm","name":"Nockalm Road","region":"Austria","climate":"alpine","index":944473,"lat":46.908,"lon":13.748,"roadClass":"tertiary","start":[46.913077,13.76454],"end":[46.894138,13.790564],"lengthM":5568,"gain":421,"low":1527,"high":1947,"bend":315,"n":1393,"scale":26.10981,"offset":[614.825,-1220.807],"grid":[136,130],"origin":[12579,-5651]},{"id":"timmels","name":"Timmelsjoch","region":"Austria","climate":"alpine","index":966332,"lat":46.905,"lon":11.091,"roadClass":"secondary","start":[46.918914,11.074122],"end":[46.900569,11.102321],"lengthM":4764,"gain":372,"low":2108,"high":2476,"bend":450,"n":1192,"scale":26.11127,"offset":[-1942.129,-2207.625],"grid":[129,133],"origin":[-12837,-15491]},{"id":"galibier","name":"Col du Galibier","region":"France","climate":"alpine","index":987065,"lat":45.064,"lon":6.407,"roadClass":"secondary","start":[45.062971,6.40692],"end":[45.088793,6.430172],"lengthM":5932,"gain":59,"low":2106,"high":2586,"bend":617,"n":1484,"scale":26.99437,"offset":[-654.346,-3421.924],"grid":[156,124],"origin":[-63,1145]},{"id":"telegraphe","name":"Col du Télégraphe","region":"France","climate":"alpine","index":1010861,"lat":45.203,"lon":6.444,"roadClass":"secondary","start":[45.197123,6.46687],"end":[45.202647,6.444775],"lengthM":3968,"gain":304,"low":1312,"high":1558,"bend":539,"n":993,"scale":26.92865,"offset":[-592.71,-615.509],"grid":[88,120],"origin":[17938,6542]},{"id":"bonette","name":"Col de la Bonette","region":"France","climate":"alpine","index":1024400,"lat":44.328,"lon":6.805,"roadClass":"secondary","start":[44.342202,6.794462],"end":[44.326841,6.807458],"lengthM":3960,"gain":231,"low":2499,"high":2700,"bend":650,"n":991,"scale":27.33967,"offset":[-1517.327,-2586.199],"grid":[124,97],"origin":[-8391,-15812]},{"id":"turini","name":"Col de Turini","region":"France","climate":"forest","index":1039401,"lat":43.977,"lon":7.391,"roadClass":"tertiary","start":[43.95314,7.368788],"end":[43.97678,7.391578],"lengthM":4752,"gain":235,"low":1506,"high":1639,"bend":676,"n":1189,"scale":27.50275,"offset":[-2429.808,-646.835],"grid":[145,115],"origin":[-17794,26556]},{"id":"roset","name":"Cormet de Roselend","region":"France","climate":"alpine","index":1059643,"lat":45.692,"lon":6.692,"roadClass":"secondary","start":[45.694451,6.715284],"end":[45.693444,6.681633],"lengthM":3720,"gain":158,"low":1817,"high":1972,"bend":317,"n":931,"scale":26.69621,"offset":[-1611.457,-951.27],"grid":[70,154],"origin":[18105,-2728]},{"id":"tourmalet","name":"Col du Tourmalet","region":"France","climate":"alpine","index":1073216,"lat":42.909,"lon":0.146,"roadClass":"secondary","start":[42.909494,0.163495],"end":[42.906131,0.138497],"lengthM":5560,"gain":273,"low":1872,"high":2116,"bend":668,"n":1391,"scale":27.99261,"offset":[-1420.788,-1152.172],"grid":[81,127],"origin":[14264,-550]},{"id":"pour","name":"Col du Pourtalet","region":"France","climate":"alpine","index":1087676,"lat":42.811,"lon":-0.414,"roadClass":"secondary","start":[42.806333,-0.418478],"end":[42.834466,-0.383153],"lengthM":5968,"gain":33,"low":1417,"high":1790,"bend":324,"n":1493,"scale":28.03708,"offset":[-1111.323,-3296.363],"grid":[161,154],"origin":[-3657,5195]},{"id":"blackforest","name":"Black Forest High Road","region":"Germany","climate":"forest","index":1116949,"lat":48.595,"lon":8.202,"roadClass":"primary","start":[48.623118,8.200688],"end":[48.595437,8.194092],"lengthM":3580,"gain":162,"low":892,"high":1007,"bend":140,"n":896,"scale":25.27686,"offset":[-1429.571,-3779.204],"grid":[175,80],"origin":[-966,-31310]},{"id":"rossfeld","name":"Rossfeld Panorama Road","region":"Germany","climate":"alpine","index":1133637,"lat":47.64,"lon":13.089,"roadClass":"tertiary","start":[47.652518,13.067678],"end":[47.642275,13.092224],"lengthM":4380,"gain":438,"low":770,"high":1185,"bend":204,"n":1096,"scale":25.75113,"offset":[-2265.474,-2788.168],"grid":[131,124],"origin":[-15993,-13936]},{"id":"ronda","name":"Ronda Road","region":"Spain","climate":"chaparral","index":1153169,"lat":36.605,"lon":-5.103,"roadClass":"primary","start":[36.621293,-5.069016],"end":[36.63294,-5.092664],"lengthM":5172,"gain":177,"low":1025,"high":1074,"bend":379,"n":1294,"scale":30.6805,"offset":[32.669,-3795.194],"grid":[88,132],"origin":[30370,-18139]},{"id":"tossa","name":"Costa Brava","region":"Spain","climate":"coast","index":1168667,"lat":41.742,"lon":2.973,"roadClass":"secondary","start":[41.739601,2.950643],"end":[41.751884,2.967001],"lengthM":4356,"gain":238,"low":47,"high":125,"bend":848,"n":1090,"scale":28.51676,"offset":[-2566.227,-1766.577],"grid":[100,99],"origin":[-18570,2671]},{"id":"toses","name":"Collada de Toses","region":"Spain","climate":"alpine","index":1181837,"lat":42.335,"lon":1.991,"roadClass":"primary","start":[42.332604,2.013718],"end":[42.347994,1.98418],"lengthM":5960,"gain":209,"low":1728,"high":1801,"bend":434,"n":1491,"scale":28.25188,"offset":[-1715.11,-2098.728],"grid":[114,151],"origin":[18695,2667]},{"id":"pyrenees","name":"Puerto del Cantó","region":"Spain","climate":"alpine","index":1203524,"lat":42.369,"lon":1.202,"roadClass":"primary","start":[42.37469,1.206092],"end":[42.374485,1.181772],"lengthM":4776,"gain":36,"low":1320,"high":1588,"bend":280,"n":1195,"scale":28.23661,"offset":[-2303.507,-1419.78],"grid":[72,135],"origin":[3366,-6335]},{"id":"douro","name":"Douro Valley","region":"Portugal","climate":"forest","index":1216829,"lat":41.155,"lon":-7.613,"roadClass":"primary","start":[41.155173,-7.588918],"end":[41.157097,-7.634872],"lengthM":3984,"gain":57,"low":74,"high":89,"bend":37,"n":997,"scale":28.77594,"offset":[-2504.379,-1151.662],"grid":[66,181],"origin":[20184,-193]},{"id":"estrela","name":"Serra da Estrela","region":"Portugal","climate":"alpine","index":1231766,"lat":40.321,"lon":-7.581,"roadClass":"secondary","start":[40.335985,-7.568683],"end":[40.32451,-7.575537],"lengthM":3568,"gain":247,"low":1273,"high":1486,"bend":416,"n":893,"scale":29.13899,"offset":[-1143.328,-2334.164],"grid":[92,99],"origin":[10454,-16684]},{"id":"applecross","name":"Bealach na Bà","region":"United Kingdom","climate":"alpine","index":1243553,"lat":57.417,"lon":-5.693,"roadClass":"tertiary","start":[57.407411,-5.672649],"end":[57.428373,-5.728347],"lengthM":5164,"gain":296,"low":346,"high":624,"bend":394,"n":1292,"scale":20.58146,"offset":[-2787.464,-1929.071],"grid":[181,228],"origin":[12200,10673]},{"id":"glencoe","name":"Glencoe","region":"United Kingdom","climate":"alpine","index":1288697,"lat":56.664,"lon":-4.975,"roadClass":"trunk","start":[56.66995,-5.017318],"end":[56.663299,-4.93414],"lengthM":5580,"gain":207,"low":106,"high":299,"bend":130,"n":1396,"scale":21.0029,"offset":[-3229.453,-1308.547],"grid":[104,305],"origin":[-25888,-6624]},{"id":"cat","name":"Cat and Fiddle","region":"United Kingdom","climate":"forest","index":1324605,"lat":53.245,"lon":-1.999,"roadClass":"trunk","start":[53.254088,-2.0128],"end":[53.235973,-1.978561],"lengthM":3580,"gain":68,"low":448,"high":514,"bend":193,"n":896,"scale":22.86975,"offset":[-1669.274,-1667.446],"grid":[147,163],"origin":[-9192,-10118]},{"id":"snake","name":"Snake Pass","region":"United Kingdom","climate":"forest","index":1351254,"lat":53.424,"lon":-1.829,"roadClass":"primary","start":[53.43234,-1.856414],"end":[53.405129,-1.82068],"lengthM":4380,"gain":18,"low":296,"high":453,"bend":143,"n":1096,"scale":22.77397,"offset":[-2485.811,-1634.979],"grid":[194,163],"origin":[-18185,-9285]},{"id":"blackmountain","name":"Black Mountain Pass","region":"United Kingdom","climate":"forest","index":1386164,"lat":51.85,"lon":-3.86,"roadClass":"primary","start":[51.831852,-3.861963],"end":[51.857648,-3.845487],"lengthM":3580,"gain":155,"low":341,"high":496,"bend":260,"n":896,"scale":23.60843,"offset":[-883.784,-1521.52],"grid":[179,119],"origin":[-1350,20198]},{"id":"snaefell","name":"Snaefell Mountain Road","region":"Isle of Man","climate":"coast","index":1410153,"lat":54.255,"lon":-4.453,"roadClass":"trunk","start":[54.272058,-4.445355],"end":[54.238479,-4.472948],"lengthM":4380,"gain":67,"low":405,"high":430,"bend":96,"n":1096,"scale":22.32645,"offset":[-1946.809,-2556.01],"grid":[227,139],"origin":[4972,-18993]},{"id":"troll","name":"Trollstigen","region":"Norway","climate":"alpine","index":1444994,"lat":62.459,"lon":7.669,"roadClass":"primary","start":[62.4592,7.677598],"end":[62.443453,7.660659],"lengthM":5556,"gain":412,"low":353,"high":762,"bend":473,"n":1390,"scale":17.6716,"offset":[-1167.766,-1036.76],"grid":[195,134],"origin":[4425,-223]},{"id":"geiranger","name":"Eagle Road","region":"Norway","climate":"alpine","index":1475294,"lat":62.121,"lon":7.168,"roadClass":"primary","start":[62.118651,7.182812],"end":[62.133083,7.182109],"lengthM":5160,"gain":471,"low":141,"high":611,"bend":471,"n":1291,"scale":17.8712,"offset":[-693.639,-1999.887],"grid":[165,125],"origin":[7710,2615]},{"id":"trans","name":"Transfăgărășan","region":"Romania","climate":"alpine","index":1499792,"lat":45.613,"lon":24.614,"roadClass":"primary","start":[45.609302,24.614461],"end":[45.62088,24.613058],"lengthM":3560,"gain":28,"low":1613,"high":1840,"bend":778,"n":891,"scale":26.7339,"offset":[-908.185,-1545.749],"grid":[99,67],"origin":[359,4117]},{"id":"transalp","name":"Transalpina","region":"Romania","climate":"alpine","index":1509098,"lat":45.346,"lon":23.672,"roadClass":"primary","start":[45.358118,23.663995],"end":[45.336898,23.673712],"lengthM":5536,"gain":230,"low":1936,"high":2128,"bend":711,"n":1385,"scale":26.86088,"offset":[-2342.2,-2067.458],"grid":[141,118],"origin":[-6263,-13491]},{"id":"adriatic","name":"Adriatic Highway","region":"Croatia","climate":"coast","index":1529891,"lat":44.578,"lon":15.015,"roadClass":"primary","start":[44.590689,14.997614],"end":[44.562867,15.023869],"lengthM":3980,"gain":15,"low":28,"high":212,"bend":200,"n":996,"scale":27.22288,"offset":[-2037.832,-2054.95],"grid":[162,126],"origin":[-13786,-14127]},{"id":"vrsic","name":"Vršič Pass","region":"Slovenia","climate":"alpine","index":1553291,"lat":46.435,"lon":13.744,"roadClass":"secondary","start":[46.440171,13.760024],"end":[46.412585,13.745585],"lengthM":6324,"gain":354,"low":1305,"high":1620,"bend":834,"n":1582,"scale":26.33932,"offset":[-890.309,-1358.44],"grid":[173,106],"origin":[12294,-5756]},{"id":"kotor","name":"Kotor Serpentine","region":"Montenegro","climate":"coast","index":1576375,"lat":42.4,"lon":18.786,"roadClass":"secondary","start":[42.421936,18.799021],"end":[42.403197,18.780979],"lengthM":6344,"gain":192,"low":697,"high":923,"bend":654,"n":1587,"scale":28.22267,"offset":[-1091.961,-3077.33],"grid":[137,101],"origin":[10704,-24423]},{"id":"tizi","name":"Tizi n’Tichka","region":"Morocco","climate":"desert","index":1594973,"lat":31.286,"lon":-7.384,"roadClass":"primary","start":[31.297353,-7.372961],"end":[31.27798,-7.376581],"lengthM":3576,"gain":141,"low":2103,"high":2211,"bend":293,"n":895,"scale":32.661,"offset":[-687.225,-1930.652],"grid":[107,74],"origin":[10502,-12639]},{"id":"chapman","name":"Chapman’s Peak Drive","region":"South Africa","climate":"coast","index":1605576,"lat":-34.078,"lon":18.361,"roadClass":"primary","start":[-34.067599,18.369946],"end":[-34.088443,18.355669],"lengthM":3576,"gain":151,"low":105,"high":173,"bend":506,"n":895,"scale":31.65546,"offset":[-1196.219,-1823.331],"grid":[116,86],"origin":[8248,-11578]},{"id":"frans","name":"Franschhoek Pass","region":"South Africa","climate":"chaparral","index":1618237,"lat":-33.915,"lon":19.166,"roadClass":"primary","start":[-33.93553,19.163443],"end":[-33.908583,19.157503],"lengthM":4376,"gain":252,"low":474,"high":723,"bend":332,"n":1095,"scale":31.71625,"offset":[-1538.909,-1393.742],"grid":[138,67],"origin":[-2362,22856]},{"id":"longtom","name":"Long Tom Pass","region":"South Africa","climate":"forest","index":1630768,"lat":-25.145,"lon":30.616,"roadClass":"primary","start":[-25.152314,30.624777],"end":[-25.141521,30.602609],"lengthM":3584,"gain":169,"low":2016,"high":2148,"bend":129,"n":897,"scale":34.59675,"offset":[-2008.804,-1542.469],"grid":[88,104],"origin":[8845,8143]},{"id":"hafeet","name":"Jebel Hafeet","region":"United Arab Emirates","climate":"desert","index":1642611,"lat":24.067,"lon":55.778,"roadClass":"tertiary","start":[24.058649,55.777189],"end":[24.087444,55.762926],"lengthM":5568,"gain":64,"low":685,"high":1033,"bend":443,"n":1393,"scale":34.89615,"offset":[-2257.793,-2965.996],"grid":[132,84],"origin":[-824,9296]},{"id":"jais","name":"Jebel Jais","region":"United Arab Emirates","climate":"desert","index":1657878,"lat":25.928,"lon":56.127,"roadClass":"tertiary","start":[25.937437,56.130724],"end":[25.920959,56.132507],"lengthM":6368,"gain":29,"low":873,"high":1231,"bend":421,"n":1593,"scale":34.3716,"offset":[-592.447,-1712.333],"grid":[103,57],"origin":[3729,-10506]},{"id":"hakone","name":"Hakone Turnpike","region":"Japan","climate":"forest","index":1668528,"lat":35.2,"lon":139.075,"roadClass":"tertiary","start":[35.213436,139.097837],"end":[35.186088,139.051534],"lengthM":5980,"gain":366,"low":705,"high":1000,"bend":158,"n":1496,"scale":31.23006,"offset":[-2804.39,-2159.711],"grid":[141,178],"origin":[20773,-14958]},{"id":"venus","name":"Venus Line","region":"Japan","climate":"alpine","index":1698114,"lat":36.109,"lon":138.18,"roadClass":"secondary","start":[36.115066,138.163717],"end":[36.096054,138.172508],"lengthM":3980,"gain":106,"low":1617,"high":1702,"bend":171,"n":996,"scale":30.87664,"offset":[-2128.059,-1315.997],"grid":[111,84],"origin":[-14644,-6753]},{"id":"bandai","name":"Bandai Azuma Skyline","region":"Japan","climate":"autumn","index":1710426,"lat":37.72,"lon":140.246,"roadClass":"primary","start":[37.694692,140.247109],"end":[37.732795,140.265565],"lengthM":6360,"gain":107,"low":1448,"high":1620,"bend":343,"n":1591,"scale":30.23123,"offset":[-561.771,-2095.304],"grid":[185,99],"origin":[976,28168]},{"id":"aso","name":"Milk Road","region":"Japan","climate":"alpine","index":1733514,"lat":32.995,"lon":131.0,"roadClass":"primary","start":[33.003769,131.00121],"end":[33.010573,131.039645],"lengthM":4780,"gain":53,"low":872,"high":934,"bend":126,"n":1196,"scale":32.05456,"offset":[-565.941,-2434.686],"grid":[91,155],"origin":[1129,-9762]},{"id":"hai","name":"Hải Vân Pass","region":"Vietnam","climate":"tropical","index":1751207,"lat":16.205,"lon":108.134,"roadClass":"primary","start":[16.196838,108.119659],"end":[16.185609,108.131584],"lengthM":4368,"gain":191,"low":336,"high":483,"bend":466,"n":1093,"scale":36.70007,"offset":[-2187.445,262.556],"grid":[73,87],"origin":[-15330,9086]},{"id":"oxley","name":"Oxley Highway","region":"Australia","climate":"forest","index":1760837,"lat":-31.458,"lon":152.167,"roadClass":"primary","start":[-31.414227,152.165595],"end":[-31.428463,152.192849],"lengthM":3972,"gain":128,"low":772,"high":846,"bend":316,"n":994,"scale":32.60127,"offset":[-782.81,-5791.854],"grid":[98,120],"origin":[-1334,-48717]},{"id":"gillies","name":"Gillies Range","region":"Australia","climate":"tropical","index":1775579,"lat":-17.213,"lon":145.718,"roadClass":"primary","start":[-17.219456,145.689993],"end":[-17.198458,145.698929],"lengthM":3960,"gain":33,"low":583,"high":787,"bend":587,"n":991,"scale":36.50675,"offset":[-3648.401,-2286.956],"grid":[104,63],"origin":[-29781,7187]},{"id":"ocean","name":"Great Ocean Road","region":"Australia","climate":"coast","index":1785104,"lat":-38.59,"lon":143.915,"roadClass":"primary","start":[-38.572117,143.963369],"end":[-38.600942,143.920812],"lengthM":5968,"gain":106,"low":2,"high":64,"bend":370,"n":1493,"scale":29.87271,"offset":[-308.273,-2639.24],"grid":[152,174],"origin":[42086,-19905]},{"id":"glorious","name":"Mount Glorious Road","region":"Australia","climate":"forest","index":1816031,"lat":-27.331,"lon":152.762,"roadClass":"secondary","start":[-27.332893,152.761666],"end":[-27.351014,152.769699],"lengthM":3448,"gain":40,"low":539,"high":683,"bend":234,"n":863,"scale":33.95214,"offset":[-681.581,-434.959],"grid":[98,70],"origin":[-330,2107]},{"id":"crown","name":"Crown Range Road","region":"New Zealand","climate":"alpine","index":1825480,"lat":-44.989,"lon":168.941,"roadClass":"secondary","start":[-44.995584,168.920637],"end":[-44.974017,168.950662],"lengthM":3980,"gain":156,"low":863,"high":1079,"bend":262,"n":996,"scale":27.02976,"offset":[-2238.816,-2328.692],"grid":[139,136],"origin":[-16032,7330]},{"id":"takaka","name":"Tākaka Hill","region":"New Zealand","climate":"forest","index":1847372,"lat":-41.026,"lon":172.907,"roadClass":"primary","start":[-41.020838,172.883852],"end":[-41.029454,172.929681],"lengthM":5560,"gain":55,"low":462,"high":677,"bend":561,"n":1391,"scale":28.8325,"offset":[-2613.38,-1482.937],"grid":[89,182],"origin":[-19440,-5746]}]`),pa=`C14H10Si2O4`,ma=`C50H80S`,ha=`Ca10P6O26H2`,ga=`C5H9NO2`,_a=e=>fe(e).frictionMu,eo=Object.fromEntries([pa,`SiO2`,`H2O`].map(e=>[e,Math.sqrt(_a(e)*_a(ma))]));async function to(e){let{deriveCompoundBundleWebGpu:t}=await _t(async()=>{let{deriveCompoundBundleWebGpu:e}=await import(`./recursiveCompoundPipeline-MhWk6HYB.js`).then(e=>e.t);return{deriveCompoundBundleWebGpu:e}},__vite__mapDeps([0,1,2]),import.meta.url),n=new Map;for(let r of[ma,pa,ha,ga]){let{bundle:i}=await t(e,r,{runLiveMd:!0,mdCellsPerSide:2,mdSteps:12,temperatureK:293}),a=i.mechanical,o=i.thermodynamic,s={rhoSolid:a.densityKgPerM3,bulkModulusPa:a.bulkModulusPa,shearModulusPa:a.shearModulusPa,meltTempK:o.meltingPointK,boilTempK:o.boilingPointK,cpJKgK:o.heatCapacityCpJPerKgK,thermalCondWMK:o.thermalConductivityWPerMK,latentHeatFusionJKg:o.latentHeatFusionJPerKg,latentHeatVapJKg:o.latentHeatVaporizationJPerKg};if(!Object.values(s).every(Number.isFinite)||s.rhoSolid<=0||s.shearModulusPa<=0)throw Error(`Invalid ULG mechanical closure for `+r);n.set(r,{...s,mdEnergyEv:o.mdEnergyEv,closureHash:i.closureHash})}return n}function no(e,t=293){return mt({bulkModulusPa:e.kVol,shearModulusPa:e.gShear,temperatureK:t,meltTemperatureK:e.tMelt})}function ro(e,t=.0055,n=.018){let r=(no(e.getMaterialInfo(ma)).friction+no(e.getMaterialInfo(pa)).friction)/2,i=t/n;return(r+i)/(1-r*i)}function io(e,t){return(ot(`SiO2`).frictionMu+no(e.getMaterialInfo(ma)).friction)*t/2}function ao(e,t,n,r){return X(t.map(t=>{if(t===`SiO2`&&r)return{...ot(t),frictionMu:2*r-no(e.getMaterialInfo(ma)).friction};if(![`C50H80S`,`C14H10Si2O4`,`C5H9NO2`,`Ca10P6O26H2`].includes(t))return t;let i=ot(t),a=e.getMaterialInfo(t),{rho0:o,kVol:s,gShear:c,tMelt:l,cp:u,kTh:d}=a,f=t===`Ca10P6O26H2`?e.getMaterialInfo(ga):a,p=no(f),m=9*f.kVol*f.gShear/(3*f.kVol+f.gShear),h=Math.max(.42,Math.min(2.35,(m/35e9)**.26));return{...i,rhoSolid:o,bulkModulusPa:s,shearModulusPa:c,meltTempK:l,cpJKgK:u,thermalCondWMK:d,youngsEffNorm:h,frictionMu:t===`C14H10Si2O4`&&n?2*n-no(e.getMaterialInfo(ma)).friction:p.friction,restitution:p.restitution}}))}var oo=new Map(fa.map(e=>[e.id,e])),so=new Map([...oo,...li]),co=e=>li.has(e)?!!aa:!!fo,lo=new URL(new URL(`roads-CZb_0jg_.bin`,import.meta.url).href,``+import.meta.url),uo=new URL(new URL(`index-m1pY4tWW.json`,import.meta.url).href,``+import.meta.url),fo,po,mo=e=>li.has(e)?`alaska`:oo.has(e)?`world`:null,ho=e=>li.has(e)?aa:fo;function go(e){let t=fa.at(-1),n=t.index+t.n*3+t.grid[0]*t.grid[1];if(e.byteLength!==n*2)throw Error(`Incomplete course data`);let r=ArrayBuffer.isView(e)?new Int16Array(e.buffer,e.byteOffset,n):new Int16Array(e);for(let e of fa){let t=e.low*10;for(let n=0;n<e.n;n++){let i=e.index+n*3,a=r[i],o=r[i+1],s=a*a+o*o;if(t+=r[i+2],(n===0?s!==0:s<1156||s>2116)||t<e.low*10-6||t>e.high*10+6)throw Error(`Invalid road data for `+e.name)}}globalThis.crossOriginIsolated&&typeof SharedArrayBuffer<`u`&&!(r.buffer instanceof SharedArrayBuffer)?(fo=new Int16Array(new SharedArrayBuffer(r.byteLength))).set(r):fo=r}async function _o(e){if(li.has(e))return function(){if(!aa)return oa??=fetch(si,{signal:AbortSignal.timeout(45e3)}).then(e=>{if(!e.ok)throw Error(`Could not load Alaska (`+e.status+`)`);return e.arrayBuffer()}).then(ca).finally(()=>{oa=null})}();fo||await(po||=fetch(lo,{signal:AbortSignal.timeout(15e3)}).then(e=>{if(!e.ok)throw Error(`Could not load roads (`+e.status+`)`);return e.arrayBuffer()}).then(go).finally(()=>{po=null}))}var es={boreal:[6517850,8419697,0xb6c8d0,`pine`],alpine:[8821091,9143931,0xbfd7ed,`redwood`],autumn:[8945745,8546131,0xf3dfbd,`maple`],forest:[6193227,7763046,0xabc6c5,`redwood`],tropical:[4819e3,7894360,0xb6e4ea,`palm`],desert:[0xc48e58,0xac6746,0xf6cb9e,`cactus`],chaparral:[0xb3a269,9598554,0xeedabe,`pine`],coast:[8558425,8814449,0xaddef0,`pine`]},ts=(e,t,n)=>Math.min(n,Math.max(t,e)),ns=(e,t,n)=>e+(t-e)*n,rs=(e,t)=>e*1048576+t,is={tertiary:11,secondary:12,primary:13,trunk:13.5,motorway:13.5},as=e=>is[e.roadClass];function os(e){if(li.has(e.id))return la(e);let t=[],n=0,r=0,i=e.low*10;for(let a=0;a<e.n;a++){let o=e.index+a*3;n+=fo[o],r+=fo[o+1],i+=fo[o+2],t.push({s:a*4,x:n/10,z:r/10,y:i/10})}return t}var ss=13.5,cs=ss*.5,ls=9.55,us=Object.freeze([`pacific`,`sierra`,`redwood`]);function ds(e,t,n){let r=n?-1:1;return r*(e.world?e.world.halfWidthAt(t,r)/2:3.4)}var fs=Object.freeze({pacific:Object.freeze({id:`pacific`,name:`Pacific Coast Highway`,lengthM:4500,prizeCash:600,skyTop:1920728,skyHorizon:0xfdba74,fogHex:0xe8cca6,groundHex:9141851,cliffHex:8154973,hasOcean:!0,baseElevationM:16,treeKind:`palm`,sunHex:0xfff0d4,curveAmp1:.0082,curveAmp2:.0046,hillAmp1:8.5,hillAmp2:4.8,seed:101}),sierra:Object.freeze({id:`sierra`,name:`Sierra Nevada Pass`,lengthM:4500,prizeCash:900,skyTop:988970,skyHorizon:0xf97316,fogHex:0xd6a67d,groundHex:0xa45b38,cliffHex:8665892,hasOcean:!1,treeKind:`cactus`,sunHex:0xffd19b,curveAmp1:.0108,curveAmp2:.0062,hillAmp1:11.2,hillAmp2:6,seed:207}),redwood:Object.freeze({id:`redwood`,name:`Redwood Highway`,lengthM:4500,prizeCash:1200,skyTop:413243,skyHorizon:0x99d5c9,fogHex:7642256,groundHex:3886379,cliffHex:4932152,hasOcean:!1,treeKind:`redwood`,sunHex:0xe6f7da,curveAmp1:.0096,curveAmp2:.0055,hillAmp1:9.8,hillAmp2:5.4,seed:319})});function ps(e,t){let n=Math.sin(e*127.1+t*311.7)*43758.5453123;return n-Math.floor(n)}function ms(e=`pacific`,{wet:t=!1}={}){if(so.has(e))return function(e){if(!co(e))throw Error(`Call loadAtlas before selecting a world road`);let t=so.get(e),n=function(e){let t=os(e),n=0;for(let e=0;e<t.length;e++){let r=t[Math.max(e-1,0)],i=t[Math.min(e+1,t.length-1)],a=Math.atan2(i.x-r.x,r.z-i.z);n+=Math.atan2(Math.sin(a-n),Math.cos(a-n));let o=(i.y-r.y)/(i.s-r.s);Object.assign(t[e],{yaw:n,slope:o,pitch:Math.atan(o),rightX:Math.cos(n),rightZ:Math.sin(n)})}for(let e=0;e<t.length;e++){let n=t[Math.max(e-1,0)],r=t[Math.min(e+1,t.length-1)];t[e].curvature=(r.yaw-n.yaw)/(r.s-n.s)}return t}(t),[r,i,a,o]=es[t.climate],s=as(t)/2,c=function(e,t,n){let r=new Map,i=new Map,a=li.has(t.id)?ua:function(e){let[t,n]=e.grid,r=fo.subarray(e.index+e.n*3,e.index+e.n*3+t*n),i=e.offset[0]-e.origin[0]/10,a=e.offset[1]-e.origin[1]/10;return(o,s)=>{let c=ts((o-i)/e.scale,0,n-1.001),l=ts((s-a)/e.scale,0,t-1.001),u=Math.floor(c),d=Math.floor(l),f=u+d*n;return ns(ns(r[f],r[f+1],c-u),ns(r[f+n],r[f+n+1],c-u),l-d)}}(t),o=e.length-1;for(let t=0;t<o;t++){let n=e[t],i=e[t+1];n.dx=i.x-n.x,n.dz=i.z-n.z,n.invLength2=1/(n.dx*n.dx+n.dz*n.dz);for(let e=Math.floor(n.x/32)-1;e<=Math.floor(n.x/32)+1;e++)for(let i=Math.floor(n.z/32)-1;i<=Math.floor(n.z/32)+1;i++){let n=rs(e,i);r.has(n)||r.set(n,[]),r.get(n).push(t)}}let s=function(e){function t(n,r){let i={lo:n,hi:r,x0:1/0,x1:-1/0,z0:1/0,z1:-1/0};if(r-n<=24)for(let t=n;t<=r;t++){let{x:n,z:r}=e[t];i.x0=Math.min(i.x0,n),i.x1=Math.max(i.x1,n),i.z0=Math.min(i.z0,r),i.z1=Math.max(i.z1,r)}else{let e=n+r>>1,a=i.a=t(n,e),o=i.b=t(e,r);i.x0=Math.min(a.x0,o.x0),i.x1=Math.max(a.x1,o.x1),i.z0=Math.min(a.z0,o.z0),i.z1=Math.max(a.z1,o.z1)}return i}let n=t(0,e.length-1);function r(e,t,n){let r=Math.max(e.x0-t,0,t-e.x1),i=Math.max(e.z0-n,0,n-e.z1);return r*r+i*i}function i(t,n,a,o){if(t.a){let e=r(t.a,n,a),s=r(t.b,n,a);Math.min(e,s)<=o.distance&&i(e<=s?t.a:t.b,n,a,o),Math.max(e,s)<=o.distance&&i(e<=s?t.b:t.a,n,a,o)}else for(let r=t.lo;r<t.hi;r++){let t=e[r],i=n-t.x,s=a-t.z,c=Math.min(1,Math.max(0,(i*t.dx+s*t.dz)*t.invLength2)),l=i-t.dx*c,u=s-t.dz*c,d=l*l+u*u;(d<o.distance||d===o.distance&&r<o.index)&&(o.distance=d,o.index=r)}}return function(e,t){let r={distance:1/0,index:0};return i(n,e,t,r),r.index}}(e),c=function(e,t,n){let r=new Float32Array(e.length).fill(n),i=r.slice(),a=2/Math.SQRT2,o=(2*(n+a))**2;for(let n=0;n<e.length;n++){let s=e[n],c=e[n+1];if(c&&s.yaw!==c.yaw){let e=c.yaw>s.yaw?i:r,t=4/(2*Math.sin(Math.abs(c.yaw-s.yaw)/2))*.7;e[n]=Math.min(e[n],t),e[n+1]=Math.min(e[n+1],t)}let l=t.get(rs(Math.floor(s.x/32),Math.floor(s.z/32)));for(let t of l){if(t>=n-5&&t<n+5)continue;let c=e[t],l=s.x-c.x,u=s.z-c.z,d=ts((l*c.dx+u*c.dz)*c.invLength2,0,1),f=c.dx*d-l,p=c.dz*d-u,m=f*f+p*p;if(m>=o)continue;let h=f*s.rightX+p*s.rightZ>0?i:r;h[n]=Math.min(h[n],Math.sqrt(m)/2-a)}}for(let e of[r,i]){let t=4/12;for(let r=0;r<e.length;r++)e[r]=Math.max(2.6,Math.min(e[r],r?e[r-1]+t:n));for(let n=e.length-2;n>=0;n--)e[n]=Math.min(e[n],e[n+1]+t)}return(e,t)=>{let n=t<0?r:i,a=ts(e/4,0,n.length-1),o=Math.min(Math.floor(a),n.length-2);return ns(n[o],n[o+1],a-o)}}(e,r,n),l=(n+17)**2;function u(t){let n=ts(Math.floor(t/4),0,o-1),r=e[n],i=e[n+1],a=(t-r.s)/4,s=ts(a,0,1),c=ns(r.yaw,i.yaw,s),l=Math.cos(c),u=Math.sin(c),d=4*(a-s);return{s:t,x:r.x+r.dx*s+u*d,z:r.z+r.dz*s-l*d,yaw:c,rightX:l,rightZ:u,fwdX:u,fwdZ:-l,curvature:d?0:ns(r.curvature,i.curvature,s)}}function d(e,t,n){return(t-e.x)*e.rightZ-(n-e.z)*e.rightX}function f(t,n,i=!1){let a=r.get(rs(Math.floor(t/32),Math.floor(n/32)));if(!a&&i)return null;let c=1/0,u=0,f=0,p=1,m=a?.length??0;for(let r=0;r<=m&&!(r===m&&(i||c<=729));r++){let i=r<m?a[r]:s(t,n),o=e[i],l=t-o.x,d=n-o.z,h=ts((l*o.dx+d*o.dz)*o.invLength2,0,1),g=l-h*o.dx,_=d-h*o.dz,v=g*g+_*_;v<c&&(c=v,u=i,f=h,p=d*o.dx-l*o.dz>=0?1:-1)}if(i&&c>l)return null;if(c<=l){let r=u;r>0&&d(e[r],t,n)<0?r--:r<o-1&&d(e[r+1],t,n)>0&&r++;let i=e[r],a=e[r+1],s=d(i,t,n),l=d(a,t,n);if(s>=0&&l<=0&&s>l){let e=s/(s-l),a=t-i.x-i.dx*e,o=n-i.z-i.dz*e;u=r,f=e,c=a*a+o*o,p=o*i.dx-a*i.dz>=0?1:-1}}let h=e[u],g=e[u+1];return{s:(u+f)*4,lateral:p*Math.sqrt(c),roadY:ns(h.y,g.y,f)}}function p(e,t){if(Math.min(e.edge,t.edge)>2)return!1;let n=e.x===t.x||e.z===t.z?2:2*Math.SQRT2;return e.edge<=0!=t.edge<=0&&Math.abs(e.y-t.y)>.2*n||Math.abs(e.s-t.s)>1.4*n}function m(e,t){let n=h(e,t);if(n.size)return n.size;let r=h(e+2,t),i=h(e,t+2),a=h(e+2,t+2);return n.size=p(n,r)||p(n,i)||p(r,a)||p(i,a)||p(r,i)?.5:2}function h(e,t){let r=rs(e,t),o=i.get(r);if(o)return o;if(e%2==0!=(t%2==0)){let n=Math.floor(e/2)*2,a=Math.floor(t/2)*2,s=h(n,a),c=h(e===n?e:n+2,t===a?t:a+2);if(!p(s,c)){let l=(e-n+t-a)/2;return o={x:e,z:t,y:ns(s.y,c.y,l),s:ns(s.s,c.s,l),lateral:ns(s.lateral,c.lateral,l),dist:ns(s.dist,c.dist,l),edge:ns(s.edge,c.edge,l)},i.set(r,o),o}}let s=f(e,t,!0),l=s?.lateral??100,u=Math.abs(l),d=u-(s?c(s.s,l):n),m=ts(d/17,0,1),g=a(e,t);return o={x:e,y:m===1?g:ns(s.roadY,g,m*m*(3-2*m)),z:t,dist:u,edge:d,lateral:l,s:s?.s??0},i.size>=38e4&&i.clear(),i.set(r,o),o}function g(e,t){let n=m(Math.floor(e/2)*2,Math.floor(t/2)*2),r=Math.floor(e/n)*n,i=Math.floor(t/n)*n,a=(e-r)/n,o=(t-i)/n,s=h(r+n,i),c=h(r,i+n);if(a+o<=1){let e=h(r,i);return{y:e.y+a*(s.y-e.y)+o*(c.y-e.y),dx:(s.y-e.y)/n,dz:(c.y-e.y)/n,edge:e.edge+a*(s.edge-e.edge)+o*(c.edge-e.edge),dist:e.dist+a*(s.dist-e.dist)+o*(c.dist-e.dist)}}let l=h(r+n,i+n);return{y:l.y+(a-1)*(l.y-c.y)+(o-1)*(l.y-s.y),dx:(l.y-c.y)/n,dz:(l.y-s.y)/n,edge:l.edge+(a-1)*(l.edge-c.edge)+(o-1)*(l.edge-s.edge),dist:l.dist+(a-1)*(l.dist-c.dist)+(o-1)*(l.dist-s.dist)}}function _(e,t,n){let r=g(e,t),i=r.dx*n.fwdX+r.dz*n.fwdZ,a=r.dx*n.rightX+r.dz*n.rightZ,o=r.edge<=0?pa:`SiO2`;return{x:e,z:t,y:r.y,slope:i,grade:i,cross:a,pitch:Math.atan(i),hasPuddle:!1,surfaceMatKey:o,frictionCoeff:eo[o]}}function v(t){let n=new Float32Array(e.length),r=1600;for(let i=0;i<=o;i++){let a=t?i:o-i;r=Math.min(3.2/Math.max(.001,Math.abs(e[a].curvature)),r+26.4),n[a]=Math.sqrt(r)}return n}let y=v(!1),b=v(!0);return{frame:u,vertex:h,cellSize:m,ground:g,project:f,locate:function(e,t){let n=f(e,t),r=u(n.s),i=r.x,a=r.z;return Object.assign(r,_(e,t,r),{lateral:n.lateral,centerX:i,centerZ:a})},sample:function(e,t){let n=u(e),r=n.x,i=n.z,a=r+n.rightX*t,o=i+n.rightZ*t;return Object.assign(n,_(a,o,n),{lateral:t,centerX:r,centerZ:i})},patch:_,height:a,advisory:function(e,t=1){return(t<0?b:y)[ts(Math.round(e/4),0,o)]},halfWidthAt:c}}(n,t,s);return{...t,samples:n,halfWidth:s,world:c,seed:Math.round(t.lat*137+t.lon*11),groundHex:r,cliffHex:i,fogHex:a,treeKind:o,skyHorizon:a,skyTop:4288170,sunHex:0xfff2df,hasOcean:!1,baseElevationM:n[0].y,props:[],puddles:[],prizeCash:Math.round((t.lengthM/8+t.bend/4)/10)*10}}(e);let n=fs[e]||fs.pacific,r=Math.floor(n.lengthM/4)+1,i=Array(r),a=0,o=0;for(let e=0;e<r;e+=1){let t=e*4,r=Math.min(1,t/240,(n.lengthM-t)/240),s=r*r*(3-2*r),c=Math.max(0,Math.min(1,(t-(n.id===`sierra`?395:155))/260,(n.lengthM-t)/260)),l=-c*c*(3-2*c)*.65*(Math.cos(.47*t*.012+n.seed*.1)*n.curveAmp1/.012+Math.cos(.47*t*.025+n.seed*.37)*n.curveAmp2/.025),u=(n.baseElevationM||0)+s*(Math.sin(t*.0085+n.seed*.2)*n.hillAmp1+Math.sin(t*.0235+n.seed*.45)*n.hillAmp2);if(e>0){let t=(i[e-1].yaw+l)/2;a+=Math.sin(t)*4,o-=Math.cos(t)*4}i[e]={s:t,x:a,y:u,z:o,yaw:l}}for(let e=0;e<r;e+=1){let t=i[Math.max(0,e-1)],n=i[Math.min(r-1,e+1)],a=i[e];a.curvature=(n.yaw-t.yaw)/(n.s-t.s),a.slope=(n.y-t.y)/(n.s-t.s),a.pitch=Math.atan(a.slope)}let s=[];for(let e=210;t&&e<n.lengthM-160;e+=260){let t=ps(e,n.seed);t<.72&&s.push({sStart:e,sEnd:e+22+t*18,laneOffset:(ps(e+9,n.seed)-.5)*7.2,halfWidth:2.3+ps(e+17,n.seed)*1.1})}let c=[],l=1;for(let e=48;e<n.lengthM-40;e+=22){let t=i[Math.min(r-1,Math.floor(e/4))],a=ps(e,n.seed+5),o=a<.5?-1:1;n.hasOcean&&o===-1||Math.abs(t.curvature)>.00175?c.push({id:l++,kind:`barrier`,matKey:`Ca3SiO5`,s:e,lateral:o*7.9,broken:!1}):a>.36&&c.push({id:l++,kind:`fence`,matKey:`C10H14O5`,s:e,lateral:o*8.25,broken:!1}),Math.abs(t.curvature)>.00225&&(e%44==4||e%44==26)&&c.push({id:l++,kind:`sign`,matKey:`Fe`,s:e,lateral:(t.curvature>0?-1:1)*8.95,broken:!1})}return{...n,samples:i,puddles:s,props:c}}var hs=e=>Math.max(-96,Math.min(96,e));function gs(e,t,n,r){let i=hs(t);return(n-(i===t?0:r*e.rightZ/e.rightX))/(1-e.curvature*i)}function _s(e,t,n){return Math.abs(t)>96?n/e.rightX:n}var ec=e=>Math.max(0,Math.min(1,e));function tc(e,t,n,r){let i=Math.abs(n);if(e.hasOcean&&n<0){let e=ec((i-13)/30);return(-3.5-r)*e*e*(3-2*e)}let a=ec((i-ls)/8),o=ec((i-16)/60),s=Math.sin(.032*t+.026*n)+Math.sin(.039*n-.022*t+e.seed),c=Math.sin(t*.23+n*.15)*Math.cos(.33*n-t*.15),l=ps(t*17+n,e.seed)-.5;return a*(c*.24+l*.18)+o*(3.6+2.25*s)}function nc(e,t,n,r,i){let a=Math.sign(n),o=Math.floor(Math.abs(n)/4)*4,s=Math.max(ls,o)*a,c=(o+4)*a,l=Math.floor(t/4)*4,u=(n-s)/(c-s),d=(t-l)/4,f=tc(e,l,s,r-i*d*4),p=tc(e,l,c,r-i*d*4),m=tc(e,l+4,s,r+i*(1-d)*4),h=tc(e,l+4,c,r+i*(1-d)*4),g=a>0?u+d<=1:u<=d,_=a>0?g?p-f:h-m:g?h-m:p-f,v=g?m-f:h-p;return{offset:g?f+u*_+d*v:h+(u-1)*_+(d-1)*v,side:_/(c-s),grade:v/4}}function rc(e,t,n=0){let r=Number(t)||0;if(e.world)return e.world.sample(r,n);let i=Math.max(0,Math.min(e.lengthM,r)),a=i/4,o=Math.min(e.samples.length-2,Math.floor(a)),s=o+1,c=Math.max(0,Math.min(1,a-o)),l=e.samples[o],u=e.samples[s],d=l.x+(u.x-l.x)*c,f=l.y+(u.y-l.y)*c,p=l.z+(u.z-l.z)*c-(r-i),m=l.yaw+(u.yaw-l.yaw)*c,h=l.pitch+(u.pitch-l.pitch)*c,g=l.curvature+(u.curvature-l.curvature)*c,_=l.slope+(u.slope-l.slope)*c,v=Math.abs(n),y=pa,b=!1;if(v>6.75)y=`SiO2`;else for(let t=0;t<e.puddles.length;t+=1){let i=e.puddles[t];if(r>=i.sStart&&r<=i.sEnd&&Math.abs(n-i.laneOffset)<=i.halfWidth){y=`H2O`,b=!0;break}}let x=Math.cos(m),S=Math.sin(m),C=hs(n),w=r===i?(u.y-l.y)/4:0,T=v>9.55?nc(e,r,n,f,w):null,E=(w+(T?.grade||0))/(1-C*g),D=C===n?T?.side||0:((T?.side||0)-E*S)/x;return{s:r,x:d+x*C+(n-C),centerX:d,y:f+(T?.offset||0),z:p+S*C,centerZ:p,yaw:m,pitch:T?Math.atan(E):h,curvature:g,grade:E,cross:D,slope:T?E:_,rightX:x,rightZ:S,fwdX:Math.sin(m),fwdZ:-Math.cos(m),surfaceMatKey:y,frictionCoeff:eo[y],hasPuddle:b}}function ic(e,t){let n=t.bike;return e.world&&n.lastS===t.s&&n.lastLateral===t.lateral&&!t.crash?e.world.locate(n.worldX,n.worldZ):rc(e,t.s,t.lateral)}function ac(e,t,n,r,i,a){let o=[[e,r,i],[r,t,a],[i,a,n]],s=[[1,0,0],[0,1,0],[0,0,1]];for(let e=0;e<14;e+=1)for(let e=0;e<3;e+=1)for(let t=e+1;t<3;t+=1){let n=o[e][t];if(Math.abs(n)<1e-12)continue;let r=(o[t][t]-o[e][e])/(2*n),i=r>=0?1/(r+Math.sqrt(1+r*r)):-1/(-r+Math.sqrt(1+r*r)),a=1/Math.sqrt(1+i*i),c=i*a,l=o[e][e],u=o[t][t];o[e][e]=l-i*n,o[t][t]=u+i*n,o[e][t]=0,o[t][e]=0;for(let n=0;n<3;n+=1){if(n===e||n===t)continue;let r=o[n][e],i=o[n][t];o[n][e]=a*r-c*i,o[e][n]=o[n][e],o[n][t]=c*r+a*i,o[t][n]=o[n][t]}for(let n=0;n<3;n+=1){let r=s[n][e],i=s[n][t];s[n][e]=a*r-c*i,s[n][t]=c*r+a*i}}s[0][0]*(s[1][1]*s[2][2]-s[1][2]*s[2][1])-s[0][1]*(s[1][0]*s[2][2]-s[1][2]*s[2][0])+s[0][2]*(s[1][0]*s[2][1]-s[1][1]*s[2][0])<0&&(s[0][2]=-s[0][2],s[1][2]=-s[1][2],s[2][2]=-s[2][2]);let c=s[0][0]+s[1][1]+s[2][2],l,u,d,f;if(c>0){let e=Math.sqrt(c+1)*2;f=.25*e,l=(s[2][1]-s[1][2])/e,u=(s[0][2]-s[2][0])/e,d=(s[1][0]-s[0][1])/e}else if(s[0][0]>s[1][1]&&s[0][0]>s[2][2]){let e=Math.sqrt(1+s[0][0]-s[1][1]-s[2][2])*2;f=(s[2][1]-s[1][2])/e,l=.25*e,u=(s[0][1]+s[1][0])/e,d=(s[0][2]+s[2][0])/e}else if(s[1][1]>s[2][2]){let e=Math.sqrt(1+s[1][1]-s[0][0]-s[2][2])*2;f=(s[0][2]-s[2][0])/e,l=(s[0][1]+s[1][0])/e,u=.25*e,d=(s[1][2]+s[2][1])/e}else{let e=Math.sqrt(1+s[2][2]-s[0][0]-s[1][1])*2;f=(s[1][0]-s[0][1])/e,l=(s[0][2]+s[2][0])/e,u=(s[1][2]+s[2][1])/e,d=.25*e}let p=Math.hypot(l,u,d,f)||1;return{moments:[Math.max(1e-8,o[0][0]),Math.max(1e-8,o[1][1]),Math.max(1e-8,o[2][2])],R:s,quat:[l/p,u/p,d/p,f/p]}}function oc(e,t){return[e[3]*t[0]+t[3]*e[0]+(e[1]*t[2]-e[2]*t[1]),e[3]*t[1]+t[3]*e[1]+(e[2]*t[0]-e[0]*t[2]),e[3]*t[2]+t[3]*e[2]+(e[0]*t[1]-e[1]*t[0]),e[3]*t[3]-(e[0]*t[0]+e[1]*t[1]+e[2]*t[2])]}function sc(e,t){let n=2*(e[1]*t[2]-e[2]*t[1]),r=2*(e[2]*t[0]-e[0]*t[2]),i=2*(e[0]*t[1]-e[1]*t[0]);return[t[0]+e[3]*n+(e[1]*i-e[2]*r),t[1]+e[3]*r+(e[2]*n-e[0]*i),t[2]+e[3]*i+(e[0]*r-e[1]*n)]}function cc(e=[]){let t=e.length,n=0;for(let t of e)n+=t.particles?.length||0;let r=new Float32Array(Math.max(1,t)*24),i=new Float32Array(Math.max(1,n)*4),a=new Float32Array(Math.max(1,n)*4),o=new Float32Array(Math.max(1,n)*8),s=0,c=.05;for(let n=0;n<t;n+=1){let t=e[n],l=t.particles||[],u=s,d=l.length,f=t.isStatic===!0||Number(t.mass)===0,p=0,m=0,h=0,g=0;for(let e of l){let t=Math.max(1e-8,Number(e.mass??1));p+=t,m+=t*(Number(e.localPos?.[0])||0),h+=t*(Number(e.localPos?.[1])||0),g+=t*(Number(e.localPos?.[2])||0)}p>0&&(m/=p,h/=p,g/=p);let _=Number(t.mass)>0?Number(t.mass)/Math.max(1e-12,p):1,v=f?0:p*_,y=0,b=0,x=0,S=0,C=0,w=0,T=0,E=[];for(let e of l){let n=Math.max(1e-8,Number(e.mass??1))*_,r=Math.max(1e-4,Number(e.radius??.25));r>c&&(c=r);let i=(Number(e.localPos?.[0])||0)-m,a=(Number(e.localPos?.[1])||0)-h,o=(Number(e.localPos?.[2])||0)-g,s=.4*n*r*r;y+=n*(a*a+o*o)+s,b+=n*(i*i+o*o)+s,x+=n*(i*i+a*a)+s,S-=n*i*a,C-=n*i*o,w-=n*a*o,T=Math.max(T,Math.hypot(i,a,o)+r),E.push({rx:i,ry:a,rz:o,r,m:n,cohesion:Number(e.cohesion??t.cohesion??0),matId:Number(e.materialId??t.materialId??0)})}let D=ac(y,b,x,S,C,w),O=t.quaternion||[0,0,0,1],k=Math.hypot(...O)||1,A=O.map(e=>e/k),j=oc(A,D.quat),M=Math.hypot(...j)||1,N=j.map(e=>e/M),P=sc(A,[m,h,g]),F=[(Number(t.position?.[0])||0)+P[0],(Number(t.position?.[1])||0)+P[1],(Number(t.position?.[2])||0)+P[2]],I=[Number(t.velocity?.[0])||0,Number(t.velocity?.[1])||0,Number(t.velocity?.[2])||0],L=[Number(t.angularVelocity?.[0])||0,Number(t.angularVelocity?.[1])||0,Number(t.angularVelocity?.[2])||0],ee=sc([-N[0],-N[1],-N[2],N[3]],L),R=[D.moments[0]*ee[0],D.moments[1]*ee[1],D.moments[2]*ee[2]],z=f?[0,0,0]:sc(N,R),B=n*24;r[B+0]=F[0],r[B+1]=F[1],r[B+2]=F[2],r[B+3]=v,r[B+4]=N[0],r[B+5]=N[1],r[B+6]=N[2],r[B+7]=N[3],r[B+8]=v*I[0],r[B+9]=v*I[1],r[B+10]=v*I[2],r[B+11]=Number(t.linearDrag??0),r[B+12]=z[0],r[B+13]=z[1],r[B+14]=z[2],r[B+15]=Number(t.angularDrag??0),r[B+16]=D.moments[0],r[B+17]=D.moments[1],r[B+18]=D.moments[2],r[B+19]=T,r[B+20]=Number(t.materialId??0),r[B+21]=Number(t.flags??0),r[B+22]=u,r[B+23]=d;let V=[-D.quat[0],-D.quat[1],-D.quat[2],D.quat[3]];for(let e of E){let t=sc(V,[e.rx,e.ry,e.rz]),r=s*4;i[r+0]=t[0],i[r+1]=t[1],i[r+2]=t[2],i[r+3]=e.r,a[r+0]=n,a[r+1]=e.m,a[r+2]=e.matId,a[r+3]=e.cohesion;let c=sc(N,t),l=s*8;o[l+0]=F[0]+c[0],o[l+1]=F[1]+c[1],o[l+2]=F[2]+c[2],o[l+3]=e.r,o[l+4]=I[0]+(L[1]*c[2]-L[2]*c[1]),o[l+5]=I[1]+(L[2]*c[0]-L[0]*c[2]),o[l+6]=I[2]+(L[0]*c[1]-L[1]*c[0]),o[l+7]=n,s+=1}}return Object.freeze({bodyCount:t,particleCount:n,maxParticleRadius:c,bodiesBufData:r,localPosBufData:i,localMetaBufData:a,worldParticlesInit:o})}Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,VERTEX:32,UNIFORM:64,STORAGE:128}),Object.freeze({id:`particle-rigid-dynamics`,lawNodeId:`law:particle-rigid-dynamics`,orderConstraint:`after:scale-atlas-multipole-gravity`,adapterMode:t.SOLID_PROXY,spatialAuthority:ue.CANONICAL_SS_EPOCH,reads:Object.freeze([`solid-rigid-frames`,`solid-local-particles`,`solid-external-wrench`,`canonical-ss-epoch`]),writes:Object.freeze([`solid-rigid-frames`,`solid-world-particles`]),accumulates:Object.freeze([`solid-wrench-accumulators`,`solid-rigid-telemetry`]),pairedVolumeState:Object.freeze({v0Lane:`solid-local-particles.radius`,jLane:`solid-rigid-frames.quat`}),conservedQuantities:Object.freeze([`mass`,`linear-momentum`,`angular-momentum`]),validityDomain:Object.freeze({requiresNonDegenerateInertia:!0,maxCflDisplacementRadii:.5}),fallbackPolicy:e.EXACT_SUBSTEP,scaleRangeM:Object.freeze([.001,1e8]),fundamentalLaws:Object.freeze([`rigid-body-se3-dlm-symplectic`,`hertz-mindlin-jkr-cohesive-contact`,`coulomb-friction-rolling-resistance`,`mutual-gravitational-coupling`])}),`${r({bufferName:`ss_dir`})}`;var lc=`peercompute.ulg.articulated-rigid-joints.v1`,uc=Object.freeze({BALL_SOCKET:0,REVOLUTE_HINGE:1,PRISMATIC_SLIDER:2,SPRING_DAMPER:3,BREAKABLE_WELD:4});function dc(e){if(typeof e==`number`)return Number.isFinite(e)?e:null;if(typeof e==`string`){let t=e.trim();if(!t)return null;let n=Number(t);return Number.isFinite(n)?n:null}return null}function fc(e,t=[0,0,1]){let n=Number(e?.[0])||0,r=Number(e?.[1])||0,i=Number(e?.[2])||0,a=Math.hypot(n,r,i);return a>1e-8?[n/a,r/a,i/a]:[...t]}function pc(e){if(typeof e==`number`&&Number.isInteger(e)&&e>=0&&e<=4)return e;let t=String(e||`ball`).trim().toLowerCase();return t===`hinge`||t===`revolute`||t===`revolute_hinge`?uc.REVOLUTE_HINGE:t===`slider`||t===`prismatic`||t===`piston`||t===`prismatic_slider`?uc.PRISMATIC_SLIDER:t===`spring`||t===`spring_damper`?uc.SPRING_DAMPER:t===`weld`||t===`breakable_weld`||t===`fixed`?uc.BREAKABLE_WELD:uc.BALL_SOCKET}function mc(e=[],t=null,n=32){let r=e=>!Number.isInteger(e)||e<0?!1:!t||(t[e*n+3]||0)>0,i=new Map,a=new Int32Array(e.length),o=0;for(let t=0;t<e.length;t+=1){let n=e[t],s=Number.isInteger(n.bodyA)?n.bodyA:-1,c=Number.isInteger(n.bodyB)?n.bodyB:-1,l=r(s)?i.get(s)||new Set:null,u=r(c)?i.get(c)||new Set:null,d=0;for(;l&&l.has(d)||u&&u.has(d);)d+=1;a[t]=d,d+1>o&&(o=d+1),l&&(l.add(d),i.set(s,l)),u&&(u.add(d),i.set(c,u))}return{colors:a,colorCount:Math.max(0,o)}}function hc(e=[],t=null,n=32){let r=Array.isArray(e)?e.length:0,i=new Float32Array(Math.max(1,r)*24);if(r===0)return Object.freeze({schema:lc,count:0,colorCount:0,data:i});let{colors:a,colorCount:o}=mc(e,t,n),s=(e,r,i)=>{let a=[Number(r?.[0])||0,Number(r?.[1])||0,Number(r?.[2])||0];return i||!t||e<0||e*n+31>=t.length?a:function(e,t){let n=2*(e[1]*t[2]-e[2]*t[1]),r=2*(e[2]*t[0]-e[0]*t[2]),i=2*(e[0]*t[1]-e[1]*t[0]);return[t[0]+e[3]*n+(e[1]*i-e[2]*r),t[1]+e[3]*r+(e[2]*n-e[0]*i),t[2]+e[3]*i+(e[0]*r-e[1]*n)]}([t[e*n+28],t[e*n+29],t[e*n+30],t[e*n+31]],a)};for(let t=0;t<r;t+=1){let n=e[t],r=Number.isInteger(n.bodyA)?n.bodyA:0,o=Number.isInteger(n.bodyB)?n.bodyB:-1,c=pc(n.type),l=n.inPrincipalFrame===!0,u=s(r,n.anchorA||[0,0,0],l),d=o>=0?s(o,n.anchorB||[0,0,0],l):[Number(n.anchorB?.[0])||0,Number(n.anchorB?.[1])||0,Number(n.anchorB?.[2])||0],f=fc(s(r,n.axisA||[0,0,1],l),[0,0,1]),p=fc(o>=0?s(o,n.axisB||n.axisA||[0,0,1],l):n.axisB||n.axisA||[0,0,1],[0,0,1]),m=c===uc.SPRING_DAMPER?Math.max(.1,Number(n.stiffness??60)):Math.max(0,Number(n.compliance??0)),h=Math.max(0,Number(n.breakImpulse??0)),g=c===uc.SPRING_DAMPER?Math.max(0,Number(n.restLength??1.5)):Number.isFinite(Number(n.limitMin))?Number(n.limitMin):1,_=Number.isFinite(Number(n.limitMax))?Number(n.limitMax):-1,v=Number.isFinite(Number(n.motorTargetVel))?Number(n.motorTargetVel):0,y=Math.max(0,Number(n.motorMaxTorque??n.motorMaxForce??0)),b=Math.max(0,Number(n.damping??(c===uc.SPRING_DAMPER?3.5:.08))),x=t*24;i[x+0]=r,i[x+1]=o,i[x+2]=c,i[x+3]=a[t],i[x+4]=u[0],i[x+5]=u[1],i[x+6]=u[2],i[x+7]=m,i[x+8]=d[0],i[x+9]=d[1],i[x+10]=d[2],i[x+11]=h,i[x+12]=f[0],i[x+13]=f[1],i[x+14]=f[2],i[x+15]=g,i[x+16]=p[0],i[x+17]=p[1],i[x+18]=p[2],i[x+19]=_,i[x+20]=v,i[x+21]=y,i[x+22]=b,i[x+23]=n.broken?1:n.reverseAtLimits?-1:0}return Object.freeze({schema:lc,count:r,colorCount:o,data:i})}var gc=Object.freeze({COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128});function _c(e,{bodiesBuf:t,bodyCount:n=0,jointSpecs:r=[],bodiesData:i=null,bodyStride:a=32,iterations:o=4,label:s=`ulg-articulated-joints`}={}){let c=hc(r,i,a),l=c.count,u=c.colorCount,d=Math.max(1,Math.min(12,Math.trunc(o))),f=e.createBuffer({label:`${s}-joints`,size:Math.max(96,c.data.byteLength),usage:gc.STORAGE|gc.COPY_DST|gc.COPY_SRC});e.queue.writeBuffer(f,0,c.data);let p=Math.max(1,d*Math.max(1,u)),m=[],h=Y(e,{cacheKey:`ulg-articulated-joints.v1`,label:`${s}-pipe`,code:`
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
`,entryPoint:`solve_articulated_joints`,bindings:[q(0,`uniform`),q(1,`storage`),q(2,`storage`)]}),g=[];for(let n=0;n<p;n+=1){let r=e.createBuffer({label:`${s}-params-${n}`,size:32,usage:gc.UNIFORM|gc.COPY_DST});m.push(r),g.push(he(e,{layout:h.bindGroupLayout,label:`${s}-bg-${n}`,entries:[{binding:0,resource:{buffer:r}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:f}}]}))}let _=-1,v=Math.max(1,Math.ceil(l/64)),y=!1;return Object.freeze({schema:lc,jointCount:l,colorCount:u,getResidentJointsBuffer:()=>f,encodeIntoPass:function(t,r){if(y||l===0||u===0)return;(function(t){if(l===0||Math.abs(t-_)<1e-9)return;_=t;let r=0;for(let i=0;i<d;i+=1)for(let a=0;a<u;a+=1){let o=new ArrayBuffer(32);new Uint32Array(o,0,4).set([n,l,a,i]),new Float32Array(o,16,4).set([t,.24,.26,.002]),e.queue.writeBuffer(m[r],0,o),r+=1}})(r),t.setPipeline(h.pipeline);let i=0;for(let e=0;e<d;e+=1)for(let e=0;e<u;e+=1)t.setBindGroup(0,g[i]),t.dispatchWorkgroups(v),i+=1},setJointMotor:function(t,{targetVel:n=0,maxTorque:r=null,maxForce:i=null,damping:a=null}={}){if(y||t<0||t>=l)return;let o=t*24,s=dc(n),u=dc(r??i),d=dc(a),p=new Float32Array([s===null?c.data[o+20]:s,u===null?c.data[o+21]:Math.max(0,u),d===null?c.data[o+22]:Math.max(0,d),c.data[o+23]]);c.data[o+20]=p[0],c.data[o+21]=p[1],c.data[o+22]=p[2],e.queue.writeBuffer(f,t*96+80,p)},dispose:function(){if(!y){y=!0;try{f.destroy()}catch{}for(let e of m)try{e.destroy()}catch{}}}})}var el=Object.freeze({Gear:10,Torus:11,GripperJaw:12,Crucible:13,Beam:14,Arch:15}),tl=`peercompute.ulg.ppf-contact-events.v1`,nl=Object.freeze({id:`ipc-ppf-contact-zero-cas@2`,schema:`ulg2.ipc-ppf-contact-zero-cas.v2`,targetModule:`ulg-core/operators/ipcPpfContactGpu.js`,ipcStatusBits:gt,capabilities:Object.freeze([`ipc-c2-log-barrier-symbolic-ad`,`zero-cas-colored-gauss-seidel`,`newton3-linear-angular-conservation`,`fail-closed-err-capacity`])}),rl=Object.freeze({HERTZ_MINDLIN:`hertz-mindlin`,PPF:`ppf`});function il(e,t=rl.PPF){let n=String(e??``).trim().toLowerCase();return n===`ppf`||n===`cubic-barrier`||n===`peercompute-ppf`||n===`1`?rl.PPF:n===`hertz-mindlin`||n===`hertz`||n===`penalty`||n===`dem`||n===`0`?rl.HERTZ_MINDLIN:t}var al=Object.freeze({id:`ppf-contact-solver`,lawNodeId:`law:ppf-contact-solver`,orderConstraint:`after:hybrid-rigid-integrate`,adapterMode:t.SOLID_PROXY,spatialAuthority:ue.CANONICAL_SS_EPOCH,reads:Object.freeze([`hybrid-rigid-frames`,`solid-local-particles`,`hybrid-world-particles`,`gate12-material-lut`,`canonical-ss-epoch`]),writes:Object.freeze([`hybrid-rigid-frames`,`hybrid-world-particles`]),accumulates:Object.freeze([`ppf-contact-manifolds`,`ppf-support-bracing`]),pairedVolumeState:Object.freeze({v0Lane:`local-particles.rest_vol`,jLane:`hybrid-rigid-frames.thermo_scale.y`}),conservedQuantities:Object.freeze([`linear-momentum`,`angular-momentum`]),validityDomain:Object.freeze({barrierGapRangeM:[.004,.12],iterationsRange:[1,24]}),fallbackPolicy:e.EXACT_SUBSTEP,scaleRangeM:Object.freeze([.01,100]),fundamentalLaws:Object.freeze([`ando-2024-cubic-barrier-ppf`,`regularized-coulomb-friction`,`exact-analytic-obb-cylinder-sphere-sdf`,`directional-gram-jacobi-shock-bracing`,`split-impulse-se3-restitution`,`pugh-brittle-impact-fracture`])});function ol(e,t){if(typeof e==`number`)return Number.isFinite(e)?e:t;if(typeof e==`string`){let n=e.trim();if(!n)return t;let r=Number(n);return Number.isFinite(r)?r:t}return t}var sl=Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128,INDIRECT:256}),cl=`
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
`,ll=`
${cl}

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
`,ul=r({bufferName:`ss_dir`}),dl=`
${cl}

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
`,fl=`
${cl}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(2) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(3) var<storage, read> joints: array<JointRow>;
@group(0) @binding(4) var<storage, read_write> candidate_pairs: array<vec2<u32>>;
@group(0) @binding(5) var<storage, read_write> pair_meta: array<atomic<u32>>;
@group(0) @binding(6) var<storage, read_write> contact_meta: array<atomic<u32>>;
${ul}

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
`,pl=`
${cl}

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
`,ml=`
${cl}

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
`,hl=`
${cl}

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
`,gl=`
${cl}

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
`,_l=`
${cl}
${n}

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
`,eu=`
${cl}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(3) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(4) var<storage, read> world_parts_in: array<WorldPart>;
@group(0) @binding(5) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(6) var<storage, read> active_counters: array<u32>;
@group(0) @binding(7) var<storage, read_write> grain_deltas: array<vec4<f32>>;
${ul}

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
`,tu=`
${cl}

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
`,nu=`
${cl}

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
`;function ru(e,{bodiesBuf:t,localPartBuf:n,worldPartBuf:r,matLutBuf:i,particleDirectoryBuf:a,scaleChart:o=null,activeCntBuf:s,jointsBuf:c=null,jointCount:l=0,bodyCount:u=0,particleCount:d=0,matCount:f=1,maxBodyBoundRadius:p=.65,boxMin:m=[-6.5,0,-6.5],boxMax:h=[6.5,16,6.5],pGridOrigin:g=[-7,-.5,-7],pCellSize:_=.5,pGridX:v=8,pGridY:y=8,pGridZ:b=8,iterations:x=8,barrierGap:S=.016,stiffnessScale:C=1,frictionEps:w=.002,frictionScale:T=1,maxContacts:E=null,maxCandidatePairs:D=null,maxContactEvents:O=null,enableContactEvents:k=!1,label:A=`ulg-ppf-contact`}={}){if(!a)throw TypeError(`createPpfContactSolverWebGpu requires canonical SSE1 particleDirectoryBuf`);let j=Math.max(16777216,Number(e.limits?.maxStorageBufferBindingSize)||0x8000000),M=(e,t)=>Math.min(j,Math.max(t,e)),N=Math.max(.15,ol(p,.65)),P=Math.max(.48,2.04*N+.32),F=2,I=2,L=2;for(let e=0;e<32;e+=1){let t=Math.max(1,h[0]-m[0]+P*2),n=Math.max(1,h[1]-m[1]+P*2),r=Math.max(1,h[2]-m[2]+P*2);if(F=Math.max(2,Math.ceil(t/P)),I=Math.max(2,Math.ceil(n/P)),L=Math.max(2,Math.ceil(r/P)),F*I*L<=32e3)break;e<31&&(P*=1.15)}let ee=F*I*L,R=D!==null&&Number.isFinite(Number(D))&&Number(D)>0?Math.max(1,Math.trunc(Number(D))):Math.min(262144,Math.max(2048,u*32)),z=E!==null&&Number.isFinite(Number(E))&&Number(E)>0?Math.max(1,Math.trunc(Number(E))):Math.min(262144,Math.max(2048,u*36)),B=O!==null&&Number.isFinite(Number(O))&&Number(O)>0?Math.max(1,Math.trunc(Number(O))):Math.min(65536,Math.max(1024,u*24)),V=!!k,te=Math.max(1,Math.min(V?12:13,Math.trunc(ol(x,8)))),H=Math.max(.004,Math.min(.12,ol(S,.016))),ne=Math.max(.1,Math.min(10,ol(C,1))),re=Math.max(1e-4,Math.min(.05,ol(w,.002))),ie=Math.max(0,Math.min(2.5,ol(T,1))),ae=e.createBuffer({label:`${A}-params`,size:192,usage:sl.UNIFORM|sl.COPY_DST}),U=e.createBuffer({label:`${A}-prev-bodies`,size:M(Math.max(1,u)*64,64),usage:sl.STORAGE}),oe=e.createBuffer({label:`${A}-body-stats`,size:M(Math.max(1,u)*32,32),usage:sl.STORAGE}),W=e.createBuffer({label:`${A}-body-accum`,size:M(Math.max(1,u)*80,80),usage:sl.STORAGE}),G=e.createBuffer({label:`${A}-grain-deltas`,size:M(Math.max(1,d)*32,32),usage:sl.STORAGE}),K=pe(e,{label:`${A}-bodies-ss`,chart:o,level:1,domainMinM:[m[0]-P,m[1]-P,m[2]-P],domainMaxM:[h[0]+P,h[1]+P,h[2]+P],cellSizeM:P,tileDims:[F,I,L],entityBuf:t,entityCount:u,entityCapacity:Math.max(1,u),entityStrideFloats:32,ingestionMode:_e.AABB_BODIES,activeFilter:pt.HYBRID_BODY_INTACT,aabbPadM:H+.03,radiusScale:1}),se=e.createBuffer({label:`${A}-candidate-pairs`,size:M(R*8,8),usage:sl.STORAGE}),ce=Math.min(R,Math.floor(se.size/8)),J=e.createBuffer({label:`${A}-pair-meta`,size:16,usage:sl.STORAGE|sl.COPY_SRC|sl.COPY_DST}),le=e.createBuffer({label:`${A}-pair-indirect-args`,size:16,usage:sl.STORAGE|sl.INDIRECT|sl.COPY_DST}),de=e.createBuffer({label:`${A}-contacts`,size:M(z*96,96),usage:sl.STORAGE}),fe=Math.min(z,Math.floor(de.size/96)),me=e.createBuffer({label:`${A}-contact-meta`,size:16,usage:sl.STORAGE|sl.COPY_SRC|sl.COPY_DST}),ge=e.createBuffer({label:`${A}-indirect-args`,size:16,usage:sl.STORAGE|sl.INDIRECT|sl.COPY_DST}),et=e.createBuffer({label:`${A}-contact-events`,size:M(B*80,80),usage:sl.STORAGE|sl.COPY_SRC}),tt=Math.min(B,Math.floor(et.size/80)),nt=e.createBuffer({label:`${A}-event-meta`,size:32,usage:sl.STORAGE|sl.COPY_SRC|sl.COPY_DST});e.queue.writeBuffer(nt,0,new Uint32Array(8));let rt=null,it=null,at=null,ot=c?null:e.createBuffer({label:`${A}-dummy-joints`,size:96,usage:sl.STORAGE}),st=c||ot,ct=c?Math.max(0,Math.trunc(Number(l)||0)):0,lt=[q(0,`uniform`),q(1,`read-only-storage`),q(2,`storage`),q(3,`storage`)],X=Y(e,{cacheKey:`ulg-ppf2-snap-bodies-sse1.v1`,label:`${A}-snap-bodies`,code:ll,entryPoint:`snapshot_pre_step_bodies`,bindings:lt}),ut=Y(e,{cacheKey:`ulg-ppf2-capture-pred-sse1.v1`,label:`${A}-capture-pred`,code:ll,entryPoint:`capture_predicted_bodies`,bindings:lt}),dt=[q(0,`uniform`),q(1,`read-only-storage`),q(2,`read-only-storage`),q(3,`read-only-storage`),q(4,`storage`),q(5,`storage`),q(6,`storage`),q(7,`storage`)],ft=Y(e,{cacheKey:`ulg-ppf2-clear-contacts-sse1.v2`,label:`${A}-clear-contacts`,code:dl,entryPoint:`ppf_clear_contacts`,bindings:dt}),mt=Y(e,{cacheKey:`ulg-ppf2-build-static-sse1.v2`,label:`${A}-build-static`,code:dl,entryPoint:`ppf_build_static_contacts`,bindings:dt}),gt=Y(e,{cacheKey:`ulg-ppf2-collect-pairs-sse1.v1`,label:`${A}-collect-pairs`,code:fl,entryPoint:`ppf_collect_candidate_pairs`,bindings:[q(0,`uniform`),q(1,`read-only-storage`),q(2,`read-only-storage`),q(3,`read-only-storage`),q(4,`storage`),q(5,`storage`),q(6,`storage`)]}),_t=Y(e,{cacheKey:`ulg-ppf2-prep-pair-indirect-sse1.v1`,label:`${A}-prep-pair-indirect`,code:pl,entryPoint:`ppf_prepare_pair_indirect`,bindings:[q(0,`uniform`),q(1,`storage`),q(2,`storage`)]}),en=Y(e,{cacheKey:`ulg-ppf2-build-pairs-sse1.v3`,label:`${A}-build-pairs`,code:ml,entryPoint:`ppf_build_pair_contacts`,bindings:[q(0,`uniform`),q(1,`read-only-storage`),q(2,`read-only-storage`),q(3,`read-only-storage`),q(4,`read-only-storage`),q(5,`storage`),q(6,`storage`)]}),tn=Y(e,{cacheKey:`ulg-ppf2-prep-indirect-sse1.v2`,label:`${A}-prep-indirect`,code:hl,entryPoint:`ppf_prepare_indirect`,bindings:[q(0,`uniform`),q(1,`storage`),q(2,`storage`)]}),nn=[q(0,`uniform`),q(1,`read-only-storage`),q(2,`read-only-storage`),q(3,`read-only-storage`),q(4,`read-only-storage`),q(5,`storage`),q(6,`read-only-storage`),q(7,`storage`)];Y(e,{cacheKey:`ulg-ppf2-clear-accum-sse1.v2`,label:`${A}-clear-accum`,code:gl,entryPoint:`ppf_clear_accum`,bindings:nn});let rn=Y(e,{cacheKey:`ulg-ppf2-iter-contacts-sse1.v2`,label:`${A}-iter-contacts`,code:gl,entryPoint:`ppf_iter_contacts`,bindings:nn}),an=Y(e,{cacheKey:`ulg-ppf2-count-rest-sse1.v2`,label:`${A}-count-rest`,code:gl,entryPoint:`ppf_count_restitution`,bindings:nn}),on=Y(e,{cacheKey:`ulg-ppf2-rest-contacts-sse1.v2`,label:`${A}-rest-contacts`,code:gl,entryPoint:`ppf_restitution_contacts`,bindings:nn}),sn=[q(0,`uniform`),q(1,`read-only-storage`),q(2,`read-only-storage`),q(3,`read-only-storage`),q(4,`read-only-storage`),q(5,`storage`),q(6,`storage`)],cn=Y(e,{cacheKey:`ulg-ppf2-clear-events-sse1.v1`,label:`${A}-clear-events`,code:nu,entryPoint:`ppf_clear_contact_events`,bindings:sn}),ln=Y(e,{cacheKey:`ulg-ppf2-emit-events-sse1.v1`,label:`${A}-emit-events`,code:nu,entryPoint:`ppf_emit_contact_events`,bindings:sn}),un=[q(0,`uniform`),q(1,`read-only-storage`),q(2,`read-only-storage`),q(3,`storage`),q(4,`storage`),q(5,`storage`),q(6,`storage`),q(7,`read-only-storage`)],dn=Y(e,{cacheKey:`ulg-ppf2-commit-bodies-sse1.v2`,label:`${A}-commit-bodies`,code:_l,entryPoint:`ppf_commit_bodies_iter`,bindings:un}),fn=Y(e,{cacheKey:`ulg-ppf2-recover-vel-sse1.v2`,label:`${A}-recover-vel`,code:_l,entryPoint:`ppf_recover_velocity`,bindings:un}),pn=Y(e,{cacheKey:`ulg-ppf2-apply-rest-sse1.v2`,label:`${A}-apply-rest`,code:_l,entryPoint:`ppf_apply_restitution`,bindings:un}),Z=Y(e,{cacheKey:`ulg-ppf2-solve-grains-sse1.v2`,label:`${A}-solve-grains`,code:eu,entryPoint:`ppf_solve_free_grains`,bindings:[q(0,`uniform`),q(1,`read-only-storage`),q(2,`read-only-storage`),q(3,`read-only-storage`),q(4,`read-only-storage`),q(5,`read-only-storage`),q(6,`read-only-storage`),q(7,`storage`)]}),mn=[q(0,`uniform`),q(1,`read-only-storage`),q(2,`read-only-storage`),q(3,`storage`)],hn=Y(e,{cacheKey:`ulg-ppf2-commit-grains-sse1.v1`,label:`${A}-commit-grains`,code:tu,entryPoint:`ppf_commit_free_grains`,bindings:mn}),gn=he(e,{layout:X.bindGroupLayout,label:`${A}-bg-snap`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:U}},{binding:3,resource:{buffer:oe}}]}),_n=he(e,{layout:ft.bindGroupLayout,label:`${A}-bg-static`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:i}},{binding:3,resource:{buffer:n}},{binding:4,resource:{buffer:de}},{binding:5,resource:{buffer:me}},{binding:6,resource:{buffer:J}},{binding:7,resource:{buffer:nt}}]}),er=he(e,{layout:gt.bindGroupLayout,label:`${A}-bg-collect-pairs`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:K.directoryBuf}},{binding:3,resource:{buffer:st}},{binding:4,resource:{buffer:se}},{binding:5,resource:{buffer:J}},{binding:6,resource:{buffer:me}}]}),tr=he(e,{layout:_t.bindGroupLayout,label:`${A}-bg-prep-pair-indirect`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:J}},{binding:2,resource:{buffer:le}}]}),nr=he(e,{layout:en.bindGroupLayout,label:`${A}-bg-pairs`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:i}},{binding:3,resource:{buffer:n}},{binding:4,resource:{buffer:se}},{binding:5,resource:{buffer:de}},{binding:6,resource:{buffer:me}}]}),rr=he(e,{layout:ln.bindGroupLayout,label:`${A}-bg-events`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:U}},{binding:3,resource:{buffer:de}},{binding:4,resource:{buffer:me}},{binding:5,resource:{buffer:et}},{binding:6,resource:{buffer:nt}}]}),ir=he(e,{layout:tn.bindGroupLayout,label:`${A}-bg-prep-indirect`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:me}},{binding:2,resource:{buffer:ge}}]}),ar=he(e,{layout:rn.bindGroupLayout,label:`${A}-bg-iter`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:U}},{binding:3,resource:{buffer:i}},{binding:4,resource:{buffer:oe}},{binding:5,resource:{buffer:de}},{binding:6,resource:{buffer:me}},{binding:7,resource:{buffer:W}}]}),or=he(e,{layout:dn.bindGroupLayout,label:`${A}-bg-commit`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:i}},{binding:2,resource:{buffer:U}},{binding:3,resource:{buffer:W}},{binding:4,resource:{buffer:t}},{binding:5,resource:{buffer:oe}},{binding:6,resource:{buffer:r}},{binding:7,resource:{buffer:n}}]}),sr=he(e,{layout:Z.bindGroupLayout,label:`${A}-bg-solve-grains`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:i}},{binding:2,resource:{buffer:t}},{binding:3,resource:{buffer:n}},{binding:4,resource:{buffer:r}},{binding:5,resource:{buffer:a}},{binding:6,resource:{buffer:s}},{binding:7,resource:{buffer:G}}]}),cr=he(e,{layout:hn.bindGroupLayout,label:`${A}-bg-commit-grains`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:G}},{binding:2,resource:{buffer:s}},{binding:3,resource:{buffer:r}}]}),lr=Math.max(1,Math.ceil(Math.max(1,u)/64)),ur=Math.max(1,Math.ceil(Math.max(1,d)/64)),dr=!1;return Object.freeze({schema:`peercompute.ulg.ppf-contact-solver-gpu.v1`,canonicalSolver:nl,lawAdapter:al,spatialAuthority:ue.CANONICAL_SS_EPOCH,createCanonicalIpcContactOperator:(t={})=>ht(e,t),get bCellCount(){return ee},get maxContacts(){return fe},get maxCandidatePairs(){return ce},get maxContactEvents(){return tt},get iterations(){return te},get barrierGap(){return H},getResidentBodyDirectoryBuffer:()=>K.directoryBuf,getContactEventsBuffer:()=>et,getContactEventMetaBuffer:()=>nt,getContactMetaBuffer:()=>me,getPairMetaBuffer:()=>J,writeParams:function(t,n,{baseSimTimeS:r=0,recordContactEvents:i=V}={}){if(dr)return;V=!!i,te=Math.max(1,Math.min(V?12:13,Math.trunc(ol(n.ppfIterations,te)))),H=Math.max(.004,Math.min(.12,ol(n.ppfBarrierGap,H))),ne=Math.max(.1,Math.min(10,ol(n.ppfStiffnessScale,ne))),ie=Math.max(0,Math.min(2.5,ol(n.ppfFrictionScale,ie)));let a=[n.boxMin[0]-P,n.boxMin[1]-P,n.boxMin[2]-P];K.writeParams({aabbPadM:H+.03,chartOrigin:a,tileMin:[0,0,0]});let o=new ArrayBuffer(192);new Uint32Array(o,0,12).set([u,d,f,F,I,L,ee,fe,v,y,b,ce]),new Float32Array(o,48,36).set([t,H,ne,re,ie,ol(n.fractureGain,0),ol(n.thermalGain,0),ol(n.shockEosGain,0),n.boxMin[0],n.boxMin[1],n.boxMin[2],+!!n.enableBoxBounds,n.boxMax[0],n.boxMax[1],n.boxMax[2],Math.max(0,ol(n.maxSpeed,36)),a[0],a[1],a[2],1/P,g[0],g[1],g[2],1/_,n.spherePos[0],n.spherePos[1],n.spherePos[2],ol(n.sphereRadius,0),n.sphereVel[0],n.sphereVel[1],n.sphereVel[2],ct,ol(r,0),tt,+!!V,0]),e.queue.writeBuffer(ae,0,o)},clearContactEventsInPass:function(e){dr||(e.setBindGroup(0,rr),e.setPipeline(cn.pipeline),e.dispatchWorkgroups(1))},encodePreStepSnapshot:function(e){dr||u===0||(e.setBindGroup(0,gn),e.setPipeline(X.pipeline),e.dispatchWorkgroups(lr))},encodeSolveIntoPass:function(e,{skipFreeGrains:t=!1,recordContactEvents:n=V}={}){if(!(dr||d===0)){if(u>0){e.setBindGroup(0,gn),e.setPipeline(ut.pipeline),e.dispatchWorkgroups(lr),K.encodeBuildInPass(e),e.setBindGroup(0,_n),e.setPipeline(ft.pipeline),e.dispatchWorkgroups(1),e.setPipeline(mt.pipeline),e.dispatchWorkgroups(lr),e.setBindGroup(0,er),e.setPipeline(gt.pipeline),e.dispatchWorkgroups(lr),e.setBindGroup(0,tr),e.setPipeline(_t.pipeline),e.dispatchWorkgroups(1),e.setBindGroup(0,nr),e.setPipeline(en.pipeline),e.dispatchWorkgroupsIndirect(le,0),e.setBindGroup(0,ir),e.setPipeline(tn.pipeline),e.dispatchWorkgroups(1);for(let t=0;t<te;t+=1)e.setBindGroup(0,ar),e.setPipeline(rn.pipeline),e.dispatchWorkgroupsIndirect(ge,0),e.setBindGroup(0,or),e.setPipeline(dn.pipeline),e.dispatchWorkgroups(lr);e.setBindGroup(0,or),e.setPipeline(fn.pipeline),e.dispatchWorkgroups(lr),e.setBindGroup(0,ar),e.setPipeline(an.pipeline),e.dispatchWorkgroupsIndirect(ge,0),e.setPipeline(on.pipeline),e.dispatchWorkgroupsIndirect(ge,0),e.setBindGroup(0,or),e.setPipeline(pn.pipeline),e.dispatchWorkgroups(lr),n&&(e.setBindGroup(0,rr),e.setPipeline(ln.pipeline),e.dispatchWorkgroupsIndirect(ge,0))}u>0&&!t&&(e.setBindGroup(0,sr),e.setPipeline(Z.pipeline),e.dispatchWorkgroups(ur),e.setBindGroup(0,cr),e.setPipeline(hn.pipeline),e.dispatchWorkgroups(ur))}},readContactEvents:async function(){if(dr)return Object.freeze({schema:tl,writtenCount:0,overflowCount:0,saturated:!1,activeContactCount:0,maxResidualOverlapM:0,totalDissipatedEnergyJ:0,totalNormalImpulseNs:0,totalTangentialImpulseNs:0,events:Object.freeze([])});it||(it=e.createBuffer({label:`${A}-ev-meta-read`,size:32,usage:sl.MAP_READ|sl.COPY_DST}),at=e.createBuffer({label:`${A}-ev-data-read`,size:et.size,usage:sl.MAP_READ|sl.COPY_DST}));let t=e.createCommandEncoder({label:`${A}-read-events`});t.copyBufferToBuffer(nt,0,it,0,32),t.copyBufferToBuffer(et,0,at,0,et.size),e.queue.submit([t.finish()]),await Promise.all([it.mapAsync(sl.MAP_READ),at.mapAsync(sl.MAP_READ)]);let n=it.getMappedRange(0,32),r=new Uint32Array(n),i=new Float32Array(n),a=r[0],o=Math.min(a,tt),s=r[1],c=i[2],l=i[3],u=i[4],d=i[5],f=r[6],p=!!(r[7]&1)||s>0,m=at.getMappedRange(0,o*80),h=new Uint32Array(m),g=new Float32Array(m),_=Array(o);for(let e=0;e<o;e+=1){let t=e*20,n=Math.round(g[t+15]);_[e]=Object.freeze({bodyA:h[t+0],bodyB:h[t+1]===0xffffffff?-1:h[t+1],partIdA:h[t+2]===0xffffffff?-1:h[t+2],partIdB:h[t+3]===0xffffffff?-1:h[t+3],position:Object.freeze([g[t+4],g[t+5],g[t+6]]),toiSimTimeS:g[t+7],normal:Object.freeze([g[t+8],g[t+9],g[t+10]]),residualOverlapM:g[t+11],normalImpulseNs:g[t+12],tangentialImpulseNs:g[t+13],dissipatedEnergyJ:g[t+14],kind:n&15,substepIndex:n>>>4&65535,multiManifold:!!(n>>>20&1),preSlipMs:g[t+16],postSlipMs:g[t+17],preCloseMs:g[t+18],postSepMs:g[t+19]})}try{it.unmap()}catch{}try{at.unmap()}catch{}return Object.freeze({schema:tl,writtenCount:o,rawWrittenCount:a,overflowCount:s,saturated:p,activeContactCount:f,maxResidualOverlapM:c,totalDissipatedEnergyJ:l,totalNormalImpulseNs:u,totalTangentialImpulseNs:d,events:Object.freeze(_)})},readDiagnostics:async function(){if(dr)return{rawContacts:0,clampedContacts:0,pairOverflowCount:0,contactOverflowCount:0,rawPairs:0,clampedPairs:0,eventWrittenCount:0,eventOverflowCount:0,eventSaturated:!1};rt||=e.createBuffer({label:`${A}-diag-read`,size:64,usage:sl.MAP_READ|sl.COPY_DST});let t=e.createCommandEncoder({label:`${A}-read-diag`});t.copyBufferToBuffer(me,0,rt,0,16),t.copyBufferToBuffer(J,0,rt,16,16),t.copyBufferToBuffer(nt,0,rt,32,32),e.queue.submit([t.finish()]),await rt.mapAsync(sl.MAP_READ);let n=rt.getMappedRange(0,64),r=new Uint32Array(n),i=new Float32Array(n),a=Object.freeze({rawContacts:r[0],clampedContacts:r[1],pairOverflowCount:r[2],contactOverflowCount:r[3],rawPairs:r[4],clampedPairs:r[5],pairMetaOverflowCount:r[6],eventWrittenCount:r[8],eventOverflowCount:r[9],maxResidualOverlapM:i[10],totalDissipatedEnergyJ:i[11],totalNormalImpulseNs:i[12],totalTangentialImpulseNs:i[13],activeContactCount:r[14],eventSaturated:!!(r[15]&1)});try{rt.unmap()}catch{}return a},dispose:function(){if(!dr){dr=!0;try{K.dispose()}catch{}for(let e of[ae,U,oe,W,G,se,J,le,de,me,ge,et,nt,rt,it,at,ot])try{e?.destroy()}catch{}}}})}function iu(e){if(typeof e==`number`)return Number.isFinite(e)?e:null;if(typeof e==`string`){let t=e.trim();if(!t)return null;let n=Number(t);return Number.isFinite(n)?n:null}return null}var au=`peercompute.ulg.hybrid-rigid-sph-dynamics-gpu.v1`,ou=Object.freeze({Box:0,Cylinder:1,Sphere:2,Tetris_I:3,Tetris_J:4,Tetris_L:5,Tetris_O:6,Tetris_S:7,Tetris_T:8,Tetris_Z:9});Object.freeze([`I`,`J`,`L`,`O`,`S`,`T`,`Z`]);var Q=Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,VERTEX:32,UNIFORM:64,STORAGE:128}),su=Object.freeze({id:`hybrid-rigid-sph-dynamics`,lawNodeId:`law:hybrid-rigid-sph-dynamics`,orderConstraint:`after:material-polytope-lut-pack`,adapterMode:t.COUPLED_CONTINUUM_SOLID,spatialAuthority:ue.CANONICAL_SS_EPOCH,reads:Object.freeze([`hybrid-rigid-frames`,`hybrid-world-particles`,`gate12-material-lut`,`canonical-ss-epoch`]),writes:Object.freeze([`hybrid-rigid-frames`,`hybrid-world-particles`,`sph-density-pressure`]),accumulates:Object.freeze([`particle-wrenches`,`hybrid-dynamics-telemetry`]),pairedVolumeState:Object.freeze({v0Lane:`local-particles.rest_vol`,jLane:`sph-density-pressure.rho`}),conservedQuantities:Object.freeze([`mass`,`linear-momentum`,`angular-momentum`]),validityDomain:Object.freeze({requiresNonDegenerateInertia:!0,maxCflDisplacementRadii:.45}),fallbackPolicy:e.EXACT_SUBSTEP,scaleRangeM:Object.freeze([.01,100]),fundamentalLaws:Object.freeze([`rigid-body-se3-dlm-symplectic`,`hertz-mindlin-reduced-mass-coulomb-contact`,`localized-wcsph-poly6-spiky-akinci-buoyancy`,`fourier-heat-conduction-latent-melting`,`pugh-ductility-brittle-fracture`,`gate2-arrhenius-exothermic-chemical-reactions`])});function cu(e){return[-e[0],-e[1],-e[2],e[3]]}function lu(e,t){return[e[3]*t[0]+t[3]*e[0]+(e[1]*t[2]-e[2]*t[1]),e[3]*t[1]+t[3]*e[1]+(e[2]*t[0]-e[0]*t[2]),e[3]*t[2]+t[3]*e[2]+(e[0]*t[1]-e[1]*t[0]),e[3]*t[3]-(e[0]*t[0]+e[1]*t[1]+e[2]*t[2])]}function uu({rigidBodySpecs:e=[],freeFluidParticles:t=[],materialTable:n=null}={}){let r=n||X(),i=e=>{if(typeof e==`number`&&Number.isInteger(e)&&e>=0&&e<r.count)return e;let t=String(e??`Fe`).trim(),n=at(t)||t,i=rt(n);return r.indexByKey.get(t)??r.indexByKey.get(n)??(i?void 0:r.indexByKey.get(n.toLowerCase())??r.indexByKey.get(t.toLowerCase()))??0},a=cc(e.map(e=>({...e,materialId:i(e.materialId??e.materialKey??`Fe`)}))),o=a.bodyCount,s=a.particleCount,c=t.length,l=s+c,u=new Float32Array(Math.max(1,o)*32),d=new Float32Array(Math.max(1,l)*8),f=new Float32Array(Math.max(1,l)*12),p=a.maxParticleRadius||.14;for(let t=0;t<o;t+=1){let n=e[t],o=t*24,s=t*32,c=i(n.materialId??n.materialKey??`Fe`),l=r.materials[c],p=Number.isFinite(Number(n.temperatureK))?Number(n.temperatureK):293.15,m=iu(n.shapeId),h=m===null?ou[n.shape]??el[n.shape]??0:m,g=Number(n.renderScale)||.28;for(let e=0;e<20;e+=1)u[s+e]=a.bodiesBufData[o+e];let _=a.bodiesBufData[o+3];u[s+20]=c,u[s+21]=h,u[s+22]=a.bodiesBufData[o+22],u[s+23]=a.bodiesBufData[o+23],u[s+24]=p,u[s+25]=1,u[s+26]=g,u[s+27]=_;let v=[a.bodiesBufData[o+4],a.bodiesBufData[o+5],a.bodiesBufData[o+6],a.bodiesBufData[o+7]],y=n.quaternion||[0,0,0,1],b=Math.hypot(...y)||1,x=y.map(e=>e/b),S=lu(cu(v),x),C=Math.hypot(...S)||1;u[s+28]=S[0]/C,u[s+29]=S[1]/C,u[s+30]=S[2]/C,u[s+31]=S[3]/C;let w=Math.trunc(a.bodiesBufData[o+22]),T=Math.trunc(a.bodiesBufData[o+23]),E=n.isStatic===!0||Number(n.mass)===0,D=+(!E&&p>=l.meltTempK),O=+(D===1);E?(u[s+3]=0,u[s+25]=1,u[s+27]=0):D===1&&(u[s+3]=0,u[s+25]=0);for(let e=0;e<T;e+=1){let r=w+e,i=a.localPosBufData[r*4+3],o=a.localMetaBufData[r*4+1],s=Number(n.particles?.[e]?.restVol)||(2*i)**3*.96,l=r*8;d[l+0]=a.localPosBufData[r*4+0],d[l+1]=a.localPosBufData[r*4+1],d[l+2]=a.localPosBufData[r*4+2],d[l+3]=i,d[l+4]=t,d[l+5]=o,d[l+6]=c,d[l+7]=s;let u=r*12,m=r*8;f[u+0]=a.worldParticlesInit[m+0],f[u+1]=a.worldParticlesInit[m+1],f[u+2]=a.worldParticlesInit[m+2],f[u+3]=i,f[u+4]=a.worldParticlesInit[m+4],f[u+5]=a.worldParticlesInit[m+5],f[u+6]=a.worldParticlesInit[m+6],f[u+7]=t,f[u+8]=p,f[u+9]=O,f[u+10]=0,f[u+11]=D}}for(let e=0;e<c;e+=1){let n=t[e],a=s+e,o=i(n.materialId??n.materialKey??`H2O`),c=r.materials[o],l=Math.max(.03,Number(n.radius)||.14);l>p&&(p=l);let u=Number(n.restVol)||(2*l)**3*.96,m=Number.isFinite(Number(n.regime))?Number(n.regime):1,h=m===1?c.rhoLiquid:c.rhoSolid,g=Number(n.mass)||h*u,_=Number.isFinite(Number(n.temperatureK))?Number(n.temperatureK):m===1?Math.max(295,c.meltTempK+20):293.15,v=a*8;d[v+0]=0,d[v+1]=0,d[v+2]=0,d[v+3]=l,d[v+4]=n.isBath?-2:-1,d[v+5]=g,d[v+6]=o,d[v+7]=u;let y=a*12;f[y+0]=Number(n.position?.[0])||0,f[y+1]=Number(n.position?.[1])||0,f[y+2]=Number(n.position?.[2])||0,f[y+3]=l,f[y+4]=Number(n.velocity?.[0])||0,f[y+5]=Number(n.velocity?.[1])||0,f[y+6]=Number(n.velocity?.[2])||0,f[y+7]=-1,f[y+8]=_,f[y+9]=m===3?2:+(m===1),f[y+10]=0,f[y+11]=m}return Object.freeze({bodyCount:o,rigidParticleCount:s,freeParticleCount:c,particleCount:l,maxParticleRadius:p,materialTable:r,bodiesData:u,localPartData:d,worldPartData:f})}var du=`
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
`,fu=r({bufferName:`ss_dir`}),pu=`
${du}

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
`,mu=`
${du}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(3) var<storage, read> world_parts: array<WorldPart>;
@group(0) @binding(4) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(5) var<storage, read_write> sph_state: array<vec4<f32>>; // (rho, pressure, neighbor_cnt, boundary_psi)
@group(0) @binding(6) var<storage, read> active_counters: array<u32>;
${fu}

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
`,hu=`

${du}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(3) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(4) var<storage, read> world_parts: array<WorldPart>;
@group(0) @binding(5) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(6) var<storage, read> sph_state: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> part_wrench: array<PartWrench>;
${fu}

${n}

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
`,gu=`
${du}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(3) var<storage, read> world_parts: array<WorldPart>;
@group(0) @binding(4) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(5) var<storage, read_write> part_wrench: array<PartWrench>;
@group(0) @binding(6) var<storage, read> active_counters: array<u32>;
${fu}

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
`,_u=`
${du}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> reaction_lut: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(4) var<storage, read> world_parts: array<WorldPart>;
@group(0) @binding(5) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(6) var<storage, read_write> part_wrench: array<PartWrench>;
@group(0) @binding(7) var<storage, read_write> active_counters: array<atomic<u32>>;
${fu}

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
`,ed=`
${du}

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
`,td=`
${du}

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
`,nd=`
${du}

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
`,rd=`
${du}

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
`;function id(e,t=`auto`){let n=String(e??``).trim().toLowerCase();return n===`rigid-ppf`||n===`rigid_ppf`||n===`dry-ppf`||n===`specialized`?`rigid-ppf`:n===`full`||n===`coupled`?`full`:n===`auto`?`auto`:t}function ad({requestedSchedule:e=`auto`,contactSolver:t=rl.PPF,bodyCount:n=0,freeParticleCount:r=0,thermalGain:i=0,fractureGain:a=0,reactionGain:o=0,bathChemGain:s=0,capillaryWettingGain:c=0,shockEosGain:l=0,emCoilCurrentA:u=0,sphereRadius:d=0,hasInitialHotOrDissolvedBodies:f=!1,coupledWorkTriggered:p=!1}={}){let m=id(e,`auto`);if(m===`full`)return Object.freeze({requestedSchedule:m,activeSchedule:`full`,specialized:!1,fallbackReasons:Object.freeze([]),elidedStages:Object.freeze([])});let h=[];t!==rl.PPF&&h.push(`contact-solver-not-ppf`),n>0||h.push(`no-rigid-bodies`),r>0&&h.push(`has-free-particles`),Math.abs(Number(i)||0)>0&&h.push(`thermal-active`),Math.abs(Number(a)||0)>0&&h.push(`fracture-active`),(Math.abs(Number(o)||0)>0||Math.abs(Number(s)||0)>0)&&h.push(`reactions-active`),Math.abs(Number(c)||0)>0&&h.push(`capillary-active`),Math.abs(Number(l)||0)>0&&h.push(`shock-eos-active`),Math.abs(Number(u)||0)>0&&h.push(`em-coil-active`),(Number(d)||0)>0&&h.push(`external-sphere-active`),f&&h.push(`hot-or-dissolved-body`),p&&h.push(`coupled-work-triggered`);let g=h.length===0;return Object.freeze({requestedSchedule:m,activeSchedule:g?`rigid-ppf-specialized`:`full`,specialized:g,fallbackReasons:Object.freeze(h),elidedStages:Object.freeze(g?[`clear-scatter-per-substep`,`particle-directory-per-substep`,`sph-density-pressure`,`coupled-forces`,`capillary-wetting`,`chemical-reactions`,`update-particles-and-phase`,`ppf-free-grains`]:[])})}function od(e,{rigidBodySpecs:t=[],freeFluidParticles:n=[],jointSpecs:r=[],jointIterations:i=4,materialTable:a=null,reactionTable:o=null,boxMin:s=[-6.5,0,-6.5],boxMax:c=[6.5,16,6.5],enableBoxBounds:l=!0,gravity:u=[0,-9.81,0],contactOmega:d=62,contactSolver:f=rl.PPF,executionSchedule:p=`auto`,ppfIterations:m=8,ppfBarrierGap:h=.016,ppfStiffnessScale:g=1,ppfFrictionScale:_=1,maxContacts:v=void 0,maxCandidatePairs:y=void 0,enableContactEvents:b=!1,maxContactEvents:x=512,enableSubstepSnapshots:S=!1,maxSubstepSnapshots:C=24,sphSoundSpeed:w=22,sphViscScale:T=1,sphTensionScale:E=1,shockEosGain:D=0,capillaryWettingGain:O=0,emCoilCurrentA:k=0,emFreqHz:A=25e3,emCoilPos:j=[0,1.8,0],emCoilRadius:M=0,thermalGain:N=12,fractureGain:P=1,reactionGain:F=0,waterBathThermal:I=!0,waterBathChemical:L=null,bathConvectionNu:ee=6.5,dragLinear:R=.08,maxSpeed:z=36,fourierScale:B=26.2,floorTempK:V=293.15,ceilingTempK:te=180,ambientTempK:H=293.15,floorHeatGain:ne=2.6,spherePos:re=[0,2.2,0],sphereRadius:ie=2.2,sphereTempK:ae=293.15,label:U=`ulg-hybrid-dynamics`}={}){if(!e||typeof e.createBuffer!=`function`)throw TypeError(`createHybridRigidSphSessionWebGpu requires a live WebGPU GPUDevice`);let oe=a,W=o;if(!oe&&!W){let e=lt();oe=e.materialTable,W=e.reactionTable}else if(oe&&!W){let e=oe.count,t=new Float32Array(Math.max(1,e*e)*4);for(let n=0;n<e*e;n+=1)t[n*4+0]=-1,t[n*4+1]=99999;W={matCount:e,reactionCount:0,reactions:[],data:t}}let G=uu({rigidBodySpecs:t,freeFluidParticles:n,materialTable:oe}),K=G.bodyCount,ce=G.particleCount,J=G.materialTable.count,le=G.maxParticleRadius,de=Math.max(.14,le*3.15),fe=Math.max(1,c[0]-s[0]+de*2),ge=Math.max(1,c[1]-s[1]+de*2),et=Math.max(1,c[2]-s[2]+de*2),tt=de,nt=Math.max(4,Math.ceil(fe/tt)),rt=Math.max(4,Math.ceil(ge/tt)),it=Math.max(4,Math.ceil(et/tt));for(;nt*rt*it>13e4;)tt*=1.12,nt=Math.max(4,Math.ceil(fe/tt)),rt=Math.max(4,Math.ceil(ge/tt)),it=Math.max(4,Math.ceil(et/tt));let at=nt*rt*it,ot=[s[0]-de,s[1]-de,s[2]-de],st=me({epochId:U,epochGeneration:1,stages:[su,al],requiredStageOrder:[su.id,al.id],requireExtendedMetadata:!0,requireCanonicalSsAuthority:!0}),ct=ut({chartId:0,globalBaseLevel:0,localMinLevel:0,localMaxLevel:2,referenceSpacingM:tt,localBaseSpacingM:tt,originInParentUnits:ot,label:`${U}-ss-chart`}),X={enableBoxBounds:!!l,gravity:[...u],boxMin:[...s],boxMax:[...c],contactOmega:d,contactSolver:il(f,rl.PPF),executionSchedule:id(p,`auto`),enableContactEvents:!!b,ppfIterations:Math.max(1,Math.min(24,Math.trunc(iu(m)??8))),ppfBarrierGap:Math.max(.004,Math.min(.12,iu(h)??.016)),ppfStiffnessScale:Math.max(.1,Math.min(10,iu(g)??1)),ppfFrictionScale:Math.max(0,Math.min(2.5,iu(_)??1)),sphSoundSpeed:w,sphViscScale:T,sphTensionScale:E,shockEosGain:D,capillaryWettingGain:O,emCoilCurrentA:k,emFreqHz:A,emCoilPos:[...j],emCoilRadius:M,thermalGain:N,fractureGain:P,reactionGain:F,waterBathThermal:!!I,waterBathChemical:L==null?null:!!L,bathConvectionNu:Math.max(1,Number(ee)||6.5),dragLinear:R,maxSpeed:z,fourierScale:Math.max(.01,Number(B)||1),floorTempK:V,ceilingTempK:te,ambientTempK:H,floorHeatGain:ne,spherePos:[...re],spherePrevPos:[...re],sphereVel:[0,0,0],sphereRadius:ie,sphereTempK:ae},dt=[q(0,`uniform`),q(1,`read-only-storage`),q(2,`read-only-storage`),q(3,`storage`),q(4,`storage`)],ft=Y(e,{cacheKey:`ulg-hybrid-clear-active-sse1.v1`,label:`${U}-clear-active`,code:pu,entryPoint:`clear_active_counters`,bindings:dt}),mt=Y(e,{cacheKey:`ulg-hybrid-scatter-world-sse1.v1`,label:`${U}-scatter-world`,code:pu,entryPoint:`scatter_world_parts`,bindings:dt}),ht=Y(e,{cacheKey:`ulg-hybrid-sph-dens-sse1.v2`,label:`${U}-sph-dens`,code:mu,entryPoint:`sph_density_pressure`,bindings:[q(0,`uniform`),q(1,`read-only-storage`),q(2,`read-only-storage`),q(3,`read-only-storage`),q(4,`read-only-storage`),q(5,`storage`),q(6,`read-only-storage`)]}),gt=Y(e,{cacheKey:`ulg-hybrid-coupled-forces-sse1.v2`,label:`${U}-coupled-forces`,code:hu,entryPoint:`solve_coupled_forces`,bindings:[q(0,`uniform`),q(1,`read-only-storage`),q(2,`read-only-storage`),q(3,`read-only-storage`),q(4,`read-only-storage`),q(5,`read-only-storage`),q(6,`read-only-storage`),q(7,`storage`)]}),_t=Y(e,{cacheKey:`ulg-hybrid-capillary-wetting-sse1.v2`,label:`${U}-capillary-wetting`,code:gu,entryPoint:`solve_capillary_wetting`,bindings:[q(0,`uniform`),q(1,`read-only-storage`),q(2,`read-only-storage`),q(3,`read-only-storage`),q(4,`read-only-storage`),q(5,`storage`),q(6,`read-only-storage`)]}),en=Y(e,{cacheKey:`ulg-hybrid-chem-rxn-sse1.v2`,label:`${U}-chem-rxn`,code:_u,entryPoint:`evaluate_chemical_reactions`,bindings:[q(0,`uniform`),q(1,`read-only-storage`),q(2,`read-only-storage`),q(3,`read-only-storage`),q(4,`read-only-storage`),q(5,`read-only-storage`),q(6,`storage`),q(7,`storage`)]}),tn=[q(0,`uniform`),q(1,`read-only-storage`),q(2,`storage`),q(3,`storage`),q(4,`storage`),q(5,`read-only-storage`)],nn=Y(e,{cacheKey:`ulg-hybrid-update-parts-sse1.v1`,label:`${U}-update-parts`,code:ed,entryPoint:`update_particles_and_phase`,bindings:tn}),rn=Y(e,{cacheKey:`ulg-hybrid-integrate-bodies-sse1.v1`,label:`${U}-integrate-bodies`,code:ed,entryPoint:`integrate_rigid_bodies`,bindings:tn}),an=Y(e,{cacheKey:`ulg-hybrid-integrate-bodies-dry-ppf.v1`,label:`${U}-integrate-bodies-dry-ppf`,code:td,entryPoint:`integrate_rigid_bodies_dry_ppf`,bindings:[q(0,`uniform`),q(1,`storage`)]}),on=[q(0,`uniform`),q(1,`read-only-storage`),q(2,`storage`),q(3,`storage`)],sn=Y(e,{cacheKey:`ulg-hybrid-reset-substep-snapshots.v1`,label:`${U}-reset-substep-snaps`,code:nd,entryPoint:`reset_substep_snapshots`,bindings:on}),cn=Y(e,{cacheKey:`ulg-hybrid-snapshot-bodies-slot.v1`,label:`${U}-substep-snap-slot`,code:nd,entryPoint:`snapshot_bodies_slot`,bindings:on}),ln=Y(e,{cacheKey:`ulg-hybrid-advance-substep-snapshot-slot.v1`,label:`${U}-advance-substep-snap-slot`,code:nd,entryPoint:`advance_substep_snapshot_slot`,bindings:on}),un=Y(e,{cacheKey:`ulg-hybrid-telemetry-sse1.v1`,label:`${U}-telemetry`,code:rd,entryPoint:`reduce_telemetry`,bindings:[q(0,`uniform`),q(1,`read-only-storage`),q(2,`read-only-storage`),q(3,`read-only-storage`),q(4,`read-only-storage`),q(5,`storage`),q(6,`read-only-storage`)]}),dn=Math.max(16777216,Number(e.limits?.maxStorageBufferBindingSize)||0x8000000),fn=(e,t)=>Math.min(dn,Math.max(t,e)),pn=e.createBuffer({label:`${U}-params`,size:256,usage:Q.UNIFORM|Q.COPY_DST}),Z=e.createBuffer({label:`${U}-mat-lut`,size:fn(G.materialTable.data.byteLength,128),usage:Q.STORAGE|Q.COPY_DST}),mn=e.createBuffer({label:`${U}-rxn-lut`,size:fn(W.data.byteLength,16),usage:Q.STORAGE|Q.COPY_DST}),hn=e.createBuffer({label:`${U}-bodies`,size:fn(G.bodiesData.byteLength,128),usage:Q.STORAGE|Q.COPY_DST|Q.COPY_SRC}),gn=e.createBuffer({label:`${U}-local-parts`,size:fn(G.localPartData.byteLength,32),usage:Q.STORAGE|Q.COPY_DST|Q.COPY_SRC}),_n=e.createBuffer({label:`${U}-world-parts`,size:fn(G.worldPartData.byteLength,48),usage:Q.STORAGE|Q.VERTEX|Q.COPY_DST|Q.COPY_SRC}),er=e.createBuffer({label:`${U}-sph-state`,size:fn(ce*16,16),usage:Q.STORAGE}),tr=e.createBuffer({label:`${U}-part-wrench`,size:fn(ce*48,48),usage:Q.STORAGE}),nr=e.createBuffer({label:`${U}-active-cnt`,size:32,usage:Q.STORAGE|Q.COPY_DST}),rr=e.createBuffer({label:`${U}-tel`,size:64,usage:Q.STORAGE|Q.COPY_SRC}),ir=e.createBuffer({label:`${U}-tel-read`,size:64,usage:Q.MAP_READ|Q.COPY_DST}),ar=S?Math.max(1,Math.min(64,Math.trunc(iu(C)??24))):0,or=Math.max(128,Math.max(1,K)*128),sr=ar>0?e.createBuffer({label:`${U}-substep-snaps`,size:fn(ar*or,128),usage:Q.STORAGE|Q.COPY_SRC}):null,cr=ar>0?e.createBuffer({label:`${U}-substep-snap-meta`,size:16,usage:Q.STORAGE|Q.COPY_SRC|Q.COPY_DST}):null;cr&&e.queue.writeBuffer(cr,0,new Uint32Array([0,ar,0,0]));let lr=null,ur=null,dr=null,fr=null,pr=null;e.queue.writeBuffer(Z,0,G.materialTable.data),e.queue.writeBuffer(mn,0,W.data),e.queue.writeBuffer(hn,0,G.bodiesData),e.queue.writeBuffer(gn,0,G.localPartData),e.queue.writeBuffer(_n,0,G.worldPartData),e.queue.writeBuffer(nr,0,new Uint32Array(8));let mr=pe(e,{label:`${U}-particles-ss`,chart:ct,level:0,domainMinM:ot,domainMaxM:[c[0]+de,c[1]+de,c[2]+de],cellSizeM:tt,tileDims:[nt,rt,it],entityBuf:_n,entityCount:ce,entityCapacity:Math.max(1,ce),entityStrideFloats:12,posFloatOffset:0,ingestionMode:_e.POINTS,activeFilter:pt.ALWAYS}),hr=he(e,{layout:ft.bindGroupLayout,label:`${U}-bg-cs`,entries:[{binding:0,resource:{buffer:pn}},{binding:1,resource:{buffer:hn}},{binding:2,resource:{buffer:gn}},{binding:3,resource:{buffer:_n}},{binding:4,resource:{buffer:nr}}]}),gr=he(e,{layout:ht.bindGroupLayout,label:`${U}-bg-sph`,entries:[{binding:0,resource:{buffer:pn}},{binding:1,resource:{buffer:Z}},{binding:2,resource:{buffer:gn}},{binding:3,resource:{buffer:_n}},{binding:4,resource:{buffer:mr.directoryBuf}},{binding:5,resource:{buffer:er}},{binding:6,resource:{buffer:nr}}]}),_r=he(e,{layout:gt.bindGroupLayout,label:`${U}-bg-forces`,entries:[{binding:0,resource:{buffer:pn}},{binding:1,resource:{buffer:Z}},{binding:2,resource:{buffer:hn}},{binding:3,resource:{buffer:gn}},{binding:4,resource:{buffer:_n}},{binding:5,resource:{buffer:mr.directoryBuf}},{binding:6,resource:{buffer:er}},{binding:7,resource:{buffer:tr}}]}),ei=he(e,{layout:_t.bindGroupLayout,label:`${U}-bg-capillary`,entries:[{binding:0,resource:{buffer:pn}},{binding:1,resource:{buffer:Z}},{binding:2,resource:{buffer:gn}},{binding:3,resource:{buffer:_n}},{binding:4,resource:{buffer:mr.directoryBuf}},{binding:5,resource:{buffer:tr}},{binding:6,resource:{buffer:nr}}]}),ti=Math.max(.35,le*2.5);for(let e=0;e<K;e+=1){let t=e*32,n=Math.round(G.bodiesData[t+21]),r=G.bodiesData[t+26]||.28,i=G.bodiesData[t+19]||r,a=i;n===0?a=r*1.7321:n===1?a=r*1.4143:n===2?a=r:n===3?a=r*2.13:n>=4&&n<=9&&(a=r*2.06),ti=Math.max(ti,a,i,r)}let ni=Array.isArray(r)&&r.length>0?_c(e,{bodiesBuf:hn,bodyCount:K,jointSpecs:r,bodiesData:G.bodiesData,bodyStride:32,iterations:i,label:`${U}-joints`}):null,ri=ru(e,{bodiesBuf:hn,localPartBuf:gn,worldPartBuf:_n,matLutBuf:Z,particleDirectoryBuf:mr.directoryBuf,scaleChart:ct,activeCntBuf:nr,jointsBuf:ni?.getResidentJointsBuffer()||null,jointCount:ni?.jointCount||0,bodyCount:K,particleCount:ce,matCount:J,maxBodyBoundRadius:ti,boxMin:s,boxMax:c,pGridOrigin:ot,pCellSize:tt,pGridX:nt,pGridY:rt,pGridZ:it,iterations:X.ppfIterations,barrierGap:X.ppfBarrierGap,stiffnessScale:X.ppfStiffnessScale,frictionScale:X.ppfFrictionScale,maxContacts:v,maxCandidatePairs:y,enableContactEvents:X.enableContactEvents,maxContactEvents:x,label:`${U}-ppf`}),ii=he(e,{layout:en.bindGroupLayout,label:`${U}-bg-rxn`,entries:[{binding:0,resource:{buffer:pn}},{binding:1,resource:{buffer:Z}},{binding:2,resource:{buffer:mn}},{binding:3,resource:{buffer:gn}},{binding:4,resource:{buffer:_n}},{binding:5,resource:{buffer:mr.directoryBuf}},{binding:6,resource:{buffer:tr}},{binding:7,resource:{buffer:nr}}]}),ai=he(e,{layout:nn.bindGroupLayout,label:`${U}-bg-int`,entries:[{binding:0,resource:{buffer:pn}},{binding:1,resource:{buffer:Z}},{binding:2,resource:{buffer:hn}},{binding:3,resource:{buffer:gn}},{binding:4,resource:{buffer:_n}},{binding:5,resource:{buffer:tr}}]}),oi=he(e,{layout:an.bindGroupLayout,label:`${U}-bg-int-dry`,entries:[{binding:0,resource:{buffer:pn}},{binding:1,resource:{buffer:hn}}]}),si=sr&&cr?he(e,{layout:cn.bindGroupLayout,label:`${U}-bg-substep-snaps`,entries:[{binding:0,resource:{buffer:pn}},{binding:1,resource:{buffer:hn}},{binding:2,resource:{buffer:sr}},{binding:3,resource:{buffer:cr}}]}):null,ci=he(e,{layout:un.bindGroupLayout,label:`${U}-bg-tel`,entries:[{binding:0,resource:{buffer:pn}},{binding:1,resource:{buffer:hn}},{binding:2,resource:{buffer:gn}},{binding:3,resource:{buffer:_n}},{binding:4,resource:{buffer:nr}},{binding:5,resource:{buffer:rr}},{binding:6,resource:{buffer:Z}}]}),li=Math.max(1,Math.ceil(ce/64)),ui=Math.max(1,Math.ceil(Math.max(1,K)/64)),di=!1;for(let e=0;e<K;e+=1){let t=e*32;if((G.bodiesData[t+25]??1)<=.999){di=!0;break}}if(!di)for(let e=0;e<ce;e+=1){let t=e*12,n=Math.round(G.worldPartData[t+11]||0),r=G.worldPartData[t+9]||0,i=G.worldPartData[t+10]||0;if(n!==0||r>.001||i>.001){di=!0;break}}let fi=!1,pi=0,mi=0,hi=!1,gi=!1,_i=null,ea=Object.freeze({schema:au,stepIndex:0,simTime:0,bodyCount:K,intactBodyCount:K,particleCount:ce,rigidParticleCount:G.rigidParticleCount,sphLiquidCount:G.freeParticleCount,fracturedCount:0,vaporCount:0,reactionEventCount:0,kineticEnergy:0,avgTempK:293.15,linearMomentum:Object.freeze([0,0,0]),hotLightPos:Object.freeze([0,0,0]),hotLightTempK:0,cellCount:at,contactSolver:X.contactSolver,ppfIterations:X.ppfIterations,ppfBarrierGap:X.ppfBarrierGap,accuracyTier:se.TIER_2_REPRESENTATIVE_EFFECTIVE,scientificValidation:!1});function ta(){return W.reactionCount<=0?0:X.waterBathChemical===null?X.reactionGain:X.waterBathChemical?X.reactionGain>0?X.reactionGain:1:0}function na(){return ad({requestedSchedule:X.executionSchedule,contactSolver:X.contactSolver,bodyCount:K,freeParticleCount:G.freeParticleCount,thermalGain:X.thermalGain,fractureGain:X.fractureGain,reactionGain:X.reactionGain,bathChemGain:ta(),capillaryWettingGain:X.capillaryWettingGain,shockEosGain:X.shockEosGain,emCoilCurrentA:X.emCoilCurrentA,sphereRadius:X.sphereRadius,hasInitialHotOrDissolvedBodies:di,coupledWorkTriggered:fi})}function ra(t,{recordContactEvents:n=X.enableContactEvents}={}){let r=new ArrayBuffer(256);new Uint32Array(r,0,8).set([K,ce,nt,rt,it,at,J,pi]);let i=ta();new Float32Array(r,32,52).set([t,X.contactOmega,de,X.sphSoundSpeed,X.thermalGain,X.fractureGain,X.dragLinear,X.maxSpeed,X.gravity[0],X.gravity[1],X.gravity[2],+!!X.enableBoxBounds,X.boxMin[0],X.boxMin[1],X.boxMin[2],X.sphViscScale,X.boxMax[0],X.boxMax[1],X.boxMax[2],X.sphTensionScale,ot[0],ot[1],ot[2],1/tt,X.spherePos[0],X.spherePos[1],X.spherePos[2],X.sphereRadius,X.sphereVel[0],X.sphereVel[1],X.sphereVel[2],X.sphereTempK,X.floorTempK,X.ambientTempK,X.floorHeatGain,W.reactionCount>0?X.reactionGain:0,+!!X.waterBathThermal,i,X.waterBathThermal?X.bathConvectionNu:1,X.ceilingTempK,X.shockEosGain,X.capillaryWettingGain,X.emCoilCurrentA,X.emFreqHz,X.emCoilPos[0],X.emCoilPos[1],X.emCoilPos[2],X.emCoilRadius,X.fourierScale,+(X.contactSolver===rl.PPF),0,0]),e.queue.writeBuffer(pn,0,r),mr.writeParams({chartOrigin:[X.boxMin[0]-de,X.boxMin[1]-de,X.boxMin[2]-de],tileMin:[0,0,0]}),X.contactSolver===rl.PPF&&ri.writeParams(t,X,{baseSimTimeS:mi,recordContactEvents:!!n})}function ia(e,{dt:t=1/240,substeps:n=4,readTelemetry:r=!1,recordSubstepSnapshots:i=!1,recordContactEvents:a=null,clearContactEvents:o=!0}={}){if(hi||ce===0||!e)return{stepIndex:pi,simTime:mi,substepsRun:0,doTel:!1,schedule:na(),usedSubstepSnapshots:!1,usedContactEvents:!1};let s=Math.max(1,Math.min(24,Math.trunc(n))),c=Math.max(1e-4,Math.min(.012,Number(t)||1/240)),l=a===null?!!X.enableContactEvents:!!a,u=!!(i&&si&&K>0),d=na(),f=d.specialized,p=!(!r||gi||ir.mapState!==`unmapped`);ra(c,{recordContactEvents:l});let m=e.beginComputePass({label:`${U}-pass`});l&&o&&X.contactSolver===rl.PPF&&ri.clearContactEventsInPass(m),u&&(m.setBindGroup(0,si),m.setPipeline(sn.pipeline),m.dispatchWorkgroups(1));for(let e=0;e<s;e+=1){let e=X.contactSolver===rl.PPF;f?(ri.encodePreStepSnapshot(m),m.setBindGroup(0,oi),m.setPipeline(an.pipeline),m.dispatchWorkgroups(ui),ri.encodeSolveIntoPass(m,{skipFreeGrains:!0,recordContactEvents:l})):(m.setBindGroup(0,hr),m.setPipeline(ft.pipeline),m.dispatchWorkgroups(1),m.setPipeline(mt.pipeline),m.dispatchWorkgroups(li),mr.encodeBuildInPass(m),m.setBindGroup(0,gr),m.setPipeline(ht.pipeline),m.dispatchWorkgroups(li),m.setBindGroup(0,_r),m.setPipeline(gt.pipeline),m.dispatchWorkgroups(li),X.capillaryWettingGain>.001&&(m.setBindGroup(0,ei),m.setPipeline(_t.pipeline),m.dispatchWorkgroups(li)),W.reactionCount>0&&(X.reactionGain>0||ta()>0)&&(m.setBindGroup(0,ii),m.setPipeline(en.pipeline),m.dispatchWorkgroups(li)),e&&ri.encodePreStepSnapshot(m),m.setBindGroup(0,ai),m.setPipeline(nn.pipeline),m.dispatchWorkgroups(li),K>0&&(m.setPipeline(rn.pipeline),m.dispatchWorkgroups(ui)),e&&ri.encodeSolveIntoPass(m,{skipFreeGrains:!1,recordContactEvents:l})),ni&&ni.encodeIntoPass(m,c),u&&(m.setBindGroup(0,si),m.setPipeline(cn.pipeline),m.dispatchWorkgroups(ui),m.setPipeline(ln.pipeline),m.dispatchWorkgroups(1)),pi+=1,mi+=c}return m.setBindGroup(0,hr),m.setPipeline(ft.pipeline),m.dispatchWorkgroups(1),m.setPipeline(mt.pipeline),m.dispatchWorkgroups(li),p&&(m.setBindGroup(0,ci),m.setPipeline(un.pipeline),m.dispatchWorkgroups(1)),m.end(),p&&e.copyBufferToBuffer(rr,0,ir,0,64),{stepIndex:pi,simTime:mi,substepsRun:s,doTel:p,schedule:d,usedSubstepSnapshots:u,usedContactEvents:l}}return Object.freeze({schema:au,lawAdapter:su,spatialAuthority:ue.CANONICAL_SS_EPOCH,scaleChart:ct,epochScheduler:st,get bodyCount(){return K},get particleCount(){return ce},get jointCount(){return ni?.jointCount||0},get maxSubstepSnapshots(){return ar},get materialTable(){return G.materialTable},get reactionTable(){return W},get maxParticleRadius(){return le},get stepIndex(){return pi},get simTime(){return mi},getStateParams:()=>({...X,hotLightPos:ea.hotLightPos,hotLightTempK:ea.hotLightTempK}),getScheduleInfo:na,notifyPhysicalStateMutation:function({coupledWork:e=!0}={}){e&&(fi=!0)},getResidentBodiesBuffer:()=>hn,getResidentLocalParticlesBuffer:()=>gn,getResidentWorldParticlesBuffer:()=>_n,getResidentMaterialLutBuffer:()=>Z,getResidentSphStateBuffer:()=>er,getResidentSpatialDirectoryBuffer:()=>mr.directoryBuf,getResidentJointsBuffer:()=>ni?.getResidentJointsBuffer()||null,getSubstepSnapshotsBuffer:()=>sr,getContactEventsBuffer:()=>ri?.getContactEventsBuffer()||null,getContactEventMetaBuffer:()=>ri?.getContactEventMetaBuffer()||null,getContactMetaBuffer:()=>ri?.getContactMetaBuffer()||null,getPairMetaBuffer:()=>ri?.getPairMetaBuffer()||null,setJointMotor:(e,t)=>ni?.setJointMotor(e,t),getTelemetry:()=>ea,setRuntimeParams:function(e={}){if(!e||typeof e!=`object`||Array.isArray(e))return;Array.isArray(e.gravity)&&(X.gravity=[...e.gravity]),Array.isArray(e.boxMin)&&(X.boxMin=[...e.boxMin]),Array.isArray(e.boxMax)&&(X.boxMax=[...e.boxMax]),e.enableBoxBounds!==void 0&&(X.enableBoxBounds=!!e.enableBoxBounds),Number.isFinite(Number(e.contactOmega))&&(X.contactOmega=Number(e.contactOmega));let t=!1;if(e.contactSolver!==void 0){let n=il(e.contactSolver,X.contactSolver);n!==X.contactSolver&&(t=!0),X.contactSolver=n}e.executionSchedule!==void 0&&(X.executionSchedule=id(e.executionSchedule,X.executionSchedule)),e.enableContactEvents!==void 0&&(X.enableContactEvents=!!e.enableContactEvents);let n=iu(e.ppfIterations);if(n!==null){let e=Math.max(1,Math.min(24,Math.trunc(n)));e!==X.ppfIterations&&(t=!0),X.ppfIterations=e}let r=iu(e.ppfBarrierGap);if(r!==null){let e=Math.max(.004,Math.min(.12,r));e!==X.ppfBarrierGap&&(t=!0),X.ppfBarrierGap=e}let i=iu(e.ppfStiffnessScale);i!==null&&(X.ppfStiffnessScale=Math.max(.1,Math.min(10,i)));let a=iu(e.ppfFrictionScale);if(a!==null&&(X.ppfFrictionScale=Math.max(0,Math.min(2.5,a))),t&&(ea=Object.freeze({...ea,contactSolver:X.contactSolver,ppfIterations:X.ppfIterations,ppfBarrierGap:X.ppfBarrierGap})),Number.isFinite(Number(e.sphSoundSpeed))&&(X.sphSoundSpeed=Number(e.sphSoundSpeed)),Number.isFinite(Number(e.sphViscScale))&&(X.sphViscScale=Number(e.sphViscScale)),Number.isFinite(Number(e.sphTensionScale))&&(X.sphTensionScale=Number(e.sphTensionScale)),Number.isFinite(Number(e.shockEosGain))&&(X.shockEosGain=Math.max(0,Number(e.shockEosGain))),Number.isFinite(Number(e.capillaryWettingGain))&&(X.capillaryWettingGain=Math.max(0,Number(e.capillaryWettingGain))),Number.isFinite(Number(e.emCoilCurrentA))&&(X.emCoilCurrentA=Math.max(0,Number(e.emCoilCurrentA))),Number.isFinite(Number(e.emFreqHz))&&(X.emFreqHz=Math.max(10,Number(e.emFreqHz))),Array.isArray(e.emCoilPos)&&(X.emCoilPos=[...e.emCoilPos]),Number.isFinite(Number(e.emCoilRadius))&&(X.emCoilRadius=Math.max(0,Number(e.emCoilRadius))),Number.isFinite(Number(e.thermalGain))&&(X.thermalGain=Number(e.thermalGain)),Number.isFinite(Number(e.fourierScale))&&(X.fourierScale=Math.max(.01,Number(e.fourierScale))),Number.isFinite(Number(e.fractureGain))&&(X.fractureGain=Number(e.fractureGain)),Number.isFinite(Number(e.reactionGain))&&(X.reactionGain=Number(e.reactionGain)),e.waterBathThermal!==void 0&&(X.waterBathThermal=!!e.waterBathThermal),e.waterBathChemical!==void 0&&(X.waterBathChemical=e.waterBathChemical===null?null:!!e.waterBathChemical),Number.isFinite(Number(e.bathConvectionNu))&&(X.bathConvectionNu=Math.max(1,Number(e.bathConvectionNu))),Number.isFinite(Number(e.dragLinear))&&(X.dragLinear=Number(e.dragLinear)),Number.isFinite(Number(e.floorTempK))&&(X.floorTempK=Number(e.floorTempK)),Number.isFinite(Number(e.ceilingTempK))&&(X.ceilingTempK=Number(e.ceilingTempK)),Number.isFinite(Number(e.ambientTempK))&&(X.ambientTempK=Number(e.ambientTempK)),Number.isFinite(Number(e.floorHeatGain))&&(X.floorHeatGain=Number(e.floorHeatGain)),Number.isFinite(Number(e.sphereRadius))&&(X.sphereRadius=Number(e.sphereRadius)),Number.isFinite(Number(e.sphereTempK))&&(X.sphereTempK=Number(e.sphereTempK)),Array.isArray(e.spherePos)){let t=Math.max(.001,Number(e.sphereDt)||1/60);X.sphereVel=[(e.spherePos[0]-X.spherePos[0])/t,(e.spherePos[1]-X.spherePos[1])/t,(e.spherePos[2]-X.spherePos[2])/t],X.spherePrevPos=[...X.spherePos],X.spherePos=[...e.spherePos]}Array.isArray(e.sphereVel)&&(X.sphereVel=[...e.sphereVel])},writeResidentState:function({bodiesData:t=null,worldPartData:n=null,localPartData:r=null,jointsData:i=null}={}){hi||(t&&e.queue.writeBuffer(hn,0,t),n&&e.queue.writeBuffer(_n,0,n),r&&e.queue.writeBuffer(gn,0,r),i&&ni?.getResidentJointsBuffer?.()&&e.queue.writeBuffer(ni.getResidentJointsBuffer(),0,i))},readSnapshot:async function(){if(hi||ce===0)return{bodies:new Float32Array,worldParticles:new Float32Array,localParticles:new Float32Array};dr||(dr=e.createBuffer({label:`${U}-bodies-read`,size:fn(G.bodiesData.byteLength,128),usage:Q.MAP_READ|Q.COPY_DST}),fr=e.createBuffer({label:`${U}-world-read`,size:fn(G.worldPartData.byteLength,48),usage:Q.MAP_READ|Q.COPY_DST}),pr=e.createBuffer({label:`${U}-local-read`,size:fn(G.localPartData.byteLength,32),usage:Q.MAP_READ|Q.COPY_DST}));let t=e.createCommandEncoder({label:`${U}-snapshot`});t.copyBufferToBuffer(hn,0,dr,0,G.bodiesData.byteLength),t.copyBufferToBuffer(_n,0,fr,0,G.worldPartData.byteLength),t.copyBufferToBuffer(gn,0,pr,0,G.localPartData.byteLength),e.queue.submit([t.finish()]),await Promise.all([dr.mapAsync(Q.MAP_READ),fr.mapAsync(Q.MAP_READ),pr.mapAsync(Q.MAP_READ)]);let n=new Float32Array(dr.getMappedRange().slice(0)),r=new Float32Array(fr.getMappedRange().slice(0)),i=new Float32Array(pr.getMappedRange().slice(0));try{dr.unmap()}catch{}try{fr.unmap()}catch{}try{pr.unmap()}catch{}return{bodies:n,worldParticles:r,localParticles:i}},readSubstepSnapshots:async function(t=null){if(hi||!sr||!cr||K===0)return Object.freeze({count:0,maxSlots:ar,overflowCount:0,slots:Object.freeze([])});ur||(ur=e.createBuffer({label:`${U}-substep-meta-read`,size:16,usage:Q.MAP_READ|Q.COPY_DST}),lr=e.createBuffer({label:`${U}-substep-snap-read`,size:sr.size,usage:Q.MAP_READ|Q.COPY_DST}));let n=e.createCommandEncoder({label:`${U}-read-substep-snaps`});n.copyBufferToBuffer(cr,0,ur,0,16),n.copyBufferToBuffer(sr,0,lr,0,sr.size),e.queue.submit([n.finish()]),await Promise.all([ur.mapAsync(Q.MAP_READ),lr.mapAsync(Q.MAP_READ)]);let r=new Uint32Array(ur.getMappedRange(0,16)),i=Math.min(r[3],ar),a=t===null?i:Math.max(0,Math.min(i,Math.trunc(Number(t)||0))),o=r[2],s=K*32,c=new Float32Array(lr.getMappedRange(0,a*or)),l=Array(a);for(let e=0;e<a;e+=1)l[e]=c.slice(e*s,(e+1)*s);try{ur.unmap()}catch{}try{lr.unmap()}catch{}return Object.freeze({count:a,writtenCount:i,maxSlots:ar,overflowCount:o,slots:Object.freeze(l)})},readContactEvents:()=>ri.readContactEvents(),readDiagnostics:()=>ri.readDiagnostics(),encodeStep:ia,step:async function({dt:t=1/240,substeps:n=4,readTelemetry:r=!1,asyncTelemetry:i=!1,onTelemetry:a=null,commandEncoder:o=null,recordSubstepSnapshots:s=!1,recordContactEvents:c=null,clearContactEvents:l=!0}={}){if(hi||ce===0||r&&!i&&_i&&(await _i.catch(()=>{}),hi))return ea;let u=!o,d=o||e.createCommandEncoder({label:`${U}-step-${pi}`}),f=ia(d,{dt:t,substeps:n,readTelemetry:r,recordSubstepSnapshots:s,recordContactEvents:c,clearContactEvents:l}),p=f.doTel,m=f.stepIndex,h=f.simTime;if(p&&(gi=!0),!u)return ea;if(e.queue.submit([d.finish()]),p){let e=ir.mapAsync(Q.MAP_READ).then(()=>{if(!hi){let e=new Float32Array(ir.getMappedRange(0,64));if(ea=Object.freeze({schema:au,stepIndex:m,simTime:h,bodyCount:K,intactBodyCount:Math.round(e[2]),particleCount:ce,rigidParticleCount:Math.round(e[4]),sphLiquidCount:Math.round(e[5]),fracturedCount:Math.round(e[6]),vaporCount:Math.round(e[7]),reactionEventCount:Math.round(e[11]),kineticEnergy:e[0],avgTempK:e[1],linearMomentum:Object.freeze([e[8],e[9],e[10]]),hotLightPos:Object.freeze([e[12],e[13],e[14]]),hotLightTempK:e[15],cellCount:at,contactSolver:X.contactSolver,ppfIterations:X.ppfIterations,ppfBarrierGap:X.ppfBarrierGap,accuracyTier:se.TIER_2_REPRESENTATIVE_EFFECTIVE,scientificValidation:!1}),typeof a==`function`)try{a(ea)}catch{}}try{ir.unmap()}catch{}}).catch(e=>{if(!i&&!hi&&e?.name!==`AbortError`)throw e}).finally(()=>{gi=!1,_i===e&&(_i=null)});_i=e,i||await e}return ea},dispose:function(){if(!hi){hi=!0;try{ri?.dispose()}catch{}try{ni?.dispose()}catch{}try{mr?.dispose()}catch{}for(let e of[pn,Z,mn,hn,gn,_n,er,tr,nr,rr,ir,sr,cr,lr,ur,dr,fr,pr])try{e?.destroy()}catch{}}}})}var sd=e=>(e%4-1.5)*18,cd=e=>(Math.floor(e/4)-1.5)*18;function ld(e){return Math.abs(e.x)<=.18&&Math.abs(e.z)<=.18}function ud(e){return Math.hypot(Math.max(0,Math.abs(e.x)-.18),Math.max(0,Math.abs(.1+e.y+.18)-.18),Math.max(0,Math.abs(e.z)-.18))<=.10400000000000001}function dd(e,t){let n=[],r=[];for(let e=0;e<13;e++){n.push({shapeId:2,materialKey:ga,mass:50,position:[sd(e),.1,cd(e)],angularDrag:0,linearDrag:0,renderScale:.1,particles:[{radius:.1,mass:1,localPos:[0,0,0]}]},{shapeId:0,materialKey:ma,mass:0,isStatic:!0,position:[sd(e),-.18,cd(e)],renderScale:.18,particles:[{radius:.18,mass:1,localPos:[0,0,0]}]});for(let t=0;t<4;t++)r.push({type:uc.SPRING_DAMPER,bodyA:2*e,bodyB:-1,anchorA:[0,0,0],anchorB:[sd(e),.1,cd(e)+.5],restLength:.5})}let i={materialTable:ao(t,[ga,ma]),rigidBodySpecs:n,jointSpecs:r},{bodiesData:a}=uu(i),{data:o}=hc(r,a,32),s=od(e,{...i,label:`road-rider-support`,boxMin:[-37,-10,-37],boxMax:[37,10,37],gravity:[0,-9.81,0],thermalGain:0,waterBathThermal:!1,fractureGain:0,sphereRadius:0,dragLinear:0,maxSpeed:160,contactSolver:`ppf`,ppfIterations:4,ppfBarrierGap:.001,jointIterations:1}),c=a.byteLength+o.byteLength,l=e.createBuffer({label:`road-rider-support-poses`,size:c,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),u=s.getResidentBodiesBuffer(),d=s.getResidentJointsBuffer(),f=!1;return{solve:async function(t,n,r){for(let i=0;i<t.length&&!f;i+=13){let c=t.slice(i,i+13);for(let e=c.length;e<13;e++){a.set([sd(e),.1,cd(e)],e*2*32),a.fill(0,e*2*32+8,e*2*32+11);for(let t=0;t<4;t++)o[24*(4*e+t)+23]=1}for(let[e,{offset:t,velocity:r,inertia:i,links:s}]of c.entries()){let c=e*2*32;a.set([sd(e)+t.x,.1+t.y,cd(e)+t.z,i],c),a.set([r.x*i,r.y*i,r.z*i],c+8),a[c+27]=i;for(let[t,r]of s.entries()){let i=24*(4*e+t);o[i+7]=r.k,o.set([sd(e)+r.anchor.x,.1+r.anchor.y,cd(e)+r.anchor.z,r.limit*n],i+8),o[i+15]=r.length,o[i+22]=r.damping,o[i+23]=Number(r.broken)}}e.queue.writeBuffer(u,0,a),e.queue.writeBuffer(d,0,o);let p=s.step({dt:n,substeps:r}),m=e.createCommandEncoder();if(m.copyBufferToBuffer(u,0,l,0,a.byteLength),m.copyBufferToBuffer(d,0,l,a.byteLength,o.byteLength),e.queue.submit([m.finish()]),await Promise.all([p,l.mapAsync(GPUMapMode.READ)]),f)return;try{let e=new Float32Array(l.getMappedRange());for(let[t,n]of c.entries()){let r=t*2*32;n.offset.set(e[r]-sd(t),e[r+1]-.1,e[r+2]-cd(t)),n.velocity.fromArray(e,r+8).divideScalar(n.inertia);for(let r=0;r<4;r++)n.links[r].broken=e[a.length+24*(4*t+r)+23]>.5}}finally{l.unmap()}}},dispose(){f=!0,l.destroy(),s.dispose()}}}var fd=e=>!!(e?.crash&&(e.wipeoutTimer||e.dead||e.wrecked)),pd=(...e)=>new D(...e),md=pd();function hd(e,t){for(let n of t.particles){md.fromArray(n.localPos).applyQuaternion(t.quat).add(t.pos);let r=e.road?.at(md.z,md.x);if(md.y-(r?.height||0)<=(n.radius+.004)*Math.hypot(1,r?.dx||0,r?.dz??-Math.tan(r?.pitch||0)))return!0}return!1}function gd(e,t,{base:n,inv:r,offset:i}){let o=e.crash,s=e.bike,{frame:c,pelvis:l}=o.poses,u=o.road?.mapped?o.road.locate(n):rc(t,o.startS-n.z,o.startX+n.x),d=new a().setFromQuaternion(c.quat,`YXZ`);s.heading=-d.y-(o.road?.mapped?u.yaw:0),s.pitch=d.x+(o.road?0:u.pitch),e.rollRad=d.z;let f=c.omega.clone().applyAxisAngle(pd(0,1,0),-d.y);s.pitchRate=f.x,s.yawRate=-f.y,s.rollRate=f.z,e.s=u.s,e.lateral=o.road?.mapped?u.lateral:o.startX+n.x,Object.assign(s,{ready:!0,lastS:e.s,lastLateral:e.lateral,worldX:u.x,worldZ:u.z,lastAir:0});let p=0,m=pd();for(let e of o.parts)Z[e.name]?.bit&s.damage.lost||(m.addScaledVector(e.vel,e.mass),p+=e.mass);m.divideScalar(p),o.road?.mapped&&m.applyAxisAngle(pd(0,1,0),u.yaw),e.lateralVel=m.x,e.speedMs=-m.z,s.vy=m.y,e.yAir=e.vyAir=0,e.pitchRad=s.pitch-Math.atan(u.slope*Math.cos(s.heading)+u.cross*Math.sin(s.heading));let h=o.road?.mapped?o.road.origin.y:o.road?rc(t,o.startS,o.startX).y:u.y;s.heave=h+n.y-.25*(1-Math.cos(e.rollRad));let g=l.pos.clone().sub(c.pos);s.support={offset:i,velocity:l.vel.clone().sub(c.vel).sub(c.omega.clone().cross(g)).applyQuaternion(r),broken:o.attachments.reduce((e,t)=>t.broken?e|t.spec.attachment:e,0),backend:o.backend};for(let e of[`front`,`rear`]){let t=s[e],n=o.poses[e],i=pd(...n.axis).applyQuaternion(n.quat);t.omega=-n.omega.clone().sub(c.omega).dot(i),t.y=h+n.pos.y,t.speedY=n.vel.y,t.travel=t.y-.34-s.heave-t.arm*Math.sin(s.pitch),i.applyQuaternion(r);let a=pd(0,1,0).applyEuler(n.rotation).applyQuaternion(n.quat).applyQuaternion(r);t.angle=Math.atan2(i.z*a.x-i.x*a.z,a.y),e===`front`&&(s.steer=Math.atan2(i.z,i.x))}}function _d(e){return e.hasOcean?-1.5:e.world&&e.climate===`coast`?0:-1/0}function ef(e,t,n){let r=_d(e);return Number.isFinite(r)?t.road?.mapped?r-t.road.origin.y-n.y:r-rc(e,t.startS-n.z,t.startX+n.x).y+(t.road?.at(n.z,n.x)?.height||0)-n.y:-1/0}function tf(e,t){return!t||!Number.isFinite(_d(e))?!1:ef(e,t,t.poses.torso.pos)>0||!t.separations.has(`head`)&&ef(e,t,t.poses.head.pos)>-.1}var nf={dragon:{turns:41},iroha:{turns:32},stelvio:{turns:40},furka:{turns:26},cherohala:{turns:7},blueridge:{turns:14},diamonds:{turns:32},blackdragon:{turns:23},beartooth:{turns:13},chief:{turns:8},poudre:{turns:16},million:{turns:22},pikes:{turns:25},peak:{turns:6},arches:{turns:13},monument:{turns:0},coronado:{turns:26},yarnell:{turns:23},angeles:{turns:23},mulholland:{turns:20},bigsur:{turns:23},skaggs:{turns:29},tioga:{turns:13},ebbets:{turns:21},cascades:{turns:5},spiral:{turns:19},needles:{turns:24},kanc:{turns:9},hawk:{turns:10},storm:{turns:22},hana:{turns:16},cabot:{turns:4},icefields:{turns:1},seatosky:{turns:5},duffey:{turns:17},ens:{turns:32},graciosa:{turns:41},libertadores:{turns:12},siete:{turns:8},losalta:{turns:10},susten:{turns:23},grimsel:{turns:26},gotthard:{turns:45},bernina:{turns:30},sanber:{turns:34},pordoi:{turns:48},sella:{turns:36},gardena:{turns:46},falzarego:{turns:33},amalfi:{turns:50},futa:{turns:18},glockner:{turns:27},silvretta:{turns:42},nockalm:{turns:18},timmels:{turns:21},galibier:{turns:42},telegraphe:{turns:31},bonette:{turns:34},turini:{turns:44},roset:{turns:18},tourmalet:{turns:52},pour:{turns:26},blackforest:{turns:10},rossfeld:{turns:13},ronda:{turns:25},tossa:{turns:37},toses:{turns:36},pyrenees:{turns:18},douro:{turns:3},estrela:{turns:20},applecross:{turns:30},glencoe:{turns:12},cat:{turns:10},snake:{turns:11},blackmountain:{turns:19},snaefell:{turns:7},troll:{turns:32},geiranger:{turns:23},trans:{turns:21},transalp:{turns:43},adriatic:{turns:17},vrsic:{turns:61},kotor:{turns:55},tizi:{turns:12},chapman:{turns:27},frans:{turns:20},longtom:{turns:8},hafeet:{turns:26},jais:{turns:30},hakone:{turns:13},venus:{turns:7},bandai:{turns:27},aso:{turns:11},hai:{turns:26},oxley:{turns:23},gillies:{turns:35},ocean:{turns:39},glorious:{turns:10},crown:{turns:21},takaka:{turns:42},seward:{turns:24},turnagain:{turns:15},sterling:{turns:35},kenai:{turns:72},pacific:{turns:8,low:2,high:30,gain:170,bend:94},sierra:{turns:8,low:-18,high:18,gain:215,bend:117},redwood:{turns:10,low:-16,high:16,gain:195,bend:114}},rf=[...so.values(),...us.map(e=>({...fs[e],classic:!0,region:`Classic`,climate:{pacific:`coast`,redwood:`forest`,sierra:`desert`}[e]}))].map(e=>({...e,...nf[e.id]})),af=e=>e.classic?ss:as(e);function of(e,t){return e.turns-t.turns||e.bend-t.bend||e.lengthM-t.lengthM||e.id.localeCompare(t.id)}var sf=rf.reduce((e,t)=>of(e,t)<=0?e:t),cf=e=>e.turns+(e.turns===1?` turn`:` turns`),lf=e=>e.turns<10?`Easy`:e.turns<25?`Moderate`:e.turns<40?`Hard`:`Expert`,uf=e=>document.getElementById(e),df=e=>e.normalize(`NFD`).replace(/\p{Diacritic}/gu,``).toLowerCase().trim(),ff=e=>(e.lengthM/1e3).toFixed(2)+` km`,pf=e=>af(e)+` m wide`;function mf(e,{change:t,pause:n,resume:r,error:i}){let a=uf(`road-book`),o=uf(`road-find`),s=uf(`road-list`),c=uf(`road-biome`),l=uf(`road-sort`),u=uf(`ride-road`),d=rf;uf(`course-total`).textContent=d.length;let f=d[0],p,m=0,h=e.value,g=new Map,_=new Set,v=e=>li.has(e)?`Alaska`:`Atlas`,y=e=>e.classic||co(e.id),b=uf(`alaska-race`),x=new URL(`./road-credits.html`,location.href);x.searchParams.set(`data`,lo.href),x.searchParams.set(`index`,uo.href),x.searchParams.set(`alaska`,si.href),x.searchParams.set(`stages`,ci.href),uf(`world-credit`).href=uf(`road-credits`).href=x.href;for(let e of[...new Set(d.map(e=>e.climate))].sort())c.add(new Option(e[0].toUpperCase()+e.slice(1),e));for(let t of[...new Set(d.filter(e=>!e.classic).map(e=>e.region))].sort()){let n=document.createElement(`optgroup`);n.label=t;for(let e of d.filter(e=>e.region===t).sort((e,t)=>e.name.localeCompare(t.name)))n.append(new Option(e.name,e.id));e.append(n)}function S(e,t){f=e,p?.setAttribute(`aria-pressed`,`false`),p=t,p?.setAttribute(`aria-pressed`,`true`),uf(`road-name`).textContent=e.name,uf(`road-place`).textContent=e.region+` · `+e.climate+` · `+lf(e),uf(`road-stats`).replaceChildren(...[cf(e),ff(e),pf(e),e.gain+` m ascent`].map(e=>{let t=document.createElement(`span`);return t.textContent=e,t}));let n=y(e),r=v(e.id),i=_.has(r),a=uf(`road-stops`);a.hidden=!e.checkpoints,a.textContent=e.checkpoints?`Anchorage → Girdwood → Summit Lake → Soldotna`:``;let o=uf(`road-plot`);n?function(e,t){let{samples:n,low:r,high:i}=t,{width:a,height:o}=e,s=e.getContext(`2d`);s.clearRect(0,0,a,o);let c=n.map(e=>e.x),l=n.map(e=>e.z),u=Math.min(...c),d=Math.max(...c),f=Math.min(...l),p=Math.max(...l),m=Math.min((a-70)/Math.max(1,d-u),(o-185)/Math.max(1,p-f)),h=e=>a/2+(e.x-(d+u)/2)*m,g=e=>(o-126)/2+(e.z-(p+f)/2)*m;s.fillStyle=`#243749`;for(let e=10;e<a;e+=31)for(let t=10;t<o-124;t+=31)s.fillRect(e,t,3,3);s.lineJoin=s.lineCap=`round`,s.beginPath();for(let e of n)s.lineTo(h(e),g(e));s.strokeStyle=`#ffba49`,s.lineWidth=5,s.stroke();for(let e of[n[0],n.at(-1)])s.fillStyle=e.s?`#fff`:`#38e6bc`,s.strokeStyle=`#122332`,s.beginPath(),s.arc(h(e),g(e),10,0,2*Math.PI),s.fill(),s.stroke();for(let[e,r]of(t.checkpoints||[]).entries()){let t=n.find(e=>e.s>=r.station);s.beginPath(),s.arc(h(t),g(t),16,0,Math.PI*2),s.fillStyle=`#f7b44e`,s.fill(),s.stroke(),s.font=`bold 21px system-ui`,s.fillStyle=`#131d28`,s.fillText(e+1,h(t)-6,g(t)+8)}s.beginPath();for(let e=0;e<n.length;e++)s.lineTo(e*(a-2)/(n.length-1),o-8-80*(n[e].y-r)/Math.max(i-r,1));s.strokeStyle=`#98cfef`,s.lineWidth=3,s.stroke(),s.lineTo(a,o),s.lineTo(0,o),s.closePath(),s.fillStyle=`#66c6ff26`,s.fill(),s.font=`bold 20px system-ui`,s.fillStyle=`#b8cce1`,s.fillText(`ELEVATION   `+r+` – `+i+` m`,0,o-100),s.fillStyle=`#38e6bc`,s.fillText(`●  START`,a-108,o-100)}(o,e.classic?ms(e.id):function(e){let t=li.has(e.id)?la(e,Math.ceil(e.n/800)):os(e);return{...e,samples:t}}(e)):(o.getContext(`2d`).clearRect(0,0,o.width,o.height),!i&&!g.has(r)&&D(e)),u.disabled=!n&&!i||!p,u.textContent=n?e.checkpoints?`Race all three stages`:`Ride this road`:i?`Retry terrain download`:`Loading terrain…`}function C(e){let t=l.value===`width`?af:e=>e[l.value];return l.value===`easy`?e.sort(of):l.value===`hard`?e.sort((e,t)=>of(t,e)):l.value!==`suggest`&&e.sort((e,n)=>t(n)-t(e)),e}function w(){let e=df(o.value);b.setAttribute(`aria-pressed`,String(c.value===`boreal`));let t=C(d.filter(t=>(!c.value||t.climate===c.value)&&df(t.name+` `+t.region+` `+(li.has(t.id)?`AK 1 Seward Highway`+([`kenai`,`sterling`].includes(t.id)?` Sterling Highway`:``):``)).includes(e)));if(uf(`road-count`).textContent=t.length+` / `+d.length,s.replaceChildren(),!t.length){uf(`road-stops`).hidden=!0,s.textContent=`No matching roads`,uf(`road-name`).textContent=`No matching roads`,uf(`road-place`).textContent=`Try another name or scenery`,uf(`road-stats`).replaceChildren();let e=uf(`road-plot`);e.getContext(`2d`).clearRect(0,0,e.width,e.height),u.disabled=!0,p=null}else{t.includes(f)||(f=t[0]);for(let e of t){let t=document.createElement(`button`),n=document.createElement(`small`);t.textContent=e.name,t.dataset.course=e.id,t.dataset.turns=e.turns,n.textContent=cf(e)+` · `+e.region+` · `+ff(e),l.value===`width`&&(n.textContent+=` · `+pf(e)),t.append(n),t.onclick=()=>S(e,t),s.append(t),e===f&&S(e,t)}s.scrollTop=p?Math.max(0,p.offsetTop-s.offsetTop-s.clientHeight/2):0}}async function T(n){let r=++m;if([...e.options].some(e=>e.value===n)){if(so.has(n))try{await _o(n),_.delete(v(n))}catch(e){_.add(v(n)),r===m&&i(e.message);return}return m===r&&(t(n),!0)}}function E(t){++m,h=e.value=t}async function D(e){let t=v(e.id);if(!g.has(t)){_.delete(t),g.set(t,e.id);try{await _o(e.id)}catch{_.add(t)}finally{g.delete(t)}a.open&&p&&v(f.id)===t&&S(f,p)}}return b.onclick=()=>{o.value=``,c.value=c.value===`boreal`?``:`boreal`,f=c.value?d.find(e=>e.id===`kenai`):null,w()},uf(`open-roads`).onclick=()=>{E(h),n(),a.showModal(),f=d.find(t=>t.id===e.value)||f,o.value=c.value=``,w(),f.classic&&!co(`monument`)&&D({id:`monument`})},a.onclose=r,uf(`close-roads`).onclick=()=>a.close(),u.onclick=()=>{p&&(y(f)?(a.close(),T(f.id)):(D(f),S(f,p)))},o.oninput=c.onchange=w,l.onchange=()=>{f=null,w()},e.onchange=()=>{T(e.value),e.blur()},{pick:T,sync:E,dialog:a,next:function(e){let t=C(d.filter(e=>y(e)||!_.has(v(e.id)))),n=t[(t.findIndex(t=>t.id===e)+1)%t.length].id;return T(n),n}}}var hf=e=>Math.max(0,Math.min(1,e)),gf=/^(arm|fore|leg|calf)(L|R)$/;function _f(e,t,n,r){if(r<1.5||e.trauma>=1||e.vitalLoss)return;let i=t.name,a=i===`head`,o=i.includes(`L`)?-1:i.includes(`R`)?1:Math.sign(-n.x||e.side||1),s=a&&r>4.5?`fencing`:r>3.2&&!a?`guard`:`twitch`,c=hf((r-1.3)/6),l=(s===`fencing`?3:+(s===`guard`))+c,u=e.response,d=e.loadTime||0;u&&d<u.end&&l<=u.strength+.12||(e.response={kind:s,side:o,site:i,severity:c,strength:l,start:d,end:d+(s===`fencing`?1.45:s===`guard`?1.35:.37)*(.78+.4*c)})}function ep(e,t){let n=t.b.name;if(t.broken||e.trauma>=1||e.injuries.has(`torso`))return!1;let r=n.match(gf);if(!r)return n===`torso`;let[,i,a]=r,o=i===`arm`||i===`fore`?`arm`:`leg`;return!e.injuries.has(o+a)&&!e.injuries.has(n)}function tp(e,t){if(e.trauma>=1||e.vitalLoss||e.injuries.has(`torso`))return;let n=t.steer||0,r=(t.throttle||0)-(t.brake||0),i=t.lookAround?-n:t.leanX||0,a=t.lookAround?r:t.leanY||0;if(Math.max(Math.abs(n),Math.abs(r),Math.abs(i),Math.abs(a))<=.08)return;let o={x:n,y:r,u:i,v:a};for(let t of e.links){if(t.spec.sleeve||t.spec.type!==uc.REVOLUTE_HINGE||!ep(e,t))continue;let n=t.b.name.match(gf);if(n&&np(o,n[1]===`arm`||n[1]===`fore`,n[2]===`R`?1:-1))return o}}function np(e,t,n){if(!e)return 0;let{x:r,y:i,u:a,v:o}=e,s=t?i+r*n:o+a*n;return Math.abs(s)>.08?Math.max(-1,Math.min(1,s)):0}function rp(e,t,n=e.command,r=0){let i=e.response;if(!i&&!e.activation&&!n)return;let a=(e.loadTime||0)+r;i&&(a>=i.end||e.trauma>=1||e.vitalLoss||e.injuries.has(`torso`))&&(e.response=null);let o=a-(i?.start||0);if(e.response||n)for(let t of e.links)!t.spec.sleeve&&t.broken&&(t.b.name===`torso`||gf.test(t.b.name))&&e.injuries.add(t.b.name);let s=e.response?hf((o-.035)*14)*hf((i.end-a)*4)*(.4+.6*i.severity):0;(e.trauma>=1||e.vitalLoss||e.injuries.has(`torso`))&&(e.command=n=null);let c=0,l=0;for(let r of e.links){if(r.spec.sleeve||r.spec.type!==uc.REVOLUTE_HINGE)continue;let a=0,u=0;if((s||n)&&ep(e,r)){let e=r.b.name,t=e.endsWith(`R`)?1:-1,c=t===i?.side,d=e.startsWith(`arm`),f=e.startsWith(`fore`),p=e.startsWith(`leg`),m=e.startsWith(`calf`),h=e===`torso`?0:np(n,d||f,t);if(h)u=(d?-3.3:f?5.4:p?-2.7:-4.2)*h,a=(d?33:f?19:p?72:48)*Math.abs(h),l++;else if(!s)a=0;else if(i.kind===`fencing`)(d||f)&&(u=(d?-3.6:5.2)*(c?1:-1),a=d?29:16);else if(i.kind===`guard`){let t=Math.sin(o*(6+i.severity*2)+(c?0:1.4));u=(p||m?1:-1)*(t*3+1.3),a=p||m?28:13,e===`torso`&&(u=-t*1.8,a=34),c||(a*=.55)}else c&&(f||m)&&(a=m?19:11,u=-4*Math.sin(o*38));h||(a*=s)}a&&c++,(a||r.motorOn)&&(r.motorOn=!!a,t(r,u,a))}e.activation=c,e.voluntary=l}function ip(e,t,n,r,i,a){rp(e,(e,i,a)=>{let o=e.motorRow||=new Float32Array(2);o[0]=i,o[1]=a/r,n.writeBuffer(t,(24*e.index+20)*4,o)},i,a)}function ap(e,t){rp(e,({a:e,b:n,length:r,spec:i},a,o)=>{if(!o)return;let s=new D(...i.axisA).applyQuaternion(e.quat),c=n.pos.clone().sub(e.pos),l=c.clone().cross(s).normalize(),u=Math.max(r,.07),d=c.angleTo(n.origin.clone().sub(e.origin).applyQuaternion(e.quat)),f=n.origin.clone().sub(e.origin).applyQuaternion(e.quat);if(d>1.32&&Math.sign(f.dot(l))===-Math.sign(a))return;let p=1/(1/e.mass+1/n.mass),m=(a*u-l.dot(n.vel.clone().sub(e.vel)))*p,h=o*t/u,g=Math.max(-h,Math.min(h,m));e.vel.addScaledVector(l,-g/e.mass),n.vel.addScaledVector(l,g/n.mass);let _=g/(p*u);n.omega.addScaledVector(s,-_*e.mass/(e.mass+n.mass)),e.omega.addScaledVector(s,_*n.mass/(e.mass+n.mass))})}function op(e,{now:t=()=>performance.now(),schedule:n=setTimeout,cancel:r=clearTimeout}={}){let i=1/60,a=i*1e3,o,s=!1,c,l=0,u={steps:0,lagMs:0,late:0};function d(){s=!1,l++,r(c),u.lagMs=0}async function f(r){if(s&&r===l)try{for(let n=0;n<4&&t()>=o-.25;n++){let n=t()-o;u.lagMs=Math.max(0,n),n>a&&u.late++,o+=a;let c=await e(i);if(!s||r!==l)return;if(u.steps++,c===!1){d();return}}c=n(()=>f(r),Math.max(0,o-t()))}catch(e){throw d(),e}}return{start:function(){if(s)return;s=!0,o=t()+a;let e=++l;c=n(()=>f(e),a)},stop:d,stats:u}}var sp=(e,t=0,n=0,r=0,i=1)=>({radius:e,localPos:[t,n,r],mass:i});function cp(e,t){let n=new D,r=new D,i=0;for(let e of t)n.addScaledVector(r.fromArray(e.localPos),e.mass),i+=e.mass;n.divideScalar(i);for(let e of t)r.fromArray(e.localPos).sub(n).toArray(e.localPos);e.add(n)}function lp(e,t,n){let r=Math.ceil(e.length()/(t*1.25)),i=[];for(let n=0;n<r;n++){let a=e.clone().multiplyScalar((n+.5)/r-.5);i.push(sp(t,a.x,a.y,a.z))}if(n){let t=e.clone().multiplyScalar(.5);if(i.push(sp(.069,t.x,t.y,t.z,.55)),n===`boot`)for(let e of[-.077,-.151])i.push(sp(.07,t.x,t.y-.004,t.z+e,.38))}return i}function up(e,t){if(!e.span||!t)return;let n=e.span.clone().normalize().cross(t.direction),r=n.length(),i=t.peak*r;if(!(i>=.004))return;n.normalize();let a=[];for(let t of e.particles){let e=Math.min(i,t.radius*.25,t.radius-.03);if(e<=0)a.push(t);else for(let r of[-1,1]){let i=new D().fromArray(t.localPos).addScaledVector(n,r*e);a.push(sp(t.radius-e,i.x,i.y,i.z,t.mass/2))}}return a}function dp(e,t){let n=new a(-e.tuck,0,e.shift,`ZXY`);return t.map(([e,t,r,i,a])=>{let o=new D(t,r,i).applyEuler(n);return sp(e,o.x,o.y,o.z,a)})}function fp(e){return dp(e,[[.136,0,.027,.008,2],[.106,-.053,-.007,.014,1],[.106,.053,-.007,.014,1],[.091,0,-.04,-.044,1]])}function pp(e){return dp(e,[[.052,0,-.008,0],[.052,0,.008,0]])}function mp(e){let t=[],n=new a(-e.tuck,0,e.shift,`ZXY`);for(let e of[-.088,.088])for(let r of[-.115,.024,.117]){let i=new D(r<0?e*.74:r>.1?e*1.39:e,r,0).applyEuler(n);t.push(sp(r<0?.096:r>.1?.107:.121,i.x,i.y,i.z))}return t}function hp(e,t){let n=new u().setFromEuler(new a(-e.angle,-t,0,`YXZ`)),r=pg.map(e=>({...e,localPos:new D(...e.localPos).applyQuaternion(n).toArray()}));r.push(sp(.072));for(let e=0;e<6;e++){let t=e*Math.PI/3,i=new D(0,.147*Math.cos(t),.147*Math.sin(t)).applyQuaternion(n);r.push(sp(.057,i.x,i.y,i.z,.27))}return r}function gp(e){let t=[],n=[],r=[],i=e.model===`cruiser`?.07:0;for(let a of[-1,1]){let o=mr(e,a);for(let e of[o.x*.82,o.x])t.push({...sp(o.r,e,o.y-.63,o.z-.02,.04),peg:a});for(let e of[-.285,-.115,.055,.225])t.push(sp(.129,a*.092,-.026,e)),t.push(sp(.106,a*.082,.084,e));for(let e of[-.253,-.122])t.push(sp(.111,a*.084,.262,e,.48));for(let e of[.14,.273,.407])t.push({...sp(.078,a*.069,.18-i,e,.44),saddle:!0});for(let e of[.3,.396,.492,.588,.684,.78,.876])t.push(sp(.067,a*.274,-.162-e*.062,e,.12));for(let e of[-.077,.105])for(let t of[-.078,.05])n.push(sp(.122,a*.129,t,e));for(let t=1;t<=2;t++){let r=t/6;n.push(sp(.05,a*.117,-.53*r,.07-(e.front.arm-.49)*r,.24))}for(let e of[-.149,.016,.181])r.push(sp(.112,a*.118,e*.12,e))}for(let t=-.24;t<=.241;t+=.06)n.push(sp(.034,t*Math.cos(e.steer),.12,.1+t*Math.sin(e.steer),.085));for(let e=-.16;e<=.161;e+=.08)n.push(sp(.051,e,.178,.004,.04)),n.push(sp(.05,e,.242,.047,.04));return{frame:t,nose:n,tail:r}}function _p(e){if(e.isStatic||!(e.mass>0)||!e.particles?.length)return e;let t=Math.fround(e.mass),n=2**(Math.floor(Math.log2(t))-23),r=t/n,i=0,a=0,o=0;for(let t of e.particles)i+=t.mass??1;let s=e.particles.map(e=>{o+=e.mass??1;let t=Math.round(r*o/i),s=t-a;return a=t,{...e,mass:s*n}});return{...e,mass:t,particles:s}}var em=new u(0,0,1,0),tm=([e,t,n])=>[-e,-t,n];function nm({parts:e,bodies:t,joints:n}){return{specs:t.map(_p).map((t,n)=>e[n].halfTurn?{...t,quaternion:new u().fromArray(t.quaternion).multiply(em).toArray(),particles:t.particles.map(e=>({...e,localPos:tm(e.localPos)}))}:t),constraints:n.map(t=>{let n={...t};return e[t.bodyA].halfTurn&&(n.anchorA=tm(t.anchorA),n.axisA=tm(t.axisA)),e[t.bodyB].halfTurn&&(n.anchorB=tm(t.anchorB),n.axisB=tm(t.axisB)),n})}}function rm(e){e.halfTurn&&e.quat.multiply(em)}var im=Object.freeze({street:{name:`Kestrel 750`,type:`Standard`,color:0xff840b,mass:164,torque:131,redline:1340,final:1,area:.402,front:.78,rear:.74,height:.54,spring:29600,damping:1940,travel:.093,trail:.105,section:1,tread:.0055,block:.018,gravel:1,brake:1040},cruiser:{name:`Longspur 1600`,type:`Cruiser`,color:0x9c2632,mass:277,torque:162,redline:706,final:.74,area:.61,front:.97,rear:.78,height:.44,spring:43700,damping:2830,travel:.063,trail:.157,section:1.47,tread:.005,block:.021,gravel:.76,brake:1120},sport:{name:`Vector RR`,type:`Sport`,color:0xe13036,mass:182,torque:156,redline:1580,final:1.06,area:.293,front:.7,rear:.75,height:.55,spring:41400,damping:2470,travel:.077,trail:.092,section:.89,tread:.0047,block:.012,gravel:.66,brake:1420},tour:{name:`Atlas 1300`,type:`Touring`,color:3958945,mass:334,torque:154,redline:970,final:.9,area:.71,front:.86,rear:.82,height:.55,spring:48900,damping:3410,travel:.112,trail:.128,section:1.7,tread:.006,block:.022,gravel:.85,brake:1370},adventure:{name:`Ridgeline 900`,type:`Adventure`,color:0xcaa959,mass:202,torque:107,redline:1080,final:1.13,area:.59,front:.83,rear:.73,height:.66,spring:22e3,damping:2140,travel:.174,trail:.114,section:1.36,tread:.008,block:.03,gravel:1.48,brake:1070},dirt:{name:`Lynx 450`,type:`Dirt`,color:3258744,mass:111,torque:58,redline:1230,final:1.58,area:.57,front:.79,rear:.69,height:.74,spring:13800,damping:1390,travel:.225,trail:.089,section:.91,tread:.011,block:.052,gravel:1.8,brake:590}});function am(e){return im[e?.model]??im.street}var om=(e,t)=>e.redline*(t?1.06:1),sm=(e,t=!1)=>Math.round(2*om(e,t)*.34/(5.85*e.final))/2,cm=(...e)=>new D(...e),lm=(e,t,n)=>Math.max(t,Math.min(e,n)),um={front:3.4,rear:5.6};function dm(e,t){let n=e[t],r=t===`front`,i=cm(0,.34+n.travel,-n.arm),a=r?cm(0,1.02,-.46):cm(0,.5,.06),o=a.clone().sub(i),s=r?o.clone().normalize():cm(1,0,0),c=[],l=r?e.steer:0;for(let e of[-1,1]){let t=e*(r?.134:.142),n=cm(t*Math.cos(l),0,t*Math.sin(l)),i=r?.28:o.length(),a=Math.ceil(i/.06);for(let e=0;e<=a;e++){let t=n.clone().addScaledVector(o,i/o.length()*e/a);c.push({radius:e?.034:.048,mass:e?1:1.5,localPos:t.toArray()})}}return{hub:i,crown:a,span:o,axis:s,parts:c,key:r?`slider`:`swingarm`,parent:r?`nose`:`frame`}}function fm(e,t,n,r,i,o,s){let c=t===`front`,l=e[t],u=am(e),{key:d,hub:f,crown:p,axis:m,parts:h,span:g,parent:_}=dm(e,t),v=u.travel,y=v*(c?1-.65*e.damage.fork:1)-l.travel,b=v*.56+l.travel,x=e.ready?l.speedY-e.vy-l.arm*e.pitchRate*Math.cos(e.pitch):0,S=c?0:x/g.z,C=r(d,f.toArray(),um[t],h,`Al`,cm(S,0,0)),w=c?e.steer:0,T=cm(Math.cos(w),0,Math.sin(w)),E=r(t,f.toArray(),l.mass-um[t],hp(l,w),ma,T.clone().multiplyScalar(-l.omega));E.axis=T.toArray(),E.rotation=new a(-l.angle,-w,0,`YXZ`);let D=c?m.clone().multiplyScalar(x/m.y):cm(S,0,0).cross(f.clone().sub(p)),O=C.origin.clone().sub(f);if(C.vel.add(cm(S,0,0).cross(O).add(D).applyQuaternion(s)),E.vel.add(D.applyQuaternion(s)),c)i(_,d,f.toArray(),uc.PRISMATIC_SLIDER,305,!1,{suspension:`slider`,axisA:m.toArray(),axisB:m.toArray(),limitMin:-y/m.y,limitMax:b/m.y});else{let e=g.length(),t=t=>Math.asin(lm((t-g.y)/e,-1,1));i(_,d,p.toArray(),uc.REVOLUTE_HINGE,440,!1,{suspension:`pivot`,limitMin:t(-b)-t(0),limitMax:t(y)-t(0)})}i(d,t,f.toArray(),uc.REVOLUTE_HINGE,c?330:465,!1,{axisA:E.axis,axisB:E.axis,suspension:`axle`});let k=c?m.y:1,A=(c?-e.rear.arm:e.front.arm)/(e.front.arm-e.rear.arm),j=o*9.81*A,M=c?p:cm(f.x,.86,f.z),N=M.distanceTo(f)+(j/l.spring+l.travel)/k;i(_,d,f.toArray(),uc.SPRING_DAMPER,c?305:440,!1,{suspension:`spring`,anchorA:M.clone().sub(n[_].origin).toArray(),reducedMass:1/(1/l.mass+1/o),stiffness:l.spring*k*k,damping:l.damper*k*k,restLength:N})}var pm=cm(),mm=cm();function hm({a:e,b:t,spec:n},r){let i=pm.fromArray(n.axisA).applyQuaternion(e.quat);return r.fromArray(n.anchorA).applyQuaternion(e.quat).add(e.pos).sub(mm.fromArray(n.anchorB).applyQuaternion(t.quat).add(t.pos)),r.addScaledVector(i,-lm(r.dot(i),n.limitMin,n.limitMax)),r.negate()}var gm=e=>e.kind===`van`?2.4:2.1;function _m(e){return e.kind===`van`?.26:.18}function eh(e,t,n){let r=.195,i=.335,a=e?.016:.012,o=e?.006:.004,s=Math.PI*((i*i-(i-a)**2)*.23+2*((i-a)**2-r*r)*.006),c=Math.PI*(r*r-(r-o)**2)*.23,l=Math.PI*(.135**2-.053**2)*(e?.045:.032);return s*n+(c+l)*t}function th(e,t,n,r){for(let i of t){let t=e.startS-i.s;if(i.wreckTimer>0||t>130||t<-360)continue;let a=i.kind===`van`,o=gm(i),s=[],c=(e,t,n,r,i=1)=>s.push({localPos:[e,t,n],radius:r,mass:i});for(let e of[-.63,0,.63]){for(let t=-3;t<=3;t++)c(e,.622,t*(o-.346)/3,.346);for(let t of a?[1.14,1.64]:[1.13])for(let n=-2;n<=2;n++)c(e,t,.24+n*(a?.74:.49),.32,.35)}for(let e of[-1,1]){for(let t=-7;t<=7;t++)c(t*.865/7,.42,e*o,.075,.066);for(let t=-3;t<=3;t++)c(t*.254,.82,e*(o-.151),.174,.15);c(e*.988,1.06,-.85,.092,.036)}let l=_m(i)*n,d=eh(a,n,r),f=s.reduce((e,t)=>e+t.mass,0);for(let e of s)e.mass*=(l-4*d)/f;let p=(a?1.36:1)*180;for(let e of s)e.mass*=1-p/(l-4*d);let m=s.filter(e=>e.radius===.346&&e.localPos[2]<-.85);for(let e of m)e.mass+=p/m.length;for(let e of[-.895,.895])for(let t of[-1,1])for(let n=0;n<12;n++){let r=n*Math.PI/6;c(e,.34+.22000000000000003*Math.cos(r),t*o*.64+.22000000000000003*Math.sin(r),.115,d/12)}let h=new D,g=0;for(let e of s)g+=e.mass,h.addScaledVector(new D(...e.localPos),e.mass);h.divideScalar(g);for(let e of s)new D(...e.localPos).sub(h).toArray(e.localPos);let _=new u().setFromAxisAngle(new D(0,1,0),i.oncoming?Math.PI:0),v=h.clone().applyQuaternion(_).add(new D(i.lateral-e.startX,0,t)),y=new D(i.lateralVel||0,0,-i.speedMs),b={index:e.bodies.length,name:i.id,car:i,pos:v,vel:y,quat:_,omega:new D,mass:l,origin:h,radius:h.y,materialKey:`Fe`,halfLength:o};e.vehicles.set(i.id,b),e.parts.push(b),e.bodies.push(b.spec={shapeId:10,particles:s,mass:l,materialKey:`Fe`,velocity:y.toArray(),position:v.toArray(),quaternion:_.toArray(),linearDrag:0,angularDrag:.09})}}function nh(e,t,n,r){let i=new D,a=new D,o=new D,s=new D,c=new D,l=new u,d=t.spec.particles.map(e=>({center:new D().fromArray(e.localPos).applyQuaternion(t.quat).add(t.pos),radius:e.radius})),f=0;for(let u of e.parts){r?s.copy(r):s.subVectors(u.vel,t.vel);let p=u.omega.length();c.copy(u.omega).normalize();let m=u.particles||e.bodies[u.index].particles;for(let e of m){let t=o.fromArray(e.localPos).length(),r=Math.max(1,Math.ceil(p*n*Math.sqrt(t/.008))),m=n/r;function h(t,n){return p&&l.setFromAxisAngle(c,n*p).multiply(u.quat),t.fromArray(e.localPos).applyQuaternion(p?l:u.quat).add(u.pos).addScaledVector(s,n)}h(i,-n);for(let t=0;t<r;t++){let r=-n+m*t;if(r>=f)break;h(a,r+m).sub(i);let s=a.lengthSq();for(let t of d){o.subVectors(t.center,i);let n=o.lengthSq()-(e.radius+t.radius+.004)**2;if(n<=0){f=r;break}let c=o.dot(a);if(c<=0)continue;let l=c*c-s*n;if(l<0)continue;let u=n/(c+Math.sqrt(l));u<=1&&(f=Math.min(f,r+u*m))}i.add(a)}}}return f}function rh(e,t,n,r=!1){if(!(n>0))return;let i=e.poses.frame,a=new D,o=new u,s=new D,c=0;for(let a of t){let t=a.pos.clone().sub(i.pos),o=i.vel.clone().sub(a.vel),l=a.halfLength;if(r){let t=0;o.set(0,0,0);for(let n of e.parts){let e=n.mass||1;t+=e,o.addScaledVector(n.vel,e)}if(o.divideScalar(t).sub(a.vel),e.road&&!e.airborne){let t=e.road.at(i.pos.z,i.pos.x),n=new D(-(t.dx||0),1,-(t.dz??-Math.tan(t.pitch||0)));o.projectOnPlane(n.normalize())}}let u=l+3+o.length()*n;if(t.lengthSq()>u*u)continue;let d=n,f=nh(e,a,d,r?o:null),p=l/Math.max(l/.35,o.length());for(;f===-d&&d<p&&(r||o.dot(t)>0);)d=Math.min(2*d,p),f=nh(e,a,d,r?o:null);f<c&&(c=f,r&&s.copy(o).multiplyScalar(f))}if(c){for(let t of e.parts){r?t.pos.add(s):t.pos.addScaledVector(t.vel,c);let e=t.omega.length();e&&t.quat.premultiply(o.setFromAxisAngle(a.copy(t.omega).normalize(),c*e))}if(!r)for(let t of e.vehicles.values())t.pos.addScaledVector(t.vel,c)}}function ih(e,t){let n=new D,r=new D,i=new D,a=new D,o=new u;function s(e,t,n){let r=t.length();r&&e.hingeMoment&&(o.setFromAxisAngle(t.divideScalar(r),n*r/e.hingeMoment),e.quat.premultiply(o))}let c=e.blocked||=new Uint8Array(e.parts.length**2),l=(t,n)=>Math.min(t.index,n.index)*e.parts.length+Math.max(t.index,n.index);c.fill(0);for(let t of e.links)t.broken||(c[l(t.a,t.b)]=1);for(let o of e.parts)for(let u of e.parts){if(u.index>=o.index||c[l(u,o)])continue;let d=t=>t.extent??=Math.max(...e.bodies[t.index].particles.map(e=>Math.hypot(...e.localPos)+e.radius)),f=d(o)+d(u);if(u.pos.distanceToSquared(o.pos)>f*f)continue;let p=e.bodies[o.index].particles,m=e.bodies[u.index].particles;for(let e of p)if(r.fromArray(e.localPos).applyQuaternion(o.quat).add(o.pos),!(r.distanceToSquared(u.pos)>(u.extent+e.radius)**2))for(let c of m){i.fromArray(c.localPos).applyQuaternion(u.quat),n.copy(i).add(u.pos).sub(r);let l=n.lengthSq(),d=e.radius+c.radius;if(l>=d*d)continue;let f=Math.sqrt(l);f<1e-8?n.set(1,0,0):n.divideScalar(f),i.cross(n),a.subVectors(r,o.pos).cross(n);let p=1/u.mass+1/o.mass+i.lengthSq()/(u.hingeMoment||1/0)+a.lengthSq()/(o.hingeMoment||1/0);t?.(u,o);let m=(d-f)/p;u.pos.addScaledVector(n,m/u.mass),o.pos.addScaledVector(n,-m/o.mass),s(u,i,m),s(o,a,-m),r.fromArray(e.localPos).applyQuaternion(o.quat).add(o.pos)}}}function ah(e){for(let{car:t,pos:n,origin:r,quat:i}of e.vehicles.values()){let a=n.clone().sub(r.clone().applyQuaternion(i)),o=e.road?.mapped&&e.road.locate(a);t.s=o?o.s:e.startS-a.z,t.lateral=o?o.lateral:e.startX+a.x}}var oh=(...e)=>new D(...e),sh=oh(0,1,0),ch=(e,t,n)=>Math.max(t,Math.min(e,n));function lh(e,t){return e?t.bike?ic(e,t):rc(e,t.s,t.lateral):{x:t.lateral,y:0,z:-t.s,yaw:0,curvature:0,rightX:1,rightZ:0}}function uh(e,t,n,r){return oh(e.rightX*t-e.rightZ*r,n,e.rightZ*t+e.rightX*r)}function dh(e,t){return{nx:e.rightX*t.x+e.rightZ*t.z,ny:t.y,nz:e.rightX*t.z-e.rightZ*t.x}}function fh(e,t,n,r=!0){let i=t.bike,o=am(i),s=e.yaw+i.heading,c=i.ready?i.pitch:t.pitchRad,l=new u().setFromEuler(new a(c,-s,t.rollRad,`YXZ`)),d=(i.ready?i.heave:e.y+t.yAir)+.25*(1-Math.cos(t.rollRad)),f=oh(e.x,d,e.z),p=oh(0,o.height,0).applyQuaternion(l).add(f),m=uh(e,t.lateralVel,i.ready?i.vy:t.vyAir,-t.speedMs),h=oh(i.pitchRate,-i.yawRate,i.rollRate).applyAxisAngle(sh,-s),g=[];function _(e,t,n,r=!1){t.applyQuaternion(l).add(f);let i=t.clone().sub(p),a=h.clone().cross(i).add(m);g.push({pos:t,vel:a,r:n,arm:i,part:e,body:r})}function v(e,t,n,r=!1){for(let i of n)_(e,oh(...i.localPos).add(t),i.radius,r)}let{frame:y,nose:b,tail:x}=gp(i);v(`frame`,oh(0,.63,.02),y),v(`nose`,oh(0,.9,-.56),b),i.damage.lost&Z.tail.bit||v(`tail`,oh(...Z.tail.center),x);for(let e of nr(i)){let t=Z[e];v(e,oh(...t.center),lr(t))}for(let e of[`front`,`rear`]){let t=i[e],{key:n,parts:a,hub:o}=dm(i,e);v(n,o,a),r&&v(e,o,hp(t,e===`front`?i.steer:0))}let S=ai(t);v(`torso`,S.torso,mp(S),!0),v(`neck`,S.neck,pp(S),!0),v(`head`,S.head,fp(S),!0);for(let e of[`L`,`R`]){let t=S[e];for(let[n,r,i,a,o]of[[`arm`,t.shoulder,t.elbow,.073],[`fore`,t.elbow,t.hand,.063,`hand`],[`leg`,t.hip,t.knee,.087],[`calf`,t.knee,t.ankle,.069,`boot`]])v(n+e,r.clone().lerp(i,.5),lp(i.clone().sub(r),a,o),!0)}let C=n.mass(t),{pitch:w,yaw:T,roll:E}=n_(i,o);return{p:t,tr:e,mass:C,yaw:s,inv:oh(1/w,1/T,1/(E+C*o.height**2)),samples:g,v:m}}function ph(e,t,n,r){let i,a=e.v||e.samples[0].vel,{left:o,bottom:s,back:c,right:l,top:u,front:d}=function(e,t,n){let r=1/0,i=1/0,a=1/0,o=-1/0,s=-1/0,c=-1/0;for(let{pos:l,vel:u,r:d}of e){let e=(t.x-u.x)*n,f=(t.y-u.y)*n,p=(t.z-u.z)*n;r=Math.min(r,l.x-d+Math.min(0,e)),i=Math.min(i,l.y-d+Math.min(0,f)),a=Math.min(a,l.z-d+Math.min(0,p)),o=Math.max(o,l.x+d+Math.max(0,e)),s=Math.max(s,l.y+d+Math.max(0,f)),c=Math.max(c,l.z+d+Math.max(0,p))}return{left:r,bottom:i,back:a,right:o,top:s,front:c}}(t.samples,a,n);for(let f of e.samples){let{pos:e,vel:p,r:m}=f,h=(a.x-p.x)*n,g=(a.y-p.y)*n,_=(a.z-p.z)*n;if(!(e.x+m+Math.max(0,h)<o||e.x-m+Math.min(0,h)>l||e.z+m+Math.max(0,_)<c||e.z-m+Math.min(0,_)>d||e.y+m+Math.max(0,g)<s||e.y-m+Math.min(0,g)>u))for(let e of t.samples){let t=f.r+e.r,a=f.pos.x-e.pos.x,o=f.vel.x-e.vel.x;if(Math.abs(a)>t+Math.abs(o)*n)continue;let s=f.pos.z-e.pos.z,c=f.vel.z-e.vel.z;if(Math.abs(s)>t+Math.abs(c)*n)continue;let l=f.pos.y-e.pos.y,u=f.vel.y-e.vel.y;if(Math.abs(l)>t+Math.abs(u)*n)continue;let d=a*a+l*l+s*s;r&&d<t*t&&r.push({line:oh(a,l,s),radius:t});let p=o*o+u*u+c*c;if(!p)continue;let m=a*o+l*u+s*c,h=m*m-p*(d-t*t);if(h<=0)continue;let g=Math.max(-n,(-m-Math.sqrt(h))/p);if(g>0||g>(i?.t??0))continue;let _=oh(a+g*o,l+g*u,s+g*c).normalize(),v=-(_.x*o+_.y*u+_.z*c);v<=0||i&&g===i.t&&v<=i.speed||(i={one:f,two:e,n:_,speed:v,t:g})}}return i}function mh({p:e,tr:t}){let n=e.bike;if(n.ready&&!n.front.load&&!n.rear.load)return oh();let{rightX:r,rightZ:i,slope:a=0,cross:o=0}=t;return oh(-i*a-r*o,1,r*a-i*o).normalize()}function hh({p:e,tr:t},n,r){if(n.lengthSq()<1e-16)return;let i=e.bike;if(r?.world){let t=ic(r,e),a=r.world.locate(t.x+n.x,t.z+n.z),o=t.yaw-a.yaw,s=Math.cos(o),c=Math.sin(o),l=e.speedMs,u=e.lateralVel;e.speedMs=l*s-u*c,e.lateralVel=l*c+u*s,i.heading+=o,i.worldX=a.x,i.worldZ=a.z,e.s=i.lastS=a.s,e.lateral=i.lastLateral=a.lateral}else{let{nx:r,nz:i}=dh(t,n);e.s+=gs(t,e.lateral,-i,r),e.lateral+=_s(t,e.lateral,r)}i.heave+=n.y,i.front.y+=n.y,i.rear.y+=n.y}function gh(e,t,n,r,i,a=0){if(!n.length)return;let o=mh(e),s=mh(t),c=o.clone().add(s).normalize(),l=oh(e.tr.x-t.tr.x,e.tr.y-t.tr.y,e.tr.z-t.tr.z),u=oh(),d=oh();i&&d.copy(i.n).multiplyScalar(-i.t*a*(1/e.mass+1/t.mass));let f=0;for(let{line:e,radius:t}of n){let n=e.add(d).length();n>=t||(f=Math.max(f,t-n),n>0&&u.addScaledVector(e,(t-n)/n))}if(!f)return;c.lengthSq()&&(u.projectOnPlane(c),l.projectOnPlane(c)),u.dot(l)<=0&&u.copy(l),u.lengthSq()<1e-12&&u.set(e.tr.rightX,0,e.tr.rightZ),u.normalize();let p=0;for(let{line:e,radius:t}of n){let n=t*t-e.lengthSq();if(n<=0)continue;let r=e.dot(u);p=Math.max(p,Math.sqrt(r*r+n)-r)}let m=e.mass+t.mass;u.multiplyScalar(Math.min(p,f)/m),hh(e,u.clone().multiplyScalar(t.mass),r),hh(t,u.multiplyScalar(-e.mass),r)}var _h={barrier:[[0,.14,0,.375,.18,2.1],[0,.66,0,.205,.38,2.1]],sign:[[0,.76,0,.06,.85,.06],[0,1.84,0,.6,.7,.06]],fence:[...[1.58,-1.58].map(e=>[0,.59,e,.1,.69,.1]),...[.48,1.04].map(e=>[0,e,0,.085,.095,1.8])]};function eg(e,t,n,r,i=_h[n.kind]){let a,o=uh(t,n.lateralVel||0,0,-(n.speedMs||0)),s=t.yaw,c=oh(t.x,t.y,t.z);for(let t of e.samples){let e=t.pos.clone().sub(c).applyAxisAngle(sh,s),n=t.vel.clone().sub(o).applyAxisAngle(sh,s);for(let[o,c,l,u,d,f]of i){if(Math.abs(e.x-o)>u+t.r+Math.abs(n.x)*r||Math.abs(e.z-l)>f+t.r+Math.abs(n.z)*r||Math.abs(e.y-c)>d+t.r+Math.abs(n.y)*r)continue;let i=-r;for(let r=0;r<8&&i<=(a?.t??0);r++){let r=e.x+n.x*i-o,p=e.z+n.z*i-l,m=e.y+n.y*i-c,h=oh(r-ch(r,-u,u),m-ch(m,-d,d),p-ch(p,-f,f)),g=h.length()-t.r,_=-h.normalize().dot(n);if(_<=0)break;if(g<1e-6){(!a||i<a.t||_>a.speed)&&(a={one:t,n:h.applyAxisAngle(sh,-s),speed:_,t:i});break}i+=g/_}}}return a}function tg(e,t,n){let r=t.arm.clone().addScaledVector(n,-t.r).cross(n).applyAxisAngle(sh,e.yaw),i=r.clone().multiply(e.inv),a=t.body?hr[t.part.replace(/[LR]$/,``)]:e.mass,o=r.dot(i)+1/a-1/e.mass;return{...dh(e.tr,n),part:t.part,body:t.body,torque:i,rot:o}}function ng(e,t,n,r){let{p:i,mass:a,tr:o}=e,s=i.bike,{nx:c,ny:l,nz:u,impulse:d,torque:f}=t,p=d/a;if(i.lateralVel+=c*p,s.vy+=l*p,i.speedMs-=u*p,s.rollRate+=f.z*d,s.yawRate-=f.y*d,s.pitchRate+=f.x*d,t.part.startsWith(`fore`)){let e=t.part.endsWith(`L`)?-1:1,r=u*Math.cos(s.heading)-c*Math.sin(s.heading),i=e*.36,a=s.front.inertia+s.front.mass*am(s).trail**2;s.steer=ch(s.steer+i*r*d*-n/a,-.55,.55)}let m=-n*c*p,h=-n*u*p;if(r?.world){let e=r.world.locate(o.x+m*o.rightX-h*o.rightZ,o.z+m*o.rightZ+h*o.rightX);i.s=e.s,i.lateral=e.lateral,s.lastS=i.s,s.lastLateral=i.lateral,s.worldX=e.x,s.worldZ=e.z}else i.s+=gs(o,i.lateral,-h,m),i.lateral+=_s(o,i.lateral,m);s.heave-=n*l*p}var rg=(e,t,n)=>Math.max(t,Math.min(n,e));function ig(e,t,n,r,i=0){if(!n)return;let a=e.bike,o=a.heading+(t.arm>0?a.steer:0),s=Math.cos(o),c=Math.sin(o),l=Math.sin(a.heading),u=Math.cos(a.heading),d=t.arm*l+e.lateralVel*i,f=-t.arm*u-e.speedMs*i,p=e.lateralVel+t.arm*a.yawRate*u,m=-e.speedMs+t.arm*a.yawRate*l,h=1/0,g;for(let e of n){let n=e.x+e.vx*i-d,a=e.z+e.vz*i-f,o=n*s+a*c,l=a*s-n*c,u=e.y+e.vy*i-t.y,_=(e.vx-p)*s+(e.vz-m)*c,v=e.vy-t.speedY,y=(e.vz-m)*s-(e.vx-p)*c,b=rg(-(o*_+l*y+u*v)/(_*_+v*v+y*y+1e-8),0,r),x=Math.abs(o+b*_),S=e.r+.34;if(x>e.r+.085||u>.32+e.r)continue;let C=Math.hypot(o+b*_,u+b*v,l+b*y)-S;C>.018||C>=h||(h=C,g={pt:e,c:s,s:c,hx:o,hy:u,hz:l,u:_,v,a:y})}return g}function ag(e,t,n,r,i){if(n*n+r*r+i*i<1e-5)return;let{pt:a,c:o,s}=t;(e.contacts||=[]).push({pt:a,x:o*n-s*i,y:r,z:s*n+o*i})}function og(e,t,n,r,i,a,o){if(!n)return;let{hx:s,hy:c,hz:l,pt:u,u:d,v:f,a:p,c:m,s:h}=n,g=Math.hypot(s,c,l)||1,_=s/g,v=c/g,y=l/g,b=-(_*d+v*f+y*p),x=g-u.r-.34;if(b<=0||x>b*r+.003)return;let S=b/(1/u.mass+v*v/t.mass+(1-v*v)/i);t.speedY-=v*S/t.mass,t.fy-=(m*_-h*y)*S/r,t.fx+=(h*_+m*y)*S/r;let C=(m*_-h*y)*S/u.mass,w=v*S/u.mass,T=(h*_+m*y)*S/u.mass;for(let e of a)e.slot===u.slot&&(e.x-=C*o,e.y-=w*o,e.z-=T*o,e.vx+=C,e.vy+=w,e.vz+=T);ag(e,n,_*S,v*S,y*S)}function sg(e,t,n,r,i){let{a,c:o,s}=e,c=new D(o*n-s*i,r,s*n+o*i);(a.pendingKick||=new D).add(c),(a.pendingSpin||=new D).add(new D(t.ax,t.ay,t.az).cross(c))}var cg=9.81,lg=.34,ug=[14.5,11.4,9.2,7.7,6.65,5.85],dg=(e,t,n)=>Math.max(t,Math.min(e,n)),fg=(e,t,n,r,i)=>({localPos:[e,t,n],radius:r,mass:i}),pg=Array.from({length:16},(e,t)=>fg(0,.262*Math.cos(t*Math.PI/8),.262*Math.sin(t*Math.PI/8),.078,1)),mg=[-1,1].flatMap(e=>[-1,1].flatMap(t=>[-1,1].map(n=>fg(e*.118,t*.128,n*.284,.122,1))));function hg(e,t){let{bodiesBufData:n}=cc([{particles:e,mass:t}]),[r,i,a,o]=n.slice(4,8),s=(e,t,r)=>e*e*n[16]+t*t*n[17]+r*r*n[18];return[s(1-2*(i*i+a*a),2*(r*i-a*o),2*(r*a+i*o)),s(2*(r*i+a*o),1-2*(r*r+a*a),2*(i*a-r*o)),s(2*(r*a-i*o),2*(i*a+r*o),1-2*(r*r+i*i))]}var gg=hg(pg,1)[0];function _g(e,t,n=0,r=e.front,i,a=0){let o=gn(t),s=o.reduce((e,t)=>e+Z[t].mass,0),c=o.filter(e=>!(n&Z[e].bit)).map(e=>{let t=Z[e];return{center:t.center,mass:t.mass+(i?.[e]?.mass||0)}}),l=o.reduce((e,t)=>e+(n&Z[t].bit?0:i?.[t]?.mass||0),0),u=sr(n)-l,d=n&Z.tail.bit?Z.tail.mass:0,f=[...mg.map(t=>({...t,mass:(e.mass-59-s-d)/8})),...c.map(({center:[t,n,r],mass:i})=>fg(t,n-e.height,r,.21,i))],p=fg(0,0,-.54,.16,19),[m,h,g]=hg([...f,fg(0,1.06-e.height,.06,.35,74),...a?[fg(0,1.1-e.height,-.4,.08,a)]:[],fg(0,lg-e.height,-r,lg,18),fg(0,lg-e.height,e.rear,lg,22),p],e.mass+74+a-u),[_]=hg([...f,p],e.mass-40-u);return{pitch:m,yaw:h,roll:g,barePitch:_}}var e_=new Map(Object.entries(im).map(([e,t])=>[t,_g(t,e)])),t_=new Map;function n_(e,t){let n=tr(e);if(e.front.arm!==t.front||e.payload||e.handMass)return(e.inertia?.mask!==n||e.inertia.arm!==e.front.arm)&&(e.inertia={mask:n,arm:e.front.arm,..._g(t,e.model,n,e.front.arm,e.cargo,e.handMass)}),e.inertia;if(!n)return e_.get(t);let r=e.model+n;return t_.has(r)||t_.set(r,_g(t,e.model,n)),t_.get(r)}function r_(e,t){let{yaw:n,roll:r}=t?n_(t,e):e_.get(e);return(n+r)/2}function i_(e,t,n,r){return{arm:e,mass:t,spring:n,damper:r,inertia:t*gg,omega:0,angle:0,clampImpulse:0,coupledInertia:0,travel:0,load:0,speedY:0,y:0,slip:0,force:0,corner:0}}function a_(e=`street`,t={lost:0,fork:0,frame:0,engine:0,frontLost:!1,rearLost:!1}){let n=am({model:e});return{model:e,luggage:!1,cargo:{},payload:0,handMass:0,leanX:0,leanY:0,support:null,scrape:null,front:i_(n.front-.24*t.fork,15,n.spring,n.damping),rear:i_(-n.rear,19,n.spring*1.19,n.damping*1.13),crank:150,gear:1,shift:0,torque:0,clutch:0,steer:0,heading:0,yawRate:0,pitchRate:0,rollRate:0,pitch:0,heave:0,vy:0,ready:!1,damage:t}}function o_(e,t){for(let n of e){let e=n.bike;if(e.ready)continue;n.speedMs=t,e.front.omega=e.rear.omega=t/lg;let r=am(e);e.gear=ug.findIndex(t=>t*r.final*e.rear.omega<r.redline*.79)+1||ug.length,e.crank=Math.max(150,e.rear.omega*ug[e.gear-1]*r.final)}}function s_(e){return{gear:e.gear,rpm:Math.round(e.crank*30/Math.PI),rpmPct:Math.min(100,Math.round(e.crank*100/am(e).redline))}}function c_(e,t,n,r,i,a){let o=e.rear,s=am(e);e.shift=Math.max(0,e.shift-i),e.shift||(e.gear<6&&o.omega*ug[e.gear-1]*s.final>.89*s.redline?(e.gear++,e.shift=.085):e.gear>1&&o.omega*ug[e.gear-1]*s.final<.45*s.redline&&(e.gear--,e.shift=.07));let c=ug[e.gear-1]*s.final,l=e.shift||e.crank>om(s,r>1)?0:t,u=r*(1-.62*e.damage.engine)*s.torque*(.68+.32*Math.sin(Math.PI*e.crank/s.redline)),d=dg((156-e.crank)*1.4,0,85);e.torque=l*(u+n)+d-6-.012*e.crank;let f=.095*s.torque/131;e.crank+=e.torque*i/f;let p=e.crank-c*o.omega,m=e.shift||a?0:dg((e.crank-150)*.66,0,182);return e.clutch=dg(p/(i*(1/f+c*c/o.inertia)),-m,m),e.crank-=e.clutch*i/f,e.clutch*c*.955}function l_(e,t,n,r,i,a){let o=n_(t,am(t)).pitch,s=(e.arm>0?-t.rear.arm:t.front.arm)/(t.front.arm-t.rear.arm)*r*cg,c=e.y-(t.heave+e.arm*Math.sin(t.pitch)+lg),l=e.speedY-t.vy-e.arm*t.pitchRate*Math.cos(t.pitch),u=s+e.spring*c+e.damper*l;if(e.travel=c,a){let a=e.spring,s=e.damper+a*i,c=1/r+(e.arm*Math.cos(t.pitch))**2/o,d=(u+a*i*l)/(1+s*i*(c+1/e.mass)),f=n.slope*t.forward+n.cross*t.side+(n.y+lg-e.y)/i,p=(u+a*i*l+s*(f-e.speedY+cg*i))/(1+s*i*c);return e.springForce=Math.max(d,p),e.springForce}let d=n.y+lg-e.y+(s+e.mass*cg)/195e3,f=n.slope*t.forward+n.cross*t.side-e.speedY;return e.load=d>0?Math.max(0,d*195e3+870*f):0,e.speedY+=((e.load-u)/e.mass-cg)*i,e.y+=e.speedY*i,e.clearance=Math.max(0,e.y-n.y-lg),u}function u_(e,t,n,r,i){let a=e.arm*Math.cos(t.pitch),o=e.y-t.heave-e.arm*Math.sin(t.pitch)-lg,s=i*(e.arm>0?1-.65*t.damage.fork:1),c=o-dg(o,-i*.56,s);if(e.travel=o,!c)return 0;let l=1/n+a*a/r,u=c/(1+e.mass*l),d=c>0&&e.load>1?Math.min(u,e.clearance||0):u,f=(c-d)/l,p=c>0&&e.load>1&&d<u?0:1/e.mass,m=1/(l+p);t.heave+=f/n,t.pitch+=f*a/r,e.y-=d,e.clearance=Math.max(0,(e.clearance||0)-d),e.travel-=c;let h=e.speedY-t.vy-a*t.pitchRate;if(h*c<=0)return 0;let g=m*h;return t.stopLoad+=g,t.stopPitch+=a*g,t.vy+=g/n,t.pitchRate+=a*g/r,e.speedY-=g*p,Math.abs(g)}function d_(e,t){return(t-dg(t,-e.clampImpulse,e.clampImpulse))/e.inertia}function f_(e,t,n,r,i,a,o,s,c,l){let u=Math.cos(r),d=Math.sin(r),f=t*u+n*d,p=n*u-t*d+i*e.arm,m=e.omega,h=lg*m-f,g=Math.max(2.5,Math.abs(f)),_=e.load*a,v=l?h*o/s*e.load/l:h/(s*(1/o+lg*lg/(e.inertia+e.coupledInertia))+g/Math.max(1,23*_)),y=-p/(s*(1/o+e.arm*e.arm/c)+g/Math.max(1,14*_)),b=Math.min(1,_/Math.max(.001,Math.hypot(v,y)));return e.force=v*b,e.corner=y*b,e.omega=e.clampImpulse?d_(e,-e.force*lg*s):m-e.force*lg*s/e.inertia,e.angle=(e.angle+e.omega*s)%(2*Math.PI),e.slip=(lg*e.omega-f)/g,e.fx=e.force*u-e.corner*d,e.fy=e.force*d+e.corner*u,Math.abs(e.force*(lg*e.omega-f))+Math.abs(e.corner*p)}function p_(e,t,n,r){let i=n.arm*Math.cos(t.bike.heading),a=n.arm*Math.sin(t.bike.heading);return e.world?e.world.patch(r.x+i*r.fwdX+a*r.rightX,r.z+i*r.fwdZ+a*r.rightZ,r):rc(e,t.s+gs(r,t.lateral,i,a),t.lateral+_s(r,t.lateral,a))}function m_(e,t,n,r,i,a,o){let s=h_(e,t,n,r,i,a,o);function c(e){let t=s.next(e);return t.done?t.value:t.value.then(c)}return c()}function*h_(e,t,n,r,i,a,o){let s=e.bike,c=s.front,l=s.rear;e.contacts=null;let u=am(s),{pitch:d,yaw:f,roll:p}=n_(s,u),m=i.mass(e),h=m-c.mass-l.mass,g=dg(n.brake||0,0,1),_=s.support?.broken||0,v=!(_&2),y=(_&3)!=3,b=v?dg(n.throttle||0,0,1):0,x=g>0&&b>0,S=x?0:g*u.brake*.45,C=y?dg(n.steer||0,-1,1):0,w=Math.ceil(r*(o?60:300)),T=r/w,E=ic(t,e),D=()=>Math.atan(E.slope*Math.cos(s.heading)+E.cross*Math.sin(s.heading));if(!s.ready||Math.abs(e.s-s.lastS)>3||Math.abs(e.yAir-s.lastAir)>.2){!s.ready&&e.speedMs>0&&o_([e],e.speedMs),s.heave=E.y+e.yAir,s.pitch=D(),s.vy=e.yAir?e.vyAir:E.slope*e.speedMs+E.cross*e.lateralVel;for(let n of[c,l])n.y=p_(t,e,n,E).y+lg+e.yAir,n.speedY=s.vy,n.clearance=e.yAir,n.omega=(e.speedMs*Math.cos(s.heading)+e.lateralVel*Math.sin(s.heading))/lg,n.load=e.yAir>0?0:cg*m/2;s.ready=!0}e.braking=g>0,e.brakePressure=g,e.hasPuddle=E.hasPuddle,e.surfaceMatKey=E.surfaceMatKey;let O=e.ownedUpgrades.has(`exhaust`)?1.13:1,k=a*.0011*(e.ownedUpgrades.has(`nitro`)?1.25:1)/1e3;s.stopLoad=s.stopPitch=0,s.stopImpulse=u_(c,s,h,d,u.travel)+u_(l,s,h,d,u.travel);let A=0;for(let r=0;r<w;r++){let a=e.speedMs,w=e.lateralVel;s.forward=a,s.side=w;let D=Math.hypot(a,w);s.leanX+=dg((n.leanX||0)-s.leanX,-5*T,5*T),s.leanY+=dg((n.leanY||0)-s.leanY,-4*T,4*T);let j=Math.sin(s.heading),M=Math.cos(s.heading),N=p_(t,e,c,E),P=p_(t,e,l,E),F=l_(c,s,N,h,T,o),I=l_(l,s,P,h,T,o),L=c.load+l.load>0,ee=v&&n.nitro&&!g&&e.nitro>.1&&l.load>0;e.nitroActive=!!ee,e.nitro=dg(e.nitro+(ee?-28:3.2)*T,0,e.maxNitro);let R=i.tireGrip(e,N,n.airTempK,0,g,!!o),z=i.tireGrip(e,P,n.airTempK,0,g,!!o),B=(w*M-a*j+s.yawRate*l.arm)/Math.max(4,D),V=l.load>1?Math.min(1,Math.max(Math.abs(l.corner)/(l.load*z),20*Math.abs(B))):0,te=x?1:Math.sqrt(1-V*V),H=o?Math.max(0,l.force)*T/l.mass/Math.max(2.5,D):0;s.driveSlip=l.slip-H;let ne=x?1:dg(1-7*(s.driveSlip-.045),0,1),re=c_(s,te*(ee?1:b)*ne,ee?k:0,O,T,g>0&&!x),ie=Math.atan2(w*M-a*j,Math.max(3,a*M+w*j)),ae=o?1.95*ie-3.8*s.yawRate/(D+3):1.12*ie-1.7*s.yawRate/(D+3),U=c.load*N.frictionCoeff*(1/c.mass+lg*lg/c.inertia)/60,oe=o?2.16*Math.atan2(U,Math.max(4,D)):Math.atan((c.arm-l.arm)*4/(16+D*D))+.065*(n.barTravel||1),W=n.countersteer?dg((D-4)/6,0,1):0,G=u.trail/.105,K=o?-(2.25*e.rollRad+.64*s.rollRate)*G:-(4.4*e.rollRad+1.4*s.rollRate)*Math.sqrt(G)*.46/Math.max(.3,R),q=(1-W)*(C+.34*s.leanX)+W*(.7*C+K),se=s.steer,ce=dg(q*oe+ae+s.damage.fork*.002,-.55,.55),J=.63/u.trail;s.steer+=dg((ce-s.steer)*52*Math.min(1.08,.105/u.trail),-J,J)*T;let le=0;for(let e of[c,l]){let t=e===c?0:re,n=e.omega+t*T/e.inertia,r=e===c?v?g*u.brake:0:_&8?0:S,i=Math.max(0,a*M+w*j)/lg,o=Math.min(1,Math.abs(w*M-a*j)*.65+Math.abs(C)),s=(n-i*(1-.09*(1-.82*o)))*e.inertia/T,l=Math.max(0,e.load)*(e===c?R:z)*lg,f=i<14||!L?r:dg(s+l*(.93-.56*o),0,r);e.omega=Math.sign(n)*Math.max(0,Math.abs(n)-f*T/e.inertia),e.clampImpulse=Math.max(0,f*T-Math.abs(n)*e.inertia),e.coupledInertia=e.clampImpulse>l*T?d+h*(e.arm*e.arm+(u.height-lg)**2):0}let ue=o?0:c.load*N.slope+l.load*P.slope,de=o?0:c.load*N.cross+l.load*P.cross;if(o){let r=n.obstacles&&[c,l].map(t=>ig(e,t,n.obstacles,T)),i=yield o.advance(t,e,T,[N,P],r);for(let[e,t]of[c,l].entries())Object.assign(t,i[e]),t.angle=(t.angle+t.omega*T)%(2*Math.PI),le+=Math.abs(t.force*t.slip*Math.max(2.5,D));L=c.load+l.load>1}else{let t=c.coupledInertia&&l.coupledInertia?c.load+l.load:0,i=t?a-T*ue/m:a,o=t?w-T*de/m:w;if(le=f_(c,i,o,s.heading+s.steer,s.yawRate,R,m,T,f,t),le+=f_(l,i,o,s.heading,s.yawRate,z,m,T,f,t),n.obstacles)for(let t of[c,l])og(e,t,ig(e,t,n.obstacles,T,r*T),T,m,n.obstacles,r*T)}i.coolTires(e,E,n.airTempK,le,T),e.frictionCoeff=L?(R*c.load+z*l.load)/(c.load+l.load):0;let fe=c.fx+l.fx,pe=c.fy+l.fy,me=.612*u.area*(1-.14*s.leanY)*D*D+(!o&&L?.014*(c.load+l.load):0),he=Math.min(1,me*T/(m*Math.max(.01,D))),Y=a*(1-he)+T*(fe-ue)/m,ge=w*(1-he)+T*(pe-de)/m,_e=c.arm*(c.fy*M-c.fx*j)+l.arm*(l.fy*M-l.fx*j);s.yawRate+=_e*T/f,s.vy+=((F+I)/h-cg)*T,s.heave+=s.vy*T;let et=F+I,tt=u.height-.075*s.leanY,nt=74*(.46*s.leanY-(s.support?.offset.z||0))/h,rt=(fe*M+pe*j)*tt,it=tt*Math.sin(s.pitch)-nt*Math.cos(s.pitch),at=(F*c.arm+I*l.arm)*Math.cos(s.pitch);s.pitchRate+=T*(at+rt+et*it)/d,s.pitch+=s.pitchRate*T;for(let e=0;e<3;e++){let e=u_(c,s,h,d,u.travel),t=u_(l,s,h,d,u.travel);if(s.stopImpulse+=e+t,!e&&!t)break}let ot=pe*M-fe*j,st=.32*s.leanX+(s.support?.offset.x||0),ct=-Math.atan2(ot,m*cg)-Math.atan2(74*st,m*tt),lt=(m*cg*Math.sin(e.rollRad)+ot*Math.cos(e.rollRad))*tt,X=dg((ct-e.rollRad)*7300-s.rollRate*1260,-7.5*m,7.5*m),ut=c.inertia*c.omega,dt=(ut+l.inertia*l.omega)*s.yawRate+ut*(s.steer-se)/T,ft=-74*cg*st*Math.cos(e.rollRad),pt=y?(1-W)*X+W*(dt+ft-92*s.rollRate):dt+ft,mt;L&&(s.rollRate+=(lt+pt)*T/(p+m*tt*tt)),e.rollRad+=s.rollRate*T,t.world?(s.worldX=E.x+(Y*E.fwdX+ge*E.rightX)*T,s.worldZ=E.z+(Y*E.fwdZ+ge*E.rightZ)*T,mt=t.world.locate(s.worldX,s.worldZ),e.s=mt.s,e.lateral=s.lastLateral=mt.lateral):(e.s+=gs(E,e.lateral,Y,ge)*T,e.lateral+=_s(E,e.lateral,ge)*T,mt=rc(t,e.s,e.lateral)),s.path=(s.path||0)+Math.hypot(Y,ge)*T;let ht=mt.yaw-E.yaw;s.heading+=s.yawRate*T-ht,e.speedMs=Y*Math.cos(ht)+ge*Math.sin(ht),e.lateralVel=ge*Math.cos(ht)-Y*Math.sin(ht),L&&e.yAir>0&&(A=Math.max(A,Y*E.slope+ge*E.cross-s.vy)),e.yAir=L?0:Math.max(0,s.heave-mt.y),e.vyAir=s.vy,E=mt}return s.lastS=e.s,s.lastAir=e.yAir,e.pitchRad=s.pitch-D(),A}function g_(e,t){let n=Number(e[t])||0,r=-(Number(e[t+1])||0),i=Math.hypot(n,r);if(i<=.12)return[0,0];let a=Math.min(1,(i-.12)/.88)/i;return[n*a,r*a]}function __(e,t){let n,r,i;if(t)for(let n of t)e.some(e=>e?.index===n&&e.connected!==!1&&e.mapping===`standard`)||t.delete(n);for(let a of e){if(!a||a.connected===!1||a.mapping!==`standard`)continue;let[e,o]=g_(a.axes,0),[s,c]=g_(a.axes,2),l=e=>a.buttons[e]?.pressed||a.buttons[e]?.value>.5,u=e=>Math.max(0,((a.buttons[e]?.value??+l(e))-.04)/.96),d={index:a.index,steer:e,leanX:s,leanY:c,throttle:Math.max(o,u(7)),brake:Math.max(-o,u(6)),swap:l(5),strike:l(0),kick:l(1),boost:l(2),view:l(3),menu:l(9),inspect:l(11),next:l(15)||l(13),previous:l(14)||l(12)};if(t&&!t.has(a.index)){if(d.throttle||d.boost){r??={index:a.index,held:!0};continue}t.add(a.index)}Object.keys(d).some(e=>e!==`index`&&d[e])&&(i??=d),n??=d}return i??r??n}var e1=.069,t1=.007,n1=new D(0,-1,0),r1=new D(0,1,0),i1=()=>new D;function a1(e){let t=2*Math.PI*e;return new D(.022*Math.cos(t),.0415*Math.sin(t),0)}function o1(e,t,n){let r=od(t,{...function(e){let t=[],n=[];for(let r=0;r<16;r++){let i=e.rings[r],a=Array.from({length:16},(e,t)=>({radius:t1,mass:1,localPos:a1(t/16).toArray()}));t.push({materialKey:`Fe`,shapeId:10,particles:a,mass:e.mass,position:i.pos.toArray(),velocity:i.vel.toArray(),quaternion:i.quat.toArray(),angularDrag:.22}),n.push({type:uc.BALL_SOCKET,bodyA:r,bodyB:r-1,anchorA:[0,e1/2,0],anchorB:r?[0,-.0345,0]:e.grip.toArray(),compliance:1e-8})}let r=gp(e.bike),i=[];for(let[e,t,n]of[[r.frame,.61,0],[r.nose,.9,-.56]])for(let r of e)i.push(sp(r.radius,r.localPos[0],r.localPos[1]+t,r.localPos[2]+n));for(let{knee:t,ankle:n}of[e.pose.L,e.pose.R])for(let e=0;e<=5;e++)i.push(sp(.071,...n.clone().lerp(t,e/5).toArray()));let a=i1();return cp(a,i),t.push({materialKey:`Fe`,shapeId:10,particles:i,isStatic:!0,position:a.toArray()}),{rigidBodySpecs:t,jointSpecs:n}}(e),materialTable:ao(n,[`Fe`]),label:`rash-chain`,boxMin:[-4,0,-4],boxMax:[4,5,4],gravity:[0,-9.81,0],thermalGain:0,waterBathThermal:!1,fractureGain:0,contactSolver:`ppf`,sphereRadius:0,ppfIterations:3,ppfBarrierGap:.004,jointIterations:10,maxSpeed:45,dragLinear:.75}),i=t.createBuffer({size:2048,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),a=e.anchors[0].clone(),o=i1(),s=new u,c=new Float32Array(3),l=!1,d=!1,f=0;e.backend=`ulg-toychest`;function p(){d||(d=!0,r.dispose(),i.destroy())}return{step:function(n,u){if(f=Math.min(f+n,.05),l||d)return;l=!0;let m=f;f=0;let h=Math.ceil(m*300);r.setRuntimeParams({gravity:u.toArray()});for(let[n,i]of e.rings.entries()){if(!i.push)continue;let a=i.vel.clone().multiplyScalar(e.mass).add(i.push);t.queue.writeBuffer(r.getResidentBodiesBuffer(),(32*n+8)*4,new Float32Array(a.toArray())),i.push=null}let g=[];for(let n=1;n<=h;n++)o.lerpVectors(a,e.grip,n/h).toArray(c),t.queue.writeBuffer(r.getResidentJointsBuffer(),32,c),g.push(r.step({dt:m/h,substeps:1}));a.copy(e.grip),e.anchors[0].copy(e.grip);let _=t.createCommandEncoder();_.copyBufferToBuffer(r.getResidentBodiesBuffer(),0,i,0,2048),t.queue.submit([_.finish()]),Promise.all([...g,i.mapAsync(GPUMapMode.READ)]).then(()=>{if(d)return;let t=new Float32Array(i.getMappedRange());e.rings.forEach((n,r)=>{let i=r*32;if(n.last.copy(n.pos),n.pos.fromArray(t,i),n.quat.fromArray(t,i+4).multiply(s.fromArray(t,i+28)).normalize(),n.vel.fromArray(t,i+8).divideScalar(e.mass),!Number.isFinite(n.pos.lengthSq()+n.vel.lengthSq()))throw Error(`Invalid chain pose`);e.anchors[r+1].copy(n1).multiplyScalar(e1/2).applyQuaternion(n.quat).add(n.pos)}),i.unmap(),e.interval=m,e.steps+=h,e.version++}).catch(t=>{d||(e.error=String(t),p())}).finally(()=>{l=!1})},dispose:p}}var s1=i1(),c1=i1(),l1=i1();function u1(e,t,n,r){let i=e.chain||=function(e){return{rings:Array.from({length:16},(e,t)=>({pos:i1(),vel:i1(),last:i1(),quat:new u,twist:new u().setFromAxisAngle(r1,t%2*Math.PI/2)})),grip:i1(),anchors:Array.from({length:17},i1),pose:ti(),mass:464e-6*e.getMaterialInfo(`Fe`).rho0/16,backend:`reduced`,error:null,steps:0,side:0,version:0,active:0}}(r);i.bike=e.bike;let a=e.attackSide||1,o=ai(e,i.pose)[a<0?`L`:`R`].hand;i.grip.copy(o),i.grip.x+=.035*a,i.side!==a&&function(e,t){e.gpu?.dispose(),e.gpu=null,e.side=t,e.backend=`reduced`,e.anchors[0].copy(e.grip),e.rings.forEach((t,n)=>{let r=e.anchors[n],i=e.anchors[n+1],a=Math.min(e1,Math.max(0,r.y-2*t1));i.set(r.x,r.y-a,r.z+Math.sqrt(Math.max(0,e1*e1-a*a))),t.pos.lerpVectors(r,i,.5),t.last.copy(t.pos),t.vel.set(0,0,0),t.push=null,t.quat.setFromUnitVectors(n1,c1.subVectors(i,r).normalize()).multiply(t.twist)})}(i,a);let s=e.speedMs,c=e.rollRad,l=.0011025*s*Math.abs(s)/i.mass;if(l1.set(-9.81*Math.sin(c)-s*e.bike.yawRate,-9.81*Math.cos(c),l+9.81*Math.sin(e.bike.pitch)),i.active=e.attackTimer>0?.85:Math.max(0,i.active-t),n&&i.active&&!i.error)try{return i.gpu||=o1(i,n,r),i.gpu.step(t,l1),i}catch(e){i.error=String(e)}return i.gpu&&(i.gpu.dispose(),i.gpu=null,i.backend=`reduced`),function(e,t){let{rings:n,anchors:r}=e,i=Math.ceil(t*120),a=t/i;for(let e of n)e.last.copy(e.pos);for(let t=0;t<i;t++){r[0].copy(e.grip);for(let t=1;t<=16;t++){let i=n[t-1];i.push&&=(i.vel.addScaledVector(i.push,1/e.mass),null),i.vel.addScaledVector(l1,a).multiplyScalar(Math.exp(-a*1.3)),i.pos.copy(r[t]),r[t].addScaledVector(i.vel,a)}for(let e=0;e<10;e++)for(let e=1;e<=16;e++){s1.subVectors(r[e],r[e-1]);let t=s1.length();t<1e-8||(s1.multiplyScalar((1-e1/t)/(e===1?1:2)),r[e].sub(s1),e>1&&r[e-1].add(s1),r[e].y=Math.max(t1,r[e].y))}n.forEach((e,t)=>{e.vel.subVectors(r[t+1],e.pos).divideScalar(a).clampLength(0,35),e.pos.lerpVectors(r[t],r[t+1],.5),c1.subVectors(r[t+1],r[t]).normalize(),e.quat.setFromUnitVectors(n1,c1).multiply(e.twist)})}e.interval=t,e.version++}(i,t),i}function d1(e){e.chain?.gpu?.dispose(),e.chain=null}function f1(e,t,n){let r=Math.sin(e*132.59+t*74.31+n)*3893.212;return r-Math.floor(r)}function p1(e,t,n,r,i,a){if(e.world)return function(e,t,n,r){let i=e.climate===`forest`?14:e.climate===`desert`?36:21;for(let a=Math.floor((t.x-n)/i);a<=(t.x+n)/i;a++)for(let o=Math.floor((t.z-n)/i);o<=(t.z+n)/i;o++){let s=f1(a,o,e.seed);if(s<.26)continue;let c=(a+s)*i,l=(o+f1(a,o,e.seed+29))*i;if(Math.abs(c-t.x)>n||Math.abs(l-t.z)>n)continue;let{y:u,edge:d,dx:f,dz:p}=e.world.ground(c,l);if(d<4||u<1||Math.hypot(f,p)>.58||e.climate===`alpine`&&u>1780+s*310)continue;let m=.58+.52*f1(a,o,e.seed+11);r(0,0,(e.treeKind===`redwood`?.84:.35)*m,m,s*6.28,{x:c,y:u,z:l})}}(e,a||e.world.sample(t,n),r,i);let o=e.treeKind===`redwood`,s=o?15:26,c=Math.floor((t-r)/s),l=Math.floor((t+r)/s),u=Math.max(0,Math.floor((Math.abs(n)-r-13)/s)),d=Math.floor((Math.abs(n)+r-13)/s),f=o?.84:e.hasOcean?.39:.32;for(let a=u;a<=d;a++)for(let o=e.hasOcean?1:-1;o<=1;o+=2){let u=o*(a+1);for(let d=c;d<=l;d++){let c=f1(d,u,e.seed);if(c<.17)continue;let l=o*(13+s*(a+.76*f1(d,u,e.seed+3)));if(Math.abs(n-l)>r)continue;let p=(d+.08+c*.84)*s;if(Math.abs(t-p)>r)continue;let m=.68+.61*f1(d,u,e.seed+11);i(p,l,f*m,m,c*6.28)}}}function m1(e,t){if(t&&Math.abs(e.startX)>6.75)return function(e,t){let n=rc(t,e.startS,e.startX).y,r=[],i=new Map,a=ss/2;for(let o=-8;o<=8;o++)for(let s=-5;s<=5;s++){let c=o*ss,l=s*ss,d=rc(t,e.startS-c,e.startX+l),f=Math.abs(e.startX+l)<=a,p=f?0:d.cross,m=Math.atan(d.grade),h=d.y-n,g=new D(-p,1,d.grade).normalize(),_=new u().setFromUnitVectors(new D(0,1,0),g),v=a*Math.sqrt(1+p*p+d.grade*d.grade),y=new D(l,h,c).addScaledVector(g,-v);r.push({shapeId:0,renderScale:v,position:y.toArray(),quaternion:_.toArray(),isStatic:!0,mass:0,materialKey:f?pa:`SiO2`,particles:[{mass:1,radius:v,localPos:[0,0,0]}]}),i.set(20*o+s,{x:l,y:h,z:c,rise:p,pitch:m,grade:d.grade})}function o(e,t=0){let n=Math.max(-8,Math.min(8,Math.round(e/ss))),r=Math.max(-5,Math.min(5,Math.round(t/ss))),a=i.get(20*n+r);return{height:a.y+a.grade*(a.z-e)+a.rise*(t-a.x),pitch:a.pitch}}return p1(t,e.startS,e.startX,46,(t,n,i)=>{let a=n-e.startX,s=e.startS-t,c=Math.ceil(4/i);r.push({position:[a,o(s,a).height+2,s],shapeId:10,materialKey:`C10H14O5`,mass:0,isStatic:!0,particles:Array.from({length:c},(e,t)=>({mass:1,radius:i,localPos:[0,4*(t/(c-1)-.5),0]}))})}),{at:o,bodies:r,min:[-72,-85,-112],max:[72,90,112]}}(e,t);let n=t?rc(t,e.startS).y:0,r=r=>t?rc(t,e.startS+r).y-n:0,i=[],a=[];for(let t=-15;t<36;t++){let n=r(t*ss),o=r((t+1)*ss),s=Math.atan2(o-n,ss),c=ss/(2*Math.cos(s)),l=new u().setFromAxisAngle(new D(1,0,0),s);i.push({y0:n,y1:o,pitch:s});for(let r of[-1,0,1])a.push({materialKey:r?`SiO2`:pa,shapeId:0,renderScale:c,position:[r*ss-e.startX,(n+o-ss)*.5,-(t+.5)*ss-c*Math.sin(s)],quaternion:l.toArray(),isStatic:!0,mass:0,particles:[{mass:1,radius:c,localPos:[0,0,0]}]})}return{bodies:a,at:function(e){let t=Math.max(0,Math.min(i.length-1e-6,15-e/ss)),{y0:n,y1:r,pitch:a}=i[Math.floor(t)];return{height:n+(r-n)*(t%1),pitch:a}}}}function h1(e,t,n=0){e.road??=m1(e,t);let r=new D(1,0,0),i=new u;for(let t of e.parts){let a=t.car&&t.pos.sub(t.origin.clone().applyQuaternion(t.quat)),{height:o,pitch:s}=e.road.at(a?a.z:n,t.pos.x);i.setFromAxisAngle(r,s),t.car?(t.quat.premultiply(i),a.add(t.origin.clone().applyQuaternion(t.quat)),t.pos.y+=o):(t.pos.applyQuaternion(i),t.pos.z+=n,t.pos.y+=o,t.quat.premultiply(i)),t.vel.applyQuaternion(i),t.omega.applyQuaternion(i),t.lastVel?.copy(t.vel),Object.assign(e.bodies[t.index],{shapeId:10,position:t.pos.toArray(),velocity:t.vel.toArray(),quaternion:t.quat.toArray(),angularVelocity:t.omega.toArray()})}}function g1(e){if(!e.road||e.road.mapped)return;let t=new D,n=0;for(let r of e.parts){if(!r.car&&r.name!==`front`&&r.name!==`rear`)continue;let i=0;for(let n of r.particles||r.spec.particles){t.fromArray(n.localPos).applyQuaternion(r.quat).add(r.pos);let{height:a,pitch:o}=e.road.at(t.z,t.x);i=Math.max(i,a+(n.radius+.004)/Math.cos(o)-t.y)}r.car?r.pos.y+=i:n=Math.max(n,i)}if(n)for(let t of e.parts)t.car||(t.pos.y+=n)}var _1=()=>new D,e0=_1(),t0=_1(),n0=_1(),r0=_1(),i0=new u,a0=e=>e.hingeMoment||e.mass*e.radius**2*.4;function o0(e,t,n){let r=e.road?.at(t.pos.z,t.pos.x),i=t.normal||=_1();if(i.set(-(r?.dx||0),1,-(r?.dz??-Math.tan(r?.pitch||0))).normalize(),t.base=e0.set(t.pos.x,r?.height||0,t.pos.z).dot(i),(t.pressure||=_1()).set(0,0,0),t.reaction=0,t.mu===void 0){let e=t.materialKey===`Ca10P6O26H2`?ga:t.materialKey,r=e=>no(n.getMaterialInfo(e)).friction;t.mu=(r(e)+r(pa))*.5}}function s0(e,t){let{normal:n}=t,r=t.pos.dot(n)-t.base;if(r>t.extent)return;let i=0;for(let a of e.bodies[t.index].particles){e0.fromArray(a.localPos).applyQuaternion(t.quat);let e=a.radius-r-e0.dot(n);e<=i||(i=e,t0.copy(e0).addScaledVector(n,-a.radius))}if(i<=0)return;n0.crossVectors(t0,n);let a=1/a0(t),o=i/(1/t.mass+a*n0.lengthSq());t.pos.addScaledVector(n,o/t.mass);let s=n0.length();s&&t.quat.premultiply(i0.setFromAxisAngle(n0.divideScalar(s),s*a*o)),t.reaction+=o,t.pressure.addScaledVector(t0,o)}function c0(e,t){if(!e.reaction)return;t0.copy(e.pressure).divideScalar(e.reaction),r0.crossVectors(e.omega,t0).add(e.vel).projectOnPlane(e.normal);let n=r0.length();if(!n)return;r0.divideScalar(n),n0.crossVectors(t0,r0);let r=1/a0(e),i=Math.min(n/(1/e.mass+r*n0.lengthSq()),e.mu*e.reaction/t);e.vel.addScaledVector(r0,-i/e.mass),e.omega.addScaledVector(n0,-i*r)}function l0(e,t){let n=t?e.clone().cross(t):new D;return n.lengthSq()<1e-9&&(n.set(1,0,0).projectOnPlane(e),n.lengthSq()<1e-9&&n.set(0,0,1).projectOnPlane(e)),n.x<0&&n.negate(),n.normalize().toArray()}function u0(e,t,n,r){let i=l0(e,t),a=e.clone().cross(t).dot(new D(...i))>=0,o=e.angleTo(t),s=Math.max(0,n-o),c=o+.035;return{axisA:i,axisB:i,damping:r,limitMin:a?-s:-c,limitMax:a?c:s}}var d0=new D,f0=new D,p0=new D,m0=new u,h0=new u,g0=new u,_0=(e,t,n)=>Math.min(n,Math.max(t,e));function ev(e,t){let{a:n,b:r,spec:i}=e,a=i.type===uc.BREAKABLE_WELD||i.type===uc.PRISMATIC_SLIDER;if(!a&&i.type!==uc.REVOLUTE_HINGE)return;let o=a?0:i.flexMin??-1/0,s=a?0:i.flexMax??1/0,c=e.axis||=new D(...i.axisA);d0.copy(c).applyQuaternion(r.quat),m0.copy(r.quat).invert().multiply(n.quat);let l=Math.atan2(m0.x*c.x+m0.y*c.y+m0.z*c.z,m0.w),u=_0(Math.atan2(Math.sin(2*l),Math.cos(2*l)),o,s),d=r.hingeMoment/(n.hingeMoment+r.hingeMoment);m0.setFromAxisAngle(c,u),h0.copy(r.quat).multiply(m0),g0.copy(n.quat).multiply(m0.invert()),n.quat.slerp(h0,d),r.quat.slerp(g0,1-d),f0.subVectors(n.omega,r.omega);let f=_0(f0.dot(d0)/(1+i.damping*t*8),(o-u)/t,(s-u)/t);p0.copy(d0).multiplyScalar(f).sub(f0),n.omega.addScaledVector(p0,d),r.omega.addScaledVector(p0,d-1)}var tv=new D,nv=new D,rv=new D,iv=new D;function av(e,t,n){let r=t.length();r&&(m0.setFromAxisAngle(t.divideScalar(r),r*n/e.hingeMoment),e.quat.premultiply(m0).normalize())}function ov(e,t){let{a:n,b:r,spec:i}=e;tv.fromArray(i.anchorA).applyQuaternion(n.quat),nv.fromArray(i.anchorB).applyQuaternion(r.quat),d0.subVectors(r.pos,n.pos).add(nv).sub(tv);let a=d0.length();if(a<1e-9)return;d0.divideScalar(a),rv.crossVectors(tv,d0),iv.crossVectors(nv,d0);let o=a/(1/n.mass+1/r.mass+rv.lengthSq()/n.hingeMoment+iv.lengthSq()/r.hingeMoment+(i.compliance||0)/(t*t));n.pos.addScaledVector(d0,o/n.mass),r.pos.addScaledVector(d0,-o/r.mass),av(n,rv,o),av(r,iv,-o);let s=o/t*Math.max(Math.abs(d0.x),Math.abs(d0.y),Math.abs(d0.z));e.peakImpulse=Math.max(e.peakImpulse||0,s),i.breakImpulse&&s>i.breakImpulse&&(e.broken=!0)}function sv(e,t){m0.copy(e.previousQuat).invert().premultiply(e.quat),e.omega.set(m0.x,m0.y,m0.z);let n=e.omega.length();n&&e.omega.multiplyScalar(2*Math.sign(m0.w)*Math.atan2(n,Math.abs(m0.w))/(n*t))}function cv({a:e,b:t,spec:n},r){tv.fromArray(n.anchorA).applyQuaternion(e.quat),nv.fromArray(n.anchorB).applyQuaternion(t.quat),d0.subVectors(t.pos,e.pos).add(nv).sub(tv);let i=d0.length();if(i<1e-8)return 0;d0.divideScalar(i),rv.crossVectors(tv,d0),iv.crossVectors(nv,d0);let a=1/e.mass+1/t.mass+rv.lengthSq()/e.hingeMoment+iv.lengthSq()/t.hingeMoment,o=f0.subVectors(t.vel,e.vel).dot(d0)+iv.dot(t.omega)-rv.dot(e.omega),s=n.damping+n.stiffness*r,c=((i-n.restLength)*n.stiffness+o*s)/(1+r*s*a),l=n.breakImpulse/.006,u=_0(c,-l,l)*r*r;return e.pos.addScaledVector(d0,u/e.mass),t.pos.addScaledVector(d0,-u/t.mass),av(e,rv,u),av(t,iv,-u),Math.abs(c)}var lv=fe(ga);function uv(e,t){let n=t.getMaterialInfo(ga),r=9*n.kVol*n.gShear/(3*n.kVol+n.gShear);return e.surfaceDamage>=.65||e.tension*r>lv.yieldPa}var dv=fe(ha),fv=.5*dv.yieldPa**2/dv.youngsModulusPa,pv={head:.003,torso:.016},mv=new D,hv=new D,gv=new D;function _v(e,t,n){if(e.pos.distanceToSquared(t.pos)>36)return!1;let r=t.quat.clone().invert(),i=n.clone().applyQuaternion(r),a=(t.previousQuat||t.quat).clone().invert();for(let n of e.particles){mv.fromArray(n.localPos).applyQuaternion(e.quat).add(e.pos).sub(t.pos).applyQuaternion(r),hv.fromArray(n.localPos).applyQuaternion(e.previousQuat||e.quat).add(e.previousPos||e.pos).sub(t.previousPos||t.pos).applyQuaternion(a).sub(mv);let o=hv.lengthSq();for(let e of t.spec.particles){gv.fromArray(e.localPos).sub(mv);let t=gv.dot(hv),r=n.radius+e.radius+.004,a=gv.lengthSq()-r*r,s=t*t-o*a;if(s<0)continue;let c=1;if(o>1e-12){let e=Math.sqrt(s);if(t+e<0||t-e>o)continue;c=Math.min(1,(t+e)/o)}else if(a>0)continue;if(gv.addScaledVector(hv,-c).dot(i)<0)return!0}}return!1}function ey(e,t,n){if(!(n.lengthSq()<=1))for(let r of e.vehicles.values())e.riderHits.has(r.name)||t.materialKey!==`Ca10P6O26H2`&&e.hitCars.has(r.name)||_v(t,r,n)&&(e.hitCars.add(r.name),t.materialKey===`Ca10P6O26H2`&&e.riderHits.add(r.name))}var ty=new D;function ny(e,t){for(let n of e.parts)n.car||(ty.subVectors(n.vel,n.previousVel),ty.y+=9.81*t,ey(e,n,ty))}function ry(e,t,n=!1){e.loadTime=(e.loadTime||0)+t;for(let r of e.parts){if(r.car||t===0&&r.vel.equals(r.lastVel))continue;let i=r.vel.clone().sub(r.lastVel);i.y+=9.81*t,r.lastVel.copy(r.vel);let a=i.length();if(n||ey(e,r,i),r.materialKey!==`Ca10P6O26H2`&&r.materialKey!==`Fe`&&r.materialKey!==`Al`)continue;a>r.peak&&(r.materialKey===`Ca10P6O26H2`&&e.backend!==`cpu`&&_f(e,r,i,a),r.peak=a,r.direction=i.normalize().applyQuaternion(r.quat.clone().invert()));let o=pv[r.name];if(!o)continue;if(a<1){r.load=0;continue}let s=.5*r.mass*a**2/(fv*o);e.trauma+=Math.max(0,s-r.load),r.load=Math.max(r.load,s),e.trauma>=1&&(e.response=null)}}var iy=Math.sqrt(3);function ay(e,t,n){let r=function(e,t){let n=t.pos.clone(),r=e.road?.at(n.z,n.x);n.y-=r?.height||0;let i=t.vel.clone();r&&(i.y+=i.z*Math.tan(r.pitch)-i.x*(r.dx||0));let a=Math.max(0,t.peak||0),o=(t.direction?.clone()||new D(0,1,0)).applyQuaternion(t.quat),s=new D(+(Math.abs(o.y)>.8),Math.abs(o.y)>.8?0:1,0).cross(o).normalize(),c=o.clone().cross(s),l=.031/3,u=Math.min(.068,t.radius*.77),d=[];for(let e=0;e<64;e++){let r=e*Math.PI*(3-Math.sqrt(5)),f=u*Math.sqrt((e*17%64+.5)/64),p=s.clone().multiplyScalar(f*Math.cos(r)).addScaledVector(c,f*Math.sin(r)),m=.4*u+e%5*l,h=p.clone().addScaledVector(o,-m),g=n.clone().add(h);g.y=Math.max(l,g.y);let _=t.omega.clone().cross(h).add(i);_.addScaledVector(h.normalize(),Math.min(4,a*.095)*m/u),d.push({materialKey:`H2O`,position:g.multiplyScalar(3).toArray(),velocity:_.multiplyScalar(iy).toArray(),radius:l*3})}return d}(e,n),i=od(t,{label:`road-liquid`,freeFluidParticles:r,materialTable:X([`H2O`]),boxMin:[-180,0,-960],boxMax:[180,135,540],waterBathThermal:!1,thermalGain:0,sphereRadius:0,contactSolver:`hertz-mindlin`,contactOmega:220,maxSpeed:110*iy}),a=r.length*12*4,o=t.createBuffer({size:a,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),s=!1,c=0,l=0,u=!1;e.drops=r.map(e=>new D(...e.position).divideScalar(3)),e.stopLiquid=()=>{u=!0,e.stepLiquid=e.stopLiquid=null,o.destroy(),i.dispose()},e.stepLiquid=n=>{if(c=Math.min(.05,c+n),s||e.closed||e.backgroundIterations<5&&c<.048)return;s=!0;let r=c*iy,d=Math.ceil(r*(e.backgroundIterations<5?97:200)),f=i.step({dt:r/d,substeps:d});c=0;let p=t.createCommandEncoder();p.copyBufferToBuffer(i.getResidentWorldParticlesBuffer(),0,o,0,a),t.queue.submit([p.finish()]),Promise.all([f,o.mapAsync(GPUMapMode.READ)]).then(()=>{if(e.closed||u)return;let t=new Float32Array(o.getMappedRange()),n=!0;e.drops.forEach((e,i)=>{let a=i*12,o=t[a]/3,s=t[a+1]/3,c=t[a+2]/3,l=(o-e.x)**2+(s-e.y)**2+(c-e.z)**2;(s>.016||l>(.08*r/iy)**2)&&(n=!1),e.set(o,s,c)}),o.unmap(),(l=n?l+r/iy:0)>.24&&e.stopLiquid()}).catch(async n=>{await W(t,n)||u||e.closed||(e.error=String(n),e.stopLiquid())}).finally(()=>{s=!1})}}var oy=1/60;function sy(e){let t=0;for(let n of e.particles)t=Math.max(t,Math.hypot(...n.localPos)+n.radius);return t}function cy(e){return e.shapeId!==0||!e.isStatic?e:{...e,particles:[{mass:1,radius:.12,localPos:[0,0,0]}]}}function ly(e){let t=e.parts.map((t,n)=>{let r=7+sy(e.bodies[n]),i=e=>{let n=t.pos[e],i=n+t.vel[e]*.5;return[Math.min(n,i)-r-3,Math.max(n,i)+r+3]},[a,o]=i(`x`),[s,c]=i(`z`),[l,u]=i(`y`);return{left:a,right:o,top:s,bottom:c,low:l,high:u,extent:r}}),{road:n}=e,r=n.collect?n.collect(t):n.bodies.filter(e=>{let[n,,r]=e.position,i=e.shapeId===0?Math.sqrt(3)*e.renderScale:sy(e);return t.some(e=>n+i>=e.left&&n-i<=e.right&&r+i>=e.top&&r-i<=e.bottom)}),i=!n.collect&&r.length===n.bodies.length,a=e=>Math.min(...t.map(t=>t[e]))-24,o=e=>Math.max(...t.map(t=>t[e]))+24;return{solids:r.map(cy),coversBatch:function(){if(i)return!0;for(let n=0;n<e.parts.length;n++){let{x:r,y:i,z:a}=e.parts[n].pos,{left:o,right:s,top:c,bottom:l,low:u,high:d,extent:f}=t[n];if(r-f<o||r+f>s||a-f<c||a+f>l||i-f<u||i+f>d)return!1}return!0},min:n.collect?[a(`left`),a(`low`),a(`top`)]:n.min,max:n.collect?[o(`right`),o(`high`),o(`bottom`)]:n.max}}var uy=.024*12,dy=new WeakMap;async function fy(e,t,n){let r=n.length*245,i=Math.ceil(Math.sqrt(n.length)),a=Math.ceil(n.length/i),o=[i*uy/2,a*uy/2,uy/2],s=new Float32Array(r*32),c=new Uint32Array(r*4),l=new Float32Array(r*8),u=0;for(let[e,r]of n.entries()){let n=(e%i+.5)*uy-o[0],a=(Math.floor(e/i)+.5)*uy-o[1],d=r.materialKey===ha,f=t.getMaterialInfo(d?ga:`Al`),p=t.getMaterialInfo(`H2O`);for(let t=-3;t<=3;t++)for(let i=-3;i<=3;i++)for(let o=-2;o<=2;o++,u++){let m=d&&Math.abs(i)<3&&Math.abs(t)<3&&Math.abs(o)<2?p:f,h=.009,g=(h*2)**3,_=Math.exp(-(i*i+t*t)/8)*(2-o)/(d?2:4)*r.peak;s.set([i*.018+n,t*.018+a,o*.018,g*m.rho0,0,0,_,g,1,0,0,1,0,1,0,0,0,0,1,h,0,0,0,0,0,0,0,0,0,0,0,300],u*32),c.set([m.index,e+1,0,0xffffffff],u*4),l.set([h,h,h,0,1,0,0,0],u*8)}}let d=ge(e,{...function(e,t){let n=t.reduce((e,t)=>e+Number(t.materialKey===ha),0);if(!n)return{};let r=dy.get(e);if(!r){let t=[],n=e.getMaterialInfo(ga),i=.018**3;for(let e=-3;e<=3;e++)for(let r=-3;r<=3;r++)for(let a=-2;a<=2;a++){let o=Math.abs(r)<3&&Math.abs(e)<3&&Math.abs(a)<2;t.push({matId:n.index,meltFrac:+!!o,massKg:n.rho0*i,vol0:i,pos:[r*.018,e*.018,a*.018]})}let a=ct(t,{materialBank:e,maxBondsPerParticle:8});r=new Uint32Array(a.bondsInit),dy.set(e,r)}let i=new Uint32Array(r.length*n),a=0;for(let[e,n]of t.entries()){if(n.materialKey!==`Ca10P6O26H2`)continue;i.set(r,a);let t=a+r.length;for(;a<t;a+=8)i[a]+=e*245,i[a+1]+=e*245}return{mpmBondsInit:i,mpmBondCount:i.length/8}}(t,n),label:`moto-crush`,domainMinM:o.map(e=>-e),domainMaxM:o,gridDims:[4,4,4],gravityY:0,enableMpm:!0,mpmParticlesInit:s,mpmMetaInit:c,mpmGeomInit:l,mpmCapacity:r,mpmGridDims:[i*12,a*12,12],mpmMeltGridDims:[4,4,4],customMaterialPacked:t.unifiedPacked,customMaterialBank:t}),f,p;try{(f=et(d,{substeps:16,enableShellSpawning:!1,floorYM:-o[1],fluidFsiDragCd:0,xpbdIters:1})).prepareStep(d,.0016);let t=e.createCommandEncoder();f.encodeStep(t,d,.0016),p=e.createBuffer({size:s.byteLength,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),t.copyBufferToBuffer(d.mpmParticlesBuf,0,p,0,s.byteLength),e.queue.submit([t.finish()]),await p.mapAsync(GPUMapMode.READ);let r=new Float32Array(p.getMappedRange());return n.map(({name:e,peak:t,direction:i},a)=>{let o=[],c=a*245,l=0,u=0,d=0,f=0,p=n[a].materialKey===ha;for(let e=c;e<c+245;e++){let t=r[e*32+2]-s[e*32+2];if(!Number.isFinite(t))throw Error(`Non-finite MLS-MPM displacement`);if(o.push(t),l+=t/245,u=Math.max(u,r[e*32+27]),!p)continue;let n=e-c,i=Math.floor(n/5)%7,a=Math.floor(n/35),m=n%5,h=m===0||m===4;if(!h&&i>0&&i<6&&a>0&&a<6)continue;f=Math.max(f,r[e*32+27]);let g=e*32,_=e=>{let t=g-e*32;return Math.hypot(r[g]-r[t],r[g+1]-r[t+1],r[g+2]-r[t+2])/.018-1};i&&(h||a===0||a===6)&&(d=Math.max(d,_(5))),a&&(h||i===0||i===6)&&(d=Math.max(d,_(35))),m&&(i===0||i===6||a===0||a===6)&&(d=Math.max(d,_(1)))}let m=o.map(e=>e-l),h=0;for(let e=1;e<m.length;e++)e%5&&(h=Math.max(h,Math.abs(m[e]-m[e-1])/.018));return{name:e,speed:t,direction:i,field:m,peak:Math.max(...m),fracture:u,strain:h,tension:d,surfaceDamage:f}})}finally{p?.destroy(),f?.dispose(),d.dispose()}}var py=fe(ha).yieldPa,my=fe(ga);function hy(e,t){return py*(Math.PI*(e**4-(e*.66)**4)/(4*e))*.006/t}var gy=Math.PI/(2*Math.SQRT2)-1;function _y(e,t,n,r=0){let i=n*Math.PI*(.33999999999999997*e/2)**2+2*r*.002,a=my.yieldPa/Math.sqrt(3)*i;return{force:a,compliance:t/(my.youngsModulusPa*i)+gy*t/a}}var e2=(e=0,t=0,n=0)=>new D(e,t,n);function t2(e,t,n){let r=e.bike.damage,i=n.yieldPa,a=am(e.bike).section*(e.ownedUpgrades.has(`frame`)?1.38:1);if(t.body||!t.energyJ||t.absorbed)return r;let o=t.energyJ*(t.share??1)/a,s=(e,t)=>Math.max(0,e-n.elasticJm3*t),c=t.nz>=0,l=Math.abs(t.nz),u=o*(c?.31:.04)*(.45+.55*l);return r.fork=Math.min(1,r.fork+s(u,72e-5)/(i*72e-5*.12)),r.frame=Math.min(1,r.frame+s(o,.006)/(i*.006*.22)),r.engine=Math.min(1,r.engine+Math.max(0,o-11e3)/(i*.004*.28)),r}function n2(e,t,n,r=[],i){let o=e.bike,s={},c=[],l=[],d=e2(t.nx,t.ny||0,t.nz),f=i&&o.ready,p=new u().setFromEuler(new a(f?o.pitch:e.pitchRad,-o.heading,e.rollRad,`YXZ`)),m=e2(e.lateralVel,f?o.vy:e.yAir?e.vyAir:0,-e.speedMs),h=e2(o.pitchRate,-o.yawRate,o.rollRate),g=n.mass(e),_=t.car||t.rider||t.applied?0:t.impulse,v=e2(0,.68,0),y=(f?o.heave-i.y:e.yAir)+.25*(1-Math.cos(e.rollRad))+(t.clearance||0);function b(e,t,n,r,i,a=e2()){let o=e2(...t);cp(o,r);let l=o.clone().sub(v).applyQuaternion(p),u=o.clone().applyQuaternion(p);u.y+=y;let d=m.clone().add(h.clone().cross(l)),f=a.clone().applyQuaternion(p).add(h),g=c.length;return c.push({shapeId:10,position:u.toArray(),mass:n,particles:r,materialKey:i,quaternion:p.toArray(),velocity:d.toArray(),angularVelocity:f.toArray(),angularDrag:.18}),s[e]={index:g,name:e,origin:o,pos:u,particles:r,vel:d,omega:f,quat:p.clone(),mass:n,radius:r[0].radius,materialKey:i}}function x(t,n,r,i,a=0,o=!1,c={}){let u=s[t],d=s[n],f=e2(...r);u.materialKey!==`Ca10P6O26H2`&&!Z[n]?.mount&&(a*=am(e.bike).section),l.push({bodyA:u.index,bodyB:d.index,type:i,anchorA:f.clone().sub(u.origin).toArray(),anchorB:f.clone().sub(d.origin).toArray(),axisA:[1,0,0],axisB:[1,0,0],damping:.15,breakImpulse:a,broken:o,...c})}let{frame:S,nose:C,tail:w}=gp(o),T=nr(o),E=T.reduce((e,t)=>e+rr(o,t),0),O=o.damage.lost&Z.tail.bit?0:Z.tail.mass;b(`frame`,[0,.63,.02],g-gr-(o.handMass||0)-11-O-E-o.front.mass-o.rear.mass,S,`Fe`),b(`nose`,[0,.9,-.56],11,C,`Al`),O&&b(`tail`,Z.tail.center,O,w,`Al`);for(let e of T){let t=Z[e];b(e,t.center,rr(o,e),lr(t),`Al`)}x(`frame`,`nose`,[0,.83,-.42],uc.BREAKABLE_WELD,190),O&&x(`frame`,`tail`,[0,.78,.41],uc.BREAKABLE_WELD,148);for(let e of T)x(e===`topBox`?`tail`:`frame`,e,Z[e].mount,uc.BREAKABLE_WELD,ur(e,n.yieldPa)*.006);for(let e of[`front`,`rear`])fm(o,e,s,b,x,g-o.front.mass-o.rear.mass,p);let k=t.nz>=0?[s.front,s.nose,s.frame]:[s.rear,s.tail,s.frame].filter(Boolean),A=k.reduce((e,t)=>e+t.mass,0);for(let e of k)e.vel.addScaledVector(d,_/A);let j=ai(e);function M(e,t,n,r,i,a,o,c,l){let u=Math.min(s[e].radius,s[t].radius),{force:d,compliance:f}=_y(i,4*(l||i),c,u),p=s[t].span?s[e].radius+s[t].radius:2*i,m=l?0:2*Math.asin(Math.min(1,d*f/(2*p)));x(e,t,n,uc.REVOLUTE_HINGE,d*.006,!1,{axisA:r,axisB:r,limitMin:a-m,limitMax:o+m,compliance:f,damping:1.7,sleeve:!0})}function N(e,t,n,r,i,a,o,c,l=4){let u=hy(r,i),d=s[t].span?l0(s[t].span):[1,0,0];x(e,t,n,uc.REVOLUTE_HINGE,u,!1,{axisA:d,axisB:d,limitMin:a,limitMax:o,damping:c}),M(e,t,n,d,r,a,o,l)}b(`pelvis`,j.pelvis.toArray(),hr.pelvis,[sp(.099,-.09),sp(.099,.09)],ha),b(`torso`,j.torso.toArray(),hr.torso,mp(j),ha),b(`neck`,j.neck.toArray(),hr.neck,pp(j),ha),b(`head`,j.head.toArray(),hr.head,fp(j),ha),N(`pelvis`,`torso`,j.spine.toArray(),.036,.16,-.44,.82,1.2,10),N(`torso`,`neck`,j.collar.toArray(),.026,.2,-.34,.42,1.1,8),N(`neck`,`head`,j.skull.toArray(),.024,.12,-.24,.33,.85,6);function P(t,n,r,i,a,s){let c=r.clone().sub(n);function l(r,s,l){let u=s===.75?t.startsWith(`calf`)?`boot`:`glove`:null,d=c.clone().multiplyScalar(l),f=n.clone().addScaledVector(c,s),p=s===.75&&t===(e.attackSide<0?`foreL`:`foreR`)&&o.handMass||0,m=b(r,f.toArray(),i*l+p,lp(d,a,u),ha);m.span=d,m.offset=f.sub(m.origin)}if(!s){l(t,.5,1);return}let u=t+`Tip`;l(t,.25,.5),l(u,.75,.5);let d=n.clone().lerp(r,.5).toArray(),f=l0(c),p=c.length()/2,m=t.startsWith(`fore`)?.0075:.007,h=hy(s,p)+hy(m,p);x(t,u,d,uc.REVOLUTE_HINGE,h,e.fractures?.has(u),{axisA:f,axisB:f,limitMin:-.014,limitMax:.014,damping:1.15}),M(t,u,d,f,Math.hypot(s,m),-1.18,1.18,2,s)}for(let e of[-1,1]){let t=e===1?`R`:`L`,n=`arm`+t,r=`fore`+t,i=`leg`+t,a=`calf`+t,{shoulder:o,elbow:c,hand:l,hip:u,knee:d,ankle:f}=j[t];function p(e,t,n,r,i,a,o){let c=hy(r,i),l=u0(s[e].span,s[t].span,a,o);x(e,t,n,uc.REVOLUTE_HINGE,c,!1,l),M(e,t,n,l.axisA,r,l.limitMin,l.limitMax,2)}P(n,o,c,hr.arm,.073),P(r,c,l,hr.fore,.063,.009),P(i,u,d,hr.leg,.087),P(a,d,f,hr.calf,.069,.013),N(`torso`,n,o.toArray(),.016,.16,-.9,2.2,.55),N(`pelvis`,i,u.toArray(),.023,.2,-1.2,.92,.65),p(n,r,c.toArray(),.013,.13,2.39,.68),p(i,a,d.toArray(),.019,.16,2.44,.8)}let F=[];if(t.mounted){let t=ai(e,void 0,!0);for(let r of[-1,1]){let i=r<0?1:2,a=r<0?`L`:`R`,c=s[`calf`+a+`Tip`],l=S.filter(e=>e.peg===r),u=e2(),d=e2();if(F.push({spec:{attachment:i*4},get broken(){for(let e of l){d.fromArray(e.localPos).applyQuaternion(s.frame.quat).add(s.frame.pos);for(let t of c.particles)if(u.fromArray(t.localPos).applyQuaternion(c.quat).add(c.pos),u.distanceTo(d)<=t.radius+e.radius+.004001)return!1}return!0}}),o.support?.broken&i||e.attackTimer>0&&e.attackSide===r)continue;let f=`fore`+a+`Tip`,p=hy(.013,.16)*n.gripMu,m=p/228e-6;x(f,`nose`,t[a].hand.toArray(),uc.SPRING_DAMPER,p,!1,{attachment:i,restLength:0,stiffness:m,damping:1.1*Math.sqrt(m*s[f].mass)})}}let I=Object.values(s);if(function(e,t,n){let{bodiesBufData:r}=cc(e.map(_p));if(n)for(let e of n){let t=e.index*24;e.hingeMoment=Math.max(r[t+16],r[t+17],r[t+18])}function i(t,n){let i=new u().fromArray(e[t].quaternion).invert().multiply(new u().fromArray(r,t*24+4)).normalize(),a=n.clone().applyQuaternion(i.clone().invert()),o=Math.abs(a.x)>.85?new D(0,1,0):new D(1,0,0);return a.cross(o).normalize().applyQuaternion(i)}let a=t.filter(e=>e.limitMin!==void 0&&e.suspension!==`slider`).sort((e,t)=>e.bodyB-t.bodyB);for(let e of a){e.flexMin=e.limitMin,e.flexMax=e.limitMax;let t=new D(...e.axisA),r=i(e.bodyA,t),a=i(e.bodyB,t);n[e.bodyA].halfTurn&&r.negate();let o=(e.flexMin+e.flexMax)/2,s=Math.cos(Math.atan2(a.clone().cross(r).dot(t),a.dot(r))+o)<0,c=n[e.bodyB];c.halfTurn??=s,c.halfTurn&&a.negate();let l=Math.atan2(a.clone().cross(r).dot(t),a.dot(r));e.limitMin=Math.max(-Math.PI,l+e.limitMin),e.limitMax=Math.min(Math.PI,l+e.limitMax)}}(c,l,I),o.support){let e=e2().copy(o.support.velocity).applyQuaternion(p);for(let t of I)t.materialKey===`Ca10P6O26H2`&&t.vel.add(e)}let L=m.clone().addScaledVector(d,_/g);for(let e of I)L.addScaledVector(e.vel,-e.mass/g);for(let e of I)c[e.index].velocity=e.vel.add(L).toArray();let ee=l.map((e,t)=>({a:I[e.bodyA],b:I[e.bodyB],broken:e.broken,length:I[e.bodyA].pos.distanceTo(I[e.bodyB].pos),spec:e,index:t}));for(let e of I)Object.assign(e,{lastVel:e.vel.clone(),peak:0,load:0});if(_&&t.normalSpeed>0){let e=t.nz>=0?s.nose:s.tail||s.frame;e.direction=d.clone().applyQuaternion(p.clone().invert()),e.peak=t.normalSpeed}let R={pose:j,absolute:f,attachments:ee.filter(e=>e.spec.attachment).concat(F),wounds:new Set,poses:s,parts:I,links:ee,bodies:c,joints:l,startS:e.s,startX:e.lateral,side:t.nx,normalSpeed:t.normalSpeed,energyJ:t.energyJ,age:0,still:0,steps:0,injuries:new Set,vehicles:new Map,hitCars:new Set,riderHits:new Set,separations:new Set,trauma:0,backend:`cpu`,error:null,mpm:null,dents:e.dents,closed:!1};return th(R,r,n.steelDensity,n.density(ma)),R}function r2(e){(e.previousQuat||=new u).copy(e.quat),(e.previousPos||=e2()).copy(e.pos)}function i2(e,t){for(let t of e.parts)t.root=t,t.inertia=t.hingeMoment||t.mass*t.radius**2*.4,t.work=0,t.totalMass=0,(t.drift||=e2()).set(0,0,0),t.sum=0,t.beginY=t.pos.y,t.budget=t.mass*t.vel.lengthSq()+t.inertia*t.omega.lengthSq();for(let n of e.links)n.broken||(c2(n.a,n.b),n.stored=a2(n,t))}function a2({a:e,b:t,spec:n},r){if(n.type!==uc.SPRING_DAMPER)return 0;let i=r.fromArray(n.anchorA).applyQuaternion(e.quat).add(e.pos).distanceTo(o2.fromArray(n.anchorB).applyQuaternion(t.quat).add(t.pos));return n.stiffness*(i-n.restLength)**2}var o2=e2();function s2(e){for(;e.root!==e;)e.root=e.root.root,e=e.root;return e}function c2(e,t){s2(e).root=s2(t)}function l2(e,t){for(let t of e.parts){let e=s2(t);e.totalMass+=t.mass,e.drift.addScaledVector(t.vel,t.mass),e.work+=t.budget+2*t.mass*9.81*(t.beginY-t.pos.y),e.sum+=t.mass*t.vel.lengthSq()+t.inertia*t.omega.lengthSq()}for(let n of e.links)!n.broken&&n.spec.type===uc.SPRING_DAMPER&&(s2(n.a).work+=n.stored-a2(n,t));for(let t of e.parts)if(t.root===t){if(t.loss=1,t.sum<=t.work||t.sum<=1e-10)continue;t.drift.divideScalar(t.totalMass);let e=t.totalMass*t.drift.lengthSq();t.work<=e?(t.loss=0,t.drift.multiplyScalar(Math.sqrt(Math.max(0,t.work)/(e||1)))):(t.loss=Math.sqrt((t.work-e)/(t.sum-e)),t.drift.multiplyScalar(1-t.loss))}for(let t of e.parts){let{loss:e,drift:n}=s2(t);e!==1&&(t.vel.multiplyScalar(e).add(n),t.omega.multiplyScalar(e))}}var u2=e2(),d2=e2(),f2=36;function p2(e,t,n,r,i,a){for(let o of e.sweepPoints){let e=n+o.speed;if(!(o.distanceToSquared(t.pos)>(t.extent+o.radius+e*r+.004)**2))for(let n of t.sweepPoints){let t=e+n.speed,s=a?Math.min(t,o.velocity.distanceTo(n.velocity)+r*(o.acceleration+n.acceleration)):t,c=2*s/(Math.min(o.radius,n.radius)+.004);if(!(c<=i||o.distanceToSquared(n)>(o.radius+n.radius+s*r+.004)**2)&&(i=c)*r>=f2)return i}}return i}var m2=e2(),h2=e2(),g2=e2(),_2=e2();function e4(e,t){let n=120,r=.025;for(let i=0;i<e.parts.length;i++){let a=e.parts[i],o=e.road?.at(a.pos.z,a.pos.x),s=o?.dx||0,c=o?.dz??-Math.tan(o?.pitch||0),l=1/Math.hypot(1,s,c);for(let e of a.sweepPoints){let i=e.radius+.004,u=(e.y-(o?.height||0)-(e.x-a.pos.x)*s-(e.z-a.pos.z)*c)*l,d=e.velocity,f=Math.max(0,-(d.y-d.x*s-d.z*c)*l)+Math.min(a.spinSpeed,e.acceleration*t)+9.81*t;u<i+r+f*t&&(n=Math.max(n,f/(r+.5*i)))}for(let o=0;o<i;o++){let s=e.parts[o];if(e.excluded[i*e.parts.length+o])continue;let c=a.vel.distanceTo(s.vel),l=a.extent+s.extent+c*t+r+.004;if(!(a.pos.distanceToSquared(s.pos)>l*l)){for(let e of a.sweepPoints)if(!(e.distanceToSquared(s.pos)>(s.extent+e.radius+(c+e.speed)*t+r+.004)**2))for(let i of s.sweepPoints){let a=c+e.speed+i.speed,o=e.radius+i.radius+.004,s=o+r;if(e.distanceToSquared(i)>(a*t+s)**2)continue;h2.subVectors(e.velocity,i.velocity),m2.subVectors(e,i);let l=Math.min(a,(e.acceleration+i.acceleration)*t),u=Math.max(0,Math.min(t,-m2.dot(h2)/(h2.lengthSq()||1)));if(m2.addScaledVector(h2,u).lengthSq()>(s+l*t*.5)**2)continue;let d=Math.max(0,-m2.subVectors(e,i).dot(h2)/(m2.length()||1)),f=h2.length()/(2*Math.sqrt(r*(r+2*o)));n=Math.max(n,Math.min(a,d+l)/(r+.25*o),f)}}}}for(let r of e.members)if(r.strand){let{segments:e,source:i}=r.strand;for(let{a:r,b:a,spec:o}of e)g2.fromArray(o.anchorA).applyQuaternion(r.quat).add(r.pos),_2.fromArray(o.anchorB).applyQuaternion(a.quat).add(a.pos),n=Math.max(n,a.vel.distanceTo(i.vel)/.062,a.vel.distanceTo(r.vel)/.032,g2.distanceTo(_2)/(.001*t))}return Math.ceil(n*t)}function t4(e,t,n=!1){let r=0,i=0,a=e.parts,o=e.backend===`ulg-toychest`||e.passive,s=a.length**2;o&&e.excluded?.length!==s&&(e.excluded=new Uint8Array(s));let c=o&&e.excluded;if(o&&c.fill(0),o)for(let t of e.links||[]){if(t.broken||t.spec.type===uc.SPRING_DAMPER)continue;let e=t.a.index,n=t.b.index;c[Math.max(e,n)*a.length+Math.min(e,n)]=1}for(let n=0;n<a.length;n++){let s=a[n],l=0,u=1/0,d=0,f=s.omega.length(),p=s.sweepPoints||=[];for(let t of e.bodies[n].particles){let e=u2.fromArray(t.localPos);u=Math.min(u,t.radius),s.extentReady||(s.extent=Math.max(s.extent||0,e.length()+t.radius));let n=p[d++]||=e2();n.copy(e).applyQuaternion(s.quat),n.radius=t.radius,n.speed=d2.crossVectors(s.omega,n).length(),o&&((n.velocity||=e2()).copy(d2).add(s.vel),n.acceleration=n.speed*f),l=Math.max(l,n.speed),n.add(s.pos)}p.length=d,s.extentReady=!0,s.spacing=(u+.004)/2,s.spinSpeed=l;let m=s.vel.length(),h=e.road?.at(s.pos.z,s.pos.x);if(s.pos.y-(h?.height||0)<s.extent+m*t+.01){let e=h?.dx||0,t=h?.dz??-Math.tan(h?.pitch||0),n=Math.abs(s.vel.y-s.vel.x*e-s.vel.z*t)/Math.hypot(1,e,t)+s.spinSpeed;r=Math.max(r,n),i=Math.max(i,n/s.spacing)}for(let e=0;e<n;e++){if(o&&c[n*a.length+e])continue;let l=a[e],u=s.vel.distanceTo(l.vel),d=s.extent+l.extent+u*t+.01;if(s.pos.distanceToSquared(l.pos)>d*d)continue;let f=u+s.spinSpeed+l.spinSpeed;r=Math.max(r,f);let p=f/Math.min(s.spacing,l.spacing);p<=i||i*t>=f2||(i=p*t<=5?p:p2(s,l,u,t,i,o))}}if(o)for(let t of e.members||[]){if(!t.strand)continue;let{segments:e,source:n}=t.strand;for(let{b:t}of e)i=Math.max(i,t.vel.distanceTo(n.vel)/t.spacing)}let l=!n&&e.members?.every(e=>e.trauma>=1||e.vitalLoss||r<5&&(e.atRest||e.loadTime>2)&&!e.command&&!e.activation&&!e.response),u=o&&!e.passive&&e.members?.some(e=>e.poses?.neck)?l?3:8:l?2:5;return Math.min(f2,Math.max(u,Math.ceil(i*t)))}function n4(e,t){for(let n of e.vehicles.values())if(!e.members.every(e=>e.riderHits.has(n.name)))for(let r of e.parts){if(r.car)continue;let e=n.vel.distanceTo(r.vel)+r.spinSpeed+n.spinSpeed;if(e*t<.052)continue;let i=n.extent+r.extent+e*t+.12;if(r.pos.distanceToSquared(n.pos)<i*i)return!0}return!1}function r4(e,t,n){let r=ao(n,[`Fe`,`Al`,ma,ha,pa,`SiO2`,`C10H14O5`,ga]),{specs:i,constraints:a}=nm(e);function o(n){let o={label:`road-impact`,rigidBodySpecs:[...i,...n.solids],jointSpecs:a,materialTable:r,boxMin:n.min||[-18-e.startX,-85,-478],boxMax:n.max||[18-e.startX,90,194],gravity:[0,-9.81,0],sphereRadius:0,thermalGain:0,waterBathThermal:!1,fractureGain:0,contactSolver:`ppf`,ppfIterations:5,ppfBarrierGap:.004,jointIterations:6,maxSpeed:125,dragLinear:.08},s=function(e,t){return od(e,{...t,executionSchedule:function(e){let{rigidBodySpecs:t,materialTable:n}=e;if(e.label!==`road-impact`||e.contactSolver!==`ppf`||e.thermalGain!==0||e.fractureGain!==0||e.sphereRadius!==0||e.shockEosGain||e.capillaryWettingGain||e.emCoilCurrentA||e.reactionGain||e.waterBathChemical||e.waterBathThermal||e.freeFluidParticles?.length||!t?.length)return!1;let r=!1;for(let e of t){let t=e.particles?.length;if(!t||t>=1024||e.materialId!=null)return!1;if(e.isStatic&&e.mass===0){if(r=!0,e.shapeId!==0&&e.shapeId!==10)return!1}else{let t=n?.materials.find(t=>t.key===e.materialKey);if(r||e.isStatic||!(e.mass>0)||e.shapeId!==10||!((e.temperatureK??293.15)<t?.meltTempK))return!1}}return!0}(t)?`rigid-ppf`:`full`})}(t,o);return e.pairKernel=s.getScheduleInfo().activeSchedule,e.ppfIterations=o.ppfIterations,s}let s=ly(e),c=o(s);for(let n of e.parts)n.angularMomentum&&t.queue.writeBuffer(c.getResidentBodiesBuffer(),(n.index*32+12)*4,new Float32Array(n.angularMomentum.toArray()));e.particles=c.particleCount,e.backend=`ulg-toychest`;for(let t of e.members)t.backend=e.backend,ry(t,0,!0);let l=e.joints.length*24*4,d=e.parts.length*32*4,f=d+l,p=t.createBuffer({label:`road-impact-poses`,size:3*(e.vehicles.size?f2:1)*f,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),m=new u,h=new u,g=e2(),_=!1,v=0,y=function(e){let t=Array.from({length:6},()=>Array(e.length)),n=0,r=0,i=0;function a(){if(!r)return;let e=t[n];return n=(n+1)%6,r--,e}return{push:function(o){for(i+=o;i+1e-9>=oy;){i-=oy,r===6&&a();let o=t[(n+r++)%6];for(let t=0;t<e.length;t++)o[t]=e[t].command??null}return Math.min(r,3)},pop:a,active:function(){for(let e=0;e<Math.min(r,3);e++)for(let r of t[(n+e)%6])if(r)return!0;return!1}}}(e.members),b=new Float32Array(1);function x(){e.closed||(e.closed=!0,c.dispose(),p.destroy())}e.close=x,e.hasPendingRead=()=>_;let S=oy;e.advance=n=>{let r=y.push(n);if(_||!r||e.closed)return;if(!s.coversBatch()){s=ly(e);let n=o(s),r=t.createCommandEncoder();r.copyBufferToBuffer(c.getResidentBodiesBuffer(),0,n.getResidentBodiesBuffer(),0,d),l&&r.copyBufferToBuffer(c.getResidentJointsBuffer(),0,n.getResidentJointsBuffer(),0,l),t.queue.submit([r.finish()]),c.dispose(),c=n,e.particles=c.particleCount}_=!0;let i=!1;for(let n of e.parts)if(n.pendingKick){i=!0;let e=n.index*32,r=n.kickRow||=new Float32Array(3),a=c.getResidentBodiesBuffer();n.vel.addScaledVector(n.pendingKick,1/n.mass),n.vel.toArray(r);for(let e=0;e<3;e++)r[e]*=n.mass;t.queue.writeBuffer(a,(e+8)*4,r),(n.angularMomentum||=e2()).add(n.pendingSpin).toArray(r),t.queue.writeBuffer(a,(e+12)*4,r),n.pendingKick=n.pendingSpin=null}if(i)for(let t of e.members)ry(t,0,!0);let a=y.active(),u=t4(e,S,a),C=n4(e,S*r)?u:1,w=a||i||C>1||!e.solved||e.members.some(e=>e.command||e.loadTime<.2)?5:e.backgroundIterations??5;w!==e.ppfIterations&&(c.setRuntimeParams({ppfIterations:w}),e.ppfIterations=w);let T=S/C,E;(function(n){if(n===v)return;v=n;let r=c.getResidentJointsBuffer();for(let i=0;i<e.joints.length;i++){let{a,b:o,spec:s}=e.links[i];if(s.type===uc.SPRING_DAMPER){let e=s.reducedMass||1/(1/a.mass+1/o.mass),c=S/n;b[0]=-Math.expm1(-s.damping*c/e)*e/c,t.queue.writeBuffer(r,4*(i*24+22),b)}s.breakImpulse&&(a.materialKey===`Ca10P6O26H2`||Z[o.name]?.mount)&&(b[0]=e.joints[i].breakImpulse*S/(n*.006),t.queue.writeBuffer(r,4*(i*24+11),b))}})(u);for(let n=0;n<r*C;n++){if(n%C===0){E=t.createCommandEncoder({label:`road-impact-frame`});let r=y.pop();for(let i=0;i<e.members.length;i++)ip(e.members[i],c.getResidentJointsBuffer(),t.queue,6,r[i],n*T)}for(let e=u/C;e>0;e-=24)c.encodeStep(E,{dt:S/u,substeps:Math.min(e,24)});E.copyBufferToBuffer(c.getResidentBodiesBuffer(),0,p,n*f,d),l&&E.copyBufferToBuffer(c.getResidentJointsBuffer(),0,p,n*f+d,l),(n+1)%C===0&&t.queue.submit([E.finish()])}e.readback=p.mapAsync(GPUMapMode.READ).then(()=>{if(e.closed)return;let t=new Float32Array(p.getMappedRange());for(let n=0;n<r*C;n++){let r=n*f/4;for(let n of e.parts){let e=r+n.index*32;if(!Number.isFinite(t[e]+t[e+1]+t[e+2]+t[e+4]+t[e+8]))throw Error(`Invalid ULG rigid pose`);r2(n),C>1&&(n.previousVel||=e2()).copy(n.vel),n.pos.fromArray(t,e),n.vel.fromArray(t,e+8).divideScalar(n.mass),(n.angularMomentum||=e2()).fromArray(t,e+12),n.quat.fromArray(t,e+4).normalize(),n.omega.copy(n.angularMomentum).applyQuaternion(h.copy(n.quat).invert()).divide(g.fromArray(t,e+16).clampScalar(1e-8,1/0)).applyQuaternion(n.quat),n.quat.multiply(m.fromArray(t,e+28)).normalize(),rm(n)}for(let n of e.links)n.broken=t[r+d/4+n.index*24+23]>.5;for(let t of e.members)C>1&&ny(t,T),(n+1)%C===0&&ry(t,S,C>1);e.steps+=u/C,e.solved=(e.solved||0)+T}p.unmap()}).catch(async n=>{await W(t,n)||e.closed||(e.error=String(n),x(),e.backend=`cpu`,e.advance=null)}).finally(()=>{_=!1,e.readback=null})}}function i4(e,t,n,r){if(!e.started&&n)try{r4(e,n,r)}catch(t){e.error=String(t)}if(e.started=!0,e.advance)e.advance(t);else{for(let t of e.parts)t.pendingKick&&=(t.vel.addScaledVector(t.pendingKick,1/t.mass),t.omega.addScaledVector(t.pendingSpin,1/(t.mass*Math.max(.02,t.radius**2))),t.pendingSpin=null);{let n=t4(e,t),i=e.passive?Math.max(3,Math.min(n,e4(e,t))):Math.max(Math.ceil(t*300),n),a=t/i,o=e2(),s=e2(),c=new u;for(let t=0;t<i;t++){if(e.passive)i2(e,o);else for(let t of e.members)ap(t,a);for(let t of e.parts)r2(t),t.vel.multiplyScalar(Math.exp(-.08*a)),t.omega.multiplyScalar(Math.exp(-.18*a)),t.vel.y-=9.81*a,t.pos.addScaledVector(t.vel,a),c.setFromAxisAngle(s.copy(t.omega).normalize(),t.omega.length()*a),t.quat.premultiply(c).normalize(),o0(e,t,r);for(let t=0;t<7;t++){for(let n of e.links){if(n.broken)continue;let{a:e,b:r,spec:i}=n;if(ev(n,a),i.type===uc.SPRING_DAMPER){!t&&cv(n,a)*.006>i.breakImpulse&&(n.broken=!0);continue}if(i.suspension!==`slider`){ov(n,a);continue}hm(n,o);let s=o.length();if(!s)continue;let c=s/(1/e.mass+1/r.mass);i.breakImpulse&&Math.abs(c)/a>i.breakImpulse?n.broken=!0:(e.pos.addScaledVector(o,c/(s*e.mass)),r.pos.addScaledVector(o,-c/(s*r.mass)))}(t===0||t===6||!e.passive&&t===3)&&ih(e,e.passive?c2:null);for(let t of e.parts)s0(e,t)}for(let t of e.parts)t.vel.subVectors(t.pos,t.previousPos).divideScalar(a),sv(t,a),c0(t,a);if(e.passive)l2(e,o);else for(let t of e.members)ry(t,a);e.steps++}}}a4(e,t)}function a4(e,t){let n=e.steps-(e.previousSteps||0);e.previousSteps=e.steps;let r=(e.solved||0)-(e.prevSolved||0);e.prevSolved=e.solved;for(let i of e.members)i.backgroundIterations=e.backgroundIterations,i.pairKernel=e.pairKernel,i.ppfIterations=e.ppfIterations,i.steps+=n,i.solvedTime=e.advance?r:t,i.age+=t,i.backend=e.backend,i.error||=e.error,i.particles=e.particles}function o4(e){let t=0,n=0;for(let r of e)if(!r.car){if(r.pendingKick||r.vel.lengthSq()>=4)return!0;n+=r.mass,t+=.5*r.mass*r.vel.lengthSq(),r.angularMomentum&&r.materialKey!==`C50H80S`&&(t+=.5*Math.max(0,r.angularMomentum.dot(r.omega)))}return t>n*9.81*.004}function s4(e,t,n,r){let i=e.crash,{torso:a}=i.poses;for(let t of i.links)t.broken&&!t.spec.attachment&&(Z[t.b.name]&&cr(e.bike,t.b.name),(t.b.name===`front`||t.b.name===`nose`||t.b.name===`slider`)&&(e.bike.damage.frontLost=!0),(t.b.name===`rear`||t.b.name===`swingarm`)&&(e.bike.damage.rearLost=!0),t.b.materialKey===`Ca10P6O26H2`&&(t.spec.sleeve||i.injuries.add(t.b.name),i.links.some(e=>e.a===t.a&&e.b===t.b&&!e.broken)||i.separations.add(t.b.name)));if(i.vitalLoss=i.separations.has(`head`)||i.separations.has(`neck`)||i.separations.has(`torso`),i.vitalLoss&&(i.response=null),n&&!i.closed&&function(e,t,n){if(e.crushing||e.closed)return;let r=[];for(let t of e.parts)t.car||!t.direction||t.peak<Math.max(3,(t.sampledSpeed||0)*1.25)||(r.push({name:t.name,materialKey:t.materialKey,peak:t.peak,direction:t.direction.clone(),previous:t.sampledSpeed}),t.sampledSpeed=t.peak);r.length&&(e.crushing=!0,fy(t,n,r).then(t=>{if(e.closed)return;let n={...e.mpm?.regions};for(let e of t)n[e.name]=e;let r=e=>e.map(e=>n[e]).filter(Boolean).sort((e,t)=>t.peak-e.peak)[0],i=r([`frame`,`nose`,`tail`]),a=r([`pelvis`,`torso`]);e.mpm={regions:n,count:Object.keys(n).length*245,shell:i,tissue:a}}).catch(async n=>{if(await W(t,n))for(let t of r)e.poses[t.name].sampledSpeed=t.previous;else e.closed||(e.error=String(n))}).finally(()=>{e.crushing=!1}))}(i,n,r),i.mpm&&i.mpm!==i.crushApplied){let t=i.crushApplied;i.crushApplied=i.mpm;let{regions:n,shell:a}=i.mpm,o=e.bike.damage;if(a){o.frame=Math.min(1,o.frame+Math.max(0,a.peak-(t?.shell?.peak||0))/.16),o.engine=Math.min(1,o.engine+Math.max(0,a.fracture-(t?.shell?.fracture||0))*.4),i.dents=e.dents={...e.dents};for(let t of[`frame`,`nose`,`tail`])n[t]?.peak>(e.dents[t]?.peak||0)&&(e.dents[t]=n[t]);let r=(n.nose?.peak||0)-(t?.regions.nose?.peak||0);o.fork=Math.min(1,o.fork+Math.max(0,r)/.072)}for(let e of Object.values(n))i.poses[e.name].materialKey===`Ca10P6O26H2`&&uv(e,r)&&i.wounds.add(e.name)}for(let e of i.separations)i.wounds.add(e);if(i.rupture=i.wounds.has(`pelvis`)||i.wounds.has(`torso`),n&&!i.closed&&i.wounds.size){if(!i.drops)try{ay(i,n,i.poses[i.wounds.values().next().value])}catch(e){i.error=String(e),i.drops=[]}i.stepLiquid?.(t)}let o=i.road?.mapped&&i.road.locate(a.pos);return e.s=o?o.s:i.startS-a.pos.z,e.lateral=o?o.lateral:i.startX+a.pos.x,e.speedMs=Math.hypot(a.vel.x,a.vel.z),e.yAir=Math.max(0,a.pos.y-function(e,t){return e.road?e.road.at(t.z,t.x).height:0}(i,a.pos)-1.24),i.still=o4(i.parts)||[...i.vehicles.values()].some(e=>{let t=e.pos.clone().sub(a.pos);return t.length()<32&&t.dot(e.vel)<-t.length()*2})||i.voluntary&&i.command||i.response&&i.backend===`ulg-toychest`?0:i.still+i.solvedTime,i.atRest=i.still>.28&&i.steps>0,!e.wrecked&&!e.dead&&(i.separations.size||e.bike.damage.frontLost||e.bike.damage.rearLost)&&(i.core||=[a,i.poses.pelvis,i.poses.head],i.coreStill=o4(i.core)?0:(i.coreStill||0)+i.solvedTime),i.atRest}var c4=()=>new D;new D(1,0,0);var l4=new D(0,1,0),u4=(e,t,n)=>Math.max(t,Math.min(e,n)),d4=ti();function f4(e,t,n,r){let i=e.attackSide,a=e.aimLow,o=Math.sin(Math.PI*e.attackTimer/.34);n.copy(t[i<0?`L`:`R`].hand),a?r.set(i*o*.68,-1.08,-.58+.6*o):r.set(i*o,.86-1.18*o,-.58+.56*o),r.setLength(e.weapon===`club`?.86:.67).add(n)}function p4(e,t){let n=ic(e,t),r=t.bike,i=Math.atan(n.slope*Math.cos(r.heading)+n.cross*Math.sin(r.heading)),o=new u().setFromEuler(new a(i,-n.yaw-r.heading,0,`YXZ`)),s=new D(n.x,n.y,n.z),c=(r.ready?r.heave-n.y:t.yAir||0)+.25*(1-Math.cos(t.rollRad));return s.addScaledVector(l4.clone().applyQuaternion(o),c),o.multiply(new u().setFromEuler(new a(t.pitchRad,0,t.rollRad,`XZY`))),{t:n,origin:s,rot:o,vel:new D(n.rightX*t.lateralVel+n.fwdX*t.speedMs,t.vyAir||0,n.rightZ*t.lateralVel+n.fwdZ*t.speedMs)}}function m4(e,t,n){let r=p4(e,t),i=p4(e,n),a=i.rot.clone().invert(),o=a.clone().multiply(r.rot),s=r.origin.clone().sub(i.origin).applyQuaternion(a);return{A:r,B:i,rotation:o,offset:s,drift:r.vel.clone().sub(i.vel).applyQuaternion(a),local:e=>e.clone().applyQuaternion(o).add(s)}}function h4(e){let t=ai(e,d4),n=[[`head`,t.head,t.head,.164],[`neck`,t.collar,t.skull,.072],[`torso`,t.spine,t.collar,.196]];for(let e of[`L`,`R`]){let{shoulder:r,elbow:i,hand:a,hip:o,knee:s,ankle:c}=t[e];n.push([`arm`+e,r,i,.073],[`fore`+e,i,a,.069],[`leg`+e,o,s,.087],[`calf`+e,s,c,.07],[`calf`+e,c,c.clone().add(new D(0,0,-.15)),.075])}return n.map(([e,t,n,r])=>{let i=n.clone().sub(t);return{limb:e,base:t,span:i,r,denom:i.lengthSq()||1}})}var g4=c4(),_4=c4();function e3(e,t,n,r){let i=Math.max(1,Math.ceil(n.distanceTo(t)/.045));for(let a=1;a<=i;a++){g4.lerpVectors(t,n,a/i);for(let{limb:t,base:n,span:i,r:a,denom:o}of e){_4.subVectors(g4,n);let e=u4(_4.dot(i)/o,0,1);if(_4.addScaledVector(i,-e).lengthSq()<(r+a)**2)return{point:g4.clone(),limb:t}}}}function t3(e,t,n,r,i){for(let a of[`front`,`rear`]){let o=e[a],s=a===`front`,c=new D(0,.34+o.travel,-o.arm),l=s?e.steer:0,u=t.clone().sub(c).applyAxisAngle(l4,l),d=n.clone().sub(c).applyAxisAngle(l4,l),f=r+.02;if(Math.min(u.x,d.x)>f||Math.max(u.x,d.x)<-f)continue;let p=Math.max(1,Math.ceil((u.distanceTo(d)+Math.abs(o.omega)*.2*i)/f));for(let e=0;e<=p;e++){let t=e/p;g4.lerpVectors(u,d,t);let n=Math.hypot(g4.y,g4.z);if(Math.abs(g4.x)>f||n<.08||n>.16)continue;let r=Math.atan2(g4.z,g4.y),s=o.angle-o.omega*(1-t)*i,m=Math.PI/3,h=Math.round((r+s)/m)*m;if(!(Math.hypot(g4.x,n*Math.sin(r+s-h))>f))return{w:o,name:a,r:n,spoke:h,point:g4.clone().applyAxisAngle(l4,-l).add(c)}}}}function n3(e,t,n,r,i,a){let{t:o}=t,s=i.mass(e);e.lateralVel+=(n.x*o.rightX+n.z*o.rightZ)/s,e.speedMs+=(n.x*o.fwdX+n.z*o.fwdZ)/s;let c=r_(am(e.bike)),l=n.clone().applyQuaternion(t.rot.clone().invert());e.bike.rollRate-=(l.x*(r.y-.68)-l.y*r.x)/(c+s*.29),e.bike.yawRate-=(l.x*r.z-l.z*r.x)/c,a&&(e.bike.steer=u4(e.bike.steer+l.x*.16/c,-.55,.55))}function r3(e,t,n,r,i,a,o){let s=i.clone().applyQuaternion(n.B.rot),c=r.clone().sub(n.offset).applyQuaternion(n.rotation.clone().invert());n3(t,n.B,s,r,a,o),n3(e,n.A,s.negate(),c,a,!0)}function i3(e,t,n,r,i,a,o,s,c){let{point:l,limb:u}=a,d=-Math.sign(n.offset.x),f=d*o.x,p=no(i),m=(1+Math.sqrt(p.restitution*r.steel.restitution))*Math.max(0,f)/(1/s+1/r.mass(t)),h=new D(d*m,0,u4(s*o.z,-p.friction*m,p.friction*m));if(!m)return;if(c){c.push=h.clone().multiplyScalar(-c.mass/s).applyQuaternion(n.rotation.clone().invert()),n3(t,n.B,h.clone().applyQuaternion(n.B.rot),l,r,u.startsWith(`fore`));let i=h.clone().multiplyScalar(c.mass/s-1).applyQuaternion(n.B.rot);n3(e,n.A,i,e.chain.grip,r,!0)}else r3(e,t,n,l,h,r,u.startsWith(`fore`));let g=u.startsWith(`fore`)?.009:u.startsWith(`calf`)?.013:0;return g&&m*.5*i.rho0/r.steelDensity>hy(g,.19)&&(t.fractures??=new Set,t.fractures.add(u+`Tip`)),{impulse:h.x,limb:u}}function a3(e,t,n,r,i,a,o,s,c){let{w:l,r:u,name:d,spoke:f,point:p}=r,m=d===`front`?t.bike.steer:0,h=new D(0,Math.sin(f-l.angle),-Math.cos(f-l.angle)).applyAxisAngle(l4,-m),g=(l.omega*u-i.dot(h))/(u*u/l.inertia+1/a);if(Math.abs(g)<.01)return;let _=c===void 0?Math.PI*(e.weapon===`club`?.022:.012)**3*s.yieldSigma/2.08:2*Math.PI*t1*t1*s.yieldSigma,v=Math.min(_,hy(.009,.19)/.006),y=u4(g,-v*.012,v*.012);return l.omega-=y*u/l.inertia,r3(e,t,n,p,h.multiplyScalar(-y),o,d===`front`),Math.abs(g)>v*.012?o3(e):e.snag={target:t,name:d,r:u,spoke:f,index:c,load:v},{limb:d,impulse:y,snag:!0}}function o3(e){e.ownedUpgrades.delete(e.weapon),e.weapon=`fist`,e.snag=null}function s3(e,t,n,r,i){let a=m4(e,t,n),o=h4(n),s=t.chain,c=s.interval||1/60;for(let e=s.rings.length-1;e>=0;e--){let l=s.rings[e],u=a.local(l.last).addScaledVector(a.drift,-c),d=a.local(l.pos),f=d.clone().sub(u).divideScalar(c),p=t3(n.bike,u,d,2*t1,c),m=u4((l.pos.distanceTo(s.grip)/e1-e+.5)/.9,0,1),h=s.mass*(1+m*e);if(p)return a3(t,n,a,p,f,h,r,i,e);let g=e3(o,u,d,.033);if(!g)continue;l.mass=s.mass;let _=i3(t,n,a,r,i,g,f,h,l);if(_)return _}}function c3(e,t,n,r,i,a,o=!1){let s=m4(e,t,n),c=h4(n),l=ti(),u=(o?10:4)+a.volume*i.rho0,d={...t},f=o?t.kickSide:t.attackSide,p=o?.11:a.volume?.033:.098,m=a.volume?14:1,h=Array.from({length:m},c4),g=c4(),_=c4(),v=(o?.16:.17)/20;for(let e=0;e<=20;e++){o?d.kickTimer=.32-v*e:d.attackTimer=.34-v*e;let y=ai(d,l)[f<0?`L`:`R`];a.volume?f4(d,l,g,_):g.copy(_.copy(o?y.ankle:y.hand));for(let o=m-1;o>=0;o--){let l=s.local(c4().lerpVectors(g,_,(o+1)/m)),d=h[o];if(e){let e=l.clone().sub(d).divideScalar(v).add(s.drift),o=a.volume&&t3(n.bike,d,l,p,v);if(o)return a3(t,n,s,o,e,u,r,i);let f=e3(c,d,l,p);if(f){let a=i3(t,n,s,r,i,f,e,u);if(a)return a}}d.copy(l)}}}function l3(e,t,n,r,i){let a=e.speedMs,o=e.id===`cop`,s=e.skill,c=rc(t,e.s),l=rc(t,e.s+Math.max(6,a*.35)),u=rc(t,e.s+Math.max(15,a*1.1)),d=Math.max(Math.abs(c.curvature),Math.abs(l.curvature),Math.abs(u.curvature)),f=o?i.s>e.s?Math.min(60,i.speedMs+3.5):34:20+s*18,p=Math.min(f,Math.sqrt(4.8*s/Math.max(.001,d)));if(t.world){let n=Math.min(t.world.advisory(e.s),t.world.advisory(e.s+a*.7));p=Math.min(p,n*Math.sqrt(s))}let m=o?i.lateral*.6:e.targetLane*Math.max(.28,1-a*a*d/7),h=(t.world?.halfWidthAt(l.s,-1)??6.75)-1.15,g=(t.world?.halfWidthAt(l.s,1)??6.75)-1.15,_=1/0,v=-h,y=g;function b(t,n,r,i){let o=t-e.s,s=Math.max(2,a-r);if(o<-4||o>Math.max(18,s*4.5+5))return;let c=Math.max(0,(o-3)/s),l=e.lateral+Math.min(c,.85)*e.lateralVel;c>=_||Math.abs(n-e.lateral)>i+1.2&&Math.abs(n-m)>i+.85&&Math.abs(n-l)>i+.55||(m=n+(Math.abs(n)>1.25?-Math.sign(n):Math.sign(e.lateral-n||1))*(i+1.5),_=c,c<.32&&Math.abs(n-e.lateral)<i&&(p=Math.min(p,Math.max(0,r+o-5))))}for(let t of n){if(t.wreckTimer)continue;b(t.s,t.lateral,t.speedMs,1.65);let n=a-t.speedMs,r=t.s-e.s;t.speedMs>=0||r<-4||r>n*3.1+4||(t.lateral<-.5&&(v=Math.max(v,t.lateral+2.45)),t.lateral>.5&&(y=Math.min(y,t.lateral-2.45)))}for(let t of r)t===e||t.finished||(t.crash||a-t.speedMs>4)&&b(t.s,t.lateral,t.speedMs,1.35);(i.crash||a-i.speedMs>3||i.braking)&&b(i.s,i.lateral,i.speedMs,1.35);let x=0;function S(t){let n=t.s-e.s;if(n<=0||n>Math.max(8,a*1.6))return;let r=a-t.speedMs,i=7*(t.brakePressure||0);if(r<=0&&!i)return;let o=Math.max(.1,n-3.5),s=i?(Math.sqrt(r*r+2*i*o)-r)/i:o/r;if(s>2.8)return;let c=t.lateral-e.lateral,l=c+(t.lateralVel-e.lateralVel)*Math.min(s,1.35);if(c*l>0&&Math.min(Math.abs(c),Math.abs(l))>2.1)return;let u=Math.max(0,r)**2/(2*o)+i;x=Math.max(x,Math.min(1,u/6.8))}for(let t of r)t!==e&&!t.finished&&S(t);S(i),v<=y?m=Math.max(v,Math.min(y,m)):x=1,m=Math.max(-h,Math.min(g,m));let C=e.bike.heading;if(Math.cos(C)<.68||e.lateral<-h-1.3||e.lateral>g+1.3){let t=Math.atan2(m-e.lateral,5)-C,n=1.8*Math.atan2(Math.sin(t),Math.cos(t))-.27*e.bike.yawRate,r=Math.min(4.5,p)-Math.hypot(a,e.lateralVel),i=Math.min(1,Math.max(x,-r*.22));return{barTravel:1.85,steer:n,throttle:i?0:Math.min(.5,r*.25),brake:i}}let w=t.world?c.curvature*.36+l.curvature*.64:c.curvature*.65+l.curvature*.35,T=9.81*(e.frictionCoeff||c.frictionCoeff),E=(m-e.lateral)*2.65-3.1*e.lateralVel,D=a*a*w+E,O=a*a*w/Math.max(1,T)+E/7.6,k=Math.min(1,(a-p)/(t.world?3:6),Math.max(.06,1-Math.abs(D)/6.5)),A=Math.max(x,k);return{barTravel:1.85+(t.world?Math.min(1.55,16*d):0),steer:O,throttle:A>0?0:Math.min(s,(p-a)/3),brake:A}}var u3=new WeakMap;function d3(e,t,n,r){e.current=()=>t.current,e.started=!0,e.backend=`peercompute-projection`,e.pairKernel=`particle`,e.particles=e.bodies.reduce((e,t)=>e+t.particles.length,0),e.close=()=>{e.closed=!0,t.close()},e.hasPendingRead=()=>!!e.job,e.advance=i=>{if(e.closed||e.job)return;let a=function(e){let t=new Float64Array(13*e.parts.length+e.links.length);for(let[n,r]of e.parts.entries()){let e=n*13;r.pos.toArray(t,e),r.quat.toArray(t,e+3),r.vel.toArray(t,e+7),r.omega.toArray(t,e+10)}for(let[n,r]of e.links.entries())t[e.parts.length*13+n]=Number(!!r.broken);return t}(e),o=t.ready?void 0:function(e,t){let{startS:n,startX:r,joints:i}=e,a=e.parts.map(({mass:t,materialKey:n,hingeMoment:r,radius:i,car:a},o)=>({mass:t,materialKey:n,hingeMoment:r,radius:i,car:!!a,particles:e.bodies[o].particles})),o=e.members.filter(e=>e.strand).map(({strand:e})=>({source:e.source.index,segments:e.segments.map(e=>e.index)}));return{track:t.id,startS:n,startX:r,parts:a,joints:i,strands:o}}(e,n);e.job=t.step({data:a,dt:i,layout:o}).then(n=>{if(!e.closed&&t.current){if(n.data?.length!==a.length||!n.data.every(Number.isFinite))throw Error(`Invalid impact frame`);{let t=e,r=n.data;for(let[e,n]of t.parts.entries()){let t=e*13;(n.previousPos||=new D).copy(n.pos),(n.previousQuat||=new u).copy(n.quat),n.angularMomentum=null,n.pos.fromArray(r,t),n.quat.fromArray(r,t+3),n.vel.fromArray(r,t+7),n.omega.fromArray(r,t+10)}for(let[e,n]of t.links.entries())n.broken=!!r[t.parts.length*13+e]}for(let t of e.members)ry(t,i);e.solved=(e.solved||0)+i,e.steps+=n.steps,r.peakWorkerMs=Math.max(r.peakWorkerMs||0,n.ms)}}).catch(n=>{!e.closed&&t.current&&(r.islandError=String(n),e.failed=!0)}).finally(()=>{e.job=null})}}var f3=gr,p3=hy(.013,.16)/.006,m3=hy(.019,.16)/.006,h3=1/240;function g3(e,t=e.bike.stopLoad){return{part:`suspension`,nx:0,ny:1,nz:0,impulse:t,angular:e.bike.stopPitch||0,applied:!0}}function _3(e,t){let n=e.bike,r=t.mass(e),i=f3*(r-f3)/r,a=ai(e,void 0,!0),o=n.support,s=[];for(let r of[!0,!1])for(let c of[-1,1]){let l=c<0?a.L:a.R,u=r?e.attackTimer>0&&e.attackSide===c:e.kickTimer>0&&e.kickSide===c,d=r?l.hand.clone().sub(l.shoulder):l.ankle.clone().sub(l.hip),f=r?p3:m3,p=d.length(),m=f/(p*(r?.21:.26)),h=Math.abs(d.x*Math.cos(n.steer)+d.z*Math.sin(n.steer))/p,g=r?f*Math.min(1,t.gripMu/(h||1e-9)):f;s.push({anchor:d,length:p,limit:g,k:m,damping:.48*Math.sqrt(m*i),free:u,broken:u||!!(o?.broken&1<<s.length)})}return{p:e,inertia:i,links:s,last:o?.last,offset:new D().copy(o?.offset||new D),velocity:new D().copy(o?.velocity||new D)}}function e6(e,t,n){let{p:r}=e,i=r.bike;if(t.energyJ>(e.last?.energyJ||0)){let{nx:n,ny:r,nz:i,part:a,energyJ:o,normalSpeed:s,impulse:c}=t;e.last={nx:n,ny:r,nz:i,part:a,energyJ:o,normalSpeed:s,impulse:c,applied:!0,absorbed:!0}}if(e.impacted=!0,t.part===`suspension`)return function(e,t,n){let{p:r,velocity:i}=e,o=r.bike,s=am(o),c=ai(r),l=new D;for(let e of[`pelvis`,`torso`,`neck`,`head`])l.addScaledVector(c[e],hr[e]);for(let e of[c.L,c.R])for(let[t,n,r]of[[`arm`,`shoulder`,`elbow`],[`fore`,`elbow`,`hand`],[`leg`,`hip`,`knee`],[`calf`,`knee`,`ankle`]])l.addScaledVector(e[n],hr[t]/2).addScaledVector(e[r],hr[t]/2);l.divideScalar(f3),l.y-=s.height;let d=n.mass(r)-f3-o.front.mass-o.rear.mass,{barePitch:f}=n_(o,s),p=t.impulse/d,m=t.angular/f,h=new u().setFromEuler(new a(o.pitch,0,r.rollRad,`YXZ`)).invert(),g=new D(m,0,0).applyQuaternion(h),_=new D(0,p,0).applyQuaternion(h).add(g.cross(l));i.sub(_)}(e,t,n);let o=t.body?-t.impulse/f3:t.impulse/(n.mass(r)-f3),s=new u().setFromEuler(new a(i.ready?i.pitch:r.pitchRad,-i.heading,r.rollRad,`YXZ`)).invert(),c=new D(t.nx,t.ny||0,t.nz).applyQuaternion(s);e.velocity.addScaledVector(c,-o)}function t6(e,t,n,r){let{offset:i,velocity:a,inertia:o,links:s}=e,c=new D;for(let e=0;e<n;e++){for(let e of s){if(e.broken)continue;c.subVectors(i,e.anchor);let n=c.length();if(!n)continue;c.multiplyScalar(1/n);let r=-e.k*(n-e.length)-e.damping*a.dot(c);a.addScaledVector(c,r*t/o),Math.abs(r)>e.limit&&(e.broken=!0)}if(a.y-=9.81*t,i.addScaledVector(a,t),i.y<0&&ld(i)){let e=Math.hypot(a.x,a.z),t=a.y<-r.threshold?-a.y*r.restitution:0,n=Math.min(1,r.friction*Math.max(0,t-a.y)/(e||1));a.x*=1-n,a.z*=1-n,i.y=0,a.y=Math.max(t,a.y)}}}function n6(e,t,n){let{p:r,offset:i,velocity:a,links:o}=e,s=r.bike,c=0;for(let[e,t]of o.entries())t.broken&&!t.free&&(c|=1<<e);e.independent=!o.some(e=>!e.broken)&&!ud(i),e.expand=!ld(i);let l=function(e,t){let n=e.bike.support?.offset||new D,r=t.clone().sub(n),i=r.lengthSq();if(i<1e-12)return!1;let a=ai(e),{frame:o,nose:s}=gp(e.bike),c=new D,l=new D,u=1,d;function f(e,t){for(let n of[o,s])for(let a of n){l.fromArray(a.localPos),l.y+=n===o?.63:.9,l.z+=n===o?.02:-.56,c.subVectors(e,l);let s=-c.dot(r);if(s<=0)continue;let f=c.lengthSq()-(t+a.radius+.004)**2;if(a.saddle)continue;let p=s**2-i*f;if(p<=0)continue;let m=Math.max(0,f)/(s+Math.sqrt(p));m>=u||(u=m,d=c.clone().addScaledVector(r,m).normalize())}}for(let e of[-.09,.09])f(new D(e,0,0).add(a.pelvis),.099);for(let e of mp(a))f(new D(...e.localPos).add(a.torso),e.radius);return u!==1&&(t.copy(n).addScaledVector(r,u),d)}(r,i);if(l&&o[0].broken&&o[1].broken&&(e.expand=!0),l&&!e.independent&&!e.expand){let e=-a.dot(l),t=e>n.tank.threshold?n.tank.restitution:0;e>0&&a.addScaledVector(l,(1+t)*e)}e.independent&&e.impacted?e.outgoing={offset:i,velocity:a,broken:c,backend:t,last:e.last}:s.support=i.lengthSq()<.012**2&&a.lengthSq()<.08**2&&!e.impacted?null:{offset:i,velocity:a,broken:c,backend:t,last:e.last}}function r6(e,t){let n=new Map,r=[],i=new Map,a,o,s;function c(t){return n.has(t)||n.set(t,_3(t,e)),n.get(t)}function l(e){if(e&&o!==e){a?.dispose(),o=e,s=null;try{a=dd(e,t)}catch(e){u(e)}}}function u(e){s||(s=String(e),console.warn(`[road] Reduced rider supports`,e),a?.dispose(),a=null)}async function d(e,t,n,r){if(l(r),!a||o!==r)return!1;try{return await a.solve(e,t,n),o===r}catch(e){return o===r&&u(e),!1}}return{contact:function(t,n,i,a,o){let s=c(t),l=a&&c(a);(s.sources||=new Set).add(a||n.car||n.source||n.part||`stop`),e6(s,n,e),l&&((l.sources||=new Set).add(t),e6(l,o,e)),r.push(()=>{s.outgoing&&(n.applied||l&&!l.independent)&&!t.crash&&(t.bike.support=s.outgoing),l?.outgoing&&(o.applied||!s.independent)&&!a.crash&&(a.bike.support=l.outgoing),!s.independent&&!t.crash&&t2(t,n,e),l&&!l.independent&&!a.crash&&t2(a,o,e),i(!s.independent,!l||!l.independent)})},predict:function(t,n,r){if(!r||s)return;let i=[];for(let n of t)n.bike.support&&!n.crash&&!n.finished&&i.push(_3(n,e));if(!i.length)return;let a=Math.ceil(n/h3);return d(i,n/a,a,r).then(e=>e?new Map(i.map(e=>[e.p,e])):null)},prepare:l,finish:function(t,a,l,u,f){let p=[];for(let e of t){if(!e.bike.support||e.crash||e.finished||n.has(e))continue;let t=f?.get(e);t?p.push(t):c(e)}let m=[],h=r.splice(0),g=Math.ceil(a/h3),_=a/g;for(let e of n.values()){let{p:t,sources:n}=e,r=i.get(t),a=t.bike.support;if(!a||!r||!n||[...n].some(e=>!r.has(e))){m.push(e);continue}let o=f?.get(t);o?(e.velocity.sub(a.velocity).add(o.velocity),e.offset.copy(o.offset),e.links=o.links,p.push(e)):m.push(e)}i.clear();for(let e of n.values())e.sources&&i.set(e.p,e.sources);n.clear();function v(t){for(let n of m)t||t6(n,_,g,e.seat),n6(n,t?`ulg-joints`:`reduced`,e);for(let t of p)n6(t,`ulg-joints`,e);for(let e of h)e();for(let{p:e,independent:t,expand:n,last:r}of[...m,...p]){if(e.crash||!t&&!n)continue;let i=r||{nx:0,nz:0,impulse:0,normalSpeed:0,energyJ:0};u(e,i.part||`support`,i.nx,{...i,mounted:!t})}}return!m.length||!l||s?v(!1):d(m,_,g,l).then(e=>{l===o&&v(e)})},close:function(){n.clear(),i.clear(),r.length=0,a?.dispose(),a=o=s=null},get error(){return s}}}var i6=1.22;function a6(e,t,n){let r=e.bike,i=n.key,a=r.pegs??={},o=a[i]??={angle:0,speed:0},s=t.density(`Al`)*Math.PI*.014**2*n.span,c=e.kickTimer>0&&e.kickSide===n.side?0:hr.calf/3;return{state:o,moment:(c+s/3)*n.span**2,weight:(c+s/2)*9.81*n.span,spring:t.youngPa*.0024**4/(1.088*6)}}function o6(e,t,n,r,i,a=1/60){if(e.bike.pegs)for(let t of[-1,1]){let{state:r,moment:i,spring:o,weight:s}=a6(e,n,mr(e.bike,t)),c=.55*Math.sqrt(o*i),l=-o*r.angle-s*Math.cos(e.rollRad+t*r.angle);r.speed=(i*r.speed+a*l)/(i+a*(c+a*o)),r.angle+=a*r.speed,(r.angle<=0||r.angle>=i6)&&(r.angle=Math.max(0,Math.min(i6,r.angle)),r.speed=0)}let o=function(e,t){let n=e.bike,r=t?.world,i=t&&n.ready,a=i?ic(t,e):null,o=i?(r?a.yaw:0)+n.heading:0,s=Math.cos(o),c=Math.sin(o),l=i?n.pitch:e.pitchRad,u=Math.cos(l),d=Math.sin(l),f=Math.cos(e.rollRad),p=Math.sin(e.rollRad),m=(i?n.heave:e.yAir)+.25*(1-f),h;function g(o,l,g,_,v,y){let b=l*f-g*p,x=l*p+g*f,S=x*d+_*u,C=x*u-_*d,w=m+C-v,T=0,E=1,O=0,k=e.surfaceMatKey||`C14H10Si2O4`;if(i&&r){let e=r.ground(a.x+b*s-S*c,a.z+b*c+S*s);E=1/Math.sqrt(1+e.dx*e.dx+e.dz*e.dz),w=(m+C-e.y)*E-v,T=-(e.dx*s+e.dz*c)*E,O=(e.dx*c-e.dz*s)*E,k=e.edge<=0?pa:`SiO2`}else if(i){let n=b*s-S*c,r=b*c+S*s,i=rc(t,e.s+gs(a,e.lateral,-r,n),e.lateral+_s(a,e.lateral,n));E=1/Math.hypot(i.slope,i.cross,1),w=(m+C-i.y)*E-v,T=E*(i.slope*c-i.cross*s),O=E*(i.slope*s+i.cross*c),k=i.surfaceMatKey}if(w>=0||h&&w>=h.gap)return;let A=am(n).height;h={name:o,gap:w,material:k,peg:y,across:b-v*T,rise:C-v*E,n:new D(T,E,O),arm:new D(b+A*p,C-A*f*u,S-A*f*d)}}for(let e of[-1,1]){let t=mr(n,e);g(`peg`,t.x,t.y,t.z,t.r,t),g(`bar`,e*.44,1.02,-.46,.035),g(`exhaust`,e*.274,.414,.896,.067),g(`fork`,e*.117,.46+n.front.travel,-n.front.arm,.05)}for(let e of nr(n))for(let[t,n,r,i]of dr[e])g(e,t,n,r,i);return h}(e,t);if(!o)return;let{arm:s,n:c,material:l,gap:u}=o,d=e.bike,f=am(d),p=n.mass(e),m=f.height,h=Math.cos(d.heading),g=Math.sin(d.heading),_=function(e,t,n){let r=e.bike,i=am(r),a=n.mass(e),{across:o,rise:s,n:c}=t,l=o*c.y-s*c.x,u=Math.sin(e.rollRad),d=Math.cos(e.rollRad),f=ai(e),p=i.height+(f.torso.y-i.height)*f3/a,m=f.torso.x*f3/a,h=Math.cos(r.heading),g=Math.sin(r.heading),_=((r.front.fy||0)+(r.rear.fy||0))*h-((r.front.fx||0)+(r.rear.fx||0))*g,v=Math.max(0,r.front.load+r.rear.load),y=v*(m*d-p*u)-_*(p*d+m*u),b=l&&v?Math.max(0,y/l):0;return{hardpoint:b,tyres:Math.max(0,v-b*c.y),normal:v}}(e,o,n),v=n_(d,f),y=new D(1/v.pitch,1/v.yaw,1/(v.roll+p*m*m)),b=new D(e.lateralVel*h-e.speedMs*g,d.vy,-e.speedMs*h-e.lateralVel*g);b.add(new D(d.pitchRate,-d.yawRate,d.rollRate).cross(s));let x=o.peg,S=x&&a6(e,n,x),C=x&&x.angle+e.rollRad*x.side,w=x&&new D(-x.side*Math.sin(C),Math.cos(C)*Math.cos(d.pitch),Math.cos(C)*Math.sin(d.pitch)).multiplyScalar(x.span),T=w?.dot(c)||0,E=S&&(T>0?x.angle<i6:x.angle>0);E&&b.addScaledVector(w,S.state.speed);let O=-b.dot(c),k=s.clone().cross(c),A=1/p+k.dot(k.clone().multiply(y))+(E?T**2/S.moment:0),j=-u/A,M=n.surfaces.get(l)||n.steel,N=_.hardpoint*a,P=Math.max(0,O)*(1+M.restitution)/A+N,F=b.addScaledVector(c,O),I=F.clone().normalize(),L=s.clone().cross(I),ee=F.length()/(1/p+L.dot(L.clone().multiply(y))+(E?w.dot(I)**2/S.moment:0)),R=c.clone().multiplyScalar(P).addScaledVector(I,-Math.min(ee,M.friction*P)),z=s.clone().cross(R).multiply(y);R.y-=N*c.y;let B=R.length(),V=h*R.x-g*R.z,te=g*R.x+h*R.z,H={part:o.name,nx:V/(B||1),ny:R.y/(B||1),nz:te/(B||1),impulse:B,clearance:-u/c.y,energyJ:.5*(1-M.restitution**2)*Math.max(0,O)**2/A,normalSpeed:Math.max(0,O)};if(d.scrape={part:o.name,impulse:B,slip:F.length(),..._},!_.tyres&&_.hardpoint){i(e,o.name,Math.sign(V),{...H,applied:!0,mounted:!0});return}function ne(n){if(!(e.crash||e.finished)){if(!n)i(e,o.name,Math.sign(V),{...H,applied:!0});else{if(d.heave+=j*c.y/p,E&&(S.state.angle=Math.min(i6,Math.max(0,x.angle+j*T/S.moment)),S.state.speed+=w.dot(R)/S.moment),t?.world){let n=ic(t,e),r=(c.x*h-c.z*g)*j/p,i=(c.x*g+c.z*h)*j/p,a=t.world.locate(n.x+r*n.rightX-i*n.rightZ,n.z+r*n.rightZ+i*n.rightX);d.worldX=a.x,d.worldZ=a.z,d.lastS=e.s=a.s,d.lastLateral=e.lateral=a.lateral}d.pitch+=j*k.x*y.x,e.rollRad+=j*k.z*y.z,e.lateralVel+=V/p,e.speedMs-=te/p,d.vy+=R.y/p,d.pitchRate+=z.x,d.yawRate-=z.y,d.rollRate+=z.z,_.normal&&(d.front.load*=_.tyres/_.normal,d.rear.load*=_.tyres/_.normal)}}}B?r.contact(e,H,ne):ne(!0)}function s6(e){return!(e.crash||e.wipeoutTimer||e.finished||e.busted||e.wrecked||e.dead)}function c6(e,t,n,r,i,a,o,s,c){let l=e||r6(t);l.contact(i,a,o,s,c),e||l.finish(s?[i,s]:[i],r,null,n)}function l6(e,t,n,r,i,a,o,s,c,l,u){let{one:d,n:f,speed:p,t:m}=n,h=tg(t,d,f),g={...o.impact(t.p,i,p,a,h.rot),...h,...u};return c6(c,o,s,l,t.p,g,function(n){s6(t.p)&&(n?ng(t,g,m,e):s(t.p,r,g.nx,g))}),g}function u6(e,t,n,r,i,a=1/60){if(!s6(e)||Math.abs(e.lateral)<(t.world?t.world.halfWidthAt(e.s,e.lateral)+1:11))return;let o=ic(t,e),s;p1(t,e.s,e.lateral,6,(c,l,u,d,f,p)=>{if(!s6(e))return;let m=p||rc(t,c,l),h=1.6+u+a*Math.hypot(e.lateralVel,e.speedMs);if((o.x-m.x)**2+(o.z-m.z)**2>h*h)return;s||=fh(o,e,n);let g=function(e,t,n,r){let i;for(let a of e.samples){if(a.pos.y<t.y-a.r)continue;let e=a.pos.x-t.x,o=a.pos.z-t.z,s=a.vel.x,c=a.vel.z,l=s*s+c*c,u=e*s+o*c,d=u*u-l*(e*e+o*o-(a.r+n)**2);if(d<=0)continue;let f=Math.max(-r,(-u-Math.sqrt(d))/l);if(f>(i?.t??0))continue;let p=oh(e+f*s,0,o+f*c).normalize(),m=-p.dot(a.vel);m>0&&(!i||f<i.t||m>i.speed)&&(i={one:a,n:p,speed:m,t:f})}return i}(s,m,u,a);g&&l6(t,s,g,`tree`,`C10H14O5`,Math.PI*u*u*12,n,r,i,a,{trunk:{s:c,x:l,radius:u}})},o)}function d6(e,t,n,r,i,a,o){let s=lh(n,t),c=fh(lh(n,e),e,r),l=eg(c,s,t,o);if(!l)return;let u=t.kind===`fence`?.025:t.kind===`sign`?.004:2.1,d=l6(n,c,l,t.kind,t.matKey,u,r,i,a,o);return t.broken=d.fractures&&t.kind!==`barrier`,d}function f6(e,t,n,r,i,a=1/60,o){if(!s6(e)||!s6(t))return!1;let s=3.4+Math.hypot(e.speedMs-t.speedMs,e.lateralVel-t.lateralVel)*a;if(Math.abs(e.s-t.s)>s*2||Math.abs(e.lateral-t.lateral)>s)return!1;let c=lh(i,e),l=lh(i,t);if((c.x-l.x)**2+(c.z-l.z)**2>s*s)return!1;let u=fh(c,e,n),d=fh(l,t,n),f=[],p=ph(u,d,a,f);if(!p)return gh(u,d,f,i),!1;let{one:m,two:h,n:g,speed:_,t:v}=p,y=tg(u,m,g),b=tg(d,h,g.clone().negate()),x=n.impact(e,`Fe`,_,d.mass/n.steelDensity,y.rot+b.rot),S={...x,...y,rider:t,share:d.mass/(u.mass+d.mass)},C={...x,...b,rider:e,share:u.mass/(u.mass+d.mass)};return c6(o,n,r,a,e,S,function(n,a){s6(e)&&s6(t)&&((n||a)&&(ng(u,S,v,i),ng(d,C,v,i),gh(u,d,f,i,p,x.impulse),S.applied=C.applied=!0),n||r(e,`bike`,S.nx,S),a||r(t,`bike`,C.nx,C))},t,C),_>.5}function p6(e,t,n,r,i,a,o=1/60,s){var c,l;if(!s6(e)||Math.abs(e.lateral-t.lateral)>2.8+o*Math.abs(e.lateralVel)||Math.abs(e.s-t.s)>5+o*Math.abs(e.speedMs-t.speedMs))return!1;let u=lh(a,t),d=fh(lh(a,e),e,n),f=i&&a?.world?.frame(t.s),p=i?{...t,speedMs:f?i.vel.x*f.fwdX+i.vel.z*f.fwdZ:-i.vel.z,lateralVel:f?i.vel.x*f.rightX+i.vel.z*f.rightZ:i.vel.x}:t,m=(c=gm(t),l=t.kind===`van`,[[0,.6,0,.94,.31,c],[0,l?1.39:1.13,l?.18:.05,.84,l?.5:.24,l?c-.27:1.24]]),h=e.speedMs-p.speedMs,g=t.s-e.s+o*h,_=e.lateral-t.lateral-o*(e.lateralVel-p.lateralVel),v=eg(d,u,p,Math.abs(g)<m[0][5]&&Math.abs(_)<m[0][3]&&g*h>0?o+Math.min(.35,4/Math.abs(h)):o,m);if(!v)return!1;let{one:y,n:b,speed:x,t:S}=v,C=tg(d,y,b),w={...n.impact(e,`Fe`,x,_m(t),C.rot),...C,car:t,interval:o},T=function(e,t){return dh(e,t.clone().negate())}(u,b),E;return c6(s,n,r,o,e,w,function(o){if(!s6(e))return;if(E=o,!o){r(e,`traffic`,Math.sign(e.lateral-t.lateral||1),w);return}ng(d,w,S,a);let{nx:s,ny:c,nz:l}=T;if(i){let e=y.pos.clone().addScaledVector(b,-y.r);e.x-=u.x,e.y-=u.y+.72,e.z-=u.z,sg({a:i,c:f?.rightX??1,s:f?.rightZ??0},{ax:e.x,ay:e.y,az:e.z},s*w.impulse,c*w.impulse,l*w.impulse)}else{let e=w.impulse/(n.steelDensity*_m(t));t.speedMs-=l*e,t.lateralVel=(t.lateralVel||0)+s*e,t.lateral-=S*s*e,t.s+=S*l*e/Math.max(.5,1-t.lateral*(u.curvature||0))}}),!E&&w}function m6(e,t,n,r,i=0){let a=(e.lateralVel||0)-(e.laneVelocity||0);if(e.lateral+=i,e.lateralVel=e.laneVelocity=r?i/r:0,!a)return;let o=rc(t,e.s,e.lateral),s=9.81*n.tireGrip(e,o,293,0,0,!0),c=Math.min(r,Math.abs(a)/s);e.lateral+=c*(a-.5*Math.sign(a)*s*c),e.lateralVel+=Math.sign(a)*Math.max(0,Math.abs(a)-s*r)}function h6(e,t,n){if(!e.world||e.lengthM<=1e4)return!0;let r=t.bike?ic(e,t):e.world.sample(t.s,t.lateral??0),i=e.world.frame(n);return(r.x-i.x)**2+(r.z-i.z)**2>175**2}function g6(e,t,n,r,i){let a=i.lengthM,o=Math.max(r.s,...n.filter(e=>s6(e)).map(e=>e.s)),s=(i.lengthM>1e4?Math.min(r.s+840,o):o)+260+(e.oncoming?80:0);for(let o of[1,-1]){let c=o>0?Math.min(a-40,s):r.s-260;if(!(Math.abs(c-r.s)<220))for(;c>30&&c<a-35;c+=o*18){if(n.some(e=>Math.abs(e.s-c)<45)||!h6(i,r,c))continue;let a=ds(i,c,e.oncoming);if(t.some(t=>t!==e&&Math.abs(t.s-c)<18&&Math.abs(t.lateral-a)<2.5))continue;let o=e.oncoming?-1:1,s=i.world?o*Math.min(Math.abs(e.cruise),i.world.advisory(c,o)):e.cruise;Object.assign(e,{s:c,lateral:a,lateralVel:0,laneVelocity:0,speedMs:s});return}}e.wreckTimer=.5}function _6(e,t,n){let r=[],i=1/0,a=-1/0,o=1/0,s=-1/0;for(let n of e)for(let{localPos:e,radius:c}of t[n.index].particles){let t=new D().fromArray(e).applyQuaternion(n.quat).add(n.pos);r.push({p:t,radius:c}),i=Math.min(i,t.x-c),a=Math.max(a,t.x+c),o=Math.min(o,t.z-c),s=Math.max(s,t.z+c)}let c=[];for(let e=Math.floor(i/4)-1;e<=Math.floor(a/4)+1;e++)for(let t=Math.floor(o/4)-1;t<=Math.floor(s/4)+1;t++){let r=n(e*4+2,t*4+2,2),i=new u().fromArray(r.quaternion).invert();c.push({center:new D().fromArray(r.position),inv:i,r:r.renderScale,rise:new D(0,1,0).applyQuaternion(i)})}let l=new D,d=0,f;do{f=d;for(let{center:e,inv:t,r:n,rise:i}of c)for(let{p:a,radius:o}of r){l.copy(a).sub(e).applyQuaternion(t);let r=e=>{let t=Math.max(0,Math.abs(l.x+e*i.x)-n),r=Math.max(0,Math.abs(l.y+e*i.y)-n),a=Math.max(0,Math.abs(l.z+e*i.z)-n);return t*t+r*r+a*a<o*o};if(!r(d))continue;let s=d,c=(n+o-l.y)/i.y;for(;c-s>5e-4;){let e=(c+s)/2;r(e)?s=e:c=e}d=c+1e-4}}while(d>f);for(let n of e)n.pos.y+=d,t[n.index].position[1]=n.pos.y}var eb=(...e)=>new D(...e),tb=.062,nb=.021,rb=eb(0,0,1),ib=[1,2,2,3,-2,-2,-2,3,2,2,1,-3,-2,-2,3];ib.length*tb;function ab(e,t,n){if(e.strand||!e.rupture)return!1;let r=e.wounds.has(`pelvis`)||e.separations.has(`torso`)?e.poses.pelvis:e.poses.torso,i=function(e,t,n){let r=function(e,t,n){let r=[];for(let e of n)for(let n of e.particles||e.spec?.particles||[]){let i=eb(...n.localPos).applyQuaternion(e.quat).add(e.pos);i.distanceToSquared(t.pos)>(.6+n.radius)**2||r.push({a:e,x:i,limit:(n.radius+nb+.004)**2})}return(n,i)=>{let a=e.road?.at(n.z,n.x);if(n.y-(a?.height||0)<.025*Math.hypot(1,a?.dx||0,a?.dz||0))return!0;for(let{a:e,x:a,limit:o}of r)if((!i||e!==t)&&a.distanceToSquared(n)<o)return!0;return!1}}(e,t,n),i=t===e.poses.torso,o=t.quat.clone();i&&o.multiply(new u().setFromEuler(new a(-e.pose.tuck,0,e.pose.shift,`ZXY`)));let s=eb(0,i?-.105:.04,0).applyQuaternion(o).add(t.pos),c=eb(0,1,0).applyQuaternion(o),l=eb();for(let e of[0,.55,-.55,1.1,-1.1,1.65,-1.65]){let n=eb(Math.sin(e),0,-Math.cos(e)).applyQuaternion(o),i=0;for(let e of t.particles){l.fromArray(e.localPos).applyQuaternion(t.quat).add(t.pos).sub(s);let r=n.dot(l),a=e.radius**2+r**2-l.lengthSq();a>0&&(i=Math.max(i,r+Math.sqrt(a)))}if(!i)continue;let a=s.clone().addScaledVector(n,i);for(let e=0;e<8;e++){let t=c.clone().applyAxisAngle(n,e*Math.PI/4),i=[null,n,t,n.clone().cross(t)],o=[a];for(let e of ib){let t=o.at(-1),n=i[Math.abs(e)],a=t.clone().addScaledVector(n,Math.sign(e)*tb);if(r(l.lerpVectors(t,a,.25),o.length===1)||r(l.lerpVectors(t,a,.75),o.length===1))break;o.push(a)}if(o.length===ib.length+1)return o}}}(e,r,t);if(!i)return!1;let o=n.getMaterialInfo(ga),s=Math.PI*(nb**2-.018000000000000002**2),c=o.rho0*s*tb,l=tb/(9*o.kVol*o.gShear/(3*o.kVol+o.gShear)*s),d=[],f=eb(),p=r;for(let t=0;t<ib.length;t++){let n=i[t],a=i[t+1],o=n.clone().lerp(a,.5),s=a.clone().sub(n).normalize(),m=new u().setFromUnitVectors(rb,s),h=r.omega.clone(),g=h.clone().cross(o.clone().sub(r.pos));f.addScaledVector(g,c);let _=r.vel.clone().add(g),v=[sp(nb,0,0,-.0155),sp(nb,0,0,tb*.25)],y={name:`strand`+t,strand:!0,owner:r.owner,index:e.parts.length,mass:c,pos:o,quat:m,vel:_,omega:h,lastVel:_.clone(),materialKey:ga,radius:nb,particles:v,hingeMoment:c*(.4*nb*nb+(tb*.25)**2)},b={bodyA:e.parts.indexOf(p),bodyB:y.index,type:uc.BALL_SOCKET,compliance:l,anchorA:n.clone().sub(p.pos).applyQuaternion(p.quat.clone().invert()).toArray(),anchorB:[0,0,-.031],axisA:[1,0,0],axisB:[1,0,0]},x={a:p,b:y,index:e.links.length,spec:b,broken:!1};d.push(x),e.parts.push(y),e.bodies.push({shapeId:10,materialKey:ga,particles:v,mass:c,angularDrag:.32,position:o.toArray(),velocity:_.toArray(),quaternion:m.toArray(),angularVelocity:h.toArray()}),e.links.push(x),e.joints.push(b),p=y}let m=e.bodies[e.parts.indexOf(r)];return r.mass-=c*d.length,m.mass=r.mass,r.vel.addScaledVector(f,-1/r.mass),r.lastVel.copy(r.vel),m.velocity=r.vel.toArray(),e.strand={source:r,segments:d},e.atRest=e.settled=!1,e.still=0,!0}function ob(e,t,n){let{segments:r}=e;if(t===r.length){let{b:e}=r.at(-1);return n.set(0,0,tb*.5).applyQuaternion(e.quat).add(e.pos)}let{a:i,b:a,spec:o}=r[t];return n.fromArray(o.anchorA).applyQuaternion(i.quat).add(i.pos).lerp(sb.fromArray(o.anchorB).applyQuaternion(a.quat).add(a.pos),.5)}var sb=eb();function cb(e){let t=[],n=[],r=[],i=[],a=[];function o(e,r){e.index=t.length,t.push(e),n.push({...r,position:e.pos.toArray(),quaternion:e.quat.toArray(),velocity:e.vel.toArray(),angularVelocity:e.omega.toArray()})}for(let t of e.riders){let e=t.crash;if(!e.parked){a.push(e),e.parts.forEach((t,n)=>o(t,e.bodies[n]));for(let t of e.links)t.index=r.length,r.push(t),i.push({...t.spec,bodyA:t.a.index,bodyB:t.b.index,broken:!!t.broken})}}for(let t of e.loose)o(t,t.spec);for(let t of e.vehicles.values())o(t,t.spec);return{parts:t,bodies:n,links:r,joints:i,members:a,steps:0,backend:`cpu`,error:null,startS:e.startS,startX:e.startX,road:e.road,vehicles:e.vehicles}}function lb(e){e.scene?.close?.(),e.scene=null,e.asleep=!1;for(let t of e.riders)t.crash.still=0,t.crash.parked=!1,t.crash.atRest=!1,t.crash.settled=!1}function ub(e){if(e.extentReady)return e.extent;let t=e.radius||0;for(let n of e.particles||e.spec.particles)t=Math.max(t,Math.hypot(...n.localPos)+n.radius);return e.extentReady=!0,e.extent=t}function db(e,t){for(let n of e){let e=ub(n)+.18;for(let r of t){let t=e+ub(r)+r.vel.length()*.15;if(n.pos.distanceToSquared(r.pos)<t*t)return!0}}return!1}function fb(e,t){if(!e.scene?.steps||e.scene.hasPendingRead?.())return;let n=e.scene,r=n.parts;for(let i of n.members)ab(i,r,t)&&(e.scene=null,r=r.concat(i.strand.segments.map(e=>e.b)));if(n.backend===`ulg-toychest`&&n.members.some(e=>e.mpm&&e.separations.size)&&n.parts.every(e=>e.car||e.vel.lengthSq()<(.063*60)**2)&&!n4(n,1/60)){for(let t of n.members)if(t.mpm&&t.separations.size)for(let n of t.separations){let r=t.poses[n];if(r.compressed||!r.span||t.links.some(e=>!e.broken&&(e.a===r||e.b===r)))continue;let i=up(r,t.mpm.regions[n]);i&&(t.bodies[t.parts.indexOf(r)].particles=r.particles=i,r.compressed=!0,r.extentReady=!1,r.extent=0,e.scene=null)}}if(e.scene||n.close?.(),e.riders.size<2)return;let i=[...e.loose,...e.vehicles.values()],a=new Set,o;for(let t of e.riders){let e=t.crash;e.still>.55&&!e.command&&!e.response&&!e.parts.some(e=>e.pendingKick)?a.add(e):i.push(...e.parts)}do{o=!1;for(let e of a)db(e.parts,i)&&(a.delete(e),i.push(...e.parts),o=!0)}while(o);if(a.size!==e.riders.size)for(let t of e.riders){let n=t.crash,r=a.has(n);r!==!!n.parked&&(e.scene?.close?.(),e.scene=null,n.parked=r,r||(n.still=0,n.atRest=!1))}}var pb=`ulg.workshop.wings-mesh.v1`;Object.freeze([`body`,`face`,`edge`,`vertex`]),Object.freeze([`Cube`,`Tetrahedron`,`Octahedron`,`Icosahedron`,`Dodecahedron`,`Cylinder`,`Sphere`,`Cone`,`Torus`,`Tube`,`Gear`,`HollowPipe`,`Wedge`,`Arch`]);var mb=1e-8;function hb(e,t){return[e[0]+t[0],e[1]+t[1],e[2]+t[2]]}function gb(e,t){return[e[0]-t[0],e[1]-t[1],e[2]-t[2]]}function _b(e,t){return[e[0]*t,e[1]*t,e[2]*t]}function e8(e,t){return e[0]*t[0]+e[1]*t[1]+e[2]*t[2]}function t8(e,t){return[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]]}function n8(e){return Math.hypot(e[0],e[1],e[2])}function r8(e,t){return Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2])}function i8(e,t=[0,1,0]){let n=Math.hypot(e[0],e[1],e[2]);return n>mb?[e[0]/n,e[1]/n,e[2]/n]:[...t]}function a8(e,t,n){return Math.max(t,Math.min(n,Number.isFinite(e)?e:t))}function o8(e,t){let n=e|0,r=t|0;return n<r?`${n}:${r}`:`${r}:${n}`}function s8(e){let t=String(e).split(`:`);return[Number(t[0])|0,Number(t[1])|0]}var c8=1e25;function l8({verts:e=[],faces:t=[],hardEdges:n=[],creases:r={},virtualMirrorPlane:i=null}={}){let a=e.map(e=>[a8(Number(e[0])||0,-1e25,c8),a8(Number(e[1])||0,-1e25,c8),a8(Number(e[2])||0,-1e25,c8)]),o=a.length,s=[];for(let e=0;e<t.length;e+=1){let n=t[e];if(!Array.isArray(n)||n.length<3)continue;let r=[];for(let e=0;e<n.length;e+=1){let t=Math.trunc(Number(n[e]));t<0||t>=o||(r.length===0||r[r.length-1]!==t)&&r.push(t)}r.length>=3&&r[0]===r[r.length-1]&&r.pop(),r.length>=3&&s.push(r)}let c=new Set;if(Array.isArray(n))for(let e of n){let[t,n]=s8(e);t>=0&&n>=0&&t<o&&n<o&&t!==n&&c.add(o8(t,n))}let l=Object.create(null);if(r&&typeof r==`object`)for(let[e,t]of Object.entries(r)){if(e===`__proto__`||e===`constructor`||e===`prototype`)continue;let[n,r]=s8(e),i=a8(Number(t)||0,0,1);i>1e-4&&n>=0&&r>=0&&n<o&&r<o&&n!==r&&(l[o8(n,r)]=i)}let u=null;i&&Array.isArray(i.normal)&&Number.isFinite(i.d)&&(u={normal:i8(i.normal,[1,0,0]),d:a8(Number(i.d),-1e25,c8)});let d={schema:pb,verts:a,faces:s,hardEdges:Array.from(c),creases:{...l},virtualMirrorPlane:u},f=1e-16;for(let e=0;e<a.length;e+=1){let t=a[e],n=Math.max(Math.abs(t[0]),Math.abs(t[1]),Math.abs(t[2]));n>f&&(f=n)}if(function(e){let t=0;for(let n=0;n<e.faces.length;n+=1){let r=f8(e.verts,e.faces[n]);for(let n=0;n<r.length;n+=1){let i=e.verts[r[n][0]],a=e.verts[r[n][1]],o=e.verts[r[n][2]];t+=e8(i,t8(a,o))}}return t/6}(d)<-(1e-12*f*f*f))for(let e=0;e<d.faces.length;e+=1)d.faces[e]=[...d.faces[e]].reverse();return d}function u8(e,t){let n=0,r=0,i=0,a=t.length;for(let o=0;o<a;o+=1){let a=e[t[o]];n+=a[0],r+=a[1],i+=a[2]}let o=1/Math.max(1,a),s=[n*o,r*o,i*o],c=0,l=0,u=0;for(let n=0;n<a;n+=1){let r=e[t[n]],i=e[t[(n+1)%a]];c+=(r[1]-i[1])*(r[2]+i[2]),l+=(r[2]-i[2])*(r[0]+i[0]),u+=(r[0]-i[0])*(r[1]+i[1])}let d=Math.hypot(c,l,u);return{center:s,normal:d>mb?[c/d,l/d,u/d]:[0,1,0],area:.5*d}}function d8(e,t,n,r,i,a,o,s){let c=(e-i)*(r-a)-(n-i)*(t-a),l=(e-o)*(a-s)-(i-o)*(t-s),u=(e-n)*(s-r)-(o-n)*(t-r);return!((c<-1e-9||l<-1e-9||u<-1e-9)&&(c>1e-9||l>1e-9||u>1e-9))}function f8(e,t){let n=t.length;if(n<3)return[];if(n===3)return[[t[0],t[1],t[2]]];if(n===4){let n=e[t[0]],r=e[t[1]],i=e[t[2]],a=e[t[3]],{normal:o}=u8(e,t),s=e8(t8(gb(r,n),gb(i,n)),o),c=e8(t8(gb(i,n),gb(a,n)),o),l=e8(t8(gb(r,n),gb(a,n)),o),u=e8(t8(gb(i,r),gb(a,r)),o),d=s>-1e-10&&c>-1e-10,f=l>-1e-10&&u>-1e-10;if(d&&!f)return[[t[0],t[1],t[2]],[t[0],t[2],t[3]]];if(f&&!d)return[[t[0],t[1],t[3]],[t[1],t[2],t[3]]];let p=r8(n,i);return r8(r,a)<p?[[t[0],t[1],t[3]],[t[1],t[2],t[3]]]:[[t[0],t[1],t[2]],[t[0],t[2],t[3]]]}let{center:r,normal:i}=u8(e,t),a=i8(t8(Math.abs(i[1])<.9?[0,1,0]:[1,0,0],i),[1,0,0]),o=t8(i,a),s=t.map(t=>{let n=gb(e[t],r);return{vi:t,x:e8(n,a),y:e8(n,o)}}),c=[],l=s.length*s.length+16;for(;s.length>3&&l>0;){--l;let e=!1,t=s.length;for(let n=0;n<t;n+=1){let r=s[(n+t-1)%t],i=s[n],a=s[(n+1)%t];if((i.x-r.x)*(a.y-r.y)-(i.y-r.y)*(a.x-r.x)<=1e-10)continue;let o=!1;for(let e=0;e<t;e+=1){if(e===n||e===(n+t-1)%t||e===(n+1)%t)continue;let c=s[e];if(d8(c.x,c.y,r.x,r.y,i.x,i.y,a.x,a.y)){o=!0;break}}if(!o){c.push([r.vi,i.vi,a.vi]),s.splice(n,1),e=!0;break}}e||(c.push([s[0].vi,s[1].vi,s[2].vi]),s.splice(1,1))}return s.length===3&&c.push([s[0].vi,s[1].vi,s[2].vi]),c}function p8(e){let t=e.verts.map(e=>[e[0],e[1],e[2]]),n=[],r=[];for(let i=0;i<e.faces.length;i+=1){let a=f8(t,e.faces[i]);for(let e=0;e<a.length;e+=1){let[t,o,s]=a[e];t!==o&&o!==s&&s!==t&&(n.push([t,o,s]),r.push(i))}}return{verts:t,tris:n,triToFace:r}}function m8(e,t=7850){let{verts:n,tris:r}=p8(e),i=1/0,a=1/0,o=1/0,s=-1/0,c=-1/0,l=-1/0;for(let e=0;e<n.length;e+=1){let t=n[e];t[0]<i&&(i=t[0]),t[0]>s&&(s=t[0]),t[1]<a&&(a=t[1]),t[1]>c&&(c=t[1]),t[2]<o&&(o=t[2]),t[2]>l&&(l=t[2])}let u=.5*(s-i),d=.5*(c-a),f=.5*(l-o),p=Math.max(1e-16,u,d,f,Math.abs(i),Math.abs(s),Math.abs(a),Math.abs(c),Math.abs(o),Math.abs(l)),m=p>=.015?.015:Math.max(1e-16,p*.001),h=[Math.max(m,u),Math.max(m,d),Math.max(m,f)],g=[.5*(i+s),.5*(a+c),.5*(o+l)],_=1/p,v=p*p*p,y=v*p*p,b=0,x=0,S=0,C=0;for(let e=0;e<r.length;e+=1){let t=n[r[e][0]],i=n[r[e][1]],a=n[r[e][2]],o=[t[0]*_,t[1]*_,t[2]*_],s=[i[0]*_,i[1]*_,i[2]*_],c=[a[0]*_,a[1]*_,a[2]*_],l=e8(o,t8(s,c));b+=l,x+=l*(o[0]+s[0]+c[0]),S+=l*(o[1]+s[1]+c[1]),C+=l*(o[2]+s[2]+c[2])}let w=b/6,T=w*v,E=Math.max(1e-7,Math.abs(w))*v,D=Math.abs(b)>1e-12?[x/(4*b),S/(4*b),C/(4*b)]:[g[0]*_,g[1]*_,g[2]*_],O=[D[0]*p,D[1]*p,D[2]*p],k=0,A=0,j=0,M=0,N=0,P=0,F=w<0?-1:1;for(let e=0;e<r.length;e+=1){let t=n[r[e][0]],i=n[r[e][1]],a=n[r[e][2]],o=[t[0]*_-D[0],t[1]*_-D[1],t[2]*_-D[2]],s=[i[0]*_-D[0],i[1]*_-D[1],i[2]*_-D[2]],c=[a[0]*_-D[0],a[1]*_-D[1],a[2]*_-D[2]],l=F*e8(o,t8(s,c))/120,u=o[0],d=o[1],f=o[2],p=s[0],m=s[1],h=s[2],g=c[0],v=c[1],y=c[2];k+=l*(2*(u*u+p*p+g*g)+2*(u*p+u*g+p*g)),A+=l*(2*(d*d+m*m+v*v)+2*(d*m+d*v+m*v)),j+=l*(2*(f*f+h*h+y*y)+2*(f*h+f*y+h*y)),M+=l*(2*(u*d+p*m+g*v)+u*m+p*d+u*v+g*d+p*v+g*m),N+=l*(2*(u*f+p*h+g*y)+u*h+p*f+u*y+g*f+p*y+g*h),P+=l*(2*(d*f+m*h+v*y)+d*h+m*f+d*y+v*f+m*y+v*h)}let I=Math.max(.001,Number(t)||7850),L=Math.max(1e-4*v,E*I),ee=1e-6*y,R=Math.max(ee,I*(A+j)*y),z=Math.max(ee,I*(k+j)*y),B=Math.max(ee,I*(k+A)*y),V=-I*M*y,te=-I*N*y,H=-I*P*y,ne=m;for(let e=0;e<n.length;e+=1){let t=r8(n[e],O);t>ne&&(ne=t)}return{vol:E,signedVol:T,mass:L,comLocal:O,inertiaLocal:[R,z,B],inertiaTensor3x3:[R,V,te,V,z,H,te,H,B],boundR:ne,bboxMin:[i,a,o],bboxMax:[s,c,l],halfExtents:h}}function h8(e,t,n,r,i,a,o,s,c,l,u){let d=gb(n,t),f=gb(r,t),p=gb(e,t),m=e8(d,p),h=e8(f,p);if(m<=0&&h<=0){let n=gb(e,t);return{q:t,n:a,d2:e8(n,n)}}let g=gb(e,n),_=e8(d,g),v=e8(f,g);if(_>=0&&v<=_){let t=gb(e,n);return{q:n,n:o,d2:e8(t,t)}}if(m*v-_*h<=0&&m>=0&&_<=0){let n=hb(t,_b(d,m/Math.max(1e-12,m-_))),r=gb(e,n);return{q:n,n:c,d2:e8(r,r)}}let y=gb(e,r),b=e8(d,y),x=e8(f,y);if(x>=0&&b<=x){let t=gb(e,r);return{q:r,n:s,d2:e8(t,t)}}if(b*h-m*x<=0&&h>=0&&x<=0){let n=hb(t,_b(f,h/Math.max(1e-12,h-x))),r=gb(e,n);return{q:n,n:u,d2:e8(r,r)}}if(_*x-b*v<=0&&v-_>=0&&b-x>=0){let t=(v-_)/Math.max(1e-12,v-_+(b-x)),i=hb(n,_b(gb(r,n),t)),a=gb(e,i);return{q:i,n:l,d2:e8(a,a)}}let S=e8(p,i);return{q:gb(e,_b(i,S)),n:i,d2:S*S}}function g8(e){let{verts:t,tris:n}=p8(e),r=Array.from({length:t.length},()=>[0,0,0]),i=new Map,a=Array(n.length);for(let e=0;e<n.length;e+=1){let[o,s,c]=n[e],l=t[o],u=t[s],d=t[c],f=gb(u,l),p=gb(d,l),m=gb(d,u),h=i8(t8(f,p));a[e]=h;let g=Math.max(mb,n8(f)),_=Math.max(mb,n8(p)),v=Math.max(mb,n8(m)),y=Math.acos(a8(e8(f,p)/(g*_),-1,1)),b=Math.acos(a8(-e8(f,m)/(g*v),-1,1)),x=Math.max(0,Math.PI-y-b);r[o]=hb(r[o],_b(h,y)),r[s]=hb(r[s],_b(h,b)),r[c]=hb(r[c],_b(h,x));for(let[e,t]of[[o,s],[s,c],[c,o]]){let n=o8(e,t),r=i.get(n);i.set(n,r?hb(r,h):[...h])}}for(let e=0;e<r.length;e+=1)r[e]=i8(r[e]);for(let[e,t]of i.entries())i.set(e,i8(t));return{verts:t,triData:n.map(([e,n,o],s)=>({a:t[e],b:t[n],c:t[o],nf:a[s],nA:r[e],nB:r[n],nC:r[o],nAB:i.get(o8(e,n))||a[s],nBC:i.get(o8(n,o))||a[s],nCA:i.get(o8(o,e))||a[s]}))}}function _8(e,t,n=null){let r=n||g8(e),i=1/0,a=[0,0,0],o=[0,1,0];for(let e=0;e<r.triData.length;e+=1){let n=r.triData[e],s=h8(t,n.a,n.b,n.c,n.nf,n.nA,n.nB,n.nC,n.nAB,n.nBC,n.nCA);s.d2<i&&(i=s.d2,a=s.q,o=s.n)}return(e8(gb(t,a),o)<0?-1:1)*Math.sqrt(Math.max(0,i))}function ex(e){let t=Number(e);return!Number.isFinite(t)||t<=0?1:Math.max(1e-15,Math.min(1e25,t))}Object.freeze([`dome`,`bell`,`straight`,`spike`]),Object.freeze([Object.freeze({id:`nuclear`,label:`Nuclear`,shortLabel:`1 fm`,scaleM:1e-15,log10:-15}),Object.freeze({id:`atomic`,label:`Atomic`,shortLabel:`1 Å`,scaleM:1e-10,log10:-10}),Object.freeze({id:`nano`,label:`Nanoscale`,shortLabel:`1 nm`,scaleM:1e-9,log10:-9}),Object.freeze({id:`micro`,label:`Microscale`,shortLabel:`1 µm`,scaleM:1e-6,log10:-6}),Object.freeze({id:`milli`,label:`Millimeter`,shortLabel:`1 mm`,scaleM:.001,log10:-3}),Object.freeze({id:`lab`,label:`Lab Bench`,shortLabel:`1 m`,scaleM:1,log10:0}),Object.freeze({id:`geo`,label:`Kilometer`,shortLabel:`1 km`,scaleM:1e3,log10:3}),Object.freeze({id:`planetary`,label:`Planetary`,shortLabel:`10 Mm`,scaleM:1e7,log10:7}),Object.freeze({id:`solar`,label:`Solar System`,shortLabel:`1 AU`,scaleM:0x22d4ba5a6c,log10:11.1749}),Object.freeze({id:`stellar`,label:`Interstellar`,shortLabel:`1 ly`,scaleM:0x219c7bf72246c0,log10:15.9759}),Object.freeze({id:`galactic`,label:`Galactic`,shortLabel:`10 kpc`,scaleM:308567758149e9,log10:20.4894}),Object.freeze({id:`cosmic`,label:`Cosmic Web`,shortLabel:`10²⁵ m`,scaleM:1e25,log10:25})]),Object.freeze({fm:1e-15,pm:1e-12,å:1e-10,angstrom:1e-10,ang:1e-10,nm:1e-9,µm:1e-6,μm:1e-6,um:1e-6,mm:.001,cm:.01,dm:.1,m:1,km:1e3,mm_big:1e6,au:0x22d4ba5a6c,ly:0x219c7bf72246c0,pc:0x6da012f95c9e88,kpc:3085677581491367e4,mpc:3085677581491367e7,gpc:3085677581491367e10}),Object.freeze({A:1e-10,Å:1e-10,Mm:1e6,Gm:1e9,Tm:1e12,Pm:1e15,Em:1e18,Zm:1e21,Ym:1e24,Mpc:3085677581491367e7,Gpc:3085677581491367e10,kpc:3085677581491367e4}),Object.freeze({fs:1e-15,ps:1e-12,ns:1e-9,us:1e-6,µs:1e-6,μs:1e-6,ms:.001,s:1,sec:1,secs:1,min:60,mins:60,m:60,h:3600,hr:3600,hrs:3600,hour:3600,hours:3600,d:86400,day:86400,days:86400,wk:604800,week:604800,weeks:604800,mo:2629800,mon:2629800,month:2629800,months:2629800,y:31557600,yr:31557600,yrs:31557600,year:31557600,years:31557600,ky:315576e5,kyr:315576e5,my:315576e8,myr:315576e8,gy:315576e11,gyr:315576e11}),Object.freeze({1:`gear-bearing-bench`,gears:`gear-bearing-bench`,gear:`gear-bearing-bench`,"gear-bench":`gear-bearing-bench`,2:`electric-motor-cart`,cart:`electric-motor-cart`,"motor-cart":`electric-motor-cart`,"ev-cart":`electric-motor-cart`,3:`fission-reactor-turbine`,fission:`fission-reactor-turbine`,reactor:`fission-reactor-turbine`,bwr:`fission-reactor-turbine`,"fission-reactor":`fission-reactor-turbine`,4:`fusion-tokamak`,fusion:`fusion-tokamak`,tokamak:`fusion-tokamak`,5:`steam-piston-engine`,steam:`steam-piston-engine`,"steam-engine":`steam-piston-engine`,6:`two-stroke-engine`,"two-stroke":`two-stroke-engine`,"2-stroke":`two-stroke-engine`,"2stroke":`two-stroke-engine`,7:`four-stroke-engine`,"four-stroke":`four-stroke-engine`,"4-stroke":`four-stroke-engine`,"4stroke":`four-stroke-engine`,8:`diesel-engine`,diesel:`diesel-engine`,9:`u235-critical-drop`,critical:`u235-critical-drop`,criticality:`u235-critical-drop`,"critical-mass":`u235-critical-drop`,u235:`u235-critical-drop`,"u235-drop":`u235-critical-drop`,10:`nano-atp-synthase`,atp:`nano-atp-synthase`,"atp-synthase":`nano-atp-synthase`,protein:`nano-atp-synthase`,nanomotor:`nano-atp-synthase`,11:`nano-diamondoid-gears`,nanogear:`nano-diamondoid-gears`,diamondoid:`nano-diamondoid-gears`,"nano-gears":`nano-diamondoid-gears`,12:`hoover-dam-hydro`,hoover:`hoover-dam-hydro`,"hoover-dam":`hoover-dam-hydro`,dam:`hoover-dam-hydro`,hydro:`hoover-dam-hydro`,13:`protoplanetary-disk-planet`,planet:`protoplanetary-disk-planet`,protoplanetary:`protoplanetary-disk-planet`,"planetary-nebula":`protoplanetary-disk-planet`,14:`stellar-nebula-star`,star:`stellar-nebula-star`,"stellar-nebula":`stellar-nebula-star`,nebula:`stellar-nebula-star`,15:`stellar-dyson-ring`,dyson:`stellar-dyson-ring`,"dyson-ring":`stellar-dyson-ring`,16:`galactic-nebula-spiral`,galaxy:`galactic-nebula-spiral`,"galactic-nebula":`galactic-nebula-spiral`,"spiral-galaxy":`galactic-nebula-spiral`,17:`big-bang-cosmic-web`,"big-bang":`big-bang-cosmic-web`,bigbang:`big-bang-cosmic-web`,"cosmic-web":`big-bang-cosmic-web`,cosmology:`big-bang-cosmic-web`,18:`deuterium-xray-fusion`,icf:`deuterium-xray-fusion`,deuterium:`deuterium-xray-fusion`,"deuterium-sphere":`deuterium-xray-fusion`,"deuterium-fusion":`deuterium-xray-fusion`,"xray-fusion":`deuterium-xray-fusion`,"x-ray-fusion":`deuterium-xray-fusion`,hohlraum:`deuterium-xray-fusion`,19:`thermonuclear-two-stage-drop`,hb:`thermonuclear-two-stage-drop`,thermonuclear:`thermonuclear-two-stage-drop`,"two-stage":`thermonuclear-two-stage-drop`,"h-bomb":`thermonuclear-two-stage-drop`,hbomb:`thermonuclear-two-stage-drop`,"thermonuclear-drop":`thermonuclear-two-stage-drop`});var tx=`ulg.workshop.emergent-assembly.v1`;Object.freeze([`peercompute.ulg.sph-static-table-cache.v1`,`peercompute.ulg.sph-cold-start-cache.v1`,`peercompute.ulg.sph-derived-closure-cache.v1`]);var nx=1e-16,rx=1e25,ix=299792458,ax=66743e-15,ox=198847e25,sx=Object.freeze({Box:0,Cylinder:1,Sphere:2,Tube:3,Cone:4,Torus:5,Gear:6,Blade:7,CustomMesh:8}),cx=Object.freeze([`Box`,`Cylinder`,`Sphere`,`Tube`,`Cone`,`Torus`,`Gear`,`Blade`,`CustomMesh`]),lx=Object.freeze({none:0,h2o:1,fuel_air:2,dt_plasma:3}),ux=Object.freeze({earth_lab:Object.freeze({id:`earth_lab`,label:`Earth Lab (1 atm Air, 9.81 m/s²)`,gravityY:-9.81,ambientPressurePa:101325,ambientTempK:300,floorMuScale:1,floorEnabled:!0,gravityEnabled:!0}),moon_vac:Object.freeze({id:`moon_vac`,label:`Lunar Vacuum (0 Pa, 1.62 m/s²)`,gravityY:-1.62,ambientPressurePa:100,ambientTempK:250,floorMuScale:1,floorEnabled:!0,gravityEnabled:!0}),mars_atmo:Object.freeze({id:`mars_atmo`,label:`Mars Bench (610 Pa, 3.72 m/s²)`,gravityY:-3.72,ambientPressurePa:610,ambientTempK:240,floorMuScale:1,floorEnabled:!0,gravityEnabled:!0}),zero_g:Object.freeze({id:`zero_g`,label:`Orbital Micro-G (1 atm, 0 m/s²)`,gravityY:0,ambientPressurePa:101325,ambientTempK:300,floorMuScale:1,floorEnabled:!0,gravityEnabled:!1}),deep_space:Object.freeze({id:`deep_space`,label:`Deep Space Vacuum (0 Pa, 20 K, 0 m/s²)`,gravityY:0,ambientPressurePa:0,ambientTempK:20,floorMuScale:1,floorEnabled:!1,gravityEnabled:!1}),high_grip:Object.freeze({id:`high_grip`,label:`High-Traction Test Track (9.81 m/s²)`,gravityY:-9.81,ambientPressurePa:101325,ambientTempK:300,floorMuScale:3,floorEnabled:!0,gravityEnabled:!0})});function dx(e=`earth_lab`,t={}){let n=!!(e&&typeof e==`object`),r=ux[n?e.environment:e]||ux.earth_lab,i=n&&typeof e.floorEnabled==`boolean`?e.floorEnabled:void 0,a=n&&typeof e.gravityEnabled==`boolean`?e.gravityEnabled:void 0,o=typeof t?.floorEnabled==`boolean`?t.floorEnabled:i===void 0?r.floorEnabled!==!1:i,s=typeof t?.gravityEnabled==`boolean`?t.gravityEnabled:a===void 0?r.gravityEnabled!==!1:a,c=Math.abs(r.gravityY)>1e-6?r.gravityY:-9.81,l=s?c:0;return Object.freeze({...r,floorEnabled:o,gravityEnabled:s,baseGravityY:c,gravityY:l,floorPlaneNormal:Object.freeze(o?[0,1,0]:[0,0,0])})}function fx(e){if(typeof e==`number`)return Number.isFinite(e)?e:null;if(typeof e==`string`){let t=e.trim();if(!t)return null;let n=Number(t);return Number.isFinite(n)?n:null}return null}function px(e,t){let n=fx(e);return n===null?t:n}function $(e,t,n){return Math.max(t,Math.min(n,Number.isFinite(e)?e:t))}function mx(e=[0,0,0]){let t=px(e[0],0)*Math.PI/180,n=px(e[1],0)*Math.PI/180,r=px(e[2],0)*Math.PI/180,i=Math.cos(t*.5),a=Math.sin(t*.5),o=Math.cos(n*.5),s=Math.sin(n*.5),c=Math.cos(r*.5),l=Math.sin(r*.5),u=c*o*a-l*s*i,d=c*s*i+l*o*a,f=l*o*i-c*s*a,p=c*o*i+l*s*a,m=Math.hypot(u,d,f,p)||1;return[u/m,d/m,f/m,p/m]}function hx(e,t){return[e[3]*t[0]+t[3]*e[0]+e[1]*t[2]-e[2]*t[1],e[3]*t[1]+t[3]*e[1]+e[2]*t[0]-e[0]*t[2],e[3]*t[2]+t[3]*e[2]+e[0]*t[1]-e[1]*t[0],e[3]*t[3]-e[0]*t[0]-e[1]*t[1]-e[2]*t[2]]}function gx(e){return[-e[0],-e[1],-e[2],e[3]]}function _x(e){let t=Math.hypot(e[0],e[1],e[2],e[3]);return t>1e-8?[e[0]/t,e[1]/t,e[2]/t,e[3]/t]:[0,0,0,1]}function e5(e,t){let n=2*(e[1]*t[2]-e[2]*t[1]),r=2*(e[2]*t[0]-e[0]*t[2]),i=2*(e[0]*t[1]-e[1]*t[0]);return[t[0]+e[3]*n+(e[1]*i-e[2]*r),t[1]+e[3]*r+(e[2]*n-e[0]*i),t[2]+e[3]*i+(e[0]*r-e[1]*n)]}function t5(e){let[t,n,r,i]=e,a=t+t,o=n+n,s=r+r,c=t*a,l=t*o,u=t*s,d=n*o,f=n*s,p=r*s,m=i*a,h=i*o,g=i*s;return[1-(d+p),l-g,u+h,l+g,1-(c+p),f-m,u-h,f+m,1-(c+d)]}function n5(e){let t=[e[0],e[1],e[2],e[3],e[4],e[5],e[6],e[7],e[8]],n=[1,0,0,0,1,0,0,0,1],r=[[0,1],[0,2],[1,2]];for(let e=0;e<8;e+=1)for(let[e,i]of r){let r=t[e*3+i];if(Math.abs(r)<1e-12)continue;let a=t[e*3+e],o=t[i*3+i],s=(o-a)/(2*r),c=s>=0?1/(s+Math.sqrt(1+s*s)):-1/(-s+Math.sqrt(1+s*s)),l=1/Math.sqrt(1+c*c),u=c*l;t[e*3+e]=a-c*r,t[i*3+i]=o+c*r,t[e*3+i]=0,t[i*3+e]=0;let d=3-e-i,f=t[d*3+e],p=t[d*3+i];t[d*3+e]=l*f-u*p,t[e*3+d]=t[d*3+e],t[d*3+i]=u*f+l*p,t[i*3+d]=t[d*3+i];for(let t=0;t<3;t+=1){let r=n[t*3+e],a=n[t*3+i];n[t*3+e]=l*r-u*a,n[t*3+i]=u*r+l*a}}let i=Math.abs(t[0])+Math.abs(t[4])+Math.abs(t[8]),a=i>1e-4?1e-5:Math.max(1e-24,i*1e-4);return{diag:[Math.max(a,t[0]),Math.max(a,t[4]),Math.max(a,t[8])],quat:function(e){let t=e[0]*(e[4]*e[8]-e[5]*e[7])-e[1]*(e[3]*e[8]-e[5]*e[6])+e[2]*(e[3]*e[7]-e[4]*e[6])<0?-1:1,n=e[0],r=e[1],i=e[2]*t,a=e[3],o=e[4],s=e[5]*t,c=e[6],l=e[7],u=e[8]*t,d=n+o+u,f,p,m,h;if(d>0){let e=Math.sqrt(d+1)*2;h=.25*e,f=(l-s)/e,p=(i-c)/e,m=(a-r)/e}else if(n>o&&n>u){let e=Math.sqrt(1+n-o-u)*2;h=(l-s)/e,f=.25*e,p=(r+a)/e,m=(i+c)/e}else if(o>u){let e=Math.sqrt(1+o-n-u)*2;h=(i-c)/e,f=(r+a)/e,p=.25*e,m=(s+l)/e}else{let e=Math.sqrt(1+u-n-o)*2;h=(a-r)/e,f=(i+c)/e,p=(s+l)/e,m=.25*e}return _x([f,p,m,h])}(n)}}function r5(e,t){let n=e.shape||`Box`;if(n===`CustomMesh`&&e.customMesh){let n=m8(e.customMesh,t);return{vol:n.vol,mass:n.mass,inertiaLocal:n.inertiaLocal,inertiaTensor3x3:n.inertiaTensor3x3,comLocal:n.comLocal,boundR:n.boundR}}let r=px(e.scale?.[0],.12),i=px(e.scale?.[1],.12),a=px(e.scale?.[2],.12),o=Math.max(Math.abs(r),Math.abs(i),Math.abs(a),nx),s=o>=.015,c=s?.015:nx,l=Math.max(c,r),u=Math.max(c,i),d=Math.max(c,a),f=s?1:o*o*o,p=$(px(e.innerRadiusRatio,.65),.15,.92),m=0,h=0,g=0,_=0,v=e=>Math.max(t<1?1e-30:1e-4*f,e*t);if(n===`Sphere`){let e=Math.max(c,(l+u+d)/3);m=4/3*Math.PI*e*e*e;let t=v(m);return g=h=.4*t*e*e,_=h,{vol:m,mass:t,inertiaLocal:[h,g,_],boundR:e}}if(n===`Cylinder`||n===`Gear`){let e=.5*(l+d),t=2*u;m=Math.PI*e*e*t*(n===`Gear`?.92:1);let r=v(m);return g=.5*r*e*e,_=h=1/12*r*(3*e*e+t*t),{vol:m,mass:r,inertiaLocal:[h,g,_],boundR:Math.hypot(e,u)}}if(n===`Tube`){let e=.5*(l+d),t=e*p,n=2*u;m=Math.max(1e-6*f,Math.PI*(e*e-t*t)*n);let r=v(m);return g=.5*r*(e*e+t*t),_=h=1/12*r*(3*(e*e+t*t)+n*n),{vol:m,mass:r,inertiaLocal:[h,g,_],boundR:Math.hypot(e,u)}}if(n===`Torus`){let e=.5*(l+d),t=Math.max(s?.02:nx,e*.72),n=Math.max(s?.012:nx,Math.min(u,e*.28));m=2*Math.PI*Math.PI*t*n*n;let r=v(m);return g=r*(t*t+.75*n*n),_=h=r*(.5*t*t+.625*n*n),{vol:m,mass:r,inertiaLocal:[h,g,_],boundR:Math.hypot(t+n,n)}}if(n===`Cone`){let e=.5*(l+d),t=2*u;m=1/3*Math.PI*e*e*t;let n=v(m);return g=.3*n*e*e,_=h=.15*n*e*e+.0375*n*t*t,{vol:m,mass:n,inertiaLocal:[h,g,_],comLocal:[0,-.5*u,0],boundR:Math.hypot(e,1.5*u)}}m=8*l*u*d;let y=v(m);return h=1/3*y*(u*u+d*d),g=1/3*y*(l*l+d*d),_=1/3*y*(l*l+u*u),{vol:m,mass:y,inertiaLocal:[h,g,_],comLocal:[0,0,0],boundR:Math.hypot(l,u,d)}}function i5(e,t,n=``){return typeof e==`string`&&e.trim().slice(0,t).trim()||n}function a5(e={},t=0){let n=e&&typeof e==`object`&&!Array.isArray(e)?e:{},r=cx.includes(n.shape)?n.shape:`Box`,i=r===`CustomMesh`?function(e){if(!e||typeof e!=`object`||Array.isArray(e)||!Array.isArray(e.verts)||!Array.isArray(e.faces)||e.verts.length<4||e.verts.length>2048||e.faces.length<4||e.faces.length>2048)return null;for(let t=0;t<e.verts.length;t+=1){let n=e.verts[t];if(!Array.isArray(n)||n.length<3||!Number.isFinite(Number(n[0]))||!Number.isFinite(Number(n[1]))||!Number.isFinite(Number(n[2])))return null}let t=l8(e);return t.verts.length<4||t.faces.length<4?null:function(e){let t=new Int32Array(e.verts.length).fill(-1),n=[];for(let r=0;r<e.faces.length;r+=1){let i=e.faces[r];for(let r=0;r<i.length;r+=1){let a=i[r];t[a]===-1&&(t[a]=n.length,n.push([...e.verts[a]]))}}let r=[];for(let n=0;n<e.faces.length;n+=1){let i=e.faces[n],a=[];for(let e=0;e<i.length;e+=1){let n=t[i[e]];(a.length===0||a[a.length-1]!==n)&&a.push(n)}a.length>=3&&a[0]===a[a.length-1]&&a.pop(),a.length>=3&&r.push(a)}let i=[];for(let n of e.hardEdges||[]){let[e,r]=s8(n),a=e>=0&&e<t.length?t[e]:-1,o=r>=0&&r<t.length?t[r]:-1;a>=0&&o>=0&&a!==o&&i.push(o8(a,o))}let a={};for(let[n,r]of Object.entries(e.creases||{})){let[e,i]=s8(n),o=e>=0&&e<t.length?t[e]:-1,s=i>=0&&i<t.length?t[i]:-1;o>=0&&s>=0&&o!==s&&(a[o8(o,s)]=r)}return{schema:pb,verts:n,faces:r,hardEdges:Array.from(new Set(i)),creases:a,virtualMirrorPlane:e.virtualMirrorPlane?{normal:[...e.virtualMirrorPlane.normal],d:e.virtualMirrorPlane.d}:null}}(t)}(n.customMesh):null;r===`CustomMesh`&&!i&&(r=`Box`);let a=String(n.cavityFill||`none`).trim().toLowerCase(),o=Object.prototype.hasOwnProperty.call(lx,a)?a:`none`,s=(typeof n.id==`string`?n.id.trim().slice(0,64).trim():``)||`part-${t+1}`,c=typeof n.material==`string`?n.material.trim().slice(0,48).trim():``,l=ce(c||`Fe`,n.isotope??null,n.polytopeId??null),u=l.material,d=K(u,l.isotope),f=l.polytopeId||null,p=(typeof n.name==`string`?n.name.trim().slice(0,64).trim():``)||`${d||u} ${r} ${t+1}`,m=(typeof n.weldGroupId==`string`?n.weldGroupId.trim().slice(0,48).trim():``)||null,h=Array.isArray(n.pos)?n.pos:[],g=Array.isArray(n.rotDeg)?n.rotDeg:[],_=Array.isArray(n.scale)?n.scale:[],v=Array.isArray(n.magnetizationT)?n.magnetizationT:[0,0,0],y=Array.isArray(n.initVel)?n.initVel:[0,0,0],b=Array.isArray(n.initAngVel)?n.initAngVel:[0,0,0],x=fx(n.densityKgM3),S=x!==null&&x>0?$(x,1e-30,1e18):null;return{id:s,name:p,shape:r,material:u,isotope:d,...f?{polytopeId:f}:{},pos:[$(px(h[0],0),-1e26,1e26),$(px(h[1],.3),-1e26,1e26),$(px(h[2],0),-1e26,1e26)],rotDeg:[$(px(g[0],0),-360,360),$(px(g[1],0),-360,360),$(px(g[2],0),-360,360)],scale:i?(()=>{let e=m8(i,1e3);return[$(e.halfExtents[0],nx,rx),$(e.halfExtents[1],nx,rx),$(e.halfExtents[2],nx,rx)]})():[$(px(_[0],.14),nx,rx),$(px(_[1],.14),nx,rx),$(px(_[2],.14),nx,rx)],customMesh:i,innerRadiusRatio:$(px(n.innerRadiusRatio,.68),.18,.9),teeth:Math.max(6,Math.min(24,Math.round(px(n.teeth,12)))),weldGroupId:m,isStatic:!!n.isStatic,tempK:$(px(n.tempK,300),1.8,3e9),initVel:[$(px(y[0],0),-299792458,ix),$(px(y[1],0),-299792458,ix),$(px(y[2],0),-299792458,ix)],initAngVel:[$(px(b[0],0),-1e12,1e12),$(px(b[1],0),-1e12,1e12),$(px(b[2],0),-1e12,1e12)],magnetizationT:[$(px(v[0],0),-2.5,2.5),$(px(v[1],0),-2.5,2.5),$(px(v[2],0),-2.5,2.5)],coilCurrentA:$(px(n.coilCurrentA,0),-5e6,5e6),cavityFill:o,continuum:!!n.continuum,densityKgM3:S}}function o5(e,t=null,n=null){let r=t||fe(e?.material||`Fe`,e?.isotope||null,e?.polytopeId||null),i=r5(e,1),a=Math.max(1e-48,i.vol),o=Math.cbrt(3*a/(4*Math.PI)),s=Math.max(1.8,Number(e?.tempK)||300),c=Math.max(1,Number(r?.boilTempK)||100),l=Math.max(1,Number(r?.rhoSolid)||1e3),u=e?.densityKgM3!=null&&Number.isFinite(e.densityKgM3)&&e.densityKgM3>0?e.densityKgM3:null,d=u!==null&&u<.1*l,f=s>((n&&Number.isFinite(Number(n.ambientPressurePa))?Number(n.ambientPressurePa):101325)<100&&c<120?c*.45:c),p=!!(!e?.isStatic&&!e?.weldGroupId&&o>=1e7&&(d||f)),m=Array.isArray(r?.species)?r.species:[],h=m.length===1&&m[0].Z===1&&(Number(m[0].count)||1)===1&&s<1800?2:1,g=Math.max(1e-28,(Number(r?.molarMassKgMol)||.002)*h/602214076e15),_=2*o*1380649e-29*s/(g*ax),v=_/ox,y=Math.min(.01*l,Math.max(1e-30,1.15*_/a)),b=u===null?p?y:l:u,x=b*a,S=x/ox,C=Math.sqrt(3*Math.PI/(32*ax*Math.max(1e-30,b))),w=J(r);return{volumeM3:a,rEffM:o,boundRSi:i.boundR,tempK:s,boilTempK:c,rhoSolid:l,densityKgM3:b,hasExplicitDensity:u!==null,massKg:x,massSolar:S,jeansMassKg:_,jeansMassSolar:v,jeansSupercritical:x>=_,freeFallTimeS:C,isSelfGravitatingGasCloud:p,xH:w.xH,xHe:w.xHe,xZ:w.xZ}}function s5(e,t,n=[],r=null){let i=e?.scale||[.1,.1,.1],a=Math.max(nx,(Math.abs(i[0]||0)+Math.abs(i[1]||0)+Math.abs(i[2]||0))/3),o=le(t),s=Math.max(4,Number(e?.tempK)||Number(r?.ambientTempK)||300),c=4/3*Math.PI*a*a*a,l=o5(e,t,r),u=a>=1e-6&&a<=.05,d=!(!e||e.shape!==`Sphere`&&e.shape!==`Cylinder`||e.isStatic||e.weldGroupId||l.isSelfGravitatingGasCloud),f=Array.isArray(n)&&n.some(t=>t&&t!==e&&(Number(t.tempK)||0)>=5e4),p=Array.isArray(n)&&n.some(t=>{if(!t||t===e)return!1;let n=Math.abs(Number(t.coilCurrentA)||0),r=Array.isArray(t.magnetizationT)?Math.hypot(Number(t.magnetizationT[0])||0,Number(t.magnetizationT[1])||0,Number(t.magnetizationT[2])||0):0;return n>=1e4||r>=.5}),m=!!(d&&u&&(e.continuum||o.isFusionFuel&&(f||p))),h=Number.isFinite(Number(e?.densityKgM3))&&Number(e.densityKgM3)>0?Number(e.densityKgM3):Number(t?.rhoSolid)||170;!(Number(e?.densityKgM3)>0)&&t?.species?.length===1&&t.species[0].Z<=2&&(s<=35&&t.species[0].Z===1?h=85*(o.meanIonMassAmu/1.007825):s>50&&(h=$(+o.meanIonMassAmu,1,6))),h=$(h,.5,25e3);let g=h*c,_=$(240*o.avgZ**.65/Math.sqrt(Math.max(1,o.meanIonMassAmu/2.0141)),80,640);return{isIcfTarget:m,rEffM:a,boundRSi:Math.hypot(i[0]||0,i[1]||0,i[2]||0),volM3:c,rho0KgM3:h,massKg:g,tempK:s,meanIonMassAmu:o.meanIonMassAmu,avgZ:o.avgZ,fD:o.fD,fT:o.fT,fHe3:o.fHe3,isFusionFuel:o.isFusionFuel,kappaXrayM2Kg:_}}function c5(e={}){let t=e&&typeof e==`object`&&!Array.isArray(e)?e:{},n=Array.isArray(t.parts)?t.parts.filter(e=>e&&typeof e==`object`&&!Array.isArray(e)).slice(0,384):[],r=new Set,i=n.map((e,t)=>{let n=a5(e,t),i=n.id,a=1;for(;r.has(i);)i=`${n.id.slice(0,56)}-${a}`,a+=1;return r.add(i),{...n,id:i}}),a=typeof t.environment==`string`&&Object.prototype.hasOwnProperty.call(ux,t.environment)?t.environment:`earth_lab`,o=i5(t.id,64,``),s=i5(t.name,80,``),c=fx(t.workingScaleM),l=c!==null&&c>0?ex(c):null,u=fx(t.simDtSec),d=u!==null&&u>0?$(u,1e-12,1e16):null,f=fx(t.savedAtMs),p={schema:tx,id:o||`custom-assembly`,name:s||`Untitled Assembly`,description:i5(t.description,320,``),environment:a,parts:i,eshkolClosure:function(e){if(!e||typeof e!=`object`||Array.isArray(e)||e.schema!==`ulg.workshop.eshkol-distilled-closure.v1`||!Array.isArray(e.validityBox)||e.validityBox.length<2)return null;let t=fx(e.validityBox[0]),n=fx(e.validityBox[1]);if(t===null||n===null||!(n>t)||!Array.isArray(e.coefficients)||e.coefficients.length===0||e.coefficients.length>64)return null;let r=[];for(let t=0;t<e.coefficients.length;t+=1){let n=fx(e.coefficients[t]);if(n===null)return null;r.push(n)}let i=fx(e.degree),a=fx(e.maxRelError),o=fx(e.maxAbsError);if(i===null||a===null||a<0)return null;let s=i5(e.axisName,48,`temperatureK`),c=i5(e.axisUnit,16,``),l=i5(e.observable,48,`observable`),u=i5(e.outputUnit,16,``),d=i5(e.geometryFingerprint,128,``),f=Array.isArray(e.packedGpuTable)&&e.packedGpuTable.length<=256?e.packedGpuTable.map(e=>px(e,0)):[];return Object.freeze({schema:`ulg.workshop.eshkol-distilled-closure.v1`,lawId:i5(e.lawId,128,`workshop-distilled:${l}`),sourceHash:i5(e.sourceHash,128,``),domainHash:i5(e.domainHash,128,``),invalidationKey:i5(e.invalidationKey,128,``),geometryFingerprint:d,axisName:s,axisUnit:c,observable:l,outputUnit:u,validityBox:Object.freeze([t,n]),degree:Math.max(1,Math.min(32,Math.trunc(i))),coefficients:Object.freeze(r),packedGpuTable:Object.freeze(f),maxAbsError:o===null?0:Math.max(0,o),maxRelError:Math.max(0,a),certifiedWithinTolerance:!!(e.certifiedWithinTolerance&&a<=.25),fallbackPolicy:`strict`,scientificValidation:!1,distilledAtIso:i5(e.distilledAtIso,40,``)})}(t.eshkolClosure)};return l!==null&&(p.workingScaleM=l),d!==null&&(p.simDtSec=d),f!==null&&f>0&&(p.savedAtMs=Math.trunc(f)),typeof t.floorEnabled==`boolean`&&(p.floorEnabled=t.floorEnabled),typeof t.gravityEnabled==`boolean`&&(p.gravityEnabled=t.gravityEnabled),p}var l5=Math.cos(-.45),u5=Math.sin(-.45),d5=Math.cos(.45),f5=Math.sin(.45);function p5(e,t,n=null){let r=t[0],i=t[1],a=t[2],o=e.scale,s=Math.max(Math.abs(o[0]),Math.abs(o[1]),Math.abs(o[2]),nx)>=.015,c=s?.015:nx,l=Math.max(c,o[0]),u=Math.max(c,o[1]),d=Math.max(c,o[2]),f=e.shape;if(f===`CustomMesh`&&e.customMesh)return _8(e.customMesh,[r,i,a],n);if(f===`Sphere`){let e=Math.max(c,(l+u+d)/3);return Math.hypot(r,i,a)-e}if(f===`Cylinder`||f===`Gear`){let e=.5*(l+d),t=Math.hypot(r,a)-e,n=Math.abs(i)-u;return Math.hypot(Math.max(t,0),Math.max(n,0))+Math.min(Math.max(t,n),0)}if(f===`Tube`){let t=.5*(l+d),n=t*$(e.innerRadiusRatio||.65,.15,.92),o=Math.hypot(r,a),s=Math.max(o-t,n-o),c=Math.abs(i)-u;return Math.hypot(Math.max(s,0),Math.max(c,0))+Math.min(Math.max(s,c),0)}if(f===`Torus`){let e=.5*(l+d),t=Math.max(s?.02:nx,e*.72),n=Math.max(s?.012:nx,Math.min(u,e*.28));return Math.hypot(Math.hypot(r,a)-t,i)-n}if(f===`Cone`){let e=.5*(l+d),t=2*u,n=Math.hypot(r,a),o=i-u,s=-t,c=e*e+s*s,f=$((n*e+o*s)/Math.max(1e-60,c),0,1),p=n-e*f,m=o-s*f,h=n-e*$(n/Math.max(1e-30,e),0,1),g=o+t,_=Math.min(p*p+m*m,h*h+g*g),v=Math.max(s*(n-e)-e*(o+t),-(o+t),o);return Math.sqrt(_)*(v<=0?-1:1)}if(f===`Blade`){let e=r*l5-a*u5,t=r*u5+a*l5;r=e,a=t}let p=Math.abs(r)-l,m=Math.abs(i)-u,h=Math.abs(a)-d;return Math.hypot(Math.max(p,0),Math.max(m,0),Math.max(h,0))+Math.min(Math.max(p,m,h),0)}function m5(e){let t=mx(e.rotDeg),n=gx(t),r=e.pos,i=e.scale,a=Math.max(Math.abs(i[0]),Math.abs(i[1]),Math.abs(i[2]),nx)>=.015,o=a?.015:nx,s=Math.max(o,i[0]),c=Math.max(o,i[1]),l=Math.max(o,i[2]),u=e.shape,d=[],f=null;if(u===`CustomMesh`&&e.customMesh){f=g8(e.customMesh);for(let t=0;t<e.customMesh.verts.length;t+=1)d.push([...e.customMesh.verts[t]]);for(let t=0;t<e.customMesh.faces.length;t+=1){let{center:n}=u8(e.customMesh.verts,e.customMesh.faces[t]);d.push(n)}}else if(u===`Sphere`){let e=Math.max(o,(s+c+l)/3);d.push([0,0,0],[e,0,0],[-e,0,0],[0,e,0],[0,-e,0],[0,0,e],[0,0,-e]);let t=e/Math.sqrt(3);for(let e of[-t,t])for(let n of[-t,t])for(let r of[-t,t])d.push([e,n,r])}else if(u===`Tube`){let t=.5*(s+l),n=t*$(e.innerRadiusRatio||.65,.15,.92),r=.5*(t+n);for(let e of[-c,0,c])for(let i=0;i<12;i+=1){let a=i/12*Math.PI*2,o=Math.cos(a),s=Math.sin(a);d.push([t*o,e,t*s]),d.push([r*o,e,r*s]),d.push([n*o,e,n*s])}}else if(u===`Cylinder`||u===`Gear`){let e=.5*(s+l);d.push([0,0,0],[0,-c,0],[0,c,0]);for(let t of[-c,0,c])for(let n=0;n<12;n+=1){let r=n/12*Math.PI*2;d.push([e*Math.cos(r),t,e*Math.sin(r)])}}else if(u===`Cone`){let e=.5*(s+l);d.push([0,c,0],[0,-c,0],[0,0,0]);for(let t=0;t<12;t+=1){let n=t/12*Math.PI*2,r=Math.cos(n),i=Math.sin(n);d.push([e*r,-c,e*i],[.5*e*r,0,.5*e*i])}}else if(u===`Torus`){let e=.5*(s+l),t=Math.max(a?.02:nx,e*.72),n=Math.max(a?.012:nx,Math.min(c,e*.28));for(let e=0;e<16;e+=1){let r=e/16*Math.PI*2,i=Math.cos(r),a=Math.sin(r);d.push([t*i,0,t*a],[(t+n)*i,0,(t+n)*a],[(t-n)*i,0,(t-n)*a],[t*i,n,t*a],[t*i,-n,t*a])}}else for(let e of[-1,0,1])for(let t of[-1,0,1])for(let n of[-1,0,1]){let r=e*s,i=t*c,a=n*l;if(u===`Blade`){let e=r*d5-a*f5,t=r*f5+a*d5;r=e,a=t}d.push([r,i,a])}let p=1/0,m=1/0,h=1/0,g=-1/0,_=-1/0,v=-1/0,y=Array(d.length);for(let e=0;e<d.length;e+=1){let n=e5(t,d[e]),i=n[0]+r[0],a=n[1]+r[1],o=n[2]+r[2];y[e]=[i,a,o],i<p&&(p=i),i>g&&(g=i),a<m&&(m=a),a>_&&(_=a),o<h&&(h=o),o>v&&(v=o)}return{part:e,pos:r,invQ:n,customSdfCache:f,worldPts:y,min:[p,m,h],max:[g,_,v]}}function h5(e,t){let n=[t[0]-e.pos[0],t[1]-e.pos[1],t[2]-e.pos[2]];return p5(e.part,e5(e.invQ,n),e.customSdfCache)}function g5(e,t,n=.0015,r=null,i=null){let a=r||m5(e),o=i||m5(t),s=Math.max(0,a.min[0]-o.max[0],o.min[0]-a.max[0]),c=Math.max(0,a.min[1]-o.max[1],o.min[1]-a.max[1]),l=Math.max(0,a.min[2]-o.max[2],o.min[2]-a.max[2]);if(s*s+c*c+l*l>n*n)return!1;for(let e=0;e<a.worldPts.length;e+=1)if(h5(o,a.worldPts[e])<=n)return!0;for(let e=0;e<o.worldPts.length;e+=1)if(h5(a,o.worldPts[e])<=n)return!0;let u=.5*n,d=Math.max(a.min[0],o.min[0])-u,f=Math.min(a.max[0],o.max[0])+u,p=Math.max(a.min[1],o.min[1])-u,m=Math.min(a.max[1],o.max[1])+u,h=Math.max(a.min[2],o.min[2])-u,g=Math.min(a.max[2],o.max[2])+u;if(d<=f&&p<=m&&h<=g)for(let e=0;e<3;e+=1){let t=d+(f-d)*(e*.5);for(let e=0;e<3;e+=1){let n=p+(m-p)*(e*.5);for(let e=0;e<3;e+=1){let r=[t,n,h+(g-h)*(e*.5)];if(h5(a,r)<=u&&h5(o,r)<=u)return!0}}}return!1}function _5(e=[],t=.0015){let n=Array.isArray(e)?e:[],r=n.map(e=>m5(a5(e))),i=new Map,a=[];for(let e=0;e<n.length;e+=1){let t=r[e].part;if(t.weldGroupId){let n=i.get(t.weldGroupId);n||(n={weldGroupId:t.weldGroupId,partIndices:[]},i.set(t.weldGroupId,n),a.push({kind:`weld`,bucket:n})),n.partIndices.push(e)}else a.push({kind:`single`,partIndex:e,key:t.id})}let o=[],s=[];for(let e of a){if(e.kind===`single`){o.push({key:e.key,weldGroupId:null,partIndices:[e.partIndex]});continue}let{weldGroupId:n,partIndices:i}=e.bucket;if(i.length<=1){o.push({key:n,weldGroupId:n,partIndices:[...i]});continue}let a=new Uint8Array(i.length),c=[];for(let e=0;e<i.length;e+=1){if(a[e])continue;a[e]=1;let n=[e],o=[];for(;n.length>0;){let e=i[n.shift()];o.push(e);for(let o=0;o<i.length;o+=1){if(a[o])continue;let s=i[o],c=t;if(t===.0015){let t=Math.max(r[e].part.scale[0],r[e].part.scale[1],r[e].part.scale[2]),n=Math.max(r[s].part.scale[0],r[s].part.scale[1],r[s].part.scale[2]),i=Math.min(t,n);(i<.005||i>6)&&(c=Math.max(nx,i*.015))}g5(r[e].part,r[s].part,c,r[e],r[s])&&(a[o]=1,n.push(o))}}c.push(o)}if(c.length===1)o.push({key:n,weldGroupId:n,partIndices:c[0]});else{s.push({weldGroupId:n,componentCount:c.length,components:c.map(e=>e.map(e=>r[e].part.id))});for(let e=0;e<c.length;e+=1)o.push({key:`${n}#${e}`,weldGroupId:n,partIndices:c[e]})}}return{groups:o,disconnectedWeldSplits:s,probes:r}}function e7(e){let t=Math.max(nx,Math.abs(e.scale?.[0]||0),Math.abs(e.scale?.[1]||0),Math.abs(e.scale?.[2]||0));return Math.max(-64,Math.min(96,Math.round(Math.log2(t/.14))))}function t7(e,t){return!e||t===1?e:{...e,verts:e.verts.map(e=>[e[0]*t,e[1]*t,e[2]*t]),virtualMirrorPlane:e.virtualMirrorPlane?{normal:[...e.virtualMirrorPlane.normal],d:e.virtualMirrorPlane.d*t}:null}}function n7(e=[],t=null,n=[0,0,0],{excludeOrigIndices:r=null,liveBodiesByOrigIdx:i=null}={}){let a=[],o=4*Math.PI*1e-7,s=0,c=0,l=0,u=0,d=0,f=0,p=0;for(let m=0;m<e.length;m+=1){if(r&&r.has(m))continue;let h=e[m];if(!h)continue;let g=i?i.get(m):null,_=!!(g&&Number(g.tempK)>=1e5);if(g&&(g.outsideActiveChart||!_&&Number.isFinite(g.intactFrac)&&g.intactFrac<.05))continue;let v=de(h.material,h.isotope,h.polytopeId||null),y=t?.materials?t.materials[t.keyToIndex.get(v)??0]:null,b=g?.pos||h.pos||[0,0,0],x=g?.quat||mx(h.rotDeg||[0,0,0]),S=h.scale||[.001,.001,.001],C=Math.abs(S[0]||0),w=Math.abs(S[1]||0),T=Math.abs(S[2]||0),E=8*(C*w+w*T+T*C);if(h.shape===`Sphere`){let e=(C+w+T)/3;E=4*Math.PI*e*e}else if(h.shape===`Cylinder`||h.shape===`Gear`){let e=.5*(C+T);E=2*Math.PI*e*e+4*Math.PI*e*w}else if(h.shape===`Tube`){let e=.5*(C+T),t=e*$(h.innerRadiusRatio||.65,.15,.92);E=4*Math.PI*(e+t)*w+2*Math.PI*Math.max(0,e*e-t*t)}else if(h.shape===`Torus`){let e=.5*(C+T),t=e*.72,n=Math.min(w,e*.28);E=4*Math.PI*Math.PI*t*n}let D=y?.f0Rgb?(y.f0Rgb[0]+y.f0Rgb[1]+y.f0Rgb[2])/3:.2,O=Math.max(4,Number(g?.tempK??h.tempK)||300),k=$(1-D*.75,.22,.96),A=O>=5e4?Math.max(.85,k):k,j=Math.max(1e-12,E);if(h.shape===`Tube`||h.shape===`Torus`){let e=.5*(C+T),t=h.shape===`Torus`?Math.max(0,e*.44):e*$(h.innerRadiusRatio||.65,.15,.92),n=.5*(e+t),r=j*.25,i=Math.max(1e-6,Math.hypot(Math.max(1e-6,e-t)*.5,w)*.8),o=[[n,0,0],[-n,0,0],[0,0,n],[0,0,-n]];for(let e=0;e<o.length;e+=1){let t=e5(x,o[e]);a.push(Object.freeze({origPartIndex:m,posSi:Object.freeze([b[0]+t[0],b[1]+t[1],b[2]+t[2]]),radiusM:i,areaM2:r,tempK:O,emissivity:A}))}}else a.push(Object.freeze({origPartIndex:m,posSi:Object.freeze([b[0],b[1],b[2]]),radiusM:Math.max(1e-6,Math.hypot(C,w,T)*.6),areaM2:j,tempK:O,emissivity:A}));let M=n[0]-(Number(b[0])||0),N=n[1]-(Number(b[1])||0),P=n[2]-(Number(b[2])||0),F=Math.hypot(M,N,P),I=Number(h.coilCurrentA)||0;if(Math.abs(I)>1&&(y?.sigmaSPerM||0)>1){let e=Number(y?.tcScK)||0,t=I*(e>1?O<e?1:.02:1),n=e5(x,[0,1,0]),r=Math.max(1e-6,.5*(C+T)),i=h.shape===`Torus`?r*.44:h.shape===`Tube`?r*$(h.innerRadiusRatio||.65,.15,.92):0,a=Math.max(1e-6,h.shape===`Tube`||h.shape===`Torus`?.5*(r+i):r),m=M*n[0]+N*n[1]+P*n[2],g=Math.max(0,F*F-m*m),_=(a*a+m*m+.5*g)**1.5,v=o*t*a*a/Math.max(1e-24,2*_);s+=n[0]*v,c+=n[1]*v,l+=n[2]*v;let b=a/Math.max(a,Math.hypot(a,F)),S=Math.abs(t)*b;u+=S,d+=n[0]*S,f+=n[1]*S,p+=n[2]*S}let L=Array.isArray(h.magnetizationT)?h.magnetizationT:[0,0,0],ee=Math.hypot(L[0]||0,L[1]||0,L[2]||0);if(ee>1e-4&&(y?.mSatT||0)>.05){let e=Number(y?.curieTK)||0;if(e>1&&O<e){let t=Math.sqrt(Math.max(0,1-O/e*(O/e))),n=Math.min(1,(y.mSatT||1)/ee)*t,r=e5(x,[L[0]*n,L[1]*n,L[2]*n]),i=Math.max(1e-6,Math.hypot(C,w,T));if(F<=i*1.15)s+=.667*r[0],c+=.667*r[1],l+=.667*r[2];else{let e=Math.max(1e-18,8*C*w*T),t=Math.max(i,F),n=M/t,a=N/t,o=P/t,u=r[0]*n+r[1]*a+r[2]*o,d=e/(4*Math.PI*t*t*t);s+=d*(3*u*n-r[0]),c+=d*(3*u*a-r[1]),l+=d*(3*u*o-r[2])}}}}let m=0;for(let e=0;e<a.length;e+=1)a[e].tempK>m&&(m=a[e].tempK);let h=Math.hypot(s,c,l),g=Math.hypot(d,f,p),_=g>1e-6?[d/g,f/g,p/g]:h>1e-6?[s/h,c/h,l/h]:[0,1,0],v=h>=.05||u>=1e4,y=Object.freeze({bExtT:Object.freeze([$(s,-2e3,2e3),$(c,-2e3,2e3),$(l,-2e3,2e3)]),bExtMagT:$(h,0,2e3),pinchCurrentA:$(u,0,5e7),pinchAxis:Object.freeze(_),hasExternalEm:v});return{emittersSi:a,maxEmitterTempK:m,externalEm:y}}function r7(e,{gridDims:t=[24,18,24],domainPaddingM:n=.55}={}){let r=c5(e),i=dx(r),a=r.parts.map(e=>de(e.material,e.isotope,e.polytopeId||null)),o=oe(a),s=function(e){let t=Array.isArray(e?.parts)?e.parts:[],n=e?.workingScaleM!=null&&Number.isFinite(e.workingScaleM)&&e.workingScaleM>0?ex(e.workingScaleM):null,r=!0,i=!0,a=!0,o=!1,s=1/0,c=-1/0,l=Array(t.length);for(let e=0;e<t.length;e+=1){let n=t[e],u=Math.max(nx,Math.abs(n.scale?.[0]||0),Math.abs(n.scale?.[1]||0),Math.abs(n.scale?.[2]||0));(u<.005||u>6)&&(r=!1);let d=Math.max(Math.abs(n.pos?.[0]||0),Math.abs(n.pos?.[1]||0),Math.abs(n.pos?.[2]||0));(d>24||(n.pos?.[1]||0)<-.5)&&(i=!1);let f=n.isStatic?2e3:96;(u<.005||u>f||d>12e3||(n.pos?.[1]||0)<-.5)&&(a=!1);let p=e7(n);l[e]=p,p>=-2&&p<=2&&d<=12e3&&(o=!0),p<s&&(s=p),p>c&&(c=p)}let u=n===null||n>=.1&&n<=10,d=t.length>0?r&&i||a&&o:u,f=0;if(!d){if(t.length>0){let e=[...l].sort((e,t)=>e-t);f=e[Math.floor(e.length/2)]}else n!==null&&(f=Math.max(-64,Math.min(96,Math.round(Math.log2(n)))))}let p=f===0?1:2**f,m=f===0?1:p<=1?Math.sqrt(p):Math.min(Math.sqrt(p),1e8),h=p/m,g=p*p*p,_=g*h*h,v=[0,0,0];if(!d&&t.length>0){let e=1/0,n=-1/0,r=1/0,i=-1/0,a=1/0,o=-1/0,s=0;for(let c=0;c<t.length;c+=1){if(Math.abs(l[c]-f)>12)continue;let u=t[c],d=Math.hypot(u.scale[0],u.scale[1],u.scale[2]);e=Math.min(e,u.pos[0]-d),n=Math.max(n,u.pos[0]+d),r=Math.min(r,u.pos[1]-d),i=Math.max(i,u.pos[1]+d),a=Math.min(a,u.pos[2]-d),o=Math.max(o,u.pos[2]+d),s+=1}if(s===0){let s=t[0];e=n=s.pos[0],r=i=s.pos[1],a=o=s.pos[2]}let c=.5*(e+n),u=.5*(a+o);v=[c,r>=-2*p&&i<=32*p?0:Math.floor(r/p)*p,u]}let y=Math.max(-7,-64-f),b=Math.min(8,y+15,96-f),x=dt({referenceSpacingM:.14,rootGlobalBaseLevel:f,rootLocalMinLevel:y,rootLocalMaxLevel:Math.max(y,b),maxActiveCharts:64,minIdleEpochsBeforeRetire:16}),S=new Map,C=Array(t.length);for(let e=0;e<t.length;e+=1){let t=l[e],n=x.ensureChartForScaleLevel({targetGlobalLevel:t,localSpanLevels:16,label:`workshop-L${t}`});C[e]=n.chartId,S.set(n.chartId,(S.get(n.chartId)||0)+1)}if(t.length===0)x.setChartOccupancy(0,1);else for(let[e,t]of S.entries())x.setChartOccupancy(e,t);let w=x.snapshotAtlas(),T=nt(w),E=it(v[0]),D=it(v[1]),O=it(v[2]),k=Number.isFinite(s)?s:f,A=Number.isFinite(c)?c:f,j=Math.max(0,(A-k)*Math.LOG10E*Math.LN2),M=f>=10?ax*m*m:0,N=(0-v[1])/p;return{globalBaseLevel:f,chartScaleM:p,chartOriginM:v,chartOriginHi:[E[0],D[0],O[0]],chartOriginLo:[E[1],D[1],O[1]],timeScaleS:m,velocityScaleMS:h,massScaleKg:g,energyScaleJ:_,selfGravityGChart:M,floorYChart:N,isIdentityChart:d,minPartLevel:k,maxPartLevel:A,spanOrdersOfMagnitude:Number(j.toFixed(2)),activeChartCount:w.chartCount,partLevels:l,partChartIds:C,scaleAtlas:w,packedScaleCharts:T}}(r),{globalBaseLevel:c,chartScaleM:l,chartOriginM:u,timeScaleS:d,isIdentityChart:f,partLevels:p,partChartIds:m,scaleAtlas:h,packedScaleCharts:g}=s,_=1/l,v=d/l,y=[],b=[],x=[],S=[],C=[],w=[];for(let e=0;e<r.parts.length;e+=1){let t=r.parts[e],n=p[e],a=!f&&Math.abs(n-c)>12,s=de(t.material,t.isotope,t.polytopeId||null),l=o.keyToIndex.get(s)??0,h=o.materials[l],g=o5(t,h,i);if(g.isSelfGravitatingGasCloud&&!a){S.push({...t,origPartIndex:e,shapeId:sx[t.shape]??2,matIdx:l,scaleLevel:n,chartId:m[e],densityKgM3:g.densityKgM3,massKg:g.massKg,massSolar:g.massSolar,jeansMassKg:g.jeansMassKg,jeansMassSolar:g.jeansMassSolar,jeansSupercritical:g.jeansSupercritical,freeFallTimeS:g.freeFallTimeS,rEffM:g.rEffM,boundRSi:g.boundRSi,xH:g.xH,xHe:g.xHe,xZ:g.xZ});continue}let T=s5(t,h,r.parts,i);if(T.isIcfTarget&&!a){C.push({...t,origPartIndex:e,shapeId:sx[t.shape]??2,matIdx:l,scaleLevel:n,chartId:m[e],densityKgM3:T.rho0KgM3,massKg:T.massKg,rEffM:T.rEffM,boundRSi:T.boundRSi,meanIonMassAmu:T.meanIonMassAmu,avgZ:T.avgZ,fD:T.fD,fT:T.fT,fHe3:T.fHe3,isFusionFuel:T.isFusionFuel,kappaXrayM2Kg:T.kappaXrayM2Kg});continue}!a&&(t.shape===`Sphere`||t.shape===`Cylinder`)&&!t.isStatic&&!t.weldGroupId&&!g.isSelfGravitatingGasCloud&&T.rEffM>=1e-6&&T.rEffM<=.05&&(T.isFusionFuel||t.continuum)&&w.push(Object.freeze({origPartIndex:e,matIdx:l,pos:Object.freeze([...t.pos]),rEffM:T.rEffM,rho0KgM3:T.rho0KgM3,massKg:T.massKg,tempK:T.tempK,meanIonMassAmu:T.meanIonMassAmu,avgZ:T.avgZ,fD:T.fD,fT:T.fT,fHe3:T.fHe3,isFusionFuel:T.isFusionFuel,kappaXrayM2Kg:T.kappaXrayM2Kg}));let E=t;if(!f){let e=a?[.14,.14,.14]:[$(t.scale[0]*_,1e-4,2048),$(t.scale[1]*_,1e-4,2048),$(t.scale[2]*_,1e-4,2048)],n=a?[0,-1e5,0]:[$((t.pos[0]-u[0])*_,-4096,4096),$((t.pos[1]-u[1])*_,-4096,4096),$((t.pos[2]-u[2])*_,-4096,4096)];E={...t,pos:n,scale:e,customMesh:!a&&t.customMesh?t7(t.customMesh,_):null,isStatic:a?!0:t.isStatic,initVel:a?[0,0,0]:[$(t.initVel[0]*v,-5e6,5e6),$(t.initVel[1]*v,-5e6,5e6),$(t.initVel[2]*v,-5e6,5e6)],initAngVel:a?[0,0,0]:[$(t.initAngVel[0]*d,-80,80),$(t.initAngVel[1]*d,-80,80),$(t.initAngVel[2]*d,-80,80)]}}E.continuum&&!a?x.push({...E,matIdx:l}):(y.push(E),b.push({origPartIndex:e,posSi:[...t.pos],scaleSi:[...t.scale],scaleLevel:n,chartId:m[e],outsideActiveChart:a}))}let{groups:T,disconnectedWeldSplits:E}=_5(y,.0015);if(T.length>96)throw RangeError(`Assembly exceeds 96 rigid body limit (${T.length} physical bodies)`);let D=[],O=[],k=1/0,A=0,j=1/0,M=1/0,N=-1/0,P=1.6,F=-1/0,I=1/0,L=1/0,ee=1/0,R=-1/0,z=1.6,B=-1/0;for(let e=0;e<x.length;e+=1){let t=x[e],n=Math.hypot(t.scale[0],t.scale[1],t.scale[2]);k=Math.min(k,t.pos[0]-n),N=Math.max(N,t.pos[0]+n),M=Math.min(M,t.pos[1]-n),A=Math.min(A,Math.max(0,t.pos[1]-n)),P=Math.max(P,t.pos[1]+n),j=Math.min(j,t.pos[2]-n),F=Math.max(F,t.pos[2]+n)}let V=!1,te=!1,H=!1,ne=!1,re=!1,ie=!1,ae=1/0,U=-1/0;for(let e=0;e<T.length;e+=1){let t=T[e],n=t.partIndices.map(e=>{let t=y[e],n=b[e],r=de(t.material,t.isotope,t.polytopeId||null),i=o.keyToIndex.get(r)??0,a=o.materials[i],s=r5(t,t.densityKgM3!=null&&t.densityKgM3>0?t.densityKgM3:a.rhoSolid),c=mx(t.rotDeg);return{partIndex:e,origPartIndex:n.origPartIndex,meta:n,part:t,matIdx:i,mat:a,geom:s,qWorld:c}}),a=n.every(e=>e.meta.outsideActiveChart),s=a||n.some(e=>e.part.isStatic),c=0,d=0,p=0,m=0,h=0,g=0,_=0,v=0,x=0,S=0,C=0;for(let e of n){let t=e.geom.comLocal?e5(e.qWorld,e.geom.comLocal):[0,0,0];e.posCm=[e.part.pos[0]+t[0],e.part.pos[1]+t[1],e.part.pos[2]+t[2]],c+=e.geom.mass,d+=e.geom.mass*e.posCm[0],p+=e.geom.mass*e.posCm[1],m+=e.geom.mass*e.posCm[2],h+=e.geom.mass*e.part.tempK,g+=e.geom.mass*e.part.initVel[0],_+=e.geom.mass*e.part.initVel[1],v+=e.geom.mass*e.part.initVel[2],x+=e.geom.mass*e.part.initAngVel[0],S+=e.geom.mass*e.part.initAngVel[1],C+=e.geom.mass*e.part.initAngVel[2];let n=Math.hypot(e.part.magnetizationT[0],e.part.magnetizationT[1],e.part.magnetizationT[2]);(e.mat.nuclear.macroSigF2>1e-4||e.mat.nuclear.macroSigF1>1e-4)&&(V=!0),(e.mat.isElectrolyte||e.mat.mSatT>.05&&n>1e-4||Math.abs(e.part.coilCurrentA)>1)&&(te=!0),!e.mat.isElectrolyte&&e.mat.sigmaSPerM>10&&(e.part.tempK<ae&&(ae=e.part.tempK),e.part.tempK>U&&(U=e.part.tempK)),e.part.cavityFill===`h2o`&&(ie=H=!0),e.part.cavityFill===`fuel_air`&&(re=H=!0),e.part.cavityFill===`dt_plasma`&&(ne=te=!0)}let w=c>0?1/c:0;d*=w,p*=w,m*=w,h*=w,g*=w,_*=w,v*=w,x*=w,S*=w,C*=w;let E=[0,Math.sin(-.225),0,Math.cos(-.225)],A=[0,0,0,0,0,0,0,0,0],oe=!1;for(let e of n){let t=e.part.shape===`Blade`?_x(hx(e.qWorld,E)):e.qWorld;e.qInertia=t;let n=t5(t);if(e.geom.inertiaTensor3x3){oe=!0;let t=e.geom.inertiaTensor3x3,r=[0,0,0,0,0,0,0,0,0];for(let e=0;e<3;e+=1)for(let i=0;i<3;i+=1)r[e*3+i]=n[e*3+0]*t[0+i]+n[e*3+1]*t[3+i]+n[e*3+2]*t[6+i];for(let e=0;e<3;e+=1)for(let t=0;t<3;t+=1)A[e*3+t]+=r[e*3+0]*n[t*3+0]+r[e*3+1]*n[t*3+1]+r[e*3+2]*n[t*3+2]}else{let[t,r,i]=e.geom.inertiaLocal;for(let e=0;e<3;e+=1)for(let a=0;a<3;a+=1)A[e*3+a]+=n[e*3+0]*t*n[a*3+0]+n[e*3+1]*r*n[a*3+1]+n[e*3+2]*i*n[a*3+2]}let r=e.posCm[0]-d,i=e.posCm[1]-p,a=e.posCm[2]-m,o=r*r+i*i+a*a;A[0]+=e.geom.mass*(o-r*r),A[1]+=e.geom.mass*(-r*i),A[2]+=e.geom.mass*(-r*a),A[3]+=e.geom.mass*(-i*r),A[4]+=e.geom.mass*(o-i*i),A[5]+=e.geom.mass*(-i*a),A[6]+=e.geom.mass*(-a*r),A[7]+=e.geom.mass*(-a*i),A[8]+=e.geom.mass*(o-a*a)}let{diag:W,quat:G}=n.length===1&&!oe?{diag:n[0].geom.inertiaLocal,quat:n[0].qInertia}:n5(A),K=gx(G),q=O.length,se=.05;for(let t of n){let n=e5(K,[t.part.pos[0]-d,t.part.pos[1]-p,t.part.pos[2]-m]),a=_x(hx(K,t.qWorld)),s=Math.hypot(n[0],n[1],n[2])+t.geom.boundR;s>se&&(se=s),t.meta.outsideActiveChart||(k=Math.min(k,t.part.pos[0]-t.geom.boundR),N=Math.max(N,t.part.pos[0]+t.geom.boundR),M=Math.min(M,t.part.pos[1]-t.geom.boundR),P=Math.max(P,t.part.pos[1]+t.geom.boundR),j=Math.min(j,t.part.pos[2]-t.geom.boundR),F=Math.max(F,t.part.pos[2]+t.geom.boundR));let c=le(t.mat),u=!!((c.isFusionFuel||c.isTritiumBreeder)&&r.parts.some(e=>{if(!e||e===t.part)return!1;let n=de(e.material,e.isotope,e.polytopeId||null),r=o.materials[o.keyToIndex.get(n)??0];if(!((r?.nuclear?.macroSigF1||0)>1e-4||(r?.nuclear?.macroSigF2||0)>1e-4||e.cavityFill===`dt_plasma`||Math.abs(Number(e.coilCurrentA)||0)>1||Math.abs((Number(e.tempK)||0)-i.ambientTempK)>1e3))return!1;let a=Array.isArray(t.meta?.posSi)?t.meta.posSi:t.part.pos,s=(a[0]||0)-(e.pos?.[0]||0),c=(a[1]||0)-(e.pos?.[1]||0),u=(a[2]||0)-(e.pos?.[2]||0);return Math.hypot(s,c,u)<=4*l}));!t.meta.outsideActiveChart&&(t.mat.nuclear.macroSigF2>1e-4||t.mat.nuclear.macroSigF1>1e-4||t.part.cavityFill!==`none`||t.mat.isElectrolyte||t.mat.mSatT>.05&&Math.hypot(t.part.magnetizationT[0],t.part.magnetizationT[1],t.part.magnetizationT[2])>1e-4||Math.abs(t.part.coilCurrentA)>1||Math.abs(t.part.tempK-i.ambientTempK)>25||u)&&(I=Math.min(I,t.part.pos[0]-t.geom.boundR),R=Math.max(R,t.part.pos[0]+t.geom.boundR),L=Math.min(L,t.part.pos[1]-t.geom.boundR),z=Math.max(z,t.part.pos[1]+t.geom.boundR),ee=Math.min(ee,t.part.pos[2]-t.geom.boundR),B=Math.max(B,t.part.pos[2]+t.geom.boundR));let f=t.part.magnetizationT,h=Math.hypot(f[0],f[1],f[2]),g=t.mat.mSatT>1e-4&&h>1e-6?Math.min(h,t.mat.mSatT)/h:0,_=[f[0]*g,f[1]*g,f[2]*g],v=e5(gx(t.qWorld),_);O.push({partIndex:t.partIndex,origPartIndex:t.origPartIndex,partId:t.part.id,bodyIdx:e,shapeId:sx[t.part.shape]??0,customMesh:t.part.customMesh||null,matIdx:t.matIdx,localPos:n,localQuat:a,scale:[...t.part.scale],scaleSi:[...t.meta.scaleSi],scaleLevel:t.meta.scaleLevel,chartId:t.meta.chartId,outsideActiveChart:t.meta.outsideActiveChart,innerRadiusRatio:t.part.innerRadiusRatio,teeth:t.part.teeth,cavityFillId:lx[t.part.cavityFill]??0,magLocal:v,coilCurrentA:t.part.coilCurrentA,tempK:t.part.tempK})}let ce=e5(K,[x,S,C]),J=e5(G,[W[0]*ce[0],W[1]*ce[1],W[2]*ce[2]]),ue=a?[...n[0].meta.posSi]:[u[0]+d*l,u[1]+p*l,u[2]+m*l];D.push({bodyIdx:e,key:t.key,isStatic:s,outsideActiveChart:a,scaleLevel:n[0].meta.scaleLevel,chartId:n[0].meta.chartId,pos:[d,p,m],posSi:ue,quat:G,mass:s?0:c,initMass:c,linMom:s?[0,0,0]:[c*g,c*_,c*v],angMom:s?[0,0,0]:J,inertiaPrin:(()=>{let e=f?1e-5:Math.max(1e-24,c*se*se*1e-4);return[Math.max(e,W[0]),Math.max(e,W[1]),Math.max(e,W[2])]})(),boundR:se,boundRSi:a?Math.hypot(n[0].meta.scaleSi[0],n[0].meta.scaleSi[1],n[0].meta.scaleSi[2]):se*l,subOff:q,subCnt:n.length,primaryMatIdx:n[0].matIdx,avgTempK:h})}let W=D.length,G=O.length,K=new Float32Array(Math.max(1,W)*32);for(let e=0;e<W;e+=1){let t=D[e],n=e*32;K[n+0]=t.pos[0],K[n+1]=t.pos[1],K[n+2]=t.pos[2],K[n+3]=t.mass,K[n+4]=t.quat[0],K[n+5]=t.quat[1],K[n+6]=t.quat[2],K[n+7]=t.quat[3];let r=i.ambientPressurePa<10;K[n+8]=t.linMom[0],K[n+9]=t.linMom[1],K[n+10]=t.linMom[2],K[n+11]=r?0:.015,K[n+12]=t.angMom[0],K[n+13]=t.angMom[1],K[n+14]=t.angMom[2],K[n+15]=r?0:.012,K[n+16]=t.inertiaPrin[0],K[n+17]=t.inertiaPrin[1],K[n+18]=t.inertiaPrin[2],K[n+19]=t.boundR,K[n+20]=t.subOff,K[n+21]=t.subCnt,K[n+22]=t.primaryMatIdx,K[n+23]=+!!t.isStatic,K[n+24]=t.avgTempK,K[n+25]=+!t.outsideActiveChart,K[n+26]=t.initMass,K[n+27]=0,K[n+28]=0,K[n+29]=0,K[n+30]=0,K[n+31]=0}let q=new Float32Array(Math.max(1,G)*24);for(let e=0;e<G;e+=1){let t=O[e],n=e*24;q[n+0]=t.localPos[0],q[n+1]=t.localPos[1],q[n+2]=t.localPos[2],q[n+3]=t.shapeId,q[n+4]=t.localQuat[0],q[n+5]=t.localQuat[1],q[n+6]=t.localQuat[2],q[n+7]=t.localQuat[3],q[n+8]=t.scale[0],q[n+9]=t.scale[1],q[n+10]=t.scale[2],q[n+11]=t.innerRadiusRatio,q[n+12]=t.bodyIdx,q[n+13]=t.matIdx,q[n+14]=t.teeth,q[n+15]=t.cavityFillId,q[n+16]=t.magLocal[0],q[n+17]=t.magLocal[1],q[n+18]=t.magLocal[2],q[n+19]=t.coilCurrentA,q[n+20]=t.tempK,q[n+21]=D[t.bodyIdx]?.avgTempK??t.tempK,q[n+22]=0,q[n+23]=0}Number.isFinite(k)||(k=-1.2,N=1.2,j=-1.2,F=1.2,P=1.8);let se=!i.floorEnabled,ce=se?Math.floor(Math.min(0,(Number.isFinite(M)?M:0)-n)*2)*.5:0,J=Math.ceil(Math.max(2.2,N-k+2*n)*2)*.5,ue=Math.ceil(Math.max(1.8,P-ce+n)*2)*.5,fe=Math.ceil(Math.max(2.2,F-j+2*n)*2)*.5,pe=.5*(k+N),me=.5*(j+F),he=[pe-.5*J-.25,ce,me-.5*fe],Y=[pe+.5*J+.75,ce+ue,me+.5*fe],ge=Number.isFinite(I)?R-I+2*n:1/0,_e=Number.isFinite(L)?z-L+2*n:1/0,et=Number.isFinite(ee)?B-ee+2*n:1/0,tt=!!(Number.isFinite(I)&&(J>4&&ge<J-.5||ue>4&&_e<ue-.5||fe>4&&et<fe-.5)),rt=tt?I-.52:k,at=tt?R+.52:N,ot=tt?ee-.52:j,st=tt?B+.52:F,ct=Number.isFinite(L)&&L-.55>ce+.5,lt=tt||ct?se?Math.floor((L-.55)*2)*.5:Math.max(ce,Math.floor((L-.55)*2)*.5):ce,X=tt||ct?Math.max(lt+1.6,z+.25):P,ut=Math.ceil(Math.max(2.2,at-rt+2*n)*2)*.5,ft=Math.ceil(Math.max(1.8,X-lt+n)*2)*.5,pt=Math.ceil(Math.max(2.2,st-ot+2*n)*2)*.5,mt=.5*(rt+at),ht=.5*(ot+st),gt=[mt-.5*ut-.25,lt,ht-.5*pt],_t=[mt+.5*ut+.75,lt+ft,ht+.5*pt],en=ie?0:+!!re;Number.isFinite(ae)&&Number.isFinite(U)&&U-ae>10&&(te=!0);let tn=[u[0]+gt[0]*l,u[1]+gt[1]*l,u[2]+gt[2]*l],nn=[u[0]+_t[0]*l,u[1]+_t[1]*l,u[2]+_t[2]*l],rn=Object.freeze({globalBaseLevel:c,chartScaleM:l,chartOriginM:Object.freeze([...u]),chartOriginHi:Object.freeze([...s.chartOriginHi]),chartOriginLo:Object.freeze([...s.chartOriginLo]),timeScaleS:d,velocityScaleMS:s.velocityScaleMS,massScaleKg:s.massScaleKg,energyScaleJ:s.energyScaleJ,selfGravityGChart:s.selfGravityGChart,floorYChart:s.floorYChart,isIdentityChart:f,minPartLevel:s.minPartLevel,maxPartLevel:s.maxPartLevel,spanOrdersOfMagnitude:s.spanOrdersOfMagnitude,activeChartCount:s.activeChartCount}),an=null;if(S.length>0){let e=0,t=0,n=0,r=0,i=0,a=0,o=0,s=0,c=0;for(let l of S){let u=Math.max(1e-30,l.massKg);e+=u,t+=4/3*Math.PI*l.rEffM*l.rEffM*l.rEffM,n+=u*l.pos[0],r+=u*l.pos[1],i+=u*l.pos[2],a+=u*l.xH,o+=u*l.xHe,s+=u*l.xZ,c+=u*l.tempK}let l=1/Math.max(1e-30,e),u=[n*l,r*l,i*l],d=0;for(let e of S){let t=Math.hypot(e.pos[0]-u[0],e.pos[1]-u[1],e.pos[2]-u[2])+e.boundRSi;t>d&&(d=t)}d=Math.max(1e7,d);let f=e/Math.max(1e-30,t),p=Math.sqrt(3*Math.PI/(32*ax*Math.max(1e-30,f))),m=e/ox,h=d/8.8,g=a*l,_=o*l,v=Math.max(0,1-g-_),y=`stellar-hydro`,b=null;if(d>=5e22)y=`cosmology-treepm`;else if(d>=5e18)y=`galactic-pm`;else if(d>=1e10&&d<=5e14&&S.length>=2){let e=S.find(e=>e.xH+e.xHe>=.5&&e.shape===`Sphere`),t=S.filter(t=>t!==e&&(t.xZ>=.15||t.shape===`Torus`||t.shape===`Cylinder`));if(e&&t.length>=1){y=`protoplanetary-disk`;let n=0x22d4ba5a6c,r=1/0,i=0;for(let e of t){let t=Math.max(e.scale[0],e.scale[2]),n=e.shape===`Torus`?t*.44:t*.25;n<r&&(r=n),t>i&&(i=t)}let a=Math.max(.15,Math.min(8,e.massSolar||1)),o=Math.max(.05,Math.min(40,a**3.2*(Math.max(2500,e.tempK)/5778)**.5));b=Object.freeze({starMassSolar:a,starTempK:e.tempK,starLuminositySolar:o,rMinAu:Math.max(.15,Math.min(2,(Number.isFinite(r)?r:.6*n)/n)),rMaxAu:Math.max(3.5,Math.min(40,Math.max(i,4*n)/n)),snowLineTempK:170})}}let x=0;for(let e of S){let t=Math.max(Math.abs(e.scale?.[0]||0),Math.abs(e.scale?.[1]||0),Math.abs(e.scale?.[2]||0));t>x&&(x=t)}let C=Math.max(10,Math.min(2e3,2*Math.max(x,d/Math.sqrt(3))/3085677581491367e7));an=Object.freeze({partCount:S.length,astroRegime:y,totalMassKg:e,totalMassSolar:m,comSiM:Object.freeze(u),boundingRadiusM:d,meanRhoKgM3:f,log10MeanRho:Math.log10(Math.max(1e-30,f)),freeFallTimeS:p,hydroOriginM:Object.freeze([...u]),hydroScaleM:h,boxLengthMpc:C,protoDiskMeta:b,meanXH:g,meanXHe:_,meanXZ:v,meanTempK:c*l})}let on=null;if(C.length>0){let e=0,t=0,n=0,i=0,a=0,s=0,c=0,l=0,u=0,d=0,f=0;for(let r of C){let o=Math.max(1e-24,r.massKg);e+=o,t+=r.pos[0]*o,n+=r.pos[1]*o,i+=r.pos[2]*o,a+=r.tempK*o,s+=r.fD*o,c+=r.fT*o,l+=r.fHe3*o,u+=r.meanIonMassAmu*o,d+=r.avgZ*o,f+=r.kappaXrayM2Kg*o}let p=1/Math.max(1e-30,e),m=[t*p,n*p,i*p],h=C[0].rEffM;for(let e of C){let t=Math.hypot(e.pos[0]-m[0],e.pos[1]-m[1],e.pos[2]-m[2])+e.rEffM;t>h&&(h=t)}let g=$(e/Math.max(1e-30,4/3*Math.PI*h*h*h),1,25e3),_=new Set;for(let e=0;e<y.length;e+=1){let t=b[e];t&&!t.outsideActiveChart&&_.add(t.origPartIndex)}let v=new Set;for(let e=0;e<r.parts.length;e+=1)_.has(e)||v.add(e);let{emittersSi:x,maxEmitterTempK:S,externalEm:w}=n7(r.parts,o,m,{excludeOrigIndices:v}),T=a*p,E=S>=8e3||T>=8e3||w.hasExternalEm;E&&(te=!0),on=Object.freeze({targetOrigPartIndex:C[0]?.origPartIndex,partCount:C.length,totalMassKg:e,comSiM:Object.freeze(m),originM:Object.freeze([...m]),hydroOriginM:Object.freeze([...m]),hydroScaleM:h,radiusM:h,boundingRadiusM:h,rho0KgM3:g,tempInitK:T,maxEmitterTempK:S,hasIonizingDrive:E,externalEm:w,meanIonMassAmu:u*p,avgZ:d*p,fD:s*p,fT:c*p,fHe3:l*p,isFusionFuel:(s+c+l)*p>1e-6,kappaXrayM2Kg:f*p,emittersSi:Object.freeze(x)})}let sn=!1,cn=!1,ln=!1,un=!1,dn=!1,fn=!1;for(let e of r.parts){let t=de(e.material,e.isotope,e.polytopeId||null),n=o.materials[o.keyToIndex.get(t)??0],r=le(n);r.fB11>1e-4&&(ln=!0),r.fH1>1e-4&&(un=!0),r.isFusionFuel&&(sn=!0,(Number(e.tempK)||0)>=3500&&(dn=!0)),r.isTritiumBreeder&&(cn=!0),(Array.isArray(e.initVel)?Math.hypot(Number(e.initVel[0])||0,Number(e.initVel[1])||0,Number(e.initVel[2])||0):0)>=2e3&&(fn=!0)}let pn=ln&&un;pn&&(sn=!0,r.parts.some(e=>(Number(e.tempK)||0)>=3500)&&(dn=!0)),dn&&(te=!0);let Z=!!(te||V||sn||cn||fn||C.length>0||w.length>0);return{schema:tx,assembly:r,environment:i,materialBank:o,bodies:D,subPrims:O,continuumParts:x,selfGravitatingHydroParts:S,selfGravitatingHydroConfig:an,icfHydroParts:C,icfCandidateParts:Object.freeze(w),icfHydroConfig:on,bodyCount:W,subCount:G,bodiesPacked:K,subsPacked:q,gridDims:[...t],domainMinM:gt,domainMaxM:_t,domainMinSiM:tn,domainMaxSiM:nn,assemblyBoundsMinM:he,assemblyBoundsMaxM:Y,scaleChart:rn,scaleAtlas:h,packedScaleCharts:g,eosMode:en,disconnectedWeldSplits:E,activePhysics:Object.freeze({mechanics:W>0,continuum:x.length>0,selfGravitatingHydro:S.length>0,icfRadiationHydro:C.length>0,astroRegime:an?.astroRegime||`none`,em:te,emDynamicCapable:Z,allLawsArmed:!0,hasAnyFusionFuelPart:sn,hasAnyBreederPart:cn,hasCrossPartPB11:pn,hasThermalPlasmaInit:dn,hasHypervelocityInit:fn,neutronics:V,fluid:H||V,plasma:ne,fuelAir:re,h2o:ie})}}Object.freeze([Object.freeze({from:`gate1-mat`,to:`rigid-ppf`}),Object.freeze({from:`gate1-mat`,to:`self-grav-hydro`}),Object.freeze({from:`gate1-mat`,to:`em-mhd`}),Object.freeze({from:`gate1-mat`,to:`neutronics-2g`}),Object.freeze({from:`gate1-mat`,to:`gate2-chem`}),Object.freeze({from:`gate1-mat`,to:`mpm-melt`}),Object.freeze({from:`ss-atlas`,to:`gravity-floor`}),Object.freeze({from:`ss-atlas`,to:`rigid-ppf`}),Object.freeze({from:`ss-atlas`,to:`self-grav-hydro`}),Object.freeze({from:`ss-atlas`,to:`neutronics-2g`}),Object.freeze({from:`ss-atlas`,to:`fvm-fsi`}),Object.freeze({from:`gravity-floor`,to:`rigid-ppf`}),Object.freeze({from:`gravity-floor`,to:`mpm-melt`}),Object.freeze({from:`em-mhd`,to:`rigid-ppf`}),Object.freeze({from:`em-mhd`,to:`bosch-hale`}),Object.freeze({from:`em-mhd`,to:`rad-sb`}),Object.freeze({from:`neutronics-2g`,to:`fvm-fsi`}),Object.freeze({from:`neutronics-2g`,to:`mpm-melt`}),Object.freeze({from:`neutronics-2g`,to:`rad-sb`}),Object.freeze({from:`self-grav-hydro`,to:`bosch-hale`}),Object.freeze({from:`self-grav-hydro`,to:`rad-sb`}),Object.freeze({from:`fvm-fsi`,to:`rigid-ppf`}),Object.freeze({from:`fvm-fsi`,to:`gate2-chem`}),Object.freeze({from:`gate2-chem`,to:`fvm-fsi`}),Object.freeze({from:`rad-sb`,to:`mpm-melt`}),Object.freeze({from:`mpm-melt`,to:`rigid-ppf`})]),Object.freeze([Object.freeze({tier:0,id:`foundation`,label:`Tier 0 · Foundations, Spatial Spine & PeerCompute`,y:68}),Object.freeze({tier:1,id:`continuum`,label:`Tier 1 · Mechanics, Continuum, Fluids & Chemistry`,y:194}),Object.freeze({tier:2,id:`em-nuclear`,label:`Tier 2 · Electromagnetism, Plasma MHD, Nuclear & ICF`,y:320}),Object.freeze({tier:3,id:`astrophysics`,label:`Tier 3 · Multi-Scale Astrophysics & Cosmology`,y:446}),Object.freeze({tier:4,id:`optics-closures`,label:`Tier 4 · Radiative Optics & Eshkol Closure Economy`,y:564})]),Object.freeze([Object.freeze({from:`gate1-mat`,to:`rigid-ppf`}),Object.freeze({from:`gate1-mat`,to:`mpm-melt`}),Object.freeze({from:`gate1-mat`,to:`fvm-fsi`}),Object.freeze({from:`gate1-mat`,to:`gate2-chem`}),Object.freeze({from:`ss-atlas`,to:`rigid-ppf`}),Object.freeze({from:`ss-atlas`,to:`fvm-fsi`}),Object.freeze({from:`gravity-floor`,to:`rigid-ppf`}),Object.freeze({from:`gravity-floor`,to:`fvm-fsi`}),Object.freeze({from:`peercompute-pool`,to:`rigid-ppf`}),Object.freeze({from:`peercompute-pool`,to:`eshkol-closures`}),Object.freeze({from:`gate1-mat`,to:`em-mhd`}),Object.freeze({from:`gate1-mat`,to:`neutronics-2g`}),Object.freeze({from:`gate1-mat`,to:`rad-hydro-icf`}),Object.freeze({from:`ss-atlas`,to:`rad-hydro-icf`}),Object.freeze({from:`rigid-ppf`,to:`em-mhd`}),Object.freeze({from:`fvm-fsi`,to:`plasma-mhd`}),Object.freeze({from:`fvm-fsi`,to:`mpm-melt`}),Object.freeze({from:`fvm-fsi`,to:`gate2-chem`}),Object.freeze({from:`gate2-chem`,to:`fvm-fsi`}),Object.freeze({from:`em-mhd`,to:`plasma-mhd`}),Object.freeze({from:`plasma-mhd`,to:`bosch-hale`}),Object.freeze({from:`neutronics-2g`,to:`em-mhd`}),Object.freeze({from:`neutronics-2g`,to:`fvm-fsi`}),Object.freeze({from:`neutronics-2g`,to:`mpm-melt`}),Object.freeze({from:`rad-hydro-icf`,to:`plasma-mhd`}),Object.freeze({from:`rad-hydro-icf`,to:`bosch-hale`}),Object.freeze({from:`ss-atlas`,to:`proto-disk`}),Object.freeze({from:`ss-atlas`,to:`stellar-hydro`}),Object.freeze({from:`ss-atlas`,to:`galactic-ss`}),Object.freeze({from:`ss-atlas`,to:`flrw-treepm`}),Object.freeze({from:`gravity-floor`,to:`proto-disk`}),Object.freeze({from:`gravity-floor`,to:`stellar-hydro`}),Object.freeze({from:`gravity-floor`,to:`galactic-ss`}),Object.freeze({from:`gravity-floor`,to:`flrw-treepm`}),Object.freeze({from:`stellar-hydro`,to:`bosch-hale`}),Object.freeze({from:`em-mhd`,to:`rad-sb`}),Object.freeze({from:`plasma-mhd`,to:`rad-sb`}),Object.freeze({from:`rad-hydro-icf`,to:`rad-sb`}),Object.freeze({from:`bosch-hale`,to:`rad-sb`}),Object.freeze({from:`stellar-hydro`,to:`rad-sb`}),Object.freeze({from:`flrw-treepm`,to:`rad-sb`}),Object.freeze({from:`gate1-mat`,to:`eshkol-closures`}),Object.freeze({from:`bosch-hale`,to:`eshkol-closures`}),Object.freeze({from:`rad-hydro-icf`,to:`eshkol-closures`}),Object.freeze({from:`fvm-fsi`,to:`eshkol-closures`})]);var i7=e=>e?3:-3;function a7(e=[pa,pa],t){return c5({environment:`earth_lab`,parts:[0,1].flatMap(n=>{let r=n?.06:.054,i=(.34-r)/.72;return[{shape:`Torus`,material:ma,densityKgM3:t?.getMaterialInfo(ma).rho0,pos:[i7(n),4.34,0],scale:[i,r,i],rotDeg:[0,0,90]},{shape:`Box`,material:e[n],densityKgM3:t?.getMaterialInfo(e[n]).rho0,isStatic:!0,pos:[i7(n),2,0],scale:[2,2,2]}]})})}function o7(e,t,n,r=!1){let i,o=am(n),s=r7(a7(void 0,t)),c=ao(t,[ma,pa,`SiO2`,`H2O`,ha,`Fe`,`Al`,ga],ro(t,o.tread,o.block),io(t,o.gravel)),l=[0,1].flatMap(e=>[{position:[i7(e),.34,0],particles:pg,mass:s.bodies[e*2].mass,materialKey:ma,shapeId:2,renderScale:.34,angularDrag:0,linearDrag:0},{position:[i7(e),-2,0],particles:[{radius:2,mass:1,localPos:[0,0,0]}],isStatic:!0,mass:0,materialKey:pa,shapeId:0,renderScale:2}]);if(r)for(let e=0;e<2;e++)l.push({position:[i7(e),18,0],materialKey:ha,particles:[{radius:.15,mass:1,localPos:[0,0,0]}],mass:1,shapeId:2,renderScale:.15,angularDrag:0,linearDrag:0});let{bodiesData:d}=uu({materialTable:c,rigidBodySpecs:l}),f=od(e,{label:`road-spindles`,materialTable:c,rigidBodySpecs:l,boxMin:[-7,-5,-6],boxMax:[7,32,6],gravity:[0,-9.81,0],thermalGain:0,waterBathThermal:!1,fractureGain:0,sphereRadius:0,dragLinear:0,maxSpeed:160,contactSolver:`ppf`,ppfIterations:4,ppfBarrierGap:.001});for(let e of[0,64])d[e+17]=d[e+18]=r_(o,n);let p=d.byteLength,m=e.createBuffer({size:p,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),h=[d[16],d[80]],g,_,v=new D(0,1,0),y=new D,b=new u,x=new a,S=new D;return{attach:function(e){[e.bike.front,e.bike.rear].forEach((e,t)=>{e.mass=d[2*t*32+3],e.inertia=h[t]})},advance:async function(a,s,l,u,h){if(!r&&h?.some(Boolean)){let r=function(e){let t=e?.find(Boolean);if(!t)return;let n=u3.get(t.pt);if(n&&!e.some(e=>e&&u3.get(e.pt)?.group!==n.group))return n}(h);if(r){let e=await r.solve(r.group,s,l,u,h);if(e)return _&&await _,e}return(i||=o7(e,t,n,!0)).advance(a,s,l,u,h)}let g=s.bike,C=[g.front,g.rear],w=r?Math.min(16,Math.max(4,Math.ceil(Math.hypot(s.speedMs,s.lateralVel)*l/.045))):3,T=r?0:(g.front.springForce+g.rear.springForce)/(g.front.mass+g.rear.mass);f.setRuntimeParams({gravity:[0,-(9.81+T),0]});let E=C.map((e,t)=>{let n=t*2*32,i=u[t],a=g.heading+(t?0:g.steer),f=Math.cos(a),p=Math.sin(a);y.set(i.grade*p-i.cross*f,1,i.grade*f+i.cross*p).normalize(),b.setFromUnitVectors(v,y),S.set(0,-2,0).applyQuaternion(b),S.x+=i7(t),S.toArray(d,n+32),b.toArray(d,n+32+4),d[n+32+20]=c.indexByKey.get(i.surfaceMatKey);let m=s.lateralVel+e.arm*g.yawRate*Math.cos(g.heading),_=s.speedMs-e.arm*g.yawRate*Math.sin(g.heading),C=m*f-_*p,w=-_*f-m*p,E=e.speedY-(e.springForce/e.mass-T)*l;d[n+1]=e.y-i.y,d[n+16]=e.inertia+e.coupledInertia,d[n+17]=d[n+18]=r_(o,g),b.setFromEuler(x.set(-e.angle,0,0)).toArray(d,n+4);let D=S.y*.34/2,O=S.z*.34/2,k=h?.[t],A=k||e.coupledInertia?{spin:0,vz:0,vy:0}:function(e,t,n,r){let i=Math.max(e-15,Math.min(e+15,t/n));return{spin:i,vy:-i*r,vz:i*n}}(e.omega,w,D,O);if(r){let n=(4+t)*32;if(!k)d[n+1]=18,d.fill(0,n+8,n+11);else{let{hx:r,hy:a,hz:o,pt:s,u:l,a:u}=k,f=s.r,p=s.mass,m=.4*p*f*f;d.set([i7(t)+r,e.y-i.y+a,o,p],n),d.set([(C+l)*p,s.vy*p,(w+u)*p],n+8),d.set([m,m,m,f],n+16),d[n+20]=c.indexByKey.get(s.material),d[n+26]=f,d[n+27]=p}}return d.set([C*e.mass,(E-A.vy)*e.mass,(w-A.vz)*e.mass],n+8),d[n+12]=-(e.omega-A.spin)*e.inertia,{road:i,c:f,sn:p,vx:C,vy:E,vz:w,armY:D,armZ:O,ref:A}});e.queue.writeBuffer(f.getResidentBodiesBuffer(),0,d);let D=f.step({dt:l/w,substeps:w}),O=e.createCommandEncoder();O.copyBufferToBuffer(f.getResidentBodiesBuffer(),0,m,0,p),e.queue.submit([O.finish()]),await Promise.all([D,m.mapAsync(GPUMapMode.READ)]);let k=new Float32Array(m.getMappedRange()),A;g.contactCount=0;try{A=C.map((e,t)=>{let{road:n,c:r,sn:i,vx:a,vy:o,vz:c,armY:u,armZ:f,ref:p}=E[t],m=2*t*32,_=k[m+8]/e.mass,v=k[m+9]/e.mass+p.vy,y=k[m+10]/e.mass+p.vz,b=k[m+1]+n.y+p.vy*l,x=(c-y)*e.mass/l,S=(_-a)*e.mass/l,C=x*r-S*i,w=x*i+S*r,D=Math.max(0,(v-o+(9.81+T)*l)*e.mass/l),O=-u*x-f*D,A=h?.[t],j=A?d_(e,-k[m+12]):e.clampImpulse?d_(e,-O*l):e.omega-O*l/e.inertia;if(A){let e=(4+t)*32,r=t=>k[e+t]-d[e+t],i=A.pt.r,a=k[e+1]>i+.008?r(9)+9.81*l*A.pt.mass:b-n.y>.345?-D*l:Math.min(0,r(9));ag(s,A,r(8),a,r(10))}if(!Number.isFinite(b+j+_+v+y))throw Error(`Invalid ULG wheel state`);return D>1&&g.contactCount++,{y:b,omega:j,reactionNm:O,fx:C,fy:w,load:D,speedY:v,force:x,corner:S,clearance:Math.max(0,b-n.y-.341*.34/-u),slip:(.34*j+c)/Math.max(2.5,Math.abs(c)),material:A?.pt.material||n.surfaceMatKey}})}finally{m.unmap()}return _&&await _,A},setPaused(e){(function(e){e&&!_&&(_=new Promise(e=>{g=e})),!e&&_&&(_=null,g())})(e),i?.setPaused(e)},dispose(){i?.dispose(),m.destroy(),f.dispose()}}}var s7=null;function c7(e){return e?tn([...un,pa,ma,ha,ga],e):s7||=tn([...un,pa,ma,ha,ga])}var l7=Object.freeze({fist:Object.freeze({id:`fist`,label:`FIST`,matKey:`C`,volume:0,reachLat:2.25,reachLong:2.5,cost:0}),club:Object.freeze({id:`club`,label:`CLUB`,matKey:`C10H14O5`,volume:.00135,reachLat:2.65,reachLong:2.9,cost:180}),chain:Object.freeze({id:`chain`,label:`CHAIN`,matKey:`Fe`,volume:464e-6,reachLat:3.1,reachLong:3.3,cost:240}),crowbar:Object.freeze({id:`crowbar`,label:`CROWBAR`,matKey:`Fe`,volume:35e-5,reachLat:2.8,reachLong:3.1,cost:520})}),u7=Object.freeze([{id:`club`,label:`Hardwood Club (C10H14O5)`,meta:`Light wood · longer reach`,cost:180,kind:`weapon`,weaponId:`club`},{id:`chain`,label:`Steel Chain (Fe)`,meta:`16 swinging links · can snag spokes`,cost:240,kind:`weapon`,weaponId:`chain`},{id:`crowbar`,label:`Forged Crowbar (Fe)`,meta:`Heavy steel · short reach`,cost:520,kind:`weapon`,weaponId:`crowbar`},{id:`frame`,label:`Reinforced Frame (Fe)`,meta:`Braced engine cradle · resists bending`,cost:280,kind:`part`,stat:`frame`},{id:`exhaust`,label:`Titanium Exhaust (Ti)`,meta:`More torque · lighter mass`,cost:420,kind:`part`,stat:`exhaust`},{id:`nitro`,label:`High-Octane Tank (C8H18)`,meta:`+40% nitro reserve & thrust`,cost:320,kind:`part`,stat:`nitro`}]),d7=[{name:`Biff`,color:0xef4444,weapon:`club`,skill:.94},{name:`Natasha`,color:0xa855f7,weapon:`chain`,skill:.98},{name:`Viper`,color:2278750,weapon:`fist`,skill:.89},{name:`Axle`,color:3900150,weapon:`crowbar`,skill:.96},{name:`Rhonda`,color:0xec4899,weapon:`fist`,skill:.86},{name:`Slash`,color:0xf97316,weapon:`chain`,skill:.92},{name:`Bruiser`,color:6583435,weapon:`club`,skill:.91},{name:`Kestrel`,color:440020,weapon:`fist`,skill:.84},{name:`Diesel`,color:0xeab308,weapon:`club`,skill:.88},{name:`Rocco`,color:0xd946ef,weapon:`fist`,skill:.82},{name:`Jinx`,color:1096065,weapon:`fist`,skill:.8}],f7=[0xe2e8f0,3900150,0xdc2626,1483594,0xd97706,4674921];function p7(e,{model:t=`street`,onEvent:n=null,device:r=null,compute:i=null,bank:o=c7()}={}){let s=function(e){let t=e.getMaterialInfo(ma),n=e.getMaterialInfo(`Fe`),r=no(n),i=no(e.getMaterialInfo(ga)),a=no(t),o=Math.sqrt(a.friction*i.friction),s={friction:o,restitution:Math.sqrt(a.restitution*i.restitution),threshold:Math.max(a.restitutionThresholdMPerS,i.restitutionThresholdMPerS)},c={restitution:Math.sqrt(r.restitution*i.restitution),threshold:Math.max(r.restitutionThresholdMPerS,i.restitutionThresholdMPerS)},l=9*n.kVol*n.gShear/(3*n.kVol+n.gShear),u=n.yieldSigma**2/(2*l),d=new Map([pa,`SiO2`,`H2O`].map(t=>{let n=no(e.getMaterialInfo(t));return[t,{friction:Math.sqrt(r.friction*n.friction),restitution:Math.sqrt(r.restitution*n.restitution)}]})),f=new Map(Object.values(im).map(t=>[t,{dry:ro(e,t.tread,t.block),gravel:io(e,t.gravel)}])),p=t=>ar(am(t.bike),t.bike)+(t.bike?.handMass||0)+6+.007*n.rho0+.0016*(t.ownedUpgrades.has(`exhaust`)?e.getMaterialInfo(`Ti`):n).rho0;function m(e,n,r,i,a){let o=Math.hypot(e.speedMs,e.lateralVel||0),s=Number.isFinite(r)?Math.max(270,Math.min(450,r)):293,c=(18+o+(n.hasPuddle?360:0))*(e.tireTempK-s);e.tireTempK+=(i-c)*a/(.003*t.rho0*t.cp)}return{density:t=>e.getMaterialInfo(t).rho0,tireGrip:function(t,n,r,i,a,o=!1){let s=e.getMaterialInfo(n.surfaceMatKey),c=Math.hypot(t.speedMs,t.lateralVel||0),l=1/(1+(n.hasPuddle?.5*s.rho0*c**2/25e4:0)),u=am(t.bike),{dry:d,gravel:h}=f.get(u),g=o?d:eo[pa]*d/f.get(im.street).dry,_=n.hasPuddle?n.frictionCoeff+(g-n.frictionCoeff)*l:n.surfaceMatKey===`C14H10Si2O4`?g:n.surfaceMatKey===`SiO2`?o?h:n.frictionCoeff*u.gravel:n.frictionCoeff;if(i>0){let e=Math.abs(t.lateralVel)+a*c*.08;m(t,n,r,t.yAir>0?0:_*p(t)*9.81*e,i)}return _},coolTires:m,impact:function(t,n,i,a,o=0){let s=e.getMaterialInfo(n),c=Math.sqrt(r.restitution*no(s).restitution),l=p(t),u=s.rho0*a,d=1/(1/l+1/u+o),f=.5*d*i**2*(1-c**2);return{energyJ:f,restitution:c,normalSpeed:Math.abs(i),impulse:d*(1+c)*Math.abs(i),fractures:f>on(s)*a}},mass:p,surfaces:d,elasticJm3:u,gripMu:o,seat:s,tank:c,steelDensity:n.rho0,steel:r,youngPa:l,yieldPa:n.yieldSigma}}(o),c=r6(s,o);c.prepare(r);let l=st(`C8H18`)||447e5,d={id:`player`,bike:a_(t),name:`YOU`,s:36,lateral:2.2,speedMs:0,lateralVel:0,yAir:0,vyAir:0,rollRad:0,pitchRad:0,wheelAngle:0,nitro:100,maxNitro:100,nitroActive:!1,weapon:`fist`,attackTimer:0,attackSide:1,kickTimer:0,kickSide:1,wipeoutTimer:0,crash:null,busted:!1,wrecked:!1,dead:!1,finished:!1,finishOrder:0,finishTimeS:0,finishPosition:0,lastPrizeCash:0,cash:250,topSpeedMs:sm(am({model:t})),ownedUpgrades:new Set,surfaceMatKey:pa,frictionCoeff:eo[pa],tireTempK:293,braking:!1,hasPuddle:!1},f=null,p=!1,m=!1,h=0;function g(e){f?.dispose(),f=null,d.bike.solverError=String(e),console.error(`[road] ULG axle solve failed`,e)}function _(){if(r)try{f=o7(r,o,d.bike),f.attach(d)}catch(e){g(e)}}i?.stats.active&&i.gpuWorker||_();let v=[8,14,20,26,46,58,76,98,124,154,188],y=d7.map((e,t)=>({bike:a_(),ownedUpgrades:new Set,tireTempK:293,yAir:0,vyAir:0,maxNitro:0,nitro:0,id:`rival-${t}`,name:e.name,color:e.color,weapon:e.weapon,skill:e.skill,s:v[t]??48+t*24,lateral:(t%2==0?1:-1)*(1.8+t%3*1.1),targetLane:(t%2==0?1:-1)*(1.8+t%3*1.1),speedMs:0,lateralVel:0,rollRad:0,wheelAngle:0,wipeoutTimer:0,attackTimer:0,attackCooldown:1.5+t*.35,attackSide:1,laneTimer:1.5+t%4*.9,pitchRad:0,crash:null,dead:!1,wrecked:!1,finished:!1,finishOrder:0})),b={id:`cop`,skill:1,maxNitro:0,nitro:0,tireTempK:293,bike:a_(),ownedUpgrades:new Set,crash:null,dead:!1,wrecked:!1,lateralVel:0,pitchRad:0,yAir:0,vyAir:0,wipeoutTimer:0,name:`OFFICER`,s:0,lateral:-3.2,speedMs:0,rollRad:0,wheelAngle:0,active:!0,strobePhase:0,bustTimer:0},x=[];for(let t=0;t<24;t+=1){let n=t%2==0,r=215+t*175,i=n?-(22+t%4*3):18+t%3*4;x.push({id:`car-${t}`,oncoming:n,s:r,lateral:ds(e,r,n),lateralVel:0,cruise:i,speedMs:i,color:f7[t%f7.length],kind:t%5==0?`van`:`sedan`,wreckTimer:0})}if(e.world){d.lateral=e.world.halfWidthAt(d.s,1)*.38;for(let t of y)t.lateral*=e.world.halfWidthAt(t.s,t.lateral)/cs,t.targetLane=t.lateral;b.lateral=-e.world.halfWidthAt(b.s,-1)*.48,x.length=Math.min(x.length,Math.max(1,Math.floor((e.lengthM-260)/175)));for(let t of x){let n=t.oncoming?-1:1;t.speedMs=n*Math.min(Math.abs(t.cruise),e.world.advisory(t.s,n))}}let S=function(e,t,n,r,i,o,s,c){let l=new Set,d=new Map,f=new Map,p=new WeakMap,m=[];function h(t,r){let a={startS:t.startS,startX:t.startX,vehicles:new Map,parts:[],bodies:[],road:t.road};if(th(a,r,i.steelDensity,i.density(ma)),a.parts.length){lb(t),t.road?.mapped?t.road.place(a):e&&h1(a,n),g1(a);for(let e of a.parts)e.spec=a.bodies[e.index],t.vehicles.set(e.name,e),f.set(e.car,t)}}function g(e,t=!1){for(let r of e.vehicles.values()){let i=n.world?.frame(r.car.s),a=t&&r.vel.lengthSq()<19.62*.004;r.car.speedMs=a?0:i?r.vel.x*i.fwdX+r.vel.z*i.fwdZ:-r.vel.z,r.car.lateralVel=a?0:i?r.vel.x*i.rightX+r.vel.z*i.rightZ:r.vel.x,r.car.laneVelocity=0,a||(f.delete(r.car),e.vehicles.delete(r.name))}}function _(e,t=!1){let n=d.get(e);n&&(lb(n),n.riders.delete(e),d.delete(e),t&&e.crash.parts.forEach((t,r)=>{Z[t.name]?.bit&e.bike.damage.lost&&(Object.assign(t,{spec:e.crash.bodies[r],startS:n.startS,startX:n.startX,road:n.road}),n.loose.push(t),m.push(t))}),e.crash.closed=!0,e.crash.stopLiquid?.(),n.riders.size||(g(n,t),n.loose.length||n.vehicles.size?n.asleep=!0:l.delete(n)))}async function v(r,i,o,s,c){if(!e||!r.road||r.spindles||Math.abs(o-1/60)>1e-8||!r.riders.size)return;let d=e;if((r.scene?.readback||r.scene?.job)&&await(r.scene.readback||r.scene.job),e!==d||!l.has(r))return;lb(r);let f=cb(r),p=function(e,t,n,r,i,o){let s=n.bike,c=e.road,l=ic(t,n),d=c.mapped?c.local(l):new D(n.lateral-e.startX,0,e.startS-n.s),f=c.mapped?c.origin.y:l.y-c.at(d.z,d.x).height,p=c.mapped?l.yaw:0,m=new D(Math.cos(p),0,Math.sin(p)),h=new D(Math.sin(p),0,-Math.cos(p)),g=new D(0,1,0);return[s.front,s.rear].map((t,c)=>{let l=s.heading+(c===0?s.steer:0),_=new D(Math.cos(p+l),0,Math.sin(p+l)),v=new D(Math.sin(p+s.heading),0,-Math.cos(p+s.heading)).multiplyScalar(t.arm).add(d);v.y=t.y-f;let y=new u().setFromEuler(new a(-t.angle,-p-l,0,`YXZ`)),b=n.lateralVel+t.arm*s.yawRate*Math.cos(s.heading),x=n.speedMs-t.arm*s.yawRate*Math.sin(s.heading),S=t.speedY-t.springForce/t.mass*r,C=m.clone().multiplyScalar(b).addScaledVector(h,x).addScaledVector(g,S),w=_.clone().multiplyScalar(-t.omega),T={index:e.parts.length,pos:v,vel:C,quat:y,omega:w,mass:t.mass,radius:.34,particles:pg,materialKey:ma};e.parts.push(T),e.bodies.push({shapeId:10,particles:pg,materialKey:ma,mass:t.mass,position:v.toArray(),velocity:C.toArray(),quaternion:y.toArray(),angularVelocity:w.toArray(),angularDrag:0});let E=o[c]&&u3.get(o[c].pt).a;return()=>{let a=Math.cos(l),u=Math.sin(l),d=(T.vel.dot(h)-x)*t.mass/r,p=(T.vel.dot(m)-b)*t.mass/r,g=T.pos.y+f,v=Math.max(0,(T.vel.y-S+9.81*r)*t.mass/r),y=d*a+p*u,C=p*a-d*u,w=-T.angularMomentum.dot(_),O=d_(t,w),k=x*a+b*u,A=o[c];if(v>1&&s.contactCount++,A&&function(e,t){let n=new D,r=new D,i=new D;for(let a of pg)for(let o of t.particles){n.fromArray(a.localPos).applyQuaternion(e.previousQuat).add(e.previousPos).sub(i.fromArray(o.localPos).applyQuaternion(t.previousQuat).add(t.previousPos)),r.fromArray(a.localPos).applyQuaternion(e.quat).add(e.pos).sub(i.fromArray(o.localPos).applyQuaternion(t.quat).add(t.pos)).sub(n);let s=Math.max(0,Math.min(1,-r.dot(n)/(r.lengthSq()||1)));if(n.addScaledVector(r,s).lengthSq()<=(.004+o.radius+a.radius)**2)return!0}return!1}(T,E)){let t=E,i=t.vel.clone().sub(new D(...e.bodies[t.index].velocity));i.y+=9.81*r,i.lengthSq()>1e-6&&(n.contacts||=[]).push({pt:A.pt,resident:!0,x:i.dot(m)*t.mass,y:i.y*t.mass,z:-i.dot(h)*t.mass})}return{y:g,omega:O,load:v,force:y,corner:C,fx:d,fy:p,speedY:T.vel.y,reactionNm:(t.inertia*t.omega-w)/r,clearance:Math.max(0,g-i[c].y-.344),slip:(.34*O-k)/Math.max(2.5,Math.abs(k)),material:A?.pt.material||i[c].surfaceMatKey}}})}(f,n,i,o,s,c);f.backgroundIterations=5,r.scene=f;try{return i4(f,o,e,t),await f.readback,e!==d||r.scene!==f||f.error||!f.steps||f.backend!==`ulg-toychest`?void 0:(a4(f,0),r.spindles=!0,p.map(e=>e()))}finally{f.close?.(),r.scene===f&&(r.scene=null)}}return{release:function(t,o){let s=n.world&&ic(n,t),c=o.group||f.get(o.car)||d.get(o.rider);c||=[...l].find(e=>Math.abs(e.startS-t.s)<100&&[...e.riders].some(e=>Math.abs(e.s-t.s)<16&&Math.abs(e.lateral-t.lateral)<12));let p=!c;c||(c={startS:t.s,startX:t.lateral,loose:[],riders:new Set,vehicles:new Map},s?c.road=function(e,t){let{world:n}=e,r=new D(0,1,0),i=e=>n.locate(t.x+e.x,t.z+e.z),o=e=>new D(e.x-t.x,e.y-t.y,e.z-t.z);function s(e,r=0){let i=n.ground(t.x+r,t.z+e);return{height:i.y-t.y,pitch:Math.atan(-i.dz),dx:i.dx,dz:i.dz,edge:i.edge}}function c(e,t,n){let i=s(t,e),a=new D(-i.dx,1,-i.dz).normalize(),o=new u().setFromUnitVectors(r,a),c=n/a.y;return{position:new D(e,i.height,t).addScaledVector(a,-c).toArray(),quaternion:o.toArray(),shapeId:0,renderScale:c,materialKey:i.edge<=0?pa:`SiO2`,mass:0,isStatic:!0,particles:[{mass:1,radius:c,localPos:[0,0,0]}]}}return{mapped:!0,locate:i,local:o,at:s,origin:t,place:function(e,t){for(let r of e.parts){let i=r.car?n.sample(r.car.s,r.car.lateral):t,s=new u().setFromEuler(new a(e.absolute&&!r.car?0:i.pitch,-i.yaw,0,`YXZ`));r.car&&r.pos.copy(r.origin).applyQuaternion(r.quat),r.pos.applyQuaternion(s).add(o(i)),r.quat.premultiply(s),r.vel.applyQuaternion(s),r.omega.applyQuaternion(s),r.lastVel?.copy(r.vel),Object.assign(e.bodies[r.index],{position:r.pos.toArray(),velocity:r.vel.toArray(),quaternion:r.quat.toArray(),angularVelocity:r.omega.toArray()}),r.car&&_6([r],e.bodies,c)}t&&_6(e.parts.filter(e=>!e.car),e.bodies,c)},collect:function(n){let r=new Map,i=new Map;for(let{left:a,right:s,top:l,bottom:u}of n){for(let e=Math.floor(a/4);e<=Math.floor(s/4);e++)for(let t=Math.floor(l/4);t<=Math.floor(u/4);t++){let n=e+`,`+t;r.has(n)||r.set(n,c(e*4+2,t*4+2,2))}let n={x:t.x+(a+s)/2,z:t.z+(l+u)/2},d=Math.max(s-a,u-l)/2+1;p1(e,t.s,t.lateral,d,(e,t,n,r,c,d)=>{let f=d.x+`,`+d.z;if(i.has(f))return;let p=o(d);if(p.x+n<a||p.x-n>s||p.z+n<l||p.z-n>u)return;let m=6*r,h=Math.ceil(m/n);p.y+=m/2,i.set(f,{position:p.toArray(),shapeId:10,materialKey:`C10H14O5`,mass:0,isStatic:!0,particles:Array.from({length:h},(e,t)=>({mass:1,radius:n,localPos:[0,m*(t/(h-1)-.5),0]}))})},n)}return[...r.values(),...i.values()]}}}(n,s):e&&(c.road=m1(c,n)),l.add(c)),lb(c);let m=t.crash=n2(t,o,i,[],s),g=c.startS-t.s;for(let n of m.parts)n.owner=t.id,s||(n.pos.x+=t.lateral-c.startX,e||(n.pos.z+=g));Object.assign(m,{airborne:t.yAir>0,startS:c.startS,startX:c.startX,road:c.road,vehicles:c.vehicles}),s?c.road.place(m,s):e&&h1(m,n,g),g1(m),d.set(t,c),c.riders.add(t),h(c,r.filter(e=>{if(f.has(e))return!1;if(e===o.car)return!0;let n=e.s-t.s,r=t.speedMs-e.speedMs;if(n*r<=0||Math.abs(n)>85)return!1;let i=e.lateral-t.lateral,a=t.lateralVel*Math.min(1.5,n/r);return i*a>0?Math.abs(i)<3+Math.abs(a):Math.abs(i)<3})),(o.car||!p)&&(rh(m,c.vehicles.values(),o.interval||1/60,!p),g1(m),p&&g1({parts:c.vehicles.values(),road:c.road}))},remove:_,advance:function(r,i){let a=i&&s&&l.size?ic(n,i):null;for(let o of l){if(o.asleep){if(![...o.riders].some(e=>e.crash.command))continue;lb(o)}if(fb(o,t),o.scene||=cb(o),a){let t=o.road?.mapped,r=t?a.x-o.road.origin.x:i.lateral-o.startX,l=t?a.z-o.road.origin.z:o.startS-i.s,u=Math.hypot(i.speedMs,i.lateralVel),d=o.riders.has(i)||o.scene.parts.some(e=>(e.pos.x-r)**2+(e.pos.z-l)**2<(24+.25*(u+e.vel.length()))**2),f=o.scene,p=!d&&e&&c?.stats.active&&!s.islandError&&!t&&f.members.length&&f.members.every(e=>e.loadTime>.052&&e.trauma>=1&&!e.command&&[...f.vehicles.keys()].every(t=>e.riderHits.has(t)))&&f.parts.every(e=>!e.pendingKick);if(!f.hasPendingRead?.()){if(p&&f.backend!==`peercompute-projection`){let e=c.reserveIsland?.();e&&(f.close?.(),d3(o.scene=cb(o),e,n,s))}else f.backend!==`peercompute-projection`||p&&f.current()||(f.close(),o.scene=cb(o))}o.scene.backgroundIterations=d?5:Math.min(4,s.background)}o.spindles?o.spindles=!1:i4(o.scene,r,e,t),ah(o);let l=o.scene.steps>0;for(let e of o.vehicles.values()){if(e.vel.lengthSq()<19.62*.004)continue;let t=t=>t!==e&&t.pos.distanceToSquared(e.pos)<(t.car?49:25);(o.loose.some(t)||[...o.vehicles.values()].some(t))&&(l=!1)}for(let e of o.loose)e.quiet=e.pendingKick||e.vel.length()>.18||e.omega.length()>.65?0:(e.quiet||0)+r,e.quiet<.45&&(l=!1);for(let n of o.riders){let i=n.crash;i.parked?(i.command||i.parts.some(e=>e.pendingKick))&&(l=!1):s4(n,r,e,t)||(l=!1)}if(l){o.scene.close?.(),o.asleep=!0,g(o,!0);for(let e of o.riders)e.crash.settled=!0}}},inFlight:function(){for(let e of l)if(e.scene?.job)return!0;return!1},finishStep:function(e=!1){return Promise.all([...l].map(({scene:t})=>t?.job||e&&t?.readback))},approach:function(e){if(f.has(e))return!0;for(let t of l){if(Math.abs(e.s-t.startS)>430||Math.abs(t.startX-e.lateral)>52)continue;let r=t.road?.mapped&&n.world.sample(e.s,e.lateral),i=r&&t.road.local(r),a=i?i.x:e.lateral-t.startX,o=i?i.z:t.startS-e.s,s=r?r.fwdX:0,c=r?r.fwdZ:-1,l=n=>{let r=n.pos.x-a,i=n.pos.z-o;if(Math.abs(r*c-i*s)>(n.car?2.2:1.4)||Math.abs(r*s+i*c)>(n.car?6:5))return!1;let l=e.lateralVel||0,u=(t.asleep?0:n.vel.x)-s*e.speedMs+c*l,d=(t.asleep?0:n.vel.z)-c*e.speedMs-s*l;return r*u+i*d<0};if([...t.riders].some(e=>e.crash.parts.some(l))||t.loose.some(l)||[...t.vehicles.values()].some(l))return h(t,[e]),f.has(e)}return!1},prepare:function(t,r,a){let o=function(e,t,n){if(!n.size)return;let r=ic(e,t),i=[],a=[];for(let e of n){let n=e.road?.mapped,o=n?e.road.local(r):new D(t.lateral-e.startX,0,e.startS-t.s),s=n?e.road.origin.y:r.y-(e.road?.at(o.z,o.x).height||0),c=n?r.rightX:1,l=n?r.rightZ:0,u=new D,d=new D,f=new D;function p(n,p){if((n.pos.z-o.z)**2+(n.pos.x-o.x)**2>16||Math.abs(n.pos.y+s-r.y-t.yAir)>3)return;let m=i.length;i.push({a:n,owner:p,group:e,c,s:l});for(let e of n.particles)d.fromArray(e.localPos).applyQuaternion(n.quat),u.copy(n.pos).sub(o).add(d),u.x**2+u.z**2>10||(f.crossVectors(n.omega,d).add(n.vel),a.push({slot:m,r:e.radius,mass:n.mass,material:n.materialKey,x:c*u.x+l*u.z,y:n.pos.y+d.y+s,z:c*u.z-l*u.x,vx:c*f.x+l*f.z,vy:f.y,vz:c*f.z-l*f.x,ax:d.x,ay:d.y,az:d.z}))}for(let n of e.riders)if(n!==t)for(let e of n.crash.parts)p(e,n);for(let t of e.loose)p(t,null)}if(a.length)return{points:a,sources:i}}(n,t,l);return o?(e&&!c?.gpuWorker&&function(e,t){for(let n of e.sources)n.solve=t;for(let t of e.points)u3.set(t,e.sources[t.slot])}(o,v),o.dt=a,o.strike=t.bike.ready&&function(e,t,n,r){let i=fh({x:0,y:e.bike.heave-e.yAir,z:0,yaw:0,rightX:1,rightZ:0},e,r,!1);for(let e of i.samples)e.pos.addScaledVector(e.vel,n);let a=ph(i,{samples:t.points.map(e=>{let t=new D(e.vx,e.vy,e.vz);return{pos:new D(e.x,e.y,e.z).addScaledVector(t,n),vel:t,r:e.r,pt:e}})},n);if(!a)return;let{one:o,two:s,n:c,speed:l,t:u}=a,{pt:d}=s,f=tg(i,o,c),p=f.rot,m=t.sources?.[d.slot];if(m?.a.hingeMoment){let{c:e,s:t}=m,n=new D(e*d.ax+t*d.az,d.ay,e*d.az-t*d.ax);p+=n.cross(c).lengthSq()/m.a.hingeMoment}return{pt:d,hit:{...r.impact(e,d.material,l,d.mass/r.density(d.material),p),...f},machine:i,t:u}}(t,o,a,i),p.set(t,o),{...r,obstacles:o.points}):(p.delete(t),r)},apply:function(e,t){let r=p.get(e);if(!r)return;p.delete(e);for(let{pt:t,x:n,y:i,z:a,resident:o}of e.contacts||[]){if(o)continue;let e=r.sources[t.slot];e&&l.has(e.group)&&(e.group.asleep&&lb(e.group),sg(e,t,n,i,a))}e.contacts=null;let a=r.strike;if(!a)return;let{pt:s,machine:c,hit:u,t:d}=a,f=r.sources[s.slot];if(!l.has(f.group))return;let{nx:m,ny:h,nz:g,impulse:_}=u;c6(o,i,t,r.dt,e,u,function(r){e.crash||(r?(f.group.asleep&&lb(f.group),sg(f,s,-m*_,-h*_,-g*_),c.tr=ic(n,e),ng(c,u,d,n)):t(e,`pileup`,m,{...u,rider:f.owner||f.a,group:f.group}))})},debris:m,dispose:function(){for(let e of d.keys())_(e);for(let e of l)e.scene?.close?.();l.clear(),f.clear()},setDevice:function(t){e=t;for(let e of l){e.scene?.close?.(),e.scene=null;for(let t of e.riders)t.crash.stopLiquid?.()}},vehicle:e=>f.get(e)}}(r,o,e,x,s,c,i?.stats.physics,i),C=0,w=[],T=e.checkpoints||[],E=0,O=0,k=0,A=0,j=0,M=null;function N(e){n?.(e)}function P(){d.topSpeedMs=sm(am(d.bike),d.ownedUpgrades.has(`exhaust`)),d.maxNitro=d.ownedUpgrades.has(`nitro`)?140:100}function F(e,t){let n=l7[t];e.weapon=t,e.bike.handMass=n?.volume?s.density(n.matKey)*n.volume:0,e.bike.inertia=null}for(let e of y)F(e,e.weapon);let I=function(e,t,n,r){let i=-1,a=()=>e.bike,o=n=>n===`fist`||Object.hasOwn(t,n)&&e.ownedUpgrades.has(n),s=e=>({id:e,mass:n(t[e].matKey)*t[e].volume}),c=()=>`luggage:`+a().model,l=()=>e.ownedUpgrades.has(c()),u=()=>!!(e.dead||e.wrecked||e.busted||e.crash||e.wipeoutTimer||e.snag||e.attackTimer>0);function d(t,n){let r=a(),i={...r.cargo};if(u()||!nr(r).includes(t))return!1;if(n){if(!o(n)||n===`fist`||e.weapon===n||Object.values(i).some(e=>e.id===n))return!1;i[t]=s(n)}else delete i[t];return ir(r,i),!0}function f(t){let n=a(),o={...n.cargo},c=nr(n),l=c.find(e=>o[e]?.id===t)||c.find(e=>!o[e]);return l&&(e.weapon===`fist`?delete o[l]:o[l]=s(e.weapon),i=c.indexOf(l)),ir(n,o),r(t),!0}return{change:function(t){let n=a(),r=er(n.model);if(!r||u()||typeof t!=`boolean`)return!1;if(t&&!l()){if(e.cash<r)return!1;e.cash-=r,e.ownedUpgrades.add(c())}return n.luggage=t,ir(n,n.cargo),i=-1,!0},stow:d,select:function(t){return u()||!o(t)?!1:e.weapon===t||f(t)},cycle:function(){if(u())return!1;let e=a(),t=nr(e);for(let n=1;n<=t.length;n++){let r=e.cargo[t[(i+n)%t.length]];if(r)return f(r.id)}return!1},locked:u,owned:l,snapshot:function(){let t=a(),n={};for(let e of nr(t))t.cargo[e]&&(n[e]=t.cargo[e].id);return{weapon:e.weapon,luggage:t.luggage,lost:t.damage.lost,cargo:n}},restore:function(e={},t=`fist`){let n=a();n.luggage=!!er(n.model)&&e.luggage===!0&&l();let s=1+(gn(n.model).length===3?14:gn(n.model).length===2?6:0);n.damage.lost=(Number.isInteger(e.lost)?e.lost:0)&(l()?s:1),n.damage.lost&1&&n.model===`tour`&&l()&&(n.damage.lost|=8);let c=e.weapon??t;r(o(c)?c:`fist`),i=-1,ir(n,{});for(let t of nr(n)){let n=e.cargo?.[t];n&&d(t,n)}}}}(d,l7,s.density,function(e){d.weapon!==e&&(d.snag=null,d.attackTimer=0,d1(d),F(d,e),e===`chain`&&u1(d,1/60,null,o))});function L(e,t=`crash`,n=1,r){if(!s6(e))return;let i=r??{nx:0,nz:0,impulse:0,normalSpeed:0,energyJ:0},{energyJ:a}=i;i.mounted||t2(e,i,s),S.release(e,i),e.crash.originContact={cause:t,energyJ:a},e.crash.attachments.length||ee(e)}function ee(t){if(t.wipeoutTimer)return;let{cause:n,energyJ:r}=t.crash.originContact;if(t.wipeoutTimer=1,t.nitroActive=t.braking=!1,t.attackTimer=t.kickTimer=0,t.snag=null,d1(t),t===d){k++;let i=rc(e,t.s,t.lateral);N({kind:`wipeout`,posWorld:[i.x,i.y+t.yAir+.5,i.z],speedMs:t.speedMs,energyJ:r,cause:n})}else{M===t&&(M=null);let r=rc(e,t.s,t.lateral);N({kind:`rival_down`,cause:n,rival:t,posWorld:[r.x,r.y+.5,r.z]})}}function R(t){let n=t.crash;if(!n||!n.attachments.length||t.dead||t.wrecked)return;let r=function(e){let t=e.crash;if(!t.steps||!t.solvedTime)return;let{frame:n,pelvis:r,front:i,rear:a}=t.poses,o=n.pos.clone().sub(n.origin.clone().applyQuaternion(n.quat)),s=n.quat.clone().invert(),c=r.pos.clone().sub(o).applyQuaternion(s).sub(ai(e,void 0,!0).pelvis),l=ud(c),u=t.attachments.some(e=>!e.broken),d=hd(t,i)&&hd(t,a),f=!1,p=!1,m=!1;for(let e of t.parts)e.materialKey===`C50H80S`||e.car||e.strand||!hd(t,e)||(e.materialKey===`Ca10P6O26H2`?(f=!0,(e===r||e===t.poses.torso)&&(m=!0)):p=!0);if(t.contact={seated:l,attached:u,wheels:d,rider:f,core:m,shell:p},u&&l&&ld(c)&&d&&!f&&!p&&!t.separations.size&&!e.bike.damage.frontLost&&!e.bike.damage.rearLost)return{base:o,inv:s,offset:c}}(t);r?(gd(t,e,r),S.remove(t,!0),t.crash=null,t.wipeoutTimer=0):(n.contact?.core||n.contact&&!n.contact.seated&&!n.contact.attached)&&ee(t)}function z(e,t){if(d.yAir>=1.35)return null;let n=null,r=1/0;for(let i of y){if(!s6(i))continue;let a=Math.abs(i.s-d.s),o=Math.abs(i.lateral-d.lateral);if(a<=t&&o<=e){let e=Math.hypot(a,o);e<r&&(r=e,n=i)}}return n}function B(t,n,r,i){t===d&&(O++,M=n);let a=rc(e,n.s,n.lateral);N({kind:`melee_hit`,posWorld:[a.x,a.y+(i.snag?.35:1.1),a.z],matKey:r.matKey,metallic:o.getMaterialInfo(r.matKey).metallic>.5}),i.snag&&(t===d||n===d)&&N({kind:`banner`,text:i.limb.toUpperCase()+` SPOKES`})}function V(t,n,r,i=!1){if(i||(t.aimLow=r.volume>0&&!!n&&Math.abs(t.lateral-n.lateral)<1.47&&Math.abs(Math.abs(t.s-n.s)-.69)<.37,t.swingRate=t.aimLow&&r.id===`chain`?.46:1,t.chainHit=!1),!n||r.id===`chain`)return;let a=c3(e,t,n,s,o.getMaterialInfo(r.matKey),r,i);return a&&B(t,n,r,a),a}function te(t,n,i){if(t.snag&&(!s6(t)||!s6(t.snag.target)||t.weapon===`fist`?t.snag=null:function(e,t,n,r){let{target:i,name:a,r:o,spoke:s,index:c,load:l}=e.snag,u=m4(t,e,i),d=i.bike[a],f=a===`front`,p=s-d.angle,m=f?i.bike.steer:0,h=new D(0,o*Math.cos(p),o*Math.sin(p)).applyAxisAngle(l4,-m),g=new D(0,h.z/Math.cos(m),-h.y).applyAxisAngle(l4,-m),_=h.add(new D(0,.34+d.travel,-d.arm)),v=c==null?ai(e,d4)[e.attackSide<0?`L`:`R`].hand:e.chain.grip,y=c==null?e.weapon===`club`?.86:.67:(c+.5)*e1,b=u.local(v).sub(_),x=b.length()-y;b.normalize();let S=_.clone().sub(u.offset).applyQuaternion(u.rotation.clone().invert());if(c!=null){let t=e.chain.rings[c];t.push=S.clone().sub(t.pos).multiplyScalar(e.chain.mass/r).addScaledVector(t.vel,-e.chain.mass)}else e.snag.end=S;if(x<=0)return;let C=g.dot(b),w=u.drift.dot(b)-C*d.omega,T=Math.max(0,w+x/r)/(1/n.mass(e)+1/n.mass(i)+C*C/d.inertia),E=Math.min(T,l*r);d.omega+=C*E/d.inertia,r3(e,i,u,_,b.multiplyScalar(E),n,f),E<T&&o3(e)}(t,e,s,i)),t.weapon!==`chain`||!s6(t)){t.chain&&d1(t);return}let a=u1(t,i,r,o);if(!(t.snag||t.chainHit||!a.active||a.checked===a.version)){a.checked=a.version;for(let r of n){if(r===t||!s6(r)||Math.abs(r.s-t.s)>3.3||Math.abs(r.lateral-t.lateral)>3.1)continue;let n=s3(e,t,r,s,o.getMaterialInfo(`Fe`));if(n){t.chainHit=!0,B(t,r,l7.chain,n);break}}}}function H(){if(d.dead||d.wrecked)return d.finishPosition;let e=1;for(let t of y)t.dead||t.wrecked||(d.finished?t.finished&&t.finishOrder<d.finishOrder&&(e+=1):(t.finished||t.s>d.s)&&(e+=1));return e}function ne(){if(d.dead||d.finished)return;S.remove(d),d.crash=null,d.finished=!0,d.nitroActive=!1,d.braking=!1,d.wipeoutTimer=0,d.rollRad=0,d.finishOrder=++E,d.finishTimeS=C;let t=H(),n=Math.round(e.prizeCash*Math.max(.15,(13-t)/12));d.finishPosition=t,d.lastPrizeCash=n,d.cash+=n,N({kind:`finish`,position:t,prize:n,finishTimeS:C}),N({kind:`banner`,text:`FINISH #${t}! +$${n}`})}let re,ie=!1;function ae(e){(ie=e)&&(h=0),f?.setPaused(e)}async function U(t,n){let a=r,o=[...y,b],u=[{rider:d,input:n},...o.filter(s6).map(t=>({rider:t,input:l3(t,e,x,o,d)}))];for(let e of u)e.input=S.prepare(e.rider,e.input,t);let p=u.map(({rider:e})=>({lateral:e.lateralVel,speed:e.speedMs,front:e.bike.front.omega,rear:e.bike.rear.omega,steer:e.bike.steer,rollRate:e.bike.rollRate,yawRate:e.bike.yawRate})),h=i.run(e.id,t,l,u,async({state:n,input:r})=>(n.bike=structuredClone(n.bike),n.landing=await m_(n,e,r,t,s,l,f),[n])),g=c.predict([d,...o],t,a),_=await h.catch(async e=>{throw await g,e}),v=await g;if(S.inFlight()&&await S.finishStep(),m||ie||a!==r||!s6(d))return;let C=new Set;for(let e=0;e<_.length;e++){let{rider:t}=u[e];if(!s6(t))continue;let{ownedUpgrades:n,maxNitro:r,landing:i,...a}=_[e];a.lateralVel+=t.lateralVel-p[e].lateral,a.speedMs+=t.speedMs-p[e].speed;for(let n of[`front`,`rear`])a.bike[n].omega+=t.bike[n].omega-p[e][n];for(let n of[`rollRate`,`yawRate`,`steer`])a.bike[n]+=t.bike[n]-p[e][n];if(t.bike.packing!==a.bike.packing||t.bike.handMass!==a.bike.handMass){let{luggage:e,cargo:n,payload:r,packing:i,handMass:o}=t.bike;Object.assign(a.bike,{luggage:e,cargo:n,payload:r,packing:i,handMass:o,inertia:null})}Object.assign(t,a),S.apply(t,L),C.add(t)}await se(t,n,_[0].landing,C,v)}async function oe(){let e=r;try{for(;h>=1/120&&!ie&&!m&&!d.crash&&!d.wipeoutTimer&&!d.finished&&!d.busted;){let t=1/60;h-=t;let n=re;if(i?.stats.active)try{await U(t,n);continue}catch(t){if(m||e!==r)return;if(t.localAxle)throw t.cause;i.recover?i.recover(t):(i.stats.error=String(t),i.dispose()),console.warn(`[road] Reverting to local dynamics`,t),f||_()}let[a,o]=await Promise.all([G(d,n,t,f),c.predict([d,...y,b],t,e)]);m||e!==r||ie||d.crash||d.wipeoutTimer||await se(t,n,a,void 0,o)}}catch(t){if(await W(e,t))return;!m&&e===r&&g(t)}finally{p=!1,m&&f?.dispose()}}function G(t,n,r,i){let a=m_(t,e,S.prepare(t,n,r),r,s,l,i),o=e=>(S.apply(t,L),e);return i?a.then(o):o(a)}function K(e){let t=e.bike.heading,n;if(e.crash){let{poses:r,road:i,startS:a,startX:o}=e.crash,{pos:s,quat:c}=r.frame,l=i?.mapped&&i.locate(s);n=l,e.s=l?l.s:a-s.z,e.lateral=l?l.lateral:o+s.x;let u=new D(0,0,-1).applyQuaternion(c);t=Math.atan2(u.x,-u.z)-(l?l.yaw:0)}S.remove(e,!0),e.crash=null,e.wipeoutTimer=0,e.rollRad=e.lateralVel=e.speedMs=e.yAir=e.vyAir=e.pitchRad=0;let r=e.bike;e.bike=a_(r.model,r.damage),e.bike.luggage=r.luggage,e.bike.handMass=r.handMass,ir(e.bike,r.cargo),e.bike.heading=t,n&&Object.assign(e.bike,{worldX:n.x,worldZ:n.z,lastS:e.s,lastLateral:e.lateral}),e===d&&f?.attach(e)}function q(e){let t=e.crash;t&&!e.dead&&(t.trauma>=1||t.vitalLoss?(e.wrecked||(e===d&&(d.finishPosition=H()),e.finalDistance=e.s,e.finishTimeS=C),e.dead=!0):!e.wrecked&&(t.atRest||t.coreStill>.28)&&(t.separations.size||e.bike.damage.frontLost||e.bike.damage.rearLost)&&(e.injured=t.separations.size>0,e===d&&(d.finishPosition=H()),e.wrecked=!0,e===d&&!e.injured&&(d.cash=Math.max(0,d.cash-120),N({kind:`banner`,text:`BIKE TOTALED! −$120 TOW`})),e.finalDistance=e.s,e.finishTimeS=C))}function se(t,n,i,a,o){d.crash&&function(e,t){e.command=tp(e,t)||null}(d.crash,d.dead?{}:n),S.advance(t,d);for(let e of[...y,b])q(e),R(e),!e.crash?.settled&&!e.crash?.parked||e.dead||e.wrecked||d.dead||K(e);if(q(d),R(d),d.dead||d.wrecked&&d.crash)return;for(let e of[d,...y,b])e.bike.scrape=null;C+=t,b.strobePhase+=t*11,d.attackTimer>0&&(d.attackTimer=Math.max(0,d.attackTimer-t*(d.swingRate||1))),d.kickTimer>0&&(d.kickTimer=Math.max(0,d.kickTimer-t));let l=rc(e,d.s,d.lateral);if(d.surfaceMatKey=l.surfaceMatKey,d.hasPuddle=l.hasPuddle,d.finished||d.wrecked)d.nitroActive=!1,d.speedMs*=Math.max(0,1-1.6*t),d.s=Math.min(e.lengthM,d.s+d.speedMs*t),d.wheelAngle+=d.speedMs/.34*t,d.rollRad*=.9,(d.yAir>0||d.vyAir>0)&&(d.vyAir-=14.2245*t,d.yAir+=d.vyAir*t,d.yAir<=0&&(d.yAir=0,d.vyAir=0));else if(d.crash||d.wipeoutTimer>0){let t=d.crash,n=!t||t.settled||t.parked;d.s>=e.lengthM-6?ne():n&&(K(d),d.finished||(d.s>=e.lengthM-6?ne():s6(b)&&Math.abs(b.s-d.s)<15&&!d.busted&&(d.busted=!0,N({kind:`banner`,text:`BUSTED! -$100 FINE`}),d.cash=Math.max(0,d.cash-100))))}else if(!d.busted){let r=i??G(d,n,t);o6(d,e,s,c,L,t),r>4&&N({kind:`landing_sparks`,posWorld:[l.x,l.y+.1,l.z]}),(d.nitroActive||d.hasPuddle&&d.speedMs>18&&!d.yAir)&&N({kind:d.nitroActive?`nitro_plume`:`puddle_spray`,posWorld:[l.x-l.fwdX,l.y+(d.nitroActive?.4:.12),l.z-l.fwdZ],speedMs:d.speedMs});let a=T[w.length];if(a&&!d.crash&&d.s>=a.station){let e=C,t={...a,time:e,elapsed:e-(w.at(-1)?.time??0)};w.push(t),N({kind:`checkpoint`,split:t})}!d.finished&&d.s>=e.lengthM-6&&(!e.world||Math.abs(d.lateral)<=e.world.halfWidthAt(d.s,d.lateral))&&ne()}let u=[...y,b],f=null,p=11;for(let n of y){if(n.attackTimer>0&&(n.attackTimer=Math.max(0,n.attackTimer-t*(n.swingRate||1))),!s6(n)||(n.laneTimer-=t,n.laneTimer<=0&&(n.laneTimer=1.8+Math.random()*2.5,n.targetLane=(Math.random()-.5)*((e.halfWidth??6.75)*1.45)),a?.has(n)||G(n,l3(n,e,x,u,d),t),o6(n,e,s,c,L,t),!s6(n)))continue;!n.finished&&n.s>=e.lengthM-6&&(n.finished=!0,n.finishOrder=++E);let r=Math.abs(n.s-d.s),i=Math.abs(n.lateral-d.lateral);if(r<p&&(p=r,f=n),f6(d,n,s,L,e,t,c)&&N({kind:`scrape_sparks`,posWorld:[l.x,l.y+.65,l.z],speedMs:22}),s6(n)&&(n.attackCooldown-=t,!n.finished&&!n.snag&&n.attackCooldown<=0&&r<2.6&&i<2.6&&s6(d)&&d.yAir<1.35&&!d.finished&&!d.wrecked&&!d.busted)){n.attackCooldown=2.4+Math.random()*1.8,n.attackTimer=.34,n.attackSide=d.lateral>=n.lateral?1:-1;let e=l7[n.weapon]||l7.fist;V(n,d,e)}}f&&p<12&&(M=f),s6(b)&&(a?.has(b)||G(b,l3(b,e,x,u,d),t),o6(b,e,s,c,L,t),f6(d,b,s,L,e,t,c));for(let n=0;n<u.length;n++)for(let r=0;r<n;r++)f6(u[n],u[r],s,L,e,t,c);u.push(d);for(let e of u)te(e,u,t);for(let n of u){if(!s6(n))continue;u6(n,e,s,L,c,t);for(let r of e.props){if(r.broken||Math.abs(r.s-n.s)>4.2+Math.abs(n.speedMs)*t||Math.abs(r.lateral-n.lateral)>2.4+Math.abs(n.lateralVel)*t||!d6(n,r,e,s,L,c,t)||!r.broken)continue;r.kind===`fence`&&n===d&&j++;let i=rc(e,r.s,r.lateral);N({kind:r.kind===`fence`?`wood_break`:`prop_broken`,posWorld:[i.x,i.y+.8,i.z]})}let{stopLoad:r,stopPitch:i}=n.bike;(r||i)&&c.contact(n,g3(n),e=>{e||L(n,`suspension`)})}let m=[];for(let n of x)if(n.wreckTimer>0)n.wreckTimer=Math.max(0,n.wreckTimer-t);else{if(!S.approach(n)){let r=0;if(e.world){let i=n.oncoming?-1:1,a=Math.min(Math.abs(n.cruise),e.world.advisory(n.s+.3*n.speedMs,i));n.speedMs+=i*Math.max(-5*t,Math.min(2*t,a-i*n.speedMs));let o=e.world.frame(n.s);n.s+=n.speedMs*t/Math.max(.5,1-n.lateral*o.curvature),r=ds(e,n.s,n.oncoming)-ds(e,o.s,n.oncoming)}else n.s+=n.speedMs*t;if(m6(n,e,s,t,r),e.lengthM>1e4&&Math.abs(n.s-d.s)>4800&&!u.some(e=>Math.abs(n.s-e.s)<640)&&h6(e,d,n.s)||n.s<20||n.s>e.lengthM-30){g6(n,x,u,d,e);continue}}m.push(n)}for(let n of m)for(let r of u){let i=S.vehicle(n)?.vehicles.get(n.id),a=p6(r,n,s,L,i,e,t,c);if(a?.energyJ>150&&Math.abs(n.s-d.s)<60){let t=rc(e,n.s,n.lateral);N({kind:`car_crash`,posWorld:[t.x,t.y+1,t.z],fwdWorld:[t.fwdX,0,t.fwdZ],speedMs:r.speedMs,energyJ:a.energyJ})}}let h=c.finish(u,t,i===void 0?null:r,L,o);function g(){let e=d.bike.scrape;e&&e.slip>3&&e.impulse>0&&N({kind:`scrape_sparks`,posWorld:[l.x,l.y+.085,l.z],speedMs:e.slip})}return h?h.then(g):g()}return{bank:o,track:e,player:d,rivals:y,cop:b,traffic:x,step:function(e,t={}){let n=Math.min(.05,Math.max(.001,e));if(!(m||ie)){if(re=t,p)h=Math.min(.075,h+n);else return!f&&!i?.stats.active||d.finished||d.wrecked||d.busted||d.crash||d.wipeoutTimer>0?(h=0,S.inFlight()?S.finishStep().then(()=>{if(!m&&!ie)return se(n,t)}):se(n,t)):(h+=n,p=!0,oe())}},setPaused:ae,setDevice:function(e){if(!(m||e===r)){r=e,f?.setPaused(!1),f?.dispose(),f=null,c.close(),c.prepare(e),S.setDevice(e);for(let e of[d,...y])e.chain&&(e.chain.gpu?.dispose(),e.chain.gpu=null,e.chain.error=null);e&&!(i?.gpuWorker&&i.stats.active)&&(d.bike.solverError=null,_())}},debris:S.debris,vehicleScene:S.vehicle,get raceTime(){return C},get solver(){return f||i?.gpuWorker&&i.stats.active?`ulg-ppf`:`reduced`},dispose(){m=!0;for(let e of[d,...y])d1(e);ae(!1),c.close(),S.dispose(),p||f?.dispose()},triggerAttack:function(){if(!s6(d)||d.snag||d.attackTimer>0)return{hit:!1};let e=l7[d.weapon],t=z(e.reachLat,e.reachLong);d.attackSide=t?t.lateral>=d.lateral?1:-1:-d.attackSide,d.attackTimer=.34;let n=V(d,t,e);if(!n)return{hit:!1,weapon:e.id,pending:e.id===`chain`};if(t.attackTimer>0&&t.weapon!==`fist`&&e.id===`fist`){d.ownedUpgrades.add(t.weapon);let e=Object.keys(d.bike.cargo).find(e=>d.bike.cargo[e].id===t.weapon);if(e){let t={...d.bike.cargo};delete t[e],ir(d.bike,t)}F(d,t.weapon),F(t,`fist`),t.snag=null,d1(t),A++,N({kind:`banner`,text:`STOLE ${d.weapon.toUpperCase()}!`})}return{hit:!0,target:t.name,...n,weapon:e.id,stolen:A}},triggerKick:function(){if(!s6(d)||d.kickTimer>0)return{hit:!1};let e=z(2.5,2.3);d.kickSide=e&&e.lateral<d.lateral?-1:1,d.kickTimer=.32;let t=V(d,e,l7.fist,!0);return t?{hit:!0,target:e.name,...t,shove:!0}:{hit:!1}},triggerCrashDemo:function(){if(!s6(d))return;let t=x.find(e=>e.kind===`van`&&e.oncoming&&!S.vehicle(e)),n;if(d.speedMs=20,d.bike.front.omega=d.bike.rear.omega=d.speedMs/.34,t){let e=(d.speedMs+22)/60,n=gm(t)+d.bike.front.arm+.34;Object.assign(t,{s:d.s+n-e*.2,lateral:d.lateral,speedMs:-22,wreckTimer:0})}if(t&&d.yAir<=1.3){if(!(n=p6(d,t,s,L,null,e)))return}else n=s.impact(d,`Fe`,42,.26),L(d,`impact test`,1,{...n,car:t,nx:0,nz:1});let r=rc(e,d.s,d.lateral);N({kind:`car_crash`,posWorld:[r.x,r.y+.9,r.z],speedMs:d.speedMs,energyJ:n.energyJ})},applyUpgrades:P,buyUpgrade:function(e){if(e===`luggage`)return{ok:I.change(!0),cash:d.cash};if(d.dead||d.wrecked||d.busted)return{ok:!1,reason:`Race ended`};let t=u7.find(t=>t.id===e);return t?t.kind===`weapon`&&I.locked()?{ok:!1,reason:`Weapon in use`}:d.ownedUpgrades.has(t.id)?(t.kind===`weapon`&&I.select(t.weaponId),{ok:!0,equipped:!0}):d.cash<t.cost?{ok:!1,reason:`Insufficient cash`}:(d.cash-=t.cost,d.ownedUpgrades.add(t.id),t.kind===`weapon`&&I.select(t.weaponId),P(),t.stat===`nitro`&&(d.nitro=Math.min(d.maxNitro,d.nitro+40)),{ok:!0,cash:d.cash,weapon:d.weapon}):{ok:!1,reason:`Unknown upgrade`}},inventory:I,getPosition:H,getHudSnapshot:function(){return{simTimeS:C,supportError:c.error,splits:w,nextGate:T[w.length],speedMph:d.dead?0:Math.round(Math.hypot(d.speedMs,d.lateralVel)*2.23694),...s_(d.bike),position:H(),totalRacers:y.length+1,distanceRemainMi:Math.max(0,(e.lengthM-(d.finalDistance??d.s))/1609.344),distanceM:d.finalDistance??d.s,nitroPct:Math.round(d.nitro/d.maxNitro*100),weapon:d.weapon,weaponLabel:(l7[d.weapon]||l7.fist).label,cash:d.cash,surfaceMatKey:d.surfaceMatKey,frictionCoeff:d.frictionCoeff,tireTempK:d.tireTempK,focusedRival:M?{name:M.name,visible:Math.abs(M.s-d.s)<12}:null,combatHits:O,wipeouts:k,stolenWeapons:A,fenceBreaks:j,busted:d.busted,wrecked:d.wrecked,dead:d.dead,injured:!!d.injured,retirements:y.filter(e=>e.dead||e.wrecked).length,finished:d.finished,finishPosition:d.finishPosition,finishTimeS:d.finishTimeS,lastPrizeCash:d.lastPrizeCash}}}}function m7(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new L,l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let e in d.morphAttributes){if(!i.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;o[e]===void 0&&(o[e]=[]),o[e].push(d.morphAttributes[e])}if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=h7(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=h7(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function h7(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new E(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function g7(e,t){let n=[],r=new p;e.updateMatrixWorld(!0);let i=e.matrixWorld.clone().invert();e.traverseVisible(e=>{if(!e.isMesh||e.material.transparent||e.isInstancedMesh)return;let t=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();t.applyMatrix4(r.multiplyMatrices(i,e.matrixWorld));for(let e of Object.keys(t.attributes))e!==`position`&&e!==`normal`&&e!==`color`&&t.deleteAttribute(e);if(!e.material.vertexColors||!t.attributes.color){let n=new Float32Array(t.attributes.position.count*3);for(let t=0;t<n.length;t+=3)e.material.color.toArray(n,t);t.setAttribute(`color`,new ie(n,3))}n.push(t)});let a=new h(m7(n),new d({vertexColors:!0,roughness:.55,metalness:.32}));for(let e of n)e.dispose();let s=new o;return s.add(a,t.clone()),s.visible=!1,{root:s,body:a}}function _7(e,t,n,r,i,a){let{body:o,root:s}=e;s.visible=t.visible&&n&&t.position.distanceToSquared(r)>i*i,s.visible&&(t.visible=!1,s.position.copy(t.position),s.quaternion.copy(t.quaternion),a&&(o.position.copy(a.position),o.quaternion.copy(a.quaternion)))}var e9=()=>new D,t9=new D(0,1,0);function n9(e){return new d({color:e,metalness:.84,roughness:.27})}var r9=new i,i9=e9(),a9=e9(),o9=e9(),s9=e9(),c9=e9();function l9(e,t,n,r,i,a=!1,o,s=0){let c=a?1:Math.max(1,.85/i),l=a?1.25:2.35*c,u=r*(a?2.2:2.45*c),d=Math.hypot(l,u)*Math.cos(s),f=o===void 0?-l*t.fwdX+u*t.rightX:d*Math.sin(o),p=o===void 0?-l*t.fwdZ+u*t.rightZ:d*Math.cos(o),m=n.y+(a?.95:1.5*c)+Math.hypot(l,u)*Math.sin(s);if(e.world)for(let t=1;t<=4;t++){let r=t/4,i=e.world.ground(n.x+f*r,n.z+p*r);m=Math.max(m,n.y+(i.y-n.y)/r+.6)}else m=Math.max(m,t.y+(s<0?.55:1.55));return m=Math.max(m,_d(e)+.68),{eyeWorld:[n.x+f,m,n.z+p],targetWorld:n.toArray()}}function u9(e,t,n,r=0){let i=e.x-t.x,a=e.z-t.z,o=Math.hypot(i,a),s=Math.atan2(i,a);if(n===void 0)return s;if(o<.08||o>2.4)return n;let c=Math.atan2(Math.sin(s-n),Math.cos(s-n)),l=Math.max(0,Math.abs(c)-Math.PI/3);return n+Math.sign(c)*Math.min(l,2.8*r)}var d9={arm:[[-.2,20,24,0,2],[-.14,64,70,0,2],[0,83,86,0,2],[.17,82,87,0,2],[.2,79,87,0,3],[.23,78,85,0,3],[.24,75,81,0,1],[.34,71,77,-2],[.5,71,79,-6],[.68,64,71,-2],[.79,58,63,4,1],[.82,62,64,4],[.89,59,64,5],[1,61,63,3,1],[1.12,47,47,0,1],[1.16,21,23,0,1]],fore:[[-.12,27,27,0,1],[-.07,54,58,4,1],[0,63,67,4,1],[.17,68,72,3],[.31,64,69,0],[.44,59,62,0],[.49,58,61,0,1],[.5,59,62,0,1],[.54,64,67,0,2],[.61,63,65,0,2],[.63,60,63,0,1],[.79,53,56,0,1],[.82,54,58,0,3],[.85,54,57,0,3],[.88,49,51,0,1],[1,43,46,0,1],[1.06,32,34,0,1]],leg:[[-.14,56,57,0],[-.06,92,97,0],[.03,97,106,0],[.23,96,108,-5],[.44,89,100,-6],[.62,76,87,-7],[.68,71,82,-4,1],[.71,75,85,-3],[.75,70,79,0,1],[.78,74,84,0],[.81,73,80,0,3],[.84,76,84,-3,3],[.86,78,87,-4,2],[.99,78,89,-6,2],[1.09,62,68,-7,1],[1.15,30,36,0,1]],calf:[[-.12,36,39,0],[-.04,64,68,0],[0,72,76,0],[.12,71,80,5],[.24,74,83,9],[.32,74,81,8,1],[.34,77,83,7,2],[.4,76,83,6,2],[.42,71,78,5,1],[.5,69,74,4,1],[.67,60,66,1,1],[.73,58,64,0,3],[.76,58,64,0,3],[.78,55,62,0,1],[.87,51,59,0,1],[.92,57,62,0,1],[1.05,52,57,0,1]]},f9=()=>new d({vertexColors:!0,roughness:.58,metalness:.08}),p9=new M(0xf3edda),m9=new M(1053723),h9=new M(3423047);function g9(e,t,n,r=0){let i=r===2?.5:0,a=r===1?.5:1,o=d9[e].filter(([e])=>(!i||e>=i)&&(a===1||e<=a));r===1&&o.push([.511,o.at(-1)[1]*.91,o.at(-1)[2]*.91,0,1]),r===2&&o.unshift([.489,o[0][1]*.91,o[0][2]*.91,0,1]);let s=pr[e],c=[n.leather.color,m9,n.paint.color,p9],l=[],u=[],d=[];for(let[e,n,r,f,p=0]of o){let o=l.length/3;for(let m=0;m<16;m++){let h=m*2*Math.PI/16,g=Math.cos(h),_=Math.sin(h);l.push(g*n*.001,((i+a)/2-e)*s,(_*r+f)*.001);let v=t===`L`?-g:g,y=v<-.35&&p>=2?m9:!p&&v>.88?h9:c[p];if(u.push(y.r,y.g,y.b),o){let e=o+m,t=o+(m+1)%16;d.push(e-16,t-16,e,t-16,t,e)}}}let f=l.length/3-16;for(let e=1;e<15;e++)d.push(0,e+1,e,f,f+e,f+e+1);let p=new L;return p.setAttribute(`position`,new ie(l,3)),p.setAttribute(`color`,new ie(u,3)),p.setIndex(d),p.computeVertexNormals(),p}var _9=new D;function eS(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;_9.copy(t),_9[r]=0,_9.normalize();let l=.5*o/(o+s),u=1-_9.angleTo(e)/c;return Math.sign(_9[n])===1?u*l:s/(o+s)+l+l*(1-u)}var tS=class e extends V{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new D,c=new D,l=new D(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new D,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=eS(m,c,`z`,`y`,i,n),f[a+1]=1-eS(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-eS(m,c,`z`,`y`,i,n),f[a+1]=1-eS(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-eS(m,c,`x`,`z`,i,e),f[a+1]=eS(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-eS(m,c,`x`,`z`,i,e),f[a+1]=1-eS(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-eS(m,c,`x`,`y`,i,e),f[a+1]=1-eS(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=eS(m,c,`x`,`y`,i,e),f[a+1]=1-eS(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function nS(e,t,n,r=.06){return new tS(e,t,n,2,r)}function rS(e,t,n){let r=new h(new b(t,n),new c({map:e,transparent:!0,depthWrite:!1}));return r.rotation.x=-Math.PI/2,r.position.y=.035,r}function iS(e,t,n,r,i,a){let o=new h(t,n);return o.position.set(r,i,a),e.add(o),o}var aS=(e,t,n)=>new D(e,t,n),oS=(e,t=.48)=>new d({color:e,roughness:t});function sS(e,t,n,r,i){if(n.road?.mapped){let{origin:t}=n.road;if(e.position.set(t.x+r.x,t.y+r.y,t.z+r.z),i)e.quaternion.copy(i);else{let t=n.road.at(r.z,r.x);e.position.y+=t.height,e.quaternion.setFromEuler(new a(t.pitch,0,Math.atan(t.dx)))}return}let o=rc(t,n.startS-r.z,n.startX+r.x),s=i&&n.road?.at(r.z,r.x);e.position.set(o.x,o.y+r.y-(s?.height||0),o.z),e.quaternion.setFromEuler(new a(o.pitch-(s?.pitch||0),-o.yaw,0,`YXZ`)),i&&e.quaternion.multiply(i)}function cS({field:e},t){let n=f.clamp(t.x*6+3,0,6),r=f.clamp(t.y*6+3,0,6),i=f.clamp(t.z*4+2,0,4),a=0;for(let t=0;t<8;t++){let o=Math.min(6,Math.floor(n)+(t&1)),s=Math.min(6,Math.floor(r)+(t>>1&1)),c=Math.min(4,Math.floor(i)+(t>>2)),l=(t&1?n%1:1-n%1)*(t&2?r%1:1-r%1)*(t&4?i%1:1-i%1);a+=l*e[(s*7+o)*5+c]}return a}function lS(e,t=e.quaternion,n=!0){n&&(e.geometry=e.geometry.clone());let r=e.geometry;r.computeBoundingBox();let i=r.boundingBox.getSize(aS()),a=r.attributes.position,o=a.array.slice(),s=aS(),c=aS(),l=new u,d,f;return(e,n=0)=>{if(e===d&&n===f)return;d=e,f=n;let u=e?.direction.clone().applyQuaternion(t.clone().invert());u&&l.setFromUnitVectors(u,aS(0,0,1));let p=u?.clone().multiply(i).length();for(let t=0;t<a.count;t++)s.fromArray(o,t*3),u&&(c.copy(s).divide(i).applyQuaternion(l),s.addScaledVector(u,cS(e,c)*p/.072)),s.y-=n*(s.z/i.z)**2,a.setXYZ(t,s.x,s.y,s.z);a.needsUpdate=!0,r.computeVertexNormals(),r.computeBoundingBox(),r.computeBoundingSphere()}}var uS={chassis:`frame`,tank:`frame`,engineBlock:`frame`,fairing:`nose`,tail:`tail`};function dS(e,t){return e===`nose`?t.fork*.38:t.frame*.42}function fS(e,t){let n={},r=new o,a={},s=[],c=[],l={},d={},f=oS(0xe2ceb2),p=oS(0x9f0717,.31),m=oS(0xc23a45,.28),g=e=>{let t=a[e]=new o;return r.add(t),t},v=(e,t,n,r=0,i=0,a=0)=>{let o=new h(t,n);return o.position.set(r,i,a),e.add(o),o};for(let e of[`frame`,`nose`,`tail`,`front`,`rear`,`slider`,`swingarm`,`pelvis`,`torso`,`neck`,`head`])g(e);let y=[];for(let t of e.bodyTilt.children){if(t.userData.handheld||[e.rider,e.nitroFlame,e.secondFlame].includes(t)||t.position.z<-1)continue;let n=t.userData.mount||(t===e.fWheel?`front`:t===e.rWheel?`rear`:t.position.z<-.4?`nose`:t.position.z>.58?`tail`:`frame`);a[n]||g(n);let r=t.clone();r.visible=!0,a[n].add(r),s.push({copy:r,target:n,position:t.position.clone()});for(let[n,i]of Object.entries(uS))t===e[n]&&y.push({apply:lS(r),panel:i})}let b=e.torso.clone(),x=e.neck.clone(),S=e.head.clone();x.position.set(0,0,0),a.neck.add(x),l.neck=lS(x),b.position.set(0,0,0),S.position.set(0,0,0),a.torso.add(b),a.head.add(S),l.torso=lS(b.children[0],b.quaternion);let C=e.suit.hips.clone();C.position.set(0,0,0),a.pelvis.add(C),l.pelvis=lS(C);let w=S.children.map(e=>lS(e));l.head=e=>w.forEach(t=>t(e));function T(e,t,n,r,i,a){let s=new o;s.position.y=n,e.add(s),v(s,new k(r*1.05,12,8),p).scale.y=.72,v(s,new k(.8*r,10,6),m,0,i*r*.51,0).scale.y=.46;let l=v(s,new re(.013,.018,1.65*r,8),f,0,i*r*.86,r*.4);l.rotation.x=i*.48,c.push({key:t,wound:s,severed:a,shaft:l})}for(let t of[`L`,`R`])for(let[n,r,i]of[[`arm`,.073,pr.arm],[`fore`,.063,pr.fore/2],[`fore`+t+`Tip`,.063,pr.fore/2],[`leg`,.087,pr.leg],[`calf`,.069,pr.calf/2],[`calf`+t+`Tip`,.069,pr.calf/2]]){let s=n.endsWith(`Tip`)?n:n+t,c=new o;g(s).add(c);let u=d[s]={segment:c},f=n.replace(/[LR]Tip$/,``),p=f===n?+(n===`fore`||n===`calf`):2;if(l[s]=lS(v(c,g9(f,t,e.suit,p),e.suit.material),c.quaternion),T(c,s,i/2,r,1,!1),n.endsWith(`Tip`)||T(c,n===`arm`?`fore`+t:n===`leg`?`calf`+t:s+`Tip`,-i/2,r,-1,!0),n.endsWith(`Tip`)){let r=n.startsWith(`calf`);u.end=e.suit.bones[t][r?`boot`:`hand`].clone(),a[s].add(u.end),u.toe=r?-.068:0}}let E,D=v(r,new k(.073,14,9),p);D.scale.set(1.35,1,.85);let O=new I(new k(1,7,5),p,64);O.frustumCulled=!1,r.add(O);let j=new i;for(let e of Object.keys(a)){let i=e===`frame`?1.25:e===`torso`?.96:e===`head`?.68:.5,a=n[e]=rS(t,i,i*1.25);r.add(a)}let M=aS(0,-1,0),N,P;return r.visible=!1,{root:r,nodes:a,head:S,update:function(e,t,o){if(r.visible=!!t,!t)N=null;else{if(N!==t){{let{pose:e,poses:n}=t;b.rotation.set(-e.tuck,0,e.shift,`ZXY`),b.position.subVectors(e.torso,n.torso.origin),x.quaternion.copy(b.quaternion),S.rotation.set(-e.tuck*.19,0,e.shift*.7);for(let[e,{segment:t,end:r,toe:i}]of Object.entries(d)){let{span:a,offset:o}=n[e];t.position.copy(o),t.quaternion.setFromUnitVectors(M,a.clone().normalize()),r&&(r.position.copy(o).addScaledVector(a,.5),r.position.z+=i)}}for(let[e,r]of Object.entries(a))r.visible=n[e].visible=!!t.poses[e];for(let{copy:e,target:n,position:r}of s){let i=t.poses[n];i&&(i.rotation?(e.position.set(0,0,0),e.rotation.copy(i.rotation)):e.position.copy(r).sub(i.origin))}N=t,P=void 0}if(P!==t.mpm){P=t.mpm;for(let{apply:e,panel:n}of y)e(t.dents?.[n]||P?.regions[n],dS(n,o));for(let[e,t]of Object.entries(l))t(P?.regions[e]);a.frame.scale.z=1-o.frame*.26,a.nose.scale.z=1-o.fork*.47}for(let r of t.parts){if(r.car||r.strand)continue;let i=a[r.name],o=n[r.name];sS(i,e,t,r.pos,r.quat),j.position.copy(r.pos),j.position.y=.023,sS(o,e,t,j.position),o.rotateX(-Math.PI/2);let s=Math.max(0,i.position.y-o.position.y);o.material.opacity=.64/(1+s*s),o.scale.setScalar(1+.4*s)}for(let{key:e,wound:n,severed:r,shaft:i}of c)n.visible=r?t.separations.has(e):t.wounds.has(e),i.visible=t.injuries.has(e);D.visible=!!t.strand,t.strand&&((E||=function(e,t,n){let r=Array.from({length:t.segments.length+1},()=>aS()),a=new A(r),o=3*t.segments.length,s=new L,c=[],l=new ie(new Float32Array(3*(o+1)*9),3);s.setAttribute(`position`,l.setUsage(_));for(let e=0;e<o;e++)for(let t=0;t<9;t++){let n=e*9+t,r=e*9+(t+1)%9;c.push(n,r,n+9,r,r+9,n+9)}s.setIndex(c);let d=new h(s,n);e.add(d);let f=new i,p=new u,m=aS(),g=aS(),v=aS(),y=aS(),b=aS();return{tube:d,update:function(e,t){for(let n=0;n<r.length;n++)sS(f,e,t,ob(t.strand,n,b),p),r[n].copy(f.position);v.set(1,0,0);for(let e=0;e<=o;e++){a.getPoint(e/o,g),a.getTangent(e/o,m),v.projectOnPlane(m),v.lengthSq()<1e-8&&v.set(0,1,0).projectOnPlane(m),v.normalize(),y.crossVectors(m,v);let t=.021*(e===o?.01:1-.045*Math.cos(e*3));for(let n=0;n<9;n++){let r=n*Math.PI*2/9;b.copy(g).addScaledVector(v,Math.cos(r)*t).addScaledVector(y,Math.sin(r)*t),l.setXYZ(e*9+n,b.x,b.y,b.z)}}l.needsUpdate=!0,s.computeVertexNormals(),s.computeBoundingSphere()}}}(r,t.strand,m)).update(e,t),sS(D,e,t,ob(t.strand,0,j.position),t.strand.source.quat)),E&&(E.tube.visible=!!t.strand),O.count=t.drops?.length||0,t.drops?.forEach((n,r)=>{sS(j,e,t,n);let i=.008+.006*(r*.618%1);j.scale.setScalar(i),n.y<.016&&j.scale.set(2.6*i,.002,3.2*i),j.updateMatrix(),O.setMatrixAt(r,j.matrix)}),O.instanceMatrix.needsUpdate=!0}}}}function pS(e,t,n,r,i){let a=new o;for(let e of t.bodyTilt.children){if(e.userData.mount!==r.name)continue;let t=e.clone();t.visible=!0,t.position.sub(r.origin),a.add(t)}let s=rS(i,.65,.82),c=r.pos.clone();return e.add(a,s),()=>{sS(a,n,r,r.pos,r.quat),c.copy(r.pos),c.y=.02,sS(s,n,r,c),s.rotateX(-Math.PI/2)}}function mS(e,t,{from:n=0,to:r=e.lengthM,lift:i=0,profile:a}={}){let o=[],s=[],c=[],l=[],u=t.length,d=new M;for(let f=n,p=0;;p++){let n=rc(e,f);for(let e=0;e<u;e++){let r=t[e],m=a?a(n,e,d):0,h=hs(r);if(o.push(n.x+n.rightX*h+(r-h),n.y+i+m,n.z+n.rightZ*h),a&&s.push(d.r,d.g,d.b),c.push(e/(u-1),f*.085),p&&e){let t=(p-1)*u+e-1;l.push(t,t+1,t+u,t+1,t+u+1,t+u)}}if(f>=r)break;f=Math.min(r,(Math.floor(f/4)+1)*4)}let f=new L;return f.setAttribute(`position`,new ie(o,3)),f.setAttribute(`uv`,new ie(c,2)),a&&f.setAttribute(`color`,new ie(s,3)),f.setIndex(l),f.computeVertexNormals(),f}function hS(e,t,{from:n,to:r,inner:i=0,outer:a=96}={}){let o=i?[]:[cs,ls];for(let e=i||12;e<=a;e+=4)o.push(e);let s=t<0?o.reverse().map(e=>-e):o,c=new M(e.groundHex),l=new M(e.cliffHex),u=c.clone().lerp(new M(0x9b8871),.58);return mS(e,s,{from:n,to:r,profile(t,n,r){let i=s[n],a=Math.sin(t.s*.044+i*.18)+.36*Math.sin(t.s*.13),o=Math.sin(t.s*4.61+i*5.3);if(r.copy(Math.abs(i)<=9.55?u:Math.abs(i)<38?c:l),r.multiplyScalar(1+.13*o+.12*a),e.treeKind===`redwood`&&Math.abs(i)>9.55){let e=Math.sin(t.s*.33+i*.51)+Math.cos(i*.65-t.s*.23);r.multiplyScalar(.62+.15*e)}return rc(e,t.s,i).y-t.y}})}function gS(e,t,n){let r=[],i=[],a=[],o=(e,t,a,o)=>{r.push(e,t,a),i.push(o*(1+.04*n),o,o*.92)};o(0,t,0,1.19),o(0,t*.18,0,.34);for(let r=0;r<20;r++){let i=2*Math.PI*r/20,s=e*(r%2?.56:.92)*(1+.13*Math.sin(7*r+n)),c=t*((r%2?.26:.04)+.062*Math.cos(13*r+n*9));o(s*Math.cos(i),c,s*Math.sin(i),r%2?.6:1.05+Math.sin(i+n)*.23);let l=r+2,u=2+(r+1)%20;a.push(0,u,l,1,l,u)}let s=new L;return s.setAttribute(`position`,new ie(r,3)),s.setAttribute(`color`,new ie(i,3)),s.setIndex(a),s.computeVertexNormals(),s}function _S(e){if(!e)return;let t=new Set,n=new Set;e.traverse(e=>{e.isInstancedMesh&&e.dispose(),e.geometry&&t.add(e.geometry);let r=Array.isArray(e.material)?e.material:e.material?[e.material]:[];for(let e of r)n.add(e)});for(let e of t)try{e.dispose()}catch{}for(let e of n)try{e.dispose()}catch{}}var eC=null;function tC(e,t,n=!1,r){let a=new o,s=new o,l=rS(t,1.9,3.25);a.add(s,l);let u=new d({color:e,metalness:.72,roughness:.28}),f=new d({color:0xb8c0cc,metalness:.88,roughness:.22}),p=new d({color:1447964,metalness:.05,roughness:.9}),m=new d({color:n?1920728:2040877,metalness:.12,roughness:.62}),g=new d({color:n?0xf8fafc:e,metalness:.55,roughness:.22}),v=new P(.244,.096,12,24),y=new re(.08,.08,.18,10),x=new V(.04,.56,.04),S=e=>{let t=new o;t.position.set(0,.34,e);let n=new h(v,p);n.rotation.y=Math.PI*.5;let r=new h(y,f);r.rotation.z=Math.PI*.5,t.add(n,r);for(let e=0;e<3;e+=1){let n=new h(x,f);n.rotation.x=e/3*Math.PI,t.add(n)}return t},T=am(r),E=S(-T.front),O=S(T.rear),M=[],N=new o;N.position.set(0,1.02,-.46),s.add(N),s.add(E,O);let F=new h(nS(.46,.34,1.38,.13),u);F.position.set(0,.64,.02);let L=new h(nS(.56,.44,.62,.14),u);L.position.set(0,.88,-.45),L.rotation.x=.25;let ee=new d({color:988970,metalness:.9,roughness:.12,transparent:!0,opacity:.34}),R=new h(new V(.46,.26,.06),ee);R.position.set(0,1.15,-.58),R.rotation.x=-.55;let z=new d({color:1120295,metalness:.45,roughness:.55}),te=new c({color:0xfbbf24}),H=new h(new re(.065,.065,.05,10),z);H.rotation.x=1.05,H.position.set(-.09,1.06,-.51);let ie=H.clone();ie.position.x=.09;let ae=new h(new B(.048,10),te);ae.position.set(-.09,1.07,-.478),ae.rotation.x=-.5;let U=ae.clone();U.position.x=.09;let oe=new h(new V(.11,.07,.03),f);oe.position.set(-.42,1.14,-.48);let W=oe.clone();W.position.x=.42;let G=new re(.032,.028,.68,8),K=new h(G,f);K.position.set(-.18,.66,-.66),K.rotation.x=.34;let q=K.clone();q.position.x=.18;let se=new h(new re(.025,.025,.78,8),f);se.rotation.z=Math.PI*.5,se.position.set(0,1.02,-.46);let ce=new re(.034,.034,.14,8),J=new h(ce,p);J.rotation.z=Math.PI*.5,J.position.set(-.36,1.02,-.46);let le=J.clone();le.position.x=.36;let ue=new h(new V(.24,.13,.06),new c({color:0xfff4cc}));ue.position.set(0,.88,-.77);let de=new h(new b(2.2,6.8),new c({map:function(){if(eC)return eC;let e=document.createElement(`canvas`);e.width=64,e.height=128;let t=e.getContext(`2d`),n=t.createLinearGradient(32,128,32,0);return n.addColorStop(0,`rgba(255, 244, 196, 0.34)`),n.addColorStop(.55,`rgba(255, 232, 165, 0.14)`),n.addColorStop(1,`rgba(255, 232, 165, 0.0)`),t.fillStyle=n,t.beginPath(),t.moveTo(26,128),t.lineTo(38,128),t.lineTo(62,0),t.lineTo(2,0),t.closePath(),t.fill(),eC=new ne(e),eC.colorSpace=C,eC}(),transparent:!0,opacity:.65,depthWrite:!1,blending:2}));de.rotation.x=-Math.PI*.5,de.position.set(0,.05,-4.3);let fe=new h(nS(.44,.26,.66,.13),u);fe.position.set(0,.92,-.05);let pe=new h(new V(.4,.26,.42),f);pe.position.set(0,.52,-.08);let me=new h(new re(.06,.075,.85,8),f);me.rotation.x=Math.PI*.5+.12,me.position.set(-.28,.45,.58);let he=me.clone();he.position.x=.28;let Y=new h(new V(.28,.11,.08),new c({color:0xff2211})),ge=new h(nS(.48,.16,.72),p);ge.position.set(0,.838,.37);let _e=new h(nS(.52,.235,.64,.105),u);_e.position.set(0,.86,.67),_e.rotation.x=-.22,Y.position.set(0,.932,.99);let et=new B(.049,12);for(let e of[-1,1]){let t=new h(et,p);t.position.set(e*.28,.399,1.008);let n=new h(nS(.06,.105,.77),f);n.position.set(e*.156,.426,.41),n.rotation.x=.22;let r=new h(new re(.014,.014,.16,6),f);r.position.set(e*.395,1.08,-.47),r.rotation.z=-e*.4,M.push(n),s.add(t,n,r)}_e.userData.mount=Y.userData.mount=`tail`,s.add(ge,_e),r&&function(e,t){let{bodyTilt:n,frameMat:r,tireMat:a,steelMat:o,tail:s,tank:c,saddle:l,fairing:u,windscreen:d,fWheel:f,rWheel:p,tailLight:m}=t,g;function _(e,t,r,i,a,o,s,c=.025){let l=new h(nS(a,o,s,c),e);return l.position.set(t,r,i),g&&(l.userData.mount=g),n.add(l),l}if(e===`cruiser`){l.position.y-=.07,c.scale.set(1.24,1.04,1.12),s.scale.set(1.24,.72,1.06),s.rotation.x=0,d.visible=!1,u.scale.set(.73,.8,.88),p.scale.x=1.42;for(let e of[-1,1]){let t=_(a,e*.36,.68,.64,.2,.36,.56,.052);t.rotation.x=-.08,_(o,e*.36,.79,.64,.21,.035,.57),_(o,e*.38,.38,.11,.17,.046,.44)}}if(e===`sport`){s.scale.set(.73,.74,.96),s.rotation.x=-.38,s.position.y+=.05,m.position.y+=.07,u.scale.set(1.28,1.15,1),p.scale.x=1.24;for(let e of[-1,1])_(r,e*.24,.54,-.23,.12,.43,.69,.055).rotation.x=-.44,_(a,e*.296,.58,-.23,.028,.15,.35).rotation.x=-.69}if(e===`tour`||e===`adventure`){let t=e===`tour`;d.scale.set(1.3,1.75,1),d.position.y+=.11;for(let e of[-1,1]){g=null,_(o,e*.24,.78,.66,.028,.03,.48,.009),_(o,e*.24,.735,.81,.03,.14,.03,.008).rotation.x=.38,g=e<0?`pannierL`:`pannierR`;let[n]=Z[g].center;_(t?r:o,...Z[g].center,...Z[g].size,t?.08:.025),_(a,n,.9,.68,.297,.054,.66),_(m.material,n,.8,1.006,.2,.048,.02),_(a,n,.89,1.013,.09,.092,.023)}t&&(g=`topBox`,_(r,...Z[g].center,...Z[g].size,.078),_(a,0,1.11,.84,.75,.035,.39),_(m.material,0,1.11,1.04,.47,.049,.02))}if(g=null,e===`dirt`||e===`adventure`){let t=e===`dirt`;t&&(s.scale.set(.54,.52,1.1),l.scale.set(.62,.85,1.1),d.visible=!1,u.scale.set(.62,.95,.78),c.scale.set(.71,.92,1),m.scale.set(.7,.43,1)),_(r,0,.81,-.86,.22,.058,.58).rotation.x=.05,_(o,0,.33,-.12,.44,.056,.48);for(let e of[f,p]){t&&(e.scale.x=.74);let n=new I(new V(.105,.043,.041),a,40),r=new i;for(let e=0;e<40;e++){let t=e*Math.PI/20;r.position.set(e%2==0?.039:-.039,.32*Math.cos(t),.32*Math.sin(t)),r.rotation.x=t,r.updateMatrix(),n.setMatrixAt(e,r.matrix)}e.add(n)}}}(r.model,{bodyTilt:s,frameMat:u,tireMat:p,steelMat:f,tail:_e,tank:fe,saddle:ge,fairing:L,windscreen:R,fWheel:E,rWheel:O,tailLight:Y});let tt=new h(new j(.069,.75,12),new c({color:3718648,transparent:!0,opacity:.88}));tt.rotation.x=Math.PI*.5,tt.position.set(-.28,.4,1.38);let nt=tt.clone();nt.position.x=.28,s.add(nt),tt.visible=!1,s.add(F,L,R,H,ie,ae,U,oe,W,K,q,se,J,le,ue,de,fe,pe,me,he,Y,tt);for(let e of[se,J,le])N.attach(e);let{rider:rt,torso:it,neck:at,head:ot,armL:st,armR:ct,suit:lt,fit:X}=function(e,t){let n=new o,r=new d({color:0xf4edd4,roughness:.4}),i=new d({color:1053984,roughness:.52}),a=new d({color:1848405,metalness:.74,roughness:.13}),s=new o;iS(s,nS(.394,.484,.256,.109),e,0,.005,0),iS(s,nS(.45,.156,.273,.074),t,0,.147,0),iS(s,nS(.275,.337,.078),i,0,.018,.118);let c=iS(n,new re(.067,.084,.16,14),i,0,0,0);for(let e of[-1,1]){let n=iS(s,nS(.127,.044,.016),r,.056*e,.088,.158);n.rotation.z=e*.46;let i=n.clone();i.position.y-=.075,i.material=t,s.add(i)}let l=iS(n,nS(.384,.194,.248,.078),e,0,0,0);iS(l,nS(.39,.07,.251),i,0,.063,0);let u=new o,f=new k(.151,20,14);iS(u,f,t,0,0,0).scale.set(1,1.095,1.17),iS(u,f,i,0,-.058,-.01).scale.set(.99,.67,1.18),iS(u,f,a,0,.012,-.056).scale.set(1.025,.44,1),iS(u,nS(.224,.073,.142),t,0,-.084,-.101),iS(u,f,r,0,.005,0).scale.set(.35,1.11,1.186),iS(u,f,i,0,.008,0).scale.set(.15,1.1,1.193),n.add(s,u);let p=ti(),m={},h=new D(0,-1,0),g=new D,_={leather:e,paint:t,material:f9(),bones:m,hips:l};function v(e,t){let r=new o;return iS(r,g9(e,t,_),_.material,0,0,0),n.add(r),r}for(let a of[`L`,`R`]){let o=a===`L`?-1:1,s=v(`arm`,a),c=v(`fore`,a),l=v(`leg`,a),u=v(`calf`,a),d=iS(n,nS(.124,.113,.148,.05),i,0,0,0);iS(d,nS(.105,.042,.098,.018),t,0,.043,-.018),iS(d,nS(.044,.065,.092,.02),e,-o*.056,-.008,.017);let f=iS(n,nS(.141,.146,.308,.046),i,0,0,0);iS(f,nS(.147,.039,.313,.018),e,0,-.058,0),iS(f,nS(.023,.059,.104),r,o*.068,.006,.065),m[a]={upper:s,fore:c,thigh:l,shin:u,hand:d,boot:f}}function y(e,t,n){e.position.lerpVectors(t,n,.5),e.quaternion.setFromUnitVectors(h,g.subVectors(n,t).normalize())}return{rider:n,torso:s,neck:c,head:u,fit:function(e){ai(e,p),l.position.copy(p.pelvis),s.position.copy(p.torso),s.rotation.set(-p.tuck,0,p.shift,`ZXY`),c.position.copy(p.neck),c.quaternion.copy(s.quaternion),u.position.copy(p.head),u.rotation.set(-p.tuck*.19,0,p.shift*.7);for(let e of[`L`,`R`]){let{upper:t,fore:n,thigh:r,shin:i,hand:a,boot:o}=m[e],{shoulder:s,elbow:c,hip:l,knee:u,ankle:d}=p[e];y(t,s,c),y(n,c,p[e].hand),y(r,l,u),y(i,u,d),a.position.copy(p[e].hand),o.position.copy(d),o.position.z-=.068}return p},suit:_,armL:m.L.hand,armR:m.R.hand}}(m,g),ut=function(e){let t=new A(Array.from({length:20},(e,t)=>a1(t/20)),!0),n=new I(new w(t,20,t1,6,!0),n9(0xf1eade),16);n.instanceMatrix.setUsage(_),n.frustumCulled=!1;let r=new o,i=new o,a=new d({color:0xaa5d2b,roughness:.78}),s=n9(0xc0ccd7),c=new d({color:1909289,roughness:.68});function l(e,t,n,r,i,a){let o=new h(new re(n,t,i-r,10),a);o.position.y=(r+i)/2,e.add(o)}l(r,.017,.039,-.065,.86,a),l(r,.02,.023,-.054,.14,c),l(r,.038,.039,.76,.781,s),l(i,.015,.015,-.065,.63,s),l(i,.017,.017,-.03,.14,c);let u=new h(new P(.048,.015,8,12,Math.PI*.84),s);u.position.set(-.048,.63,0),i.add(u);for(let t of[n,r,i])t.visible=!1,t.userData.handheld=!0,e.add(t);let f=e9(),p=e9();return(e,t)=>{if(n.visible=e.weapon===`chain`&&!!e.chain,r.visible=e.weapon===`club`,i.visible=e.weapon===`crowbar`,n.visible&&function(e,t){let{rings:n,grip:r}=t,i=i9.copy(r);for(let t=0;t<16;t++){let r=n[t],a=n[t+1];o9.copy(t9).applyQuaternion(r.quat),a9.copy(r.pos).addScaledVector(o9,-e1/2),a&&(s9.copy(t9).applyQuaternion(a.quat).multiplyScalar(e1/2).add(a.pos),a9.lerp(s9,.5)),r9.position.lerpVectors(i,a9,.5),c9.subVectors(i,a9),r9.scale.y=Math.max(.7,c9.length()/e1),r9.quaternion.setFromUnitVectors(o9,c9.normalize()).multiply(r.quat),r9.updateMatrix(),e.setMatrixAt(t,r9.matrix),i.copy(a9)}e.instanceMatrix.needsUpdate=!0}(n,e.chain),!r.visible&&!i.visible)return;let a=r.visible?r:i;f4(e,t,f,p),e.snag?.end&&p.copy(e.snag.end),a.position.copy(f),a.quaternion.setFromUnitVectors(t9,p.sub(f).normalize())}}(s);s.add(rt);let dt=null,ft=null;return n&&((dt=new h(new k(.12,8,8),new c({color:0xff2222}))).position.set(-.24,1.24,-.58),(ft=new h(new k(.12,8,8),new c({color:2254591}))).position.set(.24,1.24,-.58),s.add(dt,ft)),{root:a,bodyTilt:s,bars:N,swingarms:M,forkL:K,forkR:q,chassis:F,tank:fe,fairing:L,windscreen:R,headLens:ue,engineBlock:pe,shadow:l,tail:_e,tailLight:Y,secondFlame:nt,fWheel:E,rWheel:O,rider:rt,torso:it,neck:at,head:ot,armL:st,armR:ct,suit:lt,fit:X,equip:ut,nitroFlame:tt,strobeL:dt,strobeR:ft}}function nC(e,{container:t=document.body}={}){let n=e,r=new N({antialias:!0});r.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),r.setSize(window.innerWidth,window.innerHeight),r.toneMapping=4,r.toneMappingExposure=1.08,t.appendChild(r.domElement);let a=new g;r.xr.setReferenceSpaceType(`local`);let w=new o,E=function(e){let t=document.createElement(`canvas`);t.width=768,t.height=144;let n=t.getContext(`2d`),r=new ne(t);r.colorSpace=C,r.generateMipmaps=!1,r.minFilter=ft;let i=new c({map:r,toneMapped:!1,transparent:!0}),a=new h(new b(.64,.12),i);a.visible=!1,a.position.set(0,-.31,-1.02),a.rotation.x=-.28,a.renderOrder=10,e.add(a);let o;return{show:function(e,t){if(a.visible=t,!t)return;let i=e.player,s=i.dead?`FATAL CRASH`:i.wrecked?`OUT OF RACE`:i.busted?`BUSTED`:i.finished?`FINISH #`+i.finishPosition:``,c=Math.round(Math.hypot(i.speedMs,i.lateralVel)*2.237),l=s||(i.crash?`RIDER DOWN`:c+` MPH   G`+i.bike.gear+`   #`+e.getPosition()+`   `+i.weapon.toUpperCase()),u=s?`A  /  Replay race`:e.raceTime>0?`LT Kick    RT Strike    R grip Nitro`:`Left stick to ride    /    Right stick to lean`,d=l+u;d!==o&&(o=d,n.clearRect(0,0,768,144),n.fillStyle=`#07101aed`,n.beginPath(),n.roundRect(0,0,768,144,23),n.fill(),n.textAlign=`center`,n.fillStyle=s?`#ffa998`:`#ffbf54`,n.font=`bold 50px system-ui`,n.fillText(l,384,66,738),n.fillStyle=`#ecf4fc`,n.font=`600 27px system-ui`,n.fillText(u,384,115,732),r.needsUpdate=!0)},dispose:function(){a.removeFromParent(),a.geometry.dispose(),i.dispose(),r.dispose()}}}(w),A=new y(66,window.innerWidth/Math.max(1,window.innerHeight),.15,480),j=new y(66,1,.15,480);w.add(A),a.add(w);let P=null;try{let e=new R(r),t=new H;try{P=e.fromScene(t,.035)}finally{t.dispose(),e.dispose()}a.environment=P.texture,a.environmentIntensity=.68}catch{}let B=function(){let e=document.createElement(`canvas`);e.width=512,e.height=512;let t=e.getContext(`2d`);t.fillStyle=`#2c2f36`,t.fillRect(0,0,512,512);for(let e=0;e<32e3;e+=1){let n=Math.imul(e^e<<13,73244475),r=32+(n>>>6&31);t.fillStyle=`rgb(${r},${r+1},${r+3})`,t.fillRect((n>>>12)%512,(n>>>22)%512,2,2)}t.fillStyle=`rgba(18, 20, 24, 0.21)`,t.fillRect(96,0,48,512),t.fillRect(190,0,48,512),t.fillRect(280,0,48,512),t.fillRect(374,0,48,512),t.fillStyle=`#e2e8f0`,t.fillRect(18,0,10,512),t.fillRect(484,0,10,512),t.fillStyle=`#f59e0b`,t.fillRect(245,0,6,512),t.fillRect(261,0,6,512);let n=new ne(e);n.wrapS=ee,n.wrapT=x,n.colorSpace=C,n.anisotropy=4;let r=t.getImageData(0,0,512,512).data,i=new Float32Array(262144);for(let e=0;e<262144;e+=1){let t=e*4;i[e]=(r[t]*.299+r[t+1]*.587+r[t+2]*.114)/255}let a=new Uint8Array(1048576),o=(e,t)=>i[(t+512)%512*512+(e+512)%512];for(let e=0;e<512;e+=1)for(let t=0;t<512;t+=1){let n=(o(t+1,e)-o(t-1,e))*2.2,r=(o(t,e+1)-o(t,e-1))*2.2,i=-n,s=1/Math.hypot(i,r,1),c=(e*512+t)*4;a[c]=Math.round((i*s*.5+.5)*255),a[c+1]=Math.round((r*s*.5+.5)*255),a[c+2]=Math.round((s*.5+.5)*255),a[c+3]=255}let s=new U(a,512,512,S);return s.wrapS=ee,s.wrapT=x,s.colorSpace=``,s.needsUpdate=!0,{map:n,normalMap:s}}(),oe,W=function(){let e=document.createElement(`canvas`);e.width=e.height=64;let t=e.getContext(`2d`),n=t.createRadialGradient(32,32,0,32,32,32);return n.addColorStop(0,`#03060bea`),n.addColorStop(.52,`#03060b9c`),n.addColorStop(1,`#03060b00`),t.fillStyle=n,t.fillRect(0,0,64,64),new ne(e)}(),G=`chase`;a.matrixWorldAutoUpdate=!1;let K,q=null,se=null,ce=null,J=null,le=null,ue=null,de=[],fe=[],pe=new Map,me,he=[],Y=[];function ge(e){Y.length=0,q&&(a.remove(q),_S(q));for(let e of he)try{e.dispose()}catch{}he=[],q=new o,K=new o,q.add(K),n=e;let t=n.track;a.background=new M(t.skyHorizon),a.fog=new v(t.fogHex,.006);let r=function(e){let t=document.createElement(`canvas`);t.width=2048,t.height=512;let n=t.getContext(`2d`),r=e=>`#`+e.toString(16).padStart(6,`0`),i=n.createLinearGradient(0,95,0,285);i.addColorStop(0,r(e.skyTop)),i.addColorStop(.47,e.hasOcean?`#5da8d7`:e.id===`sierra`?`#995772`:`#6da5ac`),i.addColorStop(.86,r(e.skyHorizon)),i.addColorStop(1,r(e.fogHex)),n.fillStyle=i,n.fillRect(0,0,t.width,t.height);let a=e.climate===`alpine`?205:e.world?222:244;for(let r=0;r<3;r++){n.beginPath(),n.moveTo(0,512);for(let i=0;i<=t.width;i+=4){let o=i/t.width*2*Math.PI,s=Math.sin(13*o+r)*5+Math.sin(28*o-r)*3+Math.sin(63*o)*1.8;n.lineTo(i,a+r*5+s*(e.hasOcean?.5:1.4))}n.lineTo(t.width,512),n.fillStyle=[`#846f8040`,`#6b728344`,`#52657655`][r],n.fill()}n.translate(1430,0),n.scale(2,1),n.translate(-1430,0);let o=n.createRadialGradient(1430,222,0,1430,222,84);if(o.addColorStop(0,`#fffdea`),o.addColorStop(.095,`#fff7c7`),o.addColorStop(.1,`#fff5b988`),o.addColorStop(1,`#ffd59200`),n.fillStyle=o,n.fillRect(1340,132,180,180),e.world){n.resetTransform();let i=n.createLinearGradient(0,a-12,0,a+30);i.addColorStop(0,r(e.fogHex)+`00`),i.addColorStop(1,r(e.fogHex)),n.fillStyle=i,n.fillRect(0,a-12,t.width,t.height-a+12)}let s=new ne(t);return s.colorSpace=C,s}(t);he.push(r),se=new h(new k(420,72,48),new c({map:r,side:1,fog:!1,depthWrite:!1,toneMapped:!t.world})),K.add(se);let u=new m(t.skyTop,t.groundHex,1.05),g=new T(t.sunHex,1.9);g.position.set(45,72,-35),ce=new l(0xff2222,0,26,.8),q.add(u,g),K.add(ce);let y=new d({map:B.map,normalMap:B.normalMap,normalScale:new te(.75,.75),roughness:.78,metalness:.05}),S=new d({map:t.world?oe||=function(){let e=new Uint8Array(262144),t=2077;function n(e){let n=Float32Array.from({length:e*e},()=>(t=Math.imul(1664525,t)+0x3c6ef35f>>>0)/4294967296-.5),r=e-1;return(t,i)=>{let a=t*e/256,o=i*e/256,s=Math.floor(a),c=Math.floor(o),l=s&r,u=s+1&r,d=(c&r)*e,f=(c+1&r)*e,p=a-s,m=o-c;return(n[l+d]*(1-p)+n[u+d]*p)*(1-m)+(n[l+f]*(1-p)+n[u+f]*p)*m}}let r=n(8),i=n(32),a=n(128),o=n(256);for(let t=0;t<256;t++)for(let n=0;n<256;n++){let s=4*(t*256+n),c=r(n,t),l=180+65*c+75*i(n,t)+71*a(n,t)+98*o(n,t);e[s]=Math.min(255,l+12*c),e[s+1]=Math.min(255,l),e[s+2]=Math.min(255,l-15*c),e[s+3]=255}let s=new U(e,256,256);return s.wrapS=s.wrapT=x,s.generateMipmaps=!0,s.minFilter=F,s.magFilter=ft,s.needsUpdate=!0,s}():null,vertexColors:!0,roughness:.96,metalness:0,flatShading:!0}),w=new d({color:9132587,roughness:.88}),E=new d({color:9741240,roughness:.86}),D=new d({color:0xfacc15,roughness:.45,metalness:.2}),A=new o;if(me=function(e,t,n,r){let a=function(e,t){let n=function(e){let t=new o,n=new d({color:e===`cactus`?4816976:6832427,roughness:.94,flatShading:!0}),r=new d({color:e===`maple`?0xba4721:e===`redwood`?1660473:5668910,roughness:.86,flatShading:!0,side:2});function i(e,n,r,i,a){let o=new h(e,n);return o.position.set(r,i,a),t.add(o),o}if(e===`maple`)i(new re(.13,.39,7,7),n,0,3.35,0),i(new ae(3.4),r,0,7.1,0),i(new ae(2.35),r,1.5,5.7,.7);else if(e===`pine`||e===`redwood`){let t=e===`redwood`;n.vertexColors=r.vertexColors=!0,n.color.setHex(t?7422250:6308909),r.color.setHex(t?2119481:4615737),i(function(e){let t=e.attributes.position,n=[];for(let e=0;e<t.count;e++){let r=Math.atan2(t.getZ(e),t.getX(e)),i=(.91+.17*Math.sin(r*7))*(t.getY(e)<0?.58:1.1);n.push(i,i*.94,i*.88)}return e.setAttribute(`color`,new ie(n,3)),e}(new re(...t?[.31,.91,22,12]:[.13,.39,8,8])),n,0,t?9.7:3.6,0);let a=t?6:4;for(let e=0;e<a;e++){let n=t?4.15-e*.41:2.6-e*.39,a=t?7.2-e*.44:4.1-e*.2;i(gS(n,a,e),r,0,t?7.5+e*2.72:2.2+e*1.58,0).rotation.y=e*2.4}}else if(e===`cactus`){i(new O(.34,5.2,4,8),n,0,1.7,0);for(let e of[-1,1]){let t=1.5+e*.38;i(new O(.22,.88,4,8),n,e*.45,t,0).rotation.z=Math.PI/2,i(new O(.22,1.32,4,8),n,e*.9,t+.66,0)}}else{i(new re(.18,.44,10,8),n,0,4,0).rotation.z=.11;let e=new L;e.setAttribute(`position`,new ie([0,0,0,-.63,.75,1.8,0,1.06,1.8,.63,.75,1.8,0,-.8,4.1],3)),e.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]),e.computeVertexNormals();for(let t=0;t<11;t++)i(e,r,-.55,8.9,0).rotation.set((t%3-1)*.32,t*2.4,0,`YXZ`)}return t}(e.treeKind),r=new z().setFromObject(n).getBoundingSphere(new tt),a=new Map,c=new Set;for(let e of n.children){a.has(e.material)||a.set(e.material,[]),e.updateMatrix();let t=e.geometry.clone().applyMatrix4(e.matrix);t.deleteAttribute(`uv`),a.get(e.material).push(t),c.add(e.geometry)}for(let e of c)e.dispose();let l=[];for(let[e,n]of a){let r=m7(n);for(let e of n)e.dispose();let i=new I(r,e,2304);i.frustumCulled=!1,i.instanceMatrix.setUsage(_),i.setColorAt(0,new M),i.instanceColor.setUsage(_),t.add(i),l.push(i)}let u=new i,f=[],m=new s,g=new p,v=new Int32Array(l[0].instanceMatrix.count),y=0,b=-1;function x(t,n,i){y=0,b=-1,p1(e,t,n,328,(t,n,i,a,o,s)=>{let c=s||rc(e,t,n);u.position.set(c.x,c.y,c.z),u.rotation.y=o,u.scale.setScalar(a),u.updateMatrix();let l=f[y++]||={matrix:new p,sphere:new tt,tint:new M};l.matrix.copy(u.matrix),l.sphere.copy(r).applyMatrix4(l.matrix);let d=Math.sin(o*3.1);l.tint.setRGB(1+.18*d,1+.055*d,1-.09*d).multiplyScalar(.86+.21*Math.sin(a*61))},i)}return x.view=e=>{e&&m.setFromProjectionMatrix(g.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse));let t=0,n=!1;for(let r=0;r<y;r++){let i=f[r];if(!e||m.intersectsSphere(i.sphere)){if(t>=b||v[t]!==r){n=!0,v[t]=r;for(let e of l)e.setMatrixAt(t,i.matrix),e.setColorAt(t,i.tint)}t++}}b=t;for(let e of l)e.count=t,n&&(e.instanceMatrix.needsUpdate=!0,e.instanceColor.needsUpdate=!0)},x}(e,t),c=new Map,l,u,m,g;function v(e,i=!1){let a=new h(e,i?n:r);return t.add(a),a}if(e.world){let t=function(e,t,n){let r,i,a=new Map,o=[];function s({i:n,j:r,key:i}){let o=[];(function(e,t,n){let{world:r}=e,i=new M(e.groundHex),a=new M(e.cliffHex),o=new M(0xab967f),s=new M(0xe3edf0),c=new M,l=[!1,!0].map(t=>{let n=[],l=[],u=[],d=[],p=new Map;function m(d){let m=p.get(d);if(m!==void 0)return m;let h=n.length/3,{x:g,y:_,z:v,lateral:y,s:b,edge:x,dist:S}=d;if(n.push(g,_,v),t)l.push(.5+.5*(x===0?Math.sign(y):y/(S-x)),b*.085);else{let t=r.ground(g,v),n=Math.hypot(t.dx,t.dz);c.copy(i).lerp(a,f.smoothstep(n,.08,.45)),e.climate===`alpine`&&c.lerp(s,f.smoothstep(_,2210,2910)*.82),c.lerp(o,1-f.smoothstep(x,0,3.5));let d=f.smoothstep(n,.19,.64),p=Math.sin(_*1.3+Math.sin(.11*g)+Math.cos(.18*v)),m=1.33+.13*Math.sin(g*.25+v*.18)+.12*Math.sin(v*11+g*47)+d*p*.18;l.push(c.r*m,c.g*m,c.b*m),u.push(g/16,v/16)}return p.set(d,h),h}return{triangle:function(e,t,n){d.push(m(e),m(t),m(n))},finish:function(){if(!d.length)return null;let e=new L;return e.setAttribute(`position`,new ie(n,3)),e.setAttribute(t?`uv`:`color`,new ie(l,t?2:3)),t||e.setAttribute(`uv`,new ie(u,2)),e.setIndex(d),e.computeVertexNormals(),e}}});function u(e,t){let n=e.edge/(e.edge-t.edge),r=Math.abs(t.s-e.s)<=8,i=r?e.s+n*(t.s-e.s):e.s;return{x:e.x+n*(t.x-e.x),y:e.y+n*(t.y-e.y),z:e.z+n*(t.z-e.z),lateral:r?t.lateral:e.lateral,s:i,edge:0}}function d(e,t,n){let r=+(e.edge<=0),i=+(t.edge<=0),a=+(n.edge<=0);if(r===i&&r===a){l[r].triangle(e,t,n);return}if(r===i)return d(n,e,t);if(a===r)return d(t,n,e);let o=r?u(e,t):u(t,e),s=r?u(e,n):u(n,e);l[r].triangle(e,o,s),l[i].triangle(o,t,n),l[i].triangle(n,s,o)}let p=t*64,m=n*64;for(let e=p;e<p+64;e+=2)for(let t=m;t<m+64;t+=2){let n=r.cellSize(e,t);for(let i=e;i<e+2;i+=n)for(let e=t;e<t+2;e+=n){let t=r.vertex(i,e),a=r.vertex(i+n,e),o=r.vertex(i,e+n),s=r.vertex(i+n,e+n);d(t,o,a),d(s,a,o)}}return l.map(e=>e.finish())})(e,n,r).forEach((e,n)=>{e&&o.push(t(e,!!n))}),a.set(i,{i:n,j:r,meshes:o})}return(t,c,l=e.world.sample(t,c))=>{let u=Math.floor(l.x/64),d=Math.floor(l.z/64);if(u===r&&d===i){o.length&&s(o.pop());return}let f=r===void 0;o.length=0,r=u,i=d,n(t,c,l);for(let[e,{i:t,j:n,meshes:r}]of a)if(!(Math.abs(t-u)<=5&&Math.abs(n-d)<=5)){for(let e of r)e.geometry.dispose(),e.removeFromParent();a.delete(e)}for(let e=u-5;e<=u+5;e++)for(let t=d-5;t<=d+5;t++){let n=e+`,`+t;if(a.has(n))continue;let r=Math.abs(e-u),i=Math.abs(t-d);f||Math.max(r,i)<5?s({i:e,j:t,key:n}):o.push({i:e,j:t,key:n,distance:r*r+i*i})}o.sort((e,t)=>t.distance-e.distance),o.length&&s(o.pop())}}(e,v,a);return t(36,0),Object.assign(t,{view:a.view})}function y(t,n){let r=t*128,i=r+128;if(n===0)return[v(hS(e,-1,{from:r,to:i})),v(mS(e,[-cs,cs],{from:r,to:i}),!0),v(hS(e,1,{from:r,to:i}))];let a=Math.abs(n)*96;return[v(hS(e,Math.sign(n),{from:r,to:i,inner:a,outer:a+96}))]}function b(e,t){let n=Math.round(e/48),r=Math.round(t/48);(n!==m||r!==g)&&(m=n,g=r,a(n*48,r*48));let i=Math.floor(e/128),o=Math.trunc(t/96);if(i!==l||o!==u){l=i,u=o;for(let[e,t]of c)if(!(Math.abs(t.i-i)<=3&&Math.abs(t.j-o)<=3)){for(let e of t.parts)e.geometry.dispose(),e.removeFromParent();c.delete(e)}for(let e=i-3;e<=i+3;e++)for(let t=o-3;t<=o+3;t++){let n=e+`,`+t;c.has(n)||c.set(n,{i:e,j:t,parts:y(e,t)})}}}return b(36,0),Object.assign(b,{view:a.view})}(t,A,y,S),Number.isFinite(_d(t))){let e=new h(new b(14e3,14e3),new d({color:358552,roughness:.32,metalness:.2,transparent:!0,opacity:.62,depthWrite:!1,fog:!1}));e.rotation.x=-Math.PI*.5,e.position.y=_d(t),A.add(e)}let j=[t.id===`sierra`?`SIERRA PASS`:t.id===`redwood`?`REDWOOD 101`:`PACIFIC HWY 1`,`NEXT FUEL 2 MI`,`CURVE AHEAD`,`ULG2 EXPRESSWAY`,`SPEED LIMIT 55`],N=(e,t)=>{let n=document.createElement(`canvas`);n.width=512,n.height=224;let r=n.getContext(`2d`);r.fillStyle=`#0f3d2e`,r.fillRect(0,0,512,224),r.strokeStyle=`#f8fafc`,r.lineWidth=10,r.strokeRect(14,14,484,196),r.fillStyle=`#f8fafc`,r.font=`bold 46px ui-sans-serif, system-ui, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(e,256,94,452),r.fillStyle=`#fbbf24`,r.font=`bold 28px ui-monospace, monospace`,r.fillText(t,256,156,452);let i=new ne(n);return i.colorSpace=C,i.needsUpdate=!0,he.push(i),i},P=new V(.32,6.2,.32),ee=new V(7.2,3.1,.28);for(let e=180;!t.world&&e<t.lengthM-160;e+=360){let n=(e/360|0)%2==0?1:-1,r=rc(t,e,n*(cs+4.8)),i=Math.floor(e/360),a=Math.max(.2,(t.lengthM-e)/1609.344).toFixed(1),s=N(j[i%j.length],`FINISH ${a} MI`),c=new o,l=new h(P,w);l.position.set(-2.6,3.1,0);let u=new h(P,w);u.position.set(2.6,3.1,0);let f=new d({map:s,roughness:.45,metalness:.1}),p=new h(ee,[w,w,w,w,f,f]);p.position.set(0,5.4,0),c.add(l,u,p),c.position.set(r.x,r.y,r.z),c.rotation.y=-r.yaw,A.add(c)}function R(e,n,r){let i=rc(t,e,0),a=t.world?.halfWidthAt(i.s,-1)??6.75,s=t.world?.halfWidthAt(i.s,1)??6.75,l=(s-a)/2,u=new o,d=new V(1.1,9,1.1),f=new h(d,D);f.position.set(-a-1,4.5,0);let p=f.clone();p.position.x=s+1;let m=new h(new V(a+s+3,1.8,.9),D);m.position.set(l,8.6,0);let g=new h(new b(7.5,2.6),new c({map:N(n,r)}));g.position.set(l,8.6,.46),u.add(f,p,m,g),u.position.set(i.centerX,i.y,i.centerZ),u.rotation.y=-i.yaw,A.add(u)}R(t.lengthM-6,`FINISH`,t.name.toUpperCase());for(let[e,n]of(t.checkpoints||[]).entries())R(n.station,n.name.toUpperCase(),`SPLIT `+(e+1));q.add(A),pe=new Map;let H=function(e,t,n){let r=new d({color:1120034});function i(e,t,n,r){let i=new h(new V(...n),t);return i.position.set(...r),e.add(i),i}let a=new o;for(let t of[-1.58,1.58])i(a,e,[.2,1.38,.2],[0,.59,t]);for(let t of[.48,1.04])i(a,e,[.17,.19,3.6],[0,t,0]);let s=new o;i(s,t,[.75,.36,4.2],[0,.14,0]),i(s,t,[.41,.76,4.2],[0,.66,0]);for(let e of[-1.65,1.65])i(s,n,[.43,.14,.34],[0,.86,e]);function c(e){let a=new o;i(a,t,[.12,1.7,.12],[0,.76,0]),i(a,r,[1.2,1.4,.12],[0,1.84,0]),i(a,n,[1.1,1.3,.06],[0,1.84,.06]);for(let t of[-1,1])i(a,r,[.26,.71,.05],[0,1.84+t*.22,.105]).rotation.z=e*t*.82;return a}return{fence:a,barrier:s,left:c(-1),right:c(1)}}(w,E,D);for(let e of t.props){let n=rc(t,e.s,e.lateral),r=H[e.kind===`sign`?n.curvature>0?`right`:`left`:e.kind].clone();r.position.set(n.x,n.y,n.z),r.rotation.order=`YXZ`,r.rotation.y=-n.yaw,r.rotation.x=n.pitch,q.add(r),pe.set(e.id,r)}J=tC(am(n.player.bike).color,W,!1,n.player.bike),J.head.name=`player.helmet`,le=fS(J,W),le.head.name=`wreck.helmet`,K.add(J.root,le.root),ue=tC(1976635,W,!0),ue.root.name=n.cop.id,K.add(ue.root),de=n.rivals.map(e=>{let t=tC(e.color,W);return t.root.name=e.id,t.fit(e),t.far=g7(t.bodyTilt,t.shadow),K.add(t.root,t.far.root),t}),fe=n.traffic.map(e=>{let t=function(e,t){let n=new o,r=e.kind===`van`,i=new d({color:e.color,metalness:.45,roughness:.29}),a=new d({color:1385522,metalness:.78,roughness:.16}),s=new d({color:1185054,roughness:.87}),l=new d({color:0xbac0c7,metalness:.8,roughness:.25}),u=r?1.97:1.44,f=2*gm(e);n.add(rS(t,3.1,f*1.35)),iS(n,nS(1.93,.69,f,.14),i,0,.645,0),iS(n,nS(1.77,u-.76,r?3.85:2.52,.26),a,0,(u+.76)/2,.25),iS(n,nS(1.56,.105,r?3.46:1.98),i,0,u,.25),iS(n,nS(1.75,.15,.95),i,0,.95,-f/2+.55);let p=new c({color:0xfff4cf}),m=new c({color:0xff2336}),h=new re(.335,.335,.23,16),g=new re(.195,.195,.25,12);for(let e of[-1,1]){iS(n,nS(1.88,.15,.14),l,0,.42,e*f/2),iS(n,nS(.56,.185,.05),s,0,.68,e*f/2),iS(n,nS(.085,u-.96,.13),i,e*.88,(u+.92)/2,.14),iS(n,nS(.23,.13,.14),i,e*.98,1.06,-.85),iS(n,nS(.47,.15,.09),p,e*.63,.77,-f/2),iS(n,nS(.46,.17,.09),m,e*.63,.77,f/2);for(let t of[-1,1]){let r=t*f*.32;iS(n,h,s,e*.895,.34,r).rotation.z=Math.PI/2,iS(n,g,l,e*.895,.34,r).rotation.z=Math.PI/2}}return n}(e,W);return t.far=g7(t,t.children[0]),K.add(t,t.far.root),t}),a.add(q),a.updateMatrixWorld(!0)}ge(n);let _e=function(e,t){let n=new y(40,1,.035,520),r=document.getElementById(`impact-lens`),i=document.getElementById(`rash-finish`),a=i?.querySelector(`.finish-card`),o,s=!1,c,l=()=>{s=!s};r?.addEventListener(`click`,l);function u(e,t,n,r,i,a=!1){let o=r?`frame`:`torso`,s=t.poses[o].pos,l=n.nodes[o].position.clone();return!r&&!t.separations.has(`torso`)&&l.lerp(n.nodes.pelvis.position,.55),l9(e,t.road?.mapped?t.road.origin:rc(e,t.startS-s.z,t.startX+s.x),l,1,i,a,r?c+Math.PI:c)}return{follow:function(l,d,f,p,m,h){if(d!==o&&(s=!1,o=d,c=void 0),r&&(r.hidden=!d),!d)return;let{torso:g,pelvis:_,frame:v}=f.nodes,y=g.position.clone();d.separations.has(`torso`)||y.lerp(_.position,.55),c=u9(y,v.position,c,h);let b=document.body.classList.contains(`rash-down`)&&document.querySelector(`.ulg-touch-root.visible`),x=a&&i.matches(`.compact:not(.hidden)`)&&b?a.getBoundingClientRect():null,S=Math.round(Math.min(380,p*(p<720?.36:.27),m*.53)),C=Math.round(S*.63),w=p-S-14,T=x&&x.right+8>w?Math.ceil(x.bottom)+8:62,E=b?Math.max(14,m-C-T):14;if(r){r.style.width!==S+`px`&&(r.style.width=S+`px`,r.style.height=C+`px`);let e=s?`Rider`:`Bike`;r.textContent!==e&&(r.textContent=e)}let D=u(l,d,f,s,Math.max(p,1)/Math.max(m,1)),O=u(l,d,f,!s,S/C,!0);return r&&r.style.bottom!==E+`px`&&(r.style.bottom=E+`px`),{...D,renderInset:function(){n.aspect=S/C,n.updateProjectionMatrix(),n.position.set(...O.eyeWorld),n.lookAt(...O.targetWorld),e.setScissorTest(!0),e.setScissor(w,E,S,C),e.setViewport(w,E,S,C),e.render(t,n),e.setScissorTest(!1),e.setViewport(0,0,p,m)}}},dispose:()=>r?.removeEventListener(`click`,l)}}(r,a),et=function(){let e,t=0,n=0;return(r,i,a,o,s,c)=>{if(!i){e=null;return}e!==i&&(e=i,t=-rc(r,i.startS).yaw,n=.34);let l=e=>Math.abs(e)>.08?Math.sign(e)*(Math.min(1,Math.abs(e))-.08)/.92:0;t+=l(o.leanX)*s*2.6,n=Math.max(-.32,Math.min(1.32,n+l(o.leanY)*s*1.6));let u=i.poses.torso.pos;return l9(r,i.road?.mapped?i.road.origin:rc(r,i.startS-u.z,i.startX+u.x),a,1,c,!1,t,n)}}(),nt=0,rt=e=>{nt=Math.min(.65,Math.max(nt,e))},it=()=>{r.setSize(window.innerWidth,window.innerHeight),A.aspect=window.innerWidth/Math.max(1,window.innerHeight),A.updateProjectionMatrix()};window.addEventListener(`resize`,it);function at(e,t,n,r,i){let a=t-r.position.y,o=n-r.position.z;e.position.y=t-a/2,e.position.z=n-o/2,e.isMesh&&e.geometry.type===`CylinderGeometry`?(e.rotation.x=Math.atan2(o,a),e.scale.y=Math.hypot(a,o)/i):(e.rotation.x=Math.atan2(a,-o),e.scale.z=Math.hypot(a,o)/i)}function ot(e,t,n,r=0,i=ic(n,t)){e.root.position.set(i.x,i.y,i.z),e.root.rotation.order=`YXZ`;let a=t.bike;e.root.rotation.y=-i.yaw-(a?.heading||0);let o=n.world&&a?.ready;if(e.root.rotation.x=o?0:Math.atan(i.slope*Math.cos(a.heading)+i.cross*Math.sin(a.heading)),e.bodyTilt.rotation.order=`XZY`,e.bodyTilt.rotation.x=o?a.pitch:t.pitchRad||r,e.bodyTilt.position.y=(a?.ready?a.heave-i.y:t.yAir||0)+.25*(1-Math.cos(t.rollRad||0)),e.shadow.material.opacity=1/(1+(t.yAir||0)),e.tailLight.material.color.setHex(t.braking?0xff4932:0xcd1322),e.bodyTilt.rotation.z=t.rollRad||0,e.fWheel.rotation.order=`YXZ`,e.fWheel.rotation.x=-(a?a.front.angle:t.wheelAngle||0),e.rWheel.rotation.x=-(a?a.rear.angle:t.wheelAngle||0),a){if(e.lost!==tr(a)){e.lost=tr(a);for(let t of e.bodyTilt.children){let n=Z[t.userData.mount];n&&(t.visible=!(e.lost&n.bit))}}e.fWheel.rotation.y=e.bars.rotation.y=-a.steer,e.fWheel.position.y=.34+a.front.travel,function(e,t){let{damage:n}=t.bike;if(!(t.crash||e.dents===t.dents&&e.fork===n.fork&&e.bend===n.frame)&&(e.dents=t.dents,e.fork=n.fork,e.bend=n.frame,e.panels||n.fork||n.frame||t.dents)){e.panels||(e.panels=Object.entries(uS).map(([t,n])=>{let r=e[t];return{apply:lS(r,r.quaternion.clone(),!1),panel:n,mesh:r,scale:r.scale.clone()}}),e.mounts=[e.windscreen,e.headLens,e.fairing].map(e=>({mesh:e,position:e.position.clone(),pitch:e.rotation.x})));for(let{apply:r,panel:i,mesh:a,scale:o}of e.panels)r(t.dents?.[i],dS(i,n)),a.scale.z=o.z*(1-(i===`nose`?n.fork*.47:n.frame*.26));for(let{mesh:t,position:r,pitch:i}of e.mounts)t.position.copy(r),t.position.z+=Math.max(0,-r.z-.37)*.47*n.fork,t.position.y-=.09*n.fork,t.rotation.x=i-.31*n.fork}}(e,t),e.fWheel.position.z=-a.front.arm,e.rWheel.position.y=.34+a.rear.travel;for(let t of[e.forkL,e.forkR])at(t,1.02,-.46,e.fWheel,.68);for(let t of e.swingarms)at(t,.51,.04,e.rWheel,.77)}return e.nitroFlame.visible=e.secondFlame.visible=!!t.nitroActive,e.equip(t,e.fit(t)),i}function st(e,t,r,i){let a=ic(r,e),o=(a.x-i.x)**2+(a.z-i.z)**2;if(function(e,t,r){r&&e.crash&&!t.wreck&&(t.wreck=fS(t,W),t.wreck.root.name=e.id+`.wreck`,K.add(t.wreck.root)),t.wreck?.update(n.track,r?e.crash:null,e.bike.damage)}(e,t,o<190**2),t.root.visible=!e.crash&&o<350**2,t.root.visible&&ot(t,e,r,e.pitchRad,a),t.far){let n=!e.dents&&!e.bike.damage.lost&&!e.bike.damage.frame;_7(t.far,t.root,n,i,34,t.bodyTilt)}return a}let ct=new u,lt=new D,X=new D,ut=new D;return{scene:a,camera:A,renderer:r,setSimulation:e=>ge(e),setCameraMode:e=>G=e===`cockpit`?`cockpit`:`chase`,getCameraMode:()=>G,render:function(e,{xrMode:t=`flat`,ipdM:i=pn,controls:o={}}={}){let s=n.player.crash,c=o.submerged??tf(n.track,s),l=c||fd(n.player)?s:null,u=n.player.bike.heading,d=Math.cos(u),p=Math.sin(u),m=Math.hypot(n.player.speedMs,n.player.lateralVel),h=ot(J,n.player,n.track,n.player.pitchRad);for(J.root.visible=!s,le.update(n.track,s,n.player.bike.damage);Y.length<n.debris.length;){let e=n.debris[Y.length],t=e.owner===n.player.id?J:e.owner===n.cop.id?ue:de[n.rivals.findIndex(t=>t.id===e.owner)];Y.push(pS(K,t,n.track,e,W))}for(let e of Y)e();for(let e=0;e<n.rivals.length;e+=1)st(n.rivals[e],de[e],n.track,J.root.position);let g=st(n.cop,ue,n.track,J.root.position),_=Math.sin(n.cop.strobePhase)>0;ue.strobeL.visible=_,ue.strobeR.visible=!_,ce&&(ce.position.set(g.x,g.y+1.8,g.z),ce.color.setHex(_?0xff2222:2254591),ce.intensity=!n.cop.crash&&Math.abs(n.cop.s-n.player.s)<60?18:0);for(let e=0;e<n.traffic.length;e+=1){let t=n.traffic[e],r=rc(n.track,t.s,t.lateral),i=fe[e];i.visible=t.wreckTimer<=0,i.position.set(r.x,r.y,r.z);let a=n.vehicleScene(t),o=a?.vehicles.get(t.id);if(i.rotation.set(r.pitch,-r.yaw,0,`YXZ`),o&&a.road?.mapped){let{origin:e}=a.road;i.position.set(e.x,e.y,e.z).add(o.pos).sub(o.origin.clone().applyQuaternion(o.quat)),i.quaternion.copy(o.quat)}else if(o){let e=a.road?.at(a.startS-t.s);i.position.y+=o.pos.y-o.origin.clone().applyQuaternion(o.quat).y-(e?.height||0),i.rotation.x-=e?.pitch||0,i.quaternion.multiply(o.quat)}else t.oncoming&&i.rotateY(Math.PI);_7(i.far,i,!0,J.root.position,45)}me(n.player.s,n.player.lateral,h);for(let e of n.track.props){let t=pe.get(e.id);t&&(t.visible=!e.broken&&Math.abs(e.s-n.player.s)<380)}let v=_d(n.track),y=l&&(o.lookAround||c),b=!y&&(t===`immersive-vr`?!l:G===`cockpit`),x=s?le.head:J.head;x.visible=!b,A.near=b?.035:.15;let S=l&&!b&&t===`flat`?45:t===`flat`?(b?72:64)+Math.min(18,m*.22)+(n.player.nitroActive?5:0):72;A.fov+=(S-A.fov)*.12,A.updateProjectionMatrix(),nt>0&&(nt=Math.max(0,nt-e*1.8));let C=t===`flat`?(Math.random()-.5)*nt:0,T=t===`flat`?(Math.random()-.5)*nt:0,D,O,k=_e.follow(n.track,t===`flat`&&!b&&!y?l:null,le,r.domElement.clientWidth,r.domElement.clientHeight,e),M=et(n.track,y?l:null,le.nodes.torso.position,o,e,t===`stereo-preview`?A.aspect*.5:A.aspect),N=b&&(x.updateWorldMatrix(!0,!1),ct.setFromRotationMatrix(x.matrixWorld),{eyeWorld:lt.set(0,.012,-.078).applyMatrix4(x.matrixWorld).toArray(),targetWorld:X.set(0,0,-1).applyQuaternion(ct).add(lt).toArray(),up:X.set(0,1,0).applyQuaternion(ct).toArray()});if(M)({eyeWorld:D,targetWorld:O}=M);else if(k)({eyeWorld:D,targetWorld:O}=k);else if(b)({eyeWorld:D,targetWorld:O}=N);else{let e=5.55+Math.min(.65,m/130),{s:t,lateral:r}=n.player,i=n.player.lateralVel*d-n.player.speedMs*p,a=f.clamp(i*.18,-.9,.9),o=h.yaw+u,s=(e,i)=>n.track.world?n.track.world.ground(h.x+e*h.fwdX+i*h.rightX,h.z+e*h.fwdZ+i*h.rightZ):rc(n.track,t+gs(h,r,e,i),r+_s(h,r,i)),c=s(-e*d+a*p,-e*p-a*d),l=s(16*d+a*p*.25,16*p-a*d*.25),g=n.player.yAir||0;D=[h.x-Math.sin(o)*e-Math.cos(o)*a+C,Math.max(c.y+1.5,h.y+2.42+g*.92)+T,h.z+Math.cos(o)*e-Math.sin(o)*a],O=[h.x+16*Math.sin(o)-Math.cos(o)*a*.25,l.y+g*.52+.24,h.z-16*Math.cos(o)-Math.sin(o)*a*.25]}if(D[1]<v+.32){let e=v+.32-D[1];D[1]+=e,O[1]+=e}let P=O[0]-D[0],F=O[1]-D[1],I=O[2]-D[2],L=Math.hypot(P,F,I)||1,ee=[P/L,F/L,I/L],R=t===`flat`&&!l?-n.player.rollRad*.18:0,z=N?N.up:function(e,t){let n=Math.cos(t),r=Math.sin(t),i=-e[2],a=e[0],o=e[1],s=0*n+i*r+e[0]*o*(1-n),c=+n+0*r+e[1]*o*(1-n),l=0*n+a*r+e[2]*o*(1-n),u=1/(Math.hypot(s,c,l)||1);return[s*u,c*u,l*u]}(ee,R),B=r.domElement.clientWidth||window.innerWidth,V=r.domElement.clientHeight||window.innerHeight,te=!1,H=D,ne=D,re=B/Math.max(1,V);se&&se.position.set(D[0],D[1]-20,D[2]),t!==`flat`&&me.view(null),E.show(n,t===`immersive-vr`);for(let e of K.children)e.visible&&e.updateMatrixWorld();if(t===`immersive-vr`)N?(w.position.fromArray(D),w.quaternion.copy(ct)):M?(w.position.fromArray(D),w.rotation.set(0,Math.atan2(-P,-I),0,`YXZ`)):(w.position.set(h.x-h.fwdX*3.6,Math.max(v+.68,h.y+1.54),h.z-h.fwdZ*3.6),w.rotation.set(0,-h.yaw,0,`YXZ`)),r.setScissorTest(!1),r.setViewport(0,0,B,V),w.updateMatrixWorld(),r.render(a,A);else if(t===`stereo-preview`&&B>=2){te=!0,w.position.set(0,0,0),w.rotation.set(0,0,0),w.updateMatrixWorld();let e=r.getPixelRatio(),t=Math.max(2,Math.round(B*e)),n=Math.max(1,Math.round(V*e)),o=Math.floor(t*.5),s=o/e;re=Math.max(.25,o/n);let c=dn(D,ee,z,i);H=c.leftEye,ne=c.rightEye,j.fov=A.fov,j.near=A.near,j.far=A.far,j.aspect=re,j.updateProjectionMatrix(),A.position.set(D[0],D[1],D[2]),A.up.set(z[0],z[1],z[2]),A.lookAt(O[0],O[1],O[2]),r.setScissorTest(!0),r.setViewport(0,0,s,V),r.setScissor(0,0,s,V),j.position.set(H[0],H[1],H[2]),j.up.set(c.up[0],c.up[1],c.up[2]),j.lookAt(H[0]+c.forward[0]*30,H[1]+c.forward[1]*30,H[2]+c.forward[2]*30),r.render(a,j),r.setViewport(s,0,B-s,V),r.setScissor(s,0,B-s,V),j.position.set(ne[0],ne[1],ne[2]),j.up.set(c.up[0],c.up[1],c.up[2]),j.lookAt(ne[0]+c.forward[0]*30,ne[1]+c.forward[1]*30,ne[2]+c.forward[2]*30),r.render(a,j),r.setScissorTest(!1),r.setViewport(0,0,B,V)}else w.position.set(0,0,0),w.rotation.set(0,0,0),A.position.set(D[0],D[1],D[2]),A.up.set(z[0],z[1],z[2]),A.lookAt(O[0],O[1],O[2]),r.setScissorTest(!1),r.setViewport(0,0,B,V),w.updateMatrixWorld(),me.view(l?null:A),r.render(a,A),k?.renderInset();return{playerWorldPos:[h.x,h.y+(n.player.yAir||0),h.z],playerFwdWorld:[h.fwdX,0,h.fwdZ],cameraEyeWorld:D,cameraTargetWorld:O,cameraUpWorld:z,fovYDeg:A.fov,stereoActive:te,hideOverlay:t===`immersive-vr`,leftEye:H,rightEye:ne,fwdWorld:ee,halfAspect:re}},projectToScreen:function(e){return!e||(ut.set(e[0],e[1],e[2]).project(A),ut.z<-1||ut.z>1)?null:{x:(ut.x*.5+.5)*window.innerWidth,y:(-ut.y*.5+.5)*window.innerHeight}},addShake:rt,dispose:function(){E.dispose(),_e.dispose(),window.removeEventListener(`resize`,it),q&&=(a.remove(q),_S(q),null);for(let e of he)try{e.dispose()}catch{}if(he=[],P){try{P.dispose()}catch{}P=null}if(a.environment=null,eC){try{eC.dispose()}catch{}eC=null}W.dispose(),B.map.dispose(),B.normalMap.dispose(),oe?.dispose(),r.dispose()}}}var rC=[72,32,72],iC=[-36,-14,-36],aC=[36,18,36];async function oC({container:e=document.body}={}){let t=await G({label:`ulg-rash-webgpu`,optionalFeatures:[`shader-f16`]}),n=await to(t.device),r=c7(n),i=document.createElement(`canvas`);i.id=`ulg-rash-overlay`,i.style.cssText=`position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:6;`,e.appendChild(i);let a=1,o=()=>{let e=Math.min(window.devicePixelRatio||1,1.5)*a;i.width=Math.max(1,Math.floor(window.innerWidth*e)),i.height=Math.max(1,Math.floor(window.innerHeight*e))};o(),window.addEventListener(`resize`,o);let s=i.getContext(`webgpu`),c=t.configureCanvas(s,{preferCopySrc:!1})?.format||navigator.gpu.getPreferredCanvasFormat();s.configure({device:t.device,format:c,alphaMode:`premultiplied`});let l=an(t.device,{label:`ulg-rash-physics`,materialBank:r,domainMinM:iC,domainMaxM:aC,fluidGridDims:[14,10,14],mpmGridDims:[20,12,20],mpmCapacity:1536,occGridDims:rC,occCellSizeM:1,gravityY:-9.81,mpmSubsteps:5,enableChemistry:!0}),[u,d,f]=rC,p=new Uint32Array(u*d*f),m=null,h=!0,g=!1,_=0,v=ln(t.device,c,l,{transparentCanvas:!0,enableSky:!1,cullClearAir:!0,label:`ulg-rash-renderer`}),y=[0,0,0],b=[0,0,-1];function x(e){return[e[0]-y[0],e[1]-y[1],e[2]-y[2]]}let S=0,C=0,w=0;return{gpu:t,materialBank:r,compounds:n,setScale(e){e!==a&&(a=e,o())},physics:l,renderer:v,overlayCanvas:i,prepareRoad:function(e,n){if(!t.lost){if(m===null||Math.abs(n-m)>23){m!==null&&l.clearParticles({preserveTelemetry:!0}),g=!1,m=Math.min(e.lengthM,n+12);let t=rc(e,m);y[0]=t.x,y[1]=t.y,y[2]=t.z,h=!0}h&&(function(e,t,n,r,i){let[a,o,s]=rC,[c,l,u]=iC.map((e,t)=>e+r[t]),d=e=>n.ids[e]<<8|1,f=d(pa),p=d(`SiO2`),m=Math.max(0,Math.floor((i-80)/4)),h=Math.min(t.samples.length-1,Math.ceil((i+80)/4));e.fill(0);for(let n=0;n<s;n++)for(let r=0;r<a;r++){let i=c+r+.5,s=u+n+.5,d=ls**2,g,_;if(t.world){let e=t.world.ground(i,s);g=e.y,_=e.edge<=0?f:p}else for(let e=m;e<h;e++){let n=t.samples[e],r=t.samples[e+1],a=r.x-n.x,o=r.z-n.z,c=Math.max(0,Math.min(1,((i-n.x)*a+(s-n.z)*o)/16)),l=(i-n.x-c*a)**2+(s-n.z-c*o)**2;l<d&&(d=l,g=n.y+c*(r.y-n.y))}if(g===void 0)continue;let v=Math.min(o,Math.round(g-l));t.world||(_=d<=6.75**2?f:p);for(let t=0;t<v;t++)e[(n*o+t)*a+r]=_}for(let n of t.props){if(n.broken||Math.abs(n.s-i)>76)continue;let c=n.kind===`sign`?0:n.kind===`barrier`?2:1.8,l=Math.ceil(c*2);for(let i=-l;i<=l;i++){let u=l?i*c/l:0,f=rc(t,n.s+u,n.lateral),p=Math.floor(f.x-r[0]-iC[0]),m=Math.floor(f.z-r[2]-iC[2]),h=Math.round(f.y-r[1]-iC[1]);p>=0&&p<a&&m>=0&&m<s&&h>=0&&h<o&&(e[(m*o+h)*a+p]=d(n.matKey))}}}(p,e,r,y,m),l.uploadSolidOccupancy(p),h=!1,_++)}},spawnEventBurst:function(e){if((e?.kind===`prop_broken`||e?.kind===`wood_break`)&&(h=!0),!e?.posWorld||t.lost||m===null)return;let n=x(e.posWorld);if(!(n[0]<-34||n[0]>34||n[2]<-34||n[2]>34)){if(g=!0,e.kind===`scrape_sparks`||e.kind===`landing_sparks`){let t=e.kind===`scrape_sparks`?14:18,r=[],i=[];for(let e=0;e<t;e+=1){let e=4+Math.random()*8;r.push([n[0]+(Math.random()-.5)*.4,n[1],n[2]+(Math.random()-.5)*.4]),i.push([-b[0]*e+(Math.random()-.5)*6.5,2.2+Math.random()*5,-b[2]*e+(Math.random()-.5)*6.5])}l.spawnMpmCluster({positions:r,velocities:i,matKeyOrId:`Fe`,tempK:1920,radiusM:.025,damageInit:.8})}else if(e.kind===`melee_hit`){let t=e.metallic?`Fe`:e.matKey===`C10H14O5`?`C10H14O5`:`Cu`,r=[],i=[];for(let e=0;e<12;e+=1)r.push([n[0],n[1],n[2]]),i.push([(Math.random()-.5)*7.5,2+Math.random()*4.5,(Math.random()-.5)*7.5]);l.spawnMpmCluster({positions:r,velocities:i,matKeyOrId:t,tempK:e.metallic?1850:340,radiusM:e.metallic?.026:.036,damageInit:.7})}else if(e.kind===`wood_break`){let e=[],t=[];for(let r=0;r<20;r+=1)e.push([n[0]+(Math.random()-.5)*.5,n[1],n[2]+(Math.random()-.5)*.5]),t.push([(Math.random()-.5)*8,3+Math.random()*5.5,(Math.random()-.5)*8]);l.spawnMpmCluster({positions:e,velocities:t,matKeyOrId:`C10H14O5`,tempK:310,radiusM:.042,damageInit:.9})}else if(e.kind===`car_crash`||e.kind===`wipeout`&&![`traffic`,`demo_crash`].includes(e.cause)||e.kind===`rival_down`){let t=e.energyJ??24e4,r=Math.min(1.4,Math.max(.12,t/48e4)),i=[],a=[],o=[],s=[];for(let e=0;e<26*r;e+=1)i.push([n[0]+(Math.random()-.5)*.9,n[1],n[2]+(Math.random()-.5)*.9]),a.push([(Math.random()-.5)*11,3.2+Math.random()*7.5,(Math.random()-.5)*11]);for(let e=0;e<16*r;e+=1)o.push([n[0]+(Math.random()-.5)*.9,n[1],n[2]+(Math.random()-.5)*.9]),s.push([(Math.random()-.5)*10,3.5+Math.random()*6.5,(Math.random()-.5)*10]);l.spawnMpmCluster({positions:i,velocities:a,matKeyOrId:`Fe`,tempK:2050,radiusM:.032,damageInit:.85}),l.spawnMpmCluster({positions:o,velocities:s,matKeyOrId:`SiO2`,tempK:360,radiusM:.036,damageInit:.95}),l.injectBlastAndThermal({posM:[n[0],n[1],n[2]],radiusM:4.5,energyJ:t,peakPressurePa:16e5*r,heatJ:42e5*r,impulseScale:2e-4})}else if(e.kind===`nitro_plume`)l.injectBlastAndThermal({posM:[n[0],n[1],n[2]],radiusM:2.2,energyJ:14e4,peakPressurePa:45e4,heatJ:24e5,impulseScale:1e-4});else if(e.kind===`puddle_spray`){let e=[],t=[];for(let r=0;r<8;r+=1){let r=2.5+Math.random()*4.2;e.push([n[0]+(Math.random()-.5)*.35,n[1],n[2]+(Math.random()-.5)*.25]),t.push([-b[0]*r+(Math.random()-.5)*3.8,1.8+Math.random()*2.8,-b[2]*r+(Math.random()-.5)*3.8])}l.spawnMpmCluster({positions:e,velocities:t,matKeyOrId:`H2O`,tempK:288,radiusM:.08,damageInit:.3})}}},updateAndRender:function({dtS:e=1/60,playerWorldPos:n,playerFwdWorld:r=[0,0,-1],cameraEyeWorld:a,cameraTargetWorld:o,cameraUpWorld:c=[0,1,0],fovYDeg:u=66,stereoActive:d=!1,hideOverlay:f=!1,leftEye:p=null,rightEye:m=null,fwdWorld:h=null,halfAspect:_=1}){if(t.lost)return;if(f){i.style.display=`none`;return}i.style.display=g?`block`:`none`,S+=1,b[0]=r[0],b[1]=0,b[2]=r[2],l.setFluidProbes([x(n)]);let y=performance.now();if(g)for(w+=e;w>=1/60;)l.step(1/60,{readTelemetry:y>=C}),y>=C&&(C=y+100),w-=1/60;else y>=C&&(C=y+150,l.step(1/60,{readTelemetry:!0}));if(!g)return;let T=s.getCurrentTexture(),E=u*Math.PI/180;if(d&&i.width>=2&&p&&m&&h){let e=x(p),t=x(m),n=[e[0]+h[0]*30,e[1]+h[1]*30,e[2]+h[2]*30],r=[t[0]+h[0]*30,t[1]+h[1]*30,t[2]+h[2]*30],a=en(E,_,.15,260),o=nn(a,sn(e,n,c)),s=nn(a,sn(t,r,c));v.renderStereoFrame({colorView:T.createView(),width:i.width,height:i.height,left:{viewProj:o,invViewProj:rn(o),cameraPos:e},right:{viewProj:s,invViewProj:rn(s),cameraPos:t},timeS:performance.now()/1e3,volIntensity:1.35,occluderMeshes:[],drawMpm:!0,drawVolumetric:!0})}else{let e=x(a),t=x(o),n=i.width/Math.max(1,i.height),r=sn(e,t,c),s=en(E,n,.15,260),l=nn(s,r),u=rn(l);v.renderFrame({colorView:T.createView(),width:i.width,height:i.height,viewProj:l,invViewProj:u,cameraPos:e,timeS:performance.now()/1e3,volIntensity:1.35,occluderMeshes:[],drawMpm:!0,drawVolumetric:!0})}},reset:function(){y[0]=0,y[1]=0,y[2]=0,m=null,g=!1,h=!0,_=0,l.clearParticles()},getAirTempK:()=>l.getFluidProbes()[0]?.tempK,getTelemetry:()=>({...l.getTelemetry(),gridUploads:_,airTempK:l.getFluidProbes()[0]?.tempK}),dispose:function(){window.removeEventListener(`resize`,o),v.dispose(),l.dispose(),i.remove()}}}var sC=e=>String(e??``).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]);function cC(e){let t=Math.floor(e*10),n=Math.floor(t/36e3),r=Math.floor(t/600)%60;return(n?n+`:`+String(r).padStart(2,`0`):r)+`:`+(t%600/10).toFixed(1).padStart(4,`0`)}var lC=document.getElementById(`race-startup`),uC=e=>{document.getElementById(`startup-status`).textContent=e};(async function(){let e=document.getElementById(`rash-root`),t=document.getElementById(`rash-banner`),n=document.getElementById(`rash-surface-readout`),r=document.getElementById(`rash-phys-readout`),i=document.getElementById(`track-select`),a=document.getElementById(`btn-cam`),o=document.getElementById(`btn-audio`),s=document.getElementById(`rash-garage`),c=document.getElementById(`garage-body`),l=document.getElementById(`garage-cash`),u=document.getElementById(`rash-finish`),d=document.getElementById(`finish-title`),f=document.getElementById(`finish-cash`),p=document.getElementById(`finish-stats`),m=document.getElementById(`rash-labels`),h=function(e){let t=e.querySelector(`canvas`),n=t.getContext(`2d`),r=t.width,i=t.height,a=document.createElement(`canvas`);a.width=r,a.height=i;let o=a.getContext(`2d`),s,c,l,u,d,f,p,m=0,h=e=>d+e*l,g=e=>f+e*u;function _(t){let n=t??e.getAttribute(`aria-expanded`)!==`true`;e.setAttribute(`aria-expanded`,String(n)),e.parentNode.classList.toggle(`expanded`,n),e.blur()}return e.onclick=()=>_(),{paint:function(_,v){if(s===_.track&&v-m<.08)return;m=v;let y=_.player,b=ic(_.track,y);(s!==_.track||b.x<p.left||b.x>p.right||b.z<p.top||b.z>p.bottom)&&function(n,m){s=n,r=a.width=t.width=n.world?768:256,i=a.height=t.height=n.world?768:856,e.classList.toggle(`mapped`,!!n.world);let _=s.samples,v=Math.ceil(_.length/3e3),y=c=v===1?_:_.filter((e,t)=>t%v===0||t===_.length-1),b=y.map(e=>e.x),x=Math.min(...b,m.x)-20,S=Math.max(...b,m.x)+20,C=y.map(e=>e.z),w=Math.min(...C,m.z)-48,T=Math.max(...C,m.z)+48;p={left:x,right:S,top:w,bottom:T},l=(r-86)/(S-x),u=(i-86)/(T-w),s.world&&(l=u=Math.min(l,u)),d=(r-(x+S)*l)/2,f=(i-(w+T)*u)/2,o.fillStyle=`#111f2c`,o.fillRect(0,0,r,i),o.fillStyle=`#1b3241`;for(let e=0;e<i;e+=40)for(let t=0;t<r;t+=40)o.fillRect(t,e,5,5);o.lineJoin=o.lineCap=`round`,o.beginPath();for(let e of y)o.lineTo(h(e.x),g(e.z));o.strokeStyle=`#08111b`,o.lineWidth=23,o.stroke(),o.strokeStyle=`#bfcdd2`,o.lineWidth=12,o.stroke();for(let e=250;e<y.length&&!s.checkpoints;e+=250){let t=y[e];o.fillStyle=`#384b58`,o.beginPath(),o.arc(h(t.x),g(t.z),9,0,Math.PI*2),o.fill()}let E=y.at(-1),D=h(E.x),O=g(E.z);for(let e=0;e<6;e++)for(let t=0;t<2;t++)o.fillStyle=(e+t)%2?`#10161d`:`white`,o.fillRect(D+e*10-30,O+t*10-10,10,10);let k=y[0];o.strokeStyle=`white`,o.lineWidth=6,o.beginPath(),o.moveTo(h(k.x)-21,g(k.z)),o.lineTo(h(k.x)+21,g(k.z)),o.stroke()}(_.track,b),n.drawImage(a,0,0),n.lineWidth=10,n.lineJoin=`round`,n.beginPath();for(let e of c){if(e.s>y.s)break;n.lineTo(h(e.x),g(e.z))}if(n.strokeStyle=`#ffac34`,n.stroke(),s.checkpoints)for(let[e,t]of s.checkpoints.entries()){let r=s.world.frame(t.station),i=h(r.x),a=g(r.z);n.beginPath(),n.arc(i,a,23,0,Math.PI*2),n.fillStyle=y.s>=t.station?`#ffc44c`:`#9adeff`,n.fill(),n.fillStyle=`#142132`,n.font=`900 33px system-ui`,n.fillText(e+1,i-10,a+11)}for(let e of _.rivals){if(e.dead||e.wrecked||e.finished)continue;let t=ic(s,e);n.fillStyle=`#fb6250`,n.beginPath(),n.arc(h(t.x),g(t.z),7,0,2*Math.PI),n.fill()}let x=b.yaw+y.bike.heading;n.save(),n.translate(h(b.x),g(b.z)),n.rotate(Math.atan2(l*Math.sin(x),u*Math.cos(x))),n.beginPath(),n.moveTo(0,-29),n.lineTo(21,20),n.lineTo(0,12),n.lineTo(-21,20),n.closePath(),n.strokeStyle=`#060f17`,n.lineWidth=11,n.stroke(),n.fillStyle=`#ffbf40`,n.fill(),n.strokeStyle=`#fff0be`,n.lineWidth=3,n.stroke(),n.restore()},toggle:_}}(document.getElementById(`course-toggle`)),g=document.getElementById(`rash-radar`),_=g?.getContext?.(`2d`)||null,v=document.getElementById(`hydroplane-badge`),y=function(){let e=null,t=null,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null,u=null,d=!1,f=!1,p=0;function m(e,t=.8){let n=Math.max(1,Math.floor(e.sampleRate*t)),r=e.createBuffer(1,n,e.sampleRate),i=r.getChannelData(0);for(let e=0;e<n;e+=1)i[e]=Math.random()*2-1;return r}function h(n,r,i,a,o=i){if(f&&e&&u&&!d)try{let s=e.currentTime,c=e.createBufferSource();c.buffer=u;let l=e.createBiquadFilter();l.type=r,l.frequency.setValueAtTime(i,s),l.frequency.exponentialRampToValueAtTime(Math.max(60,o),s+n);let d=e.createGain();d.gain.setValueAtTime(a,s),d.gain.exponentialRampToValueAtTime(.001,s+n),c.connect(l),l.connect(d),d.connect(t),c.start(s),c.stop(s+n+.02)}catch{}}function g(n){d=!!n;try{t&&e&&t.gain.setTargetAtTime(d?0:.24,e.currentTime,.03),d&&l&&e&&l.gain.setTargetAtTime(0,e.currentTime,.02)}catch{}return d}return{unlock:function(){if(f){try{e&&e.state===`suspended`&&e.resume()}catch{}return!0}try{let p=window.AudioContext||window.webkitAudioContext;if(!p)return!1;e=new p,e.state===`suspended`&&e.resume(),t=e.createGain(),t.gain.value=d?0:.24,t.connect(e.destination),u=m(e,1),n=e.createOscillator(),n.type=`sawtooth`,n.frequency.value=58,r=e.createOscillator(),r.type=`triangle`,r.frequency.value=29,i=e.createBiquadFilter(),i.type=`lowpass`,i.frequency.value=260,i.Q.value=2.4,a=e.createGain(),a.gain.value=0,n.connect(i),r.connect(i),i.connect(a),a.connect(t),n.start(),r.start(),o=e.createBufferSource(),o.buffer=u,o.loop=!0;let h=e.createBiquadFilter();return h.type=`bandpass`,h.frequency.value=1400,h.Q.value=1.2,s=e.createGain(),s.gain.value=0,o.connect(h),h.connect(s),s.connect(t),o.start(),c=e.createOscillator(),c.type=`triangle`,c.frequency.value=720,l=e.createGain(),l.gain.value=0,c.connect(l),l.connect(t),c.start(),f=!0,!0}catch{return e=null,f=!1,!1}},update:function({speedMs:t=0,rpm:o=1400,rpmPct:u=0,nitroActive:m=!1,wipeout:h=!1,copDistM:g=999,dtS:_=.016}={}){if(f&&e&&!d)try{let d=e.currentTime,f=Math.min(1,Math.max(0,t/75)),v=Math.min(1,Math.max(0,u/100)),y=Math.max(24,o/60),b=o?h?.025:.08+f*.14+(m?.05:0):0;if(n.frequency.setTargetAtTime(y,d,.04),r.frequency.setTargetAtTime(y*.5,d,.04),i.frequency.setTargetAtTime(220+v*680+(m?600:0),d,.05),a.gain.setTargetAtTime(b,d,.05),s.gain.setTargetAtTime(m&&!h?.22:0,d,.06),g<65){p+=Math.min(.05,Math.max(.001,_))*4.8;let e=835+Math.sin(p)*185,t=Math.max(0,1-g/65);c.frequency.setTargetAtTime(e,d,.03),l.gain.setTargetAtTime(t*t*.11,d,.06)}else l.gain.setTargetAtTime(0,d,.08)}catch{}},playMeleeHit:function(n=!1){if(f&&e&&!d)try{let r=e.currentTime,i=e.createOscillator(),a=e.createGain();if(i.type=n?`square`:`triangle`,i.frequency.setValueAtTime(n?520:170,r),i.frequency.exponentialRampToValueAtTime(n?185:58,r+.14),a.gain.setValueAtTime(n?.34:.42,r),a.gain.exponentialRampToValueAtTime(.001,r+.16),i.connect(a),a.connect(t),i.start(r),i.stop(r+.17),n){let n=e.createOscillator(),i=e.createGain();n.type=`sine`,n.frequency.setValueAtTime(1180,r),n.frequency.exponentialRampToValueAtTime(760,r+.22),i.gain.setValueAtTime(.16,r),i.gain.exponentialRampToValueAtTime(.001,r+.24),n.connect(i),i.connect(t),n.start(r),n.stop(r+.25)}h(.08,`highpass`,n?1800:400,.22)}catch{}},playCrash:function(){h(.45,`lowpass`,920,.52,120),h(.28,`bandpass`,2200,.26,480)},playWoodBreak:function(){h(.22,`bandpass`,1100,.34,240)},playGearShift:function(){if(f&&e&&!d)try{let n=e.currentTime,r=e.createOscillator(),i=e.createGain();r.type=`triangle`,r.frequency.setValueAtTime(240,n),r.frequency.exponentialRampToValueAtTime(140,n+.08),i.gain.setValueAtTime(.11,n),i.gain.exponentialRampToValueAtTime(.001,n+.09),r.connect(i),i.connect(t),r.start(n),r.stop(n+.1)}catch{}},playFinishFanfare:function(){if(f&&e&&!d)try{[392,523.25,659.25,783.99].forEach((n,r)=>{let i=e.currentTime+r*.11,a=e.createOscillator(),o=e.createGain();a.type=`triangle`,a.frequency.setValueAtTime(n,i),o.gain.setValueAtTime(.22,i),o.gain.exponentialRampToValueAtTime(.001,i+.34),a.connect(o),o.connect(t),a.start(i),a.stop(i+.36)})}catch{}},setMuted:g,isMuted:()=>d,toggleMute:()=>g(!d),dispose:function(){try{n?.stop(),r?.stop(),o?.stop(),c?.stop(),e?.close?.()}catch{}e=null,f=!1}}}(),b={ready:!1,webgpuReady:!1,uncapturedErrors:[],trackId:`pacific`,speedMph:0,position:12,distanceM:0,cash:250,weapon:`fist`,combatHits:0,wipeouts:0,physicsTelemetry:null,fps:0,frames:0,audioMuted:!1,finishState:null,cameraMode:`chase`,webxr:null,setCameraMode:null,triggerNitro:null,triggerAttack:null,triggerKick:null,triggerCrashDemo:null,toggleAudio:null,selectTrack:null,nextTrack:null,buyUpgrade:null,restartRace:null};window.__ULG_ROADRASH__=b;let x=0,S=(e,n=2)=>{t&&(t.textContent=e,t.classList.add(`show`),x=n)};uC(`Preparing materials and graphics…`);let C=null;try{C=await oC({container:e}),b.webgpuReady=!0,b.compounds=[ma,pa,ha,ga].map(e=>{let{rho0:t,gShear:n,kVol:r,cp:i,closureHash:a,mdEnergyEv:o}=C.materialBank.getMaterialInfo(e);return{key:e,rho0:t,gShear:n,kVol:r,cp:i,closureHash:a,mdEnergyEv:o}})}catch(e){console.error(`[ulg-rash] WebGPU overlay failed:`,e),b.uncapturedErrors.push(`WebGPU init: ${e?.message||e}`)}uC(`Starting physics workers…`);let w;if(C&&typeof Worker==`function`&&!new URLSearchParams(location.search).has(`direct`))try{let{createRoadCompute:e}=await _t(async()=>{let{createRoadCompute:e}=await import(`./roadCompute-DmmXfyzs.js`);return{createRoadCompute:e}},__vite__mapDeps([3,4,1,5,6]),import.meta.url);w=await e(C.compounds),b.compute=w.stats}catch(e){b.compute={active:!1,error:String(e)},console.warn(`[road] Local workers unavailable`,e)}let T=null,E=null,D=null,O=`chase`,k=`flat`,A=!1,j=0,M=!1,N=!1,P=!1,F={},I={},L=new Set,ee=op(async e=>{let t=T,n=sr(!0);j>0&&(j=Math.max(0,j-e)),await t.step(e,n);let r=t.player;return t===T&&!(r.finished||r.busted||(r.dead||r.wrecked)&&(!r.crash||r.crash.settled))});b.clock=ee.stats;let R=null,z=!1,B=document.getElementById(`btn-counter`),V=new Set;function te(){z=!z,V.clear(),B.textContent=z?`Steering · Countersteer`:`Steering · Direct`,B.setAttribute(`aria-pressed`,String(z)),document.getElementById(`counter-tip`).hidden=!z,document.getElementById(`steering-label`).textContent=z?`COUNTERSTEER`:`STATUS`,S(z?`Countersteer · Press left to tip right`:`Direct steering`,2)}B.addEventListener(`click`,te);let H=!0,ne=document.getElementById(`btn-grid`);ne.addEventListener(`click`,()=>{H=!H,ne.textContent=H?`Start · Rolling`:`Start · Standing`,ne.setAttribute(`aria-pressed`,String(H)),mt(b.trackId),J(!1)}),document.getElementById(`btn-impact`).addEventListener(`click`,()=>{J(!1),T.triggerCrashDemo(),cr()});let re=0,ie=0,ae=0,U=0,oe=new Set;function W(){oe.clear(),V.clear(),ie=ae=re=U=j=0}let G=document.getElementById(`rash-hint`),K=G.querySelector(`.pad-hint`),q=K.textContent,se=document.getElementById(`hud-body`),ce=document.getElementById(`hud-toggle`);function J(e){se.classList.toggle(`collapsed`,!e),ce.setAttribute(`aria-expanded`,String(e)),ce.textContent=e?`Close`:`Menu`}function le(){ee.stop(),T.setPaused(!0),W(),J(!1),s.classList.remove(`hidden`),it()}function ue(){s.classList.add(`hidden`),sn(),b.finishState&&(f.textContent=`$`+T.player.cash,u.classList.remove(`hidden`))}let de=()=>{A||(A=!0,document.body.classList.remove(`rash-booting`),lC.dispatchEvent(new Event(`ready`)))},fe=document.getElementById(`garage-bikes`),pe=document.getElementById(`garage-select`),me=`street`,he=function(e,t,n){let r;try{r=JSON.parse(localStorage.getItem(fr))}catch{}if(r?.version!==1)return{cash:250,model:`street`,owned:[],bikes:new Map};let i=Number.isSafeInteger(r.cash)&&r.cash>=0?r.cash:250,a=Object.keys(e),o=new Set([...t.map(e=>e.id),...a.filter(er).map(e=>`luggage:`+e)]),s=[...new Set(Array.isArray(r.owned)?r.owned.filter(e=>o.has(e)):[])],c=new Map;for(let e of a){let t=r.bikes?.[e];t&&typeof t==`object`&&c.set(e,t)}return{cash:i,model:a.includes(r.model)?r.model:`street`,owned:s,bikes:c}}(im,u7),Y=he.bikes,ge=document.getElementById(`swap-weapon`),_e=document.getElementById(`weapon-hint`),et;function tt(){if(!T)return;let e=T.player,t=e.bike,n=[t.model,t.damage.lost,t.packing,e.cash,e.weapon,e.ownedUpgrades.size].join(`/`);et!==n&&(b.loadout=T.inventory.snapshot(),et===void 0?Y.set(t.model,b.loadout):b.garageSaved=function(e,t,n){let{player:r,inventory:i}=t;e.set(r.bike.model,i.snapshot());let a={version:1,cash:r.cash,model:r.bike.model,owned:[...r.ownedUpgrades],bikes:Object.fromEntries(e)};try{return localStorage.setItem(fr,JSON.stringify(a)),!0}catch{return!1}}(Y,T),et=n)}function nt(){T&&!on()&&T.inventory.cycle()&&(tt(),S(T.player.weapon.toUpperCase(),1))}ge.onclick=()=>{nt(),ge.blur()};function rt(e){me=e;let t=T.player.bike.model===e;for(let t of fe.children)t.setAttribute(`aria-pressed`,String(t.dataset.model===e));let n=im[e],r=t?T.player.bike.damage:null,i=Y.get(e),a=r?r.lost:i?.lost||0,o=t?T.player.bike:{model:e,luggage:i?.luggage,damage:{lost:a}};(function(e,t,n,r){let i=document.getElementById(`garage-luggage`),a=er(t),o=e.player,s=o.bike,c=e.inventory;if(i.replaceChildren(),i.hidden=!a,!a)return;let l=s.model===t,u=l&&s.luggage,d=gn(t).length,f=document.createElement(`div`);f.className=`rack-head`;let p=document.createElement(`strong`);p.textContent=d===3?`Panniers + top box`:`Twin panniers`;let m=document.createElement(`button`);m.type=`button`,m.className=`hud-btn`,m.id=`garage-fit`,m.disabled=!l||c.locked()||!c.owned()&&o.cash<a,m.textContent=l?u?`Remove cases`:c.owned()?`Fit cases`:`Fit · $`+a:`Ride to equip`,m.onclick=()=>{c.change(!u)&&r()},f.append(p,m),i.append(f);let h=nr(s),g=document.createElement(`div`);if(g.className=`garage-meta`,g.textContent=u?`Switch with Q, RB, left XR grip or tap the weapon display. Removed cases return their tools to the garage.`:d+` extra weapons · `+(d===3?19:14)+` kg empty`,i.append(g),!u)return;let _=document.createElement(`div`);_.className=`rack-slots`;let v=new Set([o.weapon,...Object.values(s.cargo).map(e=>e.id)]);for(let e of gn(t)){let t=document.createElement(`label`);t.textContent=Z[e].label;let i=document.createElement(`select`);i.dataset.mount=e;let a=!h.includes(e);i.disabled=a||c.locked(),i.add(new Option(a?`Lost`:`Empty`,``));for(let t of n)t.kind===`weapon`&&o.ownedUpgrades.has(t.id)&&(v.has(t.id)&&s.cargo[e]?.id!==t.id||i.add(new Option(t.weaponId,t.weaponId)));i.value=s.cargo[e]?.id??``,i.onchange=()=>{c.stow(e,i.value),r()},t.append(i),_.append(t)}i.append(_)})(T,e,u7,it);let s=Object.values(Z).filter(e=>e.bit&a).map(e=>e.label),c=Math.round(sm(n,T.player.ownedUpgrades.has(`exhaust`))*2.237),l=[];a&&l.push(`Missing `+s.join(`, `)),r?.frontLost||r?.rearLost?l.push(`Axle torn off`):r?.fork&&l.push(`Fork bent `+Math.max(1,Math.round(240*r.fork))+` mm`),r?.frame&&l.push(`Dented frame`),r?.engine&&l.push(`Engine damaged`);let u=Math.round(n.travel*1e3*(1-.65*(r?.fork||0)));document.getElementById(`garage-spec`).textContent=[`${+ar(n,o).toFixed(1)} kg · ${n.torque} Nm · ${u} mm travel · ${c} mph gearing`,...l].join(` · `),pe.disabled=t&&!l.length,pe.textContent=t?l.length?`Refit & restart`:`Selected`:M?`Restart on this bike`:`Ride this bike`}for(let[e,t]of Object.entries(im)){let n=document.createElement(`button`);n.className=`machine`,n.type=`button`,n.dataset.model=e,n.style.setProperty(`--paint`,`#`+t.color.toString(16).padStart(6,`0`)),n.innerHTML=`<small>${t.type}</small><strong>${t.name}</strong>`,n.addEventListener(`click`,()=>rt(e)),fe.appendChild(n)}pe.addEventListener(`click`,()=>{me===T.player.bike.model&&(T.player.bike.damage.lost=0),mt(b.trackId,me),ue()});let it=()=>{if(c&&T){tt(),rt(T.player.bike.model),l.textContent=`$${T.player.cash}`,c.innerHTML=``;for(let e of u7){let t=T.player.ownedUpgrades.has(e.id),n=document.createElement(`div`);n.className=`garage-row`,n.innerHTML=`<div><div><strong>${e.label}</strong></div><div class="garage-meta">${e.meta}</div></div>`;let r=document.createElement(`button`);r.className=`hud-btn`;let i=!!(T.player.dead||T.player.wrecked||T.player.busted);r.dataset.upgrade=e.id;let a=e.kind===`weapon`,o=a&&T.player.weapon===e.weaponId;r.textContent=t?a?o?`In hand`:`Equip`:`Owned`:`$`+e.cost,r.disabled=i||a&&T.inventory.locked()||(t?!a||o:T.player.cash<e.cost),r.addEventListener(`click`,()=>{T.buyUpgrade(e.id).ok&&S(t?`EQUIPPED ${e.id.toUpperCase()}`:`BOUGHT ${e.id.toUpperCase()}`),it()}),n.appendChild(r),c.appendChild(n)}}},at=e=>{let t=E?E.setCameraMode(e):e===`cockpit`?`cockpit`:`chase`;return b.cameraMode=t,a&&(a.textContent=`Cam: ${t===`cockpit`?`Cockpit`:`Chase`}`),t};b.setCameraMode=at;function ot(){let e=T?.player;return e?.wrecked&&!e.dead&&e.crash&&!e.crash.injuries.has(`torso`)}let st=document.getElementById(`limb-view`),ct=document.querySelector(`#limb-controls .limb-keys`),lt=document.querySelector(`#limb-controls .limb-sticks`),X;function ut(){if(!fd(T?.player))return;let e=T.player.crash;tf(T.track,e)||(X=X===e?null:e),st.blur()}st.addEventListener(`click`,ut);let dt=e=>{if(!u)return;if(u.classList.toggle(`compact`,!!(e.dead||e.injured||ot())),u.classList.toggle(`fatal`,e.dead||e.injured),ot()&&(document.querySelector(`#limb-controls small`).textContent=`Replay to race again`,J(!1)),e.dead||e.injured){b.finishState=e.dead?`fatal`:`injured`,e.dead&&W(),J(!1),d.textContent=e.dead?`FATAL CRASH`:`INJURED · DNF`,f.textContent=(Math.floor(e.finishTimeS*10)/10).toFixed(1)+` s`,p.textContent=``,u.classList.remove(`hidden`);return}let t=!(!e.wrecked||e.finished),n=!(!e.busted||e.finished||t);if(b.finishState=t?`wrecked`:n?`busted`:`finished`,d&&(d.textContent=t?`BIKE TOTALED!`:n?`BUSTED!`:`FINISH #${e.finishPosition||e.position}!`),f&&(f.textContent=`$${e.cash}`),p){let r=(e.finishTimeS||e.simTimeS||0).toFixed(1),i=t?`−$120 TOW`:n?`−$100 FINE`:`+$${e.lastPrizeCash||0}`;p.innerHTML=`<div class="finish-stat"><span>Rank</span>#${e.finishPosition||e.position} / ${e.totalRacers}</div><div class="finish-stat"><span>Time</span>${r} s</div><div class="finish-stat"><span>${t||n?`Penalty`:`Prize`}</span>${i}</div><div class="finish-stat"><span>Hits / Stolen</span>${e.combatHits} / ${e.stolenWeapons||0}</div>`}if(T.track.checkpoints){let t=e.splits.slice();e.finished&&t.push({name:`Soldotna`,time:e.finishTimeS});for(let e of t){let t=document.createElement(`div`),n=document.createElement(`span`);t.className=`finish-stat`,n.textContent=e.name,t.append(n,cC(e.time)),p.append(t)}}u.classList.remove(`hidden`)},ft=()=>(y.unlock(),b.audioMuted=y.toggleMute(),o&&(o.textContent=`Sound: ${b.audioMuted?`OFF`:`ON`}`),b.audioMuted);b.toggleAudio=ft;let pt=1;function mt(n,r=T?.player.bike.model??he.model){tt();let i=T?.player.cash??he.cash,a=T?.player.ownedUpgrades??he.owned,o=T?.player?.weapon??`fist`;ee.stop(),T?.dispose(),W(),j=0,M=!1,L.clear(),I={...I,throttle:0,boost:!1},R=b.timing=null,b.trackId=n,b.model=r,b.finishState=null,document.querySelector(`#limb-controls small`).textContent=`Release to recover`,b.impact=null,document.body.classList.remove(`rash-down`),pt=1,u?.classList.add(`hidden`),ht.sync(n);let s=ms(n);w?.prepareTrack(n),document.getElementById(`world-credit`).hidden=!s.world,T=p7(s,{model:r,device:C?.gpu.device,bank:C?.materialBank,compute:w,onEvent(e){e.kind===`banner`?S(e.text,2.2):e.kind===`checkpoint`?S(e.split.name+` · `+cC(e.split.time),4):e.kind===`finish`?(y.playFinishFanfare(),dt(T.getHudSnapshot())):(C?.spawnEventBurst(e),e.kind===`wipeout`?(j=0,E?.addShake(.42),y.playCrash()):e.kind===`melee_hit`?(E?.addShake(.16),y.playMeleeHit(!!e.metallic)):e.kind===`wood_break`&&y.playWoodBreak())}}),T.player.cash=i;for(let e of a)T.player.ownedUpgrades.add(e);T.inventory.restore(Y.get(r),o),T.applyUpgrades(),T.player.nitro=T.player.maxNitro,tt(),E?E.setSimulation(T):E=nC(T,{container:e}),C?.reset(),C?.prepareRoad(s,T.player.s),J(!1),t.classList.remove(`show`),x=0,G.hidden=!1,it()}let ht=mf(i,{change:mt,pause(){ee.stop(),T.setPaused(!0),W(),J(!1)},resume:sn,error(e){i.value=b.trackId,S(e,3)}}),gt=new URLSearchParams(location.search).get(`course`),en=[...i.options].find(e=>e.value===gt)?.value??sf.id;uC(`Loading the course…`),await ht.pick(en)||(mt(`pacific`),S(`Map unavailable · Riding Pacific Coast Highway`,4)),uC(`Drawing the starting grid…`),await(D=fn({mode:`three-webgl`,renderer:E.renderer,onSessionChange({mode:e,stereoActive:t}){document.body.classList.toggle(`rash-stereo`,e===`stereo-preview`),t?(k===`flat`&&(O=b.cameraMode),at(`cockpit`)):at(O),k=e}})).probeSupport();let tn=document.getElementById(`xr-btn-slot`);tn&&D.mountVrButton(tn,{className:`hud-btn`}),b.webxr={getMode:()=>D.getMode(),isStereoActive:()=>D.isStereoActive(),setStereoPreview:e=>D.setStereoPreview(e),toggleVr:()=>D.toggleVr(),injectVirtualInput:e=>D.injectVirtualInput(e),getSupport:()=>D.getSupport()},D.isStereoActive()&&(document.body.classList.toggle(`rash-stereo`,D.getMode()===`stereo-preview`),at(`cockpit`));let nn=()=>ht.next(b.trackId);b.nextTrack=nn;let rn=()=>{y.unlock()};window.addEventListener(`keydown`,rn,{once:!0}),window.addEventListener(`mousedown`,rn,{once:!0}),window.addEventListener(`touchstart`,rn,{once:!0});let an=e=>e&&[`SELECT`,`INPUT`,`TEXTAREA`].includes(e.tagName),on=()=>!!(ht.dialog.open||s&&!s.classList.contains(`hidden`)||u&&!u.classList.contains(`hidden`));function sn(){document.hidden||N||P||b.reconnecting||ht.dialog.open||!s.classList.contains(`hidden`)||(T.setPaused(!1),M&&(!b.finishState||T.player.crash&&!T.player.crash.settled)&&ee.start())}function ln(){ee.stop(),W(),T.setPaused(!0),b.raceTime=T.raceTime}document.querySelectorAll(`.hud-btn`).forEach(e=>{e.addEventListener(`click`,()=>e.blur())}),window.addEventListener(`blur`,W),document.addEventListener(`visibilitychange`,()=>{document.hidden?ln():sn(),R=null}),window.addEventListener(`keydown`,e=>{if(!ht.dialog.open&&!(e.repeat&&[`KeyG`,`KeyC`,`KeyM`].includes(e.code))){if(e.code===`Escape`)s.classList.contains(`hidden`)?(J(!1),h.toggle(!1)):ue();else if(!(an(e.target)||an(document.activeElement))&&(e.code!==`Space`&&e.code!==`Enter`||e.target?.tagName!==`BUTTON`&&document.activeElement?.tagName!==`BUTTON`)){if(e.code===`KeyG`&&!D.isStereoActive()&&(!u||u.classList.contains(`hidden`))){if(!s.classList.contains(`hidden`)){ue();return}le()}else(!on()||s.classList.contains(`hidden`)&&!ht.dialog.open&&(ot()&&/^(Key[WASDV]|Arrow(Up|Down|Left|Right))$/.test(e.code)||T&&e.code.startsWith(`Arrow`)&&tf(T.track,T.player.crash)))&&(e.code===`KeyV`&&!e.repeat&&!e.ctrlKey&&!e.metaKey?ut():e.code===`KeyQ`&&!e.ctrlKey&&!e.metaKey&&!e.altKey?e.repeat||nt():e.code===`KeyB`?e.repeat||e.ctrlKey||e.metaKey||e.altKey||te():(e.code.startsWith(`Arrow`)&&e.preventDefault(),!z||e.repeat||e.code!==`KeyA`&&e.code!==`KeyD`||T?.player.crash||V.add(e.code),oe.add(e.code),cr(),e.code===`Space`&&(e.preventDefault(),T?.triggerAttack()),e.code===`KeyP`&&(e.preventDefault(),e.repeat||h.toggle()),e.code===`KeyK`&&T?.triggerKick(),e.code===`KeyC`&&at(b.cameraMode===`cockpit`?`chase`:`cockpit`),e.code===`KeyM`&&ft()))}}}),window.addEventListener(`keyup`,e=>oe.delete(e.code)),window.addEventListener(`mousedown`,e=>{e.target!==E?.renderer?.domElement||on()||(e.button===0&&T?.triggerAttack(),e.button===2&&T?.triggerKick())}),window.addEventListener(`contextmenu`,e=>{e.target===E?.renderer?.domElement&&e.preventDefault()}),ce.addEventListener(`click`,()=>J(se.classList.contains(`collapsed`))),se.addEventListener(`click`,e=>{e.target.closest(`#btn-nitro, #xr-btn-slot, .ulg-touch-toggle`)&&J(!1)}),window.addEventListener(`pointerdown`,e=>{e.target.closest(`#ulg-hud`)||J(!1)}),document.getElementById(`btn-garage`)?.addEventListener(`click`,()=>{(!u||u.classList.contains(`hidden`))&&le()}),document.getElementById(`btn-garage-close`)?.addEventListener(`click`,ue),document.getElementById(`btn-nitro`)?.addEventListener(`click`,()=>{j=1.6}),a?.addEventListener(`click`,()=>at(b.cameraMode===`cockpit`?`chase`:`cockpit`)),o?.addEventListener(`click`,ft),document.getElementById(`btn-reset`)?.addEventListener(`click`,()=>mt(b.trackId)),document.getElementById(`btn-next-track`)?.addEventListener(`click`,nn),document.getElementById(`btn-finish-replay`)?.addEventListener(`click`,()=>mt(b.trackId)),document.getElementById(`btn-finish-garage`)?.addEventListener(`click`,()=>{u?.classList.add(`hidden`),le()});let un=cn({mode:`fps`,onSecondary:e=>{ie=e.x,ae=e.y},onMove:e=>{re=e.x,U=e.y,e.y>0&&cr()},actions:[{label:`Punch`,onPress:()=>T?.triggerAttack()},{label:`Kick`,onPress:()=>T?.triggerKick()},{label:`Nitro`,onPress:()=>{j=1.5,cr()}}]});for(let e of document.querySelectorAll(`.ulg-touch-btn`))e.addEventListener(`pointerdown`,t=>e.setPointerCapture(t.pointerId));se.querySelector(`.hud-actions`).append(document.querySelector(`.ulg-touch-toggle`)),b.triggerNitro=(e=1.4)=>{j=Math.max(j,e)},b.triggerAttack=()=>T?.triggerAttack(),b.triggerKick=()=>T?.triggerKick(),b.triggerCrashDemo=()=>T?.triggerCrashDemo(),b.selectTrack=ht.pick,b.buyUpgrade=e=>{let t=T?.buyUpgrade(e);return tt(),t},b.restartRace=()=>mt(b.trackId),b.ready=!0;let dn=performance.now()/1e3,pn=0,mn=0,hn=0,_n=!1,tr=!1,rr=!1,ir=!1,or=(e,t)=>{let n=document.getElementById(e);n&&(n.style.width=`${Math.max(0,Math.min(100,t))}%`)};function sr(e=!1){let t=!!T&&tf(T.track,T.player.crash),n=t||fd(T?.player),r=un.isVisible()?U:0,i=oe.has(`KeyS`)?1:Math.max(0,-r,-F.moveY||0,I.brake||0);(n||i>.04)&&(j=0);let a=oe.has(`KeyW`)||j>0?1:Math.max(0,r,F.moveY||0,I.throttle||0),o=(un.isVisible()?re:0)+(F.moveX||0)+(I.steer||0),s=Math.min(1,Math.max(0,(Math.abs(o)-.04)/.96)),c=Math.sign(o)*s*(.78+.22*s);(oe.has(`KeyA`)||V.has(`KeyA`))&&--c,(oe.has(`KeyD`)||V.has(`KeyD`))&&(c+=1),e&&V.clear(),c=Math.max(-1,Math.min(1,c));let l=oe.has(`ShiftLeft`)||oe.has(`ShiftRight`)||j>0||!!(F.gripRight||I.boost),u=Math.min(1,Math.max(-1,ie+(I.leanX||0)+(F.turnAxis||0)+Number(oe.has(`ArrowRight`))-Number(oe.has(`ArrowLeft`)))),d=Math.min(1,Math.max(-1,ae+(I.leanY||0)+(F.rightY||0)+Number(oe.has(`ArrowUp`))-Number(oe.has(`ArrowDown`))));n||(X=null);let f=t||n&&X===T.player.crash;return{throttle:a,brake:i,steer:c,countersteer:z,leanX:u,leanY:d,nitro:l,submerged:t,lookAround:f,airTempK:C?.getAirTempK()}}function cr(){if(!T||M||N||b.reconnecting||ht.dialog.open||document.hidden||!s.classList.contains(`hidden`))return;let{throttle:e,nitro:t}=sr();if(e||t||T.player.crash){if(!T.player.crash&&H){let e=T.track.world?Math.min(22,Math.sqrt(3.4/Math.max(.01,...T.track.samples.slice(9,31).map(e=>Math.abs(e.curvature))))):25;o_([T.player],e);for(let t of[...T.rivals,T.cop])o_([t],T.track.world?Math.min(e,T.track.world.advisory(t.s)):e)}M=!0,G.hidden=!0,ee.start()}}function lr(t){t&&t.gpu.device.lost.then(async()=>{if(!(P||C!==t)){ee.stop(),b.reconnecting=!0,b.webgpuReady=!1,R=b.timing=null,T.setPaused(!0),T.setDevice(null),C=null,S(`Reconnecting to WebGPU…`);try{t.dispose();let n=await oC({container:e});if(P){n.dispose(),n.gpu.device.destroy();return}C=n,T.setDevice(n.gpu.device),n.prepareRoad(T.track,T.player.s),b.webgpuReady=!0,lr(n),S(`WebGPU restored`)}catch(e){b.uncapturedErrors.push(String(e)),S(`WebGPU offline · reduced physics`,6)}finally{b.reconnecting=!1,sn()}}})}E.renderer.setAnimationLoop(()=>{let e=performance.now()/1e3,i=e-dn,o=Math.min(.05,Math.max(.001,i));dn=e,ht.dialog.open||function(){let e=I;if(I=function(e){try{return __(navigator.getGamepads?.()||[],e)}catch{}}(L)||{},I.held!==e.held&&(K.textContent=I.held?`Release throttle and nitro to start`:q),b.gamepad!==I.index&&(b.gamepad=I.index,document.body.classList.toggle(`rash-gamepad`,I.index!==void 0)),I.index===void 0||document.hidden)return;let t=t=>I[t]&&!e[t];if(t(`inspect`)&&s.classList.contains(`hidden`)&&ut(),s.classList.contains(`hidden`))b.finishState?t(`strike`)?mt(b.trackId):t(`view`)&&b.finishState===`finished`&&nn():!D.isStereoActive()&&t(`menu`)?le():(t(`swap`)&&nt(),t(`strike`)&&T.triggerAttack(),t(`kick`)&&T.triggerKick(),t(`view`)&&!D.isStereoActive()&&a.click());else if(t(`menu`)||t(`kick`))ue();else if(t(`strike`))pe.disabled?ue():pe.click();else if(t(`previous`)||t(`next`)){let e=Object.keys(im);rt(e[(e.indexOf(me)+e.length+(t(`next`)?1:-1))%e.length])}}();let c=!!(ht.dialog.open||s&&!s.classList.contains(`hidden`));x>0&&(x-=o)<=0&&t?.classList.remove(`show`),F=D.pollInput(o),!c&&!b.finishState&&(F.gripLeft&&!_n&&nt(),F.fire&&!tr&&T?.triggerAttack(),F.altFire&&!rr&&T?.triggerKick()),F.buttonA&&!ir&&!c&&(b.finishState?mt(b.trackId):D.isStereoActive()||a.click()),_n=!!F.gripLeft,tr=!!F.fire,rr=!!F.altFire,ir=!!F.buttonA,cr();let l=sr(),{steer:u,countersteer:d}=l;if(!c&&!document.hidden&&!N&&!b.reconnecting&&ot()&&T.player.crash.settled&&tp(T.player.crash,l)&&ee.start(),M&&!c&&C?.prepareRoad(T.track,T.player.s),w?.stats.active&&!c&&!document.hidden&&D.getMode()===`flat`){let e=w.sample(i*1e3,ee.stats.lagMs),t=Math.min(window.devicePixelRatio||1,2)*e;Math.abs(E.renderer.getPixelRatio()-t)>.005&&(E.renderer.setPixelRatio(t),C?.setScale(e))}let f=E.render(o,{xrMode:D.getMode(),ipdM:D.ipdM,controls:l});c||C?.updateAndRender({dtS:o,...f}),de();let{gear:p,rpmPct:S,rpm:O}=s_(T.player.bike);p!==pt&&(p>pt&&y.playGearShift(),pt=p);let k=!!(T.player.dead||T.player.finished||T.player.busted||T.player.wrecked),A=k||c;y.update({speedMs:A?0:Math.hypot(T.player.speedMs,T.player.lateralVel),gear:p,rpmPct:A?0:S,rpm:A?0:O,nitroActive:!A&&!!T.player.nitroActive,wipeout:!A&&T.player.wipeoutTimer>0,copDistM:A?999:Math.abs(T.cop.s-T.player.s),dtS:o});let j=k&&(!b.finishState||T.player.dead&&b.finishState!==`fatal`)?T.getHudSnapshot():null;j&&dt(j);let P=T.player,z=l.submerged||fd(P);(l.lookAround!==b.looking||b.submerged!==l.submerged||z&&b.viewPad!==I.index)&&(b.looking=l.lookAround,b.submerged=l.submerged,b.viewPad=I.index,document.body.classList.toggle(`rash-orbit`,b.looking),ct.textContent=b.looking?`WASD limbs · Arrows look`:`WASD arms · Arrows legs`,lt.textContent=b.looking?`L stick limbs · R stick look`:`L stick arms · R stick legs`,st.hidden=b.submerged,st.setAttribute(`aria-pressed`,String(b.looking)),st.textContent=(b.looking?`Arm & leg controls`:`Look around`)+(I.index===void 0?un.isVisible()?``:` · V`:` · R3`)),document.body.classList.toggle(`rash-down`,z&&(!k||ot()));let B=Math.cos(P.bike.heading)<0?-1:1,V=T.traffic.some(e=>B*e.speedMs<0&&e.wreckTimer<=0&&B*(e.s-P.s)>0&&B*(e.s-P.s)<B*(P.speedMs-e.speedMs)*1.25&&Math.abs(e.lateral-P.lateral)<2.15),te=z?P.crash.injuries.size?`Fractures · `+P.crash.injuries.size:`Rider down`:V?`Oncoming traffic`:P.yAir>.25?`Airborne`:P.hasPuddle&&P.speedMs>18?`Wet road · Low grip`:P.surfaceMatKey===`SiO2`?`Off road · `+Math.round(Math.abs(P.lateral))+` m from center`:B<0?`Toward the start`:``;if(v.classList.toggle(`hidden`,!te||k),v.classList.toggle(`danger`,V||P.wipeoutTimer>0),v.textContent!==te&&(v.textContent=te),h.paint(T,e),_&&b.frames%2==0){let e=g.width,t=g.height,n=P.s-(B>0?30:260),r=e=>t*(1-(30+B*(e-P.s))/290),i=Math.max(cs+2.2,Math.abs(P.lateral)),a=t=>e*(.5+t/i*B*.42);_.clearRect(0,0,e,t),_.fillStyle=`#1f2531`;let o=T.track.world;if(o){_.beginPath();for(let e=0;e<=290;e+=5){let t=n+e;_.lineTo(a(-o.halfWidthAt(t,-1)),r(t))}for(let e=290;e>=0;e-=5){let t=n+e;_.lineTo(a(o.halfWidthAt(t,1)),r(t))}_.fill()}else _.fillRect(a(-cs),0,a(cs)-a(-cs),t);_.strokeStyle=`rgba(245, 158, 11, 0.55)`,_.setLineDash([5,5]),_.beginPath(),_.moveTo(e*.5,0),_.lineTo(e*.5,t),_.stroke(),_.setLineDash([]),_.fillStyle=`rgba(56, 189, 248, 0.48)`;for(let e of T.track.puddles){if(e.sEnd<n||e.sStart>n+290)continue;let t=r(e.sEnd),i=r(e.sStart);_.fillRect(a(e.laneOffset-e.halfWidth),t,Math.max(4,e.halfWidth*3.8),Math.max(4,i-t))}_.fillStyle=`#94a3b8`;for(let e of T.traffic)e.wreckTimer>0||e.s<n||e.s>n+290||_.fillRect(a(e.lateral)-2.5,r(e.s)-4,5,8);_.fillStyle=`#f87171`;for(let e of T.rivals)e.dead||e.wrecked||e.s<n||e.s>n+290||(_.beginPath(),_.arc(a(e.lateral),r(e.s),3,0,Math.PI*2),_.fill());!T.cop.crash&&T.cop.s>=n&&T.cop.s<=n+290&&(_.fillStyle=Math.sin(T.cop.strobePhase)>0?`#ef4444`:`#3b82f6`,_.beginPath(),_.arc(a(T.cop.lateral),r(T.cop.s),3.6,0,Math.PI*2),_.fill());let s=a(T.player.lateral),c=r(T.player.s);_.fillStyle=`#fbbf24`,_.beginPath(),_.save(),_.translate(s,c),_.rotate(P.bike.heading+(B<0?Math.PI:0)),_.moveTo(0,-5),_.lineTo(-4,4),_.lineTo(4,4),_.closePath(),_.fill(),_.restore()}if(m&&b.frames%2==0&&E?.projectToScreen){if(D.getMode()===`stereo-preview`)m.innerHTML=``;else{let e=``,t=[...T.rivals,{...T.cop,isCop:!0,weapon:`fist`}],n=[];for(let r of t.sort((e,t)=>e.s-t.s)){let t=B*(r.s-T.player.s);if(t<3||t>32)continue;let i=rc(T.track,r.s,r.lateral),a=E.projectToScreen([i.x,i.y+2.05,i.z]);if(!a||a.x<58||a.x>window.innerWidth-58||a.y<100||a.y>window.innerHeight-112||n.some(e=>Math.abs(e.x-a.x)<105&&Math.abs(e.y-a.y)<21))continue;n.push(a);let o=r.dead?` · DNF`:r.wrecked?` · OUT`:fd(r)?` · DOWN`:r.weapon&&r.weapon!==`fist`?` [${r.weapon.toUpperCase()}]`:``;e+=`<div class="rash-tag${r.isCop?` cop`:``}" style="left:${a.x.toFixed(1)}px;top:${a.y.toFixed(1)}px">${sC(r.name)}${sC(o)}</div>`}m.innerHTML=e}}if(!M||c||k||P.crash||document.hidden||i>.25)R=b.timing=null;else{let t=T.raceTime;R??={now:e,t,last:t,s:P.bike.path||0,poses:0},t!==R.last&&R.poses++,R.last=t;let n=e-R.now;n>=1&&(b.timing={ratio:(t-R.t)/n,posesPerSecond:R.poses/n,roadMph:2.23694*Math.max(0,(P.bike.path||0)-R.s)/n},R={now:e,t,last:t,s:P.bike.path||0,poses:0})}b.debris=T.debris.length,b.raceTime=T.raceTime,b.frames+=1,pn+=i,mn+=1;let H=P.bike;if(b.motorcycle={s:P.s,forward:P.speedMs,path:H.path,input:u,countersteer:d,lateralVelocity:P.lateralVel,yawRate:H.yawRate,solver:T.solver,error:H.solverError,contacts:H.contactCount,lateral:P.lateral,sideslip:P.lateralVel*Math.cos(H.heading)-P.speedMs*Math.sin(H.heading),rpm:O,gear:p,torqueNm:H.torque,heading:H.heading,steer:H.steer,pitch:P.pitchRad,scrape:H.scrape,support:H.support,leanX:H.leanX,leanY:H.leanY,roll:P.rollRad,front:{...H.front},rear:{...H.rear},damage:{...H.damage}},j||e-hn>=.12){hn=e,pn>0&&(b.fps=Math.round(mn/pn),pn=0,mn=0);let t=j||T.getHudSnapshot();b.motorcycle.supportError=t.supportError;let i=C?.getTelemetry?.()||null;b.otherRiders=[...T.rivals,T.cop].map(e=>({id:e.id,name:e.name,s:e.s,lateral:e.lateral,speed:e.speedMs,dead:e.dead,out:e.wrecked,crash:e.crash?{steps:e.crash.steps,backend:e.crash.backend,trauma:e.crash.trauma,strikes:[...e.crash.riderHits],broken:[...e.crash.injuries],error:e.crash.error,settled:!!e.crash.settled,parts:e.crash.parts.length,response:e.crash.response?.kind,motors:e.crash.activation||0}:null}));let a=P.crash;b.impact=a?{down:z,contact:a.contact,mounts:a.attachments?.filter(e=>!e.broken).length,backend:a.backend,error:a.error,steps:a.steps,bodies:a.parts.length,strand:a.strand?.segments.length||0,response:a.response?.kind,motors:a.activation||0,voluntary:a.voluntary||0,limbs:a.command,dead:P.dead,trauma:a.trauma,detached:[...a.separations],vehicles:[...a.hitCars],riderHits:[...a.riderHits],settled:!!a.settled,broken:a.links.filter(e=>e.broken).map(e=>e.b.name),injuries:Array.from(a.injuries),wounds:[...a.wounds],shellM:a.mpm?.shell?.peak,fleshM:a.mpm?.tissue?.peak,particles:a.mpm?.count,droplets:a.drops?.length,frame:a.poses.frame.pos.toArray(),torso:a.poses.torso.pos.toArray()}:null,b.speedMph=t.speedMph,b.position=t.position,b.distanceM=t.distanceM,b.cash=t.cash,b.weapon=t.weapon,b.combatHits=t.combatHits,b.wipeouts=t.wipeouts,b.physicsTelemetry=i,C?.gpu&&(b.uncapturedErrors=C.gpu.uncapturedErrors),document.getElementById(`dash-pos`).textContent=t.dead?`DNF`:`${t.position} / ${t.totalRacers}`,document.getElementById(`dash-time`).textContent=cC(t.finishTimeS||t.simTimeS),b.splits=t.splits;let o=document.getElementById(`dash-stage`);if(o.hidden=!T.track.checkpoints,!o.hidden){let e=t.nextGate,n=Math.max(0,(e?.station??T.track.lengthM-6)-t.distanceM);o.textContent=`Stage `+(t.splits.length+1)+`/3 · `+(e?.name??`Soldotna`)+` · `+(n<160?Math.ceil(n)+` m`:(n/1609.344).toFixed(1)+` mi`)}document.getElementById(`dash-dist`).textContent=t.distanceRemainMi.toFixed(2)+` mi left`,document.getElementById(`dash-road`).textContent=P.yAir>.01?`Air`:P.hasPuddle?`Wet`:t.surfaceMatKey===`SiO2`?`Gravel`:`Asphalt`,or(`dash-progress`,100*(t.distanceM-36)/(T.track.lengthM-42)),document.getElementById(`dash-mph`).textContent=String(t.speedMph),document.getElementById(`dash-gear`).textContent=`Gear ${t.gear} · Nitro ${t.nitroPct}%`,tt();let s=Object.keys(P.bike.cargo).length;ge.toggleAttribute(`data-packed`,!!s),ge.disabled=!s||T.inventory.locked();let c=un.isVisible()?`TAP`:D.isStereoActive()?`GRIP`:I.index===void 0?`Q`:`RB`;_e.textContent=s?un.isVisible()?`SWAP `+s:c+` · SWAP `+s:`WEAPON`,document.getElementById(`dash-weapon`).textContent=t.weaponLabel,document.getElementById(`dash-cash`).textContent=`$${t.cash}`,or(`dash-rpm-fill`,t.rpmPct),or(`dash-nitro-fill`,t.nitroPct);let l=P.bike.damage,u=H.scrape?`Scraping`:H.support?.broken?`Regripping`:P.fractures?.size?`Fracture`:l.fork>.1?`Bent fork`:l.frame>.1?`Bent frame`:l.lost?`Parts lost`:P.braking?`Braking`:P.yAir>0?`Airborne`:H.ready&&H.front.load<1?`Front up`:H.driveSlip>.18?`Wheelspin`:Math.hypot(P.speedMs,P.lateralVel)<.1?`Ready`:`Running`;if(document.getElementById(`bike-state`).textContent=u,document.getElementById(`rival-name`).textContent=t.focusedRival?.visible?t.focusedRival.name:t.retirements?t.retirements+` out`:`Clear`,n&&(n.textContent=`${t.surfaceMatKey} · μ=${t.frictionCoeff.toFixed(2)} · Tire ${t.tireTempK.toFixed(0)} K`),r){let e=i?.mpm?.activeCount||i?.activeEstimate||0,n=i?.mpm?.moltenCount||0,a=Math.max(i?.fvm?.peakTempK||293,i?.fvm?.maxTempK||293);r.textContent=(b.compute?.active?`PeerCompute · ${b.compute.workers.length} workers · ${b.compute.ms.toFixed(1)} ms
`:`Local loop
`)+`Engine ${O} rpm · ${H.torque.toFixed(0)} Nm
F/R load ${H.front.load.toFixed(0)} / ${H.rear.load.toFixed(0)} N
MPM: ${e} pts (${n} molten)
Hits: ${t.combatHits} · Wipeouts: ${t.wipeouts}
FVM Peak: ${a.toFixed(0)} K
Display ${b.fps} fps · ${b.webgpuReady?`WebGPU`:`CPU`}`+(b.timing?`
Physics ${Math.round(b.timing.ratio*100)}% · ${Math.round(b.timing.posesPerSecond)} updates/s
Road average ${b.timing.roadMph.toFixed(1)} mph`:``)}}}),lr(C);let ur=()=>{P||(P=!0,E?.renderer?.setAnimationLoop?.(null),D?.dispose?.(),ee.stop(),T?.dispose(),w?.dispose(),C?.dispose?.(),E?.dispose?.(),un.dispose(),y?.dispose?.())};window.addEventListener(`pagehide`,e=>{if(tt(),!e.persisted)return ur();N=!0,ln()}),window.addEventListener(`pageshow`,e=>{e.persisted&&(N=!1,dn=performance.now()/1e3,R=null,sn())})})().catch(e=>{lC.dispatchEvent(new Event(`failed`)),console.error(`[ulg-rash] Startup failed`,e)});export{ho as n,mo as t};