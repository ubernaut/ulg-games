// Multi-Biome Chunked 3D Voxel World with Cellular Fluid/Magma Flow & Heat Diffusion
// (`src/voxelcraft/voxelWorld.js`).
//
// `1 voxel = 1.0 m` SI. World spans 6x6 chunks = 96 x 48 x 96 meters.
// Per-voxel arrays store:
//   - `matId` (`Uint8Array`: 0 = Air, 1..N = index + 1 into VOXELCRAFT_MATERIALS bank)
//   - `tempK` (`Float32Array`: live voxel temperature in Kelvin)
//   - `damage` (`Uint8Array`: 0..255 progressive mining damage)
//   - `stress` (`Float32Array`: live cantilever structural stress ratio vs ULG yield_sigma)
//   - `flags` (`Uint8Array`: bit 0x01 = vitrified translucent glass for SiO2)

import {
  VOXELCRAFT_MATERIALS,
  computeMaxCantileverSpanM,
  createGameMaterialBank
} from '../shared/ulgMaterialLibrary.js';

export const CHUNK_X = 16;
export const CHUNK_Y = 48;
export const CHUNK_Z = 16;
export const CHUNK_VOL = CHUNK_X * CHUNK_Y * CHUNK_Z;
export const SEA_LEVEL_Y = 20;

export const WORLD_CHUNKS_X = 6;
export const WORLD_CHUNKS_Z = 6;
export const WORLD_SIZE_X = WORLD_CHUNKS_X * CHUNK_X; // 96
export const WORLD_SIZE_Y = CHUNK_Y;                  // 48
export const WORLD_SIZE_Z = WORLD_CHUNKS_Z * CHUNK_Z; // 96

export const VOXEL_FLAG_VITRIFIED = 0x01;
export const VOXEL_FLAG_FOLIAGE = 0x02;
export const VOXEL_FLAG_TORCH = 0x04;

export const HOTBAR_MATERIAL_KEYS = Object.freeze([
  'KAlSi3O8',    // 1: Granite
  'Al2FeSi4O13', // 2: Clay / Terracotta
  'C10H14O5',    // 3: Timber Wood
  'SiO2',        // 4: Silica Sand / Glass
  'H2O',         // 5: Water / Ice
  'Fe',          // 6: Forged Iron
  'Al2O3',       // 7: Refractory Alumina Brick
  'Al',          // 8: Aluminum (Thermite w/ Fe2O3)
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
    noise2(x * 0.032, z * 0.032, seed) * 0.56 +
    noise2(x * 0.075, z * 0.075, seed + 17) * 0.28 +
    noise2(x * 0.15, z * 0.15, seed + 41) * 0.16
  );
}

