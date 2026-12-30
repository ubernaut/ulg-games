// Native WebGPU 3D Cutaway Fortress Renderer (`src/fortress/fortressRenderer.js`).
//
// Zero Three.js! Renders:
//   - Z-level sliced mountainside fortress using ULG2 Cook-Torrance GGX PBR + complex (n,k) Fresnel
//   - Articulated 3D voxel-sculpture dwarves (boots, tunic, beard, helmet/pickaxe)
//   - Designation wireframes (amber = Mine, cyan = Pillar, green = Chop) & loose item cubes
//   - Live zero-readback GPU MLS-MPM cave-in boulders & molten metal + volumetric FVM steam/fire

import { GPU_BUFFER_USAGE } from '@ulg/src/runtime/unified/unifiedAbi.js';
import {
  SOLID_VERTEX_FLOATS,
  createUlgPbrGpuRenderer,
  mat4Invert,
  mat4LookAt,
  mat4Mul,
  mat4PerspectiveWebGpu
} from '../shared/ulgPbrGpuRenderer.js';
import {
  DESIG_CHOP,
  DESIG_MINE,
  DESIG_PILLAR,
  FW_X,
  FW_Y,
  FW_Z
} from './fortressWorld.js';

const FACES = [
  { n: [1, 0, 0],  verts: [[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]], uvs: [[0, 0], [1, 0], [1, 1], [0, 1]] },
  { n: [-1, 0, 0], verts: [[0, 0, 1], [0, 0, 0], [0, 1, 0], [0, 1, 1]], uvs: [[0, 0], [1, 0], [1, 1], [0, 1]] },
  { n: [0, 1, 0],  verts: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], uvs: [[0, 0], [1, 0], [1, 1], [0, 1]] },
  { n: [0, -1, 0], verts: [[0, 0, 1], [1, 0, 1], [1, 0, 0], [0, 0, 0]], uvs: [[0, 0], [1, 0], [1, 1], [0, 1]] },
  { n: [0, 0, 1],  verts: [[1, 0, 1], [0, 0, 1], [0, 1, 1], [1, 1, 1]], uvs: [[0, 0], [1, 0], [1, 1], [0, 1]] },
  { n: [0, 0, -1], verts: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], uvs: [[0, 0], [1, 0], [1, 1], [0, 1]] }
];

function pushBox(verts, indices, cx, cy, cz, sx, sy, sz, matRowIdx, tempK = 293.15, ao = 1.0) {
  const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
  const x0 = cx - hx, y0 = cy - hy, z0 = cz - hz;
  for (let f = 0; f < 6; f += 1) {
    const face = FACES[f];
    const baseV = verts.length / SOLID_VERTEX_FLOATS;
    for (let c = 0; c < 4; c += 1) {
      const v = face.verts[c];
      verts.push(
        x0 + v[0] * sx, y0 + v[1] * sy, z0 + v[2] * sz,
        face.n[0], face.n[1], face.n[2],
        face.uvs[c][0], face.uvs[c][1],
        matRowIdx, ao, tempK, 0.0
      );
    }
    indices.push(baseV, baseV + 2, baseV + 1, baseV, baseV + 3, baseV + 2);
  }
}

function pushWireBox(lines, x, y, z, col) {
  const e = 0.03;
  const x0 = x - e, y0 = y - e, z0 = z - e;
  const x1 = x + 1 + e, y1 = y + 1 + e, z1 = z + 1 + e;
  const segs = [
    [x0, y0, z0, x1, y0, z0], [x1, y0, z0, x1, y0, z1], [x1, y0, z1, x0, y0, z1], [x0, y0, z1, x0, y0, z0],
    [x0, y1, z0, x1, y1, z0], [x1, y1, z0, x1, y1, z1], [x1, y1, z1, x0, y1, z1], [x0, y1, z1, x0, y1, z0],
    [x0, y0, z0, x0, y1, z0], [x1, y0, z0, x1, y1, z0], [x1, y0, z1, x1, y1, z1], [x0, y0, z1, x0, y1, z1]
  ];
  for (const s of segs) {
    lines.push(s[0], s[1], s[2], col[0], col[1], col[2], col[3]);
    lines.push(s[3], s[4], s[5], col[0], col[1], col[2], col[3]);
  }
}

