// Three.js PBR 3D Renderer for ULG-Rash (`src/roadrash/roadRenderer.js`).
//
// Renders:
//   - Rolling spline highway mesh with procedural canvas Sobel-normal asphalt, yellow center dashes & white lane lines
//   - Biome flanks (Pacific ocean cliffs & palms, Sierra desert red-rock & cacti, Redwood forest giants)
//   - Wet H2O puddles, destructible wooden roadside fences (C10H14O5), concrete jersey barriers (Ca3SiO5), signs & finish gantry
//   - Multi-part PBR motorcycles (frame, tank, twin forks, spoked spinning wheels, exhausts, headlights/taillights)
//     with leaning articulated riders + animated punch/swing/kick limbs + glowing weapon models
//   - Oncoming & same-lane sedans/vans + Police motorcycle with flashing red/blue strobe lights
//   - Classic Road Rash chase camera with speed FOV widening, lean banking & impact screen shake!

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ROAD_HALF_WIDTH_M,
  ROAD_SHOULDER_M,
  sampleTrackAt
} from './roadTrack.js';

function makeRoadTextures() {
  const w = 512, h = 512;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  // Basalt asphalt base
  ctx.fillStyle = '#2c2f36';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 6000; i += 1) {
    const g = 34 + ((i * 37) & 31);
    ctx.fillStyle = `rgb(${g},${g + 1},${g + 3})`;
    ctx.fillRect((i * 73) % w, (i * 139) % h, 2, 2);
  }
  // Subtle tire wear tracks
  ctx.fillStyle = 'rgba(18, 20, 24, 0.35)';
  ctx.fillRect(96, 0, 48, h);
  ctx.fillRect(190, 0, 48, h);
  ctx.fillRect(280, 0, 48, h);
  ctx.fillRect(374, 0, 48, h);
  // White edge shoulder lines
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(18, 0, 10, h);
  ctx.fillRect(w - 28, 0, 10, h);
  // Classic Road Rash solid double yellow center lines (clean highway readability)
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(w / 2 - 11, 0, 6, h);
  ctx.fillRect(w / 2 + 5, 0, 6, h);
  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  // Sobel normal map from asphalt grain
  const img = ctx.getImageData(0, 0, w, h).data;
  const lum = new Float32Array(w * h);
  for (let i = 0; i < w * h; i += 1) {
    const o = i * 4;
    lum[i] = (img[o] * 0.299 + img[o + 1] * 0.587 + img[o + 2] * 0.114) / 255;
  }
  const nd = new Uint8Array(w * h * 4);
  const smp = (x, y) => lum[((y + h) % h) * w + ((x + w) % w)];
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const gx = (smp(x + 1, y) - smp(x - 1, y)) * 2.2;
      const gy = (smp(x, y + 1) - smp(x, y - 1)) * 2.2;
      let nx = -gx, ny = gy, nz = 1;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const o = (y * w + x) * 4;
      nd[o] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      nd[o + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      nd[o + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      nd[o + 3] = 255;
    }
  }
  const normalMap = new THREE.DataTexture(nd, w, h, THREE.RGBAFormat);
  normalMap.wrapS = THREE.ClampToEdgeWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.needsUpdate = true;
  return { map, normalMap };
}

