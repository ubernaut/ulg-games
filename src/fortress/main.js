// ULG-Fortress Entry Point (`src/fortress/main.js`)
//
// 44x24x44 3D Cutaway Dwarf Fortress clone powered by:
//   - ULG2 WebGPU physics (cave-ins, aquifer/magma floodgates, smelting, workshops)
//   - Full PeerCompute Agent OS (AgentRecordStore, WorldMemoryStore, WorldGoalStore,
//     WorldStandingGoalStore, WorldKnowledgeStore, ResidentProfile + local GGUF LLM)

import { initUlgWebGpu } from '../shared/ulgGpuContext.js';
import { mountTouchControls } from '../shared/touchControls.js';
import { createUlgWebXrManager } from '../shared/ulgWebXr.js';
import {
  DESIG_CHOP,
  DESIG_MINE,
  DESIG_NONE,
  DESIG_PILLAR,
  DESIG_STAIR,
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

const VISOR_ORDER = ['vis', 'ir', 'uv', 'xray', 'radio'];

async function main() {
  const canvas = document.getElementById('fortress-canvas');
  const zValEl = document.getElementById('z-val');
  const zSlider = document.getElementById('z-slider');
  const fortPhysEl = document.getElementById('fort-phys');
  const stockpileEl = document.getElementById('stockpile-strip');
  const aiPillEl = document.getElementById('ai-pill');
  const aiStatsEl = document.getElementById('ai-stats');
  const modelSelect = document.getElementById('model-select');
  const rosterEl = document.getElementById('dwarf-roster');
  const selNameEl = document.getElementById('selected-dwarf-name');
  const overseerInput = document.getElementById('overseer-input');
  const chronicleEl = document.getElementById('chronicle');
  const labelsEl = document.getElementById('dwarf-labels');
  const btnFloodgate = document.getElementById('btn-floodgate');
  const btnVisor = document.getElementById('btn-visor');

  const escapeHtml = (str) => String(str ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

  const chronicleLines = [];
  const pushLog = (msg) => {
    chronicleLines.push(msg);
    if (chronicleLines.length > 48) chronicleLines.shift();
    if (chronicleEl) {
      chronicleEl.innerHTML = chronicleLines.map((l) => `<div class="chron-line">${escapeHtml(l)}</div>`).join('');
      chronicleEl.scrollTop = chronicleEl.scrollHeight;
    }
  };

  const state = {
    ready: false,
    webgpuReady: false,
    uncapturedErrors: [],
    activeZ: 12,
    tool: 'mine',
    heatmapMode: 0,
    visorIdx: 0,
    speed: 1,
    selectedDwarf: 0,
    brainStats: null,
    physicsStats: null,
    stockpiles: null,
    dwarves: [],
    fps: 0,
    frames: 0,
    setActiveZ: null,
    sendOverseerOrder: null,
    triggerDwarfConversation: null,
    triggerCaveIn: null,
    triggerForgeSmelt: null,
    triggerSteamBreach: null,
    toggleFloodgate: null,
    setVisorPreset: null,
    designateBox: null,
    webxr: null
  };
  window.__ULG_FORTRESS__ = state;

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
    const syncFortressStereoUi = (m) => {
      document.body.classList.toggle('fortress-stereo', m === 'stereo-preview');
    };
    const xrManager = createUlgWebXrManager({
      mode: 'native-webgpu',
      device: gpu.device,
      canvas,
      onSessionChange: ({ mode }) => syncFortressStereoUi(mode)
    });
    await xrManager.probeSupport();
    syncFortressStereoUi(xrManager.getMode());
    const xrSlot = document.getElementById('xr-btn-slot');
    if (xrSlot) {
      const vrBtn = xrManager.mountVrButton(xrSlot, { className: 'f-btn' });
      if (vrBtn?.style) vrBtn.style.width = '100%';
    }
    state.webxr = {
      getMode: () => xrManager.getMode(),
      isStereoActive: () => xrManager.isStereoActive(),
      setStereoPreview: (v) => {
        const m = xrManager.setStereoPreview(v);
        syncFortressStereoUi(m);
        return m;
      },
      toggleVr: () => xrManager.toggleVr(),
      injectVirtualInput: (p) => xrManager.injectVirtualInput(p),
      getSupport: () => xrManager.getSupport()
    };

    const brain = createPeerComputeDwarfBrain({
      onStatusChange({ status, message }) {
        aiPillEl.className = `ai-pill ${status}`;
        aiPillEl.textContent = status.toUpperCase();
        pushLog(`[PeerCompute] ${message}`);
      },
      onDecision() {
        renderRoster();
      },
      onConversation() {
        renderRoster();
      }
    });

    const colony = createFortressDwarves(world, fortPhys, brain, { onLog: pushLog });
    state.dwarves = colony.dwarves;

    const cam = {
      target: [21.5, 10.2, 20.5],
      yaw: 0.56,
      pitch: 0.62,
      dist: 29.0
    };
    const keys = new Set();
    let dragging = false;
    let lastX = 0, lastY = 0;
    let dragBox = null;

    const toolToCode = (t) => {
      if (t === 'mine') return DESIG_MINE;
      if (t === 'pillar') return DESIG_PILLAR;
      if (t === 'stair') return DESIG_STAIR;
      if (t === 'chop') return DESIG_CHOP;
      return DESIG_NONE;
    };

    const ndcFromEvent = (e) => {
      const rect = canvas.getBoundingClientRect();
      return [
        ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
        1 - ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2
      ];
    };

    canvas.addEventListener('mousedown', (e) => {
      if (e.shiftKey) {
        const [nx, ny] = ndcFromEvent(e);
        const cell = renderer.pickVoxelOnSlice(nx, ny, state.activeZ);
        if (cell) {
          dragBox = { x0: cell[0], z0: cell[2], x1: cell[0], z1: cell[2], y: cell[1] };
        }
        return;
      }
      dragging = true; lastX = e.clientX; lastY = e.clientY;
    });
    window.addEventListener('mouseup', () => {
      if (dragBox) {
        const code = toolToCode(state.tool);
        const n = world.designateBox(dragBox.x0, dragBox.z0, dragBox.x1, dragBox.z1, dragBox.y, code);
        pushLog(`[DESIG] Marked ${n} cells ${state.tool.toUpperCase()} on Z=${dragBox.y}.`);
        dragBox = null;
      }
      dragging = false;
    });
    window.addEventListener('mousemove', (e) => {
      if (dragBox) {
        const [nx, ny] = ndcFromEvent(e);
        const cell = renderer.pickVoxelOnSlice(nx, ny, dragBox.y);
        if (cell) { dragBox.x1 = cell[0]; dragBox.z1 = cell[2]; }
        return;
      }
      if (!dragging) return;
      cam.yaw -= (e.clientX - lastX) * 0.006;
      cam.pitch = Math.max(0.22, Math.min(1.42, cam.pitch + (e.clientY - lastY) * 0.006));
      lastX = e.clientX; lastY = e.clientY;
    });
    canvas.style.touchAction = 'none';
    let touchOrbit = null;
    let pinchDist = null;
    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        touchOrbit = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        pinchDist = null;
      } else if (e.touches.length === 2) {
        touchOrbit = null;
        pinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: true });
    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (e.touches.length === 1 && touchOrbit) {
        const dx = e.touches[0].clientX - touchOrbit.x;
        const dy = e.touches[0].clientY - touchOrbit.y;
        touchOrbit = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        cam.yaw -= dx * 0.008;
        cam.pitch = Math.max(0.22, Math.min(1.42, cam.pitch + dy * 0.008));
      } else if (e.touches.length === 2) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (pinchDist != null) {
          cam.dist = Math.max(10, Math.min(68, cam.dist - (d - pinchDist) * 0.08));
        }
        pinchDist = d;
      }
    }, { passive: false });
    canvas.addEventListener('touchend', () => { touchOrbit = null; pinchDist = null; }, { passive: true });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      cam.dist = Math.max(10, Math.min(68, cam.dist + e.deltaY * 0.035));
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
      const count = fortPhys.triggerCaveInAt(21, 20);
      colony.alertHazard(`Cave-in collapsed ${count} ceiling blocks in the great hall!`);
      return count;
    };
    const triggerForgeSmelt = () => {
      fortPhys.stokeSmelter('Fe', { force: true });
      pushLog('[FORGE] Crucible heated above Fe T_melt=1811 K!');
      return fortPhys.getStats();
    };
    const triggerSteamBreach = () => {
      fortPhys.triggerSteamMagmaBreach();
      colony.alertHazard('Steam eruption from magma-water quench at smelter hearth!');
      return fortPhys.getStats();
    };
    const toggleFloodgate = () => {
      const open = fortPhys.toggleFloodgate();
      btnFloodgate.textContent = `Floodgate: ${open ? 'Open' : 'Shut'}`;
      pushLog(`[GATE] Floodgates & aquifer sluice ${open ? 'OPENED' : 'SEALED'}.`);
      return open;
    };
    const triggerDwarfConversation = (a = 0, b = 1, topic = 'roof stress and iron smelting') => {
      return colony.triggerDwarfConversation(a, b, topic, false);
    };
    const setVisorPreset = (presetKey) => {
      const k = String(presetKey || 'vis').toLowerCase();
      const idx = VISOR_ORDER.indexOf(k);
      state.visorIdx = idx >= 0 ? idx : 0;
      renderer.setEmSensorPreset(VISOR_ORDER[state.visorIdx]);
      btnVisor.textContent = `Visor: ${VISOR_ORDER[state.visorIdx].toUpperCase()}`;
      return VISOR_ORDER[state.visorIdx];
    };
    const cycleVisor = () => setVisorPreset(VISOR_ORDER[(state.visorIdx + 1) % VISOR_ORDER.length]);

    state.triggerCaveIn = triggerCaveIn;
    state.triggerForgeSmelt = triggerForgeSmelt;
    state.triggerSteamBreach = triggerSteamBreach;
    state.toggleFloodgate = toggleFloodgate;
    state.triggerDwarfConversation = triggerDwarfConversation;
    state.setVisorPreset = setVisorPreset;
    state.designateBox = (x0, z0, x1, z1, y, toolName) => world.designateBox(x0, z0, x1, z1, y, toolToCode(toolName));

    document.getElementById('btn-cavein').addEventListener('click', triggerCaveIn);
    document.getElementById('btn-smelt').addEventListener('click', triggerForgeSmelt);
    document.getElementById('btn-steam').addEventListener('click', triggerSteamBreach);
    btnFloodgate.addEventListener('click', toggleFloodgate);
    document.getElementById('btn-chat').addEventListener('click', () => {
      void triggerDwarfConversation(state.selectedDwarf, (state.selectedDwarf + 1) % colony.dwarves.length, 'roof stress and forge heat');
    });
    btnVisor.addEventListener('click', cycleVisor);

    document.getElementById('btn-heatmap').addEventListener('click', (e) => {
      state.heatmapMode = (state.heatmapMode + 1) % 3;
      e.target.textContent = ['Mode: PBR', 'Mode: Stress', 'Mode: Thermal'][state.heatmapMode];
    });
    document.getElementById('btn-speed').addEventListener('click', (e) => {
      const opts = [1, 2, 0];
      state.speed = opts[(opts.indexOf(state.speed) + 1) % opts.length];
      e.target.textContent = state.speed === 0 ? 'Speed: Pause' : `Speed: ${state.speed}x`;
    });

    const renderRoster = () => {
      rosterEl.innerHTML = '';
      colony.dwarves.forEach((d, idx) => {
        const card = document.createElement('div');
        card.className = `dwarf-card${idx === state.selectedDwarf ? ' selected' : ''}`;
        const goalLabel = d.activeGoalPlan?.activeMilestone?.milestone?.label;
        const goalBadge = goalLabel
          ? `<div class="dwarf-goal">Goal: ${escapeHtml(goalLabel)}</div>`
          : '';
        card.innerHTML =
          `<div class="dwarf-top"><span>${escapeHtml(d.name)}</span><span>${escapeHtml(d.role)}</span></div>` +
          `<div class="dwarf-act">${escapeHtml(d.currentAction)} · ${escapeHtml(d.statusText)}</div>` +
          goalBadge +
          `<div class="dwarf-vitals">` +
            `<div class="dv-item">E<div class="dv-track"><div class="dv-fill e" style="width:${Math.round(d.energy)}%"></div></div></div>` +
            `<div class="dv-item">T<div class="dv-track"><div class="dv-fill t" style="width:${Math.round(d.thirst)}%"></div></div></div>` +
            `<div class="dv-item">M<div class="dv-track"><div class="dv-fill m" style="width:${Math.round(d.mood)}%"></div></div></div>` +
          `</div>` +
          `<div class="dwarf-thought">${d.speech ? `"${escapeHtml(d.speech)}"` : escapeHtml(d.thought)}</div>`;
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
      pushLog(`[Overseer -> ${d.name}] ${msg}`);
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

    const btnSpeed = document.getElementById('btn-speed');
    window.addEventListener('keydown', (e) => {
      const activeTag = document.activeElement?.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag)) return;
      if (e.code === 'Space' && activeTag === 'BUTTON') return;
      keys.add(e.code);
      if (e.key === ',' || e.key === '<') setActiveZ(state.activeZ - 1);
      if (e.key === '.' || e.key === '>') setActiveZ(state.activeZ + 1);
      if (e.code === 'KeyV') cycleVisor();
      if (e.code === 'Space') {
        e.preventDefault();
        state.speed = state.speed ? 0 : 1;
        if (btnSpeed) btnSpeed.textContent = state.speed === 0 ? 'Speed: Pause' : `Speed: ${state.speed}x`;
        pushLog(`[TIME] Simulation ${state.speed ? 'RESUMED' : 'PAUSED'}.`);
      }
    });
    window.addEventListener('keyup', (e) => keys.delete(e.code));

    mountTouchControls({
      mode: 'orbit',
      actions: [
        { label: 'Z -', onPress: () => setActiveZ(state.activeZ - 1) },
        { label: 'Z +', onPress: () => setActiveZ(state.activeZ + 1) },
        { label: 'Cave-In', onPress: triggerCaveIn },
        { label: 'Chat', onPress: () => { void triggerDwarfConversation(0, 1, 'fortress status'); } },
        { label: 'Visor', onPress: cycleVisor }
      ]
    });

    state.ready = true;
    pushLog('[ULG2] 44x24x44 fortress ready — booting PeerCompute Agent OS...');
    void brain.loadLocalModel(LOCAL_MODEL_OPTIONS[0].id, colony.dwarves);

    let lastT = performance.now() / 1000;
    let fpsAccum = 0, fpsCount = 0, lastHud = 0;
    let lastXrFire = false, lastXrAlt = false, lastXrA = false, lastXrB = false;

    const frame = () => {
      const now = performance.now() / 1000;
      const dt = Math.min(0.05, Math.max(0.001, now - lastT));
      lastT = now;

      const xrIn = xrManager.pollInput(dt);
      const sbsPreview = xrManager.getMode() === 'stereo-preview';
      const panSpeed = 14 * dt;
      const fwdX = -Math.sin(cam.yaw), fwdZ = -Math.cos(cam.yaw);
      const rightX = Math.cos(cam.yaw), rightZ = -Math.sin(cam.yaw);
      if (keys.has('KeyW') || keys.has('ArrowUp')) { cam.target[0] += fwdX * panSpeed; cam.target[2] += fwdZ * panSpeed; }
      if (keys.has('KeyS') || keys.has('ArrowDown')) { cam.target[0] -= fwdX * panSpeed; cam.target[2] -= fwdZ * panSpeed; }
      if (keys.has('KeyA') || keys.has('ArrowLeft')) { cam.target[0] -= rightX * panSpeed; cam.target[2] -= rightZ * panSpeed; }
      if (keys.has('KeyD') || keys.has('ArrowRight')) { cam.target[0] += rightX * panSpeed; cam.target[2] += rightZ * panSpeed; }
      if (xrIn.moveX !== 0 || xrIn.moveY !== 0) {
        cam.target[0] += (fwdX * xrIn.moveY + rightX * xrIn.moveX) * panSpeed;
        cam.target[2] += (fwdZ * xrIn.moveY + rightZ * xrIn.moveX) * panSpeed;
      }
      if (xrIn.snapTurnRad !== 0) cam.yaw += xrIn.snapTurnRad;
      if (xrIn.fire && !lastXrFire) setActiveZ(state.activeZ + 1);
      if (xrIn.altFire && !lastXrAlt) setActiveZ(state.activeZ - 1);
      if (xrIn.buttonA && !lastXrA) toggleFloodgate();
      if (xrIn.buttonB && !lastXrB) cycleVisor();
      lastXrFire = xrIn.fire; lastXrAlt = xrIn.altFire; lastXrA = xrIn.buttonA; lastXrB = xrIn.buttonB;
      cam.target[0] = Math.max(4, Math.min(FW_X - 4, cam.target[0]));
      cam.target[2] = Math.max(4, Math.min(FW_Z - 4, cam.target[2]));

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
        heatmapMode: state.heatmapMode,
        dragBox,
        stereoActive: sbsPreview,
        ipdM: xrManager.ipdM
      });

      state.frames += 1;
      fpsAccum += dt; fpsCount += 1;

      if (labelsEl && state.frames % 2 === 0) {
        if (sbsPreview) {
          labelsEl.innerHTML = '';
        } else {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const items = [];
          for (const d of colony.dwarves) {
            if (d.pos[1] > state.activeZ + 1.2) continue;
            const pt = renderer.projectWorldToScreen([d.pos[0], d.pos[1] + 1.55, d.pos[2]], vw, vh);
            if (!pt || pt.x < 312 || pt.x > vw - 384 || pt.y < 28 || pt.y > vh - 36) continue;
            const first = d.name.split(' ')[0];
            const bubble = d.speech ? `: "${d.speech.slice(0, 34)}${d.speech.length > 34 ? '…' : ''}"` : '';
            items.push({ x: pt.x, y: pt.y, speaking: Boolean(d.speech), text: `${first}${bubble}` });
          }
          // Sort ascending and push overlapping bubbles downward cleanly inside safe viewport bounds
          items.sort((a, b) => a.y - b.y);
          for (let pass = 0; pass < 6; pass += 1) {
            let shifted = false;
            for (let i = 1; i < items.length; i += 1) {
              for (let j = 0; j < i; j += 1) {
                if (Math.abs(items[i].x - items[j].x) < 154 && items[i].y < items[j].y + 26 && items[i].y >= items[j].y - 6) {
                  items[i].y = items[j].y + 26;
                  shifted = true;
                }
              }
            }
            if (!shifted) break;
          }
          // Clamp, run bottom-up separation, then top-down sweep dropping overflow past bottom bound
          for (const it of items) {
            it.y = Math.min(vh - 36, Math.max(28, it.y));
          }
          items.sort((a, b) => a.y - b.y);
          for (let i = items.length - 2; i >= 0; i -= 1) {
            for (let j = i + 1; j < items.length; j += 1) {
              if (Math.abs(items[i].x - items[j].x) < 154 && items[i].y > items[j].y - 26) {
                items[i].y = Math.max(28, items[j].y - 26);
              }
            }
          }
          const visibleItems = [];
          for (let i = 0; i < items.length; i += 1) {
            let y = Math.max(28, items[i].y);
            for (let j = 0; j < visibleItems.length; j += 1) {
              if (Math.abs(items[i].x - visibleItems[j].x) < 154 && y < visibleItems[j].y + 26) {
                y = visibleItems[j].y + 26;
              }
            }
            if (y <= vh - 36) visibleItems.push({ ...items[i], y });
          }
          let html = '';
          for (const it of visibleItems) {
            html += `<div class="dwarf-tag${it.speaking ? ' speaking' : ''}" style="left:${it.x.toFixed(1)}px;top:${it.y.toFixed(1)}px">${escapeHtml(it.text)}</div>`;
          }
          labelsEl.innerHTML = html;
        }
      }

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
        state.stockpiles = { ...world.stockpiles };
        state.uncapturedErrors = gpu.uncapturedErrors;
        if (stockpileEl) {
          const sp = world.stockpiles;
          stockpileEl.textContent =
            `FeOre:${sp.oreFe} Ingots:${sp.ingotsFe} Ale:${sp.aleBarrels}\n` +
            `Arms:${sp.forgedArms} Wood:${sp.wood} Stone:${sp.stone}`;
        }

        const mpmAct = pStats.telemetry?.mpm?.activeCount || pStats.telemetry?.activeEstimate || 0;
        const fvmT = Math.max(pStats.telemetry?.fvm?.peakTempK || 293, pStats.telemetry?.fvm?.maxTempK || 293);
        fortPhysEl.textContent =
          `MPM: ${mpmAct} pts · Cave-ins: ${pStats.caveIns}\n` +
          `Ingots: ${pStats.smeltedIngots} · Craft: ${pStats.craftedGoods} · Ale: ${pStats.brewedAle}\n` +
          `Steam: ${pStats.steamEruptions} · Flow: ${pStats.fluidFlowEvents}\n` +
          `FVM Peak: ${fvmT.toFixed(0)} K · FPS: ${state.fps}`;

        aiStatsEl.textContent =
          `Model: ${bStats.modelId}\n` +
          `State: ${bStats.status} (${Math.round(bStats.loadProgress * 100)}%) · OS: ${bStats.storesReady ? 'LIVE' : 'MEM'}\n` +
          `Dec: ${bStats.llmDecisionsCount} · Tok: ${bStats.tokensGenerated} · ${bStats.lastTokensPerSec} t/s\n` +
          `Mem: ${bStats.memoryEpisodesCount} · Goals: ${bStats.goalPlansCount} · Chats: ${bStats.conversationsCount}`;
      }

      requestAnimationFrame(frame);
    };
    let cleanedUp = false;
    const cleanup = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      xrManager?.dispose?.();
      renderer?.dispose?.();
      fortPhys?.dispose?.();
      void brain?.dispose?.();
    };
    window.addEventListener('blur', () => keys.clear());
    window.addEventListener('pagehide', cleanup);
    window.addEventListener('beforeunload', cleanup);
    requestAnimationFrame(frame);
  } catch (err) {
    console.error('[ulg-fortress] Fatal:', err);
    state.uncapturedErrors.push(String(err?.message || err));
    if (fortPhysEl) fortPhysEl.textContent = `ERROR: ${err?.message || err}`;
  }
}

main();
