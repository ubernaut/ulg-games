// ULG-Craft Entry Point (`src/voxelcraft/main.js`)
//
// Ground-up native WebGPU Minecraft-style sandbox powered directly by ULG2:
//   - 26 Gate 1-2 elements & compounds with linear GGX PBR + complex (n, k) Fresnel
//   - Multi-biome geology, 3D caves, vitrified glass, cellular fluid & magma flow
//   - Cantilever structural collapse -> live bonded MLS-MPM rubble
//   - Real furnace smelting, pickaxe wear/efficiency, Thermite, Na+H2O, EM visor & touch UI

import { initUlgWebGpu } from '../shared/ulgGpuContext.js';
import { mountTouchControls } from '../shared/touchControls.js';
import { createUlgWebXrManager } from '../shared/ulgWebXr.js';
import { HOTBAR_MATERIAL_KEYS, createVoxelCraftWorld } from './voxelWorld.js';
import { createCraftPhysics } from './ulgCraftPhysics.js';
import { createPlayerController } from './playerController.js';
import { createVoxelRenderer } from './voxelRenderer.js';
import { createCraftAudio } from './craftAudio.js';

const VISOR_ORDER = ['vis', 'ir', 'uv', 'xray', 'radio'];
const SUN_STOPS = [0.34, 0.72, 0.04]; // Day, Sunset, Night

