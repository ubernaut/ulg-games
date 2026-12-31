import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  DEFAULT_IPD_M,
  computeStereoEyePoses,
  createUlgWebXrManager
} from '../../src/shared/ulgWebXr.js';
import {
  EYE_UNIFORM_STRIDE,
  FRAME_UNIFORM_BYTES,
  FRAME_UNIFORM_EYE_RECT_OFFSET,
  FRAME_UNIFORM_FLOATS,
  validateRenderViewport
} from '../../src/shared/ulgPbrGpuRenderer.js';

test('computeStereoEyePoses separates left and right eyes by exact IPD along camera right axis', () => {
  const poses = computeStereoEyePoses([0, 1.7, 5], [0, 0, -1], [0, 1, 0], DEFAULT_IPD_M);
  const sep = Math.hypot(
    poses.rightEye[0] - poses.leftEye[0],
    poses.rightEye[1] - poses.leftEye[1],
    poses.rightEye[2] - poses.leftEye[2]
  );
  assert.ok(Math.abs(sep - DEFAULT_IPD_M) < 1e-6, `Expected IPD=${DEFAULT_IPD_M}, got ${sep}`);
  assert.ok(poses.leftEye[0] < 0 && poses.rightEye[0] > 0, 'Left eye must be -X, right eye +X looking -Z');
  assert.equal(poses.leftEye[1], 1.7);
  assert.equal(poses.rightEye[1], 1.7);
});

test('WebXR manager falls back cleanly to stereo-preview, enforces snap-turn hysteresis & handles mock HMD sessions', async () => {
  const transitions = [];
  const xr = createUlgWebXrManager({
    mode: 'native-webgpu',
    onSessionChange: (s) => transitions.push(s.mode)
  });

  const sup = await xr.probeSupport();
  assert.equal(sup.immersiveVr, false);
  assert.equal(sup.recommendedMode, 'stereo-preview');

  const mode1 = await xr.enterImmersiveVr();
  assert.equal(mode1, 'stereo-preview');
  assert.equal(xr.isStereoActive(), true);

  // Snap-turn must fire once when stick crosses threshold, stay disarmed until neutral (<0.25)
  xr.injectVirtualInput({ moveX: 0.1, moveY: 0.9, turnAxis: 0.95, fire: true });
  const t1 = xr.pollInput(1 / 60);
  assert.equal(t1.moveX, 0, 'Deadzone should zero small stick noise');
  assert.ok(t1.moveY > 0.7);
  assert.ok(t1.snapTurnRad < -0.45, 'First right-stick push triggers snap turn');
  assert.equal(t1.fire, true);

  const t2 = xr.pollInput(1 / 60);
  assert.equal(t2.snapTurnRad, 0, 'Holding stick must not double-snap');

  xr.injectVirtualInput({ turnAxis: 0.0 });
  xr.pollInput(1 / 60);
  xr.injectVirtualInput({ turnAxis: -0.95 });
  const t3 = xr.pollInput(1 / 60);
  assert.ok(t3.snapTurnRad > 0.45, 'Releasing & pushing opposite re-arms snap turn');

  await xr.exit();
  assert.equal(xr.getMode(), 'flat');
  assert.ok(transitions.includes('stereo-preview') && transitions.includes('flat'));

  // Mock navigator.xr immersive-vr session lifecycle
  let ended = false;
  const listeners = new Map();
  const mockSession = {
    inputSources: [{
      handedness: 'right',
      gamepad: { axes: [0, 0, 0.9, 0], buttons: [{ pressed: true }, { pressed: false }, {}, {}, { pressed: true }] }
    }],
    addEventListener: (k, fn) => listeners.set(k, fn),
    requestReferenceSpace: async () => ({}),
    end: async () => { ended = true; listeners.get('end')?.(); }
  };
  const prevNav = globalThis.navigator;
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
      ...prevNav,
      xr: {
        isSessionSupported: async (m) => m === 'immersive-vr',
        requestSession: async () => mockSession
      }
    }
  });
  try {
    const xrHmd = createUlgWebXrManager({ mode: 'three-webgl', renderer: { xr: { enabled: false, setSession: async () => {} } } });
    const hmdSup = await xrHmd.probeSupport();
    assert.equal(hmdSup.immersiveVr, true);
    assert.equal(await xrHmd.enterImmersiveVr(), 'immersive-vr');
    const pad = xrHmd.pollInput(1 / 60);
    assert.equal(pad.fire, true);
    assert.equal(pad.jump, true);
    await xrHmd.exit();
    assert.equal(ended, true);
    assert.equal(xrHmd.getMode(), 'flat');
  } finally {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: prevNav });
  }
});