let _sharedBeamTex = null;
function getHeadlightBeamTex() {
  if (_sharedBeamTex) return _sharedBeamTex;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(32, 128, 32, 0);
  g.addColorStop(0.0, 'rgba(255, 244, 196, 0.34)');
  g.addColorStop(0.55, 'rgba(255, 232, 165, 0.14)');
  g.addColorStop(1.0, 'rgba(255, 232, 165, 0.0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(26, 128);
  ctx.lineTo(38, 128);
  ctx.lineTo(62, 0);
  ctx.lineTo(2, 0);
  ctx.closePath();
  ctx.fill();
  _sharedBeamTex = new THREE.CanvasTexture(c);
  _sharedBeamTex.colorSpace = THREE.SRGBColorSpace;
  return _sharedBeamTex;
}

function buildMotorcycleRig(primaryColor, isCop = false) {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const frameMat = new THREE.MeshStandardMaterial({ color: primaryColor, metalness: 0.72, roughness: 0.28 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xb8c0cc, metalness: 0.88, roughness: 0.22 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x16181c, metalness: 0.05, roughness: 0.90 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: isCop ? 0x1d4ed8 : 0x1f242d, metalness: 0.12, roughness: 0.62 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: isCop ? 0xf8fafc : primaryColor, metalness: 0.55, roughness: 0.22 });

  const wheelGeo = new THREE.TorusGeometry(0.32, 0.10, 10, 18);
  const rimGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.18, 10);
  const spokeGeo = new THREE.BoxGeometry(0.04, 0.56, 0.04);
  const buildWheel = (zPos) => {
    const wg = new THREE.Group();
    wg.position.set(0, 0.34, zPos);
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.rotation.y = Math.PI * 0.5;
    const hub = new THREE.Mesh(rimGeo, steelMat);
    hub.rotation.z = Math.PI * 0.5;
    wg.add(tire, hub);
    for (let i = 0; i < 3; i += 1) {
      const sp = new THREE.Mesh(spokeGeo, steelMat);
      sp.rotation.x = (i / 3) * Math.PI;
      wg.add(sp);
    }
    return wg;
  };
  const fWheel = buildWheel(-0.78);
  const rWheel = buildWheel(0.74);
  bodyTilt.add(fWheel, rWheel);

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 1.38), frameMat);
  chassis.position.set(0, 0.64, 0.02);
  const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.62), frameMat);
  fairing.position.set(0, 0.88, -0.45);
  fairing.rotation.x = 0.25;
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.12, transparent: true, opacity: 0.72 });
  const windscreen = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.26, 0.06), glassMat);
  windscreen.position.set(0, 1.15, -0.58);
  windscreen.rotation.x = -0.55;
  const forkGeo = new THREE.CylinderGeometry(0.032, 0.028, 0.68, 8);
  const forkL = new THREE.Mesh(forkGeo, steelMat);
  forkL.position.set(-0.18, 0.66, -0.66);
  forkL.rotation.x = 0.34;
  const forkR = forkL.clone();
  forkR.position.x = 0.18;
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.78, 8), steelMat);
  bar.rotation.z = Math.PI * 0.5;
  bar.position.set(0, 1.02, -0.46);
  const gripGeo = new THREE.CylinderGeometry(0.034, 0.034, 0.14, 8);
  const gripL = new THREE.Mesh(gripGeo, tireMat);
  gripL.rotation.z = Math.PI * 0.5;
  gripL.position.set(-0.36, 1.02, -0.46);
  const gripR = gripL.clone();
  gripR.position.x = 0.36;
  const headLens = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.13, 0.06),
    new THREE.MeshBasicMaterial({ color: 0xfff4cc })
  );
  headLens.position.set(0, 0.88, -0.77);
  const beamCone = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 6.8),
    new THREE.MeshBasicMaterial({ map: getHeadlightBeamTex(), transparent: true, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  beamCone.rotation.x = -Math.PI * 0.5;
  beamCone.position.set(0, 0.05, -4.3);
  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.26, 0.66), frameMat);
  tank.position.set(0, 0.92, -0.05);
  const exL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.85, 8), steelMat);
  exL.rotation.x = Math.PI * 0.5 + 0.12;
  exL.position.set(-0.28, 0.45, 0.58);
  const exR = exL.clone();
  exR.position.x = 0.28;
  const tailLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.11, 0.08),
    new THREE.MeshBasicMaterial({ color: 0xff2211 })
  );
  tailLight.position.set(0, 0.78, 0.82);
  const nitroFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.95, 8),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 })
  );
  nitroFlame.rotation.x = Math.PI * 0.5;
  nitroFlame.position.set(0, 0.46, 1.42);
  nitroFlame.visible = false;
  bodyTilt.add(chassis, fairing, windscreen, forkL, forkR, bar, gripL, gripR, headLens, beamCone, tank, exL, exR, tailLight, nitroFlame);

  // Articulated rider
  const rider = new THREE.Group();
  rider.position.set(0, 0.94, 0.18);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.58, 0.30), leatherMat);
  torso.position.set(0, 0.28, 0);
  torso.rotation.x = 0.38;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), helmetMat);
  head.position.set(0, 0.68, -0.14);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.58), leatherMat);
  armL.position.set(-0.28, 0.36, -0.26);
  const armR = armL.clone();
  armR.position.x = 0.28;
  const weaponBarMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.85, roughness: 0.25 });
  const weaponBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.72), weaponBarMat);
  weaponBar.position.set(0, 0, -0.35);
  weaponBar.visible = false;
  armR.add(weaponBar);
  rider.add(torso, head, armL, armR);
  bodyTilt.add(rider);

  let strobeL = null, strobeR = null;
  if (isCop) {
    strobeL = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff2222 }));
    strobeL.position.set(-0.24, 1.24, -0.58);
    strobeR = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0x2266ff }));
    strobeR.position.set(0.24, 1.24, -0.58);
    bodyTilt.add(strobeL, strobeR);
  }

  return { root, bodyTilt, fWheel, rWheel, rider, armL, armR, weaponBar, weaponBarMat, nitroFlame, strobeL, strobeR };
}

