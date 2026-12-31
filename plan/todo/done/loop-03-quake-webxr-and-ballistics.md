# Loop 3 — ULG-Quake WebXR & Ballistics Polish (plus Loop 2 P0/P1 Fixes)

## Outcome

ULG-Quake (both full `pak0.pak` engine and Slipgate Arena fallback) supports immersive WebXR / side-by-side stereo preview with comfort snap-turn, controller fire/alt-fire/visor-cycle, unified `XR_SCALE = 37.5`, muzzle-flash dynamic lights, stretched ballistic ricochet sparks, and all Loop 2 Adversarial Auditor P0/P1 shared-engine fixes.

## Acceptance checks

- [x] Loop 2 P0/P1 shared-engine fixes landed: `FRAME_UNIFORM_BYTES = 608` / `eye_rect` offset `148..151` (`ulgPbrGpuRenderer.js`), `width < 2` viewport validation + `disposed` guard, continuous C0 `ulg_lwir_ironbow`, narrow `ulg_is_ir_visor`, shared stereo `shadowCenter`, `ulgWebXr.js` session lock/epoch/cleanup/zenith-nadir/multi-source fixes, `ulgPhysicsBridge.js` `preserveTelemetry` + `chemOp.resetStats()` + `probeReadBuf.unmap()`, `roadOverlay.js` slide recenter fix, Hub probe `xr.dispose()`.
- [x] Full Quake & Slipgate Arena integrate `createUlgWebXrManager`, unified `XR_SCALE = 37.5`, and synchronized SBS stereo WebGPU overlay (`renderStereoFrame()`).
- [x] Muzzle-flash dynamic `PointLight` and steel/copper ricochet spark streaks wired via `cl_tent.js` / `ulgQuakeDestruction.js` / `ulgQuakeVfx.js`.
- [x] Loop 1 Quake audit fixes landed: flanking props + `inspectPropsRay`, AABB-clamped `findNearestSurface`, `viewerPosQ` decal normal orientation, delayed HUD reveal (no early black flash), `detonatedExploboxes` guard, `clearProps` GPU disposal, fallback brick collision/lava+drone damage/manager disposal, tightened IR CSS contrast.
- [x] Unit (`29/29`), build (`469 ms`), E2E (`10/10`, `1.8m`, including Road Rash `totalSpawned > 0` & Quake SBS stereo), and videocap playtests (`4/4`, `53.0s`, all 4 WebM videos watched via `read_file`) passed; deployed to `docs/`, ICC 5/5 oracle gates & Adversarial Auditor Loop 3 executed.
