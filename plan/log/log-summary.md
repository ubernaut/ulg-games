# Development summary

Record concise, durable progress, decisions, and pivots that will help someone
resume the project. Do not duplicate task files, commit history, or routine chat.

Add dated entries in reverse chronological order when there is something worth
preserving.

## 2026-12-30 (M5-M6 dynamic lighting, FLIR fix, Quake decals & Hub previews)

- **M5 (`9708c8c`):** Expanded `FrameUniforms` (`640` B) with 8 dynamic `ulg_pbr_blackbody_point_light` slots, ecological surface tags packed in `ao`, solar/AO FLIR IR radiative contrast and cool-shard metallic/dielectric IR relief (fixing flat yellow blobs), lush Craft biomes with held 3D pickaxe & torches, multi-part 3D Fortress workshops with pillar braziers & speech bubbles, and GH Pages PeerCompute HF streaming fallback.
- **M18 (ULG-Craft v3 hold-to-mine, cracks, dark outline, durability & audio):** Created material-aware Web Audio foley (`src/voxelcraft/craftAudio.js`: metals/glass/wood/stone/smelt/reaction SFX + `M` mute toggle), added authentic dark charcoal block wireframe outline (`e=0.008`, cyan in non-`vis` EM visor modes), split WGSL mining crack tags (`5` moderate / `6` heavy shatter web in `chunkMesher.js` + `ulgPbrGpuRenderer.js`), added `#mine-bar` break progress, `#tool-bar` pickaxe durability meter, and hold-LMB continuous mining cadence. Refreshed `public/previews/voxelcraft.png`. Verified `21/21` unit + Craft & Fortress E2E (`0` errors).
- **M17 (`c76c8fa`, ULG-Rash v2 audio, bike detail, billboards, lane-splitting & finish loop):** Created procedural Web Audio synthesizer (`src/roadrash/roadAudio.js`: 2-stroke engine drone + nitro hiss + distance-modulated cop siren + melee/crash/wood/gear/finish SFX with `M` mute toggle), added rival AI traffic lane-splitting + `finish` event payout + `ROAD_TRACK_ORDER` progression, upgraded motorcycle rigs with spoked wheels/forks/handlebars/windscreen/soft feathered headlight beam & material-tinted weapons, placed procedural highway billboards every `360 m`, and added the Race Finish / Busted modal (`#rash-finish`). Refreshed `public/previews/roadrash.png`.
- **M16 (`b22e0c2`, Monster FVM coupling, diegetic scanner, flashlight `F`, vignette & multi-map E2E):** Extended 16-probe FVM shockwave knockback to live `sv.edicts` monsters alongside the player, added radial `#blast-vignette` overpressure flash, diegetic `#mat-scanner` integrity/temperature pill, toggleable tungsten `#btn-flash` (`F`) spotlight in both Quake and Slipgate Arena, strict broad-panel fracture-crack clamping (`dims[1] >= 48`), and `e1m1 -> start` map-switch E2E verification.
- **M15 (`9af0bea`, Physical water/slime/lava & flush fracture projection):** Added animated scrolling wave `normalMap` + `clearcoat: 1.0` to `*water`/`*slime`, pulsing convective `*lava` emissive glow (`gl_rsurf.js`), weapon-liquid phase-change `steam` boil-off & `caustic` slime plumes (`ulgQuakeDestruction.js` + `main.js`), and tightened `fracture_crack` decals strictly onto face planes (`maxSpan <= 180`, zero floating doorway cracks).
- **M14 (`18c0e67`, Fracture cracks, 3D rubble rims & Quake unit tests):** Added procedural `fracture_crack` decals at `35%`/`70%` cell damage before breach, pooled 3D angular rubble rim rocks (`DodecahedronGeometry`, max 48) around explosion craters (`ulgQuakeDecals.js`), and unit tests for `findFloorZAt`, dielectric arcing & fracture progression (`21/21`).
- **M13 (`05ecbab`, FLIR thermal scale HUD):** Refined `VISOR_CSS.ir` cool-indigo contrast in `src/quake/main.js` and added left-edge `#em-scale` EM-Spectrum Thermal Scale bar (`290 K – 900 K – 2200 K` ironbow gradient + band wavelength readout) visible in `ir`/`uv`/`xray`/`radio`.
- **M12 (`db6ec45`, Authentic Quake weapon feedback & forked Thunderbolt):** Added throttled `notifyQuakeRocketTrail` hook in `cl_main.js` emitting curling smoke puffs & warm FVM exhaust wakes for Quake rockets/grenades, wired `TE_KNIGHTSPIKE` impacts in `cl_tent.js`, and upgraded Thunderbolt plasma arcs in `ulgQuakeDestruction.js` to double-strand cores with jagged forked side branches.
- **M11 (`0b4934a`, Slipgate Arena v2 & live `pak0.pak` drop-to-boot):** Rebuilt offline/fallback `?fallback=1` arena (`src/quake/ulgQuakeFallbackArena.js`) with classic centered sculpted weapon viewmodels (Super Shotgun, Rocket Launcher, Thunderbolt), Sobel normals, stone-curbed lava/water basins, glowing wall torches, structural brick column collapse (zero floating bricks), 3 patrolling armored Slipgate Drones that shatter into molten MPM shards, breach-aware AABB collision, classic Quake bottom status bar, and drag-and-drop/picker `pak0.pak` boot into full Three-Quake.
- **M10 (`d986be8`, Billowy FVM fireballs & explosion VFX):** Added 3D value-noise turbulence (`fbm3_vol`) + bright core-to-charcoal soot gradient to `FVM_VOL_WGSL` in `src/shared/ulgPbrGpuRenderer.js`, plus pooled billboarded fireball/gunsmoke/spark VFX manager (`src/quake/ulgQuakeVfx.js`) wired into full Quake and Slipgate Arena. Verified `20/20` unit tests and `6/6` E2E tests (including Road Rash & Craft).
- **M9 (`3a0bfc4`, ULG-Rash — 4th demo game, Road Rash):** Built faithful 3D combat motorcycle racer consuming ULG2 `ROADRASH_MATERIALS` (`FeMgSiO4`, `Ca3SiO5`, `C`, `Fe`, `Al`, `Ti`, `C8H18`, `SiO2`, `C10H14O5`, `Cu`, `H2O`, `Au`). Includes 3 sweeping spline highways (`pacific`, `sierra`, `redwood`) with wet `H2O` puddles & elevation crests (`roadTrack.js`), 11 named rival bikers, melee combat (`Fist`, `Club`, `Chain`, `Crowbar`), weapon stealing, lateral kicks, oncoming traffic, motor cop pursuit with flashing strobes, cash & garage upgrades (`roadPhysics.js`), Three.js PBR rolling highway with Sobel-normal asphalt & gradient sky dome (`roadRenderer.js`), sliding-frame WebGPU MLS-MPM spark/glass/wood & FVM nitro/crash overlay (`roadOverlay.js`), classic bottom instrument cluster HUD, 4th Arcade Hub card, 3 new unit tests (`20/20`), and Vulkan WebGPU E2E (`roadrash.e2e.mjs`).
- **M8 (`321167c`, Real Quake on GH Pages, faithful controls & prop PBR):** Auto-fetches CORS-enabled Quake 1 Shareware `pak0.pak` from `https://mrdoob.github.io/three-quake/pak0.pak` (CacheStorage cached) when local 404s so GH Pages boots the real Quake engine without committing `.pak`; restores authentic uncluttered `e1m1` spawn (props remain on-demand); fixes Quake pointer-lock click, HUD escape trap, wheel weapon binds, native mobile touch (`touch.js` unblocked), fallback arena strafe/jump/pointer lock; upgrades Craft (single-click pointer lock, drag-look fallback, Shift sprint, `E` crafting drawer, wheel hotbar) and Fortress (yaw-rotated WASD/Arrows, `Space` pause, mobile touch orbit + pinch-zoom); adds procedural canvas PBR + Sobel normals on `ulgQuakeProps.js` and `findFloorZAt` grounding.
- **M7 (`832b2ef`, ULG-Quake Sobel normals & gunmetal PBR):** Replaced scalar bump maps in `gl_rsurf.js` with cached tangent-space 3x3 Sobel `normalMap` + crevice-derived `roughnessMap` across BSP world/brush surfaces, fixed missing `texName` on brush-model callers (`1557`, `1614`) so doors/lifts/crates resolve real ULG Gate 1-2 materials, and upgraded `v_*.mdl` viewmodel weapons in `gl_mesh.js` to brushed oiled gunmetal PBR.
- **M6 (`dd7ce23`, ULG-Quake + Hub):** Added persistent surface impact decals & dynamic blast light pool (`src/quake/ulgQuakeDecals.js`) with flush orthogonal surface-plane projection and `decay: 0.65`, `gl_rsurf.js` diffuse-derived micro-bump maps, `gl_mesh.js` brushed-gunmetal viewmodel finish, compact-panel destruction guard keeping giant BSP corridor walls solid (no black void rooms), triangle-rasterized BSP solid occupancy at locked `60 FPS`, removed wireframe crater debug rings & mid-air backing plates, dielectric breakdown arcs on insulators, rebuilt Gothic-Industrial Slipgate Fallback Arena (`?fallback=1`) with `RoomEnvironment` IBL + weapon viewmodels/rockets + `PACK` validator, and wired live preview banners on Arcade Hub (`public/previews/{quake,voxelcraft,fortress}.png`).

