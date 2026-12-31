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


## 2026-12-30 — Loop 1: ICC onboarding, 10-loop vibe-plan & WebM videocap baseline

### Actions

- Authored `.icc/{agent-enforcement,architecture-model,completion-oracles}.yaml` and onboarded `ulg-games` into ICC (`index`, `memory`, `graph_store`, `search_store`, `substrate`, and git history all FRESH).
- Populated `plan/todo/loop-01..10`, updated `plan/todo/priority.md`, `plan/arch/stack.md`, and `plan/test/test.md` (without touching `plan/plan.md`).
- Added `npm run test:videocap` (`tests/playwright.videocap.config.mjs` + `tests/e2e/playtest-videocap.e2e.mjs`) recording real interactive 720p WebM playtests across all 4 games (`4/4` passed in `51.2 s`, `0` errors).

### Loop 1 Videocap Shortfalls (observed directly via `read_file` VideoOptions)

- **ULG-Quake (`quake-loop.webm`, 4.3 MB):**
  - Q1: Spawned props sit directly in front of player blocking path; `triggerTestBlast()` carved walls behind/beside props (`Props: 0 blown`).
  - Q2: `#ulg-hud` and `#mat-scanner` flash over black background for ~0.5 s before the BSP level renders.
  - Q3: Missing muzzle-flash dynamic light and ballistic steel/copper ricochet spark streaks.
  - Q4: Missing WebXR / SBS stereo mode.
- **ULG-Craft (`voxelcraft-loop.webm`, 3.3 MB):**
  - C1: `Visor: IR` washes terrain into flat olive-yellow lacking crisp cool-indigo/hot-radiative contrast (`00:07`).
  - C2: `#tool-bar` shows `Pick: Cu 100%` over black screen before chunk meshes upload (`00:00`).
  - C3: Missing WebXR / SBS stereo mode (`renderStereoFrame()`).
- **ULG-Fortress (`fortress-loop.webm`, 5.9 MB):**
  - F1: `Visor: IR` washes stone into flat cyan-grey without incandescent hot-spot pop on 2170 K cave-in/forge (`00:13`).
  - F2: Overlapping speech bubbles when dwarves huddle in the Great Hall (`00:08`–`00:10`).
  - F3: Missing WebXR tabletop diorama stereo mode.
- **ULG-Rash (`roadrash-loop.webm`, 2.2 MB):**
  - R1: Telemetry after `selectTrack('sierra')` still displays stale `MPM: 182 pts (182 molten)` from previous track wipeout (`00:07`–`00:10`).
  - R2: `Visor: IR` turns Sierra sky and desert into flat pale blue-grey without crisp exhaust/engine thermal separation (`00:08`–`00:10`).
  - R3: Starts dead last (`POS 12 / 12`) without a staggered grid/countdown; missing WebXR handlebar-cockpit stereo mode.

### Loop 1 Adversarial Audit Summary (read-only research subagent)

- Flagged 17 concrete P0/P1/P2 issues across shared engine and all 4 games, mapped into Loops 2–8:
  - Shared/Hub/RoadOverlay (fixed in Loop 2): `clearParticles()` stale async readbacks, fabricated `h2_add`, silent `lawGraph.executeStep` catch, Hub probe `GPUDevice` leak, `index.html` `20 -> 26` copy, `roadOverlay.js` `anchorWorld` reset.
  - Quake (Loop 3): `XR_SCALE = 30` vs `37.5`, narrow corridor blocking props + missing `inspectPropsRay`, centroid `findNearestSurface`, decal orientation, early loading flash, `explobox` re-detonation, `clearProps` GPU leaks, fallback brick collision/damage/disposal.
  - Craft (Loop 4), Fortress (Loop 5), Road Rash (Loop 6) queued in subsequent loops.

## 2026-12-30 — Loop 2: Shared WebXR Manager, Stereo WebGPU Renderer & LWIR Ironbow Fix

### Changes

- **Shared WebXR (`src/shared/ulgWebXr.js`, `tests/unit/ulgWebXr.test.mjs`):** Implemented IPD stereo pose math (`DEFAULT_IPD_M = 0.064`), `probeSupport()`, `enterImmersiveVr()` (`local-floor`, `XRGPUBinding`, `stereo-preview` SBS fallback), deadzone `0.18` + `30°` snap-turn hysteresis, `injectVirtualInput()`, and `mountVrButton()`.
- **Multi-Eye WebGPU PBR (`src/shared/ulgPbrGpuRenderer.js`):** Upgraded `frameBuf` to 2-slot `EYE_UNIFORM_STRIDE = 768` B dynamic offsets (`minBindingSize: 656`) with `eye_rect` clamp across all 5 bind group layouts, added `viewport`/`clearTarget`/`updateShadows`/`uniformSlot` + `renderStereoFrame()`, capped MPM shard `drawIndexed` to `activeEstimate`, and replaced per-temperature Wien-peak inversion with monotonic `ulg_lwir_ironbow` thermal ramp across SKY/SOLID/TRANSLUCENT/MPM/FVM shaders.
- **Physics Bridge & Hub (`src/shared/ulgPhysicsBridge.js`, `src/hub/hub.js`, `index.html`, `src/roadrash/roadOverlay.js`, `.gitignore`):** Added `resetEpoch` and full state reset inside `clearParticles()`, removed unconditional fabricated `h2_add`, surfaced `lawGraph.executeStep` failures via `lastError`, destroyed Hub probe `GPUDevice`, exposed live `state.webxr` + WebXR badge on Hub, updated copy `20 -> 26`, reset `anchorWorld` on `roadOverlay.reset()`, and gitignored `.icc/runtime-traces-oracle-view/`.

### Verification

- `npm test`: **24/24 passed** (`945 ms`).
- `npm run build`: **passed** (`560 ms`).
- `npm run test:e2e`: **10/10 passed** (`1.7m`, `0` errors; Hub confirmed `webxr.recommendedMode: "stereo-preview"`).
- `npm run test:videocap`: **4/4 passed** (`50.6s`, `0` errors). All 4 Loop 2 WebM videos watched via `read_file` (`VideoOptions`):
  - `voxelcraft-loop.webm` (`00:07`): LWIR Ironbow fix confirmed — crisp deep indigo/violet rock and water with bright molten/torch hot spots; `#tool-bar` early flash at `00:00` queued for Loop 4.
  - `fortress-loop.webm` (`00:13`): LWIR Ironbow fix confirmed — crisp indigo cutaway stone with glowing orange/pink `2170 K` hearth/cave-in hot spots; speech bubble overlap (`00:06–00:11`) and truncated JSON reply queued for Loop 5.
  - `roadrash-loop.webm` (`00:07`): Track-swap reset confirmed (`MPM: 0 pts (0 molten)`); stale `POS 8 / 12` flash (`00:00`) and CSS-filtered IR visor (`00:08–00:10`) queued for Loop 6.
  - `quake-loop.webm`: Corridor props/blast (`Props: 0 blown`), loading flash (`00:00–00:01`), CSS IR filter, muzzle flash & ricochet sparks queued for Loop 3.

