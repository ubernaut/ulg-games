// Native WebGPU 3D Cutaway Fortress Renderer (`src/fortress/fortressRenderer.js`).
//
// Zero Three.js! Renders:
//   - 44x24x44 Z-level sliced mountainside fortress using ULG2 Cook-Torrance GGX PBR + soft shadows
//   - Articulated 3D dwarves (swinging legs/arms, beard, helmet, held tool, carried block!)
//   - Stairwell rungs, workshops, floodgates, designation wireframes & drag-box preview
//   - Live zero-readback GPU MLS-MPM cave-in boulders & volumetric FVM steam/fire
//   - Exact ray-plane Z-slice picking + ULG2 EM-spectrum visor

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
  DESIG_CHANNEL,
  DESIG_CHOP,
  DESIG_MINE,
  DESIG_PILLAR,
  DESIG_STAIR,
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
  let staticLines = [];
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
          else if (des === DESIG_STAIR) pushWireBox(lines, x, y, z, [0.85, 0.48, 1.0, 0.95]);
          else if (des === DESIG_CHANNEL) pushWireBox(lines, x, y, z, [0.28, 0.65, 1.0, 0.95]);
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

    // Highlight stairwell rungs in wireframe for instant visual clarity
    for (let y = 6; y <= Math.min(13, maxY - 1); y += 1) {
      if (world.isStair(18, y, 18)) pushWireBox(lines, 18, y, 18, [0.88, 0.56, 1.0, 0.85]);
    }

    destroyPart(opaquePart);
    destroyPart(transPart);
    opaquePart = makeGpuMesh(oVerts, oIdx, 'fortress-op');
    transPart = makeGpuMesh(tVerts, tIdx, 'fortress-tr');
    staticLines = lines;

    world.clearDirty();
    lastBuiltZ = activeZ;
  }

  function buildDynamicMeshes(dwarves, activeZ) {
    const verts = [], idx = [];
    const woodIdx = world.ids.wood - 1;
    const ironIdx = world.ids.iron - 1;
    const goldIdx = world.ids.au - 1;
    const clayIdx = world.ids.clay - 1;

    // Stairwell wooden ladder rungs inside shaft (18, y, 18)
    for (let y = 6; y <= Math.min(13, activeZ); y += 1) {
      if (world.isStair(18, y, 18)) {
        pushBox(verts, idx, 18.5, y + 0.25, 18.18, 0.62, 0.08, 0.08, woodIdx, 293.15, 0.9);
        pushBox(verts, idx, 18.5, y + 0.72, 18.18, 0.62, 0.08, 0.08, woodIdx, 293.15, 0.9);
      }
    }

    for (const d of dwarves) {
      if (d.pos[1] > activeZ + 1.5) continue;
      const matRow = world.bank.getMaterialInfo(d.matKey).index;
      const toolRow = world.bank.getMaterialInfo(d.toolKey || 'Fe').index;
      const moving = d.path && d.path.length > 0;
      const swing = moving ? Math.sin(d.animPhase) * 0.14 : Math.sin(d.animPhase * 0.35) * 0.02;
      const bob = moving ? Math.abs(Math.sin(d.animPhase)) * 0.08 : 0;
      const x = d.pos[0], y = d.pos[1], z = d.pos[2];
      const fx = Math.sin(d.facing), fz = Math.cos(d.facing);
      const rx = fz, rz = -fx;

      // Swinging legs/boots
      pushBox(verts, idx, x + rx * 0.11 + fx * swing, y + 0.15, z + rz * 0.11 + fz * swing, 0.16, 0.30, 0.18, woodIdx, 293.15, 0.9);
      pushBox(verts, idx, x - rx * 0.11 - fx * swing, y + 0.15, z - rz * 0.11 - fz * swing, 0.16, 0.30, 0.18, woodIdx, 293.15, 0.9);
      // Sturdy torso tunic
      pushBox(verts, idx, x, y + 0.54 + bob, z, 0.44, 0.46, 0.32, matRow, 293.15, 1.0);
      // Swinging arms
      pushBox(verts, idx, x + rx * 0.28 - fx * swing, y + 0.56 + bob, z + rz * 0.28 - fz * swing, 0.14, 0.34, 0.14, matRow, 293.15, 0.95);
      pushBox(verts, idx, x - rx * 0.28 + fx * swing, y + 0.56 + bob, z - rz * 0.28 + fz * swing, 0.14, 0.34, 0.14, matRow, 293.15, 0.95);
      // Held tool (pickaxe / hammer / copper mug)
      pushBox(verts, idx, x - rx * 0.32 + fx * (0.20 + swing), y + 0.64 + bob, z - rz * 0.32 + fz * (0.20 + swing), 0.08, 0.36, 0.08, woodIdx, 293.15, 0.95);
      pushBox(verts, idx, x - rx * 0.32 + fx * (0.28 + swing), y + 0.80 + bob, z - rz * 0.32 + fz * (0.28 + swing), 0.24, 0.09, 0.09, toolRow, 293.15, 1.0);
      // Head, helmet & beard
      pushBox(verts, idx, x, y + 0.94 + bob, z, 0.32, 0.30, 0.30, clayIdx, 293.15, 1.0);
      pushBox(verts, idx, x, y + 1.13 + bob, z, 0.36, 0.12, 0.34, ironIdx, 293.15, 1.0);
      pushBox(verts, idx, x + fx * 0.17, y + 0.78 + bob, z + fz * 0.17, 0.24, 0.24, 0.10, goldIdx, 293.15, 0.95);
      // Carried block visible above arms when hauling!
      if (d.carrying) {
        const carryRow = world.bank.getMaterialInfo(d.carrying).index;
        pushBox(verts, idx, x + fx * 0.34, y + 0.68 + bob, z + fz * 0.34, 0.28, 0.28, 0.28, carryRow, 293.15, 1.0);
      }
    }

    for (const item of world.looseItems) {
      if (item.y > activeZ + 1.2) continue;
      const matRow = world.bank.getMaterialInfo(item.matKey).index;
      pushBox(verts, idx, item.x, item.y + 0.18, item.z, 0.30, 0.30, 0.30, matRow, item.kind === 'ingot' ? 980 : 293.15, 1.0);
    }

    destroyPart(dynPart);
    dynPart = makeGpuMesh(verts, idx, 'fortress-dyn');
  }

  function pickVoxelOnSlice(ndcX, ndcY, sliceY, invViewProj, cameraEye) {
    const pFar = [
      invViewProj[0] * ndcX + invViewProj[4] * ndcY + invViewProj[8] + invViewProj[12],
      invViewProj[1] * ndcX + invViewProj[5] * ndcY + invViewProj[9] + invViewProj[13],
      invViewProj[2] * ndcX + invViewProj[6] * ndcY + invViewProj[10] + invViewProj[14],
      invViewProj[3] * ndcX + invViewProj[7] * ndcY + invViewProj[11] + invViewProj[15]
    ];
    const invW = 1 / Math.max(1e-5, pFar[3]);
    const dx = pFar[0] * invW - cameraEye[0];
    const dy = pFar[1] * invW - cameraEye[1];
    const dz = pFar[2] * invW - cameraEye[2];
    if (Math.abs(dy) < 1e-5) return null;
    const t = (sliceY + 0.5 - cameraEye[1]) / dy;
    if (t <= 0) return null;
    const wx = Math.floor(cameraEye[0] + dx * t);
    const wz = Math.floor(cameraEye[2] + dz * t);
    if (wx < 0 || wx >= FW_X || wz < 0 || wz >= FW_Z) return null;
    return [wx, sliceY, wz];
  }

  let lastInvVP = null;
  let lastEye = [22, 24, 42];

  function render({
    colorView,
    width,
    height,
    cameraEye,
    cameraTarget,
    activeZ,
    dwarves,
    timeS,
    heatmapMode = 0,
    dragBox = null
  }) {
    if (world.dirty || lastBuiltZ !== activeZ) {
      rebuildWorldSlice(activeZ);
    }
    buildDynamicMeshes(dwarves, activeZ);

    const frameLines = dragBox ? staticLines.slice() : staticLines;
    if (dragBox) {
      const ax = Math.min(dragBox.x0, dragBox.x1), bx = Math.max(dragBox.x0, dragBox.x1);
      const az = Math.min(dragBox.z0, dragBox.z1), bz = Math.max(dragBox.z0, dragBox.z1);
      for (let z = az; z <= bz; z += 1) {
        for (let x = ax; x <= bx; x += 1) {
          pushWireBox(frameLines, x, dragBox.y, z, [0.3, 1.0, 0.85, 0.9]);
        }
      }
    }

    try { lineBuf?.buffer?.destroy?.(); } catch {}
    if (frameLines.length > 0) {
      const lf = new Float32Array(frameLines);
      lineBuf = {
        buffer: device.createBuffer({
          label: 'fortress-lines',
          size: Math.max(64, lf.byteLength),
          usage: GPU_BUFFER_USAGE.VERTEX | GPU_BUFFER_USAGE.COPY_DST
        }),
        vertexCount: lf.length / 7
      };
      device.queue.writeBuffer(lineBuf.buffer, 0, lf);
    } else {
      lineBuf = null;
    }

    const aspect = width / Math.max(1, height);
    const view = mat4LookAt(cameraEye, cameraTarget, [0, 1, 0]);
    const proj = mat4PerspectiveWebGpu((50 * Math.PI) / 180, aspect, 0.25, 210.0);
    const viewProj = mat4Mul(proj, view);
    const invViewProj = mat4Invert(viewProj);
    lastInvVP = invViewProj;
    lastEye = cameraEye;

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
      shadowCenter: [FW_X * 0.5, 10.0, FW_Z * 0.5],
      shadowExtent: 34.0,
      fogDensity: 0.0055,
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

  return {
    render,
    pickVoxelOnSlice: (ndcX, ndcY, sliceY) => (lastInvVP ? pickVoxelOnSlice(ndcX, ndcY, sliceY, lastInvVP, lastEye) : null),
    setEmSensorPreset: (presetKey) => pbr.setEmSensorPreset(presetKey),
    getEmSensorState: () => pbr.getEmSensorState(),
    dispose
  };
}
