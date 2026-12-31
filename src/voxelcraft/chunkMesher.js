// Face-Culled Chunk Mesher with 4-Neighbor AO, Temperature, Stress & Vitrified Glass Support
// (`src/voxelcraft/chunkMesher.js`).
//
// Emits separate opaque & translucent GPU vertex buffers matching `SOLID_VERTEX_BYTES` (48 B/vert)
// in `src/shared/ulgPbrGpuRenderer.js`.

import {
  CHUNK_X,
  CHUNK_Y,
  CHUNK_Z,
  WORLD_SIZE_X,
  WORLD_SIZE_Y,
  WORLD_SIZE_Z
} from './voxelWorld.js';
import { SOLID_VERTEX_FLOATS } from '../shared/ulgPbrGpuRenderer.js';

const FACES = [
  { // +X
    n: [1, 0, 0],
    verts: [[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]],
    uvs: [[0, 0], [1, 0], [1, 1], [0, 1]]
  },
  { // -X
    n: [-1, 0, 0],
    verts: [[0, 0, 1], [0, 0, 0], [0, 1, 0], [0, 1, 1]],
    uvs: [[0, 0], [1, 0], [1, 1], [0, 1]]
  },
  { // +Y
    n: [0, 1, 0],
    verts: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]],
    uvs: [[0, 0], [1, 0], [1, 1], [0, 1]]
  },
  { // -Y
    n: [0, -1, 0],
    verts: [[0, 0, 1], [1, 0, 1], [1, 0, 0], [0, 0, 0]],
    uvs: [[0, 0], [1, 0], [1, 1], [0, 1]]
  },
  { // +Z
    n: [0, 0, 1],
    verts: [[1, 0, 1], [0, 0, 1], [0, 1, 1], [1, 1, 1]],
    uvs: [[0, 0], [1, 0], [1, 1], [0, 1]]
  },
  { // -Z
    n: [0, 0, -1],
    verts: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]],
    uvs: [[0, 0], [1, 0], [1, 1], [0, 1]]
  }
];

function computeVertexAo(world, vx, vy, vz, nx, ny, nz, dx, dy, dz) {
  const isOcc = (x, y, z) => {
    const m = world.getMat(x, y, z);
    return m !== 0 && !world.isLiquidVoxel(x, y, z) && !world.isGlassVoxel?.(x, y, z);
  };

  let side1 = 0, side2 = 0, corner = 0;
  if (nx !== 0) {
    side1 = isOcc(vx + nx, vy + (dy ? 1 : -1), vz) ? 1 : 0;
    side2 = isOcc(vx + nx, vy, vz + (dz ? 1 : -1)) ? 1 : 0;
    corner = isOcc(vx + nx, vy + (dy ? 1 : -1), vz + (dz ? 1 : -1)) ? 1 : 0;
  } else if (ny !== 0) {
    side1 = isOcc(vx + (dx ? 1 : -1), vy + ny, vz) ? 1 : 0;
    side2 = isOcc(vx, vy + ny, vz + (dz ? 1 : -1)) ? 1 : 0;
    corner = isOcc(vx + (dx ? 1 : -1), vy + ny, vz + (dz ? 1 : -1)) ? 1 : 0;
  } else {
    side1 = isOcc(vx + (dx ? 1 : -1), vy, vz + nz) ? 1 : 0;
    side2 = isOcc(vx, vy + (dy ? 1 : -1), vz + nz) ? 1 : 0;
    corner = isOcc(vx + (dx ? 1 : -1), vy + (dy ? 1 : -1), vz + nz) ? 1 : 0;
  }
  const occ = side1 && side2 ? 3 : side1 + side2 + corner;
  return 1.0 - occ * 0.2;
}

