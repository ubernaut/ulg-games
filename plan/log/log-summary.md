# Development summary

Record concise, durable progress, decisions, and pivots that will help someone
resume the project. Do not duplicate task files, commit history, or routine chat.

Add dated entries in reverse chronological order when there is something worth
preserving.

## 2026-12-30

- Built and verified the full `ulg-games` ULG2 demo suite on `feature/ulg2-demo-games` (Arcade Hub, ULG-Quake, ULG-Craft, and ULG-Fortress with live PeerCompute/Wllama local `Qwen2.5-0.5B.Q4_K_M.gguf` dwarf AI).
- Consumed ULG2 (`aafda328`) strictly from detached worktree `/home/cos/.cache/ulg-worktrees/ulg2` and PeerCompute via leaf imports so neither upstream repo is modified.
- Fixed ULG2 FVM integration (`wallBcMask: 0x07` matching `gamma = 1.32` `cv = 896.875`, removing `aux.y` writes reserved for reactor HX cooling, trilinear jittered volumetric raymarching) and switched Playwright to `chromium_headless_shell-1248` without `--headless=new` for real Vulkan WebGPU screenshots.
- Full suite green: 12/12 unit tests, Vite build in 508 ms, and 4/4 Playwright Vulkan WebGPU E2E tests (32.6 s, zero errors).

## 2026-08-19

- Replaced the monolithic detailed development log with one log per branch
  under `plan/log/detail/` to reduce merge conflicts.

## 2026-08-18

- Added lightweight development-loop and trunk-based version-control guidance
  under `plan/workflow/`.
- Added a pre-merge gate that deploys the pull-request revision to test
  infrastructure and runs integrated tests before merging to `main`.
- Defined the full branch loop: local development, upstream rebase and smoke
  test, PR deployment and integration tests, then merge and production deploy;
  failures return to branch development.
- Added a minimal reference example so Git preserves `plan/refs/`.
- Added a root README explaining the planning framework.
- Made routine context loading progressive instead of requiring every plan file.
- Added minimal plan and task templates plus a threshold for task-file creation.
- Defined lightweight current-versus-target and pruning conventions.
- Kept detailed development logging continuous while making scans selective and
  LLM-directed rather than part of baseline context loading.
- Added `arch/diagrams/` for standalone architecture diagram sources while
  keeping simple diagrams inline and diagram creation optional.
