// ULG2 Physics, Fluid/Thermal Coupling & Metallurgy Bridge for ULG-Craft
// (`src/voxelcraft/ulgCraftPhysics.js`).
//
// Wires the multi-biome voxel world directly to ULG2 WebGPU multiphysics:
//   - Structural cantilever collapse -> live bonded MLS-MPM rubble particles
//   - Stefan melting/freezing (ice <-> water, metals, magma quench -> basalt + FVM steam!)
//   - Gate 2 exothermic chemistry (`2 Na + 2 H2O -> 2 NaOH + H2`, `2 Al + Fe2O3 -> Al2O3 + 2 Fe`,
//     wood/coal/C8H18 fuel combustion)
//   - Cellular fluid & magma flow + solid heat diffusion synced to GPU occupancy
//   - Tool efficiency mining & furnace smelting inventory (`craftMetallurgy.js`)

import {
  deriveCombustionEnthalpyJKg,
  queryMaterialReactions
} from '../shared/ulgMaterialLibrary.js';
import { createUlgGamePhysicsWorld } from '../shared/ulgPhysicsBridge.js';
import { createCraftInventory } from './craftMetallurgy.js';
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
    fluidGridDims: [24, 12, 24],
    mpmGridDims: [28, 16, 28],
    mpmCapacity: 20480,
    occGridDims: CRAFT_OCC_DIMS,
    occCellSizeM: 1.0,
    gravityY: -9.81,
    mpmSubsteps: 6,
    enableChemistry: true
  });

  const inventory = createCraftInventory(world.bank);
  const occData = new Uint32Array(WORLD_SIZE_X * WORLD_SIZE_Y * WORLD_SIZE_Z);
  let minedBlocks = 0;
  let placedBlocks = 0;
  let collapsedBlocks = 0;
  let reactionEvents = 0;
  let thermiteReactions = 0;
  let meltedBlocks = 0;
  let blastsDetonated = 0;
  let fluidFlowEvents = 0;
  let quenchEvents = 0;
  let smeltedCount = 0;
  let sandFalls = 0;
  let lastRxnEquation = '';
  const activeFires = new Map(); // "x,y,z" -> { x, y, z, fuel, isFuel }

  function syncFullOccupancy() {
    for (let z = 0; z < WORLD_SIZE_Z; z += 1) {
      for (let y = 0; y < WORLD_SIZE_Y; y += 1) {
        for (let x = 0; x < WORLD_SIZE_X; x += 1) {
          const m = world.getMat(x, y, z);
          const idx = (z * WORLD_SIZE_Y + y) * WORLD_SIZE_X + x;
          if (m !== 0 && !world.isLiquidVoxel(x, y, z) && !world.isTorchVoxel(x, y, z)) {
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
    const val = (m !== 0 && !world.isLiquidVoxel(x, y, z) && !world.isTorchVoxel(x, y, z)) ? (((m - 1) << 8) | 1) : 0;
    const idx = (z * WORLD_SIZE_Y + y) * WORLD_SIZE_X + x;
    occData[idx] = val;
    physics.updateSolidCell(x, y, z, val);
  }

  function spawnBlockDebris(x, y, z, matKey, tempK = 293.15, velBase = [0, 0, 0], count = 6, radiusM = 0.20) {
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
      radiusM,
      damageInit: 0.55
    });
  }

  function runCollapseCheck(cx, cy, cz, radius = 8) {
    const fell = world.stepGranularGravity?.(cx, cy, cz, Math.min(5, radius), (ev) => {
      sandFalls += 1;
      syncCellOccupancy(ev.x, ev.fromY, ev.z);
      syncCellOccupancy(ev.x, ev.toY, ev.z);
      spawnBlockDebris(ev.x, ev.toY + 0.3, ev.z, 'SiO2', ev.tempK, [0, 0.9, 0], 3, 0.14);
    }) || 0;
    const failed = world.evaluateStructuralCollapse(cx, cy, cz, radius);
    if (failed.length === 0) return fell;
    for (const f of failed) {
      collapsedBlocks += 1;
      syncCellOccupancy(f.x, f.y, f.z);
      spawnBlockDebris(f.x, f.y, f.z, f.matKey, f.tempK, [0, -1.2, 0], 5);
    }
    return fell + failed.length;
  }

  function stokeFurnace(deltaK = 350) {
    const nextT = Math.min(2400, world.getTemp(51, 22, 51) + deltaK);
    world.setTemp(51, 22, 51, nextT);
    spawnBlockDebris(51, 22.8, 51, 'Fe', Math.min(2200, nextT), [0, 2.8, 0], 5, 0.08);
    physics.injectBlastAndThermal({
      posM: [51.5, 22.8, 51.5],
      radiusM: 2.2,
      energyJ: 5e4,
      peakPressurePa: 1.4e5,
      heatJ: 8e5
    });
    return nextT;
  }

  function mineBlock(x, y, z, { instant = false } = {}) {
    if (!world.inBounds(x, y, z) || y <= 0) return false;
    const m = world.getMat(x, y, z);
    if (m === 0) return false;
    const info = world.getMaterialInfoForVoxel(m);
    const tK = world.getTemp(x, y, z);
    const wasGlass = world.isGlassVoxel(x, y, z);

    const eff = inventory.evaluateMining(info.key);
    if (!instant && eff.hitsRequired > 1) {
      const nextDmg = world.getDamage(x, y, z) + Math.ceil(255 / eff.hitsRequired);
      inventory.applyToolWear(info.key);
      if (nextDmg < 255) {
        world.setDamage(x, y, z, nextDmg);
        spawnBlockDebris(x, y, z, info.key, tK, [0, 1.2, 0], 3, 0.12);
        return false;
      }
    }

    world.setVoxel(x, y, z, 0, 293.15);
    syncCellOccupancy(x, y, z);
    inventory.addItem(info.key, 1, { vitrified: wasGlass });
    inventory.applyToolWear(info.key);
    minedBlocks += 1;
    spawnBlockDebris(x, y, z, info.key, tK, [0, 1.5, 0], 7);
    runCollapseCheck(x, y, z, 8);
    return true;
  }

  function triggerSodiumWaterReaction(x, y, z) {
    const rxn = queryMaterialReactions('Na', 'H2O')[0] || null;
    lastRxnEquation = rxn?.equation || '2 Na + 2 H2O -> 2 NaOH + H2';
    reactionEvents += 1;
    world.setVoxel(x, y, z, 0, 293.15);
    syncCellOccupancy(x, y, z);
    spawnBlockDebris(x, y, z, 'Na', 1420.0, [0, 6.5, 0], 22, 0.18);
    spawnBlockDebris(x, y, z, 'H2O', 390.0, [0, 5.2, 0], 14, 0.18);
    const heatJ = Math.max(8.0e6, (rxn?.enthalpyJKg || 4.0e6) * 3.5);
    detonateBlast(x + 0.5, y + 0.5, z + 0.5, { radius: 2.8, energyJ: 6.5e5, heatJ, peakPressurePa: 2.2e6 });
  }

  function triggerThermiteReaction(x, y, z, { preserveCrucible = false } = {}) {
    const rxn = queryMaterialReactions('Al', 'Fe2O3')[0] || null;
    lastRxnEquation = rxn?.equation || '2 Al + Fe2O3 -> Al2O3 + 2 Fe';
    reactionEvents += 1;
    thermiteReactions += 1;
    const rx = x;
    let ry = y;
    if (preserveCrucible) {
      if (world.inBounds(x, y + 1, z) && !world.isSolid(x, y + 1, z)) {
        ry = y + 1;
      } else {
        let foundY = -1;
        for (let ty = y + 1; ty < Math.min(world.dims?.[1] || 48, y + 6); ty += 1) {
          if (world.inBounds(x, ty, z) && !world.isSolid(x, ty, z)) { foundY = ty; break; }
        }
        ry = foundY >= 0 ? foundY : Math.min((world.dims?.[1] || 48) - 2, Math.max(y + 1, world.findSurfaceY(x, z) + 1));
      }
    }
    const rz = z;
    if (preserveCrucible) {
      world.setTemp(x, y, z, Math.max(2150.0, world.getTemp(x, y, z)));
    } else {
      world.setVoxel(rx, ry, rz, world.ids.al2o3, 2150.0);
      syncCellOccupancy(rx, ry, rz);
    }
    // Spawn white-hot molten Fe droplets & Al2O3 slag per ULG2 stoichiometry
    spawnBlockDebris(rx, ry + 0.6, rz, 'Fe', 2480.0, [0, 4.8, 0], 28, 0.17);
    spawnBlockDebris(rx, ry + 0.8, rz, 'Al2O3', 2100.0, [0, 6.2, 0], 16, 0.16);
    const heatJ = Math.max(1.2e7, (rxn?.enthalpyJKg || 1.42e7) * 1.4);
    physics.injectBlastAndThermal({
      posM: [rx + 0.5, ry + 1.0, rz + 0.5],
      radiusM: 4.2,
      energyJ: 8.5e5,
      peakPressurePa: 1.9e6,
      heatJ,
      impulseScale: 0.00028
    });
    // Heat immediate floor/neighbors below molten Fe
    if (!preserveCrucible && y > 1 && world.getMat(x, y - 1, z) !== 0 && world.getMat(x, y - 1, z) !== world.ids.W) {
      world.setTemp(x, y - 1, z, Math.min(2600, world.getTemp(x, y - 1, z) + 900));
    }
    if (!preserveCrucible) runCollapseCheck(x, y, z, 7);
    return { equation: lastRxnEquation, enthalpyJKg: rxn?.enthalpyJKg || 1.42e7 };
  }

  function igniteCell(x, y, z, mId) {
    const k = `${x},${y},${z}`;
    if (activeFires.has(k)) return;
    const isFuel = mId === world.ids.fuel;
    activeFires.set(k, {
      x, y, z,
      fuel: isFuel ? 4 : (mId === world.ids.coal ? 10 : 5),
      isFuel
    });
    reactionEvents += 1;
    if (isFuel) {
      const hComb = deriveCombustionEnthalpyJKg('C8H18') || 4.47e7;
      lastRxnEquation = '2 C8H18 + 25 O2 -> 16 CO2 + 18 H2O';
      physics.injectBlastAndThermal({
        posM: [x + 0.5, y + 0.8, z + 0.5],
        radiusM: 3.4,
        energyJ: 5.2e5,
        peakPressurePa: 1.3e6,
        heatJ: Math.min(1.6e7, hComb * 0.25)
      });
    } else {
      physics.injectBlastAndThermal({
        posM: [x + 0.5, y + 0.9, z + 0.5],
        radiusM: 2.8,
        energyJ: 8e4,
        peakPressurePa: 1.8e5,
        heatJ: 6.5e5
      });
    }
  }

  function placeBlock(x, y, z, matKey, { vitrified = false, consume = false, playerPos = null } = {}) {
    if (!world.inBounds(x, y, z) || y <= 0) return false;
    const existing = world.getMat(x, y, z);
    if (existing !== 0 && existing !== world.ids.water) return false;
    const mId = world.idOf(matKey);
    if (playerPos && mId !== world.ids.water) {
      const px = playerPos[0], py = playerPos[1], pz = playerPos[2];
      const overlaps =
        x < px + 0.32 && x + 1 > px - 0.32 &&
        y < py + 1.75 && y + 1 > py &&
        z < pz + 0.32 && z + 1 > pz - 0.32;
      if (overlaps) return false;
    }
    if (consume && !inventory.consumeItem(matKey, 1)) return false;
    const info = world.bank.getMaterialInfo(matKey);
    const initTemp = matKey === 'FeMgSiO4' ? 1720.0 : (matKey === 'H2O' ? 290.0 : 293.15);
    world.setVoxel(x, y, z, mId, initTemp, { vitrified });
    syncCellOccupancy(x, y, z);
    placedBlocks += 1;

    const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    for (const [dx, dy, dz] of dirs) {
      const nb = world.getMat(x + dx, y + dy, z + dz);
      const nbT = world.getTemp(x + dx, y + dy, z + dz);
      // Reactive Na + H2O Gate 2 pathway
      if ((mId === world.ids.na && nb === world.ids.water) || (mId === world.ids.water && nb === world.ids.na)) {
        triggerSodiumWaterReaction(mId === world.ids.na ? x : x + dx, mId === world.ids.na ? y : y + dy, mId === world.ids.na ? z : z + dz);
        return true;
      }
      // Thermite (Al + Fe2O3) when hot (> 500 K)
      if (((mId === world.ids.al && nb === world.ids.ironOre) || (mId === world.ids.ironOre && nb === world.ids.al)) &&
          Math.max(initTemp, nbT) > 500) {
        triggerThermiteReaction(x, y, z);
        return true;
      }
      // Hydrocarbon fuel ignition next to hot source
      if (mId === world.ids.fuel && nbT >= 520) {
        igniteCell(x, y, z, mId);
      }
      // Magma quenched by water -> solid basalt + flashing FVM steam
      if ((mId === world.ids.basalt && initTemp > info.tMelt && nb === world.ids.water) ||
          (mId === world.ids.water && nb === world.ids.basalt && nbT > 1400)) {
        reactionEvents += 1;
        quenchEvents += 1;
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

  function applyThermalTorch(x, y, z, deltaK = 520.0) {
    if (!world.inBounds(x, y, z)) return false;
    const m = world.getMat(x, y, z);
    if (m === 0) return false;
    const info = world.getMaterialInfoForVoxel(m);
    const nextT = Math.min(2800.0, world.getTemp(x, y, z) + deltaK);
    world.setTemp(x, y, z, nextT);

    // Check adjacent thermite pair on heating
    if ((m === world.ids.al || m === world.ids.ironOre) && nextT >= 600) {
      const target = m === world.ids.al ? world.ids.ironOre : world.ids.al;
      const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
      for (const [dx, dy, dz] of dirs) {
        if (world.getMat(x + dx, y + dy, z + dz) === target) {
          triggerThermiteReaction(x, y, z);
          return true;
        }
      }
    }

    if ((m === world.ids.wood || m === world.ids.coal || m === world.ids.fuel) && nextT >= 560.0) {
      igniteCell(x, y, z, m);
    }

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

  function placeTorch(x, y, z) {
    const ok = world.placeTorch(x, y, z);
    if (ok) syncCellOccupancy(x, y, z);
    return ok;
  }

  function smeltRecipe(recipeId) {
    const rec = inventory.recipes.find((r) => r.id === recipeId);
    if (!rec) return { ok: false, reason: 'unknown_recipe' };
    const crucibleTempK = world.getTemp(51, 22, 51);
    if (crucibleTempK < rec.minTempK) {
      return {
        ok: false,
        reason: 'furnace_too_cold',
        crucibleTempK,
        requiredTempK: rec.minTempK
      };
    }
    const res = inventory.smelt(recipeId);
    if (!res.ok) return res;
    smeltedCount += 1;
    if (res.recipe.spawnThermite) {
      triggerThermiteReaction(51, 22, 51, { preserveCrucible: true });
    } else if (res.recipe.id === 'ref_na_h2o') {
      reactionEvents += 1;
      lastRxnEquation = res.recipe.equation;
      spawnBlockDebris(51, 23.1, 51, 'Na', 1350.0, [0, 4.4, 0], 14, 0.16);
      spawnBlockDebris(51, 23.2, 51, 'H2O', 385.0, [0, 3.6, 0], 10, 0.16);
      physics.injectBlastAndThermal({
        posM: [51.5, 23.0, 51.5],
        radiusM: 2.8,
        energyJ: 3.4e5,
        peakPressurePa: 1.1e6,
        heatJ: Math.max(4.0e6, (res.recipe.enthalpyJKg || 4.0e6))
      });
    } else {
      physics.injectBlastAndThermal({
        posM: [51.5, 22.8, 51.5],
        radiusM: 2.4,
        energyJ: 6e4,
        peakPressurePa: 1.5e5,
        heatJ: 1.2e6
      });
    }
    return res;
  }

  function setPlayerProbe(eyePos) {
    if (Array.isArray(eyePos) && eyePos.length >= 3) {
      physics.setFluidProbes([eyePos]);
    }
  }

  let fireTimer = 0;
  let cellTimer = 0;
  let emberTimer = 0;
  let frameCounter = 0;

  function step(dtS) {
    frameCounter += 1;
    fireTimer += dtS;
    cellTimer += dtS;
    emberTimer += dtS;

    if (emberTimer >= 0.45) {
      emberTimer = 0;
      const fTemp = world.getTemp(51, 22, 51);
      if (fTemp > 500) {
        spawnBlockDebris(51, 22.7, 51, 'C', Math.min(2000, Math.max(1150, fTemp)), [0, 2.2, 0], 2, 0.06);
      }
    }

    if (cellTimer >= 0.22) {
      cellTimer = 0;
      const res = world.stepCellularFluidsAndHeat((ev) => {
        if (ev.type === 'flow') {
          syncCellOccupancy(ev.prevX, ev.prevY, ev.prevZ);
          syncCellOccupancy(ev.x, ev.y, ev.z);
        } else if (ev.type === 'quench') {
          quenchEvents += 1;
          reactionEvents += 1;
          syncCellOccupancy(ev.x, ev.y, ev.z);
          spawnBlockDebris(ev.x, ev.y + 0.6, ev.z, 'H2O', 480.0, [0, 3.8, 0], 6, 0.16);
          physics.injectBlastAndThermal({
            posM: [ev.x + 0.5, ev.y + 1.0, ev.z + 0.5],
            radiusM: 3.0,
            energyJ: 1.2e5,
            peakPressurePa: 3.2e5,
            heatJ: 4.5e6
          });
        } else if (ev.type === 'ignite') {
          igniteCell(ev.x, ev.y, ev.z, ev.matId);
        }
      }, { maxUpdates: 90 });
      fluidFlowEvents += res.flowEvents;
    }

    if (fireTimer >= 0.45 && activeFires.size > 0) {
      fireTimer = 0;
      for (const [k, f] of [...activeFires.entries()]) {
        f.fuel -= 1;
        physics.injectBlastAndThermal({
          posM: [f.x + 0.5, f.y + 0.8, f.z + 0.5],
          radiusM: 2.2,
          energyJ: f.isFuel ? 1.2e5 : 4e4,
          peakPressurePa: f.isFuel ? 2.4e5 : 9e4,
          heatJ: f.isFuel ? 1.8e6 : 4.5e5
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

  return {
    physics,
    inventory,
    syncFullOccupancy,
    mineBlock,
    placeBlock,
    applyThermalTorch,
    detonateBlast,
    triggerThermiteReaction,
    triggerSodiumWaterReaction,
    smeltRecipe,
    stokeFurnace,
    placeTorch,
    setPlayerProbe,
    runCollapseCheck,
    step,
    getStats() {
      const probes = physics.getFluidProbes();
      return {
        minedBlocks,
        placedBlocks,
        collapsedBlocks,
        sandFalls,
        reactionEvents,
        thermiteReactions,
        meltedBlocks,
        blastsDetonated,
        fluidFlowEvents,
        quenchEvents,
        smeltedCount,
        lastRxnEquation,
        activeFireCount: activeFires.size,
        equippedPickaxe: { ...inventory.pickaxe },
        ambientFluidProbe: probes[0] || { tempK: 293.15, pressurePa: 101325 },
        telemetry: physics.getTelemetry()
      };
    },
    dispose() {
      physics.dispose();
    }
  };
}
