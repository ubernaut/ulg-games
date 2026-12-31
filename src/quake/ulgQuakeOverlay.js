// ULG-Quake Live WebGPU Multiphysics + Depth-Occluded Overlay (`src/quake/ulgQuakeOverlay.js`).
//
// Stacks a transparent pointer-events:none WebGPU canvas over Quake's Three.js canvas:
//   - Runs ULG2 `SpatialWorldGpu` + `UnifiedMlsMpmContinuumGpu` + `CompressibleMultiphaseFvmGpu`
//     + `Gate2ChemistryOperatorGpu` live every frame
//   - Transforms Quake's Three.js camera (`viewMatrix`, `projectionMatrix`) exactly into
//     ULG SI meter space with WebGPU clip-Z in [0, 1]
//   - Draws intact BSP depth-only occluder + live zero-readback GPU MPM rubble/molten debris
//     + depth-occluded volumetric FVM fireballs/shockwaves/steam!

import { GPU_BUFFER_USAGE } from '@ulg/src/runtime/unified/unifiedAbi.js';
import { initUlgWebGpu } from '../shared/ulgGpuContext.js';
import { createUlgGamePhysicsWorld } from '../shared/ulgPhysicsBridge.js';
import {
  createUlgPbrGpuRenderer,
  mat4Invert,
  mat4LookAt,
  mat4Mul,
  mat4PerspectiveWebGpu
} from '../shared/ulgPbrGpuRenderer.js';
import {
  getQuakeMaterialBank,
  quakeToUlgPos,
  quakeDirToUlgDir
} from './ulgQuakeMaterials.js';
import { computeStereoEyePoses, DEFAULT_IPD_M } from '../shared/ulgWebXr.js';

export const QUAKE_OCC_DIMS = [48, 24, 48];
export const QUAKE_OCC_CELL_M = 1.0;