### Loop 2 Adversarial Audit Summary (`db895ab`, read-only research subagent)

- Caught **3 P0 bugs** and **9 P1 bugs** in Loop 2 shared code (all fixed immediately in Loop 3):
  - P0 #1: `eye_rect` written at float offset `160..163` instead of `148..151`, pinning Beer-Lambert refraction & FVM depth occlusion to `(0, 0)`.
  - P0 #2: `renderStereoFrame()` viewport validation hazard when `width < 2`.
  - P0 #3: `enterImmersiveVr()` lacked in-flight lock / `sessionEpoch` / `disposed` guard and leaked `nextSession` on setup failure.
  - P1 #4–#12: `ulg_lwir_ironbow` jump at `384.5 K`, `ulg_is_ir_visor` hijacking `jwst`, stereo `shadowCenter` divergence, `roadOverlay` slide wipe regression (caught by `ulg-e2e`!), `chemOp.resetStats()`, `probeReadBuf.unmap()`, `await isSessionSupported` user-activation loss, zenith/nadir IPD collapse, and `pollInput()` multi-source overwrite.

## 2026-12-30 — Loop 3: Loop 2 P0/P1 Fixes & ULG-Quake WebXR/SBS Stereo + Ballistics

### Changes

- **Shared Engine P0/P1 Remediation (`ulgPbrGpuRenderer.js`, `ulgWebXr.js`, `ulgPhysicsBridge.js`, `roadOverlay.js`, `ulgGpuContext.js`, `hub.js`):** Fixed `FRAME_UNIFORM_FLOATS = 152` (`608` B) & `eye_rect` offset `148`, clamped stereo viewports + `width < 2` fallback + `disposed` guard, continuous C0 `ulg_lwir_ironbow`, narrowed `ulg_is_ir_visor`, shared stereo midpoint `shadowCenter`, epoch-locked `enterImmersiveVr()` preserving user activation, orthogonal zenith/nadir `computeStereoEyePoses()`, largest-axis multi-source `pollInput()`, `clearParticles({ preserveTelemetry })` + `chemOp.resetStats()` + `probeReadBuf.unmap()`, and Hub `xr.dispose()` + silent destroyed-device log.
- **ULG-Quake WebXR & Ballistics (`engine/webxr.js`, `engine/gl_rmain.js`, `ulgQuakeOverlay.js`, `ulgQuakeVfx.js`, `ulgQuakeDestruction.js`, `engine/cl_tent.js`, `ulgQuakeProps.js`, `quake.html`, `main.js`, `ulgQuakeFallbackArena.js`):** Unified `XR_SCALE = 37.5`, added true SBS stereo rendering in both Three-Quake (`_sbsTempCam` preserving `matrixAutoUpdate = false`) & Slipgate Arena + synchronized `renderStereoFrame()` overlay, wired `createUlgWebXrManager` + `#btn-vr`, added pooled `PointLight` muzzle flash & stretched ricochet spark streaks, flanking props + `inspectPropsRay`, AABB-clamped `findNearestSurface`, `viewerPosQ` decal normal orientation, delayed HUD reveal, `detonatedExploboxes` guard, `clearProps()` GPU disposal, and fallback brick collision / lava+drone hazard damage / manager disposal.
- **Tests:** Added 5 new unit tests (`29/29`), Quake SBS stereo E2E check, and Quake SBS stereo videocap segment.

### Verification

- `npm test`: **29/29 passed** (`678 ms`).
- `npm run build`: **passed** (`469 ms`).
- `npm run test:e2e`: **10/10 passed** (`1.8m`, `0` errors; Road Rash `totalSpawned > 0` restored, Quake SBS stereo passed).
- `npm run test:videocap`: **4/4 passed** (`53.0s`, `0` errors). All 4 Loop 3 WebM videos watched via `read_file`:
  - `quake-loop.webm`: Clean loading screen (`00:00–00:01`, zero early HUD flash), flanking props with blazing explosion on fuel drum (`00:05`, `Props: 1 blown`, `430 K · 134 kPa`), cyan Thunderbolt discharge (`00:06`), cool-indigo LWIR Thermal IR (`00:07`), and clean aligned side-by-side stereo WebXR (`00:08–00:09`) with viewmodel & props intact in both eyes.
  - `voxelcraft-loop.webm`: Fixing `eye_rect` restored crystal-clear Beer-Lambert water refraction & FVM occlusion (`00:06–00:10`). Queued `#tool-bar` early flash (`00:00`) for Loop 4.
  - `fortress-loop.webm`: Continuous C0 `ulg_lwir_ironbow` pops `2241 K` cave-in/forge cleanly (`00:13`). Queued speech bubble overlap (`00:08–00:11`) for Loop 5.
  - `roadrash-loop.webm`: Telemetry intact (`MPM: 56 pts (18 molten)`, `427 K`) + clean Sierra swap reset (`00:07`). Queued stale `POS 8 / 12` flash (`00:00–00:01`) and CSS IR visor (`00:08–00:10`) for Loop 6.

### Loop 3 Adversarial Audit Summary (`11ffdf7`, read-only research subagent)

- Verified Loop 2's P0 fixes (`FrameUniforms` 608 B / `eye_rect` 148, `ulg_is_ir_visor`, `stereoShadowCenter`, `hub` dispose, `probeReadBuf.unmap`) CLEAN; caught 1 new P0 & 9 P1 findings (all resolved in Loop 4):
  - P0 #1: `XR_Init(scene)` never called in full Quake (`isXRActive()` stayed `false` on real HMD sessions).
  - P1 #1–#9: `preserveTelemetry` JS/GPU drift & stale `pendingBlasts`, `exit()`+re-enter `enteringPromise` race, `detonatedExploboxes` bare index reuse, fatal `#loading` lock, SBS `halfAspect` clamp & `cssHalfW` floor & custom `ipdM`, `detonateProp()` disposal leak, fallback bulkhead gap/brick restore/armor/dispose, `TE_EXPLOSION` double muzzle flash + missing `viewerPosQ`, full Quake XR `moveX/moveY/jump` + fallback `buttonB`, and double `KeyV` in fallback.

## 2026-12-30 — Loop 4: Loop 3 P0/P1 Fixes, 5/5 Oracle Config & ULG-Craft WebXR + Survival Polish

### Changes