async function main() {
  const canvas = document.getElementById('craft-canvas');
  const matEl = document.getElementById('craft-mat');
  const physEl = document.getElementById('craft-phys');
  const hotbarEl = document.getElementById('hotbar');
  const drawerEl = document.getElementById('craft-drawer');
  const drawerBody = document.getElementById('craft-drawer-body');
  const btnHeatmap = document.getElementById('btn-heatmap');
  const btnVisor = document.getElementById('btn-visor');
  const btnTool = document.getElementById('btn-tool');
  const btnSun = document.getElementById('btn-sun');
  const btnAudio = document.getElementById('btn-audio');
  const mineBar = document.getElementById('mine-bar');
  const mineBarFill = document.getElementById('mine-bar-fill');
  const toolBarLabel = document.getElementById('tool-bar-label');
  const toolBarFill = document.getElementById('tool-bar-fill');
  const toolBarPct = document.getElementById('tool-bar-pct');
  const audio = createCraftAudio();

  const state = {
    ready: false,
    webgpuReady: false,
    uncapturedErrors: [],
    selectedSlot: 0,
    toolMode: 'mine', // mine | torch | blast
    heatmapMode: 0,   // 0=PBR, 1=Stress, 2=Thermal
    visorIdx: 0,
    sunIdx: 0,
    fps: 0,
    frames: 0,
    stats: null,
    crosshair: null,
    triggerCollapseDemo: null,
    triggerSodiumWaterDemo: null,
    triggerThermiteDemo: null,
    triggerBlastDemo: null,
    setVisorPreset: null,
    setTimeOfDay: null,
    smeltRecipe: null,
    craftPickaxe: null,
    getInventory: null,
    getBiome: null,
    placeTorch: null,
    audioMuted: false,
    toggleAudio: null,
    webxr: null
  };
  window.__ULG_CRAFT__ = state;
  const revealHud = () => {
    document.querySelector('.craft-hud')?.style.setProperty('visibility', 'visible');
    document.querySelector('.crosshair')?.style.setProperty('visibility', 'visible');
    document.getElementById('craft-crosshair-r')?.style.setProperty('visibility', 'visible');
    document.getElementById('tool-bar')?.style.setProperty('visibility', 'visible');
    document.getElementById('hotbar')?.style.setProperty('visibility', 'visible');
  };

  try {
    const gpu = await initUlgWebGpu({ label: 'ulg-craft-webgpu', optionalFeatures: ['shader-f16'] });
    state.webgpuReady = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    };
    resize();
    window.addEventListener('resize', resize);

    const ctx = canvas.getContext('webgpu');
    const format = navigator.gpu.getPreferredCanvasFormat();
    ctx.configure({ device: gpu.device, format, alphaMode: 'opaque' });

    const world = createVoxelCraftWorld({ seed: 4207 });
    const physics = createCraftPhysics(gpu.device, world);
    const controller = createPlayerController(canvas, world, { spawnX: 48.5, spawnZ: 60.5 });
    controller.state.yaw = -0.10;
    controller.state.pitch = -0.14;
    const renderer = createVoxelRenderer(gpu.device, format, world, physics.physics);
    const syncCraftStereoUi = (m) => {
      document.body.classList.toggle('craft-stereo', m === 'stereo-preview');
    };
    const xrManager = createUlgWebXrManager({
      mode: 'native-webgpu',
      device: gpu.device,
      canvas,
      onSessionChange: ({ mode }) => syncCraftStereoUi(mode)
    });
    await xrManager.probeSupport();
    syncCraftStereoUi(xrManager.getMode());
    const xrSlot = document.getElementById('xr-btn-slot');
    if (xrSlot) xrManager.mountVrButton(xrSlot);
    state.webxr = {
      getMode: () => xrManager.getMode(),
      isStereoActive: () => xrManager.isStereoActive(),
      setStereoPreview: (v) => {
        const m = xrManager.setStereoPreview(v);
        syncCraftStereoUi(m);
        return m;
      },
      toggleVr: () => xrManager.toggleVr(),
      injectVirtualInput: (p) => xrManager.injectVirtualInput(p),
      getSupport: () => xrManager.getSupport()
    };

    renderer.flushDirtyChunks(96);

    const renderHotbar = () => {
      hotbarEl.innerHTML = '';
      HOTBAR_MATERIAL_KEYS.forEach((key, idx) => {
        const info = world.bank.getMaterialInfo(key);
        const qty = physics.inventory.getCount(key);
        const slot = document.createElement('button');
        slot.className = `slot${idx === state.selectedSlot ? ' active' : ''}`;
        slot.innerHTML =
          `<div class="slot-swatch" style="background:${info.albedoHex}"></div>` +
          `<div class="slot-key">${(idx + 1) % 10}:${key}</div>` +
          `<div class="slot-count">×${qty}</div>`;
        slot.addEventListener('click', () => {
          state.selectedSlot = idx;
          renderHotbar();
        });
        hotbarEl.appendChild(slot);
      });
    };

    const renderForgeDrawer = () => {
      const sum = physics.inventory.getSummary();
      drawerBody.innerHTML = '';

      const fTemp = world.getTemp(51, 22, 51);
      const tPct = Math.max(4, Math.min(100, Math.round((fTemp / 2000) * 100)));
      const gCard = document.createElement('div');
      gCard.className = 'furnace-gauge';
      gCard.innerHTML =
        `<div class="furnace-gauge-top"><span>Crucible: ${Math.round(fTemp)} K</span><span>Fe Tm 1811 K</span></div>` +
        `<div class="furnace-track"><div class="furnace-fill" style="width:${tPct}%"></div></div>`;
      const stokeBtn = document.createElement('button');
      stokeBtn.className = 'drawer-btn';
      stokeBtn.type = 'button';
      stokeBtn.textContent = 'Stoke Furnace (+350 K)';
      stokeBtn.addEventListener('click', () => {
        physics.stokeFurnace(350);
        audio.playSmelt();
        renderForgeDrawer();
      });
      gCard.appendChild(stokeBtn);
      drawerBody.appendChild(gCard);

      const pSec = document.createElement('div');
      pSec.className = 'drawer-section';
      const pLbl = document.createElement('div');
      pLbl.className = 'hud-label';
      pLbl.textContent = `Pickaxes (Equipped: ${sum.pickaxe.matKey} · ${Math.round(sum.pickaxe.durability * 100)}%)`;
      pSec.appendChild(pLbl);
      for (const opt of sum.pickaxeOptions) {
        const row = document.createElement('div');
        row.className = 'drawer-item';
        const costStr = opt.cost.map((c) => `${c.qty} ${c.key}`).join(' + ');
        row.innerHTML =
          `<div class="drawer-item-info">` +
            `<div><strong>${opt.matKey}</strong> · ${opt.speedVsGranite.toFixed(2)}× vs Granite</div>` +
            `<div class="drawer-meta">σy=${(opt.yieldSigma / 1e6).toFixed(0)} MPa · Cost: ${costStr}</div>` +
          `</div>`;
        const b = document.createElement('button');
        b.className = 'drawer-btn';
        b.type = 'button';
        b.textContent = opt.equipped ? 'Equipped' : 'Forge';
        b.disabled = !opt.canCraft || opt.equipped;
        b.addEventListener('click', () => {
          physics.inventory.craftPickaxe(opt.matKey);
          renderHotbar();
          renderForgeDrawer();
        });
        row.appendChild(b);
        pSec.appendChild(row);
      }
      drawerBody.appendChild(pSec);

      const rSec = document.createElement('div');
      rSec.className = 'drawer-section';
      const rLbl = document.createElement('div');
      rLbl.className = 'hud-label';
      rLbl.textContent = 'Blast Furnace & Chemistry';
      rSec.appendChild(rLbl);
      for (const rec of sum.recipes) {
        const row = document.createElement('div');
        row.className = 'drawer-item';
        const inStr = rec.inputs.map((i) => `${i.qty} ${i.key}`).join(' + ');
        const tooCold = fTemp < rec.minTempK;
        row.innerHTML =
          `<div class="drawer-item-info">` +
            `<div><strong>${rec.label}</strong></div>` +
            `<div class="drawer-eq">${rec.equation}</div>` +
            `<div class="drawer-meta">${rec.minTempK.toFixed(0)} K · In: ${inStr}${tooCold ? ' · COLD' : ''}${rec.isExothermic ? ' · EXO' : ''}</div>` +
          `</div>`;
        const b = document.createElement('button');
        b.className = 'drawer-btn';
        b.type = 'button';
        b.textContent = tooCold ? `Need ${rec.minTempK.toFixed(0)} K` : (rec.spawnThermite ? 'Ignite' : 'Smelt');
        b.disabled = !rec.canSmelt || tooCold;
        b.addEventListener('click', () => {
          const res = physics.smeltRecipe(rec.id);
          if (res?.ok) audio.playSmelt();
          renderHotbar();
          renderForgeDrawer();
        });
        row.appendChild(b);
        rSec.appendChild(row);
      }
      drawerBody.appendChild(rSec);
    };

    renderHotbar();
    renderForgeDrawer();

    const toggleForge = () => {
      drawerEl.classList.toggle('hidden');
      if (!drawerEl.classList.contains('hidden')) {
        controller.clearKeys();
        renderForgeDrawer();
      }
    };
    document.getElementById('btn-forge')?.addEventListener('click', toggleForge);
    document.getElementById('btn-close-forge')?.addEventListener('click', () => drawerEl.classList.add('hidden'));

    const triggerCollapseDemo = () => {
      for (let y = 21; y <= 25; y += 1) {
        physics.mineBlock(40, y, 42, { instant: true });
        physics.mineBlock(40, y, 43, { instant: true });
      }
      for (let i = 0; i < 6; i += 1) {
        physics.placeBlock(43 + i, 26, 47, 'Al2FeSi4O13');
      }
      physics.placeBlock(44, 27, 47, 'SiO2');
      physics.placeBlock(46, 27, 47, 'SiO2');
      renderHotbar();
      return physics.getStats();
    };

    const triggerSodiumWaterDemo = () => {
      // Place reactive Na right into the basin lake shoreline in view of spawn
      physics.placeBlock(52, 20, 45, 'H2O');
      physics.placeBlock(53, 20, 45, 'Na');
      // Also wake water flow by carving a tiny notch beside the furnace pier
      physics.mineBlock(49, 20, 49, { instant: true });
      audio.playReaction('na_h2o');
      renderHotbar();
      return physics.getStats();
    };

    const triggerThermiteDemo = () => {
      const rxn = physics.triggerThermiteReaction(51, 22, 51, { preserveCrucible: true });
      audio.playReaction('thermite');
      renderHotbar();
      return { ...rxn, stats: physics.getStats() };
    };

    const triggerBlastDemo = () => {
      const eye = controller.getEyePos();
      const fwd = controller.getForward();
      const hit = world.raycast(eye, fwd, 20.0);
      const bx = hit ? hit.x + 0.5 : 46.0;
      const by = hit ? hit.y + 0.5 : 23.0;
      const bz = hit ? hit.z + 0.5 : 47.0;
      const excavated = physics.detonateBlast(bx, by, bz, { radius: 3.4 });
      audio.playReaction('blast');
      return { pos: [bx, by, bz], excavated };
    };

    const setVisorPreset = (presetKey) => {
      const k = String(presetKey || 'vis').toLowerCase();
      const idx = VISOR_ORDER.indexOf(k);
      state.visorIdx = idx >= 0 ? idx : 0;
      renderer.setEmSensorPreset(VISOR_ORDER[state.visorIdx]);
      btnVisor.textContent = `Visor: ${VISOR_ORDER[state.visorIdx].toUpperCase()}`;
      return VISOR_ORDER[state.visorIdx];
    };

    const setTimeOfDay = (val) => {
      const lbl = renderer.setTimeOfDay(val);
      btnSun.textContent = `Sun: ${lbl}`;
      return lbl;
    };

    state.triggerCollapseDemo = triggerCollapseDemo;
    state.triggerSodiumWaterDemo = triggerSodiumWaterDemo;
    state.triggerThermiteDemo = triggerThermiteDemo;
    state.triggerBlastDemo = triggerBlastDemo;
    state.setVisorPreset = setVisorPreset;
    state.setTimeOfDay = setTimeOfDay;
    state.smeltRecipe = (id) => {
      const r = physics.smeltRecipe(id);
      if (r?.ok) audio.playSmelt();
      renderHotbar();
      if (!drawerEl.classList.contains('hidden')) renderForgeDrawer();
      return r;
    };
    state.craftPickaxe = (k) => {
      const r = physics.inventory.craftPickaxe(k);
      renderHotbar();
      if (!drawerEl.classList.contains('hidden')) renderForgeDrawer();
      return r;
    };
    state.getInventory = () => physics.inventory.getSummary();
    state.getBiome = () => world.getBiomeAt(Math.floor(controller.state.pos[0]), Math.floor(controller.state.pos[2]));
    state.getPlayerPos = () => [...controller.state.pos];

    let swingTimer = 0;
    const placeTorchAhead = () => {
      const hit = world.raycast(controller.getEyePos(), controller.getForward(), 10.0);
      const tx = hit ? hit.placeX : Math.floor(controller.state.pos[0] + controller.getForward()[0] * 2);
      const ty = hit ? hit.placeY : Math.floor(controller.state.pos[1] + 1);
      const tz = hit ? hit.placeZ : Math.floor(controller.state.pos[2] + controller.getForward()[2] * 2);
      const ok = physics.placeTorch(tx, ty, tz);
      swingTimer = 0.25;
      return ok;
    };
    state.placeTorch = placeTorchAhead;

    document.getElementById('btn-collapse-demo')?.addEventListener('click', triggerCollapseDemo);
    document.getElementById('btn-na-demo')?.addEventListener('click', triggerSodiumWaterDemo);
    document.getElementById('btn-thermite-demo')?.addEventListener('click', triggerThermiteDemo);
    document.getElementById('btn-torch')?.addEventListener('click', placeTorchAhead);

    const cycleHeatmap = () => {
      state.heatmapMode = (state.heatmapMode + 1) % 3;
      btnHeatmap.textContent = ['Mode: PBR', 'Mode: Stress', 'Mode: Thermal'][state.heatmapMode];
    };
    const cycleVisor = () => setVisorPreset(VISOR_ORDER[(state.visorIdx + 1) % VISOR_ORDER.length]);
    const cycleTool = () => {
      const order = ['mine', 'torch', 'blast'];
      const i = (order.indexOf(state.toolMode) + 1) % order.length;
      state.toolMode = order[i];
      btnTool.textContent = `Tool: ${state.toolMode[0].toUpperCase()}${state.toolMode.slice(1)}`;
    };
    const cycleSun = () => {
      state.sunIdx = (state.sunIdx + 1) % SUN_STOPS.length;
      setTimeOfDay(SUN_STOPS[state.sunIdx]);
    };
    const toggleAudio = () => {
      audio.unlock();
      state.audioMuted = audio.toggleMute();
      if (btnAudio) btnAudio.textContent = `Sound: ${state.audioMuted ? 'OFF' : 'ON'}`;
      return state.audioMuted;
    };
    state.toggleAudio = toggleAudio;
    btnAudio?.addEventListener('click', toggleAudio);

    btnHeatmap.addEventListener('click', cycleHeatmap);
    btnVisor.addEventListener('click', cycleVisor);
    btnTool.addEventListener('click', cycleTool);
    btnSun.addEventListener('click', cycleSun);

    const actPrimary = () => {
      audio.unlock();
      swingTimer = 0.28;
      const hit = world.raycast(controller.getEyePos(), controller.getForward(), 10.0);
      if (!hit) return;
      if (state.toolMode === 'mine') {
        const broke = physics.mineBlock(hit.x, hit.y, hit.z);
        if (broke) audio.playBlockBreak(hit.matInfo.key, hit.isGlass);
        else audio.playMineHit(hit.matInfo.key, hit.isGlass);
        renderHotbar();
      } else if (state.toolMode === 'torch') {
        physics.applyThermalTorch(hit.x, hit.y, hit.z, 620);
        audio.playReaction('quench');
      } else if (state.toolMode === 'blast') {
        physics.detonateBlast(hit.x + 0.5, hit.y + 0.5, hit.z + 0.5);
        audio.playReaction('blast');
      }
    };

    const actPlace = () => {
      audio.unlock();
      swingTimer = 0.22;
      const hit = world.raycast(controller.getEyePos(), controller.getForward(), 10.0);
      if (!hit) return;
      const key = HOTBAR_MATERIAL_KEYS[state.selectedSlot];
      const placed = physics.placeBlock(hit.placeX, hit.placeY, hit.placeZ, key, {
        consume: true,
        playerPos: controller.state.pos
      });
      if (placed) audio.playBlockPlace(key);
      renderHotbar();
    };

    mountTouchControls({
      mode: 'fps',
      onMove: (v) => controller.setTouchMove(v),
      onLook: (d) => controller.addLookDelta(d.dx, d.dy),
      actions: [
        { label: 'Mine', onPress: actPrimary },
        { label: 'Place', onPress: actPlace },
        { label: 'Jump', onPress: () => controller.triggerJump() },
        { label: 'Blast', onPress: triggerBlastDemo },
        { label: 'Visor', onPress: cycleVisor }
      ]
    });

    document.querySelectorAll('.hud-btn').forEach((btn) => {
      btn.addEventListener('click', () => btn.blur());
    });

    const isFormEl = (el) => el && ['SELECT', 'INPUT', 'TEXTAREA'].includes(el.tagName);
    window.addEventListener('keydown', (e) => {
      if (isFormEl(e.target) || isFormEl(document.activeElement)) return;
      if ((e.code === 'Space' || e.code === 'Enter') && (e.target?.tagName === 'BUTTON' || document.activeElement?.tagName === 'BUTTON')) return;
      if (e.code === 'KeyH') cycleHeatmap();
      if (e.code === 'KeyV') cycleVisor();
      if (e.code === 'KeyN') cycleSun();
      if (e.code === 'KeyM') toggleAudio();
      if (e.code === 'KeyQ') placeTorchAhead();
      if (e.code === 'KeyC' || e.code === 'KeyE') toggleForge();
      if (e.code === 'KeyT') { state.toolMode = 'torch'; btnTool.textContent = 'Tool: Torch'; }
      if (e.code === 'KeyB') triggerBlastDemo();
      if (e.code.startsWith('Digit')) {
        const d = Number(e.code.slice(5));
        const slot = d === 0 ? 9 : d - 1;
        if (slot >= 0 && slot < HOTBAR_MATERIAL_KEYS.length) {
          state.selectedSlot = slot;
          renderHotbar();
        }
      }
    });

    const lockHint = document.createElement('div');
    lockHint.id = 'craft-lock-hint';
    lockHint.style.cssText = 'position:fixed;left:50%;bottom:120px;transform:translateX(-50%);z-index:22;padding:6px 12px;border-radius:999px;background:rgba(10,15,24,0.78);border:1px solid rgba(74,222,128,0.4);color:#e2e8f0;font:600 11px/1.2 ui-sans-serif,system-ui,sans-serif;pointer-events:none;white-space:nowrap;transition:opacity 0.15s ease;';
    lockHint.textContent = 'Click to lock mouse · WASD · Space Jump · Hold LMB Mine · RMB Place · Scroll Slot · Esc Unlock';
    const isCoarseCraft = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches || navigator.maxTouchPoints > 1);
    if (!isCoarseCraft) document.body.appendChild(lockHint);
    let primaryHeld = false;
    let mineHoldCd = 0;
    const syncCraftHint = () => {
      const locked = document.pointerLockElement === canvas;
      lockHint.style.opacity = locked ? '0' : '1';
      if (!locked) primaryHeld = false;
    };
    document.addEventListener('pointerlockchange', syncCraftHint);

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('wheel', (e) => {
      if (e.deltaY === 0) return;
      e.preventDefault();
      const dir = e.deltaY > 0 ? 1 : -1;
      state.selectedSlot = (state.selectedSlot + dir + HOTBAR_MATERIAL_KEYS.length) % HOTBAR_MATERIAL_KEYS.length;
      renderHotbar();
    }, { passive: false });
    canvas.addEventListener('mousedown', (e) => {
      audio.unlock();
      if (document.pointerLockElement !== canvas) {
        if (e.button === 0 && !isCoarseCraft) {
          canvas.requestPointerLock?.();
        }
        return;
      }
      if (e.button === 0) {
        primaryHeld = true;
        mineHoldCd = 0.24;
        actPrimary();
      } else if (e.button === 2) actPlace();
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) primaryHeld = false;
    });

    state.ready = true;
    let lastT = performance.now() / 1000;
    let fpsAccum = 0;
    let fpsFrames = 0;
    let lastHud = 0;
    let lastXrFire = false;
    let lastXrAlt = false;
    let lastXrJump = false;
    let lastXrGrip = false;
    let lastXrVisor = false;
    let hadXrMove = false;
    let hudRevealed = false;

    const frame = () => {
      const now = performance.now() / 1000;
      const dt = Math.min(0.05, Math.max(0.001, now - lastT));
      lastT = now;

      const xrIn = xrManager.pollInput(dt);
      const sbsPreview = xrManager.getMode() === 'stereo-preview';
      if (xrIn.activeSources > 0 || sbsPreview) {
        if (xrIn.moveX !== 0 || xrIn.moveY !== 0) {
          controller.setTouchMove({ x: xrIn.moveX, y: xrIn.moveY });
          hadXrMove = true;
        } else if (hadXrMove) {
          controller.setTouchMove({ x: 0, y: 0 });
          hadXrMove = false;
        }
        if (xrIn.snapTurnRad !== 0) {
          controller.state.yaw += xrIn.snapTurnRad;
        }
        if (xrIn.jump && !lastXrJump) controller.triggerJump();
        if (xrIn.fire && !lastXrFire) actPrimary();
        if (xrIn.altFire && !lastXrAlt) actPlace();
        if (xrIn.gripRight && !lastXrGrip) {
          state.selectedSlot = (state.selectedSlot + 1) % HOTBAR_MATERIAL_KEYS.length;
          renderHotbar();
        }
        if (xrIn.buttonB && !lastXrVisor) cycleVisor();
      } else if (hadXrMove) {
        controller.setTouchMove({ x: 0, y: 0 });
        hadXrMove = false;
      }
      lastXrFire = xrIn.fire;
      lastXrAlt = xrIn.altFire;
      lastXrJump = xrIn.jump;
      lastXrGrip = xrIn.gripRight;
      lastXrVisor = xrIn.buttonB;

      controller.update(dt);
      const eye = controller.getEyePos();
      const fwd = controller.getForward();
      physics.setPlayerProbe(eye);
      physics.step(dt);

      const hit = world.raycast(eye, fwd, 10.0);
      if (primaryHeld && state.toolMode === 'mine' && document.pointerLockElement === canvas) {
        mineHoldCd -= dt;
        if (mineHoldCd <= 0) {
          const eff = hit ? physics.inventory.evaluateMining(hit.matInfo.key) : null;
          const speedMul = Math.max(0.5, eff?.speedMultiplier || 1.0);
          mineHoldCd = Math.max(0.16, Math.min(0.34, 0.28 / speedMul));
          actPrimary();
        }
      }
      if (mineBar && mineBarFill) {
        const dmg = hit ? (world.getDamage?.(hit.x, hit.y, hit.z) || 0) : 0;
        if (hit && dmg > 0) {
          mineBar.classList.remove('hidden');
          mineBarFill.style.width = `${Math.min(100, Math.round((dmg / 255) * 100))}%`;
        } else {
          mineBar.classList.add('hidden');
        }
      }
      if (swingTimer > 0) swingTimer = Math.max(0, swingTimer - dt);
      const tex = ctx.getCurrentTexture();
      renderer.render({
        colorView: tex.createView(),
        width: canvas.width,
        height: canvas.height,
        eyePos: eye,
        forward: fwd,
        timeS: now,
        heatmapMode: state.heatmapMode,
        targetHit: hit,
        equippedPickKey: physics.inventory.pickaxe.matKey,
        swingPhase: swingTimer > 0 ? (1 - swingTimer / 0.28) : 0,
        stereoActive: sbsPreview,
        ipdM: xrManager.ipdM
      });

      state.frames += 1;
      if (!hudRevealed) {
        hudRevealed = true;
        revealHud();
      }
      fpsAccum += dt;
      fpsFrames += 1;

      if (now - lastHud >= 0.16) {
        lastHud = now;
        if (fpsAccum > 0) {
          state.fps = Math.round(fpsFrames / fpsAccum);
          fpsAccum = 0;
          fpsFrames = 0;
        }
        const st = physics.getStats();
        state.stats = st;
        const biome = world.getBiomeAt(Math.floor(controller.state.pos[0]), Math.floor(controller.state.pos[2]));
        const mineEff = hit ? physics.inventory.evaluateMining(hit.matInfo.key) : null;
        state.crosshair = hit
          ? {
              key: hit.matInfo.key,
              rho0: hit.matInfo.rho0,
              tMelt: hit.matInfo.tMelt,
              tempK: hit.tempK,
              stressRatio: hit.stressRatio,
              isGlass: hit.isGlass
            }
          : null;
        state.uncapturedErrors = gpu.uncapturedErrors;

        const pr = st.ambientFluidProbe || { tempK: 293, pressurePa: 101325 };
        if (toolBarLabel && toolBarFill && toolBarPct) {
          const durPct = Math.max(0, Math.min(100, Math.round((st.equippedPickaxe.durability || 0) * 100)));
          toolBarLabel.textContent = `Pick: ${st.equippedPickaxe.matKey}`;
          toolBarFill.style.width = `${durPct}%`;
          toolBarFill.style.backgroundColor = durPct > 55 ? '#4ade80' : (durPct > 25 ? '#facc15' : '#ef4444');
          toolBarPct.textContent = `${durPct}%`;
        }
        matEl.textContent = hit
          ? `${hit.matInfo.key}${hit.isGlass ? ' (glass)' : ''} · ${biome.name.split(' ')[0]}\n` +
            `ρ=${hit.matInfo.rho0.toFixed(0)} kg/m³ · T=${hit.tempK.toFixed(0)} K · σ=${Math.round(hit.stressRatio * 100)}%\n` +
            `Pick: ${st.equippedPickaxe.matKey} (${mineEff.speedMultiplier.toFixed(1)}×) · Air ${pr.tempK.toFixed(0)} K/${(pr.pressurePa / 1000).toFixed(0)} kPa`
          : `Biome: ${biome.name}\nPick: ${st.equippedPickaxe.matKey} · Air ${pr.tempK.toFixed(0)} K/${(pr.pressurePa / 1000).toFixed(0)} kPa`;

        const mpmAct = st.telemetry?.mpm?.activeCount || st.telemetry?.activeEstimate || 0;
        const fvmPeak = Math.max(st.telemetry?.fvm?.maxTempK || 293, st.telemetry?.fvm?.peakTempK || 293);
        physEl.textContent =
          `MPM: ${mpmAct} pts · FVM Peak: ${fvmPeak.toFixed(0)} K\n` +
          `Mined: ${st.minedBlocks} · Col: ${st.collapsedBlocks} · Flow: ${st.fluidFlowEvents}\n` +
          `Rxn: ${st.reactionEvents} (Th: ${st.thermiteReactions}) · Smelt: ${st.smeltedCount}\n` +
          `FPS: ${state.fps} · GPU: LIVE`;
      }

      requestAnimationFrame(frame);
    };
    let cleanedUp = false;
    const cleanup = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      xrManager?.dispose?.();
      controller?.dispose?.();
      renderer?.dispose?.();
      physics?.dispose?.();
      audio?.dispose?.();
    };
    window.addEventListener('pagehide', cleanup);
    window.addEventListener('beforeunload', cleanup);
    requestAnimationFrame(frame);
  } catch (err) {
    revealHud();
    console.error('[ulg-craft] Fatal:', err);
    state.uncapturedErrors.push(String(err?.message || err));
    if (physEl) physEl.textContent = `ERROR: ${err?.message || err}`;
  }
}

main();
