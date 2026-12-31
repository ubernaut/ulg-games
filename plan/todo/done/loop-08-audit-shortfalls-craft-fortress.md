# Loop 8 — Audit Shortfalls Remediation (ULG-Craft & ULG-Fortress)

## Outcome

Closed all Craft and Fortress shortfalls logged by Loops 1–7 adversarial audits and videocap playtests across physics, metallurgy, PeerCompute Agent OS, UI ergonomics, and WebGPU stereo rendering.

## Acceptance checks

- [x] Shared: dedicated depth-cleared Pass 5 (`viewmodelMeshes`) excluded from Pass 0 shadow map and forwarded per-eye in `renderStereoFrame()`, plus strict Array/TypedArray interval-clipped `viewport`.
- [x] Craft: diagonal `26°` 5-box held 3D pickaxe with dark coal collar rendered in Pass 5 (per-eye `±0.015` convergence), collinear-up `computeViewBasis()`, dual `pickBufL`/`pickBufR` pick buffers, `placeBlock()` `consume` + anti-trap AABB, `preserveCrucible: true` thermite demo, torch `> 16` eviction cleanup, balanced `craftMetallurgy.js` equations, `playerController` `isFormEl`/`blur`/`clearKeys()`/`dispose()`, `body.craft-stereo` divider + sibling `#craft-crosshair-r` + compact unclipped 10-slot `#hotbar` + desktop-stereo `.ulg-touch-toggle` hide.
- [x] Fortress: 4-byte aligned `ensureGrowBuf`, `ipdM === 0` mono test, downward aquifer intake guard at `(12,10,18)`, `'stored'` `looseItems` cap (`<= 32`), `releaseTargetItem()` + `HAUL` `reservedBy` lock, `stokeSmelter` coal/ore & `craftAtWorkshop` real material gates, `peercomputeDwarfBrain.js` quote-strip prefix recovery & queue drain on `dispose()`, `body.fortress-stereo` divider + shrink-wrapped top-left `.fort-left` (`bottom: auto; height: auto;`) + desktop-stereo `.ulg-touch-toggle` hide, bottom-up bubble anti-pileup clamping, `blur`/`beforeunload` cleanup.
- [x] Fresh videocap & targeted E2E confirmed clean visuals, physics, PeerCompute AI, and zero console/page/WebGPU errors (`39/39` unit, `10/10` E2E, `4/4` videocap; updated Craft & Fortress SBS stereo screenshots re-verified after CSS polish).
- [x] Deployed to `docs/` & `origin/master`, ICC-gated, and queued for Adversarial Auditor Loop 8.
