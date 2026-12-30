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
