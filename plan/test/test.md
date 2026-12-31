# Test strategy

Describe only project-wide verification expectations here. Put checks unique to
one task in that task's `Acceptance checks` section.

## Completion standard

- `npm test` (Node unit tests with alias loader) passes all tests (22+ across shared, Quake, Craft, Fortress, Road Rash, and WebXR).
- `npm run build` succeeds for all 5 entry points (`index.html`, `quake.html`, `voxelcraft.html`, `fortress.html`, `roadrash.html`).
- `npm run test:e2e` passes all 6 headless Vulkan WebGPU Playwright specs (`hub`, `quake`, `quake-fallback`, `voxelcraft`, `fortress`, `roadrash`) with zero console errors, zero page errors, and zero uncaptured WebGPU errors.
- `npm run test:videocap` records finalized interactive `.webm` playtests into `test-results/videos/` for all 4 games; videos are visually reviewed via `read_file` (`VideoOptions`) every loop to identify motion, control, HUD, physics, and XR shortfalls.
- ICC executable verification gates (`architecture-verify`, `test-execution-oracle`, `completion-oracle --target ulg-games-suite`, `production-audit`, `guard-diff`, `gate-semantics-audit`, `find-stubbed-prod-paths`) and a read-only adversarial subagent audit run after each loop deploy.
- External repositories (`/home/cos/projects/ulg`, `/home/cos/projects/peercompute`) and user-owned `plan/plan.md` remain unmodified.

## Latest baseline run (2026-12-31, Loop 10 — Final Certification)

- `npm test`: **44/44 passed** (`1111 ms` / `710 ms`, adds Pacific elevation/ocean-plane/turn-radius/wipeout-clear invariants, strict `typeof === 'number'` `computeStereoEyePoses` rejection, `validateRenderViewport` + Pass 5 `viewmodelDepthView` contract, and `ingotsAu` forge/prompt assertions).
- `npm run build`: **passed** (`vite v8.4.6`, `580 ms`).
- `npm run test:e2e`: **10/10 passed** (`1.9m`, `0` errors across Hub, Quake, Quake Fallback, Craft, Fortress, and Road Rash).
- `npm run test:videocap`: **4/4 passed** (`58.6s`, `0` errors; Road Rash re-verified `1/1` in `13.4s` after Sierra `groundMat` `FrontSide` fix; all 4 final WebMs + 5 stereo/highway PNGs visually reviewed via `read_file`).

## Special environments or fixtures

- Headless Vulkan WebGPU screenshots and WebM videos require `chromium_headless_shell-1248` with `headless: true` and without `--headless=new`.
- Local GGUF fixtures served via Vite middleware from `/home/cos/.cache/peercompute-lora-native-20261111/` and Wllama WASM from `/home/cos/projects/peercompute/node_modules/@wllama/wllama/esm/wasm/wllama.wasm`.
- Quake shareware `.pak`/`.bsp` assets are gitignored under `public/quake-assets/` with Vite fallback and CORS auto-fetch on GH Pages.
