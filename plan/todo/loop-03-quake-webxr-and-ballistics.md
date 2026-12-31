# Loop 3 — ULG-Quake WebXR & Ballistics Polish

## Outcome

ULG-Quake (both full `pak0.pak` engine and Slipgate Arena fallback) supports immersive WebXR / SBS stereo preview with comfort snap-turn, controller fire/jump/weapon-cycle, plus muzzle-flash dynamic lights and ballistic ricochet spark streaks.

## Acceptance checks

- [ ] Full Quake & Slipgate Arena integrate `createUlgWebXrManager` and synchronized SBS stereo WebGPU overlay.
- [ ] Muzzle-flash dynamic PointLight and steel/copper ricochet spark streaks wired via `cl_tent.js` / `ulgQuakeVfx.js`.
- [ ] Videocap playtest verifies interactive movement, firing, explosions, and `?xr=stereo` mode.
- [ ] Deployed, ICC-gated, and adversarially audited.
