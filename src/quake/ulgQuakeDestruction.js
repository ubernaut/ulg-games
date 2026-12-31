// ULG-Quake Destructible Terrain, BSP Face Carving & Collision Manager
// (`src/quake/ulgQuakeDestruction.js`).
//
// Builds a 3D cell grid over the active Quake BSP level (voxelSize = 24 Quake units ~= 0.64 m):
//   - Maps every non-sky BSP triangle & its Quake texture to a real ULG Gate 1-2 material
//   - Protects the outer hull boundary so players never fall into void
//   - Tracks per-cell structural damage against real ULG yield_sigma & Pugh toughness
//   - On breach:
//       1) Hides/collapses breached triangles directly inside Three.js BatchedMesh geometry
//       2) Registers carved sphere/box regions so `world.js` (SV_RecursiveHullCheck / SV_Move)
//          and `pmove.js` (PM_RecursiveHullCheck) return CONTENTS_EMPTY inside craters!
//       3) Updates the live GPU solid occupancy grid & spawns bonded ULG2 MLS-MPM rubble
//          particles of that exact Gate 1-2 material + FVM blast overpressure/fireball!

import {
  computeElectricalConductivityClass,
  deriveCombustionEnthalpyJKg,
  queryMaterialReactions
} from '../shared/ulgMaterialLibrary.js';
import {
  getQuakeMaterialBank,
  getQuakeMaterialDestructionStats,
  quakeToUlgPos,
  ulgToQuakePos,
  QUAKE_UNITS_PER_METER
} from './ulgQuakeMaterials.js';

export const QUAKE_VOXEL_SIZE_U = 24;
export const QUAKE_VOXEL_SIZE_M = QUAKE_VOXEL_SIZE_U / QUAKE_UNITS_PER_METER; // ~0.64 m

// Shared global registry read synchronously by `world.js`, `pmove.js`, and weapon VFX hooks
let _activeDestruction = null;
let _onRocketTrailCb = null;
let _onMuzzleFlashCb = null;
let _lastTrailMs = 0;
let _lastFlashMs = 0;
export function setActiveQuakeDestruction(mgr) {
  _activeDestruction = mgr;
}
export function getActiveQuakeDestruction() {
  return _activeDestruction;
}
export function setQuakeVfxCallbacks({ onRocketTrail = null, onMuzzleFlash = null } = {}) {
  _onRocketTrailCb = onRocketTrail;
  _onMuzzleFlashCb = onMuzzleFlash;
}
export function notifyQuakeRocketTrail(posQ, kind = 0) {
  if (!_onRocketTrailCb || !posQ) return;
  const now = performance.now();
  if (now - _lastTrailMs < 42) return;
  _lastTrailMs = now;
  _onRocketTrailCb(posQ, kind);
}
export function notifyQuakeMuzzleFlash(posQ, colorHex = 0xffbb55) {
  if (!_onMuzzleFlashCb || !posQ) return;
  const now = performance.now();
  if (now - _lastFlashMs < 35) return;
  _lastFlashMs = now;
  _onMuzzleFlashCb(posQ, colorHex);
}

/**
 * Fast query invoked by Quake collision checks (`world.js` / `pmove.js`) to test
 * whether a Quake world-space point lies inside a blasted/carved crater cavity.
 */
export function isQuakePointCarved(p) {
  if (!_activeDestruction || !p) return false;
  return _activeDestruction.isPointCarved(p);
}

/**
 * Creates a destructible BSP terrain manager tied to the loaded Quake world model.
 */
