// ULG-Rash Entry Point (`src/roadrash/main.js`)
//
// Faithful 3D Road Rash combat motorcycle racer powered by ULG2 WebGPU multiphysics:
//   - 3 sweeping highways (Pacific Coast, Sierra Nevada, Redwood) with wet H2O puddles & hills
//   - 11 named rival bikers, punch/club/chain/crowbar combat, weapon stealing & lateral kicks
//   - Oncoming traffic, motor cop pursuit, cash & garage upgrades
//   - Live WebGPU MLS-MPM steel sparks / glass / wood debris + FVM nitro flames & crash fireballs

import { mountTouchControls } from '../shared/touchControls.js';
import { createUlgWebXrManager } from '../shared/ulgWebXr.js';
import { ROAD_HALF_WIDTH_M, ROAD_TRACK_ORDER, buildRoadTrack, sampleTrackAt } from './roadTrack.js';
import {
  RASH_UPGRADES,
  createRoadRashSimulation
} from './roadPhysics.js';
import { createRoadRashRenderer } from './roadRenderer.js';
import { createRoadRashOverlay } from './roadOverlay.js';
import { createRoadRashAudio } from './roadAudio.js';

const VISOR_ORDER = ['vis', 'ir', 'uv', 'xray', 'radio'];
const escapeHtml = (str) => String(str ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));

