# Loop 7 — Audit Shortfalls Remediation (ULG-Quake & ULG-Rash)

## Outcome

Close every concrete control, visual, physics, audio, and WebXR shortfall logged by Loops 1–6 adversarial audits and videocap playtests across ULG-Quake and ULG-Rash.

## Acceptance checks

- [ ] All prioritized Quake and Road Rash audit items resolved with targeted regression tests:
  - Road Rash: remove extra `1/2.2` gamma lift in `EM_THERMAL_FRAG` (deep navy sky/asphalt vs hot orange engines/exhausts), raise cockpit camera slightly / lower windscreen opacity for road visibility, widen stereo `#dash-pos` column (`74px -> 90px`) to prevent `12 / 12` line wrap, add Road Rash non-black canvas luminance assertion in E2E.
  - Quake: Slipgate Arena `resetArena()` remaining fields (`yaw`, `pitch`, `weaponRecoil`, `muzzleTimer`, `fireCooldown`, `activeWeapon`, `d.flash`, decals/vfx, overlay occupancy), hide click-to-play hint during SBS stereo + subtle center eye divider, collapse/compact side HUDs during SBS stereo.
- [ ] Fresh videocap confirms visual and motion fixes with zero errors.
- [ ] Deployed, ICC-gated, and adversarially audited.
