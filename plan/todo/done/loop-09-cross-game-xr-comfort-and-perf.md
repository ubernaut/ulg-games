# Loop 9 — Cross-Game WebXR Comfort, Controls, Residuals & Modularity

## Outcome

Closed all P0/P1/P2 findings from Adversarial Auditor Loop 8, finished all remaining Loop 7/8 residuals across Road Rash, Quake fallback, and shared WebXR, added `.icc/modularity-justifications.json` for the 3 upstream `three-quake` files, and re-verified frame pacing and stereo HUD clarity across all 4 games.

## Acceptance checks

- [x] Shared: isolated Pass 5 `viewmodelDepthTex`/`viewmodelDepthView`, strict `viewport` rejection (incl. `BigInt64Array`/`BigUint64Array`/`DataView` & empty clipped rects), and `[0, 0.25]` + `null`/`''` rejection on `computeStereoEyePoses()` and `setSbsIpdM()`.
- [x] Fortress: P0 magma aquifer intake guard (`isWater && ...`), total `looseItems` cap `<= 96`, `ingotsAu` stockpile + strict smelter ore keys & workshop lookup, reachable-only `HAUL` reservation + stale cleanup, copper forge fallback, `peercomputeDwarfBrain.js` post-`dispose()` null resolution + `inFlightPromise` drain + quote-strip `}` guard, `ensureGrowBuf(NaN)` guard, `ipdM` null/empty/clamp, `BUTTON`/select `keydown` guard + `#btn-speed` text sync, top-down overflow-dropping speech bubbles, and idempotent `pagehide`/`beforeunload` cleanup.
- [x] Craft: `BUTTON` focus unlock (`isFormEl` + button `.blur()`), `triggerThermiteDemo({ preserveCrucible: true })`, `placeBlock` bedrock/occupied check before `consumeItem`, `preserveCrucible` non-solid clearance, exact integer stoichiometry (`2 Fe2O3 + 3 C -> 4 Fe`, `8 C + 9 H2O -> C8H18`, `ref_na_h2o` `outputs: []`), non-double-counted vitrified `SiO2_glass`, IPD-scaled stereo pickaxe convergence + tighter 4:3 margin + zero per-frame staging allocs, left-eye `.mine-bar`, and ellipsis `.slot-key`.
- [x] Road Rash: track-following Pacific coastal ocean ribbon (`hasOcean`), `local-floor` `xrRig.position.y`, fractional-DPR split parity, immediate wipeout finish priority (guarded against post-finish wreck/bust), airborne/post-race rival attack immunity, lazy `spawnEventBurst` anchor init, garage pause + `#btn-garage` finish guard + wrecked/busted buy lock, `prevXrMode` camera restore, dynamic `.em-scale-bar.preset-*` gradients, flexible `minmax(0, ...)` stereo dash cols, left-eye banner/hydroplane badge, and desktop-stereo `.ulg-touch-toggle` hide.
- [x] Quake fallback: sibling `#fb-crosshair-r` at `75%`, left-eye `.fb-status-bar`, desktop-stereo `.ulg-touch-toggle` hide, `!renderer.xr.isPresenting` stereo gate, fractional-DPR split parity, `ipdM === 0` preservation, `isFormEl` guard, interactive `fireBlast` cooldown (`0.35 s`), and `resetArena()` restoring `attachedProps` & `lastXr*`.
- [x] Added `.icc/modularity-justifications.json` for `gl_rsurf.js`, `gl_model.js`, and `menu.js` (keeping upstream `three-quake` behavior faithful).
- [x] Verified `42/42` unit, build `471 ms`, `10/10` E2E (`0` errors; `roadrash.e2e.mjs` garage settle fix verified), `4/4` videocap (`59.1s`, all 4 WebMs + 5 key PNGs reviewed via `read_file`).
- [x] Deployed to `docs/` & `origin/master`, ICC-gated, and queued for Adversarial Auditor Loop 9.
