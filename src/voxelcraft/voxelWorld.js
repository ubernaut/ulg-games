// Chunked 3D Voxel World with Real ULG2 Geological Strata & Structural State
// (`src/voxelcraft/voxelWorld.js`).
//
// `1 voxel = 1.0 m` SI. Per-voxel arrays store:
//   - `matId` (`Uint8Array`: 0 = Air, 1..N = index + 1 into VOXELCRAFT_MATERIALS bank)
//   - `tempK` (`Float32Array`: live voxel temperature in Kelvin)
//   - `damage` (`Uint8Array`: 0..255 damage fraction)
//   - `stress` (`Float32Array`: live cantilever structural stress ratio vs real ULG yield_sigma)

import {
  VOXELCRAFT_MATERIALS,
  computeMaxCantileverSpanM,
  createGameMaterialBank
} from '../shared/ulgMaterialLibrary.js';

export const CHUNK_X = 16;
export const CHUNK_Y = 40;
export const CHUNK_Z = 16;
export const CHUNK_VOL = CHUNK_X * CHUNK_Y * CHUNK_Z;
export const SEA_LEVEL_Y = 18;

// World spans 5x5 chunks = 80 x 40 x 80 meters
export const WORLD_CHUNKS_X = 5;
export const WORLD_CHUNKS_Z = 5;
export const WORLD_SIZE_X = WORLD_CHUNKS_X * CHUNK_X;
export const WORLD_SIZE_Y = CHUNK_Y;
export const WORLD_SIZE_Z = WORLD_CHUNKS_Z * CHUNK_Z;

export const HOTBAR_MATERIAL_KEYS = Object.freeze([
  'KAlSi3O8',    // 1: Granite
  'Al2FeSi4O13', // 2: Clay / Terracotta
  'C10H14O5',    // 3: Timber Wood
  'SiO2',        // 4: Silica Sand / Glass
  'H2O',         // 5: Water / Ice
  'Fe',          // 6: Forged Iron
  'Cu',          // 7: Copper
  'Au',          // 8: Gold
  'Na',          // 9: Reactive Sodium
  'FeMgSiO4'     // 10: Basalt / Magma
]);

// Deterministic hash-based 2D/3D value noise (zero external deps)
function hash2(x, z, seed) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 1274126177) + Math.imul(z, 668265263) + Math.imul(seed, 1597334677);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 2246822519) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function smooth(t) { return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

function noise2(x, z, seed) {
  const xi = Math.floor(x), zi = Math.floor(z);
  const xf = smooth(x - xi), zf = smooth(z - zi);
  const a = hash2(xi, zi, seed);
  const b = hash2(xi + 1, zi, seed);
  const c = hash2(xi, zi + 1, seed);
  const d = hash2(xi + 1, zi + 1, seed);
  return lerp(lerp(a, b, xf), lerp(c, d, xf), zf);
}

function noise3(x, y, z, seed) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = smooth(x - xi), yf = smooth(y - yi), zf = smooth(z - zi);
  const n000 = hash3(xi, yi, zi, seed);
  const n100 = hash3(xi + 1, yi, zi, seed);
  const n010 = hash3(xi, yi + 1, zi, seed);
  const n110 = hash3(xi + 1, yi + 1, zi, seed);
  const n001 = hash3(xi, yi, zi + 1, seed);
  const n101 = hash3(xi + 1, yi, zi + 1, seed);
  const n011 = hash3(xi, yi + 1, zi + 1, seed);
  const n111 = hash3(xi + 1, yi + 1, zi + 1, seed);
  const nx00 = lerp(n000, n100, xf);
  const nx10 = lerp(n010, n110, xf);
  const nx01 = lerp(n001, n101, xf);
  const nx11 = lerp(n011, n111, xf);
  return lerp(lerp(nx00, nx10, yf), lerp(nx01, nx11, yf), zf);
}

function fbm2(x, z, seed) {
  return (
    noise2(x * 0.035, z * 0.035, seed) * 0.58 +
    noise2(x * 0.08, z * 0.08, seed + 17) * 0.28 +
    noise2(x * 0.16, z * 0.16, seed + 41) * 0.14
  );
}