test('FrameUniforms layout constants match live WGSL struct & eye_rect offset (P0 #1)', () => {
  const src = readFileSync(new URL('../../src/shared/ulgPbrGpuRenderer.js', import.meta.url), 'utf8');
  const m = src.match(/struct FrameUniforms\s*\{([\s\S]*?)\};/);
  assert.ok(m, 'FrameUniforms WGSL struct must exist');
  let floats = 0;
  let eyeRectOffset = -1;
  for (const raw of m[1].split('\n')) {
    const line = raw.split('//')[0].trim();
    if (!line) continue;
    const field = line.match(/^(\w+)\s*:\s*([^;]+?),?\s*$/);
    if (!field) continue;
    const [, name, ty] = field;
    if (name === 'eye_rect') eyeRectOffset = floats;
    if (ty.startsWith('mat4x4<f32>')) floats += 16;
    else if (ty.startsWith('vec4<f32>')) floats += 4;
    else {
      const arr = ty.match(/array<vec4<f32>,\s*(\d+)>/);
      if (arr) floats += Number(arr[1]) * 4;
    }
  }
  assert.equal(FRAME_UNIFORM_FLOATS, floats, `FRAME_UNIFORM_FLOATS=${FRAME_UNIFORM_FLOATS} vs WGSL=${floats}`);
  assert.equal(FRAME_UNIFORM_BYTES, floats * 4);
  assert.equal(FRAME_UNIFORM_EYE_RECT_OFFSET, eyeRectOffset, `eye_rect offset mismatch: ${eyeRectOffset}`);
  assert.ok(EYE_UNIFORM_STRIDE >= FRAME_UNIFORM_BYTES && EYE_UNIFORM_STRIDE % 256 === 0);
});

test('WebXR exit() followed immediately by enterImmersiveVr() starts a fresh session (Loop 3 P1 #2)', async () => {
  const resolvers = [];
  let reqCount = 0;
  let endCount = 0;
  const prevNav = globalThis.navigator;
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
      ...prevNav,
      xr: {
        isSessionSupported: async () => true,
        requestSession: () => {
          reqCount += 1;
          const idx = reqCount;
          return new Promise((res) => resolvers.push({ idx, res }));
        }
      }
    }
  });
  try {
    const xr = createUlgWebXrManager({ mode: 'three-webgl' });
    const p1 = xr.enterImmersiveVr();
    const ex = xr.exit();
    const p2 = xr.enterImmersiveVr();
    assert.equal(reqCount, 2, 're-entry after exit() must not coalesce onto cancelled promise');
    const makeSess = () => ({ inputSources: [], addEventListener: () => {}, requestReferenceSpace: async () => ({}), end: async () => { endCount += 1; } });
    resolvers[0].res(makeSess());
    resolvers[1].res(makeSess());
    await Promise.all([p1, ex, p2]);
    assert.equal(endCount, 1, 'cancelled session #1 must be ended');
    assert.equal(xr.getMode(), 'immersive-vr', 'fresh session #2 must become active');
    await xr.exit();
    assert.equal(endCount, 2);
  } finally {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: prevNav });
  }
});

test('WebXR late setSession abort from cancelled attempt never clobbers newer live session (Loop 4 P0 #2)', async () => {
  let resolveSet1 = null;
  let end1 = 0;
  let end2 = 0;
  let reqIdx = 0;
  const sess1 = { inputSources: [], addEventListener: () => {}, end: async () => { end1 += 1; } };
  const sess2 = { inputSources: [], addEventListener: () => {}, end: async () => { end2 += 1; } };
  const prevNav = globalThis.navigator;
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
      ...prevNav,
      xr: {
        isSessionSupported: async () => true,
        requestSession: async () => (++reqIdx === 1 ? sess1 : sess2)
      }
    }
  });
  try {
    const xr = createUlgWebXrManager({
      mode: 'three-webgl',
      renderer: {
        xr: {
          enabled: false,
          setSession: (s) => (s === sess1 ? new Promise((res) => { resolveSet1 = res; }) : Promise.resolve())
        }
      }
    });
    const p1 = xr.enterImmersiveVr();
    await Promise.resolve();
    await Promise.resolve();
    await xr.exit();
    await xr.enterImmersiveVr();
    assert.equal(xr.getMode(), 'immersive-vr');
    assert.equal(xr.getSession(), sess2);
    resolveSet1();
    await p1;
    assert.equal(xr.getSession(), sess2, 'stale p1 cleanup must not clear live sess2');
    assert.equal(end1, 1, 'cancelled sess1 must be ended');
    assert.equal(end2, 0, 'live sess2 must stay open');
    await xr.exit();
    assert.equal(end2, 1);
  } finally {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: prevNav });
  }
});

