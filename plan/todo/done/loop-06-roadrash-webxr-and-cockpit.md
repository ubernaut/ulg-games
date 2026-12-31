# Loop 6 — ULG-Rash WebXR Cockpit & Combat Polish

Completed in Loop 6.

## Outcome

ULG-Rash renders in stereoscopic handlebar-cockpit VR / SBS stereo with horizon-stabilized Rodrigues roll banking, synchronized WebGPU `renderStereoFrame()` overlay, real GLSL `lwirIronbow` thermal shader matching ULG2 stops (replacing CSS filter wash), leak-free single-renderer reuse, staggered mid-pack start, upgrade persistence, wrecked lock, and all Loop 5 P0/P1 remediations verified.

## Acceptance checks

- [x] `roadrash.html` / `src/roadrash/main.js` integrate `createUlgWebXrManager` with stereo Three.js + synchronized WebGPU overlay.
- [x] Cockpit stereo readability (`roadrash-05-sbs-stereo.png`), real GLSL LWIR IR (`roadrash-04-thermal-visor.png`), horizon comfort, and radar visibility verified in E2E and videocap (`roadrash-loop.webm`).
- [x] Deployed, ICC-gated, and adversarially audited.
