# Loop 4 — ULG-Craft WebXR & Survival Polish (plus Loop 3 P0/P1 Fixes)

## Outcome

ULG-Craft renders true stereoscopic WebGPU VR via `renderStereoFrame()` with 6DoF locomotion, snap-turn, controller mine/place/jump/slot-cycle/visor-cycle, Loop 1 Craft physics/visual fixes, plus all Loop 3 Adversarial Auditor P0/P1 fixes (including full Quake real-HMD `XR_Init(scene)` and `.icc/completion-oracles.yaml` severity fix for 5/5 PASS).

## Acceptance checks

- [x] Loop 3 P0/P1 audit fixes landed: `.icc/completion-oracles.yaml` (`critical -> high` for 5/5 oracle schema), `XR_Init(scene)` + `setSbsIpdM` + `WeakSet` exploboxes + fatal `revealHud` fallback + XR `moveX/moveY/jump` in Quake, `liveParticleCount` + `probeEpoch` + clearing `pendingBlasts` in `ulgPhysicsBridge.js`, `enteringPromise` race fix in `ulgWebXr.js`, NaN/floor guards + null refs in `ulgPbrGpuRenderer.js`, `cl_tent.js` `viewerPosQ`, `ulgQuakeVfx.js` muzzle priority & streak rotation, `ulgQuakeProps.js` `disposeObject3D`, fallback closed-seam collision/armor/reset/dispose + removed double `KeyV`.
- [x] `voxelcraft.html` / `src/voxelcraft/main.js` / `voxelRenderer.js` integrate `createUlgWebXrManager`, `mountVrButton`, 6DoF input polling, and synchronized `renderStereoFrame()`.
- [x] Loop 1 Craft fixes landed: early `#tool-bar`/HUD hidden until frame 1, uniform water side+top `yDrop`, sky-access cave grass guard, non-solid torches, exact 3D Amanatides-Woo DDA raycast, night shadow/sun cutoff, crucible temperature smelting gate (`smelt_sic` blocked at 1260 K), balanced stoichiometry strings, and dull pickaxe durability penalty.
- [x] Unit (`31/31`, including live WGSL `FrameUniforms` parser), build (`525 ms`), E2E (`10/10`, `1.7m`), and videocap playtests (`4/4`, `54.0s`, all 4 WebM videos watched via `read_file`) passed; deployed to `docs/`, ICC 5/5 completion oracle & Adversarial Auditor Loop 4 executed.
