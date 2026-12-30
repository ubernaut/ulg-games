// Native WebGPU Chunked Voxel Renderer for ULG-Craft (`src/voxelcraft/voxelRenderer.js`).
//
// Zero Three.js! Consumes `createUlgPbrGpuRenderer` + `buildChunkGeometry` directly.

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
    flushDirtyChunks(10);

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
    const proj = mat4PerspectiveWebGpu((65 * Math.PI) / 180, aspect, 0.15, 220.0);
    const viewProj = mat4Mul(proj, view);
    const invViewProj = mat4Invert(viewProj);

    pbr.renderFrame({
      colorView,
      width,
      height,
      viewProj,
      invViewProj,
      cameraPos: eyePos,
      timeS,
      heatmapMode,
      sunDir: [0.58, 0.72, 0.38],
      fogDensity: 0.008,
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

  return { render, flushDirtyChunks, dispose };
}