- **ICC Oracle Config (`.icc/completion-oracles.yaml`):** Updated `unit` and `e2e` severity from unsupported `critical` to `high` so all 5 criteria load cleanly.
- **Shared & Quake P0/P1 Fixes (`ulgPhysicsBridge.js`, `ulgWebXr.js`, `ulgPbrGpuRenderer.js`, `quake/engine/{webxr,gl_rmain,cl_tent}.js`, `quake/{main,ulgQuakeOverlay,ulgQuakeVfx,ulgQuakeProps,ulgQuakeFallbackArena}.js`):** Wired `XR_Init(scene)` + HMD overlay suppression, `setSbsIpdM`, `liveParticleCount` + `probeEpoch` + clearing `pendingBlasts` on slide recenter, `enteringPromise` clear in `exit()`, NaN/floor viewport guards + nulling bind groups, `WeakSet` explobox tracking, fatal `revealHud()` + 8 s fallback timer, `viewerPosQ` on all `cl_tent.js` / fallback impacts, `disposeObject3D` in `detonateProp`, fallback closed-seam collision with sliding/armor absorption/`resetArena`/full disposal, removed double `KeyV`, and added full Quake XR `moveX/moveY/jump`.
- **ULG-Craft WebXR & Loop 1 Fixes (`voxelcraft.html`, `src/voxelcraft/{main,voxelRenderer,chunkMesher,voxelWorld,craftMetallurgy,ulgCraftPhysics}.js`):** Integrated `createUlgWebXrManager` + `#btn-vr` + 6DoF input + native WebGPU `renderStereoFrame()`, hid HUD until frame 1, applied uniform water side+top `-0.14` `yDrop`, added `hasSkyAccess` cave grass guard, made torches non-solid with `syncCellOccupancy`, replaced `0.08` march with exact 3D Amanatides-Woo DDA raycast, disabled direct sun shadows at night, raised starter furnace hearth to `1260 K` with crucible temperature gate on `smeltRecipe()`, balanced stoichiometry strings, and added dull pickaxe penalty below `25%` durability.
- **Tests:** Live WGSL `FrameUniforms` parser + `exit()`/re-enter test (`ulgWebXr.test.mjs`), Craft Loop 4 unit suite (`ulgCraftPhysics.test.mjs`), Craft crucible gate & SBS stereo E2E + videocap segment.

### Verification

- `npm test`: **31/31 passed** (`1039 ms`).
- `npm run build`: **passed** (`525 ms`).
- `npm run test:e2e`: **10/10 passed** (`1.7m`, `0` errors).
- `npm run test:videocap`: **4/4 passed** (`54.0s`, `0` errors). All 4 Loop 4 WebM videos watched via `read_file`:
  - `voxelcraft-loop.webm`: Zero early `#tool-bar` flash (`00:00`), Crucible `1260 K` / balanced equations (`00:03`), uniform water edges (`00:06–00:07`), and clean aligned native WebGPU SBS stereo (`00:08–00:09`). Noted held pickaxe viewmodel not visible at `oz = 0.46` (queued for Loop 8).
  - `quake-loop.webm`: Clean loading (`00:00–00:01`), drum detonation (`Props: 1 blown`, `422 K · 139 kPa`), IR (`00:07`), and crisp SBS stereo (`00:08`).
  - `fortress-loop.webm`: Deep indigo stone + blazing `2243 K` hot-spots (`00:13`); speech bubble overlap (`00:08–00:12`) queued for Loop 5.
  - `roadrash-loop.webm`: `MPM: 96 pts (90 molten)`, `479 K`, clean Sierra reset (`00:07`); stale `POS 8 / 12` flash & CSS IR queued for Loop 6.

### Loop 4 Adversarial Audit Summary (`6b11ca0`, read-only research subagent)

- Caught **3 P0 bugs** and **10 P1 bugs** across Loop 4 changes (all fixed in Loop 5):
  - P0 #1: `src/quake/engine/webxr.js` called `_offerSession()` and attached duplicate listeners across re-init.
  - P0 #2: `src/shared/ulgWebXr.js` lacked re-checks and `session === nextSession` guards across `await setSession()` / `requestReferenceSpace()`, allowing cancelled attempts to clobber newer live sessions.
  - P0 #3: `src/voxelcraft/main.js` passed wrong `stereoActive` flag when rendering SBS stereo preview.
  - P1 #1–#10: Craft sticky XR move (`hadXrMove`), `ulgPbrGpuRenderer` `sun_elev` smoothstep / `transparentCanvas` lens-clip decoupling / `??` `activeEstimate` / NaN guard, Craft aspect-scaled pickaxe offset, frozen ice height drop, `smelt_iron`/`smelt_sic`/`refine_fuel` stoichiometry & furnace cold-button gate, Quake virtual XR movement through `in_web.js` BSP collision, Slipgate Arena `resetArena()` full restore, and Craft bedrock torch guard + `torches[]` prune + occupancy exclusion.

## 2026-12-30 — Loop 5: Loop 4 P0/P1 Fixes & ULG-Fortress WebXR Tabletop Diorama

### Changes

- **Shared, Quake & Craft P0/P1 Remediation (`ulgWebXr.js`, `ulgPbrGpuRenderer.js`, `quake/engine/{webxr,in_web,gl_rmain,cl_tent}.js`, `quake/{main,ulgQuakeFallbackArena}.js`, `voxelcraft/{main,voxelRenderer,chunkMesher,voxelWorld,ulgCraftPhysics,craftMetallurgy}.js`):** Added `WeakSet`-idempotent `safeEndSession()` + `myEpoch`/`session === nextSession` guards, decoupled `transparentCanvas` lens clip (`uniformF32[81]`) + `sun_elev` smoothstep + `??` `activeEstimate` + NaN viewport check, removed `_offerSession()` + duplicate XR listeners, routed stereo-preview XR movement via `in_web.js` BSP collision, added `cssW >= 2` guards & `TE_EXPLOSION2` `viewerPosQ`, restored `resetArena()` state in Slipgate Arena, fixed duplicate `fTemp` declaration + `hadXrMove` + cold recipe disable + `stereoActive` check in Craft, aspect-scaled pickaxe `ox`, preserved frozen ice height, fixed `smelt_iron`/`smelt_sic`/`refine_fuel`, and guarded/pruned Craft torches + excluded them from occupancy.
- **ULG-Fortress WebXR Diorama & Loop 1 Fixes (`fortress.html`, `src/fortress/{fortressRenderer,main,fortressWorld,fortressDwarves,ulgFortressPhysics,peercomputeDwarfBrain}.js`):** Integrated `createUlgWebXrManager` + `#btn-vr` + diorama SBS `renderStereoFrame()` (`dioramaIpd = Math.max(0.28, ipdM * 8.5)`), pan/snap-turn/Z-slice/floodgate/visor XR controls, grow-only reusable GPU buffers (`ensureGrowBuf`), uniform water `-0.14` `yDrop`, conserved lateral water spread (aquifer intake `(34, 12, 20)` only), `HAUL` stored-item filter, `syncCell` single-tile mining, stockpile-gated smelting/crafting (`!force`), `pickVoxelOnSlice(..., state.activeZ)`, clamped camera pan, vertical speech bubble stacking (hidden in stereo preview), JSON prefix recovery (`'{"action":"'`), and `drainTimer` cleanup.
- **Tests:** Added post-`setSession` abort race test (`ulgWebXr.test.mjs`), frozen-ice & torch-prune & stoichiometry checks (`ulgCraftPhysics.test.mjs`), isolated-pocket water conservation test (`ulgFortressPhysicsAndBrain.test.mjs`), Fortress SBS stereo E2E (`fortress-05-sbs-stereo.png`), and Fortress stereo videocap segment.

