// Native WebGPU Chunked Voxel Renderer for ULG-Craft (`src/voxelcraft/voxelRenderer.js`).
//
// Zero Three.js! Consumes `createUlgPbrGpuRenderer` + `buildChunkGeometry` directly.
// Adds dynamic day/night solar cycle, directional soft shadows, and ULG2 EM-spectrum visor.

import { GPU_BUFFER_USAGE } from '@ulg/src/runtime/unified/unifiedAbi.js';
import {
  SOLID_VERTEX_FLOATS,
  createUlgPbrGpuRenderer,
  mat4Invert,
  mat4LookAt,
  mat4Mul,
  mat4PerspectiveWebGpu
} from '../shared/ulgPbrGpuRenderer.js';
import { buildChunkGeometry } from './chunkMesher.js';
import { computeStereoEyePoses, DEFAULT_IPD_M } from '../shared/ulgWebXr.js';

const UNIT_BOX_FACES = [
  { n: [1, 0, 0],  v: [[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]] },
  { n: [-1, 0, 0], v: [[0, 0, 1], [0, 0, 0], [0, 1, 0], [0, 1, 1]] },
  { n: [0, 1, 0],  v: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]] },
  { n: [0, -1, 0], v: [[0, 0, 1], [1, 0, 1], [1, 0, 0], [0, 0, 0]] },
  { n: [0, 0, 1],  v: [[1, 0, 1], [0, 0, 1], [0, 1, 1], [1, 1, 1]] },
  { n: [0, 0, -1], v: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]] }
];

function pushCamBox(verts, idx, eyePos, right, up, fwd, ox, oy, oz, sx, sy, sz, matRowIdx, tempK = 293.15) {
  const xform = (lx, ly, lz) => [
    eyePos[0] + right[0] * lx + up[0] * ly + fwd[0] * lz,
    eyePos[1] + right[1] * lx + up[1] * ly + fwd[1] * lz,
    eyePos[2] + right[2] * lx + up[2] * ly + fwd[2] * lz
  ];
  const nXform = (nx, ny, nz) => [
    right[0] * nx + up[0] * ny + fwd[0] * nz,
    right[1] * nx + up[1] * ny + fwd[1] * nz,
    right[2] * nx + up[2] * ny + fwd[2] * nz
  ];
  for (const f of UNIT_BOX_FACES) {
    const baseV = verts.length / SOLID_VERTEX_FLOATS;
    const wn = nXform(f.n[0], f.n[1], f.n[2]);
    for (let c = 0; c < 4; c += 1) {
      const p = f.v[c];
      const wp = xform(ox + (p[0] - 0.5) * sx, oy + (p[1] - 0.5) * sy, oz + (p[2] - 0.5) * sz);
      verts.push(wp[0], wp[1], wp[2], wn[0], wn[1], wn[2], p[0], p[1], matRowIdx, 1.0, tempK, 0.0);
    }
    // det([right, up, fwd]) = -1 in right-handed lookAt basis, so swap winding to outward CCW
    idx.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
  }
}