test('WebXR setStereoPreview clears enteringPromise and clamps ipdM <= 0.25 (Loop 7)', async () => {
  let reqCount = 0;
  let resolveReq1 = null;
  const sess1 = { inputSources: [], addEventListener: () => {}, requestReferenceSpace: async () => ({}), end: async () => {} };
  const sess2 = { inputSources: [], addEventListener: () => {}, requestReferenceSpace: async () => ({}), end: async () => {} };
  const prevNav = globalThis.navigator;
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
      ...prevNav,
      xr: {
        isSessionSupported: async () => true,
        requestSession: async () => (++reqCount === 1
          ? new Promise((res) => { resolveReq1 = () => res(sess1); })
          : sess2)
      }
    }
  });
  try {
    const xr = createUlgWebXrManager({ mode: 'native-webgpu', ipdM: 9.0 });
    assert.equal(xr.ipdM, 0.25, 'ipdM must clamp to <= 0.25 m');
    const p1 = xr.enterImmersiveVr();
    xr.setStereoPreview(true);
    xr.setStereoPreview(false);
    await xr.enterImmersiveVr();
    assert.equal(xr.getMode(), 'immersive-vr');
    assert.equal(xr.getSession(), sess2);
    resolveReq1();
    await p1;
    assert.equal(xr.getSession(), sess2);
    await xr.exit();
  } finally {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: prevNav });
  }
});

test('computeStereoEyePoses stays orthogonal & preserves IPD at zenith/nadir (P1 #11)', () => {
  for (const fwd of [[0, 1, 0], [0, -1, 0]]) {
    const p = computeStereoEyePoses([0, 2, 0], fwd, [0, 1, 0], DEFAULT_IPD_M);
    const sep = Math.hypot(
      p.rightEye[0] - p.leftEye[0],
      p.rightEye[1] - p.leftEye[1],
      p.rightEye[2] - p.leftEye[2]
    );
    assert.ok(Math.abs(sep - DEFAULT_IPD_M) < 1e-6, `zenith/nadir IPD collapsed: ${sep}`);
    const dotFR = p.forward[0] * p.right[0] + p.forward[1] * p.right[1] + p.forward[2] * p.right[2];
    const dotFU = p.forward[0] * p.up[0] + p.forward[1] * p.up[1] + p.forward[2] * p.up[2];
    assert.ok(Math.abs(dotFR) < 1e-6 && Math.abs(dotFU) < 1e-6, 'basis must stay orthogonal');
  }
});

test('WebXR enterImmersiveVr handles concurrent clicks, setup throws & exit mid-request cleanly (P0 #3)', async () => {
  let reqCount = 0;
  let endCount = 0;
  let resolveReq = null;
  const mockSess = {
    inputSources: [],
    addEventListener: () => {},
    requestReferenceSpace: async () => ({}),
    end: async () => { endCount += 1; }
  };
  const prevNav = globalThis.navigator;
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
      ...prevNav,
      xr: {
        isSessionSupported: async () => true,
        requestSession: () => {
          reqCount += 1;
          return new Promise((res) => { resolveReq = res; });
        }
      }
    }
  });
  try {
    const xr = createUlgWebXrManager({ mode: 'three-webgl' });
    const p1 = xr.enterImmersiveVr();
    const p2 = xr.enterImmersiveVr();
    // Exit before session resolves — late session must be ended and never installed
    const ex = xr.exit();
    resolveReq(mockSess);
    await Promise.all([p1, p2, ex]);
    assert.equal(reqCount, 1, 'concurrent enterImmersiveVr must coalesce into one requestSession');
    assert.equal(endCount, 1, 'session resolved after exit() must be ended cleanly');
    assert.equal(xr.getMode(), 'flat');

    // Setup failure inside setSession must end the session instead of leaking it
    let failedEndCount = 0;
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: {
        ...prevNav,
        xr: {
          isSessionSupported: async () => true,
          requestSession: async () => ({
            inputSources: [],
            addEventListener: () => {},
            end: async () => { failedEndCount += 1; }
          })
        }
      }
    });
    const xrThrow = createUlgWebXrManager({
      mode: 'three-webgl',
      renderer: { xr: { enabled: false, setSession: async () => { throw new Error('boom'); } } }
    });
    const fallbackMode = await xrThrow.enterImmersiveVr();
    assert.equal(fallbackMode, 'stereo-preview');
    assert.equal(failedEndCount, 1, 'failed setup must end leaked session');
  } finally {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: prevNav });
  }
});