export async function createQuakeUlgOverlay({ destructionManager, container = document.body } = {}) {
  const gpu = await initUlgWebGpu({ label: 'ulg-quake-webgpu', optionalFeatures: ['shader-f16'] });
  const materialBank = getQuakeMaterialBank();

  const overlayCanvas = document.createElement('canvas');
  overlayCanvas.id = 'ulg-quake-overlay';
  // Clip bottom 20% so flying shrapnel stays cleanly behind Quake's status bar HUD (y=576/720)
  overlayCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:5;clip-path:inset(0 0 20% 0);';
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
  ctx.configure({
    device: gpu.device,
    format,
    alphaMode: 'premultiplied'
  });

  const halfW = (QUAKE_OCC_DIMS[0] * QUAKE_OCC_CELL_M) * 0.5;
  const maxH = QUAKE_OCC_DIMS[1] * QUAKE_OCC_CELL_M;
  const halfD = (QUAKE_OCC_DIMS[2] * QUAKE_OCC_CELL_M) * 0.5;

  const physics = createUlgGamePhysicsWorld(gpu.device, {
    label: 'ulg-quake-physics',
    materialBank,
    domainMinM: [-halfW, -2.0, -halfD],
    domainMaxM: [halfW, maxH - 2.0, halfD],
    fluidGridDims: [16, 10, 16],
    mpmGridDims: [24, 14, 24],
    mpmCapacity: 1536,
    occGridDims: QUAKE_OCC_DIMS,
    occCellSizeM: QUAKE_OCC_CELL_M,
    gravityY: -9.81,
    mpmSubsteps: 6,
    enableChemistry: true
  });

  const renderer = createUlgPbrGpuRenderer(gpu.device, format, physics, {
    transparentCanvas: true,
    enableSky: false,
    label: 'ulg-quake-renderer'
  });

  // Wire destruction manager callbacks straight into ULG2 GPU buffers
  destructionManager.setCallbacks({
    onCarved(occGrid) {
      physics.uploadSolidOccupancy(occGrid);
    },
    onSpawnDebris({ matKey, positions, velocities, tempK, radiusM }) {
      physics.spawnMpmCluster({
        positions,
        velocities,
        matKeyOrId: matKey,
        tempK,
        radiusM: radiusM ?? 0.048,
        massScale: 1.0,
        damageInit: 0.65
      });
    },
    onBlastFluid({ posM, radiusM, energyJ, peakPressurePa, heatJ }) {
      physics.injectBlastAndThermal({
        posM,
        radiusM,
        energyJ,
        peakPressurePa,
        heatJ,
        impulseScale: 0.00025
      });
    }
  });

  // Dynamic depth-only BSP occluder vertex buffer & plasma arc line buffer
  let occBuf = null;
  let occVertCount = 0;
  let lastOccSyncTime = -10;
  let lastOccCarved = -1;
  let lineBuf = null;

  function syncOccluder(cameraOriginQ, nowS) {
    const stats = destructionManager.getStats();
    if (occBuf && stats.carvedCellCount === lastOccCarved && nowS - lastOccSyncTime < 1.0) return;
    const tris = destructionManager.buildOccluderTrianglesUlg(cameraOriginQ, 950, 5000);
    if (tris.length < 9) {
      occVertCount = 0;
      return;
    }
    const byteSize = Math.max(64, tris.byteLength);
    if (!occBuf || occBuf.size < byteSize) {
      try { occBuf?.destroy?.(); } catch {}
      occBuf = gpu.device.createBuffer({
        label: 'ulg-quake-bsp-occluder',
        size: Math.ceil(byteSize * 1.25),
        usage: GPU_BUFFER_USAGE.VERTEX | GPU_BUFFER_USAGE.COPY_DST
      });
    }
    gpu.device.queue.writeBuffer(occBuf, 0, tris);
    occVertCount = Math.floor(tris.length / 3);
    lastOccSyncTime = nowS;
    lastOccCarved = stats.carvedCellCount;
  }

  let frameCounter = 0;
  function updateAndRender({
    dtS = 1 / 60,
    vieworgQ,
    vpnQ,
    vupQ,
    fovYDeg = 60,
    entityProbesQ = null,
    clipBottomHud = true,
    clipBottomHudPx = 0,
    stereoActive = false,
    ipdM = DEFAULT_IPD_M
  }) {
    if (gpu.lost) return [];
    frameCounter += 1;
    const nowS = performance.now() / 1000;
    overlayCanvas.style.clipPath = clipBottomHudPx > 0
      ? `inset(0 0 ${clipBottomHudPx}px 0)`
      : (clipBottomHud ? 'inset(0 0 20% 0)' : 'none');

    const offQ = destructionManager.originOffsetQ;
    if (Array.isArray(entityProbesQ) && entityProbesQ.length > 0) {
      physics.setFluidProbes(entityProbesQ.map((q) => quakeToUlgPos(q, offQ)));
    }

    // Step live ULG2 LawGraph GPU multiphysics (async compact readback every 6 frames)
    physics.step(dtS, { readTelemetry: (frameCounter % 6) === 0 });
    syncOccluder(vieworgQ, nowS);

    const arcVerts = destructionManager.buildActiveArcLinesUlg(dtS);
    let linePayload = null;
    if (arcVerts.length >= 14) {
      const byteSize = Math.max(64, arcVerts.byteLength);
      if (!lineBuf || lineBuf.size < byteSize) {
        try { lineBuf?.destroy?.(); } catch {}
        lineBuf = gpu.device.createBuffer({
          label: 'ulg-quake-arc-lines',
          size: Math.ceil(byteSize * 1.5),
          usage: GPU_BUFFER_USAGE.VERTEX | GPU_BUFFER_USAGE.COPY_DST
        });
      }
      gpu.device.queue.writeBuffer(lineBuf, 0, arcVerts);
      linePayload = { buffer: lineBuf, vertexCount: Math.floor(arcVerts.length / 7) };
    }

    const eyeU = quakeToUlgPos(vieworgQ, offQ);
    const fwdU = quakeDirToUlgDir(vpnQ);
    const upU = quakeDirToUlgDir(vupQ);
    const nearM = 4 / 37.5;
    const farM = 4096 / 37.5;
    const fovRad = (fovYDeg * Math.PI) / 180;
    const occluderMeshes = occBuf && occVertCount > 0 ? [{ vertexBuf: occBuf, vertexCount: occVertCount }] : [];
    const tex = ctx.getCurrentTexture();

    if (stereoActive && overlayCanvas.width >= 2) {
      const poses = computeStereoEyePoses(eyeU, fwdU, upU, ipdM);
      const halfAspect = Math.max(0.25, Math.floor(overlayCanvas.width * 0.5) / Math.max(1, overlayCanvas.height));
      const projS = mat4PerspectiveWebGpu(fovRad, halfAspect, nearM, farM);
      const lTgt = [poses.leftEye[0] + poses.forward[0] * 10, poses.leftEye[1] + poses.forward[1] * 10, poses.leftEye[2] + poses.forward[2] * 10];
      const rTgt = [poses.rightEye[0] + poses.forward[0] * 10, poses.rightEye[1] + poses.forward[1] * 10, poses.rightEye[2] + poses.forward[2] * 10];
      const lVP = mat4Mul(projS, mat4LookAt(poses.leftEye, lTgt, poses.up));
      const rVP = mat4Mul(projS, mat4LookAt(poses.rightEye, rTgt, poses.up));
      renderer.renderStereoFrame({
        colorView: tex.createView(),
        width: overlayCanvas.width,
        height: overlayCanvas.height,
        left: { viewProj: lVP, invViewProj: mat4Invert(lVP), cameraPos: poses.leftEye },
        right: { viewProj: rVP, invViewProj: mat4Invert(rVP), cameraPos: poses.rightEye },
        timeS: nowS,
        volIntensity: 1.25,
        occluderMeshes,
        lineBuffer: linePayload,
        drawMpm: true,
        drawVolumetric: true
      });
    } else {
      const targetU = [eyeU[0] + fwdU[0] * 10, eyeU[1] + fwdU[1] * 10, eyeU[2] + fwdU[2] * 10];
      const aspect = overlayCanvas.width / Math.max(1, overlayCanvas.height);
      const view = mat4LookAt(eyeU, targetU, upU);
      const proj = mat4PerspectiveWebGpu(fovRad, aspect, nearM, farM);
      const viewProj = mat4Mul(proj, view);
      const invViewProj = mat4Invert(viewProj);

      renderer.renderFrame({
        colorView: tex.createView(),
        width: overlayCanvas.width,
        height: overlayCanvas.height,
        viewProj,
        invViewProj,
        cameraPos: eyeU,
        timeS: nowS,
        volIntensity: 1.25,
        occluderMeshes,
        lineBuffer: linePayload,
        drawMpm: true,
        drawVolumetric: true
      });
    }
    return physics.getFluidProbes();
  }

  function recenterPhysicsWindow(centerQ) {
    destructionManager.setOriginOffsetQ([centerQ[0], centerQ[1], centerQ[2] - 120]);
    physics.clearParticles();
    physics.uploadSolidOccupancy(destructionManager.occGrid);
    lastOccSyncTime = -10;
  }

  function dispose() {
    window.removeEventListener('resize', resizeCanvas);
    try { occBuf?.destroy?.(); } catch {}
    try { lineBuf?.destroy?.(); } catch {}
    renderer.dispose();
    physics.dispose();
    overlayCanvas.remove();
  }

  return {
    gpu,
    physics,
    renderer,
    overlayCanvas,
    updateAndRender,
    recenterPhysicsWindow,
    setEmSensorPreset: (presetKey) => renderer.setEmSensorPreset(presetKey),
    getTelemetry: () => physics.getTelemetry(),
    dispose
  };
}
