import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_IPD_M,
  computeStereoEyePoses,
  createUlgWebXrManager
} from '../../src/shared/ulgWebXr.js';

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
