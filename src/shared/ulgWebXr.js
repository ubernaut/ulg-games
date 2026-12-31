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

function norm3(v, fallback = [0, 0, -1]) {
  const x = Number(v?.[0]) || 0;
  const y = Number(v?.[1]) || 0;
  const z = Number(v?.[2]) || 0;
  const l = Math.hypot(x, y, z);
  if (!Number.isFinite(l) || l < 1e-8) return [...fallback];
  return [x / l, y / l, z / l];
}

function dot3(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
}

function applyDeadzone(val, dz = STICK_DEADZONE) {
  const n = Number(val);
  if (!Number.isFinite(n) || Math.abs(n) < dz) return 0;
  const s = Math.sign(n);
  return s * Math.min(1, (Math.abs(n) - dz) / (1 - dz));
}

/**
 * Compute left & right stereoscopic eye origins offset by ±half-IPD along the camera right axis.
 */
export function computeStereoEyePoses(eyePos, forward, up = [0, 1, 0], ipdM = DEFAULT_IPD_M) {
  const f = norm3(forward, [0, 0, -1]);
  let uRef = norm3(up, [0, 1, 0]);
  if (Math.abs(dot3(f, uRef)) > 0.999) {
    uRef = Math.abs(f[2]) < 0.9 ? [0, 0, -1] : [1, 0, 0];
  }
  const r = norm3(cross3(f, uRef), [1, 0, 0]);
  const uOrtho = norm3(cross3(r, f), [0, 1, 0]);
  const isValidIpd = ipdM !== null && ipdM !== undefined && ipdM !== '' && Number.isFinite(Number(ipdM)) && Number(ipdM) >= 0;
  const safeIpd = isValidIpd ? Math.min(0.25, Number(ipdM)) : DEFAULT_IPD_M;
  const half = safeIpd * 0.5;
  const base = eyePos || [0, 1.6, 0];
  return {
    ipdM: safeIpd,
    forward: f,
    up: uOrtho,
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
  let sessionEpoch = 0;
  let enteringPromise = null;
  const isValidMgrIpd = ipdM !== null && ipdM !== undefined && ipdM !== '' && Number.isFinite(Number(ipdM)) && Number(ipdM) >= 0;
  const safeIpdM = isValidMgrIpd ? Math.min(0.25, Number(ipdM)) : DEFAULT_IPD_M;
  let disposed = false;
  const endedSessions = new WeakSet();

  async function safeEndSession(s) {
    if (!s || typeof s.end !== 'function' || endedSessions.has(s)) return;
    endedSessions.add(s);
    try {
      await s.end();
    } catch {}
  }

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
    sessionEpoch += 1;
    enteringPromise = null;
    xrState = active ? 'stereo-preview' : 'flat';
    emitState();
    return xrState;
  }

  function toggleStereoPreview() {
    return setStereoPreview(xrState !== 'stereo-preview');
  }

  async function enterImmersiveVr() {
    if (disposed) return 'flat';
    if (xrState === 'immersive-vr') return xrState;
    if (enteringPromise) return enteringPromise;
    const xr = globalThis.navigator?.xr || null;
    if (!xr || typeof xr.requestSession !== 'function') {
      return setStereoPreview(true);
    }
    const myEpoch = ++sessionEpoch;
    const myPromise = (async () => {
      let nextSession = null;
      try {
        // Call requestSession directly inside the user gesture to preserve transient activation
        nextSession = await xr.requestSession('immersive-vr', {
          optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking']
        });
        if (disposed || myEpoch !== sessionEpoch) {
          await safeEndSession(nextSession);
          return xrState;
        }
        session = nextSession;
        nextSession.addEventListener?.('end', () => {
          endedSessions.add(nextSession);
          if (session !== nextSession) return;
          session = null;
          refSpace = null;
          gpuBinding = null;
          xrState = 'flat';
          emitState();
        });

        if (disposed || myEpoch !== sessionEpoch) {
          if (session === nextSession) { session = null; refSpace = null; gpuBinding = null; }
          await safeEndSession(nextSession);
          return xrState;
        }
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

        if (disposed || myEpoch !== sessionEpoch) {
          if (session === nextSession) {
            session = null;
            refSpace = null;
            gpuBinding = null;
          }
          await safeEndSession(nextSession);
          return xrState;
        }

        xrState = 'immersive-vr';
        emitState();
        return xrState;
      } catch {
        const s = nextSession;
        if (session === nextSession) {
          session = null;
          refSpace = null;
          gpuBinding = null;
        }
        if (s) {
          await safeEndSession(s);
        }
        if (disposed || myEpoch !== sessionEpoch) return xrState;
        return setStereoPreview(true);
      } finally {
        if (enteringPromise === myPromise) enteringPromise = null;
      }
    })();
    enteringPromise = myPromise;
    return myPromise;
  }

  async function exit() {
    sessionEpoch += 1;
    enteringPromise = null;
    const s = session;
    session = null;
    refSpace = null;
    gpuBinding = null;
    const changed = xrState !== 'flat';
    xrState = 'flat';
    if (changed) emitState();
    if (s) {
      await safeEndSession(s);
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
          if (Math.abs(axX) > Math.abs(out.moveX)) out.moveX = axX;
          if (Math.abs(-axY) > Math.abs(out.moveY)) out.moveY = -axY;
          out.gripLeft = out.gripLeft || pressed(1);
          out.altFire = out.altFire || pressed(0);
          out.buttonB = out.buttonB || pressed(4) || pressed(5);
        } else {
          if (Math.abs(axX) > Math.abs(out.turnAxis)) out.turnAxis = axX;
          out.gripRight = out.gripRight || pressed(1);
          out.fire = out.fire || pressed(0);
          out.jump = out.jump || pressed(4);
          out.buttonA = out.buttonA || pressed(4);
          out.buttonB = out.buttonB || pressed(5);
        }
      }
    }

    if (virtualInput) {
      if (Number.isFinite(virtualInput.moveX)) out.moveX = applyDeadzone(virtualInput.moveX);
      if (Number.isFinite(virtualInput.moveY)) out.moveY = applyDeadzone(virtualInput.moveY);
      if (Number.isFinite(virtualInput.turnAxis)) out.turnAxis = applyDeadzone(virtualInput.turnAxis);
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
    const safeSnap = Number.isFinite(Number(snapTurnRad)) ? Number(snapTurnRad) : DEFAULT_SNAP_TURN_RAD;
    if (Math.abs(out.turnAxis) >= 0.65 && snapArmed) {
      out.snapTurnRad = -Math.sign(out.turnAxis) * safeSnap;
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
    buttonEl?.remove?.();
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

  // Honor `?xr=stereo` automatically for deterministic preview & videocap runs (skip probe mode)
  if (mode !== 'probe') {
    try {
      const qs = new URLSearchParams(globalThis.location?.search || '');
      if (qs.get('xr') === 'stereo') {
        xrState = 'stereo-preview';
      }
    } catch {}
  }

  void canvas;

  return {
    ipdM: safeIpdM,
    probeSupport,
    enterImmersiveVr,
    setStereoPreview,
    toggleStereoPreview,
    toggleVr,
    exit,
    pollInput,
    injectVirtualInput,
    mountVrButton,
    computeStereoEyePoses: (eyePos, forward, up) => computeStereoEyePoses(eyePos, forward, up, safeIpdM),
    getMode: () => xrState,
    isStereoActive: () => xrState !== 'flat',
    getSupport: () => ({ ...support }),
    getSession: () => session,
    getGpuBinding: () => gpuBinding,
    getReferenceSpace: () => refSpace,
    dispose() {
      disposed = true;
      void exit();
      buttonEl?.remove?.();
      buttonEl = null;
    }
  };
}
