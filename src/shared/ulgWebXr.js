// Shared WebXR Session, Stereoscopic Eye Math & 6DoF Input Manager (`src/shared/ulgWebXr.js`).
//
// Powers all four ULG2 demo games (`ULG-Quake`, `ULG-Craft`, `ULG-Fortress`, `ULG-Rash`) + Hub:
//   - Probes real `navigator.xr` (`immersive-vr`, `inline`) and `XRGPUBinding` availability
//   - Enters real `immersive-vr` (`local-floor`) when an HMD is present, OR seamless
//     side-by-side stereoscopic preview (`stereo-preview`, ?xr=stereo) on flat displays
//   - Computes exact IPD left/right stereo eye poses (`computeStereoEyePoses`)
//   - Polls 6DoF XR controller thumbsticks/triggers/buttons with deadzone & comfort snap-turn
//     hysteresis, plus `injectVirtualInput()` for deterministic automated & videocap VR tests

export const DEFAULT_IPD_M = 0.064;
export const DEFAULT_SNAP_TURN_RAD = (30 * Math.PI) / 180;
export const STICK_DEADZONE = 0.18;

function norm3(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
}

function applyDeadzone(val, dz = STICK_DEADZONE) {
  const n = Number(val) || 0;
  if (Math.abs(n) < dz) return 0;
  const s = Math.sign(n);
  return s * Math.min(1, (Math.abs(n) - dz) / (1 - dz));
}

/**
 * Compute left & right stereoscopic eye origins offset by ±half-IPD along the camera right axis.
 */
export function computeStereoEyePoses(eyePos, forward, up = [0, 1, 0], ipdM = DEFAULT_IPD_M) {
  const f = norm3(forward || [0, 0, -1]);
  const u = norm3(up || [0, 1, 0]);
  const r = norm3(cross3(f, u));
  const half = Math.max(0.0, Number(ipdM) || 0) * 0.5;
  const base = eyePos || [0, 1.6, 0];
  return {
    ipdM: half * 2,
    forward: f,
    up: u,
    right: r,
    leftEye: [base[0] - r[0] * half, base[1] - r[1] * half, base[2] - r[2] * half],
    rightEye: [base[0] + r[0] * half, base[1] + r[1] * half, base[2] + r[2] * half]
  };
}

