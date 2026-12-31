# Loop 5 — ULG-Fortress WebXR Tabletop Diorama

## Outcome

ULG-Fortress renders as a stereoscopic 3D tabletop diorama in WebXR / SBS stereo with thumbstick orbit/pan, Z-slice stepping via controller buttons, and live dwarf conversation + physics inspection.

## Acceptance checks

- [ ] `fortress.html` / `src/fortress/main.js` integrate `createUlgWebXrManager` and `renderStereoFrame()`.
- [ ] Stereoscopic cutaway Z-slice, cave-in, and PeerCompute Local LLM verified in E2E and videocap.
- [ ] Deployed, ICC-gated, and adversarially audited.
