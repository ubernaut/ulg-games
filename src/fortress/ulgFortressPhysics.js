// ULG2 Physics Operator Bridge for ULG-Fortress (`src/fortress/ulgFortressPhysics.js`).
//
// Couples the 44x24x44 fortress directly to ULG2 WebGPU multiphysics:
//   - Roof-span cave-ins spawning live bonded MLS-MPM boulders + FVM dust/overpressure
//   - Floodgate & aquifer sluice hydrostatic flow + magma-water steam quench
//   - Coal + Ore forge smelting, workshop crafting & brewing

import { createUlgGamePhysicsWorld } from '../shared/ulgPhysicsBridge.js';
import { FW_X, FW_Y, FW_Z } from './fortressWorld.js';

export function createFortressPhysics(device, world, { physicsOverride = null } = {}) {
  const physics = physicsOverride || createUlgGamePhysicsWorld(device, {
    label: 'ulg-fortress-physics',
    materialBank: world.bank,
    domainMinM: [0, 0, 0],
    domainMaxM: [FW_X, FW_Y, FW_Z],
    fluidGridDims: [20, 12, 20],
    mpmGridDims: [24, 14, 24],
    mpmCapacity: 16384,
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
  let fluidFlowEvents = 0;
  let craftedGoods = 0;
  let brewedAle = 0;
  let maxRoofStress = 0;
  const recentEvents = [];

  const pushEvent = (msg) => {
    recentEvents.push(msg);
    if (recentEvents.length > 24) recentEvents.shift();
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

  function syncCell(x, y, z) {
    if (!world.inBounds(x, y, z)) return;
    const m = world.getMat(x, y, z);
    const val = (m !== 0 && !world.isLiquid(x, y, z)) ? (((m - 1) << 8) | 1) : 0;
    occData[world.idxOf(x, y, z)] = val;
    physics.updateSolidCell(x, y, z, val);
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
      radiusM: 0.21,
      damageInit: 0.6
    });
  }

  function triggerCaveInAt(cx = 21, cz = 20) {
    const failed = [];
    for (let dy = 0; dy <= 2 && failed.length < 14; dy += 1) {
      const y = 13 + dy;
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
            if (failed.length <= 6) world.addLooseItem(x + 0.5, 10, z + 0.5, matKey, 'stone');
            if (failed.length >= 14) break;
          }
        }
        if (failed.length >= 14) break;
      }
    }
    if (failed.length > 0) {
      caveIns += 1;
      syncFullOccupancy();
      physics.injectBlastAndThermal({
        posM: [cx + 0.5, 12.0, cz + 0.5],
        radiusM: 6.0,
        energyJ: 5.0e5,
        peakPressurePa: 1.5e6,
        heatJ: 4.5e5,
        impulseScale: 0.00025
      });
      pushEvent(`CAVE-IN at (${cx},13,${cz}): ${failed.length} unsupported granite blocks collapsed!`);
    }
    const stressRes = world.evaluateCaveInStress({ collapse: true });
    maxRoofStress = stressRes.maxStressFound;
    for (const f of stressRes.failed) spawnRubble(f.x, f.y, f.z, f.matKey, f.tempK, 10, -2.0);
    if (stressRes.failed.length > 0) {
      caveIns += 1;
      syncFullOccupancy();
    }
    return failed.length + stressRes.failed.length;
  }

  function triggerSteamMagmaBreach() {
    steamEruptions += 1;
    const [sx, sy, sz] = world.smelterPos;
    world.setTemp(sx, sy, sz, 1840.0);
    spawnRubble(sx, sy + 1.0, sz, 'FeMgSiO4', 1740.0, 26, 4.2);
    spawnRubble(sx + 0.5, sy + 1.2, sz, 'H2O', 480.0, 22, 5.8);
    physics.injectBlastAndThermal({
      posM: [sx + 0.5, sy + 1.5, sz + 0.5],
      radiusM: 5.2,
      energyJ: 5.4e5,
      peakPressurePa: 1.7e6,
      heatJ: 9.5e6,
      impulseScale: 0.00025
    });
    pushEvent(`Magma-water quench & steam eruption at forge hearth (${sx},${sy},${sz})!`);
  }

  function stokeSmelter(oreMatKey = 'Fe', { force = false } = {}) {
    if (!force) {
      if (!['Fe', 'Cu', 'Au'].includes(oreMatKey)) return false;
      if ((world.stockpiles?.coal || 0) <= 0) return false;
      if (oreMatKey === 'Fe' && (world.stockpiles?.oreFe || 0) <= 0) return false;
      if (oreMatKey === 'Cu' && (world.stockpiles?.oreCu || 0) <= 0) return false;
      if (oreMatKey === 'Au' && (world.stockpiles?.oreAu || 0) <= 0) return false;
    }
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
      heatJ: 6.2e6
    });
    if (world.stockpiles?.coal > 0) world.addStockpile('coal', -1);
    if (oreMatKey === 'Fe') {
      if (world.stockpiles?.oreFe > 0) world.addStockpile('oreFe', -1);
      world.addStockpile?.('ingotsFe', 1);
    } else if (oreMatKey === 'Cu') {
      if (world.stockpiles?.oreCu > 0) world.addStockpile('oreCu', -1);
      world.addStockpile?.('ingotsCu', 1);
    } else if (oreMatKey === 'Au') {
      if (world.stockpiles?.oreAu > 0) world.addStockpile('oreAu', -1);
      world.addStockpile?.('ingotsAu', 1);
    }
    world.addLooseItem(sx - 1.2, sy, sz + 1.0, oreMatKey, 'ingot');
    smeltedIngots += 1;
    pushEvent(`Smelted ${oreMatKey} ingot at ${Math.round(targetTemp)} K (above ULG T_melt=${Math.round(matInfo.tMelt)} K)!`);
    return true;
  }

  function craftAtWorkshop(kind = 'forge', matKey = 'Fe', { force = false } = {}) {
    const ws = world.workshops.find((w) => w.kind === kind);
    if (!ws) return false;
    if (!force) {
      if (kind === 'brewery' && (world.stockpiles?.wood || 0) <= 0) return false;
      if (kind === 'forge') {
        if (matKey === 'Cu' ? (world.stockpiles?.ingotsCu || 0) <= 0
          : (matKey === 'Au' ? (world.stockpiles?.ingotsAu || 0) <= 0
            : (world.stockpiles?.ingotsFe || 0) <= 0)) return false;
      }
      if (kind === 'mason' && (world.stockpiles?.stone || 0) <= 0) return false;
      if (kind === 'carpenter' && (world.stockpiles?.wood || 0) <= 0) return false;
    }
    const [wx, wy, wz] = ws.pos;
    if (kind === 'brewery') {
      if (world.stockpiles?.wood > 0) world.addStockpile('wood', -1);
      brewedAle += 1;
      world.addStockpile?.('aleBarrels', 1);
      spawnRubble(wx, wy + 0.8, wz, 'H2O', 298.0, 5, 1.5);
      pushEvent(`Brewed dwarven ale barrel at Copper Brewery (${wx},${wz})!`);
    } else {
      craftedGoods += 1;
      if (kind === 'forge') {
        if (matKey === 'Cu') {
          if (world.stockpiles?.ingotsCu > 0) world.addStockpile('ingotsCu', -1);
        } else if (matKey === 'Au') {
          if (world.stockpiles?.ingotsAu > 0) world.addStockpile('ingotsAu', -1);
        } else if (world.stockpiles?.ingotsFe > 0) {
          world.addStockpile('ingotsFe', -1);
        }
        world.addStockpile?.('forgedArms', 1);
      } else if (kind === 'mason' && world.stockpiles?.stone > 0) {
        world.addStockpile('stone', -1);
      } else if (kind === 'carpenter' && world.stockpiles?.wood > 0) {
        world.addStockpile('wood', -1);
      }
      spawnRubble(wx, wy + 0.8, wz, matKey, kind === 'forge' ? 920.0 : 300.0, 6, 1.4);
      world.addLooseItem(wx + 0.5, wy, wz + 1.0, matKey, 'good');
      pushEvent(`Crafted ${matKey} masterwork at ${ws.label} (${wx},${wz})!`);
    }
    return true;
  }

  function toggleFloodgate() {
    const open = world.toggleFloodgate();
    syncFullOccupancy();
    pushEvent(`Iron floodgates & aquifer sluice ${open ? 'OPENED' : 'SEALED'}!`);
    return open;
  }

  let frameCounter = 0;
  let fluidTimer = 0;

  function step(dtS) {
    frameCounter += 1;
    fluidTimer += dtS;
    if (fluidTimer >= 0.25) {
      fluidTimer = 0;
      const res = world.stepFortressFluids((ev) => {
        if (ev.type === 'flow') {
          syncCell(ev.prevX, ev.prevY, ev.prevZ);
          syncCell(ev.x, ev.y, ev.z);
        } else if (ev.type === 'quench') {
          steamEruptions += 1;
          syncCell(ev.x, ev.y, ev.z);
          spawnRubble(ev.x, ev.y + 0.6, ev.z, 'H2O', 480.0, 8, 3.8);
          physics.injectBlastAndThermal({
            posM: [ev.x + 0.5, ev.y + 1.0, ev.z + 0.5],
            radiusM: 3.4,
            energyJ: 1.5e5,
            peakPressurePa: 3.6e5,
            heatJ: 4.8e6
          });
        }
      }, { maxUpdates: 70 });
      fluidFlowEvents += res.flowEvents;
    }
    physics.step(dtS, { readTelemetry: (frameCounter % 6) === 0 });
  }

  syncFullOccupancy();

  return {
    physics,
    syncFullOccupancy,
    syncCell,
    spawnRubble,
    triggerCaveInAt,
    triggerSteamMagmaBreach,
    stokeSmelter,
    craftAtWorkshop,
    toggleFloodgate,
    step,
    getStats() {
      return {
        caveIns,
        smeltedIngots,
        steamEruptions,
        fluidFlowEvents,
        craftedGoods,
        brewedAle,
        floodgateOpen: world.floodgateOpen,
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