export function createUlgWebXrManager({
  mode = 'native-webgpu', // 'native-webgpu' | 'three-webgl' | 'probe'
  renderer = null,
  device = null,
  canvas = null,
  ipdM = DEFAULT_IPD_M,
  snapTurnRad = DEFAULT_SNAP_TURN_RAD,
  onSessionChange = null
} = {}) {
  let xrState = 'flat'; // 'flat' | 'stereo-preview' | 'immersive-vr'
  let session = null;
  let refSpace = null;
  let gpuBinding = null;
  let snapArmed = true;
  let virtualInput = null;
  let buttonEl = null;

  let support = {
    hasXrApi: false,
    immersiveVr: false,
    inline: false,
    webgpuBinding: typeof globalThis.XRGPUBinding === 'function',
    recommendedMode: 'stereo-preview'
  };

  const emitState = () => {
    syncButtonLabel();
    onSessionChange?.({ mode: xrState, stereoActive: xrState !== 'flat', session, support });
  };

  async function probeSupport() {
    const xr = globalThis.navigator?.xr || null;
    const hasXrApi = Boolean(xr && typeof xr.isSessionSupported === 'function');
    let immersiveVr = false;
    let inline = false;
    if (hasXrApi) {
      try { immersiveVr = Boolean(await xr.isSessionSupported('immersive-vr')); } catch { immersiveVr = false; }
      try { inline = Boolean(await xr.isSessionSupported('inline')); } catch { inline = false; }
    }
    const webgpuBinding = typeof globalThis.XRGPUBinding === 'function';
    support = {
      hasXrApi,
      immersiveVr,
      inline,
      webgpuBinding,
      recommendedMode: immersiveVr ? 'immersive-vr' : 'stereo-preview'
    };
    syncButtonLabel();
    return { ...support };
  }

  function setStereoPreview(active) {
    if (xrState === 'immersive-vr') return xrState;
    xrState = active ? 'stereo-preview' : 'flat';
    emitState();
    return xrState;
  }

  function toggleStereoPreview() {
    return setStereoPreview(xrState !== 'stereo-preview');
  }

  async function enterImmersiveVr() {
    if (xrState === 'immersive-vr') return xrState;
    const xr = globalThis.navigator?.xr || null;
    if (!xr || typeof xr.requestSession !== 'function') {
      return setStereoPreview(true);
    }
    try {
      const supported = await xr.isSessionSupported?.('immersive-vr').catch(() => false);
      if (!supported) {
        return setStereoPreview(true);
      }
      const nextSession = await xr.requestSession('immersive-vr', {
        optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking']
      });
      session = nextSession;
      nextSession.addEventListener?.('end', () => {
        session = null;
        refSpace = null;
        gpuBinding = null;
        xrState = 'flat';
        emitState();
      });

      if (mode === 'three-webgl' && renderer?.xr) {
        renderer.xr.enabled = true;
        await renderer.xr.setSession(nextSession);
      } else if (device && typeof globalThis.XRGPUBinding === 'function') {
        gpuBinding = new globalThis.XRGPUBinding(nextSession, device);
        refSpace = await nextSession.requestReferenceSpace('local-floor').catch(() =>
          nextSession.requestReferenceSpace('local')
        );
      } else {
        refSpace = await nextSession.requestReferenceSpace('local-floor').catch(() =>
          nextSession.requestReferenceSpace('local')
        );
      }

      xrState = 'immersive-vr';
      emitState();
      return xrState;
    } catch {
      session = null;
      refSpace = null;
      gpuBinding = null;
      return setStereoPreview(true);
    }
  }

  async function exit() {
    if (session) {
      try { await session.end(); } catch {}
      session = null;
      refSpace = null;
      gpuBinding = null;
    }
    if (xrState !== 'flat') {
      xrState = 'flat';
      emitState();
    }
    return xrState;
  }

  async function toggleVr() {
    if (xrState !== 'flat') return exit();
    return enterImmersiveVr();
  }

  function injectVirtualInput(patch = null) {
    virtualInput = patch ? { ...patch } : null;
  }

  function pollInput(_dtS = 1 / 60) {
    const out = {
      moveX: 0,
      moveY: 0,
      turnAxis: 0,
      snapTurnRad: 0,
      fire: false,
      altFire: false,
      jump: false,
      gripLeft: false,
      gripRight: false,
      buttonA: false,
      buttonB: false,
      activeSources: 0
    };

    if (session && session.inputSources) {
      for (const src of session.inputSources) {
        out.activeSources += 1;
        const gp = src?.gamepad;
        if (!gp) continue;
        const axes = gp.axes || [];
        const btns = gp.buttons || [];
        const handed = src.handedness || 'none';
        const axX = applyDeadzone(axes[2] ?? axes[0] ?? 0);
        const axY = applyDeadzone(axes[3] ?? axes[1] ?? 0);
        const pressed = (i) => Boolean(btns[i]?.pressed || (Number(btns[i]?.value) || 0) > 0.5);

        if (handed === 'left') {
          out.moveX = axX;
          out.moveY = -axY;
          out.gripLeft = out.gripLeft || pressed(1);
          out.altFire = out.altFire || pressed(0);
          out.buttonB = out.buttonB || pressed(4) || pressed(5);
        } else {
          out.turnAxis = axX;
          out.gripRight = out.gripRight || pressed(1);
          out.fire = out.fire || pressed(0);
          out.jump = out.jump || pressed(4);
          out.buttonA = out.buttonA || pressed(4);
          out.buttonB = out.buttonB || pressed(5);
        }
      }
    }

    if (virtualInput) {
      if (typeof virtualInput.moveX === 'number') out.moveX = applyDeadzone(virtualInput.moveX);
      if (typeof virtualInput.moveY === 'number') out.moveY = applyDeadzone(virtualInput.moveY);
      if (typeof virtualInput.turnAxis === 'number') out.turnAxis = applyDeadzone(virtualInput.turnAxis);
      if (virtualInput.fire) out.fire = true;
      if (virtualInput.altFire) out.altFire = true;
      if (virtualInput.jump) out.jump = true;
      if (virtualInput.gripLeft) out.gripLeft = true;
      if (virtualInput.gripRight) out.gripRight = true;
      if (virtualInput.buttonA) out.buttonA = true;
      if (virtualInput.buttonB) out.buttonB = true;
      out.activeSources = Math.max(out.activeSources, 1);
    }

    // Comfort snap-turn with edge-triggered hysteresis (arms again below 0.25)
    if (Math.abs(out.turnAxis) >= 0.65 && snapArmed) {
      out.snapTurnRad = -Math.sign(out.turnAxis) * snapTurnRad;
      snapArmed = false;
    } else if (Math.abs(out.turnAxis) < 0.25) {
      snapArmed = true;
    }

    return out;
  }

  function syncButtonLabel() {
    if (!buttonEl) return;
    if (xrState === 'immersive-vr') buttonEl.textContent = 'Exit VR';
    else if (xrState === 'stereo-preview') buttonEl.textContent = 'Exit Stereo VR';
    else buttonEl.textContent = support.immersiveVr ? 'Enter VR' : 'Stereo VR';
  }

  function mountVrButton(parentEl, { className = 'hud-btn', id = 'btn-vr' } = {}) {
    if (typeof document === 'undefined' || !parentEl) return null;
    const btn = document.createElement('button');
    btn.id = id;
    btn.type = 'button';
    btn.className = className;
    btn.addEventListener('click', () => { void toggleVr(); });
    buttonEl = btn;
    syncButtonLabel();
    parentEl.appendChild(btn);
    return btn;
  }

  // Honor `?xr=stereo` automatically for deterministic preview & videocap runs
  try {
    const qs = new URLSearchParams(globalThis.location?.search || '');
    if (qs.get('xr') === 'stereo') {
      xrState = 'stereo-preview';
    }
  } catch {}

  void canvas;

  return {
    ipdM,
    probeSupport,
    enterImmersiveVr,
    setStereoPreview,
    toggleStereoPreview,
    toggleVr,
    exit,
    pollInput,
    injectVirtualInput,
    mountVrButton,
    computeStereoEyePoses: (eyePos, forward, up) => computeStereoEyePoses(eyePos, forward, up, ipdM),
    getMode: () => xrState,
    isStereoActive: () => xrState !== 'flat',
    getSupport: () => ({ ...support }),
    getSession: () => session,
    getGpuBinding: () => gpuBinding,
    getReferenceSpace: () => refSpace,
    dispose() {
      void exit();
      buttonEl?.remove?.();
      buttonEl = null;
    }
  };
}