async function main() {
  const container = document.getElementById('rash-root');
  const bannerEl = document.getElementById('rash-banner');
  const surfaceEl = document.getElementById('rash-surface-readout');
  const physEl = document.getElementById('rash-phys-readout');
  const trackSelect = document.getElementById('track-select');
  const visorBtn = document.getElementById('btn-visor');
  const camBtn = document.getElementById('btn-cam');
  const emScaleEl = document.getElementById('em-scale');
  const emScaleTitleEl = document.getElementById('em-scale-title');
  const emScaleTicksEl = document.getElementById('em-scale-ticks');
  const EM_SCALE_META = {
    ir: { title: 'FLIR LWIR · 8–14 µm', ticks: ['1800 K', '900 K', '290 K'] },
    uv: { title: 'UV FLUOR · 200–380 nm', ticks: ['HI', 'MID', 'LO'] },
    xray: { title: 'X-RAY · 0.01–10 nm', ticks: ['DENSE', 'MED', 'AIR'] },
    radio: { title: 'RF RADAR · 1–30 GHz', ticks: ['METAL', 'LOSSY', 'FREE'] }
  };
  const audioBtn = document.getElementById('btn-audio');
  const garageModal = document.getElementById('rash-garage');
  const garageBody = document.getElementById('garage-body');
  const garageCash = document.getElementById('garage-cash');
  const finishModal = document.getElementById('rash-finish');
  const finishTitle = document.getElementById('finish-title');
  const finishCash = document.getElementById('finish-cash');
  const finishStats = document.getElementById('finish-stats');
  const labelsEl = document.getElementById('rash-labels');
  const radarCanvas = document.getElementById('rash-radar');
  const radarCtx = radarCanvas?.getContext?.('2d') || null;
  const hydroBadge = document.getElementById('hydroplane-badge');
  const audio = createRoadRashAudio();

  const state = {
    ready: false,
    webgpuReady: false,
    uncapturedErrors: [],
    trackId: 'pacific',
    visorPreset: 'vis',
    speedMph: 0,
    position: 12,
    distanceM: 0,
    cash: 250,
    weapon: 'fist',
    combatHits: 0,
    wipeouts: 0,
    physicsTelemetry: null,
    fps: 0,
    frames: 0,
    audioMuted: false,
    finishState: null,
    cameraMode: 'chase',
    webxr: null,
    setCameraMode: null,
    triggerNitro: null,
    triggerAttack: null,
    triggerKick: null,
    triggerCrashDemo: null,
    setVisor: null,
    toggleAudio: null,
    selectTrack: null,
    nextTrack: null,
    buyUpgrade: null,
    restartRace: null
  };
  window.__ULG_ROADRASH__ = state;

  let bannerTimer = 0;
  const showBanner = (text, durationS = 2.0) => {
    if (!bannerEl) return;
    bannerEl.textContent = text;
    bannerEl.classList.add('show');
    bannerTimer = durationS;
  };

  let overlay = null;
  try {
    overlay = await createRoadRashOverlay({ container });
    state.webgpuReady = true;
  } catch (err) {
    console.error('[ulg-rash] WebGPU overlay failed:', err);
    state.uncapturedErrors.push(`WebGPU init: ${err?.message || err}`);
  }

  let sim = null;
  let renderer3d = null;
  let xrManager = null;
  let preXrCameraMode = 'chase';
  let prevXrMode = 'flat';
  let hudRevealed = false;
  let autoNitroTimer = 0;
  let touchSteer = 0;
  let touchThrottle = 0;
  const revealHud = () => {
    if (hudRevealed) return;
    hudRevealed = true;
    document.body.classList.remove('rash-booting');
  };
  const fallbackRevealTimer = setTimeout(revealHud, 8000);

  const renderGarage = () => {
    if (!garageBody || !sim) return;
    garageCash.textContent = `$${sim.player.cash}`;
    garageBody.innerHTML = '';
    for (const u of RASH_UPGRADES) {
      const owned = sim.player.ownedUpgrades.has(u.id);
      const row = document.createElement('div');
      row.className = 'garage-row';
      row.innerHTML =
        `<div><div><strong>${u.label}</strong></div><div class="garage-meta">${u.meta}</div></div>`;
      const btn = document.createElement('button');
      btn.className = 'hud-btn';
      const lockedOut = Boolean(sim.player.wrecked || sim.player.busted);
      btn.textContent = owned ? (u.kind === 'weapon' && sim.player.weapon === u.weaponId ? 'Equipped' : 'Owned') : `$${u.cost}`;
      btn.disabled = lockedOut || (!owned && sim.player.cash < u.cost);
      btn.addEventListener('click', () => {
        const res = sim.buyUpgrade(u.id);
        if (res.ok) showBanner(owned ? `EQUIPPED ${u.id.toUpperCase()}` : `BOUGHT ${u.id.toUpperCase()}`);
        renderGarage();
      });
      row.appendChild(btn);
      garageBody.appendChild(row);
    }
  };

  const setCameraMode = (mode) => {
    const next = renderer3d ? renderer3d.setCameraMode(mode) : (mode === 'cockpit' ? 'cockpit' : 'chase');
    state.cameraMode = next;
    if (camBtn) camBtn.textContent = `Cam: ${next === 'cockpit' ? 'Cockpit' : 'Chase'}`;
    return next;
  };
  state.setCameraMode = setCameraMode;

  const setVisor = (presetKey) => {
    const k = VISOR_ORDER.includes(presetKey) ? presetKey : 'vis';
    state.visorPreset = k;
    overlay?.setEmSensorPreset?.(k);
    renderer3d?.setVisorMode?.(k);
    if (visorBtn) visorBtn.textContent = `Visor: ${k.toUpperCase()}`;
    if (emScaleEl) {
      emScaleEl.classList.toggle('hidden', k === 'vis');
      const barEl = emScaleEl.querySelector('.em-scale-bar');
      if (barEl) {
        barEl.classList.remove('preset-ir', 'preset-uv', 'preset-xray', 'preset-radio');
        if (k !== 'vis') barEl.classList.add(`preset-${k}`);
      }
      const meta = EM_SCALE_META[k];
      if (meta && emScaleTitleEl) emScaleTitleEl.textContent = meta.title;
      if (meta && emScaleTicksEl) {
        emScaleTicksEl.innerHTML = meta.ticks.map((t) => `<span>${t}</span>`).join('');
      }
    }
    if (renderer3d?.renderer?.domElement) {
      renderer3d.renderer.domElement.style.filter = 'none';
    }
    return k;
  };
  const cycleVisor = () => setVisor(VISOR_ORDER[(VISOR_ORDER.indexOf(state.visorPreset) + 1) % VISOR_ORDER.length]);
  state.setVisor = setVisor;

  const showFinishModal = (snap) => {
    if (!finishModal || state.finishState) return;
    const isWrecked = Boolean(snap.wrecked && !snap.finished);
    const isBusted = Boolean(snap.busted && !snap.finished && !isWrecked);
    state.finishState = isWrecked ? 'wrecked' : (isBusted ? 'busted' : 'finished');
    if (finishTitle) {
      finishTitle.textContent = isWrecked ? 'BIKE TOTALED!' : (isBusted ? 'BUSTED!' : `FINISH #${snap.finishPosition || snap.position}!`);
    }
    if (finishCash) finishCash.textContent = `$${snap.cash}`;
    if (finishStats) {
      const timeS = (snap.finishTimeS || snap.simTimeS || 0).toFixed(1);
      const moneyRow = isWrecked ? '−$120 TOW' : (isBusted ? '−$100 FINE' : `+$${snap.lastPrizeCash || 0}`);
      finishStats.innerHTML =
        `<div class="finish-stat"><span>Rank</span>#${snap.finishPosition || snap.position} / ${snap.totalRacers}</div>` +
        `<div class="finish-stat"><span>Time</span>${timeS} s</div>` +
        `<div class="finish-stat"><span>${isWrecked || isBusted ? 'Penalty' : 'Prize'}</span>${moneyRow}</div>` +
        `<div class="finish-stat"><span>Hits / Stolen</span>${snap.combatHits} / ${snap.stolenWeapons || 0}</div>`;
    }
    finishModal.classList.remove('hidden');
  };

  const toggleAudio = () => {
    audio.unlock();
    state.audioMuted = audio.toggleMute();
    if (audioBtn) audioBtn.textContent = `Sound: ${state.audioMuted ? 'OFF' : 'ON'}`;
    return state.audioMuted;
  };
  state.toggleAudio = toggleAudio;

  let lastGear = 1;
  function bootTrack(trackId) {
    const prevCash = sim?.player?.cash ?? 250;
    const prevUpgrades = sim?.player?.ownedUpgrades ? new Set(sim.player.ownedUpgrades) : null;
    const prevWeapon = sim?.player?.weapon ?? 'fist';
    autoNitroTimer = 0;

    state.trackId = trackId;
    state.finishState = null;
    lastGear = 1;
    finishModal?.classList.add('hidden');
    if (trackSelect) trackSelect.value = trackId;
    const track = buildRoadTrack(trackId);
    sim = createRoadRashSimulation(track, {
      onEvent(ev) {
        if (ev.kind === 'banner') showBanner(ev.text, 2.2);
        else if (ev.kind === 'finish') {
          audio.playFinishFanfare();
          showFinishModal(sim.getHudSnapshot());
        } else {
          overlay?.spawnEventBurst(ev);
          if (ev.kind === 'car_crash' || ev.kind === 'wipeout') {
            renderer3d?.addShake(0.42);
            audio.playCrash();
          } else if (ev.kind === 'melee_hit') {
            renderer3d?.addShake(0.16);
            audio.playMeleeHit(Boolean(ev.metallic));
          } else if (ev.kind === 'wood_break') {
            audio.playWoodBreak();
          }
        }
      }
    });
    sim.player.cash = prevCash;
    if (prevUpgrades) {
      prevUpgrades.forEach((id) => sim.player.ownedUpgrades.add(id));
      sim.player.weapon = prevWeapon;
      sim.applyUpgrades();
    }

    if (!renderer3d) {
      renderer3d = createRoadRashRenderer(sim, { container });
    } else {
      renderer3d.setSimulation(sim);
    }
    setVisor(state.visorPreset);
    overlay?.reset();
    showBanner(track.name.toUpperCase(), 1.8);
    renderGarage();
  }

  bootTrack('pacific');

  xrManager = createUlgWebXrManager({
    mode: 'three-webgl',
    renderer: renderer3d.renderer,
    onSessionChange({ mode, stereoActive }) {
      document.body.classList.toggle('rash-stereo', mode === 'stereo-preview');
      if (stereoActive) {
        if (prevXrMode === 'flat') preXrCameraMode = state.cameraMode;
        setCameraMode('cockpit');
      } else {
        setCameraMode(preXrCameraMode);
      }
      prevXrMode = mode;
    }
  });
  await xrManager.probeSupport();
  const xrSlot = document.getElementById('xr-btn-slot');
  if (xrSlot) xrManager.mountVrButton(xrSlot, { className: 'hud-btn' });
  state.webxr = {
    getMode: () => xrManager.getMode(),
    isStereoActive: () => xrManager.isStereoActive(),
    setStereoPreview: (v) => xrManager.setStereoPreview(v),
    toggleVr: () => xrManager.toggleVr(),
    injectVirtualInput: (p) => xrManager.injectVirtualInput(p),
    getSupport: () => xrManager.getSupport()
  };
  if (xrManager.isStereoActive()) {
    document.body.classList.toggle('rash-stereo', xrManager.getMode() === 'stereo-preview');
    setCameraMode('cockpit');
  }

  const nextTrack = () => {
    const idx = Math.max(0, ROAD_TRACK_ORDER.indexOf(state.trackId));
    const nextId = ROAD_TRACK_ORDER[(idx + 1) % ROAD_TRACK_ORDER.length];
    bootTrack(nextId);
    return nextId;
  };
  state.nextTrack = nextTrack;

  const unlockAudioOnce = () => { audio.unlock(); };
  window.addEventListener('keydown', unlockAudioOnce, { once: true });
  window.addEventListener('mousedown', unlockAudioOnce, { once: true });
  window.addEventListener('touchstart', unlockAudioOnce, { once: true });

  const keys = new Set();
  const isFormEl = (el) => el && ['SELECT', 'INPUT', 'TEXTAREA'].includes(el.tagName);
  const modalOpen = () => Boolean(
    (garageModal && !garageModal.classList.contains('hidden')) ||
    (finishModal && !finishModal.classList.contains('hidden'))
  );
  document.querySelectorAll('.hud-btn').forEach((btn) => {
    btn.addEventListener('click', () => btn.blur());
  });
  window.addEventListener('blur', () => keys.clear());
  window.addEventListener('keydown', (e) => {
    if (isFormEl(e.target) || isFormEl(document.activeElement)) return;
    if ((e.code === 'Space' || e.code === 'Enter') && (e.target?.tagName === 'BUTTON' || document.activeElement?.tagName === 'BUTTON')) return;
    if (e.code === 'Escape' && garageModal && !garageModal.classList.contains('hidden')) {
      garageModal.classList.add('hidden');
      return;
    }
    if (e.code === 'KeyG' && (!finishModal || finishModal.classList.contains('hidden'))) {
      garageModal?.classList.toggle('hidden');
      keys.clear();
      renderGarage();
      return;
    }
    if (modalOpen()) return;
    keys.add(e.code);
    if (e.code === 'Space') { e.preventDefault(); sim?.triggerAttack(); }
    if (e.code === 'KeyK') sim?.triggerKick();
    if (e.code === 'KeyV') cycleVisor();
    if (e.code === 'KeyC') setCameraMode(state.cameraMode === 'cockpit' ? 'chase' : 'cockpit');
    if (e.code === 'KeyM') toggleAudio();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('mousedown', (e) => {
    if (e.target !== renderer3d?.renderer?.domElement) return;
    if (e.button === 0) sim?.triggerAttack();
    if (e.button === 2) sim?.triggerKick();
  });
  window.addEventListener('contextmenu', (e) => {
    if (e.target === renderer3d?.renderer?.domElement) e.preventDefault();
  });

  document.getElementById('hud-toggle')?.addEventListener('click', () => {
    document.getElementById('hud-body')?.classList.toggle('collapsed');
  });
  document.getElementById('btn-garage')?.addEventListener('click', () => {
    if (finishModal && !finishModal.classList.contains('hidden')) return;
    garageModal?.classList.toggle('hidden');
    keys.clear();
    renderGarage();
  });
  document.getElementById('btn-garage-close')?.addEventListener('click', () => garageModal?.classList.add('hidden'));
  document.getElementById('btn-nitro')?.addEventListener('click', () => { autoNitroTimer = 1.6; });
  document.getElementById('btn-visor')?.addEventListener('click', cycleVisor);
  camBtn?.addEventListener('click', () => setCameraMode(state.cameraMode === 'cockpit' ? 'chase' : 'cockpit'));
  audioBtn?.addEventListener('click', toggleAudio);
  document.getElementById('btn-reset')?.addEventListener('click', () => bootTrack(state.trackId));
  document.getElementById('btn-next-track')?.addEventListener('click', nextTrack);
  document.getElementById('btn-finish-replay')?.addEventListener('click', () => bootTrack(state.trackId));
  document.getElementById('btn-finish-garage')?.addEventListener('click', () => {
    finishModal?.classList.add('hidden');
    garageModal?.classList.remove('hidden');
    renderGarage();
  });
  trackSelect?.addEventListener('change', (e) => bootTrack(e.target.value));

  mountTouchControls({
    mode: 'fps',
    onMove: (v) => {
      touchSteer = v.x;
      touchThrottle = Math.max(0, v.y);
    },
    actions: [
      { label: 'Punch', onPress: () => sim?.triggerAttack() },
      { label: 'Kick', onPress: () => sim?.triggerKick() },
      { label: 'Nitro', onPress: () => { autoNitroTimer = 1.5; } },
      { label: 'Visor', onPress: cycleVisor }
    ]
  });

  state.triggerNitro = (sec = 1.4) => { autoNitroTimer = Math.max(autoNitroTimer, sec); };
  state.triggerAttack = () => sim?.triggerAttack();
  state.triggerKick = () => sim?.triggerKick();
  state.triggerCrashDemo = () => sim?.triggerCrashDemo();
  state.selectTrack = (id) => bootTrack(id);
  state.buyUpgrade = (id) => sim?.buyUpgrade(id);
  state.restartRace = () => bootTrack(state.trackId);
  state.ready = true;

  let lastT = performance.now() / 1000;
  let fpsAccum = 0, fpsCount = 0, lastHud = 0;
  let prevXrFire = false, prevXrAlt = false, prevXrBtnA = false, prevXrBtnB = false;

  const setBar = (id, pct) => {
    const el = document.getElementById(id);
    if (el) el.style.width = `${Math.max(0, Math.min(100, pct))}%`;
  };

  const loop = () => {
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, Math.max(0.001, now - lastT));
    lastT = now;

    const garageOpen = Boolean(garageModal && !garageModal.classList.contains('hidden'));
    if (bannerTimer > 0) {
      bannerTimer -= dt;
      if (bannerTimer <= 0) bannerEl?.classList.remove('show');
    }
    if (!garageOpen && autoNitroTimer > 0) autoNitroTimer = Math.max(0, autoNitroTimer - dt);

    const xrIn = xrManager.pollInput(dt);
    if (!garageOpen) {
      if (xrIn.fire && !prevXrFire) sim?.triggerAttack();
      if (xrIn.altFire && !prevXrAlt) sim?.triggerKick();
    }
    if (xrIn.buttonA && !prevXrBtnA) setCameraMode(state.cameraMode === 'cockpit' ? 'chase' : 'cockpit');
    if (xrIn.buttonB && !prevXrBtnB) cycleVisor();
    prevXrFire = Boolean(xrIn.fire);
    prevXrAlt = Boolean(xrIn.altFire);
    prevXrBtnA = Boolean(xrIn.buttonA);
    prevXrBtnB = Boolean(xrIn.buttonB);

    const throttle = (keys.has('KeyW') || keys.has('ArrowUp') || autoNitroTimer > 0 || xrIn.moveY > 0.1) ? 1 : touchThrottle;
    const brake = (keys.has('KeyS') || keys.has('ArrowDown') || xrIn.moveY < -0.1) ? 1 : 0;
    let steer = touchSteer + (xrIn.moveX || 0);
    if (keys.has('KeyA') || keys.has('ArrowLeft')) steer -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) steer += 1;
    steer = Math.max(-1, Math.min(1, steer));
    const nitro = keys.has('ShiftLeft') || keys.has('ShiftRight') || autoNitroTimer > 0 || Boolean(xrIn.gripRight);

    if (!garageOpen) {
      sim.step(dt, { throttle, brake, steer, nitro });
    }
    const camPose = renderer3d.render(dt, { xrMode: xrManager.getMode(), ipdM: xrManager.ipdM });
    overlay?.updateAndRender({ dtS: dt, ...camPose });
    revealHud();

    const curGear = Math.max(1, Math.min(6, Math.floor(sim.player.speedMs / 13) + 1));
    if (curGear !== lastGear) {
      if (curGear > lastGear) audio.playGearShift();
      lastGear = curGear;
    }
    const raceEnded = Boolean(sim.player.finished || sim.player.busted || sim.player.wrecked);
    const silent = raceEnded || garageOpen;
    audio.update({
      speedMs: silent ? 0 : sim.player.speedMs,
      gear: curGear,
      rpmPct: silent ? 0 : Math.min(100, ((sim.player.speedMs % 13) / 13) * 85 + (nitro ? 15 : 0)),
      nitroActive: !silent && Boolean(sim.player.nitroActive),
      wipeout: !silent && sim.player.wipeoutTimer > 0,
      copDistM: silent ? 999 : Math.abs(sim.cop.s - sim.player.s),
      dtS: dt
    });
    if ((sim.player.busted || sim.player.wrecked || sim.player.finished) && !state.finishState) {
      showFinishModal(sim.getHudSnapshot());
    }

    // Mini-radar & hydroplane badge
    if (hydroBadge) {
      hydroBadge.classList.toggle('hidden', !(sim.player.hasPuddle && sim.player.speedMs > 18 && sim.player.wipeoutTimer <= 0));
    }
    if (radarCtx && state.frames % 2 === 0) {
      const rw = radarCanvas.width, rh = radarCanvas.height;
      const sMin = sim.player.s - 30, sSpan = 290;
      const toY = (s) => rh - ((s - sMin) / sSpan) * rh;
      const toX = (lat) => rw * 0.5 + (lat / (ROAD_HALF_WIDTH_M + 2.2)) * (rw * 0.42);
      radarCtx.clearRect(0, 0, rw, rh);
      radarCtx.fillStyle = '#1f2531';
      radarCtx.fillRect(rw * 0.14, 0, rw * 0.72, rh);
      radarCtx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
      radarCtx.setLineDash([5, 5]);
      radarCtx.beginPath(); radarCtx.moveTo(rw * 0.5, 0); radarCtx.lineTo(rw * 0.5, rh); radarCtx.stroke();
      radarCtx.setLineDash([]);
      // Wet H2O puddles
      radarCtx.fillStyle = 'rgba(56, 189, 248, 0.48)';
      for (const p of sim.track.puddles) {
        if (p.sEnd < sMin || p.sStart > sMin + sSpan) continue;
        const y0 = toY(p.sEnd), y1 = toY(p.sStart);
        radarCtx.fillRect(toX(p.laneOffset - p.halfWidth), y0, Math.max(4, p.halfWidth * 3.8), Math.max(4, y1 - y0));
      }
      // Traffic cars
      radarCtx.fillStyle = '#94a3b8';
      for (const car of sim.traffic) {
        if (car.wreckTimer > 0 || car.s < sMin || car.s > sMin + sSpan) continue;
        radarCtx.fillRect(toX(car.lateral) - 2.5, toY(car.s) - 4, 5, 8);
      }
      // Rivals
      radarCtx.fillStyle = '#f87171';
      for (const r of sim.rivals) {
        if (r.s < sMin || r.s > sMin + sSpan) continue;
        radarCtx.beginPath(); radarCtx.arc(toX(r.lateral), toY(r.s), 3, 0, Math.PI * 2); radarCtx.fill();
      }
      // Motor cop strobe dot
      if (sim.cop.s >= sMin && sim.cop.s <= sMin + sSpan) {
        radarCtx.fillStyle = Math.sin(sim.cop.strobePhase) > 0 ? '#ef4444' : '#3b82f6';
        radarCtx.beginPath(); radarCtx.arc(toX(sim.cop.lateral), toY(sim.cop.s), 3.6, 0, Math.PI * 2); radarCtx.fill();
      }
      // Player chevron
      const px = toX(sim.player.lateral), py = toY(sim.player.s);
      radarCtx.fillStyle = '#fbbf24';
      radarCtx.beginPath();
      radarCtx.moveTo(px, py - 5); radarCtx.lineTo(px - 4, py + 4); radarCtx.lineTo(px + 4, py + 4); radarCtx.closePath();
      radarCtx.fill();
    }
    // Rival & Cop proximity nameplates (hidden in SBS stereo to keep viewports clear)
    if (labelsEl && state.frames % 2 === 0 && renderer3d?.projectToScreen) {
      if (xrManager.getMode() === 'stereo-preview') {
        labelsEl.innerHTML = '';
      } else {
        let html = '';
        const entities = [...sim.rivals, { ...sim.cop, isCop: true, weapon: 'fist' }];
        for (const ent of entities) {
          const ds = ent.s - sim.player.s;
          if (ds < 3 || ds > 32) continue;
          const tr = sampleTrackAt(sim.track, ent.s, ent.lateral);
          const pt = renderer3d.projectToScreen([tr.x, tr.y + 2.05, tr.z]);
          if (!pt || pt.x < 90 || pt.x > window.innerWidth - 265 || pt.y < 30 || pt.y > window.innerHeight - 130) continue;
          const wTag = ent.weapon && ent.weapon !== 'fist' ? ` [${ent.weapon.toUpperCase()}]` : '';
          html += `<div class="rash-tag${ent.isCop ? ' cop' : ''}" style="left:${pt.x.toFixed(1)}px;top:${pt.y.toFixed(1)}px">${escapeHtml(ent.name)}${escapeHtml(wTag)}</div>`;
        }
        labelsEl.innerHTML = html;
      }
    }

    state.frames += 1;
    fpsAccum += dt; fpsCount += 1;

    if (now - lastHud >= 0.12) {
      lastHud = now;
      if (fpsAccum > 0) { state.fps = Math.round(fpsCount / fpsAccum); fpsAccum = 0; fpsCount = 0; }
      const snap = sim.getHudSnapshot();
      const tel = overlay?.getTelemetry?.() || null;
      state.speedMph = snap.speedMph;
      state.position = snap.position;
      state.distanceM = snap.distanceM;
      state.cash = snap.cash;
      state.weapon = snap.weapon;
      state.combatHits = snap.combatHits;
      state.wipeouts = snap.wipeouts;
      state.physicsTelemetry = tel;
      if (overlay?.gpu) state.uncapturedErrors = overlay.gpu.uncapturedErrors;

      document.getElementById('dash-pos').textContent = `${snap.position} / ${snap.totalRacers}`;
      document.getElementById('dash-dist').textContent = `${snap.distanceRemainMi.toFixed(2)} mi`;
      document.getElementById('dash-mph').textContent = String(snap.speedMph);
      document.getElementById('dash-gear').textContent = `${snap.gear} · C8H18 NITRO`;
      document.getElementById('dash-weapon').textContent = snap.weaponLabel;
      document.getElementById('dash-cash').textContent = `$${snap.cash}`;
      setBar('dash-rpm-fill', snap.rpmPct);
      setBar('dash-nitro-fill', snap.nitroPct);
      setBar('dash-stam-fill', snap.staminaPct);
      setBar('dash-bike-fill', snap.bikeHpPct);

      const rivalRow = document.getElementById('rival-row');
      if (snap.focusedRival?.visible) {
        rivalRow.style.opacity = '1';
        document.getElementById('rival-name').textContent = snap.focusedRival.name.toUpperCase();
        setBar('dash-rival-fill', snap.focusedRival.hpPct);
      } else {
        rivalRow.style.opacity = '0.25';
      }

      if (surfaceEl) {
        surfaceEl.textContent = `${snap.surfaceMatKey} · μ=${snap.frictionCoeff.toFixed(2)}\n${sim.track.name}`;
      }
      if (physEl) {
        const mpmAct = tel?.mpm?.activeCount || tel?.activeEstimate || 0;
        const mpmHot = tel?.mpm?.moltenCount || 0;
        const fvmT = Math.max(tel?.fvm?.peakTempK || 293, tel?.fvm?.maxTempK || 293);
        physEl.textContent =
          `MPM: ${mpmAct} pts (${mpmHot} molten)\n` +
          `Hits: ${snap.combatHits} · Wipeouts: ${snap.wipeouts}\n` +
          `FVM Peak: ${fvmT.toFixed(0)} K\n` +
          `FPS: ${state.fps} · GPU: ${state.webgpuReady ? 'LIVE' : 'OFF'}`;
      }
    }
  };
  renderer3d.renderer.setAnimationLoop(loop);
  let cleanedUp = false;
  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;
    clearTimeout(fallbackRevealTimer);
    renderer3d?.renderer?.setAnimationLoop?.(null);
    xrManager?.dispose?.();
    overlay?.dispose?.();
    renderer3d?.dispose?.();
    audio?.dispose?.();
  };
  window.addEventListener('pagehide', cleanup);
  window.addEventListener('beforeunload', cleanup);
}

main();
