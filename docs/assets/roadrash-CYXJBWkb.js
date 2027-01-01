const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./recursiveCompoundPipeline-dpWAvGyH.js","./ulgPbrGpuRenderer-B6w6OBIg.js","./roadCompute-D2SKXvrb.js","./rolldown-runtime-P3Pd_6ND.js","./WorldKnowledgeStore-Hb8yMlhx.js","./preload-helper-BIDzGCbq.js"])))=>i.map(i=>d[i]);
import{i as s,n as y,r as T,t as I}from"./ulgWebXr-RL1qaKFk.js";import{A as i,B as a,F as o,H as e,I as c,L as l,M as u,N as d,O as f,P as p,S as m,T as h,U as g,V as _,W as v,_ as t,a as b,c as x,d as S,dt as C,f as w,g as n,h as E,i as D,j as O,l as k,lt as A,m as j,n as M,nt as N,o as P,ot as F,p as r,r as L,rt as R,s as z,t as B,tt as V,u as H,ut as U,v as ee,y as te,z as ne}from"./ulgPbrGpuRenderer-B6w6OBIg.js";import{$ as re,A as ie,B as ae,C as oe,D as W,E as se,F as G,G as K,J as q,L as J,M as ce,N as Y,O as X,P as Z,Q as le,S as ue,T as de,U as fe,W as pe,X as me,Y as he,Z as ge,_ as _e,at as et,b as tt,c as nt,ct as Q,d as rt,et as it,f as at,g as ot,h as st,i as ct,it as lt,k as ut,l as dt,m as ft,o as pt,p as mt,r as ht,st as gt,t as _t,u as en,w as tn,x as nn,y as rn}from"./preload-helper-BIDzGCbq.js";var an={tail:{bit:1,mass:6,label:`tail`,center:[0,.85,.65]},pannierL:{bit:2,mass:7,label:`left case`,center:[-.43,.74,.68],size:[.29,.42,.64],mount:[-.25,.77,.64]},pannierR:{bit:4,mass:7,label:`right case`,center:[.43,.74,.68],size:[.29,.42,.64],mount:[.25,.77,.64]},topBox:{bit:8,mass:5,label:`top box`,center:[0,1.1,.84],size:[.74,.29,.38],mount:[0,.97,.79]}},on=[`pannierL`,`pannierR`],sn=[...on,`topBox`];function cn(e){return e===`tour`?sn:e===`adventure`?on:[]}var ln=Array.from({length:16},(e,t)=>Object.values(an).reduce((e,n)=>e+(t&n.bit?n.mass:0),0));function un(e=0){return ln[e]}function dn(e,t){e.damage.lost|=an[t].bit,t===`tail`&&e.model===`tour`&&(e.damage.lost|=an.topBox.bit)}function fn({size:e}){let t=[],n=Math.min(...e)*.44,r=e.map(e=>e/2-n),i=r.map(e=>Math.max(1,Math.ceil(2*e/(1.25*n))));for(let e=0;e<=i[0];e++)for(let a=0;a<=i[1];a++)for(let o=0;o<=i[2];o++){let s=[e,a,o].map((e,t)=>(2*e/i[t]-1)*r[t]);t.push({localPos:s,radius:n,mass:1})}return t}var pn=JSON.parse(`[{"id":"dragon","name":"Tail of the Dragon","region":"United States","climate":"forest","index":0,"lat":35.49,"lon":-83.95,"start":[35.49864,-83.934925],"end":[35.504456,-83.956119],"lengthM":4748,"gain":173,"low":415,"high":550,"bend":923,"n":1188,"scale":31.11816,"offset":[-1195.006,-2632.481],"grid":[81,107],"origin":[13664,-9618]},{"id":"iroha","name":"Irohazaka","region":"Japan","climate":"autumn","index":12231,"lat":36.72954,"lon":139.52358,"start":[36.736378,139.532361],"end":[36.730699,139.516352],"lengthM":4752,"gain":374,"low":922,"high":1223,"bend":930,"n":1189,"scale":30.63089,"offset":[-1328.821,-1423.133],"grid":[77,94],"origin":[7834,-7612]},{"id":"stelvio","name":"Stelvio Pass","region":"Italy","climate":"alpine","index":23036,"lat":46.534,"lon":10.467,"start":[46.533754,10.486638],"end":[46.530118,10.456451],"lengthM":5900,"gain":516,"low":2160,"high":2652,"bend":761,"n":1476,"scale":26.29143,"offset":[-1468.303,-651.61],"grid":[68,139],"origin":[15038,274]},{"id":"furka","name":"Furka Pass","region":"Switzerland","climate":"alpine","index":36916,"lat":46.572,"lon":8.419,"start":[46.585888,8.430239],"end":[46.575456,8.39478],"lengthM":3972,"gain":168,"low":2317,"high":2444,"bend":401,"n":994,"scale":26.27303,"offset":[-2512.092,-2202.561],"grid":[111,154],"origin":[8601,-15462]},{"id":"cherohala","name":"Cherohala Skyway","region":"United States","climate":"forest","index":56992,"lat":35.318,"lon":-84.024,"start":[35.331583,-84.023666],"end":[35.317576,-84.030493],"lengthM":2688,"gain":115,"low":1355,"high":1429,"bend":263,"n":673,"scale":31.18463,"offset":[-1430.177,-2159.161],"grid":[93,69],"origin":[304,-15122]},{"id":"blueridge","name":"Blue Ridge Parkway","region":"United States","climate":"autumn","index":65428,"lat":35.369,"lon":-82.996,"start":[35.354714,-82.983736],"end":[35.379148,-83.017113],"lengthM":4780,"gain":81,"low":1698,"high":1848,"bend":175,"n":1196,"scale":31.16495,"offset":[-2559.534,-1811.503],"grid":[131,140],"origin":[11133,15902]},{"id":"diamonds","name":"Diamondback","region":"United States","climate":"autumn","index":87356,"lat":35.805,"lon":-82.085,"start":[35.811471,-82.051015],"end":[35.831711,-82.084937],"lengthM":6372,"gain":210,"low":440,"high":626,"bend":383,"n":1594,"scale":30.9957,"offset":[-638.773,-3611.666],"grid":[133,142],"origin":[30682,-7204]},{"id":"blackdragon","name":"Back of the Dragon","region":"United States","climate":"forest","index":111024,"lat":37.012,"lon":-81.538,"start":[37.011317,-81.521558],"end":[37.024691,-81.529294],"lengthM":3568,"gain":166,"low":623,"high":776,"bend":518,"n":893,"scale":30.51784,"offset":[-270.432,-2076.473],"grid":[101,82],"origin":[14615,760]},{"id":"beartooth","name":"Beartooth Highway","region":"United States","climate":"alpine","index":121985,"lat":44.978,"lon":-109.451,"start":[44.969614,-109.435994],"end":[44.972401,-109.462091],"lengthM":3572,"gain":93,"low":3206,"high":3293,"bend":398,"n":894,"scale":27.03495,"offset":[-1577.656,-382.415],"grid":[76,127],"origin":[11816,9335]},{"id":"chief","name":"Chief Joseph Scenic Byway","region":"United States","climate":"alpine","index":134319,"lat":44.75,"lon":-109.411,"start":[44.755988,-109.403098],"end":[44.765472,-109.426323],"lengthM":6380,"gain":96,"low":1835,"high":2007,"bend":139,"n":1596,"scale":27.14223,"offset":[-1869.139,-2635.573],"grid":[112,136],"origin":[6247,-6666]},{"id":"poudre","name":"Poudre Canyon","region":"United States","climate":"forest","index":154339,"lat":40.682,"lon":-105.338,"start":[40.687346,-105.309822],"end":[40.691776,-105.370933],"lengthM":6380,"gain":102,"low":1735,"high":1809,"bend":141,"n":1596,"scale":28.9826,"offset":[-3574.626,-2007.591],"grid":[75,229],"origin":[23787,-5951]},{"id":"million","name":"Million Dollar Highway","region":"United States","climate":"alpine","index":176302,"lat":37.899,"lon":-107.714,"start":[37.87893,-107.72493],"end":[37.915771,-107.70332],"lengthM":5176,"gain":140,"low":3250,"high":3386,"bend":289,"n":1295,"scale":30.15803,"offset":[-1620.553,-2544.871],"grid":[181,110],"origin":[-9601,22339]},{"id":"pikes","name":"Pikes Peak Highway","region":"United States","climate":"alpine","index":200097,"lat":38.863,"lon":-105.05,"start":[38.856177,-105.06308],"end":[38.872709,-105.071713],"lengthM":5152,"gain":13,"low":3560,"high":3948,"bend":531,"n":1289,"scale":29.75879,"offset":[-2535.383,-2064.778],"grid":[118,70],"origin":[-11338,7595]},{"id":"peak","name":"Mount Blue Sky Road","region":"United States","climate":"alpine","index":212224,"lat":39.597,"lon":-105.64,"start":[39.584128,-105.627985],"end":[39.606949,-105.626037],"lengthM":3980,"gain":26,"low":3899,"high":4013,"bend":186,"n":996,"scale":29.44915,"offset":[-727.342,-1747.627],"grid":[133,88],"origin":[10306,14327]},{"id":"arches","name":"Scenic Byway 12","region":"United States","climate":"desert","index":226916,"lat":37.754,"lon":-111.438,"start":[37.793492,-111.413364],"end":[37.753492,-111.437167],"lengthM":5980,"gain":215,"low":1582,"high":1762,"bend":149,"n":1496,"scale":30.21735,"offset":[-598.279,-5048.817],"grid":[192,115],"origin":[21683,-43974]},{"id":"monument","name":"Monument Valley","region":"United States","climate":"desert","index":253484,"lat":37.101,"lon":-109.988,"start":[37.088565,-110.010102],"end":[37.11308,-109.966178],"lengthM":4784,"gain":68,"low":1529,"high":1591,"bend":3,"n":1197,"scale":30.48207,"offset":[-2628.478,-2018.124],"grid":[135,173],"origin":[-19623,13842]},{"id":"coronado","name":"Coronado Trail","region":"United States","climate":"desert","index":280430,"lat":33.4,"lon":-109.355,"start":[33.398322,-109.336159],"end":[33.417099,-109.369904],"lengthM":5568,"gain":135,"low":2149,"high":2219,"bend":362,"n":1393,"scale":31.90664,"offset":[-2041.274,-2559.421],"grid":[108,141],"origin":[17510,1868]},{"id":"yarnell","name":"Yarnell Hill","region":"United States","climate":"desert","index":299837,"lat":34.192,"lon":-112.761,"start":[34.201558,-112.7639],"end":[34.20655,-112.802177],"lengthM":4820,"gain":38,"low":1088,"high":1388,"bend":355,"n":1206,"scale":31.61279,"offset":[-4466.331,-2441.721],"grid":[67,155],"origin":[-2670,-10641]},{"id":"angeles","name":"Angeles Crest Highway","region":"United States","climate":"chaparral","index":313840,"lat":34.274,"lon":-118.156,"start":[34.270346,-118.152591],"end":[34.263696,-118.109651],"lengthM":6372,"gain":326,"low":1063,"high":1359,"bend":296,"n":1594,"scale":31.58202,"offset":[-353.907,-263.636],"grid":[77,168],"origin":[3136,4067]},{"id":"mulholland","name":"Mulholland Highway","region":"United States","climate":"chaparral","index":331558,"lat":34.103,"lon":-118.805,"start":[34.095116,-118.818752],"end":[34.101289,-118.792104],"lengthM":3572,"gain":38,"low":361,"high":546,"bend":546,"n":894,"scale":31.64611,"offset":[-1925.87,-489.655],"grid":[65,121],"origin":[-12676,8777]},{"id":"bigsur","name":"Big Sur Coast","region":"United States","climate":"coast","index":342105,"lat":36.371,"lon":-121.903,"start":[36.332555,-121.88538],"end":[36.37027,-121.90168],"lengthM":5176,"gain":187,"low":9,"high":175,"bend":263,"n":1295,"scale":30.77332,"offset":[-624.004,-567.789],"grid":[179,94],"origin":[15793,42786]},{"id":"skaggs","name":"Skaggs Springs Road","region":"United States","climate":"forest","index":362816,"lat":38.671,"lon":-123.148,"start":[38.679359,-123.140305],"end":[38.674868,-123.167603],"lengthM":3568,"gain":22,"low":414,"high":588,"bend":519,"n":893,"scale":29.83898,"offset":[-2355.85,-1600.463],"grid":[71,128],"origin":[6688,-9305]},{"id":"tioga","name":"Tioga Pass","region":"United States","climate":"alpine","index":374583,"lat":37.931,"lon":-119.208,"start":[37.941621,-119.229583],"end":[37.945007,-119.185941],"lengthM":5180,"gain":14,"low":2453,"high":2835,"bend":150,"n":1296,"scale":30.14491,"offset":[-2563.339,-3082.024],"grid":[86,172],"origin":[-18951,-11825]},{"id":"ebbets","name":"Ebbetts Pass","region":"United States","climate":"forest","index":393263,"lat":38.544,"lon":-119.8,"start":[38.547694,-119.83542],"end":[38.569632,-119.8072],"lengthM":5580,"gain":165,"low":2444,"high":2669,"bend":210,"n":1396,"scale":29.89184,"offset":[-3727.778,-3497.728],"grid":[142,139],"origin":[-30839,-4113]},{"id":"cascades","name":"North Cascades Highway","region":"United States","climate":"alpine","index":417189,"lat":48.521,"lon":-120.647,"start":[48.523654,-120.666021],"end":[48.547594,-120.63133],"lengthM":6380,"gain":43,"low":1341,"high":1661,"bend":71,"n":1596,"scale":25.31386,"offset":[-2066.689,-3624.202],"grid":[200,154],"origin":[-14025,-2954]},{"id":"spiral","name":"Old Spiral Highway","region":"United States","climate":"desert","index":452777,"lat":46.45,"lon":-117.004,"start":[46.443394,-117.01249],"end":[46.455673,-117.01552],"lengthM":4772,"gain":248,"low":410,"high":645,"bend":429,"n":1194,"scale":26.33207,"offset":[-1544.354,-1400.088],"grid":[111,88],"origin":[-6512,7353]},{"id":"needles","name":"Needles Highway","region":"United States","climate":"forest","index":466127,"lat":43.841,"lon":-103.544,"start":[43.83937,-103.534249],"end":[43.842391,-103.55954],"lengthM":3568,"gain":121,"low":1882,"high":1955,"bend":638,"n":893,"scale":27.56567,"offset":[-1922.449,-974.732],"grid":[67,123],"origin":[7829,1814]},{"id":"kanc","name":"Kancamagus Highway","region":"United States","climate":"autumn","index":477047,"lat":44.024,"lon":-71.494,"start":[44.020983,-71.446677],"end":[44.030933,-71.498915],"lengthM":5580,"gain":282,"low":594,"high":871,"bend":122,"n":1396,"scale":27.48098,"offset":[-1047.9,-1434.713],"grid":[108,201],"origin":[37879,3358]},{"id":"hawk","name":"Hawk’s Nest","region":"United States","climate":"autumn","index":502943,"lat":41.427,"lon":-74.73,"start":[41.427717,-74.753906],"end":[41.405517,-74.732913],"lengthM":4780,"gain":93,"low":156,"high":232,"bend":114,"n":1196,"scale":28.65622,"offset":[-2653.527,-1392.662],"grid":[156,108],"origin":[-19954,-799]},{"id":"storm","name":"Storm King Highway","region":"United States","climate":"autumn","index":523379,"lat":41.428,"lon":-73.983,"start":[41.440798,-74.003048],"end":[41.407623,-73.972103],"lengthM":5580,"gain":147,"low":36,"high":121,"bend":232,"n":1396,"scale":28.65578,"offset":[-2332.404,-2083.683],"grid":[176,140],"origin":[-16733,-14248]},{"id":"hana","name":"Hāna Highway","region":"United States","climate":"tropical","index":552207,"lat":20.846,"lon":-156.147,"start":[20.856169,-156.157221],"end":[20.851495,-156.137859],"lengthM":3568,"gain":97,"low":16,"high":82,"bend":455,"n":893,"scale":35.71674,"offset":[-1728.624,-2158.456],"grid":[66,95],"origin":[-10633,-11321]},{"id":"cabot","name":"Cabot Trail","region":"Canada","climate":"coast","index":561156,"lat":46.759,"lon":-60.841,"start":[46.744876,-60.822156],"end":[46.777321,-60.839668],"lengthM":3984,"gain":33,"low":353,"high":409,"bend":45,"n":997,"scale":26.1823,"offset":[-556.198,-2700.425],"grid":[189,104],"origin":[14370,15721]},{"id":"icefields","name":"Icefields Parkway","region":"Canada","climate":"alpine","index":583803,"lat":52.151,"lon":-117.048,"start":[52.135286,-116.992374],"end":[52.160314,-117.021977],"lengthM":3584,"gain":58,"low":1560,"high":1588,"bend":30,"n":897,"scale":23.45021,"offset":[1114.123,-1697.469],"grid":[176,144],"origin":[37995,17490]},{"id":"seatosky","name":"Sea to Sky Highway","region":"Canada","climate":"coast","index":611838,"lat":49.589,"lon":-123.217,"start":[49.582429,-123.221597],"end":[49.609057,-123.207733],"lengthM":3488,"gain":114,"low":21,"high":129,"bend":79,"n":873,"scale":24.77577,"offset":[-990.412,-2900.405],"grid":[175,95],"origin":[-3317,7315]},{"id":"duffey","name":"Duffey Lake Road","region":"Canada","climate":"alpine","index":631082,"lat":50.37,"lon":-122.5,"start":[50.367978,-122.50488],"end":[50.386719,-122.455959],"lengthM":4776,"gain":136,"low":1200,"high":1289,"bend":229,"n":1195,"scale":24.37681,"offset":[-1008.929,-2570.928],"grid":[143,198],"origin":[-3465,2250]},{"id":"ens","name":"Espinazo del Diablo","region":"Mexico","climate":"forest","index":662981,"lat":23.687,"lon":-105.743,"start":[23.661561,-105.734457],"end":[23.691869,-105.732334],"lengthM":5968,"gain":209,"low":2586,"high":2743,"bend":355,"n":1493,"scale":34.99875,"offset":[220.878,-1204.672],"grid":[136,75],"origin":[8709,28315]},{"id":"graciosa","name":"Estrada da Graciosa","region":"Brazil","climate":"tropical","index":677660,"lat":-25.347,"lon":-48.903,"start":[-25.351856,-48.886203],"end":[-25.33045,-48.900173],"lengthM":3952,"gain":316,"low":568,"high":850,"bend":764,"n":989,"scale":34.53928,"offset":[-386.444,-2558.841],"grid":[113,81],"origin":[16898,5406]},{"id":"libertadores","name":"Los Caracoles","region":"Chile","climate":"alpine","index":689780,"lat":-32.852,"lon":-70.15,"start":[-32.858918,-70.143726],"end":[-32.848363,-70.134353],"lengthM":3568,"gain":222,"low":2406,"high":2609,"bend":593,"n":893,"scale":32.1064,"offset":[-154.61,-1086.312],"grid":[81,75],"origin":[5867,7701]},{"id":"siete","name":"Seven Lakes Route","region":"Argentina","climate":"forest","index":698534,"lat":-40.443,"lon":-71.535,"start":[-40.41566,-71.503075],"end":[-40.439738,-71.535934],"lengthM":4380,"gain":32,"low":929,"high":1024,"bend":110,"n":1096,"scale":29.08626,"offset":[-747.827,-3705.395],"grid":[139,143],"origin":[27047,-30429]},{"id":"losalta","name":"Cuesta de Lipán","region":"Argentina","climate":"desert","index":721699,"lat":-23.687,"lon":-65.64,"start":[-23.698584,-65.643927],"end":[-23.682234,-65.629033],"lengthM":3576,"gain":10,"low":3892,"high":4097,"bend":250,"n":895,"scale":34.99875,"offset":[-1054.956,-1350.237],"grid":[95,84],"origin":[-4003,12895]},{"id":"susten","name":"Susten Pass","region":"Switzerland","climate":"alpine","index":732364,"lat":46.73,"lon":8.45,"start":[46.732425,8.435222],"end":[46.734551,8.454905],"lengthM":4372,"gain":213,"low":2075,"high":2266,"bend":358,"n":1094,"scale":26.19639,"offset":[-1778.968,-1765.785],"grid":[107,115],"origin":[-11276,-2700]},{"id":"grimsel","name":"Grimsel Pass","region":"Switzerland","climate":"alpine","index":747951,"lat":46.562,"lon":8.338,"start":[46.565049,8.356141],"end":[46.566691,8.333483],"lengthM":4772,"gain":136,"low":1971,"high":2165,"bend":420,"n":1194,"scale":26.27787,"offset":[-1069.122,-1345.424],"grid":[81,130],"origin":[13885,-3394]},{"id":"gotthard","name":"Tremola","region":"Switzerland","climate":"alpine","index":762063,"lat":46.544,"lon":8.576,"start":[46.534901,8.583606],"end":[46.548861,8.568119],"lengthM":5504,"gain":438,"low":1557,"high":1958,"bend":1028,"n":1377,"scale":26.28659,"offset":[-1364.55,-1194.452],"grid":[123,103],"origin":[5823,10128]},{"id":"bernina","name":"Bernina Pass","region":"Switzerland","climate":"alpine","index":778863,"lat":46.41,"lon":10.034,"start":[46.411052,10.050363],"end":[46.416523,10.021023],"lengthM":4368,"gain":296,"low":2059,"high":2325,"bend":518,"n":1093,"scale":26.3514,"offset":[-1677.09,-1375.791],"grid":[75,137],"origin":[12560,-1171]},{"id":"sanber","name":"San Bernardino Pass","region":"Switzerland","climate":"alpine","index":792417,"lat":46.493,"lon":9.171,"start":[46.507409,9.179653],"end":[46.481751,9.172497],"lengthM":4744,"gain":139,"low":1919,"high":2069,"bend":694,"n":1187,"scale":26.31128,"offset":[-867.577,-2271.059],"grid":[160,84],"origin":[6632,-16042]},{"id":"pordoi","name":"Passo Pordoi","region":"Italy","climate":"alpine","index":809418,"lat":46.486,"lon":11.805,"start":[46.483821,11.817671],"end":[46.483192,11.787332],"lengthM":5532,"gain":78,"low":1917,"high":2244,"bend":904,"n":1384,"scale":26.31466,"offset":[-2001.353,-1129.668],"grid":[88,139],"origin":[9712,2425]},{"id":"sella","name":"Passo Sella","region":"Italy","climate":"alpine","index":825802,"lat":46.51,"lon":11.758,"start":[46.522364,11.773309],"end":[46.504501,11.77334],"lengthM":3968,"gain":245,"low":2008,"high":2245,"bend":558,"n":993,"scale":26.30305,"offset":[-740.621,-2035.306],"grid":[128,99],"origin":[11729,-13765]},{"id":"gardena","name":"Passo Gardena","region":"Italy","climate":"alpine","index":841453,"lat":46.548,"lon":11.812,"start":[46.54789,11.803487],"end":[46.550254,11.827024],"lengthM":4336,"gain":86,"low":1902,"high":2121,"bend":1116,"n":1085,"scale":26.28465,"offset":[-1299.609,-1064.519],"grid":[71,119],"origin":[-6517,122]},{"id":"falzarego","name":"Passo Falzarego","region":"Italy","climate":"alpine","index":853157,"lat":46.518,"lon":12.01,"start":[46.519061,12.031514],"end":[46.513705,11.999172],"lengthM":4756,"gain":190,"low":1946,"high":2102,"bend":635,"n":1190,"scale":26.29918,"offset":[-1739.965,-960.422],"grid":[84,155],"origin":[16480,-1181]},{"id":"amalfi","name":"Amalfi Drive","region":"Italy","climate":"coast","index":869747,"lat":40.616,"lon":14.553,"start":[40.610479,14.533635],"end":[40.614314,14.573139],"lengthM":4356,"gain":279,"low":24,"high":104,"bend":762,"n":1090,"scale":29.01127,"offset":[-2297.252,-685.925],"grid":[69,162],"origin":[-16364,6146]},{"id":"futa","name":"Passo della Futa","region":"Italy","climate":"forest","index":884195,"lat":44.091,"lon":11.28,"start":[44.119045,11.289448],"end":[44.094423,11.276163],"lengthM":3428,"gain":85,"low":852,"high":913,"bend":311,"n":858,"scale":27.4499,"offset":[-1067.289,-3778.518],"grid":[149,91],"origin":[7554,-31227]},{"id":"glockner","name":"Grossglockner High Alpine Road","region":"Austria","climate":"alpine","index":900328,"lat":47.112,"lon":12.826,"start":[47.100949,12.837118],"end":[47.12536,12.818268],"lengthM":5564,"gain":170,"low":2210,"high":2428,"bend":522,"n":1392,"scale":26.01028,"offset":[-1246.743,-2141.663],"grid":[156,106],"origin":[8423,12300]},{"id":"silvretta","name":"Silvretta High Alpine Road","region":"Austria","climate":"alpine","index":921040,"lat":46.919,"lon":10.05,"start":[46.919621,10.076843],"end":[46.942423,10.060112],"lengthM":5960,"gain":9,"low":1637,"high":1980,"bend":544,"n":1491,"scale":26.10445,"offset":[-424.11,-3415.852],"grid":[158,120],"origin":[20410,-691]},{"id":"nockalm","name":"Nockalm Road","region":"Austria","climate":"alpine","index":944473,"lat":46.908,"lon":13.748,"start":[46.913077,13.76454],"end":[46.894138,13.790564],"lengthM":5568,"gain":421,"low":1527,"high":1947,"bend":315,"n":1393,"scale":26.10981,"offset":[614.825,-1220.807],"grid":[136,130],"origin":[12579,-5651]},{"id":"timmels","name":"Timmelsjoch","region":"Austria","climate":"alpine","index":966332,"lat":46.905,"lon":11.091,"start":[46.918914,11.074122],"end":[46.900569,11.102321],"lengthM":4764,"gain":372,"low":2108,"high":2476,"bend":450,"n":1192,"scale":26.11127,"offset":[-1942.129,-2207.625],"grid":[129,133],"origin":[-12837,-15491]},{"id":"galibier","name":"Col du Galibier","region":"France","climate":"alpine","index":987065,"lat":45.064,"lon":6.407,"start":[45.062971,6.40692],"end":[45.088793,6.430172],"lengthM":5932,"gain":59,"low":2106,"high":2586,"bend":617,"n":1484,"scale":26.99437,"offset":[-654.346,-3421.924],"grid":[156,124],"origin":[-63,1145]},{"id":"telegraphe","name":"Col du Télégraphe","region":"France","climate":"alpine","index":1010861,"lat":45.203,"lon":6.444,"start":[45.197123,6.46687],"end":[45.202647,6.444775],"lengthM":3968,"gain":304,"low":1312,"high":1558,"bend":539,"n":993,"scale":26.92865,"offset":[-592.71,-615.509],"grid":[88,120],"origin":[17938,6542]},{"id":"bonette","name":"Col de la Bonette","region":"France","climate":"alpine","index":1024400,"lat":44.328,"lon":6.805,"start":[44.342202,6.794462],"end":[44.326841,6.807458],"lengthM":3960,"gain":231,"low":2499,"high":2700,"bend":650,"n":991,"scale":27.33967,"offset":[-1517.327,-2586.199],"grid":[124,97],"origin":[-8391,-15812]},{"id":"turini","name":"Col de Turini","region":"France","climate":"forest","index":1039401,"lat":43.977,"lon":7.391,"start":[43.95314,7.368788],"end":[43.97678,7.391578],"lengthM":4752,"gain":235,"low":1506,"high":1639,"bend":676,"n":1189,"scale":27.50275,"offset":[-2429.808,-646.835],"grid":[145,115],"origin":[-17794,26556]},{"id":"roset","name":"Cormet de Roselend","region":"France","climate":"alpine","index":1059643,"lat":45.692,"lon":6.692,"start":[45.694451,6.715284],"end":[45.693444,6.681633],"lengthM":3720,"gain":158,"low":1817,"high":1972,"bend":317,"n":931,"scale":26.69621,"offset":[-1611.457,-951.27],"grid":[70,154],"origin":[18105,-2728]},{"id":"tourmalet","name":"Col du Tourmalet","region":"France","climate":"alpine","index":1073216,"lat":42.909,"lon":0.146,"start":[42.909494,0.163495],"end":[42.906131,0.138497],"lengthM":5560,"gain":273,"low":1872,"high":2116,"bend":668,"n":1391,"scale":27.99261,"offset":[-1420.788,-1152.172],"grid":[81,127],"origin":[14264,-550]},{"id":"pour","name":"Col du Pourtalet","region":"France","climate":"alpine","index":1087676,"lat":42.811,"lon":-0.414,"start":[42.806333,-0.418478],"end":[42.834466,-0.383153],"lengthM":5968,"gain":33,"low":1417,"high":1790,"bend":324,"n":1493,"scale":28.03708,"offset":[-1111.323,-3296.363],"grid":[161,154],"origin":[-3657,5195]},{"id":"blackforest","name":"Black Forest High Road","region":"Germany","climate":"forest","index":1116949,"lat":48.595,"lon":8.202,"start":[48.623118,8.200688],"end":[48.595437,8.194092],"lengthM":3580,"gain":162,"low":892,"high":1007,"bend":140,"n":896,"scale":25.27686,"offset":[-1429.571,-3779.204],"grid":[175,80],"origin":[-966,-31310]},{"id":"rossfeld","name":"Rossfeld Panorama Road","region":"Germany","climate":"alpine","index":1133637,"lat":47.64,"lon":13.089,"start":[47.652518,13.067678],"end":[47.642275,13.092224],"lengthM":4380,"gain":438,"low":770,"high":1185,"bend":204,"n":1096,"scale":25.75113,"offset":[-2265.474,-2788.168],"grid":[131,124],"origin":[-15993,-13936]},{"id":"ronda","name":"Ronda Road","region":"Spain","climate":"chaparral","index":1153169,"lat":36.605,"lon":-5.103,"start":[36.621293,-5.069016],"end":[36.63294,-5.092664],"lengthM":5172,"gain":177,"low":1025,"high":1074,"bend":379,"n":1294,"scale":30.6805,"offset":[32.669,-3795.194],"grid":[88,132],"origin":[30370,-18139]},{"id":"tossa","name":"Costa Brava","region":"Spain","climate":"coast","index":1168667,"lat":41.742,"lon":2.973,"start":[41.739601,2.950643],"end":[41.751884,2.967001],"lengthM":4356,"gain":238,"low":47,"high":125,"bend":848,"n":1090,"scale":28.51676,"offset":[-2566.227,-1766.577],"grid":[100,99],"origin":[-18570,2671]},{"id":"toses","name":"Collada de Toses","region":"Spain","climate":"alpine","index":1181837,"lat":42.335,"lon":1.991,"start":[42.332604,2.013718],"end":[42.347994,1.98418],"lengthM":5960,"gain":209,"low":1728,"high":1801,"bend":434,"n":1491,"scale":28.25188,"offset":[-1715.11,-2098.728],"grid":[114,151],"origin":[18695,2667]},{"id":"pyrenees","name":"Puerto del Cantó","region":"Spain","climate":"alpine","index":1203524,"lat":42.369,"lon":1.202,"start":[42.37469,1.206092],"end":[42.374485,1.181772],"lengthM":4776,"gain":36,"low":1320,"high":1588,"bend":280,"n":1195,"scale":28.23661,"offset":[-2303.507,-1419.78],"grid":[72,135],"origin":[3366,-6335]},{"id":"douro","name":"Douro Valley","region":"Portugal","climate":"forest","index":1216829,"lat":41.155,"lon":-7.613,"start":[41.155173,-7.588918],"end":[41.157097,-7.634872],"lengthM":3984,"gain":57,"low":74,"high":89,"bend":37,"n":997,"scale":28.77594,"offset":[-2504.379,-1151.662],"grid":[66,181],"origin":[20184,-193]},{"id":"estrela","name":"Serra da Estrela","region":"Portugal","climate":"alpine","index":1231766,"lat":40.321,"lon":-7.581,"start":[40.335985,-7.568683],"end":[40.32451,-7.575537],"lengthM":3568,"gain":247,"low":1273,"high":1486,"bend":416,"n":893,"scale":29.13899,"offset":[-1143.328,-2334.164],"grid":[92,99],"origin":[10454,-16684]},{"id":"applecross","name":"Bealach na Bà","region":"United Kingdom","climate":"alpine","index":1243553,"lat":57.417,"lon":-5.693,"start":[57.407411,-5.672649],"end":[57.428373,-5.728347],"lengthM":5164,"gain":296,"low":346,"high":624,"bend":394,"n":1292,"scale":20.58146,"offset":[-2787.464,-1929.071],"grid":[181,228],"origin":[12200,10673]},{"id":"glencoe","name":"Glencoe","region":"United Kingdom","climate":"alpine","index":1288697,"lat":56.664,"lon":-4.975,"start":[56.66995,-5.017318],"end":[56.663299,-4.93414],"lengthM":5580,"gain":207,"low":106,"high":299,"bend":130,"n":1396,"scale":21.0029,"offset":[-3229.453,-1308.547],"grid":[104,305],"origin":[-25888,-6624]},{"id":"cat","name":"Cat and Fiddle","region":"United Kingdom","climate":"forest","index":1324605,"lat":53.245,"lon":-1.999,"start":[53.254088,-2.0128],"end":[53.235973,-1.978561],"lengthM":3580,"gain":68,"low":448,"high":514,"bend":193,"n":896,"scale":22.86975,"offset":[-1669.274,-1667.446],"grid":[147,163],"origin":[-9192,-10118]},{"id":"snake","name":"Snake Pass","region":"United Kingdom","climate":"forest","index":1351254,"lat":53.424,"lon":-1.829,"start":[53.43234,-1.856414],"end":[53.405129,-1.82068],"lengthM":4380,"gain":18,"low":296,"high":453,"bend":143,"n":1096,"scale":22.77397,"offset":[-2485.811,-1634.979],"grid":[194,163],"origin":[-18185,-9285]},{"id":"blackmountain","name":"Black Mountain Pass","region":"United Kingdom","climate":"forest","index":1386164,"lat":51.85,"lon":-3.86,"start":[51.831852,-3.861963],"end":[51.857648,-3.845487],"lengthM":3580,"gain":155,"low":341,"high":496,"bend":260,"n":896,"scale":23.60843,"offset":[-883.784,-1521.52],"grid":[179,119],"origin":[-1350,20198]},{"id":"snaefell","name":"Snaefell Mountain Road","region":"Isle of Man","climate":"coast","index":1410153,"lat":54.255,"lon":-4.453,"start":[54.272058,-4.445355],"end":[54.238479,-4.472948],"lengthM":4380,"gain":67,"low":405,"high":430,"bend":96,"n":1096,"scale":22.32645,"offset":[-1946.809,-2556.01],"grid":[227,139],"origin":[4972,-18993]},{"id":"troll","name":"Trollstigen","region":"Norway","climate":"alpine","index":1444994,"lat":62.459,"lon":7.669,"start":[62.4592,7.677598],"end":[62.443453,7.660659],"lengthM":5556,"gain":412,"low":353,"high":762,"bend":473,"n":1390,"scale":17.6716,"offset":[-1167.766,-1036.76],"grid":[195,134],"origin":[4425,-223]},{"id":"geiranger","name":"Eagle Road","region":"Norway","climate":"alpine","index":1475294,"lat":62.121,"lon":7.168,"start":[62.118651,7.182812],"end":[62.133083,7.182109],"lengthM":5160,"gain":471,"low":141,"high":611,"bend":471,"n":1291,"scale":17.8712,"offset":[-693.639,-1999.887],"grid":[165,125],"origin":[7710,2615]},{"id":"trans","name":"Transfăgărășan","region":"Romania","climate":"alpine","index":1499792,"lat":45.613,"lon":24.614,"start":[45.609302,24.614461],"end":[45.62088,24.613058],"lengthM":3560,"gain":28,"low":1613,"high":1840,"bend":778,"n":891,"scale":26.7339,"offset":[-908.185,-1545.749],"grid":[99,67],"origin":[359,4117]},{"id":"transalp","name":"Transalpina","region":"Romania","climate":"alpine","index":1509098,"lat":45.346,"lon":23.672,"start":[45.358118,23.663995],"end":[45.336898,23.673712],"lengthM":5536,"gain":230,"low":1936,"high":2128,"bend":711,"n":1385,"scale":26.86088,"offset":[-2342.2,-2067.458],"grid":[141,118],"origin":[-6263,-13491]},{"id":"adriatic","name":"Adriatic Highway","region":"Croatia","climate":"coast","index":1529891,"lat":44.578,"lon":15.015,"start":[44.590689,14.997614],"end":[44.562867,15.023869],"lengthM":3980,"gain":15,"low":28,"high":212,"bend":200,"n":996,"scale":27.22288,"offset":[-2037.832,-2054.95],"grid":[162,126],"origin":[-13786,-14127]},{"id":"vrsic","name":"Vršič Pass","region":"Slovenia","climate":"alpine","index":1553291,"lat":46.435,"lon":13.744,"start":[46.440171,13.760024],"end":[46.412585,13.745585],"lengthM":6324,"gain":354,"low":1305,"high":1620,"bend":834,"n":1582,"scale":26.33932,"offset":[-890.309,-1358.44],"grid":[173,106],"origin":[12294,-5756]},{"id":"kotor","name":"Kotor Serpentine","region":"Montenegro","climate":"coast","index":1576375,"lat":42.4,"lon":18.786,"start":[42.421936,18.799021],"end":[42.403197,18.780979],"lengthM":6344,"gain":192,"low":697,"high":923,"bend":654,"n":1587,"scale":28.22267,"offset":[-1091.961,-3077.33],"grid":[137,101],"origin":[10704,-24423]},{"id":"tizi","name":"Tizi n’Tichka","region":"Morocco","climate":"desert","index":1594973,"lat":31.286,"lon":-7.384,"start":[31.297353,-7.372961],"end":[31.27798,-7.376581],"lengthM":3576,"gain":141,"low":2103,"high":2211,"bend":293,"n":895,"scale":32.661,"offset":[-687.225,-1930.652],"grid":[107,74],"origin":[10502,-12639]},{"id":"chapman","name":"Chapman’s Peak Drive","region":"South Africa","climate":"coast","index":1605576,"lat":-34.078,"lon":18.361,"start":[-34.067599,18.369946],"end":[-34.088443,18.355669],"lengthM":3576,"gain":151,"low":105,"high":173,"bend":506,"n":895,"scale":31.65546,"offset":[-1196.219,-1823.331],"grid":[116,86],"origin":[8248,-11578]},{"id":"frans","name":"Franschhoek Pass","region":"South Africa","climate":"chaparral","index":1618237,"lat":-33.915,"lon":19.166,"start":[-33.93553,19.163443],"end":[-33.908583,19.157503],"lengthM":4376,"gain":252,"low":474,"high":723,"bend":332,"n":1095,"scale":31.71625,"offset":[-1538.909,-1393.742],"grid":[138,67],"origin":[-2362,22856]},{"id":"longtom","name":"Long Tom Pass","region":"South Africa","climate":"forest","index":1630768,"lat":-25.145,"lon":30.616,"start":[-25.152314,30.624777],"end":[-25.141521,30.602609],"lengthM":3584,"gain":169,"low":2016,"high":2148,"bend":129,"n":897,"scale":34.59675,"offset":[-2008.804,-1542.469],"grid":[88,104],"origin":[8845,8143]},{"id":"hafeet","name":"Jebel Hafeet","region":"United Arab Emirates","climate":"desert","index":1642611,"lat":24.067,"lon":55.778,"start":[24.058649,55.777189],"end":[24.087444,55.762926],"lengthM":5568,"gain":64,"low":685,"high":1033,"bend":443,"n":1393,"scale":34.89615,"offset":[-2257.793,-2965.996],"grid":[132,84],"origin":[-824,9296]},{"id":"jais","name":"Jebel Jais","region":"United Arab Emirates","climate":"desert","index":1657878,"lat":25.928,"lon":56.127,"start":[25.937437,56.130724],"end":[25.920959,56.132507],"lengthM":6368,"gain":29,"low":873,"high":1231,"bend":421,"n":1593,"scale":34.3716,"offset":[-592.447,-1712.333],"grid":[103,57],"origin":[3729,-10506]},{"id":"hakone","name":"Hakone Turnpike","region":"Japan","climate":"forest","index":1668528,"lat":35.2,"lon":139.075,"start":[35.213436,139.097837],"end":[35.186088,139.051534],"lengthM":5980,"gain":366,"low":705,"high":1000,"bend":158,"n":1496,"scale":31.23006,"offset":[-2804.39,-2159.711],"grid":[141,178],"origin":[20773,-14958]},{"id":"venus","name":"Venus Line","region":"Japan","climate":"alpine","index":1698114,"lat":36.109,"lon":138.18,"start":[36.115066,138.163717],"end":[36.096054,138.172508],"lengthM":3980,"gain":106,"low":1617,"high":1702,"bend":171,"n":996,"scale":30.87664,"offset":[-2128.059,-1315.997],"grid":[111,84],"origin":[-14644,-6753]},{"id":"bandai","name":"Bandai Azuma Skyline","region":"Japan","climate":"autumn","index":1710426,"lat":37.72,"lon":140.246,"start":[37.694692,140.247109],"end":[37.732795,140.265565],"lengthM":6360,"gain":107,"low":1448,"high":1620,"bend":343,"n":1591,"scale":30.23123,"offset":[-561.771,-2095.304],"grid":[185,99],"origin":[976,28168]},{"id":"aso","name":"Milk Road","region":"Japan","climate":"alpine","index":1733514,"lat":32.995,"lon":131.0,"start":[33.003769,131.00121],"end":[33.010573,131.039645],"lengthM":4780,"gain":53,"low":872,"high":934,"bend":126,"n":1196,"scale":32.05456,"offset":[-565.941,-2434.686],"grid":[91,155],"origin":[1129,-9762]},{"id":"hai","name":"Hải Vân Pass","region":"Vietnam","climate":"tropical","index":1751207,"lat":16.205,"lon":108.134,"start":[16.196838,108.119659],"end":[16.185609,108.131584],"lengthM":4368,"gain":191,"low":336,"high":483,"bend":466,"n":1093,"scale":36.70007,"offset":[-2187.445,262.556],"grid":[73,87],"origin":[-15330,9086]},{"id":"oxley","name":"Oxley Highway","region":"Australia","climate":"forest","index":1760837,"lat":-31.458,"lon":152.167,"start":[-31.414227,152.165595],"end":[-31.428463,152.192849],"lengthM":3972,"gain":128,"low":772,"high":846,"bend":316,"n":994,"scale":32.60127,"offset":[-782.81,-5791.854],"grid":[98,120],"origin":[-1334,-48717]},{"id":"gillies","name":"Gillies Range","region":"Australia","climate":"tropical","index":1775579,"lat":-17.213,"lon":145.718,"start":[-17.219456,145.689993],"end":[-17.198458,145.698929],"lengthM":3960,"gain":33,"low":583,"high":787,"bend":587,"n":991,"scale":36.50675,"offset":[-3648.401,-2286.956],"grid":[104,63],"origin":[-29781,7187]},{"id":"ocean","name":"Great Ocean Road","region":"Australia","climate":"coast","index":1785104,"lat":-38.59,"lon":143.915,"start":[-38.572117,143.963369],"end":[-38.600942,143.920812],"lengthM":5968,"gain":106,"low":2,"high":64,"bend":370,"n":1493,"scale":29.87271,"offset":[-308.273,-2639.24],"grid":[152,174],"origin":[42086,-19905]},{"id":"glorious","name":"Mount Glorious Road","region":"Australia","climate":"forest","index":1816031,"lat":-27.331,"lon":152.762,"start":[-27.332893,152.761666],"end":[-27.351014,152.769699],"lengthM":3448,"gain":40,"low":539,"high":683,"bend":234,"n":863,"scale":33.95214,"offset":[-681.581,-434.959],"grid":[98,70],"origin":[-330,2107]},{"id":"crown","name":"Crown Range Road","region":"New Zealand","climate":"alpine","index":1825480,"lat":-44.989,"lon":168.941,"start":[-44.995584,168.920637],"end":[-44.974017,168.950662],"lengthM":3980,"gain":156,"low":863,"high":1079,"bend":262,"n":996,"scale":27.02976,"offset":[-2238.816,-2328.692],"grid":[139,136],"origin":[-16032,7330]},{"id":"takaka","name":"Tākaka Hill","region":"New Zealand","climate":"forest","index":1847372,"lat":-41.026,"lon":172.907,"start":[-41.020838,172.883852],"end":[-41.029454,172.929681],"lengthM":5560,"gain":55,"low":462,"high":677,"bend":561,"n":1391,"scale":28.8325,"offset":[-2613.38,-1482.937],"grid":[89,182],"origin":[-19440,-5746]}]`),mn=Object.freeze({NONE:0,OVERFLOW:1,UNDERFLOW:2,INVALID_FLOAT:4,INEXACT_INPUT:8,PROJECTION_OVERFLOW:16,PROJECTION_UNDERFLOW:32,DIVISION_BY_ZERO:4096,INVALID_RATIO:8192}),hn=new WeakSet;function gn(e){if(!hn.has(e))throw TypeError(`Original immutable exact-mass format required`);return e}var _n=Object.freeze({IDLE:0,COMMITTED:1,ERR_EPOCH_MISMATCH:2});Object.freeze({id:`exact-ledger-tree-288bit@2`,schema:`ulg2.exact-ledger-tree-288bit.v2`,targetModule:`ulg-core/operators/exactLedgerTreeGpu.js`,commitStatus:_n,capabilities:Object.freeze([`9-limb-288bit-signed-2e-149-quantum`,`64-wide-workgroup-sram-tree-reduction`,`zero-u32-wrap-gt-100k-writers`,`non-destructive-peek-and-epoch-commit-clear`])}),Object.freeze([`xMin`,`xMax`,`yMin`,`yMax`,`zMin`,`zMax`]),Object.freeze({STORAGE:globalThis.GPUBufferUsage?.STORAGE??128,COPY_SRC:globalThis.GPUBufferUsage?.COPY_SRC??4,COPY_DST:globalThis.GPUBufferUsage?.COPY_DST??8});var er=function({wordCount:e=9,quantumExponent:t=-149}={}){if(!Number.isInteger(e)||e<1||e>66||!Number.isInteger(t)||t<-1074||t>1023)throw RangeError(`Exact mass requires 1..66 words and a binary quantum exponent in -1074..1023`);let n=Object.freeze({schema:`peercompute.ulg.exact-mass-inventory.v1`,wordCount:e,quantumExponent:t,byteStride:e*4});return hn.add(n),n}();er.wordCount;var tr=Object.freeze({ROW_REJECTED:1,ARITHMETIC:2,OUTSIDE_DOMAIN:4,UNLEDGERED_WRITER:8,ROUTE:16});`${function(e){return gn(e),`
const EM_WORDS: u32 = ${e.wordCount}u;
const EM_QUANTUM: i32 = ${e.quantumExponent}i;
struct ExactMass { words: array<u32, ${e.wordCount}> }
struct ExactMassResult { value: ExactMass, error: u32 }
struct ExactMassProjection { bits: u32, error: u32 }
struct ExactMassTransfer { donor: ExactMass, receiver: ExactMass, error: u32 }
struct ExactMassRatio { value: ExactMass, remainder: ExactMass, error: u32 }

fn em_zero(a: ExactMass) -> bool {
  var bits = 0u;
  for (var i = 0u; i < EM_WORDS; i++) { bits |= a.words[i]; }
  return bits == 0u;
}
fn em_compare(a: ExactMass, b: ExactMass) -> i32 {
  for (var i = i32(EM_WORDS) - 1; i >= 0; i--) {
    if (a.words[u32(i)] < b.words[u32(i)]) { return -1; }
    if (a.words[u32(i)] > b.words[u32(i)]) { return 1; }
  }
  return 0;
}
fn em_add(a: ExactMass, b: ExactMass) -> ExactMassResult {
  var result: ExactMass; var carry = 0u;
  for (var i = 0u; i < EM_WORDS; i++) {
    let first = a.words[i] + b.words[i];
    let second = first + carry;
    carry = select(0u, 1u, first < a.words[i] || second < first);
    result.words[i] = second;
  }
  if (carry != 0u) { return ExactMassResult(a, ${mn.OVERFLOW}u); }
  return ExactMassResult(result, 0u);
}
fn em_subtract(a: ExactMass, b: ExactMass) -> ExactMassResult {
  var result: ExactMass; var borrow = 0u;
  for (var i = 0u; i < EM_WORDS; i++) {
    let first = a.words[i] - b.words[i];
    let second = first - borrow;
    borrow = select(0u, 1u, a.words[i] < b.words[i] || first < borrow);
    result.words[i] = second;
  }
  if (borrow != 0u) { return ExactMassResult(a, ${mn.UNDERFLOW}u); }
  return ExactMassResult(result, 0u);
}
fn em_transfer(donor: ExactMass, receiver: ExactMass, packet: ExactMass) -> ExactMassTransfer {
  let debit = em_subtract(donor, packet);
  let credit = em_add(receiver, packet);
  let error = debit.error | credit.error;
  if (error != 0u) { return ExactMassTransfer(donor, receiver, error); }
  return ExactMassTransfer(debit.value, credit.value, 0u);
}
fn em_bit(a: ExactMass, bit: i32) -> u32 {
  if (bit < 0 || bit >= i32(EM_WORDS * 32u)) { return 0u; }
  return (a.words[u32(bit) / 32u] >> (u32(bit) % 32u)) & 1u;
}
fn em_any_below(a: ExactMass, end: i32) -> bool {
  let bound = u32(clamp(end, 0, i32(EM_WORDS * 32u)));
  for (var i = 0u; i < EM_WORDS; i++) {
    let start = i * 32u;
    if (start >= bound) { break; }
    let count = min(32u, bound - start);
    var mask = 0xffffffffu;
    if (count < 32u) { mask = (1u << count) - 1u; }
    if ((a.words[i] & mask) != 0u) { return true; }
  }
  return false;
}
fn em_top(a: ExactMass) -> i32 {
  for (var i = i32(EM_WORDS) - 1; i >= 0; i--) {
    let word = a.words[u32(i)];
    if (word != 0u) { return i * 32 + 31 - i32(countLeadingZeros(word)); }
  }
  return -1;
}
// floor(a * numerator / denominator), including the exact division remainder.
// A bounded ratio needs no double-width product. At each source bit, reduce
// 2*r and then r+numerator before either addition can overflow. The quotient
// stays <= the processed prefix of a, even when a occupies every limb.
// This is integer packet selection, not floating-point mass reconstruction.
fn em_multiply_ratio(a: ExactMass, numerator: ExactMass, denominator: ExactMass) -> ExactMassRatio {
  if (em_zero(denominator)) {
    return ExactMassRatio(a, ExactMass(), ${mn.DIVISION_BY_ZERO}u);
  }
  let ratio_order = em_compare(numerator, denominator);
  if (ratio_order > 0) {
    return ExactMassRatio(a, ExactMass(), ${mn.INVALID_RATIO}u);
  }
  // Keep invalid denominator/ratio checks above these exact endpoints. Pure
  // phase transfers spend the entire integer packet, including its low bit;
  // zero-weight terms spend none. Neither case needs bitwise long division.
  if (em_zero(numerator)) {
    return ExactMassRatio(ExactMass(), ExactMass(), 0u);
  }
  if (ratio_order == 0) {
    return ExactMassRatio(a, ExactMass(), 0u);
  }
  var quotient: ExactMass;
  var remainder: ExactMass;
  let denominator_minus_numerator = em_subtract(denominator, numerator).value;
  for (var bit = em_top(a); bit >= 0; bit--) {
    var increment = 0u;
    let complement = em_subtract(denominator, remainder).value;
    if (em_compare(remainder, complement) >= 0) {
      remainder = em_subtract(remainder, complement).value;
      increment = 1u;
    } else {
      remainder = em_add(remainder, remainder).value;
    }
    if (em_bit(a, bit) != 0u) {
      if (em_compare(remainder, denominator_minus_numerator) >= 0) {
        remainder = em_subtract(remainder, denominator_minus_numerator).value;
        increment++;
      } else {
        remainder = em_add(remainder, numerator).value;
      }
    }
    // q' = 2*q + increment, where increment can be two. Propagate that
    // extra unit explicitly; bitwise OR would lose it at a low-word carry.
    var shift_carry = 0u;
    for (var word = 0u; word < EM_WORDS; word++) {
      let next_carry = quotient.words[word] >> 31u;
      quotient.words[word] = (quotient.words[word] << 1u) | shift_carry;
      shift_carry = next_carry;
    }
    var add_carry = increment;
    for (var word = 0u; word < EM_WORDS; word++) {
      let before = quotient.words[word];
      quotient.words[word] += add_carry;
      add_carry = select(0u, 1u, quotient.words[word] < before);
    }
    if (shift_carry != 0u || add_carry != 0u) {
      return ExactMassRatio(a, ExactMass(), ${mn.OVERFLOW}u);
    }
  }
  return ExactMassRatio(quotient, remainder, 0u);
}

// An ordered product term owns [lower, upper) in an exact cumulative weight
// partition. Adjacent terms telescope; [0, denominator) allocates all of a,
// including its last low bit. A zero share is an exact result, not permission
// to erase a positive physical owner. Material/phase gates remain separate.
fn em_partition_share(a: ExactMass, lower: ExactMass, upper: ExactMass,
  denominator: ExactMass) -> ExactMassResult {
  if (em_compare(lower, upper) > 0) {
    return ExactMassResult(a, ${mn.INVALID_RATIO}u);
  }
  let start = em_multiply_ratio(a, lower, denominator);
  let end = em_multiply_ratio(a, upper, denominator);
  let error = start.error | end.error;
  if (error != 0u) { return ExactMassResult(a, error); }
  return em_subtract(end.value, start.value);
}
// Caller establishes that the rounded result has at most 25 significant bits.
fn em_rounded_shift(a: ExactMass, shift: i32) -> u32 {
  var high = 0u;
  for (var i = 0i; i < 25; i++) { high |= em_bit(a, i + shift) << u32(i); }
  if (shift > 0 && em_bit(a, shift - 1) != 0u
      && (em_any_below(a, shift - 1) || (high & 1u) != 0u)) { high++; }
  return high;
}
fn em_project_f32_bits(a: ExactMass) -> ExactMassProjection {
  let top = em_top(a);
  if (top < 0) { return ExactMassProjection(0u, 0u); }
  var order = top + EM_QUANTUM;
  if (order < -126) {
    let rounded = em_rounded_shift(a, -149 - EM_QUANTUM);
    return ExactMassProjection(rounded, select(0u, ${mn.PROJECTION_UNDERFLOW}u, rounded == 0u));
  }
  var significand = em_rounded_shift(a, top - 23);
  if (significand == 0x01000000u) { significand >>= 1u; order++; }
  if (order > 127) { return ExactMassProjection(0u, ${mn.PROJECTION_OVERFLOW}u); }
  return ExactMassProjection((u32(order + 127) << 23u) | (significand - 0x00800000u), 0u);
}
fn em_from_f32_bits(bits: u32) -> ExactMassResult {
  var result: ExactMass;
  if ((bits & 0x80000000u) != 0u || bits >= 0x7f800000u) {
    return ExactMassResult(result, ${mn.INVALID_FLOAT}u);
  }
  let encoded = (bits >> 23u) & 255u;
  var coefficient = bits & 0x007fffffu;
  var exponent = -149i;
  if (encoded != 0u) { coefficient |= 0x00800000u; exponent = i32(encoded) - 150; }
  let shift = exponent - EM_QUANTUM;
  for (var i = 0i; i < 24; i++) {
    if ((coefficient & (1u << u32(i))) == 0u) { continue; }
    let bit = i + shift;
    if (bit < 0) { return ExactMassResult(ExactMass(), ${mn.INEXACT_INPUT}u); }
    if (bit >= i32(EM_WORDS * 32u)) { return ExactMassResult(ExactMass(), ${mn.OVERFLOW}u); }
    result.words[u32(bit) / 32u] |= 1u << (u32(bit) % 32u);
  }
  return ExactMassResult(result, 0u);
}
`}(er)}${function(e){return gn(e),`
fn el_negative(a: ExactMass) -> bool { return (a.words[EM_WORDS - 1u] & 0x80000000u) != 0u; }
fn el_negate(a: ExactMass) -> ExactMass {
  var result: ExactMass; var carry = 1u;
  for (var i = 0u; i < EM_WORDS; i++) {
    let inverted = ~a.words[i]; let sum = inverted + carry;
    carry = select(0u, 1u, sum < inverted);
    result.words[i] = sum;
  }
  return result;
}
// Magnitude of a signed value. The minimum value has no magnitude in range and
// returns OVERFLOW.
fn el_magnitude(a: ExactMass) -> ExactMassResult {
  if (!el_negative(a)) { return ExactMassResult(a, 0u); }
  let magnitude = el_negate(a);
  if (el_negative(magnitude)) { return ExactMassResult(a, ${mn.OVERFLOW}u); }
  return ExactMassResult(magnitude, 0u);
}
fn el_add(a: ExactMass, b: ExactMass) -> ExactMassResult {
  var result: ExactMass; var carry = 0u;
  for (var i = 0u; i < EM_WORDS; i++) {
    let first = a.words[i] + b.words[i];
    let second = first + carry;
    carry = select(0u, 1u, first < a.words[i] || second < first);
    result.words[i] = second;
  }
  if (el_negative(a) == el_negative(b) && el_negative(result) != el_negative(a)) {
    return ExactMassResult(a, ${mn.OVERFLOW}u);
  }
  return ExactMassResult(result, 0u);
}
fn el_subtract(a: ExactMass, b: ExactMass) -> ExactMassResult {
  var result: ExactMass; var borrow = 0u;
  for (var i = 0u; i < EM_WORDS; i++) {
    let first = a.words[i] - b.words[i];
    let second = first - borrow;
    borrow = select(0u, 1u, a.words[i] < b.words[i] || first < borrow);
    result.words[i] = second;
  }
  if (el_negative(a) != el_negative(b) && el_negative(result) != el_negative(a)) {
    return ExactMassResult(a, ${mn.OVERFLOW}u);
  }
  return ExactMassResult(result, 0u);
}
fn el_compare(a: ExactMass, b: ExactMass) -> i32 {
  let top_a = bitcast<i32>(a.words[EM_WORDS - 1u]);
  let top_b = bitcast<i32>(b.words[EM_WORDS - 1u]);
  if (top_a < top_b) { return -1; }
  if (top_a > top_b) { return 1; }
  for (var i = i32(EM_WORDS) - 2; i >= 0; i--) {
    if (a.words[u32(i)] < b.words[u32(i)]) { return -1; }
    if (a.words[u32(i)] > b.words[u32(i)]) { return 1; }
  }
  return 0;
}
// A finite f32 packet as exact signed quanta. The 24-bit coefficient lands in
// at most two adjacent words, so this is one W-word select loop. A packet that
// needs the sign bit, or is finer than the run quantum, is rejected rather
// than rounded.
fn el_from_f32_bits(bits: u32) -> ExactMassResult {
  let encoded = (bits >> 23u) & 255u;
  if (encoded == 255u) { return ExactMassResult(ExactMass(), ${mn.INVALID_FLOAT}u); }
  var coefficient = bits & 0x007fffffu; var exponent = -149i;
  if (encoded != 0u) { coefficient |= 0x00800000u; exponent = i32(encoded) - 150; }
  var shift = exponent - EM_QUANTUM;
  if (shift < 0) {
    let dropped = u32(-shift);
    let mask = select((1u << dropped) - 1u, 0xffffffffu, dropped >= 24u);
    if ((coefficient & mask) != 0u) { return ExactMassResult(ExactMass(), ${mn.INEXACT_INPUT}u); }
    coefficient = select(coefficient >> dropped, 0u, dropped >= 24u);
    shift = 0;
  }
  if (coefficient == 0u) { return ExactMassResult(ExactMass(), 0u); }
  let word = u32(shift) / 32u; let offset = u32(shift) % 32u;
  let low = coefficient << offset;
  let high = select(0u, coefficient >> (32u - offset), offset != 0u);
  let top = select(word, word + 1u, high != 0u);
  if (top >= EM_WORDS || (top == EM_WORDS - 1u && (select(low, high, high != 0u) & 0x80000000u) != 0u)) {
    return ExactMassResult(ExactMass(), ${mn.OVERFLOW}u);
  }
  var result: ExactMass;
  for (var i = 0u; i < EM_WORDS; i++) {
    result.words[i] = select(0u, low, i == word) | select(0u, high, i == word + 1u);
  }
  if ((bits & 0x80000000u) != 0u) { result = el_negate(result); }
  return ExactMassResult(result, 0u);
}
// Nearest-even f32 bits of a signed value: the view the f32 solver reads.
fn el_project_f32_bits(a: ExactMass) -> ExactMassProjection {
  let magnitude = el_magnitude(a);
  if (magnitude.error != 0u) { return ExactMassProjection(0u, ${mn.PROJECTION_OVERFLOW}u); }
  let projection = em_project_f32_bits(magnitude.value);
  if (!el_negative(a) || projection.error != 0u || projection.bits == 0u) { return projection; }
  return ExactMassProjection(projection.bits | 0x80000000u, 0u);
}
`}(er)}${tr.UNLEDGERED_WRITER}${tr.ROW_REJECTED}${tr.ARITHMETIC}${tr.OUTSIDE_DOMAIN}`,4*er.wordCount,Object.freeze({STORAGE:128,UNIFORM:64,COPY_SRC:4,COPY_DST:8});var nr=Object.freeze({restitution:.3,friction:.3,baumgarte:.2,slopM:5e-4,restitutionThresholdMPerS:.05,iterations:8,source:`benchmark-fallback`});function rr({bulkModulusPa:e=null,shearModulusPa:t=null,temperatureK:n=null,meltTemperatureK:r=null,baumgarte:i=nr.baumgarte,slopM:a=nr.slopM,restitutionThresholdMPerS:o=nr.restitutionThresholdMPerS,iterations:s=nr.iterations}={}){let c=Number(e),l=Number(t),u=Number(n),d=Number(r),f=Number.isFinite(c)&&c>0,p=Number.isFinite(u)&&u>0&&Number.isFinite(d)&&d>0;if(!f&&!p)return nr;let m=f?Math.max(0,Math.log10(Math.max(c,1e8)/1e8)):1,h=Math.min(.78,Math.max(.16,.2+.14*m)),g=p?Math.min(1.15,Math.max(0,u/d)):.3,_=Math.max(.25,1-.65*g*g),v=Math.min(.85,Math.max(.05,h*_)),y=f&&Number.isFinite(l)&&l>0?Math.min(.75,Math.max(.05,l/c)):.38,b=Math.min(.65,Math.max(.12,.16+.32*(1-y)+.12*Math.min(1,g)));return Object.freeze({restitution:v,friction:b,baumgarte:i,slopM:a,restitutionThresholdMPerS:o,iterations:s,source:`derived-material-mechanics`})}var ir=`C14H10Si2O4`,ar=`C50H80S`,or=`Ca10P6O26H2`,sr=`C5H9NO2`,cr=e=>l(e).frictionMu,lr=Object.fromEntries([ir,`SiO2`,`H2O`].map(e=>[e,Math.sqrt(cr(e)*cr(ar))]));async function ur(e){let{deriveCompoundBundleWebGpu:t}=await _t(async()=>{let{deriveCompoundBundleWebGpu:e}=await import(`./recursiveCompoundPipeline-dpWAvGyH.js`);return{deriveCompoundBundleWebGpu:e}},__vite__mapDeps([0,1]),import.meta.url),n=new Map;for(let r of[ar,ir,or,sr]){let{bundle:i}=await t(e,r,{runLiveMd:!0,mdCellsPerSide:2,mdSteps:12,temperatureK:293}),a=i.mechanical,o=i.thermodynamic,s={rhoSolid:a.densityKgPerM3,bulkModulusPa:a.bulkModulusPa,shearModulusPa:a.shearModulusPa,meltTempK:o.meltingPointK,boilTempK:o.boilingPointK,cpJKgK:o.heatCapacityCpJPerKgK,thermalCondWMK:o.thermalConductivityWPerMK,latentHeatFusionJKg:o.latentHeatFusionJPerKg,latentHeatVapJKg:o.latentHeatVaporizationJPerKg};if(!Object.values(s).every(Number.isFinite)||s.rhoSolid<=0||s.shearModulusPa<=0)throw Error(`Invalid ULG mechanical closure for `+r);n.set(r,{...s,mdEnergyEv:o.mdEnergyEv,closureHash:i.closureHash})}return n}function dr(e,t=293){return rr({bulkModulusPa:e.kVol,shearModulusPa:e.gShear,temperatureK:t,meltTemperatureK:e.tMelt})}function fr(e,t=.0055,n=.018){let r=(dr(e.getMaterialInfo(ar)).friction+dr(e.getMaterialInfo(ir)).friction)/2,i=t/n;return(r+i)/(1-r*i)}function pr(e,t){return(_(`SiO2`).frictionMu+dr(e.getMaterialInfo(ar)).friction)*t/2}function mr(e,t,n,r){return a(t.map(t=>{if(t===`SiO2`&&r)return{..._(t),frictionMu:2*r-dr(e.getMaterialInfo(ar)).friction};if(![`C50H80S`,`C14H10Si2O4`,`C5H9NO2`,`Ca10P6O26H2`].includes(t))return t;let i=_(t),a=e.getMaterialInfo(t),{rho0:o,kVol:s,gShear:c,tMelt:l,cp:u,kTh:d}=a,f=t===`Ca10P6O26H2`?e.getMaterialInfo(sr):a,p=dr(f),m=9*f.kVol*f.gShear/(3*f.kVol+f.gShear),h=Math.max(.42,Math.min(2.35,(m/35e9)**.26));return{...i,rhoSolid:o,bulkModulusPa:s,shearModulusPa:c,meltTempK:l,cpJKgK:u,thermalCondWMK:d,youngsEffNorm:h,frictionMu:t===`C14H10Si2O4`&&n?2*n-dr(e.getMaterialInfo(ar)).friction:p.friction,restitution:p.restitution}}))}var hr=new Map(pn.map(e=>[e.id,e])),gr=new URL(new URL(`roads-CZb_0jg_.bin`,import.meta.url).href,``+import.meta.url),_r=new URL(new URL(`index-BPU4gK_c.json`,import.meta.url).href,``+import.meta.url),ei,ti;function ni(e){let t=pn.at(-1),n=t.index+t.n*3+t.grid[0]*t.grid[1];if(e.byteLength!==n*2)throw Error(`Incomplete course data`);ei=new Int16Array(e)}async function ri(){ei||await(ti||=fetch(gr).then(e=>{if(!e.ok)throw Error(`Could not load roads (`+e.status+`)`);return e.arrayBuffer()}).then(ni).finally(()=>{ti=null}))}var ii={alpine:[8821091,9143931,0xbfd7ed,`redwood`],autumn:[8945745,8546131,0xf3dfbd,`maple`],forest:[6193227,7763046,0xabc6c5,`redwood`],tropical:[4819e3,7894360,0xb6e4ea,`palm`],desert:[0xc48e58,0xac6746,0xf6cb9e,`cactus`],chaparral:[0xb3a269,9598554,0xeedabe,`pine`],coast:[8558425,8814449,0xaddef0,`pine`]},ai=(e,t,n)=>Math.min(n,Math.max(t,e)),oi=(e,t,n)=>e+(t-e)*n,si=(e,t)=>e*65536+t;function ci(e){if(!ei)throw Error(`Call loadAtlas before selecting a world road`);let t=hr.get(e),n=function(e){let t=[],n=0,r=0,i=e.low*10,a=0;for(let a=0;a<e.n;a++){let o=e.index+a*3;n+=ei[o],r+=ei[o+1],i+=ei[o+2],t.push({s:a*4,x:n/10,z:r/10,y:i/10})}for(let e=0;e<t.length;e++){let n=t[Math.max(e-1,0)],r=t[Math.min(e+1,t.length-1)],i=Math.atan2(r.x-n.x,n.z-r.z);a+=Math.atan2(Math.sin(i-a),Math.cos(i-a));let o=(r.y-n.y)/(r.s-n.s);Object.assign(t[e],{yaw:a,slope:o,pitch:Math.atan(o)})}for(let e=0;e<t.length;e++){let n=t[Math.max(e-1,0)],r=t[Math.min(e+1,t.length-1)];t[e].curvature=(r.yaw-n.yaw)/(r.s-n.s)}return t}(t),[r,i,a,o]=ii[t.climate],s=t.bend>550?3.4:4.15,c=function(e,t,n){let r=new Map,i=new Map,a=function(e){let[t,n]=e.grid,r=ei.subarray(e.index+e.n*3,e.index+e.n*3+t*n),i=e.offset[0]-e.origin[0]/10,a=e.offset[1]-e.origin[1]/10;return(o,s)=>{let c=ai((o-i)/e.scale,0,n-1.001),l=ai((s-a)/e.scale,0,t-1.001),u=Math.floor(c),d=Math.floor(l),f=u+d*n;return oi(oi(r[f],r[f+1],c-u),oi(r[f+n],r[f+n+1],c-u),l-d)}}(t),o=e.length-1;for(let t=0;t<o;t++){let n=e[t],i=e[t+1];n.dx=i.x-n.x,n.dz=i.z-n.z,n.invLength2=1/(n.dx*n.dx+n.dz*n.dz);for(let e=Math.floor(n.x/32)-1;e<=Math.floor(n.x/32)+1;e++)for(let i=Math.floor(n.z/32)-1;i<=Math.floor(n.z/32)+1;i++){let n=si(e,i);r.has(n)||r.set(n,[]),r.get(n).push(t)}}function s(t){let n=ai(Math.floor(t/4),0,o-1),r=e[n],i=e[n+1],a=(t-r.s)/4,s=ai(a,0,1),c=oi(r.yaw,i.yaw,s),l=Math.cos(c),u=Math.sin(c),d=4*(a-s);return{s:t,x:r.x+r.dx*s+u*d,z:r.z+r.dz*s-l*d,yaw:c,rightX:l,rightZ:u,fwdX:u,fwdZ:-l,curvature:d?0:oi(r.curvature,i.curvature,s)}}function c(t,n,i=!1){let a=r.get(si(Math.floor(t/32),Math.floor(n/32)));if(!a&&i)return null;let s=1/0,c=0,l=0,u=1,d=a?.length||o;for(let r=0;r<d;r++){let i=a?a[r]:r,o=e[i],d=t-o.x,f=n-o.z,p=ai((d*o.dx+f*o.dz)*o.invLength2,0,1),m=d-p*o.dx,h=f-p*o.dz,g=m*m+h*h;g<s&&(s=g,c=i,l=p,u=f*o.dx-d*o.dz>=0?1:-1)}if(i&&s>576)return null;let f=e[c],p=e[c+1];return{s:(c+l)*4,lateral:u*Math.sqrt(s),roadY:oi(f.y,p.y,l)}}function l(e,t){let r=si(e,t),o=i.get(r);if(o)return o;let s=c(e,t,!0),l=s?.lateral??100,u=Math.abs(l),d=ai((u-n-1.5)/17,0,1),f=a(e,t);return o={x:e,y:d===1?f:oi(s.roadY,f,d*d*(3-2*d)),z:t,lateral:l,dist:u,s:s?.s??0},i.size>=38e4&&i.clear(),i.set(r,o),o}function u(e,t){let n=Math.floor(e/2)*2,r=Math.floor(t/2)*2,i=(e-n)/2,a=(t-r)/2,o=l(n+2,r),s=l(n,r+2);if(i+a<=1){let e=l(n,r);return{y:e.y+i*(o.y-e.y)+a*(s.y-e.y),dx:(o.y-e.y)/2,dz:(s.y-e.y)/2,dist:e.dist+i*(o.dist-e.dist)+a*(s.dist-e.dist)}}let c=l(n+2,r+2);return{y:c.y+(i-1)*(c.y-s.y)+(a-1)*(c.y-o.y),dx:(c.y-s.y)/2,dz:(c.y-o.y)/2,dist:c.dist+(i-1)*(c.dist-s.dist)+(a-1)*(c.dist-o.dist)}}function d(e,t,r){let i=u(e,t),a=i.dx*r.fwdX+i.dz*r.fwdZ,o=i.dx*r.rightX+i.dz*r.rightZ,s=i.dist<=n?ir:`SiO2`;return{x:e,z:t,y:i.y,slope:a,grade:a,cross:o,pitch:Math.atan(a),hasPuddle:!1,surfaceMatKey:s,frictionCoeff:lr[s]}}function f(t){let n=new Float32Array(e.length),r=1600;for(let i=0;i<=o;i++){let a=t?i:o-i;r=Math.min(3.2/Math.max(.001,Math.abs(e[a].curvature)),r+26.4),n[a]=Math.sqrt(r)}return n}let p=f(!1),m=f(!0);return{frame:s,vertex:l,ground:u,project:c,locate:function(e,t){let n=c(e,t),r=s(n.s),i=r.x,a=r.z;return Object.assign(r,d(e,t,r),{lateral:n.lateral,centerX:i,centerZ:a})},sample:function(e,t){let n=s(e),r=n.x,i=n.z,a=r+n.rightX*t,o=i+n.rightZ*t;return Object.assign(n,d(a,o,n),{lateral:t,centerX:r,centerZ:i})},patch:d,height:a,advisory:function(e,t=1){return(t<0?m:p)[ai(Math.round(e/4),0,o)]}}}(n,t,s);return{...t,samples:n,halfWidth:s,world:c,seed:Math.round(t.lat*137+t.lon*11),groundHex:r,cliffHex:i,fogHex:a,treeKind:o,skyHorizon:a,skyTop:4288170,sunHex:0xfff2df,hasOcean:!1,baseElevationM:n[0].y,props:[],puddles:[],prizeCash:Math.round((t.lengthM/8+t.bend/4)/10)*10}}var li=e=>document.getElementById(e),ui=e=>e.normalize(`NFD`).replace(/\p{Diacritic}/gu,``).toLowerCase().trim(),di=e=>(e.lengthM/1e3).toFixed(2)+` km`;function fi(e,{change:t,pause:n,resume:r,error:i}){let a=li(`road-book`),o=li(`road-find`),s=li(`road-list`),c=li(`road-biome`),l=li(`road-sort`),u=li(`ride-road`),d=[...hr.values()],f=d[0],p,m=!1,h=0,g=new URL(`./road-credits.html`,location.href);g.searchParams.set(`data`,gr.href),g.searchParams.set(`index`,_r.href),li(`world-credit`).href=li(`road-credits`).href=g.href;for(let e of[...new Set(d.map(e=>e.climate))].sort())c.add(new Option(e[0].toUpperCase()+e.slice(1),e));for(let t of[...new Set(d.map(e=>e.region))].sort()){let n=document.createElement(`optgroup`);n.label=t;for(let e of d.filter(e=>e.region===t).sort((e,t)=>e.name.localeCompare(t.name)))n.append(new Option(e.name,e.id));e.append(n)}function _(e,t){f=e,p?.setAttribute(`aria-pressed`,`false`),p=t,p?.setAttribute(`aria-pressed`,`true`),li(`road-name`).textContent=e.name,li(`road-place`).textContent=e.region+` · `+e.climate,li(`road-stats`).replaceChildren(...[di(e),e.gain+` m ascent`,e.bend+`° / km`].map(e=>{let t=document.createElement(`span`);return t.textContent=e,t})),m&&function(e,t){let{samples:n,low:r,high:i}=t,{width:a,height:o}=e,s=e.getContext(`2d`);s.clearRect(0,0,a,o);let c=n.map(e=>e.x),l=n.map(e=>e.z),u=Math.min(...c),d=Math.max(...c),f=Math.min(...l),p=Math.max(...l),m=Math.min((a-70)/(d-u),(o-185)/(p-f)),h=e=>a/2+(e.x-(d+u)/2)*m,g=e=>(o-126)/2+(e.z-(p+f)/2)*m;s.fillStyle=`#243749`;for(let e=10;e<a;e+=31)for(let t=10;t<o-124;t+=31)s.fillRect(e,t,3,3);s.lineJoin=s.lineCap=`round`,s.beginPath();for(let e of n)s.lineTo(h(e),g(e));s.strokeStyle=`#ffba49`,s.lineWidth=5,s.stroke();for(let e of[n[0],n.at(-1)])s.fillStyle=e.s?`#fff`:`#38e6bc`,s.strokeStyle=`#122332`,s.beginPath(),s.arc(h(e),g(e),10,0,2*Math.PI),s.fill(),s.stroke();s.beginPath();for(let e=0;e<n.length;e++)s.lineTo(e*(a-2)/(n.length-1),o-8-80*(n[e].y-r)/Math.max(i-r,1));s.strokeStyle=`#98cfef`,s.lineWidth=3,s.stroke(),s.lineTo(a,o),s.lineTo(0,o),s.closePath(),s.fillStyle=`#66c6ff26`,s.fill(),s.font=`bold 20px system-ui`,s.fillStyle=`#b8cce1`,s.fillText(`ELEVATION   `+r+` – `+i+` m`,0,o-100),s.fillStyle=`#38e6bc`,s.fillText(`●  START`,a-108,o-100)}(li(`road-plot`),ci(e.id)),u.disabled=!m||!p,u.textContent=m?`Ride this road`:`Loading terrain…`}function v(){let e=ui(o.value),t=d.filter(t=>(!c.value||t.climate===c.value)&&ui(t.name+` `+t.region).includes(e));if(l.value!==`suggest`&&t.sort((e,t)=>t[l.value]-e[l.value]),li(`road-count`).textContent=t.length+` / `+d.length,s.replaceChildren(),!t.length)s.textContent=`No matching roads`,u.disabled=!0,p=null;else{t.includes(f)||(f=t[0]);for(let e of t){let t=document.createElement(`button`),n=document.createElement(`small`);t.textContent=e.name,n.textContent=e.region+` · `+di(e),t.append(n),t.onclick=()=>_(e,t),s.append(t),e===f&&_(e,t)}s.scrollTop=0}}async function y(e){let n=++h;if(hr.has(e))try{await ri()}catch(e){i(e.message);return}h===n&&t(e)}return li(`open-roads`).onclick=async()=>{n(),a.showModal(),f=hr.get(e.value)||f,o.value=c.value=``,v();try{await ri(),m=!0,a.open&&p&&_(f,p)}catch(e){u.textContent=e.message}},a.onclose=r,li(`close-roads`).onclick=()=>a.close(),u.onclick=()=>{a.close(),y(f.id)},o.oninput=c.onchange=l.onchange=v,e.onchange=()=>{y(e.value),e.blur()},{pick:y,dialog:a}}var pi=`peercompute.ulg.articulated-rigid-joints.v1`,mi=Object.freeze({BALL_SOCKET:0,REVOLUTE_HINGE:1,PRISMATIC_SLIDER:2,SPRING_DAMPER:3,BREAKABLE_WELD:4});function hi(e){if(typeof e==`number`)return Number.isFinite(e)?e:null;if(typeof e==`string`){let t=e.trim();if(!t)return null;let n=Number(t);return Number.isFinite(n)?n:null}return null}function gi(e,t=[0,0,1]){let n=Number(e?.[0])||0,r=Number(e?.[1])||0,i=Number(e?.[2])||0,a=Math.hypot(n,r,i);return a>1e-8?[n/a,r/a,i/a]:[...t]}function _i(e){if(typeof e==`number`&&Number.isInteger(e)&&e>=0&&e<=4)return e;let t=String(e||`ball`).trim().toLowerCase();return t===`hinge`||t===`revolute`||t===`revolute_hinge`?mi.REVOLUTE_HINGE:t===`slider`||t===`prismatic`||t===`piston`||t===`prismatic_slider`?mi.PRISMATIC_SLIDER:t===`spring`||t===`spring_damper`?mi.SPRING_DAMPER:t===`weld`||t===`breakable_weld`||t===`fixed`?mi.BREAKABLE_WELD:mi.BALL_SOCKET}function ea(e=[],t=null,n=32){let r=e=>!Number.isInteger(e)||e<0?!1:!t||(t[e*n+3]||0)>0,i=new Map,a=new Int32Array(e.length),o=0;for(let t=0;t<e.length;t+=1){let n=e[t],s=Number.isInteger(n.bodyA)?n.bodyA:-1,c=Number.isInteger(n.bodyB)?n.bodyB:-1,l=r(s)?i.get(s)||new Set:null,u=r(c)?i.get(c)||new Set:null,d=0;for(;l&&l.has(d)||u&&u.has(d);)d+=1;a[t]=d,d+1>o&&(o=d+1),l&&(l.add(d),i.set(s,l)),u&&(u.add(d),i.set(c,u))}return{colors:a,colorCount:Math.max(0,o)}}function ta(e=[],t=null,n=32){let r=Array.isArray(e)?e.length:0,i=new Float32Array(Math.max(1,r)*24);if(r===0)return Object.freeze({schema:pi,count:0,colorCount:0,data:i});let{colors:a,colorCount:o}=ea(e,t,n),s=(e,r,i)=>{let a=[Number(r?.[0])||0,Number(r?.[1])||0,Number(r?.[2])||0];return i||!t||e<0||e*n+31>=t.length?a:function(e,t){let n=2*(e[1]*t[2]-e[2]*t[1]),r=2*(e[2]*t[0]-e[0]*t[2]),i=2*(e[0]*t[1]-e[1]*t[0]);return[t[0]+e[3]*n+(e[1]*i-e[2]*r),t[1]+e[3]*r+(e[2]*n-e[0]*i),t[2]+e[3]*i+(e[0]*r-e[1]*n)]}([t[e*n+28],t[e*n+29],t[e*n+30],t[e*n+31]],a)};for(let t=0;t<r;t+=1){let n=e[t],r=Number.isInteger(n.bodyA)?n.bodyA:0,o=Number.isInteger(n.bodyB)?n.bodyB:-1,c=_i(n.type),l=n.inPrincipalFrame===!0,u=s(r,n.anchorA||[0,0,0],l),d=o>=0?s(o,n.anchorB||[0,0,0],l):[Number(n.anchorB?.[0])||0,Number(n.anchorB?.[1])||0,Number(n.anchorB?.[2])||0],f=gi(s(r,n.axisA||[0,0,1],l),[0,0,1]),p=gi(o>=0?s(o,n.axisB||n.axisA||[0,0,1],l):n.axisB||n.axisA||[0,0,1],[0,0,1]),m=c===mi.SPRING_DAMPER?Math.max(.1,Number(n.stiffness??60)):Math.max(0,Number(n.compliance??0)),h=Math.max(0,Number(n.breakImpulse??0)),g=c===mi.SPRING_DAMPER?Math.max(0,Number(n.restLength??1.5)):Number.isFinite(Number(n.limitMin))?Number(n.limitMin):1,_=Number.isFinite(Number(n.limitMax))?Number(n.limitMax):-1,v=Number.isFinite(Number(n.motorTargetVel))?Number(n.motorTargetVel):0,y=Math.max(0,Number(n.motorMaxTorque??n.motorMaxForce??0)),b=Math.max(0,Number(n.damping??(c===mi.SPRING_DAMPER?3.5:.08))),x=t*24;i[x+0]=r,i[x+1]=o,i[x+2]=c,i[x+3]=a[t],i[x+4]=u[0],i[x+5]=u[1],i[x+6]=u[2],i[x+7]=m,i[x+8]=d[0],i[x+9]=d[1],i[x+10]=d[2],i[x+11]=h,i[x+12]=f[0],i[x+13]=f[1],i[x+14]=f[2],i[x+15]=g,i[x+16]=p[0],i[x+17]=p[1],i[x+18]=p[2],i[x+19]=_,i[x+20]=v,i[x+21]=y,i[x+22]=b,i[x+23]=n.broken?1:n.reverseAtLimits?-1:0}return Object.freeze({schema:pi,count:r,colorCount:o,data:i})}var na=Object.freeze({COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128});function ra(e,{bodiesBuf:t,bodyCount:n=0,jointSpecs:r=[],bodiesData:i=null,bodyStride:a=32,iterations:o=4,label:s=`ulg-articulated-joints`}={}){let c=ta(r,i,a),l=c.count,u=c.colorCount,d=Math.max(1,Math.min(12,Math.trunc(o))),f=e.createBuffer({label:`${s}-joints`,size:Math.max(96,c.data.byteLength),usage:na.STORAGE|na.COPY_DST|na.COPY_SRC});e.queue.writeBuffer(f,0,c.data);let p=Math.max(1,d*Math.max(1,u)),m=[],h=C(e,{cacheKey:`ulg-articulated-joints.v1`,label:`${s}-pipe`,code:`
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
`,entryPoint:`solve_articulated_joints`,bindings:[A(0,`uniform`),A(1,`storage`),A(2,`storage`)]}),g=[];for(let n=0;n<p;n+=1){let r=e.createBuffer({label:`${s}-params-${n}`,size:32,usage:na.UNIFORM|na.COPY_DST});m.push(r),g.push(U(e,{layout:h.bindGroupLayout,label:`${s}-bg-${n}`,entries:[{binding:0,resource:{buffer:r}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:f}}]}))}let _=-1,v=Math.max(1,Math.ceil(l/64)),y=!1;return Object.freeze({schema:pi,jointCount:l,colorCount:u,getResidentJointsBuffer:()=>f,encodeIntoPass:function(t,r){if(y||l===0||u===0)return;(function(t){if(l===0||Math.abs(t-_)<1e-9)return;_=t;let r=0;for(let i=0;i<d;i+=1)for(let a=0;a<u;a+=1){let o=new ArrayBuffer(32);new Uint32Array(o,0,4).set([n,l,a,i]),new Float32Array(o,16,4).set([t,.24,.26,.002]),e.queue.writeBuffer(m[r],0,o),r+=1}})(r),t.setPipeline(h.pipeline);let i=0;for(let e=0;e<d;e+=1)for(let e=0;e<u;e+=1)t.setBindGroup(0,g[i]),t.dispatchWorkgroups(v),i+=1},setJointMotor:function(t,{targetVel:n=0,maxTorque:r=null,maxForce:i=null,damping:a=null}={}){if(y||t<0||t>=l)return;let o=t*24,s=hi(n),u=hi(r??i),d=hi(a),p=new Float32Array([s===null?c.data[o+20]:s,u===null?c.data[o+21]:Math.max(0,u),d===null?c.data[o+22]:Math.max(0,d),c.data[o+23]]);c.data[o+20]=p[0],c.data[o+21]=p[1],c.data[o+22]=p[2],e.queue.writeBuffer(f,t*96+80,p)},dispose:function(){if(!y){y=!0;try{f.destroy()}catch{}for(let e of m)try{e.destroy()}catch{}}}})}var ia=e=>Math.max(0,Math.min(1,e)),aa=/^(arm|fore|leg|calf)(L|R)$/;function oa(e,t,n,r){if(r<1.5||e.trauma>=1||e.vitalLoss)return;let i=t.name,a=i===`head`,o=i.includes(`L`)?-1:i.includes(`R`)?1:Math.sign(-n.x||e.side||1),s=a&&r>4.5?`fencing`:r>3.2&&!a?`guard`:`twitch`,c=ia((r-1.3)/6),l=(s===`fencing`?3:+(s===`guard`))+c,u=e.response,d=e.loadTime||0;u&&d<u.end&&l<=u.strength+.12||(e.response={kind:s,side:o,site:i,severity:c,strength:l,start:d,end:d+(s===`fencing`?1.45:s===`guard`?1.35:.37)*(.78+.4*c)})}function sa(e,t){let n=t.b.name;if(t.broken||e.trauma>=1||e.injuries.has(`torso`))return!1;let r=n.match(aa);if(!r)return n===`torso`;let[,i,a]=r,o=i===`arm`||i===`fore`?`arm`:`leg`;return!e.injuries.has(o+a)&&!e.injuries.has(n)}function ca(e,t){if(e.trauma>=1||e.vitalLoss||e.injuries.has(`torso`))return;let n=t.steer||0,r=(t.throttle||0)-(t.brake||0),i=t.leanX||0,a=t.leanY||0;if(Math.max(Math.abs(n),Math.abs(r),Math.abs(i),Math.abs(a))<=.08)return;let o={x:n,y:r,u:i,v:a};for(let t of e.links){if(t.spec.type!==mi.REVOLUTE_HINGE||!sa(e,t))continue;let n=t.b.name.match(aa);if(n&&la(o,n[1]===`arm`||n[1]===`fore`,n[2]===`R`?1:-1))return o}}function la(e,t,n){if(!e)return 0;let{x:r,y:i,u:a,v:o}=e,s=t?i+r*n:o+a*n;return Math.abs(s)>.08?Math.max(-1,Math.min(1,s)):0}function ua(e,t){let n=e.response;if(!n&&!e.activation&&!e.command)return;let r=e.loadTime||0;n&&(r>=n.end||e.trauma>=1||e.vitalLoss||e.injuries.has(`torso`))&&(e.response=null);let i=r-(n?.start||0);if(e.response||e.command)for(let t of e.links)t.broken&&(t.b.name===`torso`||aa.test(t.b.name))&&e.injuries.add(t.b.name);let a=e.response?ia((i-.035)*14)*ia((n.end-r)*4)*(.4+.6*n.severity):0;(e.trauma>=1||e.vitalLoss||e.injuries.has(`torso`))&&(e.command=null);let o=0,s=0;for(let r of e.links){if(r.spec.type!==mi.REVOLUTE_HINGE)continue;let c=0,l=0;if((a||e.command)&&sa(e,r)){let t=r.b.name,o=t.endsWith(`R`)?1:-1,u=o===n?.side,d=t.startsWith(`arm`),f=t.startsWith(`fore`),p=t.startsWith(`leg`),m=t.startsWith(`calf`),h=t===`torso`?0:la(e.command,d||f,o);if(h)l=(d?-3.3:f?5.4:p?-2.7:-4.2)*h,c=(d?33:f?19:p?72:48)*Math.abs(h),s++;else if(!a)c=0;else if(n.kind===`fencing`)(d||f)&&(l=(d?-3.6:5.2)*(u?1:-1),c=d?29:16);else if(n.kind===`guard`){let e=Math.sin(i*(6+n.severity*2)+(u?0:1.4));l=(p||m?1:-1)*(e*3+1.3),c=p||m?28:13,t===`torso`&&(l=-e*1.8,c=34),u||(c*=.55)}else u&&(f||m)&&(c=m?19:11,l=-4*Math.sin(i*38));h||(c*=a)}c&&o++,(c||r.motorOn)&&(r.motorOn=!!c,t(r,l,c))}e.activation=o,e.voluntary=s}function da(e,t,n,r){ua(e,(e,i,a)=>{let o=e.motorRow||=new Float32Array(2);o[0]=i,o[1]=a/r,n.writeBuffer(t,(24*e.index+20)*4,o)})}function fa(e,t){ua(e,({a:e,b:n,length:r},i,a)=>{if(!a)return;let o=new Q(1,0,0).applyQuaternion(e.quat),s=n.pos.clone().sub(e.pos),c=s.clone().cross(o).normalize(),l=Math.max(r,.07),u=s.angleTo(n.origin.clone().sub(e.origin).applyQuaternion(e.quat)),d=n.origin.clone().sub(e.origin).applyQuaternion(e.quat);if(u>1.32&&Math.sign(d.dot(c))===-Math.sign(i))return;let f=1/(1/e.mass+1/n.mass),p=(i*l-c.dot(n.vel.clone().sub(e.vel)))*f,m=a*t/l,h=Math.max(-m,Math.min(m,p));e.vel.addScaledVector(c,-h/e.mass),n.vel.addScaledVector(c,h/n.mass);let g=h/(f*l);n.omega.addScaledVector(o,-g*e.mass/(e.mass+n.mass)),e.omega.addScaledVector(o,g*n.mass/(e.mass+n.mass))})}function pa(e,{now:t=()=>performance.now(),schedule:n=setTimeout,cancel:r=clearTimeout}={}){let i=1/60,a=i*1e3,o,s=!1,c,l=0,u={steps:0,lagMs:0,late:0};function d(){s=!1,l++,r(c),u.lagMs=0}async function f(r){if(s&&r===l)try{for(let n=0;n<4&&t()>=o-.25;n++){let n=t()-o;u.lagMs=Math.max(0,n),n>a&&u.late++,o+=a;let c=await e(i);if(!s||r!==l)return;if(u.steps++,c===!1){d();return}}c=n(()=>f(r),Math.max(0,o-t()))}catch(e){throw d(),e}}return{start:function(){if(s)return;s=!0,o=t()+a;let e=++l;c=n(()=>f(e),a)},stop:d,stats:u}}var ma=13.5,ha=ma*.5,ga=9.55,_a=Object.freeze([`pacific`,`sierra`,`redwood`]),eo=Object.freeze({pacific:Object.freeze({id:`pacific`,name:`Pacific Coast Highway`,lengthM:4500,prizeCash:600,skyTop:1920728,skyHorizon:0xfdba74,fogHex:0xe8cca6,groundHex:9141851,cliffHex:8154973,hasOcean:!0,baseElevationM:16,treeKind:`palm`,sunHex:0xfff0d4,curveAmp1:.0082,curveAmp2:.0046,hillAmp1:8.5,hillAmp2:4.8,seed:101}),sierra:Object.freeze({id:`sierra`,name:`Sierra Nevada Pass`,lengthM:4500,prizeCash:900,skyTop:988970,skyHorizon:0xf97316,fogHex:0xd6a67d,groundHex:0xa45b38,cliffHex:8665892,hasOcean:!1,treeKind:`cactus`,sunHex:0xffd19b,curveAmp1:.0108,curveAmp2:.0062,hillAmp1:11.2,hillAmp2:6,seed:207}),redwood:Object.freeze({id:`redwood`,name:`Redwood Highway`,lengthM:4500,prizeCash:1200,skyTop:413243,skyHorizon:0x99d5c9,fogHex:7642256,groundHex:3886379,cliffHex:4932152,hasOcean:!1,treeKind:`redwood`,sunHex:0xe6f7da,curveAmp1:.0096,curveAmp2:.0055,hillAmp1:9.8,hillAmp2:5.4,seed:319})});function to(e,t){let n=Math.sin(e*127.1+t*311.7)*43758.5453123;return n-Math.floor(n)}function no(e=`pacific`,{wet:t=!1}={}){if(hr.has(e))return ci(e);let n=eo[e]||eo.pacific,r=Math.floor(n.lengthM/4)+1,i=Array(r),a=0,o=0;for(let e=0;e<r;e+=1){let t=e*4,r=Math.min(1,t/240,(n.lengthM-t)/240),s=r*r*(3-2*r),c=Math.max(0,Math.min(1,(t-(n.id===`sierra`?395:155))/260,(n.lengthM-t)/260)),l=-c*c*(3-2*c)*.65*(Math.cos(.47*t*.012+n.seed*.1)*n.curveAmp1/.012+Math.cos(.47*t*.025+n.seed*.37)*n.curveAmp2/.025),u=(n.baseElevationM||0)+s*(Math.sin(t*.0085+n.seed*.2)*n.hillAmp1+Math.sin(t*.0235+n.seed*.45)*n.hillAmp2);if(e>0){let t=(i[e-1].yaw+l)/2;a+=Math.sin(t)*4,o-=Math.cos(t)*4}i[e]={s:t,x:a,y:u,z:o,yaw:l}}for(let e=0;e<r;e+=1){let t=i[Math.max(0,e-1)],n=i[Math.min(r-1,e+1)],a=i[e];a.curvature=(n.yaw-t.yaw)/(n.s-t.s),a.slope=(n.y-t.y)/(n.s-t.s),a.pitch=Math.atan(a.slope)}let s=[];for(let e=210;t&&e<n.lengthM-160;e+=260){let t=to(e,n.seed);t<.72&&s.push({sStart:e,sEnd:e+22+t*18,laneOffset:(to(e+9,n.seed)-.5)*7.2,halfWidth:2.3+to(e+17,n.seed)*1.1})}let c=[],l=1;for(let e=48;e<n.lengthM-40;e+=22){let t=i[Math.min(r-1,Math.floor(e/4))],a=to(e,n.seed+5),o=a<.5?-1:1;n.hasOcean&&o===-1||Math.abs(t.curvature)>.00175?c.push({id:l++,kind:`barrier`,matKey:`Ca3SiO5`,s:e,lateral:o*7.9,broken:!1}):a>.36&&c.push({id:l++,kind:`fence`,matKey:`C10H14O5`,s:e,lateral:o*8.25,broken:!1}),Math.abs(t.curvature)>.00225&&(e%44==4||e%44==26)&&c.push({id:l++,kind:`sign`,matKey:`Fe`,s:e,lateral:(t.curvature>0?-1:1)*8.95,broken:!1})}return{...n,samples:i,puddles:s,props:c}}var ro=e=>Math.max(-96,Math.min(96,e));function io(e,t,n,r){let i=ro(t);return(n-(i===t?0:r*e.rightZ/e.rightX))/(1-e.curvature*i)}function ao(e,t,n){return Math.abs(t)>96?n/e.rightX:n}var oo=e=>Math.max(0,Math.min(1,e));function so(e,t,n,r){let i=Math.abs(n);if(e.hasOcean&&n<0){let e=oo((i-13)/30);return(-3.5-r)*e*e*(3-2*e)}let a=oo((i-ga)/8),o=oo((i-16)/60),s=Math.sin(.032*t+.026*n)+Math.sin(.039*n-.022*t+e.seed),c=Math.sin(t*.23+n*.15)*Math.cos(.33*n-t*.15),l=to(t*17+n,e.seed)-.5;return a*(c*.24+l*.18)+o*(3.6+2.25*s)}function co(e,t,n,r,i){let a=Math.sign(n),o=Math.floor(Math.abs(n)/4)*4,s=Math.max(ga,o)*a,c=(o+4)*a,l=Math.floor(t/4)*4,u=(n-s)/(c-s),d=(t-l)/4,f=so(e,l,s,r-i*d*4),p=so(e,l,c,r-i*d*4),m=so(e,l+4,s,r+i*(1-d)*4),h=so(e,l+4,c,r+i*(1-d)*4),g=a>0?u+d<=1:u<=d,_=a>0?g?p-f:h-m:g?h-m:p-f,v=g?m-f:h-p;return{offset:g?f+u*_+d*v:h+(u-1)*_+(d-1)*v,side:_/(c-s),grade:v/4}}function lo(e,t,n=0){let r=Number(t)||0;if(e.world)return e.world.sample(r,n);let i=Math.max(0,Math.min(e.lengthM,r)),a=i/4,o=Math.min(e.samples.length-2,Math.floor(a)),s=o+1,c=Math.max(0,Math.min(1,a-o)),l=e.samples[o],u=e.samples[s],d=l.x+(u.x-l.x)*c,f=l.y+(u.y-l.y)*c,p=l.z+(u.z-l.z)*c-(r-i),m=l.yaw+(u.yaw-l.yaw)*c,h=l.pitch+(u.pitch-l.pitch)*c,g=l.curvature+(u.curvature-l.curvature)*c,_=l.slope+(u.slope-l.slope)*c,v=Math.abs(n),y=ir,b=!1;if(v>6.75)y=`SiO2`;else for(let t=0;t<e.puddles.length;t+=1){let i=e.puddles[t];if(r>=i.sStart&&r<=i.sEnd&&Math.abs(n-i.laneOffset)<=i.halfWidth){y=`H2O`,b=!0;break}}let x=Math.cos(m),S=Math.sin(m),C=ro(n),w=r===i?(u.y-l.y)/4:0,T=v>9.55?co(e,r,n,f,w):null,E=(w+(T?.grade||0))/(1-C*g),D=C===n?T?.side||0:((T?.side||0)-E*S)/x;return{s:r,x:d+x*C+(n-C),centerX:d,y:f+(T?.offset||0),z:p+S*C,centerZ:p,yaw:m,pitch:T?Math.atan(E):h,curvature:g,grade:E,cross:D,slope:T?E:_,rightX:x,rightZ:S,fwdX:Math.sin(m),fwdZ:-Math.cos(m),surfaceMatKey:y,frictionCoeff:lr[y],hasPuddle:b}}function uo(e,t){let n=t.bike;return e.world&&n.lastS===t.s&&n.lastLateral===t.lateral&&!t.crash?e.world.locate(n.worldX,n.worldZ):lo(e,t.s,t.lateral)}var fo=(e,t,n)=>Math.max(t,Math.min(n,e));function po(e,t,n,r,i=0){if(!n)return;let a=e.bike,o=a.heading+(t.arm>0?a.steer:0),s=Math.cos(o),c=Math.sin(o),l=Math.sin(a.heading),u=Math.cos(a.heading),d=t.arm*l+e.lateralVel*i,f=-t.arm*u-e.speedMs*i,p=e.lateralVel+t.arm*a.yawRate*u,m=-e.speedMs+t.arm*a.yawRate*l,h=1/0,g;for(let e of n){let n=e.x+e.vx*i-d,a=e.z+e.vz*i-f,o=n*s+a*c,l=a*s-n*c,u=e.y+e.vy*i-t.y,_=(e.vx-p)*s+(e.vz-m)*c,v=e.vy-t.speedY,y=(e.vz-m)*s-(e.vx-p)*c,b=fo(-(o*_+l*y+u*v)/(_*_+v*v+y*y+1e-8),0,r),x=Math.abs(o+b*_),S=e.r+.34;if(x>e.r+.085||u>.32+e.r)continue;let C=Math.hypot(o+b*_,u+b*v,l+b*y)-S;C>.018||C>=h||(h=C,g={pt:e,c:s,s:c,hx:o,hy:u,hz:l,u:_,v,a:y})}return g}function mo(e,t,n,r,i){if(n*n+r*r+i*i<1e-5)return;let{pt:a,c:o,s}=t;(e.contacts||=[]).push({pt:a,x:o*n-s*i,y:r,z:s*n+o*i})}function ho(e,t,n,r,i,a,o){if(!n)return;let{hx:s,hy:c,hz:l,pt:u,u:d,v:f,a:p,c:m,s:h}=n,g=Math.hypot(s,c,l)||1,_=s/g,v=c/g,y=l/g,b=-(_*d+v*f+y*p),x=g-u.r-.34;if(b<=0||x>b*r+.003)return;let S=b/(1/u.mass+v*v/t.mass+(1-v*v)/i);t.speedY-=v*S/t.mass,t.fy-=(m*_-h*y)*S/r,t.fx+=(h*_+m*y)*S/r;let C=(m*_-h*y)*S/u.mass,w=v*S/u.mass,T=(h*_+m*y)*S/u.mass;for(let e of a)e.slot===u.slot&&(e.x-=C*o,e.y-=w*o,e.z-=T*o,e.vx+=C,e.vy+=w,e.vz+=T);mo(e,n,_*S,v*S,y*S)}function go(e,t,n,r,i){let{a,c:o,s}=e,c=new Q(o*n-s*i,r,s*n+o*i);(a.pendingKick||=new Q).add(c),(a.pendingSpin||=new Q).add(new Q(t.ax,t.ay,t.az).cross(c))}function _o(e,t,n,r,i,a){let o=[[e,r,i],[r,t,a],[i,a,n]],s=[[1,0,0],[0,1,0],[0,0,1]];for(let e=0;e<14;e+=1)for(let e=0;e<3;e+=1)for(let t=e+1;t<3;t+=1){let n=o[e][t];if(Math.abs(n)<1e-12)continue;let r=(o[t][t]-o[e][e])/(2*n),i=r>=0?1/(r+Math.sqrt(1+r*r)):-1/(-r+Math.sqrt(1+r*r)),a=1/Math.sqrt(1+i*i),c=i*a,l=o[e][e],u=o[t][t];o[e][e]=l-i*n,o[t][t]=u+i*n,o[e][t]=0,o[t][e]=0;for(let n=0;n<3;n+=1){if(n===e||n===t)continue;let r=o[n][e],i=o[n][t];o[n][e]=a*r-c*i,o[e][n]=o[n][e],o[n][t]=c*r+a*i,o[t][n]=o[n][t]}for(let n=0;n<3;n+=1){let r=s[n][e],i=s[n][t];s[n][e]=a*r-c*i,s[n][t]=c*r+a*i}}s[0][0]*(s[1][1]*s[2][2]-s[1][2]*s[2][1])-s[0][1]*(s[1][0]*s[2][2]-s[1][2]*s[2][0])+s[0][2]*(s[1][0]*s[2][1]-s[1][1]*s[2][0])<0&&(s[0][2]=-s[0][2],s[1][2]=-s[1][2],s[2][2]=-s[2][2]);let c=s[0][0]+s[1][1]+s[2][2],l,u,d,f;if(c>0){let e=Math.sqrt(c+1)*2;f=.25*e,l=(s[2][1]-s[1][2])/e,u=(s[0][2]-s[2][0])/e,d=(s[1][0]-s[0][1])/e}else if(s[0][0]>s[1][1]&&s[0][0]>s[2][2]){let e=Math.sqrt(1+s[0][0]-s[1][1]-s[2][2])*2;f=(s[2][1]-s[1][2])/e,l=.25*e,u=(s[0][1]+s[1][0])/e,d=(s[0][2]+s[2][0])/e}else if(s[1][1]>s[2][2]){let e=Math.sqrt(1+s[1][1]-s[0][0]-s[2][2])*2;f=(s[0][2]-s[2][0])/e,l=(s[0][1]+s[1][0])/e,u=.25*e,d=(s[1][2]+s[2][1])/e}else{let e=Math.sqrt(1+s[2][2]-s[0][0]-s[1][1])*2;f=(s[1][0]-s[0][1])/e,l=(s[0][2]+s[2][0])/e,u=(s[1][2]+s[2][1])/e,d=.25*e}let p=Math.hypot(l,u,d,f)||1;return{moments:[Math.max(1e-8,o[0][0]),Math.max(1e-8,o[1][1]),Math.max(1e-8,o[2][2])],R:s,quat:[l/p,u/p,d/p,f/p]}}function es(e,t){return[e[3]*t[0]+t[3]*e[0]+(e[1]*t[2]-e[2]*t[1]),e[3]*t[1]+t[3]*e[1]+(e[2]*t[0]-e[0]*t[2]),e[3]*t[2]+t[3]*e[2]+(e[0]*t[1]-e[1]*t[0]),e[3]*t[3]-(e[0]*t[0]+e[1]*t[1]+e[2]*t[2])]}function ts(e,t){let n=2*(e[1]*t[2]-e[2]*t[1]),r=2*(e[2]*t[0]-e[0]*t[2]),i=2*(e[0]*t[1]-e[1]*t[0]);return[t[0]+e[3]*n+(e[1]*i-e[2]*r),t[1]+e[3]*r+(e[2]*n-e[0]*i),t[2]+e[3]*i+(e[0]*r-e[1]*n)]}function ns(e=[]){let t=e.length,n=0;for(let t of e)n+=t.particles?.length||0;let r=new Float32Array(Math.max(1,t)*24),i=new Float32Array(Math.max(1,n)*4),a=new Float32Array(Math.max(1,n)*4),o=new Float32Array(Math.max(1,n)*8),s=0,c=.05;for(let n=0;n<t;n+=1){let t=e[n],l=t.particles||[],u=s,d=l.length,f=t.isStatic===!0||Number(t.mass)===0,p=0,m=0,h=0,g=0;for(let e of l){let t=Math.max(1e-8,Number(e.mass??1));p+=t,m+=t*(Number(e.localPos?.[0])||0),h+=t*(Number(e.localPos?.[1])||0),g+=t*(Number(e.localPos?.[2])||0)}p>0&&(m/=p,h/=p,g/=p);let _=Number(t.mass)>0?Number(t.mass)/Math.max(1e-12,p):1,v=f?0:p*_,y=0,b=0,x=0,S=0,C=0,w=0,T=0,E=[];for(let e of l){let n=Math.max(1e-8,Number(e.mass??1))*_,r=Math.max(1e-4,Number(e.radius??.25));r>c&&(c=r);let i=(Number(e.localPos?.[0])||0)-m,a=(Number(e.localPos?.[1])||0)-h,o=(Number(e.localPos?.[2])||0)-g,s=.4*n*r*r;y+=n*(a*a+o*o)+s,b+=n*(i*i+o*o)+s,x+=n*(i*i+a*a)+s,S-=n*i*a,C-=n*i*o,w-=n*a*o,T=Math.max(T,Math.hypot(i,a,o)+r),E.push({rx:i,ry:a,rz:o,r,m:n,cohesion:Number(e.cohesion??t.cohesion??0),matId:Number(e.materialId??t.materialId??0)})}let D=_o(y,b,x,S,C,w),O=t.quaternion||[0,0,0,1],k=Math.hypot(...O)||1,A=O.map(e=>e/k),j=es(A,D.quat),M=Math.hypot(...j)||1,N=j.map(e=>e/M),P=ts(A,[m,h,g]),F=[(Number(t.position?.[0])||0)+P[0],(Number(t.position?.[1])||0)+P[1],(Number(t.position?.[2])||0)+P[2]],I=[Number(t.velocity?.[0])||0,Number(t.velocity?.[1])||0,Number(t.velocity?.[2])||0],L=[Number(t.angularVelocity?.[0])||0,Number(t.angularVelocity?.[1])||0,Number(t.angularVelocity?.[2])||0],R=ts([-N[0],-N[1],-N[2],N[3]],L),z=[D.moments[0]*R[0],D.moments[1]*R[1],D.moments[2]*R[2]],B=f?[0,0,0]:ts(N,z),V=n*24;r[V+0]=F[0],r[V+1]=F[1],r[V+2]=F[2],r[V+3]=v,r[V+4]=N[0],r[V+5]=N[1],r[V+6]=N[2],r[V+7]=N[3],r[V+8]=v*I[0],r[V+9]=v*I[1],r[V+10]=v*I[2],r[V+11]=Number(t.linearDrag??0),r[V+12]=B[0],r[V+13]=B[1],r[V+14]=B[2],r[V+15]=Number(t.angularDrag??0),r[V+16]=D.moments[0],r[V+17]=D.moments[1],r[V+18]=D.moments[2],r[V+19]=T,r[V+20]=Number(t.materialId??0),r[V+21]=Number(t.flags??0),r[V+22]=u,r[V+23]=d;let H=[-D.quat[0],-D.quat[1],-D.quat[2],D.quat[3]];for(let e of E){let t=ts(H,[e.rx,e.ry,e.rz]),r=s*4;i[r+0]=t[0],i[r+1]=t[1],i[r+2]=t[2],i[r+3]=e.r,a[r+0]=n,a[r+1]=e.m,a[r+2]=e.matId,a[r+3]=e.cohesion;let c=ts(N,t),l=s*8;o[l+0]=F[0]+c[0],o[l+1]=F[1]+c[1],o[l+2]=F[2]+c[2],o[l+3]=e.r,o[l+4]=I[0]+(L[1]*c[2]-L[2]*c[1]),o[l+5]=I[1]+(L[2]*c[0]-L[0]*c[2]),o[l+6]=I[2]+(L[0]*c[1]-L[1]*c[0]),o[l+7]=n,s+=1}}return Object.freeze({bodyCount:t,particleCount:n,maxParticleRadius:c,bodiesBufData:r,localPosBufData:i,localMetaBufData:a,worldParticlesInit:o})}Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,VERTEX:32,UNIFORM:64,STORAGE:128}),Object.freeze({id:`particle-rigid-dynamics`,lawNodeId:`law:particle-rigid-dynamics`,orderConstraint:`after:scale-atlas-multipole-gravity`,adapterMode:n.SOLID_PROXY,spatialAuthority:ee.CANONICAL_SS_EPOCH,reads:Object.freeze([`solid-rigid-frames`,`solid-local-particles`,`solid-external-wrench`,`canonical-ss-epoch`]),writes:Object.freeze([`solid-rigid-frames`,`solid-world-particles`]),accumulates:Object.freeze([`solid-wrench-accumulators`,`solid-rigid-telemetry`]),pairedVolumeState:Object.freeze({v0Lane:`solid-local-particles.radius`,jLane:`solid-rigid-frames.quat`}),conservedQuantities:Object.freeze([`mass`,`linear-momentum`,`angular-momentum`]),validityDomain:Object.freeze({requiresNonDegenerateInertia:!0,maxCflDisplacementRadii:.5}),fallbackPolicy:t.EXACT_SUBSTEP,scaleRangeM:Object.freeze([.001,1e8]),fundamentalLaws:Object.freeze([`rigid-body-se3-dlm-symplectic`,`hertz-mindlin-jkr-cohesive-contact`,`coulomb-friction-rolling-resistance`,`mutual-gravitational-coupling`])}),`${r({bufferName:`ss_dir`})}`;var rs=Object.freeze({street:{name:`Kestrel 750`,type:`Standard`,color:0xff840b,mass:164,torque:131,redline:1340,final:1,area:.402,front:.78,rear:.74,height:.54,spring:29600,damping:1940,travel:.093,trail:.105,section:1,tread:.0055,block:.018,gravel:1,brake:1040},cruiser:{name:`Longspur 1600`,type:`Cruiser`,color:0x9c2632,mass:277,torque:162,redline:706,final:.74,area:.61,front:.97,rear:.78,height:.44,spring:43700,damping:2830,travel:.063,trail:.157,section:1.47,tread:.005,block:.021,gravel:.76,brake:1120},sport:{name:`Vector RR`,type:`Sport`,color:0xe13036,mass:182,torque:156,redline:1580,final:1.06,area:.293,front:.7,rear:.75,height:.55,spring:41400,damping:2470,travel:.077,trail:.092,section:.89,tread:.0047,block:.012,gravel:.66,brake:1420},tour:{name:`Atlas 1300`,type:`Touring`,color:3958945,mass:334,torque:154,redline:970,final:.9,area:.71,front:.86,rear:.82,height:.55,spring:48900,damping:3410,travel:.112,trail:.128,section:1.7,tread:.006,block:.022,gravel:.85,brake:1370},adventure:{name:`Ridgeline 900`,type:`Adventure`,color:0xcaa959,mass:202,torque:107,redline:1080,final:1.13,area:.59,front:.83,rear:.73,height:.66,spring:22e3,damping:2140,travel:.174,trail:.114,section:1.36,tread:.008,block:.03,gravel:1.48,brake:1070},dirt:{name:`Lynx 450`,type:`Dirt`,color:3258744,mass:111,torque:58,redline:1230,final:1.58,area:.57,front:.79,rear:.69,height:.74,spring:13800,damping:1390,travel:.225,trail:.089,section:.91,tread:.011,block:.052,gravel:1.8,brake:590}});function is(e){return rs[e?.model]??rs.street}var as=(e,t)=>e.redline*(t?1.06:1),os=(e,t=!1)=>Math.round(2*as(e,t)*.34/(5.85*e.final))/2,ss=9.81,cs=.34,ls=[14.5,11.4,9.2,7.7,6.65,5.85],us=(e,t,n)=>Math.max(t,Math.min(e,n)),ds=(e,t,n,r,i)=>({localPos:[e,t,n],radius:r,mass:i}),fs=Array.from({length:16},(e,t)=>ds(0,.262*Math.cos(t*Math.PI/8),.262*Math.sin(t*Math.PI/8),.078,1)),ps=[-1,1].flatMap(e=>[-1,1].flatMap(t=>[-1,1].map(n=>ds(e*.118,t*.128,n*.284,.122,1))));function ms(e,t){let{bodiesBufData:n}=ns([{particles:e,mass:t}]),[r,i,a,o]=n.slice(4,8),s=(e,t,r)=>e*e*n[16]+t*t*n[17]+r*r*n[18];return[s(1-2*(i*i+a*a),2*(r*i-a*o),2*(r*a+i*o)),s(2*(r*i+a*o),1-2*(r*r+a*a),2*(i*a-r*o)),s(2*(r*a-i*o),2*(i*a+r*o),1-2*(r*r+i*i))]}var hs=ms(fs,1)[0];function gs(e,t,n=0,r=e.front){let i=cn(t),a=i.reduce((e,t)=>e+an[t].mass,0),o=i.map(e=>an[e]).filter(e=>!(n&e.bit)),s=un(n),c=n&an.tail.bit?an.tail.mass:0,[l,u,d]=ms([...ps.map(t=>({...t,mass:(e.mass-59-a-c)/8})),...o.map(({center:[t,n,r],mass:i})=>ds(t,n-e.height,r,.21,i)),ds(0,1.06-e.height,.06,.35,74),ds(0,cs-e.height,-r,cs,18),ds(0,cs-e.height,e.rear,cs,22),ds(0,0,-.54,.16,19)],e.mass+74-s);return{pitch:l,yaw:u,roll:d}}var _s=new Map(Object.entries(rs).map(([e,t])=>[t,gs(t,e)])),ec=new Map;function tc(e,t){let n=e.damage.lost;if(e.front.arm!==t.front)return(e.inertia?.mask!==n||e.inertia.arm!==e.front.arm)&&(e.inertia={mask:n,arm:e.front.arm,...gs(t,e.model,n,e.front.arm)}),e.inertia;if(!n)return _s.get(t);let r=e.model+n;return ec.has(r)||ec.set(r,gs(t,e.model,n)),ec.get(r)}function nc(e){let{yaw:t,roll:n}=_s.get(e);return(t+n)/2}function rc(e,t,n,r){return{arm:e,mass:t,spring:n,damper:r,inertia:t*hs,omega:0,angle:0,travel:0,load:0,speedY:0,y:0,slip:0,force:0,corner:0}}function ic(e=`street`,t={lost:0,fork:0,frame:0,engine:0,frontLost:!1,rearLost:!1}){let n=is({model:e});return{model:e,leanX:0,leanY:0,front:rc(n.front-.24*t.fork,15,n.spring,n.damping),rear:rc(-n.rear,19,n.spring*1.19,n.damping*1.13),crank:150,gear:1,shift:0,torque:0,clutch:0,steer:0,heading:0,yawRate:0,pitchRate:0,rollRate:0,pitch:0,heave:0,vy:0,ready:!1,damage:t}}function ac(e,t){for(let n of e){let e=n.bike;if(e.ready)continue;n.speedMs=t,e.front.omega=e.rear.omega=t/cs;let r=is(e);e.gear=ls.findIndex(t=>t*r.final*e.rear.omega<r.redline*.79)+1||ls.length,e.crank=Math.max(150,e.rear.omega*ls[e.gear-1]*r.final)}}function oc(e){return{gear:e.gear,rpm:Math.round(e.crank*30/Math.PI),rpmPct:Math.min(100,Math.round(e.crank*100/is(e).redline))}}function sc(e,t,n,r,i,a){let o=e.rear,s=is(e);e.shift=Math.max(0,e.shift-i),e.shift||(e.gear<6&&o.omega*ls[e.gear-1]*s.final>.89*s.redline?(e.gear++,e.shift=.085):e.gear>1&&o.omega*ls[e.gear-1]*s.final<.45*s.redline&&(e.gear--,e.shift=.07));let c=ls[e.gear-1]*s.final,l=e.shift||e.crank>as(s,r>1)?0:t,u=r*(1-.62*e.damage.engine)*s.torque*(.68+.32*Math.sin(Math.PI*e.crank/s.redline)),d=us((156-e.crank)*1.4,0,85);e.torque=l*(u+n)+d-6-.012*e.crank;let f=.095*s.torque/131;e.crank+=e.torque*i/f;let p=e.crank-c*o.omega,m=e.shift||a?0:us((e.crank-150)*.66,0,182);return e.clutch=us(p/(i*(1/f+c*c/o.inertia)),-m,m),e.crank-=e.clutch*i/f,e.clutch*c*.955}function cc(e,t,n,r,i,a){let o=tc(t,is(t)).pitch,s=(e.arm>0?-t.rear.arm:t.front.arm)/(t.front.arm-t.rear.arm)*r*ss,c=e.y-(t.heave+e.arm*Math.sin(t.pitch)+cs),l=e.speedY-t.vy-e.arm*t.pitchRate*Math.cos(t.pitch),u=s+e.spring*c+e.damper*l;if(e.travel=c,a){let a=e.spring,s=e.damper+a*i,c=1/r+(e.arm*Math.cos(t.pitch))**2/o,d=(u+a*i*l)/(1+s*i*(c+1/e.mass)),f=n.slope*t.forward+n.cross*t.side+(n.y+cs-e.y)/i,p=(u+a*i*l+s*(f-e.speedY+ss*i))/(1+s*i*c);return e.springForce=Math.max(d,p),e.springForce}let d=n.y+cs-e.y+(s+e.mass*ss)/195e3,f=n.slope*t.forward+n.cross*t.side-e.speedY;return e.load=d>0?Math.max(0,d*195e3+870*f):0,e.speedY+=((e.load-u)/e.mass-ss)*i,e.y+=e.speedY*i,u}function lc(e,t,n,r,i){let a=e.arm*Math.cos(t.pitch),o=e.y-t.heave-e.arm*Math.sin(t.pitch)-cs,s=i*(e.arm>0?1-.65*t.damage.fork:1),c=o-us(o,-i*.56,s);if(e.travel=o,!c)return 0;let l=c>0&&e.load>1?0:1/e.mass,u=1/(1/n+a*a/r+l),d=u*c;t.heave+=d/n,t.pitch+=d*a/r,e.y-=d*l,e.travel-=c;let f=e.speedY-t.vy-a*t.pitchRate;if(f*c<=0)return 0;let p=u*f;return t.vy+=p/n,t.pitchRate+=a*p/r,e.speedY-=p*l,Math.abs(p)}function uc(e,t,n,r,i,a,o,s,c,l,u){let d=Math.cos(r),f=Math.sin(r),p=t*d+n*f,m=n*d-t*f+i*e.arm,h=e.omega+a*l/e.inertia,g=Math.sign(h)*Math.max(0,Math.abs(h)-o*l/e.inertia),_=cs*g-p,v=Math.max(2.5,Math.abs(p)),y=e.load*s,b=_/(l*(1/c+cs*cs/e.inertia)+v/Math.max(1,23*y)),x=-m/(l*(1/c+e.arm*e.arm/u)+v/Math.max(1,14*y)),S=Math.min(1,y/Math.max(.001,Math.hypot(b,x)));return e.force=b*S,e.corner=x*S,e.omega=g-e.force*cs*l/e.inertia,e.angle=(e.angle+e.omega*l)%(2*Math.PI),e.slip=(cs*e.omega-p)/v,e.fx=e.force*d-e.corner*f,e.fy=e.force*f+e.corner*d,Math.abs(e.force*(cs*e.omega-p))+Math.abs(e.corner*m)}function dc(e,t,n,r){let i=n.arm*Math.cos(t.bike.heading),a=n.arm*Math.sin(t.bike.heading);return e.world?e.world.patch(r.x+i*r.fwdX+a*r.rightX,r.z+i*r.fwdZ+a*r.rightZ,r):lo(e,t.s+io(r,t.lateral,i,a),t.lateral+ao(r,t.lateral,a))}function fc(e,t,n,r,i,a,o){let s=pc(e,t,n,r,i,a,o);function c(e){let t=s.next(e);return t.done?t.value:t.value.then(c)}return c()}function*pc(e,t,n,r,i,a,o){let s=e.bike,c=s.front,l=s.rear;e.contacts=null;let u=is(s),{pitch:d,yaw:f,roll:p}=tc(s,u),m=i.mass(e),h=m-c.mass-l.mass,g=us(n.brake||0,0,1),_=us(n.throttle||0,0,1),v=g>0&&_>0,y=v?0:g*u.brake*.45,b=us(n.steer||0,-1,1),x=Math.ceil(r*(o?60:300)),S=r/x,C=uo(t,e),w=()=>Math.atan(C.slope*Math.cos(s.heading)+C.cross*Math.sin(s.heading));if(!s.ready||Math.abs(e.s-s.lastS)>3||Math.abs(e.yAir-s.lastAir)>.2){!s.ready&&e.speedMs>0&&ac([e],e.speedMs),s.heave=C.y+e.yAir,s.pitch=w(),s.vy=e.yAir?e.vyAir:C.slope*e.speedMs+C.cross*e.lateralVel;for(let n of[c,l])n.y=dc(t,e,n,C).y+cs+e.yAir,n.speedY=s.vy,n.omega=(e.speedMs*Math.cos(s.heading)+e.lateralVel*Math.sin(s.heading))/cs,n.load=e.yAir>0?0:ss*m/2;s.ready=!0}e.braking=g>0,e.brakePressure=g,e.hasPuddle=C.hasPuddle,e.surfaceMatKey=C.surfaceMatKey;let T=e.ownedUpgrades.has(`exhaust`)?1.13:1,E=a*.0011*(e.ownedUpgrades.has(`nitro`)?1.25:1)/1e3;s.stopImpulse=lc(c,s,h,d,u.travel)+lc(l,s,h,d,u.travel);let D=0;for(let r=0;r<x;r++){let a=e.speedMs,x=e.lateralVel;s.forward=a,s.side=x;let w=Math.hypot(a,x);s.leanX+=us((n.leanX||0)-s.leanX,-5*S,5*S),s.leanY+=us((n.leanY||0)-s.leanY,-4*S,4*S);let O=Math.sin(s.heading),k=Math.cos(s.heading),A=dc(t,e,c,C),j=dc(t,e,l,C),M=cc(c,s,A,h,S,o),N=cc(l,s,j,h,S,o),P=c.load+l.load>0,F=n.nitro&&!g&&e.nitro>.1&&l.load>0;e.nitroActive=!!F,e.nitro=us(e.nitro+(F?-28:3.2)*S,0,e.maxNitro);let I=i.tireGrip(e,A,n.airTempK,0,g,!!o),L=i.tireGrip(e,j,n.airTempK,0,g,!!o),R=(x*k-a*O+s.yawRate*l.arm)/Math.max(4,w),z=l.load>1?Math.min(1,Math.max(Math.abs(l.corner)/(l.load*L),20*Math.abs(R))):0,B=v?1:Math.sqrt(1-z*z),V=o?Math.max(0,l.force)*S/l.mass/Math.max(2.5,w):0;s.driveSlip=l.slip-V;let H=v?1:us(1-7*(s.driveSlip-.045),0,1),U=sc(s,B*(F?1:_)*H,F?E:0,T,S,g>0&&!v),ee=Math.atan2(x*k-a*O,Math.max(3,a*k+x*O)),te=o?1.95*ee-3.8*s.yawRate/(w+3):1.12*ee-1.7*s.yawRate/(w+3),ne=c.load*A.frictionCoeff*(1/c.mass+cs*cs/c.inertia)/60,re=o?2.16*Math.atan2(ne,Math.max(4,w)):Math.atan((c.arm-l.arm)*4/(16+w*w))+.065*(n.barTravel||1),ie=n.countersteer?us((w-4)/6,0,1):0,ae=u.trail/.105,oe=o?-(2.25*e.rollRad+.64*s.rollRate)*ae:-(4.4*e.rollRad+1.4*s.rollRate)*Math.sqrt(ae)*.46/Math.max(.3,I),W=(1-ie)*(b+.34*s.leanX)+ie*(.7*b+oe),se=s.steer,G=us(W*re+te+s.damage.fork*.002,-.55,.55),K=.63/u.trail;s.steer+=us((G-s.steer)*52*Math.min(1.08,.105/u.trail),-K,K)*S;let q=0;if(o){for(let e of[c,l]){let t=e===c?0:U,n=e.omega+t*S/e.inertia,r=e===c?g*u.brake:y,i=Math.max(0,a*k+x*O)/cs,o=Math.min(1,Math.abs(x*k-a*O)*.65+Math.abs(b)),s=(n-i*(1-.09*(1-.82*o)))*e.inertia/S,l=Math.max(0,e.load)*(e===c?I:L)*cs,d=i<14||!P?r:us(s+l*(.93-.56*o),0,r);e.omega=Math.sign(n)*Math.max(0,Math.abs(n)-d*S/e.inertia)}let r=n.obstacles&&[c,l].map(t=>po(e,t,n.obstacles,S)),i=yield o.advance(t,e,S,[A,j],r);for(let[e,t]of[c,l].entries())Object.assign(t,i[e]),t.angle=(t.angle+t.omega*S)%(2*Math.PI),q+=Math.abs(t.force*t.slip*Math.max(2.5,w));P=c.load+l.load>1}else if(q=uc(c,a,x,s.heading+s.steer,s.yawRate,0,g*u.brake,I,m,S,f),q+=uc(l,a,x,s.heading,s.yawRate,U,y,L,m,S,f),n.obstacles)for(let t of[c,l])ho(e,t,po(e,t,n.obstacles,S,r*S),S,m,n.obstacles,r*S);i.coolTires(e,C,n.airTempK,q,S),e.frictionCoeff=P?(I*c.load+L*l.load)/(c.load+l.load):0;let J=c.fx+l.fx,ce=c.fy+l.fy,Y=.612*u.area*(1-.14*s.leanY)*w*w+(!o&&P?.014*(c.load+l.load):0),X=Math.min(1,Y*S/(m*Math.max(.01,w))),Z=o?0:c.load*A.slope+l.load*j.slope,le=o?0:c.load*A.cross+l.load*j.cross,ue=a*(1-X)+S*(J-Z)/m,de=x*(1-X)+S*(ce-le)/m,fe=c.arm*(c.fy*k-c.fx*O)+l.arm*(l.fy*k-l.fx*O);s.yawRate+=fe*S/f,s.vy+=((M+N)/h-ss)*S,s.heave+=s.vy*S;let pe=M+N,me=u.height-.075*s.leanY,he=34.04*s.leanY/h,ge=(J*k+ce*O)*me,_e=me*Math.sin(s.pitch)-he*Math.cos(s.pitch),et=(M*c.arm+N*l.arm)*Math.cos(s.pitch);s.pitchRate+=S*(et+ge+pe*_e)/d,s.pitch+=s.pitchRate*S;for(let e=0;e<3;e++){let e=lc(c,s,h,d,u.travel),t=lc(l,s,h,d,u.travel);if(s.stopImpulse+=e+t,!e&&!t)break}let tt=ce*k-J*O,nt=-Math.atan2(tt,m*ss)-Math.atan2(23.68*s.leanX,m*me),Q=(m*ss*Math.sin(e.rollRad)+tt*Math.cos(e.rollRad))*me,rt=us((nt-e.rollRad)*7300-s.rollRate*1260,-7.5*m,7.5*m),it=c.inertia*c.omega,at=(it+l.inertia*l.omega)*s.yawRate+it*(s.steer-se)/S,ot=-74*ss*.32*s.leanX*Math.cos(e.rollRad),st=(1-ie)*rt+ie*(at+ot-92*s.rollRate),ct;P&&(s.rollRate+=(Q+st)*S/(p+m*me*me)),e.rollRad+=s.rollRate*S,t.world?(s.worldX=C.x+(ue*C.fwdX+de*C.rightX)*S,s.worldZ=C.z+(ue*C.fwdZ+de*C.rightZ)*S,ct=t.world.locate(s.worldX,s.worldZ),e.s=ct.s,e.lateral=s.lastLateral=ct.lateral):(e.s+=io(C,e.lateral,ue,de)*S,e.lateral+=ao(C,e.lateral,de)*S,ct=lo(t,e.s,e.lateral)),s.path=(s.path||0)+Math.hypot(ue,de)*S;let lt=ct.yaw-C.yaw;s.heading+=s.yawRate*S-lt,e.speedMs=ue*Math.cos(lt)+de*Math.sin(lt),e.lateralVel=de*Math.cos(lt)-ue*Math.sin(lt),P&&e.yAir>0&&(D=Math.max(D,ue*C.slope+de*C.cross-s.vy)),e.yAir=P?0:Math.max(0,s.heave-ct.y),e.vyAir=s.vy,C=ct}return s.lastS=e.s,s.lastAir=e.yAir,e.pitchRad=s.pitch-w(),D}function mc(e,t){let n=Number(e[t])||0,r=-(Number(e[t+1])||0),i=Math.hypot(n,r);if(i<=.12)return[0,0];let a=Math.min(1,(i-.12)/.88)/i;return[n*a,r*a]}function hc(e){let t;for(let n of e){if(!n||n.connected===!1||n.mapping!==`standard`)continue;let[e,r]=mc(n.axes,0),[i,a]=mc(n.axes,2),o=e=>n.buttons[e]?.pressed||n.buttons[e]?.value>.5,s=e=>Math.max(0,((n.buttons[e]?.value??+o(e))-.04)/.96),c={index:n.index,steer:e,leanX:i,leanY:a,throttle:Math.max(r,s(7)),brake:Math.max(-r,s(6)),strike:o(0),kick:o(1),boost:o(2),view:o(3),visor:o(5),menu:o(9),next:o(15)||o(13),previous:o(14)||o(12)};if(Object.keys(c).some(e=>e!==`index`&&c[e]))return c;t??=c}return t}var gc=Object.freeze({Gear:10,Torus:11,GripperJaw:12,Crucible:13,Beam:14,Arch:15}),_c=Object.freeze({ERR_CAPACITY:1,ERR_INTERPENETRATION:2,ERR_NONFINITE:4}),el={MAP_READ:1,COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128};function tl({bodyCount:e,maxPairs:t,activeColor:n,numColors:r,dt:i,dHat:a,kappa:o,restitution:s,muFriction:c,broadMargin:l,totalCandidatePairs:u}){let d=new ArrayBuffer(48),f=new Uint32Array(d),p=new Float32Array(d);return f[0]=e>>>0,f[1]=t>>>0,f[2]=n>>>0,f[3]=r>>>0,p[4]=i,p[5]=a,p[6]=o,p[7]=s,p[8]=c,p[9]=l,f[10]=u>>>0,f[11]=0,new Uint8Array(d)}function nl(e,{bodyCount:t,maxPairs:n=Math.max(1,t*(t-1)>>1),wgslSource:r}={}){if(!e)throw TypeError(`[ulg2-ipc] GPUDevice required`);if(typeof r!=`string`||!r.length)throw TypeError(`[ulg2-ipc] Eshkol-emitted wgslSource required`);if(r.includes(`atomicCompareExchangeWeak`))throw Error(`[ulg2-ipc] Forbidden atomicCompareExchangeWeak CAS spin loop detected`);if(r.includes(`@workgroup_size(1)`))throw Error(`[ulg2-ipc] Forbidden @workgroup_size(1) kernel detected`);if(!Number.isInteger(t)||t<2)throw RangeError(`[ulg2-ipc] bodyCount >= 2 required`);let i=x(e),a=function(e){let t=`// === MODULE: `,n=e.indexOf(t);if(n<0)throw Error(`[ulg2-ipc] Emitted WGSL missing module markers`);let r=e.slice(0,n),i=e.slice(n).split(t).filter(Boolean),a=Object.create(null);for(let e of i){let t=e.indexOf(`
`),n=e.slice(0,t).replace(/\s*===\s*$/,``).trim();a[n]=`${r}
${e.slice(t+1)}`}return a}(r),o=[],s=el.STORAGE|el.COPY_SRC|el.COPY_DST,c=el.UNIFORM|el.COPY_DST,l=(e,t,n)=>{let r=i.ulg_gpu_arena_alloc(e,t,n);return o.push(r),r},u=t&1?t:t-1,d=t*(t-1)/2,f=i.ulg_gpu_pipeline_compile(a.ipc_broadphase,`ipc_clear_error_flags`),p=i.ulg_gpu_pipeline_compile(a.ipc_broadphase,`ipc_clear_step_counters`),m=i.ulg_gpu_pipeline_compile(a.ipc_broadphase,`ipc_detect_pairs`),h=i.ulg_gpu_pipeline_compile(a.ipc_broadphase,`ipc_finalize_pairs`),g=i.ulg_gpu_pipeline_compile(a.ipc_colored_solve,`ipc_colored_gs_pass`),_=i.ulg_gpu_pipeline_compile(a.ipc_colored_solve,`ipc_integrate_bodies`),v=i.ulg_gpu_pipeline_compile(a.ipc_csr_gather,`ipc_csr_barrier_gather`),y=t*64,b=l(y,s,`ipc-bodies`),S=l(y,s,`ipc-bodies-alt`),C=l(Math.max(1,n)*16,s,`ipc-pairs`),w=l(16,s,`ipc-status`),T=l(y,el.MAP_READ|el.COPY_DST,`ipc-bodies-read`),E=l(16,el.MAP_READ|el.COPY_DST,`ipc-status-read`),D=[],O=[];for(let e=0;e<u;e++){let t=l(48,c,`ipc-color-u-${e}`);D.push(t),O.push(i.ulg_gpu_bind_group_create(g,[[0,t],[1,b],[2,C],[3,w]]))}let k=D[0],A=i.ulg_gpu_bind_group_create(f,[[3,w]]),j=i.ulg_gpu_bind_group_create(p,[[3,w]]),M=i.ulg_gpu_bind_group_create(m,[[0,k],[1,b],[2,C],[3,w]]),N=i.ulg_gpu_bind_group_create(h,[[0,k],[3,w]]),P=i.ulg_gpu_bind_group_create(_,[[0,k],[1,b]]),F=null,I=0,L=null,R=0,z=null;return{bodyCount:t,maxPairs:n,numColors:u,hasCasSpinLoop:!1,writeBodies:function(e){if(e.length!==t*16)throw RangeError(`[ulg2-ipc] Expected ${t*16} floats, got ${e.length}`);i.ulg_gpu_arena_write(b,e)},stepSubsteps:function({numSubsteps:e=1,dt:r=.002,dHat:a=.04,kappa:o=2e3,restitution:s=.85,muFriction:c=.35,broadMargin:l=.02}={}){for(let e=0;e<u;e++)i.ulg_gpu_arena_write(D[e],tl({bodyCount:t,maxPairs:n,activeColor:e,numColors:u,dt:r,dHat:a,kappa:o,restitution:s,muFriction:c,broadMargin:l,totalCandidatePairs:d}));let v=Math.max(1,Math.ceil(t/8)),y=Math.max(1,Math.ceil(n/64)),b=Math.max(1,Math.ceil(t/64)),x=i.ulg_gpu_encoder_begin(`ipc-step`),S=[[f,A,1,1,1]];for(let t=0;t<e;t++){t>0&&S.push([p,j,1,1,1]),S.push([m,M,v,v,1]),S.push([h,N,1,1,1]);for(let e=0;e<u;e++)S.push([g,O[e],y,1,1]);S.push([_,P,b,1,1])}i.ulg_gpu_dispatch_pass(x,S,`ipc-colored-gs-substeps`),i.ulg_gpu_submit(x)},runCsrGatherPass:async function({csrOffsets:r,csrNeighbors:a,dt:o=.002,dHat:c=.04,kappa:l=2e3}){let f=Math.max(16,Math.ceil(r.byteLength/16)*16),p=Math.max(16,Math.ceil(a.byteLength/16)*16);if(!F||f>I||!L||p>R){if((F||L)&&await e.queue.onSubmittedWorkDone(),!F||f>I){try{F?.destroy()}catch{}I=f,F=e.createBuffer({label:`ipc-csr-off`,size:I,usage:s})}if(!L||p>R){try{L?.destroy()}catch{}R=p,L=e.createBuffer({label:`ipc-csr-nb`,size:R,usage:s})}z=e.createBindGroup({layout:i.ulg_gpu_pipeline_get(v).getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:i.ulg_gpu_arena_get(k)}},{binding:1,resource:{buffer:i.ulg_gpu_arena_get(b)}},{binding:2,resource:{buffer:i.ulg_gpu_arena_get(S)}},{binding:3,resource:{buffer:F}},{binding:4,resource:{buffer:L}}]})}e.queue.writeBuffer(F,0,r),e.queue.writeBuffer(L,0,a),i.ulg_gpu_arena_write(k,tl({bodyCount:t,maxPairs:n,activeColor:0,numColors:u,dt:o,dHat:c,kappa:l,restitution:0,muFriction:0,broadMargin:0,totalCandidatePairs:d}));let m=e.createCommandEncoder({label:`ipc-csr-gather`}),h=m.beginComputePass({label:`ipc-csr-gather-pass`});h.setPipeline(i.ulg_gpu_pipeline_get(v)),h.setBindGroup(0,z),h.dispatchWorkgroups(Math.ceil(t/64),1,1),h.end(),m.copyBufferToBuffer(i.ulg_gpu_arena_get(S),0,i.ulg_gpu_arena_get(b),0,y),e.queue.submit([m.finish()])},readState:async function(){let n=e.createCommandEncoder();n.copyBufferToBuffer(i.ulg_gpu_arena_get(b),0,i.ulg_gpu_arena_get(T),0,y),n.copyBufferToBuffer(i.ulg_gpu_arena_get(w),0,i.ulg_gpu_arena_get(E),0,16),e.queue.submit([n.finish()]);let r=i.ulg_gpu_arena_get(T),a=i.ulg_gpu_arena_get(E);await Promise.all([r.mapAsync(GPUMapMode.READ),a.mapAsync(GPUMapMode.READ)]);let o=new Float32Array(r.getMappedRange().slice(0)),s=new Uint32Array(a.getMappedRange().slice(0));return r.unmap(),a.unmap(),{bodies:o,status:{errorMask:s[0],errCapacity:(s[0]&_c.ERR_CAPACITY)!==0,errInterpenetration:(s[0]&_c.ERR_INTERPENETRATION)!==0,rawPairCount:s[1],activePairCount:s[2],impulseCount:s[3]},invariants:function(e,t){let n=0,r=0,i=0,a=0,o=0,s=0,c=0,l=1/0;for(let u=0;u<t;u++){let d=u*16,f=e[d+0],p=e[d+1],m=e[d+2],h=e[d+3],g=e[d+4],_=e[d+5],v=e[d+6],y=e[d+7],b=e[d+8],x=e[d+9],S=e[d+10],C=e[d+11];if(y>0){let t=e[d+15]>0?e[d+15]:1/y,l=C>0?1/C:0,u=t*g,h=t*_,w=t*v;n+=u,r+=h,i+=w,a+=p*w-m*h+l*b,o+=m*u-f*w+l*x,s+=f*h-p*u+l*S,c+=.5*t*(g*g+_*_+v*v)+.5*l*(b*b+x*x+S*S)}for(let n=u+1;n<t;n++){let t=n*16,r=f-e[t+0],i=p-e[t+1],a=m-e[t+2],o=Math.hypot(r,i,a)-(h+e[t+3]);o<l&&(l=o)}}return{P:[n,r,i],L:[a,o,s],ke:c,dMin:l}}(o,t)}},destroy(){try{F?.destroy()}catch{}try{L?.destroy()}catch{}F=null,L=null,z=null,i.ulg_gpu_destroy_owned(o)}}}var rl=Object.freeze({id:`ipc-ppf-contact-zero-cas@2`,schema:`ulg2.ipc-ppf-contact-zero-cas.v2`,targetModule:`ulg-core/operators/ipcPpfContactGpu.js`,ipcStatusBits:_c,capabilities:Object.freeze([`ipc-c2-log-barrier-symbolic-ad`,`zero-cas-colored-gauss-seidel`,`newton3-linear-angular-conservation`,`fail-closed-err-capacity`])}),il=Object.freeze({HERTZ_MINDLIN:`hertz-mindlin`,PPF:`ppf`});function al(e,t=il.PPF){let n=String(e??``).trim().toLowerCase();return n===`ppf`||n===`cubic-barrier`||n===`peercompute-ppf`||n===`1`?il.PPF:n===`hertz-mindlin`||n===`hertz`||n===`penalty`||n===`dem`||n===`0`?il.HERTZ_MINDLIN:t}var ol=Object.freeze({id:`ppf-contact-solver`,lawNodeId:`law:ppf-contact-solver`,orderConstraint:`after:hybrid-rigid-integrate`,adapterMode:n.SOLID_PROXY,spatialAuthority:ee.CANONICAL_SS_EPOCH,reads:Object.freeze([`hybrid-rigid-frames`,`solid-local-particles`,`hybrid-world-particles`,`gate12-material-lut`,`canonical-ss-epoch`]),writes:Object.freeze([`hybrid-rigid-frames`,`hybrid-world-particles`]),accumulates:Object.freeze([`ppf-contact-manifolds`,`ppf-support-bracing`]),pairedVolumeState:Object.freeze({v0Lane:`local-particles.rest_vol`,jLane:`hybrid-rigid-frames.thermo_scale.y`}),conservedQuantities:Object.freeze([`linear-momentum`,`angular-momentum`]),validityDomain:Object.freeze({barrierGapRangeM:[.004,.12],iterationsRange:[1,24]}),fallbackPolicy:t.EXACT_SUBSTEP,scaleRangeM:Object.freeze([.01,100]),fundamentalLaws:Object.freeze([`ando-2024-cubic-barrier-ppf`,`regularized-coulomb-friction`,`exact-analytic-obb-cylinder-sphere-sdf`,`directional-gram-jacobi-shock-bracing`,`split-impulse-se3-restitution`,`pugh-brittle-impact-fracture`])});function sl(e,t){if(typeof e==`number`)return Number.isFinite(e)?e:t;if(typeof e==`string`){let n=e.trim();if(!n)return t;let r=Number(n);return Number.isFinite(r)?r:t}return t}var cl=Object.freeze({COPY_SRC:4,COPY_DST:8,UNIFORM:64,STORAGE:128,INDIRECT:256}),ll=`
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

// Compact 64-byte local-frame Contact Manifold Row (re-evaluated live across all PPF iterations!)
struct ContactRow {
  cinfo: vec4<f32>,    // x=body_a_f32, y=body_b_f32 (<0 static), z=e_pair, w=mu_pair
  ra_rest: vec4<f32>,  // xyz=principal-frame contact point on A, w=restit_pair
  rb_kind: vec4<f32>,  // xyz=principal-frame contact point on B (or world static pt), w=kind (0=body,1=floor,2=wall,3=sphere)
  n_ref: vec4<f32>,    // xyz=unit normal B->A, w=ref_len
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
`,ul=`
${ll}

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
`,dl=r({bufferName:`ss_dir`}),fl=`
${ll}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(2) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(3) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(4) var<storage, read_write> contacts: array<ContactRow>;
@group(0) @binding(5) var<storage, read_write> contact_meta: array<atomic<u32>>;

fn emit_static_contact(
  bi: u32, b: HybridBody, p_a_world: vec3<f32>, p_static_world: vec3<f32>,
  n_to_a: vec3<f32>, mat: MaterialRow, kind: f32, man_cnt: u32, ref_len: f32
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
    vec4<f32>(n_to_a, ref_len)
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
      emit_static_contact(bi, b, pa, pa - n_plane * g, n_plane, mat, kind, 1u, s);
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
      emit_static_contact(bi, b, pts[k], pts[k] - n_plane * gs[k], n_plane, mat, kind, cnt, s);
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
        emit_static_contact(bi, b, pts[k], pts[k] - n_plane * gs[k], n_plane, mat, kind, cnt, s);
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
        emit_static_contact(bi, b, pts[k], pts[k] - n_plane * gs[k], n_plane, mat, kind, cnt, s);
      }
    } else {
      let cap_sign = select(1.0, -1.0, ad >= 0.0);
      let r_hat = select(vec3<f32>(0.0), -(n_perp / max(1e-5, np_len)), np_len > 1e-5);
      let wp = b.pos_m.xyz + cyl_ax * (cap_sign * s) + r_hat * s;
      let g = dot(wp, n_plane) - d_plane;
      if (g < margin) {
        emit_static_contact(bi, b, wp, wp - n_plane * g, n_plane, mat, kind, 1u, s);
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
      emit_static_contact(bi, b, pts[k], pts[k] - n_plane * gs[k], n_plane, mat, kind, cnt, s);
    }
  } else {
    // Custom voxelized concave mesh (>= 10): scan ALL constituent spheres (zero truncation on 280-pt Crucibles/Gears!)
    let p_off = u32(round(b.info.z));
    let p_cnt = u32(round(b.info.w));
    let k_stride = max(1u, p_cnt / 512u);
    var pts: array<vec3<f32>, 4>;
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
          pts[cnt] = pa; gs[cnt] = g; cnt = cnt + 1u;
        } else {
          var worst = 0u;
          for (var m = 1u; m < 4u; m = m + 1u) {
            if (gs[m] > gs[worst]) { worst = m; }
          }
          if (g < gs[worst]) { pts[worst] = pa; gs[worst] = g; }
        }
      }
    }
    for (var k = 0u; k < cnt; k = k + 1u) {
      emit_static_contact(bi, b, pts[k], pts[k] - n_plane * gs[k], n_plane, mat, kind, cnt, s);
    }
  }
}

@compute @workgroup_size(64)
fn ppf_clear_contacts(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x == 0u) {
    atomicStore(&contact_meta[0], 0u);
    atomicStore(&contact_meta[3], 0u);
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
          emit_static_contact(bi, b, p_a, p_sp, n_to_a, mat, 3.0, 1u, s);
        }
      } else {
        let p_off = u32(round(b.info.z));
        let p_cnt = u32(round(b.info.w));
        let k_stride = max(1u, p_cnt / 512u);
        var best_g = margin;
        var best_pa = vec3<f32>(0.0);
        var best_ps = vec3<f32>(0.0);
        var best_n = vec3<f32>(0.0, 1.0, 0.0);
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
          }
        }
        if (best_g < margin) {
          emit_static_contact(bi, b, best_pa, best_ps, best_n, mat, 3.0, 1u, s);
        }
      }
    }
  }
}
`,pl=`
${ll}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(2) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(3) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(4) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(5) var<storage, read_write> contacts: array<ContactRow>;
@group(0) @binding(6) var<storage, read_write> contact_meta: array<atomic<u32>>;
@group(0) @binding(7) var<storage, read> joints: array<JointRow>;
${dl}

fn emit_pair_contact(
  ia: u32, ba: HybridBody, ib: u32, bb: HybridBody,
  p_a_w: vec3<f32>, p_b_w: vec3<f32>, n_b_to_a: vec3<f32>,
  e_pair: f32, mu_pair: f32, restit_pair: f32, man_cnt: u32, ref_len: f32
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
    vec4<f32>(n_b_to_a, ref_len)
  );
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
  cnt: u32,
};

fn push_best4(bs: ptr<function, BestSlot4>, pa: vec3<f32>, pb: vec3<f32>, n: vec3<f32>, g: f32) {
  if ((*bs).cnt < 4u) {
    let k = (*bs).cnt;
    (*bs).pa[k] = pa; (*bs).pb[k] = pb; (*bs).n[k] = n; (*bs).g[k] = g;
    (*bs).cnt = k + 1u;
    return;
  }
  var worst = 0u;
  for (var m = 1u; m < 4u; m = m + 1u) {
    if ((*bs).g[m] > (*bs).g[worst]) { worst = m; }
  }
  if (g < (*bs).g[worst]) {
    (*bs).pa[worst] = pa; (*bs).pb[worst] = pb; (*bs).n[worst] = n; (*bs).g[worst] = g;
  }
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

fn body_aabb_min_c(b: HybridBody, ppf: PpfParams) -> vec3<i32> {
  let r = body_bound_radius(b) + ppf.ghat + 0.03;
  return ss_dir_pos_to_cell_clamped(b.pos_m.xyz - vec3<f32>(r));
}

fn body_aabb_max_c(b: HybridBody, cmin: vec3<i32>, ppf: PpfParams) -> vec3<i32> {
  let r = body_bound_radius(b) + ppf.ghat + 0.03;
  return min(ss_dir_pos_to_cell_clamped(b.pos_m.xyz + vec3<f32>(r)), cmin + vec3<i32>(1));
}

@compute @workgroup_size(64)
fn ppf_build_pair_contacts(@builtin(global_invocation_id) gid: vec3<u32>) {
  let ia = gid.x;
  if (ia >= ppf.body_count) { return; }
  let ba = bodies[ia];
  if (ba.thermo_scale.y <= 0.05) { return; }
  if (!ss_dir_is_valid()) { return; }

  let cmin_a = body_aabb_min_c(ba, ppf);
  let cmax_a = body_aabb_max_c(ba, cmin_a, ppf);
  let bound_a = body_bound_radius(ba);
  let sid_a = u32(round(ba.info.y));
  let s_a = body_vis_scale(ba);
  let qv_a = body_vis_quat(ba);
  let mat_a = materials[min(u32(round(ba.info.x)), ppf.mat_count - 1u)];
  let margin = ppf.ghat + 0.025;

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
          // Canonical order ia < ib eliminates 50% of work & guarantees exact symmetry!
          if (ib <= ia) { continue; }
          let bb = bodies[ib];
          if (bb.thermo_scale.y <= 0.05) { continue; }
          if (!(ba.pos_m.w > 0.0) && !(bb.pos_m.w > 0.0)) { continue; }

          // Deduplicate multi-cell pairs: emit ONLY in the unique canonical cell max(cmin_a, cmin_b)!
          let cmin_b = body_aabb_min_c(bb, ppf);
          let canon_c = max(cmin_a, cmin_b);
          if (cell_c.x != canon_c.x || cell_c.y != canon_c.y || cell_c.z != canon_c.z) { continue; }

          // Exclude body-body contact between pairs connected by an intact non-spring articulated joint
          // (Ball=0, Revolute Hinge=1, Prismatic Slider=2, Breakable Weld=4; automatically re-enables on snap!)
          let j_cnt = u32(round(ppf.sphere_vel_jcnt.w));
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

          let bound_b = body_bound_radius(bb);
          let dist_c = length(ba.pos_m.xyz - bb.pos_m.xyz);
          if (dist_c >= bound_a + bound_b + margin) { continue; }

          let sid_b = u32(round(bb.info.y));
          let s_b = body_vis_scale(bb);
          let qv_b = body_vis_quat(bb);
          let mat_b = materials[min(u32(round(bb.info.x)), ppf.mat_count - 1u)];
          let e_pair = (2.0 * mat_a.mech.z * mat_b.mech.z) / max(0.1, mat_a.mech.z + mat_b.mech.z);
          let mu_pair = 0.5 * (mat_a.surf.w + mat_b.surf.w);
          let restit_pair = 0.5 * (mat_a.surf.z + mat_b.surf.z);
          let ref_len = max(0.05, min(s_a, s_b));

          // Case 1: Sphere vs Any Analytic (< 10) — 100% Exact!
          if ((sid_a == 2u && sid_b < 10u) || (sid_b == 2u && sid_a < 10u)) {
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
          }
          // Case 2: Box / Tetris vs Box / Tetris — Exact 15-Axis SAT + Clipped Face Manifold (zero local-memory spill!)
          else if ((sid_a == 0u || (sid_a >= 3u && sid_a <= 9u)) && (sid_b == 0u || (sid_b >= 3u && sid_b <= 9u))) {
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
          }
          // Case 3: Cylinder vs Box / Cylinder / Tetris — Exact Best-4 Manifold + Axis Segment!
          else if (sid_a < 10u && sid_b < 10u) {
            var bs = BestSlot4(
              array<vec3<f32>, 4>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)),
              array<vec3<f32>, 4>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)),
              array<vec3<f32>, 4>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)),
              array<f32, 4>(1e9, 1e9, 1e9, 1e9),
              0u
            );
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
          // Case 4: Analytic (< 10) vs Custom Voxelized Mesh (>= 10) — zero 128u truncation!
          else if (sid_a < 10u && sid_b >= 10u) {
            let p_off = u32(round(bb.info.z));
            let p_cnt = u32(round(bb.info.w));
            let k_stride = max(1u, p_cnt / 512u);
            var bs = BestSlot4(
              array<vec3<f32>, 4>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)),
              array<vec3<f32>, 4>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)),
              array<vec3<f32>, 4>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)),
              array<f32, 4>(1e9, 1e9, 1e9, 1e9),
              0u
            );
            for (var k = 0u; k < p_cnt; k = k + k_stride) {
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
                push_best4(&bs, pb + n * g, pb, n, g);
              }
            }
            for (var k = 0u; k < bs.cnt; k = k + 1u) {
              emit_pair_contact(ia, ba, ib, bb, bs.pa[k], bs.pb[k], bs.n[k], e_pair, mu_pair, restit_pair, bs.cnt, ref_len);
            }
          } else if (sid_a >= 10u && sid_b < 10u) {
            let p_off = u32(round(ba.info.z));
            let p_cnt = u32(round(ba.info.w));
            let k_stride = max(1u, p_cnt / 512u);
            var bs = BestSlot4(
              array<vec3<f32>, 4>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)),
              array<vec3<f32>, 4>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)),
              array<vec3<f32>, 4>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)),
              array<f32, 4>(1e9, 1e9, 1e9, 1e9),
              0u
            );
            for (var k = 0u; k < p_cnt; k = k + k_stride) {
              let pidx = p_off + k;
              if (pidx >= ppf.particle_count) { break; }
              let lp = local_parts[pidx];
              let wp = ba.pos_m.xyz + q_rot(ba.quat, lp.lpos_r.xyz);
              let res = eval_shape_sdf_local(sid_b, s_b, q_rot_inv(qv_b, wp - bb.pos_m.xyz));
              let g = res.w - lp.lpos_r.w;
              if (g < margin) {
                let n = safe_norm3(q_rot(qv_b, res.xyz), safe_norm3(wp - bb.pos_m.xyz, vec3<f32>(0.0, 1.0, 0.0)));
                let pa = wp - n * lp.lpos_r.w;
                push_best4(&bs, pa, pa - n * g, n, g);
              }
            }
            for (var k = 0u; k < bs.cnt; k = k + 1u) {
              emit_pair_contact(ia, ba, ib, bb, bs.pa[k], bs.pb[k], bs.n[k], e_pair, mu_pair, restit_pair, bs.cnt, ref_len);
            }
          }
          // Case 5: Custom Voxelized Mesh (>= 10) vs Custom Voxelized Mesh (>= 10) (e.g. Interlocking Gears — full mesh!)
          else {
            let p_off_a = u32(round(ba.info.z));
            let p_cnt_a = u32(round(ba.info.w));
            let ka_stride = max(1u, p_cnt_a / 512u);
            let p_off_b = u32(round(bb.info.z));
            let p_cnt_b = u32(round(bb.info.w));
            let kb_stride = max(1u, p_cnt_b / 512u);
            var bs = BestSlot4(
              array<vec3<f32>, 4>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)),
              array<vec3<f32>, 4>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)),
              array<vec3<f32>, 4>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)),
              array<f32, 4>(1e9, 1e9, 1e9, 1e9),
              0u
            );
            for (var ka = 0u; ka < p_cnt_a; ka = ka + ka_stride) {
              let idx_a = p_off_a + ka;
              if (idx_a >= ppf.particle_count) { break; }
              let lpa = local_parts[idx_a];
              let wpa = ba.pos_m.xyz + q_rot(ba.quat, lpa.lpos_r.xyz);
              if (length(wpa - bb.pos_m.xyz) >= bound_b + lpa.lpos_r.w + margin) { continue; }
              for (var kb = 0u; kb < p_cnt_b; kb = kb + kb_stride) {
                let idx_b = p_off_b + kb;
                if (idx_b >= ppf.particle_count) { break; }
                let lpb = local_parts[idx_b];
                let wpb = bb.pos_m.xyz + q_rot(bb.quat, lpb.lpos_r.xyz);
                let diff = wpa - wpb;
                let d = length(diff);
                let g = d - (lpa.lpos_r.w + lpb.lpos_r.w);
                if (g < margin) {
                  let n = safe_norm3(diff, vec3<f32>(0.0, 1.0, 0.0));
                  push_best4(&bs, wpa - n * lpa.lpos_r.w, wpb + n * lpb.lpos_r.w, n, g);
                }
              }
            }
            for (var k = 0u; k < bs.cnt; k = k + 1u) {
              emit_pair_contact(ia, ba, ib, bb, bs.pa[k], bs.pb[k], bs.n[k], e_pair, mu_pair, restit_pair, bs.cnt, ref_len);
            }
          }
        }
      }
    }
  }
}
`,ml=`
${ll}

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
`,hl=`
${ll}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(2) var<storage, read> prev_bodies: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(4) var<storage, read> body_stats: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> contacts: array<ContactRow>;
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
  let impact_v = max(0.0, -dot(v_rel_vec, n));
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
`,gl=`
${ll}
${e}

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
`,_l=`
${ll}

@group(0) @binding(0) var<uniform> ppf: PpfParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(3) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(4) var<storage, read> world_parts_in: array<WorldPart>;
@group(0) @binding(5) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(6) var<storage, read> active_counters: array<u32>;
@group(0) @binding(7) var<storage, read_write> grain_deltas: array<vec4<f32>>;
${dl}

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
`,eu=`
${ll}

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
`;function tu(e,{bodiesBuf:t,localPartBuf:n,worldPartBuf:r,matLutBuf:i,particleDirectoryBuf:a,scaleChart:o=null,activeCntBuf:s,jointsBuf:c=null,jointCount:l=0,bodyCount:u=0,particleCount:d=0,matCount:f=1,maxBodyBoundRadius:p=.65,boxMin:m=[-6.5,0,-6.5],boxMax:h=[6.5,16,6.5],pGridOrigin:g=[-7,-.5,-7],pCellSize:_=.5,pGridX:v=8,pGridY:y=8,pGridZ:b=8,iterations:x=8,barrierGap:T=.016,stiffnessScale:E=1,frictionEps:D=.002,frictionScale:O=1,label:k=`ulg-ppf-contact`}={}){if(!a)throw TypeError(`createPpfContactSolverWebGpu requires canonical SSE1 particleDirectoryBuf`);let M=Math.max(16777216,Number(e.limits?.maxStorageBufferBindingSize)||0x8000000),N=(e,t)=>Math.min(M,Math.max(t,e)),P=Math.max(.15,sl(p,.65)),F=Math.max(.48,2.04*P+.32),I=2,L=2,R=2;for(let e=0;e<32;e+=1){let t=Math.max(1,h[0]-m[0]+F*2),n=Math.max(1,h[1]-m[1]+F*2),r=Math.max(1,h[2]-m[2]+F*2);if(I=Math.max(2,Math.ceil(t/F)),L=Math.max(2,Math.ceil(n/F)),R=Math.max(2,Math.ceil(r/F)),I*L*R<=32e3)break;e<31&&(F*=1.15)}let z=I*L*R,B=Math.max(16,u*8),V=Math.min(262144,Math.max(2048,u*36)),H=Math.max(1,Math.min(14,Math.trunc(sl(x,8)))),te=Math.max(.004,Math.min(.12,sl(T,.016))),ne=Math.max(.1,Math.min(10,sl(E,1))),re=Math.max(1e-4,Math.min(.05,sl(D,.002))),ie=Math.max(0,Math.min(2.5,sl(O,1))),ae=e.createBuffer({label:`${k}-params`,size:176,usage:cl.UNIFORM|cl.COPY_DST}),oe=e.createBuffer({label:`${k}-prev-bodies`,size:N(Math.max(1,u)*64,64),usage:cl.STORAGE}),W=e.createBuffer({label:`${k}-body-stats`,size:N(Math.max(1,u)*32,32),usage:cl.STORAGE}),se=e.createBuffer({label:`${k}-body-accum`,size:N(Math.max(1,u)*80,80),usage:cl.STORAGE}),G=e.createBuffer({label:`${k}-grain-deltas`,size:N(Math.max(1,d)*32,32),usage:cl.STORAGE}),K=j(e,{label:`${k}-bodies-ss`,chart:o,level:1,domainMinM:[m[0]-F,m[1]-F,m[2]-F],domainMaxM:[h[0]+F,h[1]+F,h[2]+F],cellSizeM:F,tileDims:[I,L,R],entityBuf:t,entityCount:u,entityCapacity:Math.max(1,u),entityStrideFloats:32,ingestionMode:w.AABB_BODIES,activeFilter:S.HYBRID_BODY_INTACT,aabbPadM:te+.03,radiusScale:1}),q=e.createBuffer({label:`${k}-contacts`,size:N(V*64,64),usage:cl.STORAGE}),J=B,ce=Math.min(V,Math.floor(q.size/64)),Y=e.createBuffer({label:`${k}-contact-meta`,size:16,usage:cl.STORAGE|cl.COPY_SRC|cl.COPY_DST}),X=e.createBuffer({label:`${k}-indirect-args`,size:16,usage:cl.STORAGE|cl.INDIRECT|cl.COPY_DST}),Z=c?null:e.createBuffer({label:`${k}-dummy-joints`,size:96,usage:cl.STORAGE}),le=c||Z,ue=c?Math.max(0,Math.trunc(Number(l)||0)):0,de=[A(0,`uniform`),A(1,`read-only-storage`),A(2,`storage`),A(3,`storage`)],fe=C(e,{cacheKey:`ulg-ppf2-snap-bodies-sse1.v1`,label:`${k}-snap-bodies`,code:ul,entryPoint:`snapshot_pre_step_bodies`,bindings:de}),pe=C(e,{cacheKey:`ulg-ppf2-capture-pred-sse1.v1`,label:`${k}-capture-pred`,code:ul,entryPoint:`capture_predicted_bodies`,bindings:de}),me=[A(0,`uniform`),A(1,`read-only-storage`),A(2,`read-only-storage`),A(3,`read-only-storage`),A(4,`storage`),A(5,`storage`)],he=C(e,{cacheKey:`ulg-ppf2-clear-contacts-sse1.v1`,label:`${k}-clear-contacts`,code:fl,entryPoint:`ppf_clear_contacts`,bindings:me}),ge=C(e,{cacheKey:`ulg-ppf2-build-static-sse1.v1`,label:`${k}-build-static`,code:fl,entryPoint:`ppf_build_static_contacts`,bindings:me}),_e=C(e,{cacheKey:`ulg-ppf2-build-pairs-sse1.v2`,label:`${k}-build-pairs`,code:pl,entryPoint:`ppf_build_pair_contacts`,bindings:[A(0,`uniform`),A(1,`read-only-storage`),A(2,`read-only-storage`),A(3,`read-only-storage`),A(4,`read-only-storage`),A(5,`storage`),A(6,`storage`),A(7,`read-only-storage`)]}),et=C(e,{cacheKey:`ulg-ppf2-prep-indirect-sse1.v1`,label:`${k}-prep-indirect`,code:ml,entryPoint:`ppf_prepare_indirect`,bindings:[A(0,`uniform`),A(1,`storage`),A(2,`storage`)]}),tt=[A(0,`uniform`),A(1,`read-only-storage`),A(2,`read-only-storage`),A(3,`read-only-storage`),A(4,`read-only-storage`),A(5,`read-only-storage`),A(6,`read-only-storage`),A(7,`storage`)];C(e,{cacheKey:`ulg-ppf2-clear-accum-sse1.v1`,label:`${k}-clear-accum`,code:hl,entryPoint:`ppf_clear_accum`,bindings:tt});let nt=C(e,{cacheKey:`ulg-ppf2-iter-contacts-sse1.v1`,label:`${k}-iter-contacts`,code:hl,entryPoint:`ppf_iter_contacts`,bindings:tt}),Q=C(e,{cacheKey:`ulg-ppf2-count-rest-sse1.v1`,label:`${k}-count-rest`,code:hl,entryPoint:`ppf_count_restitution`,bindings:tt}),rt=C(e,{cacheKey:`ulg-ppf2-rest-contacts-sse1.v1`,label:`${k}-rest-contacts`,code:hl,entryPoint:`ppf_restitution_contacts`,bindings:tt}),it=[A(0,`uniform`),A(1,`read-only-storage`),A(2,`read-only-storage`),A(3,`storage`),A(4,`storage`),A(5,`storage`),A(6,`storage`),A(7,`read-only-storage`)],at=C(e,{cacheKey:`ulg-ppf2-commit-bodies-sse1.v2`,label:`${k}-commit-bodies`,code:gl,entryPoint:`ppf_commit_bodies_iter`,bindings:it}),ot=C(e,{cacheKey:`ulg-ppf2-recover-vel-sse1.v2`,label:`${k}-recover-vel`,code:gl,entryPoint:`ppf_recover_velocity`,bindings:it}),st=C(e,{cacheKey:`ulg-ppf2-apply-rest-sse1.v2`,label:`${k}-apply-rest`,code:gl,entryPoint:`ppf_apply_restitution`,bindings:it}),ct=C(e,{cacheKey:`ulg-ppf2-solve-grains-sse1.v2`,label:`${k}-solve-grains`,code:_l,entryPoint:`ppf_solve_free_grains`,bindings:[A(0,`uniform`),A(1,`read-only-storage`),A(2,`read-only-storage`),A(3,`read-only-storage`),A(4,`read-only-storage`),A(5,`read-only-storage`),A(6,`read-only-storage`),A(7,`storage`)]}),lt=[A(0,`uniform`),A(1,`read-only-storage`),A(2,`read-only-storage`),A(3,`storage`)],ut=C(e,{cacheKey:`ulg-ppf2-commit-grains-sse1.v1`,label:`${k}-commit-grains`,code:eu,entryPoint:`ppf_commit_free_grains`,bindings:lt}),dt=U(e,{layout:fe.bindGroupLayout,label:`${k}-bg-snap`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:oe}},{binding:3,resource:{buffer:W}}]}),ft=U(e,{layout:he.bindGroupLayout,label:`${k}-bg-static`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:i}},{binding:3,resource:{buffer:n}},{binding:4,resource:{buffer:q}},{binding:5,resource:{buffer:Y}}]}),pt=U(e,{layout:_e.bindGroupLayout,label:`${k}-bg-pairs`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:i}},{binding:3,resource:{buffer:n}},{binding:4,resource:{buffer:K.directoryBuf}},{binding:5,resource:{buffer:q}},{binding:6,resource:{buffer:Y}},{binding:7,resource:{buffer:le}}]}),mt=U(e,{layout:et.bindGroupLayout,label:`${k}-bg-prep-indirect`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:Y}},{binding:2,resource:{buffer:X}}]}),ht=U(e,{layout:nt.bindGroupLayout,label:`${k}-bg-iter`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:oe}},{binding:3,resource:{buffer:i}},{binding:4,resource:{buffer:W}},{binding:5,resource:{buffer:q}},{binding:6,resource:{buffer:Y}},{binding:7,resource:{buffer:se}}]}),gt=U(e,{layout:at.bindGroupLayout,label:`${k}-bg-commit`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:i}},{binding:2,resource:{buffer:oe}},{binding:3,resource:{buffer:se}},{binding:4,resource:{buffer:t}},{binding:5,resource:{buffer:W}},{binding:6,resource:{buffer:r}},{binding:7,resource:{buffer:n}}]}),_t=U(e,{layout:ct.bindGroupLayout,label:`${k}-bg-solve-grains`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:i}},{binding:2,resource:{buffer:t}},{binding:3,resource:{buffer:n}},{binding:4,resource:{buffer:r}},{binding:5,resource:{buffer:a}},{binding:6,resource:{buffer:s}},{binding:7,resource:{buffer:G}}]}),en=U(e,{layout:ut.bindGroupLayout,label:`${k}-bg-commit-grains`,entries:[{binding:0,resource:{buffer:ae}},{binding:1,resource:{buffer:G}},{binding:2,resource:{buffer:s}},{binding:3,resource:{buffer:r}}]}),tn=Math.max(1,Math.ceil(Math.max(1,u)/64)),nn=Math.max(1,Math.ceil(Math.max(1,d)/64)),rn=!1;return Object.freeze({schema:`peercompute.ulg.ppf-contact-solver-gpu.v1`,canonicalSolver:rl,lawAdapter:ol,spatialAuthority:ee.CANONICAL_SS_EPOCH,createCanonicalIpcContactOperator:(t={})=>nl(e,t),get bCellCount(){return z},get maxContacts(){return ce},get iterations(){return H},get barrierGap(){return te},getResidentBodyDirectoryBuffer:()=>K.directoryBuf,writeParams:function(t,n){if(rn)return;H=Math.max(1,Math.min(14,Math.trunc(sl(n.ppfIterations,H)))),te=Math.max(.004,Math.min(.12,sl(n.ppfBarrierGap,te))),ne=Math.max(.1,Math.min(10,sl(n.ppfStiffnessScale,ne))),ie=Math.max(0,Math.min(2.5,sl(n.ppfFrictionScale,ie)));let r=[n.boxMin[0]-F,n.boxMin[1]-F,n.boxMin[2]-F];K.writeParams({aabbPadM:te+.03,chartOrigin:r,tileMin:[0,0,0]});let i=new ArrayBuffer(176);new Uint32Array(i,0,12).set([u,d,f,I,L,R,z,ce,v,y,b,J]),new Float32Array(i,48,32).set([t,te,ne,re,ie,sl(n.fractureGain,0),sl(n.thermalGain,0),sl(n.shockEosGain,0),n.boxMin[0],n.boxMin[1],n.boxMin[2],+!!n.enableBoxBounds,n.boxMax[0],n.boxMax[1],n.boxMax[2],Math.max(0,sl(n.maxSpeed,36)),r[0],r[1],r[2],1/F,g[0],g[1],g[2],1/_,n.spherePos[0],n.spherePos[1],n.spherePos[2],sl(n.sphereRadius,0),n.sphereVel[0],n.sphereVel[1],n.sphereVel[2],ue]),e.queue.writeBuffer(ae,0,i)},encodePreStepSnapshot:function(e){rn||u===0||(e.setBindGroup(0,dt),e.setPipeline(fe.pipeline),e.dispatchWorkgroups(tn))},encodeSolveIntoPass:function(e){if(!(rn||d===0)){if(u>0){e.setBindGroup(0,dt),e.setPipeline(pe.pipeline),e.dispatchWorkgroups(tn),K.encodeBuildInPass(e),e.setBindGroup(0,ft),e.setPipeline(he.pipeline),e.dispatchWorkgroups(1),e.setPipeline(ge.pipeline),e.dispatchWorkgroups(tn),e.setBindGroup(0,pt),e.setPipeline(_e.pipeline),e.dispatchWorkgroups(tn),e.setBindGroup(0,mt),e.setPipeline(et.pipeline),e.dispatchWorkgroups(1);for(let t=0;t<H;t+=1)e.setBindGroup(0,ht),e.setPipeline(nt.pipeline),e.dispatchWorkgroupsIndirect(X,0),e.setBindGroup(0,gt),e.setPipeline(at.pipeline),e.dispatchWorkgroups(tn);e.setBindGroup(0,gt),e.setPipeline(ot.pipeline),e.dispatchWorkgroups(tn),e.setBindGroup(0,ht),e.setPipeline(Q.pipeline),e.dispatchWorkgroupsIndirect(X,0),e.setPipeline(rt.pipeline),e.dispatchWorkgroupsIndirect(X,0),e.setBindGroup(0,gt),e.setPipeline(st.pipeline),e.dispatchWorkgroups(tn)}u>0&&(e.setBindGroup(0,_t),e.setPipeline(ct.pipeline),e.dispatchWorkgroups(nn),e.setBindGroup(0,en),e.setPipeline(ut.pipeline),e.dispatchWorkgroups(nn))}},dispose:function(){if(!rn){rn=!0;try{K.dispose()}catch{}for(let e of[ae,oe,W,se,G,q,Y,X,Z])try{e?.destroy()}catch{}}}})}function nu(e){if(typeof e==`number`)return Number.isFinite(e)?e:null;if(typeof e==`string`){let t=e.trim();if(!t)return null;let n=Number(t);return Number.isFinite(n)?n:null}return null}var ru=`peercompute.ulg.hybrid-rigid-sph-dynamics-gpu.v1`,iu=Object.freeze({Box:0,Cylinder:1,Sphere:2,Tetris_I:3,Tetris_J:4,Tetris_L:5,Tetris_O:6,Tetris_S:7,Tetris_T:8,Tetris_Z:9});Object.freeze([`I`,`J`,`L`,`O`,`S`,`T`,`Z`]);var au=Object.freeze({MAP_READ:1,COPY_SRC:4,COPY_DST:8,VERTEX:32,UNIFORM:64,STORAGE:128}),ou=Object.freeze({id:`hybrid-rigid-sph-dynamics`,lawNodeId:`law:hybrid-rigid-sph-dynamics`,orderConstraint:`after:material-polytope-lut-pack`,adapterMode:n.COUPLED_CONTINUUM_SOLID,spatialAuthority:ee.CANONICAL_SS_EPOCH,reads:Object.freeze([`hybrid-rigid-frames`,`hybrid-world-particles`,`gate12-material-lut`,`canonical-ss-epoch`]),writes:Object.freeze([`hybrid-rigid-frames`,`hybrid-world-particles`,`sph-density-pressure`]),accumulates:Object.freeze([`particle-wrenches`,`hybrid-dynamics-telemetry`]),pairedVolumeState:Object.freeze({v0Lane:`local-particles.rest_vol`,jLane:`sph-density-pressure.rho`}),conservedQuantities:Object.freeze([`mass`,`linear-momentum`,`angular-momentum`]),validityDomain:Object.freeze({requiresNonDegenerateInertia:!0,maxCflDisplacementRadii:.45}),fallbackPolicy:t.EXACT_SUBSTEP,scaleRangeM:Object.freeze([.01,100]),fundamentalLaws:Object.freeze([`rigid-body-se3-dlm-symplectic`,`hertz-mindlin-reduced-mass-coulomb-contact`,`localized-wcsph-poly6-spiky-akinci-buoyancy`,`fourier-heat-conduction-latent-melting`,`pugh-ductility-brittle-fracture`,`gate2-arrhenius-exothermic-chemical-reactions`])});function su(e){return[-e[0],-e[1],-e[2],e[3]]}function cu(e,t){return[e[3]*t[0]+t[3]*e[0]+(e[1]*t[2]-e[2]*t[1]),e[3]*t[1]+t[3]*e[1]+(e[2]*t[0]-e[0]*t[2]),e[3]*t[2]+t[3]*e[2]+(e[0]*t[1]-e[1]*t[0]),e[3]*t[3]-(e[0]*t[0]+e[1]*t[1]+e[2]*t[2])]}function lu({rigidBodySpecs:e=[],freeFluidParticles:t=[],materialTable:n=null}={}){let r=n||a(),i=e=>{if(typeof e==`number`&&Number.isInteger(e)&&e>=0&&e<r.count)return e;let t=String(e??`Fe`).trim(),n=v(t)||t,i=g(n);return r.indexByKey.get(t)??r.indexByKey.get(n)??(i?void 0:r.indexByKey.get(n.toLowerCase())??r.indexByKey.get(t.toLowerCase()))??0},o=ns(e.map(e=>({...e,materialId:i(e.materialId??e.materialKey??`Fe`)}))),s=o.bodyCount,c=o.particleCount,l=t.length,u=c+l,d=new Float32Array(Math.max(1,s)*32),f=new Float32Array(Math.max(1,u)*8),p=new Float32Array(Math.max(1,u)*12),m=o.maxParticleRadius||.14;for(let t=0;t<s;t+=1){let n=e[t],a=t*24,s=t*32,c=i(n.materialId??n.materialKey??`Fe`),l=r.materials[c],u=Number.isFinite(Number(n.temperatureK))?Number(n.temperatureK):293.15,m=nu(n.shapeId),h=m===null?iu[n.shape]??gc[n.shape]??0:m,g=Number(n.renderScale)||.28;for(let e=0;e<20;e+=1)d[s+e]=o.bodiesBufData[a+e];let _=o.bodiesBufData[a+3];d[s+20]=c,d[s+21]=h,d[s+22]=o.bodiesBufData[a+22],d[s+23]=o.bodiesBufData[a+23],d[s+24]=u,d[s+25]=1,d[s+26]=g,d[s+27]=_;let v=[o.bodiesBufData[a+4],o.bodiesBufData[a+5],o.bodiesBufData[a+6],o.bodiesBufData[a+7]],y=n.quaternion||[0,0,0,1],b=Math.hypot(...y)||1,x=y.map(e=>e/b),S=cu(su(v),x),C=Math.hypot(...S)||1;d[s+28]=S[0]/C,d[s+29]=S[1]/C,d[s+30]=S[2]/C,d[s+31]=S[3]/C;let w=Math.trunc(o.bodiesBufData[a+22]),T=Math.trunc(o.bodiesBufData[a+23]),E=n.isStatic===!0||Number(n.mass)===0,D=+(!E&&u>=l.meltTempK),O=+(D===1);E?(d[s+3]=0,d[s+25]=1,d[s+27]=0):D===1&&(d[s+3]=0,d[s+25]=0);for(let e=0;e<T;e+=1){let r=w+e,i=o.localPosBufData[r*4+3],a=o.localMetaBufData[r*4+1],s=Number(n.particles?.[e]?.restVol)||(2*i)**3*.96,l=r*8;f[l+0]=o.localPosBufData[r*4+0],f[l+1]=o.localPosBufData[r*4+1],f[l+2]=o.localPosBufData[r*4+2],f[l+3]=i,f[l+4]=t,f[l+5]=a,f[l+6]=c,f[l+7]=s;let d=r*12,m=r*8;p[d+0]=o.worldParticlesInit[m+0],p[d+1]=o.worldParticlesInit[m+1],p[d+2]=o.worldParticlesInit[m+2],p[d+3]=i,p[d+4]=o.worldParticlesInit[m+4],p[d+5]=o.worldParticlesInit[m+5],p[d+6]=o.worldParticlesInit[m+6],p[d+7]=t,p[d+8]=u,p[d+9]=O,p[d+10]=0,p[d+11]=D}}for(let e=0;e<l;e+=1){let n=t[e],a=c+e,o=i(n.materialId??n.materialKey??`H2O`),s=r.materials[o],l=Math.max(.03,Number(n.radius)||.14);l>m&&(m=l);let u=Number(n.restVol)||(2*l)**3*.96,d=Number.isFinite(Number(n.regime))?Number(n.regime):1,h=d===1?s.rhoLiquid:s.rhoSolid,g=Number(n.mass)||h*u,_=Number.isFinite(Number(n.temperatureK))?Number(n.temperatureK):d===1?Math.max(295,s.meltTempK+20):293.15,v=a*8;f[v+0]=0,f[v+1]=0,f[v+2]=0,f[v+3]=l,f[v+4]=n.isBath?-2:-1,f[v+5]=g,f[v+6]=o,f[v+7]=u;let y=a*12;p[y+0]=Number(n.position?.[0])||0,p[y+1]=Number(n.position?.[1])||0,p[y+2]=Number(n.position?.[2])||0,p[y+3]=l,p[y+4]=Number(n.velocity?.[0])||0,p[y+5]=Number(n.velocity?.[1])||0,p[y+6]=Number(n.velocity?.[2])||0,p[y+7]=-1,p[y+8]=_,p[y+9]=d===3?2:+(d===1),p[y+10]=0,p[y+11]=d}return Object.freeze({bodyCount:s,rigidParticleCount:c,freeParticleCount:l,particleCount:u,maxParticleRadius:m,materialTable:r,bodiesData:d,localPartData:f,worldPartData:p})}var uu=`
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
`,du=r({bufferName:`ss_dir`}),fu=`
${uu}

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
`,pu=`
${uu}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(3) var<storage, read> world_parts: array<WorldPart>;
@group(0) @binding(4) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(5) var<storage, read_write> sph_state: array<vec4<f32>>; // (rho, pressure, neighbor_cnt, boundary_psi)
@group(0) @binding(6) var<storage, read> active_counters: array<u32>;
${du}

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
`,mu=`

${uu}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> bodies: array<HybridBody>;
@group(0) @binding(3) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(4) var<storage, read> world_parts: array<WorldPart>;
@group(0) @binding(5) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(6) var<storage, read> sph_state: array<vec4<f32>>;
@group(0) @binding(7) var<storage, read_write> part_wrench: array<PartWrench>;
${du}

${e}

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
`,hu=`
${uu}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(3) var<storage, read> world_parts: array<WorldPart>;
@group(0) @binding(4) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(5) var<storage, read_write> part_wrench: array<PartWrench>;
@group(0) @binding(6) var<storage, read> active_counters: array<u32>;
${du}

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
`,gu=`
${uu}

@group(0) @binding(0) var<uniform> params: HybridParams;
@group(0) @binding(1) var<storage, read> materials: array<MaterialRow>;
@group(0) @binding(2) var<storage, read> reaction_lut: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read> local_parts: array<LocalPart>;
@group(0) @binding(4) var<storage, read> world_parts: array<WorldPart>;
@group(0) @binding(5) var<storage, read> ss_dir: array<u32>;
@group(0) @binding(6) var<storage, read_write> part_wrench: array<PartWrench>;
@group(0) @binding(7) var<storage, read_write> active_counters: array<atomic<u32>>;
${du}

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
`,_u=`
${uu}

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

  for (var k = 0u; k < p_cnt; k = k + 1u) {
    let idx = p_off + k;
    let wp = world_parts[idx];
    let reg = u32(round(wp.thermo.w));
    if (reg == 0u) {
      intact_cnt = intact_cnt + 1u;
      m_intact = m_intact + local_parts[idx].pmeta.y;
      t_sum = t_sum + wp.thermo.x;
      let pw = part_wrench[idx];
      f_tot = f_tot + pw.force_dt.xyz;
      t_tot = t_tot + pw.torque_str.xyz;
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
        if (next_reg == 1u) {
          var lp_k = local_parts[idx];
          let mat_k = materials[min(u32(round(lp_k.pmeta.z)), params.mat_count - 1u)];
          let r_init_k = max(0.03, lp_k.lpos_r.w);
          let V_ref_k = (2.0 * r_init_k) * (2.0 * r_init_k) * (2.0 * r_init_k) * 0.96;
          let V_new_k = clamp(lp_k.pmeta.y / max(50.0, mat_k.mech.y), V_ref_k * 0.45, V_ref_k * 1.65);
          lp_k.pmeta.w = V_new_k;
          local_parts[idx] = lp_k;
          wp.pos_r.w = clamp(r_init_k * pow(V_new_k / max(1e-6, V_ref_k), 0.3333333), 0.03, r_init_k * 1.15);
        }
        world_parts[idx] = wp;
      }
    }
    b.pos_m.w = 0.0;
    b.thermo_scale.y = 0.0;
    bodies[bi] = b;
    return;
  }

  // Conserve velocity cleanly when outer particles peel off: scale P and L by (m_intact / m_prev)!
  let mass_ratio = clamp(m_intact / max(1e-5, m_prev), 0.1, 1.0);
  var P = b.lin_mom_drag.xyz * mass_ratio;
  var L = b.ang_mom_drag.xyz * mass_ratio;
  let I_eff = b.inertia_r.xyz * max(0.15, m_intact / max(1e-5, b.thermo_scale.w));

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

  var pos_new = b.pos_m.xyz + (P / m_intact) * dt;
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
`,ed=`
${uu}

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
`;function td(e,{rigidBodySpecs:t=[],freeFluidParticles:n=[],jointSpecs:r=[],jointIterations:i=4,materialTable:a=null,reactionTable:o=null,boxMin:s=[-6.5,0,-6.5],boxMax:c=[6.5,16,6.5],enableBoxBounds:l=!0,gravity:u=[0,-9.81,0],contactOmega:d=62,contactSolver:f=il.PPF,ppfIterations:p=8,ppfBarrierGap:m=.016,ppfStiffnessScale:h=1,ppfFrictionScale:g=1,sphSoundSpeed:_=22,sphViscScale:v=1,sphTensionScale:y=1,shockEosGain:b=0,capillaryWettingGain:x=0,emCoilCurrentA:T=0,emFreqHz:D=25e3,emCoilPos:O=[0,1.8,0],emCoilRadius:k=0,thermalGain:M=12,fractureGain:N=1,reactionGain:P=0,waterBathThermal:I=!0,waterBathChemical:L=null,bathConvectionNu:R=6.5,dragLinear:z=.08,maxSpeed:B=36,fourierScale:H=26.2,floorTempK:te=293.15,ceilingTempK:re=180,ambientTempK:ie=293.15,floorHeatGain:ae=2.6,spherePos:oe=[0,2.2,0],sphereRadius:W=2.2,sphereTempK:se=293.15,label:G=`ulg-hybrid-dynamics`}={}){if(!e||typeof e.createBuffer!=`function`)throw TypeError(`createHybridRigidSphSessionWebGpu requires a live WebGPU GPUDevice`);let K=a,q=o;if(!K&&!q){let e=ne();K=e.materialTable,q=e.reactionTable}else if(K&&!q){let e=K.count,t=new Float32Array(Math.max(1,e*e)*4);for(let n=0;n<e*e;n+=1)t[n*4+0]=-1,t[n*4+1]=99999;q={matCount:e,reactionCount:0,reactions:[],data:t}}let J=lu({rigidBodySpecs:t,freeFluidParticles:n,materialTable:K}),ce=J.bodyCount,Y=J.particleCount,X=J.materialTable.count,Z=J.maxParticleRadius,le=Math.max(.14,Z*3.15),ue=Math.max(1,c[0]-s[0]+le*2),de=Math.max(1,c[1]-s[1]+le*2),fe=Math.max(1,c[2]-s[2]+le*2),pe=le,me=Math.max(4,Math.ceil(ue/pe)),he=Math.max(4,Math.ceil(de/pe)),ge=Math.max(4,Math.ceil(fe/pe));for(;me*he*ge>13e4;)pe*=1.12,me=Math.max(4,Math.ceil(ue/pe)),he=Math.max(4,Math.ceil(de/pe)),ge=Math.max(4,Math.ceil(fe/pe));let _e=me*he*ge,et=[s[0]-le,s[1]-le,s[2]-le],tt=E({epochId:G,epochGeneration:1,stages:[ou,ol],requiredStageOrder:[ou.id,ol.id],requireExtendedMetadata:!0,requireCanonicalSsAuthority:!0}),nt=V({chartId:0,globalBaseLevel:0,localMinLevel:0,localMaxLevel:2,referenceSpacingM:pe,localBaseSpacingM:pe,originInParentUnits:et,label:`${G}-ss-chart`}),Q={enableBoxBounds:!!l,gravity:[...u],boxMin:[...s],boxMax:[...c],contactOmega:d,contactSolver:al(f,il.PPF),ppfIterations:Math.max(1,Math.min(24,Math.trunc(nu(p)??8))),ppfBarrierGap:Math.max(.004,Math.min(.12,nu(m)??.016)),ppfStiffnessScale:Math.max(.1,Math.min(10,nu(h)??1)),ppfFrictionScale:Math.max(0,Math.min(2.5,nu(g)??1)),sphSoundSpeed:_,sphViscScale:v,sphTensionScale:y,shockEosGain:b,capillaryWettingGain:x,emCoilCurrentA:T,emFreqHz:D,emCoilPos:[...O],emCoilRadius:k,thermalGain:M,fractureGain:N,reactionGain:P,waterBathThermal:!!I,waterBathChemical:L==null?null:!!L,bathConvectionNu:Math.max(1,Number(R)||6.5),dragLinear:z,maxSpeed:B,fourierScale:Math.max(.01,Number(H)||1),floorTempK:te,ceilingTempK:re,ambientTempK:ie,floorHeatGain:ae,spherePos:[...oe],spherePrevPos:[...oe],sphereVel:[0,0,0],sphereRadius:W,sphereTempK:se},rt=[A(0,`uniform`),A(1,`read-only-storage`),A(2,`read-only-storage`),A(3,`storage`),A(4,`storage`)],it=C(e,{cacheKey:`ulg-hybrid-clear-active-sse1.v1`,label:`${G}-clear-active`,code:fu,entryPoint:`clear_active_counters`,bindings:rt}),at=C(e,{cacheKey:`ulg-hybrid-scatter-world-sse1.v1`,label:`${G}-scatter-world`,code:fu,entryPoint:`scatter_world_parts`,bindings:rt}),ot=C(e,{cacheKey:`ulg-hybrid-sph-dens-sse1.v2`,label:`${G}-sph-dens`,code:pu,entryPoint:`sph_density_pressure`,bindings:[A(0,`uniform`),A(1,`read-only-storage`),A(2,`read-only-storage`),A(3,`read-only-storage`),A(4,`read-only-storage`),A(5,`storage`),A(6,`read-only-storage`)]}),st=C(e,{cacheKey:`ulg-hybrid-coupled-forces-sse1.v2`,label:`${G}-coupled-forces`,code:mu,entryPoint:`solve_coupled_forces`,bindings:[A(0,`uniform`),A(1,`read-only-storage`),A(2,`read-only-storage`),A(3,`read-only-storage`),A(4,`read-only-storage`),A(5,`read-only-storage`),A(6,`read-only-storage`),A(7,`storage`)]}),ct=C(e,{cacheKey:`ulg-hybrid-capillary-wetting-sse1.v2`,label:`${G}-capillary-wetting`,code:hu,entryPoint:`solve_capillary_wetting`,bindings:[A(0,`uniform`),A(1,`read-only-storage`),A(2,`read-only-storage`),A(3,`read-only-storage`),A(4,`read-only-storage`),A(5,`storage`),A(6,`read-only-storage`)]}),lt=C(e,{cacheKey:`ulg-hybrid-chem-rxn-sse1.v2`,label:`${G}-chem-rxn`,code:gu,entryPoint:`evaluate_chemical_reactions`,bindings:[A(0,`uniform`),A(1,`read-only-storage`),A(2,`read-only-storage`),A(3,`read-only-storage`),A(4,`read-only-storage`),A(5,`read-only-storage`),A(6,`storage`),A(7,`storage`)]}),ut=[A(0,`uniform`),A(1,`read-only-storage`),A(2,`storage`),A(3,`storage`),A(4,`storage`),A(5,`read-only-storage`)],dt=C(e,{cacheKey:`ulg-hybrid-update-parts-sse1.v1`,label:`${G}-update-parts`,code:_u,entryPoint:`update_particles_and_phase`,bindings:ut}),ft=C(e,{cacheKey:`ulg-hybrid-integrate-bodies-sse1.v1`,label:`${G}-integrate-bodies`,code:_u,entryPoint:`integrate_rigid_bodies`,bindings:ut}),pt=C(e,{cacheKey:`ulg-hybrid-telemetry-sse1.v1`,label:`${G}-telemetry`,code:ed,entryPoint:`reduce_telemetry`,bindings:[A(0,`uniform`),A(1,`read-only-storage`),A(2,`read-only-storage`),A(3,`read-only-storage`),A(4,`read-only-storage`),A(5,`storage`),A(6,`read-only-storage`)]}),mt=Math.max(16777216,Number(e.limits?.maxStorageBufferBindingSize)||0x8000000),ht=(e,t)=>Math.min(mt,Math.max(t,e)),gt=e.createBuffer({label:`${G}-params`,size:256,usage:au.UNIFORM|au.COPY_DST}),_t=e.createBuffer({label:`${G}-mat-lut`,size:ht(J.materialTable.data.byteLength,128),usage:au.STORAGE|au.COPY_DST}),en=e.createBuffer({label:`${G}-rxn-lut`,size:ht(q.data.byteLength,16),usage:au.STORAGE|au.COPY_DST}),tn=e.createBuffer({label:`${G}-bodies`,size:ht(J.bodiesData.byteLength,128),usage:au.STORAGE|au.COPY_DST|au.COPY_SRC}),nn=e.createBuffer({label:`${G}-local-parts`,size:ht(J.localPartData.byteLength,32),usage:au.STORAGE|au.COPY_DST|au.COPY_SRC}),rn=e.createBuffer({label:`${G}-world-parts`,size:ht(J.worldPartData.byteLength,48),usage:au.STORAGE|au.VERTEX|au.COPY_DST|au.COPY_SRC}),an=e.createBuffer({label:`${G}-sph-state`,size:ht(Y*16,16),usage:au.STORAGE}),on=e.createBuffer({label:`${G}-part-wrench`,size:ht(Y*48,48),usage:au.STORAGE}),sn=e.createBuffer({label:`${G}-active-cnt`,size:32,usage:au.STORAGE|au.COPY_DST}),cn=e.createBuffer({label:`${G}-tel`,size:64,usage:au.STORAGE|au.COPY_SRC}),ln=e.createBuffer({label:`${G}-tel-read`,size:64,usage:au.MAP_READ|au.COPY_DST}),un=null,dn=null,fn=null;e.queue.writeBuffer(_t,0,J.materialTable.data),e.queue.writeBuffer(en,0,q.data),e.queue.writeBuffer(tn,0,J.bodiesData),e.queue.writeBuffer(nn,0,J.localPartData),e.queue.writeBuffer(rn,0,J.worldPartData),e.queue.writeBuffer(sn,0,new Uint32Array(8));let pn=j(e,{label:`${G}-particles-ss`,chart:nt,level:0,domainMinM:et,domainMaxM:[c[0]+le,c[1]+le,c[2]+le],cellSizeM:pe,tileDims:[me,he,ge],entityBuf:rn,entityCount:Y,entityCapacity:Math.max(1,Y),entityStrideFloats:12,posFloatOffset:0,ingestionMode:w.POINTS,activeFilter:S.ALWAYS}),mn=U(e,{layout:it.bindGroupLayout,label:`${G}-bg-cs`,entries:[{binding:0,resource:{buffer:gt}},{binding:1,resource:{buffer:tn}},{binding:2,resource:{buffer:nn}},{binding:3,resource:{buffer:rn}},{binding:4,resource:{buffer:sn}}]}),hn=U(e,{layout:ot.bindGroupLayout,label:`${G}-bg-sph`,entries:[{binding:0,resource:{buffer:gt}},{binding:1,resource:{buffer:_t}},{binding:2,resource:{buffer:nn}},{binding:3,resource:{buffer:rn}},{binding:4,resource:{buffer:pn.directoryBuf}},{binding:5,resource:{buffer:an}},{binding:6,resource:{buffer:sn}}]}),gn=U(e,{layout:st.bindGroupLayout,label:`${G}-bg-forces`,entries:[{binding:0,resource:{buffer:gt}},{binding:1,resource:{buffer:_t}},{binding:2,resource:{buffer:tn}},{binding:3,resource:{buffer:nn}},{binding:4,resource:{buffer:rn}},{binding:5,resource:{buffer:pn.directoryBuf}},{binding:6,resource:{buffer:an}},{binding:7,resource:{buffer:on}}]}),_n=U(e,{layout:ct.bindGroupLayout,label:`${G}-bg-capillary`,entries:[{binding:0,resource:{buffer:gt}},{binding:1,resource:{buffer:_t}},{binding:2,resource:{buffer:nn}},{binding:3,resource:{buffer:rn}},{binding:4,resource:{buffer:pn.directoryBuf}},{binding:5,resource:{buffer:on}},{binding:6,resource:{buffer:sn}}]}),er=Math.max(.35,Z*2.5);for(let e=0;e<ce;e+=1){let t=e*32,n=Math.round(J.bodiesData[t+21]),r=J.bodiesData[t+26]||.28,i=J.bodiesData[t+19]||r,a=i;n===0?a=r*1.7321:n===1?a=r*1.4143:n===2?a=r:n===3?a=r*2.13:n>=4&&n<=9&&(a=r*2.06),er=Math.max(er,a,i,r)}let tr=Array.isArray(r)&&r.length>0?ra(e,{bodiesBuf:tn,bodyCount:ce,jointSpecs:r,bodiesData:J.bodiesData,bodyStride:32,iterations:i,label:`${G}-joints`}):null,nr=tu(e,{bodiesBuf:tn,localPartBuf:nn,worldPartBuf:rn,matLutBuf:_t,particleDirectoryBuf:pn.directoryBuf,scaleChart:nt,activeCntBuf:sn,jointsBuf:tr?.getResidentJointsBuffer()||null,jointCount:tr?.jointCount||0,bodyCount:ce,particleCount:Y,matCount:X,maxBodyBoundRadius:er,boxMin:s,boxMax:c,pGridOrigin:et,pCellSize:pe,pGridX:me,pGridY:he,pGridZ:ge,iterations:Q.ppfIterations,barrierGap:Q.ppfBarrierGap,stiffnessScale:Q.ppfStiffnessScale,frictionScale:Q.ppfFrictionScale,label:`${G}-ppf`}),rr=U(e,{layout:lt.bindGroupLayout,label:`${G}-bg-rxn`,entries:[{binding:0,resource:{buffer:gt}},{binding:1,resource:{buffer:_t}},{binding:2,resource:{buffer:en}},{binding:3,resource:{buffer:nn}},{binding:4,resource:{buffer:rn}},{binding:5,resource:{buffer:pn.directoryBuf}},{binding:6,resource:{buffer:on}},{binding:7,resource:{buffer:sn}}]}),ir=U(e,{layout:dt.bindGroupLayout,label:`${G}-bg-int`,entries:[{binding:0,resource:{buffer:gt}},{binding:1,resource:{buffer:_t}},{binding:2,resource:{buffer:tn}},{binding:3,resource:{buffer:nn}},{binding:4,resource:{buffer:rn}},{binding:5,resource:{buffer:on}}]}),ar=U(e,{layout:pt.bindGroupLayout,label:`${G}-bg-tel`,entries:[{binding:0,resource:{buffer:gt}},{binding:1,resource:{buffer:tn}},{binding:2,resource:{buffer:nn}},{binding:3,resource:{buffer:rn}},{binding:4,resource:{buffer:sn}},{binding:5,resource:{buffer:cn}},{binding:6,resource:{buffer:_t}}]}),or=Math.max(1,Math.ceil(Y/64)),sr=Math.max(1,Math.ceil(Math.max(1,ce)/64)),cr=0,lr=0,ur=!1,dr=!1,fr=null,pr=Object.freeze({schema:ru,stepIndex:0,simTime:0,bodyCount:ce,intactBodyCount:ce,particleCount:Y,rigidParticleCount:J.rigidParticleCount,sphLiquidCount:J.freeParticleCount,fracturedCount:0,vaporCount:0,reactionEventCount:0,kineticEnergy:0,avgTempK:293.15,linearMomentum:Object.freeze([0,0,0]),hotLightPos:Object.freeze([0,0,0]),hotLightTempK:0,cellCount:_e,contactSolver:Q.contactSolver,ppfIterations:Q.ppfIterations,ppfBarrierGap:Q.ppfBarrierGap,accuracyTier:F.TIER_2_REPRESENTATIVE_EFFECTIVE,scientificValidation:!1});function mr(){return q.reactionCount<=0?0:Q.waterBathChemical===null?Q.reactionGain:Q.waterBathChemical?Q.reactionGain>0?Q.reactionGain:1:0}return Object.freeze({schema:ru,lawAdapter:ou,spatialAuthority:ee.CANONICAL_SS_EPOCH,scaleChart:nt,epochScheduler:tt,get bodyCount(){return ce},get particleCount(){return Y},get jointCount(){return tr?.jointCount||0},get materialTable(){return J.materialTable},get reactionTable(){return q},get maxParticleRadius(){return Z},get stepIndex(){return cr},get simTime(){return lr},getStateParams:()=>({...Q,hotLightPos:pr.hotLightPos,hotLightTempK:pr.hotLightTempK}),getResidentBodiesBuffer:()=>tn,getResidentLocalParticlesBuffer:()=>nn,getResidentWorldParticlesBuffer:()=>rn,getResidentMaterialLutBuffer:()=>_t,getResidentSphStateBuffer:()=>an,getResidentSpatialDirectoryBuffer:()=>pn.directoryBuf,getResidentJointsBuffer:()=>tr?.getResidentJointsBuffer()||null,setJointMotor:(e,t)=>tr?.setJointMotor(e,t),getTelemetry:()=>pr,setRuntimeParams:function(e={}){if(!e||typeof e!=`object`||Array.isArray(e))return;Array.isArray(e.gravity)&&(Q.gravity=[...e.gravity]),Array.isArray(e.boxMin)&&(Q.boxMin=[...e.boxMin]),Array.isArray(e.boxMax)&&(Q.boxMax=[...e.boxMax]),e.enableBoxBounds!==void 0&&(Q.enableBoxBounds=!!e.enableBoxBounds),Number.isFinite(Number(e.contactOmega))&&(Q.contactOmega=Number(e.contactOmega));let t=!1;if(e.contactSolver!==void 0){let n=al(e.contactSolver,Q.contactSolver);n!==Q.contactSolver&&(t=!0),Q.contactSolver=n}let n=nu(e.ppfIterations);if(n!==null){let e=Math.max(1,Math.min(24,Math.trunc(n)));e!==Q.ppfIterations&&(t=!0),Q.ppfIterations=e}let r=nu(e.ppfBarrierGap);if(r!==null){let e=Math.max(.004,Math.min(.12,r));e!==Q.ppfBarrierGap&&(t=!0),Q.ppfBarrierGap=e}let i=nu(e.ppfStiffnessScale);i!==null&&(Q.ppfStiffnessScale=Math.max(.1,Math.min(10,i)));let a=nu(e.ppfFrictionScale);if(a!==null&&(Q.ppfFrictionScale=Math.max(0,Math.min(2.5,a))),t&&(pr=Object.freeze({...pr,contactSolver:Q.contactSolver,ppfIterations:Q.ppfIterations,ppfBarrierGap:Q.ppfBarrierGap})),Number.isFinite(Number(e.sphSoundSpeed))&&(Q.sphSoundSpeed=Number(e.sphSoundSpeed)),Number.isFinite(Number(e.sphViscScale))&&(Q.sphViscScale=Number(e.sphViscScale)),Number.isFinite(Number(e.sphTensionScale))&&(Q.sphTensionScale=Number(e.sphTensionScale)),Number.isFinite(Number(e.shockEosGain))&&(Q.shockEosGain=Math.max(0,Number(e.shockEosGain))),Number.isFinite(Number(e.capillaryWettingGain))&&(Q.capillaryWettingGain=Math.max(0,Number(e.capillaryWettingGain))),Number.isFinite(Number(e.emCoilCurrentA))&&(Q.emCoilCurrentA=Math.max(0,Number(e.emCoilCurrentA))),Number.isFinite(Number(e.emFreqHz))&&(Q.emFreqHz=Math.max(10,Number(e.emFreqHz))),Array.isArray(e.emCoilPos)&&(Q.emCoilPos=[...e.emCoilPos]),Number.isFinite(Number(e.emCoilRadius))&&(Q.emCoilRadius=Math.max(0,Number(e.emCoilRadius))),Number.isFinite(Number(e.thermalGain))&&(Q.thermalGain=Number(e.thermalGain)),Number.isFinite(Number(e.fourierScale))&&(Q.fourierScale=Math.max(.01,Number(e.fourierScale))),Number.isFinite(Number(e.fractureGain))&&(Q.fractureGain=Number(e.fractureGain)),Number.isFinite(Number(e.reactionGain))&&(Q.reactionGain=Number(e.reactionGain)),e.waterBathThermal!==void 0&&(Q.waterBathThermal=!!e.waterBathThermal),e.waterBathChemical!==void 0&&(Q.waterBathChemical=e.waterBathChemical===null?null:!!e.waterBathChemical),Number.isFinite(Number(e.bathConvectionNu))&&(Q.bathConvectionNu=Math.max(1,Number(e.bathConvectionNu))),Number.isFinite(Number(e.dragLinear))&&(Q.dragLinear=Number(e.dragLinear)),Number.isFinite(Number(e.floorTempK))&&(Q.floorTempK=Number(e.floorTempK)),Number.isFinite(Number(e.ceilingTempK))&&(Q.ceilingTempK=Number(e.ceilingTempK)),Number.isFinite(Number(e.ambientTempK))&&(Q.ambientTempK=Number(e.ambientTempK)),Number.isFinite(Number(e.floorHeatGain))&&(Q.floorHeatGain=Number(e.floorHeatGain)),Number.isFinite(Number(e.sphereRadius))&&(Q.sphereRadius=Number(e.sphereRadius)),Number.isFinite(Number(e.sphereTempK))&&(Q.sphereTempK=Number(e.sphereTempK)),Array.isArray(e.spherePos)){let t=Math.max(.001,Number(e.sphereDt)||1/60);Q.sphereVel=[(e.spherePos[0]-Q.spherePos[0])/t,(e.spherePos[1]-Q.spherePos[1])/t,(e.spherePos[2]-Q.spherePos[2])/t],Q.spherePrevPos=[...Q.spherePos],Q.spherePos=[...e.spherePos]}Array.isArray(e.sphereVel)&&(Q.sphereVel=[...e.sphereVel])},readSnapshot:async function(){if(ur||Y===0)return{bodies:new Float32Array,worldParticles:new Float32Array,localParticles:new Float32Array};un||(un=e.createBuffer({label:`${G}-bodies-read`,size:ht(J.bodiesData.byteLength,128),usage:au.MAP_READ|au.COPY_DST}),dn=e.createBuffer({label:`${G}-world-read`,size:ht(J.worldPartData.byteLength,48),usage:au.MAP_READ|au.COPY_DST}),fn=e.createBuffer({label:`${G}-local-read`,size:ht(J.localPartData.byteLength,32),usage:au.MAP_READ|au.COPY_DST}));let t=e.createCommandEncoder({label:`${G}-snapshot`});t.copyBufferToBuffer(tn,0,un,0,J.bodiesData.byteLength),t.copyBufferToBuffer(rn,0,dn,0,J.worldPartData.byteLength),t.copyBufferToBuffer(nn,0,fn,0,J.localPartData.byteLength),e.queue.submit([t.finish()]),await Promise.all([un.mapAsync(au.MAP_READ),dn.mapAsync(au.MAP_READ),fn.mapAsync(au.MAP_READ)]);let n=new Float32Array(un.getMappedRange().slice(0)),r=new Float32Array(dn.getMappedRange().slice(0)),i=new Float32Array(fn.getMappedRange().slice(0));try{un.unmap()}catch{}try{dn.unmap()}catch{}try{fn.unmap()}catch{}return{bodies:n,worldParticles:r,localParticles:i}},step:async function({dt:t=1/240,substeps:n=4,readTelemetry:r=!1,asyncTelemetry:i=!1,onTelemetry:a=null}={}){if(ur||Y===0)return pr;let o=Math.max(1,Math.min(24,Math.trunc(n))),s=Math.max(1e-4,Math.min(.012,Number(t)||1/240));if(function(t){let n=new ArrayBuffer(256);new Uint32Array(n,0,8).set([ce,Y,me,he,ge,_e,X,cr]);let r=mr();new Float32Array(n,32,52).set([t,Q.contactOmega,le,Q.sphSoundSpeed,Q.thermalGain,Q.fractureGain,Q.dragLinear,Q.maxSpeed,Q.gravity[0],Q.gravity[1],Q.gravity[2],+!!Q.enableBoxBounds,Q.boxMin[0],Q.boxMin[1],Q.boxMin[2],Q.sphViscScale,Q.boxMax[0],Q.boxMax[1],Q.boxMax[2],Q.sphTensionScale,et[0],et[1],et[2],1/pe,Q.spherePos[0],Q.spherePos[1],Q.spherePos[2],Q.sphereRadius,Q.sphereVel[0],Q.sphereVel[1],Q.sphereVel[2],Q.sphereTempK,Q.floorTempK,Q.ambientTempK,Q.floorHeatGain,q.reactionCount>0?Q.reactionGain:0,+!!Q.waterBathThermal,r,Q.waterBathThermal?Q.bathConvectionNu:1,Q.ceilingTempK,Q.shockEosGain,Q.capillaryWettingGain,Q.emCoilCurrentA,Q.emFreqHz,Q.emCoilPos[0],Q.emCoilPos[1],Q.emCoilPos[2],Q.emCoilRadius,Q.fourierScale,+(Q.contactSolver===il.PPF),0,0]),e.queue.writeBuffer(gt,0,n),pn.writeParams({chartOrigin:[Q.boxMin[0]-le,Q.boxMin[1]-le,Q.boxMin[2]-le],tileMin:[0,0,0]}),Q.contactSolver===il.PPF&&nr.writeParams(t,Q)}(s),r&&!i&&fr&&(await fr.catch(()=>{}),ur))return pr;let c=r&&!dr&&ln.mapState===`unmapped`,l=e.createCommandEncoder({label:`${G}-step-${cr}`}),u=l.beginComputePass({label:`${G}-pass`});for(let e=0;e<o;e+=1){u.setBindGroup(0,mn),u.setPipeline(it.pipeline),u.dispatchWorkgroups(1),u.setPipeline(at.pipeline),u.dispatchWorkgroups(or),pn.encodeBuildInPass(u),u.setBindGroup(0,hn),u.setPipeline(ot.pipeline),u.dispatchWorkgroups(or),u.setBindGroup(0,gn),u.setPipeline(st.pipeline),u.dispatchWorkgroups(or),Q.capillaryWettingGain>.001&&(u.setBindGroup(0,_n),u.setPipeline(ct.pipeline),u.dispatchWorkgroups(or)),q.reactionCount>0&&(Q.reactionGain>0||mr()>0)&&(u.setBindGroup(0,rr),u.setPipeline(lt.pipeline),u.dispatchWorkgroups(or));let e=Q.contactSolver===il.PPF;e&&nr.encodePreStepSnapshot(u),u.setBindGroup(0,ir),u.setPipeline(dt.pipeline),u.dispatchWorkgroups(or),ce>0&&(u.setPipeline(ft.pipeline),u.dispatchWorkgroups(sr)),e&&nr.encodeSolveIntoPass(u),tr&&tr.encodeIntoPass(u,s),cr+=1,lr+=s}u.setBindGroup(0,mn),u.setPipeline(it.pipeline),u.dispatchWorkgroups(1),u.setPipeline(at.pipeline),u.dispatchWorkgroups(or),c&&(u.setBindGroup(0,ar),u.setPipeline(pt.pipeline),u.dispatchWorkgroups(1)),u.end();let d=cr,f=lr;if(c&&(dr=!0,l.copyBufferToBuffer(cn,0,ln,0,64)),e.queue.submit([l.finish()]),c){let e=ln.mapAsync(au.MAP_READ).then(()=>{if(!ur){let e=new Float32Array(ln.getMappedRange(0,64));if(pr=Object.freeze({schema:ru,stepIndex:d,simTime:f,bodyCount:ce,intactBodyCount:Math.round(e[2]),particleCount:Y,rigidParticleCount:Math.round(e[4]),sphLiquidCount:Math.round(e[5]),fracturedCount:Math.round(e[6]),vaporCount:Math.round(e[7]),reactionEventCount:Math.round(e[11]),kineticEnergy:e[0],avgTempK:e[1],linearMomentum:Object.freeze([e[8],e[9],e[10]]),hotLightPos:Object.freeze([e[12],e[13],e[14]]),hotLightTempK:e[15],cellCount:_e,contactSolver:Q.contactSolver,ppfIterations:Q.ppfIterations,ppfBarrierGap:Q.ppfBarrierGap,accuracyTier:F.TIER_2_REPRESENTATIVE_EFFECTIVE,scientificValidation:!1}),typeof a==`function`)try{a(pr)}catch{}}try{ln.unmap()}catch{}}).catch(e=>{if(!i&&!ur&&e?.name!==`AbortError`)throw e}).finally(()=>{dr=!1,fr===e&&(fr=null)});fr=e,i||await e}return pr},dispose:function(){if(!ur){ur=!0;try{nr?.dispose()}catch{}try{tr?.dispose()}catch{}try{pn?.dispose()}catch{}for(let e of[gt,_t,en,tn,nn,rn,an,on,sn,cn,ln,un,dn,fn])try{e?.destroy()}catch{}}}})}var nd=(e,t=0,n=0,r=0,i=1)=>({radius:e,localPos:[t,n,r],mass:i});function rd(e,t){let n=new Q,r=new Q,i=0;for(let e of t)n.addScaledVector(r.fromArray(e.localPos),e.mass),i+=e.mass;n.divideScalar(i);for(let e of t)r.fromArray(e.localPos).sub(n).toArray(e.localPos);e.add(n)}function id(e,t){let n=new q().setFromEuler(new tn(-e.angle,-t,0,`YXZ`)),r=fs.map(e=>({...e,localPos:new Q(...e.localPos).applyQuaternion(n).toArray()}));r.push(nd(.072));for(let e=0;e<6;e++){let t=e*Math.PI/3,i=new Q(0,.147*Math.cos(t),.147*Math.sin(t)).applyQuaternion(n);r.push(nd(.057,i.x,i.y,i.z,.27))}return r}function ad(e){let t=[],n=[],r=[],i=e.model===`cruiser`?.07:0;for(let a of[-1,1]){for(let e of[-.285,-.115,.055,.225,.395])t.push(nd(.129,a*.092,-.026,e)),t.push(nd(.106,a*.082,.084,e));for(let e of[-.253,-.122])t.push(nd(.111,a*.084,.262,e,.48));for(let e of[.14,.273,.407])t.push(nd(.078,a*.069,.18-i,e,.44));for(let e of[.3,.396,.492,.588,.684,.78,.876])t.push(nd(.067,a*.274,-.162-e*.062,e,.12));for(let e of[-.077,.105])for(let t of[-.078,.05])n.push(nd(.122,a*.129,t,e));for(let t=1;t<=5;t++){let r=t/6;n.push(nd(.05,a*.117,-.53*r,.07-(e.front.arm-.49)*r,.24))}for(let e of[-.149,.016,.181])r.push(nd(.112,a*.118,e*.12,e))}for(let t=-.24;t<=.241;t+=.06)n.push(nd(.034,t*Math.cos(e.steer),.12,.1+t*Math.sin(e.steer),.085));for(let e=-.16;e<=.161;e+=.08)n.push(nd(.051,e,.178,.004,.04)),n.push(nd(.05,e,.242,.047,.04));return{frame:t,nose:n,tail:r}}var od={arm:.318,fore:.348,leg:.423,calf:.443},sd=()=>new Q,cd=()=>({shoulder:sd(),elbow:sd(),hand:sd(),hip:sd(),knee:sd(),ankle:sd()});function ld(){return{L:cd(),R:cd(),pelvis:sd(),spine:sd(),neck:sd(),torso:sd(),head:sd()}}var ud=sd(),dd=sd();function fd(e,t,n,r,i,a,o,s){ud.subVectors(n,e);let c=Math.max(Math.abs(r-i)+1e-5,Math.min(r+i-1e-5,ud.length()));ud.normalize(),n.copy(e).addScaledVector(ud,c);let l=(r*r-i*i+c*c)/(2*c),u=Math.sqrt(Math.max(0,r*r-l*l));dd.set(a,o,s),dd.addScaledVector(ud,-dd.dot(ud)).normalize(),t.copy(e).addScaledVector(ud,l).addScaledVector(dd,u)}function pd(e,t=ld()){let n=e.bike,r=n.leanX||0,i=n.leanY||0,a=n.model===`cruiser`,o=a?.92:n.model===`dirt`?1.02:.99,s=a?-.16:n.model===`sport`?.26:0,c=Math.min(.84,.43+s+(a?.2:.31)*i),l=e.weapon===`chain`&&e.aimLow,u=e.attackTimer>0&&(e.weapon!==`chain`||l)?e.attackSide*Math.sin(Math.PI*e.attackTimer/.34):0,d=-.225*r-(l?.39:.235)*u,f=Math.sin(d),p=Math.cos(d);t.pelvis.set(r*.04,o,.18-.052*i);let m=(od.arm+od.fore-.004)**2;for(let r of[-1,1]){if(e.attackSide===r&&e.attackTimer>0)continue;let i=r*.36,a=t.pelvis.x+r*.228*p-i*Math.cos(n.steer),s=o+r*.228*f-1.02,l=t.pelvis.z+.46-i*Math.sin(n.steer),u=e=>{let t=.43*Math.cos(e);return(a-f*t)**2+(s+p*t)**2+(l-.43*Math.sin(e))**2};if(u(c)<=m)continue;let d=c,h=1.18;for(let e=0;e<9;e++){let e=(d+h)/2;u(e)>m?d=e:h=e}c=h}let h=Math.cos(c),g=Math.sin(c);t.tuck=c,t.shift=d;let _=(e,n,r=0)=>e.copy(t.pelvis).addScaledVector(ud.set(-f*h,p*h,-g),n).addScaledVector(dd.set(0,g,h),r);_(t.spine,.11),_(t.torso,.266),_(t.neck,.512),_(t.head,.651,-.031);for(let i of[-1,1]){let o=i<0?t.L:t.R;_(o.shoulder,.43),o.shoulder.x+=i*.228*p,o.shoulder.y+=i*.228*f,o.hip.copy(t.pelvis),o.hip.x+=i*.217-r*.024,o.hip.y-=.022;let s=e.attackSide===i&&e.attackTimer>0?Math.sin(Math.min(1,e.attackTimer/.34)*Math.PI):0,c=e.kickSide===i&&e.kickTimer>0?Math.sin(Math.min(1,e.kickTimer/.32)*Math.PI):0,u=i*.36;if(o.hand.set(u*Math.cos(n.steer)+i*.62*s,1.02+.25*s,-.46+u*Math.sin(n.steer)+s*.32),s&&e.weapon===`chain`){let t=Math.PI*(1-e.attackTimer/.34);l?(o.hand.x+=i*(.2*s-.26*Math.sin(t*2)),o.hand.y+=.02*Math.sin(t*2)-.13*s):(o.hand.x-=i*.29*Math.sin(t*2),o.hand.y+=.36*Math.sin(t*2)),o.hand.z-=.18*s}s&&e.aimLow&&e.weapon!==`chain`&&(o.hand.y-=.4*s),o.ankle.set(i*(.309+.69*c),.394+.28*c,(a?-.07:.118)-.22*c),fd(o.shoulder,o.elbow,o.hand,od.arm,od.fore,i*(.78+.6*Math.abs(r)),-.67,1),fd(o.hip,o.knee,o.ankle,od.leg,od.calf,i*.31,0,-1)}return t}var md=.069,hd=.007,gd=new Q(0,-1,0),_d=new Q(0,1,0),ef=()=>new Q;function tf(e){let t=2*Math.PI*e;return new Q(.022*Math.cos(t),.0415*Math.sin(t),0)}function nf(e,t,n){let r=td(t,{...function(e){let t=[],n=[];for(let r=0;r<16;r++){let i=e.rings[r],a=Array.from({length:16},(e,t)=>({radius:hd,mass:1,localPos:tf(t/16).toArray()}));t.push({materialKey:`Fe`,shapeId:10,particles:a,mass:e.mass,position:i.pos.toArray(),velocity:i.vel.toArray(),quaternion:i.quat.toArray(),angularDrag:.22}),n.push({type:mi.BALL_SOCKET,bodyA:r,bodyB:r-1,anchorA:[0,md/2,0],anchorB:r?[0,-.0345,0]:e.grip.toArray(),compliance:1e-8})}let r=ad(e.bike),i=[];for(let[e,t,n]of[[r.frame,.61,0],[r.nose,.9,-.56]])for(let r of e)i.push(nd(r.radius,r.localPos[0],r.localPos[1]+t,r.localPos[2]+n));for(let{knee:t,ankle:n}of[e.pose.L,e.pose.R])for(let e=0;e<=5;e++)i.push(nd(.071,...n.clone().lerp(t,e/5).toArray()));let a=ef();return rd(a,i),t.push({materialKey:`Fe`,shapeId:10,particles:i,isStatic:!0,position:a.toArray()}),{rigidBodySpecs:t,jointSpecs:n}}(e),materialTable:mr(n,[`Fe`]),label:`rash-chain`,boxMin:[-4,0,-4],boxMax:[4,5,4],gravity:[0,-9.81,0],thermalGain:0,waterBathThermal:!1,fractureGain:0,contactSolver:`ppf`,sphereRadius:0,ppfIterations:3,ppfBarrierGap:.004,jointIterations:10,maxSpeed:45,dragLinear:.75}),i=t.createBuffer({size:2048,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),a=e.anchors[0].clone(),o=ef(),s=new q,c=new Float32Array(3),l=!1,u=!1,d=0;e.backend=`ulg-toychest`;function f(){u||(u=!0,r.dispose(),i.destroy())}return{step:function(n,p){if(d=Math.min(d+n,.05),l||u)return;l=!0;let m=d;d=0;let h=Math.ceil(m*300);r.setRuntimeParams({gravity:p.toArray()});for(let[n,i]of e.rings.entries()){if(!i.push)continue;let a=i.vel.clone().multiplyScalar(e.mass).add(i.push);t.queue.writeBuffer(r.getResidentBodiesBuffer(),(32*n+8)*4,new Float32Array(a.toArray())),i.push=null}let g=[];for(let n=1;n<=h;n++)o.lerpVectors(a,e.grip,n/h).toArray(c),t.queue.writeBuffer(r.getResidentJointsBuffer(),32,c),g.push(r.step({dt:m/h,substeps:1}));a.copy(e.grip),e.anchors[0].copy(e.grip);let _=t.createCommandEncoder();_.copyBufferToBuffer(r.getResidentBodiesBuffer(),0,i,0,2048),t.queue.submit([_.finish()]),Promise.all([...g,i.mapAsync(GPUMapMode.READ)]).then(()=>{if(u)return;let t=new Float32Array(i.getMappedRange());e.rings.forEach((n,r)=>{let i=r*32;if(n.last.copy(n.pos),n.pos.fromArray(t,i),n.quat.fromArray(t,i+4).multiply(s.fromArray(t,i+28)).normalize(),n.vel.fromArray(t,i+8).divideScalar(e.mass),!Number.isFinite(n.pos.lengthSq()+n.vel.lengthSq()))throw Error(`Invalid chain pose`);e.anchors[r+1].copy(gd).multiplyScalar(md/2).applyQuaternion(n.quat).add(n.pos)}),i.unmap(),e.interval=m,e.steps+=h,e.version++}).catch(t=>{u||(e.error=String(t),f())}).finally(()=>{l=!1})},dispose:f}}var rf=ef(),af=ef(),of=ef();function sf(e,t,n,r){let i=e.chain||=function(e){return{rings:Array.from({length:16},(e,t)=>({pos:ef(),vel:ef(),last:ef(),quat:new q,twist:new q().setFromAxisAngle(_d,t%2*Math.PI/2)})),grip:ef(),anchors:Array.from({length:17},ef),pose:ld(),mass:464e-6*e.getMaterialInfo(`Fe`).rho0/16,backend:`reduced`,error:null,steps:0,side:0,version:0,active:0}}(r);i.bike=e.bike;let a=e.attackSide||1,o=pd(e,i.pose)[a<0?`L`:`R`].hand;i.grip.copy(o),i.grip.x+=.035*a,i.side!==a&&function(e,t){e.gpu?.dispose(),e.gpu=null,e.side=t,e.backend=`reduced`,e.anchors[0].copy(e.grip),e.rings.forEach((t,n)=>{let r=e.anchors[n],i=e.anchors[n+1],a=Math.min(md,Math.max(0,r.y-2*hd));i.set(r.x,r.y-a,r.z+Math.sqrt(Math.max(0,md*md-a*a))),t.pos.lerpVectors(r,i,.5),t.last.copy(t.pos),t.vel.set(0,0,0),t.push=null,t.quat.setFromUnitVectors(gd,af.subVectors(i,r).normalize()).multiply(t.twist)})}(i,a);let s=e.speedMs,c=e.rollRad,l=.0011025*s*Math.abs(s)/i.mass;if(of.set(-9.81*Math.sin(c)-s*e.bike.yawRate,-9.81*Math.cos(c),l+9.81*Math.sin(e.bike.pitch)),i.active=e.attackTimer>0?.85:Math.max(0,i.active-t),n&&i.active&&!i.error)try{return i.gpu||=nf(i,n,r),i.gpu.step(t,of),i}catch(e){i.error=String(e)}return i.gpu&&(i.gpu.dispose(),i.gpu=null,i.backend=`reduced`),function(e,t){let{rings:n,anchors:r}=e,i=Math.ceil(t*120),a=t/i;for(let e of n)e.last.copy(e.pos);for(let t=0;t<i;t++){r[0].copy(e.grip);for(let t=1;t<=16;t++){let i=n[t-1];i.push&&=(i.vel.addScaledVector(i.push,1/e.mass),null),i.vel.addScaledVector(of,a).multiplyScalar(Math.exp(-a*1.3)),i.pos.copy(r[t]),r[t].addScaledVector(i.vel,a)}for(let e=0;e<10;e++)for(let e=1;e<=16;e++){rf.subVectors(r[e],r[e-1]);let t=rf.length();t<1e-8||(rf.multiplyScalar((1-md/t)/(e===1?1:2)),r[e].sub(rf),e>1&&r[e-1].add(rf),r[e].y=Math.max(hd,r[e].y))}n.forEach((e,t)=>{e.vel.subVectors(r[t+1],e.pos).divideScalar(a).clampLength(0,35),e.pos.lerpVectors(r[t],r[t+1],.5),af.subVectors(r[t+1],r[t]).normalize(),e.quat.setFromUnitVectors(gd,af).multiply(e.twist)})}e.interval=t,e.version++}(i,t),i}function cf(e){e.chain?.gpu?.dispose(),e.chain=null}function lf(e,t,n){let r=Math.sin(e*132.59+t*74.31+n)*3893.212;return r-Math.floor(r)}function uf(e,t,n,r,i,a){if(e.world)return function(e,t,n,r){let i=e.climate===`forest`?14:e.climate===`desert`?36:21;for(let a=Math.floor((t.x-n)/i);a<=(t.x+n)/i;a++)for(let o=Math.floor((t.z-n)/i);o<=(t.z+n)/i;o++){let s=lf(a,o,e.seed);if(s<.26)continue;let c=(a+s)*i,l=(o+lf(a,o,e.seed+29))*i;if(Math.abs(c-t.x)>n||Math.abs(l-t.z)>n)continue;let{y:u,dist:d,dx:f,dz:p}=e.world.ground(c,l);if(d<e.halfWidth+4||u<1||Math.hypot(f,p)>.58||e.climate===`alpine`&&u>1780+s*310)continue;let m=.58+.52*lf(a,o,e.seed+11);r(0,0,(e.treeKind===`redwood`?.84:.35)*m,m,s*6.28,{x:c,y:u,z:l})}}(e,a||e.world.sample(t,n),r,i);let o=e.treeKind===`redwood`,s=o?15:26,c=Math.floor((t-r)/s),l=Math.floor((t+r)/s),u=Math.max(0,Math.floor((Math.abs(n)-r-13)/s)),d=Math.floor((Math.abs(n)+r-13)/s),f=o?.84:e.hasOcean?.39:.32;for(let a=u;a<=d;a++)for(let o=e.hasOcean?1:-1;o<=1;o+=2){let u=o*(a+1);for(let d=c;d<=l;d++){let c=lf(d,u,e.seed);if(c<.17)continue;let l=o*(13+s*(a+.76*lf(d,u,e.seed+3)));if(Math.abs(n-l)>r)continue;let p=(d+.08+c*.84)*s;if(Math.abs(t-p)>r)continue;let m=.68+.61*lf(d,u,e.seed+11);i(p,l,f*m,m,c*6.28)}}}function df(e,t){if(t&&Math.abs(e.startX)>6.75)return function(e,t){let n=lo(t,e.startS,e.startX).y,r=[],i=new Map,a=ma/2;for(let o=-8;o<=8;o++)for(let s=-5;s<=5;s++){let c=o*ma,l=s*ma,u=lo(t,e.startS-c,e.startX+l),d=Math.abs(e.startX+l)<=a,f=d?0:u.cross,p=Math.atan(u.grade),m=u.y-n,h=new Q(-f,1,u.grade).normalize(),g=new q().setFromUnitVectors(new Q(0,1,0),h),_=a*Math.sqrt(1+f*f+u.grade*u.grade),v=new Q(l,m,c).addScaledVector(h,-_);r.push({shapeId:0,renderScale:_,position:v.toArray(),quaternion:g.toArray(),isStatic:!0,mass:0,materialKey:d?ir:`SiO2`,particles:[{mass:1,radius:_,localPos:[0,0,0]}]}),i.set(20*o+s,{x:l,y:m,z:c,rise:f,pitch:p,grade:u.grade})}function o(e,t=0){let n=Math.max(-8,Math.min(8,Math.round(e/ma))),r=Math.max(-5,Math.min(5,Math.round(t/ma))),a=i.get(20*n+r);return{height:a.y+a.grade*(a.z-e)+a.rise*(t-a.x),pitch:a.pitch}}return uf(t,e.startS,e.startX,46,(t,n,i)=>{let a=n-e.startX,s=e.startS-t,c=Math.ceil(4/i);r.push({position:[a,o(s,a).height+2,s],shapeId:10,materialKey:`C10H14O5`,mass:0,isStatic:!0,particles:Array.from({length:c},(e,t)=>({mass:1,radius:i,localPos:[0,4*(t/(c-1)-.5),0]}))})}),{at:o,bodies:r,min:[-72,-85,-112],max:[72,90,112]}}(e,t);let n=t?lo(t,e.startS).y:0,r=r=>t?lo(t,e.startS+r).y-n:0,i=[],a=[];for(let t=-15;t<36;t++){let n=r(t*ma),o=r((t+1)*ma),s=Math.atan2(o-n,ma),c=ma/(2*Math.cos(s)),l=new q().setFromAxisAngle(new Q(1,0,0),s);i.push({y0:n,y1:o,pitch:s});for(let r of[-1,0,1])a.push({materialKey:r?`SiO2`:ir,shapeId:0,renderScale:c,position:[r*ma-e.startX,(n+o-ma)*.5,-(t+.5)*ma-c*Math.sin(s)],quaternion:l.toArray(),isStatic:!0,mass:0,particles:[{mass:1,radius:c,localPos:[0,0,0]}]})}return{bodies:a,at:function(e){let t=Math.max(0,Math.min(i.length-1e-6,15-e/ma)),{y0:n,y1:r,pitch:a}=i[Math.floor(t)];return{height:n+(r-n)*(t%1),pitch:a}}}}function ff(e,t,n=0){e.road??=df(e,t);let r=new Q(1,0,0),i=new q;for(let t of e.parts){let{height:a,pitch:o}=e.road.at(t.car?t.pos.z:n,t.pos.x);if(i.setFromAxisAngle(r,o),t.car){let e=t.pos.sub(t.origin.clone().applyQuaternion(t.quat));t.quat.premultiply(i),e.add(t.origin.clone().applyQuaternion(t.quat)),t.pos.y+=a}else t.pos.applyQuaternion(i),t.pos.z+=n,t.pos.y+=a,t.quat.premultiply(i);t.vel.applyQuaternion(i),t.omega.applyQuaternion(i),t.lastVel?.copy(t.vel),Object.assign(e.bodies[t.index],{shapeId:10,position:t.pos.toArray(),velocity:t.vel.toArray(),quaternion:t.quat.toArray(),angularVelocity:t.omega.toArray()})}}function pf(e,t){return e.road?e.road.at(t.z,t.x).height:0}var mf=e=>e.kind===`van`?2.4:2.1;function hf(e){return e.kind===`van`?.26:.18}function gf(e,t,n){let r=.195,i=.335,a=e?.016:.012,o=e?.006:.004,s=Math.PI*((i*i-(i-a)**2)*.23+2*((i-a)**2-r*r)*.006),c=Math.PI*(r*r-(r-o)**2)*.23,l=Math.PI*(.135**2-.053**2)*(e?.045:.032);return s*n+(c+l)*t}function _f(e,t,n,r){for(let i of t){let t=e.startS-i.s;if(i.wreckTimer>0||t>130||t<-360)continue;let a=i.kind===`van`,o=mf(i),s=[],c=(e,t,n,r,i=1)=>s.push({localPos:[e,t,n],radius:r,mass:i});for(let e of[-.63,0,.63]){for(let t=-3;t<=3;t++)c(e,.622,t*(o-.346)/3,.346);for(let t of a?[1.14,1.64]:[1.13])for(let n=-2;n<=2;n++)c(e,t,.24+n*(a?.74:.49),.32,.35)}for(let e of[-1,1]){for(let t=-7;t<=7;t++)c(t*.865/7,.42,e*o,.075,.066);for(let t=-3;t<=3;t++)c(t*.254,.82,e*(o-.151),.174,.15);c(e*.988,1.06,-.85,.092,.036)}let l=hf(i)*n,u=gf(a,n,r),d=s.reduce((e,t)=>e+t.mass,0);for(let e of s)e.mass*=(l-4*u)/d;let f=(a?1.36:1)*180;for(let e of s)e.mass*=1-f/(l-4*u);let p=s.filter(e=>e.radius===.346&&e.localPos[2]<-.85);for(let e of p)e.mass+=f/p.length;for(let e of[-.895,.895])for(let t of[-1,1])for(let n=0;n<12;n++){let r=n*Math.PI/6;c(e,.34+.22000000000000003*Math.cos(r),t*o*.64+.22000000000000003*Math.sin(r),.115,u/12)}let m=new Q,h=0;for(let e of s)h+=e.mass,m.addScaledVector(new Q(...e.localPos),e.mass);m.divideScalar(h);for(let e of s)new Q(...e.localPos).sub(m).toArray(e.localPos);let g=new q().setFromAxisAngle(new Q(0,1,0),i.oncoming?Math.PI:0),_=m.clone().applyQuaternion(g).add(new Q(i.lateral-e.startX,0,t)),v=new Q(0,0,-i.speedMs),y={index:e.bodies.length,name:i.id,car:i,pos:_,vel:v,quat:g,omega:new Q,mass:l,origin:m,radius:m.y,materialKey:`Fe`,halfLength:o};e.vehicles.set(i.id,y),e.parts.push(y),e.bodies.push(y.spec={shapeId:10,particles:s,mass:l,materialKey:`Fe`,velocity:v.toArray(),position:_.toArray(),quaternion:g.toArray(),linearDrag:0,angularDrag:.09})}}function ep(e){let t=new Q,n=new Q,r=e.blocked||=new Uint8Array(e.parts.length**2),i=(t,n)=>Math.min(t.index,n.index)*e.parts.length+Math.max(t.index,n.index);r.fill(0);for(let t of e.links)t.broken||(r[i(t.a,t.b)]=1);for(let a of e.parts)for(let o of e.parts){if(o.index>=a.index||r[i(o,a)])continue;let s=t=>t.extent??=Math.max(...e.bodies[t.index].particles.map(e=>Math.hypot(...e.localPos)+e.radius)),c=s(a)+s(o);if(!(o.pos.distanceToSquared(a.pos)>c*c))for(let r of e.bodies[a.index].particles){n.fromArray(r.localPos).applyQuaternion(a.quat).add(a.pos);for(let i of e.bodies[o.index].particles){t.fromArray(i.localPos).applyQuaternion(o.quat).add(o.pos).sub(n);let e=t.length(),s=r.radius+i.radius;if(e>=s)continue;e<1e-8&&t.set(1,0,0);let c=(s-e)/((1/o.mass+1/a.mass)*(e||1));o.pos.addScaledVector(t,c/o.mass),a.pos.addScaledVector(t,-c/a.mass),n.addScaledVector(t,-c/a.mass)}}}}function tp(e){for(let{car:t,pos:n,origin:r,quat:i}of e.vehicles.values()){let a=n.clone().sub(r.clone().applyQuaternion(i)),o=e.road?.mapped&&e.road.locate(a);t.s=o?o.s:e.startS-a.z,t.lateral=o?o.lateral:e.startX+a.x}}var np=l(sr);function rp(e,t){let n=t.getMaterialInfo(sr),r=9*n.kVol*n.gShear/(3*n.kVol+n.gShear);return e.fracture>0||e.strain*r>np.yieldPa}var ip=l(or),ap=.5*ip.yieldPa**2/ip.youngsModulusPa,op={head:.003,torso:.016},sp=new Q,cp=new Q,lp=new Q;function up(e,t,n){if(e.pos.distanceToSquared(t.pos)>36)return!1;let r=t.quat.clone().invert(),i=n.clone().applyQuaternion(r),a=(t.previousQuat||t.quat).clone().invert();for(let n of e.particles){sp.fromArray(n.localPos).applyQuaternion(e.quat).add(e.pos).sub(t.pos).applyQuaternion(r),cp.fromArray(n.localPos).applyQuaternion(e.previousQuat||e.quat).add(e.previousPos||e.pos).sub(t.previousPos||t.pos).applyQuaternion(a).sub(sp);let o=cp.lengthSq();for(let e of t.spec.particles){lp.fromArray(e.localPos).sub(sp);let t=lp.dot(cp),r=n.radius+e.radius+.004,a=lp.lengthSq()-r*r,s=t*t-o*a;if(s<0)continue;let c=1;if(o>1e-12){let e=Math.sqrt(s);if(t+e<0||t-e>o)continue;c=Math.min(1,(t+e)/o)}else if(a>0)continue;if(lp.addScaledVector(cp,-c).dot(i)<0)return!0}}return!1}function dp(e,t,n){if(!(n.lengthSq()<=1))for(let r of e.vehicles.values())e.riderHits.has(r.name)||t.materialKey!==`Ca10P6O26H2`&&e.hitCars.has(r.name)||up(t,r,n)&&(e.hitCars.add(r.name),t.materialKey===`Ca10P6O26H2`&&e.riderHits.add(r.name))}var fp=new Q;function pp(e,t){for(let n of e.parts)n.car||(fp.subVectors(n.vel,n.previousVel),fp.y+=9.81*t,dp(e,n,fp))}function mp(e,t,n=!1){e.loadTime=(e.loadTime||0)+t;for(let r of e.parts){if(r.car)continue;let i=r.vel.clone().sub(r.lastVel);i.y+=9.81*t,r.lastVel.copy(r.vel);let a=i.length();if(n||dp(e,r,i),r.materialKey!==`Ca10P6O26H2`&&r.materialKey!==`Fe`&&r.materialKey!==`Al`)continue;a>r.peak&&(r.materialKey===`Ca10P6O26H2`&&e.backend!==`cpu`&&oa(e,r,i,a),r.peak=a,r.direction=i.normalize().applyQuaternion(r.quat.clone().invert()));let o=op[r.name];if(!o)continue;if(a<1){r.load=0;continue}let s=.5*r.mass*a**2/(ap*o);e.trauma+=Math.max(0,s-r.load),r.load=Math.max(r.load,s),e.trauma>=1&&(e.response=null)}}var hp=Math.sqrt(3);function gp(e,t,n){let r=function(e,t){let n=t.pos.clone(),r=e.road?.at(n.z,n.x);n.y-=r?.height||0;let i=t.vel.clone();r&&(i.y+=i.z*Math.tan(r.pitch)-i.x*(r.dx||0));let a=Math.max(0,t.peak||0),o=(t.direction?.clone()||new Q(0,1,0)).applyQuaternion(t.quat),s=new Q(+(Math.abs(o.y)>.8),Math.abs(o.y)>.8?0:1,0).cross(o).normalize(),c=o.clone().cross(s),l=.031/3,u=Math.min(.068,t.radius*.77),d=[];for(let e=0;e<64;e++){let r=e*Math.PI*(3-Math.sqrt(5)),f=u*Math.sqrt((e*17%64+.5)/64),p=s.clone().multiplyScalar(f*Math.cos(r)).addScaledVector(c,f*Math.sin(r)),m=.4*u+e%5*l,h=p.clone().addScaledVector(o,-m),g=n.clone().add(h);g.y=Math.max(l,g.y);let _=t.omega.clone().cross(h).add(i);_.addScaledVector(h.normalize(),Math.min(4,a*.095)*m/u),d.push({materialKey:`H2O`,position:g.multiplyScalar(3).toArray(),velocity:_.multiplyScalar(hp).toArray(),radius:l*3})}return d}(e,n),i=td(t,{label:`road-liquid`,freeFluidParticles:r,materialTable:a([`H2O`]),boxMin:[-180,0,-960],boxMax:[180,135,540],waterBathThermal:!1,thermalGain:0,sphereRadius:0,contactSolver:`hertz-mindlin`,contactOmega:220,maxSpeed:110*hp}),o=r.length*12*4,s=t.createBuffer({size:o,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),c=!1,l=0,u=0;e.drops=r.map(e=>new Q(...e.position).divideScalar(3)),e.stopLiquid=()=>{e.stepLiquid=e.stopLiquid=null,s.destroy(),i.dispose()},e.stepLiquid=n=>{if(l=Math.min(.05,l+n),c||e.closed)return;c=!0;let r=l*hp,a=Math.ceil(r*200),d=i.step({dt:r/a,substeps:a});l=0;let f=t.createCommandEncoder();f.copyBufferToBuffer(i.getResidentWorldParticlesBuffer(),0,s,0,o),t.queue.submit([f.finish()]),Promise.all([d,s.mapAsync(GPUMapMode.READ)]).then(()=>{if(e.closed)return;let t=new Float32Array(s.getMappedRange()),n=!0;e.drops.forEach((e,i)=>{let a=i*12,o=t[a]/3,s=t[a+1]/3,c=t[a+2]/3,l=(o-e.x)**2+(s-e.y)**2+(c-e.z)**2;(s>.016||l>(.08*r/hp)**2)&&(n=!1),e.set(o,s,c)}),s.unmap(),(u=n?u+r/hp:0)>.24&&e.stopLiquid()}).catch(t=>{e.closed||(e.error=String(t),e.stepLiquid=null)}).finally(()=>{c=!1})}}var _p=.024*12;async function em(e,t,n){let r=n.length*245,i=Math.ceil(Math.sqrt(n.length)),a=Math.ceil(n.length/i),o=[i*_p/2,a*_p/2,_p/2],s=new Float32Array(r*32),c=new Uint32Array(r*4),l=new Float32Array(r*8),u=0;for(let[e,r]of n.entries()){let n=(e%i+.5)*_p-o[0],a=(Math.floor(e/i)+.5)*_p-o[1],d=r.materialKey===or,f=t.getMaterialInfo(d?sr:`Al`),p=t.getMaterialInfo(`H2O`);for(let t=-3;t<=3;t++)for(let i=-3;i<=3;i++)for(let o=-2;o<=2;o++,u++){let m=d&&Math.abs(i)<3&&Math.abs(t)<3&&Math.abs(o)<2?p:f,h=.009,g=(h*2)**3,_=Math.exp(-(i*i+t*t)/8)*(2-o)/4*r.peak;s.set([i*.018+n,t*.018+a,o*.018,g*m.rho0,0,0,_,g,1,0,0,1,0,1,0,0,0,0,1,h,0,0,0,0,0,0,0,0,0,0,0,300],u*32),c.set([m.index,e+1,0,0xffffffff],u*4),l.set([h,h,h,0,1,0,0,0],u*8)}}let d=k(e,{label:`moto-crush`,domainMinM:o.map(e=>-e),domainMaxM:o,gridDims:[4,4,4],gravityY:0,enableMpm:!0,mpmParticlesInit:s,mpmMetaInit:c,mpmGeomInit:l,mpmCapacity:r,mpmGridDims:[i*12,a*12,12],mpmMeltGridDims:[4,4,4],customMaterialPacked:t.unifiedPacked,customMaterialBank:t}),f,p;try{(f=z(d,{substeps:16,enableShellSpawning:!1,floorYM:-o[1],fluidFsiDragCd:0,xpbdIters:0})).prepareStep(d,.0016);let t=e.createCommandEncoder();f.encodeStep(t,d,.0016),p=e.createBuffer({size:s.byteLength,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),t.copyBufferToBuffer(d.mpmParticlesBuf,0,p,0,s.byteLength),e.queue.submit([t.finish()]),await p.mapAsync(GPUMapMode.READ);let r=new Float32Array(p.getMappedRange());return n.map(({name:e,peak:t,direction:n},i)=>{let a=[],o=i*245,c=0,l=0;for(let e=o;e<o+245;e++){let t=r[e*32+2]-s[e*32+2];if(!Number.isFinite(t))throw Error(`Non-finite MLS-MPM displacement`);a.push(t),c+=t/245,l=Math.max(l,r[e*32+27])}let u=a.map(e=>e-c),d=0;for(let e=1;e<u.length;e++)e%5&&(d=Math.max(d,Math.abs(u[e]-u[e-1])/.018));return{name:e,speed:t,direction:n,field:u,peak:Math.max(...u),fracture:l,strain:d}})}finally{p?.destroy(),f?.dispose(),d.dispose()}}var tm=l(or).yieldPa;function nm(e,t){return tm*(Math.PI*(e**4-(e*.66)**4)/(4*e))*.006/t}var rm=(e=0,t=0,n=0)=>new Q(e,t,n);function im(e,t,n,r=[]){let i=e.bike,a={},o=[],s=[],c=rm(t.nx,0,t.nz),l=new q().setFromEuler(new tn(e.pitchRad,-i.heading,e.rollRad,`YXZ`)),u=rm(e.lateralVel,e.yAir?e.vyAir:0,-e.speedMs),d=rm(i.pitchRate,-i.yawRate,i.rollRate),f=n.mass(e),p=t.car||t.rider?0:t.impulse,m=rm(0,.68,0),h=e.yAir+.25*(1-Math.cos(e.rollRad));function g(e,t,n,r,i,s=rm()){let c=rm(...t);rd(c,r);let f=c.clone().sub(m).applyQuaternion(l),p=c.clone().applyQuaternion(l);p.y+=h;let g=u.clone().add(d.clone().cross(f)),_=s.clone().applyQuaternion(l).add(d),v=o.length;return o.push({shapeId:10,position:p.toArray(),mass:n,particles:r,materialKey:i,quaternion:l.toArray(),velocity:g.toArray(),angularVelocity:_.toArray(),angularDrag:.18}),a[e]={index:v,name:e,origin:c,pos:p,particles:r,vel:g,omega:_,quat:l.clone(),mass:n,radius:r[0].radius,materialKey:i}}function _(t,n,r,i,o=0,c=!1,l={}){let u=a[t],d=a[n],f=rm(...r);u.materialKey!==`Ca10P6O26H2`&&(o*=is(e.bike).section),s.push({bodyA:u.index,bodyB:d.index,type:i,anchorA:f.clone().sub(u.origin).toArray(),anchorB:f.clone().sub(d.origin).toArray(),axisA:[1,0,0],axisB:[1,0,0],damping:.15,breakImpulse:o,broken:c,...l})}let{frame:v,nose:y,tail:b}=ad(i),x=cn(i.model).filter(e=>!(i.damage.lost&an[e].bit)),S=x.reduce((e,t)=>e+an[t].mass,0),C=i.damage.lost&an.tail.bit?0:an.tail.mass;g(`frame`,[0,.63,.02],f-74-11-C-S-i.front.mass-i.rear.mass,v,`Fe`),g(`nose`,[0,.9,-.56],11,y,`Al`),C&&g(`tail`,an.tail.center,C,b,`Al`);for(let e of x){let t=an[e];g(e,t.center,t.mass,fn(t),`Al`)}for(let e of[`front`,`rear`]){let t=i[e],n=e===`front`?i.steer:0,r=rm(Math.cos(n),0,Math.sin(n)),a=g(e,[0,.34+t.travel,-t.arm],t.mass,id(t,n),ar,r.clone().multiplyScalar(-t.omega));a.axis=r.toArray(),a.rotation=new tn(-t.angle,-n,0,`YXZ`)}_(`frame`,`nose`,[0,.83,-.42],mi.BREAKABLE_WELD,190),C&&_(`frame`,`tail`,[0,.78,.41],mi.BREAKABLE_WELD,148);for(let e of x){let t=e===`topBox`,r=n.yieldPa/Math.sqrt(3),i=2*Math.PI*(t?.0018:.0021)**2;_(t?`tail`:`frame`,e,an[e].mount,mi.BREAKABLE_WELD,r*i*.006)}_(`nose`,`front`,a.front.origin.toArray(),mi.REVOLUTE_HINGE,330,!1,{axisA:a.front.axis,axisB:a.front.axis}),_(`frame`,`rear`,a.rear.origin.toArray(),mi.REVOLUTE_HINGE,465);let w=t.nz>=0?[a.front,a.nose,a.frame]:[a.rear,a.tail,a.frame].filter(Boolean),T=w.reduce((e,t)=>e+t.mass,0);for(let e of w)e.vel.addScaledVector(c,p/T);let E=pd(e);function D(e,t,n,r,i,a,o,s){let c=nm(r,i);_(e,t,n,mi.REVOLUTE_HINGE,c,!1,{limitMin:a,limitMax:o,damping:s}),_(e,t,n,mi.BALL_SOCKET,c*2.8,!1,{compliance:21e-6})}g(`pelvis`,E.pelvis.toArray(),14,[nd(.099,-.09),nd(.099,.09)],or),g(`torso`,E.torso.toArray(),26,function(e){let t=[],n=new tn(-e.tuck,0,e.shift,`ZXY`);for(let e of[-.088,.088])for(let r of[-.115,.024,.139]){let i=new Q(r<0?e*.74:e,r,0).applyEuler(n);t.push(nd(r<0?.096:.121,i.x,i.y,i.z))}return t}(E),or),g(`head`,E.head.toArray(),6,[nd(.164)],or),D(`pelvis`,`torso`,E.spine.toArray(),.036,.16,-.44,.82,1.2),D(`torso`,`head`,E.neck.toArray(),.024,.14,-.58,.75,1.35);function O(t,n,r,i,a,o){let s=r.clone().sub(n);function c(e,r,o){let c=r===.75?t.startsWith(`calf`)?`boot`:`glove`:null,l=s.clone().multiplyScalar(o),u=n.clone().addScaledVector(s,r),d=g(e,u.toArray(),i*o,function(e,t,n){let r=Math.ceil(e.length()/(t*1.25)),i=[];for(let n=0;n<r;n++){let a=e.clone().multiplyScalar((n+.5)/r-.5);i.push(nd(t,a.x,a.y,a.z))}if(n){let t=e.clone().multiplyScalar(.5);if(i.push(nd(.069,t.x,t.y,t.z,.55)),n===`boot`)for(let e of[-.077,-.151])i.push(nd(.07,t.x,t.y-.004,t.z+e,.38))}return i}(l,a,c),or);d.span=l,d.offset=u.sub(d.origin)}if(!o){c(t,.5,1);return}let l=t+`Tip`;c(t,.25,.5),c(l,.75,.5);let u=n.clone().lerp(r,.5).toArray();_(t,l,u,mi.REVOLUTE_HINGE,nm(o,s.length()/2),e.fractures?.has(l),{limitMin:-.014,limitMax:.014,damping:1.15}),_(t,l,u,mi.BALL_SOCKET,nm(o,s.length()/2)*2.4,!1,{compliance:13e-6})}for(let e of[-1,1]){let t=e===1?`R`:`L`,n=`arm`+t,r=`fore`+t,i=`leg`+t,o=`calf`+t,{shoulder:s,elbow:c,hand:l,hip:u,knee:d,ankle:f}=E[t];O(n,s,c,2.1,.073),O(r,c,l,1.9,.063,.009),O(i,u,d,5.9,.087),O(o,d,f,4.1,.069,.013),D(`torso`,n,s.toArray(),.016,.16,-.9,2.2,.55),D(`pelvis`,i,u.toArray(),.023,.2,-1.2,.92,.65);let p=a[n].span.angleTo(a[r].span),m=a[i].span.angleTo(a[o].span);_(n,r,c.toArray(),mi.REVOLUTE_HINGE,nm(.013,.13),!1,{limitMin:Math.min(0,p-2.39),limitMax:p+.035,damping:.68}),_(i,o,d.toArray(),mi.REVOLUTE_HINGE,nm(.019,.16),!1,{limitMin:-m-.035,limitMax:Math.max(0,2.44-m),damping:.8})}(function(e,t){let{bodiesBufData:n}=ns(e);function r(t,r){let i=new q().fromArray(e[t].quaternion).invert().multiply(new q().fromArray(n,t*24+4)).normalize(),a=r.clone().applyQuaternion(i.clone().invert()),o=Math.abs(a.x)>.85?new Q(0,1,0):new Q(1,0,0);return a.cross(o).normalize().applyQuaternion(i)}for(let e of t){if(e.limitMin===void 0)continue;let t=new Q(...e.axisA),n=r(e.bodyA,t),i=r(e.bodyB,t),a=Math.atan2(i.clone().cross(n).dot(t),i.dot(n));e.limitMin=Math.max(-Math.PI,a+e.limitMin),e.limitMax=Math.min(Math.PI,a+e.limitMax)}})(o,s);let k=Object.values(a),A=u.clone().addScaledVector(c,p/f);for(let e of k)A.addScaledVector(e.vel,-e.mass/f);for(let e of k)o[e.index].velocity=e.vel.add(A).toArray();let j=s.map((e,t)=>({a:k[e.bodyA],b:k[e.bodyB],broken:e.broken,length:k[e.bodyA].pos.distanceTo(k[e.bodyB].pos),spec:e,index:t}));for(let e of k)Object.assign(e,{lastVel:e.vel.clone(),peak:0,load:0});if(p&&t.normalSpeed>0){let e=t.nz>=0?a.nose:a.tail||a.frame;e.direction=c.clone().applyQuaternion(l.clone().invert()),e.peak=t.normalSpeed}let M={pose:E,wounds:new Set,poses:a,parts:k,links:j,bodies:o,joints:s,startS:e.s,startX:e.lateral,side:t.nx,normalSpeed:t.normalSpeed,energyJ:t.energyJ,age:0,still:0,steps:0,injuries:new Set,vehicles:new Map,hitCars:new Set,riderHits:new Set,separations:new Set,trauma:0,backend:`cpu`,error:null,mpm:null,dents:e.dents,closed:!1};return _f(M,r,n.steelDensity,n.density(ar)),M}function am(e){(e.previousQuat||=new q).copy(e.quat),(e.previousPos||=rm()).copy(e.pos)}var om=rm();function sm(e,t,n){let r=mr(n,[`Fe`,`Al`,ar,or,ir,`SiO2`,`C10H14O5`]),i=td(t,{label:`road-impact`,rigidBodySpecs:[...e.bodies,...e.road.bodies],jointSpecs:e.joints,materialTable:r,boxMin:e.road.min||[-18-e.startX,-85,-478],boxMax:e.road.max||[18-e.startX,90,194],gravity:[0,-9.81,0],sphereRadius:0,thermalGain:0,waterBathThermal:!1,fractureGain:0,contactSolver:`ppf`,ppfIterations:5,ppfBarrierGap:.001,jointIterations:6,maxSpeed:125,dragLinear:.08});e.particles=i.particleCount,e.backend=`ulg-toychest`;let a=e.joints.length*24*4,o=e.parts.length*32*4,s=o+a,c=t.createBuffer({size:3*(e.vehicles.size?16:1)*s,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),l=new q,u=!1,d=0,f=0,p=new Float32Array(1);function m(){e.closed||(e.closed=!0,i.dispose(),c.destroy())}e.close=m;let h=1/60;e.advance=n=>{d=Math.min(d+n,.1);let r=Math.min(3,Math.floor((d+1e-9)/h));if(u||!r||e.closed)return;u=!0,d-=r*h;for(let n of e.parts)if(n.pendingKick){let e=n.index*32,r=n.kickRow||=new Float32Array(3),a=i.getResidentBodiesBuffer();n.vel.addScaledVector(n.pendingKick,1/n.mass),n.vel.toArray(r);for(let e=0;e<3;e++)r[e]*=n.mass;t.queue.writeBuffer(a,(e+8)*4,r),(n.angularMomentum||=rm()).add(n.pendingSpin).toArray(r),t.queue.writeBuffer(a,(e+12)*4,r),n.pendingKick=n.pendingSpin=null}let g=[],_=function(e,t){let n=0,r=e.parts;for(let i=0;i<r.length;i++){let a=r[i],o=0;for(let t of e.bodies[i].particles){let e=om.fromArray(t.localPos);a.extentReady||(a.extent=Math.max(a.extent||0,e.length()+t.radius)),o=Math.max(o,e.applyQuaternion(a.quat).cross(a.omega).lengthSq())}a.extentReady=!0,a.spinSpeed=Math.sqrt(o);let s=a.vel.length(),c=e.road?.at(a.pos.z,a.pos.x);if(a.pos.y-(c?.height||0)<a.extent+s*t+.01){let e=c?.dx||0,t=c?.dz??-Math.tan(c?.pitch||0),r=Math.abs(a.vel.y-a.vel.x*e-a.vel.z*t)/Math.hypot(1,e,t);n=Math.max(n,r+a.spinSpeed)}for(let e=0;e<i;e++){let i=r[e],o=a.vel.distanceTo(i.vel),s=a.extent+i.extent+o*t+.01;a.pos.distanceToSquared(i.pos)>s*s||(n=Math.max(n,o+a.spinSpeed+i.spinSpeed))}}let i=e.members?.every(e=>e.trauma>=1||e.vitalLoss);return Math.min(16,Math.max(i?2:5,Math.ceil(n*t/.063)))}(e,h),v=function(e,t){for(let n of e.vehicles.values())if(!e.members.every(e=>e.riderHits.has(n.name)))for(let r of e.parts){if(r.car)continue;let e=n.vel.distanceTo(r.vel)+r.spinSpeed+n.spinSpeed;if(e*t<.052)continue;let i=n.extent+r.extent+e*t+.12;if(r.pos.distanceToSquared(n.pos)<i*i)return!0}return!1}(e,h*r)?_:1,y=h/v;(function(n){if(n===f)return;f=n;let r=i.getResidentJointsBuffer();for(let i=0;i<e.joints.length;i++)(e.links[i].a.materialKey===`Ca10P6O26H2`||an[e.links[i].b.name]?.mount)&&(p[0]=e.joints[i].breakImpulse*h/(n*.006),t.queue.writeBuffer(r,4*(i*24+11),p))})(_);for(let n of e.members)da(n,i.getResidentJointsBuffer(),t.queue,6);for(let e=0;e<r*v;e++){g.push(i.step({dt:h/_,substeps:_/v}));let n=t.createCommandEncoder();n.copyBufferToBuffer(i.getResidentBodiesBuffer(),0,c,e*s,o),a&&n.copyBufferToBuffer(i.getResidentJointsBuffer(),0,c,e*s+o,a),t.queue.submit([n.finish()])}g.push(c.mapAsync(GPUMapMode.READ)),Promise.all(g).then(()=>{if(e.closed)return;let t=new Float32Array(c.getMappedRange());for(let n=0;n<r*v;n++){let r=n*s/4;for(let n of e.parts){let e=r+n.index*32;if(!Number.isFinite(t[e]+t[e+1]+t[e+2]+t[e+4]+t[e+8]))throw Error(`Invalid ULG rigid pose`);let i=n.quat.clone().invert();am(n),v>1&&(n.previousVel||=rm()).copy(n.vel),n.pos.fromArray(t,e),n.quat.fromArray(t,e+4).multiply(l.fromArray(t,e+28)).normalize();let a=i.premultiply(n.quat);n.omega.set(a.x,a.y,a.z).multiplyScalar(Math.sign(a.w)*2/y),n.vel.fromArray(t,e+8).divideScalar(n.mass),(n.angularMomentum||=rm()).fromArray(t,e+12)}for(let n of e.links)n.broken=t[r+o/4+n.index*24+23]>.5;for(let t of e.members)v>1&&pp(t,y),(n+1)%v===0&&mp(t,h,v>1);e.steps+=_/v,e.solved=(e.solved||0)+y}c.unmap()}).catch(t=>{e.closed||(e.error=String(t),m(),e.backend=`cpu`,e.advance=null)}).finally(()=>{u=!1})}}function cm(e,t,n,r){if(!e.started&&n)try{sm(e,n,r)}catch(t){e.error=String(t)}if(e.started=!0,e.advance)e.advance(t);else{for(let t of e.parts)t.pendingKick&&=(t.vel.addScaledVector(t.pendingKick,1/t.mass),t.omega.addScaledVector(t.pendingSpin,1/(t.mass*Math.max(.02,t.radius**2))),t.pendingSpin=null);{let n=Math.ceil(t*150),r=t/n,i=rm(),a=rm(),o=new q;for(let t=0;t<n;t++){for(let t of e.members)fa(t,r);for(let t of e.parts)am(t),t.vel.y-=9.81*r,t.pos.addScaledVector(t.vel,r),o.setFromAxisAngle(a.copy(t.omega).normalize(),t.omega.length()*r),t.quat.premultiply(o).normalize();for(let t=0;t<7;t++){for(let t of e.links){if(t.broken)continue;let{a:e,b:n,length:a,spec:o}=t;i.subVectors(n.pos,e.pos);let s=i.length()||1,c=(s-a)/(1/e.mass+1/n.mass);o.breakImpulse&&Math.abs(c)/r>o.breakImpulse?t.broken=!0:(e.pos.addScaledVector(i,c/(s*e.mass)),n.pos.addScaledVector(i,-c/(s*n.mass)))}(t===0||t===3||t===6)&&ep(e);for(let n of e.parts){if(!t){n.support=-1/0;for(let t of e.bodies[n.index].particles)i.fromArray(t.localPos).applyQuaternion(n.quat),n.support=Math.max(n.support,t.radius-i.y)}n.pos.y=Math.max(n.pos.y,n.support+pf(e,n.pos))}}for(let t of e.parts)t.vel.subVectors(t.pos,t.previousPos).divideScalar(r),t.pos.y<=pf(e,t.pos)+t.support+1e-4&&(t.vel.multiplyScalar(Math.max(0,1-6.5*r/Math.max(.01,t.vel.length()))),t.omega.multiplyScalar(Math.exp(-3*r)));for(let t of e.members)mp(t,r);e.steps++}}}let i=e.steps-(e.previousSteps||0);e.previousSteps=e.steps;let a=(e.solved||0)-(e.prevSolved||0);e.prevSolved=e.solved;for(let n of e.members)n.steps+=i,n.solvedTime=e.advance?a:t,n.age+=t,n.backend=e.backend,n.error||=e.error,n.particles=e.particles}function lm(e,t,n,r){let i=e.crash,{torso:a}=i.poses;for(let t of i.links)t.broken&&(an[t.b.name]&&dn(e.bike,t.b.name),(t.b.name===`front`||t.b.name===`nose`)&&(e.bike.damage.frontLost=!0),t.b.name===`rear`&&(e.bike.damage.rearLost=!0),t.b.materialKey===`Ca10P6O26H2`&&(i.injuries.add(t.b.name),i.links.some(e=>e.a===t.a&&e.b===t.b&&!e.broken)||i.separations.add(t.b.name)));if(i.vitalLoss=i.separations.has(`head`)||i.separations.has(`torso`),i.vitalLoss&&(i.response=null),n&&!i.closed&&function(e,t,n){if(e.crushing||e.closed)return;let r=[];for(let t of e.parts)t.car||!t.direction||t.peak<Math.max(3,(t.sampledSpeed||0)*1.25)||(t.sampledSpeed=t.peak,r.push({name:t.name,materialKey:t.materialKey,peak:t.peak,direction:t.direction.clone()}));r.length&&(e.crushing=!0,em(t,n,r).then(t=>{if(e.closed)return;let n={...e.mpm?.regions};for(let e of t)n[e.name]=e;let r=e=>e.map(e=>n[e]).filter(Boolean).sort((e,t)=>t.peak-e.peak)[0],i=r([`frame`,`nose`,`tail`]),a=r([`pelvis`,`torso`]);e.mpm={regions:n,count:Object.keys(n).length*245,shell:i,tissue:a}}).catch(t=>{e.closed||(e.error=String(t))}).finally(()=>{e.crushing=!1}))}(i,n,r),i.mpm&&i.mpm!==i.crushApplied){let t=i.crushApplied;i.crushApplied=i.mpm;let{regions:n,shell:a}=i.mpm,o=e.bike.damage;if(a){o.frame=Math.min(1,o.frame+Math.max(0,a.peak-(t?.shell?.peak||0))/.16),o.engine=Math.min(1,o.engine+Math.max(0,a.fracture-(t?.shell?.fracture||0))*.4),i.dents=e.dents={...e.dents};for(let t of[`frame`,`nose`,`tail`])n[t]?.peak>(e.dents[t]?.peak||0)&&(e.dents[t]=n[t]);let r=(n.nose?.peak||0)-(t?.regions.nose?.peak||0);o.fork=Math.min(1,o.fork+Math.max(0,r)/.072)}for(let e of Object.values(n))i.poses[e.name].materialKey===`Ca10P6O26H2`&&rp(e,r)&&i.wounds.add(e.name)}for(let e of i.separations)i.wounds.add(e);if(i.rupture=i.wounds.has(`pelvis`)||i.wounds.has(`torso`),n&&!i.closed&&i.wounds.size){if(!i.drops)try{gp(i,n,i.poses[i.wounds.values().next().value])}catch(e){i.error=String(e),i.drops=[]}i.stepLiquid?.(t)}let o=i.road?.mapped&&i.road.locate(a.pos);return e.s=o?o.s:i.startS-a.pos.z,e.lateral=o?o.lateral:i.startX+a.pos.x,e.speedMs=Math.hypot(a.vel.x,a.vel.z),e.yAir=Math.max(0,a.pos.y-pf(i,a.pos)-1.24),i.still=function(e){let t=0,n=0;for(let r of e)if(!r.car){if(r.pendingKick||r.vel.lengthSq()>=4)return!0;n+=r.mass,t+=.5*r.mass*r.vel.lengthSq(),r.angularMomentum&&r.materialKey!==`C50H80S`&&(t+=.5*Math.max(0,r.angularMomentum.dot(r.omega)))}return t>n*9.81*.004}(i.parts)||[...i.vehicles.values()].some(e=>{let t=e.pos.clone().sub(a.pos);return t.length()<32&&t.dot(e.vel)<-t.length()*2})||i.voluntary&&i.command||i.response&&i.backend===`ulg-toychest`?0:i.still+i.solvedTime,i.still>.28&&i.steps>0}var um=()=>new Q;new Q(1,0,0);var dm=new Q(0,1,0),fm=(e,t,n)=>Math.max(t,Math.min(e,n)),pm=ld();function mm(e,t,n,r){let i=e.attackSide,a=e.aimLow,o=Math.sin(Math.PI*e.attackTimer/.34);n.copy(t[i<0?`L`:`R`].hand),a?r.set(i*o*.68,-1.08,-.58+.6*o):r.set(i*o,.86-1.18*o,-.58+.56*o),r.setLength(e.weapon===`club`?.86:.67).add(n)}function hm(e,t){let n=uo(e,t),r=t.bike,i=Math.atan(n.slope*Math.cos(r.heading)+n.cross*Math.sin(r.heading)),a=new q().setFromEuler(new tn(i,-n.yaw-r.heading,0,`YXZ`)),o=new Q(n.x,n.y,n.z),s=(r.ready?r.heave-n.y:t.yAir||0)+.25*(1-Math.cos(t.rollRad));return o.addScaledVector(dm.clone().applyQuaternion(a),s),a.multiply(new q().setFromEuler(new tn(t.pitchRad,0,t.rollRad,`XZY`))),{t:n,origin:o,rot:a,vel:new Q(n.rightX*t.lateralVel+n.fwdX*t.speedMs,t.vyAir||0,n.rightZ*t.lateralVel+n.fwdZ*t.speedMs)}}function gm(e,t,n){let r=hm(e,t),i=hm(e,n),a=i.rot.clone().invert(),o=a.clone().multiply(r.rot),s=r.origin.clone().sub(i.origin).applyQuaternion(a);return{A:r,B:i,rotation:o,offset:s,drift:r.vel.clone().sub(i.vel).applyQuaternion(a),local:e=>e.clone().applyQuaternion(o).add(s)}}function _m(e){let t=pd(e,pm),n=[[`head`,t.head,t.head,.156],[`torso`,t.spine,t.neck,.196]];for(let e of[`L`,`R`]){let{shoulder:r,elbow:i,hand:a,hip:o,knee:s,ankle:c}=t[e];n.push([`arm`+e,r,i,.073],[`fore`+e,i,a,.069],[`leg`+e,o,s,.087],[`calf`+e,s,c,.07],[`calf`+e,c,c.clone().add(new Q(0,0,-.15)),.075])}return n.map(([e,t,n,r])=>{let i=n.clone().sub(t);return{limb:e,base:t,span:i,r,denom:i.lengthSq()||1}})}var eh=um(),th=um();function nh(e,t,n,r){let i=Math.max(1,Math.ceil(n.distanceTo(t)/.045));for(let a=1;a<=i;a++){eh.lerpVectors(t,n,a/i);for(let{limb:t,base:n,span:i,r:a,denom:o}of e){th.subVectors(eh,n);let e=fm(th.dot(i)/o,0,1);if(th.addScaledVector(i,-e).lengthSq()<(r+a)**2)return{point:eh.clone(),limb:t}}}}function rh(e,t,n,r,i){for(let a of[`front`,`rear`]){let o=e[a],s=a===`front`,c=new Q(0,.34+o.travel,-o.arm),l=s?e.steer:0,u=t.clone().sub(c).applyAxisAngle(dm,l),d=n.clone().sub(c).applyAxisAngle(dm,l),f=r+.02;if(Math.min(u.x,d.x)>f||Math.max(u.x,d.x)<-f)continue;let p=Math.max(1,Math.ceil((u.distanceTo(d)+Math.abs(o.omega)*.2*i)/f));for(let e=0;e<=p;e++){let t=e/p;eh.lerpVectors(u,d,t);let n=Math.hypot(eh.y,eh.z);if(Math.abs(eh.x)>f||n<.08||n>.16)continue;let r=Math.atan2(eh.z,eh.y),s=o.angle-o.omega*(1-t)*i,m=Math.PI/3,h=Math.round((r+s)/m)*m;if(!(Math.hypot(eh.x,n*Math.sin(r+s-h))>f))return{w:o,name:a,r:n,spoke:h,point:eh.clone().applyAxisAngle(dm,-l).add(c)}}}}function ih(e,t,n,r,i,a){let{t:o}=t,s=i.mass(e);e.lateralVel+=(n.x*o.rightX+n.z*o.rightZ)/s,e.speedMs+=(n.x*o.fwdX+n.z*o.fwdZ)/s;let c=nc(is(e.bike)),l=n.clone().applyQuaternion(t.rot.clone().invert());e.bike.rollRate-=(l.x*(r.y-.68)-l.y*r.x)/(c+s*.29),e.bike.yawRate-=(l.x*r.z-l.z*r.x)/c,a&&(e.bike.steer=fm(e.bike.steer+l.x*.16/c,-.55,.55))}function ah(e,t,n,r,i,a,o){let s=i.clone().applyQuaternion(n.B.rot),c=r.clone().sub(n.offset).applyQuaternion(n.rotation.clone().invert());ih(t,n.B,s,r,a,o),ih(e,n.A,s.negate(),c,a,!0)}function oh(e,t,n,r,i,a,o,s,c){let{point:l,limb:u}=a,d=-Math.sign(n.offset.x),f=d*o.x,p=dr(i),m=(1+Math.sqrt(p.restitution*r.steel.restitution))*Math.max(0,f)/(1/s+1/r.mass(t)),h=new Q(d*m,0,fm(s*o.z,-p.friction*m,p.friction*m));if(!m)return;if(c){c.push=h.clone().multiplyScalar(-c.mass/s).applyQuaternion(n.rotation.clone().invert()),ih(t,n.B,h.clone().applyQuaternion(n.B.rot),l,r,u.startsWith(`fore`));let i=h.clone().multiplyScalar(c.mass/s-1).applyQuaternion(n.B.rot);ih(e,n.A,i,e.chain.grip,r,!0)}else ah(e,t,n,l,h,r,u.startsWith(`fore`));let g=u.startsWith(`fore`)?.009:u.startsWith(`calf`)?.013:0;return g&&m*.5*i.rho0/r.steelDensity>nm(g,.19)&&(t.fractures??=new Set,t.fractures.add(u+`Tip`)),{impulse:h.x,limb:u}}function sh(e,t,n,r,i,a,o,s,c){let{w:l,r:u,name:d,spoke:f,point:p}=r,m=d===`front`?t.bike.steer:0,h=new Q(0,Math.sin(f-l.angle),-Math.cos(f-l.angle)).applyAxisAngle(dm,-m),g=(l.omega*u-i.dot(h))/(u*u/l.inertia+1/a);if(Math.abs(g)<.01)return;let _=c===void 0?Math.PI*(e.weapon===`club`?.022:.012)**3*s.yieldSigma/2.08:2*Math.PI*hd*hd*s.yieldSigma,v=Math.min(_,nm(.009,.19)/.006),y=fm(g,-v*.012,v*.012);return l.omega-=y*u/l.inertia,ah(e,t,n,p,h.multiplyScalar(-y),o,d===`front`),Math.abs(g)>v*.012?ch(e):e.snag={target:t,name:d,r:u,spoke:f,index:c,load:v},{limb:d,impulse:y,snag:!0}}function ch(e){e.ownedUpgrades.delete(e.weapon),e.weapon=`fist`,e.snag=null}function lh(e,t,n,r,i){let a=gm(e,t,n),o=_m(n),s=t.chain,c=s.interval||1/60;for(let e=s.rings.length-1;e>=0;e--){let l=s.rings[e],u=a.local(l.last).addScaledVector(a.drift,-c),d=a.local(l.pos),f=d.clone().sub(u).divideScalar(c),p=rh(n.bike,u,d,2*hd,c),m=fm((l.pos.distanceTo(s.grip)/md-e+.5)/.9,0,1),h=s.mass*(1+m*e);if(p)return sh(t,n,a,p,f,h,r,i,e);let g=nh(o,u,d,.033);if(!g)continue;l.mass=s.mass;let _=oh(t,n,a,r,i,g,f,h,l);if(_)return _}}function uh(e,t,n,r,i,a,o=!1){let s=gm(e,t,n),c=_m(n),l=ld(),u=(o?10:4)+a.volume*i.rho0,d={...t},f=o?t.kickSide:t.attackSide,p=o?.11:a.volume?.033:.098,m=a.volume?14:1,h=Array.from({length:m},um),g=um(),_=um(),v=(o?.16:.17)/20;for(let e=0;e<=20;e++){o?d.kickTimer=.32-v*e:d.attackTimer=.34-v*e;let y=pd(d,l)[f<0?`L`:`R`];a.volume?mm(d,l,g,_):g.copy(_.copy(o?y.ankle:y.hand));for(let o=m-1;o>=0;o--){let l=s.local(um().lerpVectors(g,_,(o+1)/m)),d=h[o];if(e){let e=l.clone().sub(d).divideScalar(v).add(s.drift),o=a.volume&&rh(n.bike,d,l,p,v);if(o)return sh(t,n,s,o,e,u,r,i);let f=nh(c,d,l,p);if(f){let a=oh(t,n,s,r,i,f,e,u);if(a)return a}}d.copy(l)}}}function dh(e,t,n,r,i){let a=e.speedMs,o=e.id===`cop`,s=e.skill,c=lo(t,e.s),l=lo(t,e.s+Math.max(6,a*.35)),u=lo(t,e.s+Math.max(15,a*1.1)),d=Math.max(Math.abs(c.curvature),Math.abs(l.curvature),Math.abs(u.curvature)),f=o?i.s>e.s?Math.min(60,i.speedMs+3.5):34:20+s*18,p=Math.min(f,Math.sqrt(4.8*s/Math.max(.001,d)));t.world&&(p=Math.min(p,t.world.advisory(e.s+a*.32)*Math.sqrt(s)));let m=o?i.lateral*.6:e.targetLane*Math.max(.28,1-a*a*d/7),h=(t.halfWidth??6.75)-1.15,g=1/0,_=-h,v=h;function y(t,n,r,i){let o=t-e.s,s=Math.max(2,a-r);if(o<-4||o>Math.max(18,s*4.5+5))return;let c=Math.max(0,(o-3)/s),l=e.lateral+Math.min(c,.85)*e.lateralVel;c>=g||Math.abs(n-e.lateral)>i+1.2&&Math.abs(n-m)>i+.85&&Math.abs(n-l)>i+.55||(m=n+(Math.abs(n)>1.25?-Math.sign(n):Math.sign(e.lateral-n||1))*(i+1.5),g=c,c<.32&&Math.abs(n-e.lateral)<i&&(p=Math.min(p,Math.max(0,r+o-5))))}for(let t of n){if(t.wreckTimer)continue;y(t.s,t.lateral,t.speedMs,1.65);let n=a-t.speedMs,r=t.s-e.s;t.speedMs>=0||r<-4||r>n*3.1+4||(t.lateral<-.5&&(_=Math.max(_,t.lateral+2.45)),t.lateral>.5&&(v=Math.min(v,t.lateral-2.45)))}for(let t of r)t===e||t.finished||(t.crash||a-t.speedMs>4)&&y(t.s,t.lateral,t.speedMs,1.35);(i.crash||a-i.speedMs>3||i.braking)&&y(i.s,i.lateral,i.speedMs,1.35);let b=0;function x(t){let n=t.s-e.s;if(n<=0||n>Math.max(8,a*1.6))return;let r=a-t.speedMs,i=7*(t.brakePressure||0);if(r<=0&&!i)return;let o=Math.max(.1,n-3.5),s=i?(Math.sqrt(r*r+2*i*o)-r)/i:o/r;if(s>2.8)return;let c=t.lateral-e.lateral,l=c+(t.lateralVel-e.lateralVel)*Math.min(s,1.35);if(c*l>0&&Math.min(Math.abs(c),Math.abs(l))>2.1)return;let u=Math.max(0,r)**2/(2*o)+i;b=Math.max(b,Math.min(1,u/6.8))}for(let t of r)t!==e&&!t.finished&&x(t);x(i),_<=v?m=Math.max(_,Math.min(v,m)):b=1,m=Math.max(-h,Math.min(h,m));let S=t.world?c.curvature*.36+l.curvature*.64:c.curvature*.65+l.curvature*.35,C=a*a*S+(m-e.lateral)*2.65-3.1*e.lateralVel,w=Math.min(1,(a-p)/6,Math.max(.06,1-Math.abs(C)/6.5)),T=Math.max(b,w);return{barTravel:1.85,steer:C/7.6,throttle:T>0?0:Math.min(s,(p-a)/3),brake:T}}function fh(e){return!(e.wipeoutTimer||e.finished||e.busted||e.wrecked||e.dead)}function ph(e){let t=Math.abs(e.rollRad),n=Math.min(.41*Math.cos(t)-.34*Math.sin(t),1.02*Math.cos(t)-.44*Math.sin(t)),r=e.bike,i=e.pitchRad,a=i>0?r.rear:r.front,o=i>0?1.08+r.rear.arm:.88-r.front.arm,s=.34+((i>0?.42:.39)-a.travel)*Math.cos(i)-o*Math.abs(Math.sin(i));return Math.min(n,s)+e.yAir<=0}function mh(e,t,n){let r=e.bike,i=n.mass(e),a=is(r),o=74*t.impulse/i,s=Math.max(0,r.front.load+r.rear.load),c=Math.sqrt((i-r.front.mass-r.rear.mass)/(r.front.spring+r.rear.spring)),l=Math.max(0,r.front.travel,r.rear.travel),u=.006+c*Math.sqrt(Math.max(0,1-l/a.travel)),d=Math.abs(t.nz*Math.cos(r.heading)-t.nx*Math.sin(r.heading)),f=2*nm(.013,.16)*(1-.25*Math.abs(r.leanX)),p=2*nm(.019,.16)*(.46+.54*d);return o<=(n.steel.friction*s*74/i+(f+p)/.006)*u}function hh(e,t,n,r){if(!fh(e)||Math.abs(e.lateral)<(t.world?t.halfWidth+1:11))return;let i=e.bike,a=Math.sin(i.heading),o=Math.cos(i.heading),s=uo(t,e);uf(t,e.s,e.lateral,6,(c,l,u,d,f,p)=>{if(!fh(e))return;let m=p||lo(t,c,l),h=s.x-m.x,g=s.z-m.z,_=h*s.rightX+g*s.rightZ,v=h*s.fwdX+g*s.fwdZ,y=Math.max(i.rear.arm,Math.min(i.front.arm,-_*a-v*o)),b=_+a*y,x=v+o*y,S=Math.hypot(b,x),C=u+.33-S;if(C<=0)return;let w=S?b/S:1,T=S?-x/S:0,E=e.speedMs*T-e.lateralVel*w-y*i.yawRate*(o*w+a*T);if(E>0){let t=n.impact(e,`C10H14O5`,E,Math.PI*u*u*12);if(t.nx=w,t.nz=T,!mh(e,t,n)){r(e,`tree`,w,{...t,trunk:{s:c,x:l,radius:u}});return}let s=t.impulse/n.mass(e);e.lateralVel+=w*s,e.speedMs-=T*s,i.yawRate+=t.impulse*y*(o*w+a*T)/nc(is(i))}e.lateral+=w*C,e.s-=T*C},s)}function gh(e,t,n,r){if(!fh(e)||!fh(t)||Math.abs(e.yAir-t.yAir)>1.35)return!1;let i=e.s-t.s,a=e.lateral-t.lateral,o=1.15-Math.abs(a),s=2.1-Math.abs(i);if(o<=0||s<=0)return!1;let c=s<o,l=c?0:Math.sign(a||1),u=c?-Math.sign(i||1):0,d=Math.max(0,(t.lateralVel-e.lateralVel)*l+(e.speedMs-t.speedMs)*u),f=n.mass(e),p=n.mass(t),m=n.impact(e,`Fe`,d,p/n.steelDensity);if(!mh(e,{...m,nx:l,nz:u},n)||!mh(t,{...m,nx:l,nz:u},n))r(e,`bike`,l,{...m,nx:l,nz:u,rider:t}),r(t,`bike`,-l,{...m,nx:-l,nz:-u,rider:e});else{let n=Math.min(o,s);e.lateral+=l*n*p/(f+p),t.lateral-=l*n*f/(f+p),e.s-=u*n*p/(f+p),t.s+=u*n*f/(f+p),e.lateralVel+=l*m.impulse/f,t.lateralVel-=l*m.impulse/p,e.speedMs-=u*m.impulse/f,t.speedMs+=u*m.impulse/p}return d>.5}function _h(e,t,n,r,i,a,o=1/60){if(!fh(e)||e.yAir>1.3)return!1;let s=t.kind===`van`?3.52:3.22,c=e.lateral-t.lateral,l=e.s-t.s;if(Math.abs(c)>=1.25||Math.abs(l)>=s)return!1;let u=i&&a?.world?.frame(t.s),d=u?i.vel.x*u.fwdX+i.vel.z*u.fwdZ:i?-i.vel.z:t.speedMs,f=u?i.vel.x*u.rightX+i.vel.z*u.rightZ:i?.vel.x||0,p=e.speedMs-d,m=Math.sign(c||1),h=(e.lateralVel-f)*m,g=1.25-Math.abs(c),_=s-Math.abs(l),v=h<0?g/-h:1/0,y=p*l<0?_/Math.abs(p):1/0,b=Math.min(v,y)<=o+1e-6?v<y:g<_&&Math.abs(c)>.5;if(b?h>=0:p*(l-p*o)>0)return!1;let x=b?m:0,S=b?0:Math.sign(p),C=n.impact(e,`Fe`,b?-h:p,hf(t));return mh(e,{...C,nx:x,nz:S},n)?(b?(e.lateral+=m*(1.25-Math.abs(c)),e.lateralVel+=m*C.impulse/n.mass(e)):(e.s=t.s+Math.sign(l-p*o||-p)*s,e.speedMs-=S*C.impulse/n.mass(e),i||(t.speedMs+=S*C.impulse/(n.steelDensity*hf(t)))),!1):(r(e,`traffic`,m,{...C,car:t,nx:x,nz:S,interval:o}),C)}function eg(e,t,n,r,i){let a=Math.max(r.s,...n.filter(e=>fh(e)).map(e=>e.s))+260+(e.oncoming?80:0),o=e.oncoming?-3.4:3.4,s;for(let c of[1,-1]){let l=c>0?Math.min(i-40,a):r.s-260;if(!(Math.abs(l-r.s)<220)){for(;l>30&&l<i-35;l+=c*18)if(!n.some(e=>Math.abs(e.s-l)<45)&&!t.some(t=>t!==e&&Math.abs(t.s-l)<18&&Math.abs(t.lateral-o)<2.5)){s=l;break}if(s)break}}s?Object.assign(e,{s,lateral:o,speedMs:e.cruise}):e.wreckTimer=.5}function tg(e){let t=[],n=[],r=[],i=[],a=[];function o(e,r){e.index=t.length,t.push(e),n.push({...r,position:e.pos.toArray(),quaternion:e.quat.toArray(),velocity:e.vel.toArray(),angularVelocity:e.omega.toArray()})}for(let t of e.riders){let e=t.crash;a.push(e),e.parts.forEach((t,n)=>o(t,e.bodies[n]));for(let t of e.links)t.index=r.length,r.push(t),i.push({...t.spec,bodyA:t.a.index,bodyB:t.b.index,broken:!!t.broken})}for(let t of e.loose)o(t,t.spec);for(let t of e.vehicles.values())o(t,t.spec);return{parts:t,bodies:n,links:r,joints:i,members:a,steps:0,backend:`cpu`,error:null,startS:e.startS,startX:e.startX,road:e.road,vehicles:e.vehicles}}function ng(e){e.scene?.close?.(),e.scene=null,e.asleep=!1;for(let t of e.riders)t.crash.still=0,t.crash.settled=!1}var rg=`ulg.workshop.wings-mesh.v1`;Object.freeze([`body`,`face`,`edge`,`vertex`]),Object.freeze([`Cube`,`Tetrahedron`,`Octahedron`,`Icosahedron`,`Dodecahedron`,`Cylinder`,`Sphere`,`Cone`,`Torus`,`Tube`,`Gear`,`HollowPipe`,`Wedge`,`Arch`]);var ig=1e-8;function ag(e,t){return[e[0]+t[0],e[1]+t[1],e[2]+t[2]]}function og(e,t){return[e[0]-t[0],e[1]-t[1],e[2]-t[2]]}function sg(e,t){return[e[0]*t,e[1]*t,e[2]*t]}function cg(e,t){return e[0]*t[0]+e[1]*t[1]+e[2]*t[2]}function lg(e,t){return[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]]}function ug(e){return Math.hypot(e[0],e[1],e[2])}function dg(e,t){return Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2])}function fg(e,t=[0,1,0]){let n=Math.hypot(e[0],e[1],e[2]);return n>ig?[e[0]/n,e[1]/n,e[2]/n]:[...t]}function pg(e,t,n){return Math.max(t,Math.min(n,Number.isFinite(e)?e:t))}function mg(e,t){let n=e|0,r=t|0;return n<r?`${n}:${r}`:`${r}:${n}`}function hg(e){let t=String(e).split(`:`);return[Number(t[0])|0,Number(t[1])|0]}var gg=1e25;function _g({verts:e=[],faces:t=[],hardEdges:n=[],creases:r={},virtualMirrorPlane:i=null}={}){let a=e.map(e=>[pg(Number(e[0])||0,-1e25,gg),pg(Number(e[1])||0,-1e25,gg),pg(Number(e[2])||0,-1e25,gg)]),o=a.length,s=[];for(let e=0;e<t.length;e+=1){let n=t[e];if(!Array.isArray(n)||n.length<3)continue;let r=[];for(let e=0;e<n.length;e+=1){let t=Math.trunc(Number(n[e]));t<0||t>=o||(r.length===0||r[r.length-1]!==t)&&r.push(t)}r.length>=3&&r[0]===r[r.length-1]&&r.pop(),r.length>=3&&s.push(r)}let c=new Set;if(Array.isArray(n))for(let e of n){let[t,n]=hg(e);t>=0&&n>=0&&t<o&&n<o&&t!==n&&c.add(mg(t,n))}let l=Object.create(null);if(r&&typeof r==`object`)for(let[e,t]of Object.entries(r)){if(e===`__proto__`||e===`constructor`||e===`prototype`)continue;let[n,r]=hg(e),i=pg(Number(t)||0,0,1);i>1e-4&&n>=0&&r>=0&&n<o&&r<o&&n!==r&&(l[mg(n,r)]=i)}let u=null;i&&Array.isArray(i.normal)&&Number.isFinite(i.d)&&(u={normal:fg(i.normal,[1,0,0]),d:pg(Number(i.d),-1e25,gg)});let d={schema:rg,verts:a,faces:s,hardEdges:Array.from(c),creases:{...l},virtualMirrorPlane:u},f=1e-16;for(let e=0;e<a.length;e+=1){let t=a[e],n=Math.max(Math.abs(t[0]),Math.abs(t[1]),Math.abs(t[2]));n>f&&(f=n)}if(function(e){let t=0;for(let n=0;n<e.faces.length;n+=1){let r=n_(e.verts,e.faces[n]);for(let n=0;n<r.length;n+=1){let i=e.verts[r[n][0]],a=e.verts[r[n][1]],o=e.verts[r[n][2]];t+=cg(i,lg(a,o))}}return t/6}(d)<-(1e-12*f*f*f))for(let e=0;e<d.faces.length;e+=1)d.faces[e]=[...d.faces[e]].reverse();return d}function e_(e,t){let n=0,r=0,i=0,a=t.length;for(let o=0;o<a;o+=1){let a=e[t[o]];n+=a[0],r+=a[1],i+=a[2]}let o=1/Math.max(1,a),s=[n*o,r*o,i*o],c=0,l=0,u=0;for(let n=0;n<a;n+=1){let r=e[t[n]],i=e[t[(n+1)%a]];c+=(r[1]-i[1])*(r[2]+i[2]),l+=(r[2]-i[2])*(r[0]+i[0]),u+=(r[0]-i[0])*(r[1]+i[1])}let d=Math.hypot(c,l,u);return{center:s,normal:d>ig?[c/d,l/d,u/d]:[0,1,0],area:.5*d}}function t_(e,t,n,r,i,a,o,s){let c=(e-i)*(r-a)-(n-i)*(t-a),l=(e-o)*(a-s)-(i-o)*(t-s),u=(e-n)*(s-r)-(o-n)*(t-r);return!((c<-1e-9||l<-1e-9||u<-1e-9)&&(c>1e-9||l>1e-9||u>1e-9))}function n_(e,t){let n=t.length;if(n<3)return[];if(n===3)return[[t[0],t[1],t[2]]];if(n===4){let n=e[t[0]],r=e[t[1]],i=e[t[2]],a=e[t[3]],{normal:o}=e_(e,t),s=cg(lg(og(r,n),og(i,n)),o),c=cg(lg(og(i,n),og(a,n)),o),l=cg(lg(og(r,n),og(a,n)),o),u=cg(lg(og(i,r),og(a,r)),o),d=s>-1e-10&&c>-1e-10,f=l>-1e-10&&u>-1e-10;if(d&&!f)return[[t[0],t[1],t[2]],[t[0],t[2],t[3]]];if(f&&!d)return[[t[0],t[1],t[3]],[t[1],t[2],t[3]]];let p=dg(n,i);return dg(r,a)<p?[[t[0],t[1],t[3]],[t[1],t[2],t[3]]]:[[t[0],t[1],t[2]],[t[0],t[2],t[3]]]}let{center:r,normal:i}=e_(e,t),a=fg(lg(Math.abs(i[1])<.9?[0,1,0]:[1,0,0],i),[1,0,0]),o=lg(i,a),s=t.map(t=>{let n=og(e[t],r);return{vi:t,x:cg(n,a),y:cg(n,o)}}),c=[],l=s.length*s.length+16;for(;s.length>3&&l>0;){--l;let e=!1,t=s.length;for(let n=0;n<t;n+=1){let r=s[(n+t-1)%t],i=s[n],a=s[(n+1)%t];if((i.x-r.x)*(a.y-r.y)-(i.y-r.y)*(a.x-r.x)<=1e-10)continue;let o=!1;for(let e=0;e<t;e+=1){if(e===n||e===(n+t-1)%t||e===(n+1)%t)continue;let c=s[e];if(t_(c.x,c.y,r.x,r.y,i.x,i.y,a.x,a.y)){o=!0;break}}if(!o){c.push([r.vi,i.vi,a.vi]),s.splice(n,1),e=!0;break}}e||(c.push([s[0].vi,s[1].vi,s[2].vi]),s.splice(1,1))}return s.length===3&&c.push([s[0].vi,s[1].vi,s[2].vi]),c}function r_(e){let t=e.verts.map(e=>[e[0],e[1],e[2]]),n=[],r=[];for(let i=0;i<e.faces.length;i+=1){let a=n_(t,e.faces[i]);for(let e=0;e<a.length;e+=1){let[t,o,s]=a[e];t!==o&&o!==s&&s!==t&&(n.push([t,o,s]),r.push(i))}}return{verts:t,tris:n,triToFace:r}}function i_(e,t=7850){let{verts:n,tris:r}=r_(e),i=1/0,a=1/0,o=1/0,s=-1/0,c=-1/0,l=-1/0;for(let e=0;e<n.length;e+=1){let t=n[e];t[0]<i&&(i=t[0]),t[0]>s&&(s=t[0]),t[1]<a&&(a=t[1]),t[1]>c&&(c=t[1]),t[2]<o&&(o=t[2]),t[2]>l&&(l=t[2])}let u=.5*(s-i),d=.5*(c-a),f=.5*(l-o),p=Math.max(1e-16,u,d,f,Math.abs(i),Math.abs(s),Math.abs(a),Math.abs(c),Math.abs(o),Math.abs(l)),m=p>=.015?.015:Math.max(1e-16,p*.001),h=[Math.max(m,u),Math.max(m,d),Math.max(m,f)],g=[.5*(i+s),.5*(a+c),.5*(o+l)],_=1/p,v=p*p*p,y=v*p*p,b=0,x=0,S=0,C=0;for(let e=0;e<r.length;e+=1){let t=n[r[e][0]],i=n[r[e][1]],a=n[r[e][2]],o=[t[0]*_,t[1]*_,t[2]*_],s=[i[0]*_,i[1]*_,i[2]*_],c=[a[0]*_,a[1]*_,a[2]*_],l=cg(o,lg(s,c));b+=l,x+=l*(o[0]+s[0]+c[0]),S+=l*(o[1]+s[1]+c[1]),C+=l*(o[2]+s[2]+c[2])}let w=b/6,T=w*v,E=Math.max(1e-7,Math.abs(w))*v,D=Math.abs(b)>1e-12?[x/(4*b),S/(4*b),C/(4*b)]:[g[0]*_,g[1]*_,g[2]*_],O=[D[0]*p,D[1]*p,D[2]*p],k=0,A=0,j=0,M=0,N=0,P=0,F=w<0?-1:1;for(let e=0;e<r.length;e+=1){let t=n[r[e][0]],i=n[r[e][1]],a=n[r[e][2]],o=[t[0]*_-D[0],t[1]*_-D[1],t[2]*_-D[2]],s=[i[0]*_-D[0],i[1]*_-D[1],i[2]*_-D[2]],c=[a[0]*_-D[0],a[1]*_-D[1],a[2]*_-D[2]],l=F*cg(o,lg(s,c))/120,u=o[0],d=o[1],f=o[2],p=s[0],m=s[1],h=s[2],g=c[0],v=c[1],y=c[2];k+=l*(2*(u*u+p*p+g*g)+2*(u*p+u*g+p*g)),A+=l*(2*(d*d+m*m+v*v)+2*(d*m+d*v+m*v)),j+=l*(2*(f*f+h*h+y*y)+2*(f*h+f*y+h*y)),M+=l*(2*(u*d+p*m+g*v)+u*m+p*d+u*v+g*d+p*v+g*m),N+=l*(2*(u*f+p*h+g*y)+u*h+p*f+u*y+g*f+p*y+g*h),P+=l*(2*(d*f+m*h+v*y)+d*h+m*f+d*y+v*f+m*y+v*h)}let I=Math.max(.001,Number(t)||7850),L=Math.max(1e-4*v,E*I),R=1e-6*y,z=Math.max(R,I*(A+j)*y),B=Math.max(R,I*(k+j)*y),V=Math.max(R,I*(k+A)*y),H=-I*M*y,U=-I*N*y,ee=-I*P*y,te=m;for(let e=0;e<n.length;e+=1){let t=dg(n[e],O);t>te&&(te=t)}return{vol:E,signedVol:T,mass:L,comLocal:O,inertiaLocal:[z,B,V],inertiaTensor3x3:[z,H,U,H,B,ee,U,ee,V],boundR:te,bboxMin:[i,a,o],bboxMax:[s,c,l],halfExtents:h}}function a_(e,t,n,r,i,a,o,s,c,l,u){let d=og(n,t),f=og(r,t),p=og(e,t),m=cg(d,p),h=cg(f,p);if(m<=0&&h<=0){let n=og(e,t);return{q:t,n:a,d2:cg(n,n)}}let g=og(e,n),_=cg(d,g),v=cg(f,g);if(_>=0&&v<=_){let t=og(e,n);return{q:n,n:o,d2:cg(t,t)}}if(m*v-_*h<=0&&m>=0&&_<=0){let n=ag(t,sg(d,m/Math.max(1e-12,m-_))),r=og(e,n);return{q:n,n:c,d2:cg(r,r)}}let y=og(e,r),b=cg(d,y),x=cg(f,y);if(x>=0&&b<=x){let t=og(e,r);return{q:r,n:s,d2:cg(t,t)}}if(b*h-m*x<=0&&h>=0&&x<=0){let n=ag(t,sg(f,h/Math.max(1e-12,h-x))),r=og(e,n);return{q:n,n:u,d2:cg(r,r)}}if(_*x-b*v<=0&&v-_>=0&&b-x>=0){let t=(v-_)/Math.max(1e-12,v-_+(b-x)),i=ag(n,sg(og(r,n),t)),a=og(e,i);return{q:i,n:l,d2:cg(a,a)}}let S=cg(p,i);return{q:og(e,sg(i,S)),n:i,d2:S*S}}function o_(e){let{verts:t,tris:n}=r_(e),r=Array.from({length:t.length},()=>[0,0,0]),i=new Map,a=Array(n.length);for(let e=0;e<n.length;e+=1){let[o,s,c]=n[e],l=t[o],u=t[s],d=t[c],f=og(u,l),p=og(d,l),m=og(d,u),h=fg(lg(f,p));a[e]=h;let g=Math.max(ig,ug(f)),_=Math.max(ig,ug(p)),v=Math.max(ig,ug(m)),y=Math.acos(pg(cg(f,p)/(g*_),-1,1)),b=Math.acos(pg(-cg(f,m)/(g*v),-1,1)),x=Math.max(0,Math.PI-y-b);r[o]=ag(r[o],sg(h,y)),r[s]=ag(r[s],sg(h,b)),r[c]=ag(r[c],sg(h,x));for(let[e,t]of[[o,s],[s,c],[c,o]]){let n=mg(e,t),r=i.get(n);i.set(n,r?ag(r,h):[...h])}}for(let e=0;e<r.length;e+=1)r[e]=fg(r[e]);for(let[e,t]of i.entries())i.set(e,fg(t));return{verts:t,triData:n.map(([e,n,o],s)=>({a:t[e],b:t[n],c:t[o],nf:a[s],nA:r[e],nB:r[n],nC:r[o],nAB:i.get(mg(e,n))||a[s],nBC:i.get(mg(n,o))||a[s],nCA:i.get(mg(o,e))||a[s]}))}}function s_(e,t,n=null){let r=n||o_(e),i=1/0,a=[0,0,0],o=[0,1,0];for(let e=0;e<r.triData.length;e+=1){let n=r.triData[e],s=a_(t,n.a,n.b,n.c,n.nf,n.nA,n.nB,n.nC,n.nAB,n.nBC,n.nCA);s.d2<i&&(i=s.d2,a=s.q,o=s.n)}return(cg(og(t,a),o)<0?-1:1)*Math.sqrt(Math.max(0,i))}function c_(e){let t=Number(e);return!Number.isFinite(t)||t<=0?1:Math.max(1e-15,Math.min(1e25,t))}Object.freeze([`dome`,`bell`,`straight`,`spike`]),Object.freeze([Object.freeze({id:`nuclear`,label:`Nuclear`,shortLabel:`1 fm`,scaleM:1e-15,log10:-15}),Object.freeze({id:`atomic`,label:`Atomic`,shortLabel:`1 Å`,scaleM:1e-10,log10:-10}),Object.freeze({id:`nano`,label:`Nanoscale`,shortLabel:`1 nm`,scaleM:1e-9,log10:-9}),Object.freeze({id:`micro`,label:`Microscale`,shortLabel:`1 µm`,scaleM:1e-6,log10:-6}),Object.freeze({id:`milli`,label:`Millimeter`,shortLabel:`1 mm`,scaleM:.001,log10:-3}),Object.freeze({id:`lab`,label:`Lab Bench`,shortLabel:`1 m`,scaleM:1,log10:0}),Object.freeze({id:`geo`,label:`Kilometer`,shortLabel:`1 km`,scaleM:1e3,log10:3}),Object.freeze({id:`planetary`,label:`Planetary`,shortLabel:`10 Mm`,scaleM:1e7,log10:7}),Object.freeze({id:`solar`,label:`Solar System`,shortLabel:`1 AU`,scaleM:0x22d4ba5a6c,log10:11.1749}),Object.freeze({id:`stellar`,label:`Interstellar`,shortLabel:`1 ly`,scaleM:0x219c7bf72246c0,log10:15.9759}),Object.freeze({id:`galactic`,label:`Galactic`,shortLabel:`10 kpc`,scaleM:308567758149e9,log10:20.4894}),Object.freeze({id:`cosmic`,label:`Cosmic Web`,shortLabel:`10²⁵ m`,scaleM:1e25,log10:25})]),Object.freeze({fm:1e-15,pm:1e-12,å:1e-10,angstrom:1e-10,ang:1e-10,nm:1e-9,µm:1e-6,μm:1e-6,um:1e-6,mm:.001,cm:.01,dm:.1,m:1,km:1e3,mm_big:1e6,au:0x22d4ba5a6c,ly:0x219c7bf72246c0,pc:0x6da012f95c9e88,kpc:3085677581491367e4,mpc:3085677581491367e7,gpc:3085677581491367e10}),Object.freeze({A:1e-10,Å:1e-10,Mm:1e6,Gm:1e9,Tm:1e12,Pm:1e15,Em:1e18,Zm:1e21,Ym:1e24,Mpc:3085677581491367e7,Gpc:3085677581491367e10,kpc:3085677581491367e4}),Object.freeze({fs:1e-15,ps:1e-12,ns:1e-9,us:1e-6,µs:1e-6,μs:1e-6,ms:.001,s:1,sec:1,secs:1,min:60,mins:60,m:60,h:3600,hr:3600,hrs:3600,hour:3600,hours:3600,d:86400,day:86400,days:86400,wk:604800,week:604800,weeks:604800,mo:2629800,mon:2629800,month:2629800,months:2629800,y:31557600,yr:31557600,yrs:31557600,year:31557600,years:31557600,ky:315576e5,kyr:315576e5,my:315576e8,myr:315576e8,gy:315576e11,gyr:315576e11}),Object.freeze({1:`gear-bearing-bench`,gears:`gear-bearing-bench`,gear:`gear-bearing-bench`,"gear-bench":`gear-bearing-bench`,2:`electric-motor-cart`,cart:`electric-motor-cart`,"motor-cart":`electric-motor-cart`,"ev-cart":`electric-motor-cart`,3:`fission-reactor-turbine`,fission:`fission-reactor-turbine`,reactor:`fission-reactor-turbine`,bwr:`fission-reactor-turbine`,"fission-reactor":`fission-reactor-turbine`,4:`fusion-tokamak`,fusion:`fusion-tokamak`,tokamak:`fusion-tokamak`,5:`steam-piston-engine`,steam:`steam-piston-engine`,"steam-engine":`steam-piston-engine`,6:`two-stroke-engine`,"two-stroke":`two-stroke-engine`,"2-stroke":`two-stroke-engine`,"2stroke":`two-stroke-engine`,7:`four-stroke-engine`,"four-stroke":`four-stroke-engine`,"4-stroke":`four-stroke-engine`,"4stroke":`four-stroke-engine`,8:`diesel-engine`,diesel:`diesel-engine`,9:`u235-critical-drop`,critical:`u235-critical-drop`,criticality:`u235-critical-drop`,"critical-mass":`u235-critical-drop`,u235:`u235-critical-drop`,"u235-drop":`u235-critical-drop`,10:`nano-atp-synthase`,atp:`nano-atp-synthase`,"atp-synthase":`nano-atp-synthase`,protein:`nano-atp-synthase`,nanomotor:`nano-atp-synthase`,11:`nano-diamondoid-gears`,nanogear:`nano-diamondoid-gears`,diamondoid:`nano-diamondoid-gears`,"nano-gears":`nano-diamondoid-gears`,12:`hoover-dam-hydro`,hoover:`hoover-dam-hydro`,"hoover-dam":`hoover-dam-hydro`,dam:`hoover-dam-hydro`,hydro:`hoover-dam-hydro`,13:`protoplanetary-disk-planet`,planet:`protoplanetary-disk-planet`,protoplanetary:`protoplanetary-disk-planet`,"planetary-nebula":`protoplanetary-disk-planet`,14:`stellar-nebula-star`,star:`stellar-nebula-star`,"stellar-nebula":`stellar-nebula-star`,nebula:`stellar-nebula-star`,15:`stellar-dyson-ring`,dyson:`stellar-dyson-ring`,"dyson-ring":`stellar-dyson-ring`,16:`galactic-nebula-spiral`,galaxy:`galactic-nebula-spiral`,"galactic-nebula":`galactic-nebula-spiral`,"spiral-galaxy":`galactic-nebula-spiral`,17:`big-bang-cosmic-web`,"big-bang":`big-bang-cosmic-web`,bigbang:`big-bang-cosmic-web`,"cosmic-web":`big-bang-cosmic-web`,cosmology:`big-bang-cosmic-web`,18:`deuterium-xray-fusion`,icf:`deuterium-xray-fusion`,deuterium:`deuterium-xray-fusion`,"deuterium-sphere":`deuterium-xray-fusion`,"deuterium-fusion":`deuterium-xray-fusion`,"xray-fusion":`deuterium-xray-fusion`,"x-ray-fusion":`deuterium-xray-fusion`,hohlraum:`deuterium-xray-fusion`,19:`thermonuclear-two-stage-drop`,hb:`thermonuclear-two-stage-drop`,thermonuclear:`thermonuclear-two-stage-drop`,"two-stage":`thermonuclear-two-stage-drop`,"h-bomb":`thermonuclear-two-stage-drop`,hbomb:`thermonuclear-two-stage-drop`,"thermonuclear-drop":`thermonuclear-two-stage-drop`});var l_=`ulg.workshop.emergent-assembly.v1`;Object.freeze([`peercompute.ulg.sph-static-table-cache.v1`,`peercompute.ulg.sph-cold-start-cache.v1`,`peercompute.ulg.sph-derived-closure-cache.v1`]);var u_=1e-16,d_=1e25,f_=299792458,p_=66743e-15,m_=198847e25,h_=Object.freeze({Box:0,Cylinder:1,Sphere:2,Tube:3,Cone:4,Torus:5,Gear:6,Blade:7,CustomMesh:8}),g_=Object.freeze([`Box`,`Cylinder`,`Sphere`,`Tube`,`Cone`,`Torus`,`Gear`,`Blade`,`CustomMesh`]),__=Object.freeze({none:0,h2o:1,fuel_air:2,dt_plasma:3}),e1=Object.freeze({earth_lab:Object.freeze({id:`earth_lab`,label:`Earth Lab (1 atm Air, 9.81 m/s²)`,gravityY:-9.81,ambientPressurePa:101325,ambientTempK:300,floorMuScale:1,floorEnabled:!0,gravityEnabled:!0}),moon_vac:Object.freeze({id:`moon_vac`,label:`Lunar Vacuum (0 Pa, 1.62 m/s²)`,gravityY:-1.62,ambientPressurePa:100,ambientTempK:250,floorMuScale:1,floorEnabled:!0,gravityEnabled:!0}),mars_atmo:Object.freeze({id:`mars_atmo`,label:`Mars Bench (610 Pa, 3.72 m/s²)`,gravityY:-3.72,ambientPressurePa:610,ambientTempK:240,floorMuScale:1,floorEnabled:!0,gravityEnabled:!0}),zero_g:Object.freeze({id:`zero_g`,label:`Orbital Micro-G (1 atm, 0 m/s²)`,gravityY:0,ambientPressurePa:101325,ambientTempK:300,floorMuScale:1,floorEnabled:!0,gravityEnabled:!1}),deep_space:Object.freeze({id:`deep_space`,label:`Deep Space Vacuum (0 Pa, 20 K, 0 m/s²)`,gravityY:0,ambientPressurePa:0,ambientTempK:20,floorMuScale:1,floorEnabled:!1,gravityEnabled:!1}),high_grip:Object.freeze({id:`high_grip`,label:`High-Traction Test Track (9.81 m/s²)`,gravityY:-9.81,ambientPressurePa:101325,ambientTempK:300,floorMuScale:3,floorEnabled:!0,gravityEnabled:!0})});function t1(e=`earth_lab`,t={}){let n=!!(e&&typeof e==`object`),r=e1[n?e.environment:e]||e1.earth_lab,i=n&&typeof e.floorEnabled==`boolean`?e.floorEnabled:void 0,a=n&&typeof e.gravityEnabled==`boolean`?e.gravityEnabled:void 0,o=typeof t?.floorEnabled==`boolean`?t.floorEnabled:i===void 0?r.floorEnabled!==!1:i,s=typeof t?.gravityEnabled==`boolean`?t.gravityEnabled:a===void 0?r.gravityEnabled!==!1:a,c=Math.abs(r.gravityY)>1e-6?r.gravityY:-9.81,l=s?c:0;return Object.freeze({...r,floorEnabled:o,gravityEnabled:s,baseGravityY:c,gravityY:l,floorPlaneNormal:Object.freeze(o?[0,1,0]:[0,0,0])})}function n1(e){if(typeof e==`number`)return Number.isFinite(e)?e:null;if(typeof e==`string`){let t=e.trim();if(!t)return null;let n=Number(t);return Number.isFinite(n)?n:null}return null}function r1(e,t){let n=n1(e);return n===null?t:n}function $(e,t,n){return Math.max(t,Math.min(n,Number.isFinite(e)?e:t))}function i1(e=[0,0,0]){let t=r1(e[0],0)*Math.PI/180,n=r1(e[1],0)*Math.PI/180,r=r1(e[2],0)*Math.PI/180,i=Math.cos(t*.5),a=Math.sin(t*.5),o=Math.cos(n*.5),s=Math.sin(n*.5),c=Math.cos(r*.5),l=Math.sin(r*.5),u=c*o*a-l*s*i,d=c*s*i+l*o*a,f=l*o*i-c*s*a,p=c*o*i+l*s*a,m=Math.hypot(u,d,f,p)||1;return[u/m,d/m,f/m,p/m]}function a1(e,t){return[e[3]*t[0]+t[3]*e[0]+e[1]*t[2]-e[2]*t[1],e[3]*t[1]+t[3]*e[1]+e[2]*t[0]-e[0]*t[2],e[3]*t[2]+t[3]*e[2]+e[0]*t[1]-e[1]*t[0],e[3]*t[3]-e[0]*t[0]-e[1]*t[1]-e[2]*t[2]]}function o1(e){return[-e[0],-e[1],-e[2],e[3]]}function s1(e){let t=Math.hypot(e[0],e[1],e[2],e[3]);return t>1e-8?[e[0]/t,e[1]/t,e[2]/t,e[3]/t]:[0,0,0,1]}function c1(e,t){let n=2*(e[1]*t[2]-e[2]*t[1]),r=2*(e[2]*t[0]-e[0]*t[2]),i=2*(e[0]*t[1]-e[1]*t[0]);return[t[0]+e[3]*n+(e[1]*i-e[2]*r),t[1]+e[3]*r+(e[2]*n-e[0]*i),t[2]+e[3]*i+(e[0]*r-e[1]*n)]}function l1(e){let[t,n,r,i]=e,a=t+t,o=n+n,s=r+r,c=t*a,l=t*o,u=t*s,d=n*o,f=n*s,p=r*s,m=i*a,h=i*o,g=i*s;return[1-(d+p),l-g,u+h,l+g,1-(c+p),f-m,u-h,f+m,1-(c+d)]}function u1(e){let t=[e[0],e[1],e[2],e[3],e[4],e[5],e[6],e[7],e[8]],n=[1,0,0,0,1,0,0,0,1],r=[[0,1],[0,2],[1,2]];for(let e=0;e<8;e+=1)for(let[e,i]of r){let r=t[e*3+i];if(Math.abs(r)<1e-12)continue;let a=t[e*3+e],o=t[i*3+i],s=(o-a)/(2*r),c=s>=0?1/(s+Math.sqrt(1+s*s)):-1/(-s+Math.sqrt(1+s*s)),l=1/Math.sqrt(1+c*c),u=c*l;t[e*3+e]=a-c*r,t[i*3+i]=o+c*r,t[e*3+i]=0,t[i*3+e]=0;let d=3-e-i,f=t[d*3+e],p=t[d*3+i];t[d*3+e]=l*f-u*p,t[e*3+d]=t[d*3+e],t[d*3+i]=u*f+l*p,t[i*3+d]=t[d*3+i];for(let t=0;t<3;t+=1){let r=n[t*3+e],a=n[t*3+i];n[t*3+e]=l*r-u*a,n[t*3+i]=u*r+l*a}}let i=Math.abs(t[0])+Math.abs(t[4])+Math.abs(t[8]),a=i>1e-4?1e-5:Math.max(1e-24,i*1e-4);return{diag:[Math.max(a,t[0]),Math.max(a,t[4]),Math.max(a,t[8])],quat:function(e){let t=e[0]*(e[4]*e[8]-e[5]*e[7])-e[1]*(e[3]*e[8]-e[5]*e[6])+e[2]*(e[3]*e[7]-e[4]*e[6])<0?-1:1,n=e[0],r=e[1],i=e[2]*t,a=e[3],o=e[4],s=e[5]*t,c=e[6],l=e[7],u=e[8]*t,d=n+o+u,f,p,m,h;if(d>0){let e=Math.sqrt(d+1)*2;h=.25*e,f=(l-s)/e,p=(i-c)/e,m=(a-r)/e}else if(n>o&&n>u){let e=Math.sqrt(1+n-o-u)*2;h=(l-s)/e,f=.25*e,p=(r+a)/e,m=(i+c)/e}else if(o>u){let e=Math.sqrt(1+o-n-u)*2;h=(i-c)/e,f=(r+a)/e,p=.25*e,m=(s+l)/e}else{let e=Math.sqrt(1+u-n-o)*2;h=(a-r)/e,f=(i+c)/e,p=(s+l)/e,m=.25*e}return s1([f,p,m,h])}(n)}}function d1(e,t){let n=e.shape||`Box`;if(n===`CustomMesh`&&e.customMesh){let n=i_(e.customMesh,t);return{vol:n.vol,mass:n.mass,inertiaLocal:n.inertiaLocal,inertiaTensor3x3:n.inertiaTensor3x3,comLocal:n.comLocal,boundR:n.boundR}}let r=r1(e.scale?.[0],.12),i=r1(e.scale?.[1],.12),a=r1(e.scale?.[2],.12),o=Math.max(Math.abs(r),Math.abs(i),Math.abs(a),u_),s=o>=.015,c=s?.015:u_,l=Math.max(c,r),u=Math.max(c,i),d=Math.max(c,a),f=s?1:o*o*o,p=$(r1(e.innerRadiusRatio,.65),.15,.92),m=0,h=0,g=0,_=0,v=e=>Math.max(t<1?1e-30:1e-4*f,e*t);if(n===`Sphere`){let e=Math.max(c,(l+u+d)/3);m=4/3*Math.PI*e*e*e;let t=v(m);return g=h=.4*t*e*e,_=h,{vol:m,mass:t,inertiaLocal:[h,g,_],boundR:e}}if(n===`Cylinder`||n===`Gear`){let e=.5*(l+d),t=2*u;m=Math.PI*e*e*t*(n===`Gear`?.92:1);let r=v(m);return g=.5*r*e*e,_=h=1/12*r*(3*e*e+t*t),{vol:m,mass:r,inertiaLocal:[h,g,_],boundR:Math.hypot(e,u)}}if(n===`Tube`){let e=.5*(l+d),t=e*p,n=2*u;m=Math.max(1e-6*f,Math.PI*(e*e-t*t)*n);let r=v(m);return g=.5*r*(e*e+t*t),_=h=1/12*r*(3*(e*e+t*t)+n*n),{vol:m,mass:r,inertiaLocal:[h,g,_],boundR:Math.hypot(e,u)}}if(n===`Torus`){let e=.5*(l+d),t=Math.max(s?.02:u_,e*.72),n=Math.max(s?.012:u_,Math.min(u,e*.28));m=2*Math.PI*Math.PI*t*n*n;let r=v(m);return g=r*(t*t+.75*n*n),_=h=r*(.5*t*t+.625*n*n),{vol:m,mass:r,inertiaLocal:[h,g,_],boundR:Math.hypot(t+n,n)}}if(n===`Cone`){let e=.5*(l+d),t=2*u;m=1/3*Math.PI*e*e*t;let n=v(m);return g=.3*n*e*e,_=h=.15*n*e*e+.0375*n*t*t,{vol:m,mass:n,inertiaLocal:[h,g,_],comLocal:[0,-.5*u,0],boundR:Math.hypot(e,1.5*u)}}m=8*l*u*d;let y=v(m);return h=1/3*y*(u*u+d*d),g=1/3*y*(l*l+d*d),_=1/3*y*(l*l+u*u),{vol:m,mass:y,inertiaLocal:[h,g,_],comLocal:[0,0,0],boundR:Math.hypot(l,u,d)}}function f1(e,t,n=``){return typeof e==`string`&&e.trim().slice(0,t).trim()||n}function p1(e={},t=0){let n=e&&typeof e==`object`&&!Array.isArray(e)?e:{},r=g_.includes(n.shape)?n.shape:`Box`,i=r===`CustomMesh`?function(e){if(!e||typeof e!=`object`||Array.isArray(e)||!Array.isArray(e.verts)||!Array.isArray(e.faces)||e.verts.length<4||e.verts.length>2048||e.faces.length<4||e.faces.length>2048)return null;for(let t=0;t<e.verts.length;t+=1){let n=e.verts[t];if(!Array.isArray(n)||n.length<3||!Number.isFinite(Number(n[0]))||!Number.isFinite(Number(n[1]))||!Number.isFinite(Number(n[2])))return null}let t=_g(e);return t.verts.length<4||t.faces.length<4?null:function(e){let t=new Int32Array(e.verts.length).fill(-1),n=[];for(let r=0;r<e.faces.length;r+=1){let i=e.faces[r];for(let r=0;r<i.length;r+=1){let a=i[r];t[a]===-1&&(t[a]=n.length,n.push([...e.verts[a]]))}}let r=[];for(let n=0;n<e.faces.length;n+=1){let i=e.faces[n],a=[];for(let e=0;e<i.length;e+=1){let n=t[i[e]];(a.length===0||a[a.length-1]!==n)&&a.push(n)}a.length>=3&&a[0]===a[a.length-1]&&a.pop(),a.length>=3&&r.push(a)}let i=[];for(let n of e.hardEdges||[]){let[e,r]=hg(n),a=e>=0&&e<t.length?t[e]:-1,o=r>=0&&r<t.length?t[r]:-1;a>=0&&o>=0&&a!==o&&i.push(mg(a,o))}let a={};for(let[n,r]of Object.entries(e.creases||{})){let[e,i]=hg(n),o=e>=0&&e<t.length?t[e]:-1,s=i>=0&&i<t.length?t[i]:-1;o>=0&&s>=0&&o!==s&&(a[mg(o,s)]=r)}return{schema:rg,verts:n,faces:r,hardEdges:Array.from(new Set(i)),creases:a,virtualMirrorPlane:e.virtualMirrorPlane?{normal:[...e.virtualMirrorPlane.normal],d:e.virtualMirrorPlane.d}:null}}(t)}(n.customMesh):null;r===`CustomMesh`&&!i&&(r=`Box`);let a=String(n.cavityFill||`none`).trim().toLowerCase(),s=Object.prototype.hasOwnProperty.call(__,a)?a:`none`,l=(typeof n.id==`string`?n.id.trim().slice(0,64).trim():``)||`part-${t+1}`,u=typeof n.material==`string`?n.material.trim().slice(0,48).trim():``,d=c(u||`Fe`,n.isotope??null,n.polytopeId??null),f=d.material,p=o(f,d.isotope),m=d.polytopeId||null,h=(typeof n.name==`string`?n.name.trim().slice(0,64).trim():``)||`${p||f} ${r} ${t+1}`,g=(typeof n.weldGroupId==`string`?n.weldGroupId.trim().slice(0,48).trim():``)||null,_=Array.isArray(n.pos)?n.pos:[],v=Array.isArray(n.rotDeg)?n.rotDeg:[],y=Array.isArray(n.scale)?n.scale:[],b=Array.isArray(n.magnetizationT)?n.magnetizationT:[0,0,0],x=Array.isArray(n.initVel)?n.initVel:[0,0,0],S=Array.isArray(n.initAngVel)?n.initAngVel:[0,0,0],C=n1(n.densityKgM3),w=C!==null&&C>0?$(C,1e-30,1e18):null;return{id:l,name:h,shape:r,material:f,isotope:p,...m?{polytopeId:m}:{},pos:[$(r1(_[0],0),-1e26,1e26),$(r1(_[1],.3),-1e26,1e26),$(r1(_[2],0),-1e26,1e26)],rotDeg:[$(r1(v[0],0),-360,360),$(r1(v[1],0),-360,360),$(r1(v[2],0),-360,360)],scale:i?(()=>{let e=i_(i,1e3);return[$(e.halfExtents[0],u_,d_),$(e.halfExtents[1],u_,d_),$(e.halfExtents[2],u_,d_)]})():[$(r1(y[0],.14),u_,d_),$(r1(y[1],.14),u_,d_),$(r1(y[2],.14),u_,d_)],customMesh:i,innerRadiusRatio:$(r1(n.innerRadiusRatio,.68),.18,.9),teeth:Math.max(6,Math.min(24,Math.round(r1(n.teeth,12)))),weldGroupId:g,isStatic:!!n.isStatic,tempK:$(r1(n.tempK,300),1.8,3e9),initVel:[$(r1(x[0],0),-299792458,f_),$(r1(x[1],0),-299792458,f_),$(r1(x[2],0),-299792458,f_)],initAngVel:[$(r1(S[0],0),-1e12,1e12),$(r1(S[1],0),-1e12,1e12),$(r1(S[2],0),-1e12,1e12)],magnetizationT:[$(r1(b[0],0),-2.5,2.5),$(r1(b[1],0),-2.5,2.5),$(r1(b[2],0),-2.5,2.5)],coilCurrentA:$(r1(n.coilCurrentA,0),-5e6,5e6),cavityFill:s,continuum:!!n.continuum,densityKgM3:w}}function m1(e,t=null,n=null){let r=t||l(e?.material||`Fe`,e?.isotope||null,e?.polytopeId||null),i=d1(e,1),a=Math.max(1e-48,i.vol),o=Math.cbrt(3*a/(4*Math.PI)),s=Math.max(1.8,Number(e?.tempK)||300),c=Math.max(1,Number(r?.boilTempK)||100),d=Math.max(1,Number(r?.rhoSolid)||1e3),f=e?.densityKgM3!=null&&Number.isFinite(e.densityKgM3)&&e.densityKgM3>0?e.densityKgM3:null,p=f!==null&&f<.1*d,m=s>((n&&Number.isFinite(Number(n.ambientPressurePa))?Number(n.ambientPressurePa):101325)<100&&c<120?c*.45:c),h=!!(!e?.isStatic&&!e?.weldGroupId&&o>=1e7&&(p||m)),g=Array.isArray(r?.species)?r.species:[],_=g.length===1&&g[0].Z===1&&(Number(g[0].count)||1)===1&&s<1800?2:1,v=Math.max(1e-28,(Number(r?.molarMassKgMol)||.002)*_/602214076e15),y=2*o*1380649e-29*s/(v*p_),b=y/m_,x=Math.min(.01*d,Math.max(1e-30,1.15*y/a)),S=f===null?h?x:d:f,C=S*a,w=C/m_,T=Math.sqrt(3*Math.PI/(32*p_*Math.max(1e-30,S))),E=u(r);return{volumeM3:a,rEffM:o,boundRSi:i.boundR,tempK:s,boilTempK:c,rhoSolid:d,densityKgM3:S,hasExplicitDensity:f!==null,massKg:C,massSolar:w,jeansMassKg:y,jeansMassSolar:b,jeansSupercritical:C>=y,freeFallTimeS:T,isSelfGravitatingGasCloud:h,xH:E.xH,xHe:E.xHe,xZ:E.xZ}}function h1(e,t,n=[],r=null){let i=e?.scale||[.1,.1,.1],a=Math.max(u_,(Math.abs(i[0]||0)+Math.abs(i[1]||0)+Math.abs(i[2]||0))/3),o=d(t),s=Math.max(4,Number(e?.tempK)||Number(r?.ambientTempK)||300),c=4/3*Math.PI*a*a*a,l=m1(e,t,r),u=a>=1e-6&&a<=.05,f=!(!e||e.shape!==`Sphere`&&e.shape!==`Cylinder`||e.isStatic||e.weldGroupId||l.isSelfGravitatingGasCloud),p=Array.isArray(n)&&n.some(t=>t&&t!==e&&(Number(t.tempK)||0)>=5e4),m=Array.isArray(n)&&n.some(t=>{if(!t||t===e)return!1;let n=Math.abs(Number(t.coilCurrentA)||0),r=Array.isArray(t.magnetizationT)?Math.hypot(Number(t.magnetizationT[0])||0,Number(t.magnetizationT[1])||0,Number(t.magnetizationT[2])||0):0;return n>=1e4||r>=.5}),h=!!(f&&u&&(e.continuum||o.isFusionFuel&&(p||m))),g=Number.isFinite(Number(e?.densityKgM3))&&Number(e.densityKgM3)>0?Number(e.densityKgM3):Number(t?.rhoSolid)||170;!(Number(e?.densityKgM3)>0)&&t?.species?.length===1&&t.species[0].Z<=2&&(s<=35&&t.species[0].Z===1?g=85*(o.meanIonMassAmu/1.007825):s>50&&(g=$(+o.meanIonMassAmu,1,6))),g=$(g,.5,25e3);let _=g*c,v=$(240*o.avgZ**.65/Math.sqrt(Math.max(1,o.meanIonMassAmu/2.0141)),80,640);return{isIcfTarget:h,rEffM:a,boundRSi:Math.hypot(i[0]||0,i[1]||0,i[2]||0),volM3:c,rho0KgM3:g,massKg:_,tempK:s,meanIonMassAmu:o.meanIonMassAmu,avgZ:o.avgZ,fD:o.fD,fT:o.fT,fHe3:o.fHe3,isFusionFuel:o.isFusionFuel,kappaXrayM2Kg:v}}function g1(e={}){let t=e&&typeof e==`object`&&!Array.isArray(e)?e:{},n=Array.isArray(t.parts)?t.parts.filter(e=>e&&typeof e==`object`&&!Array.isArray(e)).slice(0,384):[],r=new Set,i=n.map((e,t)=>{let n=p1(e,t),i=n.id,a=1;for(;r.has(i);)i=`${n.id.slice(0,56)}-${a}`,a+=1;return r.add(i),{...n,id:i}}),a=typeof t.environment==`string`&&Object.prototype.hasOwnProperty.call(e1,t.environment)?t.environment:`earth_lab`,o=f1(t.id,64,``),s=f1(t.name,80,``),c=n1(t.workingScaleM),l=c!==null&&c>0?c_(c):null,u=n1(t.simDtSec),d=u!==null&&u>0?$(u,1e-12,1e16):null,f=n1(t.savedAtMs),p={schema:l_,id:o||`custom-assembly`,name:s||`Untitled Assembly`,description:f1(t.description,320,``),environment:a,parts:i,eshkolClosure:function(e){if(!e||typeof e!=`object`||Array.isArray(e)||e.schema!==`ulg.workshop.eshkol-distilled-closure.v1`||!Array.isArray(e.validityBox)||e.validityBox.length<2)return null;let t=n1(e.validityBox[0]),n=n1(e.validityBox[1]);if(t===null||n===null||!(n>t)||!Array.isArray(e.coefficients)||e.coefficients.length===0||e.coefficients.length>64)return null;let r=[];for(let t=0;t<e.coefficients.length;t+=1){let n=n1(e.coefficients[t]);if(n===null)return null;r.push(n)}let i=n1(e.degree),a=n1(e.maxRelError),o=n1(e.maxAbsError);if(i===null||a===null||a<0)return null;let s=f1(e.axisName,48,`temperatureK`),c=f1(e.axisUnit,16,``),l=f1(e.observable,48,`observable`),u=f1(e.outputUnit,16,``),d=f1(e.geometryFingerprint,128,``),f=Array.isArray(e.packedGpuTable)&&e.packedGpuTable.length<=256?e.packedGpuTable.map(e=>r1(e,0)):[];return Object.freeze({schema:`ulg.workshop.eshkol-distilled-closure.v1`,lawId:f1(e.lawId,128,`workshop-distilled:${l}`),sourceHash:f1(e.sourceHash,128,``),domainHash:f1(e.domainHash,128,``),invalidationKey:f1(e.invalidationKey,128,``),geometryFingerprint:d,axisName:s,axisUnit:c,observable:l,outputUnit:u,validityBox:Object.freeze([t,n]),degree:Math.max(1,Math.min(32,Math.trunc(i))),coefficients:Object.freeze(r),packedGpuTable:Object.freeze(f),maxAbsError:o===null?0:Math.max(0,o),maxRelError:Math.max(0,a),certifiedWithinTolerance:!!(e.certifiedWithinTolerance&&a<=.25),fallbackPolicy:`strict`,scientificValidation:!1,distilledAtIso:f1(e.distilledAtIso,40,``)})}(t.eshkolClosure)};return l!==null&&(p.workingScaleM=l),d!==null&&(p.simDtSec=d),f!==null&&f>0&&(p.savedAtMs=Math.trunc(f)),typeof t.floorEnabled==`boolean`&&(p.floorEnabled=t.floorEnabled),typeof t.gravityEnabled==`boolean`&&(p.gravityEnabled=t.gravityEnabled),p}var _1=Math.cos(-.45),e0=Math.sin(-.45),t0=Math.cos(.45),n0=Math.sin(.45);function r0(e,t,n=null){let r=t[0],i=t[1],a=t[2],o=e.scale,s=Math.max(Math.abs(o[0]),Math.abs(o[1]),Math.abs(o[2]),u_)>=.015,c=s?.015:u_,l=Math.max(c,o[0]),u=Math.max(c,o[1]),d=Math.max(c,o[2]),f=e.shape;if(f===`CustomMesh`&&e.customMesh)return s_(e.customMesh,[r,i,a],n);if(f===`Sphere`){let e=Math.max(c,(l+u+d)/3);return Math.hypot(r,i,a)-e}if(f===`Cylinder`||f===`Gear`){let e=.5*(l+d),t=Math.hypot(r,a)-e,n=Math.abs(i)-u;return Math.hypot(Math.max(t,0),Math.max(n,0))+Math.min(Math.max(t,n),0)}if(f===`Tube`){let t=.5*(l+d),n=t*$(e.innerRadiusRatio||.65,.15,.92),o=Math.hypot(r,a),s=Math.max(o-t,n-o),c=Math.abs(i)-u;return Math.hypot(Math.max(s,0),Math.max(c,0))+Math.min(Math.max(s,c),0)}if(f===`Torus`){let e=.5*(l+d),t=Math.max(s?.02:u_,e*.72),n=Math.max(s?.012:u_,Math.min(u,e*.28));return Math.hypot(Math.hypot(r,a)-t,i)-n}if(f===`Cone`){let e=.5*(l+d),t=2*u,n=Math.hypot(r,a),o=i-u,s=-t,c=e*e+s*s,f=$((n*e+o*s)/Math.max(1e-60,c),0,1),p=n-e*f,m=o-s*f,h=n-e*$(n/Math.max(1e-30,e),0,1),g=o+t,_=Math.min(p*p+m*m,h*h+g*g),v=Math.max(s*(n-e)-e*(o+t),-(o+t),o);return Math.sqrt(_)*(v<=0?-1:1)}if(f===`Blade`){let e=r*_1-a*e0,t=r*e0+a*_1;r=e,a=t}let p=Math.abs(r)-l,m=Math.abs(i)-u,h=Math.abs(a)-d;return Math.hypot(Math.max(p,0),Math.max(m,0),Math.max(h,0))+Math.min(Math.max(p,m,h),0)}function i0(e){let t=i1(e.rotDeg),n=o1(t),r=e.pos,i=e.scale,a=Math.max(Math.abs(i[0]),Math.abs(i[1]),Math.abs(i[2]),u_)>=.015,o=a?.015:u_,s=Math.max(o,i[0]),c=Math.max(o,i[1]),l=Math.max(o,i[2]),u=e.shape,d=[],f=null;if(u===`CustomMesh`&&e.customMesh){f=o_(e.customMesh);for(let t=0;t<e.customMesh.verts.length;t+=1)d.push([...e.customMesh.verts[t]]);for(let t=0;t<e.customMesh.faces.length;t+=1){let{center:n}=e_(e.customMesh.verts,e.customMesh.faces[t]);d.push(n)}}else if(u===`Sphere`){let e=Math.max(o,(s+c+l)/3);d.push([0,0,0],[e,0,0],[-e,0,0],[0,e,0],[0,-e,0],[0,0,e],[0,0,-e]);let t=e/Math.sqrt(3);for(let e of[-t,t])for(let n of[-t,t])for(let r of[-t,t])d.push([e,n,r])}else if(u===`Tube`){let t=.5*(s+l),n=t*$(e.innerRadiusRatio||.65,.15,.92),r=.5*(t+n);for(let e of[-c,0,c])for(let i=0;i<12;i+=1){let a=i/12*Math.PI*2,o=Math.cos(a),s=Math.sin(a);d.push([t*o,e,t*s]),d.push([r*o,e,r*s]),d.push([n*o,e,n*s])}}else if(u===`Cylinder`||u===`Gear`){let e=.5*(s+l);d.push([0,0,0],[0,-c,0],[0,c,0]);for(let t of[-c,0,c])for(let n=0;n<12;n+=1){let r=n/12*Math.PI*2;d.push([e*Math.cos(r),t,e*Math.sin(r)])}}else if(u===`Cone`){let e=.5*(s+l);d.push([0,c,0],[0,-c,0],[0,0,0]);for(let t=0;t<12;t+=1){let n=t/12*Math.PI*2,r=Math.cos(n),i=Math.sin(n);d.push([e*r,-c,e*i],[.5*e*r,0,.5*e*i])}}else if(u===`Torus`){let e=.5*(s+l),t=Math.max(a?.02:u_,e*.72),n=Math.max(a?.012:u_,Math.min(c,e*.28));for(let e=0;e<16;e+=1){let r=e/16*Math.PI*2,i=Math.cos(r),a=Math.sin(r);d.push([t*i,0,t*a],[(t+n)*i,0,(t+n)*a],[(t-n)*i,0,(t-n)*a],[t*i,n,t*a],[t*i,-n,t*a])}}else for(let e of[-1,0,1])for(let t of[-1,0,1])for(let n of[-1,0,1]){let r=e*s,i=t*c,a=n*l;if(u===`Blade`){let e=r*t0-a*n0,t=r*n0+a*t0;r=e,a=t}d.push([r,i,a])}let p=1/0,m=1/0,h=1/0,g=-1/0,_=-1/0,v=-1/0,y=Array(d.length);for(let e=0;e<d.length;e+=1){let n=c1(t,d[e]),i=n[0]+r[0],a=n[1]+r[1],o=n[2]+r[2];y[e]=[i,a,o],i<p&&(p=i),i>g&&(g=i),a<m&&(m=a),a>_&&(_=a),o<h&&(h=o),o>v&&(v=o)}return{part:e,pos:r,invQ:n,customSdfCache:f,worldPts:y,min:[p,m,h],max:[g,_,v]}}function a0(e,t){let n=[t[0]-e.pos[0],t[1]-e.pos[1],t[2]-e.pos[2]];return r0(e.part,c1(e.invQ,n),e.customSdfCache)}function o0(e,t,n=.0015,r=null,i=null){let a=r||i0(e),o=i||i0(t),s=Math.max(0,a.min[0]-o.max[0],o.min[0]-a.max[0]),c=Math.max(0,a.min[1]-o.max[1],o.min[1]-a.max[1]),l=Math.max(0,a.min[2]-o.max[2],o.min[2]-a.max[2]);if(s*s+c*c+l*l>n*n)return!1;for(let e=0;e<a.worldPts.length;e+=1)if(a0(o,a.worldPts[e])<=n)return!0;for(let e=0;e<o.worldPts.length;e+=1)if(a0(a,o.worldPts[e])<=n)return!0;let u=.5*n,d=Math.max(a.min[0],o.min[0])-u,f=Math.min(a.max[0],o.max[0])+u,p=Math.max(a.min[1],o.min[1])-u,m=Math.min(a.max[1],o.max[1])+u,h=Math.max(a.min[2],o.min[2])-u,g=Math.min(a.max[2],o.max[2])+u;if(d<=f&&p<=m&&h<=g)for(let e=0;e<3;e+=1){let t=d+(f-d)*(e*.5);for(let e=0;e<3;e+=1){let n=p+(m-p)*(e*.5);for(let e=0;e<3;e+=1){let r=[t,n,h+(g-h)*(e*.5)];if(a0(a,r)<=u&&a0(o,r)<=u)return!0}}}return!1}function s0(e=[],t=.0015){let n=Array.isArray(e)?e:[],r=n.map(e=>i0(p1(e))),i=new Map,a=[];for(let e=0;e<n.length;e+=1){let t=r[e].part;if(t.weldGroupId){let n=i.get(t.weldGroupId);n||(n={weldGroupId:t.weldGroupId,partIndices:[]},i.set(t.weldGroupId,n),a.push({kind:`weld`,bucket:n})),n.partIndices.push(e)}else a.push({kind:`single`,partIndex:e,key:t.id})}let o=[],s=[];for(let e of a){if(e.kind===`single`){o.push({key:e.key,weldGroupId:null,partIndices:[e.partIndex]});continue}let{weldGroupId:n,partIndices:i}=e.bucket;if(i.length<=1){o.push({key:n,weldGroupId:n,partIndices:[...i]});continue}let a=new Uint8Array(i.length),c=[];for(let e=0;e<i.length;e+=1){if(a[e])continue;a[e]=1;let n=[e],o=[];for(;n.length>0;){let e=i[n.shift()];o.push(e);for(let o=0;o<i.length;o+=1){if(a[o])continue;let s=i[o],c=t;if(t===.0015){let t=Math.max(r[e].part.scale[0],r[e].part.scale[1],r[e].part.scale[2]),n=Math.max(r[s].part.scale[0],r[s].part.scale[1],r[s].part.scale[2]),i=Math.min(t,n);(i<.005||i>6)&&(c=Math.max(u_,i*.015))}o0(r[e].part,r[s].part,c,r[e],r[s])&&(a[o]=1,n.push(o))}}c.push(o)}if(c.length===1)o.push({key:n,weldGroupId:n,partIndices:c[0]});else{s.push({weldGroupId:n,componentCount:c.length,components:c.map(e=>e.map(e=>r[e].part.id))});for(let e=0;e<c.length;e+=1)o.push({key:`${n}#${e}`,weldGroupId:n,partIndices:c[e]})}}return{groups:o,disconnectedWeldSplits:s,probes:r}}function c0(e){let t=Math.max(u_,Math.abs(e.scale?.[0]||0),Math.abs(e.scale?.[1]||0),Math.abs(e.scale?.[2]||0));return Math.max(-64,Math.min(96,Math.round(Math.log2(t/.14))))}function l0(e,t){return!e||t===1?e:{...e,verts:e.verts.map(e=>[e[0]*t,e[1]*t,e[2]*t]),virtualMirrorPlane:e.virtualMirrorPlane?{normal:[...e.virtualMirrorPlane.normal],d:e.virtualMirrorPlane.d*t}:null}}function u0(e=[],t=null,n=[0,0,0],{excludeOrigIndices:r=null,liveBodiesByOrigIdx:i=null}={}){let a=[],o=4*Math.PI*1e-7,s=0,c=0,l=0,u=0,d=0,f=0,m=0;for(let h=0;h<e.length;h+=1){if(r&&r.has(h))continue;let g=e[h];if(!g)continue;let _=i?i.get(h):null,v=!!(_&&Number(_.tempK)>=1e5);if(_&&(_.outsideActiveChart||!v&&Number.isFinite(_.intactFrac)&&_.intactFrac<.05))continue;let y=p(g.material,g.isotope,g.polytopeId||null),b=t?.materials?t.materials[t.keyToIndex.get(y)??0]:null,x=_?.pos||g.pos||[0,0,0],S=_?.quat||i1(g.rotDeg||[0,0,0]),C=g.scale||[.001,.001,.001],w=Math.abs(C[0]||0),T=Math.abs(C[1]||0),E=Math.abs(C[2]||0),D=8*(w*T+T*E+E*w);if(g.shape===`Sphere`){let e=(w+T+E)/3;D=4*Math.PI*e*e}else if(g.shape===`Cylinder`||g.shape===`Gear`){let e=.5*(w+E);D=2*Math.PI*e*e+4*Math.PI*e*T}else if(g.shape===`Tube`){let e=.5*(w+E),t=e*$(g.innerRadiusRatio||.65,.15,.92);D=4*Math.PI*(e+t)*T+2*Math.PI*Math.max(0,e*e-t*t)}else if(g.shape===`Torus`){let e=.5*(w+E),t=e*.72,n=Math.min(T,e*.28);D=4*Math.PI*Math.PI*t*n}let O=b?.f0Rgb?(b.f0Rgb[0]+b.f0Rgb[1]+b.f0Rgb[2])/3:.2,k=Math.max(4,Number(_?.tempK??g.tempK)||300),A=$(1-O*.75,.22,.96),j=k>=5e4?Math.max(.85,A):A,M=Math.max(1e-12,D);if(g.shape===`Tube`||g.shape===`Torus`){let e=.5*(w+E),t=g.shape===`Torus`?Math.max(0,e*.44):e*$(g.innerRadiusRatio||.65,.15,.92),n=.5*(e+t),r=M*.25,i=Math.max(1e-6,Math.hypot(Math.max(1e-6,e-t)*.5,T)*.8),o=[[n,0,0],[-n,0,0],[0,0,n],[0,0,-n]];for(let e=0;e<o.length;e+=1){let t=c1(S,o[e]);a.push(Object.freeze({origPartIndex:h,posSi:Object.freeze([x[0]+t[0],x[1]+t[1],x[2]+t[2]]),radiusM:i,areaM2:r,tempK:k,emissivity:j}))}}else a.push(Object.freeze({origPartIndex:h,posSi:Object.freeze([x[0],x[1],x[2]]),radiusM:Math.max(1e-6,Math.hypot(w,T,E)*.6),areaM2:M,tempK:k,emissivity:j}));let N=n[0]-(Number(x[0])||0),P=n[1]-(Number(x[1])||0),F=n[2]-(Number(x[2])||0),I=Math.hypot(N,P,F),L=Number(g.coilCurrentA)||0;if(Math.abs(L)>1&&(b?.sigmaSPerM||0)>1){let e=Number(b?.tcScK)||0,t=L*(e>1?k<e?1:.02:1),n=c1(S,[0,1,0]),r=Math.max(1e-6,.5*(w+E)),i=g.shape===`Torus`?r*.44:g.shape===`Tube`?r*$(g.innerRadiusRatio||.65,.15,.92):0,a=Math.max(1e-6,g.shape===`Tube`||g.shape===`Torus`?.5*(r+i):r),p=N*n[0]+P*n[1]+F*n[2],h=Math.max(0,I*I-p*p),_=(a*a+p*p+.5*h)**1.5,v=o*t*a*a/Math.max(1e-24,2*_);s+=n[0]*v,c+=n[1]*v,l+=n[2]*v;let y=a/Math.max(a,Math.hypot(a,I)),x=Math.abs(t)*y;u+=x,d+=n[0]*x,f+=n[1]*x,m+=n[2]*x}let R=Array.isArray(g.magnetizationT)?g.magnetizationT:[0,0,0],z=Math.hypot(R[0]||0,R[1]||0,R[2]||0);if(z>1e-4&&(b?.mSatT||0)>.05){let e=Number(b?.curieTK)||0;if(e>1&&k<e){let t=Math.sqrt(Math.max(0,1-k/e*(k/e))),n=Math.min(1,(b.mSatT||1)/z)*t,r=c1(S,[R[0]*n,R[1]*n,R[2]*n]),i=Math.max(1e-6,Math.hypot(w,T,E));if(I<=i*1.15)s+=.667*r[0],c+=.667*r[1],l+=.667*r[2];else{let e=Math.max(1e-18,8*w*T*E),t=Math.max(i,I),n=N/t,a=P/t,o=F/t,u=r[0]*n+r[1]*a+r[2]*o,d=e/(4*Math.PI*t*t*t);s+=d*(3*u*n-r[0]),c+=d*(3*u*a-r[1]),l+=d*(3*u*o-r[2])}}}}let h=0;for(let e=0;e<a.length;e+=1)a[e].tempK>h&&(h=a[e].tempK);let g=Math.hypot(s,c,l),_=Math.hypot(d,f,m),v=_>1e-6?[d/_,f/_,m/_]:g>1e-6?[s/g,c/g,l/g]:[0,1,0],y=g>=.05||u>=1e4,b=Object.freeze({bExtT:Object.freeze([$(s,-2e3,2e3),$(c,-2e3,2e3),$(l,-2e3,2e3)]),bExtMagT:$(g,0,2e3),pinchCurrentA:$(u,0,5e7),pinchAxis:Object.freeze(v),hasExternalEm:y});return{emittersSi:a,maxEmitterTempK:h,externalEm:b}}function d0(e,{gridDims:t=[24,18,24],domainPaddingM:n=.55}={}){let r=g1(e),a=t1(r),o=r.parts.map(e=>p(e.material,e.isotope,e.polytopeId||null)),s=i(o),c=function(e){let t=Array.isArray(e?.parts)?e.parts:[],n=e?.workingScaleM!=null&&Number.isFinite(e.workingScaleM)&&e.workingScaleM>0?c_(e.workingScaleM):null,r=!0,i=!0,a=!0,o=!1,s=1/0,c=-1/0,l=Array(t.length);for(let e=0;e<t.length;e+=1){let n=t[e],u=Math.max(u_,Math.abs(n.scale?.[0]||0),Math.abs(n.scale?.[1]||0),Math.abs(n.scale?.[2]||0));(u<.005||u>6)&&(r=!1);let d=Math.max(Math.abs(n.pos?.[0]||0),Math.abs(n.pos?.[1]||0),Math.abs(n.pos?.[2]||0));(d>24||(n.pos?.[1]||0)<-.5)&&(i=!1);let f=n.isStatic?2e3:96;(u<.005||u>f||d>12e3||(n.pos?.[1]||0)<-.5)&&(a=!1);let p=c0(n);l[e]=p,p>=-2&&p<=2&&d<=12e3&&(o=!0),p<s&&(s=p),p>c&&(c=p)}let u=n===null||n>=.1&&n<=10,d=t.length>0?r&&i||a&&o:u,f=0;if(!d){if(t.length>0){let e=[...l].sort((e,t)=>e-t);f=e[Math.floor(e.length/2)]}else n!==null&&(f=Math.max(-64,Math.min(96,Math.round(Math.log2(n)))))}let p=f===0?1:2**f,m=f===0?1:p<=1?Math.sqrt(p):Math.min(Math.sqrt(p),1e8),h=p/m,g=p*p*p,_=g*h*h,v=[0,0,0];if(!d&&t.length>0){let e=1/0,n=-1/0,r=1/0,i=-1/0,a=1/0,o=-1/0,s=0;for(let c=0;c<t.length;c+=1){if(Math.abs(l[c]-f)>12)continue;let u=t[c],d=Math.hypot(u.scale[0],u.scale[1],u.scale[2]);e=Math.min(e,u.pos[0]-d),n=Math.max(n,u.pos[0]+d),r=Math.min(r,u.pos[1]-d),i=Math.max(i,u.pos[1]+d),a=Math.min(a,u.pos[2]-d),o=Math.max(o,u.pos[2]+d),s+=1}if(s===0){let s=t[0];e=n=s.pos[0],r=i=s.pos[1],a=o=s.pos[2]}let c=.5*(e+n),u=.5*(a+o);v=[c,r>=-2*p&&i<=32*p?0:Math.floor(r/p)*p,u]}let y=Math.max(-7,-64-f),b=Math.min(8,y+15,96-f),x=H({referenceSpacingM:.14,rootGlobalBaseLevel:f,rootLocalMinLevel:y,rootLocalMaxLevel:Math.max(y,b),maxActiveCharts:64,minIdleEpochsBeforeRetire:16}),S=new Map,C=Array(t.length);for(let e=0;e<t.length;e+=1){let t=l[e],n=x.ensureChartForScaleLevel({targetGlobalLevel:t,localSpanLevels:16,label:`workshop-L${t}`});C[e]=n.chartId,S.set(n.chartId,(S.get(n.chartId)||0)+1)}if(t.length===0)x.setChartOccupancy(0,1);else for(let[e,t]of S.entries())x.setChartOccupancy(e,t);let w=x.snapshotAtlas(),T=N(w),E=R(v[0]),D=R(v[1]),O=R(v[2]),k=Number.isFinite(s)?s:f,A=Number.isFinite(c)?c:f,j=Math.max(0,(A-k)*Math.LOG10E*Math.LN2),M=f>=10?p_*m*m:0,P=(0-v[1])/p;return{globalBaseLevel:f,chartScaleM:p,chartOriginM:v,chartOriginHi:[E[0],D[0],O[0]],chartOriginLo:[E[1],D[1],O[1]],timeScaleS:m,velocityScaleMS:h,massScaleKg:g,energyScaleJ:_,selfGravityGChart:M,floorYChart:P,isIdentityChart:d,minPartLevel:k,maxPartLevel:A,spanOrdersOfMagnitude:Number(j.toFixed(2)),activeChartCount:w.chartCount,partLevels:l,partChartIds:C,scaleAtlas:w,packedScaleCharts:T}}(r),{globalBaseLevel:l,chartScaleM:u,chartOriginM:f,timeScaleS:m,isIdentityChart:h,partLevels:g,partChartIds:_,scaleAtlas:v,packedScaleCharts:y}=c,b=1/u,x=m/u,S=[],C=[],w=[],T=[],E=[],D=[];for(let e=0;e<r.parts.length;e+=1){let t=r.parts[e],n=g[e],i=!h&&Math.abs(n-l)>12,o=p(t.material,t.isotope,t.polytopeId||null),c=s.keyToIndex.get(o)??0,u=s.materials[c],d=m1(t,u,a);if(d.isSelfGravitatingGasCloud&&!i){T.push({...t,origPartIndex:e,shapeId:h_[t.shape]??2,matIdx:c,scaleLevel:n,chartId:_[e],densityKgM3:d.densityKgM3,massKg:d.massKg,massSolar:d.massSolar,jeansMassKg:d.jeansMassKg,jeansMassSolar:d.jeansMassSolar,jeansSupercritical:d.jeansSupercritical,freeFallTimeS:d.freeFallTimeS,rEffM:d.rEffM,boundRSi:d.boundRSi,xH:d.xH,xHe:d.xHe,xZ:d.xZ});continue}let v=h1(t,u,r.parts,a);if(v.isIcfTarget&&!i){E.push({...t,origPartIndex:e,shapeId:h_[t.shape]??2,matIdx:c,scaleLevel:n,chartId:_[e],densityKgM3:v.rho0KgM3,massKg:v.massKg,rEffM:v.rEffM,boundRSi:v.boundRSi,meanIonMassAmu:v.meanIonMassAmu,avgZ:v.avgZ,fD:v.fD,fT:v.fT,fHe3:v.fHe3,isFusionFuel:v.isFusionFuel,kappaXrayM2Kg:v.kappaXrayM2Kg});continue}!i&&(t.shape===`Sphere`||t.shape===`Cylinder`)&&!t.isStatic&&!t.weldGroupId&&!d.isSelfGravitatingGasCloud&&v.rEffM>=1e-6&&v.rEffM<=.05&&(v.isFusionFuel||t.continuum)&&D.push(Object.freeze({origPartIndex:e,matIdx:c,pos:Object.freeze([...t.pos]),rEffM:v.rEffM,rho0KgM3:v.rho0KgM3,massKg:v.massKg,tempK:v.tempK,meanIonMassAmu:v.meanIonMassAmu,avgZ:v.avgZ,fD:v.fD,fT:v.fT,fHe3:v.fHe3,isFusionFuel:v.isFusionFuel,kappaXrayM2Kg:v.kappaXrayM2Kg}));let y=t;if(!h){let e=i?[.14,.14,.14]:[$(t.scale[0]*b,1e-4,2048),$(t.scale[1]*b,1e-4,2048),$(t.scale[2]*b,1e-4,2048)],n=i?[0,-1e5,0]:[$((t.pos[0]-f[0])*b,-4096,4096),$((t.pos[1]-f[1])*b,-4096,4096),$((t.pos[2]-f[2])*b,-4096,4096)];y={...t,pos:n,scale:e,customMesh:!i&&t.customMesh?l0(t.customMesh,b):null,isStatic:i?!0:t.isStatic,initVel:i?[0,0,0]:[$(t.initVel[0]*x,-5e6,5e6),$(t.initVel[1]*x,-5e6,5e6),$(t.initVel[2]*x,-5e6,5e6)],initAngVel:i?[0,0,0]:[$(t.initAngVel[0]*m,-80,80),$(t.initAngVel[1]*m,-80,80),$(t.initAngVel[2]*m,-80,80)]}}y.continuum&&!i?w.push({...y,matIdx:c}):(S.push(y),C.push({origPartIndex:e,posSi:[...t.pos],scaleSi:[...t.scale],scaleLevel:n,chartId:_[e],outsideActiveChart:i}))}let{groups:O,disconnectedWeldSplits:k}=s0(S,.0015);if(O.length>96)throw RangeError(`Assembly exceeds 96 rigid body limit (${O.length} physical bodies)`);let A=[],j=[],M=1/0,P=0,F=1/0,I=1/0,L=-1/0,z=1.6,B=-1/0,V=1/0,U=1/0,ee=1/0,te=-1/0,ne=1.6,re=-1/0;for(let e=0;e<w.length;e+=1){let t=w[e],n=Math.hypot(t.scale[0],t.scale[1],t.scale[2]);M=Math.min(M,t.pos[0]-n),L=Math.max(L,t.pos[0]+n),I=Math.min(I,t.pos[1]-n),P=Math.min(P,Math.max(0,t.pos[1]-n)),z=Math.max(z,t.pos[1]+n),F=Math.min(F,t.pos[2]-n),B=Math.max(B,t.pos[2]+n)}let ie=!1,ae=!1,oe=!1,W=!1,se=!1,G=!1,K=1/0,q=-1/0;for(let e=0;e<O.length;e+=1){let t=O[e],n=t.partIndices.map(e=>{let t=S[e],n=C[e],r=p(t.material,t.isotope,t.polytopeId||null),i=s.keyToIndex.get(r)??0,a=s.materials[i],o=d1(t,t.densityKgM3!=null&&t.densityKgM3>0?t.densityKgM3:a.rhoSolid),c=i1(t.rotDeg);return{partIndex:e,origPartIndex:n.origPartIndex,meta:n,part:t,matIdx:i,mat:a,geom:o,qWorld:c}}),i=n.every(e=>e.meta.outsideActiveChart),o=i||n.some(e=>e.part.isStatic),c=0,l=0,m=0,g=0,_=0,v=0,y=0,b=0,x=0,w=0,T=0;for(let e of n){let t=e.geom.comLocal?c1(e.qWorld,e.geom.comLocal):[0,0,0];e.posCm=[e.part.pos[0]+t[0],e.part.pos[1]+t[1],e.part.pos[2]+t[2]],c+=e.geom.mass,l+=e.geom.mass*e.posCm[0],m+=e.geom.mass*e.posCm[1],g+=e.geom.mass*e.posCm[2],_+=e.geom.mass*e.part.tempK,v+=e.geom.mass*e.part.initVel[0],y+=e.geom.mass*e.part.initVel[1],b+=e.geom.mass*e.part.initVel[2],x+=e.geom.mass*e.part.initAngVel[0],w+=e.geom.mass*e.part.initAngVel[1],T+=e.geom.mass*e.part.initAngVel[2];let n=Math.hypot(e.part.magnetizationT[0],e.part.magnetizationT[1],e.part.magnetizationT[2]);(e.mat.nuclear.macroSigF2>1e-4||e.mat.nuclear.macroSigF1>1e-4)&&(ie=!0),(e.mat.isElectrolyte||e.mat.mSatT>.05&&n>1e-4||Math.abs(e.part.coilCurrentA)>1)&&(ae=!0),!e.mat.isElectrolyte&&e.mat.sigmaSPerM>10&&(e.part.tempK<K&&(K=e.part.tempK),e.part.tempK>q&&(q=e.part.tempK)),e.part.cavityFill===`h2o`&&(G=oe=!0),e.part.cavityFill===`fuel_air`&&(se=oe=!0),e.part.cavityFill===`dt_plasma`&&(W=ae=!0)}let E=c>0?1/c:0;l*=E,m*=E,g*=E,_*=E,v*=E,y*=E,b*=E,x*=E,w*=E,T*=E;let D=[0,Math.sin(-.225),0,Math.cos(-.225)],k=[0,0,0,0,0,0,0,0,0],N=!1;for(let e of n){let t=e.part.shape===`Blade`?s1(a1(e.qWorld,D)):e.qWorld;e.qInertia=t;let n=l1(t);if(e.geom.inertiaTensor3x3){N=!0;let t=e.geom.inertiaTensor3x3,r=[0,0,0,0,0,0,0,0,0];for(let e=0;e<3;e+=1)for(let i=0;i<3;i+=1)r[e*3+i]=n[e*3+0]*t[0+i]+n[e*3+1]*t[3+i]+n[e*3+2]*t[6+i];for(let e=0;e<3;e+=1)for(let t=0;t<3;t+=1)k[e*3+t]+=r[e*3+0]*n[t*3+0]+r[e*3+1]*n[t*3+1]+r[e*3+2]*n[t*3+2]}else{let[t,r,i]=e.geom.inertiaLocal;for(let e=0;e<3;e+=1)for(let a=0;a<3;a+=1)k[e*3+a]+=n[e*3+0]*t*n[a*3+0]+n[e*3+1]*r*n[a*3+1]+n[e*3+2]*i*n[a*3+2]}let r=e.posCm[0]-l,i=e.posCm[1]-m,a=e.posCm[2]-g,o=r*r+i*i+a*a;k[0]+=e.geom.mass*(o-r*r),k[1]+=e.geom.mass*(-r*i),k[2]+=e.geom.mass*(-r*a),k[3]+=e.geom.mass*(-i*r),k[4]+=e.geom.mass*(o-i*i),k[5]+=e.geom.mass*(-i*a),k[6]+=e.geom.mass*(-a*r),k[7]+=e.geom.mass*(-a*i),k[8]+=e.geom.mass*(o-a*a)}let{diag:P,quat:R}=n.length===1&&!N?{diag:n[0].geom.inertiaLocal,quat:n[0].qInertia}:u1(k),H=o1(R),J=j.length,ce=.05;for(let t of n){let n=c1(H,[t.part.pos[0]-l,t.part.pos[1]-m,t.part.pos[2]-g]),i=s1(a1(H,t.qWorld)),o=Math.hypot(n[0],n[1],n[2])+t.geom.boundR;o>ce&&(ce=o),t.meta.outsideActiveChart||(M=Math.min(M,t.part.pos[0]-t.geom.boundR),L=Math.max(L,t.part.pos[0]+t.geom.boundR),I=Math.min(I,t.part.pos[1]-t.geom.boundR),z=Math.max(z,t.part.pos[1]+t.geom.boundR),F=Math.min(F,t.part.pos[2]-t.geom.boundR),B=Math.max(B,t.part.pos[2]+t.geom.boundR));let c=d(t.mat),f=!!((c.isFusionFuel||c.isTritiumBreeder)&&r.parts.some(e=>{if(!e||e===t.part)return!1;let n=p(e.material,e.isotope,e.polytopeId||null),r=s.materials[s.keyToIndex.get(n)??0];if(!((r?.nuclear?.macroSigF1||0)>1e-4||(r?.nuclear?.macroSigF2||0)>1e-4||e.cavityFill===`dt_plasma`||Math.abs(Number(e.coilCurrentA)||0)>1||Math.abs((Number(e.tempK)||0)-a.ambientTempK)>1e3))return!1;let i=Array.isArray(t.meta?.posSi)?t.meta.posSi:t.part.pos,o=(i[0]||0)-(e.pos?.[0]||0),c=(i[1]||0)-(e.pos?.[1]||0),l=(i[2]||0)-(e.pos?.[2]||0);return Math.hypot(o,c,l)<=4*u}));!t.meta.outsideActiveChart&&(t.mat.nuclear.macroSigF2>1e-4||t.mat.nuclear.macroSigF1>1e-4||t.part.cavityFill!==`none`||t.mat.isElectrolyte||t.mat.mSatT>.05&&Math.hypot(t.part.magnetizationT[0],t.part.magnetizationT[1],t.part.magnetizationT[2])>1e-4||Math.abs(t.part.coilCurrentA)>1||Math.abs(t.part.tempK-a.ambientTempK)>25||f)&&(V=Math.min(V,t.part.pos[0]-t.geom.boundR),te=Math.max(te,t.part.pos[0]+t.geom.boundR),U=Math.min(U,t.part.pos[1]-t.geom.boundR),ne=Math.max(ne,t.part.pos[1]+t.geom.boundR),ee=Math.min(ee,t.part.pos[2]-t.geom.boundR),re=Math.max(re,t.part.pos[2]+t.geom.boundR));let h=t.part.magnetizationT,_=Math.hypot(h[0],h[1],h[2]),v=t.mat.mSatT>1e-4&&_>1e-6?Math.min(_,t.mat.mSatT)/_:0,y=[h[0]*v,h[1]*v,h[2]*v],b=c1(o1(t.qWorld),y);j.push({partIndex:t.partIndex,origPartIndex:t.origPartIndex,partId:t.part.id,bodyIdx:e,shapeId:h_[t.part.shape]??0,customMesh:t.part.customMesh||null,matIdx:t.matIdx,localPos:n,localQuat:i,scale:[...t.part.scale],scaleSi:[...t.meta.scaleSi],scaleLevel:t.meta.scaleLevel,chartId:t.meta.chartId,outsideActiveChart:t.meta.outsideActiveChart,innerRadiusRatio:t.part.innerRadiusRatio,teeth:t.part.teeth,cavityFillId:__[t.part.cavityFill]??0,magLocal:b,coilCurrentA:t.part.coilCurrentA,tempK:t.part.tempK})}let Y=c1(H,[x,w,T]),X=c1(R,[P[0]*Y[0],P[1]*Y[1],P[2]*Y[2]]),Z=i?[...n[0].meta.posSi]:[f[0]+l*u,f[1]+m*u,f[2]+g*u];A.push({bodyIdx:e,key:t.key,isStatic:o,outsideActiveChart:i,scaleLevel:n[0].meta.scaleLevel,chartId:n[0].meta.chartId,pos:[l,m,g],posSi:Z,quat:R,mass:o?0:c,initMass:c,linMom:o?[0,0,0]:[c*v,c*y,c*b],angMom:o?[0,0,0]:X,inertiaPrin:(()=>{let e=h?1e-5:Math.max(1e-24,c*ce*ce*1e-4);return[Math.max(e,P[0]),Math.max(e,P[1]),Math.max(e,P[2])]})(),boundR:ce,boundRSi:i?Math.hypot(n[0].meta.scaleSi[0],n[0].meta.scaleSi[1],n[0].meta.scaleSi[2]):ce*u,subOff:J,subCnt:n.length,primaryMatIdx:n[0].matIdx,avgTempK:_})}let J=A.length,ce=j.length,Y=new Float32Array(Math.max(1,J)*32);for(let e=0;e<J;e+=1){let t=A[e],n=e*32;Y[n+0]=t.pos[0],Y[n+1]=t.pos[1],Y[n+2]=t.pos[2],Y[n+3]=t.mass,Y[n+4]=t.quat[0],Y[n+5]=t.quat[1],Y[n+6]=t.quat[2],Y[n+7]=t.quat[3];let r=a.ambientPressurePa<10;Y[n+8]=t.linMom[0],Y[n+9]=t.linMom[1],Y[n+10]=t.linMom[2],Y[n+11]=r?0:.015,Y[n+12]=t.angMom[0],Y[n+13]=t.angMom[1],Y[n+14]=t.angMom[2],Y[n+15]=r?0:.012,Y[n+16]=t.inertiaPrin[0],Y[n+17]=t.inertiaPrin[1],Y[n+18]=t.inertiaPrin[2],Y[n+19]=t.boundR,Y[n+20]=t.subOff,Y[n+21]=t.subCnt,Y[n+22]=t.primaryMatIdx,Y[n+23]=+!!t.isStatic,Y[n+24]=t.avgTempK,Y[n+25]=+!t.outsideActiveChart,Y[n+26]=t.initMass,Y[n+27]=0,Y[n+28]=0,Y[n+29]=0,Y[n+30]=0,Y[n+31]=0}let X=new Float32Array(Math.max(1,ce)*24);for(let e=0;e<ce;e+=1){let t=j[e],n=e*24;X[n+0]=t.localPos[0],X[n+1]=t.localPos[1],X[n+2]=t.localPos[2],X[n+3]=t.shapeId,X[n+4]=t.localQuat[0],X[n+5]=t.localQuat[1],X[n+6]=t.localQuat[2],X[n+7]=t.localQuat[3],X[n+8]=t.scale[0],X[n+9]=t.scale[1],X[n+10]=t.scale[2],X[n+11]=t.innerRadiusRatio,X[n+12]=t.bodyIdx,X[n+13]=t.matIdx,X[n+14]=t.teeth,X[n+15]=t.cavityFillId,X[n+16]=t.magLocal[0],X[n+17]=t.magLocal[1],X[n+18]=t.magLocal[2],X[n+19]=t.coilCurrentA,X[n+20]=t.tempK,X[n+21]=A[t.bodyIdx]?.avgTempK??t.tempK,X[n+22]=0,X[n+23]=0}Number.isFinite(M)||(M=-1.2,L=1.2,F=-1.2,B=1.2,z=1.8);let Z=!a.floorEnabled,le=Z?Math.floor(Math.min(0,(Number.isFinite(I)?I:0)-n)*2)*.5:0,ue=Math.ceil(Math.max(2.2,L-M+2*n)*2)*.5,de=Math.ceil(Math.max(1.8,z-le+n)*2)*.5,fe=Math.ceil(Math.max(2.2,B-F+2*n)*2)*.5,pe=.5*(M+L),me=.5*(F+B),he=[pe-.5*ue-.25,le,me-.5*fe],ge=[pe+.5*ue+.75,le+de,me+.5*fe],_e=Number.isFinite(V)?te-V+2*n:1/0,et=Number.isFinite(U)?ne-U+2*n:1/0,tt=Number.isFinite(ee)?re-ee+2*n:1/0,nt=!!(Number.isFinite(V)&&(ue>4&&_e<ue-.5||de>4&&et<de-.5||fe>4&&tt<fe-.5)),Q=nt?V-.52:M,rt=nt?te+.52:L,it=nt?ee-.52:F,at=nt?re+.52:B,ot=Number.isFinite(U)&&U-.55>le+.5,st=nt||ot?Z?Math.floor((U-.55)*2)*.5:Math.max(le,Math.floor((U-.55)*2)*.5):le,ct=nt||ot?Math.max(st+1.6,ne+.25):z,lt=Math.ceil(Math.max(2.2,rt-Q+2*n)*2)*.5,ut=Math.ceil(Math.max(1.8,ct-st+n)*2)*.5,dt=Math.ceil(Math.max(2.2,at-it+2*n)*2)*.5,ft=.5*(Q+rt),pt=.5*(it+at),mt=[ft-.5*lt-.25,st,pt-.5*dt],ht=[ft+.5*lt+.75,st+ut,pt+.5*dt],gt=G?0:+!!se;Number.isFinite(K)&&Number.isFinite(q)&&q-K>10&&(ae=!0);let _t=[f[0]+mt[0]*u,f[1]+mt[1]*u,f[2]+mt[2]*u],en=[f[0]+ht[0]*u,f[1]+ht[1]*u,f[2]+ht[2]*u],tn=Object.freeze({globalBaseLevel:l,chartScaleM:u,chartOriginM:Object.freeze([...f]),chartOriginHi:Object.freeze([...c.chartOriginHi]),chartOriginLo:Object.freeze([...c.chartOriginLo]),timeScaleS:m,velocityScaleMS:c.velocityScaleMS,massScaleKg:c.massScaleKg,energyScaleJ:c.energyScaleJ,selfGravityGChart:c.selfGravityGChart,floorYChart:c.floorYChart,isIdentityChart:h,minPartLevel:c.minPartLevel,maxPartLevel:c.maxPartLevel,spanOrdersOfMagnitude:c.spanOrdersOfMagnitude,activeChartCount:c.activeChartCount}),nn=null;if(T.length>0){let e=0,t=0,n=0,r=0,i=0,a=0,o=0,s=0,c=0;for(let l of T){let u=Math.max(1e-30,l.massKg);e+=u,t+=4/3*Math.PI*l.rEffM*l.rEffM*l.rEffM,n+=u*l.pos[0],r+=u*l.pos[1],i+=u*l.pos[2],a+=u*l.xH,o+=u*l.xHe,s+=u*l.xZ,c+=u*l.tempK}let l=1/Math.max(1e-30,e),u=[n*l,r*l,i*l],d=0;for(let e of T){let t=Math.hypot(e.pos[0]-u[0],e.pos[1]-u[1],e.pos[2]-u[2])+e.boundRSi;t>d&&(d=t)}d=Math.max(1e7,d);let f=e/Math.max(1e-30,t),p=Math.sqrt(3*Math.PI/(32*p_*Math.max(1e-30,f))),m=e/m_,h=d/8.8,g=a*l,_=o*l,v=Math.max(0,1-g-_),y=`stellar-hydro`,b=null;if(d>=5e22)y=`cosmology-treepm`;else if(d>=5e18)y=`galactic-pm`;else if(d>=1e10&&d<=5e14&&T.length>=2){let e=T.find(e=>e.xH+e.xHe>=.5&&e.shape===`Sphere`),t=T.filter(t=>t!==e&&(t.xZ>=.15||t.shape===`Torus`||t.shape===`Cylinder`));if(e&&t.length>=1){y=`protoplanetary-disk`;let n=0x22d4ba5a6c,r=1/0,i=0;for(let e of t){let t=Math.max(e.scale[0],e.scale[2]),n=e.shape===`Torus`?t*.44:t*.25;n<r&&(r=n),t>i&&(i=t)}let a=Math.max(.15,Math.min(8,e.massSolar||1)),o=Math.max(.05,Math.min(40,a**3.2*(Math.max(2500,e.tempK)/5778)**.5));b=Object.freeze({starMassSolar:a,starTempK:e.tempK,starLuminositySolar:o,rMinAu:Math.max(.15,Math.min(2,(Number.isFinite(r)?r:.6*n)/n)),rMaxAu:Math.max(3.5,Math.min(40,Math.max(i,4*n)/n)),snowLineTempK:170})}}let x=0;for(let e of T){let t=Math.max(Math.abs(e.scale?.[0]||0),Math.abs(e.scale?.[1]||0),Math.abs(e.scale?.[2]||0));t>x&&(x=t)}let S=Math.max(10,Math.min(2e3,2*Math.max(x,d/Math.sqrt(3))/3085677581491367e7));nn=Object.freeze({partCount:T.length,astroRegime:y,totalMassKg:e,totalMassSolar:m,comSiM:Object.freeze(u),boundingRadiusM:d,meanRhoKgM3:f,log10MeanRho:Math.log10(Math.max(1e-30,f)),freeFallTimeS:p,hydroOriginM:Object.freeze([...u]),hydroScaleM:h,boxLengthMpc:S,protoDiskMeta:b,meanXH:g,meanXHe:_,meanXZ:v,meanTempK:c*l})}let rn=null;if(E.length>0){let e=0,t=0,n=0,i=0,a=0,o=0,c=0,l=0,u=0,d=0,f=0;for(let r of E){let s=Math.max(1e-24,r.massKg);e+=s,t+=r.pos[0]*s,n+=r.pos[1]*s,i+=r.pos[2]*s,a+=r.tempK*s,o+=r.fD*s,c+=r.fT*s,l+=r.fHe3*s,u+=r.meanIonMassAmu*s,d+=r.avgZ*s,f+=r.kappaXrayM2Kg*s}let p=1/Math.max(1e-30,e),m=[t*p,n*p,i*p],h=E[0].rEffM;for(let e of E){let t=Math.hypot(e.pos[0]-m[0],e.pos[1]-m[1],e.pos[2]-m[2])+e.rEffM;t>h&&(h=t)}let g=$(e/Math.max(1e-30,4/3*Math.PI*h*h*h),1,25e3),_=new Set;for(let e=0;e<S.length;e+=1){let t=C[e];t&&!t.outsideActiveChart&&_.add(t.origPartIndex)}let v=new Set;for(let e=0;e<r.parts.length;e+=1)_.has(e)||v.add(e);let{emittersSi:y,maxEmitterTempK:b,externalEm:x}=u0(r.parts,s,m,{excludeOrigIndices:v}),w=a*p,T=b>=8e3||w>=8e3||x.hasExternalEm;T&&(ae=!0),rn=Object.freeze({targetOrigPartIndex:E[0]?.origPartIndex,partCount:E.length,totalMassKg:e,comSiM:Object.freeze(m),originM:Object.freeze([...m]),hydroOriginM:Object.freeze([...m]),hydroScaleM:h,radiusM:h,boundingRadiusM:h,rho0KgM3:g,tempInitK:w,maxEmitterTempK:b,hasIonizingDrive:T,externalEm:x,meanIonMassAmu:u*p,avgZ:d*p,fD:o*p,fT:c*p,fHe3:l*p,isFusionFuel:(o+c+l)*p>1e-6,kappaXrayM2Kg:f*p,emittersSi:Object.freeze(y)})}let an=!1,on=!1,sn=!1,cn=!1,ln=!1,un=!1;for(let e of r.parts){let t=p(e.material,e.isotope,e.polytopeId||null),n=s.materials[s.keyToIndex.get(t)??0],r=d(n);r.fB11>1e-4&&(sn=!0),r.fH1>1e-4&&(cn=!0),r.isFusionFuel&&(an=!0,(Number(e.tempK)||0)>=3500&&(ln=!0)),r.isTritiumBreeder&&(on=!0),(Array.isArray(e.initVel)?Math.hypot(Number(e.initVel[0])||0,Number(e.initVel[1])||0,Number(e.initVel[2])||0):0)>=2e3&&(un=!0)}let dn=sn&&cn;dn&&(an=!0,r.parts.some(e=>(Number(e.tempK)||0)>=3500)&&(ln=!0)),ln&&(ae=!0);let fn=!!(ae||ie||an||on||un||E.length>0||D.length>0);return{schema:l_,assembly:r,environment:a,materialBank:s,bodies:A,subPrims:j,continuumParts:w,selfGravitatingHydroParts:T,selfGravitatingHydroConfig:nn,icfHydroParts:E,icfCandidateParts:Object.freeze(D),icfHydroConfig:rn,bodyCount:J,subCount:ce,bodiesPacked:Y,subsPacked:X,gridDims:[...t],domainMinM:mt,domainMaxM:ht,domainMinSiM:_t,domainMaxSiM:en,assemblyBoundsMinM:he,assemblyBoundsMaxM:ge,scaleChart:tn,scaleAtlas:v,packedScaleCharts:y,eosMode:gt,disconnectedWeldSplits:k,activePhysics:Object.freeze({mechanics:J>0,continuum:w.length>0,selfGravitatingHydro:T.length>0,icfRadiationHydro:E.length>0,astroRegime:nn?.astroRegime||`none`,em:ae,emDynamicCapable:fn,allLawsArmed:!0,hasAnyFusionFuelPart:an,hasAnyBreederPart:on,hasCrossPartPB11:dn,hasThermalPlasmaInit:ln,hasHypervelocityInit:un,neutronics:ie,fluid:oe||ie,plasma:W,fuelAir:se,h2o:G})}}Object.freeze([Object.freeze({from:`gate1-mat`,to:`rigid-ppf`}),Object.freeze({from:`gate1-mat`,to:`self-grav-hydro`}),Object.freeze({from:`gate1-mat`,to:`em-mhd`}),Object.freeze({from:`gate1-mat`,to:`neutronics-2g`}),Object.freeze({from:`gate1-mat`,to:`gate2-chem`}),Object.freeze({from:`gate1-mat`,to:`mpm-melt`}),Object.freeze({from:`ss-atlas`,to:`gravity-floor`}),Object.freeze({from:`ss-atlas`,to:`rigid-ppf`}),Object.freeze({from:`ss-atlas`,to:`self-grav-hydro`}),Object.freeze({from:`ss-atlas`,to:`neutronics-2g`}),Object.freeze({from:`ss-atlas`,to:`fvm-fsi`}),Object.freeze({from:`gravity-floor`,to:`rigid-ppf`}),Object.freeze({from:`gravity-floor`,to:`mpm-melt`}),Object.freeze({from:`em-mhd`,to:`rigid-ppf`}),Object.freeze({from:`em-mhd`,to:`bosch-hale`}),Object.freeze({from:`em-mhd`,to:`rad-sb`}),Object.freeze({from:`neutronics-2g`,to:`fvm-fsi`}),Object.freeze({from:`neutronics-2g`,to:`mpm-melt`}),Object.freeze({from:`neutronics-2g`,to:`rad-sb`}),Object.freeze({from:`self-grav-hydro`,to:`bosch-hale`}),Object.freeze({from:`self-grav-hydro`,to:`rad-sb`}),Object.freeze({from:`fvm-fsi`,to:`rigid-ppf`}),Object.freeze({from:`fvm-fsi`,to:`gate2-chem`}),Object.freeze({from:`gate2-chem`,to:`fvm-fsi`}),Object.freeze({from:`rad-sb`,to:`mpm-melt`}),Object.freeze({from:`mpm-melt`,to:`rigid-ppf`})]),Object.freeze([Object.freeze({tier:0,id:`foundation`,label:`Tier 0 · Foundations, Spatial Spine & PeerCompute`,y:68}),Object.freeze({tier:1,id:`continuum`,label:`Tier 1 · Mechanics, Continuum, Fluids & Chemistry`,y:194}),Object.freeze({tier:2,id:`em-nuclear`,label:`Tier 2 · Electromagnetism, Plasma MHD, Nuclear & ICF`,y:320}),Object.freeze({tier:3,id:`astrophysics`,label:`Tier 3 · Multi-Scale Astrophysics & Cosmology`,y:446}),Object.freeze({tier:4,id:`optics-closures`,label:`Tier 4 · Radiative Optics & Eshkol Closure Economy`,y:564})]),Object.freeze([Object.freeze({from:`gate1-mat`,to:`rigid-ppf`}),Object.freeze({from:`gate1-mat`,to:`mpm-melt`}),Object.freeze({from:`gate1-mat`,to:`fvm-fsi`}),Object.freeze({from:`gate1-mat`,to:`gate2-chem`}),Object.freeze({from:`ss-atlas`,to:`rigid-ppf`}),Object.freeze({from:`ss-atlas`,to:`fvm-fsi`}),Object.freeze({from:`gravity-floor`,to:`rigid-ppf`}),Object.freeze({from:`gravity-floor`,to:`fvm-fsi`}),Object.freeze({from:`peercompute-pool`,to:`rigid-ppf`}),Object.freeze({from:`peercompute-pool`,to:`eshkol-closures`}),Object.freeze({from:`gate1-mat`,to:`em-mhd`}),Object.freeze({from:`gate1-mat`,to:`neutronics-2g`}),Object.freeze({from:`gate1-mat`,to:`rad-hydro-icf`}),Object.freeze({from:`ss-atlas`,to:`rad-hydro-icf`}),Object.freeze({from:`rigid-ppf`,to:`em-mhd`}),Object.freeze({from:`fvm-fsi`,to:`plasma-mhd`}),Object.freeze({from:`fvm-fsi`,to:`mpm-melt`}),Object.freeze({from:`fvm-fsi`,to:`gate2-chem`}),Object.freeze({from:`gate2-chem`,to:`fvm-fsi`}),Object.freeze({from:`em-mhd`,to:`plasma-mhd`}),Object.freeze({from:`plasma-mhd`,to:`bosch-hale`}),Object.freeze({from:`neutronics-2g`,to:`em-mhd`}),Object.freeze({from:`neutronics-2g`,to:`fvm-fsi`}),Object.freeze({from:`neutronics-2g`,to:`mpm-melt`}),Object.freeze({from:`rad-hydro-icf`,to:`plasma-mhd`}),Object.freeze({from:`rad-hydro-icf`,to:`bosch-hale`}),Object.freeze({from:`ss-atlas`,to:`proto-disk`}),Object.freeze({from:`ss-atlas`,to:`stellar-hydro`}),Object.freeze({from:`ss-atlas`,to:`galactic-ss`}),Object.freeze({from:`ss-atlas`,to:`flrw-treepm`}),Object.freeze({from:`gravity-floor`,to:`proto-disk`}),Object.freeze({from:`gravity-floor`,to:`stellar-hydro`}),Object.freeze({from:`gravity-floor`,to:`galactic-ss`}),Object.freeze({from:`gravity-floor`,to:`flrw-treepm`}),Object.freeze({from:`stellar-hydro`,to:`bosch-hale`}),Object.freeze({from:`em-mhd`,to:`rad-sb`}),Object.freeze({from:`plasma-mhd`,to:`rad-sb`}),Object.freeze({from:`rad-hydro-icf`,to:`rad-sb`}),Object.freeze({from:`bosch-hale`,to:`rad-sb`}),Object.freeze({from:`stellar-hydro`,to:`rad-sb`}),Object.freeze({from:`flrw-treepm`,to:`rad-sb`}),Object.freeze({from:`gate1-mat`,to:`eshkol-closures`}),Object.freeze({from:`bosch-hale`,to:`eshkol-closures`}),Object.freeze({from:`rad-hydro-icf`,to:`eshkol-closures`}),Object.freeze({from:`fvm-fsi`,to:`eshkol-closures`})]);var f0=e=>e?3:-3;function p0(e=[ir,ir],t){return g1({environment:`earth_lab`,parts:[0,1].flatMap(n=>{let r=n?.06:.054,i=(.34-r)/.72;return[{shape:`Torus`,material:ar,densityKgM3:t?.getMaterialInfo(ar).rho0,pos:[f0(n),4.34,0],scale:[i,r,i],rotDeg:[0,0,90]},{shape:`Box`,material:e[n],densityKgM3:t?.getMaterialInfo(e[n]).rho0,isStatic:!0,pos:[f0(n),2,0],scale:[2,2,2]}]})})}function m0(e,t,n,r=!1){let i,a=is(n),o=d0(p0(void 0,t)),s=mr(t,[ar,ir,`SiO2`,`H2O`,or,`Fe`,`Al`],fr(t,a.tread,a.block),pr(t,a.gravel)),c=[0,1].flatMap(e=>[{position:[f0(e),.34,0],particles:fs,mass:o.bodies[e*2].mass,materialKey:ar,shapeId:2,renderScale:.34,angularDrag:0,linearDrag:0},{position:[f0(e),-2,0],particles:[{radius:2,mass:1,localPos:[0,0,0]}],isStatic:!0,mass:0,materialKey:ir,shapeId:0,renderScale:2}]);if(r)for(let e=0;e<2;e++)c.push({position:[f0(e),18,0],materialKey:or,particles:[{radius:.15,mass:1,localPos:[0,0,0]}],mass:1,shapeId:2,renderScale:.15,angularDrag:0,linearDrag:0});let{bodiesData:l}=lu({materialTable:s,rigidBodySpecs:c}),u=td(e,{label:`road-spindles`,materialTable:s,rigidBodySpecs:c,boxMin:[-7,-5,-6],boxMax:[7,32,6],gravity:[0,-9.81,0],thermalGain:0,waterBathThermal:!1,fractureGain:0,sphereRadius:0,dragLinear:0,maxSpeed:160,contactSolver:`ppf`,ppfIterations:4,ppfBarrierGap:.001});for(let e of[0,64])l[e+17]=l[e+18]=nc(a);let d=l.byteLength,f=e.createBuffer({size:d,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),p,m,h=new Q(0,1,0),g=new Q,_=new q,v=new tn,y=new Q;return{attach:function(e){[e.bike.front,e.bike.rear].forEach((e,t)=>{e.mass=l[2*t*32+3],e.inertia=l[2*t*32+16]})},advance:async function(a,o,c,p,b){if(!r&&b?.some(Boolean))return(i||=m0(e,t,n,!0)).advance(a,o,c,p,b);let x=o.bike,S=[x.front,x.rear],C=r?Math.min(16,Math.max(4,Math.ceil(Math.hypot(o.speedMs,o.lateralVel)*c/.045))):3,w=r?0:(x.front.springForce+x.rear.springForce)/(x.front.mass+x.rear.mass);u.setRuntimeParams({gravity:[0,-(9.81+w),0]});let T=S.map((e,t)=>{let n=t*2*32,i=p[t],a=x.heading+(t?0:x.steer),u=Math.cos(a),d=Math.sin(a);g.set(i.grade*d-i.cross*u,1,i.grade*u+i.cross*d).normalize(),_.setFromUnitVectors(h,g),y.set(0,-2,0).applyQuaternion(_),y.x+=f0(t),y.toArray(l,n+32),_.toArray(l,n+32+4),l[n+32+20]=s.indexByKey.get(i.surfaceMatKey);let f=o.lateralVel+e.arm*x.yawRate*Math.cos(x.heading),m=o.speedMs-e.arm*x.yawRate*Math.sin(x.heading),S=f*u-m*d,C=-m*u-f*d,T=e.speedY-(e.springForce/e.mass-w)*c;l[n+1]=e.y-i.y,_.setFromEuler(v.set(-e.angle,0,0)).toArray(l,n+4);let E=y.y*.34/2,D=y.z*.34/2,O=b?.[t],k=O?{spin:0,vz:0,vy:0}:function(e,t,n,r){let i=Math.max(e-15,Math.min(e+15,t/n));return{spin:i,vy:-i*r,vz:i*n}}(e.omega,C,E,D);if(r){let n=(4+t)*32;if(!O)l[n+1]=18,l.fill(0,n+8,n+11);else{let{hx:r,hy:a,hz:o,pt:c,u,a:d}=O,f=c.r,p=c.mass,m=.4*p*f*f;l.set([f0(t)+r,e.y-i.y+a,o,p],n),l.set([(S+u)*p,c.vy*p,(C+d)*p],n+8),l.set([m,m,m,f],n+16),l[n+20]=s.indexByKey.get(c.material),l[n+26]=f,l[n+27]=p}}return l.set([S*e.mass,(T-k.vy)*e.mass,(C-k.vz)*e.mass],n+8),l[n+12]=-(e.omega-k.spin)*e.inertia,{road:i,c:u,sn:d,vx:S,vy:T,vz:C,armY:E,armZ:D,ref:k}});e.queue.writeBuffer(u.getResidentBodiesBuffer(),0,l);let E=u.step({dt:c/C,substeps:C}),D=e.createCommandEncoder();D.copyBufferToBuffer(u.getResidentBodiesBuffer(),0,f,0,d),e.queue.submit([D.finish()]),await Promise.all([E,f.mapAsync(GPUMapMode.READ)]);let O=new Float32Array(f.getMappedRange()),k;x.contactCount=0;try{k=S.map((e,t)=>{let{road:n,c:r,sn:i,vx:a,vy:s,vz:u,armY:d,armZ:f,ref:p}=T[t],m=2*t*32,h=O[m+8]/e.mass,g=O[m+9]/e.mass+p.vy,_=O[m+10]/e.mass+p.vz,v=O[m+1]+n.y+p.vy*c,y=(u-_)*e.mass/c,S=(h-a)*e.mass/c,C=y*r-S*i,E=y*i+S*r,D=Math.max(0,(g-s+(9.81+w)*c)*e.mass/c),k=-d*y-f*D,A=b?.[t],j=A?-O[m+12]/e.inertia:e.omega-k*c/e.inertia;if(A){let e=(4+t)*32,r=t=>O[e+t]-l[e+t],i=A.pt.r,a=O[e+1]>i+.008?r(9)+9.81*c*A.pt.mass:v-n.y>.345?-D*c:Math.min(0,r(9));mo(o,A,r(8),a,r(10))}if(!Number.isFinite(v+j+h+g+_))throw Error(`Invalid ULG wheel state`);return D>1&&x.contactCount++,{y:v,omega:j,reactionNm:k,fx:C,fy:E,load:D,speedY:g,force:y,corner:S,slip:(.34*j+u)/Math.max(2.5,Math.abs(u)),material:A?.pt.material||n.surfaceMatKey}})}finally{f.unmap()}return m&&await m,k},setPaused(e){(function(e){e&&!m&&(m=new Promise(e=>{p=e})),!e&&m&&(m=null,p())})(e),i?.setPaused(e)},dispose(){i?.dispose(),f.destroy(),u.dispose()}}}var h0=null;function g0(e){return e?f([...m,ir,ar,or,sr],e):h0||=f([...m,ir,ar,or,sr])}var _0=Object.freeze({fist:Object.freeze({id:`fist`,label:`FIST`,matKey:`C`,volume:0,reachLat:2.25,reachLong:2.5,cost:0}),club:Object.freeze({id:`club`,label:`CLUB`,matKey:`C10H14O5`,volume:.00135,reachLat:2.65,reachLong:2.9,cost:180}),chain:Object.freeze({id:`chain`,label:`CHAIN`,matKey:`Fe`,volume:464e-6,reachLat:3.1,reachLong:3.3,cost:240}),crowbar:Object.freeze({id:`crowbar`,label:`CROWBAR`,matKey:`Fe`,volume:35e-5,reachLat:2.8,reachLong:3.1,cost:520})}),ev=Object.freeze([{id:`club`,label:`Hardwood Club (C10H14O5)`,meta:`Light wood · longer reach`,cost:180,kind:`weapon`,weaponId:`club`},{id:`chain`,label:`Steel Chain (Fe)`,meta:`16 swinging links · can snag spokes`,cost:240,kind:`weapon`,weaponId:`chain`},{id:`crowbar`,label:`Forged Crowbar (Fe)`,meta:`Heavy steel · short reach`,cost:520,kind:`weapon`,weaponId:`crowbar`},{id:`frame`,label:`Reinforced Frame (Fe)`,meta:`Braced engine cradle · resists bending`,cost:280,kind:`part`,stat:`frame`},{id:`exhaust`,label:`Titanium Exhaust (Ti)`,meta:`More torque · lighter mass`,cost:420,kind:`part`,stat:`exhaust`},{id:`nitro`,label:`High-Octane Tank (C8H18)`,meta:`+40% nitro reserve & thrust`,cost:320,kind:`part`,stat:`nitro`}]),tv=[{name:`Biff`,color:0xef4444,weapon:`club`,skill:.94},{name:`Natasha`,color:0xa855f7,weapon:`chain`,skill:.98},{name:`Viper`,color:2278750,weapon:`fist`,skill:.89},{name:`Axle`,color:3900150,weapon:`crowbar`,skill:.96},{name:`Rhonda`,color:0xec4899,weapon:`fist`,skill:.86},{name:`Slash`,color:0xf97316,weapon:`chain`,skill:.92},{name:`Bruiser`,color:6583435,weapon:`club`,skill:.91},{name:`Kestrel`,color:440020,weapon:`fist`,skill:.84},{name:`Diesel`,color:0xeab308,weapon:`club`,skill:.88},{name:`Rocco`,color:0xd946ef,weapon:`fist`,skill:.82},{name:`Jinx`,color:1096065,weapon:`fist`,skill:.8}],nv=[0xe2e8f0,3900150,0xdc2626,1483594,0xd97706,4674921];function rv(e,{model:t=`street`,onEvent:n=null,device:r=null,compute:i=null,bank:a=g0()}={}){let o=function(e){let t=e.getMaterialInfo(ar),n=e.getMaterialInfo(`Fe`),r=dr(n),i=new Map(Object.values(rs).map(t=>[t,{dry:fr(e,t.tread,t.block),gravel:pr(e,t.gravel)}])),a=t=>is(t.bike).mass-un(t.bike?.damage?.lost)+6+.007*n.rho0+.0016*(t.ownedUpgrades.has(`exhaust`)?e.getMaterialInfo(`Ti`):n).rho0;function o(e,n,r,i,a){let o=Math.hypot(e.speedMs,e.lateralVel||0),s=Number.isFinite(r)?Math.max(270,Math.min(450,r)):293,c=(18+o+(n.hasPuddle?360:0))*(e.tireTempK-s);e.tireTempK+=(i-c)*a/(.003*t.rho0*t.cp)}return{density:t=>e.getMaterialInfo(t).rho0,tireGrip:function(t,n,r,s,c,l=!1){let u=e.getMaterialInfo(n.surfaceMatKey),d=Math.hypot(t.speedMs,t.lateralVel||0),f=1/(1+(n.hasPuddle?.5*u.rho0*d**2/25e4:0)),p=is(t.bike),{dry:m,gravel:h}=i.get(p),g=l?m:lr[ir]*m/i.get(rs.street).dry,_=n.hasPuddle?n.frictionCoeff+(g-n.frictionCoeff)*f:n.surfaceMatKey===`C14H10Si2O4`?g:n.surfaceMatKey===`SiO2`?l?h:n.frictionCoeff*p.gravel:n.frictionCoeff;if(s>0){let e=Math.abs(t.lateralVel)+c*d*.08;o(t,n,r,t.yAir>0?0:_*a(t)*9.81*e,s)}return _},coolTires:o,impact:function(t,n,i,o){let s=e.getMaterialInfo(n),c=Math.sqrt(r.restitution*dr(s).restitution),l=a(t),u=s.rho0*o,d=l*u/(l+u),f=.5*d*i**2*(1-c**2);return{energyJ:f,restitution:c,normalSpeed:Math.abs(i),impulse:d*(1+c)*Math.abs(i),fractures:f>h(s)*o}},mass:a,steelDensity:n.rho0,steel:r,yieldPa:n.yieldSigma}}(a),s=O(`C8H18`)||447e5,c={id:`player`,bike:ic(t),name:`YOU`,s:36,lateral:2.2,speedMs:0,lateralVel:0,yAir:0,vyAir:0,rollRad:0,pitchRad:0,wheelAngle:0,nitro:100,maxNitro:100,nitroActive:!1,weapon:`fist`,attackTimer:0,attackSide:1,kickTimer:0,kickSide:1,wipeoutTimer:0,crash:null,busted:!1,wrecked:!1,dead:!1,finished:!1,finishOrder:0,finishTimeS:0,finishPosition:0,lastPrizeCash:0,cash:250,topSpeedMs:os(is({model:t})),ownedUpgrades:new Set,surfaceMatKey:ir,frictionCoeff:lr[ir],tireTempK:293,braking:!1,hasPuddle:!1},l=null,u=!1,d=!1,f=0;function p(e){l?.dispose(),l=null,c.bike.solverError=String(e),console.error(`[road] ULG axle solve failed`,e)}function m(){if(r)try{l=m0(r,a,c.bike),l.attach(c)}catch(e){p(e)}}i?.stats.active&&i.gpuWorker||m();let g=[8,14,20,26,46,58,76,98,124,154,188],_=tv.map((e,t)=>({bike:ic(),ownedUpgrades:new Set,tireTempK:293,yAir:0,vyAir:0,maxNitro:0,nitro:0,id:`rival-${t}`,name:e.name,color:e.color,weapon:e.weapon,skill:e.skill,s:g[t]??48+t*24,lateral:(t%2==0?1:-1)*(1.8+t%3*1.1),targetLane:(t%2==0?1:-1)*(1.8+t%3*1.1),speedMs:0,lateralVel:0,rollRad:0,wheelAngle:0,wipeoutTimer:0,attackTimer:0,attackCooldown:1.5+t*.35,attackSide:1,laneTimer:1.5+t%4*.9,pitchRad:0,crash:null,dead:!1,wrecked:!1,finished:!1,finishOrder:0})),v={id:`cop`,skill:1,maxNitro:0,nitro:0,tireTempK:293,bike:ic(),ownedUpgrades:new Set,crash:null,dead:!1,wrecked:!1,lateralVel:0,pitchRad:0,yAir:0,vyAir:0,wipeoutTimer:0,name:`OFFICER`,s:0,lateral:-3.2,speedMs:0,rollRad:0,wheelAngle:0,active:!0,strobePhase:0,bustTimer:0},y=[];for(let e=0;e<24;e+=1){let t=e%2==0,n=t?-(22+e%4*3):18+e%3*4;y.push({id:`car-${e}`,oncoming:t,s:215+e*175,lateral:t?-3.4:3.4,cruise:n,speedMs:n,color:nv[e%nv.length],kind:e%5==0?`van`:`sedan`,wreckTimer:0})}if(e.world){c.lateral=e.halfWidth*.38;for(let t of _)t.lateral*=e.halfWidth/ha,t.targetLane=t.lateral;v.lateral=-e.halfWidth*.48,y.length=Math.min(y.length,Math.max(1,Math.floor((e.lengthM-260)/175)));for(let t of y){let n=t.oncoming?-1:1;t.lateral=n*e.halfWidth/2,t.speedMs=n*Math.min(Math.abs(t.cruise),e.world.advisory(t.s,n))}}let b=function(e,t,n,r,i){let a=new Set,o=new Map,s=new Map,c=new WeakMap,l=[];function u(t,r){let a={startS:t.startS,startX:t.startX,vehicles:new Map,parts:[],bodies:[],road:t.road};if(_f(a,r,i.steelDensity,i.density(ar)),a.parts.length){ng(t),t.road?.mapped?t.road.place(a):e&&ff(a,n);for(let e of a.parts)e.spec=a.bodies[e.index],t.vehicles.set(e.name,e),s.set(e.car,t)}}function d(e,t=!1){for(let r of e.vehicles.values()){let i=n.world?.frame(r.car.s),a=t&&r.vel.lengthSq()<19.62*.004;r.car.speedMs=a?0:i?r.vel.x*i.fwdX+r.vel.z*i.fwdZ:-r.vel.z,a||(s.delete(r.car),e.vehicles.delete(r.name))}}function f(e,t=!1){let n=o.get(e);n&&(ng(n),n.riders.delete(e),o.delete(e),t&&e.crash.parts.forEach((t,r)=>{an[t.name]?.bit&e.bike.damage.lost&&(Object.assign(t,{spec:e.crash.bodies[r],startS:n.startS,startX:n.startX,road:n.road}),n.loose.push(t),l.push(t))}),e.crash.closed=!0,e.crash.stopLiquid?.(),n.riders.size||(d(n,t),n.loose.length||n.vehicles.size?n.asleep=!0:a.delete(n)))}return{release:function(t,c){let l=n.world&&uo(n,t),d=c.group||s.get(c.car)||o.get(c.rider);d||=[...a].find(e=>Math.abs(e.startS-t.s)<100&&[...e.riders].some(e=>Math.abs(e.s-t.s)<16&&Math.abs(e.lateral-t.lateral)<12));let f=!d;d||(d={startS:t.s,startX:t.lateral,loose:[],riders:new Set,vehicles:new Map},l?d.road=function(e,t){let{world:n,halfWidth:r}=e,i=[],a=new Q(0,1,0),o=e=>n.locate(t.x+e.x,t.z+e.z),s=e=>new Q(e.x-t.x,e.y-t.y,e.z-t.z);function c(e,r=0){let i=n.ground(t.x+r,t.z+e);return{height:i.y-t.y,pitch:Math.atan(-i.dz),dx:i.dx,dz:i.dz,dist:i.dist}}function l(e,t,n){let o=c(t,e),s=new Q(-o.dx,1,-o.dz).normalize(),l=new q().setFromUnitVectors(a,s),u=n/s.y,d=new Q(e,o.height,t).addScaledVector(s,-u);i.push({position:d.toArray(),quaternion:l.toArray(),shapeId:0,renderScale:u,materialKey:o.dist<=r?ir:`SiO2`,mass:0,isStatic:!0,particles:[{mass:1,radius:u,localPos:[0,0,0]}]})}for(let e=-6;e<=6;e++)for(let t=-6;t<=6;t++)if(Math.abs(e)>1||Math.abs(t)>1)l(16*e,16*t,8);else for(let n=-6;n<=6;n+=4)for(let r=-6;r<=6;r+=4)l(16*e+n,16*t+r,2);return uf(e,t.s,t.lateral,62,(e,t,n,r,a,o)=>{let c=6*r,l=Math.ceil(c/n),u=s(o);u.y+=c/2,i.push({position:u.toArray(),shapeId:10,materialKey:`C10H14O5`,mass:0,isStatic:!0,particles:Array.from({length:l},(e,t)=>({mass:1,radius:n,localPos:[0,c*(t/(l-1)-.5),0]}))})},t),{mapped:!0,locate:o,local:s,at:c,origin:t,place:function(e,t){for(let r of e.parts){let i=r.car?n.sample(r.car.s,r.car.lateral):t,a=new q().setFromEuler(new tn(i.pitch,-i.yaw,0,`YXZ`));r.car&&r.pos.copy(r.origin).applyQuaternion(r.quat),r.pos.applyQuaternion(a).add(s(i)),r.quat.premultiply(a),r.vel.applyQuaternion(a),r.omega.applyQuaternion(a),r.lastVel?.copy(r.vel),Object.assign(e.bodies[r.index],{position:r.pos.toArray(),velocity:r.vel.toArray(),quaternion:r.quat.toArray(),angularVelocity:r.omega.toArray()})}},bodies:i,min:[-101,-135,-101],max:[101,135,101]}}(n,l):e&&(d.road=df(d,n)),a.add(d)),ng(d);let p=t.crash=im(t,c,i),m=d.startS-t.s;for(let n of p.parts)n.owner=t.id,l||(n.pos.x+=t.lateral-d.startX,e||(n.pos.z+=m));Object.assign(p,{startS:d.startS,startX:d.startX,road:d.road,vehicles:d.vehicles}),l?d.road.place(p,l):e&&ff(p,n,m),o.set(t,d),d.riders.add(t),u(d,r.filter(e=>{if(s.has(e))return!1;if(e===c.car)return!0;let n=e.s-t.s,r=t.speedMs-e.speedMs;if(n*r<=0||Math.abs(n)>85)return!1;let i=e.lateral-t.lateral,a=t.lateralVel*Math.min(1.5,n/r);return i*a>0?Math.abs(i)<3+Math.abs(a):Math.abs(i)<3})),f&&c.car&&d.vehicles.has(c.car.id)&&function(e,t,n){let r=new Q,i=new Q,a=new Q,o=0;for(let s of e.parts){a.subVectors(s.vel,t.vel);let c=a.lengthSq();if(!(c<1e-6))for(let l of e.bodies[e.parts.indexOf(s)].particles){r.fromArray(l.localPos).applyQuaternion(s.quat).add(s.pos);for(let e of t.spec.particles){i.fromArray(e.localPos).applyQuaternion(t.quat).add(t.pos).sub(r);let s=i.dot(a),u=i.lengthSq()-(l.radius+e.radius)**2,d=s*s-c*u;if(d<0)continue;let f=(s-Math.sqrt(d))/c;f>=-n&&f<o?o=f:f<-n&&u<0&&(o=-n)}}}if(o<0){for(let t of e.parts)t.pos.addScaledVector(t.vel,o);for(let t of e.vehicles.values())t.pos.addScaledVector(t.vel,o)}}(p,d.vehicles.get(c.car.id),c.interval||1/60)},remove:f,advance:function(n){for(let r of a){if(r.asleep){if(![...r.riders].some(e=>e.crash.command))continue;ng(r)}r.scene||=tg(r),cm(r.scene,n,e,t),tp(r);let i=r.scene.steps>0;for(let e of r.vehicles.values()){if(e.vel.lengthSq()<19.62*.004)continue;let t=t=>t!==e&&t.pos.distanceToSquared(e.pos)<(t.car?49:25);(r.loose.some(t)||[...r.vehicles.values()].some(t))&&(i=!1)}for(let e of r.loose)e.quiet=e.pendingKick||e.vel.length()>.18||e.omega.length()>.65?0:(e.quiet||0)+n,e.quiet<.45&&(i=!1);for(let a of r.riders)lm(a,n,e,t)||(i=!1);if(i){r.scene.close?.(),r.asleep=!0,d(r,!0);for(let e of r.riders)e.crash.settled=!0}}},approach:function(e){if(s.has(e))return!0;for(let t of a){if(Math.abs(e.s-t.startS)>430||Math.abs(t.startX-e.lateral)>52)continue;let r=t.road?.mapped&&n.world.sample(e.s,e.lateral),i=r&&t.road.local(r),a=i?i.x:e.lateral-t.startX,o=i?i.z:t.startS-e.s,c=r?r.fwdX:0,l=r?r.fwdZ:-1,d=n=>{let r=n.pos.x-a,i=n.pos.z-o;if(Math.abs(r*l-i*c)>(n.car?2.2:1.4)||Math.abs(r*c+i*l)>(n.car?6:5))return!1;let s=(t.asleep?0:n.vel.x)-c*e.speedMs,u=(t.asleep?0:n.vel.z)-l*e.speedMs;return r*s+i*u<0};if([...t.riders].some(e=>e.crash.parts.some(d))||t.loose.some(d)||[...t.vehicles.values()].some(d))return u(t,[e]),s.has(e)}return!1},prepare:function(e,t,r){let o=function(e,t,n){if(!n.size)return;let r=uo(e,t),i=[],a=[];for(let e of n){let n=e.road?.mapped,o=n?e.road.local(r):new Q(t.lateral-e.startX,0,e.startS-t.s),s=n?e.road.origin.y:r.y-(e.road?.at(o.z,o.x).height||0),c=n?r.rightX:1,l=n?r.rightZ:0,u=new Q,d=new Q,f=new Q;function p(n,p){if((n.pos.z-o.z)**2+(n.pos.x-o.x)**2>16||Math.abs(n.pos.y+s-r.y-t.yAir)>3)return;let m=i.length;i.push({a:n,owner:p,group:e,c,s:l});for(let e of n.particles)d.fromArray(e.localPos).applyQuaternion(n.quat),u.copy(n.pos).sub(o).add(d),u.x**2+u.z**2>10||(f.crossVectors(n.omega,d).add(n.vel),a.push({slot:m,r:e.radius,mass:n.mass,material:n.materialKey,x:c*u.x+l*u.z,y:n.pos.y+d.y+s,z:c*u.z-l*u.x,vx:c*f.x+l*f.z,vy:f.y,vz:c*f.z-l*f.x,ax:d.x,ay:d.y,az:d.z}))}for(let n of e.riders)if(n!==t)for(let e of n.crash.parts)p(e,n);for(let t of e.loose)p(t,null)}if(a.length)return{points:a,sources:i}}(n,e,a);return o?(o.strike=e.bike.ready&&function(e,t,n,r){let i=e.bike,a=e.rollRad,o=Math.sin(i.heading),s=Math.cos(i.heading),c=i.front.arm,l=n,u;for(let[n,d,f,p]of[[-.12,.57,.24,0],[.18,.58,.23,0],[c*.6,.92,.19,0],[0,1.2,.21,0],[c*.6,1.02,.09,-.34],[c*.6,1.02,.09,.34]]){let c=p*Math.cos(a)-d*Math.sin(a),m=n*o+c*s,h=-n*s+c*o,g=i.heave+d*Math.cos(a)+n*Math.sin(i.pitch)+p*Math.sin(a),_=e.lateralVel-i.yawRate*h,v=-e.speedMs+i.yawRate*m,y=i.vy+n*i.pitchRate+c*i.rollRate;for(let i of t.points){let t=m-i.x,a=g-i.y,o=h-i.z,s=i.vx-_,p=i.vy-y,b=i.vz-v,x=f+i.r,S=s*s+p*p+b*b,C=t*s+a*p+o*b;if(C<=0)continue;let w=C*C-S*(t*t+a*a+o*o-x*x);if(w<0)continue;let T=Math.max(0,(C-Math.sqrt(w))/S);if(T>=l)continue;let E=Math.max(1e-6,Math.hypot(t-s*T,a-p*T,o-b*T)),D=(t-s*T)/E,O=(a-p*T)/E,k=(o-b*T)/E,A=D*s+O*p+k*b;if(A<=0)continue;let j=r.impact(e,i.material,A,i.mass/r.density(i.material));l=T,u={pt:i,arm:n,height:d,side:c,hit:{...j,nx:D,ny:O,nz:k}}}}return u}(e,o,r,i),c.set(e,o),{...t,obstacles:o.points}):(c.delete(e),t)},apply:function(e,t){let n=c.get(e);if(!n)return;c.delete(e);for(let{pt:t,x:r,y:i,z:o}of e.contacts||[]){let e=n.sources[t.slot];e&&a.has(e.group)&&(e.group.asleep&&ng(e.group),go(e,t,r,i,o))}e.contacts=null;let r=n.strike;if(!r)return;let{pt:o,arm:s,height:l,hit:u}=r,d=n.sources[o.slot];if(!a.has(d.group))return;let{nx:f,ny:p,nz:m,impulse:h}=u;if(!mh(e,u,i)){t(e,`pileup`,f,{...u,rider:d.owner||d.a,group:d.group});return}d.group.asleep&&ng(d.group),go(d,o,-f*h,-p*h,-m*h);let g=h/i.mass(e);e.lateralVel+=f*g,e.speedMs-=m*g;let _=e.bike,v=is(_),y=Math.cos(_.heading),b=Math.sin(_.heading),x=h*(f*y+m*b)/nc(v);_.vy+=p*g,_.rollRate-=(l-v.height)*x,_.yawRate+=s*x},debris:l,dispose:function(){for(let e of o.keys())f(e);for(let e of a)e.scene?.close?.();a.clear(),s.clear()},vehicle:e=>s.get(e)}}(r,a,e,y,o),x=0,S=0,C=0,w=0,T=0,E=0,D=null;function k(e){n?.(e)}function A(){c.topSpeedMs=os(is(c.bike),c.ownedUpgrades.has(`exhaust`)),c.maxNitro=c.ownedUpgrades.has(`nitro`)?140:100}function j(e){c.weapon!==e&&(c.snag=null,c.attackTimer=0,cf(c),c.weapon=e,e===`chain`&&sf(c,1/60,null,a))}function M(t,n=`crash`,r=1,i){if(t.dead||t.wipeoutTimer>0||t.finished||t.busted||t.wrecked)return;let a=i??{nx:0,nz:0,impulse:0,normalSpeed:0,energyJ:0},{energyJ:s}=a;if(t.wipeoutTimer=1,t.nitroActive=t.braking=!1,function(e,t,n){let r=e.bike.damage,i=n.yieldPa,a=is(e.bike).section*(e.ownedUpgrades.has(`frame`)?1.38:1),o=t.energyJ/a,s=t.nz>=0,c=Math.abs(t.nz),l=o*(s?.31:.04)*(.45+.55*c);return r.fork=Math.min(1,r.fork+l/(i*72e-5*.12)),r.frame=Math.min(1,r.frame+o/(i*.006*.22)),r.engine=Math.min(1,r.engine+Math.max(0,o-11e3)/(i*.004*.28)),r}(t,a,o),b.release(t,a),t.attackTimer=t.kickTimer=0,t.snag=null,cf(t),t===c){w++;let r=lo(e,t.s,t.lateral);k({kind:`wipeout`,posWorld:[r.x,r.y+t.yAir+.5,r.z],speedMs:t.speedMs,energyJ:s,cause:n})}else{D===t&&(D=null);let r=lo(e,t.s,t.lateral);k({kind:`rival_down`,cause:n,rival:t,posWorld:[r.x,r.y+.5,r.z]})}}function N(e,t){if(c.yAir>=1.35)return null;let n=null,r=1/0;for(let i of _){if(!fh(i))continue;let a=Math.abs(i.s-c.s),o=Math.abs(i.lateral-c.lateral);if(a<=t&&o<=e){let e=Math.hypot(a,o);e<r&&(r=e,n=i)}}return n}function P(t,n,r,i){t===c&&(C++,D=n);let o=lo(e,n.s,n.lateral);k({kind:`melee_hit`,posWorld:[o.x,o.y+(i.snag?.35:1.1),o.z],matKey:r.matKey,metallic:a.getMaterialInfo(r.matKey).metallic>.5}),i.snag&&(t===c||n===c)&&k({kind:`banner`,text:i.limb.toUpperCase()+` SPOKES`})}function F(t,n,r,i=!1){if(i||(t.aimLow=r.volume>0&&!!n&&Math.abs(t.lateral-n.lateral)<1.47&&Math.abs(Math.abs(t.s-n.s)-.69)<.37,t.swingRate=t.aimLow&&r.id===`chain`?.46:1,t.chainHit=!1),!n||r.id===`chain`)return;let s=uh(e,t,n,o,a.getMaterialInfo(r.matKey),r,i);return s&&P(t,n,r,s),s}function I(t,n,i){if(t.snag&&(!fh(t)||!fh(t.snag.target)||t.weapon===`fist`?t.snag=null:function(e,t,n,r){let{target:i,name:a,r:o,spoke:s,index:c,load:l}=e.snag,u=gm(t,e,i),d=i.bike[a],f=a===`front`,p=s-d.angle,m=f?i.bike.steer:0,h=new Q(0,o*Math.cos(p),o*Math.sin(p)).applyAxisAngle(dm,-m),g=new Q(0,h.z/Math.cos(m),-h.y).applyAxisAngle(dm,-m),_=h.add(new Q(0,.34+d.travel,-d.arm)),v=c==null?pd(e,pm)[e.attackSide<0?`L`:`R`].hand:e.chain.grip,y=c==null?e.weapon===`club`?.86:.67:(c+.5)*md,b=u.local(v).sub(_),x=b.length()-y;b.normalize();let S=_.clone().sub(u.offset).applyQuaternion(u.rotation.clone().invert());if(c!=null){let t=e.chain.rings[c];t.push=S.clone().sub(t.pos).multiplyScalar(e.chain.mass/r).addScaledVector(t.vel,-e.chain.mass)}else e.snag.end=S;if(x<=0)return;let C=g.dot(b),w=u.drift.dot(b)-C*d.omega,T=Math.max(0,w+x/r)/(1/n.mass(e)+1/n.mass(i)+C*C/d.inertia),E=Math.min(T,l*r);d.omega+=C*E/d.inertia,ah(e,i,u,_,b.multiplyScalar(E),n,f),E<T&&ch(e)}(t,e,o,i)),t.weapon!==`chain`||!fh(t)){t.chain&&cf(t);return}let s=sf(t,i,r,a);if(!(t.snag||t.chainHit||!s.active||s.checked===s.version)){s.checked=s.version;for(let r of n){if(r===t||!fh(r)||Math.abs(r.s-t.s)>3.3||Math.abs(r.lateral-t.lateral)>3.1)continue;let n=lh(e,t,r,o,a.getMaterialInfo(`Fe`));if(n){t.chainHit=!0,P(t,r,_0.chain,n);break}}}}function L(){if(c.dead||c.wrecked)return c.finishPosition;let e=1;for(let t of _)t.dead||t.wrecked||(c.finished?t.finished&&t.finishOrder<c.finishOrder&&(e+=1):(t.finished||t.s>c.s)&&(e+=1));return e}function R(){if(c.dead||c.finished)return;b.remove(c),c.crash=null,c.finished=!0,c.nitroActive=!1,c.braking=!1,c.wipeoutTimer=0,c.rollRad=0,c.finishOrder=++S,c.finishTimeS=x;let t=L(),n=Math.round(e.prizeCash*Math.max(.15,(13-t)/12));c.finishPosition=t,c.lastPrizeCash=n,c.cash+=n,k({kind:`finish`,position:t,prize:n,finishTimeS:x}),k({kind:`banner`,text:`FINISH #${t}! +$${n}`})}let z,B=!1;function V(e){(B=e)&&(f=0),l?.setPaused(e)}async function H(t,n){let r=[..._,v],a=[{rider:c,input:n},...r.filter(fh).map(t=>({rider:t,input:dh(t,e,y,r,c)}))];for(let e of a)e.input=b.prepare(e.rider,e.input,t);let u=a.map(({rider:e})=>({lateral:e.lateralVel,speed:e.speedMs,front:e.bike.front.omega,rear:e.bike.rear.omega,steer:e.bike.steer,rollRate:e.bike.rollRate,yawRate:e.bike.yawRate})),f=await i.run(e.id,t,s,a,async({state:n,input:r})=>(n.bike=structuredClone(n.bike),n.landing=await fc(n,e,r,t,o,s,l),[n]));if(d||B||!fh(c))return;let p=new Set;for(let e=0;e<f.length;e++){let{rider:t}=a[e];if(!fh(t))continue;let{ownedUpgrades:n,maxNitro:r,landing:i,...o}=f[e];o.lateralVel+=t.lateralVel-u[e].lateral,o.speedMs+=t.speedMs-u[e].speed;for(let n of[`front`,`rear`])o.bike[n].omega+=t.bike[n].omega-u[e][n];for(let n of[`rollRate`,`yawRate`,`steer`])o.bike[n]+=t.bike[n]-u[e][n];Object.assign(t,o),b.apply(t,M),p.add(t)}re(t,n,f[0].landing,p)}async function U(){try{for(;f>=1/120&&!B&&!d&&!c.wipeoutTimer&&!c.finished&&!c.busted;){let e=1/60;f-=e;let t=z;if(i?.stats.active)try{await H(e,t);continue}catch(e){if(d)return;i.stats.error=String(e),i.dispose(),console.warn(`[road] Reverting to local dynamics`,e),l||m()}let n=await ee(c,t,e,l);!d&&!c.wipeoutTimer&&re(e,t,n)}}catch(e){d||p(e)}finally{u=!1,d&&l?.dispose()}}function ee(t,n,r,i){let a=fc(t,e,b.prepare(t,n,r),r,o,s,i),c=e=>(b.apply(t,M),e);return i?a.then(c):c(a)}function te(e){let t=e.bike.heading,n;if(e.crash){let{poses:r,road:i,startS:a,startX:o}=e.crash,{pos:s,quat:c}=r.frame,l=i?.mapped&&i.locate(s);n=l,e.s=l?l.s:a-s.z,e.lateral=l?l.lateral:o+s.x;let u=new Q(0,0,-1).applyQuaternion(c);t=Math.atan2(u.x,-u.z)-(l?l.yaw:0)}b.remove(e,!0),e.crash=null,e.wipeoutTimer=0,e.rollRad=e.lateralVel=e.speedMs=e.yAir=e.vyAir=e.pitchRad=0,e.bike=ic(e.bike.model,e.bike.damage),e.bike.heading=t,n&&Object.assign(e.bike,{worldX:n.x,worldZ:n.z,lastS:e.s,lastLateral:e.lateral}),e===c&&l?.attach(e)}function ne(e){let t=e.crash;t&&!e.dead&&(t.trauma>=1||t.vitalLoss?(e.wrecked||(e===c&&(c.finishPosition=L()),e.finalDistance=e.s,e.finishTimeS=x),e.dead=!0):!e.wrecked&&t.settled&&(t.separations.size||e.bike.damage.frontLost||e.bike.damage.rearLost)&&(e.injured=t.separations.size>0,e===c&&(c.finishPosition=L()),e.wrecked=!0,e===c&&!e.injured&&(c.cash=Math.max(0,c.cash-120),k({kind:`banner`,text:`BIKE TOTALED! −$120 TOW`})),e.finalDistance=e.s,e.finishTimeS=x))}function re(t,n,r,i){c.crash&&function(e,t){e.command=ca(e,t)||null}(c.crash,c.dead?{}:n),b.advance(t);for(let e of[..._,v])ne(e),e.crash?.settled&&!e.dead&&!e.wrecked&&!c.dead&&te(e);if(ne(c),c.dead||c.wrecked&&c.crash)return;x+=t,v.strobePhase+=t*11,c.attackTimer>0&&(c.attackTimer=Math.max(0,c.attackTimer-t*(c.swingRate||1))),c.kickTimer>0&&(c.kickTimer=Math.max(0,c.kickTimer-t));let a=lo(e,c.s,c.lateral);if(c.surfaceMatKey=a.surfaceMatKey,c.hasPuddle=a.hasPuddle,c.finished||c.wrecked)c.nitroActive=!1,c.speedMs*=Math.max(0,1-1.6*t),c.s=Math.min(e.lengthM,c.s+c.speedMs*t),c.wheelAngle+=c.speedMs/.34*t,c.rollRad*=.9,(c.yAir>0||c.vyAir>0)&&(c.vyAir-=14.2245*t,c.yAir+=c.vyAir*t,c.yAir<=0&&(c.yAir=0,c.vyAir=0));else if(c.wipeoutTimer>0){let t=c.crash,n=!t||t.settled;c.s>=e.lengthM-6?R():(n||c.wipeoutTimer<1)&&(te(c),c.finished||(c.s>=e.lengthM-6?R():fh(v)&&Math.abs(v.s-c.s)<15&&!c.busted&&(c.busted=!0,k({kind:`banner`,text:`BUSTED! -$100 FINE`}),c.cash=Math.max(0,c.cash-100))))}else if(!c.busted){let i=r??ee(c,n,t);ph(c)&&M(c,`ground`),i>4&&k({kind:`landing_sparks`,posWorld:[a.x,a.y+.1,a.z]}),(c.nitroActive||c.hasPuddle&&c.speedMs>18&&!c.yAir)&&k({kind:c.nitroActive?`nitro_plume`:`puddle_spray`,posWorld:[a.x-a.fwdX,a.y+(c.nitroActive?.4:.12),a.z-a.fwdZ],speedMs:c.speedMs}),!c.finished&&c.s>=e.lengthM-6&&(!e.world||Math.abs(c.lateral)<=e.halfWidth)&&R()}for(let t=0;t<e.props.length;t+=1){let n=e.props[t];if(!(n.broken||c.finished||c.busted||c.wrecked||c.wipeoutTimer>0||c.yAir>=1.35)&&Math.abs(n.s-c.s)<2.2&&Math.abs(n.lateral-c.lateral)<1.15){let e=n.kind===`fence`?.025:n.kind===`sign`?.004:2.1,t=o.impact(c,n.matKey,Math.hypot(c.speedMs,c.lateralVel),e),r=Math.sign(n.lateral);n.broken=t.fractures&&n.kind!==`barrier`,n.broken&&k({kind:n.kind===`fence`?`wood_break`:`prop_broken`,posWorld:[a.x,a.y+.8,a.z]}),n.kind===`fence`&&n.broken?(E+=1,c.speedMs*=.9):(c.lateral=n.lateral-r*1.16,mh(c,{...t,nx:-r,nz:0},o)?(c.lateralVel=-r*Math.abs(c.lateralVel)*t.restitution,c.speedMs*=t.restitution):M(c,n.kind,-r,{...t,nx:-c.lateralVel/t.normalSpeed,nz:c.speedMs/t.normalSpeed}))}}let s=[..._,v],l=null,u=11;for(let n of _){if(n.attackTimer>0&&(n.attackTimer=Math.max(0,n.attackTimer-t*(n.swingRate||1))),!fh(n))continue;if(n.laneTimer-=t,n.laneTimer<=0&&(n.laneTimer=1.8+Math.random()*2.5,n.targetLane=(Math.random()-.5)*((e.halfWidth??6.75)*1.45)),i?.has(n)||ee(n,dh(n,e,y,s,c),t),ph(n)){M(n,`ground`);continue}!n.finished&&n.s>=e.lengthM-6&&(n.finished=!0,n.finishOrder=++S);let r=Math.abs(n.s-c.s),d=Math.abs(n.lateral-c.lateral);if(r<u&&(u=r,l=n),gh(c,n,o,M)&&k({kind:`scrape_sparks`,posWorld:[a.x,a.y+.65,a.z],speedMs:22}),fh(n)&&(n.attackCooldown-=t,!n.finished&&!n.snag&&n.attackCooldown<=0&&r<2.6&&d<2.6&&c.wipeoutTimer<=0&&c.yAir<1.35&&!c.finished&&!c.wrecked&&!c.busted)){n.attackCooldown=2.4+Math.random()*1.8,n.attackTimer=.34,n.attackSide=c.lateral>=n.lateral?1:-1;let e=_0[n.weapon]||_0.fist;F(n,c,e)}}l&&u<12&&(D=l),fh(v)&&(i?.has(v)||ee(v,dh(v,e,y,s,c),t),ph(v)&&M(v,`ground`),gh(c,v,o,M));for(let e=0;e<s.length;e++)for(let t=0;t<e;t++)gh(s[e],s[t],o,M);s.push(c);for(let e of s)I(e,s,t);for(let t of s){if(!fh(t))continue;hh(t,e,o,M);let n=t.bike.stopImpulse;n>0&&fh(t)&&!mh(t,{impulse:n,nx:0,nz:0},o)&&M(t,`suspension`)}let d=[];for(let n of y)if(n.wreckTimer>0)n.wreckTimer=Math.max(0,n.wreckTimer-t);else{if(!b.approach(n)){if(e.world){let r=n.oncoming?-1:1,i=Math.min(Math.abs(n.cruise),e.world.advisory(n.s+.3*n.speedMs,r));n.speedMs+=r*Math.max(-5*t,Math.min(2*t,i-r*n.speedMs));let a=e.world.frame(n.s);n.s+=n.speedMs*t/Math.max(.5,1-n.lateral*a.curvature)}else n.s+=n.speedMs*t;if(n.s<20||n.s>e.lengthM-30){if(eg(n,y,s,c,e.lengthM),e.world){let t=n.oncoming?-1:1;n.lateral=t*e.halfWidth/2,n.speedMs=t*Math.min(Math.abs(n.cruise),e.world.advisory(n.s,t))}continue}}d.push(n)}for(let n of d)for(let r of s){let i=b.vehicle(n)?.vehicles.get(n.id),a=_h(r,n,o,M,i,e,t);if(a&&Math.abs(n.s-c.s)<60){let t=lo(e,n.s,n.lateral);k({kind:`car_crash`,posWorld:[t.x,t.y+1,t.z],fwdWorld:[t.fwdX,0,t.fwdZ],speedMs:r.speedMs,energyJ:a.energyJ})}}}return{bank:a,track:e,player:c,rivals:_,cop:v,traffic:y,step:function(e,t={}){let n=Math.min(.05,Math.max(.001,e));if(!(d||B)){if(z=t,u)f=Math.min(.075,f+n);else return!l&&!i?.stats.active||c.finished||c.wrecked||c.busted||c.wipeoutTimer>0?(f=0,re(n,t)):(f+=n,u=!0,U())}},setPaused:V,debris:b.debris,vehicleScene:b.vehicle,get raceTime(){return x},get solver(){return l||i?.stats.active?`ulg-ppf`:`reduced`},dispose(){d=!0;for(let e of[c,..._])cf(e);V(!1),b.dispose(),u||l?.dispose()},triggerAttack:function(){if(!fh(c)||c.snag||c.attackTimer>0)return{hit:!1};let e=_0[c.weapon],t=N(e.reachLat,e.reachLong);c.attackSide=t?t.lateral>=c.lateral?1:-1:-c.attackSide,c.attackTimer=.34;let n=F(c,t,e);return n?(t.attackTimer>0&&t.weapon!==`fist`&&e.id===`fist`&&(c.weapon=t.weapon,t.weapon=`fist`,t.snag=null,cf(t),T++,k({kind:`banner`,text:`STOLE ${c.weapon.toUpperCase()}!`})),{hit:!0,target:t.name,...n,weapon:e.id,stolen:T}):{hit:!1,weapon:e.id,pending:e.id===`chain`}},triggerKick:function(){if(!fh(c)||c.kickTimer>0)return{hit:!1};let e=N(2.5,2.3);c.kickSide=e&&e.lateral<c.lateral?-1:1,c.kickTimer=.32;let t=F(c,e,_0.fist,!0);return t?{hit:!0,target:e.name,...t,shove:!0}:{hit:!1}},triggerCrashDemo:function(){if(c.dead||c.wipeoutTimer>0||c.finished||c.wrecked||c.busted)return;c.speedMs=52,c.bike.front.omega=c.bike.rear.omega=c.speedMs/.34;let t=y.find(e=>e.kind===`sedan`&&!e.oncoming);t&&Object.assign(t,{s:c.s+3.22,lateral:c.lateral,speedMs:20,wreckTimer:0});let n=o.impact(c,`Fe`,c.speedMs-20,.18);M(c,`traffic`,1,{...n,car:t,nx:0,nz:1});let r=lo(e,c.s,c.lateral);k({kind:`car_crash`,posWorld:[r.x,r.y+.9,r.z],speedMs:c.speedMs,energyJ:n.energyJ})},applyUpgrades:A,buyUpgrade:function(e){if(c.dead||c.wrecked||c.busted)return{ok:!1,reason:`Race ended`};let t=ev.find(t=>t.id===e);return t?c.ownedUpgrades.has(t.id)?(t.kind===`weapon`&&j(t.weaponId),{ok:!0,equipped:!0}):c.cash<t.cost?{ok:!1,reason:`Insufficient cash`}:(c.cash-=t.cost,c.ownedUpgrades.add(t.id),t.kind===`weapon`&&j(t.weaponId),A(),t.stat===`nitro`&&(c.nitro=Math.min(c.maxNitro,c.nitro+40)),{ok:!0,cash:c.cash,weapon:c.weapon}):{ok:!1,reason:`Unknown upgrade`}},getPosition:L,getHudSnapshot:function(){return{simTimeS:x,speedMph:c.dead?0:Math.round(Math.hypot(c.speedMs,c.lateralVel)*2.23694),...oc(c.bike),position:L(),totalRacers:_.length+1,distanceRemainMi:Math.max(0,(e.lengthM-(c.finalDistance??c.s))/1609.344),distanceM:c.finalDistance??c.s,nitroPct:Math.round(c.nitro/c.maxNitro*100),weapon:c.weapon,weaponLabel:(_0[c.weapon]||_0.fist).label,cash:c.cash,surfaceMatKey:c.surfaceMatKey,frictionCoeff:c.frictionCoeff,tireTempK:c.tireTempK,focusedRival:D?{name:D.name,visible:Math.abs(D.s-c.s)<12}:null,combatHits:C,wipeouts:w,stolenWeapons:T,fenceBreaks:E,busted:c.busted,wrecked:c.wrecked,dead:c.dead,injured:!!c.injured,retirements:_.filter(e=>e.dead||e.wrecked).length,finished:c.finished,finishPosition:c.finishPosition,finishTimeS:c.finishTimeS,lastPrizeCash:c.lastPrizeCash}}}}function iv(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new en,l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let e in d.morphAttributes){if(!i.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;o[e]===void 0&&(o[e]=[]),o[e].push(d.morphAttributes[e])}if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=av(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=av(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function av(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new dt(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function ov(e,t){let n=[],r=new Y;e.updateMatrixWorld(!0);let i=e.matrixWorld.clone().invert();e.traverseVisible(e=>{if(!e.isMesh||e.material.transparent||e.isInstancedMesh)return;let t=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();t.applyMatrix4(r.multiplyMatrices(i,e.matrixWorld));for(let e of Object.keys(t.attributes))e!==`position`&&e!==`normal`&&t.deleteAttribute(e);let a=new Float32Array(t.attributes.position.count*3);for(let t=0;t<a.length;t+=3)e.material.color.toArray(a,t);t.setAttribute(`color`,new de(a,3)),n.push(t)});let a=new Z(iv(n),new J({vertexColors:!0,roughness:.55,metalness:.32}));for(let e of n)e.dispose();let o=new W;return o.add(a,t.clone()),o.visible=!1,{root:o,body:a}}function sv(e,t,n,r,i,a){let{body:o,root:s}=e;s.visible=t.visible&&n&&t.position.distanceToSquared(r)>i*i,s.visible&&(t.visible=!1,s.position.copy(t.position),s.quaternion.copy(t.quaternion),a&&(o.position.copy(a.position),o.quaternion.copy(a.quaternion)))}var cv=()=>new Q,lv=new Q(0,1,0);function uv(e){return new J({color:e,metalness:.84,roughness:.27})}var dv=new ae,fv=cv(),pv=cv(),mv=cv(),hv=cv(),gv=cv(),_v=new Q;function ey(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;_v.copy(t),_v[r]=0,_v.normalize();let l=.5*o/(o+s),u=1-_v.angleTo(e)/c;return Math.sign(_v[n])===1?u*l:s/(o+s)+l+l*(1-u)}var ty=class e extends nt{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new Q,c=new Q,l=new Q(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new Q,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=ey(m,c,`z`,`y`,i,n),f[a+1]=1-ey(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-ey(m,c,`z`,`y`,i,n),f[a+1]=1-ey(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-ey(m,c,`x`,`z`,i,e),f[a+1]=ey(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-ey(m,c,`x`,`z`,i,e),f[a+1]=1-ey(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-ey(m,c,`x`,`y`,i,e),f[a+1]=1-ey(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=ey(m,c,`x`,`y`,i,e),f[a+1]=1-ey(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function ny(e,t,n,r=.06){return new ty(e,t,n,2,r)}function ry(e,t,n){let r=new Z(new pe(t,n),new G({map:e,transparent:!0,depthWrite:!1}));return r.rotation.x=-Math.PI/2,r.position.y=.035,r.userData.hideInEmVisor=!0,r}function iy(e,t,n,r,i,a){let o=new Z(t,n);return o.position.set(r,i,a),e.add(o),o}var ay=(e,t,n)=>new Q(e,t,n),oy=(e,t=.48)=>new J({color:e,roughness:t});function sy(e,t,n,r,i){if(n.road?.mapped){let{origin:t}=n.road;if(e.position.set(t.x+r.x,t.y+r.y,t.z+r.z),i)e.quaternion.copy(i);else{let t=n.road.at(r.z,r.x);e.position.y+=t.height,e.quaternion.setFromEuler(new tn(t.pitch,0,Math.atan(t.dx)))}return}let a=lo(t,n.startS-r.z,n.startX+r.x),o=i&&n.road?.at(r.z,r.x);e.position.set(a.x,a.y+r.y-(o?.height||0),a.z),e.quaternion.setFromEuler(new tn(a.pitch-(o?.pitch||0),-a.yaw,0,`YXZ`)),i&&e.quaternion.multiply(i)}function cy({field:e},t){let n=ce.clamp(t.x*6+3,0,6),r=ce.clamp(t.y*6+3,0,6),i=ce.clamp(t.z*4+2,0,4),a=0;for(let t=0;t<8;t++){let o=Math.min(6,Math.floor(n)+(t&1)),s=Math.min(6,Math.floor(r)+(t>>1&1)),c=Math.min(4,Math.floor(i)+(t>>2)),l=(t&1?n%1:1-n%1)*(t&2?r%1:1-r%1)*(t&4?i%1:1-i%1);a+=l*e[(s*7+o)*5+c]}return a}function ly(e,t=e.quaternion,n=!0){n&&(e.geometry=e.geometry.clone());let r=e.geometry;r.computeBoundingBox();let i=r.boundingBox.getSize(ay()),a=r.attributes.position,o=a.array.slice(),s=ay(),c=ay(),l=new q,u,d;return(e,n=0)=>{if(e===u&&n===d)return;u=e,d=n;let f=e?.direction.clone().applyQuaternion(t.clone().invert());f&&l.setFromUnitVectors(f,ay(0,0,1));let p=f?.clone().multiply(i).length();for(let t=0;t<a.count;t++)s.fromArray(o,t*3),f&&(c.copy(s).divide(i).applyQuaternion(l),s.addScaledVector(f,cy(e,c)*p/.072)),s.y-=n*(s.z/i.z)**2,a.setXYZ(t,s.x,s.y,s.z);a.needsUpdate=!0,r.computeVertexNormals(),r.computeBoundingBox(),r.computeBoundingSphere()}}var uy={chassis:`frame`,tank:`frame`,engineBlock:`frame`,fairing:`nose`,tail:`tail`};function dy(e,t){return e===`nose`?t.fork*.38:t.frame*.42}function fy(e,t){let n={},r=new W,i={},a=[],o=[],s={},c={},l=oy(1777707),u=oy(1118741),d=oy(0xe2ceb2),f=oy(0x9f0717,.31),p=oy(0xc23a45,.28),m=e=>{let t=i[e]=new W;return r.add(t),t},h=(e,t,n,r=0,i=0,a=0)=>{let o=new Z(t,n);return o.position.set(r,i,a),e.add(o),o};for(let e of[`frame`,`nose`,`tail`,`front`,`rear`,`pelvis`,`torso`,`head`])m(e);let g=[];for(let t of e.bodyTilt.children){if(t.userData.handheld||[e.rider,e.nitroFlame,e.secondFlame].includes(t)||t.position.z<-1)continue;let n=t.userData.mount||(t===e.fWheel?`front`:t===e.rWheel?`rear`:t.position.z<-.4?`nose`:t.position.z>.58?`tail`:`frame`);i[n]||m(n);let r=t.clone();r.visible=!0,i[n].add(r),a.push({copy:r,target:n,position:t.position.clone()});for(let[n,i]of Object.entries(uy))t===e[n]&&g.push({apply:ly(r),panel:i})}let _=e.torso.clone(),v=e.head.clone();_.position.set(0,0,0),v.position.set(0,0,0),i.torso.add(_),i.head.add(v),s.torso=ly(_.children[0],_.quaternion),s.pelvis=ly(h(i.pelvis,ny(.38,.22,.26),l));let y=v.children.map(e=>ly(e));s.head=e=>y.forEach(t=>t(e));function b(e,t,n,r,i,a){let s=new W;s.position.y=n,e.add(s),h(s,new it(r*1.05,12,8),f).scale.y=.72,h(s,new it(.8*r,10,6),p,0,i*r*.51,0).scale.y=.46;let c=h(s,new rn(.013,.018,1.65*r,8),d,0,i*r*.86,r*.4);c.rotation.x=i*.48,o.push({key:t,wound:s,severed:a,shaft:c})}for(let t of[`L`,`R`])for(let[n,r,a]of[[`arm`,.073,od.arm],[`fore`,.063,od.fore/2],[`fore`+t+`Tip`,.063,od.fore/2],[`leg`,.087,od.leg],[`calf`,.069,od.calf/2],[`calf`+t+`Tip`,.069,od.calf/2]]){let o=n.endsWith(`Tip`)?n:n+t,d=new W;m(o).add(d);let f=c[o]={segment:d};if(s[o]=ly(h(d,new at(r,Math.max(.02,a-1.45*r),6,12),l),d.quaternion),b(d,o,a/2,r,1,!1),n.endsWith(`Tip`)||b(d,n===`arm`?`fore`+t:n===`leg`?`calf`+t:o+`Tip`,-a/2,r,-1,!0),(n===`arm`||n===`leg`)&&h(d,new it(r*1.14,12,8),e.tank.material,0,n===`arm`?.115:-.135),n.endsWith(`Tip`)){let e=n.startsWith(`calf`);f.end=h(i[o],ny(r*2.1,.14,e?.308:.14),u),f.toe=e?-.068:0}}let x=new W;i.pelvis.add(x),h(x,new it(.126,14,9),f,0,.08,-.09).scale.x=1.4;let S=Array.from({length:40},(e,t)=>ay(.135*Math.sin(t*.67),.12-t*.009,-.18-.05*Math.cos(t*.67)));h(x,new et(new mt(S),64,.022,7,!1),p);let C=new ut(new it(1,7,5),f,64);C.frustumCulled=!1,r.add(C);let w=new ae;for(let e of Object.keys(i)){let i=e===`frame`?1.25:e===`torso`?.96:e===`head`?.68:.5,a=n[e]=ry(t,i,i*1.25);r.add(a)}let T=ay(0,-1,0),E,D;return r.visible=!1,{root:r,nodes:i,update:function(e,t,l){if(r.visible=!!t,!t)E=null;else{if(E!==t){{let{pose:e,poses:n}=t;_.rotation.set(-e.tuck,0,e.shift,`ZXY`),_.position.subVectors(e.torso,n.torso.origin),v.rotation.set(-e.tuck*.19,0,e.shift*.7);for(let[e,{segment:t,end:r,toe:i}]of Object.entries(c)){let{span:a,offset:o}=n[e];t.position.copy(o),t.quaternion.setFromUnitVectors(T,a.clone().normalize()),r&&(r.position.copy(o).addScaledVector(a,.5),r.position.z+=i)}}for(let[e,r]of Object.entries(i))r.visible=n[e].visible=!!t.poses[e];for(let{copy:e,target:n,position:r}of a){let i=t.poses[n];i&&(i.rotation?(e.position.set(0,0,0),e.rotation.copy(i.rotation)):e.position.copy(r).sub(i.origin))}E=t,D=void 0}if(D!==t.mpm){D=t.mpm;for(let{apply:e,panel:n}of g)e(t.dents?.[n]||D?.regions[n],dy(n,l));for(let[e,t]of Object.entries(s))t(D?.regions[e]);i.frame.scale.z=1-l.frame*.26,i.nose.scale.z=1-l.fork*.47}for(let r of t.parts){if(r.car)continue;let a=i[r.name],o=n[r.name];sy(a,e,t,r.pos,r.quat),w.position.copy(r.pos),w.position.y=.023,sy(o,e,t,w.position),o.rotateX(-Math.PI/2);let s=Math.max(0,a.position.y-o.position.y);o.material.opacity=.64/(1+s*s),o.scale.setScalar(1+.4*s)}for(let{key:e,wound:n,severed:r,shaft:i}of o)n.visible=r?t.separations.has(e):t.wounds.has(e),i.visible=t.injuries.has(e);x.visible=!!t.rupture,C.count=t.drops?.length||0,t.drops?.forEach((n,r)=>{sy(w,e,t,n);let i=.008+.006*(r*.618%1);w.scale.setScalar(i),n.y<.016&&w.scale.set(2.6*i,.002,3.2*i),w.updateMatrix(),C.setMatrixAt(r,w.matrix)}),C.instanceMatrix.needsUpdate=!0}}}}function py(e,t,n,r,i){let a=new W;for(let e of t.bodyTilt.children){if(e.userData.mount!==r.name)continue;let t=e.clone();t.visible=!0,t.position.sub(r.origin),a.add(t)}let o=ry(i,.65,.82),s=r.pos.clone();return e.add(a,o),()=>{sy(a,n,r,r.pos,r.quat),s.copy(r.pos),s.y=.02,sy(o,n,r,s),o.rotateX(-Math.PI/2)}}function my(e,t,{from:n=0,to:r=e.lengthM,lift:i=0,profile:a}={}){let o=[],s=[],c=[],l=[],u=t.length,d=new ot;for(let f=n,p=0;;p++){let n=lo(e,f);for(let e=0;e<u;e++){let r=t[e],m=a?a(n,e,d):0,h=ro(r);if(o.push(n.x+n.rightX*h+(r-h),n.y+i+m,n.z+n.rightZ*h),a&&s.push(d.r,d.g,d.b),c.push(e/(u-1),f*.085),p&&e){let t=(p-1)*u+e-1;l.push(t,t+1,t+u,t+1,t+u+1,t+u)}}if(f>=r)break;f=Math.min(r,(Math.floor(f/4)+1)*4)}let f=new en;return f.setAttribute(`position`,new de(o,3)),f.setAttribute(`uv`,new de(c,2)),a&&f.setAttribute(`color`,new de(s,3)),f.setIndex(l),f.computeVertexNormals(),f}function hy(e,t,{from:n,to:r,inner:i=0,outer:a=96}={}){let o=i?[]:[ha,ga];for(let e=i||12;e<=a;e+=4)o.push(e);let s=t<0?o.reverse().map(e=>-e):o,c=new ot(e.groundHex),l=new ot(e.cliffHex),u=c.clone().lerp(new ot(0x9b8871),.58);return my(e,s,{from:n,to:r,profile(t,n,r){let i=s[n],a=Math.sin(t.s*.044+i*.18)+.36*Math.sin(t.s*.13),o=Math.sin(t.s*4.61+i*5.3);return r.copy(Math.abs(i)<=9.55?u:Math.abs(i)<38?c:l),r.multiplyScalar(1+.13*o+.12*a),lo(e,t.s,i).y-t.y}})}function gy(e,t,n){let{world:r,halfWidth:i}=e,a=new ot(e.groundHex),o=new ot(e.cliffHex),s=new ot(0xab967f),c=new ot(0xe3edf0),l=new ot,u=[!1,!0].map(t=>{let n=[],u=[],d=[],f=new Map;function p(d){let p=f.get(d);if(p!==void 0)return p;let m=n.length/3,{x:h,y:g,z:_,lateral:v,s:y}=d;if(n.push(h,g,_),t)u.push(.5+.5*v/i,y*.085);else{let t=Math.abs(v),n=r.ground(h,_),d=Math.hypot(n.dx,n.dz);l.copy(a).lerp(o,ce.smoothstep(d,.08,.45)),e.climate===`alpine`&&l.lerp(c,ce.smoothstep(g,2210,2910)*.82),l.lerp(s,1-ce.smoothstep(t,i,i+3.5));let f=.94+.06*Math.sin(h*.25+_*.18)+.052*Math.sin(_*11+h*47);u.push(l.r*f,l.g*f,l.b*f)}return f.set(d,m),m}return{triangle:function(e,t,n){d.push(p(e),p(t),p(n))},finish:function(){if(!d.length)return null;let e=new en;return e.setAttribute(`position`,new de(n,3)),e.setAttribute(t?`uv`:`color`,new de(u,t?2:3)),e.setIndex(d),e.computeVertexNormals(),e}}});function d(e,t){let n=(i-Math.abs(e.lateral))/(Math.abs(t.lateral)-Math.abs(e.lateral));return{x:e.x+n*(t.x-e.x),y:e.y+n*(t.y-e.y),z:e.z+n*(t.z-e.z),lateral:Math.sign(t.lateral)*i,s:e.s+n*(t.s-e.s)}}function f(e,t,n){let r=+(Math.abs(e.lateral)<=i),a=+(Math.abs(t.lateral)<=i),o=+(Math.abs(n.lateral)<=i);if(r===a&&r===o){u[r].triangle(e,t,n);return}if(r===a)return f(n,e,t);if(o===r)return f(t,n,e);let s=r?d(e,t):d(t,e),c=r?d(e,n):d(n,e);u[r].triangle(e,s,c),u[a].triangle(s,t,n),u[a].triangle(n,c,s)}let p=t*64,m=n*64;for(let e=p;e<p+64;e+=2)for(let t=m;t<m+64;t+=2){let n=r.vertex(e,t),i=r.vertex(e+2,t),a=r.vertex(e,t+2),o=r.vertex(e+2,t+2);f(n,a,i),f(o,i,a)}return u.map(e=>e.finish())}var _y=Object.freeze({vis:0,ir:1,uv:2,xray:3,radio:4});function e2(e,t,{emiss:n=.92,isSky:r=!1,metalness:i=.15,sunGain:a=24,alpha:o=1}={}){return e.userData.thermal={tempK:t,emiss:n,isSky:r,metalness:i,sunGain:a,alpha:o},e}function t2(e){if(!e)return;let t=new Set,n=new Set;e.traverse(e=>{e.isInstancedMesh&&e.dispose(),e.geometry&&t.add(e.geometry);let r=Array.isArray(e.material)?e.material:e.material?[e.material]:[];for(let e of r)n.add(e);if(e.userData?.pbrMaterial){let t=Array.isArray(e.userData.pbrMaterial)?e.userData.pbrMaterial:[e.userData.pbrMaterial];for(let e of t)n.add(e)}});for(let e of t)try{e.dispose()}catch{}for(let e of n)if(!e?.userData?.isSharedThermal)try{e.dispose()}catch{}}var n2=null;function r2(e,t,n=!1,r){let i=new W,a=new W,o=ry(t,1.9,3.25);i.add(a,o);let s=new J({color:e,metalness:.72,roughness:.28}),c=new J({color:0xb8c0cc,metalness:.88,roughness:.22}),l=new J({color:1447964,metalness:.05,roughness:.9}),u=new J({color:n?1920728:2040877,metalness:.12,roughness:.62}),d=new J({color:n?0xf8fafc:e,metalness:.55,roughness:.22}),f=new lt(.244,.096,12,24),p=new rn(.08,.08,.18,10),m=new nt(.04,.56,.04),h=e=>{let t=new W;t.position.set(0,.34,e);let n=new Z(f,l);n.rotation.y=Math.PI*.5;let r=new Z(p,c);r.rotation.z=Math.PI*.5,t.add(n,r);for(let e=0;e<3;e+=1){let n=new Z(m,c);n.rotation.x=e/3*Math.PI,t.add(n)}return t},g=is(r),_=h(-g.front),v=h(g.rear),y=[],b=new W;b.position.set(0,1.02,-.46),a.add(b),a.add(_,v);let x=e2(new Z(ny(.46,.34,1.38,.13),s),420,{metalness:.72,sunGain:38});x.position.set(0,.64,.02);let S=e2(new Z(ny(.56,.44,.62,.14),s),365,{metalness:.72,sunGain:34});S.position.set(0,.88,-.45),S.rotation.x=.25;let C=new J({color:988970,metalness:.9,roughness:.12,transparent:!0,opacity:.34}),w=e2(new Z(new nt(.46,.26,.06),C),305,{metalness:.2,alpha:.26});w.position.set(0,1.15,-.58),w.rotation.x=-.55;let T=new J({color:1120295,metalness:.45,roughness:.55}),E=new G({color:0xfbbf24}),D=e2(new Z(new rn(.065,.065,.05,10),T),340,{metalness:.5});D.rotation.x=1.05,D.position.set(-.09,1.06,-.51);let O=D.clone();O.position.x=.09;let k=e2(new Z(new ft(.048,10),E),490,{emiss:.95});k.position.set(-.09,1.07,-.478),k.rotation.x=-.5;let A=k.clone();A.position.x=.09;let j=e2(new Z(new nt(.11,.07,.03),c),300,{metalness:.85});j.position.set(-.42,1.14,-.48);let M=j.clone();M.position.x=.42;let N=new rn(.032,.028,.68,8),P=e2(new Z(N,c),360,{metalness:.88});P.position.set(-.18,.66,-.66),P.rotation.x=.34;let F=P.clone();F.position.x=.18;let I=e2(new Z(new rn(.025,.025,.78,8),c),330,{metalness:.88});I.rotation.z=Math.PI*.5,I.position.set(0,1.02,-.46);let L=new rn(.034,.034,.14,8),R=e2(new Z(L,l),316,{metalness:.05});R.rotation.z=Math.PI*.5,R.position.set(-.36,1.02,-.46);let z=R.clone();z.position.x=.36;let B=e2(new Z(new nt(.24,.13,.06),new G({color:0xfff4cc})),680,{emiss:.98});B.position.set(0,.88,-.77);let V=new Z(new pe(2.2,6.8),new G({map:function(){if(n2)return n2;let e=document.createElement(`canvas`);e.width=64,e.height=128;let t=e.getContext(`2d`),n=t.createLinearGradient(32,128,32,0);return n.addColorStop(0,`rgba(255, 244, 196, 0.34)`),n.addColorStop(.55,`rgba(255, 232, 165, 0.14)`),n.addColorStop(1,`rgba(255, 232, 165, 0.0)`),t.fillStyle=n,t.beginPath(),t.moveTo(26,128),t.lineTo(38,128),t.lineTo(62,0),t.lineTo(2,0),t.closePath(),t.fill(),n2=new rt(e),n2.colorSpace=ge,n2}(),transparent:!0,opacity:.65,depthWrite:!1,blending:2}));V.rotation.x=-Math.PI*.5,V.position.set(0,.05,-4.3),V.userData.hideInEmVisor=!0;let H=e2(new Z(ny(.44,.26,.66,.13),s),395,{metalness:.72,sunGain:34});H.position.set(0,.92,-.05);let U=e2(new Z(new nt(.4,.26,.42),c),640,{metalness:.82,emiss:.95});U.position.set(0,.52,-.08);let ee=e2(new Z(new rn(.06,.075,.85,8),c),820,{metalness:.88,emiss:.98});ee.rotation.x=Math.PI*.5+.12,ee.position.set(-.28,.45,.58);let te=e2(ee.clone(),820,{metalness:.88,emiss:.98});te.position.x=.28;let ne=e2(new Z(new nt(.28,.11,.08),new G({color:0xff2211})),660,{emiss:.96}),re=new Z(ny(.48,.16,.72),l);re.position.set(0,.838,.37);let ie=new Z(ny(.52,.235,.64,.105),s);ie.position.set(0,.86,.67),ie.rotation.x=-.22,ne.position.set(0,.932,.99);let se=new ft(.049,12);for(let e of[-1,1]){let t=new Z(se,l);t.position.set(e*.28,.399,1.008);let n=new Z(ny(.06,.105,.77),c);n.position.set(e*.156,.426,.41),n.rotation.x=.22;let r=new Z(new rn(.014,.014,.16,6),c);r.position.set(e*.395,1.08,-.47),r.rotation.z=-e*.4,y.push(n),a.add(t,n,r)}ie.userData.mount=ne.userData.mount=`tail`,a.add(re,ie),r&&function(e,t){let{bodyTilt:n,frameMat:r,tireMat:i,steelMat:a,tail:o,tank:s,saddle:c,fairing:l,windscreen:u,fWheel:d,rWheel:f,tailLight:p}=t,m;function h(e,t,r,i,a,o,s,c=.025){let l=new Z(ny(a,o,s,c),e);return l.position.set(t,r,i),m&&(l.userData.mount=m),n.add(l),l}if(e===`cruiser`){c.position.y-=.07,s.scale.set(1.24,1.04,1.12),o.scale.set(1.24,.72,1.06),o.rotation.x=0,u.visible=!1,l.scale.set(.73,.8,.88),f.scale.x=1.42;for(let e of[-1,1]){let t=h(i,e*.36,.68,.64,.2,.36,.56,.052);t.rotation.x=-.08,h(a,e*.36,.79,.64,.21,.035,.57),h(a,e*.38,.38,.11,.17,.046,.44)}}if(e===`sport`){o.scale.set(.73,.74,.96),o.rotation.x=-.38,o.position.y+=.05,p.position.y+=.07,l.scale.set(1.28,1.15,1),f.scale.x=1.24;for(let e of[-1,1])h(r,e*.24,.54,-.23,.12,.43,.69,.055).rotation.x=-.44,h(i,e*.296,.58,-.23,.028,.15,.35).rotation.x=-.69}if(e===`tour`||e===`adventure`){let t=e===`tour`;u.scale.set(1.3,1.75,1),u.position.y+=.11;for(let e of[-1,1]){m=e<0?`pannierL`:`pannierR`;let[n]=an[m].center;h(t?r:a,...an[m].center,...an[m].size,t?.08:.025),h(i,n,.9,.68,.297,.054,.66),h(p.material,n,.8,1.006,.2,.048,.02),h(i,n,.89,1.013,.09,.092,.023)}t&&(m=`topBox`,h(r,...an[m].center,...an[m].size,.078),h(i,0,1.11,.84,.75,.035,.39),h(p.material,0,1.11,1.04,.47,.049,.02))}if(m=null,e===`dirt`||e===`adventure`){let t=e===`dirt`;t&&(o.scale.set(.54,.52,1.1),c.scale.set(.62,.85,1.1),u.visible=!1,l.scale.set(.62,.95,.78),s.scale.set(.71,.92,1),p.scale.set(.7,.43,1)),h(r,0,.81,-.86,.22,.058,.58).rotation.x=.05,h(a,0,.33,-.12,.44,.056,.48);for(let e of[d,f]){t&&(e.scale.x=.74);let n=new ut(new nt(.105,.043,.041),i,40),r=new ae;for(let e=0;e<40;e++){let t=e*Math.PI/20;r.position.set(e%2==0?.039:-.039,.32*Math.cos(t),.32*Math.sin(t)),r.rotation.x=t,r.updateMatrix(),n.setMatrixAt(e,r.matrix)}e.add(n)}}}(r.model,{bodyTilt:a,frameMat:s,tireMat:l,steelMat:c,tail:ie,tank:H,saddle:re,fairing:S,windscreen:w,fWheel:_,rWheel:v,tailLight:ne});let K=e2(new Z(new _e(.069,.75,12),new G({color:3718648,transparent:!0,opacity:.88})),1520,{emiss:1});K.rotation.x=Math.PI*.5,K.position.set(-.28,.4,1.38);let q=K.clone();q.position.x=.28,a.add(q),K.visible=!1,e2(_,355,{metalness:.35}),e2(v,385,{metalness:.35}),a.add(x,S,w,D,O,k,A,j,M,P,F,I,R,z,B,V,H,U,ee,te,ne,K);for(let e of[I,R,z])b.attach(e);let{rider:ce,torso:Y,head:X,armL:le,armR:ue,fit:de}=function(e,t,n){let r=new W,i=new J({color:0xf4edd4,roughness:.4}),a=new J({color:1053984,roughness:.52}),o=new J({color:1848405,metalness:.74,roughness:.13}),s=n(new W,314);iy(s,ny(.394,.484,.256,.109),e,0,.005,0),iy(s,ny(.45,.156,.273,.074),t,0,.147,0),iy(s,ny(.275,.337,.078),a,0,.018,.118),iy(s,new rn(.078,.096,.152,12),a,0,.257,0);for(let e of[-1,1]){let n=iy(s,ny(.127,.044,.016),i,.056*e,.088,.158);n.rotation.z=e*.46;let r=n.clone();r.position.y-=.075,r.material=t,s.add(r)}let c=iy(r,ny(.384,.194,.248,.078),e,0,0,0);iy(c,ny(.39,.07,.251),a,0,.063,0);let l=n(new W,318,{metalness:.5}),u=new it(.151,20,14);iy(l,u,t,0,0,0).scale.set(1,1.095,1.17),iy(l,u,a,0,-.058,-.01).scale.set(.99,.67,1.18),iy(l,u,o,0,.012,-.056).scale.set(1.025,.44,1),iy(l,ny(.224,.073,.142),t,0,-.084,-.101),iy(l,u,i,0,.005,0).scale.set(.35,1.11,1.186),iy(l,u,a,0,.008,0).scale.set(.15,1.1,1.193),r.add(s,l);let d=ld(),f={},p=new Q(0,-1,0),m=new Q;function h(t,i){let a=n(new W,315);return iy(a,new at(t,i-1.14*t,5,9),e,0,0,0),r.add(a),a}for(let n of[`L`,`R`]){let o=n===`L`?-1:1,s=h(.073,od.arm),c=h(.063,od.fore),l=h(.087,od.leg),u=h(.069,od.calf);iy(s,ny(.166,.175,.177),t,0,.119,0),iy(c,ny(.144,.17,.144),a,0,-.079,0),iy(l,ny(.164,.18,.164),t,0,-.193,0),iy(u,ny(.15,.255,.142),a,0,-.096,0);let d=iy(r,ny(.124,.113,.148,.05),a,0,0,0),p=iy(r,ny(.141,.146,.308,.046),a,0,0,0);iy(p,ny(.147,.039,.313,.018),e,0,-.058,0),iy(p,ny(.023,.059,.104),i,o*.068,.006,.065),f[n]={upper:s,fore:c,thigh:l,shin:u,hand:d,boot:p}}function g(e,t,n){e.position.lerpVectors(t,n,.5),e.quaternion.setFromUnitVectors(p,m.subVectors(n,t).normalize())}return{rider:r,torso:s,head:l,fit:function(e){pd(e,d),c.position.copy(d.pelvis),s.position.copy(d.torso),s.rotation.set(-d.tuck,0,d.shift,`ZXY`),l.position.copy(d.head),l.rotation.set(-d.tuck*.19,0,d.shift*.7);for(let e of[`L`,`R`]){let{upper:t,fore:n,thigh:r,shin:i,hand:a,boot:o}=f[e],{shoulder:s,elbow:c,hip:l,knee:u,ankle:p}=d[e];g(t,s,c),g(n,c,d[e].hand),g(r,l,u),g(i,u,p),a.position.copy(d[e].hand),o.position.copy(p),o.position.z-=.068}return d},armL:f.L.hand,armR:f.R.hand}}(u,d,e2),fe=function(e,t){let n=new mt(Array.from({length:20},(e,t)=>tf(t/20)),!0),r=new ut(new et(n,20,hd,6,!0),uv(0xf1eade),16);r.instanceMatrix.setUsage(oe),r.frustumCulled=!1;let i=new W,a=new W,o=new J({color:0xaa5d2b,roughness:.78}),s=uv(0xc0ccd7),c=new J({color:1909289,roughness:.68});function l(e,t,n,r,i,a){let o=new Z(new rn(n,t,i-r,10),a);o.position.y=(r+i)/2,e.add(o)}l(i,.017,.039,-.065,.86,o),l(i,.02,.023,-.054,.14,c),l(i,.038,.039,.76,.781,s),l(a,.015,.015,-.065,.63,s),l(a,.017,.017,-.03,.14,c);let u=new Z(new lt(.048,.015,8,12,Math.PI*.84),s);u.position.set(-.048,.63,0),a.add(u);for(let n of[r,i,a])n.visible=!1,n.userData.handheld=!0,n.traverse(e=>{e.isMesh&&t(e,304,{metalness:e.material.metalness})}),e.add(n);let d=cv(),f=cv();return(e,t)=>{if(r.visible=e.weapon===`chain`&&!!e.chain,i.visible=e.weapon===`club`,a.visible=e.weapon===`crowbar`,r.visible&&function(e,t){let{rings:n,grip:r}=t,i=fv.copy(r);for(let t=0;t<16;t++){let r=n[t],a=n[t+1];mv.copy(lv).applyQuaternion(r.quat),pv.copy(r.pos).addScaledVector(mv,-md/2),a&&(hv.copy(lv).applyQuaternion(a.quat).multiplyScalar(md/2).add(a.pos),pv.lerp(hv,.5)),dv.position.lerpVectors(i,pv,.5),gv.subVectors(i,pv),dv.scale.y=Math.max(.7,gv.length()/md),dv.quaternion.setFromUnitVectors(mv,gv.normalize()).multiply(r.quat),dv.updateMatrix(),e.setMatrixAt(t,dv.matrix),i.copy(pv)}e.instanceMatrix.needsUpdate=!0}(r,e.chain),!i.visible&&!a.visible)return;let n=i.visible?i:a;mm(e,t,d,f),e.snag?.end&&f.copy(e.snag.end),n.position.copy(d),n.quaternion.setFromUnitVectors(lv,f.sub(d).normalize())}}(a,e2);a.add(ce);let me=null,he=null;return n&&((me=e2(new Z(new it(.12,8,8),new G({color:0xff2222})),610,{emiss:.98})).position.set(-.24,1.24,-.58),(he=e2(new Z(new it(.12,8,8),new G({color:2254591})),590,{emiss:.98})).position.set(.24,1.24,-.58),a.add(me,he)),{root:i,bodyTilt:a,bars:b,swingarms:y,forkL:P,forkR:F,chassis:x,tank:H,fairing:S,windscreen:w,headLens:B,engineBlock:U,shadow:o,tail:ie,tailLight:ne,secondFlame:q,fWheel:_,rWheel:v,rider:ce,torso:Y,head:X,armL:le,armR:ue,fit:de,equip:fe,nitroFlame:K,strobeL:me,strobeR:he}}function i2(e,{container:t=document.body}={}){let n=e,r=new pt({antialias:!0});r.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),r.setSize(window.innerWidth,window.innerHeight),r.toneMapping=4,r.toneMappingExposure=1.08,t.appendChild(r.domElement);let i=new le;r.xr.setReferenceSpaceType(`local`);let a=new W,o=function(e){let t=document.createElement(`canvas`);t.width=768,t.height=144;let n=t.getContext(`2d`),r=new rt(t);r.colorSpace=ge,r.generateMipmaps=!1,r.minFilter=ie;let i=new G({map:r,toneMapped:!1,transparent:!0}),a=new Z(new pe(.64,.12),i);a.visible=!1,a.position.set(0,-.31,-1.02),a.rotation.x=-.28,a.renderOrder=10,e.add(a);let o;return{show:function(e,t){if(a.visible=t,!t)return;let i=e.player,s=i.dead?`FATAL CRASH`:i.wrecked?`OUT OF RACE`:i.busted?`BUSTED`:i.finished?`FINISH #`+i.finishPosition:``,c=Math.round(Math.hypot(i.speedMs,i.lateralVel)*2.237),l=s||(i.crash?`RIDER DOWN`:c+` MPH   G`+i.bike.gear+`   #`+e.getPosition()+`   `+i.weapon.toUpperCase()),u=s?`A  /  Replay race`:e.raceTime>0?`LT Kick    RT Strike    R grip Nitro    B Visor`:`Left stick to ride    /    Right stick to lean`,d=l+u;d!==o&&(o=d,n.clearRect(0,0,768,144),n.fillStyle=`#07101aed`,n.beginPath(),n.roundRect(0,0,768,144,23),n.fill(),n.textAlign=`center`,n.fillStyle=s?`#ffa998`:`#ffbf54`,n.font=`bold 50px system-ui`,n.fillText(l,384,66,738),n.fillStyle=`#ecf4fc`,n.font=`600 27px system-ui`,n.fillText(u,384,115,732),r.needsUpdate=!0)},dispose:function(){a.removeFromParent(),a.geometry.dispose(),i.dispose(),r.dispose()}}}(a),s=new fe(66,window.innerWidth/Math.max(1,window.innerHeight),.15,480),c=new fe(66,1,.15,480);a.add(s),i.add(a);let l=null;try{let e=new ct(r);l=e.fromScene(new ht,.06),i.environment=l.texture,i.environmentIntensity=.68,e.dispose()}catch{}let u=function(){let e=document.createElement(`canvas`);e.width=512,e.height=512;let t=e.getContext(`2d`);t.fillStyle=`#2c2f36`,t.fillRect(0,0,512,512);for(let e=0;e<32e3;e+=1){let n=Math.imul(e^e<<13,73244475),r=32+(n>>>6&31);t.fillStyle=`rgb(${r},${r+1},${r+3})`,t.fillRect((n>>>12)%512,(n>>>22)%512,2,2)}t.fillStyle=`rgba(18, 20, 24, 0.21)`,t.fillRect(96,0,48,512),t.fillRect(190,0,48,512),t.fillRect(280,0,48,512),t.fillRect(374,0,48,512),t.fillStyle=`#e2e8f0`,t.fillRect(18,0,10,512),t.fillRect(484,0,10,512),t.fillStyle=`#f59e0b`,t.fillRect(245,0,6,512),t.fillRect(261,0,6,512);let n=new rt(e);n.wrapS=st,n.wrapT=me,n.colorSpace=ge,n.anisotropy=4;let r=t.getImageData(0,0,512,512).data,i=new Float32Array(262144);for(let e=0;e<262144;e+=1){let t=e*4;i[e]=(r[t]*.299+r[t+1]*.587+r[t+2]*.114)/255}let a=new Uint8Array(1048576),o=(e,t)=>i[(t+512)%512*512+(e+512)%512];for(let e=0;e<512;e+=1)for(let t=0;t<512;t+=1){let n=(o(t+1,e)-o(t-1,e))*2.2,r=(o(t,e+1)-o(t,e-1))*2.2,i=-n,s=1/Math.hypot(i,r,1),c=(e*512+t)*4;a[c]=Math.round((i*s*.5+.5)*255),a[c+1]=Math.round((r*s*.5+.5)*255),a[c+2]=Math.round((s*.5+.5)*255),a[c+3]=255}let s=new tt(a,512,512,he);return s.wrapS=st,s.wrapT=me,s.colorSpace=``,s.needsUpdate=!0,{map:n,normalMap:s}}(),d=function(){let e=document.createElement(`canvas`);e.width=e.height=64;let t=e.getContext(`2d`),n=t.createRadialGradient(32,32,0,32,32,32);return n.addColorStop(0,`#03060bea`),n.addColorStop(.52,`#03060b9c`),n.addColorStop(1,`#03060b00`),t.fillStyle=n,t.fillRect(0,0,64,64),new rt(e)}(),f=new Map,p=`vis`,m=`chase`;i.matrixWorldAutoUpdate=!1;let h,g=null,_=null,v=null,b=null,x=null,S=null,C=[],w=[],T=new Map,E,D=[],O=0xfdba74,k=0xcbd5e1;function A(){if(!g)return;let e=_y[p]||0;for(let t of f.values())t.uniforms.uVisorMode.value=e;e===0?(i.background=new ot(O),i.fog=new se(k,.006)):e===1?(i.background=new ot(461336),i.fog=new se(790826,.0014)):e===2?(i.background=new ot(919076),i.fog=new se(1444408,.0016)):e===3?(i.background=new ot(329743),i.fog=new se(593948,.0014)):(i.background=new ot(266763),i.fog=new se(400144,.0015)),g.traverse(t=>{if(t.isMesh){if(t.userData.hideInEmVisor)t.visible=e===0;else if(t.userData.pbrMaterial||(t.userData.pbrMaterial=t.material),e===0)t.material=t.userData.pbrMaterial;else{let e=t.userData.thermal||null,n=t.parent;for(;!e&&n&&n!==g;)n.userData?.thermal&&(e=n.userData.thermal),n=n.parent;t.material=function(e){let t=e.alpha??1,n=`${e.tempK}|${e.emiss}|${+!!e.isSky}|${e.metalness}|${e.sunGain}|${t}`;if(f.has(n))return f.get(n);let r=new re({uniforms:{uVisorMode:{value:_y[p]||1},uTempK:{value:e.tempK},uEmiss:{value:e.emiss??.92},uIsSky:{value:+!!e.isSky},uMetalness:{value:e.metalness??.15},uSunGain:{value:e.sunGain??24},uAlpha:{value:t}},vertexShader:`
varying vec3 vWorldPos;
varying vec3 vWorldNrm;
varying vec3 vLocalDir;
void main() {
  mat4 world=modelMatrix;
  #ifdef USE_INSTANCING
    world=world*instanceMatrix;
  #endif
  vec4 wp = world * vec4(position,1.0);
  vWorldPos = wp.xyz;
  vWorldNrm = normalize(mat3(world) * normal);
  vLocalDir = normalize(position);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,fragmentShader:`
uniform int uVisorMode;
uniform float uTempK;
uniform float uEmiss;
uniform float uIsSky;
uniform float uMetalness;
uniform float uSunGain;
uniform float uAlpha;
varying vec3 vWorldPos;
varying vec3 vWorldNrm;
varying vec3 vLocalDir;

vec3 lwirIronbow(float tempK, float emiss) {
  float eScale = clamp(emiss, 0.25, 1.0);
  float tApp = 245.0 + max(0.0, tempK - 245.0) * mix(0.62, 1.0, eScale);
  float u = clamp((tApp - 245.0) / 1550.0, 0.0, 1.0);
  if (u < 0.09) return mix(vec3(0.025, 0.035, 0.14), vec3(0.11, 0.14, 0.38), u / 0.09);
  if (u < 0.30) return mix(vec3(0.11, 0.14, 0.38), vec3(0.58, 0.10, 0.52), (u - 0.09) / 0.21);
  if (u < 0.62) return mix(vec3(0.58, 0.10, 0.52), vec3(1.0, 0.44, 0.06), (u - 0.30) / 0.32);
  return mix(vec3(1.0, 0.44, 0.06), vec3(1.0, 0.98, 0.80), (u - 0.62) / 0.38);
}

void main() {
  vec3 n = normalize(vWorldNrm);
  vec3 v = normalize(cameraPosition - vWorldPos);
  vec3 l = normalize(vec3(0.45, 0.72, -0.35));
  float ndotl = clamp(dot(n, l), 0.0, 1.0);
  float fres = pow(1.0 - abs(dot(n, v)), 2.4);

  float tempK = uTempK;
  if (uIsSky > 0.5) {
    tempK = mix(282.0, 248.0, clamp(vLocalDir.y * 1.45 + 0.12, 0.0, 1.0));
  } else {
    tempK += (ndotl - 0.32) * uSunGain + fres * 14.0;
  }

  vec3 col = lwirIronbow(tempK, uEmiss);
  if (uVisorMode == 2) {
    float uvHot = clamp((tempK - 260.0) / 520.0, 0.0, 1.0);
    col = mix(vec3(0.05, 0.02, 0.18), vec3(0.32, 0.92, 1.0), fres * 0.65 + uvHot * 0.35);
    col += vec3(0.75, 0.18, 0.95) * max(0.0, ndotl - 0.2) * (0.25 + uMetalness * 0.55);
  } else if (uVisorMode == 3) {
    float dens = uIsSky > 0.5 ? 0.04 : (0.18 + uMetalness * 0.68 + fres * 0.38);
    col = vec3(0.72, 0.86, 1.0) * dens;
  } else if (uVisorMode == 4) {
    float rf = uIsSky > 0.5 ? 0.03 : (0.08 + uMetalness * 0.85 + max(0.0, (tempK - 400.0) / 700.0) * 0.45);
    col = mix(vec3(0.02, 0.08, 0.05), vec3(0.18, 1.0, 0.55), clamp(rf, 0.0, 1.0));
    col += vec3(1.0, 0.82, 0.18) * fres * uMetalness;
  }
  float peak = max(col.r, max(col.g, col.b));
  vec3 mapped = peak > 1.0 ? col / (1.0 + (peak - 1.0)) : col;
  gl_FragColor = vec4(max(mapped, vec3(0.0)), uAlpha);
}
`,transparent:t<.99,side:+!!e.isSky,depthWrite:!e.isSky&&t>=.99});return r.userData.isSharedThermal=!0,f.set(n,r),r}(e||{tempK:298,emiss:.9,isSky:!1,metalness:.12,sunGain:20})}}})}let j=[];function M(e){j.length=0,g&&(i.remove(g),t2(g));for(let e of D)try{e.dispose()}catch{}D=[],g=new W,h=new W,g.add(h),n=e;let t=n.track;O=t.skyHorizon,k=t.fogHex;let r=function(e){let t=document.createElement(`canvas`);t.width=2048,t.height=512;let n=t.getContext(`2d`),r=e=>`#`+e.toString(16).padStart(6,`0`),i=n.createLinearGradient(0,95,0,285);i.addColorStop(0,r(e.skyTop)),i.addColorStop(.47,e.hasOcean?`#5da8d7`:e.id===`sierra`?`#995772`:`#6da5ac`),i.addColorStop(.86,r(e.skyHorizon)),i.addColorStop(1,r(e.fogHex)),n.fillStyle=i,n.fillRect(0,0,t.width,t.height);for(let r=0;r<3;r++){n.beginPath(),n.moveTo(0,512);for(let i=0;i<=t.width;i+=4){let a=i/t.width*2*Math.PI,o=Math.sin(13*a+r)*5+Math.sin(28*a-r)*3+Math.sin(63*a)*1.8;n.lineTo(i,244+r*5+o*(e.hasOcean?.5:1.4))}n.lineTo(t.width,512),n.fillStyle=[`#846f8040`,`#6b728344`,`#52657655`][r],n.fill()}n.translate(1430,0),n.scale(2,1),n.translate(-1430,0);let a=n.createRadialGradient(1430,222,0,1430,222,84);a.addColorStop(0,`#fffdea`),a.addColorStop(.095,`#fff7c7`),a.addColorStop(.1,`#fff5b988`),a.addColorStop(1,`#ffd59200`),n.fillStyle=a,n.fillRect(1340,132,180,180);let o=new rt(t);return o.colorSpace=ge,o}(t);D.push(r),_=e2(new Z(new it(420,72,48),new G({map:r,side:1,fog:!1,depthWrite:!1})),255,{isSky:!0,emiss:1,sunGain:0}),h.add(_);let a=new X(t.skyTop,t.groundHex,1.05),o=new nn(t.sunHex,1.9);o.position.set(45,72,-35),v=new K(0xff2222,0,26,.8),g.add(a,o),h.add(v);let s=new J({map:u.map,normalMap:u.normalMap,normalScale:new gt(.75,.75),roughness:.78,metalness:.05}),c=new J({vertexColors:!0,roughness:.96,metalness:0,flatShading:!0}),l=new J({color:9132587,roughness:.88}),f=new J({color:9741240,roughness:.86}),p=new J({color:0xfacc15,roughness:.45,metalness:.2}),m=new W;if(E=function(e,t,n,r,i){let a=function(e,t,n){let r=function(e,t){let n=new W,r=new J({color:e===`cactus`?4816976:6832427,roughness:.94,flatShading:!0}),i=new J({color:e===`maple`?0xba4721:e===`redwood`?1660473:5668910,roughness:.86,flatShading:!0,side:2});function a(e,r,i,a,o){let s=t(new Z(e,r),295,{sunGain:18});return s.position.set(i,a,o),n.add(s),s}if(e===`maple`||e===`pine`){if(a(new rn(.13,.39,7,7),r,0,3.35,0),e===`maple`)a(new ue(3.4),i,0,7.1,0),a(new ue(2.35),i,1.5,5.7,.7);else for(let e=0;e<3;e++)a(new _e(2.45-e*.52,4.8,8),i,0,4.8+e*2.1,0)}else if(e===`redwood`){a(new rn(.32,.92,21,9),r,0,9,0);for(let e=0;e<4;e++)a(new _e(3.8-.55*e,9,8),i,0,13+3.5*e,0).rotation.y=e}else if(e===`cactus`){a(new at(.34,5.2,4,8),r,0,1.7,0);for(let e of[-1,1]){let t=1.5+e*.38;a(new at(.22,.88,4,8),r,e*.45,t,0).rotation.z=Math.PI/2,a(new at(.22,1.32,4,8),r,e*.9,t+.66,0)}}else{a(new rn(.18,.44,10,8),r,0,4,0).rotation.z=.11;let e=new en;e.setAttribute(`position`,new de([0,0,0,-.63,.75,1.8,0,1.06,1.8,.63,.75,1.8,0,-.8,4.1],3)),e.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]),e.computeVertexNormals();for(let t=0;t<11;t++)a(e,i,-.55,8.9,0).rotation.set((t%3-1)*.32,t*2.4,0,`YXZ`)}return n}(e.treeKind,n),i=new Map,a=new Set;for(let e of r.children){i.has(e.material)||i.set(e.material,[]),e.updateMatrix();let t=e.geometry.clone().applyMatrix4(e.matrix);t.deleteAttribute(`uv`),i.get(e.material).push(t),a.add(e.geometry)}for(let e of a)e.dispose();let o=[];for(let[e,r]of i){let i=iv(r);for(let e of r)e.dispose();let a=n(new ut(i,e,2304),295,{sunGain:18});a.frustumCulled=!1,t.add(a),o.push(a)}let s=new ae;return(t,n,r)=>{let i=0;uf(e,t,n,328,(t,n,r,a,c,l)=>{let u=l||lo(e,t,n);s.position.set(u.x,u.y,u.z),s.rotation.y=c,s.scale.setScalar(a),s.updateMatrix();for(let e of o)e.setMatrixAt(i,s.matrix);i++},r);for(let e of o)e.count=i,e.instanceMatrix.needsUpdate=!0}}(e,t,i),o=new Map,s,c,l,u,d,f;function p(e,a=!1){let o=a?f:d,s=a?n:r,c=i(new Z(e,o?.material||s),a?328:296,{metalness:a?.05:0,sunGain:a?18:22});return c.userData.pbrMaterial=s,a?f=c:d=c,t.add(c),c}if(e.world){let t=function(e,t,n){let r,i,a=new Map;return(o,s,c=e.world.sample(o,s))=>{let l=Math.floor(c.x/64),u=Math.floor(c.z/64);if(l!==r||u!==i){r=l,i=u,n(o,s,c);for(let[e,{i:t,j:n,meshes:r}]of a)if(!(Math.abs(t-l)<=5&&Math.abs(n-u)<=5)){for(let e of r)e.geometry.dispose(),e.removeFromParent();a.delete(e)}for(let n=l-5;n<=l+5;n++)for(let r=u-5;r<=u+5;r++){let i=n+`,`+r;if(a.has(i))continue;let o=[];gy(e,n,r).forEach((e,n)=>{e&&o.push(t(e,!!n))}),a.set(i,{i:n,j:r,meshes:o})}}}}(e,p,a);return t(36,0),t}function m(t,n){let r=t*128,i=r+128;if(n===0)return[p(hy(e,-1,{from:r,to:i})),p(my(e,[-ha,ha],{from:r,to:i}),!0),p(hy(e,1,{from:r,to:i}))];let a=Math.abs(n)*96;return[p(hy(e,Math.sign(n),{from:r,to:i,inner:a,outer:a+96}))]}function h(e,t){let n=Math.round(e/48),r=Math.round(t/48);(n!==l||r!==u)&&(l=n,u=r,a(n*48,r*48));let i=Math.floor(e/128),d=Math.trunc(t/96);if(i!==s||d!==c){s=i,c=d;for(let[e,t]of o)if(!(Math.abs(t.i-i)<=3&&Math.abs(t.j-d)<=3)){for(let e of t.parts)e.geometry.dispose(),e.removeFromParent();o.delete(e)}for(let e=i-3;e<=i+3;e++)for(let t=d-3;t<=d+3;t++){let n=e+`,`+t;o.has(n)||o.set(n,{i:e,j:t,parts:m(e,t)})}}}return h(36,0),h}(t,m,s,c,e2),t.hasOcean||t.world&&t.climate===`coast`){let e=e2(new Z(new pe(14e3,14e3),new J({color:358552,roughness:.32,metalness:.2,fog:!1})),278,{metalness:.15,sunGain:12});e.rotation.x=-Math.PI*.5,e.position.y=t.world?0:-1.5,m.add(e)}let y=[t.id===`sierra`?`SIERRA PASS`:t.id===`redwood`?`REDWOOD 101`:`PACIFIC HWY 1`,`NEXT FUEL 2 MI`,`CURVE AHEAD`,`ULG2 EXPRESSWAY`,`SPEED LIMIT 55`],M=(e,t)=>{let n=document.createElement(`canvas`);n.width=512,n.height=224;let r=n.getContext(`2d`);r.fillStyle=`#0f3d2e`,r.fillRect(0,0,512,224),r.strokeStyle=`#f8fafc`,r.lineWidth=10,r.strokeRect(14,14,484,196),r.fillStyle=`#f8fafc`,r.font=`bold 46px ui-sans-serif, system-ui, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(e,256,94),r.fillStyle=`#fbbf24`,r.font=`bold 28px ui-monospace, monospace`,r.fillText(t,256,156);let i=new rt(n);return i.colorSpace=ge,i.needsUpdate=!0,D.push(i),i},N=new nt(.32,6.2,.32),P=new nt(7.2,3.1,.28);for(let e=180;!t.world&&e<t.lengthM-160;e+=360){let n=(e/360|0)%2==0?1:-1,r=lo(t,e,n*(ha+4.8)),i=Math.floor(e/360),a=Math.max(.2,(t.lengthM-e)/1609.344).toFixed(1),o=M(y[i%y.length],`FINISH ${a} MI`),s=new W,c=e2(new Z(N,l),300,{metalness:.25});c.position.set(-2.6,3.1,0);let u=e2(new Z(N,l),300,{metalness:.25});u.position.set(2.6,3.1,0);let d=new J({map:o,roughness:.45,metalness:.1}),f=e2(new Z(P,[l,l,l,l,d,d]),310,{metalness:.45});f.position.set(0,5.4,0),s.add(c,u,f),s.position.set(r.x,r.y,r.z),s.rotation.y=-r.yaw,m.add(s)}let F=lo(t,t.lengthM-6,0),I=new W,L=new nt(1.1,9,1.1),R=e2(new Z(L,p),316,{metalness:.55});R.position.set(-ha-1,4.5,0);let z=e2(R.clone(),316,{metalness:.55});z.position.x=ha+1;let B=e2(new Z(new nt(ha*2+3,1.8,.9),p),322,{metalness:.55});B.position.set(0,8.6,0);let V=new Z(new pe(9,1.65),new G({map:M(`FINISH`,t.name.toUpperCase())}));V.position.set(0,8.6,.46),I.add(R,z,B,V),I.position.set(F.centerX,F.y,F.centerZ),I.rotation.y=-F.yaw,m.add(I),g.add(m),T=new Map;let H=function(e,t,n,r){let i=new J({color:1120034});function a(e,t,n,r){let i=new Z(new nt(...n),t);return i.position.set(...r),e.add(i),i}let o=r(new W,299);for(let t of[-1.58,1.58])a(o,e,[.2,1.38,.2],[0,.59,t]);for(let t of[.48,1.04])a(o,e,[.17,.19,3.6],[0,t,0]);let s=r(new W,306);a(s,t,[.75,.36,4.2],[0,.14,0]),a(s,t,[.41,.76,4.2],[0,.66,0]);for(let e of[-1.65,1.65])a(s,n,[.43,.14,.34],[0,.86,e]);function c(e){let o=r(new W,322);a(o,t,[.12,1.7,.12],[0,.76,0]),a(o,i,[1.2,1.4,.12],[0,1.84,0]),a(o,n,[1.1,1.3,.06],[0,1.84,.06]);for(let t of[-1,1])a(o,i,[.26,.71,.05],[0,1.84+t*.22,.105]).rotation.z=e*t*.82;return o}return{fence:o,barrier:s,left:c(-1),right:c(1)}}(l,f,p,e2);for(let e of t.props){let n=lo(t,e.s,e.lateral),r=H[e.kind===`sign`?n.curvature>0?`right`:`left`:e.kind].clone();r.position.set(n.x,n.y,n.z),r.rotation.order=`YXZ`,r.rotation.y=-n.yaw,r.rotation.x=n.pitch,g.add(r),T.set(e.id,r)}b=r2(is(n.player.bike).color,d,!1,n.player.bike),x=fy(b,d),h.add(b.root,x.root),S=r2(1976635,d,!0),h.add(S.root),C=n.rivals.map(e=>{let t=r2(e.color,d);return t.fit(e),t.far=ov(t.bodyTilt,t.shadow),h.add(t.root,t.far.root),t}),w=n.traffic.map(e=>{let t=function(e,t,n){let r=n(new W,370,{metalness:.54}),i=e.kind===`van`,a=new J({color:e.color,metalness:.45,roughness:.29}),o=new J({color:1385522,metalness:.78,roughness:.16}),s=new J({color:1185054,roughness:.87}),c=new J({color:0xbac0c7,metalness:.8,roughness:.25}),l=i?1.97:1.44,u=2*mf(e);r.add(ry(t,3.1,u*1.35)),iy(r,ny(1.93,.69,u,.14),a,0,.645,0),n(iy(r,ny(1.77,l-.76,i?3.85:2.52,.26),o,0,(l+.76)/2,.25),320),iy(r,ny(1.56,.105,i?3.46:1.98),a,0,l,.25),n(iy(r,ny(1.75,.15,.95),a,0,.95,-u/2+.55),525);let d=new G({color:0xfff4cf}),f=new G({color:0xff2336}),p=new rn(.335,.335,.23,16),m=new rn(.195,.195,.25,12);for(let e of[-1,1]){iy(r,ny(1.88,.15,.14),c,0,.42,e*u/2),iy(r,ny(.56,.185,.05),s,0,.68,e*u/2),iy(r,ny(.085,l-.96,.13),a,e*.88,(l+.92)/2,.14),iy(r,ny(.23,.13,.14),a,e*.98,1.06,-.85),n(iy(r,ny(.47,.15,.09),d,e*.63,.77,-u/2),710),n(iy(r,ny(.46,.17,.09),f,e*.63,.77,u/2),620);for(let t of[-1,1]){let n=t*u*.32;iy(r,p,s,e*.895,.34,n).rotation.z=Math.PI/2,iy(r,m,c,e*.895,.34,n).rotation.z=Math.PI/2}}return r}(e,d,e2);return t.far=ov(t,t.children[0]),h.add(t,t.far.root),t}),i.add(g),i.updateMatrixWorld(!0),A()}M(n);let N=function(e,t){let n=new fe(40,1,.035,520),r=document.getElementById(`impact-lens`),i,a=!1,o=()=>{a=!a};r?.addEventListener(`click`,o);function s(e,t,n,r,i){let a=r?`frame`:`torso`,o=t.poses[a].pos,s=n.nodes[a].position.clone();r||s.lerp(n.nodes.pelvis.position,.35);let c=t.road?.mapped?t.road.origin:lo(e,t.startS-o.z,t.startX+o.x),l=t.startX+o.x>0?-1:1,u=i?1.25:2.35,d=l*(i?2.2:2.45);return{eyeWorld:[s.x-u*c.fwdX+d*c.rightX,Math.max(c.y+1.55,s.y+(i?.95:1.5)),s.z-u*c.fwdZ+d*c.rightZ],targetWorld:s.toArray()}}return{follow:function(o,c,l,u,d){if(c!==i&&(a=!1,i=c),r&&(r.hidden=!c),!c)return;let f=Math.round(Math.min(380,u*(u<720?.36:.27),d*.53)),p=Math.round(f*.63);if(r){r.style.width!==f+`px`&&(r.style.width=f+`px`,r.style.height=p+`px`);let e=a?`Rider`:`Bike`;r.textContent!==e&&(r.textContent=e)}let m=s(o,c,l,a,!1),h=s(o,c,l,!a,!0),g=document.body.classList.contains(`rash-down`)&&document.querySelector(`.ulg-touch-root.visible`),_=u-f-14,v=g?d-p-62:14;return r&&r.style.bottom!==v+`px`&&(r.style.bottom=v+`px`),{...m,renderInset:function(){n.aspect=f/p,n.updateProjectionMatrix(),n.position.set(...h.eyeWorld),n.lookAt(...h.targetWorld),e.setScissorTest(!0),e.setScissor(_,v,f,p),e.setViewport(_,v,f,p),e.render(t,n),e.setScissorTest(!1),e.setViewport(0,0,u,d)}}},dispose:()=>r?.removeEventListener(`click`,o)}}(r,i),P=0,F=e=>{P=Math.min(.65,Math.max(P,e))},L=()=>{r.setSize(window.innerWidth,window.innerHeight),s.aspect=window.innerWidth/Math.max(1,window.innerHeight),s.updateProjectionMatrix()};window.addEventListener(`resize`,L);function R(e,t,n,r,i){let a=t-r.position.y,o=n-r.position.z;e.position.y=t-a/2,e.position.z=n-o/2,e.isMesh&&e.geometry.type===`CylinderGeometry`?(e.rotation.x=Math.atan2(o,a),e.scale.y=Math.hypot(a,o)/i):(e.rotation.x=Math.atan2(a,-o),e.scale.z=Math.hypot(a,o)/i)}function z(e,t,n,r=0){let i=uo(n,t);e.root.position.set(i.x,i.y,i.z),e.root.rotation.order=`YXZ`;let a=t.bike;if(e.root.rotation.y=-i.yaw-(a?.heading||0),e.root.rotation.x=Math.atan(i.slope*Math.cos(a.heading)+i.cross*Math.sin(a.heading)),e.bodyTilt.rotation.order=`XZY`,e.bodyTilt.rotation.x=t.pitchRad||r,e.bodyTilt.position.y=(a?.ready?a.heave-i.y:t.yAir||0)+.25*(1-Math.cos(t.rollRad||0)),e.shadow.material.opacity=1/(1+(t.yAir||0)),e.tailLight.userData.pbrMaterial.color.setHex(t.braking?0xff4932:0xcd1322),e.bodyTilt.rotation.z=t.rollRad||0,e.fWheel.rotation.order=`YXZ`,e.fWheel.rotation.x=-(a?a.front.angle:t.wheelAngle||0),e.rWheel.rotation.x=-(a?a.rear.angle:t.wheelAngle||0),a){if(e.lost!==a.damage.lost){e.lost=a.damage.lost;for(let t of e.bodyTilt.children){let n=an[t.userData.mount];n&&(t.visible=!(e.lost&n.bit))}}e.fWheel.rotation.y=e.bars.rotation.y=-a.steer,e.fWheel.position.y=.34+a.front.travel,function(e,t){let{damage:n}=t.bike;if(!(t.crash||e.dents===t.dents&&e.fork===n.fork&&e.bend===n.frame)&&(e.dents=t.dents,e.fork=n.fork,e.bend=n.frame,e.panels||n.fork||n.frame||t.dents)){e.panels||(e.panels=Object.entries(uy).map(([t,n])=>{let r=e[t];return{apply:ly(r,r.quaternion.clone(),!1),panel:n,mesh:r,scale:r.scale.clone()}}),e.mounts=[e.windscreen,e.headLens,e.fairing].map(e=>({mesh:e,position:e.position.clone(),pitch:e.rotation.x})));for(let{apply:r,panel:i,mesh:a,scale:o}of e.panels)r(t.dents?.[i],dy(i,n)),a.scale.z=o.z*(1-(i===`nose`?n.fork*.47:n.frame*.26));for(let{mesh:t,position:r,pitch:i}of e.mounts)t.position.copy(r),t.position.z+=Math.max(0,-r.z-.37)*.47*n.fork,t.position.y-=.09*n.fork,t.rotation.x=i-.31*n.fork}}(e,t),e.fWheel.position.z=-a.front.arm,e.rWheel.position.y=.34+a.rear.travel;for(let t of[e.forkL,e.forkR])R(t,1.02,-.46,e.fWheel,.68);for(let t of e.swingarms)R(t,.51,.04,e.rWheel,.77)}return e.nitroFlame.visible=e.secondFlame.visible=!!t.nitroActive,e.equip(t,e.fit(t)),i}function B(e,t,r){r&&e.crash&&!t.wreck&&(t.wreck=fy(t,d),h.add(t.wreck.root)),t.wreck?.update(n.track,r?e.crash:null,e.bike.damage)}let V=new Q;return{scene:i,camera:s,renderer:r,setSimulation:e=>M(e),setVisorMode:e=>{p=Object.prototype.hasOwnProperty.call(_y,e)?e:`vis`,A()},setCameraMode:e=>m=e===`cockpit`?`cockpit`:`chase`,getCameraMode:()=>m,render:function(e,{xrMode:t=`flat`,ipdM:l=I}={}){let u=n.player.crash,f=n.player.bike.heading,g=Math.cos(f),D=Math.sin(f),O=Math.hypot(n.player.speedMs,n.player.lateralVel),k=z(b,n.player,n.track,n.player.pitchRad);for(b.root.visible=!u,x.update(n.track,u,n.player.bike.damage);j.length<n.debris.length;){let e=n.debris[j.length],t=e.owner===n.player.id?b:e.owner===n.cop.id?S:C[n.rivals.findIndex(t=>t.id===e.owner)];j.push(py(h,t,n.track,e,d))}for(let e of j)e();for(let e=0;e<n.rivals.length;e+=1){let t=n.rivals[e],r=t.s-n.player.s,i=t.lateral-n.player.lateral,a=r*g+i*D<0&&Math.abs(i*g-r*D)<1.1;B(t,C[e],Math.abs(r)<190),C[e].root.visible=!t.crash&&!a&&Math.abs(r)<350;let o=C[e];o.root.visible&&z(o,t,n.track,t.pitchRad);let s=!t.dents&&!t.bike.damage.lost&&!t.bike.damage.frame;sv(o.far,o.root,p===`vis`&&s,b.root.position,34,o.bodyTilt)}let A=z(S,n.cop,n.track,0);B(n.cop,S,Math.abs(n.cop.s-n.player.s)<190),S.root.visible=!n.cop.crash&&((n.cop.s-n.player.s)*g>=0||Math.abs(n.cop.lateral-n.player.lateral)>1.1);let M=Math.sin(n.cop.strobePhase)>0;S.strobeL.visible=M,S.strobeR.visible=!M,v&&(v.position.set(A.x,A.y+1.8,A.z),v.color.setHex(M?0xff2222:2254591),v.intensity=!n.cop.crash&&Math.abs(n.cop.s-n.player.s)<60?18:0);for(let e=0;e<n.traffic.length;e+=1){let t=n.traffic[e],r=lo(n.track,t.s,t.lateral),i=w[e];i.visible=t.wreckTimer<=0,i.position.set(r.x,r.y,r.z);let a=n.vehicleScene(t),o=a?.vehicles.get(t.id);if(i.rotation.set(r.pitch,-r.yaw,0,`YXZ`),o&&a.road?.mapped){let{origin:e}=a.road;i.position.set(e.x,e.y,e.z).add(o.pos).sub(o.origin.clone().applyQuaternion(o.quat)),i.quaternion.copy(o.quat)}else if(o){let e=a.road?.at(a.startS-t.s);i.position.y+=o.pos.y-o.origin.clone().applyQuaternion(o.quat).y-(e?.height||0),i.rotation.x-=e?.pitch||0,i.quaternion.multiply(o.quat)}else t.oncoming&&i.rotateY(Math.PI);sv(i.far,i,p===`vis`,b.root.position,45)}E(n.player.s,n.player.lateral,k);for(let e of n.track.props){let t=T.get(e.id);t&&(t.visible=!e.broken&&Math.abs(e.s-n.player.s)<380)}let F=(m===`cockpit`||t===`immersive-vr`)&&n.player.wipeoutTimer<=0;b.torso&&(b.torso.visible=!F),b.head&&(b.head.visible=!F);let L=u&&t===`flat`?45:t===`flat`?(F?72:64)+Math.min(18,O*.22)+(n.player.nitroActive?5:0):72;s.fov+=(L-s.fov)*.12,s.updateProjectionMatrix(),P>0&&(P=Math.max(0,P-e*1.8));let R=t===`flat`?(Math.random()-.5)*P:0,V=t===`flat`?(Math.random()-.5)*P:0,H,U,ee=N.follow(n.track,t===`flat`?u:null,x,r.domElement.clientWidth,r.domElement.clientHeight);if(ee)({eyeWorld:H,targetWorld:U}=ee);else if(F){b.root.updateMatrixWorld(!0);let e=new Q(0,1.5+n.player.yAir,.1),t=new Q(0,.25+n.player.yAir,-28);b.root.localToWorld(e),b.root.localToWorld(t),H=[e.x,e.y,e.z],U=[t.x,t.y,t.z]}else{let e=5.55+Math.min(.65,O/130),{s:t,lateral:r}=n.player,i=n.player.lateralVel*g-n.player.speedMs*D,a=ce.clamp(i*.18,-.9,.9),o=k.yaw+f,s=(e,i)=>n.track.world?n.track.world.ground(k.x+e*k.fwdX+i*k.rightX,k.z+e*k.fwdZ+i*k.rightZ):lo(n.track,t+io(k,r,e,i),r+ao(k,r,i)),c=s(-e*g+a*D,-e*D-a*g),l=s(16*g+a*D*.25,16*D-a*g*.25),u=n.player.yAir||0;H=[k.x-Math.sin(o)*e-Math.cos(o)*a+R,Math.max(c.y+1.5,k.y+2.42+u*.92)+V,k.z+Math.cos(o)*e-Math.sin(o)*a],U=[k.x+16*Math.sin(o)-Math.cos(o)*a*.25,l.y+u*.52+.24,k.z-16*Math.cos(o)-Math.sin(o)*a*.25]}let te=U[0]-H[0],ne=U[1]-H[1],re=U[2]-H[2],ie=Math.hypot(te,ne,re)||1,ae=[te/ie,ne/ie,re/ie],oe=function(e,t){let n=Math.cos(t),r=Math.sin(t),i=-e[2],a=e[0],o=e[1],s=0*n+i*r+e[0]*o*(1-n),c=+n+0*r+e[1]*o*(1-n),l=0*n+a*r+e[2]*o*(1-n),u=1/(Math.hypot(s,c,l)||1);return[s*u,c*u,l*u]}(ae,t===`flat`&&!u?-n.player.rollRad*(F?.08:.18):0),W=r.domElement.clientWidth||window.innerWidth,se=r.domElement.clientHeight||window.innerHeight,G=!1,K=H,q=H,J=W/Math.max(1,se);_&&_.position.set(H[0],H[1]-20,H[2]),o.show(n,t===`immersive-vr`);for(let e of h.children)e.visible&&e.updateMatrixWorld();if(t===`immersive-vr`){let e=u?3.6:.1;a.position.set(k.x-k.fwdX*e,k.y+1.54+(u?0:n.player.yAir),k.z-k.fwdZ*e),a.rotation.set(0,-k.yaw-(u?0:n.player.bike.heading),0,`YXZ`),r.setScissorTest(!1),r.setViewport(0,0,W,se),a.updateMatrixWorld(),r.render(i,s)}else if(t===`stereo-preview`&&W>=2){G=!0,a.position.set(0,0,0),a.rotation.set(0,0,0),a.updateMatrixWorld();let e=r.getPixelRatio(),t=Math.max(2,Math.round(W*e)),n=Math.max(1,Math.round(se*e)),o=Math.floor(t*.5),u=o/e;J=Math.max(.25,o/n);let d=y(H,ae,oe,l);K=d.leftEye,q=d.rightEye,c.fov=s.fov,c.near=s.near,c.far=s.far,c.aspect=J,c.updateProjectionMatrix(),s.position.set(H[0],H[1],H[2]),s.up.set(oe[0],oe[1],oe[2]),s.lookAt(U[0],U[1],U[2]),r.setScissorTest(!0),r.setViewport(0,0,u,se),r.setScissor(0,0,u,se),c.position.set(K[0],K[1],K[2]),c.up.set(d.up[0],d.up[1],d.up[2]),c.lookAt(K[0]+d.forward[0]*30,K[1]+d.forward[1]*30,K[2]+d.forward[2]*30),r.render(i,c),r.setViewport(u,0,W-u,se),r.setScissor(u,0,W-u,se),c.position.set(q[0],q[1],q[2]),c.up.set(d.up[0],d.up[1],d.up[2]),c.lookAt(q[0]+d.forward[0]*30,q[1]+d.forward[1]*30,q[2]+d.forward[2]*30),r.render(i,c),r.setScissorTest(!1),r.setViewport(0,0,W,se)}else a.position.set(0,0,0),a.rotation.set(0,0,0),s.position.set(H[0],H[1],H[2]),s.up.set(oe[0],oe[1],oe[2]),s.lookAt(U[0],U[1],U[2]),r.setScissorTest(!1),r.setViewport(0,0,W,se),a.updateMatrixWorld(),r.render(i,s),ee?.renderInset();return{playerWorldPos:[k.x,k.y+(n.player.yAir||0),k.z],playerFwdWorld:[k.fwdX,0,k.fwdZ],cameraEyeWorld:H,cameraTargetWorld:U,cameraUpWorld:oe,fovYDeg:s.fov,stereoActive:G,hideOverlay:t===`immersive-vr`,leftEye:K,rightEye:q,fwdWorld:ae,halfAspect:J}},projectToScreen:function(e){return!e||(V.set(e[0],e[1],e[2]).project(s),V.z<-1||V.z>1)?null:{x:(V.x*.5+.5)*window.innerWidth,y:(-V.y*.5+.5)*window.innerHeight}},addShake:F,dispose:function(){o.dispose(),N.dispose(),window.removeEventListener(`resize`,L),g&&=(i.remove(g),t2(g),null);for(let e of D)try{e.dispose()}catch{}D=[];for(let e of f.values())try{e.dispose()}catch{}if(f.clear(),l){try{l.dispose()}catch{}l=null}if(i.environment=null,n2){try{n2.dispose()}catch{}n2=null}d.dispose(),u.map.dispose(),u.normalMap.dispose(),r.dispose()}}}var a2=[72,32,72],o2=[-36,-14,-36],s2=[36,18,36];async function c2({container:e=document.body}={}){let t=await s({label:`ulg-rash-webgpu`,optionalFeatures:[`shader-f16`]}),n=await ur(t.device),r=g0(n),i=document.createElement(`canvas`);i.id=`ulg-rash-overlay`,i.style.cssText=`position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:6;`,e.appendChild(i);let a=1,o=()=>{let e=Math.min(window.devicePixelRatio||1,1.5)*a;i.width=Math.max(1,Math.floor(window.innerWidth*e)),i.height=Math.max(1,Math.floor(window.innerHeight*e))};o(),window.addEventListener(`resize`,o);let c=i.getContext(`webgpu`),l=t.configureCanvas(c,{preferCopySrc:!1})?.format||navigator.gpu.getPreferredCanvasFormat();c.configure({device:t.device,format:l,alphaMode:`premultiplied`});let u=P(t.device,{label:`ulg-rash-physics`,materialBank:r,domainMinM:o2,domainMaxM:s2,fluidGridDims:[14,10,14],mpmGridDims:[20,12,20],mpmCapacity:1536,occGridDims:a2,occCellSizeM:1,gravityY:-9.81,mpmSubsteps:5,enableChemistry:!0}),[d,f,p]=a2,m=new Uint32Array(d*f*p),h=null,g=!0,_=!1,v=0,y=B(t.device,l,u,{transparentCanvas:!0,enableSky:!1,label:`ulg-rash-renderer`}),x=[0,0,0],S=[0,0,-1];function C(e){return[e[0]-x[0],e[1]-x[1],e[2]-x[2]]}let w=0,T=0,E=0;return{gpu:t,materialBank:r,compounds:n,setScale(e){e!==a&&(a=e,o())},physics:u,renderer:y,overlayCanvas:i,prepareRoad:function(e,n){if(!t.lost){if(h===null||Math.abs(n-h)>23){h!==null&&u.clearParticles({preserveTelemetry:!0}),_=!1,h=Math.min(e.lengthM,n+12);let t=lo(e,h);x[0]=t.x,x[1]=t.y,x[2]=t.z,g=!0}g&&(function(e,t,n,r,i){let[a,o,s]=a2,[c,l,u]=o2.map((e,t)=>e+r[t]),d=e=>n.ids[e]<<8|1,f=d(ir),p=d(`SiO2`),m=Math.max(0,Math.floor((i-80)/4)),h=Math.min(t.samples.length-1,Math.ceil((i+80)/4));e.fill(0);for(let n=0;n<s;n++)for(let r=0;r<a;r++){let i=c+r+.5,s=u+n+.5,d=ga**2,g;if(t.world){let e=t.world.ground(i,s);g=e.y,d=e.dist**2}else for(let e=m;e<h;e++){let n=t.samples[e],r=t.samples[e+1],a=r.x-n.x,o=r.z-n.z,c=Math.max(0,Math.min(1,((i-n.x)*a+(s-n.z)*o)/16)),l=(i-n.x-c*a)**2+(s-n.z-c*o)**2;l<d&&(d=l,g=n.y+c*(r.y-n.y))}if(g===void 0)continue;let _=Math.min(o,Math.round(g-l)),v=d<=(t.halfWidth??6.75)**2?f:p;for(let t=0;t<_;t++)e[(n*o+t)*a+r]=v}for(let n of t.props){if(n.broken||Math.abs(n.s-i)>76)continue;let c=n.kind===`sign`?0:n.kind===`barrier`?2:1.8,l=Math.ceil(c*2);for(let i=-l;i<=l;i++){let u=l?i*c/l:0,f=lo(t,n.s+u,n.lateral),p=Math.floor(f.x-r[0]-o2[0]),m=Math.floor(f.z-r[2]-o2[2]),h=Math.round(f.y-r[1]-o2[1]);p>=0&&p<a&&m>=0&&m<s&&h>=0&&h<o&&(e[(m*o+h)*a+p]=d(n.matKey))}}}(m,e,r,x,h),u.uploadSolidOccupancy(m),g=!1,v++)}},spawnEventBurst:function(e){if((e?.kind===`prop_broken`||e?.kind===`wood_break`)&&(g=!0),!e?.posWorld||t.lost||h===null)return;let n=C(e.posWorld);if(!(n[0]<-34||n[0]>34||n[2]<-34||n[2]>34)){if(_=!0,e.kind===`scrape_sparks`||e.kind===`landing_sparks`){let t=e.kind===`scrape_sparks`?14:18,r=[],i=[];for(let e=0;e<t;e+=1){let e=4+Math.random()*8;r.push([n[0]+(Math.random()-.5)*.4,n[1],n[2]+(Math.random()-.5)*.4]),i.push([-S[0]*e+(Math.random()-.5)*6.5,2.2+Math.random()*5,-S[2]*e+(Math.random()-.5)*6.5])}u.spawnMpmCluster({positions:r,velocities:i,matKeyOrId:`Fe`,tempK:1920,radiusM:.025,damageInit:.8})}else if(e.kind===`melee_hit`){let t=e.metallic?`Fe`:e.matKey===`C10H14O5`?`C10H14O5`:`Cu`,r=[],i=[];for(let e=0;e<12;e+=1)r.push([n[0],n[1],n[2]]),i.push([(Math.random()-.5)*7.5,2+Math.random()*4.5,(Math.random()-.5)*7.5]);u.spawnMpmCluster({positions:r,velocities:i,matKeyOrId:t,tempK:e.metallic?1850:340,radiusM:e.metallic?.026:.036,damageInit:.7})}else if(e.kind===`wood_break`){let e=[],t=[];for(let r=0;r<20;r+=1)e.push([n[0]+(Math.random()-.5)*.5,n[1],n[2]+(Math.random()-.5)*.5]),t.push([(Math.random()-.5)*8,3+Math.random()*5.5,(Math.random()-.5)*8]);u.spawnMpmCluster({positions:e,velocities:t,matKeyOrId:`C10H14O5`,tempK:310,radiusM:.042,damageInit:.9})}else if(e.kind===`car_crash`||e.kind===`wipeout`&&![`traffic`,`demo_crash`].includes(e.cause)||e.kind===`rival_down`){let t=e.energyJ??24e4,r=Math.min(1.4,Math.max(.12,t/48e4)),i=[],a=[],o=[],s=[];for(let e=0;e<26*r;e+=1)i.push([n[0]+(Math.random()-.5)*.9,n[1],n[2]+(Math.random()-.5)*.9]),a.push([(Math.random()-.5)*11,3.2+Math.random()*7.5,(Math.random()-.5)*11]);for(let e=0;e<16*r;e+=1)o.push([n[0]+(Math.random()-.5)*.9,n[1],n[2]+(Math.random()-.5)*.9]),s.push([(Math.random()-.5)*10,3.5+Math.random()*6.5,(Math.random()-.5)*10]);u.spawnMpmCluster({positions:i,velocities:a,matKeyOrId:`Fe`,tempK:2050,radiusM:.032,damageInit:.85}),u.spawnMpmCluster({positions:o,velocities:s,matKeyOrId:`SiO2`,tempK:360,radiusM:.036,damageInit:.95}),u.injectBlastAndThermal({posM:[n[0],n[1],n[2]],radiusM:4.5,energyJ:t,peakPressurePa:16e5*r,heatJ:42e5*r,impulseScale:2e-4})}else if(e.kind===`nitro_plume`)u.injectBlastAndThermal({posM:[n[0],n[1],n[2]],radiusM:2.2,energyJ:14e4,peakPressurePa:45e4,heatJ:24e5,impulseScale:1e-4});else if(e.kind===`puddle_spray`){let e=[],t=[];for(let r=0;r<8;r+=1){let r=2.5+Math.random()*4.2;e.push([n[0]+(Math.random()-.5)*.35,n[1],n[2]+(Math.random()-.5)*.25]),t.push([-S[0]*r+(Math.random()-.5)*3.8,1.8+Math.random()*2.8,-S[2]*r+(Math.random()-.5)*3.8])}u.spawnMpmCluster({positions:e,velocities:t,matKeyOrId:`H2O`,tempK:288,radiusM:.08,damageInit:.3})}}},updateAndRender:function({dtS:e=1/60,playerWorldPos:n,playerFwdWorld:r=[0,0,-1],cameraEyeWorld:a,cameraTargetWorld:o,cameraUpWorld:s=[0,1,0],fovYDeg:l=66,stereoActive:d=!1,hideOverlay:f=!1,leftEye:p=null,rightEye:m=null,fwdWorld:h=null,halfAspect:g=1}){if(t.lost)return;if(f){i.style.display=`none`;return}i.style.display=_?`block`:`none`,w+=1,S[0]=r[0],S[1]=0,S[2]=r[2],u.setFluidProbes([C(n)]);let v=performance.now();if(_)for(E+=e;E>=1/60;)u.step(1/60,{readTelemetry:v>=T}),v>=T&&(T=v+100),E-=1/60;else v>=T&&(T=v+150,u.step(1/60,{readTelemetry:!0}));if(!_)return;let x=c.getCurrentTexture(),O=l*Math.PI/180;if(d&&i.width>=2&&p&&m&&h){let e=C(p),t=C(m),n=[e[0]+h[0]*30,e[1]+h[1]*30,e[2]+h[2]*30],r=[t[0]+h[0]*30,t[1]+h[1]*30,t[2]+h[2]*30],a=b(O,g,.15,260),o=D(a,L(e,n,s)),c=D(a,L(t,r,s));y.renderStereoFrame({colorView:x.createView(),width:i.width,height:i.height,left:{viewProj:o,invViewProj:M(o),cameraPos:e},right:{viewProj:c,invViewProj:M(c),cameraPos:t},timeS:performance.now()/1e3,volIntensity:1.35,occluderMeshes:[],drawMpm:!0,drawVolumetric:!0})}else{let e=C(a),t=C(o),n=i.width/Math.max(1,i.height),r=L(e,t,s),c=b(O,n,.15,260),l=D(c,r),u=M(l);y.renderFrame({colorView:x.createView(),width:i.width,height:i.height,viewProj:l,invViewProj:u,cameraPos:e,timeS:performance.now()/1e3,volIntensity:1.35,occluderMeshes:[],drawMpm:!0,drawVolumetric:!0})}},reset:function(){x[0]=0,x[1]=0,x[2]=0,h=null,_=!1,g=!0,v=0,u.clearParticles()},setEmSensorPreset:e=>y.setEmSensorPreset(e),getAirTempK:()=>u.getFluidProbes()[0]?.tempK,getTelemetry:()=>({...u.getTelemetry(),gridUploads:v,airTempK:u.getFluidProbes()[0]?.tempK}),dispose:function(){window.removeEventListener(`resize`,o),y.dispose(),u.dispose(),i.remove()}}}var l2=[`vis`,`ir`,`uv`,`xray`,`radio`],u2=e=>String(e??``).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]);(async function(){let e=document.getElementById(`rash-root`),t=document.getElementById(`rash-banner`),n=document.getElementById(`rash-surface-readout`),r=document.getElementById(`rash-phys-readout`),i=document.getElementById(`track-select`),a=document.getElementById(`btn-visor`),o=document.getElementById(`btn-cam`),s=document.getElementById(`em-scale`),c=document.getElementById(`em-scale-title`),l=document.getElementById(`em-scale-ticks`),u={ir:{title:`FLIR LWIR · 8–14 µm`,ticks:[`1800 K`,`900 K`,`290 K`]},uv:{title:`UV FLUOR · 200–380 nm`,ticks:[`HI`,`MID`,`LO`]},xray:{title:`X-RAY · 0.01–10 nm`,ticks:[`DENSE`,`MED`,`AIR`]},radio:{title:`RF RADAR · 1–30 GHz`,ticks:[`METAL`,`LOSSY`,`FREE`]}},d=document.getElementById(`btn-audio`),f=document.getElementById(`rash-garage`),p=document.getElementById(`garage-body`),m=document.getElementById(`garage-cash`),h=document.getElementById(`rash-finish`),g=document.getElementById(`finish-title`),_=document.getElementById(`finish-cash`),v=document.getElementById(`finish-stats`),y=document.getElementById(`rash-labels`),b=function(e){let t=e.querySelector(`canvas`),n=t.getContext(`2d`),r=t.width,i=t.height,a=document.createElement(`canvas`);a.width=r,a.height=i;let o=a.getContext(`2d`),s,c,l,u,d,f,p=0,m=e=>u+e*c,h=e=>d+e*l;function g(t){let n=t??e.getAttribute(`aria-expanded`)!==`true`;e.setAttribute(`aria-expanded`,String(n)),e.parentNode.classList.toggle(`expanded`,n),e.blur()}return e.onclick=()=>g(),{paint:function(g,_){if(s===g.track&&_-p<.08)return;p=_;let v=g.player,y=uo(g.track,v);(s!==g.track||y.x<f.left||y.x>f.right||y.z<f.top||y.z>f.bottom)&&function(n,p){s=n,r=a.width=t.width=n.world?768:256,i=a.height=t.height=n.world?768:856,e.classList.toggle(`mapped`,!!n.world);let g=s.samples,_=g.map(e=>e.x),v=Math.min(..._,p.x)-20,y=Math.max(..._,p.x)+20,b=g.map(e=>e.z),x=Math.min(...b,p.z)-48,S=Math.max(...b,p.z)+48;f={left:v,right:y,top:x,bottom:S},c=(r-86)/(y-v),l=(i-86)/(S-x),s.world&&(c=l=Math.min(c,l)),u=(r-(v+y)*c)/2,d=(i-(x+S)*l)/2,o.fillStyle=`#111f2c`,o.fillRect(0,0,r,i),o.fillStyle=`#1b3241`;for(let e=0;e<i;e+=40)for(let t=0;t<r;t+=40)o.fillRect(t,e,5,5);o.lineJoin=o.lineCap=`round`,o.beginPath();for(let e of g)o.lineTo(m(e.x),h(e.z));o.strokeStyle=`#08111b`,o.lineWidth=23,o.stroke(),o.strokeStyle=`#bfcdd2`,o.lineWidth=12,o.stroke();for(let e=250;e<g.length;e+=250){let t=g[e];o.fillStyle=`#384b58`,o.beginPath(),o.arc(m(t.x),h(t.z),9,0,Math.PI*2),o.fill()}let C=g.at(-1),w=m(C.x),T=h(C.z);for(let e=0;e<6;e++)for(let t=0;t<2;t++)o.fillStyle=(e+t)%2?`#10161d`:`white`,o.fillRect(w+e*10-30,T+t*10-10,10,10);o.strokeStyle=`white`,o.lineWidth=6,o.beginPath(),o.moveTo(m(0)-21,h(0)),o.lineTo(m(0)+21,h(0)),o.stroke()}(g.track,y),n.drawImage(a,0,0),n.lineWidth=10,n.lineJoin=`round`,n.beginPath();for(let e of s.samples){if(e.s>v.s)break;n.lineTo(m(e.x),h(e.z))}n.strokeStyle=`#ffac34`,n.stroke();for(let e of g.rivals){if(e.dead||e.wrecked||e.finished)continue;let t=uo(s,e);n.fillStyle=`#fb6250`,n.beginPath(),n.arc(m(t.x),h(t.z),7,0,2*Math.PI),n.fill()}let b=y.yaw+v.bike.heading;n.save(),n.translate(m(y.x),h(y.z)),n.rotate(Math.atan2(c*Math.sin(b),l*Math.cos(b))),n.beginPath(),n.moveTo(0,-29),n.lineTo(21,20),n.lineTo(0,12),n.lineTo(-21,20),n.closePath(),n.strokeStyle=`#060f17`,n.lineWidth=11,n.stroke(),n.fillStyle=`#ffbf40`,n.fill(),n.strokeStyle=`#fff0be`,n.lineWidth=3,n.stroke(),n.restore()},toggle:g}}(document.getElementById(`course-toggle`)),x=document.getElementById(`rash-radar`),S=x?.getContext?.(`2d`)||null,C=document.getElementById(`hydroplane-badge`),w=function(){let e=null,t=null,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null,u=null,d=!1,f=!1,p=0;function m(e,t=.8){let n=Math.max(1,Math.floor(e.sampleRate*t)),r=e.createBuffer(1,n,e.sampleRate),i=r.getChannelData(0);for(let e=0;e<n;e+=1)i[e]=Math.random()*2-1;return r}function h(n,r,i,a,o=i){if(f&&e&&u&&!d)try{let s=e.currentTime,c=e.createBufferSource();c.buffer=u;let l=e.createBiquadFilter();l.type=r,l.frequency.setValueAtTime(i,s),l.frequency.exponentialRampToValueAtTime(Math.max(60,o),s+n);let d=e.createGain();d.gain.setValueAtTime(a,s),d.gain.exponentialRampToValueAtTime(.001,s+n),c.connect(l),l.connect(d),d.connect(t),c.start(s),c.stop(s+n+.02)}catch{}}function g(n){d=!!n;try{t&&e&&t.gain.setTargetAtTime(d?0:.24,e.currentTime,.03),d&&l&&e&&l.gain.setTargetAtTime(0,e.currentTime,.02)}catch{}return d}return{unlock:function(){if(f){try{e&&e.state===`suspended`&&e.resume()}catch{}return!0}try{let p=window.AudioContext||window.webkitAudioContext;if(!p)return!1;e=new p,e.state===`suspended`&&e.resume(),t=e.createGain(),t.gain.value=d?0:.24,t.connect(e.destination),u=m(e,1),n=e.createOscillator(),n.type=`sawtooth`,n.frequency.value=58,r=e.createOscillator(),r.type=`triangle`,r.frequency.value=29,i=e.createBiquadFilter(),i.type=`lowpass`,i.frequency.value=260,i.Q.value=2.4,a=e.createGain(),a.gain.value=0,n.connect(i),r.connect(i),i.connect(a),a.connect(t),n.start(),r.start(),o=e.createBufferSource(),o.buffer=u,o.loop=!0;let h=e.createBiquadFilter();return h.type=`bandpass`,h.frequency.value=1400,h.Q.value=1.2,s=e.createGain(),s.gain.value=0,o.connect(h),h.connect(s),s.connect(t),o.start(),c=e.createOscillator(),c.type=`triangle`,c.frequency.value=720,l=e.createGain(),l.gain.value=0,c.connect(l),l.connect(t),c.start(),f=!0,!0}catch{return e=null,f=!1,!1}},update:function({speedMs:t=0,rpm:o=1400,rpmPct:u=0,nitroActive:m=!1,wipeout:h=!1,copDistM:g=999,dtS:_=.016}={}){if(f&&e&&!d)try{let d=e.currentTime,f=Math.min(1,Math.max(0,t/75)),v=Math.min(1,Math.max(0,u/100)),y=Math.max(24,o/60),b=o?h?.025:.08+f*.14+(m?.05:0):0;if(n.frequency.setTargetAtTime(y,d,.04),r.frequency.setTargetAtTime(y*.5,d,.04),i.frequency.setTargetAtTime(220+v*680+(m?600:0),d,.05),a.gain.setTargetAtTime(b,d,.05),s.gain.setTargetAtTime(m&&!h?.22:0,d,.06),g<65){p+=Math.min(.05,Math.max(.001,_))*4.8;let e=835+Math.sin(p)*185,t=Math.max(0,1-g/65);c.frequency.setTargetAtTime(e,d,.03),l.gain.setTargetAtTime(t*t*.11,d,.06)}else l.gain.setTargetAtTime(0,d,.08)}catch{}},playMeleeHit:function(n=!1){if(f&&e&&!d)try{let r=e.currentTime,i=e.createOscillator(),a=e.createGain();if(i.type=n?`square`:`triangle`,i.frequency.setValueAtTime(n?520:170,r),i.frequency.exponentialRampToValueAtTime(n?185:58,r+.14),a.gain.setValueAtTime(n?.34:.42,r),a.gain.exponentialRampToValueAtTime(.001,r+.16),i.connect(a),a.connect(t),i.start(r),i.stop(r+.17),n){let n=e.createOscillator(),i=e.createGain();n.type=`sine`,n.frequency.setValueAtTime(1180,r),n.frequency.exponentialRampToValueAtTime(760,r+.22),i.gain.setValueAtTime(.16,r),i.gain.exponentialRampToValueAtTime(.001,r+.24),n.connect(i),i.connect(t),n.start(r),n.stop(r+.25)}h(.08,`highpass`,n?1800:400,.22)}catch{}},playCrash:function(){h(.45,`lowpass`,920,.52,120),h(.28,`bandpass`,2200,.26,480)},playWoodBreak:function(){h(.22,`bandpass`,1100,.34,240)},playGearShift:function(){if(f&&e&&!d)try{let n=e.currentTime,r=e.createOscillator(),i=e.createGain();r.type=`triangle`,r.frequency.setValueAtTime(240,n),r.frequency.exponentialRampToValueAtTime(140,n+.08),i.gain.setValueAtTime(.11,n),i.gain.exponentialRampToValueAtTime(.001,n+.09),r.connect(i),i.connect(t),r.start(n),r.stop(n+.1)}catch{}},playFinishFanfare:function(){if(f&&e&&!d)try{[392,523.25,659.25,783.99].forEach((n,r)=>{let i=e.currentTime+r*.11,a=e.createOscillator(),o=e.createGain();a.type=`triangle`,a.frequency.setValueAtTime(n,i),o.gain.setValueAtTime(.22,i),o.gain.exponentialRampToValueAtTime(.001,i+.34),a.connect(o),o.connect(t),a.start(i),a.stop(i+.36)})}catch{}},setMuted:g,isMuted:()=>d,toggleMute:()=>g(!d),dispose:function(){try{n?.stop(),r?.stop(),o?.stop(),c?.stop(),e?.close?.()}catch{}e=null,f=!1}}}(),E={ready:!1,webgpuReady:!1,uncapturedErrors:[],trackId:`pacific`,visorPreset:`vis`,speedMph:0,position:12,distanceM:0,cash:250,weapon:`fist`,combatHits:0,wipeouts:0,physicsTelemetry:null,fps:0,frames:0,audioMuted:!1,finishState:null,cameraMode:`chase`,webxr:null,setCameraMode:null,triggerNitro:null,triggerAttack:null,triggerKick:null,triggerCrashDemo:null,setVisor:null,toggleAudio:null,selectTrack:null,nextTrack:null,buyUpgrade:null,restartRace:null};window.__ULG_ROADRASH__=E;let D=0,O=(e,n=2)=>{t&&(t.textContent=e,t.classList.add(`show`),D=n)},k=null;try{k=await c2({container:e}),E.webgpuReady=!0,E.compounds=[ar,ir,or,sr].map(e=>{let{rho0:t,gShear:n,kVol:r,cp:i,closureHash:a,mdEnergyEv:o}=k.materialBank.getMaterialInfo(e);return{key:e,rho0:t,gShear:n,kVol:r,cp:i,closureHash:a,mdEnergyEv:o}})}catch(e){console.error(`[ulg-rash] WebGPU overlay failed:`,e),E.uncapturedErrors.push(`WebGPU init: ${e?.message||e}`)}let A;if(k&&typeof Worker==`function`&&!new URLSearchParams(location.search).has(`direct`))try{let{createRoadCompute:e}=await _t(async()=>{let{createRoadCompute:e}=await import(`./roadCompute-D2SKXvrb.js`);return{createRoadCompute:e}},__vite__mapDeps([2,3,4,5]),import.meta.url);A=await e(k.compounds),E.compute=A.stats}catch(e){E.compute={active:!1,error:String(e)},console.warn(`[road] Local workers unavailable`,e)}let j=null,M=null,N=null,P=`chase`,F=`flat`,I=!1,L=0,R=!1,z={},B={},V=pa(async e=>{let t=j,n=cn();L>0&&(L=Math.max(0,L-e)),await t.step(e,n);let r=t.player;return t===j&&!(r.finished||r.busted||(r.dead||r.wrecked)&&(!r.crash||r.crash.settled))});E.clock=V.stats;let H=null,U=!1,ee=document.getElementById(`btn-counter`);ee.addEventListener(`click`,()=>{U=!U,ee.textContent=U?`Stick · Countersteer`:`Stick · Direct`,ee.setAttribute(`aria-pressed`,String(U)),document.getElementById(`counter-tip`).hidden=!U});let ne=!0,re=document.getElementById(`btn-grid`);re.addEventListener(`click`,()=>{ne=!ne,re.textContent=ne?`Start · Rolling`:`Start · Standing`,re.setAttribute(`aria-pressed`,String(ne)),ot(E.trackId),X(!1)}),document.getElementById(`btn-impact`).addEventListener(`click`,()=>{X(!1),j.triggerCrashDemo(),ln()});let ie=0,ae=0,oe=0,W=0,se=!1,G=!1,K=new Set;function q(){K.clear(),se=G=!1,ae=oe=ie=W=L=0}let J=document.getElementById(`rash-hint`),ce=document.getElementById(`hud-body`),Y=document.getElementById(`hud-toggle`);function X(e){ce.classList.toggle(`collapsed`,!e),Y.setAttribute(`aria-expanded`,String(e)),Y.textContent=e?`Close`:`Menu`}function Z(){V.stop(),j.setPaused(!0),q(),X(!1),f.classList.remove(`hidden`),_e()}function le(){j.setPaused(!1),f.classList.add(`hidden`),R&&!document.hidden&&!E.finishState&&V.start(),E.finishState&&(_.textContent=`$`+j.player.cash,h.classList.remove(`hidden`))}let ue=()=>{I||(I=!0,document.body.classList.remove(`rash-booting`))},de=setTimeout(ue,8e3),fe=document.getElementById(`garage-bikes`),pe=document.getElementById(`garage-select`),me=`street`,he=new Map;function ge(e){me=e;let t=j.player.bike.model===e;for(let t of fe.children)t.setAttribute(`aria-pressed`,String(t.dataset.model===e));let n=rs[e],r=t?j.player.bike.damage:null,i=r?r.lost:he.get(e)||0,a=Object.values(an).filter(e=>e.bit&i).map(e=>e.label),o=Math.round(os(n,j.player.ownedUpgrades.has(`exhaust`))*2.237),s=[];i&&s.push(`Missing `+a.join(`, `)),r?.frontLost||r?.rearLost?s.push(`Axle torn off`):r?.fork&&s.push(`Fork bent `+Math.max(1,Math.round(240*r.fork))+` mm`),r?.frame&&s.push(`Dented frame`),r?.engine&&s.push(`Engine damaged`);let c=Math.round(n.travel*1e3*(1-.65*(r?.fork||0)));document.getElementById(`garage-spec`).textContent=[`${n.mass-un(i)} kg · ${n.torque} Nm · ${c} mm travel · ${o} mph gearing`,...s].join(` · `),pe.disabled=t&&!s.length,pe.textContent=t?s.length?`Refit & restart`:`Selected`:R?`Restart on this bike`:`Ride this bike`}for(let[e,t]of Object.entries(rs)){let n=document.createElement(`button`);n.className=`machine`,n.type=`button`,n.dataset.model=e,n.style.setProperty(`--paint`,`#`+t.color.toString(16).padStart(6,`0`)),n.innerHTML=`<small>${t.type}</small><strong>${t.name}</strong>`,n.addEventListener(`click`,()=>ge(e)),fe.appendChild(n)}pe.addEventListener(`click`,()=>{me===j.player.bike.model&&(j.player.bike.damage.lost=0),ot(E.trackId,me),le()});let _e=()=>{if(p&&j){ge(j.player.bike.model),m.textContent=`$${j.player.cash}`,p.innerHTML=``;for(let e of ev){let t=j.player.ownedUpgrades.has(e.id),n=document.createElement(`div`);n.className=`garage-row`,n.innerHTML=`<div><div><strong>${e.label}</strong></div><div class="garage-meta">${e.meta}</div></div>`;let r=document.createElement(`button`);r.className=`hud-btn`;let i=!!(j.player.dead||j.player.wrecked||j.player.busted);r.textContent=t?e.kind===`weapon`&&j.player.weapon===e.weaponId?`Equipped`:`Owned`:`$${e.cost}`,r.disabled=i||!t&&j.player.cash<e.cost,r.addEventListener(`click`,()=>{j.buyUpgrade(e.id).ok&&O(t?`EQUIPPED ${e.id.toUpperCase()}`:`BOUGHT ${e.id.toUpperCase()}`),_e()}),n.appendChild(r),p.appendChild(n)}}},et=e=>{let t=M?M.setCameraMode(e):e===`cockpit`?`cockpit`:`chase`;return E.cameraMode=t,o&&(o.textContent=`Cam: ${t===`cockpit`?`Cockpit`:`Chase`}`),t};E.setCameraMode=et;let tt=e=>{let t=l2.includes(e)?e:`vis`;if(E.visorPreset=t,k?.setEmSensorPreset?.(t),M?.setVisorMode?.(t),a&&(a.textContent=`Visor: ${t.toUpperCase()}`),s){s.classList.toggle(`hidden`,t===`vis`);let e=s.querySelector(`.em-scale-bar`);e&&(e.classList.remove(`preset-ir`,`preset-uv`,`preset-xray`,`preset-radio`),t!==`vis`&&e.classList.add(`preset-${t}`));let n=u[t];n&&c&&(c.textContent=n.title),n&&l&&(l.innerHTML=n.ticks.map(e=>`<span>${e}</span>`).join(``))}return M?.renderer?.domElement&&(M.renderer.domElement.style.filter=`none`),t},nt=()=>tt(l2[(l2.indexOf(E.visorPreset)+1)%l2.length]);E.setVisor=tt;function Q(){let e=j?.player;return e?.wrecked&&!e.dead&&e.crash&&!e.crash.injuries.has(`torso`)}let rt=e=>{if(!h)return;if(h.classList.toggle(`compact`,!!(e.dead||e.injured||Q())),h.classList.toggle(`fatal`,e.dead||e.injured),Q()&&(document.querySelector(`#limb-controls small`).textContent=`Replay to race again`,X(!1)),e.dead||e.injured){E.finishState=e.dead?`fatal`:`injured`,e.dead&&q(),X(!1),g.textContent=e.dead?`FATAL CRASH`:`INJURED · DNF`,_.textContent=(Math.floor(e.finishTimeS*10)/10).toFixed(1)+` s`,v.textContent=``,h.classList.remove(`hidden`);return}let t=!(!e.wrecked||e.finished),n=!(!e.busted||e.finished||t);if(E.finishState=t?`wrecked`:n?`busted`:`finished`,g&&(g.textContent=t?`BIKE TOTALED!`:n?`BUSTED!`:`FINISH #${e.finishPosition||e.position}!`),_&&(_.textContent=`$${e.cash}`),v){let r=(e.finishTimeS||e.simTimeS||0).toFixed(1),i=t?`−$120 TOW`:n?`−$100 FINE`:`+$${e.lastPrizeCash||0}`;v.innerHTML=`<div class="finish-stat"><span>Rank</span>#${e.finishPosition||e.position} / ${e.totalRacers}</div><div class="finish-stat"><span>Time</span>${r} s</div><div class="finish-stat"><span>${t||n?`Penalty`:`Prize`}</span>${i}</div><div class="finish-stat"><span>Hits / Stolen</span>${e.combatHits} / ${e.stolenWeapons||0}</div>`}h.classList.remove(`hidden`)},it=()=>(w.unlock(),E.audioMuted=w.toggleMute(),d&&(d.textContent=`Sound: ${E.audioMuted?`OFF`:`ON`}`),E.audioMuted);E.toggleAudio=it;let at=1;function ot(n,r=j?.player.bike.model??`street`){j&&he.set(j.player.bike.model,j.player.bike.damage.lost);let a=j?.player?.cash??250,o=j?.player?.ownedUpgrades?new Set(j.player.ownedUpgrades):null,s=j?.player?.weapon??`fist`;V.stop(),j?.dispose(),q(),R=!1,H=E.timing=null,E.trackId=n,E.model=r,E.finishState=null,document.querySelector(`#limb-controls small`).textContent=`Release to recover`,E.impact=null,document.body.classList.remove(`rash-down`),at=1,h?.classList.add(`hidden`),i&&(i.value=n);let c=no(n);document.getElementById(`world-credit`).hidden=!c.world,j=rv(c,{model:r,device:k?.gpu.device,bank:k?.materialBank,compute:A,onEvent(e){e.kind===`banner`?O(e.text,2.2):e.kind===`finish`?(w.playFinishFanfare(),rt(j.getHudSnapshot())):(k?.spawnEventBurst(e),e.kind===`wipeout`?(L=0,M?.addShake(.42),w.playCrash()):e.kind===`melee_hit`?(M?.addShake(.16),w.playMeleeHit(!!e.metallic)):e.kind===`wood_break`&&w.playWoodBreak())}}),j.player.bike.damage.lost=he.get(r)||0,j.player.cash=a,o&&(o.forEach(e=>j.player.ownedUpgrades.add(e)),j.player.weapon=s,j.applyUpgrades(),j.player.nitro=j.player.maxNitro),M?M.setSimulation(j):M=i2(j,{container:e}),tt(E.visorPreset),k?.reset(),k?.prepareRoad(c,j.player.s),X(!1),t.classList.remove(`show`),D=0,J.hidden=!1,_e()}let st=fi(i,{change:ot,pause(){V.stop(),j.setPaused(!0),q(),X(!1)},resume(){!document.hidden&&f.classList.contains(`hidden`)&&(j.setPaused(!1),R&&!E.finishState&&V.start())},error(e){i.value=E.trackId,O(e,3)}});ot(`pacific`),await(N=T({mode:`three-webgl`,renderer:M.renderer,onSessionChange({mode:e,stereoActive:t}){document.body.classList.toggle(`rash-stereo`,e===`stereo-preview`),t?(F===`flat`&&(P=E.cameraMode),et(`cockpit`)):et(P),F=e}})).probeSupport();let ct=document.getElementById(`xr-btn-slot`);ct&&N.mountVrButton(ct,{className:`hud-btn`}),E.webxr={getMode:()=>N.getMode(),isStereoActive:()=>N.isStereoActive(),setStereoPreview:e=>N.setStereoPreview(e),toggleVr:()=>N.toggleVr(),injectVirtualInput:e=>N.injectVirtualInput(e),getSupport:()=>N.getSupport()},N.isStereoActive()&&(document.body.classList.toggle(`rash-stereo`,N.getMode()===`stereo-preview`),et(`cockpit`));let lt=()=>{let e=hr.has(E.trackId)?[...hr.keys()]:_a,t=e[(e.indexOf(E.trackId)+1)%e.length];return st.pick(t),t};E.nextTrack=lt;let ut=()=>{w.unlock()};window.addEventListener(`keydown`,ut,{once:!0}),window.addEventListener(`mousedown`,ut,{once:!0}),window.addEventListener(`touchstart`,ut,{once:!0});let dt=e=>e&&[`SELECT`,`INPUT`,`TEXTAREA`].includes(e.tagName),ft=()=>!!(st.dialog.open||f&&!f.classList.contains(`hidden`)||h&&!h.classList.contains(`hidden`));document.querySelectorAll(`.hud-btn`).forEach(e=>{e.addEventListener(`click`,()=>e.blur())}),window.addEventListener(`blur`,q),document.addEventListener(`visibilitychange`,()=>{document.hidden?(V.stop(),q(),j.setPaused(!0)):!st.dialog.open&&f.classList.contains(`hidden`)&&(j.setPaused(!1),R&&V.start()),H=null}),window.addEventListener(`keydown`,e=>{if(!st.dialog.open&&!(e.repeat&&[`KeyG`,`KeyC`,`KeyV`,`KeyM`].includes(e.code))){if(e.code===`Escape`)f.classList.contains(`hidden`)?(X(!1),b.toggle(!1)):le();else if(!(dt(e.target)||dt(document.activeElement))&&(e.code!==`Space`&&e.code!==`Enter`||e.target?.tagName!==`BUTTON`&&document.activeElement?.tagName!==`BUTTON`)){if(e.code===`KeyG`&&!N.isStereoActive()&&(!h||h.classList.contains(`hidden`))){if(!f.classList.contains(`hidden`)){le();return}Z()}else(!ft()||Q()&&f.classList.contains(`hidden`)&&/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code))&&(e.code.startsWith(`Arrow`)&&e.preventDefault(),K.add(e.code),ln(),e.code===`Space`&&(e.preventDefault(),j?.triggerAttack()),e.code===`KeyP`&&(e.preventDefault(),e.repeat||b.toggle()),e.code===`KeyK`&&j?.triggerKick(),e.code===`KeyV`&&nt(),e.code===`KeyC`&&et(E.cameraMode===`cockpit`?`chase`:`cockpit`),e.code===`KeyM`&&it())}}}),window.addEventListener(`keyup`,e=>K.delete(e.code)),window.addEventListener(`mousedown`,e=>{e.target!==M?.renderer?.domElement||ft()||(e.button===0&&j?.triggerAttack(),e.button===2&&j?.triggerKick())}),window.addEventListener(`contextmenu`,e=>{e.target===M?.renderer?.domElement&&e.preventDefault()}),Y.addEventListener(`click`,()=>X(ce.classList.contains(`collapsed`))),ce.addEventListener(`click`,e=>{e.target.closest(`#btn-nitro, #xr-btn-slot, .ulg-touch-toggle`)&&X(!1)}),window.addEventListener(`pointerdown`,e=>{e.target.closest(`#ulg-hud`)||X(!1)}),document.getElementById(`btn-garage`)?.addEventListener(`click`,()=>{(!h||h.classList.contains(`hidden`))&&Z()}),document.getElementById(`btn-garage-close`)?.addEventListener(`click`,le),document.getElementById(`btn-nitro`)?.addEventListener(`click`,()=>{L=1.6}),document.getElementById(`btn-visor`)?.addEventListener(`click`,nt),o?.addEventListener(`click`,()=>et(E.cameraMode===`cockpit`?`chase`:`cockpit`)),d?.addEventListener(`click`,it),document.getElementById(`btn-reset`)?.addEventListener(`click`,()=>ot(E.trackId)),document.getElementById(`btn-next-track`)?.addEventListener(`click`,lt),document.getElementById(`btn-finish-replay`)?.addEventListener(`click`,()=>ot(E.trackId)),document.getElementById(`btn-finish-garage`)?.addEventListener(`click`,()=>{h?.classList.add(`hidden`),Z()});let pt=te({mode:`fps`,onSecondary:e=>{ae=e.x,oe=e.y},onMove:e=>{ie=e.x,W=e.y,e.y>0&&ln()},actions:[{label:`Punch`,onPress:()=>j?.triggerAttack()},{label:`Kick`,onPress:()=>j?.triggerKick()},{label:`Nitro`,onPress:()=>{L=1.5}},{label:`Visor`,onPress:nt},{label:`Brake`,onPress:()=>{G=!0},onRelease:()=>{G=!1}},{label:`Gas`,onPress:()=>{se=!0,ln()},onRelease:()=>{se=!1}}]});for(let e of document.querySelectorAll(`.ulg-touch-btn`))e.addEventListener(`pointerdown`,t=>e.setPointerCapture(t.pointerId));ce.querySelector(`.hud-actions`).append(document.querySelector(`.ulg-touch-toggle`)),E.triggerNitro=(e=1.4)=>{L=Math.max(L,e)},E.triggerAttack=()=>j?.triggerAttack(),E.triggerKick=()=>j?.triggerKick(),E.triggerCrashDemo=()=>j?.triggerCrashDemo(),E.selectTrack=st.pick,E.buyUpgrade=e=>j?.buyUpgrade(e),E.restartRace=()=>ot(E.trackId),E.ready=!0;let mt=performance.now()/1e3,ht=0,gt=0,en=0,tn=!1,nn=!1,rn=!1,on=!1,sn=(e,t)=>{let n=document.getElementById(e);n&&(n.style.width=`${Math.max(0,Math.min(100,t))}%`)};function cn(){pt.isVisible()||(se=G=!1);let e=pt.isVisible()?W:0,t=se||K.has(`KeyW`)||L>0?1:Math.max(0,e,z.moveY||0,B.throttle||0),n=G||K.has(`KeyS`)?1:Math.max(0,-e,-z.moveY||0,B.brake||0),r=(pt.isVisible()?ie:0)+(z.moveX||0)+(B.steer||0),i=Math.min(1,Math.max(0,(Math.abs(r)-.04)/.96)),a=Math.sign(r)*i*(.78+.22*i);K.has(`KeyA`)&&--a,K.has(`KeyD`)&&(a+=1),a=Math.max(-1,Math.min(1,a));let o=K.has(`ShiftLeft`)||K.has(`ShiftRight`)||L>0||!!(z.gripRight||B.boost),s=Math.min(1,Math.max(-1,ae+(B.leanX||0)+(z.turnAxis||0)+Number(K.has(`ArrowRight`))-Number(K.has(`ArrowLeft`)))),c=Math.min(1,Math.max(-1,oe+(B.leanY||0)+(z.rightY||0)+Number(K.has(`ArrowUp`))-Number(K.has(`ArrowDown`)))),l=U&&(B.index!==void 0||pt.isVisible()||z.activeSources>0)&&!K.has(`KeyA`)&&!K.has(`KeyD`);return{throttle:t,brake:n,steer:a,countersteer:l,leanX:s,leanY:c,nitro:o,airTempK:k?.getAirTempK()}}function ln(){if(!j||R||st.dialog.open||document.hidden||!f.classList.contains(`hidden`))return;let{throttle:e,nitro:t}=cn();if(e||t||j.player.crash){if(!j.player.crash&&ne){let e=j.track.world?Math.min(22,Math.sqrt(3.4/Math.max(.01,...j.track.samples.slice(9,31).map(e=>Math.abs(e.curvature))))):25;ac([j.player],e);for(let t of[...j.rivals,j.cop])ac([t],j.track.world?Math.min(e,j.track.world.advisory(t.s)):e)}R=!0,J.hidden=!0,V.start()}}M.renderer.setAnimationLoop(()=>{let e=performance.now()/1e3,i=e-mt,a=Math.min(.05,Math.max(.001,i));mt=e,st.dialog.open||function(){let e=B;if(B=function(){try{return hc(navigator.getGamepads?.()||[])}catch{}}()||{},E.gamepad!==B.index&&(E.gamepad=B.index,document.body.classList.toggle(`rash-gamepad`,B.index!==void 0)),B.index===void 0||document.hidden)return;let t=t=>B[t]&&!e[t];if(f.classList.contains(`hidden`))E.finishState?t(`strike`)?ot(E.trackId):t(`view`)&&E.finishState===`finished`&&lt():!N.isStereoActive()&&t(`menu`)?Z():(t(`strike`)&&j.triggerAttack(),t(`kick`)&&j.triggerKick(),t(`visor`)&&nt(),t(`view`)&&!N.isStereoActive()&&o.click());else if(t(`menu`)||t(`kick`))le();else if(t(`strike`))pe.disabled?le():pe.click();else if(t(`previous`)||t(`next`)){let e=Object.keys(rs);ge(e[(e.indexOf(me)+e.length+(t(`next`)?1:-1))%e.length])}}();let s=!!(st.dialog.open||f&&!f.classList.contains(`hidden`));D>0&&(D-=a)<=0&&t?.classList.remove(`show`),z=N.pollInput(a),!s&&!E.finishState&&(z.fire&&!tn&&j?.triggerAttack(),z.altFire&&!nn&&j?.triggerKick()),z.buttonA&&!rn&&!s&&(E.finishState?ot(E.trackId):N.isStereoActive()||o.click()),z.buttonB&&!on&&nt(),tn=!!z.fire,nn=!!z.altFire,rn=!!z.buttonA,on=!!z.buttonB,ln();let c=cn(),{steer:l,countersteer:u}=c;if(!s&&!document.hidden&&!st.dialog.open&&Q()&&j.player.crash.settled&&ca(j.player.crash,c)&&V.start(),R&&!s&&k?.prepareRoad(j.track,j.player.s),A?.stats.active&&!s&&!document.hidden&&N.getMode()===`flat`){let e=A.sample(i*1e3,V.stats.lagMs),t=Math.min(window.devicePixelRatio||1,2)*e;Math.abs(M.renderer.getPixelRatio()-t)>.005&&(M.renderer.setPixelRatio(t),k?.setScale(e))}let d=M.render(a,{xrMode:N.getMode(),ipdM:N.ipdM});s||k?.updateAndRender({dtS:a,...d}),ue();let{gear:p,rpmPct:m,rpm:h}=oc(j.player.bike);p!==at&&(p>at&&w.playGearShift(),at=p);let g=!!(j.player.dead||j.player.finished||j.player.busted||j.player.wrecked),_=g||s;w.update({speedMs:_?0:Math.hypot(j.player.speedMs,j.player.lateralVel),gear:p,rpmPct:_?0:m,rpm:_?0:h,nitroActive:!_&&!!j.player.nitroActive,wipeout:!_&&j.player.wipeoutTimer>0,copDistM:_?999:Math.abs(j.cop.s-j.player.s),dtS:a}),g&&(!E.finishState||j.player.dead&&E.finishState!==`fatal`)&&rt(j.getHudSnapshot());let v=j.player;document.body.classList.toggle(`rash-down`,!(!v.crash||g&&!Q()));let T=Math.cos(v.bike.heading)<0?-1:1,O=j.traffic.some(e=>T*e.speedMs<0&&e.wreckTimer<=0&&T*(e.s-v.s)>0&&T*(e.s-v.s)<T*(v.speedMs-e.speedMs)*1.25&&Math.abs(e.lateral-v.lateral)<2.15),P=v.crash?v.crash.injuries.size?`Fractures · `+v.crash.injuries.size:`Rider down`:O?`Oncoming traffic`:v.yAir>.25?`Airborne`:v.hasPuddle&&v.speedMs>18?`Wet road · Low grip`:v.surfaceMatKey===`SiO2`?`Off road · `+Math.round(Math.abs(v.lateral))+` m from center`:T<0?`Toward the start`:``;if(C.classList.toggle(`hidden`,!P||g),C.classList.toggle(`danger`,O||v.wipeoutTimer>0),C.textContent!==P&&(C.textContent=P),b.paint(j,e),S&&E.frames%2==0){let e=x.width,t=x.height,n=v.s-(T>0?30:260),r=e=>t*(1-(30+T*(e-v.s))/290),i=Math.max(ha+2.2,Math.abs(v.lateral)),a=t=>e*(.5+t/i*T*.42);S.clearRect(0,0,e,t),S.fillStyle=`#1f2531`,S.fillRect(a(-ha),0,a(ha)-a(-ha),t),S.strokeStyle=`rgba(245, 158, 11, 0.55)`,S.setLineDash([5,5]),S.beginPath(),S.moveTo(e*.5,0),S.lineTo(e*.5,t),S.stroke(),S.setLineDash([]),S.fillStyle=`rgba(56, 189, 248, 0.48)`;for(let e of j.track.puddles){if(e.sEnd<n||e.sStart>n+290)continue;let t=r(e.sEnd),i=r(e.sStart);S.fillRect(a(e.laneOffset-e.halfWidth),t,Math.max(4,e.halfWidth*3.8),Math.max(4,i-t))}S.fillStyle=`#94a3b8`;for(let e of j.traffic)e.wreckTimer>0||e.s<n||e.s>n+290||S.fillRect(a(e.lateral)-2.5,r(e.s)-4,5,8);S.fillStyle=`#f87171`;for(let e of j.rivals)e.dead||e.wrecked||e.s<n||e.s>n+290||(S.beginPath(),S.arc(a(e.lateral),r(e.s),3,0,Math.PI*2),S.fill());!j.cop.crash&&j.cop.s>=n&&j.cop.s<=n+290&&(S.fillStyle=Math.sin(j.cop.strobePhase)>0?`#ef4444`:`#3b82f6`,S.beginPath(),S.arc(a(j.cop.lateral),r(j.cop.s),3.6,0,Math.PI*2),S.fill());let o=a(j.player.lateral),s=r(j.player.s);S.fillStyle=`#fbbf24`,S.beginPath(),S.save(),S.translate(o,s),S.rotate(v.bike.heading+(T<0?Math.PI:0)),S.moveTo(0,-5),S.lineTo(-4,4),S.lineTo(4,4),S.closePath(),S.fill(),S.restore()}if(y&&E.frames%2==0&&M?.projectToScreen){if(N.getMode()===`stereo-preview`)y.innerHTML=``;else{let e=``,t=[...j.rivals,{...j.cop,isCop:!0,weapon:`fist`}],n=[];for(let r of t.sort((e,t)=>e.s-t.s)){let t=T*(r.s-j.player.s);if(t<3||t>32)continue;let i=lo(j.track,r.s,r.lateral),a=M.projectToScreen([i.x,i.y+2.05,i.z]);if(!a||a.x<58||a.x>window.innerWidth-58||a.y<100||a.y>window.innerHeight-112||n.some(e=>Math.abs(e.x-a.x)<105&&Math.abs(e.y-a.y)<21))continue;n.push(a);let o=r.dead?` · DNF`:r.wrecked?` · OUT`:r.crash?` · DOWN`:r.weapon&&r.weapon!==`fist`?` [${r.weapon.toUpperCase()}]`:``;e+=`<div class="rash-tag${r.isCop?` cop`:``}" style="left:${a.x.toFixed(1)}px;top:${a.y.toFixed(1)}px">${u2(r.name)}${u2(o)}</div>`}y.innerHTML=e}}if(!R||s||g||v.crash||document.hidden||i>.25)H=E.timing=null;else{let t=j.raceTime;H??={now:e,t,last:t,s:v.bike.path||0,poses:0},t!==H.last&&H.poses++,H.last=t;let n=e-H.now;n>=1&&(E.timing={ratio:(t-H.t)/n,posesPerSecond:H.poses/n,roadMph:2.23694*Math.max(0,(v.bike.path||0)-H.s)/n},H={now:e,t,last:t,s:v.bike.path||0,poses:0})}E.debris=j.debris.length,E.raceTime=j.raceTime,E.frames+=1,ht+=i,gt+=1;let F=v.bike;if(E.motorcycle={s:v.s,forward:v.speedMs,path:F.path,input:l,countersteer:u,lateralVelocity:v.lateralVel,yawRate:F.yawRate,solver:j.solver,error:F.solverError,contacts:F.contactCount,lateral:v.lateral,sideslip:v.lateralVel*Math.cos(F.heading)-v.speedMs*Math.sin(F.heading),rpm:h,gear:p,torqueNm:F.torque,heading:F.heading,steer:F.steer,pitch:v.pitchRad,leanX:F.leanX,leanY:F.leanY,roll:v.rollRad,front:{...F.front},rear:{...F.rear},damage:{...F.damage}},e-en>=.12){en=e,ht>0&&(E.fps=Math.round(gt/ht),ht=0,gt=0);let t=j.getHudSnapshot(),i=k?.getTelemetry?.()||null;E.otherRiders=[...j.rivals,j.cop].map(e=>({id:e.id,name:e.name,s:e.s,lateral:e.lateral,speed:e.speedMs,dead:e.dead,out:e.wrecked,crash:e.crash?{steps:e.crash.steps,backend:e.crash.backend,trauma:e.crash.trauma,strikes:[...e.crash.riderHits],broken:[...e.crash.injuries],error:e.crash.error,settled:!!e.crash.settled,parts:e.crash.parts.length,response:e.crash.response?.kind,motors:e.crash.activation||0}:null}));let a=v.crash;E.impact=a?{backend:a.backend,error:a.error,steps:a.steps,bodies:a.parts.length,response:a.response?.kind,motors:a.activation||0,voluntary:a.voluntary||0,limbs:a.command,dead:v.dead,trauma:a.trauma,detached:[...a.separations],vehicles:[...a.hitCars],riderHits:[...a.riderHits],settled:!!a.settled,broken:a.links.filter(e=>e.broken).map(e=>e.b.name),injuries:Array.from(a.injuries),wounds:[...a.wounds],shellM:a.mpm?.shell?.peak,fleshM:a.mpm?.tissue?.peak,particles:a.mpm?.count,droplets:a.drops?.length,frame:a.poses.frame.pos.toArray(),torso:a.poses.torso.pos.toArray()}:null,E.speedMph=t.speedMph,E.position=t.position,E.distanceM=t.distanceM,E.cash=t.cash,E.weapon=t.weapon,E.combatHits=t.combatHits,E.wipeouts=t.wipeouts,E.physicsTelemetry=i,k?.gpu&&(E.uncapturedErrors=k.gpu.uncapturedErrors),document.getElementById(`dash-pos`).textContent=t.dead?`DNF`:`${t.position} / ${t.totalRacers}`;let o=Math.floor((t.finishTimeS||t.simTimeS)*10)/10;document.getElementById(`dash-time`).textContent=Math.floor(o/60)+`:`+(o%60).toFixed(1).padStart(4,`0`),document.getElementById(`dash-dist`).textContent=t.distanceRemainMi.toFixed(2)+` mi left`,document.getElementById(`dash-road`).textContent=v.yAir>.01?`Air`:v.hasPuddle?`Wet`:t.surfaceMatKey===`SiO2`?`Gravel`:`Asphalt`,sn(`dash-progress`,100*(t.distanceM-36)/(j.track.lengthM-42)),document.getElementById(`dash-mph`).textContent=String(t.speedMph),document.getElementById(`dash-gear`).textContent=`Gear ${t.gear} · Nitro ${t.nitroPct}%`,document.getElementById(`dash-weapon`).textContent=t.weaponLabel,document.getElementById(`dash-cash`).textContent=`$${t.cash}`,sn(`dash-rpm-fill`,t.rpmPct),sn(`dash-nitro-fill`,t.nitroPct);let s=v.bike.damage,c=v.fractures?.size?`Fracture`:s.fork>.1?`Bent fork`:s.frame>.1?`Bent frame`:s.lost?`Parts lost`:v.braking?`Braking`:v.yAir>0?`Airborne`:F.ready&&F.front.load<1?`Front up`:F.driveSlip>.18?`Wheelspin`:Math.hypot(v.speedMs,v.lateralVel)<.1?`Ready`:`Running`;if(document.getElementById(`bike-state`).textContent=c,document.getElementById(`rival-name`).textContent=t.focusedRival?.visible?t.focusedRival.name:t.retirements?t.retirements+` out`:`Clear`,n&&(n.textContent=`${t.surfaceMatKey} · μ=${t.frictionCoeff.toFixed(2)} · Tire ${t.tireTempK.toFixed(0)} K`),r){let e=i?.mpm?.activeCount||i?.activeEstimate||0,n=i?.mpm?.moltenCount||0,a=Math.max(i?.fvm?.peakTempK||293,i?.fvm?.maxTempK||293);r.textContent=(E.compute?.active?`PeerCompute · ${E.compute.workers.length} workers · ${E.compute.ms.toFixed(1)} ms
`:`Local loop
`)+`Engine ${h} rpm · ${F.torque.toFixed(0)} Nm
F/R load ${F.front.load.toFixed(0)} / ${F.rear.load.toFixed(0)} N
MPM: ${e} pts (${n} molten)
Hits: ${t.combatHits} · Wipeouts: ${t.wipeouts}
FVM Peak: ${a.toFixed(0)} K
Display ${E.fps} fps · ${E.webgpuReady?`WebGPU`:`CPU`}`+(E.timing?`
Physics ${Math.round(E.timing.ratio*100)}% · ${Math.round(E.timing.posesPerSecond)} updates/s
Road average ${E.timing.roadMph.toFixed(1)} mph`:``)}}});let dn=!1,fn=()=>{dn||(dn=!0,clearTimeout(de),M?.renderer?.setAnimationLoop?.(null),N?.dispose?.(),V.stop(),j?.dispose(),A?.dispose(),k?.dispose?.(),M?.dispose?.(),pt.dispose(),w?.dispose?.())};window.addEventListener(`pagehide`,fn),window.addEventListener(`beforeunload`,fn)})();