## 2026-12-30 (M1-M4 deep buildout)

- **M1 Shared Engine (`a8db55b`):** Wired ULG2 canonical `createUnifiedLawGraph` scheduler, `sync_solid_to_fvm` sub-stencil solid porosity coupling, 16-probe `sample_fvm_probes` GPU telemetry, GGX prefiltered latlong IBL, `2048x2048` 3x3 PCF soft shadows, triplanar PBR detail, faceted cleavage debris shards, Beer-Lambert refractive water/glass, EM-spectrum visor, and shared mobile touch controls (`src/shared/touchControls.js`).
- **M2 ULG-Quake (`ab48725`):** Added material-specific ricochet/shatter/splinter ballistics, Thunderbolt chain plasma arcing, destructible corridor props (`C8H18` fuel drums, `Na` canisters, framed `C10H14O5` crates), standalone PBR fallback arena for GH Pages without `pak0.pak`, live FVM knockback, EM visor (`V`), exact 20% status-bar overlay clip, and shard scale/shading polish.
- **M3 ULG-Craft (`b9aec8d`):** Added `craftMetallurgy.js` (ULG2 pickaxe wear/speed, furnace smelting, live `Al+Fe2O3` thermite & `Na+H2O` queries, `C8H18` enthalpy), expanded world to `96x48x96` multi-biome geology with vitrified `SiO2` glass, starter `Al2O3`/`MgO` blast furnace, volcanic magma vent, cellular fluid/magma/heat flow, day/night solar cycle, Forge & Craft drawer, EM visor, and touch controls.
- **M4 ULG-Fortress:** Upgraded `peercomputeDwarfBrain.js` to full PeerCompute Agent OS (`AgentRecordStore`, `WorldMemoryStore`, `WorldGoalStore` strict FSM `paused -> planning -> ready`, `WorldGoalPlan`, `WorldStandingGoalStore`, `WorldKnowledgeStore` revision-ID reuse, `ResidentProfile`, 2-turn dwarf-to-dwarf conversations, truncated/nested JSON speech sanitization, optional `gemma-4-12B-it` GGUF route). Expanded fortress to `44x24x44` multi-Z with 6 workshops, vertical stairwell linking Great Hall and Deep Mine, iron floodgates + aquifer sluice flow, articulated dwarves carrying tools/blocks, Shift+Drag box designation, EM visor, and touch controls.
- **Deploy:** All milestones rebuilt into `docs/` via `npm run build:pages`, fast-forwarded to `master`, and pushed to `origin/master`.

## 2026-12-30 (initial v1 vertical slice)

- Built and verified the initial `ulg-games` ULG2 demo suite on `feature/ulg2-demo-games` (Arcade Hub, ULG-Quake, ULG-Craft, and ULG-Fortress with live PeerCompute/Wllama local `Qwen2.5-0.5B.Q4_K_M.gguf` dwarf AI).
- Consumed ULG2 (`aafda328`) strictly from detached worktree `/home/cos/.cache/ulg-worktrees/ulg2` and PeerCompute via leaf imports so neither upstream repo is modified.
- Fixed ULG2 FVM integration (`wallBcMask: 0x07` matching `gamma = 1.32` `cv = 896.875`, removing `aux.y` writes reserved for reactor HX cooling, trilinear jittered volumetric raymarching) and switched Playwright to `chromium_headless_shell-1248` without `--headless=new` for real Vulkan WebGPU screenshots.
- Full v1 suite green: 12/12 unit tests, Vite build in 508 ms, and 4/4 Playwright Vulkan WebGPU E2E tests (32.6 s, zero errors).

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
