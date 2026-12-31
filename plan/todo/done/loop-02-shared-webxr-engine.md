# Loop 2 — Shared WebXR & Multi-Eye Stereoscopic WebGPU Engine

## Outcome

A shared WebXR manager (`src/shared/ulgWebXr.js`) and true multi-eye side-by-side stereo rendering in `src/shared/ulgPbrGpuRenderer.js` power all four games, with live Hub WebXR readiness probing and Loop 1 adversarial audit fixes.

## Acceptance checks

- [x] `src/shared/ulgWebXr.js` provides `probeSupport()`, `enterImmersiveVr()`, `stereo-preview` SBS fallback, 6DoF gamepad polling with comfort snap-turn hysteresis, virtual controller injection, and `mountVrButton()`.
- [x] `src/shared/ulgPbrGpuRenderer.js` supports per-eye `viewport`/`clearTarget`/`updateShadows` and `renderStereoFrame()` with 2-slot `EYE_UNIFORM_STRIDE = 768` B dynamic-offset `frameBuf` + `eye_rect` clamp, plus monotonic LWIR Ironbow false-color IR ramp.
- [x] Hub displays live WebXR readiness badge and exposes `window.__ULG_HUB__.webxr` (`recommendedMode: "stereo-preview"` verified in E2E).
- [x] `tests/unit/ulgWebXr.test.mjs` covers eye pose IPD separation, snap-turn hysteresis, virtual input, and mock `navigator.xr` session lifecycle (`24/24` unit tests passing).
- [x] High-priority Loop 1 shared-engine audit shortfalls resolved (`ulgPhysicsBridge.js` `resetEpoch` + removed fabricated `h2_add` + surfaced `lawGraph` errors, `roadOverlay.js` `anchorWorld` reset, Hub probe device destroy, `index.html` `20 -> 26`, `.gitignore` `.icc/runtime-traces-oracle-view/`).
- [x] Unit (`24/24`), build (`560 ms`), E2E (`10/10`, `1.7m`), and videocap playtests (`4/4`, `50.6s`, all 4 WebM videos watched via `read_file`) passed; deployed to `docs/`, ICC gates & Adversarial Auditor Loop 2 executed.
