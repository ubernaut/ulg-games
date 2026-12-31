# Application stack

Record chosen technologies and the reason for choices that are not obvious.
Do not fill this file speculatively.

## Core runtime

- **Bundler / dev server:** Vite `8.4.6` multi-page app (`index.html`, `quake.html`, `voxelcraft.html`, `fortress.html`, `roadrash.html`) with `base: './'`, COOP/COEP headers, Tailscale hostnames allowed, and Range-capable static asset middleware for local GGUF models (`Qwen2.5-0.5B.Q4_K_M.gguf`, `gemma-4-12B-it-uncensored-Q4_K_M.gguf`), Quake `.pak`/`.bsp` maps, and Wllama WASM.
- **GitHub Pages output:** `npm run build:pages` emits directly to `docs/` (no `.pak` or `maps/`, includes `docs/wllama-assets/esm/wasm/wllama.wasm` and `docs/.nojekyll`).
- **Physics & materials (ULG2):** ULG2 branch (`aafda328`) consumed read-only from detached git worktree `/home/cos/.cache/ulg-worktrees/ulg2` via Vite/Node ESM aliases (`@ulg`, `@ulg-core`, `@ulg-view`, `@ulg-gpu-abi`):
  - `workshopMaterialPhysics.js`, `materialPbrOpticsBridge.js`, `reactionCandidates.js`, `deriveCombustionEnthalpyJKg`
  - Canonical `createUnifiedLawGraph` scheduler (`game-solid-world-coupling` -> `unified-mlsmpm-continuum` -> `unified-compressible-multiphase-fvm` -> `unified-gate2-chemistry`)
  - `SpatialWorldGpu` (`eosMode: 1`, `wallBcMask: 0x07` matching `gamma = 1.32` `cv`), `sync_solid_to_fvm` sub-stencil porosity coupling, and 16-probe `sample_fvm_probes` GPU telemetry
- **Shared native WebGPU PBR renderer (`src/shared/ulgPbrGpuRenderer.js`):** GGX prefiltered latlong IBL (`buildGgxPrefilteredLatlongMips`), `2048x2048` 3x3 PCF directional soft shadow map, triplanar procedural surface detail, instanced 3D faceted cleavage debris shards (`createFacetedShardGeometry`), Beer-Lambert screen-space refraction (`ULG_NATIVE_REFRACTION_TRANSPORT_WGSL`), trilinear jittered billowy 3D-noise FVM raymarching, and full ULG2 EM-spectrum visor (`buildEmSensorWgsl`).
- **Quake (`src/quake/*`):** Three.js `0.184.0` scene (auto-fetches CORS-enabled shareware `pak0.pak` on GH Pages with CacheStorage caching, plus standalone Gothic Slipgate Arena v2 fallback when `?fallback=1`) paired with transparent WebGPU overlay (`src/quake/ulgQuakeOverlay.js`), Sobel-normal BSP/alias PBR, persistent scorch/fracture decals, pooled explosion/steam VFX, dynamic monster/explobox FVM coupling, flashlight (`F`), and Beer-Lambert fluid tint.
- **VoxelCraft (`src/voxelcraft/*`):** Ground-up native WebGPU `96x48x96` multi-biome voxel sandbox with 26 ULG2 materials, vitrified `SiO2` glass, granular falling sand gravity, hold-to-mine two-stage cracks, dark target outline, tool durability bar, cellular fluid/magma flow and heat diffusion, starter refractory `Al2O3`/`MgO` blast furnace with crucible gauge & embers, `craftMetallurgy.js`, procedural material audio (`craftAudio.js`), day/night solar cycle, and EM visor.
- **ULG-Fortress (`src/fortress/*`):** Ground-up native WebGPU `44x24x44` multi-Z dwarf fortress with 6 detailed workshops, stairwell shaft, iron floodgates and aquifer sluice, hydrostatic fluid flow, closed-loop industry stockpiles (`ore -> ingots -> arms / ale`), articulated 3D dwarves carrying tools/blocks with E/T/M needs bars and speech bubbles, Shift+Drag box designation, and EM visor.
- **ULG-Rash (`src/roadrash/*`):** Faithful 3D Road Rash combat motorcycle racer with 3 sweeping 4.5 km spline highways (`pacific`, `sierra`, `redwood`), wet `H2O` puddles & hydroplane tire spray, highway mini-radar & proximity tags, 11 named rivals with traffic lane-splitting, `Fist`/`Club`/`Chain`/`Crowbar` combat & weapon stealing, motor cop pursuit, procedural Web Audio synth (`roadAudio.js`), spoked bikes/billboards/finish modal, garage upgrades, and sliding-frame WebGPU MLS-MPM/FVM overlay.
- **Local Agent OS (PeerCompute):** Leaf module imports (`AgentRecordStore`, `WorldMemoryStore`, `WorldGoalStore`, `WorldGoalPlan`, `WorldStandingGoalStore`, `WorldKnowledgeStore`, `ResidentProfile`, `GGUF_MODEL_CATALOG`, `MODEL_CATALOG`) avoiding `@peercompute/inference.js` barrel (`sharp` native dep), paired with `@wllama/wllama` running local GGUF (`Qwen2.5-0.5B Q4_K_M` default, optional `gemma-4-12B-it-uncensored Q4_K_M`, HF `qwen3-0.6b-abliterated` GH Pages fallback).
- **Control Plane (ICC):** Registered as `ulg-games` with `.icc/{agent-enforcement,architecture-model,completion-oracles}.yaml`, durable task `ulg-games-xr-10loop`, enforced `agent-session` leases, `test-execution-oracle` receipts, and adversarial audits (`production-audit`, `guard-diff`, `gate-semantics-audit`, `find-stubbed-prod-paths`).
- **Testing & Videocap:** Node built-in test runner (`node --test`) with `tests/node-alias-loader.mjs`, Playwright `1.60.0` (`workers: 1`) targeting `chromium_headless_shell-1248` with Vulkan WebGPU (`tests/playwright.config.mjs`), plus real interactive WebM playtest recording (`npm run test:videocap`, `tests/playwright.videocap.config.mjs`).

## Current state (WebXR)

WebXR support is not yet implemented in `src/shared/`, Hub, or the four demo games.

## Target state (WebXR)

Shared `src/shared/ulgWebXr.js` (`navigator.xr` `immersive-vr` + `local-floor` + `XRGPUBinding` + `stereo-preview` SBS fallback + 6DoF input polling with comfort snap-turn) paired with true multi-eye `renderStereoFrame()` in `src/shared/ulgPbrGpuRenderer.js`, integrated into Hub and all four games (`ULG-Quake` + Slipgate Arena, `ULG-Craft`, `ULG-Fortress`, `ULG-Rash`) and verified across Loops 2–10.
