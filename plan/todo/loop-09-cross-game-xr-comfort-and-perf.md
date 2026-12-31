# Loop 9 — Cross-Game WebXR Comfort, Controls, Residuals & Modularity

## Outcome

Tighten frame pacing, XR comfort, stereo HUD parity, close all remaining Loop 7/8 audit residuals across Road Rash, Quake fallback, and shared WebXR, and add durable modularity justifications for the 3 upstream `three-quake` files flagged by `production-audit`.

## Acceptance checks

- [ ] Shared WebXR: clamp `ipdM <= 0.25` in `computeStereoEyePoses()` (`src/shared/ulgWebXr.js`) and `setSbsIpdM()` (`src/quake/engine/webxr.js`).
- [ ] Road Rash: anchor `local-floor` `xrRig.position.y` at ground/seat level (`pTr.y + yAir`), widen/shift Pacific ocean across full coastal track (`minTrackX = -1090.69..0`), fractional-DPR `Math.floor(fullW * 0.5) / dpr` split parity, immediate `markPlayerFinished()` inside wipeout branch, `yAir < 1.35 && !finished && !wrecked && !busted` on rival attacks, pause `sim.step` while `#rash-garage` is open + guard `#btn-garage` on `finishModal` + disable wrecked/busted buy buttons, dynamic `.em-scale-bar` gradient per visor preset (`uv`/`xray`/`radio`), lazy `anchorWorld`/`ev.fwdWorld` on `spawnEventBurst()`, flexible `minmax(0, ...)` cols in `body.rash-stereo .rash-dash`, dock/hide centered overlays in stereo, and hide `.ulg-touch-toggle` in desktop stereo.
- [ ] Quake fallback & stereo: replace `.fb-crosshair::after` with sibling `#fb-crosshair-r` at `left: 75%`, dock `.fb-status-bar` left-eye in `body.quake-stereo`, fractional-DPR split parity (`Math.floor(fullW * 0.5) / dpr`), `resetArena()` restores `attachedProps` + resets `lastXr*`, `onKeyDown` `isFormEl` guard, `fireBlast()` cooldown/ammo guard, `&& !isXRActive()` on `sbsStereo`, and hide `.ulg-touch-toggle` in desktop stereo.
- [ ] Add durable modularity justifications (keeping upstream `three-quake` behavior faithful) for `gl_rsurf.js`, `gl_model.js`, and `menu.js` flagged by ICC `production-audit`.
- [ ] Consistent VR/desktop/mobile control semantics and measured frame pacing verified across interactive videocap runs (all 4 WebMs reviewed).
- [ ] Deployed, ICC-gated, and adversarially audited.
