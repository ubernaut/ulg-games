// Faithful Gothic-Industrial ULG2 Slipgate Arena v2 (`src/quake/ulgQuakeFallbackArena.js`).
//
// Activated offline or via `?fallback=1` (GH Pages auto-loads real Quake shareware `pak0.pak`
// first when online!). Also supports live drag-and-drop / file-picker `pak0.pak` boot into
// the full Three-Quake engine.
//
// Features:
//   - Classic Quake centered/slight-right sculpted weapon viewmodels (1 Super Shotgun, 2 Rocket Launcher, 3 Thunderbolt)
//   - Procedural canvas PBR albedo + Sobel normal textures (riveted steel, rune stone, brick, concrete, lava)
//   - Recessed sunken lava pit & water moat framed with beveled stone curbs + glowing amber wall torches
//   - Structural brick column collapse (breaking lower bricks collapses unsupported courses into MPM rubble!)
//   - 3 patrolling armored Slipgate Drones (Fe/Au) that spark on hit & explode into molten metal shrapnel
//   - Real AABB wall/bulkhead collision (walk through blasted breaches!), Pointer Lock, A/D strafe, Space jump
//   - Classic dark industrial Quake-style bottom Status Bar HUD (Armor / Health / Ammo / Weapons / Drones)

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { getQuakeMaterialBank } from './ulgQuakeMaterials.js';

function makeProcTexture(size, drawFn) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeNormalFromCanvas(colorTex, strength = 2.0) {
  const src = colorTex.image;
  const w = src.width, h = src.height;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.drawImage(src, 0, 0);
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
      const gx = (smp(x + 1, y - 1) + 2 * smp(x + 1, y) + smp(x + 1, y + 1)) - (smp(x - 1, y - 1) + 2 * smp(x - 1, y) + smp(x - 1, y + 1));
      const gy = (smp(x - 1, y + 1) + 2 * smp(x, y + 1) + smp(x + 1, y + 1)) - (smp(x - 1, y - 1) + 2 * smp(x, y - 1) + smp(x + 1, y - 1));
      let nx = -gx * strength, ny = gy * strength, nz = 1;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const o = (y * w + x) * 4;
      nd[o] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      nd[o + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      nd[o + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      nd[o + 3] = 255;
    }
  }
  const n = new THREE.DataTexture(nd, w, h, THREE.RGBAFormat);
  n.wrapS = THREE.RepeatWrapping;
  n.wrapT = THREE.RepeatWrapping;
  n.colorSpace = THREE.NoColorSpace;
  n.needsUpdate = true;
  return n;
}

function buildArenaTextures() {
  const steel = makeProcTexture(256, (ctx, s) => {
    ctx.fillStyle = '#47433f'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 420; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(95,62,40,0.16)' : 'rgba(20,18,16,0.18)';
      ctx.fillRect((i * 53) % s, (i * 97) % s, 14, 4);
    }
    ctx.strokeStyle = '#1f1d1a'; ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, s - 4, s - 4);
    ctx.beginPath(); ctx.moveTo(0, s / 2); ctx.lineTo(s, s / 2); ctx.moveTo(s / 2, 0); ctx.lineTo(s / 2, s); ctx.stroke();
    ctx.fillStyle = '#857d75';
    for (const [rx, ry] of [[14, 14], [114, 14], [142, 14], [242, 14], [14, 114], [242, 114], [14, 142], [242, 142], [14, 242], [242, 242]]) {
      ctx.beginPath(); ctx.arc(rx, ry, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  });
  const stone = makeProcTexture(256, (ctx, s) => {
    ctx.fillStyle = '#3b3733'; ctx.fillRect(0, 0, s, s);
    for (let row = 0; row < 4; row += 1) {
      const y = row * 64, off = (row % 2) * 64;
      for (let col = -1; col < 3; col += 1) {
        const x = col * 128 + off;
        const shade = 52 + ((row * 17 + col * 31) & 15);
        ctx.fillStyle = `rgb(${shade + 8},${shade + 3},${shade - 2})`;
        ctx.fillRect(x + 3, y + 3, 122, 58);
      }
    }
    ctx.strokeStyle = '#181412'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.moveTo(0, i * 64); ctx.lineTo(s, i * 64); ctx.stroke(); }
  });
  const brick = makeProcTexture(256, (ctx, s) => {
    ctx.fillStyle = '#241b17'; ctx.fillRect(0, 0, s, s);
    for (let row = 0; row < 8; row += 1) {
      const y = row * 32, off = (row % 2) * 32;
      for (let col = -1; col < 5; col += 1) {
        const x = col * 64 + off;
        const r = 112 + ((row * 19 + col * 23) & 23);
        ctx.fillStyle = `rgb(${r},${Math.round(r * 0.44)},${Math.round(r * 0.30)})`;
        ctx.fillRect(x + 2, y + 2, 60, 28);
      }
    }
  });
  const concrete = makeProcTexture(256, (ctx, s) => {
    ctx.fillStyle = '#4c4945'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i += 1) {
      const g = 58 + ((i * 29) & 31);
      ctx.fillStyle = `rgb(${g},${g - 2},${g - 5})`;
      ctx.fillRect((i * 41) % s, (i * 83) % s, 3, 3);
    }
    ctx.strokeStyle = '#282521'; ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, s - 4, s - 4);
    ctx.beginPath(); ctx.moveTo(0, s / 2); ctx.lineTo(s, s / 2); ctx.moveTo(s / 2, 0); ctx.lineTo(s / 2, s); ctx.stroke();
  });
  const lava = makeProcTexture(256, (ctx, s) => {
    ctx.fillStyle = '#330c03'; ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 24; i += 1) {
      const x = (i * 67) % s, y = (i * 113) % s;
      const g = ctx.createRadialGradient(x, y, 4, x, y, 42);
      g.addColorStop(0, '#ffe47a');
      g.addColorStop(0.45, '#ff5a0e');
      g.addColorStop(1, 'rgba(60,10,2,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, 42, 0, Math.PI * 2); ctx.fill();
    }
  });
  return {
    steel: { map: steel, normal: makeNormalFromCanvas(steel, 2.2) },
    stone: { map: stone, normal: makeNormalFromCanvas(stone, 2.4) },
    brick: { map: brick, normal: makeNormalFromCanvas(brick, 2.6) },
    concrete: { map: concrete, normal: makeNormalFromCanvas(concrete, 1.8) },
    lava: { map: lava, normal: makeNormalFromCanvas(lava, 0.8) }
  };
}

