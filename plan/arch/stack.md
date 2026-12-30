# Application stack

Record chosen technologies and the reason for choices that are not obvious.
Do not fill this file speculatively.

## Core runtime

- **Bundler / dev server:** Vite `8.4.6` multi-page app (`index.html`, `quake.html`, `voxelcraft.html`, `fortress.html`) with COOP/COEP headers and Range-capable static asset middleware for local GGUF models, Quake `.pak`/`.bsp` maps, and Wllama WASM.
- **Physics & materials:** ULG2 branch (`aafda328`) consumed read-only from detached git worktree `/home/cos/.cache/ulg-worktrees/ulg2` via Vite/Node ESM aliases (`@ulg`, `@ulg-core`, `@ulg-view`, `@ulg-gpu-abi`), using:
  - `workshopMaterialPhysics.js` and `materialPbrOpticsBridge.js` (strict Gate 1–2 material properties)
  - `createSpatialWorldGpu` (`eosMode: 1`, `wallBcMask: 0x07` to match `gamma = 1.32` `cv`)
  - `createUnifiedMlsMpmContinuumOperator`
  - `createCompressibleMultiphaseFvmOperator`
  - `createGate2ChemistryOperator`
  - `ULG_MATERIAL_PBR_WGSL`
- **Quake renderer:** Three.js `0.184.0` WebGL/PBR scene paired with a transparent premultiplied WebGPU overlay (`src/quake/ulgQuakeOverlay.js`) rendering live MPM debris and trilinear volumetric FVM fire/smoke plumes over destructible BSP corridors.
- **VoxelCraft & Fortress renderers:** Native WebGPU PBR voxel renderer (`src/shared/ulgPbrGpuRenderer.js`) with sky dome, AO, Kirchhoff blackbody glow, stress/thermal heatmaps, translucent liquids/glass, zero-readback MPM particles, and trilinear jittered FVM raymarching.
- **Local agent AI (ULG-Fortress):** PeerCompute leaf modules (`@peercompute/agents/AgentRecordStore.js`, `WorldKnowledgeStore.js`, `ggufModelCatalog.js`, `modelCatalog.js`) plus `@wllama/wllama` v3.8.1 running `/local-models/Qwen2.5-0.5B.Q4_K_M.gguf` (379 MB) via HTTP Range requests, using few-shot raw JSON completion for base `Qwen2.5-0.5B`. Leaf imports avoid pulling native `sharp` bindings from `@peercompute/inference.js` into Vite builds.
- **Testing:** Node built-in test runner (`node --test`) with `tests/node-alias-loader.mjs`, and Playwright `1.60.0` (`workers: 1`) targeting `chromium_headless_shell-1248` with Vulkan WebGPU (`--enable-unsafe-webgpu --use-angle=vulkan --enable-features=Vulkan,UseSkiaRenderer --disable-gpu-sandbox`, no `--headless=new` so WebGPU swapchains present cleanly in screenshots).
