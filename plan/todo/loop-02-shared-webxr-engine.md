# Loop 2 — Shared WebXR & Multi-Eye Stereoscopic WebGPU Engine

## Outcome

A shared WebXR manager (`src/shared/ulgWebXr.js`) and true multi-eye side-by-side stereo rendering in `src/shared/ulgPbrGpuRenderer.js` power all four games, with live Hub WebXR readiness probing and Loop 1 adversarial audit fixes.

## Acceptance checks

- [ ] `src/shared/ulgWebXr.js` provides `probeSupport()`, `enterImmersiveVr()`, `stereo-preview` SBS fallback, 6DoF gamepad polling with comfort snap-turn hysteresis, virtual controller injection, and `mountVrButton()`.
- [ ] `src/shared/ulgPbrGpuRenderer.js` supports per-eye `viewport`/`clearTarget`/`updateShadows` and `renderStereoFrame()`.
- [ ] Hub displays live WebXR readiness badge and exposes `window.__ULG_HUB__.webxr`.
- [ ] `tests/unit/ulgWebXr.test.mjs` covers eye pose IPD separation, snap-turn hysteresis, virtual input, and mock `navigator.xr` session lifecycle.
- [ ] High-priority Loop 1 shared-engine audit shortfalls resolved.
- [ ] Unit, build, E2E, videocap playtest watched, deployed to `docs/`, ICC gates & Adversarial Auditor Loop 2 completed.
