// ULG2 Physics Coupling for ULG-Craft (`src/voxelcraft/ulgCraftPhysics.js`).
//
// Wires the chunked voxel world directly to ULG2 WebGPU multiphysics:
//   - Structural cantilever collapse -> live bonded MLS-MPM rubble particles
//   - Stefan melting/freezing (ice <-> water, metals, magma quench -> basalt + FVM steam!)
//   - Gate 2 exothermic chemistry (`2 Na + 2 H2O -> 2 NaOH + H2`, wood/coal ignition)
//   - Thermal Torch & Blast Charge tools

import { createUlgGamePhysicsWorld } from '../shared/ulgPhysicsBridge.js';
import {
  WORLD_SIZE_X,
  WORLD_SIZE_Y,
  WORLD_SIZE_Z
} from './voxelWorld.js';

export const CRAFT_OCC_DIMS = [WORLD_SIZE_X, WORLD_SIZE_Y, WORLD_SIZE_Z];

export function createCraftPhysics(device, world) {
  const physics = createUlgGamePhysicsWorld(device, {
    label: 'ulg-craft-physics',
    materialBank: world.bank,
    domainMinM: [0, 0, 0],
    domainMaxM: [WORLD_SIZE_X, WORLD_SIZE_Y, WORLD_SIZE_Z],
    fluidGridDims: [20, 10, 20],
    mpmGridDims: [24, 14, 24],
    mpmCapacity: 16384,
    occGridDims: CRAFT_OCC_DIMS,
    occCellSizeM: 1.0,
    gravityY: -9.81,
    mpmSubsteps: 6,
    enableChemistry: true
  });

  const occData = new Uint32Array(WORLD_SIZE_X * WORLD_SIZE_Y * WORLD_SIZE_Z);
  let minedBlocks = 0;
  let placedBlocks = 0;
  let collapsedBlocks = 0;
  let reactionEvents = 0;
  let meltedBlocks = 0;
  let blastsDetonated = 0;
  const activeFires = new Map(); // "x,y,z" -> { x, y, z, fuel }
  const thermalQueue = [];

  function syncFullOccupancy() {
    for (let z = 0; z < WORLD_SIZE_Z; z += 1) {
      for (let y = 0; y < WORLD_SIZE_Y; y += 1) {
        for (let x = 0; x < WORLD_SIZE_X; x += 1) {
          const m = world.getMat(x, y, z);
          const idx = (z * WORLD_SIZE_Y + y) * WORLD_SIZE_X + x;
          if (m !== 0 && !world.isLiquidVoxel(x, y, z)) {
            occData[idx] = ((m - 1) << 8) | 1;
          } else {
            occData[idx] = 0;
          }
        }
      }
    }
    physics.uploadSolidOccupancy(occData);
  }

  function syncCellOccupancy(x, y, z) {
    if (!world.inBounds(x, y, z)) return;
    const m = world.getMat(x, y, z);
    const val = (m !== 0 && !world.isLiquidVoxel(x, y, z)) ? (((m - 1) << 8) | 1) : 0;
    const idx = (z * WORLD_SIZE_Y + y) * WORLD_SIZE_X + x;
    occData[idx] = val;
    physics.updateSolidCell(x, y, z, val);
  }

  function spawnBlockDebris(x, y, z, matKey, tempK = 293.15, velBase = [0, 0, 0], count = 6) {
    const positions = [];
    const velocities = [];
    for (let i = 0; i < count; i += 1) {
      positions.push([
        x + 0.2 + Math.random() * 0.6,
        y + 0.2 + Math.random() * 0.6,
        z + 0.2 + Math.random() * 0.6
      ]);
      velocities.push([
        velBase[0] + (Math.random() - 0.5) * 3.0,
        velBase[1] + 0.6 + Math.random() * 2.5,
        velBase[2] + (Math.random() - 0.5) * 3.0
      ]);
    }
    physics.spawnMpmCluster({
      positions,
      velocities,
      matKeyOrId: matKey,
      tempK,
      radiusM: 0.20,
      damageInit: 0.55
    });
  }

  function runCollapseCheck(cx, cy, cz, radius = 8) {
    const failed = world.evaluateStructuralCollapse(cx, cy, cz, radius);
    if (failed.length === 0) return 0;
    for (const f of failed) {
      collapsedBlocks += 1;
      syncCellOccupancy(f.x, f.y, f.z);
      spawnBlockDebris(f.x, f.y, f.z, f.matKey, f.tempK, [0, -1.2, 0], 5);
    }
    return failed.length;
  }

  function mineBlock(x, y, z) {
    if (!world.inBounds(x, y, z) || y <= 0) return false;
    const m = world.getMat(x, y, z);
    if (m === 0) return false;
    const info = world.getMaterialInfoForVoxel(m);
    const tK = world.getTemp(x, y, z);
    world.setVoxel(x, y, z, 0, 293.15);
    syncCellOccupancy(x, y, z);
    minedBlocks += 1;
    spawnBlockDebris(x, y, z, info.key, tK, [0, 1.5, 0], 7);
    runCollapseCheck(x, y, z, 8);
    return true;
  }

  function triggerSodiumWaterReaction(x, y, z) {
    reactionEvents += 1;
    world.setVoxel(x, y, z, 0, 293.15);
    syncCellOccupancy(x, y, z);
    // Exothermic 2 Na + 2 H2O -> 2 NaOH + H2 reaction: violent FVM shockwave + molten Na droplets!
    spawnBlockDebris(x, y, z, 'Na', 1420.0, [0, 6.5, 0], 22);
    spawnBlockDebris(x, y, z, 'H2O', 390.0, [0, 5.2, 0], 14);
    detonateBlast(x + 0.5, y + 0.5, z + 0.5, { radius: 2.8, energyJ: 6.5e5, heatJ: 1.4e7, peakPressurePa: 2.2e6 });
  }

  function placeBlock(x, y, z, matKey) {
    if (!world.inBounds(x, y, z)) return false;
    const mId = world.idOf(matKey);
    const info = world.bank.getMaterialInfo(matKey);
    const initTemp = matKey === 'FeMgSiO4' ? 1680.0 : (matKey === 'H2O' ? 290.0 : 293.15);
    world.setVoxel(x, y, z, mId, initTemp);
    syncCellOccupancy(x, y, z);
    placedBlocks += 1;

    // Immediate physical coupling checks against neighbors
    const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    for (const [dx, dy, dz] of dirs) {
      const nb = world.getMat(x + dx, y + dy, z + dz);
      const nbT = world.getTemp(x + dx, y + dy, z + dz);
      // Reactive Na + H2O Gate 2 pathway
      if ((mId === world.ids.na && nb === world.ids.water) || (mId === world.ids.water && nb === world.ids.na)) {
        triggerSodiumWaterReaction(mId === world.ids.na ? x : x + dx, mId === world.ids.na ? y : y + dy, mId === world.ids.na ? z : z + dz);
        return true;
      }
      // Magma quenched by water -> solid basalt + flashing FVM steam
      if ((mId === world.ids.basalt && initTemp > info.tMelt && nb === world.ids.water) ||
          (mId === world.ids.water && nb === world.ids.basalt && nbT > 1400)) {
        reactionEvents += 1;
        const mx = mId === world.ids.basalt ? x : x + dx;
        const my = mId === world.ids.basalt ? y : y + dy;
        const mz = mId === world.ids.basalt ? z : z + dz;
        world.setTemp(mx, my, mz, 620.0);
        syncCellOccupancy(mx, my, mz);
        spawnBlockDebris(mx, my + 0.6, mz, 'H2O', 480.0, [0, 4.5, 0], 10);
        physics.injectBlastAndThermal({
          posM: [mx + 0.5, my + 1.0, mz + 0.5],
          radiusM: 3.5,
          energyJ: 1.5e5,
          peakPressurePa: 4.5e5,
          heatJ: 6.5e6
        });
      }
    }

    runCollapseCheck(x, y, z, 8);
    return true;
  }

  function applyThermalTorch(x, y, z, deltaK = 480.0) {
    if (!world.inBounds(x, y, z)) return false;
    const m = world.getMat(x, y, z);
    if (m === 0) return false;
    const info = world.getMaterialInfoForVoxel(m);
    const nextT = Math.min(2800.0, world.getTemp(x, y, z) + deltaK);
    world.setTemp(x, y, z, nextT);

    // Gate 2 combustion ignition for wood (`C10H14O5`) and coal (`C`)
    if ((m === world.ids.wood || m === world.ids.coal) && nextT >= 560.0) {
      const k = `${x},${y},${z}`;
      if (!activeFires.has(k)) {
        activeFires.set(k, { x, y, z, fuel: m === world.ids.coal ? 10 : 5 });
        reactionEvents += 1;
      }
      physics.injectBlastAndThermal({
        posM: [x + 0.5, y + 0.9, z + 0.5],
        radiusM: 2.8,
        energyJ: 8e4,
        peakPressurePa: 1.8e5,
        heatJ: 6.5e5
      });
    }

    // Real Stefan melting past ULG T_melt (metals melt to glowing MPM droplets; ice melts to liquid H2O)
    if (nextT >= info.tMelt && m !== world.ids.water && m !== world.ids.basalt) {
      meltedBlocks += 1;
      world.setVoxel(x, y, z, 0, 293.15);
      syncCellOccupancy(x, y, z);
      spawnBlockDebris(x, y, z, info.key, Math.min(2400, nextT + 120), [0, -0.5, 0], 12);
      runCollapseCheck(x, y, z, 7);
    } else if (m === world.ids.water && nextT >= info.tMelt) {
      syncCellOccupancy(x, y, z);
    }
    return true;
  }

  function detonateBlast(wx, wy, wz, {
    radius = 3.2,
    energyJ = 5.5e5,
    heatJ = 9.0e6,
    peakPressurePa = 2.0e6
  } = {}) {
    blastsDetonated += 1;
    const r = Math.max(1.2, radius);
    const x0 = Math.max(1, Math.floor(wx - r));
    const x1 = Math.min(WORLD_SIZE_X - 2, Math.ceil(wx + r));
    const y0 = Math.max(1, Math.floor(wy - r));
    const y1 = Math.min(WORLD_SIZE_Y - 2, Math.ceil(wy + r));
    const z0 = Math.max(1, Math.floor(wz - r));
    const z1 = Math.min(WORLD_SIZE_Z - 2, Math.ceil(wz + r));

    let excavated = 0;
    for (let z = z0; z <= z1; z += 1) {
      for (let y = y0; y <= y1; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const dist = Math.hypot(x + 0.5 - wx, y + 0.5 - wy, z + 0.5 - wz);
          if (dist > r) continue;
          const m = world.getMat(x, y, z);
          if (m === 0 || m === world.ids.W) continue;
          const info = world.getMaterialInfoForVoxel(m);
          const falloff = 1.0 - dist / (r + 0.25);
          const localP = peakPressurePa * falloff;
          // Compare blast pressure against real ULG material yield stress (hard metals survive further out!)
          const threshold = (info.metallic > 0.5 ? 0.008 : 0.0018) * info.yieldSigma;
          if (localP >= threshold || dist < r * 0.65) {
            const dx = x + 0.5 - wx, dy = y + 0.5 - wy, dz = z + 0.5 - wz;
            const dl = Math.hypot(dx, dy, dz) || 1;
            const vMag = 5.0 + 9.0 * falloff;
            spawnBlockDebris(
              x, y, z, info.key,
              Math.min(2200, world.getTemp(x, y, z) + 950 * falloff),
              [(dx / dl) * vMag, Math.abs(dy / dl) * vMag + 3.0, (dz / dl) * vMag],
              excavated < 24 ? 5 : 2
            );
            world.setVoxel(x, y, z, 0, 293.15);
            syncCellOccupancy(x, y, z);
            excavated += 1;
          } else {
            world.setTemp(x, y, z, world.getTemp(x, y, z) + 420 * falloff);
          }
        }
      }
    }

    physics.injectBlastAndThermal({
      posM: [wx, wy, wz],
      radiusM: r * 2.2,
      energyJ,
      peakPressurePa,
      heatJ,
      impulseScale: 0.0003
    });
    runCollapseCheck(Math.floor(wx), Math.floor(wy), Math.floor(wz), 9);
    return excavated;
  }

  let fireTimer = 0;
  let frameCounter = 0;

  function step(dtS) {
    frameCounter += 1;
    fireTimer += dtS;
    if (fireTimer >= 0.45 && activeFires.size > 0) {
      fireTimer = 0;
      for (const [k, f] of [...activeFires.entries()]) {
        f.fuel -= 1;
        physics.injectBlastAndThermal({
          posM: [f.x + 0.5, f.y + 0.8, f.z + 0.5],
          radiusM: 2.2,
          energyJ: 4e4,
          peakPressurePa: 9e4,
          heatJ: 4.5e5
        });
        if (f.fuel <= 0) {
          activeFires.delete(k);
          world.setVoxel(f.x, f.y, f.z, 0, 293.15);
          syncCellOccupancy(f.x, f.y, f.z);
        }
      }
    }
    physics.step(dtS, { readTelemetry: (frameCounter % 6) === 0 });
  }

  syncFullOccupancy();
  void thermalQueue;

  return {
    physics,
    syncFullOccupancy,
    mineBlock,
    placeBlock,
    applyThermalTorch,
    detonateBlast,
    runCollapseCheck,
    step,
    getStats() {
      return {
        minedBlocks,
        placedBlocks,
        collapsedBlocks,
        reactionEvents,
        meltedBlocks,
        blastsDetonated,
        activeFireCount: activeFires.size,
        telemetry: physics.getTelemetry()
      };
    },
    dispose() {
      physics.dispose();
    }
  };
}
