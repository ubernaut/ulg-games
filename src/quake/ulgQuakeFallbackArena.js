// Standalone ULG2 Slipgate Test Chamber Fallback (`src/quake/ulgQuakeFallbackArena.js`).
//
// Activated only when `./quake-assets/pak0.pak` is unavailable (e.g., on GitHub Pages
// where shareware `.pak` assets are excluded). Uses real Three.js PBR + ULG2 Gate 1-2
// materials, destructible bulkheads/glass/crates/drums, water trough, molten lava pit,
// full FPS controls, and an optional file picker to load a local `pak0.pak`.

import * as THREE from 'three';
import { getQuakeMaterialBank } from './ulgQuakeMaterials.js';

export function createFallbackSlipgateArena({
  container = document.body,
  destructionManager,
  propsManager,
  overlay,
  onHudUpdate = null,
  onVisorCycle = null
}) {
  const bank = getQuakeMaterialBank();
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.domElement.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:1;';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x161210);
  scene.add(new THREE.HemisphereLight(0xc8dcf8, 0x3b2f26, 0.85));
  const sun = new THREE.DirectionalLight(0xffe8c8, 1.35);
  sun.position.set(180, -140, 260);
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(68, window.innerWidth / Math.max(1, window.innerHeight), 4, 4096);
  // Quake Z-up convention matching overlay coordinate conversion
  camera.up.set(0, 0, 1);

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', resize);

  destructionManager.resetLevel([0, 0, 0]);
  destructionManager.setWorldBounds([-420, -320, -40], [640, 320, 260]);

  const registerBox = (x, y, z, w, d, h, texName, opts = {}) => {
    const matKey = opts.matKey;
    const info = bank.getMaterialInfo(matKey);
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(info.albedoHex),
      metalness: info.metallic,
      roughness: info.roughness,
      transparent: Boolean(opts.transparent),
      opacity: opts.opacity ?? 1,
      emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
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
    const wrapper = {
      setVisibleAt(_id, vis) { mesh.visible = vis; }
    };
    destructionManager.registerSurfaceInstance({
      mesh: wrapper,
      instanceId: 0,
      texName,
      positionsF32: arr
    });
    return mesh;
  };

  // Floor, ceiling, outer granite corridor walls
  registerBox(180, 0, -32, 820, 520, 16, 'city1_7', { matKey: 'Ca3SiO5' });
  registerBox(180, 0, 224, 820, 520, 16, 'stone1_1', { matKey: 'KAlSi3O8' });
  registerBox(180, -252, 96, 820, 24, 248, 'stone1_1', { matKey: 'KAlSi3O8' });
  registerBox(180, 252, 96, 820, 24, 248, 'stone1_1', { matKey: 'KAlSi3O8' });
  registerBox(580, 0, 96, 24, 520, 248, 'metal1_1', { matKey: 'Fe' });
  registerBox(-220, 0, 96, 24, 520, 248, 'stone1_1', { matKey: 'KAlSi3O8' });

  // Destructible interior bulkhead wall (iron + glass window + brick piers)
  for (let row = 0; row < 3; row += 1) {
    registerBox(240, -140, 28 + row * 62, 24, 140, 58, 'wbrick1_4', { matKey: 'Al2FeSi4O13' });
    registerBox(240, 140, 28 + row * 62, 24, 140, 58, 'wbrick1_4', { matKey: 'Al2FeSi4O13' });
  }
  registerBox(240, 0, 132, 22, 130, 52, 'metal1_1', { matKey: 'Fe' });
  registerBox(240, 0, 62, 10, 118, 86, 'window1_1', { matKey: 'SiO2', transparent: true, opacity: 0.36 });

  // Water trough (`H2O`) & Lava hazard pit (`FeMgSiO4`)
  registerBox(110, -135, -20, 140, 110, 10, '*water2', { matKey: 'H2O', transparent: true, opacity: 0.62 });
  registerBox(110, 135, -20, 140, 110, 10, '*lava1', { matKey: 'FeMgSiO4', emissive: 0xff5a12, emissiveIntensity: 1.6 });

  // Reactive destructible props ahead of spawn
  propsManager.group.clear();
  if (scene.children.indexOf(propsManager.group) < 0) scene.add(propsManager.group);
  propsManager.spawnShowcasePropsAround([0, 0, 32], [1, 0, 0]);
  overlay?.recenterPhysicsWindow([0, 0, 32]);

  // Notice banner for pak0.pak upload option
  const banner = document.createElement('div');
  banner.style.cssText = 'position:fixed;left:12px;top:12px;z-index:25;padding:7px 11px;border-radius:8px;background:rgba(12,17,28,0.82);border:1px solid rgba(251,146,60,0.4);color:#e2e8f0;font:600 11px/1.3 ui-sans-serif,system-ui,sans-serif;display:flex;align-items:center;gap:8px;';
  banner.innerHTML = '<span>ULG2 Slipgate Arena (pak0.pak not hosted)</span><label style="cursor:pointer;color:#fb923c;text-decoration:underline;">Load pak0.pak<input type="file" accept=".pak" style="display:none" id="pak-upload"/></label>';
  container.appendChild(banner);
  banner.querySelector('#pak-upload')?.addEventListener('change', (ev) => {
    const file = ev.target.files?.[0];
    if (file) {
      banner.querySelector('span').textContent = `Loaded ${file.name} (${(file.size / 1048576).toFixed(1)} MB) — run local dev server to mount full pak0.pak`;
    }
  });

  // FPS camera & weapon state
  const originQ = [0, 0, 36];
  let yaw = 0;
  let pitch = -0.06;
  let dragging = false;
  let lastX = 0, lastY = 0;
  const keys = new Set();

  const getForward = () => [
    Math.cos(pitch) * Math.cos(yaw),
    Math.cos(pitch) * Math.sin(yaw),
    Math.sin(pitch)
  ];
  const getUp = () => [0, 0, 1];

  const onDown = (e) => {
    if (e.target !== renderer.domElement) return;
    if (e.button === 0 && e.detail === 1) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    }
  };
  const onMove = (e) => {
    if (!dragging) return;
    yaw -= (e.clientX - lastX) * 0.005;
    pitch = Math.max(-1.2, Math.min(1.2, pitch - (e.clientY - lastY) * 0.005));
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const onUp = () => { dragging = false; };
  const onKeyDown = (e) => {
    keys.add(e.code);
    if (e.code === 'KeyV') onVisorCycle?.();
    if (e.code === 'KeyE') fireBlast();
    if (e.code === 'KeyL') fireLightning();
  };
  const onKeyUp = (e) => keys.delete(e.code);

  renderer.domElement.addEventListener('mousedown', onDown);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  function fireBlast() {
    const fwd = getForward();
    const hit = destructionManager.inspectRay(originQ, fwd, 520);
    const posQ = hit ? hit.hitPosQ : [originQ[0] + fwd[0] * 180, originQ[1] + fwd[1] * 180, originQ[2] + fwd[2] * 180];
    return destructionManager.applyImpact({
      posQ,
      radiusQ: 96,
      blastEnergyJ: 6.2e5,
      heatJ: 4.8e6,
      peakPressurePa: 2.2e6,
      forceCarve: true,
      weaponKind: 'explosion'
    });
  }

  function fireLightning() {
    const fwd = getForward();
    const hit = destructionManager.inspectRay(originQ, fwd, 520);
    const posQ = hit ? hit.hitPosQ : [originQ[0] + fwd[0] * 180, originQ[1] + fwd[1] * 180, originQ[2] + fwd[2] * 180];
    return destructionManager.applyImpact({
      posQ,
      radiusQ: 58,
      blastEnergyJ: 1.8e5,
      heatJ: 2.4e6,
      peakPressurePa: 9.0e5,
      weaponKind: 'lightning'
    });
  }

  let raf = 0;
  let lastT = performance.now() / 1000;
  let touchMove = { x: 0, y: 0 };

  const tick = () => {
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, Math.max(0.001, now - lastT));
    lastT = now;

    const fwd = getForward();
    const rx = -Math.sin(yaw), ry = Math.cos(yaw);
    const spd = 220 * dt;
    let mx = touchMove.x;
    let my = touchMove.y;
    if (keys.has('KeyW') || keys.has('ArrowUp')) my += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) my -= 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
    originQ[0] = Math.max(-190, Math.min(540, originQ[0] + (fwd[0] * my + rx * mx) * spd));
    originQ[1] = Math.max(-220, Math.min(220, originQ[1] + (fwd[1] * my + ry * mx) * spd));

    camera.position.set(originQ[0], originQ[1], originQ[2]);
    camera.lookAt(originQ[0] + fwd[0] * 100, originQ[1] + fwd[1] * 100, originQ[2] + fwd[2] * 100);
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
    fireBlast,
    fireLightning,
    setTouchMove: (v) => { touchMove = v; },
    applyTouchLook: ({ dx, dy }) => {
      yaw -= dx * 0.006;
      pitch = Math.max(-1.2, Math.min(1.2, pitch - dy * 0.006));
    },
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      banner.remove();
      renderer.dispose();
    }
  };
}
