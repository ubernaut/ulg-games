// Procedural Web Audio Synthesizer for ULG-Rash (`src/roadrash/roadAudio.js`).
//
// Zero external audio assets! Synthesizes:
//   - Continuous 2-stroke motorcycle RPM engine drone + lowpass filter + nitro exhaust hiss
//   - Distance-modulated motor-cop siren (650 <-> 1020 Hz triangle sweep)
//   - Melee clang/thud, crash crunch, wood fence shatter, gear shift blip & finish fanfare
//
// Lazily initializes inside try/catch so headless browsers log zero audio errors.

export function createRoadRashAudio() {
  let ctx = null;
  let master = null;
  let engineOsc = null;
  let engineSub = null;
  let engineFilter = null;
  let engineGain = null;
  let nitroNoise = null;
  let nitroGain = null;
  let sirenOsc = null;
  let sirenGain = null;
  let noiseBuf = null;
  let muted = false;
  let unlocked = false;
  let sirenPhase = 0;

  function makeNoiseBuffer(audioCtx, durationS = 0.8) {
    const len = Math.max(1, Math.floor(audioCtx.sampleRate * durationS));
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    return buf;
  }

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
      master.gain.value = muted ? 0 : 0.24;
      master.connect(ctx.destination);

      noiseBuf = makeNoiseBuffer(ctx, 1.0);

      // Engine sawtooth + sub-triangle through lowpass filter
      engineOsc = ctx.createOscillator();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.value = 58;

      engineSub = ctx.createOscillator();
      engineSub.type = 'triangle';
      engineSub.frequency.value = 29;

      engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 260;
      engineFilter.Q.value = 2.4;

      engineGain = ctx.createGain();
      engineGain.gain.value = 0.0;

      engineOsc.connect(engineFilter);
      engineSub.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(master);
      engineOsc.start();
      engineSub.start();

      // Nitro bandpass hiss loop
      nitroNoise = ctx.createBufferSource();
      nitroNoise.buffer = noiseBuf;
      nitroNoise.loop = true;
      const nFilter = ctx.createBiquadFilter();
      nFilter.type = 'bandpass';
      nFilter.frequency.value = 1400;
      nFilter.Q.value = 1.2;
      nitroGain = ctx.createGain();
      nitroGain.gain.value = 0.0;
      nitroNoise.connect(nFilter);
      nFilter.connect(nitroGain);
      nitroGain.connect(master);
      nitroNoise.start();

      // Motor-cop siren
      sirenOsc = ctx.createOscillator();
      sirenOsc.type = 'triangle';
      sirenOsc.frequency.value = 720;
      sirenGain = ctx.createGain();
      sirenGain.gain.value = 0.0;
      sirenOsc.connect(sirenGain);
      sirenGain.connect(master);
      sirenOsc.start();

      unlocked = true;
      return true;
    } catch {
      ctx = null;
      unlocked = false;
      return false;
    }
  }

  function update({ speedMs = 0, gear = 1, rpmPct = 0, nitroActive = false, wipeout = false, copDistM = 999, dtS = 0.016 } = {}) {
    if (!unlocked || !ctx || muted) return;
    try {
      const t = ctx.currentTime;
      const spdFrac = Math.min(1, Math.max(0, speedMs / 75));
      const rpmFrac = Math.min(1, Math.max(0, rpmPct / 100));
      const baseHz = 54 + rpmFrac * 112 + gear * 10 + (nitroActive ? 34 : 0);
      const targetEngineGain = wipeout ? 0.025 : (0.08 + spdFrac * 0.14 + (nitroActive ? 0.05 : 0));

      engineOsc.frequency.setTargetAtTime(baseHz, t, 0.04);
      engineSub.frequency.setTargetAtTime(baseHz * 0.5, t, 0.04);
      engineFilter.frequency.setTargetAtTime(220 + rpmFrac * 680 + (nitroActive ? 600 : 0), t, 0.05);
      engineGain.gain.setTargetAtTime(targetEngineGain, t, 0.05);

      nitroGain.gain.setTargetAtTime(nitroActive && !wipeout ? 0.22 : 0.0, t, 0.06);

      if (copDistM < 65) {
        sirenPhase += Math.min(0.05, Math.max(0.001, dtS)) * 4.8;
        const f = 835 + Math.sin(sirenPhase) * 185;
        const prox = Math.max(0, 1 - copDistM / 65);
        sirenOsc.frequency.setTargetAtTime(f, t, 0.03);
        sirenGain.gain.setTargetAtTime(prox * prox * 0.11, t, 0.06);
      } else {
        sirenGain.gain.setTargetAtTime(0.0, t, 0.08);
      }
    } catch {}
  }

  function playBurstNoise(durationS, filterType, freqHz, peakGain, endFreqHz = freqHz) {
    if (!unlocked || !ctx || !noiseBuf || muted) return;
    try {
      const t = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const flt = ctx.createBiquadFilter();
      flt.type = filterType;
      flt.frequency.setValueAtTime(freqHz, t);
      flt.frequency.exponentialRampToValueAtTime(Math.max(60, endFreqHz), t + durationS);
      const g = ctx.createGain();
      g.gain.setValueAtTime(peakGain, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + durationS);
      src.connect(flt);
      flt.connect(g);
      g.connect(master);
      src.start(t);
      src.stop(t + durationS + 0.02);
    } catch {}
  }

  function playMeleeHit(metallic = false) {
    if (!unlocked || !ctx || muted) return;
    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = metallic ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(metallic ? 520 : 170, t);
      osc.frequency.exponentialRampToValueAtTime(metallic ? 185 : 58, t + 0.14);
      g.gain.setValueAtTime(metallic ? 0.34 : 0.42, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + 0.17);
      if (metallic) {
        const ring = ctx.createOscillator();
        const rg = ctx.createGain();
        ring.type = 'sine';
        ring.frequency.setValueAtTime(1180, t);
        ring.frequency.exponentialRampToValueAtTime(760, t + 0.22);
        rg.gain.setValueAtTime(0.16, t);
        rg.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        ring.connect(rg);
        rg.connect(master);
        ring.start(t);
        ring.stop(t + 0.25);
      }
      playBurstNoise(0.08, 'highpass', metallic ? 1800 : 400, 0.22);
    } catch {}
  }

  function playCrash() {
    playBurstNoise(0.45, 'lowpass', 920, 0.52, 120);
    playBurstNoise(0.28, 'bandpass', 2200, 0.26, 480);
  }

  function playWoodBreak() {
    playBurstNoise(0.22, 'bandpass', 1100, 0.34, 240);
  }

  function playGearShift() {
    if (!unlocked || !ctx || muted) return;
    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.08);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + 0.10);
    } catch {}
  }

  function playFinishFanfare() {
    if (!unlocked || !ctx || muted) return;
    try {
      const notes = [392.0, 523.25, 659.25, 783.99];
      notes.forEach((hz, i) => {
        const t = ctx.currentTime + i * 0.11;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(hz, t);
        g.gain.setValueAtTime(0.22, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        osc.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    } catch {}
  }

  function setMuted(next) {
    muted = Boolean(next);
    try {
      if (master && ctx) {
        master.gain.setTargetAtTime(muted ? 0 : 0.24, ctx.currentTime, 0.03);
      }
      if (muted && sirenGain && ctx) {
        sirenGain.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
      }
    } catch {}
    return muted;
  }

  function dispose() {
    try {
      engineOsc?.stop();
      engineSub?.stop();
      nitroNoise?.stop();
      sirenOsc?.stop();
      ctx?.close?.();
    } catch {}
    ctx = null;
    unlocked = false;
  }

  return {
    unlock,
    update,
    playMeleeHit,
    playCrash,
    playWoodBreak,
    playGearShift,
    playFinishFanfare,
    setMuted,
    isMuted: () => muted,
    toggleMute: () => setMuted(!muted),
    dispose
  };
}