export function buildChunkGeometry(world, cx, cz, { maxY = WORLD_SIZE_Y } = {}) {
  const xStart = cx * CHUNK_X;
  const zStart = cz * CHUNK_Z;
  const yLimit = Math.min(CHUNK_Y, maxY);

  const opaqueVerts = [];
  const opaqueIdx = [];
  const transVerts = [];
  const transIdx = [];

  const waterId = world.ids.water;
  const isGlassAt = (x, y, z) => Boolean(world.isGlassVoxel?.(x, y, z));
  const isTranslucent = (x, y, z, mId) => {
    if (mId === waterId && world.getTemp(x, y, z) >= 273.15) return true;
    if (isGlassAt(x, y, z)) return true;
    return false;
  };

  for (let y = 0; y < yLimit; y += 1) {
    for (let lz = 0; lz < CHUNK_Z; lz += 1) {
      const z = zStart + lz;
      if (z >= WORLD_SIZE_Z) continue;
      for (let lx = 0; lx < CHUNK_X; lx += 1) {
        const x = xStart + lx;
        if (x >= WORLD_SIZE_X) continue;
        const mId = world.getMat(x, y, z);
        if (mId === 0) continue;

        const matRowIdx = mId - 1;
        const tempK = world.getTemp(x, y, z);
        const stressR = world.getStress(x, y, z);
        const isGlass = isGlassAt(x, y, z);
        const trans = isTranslucent(x, y, z, mId);
        const targetV = trans ? transVerts : opaqueVerts;
        const targetI = trans ? transIdx : opaqueIdx;

        for (let f = 0; f < 6; f += 1) {
          const face = FACES[f];
          const nx = x + face.n[0];
          const ny = y + face.n[1];
          const nz = z + face.n[2];
          if (ny < 0) continue;
          const nb = ny >= yLimit ? 0 : world.getMat(nx, ny, nz);
          const nbGlass = nb !== 0 && ny < yLimit && isGlassAt(nx, ny, nz);
          const nbTrans = nb !== 0 && ny < yLimit && isTranslucent(nx, ny, nz, nb);

          if (!trans && nb !== 0 && !nbTrans) continue;
          if (trans && (nb === mId && nbGlass === isGlass)) continue;
          if (trans && nb !== 0 && !nbTrans) continue;

          const baseV = targetV.length / SOLID_VERTEX_FLOATS;
          const aboveIsLiquidWater = y + 1 < yLimit && world.getMat(x, y + 1, z) === waterId && world.getTemp(x, y + 1, z) >= 273.15;
          const yDrop = (trans && mId === waterId && !isGlass && !aboveIsLiquidWater) ? -0.14 : 0.0;
          let surfaceTag = 0;
          if (!trans) {
            const dmg = world.getDamage?.(x, y, z) || 0;
            if (dmg >= 130) surfaceTag = 6;
            else if (dmg > 0) surfaceTag = 5;
            else if (world.isFoliageVoxel?.(x, y, z)) surfaceTag = 2;
            else if (mId === world.ids.clay && tempK < 360 && y >= 16) {
              const above = y + 1 >= yLimit ? 0 : world.getMat(x, y + 1, z);
              const skyOpen = world.hasSkyAccess ? world.hasSkyAccess(x, y + 1, z) : true;
              if (skyOpen && (above === 0 || (above === world.ids.water && world.getTemp(x, y + 1, z) >= 273.15))) {
                surfaceTag = 1;
              }
            } else if (mId === world.ids.sand && !isGlass) {
              surfaceTag = 3;
            }
          }
          for (let c = 0; c < 4; c += 1) {
            const v = face.verts[c];
            const ao = trans ? 1.0 : computeVertexAo(world, x, y, z, face.n[0], face.n[1], face.n[2], v[0], v[1], v[2]);
            const aoPacked = trans ? 1.0 : (surfaceTag * 2.0 + ao);
            targetV.push(
              x + v[0],
              y + v[1] + (v[1] === 1 ? yDrop : 0),
              z + v[2],
              face.n[0],
              face.n[1],
              face.n[2],
              face.uvs[c][0],
              face.uvs[c][1],
              matRowIdx,
              aoPacked,
              tempK,
              stressR
            );
          }
          // Outward CCW winding
          targetI.push(baseV, baseV + 2, baseV + 1, baseV, baseV + 3, baseV + 2);
        }
      }
    }
  }

  return {
    opaqueVerts: new Float32Array(opaqueVerts),
    opaqueIdx: new Uint32Array(opaqueIdx),
    transVerts: new Float32Array(transVerts),
    transIdx: new Uint32Array(transIdx)
  };
}