### Verification

- `npm test`: **33/33 passed** (`688 ms`).
- `npm run build`: **passed** (`462 ms`).
- `npm run test:e2e`: **10/10 passed** (`1.8m`, `0` errors).
- `npm run test:videocap`: **4/4 passed** (`57.7s`, `0` errors). All 4 Loop 5 WebM videos watched via `read_file`:
  - `fortress-loop.webm` (20.9s): Clean boot (`00:00`), live PeerCompute `Qwen2.5-0.5B` loaded (`00:06`), stacked dwarf speech bubbles readable (`00:11–00:13`), cave-in + `2243 K` thermal reaction (`00:12–00:16`), and crisp stereoscopic tabletop diorama SBS (`00:14–00:15`, speech bubbles cleanly hidden). Minor follow-ups queued for Loop 8/9: slight diorama camera re-centering & left-edge bubble clamp (`00:17–00:18`).
  - `voxelcraft-loop.webm` (13.5s): Clean boot, Forge crucible `1260 K` & balanced equations (`00:03`), collapse debris (`00:05–00:06`), LWIR Ironbow visor (`00:07`), clean SBS stereo (`00:08–00:09`). **Shortfall caught (Loop 8):** held 3D pickaxe is not visible in either flat (`00:01–00:06`) or SBS (`00:08–00:09`) views; click-to-lock banner overlaps stereo bottom.
  - `quake-loop.webm` (13.8s): Clean loading (`00:00–00:01`), props + forked Thunderbolt (`00:06`), crisp LWIR IR (`00:07`), clean SBS stereo (`00:08–00:09`). Minor: hide click-to-play hint during stereo and add subtle center eye divider (Loop 9).
  - `roadrash-loop.webm` (11.0s): Confirmed ready for Loop 6 — stale `POS 8 / 12` / `μ=0.92` boot flash (`00:00–00:01`), dead-last `12/12` start, clean Sierra MPM reset (`00:07`), pale blue-grey CSS-filtered IR visor (`00:08–00:10`), no WebXR stereo mode yet.

### Loop 5 Adversarial Audit Summary (`e0680e0`, read-only research subagent)

- Fixed in Loop 6 (P0/P1 + quick P2s):
  - P0/P1: `fortressWorld.js:407` bogus `isAquiferIntake` `(34,12,20)` -> real `(12,10,18)`; `fortressDwarves.js:278` cave-in `syncCell(f.x,f.y,f.z)`; `fortress/main.js` unescaped `renderRoster()` HTML + bubble left-panel clip & upward repulsion overlap; `fortress.html` half-width `#xr-btn-slot`; `quake/engine/webxr.js` stale `sessionend` clobber; `ulgPbrGpuRenderer.js` missing `sun_elev` on `fs_tr`/`fs_shard` + non-finite `viewport` check; `ulgWebXr.js` sync-throw `safeEndSession`, `setStereoPreview` epoch bump, unvalidated `ipdM`.
- Queued in Loops 7–8:
  - Craft (`voxelRenderer.js`): forensic audit proved pickaxe **was** drawn at `oz=0.44` (`dot=1.000` winding valid) but pushed into world depth/shadow pass with 82 px SBS disparity, low contrast against water/sand, and zenith/nadir collapse -> dedicated depth-cleared viewmodel pass in Loop 8, plus torch eviction & `craftMetallurgy.js` equation parity.
  - Fortress: `HAUL` item reservation, unbounded `'stored'` `looseItems`, smelter/workshop input gates + `craftAtWorkshop` return check, `ensureGrowBuf` 4-byte align, `ipdM = 0` mono test, leading `"` strip in `peercomputeDwarfBrain.js`, `queue` resolve on `dispose()`.
  - Quake: Slipgate Arena `resetArena()` remaining fields + SBS side-HUD collapse (Loop 7/9).

## 2026-12-30 — Loop 6: Loop 5 P0/P1 Fixes & ULG-Rash WebXR Cockpit + Real GLSL Thermal IR

### Changes

- **Loop 5 P0/P1 Remediation (`fortressWorld.js`, `fortressDwarves.js`, `fortress/main.js`, `fortress.html`, `quake/engine/webxr.js`, `ulgPbrGpuRenderer.js`, `ulgWebXr.js`):** Real `(12,10,18)` aquifer intake, cave-in `syncCell`, shared `escapeHtml()` in `pushLog`/`renderRoster`/`.dwarf-tag`, safe-width `[312, vw-384]` culling + ascending multi-pass downward bubble stacking, full-width `Stereo VR` button, `activeXrSession` guard on Quake `sessionend`, `sun_elev` night suppression on `fs_tr`/`fs_shard`, finite `viewport` check, `try/catch` `safeEndSession`, `setStereoPreview()` epoch bump, and `safeIpdM`.
- **ULG-Rash WebXR Cockpit, Thermal Shader & Gameplay Fixes (`roadrash.html`, `roadrash.css`, `roadPhysics.js`, `roadRenderer.js`, `roadOverlay.js`, `roadrash/main.js`):** Hid boot HUD via `body.rash-booting` until frame 1 (`-- / 12`, `Booting ULG2 GPU...`), replaced `VISOR_CSS` with real GLSL `lwirIronbow` / `uv` / `xray` / `radio` `ShaderMaterial` + `#em-scale` (matching ULG2 stops, hiding additive `beamCone` in EM modes), integrated `createUlgWebXrManager` + `#btn-vr` + `#btn-cam` (`Chase`/`Cockpit`) + `#rash-sbs-divider` + synchronized `renderStereoFrame()` overlay (`domain [-28,-4,-44]..[28,18,28]`, recenter `> 26 m` ahead `12 m`, `cameraUpWorld`), reused single `THREE.WebGLRenderer` via `setSimulation()` with full `disposeObjectTree()`, fixed curved-road roll via Rodrigues `camera.up` rotation, added twin cockpit gauges/mirrors + rider legs & kick animation, aligned puddles/props to hill `pitch` & computed track-safe ocean X, staggered P8/12 pack start, exported `applyUpgrades()` with real frame/exhaust/nitro effects, added `wrecked` state (no silent 0-HP auto-repair), locked combat/racing when `finished`/`wrecked`, stepped mid-air wipeout gravity, guarded safe traffic wraps (`>= 160 m`), and restored `alphaMode: 'premultiplied'` in `roadOverlay.js` after watching opaque black overlay in the first Loop 6 videocap.
- **Tests:** Added Loop 6 Fortress aquifer test (`ulgFortressPhysicsAndBrain.test.mjs`), Road Rash Loop 6 suite (`roadrash.test.mjs`), real-shader & SBS cockpit E2E (`roadrash.e2e.mjs`), and Road Rash IR + cockpit SBS videocap segment (`playtest-videocap.e2e.mjs`).

### Verification

