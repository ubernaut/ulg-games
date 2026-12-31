// ULG-Rash Live WebGPU Multiphysics Overlay (`src/roadrash/roadOverlay.js`).
//
// Stacks a transparent pointer-events:none WebGPU canvas over Three.js:
//   - Anchored to a sliding world frame (`originWorld`) centered near the player bike
//     so MLS-MPM steel sparks (Fe, 1750 K), shattering glass (SiO2), splintered wood (C10H14O5)
//     and FVM nitro flames / crash fireballs stay razor sharp across the 4.5 km highway!
//   - Synchronized 1:1 with Three.js chase camera view/projection matrices.

import { initUlgWebGpu } from '../shared/ulgGpuContext.js';
import { createUlgGamePhysicsWorld } from '../shared/ulgPhysicsBridge.js';
import {
  createUlgPbrGpuRenderer,
  mat4Invert,
  mat4LookAt,
  mat4Mul,
  mat4PerspectiveWebGpu
} from '../shared/ulgPbrGpuRenderer.js';
import { getRoadRashMaterialBank } from './roadPhysics.js';

export const RASH_OCC_DIMS = [36, 16, 36];
export const RASH_OCC_CELL_M = 2.0;

export async function createRoadRashOverlay({ container = document.body } = {}) {
  const gpu = await initUlgWebGpu({ label: 'ulg-rash-webgpu', optionalFeatures: ['shader-f16'] });
  const materialBank = getRoadRashMaterialBank();

  const overlayCanvas = document.createElement('canvas');
  overlayCanvas.id = 'ulg-rash-overlay';
  overlayCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:6;';
  container.appendChild(overlayCanvas);

  const dprSafe = () => Math.min(window.devicePixelRatio || 1, 2);
  const resizeCanvas = () => {
    const dpr = dprSafe();
    overlayCanvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    overlayCanvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
  };
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const ctx = overlayCanvas.getContext('webgpu');
  const configured = gpu.configureCanvas(ctx, { preferCopySrc: false });
  const format = configured?.format || navigator.gpu.getPreferredCanvasFormat();
  // configureCompatibleWebGpuCanvas defaults to opaque; force premultiplied alpha so Three.js shows underneath
  ctx.configure({
    device: gpu.device,
    format,
    alphaMode: 'premultiplied'
  });

  const physics = createUlgGamePhysicsWorld(gpu.device, {
    label: 'ulg-rash-physics',
    materialBank,
    domainMinM: [-36, -2, -36],
    domainMaxM: [36, 30, 36],
    fluidGridDims: [14, 10, 14],
    mpmGridDims: [20, 12, 20],
    mpmCapacity: 1536,
    occGridDims: RASH_OCC_DIMS,
    occCellSizeM: RASH_OCC_CELL_M,
    gravityY: -9.81,
    mpmSubsteps: 5,
    enableChemistry: true
  });

  // Flat basalt asphalt road deck at y = 0 (iy=0 spans [-2, 0] in domainMinM)
  const [ox, oy, oz] = RASH_OCC_DIMS;
  const occGrid = new Uint32Array(ox * oy * oz);
  const asphaltId = materialBank.getMaterialInfo('FeMgSiO4').index;
  for (let iz = 0; iz < oz; iz += 1) {
    for (let ix = 0; ix < ox; ix += 1) {
      occGrid[(iz * oy + 0) * ox + ix] = (asphaltId << 8) | 1;
    }
  }
  physics.uploadSolidOccupancy(occGrid);

  const renderer = createUlgPbrGpuRenderer(gpu.device, format, physics, {
    transparentCanvas: true,
    enableSky: false,
    label: 'ulg-rash-renderer'
  });

  const anchorWorld = [0, 0, 0];
  let anchorInitialized = false;
  const lastPlayerFwd = [0, 0, -1];

  function toLocal(worldPos) {
    return [
      worldPos[0] - anchorWorld[0],
      worldPos[1] - anchorWorld[1],
      worldPos[2] - anchorWorld[2]
    ];
  }

  function spawnEventBurst(ev) {
    if (!ev?.posWorld || gpu.lost) return;
    if (!anchorInitialized) {
      if (Array.isArray(ev.fwdWorld) && ev.fwdWorld.length === 3) {
        lastPlayerFwd[0] = Number(ev.fwdWorld[0]) || 0;
        lastPlayerFwd[1] = 0;
        lastPlayerFwd[2] = Number(ev.fwdWorld[2]) || -1;
      }
      anchorWorld[0] = ev.posWorld[0];
      anchorWorld[1] = ev.posWorld[1];
      anchorWorld[2] = ev.posWorld[2];
      anchorInitialized = true;
    }
    const local = toLocal(ev.posWorld);
    if (local[0] < -34 || local[0] > 34 || local[2] < -34 || local[2] > 34) return;

    if (ev.kind === 'scrape_sparks' || ev.kind === 'landing_sparks') {
      const n = ev.kind === 'scrape_sparks' ? 14 : 18;
      const pos = [], vel = [];
      for (let i = 0; i < n; i += 1) {
        const back = 4.0 + Math.random() * 8.0;
        pos.push([local[0] + (Math.random() - 0.5) * 0.4, Math.max(0.25, local[1]), local[2] + (Math.random() - 0.5) * 0.4]);
        vel.push([
          -lastPlayerFwd[0] * back + (Math.random() - 0.5) * 6.5,
          2.2 + Math.random() * 5.0,
          -lastPlayerFwd[2] * back + (Math.random() - 0.5) * 6.5
        ]);
      }
      physics.spawnMpmCluster({ positions: pos, velocities: vel, matKeyOrId: 'Fe', tempK: 1920, radiusM: 0.025, damageInit: 0.8 });
    } else if (ev.kind === 'melee_hit') {
      const matKey = ev.metallic ? 'Fe' : (ev.matKey === 'C10H14O5' ? 'C10H14O5' : 'Cu');
      const pos = [], vel = [];
      for (let i = 0; i < 12; i += 1) {
        pos.push([local[0], Math.max(0.6, local[1]), local[2]]);
        vel.push([(Math.random() - 0.5) * 7.5, 2.0 + Math.random() * 4.5, (Math.random() - 0.5) * 7.5]);
      }
      physics.spawnMpmCluster({
        positions: pos,
        velocities: vel,
        matKeyOrId: matKey,
        tempK: ev.metallic ? 1850 : 340,
        radiusM: ev.metallic ? 0.026 : 0.036,
        damageInit: 0.7
      });
    } else if (ev.kind === 'wood_break') {
      const pos = [], vel = [];
      for (let i = 0; i < 20; i += 1) {
        pos.push([local[0] + (Math.random() - 0.5) * 0.5, Math.max(0.4, local[1]), local[2] + (Math.random() - 0.5) * 0.5]);
        vel.push([(Math.random() - 0.5) * 8, 3.0 + Math.random() * 5.5, (Math.random() - 0.5) * 8]);
      }
      physics.spawnMpmCluster({ positions: pos, velocities: vel, matKeyOrId: 'C10H14O5', tempK: 310, radiusM: 0.042, damageInit: 0.9 });
    } else if (ev.kind === 'car_crash' || ev.kind === 'wipeout' || ev.kind === 'rival_down') {
      const fePos = [], feVel = [], glPos = [], glVel = [];
      for (let i = 0; i < 26; i += 1) {
        fePos.push([local[0] + (Math.random() - 0.5) * 0.9, Math.max(0.4, local[1]), local[2] + (Math.random() - 0.5) * 0.9]);
        feVel.push([(Math.random() - 0.5) * 11, 3.2 + Math.random() * 7.5, (Math.random() - 0.5) * 11]);
      }
      for (let i = 0; i < 16; i += 1) {
        glPos.push([local[0] + (Math.random() - 0.5) * 0.9, Math.max(0.6, local[1]), local[2] + (Math.random() - 0.5) * 0.9]);
        glVel.push([(Math.random() - 0.5) * 10, 3.5 + Math.random() * 6.5, (Math.random() - 0.5) * 10]);
      }
      physics.spawnMpmCluster({ positions: fePos, velocities: feVel, matKeyOrId: 'Fe', tempK: 2050, radiusM: 0.032, damageInit: 0.85 });
      physics.spawnMpmCluster({ positions: glPos, velocities: glVel, matKeyOrId: 'SiO2', tempK: 360, radiusM: 0.036, damageInit: 0.95 });
      physics.injectBlastAndThermal({
        posM: [local[0], Math.max(0.4, local[1]), local[2]],
        radiusM: 4.5,
        energyJ: 4.8e5,
        peakPressurePa: 1.6e6,
        heatJ: 4.2e6,
        impulseScale: 0.0002
      });
    } else if (ev.kind === 'nitro_plume') {
      physics.injectBlastAndThermal({
        posM: [local[0], Math.max(0.3, local[1]), local[2]],
        radiusM: 2.2,
        energyJ: 1.4e5,
        peakPressurePa: 4.5e5,
        heatJ: 2.4e6,
        impulseScale: 0.0001
      });
    } else if (ev.kind === 'puddle_spray') {
      const pos = [], vel = [];
      for (let i = 0; i < 8; i += 1) {
        const back = 2.5 + Math.random() * 4.2;
        pos.push([local[0] + (Math.random() - 0.5) * 0.35, Math.max(0.15, local[1]), local[2] + (Math.random() - 0.5) * 0.25]);
        vel.push([
          -lastPlayerFwd[0] * back + (Math.random() - 0.5) * 3.8,
          1.8 + Math.random() * 2.8,
          -lastPlayerFwd[2] * back + (Math.random() - 0.5) * 3.8
        ]);
      }
      physics.spawnMpmCluster({ positions: pos, velocities: vel, matKeyOrId: 'H2O', tempK: 288, radiusM: 0.08, damageInit: 0.3 });
    }
  }

  let frameCounter = 0;
  function updateAndRender({
    dtS = 1 / 60,
    playerWorldPos,
    playerFwdWorld = [0, 0, -1],
    cameraEyeWorld,
    cameraTargetWorld,
    cameraUpWorld = [0, 1, 0],
    fovYDeg = 66,
    stereoActive = false,
    hideOverlay = false,
    leftEye = null,
    rightEye = null,
    fwdWorld = null,
    halfAspect = 1
  }) {
    if (gpu.lost) return;
    if (hideOverlay) {
      overlayCanvas.style.display = 'none';
      return;
    }
    overlayCanvas.style.display = 'block';
    frameCounter += 1;

    lastPlayerFwd[0] = playerFwdWorld[0];
    lastPlayerFwd[1] = 0;
    lastPlayerFwd[2] = playerFwdWorld[2];
    if (!anchorInitialized) {
      anchorWorld[0] = playerWorldPos[0] + playerFwdWorld[0] * 18;
      anchorWorld[1] = playerWorldPos[1];
      anchorWorld[2] = playerWorldPos[2] + playerFwdWorld[2] * 18;
      anchorInitialized = true;
    } else if (Math.hypot(playerWorldPos[0] - anchorWorld[0], playerWorldPos[2] - anchorWorld[2]) > 30 || Math.abs(playerWorldPos[1] - anchorWorld[1]) > 8) {
      anchorWorld[0] = playerWorldPos[0] + playerFwdWorld[0] * 18;
      anchorWorld[1] = playerWorldPos[1];
      anchorWorld[2] = playerWorldPos[2] + playerFwdWorld[2] * 18;
      physics.clearParticles({ preserveTelemetry: true });
      physics.uploadSolidOccupancy(occGrid);
    }

    physics.step(dtS, { readTelemetry: (frameCounter % 6) === 0 });

    const tex = ctx.getCurrentTexture();
    const fovRad = (fovYDeg * Math.PI) / 180;
    if (stereoActive && overlayCanvas.width >= 2 && leftEye && rightEye && fwdWorld) {
      const lEyeL = toLocal(leftEye);
      const rEyeL = toLocal(rightEye);
      const lTgtL = [lEyeL[0] + fwdWorld[0] * 30, lEyeL[1] + fwdWorld[1] * 30, lEyeL[2] + fwdWorld[2] * 30];
      const rTgtL = [rEyeL[0] + fwdWorld[0] * 30, rEyeL[1] + fwdWorld[1] * 30, rEyeL[2] + fwdWorld[2] * 30];
      const projS = mat4PerspectiveWebGpu(fovRad, halfAspect, 0.15, 260);
      const lVP = mat4Mul(projS, mat4LookAt(lEyeL, lTgtL, cameraUpWorld));
      const rVP = mat4Mul(projS, mat4LookAt(rEyeL, rTgtL, cameraUpWorld));
      renderer.renderStereoFrame({
        colorView: tex.createView(),
        width: overlayCanvas.width,
        height: overlayCanvas.height,
        left: { viewProj: lVP, invViewProj: mat4Invert(lVP), cameraPos: lEyeL },
        right: { viewProj: rVP, invViewProj: mat4Invert(rVP), cameraPos: rEyeL },
        timeS: performance.now() / 1000,
        volIntensity: 1.35,
        occluderMeshes: [],
        drawMpm: true,
        drawVolumetric: true
      });
    } else {
      const eyeL = toLocal(cameraEyeWorld);
      const tgtL = toLocal(cameraTargetWorld);
      const aspect = overlayCanvas.width / Math.max(1, overlayCanvas.height);
      const view = mat4LookAt(eyeL, tgtL, cameraUpWorld);
      const proj = mat4PerspectiveWebGpu(fovRad, aspect, 0.15, 260);
      const viewProj = mat4Mul(proj, view);
      const invViewProj = mat4Invert(viewProj);

      renderer.renderFrame({
        colorView: tex.createView(),
        width: overlayCanvas.width,
        height: overlayCanvas.height,
        viewProj,
        invViewProj,
        cameraPos: eyeL,
        timeS: performance.now() / 1000,
        volIntensity: 1.35,
        occluderMeshes: [],
        drawMpm: true,
        drawVolumetric: true
      });
    }
  }

  function reset() {
    anchorWorld[0] = 0;
    anchorWorld[1] = 0;
    anchorWorld[2] = 0;
    anchorInitialized = false;
    physics.clearParticles();
    physics.uploadSolidOccupancy(occGrid);
  }

  function dispose() {
    window.removeEventListener('resize', resizeCanvas);
    renderer.dispose();
    physics.dispose();
    overlayCanvas.remove();
  }

  return {
    gpu,
    physics,
    renderer,
    overlayCanvas,
    spawnEventBurst,
    updateAndRender,
    reset,
    setEmSensorPreset: (k) => renderer.setEmSensorPreset(k),
    getTelemetry: () => physics.getTelemetry(),
    dispose
  };
}
