// 44x24x44 Multi-Z Mountainside Fortress World with Workshops, Stairs, Floodgates & Fluid Flow
// (`src/fortress/fortressWorld.js`).
//
// `1 voxel = 1.0 m` SI, strictly using all 20 `FORTRESS_MATERIALS`.

import {
  FORTRESS_MATERIALS,
  computeMaxCantileverSpanM,
  createGameMaterialBank
} from '../shared/ulgMaterialLibrary.js';

export const FW_X = 44;
export const FW_Y = 24;
export const FW_Z = 44;

export const DESIG_NONE = 0;
export const DESIG_MINE = 1;
export const DESIG_PILLAR = 2;
export const DESIG_CHANNEL = 3;
export const DESIG_CHOP = 4;
export const DESIG_STAIR = 5;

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
    na: idOf('Na'),
    ti: idOf('Ti'),
    ag: idOf('Ag'),
    zn: idOf('Zn'),
    sic: idOf('SiC')
  };

  const totalCells = FW_X * FW_Y * FW_Z;
  const matIds = new Uint8Array(totalCells);
  const tempsK = new Float32Array(totalCells);
  const stress = new Float32Array(totalCells);
  const desig = new Uint8Array(totalCells);
  const stairs = new Uint8Array(totalCells);
  const looseItems = []; // { id, x, y, z, matKey, kind }
  const fluidFrontier = new Set();
  let flowParity = 0;
  let floodgateOpen = false;
  let nextItemId = 1;
  let dirty = true;

  const smelterPos = [21, 10, 15];
  const forgePos = [25, 10, 15];
  const masonPos = [15, 10, 16];
  const carpenterPos = [15, 10, 21];
  const breweryPos = [27, 10, 22];
  const farmPos = [26, 10, 25];
  const stockpilePos = [17, 10, 23];
  const tavernPos = [25, 10, 23];
  const leverPos = [19, 10, 26];

  const workshops = [
    { kind: 'smelter', label: 'Magma Smelter', pos: smelterPos, matKey: 'Al2O3' },
    { kind: 'forge', label: 'Anvil Forge', pos: forgePos, matKey: 'Fe' },
    { kind: 'mason', label: 'Mason Workshop', pos: masonPos, matKey: 'CaCO3' },
    { kind: 'carpenter', label: 'Carpenter', pos: carpenterPos, matKey: 'C10H14O5' },
    { kind: 'brewery', label: 'Copper Brewery', pos: breweryPos, matKey: 'Cu' },
    { kind: 'farm', label: 'Loam Farm', pos: farmPos, matKey: 'Al2FeSi4O13' }
  ];

  const floodgateCells = [
    [20, 10, 29], [21, 10, 29], [22, 10, 29], [23, 10, 29],
    [20, 11, 29], [21, 11, 29], [22, 11, 29], [23, 11, 29],
    [13, 10, 18] // Subterranean aquifer sluice gate
  ];

  const maxSpan = new Float32Array(bank.count + 1);
  for (let i = 0; i < bank.count; i += 1) {
    maxSpan[i + 1] = Math.max(2.0, Math.min(9.5, computeMaxCantileverSpanM(bank.rows[i]) * 0.65));
  }

  const idxOf = (x, y, z) => (z * FW_Y + y) * FW_X + x;
  const inBounds = (x, y, z) => x >= 0 && x < FW_X && y >= 0 && y < FW_Y && z >= 0 && z < FW_Z;
  const unpackIdx = (idx) => {
    const x = idx % FW_X;
    const t = (idx - x) / FW_X;
    const y = t % FW_Y;
    const z = (t - y) / FW_Y;
    return [x, y, z];
  };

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
  const isStair = (x, y, z) => inBounds(x, y, z) && stairs[idxOf(x, y, z)] === 1;

  function scheduleFluidNeighbors(x, y, z) {
    const dirs = [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    for (const [dx, dy, dz] of dirs) {
      const nx = x + dx, ny = y + dy, nz = z + dz;
      if (!inBounds(nx, ny, nz)) continue;
      const ni = idxOf(nx, ny, nz);
      const m = matIds[ni];
      const t = tempsK[ni];
      if ((m === ids.water && t >= 273.15) || (m === ids.basalt && t >= bank.rows[ids.basalt - 1].tMelt)) {
        if (fluidFrontier.size < 1800) fluidFrontier.add(ni);
      }
    }
  }

  function setVoxel(x, y, z, mId, tempK = 293.15, { trackFluid = true } = {}) {
    if (!inBounds(x, y, z)) return;
    const i = idxOf(x, y, z);
    matIds[i] = mId;
    tempsK[i] = tempK;
    stress[i] = 0;
    dirty = true;
    if (trackFluid) scheduleFluidNeighbors(x, y, z);
  }

  function setTemp(x, y, z, tK) {
    if (!inBounds(x, y, z)) return;
    const i = idxOf(x, y, z);
    tempsK[i] = Math.max(100, Math.min(3400, tK));
    dirty = true;
    scheduleFluidNeighbors(x, y, z);
  }

  function setDesig(x, y, z, d) {
    if (!inBounds(x, y, z)) return;
    desig[idxOf(x, y, z)] = d;
    if (d === DESIG_STAIR) {
      stairs[idxOf(x, y, z)] = 1;
    }
    dirty = true;
  }

  function designateBox(x0, z0, x1, z1, y, desigCode) {
    const ax = Math.max(1, Math.min(FW_X - 2, Math.min(x0, x1)));
    const bx = Math.max(1, Math.min(FW_X - 2, Math.max(x0, x1)));
    const az = Math.max(1, Math.min(FW_Z - 2, Math.min(z0, z1)));
    const bz = Math.max(1, Math.min(FW_Z - 2, Math.max(z0, z1)));
    const yy = Math.max(1, Math.min(FW_Y - 1, Math.round(y)));
    let count = 0;
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        setDesig(x, yy, z, desigCode);
        count += 1;
      }
    }
    return count;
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

  function toggleFloodgate() {
    floodgateOpen = !floodgateOpen;
    for (const [gx, gy, gz] of floodgateCells) {
      if (floodgateOpen) {
        setVoxel(gx, gy, gz, 0, 293.15, { trackFluid: true });
      } else {
        setVoxel(gx, gy, gz, ids.iron, 293.15, { trackFluid: false });
      }
    }
    dirty = true;
    return floodgateOpen;
  }

  function addLooseItem(x, y, z, matKey, kind) {
    if (kind === 'stored') {
      let storedCount = 0;
      let firstStoredIdx = -1;
      for (let i = 0; i < looseItems.length; i += 1) {
        if (looseItems[i]?.kind === 'stored') {
          if (firstStoredIdx < 0) firstStoredIdx = i;
          storedCount += 1;
        }
      }
      if (storedCount >= 32 && firstStoredIdx >= 0) {
        looseItems.splice(firstStoredIdx, 1);
      }
    }
    if (looseItems.length >= 96) {
      let evictIdx = looseItems.findIndex((it) => it && it.kind === 'stored');
      if (evictIdx < 0) evictIdx = looseItems.findIndex((it) => it && !it.reservedBy);
      if (evictIdx >= 0) looseItems.splice(evictIdx, 1);
    }
    looseItems.push({ id: nextItemId++, x, y, z, matKey, kind });
  }

  function generate() {
    matIds.fill(0);
    tempsK.fill(293.15);
    stress.fill(0);
    desig.fill(0);
    stairs.fill(0);
    looseItems.length = 0;
    fluidFrontier.clear();
    floodgateOpen = false;

    for (let z = 0; z < FW_Z; z += 1) {
      for (let x = 0; x < FW_X; x += 1) {
        const slope = 1.0 - z / (FW_Z - 1);
        const ridge = Math.sin(x * 0.20) * 1.6 + Math.cos(z * 0.16 + x * 0.08) * 1.2;
        const topY = Math.max(7, Math.min(22, Math.round(7.5 + slope * 13.5 + ridge)));

        for (let y = 0; y <= topY; y += 1) {
          let m = ids.granite;
          const t = 293.15;
          if (y === 0) m = ids.W;
          else if (y <= 3) m = ids.basalt;
          else if (y === topY) m = z >= 29 ? ids.clay : ids.granite;
          else if (y === topY - 1 && z >= 26) m = ids.lime;
          else {
            const r = hash3(x, y, z);
            if (r > 0.89 && y >= 5 && y <= 14) m = ids.ironOre;
            else if (r > 0.82 && r <= 0.89 && y >= 4 && y <= 12) m = ids.coal;
            else if (r < 0.06 && y >= 5 && y <= 14) m = ids.cu;
            else if (r >= 0.06 && r < 0.095 && y <= 8) m = ids.ti;
            else if (r >= 0.095 && r < 0.12 && y <= 7) m = ids.au;
            else if (r >= 0.12 && r < 0.15 && y <= 10) m = ids.ag;
            else if (r > 0.77 && r <= 0.82 && y >= 6 && y <= 12) m = ids.zn;
            else if (r > 0.73 && r <= 0.77 && y >= 8) m = ids.sn;
          }
          matIds[idxOf(x, y, z)] = m;
          tempsK[idxOf(x, y, z)] = t;
        }

        // Valley river channel along z = 35..38
        if (z >= 35 && z <= 38) {
          for (let y = 6; y <= 7; y += 1) {
            matIds[idxOf(x, y, z)] = ids.water;
            tempsK[idxOf(x, y, z)] = 289.0;
          }
          for (let y = 8; y <= topY; y += 1) matIds[idxOf(x, y, z)] = 0;
        }
      }
    }

    // Deep Magma Chamber (y = 1..4, x = 14..29, z = 6..13) at 1720 K
    for (let z = 6; z <= 13; z += 1) {
      for (let x = 14; x <= 29; x += 1) {
        for (let y = 1; y <= 3; y += 1) {
          matIds[idxOf(x, y, z)] = ids.basalt;
          tempsK[idxOf(x, y, z)] = 1720.0;
        }
        matIds[idxOf(x, 4, z)] = 0;
      }
    }

    // Subterranean Aquifer Pocket (x = 5..12, z = 14..21, y = 9..11) bordering sluice gate (13, 10, 18)
    for (let z = 14; z <= 21; z += 1) {
      for (let x = 5; x <= 12; x += 1) {
        matIds[idxOf(x, 9, z)] = ids.granite;
        matIds[idxOf(x, 10, z)] = ids.water;
        tempsK[idxOf(x, 10, z)] = 286.0;
        matIds[idxOf(x, 11, z)] = 0;
      }
    }

    // Great Hall (x = 14..29, z = 14..27, y = 10..12) + entrance corridor (x = 20..23, z = 28..34)
    for (let z = 14; z <= 34; z += 1) {
      for (let x = 14; x <= 29; x += 1) {
        const isHall = z <= 27;
        const isCorridor = x >= 20 && x <= 23;
        if (!isHall && !isCorridor) continue;
        matIds[idxOf(x, 9, z)] = ids.granite;
        tempsK[idxOf(x, 9, z)] = 293.15;
        for (let y = 10; y <= 12; y += 1) matIds[idxOf(x, y, z)] = 0;
      }
    }

    // Deep Mine Gallery (x = 15..27, z = 15..22, y = 6..8) linked by vertical stairwell (18, y, 18)
    for (let z = 15; z <= 22; z += 1) {
      for (let x = 15; x <= 27; x += 1) {
        matIds[idxOf(x, 5, z)] = ids.basalt;
        tempsK[idxOf(x, 5, z)] = 300.0;
        for (let y = 6; y <= 8; y += 1) matIds[idxOf(x, y, z)] = 0;
      }
    }
    // Vertical stairwell shaft connecting Deep Mine (y=6) <-> Great Hall (y=10) <-> Terrace (y=13)
    for (let y = 6; y <= 13; y += 1) {
      matIds[idxOf(18, y, 18)] = 0;
      stairs[idxOf(18, y, 18)] = 1;
    }

    // Load-bearing iron pillars inside Great Hall
    for (const [px, pz] of [[17, 17], [26, 17], [17, 22], [26, 22]]) {
      for (let y = 10; y <= 12; y += 1) setVoxel(px, y, pz, ids.iron, 293.15, { trackFluid: false });
    }

    // Closed Iron Floodgates across entrance & aquifer sluice gate
    for (const [gx, gy, gz] of floodgateCells) {
      setVoxel(gx, gy, gz, ids.iron, 293.15, { trackFluid: false });
    }

    // 6 Physical Workshops in Great Hall
    setVoxel(smelterPos[0], smelterPos[1], smelterPos[2], ids.alumina, 960.0, { trackFluid: false });
    setVoxel(smelterPos[0] + 1, smelterPos[1], smelterPos[2], ids.alumina, 820.0, { trackFluid: false });
    setVoxel(smelterPos[0], smelterPos[1], smelterPos[2] - 1, ids.coal, 990.0, { trackFluid: false });

    setVoxel(forgePos[0], forgePos[1], forgePos[2], ids.iron, 420.0, { trackFluid: false });
    setVoxel(forgePos[0] + 1, forgePos[1], forgePos[2], ids.ti, 293.15, { trackFluid: false });

    setVoxel(masonPos[0], masonPos[1], masonPos[2], ids.lime, 293.15, { trackFluid: false });
    setVoxel(carpenterPos[0], carpenterPos[1], carpenterPos[2], ids.wood, 293.15, { trackFluid: false });
    setVoxel(breweryPos[0], breweryPos[1], breweryPos[2], ids.cu, 293.15, { trackFluid: false });
    setVoxel(farmPos[0], farmPos[1], farmPos[2], ids.clay, 293.15, { trackFluid: false });
    setVoxel(leverPos[0], leverPos[1], leverPos[2], ids.sic, 293.15, { trackFluid: false });

    // Rich veins & starter MINE designations along Great Hall east wall & Deep Mine
    for (let z = 16; z <= 22; z += 1) {
      setVoxel(30, 10, z, ids.ironOre, 293.15, { trackFluid: false });
      setVoxel(30, 11, z, ids.ironOre, 293.15, { trackFluid: false });
      setDesig(30, 10, z, DESIG_MINE);
      setVoxel(28, 6, z - 1, ids.ti, 293.15, { trackFluid: false });
      setVoxel(28, 7, z - 1, ids.au, 293.15, { trackFluid: false });
      setVoxel(14, 6, z - 1, ids.ag, 293.15, { trackFluid: false });
    }

    // Surface timber grove south of river
    for (const [tx, tz] of [[8, 40], [14, 41], [20, 40], [28, 40], [34, 41], [37, 30]]) {
      let sy = 7;
      for (let y = FW_Y - 1; y >= 0; y -= 1) {
        if (isSolid(tx, y, tz)) { sy = y; break; }
      }
      for (let h = 1; h <= 3; h += 1) {
        setVoxel(tx, sy + h, tz, ids.wood, 293.15, { trackFluid: false });
        if (h === 1) setDesig(tx, sy + h, tz, DESIG_CHOP);
      }
    }

    addLooseItem(17.5, 10, 22.5, 'Fe2O3', 'ore');
    addLooseItem(18.5, 10, 23.5, 'C', 'coal');
    addLooseItem(17.5, 10, 24.0, 'Cu', 'ore');
    addLooseItem(16.5, 10, 23.5, 'C10H14O5', 'wood');
    addLooseItem(19.0, 10, 22.5, 'Ti', 'ore');
    dirty = true;
  }

  function stepFortressFluids(onEvent = null, { maxUpdates = 70 } = {}) {
    flowParity = (flowParity + 1) & 1;
    let flowEvents = 0;
    let quenchEvents = 0;
    const dirs4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const dirs6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    const basaltMelt = bank.rows[ids.basalt - 1].tMelt;

    const batch = [...fluidFrontier].slice(0, maxUpdates);
    for (const idx of batch) {
      fluidFrontier.delete(idx);
      const [x, y, z] = unpackIdx(idx);
      if (!inBounds(x, y, z)) continue;
      const m = matIds[idx];
      const t = tempsK[idx];
      const isWater = m === ids.water && t >= 273.15;
      const isMagma = m === ids.basalt && t >= basaltMelt;
      if (!isWater && !isMagma) continue;

      if (isMagma && flowParity === 0) {
        fluidFrontier.add(idx);
        continue;
      }

      let quenched = false;
      for (const [dx, dy, dz] of dirs6) {
        const nx = x + dx, ny = y + dy, nz = z + dz;
        if (!inBounds(nx, ny, nz)) continue;
        const ni = idxOf(nx, ny, nz);
        const nm = matIds[ni];
        const nt = tempsK[ni];
        if ((isMagma && nm === ids.water && nt >= 273.15) || (isWater && nm === ids.basalt && nt >= basaltMelt)) {
          const mx = isMagma ? x : nx, my = isMagma ? y : ny, mz = isMagma ? z : nz;
          setTemp(mx, my, mz, 620.0);
          quenchEvents += 1;
          onEvent?.({ type: 'quench', x: mx, y: my, z: mz });
          quenched = true;
          break;
        }
      }
      if (quenched) continue;

      if (y > 1 && getMat(x, y - 1, z) === 0) {
        setVoxel(x, y - 1, z, m, isMagma ? Math.max(basaltMelt + 20, t - 10) : 288.0);
        const isAquiferIntake = (isWater && x === 12 && y === 10 && z === 18 && floodgateOpen);
        if (!isAquiferIntake) setVoxel(x, y, z, 0, 293.15);
        flowEvents += 1;
        onEvent?.({ type: 'flow', x, y: y - 1, z, prevX: x, prevY: y, prevZ: z, isMagma });
      } else {
        const start = (x + z + flowParity) & 3;
        for (let k = 0; k < 4; k += 1) {
          const [dx, dz] = dirs4[(start + k) & 3];
          const nx = x + dx, nz = z + dz;
          if (!inBounds(nx, y, nz) || getMat(nx, y, nz) !== 0) continue;
          setVoxel(nx, y, nz, m, isMagma ? Math.max(basaltMelt + 10, t - 16) : 288.0);
          const isAquiferIntake = (isWater && x === 12 && y === 10 && z === 18 && floodgateOpen);
          if (!isAquiferIntake) setVoxel(x, y, z, 0, 293.15);
          flowEvents += 1;
          onEvent?.({ type: 'flow', x: nx, y, z: nz, prevX: x, prevY: y, prevZ: z, isMagma });
          break;
        }
      }
    }
    return { flowEvents, quenchEvents };
  }

  function evaluateCaveInStress({ collapse = true } = {}) {
    const failed = [];
    const distMap = new Float32Array(totalCells);
    distMap.fill(99);
    const queue = [];

    for (let z = 0; z < FW_Z; z += 1) {
      for (let x = 0; x < FW_X; x += 1) {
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
          if (nd < 16) queue.push(nx, ny, nz);
        }
      }
    }

    let maxStressFound = 0;
    for (let z = 1; z < FW_Z - 1; z += 1) {
      for (let y = 6; y < FW_Y - 1; y += 1) {
        for (let x = 1; x < FW_X - 1; x += 1) {
          const m = getMat(x, y, z);
          if (m === 0 || isLiquid(x, y, z)) continue;
          if (isSolid(x, y - 1, z)) {
            stress[idxOf(x, y, z)] = 0;
            continue;
          }
          const span = distMap[idxOf(x, y, z)];
          const limit = maxSpan[m] || 3.4;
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
        addLooseItem(f.x + 0.5, f.y >= 10 ? 10 : 6, f.z + 0.5, f.matKey, 'stone');
      }
    }
    dirty = true;
    return { failed, maxStressFound };
  }

  function findPath(start, goal, maxNodes = 640) {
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
      if (getTemp(x, y, z) > 440) return false;
      if (isStair(x, y, z)) return true;
      return isSolid(x, y - 1, z);
    };

    const gScore = new Map([[key(sx, sy, sz), 0]]);
    const parent = new Map();
    const open = [{ x: sx, y: sy, z: sz, f: Math.abs(gx - sx) + Math.abs(gy - sy) + Math.abs(gz - sz) }];
    const closed = new Set();

    const stepDirs = [
      [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1],
      [1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1],
      [1, -1, 0], [-1, -1, 0], [0, -1, 1], [0, -1, -1],
      [0, 1, 0], [0, -1, 0]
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
        if (dx === 0 && dz === 0 && !isStair(cur.x, cur.y, cur.z) && !isStair(nx, ny, nz)) continue;
        if (!isWalkable(nx, ny, nz)) continue;
        const nk = key(nx, ny, nz);
        if (closed.has(nk)) continue;
        const tentG = curG + (dy !== 0 ? 1.4 : 1.0);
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
          if (m === ids.ironOre || m === ids.cu || m === ids.au || m === ids.ti || m === ids.ag) {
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

  const stockpiles = {
    oreFe: 4,
    oreCu: 3,
    oreAu: 1,
    stone: 12,
    wood: 8,
    coal: 6,
    ingotsFe: 2,
    ingotsCu: 1,
    ingotsAu: 0,
    aleBarrels: 4,
    forgedArms: 1
  };
  function addStockpile(key, delta) {
    if (key in stockpiles) {
      stockpiles[key] = Math.max(0, stockpiles[key] + delta);
      return stockpiles[key];
    }
    return 0;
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
    stairs,
    looseItems,
    stockpiles,
    addStockpile,
    workshops,
    floodgateCells,
    get floodgateOpen() { return floodgateOpen; },
    smelterPos,
    forgePos,
    masonPos,
    carpenterPos,
    breweryPos,
    farmPos,
    stockpilePos,
    tavernPos,
    leverPos,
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
    isStair,
    designateBox,
    setVoxel,
    isLiquid,
    isSolid,
    toggleFloodgate,
    stepFortressFluids,
    addLooseItem,
    evaluateCaveInStress,
    findPath,
    findDesignations,
    findNearestOre,
    worldDims: [FW_X, FW_Y, FW_Z]
  };
}