export function createVoxelCraftWorld({ seed = 4207 } = {}) {
  const bank = createGameMaterialBank(VOXELCRAFT_MATERIALS);
  // Voxel matId encoding: 0 = Air, 1..bank.count = bank.rows[matId - 1]
  const idOf = (key) => (bank.ids[key] ?? 0) + 1;

  const ids = {
    W: idOf('W'),
    granite: idOf('KAlSi3O8'),
    basalt: idOf('FeMgSiO4'),
    clay: idOf('Al2FeSi4O13'),
    lime: idOf('CaCO3'),
    concrete: idOf('Ca3SiO5'),
    sand: idOf('SiO2'),
    wood: idOf('C10H14O5'),
    coal: idOf('C'),
    water: idOf('H2O'),
    ironOre: idOf('Fe2O3'),
    iron: idOf('Fe'),
    cu: idOf('Cu'),
    au: idOf('Au'),
    sn: idOf('Sn'),
    pb: idOf('Pb'),
    al: idOf('Al'),
    na: idOf('Na'),
    nacl: idOf('NaCl'),
    al2o3: idOf('Al2O3'),
    ti: idOf('Ti'),
    ag: idOf('Ag'),
    zn: idOf('Zn'),
    sic: idOf('SiC'),
    mgo: idOf('MgO'),
    fuel: idOf('C8H18')
  };

  const totalCells = WORLD_SIZE_X * WORLD_SIZE_Y * WORLD_SIZE_Z;
  const matIds = new Uint8Array(totalCells);
  const tempsK = new Float32Array(totalCells);
  const damage = new Uint8Array(totalCells);
  const stress = new Float32Array(totalCells);
  const flags = new Uint8Array(totalCells);
  const dirtyChunks = new Set();

  // Bounded cellular fluid & thermal frontiers (packed voxel index integers)
  const fluidFrontier = new Set();
  const heatFrontier = new Set();
  const flowCooldown = new Map();
  const torches = []; // { x, y, z }
  let flowStepParity = 0;

  const maxSpanByVoxelId = new Float32Array(bank.count + 1);
  for (let i = 0; i < bank.count; i += 1) {
    maxSpanByVoxelId[i + 1] = computeMaxCantileverSpanM(bank.rows[i], { gravityMs2: 9.81, voxelSizeM: 1.0 });
  }
  const isGranular = (vId) => vId === ids.sand;

  const idxOf = (x, y, z) => (z * WORLD_SIZE_Y + y) * WORLD_SIZE_X + x;
  const inBounds = (x, y, z) => x >= 0 && x < WORLD_SIZE_X && y >= 0 && y < WORLD_SIZE_Y && z >= 0 && z < WORLD_SIZE_Z;
  const unpackIdx = (idx) => {
    const x = idx % WORLD_SIZE_X;
    const tmp = (idx - x) / WORLD_SIZE_X;
    const y = tmp % WORLD_SIZE_Y;
    const z = (tmp - y) / WORLD_SIZE_Y;
    return [x, y, z];
  };

  function getMat(x, y, z) {
    if (!inBounds(x, y, z)) return y < 0 ? ids.W : 0;
    return matIds[idxOf(x, y, z)];
  }

  function getTemp(x, y, z) {
    if (!inBounds(x, y, z)) return 293.15;
    return tempsK[idxOf(x, y, z)];
  }

  function isGlassVoxel(x, y, z) {
    if (!inBounds(x, y, z)) return false;
    return (flags[idxOf(x, y, z)] & VOXEL_FLAG_VITRIFIED) !== 0;
  }

  function isFoliageVoxel(x, y, z) {
    if (!inBounds(x, y, z)) return false;
    return (flags[idxOf(x, y, z)] & VOXEL_FLAG_FOLIAGE) !== 0;
  }

  function isTorchVoxel(x, y, z) {
    if (!inBounds(x, y, z)) return false;
    return (flags[idxOf(x, y, z)] & VOXEL_FLAG_TORCH) !== 0;
  }

  function placeTorch(x, y, z) {
    if (!inBounds(x, y, z) || y <= 0) return false;
    setVoxel(x, y, z, ids.coal, 1480.0, { flagMask: VOXEL_FLAG_TORCH });
    const existing = torches.findIndex((t) => t.x === x && t.y === y && t.z === z);
    if (existing >= 0) torches.splice(existing, 1);
    torches.push({ x, y, z });
    if (torches.length > 16) {
      const evicted = torches.shift();
      if (evicted && isTorchVoxel(evicted.x, evicted.y, evicted.z)) {
        setVoxel(evicted.x, evicted.y, evicted.z, 0, 293.15);
      }
    }
    return true;
  }

  function setVitrified(x, y, z, flag) {
    if (!inBounds(x, y, z)) return;
    const idx = idxOf(x, y, z);
    if (flag) flags[idx] |= VOXEL_FLAG_VITRIFIED;
    else flags[idx] &= ~VOXEL_FLAG_VITRIFIED;
    markChunkDirtyAt(x, z);
  }

  function getDamage(x, y, z) {
    if (!inBounds(x, y, z)) return 0;
    return damage[idxOf(x, y, z)];
  }

  function setDamage(x, y, z, d) {
    if (!inBounds(x, y, z)) return;
    damage[idxOf(x, y, z)] = Math.max(0, Math.min(255, Math.round(d)));
    markChunkDirtyAt(x, z);
  }

  function getStress(x, y, z) {
    if (!inBounds(x, y, z)) return 0;
    return stress[idxOf(x, y, z)];
  }

  function isLiquidVoxel(wx, wy, wz) {
    const m = getMat(wx, wy, wz);
    if (m === 0) return false;
    const row = bank.rows[m - 1];
    const t = getTemp(wx, wy, wz);
    return (m === ids.water && t >= row.tMelt) || (m === ids.basalt && t >= row.tMelt);
  }

  function isSolid(x, y, z) {
    const m = getMat(x, y, z);
    if (m === 0) return false;
    if (isLiquidVoxel(x, y, z)) return false;
    if (isTorchVoxel(x, y, z)) return false;
    return true;
  }

  function hasSkyAccess(x, startY, z) {
    if (!inBounds(x, Math.max(0, startY), z)) return true;
    for (let y = Math.max(0, startY); y < WORLD_SIZE_Y; y += 1) {
      const m = getMat(x, y, z);
      if (m !== 0 && !isFoliageVoxel(x, y, z) && !isTorchVoxel(x, y, z) && !isLiquidVoxel(x, y, z) && !isGlassVoxel(x, y, z)) {
        return false;
      }
    }
    return true;
  }

  function getBiomeAt(x, z) {
    const dCaldera = Math.hypot(x - 66, z - 40);
    if (dCaldera < 14) return { id: 'volcanic', name: 'Volcanic Basalt Caldera', ambientTempK: 332.0 };
    const dLake = Math.hypot(x - 53, z - 45);
    if (dLake < 15) return { id: 'basin', name: 'Silica Basin & Lake', ambientTempK: 295.0 };

    const temp = noise2(x * 0.025 + 11.3, z * 0.025 - 7.1, seed + 501);
    const moist = noise2(x * 0.028 - 4.7, z * 0.028 + 19.2, seed + 709);
    if (temp < 0.34 || (x < 28 && z < 36)) {
      return { id: 'alpine', name: 'Alpine Glacier', ambientTempK: 256.0 };
    }
    if (temp > 0.68 && moist < 0.42) {
      return { id: 'volcanic', name: 'Volcanic Basalt Caldera', ambientTempK: 325.0 };
    }
    if (moist > 0.56) {
      return { id: 'timber', name: 'Timber Highlands', ambientTempK: 289.0 };
    }
    return { id: 'foothills', name: 'Temperate Foothills', ambientTempK: 293.15 };
  }

  function markChunkDirtyAt(x, z) {
    const cx = Math.floor(x / CHUNK_X);
    const cz = Math.floor(z / CHUNK_Z);
    if (cx < 0 || cx >= WORLD_CHUNKS_X || cz < 0 || cz >= WORLD_CHUNKS_Z) return;
    dirtyChunks.add(`${cx},${cz}`);
    if (x % CHUNK_X === 0 && cx > 0) dirtyChunks.add(`${cx - 1},${cz}`);
    if (x % CHUNK_X === CHUNK_X - 1 && cx + 1 < WORLD_CHUNKS_X) dirtyChunks.add(`${cx + 1},${cz}`);
    if (z % CHUNK_Z === 0 && cz > 0) dirtyChunks.add(`${cx},${cz - 1}`);
    if (z % CHUNK_Z === CHUNK_Z - 1 && cz + 1 < WORLD_CHUNKS_Z) dirtyChunks.add(`${cx},${cz + 1}`);
  }

  function scheduleNeighbors(x, y, z) {
    const dirs = [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    for (const [dx, dy, dz] of dirs) {
      const nx = x + dx, ny = y + dy, nz = z + dz;
      if (!inBounds(nx, ny, nz)) continue;
      const nIdx = idxOf(nx, ny, nz);
      const m = matIds[nIdx];
      const t = tempsK[nIdx];
      if ((m === ids.water && t >= 273.15) || (m === ids.basalt && t >= bank.rows[ids.basalt - 1].tMelt)) {
        if (fluidFrontier.size < 2500) fluidFrontier.add(nIdx);
      }
      if (t > 360.0 && heatFrontier.size < 2500) {
        heatFrontier.add(nIdx);
      }
    }
  }

  function setVoxel(x, y, z, matId, tempK = 293.15, { vitrified = false, flagMask = 0, trackFrontier = true } = {}) {
    if (!inBounds(x, y, z)) return;
    const idx = idxOf(x, y, z);
    matIds[idx] = matId;
    tempsK[idx] = tempK;
    damage[idx] = 0;
    stress[idx] = 0;
    flags[idx] = (vitrified ? VOXEL_FLAG_VITRIFIED : 0) | flagMask;
    if ((flagMask & VOXEL_FLAG_TORCH) === 0 && torches.length > 0) {
      for (let i = torches.length - 1; i >= 0; i -= 1) {
        if (torches[i].x === x && torches[i].y === y && torches[i].z === z) torches.splice(i, 1);
      }
    }
    markChunkDirtyAt(x, z);
    if (trackFrontier) scheduleNeighbors(x, y, z);
  }

  function setTemp(x, y, z, tK) {
    if (!inBounds(x, y, z)) return;
    const idx = idxOf(x, y, z);
    const nextT = Math.max(100, Math.min(3600, tK));
    tempsK[idx] = nextT;
    markChunkDirtyAt(x, z);
    if (nextT > 360.0 && heatFrontier.size < 2500) heatFrontier.add(idx);
    if ((matIds[idx] === ids.water && nextT >= 273.15) || (matIds[idx] === ids.basalt && nextT >= bank.rows[ids.basalt - 1].tMelt)) {
      if (fluidFrontier.size < 2500) fluidFrontier.add(idx);
    }
  }

  let magmaVentLightPos = [60.5, 24.5, 44.5];

  function generate() {
    tempsK.fill(293.15);
    matIds.fill(0);
    stress.fill(0);
    damage.fill(0);
    flags.fill(0);
    torches.length = 0;
    fluidFrontier.clear();
    heatFrontier.clear();

    const heights = new Int32Array(WORLD_SIZE_X * WORLD_SIZE_Z);

    for (let z = 0; z < WORLD_SIZE_Z; z += 1) {
      for (let x = 0; x < WORLD_SIZE_X; x += 1) {
        const biome = getBiomeAt(x, z);
        const hNorm = fbm2(x, z, seed);
        const dLake = Math.hypot(x - 53, z - 45);
        const lakeDip = dLake < 13 ? Math.cos((dLake / 13) * Math.PI * 0.5) * 7.5 : 0;
        const dOutpost = Math.hypot(x - 46, z - 55);
        const flatBlend = dOutpost < 9 ? Math.max(0, 1 - dOutpost / 9) : 0;
        const alpineBoost = biome.id === 'alpine' ? 6.5 : 0;
        const calderaLift = Math.hypot(x - 66, z - 40) < 13 ? 4.5 : 0;

        let surfaceY = Math.round(18 + hNorm * 11 - lakeDip + alpineBoost + calderaLift);
        if (flatBlend > 0) {
          surfaceY = Math.round(lerp(surfaceY, SEA_LEVEL_Y + 1, flatBlend));
        }
        surfaceY = Math.max(8, Math.min(35, surfaceY));
        heights[z * WORLD_SIZE_X + x] = surfaceY;

        for (let y = 0; y <= surfaceY; y += 1) {
          let m = ids.granite;
          let t = biome.ambientTempK;
          if (y === 0) {
            m = ids.W; // Tungsten bedrock
            t = 310.0;
          } else if (y <= 5) {
            m = ids.basalt;
          } else if (y <= 14) {
            const vein = noise3(x * 0.22, y * 0.24, z * 0.22, seed + 91);
            const v2 = noise3(x * 0.27, y * 0.27, z * 0.27, seed + 137);
            const v3 = noise3(x * 0.30, y * 0.30, z * 0.30, seed + 211);
            if (vein > 0.77) m = ids.ironOre;
            else if (vein < 0.21) m = ids.coal;
            else if (v2 > 0.85) m = ids.cu;
            else if (v2 < 0.14) m = ids.zn;
            else if (y <= 9 && v3 > 0.86) m = ids.ti;
            else if (y <= 7 && v3 < 0.13) m = ids.au;
            else if (y <= 11 && noise3(x * 0.32, y * 0.32, z * 0.32, seed + 277) > 0.88) m = ids.ag;
            else m = ids.granite;
          } else if (y < surfaceY - 2) {
            const sn = noise3(x * 0.24, y * 0.24, z * 0.24, seed + 55);
            if (biome.id === 'volcanic') m = sn > 0.82 ? ids.al2o3 : (sn < 0.16 ? ids.mgo : ids.basalt);
            else m = sn > 0.83 ? ids.sn : (y % 5 === 0 ? ids.lime : ids.granite);
          } else if (y < surfaceY) {
            if (biome.id === 'volcanic') m = ids.basalt;
            else if (surfaceY <= SEA_LEVEL_Y + 1 || biome.id === 'basin') m = ids.sand;
            else m = ids.clay;
          } else {
            if (biome.id === 'alpine' && surfaceY >= 26) {
              m = ids.water;
              t = 252.0; // Frozen glacier cap
            } else if (biome.id === 'volcanic') {
              m = ids.basalt;
            } else if (surfaceY <= SEA_LEVEL_Y) {
              const shoreSalt = noise2(x * 0.35, z * 0.35, seed + 613);
              m = shoreSalt > 0.90 ? ids.nacl : ids.sand;
            } else {
              // Lush green grass-topped loam/clay across foothills & timber highlands
              m = ids.clay;
            }
          }

          // 3D underground cave networks + deep magma rivers
          if (y >= 2 && y <= 14 && y < surfaceY - 3) {
            const cave = noise3(x * 0.13, y * 0.17, z * 0.13, seed + 303);
            if (cave > 0.72) {
              if (y <= 4) {
                m = ids.basalt;
                t = 1690.0;
              } else {
                m = 0;
              }
            }
          }

          if (m !== 0) {
            const idx = idxOf(x, y, z);
            matIds[idx] = m;
            tempsK[idx] = t;
          }
        }

        // Fill basin lake with clear liquid H2O up to SEA_LEVEL_Y
        for (let y = surfaceY + 1; y <= SEA_LEVEL_Y; y += 1) {
          const idx = idxOf(x, y, z);
          matIds[idx] = ids.water;
          tempsK[idx] = 290.0;
        }
      }
    }

    // Volcanic Magma Vent moved inside opening camera view (NE ridge at 60, 44)
    let ventTopY = 23;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 <= 9) {
          const vx = 60 + dx, vz = 44 + dz;
          const vy = Math.max(SEA_LEVEL_Y + 1, heights[vz * WORLD_SIZE_X + vx]);
          if (dx === 0 && dz === 0) ventTopY = vy;
          if (d2 <= 4) {
            setVoxel(vx, vy, vz, ids.basalt, 1760.0, { trackFrontier: false });
            setVoxel(vx, vy - 1, vz, ids.basalt, 1800.0, { trackFrontier: false });
            heatFrontier.add(idxOf(vx, vy, vz));
            fluidFrontier.add(idxOf(vx, vy, vz));
          } else {
            setVoxel(vx, vy, vz, ids.basalt, 480.0, { trackFrontier: false });
          }
        }
      }
    }
    magmaVentLightPos = [60.5, ventTopY + 1.2, 44.5];

    // Showcase Cantilever Arch jutting over western lake edge (40..47, 26, 42..43)
    const archBase = Math.min(SEA_LEVEL_Y, heights[42 * WORLD_SIZE_X + 40]);
    for (let y = archBase; y <= 25; y += 1) {
      setVoxel(40, y, 42, ids.granite, 293.15, { trackFrontier: false });
      setVoxel(40, y, 43, ids.granite, 293.15, { trackFrontier: false });
    }
    for (let i = 0; i < 8; i += 1) {
      setVoxel(40 + i, 26, 42, ids.granite, 293.15, { trackFrontier: false });
      setVoxel(40 + i, 26, 43, ids.granite, 293.15, { trackFrontier: false });
      setVoxel(40 + i, 27, 42, i < 4 ? ids.cu : ids.iron, 293.15, { trackFrontier: false });
    }

    // Restyled Starter Refractory Blast Furnace on dark basalt plinth (strictly under 50..52)
    for (let z = 50; z <= 52; z += 1) {
      for (let x = 50; x <= 52; x += 1) {
        for (let y = 16; y <= SEA_LEVEL_Y; y += 1) {
          setVoxel(x, y, z, ids.basalt, 293.15, { trackFrontier: false });
        }
        for (let y = SEA_LEVEL_Y + 1; y <= SEA_LEVEL_Y + 6; y += 1) {
          setVoxel(x, y, z, 0, 293.15, { trackFrontier: false });
        }
      }
    }
    const fy = SEA_LEVEL_Y + 1;
    // Keep green grass-topped loam pad leading cleanly around spawn to furnace
    for (let z = 53; z <= 61; z += 1) {
      for (let x = 44; x <= 55; x += 1) {
        if (getMat(x, SEA_LEVEL_Y, z) !== ids.water) {
          setVoxel(x, SEA_LEVEL_Y, z, ids.clay, 293.15, { trackFrontier: false });
        }
      }
    }
    for (let dy = 0; dy <= 3; dy += 1) {
      for (let dz = 0; dz <= 2; dz += 1) {
        for (let dx = 0; dx <= 2; dx += 1) {
          const isEdge = dx === 0 || dx === 2 || dz === 0 || dz === 2;
          const x = 50 + dx, y = fy + dy, z = 50 + dz;
          if (dx === 1 && dz === 1 && dy === 0) {
            setVoxel(x, y, z, ids.coal, 1450.0, { trackFrontier: false });
            heatFrontier.add(idxOf(x, y, z));
          } else if (dx === 1 && dz === 1 && dy === 1) {
            setVoxel(x, y, z, 0, 1260.0, { trackFrontier: false });
          } else if (dx === 1 && dz === 2 && (dy === 1 || dy === 0)) {
            setVoxel(x, y, z, ids.sand, 460.0, { vitrified: true, trackFrontier: false });
          } else if (isEdge && !(dx === 1 && dz === 1 && dy === 3)) {
            // Terracotta brick chimney exterior, dark basalt base, alumina refractory rim
            const brickMat = dy === 0 ? ids.basalt : (dy === 3 ? ids.al2o3 : ids.clay);
            setVoxel(x, y, z, brickMat, 360.0, { trackFrontier: false });
          }
        }
      }
    }
    // Exposed ore + fuel cache beside the furnace
    setVoxel(53, fy, 51, ids.ironOre, 293.15, { trackFrontier: false });
    setVoxel(53, fy, 52, ids.al, 293.15, { trackFrontier: false });
    setVoxel(49, fy, 51, ids.fuel, 293.15, { trackFrontier: false });

    // Plant procedural timber wood trees (`C10H14O5`) with emerald foliage canopies
    for (let z = 6; z < WORLD_SIZE_Z - 6; z += 7) {
      for (let x = 6; x < WORLD_SIZE_X - 6; x += 7) {
        const jx = x + Math.floor(hash2(x, z, seed + 7) * 4);
        const jz = z + Math.floor(hash2(x, z, seed + 13) * 4);
        if (Math.hypot(jx - 48, jz - 52) < 9 || Math.hypot(jx - 43, jz - 42) < 7 || Math.hypot(jx - 60, jz - 44) < 8) continue;
        const biome = getBiomeAt(jx, jz);
        if (biome.id === 'volcanic') continue;
        const gy = heights[jz * WORLD_SIZE_X + jx];
        if (gy <= SEA_LEVEL_Y + 1 || gy >= 31) continue;
        const trunkH = (biome.id === 'timber' ? 5 : 4) + Math.floor(hash2(jx, jz, seed + 29) * 3);
        for (let ty = 1; ty <= trunkH; ty += 1) {
          setVoxel(jx, gy + ty, jz, ids.wood, 293.15, { trackFrontier: false });
        }
        for (let cy = trunkH - 1; cy <= trunkH + 1; cy += 1) {
          const rad = cy === trunkH + 1 ? 1 : 2;
          for (let dz = -rad; dz <= rad; dz += 1) {
            for (let dx = -rad; dx <= rad; dx += 1) {
              if (Math.abs(dx) === rad && Math.abs(dz) === rad && rad === 2) continue;
              if (getMat(jx + dx, gy + cy, jz + dz) === 0) {
                setVoxel(jx + dx, gy + cy, jz + dz, ids.wood, 293.15, { flagMask: VOXEL_FLAG_FOLIAGE, trackFrontier: false });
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
   * Bounded cellular fluid flow (`H2O` leveling/downflow, molten `FeMgSiO4` slower flow + quench)
   * and solid thermal conduction weighted by ULG `kTh / (rho0 * cp)`.
   */
  function stepCellularFluidsAndHeat(onEvent = null, { maxUpdates = 90 } = {}) {
    flowStepParity = (flowStepParity + 1) & 1;
    let flowEvents = 0;
    let quenchEvents = 0;
    let heatUpdates = 0;
    const dirs4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const dirs6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

    const fluidBatch = [...fluidFrontier].slice(0, maxUpdates);
    for (const idx of fluidBatch) {
      fluidFrontier.delete(idx);
      const [x, y, z] = unpackIdx(idx);
      if (!inBounds(x, y, z)) continue;
      const m = matIds[idx];
      const t = tempsK[idx];
      const isWater = m === ids.water && t >= 273.15;
      const basaltMelt = bank.rows[ids.basalt - 1].tMelt;
      const isMagma = m === ids.basalt && t >= basaltMelt;
      if (!isWater && !isMagma) continue;

      if (isMagma && flowStepParity === 0) {
        fluidFrontier.add(idx);
        continue;
      }

      const cd = flowCooldown.get(idx) || 0;
      if (cd > 0) {
        flowCooldown.set(idx, cd - 1);
        fluidFrontier.add(idx);
        continue;
      }

      // Check immediate magma <-> water quenching
      let quenched = false;
      for (const [dx, dy, dz] of dirs6) {
        const nx = x + dx, ny = y + dy, nz = z + dz;
        if (!inBounds(nx, ny, nz)) continue;
        const nIdx = idxOf(nx, ny, nz);
        const nm = matIds[nIdx];
        const nt = tempsK[nIdx];
        if ((isMagma && nm === ids.water && nt >= 273.15) || (isWater && nm === ids.basalt && nt >= basaltMelt)) {
          const mx = isMagma ? x : nx;
          const my = isMagma ? y : ny;
          const mz = isMagma ? z : nz;
          setTemp(mx, my, mz, 620.0);
          quenchEvents += 1;
          onEvent?.({ type: 'quench', x: mx, y: my, z: mz });
          quenched = true;
          break;
        }
        if (isMagma && (nm === ids.wood || nm === ids.coal || nm === ids.fuel)) {
          onEvent?.({ type: 'ignite', x: nx, y: ny, z: nz, matId: nm });
        }
      }
      if (quenched) continue;

      // Try flowing straight down into empty air
      let moved = false;
      if (y > 1 && getMat(x, y - 1, z) === 0) {
        setVoxel(x, y - 1, z, m, Math.max(isMagma ? basaltMelt + 20 : 288, t - (isMagma ? 8 : 0)));
        setVoxel(x, y, z, 0, 293.15);
        flowEvents += 1;
        onEvent?.({ type: 'flow', x: x, y: y - 1, z: z, prevX: x, prevY: y, prevZ: z, isMagma });
        moved = true;
      } else {
        // Lateral spread onto lower drop or open neighbor cell
        const start = (x + z + flowStepParity) & 3;
        for (let k = 0; k < 4; k += 1) {
          const [dx, dz] = dirs4[(start + k) & 3];
          const nx = x + dx, nz = z + dz;
          if (!inBounds(nx, y, nz) || getMat(nx, y, nz) !== 0) continue;
          const hasDrop = y > 1 && getMat(nx, y - 1, nz) === 0;
          const hasSupportBelow = y > 0 && getMat(x, y - 1, z) !== 0;
          if (hasDrop || hasSupportBelow) {
            setVoxel(nx, y, nz, m, Math.max(isMagma ? basaltMelt + 10 : 288, t - (isMagma ? 14 : 0)));
            if (hasDrop) {
              setVoxel(x, y, z, 0, 293.15);
            } else {
              // Leveling step: stop infinite sprawl by imposing short cooldown
              flowCooldown.set(idxOf(nx, y, nz), isMagma ? 3 : 2);
            }
            flowEvents += 1;
            onEvent?.({ type: 'flow', x: nx, y, z: nz, prevX: x, prevY: y, prevZ: z, isMagma });
            moved = true;
            break;
          }
        }
      }
      if (!moved) flowCooldown.delete(idx);
    }

    // Bounded thermal conduction weighted by real ULG diffusivity alpha = kTh / (rho0 * cp)
    const heatBatch = [...heatFrontier].slice(0, maxUpdates);
    for (const idx of heatBatch) {
      heatFrontier.delete(idx);
      const [x, y, z] = unpackIdx(idx);
      if (!inBounds(x, y, z)) continue;
      const m = matIds[idx];
      if (m === 0) continue;
      const tSrc = tempsK[idx];
      if (tSrc <= 345.0) continue;
      const row = bank.rows[m - 1];
      const diff = Math.max(0.015, Math.min(0.28, (row.kTh / Math.max(1e5, row.rho0 * row.cp)) * 18000));
      let stillHot = false;
      for (const [dx, dy, dz] of dirs6) {
        const nx = x + dx, ny = y + dy, nz = z + dz;
        if (!inBounds(nx, ny, nz)) continue;
        const nIdx = idxOf(nx, ny, nz);
        const nm = matIds[nIdx];
        if (nm === 0) continue;
        const nRow = bank.rows[nm - 1];
        const tDst = tempsK[nIdx];
        if (tSrc > tDst + 18.0) {
          // Insulate refractory Al2O3/MgO naturally using their low thermal diffusivity
          const nDiff = Math.max(0.01, Math.min(0.24, (nRow.kTh / Math.max(1e5, nRow.rho0 * nRow.cp)) * 18000));
          const kEff = Math.min(0.22, 0.5 * (diff + nDiff));
          const delta = (tSrc - tDst) * kEff * 0.25;
          if (delta > 2.5) {
            tempsK[nIdx] = Math.min(2800, tDst + delta);
            heatUpdates += 1;
            if (tempsK[nIdx] > 380 && heatFrontier.size < 2500) heatFrontier.add(nIdx);
            if ((nm === ids.wood || nm === ids.coal || nm === ids.fuel) && tempsK[nIdx] >= 560) {
              onEvent?.({ type: 'ignite', x: nx, y: ny, z: nz, matId: nm });
            }
          }
          stillHot = true;
        }
      }
      if (stillHot && tSrc > 360 && heatFrontier.size < 2500) {
        heatFrontier.add(idx);
      }
    }

    return { flowEvents, quenchEvents, heatUpdates };
  }

  function evaluateStructuralCollapse(centerX, centerY, centerZ, radius = 8) {
    const failed = [];
    const x0 = Math.max(0, centerX - radius), x1 = Math.min(WORLD_SIZE_X - 1, centerX + radius);
    const y0 = Math.max(1, centerY - 2), y1 = Math.min(WORLD_SIZE_Y - 1, centerY + radius + 4);
    const z0 = Math.max(0, centerZ - radius), z1 = Math.min(WORLD_SIZE_Z - 1, centerZ + radius);

    const supports = new Map();
    const key = (x, y, z) => (z * WORLD_SIZE_Y + y) * WORLD_SIZE_X + x;
    const queue = [];

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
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

  function stepGranularGravity(cx, cy, cz, radius = 4, onFall = null) {
    const x0 = Math.max(1, cx - radius);
    const x1 = Math.min(WORLD_SIZE_X - 2, cx + radius);
    const z0 = Math.max(1, cz - radius);
    const z1 = Math.min(WORLD_SIZE_Z - 2, cz + radius);
    const y0 = Math.max(2, cy - 3);
    const y1 = Math.min(WORLD_SIZE_Y - 2, cy + 12);
    let moved = 0;
    for (let z = z0; z <= z1 && moved < 16; z += 1) {
      for (let x = x0; x <= x1 && moved < 16; x += 1) {
        for (let y = y0; y <= y1 && moved < 16; y += 1) {
          const m = getMat(x, y, z);
          if (m !== ids.sand || isGlassVoxel(x, y, z)) continue;
          let targetY = y;
          while (targetY > 1) {
            const below = getMat(x, targetY - 1, z);
            if (below === 0 || isLiquidVoxel(x, targetY - 1, z)) targetY -= 1;
            else break;
          }
          if (targetY < y) {
            const tK = getTemp(x, y, z);
            setVoxel(x, y, z, 0, 293.15);
            setVoxel(x, targetY, z, ids.sand, tK, { vitrified: false });
            moved += 1;
            onFall?.({ x, fromY: y, toY: targetY, z, tempK: tK });
          }
        }
      }
    }
    return moved;
  }

  function findSurfaceY(x, z) {
    for (let y = WORLD_SIZE_Y - 1; y >= 0; y -= 1) {
      if (getMat(x, y, z) !== 0) return y;
    }
    return 1;
  }

  function raycast(origin, dir, maxDist = 10.0) {
    // Exact 3D Amanatides-Woo DDA voxel traversal for crisp face normals & placement
    const dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
    const dx = dir[0] / dl, dy = dir[1] / dl, dz = dir[2] / dl;
    let x = Math.floor(origin[0]);
    let y = Math.floor(origin[1]);
    let z = Math.floor(origin[2]);
    const stepX = dx > 0 ? 1 : (dx < 0 ? -1 : 0);
    const stepY = dy > 0 ? 1 : (dy < 0 ? -1 : 0);
    const stepZ = dz > 0 ? 1 : (dz < 0 ? -1 : 0);
    const tDeltaX = stepX !== 0 ? Math.abs(1 / dx) : Infinity;
    const tDeltaY = stepY !== 0 ? Math.abs(1 / dy) : Infinity;
    const tDeltaZ = stepZ !== 0 ? Math.abs(1 / dz) : Infinity;
    let tMaxX = stepX > 0 ? (x + 1 - origin[0]) * tDeltaX : (stepX < 0 ? (origin[0] - x) * tDeltaX : Infinity);
    let tMaxY = stepY > 0 ? (y + 1 - origin[1]) * tDeltaY : (stepY < 0 ? (origin[1] - y) * tDeltaY : Infinity);
    let tMaxZ = stepZ > 0 ? (z + 1 - origin[2]) * tDeltaZ : (stepZ < 0 ? (origin[2] - z) * tDeltaZ : Infinity);
    let prevX = x, prevY = y, prevZ = z;
    let t = 0;

    for (let iter = 0; iter < 128 && t <= maxDist; iter += 1) {
      if (inBounds(x, y, z)) {
        const m = getMat(x, y, z);
        if (m !== 0 && !isLiquidVoxel(x, y, z)) {
          return {
            x, y, z,
            placeX: prevX,
            placeY: prevY,
            placeZ: prevZ,
            matId: m,
            matInfo: bank.rows[m - 1],
            tempK: getTemp(x, y, z),
            stressRatio: getStress(x, y, z),
            damageRatio: getDamage(x, y, z) / 255,
            isGlass: isGlassVoxel(x, y, z),
            dist: t
          };
        }
      }
      prevX = x; prevY = y; prevZ = z;
      if (tMaxX <= tMaxY && tMaxX <= tMaxZ) {
        t = tMaxX; tMaxX += tDeltaX; x += stepX;
      } else if (tMaxY <= tMaxZ) {
        t = tMaxY; tMaxY += tDeltaY; y += stepY;
      } else {
        t = tMaxZ; tMaxZ += tDeltaZ; z += stepZ;
      }
    }
    return null;
  }

  function getPointLights(nearPos = null) {
    const out = [
      { pos: [51.5, SEA_LEVEL_Y + 1.8, 51.5], radius: 2.2, tempK: 1450, intensity: 1.0, flicker: 0.09 },
      { pos: magmaVentLightPos, radius: 3.4, tempK: 1760, intensity: 1.25, flicker: 0.07 }
    ];
    const sorted = torches.slice();
    if (nearPos && sorted.length > 5) {
      sorted.sort((a, b) =>
        Math.hypot(a.x - nearPos[0], a.y - nearPos[1], a.z - nearPos[2]) -
        Math.hypot(b.x - nearPos[0], b.y - nearPos[1], b.z - nearPos[2])
      );
    }
    for (const tc of sorted.slice(0, 5)) {
      out.push({ pos: [tc.x + 0.5, tc.y + 0.7, tc.z + 0.5], radius: 1.9, tempK: 1480, intensity: 0.9, flicker: 0.10 });
    }
    return out;
  }

  generate();

  return {
    bank,
    idOf,
    matIds,
    tempsK,
    damage,
    stress,
    flags,
    dirtyChunks,
    maxSpanByVoxelId,
    inBounds,
    idxOf,
    getMat,
    getTemp,
    setTemp,
    getDamage,
    setDamage,
    getStress,
    isGlassVoxel,
    isFoliageVoxel,
    isTorchVoxel,
    placeTorch,
    getPointLights,
    setVitrified,
    setVoxel,
    isSolid,
    hasSkyAccess,
    isLiquidVoxel,
    getBiomeAt,
    stepCellularFluidsAndHeat,
    findSurfaceY,
    raycast,
    evaluateStructuralCollapse,
    stepGranularGravity,
    markChunkDirtyAt,
    getMaterialInfoForVoxel(mId) {
      if (!mId || mId < 1 || mId > bank.count) return null;
      return bank.rows[mId - 1];
    },
    worldDims: [WORLD_SIZE_X, WORLD_SIZE_Y, WORLD_SIZE_Z],
    ids
  };
}
