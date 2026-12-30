# Detailed development log: `feature/ulg2-demo-games`

- **Branch:** `feature/ulg2-demo-games`
- **Started:** 2026-12-30

## 2026-12-30 — Bootstrap ULG2 demo games suite

### Prompt

Build three demo games using the `ulg2` branch of ULG:
1. Port `mrdoob/three-quake` to use ULG2 (real materials for everything, destructible terrain, etc.).
2. Build a ground-up Minecraft-style game using ULG2.
3. Build a 3D Dwarf Fortress clone using ULG2 for physics and local models from PeerCompute for agent AI for the dwarves.

### Response and strategy

- Created detached read-only worktree at `/home/cos/.cache/ulg-worktrees/ulg2` pointing to `ulg2` (`aafda328`) so `/home/cos/projects/ulg` (`feat/workshop-workspace`) remains untouched.
- Initialized `main` scaffold commit in `/home/cos/projects/ulg-games` and branched `feature/ulg2-demo-games`.
- Configured Vite 8 multi-page app (`index.html`, `quake.html`, `voxelcraft.html`, `fortress.html`) with COOP/COEP headers, Range-capable local GGUF serving (`/local-models/Qwen2.5-0.5B.Q4_K_M.gguf`), Quake asset serving (`/quake-assets/*`), and Wllama asset serving (`/wllama-assets/*`).
- Next: build shared ULG2 material/GPU/physics/PBR modules and Hub, then build & verify each game sequentially in headless Vulkan WebGPU Playwright.

## 2026-12-30 — Completed ULG-Quake, ULG-Craft, ULG-Fortress, and Arcade Hub

### Changes

- **Shared ULG2 layer (`57aeedb`, `c49bc27`):** `ulgMaterialLibrary.js`, `ulgGpuContext.js`, `ulgPhysicsBridge.js`, `ulgPbrGpuRenderer.js`, Arcade Hub (`index.html`, `src/hub/*`).
- **ULG-Quake (`c49bc27`):** Ported `mrdoob/three-quake` into `src/quake/engine/`, upgraded BSP/mesh materials to Gate 1–2 PBR, carved live collision cavities, hooked weapon/blast impacts into ULG2 MLS-MPM/FVM/Gate 2 chemistry, and composited live WebGPU debris and trilinear volumetric blast plumes via `ulgQuakeOverlay.js`.
- **ULG-Craft (`c49bc27`):** Built native WebGPU voxel sandbox (`voxelcraft.html`, `src/voxelcraft/*`) with real geological strata, cantilever structural collapse into MLS-MPM rubble, Stefan melting/freezing, magma quenching, wood/coal ignition, and `2 Na + 2 H2O -> 2 NaOH + H2` blasts.
- **ULG-Fortress (`3002435`):** Built 3D cutaway Dwarf Fortress clone (`fortress.html`, `src/fortress/*`) with ULG2 roof-span cave-ins, aquifer/magma breach, coal+ore smelter exceeding real `T_melt`, 7 autonomous dwarves with 3D A* pathfinding, and real local `Qwen2.5-0.5B.Q4_K_M.gguf` inference through PeerCompute leaf modules + `@wllama/wllama`.

### Key fixes

- Switched `tests/playwright.config.mjs` to `chromium_headless_shell-1248` (`headless: true`, without `--headless=new`) because `chromium-1223 --headless=new` captured blank 42 KB PNGs instead of the WebGPU swapchain.
- Changed `wallBcMask` in `src/shared/ulgPhysicsBridge.js` from `0x07 | 0x40` to `0x07` because ULG2's open-sky top ghost cell hardcodes `cv = 717.5` (`gamma = 1.4`), which cooled `eosMode === 1` (`gamma = 1.32`, `cv = 896.875`) air from `293 K` to `~241 K`.
- Removed `fc.aux.y` smoke writes in `blast_fluid` (ULG2 reserves `aux.y > 0.25/0.5` for HX cooling), added `r_mix` + ambient enthalpy conservation, capped `e_new` at `2800 K` EOS consistency, and added `forceNextFvmRead` retry tracking.
- Upgraded `FVM_VOL_WGSL` from nearest-neighbor box lookup to trilinear sampling with per-pixel jitter and domain-edge fade, eliminating rectangular slice artifacts over Quake corridors.
- Switched base `Qwen2.5-0.5B` in `peercomputeDwarfBrain.js` from `createChatCompletion` (which echoed system prompts) to few-shot raw JSON `createCompletion` with prompt-echo stripping, and widened `triggerCaveInAt` ceiling scan to `y = 12..14` so cave-ins trigger reliably even after autonomous dwarf mining.
- Added `@wllama/wllama/` and `@peercompute-root/` aliases to `tests/node-alias-loader.mjs`.

### Verification

- `npm test`: 12/12 passed (383 ms).
- `npm run build`: succeeded (`vite v8.4.6`, 508 ms).
- `npm run test:e2e`: 4/4 passed (32.6 s, zero console/page/WebGPU errors):
  - `hub.e2e.mjs` (678 ms): `webgpu: true` (`nvidia`/`blackwell`, `shaderF16: true`), local GGUF Range endpoint live (`397807488` bytes).
  - `quake.e2e.mjs` (8.5 s): `carvedCellCount: 78`, `mpm.activeCount: 540`, `fvm.peakTempK: 418.4 K`, `gasEvolvedKg: 4.873 kg`.
  - `voxelcraft.e2e.mjs` (8.6 s): `minedBlocks: 6`, `collapsedBlocks: 46`, `reactionEvents: 1`, `fvm.peakTempK: 461.7 K`, `gasEvolvedKg: 0.190 kg`.
  - `fortress.e2e.mjs` (13.8 s): `status: ready`, `llmDecisionsCount: 6`, `tokensGenerated: 179`, valid JSON Overseer reply, `caveIns: 1`, `smeltedIngots: 2`, `steamEruptions: 1`, `fvm.peakTempK: 378.6 K`, `gasEvolvedKg: 0.080 kg`.
- Visual inspection of `hub-01.png`, `quake-01..03.png`, `voxelcraft-01..03.png`, and `fortress-01..03.png` passed.
- Attribution grep clean; `journalctl -k` clean of GPU Xid/OOM/NVRM errors; `/home/cos/projects/ulg` and `/home/cos/projects/peercompute` untouched by this work.
