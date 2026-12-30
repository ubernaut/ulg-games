// Native WebGPU Chunked Voxel Renderer for ULG-Craft (`src/voxelcraft/voxelRenderer.js`).
//
// Zero Three.js! Consumes `createUlgPbrGpuRenderer` + `buildChunkGeometry` directly.
// Adds dynamic day/night solar cycle, directional soft shadows, and ULG2 EM-spectrum visor.

import { GPU_BUFFER_USAGE } from '@ulg/src/runtime/unified/unifiedAbi.js';
import {
  createUlgPbrGpuRenderer,
  mat4Invert,
  mat4LookAt,
  mat4Mul,
  mat4PerspectiveWebGpu
} from '../shared/ulgPbrGpuRenderer.js';
import { buildChunkGeometry } from './chunkMesher.js';

function makeBoxLines(x, y, z, col = [1, 1, 1, 0.9]) {
  const e = 0.015;
  const x0 = x - e, y0 = y - e, z0 = z - e;
  const x1 = x + 1 + e, y1 = y + 1 + e, z1 = z + 1 + e;
  const segs = [
    [x0, y0, z0, x1, y0, z0], [x1, y0, z0, x1, y0, z1], [x1, y0, z1, x0, y0, z1], [x0, y0, z1, x0, y0, z0],
    [x0, y1, z0, x1, y1, z0], [x1, y1, z0, x1, y1, z1], [x1, y1, z1, x0, y1, z1], [x0, y1, z1, x0, y1, z0],
    [x0, y0, z0, x0, y1, z0], [x1, y0, z0, x1, y1, z0], [x1, y0, z1, x1, y1, z1], [x0, y0, z1, x0, y1, z1]
  ];
  const out = new Float32Array(segs.length * 2 * 7);
  let p = 0;
  for (const s of segs) {
    out[p++] = s[0]; out[p++] = s[1]; out[p++] = s[2];
    out[p++] = col[0]; out[p++] = col[1]; out[p++] = col[2]; out[p++] = col[3];
    out[p++] = s[3]; out[p++] = s[4]; out[p++] = s[5];
    out[p++] = col[0]; out[p++] = col[1]; out[p++] = col[2]; out[p++] = col[3];
  }
  return out;
}

function lerp3(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t
  ];
}

function computeAtmosphere(timeOfDay) {
  // 0.0=midnight, 0.25=sunrise, 0.5=noon, 0.75=sunset
  const angle = (timeOfDay - 0.25) * Math.PI * 2;
  const rawY = Math.sin(angle);
  const sunX = Math.cos(angle) * 0.85;
  const sunZ = 0.42;
  const sunY = Math.max(0.08, rawY);
  const sl = Math.hypot(sunX, sunY, sunZ) || 1;
  const sunDir = [sunX / sl, sunY / sl, sunZ / sl];

  const dayF = Math.max(0, Math.min(1, (rawY + 0.12) / 0.55));
  const duskF = Math.max(0, 1 - Math.abs(rawY - 0.08) / 0.28);

  const nightZ = [0.015, 0.025, 0.07];
  const dayZ = [0.11, 0.28, 0.68];
  const sunsetZ = [0.18, 0.16, 0.42];
  const skyZenith = lerp3(lerp3(nightZ, dayZ, dayF), sunsetZ, duskF * 0.7);

  const nightH = [0.04, 0.055, 0.11];
  const dayH = [0.62, 0.76, 0.92];
  const sunsetH = [0.95, 0.46, 0.22];
  const skyHorizon = lerp3(lerp3(nightH, dayH, dayF), sunsetH, duskF * 0.85);

  const nightG = [0.03, 0.03, 0.05];
  const dayG = [0.16, 0.14, 0.12];
  const groundCol = lerp3(nightG, dayG, dayF);

  return { sunDir, skyZenith, skyHorizon, groundCol, label: rawY < 0.02 ? 'Night' : (duskF > 0.45 ? 'Sunset' : 'Day') };
}