function buildTrafficMesh(car) {
  const g = new THREE.Group();
  const isVan = car.kind === 'van';
  const bodyMat = new THREE.MeshStandardMaterial({ color: car.color, metalness: 0.52, roughness: 0.34 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9, roughness: 0.12 });
  const h = isVan ? 1.85 : 1.32;
  const l = isVan ? 4.8 : 4.2;
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.92, h * 0.56, l), bodyMat);
  base.position.y = h * 0.42;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.74, h * 0.44, isVan ? l * 0.88 : l * 0.54), glassMat);
  cab.position.set(0, h * 0.82, isVan ? 0 : 0.15);
  const hlMat = new THREE.MeshBasicMaterial({ color: car.oncoming ? 0xfff3b0 : 0xef4444 });
  const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.1), hlMat);
  hlL.position.set(-0.62, 0.65, car.oncoming ? l * 0.5 : -l * 0.5);
  const hlR = hlL.clone(); hlR.position.x = 0.62;
  g.add(base, cab, hlL, hlR);
  return g;
}

export function createRoadRashRenderer(sim, { container = document.body } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const track = sim.track;
  scene.background = new THREE.Color(track.skyHorizon);
  scene.fog = new THREE.FogExp2(track.fogHex, 0.0022);

  // Procedural gradient sky dome + glowing solar disk
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 4; skyCanvas.height = 128;
  const sctx = skyCanvas.getContext('2d');
  const sg = sctx.createLinearGradient(0, 0, 0, 128);
  sg.addColorStop(0.0, `#${track.skyTop.toString(16).padStart(6, '0')}`);
  sg.addColorStop(0.48, `#${track.skyHorizon.toString(16).padStart(6, '0')}`);
  sg.addColorStop(0.62, '#fde68a');
  sg.addColorStop(1.0, `#${track.groundHex.toString(16).padStart(6, '0')}`);
  sctx.fillStyle = sg;
  sctx.fillRect(0, 0, 4, 128);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(420, 20, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false })
  );
  scene.add(skyDome);

  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.06).texture;
    scene.environmentIntensity = 0.68;
    pmrem.dispose();
  } catch {}

  const hemi = new THREE.HemisphereLight(track.skyTop, track.groundHex, 1.05);
  const sun = new THREE.DirectionalLight(track.sunHex, 1.9);
  sun.position.set(45, 72, -35);
  scene.add(hemi, sun);

  const copLight = new THREE.PointLight(0xff2222, 0, 26, 0.8);
  scene.add(copLight);

  const camera = new THREE.PerspectiveCamera(66, window.innerWidth / Math.max(1, window.innerHeight), 0.2, 480);

  const roadTex = makeRoadTextures();
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex.map,
    normalMap: roadTex.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughness: 0.78,
    metalness: 0.05
  });
  const groundMat = new THREE.MeshStandardMaterial({ color: track.groundHex, roughness: 0.96, metalness: 0.0 });
  const cliffMat = new THREE.MeshStandardMaterial({ color: track.cliffHex, roughness: 0.92, metalness: 0.0 });
  const puddleMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.85, roughness: 0.08, transparent: true, opacity: 0.58 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.88 });
  const barrierMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.86 });
  const signMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45, metalness: 0.2 });

  // Build rolling ribbon highway + biome terrain flanks
  const trackGroup = new THREE.Group();
  const roadPos = [], roadUv = [], roadIdx = [];
  const flPos = [], flIdx = [];
  const halfFull = ROAD_HALF_WIDTH_M + ROAD_SHOULDER_M;
  const nS = track.samples.length;
  for (let i = 0; i < nS; i += 1) {
    const smp = track.samples[i];
    const rx = Math.cos(smp.yaw), rz = Math.sin(smp.yaw);
    roadPos.push(smp.x - rx * halfFull, smp.y, smp.z - rz * halfFull);
    roadPos.push(smp.x + rx * halfFull, smp.y, smp.z + rz * halfFull);
    const v = smp.s * 0.085;
    roadUv.push(0, v, 1, v);

    flPos.push(smp.x - rx * 145, smp.y - 0.6, smp.z - rz * 145);
    flPos.push(smp.x - rx * halfFull, smp.y - 0.08, smp.z - rz * halfFull);
    flPos.push(smp.x + rx * halfFull, smp.y - 0.08, smp.z + rz * halfFull);
    flPos.push(smp.x + rx * 145, smp.y - 0.6, smp.z + rz * 145);
    if (i < nS - 1) {
      const a = i * 2;
      roadIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      const b = i * 4;
      flIdx.push(b, b + 1, b + 4, b + 1, b + 5, b + 4);
      flIdx.push(b + 2, b + 3, b + 6, b + 3, b + 7, b + 6);
    }
  }
  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadPos, 3));
  roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUv, 2));
  roadGeo.setIndex(roadIdx);
  roadGeo.computeVertexNormals();
  trackGroup.add(new THREE.Mesh(roadGeo, roadMat));

  const flGeo = new THREE.BufferGeometry();
  flGeo.setAttribute('position', new THREE.Float32BufferAttribute(flPos, 3));
  flGeo.setIndex(flIdx);
  flGeo.computeVertexNormals();
  trackGroup.add(new THREE.Mesh(flGeo, groundMat));

  if (track.hasOcean) {
    const ocean = new THREE.Mesh(
      new THREE.PlaneGeometry(4000, 9000),
      new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.14, metalness: 0.55 })
    );
    ocean.rotation.x = -Math.PI * 0.5;
    ocean.position.set(-2060, -14, -2200);
    trackGroup.add(ocean);
  }

  // Wet H2O puddles on asphalt
  for (const p of track.puddles) {
    const mid = sampleTrackAt(track, (p.sStart + p.sEnd) * 0.5, p.laneOffset);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(p.halfWidth * 2, p.sEnd - p.sStart), puddleMat);
    mesh.rotation.x = -Math.PI * 0.5;
    mesh.rotation.z = -mid.yaw;
    mesh.position.set(mid.x, mid.y + 0.04, mid.z);
    trackGroup.add(mesh);
  }

  // Roadside biome trees/cliffs
  const trunkGeo = new THREE.CylinderGeometry(0.35, 0.55, track.treeKind === 'redwood' ? 18 : 8, 6);
  const crownGeo = new THREE.ConeGeometry(track.treeKind === 'redwood' ? 3.2 : 2.6, track.treeKind === 'redwood' ? 14 : 4, 7);
  const trunkMat = new THREE.MeshStandardMaterial({ color: track.treeKind === 'cactus' ? 0x2f855a : 0x5c3a21, roughness: 0.92 });
  const crownMat = new THREE.MeshStandardMaterial({ color: track.treeKind === 'redwood' ? 0x14532d : 0x2f6b2e, roughness: 0.85 });
  for (let s = 30; s < track.lengthM; s += 38) {
    const smpR = sampleTrackAt(track, s, ROAD_HALF_WIDTH_M + 10 + (s % 19));
    const tR = new THREE.Group();
    const trk = new THREE.Mesh(trunkGeo, trunkMat);
    trk.position.y = track.treeKind === 'redwood' ? 9 : 4;
    tR.add(trk);
    if (track.treeKind !== 'cactus') {
      const crn = new THREE.Mesh(crownGeo, crownMat);
      crn.position.y = track.treeKind === 'redwood' ? 19 : 8.5;
      tR.add(crn);
    }
    tR.position.set(smpR.x, smpR.y - 0.2, smpR.z);
    trackGroup.add(tR);

    if (!track.hasOcean) {
      const smpL = sampleTrackAt(track, s + 12, -(ROAD_HALF_WIDTH_M + 12 + (s % 17)));
      const tL = tR.clone();
      tL.position.set(smpL.x, smpL.y - 0.2, smpL.z);
      trackGroup.add(tL);
    } else if (s % 76 === 30) {
      const cr = sampleTrackAt(track, s, ROAD_HALF_WIDTH_M + 18);
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(6.5, 0), cliffMat);
      rock.position.set(cr.x, cr.y + 3, cr.z);
      trackGroup.add(rock);
    }
  }

  // Procedural highway billboards & mile markers
  const billboardTextures = [];
  const billboardLabels = [
    track.id === 'sierra' ? 'SIERRA PASS' : (track.id === 'redwood' ? 'REDWOOD 101' : 'PACIFIC HWY 1'),
    'NEXT FUEL 2 MI',
    'CURVE AHEAD',
    'ULG2 EXPRESSWAY',
    'SPEED LIMIT 55'
  ];
  const makeBillboardTex = (text, sub) => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 224;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0f3d2e';
    ctx.fillRect(0, 0, 512, 224);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, 484, 196);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 46px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 94);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 28px ui-monospace, monospace';
    ctx.fillText(sub, 256, 156);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    billboardTextures.push(t);
    return t;
  };
  const bPostGeo = new THREE.BoxGeometry(0.32, 6.2, 0.32);
  const bBoardGeo = new THREE.BoxGeometry(7.2, 3.1, 0.28);
  for (let s = 180; s < track.lengthM - 160; s += 360) {
    const side = ((s / 360) | 0) % 2 === 0 ? 1 : -1;
    const tr = sampleTrackAt(track, s, side * (ROAD_HALF_WIDTH_M + 4.8));
    const idxB = Math.floor(s / 360);
    const milesLeft = Math.max(0.2, (track.lengthM - s) / 1609.344).toFixed(1);
    const bTex = makeBillboardTex(billboardLabels[idxB % billboardLabels.length], `FINISH ${milesLeft} MI`);
    const bg = new THREE.Group();
    const bl = new THREE.Mesh(bPostGeo, woodMat); bl.position.set(-2.6, 3.1, 0);
    const br = new THREE.Mesh(bPostGeo, woodMat); br.position.set(2.6, 3.1, 0);
    const faceMat = new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.45, metalness: 0.1 });
    const board = new THREE.Mesh(bBoardGeo, [woodMat, woodMat, woodMat, woodMat, faceMat, faceMat]);
    board.position.set(0, 5.4, 0);
    bg.add(bl, br, board);
    bg.position.set(tr.x, tr.y, tr.z);
    bg.rotation.y = -tr.yaw;
    trackGroup.add(bg);
  }

  // Finish gantry arch
  const fin = sampleTrackAt(track, track.lengthM - 6, 0);
  const gantry = new THREE.Group();
  const postGeo = new THREE.BoxGeometry(1.1, 9, 1.1);
  const pL = new THREE.Mesh(postGeo, signMat); pL.position.set(-ROAD_HALF_WIDTH_M - 1, 4.5, 0);
  const pR = pL.clone(); pR.position.x = ROAD_HALF_WIDTH_M + 1;
  const bar = new THREE.Mesh(new THREE.BoxGeometry(ROAD_HALF_WIDTH_M * 2 + 3, 1.8, 0.9), signMat);
  bar.position.set(0, 8.6, 0);
  gantry.add(pL, pR, bar);
  gantry.position.set(fin.centerX, fin.y, fin.centerZ);
  gantry.rotation.y = -fin.yaw;
  trackGroup.add(gantry);

  scene.add(trackGroup);

  // Destructible roadside props (wooden fences, barriers, curve signs)
  const propMeshes = new Map();
  for (const p of track.props) {
    const tr = sampleTrackAt(track, p.s, p.lateral);
    let mesh;
    if (p.kind === 'fence') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.25, 3.6), woodMat);
      mesh.position.set(tr.x, tr.y + 0.62, tr.z);
    } else if (p.kind === 'barrier') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.05, 4.2), barrierMat);
      mesh.position.set(tr.x, tr.y + 0.52, tr.z);
    } else {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.2, 0.25), signMat);
      mesh.position.set(tr.x, tr.y + 1.4, tr.z);
    }
    mesh.rotation.y = -tr.yaw;
    scene.add(mesh);
    propMeshes.set(p.id, mesh);
  }

  // Bikes & traffic
  const playerRig = buildMotorcycleRig(0xf59e0b, false);
  scene.add(playerRig.root);
  const copRig = buildMotorcycleRig(0x1e293b, true);
  scene.add(copRig.root);
  const rivalRigs = sim.rivals.map((r) => {
    const rig = buildMotorcycleRig(r.color, false);
    scene.add(rig.root);
    return rig;
  });
  const trafficMeshes = sim.traffic.map((car) => {
    const m = buildTrafficMesh(car);
    scene.add(m);
    return m;
  });

  let shakeMag = 0;
  const addShake = (amp) => { shakeMag = Math.min(0.65, Math.max(shakeMag, amp)); };

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', resize);

  function syncRig(rig, entity, trackRef, extraPitch = 0, weaponKey = 'fist') {
    const tr = sampleTrackAt(trackRef, entity.s, entity.lateral);
    rig.root.position.set(tr.x, tr.y + (entity.yAir || 0), tr.z);
    rig.root.rotation.order = 'YXZ';
    rig.root.rotation.y = -tr.yaw;
    rig.root.rotation.x = tr.pitch + extraPitch;
    rig.bodyTilt.rotation.z = entity.rollRad || 0;
    rig.fWheel.rotation.x = entity.wheelAngle || 0;
    rig.rWheel.rotation.x = entity.wheelAngle || 0;
    rig.nitroFlame.visible = Boolean(entity.nitroActive);
    const hasWeapon = weaponKey && weaponKey !== 'fist';
    rig.weaponBar.visible = hasWeapon;
    if (hasWeapon && rig.weaponBarMat) {
      if (weaponKey === 'club') {
        rig.weaponBarMat.color.setHex(0x9a6434);
        rig.weaponBarMat.metalness = 0.08;
        rig.weaponBarMat.roughness = 0.78;
      } else if (weaponKey === 'chain') {
        rig.weaponBarMat.color.setHex(0x475569);
        rig.weaponBarMat.metalness = 0.86;
        rig.weaponBarMat.roughness = 0.36;
      } else {
        rig.weaponBarMat.color.setHex(0xdbeafe);
        rig.weaponBarMat.metalness = 0.92;
        rig.weaponBarMat.roughness = 0.22;
      }
    }

    // Animated melee strike / kick
    if (entity.attackTimer > 0) {
      const swing = Math.sin((entity.attackTimer / 0.34) * Math.PI);
      const arm = entity.attackSide >= 0 ? rig.armR : rig.armL;
      arm.rotation.y = entity.attackSide * -swing * 1.35;
      arm.rotation.z = entity.attackSide * swing * 0.65;
    } else {
      rig.armL.rotation.set(0, 0, 0);
      rig.armR.rotation.set(0, 0, 0);
    }
    if (entity.wipeoutTimer > 0 && entity.riderRunOffset > 0.2) {
      // Counter-rotate rider upright on asphalt during classic Road Rash run-back
      rig.rider.position.set(0.35, -0.55, -entity.riderRunOffset);
      rig.rider.rotation.z = -(entity.rollRad || 0);
    } else {
      rig.rider.position.set(0, 0.94, 0.18);
      rig.rider.rotation.z = 0;
    }
    return tr;
  }

  function render(dtS) {
    const pTr = syncRig(playerRig, sim.player, sim.track, sim.player.pitchRad, sim.player.weapon);
    for (let i = 0; i < sim.rivals.length; i += 1) {
      syncRig(rivalRigs[i], sim.rivals[i], sim.track, 0, sim.rivals[i].weapon);
    }
    const cTr = syncRig(copRig, sim.cop, sim.track, 0, 'fist');
    const redOn = Math.sin(sim.cop.strobePhase) > 0;
    copRig.strobeL.visible = redOn;
    copRig.strobeR.visible = !redOn;
    copLight.position.set(cTr.x, cTr.y + 1.8, cTr.z);
    copLight.color.setHex(redOn ? 0xff2222 : 0x2266ff);
    copLight.intensity = Math.abs(sim.cop.s - sim.player.s) < 60 ? 18 : 0;

    for (let i = 0; i < sim.traffic.length; i += 1) {
      const car = sim.traffic[i];
      const tr = sampleTrackAt(sim.track, car.s, car.lateral);
      const m = trafficMeshes[i];
      m.visible = car.wreckTimer <= 0;
      m.position.set(tr.x, tr.y, tr.z);
      m.rotation.order = 'YXZ';
      m.rotation.y = -tr.yaw;
      m.rotation.x = tr.pitch;
    }

    for (const p of sim.track.props) {
      const m = propMeshes.get(p.id);
      if (m) m.visible = !p.broken;
    }

    // Faithful Road Rash chase camera + speed FOV widening + lean banking + shake
    const fovTarget = 64 + Math.min(18, sim.player.speedMs * 0.22) + (sim.player.nitroActive ? 5 : 0);
    camera.fov += (fovTarget - camera.fov) * 0.12;
    camera.updateProjectionMatrix();

    if (shakeMag > 0) shakeMag = Math.max(0, shakeMag - dtS * 1.8);
    const sx = (Math.random() - 0.5) * shakeMag;
    const sy = (Math.random() - 0.5) * shakeMag;

    const camBack = 5.4 + (sim.player.nitroActive ? 0.65 : 0);
    const eyeWorld = [
      pTr.x - pTr.fwdX * camBack + sx,
      pTr.y + (sim.player.yAir || 0) * 0.65 + 2.45 + sy,
      pTr.z - pTr.fwdZ * camBack
    ];
    const targetWorld = [
      pTr.x + pTr.fwdX * 14.0,
      pTr.y + (sim.player.yAir || 0) * 0.35 + 1.2,
      pTr.z + pTr.fwdZ * 14.0
    ];
    camera.position.set(eyeWorld[0], eyeWorld[1], eyeWorld[2]);
    camera.lookAt(targetWorld[0], targetWorld[1], targetWorld[2]);
    camera.rotation.z += -sim.player.rollRad * 0.18;

    skyDome.position.set(eyeWorld[0], eyeWorld[1] - 20, eyeWorld[2]);
    renderer.render(scene, camera);

    return {
      playerWorldPos: [pTr.x, pTr.y + (sim.player.yAir || 0), pTr.z],
      cameraEyeWorld: eyeWorld,
      cameraTargetWorld: targetWorld,
      fovYDeg: camera.fov
    };
  }

  const _projV = new THREE.Vector3();
  function projectToScreen(worldPos) {
    if (!worldPos) return null;
    _projV.set(worldPos[0], worldPos[1], worldPos[2]).project(camera);
    if (_projV.z < -1 || _projV.z > 1) return null;
    return {
      x: (_projV.x * 0.5 + 0.5) * window.innerWidth,
      y: (-_projV.y * 0.5 + 0.5) * window.innerHeight
    };
  }

  function dispose() {
    window.removeEventListener('resize', resize);
    roadTex.map.dispose();
    roadTex.normalMap.dispose();
    skyTex.dispose();
    for (const bt of billboardTextures) bt.dispose();
    renderer.dispose();
  }

  return { scene, camera, renderer, render, projectToScreen, addShake, dispose };
}
