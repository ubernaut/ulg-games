// Gothic-Industrial ULG2 Slipgate Fallback Arena (`src/quake/ulgQuakeFallbackArena.js`).
//
// Activated when `./quake-assets/pak0.pak` is absent (e.g. GitHub Pages) or `?fallback=1`.
// Features:
//   - Procedural canvas PBR albedo + bump textures (riveted steel, rune stone, brick, lava, concrete)
//   - Multi-level vaulted Slipgate chamber with elevated steel catwalk & glowing rotating portal ring
//   - Dynamic flickering lava trench & portal point lights + water canal
//   - Segmented destructible brick/steel/glass bulkheads + reactive barrels/sodium cans/crates
//   - 3D First-Person Weapon Viewmodel (`1` Super Shotgun, `2` Rocket Launcher, `3` Thunderbolt)
//     with live glowing rocket projectiles, muzzle flash, recoil & centered crosshair
//   - In-browser `PACK` header validation when selecting a local `pak0.pak`

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { getQuakeMaterialBank } from './ulgQuakeMaterials.js';

function makeProcTexture(size, drawFn) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeBumpFromCanvas(colorTex) {
  const src = colorTex.image;
  const w = src.width, h = src.height;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.drawImage(src, 0, 0);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = Math.round(d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114);
    d[i] = lum; d[i + 1] = lum; d[i + 2] = lum; d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const b = new THREE.CanvasTexture(c);
  b.wrapS = THREE.RepeatWrapping;
  b.wrapT = THREE.RepeatWrapping;
  b.needsUpdate = true;
  return b;
}

function buildArenaTextures() {
  const steel = makeProcTexture(256, (ctx, s) => {
    ctx.fillStyle = '#47433f';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 400; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(95,62,40,0.16)' : 'rgba(25,22,20,0.16)';
      ctx.fillRect((i * 53) % s, (i * 97) % s, 14, 4);
    }
    ctx.strokeStyle = '#1f1d1a';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, s - 4, s - 4);
    ctx.beginPath(); ctx.moveTo(0, s / 2); ctx.lineTo(s, s / 2); ctx.moveTo(s / 2, 0); ctx.lineTo(s / 2, s); ctx.stroke();
    ctx.fillStyle = '#736c65';
    for (const [rx, ry] of [[14, 14], [114, 14], [142, 14], [242, 14], [14, 114], [242, 114], [14, 142], [242, 142], [14, 242], [242, 242]]) {
      ctx.beginPath(); ctx.arc(rx, ry, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  });

  const stone = makeProcTexture(256, (ctx, s) => {
    ctx.fillStyle = '#3b3733';
    ctx.fillRect(0, 0, s, s);
    for (let row = 0; row < 4; row += 1) {
      const y = row * 64;
      const off = (row % 2) * 64;
      for (let col = -1; col < 3; col += 1) {
        const x = col * 128 + off;
        const shade = 52 + ((row * 17 + col * 31) & 15);
        ctx.fillStyle = `rgb(${shade + 8},${shade + 3},${shade - 2})`;
        ctx.fillRect(x + 3, y + 3, 122, 58);
      }
    }
    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.moveTo(0, i * 64); ctx.lineTo(s, i * 64); ctx.stroke(); }
  });

  const brick = makeProcTexture(256, (ctx, s) => {
    ctx.fillStyle = '#241b17';
    ctx.fillRect(0, 0, s, s);
    for (let row = 0; row < 8; row += 1) {
      const y = row * 32;
      const off = (row % 2) * 32;
      for (let col = -1; col < 5; col += 1) {
        const x = col * 64 + off;
        const r = 112 + ((row * 19 + col * 23) & 23);
        ctx.fillStyle = `rgb(${r},${Math.round(r * 0.44)},${Math.round(r * 0.30)})`;
        ctx.fillRect(x + 2, y + 2, 60, 28);
      }
    }
  });

  const concrete = makeProcTexture(256, (ctx, s) => {
    ctx.fillStyle = '#4c4945';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 700; i += 1) {
      const g = 58 + ((i * 29) & 31);
      ctx.fillStyle = `rgb(${g},${g - 2},${g - 5})`;
      ctx.fillRect((i * 41) % s, (i * 83) % s, 3, 3);
    }
    ctx.strokeStyle = '#292622';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, s - 4, s - 4);
    ctx.fillStyle = 'rgba(217, 119, 6, 0.55)';
    for (let x = -s; x < s * 2; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, s - 22); ctx.lineTo(x + 22, s - 22); ctx.lineTo(x + 8, s); ctx.lineTo(x - 14, s); ctx.fill();
    }
  });

  const lava = makeProcTexture(256, (ctx, s) => {
    ctx.fillStyle = '#2d0b04';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 24; i += 1) {
      const x = (i * 67) % s, y = (i * 113) % s;
      const g = ctx.createRadialGradient(x, y, 4, x, y, 42);
      g.addColorStop(0, '#ffe169');
      g.addColorStop(0.45, '#ff5a0e');
      g.addColorStop(1, 'rgba(60,10,2,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, 42, 0, Math.PI * 2); ctx.fill();
    }
  });

  return {
    steel: { map: steel, bump: makeBumpFromCanvas(steel) },
    stone: { map: stone, bump: makeBumpFromCanvas(stone) },
    brick: { map: brick, bump: makeBumpFromCanvas(brick) },
    concrete: { map: concrete, bump: makeBumpFromCanvas(concrete) },
    lava: { map: lava, bump: makeBumpFromCanvas(lava) }
  };
}

