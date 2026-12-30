// ULG-Craft Entry Point (`src/voxelcraft/main.js`)
//
// Ground-up native WebGPU Minecraft-style sandbox powered directly by ULG2:
//   - 20 Gate 1-2 elements & compounds with linear GGX PBR + complex (n, k) Fresnel
//   - Cantilever structural collapse -> live bonded MLS-MPM rubble
//   - Stefan melting/freezing, magma-water steam quenching, wood/coal ignition, Na + H2O blasts

import { initUlgWebGpu } from '../shared/ulgGpuContext.js';
import { HOTBAR_MATERIAL_KEYS, createVoxelCraftWorld } from './voxelWorld.js';
import { createCraftPhysics } from './ulgCraftPhysics.js';
import { createPlayerController } from './playerController.js';
import { createVoxelRenderer } from './voxelRenderer.js';

async function main() {
  const canvas = document.getElementById('craft-canvas');
  const matEl = document.getElementById('craft-mat');
  const physEl = document.getElementById('craft-phys');
  const hotbarEl = document.getElementById('hotbar');
  const btnHeatmap = document.getElementById('btn-heatmap');
  const btnTool = document.getElementById('btn-tool');

  const state = {
    ready: false,
    webgpuReady: false,
    uncapturedErrors: [],
    selectedSlot: 0,
    toolMode: 'mine', // mine | torch | blast
    heatmapMode: 0,   // 0=PBR, 1=Stress, 2=Thermal
    fps: 0,
    frames: 0,
    stats: null,
    crosshair: null,
    triggerCollapseDemo: null,
    triggerSodiumWaterDemo: null,
    triggerBlastDemo: null
  };
  window.__ULG_CRAFT__ = state;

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
    const controller = createPlayerController(canvas, world, { spawnX: 39.5, spawnZ: 46.5 });
    const renderer = createVoxelRenderer(gpu.device, format, world, physics.physics);

    // Pre-build initial visible chunks before first frame
    renderer.flushDirtyChunks(64);

    // Hotbar UI strictly using derived ULG albedo hex colors
    const renderHotbar = () => {
      hotbarEl.innerHTML = '';
      HOTBAR_MATERIAL_KEYS.forEach((key, idx) => {
        const info = world.bank.getMaterialInfo(key);
        const slot = document.createElement('button');
        slot.className = `slot${idx === state.selectedSlot ? ' active' : ''}`;
        slot.innerHTML =
          `<div class="slot-swatch" style="background:${info.albedoHex}"></div>` +
          `<div class="slot-key">${(idx + 1) % 10}:${key}</div>`;
        slot.addEventListener('click', () => {
          state.selectedSlot = idx;
          renderHotbar();
        });
        hotbarEl.appendChild(slot);
      });
    };
    renderHotbar();

    const triggerCollapseDemo = () => {
      // Remove the supporting stone column under the showcase cliff-arch so ULG cantilever stress collapses it into MPM rubble!
      physics.mineBlock(34, 21, 34);
      physics.mineBlock(34, 22, 34);
      physics.mineBlock(34, 23, 34);
      physics.mineBlock(34, 21, 35);
      physics.mineBlock(34, 22, 35);
      physics.mineBlock(34, 23, 35);
      // Also build & drop a weak clay/sand overhang right in front of spawn
      for (let i = 0; i < 6; i += 1) {
        physics.placeBlock(38 + i, 24, 38, 'Al2FeSi4O13');
      }
      physics.placeBlock(38, 25, 38, 'SiO2');
      physics.placeBlock(41, 25, 38, 'SiO2');
      return physics.getStats();
    };

    const triggerSodiumWaterDemo = () => {
      // Place reactive Na directly into the basin H2O lake in view -> Gate 2 exothermic blast & steam plume!
      physics.placeBlock(43, 18, 39, 'H2O');
      physics.placeBlock(44, 18, 39, 'Na');
      // Also heat the nearby timber tree & magma interface
      physics.applyThermalTorch(48, 20, 42, 950);
      return physics.getStats();
    };

    const triggerBlastDemo = () => {
      const eye = controller.getEyePos();
      const fwd = controller.getForward();
      const hit = world.raycast(eye, fwd, 18.0);
      const bx = hit ? hit.x + 0.5 : 40.0;
      const by = hit ? hit.y + 0.5 : 22.0;
      const bz = hit ? hit.z + 0.5 : 37.0;
      const excavated = physics.detonateBlast(bx, by, bz, { radius: 3.4 });
      return { pos: [bx, by, bz], excavated };
    };

    state.triggerCollapseDemo = triggerCollapseDemo;
    state.triggerSodiumWaterDemo = triggerSodiumWaterDemo;
    state.triggerBlastDemo = triggerBlastDemo;

    document.getElementById('btn-collapse-demo')?.addEventListener('click', triggerCollapseDemo);
    document.getElementById('btn-na-demo')?.addEventListener('click', triggerSodiumWaterDemo);

    const cycleHeatmap = () => {
      state.heatmapMode = (state.heatmapMode + 1) % 3;
      const labels = ['Mode: PBR', 'Mode: Stress', 'Mode: Thermal'];
      btnHeatmap.textContent = labels[state.heatmapMode];
    };
    const cycleTool = () => {
      const order = ['mine', 'torch', 'blast'];
      const i = (order.indexOf(state.toolMode) + 1) % order.length;
      state.toolMode = order[i];
      btnTool.textContent = `Tool: ${state.toolMode[0].toUpperCase()}${state.toolMode.slice(1)}`;
    };
    btnHeatmap.addEventListener('click', cycleHeatmap);
    btnTool.addEventListener('click', cycleTool);

    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyH') cycleHeatmap();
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

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('mousedown', (e) => {
      if (e.shiftKey) return;
      if (document.pointerLockElement !== canvas && e.button === 0 && e.detail === 2) {
        canvas.requestPointerLock?.();
        return;
      }
      const hit = world.raycast(controller.getEyePos(), controller.getForward(), 10.0);
      if (!hit) return;
      if (e.button === 0) {
        if (state.toolMode === 'mine') physics.mineBlock(hit.x, hit.y, hit.z);
        else if (state.toolMode === 'torch') physics.applyThermalTorch(hit.x, hit.y, hit.z, 620);
        else if (state.toolMode === 'blast') physics.detonateBlast(hit.x + 0.5, hit.y + 0.5, hit.z + 0.5);
      } else if (e.button === 2) {
        const key = HOTBAR_MATERIAL_KEYS[state.selectedSlot];
        physics.placeBlock(hit.placeX, hit.placeY, hit.placeZ, key);
      }
    });

    state.ready = true;
    let lastT = performance.now() / 1000;
    let fpsAccum = 0;
    let fpsFrames = 0;
    let lastHud = 0;

    const frame = () => {
      const now = performance.now() / 1000;
      const dt = Math.min(0.05, Math.max(0.001, now - lastT));
      lastT = now;

      controller.update(dt);
      physics.step(dt);

      const eye = controller.getEyePos();
      const fwd = controller.getForward();
      const hit = world.raycast(eye, fwd, 10.0);

      const tex = ctx.getCurrentTexture();
      renderer.render({
        colorView: tex.createView(),
        width: canvas.width,
        height: canvas.height,
        eyePos: eye,
        forward: fwd,
        timeS: now,
        heatmapMode: state.heatmapMode,
        targetHit: hit
      });

      state.frames += 1;
      fpsAccum += dt;
      fpsFrames += 1;

      if (now - lastHud >= 0.15) {
        lastHud = now;
        if (fpsAccum > 0) {
          state.fps = Math.round(fpsFrames / fpsAccum);
          fpsAccum = 0;
          fpsFrames = 0;
        }
        const st = physics.getStats();
        state.stats = st;
        state.crosshair = hit
          ? {
              key: hit.matInfo.key,
              rho0: hit.matInfo.rho0,
              tMelt: hit.matInfo.tMelt,
              tempK: hit.tempK,
              stressRatio: hit.stressRatio
            }
          : null;
        state.uncapturedErrors = gpu.uncapturedErrors;

        matEl.textContent = hit
          ? `${hit.matInfo.key} (${hit.matInfo.label.split(' ')[0]})\nρ=${hit.matInfo.rho0.toFixed(0)} kg/m³ · Tm=${hit.matInfo.tMelt.toFixed(0)} K\nT=${hit.tempK.toFixed(0)} K · Stress=${Math.round(hit.stressRatio * 100)}%`
          : 'Air / Sky';
        const mpmAct = st.telemetry?.mpm?.activeCount || st.telemetry?.activeEstimate || 0;
        const fvmT = st.telemetry?.fvm?.maxTempK || 293;
        const fvmPeak = Math.max(fvmT, st.telemetry?.fvm?.peakTempK || 293);
        physEl.textContent =
          `MPM: ${mpmAct} pts · FVM Peak: ${fvmPeak.toFixed(0)} K\n` +
          `Mined: ${st.minedBlocks} · Collapsed: ${st.collapsedBlocks}\n` +
          `Reactions: ${st.reactionEvents} · Melted: ${st.meltedBlocks}\n` +
          `FPS: ${state.fps} · GPU: LIVE`;
      }

      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  } catch (err) {
    console.error('[ulg-craft] Fatal:', err);
    state.uncapturedErrors.push(String(err?.message || err));
    if (physEl) physEl.textContent = `ERROR: ${err?.message || err}`;
  }
}

main();
