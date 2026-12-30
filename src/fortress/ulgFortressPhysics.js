// ULG2 Physics Operator Bridge for ULG-Fortress (`src/fortress/ulgFortressPhysics.js`).
//
// Couples the 3D fortress directly to ULG2 WebGPU multiphysics:
//   - Roof-span cave-ins spawning live bonded MLS-MPM boulders + FVM dust/overpressure
//   - Aquifer water / magma breaches spawning flowing MPM liquid/magma + steam quench
//   - Coal + Ore forge smelting exceeding real ULG T_melt (Cu: 1341 K, Fe: 1811 K)

import { createUlgGamePhysicsWorld } from '../shared/ulgPhysicsBridge.js';
import { FW_X, FW_Y, FW_Z } from './fortressWorld.js';

export function createFortressPhysics(device, world) {
  const physics = createUlgGamePhysicsWorld(device, {
    label: 'ulg-fortress-physics',
    materialBank: world.bank,
    domainMinM: [0, 0, 0],
    domainMaxM: [FW_X, FW_Y, FW_Z],
    fluidGridDims: [16, 10, 16],
    mpmGridDims: [20, 12, 20],
    mpmCapacity: 12288,
    occGridDims: [FW_X, FW_Y, FW_Z],
    occCellSizeM: 1.0,
    gravityY: -9.81,
    mpmSubsteps: 6,
    enableChemistry: true
  });

  const occData = new Uint32Array(FW_X * FW_Y * FW_Z);
  let caveIns = 0;
  let smeltedIngots = 0;
  let steamEruptions = 0;
  let maxRoofStress = 0;
  const recentEvents = [];

  const pushEvent = (msg) => {
    recentEvents.push(msg);
    if (recentEvents.length > 20) recentEvents.shift();
  };

  function syncFullOccupancy() {
    for (let z = 0; z < FW_Z; z += 1) {
      for (let y = 0; y < FW_Y; y += 1) {
        for (let x = 0; x < FW_X; x += 1) {
          const m = world.getMat(x, y, z);
          const idx = world.idxOf(x, y, z);
          occData[idx] = (m !== 0 && !world.isLiquid(x, y, z)) ? (((m - 1) << 8) | 1) : 0;
        }
      }
    }
    physics.uploadSolidOccupancy(occData);
  }

  function spawnRubble(x, y, z, matKey, tempK = 293.15, count = 10, velY = -1.5) {
    const positions = [];
    const velocities = [];
    for (let i = 0; i < count; i += 1) {
      positions.push([
        x + 0.15 + Math.random() * 0.7,
        y + 0.15 + Math.random() * 0.7,
        z + 0.15 + Math.random() * 0.7
      ]);
      velocities.push([
        (Math.random() - 0.5) * 3.5,
        velY + Math.random() * 2.5,
        (Math.random() - 0.5) * 3.5
      ]);
    }
    physics.spawnMpmCluster({
      positions,
      velocities,
      matKeyOrId: matKey,
      tempK,
      radiusM: 0.22,
      damageInit: 0.6
    });
  }

  function triggerCaveInAt(cx = 16, cz = 16) {
    // Carve remaining granite ceiling across y=12..14 above the central hall so cave-in triggers cleanly
    // even if dwarves already undermined (cx,12,cz) during autonomous excavation.
    const failed = [];
    for (let dy = 0; dy <= 2 && failed.length < 12; dy += 1) {
      const y = 12 + dy;
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const x = Math.max(2, Math.min(FW_X - 3, cx + dx));
          const z = Math.max(2, Math.min(FW_Z - 3, cz + dz));
          const m = world.getMat(x, y, z);
          if (m !== 0) {
            const matKey = world.bank.rows[m - 1].key;
            const tK = world.getTemp(x, y, z);
            world.setVoxel(x, y, z, 0, 293.15);
            failed.push({ x, y, z, matKey, tempK: tK });
            spawnRubble(x, y, z, matKey, Math.max(tK, 300), 12, -2.5);
            if (failed.length <= 6) {
              world.addLooseItem(x + 0.5, 9, z + 0.5, matKey, 'stone');
            }
            if (failed.length >= 12) break;
          }
        }
        if (failed.length >= 12) break;
      }
    }
    if (failed.length > 0) {
      caveIns += 1;
      syncFullOccupancy();
      physics.injectBlastAndThermal({
        posM: [cx + 0.5, 11.5, cz + 0.5],
        radiusM: 5.5,
        energyJ: 4.5e5,
        peakPressurePa: 1.4e6,
        heatJ: 4.5e5,
        impulseScale: 0.00025
      });
      pushEvent(`CAVE-IN at (${cx},12,${cz}): ${failed.length} unsupported granite blocks collapsed!`);
    }
    const stressRes = world.evaluateCaveInStress({ collapse: true });
    maxRoofStress = stressRes.maxStressFound;
    for (const f of stressRes.failed) {
      spawnRubble(f.x, f.y, f.z, f.matKey, f.tempK, 10, -2.0);
    }
    if (stressRes.failed.length > 0) {
      caveIns += 1;
      syncFullOccupancy();
    }
    return failed.length + stressRes.failed.length;
  }

  function triggerSteamMagmaBreach() {
    steamEruptions += 1;
    // Drop water onto molten basalt vent at north smelter edge -> violent FVM steam & glowing magma droplets!
    const [sx, sy, sz] = world.smelterPos;
    world.setTemp(sx, sy, sz, 1820.0);
    spawnRubble(sx, sy + 1.0, sz, 'FeMgSiO4', 1720.0, 26, 4.2);
    spawnRubble(sx + 0.5, sy + 1.2, sz, 'H2O', 480.0, 22, 5.8);
    physics.injectBlastAndThermal({
      posM: [sx + 0.5, sy + 1.5, sz + 0.5],
      radiusM: 5.0,
      energyJ: 5.2e5,
      peakPressurePa: 1.6e6,
      heatJ: 9.0e6,
      impulseScale: 0.00025
    });
    pushEvent(`Magma-water quench & steam eruption at forge hearth (${sx},${sy},${sz})!`);
  }

  function stokeSmelter(oreMatKey = 'Fe') {
    const [sx, sy, sz] = world.smelterPos;
    const matInfo = world.bank.getMaterialInfo(oreMatKey);
    const targetTemp = Math.min(2200, matInfo.tMelt + 180);
    world.setTemp(sx, sy, sz, targetTemp);
    world.setTemp(sx, sy, sz - 1, Math.max(1100, targetTemp));
    spawnRubble(sx, sy + 0.9, sz, oreMatKey, targetTemp, 14, 2.2);
    physics.injectBlastAndThermal({
      posM: [sx + 0.5, sy + 1.0, sz + 0.5],
      radiusM: 3.0,
      energyJ: 1.4e5,
      peakPressurePa: 2.8e5,
      heatJ: 6.0e6
    });
    world.addLooseItem(sx - 1.2, sy, sz + 1.0, oreMatKey, 'ingot');
    smeltedIngots += 1;
    pushEvent(`Smelted ${oreMatKey} ingot at ${Math.round(targetTemp)} K (above ULG T_melt=${Math.round(matInfo.tMelt)} K)!`);
  }

  let frameCounter = 0;
  function step(dtS) {
    frameCounter += 1;
    physics.step(dtS, { readTelemetry: (frameCounter % 6) === 0 });
  }

  syncFullOccupancy();

  return {
    physics,
    syncFullOccupancy,
    spawnRubble,
    triggerCaveInAt,
    triggerSteamMagmaBreach,
    stokeSmelter,
    step,
    getStats() {
      return {
        caveIns,
        smeltedIngots,
        steamEruptions,
        maxRoofStress,
        recentEvents: [...recentEvents],
        telemetry: physics.getTelemetry()
      };
    },
    dispose() {
      physics.dispose();
    }
  };
}