export function createVoxelCraftWorld({ seed = 4207 } = {}) {
  const bank = createGameMaterialBank(VOXELCRAFT_MATERIALS);
  // Voxel matId encoding: 0 = Air, 1..bank.count = bank.rows[matId - 1]
  const idOf = (key) => (bank.ids[key] ?? 0) + 1;

  const idW = idOf('W');
  const idGranite = idOf('KAlSi3O8');
  const idBasalt = idOf('FeMgSiO4');
  const idClay = idOf('Al2FeSi4O13');
  const idLime = idOf('CaCO3');
  const idSand = idOf('SiO2');
  const idWood = idOf('C10H14O5');
  const idCoal = idOf('C');
  const idWater = idOf('H2O');
  const idIronOre = idOf('Fe2O3');
  const idIron = idOf('Fe');
  const idCu = idOf('Cu');
  const idAu = idOf('Au');
  const idSn = idOf('Sn');
  const idNa = idOf('Na');

  const matIds = new Uint8Array(WORLD_SIZE_X * WORLD_SIZE_Y * WORLD_SIZE_Z);
  const tempsK = new Float32Array(WORLD_SIZE_X * WORLD_SIZE_Y * WORLD_SIZE_Z);
  const damage = new Uint8Array(WORLD_SIZE_X * WORLD_SIZE_Y * WORLD_SIZE_Z);
  const stress = new Float32Array(WORLD_SIZE_X * WORLD_SIZE_Y * WORLD_SIZE_Z);
  const dirtyChunks = new Set();

  // Precompute real ULG cantilever span limits per voxel matId (in meters/blocks)
  const maxSpanByVoxelId = new Float32Array(bank.count + 1);
  for (let i = 0; i < bank.count; i += 1) {
    maxSpanByVoxelId[i + 1] = computeMaxCantileverSpanM(bank.rows[i], { gravityMs2: 9.81, voxelSizeM: 1.0 });
  }
  // Granular sand/soil slump almost immediately if unsupported; adjust effective cohesion strictly by material class
  const isGranular = (vId) => vId === idSand;
  const isLiquidVoxel = (wx, wy, wz) => {
    const m = getMat(wx, wy, wz);
    if (m === 0) return false;
    const row = bank.rows[m - 1];
    const t = getTemp(wx, wy, wz);
    return (m === idWater && t >= row.tMelt) || (m === idBasalt && t >= row.tMelt);
  };

  const idxOf = (x, y, z) => (z * WORLD_SIZE_Y + y) * WORLD_SIZE_X + x;
  const inBounds = (x, y, z) => x >= 0 && x < WORLD_SIZE_X && y >= 0 && y < WORLD_SIZE_Y && z >= 0 && z < WORLD_SIZE_Z;

  function markChunkDirtyAt(x, z) {
    const cx = Math.floor(x / CHUNK_X);
    const cz = Math.floor(z / CHUNK_Z);
    if (cx < 0 || cx >= WORLD_CHUNKS_X || cz < 0 || cz >= WORLD_CHUNKS_Z) return;
    dirtyChunks.add(`${cx},${cz}`);
    // Neighbor chunks if on boundary (face culling & AO)
    if (x % CHUNK_X === 0 && cx > 0) dirtyChunks.add(`${cx - 1},${cz}`);
    if (x % CHUNK_X === CHUNK_X - 1 && cx + 1 < WORLD_CHUNKS_X) dirtyChunks.add(`${cx + 1},${cz}`);
    if (z % CHUNK_Z === 0 && cz > 0) dirtyChunks.add(`${cx},${cz - 1}`);
    if (z % CHUNK_Z === CHUNK_Z - 1 && cz + 1 < WORLD_CHUNKS_Z) dirtyChunks.add(`${cx},${cz + 1}`);
  }

  function setVoxel(x, y, z, matId, tempK = 293.15) {
    if (!inBounds(x, y, z)) return;
    const idx = idxOf(x, y, z);
    matIds[idx] = matId;
    tempsK[idx] = tempK;
    damage[idx] = 0;
    stress[idx] = 0;
    markChunkDirtyAt(x, z);
  }

  function getMat(x, y, z) {
    if (!inBounds(x, y, z)) return y < 0 ? idW : 0;
    return matIds[idxOf(x, y, z)];
  }

  function getTemp(x, y, z) {
    if (!inBounds(x, y, z)) return 293.15;
    return tempsK[idxOf(x, y, z)];
  }

  function setTemp(x, y, z, tK) {
    if (!inBounds(x, y, z)) return;
    const idx = idxOf(x, y, z);
    tempsK[idx] = Math.max(100, Math.min(3600, tK));
    markChunkDirtyAt(x, z);
  }

  function getStress(x, y, z) {
    if (!inBounds(x, y, z)) return 0;
    return stress[idxOf(x, y, z)];
  }

  function isSolid(x, y, z) {
    const m = getMat(x, y, z);
    if (m === 0) return false;
    if (isLiquidVoxel(x, y, z)) return false;
    return true;
  }

  function generate() {
    tempsK.fill(293.15);
    matIds.fill(0);
    stress.fill(0);
    damage.fill(0);

    const heights = new Int32Array(WORLD_SIZE_X * WORLD_SIZE_Z);

    for (let z = 0; z < WORLD_SIZE_Z; z += 1) {
      for (let x = 0; x < WORLD_SIZE_X; x += 1) {
        const hNorm = fbm2(x, z, seed);
        // Sculpt a scenic basin lake near center-east and a rocky cliff overlooking it
        const dLake = Math.hypot(x - 46, z - 40);
        const lakeDip = dLake < 14 ? Math.cos((dLake / 14) * Math.PI * 0.5) * 6.5 : 0;
        const dRidge = Math.hypot(x - 24, z - 36);
        const ridgeLift = dRidge < 16 ? Math.cos((dRidge / 16) * Math.PI * 0.5) * 6.0 : 0;
        const surfaceY = Math.max(8, Math.min(30, Math.round(16 + hNorm * 11 - lakeDip + ridgeLift)));
        heights[z * WORLD_SIZE_X + x] = surfaceY;

        for (let y = 0; y <= surfaceY; y += 1) {
          let m = idGranite;
          let t = 293.15;
          if (y === 0) {
            m = idW; // Tungsten bedrock
          } else if (y <= 5) {
            m = idBasalt;
          } else if (y <= 12) {
            const vein = noise3(x * 0.22, y * 0.25, z * 0.22, seed + 91);
            if (vein > 0.78) m = idIronOre;
            else if (vein < 0.20) m = idCoal;
            else if (noise3(x * 0.28, y * 0.28, z * 0.28, seed + 137) > 0.84) m = idCu;
            else if (y <= 6 && noise3(x * 0.31, y * 0.31, z * 0.31, seed + 211) > 0.86) m = idAu;
            else m = idGranite;
          } else if (y < surfaceY - 2) {
            const sn = noise3(x * 0.25, y * 0.25, z * 0.25, seed + 55);
            m = sn > 0.82 ? idSn : (y % 5 === 0 ? idLime : idGranite);
          } else if (y < surfaceY) {
            m = surfaceY <= SEA_LEVEL_Y + 1 ? idSand : idClay;
          } else {
            m = surfaceY <= SEA_LEVEL_Y + 1 ? idSand : (surfaceY >= 27 ? idWater : idClay);
            if (surfaceY >= 27) t = 255.0; // High-altitude frozen ice (H2O below T_melt)
          }

          // Carve underground caves & deep magma pool
          if (y >= 2 && y <= 13 && y < surfaceY - 3) {
            const cave = noise3(x * 0.14, y * 0.18, z * 0.14, seed + 303);
            if (cave > 0.72) {
              if (y <= 4) {
                m = idBasalt;
                t = 1560.0; // Real molten basalt magma above T_melt (1570K/1560K glowing!)
                t = 1660.0;
              } else {
                m = 0;
              }
            }
          }

          if (m !== 0) {
            matIds[idxOf(x, y, z)] = m;
            tempsK[idxOf(x, y, z)] = t;
          }
        }

        // Fill lake basin with liquid H2O up to SEA_LEVEL_Y
        for (let y = surfaceY + 1; y <= SEA_LEVEL_Y; y += 1) {
          matIds[idxOf(x, y, z)] = idWater;
          tempsK[idxOf(x, y, z)] = 290.0;
        }
      }
    }

    // Place a visible surface magma vent on the eastern rocky ledge so thermal/quench beauty is right in view!
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (dx * dx + dz * dz <= 5) {
          const vx = 58 + dx, vz = 38 + dz;
          const vy = heights[vz * WORLD_SIZE_X + vx];
          setVoxel(vx, vy, vz, idBasalt, 1720.0);
          setVoxel(vx, vy - 1, vz, idBasalt, 1760.0);
        }
      }
    }

    // Build an inviting starter showcase cliff-arch + metal/wood bridge beside spawn
    for (let i = 0; i < 8; i += 1) {
      setVoxel(34 + i, 24, 34, idGranite, 293.15);
      setVoxel(34 + i, 24, 35, idGranite, 293.15);
      if (i < 4) setVoxel(34 + i, 25, 34, idCu, 293.15);
      if (i >= 4) setVoxel(34 + i, 25, 34, idIron, 293.15);
    }
    setVoxel(34, 21, 34, idGranite); setVoxel(34, 22, 34, idGranite); setVoxel(34, 23, 34, idGranite);
    setVoxel(34, 21, 35, idGranite); setVoxel(34, 22, 35, idGranite); setVoxel(34, 23, 35, idGranite);

    // Plant procedural timber wood trees (`C10H14O5`)
    for (let z = 6; z < WORLD_SIZE_Z - 6; z += 7) {
      for (let x = 6; x < WORLD_SIZE_X - 6; x += 7) {
        const jx = x + Math.floor(hash2(x, z, seed + 7) * 4);
        const jz = z + Math.floor(hash2(x, z, seed + 13) * 4);
        if (Math.hypot(jx - 36, jz - 36) < 8 || Math.hypot(jx - 58, jz - 38) < 6) continue;
        const gy = heights[jz * WORLD_SIZE_X + jx];
        if (gy <= SEA_LEVEL_Y + 1 || gy >= 26) continue;
        const trunkH = 4 + Math.floor(hash2(jx, jz, seed + 29) * 2);
        for (let ty = 1; ty <= trunkH; ty += 1) {
          setVoxel(jx, gy + ty, jz, idWood, 293.15);
        }
        // Timber canopy blocks
        for (let cy = trunkH - 1; cy <= trunkH + 1; cy += 1) {
          const rad = cy === trunkH + 1 ? 1 : 2;
          for (let dz = -rad; dz <= rad; dz += 1) {
            for (let dx = -rad; dx <= rad; dx += 1) {
              if (Math.abs(dx) === rad && Math.abs(dz) === rad && rad === 2) continue;
              if (getMat(jx + dx, gy + cy, jz + dz) === 0) {
                setVoxel(jx + dx, gy + cy, jz + dz, idWood, 293.15);
              }
            }
          }
        }
      }
    }

    for (let cz = 0; cz < WORLD_CHUNKS_Z; cz += 1) {
      for (let cx = 0; cx < WORLD_CHUNKS_X; cx += 1) {
        dirtyChunks.add(`${cx},${cz}`);
      }
    }
  }

  /**
   * Evaluate bounded local structural cantilever stress around `(cx, cy, cz)`.
   * Unsupported blocks exceeding their real ULG Gate 1-2 flexural cantilever span fail and are returned
   * so the physics bridge detaches them into live bonded MLS-MPM continuum rubble!
   */
  function evaluateStructuralCollapse(centerX, centerY, centerZ, radius = 8) {
    const failed = [];
    const x0 = Math.max(0, centerX - radius), x1 = Math.min(WORLD_SIZE_X - 1, centerX + radius);
    const y0 = Math.max(1, centerY - 2), y1 = Math.min(WORLD_SIZE_Y - 1, centerY + radius + 4);
    const z0 = Math.max(0, centerZ - radius), z1 = Math.min(WORLD_SIZE_Z - 1, centerZ + radius);

    // Distance-to-column support BFS inside bounded box
    const supports = new Map();
    const key = (x, y, z) => (z * WORLD_SIZE_Y + y) * WORLD_SIZE_X + x;
    const queue = [];

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        // Walk upward from bottom; continuous solid column resting on floor has span distance 0
        let supported = true;
        for (let y = y0; y <= y1; y += 1) {
          const m = getMat(x, y, z);
          if (m === 0 || isLiquidVoxel(x, y, z)) {
            supported = false;
            continue;
          }
          if (supported || (y > 0 && getMat(x, y - 1, z) !== 0 && !isLiquidVoxel(x, y - 1, z) && supports.get(key(x, y - 1, z)) === 0)) {
            const k = key(x, y, z);
            supports.set(k, 0);
            queue.push([x, y, z, 0]);
          } else {
            supported = false;
          }
        }
      }
    }

    // Propagate horizontal cantilever span from grounded columns
    let head = 0;
    const dirs = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]];
    while (head < queue.length) {
      const [x, y, z, d] = queue[head++];
      for (let i = 0; i < dirs.length; i += 1) {
        const nx = x + dirs[i][0];
        const ny = y + dirs[i][1];
        const nz = z + dirs[i][2];
        if (nx < x0 || nx > x1 || ny < y0 || ny > y1 || nz < z0 || nz > z1) continue;
        const m = getMat(nx, ny, nz);
        if (m === 0 || isLiquidVoxel(nx, ny, nz)) continue;
        const nk = key(nx, ny, nz);
        const stepCost = dirs[i][1] > 0 ? 0.35 : 1.0;
        const nd = d + stepCost;
        const prev = supports.get(nk);
        if (prev === undefined || nd < prev) {
          supports.set(nk, nd);
          if (nd < 20) queue.push([nx, ny, nz, nd]);
        }
      }
    }

    for (let z = z0; z <= z1; z += 1) {
      for (let y = y0; y <= y1; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const m = getMat(x, y, z);
          if (m === 0 || isLiquidVoxel(x, y, z)) continue;
          const dist = supports.get(key(x, y, z)) ?? 99;
          const belowAir = getMat(x, y - 1, z) === 0 || isLiquidVoxel(x, y - 1, z);
          const spanLimit = isGranular(m) && belowAir ? 0.5 : (maxSpanByVoxelId[m] || 3.0);
          const ratio = Math.min(2.5, dist / Math.max(0.5, spanLimit));
          const idx = idxOf(x, y, z);
          if (Math.abs(stress[idx] - ratio) > 0.05) {
            stress[idx] = ratio;
            markChunkDirtyAt(x, z);
          }
          if (belowAir && (isGranular(m) || dist > spanLimit)) {
            failed.push({ x, y, z, matId: m, matKey: bank.rows[m - 1].key, tempK: tempsK[idx] });
          }
        }
      }
    }

    for (const f of failed) {
      setVoxel(f.x, f.y, f.z, 0, 293.15);
    }
    return failed;
  }

  function findSurfaceY(x, z) {
    for (let y = WORLD_SIZE_Y - 1; y >= 0; y -= 1) {
      if (getMat(x, y, z) !== 0) return y;
    }
    return 1;
  }

  function raycast(origin, dir, maxDist = 10.0) {
    const dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
    const dx = dir[0] / dl, dy = dir[1] / dl, dz = dir[2] / dl;
    let prev = null;
    for (let t = 0.05; t <= maxDist; t += 0.08) {
      const x = Math.floor(origin[0] + dx * t);
      const y = Math.floor(origin[1] + dy * t);
      const z = Math.floor(origin[2] + dz * t);
      if (inBounds(x, y, z)) {
        const m = getMat(x, y, z);
        if (m !== 0 && !isLiquidVoxel(x, y, z)) {
          return {
            x, y, z,
            placeX: prev ? prev[0] : x,
            placeY: prev ? prev[1] : y + 1,
            placeZ: prev ? prev[2] : z,
            matId: m,
            matInfo: bank.rows[m - 1],
            tempK: getTemp(x, y, z),
            stressRatio: getStress(x, y, z),
            dist: t
          };
        }
      }
      prev = [x, y, z];
    }
    return null;
  }

  generate();

  return {
    bank,
    idOf,
    matIds,
    tempsK,
    damage,
    stress,
    dirtyChunks,
    maxSpanByVoxelId,
    inBounds,
    idxOf,
    getMat,
    getTemp,
    setTemp,
    getStress,
    setVoxel,
    isSolid,
    isLiquidVoxel,
    findSurfaceY,
    raycast,
    evaluateStructuralCollapse,
    markChunkDirtyAt,
    getMaterialInfoForVoxel(mId) {
      if (!mId || mId < 1 || mId > bank.count) return null;
      return bank.rows[mId - 1];
    },
    worldDims: [WORLD_SIZE_X, WORLD_SIZE_Y, WORLD_SIZE_Z],
    ids: {
      W: idW, granite: idGranite, basalt: idBasalt, clay: idClay, lime: idLime,
      sand: idSand, wood: idWood, coal: idCoal, water: idWater,
      ironOre: idIronOre, iron: idIron, cu: idCu, au: idAu, sn: idSn, na: idNa
    }
  };
}