export function createVoxelRenderer(device, format, world, physics) {
  const pbr = createUlgPbrGpuRenderer(device, format, physics, {
    transparentCanvas: false,
    enableSky: true,
    label: 'ulg-craft-renderer'
  });

  const chunkBuffers = new Map(); // "cx,cz" -> { opaque, trans }
  const lineBuf = device.createBuffer({
    label: 'ulg-craft-sel-box',
    size: 24 * 28,
    usage: GPU_BUFFER_USAGE.VERTEX | GPU_BUFFER_USAGE.COPY_DST
  });

  let timeOfDay = 0.34; // Bright late-morning angle casting crisp shadows across furnace & arch

  function uploadMesh(verts, indices, label) {
    if (!verts || verts.length === 0 || !indices || indices.length === 0) return null;
    const vertexBuf = device.createBuffer({
      label: `${label}-vb`,
      size: Math.max(64, verts.byteLength),
      usage: GPU_BUFFER_USAGE.VERTEX | GPU_BUFFER_USAGE.COPY_DST
    });
    device.queue.writeBuffer(vertexBuf, 0, verts);
    const indexBuf = device.createBuffer({
      label: `${label}-ib`,
      size: Math.max(64, indices.byteLength),
      usage: GPU_BUFFER_USAGE.INDEX | GPU_BUFFER_USAGE.COPY_DST
    });
    device.queue.writeBuffer(indexBuf, 0, indices);
    return { vertexBuf, indexBuf, indexCount: indices.length, indexFormat: 'uint32' };
  }

  function destroyChunkEntry(entry) {
    if (!entry) return;
    for (const part of [entry.opaque, entry.trans]) {
      if (!part) continue;
      try { part.vertexBuf.destroy(); } catch {}
      try { part.indexBuf.destroy(); } catch {}
    }
  }

  function flushDirtyChunks(maxPerFrame = 8) {
    let built = 0;
    for (const key of [...world.dirtyChunks]) {
      if (built >= maxPerFrame) break;
      world.dirtyChunks.delete(key);
      const [cx, cz] = key.split(',').map(Number);
      const geo = buildChunkGeometry(world, cx, cz);
      destroyChunkEntry(chunkBuffers.get(key));
      chunkBuffers.set(key, {
        opaque: uploadMesh(geo.opaqueVerts, geo.opaqueIdx, `chunk-${key}-op`),
        trans: uploadMesh(geo.transVerts, geo.transIdx, `chunk-${key}-tr`)
      });
      built += 1;
    }
    return built;
  }

  function render({ colorView, width, height, eyePos, forward, timeS, heatmapMode = 0, targetHit = null }) {
    flushDirtyChunks(12);

    const opaqueMeshes = [];
    const translucentMeshes = [];
    for (const entry of chunkBuffers.values()) {
      if (entry.opaque) opaqueMeshes.push(entry.opaque);
      if (entry.trans) translucentMeshes.push(entry.trans);
    }

    let lineBuffer = null;
    if (targetHit) {
      const box = makeBoxLines(targetHit.x, targetHit.y, targetHit.z, [1.0, 0.92, 0.35, 0.95]);
      device.queue.writeBuffer(lineBuf, 0, box);
      lineBuffer = { buffer: lineBuf, vertexCount: 24 };
    }

    const aspect = width / Math.max(1, height);
    const target = [eyePos[0] + forward[0] * 10, eyePos[1] + forward[1] * 10, eyePos[2] + forward[2] * 10];
    const view = mat4LookAt(eyePos, target, [0, 1, 0]);
    const proj = mat4PerspectiveWebGpu((65 * Math.PI) / 180, aspect, 0.15, 240.0);
    const viewProj = mat4Mul(proj, view);
    const invViewProj = mat4Invert(viewProj);

    const atm = computeAtmosphere(timeOfDay);
    const shadowCenter = [
      eyePos[0] + forward[0] * 14,
      eyePos[1] - 2.0,
      eyePos[2] + forward[2] * 14
    ];

    pbr.renderFrame({
      colorView,
      width,
      height,
      viewProj,
      invViewProj,
      cameraPos: eyePos,
      timeS,
      heatmapMode,
      sunDir: atm.sunDir,
      skyZenith: atm.skyZenith,
      skyHorizon: atm.skyHorizon,
      groundCol: atm.groundCol,
      shadowCenter,
      shadowExtent: 46.0,
      fogDensity: 0.0072,
      volIntensity: 1.35,
      opaqueMeshes,
      translucentMeshes,
      lineBuffer,
      drawMpm: true,
      drawVolumetric: true
    });
  }

  function dispose() {
    for (const entry of chunkBuffers.values()) destroyChunkEntry(entry);
    chunkBuffers.clear();
    try { lineBuf.destroy(); } catch {}
    pbr.dispose();
  }

  return {
    render,
    flushDirtyChunks,
    setTimeOfDay: (v) => { timeOfDay = ((Number(v) || 0) % 1 + 1) % 1; return computeAtmosphere(timeOfDay).label; },
    getTimeOfDay: () => timeOfDay,
    getAtmosphereLabel: () => computeAtmosphere(timeOfDay).label,
    setEmSensorPreset: (presetKey) => pbr.setEmSensorPreset(presetKey),
    getEmSensorState: () => pbr.getEmSensorState(),
    dispose
  };
}