- `npm test`: **35/35 passed** (`671 ms`).
- `npm run build`: **passed** (`vite v8.4.6`, `536 ms`).
- `npm run test:e2e`: **10/10 passed** (`1.8m`, `0` errors) + re-ran `roadrash.e2e.mjs` after `alphaMode` fix (`6.8s`, `0` errors).
- `npm run test:videocap`: **4/4 passed** (`58.2s`, `0` errors) + re-captured `roadrash-loop.webm` (`12.8s`). All 4 Loop 6 videos visually verified via `read_file`:
  - `roadrash-loop.webm` (12.9s) + `roadrash-04-thermal-visor.png` + `roadrash-05-sbs-stereo.png`: First capture caught opaque black overlay (`configureCanvas` defaulted to `opaque`); restored `alphaMode: 'premultiplied'`. Final capture shows zero boot flash (`00:00`), staggered mid-pack start (`00:01`, `00:06`), real GLSL LWIR IR (`820 K` exhausts, `640 K` engine, `660 K` taillights, `560-720 K` car hoods/lights, `3134 K` sparks), and crisp handlebar-cockpit SBS stereo (`00:08-00:09`) with 2px center divider. Follow-ups queued for Loop 7: remove extra `1/2.2` gamma lift in `EM_THERMAL_FRAG`, raise cockpit camera / lower windscreen opacity, widen `#dash-pos` in `body.rash-stereo` (`12 / 12` wrap).
  - `fortress-loop.webm` (20.4s): Full-width `Stereo VR` button, zero left-panel bubble clip, crisp stacked bubbles, clean SBS diorama (`00:14-00:15`).
  - `voxelcraft-loop.webm` (13.3s) & `quake-loop.webm` (13.6s): Zero regressions.

### Loop 6 Adversarial Audit Summary (`62cff14`, read-only research subagent)

- Caught **3 P0 bugs**, **15 P1 bugs**, and **10 P2 items** (all Quake/Rash/Shared P0 & P1s fixed in Loop 7; Fortress/Craft residuals queued in Loop 8):
  - P0 #1: `ulgQuakeFallbackArena.js` used `isStereoActive()` + `rAF` (freezes & double-splits in real `immersive-vr`).
  - P0 #2: `roadPhysics.js` clamped `s` let last-place finisher win P1 and wipeout across finish line get busted by cop.
  - P0 #3: `roadPhysics.js` hardcoded `±180` traffic wrap could teleport oncoming cars 21 m ahead at `s ≈ 249`.
  - P1 #4–#18: `EM_THERMAL_FRAG` double gamma lift, wheel `Group` thermal tags ignored, opaque thermal windscreen, cockpit wheelie/lean clip, stereo preview roll/FOV zoom, HMD rig offset/pitch, `body.rash-stereo` seam-straddling HUD / wrapped `#dash-pos`, `roadOverlay` domain mismatch & `+Z` bursts, VR Button A double-binding (`jump` + `buttonA`), cop `72 m/s` cap, fallback incomplete `resetArena()`, fallback/Quake SBS seam-straddling HUD & `20%` clip vs `66 px` bar, fractional-DPR split mismatch, delayed Quake `sessionend` clobber, and `setStereoPreview` leaving `enteringPromise` non-null.

## 2026-12-30 — Loop 7: ULG-Quake & ULG-Rash Audit Shortfalls Remediation

### Changes

- **Shared (`ulgWebXr.js`, `ulgPbrGpuRenderer.js`):** Clamped `safeIpdM` to `[0, 0.25]`, cleared `enteringPromise = null` in `setStereoPreview()`, and validated `viewport` for both Arrays and TypedArrays with bounds check (`x < w`, `y < h`, `> 0`).
- **ULG-Rash (`roadPhysics.js`, `roadRenderer.js`, `roadOverlay.js`, `roadrash.html`, `roadrash.css`, `roadrash/main.js`):** Added `finishOrderCounter` tie-break + `markPlayerFinished()` priority in wipeout branch before cop bust, explicit `>= 220 m` traffic wrap clearance, `copTargetSpd <= 60 m/s` & `15 m` bust distance, `buyUpgrade()` wrecked/busted guard & incremental bonuses, `yAir < 1.35` melee/side collision, stamina regen, duplicate `car_crash` guard, `% 13` RPM cadence, removed `EM_THERMAL_FRAG` `1/2.2` double-gamma lift, inherited wheel thermal tags, translucent thermal windscreen (`alpha: 0.26`) & clearer PBR glass (`0.34`), `playerRig.root.localToWorld()` cockpit eye, zero roll & locked `72°` FOV in stereo, HMD rig offset/pitch, Pacific ocean join (`minTrackX - 2080, y = -3.5`), 1:1 `36×16×36` `roadOverlay` domain with spawn-initialized `anchorWorld` & `-lastPlayerFwd` burst velocities, VR Button A decoupled from nitro, left-eye docked `body.rash-stereo` dash (`12 / 12` single-line, compact right-eye `Exit Stereo VR`), dynamic `#em-scale` header/ticks (`1800 K` LWIR), `blur` key clear, modal key guard, and post-race audio silence.
- **ULG-Quake (`ulgQuakeFallbackArena.js`, `engine/webxr.js`, `engine/gl_rmain.js`, `ulgQuakeOverlay.js`, `quake.html`, `quake.css`, `quake/main.js`):** Switched fallback arena to `renderer.setAnimationLoop(tick)` + strict `xrMode === 'stereo-preview'` SBS gate, completed `resetArena()` (angles, recoil, muzzle, timers, keys, weapon 2, decals/vfx, terrain, recenter), pulled SBS weapon viewmodel to `z = -18.5`, added dry-fire `ammo <= 0` guard + `blur`/`mousedown`/`wheel` cleanup, attached per-session `'end'` listener directly on `startedSession`, matched `gl_rmain.js` split to backing-store pixels (`halfW / dpr`), added `clipBottomHudPx: 66` for fallback status bar, and added `body.quake-stereo` (`#quake-sbs-divider`, hidden hints/scanner/scale/banner, compact `#ulg-hud`, mirrored per-eye `.fb-crosshair`).
- **Tests:** Added Loop 7 Road Rash tie-break/wipeout-win/wrap/wrecked-buy/cop-cap test (`roadrash.test.mjs`), WebXR `setStereoPreview`/`ipdM` test (`ulgWebXr.test.mjs`), Road Rash `#em-scale` & left-eye stereo dash E2E checks (`roadrash.e2e.mjs`), and Quake fallback `body.quake-stereo` + `resetArena()` E2E check (`quake.e2e.mjs`).

### Verification

