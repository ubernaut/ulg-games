// Procedural Material-Aware Web Audio Synthesizer for ULG-Craft (`src/voxelcraft/craftAudio.js`).
//
// Zero external audio assets! Synthesizes distinct tactile foley from ULG2 material classes:
//   - Metals (Fe/Cu/Au/Ti/Al): bright high-Q metallic ping
//   - Glass (SiO2 vitrified): crisp crystal clink / shatter burst
//   - Wood (C10H14O5): warm hollow woody knock
//   - Stone/ores: crunchy mineral tap / crumble
//   - Furnace smelting roar, Na+H2O / Thermite / blast boom & steam quench hiss
//
// Lazily initializes inside try/catch so headless browsers log zero audio errors.

const METAL_KEYS = new Set(['Fe', 'Cu', 'Au', 'Ag', 'Ti', 'Al', 'Pb', 'W', 'Na']);

export function createCraftAudio() {
  let ctx = null;
  let master = null;
  let noiseBuf = null;
  let muted = false;
  let unlocked = false;

  function unlock() {
    if (unlocked) {
      try {
        if (ctx && ctx.state === 'suspended') void ctx.resume();
      } catch {}
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      if (ctx.state === 'suspended') void ctx.resume();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.25;
      master.connect(ctx.destination);
      const len = Math.max(1, Math.floor(ctx.sampleRate * 0.8));
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i += 1) d[i] = Math.random() * 2 - 1;
      unlocked = true;
      return true;
    } catch {
      ctx = null;
      unlocked = false;
      return false;
    }
  }

  function noiseBurst(durationS, filterType, startHz, endHz, gainPeak, q = 1.2) {
    if (!unlocked || !ctx || !noiseBuf || muted) return;
    try {
      const t = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const flt = ctx.createBiquadFilter();
      flt.type = filterType;
      flt.Q.value = q;
      flt.frequency.setValueAtTime(startHz, t);
      flt.frequency.exponentialRampToValueAtTime(Math.max(60, endHz), t + durationS);
      const g = ctx.createGain();
      g.gain.setValueAtTime(gainPeak, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + durationS);
      src.connect(flt);
      flt.connect(g);
      g.connect(master);
      src.start(t);
      src.stop(t + durationS + 0.02);
    } catch {}
  }

  function tone(type, startHz, endHz, durationS, gainPeak) {
    if (!unlocked || !ctx || muted) return;
    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startHz, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endHz), t + durationS);
      g.gain.setValueAtTime(gainPeak, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + durationS);
      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + durationS + 0.02);
    } catch {}
  }

  function playMineHit(matKey = 'KAlSi3O8', isGlass = false) {
    if (isGlass) {
      tone('sine', 2100 + Math.random() * 240, 1400, 0.07, 0.14);
      noiseBurst(0.04, 'highpass', 3200, 2200, 0.12);
    } else if (METAL_KEYS.has(matKey)) {
      tone('triangle', 980 + Math.random() * 140, 620, 0.10, 0.18);
      tone('sine', 1940, 1480, 0.12, 0.08);
    } else if (matKey === 'C10H14O5') {
      tone('triangle', 220 + Math.random() * 35, 110, 0.08, 0.24);
      noiseBurst(0.05, 'bandpass', 650, 340, 0.16);
    } else {
      noiseBurst(0.06, 'bandpass', 1200 + Math.random() * 260, 480, 0.22, 1.6);
      tone('sine', 165, 92, 0.05, 0.12);
    }
  }

  function playBlockBreak(matKey = 'KAlSi3O8', isGlass = false) {
    if (isGlass) {
      noiseBurst(0.22, 'highpass', 2600, 900, 0.34, 0.9);
      tone('sine', 2400, 1100, 0.14, 0.16);
    } else if (METAL_KEYS.has(matKey)) {
      tone('square', 720, 240, 0.16, 0.22);
      noiseBurst(0.14, 'bandpass', 1900, 650, 0.24);
    } else if (matKey === 'C10H14O5') {
      tone('triangle', 190, 68, 0.14, 0.30);
      noiseBurst(0.12, 'bandpass', 780, 260, 0.26);
    } else {
      noiseBurst(0.18, 'lowpass', 1100, 240, 0.34);
      tone('triangle', 140, 56, 0.12, 0.22);
    }
  }

  function playBlockPlace(matKey = 'KAlSi3O8') {
    if (METAL_KEYS.has(matKey)) tone('triangle', 320, 160, 0.08, 0.20);
    else if (matKey === 'C10H14O5') tone('triangle', 180, 88, 0.09, 0.24);
    else tone('sine', 150, 72, 0.08, 0.24);
    noiseBurst(0.05, 'lowpass', 620, 220, 0.16);
  }

  function playSmelt() {
    noiseBurst(0.42, 'lowpass', 580, 160, 0.30);
    tone('sawtooth', 95, 165, 0.28, 0.10);
  }

  function playReaction(kind = 'blast') {
    if (kind === 'quench') {
      noiseBurst(0.36, 'highpass', 1800, 900, 0.22);
    } else {
      noiseBurst(0.48, 'lowpass', 1050, 110, 0.48);
      tone('triangle', 130, 38, 0.36, 0.32);
    }
  }

  function setMuted(next) {
    muted = Boolean(next);
    try {
      if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.25, ctx.currentTime, 0.03);
    } catch {}
    return muted;
  }

  function dispose() {
    try { ctx?.close?.(); } catch {}
    ctx = null;
    unlocked = false;
  }

  return {
    unlock,
    playMineHit,
    playBlockBreak,
    playBlockPlace,
    playSmelt,
    playReaction,
    setMuted,
    isMuted: () => muted,
    toggleMute: () => setMuted(!muted),
    dispose
  };
}