export function createFortressRenderer(device, format, world, physics) {
  const pbr = createUlgPbrGpuRenderer(device, format, physics, {
    transparentCanvas: false,
    enableSky: true,
    label: 'ulg-fortress-renderer'
  });

  let opaquePart = null;
  let transPart = null;
  let dynPart = null;
  let lineBuf = null;
  let lastBuiltZ = -1;

  function makeGpuMesh(verts, indices, label) {
    if (!verts.length || !indices.length) return null;
    const vf = new Float32Array(verts);
    const id = new Uint32Array(indices);
    const vertexBuf = device.createBuffer({
      label: `${label}-vb`,
      size: Math.max(64, vf.byteLength),
      usage: GPU_BUFFER_USAGE.VERTEX | GPU_BUFFER_USAGE.COPY_DST
    });
    device.queue.writeBuffer(vertexBuf, 0, vf);
    const indexBuf = device.createBuffer({
      label: `${label}-ib`,
      size: Math.max(64, id.byteLength),
      usage: GPU_BUFFER_USAGE.INDEX | GPU_BUFFER_USAGE.COPY_DST
    });
    device.queue.writeBuffer(indexBuf, 0, id);
    return { vertexBuf, indexBuf, indexCount: id.length, indexFormat: 'uint32' };
  }

  function destroyPart(part) {
    if (!part) return;
    try { part.vertexBuf.destroy(); } catch {}
    try { part.indexBuf.destroy(); } catch {}
  }

  function rebuildWorldSlice(activeZ) {
    const oVerts = [], oIdx = [];
    const tVerts = [], tIdx = [];
    const lines = [];
    const maxY = Math.max(1, Math.min(FW_Y, activeZ + 1));

    for (let z = 0; z < FW_Z; z += 1) {
      for (let y = 0; y < maxY; y += 1) {
        for (let x = 0; x < FW_X; x += 1) {
          const m = world.getMat(x, y, z);
          const des = world.getDesig(x, y, z);
          if (des === DESIG_MINE) pushWireBox(lines, x, y, z, [1.0, 0.72, 0.14, 0.95]);
          else if (des === DESIG_PILLAR) pushWireBox(lines, x, y, z, [0.22, 0.85, 1.0, 0.95]);
          else if (des === DESIG_CHOP) pushWireBox(lines, x, y, z, [0.35, 0.92, 0.45, 0.95]);
          if (m === 0) continue;

          const tempK = world.getTemp(x, y, z);
          const stressR = world.getStress(x, y, z);
          const isWater = m === world.ids.water && tempK >= 273.15;
          const targetV = isWater ? tVerts : oVerts;
          const targetI = isWater ? tIdx : oIdx;

          for (let f = 0; f < 6; f += 1) {
            const face = FACES[f];
            const nx = x + face.n[0], ny = y + face.n[1], nz = z + face.n[2];
            if (ny < 0) continue;
            const nb = ny >= maxY ? 0 : world.getMat(nx, ny, nz);
            const nbWater = nb === world.ids.water && ny < maxY && world.getTemp(nx, ny, nz) >= 273.15;
            if (!isWater && nb !== 0 && !nbWater) continue;
            if (isWater && (nb === m || (nb !== 0 && !nbWater))) continue;

            const baseV = targetV.length / SOLID_VERTEX_FLOATS;
            const sliceDim = ny >= maxY && f === 2 ? 0.94 : 1.0;
            const aoBase = f === 2 ? 1.0 : (f === 3 ? 0.65 : 0.84);
            for (let c = 0; c < 4; c += 1) {
              const v = face.verts[c];
              targetV.push(
                x + v[0], y + v[1] - (isWater && f === 2 && v[1] === 1 ? 0.14 : 0), z + v[2],
                face.n[0], face.n[1], face.n[2],
                face.uvs[c][0], face.uvs[c][1],
                m - 1, aoBase * sliceDim, tempK, stressR
              );
            }
            targetI.push(baseV, baseV + 2, baseV + 1, baseV, baseV + 3, baseV + 2);
          }
        }
      }
    }

    destroyPart(opaquePart);
    destroyPart(transPart);
    opaquePart = makeGpuMesh(oVerts, oIdx, 'fortress-op');
    transPart = makeGpuMesh(tVerts, tIdx, 'fortress-tr');

    try { lineBuf?.destroy?.(); } catch {}
    if (lines.length > 0) {
      const lf = new Float32Array(lines);
      lineBuf = {
        buffer: device.createBuffer({
          label: 'fortress-desig-lines',
          size: Math.max(64, lf.byteLength),
          usage: GPU_BUFFER_USAGE.VERTEX | GPU_BUFFER_USAGE.COPY_DST
        }),
        vertexCount: lf.length / 7
      };
      device.queue.writeBuffer(lineBuf.buffer, 0, lf);
    } else {
      lineBuf = null;
    }

    world.clearDirty();
    lastBuiltZ = activeZ;
  }

  function buildDynamicMeshes(dwarves, activeZ) {
    const verts = [], idx = [];
    const woodIdx = (world.ids.wood - 1);
    const ironIdx = (world.ids.iron - 1);

    for (const d of dwarves) {
      if (d.pos[1] > activeZ + 1.5) continue;
      const matRow = world.bank.getMaterialInfo(d.matKey).index;
      const bob = Math.abs(Math.sin(d.animPhase)) * 0.08;
      const x = d.pos[0], y = d.pos[1], z = d.pos[2];
      // Boots, sturdy torso tunic, head, beard, helmet & tool
      pushBox(verts, idx, x, y + 0.16, z, 0.34, 0.32, 0.28, woodIdx, 293.15, 0.9);
      pushBox(verts, idx, x, y + 0.56 + bob, z, 0.44, 0.48, 0.34, matRow, 293.15, 1.0);
      pushBox(verts, idx, x, y + 0.96 + bob, z, 0.32, 0.30, 0.30, (world.ids.clay - 1), 293.15, 1.0);
      pushBox(verts, idx, x, y + 1.15 + bob, z, 0.36, 0.12, 0.34, ironIdx, 293.15, 1.0);
      // Beard
      pushBox(verts, idx, x + Math.sin(d.facing) * 0.16, y + 0.80 + bob, z + Math.cos(d.facing) * 0.16, 0.24, 0.24, 0.10, (world.ids.au - 1), 293.15, 0.95);
    }

    for (const item of world.looseItems) {
      if (item.y > activeZ + 1.2) continue;
      const matRow = world.bank.getMaterialInfo(item.matKey).index;
      pushBox(verts, idx, item.x, item.y + 0.18, item.z, 0.30, 0.30, 0.30, matRow, item.kind === 'ingot' ? 980 : 293.15, 1.0);
    }

    destroyPart(dynPart);
    dynPart = makeGpuMesh(verts, idx, 'fortress-dyn');
  }

  function render({ colorView, width, height, cameraEye, cameraTarget, activeZ, dwarves, timeS, heatmapMode = 0 }) {
    if (world.dirty || lastBuiltZ !== activeZ) {
      rebuildWorldSlice(activeZ);
    }
    buildDynamicMeshes(dwarves, activeZ);

    const aspect = width / Math.max(1, height);
    const view = mat4LookAt(cameraEye, cameraTarget, [0, 1, 0]);
    const proj = mat4PerspectiveWebGpu((50 * Math.PI) / 180, aspect, 0.25, 180.0);
    const viewProj = mat4Mul(proj, view);
    const invViewProj = mat4Invert(viewProj);

    const opaqueMeshes = [];
    if (opaquePart) opaqueMeshes.push(opaquePart);
    if (dynPart) opaqueMeshes.push(dynPart);

    pbr.renderFrame({
      colorView,
      width,
      height,
      viewProj,
      invViewProj,
      cameraPos: cameraEye,
      timeS,
      heatmapMode,
      cutawayMaxY: activeZ + 2,
      sunDir: [0.55, 0.78, 0.48],
      fogDensity: 0.006,
      volIntensity: 1.4,
      skyZenith: [0.09, 0.16, 0.36],
      skyHorizon: [0.38, 0.46, 0.62],
      groundCol: [0.12, 0.10, 0.09],
      opaqueMeshes,
      translucentMeshes: transPart ? [transPart] : [],
      lineBuffer: lineBuf,
      drawMpm: true,
      drawVolumetric: true
    });
  }

  function dispose() {
    destroyPart(opaquePart);
    destroyPart(transPart);
    destroyPart(dynPart);
    try { lineBuf?.buffer?.destroy?.(); } catch {}
    pbr.dispose();
  }

  return { render, dispose };
}