- `npm test`: **37/37 passed** (`693 ms`).
- `npm run build`: **passed** (`vite v8.4.6`, `606 ms`).
- `npm run test:e2e`: **10/10 passed** (`1.9m`, `0` errors).
- `npm run test:videocap`: **4/4 passed** (`1.0m`, `0` errors). All 4 Loop 7 WebMs + 4 key PNGs visually verified via `read_file`:
  - `roadrash-04-thermal-visor.png` & `roadrash-loop.webm` (`00:08`): Deep midnight-navy LWIR sky (`#060924`) & dark indigo asphalt, blazing magenta-crimson exhausts/engine/headlights, crisp `528 K` sparks, `1800 K / 900 K / 290 K` legend — zero wash!
  - `roadrash-05-sbs-stereo.png` & `roadrash-loop.webm` (`00:09`): `.rash-dash` cleanly docked inside left eye (`12 / 12` single-line, zero seam straddling), minimal right-eye `Exit Stereo VR`, transparent windscreen with clear highway sightline, crisp 2 px divider.
  - `quake-04b-sbs-stereo.png` & `quake-05b-fallback-sbs.png`: Crisp full Quake & Slipgate Arena SBS stereo with 2 px center divider, mirrored per-eye `+` crosshair, hidden hints/banners, synced MPM debris in both eyes, clean 66 px fallback status bar.
  - `fortress-loop.webm` (22.3s) & `voxelcraft-loop.webm` (13.2s): Zero regressions.

## 2026-12-31 — Loop 8: ULG-Craft & ULG-Fortress Audit Shortfalls Remediation & Pass 5 Viewmodel Renderer

### Changes

- **Shared (`ulgPbrGpuRenderer.js`):** Strict Array/TypedArray interval-clipped `viewport` validation; dedicated depth-cleared **Pass 5 (`viewmodelMeshes`)** excluded from Pass 0 shadow map and forwarded per-eye in `renderStereoFrame()`.
- **ULG-Craft (`voxelRenderer.js`, `ulgCraftPhysics.js`, `voxelWorld.js`, `craftMetallurgy.js`, `playerController.js`, `voxelcraft.html`, `voxelcraft.css`, `voxelcraft/main.js`):** Added collinear-up `computeViewBasis()`, dual `pickBufL`/`pickBufR` pick buffers, diagonal `26°` 5-box held 3D pickaxe with dark coal collar rendered via Pass 5 (`±0.015` stereo convergence), `placeBlock()` `consume` + anti-trap player AABB check, `preserveCrucible: true` thermite demo so furnace `(51,22,51)` stays intact, torch `> 16` eviction cleanup, balanced `craftMetallurgy.js` equations (`smelt_iron`, `smelt_glass`/`refine_alumina`, `refine_fuel`, `ref_na_h2o`), `playerController` `isFormEl`/`blur`/`clearKeys()`/`dispose()`, `#craft-sbs-divider`, sibling `#craft-crosshair-r` (`25%`/`75%`), left-eye `#hotbar` compacted so all 10 slots fit unclipped (`flex: 1 1 0; width: auto;`), and desktop-stereo `.ulg-touch-toggle` hide.
- **ULG-Fortress (`fortressRenderer.js`, `fortressWorld.js`, `fortressDwarves.js`, `ulgFortressPhysics.js`, `peercomputeDwarfBrain.js`, `fortress.html`, `fortress.css`, `fortress/main.js`):** 4-byte aligned `ensureGrowBuf`, `ipdM === 0` mono support, downward aquifer intake guard at `(12,10,18)`, `'stored'` `looseItems` cap (`<= 32`), `releaseTargetItem()` + `HAUL` `reservedBy` lock, `stokeSmelter` coal/ore & `craftAtWorkshop` real material gates (`brewery` wood, `forge` `Fe`/`Cu` ingot, `mason` stone, `carpenter` wood), `craftAtWorkshop` return-value gate before mood/log, leading `"` strip before `'{"action":"'` JSON prefix recovery, queue promise `null` resolution on `dispose()`, `#fort-sbs-divider`, shrink-wrapped `body.fortress-stereo .fort-left` (`bottom: auto; height: auto;`), desktop-stereo `.ulg-touch-toggle` hide, bottom-up speech-bubble anti-pileup clamping, and `blur`/`beforeunload` disposal.
- **Tests:** Expanded `tests/unit/ulgCraftPhysics.test.mjs`, `tests/unit/ulgFortressPhysicsAndBrain.test.mjs`, `tests/e2e/voxelcraft.e2e.mjs`, and `tests/e2e/fortress.e2e.mjs`.

### Verification

- `npm test`: **39/39 passed** (`1174 ms`).
- `npm run build`: **passed** (`vite v8.4.6`, `671 ms`).
- `npm run test:e2e`: **10/10 passed** (`1.9m`, `0` errors; zero WebGPU validation errors on Pass 5 `viewmodelMeshes`). Craft + Fortress re-run after stereo CSS polish: **2/2 passed** (`34.4s`, `0` errors).
- `npm run test:videocap`: **4/4 passed** (`59.2s`, `0` errors). All 4 Loop 8 WebMs + re-verified Craft/Fortress stereo SBS PNGs reviewed via `read_file`:
  - `voxelcraft-loop.webm` (12.7s) & `voxelcraft-05-sbs-stereo.png`: Crisp diagonal Fe/Cu held 3D pickaxe with dark collar & twin tips in both flat and stereo eyes, zero wall clip, zero floating shadow, all 10 hotbar slots unclipped in left eye with zero `Touch UI` overlap.
  - `fortress-loop.webm` (21.0s) & `fortress-05-sbs-stereo.png`: Clean bottom-up speech-bubble stacking with zero pileup; top-left `Exit Stereo VR` card shrink-wrapped cleanly with zero dark strip over the diorama.
  - `quake-loop.webm` (13.5s): Clean Slipgate Complex load (88 FPS), LWIR Ironbow thermal (`00:07`), and unobstructed SBS stereo (`00:08`).
  - `roadrash-loop.webm` (13.3s): Clean Pacific/Sierra transition, wipeout MPM sparks (`00:05–00:06`), crisp midnight-navy LWIR Ironbow (`00:08`), and cockpit SBS stereo (`00:09`; noted minor bottom-left `Touch UI` overlap to hide in desktop stereo in Loop 9 alongside remaining Loop 7 residuals).

### Adversarial Audit Notes (Loop 7 residuals queued for Loop 9)

- Road Rash `local-floor` rig height, Pacific ocean span (`minTrackX=-1090.69`), immediate wipeout finish priority, rival attack guards, garage pause/wrecked UI, dynamic `.em-scale-bar` gradient, lazy `roadOverlay` anchor, flexible stereo dash cols, desktop-stereo `.ulg-touch-toggle` hide.
- Quake fallback sibling `#fb-crosshair-r`, left-eye status bar, `attachedProps`/`lastXr*`/`isFormEl`/`fireBlast()`/`!isXRActive()`, desktop-stereo `.ulg-touch-toggle` hide.
- Fractional-DPR split parity (`Math.floor(fullW * 0.5) / dpr`), `ipdM <= 0.25` clamp in `computeStereoEyePoses`/`setSbsIpdM`, and modularity justifications for the 3 upstream `three-quake` monoliths (`gl_rsurf.js`, `gl_model.js`, `menu.js`).

