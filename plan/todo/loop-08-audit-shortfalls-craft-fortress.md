# Loop 8 — Audit Shortfalls Remediation (ULG-Craft & ULG-Fortress)

## Outcome

Close every concrete shortfall logged by Loops 1–7 adversarial audits and videocap playtests across ULG-Craft and ULG-Fortress (physics, UI ergonomics, PeerCompute Agent OS, and XR).

## Acceptance checks

- [ ] All prioritized Craft and Fortress audit items resolved with targeted regression tests:
  - Craft: render held 3D pickaxe in dedicated depth-cleared viewmodel pass (excluded from shadow map) with diagonal cant/contrast, clear bottom HUD, per-eye stereo offset or ~0.75 m convergence, collinear-up zenith/nadir fallback, torch 16-light eviction cleanup, and `craftMetallurgy.js` equation/input parity (`smelt_iron`, `refine_fuel`).
  - Fortress: `HAUL` target item reservation + stop re-appending `'stored'` items indefinitely to `world.looseItems`, gate `stokeSmelter` on `coal`/ores & `craftAtWorkshop` on real inputs (`brewery`/`forge` `matKey`), check `craftAtWorkshop` return value before granting mood/log, 4-byte align `ensureGrowBuf`, allow `ipdM = 0` mono test, strip leading `"` in `peercomputeDwarfBrain.js` JSON prefix recovery, resolve pending `queue` promises on `dispose()`, guard downward aquifer flow at `(12,10,18)`, and bottom-up re-sort/clamp speech bubbles so huddled bottom rows never collide.
- [ ] Fresh videocap confirms visual, physics, and PeerCompute AI fixes with zero errors.
- [ ] Deployed, ICC-gated, and adversarially audited.