test('pollInput retains largest-magnitude axis across multiple same-hand sources (P1 #12)', async () => {
  const prevNav = globalThis.navigator;
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
      ...prevNav,
      xr: {
        isSessionSupported: async () => true,
        requestSession: async () => ({
          inputSources: [
            { handedness: 'left', gamepad: { axes: [0, 0, 0.85, -0.7], buttons: [] } },
            { handedness: 'left', gamepad: { axes: [0, 0, 0, 0], buttons: [] } }
          ],
          addEventListener: () => {},
          requestReferenceSpace: async () => ({}),
          end: async () => {}
        })
      }
    }
  });
  try {
    const xr = createUlgWebXrManager({ mode: 'three-webgl' });
    await xr.enterImmersiveVr();
    const pad = xr.pollInput(1 / 60);
    assert.ok(pad.moveX > 0.7 && pad.moveY > 0.5, 'idle second source must not zero active stick');
  } finally {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: prevNav });
  }
});

test('computeStereoEyePoses clamps ipdM <= 0.25 and rejects non-numbers (Loop 9-10)', () => {
  const clamped = computeStereoEyePoses([0, 1.6, 0], [0, 0, -1], [0, 1, 0], 4.2);
  assert.equal(clamped.ipdM, 0.25);
  for (const bad of [null, '', false, true, '0.01', NaN]) {
    const res = computeStereoEyePoses([0, 1.6, 0], [0, 0, -1], [0, 1, 0], bad);
    assert.equal(res.ipdM, DEFAULT_IPD_M, `expected default IPD for ${String(bad)}`);
  }
  const fromZero = computeStereoEyePoses([0, 1.6, 0], [0, 0, -1], [0, 1, 0], 0);
  assert.equal(fromZero.ipdM, 0);
});

test('validateRenderViewport rejects BigInt/DataView/booleans/empty rects and clips valid rects (Loop 10)', () => {
  assert.deepEqual(validateRenderViewport(null, 1280, 720), { ok: true, useVp: false, vx: 0, vy: 0, vw: 1280, vh: 720 });
  assert.deepEqual(validateRenderViewport([10, 20, 640, 700], 1280, 720), { ok: true, useVp: true, vx: 10, vy: 20, vw: 640, vh: 700 });
  assert.deepEqual(validateRenderViewport(new Float32Array([-10, 0, 100, 50]), 1280, 720), { ok: true, useVp: true, vx: 0, vy: 0, vw: 90, vh: 50 });
  assert.equal(validateRenderViewport(new BigInt64Array([0n, 0n, 100n, 100n]), 1280, 720).ok, false);
  assert.equal(validateRenderViewport(new BigUint64Array([0n, 0n, 100n, 100n]), 1280, 720).ok, false);
  assert.equal(validateRenderViewport(new DataView(new ArrayBuffer(16)), 1280, 720).ok, false);
  assert.equal(validateRenderViewport([0, 0, false, 100], 1280, 720).ok, false);
  assert.equal(validateRenderViewport(['0', 0, 100, 100], 1280, 720).ok, false);
  assert.equal(validateRenderViewport([0, 0, 0, 100], 1280, 720).ok, false);
  assert.equal(validateRenderViewport([2000, 0, 100, 100], 1280, 720).ok, false);

  const src = readFileSync(new URL('../../src/shared/ulgPbrGpuRenderer.js', import.meta.url), 'utf8');
  const rf = src.slice(src.indexOf('function renderFrame('));
  assert.ok(rf.indexOf('validateRenderViewport(viewport, w, h)') < rf.indexOf('ensureRenderTargets(w, h)'), 'viewport check must run before ensureRenderTargets');
  assert.ok(src.includes('view: viewmodelDepthView'), 'Pass 5 must bind isolated viewmodelDepthView');
});