### Adversarial Audit Summary (Loop 8, commit `f4592bf`)

- **1 P0, 8 P1, 4 P2** found and all fixed in Loop 9:
  - P0 #1: `fortressWorld.js` aquifer intake check lacked `isWater`, enabling infinite magma duplication at `(12,10,18)`.
  - P1 #2–#9: `isFormEl` `'BUTTON'` focus lock in Craft & Road Rash; `placeBlock` consuming stock on bedrock/occupied cells; `ulgPbrGpuRenderer` invalid/empty `viewport` drawing full-screen & Pass 5 clearing shared `depthView`; orphan `'NaOH'` output & unbalanced `refine_fuel`/`smelt_iron`; hardcoded Craft pickaxe convergence (`ipdM === 0` & 4:3 clip); Fortress `ingotsAu`/unknown ore/unknown workshop/copper forge gaps; unreachable `HAUL` reservation leak & unbounded non-`'stored'` `looseItems`; `peercomputeDwarfBrain` hanging post-`dispose()`, unawaited in-flight `wllama.exit()`, and `""}` quote-strip corruption.
  - P2 #10–#13: `triggerThermiteDemo` crucible preservation & solid-cell debris check; Craft `.mine-bar` divider split & `.slot-key` ellipsis; Fortress bubble ceiling clamp, select/`#btn-speed` key handling, `pagehide`; `null`/`''` IPD & `ensureGrowBuf(NaN)` guards; Craft pickaxe staging buffer reuse; vitrified `SiO2_glass` raw-sand double-count.

## 2026-12-31 — Loop 9: Cross-Game WebXR Comfort, Loop 8 Audit Remediation, Residuals & Modularity

### Changes

- **Shared (`ulgPbrGpuRenderer.js`, `ulgWebXr.js`, `quake/engine/webxr.js`):** Isolated Pass 5 depth target (`viewmodelDepthTex`/`viewmodelDepthView`); strict early-return `viewport` check rejecting `BigInt64Array`/`BigUint64Array`/`DataView` & empty clipped rects; `[0, 0.25]` clamp + `null`/`''` rejection in `computeStereoEyePoses()`, `createUlgWebXrManager()`, and `setSbsIpdM()`.
- **ULG-Fortress (`fortressWorld.js`, `ulgFortressPhysics.js`, `fortressDwarves.js`, `peercomputeDwarfBrain.js`, `fortressRenderer.js`, `fortress/main.js`):** Added `isWater` to both aquifer intake guards (P0 fix); capped total `looseItems <= 96`; added `ingotsAu` stockpile, strict `['Fe','Cu','Au']` smelter gate, strict workshop lookup (removed fallback), and optional `physicsOverride` injection for unit testing; reachable-only `HAUL` reservation + stale cleanup + copper forge fallback; post-`dispose()` null returns, `inFlightPromise` await before `wllama.exit()`, and `}` guard in quote-strip recovery; sanitized `ensureGrowBuf(NaN)` and `ipdM`; `BUTTON`/select `keydown` guard + `#btn-speed` text sync; top-down overflow-dropping bubble sweep; idempotent `pagehide`/`beforeunload` cleanup.
- **ULG-Craft (`playerController.js`, `voxelcraft/main.js`, `ulgCraftPhysics.js`, `craftMetallurgy.js`, `voxelRenderer.js`, `voxelcraft.css`):** Excluded `'BUTTON'` from `isFormEl` + blurred HUD buttons on click; exposed `getPlayerPos()`; passed `{ preserveCrucible: true }` in `triggerThermiteDemo()`; checked `y <= 0` & occupied cell before `consumeItem()` and non-solid offset on `preserveCrucible`; balanced exact integer stoichiometry (`2 Fe2O3 + 3 C -> 4 Fe`, `8 C + 9 H2O -> C8H18`, `ref_na_h2o` `outputs: []`, `STARTER_STOCK.C = 12`); fixed vitrified `SiO2_glass` non-double-count; scaled stereo pickaxe convergence by `ipdM * 0.235` with tighter 4:3 margin and reused staging buffers; moved stereo `.mine-bar` to `left: 25%` and added `.slot-key` ellipsis.
- **ULG-Rash (`roadRenderer.js`, `roadPhysics.js`, `roadOverlay.js`, `roadrash/main.js`, `roadrash.css`):** Replaced static off-track Pacific plane with a track-following coastal ocean ribbon (`hasOcean`); anchored `local-floor` `xrRig.position.y` at ground/seat height; fractional-DPR split parity; immediate `markPlayerFinished()` inside wipeout branch (guarded against post-finish wreck/bust); added `yAir < 1.35 && !finished && !wrecked && !busted` to rival attacks; lazy `spawnEventBurst()` anchor init; paused `sim.step()` while garage is open, guarded `#btn-garage` on `finishModal`, disabled wrecked/busted buy buttons, excluded `'BUTTON'` from `isFormEl`, preserved `preXrCameraMode` via `prevXrMode`, added `.em-scale-bar.preset-*` gradients, flexible `minmax(0, ...)` stereo dash cols, left-eye `.rash-banner`/`.hydroplane-badge`, and desktop-stereo `.ulg-touch-toggle` hide.
- **ULG-Quake fallback (`ulgQuakeFallbackArena.js`, `quake.css`):** Replaced `.fb-crosshair::after` with sibling `#fb-crosshair-r` (`left: 75%`); docked `.fb-status-bar` left-eye and hid desktop-stereo `.ulg-touch-toggle`; added `!renderer.xr.isPresenting`, fractional-DPR split parity, `ipdM === 0` preservation, `isFormEl` guard, `0.35 s` interactive `fireBlast()` cooldown, and `resetArena()` restoring `attachedProps` & `lastXr*`.
- **ICC Modularity (`.icc/modularity-justifications.json`):** Added accepted modularity justifications for the 3 legacy upstream `three-quake` files (`gl_rsurf.js`, `gl_model.js`, `menu.js`).
- **Tests:** Expanded `roadrash.test.mjs`, `ulgCraftPhysics.test.mjs`, `ulgFortressPhysicsAndBrain.test.mjs`, `ulgWebXr.test.mjs`, and all 4 E2E specs (`voxelcraft`, `fortress`, `roadrash`, `quake`).

### Verification

