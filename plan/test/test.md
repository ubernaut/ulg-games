# Test strategy

Describe only project-wide verification expectations here. Put checks unique to
one task in that task's `Acceptance checks` section.

## Completion standard

- `npm test` (Node unit tests with alias loader) passes all tests.
- `npm run build` succeeds for all 4 entry points (`index.html`, `quake.html`, `voxelcraft.html`, `fortress.html`).
- `npm run test:e2e` passes all 4 headless Vulkan WebGPU Playwright specs (`hub`, `quake`, `voxelcraft`, `fortress`) with zero console errors, zero page errors, and zero uncaptured WebGPU errors.
- Captured PNG screenshots under `test-results/` are visually inspected to confirm real 3D WebGPU rendering, compositing, HUD telemetry, and physics effects.
- External repositories (`/home/cos/projects/ulg`, `/home/cos/projects/peercompute`) remain unmodified by this repo's work.

## Test levels

- **Unit tests (`tests/unit/*.test.mjs`):** 12 tests covering shared ULG2 material bank invariants, Quake BSP material mapping and cavity carving, VoxelCraft strata/mesher/cantilever collapse, and Fortress world generation, 3D A* pathfinding, and PeerCompute prompt/JSON parsing.
- **Playwright Vulkan WebGPU E2E (`tests/e2e/*.e2e.mjs`):** 4 specs (`workers: 1`) verifying WebGPU adapter probe and local GGUF Range endpoint (`hub`), destructible BSP carving and MPM/FVM/chemistry (`quake`), cantilever collapse and `Na + H2O` reaction (`voxelcraft`), and live local `Qwen2.5-0.5B.Q4_K_M.gguf` dwarf decisions plus cave-in/smelter/steam physics (`fortress`).

## Latest verified run (2026-12-30)

- `npm test`: **12/12 passed** (`383 ms`).
- `npm run build`: **passed** (`vite v8.4.6`, `508 ms`).
- `npm run test:e2e`: **4/4 passed** (`32.6 s`, `0` errors):
  - `fortress.e2e.mjs` (`13.8 s`): `status: ready`, `llmDecisionsCount: 6`, `tokensGenerated: 179`, valid JSON Overseer reply, `caveIns: 1`, `smeltedIngots: 2`, `steamEruptions: 1`, `fvm.peakTempK: 378.6 K`, `gasEvolvedKg: 0.080 kg`.
  - `hub.e2e.mjs` (`678 ms`): `webgpu: true` (`nvidia`/`blackwell`, `shaderF16: true`), `localModelAvailable: true` (`397807488` bytes).
  - `quake.e2e.mjs` (`8.5 s`): `carvedCellCount: 78`, `mpm.activeCount: 540`, `fvm.peakTempK: 418.4 K`, `gasEvolvedKg: 4.873 kg`.
  - `voxelcraft.e2e.mjs` (`8.6 s`): `minedBlocks: 6`, `collapsedBlocks: 46`, `reactionEvents: 1`, `fvm.peakTempK: 461.7 K`, `gasEvolvedKg: 0.190 kg`.

## Special environments or fixtures

- Headless Vulkan WebGPU screenshots require `chromium_headless_shell-1248` with `headless: true` and without `--headless=new` (full `chrome-linux64` with `--headless=new` rendered blank 42 KB WebGPU canvases during diagnostics).
- Local GGUF fixture served via Vite middleware from `/home/cos/.cache/peercompute-lora-native-20261111/Qwen2.5-0.5B.Q4_K_M.gguf` and Wllama WASM from `/home/cos/projects/peercompute/node_modules/@wllama/wllama/esm/wasm/wllama.wasm`.
- Quake shareware `.pak`/`.bsp` assets are gitignored under `public/quake-assets/` with Vite fallback to `/home/cos/projects/three-quake-tui/`.
