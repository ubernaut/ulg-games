// 3D Mountainside Fortress Voxel World with Z-Level Cutaway, Ore Veins, Aquifer & Magma
// (`src/fortress/fortressWorld.js`).
//
// `32 x 20 x 32` voxels (`1 voxel = 1.0 m` SI), strictly using `FORTRESS_MATERIALS`.

import {
  FORTRESS_MATERIALS,
  computeMaxCantileverSpanM,
  createGameMaterialBank
} from '../shared/ulgMaterialLibrary.js';

export const FW_X = 32;
export const FW_Y = 20;
export const FW_Z = 32;

export const DESIG_NONE = 0;
export const DESIG_MINE = 1;
export const DESIG_PILLAR = 2;
export const DESIG_CHANNEL = 3;
export const DESIG_CHOP = 4;

export function createFortressWorld({ seed = 9001 } = {}) {
  const bank = createGameMaterialBank(FORTRESS_MATERIALS);
  const idOf = (k) => (bank.ids[k] ?? 0) + 1;

  const ids = {
    granite: idOf('KAlSi3O8'),
    basalt: idOf('FeMgSiO4'),
    clay: idOf('Al2FeSi4O13'),
    lime: idOf('CaCO3'),
    ironOre: idOf('Fe2O3'),
    cu: idOf('Cu'),
    sn: idOf('Sn'),
    au: idOf('Au'),
    coal: idOf('C'),
    wood: idOf('C10H14O5'),
    water: idOf('H2O'),
    iron: idOf('Fe'),
    sand: idOf('SiO2'),
    alumina: idOf('Al2O3'),
    W: idOf('W'),
    na: idOf('Na')
  };

  const matIds = new Uint8Array(FW_X * FW_Y * FW_Z);
  const tempsK = new Float32Array(FW_X * FW_Y * FW_Z);
  const stress = new Float32Array(FW_X * FW_Y * FW_Z);
  const desig = new Uint8Array(FW_X * FW_Y * FW_Z);
  const looseItems = []; // { id, x, y, z, matKey, kind: 'ore'|'coal'|'wood'|'stone'|'ingot' }
  let nextItemId = 1;
  let dirty = true;

  // Real ULG cantilever roof-span limits per material
  const maxSpan = new Float32Array(bank.count + 1);
  for (let i = 0; i < bank.count; i += 1) {
    // Tighter architectural cavern span factor so large unsupported rooms really trigger cave-ins!
    maxSpan[i + 1] = Math.max(1.8, Math.min(9.0, computeMaxCantileverSpanM(bank.rows[i]) * 0.65));
  }

  const idxOf = (x, y, z) => (z * FW_Y + y) * FW_X + x;
  const inBounds = (x, y, z) => x >= 0 && x < FW_X && y >= 0 && y < FW_Y && z >= 0 && z < FW_Z;

  function hash3(x, y, z) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + seed;
    n = (n ^ (n >>> 13)) | 0;
    n = Math.imul(n, 1274126177) | 0;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  const getMat = (x, y, z) => (inBounds(x, y, z) ? matIds[idxOf(x, y, z)] : (y < 0 ? ids.W : 0));
  const getTemp = (x, y, z) => (inBounds(x, y, z) ? tempsK[idxOf(x, y, z)] : 293.15);
  const getStress = (x, y, z) => (inBounds(x, y, z) ? stress[idxOf(x, y, z)] : 0);
  const getDesig = (x, y, z) => (inBounds(x, y, z) ? desig[idxOf(x, y, z)] : 0);

  function setVoxel(x, y, z, mId, tempK = 293.15) {
    if (!inBounds(x, y, z)) return;
    const i = idxOf(x, y, z);
    matIds[i] = mId;
    tempsK[i] = tempK;
    stress[i] = 0;
    dirty = true;
  }

  function setTemp(x, y, z, tK) {
    if (!inBounds(x, y, z)) return;
    tempsK[idxOf(x, y, z)] = Math.max(100, Math.min(3400, tK));
    dirty = true;
  }

  function setDesig(x, y, z, d) {
    if (!inBounds(x, y, z)) return;
    desig[idxOf(x, y, z)] = d;
    dirty = true;
  }

  function isLiquid(x, y, z) {
    const m = getMat(x, y, z);
    if (m === 0) return false;
    const row = bank.rows[m - 1];
    const t = getTemp(x, y, z);
    return (m === ids.water && t >= row.tMelt) || (m === ids.basalt && t >= row.tMelt);
  }

  function isSolid(x, y, z) {
    const m = getMat(x, y, z);
    return m !== 0 && !isLiquid(x, y, z);
  }

  const smelterPos = [16, 9, 13];
  const stockpilePos = [14, 9, 19];
  const tavernPos = [19, 9, 19];

  function generate() {
    matIds.fill(0);
    tempsK.fill(293.15);
    stress.fill(0);
    desig.fill(0);
    looseItems.length = 0;

    for (let z = 0; z < FW_Z; z += 1) {
      for (let x = 0; x < FW_X; x += 1) {
        // Mountainside rising steeply from south valley (z=31, y=7) to north peak (z=0, y=17)
        const slope = 1.0 - z / (FW_Z - 1);
        const ridge = Math.sin(x * 0.25) * 1.4 + Math.cos(z * 0.18 + x * 0.1) * 1.0;
        const topY = Math.max(6, Math.min(18, Math.round(6.5 + slope * 10.5 + ridge)));

        for (let y = 0; y <= topY; y += 1) {
          let m = ids.granite;
          let t = 293.15;
          if (y === 0) m = ids.W;
          else if (y <= 3) m = ids.basalt;
          else if (y === topY) m = z >= 20 ? ids.clay : ids.granite;
          else if (y === topY - 1 && z >= 18) m = ids.lime;
          else {
            const r = hash3(x, y, z);
            if (r > 0.89 && y >= 5 && y <= 12) m = ids.ironOre;
            else if (r > 0.83 && r <= 0.89 && y >= 4 && y <= 11) m = ids.coal;
            else if (r < 0.06 && y >= 5 && y <= 13) m = ids.cu;
            else if (r < 0.09 && r >= 0.06 && y <= 7) m = ids.au;
            else if (r > 0.78 && r <= 0.83 && y >= 8) m = ids.sn;
          }
          matIds[idxOf(x, y, z)] = m;
          tempsK[idxOf(x, y, z)] = t;
        }

        // Valley river channel along z = 25..27
        if (z >= 25 && z <= 27) {
          for (let y = 6; y <= 7; y += 1) {
            matIds[idxOf(x, y, z)] = ids.water;
            tempsK[idxOf(x, y, z)] = 289.0;
          }
          for (let y = 8; y <= topY; y += 1) {
            matIds[idxOf(x, y, z)] = 0;
          }
        }
      }
    }

    // Deep Magma Chamber (y = 1..3, x = 10..22, z = 6..12) at 1680 K!
    for (let z = 6; z <= 12; z += 1) {
      for (let x = 10; x <= 22; x += 1) {
        for (let y = 1; y <= 3; y += 1) {
          matIds[idxOf(x, y, z)] = ids.basalt;
          tempsK[idxOf(x, y, z)] = 1690.0;
        }
        matIds[idxOf(x, 4, z)] = 0;
      }
    }

    // Underground Aquifer pocket (y = 6..7, x = 4..9, z = 10..15)
    for (let z = 10; z <= 15; z += 1) {
      for (let x = 4; x <= 9; x += 1) {
        matIds[idxOf(x, 6, z)] = ids.water;
        tempsK[idxOf(x, 6, z)] = 286.0;
        matIds[idxOf(x, 7, z)] = 0;
      }
    }

    // Starter carved Fortress Hall (y = 9..11, x = 11..21, z = 11..22) + entrance corridor to valley
    for (let z = 11; z <= 24; z += 1) {
      for (let x = 11; x <= 21; x += 1) {
        const isHall = z <= 21;
        const isCorridor = x >= 14 && x <= 18;
        if (!isHall && !isCorridor) continue;
        // Solid stone floor at y = 8
        matIds[idxOf(x, 8, z)] = ids.granite;
        tempsK[idxOf(x, 8, z)] = 293.15;
        for (let y = 9; y <= 11; y += 1) {
          matIds[idxOf(x, y, z)] = 0;
        }
      }
    }
    // Load-bearing iron/granite pillars inside starter hall
    for (const [px, pz] of [[13, 14], [19, 14], [13, 18], [19, 18]]) {
      for (let y = 9; y <= 11; y += 1) setVoxel(px, y, pz, ids.iron, 293.15);
    }

    // Alumina refractory smelter hearth (`Al2O3`) glowing warmly in north-center hall
    setVoxel(smelterPos[0], smelterPos[1], smelterPos[2], ids.alumina, 920.0);
    setVoxel(smelterPos[0] + 1, smelterPos[1], smelterPos[2], ids.alumina, 780.0);
    setVoxel(smelterPos[0], smelterPos[1], smelterPos[2] - 1, ids.coal, 980.0);

    // Rich Hematite Iron Ore & Copper veins right along east/west starter walls + initial mine designations
    for (let z = 13; z <= 17; z += 1) {
      setVoxel(22, 9, z, ids.ironOre, 293.15);
      setVoxel(22, 10, z, ids.ironOre, 293.15);
      setDesig(22, 9, z, DESIG_MINE);
      setVoxel(10, 9, z, ids.cu, 293.15);
      setVoxel(10, 10, z, ids.coal, 293.15);
    }

    // Surface timber grove (`C10H14O5`) south of river
    for (const [tx, tz] of [[7, 29], [11, 29], [21, 29], [25, 29], [27, 23]]) {
      let sy = 6;
      for (let y = FW_Y - 1; y >= 0; y -= 1) {
        if (isSolid(tx, y, tz)) { sy = y; break; }
      }
      for (let h = 1; h <= 3; h += 1) {
        setVoxel(tx, sy + h, tz, ids.wood, 293.15);
        if (h === 1) setDesig(tx, sy + h, tz, DESIG_CHOP);
      }
    }

    // Seed initial loose items near stockpile so haulers/smelters can act right away
    addLooseItem(14.5, 9, 18.5, 'Fe2O3', 'ore');
    addLooseItem(15.5, 9, 18.5, 'C', 'coal');
    addLooseItem(14.5, 9, 19.5, 'Cu', 'ore');
    addLooseItem(15.5, 9, 17.5, 'C10H14O5', 'wood');
    dirty = true;
  }

  function addLooseItem(x, y, z, matKey, kind) {
    looseItems.push({ id: nextItemId++, x, y, z, matKey, kind });
  }

  /**
   * Compute 3D roof-span structural stress across excavated ceiling blocks.
   * Unsupported ceiling voxels exceeding real ULG material span fracture into cave-in debris!
   */
  function evaluateCaveInStress({ collapse = true } = {}) {
    const failed = [];
    // Compute Manhattan distance from solid supporting columns at y=8..13
    const distMap = new Float32Array(FW_X * FW_Y * FW_Z);
    distMap.fill(99);
    const queue = [];

    for (let z = 0; z < FW_Z; z += 1) {
      for (let x = 0; x < FW_X; x += 1) {
        // Vertical load columns anchored at bedrock/solid lower strata
        let anchored = true;
        for (let y = 0; y < FW_Y; y += 1) {
          if (!isSolid(x, y, z)) {
            anchored = false;
            continue;
          }
          if (anchored) {
            const i = idxOf(x, y, z);
            distMap[i] = 0;
            queue.push(x, y, z);
          }
        }
      }
    }

    let head = 0;
    const dirs = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]];
    while (head < queue.length) {
      const x = queue[head++];
      const y = queue[head++];
      const z = queue[head++];
      const d = distMap[idxOf(x, y, z)];
      for (let k = 0; k < dirs.length; k += 1) {
        const nx = x + dirs[k][0];
        const ny = y + dirs[k][1];
        const nz = z + dirs[k][2];
        if (!inBounds(nx, ny, nz) || !isSolid(nx, ny, nz)) continue;
        const step = dirs[k][1] > 0 ? 0.25 : 1.0;
        const nd = d + step;
        const ni = idxOf(nx, ny, nz);
        if (nd < distMap[ni]) {
          distMap[ni] = nd;
          if (nd < 14) queue.push(nx, ny, nz);
        }
      }
    }

    let maxStressFound = 0;
    for (let z = 1; z < FW_Z - 1; z += 1) {
      for (let y = 9; y < FW_Y - 1; y += 1) {
        for (let x = 1; x < FW_X - 1; x += 1) {
          const m = getMat(x, y, z);
          if (m === 0 || isLiquid(x, y, z)) continue;
          const belowOpen = !isSolid(x, y - 1, z);
          if (!belowOpen) {
            stress[idxOf(x, y, z)] = 0;
            continue;
          }
          const span = distMap[idxOf(x, y, z)];
          const limit = maxSpan[m] || 3.2;
          const ratio = Math.min(2.0, span / limit);
          stress[idxOf(x, y, z)] = ratio;
          if (ratio > maxStressFound) maxStressFound = ratio;
          if (collapse && ratio > 1.0) {
            failed.push({ x, y, z, matKey: bank.rows[m - 1].key, tempK: getTemp(x, y, z) });
          }
        }
      }
    }

    if (collapse && failed.length > 0) {
      for (const f of failed) {
        setVoxel(f.x, f.y, f.z, 0, 293.15);
        addLooseItem(f.x + 0.5, 9, f.z + 0.5, f.matKey, 'stone');
      }
    }
    dirty = true;
    return { failed, maxStressFound };
  }

  /**
   * Bounded 3D A* pathfinder across walkable fortress floors, ramps & stairs.
   */
  function findPath(start, goal, maxNodes = 420) {
    const sx = Math.max(0, Math.min(FW_X - 1, Math.floor(start[0])));
    const sy = Math.max(1, Math.min(FW_Y - 1, Math.floor(start[1])));
    const sz = Math.max(0, Math.min(FW_Z - 1, Math.floor(start[2])));
    const gx = Math.max(0, Math.min(FW_X - 1, Math.floor(goal[0])));
    const gy = Math.max(1, Math.min(FW_Y - 1, Math.floor(goal[1])));
    const gz = Math.max(0, Math.min(FW_Z - 1, Math.floor(goal[2])));

    const key = (x, y, z) => (z * FW_Y + y) * FW_X + x;
    const isWalkable = (x, y, z) => {
      if (!inBounds(x, y, z) || y <= 0) return false;
      if (isSolid(x, y, z) || isLiquid(x, y, z)) return false;
      if (!isSolid(x, y - 1, z)) return false;
      if (getTemp(x, y, z) > 420) return false;
      return true;
    };

    const gScore = new Map([[key(sx, sy, sz), 0]]);
    const parent = new Map();
    const open = [{ x: sx, y: sy, z: sz, f: Math.abs(gx - sx) + Math.abs(gy - sy) + Math.abs(gz - sz) }];
    const closed = new Set();

    const stepDirs = [
      [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1],
      [1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1],
      [1, -1, 0], [-1, -1, 0], [0, -1, 1], [0, -1, -1]
    ];

    let expanded = 0;
    while (open.length > 0 && expanded < maxNodes) {
      let bestI = 0;
      for (let i = 1; i < open.length; i += 1) {
        if (open[i].f < open[bestI].f) bestI = i;
      }
      const cur = open.splice(bestI, 1)[0];
      const ck = key(cur.x, cur.y, cur.z);
      if (Math.abs(cur.x - gx) <= 1 && Math.abs(cur.z - gz) <= 1 && Math.abs(cur.y - gy) <= 1) {
        const path = [];
        let pKey = ck;
        let cx = cur.x, cy = cur.y, cz = cur.z;
        while (pKey !== undefined) {
          path.push([cx + 0.5, cy, cz + 0.5]);
          const prev = parent.get(pKey);
          if (!prev) break;
          cx = prev[0]; cy = prev[1]; cz = prev[2];
          pKey = key(cx, cy, cz);
        }
        path.reverse();
        return path;
      }
      if (closed.has(ck)) continue;
      closed.add(ck);
      expanded += 1;

      const curG = gScore.get(ck) ?? 0;
      for (const [dx, dy, dz] of stepDirs) {
        const nx = cur.x + dx, ny = cur.y + dy, nz = cur.z + dz;
        if (!isWalkable(nx, ny, nz)) continue;
        const nk = key(nx, ny, nz);
        if (closed.has(nk)) continue;
        const tentG = curG + (dy !== 0 ? 1.5 : 1.0);
        if (tentG < (gScore.get(nk) ?? Infinity)) {
          gScore.set(nk, tentG);
          parent.set(nk, [cur.x, cur.y, cur.z]);
          const h = Math.abs(gx - nx) + Math.abs(gy - ny) + Math.abs(gz - nz);
          open.push({ x: nx, y: ny, z: nz, f: tentG + h });
        }
      }
    }
    return [];
  }

  function findDesignations(type, limit = 16) {
    const out = [];
    for (let z = 0; z < FW_Z && out.length < limit; z += 1) {
      for (let y = 1; y < FW_Y && out.length < limit; y += 1) {
        for (let x = 0; x < FW_X && out.length < limit; x += 1) {
          if (desig[idxOf(x, y, z)] === type) out.push([x, y, z]);
        }
      }
    }
    return out;
  }

  function findNearestOre(pos) {
    let best = null;
    let bestD = Infinity;
    for (let z = 0; z < FW_Z; z += 1) {
      for (let y = 5; y <= 14; y += 1) {
        for (let x = 0; x < FW_X; x += 1) {
          const m = getMat(x, y, z);
          if (m === ids.ironOre || m === ids.cu || m === ids.au || m === ids.sn) {
            const d = Math.hypot(x - pos[0], y - pos[1], z - pos[2]);
            if (d < bestD) {
              bestD = d;
              best = `${bank.rows[m - 1].key}@(${x},${y},${z})`;
            }
          }
        }
      }
    }
    return best;
  }

  generate();
  evaluateCaveInStress({ collapse: false });

  return {
    bank,
    ids,
    matIds,
    tempsK,
    stress,
    desig,
    looseItems,
    smelterPos,
    stockpilePos,
    tavernPos,
    get dirty() { return dirty; },
    clearDirty() { dirty = false; },
    markDirty() { dirty = true; },
    inBounds,
    idxOf,
    getMat,
    getTemp,
    setTemp,
    getStress,
    getDesig,
    setDesig,
    setVoxel,
    isLiquid,
    isSolid,
    addLooseItem,
    evaluateCaveInStress,
    findPath,
    findDesignations,
    findNearestOre,
    worldDims: [FW_X, FW_Y, FW_Z]
  };
}