export function createFallbackSlipgateArena({
  container = document.body,
  destructionManager,
  propsManager,
  overlay,
  onHudUpdate = null,
  onVisorCycle = null
}) {
  const bank = getQuakeMaterialBank();
  const textures = buildArenaTextures();

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:1;';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x171412);
  scene.fog = new THREE.FogExp2(0x1a1410, 0.00075);

  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.06).texture;
    scene.environmentIntensity = 0.85;
    pmrem.dispose();
  } catch {
    // Optional IBL fallback
  }

  scene.add(new THREE.HemisphereLight(0xb8d0ee, 0x4b3222, 1.05));
  const keySun = new THREE.DirectionalLight(0xffe5c6, 1.45);
  keySun.position.set(160, -140, 290);
  scene.add(keySun);
  const arenaFill = new THREE.PointLight(0xffd2a1, 22, 720, 0.5);
  arenaFill.position.set(180, 0, 175);
  scene.add(arenaFill);

  const lavaLight = new THREE.PointLight(0xff6418, 28, 520, 0.55);
  lavaLight.position.set(130, 145, 25);
  scene.add(lavaLight);
  const portalLight = new THREE.PointLight(0x38bdf8, 24, 480, 0.55);
  portalLight.position.set(470, 0, 115);
  scene.add(portalLight);
  const muzzleLight = new THREE.PointLight(0xffaa44, 0, 240, 0.55);
  scene.add(muzzleLight);

  const camera = new THREE.PerspectiveCamera(68, window.innerWidth / Math.max(1, window.innerHeight), 4, 4096);
  camera.up.set(0, 0, 1);
  const weaponRim = new THREE.PointLight(0xd8e6f8, 12, 90, 0.6);
  weaponRim.position.set(14, 10, -4);
  camera.add(weaponRim);

  // Subtle centered crosshair for FPS targeting
  const crosshair = document.createElement('div');
  crosshair.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);color:rgba(251,146,60,0.92);font:700 20px/1 ui-monospace,monospace;pointer-events:none;z-index:12;text-shadow:0 0 6px rgba(0,0,0,0.9);';
  crosshair.textContent = '+';
  container.appendChild(crosshair);

  // 3D First-Person Weapon Viewmodel attached to camera
  const weaponPivot = new THREE.Group();
  const gunMat = new THREE.MeshStandardMaterial({ color: 0x3f4650, metalness: 0.85, roughness: 0.30, bumpMap: textures.steel.bump, bumpScale: 0.4 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.72, roughness: 0.38 });
  const coilMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.6, metalness: 0.4, roughness: 0.2 });

  const makePart = (geo, mat, pos, rot = null) => {
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    return m;
  };

  const shotgunMesh = new THREE.Group();
  shotgunMesh.add(makePart(new THREE.BoxGeometry(4.2, 3.8, 16), gunMat, [0, 0, 0]));
  shotgunMesh.add(makePart(new THREE.BoxGeometry(2.6, 2.0, 18), gunMat, [0, 1.4, -8]));
  shotgunMesh.add(makePart(new THREE.BoxGeometry(3.2, 2.2, 6), trimMat, [0, -1.2, -5]));

  const rocketMesh = new THREE.Group();
  rocketMesh.add(makePart(new THREE.CylinderGeometry(2.3, 2.8, 24, 10), gunMat, [0, 0.2, -8], [Math.PI * 0.5, 0, 0]));
  rocketMesh.add(makePart(new THREE.CylinderGeometry(2.9, 2.9, 4, 10), trimMat, [0, 0.2, -16], [Math.PI * 0.5, 0, 0]));

  const lightningMesh = new THREE.Group();
  lightningMesh.add(makePart(new THREE.BoxGeometry(3.8, 3.2, 18), gunMat, [0, 0, -4]));
  lightningMesh.add(makePart(new THREE.CylinderGeometry(1.1, 1.1, 16, 10), coilMat, [0, 1.2, -11], [Math.PI * 0.5, 0, 0]));

  weaponPivot.add(shotgunMesh, rocketMesh, lightningMesh);
  weaponPivot.position.set(8.5, -7.2, -18.5);
  camera.add(weaponPivot);
  scene.add(camera);

  let activeWeapon = 2; // 1 = Super Shotgun, 2 = Rocket Launcher, 3 = Thunderbolt
  let weaponRecoil = 0;
  let muzzleTimer = 0;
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
    const matKey = opts.matKey;
    const info = bank.getMaterialInfo(matKey);
    const texPack = opts.texPack || null;
    const mat = new THREE.MeshPhysicalMaterial({
      color: texPack ? new THREE.Color(0xffffff) : new THREE.Color(info.albedoHex),
      map: texPack ? texPack.map : null,
      bumpMap: texPack ? texPack.bump : null,
      bumpScale: texPack ? (opts.bumpScale ?? 2.2) : 0,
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
    destructionManager.registerSurfaceInstance({
      mesh: { setVisibleAt(_id, vis) { mesh.visible = vis; } },
      instanceId: 0,
      texName,
      positionsF32: arr
    });
    return mesh;
  };

  // Floor, vaulted ceiling & Gothic rune stone perimeter walls
  registerBox(180, 0, -32, 860, 560, 16, 'city1_7', { matKey: 'Ca3SiO5', texPack: textures.concrete, bumpScale: 1.8 });
  registerBox(180, 0, 240, 860, 560, 18, 'stone1_1', { matKey: 'KAlSi3O8', texPack: textures.stone });
  registerBox(180, -268, 104, 860, 24, 264, 'stone1_1', { matKey: 'KAlSi3O8', texPack: textures.stone });
  registerBox(180, 268, 104, 860, 24, 264, 'stone1_1', { matKey: 'KAlSi3O8', texPack: textures.stone });
  registerBox(596, 0, 104, 24, 560, 264, 'metal1_1', { matKey: 'Fe', texPack: textures.steel, bumpScale: 1.8 });
  registerBox(-236, 0, 104, 24, 560, 264, 'stone1_1', { matKey: 'KAlSi3O8', texPack: textures.stone });

  // Vaulted archway ribs & elevated steel catwalk
  for (const ax of [120, 310, 440]) {
    registerBox(ax, -195, 110, 26, 95, 240, 'metal1_1', { matKey: 'Fe', texPack: textures.steel });
    registerBox(ax, 195, 110, 26, 95, 240, 'metal1_1', { matKey: 'Fe', texPack: textures.steel });
    registerBox(ax, 0, 212, 26, 480, 44, 'metal1_1', { matKey: 'Fe', texPack: textures.steel });
  }
  registerBox(390, 0, 128, 68, 490, 10, 'metal1_1', { matKey: 'Fe', texPack: textures.steel, bumpScale: 1.4 });

  // Central rotating Slipgate portal ring on far wall
  const slipgateGroup = new THREE.Group();
  slipgateGroup.position.set(540, 0, 92);
  slipgateGroup.rotation.y = Math.PI * 0.5;
  const ringA = new THREE.Mesh(
    new THREE.TorusGeometry(62, 7.5, 12, 32),
    new THREE.MeshStandardMaterial({ color: 0x3f434a, metalness: 0.9, roughness: 0.25 })
  );
  const ringB = new THREE.Mesh(
    new THREE.TorusGeometry(48, 3.2, 8, 28),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 2.2 })
  );
  const core = new THREE.Mesh(
    new THREE.CircleGeometry(46, 28),
    new THREE.MeshBasicMaterial({ color: 0x0c4a6e, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  slipgateGroup.add(ringA, ringB, core);
  scene.add(slipgateGroup);

  // Destructible interior bulkhead: red brick piers + riveted steel lintel + silica glass window
  for (let row = 0; row < 3; row += 1) {
    registerBox(240, -142, 22 + row * 62, 24, 138, 58, 'wbrick1_4', { matKey: 'Al2FeSi4O13', texPack: textures.brick });
    registerBox(240, 142, 22 + row * 62, 24, 138, 58, 'wbrick1_4', { matKey: 'Al2FeSi4O13', texPack: textures.brick });
  }
  registerBox(240, 0, 140, 22, 136, 48, 'metal1_1', { matKey: 'Fe', texPack: textures.steel });
  registerBox(240, 0, 62, 10, 118, 92, 'window1_1', { matKey: 'SiO2', transparent: true, opacity: 0.34 });

  // Water canal & glowing lava trench
  registerBox(120, -145, -21, 160, 118, 8, '*water2', { matKey: 'H2O', transparent: true, opacity: 0.65 });
  registerBox(120, 145, -21, 160, 118, 8, '*lava1', { matKey: 'FeMgSiO4', texPack: textures.lava, emissive: 0xff5a12, emissiveMap: textures.lava.map, emissiveIntensity: 1.5 });

  // Reactive props (drums, sodium canisters, iron-framed crates)
  propsManager.group.clear();
  if (scene.children.indexOf(propsManager.group) < 0) scene.add(propsManager.group);
  propsManager.spawnShowcasePropsAround([0, 0, 32], [1, 0, 0]);
  overlay?.recenterPhysicsWindow([0, 0, 32]);

  // Live glowing rocket projectiles
  const rockets = []; // { mesh, posQ, velQ, ttlS }
  const rocketGeo = new THREE.SphereGeometry(5.5, 8, 8);
  const rocketMat = new THREE.MeshBasicMaterial({ color: 0xffaa33 });

  // Notice banner + real in-browser Quake PACK header validator
  const banner = document.createElement('div');
  banner.style.cssText = 'position:fixed;left:12px;top:12px;z-index:25;padding:7px 11px;border-radius:8px;background:rgba(12,17,28,0.84);border:1px solid rgba(251,146,60,0.45);color:#e2e8f0;font:600 11px/1.3 ui-sans-serif,system-ui,sans-serif;display:flex;align-items:center;gap:8px;';
  banner.innerHTML = '<span>Slipgate Arena · 1 Shotgun · 2 Rocket · 3 Lightning</span><label style="cursor:pointer;color:#fb923c;text-decoration:underline;">Inspect pak0.pak<input type="file" accept=".pak" style="display:none" id="pak-upload"/></label>';
  container.appendChild(banner);
  banner.querySelector('#pak-upload')?.addEventListener('change', async (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const hdr = new DataView(await file.slice(0, 12).arrayBuffer());
      const magic = String.fromCharCode(hdr.getUint8(0), hdr.getUint8(1), hdr.getUint8(2), hdr.getUint8(3));
      const dirLen = hdr.getInt32(8, true);
      const entries = magic === 'PACK' ? Math.floor(dirLen / 64) : 0;
      banner.querySelector('span').textContent = magic === 'PACK'
        ? `Verified ${file.name} (${entries} PACK entries) — mount in public/quake-assets/pak0.pak for full campaign`
        : `${file.name} is not a valid Quake PACK file`;
    } catch {
      banner.querySelector('span').textContent = `Could not inspect ${file.name}`;
    }
  });

  const originQ = [0, 0, 36];
  let playerVz = 0;
  let onGround = true;
  let yaw = 0;
  let pitch = -0.05;
  let rightDragging = false;
  let lastX = 0, lastY = 0;
  const keys = new Set();

  const lockHint = document.createElement('div');
  lockHint.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:24;padding:5px 12px;border-radius:999px;background:rgba(11,15,24,0.82);border:1px solid rgba(251,146,60,0.45);color:#f1f5f9;font:600 11px/1.2 ui-sans-serif,system-ui,sans-serif;pointer-events:none;transition:opacity 0.15s ease;';
  lockHint.textContent = 'Click to lock mouse · WASD Strafe · Space Jump · LMB Fire · RMB Alt-Blast · Wheel/1-3 Guns · Esc Unlock';
  container.appendChild(lockHint);
  const onPlChange = () => {
    lockHint.style.opacity = document.pointerLockElement === renderer.domElement ? '0' : '1';
  };
  document.addEventListener('pointerlockchange', onPlChange);

  const getForward = () => [Math.cos(pitch) * Math.cos(yaw), Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch)];
  const getUp = () => [0, 0, 1];

  function fireShotgun() {
    weaponRecoil = 1.0;
    muzzleTimer = 0.08;
    const fwd = getForward();
    let last = null;
    for (let i = 0; i < 4; i += 1) {
      const jitter = [fwd[0] + (Math.random() - 0.5) * 0.08, fwd[1] + (Math.random() - 0.5) * 0.08, fwd[2] + (Math.random() - 0.5) * 0.08];
      const hit = destructionManager.inspectRay(originQ, jitter, 580);
      if (hit) {
        last = destructionManager.applyImpact({
          posQ: hit.hitPosQ,
          radiusQ: 34,
          blastEnergyJ: 5.5e4,
          heatJ: 8.5e4,
          peakPressurePa: 5.2e5,
          weaponKind: 'bullet'
        });
      }
    }
    return last;
  }

  function fireRocket() {
    weaponRecoil = 1.25;
    muzzleTimer = 0.12;
    const fwd = getForward();
    const posQ = [originQ[0] + fwd[0] * 28, originQ[1] + fwd[1] * 28, originQ[2] + fwd[2] * 28 - 4];
    const mesh = new THREE.Mesh(rocketGeo, rocketMat);
    mesh.position.set(posQ[0], posQ[1], posQ[2]);
    scene.add(mesh);
    rockets.push({ mesh, posQ, velQ: [fwd[0] * 680, fwd[1] * 680, fwd[2] * 680], ttlS: 2.2 });
    return { launched: true };
  }

  function fireBlast() {
    weaponRecoil = 1.2;
    muzzleTimer = 0.12;
    const fwd = getForward();
    const hit = destructionManager.inspectRay(originQ, fwd, 560);
    const posQ = hit ? hit.hitPosQ : [originQ[0] + fwd[0] * 180, originQ[1] + fwd[1] * 180, originQ[2] + fwd[2] * 180];
    return destructionManager.applyImpact({
      posQ,
      radiusQ: 98,
      blastEnergyJ: 6.5e5,
      heatJ: 5.0e6,
      peakPressurePa: 2.3e6,
      forceCarve: true,
      weaponKind: 'explosion'
    });
  }

  function fireLightning() {
    weaponRecoil = 0.7;
    muzzleTimer = 0.10;
    const fwd = getForward();
    const hit = destructionManager.inspectRay(originQ, fwd, 560);
    const posQ = hit ? hit.hitPosQ : [originQ[0] + fwd[0] * 180, originQ[1] + fwd[1] * 180, originQ[2] + fwd[2] * 180];
    return destructionManager.applyImpact({
      posQ,
      radiusQ: 62,
      blastEnergyJ: 2.0e5,
      heatJ: 2.8e6,
      peakPressurePa: 1.0e6,
      weaponKind: 'lightning'
    });
  }

  function fireActiveWeapon() {
    if (activeWeapon === 1) return fireShotgun();
    if (activeWeapon === 3) return fireLightning();
    return fireRocket();
  }

  const onDown = (e) => {
    if (e.target !== renderer.domElement) return;
    const locked = document.pointerLockElement === renderer.domElement;
    if (!locked) {
      if (e.button === 0) {
        renderer.domElement.requestPointerLock?.();
        return;
      }
      if (e.button === 2) {
        rightDragging = true; lastX = e.clientX; lastY = e.clientY;
        return;
      }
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
    const idx = order.indexOf(activeWeapon);
    setWeapon(order[(idx + (e.deltaY > 0 ? 1 : 2)) % 3]);
  };
  const onKeyDown = (e) => {
    keys.add(e.code);
    if (e.code === 'Digit1') setWeapon(1);
    if (e.code === 'Digit2') setWeapon(2);
    if (e.code === 'Digit3') setWeapon(3);
    if (e.code === 'KeyV') onVisorCycle?.();
    if (e.code === 'KeyE') fireBlast();
    if (e.code === 'KeyL') fireLightning();
    if (e.code === 'Space' && onGround) {
      e.preventDefault();
      playerVz = 270;
      onGround = false;
    }
  };
  const onKeyUp = (e) => keys.delete(e.code);

  renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
  renderer.domElement.addEventListener('mousedown', onDown);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  let raf = 0;
  let lastT = performance.now() / 1000;
  let touchMove = { x: 0, y: 0 };

  const tick = () => {
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, Math.max(0.001, now - lastT));
    lastT = now;

    // Animated rotating Slipgate & flickering lights
    ringB.rotation.z = now * 1.4;
    lavaLight.intensity = 28 + Math.sin(now * 6.5) * 6;
    portalLight.intensity = 24 + Math.sin(now * 4.2) * 5;

    // Update flying rockets
    for (let i = rockets.length - 1; i >= 0; i -= 1) {
      const r = rockets[i];
      r.ttlS -= dt;
      const nx = r.posQ[0] + r.velQ[0] * dt;
      const ny = r.posQ[1] + r.velQ[1] * dt;
      const nz = r.posQ[2] + r.velQ[2] * dt;
      const hit = destructionManager.inspectRay(r.posQ, r.velQ, 38);
      if (hit || r.ttlS <= 0 || nx > 575 || nx < -215 || Math.abs(ny) > 250 || nz < -20 || nz > 225) {
        const boomQ = hit ? hit.hitPosQ : [nx, ny, nz];
        destructionManager.applyImpact({
          posQ: boomQ,
          radiusQ: 98,
          blastEnergyJ: 6.5e5,
          heatJ: 5.0e6,
          peakPressurePa: 2.3e6,
          forceCarve: true,
          weaponKind: 'explosion'
        });
        scene.remove(r.mesh);
        rockets.splice(i, 1);
      } else {
        r.posQ[0] = nx; r.posQ[1] = ny; r.posQ[2] = nz;
        r.mesh.position.set(nx, ny, nz);
      }
    }

    const fwd = getForward();
    const fLen = Math.hypot(fwd[0], fwd[1]) || 1;
    const fx = fwd[0] / fLen, fy = fwd[1] / fLen;
    // Right-hand strafe vector in Quake Z-up coords (fwd x up = (fy, -fx, 0))
    const rx = fy, ry = -fx;
    const spd = 250 * dt;
    let mx = touchMove.x;
    let my = touchMove.y;
    if (keys.has('KeyW') || keys.has('ArrowUp')) my += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) my -= 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
    originQ[0] = Math.max(-200, Math.min(545, originQ[0] + (fx * my + rx * mx) * spd));
    originQ[1] = Math.max(-230, Math.min(230, originQ[1] + (fy * my + ry * mx) * spd));
    if (!onGround) {
      playerVz -= 800 * dt;
      originQ[2] += playerVz * dt;
      if (originQ[2] <= 36) { originQ[2] = 36; playerVz = 0; onGround = true; }
    }

    camera.position.set(originQ[0], originQ[1], originQ[2]);
    camera.lookAt(originQ[0] + fwd[0] * 100, originQ[1] + fwd[1] * 100, originQ[2] + fwd[2] * 100);

    // Weapon bob, recoil & muzzle flash
    if (weaponRecoil > 0) weaponRecoil = Math.max(0, weaponRecoil - dt * 5.2);
    if (muzzleTimer > 0) {
      muzzleTimer = Math.max(0, muzzleTimer - dt);
      muzzleLight.position.set(originQ[0] + fwd[0] * 24, originQ[1] + fwd[1] * 24, originQ[2] + fwd[2] * 24);
      muzzleLight.intensity = 30 * (muzzleTimer / 0.12);
    } else {
      muzzleLight.intensity = 0;
    }
    const moveMag = Math.min(1, Math.hypot(mx, my));
    weaponPivot.position.set(
      8.5 + Math.sin(now * 6) * 0.45 * moveMag,
      -7.2 + Math.abs(Math.cos(now * 6)) * 0.45 * moveMag,
      -18.5 + weaponRecoil * 3.8
    );

    renderer.render(scene, camera);

    const probes = overlay?.updateAndRender({
      dtS: dt,
      vieworgQ: originQ,
      vpnQ: fwd,
      vupQ: getUp(),
      fovYDeg: camera.fov,
      entityProbesQ: [originQ],
      clipBottomHud: false
    });
    onHudUpdate?.({ dt, originQ, fwd, probes });
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  return {
    scene,
    camera,
    renderer,
    originQ,
    getForward,
    setWeapon,
    fireBlast,
    fireLightning,
    fireShotgun,
    fireRocket,
    setTouchMove: (v) => { touchMove = v; },
    applyTouchLook: ({ dx, dy }) => {
      yaw -= dx * 0.006;
      pitch = Math.max(-1.2, Math.min(1.2, pitch - dy * 0.006));
    },
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('pointerlockchange', onPlChange);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      banner.remove();
      lockHint.remove();
      crosshair.remove();
      rocketGeo.dispose();
      rocketMat.dispose();
      Object.values(textures).forEach((t) => { t.map.dispose(); t.bump.dispose(); });
      renderer.dispose();
    }
  };
}