export function createFallbackSlipgateArena({
  container = document.body,
  destructionManager,
  propsManager,
  overlay,
  getXrManager = null,
  onHudUpdate = null,
  onVisorCycle = null,
  onPakLoaded = null
}) {
  let attachedDecals = null;
  let attachedVfx = null;
  let attachedProps = propsManager;
  const bank = getQuakeMaterialBank();
  const textures = buildArenaTextures();

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.domElement.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:1;';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x161210);
  scene.fog = new THREE.FogExp2(0x1a1410, 0.00072);

  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.06).texture;
    scene.environmentIntensity = 0.82;
    pmrem.dispose();
  } catch {}

  scene.add(new THREE.HemisphereLight(0xb8d0ee, 0x4b3222, 1.05));
  const keySun = new THREE.DirectionalLight(0xffe5c6, 1.42);
  keySun.position.set(160, -140, 290);
  scene.add(keySun);
  const arenaFill = new THREE.PointLight(0xffd2a1, 20, 740, 0.52);
  arenaFill.position.set(180, 0, 175);
  scene.add(arenaFill);

  const lavaLight = new THREE.PointLight(0xff6418, 28, 520, 0.55);
  lavaLight.position.set(120, 145, 22);
  scene.add(lavaLight);
  const portalLight = new THREE.PointLight(0x38bdf8, 26, 480, 0.55);
  portalLight.position.set(470, 0, 115);
  scene.add(portalLight);
  const muzzleLight = new THREE.PointLight(0xffaa44, 0, 240, 0.55);
  scene.add(muzzleLight);

  const camera = new THREE.PerspectiveCamera(68, window.innerWidth / Math.max(1, window.innerHeight), 4, 4096);
  camera.up.set(0, 0, 1);
  const weaponRim = new THREE.PointLight(0xdce8f8, 12, 95, 0.55);
  weaponRim.position.set(12, 12, -2);
  camera.add(weaponRim);

  // Subtle centered crosshair (+ sibling right-eye crosshair for SBS stereo)
  const crosshair = document.createElement('div');
  crosshair.className = 'fb-crosshair';
  crosshair.style.cssText = 'position:fixed;left:50%;top:45%;transform:translate(-50%,-50%);color:rgba(251,146,60,0.92);font:700 20px/1 ui-monospace,monospace;pointer-events:none;z-index:12;text-shadow:0 0 6px rgba(0,0,0,0.9);';
  crosshair.textContent = '+';
  container.appendChild(crosshair);

  const crosshairR = document.createElement('div');
  crosshairR.id = 'fb-crosshair-r';
  crosshairR.className = 'fb-crosshair fb-crosshair-r';
  crosshairR.style.cssText = 'position:fixed;left:75%;top:45%;transform:translate(-50%,-50%);color:rgba(251,146,60,0.92);font:700 20px/1 ui-monospace,monospace;pointer-events:none;z-index:12;text-shadow:0 0 6px rgba(0,0,0,0.9);';
  crosshairR.textContent = '+';
  container.appendChild(crosshairR);

  // Classic Quake centered/slight-right sculpted weapon viewmodels (NO flat black octagon facing camera!)
  const makePart = (geo, mat, pos, rot = null) => {
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    return m;
  };
  const weaponPivot = new THREE.Group();
  const gunMat = new THREE.MeshStandardMaterial({ color: 0x4b5360, metalness: 0.78, roughness: 0.32, normalMap: textures.steel.normal, normalScale: new THREE.Vector2(0.35, 0.35) });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc27b2d, metalness: 0.8, roughness: 0.34 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, metalness: 0.08, roughness: 0.8 });
  const coilMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 2.0, metalness: 0.4, roughness: 0.2 });

  // 1: Double-Barrel Super Shotgun
  const shotgunMesh = new THREE.Group();
  shotgunMesh.add(makePart(new THREE.BoxGeometry(5.2, 2.8, 12), woodMat, [0, -1.8, 2]));
  shotgunMesh.add(makePart(new THREE.BoxGeometry(4.4, 3.0, 9), brassMat, [0, 0.0, -3]));
  shotgunMesh.add(makePart(new THREE.CylinderGeometry(1.15, 1.15, 18, 12), gunMat, [-1.25, 1.2, -13], [Math.PI * 0.5, 0, 0]));
  shotgunMesh.add(makePart(new THREE.CylinderGeometry(1.15, 1.15, 18, 12), gunMat, [1.25, 1.2, -13], [Math.PI * 0.5, 0, 0]));
  shotgunMesh.add(makePart(new THREE.BoxGeometry(4.8, 0.9, 2.6), brassMat, [0, 1.2, -10]));

  // 2: Sculpted Quake Rocket Launcher (rear breech, heat shield, ammo drum, sight rail)
  const rocketMesh = new THREE.Group();
  rocketMesh.add(makePart(new THREE.BoxGeometry(5.4, 5.2, 16), gunMat, [0, -0.4, -2]));
  rocketMesh.add(makePart(new THREE.BoxGeometry(6.0, 1.2, 10), brassMat, [0, 2.5, -5]));
  rocketMesh.add(makePart(new THREE.CylinderGeometry(2.0, 2.2, 14, 14), gunMat, [0, 0.2, -14], [Math.PI * 0.5, 0, 0]));
  rocketMesh.add(makePart(new THREE.CylinderGeometry(2.55, 2.55, 3.2, 14), brassMat, [0, 0.2, -19], [Math.PI * 0.5, 0, 0]));
  rocketMesh.add(makePart(new THREE.CylinderGeometry(1.5, 1.5, 5.0, 12), brassMat, [3.0, -0.6, -6], [0, 0, Math.PI * 0.5]));
  rocketMesh.add(makePart(new THREE.BoxGeometry(0.6, 1.8, 1.2), coilMat, [0, 3.3, -15]));

  // 3: Thunderbolt Lightning Gun
  const lightningMesh = new THREE.Group();
  lightningMesh.add(makePart(new THREE.BoxGeometry(4.8, 3.8, 14), gunMat, [0, -0.6, -2]));
  lightningMesh.add(makePart(new THREE.CylinderGeometry(1.2, 1.2, 15, 12), coilMat, [0, 0.9, -12], [Math.PI * 0.5, 0, 0]));
  lightningMesh.add(makePart(new THREE.BoxGeometry(0.9, 1.4, 11), brassMat, [-1.9, 0.8, -11]));
  lightningMesh.add(makePart(new THREE.BoxGeometry(0.9, 1.4, 11), brassMat, [1.9, 0.8, -11]));
  const muzzleStar = makePart(new THREE.SphereGeometry(2.6, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffdf7a }), [0, 0.6, -22]);
  muzzleStar.visible = false;

  weaponPivot.add(shotgunMesh, rocketMesh, lightningMesh, muzzleStar);
  weaponPivot.position.set(1.6, -7.8, -14.5);
  camera.add(weaponPivot);
  scene.add(camera);

  let activeWeapon = 2;
  let weaponRecoil = 0;
  let muzzleTimer = 0;
  let health = 100;
  let armor = 100;
  let ammo = { 1: 25, 2: 50, 3: 100 };

  const setWeapon = (w) => {
    activeWeapon = w === 1 || w === 3 ? w : 2;
    shotgunMesh.visible = activeWeapon === 1;
    rocketMesh.visible = activeWeapon === 2;
    lightningMesh.visible = activeWeapon === 3;
    return activeWeapon;
  };
  setWeapon(2);

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', resize);

  destructionManager.resetLevel([0, 0, 0]);
  destructionManager.setWorldBounds([-420, -320, -40], [660, 320, 280]);

  const registerBox = (x, y, z, w, d, h, texName, opts = {}) => {
    const info = bank.getMaterialInfo(opts.matKey);
    const texPack = opts.texPack || null;
    const mat = new THREE.MeshPhysicalMaterial({
      color: texPack ? new THREE.Color(0xffffff) : new THREE.Color(info.albedoHex),
      map: texPack ? texPack.map : null,
      normalMap: texPack ? texPack.normal : null,
      normalScale: texPack ? new THREE.Vector2(opts.nScale ?? 0.8, opts.nScale ?? 0.8) : new THREE.Vector2(0, 0),
      metalness: info.metallic * 0.85,
      roughness: Math.max(0.18, Math.min(0.95, info.roughness)),
      transparent: Boolean(opts.transparent),
      opacity: opts.opacity ?? 1,
      emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
      emissiveMap: opts.emissiveMap || null,
      emissiveIntensity: opts.emissiveIntensity ?? 0
    });
    const geo = new THREE.BoxGeometry(w, d, h);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    scene.add(mesh);

    const posAttr = geo.attributes.position;
    const idxAttr = geo.index;
    const count = idxAttr ? idxAttr.count : posAttr.count;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const vi = idxAttr ? idxAttr.getX(i) : i;
      arr[i * 3 + 0] = posAttr.getX(vi) + x;
      arr[i * 3 + 1] = posAttr.getY(vi) + y;
      arr[i * 3 + 2] = posAttr.getZ(vi) + z;
    }
    const rec = { mesh, x, y, z, w, d, h, broken: false, matKey: opts.matKey };
    destructionManager.registerSurfaceInstance({
      mesh: {
        setVisibleAt(_id, vis) {
          mesh.visible = vis;
          rec.broken = !vis;
          opts.onVisChange?.(!vis, rec);
        }
      },
      instanceId: 0,
      texName,
      positionsF32: arr
    });
    return rec;
  };

  // Floor split cleanly around recessed sunken water moat (left y<0) & lava pit (right y>0)
  registerBox(180, 0, -32, 860, 560, 16, 'city1_7', { matKey: 'Ca3SiO5', texPack: textures.concrete });
  registerBox(180, 0, 240, 860, 560, 18, 'stone1_1', { matKey: 'KAlSi3O8', texPack: textures.stone });
  registerBox(180, -268, 104, 860, 24, 264, 'stone1_1', { matKey: 'KAlSi3O8', texPack: textures.stone });
  registerBox(180, 268, 104, 860, 24, 264, 'stone1_1', { matKey: 'KAlSi3O8', texPack: textures.stone });
  registerBox(596, 0, 104, 24, 560, 264, 'metal1_1', { matKey: 'Fe', texPack: textures.steel });
  registerBox(-236, 0, 104, 24, 560, 264, 'stone1_1', { matKey: 'KAlSi3O8', texPack: textures.stone });

  // Vaulted archway ribs + glowing amber wall torches
  const torchMat = new THREE.MeshBasicMaterial({ color: 0xffc857 });
  for (const ax of [120, 310, 440]) {
    registerBox(ax, -195, 110, 26, 95, 240, 'metal1_1', { matKey: 'Fe', texPack: textures.steel });
    registerBox(ax, 195, 110, 26, 95, 240, 'metal1_1', { matKey: 'Fe', texPack: textures.steel });
    registerBox(ax, 0, 212, 26, 480, 44, 'metal1_1', { matKey: 'Fe', texPack: textures.steel });
    for (const sy of [-144, 144]) {
      scene.add(makePart(new THREE.CylinderGeometry(2.2, 3.0, 22, 6), brassMat, [ax - 15, sy, 86], [Math.PI * 0.5, 0, 0]));
      scene.add(makePart(new THREE.SphereGeometry(5.0, 8, 8), torchMat, [ax - 15, sy, 100]));
    }
  }
  registerBox(390, 0, 128, 68, 490, 10, 'metal1_1', { matKey: 'Fe', texPack: textures.steel });

  // Rotating Slipgate portal ring
  const slipgateGroup = new THREE.Group();
  slipgateGroup.position.set(540, 0, 92);
  slipgateGroup.rotation.y = Math.PI * 0.5;
  slipgateGroup.add(new THREE.Mesh(new THREE.TorusGeometry(62, 7.5, 12, 32), new THREE.MeshStandardMaterial({ color: 0x3f434a, metalness: 0.9, roughness: 0.25 })));
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(48, 3.2, 8, 28), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 2.2 }));
  slipgateGroup.add(ringB, new THREE.Mesh(new THREE.CircleGeometry(46, 28), new THREE.MeshBasicMaterial({ color: 0x0c4a6e, transparent: true, opacity: 0.72, side: THREE.DoubleSide })));
  scene.add(slipgateGroup);

  // Destructible interior bulkhead WITH structural gravity (no floating bricks!)
  const brickCols = [[], []];
  const handleBrickCollapse = (colIdx, brokenRow) => {
    for (let r = brokenRow + 1; r < brickCols[colIdx].length; r += 1) {
      const above = brickCols[colIdx][r];
      if (!above.broken) {
        above.broken = true;
        above.mesh.visible = false;
        const uPos = destructionManager.quakeToUlgPos([above.x, above.y, above.z]);
        const pos = [], vel = [];
        for (let k = 0; k < 10; k += 1) {
          pos.push([uPos[0] + (Math.random() - 0.5) * 0.8, uPos[1] + (Math.random() - 0.5) * 0.8, uPos[2] + (Math.random() - 0.5) * 0.4]);
          vel.push([(Math.random() - 0.5) * 3, -1.5, (Math.random() - 0.5) * 3]);
        }
        overlay?.physics?.spawnMpmCluster({ positions: pos, velocities: vel, matKeyOrId: 'Al2FeSi4O13', tempK: 310, radiusM: 0.048, damageInit: 0.8 });
      }
    }
  };
  for (let row = 0; row < 3; row += 1) {
    brickCols[0].push(registerBox(240, -142, 5 + row * 60, 24, 138, 58, 'wbrick1_4', {
      matKey: 'Al2FeSi4O13', texPack: textures.brick, onVisChange: (brk) => { if (brk) handleBrickCollapse(0, row); }
    }));
    brickCols[1].push(registerBox(240, 142, 5 + row * 60, 24, 138, 58, 'wbrick1_4', {
      matKey: 'Al2FeSi4O13', texPack: textures.brick, onVisChange: (brk) => { if (brk) handleBrickCollapse(1, row); }
    }));
  }
  const lintel = registerBox(240, 0, 140, 22, 136, 48, 'metal1_1', { matKey: 'Fe', texPack: textures.steel });
  const glassPane = registerBox(240, 0, 62, 10, 118, 92, 'window1_1', { matKey: 'SiO2', transparent: true, opacity: 0.34 });

  // Sunken-look framed water canal & glowing lava pit (with beveled stone curbs!)
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x57534e, normalMap: textures.stone.normal, roughness: 0.85 });
  for (const cy of [-145, 145]) {
    scene.add(makePart(new THREE.BoxGeometry(172, 10, 9), curbMat, [120, cy - 60, -21]));
    scene.add(makePart(new THREE.BoxGeometry(172, 10, 9), curbMat, [120, cy + 60, -21]));
    scene.add(makePart(new THREE.BoxGeometry(10, 130, 9), curbMat, [35, cy, -21]));
    scene.add(makePart(new THREE.BoxGeometry(10, 130, 9), curbMat, [205, cy, -21]));
  }
  registerBox(120, -145, -23, 160, 112, 3, '*water2', { matKey: 'H2O', transparent: true, opacity: 0.7 });
  registerBox(120, 145, -23, 160, 112, 3, '*lava1', { matKey: 'FeMgSiO4', texPack: textures.lava, emissive: 0xff5a12, emissiveMap: textures.lava.map, emissiveIntensity: 1.5 });

  // 3 Patrolling Armored Slipgate Drones (Fe/Au) that spark & shatter into ULG2 MPM shards!
  const drones = [];
  const droneChassisGeo = new THREE.OctahedronGeometry(16, 1);
  const droneEyeMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
  for (const spec of [
    { x: 185, y: 0, z: 68, amp: 88, spd: 1.1, hp: 50 },
    { x: 350, y: -60, z: 96, amp: 100, spd: 0.85, hp: 70 },
    { x: 465, y: 40, z: 102, amp: 90, spd: 1.25, hp: 70 }
  ]) {
    const g = new THREE.Group();
    const chassis = new THREE.Mesh(droneChassisGeo, new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.86, roughness: 0.28 }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(20, 2.2, 6, 16), brassMat);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(5.5, 8, 8), droneEyeMat);
    eye.position.x = -14;
    g.add(chassis, ring, eye);
    g.position.set(spec.x, spec.y, spec.z);
    scene.add(g);
    drones.push({ ...spec, maxHp: spec.hp, baseY: spec.y, group: g, alive: true, posQ: [spec.x, spec.y, spec.z], flash: 0 });
  }

  const damageDronesAt = (posQ, radiusQ, dmg) => {
    let killed = 0;
    for (const d of drones) {
      if (!d.alive) continue;
      const dist = Math.hypot(d.posQ[0] - posQ[0], d.posQ[1] - posQ[1], d.posQ[2] - posQ[2]);
      if (dist <= radiusQ + 22) {
        d.hp -= dmg;
        d.flash = 0.16;
        if (d.hp <= 0) {
          d.alive = false;
          d.group.visible = false;
          killed += 1;
          const uP = destructionManager.quakeToUlgPos(d.posQ);
          const pos = [], vel = [];
          for (let i = 0; i < 24; i += 1) {
            pos.push([uP[0], uP[1], uP[2]]);
            vel.push([(Math.random() - 0.5) * 12, 2 + Math.random() * 6, (Math.random() - 0.5) * 12]);
          }
          overlay?.physics?.spawnMpmCluster({ positions: pos, velocities: vel, matKeyOrId: 'Fe', tempK: 1980, radiusM: 0.04, damageInit: 0.9 });
          destructionManager.applyImpact({ posQ: d.posQ, radiusQ: 82, blastEnergyJ: 4.5e5, heatJ: 4.2e6, peakPressurePa: 1.8e6, weaponKind: 'explosion' });
        }
      }
    }
    return killed;
  };

  // Showcase reactive props (barrels/sodium/crates)
  propsManager.clearProps();
  if (scene.children.indexOf(propsManager.group) < 0) scene.add(propsManager.group);
  propsManager.spawnShowcasePropsAround([0, 0, 32], [1, 0, 0]);
  overlay?.recenterPhysicsWindow([0, 0, 32]);

  // Live glowing rocket projectiles
  const rockets = [];
  const rocketGeo = new THREE.SphereGeometry(5.5, 8, 8);
  const rocketMat = new THREE.MeshBasicMaterial({ color: 0xffaa33 });

  // Classic dark industrial Quake-style bottom Status Bar HUD
  const statusBar = document.createElement('div');
  statusBar.className = 'fb-status-bar';
  statusBar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:66px;z-index:22;display:flex;align-items:center;justify-content:center;gap:28px;background:linear-gradient(180deg,rgba(26,20,16,0.95),rgba(14,11,9,0.98));border-top:2px solid #574534;font:800 18px/1 ui-monospace,monospace;color:#f59e0b;letter-spacing:0.06em;';
  statusBar.innerHTML =
    `<div><small style="display:block;font-size:9px;color:#a89a8c">ARMOR</small><span id="fb-armor">100</span></div>` +
    `<div><small style="display:block;font-size:9px;color:#a89a8c">HEALTH</small><span id="fb-health" style="color:#f87171">100</span></div>` +
    `<div><small style="display:block;font-size:9px;color:#a89a8c">AMMO</small><span id="fb-ammo">50</span></div>` +
    `<div><small style="display:block;font-size:9px;color:#a89a8c">WEAPONS</small><span id="fb-wpn" style="color:#e2e8f0">1·[2]·3</span></div>` +
    `<div><small style="display:block;font-size:9px;color:#a89a8c">DRONES</small><span id="fb-drones" style="color:#38bdf8">3</span></div>`;
  container.appendChild(statusBar);

  // Notice banner + real live drag-and-drop / picker pak0.pak loader
  const banner = document.createElement('div');
  banner.className = 'fb-banner';
  banner.style.cssText = 'position:fixed;left:12px;top:12px;z-index:25;padding:7px 11px;border-radius:8px;background:rgba(12,17,28,0.86);border:1px solid rgba(251,146,60,0.45);color:#e2e8f0;font:600 11px/1.3 ui-sans-serif,system-ui,sans-serif;display:flex;align-items:center;gap:8px;';
  banner.innerHTML = '<span>Slipgate Arena (Offline) · Drop or</span><label style="cursor:pointer;color:#fb923c;text-decoration:underline;">Load pak0.pak<input type="file" accept=".pak" style="display:none" id="pak-upload"/></label>';
  container.appendChild(banner);
  const handlePakFile = async (file) => {
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const hdr = new DataView(buf.slice(0, 12));
      const magic = String.fromCharCode(hdr.getUint8(0), hdr.getUint8(1), hdr.getUint8(2), hdr.getUint8(3));
      if (magic !== 'PACK') {
        banner.querySelector('span').textContent = `${file.name} is not a valid Quake PACK file`;
        return;
      }
      if (onPakLoaded) {
        banner.querySelector('span').textContent = `Booting ${file.name}...`;
        await onPakLoaded(file.name, buf);
      } else {
        banner.querySelector('span').textContent = `Verified ${file.name} (${Math.floor(hdr.getInt32(8, true) / 64)} entries)`;
      }
    } catch {
      banner.querySelector('span').textContent = `Could not load ${file.name}`;
    }
  };
  banner.querySelector('#pak-upload')?.addEventListener('change', (ev) => void handlePakFile(ev.target.files?.[0]));
  const onDrop = (e) => { e.preventDefault(); void handlePakFile(e.dataTransfer?.files?.[0]); };
  const onDragOver = (e) => e.preventDefault();
  window.addEventListener('drop', onDrop);
  window.addEventListener('dragover', onDragOver);

  const originQ = [0, 0, 36];
  let playerVz = 0;
  let onGround = true;
  let yaw = 0;
  let pitch = -0.05;
  let rightDragging = false;
  let lastX = 0, lastY = 0;
  const keys = new Set();

  const lockHint = document.createElement('div');
  lockHint.className = 'fb-lock-hint';
  lockHint.style.cssText = 'position:fixed;left:50%;bottom:74px;transform:translateX(-50%);z-index:24;padding:5px 12px;border-radius:999px;background:rgba(11,15,24,0.82);border:1px solid rgba(251,146,60,0.45);color:#f1f5f9;font:600 11px/1.2 ui-sans-serif,system-ui,sans-serif;pointer-events:none;transition:opacity 0.15s ease;';
  lockHint.textContent = 'Click to lock mouse · WASD Strafe · Space Jump · LMB Fire · RMB Alt-Blast · Wheel/1-3 Guns · Esc Unlock';
  container.appendChild(lockHint);
  const onPlChange = () => { lockHint.style.opacity = document.pointerLockElement === renderer.domElement ? '0' : '1'; };
  document.addEventListener('pointerlockchange', onPlChange);

  const getForward = () => [Math.cos(pitch) * Math.cos(yaw), Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch)];
  const getUp = () => [0, 0, 1];

  function fireShotgun() {
    if (ammo[1] <= 0) { weaponRecoil = 0.15; return { dryFire: true }; }
    weaponRecoil = 1.0; muzzleTimer = 0.09; ammo[1] = Math.max(0, ammo[1] - 1);
    const fwd = getForward();
    let last = null;
    for (let i = 0; i < 4; i += 1) {
      const jitter = [fwd[0] + (Math.random() - 0.5) * 0.08, fwd[1] + (Math.random() - 0.5) * 0.08, fwd[2] + (Math.random() - 0.5) * 0.08];
      const hit = destructionManager.inspectRay(originQ, jitter, 580);
      if (hit) {
        damageDronesAt(hit.hitPosQ, 48, 12);
        last = destructionManager.applyImpact({ posQ: hit.hitPosQ, radiusQ: 34, blastEnergyJ: 5.5e4, heatJ: 8.5e4, peakPressurePa: 5.2e5, weaponKind: 'bullet', viewerPosQ: originQ });
      }
    }
    return last;
  }

  function fireRocket() {
    if (ammo[2] <= 0) { weaponRecoil = 0.15; return { dryFire: true }; }
    weaponRecoil = 1.25; muzzleTimer = 0.12; ammo[2] = Math.max(0, ammo[2] - 1);
    const fwd = getForward();
    const posQ = [originQ[0] + fwd[0] * 28, originQ[1] + fwd[1] * 28, originQ[2] + fwd[2] * 28 - 4];
    const mesh = new THREE.Mesh(rocketGeo, rocketMat);
    mesh.position.set(posQ[0], posQ[1], posQ[2]);
    scene.add(mesh);
    rockets.push({ mesh, posQ, velQ: [fwd[0] * 680, fwd[1] * 680, fwd[2] * 680], ttlS: 2.2 });
    return { launched: true };
  }

  let lastBlastAt = -10;
  function fireBlast({ bypassCooldown = false } = {}) {
    const nowS = performance.now() / 1000;
    if (!bypassCooldown && nowS - lastBlastAt < 0.35) return null;
    lastBlastAt = nowS;
    weaponRecoil = 1.2; muzzleTimer = 0.12;
    const fwd = getForward();
    const hit = destructionManager.inspectRay(originQ, fwd, 560);
    const posQ = hit ? hit.hitPosQ : [originQ[0] + fwd[0] * 180, originQ[1] + fwd[1] * 180, originQ[2] + fwd[2] * 180];
    damageDronesAt(posQ, 110, 45);
    return destructionManager.applyImpact({ posQ, radiusQ: 98, blastEnergyJ: 6.5e5, heatJ: 5.0e6, peakPressurePa: 2.3e6, forceCarve: true, weaponKind: 'explosion', viewerPosQ: originQ });
  }

  function fireLightning() {
    if (ammo[3] <= 0) { weaponRecoil = 0.15; return { dryFire: true }; }
    weaponRecoil = 0.7; muzzleTimer = 0.10; ammo[3] = Math.max(0, ammo[3] - 1);
    const fwd = getForward();
    const hit = destructionManager.inspectRay(originQ, fwd, 560);
    const posQ = hit ? hit.hitPosQ : [originQ[0] + fwd[0] * 180, originQ[1] + fwd[1] * 180, originQ[2] + fwd[2] * 180];
    damageDronesAt(posQ, 74, 28);
    return destructionManager.applyImpact({ posQ, radiusQ: 62, blastEnergyJ: 2.0e5, heatJ: 2.8e6, peakPressurePa: 1.0e6, weaponKind: 'lightning', viewerPosQ: originQ });
  }

  function fireActiveWeapon() {
    if (activeWeapon === 1) return fireShotgun();
    if (activeWeapon === 3) return fireLightning();
    return fireRocket();
  }

  const onDown = (e) => {
    if (e.target !== renderer.domElement) return;
    if (document.pointerLockElement !== renderer.domElement) {
      if (e.button === 0) { renderer.domElement.requestPointerLock?.(); return; }
      if (e.button === 2) { rightDragging = true; lastX = e.clientX; lastY = e.clientY; return; }
    }
    if (e.button === 2) { fireBlast(); return; }
    if (e.button === 0) fireActiveWeapon();
  };
  const onMove = (e) => {
    if (document.pointerLockElement === renderer.domElement) {
      yaw -= e.movementX * 0.0026;
      pitch = Math.max(-1.25, Math.min(1.25, pitch - e.movementY * 0.0026));
    } else if (rightDragging) {
      yaw -= (e.clientX - lastX) * 0.005;
      pitch = Math.max(-1.25, Math.min(1.25, pitch - (e.clientY - lastY) * 0.005));
      lastX = e.clientX; lastY = e.clientY;
    }
  };
  const onUp = (e) => { if (e.button === 2) rightDragging = false; };
  const onWheel = (e) => {
    if (e.deltaY === 0) return;
    e.preventDefault();
    const order = [1, 2, 3];
    setWeapon(order[(order.indexOf(activeWeapon) + (e.deltaY > 0 ? 1 : 2)) % 3]);
  };
  const isFormEl = (el) => el && ['SELECT', 'INPUT', 'TEXTAREA'].includes(el.tagName);
  const onKeyDown = (e) => {
    if (isFormEl(e.target) || isFormEl(document.activeElement)) return;
    if ((e.code === 'Space' || e.code === 'Enter') && (e.target?.tagName === 'BUTTON' || document.activeElement?.tagName === 'BUTTON')) return;
    keys.add(e.code);
    if (e.code === 'Digit1') setWeapon(1);
    if (e.code === 'Digit2') setWeapon(2);
    if (e.code === 'Digit3') setWeapon(3);
    if (e.code === 'KeyE') fireBlast();
    if (e.code === 'KeyL') fireLightning();
    if (e.code === 'Space' && onGround) { e.preventDefault(); playerVz = 270; onGround = false; }
  };
  const onKeyUp = (e) => keys.delete(e.code);
  const onBlur = () => { keys.clear(); rightDragging = false; };
  const onContextMenu = (e) => e.preventDefault();

  renderer.domElement.addEventListener('contextmenu', onContextMenu);
  renderer.domElement.addEventListener('mousedown', onDown);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  let lastT = performance.now() / 1000;
  let touchMove = { x: 0, y: 0 };
  let lastHazardAt = -10;
  let lastXrFire = false;
  let lastXrAlt = false;
  let lastXrJump = false;
  let lastXrVisor = false;

  const tick = () => {
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, Math.max(0.001, now - lastT));
    lastT = now;

    ringB.rotation.z = now * 1.4;
    lavaLight.intensity = 28 + Math.sin(now * 6.5) * 6;
    portalLight.intensity = 26 + Math.sin(now * 4.2) * 5;

    let aliveDrones = 0;
    let droneHit = false;
    for (const d of drones) {
      if (!d.alive) continue;
      aliveDrones += 1;
      d.posQ[1] = d.baseY + Math.sin(now * d.spd + d.x * 0.01) * d.amp;
      d.posQ[2] = d.z + Math.sin(now * 2.2 + d.x) * 8;
      d.group.position.set(d.posQ[0], d.posQ[1], d.posQ[2]);
      d.group.rotation.z = now * 1.4;
      if (d.flash > 0) d.flash = Math.max(0, d.flash - dt);
      if (Math.hypot(d.posQ[0] - originQ[0], d.posQ[1] - originQ[1], d.posQ[2] - originQ[2]) < 42) {
        droneHit = true;
      }
    }

    for (let i = rockets.length - 1; i >= 0; i -= 1) {
      const r = rockets[i];
      r.ttlS -= dt;
      const nx = r.posQ[0] + r.velQ[0] * dt;
      const ny = r.posQ[1] + r.velQ[1] * dt;
      const nz = r.posQ[2] + r.velQ[2] * dt;
      const hit = destructionManager.inspectRay(r.posQ, r.velQ, 38);
      if (hit || r.ttlS <= 0 || nx > 575 || nx < -215 || Math.abs(ny) > 250 || nz < -20 || nz > 225) {
        const boomQ = hit ? hit.hitPosQ : [nx, ny, nz];
        damageDronesAt(boomQ, 110, 55);
        destructionManager.applyImpact({ posQ: boomQ, radiusQ: 98, blastEnergyJ: 6.5e5, heatJ: 5.0e6, peakPressurePa: 2.3e6, forceCarve: true, weaponKind: 'explosion' });
        scene.remove(r.mesh);
        rockets.splice(i, 1);
      } else {
        r.posQ[0] = nx; r.posQ[1] = ny; r.posQ[2] = nz;
        r.mesh.position.set(nx, ny, nz);
      }
    }

    const xrMgr = getXrManager?.() || null;
    const xrIn = xrMgr?.pollInput?.(dt) || null;
    if (xrIn) {
      if (xrIn.snapTurnRad !== 0) yaw += xrIn.snapTurnRad;
      if (xrIn.jump && !lastXrJump && onGround) { playerVz = 270; onGround = false; }
      if (xrIn.fire && !lastXrFire) fireActiveWeapon();
      if (xrIn.altFire && !lastXrAlt) fireLightning();
      if (xrIn.buttonB && !lastXrVisor) onVisorCycle?.();
      lastXrFire = xrIn.fire;
      lastXrAlt = xrIn.altFire;
      lastXrJump = xrIn.jump;
      lastXrVisor = xrIn.buttonB;
    }

    const fwd = getForward();
    const fLen = Math.hypot(fwd[0], fwd[1]) || 1;
    const fx = fwd[0] / fLen, fy = fwd[1] / fLen;
    const rx = fy, ry = -fx;
    const inWater = originQ[0] > 40 && originQ[0] < 200 && originQ[1] < -88 && originQ[1] > -200 && originQ[2] < 48;
    const inLava = originQ[0] > 40 && originQ[0] < 200 && originQ[1] > 88 && originQ[1] < 200 && originQ[2] < 48;
    if ((inLava || droneHit) && now - lastHazardAt > 0.65) {
      lastHazardAt = now;
      const dmg = inLava ? 12 : 8;
      const absorbed = Math.min(armor, Math.ceil(dmg * 0.5));
      armor -= absorbed;
      health = Math.max(10, health - (dmg - absorbed));
    }
    const spd = (inWater ? 150 : 250) * dt;
    let mx = touchMove.x + (xrIn?.moveX || 0);
    let my = touchMove.y + (xrIn?.moveY || 0);
    if (keys.has('KeyW') || keys.has('ArrowUp')) my += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) my -= 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
    const candX = Math.max(-200, Math.min(545, originQ[0] + (fx * my + rx * mx) * spd));
    const candY = Math.max(-230, Math.min(230, originQ[1] + (fy * my + ry * mx) * spd));

    // Closed-seam collision against bulkhead glass, lintel & flanking brick columns with smooth wall sliding
    const hitsBulkhead = (x, y) => {
      const hitGlass = !glassPane.broken && Math.abs(x - 240) < 22 && Math.abs(y) < 72 && originQ[2] < 108;
      const hitLintel = !lintel.broken && Math.abs(x - 240) < 24 && Math.abs(y) < 72 && originQ[2] > 116;
      const hitLeftBrick = brickCols[0].some((b) => !b.broken && Math.abs(x - 240) < 26 && Math.abs(y - b.y) < 74 && Math.abs(originQ[2] - b.z) < 42);
      const hitRightBrick = brickCols[1].some((b) => !b.broken && Math.abs(x - 240) < 26 && Math.abs(y - b.y) < 74 && Math.abs(originQ[2] - b.z) < 42);
      return hitGlass || hitLintel || hitLeftBrick || hitRightBrick;
    };
    if (!hitsBulkhead(candX, originQ[1])) originQ[0] = candX;
    if (!hitsBulkhead(originQ[0], candY)) originQ[1] = candY;
    if (!onGround) {
      playerVz -= 800 * dt;
      originQ[2] += playerVz * dt;
      if (originQ[2] <= 36) { originQ[2] = 36; playerVz = 0; onGround = true; }
    }

    camera.position.set(originQ[0], originQ[1], originQ[2]);
    camera.lookAt(originQ[0] + fwd[0] * 100, originQ[1] + fwd[1] * 100, originQ[2] + fwd[2] * 100);

    if (weaponRecoil > 0) weaponRecoil = Math.max(0, weaponRecoil - dt * 5.2);
    if (muzzleTimer > 0) {
      muzzleTimer = Math.max(0, muzzleTimer - dt);
      muzzleStar.visible = true;
      muzzleStar.rotation.z = now * 22;
      muzzleLight.position.set(originQ[0] + fwd[0] * 24, originQ[1] + fwd[1] * 24, originQ[2] + fwd[2] * 24);
      muzzleLight.intensity = 30 * (muzzleTimer / 0.12);
    } else {
      muzzleStar.visible = false;
      muzzleLight.intensity = 0;
    }
    const xrMode = xrMgr?.getMode?.() || 'flat';
    const sbsStereo = xrMode === 'stereo-preview' && !renderer.xr.isPresenting;
    const moveMag = Math.min(1, Math.hypot(mx, my));
    weaponPivot.position.set(1.6 + Math.sin(now * 6) * 0.4 * moveMag, -7.8 + Math.abs(Math.cos(now * 6)) * 0.4 * moveMag, (sbsStereo ? -18.5 : -14.5) + weaponRecoil * 3.8);

    const elArmor = document.getElementById('fb-armor');
    if (elArmor) elArmor.textContent = String(armor);
    const elHealth = document.getElementById('fb-health');
    if (elHealth) elHealth.textContent = String(health);
    const elAmmo = document.getElementById('fb-ammo');
    if (elAmmo) elAmmo.textContent = String(ammo[activeWeapon]);
    const elWpn = document.getElementById('fb-wpn');
    if (elWpn) elWpn.textContent = [1, 2, 3].map((n) => n === activeWeapon ? `[${n}]` : String(n)).join('·');
    const elDrones = document.getElementById('fb-drones');
    if (elDrones) elDrones.textContent = String(aliveDrones);

    const rawIpd = xrMgr?.ipdM;
    const resolvedIpdM = (rawIpd !== null && rawIpd !== undefined && rawIpd !== '' && Number.isFinite(Number(rawIpd)) && Number(rawIpd) >= 0)
      ? Math.min(0.25, Number(rawIpd))
      : 0.064;
    const cssWCheck = renderer.domElement.clientWidth || window.innerWidth || 1280;
    if (sbsStereo && cssWCheck >= 2) {
      const cssW = cssWCheck;
      const cssH = renderer.domElement.clientHeight || window.innerHeight || 720;
      const dpr = renderer.getPixelRatio();
      const fullW = Math.max(2, Math.round(cssW * dpr));
      const fullH = Math.max(1, Math.round(cssH * dpr));
      const halfPx = Math.floor(fullW * 0.5);
      const cssHalfW = halfPx / dpr;
      const prevAspect = camera.aspect;
      const prevAutoClear = renderer.autoClear;
      const halfIpdQ = resolvedIpdM * 0.5 * 37.5;
      camera.aspect = Math.max(0.25, halfPx / fullH);
      camera.updateProjectionMatrix();
      renderer.autoClear = false;
      renderer.setScissorTest(true);

      camera.position.set(originQ[0] - rx * halfIpdQ, originQ[1] - ry * halfIpdQ, originQ[2]);
      camera.lookAt(originQ[0] - rx * halfIpdQ + fwd[0] * 100, originQ[1] - ry * halfIpdQ + fwd[1] * 100, originQ[2] + fwd[2] * 100);
      renderer.setViewport(0, 0, cssHalfW, cssH);
      renderer.setScissor(0, 0, cssHalfW, cssH);
      renderer.clear();
      renderer.render(scene, camera);

      camera.position.set(originQ[0] + rx * halfIpdQ, originQ[1] + ry * halfIpdQ, originQ[2]);
      camera.lookAt(originQ[0] + rx * halfIpdQ + fwd[0] * 100, originQ[1] + ry * halfIpdQ + fwd[1] * 100, originQ[2] + fwd[2] * 100);
      renderer.setViewport(cssHalfW, 0, cssW - cssHalfW, cssH);
      renderer.setScissor(cssHalfW, 0, cssW - cssHalfW, cssH);
      renderer.clear();
      renderer.render(scene, camera);

      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, cssW, cssH);
      renderer.autoClear = prevAutoClear;
      camera.aspect = prevAspect;
      camera.updateProjectionMatrix();
      camera.position.set(originQ[0], originQ[1], originQ[2]);
      camera.lookAt(originQ[0] + fwd[0] * 100, originQ[1] + fwd[1] * 100, originQ[2] + fwd[2] * 100);
    } else {
      renderer.render(scene, camera);
    }
    if (xrMode !== 'immersive-vr') {
      const probes = overlay?.updateAndRender({
        dtS: dt,
        vieworgQ: originQ,
        vpnQ: fwd,
        vupQ: getUp(),
        fovYDeg: camera.fov,
        entityProbesQ: [originQ],
        clipBottomHud: true,
        clipBottomHudPx: 66,
        stereoActive: sbsStereo,
        ipdM: resolvedIpdM
      });
      onHudUpdate?.({ dt, originQ, fwd, probes });
    } else {
      onHudUpdate?.({ dt, originQ, fwd, probes: [] });
    }
  };
  renderer.setAnimationLoop(tick);

  const resetArena = () => {
    for (const col of brickCols) {
      for (const b of col) { b.broken = false; b.mesh.visible = true; }
    }
    glassPane.broken = false; glassPane.mesh.visible = true;
    lintel.broken = false; lintel.mesh.visible = true;
    for (const d of drones) {
      d.alive = true;
      d.hp = d.maxHp;
      d.flash = 0;
      d.group.visible = true;
      d.posQ = [d.x, d.baseY, d.z];
      d.group.position.set(d.x, d.baseY, d.z);
    }
    for (const r of rockets) scene.remove(r.mesh);
    rockets.length = 0;
    originQ[0] = 0; originQ[1] = 0; originQ[2] = 36;
    yaw = 0;
    pitch = -0.05;
    playerVz = 0;
    onGround = true;
    weaponRecoil = 0;
    muzzleTimer = 0;
    muzzleStar.visible = false;
    muzzleLight.intensity = 0;
    lastHazardAt = -10;
    lastBlastAt = -10;
    lastXrFire = false;
    lastXrAlt = false;
    lastXrJump = false;
    lastXrVisor = false;
    rightDragging = false;
    touchMove = { x: 0, y: 0 };
    keys.clear();
    setWeapon(2);
    ammo = { 1: 25, 2: 50, 3: 100 };
    health = 100;
    armor = 100;
    attachedDecals?.clear?.();
    attachedVfx?.clear?.();
    attachedProps?.clearProps?.({ resetStats: true });
    attachedProps?.spawnShowcasePropsAround?.([0, 0, 32], [1, 0, 0]);
    destructionManager.restoreTerrain?.();
    overlay?.recenterPhysicsWindow([0, 0, 32]);
  };

  return {
    scene,
    camera,
    renderer,
    originQ,
    getForward,
    resetArena,
    attachManagers: ({ decalsManager, vfxManager, propsManager: pm }) => {
      attachedDecals = decalsManager || attachedDecals;
      attachedVfx = vfxManager || attachedVfx;
      attachedProps = pm || attachedProps;
    },
    setWeapon,
    fireBlast,
    fireLightning,
    fireShotgun,
    fireRocket,
    getAliveDrones: () => drones.filter((d) => d.alive).length,
    setTouchMove: (v) => { touchMove = v; },
    applyTouchLook: ({ dx, dy }) => { yaw -= dx * 0.006; pitch = Math.max(-1.2, Math.min(1.2, pitch - dy * 0.006)); },
    dispose() {
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', resize);
      window.removeEventListener('drop', onDrop);
      window.removeEventListener('dragover', onDragOver);
      document.removeEventListener('pointerlockchange', onPlChange);
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      renderer.domElement.removeEventListener('mousedown', onDown);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      banner.remove();
      lockHint.remove();
      crosshair.remove();
      crosshairR.remove();
      statusBar.remove();
      for (const r of rockets) scene.remove(r.mesh);
      rockets.length = 0;
      attachedVfx?.dispose?.();
      attachedDecals?.dispose?.();
      attachedProps?.dispose?.();
      const geos = new Set([rocketGeo, droneChassisGeo]);
      const mats = new Set([rocketMat]);
      scene.traverse((obj) => {
        if (obj.geometry) geos.add(obj.geometry);
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m && mats.add(m));
        else if (obj.material) mats.add(obj.material);
      });
      geos.forEach((g) => g.dispose?.());
      mats.forEach((m) => m.dispose?.());
      scene.environment?.dispose?.();
      Object.values(textures).forEach((t) => { t.map.dispose(); t.normal.dispose(); });
      renderer.dispose();
    }
  };
}
