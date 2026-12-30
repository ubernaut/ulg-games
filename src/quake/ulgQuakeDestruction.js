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

// Shared global registry read synchronously by `world.js` and `pmove.js`
let _activeDestruction = null;
export function setActiveQuakeDestruction(mgr) {
  _activeDestruction = mgr;
}
export function getActiveQuakeDestruction() {
  return _activeDestruction;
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

  function rebuildOccupancyGrid() {
    occGrid.fill(0);
    for (const rec of registeredSurfaces) {
      if (rec.carved || !rec.destructible) continue;
      const idx = quakeToOccIdx(rec.centerQ);
      if (idx >= 0) occGrid[idx] = (rec.matIdx << 8) | 1;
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
    weaponKind = 'explosion'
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
        for (let k = 0; k < 8; k += 1) {
          spPos.push([uHit[0], uHit[1], uHit[2]]);
          spVel.push([(Math.random() - 0.5) * 9, 2.0 + Math.random() * 6, (Math.random() - 0.5) * 9]);
        }
        debrisBatches.set(hitMatInfo.key, { positions: spPos, velocities: spVel, tempK: 1650.0 });
      } else if (hitMatInfo.key === 'C10H14O5') {
        const uHit = quakeToUlgPos(posQ, originOffsetQ);
        const spPos = [];
        const spVel = [];
        for (let k = 0; k < 6; k += 1) {
          spPos.push([uHit[0], uHit[1], uHit[2]]);
          spVel.push([(Math.random() - 0.5) * 5, 1.5 + Math.random() * 3.5, (Math.random() - 0.5) * 5]);
        }
        debrisBatches.set('C10H14O5', { positions: spPos, velocities: spVel, tempK: 340.0 });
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
        for (let k = 0; k < 14; k += 1) {
          spPos.push([uFrom[0] + (Math.random() - 0.5) * 0.4, uFrom[1] + (Math.random() - 0.5) * 0.4, uFrom[2] + (Math.random() - 0.5) * 0.4]);
          spVel.push([(Math.random() - 0.5) * 8, 2 + Math.random() * 5, (Math.random() - 0.5) * 8]);
        }
        debrisBatches.set(hitMatInfo.key, {
          positions: [...(debrisBatches.get(hitMatInfo.key)?.positions || []), ...spPos],
          velocities: [...(debrisBatches.get(hitMatInfo.key)?.velocities || []), ...spVel],
          tempK: 2050.0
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

      // Physical stress-vs-strength damage using ULG Gate 1-2 yieldSigma & Pugh ratio
      const stressRatio = (effPressurePa * falloff) / Math.max(1e6, mat.yieldSigma * 0.008);
      const heatDeltaK = (effHeatJ * falloff) / Math.max(200, mat.rho0 * mat.cp * 0.06);
      cell.tempK = Math.min(3400, cell.tempK + heatDeltaK);
      if (cell.tempK > peakTempK) peakTempK = cell.tempK;

      // Melt-weakening factor as material approaches its real ULG T_melt
      const thermalWeak = cell.tempK >= mat.tMelt * 0.85 ? 2.5 : (cell.tempK >= mat.tMelt * 0.55 ? 1.4 : 1.0);
      let weaponMult = weaponKind === 'explosion' ? 1.25 : 0.35;
      if (weaponKind === 'bullet') {
        if (mat.key === 'SiO2') weaponMult = 3.5;
        else if (mat.metallic > 0.5) weaponMult = 0.08;
      }
      const dmgAdd = forceCarve && dist <= r ? 2.0 : stressRatio * thermalWeak * weaponMult;
      cell.damage += dmgAdd;

      if (!cell.carved && cell.damage >= 1.0 && dist <= r * 1.15) {
        cell.carved = true;
        carvedCellCount += 1;
        newlyCarved += 1;
        lastCraterPosQ = [cell.posQ[0], cell.posQ[1], cell.posQ[2]];

        // Hide breached BSP surface instances inside radius (protecting outer world hull)
        // AND keep continuous floor planes from leaving harsh black voids under player feet
        for (const rec of cell.surfaces) {
          if (rec.carved) continue;
          const isFloor = (rec.maxQ[2] - rec.minQ[2]) < 4.0 && rec.centerQ[2] < posQ[2] - 8;
          if (isFloor) continue;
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
        const speed = (6.0 + 10.0 * falloff) * (weaponKind === 'explosion' ? 1.0 : 0.45);
        let batch = debrisBatches.get(cell.matKey);
        if (!batch) {
          batch = { positions: [], velocities: [], tempK: cell.tempK };
          debrisBatches.set(cell.matKey, batch);
        }
        batch.tempK = Math.max(batch.tempK, cell.tempK, weaponKind === 'explosion' ? 1280 : 300);
        const count = weaponKind === 'explosion' ? 6 : 2;
        for (let k = 0; k < count; k += 1) {
          const jx = (Math.random() - 0.5) * 0.45;
          const jy = (Math.random() - 0.25) * 0.45;
          const jz = (Math.random() - 0.5) * 0.45;
          batch.positions.push([uPos[0] + jx, uPos[1] + jy, uPos[2] + jz]);
          batch.velocities.push([
            (uDir[0] / dl) * speed + (Math.random() - 0.5) * 4.5,
            Math.abs(uDir[1] / dl) * speed + 2.5 + Math.random() * 4.0,
            (uDir[2] / dl) * speed + (Math.random() - 0.5) * 4.5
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

      // Spawn glowing fiery core sparks + shrapnel right at the blast impact point so explosion reads dramatically
      const uPos = quakeToUlgPos(posQ, originOffsetQ);
      const sparkPos = [];
      const sparkVel = [];
      for (let k = 0; k < 36; k += 1) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.8;
        const sp = 3.5 + Math.random() * 10.5;
        sparkPos.push([
          uPos[0] + (Math.random() - 0.5) * 0.55,
          uPos[1] + (Math.random() - 0.25) * 0.55,
          uPos[2] + (Math.random() - 0.5) * 0.55
        ]);
        sparkVel.push([
          Math.sin(phi) * Math.cos(theta) * sp,
          Math.cos(phi) * sp * 0.85 + 2.2,
          Math.sin(phi) * Math.sin(theta) * sp
        ]);
      }
      debrisBatches.set(hitSurf?.matKey || 'Fe', {
        positions: [...(debrisBatches.get(hitSurf?.matKey || 'Fe')?.positions || []), ...sparkPos],
        velocities: [...(debrisBatches.get(hitSurf?.matKey || 'Fe')?.velocities || []), ...sparkVel],
        tempK: Math.max(1950, peakTempK)
      });
    }

    let spawnedParticles = 0;
    for (const [matKey, batch] of debrisBatches.entries()) {
      spawnedParticles += batch.positions.length;
      onSpawnDebrisCallback?.({
        matKey,
        positions: batch.positions,
        velocities: batch.velocities,
        tempK: Math.min(2400, Math.max(300, batch.tempK))
      });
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

    if (onImpactCallback && impactDepth < 3) {
      impactDepth += 1;
      try {
        onImpactCallback({
          posQ: [qx, qy, qz],
          radiusQ: r,
          peakPressurePa: effPressurePa,
          heatDeltaK: weaponKind === 'explosion' ? 650 : 280,
          weaponKind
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
    for (let i = 0; i < registeredSurfaces.length; i += 1) {
      const s = registeredSurfaces[i];
      if (s.carved) continue;
      const dx = s.centerQ[0] - qPos[0];
      const dy = s.centerQ[1] - qPos[1];
      const dz = s.centerQ[2] - qPos[2];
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
      const segs = 8;
      let px = a.fromU[0], py = a.fromU[1], pz = a.fromU[2];
      for (let s = 1; s <= segs; s += 1) {
        const t = s / segs;
        const j = s < segs ? 0.24 * Math.sin(t * Math.PI) : 0;
        const nx = a.fromU[0] + (a.toU[0] - a.fromU[0]) * t + (Math.random() - 0.5) * j * 2;
        const ny = a.fromU[1] + (a.toU[1] - a.fromU[1]) * t + (Math.random() - 0.5) * j * 2;
        const nz = a.fromU[2] + (a.toU[2] - a.fromU[2]) * t + (Math.random() - 0.5) * j * 2;
        out.push(px, py, pz, a.color[0], a.color[1], a.color[2], alpha);
        out.push(nx, ny, nz, 0.92, 0.98, 1.0, alpha);
        px = nx; py = ny; pz = nz;
      }
    }
    for (let i = recentCraters.length - 1; i >= 0; i -= 1) {
      const c = recentCraters[i];
      c.ttlS -= dtS;
      if (c.ttlS <= 0) { recentCraters.splice(i, 1); continue; }
      if (c.ttlS > 6.0) {
        const fade = Math.min(1, (c.ttlS - 6.0) / 6.0) * 0.72;
        const uC = quakeToUlgPos(c.posQ, originOffsetQ);
        const radM = Math.max(0.45, Math.min(1.6, (c.r * 0.45) / QUAKE_UNITS_PER_METER));
        const ringSegs = 12;
        for (let s = 0; s < ringSegs; s += 1) {
          const a0 = (s / ringSegs) * Math.PI * 2;
          const a1 = ((s + 1) / ringSegs) * Math.PI * 2;
          out.push(uC[0] + Math.cos(a0) * radM, uC[1] + 0.08, uC[2] + Math.sin(a0) * radM, 1.0, 0.42, 0.08, fade);
          out.push(uC[0] + Math.cos(a1) * radM, uC[1] + 0.08, uC[2] + Math.sin(a1) * radM, 1.0, 0.65, 0.16, fade);
        }
      }
    }
    return new Float32Array(out);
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
    setCallbacks({ onCarved, onSpawnDebris, onBlastFluid, onImpact }) {
      onCarvedCallback = onCarved;
      onSpawnDebrisCallback = onSpawnDebris;
      onBlastFluidCallback = onBlastFluid;
      onImpactCallback = onImpact;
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
    buildOccluderTrianglesUlg,
    buildActiveArcLinesUlg,
    recordPropExplosion,
    getStats,
    getCombustionEnthalpyJKg: (key) => deriveCombustionEnthalpyJKg(key),
    quakeToUlgPos: (p) => quakeToUlgPos(p, originOffsetQ),
    ulgToQuakePos: (p) => ulgToQuakePos(p, originOffsetQ)
  };
}
