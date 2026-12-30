// ULG-Fortress Entry Point (`src/fortress/main.js`)
//
// 3D Cutaway Dwarf Fortress clone powered by:
//   - ULG2 WebGPU physics (cave-ins, aquifer/magma fluids, forge smelting past real T_melt)
//   - PeerCompute local model agent AI (`Qwen2.5-0.5B Q4_K_M` via Wllama + catalog models)

import { initUlgWebGpu } from '../shared/ulgGpuContext.js';
import {
  DESIG_CHOP,
  DESIG_MINE,
  DESIG_PILLAR,
  FW_X,
  FW_Y,
  FW_Z,
  createFortressWorld
} from './fortressWorld.js';
import { createFortressPhysics } from './ulgFortressPhysics.js';
import {
  LOCAL_MODEL_OPTIONS,
  createPeerComputeDwarfBrain
} from './peercomputeDwarfBrain.js';
import { createFortressDwarves } from './fortressDwarves.js';
import { createFortressRenderer } from './fortressRenderer.js';

async function main() {
  const canvas = document.getElementById('fortress-canvas');
  const zValEl = document.getElementById('z-val');
  const zSlider = document.getElementById('z-slider');
  const fortPhysEl = document.getElementById('fort-phys');
  const aiPillEl = document.getElementById('ai-pill');
  const aiStatsEl = document.getElementById('ai-stats');
  const modelSelect = document.getElementById('model-select');
  const rosterEl = document.getElementById('dwarf-roster');
  const selNameEl = document.getElementById('selected-dwarf-name');
  const overseerInput = document.getElementById('overseer-input');
  const chronicleEl = document.getElementById('chronicle');

  const chronicleLines = [];
  const pushLog = (msg) => {
    chronicleLines.push(msg);
    if (chronicleLines.length > 40) chronicleLines.shift();
    if (chronicleEl) {
      chronicleEl.innerHTML = chronicleLines.map((l) => `<div class="chron-line">${l.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))}</div>`).join('');
      chronicleEl.scrollTop = chronicleEl.scrollHeight;
    }
  };

  const state = {
    ready: false,
    webgpuReady: false,
    uncapturedErrors: [],
    activeZ: 13,
    tool: 'mine',
    heatmapMode: 0,
    speed: 1,
    selectedDwarf: 0,
    brainStats: null,
    physicsStats: null,
    dwarves: [],
    fps: 0,
    frames: 0,
    setActiveZ: null,
    sendOverseerOrder: null,
    triggerCaveIn: null,
    triggerForgeSmelt: null,
    triggerSteamBreach: null
  };
  window.__ULG_FORTRESS__ = state;

  // Populate model selector
  for (const opt of LOCAL_MODEL_OPTIONS) {
    const el = document.createElement('option');
    el.value = opt.id;
    el.textContent = opt.label;
    modelSelect.appendChild(el);
  }

  try {
    const gpu = await initUlgWebGpu({ label: 'ulg-fortress-webgpu', optionalFeatures: ['shader-f16'] });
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

    const world = createFortressWorld({ seed: 9001 });
    const fortPhys = createFortressPhysics(gpu.device, world);
    const renderer = createFortressRenderer(gpu.device, format, world, fortPhys.physics);

    const brain = createPeerComputeDwarfBrain({
      onStatusChange({ status, message }) {
        aiPillEl.className = `ai-pill ${status}`;
        aiPillEl.textContent = status.toUpperCase();
        pushLog(`[PeerCompute] ${message}`);
      },
      onDecision() {
        renderRoster();
      }
    });

    const colony = createFortressDwarves(world, fortPhys, brain, { onLog: pushLog });
    state.dwarves = colony.dwarves;

    // Orbit camera state centered on starter hall & mountainside cutaway
    const cam = {
      target: [16.5, 9.2, 16.5],
      yaw: 0.58,
      pitch: 0.62,
      dist: 30.0
    };
    const keys = new Set();
    let dragging = false;
    let lastX = 0, lastY = 0;

    canvas.addEventListener('mousedown', (e) => {
      dragging = true; lastX = e.clientX; lastY = e.clientY;
    });
    window.addEventListener('mouseup', () => { dragging = false; });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      cam.yaw -= (e.clientX - lastX) * 0.006;
      cam.pitch = Math.max(0.22, Math.min(1.42, cam.pitch + (e.clientY - lastY) * 0.006));
      lastX = e.clientX; lastY = e.clientY;
    });
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      cam.dist = Math.max(10, Math.min(58, cam.dist + e.deltaY * 0.03));
    }, { passive: false });

    const setActiveZ = (z) => {
      const clamped = Math.max(1, Math.min(FW_Y - 1, Math.round(z)));
      state.activeZ = clamped;
      zValEl.textContent = String(clamped);
      zSlider.value = String(clamped);
      world.markDirty();
    };
    state.setActiveZ = setActiveZ;

    zSlider.addEventListener('input', (e) => setActiveZ(Number(e.target.value)));
    document.getElementById('btn-z-down').addEventListener('click', () => setActiveZ(state.activeZ - 1));
    document.getElementById('btn-z-up').addEventListener('click', () => setActiveZ(state.activeZ + 1));

    document.querySelectorAll('[data-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tool = btn.dataset.tool;
        document.querySelectorAll('[data-tool]').forEach((b) => b.classList.toggle('active-tool', b === btn));
      });
    });

    const triggerCaveIn = () => {
      const count = fortPhys.triggerCaveInAt(16, 16);
      colony.alertHazard(`Cave-in collapsed ${count} ceiling blocks in the great hall!`);
      return count;
    };
    const triggerForgeSmelt = () => {
      fortPhys.stokeSmelter('Fe');
      pushLog('[FORGE] Crucible heated above Fe T_melt=1811 K!');
      return fortPhys.getStats();
    };
    const triggerSteamBreach = () => {
      fortPhys.triggerSteamMagmaBreach();
      colony.alertHazard('Steam eruption from magma-water quench at smelter hearth!');
      return fortPhys.getStats();
    };

    state.triggerCaveIn = triggerCaveIn;
    state.triggerForgeSmelt = triggerForgeSmelt;
    state.triggerSteamBreach = triggerSteamBreach;

    document.getElementById('btn-cavein').addEventListener('click', triggerCaveIn);
    document.getElementById('btn-smelt').addEventListener('click', triggerForgeSmelt);
    document.getElementById('btn-steam').addEventListener('click', triggerSteamBreach);

    document.getElementById('btn-heatmap').addEventListener('click', (e) => {
      state.heatmapMode = (state.heatmapMode + 1) % 3;
      e.target.textContent = ['Mode: PBR', 'Mode: Stress', 'Mode: Thermal'][state.heatmapMode];
    });
    document.getElementById('btn-speed').addEventListener('click', (e) => {
      const opts = [1, 2, 0];
      state.speed = opts[(opts.indexOf(state.speed) + 1) % opts.length];
      e.target.textContent = state.speed === 0 ? 'Speed: Pause' : `Speed: ${state.speed}x`;
    });

    // Click to designate directly on active floor slice (Shift+Click)
    canvas.addEventListener('click', (e) => {
      if (!e.shiftKey) return;
      const x = Math.max(2, Math.min(FW_X - 3, Math.round(cam.target[0] + (Math.random() - 0.5) * 4)));
      const z = Math.max(2, Math.min(FW_Z - 3, Math.round(cam.target[2] + (Math.random() - 0.5) * 4)));
      const dCode = state.tool === 'mine' ? DESIG_MINE : (state.tool === 'pillar' ? DESIG_PILLAR : DESIG_CHOP);
      world.setDesig(x, Math.min(state.activeZ, 9), z, dCode);
      pushLog(`[DESIG] Marked ${state.tool.toUpperCase()} at (${x},9,${z}).`);
    });

    const renderRoster = () => {
      rosterEl.innerHTML = '';
      colony.dwarves.forEach((d, idx) => {
        const card = document.createElement('div');
        card.className = `dwarf-card${idx === state.selectedDwarf ? ' selected' : ''}`;
        card.innerHTML =
          `<div class="dwarf-top"><span>${d.name}</span><span>${d.role}</span></div>` +
          `<div class="dwarf-act">${d.currentAction} · ${d.statusText}</div>` +
          `<div class="dwarf-thought">${d.speech ? `"${d.speech}"` : d.thought}</div>`;
        card.addEventListener('click', () => {
          state.selectedDwarf = idx;
          selNameEl.textContent = d.name;
          renderRoster();
        });
        rosterEl.appendChild(card);
      });
    };
    renderRoster();

    const sendOverseerOrder = async (dwarfIdx, msg) => {
      const d = colony.dwarves[dwarfIdx] || colony.dwarves[0];
      pushLog(`[Overseer → ${d.name}] ${msg}`);
      const res = await colony.requestBrainDecision(d, { overseerMessage: msg, urgent: true });
      renderRoster();
      return res;
    };
    state.sendOverseerOrder = sendOverseerOrder;

    const handleSend = () => {
      const msg = overseerInput.value.trim();
      if (!msg) return;
      overseerInput.value = '';
      void sendOverseerOrder(state.selectedDwarf, msg);
    };
    document.getElementById('btn-send-order').addEventListener('click', handleSend);
    overseerInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleSend(); });

    modelSelect.addEventListener('change', (e) => {
      void brain.loadLocalModel(e.target.value, colony.dwarves);
    });

    window.addEventListener('keydown', (e) => {
      if (document.activeElement === overseerInput) return;
      keys.add(e.code);
      if (e.key === ',' || e.key === '<') setActiveZ(state.activeZ - 1);
      if (e.key === '.' || e.key === '>') setActiveZ(state.activeZ + 1);
    });
    window.addEventListener('keyup', (e) => keys.delete(e.code));

    state.ready = true;
    pushLog('[ULG2] Mountainside fortress ready — loading PeerCompute local GGUF...');
    // Kick off real local PeerCompute GGUF model load asynchronously (non-blocking 60fps UI!)
    void brain.loadLocalModel(LOCAL_MODEL_OPTIONS[0].id, colony.dwarves);

    let lastT = performance.now() / 1000;
    let fpsAccum = 0, fpsCount = 0, lastHud = 0;

    const frame = () => {
      const now = performance.now() / 1000;
      const dt = Math.min(0.05, Math.max(0.001, now - lastT));
      lastT = now;

      const panSpeed = 12 * dt;
      if (keys.has('KeyW')) cam.target[2] -= panSpeed;
      if (keys.has('KeyS')) cam.target[2] += panSpeed;
      if (keys.has('KeyA')) cam.target[0] -= panSpeed;
      if (keys.has('KeyD')) cam.target[0] += panSpeed;

      const simDt = dt * state.speed;
      if (simDt > 0) {
        colony.update(simDt);
        fortPhys.step(simDt);
      }

      const cx = cam.target[0] + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist;
      const cy = cam.target[1] + Math.sin(cam.pitch) * cam.dist;
      const cz = cam.target[2] + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist;

      const tex = ctx.getCurrentTexture();
      renderer.render({
        colorView: tex.createView(),
        width: canvas.width,
        height: canvas.height,
        cameraEye: [cx, cy, cz],
        cameraTarget: cam.target,
        activeZ: state.activeZ,
        dwarves: colony.dwarves,
        timeS: now,
        heatmapMode: state.heatmapMode
      });

      state.frames += 1;
      fpsAccum += dt; fpsCount += 1;

      if (now - lastHud >= 0.25) {
        lastHud = now;
        if (fpsAccum > 0) {
          state.fps = Math.round(fpsCount / fpsAccum);
          fpsAccum = 0; fpsCount = 0;
        }
        const bStats = brain.getStats();
        const pStats = fortPhys.getStats();
        state.brainStats = bStats;
        state.physicsStats = pStats;
        state.uncapturedErrors = gpu.uncapturedErrors;

        const mpmAct = pStats.telemetry?.mpm?.activeCount || pStats.telemetry?.activeEstimate || 0;
        const fvmT = pStats.telemetry?.fvm?.peakTempK || pStats.telemetry?.fvm?.maxTempK || 293;
        fortPhysEl.textContent =
          `MPM: ${mpmAct} pts · Cave-ins: ${pStats.caveIns}\n` +
          `Ingots: ${pStats.smeltedIngots} · Steam: ${pStats.steamEruptions}\n` +
          `FVM Peak T: ${fvmT.toFixed(0)} K\n` +
          `FPS: ${state.fps} · GPU: LIVE`;

        aiStatsEl.textContent =
          `Model: ${bStats.modelId}\n` +
          `State: ${bStats.status} (${Math.round(bStats.loadProgress * 100)}%)\n` +
          `Decisions: ${bStats.llmDecisionsCount} · Tokens: ${bStats.tokensGenerated}\n` +
          `Speed: ${bStats.lastTokensPerSec} tok/s · Last: ${bStats.lastLatencyMs}ms`;
      }

      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  } catch (err) {
    console.error('[ulg-fortress] Fatal:', err);
    state.uncapturedErrors.push(String(err?.message || err));
    if (fortPhysEl) fortPhysEl.textContent = `ERROR: ${err?.message || err}`;
  }
}

main();