export function createQuakeDestructionManager({
  worldOriginOffsetQ = [0, 0, 0],
  occGridDims = [48, 24, 48],
  occCellSizeM = 1.0,
  domainMinY = -2.0
} = {}) {
  const bank = getQuakeMaterialBank();
  const [ox, oy, oz] = occGridDims;
  const occGrid = new Uint32Array(ox * oy * oz);
  let originOffsetQ = [...worldOriginOffsetQ];

  // Tracked BSP triangle batches registered by `gl_rsurf.js`
  const registeredSurfaces = []; // { mesh, instanceId, texName, matKey, centerQ, minQ, maxQ, triCount, vertsQ, carved }
  // Tracked cell states keyed by `${cx},${cy},${cz}` (in Quake voxel grid coords)
  const cells = new Map();
  // Carved crater spheres (for exact continuous collision carving in world.js / pmove.js!)
  const carvedSpheres = []; // { cx, cy, cz, r, r2 }
  // Active electrical plasma arcs & recent craters for dynamic WebGPU line rendering + occluder exclusion
  const activeArcs = []; // { fromU, toU, ttlS, maxTtlS, color }
  const recentCraters = []; // { posQ, r, ttlS }
  // Outer hull bounds from map AABB (with safety inset so players cannot breach outer void)
  let hullMinQ = [-1e5, -1e5, -1e5];
  let hullMaxQ = [1e5, 1e5, 1e5];

  let carvedCellCount = 0;
  let carvedTriCount = 0;
  let totalDamageEvents = 0;
  let lightningArcCount = 0;
  let ricochetCount = 0;
  let propExplosions = 0;
  let chemicalReactionsTriggered = 0;
  let lastCraterPosQ = null;
  let onCarvedCallback = null;
  let onSpawnDebrisCallback = null;
  let onBlastFluidCallback = null;
  let onImpactCallback = null;
  let onDecalCallback = null;
  let impactDepth = 0;

  function setWorldBounds(mins, maxs) {
    if (!mins || !maxs) return;
    hullMinQ = [mins[0] + 40, mins[1] + 40, mins[2] + 32];
    hullMaxQ = [maxs[0] - 40, maxs[1] - 40, maxs[2] - 32];
  }

  function resetLevel(nextOriginOffsetQ = null) {
    if (nextOriginOffsetQ) originOffsetQ = [...nextOriginOffsetQ];
    registeredSurfaces.length = 0;
    cells.clear();
    carvedSpheres.length = 0;
    activeArcs.length = 0;
    recentCraters.length = 0;
    occGrid.fill(0);
    carvedCellCount = 0;
    carvedTriCount = 0;
    totalDamageEvents = 0;
    lightningArcCount = 0;
    ricochetCount = 0;
    propExplosions = 0;
    chemicalReactionsTriggered = 0;
    lastCraterPosQ = null;
  }

  function restoreTerrain() {
    carvedSpheres.length = 0;
    activeArcs.length = 0;
    recentCraters.length = 0;
    carvedCellCount = 0;
    carvedTriCount = 0;
    for (const c of cells.values()) {
      c.damage = 0;
      c.crackStage = 0;
      c.carved = false;
      c.tempK = c.baseTempK;
    }
    for (const s of registeredSurfaces) {
      if (s.carved && s.mesh && typeof s.mesh.setVisibleAt === 'function') {
        s.mesh.setVisibleAt(s.instanceId, true);
      }
      s.carved = false;
    }
    rebuildOccupancyGrid();
  }

  function quakePosToCellKey(p) {
    const cx = Math.floor(p[0] / QUAKE_VOXEL_SIZE_U);
    const cy = Math.floor(p[1] / QUAKE_VOXEL_SIZE_U);
    const cz = Math.floor(p[2] / QUAKE_VOXEL_SIZE_U);
    return `${cx},${cy},${cz}`;
  }

  function quakeToOccIdx(qPos) {
    const u = quakeToUlgPos(qPos, originOffsetQ);
    const halfX = (ox * occCellSizeM) * 0.5;
    const halfZ = (oz * occCellSizeM) * 0.5;
    const ix = Math.floor((u[0] + halfX) / occCellSizeM);
    const iy = Math.floor((u[1] - domainMinY) / occCellSizeM);
    const iz = Math.floor((u[2] + halfZ) / occCellSizeM);
    if (ix < 0 || ix >= ox || iy < 0 || iy >= oy || iz < 0 || iz >= oz) return -1;
    return (iz * oy + iy) * ox + ix;
  }

  function registerSurfaceInstance({ mesh, instanceId, texName, positionsF32 }) {
    if (!positionsF32 || positionsF32.length < 9) return;
    const stats = getQuakeMaterialDestructionStats(texName);
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    const triCount = Math.floor(positionsF32.length / 9);
    for (let i = 0; i < positionsF32.length; i += 3) {
      const x = positionsF32[i], y = positionsF32[i + 1], z = positionsF32[i + 2];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
    const centerQ = [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5];
    const rec = {
      mesh,
      instanceId,
      texName: String(texName || ''),
      matKey: stats.key,
      matIdx: stats.info.index,
      destructible: stats.destructible,
      centerQ,
      minQ: [minX, minY, minZ],
      maxQ: [maxX, maxY, maxZ],
      triCount,
      vertsQ: positionsF32.slice(0),
      carved: false
    };
    registeredSurfaces.push(rec);

    // Sample vertices & centroid into damage cell grid + GPU solid occupancy
    const samples = [centerQ];
    const step = Math.max(3, Math.floor(positionsF32.length / 18) * 3);
    for (let i = 0; i < positionsF32.length; i += step) {
      samples.push([positionsF32[i], positionsF32[i + 1], positionsF32[i + 2]]);
    }
    for (const pt of samples) {
      const key = quakePosToCellKey(pt);
      let cell = cells.get(key);
      if (!cell) {
        cell = {
          key,
          posQ: pt,
          matKey: stats.key,
          matIdx: stats.info.index,
          texName: rec.texName,
          maxHealth: stats.baseHealth,
          damage: 0,
          crackStage: 0,
          baseTempK: stats.baseTempK,
          tempK: stats.baseTempK,
          destructible: stats.destructible,
          carved: false,
          surfaces: []
        };
        cells.set(key, cell);
      }
      cell.surfaces.push(rec);
      if (!stats.isLiquid && !stats.isSky) {
        const occIdx = quakeToOccIdx(pt);
        if (occIdx >= 0) occGrid[occIdx] = (stats.info.index << 8) | 1;
      }
    }
  }

  function rasterizeSurfaceIntoOcc(rec) {
    const v = rec.vertsQ;
    if (!v || v.length < 9) return;
    const stepM = 1.15;
    const val = (rec.matIdx << 8) | 1;
    const maxTris = Math.min(v.length, 9 * 18);
    for (let k = 0; k < maxTris; k += 9) {
      const ax = v[k], ay = v[k + 1], az = v[k + 2];
      const bx = v[k + 3], by = v[k + 4], bz = v[k + 5];
      const cx = v[k + 6], cy = v[k + 7], cz = v[k + 8];
      const e1M = Math.hypot(bx - ax, by - ay, bz - az) / QUAKE_UNITS_PER_METER;
      const e2M = Math.hypot(cx - ax, cy - ay, cz - az) / QUAKE_UNITS_PER_METER;
      const n1 = Math.max(1, Math.min(5, Math.ceil(e1M / stepM)));
      const n2 = Math.max(1, Math.min(5, Math.ceil(e2M / stepM)));
      for (let i = 0; i <= n1; i += 1) {
        const u = i / n1;
        for (let j = 0; j <= n2; j += 1) {
          const w = j / n2;
          if (u + w > 1.05) continue;
          const s = Math.max(0, 1 - u - w);
          const idx = quakeToOccIdx([
            ax * s + bx * u + cx * w,
            ay * s + by * u + cy * w,
            az * s + bz * u + cz * w
          ]);
          if (idx >= 0) occGrid[idx] = val;
        }
      }
    }
  }

  function estimateSurfaceNormalQ(surf, fallbackFromQ) {
    if (surf && surf.vertsQ && surf.vertsQ.length >= 9) {
      const v = surf.vertsQ;
      const ux = v[3] - v[0], uy = v[4] - v[1], uz = v[5] - v[2];
      const wx = v[6] - v[0], wy = v[7] - v[1], wz = v[8] - v[2];
      let nx = uy * wz - uz * wy;
      let ny = uz * wx - ux * wz;
      let nz = ux * wy - uy * wx;
      const l = Math.hypot(nx, ny, nz);
      if (l > 1e-4) {
        nx /= l; ny /= l; nz /= l;
        if (fallbackFromQ) {
          const dx = fallbackFromQ[0] - surf.centerQ[0];
          const dy = fallbackFromQ[1] - surf.centerQ[1];
          const dz = fallbackFromQ[2] - surf.centerQ[2];
          if (nx * dx + ny * dy + nz * dz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        }
        return [nx, ny, nz];
      }
    }
    return [0, 0, 1];
  }

  function rebuildOccupancyGrid() {
    occGrid.fill(0);
    const halfSpanQ = ((ox * occCellSizeM) * 0.5 + 3) * QUAKE_UNITS_PER_METER;
    const minXQ = originOffsetQ[0] - halfSpanQ, maxXQ = originOffsetQ[0] + halfSpanQ;
    const minYQ = originOffsetQ[1] - halfSpanQ, maxYQ = originOffsetQ[1] + halfSpanQ;
    const minZQ = originOffsetQ[2] + (domainMinY - 2) * QUAKE_UNITS_PER_METER;
    const maxZQ = originOffsetQ[2] + (domainMinY + oy * occCellSizeM + 2) * QUAKE_UNITS_PER_METER;
    for (const rec of registeredSurfaces) {
      if (rec.carved || !rec.destructible) continue;
      if (rec.maxQ[0] < minXQ || rec.minQ[0] > maxXQ ||
          rec.maxQ[1] < minYQ || rec.minQ[1] > maxYQ ||
          rec.maxQ[2] < minZQ || rec.minQ[2] > maxZQ) continue;
      rasterizeSurfaceIntoOcc(rec);
    }
    onCarvedCallback?.(occGrid);
  }

  function isPointCarved(p) {
    if (carvedSpheres.length === 0) return false;
    const px = p[0], py = p[1], pz = p[2];
    // Protect outer world hull
    if (px < hullMinQ[0] || px > hullMaxQ[0] || py < hullMinQ[1] || py > hullMaxQ[1] || pz < hullMinQ[2] || pz > hullMaxQ[2]) {
      return false;
    }
    for (let i = 0; i < carvedSpheres.length; i += 1) {
      const s = carvedSpheres[i];
      const dx = px - s.cx;
      const dy = py - s.cy;
      const dz = pz - s.cz;
      if (dx * dx + dy * dy + dz * dz <= s.r2) return true;
    }
    return false;
  }

  /**
   * Apply physical weapon/blast impact stress & thermal energy at a Quake world position.
   * Returns summary of carved cells, spawned rubble positions, and peak local temperature.
   */
  function applyImpact({
    posQ,
    radiusQ = 76,
    blastEnergyJ = 3.2e5,
    heatJ = 6.5e5,
    peakPressurePa = 1.4e6,
    forceCarve = false,
    weaponKind = 'explosion',
    viewerPosQ = null
  } = {}) {
    if (!posQ) return { carvedCells: 0, spawnedParticles: 0, peakTempK: 293.15 };
    totalDamageEvents += 1;
    const qx = Number(posQ[0]) || 0;
    const qy = Number(posQ[1]) || 0;
    const qz = Number(posQ[2]) || 0;
    const r = Math.max(16, Number(radiusQ) || 76);
    const r2 = r * r;

    let newlyCarved = 0;
    let peakTempK = 293.15;
    const debrisBatches = new Map(); // matKey -> { positions: [], velocities: [], tempK }
    const effHeatJ = weaponKind === 'explosion' ? Math.max(4.2e6, heatJ) : heatJ;
    const effPressurePa = weaponKind === 'explosion' ? Math.max(1.8e6, peakPressurePa) : peakPressurePa;
    const hitSurf = findNearestSurface(posQ, 220);
    const hitMatInfo = bank.getMaterialInfo(hitSurf?.matKey || 'Fe');

    // Material-specific bullet ricochet / glass shatter / wood splintering
    if (weaponKind === 'bullet') {
      if (hitMatInfo.metallic > 0.5) {
        ricochetCount += 1;
        const uHit = quakeToUlgPos(posQ, originOffsetQ);
        const spPos = [];
        const spVel = [];
        for (let k = 0; k < 3; k += 1) {
          spPos.push([uHit[0], uHit[1], uHit[2]]);
          spVel.push([(Math.random() - 0.5) * 9, 2.0 + Math.random() * 6, (Math.random() - 0.5) * 9]);
        }
        debrisBatches.set(hitMatInfo.key, { positions: spPos, velocities: spVel, tempK: 1750.0, radiusM: 0.020 });
      } else if (hitMatInfo.key === 'C10H14O5' || hitMatInfo.key === 'SiO2' || hitMatInfo.key === 'Al2FeSi4O13') {
        const uHit = quakeToUlgPos(posQ, originOffsetQ);
        const spPos = [];
        const spVel = [];
        for (let k = 0; k < 4; k += 1) {
          spPos.push([uHit[0], uHit[1], uHit[2]]);
          spVel.push([(Math.random() - 0.5) * 5, 1.5 + Math.random() * 3.5, (Math.random() - 0.5) * 5]);
        }
        debrisBatches.set(hitMatInfo.key, { positions: spPos, velocities: spVel, tempK: 340.0, radiusM: 0.030 });
      }
    }

    // Thunderbolt / lightning weapon: real ULG electrical conductivity chain arcing & underwater electrolysis
    if (weaponKind === 'lightning' || weaponKind === 'thermal') {
      const cond = computeElectricalConductivityClass(hitMatInfo);
      if (cond.kind === 'conductor') {
        const uFrom = quakeToUlgPos(posQ, originOffsetQ);
        const arcTargets = [];
        for (let i = 0; i < registeredSurfaces.length && arcTargets.length < 4; i += 1) {
          const s = registeredSurfaces[i];
          if (s.carved || s === hitSurf) continue;
          const sInfo = bank.getMaterialInfo(s.matKey);
          if (computeElectricalConductivityClass(sInfo).kind !== 'conductor') continue;
          const d = Math.hypot(s.centerQ[0] - qx, s.centerQ[1] - qy, s.centerQ[2] - qz);
          if (d > 16 && d < 220) {
            arcTargets.push(s);
          }
        }
        // Always emit at least 1 crisp arc bolt across the impact point even in open space
        if (arcTargets.length === 0) {
          const uAlt = [uFrom[0] + (Math.random() - 0.5) * 3.2, uFrom[1] + 0.8 + Math.random() * 1.4, uFrom[2] + (Math.random() - 0.5) * 3.2];
          activeArcs.push({ fromU: uFrom, toU: uAlt, ttlS: 0.55, maxTtlS: 0.55, color: [0.42, 0.86, 1.0] });
          lightningArcCount += 1;
        } else {
          for (const tgt of arcTargets) {
            activeArcs.push({
              fromU: uFrom,
              toU: quakeToUlgPos(tgt.centerQ, originOffsetQ),
              ttlS: 0.65,
              maxTtlS: 0.65,
              color: [0.42, 0.86, 1.0]
            });
            lightningArcCount += 1;
            const tCell = cells.get(quakePosToCellKey(tgt.centerQ));
            if (tCell) {
              tCell.tempK = Math.min(3400, tCell.tempK + 650);
              if (tCell.tempK > peakTempK) peakTempK = tCell.tempK;
            }
          }
        }
        const spPos = [];
        const spVel = [];
        for (let k = 0; k < 7; k += 1) {
          spPos.push([uFrom[0] + (Math.random() - 0.5) * 0.4, uFrom[1] + (Math.random() - 0.5) * 0.4, uFrom[2] + (Math.random() - 0.5) * 0.4]);
          spVel.push([(Math.random() - 0.5) * 8, 2 + Math.random() * 5, (Math.random() - 0.5) * 8]);
        }
        debrisBatches.set(hitMatInfo.key, {
          positions: [...(debrisBatches.get(hitMatInfo.key)?.positions || []), ...spPos],
          velocities: [...(debrisBatches.get(hitMatInfo.key)?.velocities || []), ...spVel],
          tempK: 2100.0,
          radiusM: 0.026
        });
      } else if (cond.kind === 'electrolyte') {
        chemicalReactionsTriggered += 1;
        lightningArcCount += 1;
        const rx = queryMaterialReactions(hitMatInfo.key === 'Na' ? 'Na' : 'H2O', hitMatInfo.key === 'Na' ? 'H2O' : 'Na');
        void rx;
        const uFrom = quakeToUlgPos(posQ, originOffsetQ);
        activeArcs.push({ fromU: uFrom, toU: [uFrom[0], uFrom[1] + 2.4, uFrom[2]], ttlS: 0.7, maxTtlS: 0.7, color: [0.65, 0.95, 1.0] });
        const stPos = [];
        const stVel = [];
        for (let k = 0; k < 20; k += 1) {
          stPos.push([uFrom[0] + (Math.random() - 0.5) * 0.6, uFrom[1] + 0.2, uFrom[2] + (Math.random() - 0.5) * 0.6]);
          stVel.push([(Math.random() - 0.5) * 6, 4 + Math.random() * 6, (Math.random() - 0.5) * 6]);
        }
        debrisBatches.set('H2O', { positions: stPos, velocities: stVel, tempK: 520.0 });
        onBlastFluidCallback?.({
          posM: uFrom,
          radiusM: 4.5,
          energyJ: 5.5e5,
          peakPressurePa: 2.0e6,
          heatJ: 4.5e6
        });
      } else {
        // Dielectric breakdown arc leaping across insulators (glass/stone) toward nearest conductor
        const uFrom = quakeToUlgPos(posQ, originOffsetQ);
        let nearestCond = null;
        let bestD = 260;
        for (let i = 0; i < registeredSurfaces.length; i += 1) {
          const s = registeredSurfaces[i];
          if (s.carved || s === hitSurf) continue;
          if (computeElectricalConductivityClass(bank.getMaterialInfo(s.matKey)).kind !== 'conductor') continue;
          const d = Math.hypot(s.centerQ[0] - qx, s.centerQ[1] - qy, s.centerQ[2] - qz);
          if (d > 12 && d < bestD) { bestD = d; nearestCond = s; }
        }
        const uTo = nearestCond
          ? quakeToUlgPos(nearestCond.centerQ, originOffsetQ)
          : [uFrom[0] + (Math.random() - 0.5) * 2.2, uFrom[1] + 0.7 + Math.random() * 1.1, uFrom[2] + (Math.random() - 0.5) * 2.2];
        activeArcs.push({ fromU: uFrom, toU: uTo, ttlS: 0.48, maxTtlS: 0.48, color: [0.58, 0.90, 1.0] });
        lightningArcCount += 1;
      }
    }

    for (const cell of cells.values()) {
      if (!cell.destructible) continue;
      const dx = cell.posQ[0] - qx;
      const dy = cell.posQ[1] - qy;
      const dz = cell.posQ[2] - qz;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > r2 * 2.1) continue;

      const dist = Math.sqrt(d2);
      const falloff = Math.max(0, 1.0 - dist / (r * 1.45));
      const mat = bank.getMaterialInfo(cell.matKey);

      // Physical stress-vs-strength damage calibrated for crisp Quake weapons + ULG ordering
      const stressRatio = (effPressurePa * falloff) / Math.max(1e6, mat.yieldSigma * 0.0055);
      const heatDeltaK = (effHeatJ * falloff) / Math.max(200, mat.rho0 * mat.cp * 0.06);
      cell.tempK = Math.min(3400, cell.tempK + heatDeltaK);
      if (cell.tempK > peakTempK) peakTempK = cell.tempK;

      // Melt-weakening factor as material approaches its real ULG T_melt
      const thermalWeak = cell.tempK >= mat.tMelt * 0.85 ? 2.5 : (cell.tempK >= mat.tMelt * 0.55 ? 1.4 : 1.0);
      let weaponMult = weaponKind === 'explosion' ? 1.65 : 0.45;
      if (weaponKind === 'bullet') {
        if (mat.key === 'SiO2') weaponMult = 4.5;
        else if (mat.metallic > 0.5) weaponMult = 0.14;
        else weaponMult = 0.45;
      } else if (weaponKind === 'explosion') {
        if (mat.key === 'C10H14O5' || mat.key === 'Al2FeSi4O13' || mat.key === 'Ca3SiO5') weaponMult = 1.8;
      }
      const dmgAdd = forceCarve && dist <= r ? 2.0 : stressRatio * thermalWeak * weaponMult;
      cell.damage += dmgAdd;

      if (!cell.carved && onDecalCallback && cell.surfaces?.length) {
        const nextStage = cell.damage >= 0.7 ? 2 : (cell.damage >= 0.35 ? 1 : 0);
        if (nextStage > (cell.crackStage || 0)) {
          cell.crackStage = nextStage;
          const surf = cell.surfaces[0];
          const sx = surf ? surf.maxQ[0] - surf.minQ[0] : 0;
          const sy = surf ? surf.maxQ[1] - surf.minQ[1] : 0;
          const sz = surf ? surf.maxQ[2] - surf.minQ[2] : 0;
          const dims = [sx, sy, sz].sort((a, b) => a - b);
          // Only stamp cracks on broad solid wall panels so narrow doorway beams never get overhanging spider-webs
          if (surf && !surf.carved && dims[1] >= 48 && dims[2] <= 180 && surf.vertsQ?.length >= 9) {
            const normalQ = estimateSurfaceNormalQ(surf, viewerPosQ || originOffsetQ);
            const v0x = surf.vertsQ[0], v0y = surf.vertsQ[1], v0z = surf.vertsQ[2];
            const sd = (cell.posQ[0] - v0x) * normalQ[0] + (cell.posQ[1] - v0y) * normalQ[1] + (cell.posQ[2] - v0z) * normalQ[2];
            if (Math.abs(sd) <= 10) {
              onDecalCallback({
                posQ: [cell.posQ[0] - normalQ[0] * sd, cell.posQ[1] - normalQ[1] * sd, cell.posQ[2] - normalQ[2] * sd],
                normalQ,
                matKey: cell.matKey,
                weaponKind: 'fracture',
                radiusQ: Math.min(dims[1] * 0.65, 22 + nextStage * 10),
                carved: false
              });
            }
          }
        }
      }

      if (!cell.carved && cell.damage >= 1.0 && dist <= r * 1.15) {
        cell.carved = true;
        carvedCellCount += 1;
        newlyCarved += 1;
        lastCraterPosQ = [cell.posQ[0], cell.posQ[1], cell.posQ[2]];

        // Hide only compact breached BSP panels (glass, wood, thin bulkhead panels) so giant
        // corridor walls/arches/ceilings never vanish into black void rooms!
        for (const rec of cell.surfaces) {
          if (rec.carved) continue;
          const spanX = rec.maxQ[0] - rec.minQ[0];
          const spanY = rec.maxQ[1] - rec.minQ[1];
          const spanZ = rec.maxQ[2] - rec.minQ[2];
          const maxSpan = Math.max(spanX, spanY, spanZ);
          const isFloor = spanZ < 4.0 && rec.centerQ[2] < posQ[2] - 8;
          const isFragile = rec.matKey === 'SiO2' || rec.matKey === 'C10H14O5' || rec.matKey === 'Al2FeSi4O13';
          const canHideVisual = !isFloor && ((isFragile && maxSpan <= 165) || maxSpan <= 105);
          if (!canHideVisual) continue;
          const insideHull =
            rec.centerQ[0] >= hullMinQ[0] && rec.centerQ[0] <= hullMaxQ[0] &&
            rec.centerQ[1] >= hullMinQ[1] && rec.centerQ[1] <= hullMaxQ[1] &&
            rec.centerQ[2] >= hullMinQ[2] && rec.centerQ[2] <= hullMaxQ[2];
          if (insideHull) {
            rec.carved = true;
            carvedTriCount += rec.triCount;
            if (rec.mesh && typeof rec.mesh.setVisibleAt === 'function') {
              rec.mesh.setVisibleAt(rec.instanceId, false);
            }
          }
        }

        // Queue bonded ULG2 MLS-MPM rubble chunks of this EXACT Gate 1-2 material
        const uPos = quakeToUlgPos(cell.posQ, originOffsetQ);
        const dirQ = dist > 1 ? [dx / dist, dy / dist, dz / dist] : [0, 0, 1];
        const uDir = quakeToUlgPos(dirQ, [0, 0, 0]);
        const dl = Math.hypot(uDir[0], uDir[1], uDir[2]) || 1;
        const speed = (5.5 + 9.0 * falloff) * (weaponKind === 'explosion' ? 1.0 : 0.45);
        let batch = debrisBatches.get(cell.matKey);
        if (!batch) {
          batch = { positions: [], velocities: [], tempK: weaponKind === 'explosion' ? 460 : 300, radiusM: weaponKind === 'explosion' ? 0.036 : 0.026 };
          debrisBatches.set(cell.matKey, batch);
        }
        const count = weaponKind === 'explosion' ? 3 : 2;
        for (let k = 0; k < count; k += 1) {
          const jx = (Math.random() - 0.5) * 0.42;
          const jy = (Math.random() - 0.25) * 0.42;
          const jz = (Math.random() - 0.5) * 0.42;
          batch.positions.push([uPos[0] + jx, uPos[1] + jy, uPos[2] + jz]);
          batch.velocities.push([
            (uDir[0] / dl) * speed + (Math.random() - 0.5) * 4.2,
            Math.abs(uDir[1] / dl) * speed + 2.0 + Math.random() * 3.8,
            (uDir[2] / dl) * speed + (Math.random() - 0.5) * 4.2
          ]);
        }
      }
    }

    // Always carve collision cavity + spawn rich MPM blast shrapnel/debris on real explosions
    if (weaponKind === 'explosion' || forceCarve) {
      carvedSpheres.push({ cx: qx, cy: qy, cz: qz, r: r * 0.55, r2: (r * 0.55) * (r * 0.55) });
      if (carvedSpheres.length > 96) carvedSpheres.shift();
      recentCraters.push({ posQ: [qx, qy, qz], r: Math.max(60, r), ttlS: 12.0 });
      if (recentCraters.length > 24) recentCraters.shift();
      lastCraterPosQ = [qx, qy, qz];

      // Spawn fine glowing sparks separate from cooler structural rubble chunks
      const uPos = quakeToUlgPos(posQ, originOffsetQ);
      const sparkPos = [];
      const sparkVel = [];
      for (let k = 0; k < 18; k += 1) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.8;
        const sp = 4.2 + Math.random() * 11.0;
        sparkPos.push([
          uPos[0] + (Math.random() - 0.5) * 0.45,
          uPos[1] + (Math.random() - 0.2) * 0.45,
          uPos[2] + (Math.random() - 0.5) * 0.45
        ]);
        sparkVel.push([
          Math.sin(phi) * Math.cos(theta) * sp,
          Math.cos(phi) * sp * 0.85 + 2.4,
          Math.sin(phi) * Math.sin(theta) * sp
        ]);
      }
      debrisBatches.set('blast_sparks_fe', {
        matKey: 'Fe',
        positions: sparkPos,
        velocities: sparkVel,
        tempK: 1950,
        radiusM: 0.024
      });
    }

    let spawnedParticles = 0;
    for (const [batchKey, batch] of debrisBatches.entries()) {
      spawnedParticles += batch.positions.length;
      onSpawnDebrisCallback?.({
        matKey: batch.matKey || batchKey,
        positions: batch.positions,
        velocities: batch.velocities,
        tempK: Math.min(2400, Math.max(300, batch.tempK)),
        radiusM: batch.radiusM ?? 0.036
      });
    }

    const normalRefQ = viewerPosQ || originOffsetQ;
    let impactNormalQ = [0, 0, 1];
    if (hitSurf && !hitSurf.carved && hitSurf.vertsQ?.length >= 3) {
      impactNormalQ = estimateSurfaceNormalQ(hitSurf, normalRefQ);
    }
    const isRicochet = weaponKind === 'bullet' && hitMatInfo.metallic > 0.5;

    if (onDecalCallback && hitSurf && !hitSurf.carved && hitSurf.vertsQ?.length >= 3) {
      const normalQ = impactNormalQ;
      const v0x = hitSurf.vertsQ[0], v0y = hitSurf.vertsQ[1], v0z = hitSurf.vertsQ[2];
      const signedDist = (qx - v0x) * normalQ[0] + (qy - v0y) * normalQ[1] + (qz - v0z) * normalQ[2];
      const ds = Math.hypot(hitSurf.centerQ[0] - qx, hitSurf.centerQ[1] - qy, hitSurf.centerQ[2] - qz);
      const halfSpan = Math.max(
        hitSurf.maxQ[0] - hitSurf.minQ[0],
        hitSurf.maxQ[1] - hitSurf.minQ[1],
        hitSurf.maxQ[2] - hitSurf.minQ[2]
      ) * 0.55;
      if (Math.abs(signedDist) <= 28 && ds <= halfSpan + 36) {
        onDecalCallback({
          posQ: [
            qx - normalQ[0] * signedDist,
            qy - normalQ[1] * signedDist,
            qz - normalQ[2] * signedDist
          ],
          normalQ,
          matKey: hitMatInfo.key,
          weaponKind,
          radiusQ: r,
          carved: newlyCarved > 0
        });
      }
    }

    const uBlastPos = quakeToUlgPos(posQ, originOffsetQ);
    onBlastFluidCallback?.({
      posM: uBlastPos,
      radiusM: Math.max(2.2, (r / QUAKE_UNITS_PER_METER) * 1.45),
      energyJ: blastEnergyJ,
      peakPressurePa: effPressurePa,
      heatJ: effHeatJ
    });

    if (newlyCarved > 0) {
      rebuildOccupancyGrid();
    }

    let liquidReaction = null;
    if (hitSurf?.texName) {
      const tn = hitSurf.texName.toLowerCase();
      if ((tn.includes('water') || tn.includes('wat')) && weaponKind !== 'bullet') liquidReaction = 'steam';
      else if (tn.includes('slime') && weaponKind !== 'bullet') liquidReaction = 'caustic';
    }

    if (onImpactCallback && impactDepth < 3) {
      impactDepth += 1;
      try {
        onImpactCallback({
          posQ: [qx, qy, qz],
          normalQ: impactNormalQ,
          isRicochet,
          radiusQ: r,
          peakPressurePa: effPressurePa,
          heatDeltaK: weaponKind === 'explosion' ? 650 : 280,
          weaponKind,
          liquidReaction
        });
      } finally {
        impactDepth -= 1;
      }
    }

    return { carvedCells: newlyCarved, totalCarvedCells: carvedCellCount, spawnedParticles, peakTempK, lightningArcCount };
  }

  function findNearestSurface(qPos, maxDist = 260) {
    let best = null;
    let bestD2 = maxDist * maxDist;
    const px = qPos[0], py = qPos[1], pz = qPos[2];
    for (let i = 0; i < registeredSurfaces.length; i += 1) {
      const s = registeredSurfaces[i];
      if (s.carved) continue;
      // Distance to clamped AABB point so large BSP walls match reliably instead of centroid bias
      const cx = Math.max(s.minQ[0], Math.min(s.maxQ[0], px));
      const cy = Math.max(s.minQ[1], Math.min(s.maxQ[1], py));
      const cz = Math.max(s.minQ[2], Math.min(s.maxQ[2], pz));
      const dx = cx - px;
      const dy = cy - py;
      const dz = cz - pz;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = s;
      }
    }
    return best;
  }

  function inspectRay(originQ, dirQ, maxDistQ = 1024) {
    const dl = Math.hypot(dirQ[0], dirQ[1], dirQ[2]) || 1;
    const dx = dirQ[0] / dl, dy = dirQ[1] / dl, dz = dirQ[2] / dl;
    let best = null;
    let bestT = maxDistQ;
    for (let t = 24; t <= maxDistQ; t += 12) {
      const px = originQ[0] + dx * t;
      const py = originQ[1] + dy * t;
      const pz = originQ[2] + dz * t;
      const cell = cells.get(quakePosToCellKey([px, py, pz]));
      if (cell && !cell.carved) {
        best = cell;
        bestT = t;
        break;
      }
    }
    if (!best) {
      let bestScore = Infinity;
      for (let i = 0; i < registeredSurfaces.length; i += 1) {
        const s = registeredSurfaces[i];
        if (s.carved || !s.destructible) continue;
        const vx = s.centerQ[0] - originQ[0];
        const vy = s.centerQ[1] - originQ[1];
        const vz = s.centerQ[2] - originQ[2];
        const proj = vx * dx + vy * dy + vz * dz;
        if (proj < 16 || proj > maxDistQ) continue;
        const perp2 = (vx * vx + vy * vy + vz * vz) - proj * proj;
        if (perp2 < 96 * 96 && proj < bestScore) {
          bestScore = proj;
          const info = bank.getMaterialInfo(s.matKey);
          return {
            texName: s.texName,
            matKey: s.matKey,
            formula: info.formula,
            label: info.label,
            rho0: info.rho0,
            yieldSigma: info.yieldSigma,
            tMelt: info.tMelt,
            pughRatio: info.pughRatio,
            integrityPct: 100,
            tempK: 293.15,
            distM: proj / QUAKE_UNITS_PER_METER,
            hitPosQ: [originQ[0] + dx * proj, originQ[1] + dy * proj, originQ[2] + dz * proj]
          };
        }
      }
      return null;
    }
    const info = bank.getMaterialInfo(best.matKey);
    return {
      texName: best.texName,
      matKey: best.matKey,
      formula: info.formula,
      label: info.label,
      rho0: info.rho0,
      yieldSigma: info.yieldSigma,
      tMelt: info.tMelt,
      pughRatio: info.pughRatio,
      integrityPct: Math.max(0, Math.round((1 - Math.min(1, best.damage / 1.0)) * 100)),
      tempK: best.tempK,
      distM: bestT / QUAKE_UNITS_PER_METER,
      hitPosQ: [originQ[0] + dx * bestT, originQ[1] + dy * bestT, originQ[2] + dz * bestT]
    };
  }

  /**
   * Collect triangle positions (in ULG SI meters) of intact surfaces within the active physics box
   * for the WebGPU depth-only occluder pass, excluding triangles near active blast craters so
   * foreground blast debris remains fully visible while distant walls occlude cleanly.
   */
  function buildOccluderTrianglesUlg(centerQ, maxDistQ = 900, maxTris = 6000) {
    const out = [];
    const md2 = maxDistQ * maxDistQ;
    let triAdded = 0;
    for (let i = 0; i < registeredSurfaces.length && triAdded < maxTris; i += 1) {
      const s = registeredSurfaces[i];
      if (s.carved || !s.destructible) continue;
      const dx = s.centerQ[0] - centerQ[0];
      const dy = s.centerQ[1] - centerQ[1];
      const dz = s.centerQ[2] - centerQ[2];
      if (dx * dx + dy * dy + dz * dz > md2) continue;

      let nearCrater = false;
      for (let c = 0; c < recentCraters.length; c += 1) {
        const cr = recentCraters[c];
        const cd = Math.hypot(s.centerQ[0] - cr.posQ[0], s.centerQ[1] - cr.posQ[1], s.centerQ[2] - cr.posQ[2]);
        if (cd < 60 + cr.r * 0.4) { nearCrater = true; break; }
      }
      if (nearCrater) continue;

      const v = s.vertsQ;
      for (let k = 0; k < v.length && triAdded < maxTris; k += 9) {
        const p0 = quakeToUlgPos([v[k], v[k + 1], v[k + 2]], originOffsetQ);
        const p1 = quakeToUlgPos([v[k + 3], v[k + 4], v[k + 5]], originOffsetQ);
        const p2 = quakeToUlgPos([v[k + 6], v[k + 7], v[k + 8]], originOffsetQ);
        out.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
        triAdded += 1;
      }
    }
    return new Float32Array(out);
  }

  /**
   * Build dynamic WebGPU line-list vertices (7 floats/vert: x, y, z, r, g, b, a) for
   * jagged Thunderbolt plasma arcs and glowing molten crater rims.
   */
  function buildActiveArcLinesUlg(dtS = 1 / 60) {
    const out = [];
    for (let i = activeArcs.length - 1; i >= 0; i -= 1) {
      const a = activeArcs[i];
      a.ttlS -= dtS;
      if (a.ttlS <= 0) { activeArcs.splice(i, 1); continue; }
      const alpha = Math.max(0.15, Math.min(1.0, a.ttlS / a.maxTtlS));
      const segs = 9;
      let px = a.fromU[0], py = a.fromU[1], pz = a.fromU[2];
      for (let s = 1; s <= segs; s += 1) {
        const t = s / segs;
        const j = s < segs ? 0.26 * Math.sin(t * Math.PI) : 0;
        const nx = a.fromU[0] + (a.toU[0] - a.fromU[0]) * t + (Math.random() - 0.5) * j * 2;
        const ny = a.fromU[1] + (a.toU[1] - a.fromU[1]) * t + (Math.random() - 0.5) * j * 2;
        const nz = a.fromU[2] + (a.toU[2] - a.fromU[2]) * t + (Math.random() - 0.5) * j * 2;
        // Double-strand bright cyan/white plasma core
        out.push(px, py, pz, a.color[0], a.color[1], a.color[2], alpha);
        out.push(nx, ny, nz, 0.94, 0.99, 1.0, alpha);
        out.push(px + 0.03, py + 0.02, pz, 1.0, 1.0, 1.0, alpha * 0.85);
        out.push(nx - 0.03, ny - 0.02, nz, a.color[0], a.color[1], a.color[2], alpha * 0.85);
        // Forked secondary branches arcing outward from the mid-sections
        if (s === 3 || s === 6) {
          const bx = nx + (Math.random() - 0.5) * 0.85;
          const by = ny + (Math.random() - 0.5) * 0.75;
          const bz = nz + (Math.random() - 0.5) * 0.85;
          out.push(nx, ny, nz, a.color[0], a.color[1], a.color[2], alpha * 0.72);
          out.push(bx, by, bz, 0.65, 0.92, 1.0, alpha * 0.35);
          out.push(bx, by, bz, 0.65, 0.92, 1.0, alpha * 0.35);
          out.push(bx + (Math.random() - 0.5) * 0.55, by + (Math.random() - 0.5) * 0.45, bz + (Math.random() - 0.5) * 0.55, 0.4, 0.8, 1.0, alpha * 0.12);
        }
        px = nx; py = ny; pz = nz;
      }
    }
    for (let i = recentCraters.length - 1; i >= 0; i -= 1) {
      const c = recentCraters[i];
      c.ttlS -= dtS;
      if (c.ttlS <= 0) recentCraters.splice(i, 1);
    }
    return new Float32Array(out);
  }

  function findFloorZAt(x, y, approxFloorZ = 0) {
    let bestZ = -Infinity;
    const minBand = approxFloorZ - 48;
    const maxBand = approxFloorZ + 10;
    for (let i = 0; i < registeredSurfaces.length; i += 1) {
      const s = registeredSurfaces[i];
      if (s.carved || !s.destructible) continue;
      const spanZ = s.maxQ[2] - s.minQ[2];
      if (spanZ > 8) continue;
      if (x < s.minQ[0] || x > s.maxQ[0] || y < s.minQ[1] || y > s.maxQ[1]) continue;
      const z = s.maxQ[2];
      if (z >= minBand && z <= maxBand && z > bestZ) {
        bestZ = z;
      }
    }
    return bestZ > -Infinity ? bestZ : approxFloorZ;
  }

  function recordPropExplosion() {
    propExplosions += 1;
  }

  function getStats() {
    return {
      registeredSurfaces: registeredSurfaces.length,
      trackedCells: cells.size,
      carvedCellCount,
      carvedTriCount,
      carvedSphereCount: carvedSpheres.length,
      totalDamageEvents,
      lightningArcCount,
      ricochetCount,
      propExplosions,
      chemicalReactionsTriggered,
      activeArcCount: activeArcs.length,
      lastCraterPosQ
    };
  }

  return {
    bank,
    occGrid,
    get originOffsetQ() { return originOffsetQ; },
    setOriginOffsetQ(next) { originOffsetQ = [...next]; rebuildOccupancyGrid(); },
    setCallbacks({ onCarved, onSpawnDebris, onBlastFluid, onImpact, onDecal }) {
      onCarvedCallback = onCarved;
      onSpawnDebrisCallback = onSpawnDebris;
      onBlastFluidCallback = onBlastFluid;
      onImpactCallback = onImpact;
      onDecalCallback = onDecal;
    },
    setWorldBounds,
    resetLevel,
    restoreTerrain,
    registerSurfaceInstance,
    rebuildOccupancyGrid,
    isPointCarved,
    applyImpact,
    inspectRay,
    findNearestSurface,
    findFloorZAt,
    buildOccluderTrianglesUlg,
    buildActiveArcLinesUlg,
    recordPropExplosion,
    getStats,
    getCombustionEnthalpyJKg: (key) => deriveCombustionEnthalpyJKg(key),
    quakeToUlgPos: (p) => quakeToUlgPos(p, originOffsetQ),
    ulgToQuakePos: (p) => ulgToQuakePos(p, originOffsetQ)
  };
}
