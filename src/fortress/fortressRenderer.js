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
import { computeStereoEyePoses, DEFAULT_IPD_M } from '../shared/ulgWebXr.js';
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
  let dynVertBuf = null;
  let dynIdxBuf = null;
  let dynPart = null;
  let lineGpuBuf = null;
  let lineBuf = null;
  let staticLines = [];
  let lastBuiltZ = -1;

  function ensureGrowBuf(cur, byteSize, usage, bufLabel) {
    const safeBytes = Number.isFinite(byteSize) && byteSize > 0 ? Math.floor(byteSize) : 4;
    if (cur && cur.size >= safeBytes) return cur;
    try { cur?.destroy?.(); } catch {}
    return device.createBuffer({
      label: bufLabel,
      size: (Math.max(64, Math.ceil(safeBytes * 1.35)) + 3) & ~3,
      usage
    });
  }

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
            let surfaceTag = 0;
            if (!isWater) {
              if (m === world.ids.clay && (ny >= maxY || world.getMat(x, y + 1, z) === 0)) {
                surfaceTag = 1; // Lush emerald hillside grass
              } else if (m === world.ids.wood && y >= 10 && z >= 29) {
                surfaceTag = 2; // Emerald tree foliage
              } else if (x >= 13 && x <= 30 && z >= 13 && z <= 34 && y <= 12 && (m === world.ids.granite || m === world.ids.lime)) {
                surfaceTag = 4; // Carved ashlar masonry inside Great Hall
              }
            }
            for (let c = 0; c < 4; c += 1) {
              const v = face.verts[c];
              const aoPacked = isWater ? 1.0 : (surfaceTag * 2.0 + aoBase * sliceDim);
              const aboveWater = isWater && y + 1 < maxY && world.getMat(x, y + 1, z) === world.ids.water && world.getTemp(x, y + 1, z) >= 273.15;
              const wyDrop = isWater && !aboveWater && v[1] === 1 ? 0.14 : 0;
              targetV.push(
                x + v[0], y + v[1] - wyDrop, z + v[2],
                face.n[0], face.n[1], face.n[2],
                face.uvs[c][0], face.uvs[c][1],
                m - 1, aoPacked, tempK, stressR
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

    // Detailed multi-part 3D workshop sculptures & 4 glowing pillar braziers
    if (activeZ >= 10) {
      const cuIdx = world.ids.cu - 1;
      const alIdx = world.ids.alumina - 1;
      const coalIdx = world.ids.coal - 1;
      const basaltIdx = world.ids.basalt - 1;
      const waterIdx = world.ids.water - 1;
      const limeIdx = world.ids.lime - 1;
      // 1. Smelter hood, chimney flue & glowing hearth coals
      const [sx, sy, sz] = world.smelterPos;
      pushBox(verts, idx, sx + 0.5, sy + 1.15, sz + 0.5, 1.15, 0.35, 1.15, basaltIdx, 380, 0.95);
      pushBox(verts, idx, sx + 0.5, sy + 1.75, sz + 0.5, 0.55, 1.0, 0.55, alIdx, 360, 0.95);
      pushBox(verts, idx, sx + 0.5, sy + 0.65, sz + 0.85, 0.68, 0.36, 0.36, coalIdx, 1500, 1.0);
      // 2. Anvil Forge: oak stump + horned Fe anvil + ember forge + quench barrel
      const [fx, fy, fz] = world.forgePos;
      pushBox(verts, idx, fx + 0.5, fy + 0.30, fz + 0.5, 0.48, 0.60, 0.48, woodIdx, 293.15, 0.9);
      pushBox(verts, idx, fx + 0.5, fy + 0.76, fz + 0.5, 0.76, 0.24, 0.34, ironIdx, 360, 1.0);
      pushBox(verts, idx, fx + 0.92, fy + 0.80, fz + 0.5, 0.24, 0.14, 0.16, ironIdx, 380, 1.0);
      pushBox(verts, idx, fx + 1.35, fy + 0.55, fz + 0.5, 0.52, 0.52, 0.52, coalIdx, 1180, 1.0);
      pushBox(verts, idx, fx - 0.35, fy + 0.35, fz + 0.5, 0.44, 0.64, 0.44, woodIdx, 293.15, 0.9);
      pushBox(verts, idx, fx - 0.35, fy + 0.66, fz + 0.5, 0.36, 0.08, 0.36, waterIdx, 290, 1.0);
      // 3. Copper Brewery: bulbous alembic still, condenser pipe & oak casks
      const [bx, by, bz] = world.breweryPos;
      pushBox(verts, idx, bx + 0.5, by + 0.55, bz + 0.5, 0.68, 0.90, 0.68, cuIdx, 340, 1.0);
      pushBox(verts, idx, bx + 0.5, by + 1.25, bz + 0.5, 0.34, 0.58, 0.34, cuIdx, 320, 1.0);
      pushBox(verts, idx, bx + 0.88, by + 1.10, bz + 0.5, 0.52, 0.12, 0.12, cuIdx, 300, 1.0);
      pushBox(verts, idx, bx + 1.05, by + 0.32, bz + 0.5, 0.42, 0.60, 0.42, woodIdx, 293.15, 0.9);
      // 4. Mason stone bench & Carpenter sawbench
      const [mx, my, mz] = world.masonPos;
      pushBox(verts, idx, mx + 0.5, my + 0.42, mz + 0.5, 0.95, 0.22, 0.72, limeIdx, 293.15, 1.0);
      pushBox(verts, idx, mx + 0.5, my + 0.66, mz + 0.5, 0.48, 0.26, 0.48, (world.ids.granite - 1), 293.15, 0.95);
      const [cx, cy, cz] = world.carpenterPos;
      pushBox(verts, idx, cx + 0.5, cy + 0.42, cz + 0.5, 1.0, 0.20, 0.68, woodIdx, 293.15, 1.0);
      pushBox(verts, idx, cx + 0.5, cy + 0.58, cz + 0.5, 0.82, 0.10, 0.24, woodIdx, 293.15, 0.95);
      // 5. Loam Farm rows + plump-helmet mushrooms
      const [pmx, pmy, pmz] = world.farmPos;
      pushBox(verts, idx, pmx + 0.30, pmy + 0.20, pmz + 0.30, 0.20, 0.32, 0.20, alIdx, 305, 1.0);
      pushBox(verts, idx, pmx + 0.30, pmy + 0.42, pmz + 0.30, 0.30, 0.16, 0.30, cuIdx, 300, 1.0);
      pushBox(verts, idx, pmx + 0.75, pmy + 0.18, pmz + 0.72, 0.18, 0.28, 0.18, alIdx, 305, 1.0);
      pushBox(verts, idx, pmx + 0.75, pmy + 0.36, pmz + 0.72, 0.26, 0.14, 0.26, cuIdx, 300, 1.0);
      // 6. 4 Iron Pillar Braziers lighting the Great Hall
      for (const [tx, tz] of [[17, 17], [26, 17], [17, 22], [26, 22]]) {
        pushBox(verts, idx, tx + 0.5, 12.15, tz + 0.5, 0.58, 0.24, 0.58, ironIdx, 380, 1.0);
        pushBox(verts, idx, tx + 0.5, 12.38, tz + 0.5, 0.40, 0.28, 0.40, coalIdx, 1380, 1.0);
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

    if (verts.length > 0 && idx.length > 0) {
      const vf = new Float32Array(verts);
      const id = new Uint32Array(idx);
      dynVertBuf = ensureGrowBuf(dynVertBuf, vf.byteLength, GPU_BUFFER_USAGE.VERTEX | GPU_BUFFER_USAGE.COPY_DST, 'fortress-dyn-vb');
      dynIdxBuf = ensureGrowBuf(dynIdxBuf, id.byteLength, GPU_BUFFER_USAGE.INDEX | GPU_BUFFER_USAGE.COPY_DST, 'fortress-dyn-ib');
      device.queue.writeBuffer(dynVertBuf, 0, vf);
      device.queue.writeBuffer(dynIdxBuf, 0, id);
      dynPart = { vertexBuf: dynVertBuf, indexBuf: dynIdxBuf, indexCount: id.length, indexFormat: 'uint32' };
    } else {
      dynPart = null;
    }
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
  let lastVP = null;
  let lastEye = [22, 24, 42];

  function projectWorldToScreen(worldPos, width, height) {
    if (!lastVP || !Array.isArray(worldPos)) return null;
    const x = worldPos[0], y = worldPos[1], z = worldPos[2];
    const cx = lastVP[0] * x + lastVP[4] * y + lastVP[8] * z + lastVP[12];
    const cy = lastVP[1] * x + lastVP[5] * y + lastVP[9] * z + lastVP[13];
    const cz = lastVP[2] * x + lastVP[6] * y + lastVP[10] * z + lastVP[14];
    const cw = lastVP[3] * x + lastVP[7] * y + lastVP[11] * z + lastVP[15];
    if (cw <= 0.01) return null;
    const nx = cx / cw, ny = cy / cw, nz = cz / cw;
    if (nx < -1.05 || nx > 1.05 || ny < -1.05 || ny > 1.05 || nz < 0 || nz > 1) return null;
    return {
      x: (nx * 0.5 + 0.5) * width,
      y: (0.5 - ny * 0.5) * height
    };
  }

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
    dragBox = null,
    stereoActive = false,
    ipdM = DEFAULT_IPD_M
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

    if (frameLines.length > 0) {
      const lf = new Float32Array(frameLines);
      lineGpuBuf = ensureGrowBuf(lineGpuBuf, lf.byteLength, GPU_BUFFER_USAGE.VERTEX | GPU_BUFFER_USAGE.COPY_DST, 'fortress-lines');
      device.queue.writeBuffer(lineGpuBuf, 0, lf);
      lineBuf = { buffer: lineGpuBuf, vertexCount: lf.length / 7 };
    } else {
      lineBuf = null;
    }

    const aspect = width / Math.max(1, height);
    const fovRad = (50 * Math.PI) / 180;
    const view = mat4LookAt(cameraEye, cameraTarget, [0, 1, 0]);
    const proj = mat4PerspectiveWebGpu(fovRad, aspect, 0.25, 210.0);
    const viewProj = mat4Mul(proj, view);
    const invViewProj = mat4Invert(viewProj);
    lastVP = viewProj;
    lastInvVP = invViewProj;
    lastEye = cameraEye;

    const opaqueMeshes = [];
    if (opaquePart) opaqueMeshes.push(opaquePart);
    if (dynPart) opaqueMeshes.push(dynPart);

    const pointLights = [
      { pos: [world.smelterPos[0] + 0.5, world.smelterPos[1] + 0.9, world.smelterPos[2] + 0.5], radius: 2.2, tempK: 1520, intensity: 1.15, flicker: 0.10 },
      { pos: [world.forgePos[0] + 1.3, world.forgePos[1] + 0.9, world.forgePos[2] + 0.5], radius: 1.8, tempK: 1220, intensity: 0.85, flicker: 0.10 },
      { pos: [17.5, 12.6, 17.5], radius: 1.6, tempK: 1360, intensity: 0.85, flicker: 0.12 },
      { pos: [26.5, 12.6, 17.5], radius: 1.6, tempK: 1360, intensity: 0.85, flicker: 0.12 },
      { pos: [17.5, 12.6, 22.5], radius: 1.6, tempK: 1360, intensity: 0.85, flicker: 0.12 },
      { pos: [26.5, 12.6, 22.5], radius: 1.6, tempK: 1360, intensity: 0.85, flicker: 0.12 },
      { pos: [21.5, 4.0, 9.5], radius: 3.8, tempK: 1720, intensity: 1.25, flicker: 0.06 }
    ];

    if (stereoActive && width >= 2) {
      const fwd = [cameraTarget[0] - cameraEye[0], cameraTarget[1] - cameraEye[1], cameraTarget[2] - cameraEye[2]];
      // Diorama scale factor keeps tabletop miniature stereo depth rich (allows ipdM === 0 mono testing)
      const isValidIpd = ipdM !== null && ipdM !== undefined && ipdM !== '' && Number.isFinite(Number(ipdM)) && Number(ipdM) >= 0;
      const rawIpd = isValidIpd ? Math.min(0.25, Number(ipdM)) : DEFAULT_IPD_M;
      const dioramaIpd = rawIpd === 0 ? 0 : Math.max(0.28, rawIpd * 8.5);
      const poses = computeStereoEyePoses(cameraEye, fwd, [0, 1, 0], dioramaIpd);
      const halfAspect = Math.max(0.25, Math.floor(width * 0.5) / Math.max(1, height));
      const projS = mat4PerspectiveWebGpu(fovRad, halfAspect, 0.25, 210.0);
      const lTgt = [cameraTarget[0] - poses.right[0] * dioramaIpd * 0.5, cameraTarget[1] - poses.right[1] * dioramaIpd * 0.5, cameraTarget[2] - poses.right[2] * dioramaIpd * 0.5];
      const rTgt = [cameraTarget[0] + poses.right[0] * dioramaIpd * 0.5, cameraTarget[1] + poses.right[1] * dioramaIpd * 0.5, cameraTarget[2] + poses.right[2] * dioramaIpd * 0.5];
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
        pointLights,
        lineBuffer: lineBuf,
        drawMpm: true,
        drawVolumetric: true
      });
    } else {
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
        pointLights,
        lineBuffer: lineBuf,
        drawMpm: true,
        drawVolumetric: true
      });
    }
  }

  function dispose() {
    destroyPart(opaquePart);
    destroyPart(transPart);
    try { dynVertBuf?.destroy?.(); } catch {}
    try { dynIdxBuf?.destroy?.(); } catch {}
    try { lineGpuBuf?.destroy?.(); } catch {}
    dynVertBuf = null; dynIdxBuf = null; lineGpuBuf = null;
    dynPart = null; lineBuf = null;
    pbr.dispose();
  }

  return {
    render,
    pickVoxelOnSlice: (ndcX, ndcY, sliceY) => (lastInvVP ? pickVoxelOnSlice(ndcX, ndcY, sliceY, lastInvVP, lastEye) : null),
    projectWorldToScreen,
    setEmSensorPreset: (presetKey) => pbr.setEmSensorPreset(presetKey),
    getEmSensorState: () => pbr.getEmSensorState(),
    dispose
  };
}
