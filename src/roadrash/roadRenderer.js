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
  PACIFIC_LEFT_SKIRT_M,
  PACIFIC_OCEAN_Y,
  PACIFIC_RIGHT_BLUFF_M,
  ROAD_HALF_WIDTH_M,
  ROAD_SHOULDER_M,
  sampleTrackAt
} from './roadTrack.js';
import { computeStereoEyePoses, DEFAULT_IPD_M } from '../shared/ulgWebXr.js';

const VISOR_MODE_INDEX = Object.freeze({ vis: 0, ir: 1, uv: 2, xray: 3, radio: 4 });

const EM_THERMAL_VERT = /* glsl */ `
varying vec3 vWorldPos;
varying vec3 vWorldNrm;
varying vec3 vLocalDir;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNrm = normalize(mat3(modelMatrix) * normal);
  vLocalDir = normalize(position);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const EM_THERMAL_FRAG = /* glsl */ `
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
`;

function tagThermal(obj, tempK, { emiss = 0.92, isSky = false, metalness = 0.15, sunGain = 24.0, alpha = 1.0 } = {}) {
  obj.userData.thermal = { tempK, emiss, isSky, metalness, sunGain, alpha };
  return obj;
}

function disposeObjectTree(root) {
  if (!root) return;
  const geos = new Set();
  const mats = new Set();
  root.traverse((obj) => {
    if (obj.geometry) geos.add(obj.geometry);
    const list = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
    for (const m of list) mats.add(m);
    if (obj.userData?.pbrMaterial) {
      const pList = Array.isArray(obj.userData.pbrMaterial) ? obj.userData.pbrMaterial : [obj.userData.pbrMaterial];
      for (const m of pList) mats.add(m);
    }
  });
  for (const g of geos) { try { g.dispose(); } catch {} }
  for (const m of mats) {
    if (m?.userData?.isSharedThermal) continue;
    try { m.dispose(); } catch {}
  }
}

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

  const chassis = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 1.38), frameMat), 420, { metalness: 0.72, sunGain: 38 });
  chassis.position.set(0, 0.64, 0.02);
  const fairing = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.62), frameMat), 365, { metalness: 0.72, sunGain: 34 });
  fairing.position.set(0, 0.88, -0.45);
  fairing.rotation.x = 0.25;
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.12, transparent: true, opacity: 0.34 });
  const windscreen = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.26, 0.06), glassMat), 305, { metalness: 0.2, alpha: 0.26 });
  windscreen.position.set(0, 1.15, -0.58);
  windscreen.rotation.x = -0.55;
  // Twin cockpit gauges & handlebar mirrors for stereoscopic VR view
  const gaugePodMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.45, roughness: 0.55 });
  const gaugeDialMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const gaugeL = tagThermal(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 10), gaugePodMat), 340, { metalness: 0.5 });
  gaugeL.rotation.x = 1.05; gaugeL.position.set(-0.09, 1.06, -0.51);
  const gaugeR = gaugeL.clone(); gaugeR.position.x = 0.09;
  const dialL = tagThermal(new THREE.Mesh(new THREE.CircleGeometry(0.048, 10), gaugeDialMat), 490, { emiss: 0.95 });
  dialL.position.set(-0.09, 1.07, -0.478); dialL.rotation.x = -0.5;
  const dialR = dialL.clone(); dialR.position.x = 0.09;
  const mirrorL = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.03), steelMat), 300, { metalness: 0.85 });
  mirrorL.position.set(-0.42, 1.14, -0.48);
  const mirrorR = mirrorL.clone(); mirrorR.position.x = 0.42;
  const forkGeo = new THREE.CylinderGeometry(0.032, 0.028, 0.68, 8);
  const forkL = tagThermal(new THREE.Mesh(forkGeo, steelMat), 360, { metalness: 0.88 });
  forkL.position.set(-0.18, 0.66, -0.66);
  forkL.rotation.x = 0.34;
  const forkR = forkL.clone();
  forkR.position.x = 0.18;
  const bar = tagThermal(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.78, 8), steelMat), 330, { metalness: 0.88 });
  bar.rotation.z = Math.PI * 0.5;
  bar.position.set(0, 1.02, -0.46);
  const gripGeo = new THREE.CylinderGeometry(0.034, 0.034, 0.14, 8);
  const gripL = tagThermal(new THREE.Mesh(gripGeo, tireMat), 316, { metalness: 0.05 });
  gripL.rotation.z = Math.PI * 0.5;
  gripL.position.set(-0.36, 1.02, -0.46);
  const gripR = gripL.clone();
  gripR.position.x = 0.36;
  const headLens = tagThermal(new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.13, 0.06),
    new THREE.MeshBasicMaterial({ color: 0xfff4cc })
  ), 680, { emiss: 0.98 });
  headLens.position.set(0, 0.88, -0.77);
  const beamCone = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 6.8),
    new THREE.MeshBasicMaterial({ map: getHeadlightBeamTex(), transparent: true, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  beamCone.rotation.x = -Math.PI * 0.5;
  beamCone.position.set(0, 0.05, -4.3);
  beamCone.userData.hideInEmVisor = true;
  const tank = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.26, 0.66), frameMat), 395, { metalness: 0.72, sunGain: 34 });
  tank.position.set(0, 0.92, -0.05);
  const engineBlock = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.26, 0.42), steelMat), 640, { metalness: 0.82, emiss: 0.95 });
  engineBlock.position.set(0, 0.52, -0.08);
  const exL = tagThermal(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.85, 8), steelMat), 820, { metalness: 0.88, emiss: 0.98 });
  exL.rotation.x = Math.PI * 0.5 + 0.12;
  exL.position.set(-0.28, 0.45, 0.58);
  const exR = tagThermal(exL.clone(), 820, { metalness: 0.88, emiss: 0.98 });
  exR.position.x = 0.28;
  const tailLight = tagThermal(new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.11, 0.08),
    new THREE.MeshBasicMaterial({ color: 0xff2211 })
  ), 660, { emiss: 0.96 });
  tailLight.position.set(0, 0.78, 0.82);
  const nitroFlame = tagThermal(new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.95, 8),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 })
  ), 1520, { emiss: 1.0 });
  nitroFlame.rotation.x = Math.PI * 0.5;
  nitroFlame.position.set(0, 0.46, 1.42);
  nitroFlame.visible = false;
  tagThermal(fWheel, 355, { metalness: 0.35 });
  tagThermal(rWheel, 385, { metalness: 0.35 });
  bodyTilt.add(chassis, fairing, windscreen, gaugeL, gaugeR, dialL, dialR, mirrorL, mirrorR, forkL, forkR, bar, gripL, gripR, headLens, beamCone, tank, engineBlock, exL, exR, tailLight, nitroFlame);

  // Articulated rider (with legs for Road Rash kick animation!)
  const rider = new THREE.Group();
  rider.position.set(0, 0.94, 0.18);
  const torso = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.58, 0.30), leatherMat), 314, { emiss: 0.95 });
  torso.position.set(0, 0.28, 0);
  torso.rotation.x = 0.38;
  const head = tagThermal(new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), helmetMat), 318, { metalness: 0.55 });
  head.position.set(0, 0.68, -0.14);
  const armL = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.58), leatherMat), 314, { emiss: 0.95 });
  armL.position.set(-0.28, 0.36, -0.26);
  const armR = tagThermal(armL.clone(), 314, { emiss: 0.95 });
  armR.position.x = 0.28;
  const legGeo = new THREE.BoxGeometry(0.16, 0.52, 0.20);
  const legL = tagThermal(new THREE.Mesh(legGeo, leatherMat), 322, { emiss: 0.95 });
  legL.position.set(-0.28, -0.14, -0.02);
  const legR = tagThermal(legL.clone(), 322, { emiss: 0.95 });
  legR.position.x = 0.28;
  const weaponBarMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.85, roughness: 0.25 });
  const weaponBar = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.72), weaponBarMat), 340, { metalness: 0.85 });
  weaponBar.position.set(0, 0, -0.35);
  weaponBar.visible = false;
  armR.add(weaponBar);
  rider.add(torso, head, armL, armR, legL, legR);
  bodyTilt.add(rider);

  let strobeL = null, strobeR = null;
  if (isCop) {
    strobeL = tagThermal(new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff2222 })), 610, { emiss: 0.98 });
    strobeL.position.set(-0.24, 1.24, -0.58);
    strobeR = tagThermal(new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0x2266ff })), 590, { emiss: 0.98 });
    strobeR.position.set(0.24, 1.24, -0.58);
    bodyTilt.add(strobeL, strobeR);
  }

  return { root, bodyTilt, fWheel, rWheel, rider, torso, head, armL, armR, legL, legR, weaponBar, weaponBarMat, nitroFlame, strobeL, strobeR };
}

function buildTrafficMesh(car) {
  const g = new THREE.Group();
  const isVan = car.kind === 'van';
  const bodyMat = new THREE.MeshStandardMaterial({ color: car.color, metalness: 0.52, roughness: 0.34 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9, roughness: 0.12 });
  const h = isVan ? 1.85 : 1.32;
  const l = isVan ? 4.8 : 4.2;
  const base = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(1.92, h * 0.56, l), bodyMat), 420, { metalness: 0.52, sunGain: 32 });
  base.position.y = h * 0.42;
  const hood = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.16, l * 0.32), bodyMat), 560, { metalness: 0.65, emiss: 0.94 });
  hood.position.set(0, h * 0.66, car.oncoming ? l * 0.3 : -l * 0.3);
  const cab = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(1.74, h * 0.44, isVan ? l * 0.88 : l * 0.54), glassMat), 320, { metalness: 0.25 });
  cab.position.set(0, h * 0.82, isVan ? 0 : 0.15);
  const hlMat = new THREE.MeshBasicMaterial({ color: car.oncoming ? 0xfff3b0 : 0xef4444 });
  const hlL = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.1), hlMat), 720, { emiss: 0.98 });
  hlL.position.set(-0.62, 0.65, car.oncoming ? l * 0.5 : -l * 0.5);
  const hlR = tagThermal(hlL.clone(), 720, { emiss: 0.98 }); hlR.position.x = 0.62;
  g.add(base, hood, cab, hlL, hlR);
  return g;
}

export function createRoadRashRenderer(initialSim, { container = document.body } = {}) {
  let sim = initialSim;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const xrRig = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(66, window.innerWidth / Math.max(1, window.innerHeight), 0.15, 480);
  const _sbsCam = new THREE.PerspectiveCamera(66, 1, 0.15, 480);
  xrRig.add(camera);
  scene.add(xrRig);

  let envRT = null;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    envRT = pmrem.fromScene(new RoomEnvironment(), 0.06);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.68;
    pmrem.dispose();
  } catch {}

  const roadTex = makeRoadTextures();
  const thermalMatCache = new Map();
  let visorMode = 'vis';
  let cameraMode = 'chase';
  let worldRoot = null;
  let skyDome = null;
  let copLight = null;
  let playerRig = null;
  let copRig = null;
  let rivalRigs = [];
  let trafficMeshes = [];
  let propMeshes = new Map();
  let ownedTextures = [];
  let skyBgHex = 0xfdba74;
  let fogHex = 0xcbd5e1;

  function getThermalMaterial(spec) {
    const alpha = spec.alpha ?? 1.0;
    const key = `${spec.tempK}|${spec.emiss}|${spec.isSky ? 1 : 0}|${spec.metalness}|${spec.sunGain}|${alpha}`;
    if (thermalMatCache.has(key)) return thermalMatCache.get(key);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uVisorMode: { value: VISOR_MODE_INDEX[visorMode] || 1 },
        uTempK: { value: spec.tempK },
        uEmiss: { value: spec.emiss ?? 0.92 },
        uIsSky: { value: spec.isSky ? 1.0 : 0.0 },
        uMetalness: { value: spec.metalness ?? 0.15 },
        uSunGain: { value: spec.sunGain ?? 24.0 },
        uAlpha: { value: alpha }
      },
      vertexShader: EM_THERMAL_VERT,
      fragmentShader: EM_THERMAL_FRAG,
      transparent: alpha < 0.99,
      side: spec.isSky ? THREE.BackSide : THREE.FrontSide,
      depthWrite: !spec.isSky && alpha >= 0.99
    });
    mat.userData.isSharedThermal = true;
    thermalMatCache.set(key, mat);
    return mat;
  }

  function applyVisorToWorld() {
    if (!worldRoot) return;
    const modeIdx = VISOR_MODE_INDEX[visorMode] || 0;
    for (const mat of thermalMatCache.values()) {
      mat.uniforms.uVisorMode.value = modeIdx;
    }
    if (modeIdx === 0) {
      scene.background = new THREE.Color(skyBgHex);
      scene.fog = new THREE.FogExp2(fogHex, 0.0022);
    } else if (modeIdx === 1) {
      scene.background = new THREE.Color(0x070a18);
      scene.fog = new THREE.FogExp2(0x0c112a, 0.0014);
    } else if (modeIdx === 2) {
      scene.background = new THREE.Color(0x0e0624);
      scene.fog = new THREE.FogExp2(0x160a38, 0.0016);
    } else if (modeIdx === 3) {
      scene.background = new THREE.Color(0x05080f);
      scene.fog = new THREE.FogExp2(0x09101c, 0.0014);
    } else {
      scene.background = new THREE.Color(0x04120b);
      scene.fog = new THREE.FogExp2(0x061b10, 0.0015);
    }
    worldRoot.traverse((obj) => {
      if (!obj.isMesh) return;
      if (obj.userData.hideInEmVisor) {
        obj.visible = modeIdx === 0;
        return;
      }
      if (!obj.userData.pbrMaterial) obj.userData.pbrMaterial = obj.material;
      if (modeIdx === 0) {
        obj.material = obj.userData.pbrMaterial;
      } else {
        let spec = obj.userData.thermal || null;
        let cur = obj.parent;
        while (!spec && cur && cur !== worldRoot) {
          if (cur.userData?.thermal) spec = cur.userData.thermal;
          cur = cur.parent;
        }
        obj.material = getThermalMaterial(spec || { tempK: 298, emiss: 0.9, isSky: false, metalness: 0.12, sunGain: 20 });
      }
    });
  }

  function buildWorld(nextSim) {
    if (worldRoot) {
      scene.remove(worldRoot);
      disposeObjectTree(worldRoot);
    }
    for (const t of ownedTextures) { try { t.dispose(); } catch {} }
    ownedTextures = [];
    worldRoot = new THREE.Group();
    sim = nextSim;

    const track = sim.track;
    skyBgHex = track.skyHorizon;
    fogHex = track.fogHex;

    // Procedural gradient sky dome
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
    ownedTextures.push(skyTex);
    skyDome = tagThermal(new THREE.Mesh(
      new THREE.SphereGeometry(420, 20, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false })
    ), 255, { isSky: true, emiss: 1.0, sunGain: 0 });
    worldRoot.add(skyDome);

    const hemi = new THREE.HemisphereLight(track.skyTop, track.groundHex, 1.05);
    const sun = new THREE.DirectionalLight(track.sunHex, 1.9);
    sun.position.set(45, 72, -35);
    copLight = new THREE.PointLight(0xff2222, 0, 26, 0.8);
    worldRoot.add(hemi, sun, copLight);

    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex.map,
      normalMap: roadTex.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.78,
      metalness: 0.05
    });
    const groundMat = new THREE.MeshStandardMaterial({
      color: track.groundHex,
      roughness: 0.96,
      metalness: 0.0,
      side: track.hasOcean ? THREE.DoubleSide : THREE.FrontSide
    });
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
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    const skirtY = PACIFIC_OCEAN_Y - 1.5;
    for (let i = 0; i < nS; i += 1) {
      const smp = track.samples[i];
      if (smp.x < minX) minX = smp.x;
      if (smp.x > maxX) maxX = smp.x;
      if (smp.z < minZ) minZ = smp.z;
      if (smp.z > maxZ) maxZ = smp.z;
      const rx = Math.cos(smp.yaw), rz = Math.sin(smp.yaw);
      roadPos.push(smp.x - rx * halfFull, smp.y, smp.z - rz * halfFull);
      roadPos.push(smp.x + rx * halfFull, smp.y, smp.z + rz * halfFull);
      const v = smp.s * 0.085;
      roadUv.push(0, v, 1, v);

      if (track.hasOcean) {
        flPos.push(smp.x - rx * PACIFIC_LEFT_SKIRT_M, skirtY, smp.z - rz * PACIFIC_LEFT_SKIRT_M);
        flPos.push(smp.x - rx * halfFull, smp.y - 0.08, smp.z - rz * halfFull);
        flPos.push(smp.x + rx * halfFull, smp.y - 0.08, smp.z + rz * halfFull);
        flPos.push(smp.x + rx * 64, smp.y - 0.6, smp.z + rz * 64);
        flPos.push(smp.x + rx * PACIFIC_RIGHT_BLUFF_M, skirtY, smp.z + rz * PACIFIC_RIGHT_BLUFF_M);
      } else {
        flPos.push(smp.x - rx * 145, smp.y - 0.6, smp.z - rz * 145);
        flPos.push(smp.x - rx * halfFull, smp.y - 0.08, smp.z - rz * halfFull);
        flPos.push(smp.x + rx * halfFull, smp.y - 0.08, smp.z + rz * halfFull);
        flPos.push(smp.x + rx * 145, smp.y - 0.6, smp.z + rz * 145);
      }
      if (i < nS - 1) {
        const a = i * 2;
        roadIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        if (track.hasOcean) {
          const b = i * 5;
          flIdx.push(b, b + 1, b + 5, b + 1, b + 6, b + 5);
          flIdx.push(b + 2, b + 3, b + 7, b + 3, b + 8, b + 7);
          flIdx.push(b + 3, b + 4, b + 8, b + 4, b + 9, b + 8);
        } else {
          const b = i * 4;
          flIdx.push(b, b + 1, b + 4, b + 1, b + 5, b + 4);
          flIdx.push(b + 2, b + 3, b + 6, b + 3, b + 7, b + 6);
        }
      }
    }
    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadPos, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUv, 2));
    roadGeo.setIndex(roadIdx);
    roadGeo.computeVertexNormals();
    trackGroup.add(tagThermal(new THREE.Mesh(roadGeo, roadMat), 328, { metalness: 0.05, sunGain: 18 }));

    const flGeo = new THREE.BufferGeometry();
    flGeo.setAttribute('position', new THREE.Float32BufferAttribute(flPos, 3));
    flGeo.setIndex(flIdx);
    flGeo.computeVertexNormals();
    trackGroup.add(tagThermal(new THREE.Mesh(flGeo, groundMat), 296, { metalness: 0.0, sunGain: 22 }));

    if (track.hasOcean) {
      // Single world-aligned horizontal sea plane strictly below Pacific minimum road elevation
      const ocean = tagThermal(new THREE.Mesh(
        new THREE.PlaneGeometry(14000, 14000),
        new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.14, metalness: 0.55 })
      ), 278, { metalness: 0.15, sunGain: 12 });
      ocean.rotation.x = -Math.PI * 0.5;
      ocean.position.set((minX + maxX) * 0.5, PACIFIC_OCEAN_Y, (minZ + maxZ) * 0.5);
      trackGroup.add(ocean);
    }

    // Wet H2O puddles pitched with highway hills
    for (const p of track.puddles) {
      const mid = sampleTrackAt(track, (p.sStart + p.sEnd) * 0.5, p.laneOffset);
      const mesh = tagThermal(new THREE.Mesh(new THREE.PlaneGeometry(p.halfWidth * 2, p.sEnd - p.sStart), puddleMat), 274, { metalness: 0.1, sunGain: 8 });
      mesh.rotation.order = 'YXZ';
      mesh.rotation.y = -mid.yaw;
      mesh.rotation.x = -Math.PI * 0.5 + mid.pitch;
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
      const trk = tagThermal(new THREE.Mesh(trunkGeo, trunkMat), 295, { sunGain: 18 });
      trk.position.y = track.treeKind === 'redwood' ? 9 : 4;
      tR.add(trk);
      if (track.treeKind !== 'cactus') {
        const crn = tagThermal(new THREE.Mesh(crownGeo, crownMat), 292, { sunGain: 20 });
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
        const cr = sampleTrackAt(track, s, ROAD_HALF_WIDTH_M + 14 + (s % 10));
        const rock = tagThermal(new THREE.Mesh(new THREE.DodecahedronGeometry(6.5, 0), cliffMat), 302, { sunGain: 28 });
        rock.scale.set(1.3, 0.85, 1.3);
        rock.position.set(cr.x, cr.y + 1.0, cr.z);
        trackGroup.add(rock);
      }
    }

    // Procedural highway billboards & mile markers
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
      ownedTextures.push(t);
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
      const bl = tagThermal(new THREE.Mesh(bPostGeo, woodMat), 300, { metalness: 0.25 }); bl.position.set(-2.6, 3.1, 0);
      const br = tagThermal(new THREE.Mesh(bPostGeo, woodMat), 300, { metalness: 0.25 }); br.position.set(2.6, 3.1, 0);
      const faceMat = new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.45, metalness: 0.1 });
      const board = tagThermal(new THREE.Mesh(bBoardGeo, [woodMat, woodMat, woodMat, woodMat, faceMat, faceMat]), 310, { metalness: 0.45 });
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
    const pL = tagThermal(new THREE.Mesh(postGeo, signMat), 316, { metalness: 0.55 }); pL.position.set(-ROAD_HALF_WIDTH_M - 1, 4.5, 0);
    const pR = tagThermal(pL.clone(), 316, { metalness: 0.55 }); pR.position.x = ROAD_HALF_WIDTH_M + 1;
    const bar = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(ROAD_HALF_WIDTH_M * 2 + 3, 1.8, 0.9), signMat), 322, { metalness: 0.55 });
    bar.position.set(0, 8.6, 0);
    gantry.add(pL, pR, bar);
    gantry.position.set(fin.centerX, fin.y, fin.centerZ);
    gantry.rotation.y = -fin.yaw;
    trackGroup.add(gantry);

    worldRoot.add(trackGroup);

    // Destructible roadside props aligned with highway hill pitch
    propMeshes = new Map();
    for (const p of track.props) {
      const tr = sampleTrackAt(track, p.s, p.lateral);
      let mesh;
      if (p.kind === 'fence') {
        mesh = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.25, 3.6), woodMat), 299, { sunGain: 18 });
        mesh.position.set(tr.x, tr.y + 0.62, tr.z);
      } else if (p.kind === 'barrier') {
        mesh = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.05, 4.2), barrierMat), 306, { sunGain: 22 });
        mesh.position.set(tr.x, tr.y + 0.52, tr.z);
      } else {
        mesh = tagThermal(new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.2, 0.25), signMat), 322, { metalness: 0.65 });
        mesh.position.set(tr.x, tr.y + 1.4, tr.z);
      }
      mesh.rotation.order = 'YXZ';
      mesh.rotation.y = -tr.yaw;
      mesh.rotation.x = tr.pitch;
      worldRoot.add(mesh);
      propMeshes.set(p.id, mesh);
    }

    // Bikes & traffic
    playerRig = buildMotorcycleRig(0xf59e0b, false);
    worldRoot.add(playerRig.root);
    copRig = buildMotorcycleRig(0x1e293b, true);
    worldRoot.add(copRig.root);
    rivalRigs = sim.rivals.map((r) => {
      const rig = buildMotorcycleRig(r.color, false);
      worldRoot.add(rig.root);
      return rig;
    });
    trafficMeshes = sim.traffic.map((car) => {
      const m = buildTrafficMesh(car);
      worldRoot.add(m);
      return m;
    });

    scene.add(worldRoot);
    applyVisorToWorld();
  }

  buildWorld(sim);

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

    // Animated melee strike / punch
    if (entity.attackTimer > 0) {
      const swing = Math.sin((entity.attackTimer / 0.34) * Math.PI);
      const arm = entity.attackSide >= 0 ? rig.armR : rig.armL;
      arm.rotation.y = entity.attackSide * -swing * 1.35;
      arm.rotation.z = entity.attackSide * swing * 0.65;
    } else {
      rig.armL.rotation.set(0, 0, 0);
      rig.armR.rotation.set(0, 0, 0);
    }
    // Animated Road Rash lateral boot kick
    if (entity.kickTimer > 0 && rig.legL && rig.legR) {
      const kSwing = Math.sin((entity.kickTimer / 0.32) * Math.PI);
      const leg = entity.kickSide >= 0 ? rig.legR : rig.legL;
      leg.rotation.z = entity.kickSide * -kSwing * 1.1;
      leg.position.x = entity.kickSide * (0.28 + kSwing * 0.38);
    } else if (rig.legL && rig.legR) {
      rig.legL.rotation.set(0, 0, 0);
      rig.legR.rotation.set(0, 0, 0);
      rig.legL.position.x = -0.28;
      rig.legR.position.x = 0.28;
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

  function rollUpAroundForward(fwd, angleRad) {
    const ux = 0, uy = 1, uz = 0;
    const c = Math.cos(angleRad);
    const s = Math.sin(angleRad);
    // cross(fwd, [0,1,0]) = (-fwd.z, 0, fwd.x); dot(fwd, [0,1,0]) = fwd.y
    const cx = -fwd[2], cy = 0, cz = fwd[0];
    const dot = fwd[1];
    const rx = ux * c + cx * s + fwd[0] * dot * (1 - c);
    const ry = uy * c + cy * s + fwd[1] * dot * (1 - c);
    const rz = uz * c + cz * s + fwd[2] * dot * (1 - c);
    const inv = 1 / (Math.hypot(rx, ry, rz) || 1);
    return [rx * inv, ry * inv, rz * inv];
  }

  function render(dtS, { xrMode = 'flat', ipdM = DEFAULT_IPD_M } = {}) {
    const pTr = syncRig(playerRig, sim.player, sim.track, sim.player.pitchRad, sim.player.weapon);
    for (let i = 0; i < sim.rivals.length; i += 1) {
      syncRig(rivalRigs[i], sim.rivals[i], sim.track, 0, sim.rivals[i].weapon);
    }
    const cTr = syncRig(copRig, sim.cop, sim.track, 0, 'fist');
    const redOn = Math.sin(sim.cop.strobePhase) > 0;
    copRig.strobeL.visible = redOn;
    copRig.strobeR.visible = !redOn;
    if (copLight) {
      copLight.position.set(cTr.x, cTr.y + 1.8, cTr.z);
      copLight.color.setHex(redOn ? 0xff2222 : 0x2266ff);
      copLight.intensity = Math.abs(sim.cop.s - sim.player.s) < 60 ? 18 : 0;
    }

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

    const useCockpit = (cameraMode === 'cockpit' || xrMode === 'immersive-vr') && sim.player.wipeoutTimer <= 0;
    // Hide player helmet/torso in cockpit so camera never clips inside skull; keep arms, weapon & handlebars!
    if (playerRig.torso) playerRig.torso.visible = !useCockpit;
    if (playerRig.head) playerRig.head.visible = !useCockpit;

    const fovTarget = xrMode === 'flat'
      ? ((useCockpit ? 72 : 64) + Math.min(18, sim.player.speedMs * 0.22) + (sim.player.nitroActive ? 5 : 0))
      : 72;
    camera.fov += (fovTarget - camera.fov) * 0.12;
    camera.updateProjectionMatrix();

    if (shakeMag > 0) shakeMag = Math.max(0, shakeMag - dtS * 1.8);
    const sx = xrMode === 'flat' ? (Math.random() - 0.5) * shakeMag : 0;
    const sy = xrMode === 'flat' ? (Math.random() - 0.5) * shakeMag : 0;

    let eyeWorld;
    let targetWorld;
    if (useCockpit) {
      playerRig.root.updateMatrixWorld(true);
      const localEye = new THREE.Vector3(0, 1.54, -0.02);
      const localTgt = new THREE.Vector3(0, 1.32, -28);
      playerRig.root.localToWorld(localEye);
      playerRig.root.localToWorld(localTgt);
      eyeWorld = [localEye.x, localEye.y, localEye.z];
      targetWorld = [localTgt.x, localTgt.y, localTgt.z];
    } else {
      const camBack = 5.4 + (sim.player.nitroActive ? 0.65 : 0);
      eyeWorld = [
        pTr.x - pTr.fwdX * camBack + sx,
        pTr.y + (sim.player.yAir || 0) * 0.65 + 2.45 + sy,
        pTr.z - pTr.fwdZ * camBack
      ];
      targetWorld = [
        pTr.x + pTr.fwdX * 14.0,
        pTr.y + (sim.player.yAir || 0) * 0.35 + 1.2,
        pTr.z + pTr.fwdZ * 14.0
      ];
    }

    const dx = targetWorld[0] - eyeWorld[0];
    const dy = targetWorld[1] - eyeWorld[1];
    const dz = targetWorld[2] - eyeWorld[2];
    const dl = Math.hypot(dx, dy, dz) || 1;
    const fwd = [dx / dl, dy / dl, dz / dl];
    const bankRad = xrMode === 'flat' ? -sim.player.rollRad * (useCockpit ? 0.08 : 0.18) : 0;
    const cameraUpWorld = rollUpAroundForward(fwd, bankRad);

    const cssW = renderer.domElement.clientWidth || window.innerWidth;
    const cssH = renderer.domElement.clientHeight || window.innerHeight;
    let stereoActive = false;
    let leftEye = eyeWorld;
    let rightEye = eyeWorld;
    let halfAspect = cssW / Math.max(1, cssH);

    if (skyDome) skyDome.position.set(eyeWorld[0], eyeWorld[1] - 20, eyeWorld[2]);

    if (xrMode === 'immersive-vr') {
      xrRig.position.set(pTr.x, pTr.y + (sim.player.yAir || 0), pTr.z);
      xrRig.rotation.order = 'YXZ';
      xrRig.rotation.set(pTr.pitch * 0.5, -pTr.yaw, 0);
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, cssW, cssH);
      renderer.render(scene, camera);
    } else if (xrMode === 'stereo-preview' && cssW >= 2) {
      stereoActive = true;
      xrRig.position.set(0, 0, 0);
      xrRig.rotation.set(0, 0, 0);
      const dpr = renderer.getPixelRatio();
      const fullW = Math.max(2, Math.round(cssW * dpr));
      const fullH = Math.max(1, Math.round(cssH * dpr));
      const halfPx = Math.floor(fullW * 0.5);
      const halfW = halfPx / dpr;
      halfAspect = Math.max(0.25, halfPx / fullH);
      const poses = computeStereoEyePoses(eyeWorld, fwd, cameraUpWorld, ipdM);
      leftEye = poses.leftEye;
      rightEye = poses.rightEye;

      _sbsCam.fov = camera.fov;
      _sbsCam.near = camera.near;
      _sbsCam.far = camera.far;
      _sbsCam.aspect = halfAspect;
      _sbsCam.updateProjectionMatrix();

      // Update primary camera too so projectToScreen stays valid
      camera.position.set(eyeWorld[0], eyeWorld[1], eyeWorld[2]);
      camera.up.set(cameraUpWorld[0], cameraUpWorld[1], cameraUpWorld[2]);
      camera.lookAt(targetWorld[0], targetWorld[1], targetWorld[2]);

      renderer.setScissorTest(true);
      renderer.setViewport(0, 0, halfW, cssH);
      renderer.setScissor(0, 0, halfW, cssH);
      _sbsCam.position.set(leftEye[0], leftEye[1], leftEye[2]);
      _sbsCam.up.set(poses.up[0], poses.up[1], poses.up[2]);
      _sbsCam.lookAt(leftEye[0] + poses.forward[0] * 30, leftEye[1] + poses.forward[1] * 30, leftEye[2] + poses.forward[2] * 30);
      renderer.render(scene, _sbsCam);

      renderer.setViewport(halfW, 0, cssW - halfW, cssH);
      renderer.setScissor(halfW, 0, cssW - halfW, cssH);
      _sbsCam.position.set(rightEye[0], rightEye[1], rightEye[2]);
      _sbsCam.up.set(poses.up[0], poses.up[1], poses.up[2]);
      _sbsCam.lookAt(rightEye[0] + poses.forward[0] * 30, rightEye[1] + poses.forward[1] * 30, rightEye[2] + poses.forward[2] * 30);
      renderer.render(scene, _sbsCam);

      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, cssW, cssH);
    } else {
      xrRig.position.set(0, 0, 0);
      xrRig.rotation.set(0, 0, 0);
      camera.position.set(eyeWorld[0], eyeWorld[1], eyeWorld[2]);
      camera.up.set(cameraUpWorld[0], cameraUpWorld[1], cameraUpWorld[2]);
      camera.lookAt(targetWorld[0], targetWorld[1], targetWorld[2]);
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, cssW, cssH);
      renderer.render(scene, camera);
    }

    return {
      playerWorldPos: [pTr.x, pTr.y + (sim.player.yAir || 0), pTr.z],
      playerFwdWorld: [pTr.fwdX, 0, pTr.fwdZ],
      cameraEyeWorld: eyeWorld,
      cameraTargetWorld: targetWorld,
      cameraUpWorld,
      fovYDeg: camera.fov,
      stereoActive,
      hideOverlay: xrMode === 'immersive-vr',
      leftEye,
      rightEye,
      fwdWorld: fwd,
      halfAspect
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
    if (worldRoot) {
      scene.remove(worldRoot);
      disposeObjectTree(worldRoot);
      worldRoot = null;
    }
    for (const t of ownedTextures) { try { t.dispose(); } catch {} }
    ownedTextures = [];
    for (const m of thermalMatCache.values()) { try { m.dispose(); } catch {} }
    thermalMatCache.clear();
    if (envRT) { try { envRT.dispose(); } catch {} envRT = null; }
    scene.environment = null;
    if (_sharedBeamTex) { try { _sharedBeamTex.dispose(); } catch {} _sharedBeamTex = null; }
    roadTex.map.dispose();
    roadTex.normalMap.dispose();
    renderer.dispose();
  }

  return {
    scene,
    camera,
    renderer,
    setSimulation: (nextSim) => buildWorld(nextSim),
    setVisorMode: (k) => { visorMode = Object.prototype.hasOwnProperty.call(VISOR_MODE_INDEX, k) ? k : 'vis'; applyVisorToWorld(); },
    setCameraMode: (m) => { cameraMode = m === 'cockpit' ? 'cockpit' : 'chase'; return cameraMode; },
    getCameraMode: () => cameraMode,
    render,
    projectToScreen,
    addShake,
    dispose
  };
}