function makeBoxLines(x, y, z, col = [0.05, 0.05, 0.07, 0.92]) {
  const e = 0.008;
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
  const sunY = rawY;
  const sl = Math.hypot(sunX, sunY, sunZ) || 1;
  const sunDir = [sunX / sl, sunY / sl, sunZ / sl];
  const enableShadows = rawY > 0.02;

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

  return { sunDir, skyZenith, skyHorizon, groundCol, enableShadows, label: rawY < 0.02 ? 'Night' : (duskF > 0.45 ? 'Sunset' : 'Day') };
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
  const pickVertBuf = device.createBuffer({
    label: 'ulg-craft-pick-vb',
    size: 72 * SOLID_VERTEX_FLOATS * 4,
    usage: GPU_BUFFER_USAGE.VERTEX | GPU_BUFFER_USAGE.COPY_DST
  });
  const pickIdxBuf = device.createBuffer({
    label: 'ulg-craft-pick-ib',
    size: 36 * 3 * 4,
    usage: GPU_BUFFER_USAGE.INDEX | GPU_BUFFER_USAGE.COPY_DST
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

  function render({
    colorView,
    width,
    height,
    eyePos,
    forward,
    timeS,
    heatmapMode = 0,
    targetHit = null,
    equippedPickKey = 'Cu',
    swingPhase = 0,
    extraPointLights = [],
    stereoActive = false,
    ipdM = DEFAULT_IPD_M
  }) {
    flushDirtyChunks(12);

    const opaqueMeshes = [];
    const translucentMeshes = [];
    for (const entry of chunkBuffers.values()) {
      if (entry.opaque) opaqueMeshes.push(entry.opaque);
      if (entry.trans) translucentMeshes.push(entry.trans);
    }

    // Build 3D camera-space held pickaxe viewmodel (pulled closer/smaller to avoid clipping walls in VR)
    const fl = Math.hypot(forward[0], forward[1], forward[2]) || 1;
    const f = [forward[0] / fl, forward[1] / fl, forward[2] / fl];
    let rx = -f[2], ry = 0, rz = f[0];
    const rl = Math.hypot(rx, ry, rz) || 1;
    rx /= rl; rz /= rl;
    const right = [rx, ry, rz];
    const up = [
      right[1] * f[2] - right[2] * f[1],
      right[2] * f[0] - right[0] * f[2],
      right[0] * f[1] - right[1] * f[0]
    ];
    const pVerts = [];
    const pIdx = [];
    const viewAspect = stereoActive && width >= 2
      ? Math.max(0.25, Math.floor(width * 0.5) / Math.max(1, height))
      : (width / Math.max(1, height));
    const swing = Math.sin(swingPhase * Math.PI) * 0.12;
    const woodIdx = world.ids.wood - 1;
    const headIdx = world.bank.getMaterialInfo(equippedPickKey).index;
    const ox = Math.min(0.26, 0.19 * viewAspect) - swing * 0.36;
    const oy = -0.20 - swing * 0.28 + Math.sin(timeS * 2.1) * 0.005;
    const oz = 0.44 - swing * 0.16;
    pushCamBox(pVerts, pIdx, eyePos, right, up, f, ox, oy, oz, 0.029, 0.23, 0.029, woodIdx);
    pushCamBox(pVerts, pIdx, eyePos, right, up, f, ox - 0.024, oy + 0.10, oz + 0.02, 0.17, 0.034, 0.034, headIdx);
    pushCamBox(pVerts, pIdx, eyePos, right, up, f, ox - 0.088, oy + 0.076, oz + 0.032, 0.036, 0.058, 0.032, headIdx);
    const pv = new Float32Array(pVerts);
    const pi = new Uint32Array(pIdx);
    device.queue.writeBuffer(pickVertBuf, 0, pv);
    device.queue.writeBuffer(pickIdxBuf, 0, pi);
    opaqueMeshes.push({ vertexBuf: pickVertBuf, indexBuf: pickIdxBuf, indexCount: pi.length, indexFormat: 'uint32' });

    let lineBuffer = null;
    if (targetHit) {
      const visorPreset = pbr.getEmSensorState?.()?.preset || 'vis';
      const outlineCol = visorPreset === 'vis' ? [0.05, 0.05, 0.07, 0.92] : [0.35, 0.92, 1.0, 0.95];
      const box = makeBoxLines(targetHit.x, targetHit.y, targetHit.z, outlineCol);
      device.queue.writeBuffer(lineBuf, 0, box);
      lineBuffer = { buffer: lineBuf, vertexCount: 24 };
    }

    const atm = computeAtmosphere(timeOfDay);
    const shadowCenter = [
      eyePos[0] + f[0] * 14,
      eyePos[1] - 2.0,
      eyePos[2] + f[2] * 14
    ];
    const pointLights = [
      ...world.getPointLights(eyePos),
      ...(Array.isArray(extraPointLights) ? extraPointLights : [])
    ];
    const fovRad = (65 * Math.PI) / 180;

    if (stereoActive && width >= 2) {
      const poses = computeStereoEyePoses(eyePos, f, [0, 1, 0], ipdM);
      const halfAspect = Math.max(0.25, Math.floor(width * 0.5) / Math.max(1, height));
      const projS = mat4PerspectiveWebGpu(fovRad, halfAspect, 0.12, 240.0);
      const lTgt = [poses.leftEye[0] + poses.forward[0] * 10, poses.leftEye[1] + poses.forward[1] * 10, poses.leftEye[2] + poses.forward[2] * 10];
      const rTgt = [poses.rightEye[0] + poses.forward[0] * 10, poses.rightEye[1] + poses.forward[1] * 10, poses.rightEye[2] + poses.forward[2] * 10];
      const lVP = mat4Mul(projS, mat4LookAt(poses.leftEye, lTgt, poses.up));
      const rVP = mat4Mul(projS, mat4LookAt(poses.rightEye, rTgt, poses.up));
      pbr.renderStereoFrame({
        colorView,
        width,
        height,
        left: { viewProj: lVP, invViewProj: mat4Invert(lVP), cameraPos: poses.leftEye },
        right: { viewProj: rVP, invViewProj: mat4Invert(rVP), cameraPos: poses.rightEye },
        timeS,
        heatmapMode,
        sunDir: atm.sunDir,
        skyZenith: atm.skyZenith,
        skyHorizon: atm.skyHorizon,
        groundCol: atm.groundCol,
        enableShadows: atm.enableShadows,
        shadowCenter,
        shadowExtent: 46.0,
        fogDensity: 0.0072,
        volIntensity: 1.35,
        opaqueMeshes,
        translucentMeshes,
        pointLights,
        lineBuffer,
        drawMpm: true,
        drawVolumetric: true
      });
    } else {
      const aspect = width / Math.max(1, height);
      const target = [eyePos[0] + f[0] * 10, eyePos[1] + f[1] * 10, eyePos[2] + f[2] * 10];
      const view = mat4LookAt(eyePos, target, [0, 1, 0]);
      const proj = mat4PerspectiveWebGpu(fovRad, aspect, 0.15, 240.0);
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
        sunDir: atm.sunDir,
        skyZenith: atm.skyZenith,
        skyHorizon: atm.skyHorizon,
        groundCol: atm.groundCol,
        enableShadows: atm.enableShadows,
        shadowCenter,
        shadowExtent: 46.0,
        fogDensity: 0.0072,
        volIntensity: 1.35,
        opaqueMeshes,
        translucentMeshes,
        pointLights,
        lineBuffer,
        drawMpm: true,
        drawVolumetric: true
      });
    }
  }

  function dispose() {
    for (const entry of chunkBuffers.values()) destroyChunkEntry(entry);
    chunkBuffers.clear();
    try { lineBuf.destroy(); } catch {}
    try { pickVertBuf.destroy(); } catch {}
    try { pickIdxBuf.destroy(); } catch {}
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
