# Loop 1 — ICC Onboarding, 10-Loop Vibe-Plan & Videocap Playtest Harness

## Outcome

`ulg-games` is onboarded into ICC with authored `.icc/` contracts, a 10-loop vibe-plan task queue under `plan/todo/`, and a real Vulkan WebGPU WebM videocap playtest harness (`npm run test:videocap`) exercised on all 4 games.

## Acceptance checks

- [x] `.icc/{agent-enforcement,architecture-model,completion-oracles}.yaml` authored and `ulg-games` onboarded & fresh in ICC (all 5 stores FRESH, enforcement hook active & stamped, `agent-session` lease verified).
- [x] All 10 loop task files exist under `plan/todo/` and `plan/todo/priority.md`, `plan/arch/stack.md`, and `plan/test/test.md` are reconciled.
- [x] `tests/playwright.videocap.config.mjs` and `tests/e2e/playtest-videocap.e2e.mjs` record finalized `.webm` playtests for Quake, VoxelCraft, Fortress, and Road Rash (`4/4`, `51.2 s`, `0` errors).
- [x] All 4 Loop 1 WebM videos watched via `read_file` and concrete shortfalls recorded in `plan/log/detail/feature--ulg2-demo-games.md`.
- [x] Loop 1 built to `docs/`, pushed to `origin/master`, verified through ICC receipts/gates, and audited by a fresh read-only adversarial subagent.