- `npm test`: **42/42 passed** (`734 ms`).
- `npm run build`: **passed** (`vite v8.4.6`, `471 ms`).
- `npm run test:e2e`: **10/10 passed** (`0` errors; `roadrash.e2e.mjs` garage HUD settle fix passed `1/1` in `8.3s`).
- `npm run test:videocap`: **4/4 passed** (`59.1s`, `0` errors). All 4 Loop 9 WebMs + 5 key PNGs visually reviewed via `read_file`:
  - `quake-loop.webm` (13.2s) & `quake-05b-fallback-sbs.png`: Sibling `#fb-crosshair-r` centered at `75%` matching left eye `25%`, left-eye `.fb-status-bar` cleanly docked, zero `Touch UI` overlap, crisp LWIR & SBS stereo (88 FPS).
  - `voxelcraft-loop.webm` (13.4s) & `voxelcraft-05-sbs-stereo.png`: Isolated Pass 5 `viewmodelDepthTex` clean, tighter pickaxe margin, unclipped 10-slot left-eye `#hotbar` with ellipsis on `2:Al2FeSi4...`, sunset thermite `2026 K`, locked `60 FPS`.
  - `fortress-loop.webm` (20.6s) & `fortress-05-sbs-stereo.png`: Live PeerCompute Qwen2.5-0.5B LLM (`~47 tok/s`), non-overlapping speech bubbles, shrink-wrapped top-left `Exit Stereo VR` card, zero `Touch UI`.
  - `roadrash-loop.webm` (13.2s), `roadrash-01-highway.png` & `roadrash-05-sbs-stereo.png`: Track-following Pacific coastal ocean ribbon hugging the golden beach curve, crisp midnight-navy LWIR (`00:08`), spotless cockpit SBS stereo (`00:09`, zero `Touch UI`, flexible left-eye dash), locked `60 FPS`. Minor scenic polish queued for Loop 10: ground distant far-curve Pacific coastal boulders against horizon haze.

### Adversarial Audit Summary (Loop 9, commit `eb25871`)

- **1 P0, 3 P1, 9 P2** found and all fixed in Loop 10:
  - P0 #1: Pacific coastal ocean ribbon extruded `3,200 m` along `(-rx, -rz)` self-intersected on tight left curves (`532/1125` segments, `104` crossing road) and pinned `y = -3.5 m` against `-13.29..+13.13 m` hills.
  - P1 #2: `peercomputeDwarfBrain.loadLocalModel()` lacked `disposed` checks and instance exit across async awaits / GPU->WASM retry catch.
  - P1 #3: `src/quake/main.js` lacked `pagehide`/`beforeunload` cleanup.
  - P1 #4: Distant Pacific coastal boulders floated visually over fading flank/haze.
  - P2s: Road Rash garage leaked `autoNitroTimer`/XR combat/audio; `wipeoutTimer` stayed `> 0` after wipeout-finish; `KeyV`/`KeyF` form guard, double prop reset, and `PointerEvent` passed to `fireBlast`; `ref_na_h2o` silent consume & `preserveCrucible` fallback; `ingotsAu` dead-end stockpile; `ensureRenderTargets` before `viewport` check & `Number()` boolean/string coercion.

## 2026-12-31 — Loop 10: Final Audit Remediation, Full-Suite Certification & ICC Closure

### Changes

- **Road Rash (`roadTrack.js`, `roadRenderer.js`, `roadPhysics.js`, `roadrash/main.js`):** Elevated Pacific Coast Highway (`baseElevationM: 16.0`, `fogHex: 0xe8cca6`, `minY = +2.71 m`) with skirted left/right bluffs (`PACIFIC_LEFT_SKIRT_M = 42`, `PACIFIC_RIGHT_BLUFF_M = 74 < minTurnRadius 78.4 m`), single world-aligned `14000×14000` ocean plane at `PACIFIC_OCEAN_Y = -1.5 m`, deeply seated coastal boulders (`cr.y + 1.0`, scale `1.3/0.85/1.3`), and `track.hasOcean`-scoped `DoubleSide` (keeping Sierra Nevada desert horizon clean); froze `autoNitroTimer`/XR combat/audio while `#rash-garage` is open; cleared `wipeoutTimer`/`rollRad` on `markPlayerFinished()`; attached `fwdWorld` on spark/crash events.
- **ULG-Fortress (`peercomputeDwarfBrain.js`, `ulgFortressPhysics.js`, `fortressDwarves.js`):** Added `activeLoadPromise` + `disposed` guards across every async boundary and local `Wllama` `exit()` in `loadLocalModel()`; added `ingotsAu` handling in `craftAtWorkshop('forge', 'Au')`, `forgeMat` fallback, and `buildDwarfPrompt()`.
- **ULG-Quake (`quake/main.js`, `ulgQuakeFallbackArena.js`):** Added idempotent `pagehide`/`beforeunload` cleanup (`xrManager`, `overlay`, `arena`, `propsManager`, `decalsManager`, `vfxManager`), `isFormEl` guards on `KeyV`/`KeyF`, `.hud-btn` blur, wrapped `fireBlast({ bypassCooldown: true })`, and single `resetArena()` prop restore with `{ resetStats: true }`.
- **ULG-Craft (`ulgCraftPhysics.js`):** Surface-clamped `preserveCrucible` debris fallback; exothermic Na+H2O crucible reaction sparks/FVM pulse on `smeltRecipe('ref_na_h2o')`.
- **Shared (`ulgPbrGpuRenderer.js`, `ulgWebXr.js`, `quake/engine/webxr.js`):** Exported `validateRenderViewport()` called before `ensureRenderTargets()` rejecting `BigInt64Array`/`BigUint64Array`/`DataView`/booleans/strings/empty rects; tightened `typeof === 'number'` checks on `ipdM`.
- **Tests:** Expanded `roadrash.test.mjs`, `ulgWebXr.test.mjs`, and `ulgFortressPhysicsAndBrain.test.mjs`.

### Verification

- `npm test`: **44/44 passed** (`1111 ms`).
- `npm run build`: **passed** (`vite v8.4.6`, `580 ms`).
- `npm run test:e2e`: **10/10 passed** (`1.9m`, `0` errors).
- `npm run test:videocap`: **4/4 passed** (`58.6s`, `0` errors) + Road Rash re-capture after Sierra `groundMat` `FrontSide` fix (`1/1`, `13.4s`). All 4 final WebMs + 5 stereo/highway PNGs visually verified via `read_file`:
  - `quake-loop.webm` (13.7s) & `quake-05b-fallback-sbs.png`: Clean e1m1 (88 FPS), blast/LWIR, sibling `#fb-crosshair-r`, left-eye `.fb-status-bar`, zero `Touch UI`.
  - `voxelcraft-loop.webm` (13.0s) & `voxelcraft-05-sbs-stereo.png`: Isolated Pass 5 `viewmodelDepthTex`, crisp pickaxe & unclipped 10-slot `#hotbar`, sunset thermite `1628 K`, locked `60 FPS`.
  - `fortress-loop.webm` (20.1s) & `fortress-05-sbs-stereo.png`: Live PeerCompute Qwen2.5-0.5B LLM (`~47 tok/s`), non-overlapping bubbles, LWIR, shrink-wrapped SBS stereo (`1757 K`, `60 FPS`).
  - `roadrash-loop.webm` (13.0s), `roadrash-01-highway.png` & `roadrash-05-sbs-stereo.png`: Sapphire Pacific Ocean below elevated golden beach bluffs with grounded boulders (`111–148 MPH`, zero cuts/self-intersection), clean fiery orange Sierra Nevada desert horizon (`00:07–00:12`), spotless cockpit SBS stereo, zero `Touch UI`, locked `60 FPS`.
