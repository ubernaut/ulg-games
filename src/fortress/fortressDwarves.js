// 7 Autonomous Dwarves with ULG2 Perception & PeerCompute Local LLM Cognition
// (`src/fortress/fortressDwarves.js`).

import {
  DESIG_CHOP,
  DESIG_MINE,
  DESIG_PILLAR
} from './fortressWorld.js';

const ROSTER_SEEDS = [
  { id: 'dwarf-urist',  name: 'Urist Stonebreaker', role: 'Miner',      traits: 'brave, obsessive about iron veins, wary of cave-ins', matKey: 'Fe',       pos: [15.5, 9, 15.5] },
  { id: 'dwarf-doren',  name: 'Doren Copperbeard',  role: 'Mason',      traits: 'methodical, builds pillars under stressed roofs',      matKey: 'Cu',       pos: [17.5, 9, 15.5] },
  { id: 'dwarf-mebz',   name: 'Mebzuth Magmasmith', role: 'Smelter',    traits: 'fiery, loves glowing molten metal and alumina forges', matKey: 'Au',       pos: [16.5, 9, 14.5] },
  { id: 'dwarf-kogan',  name: 'Kogan Deepdelver',   role: 'Miner',      traits: 'curious, eager to excavate gold and coal seams',       matKey: 'KAlSi3O8', pos: [19.5, 9, 16.5] },
  { id: 'dwarf-rith',   name: 'Rith Timberhewer',   role: 'Woodcutter', traits: 'hardy, loves hauling timber fuel from the valley',     matKey: 'C10H14O5', pos: [15.5, 9, 20.5] },
  { id: 'dwarf-zulban', name: 'Zulban Brewheart',   role: 'Hauler',     traits: 'cheerful, keeps stockpiles tidy and watches thirst',   matKey: 'Al2FeSi4O13', pos: [14.5, 9, 19.5] },
  { id: 'dwarf-atis',   name: 'Atis Gemseeker',     role: 'Scout',      traits: 'cautious, senses heat spikes and underground aquifers', matKey: 'SiO2',    pos: [18.5, 9, 18.5] }
];

export function createFortressDwarves(world, fortressPhysics, brain, { onLog = null } = {}) {
  const dwarves = ROSTER_SEEDS.map((s) => ({
    ...s,
    pos: [...s.pos],
    facing: 0,
    path: [],
    currentAction: 'EXPLORE',
    statusText: 'Idle in great hall',
    thought: 'Waiting to consult PeerCompute mind...',
    speech: '',
    carrying: null,
    energy: 82 + Math.random() * 16,
    thirst: 76 + Math.random() * 20,
    mood: 80 + Math.random() * 15,
    workTimer: 0,
    thinkCooldown: 1.5 + Math.random() * 4.0,
    animPhase: Math.random() * Math.PI * 2,
    pendingOverseerOrder: null,
    lastLlmDecisionAt: 0
  }));

  let nextRoundRobin = 0;
  let globalThinkTimer = 0.8;

  function buildPerception(d) {
    const px = Math.floor(d.pos[0]), py = Math.floor(d.pos[1]), pz = Math.floor(d.pos[2]);
    let maxStressNearby = 0;
    let maxTempNearby = world.getTemp(px, py, pz);
    const hazards = [];

    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dy = -1; dy <= 3; dy += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const st = world.getStress(px + dx, py + dy, pz + dz);
          if (st > maxStressNearby) maxStressNearby = st;
          const t = world.getTemp(px + dx, py + dy, pz + dz);
          if (t > maxTempNearby) maxTempNearby = t;
          if (world.isLiquid(px + dx, py + dy, pz + dz)) {
            const m = world.getMat(px + dx, py + dy, pz + dz);
            const hName = m === world.ids.basalt ? 'magma' : 'water';
            if (!hazards.includes(hName)) hazards.push(hName);
          }
        }
      }
    }
    if (maxTempNearby > 420 && !hazards.includes('extreme_heat')) hazards.push('extreme_heat');
    if (maxStressNearby > 0.7 && !hazards.includes('roof_stress')) hazards.push('roof_stress');

    const pStats = fortressPhysics.getStats();
    return {
      localTempK: maxTempNearby,
      maxStressNearby,
      mineCount: world.findDesignations(DESIG_MINE, 8).length,
      pillarCount: world.findDesignations(DESIG_PILLAR, 8).length,
      chopCount: world.findDesignations(DESIG_CHOP, 8).length,
      nearestOre: world.findNearestOre(d.pos),
      looseItemsCount: world.looseItems.length,
      smelterReady: world.getTemp(...world.smelterPos) > 600,
      hazards,
      recentEvent: pStats.recentEvents.at(-1) || ''
    };
  }

  function assignGoalForAction(d, action) {
    d.currentAction = action;
    if (action === 'MINE') {
      const mines = world.findDesignations(DESIG_MINE, 6);
      const target = mines[0] || [22, 9, 15];
      d.path = world.findPath(d.pos, [target[0] - 1, 9, target[2]]);
      d.targetCell = target;
      d.statusText = `Mining at (${target[0]},${target[1]},${target[2]})`;
    } else if (action === 'BUILD_PILLAR') {
      const pillars = world.findDesignations(DESIG_PILLAR, 6);
      const target = pillars[0] || [16, 9, 16];
      d.path = world.findPath(d.pos, [target[0] - 1, 9, target[2]]);
      d.targetCell = target;
      d.statusText = `Building support pillar at (${target[0]},${target[2]})`;
    } else if (action === 'SMELT') {
      d.path = world.findPath(d.pos, [world.smelterPos[0], 9, world.smelterPos[2] + 1]);
      d.targetCell = [...world.smelterPos];
      d.statusText = 'Stoking smelter forge';
    } else if (action === 'HAUL') {
      const item = world.looseItems[0];
      if (item) {
        d.path = world.findPath(d.pos, [item.x, item.y, item.z]);
        d.statusText = `Hauling ${item.matKey}`;
      } else {
        d.path = world.findPath(d.pos, world.stockpilePos);
        d.statusText = 'Checking stockpile';
      }
    } else if (action === 'CHOP') {
      const chops = world.findDesignations(DESIG_CHOP, 4);
      const target = chops[0] || [11, 8, 29];
      d.path = world.findPath(d.pos, [target[0], 8, target[2] - 1]);
      d.targetCell = target;
      d.statusText = `Chopping timber at (${target[0]},${target[2]})`;
    } else if (action === 'DRINK' || action === 'REST') {
      d.path = world.findPath(d.pos, world.tavernPos);
      d.statusText = action === 'DRINK' ? 'Drinking at tavern' : 'Resting in hall';
    } else if (action === 'FLEE') {
      d.path = world.findPath(d.pos, [16, 9, 21]);
      d.statusText = 'Fleeing hazard!';
    } else {
      const rx = 12 + Math.floor(Math.random() * 8);
      const rz = 13 + Math.floor(Math.random() * 8);
      d.path = world.findPath(d.pos, [rx, 9, rz]);
      d.statusText = 'Exploring hall';
    }
  }

  async function requestBrainDecision(d, { overseerMessage = null, urgent = false } = {}) {
    const perception = buildPerception(d);
    const res = await brain.enqueueRequest({ dwarf: d, perception, overseerMessage }, urgent);
    if (!res) return null;
    d.thought = res.thought;
    d.speech = res.speech || '';
    d.lastLlmDecisionAt = Date.now();
    assignGoalForAction(d, res.action);
    onLog?.(
      `[${res.modelId === 'local-gguf-qwen2.5-0.5b' ? 'LLM' : 'AI'}] ${d.name} → ${res.action}: "${res.speech || res.thought}" (${res.latencyMs}ms)`
    );
    return res;
  }

  function alertHazard(message) {
    onLog?.(`[ULG2] ${message}`);
    // Queue urgent LLM reaction for nearest dwarf when model is live
    if (brain.getStats().status === 'ready') {
      void requestBrainDecision(dwarves[0], { overseerMessage: `URGENT ALERT: ${message}`, urgent: true });
    }
  }

  function update(dtS) {
    const bStats = brain.getStats();

    // Schedule real PeerCompute LLM cognition round-robin when ready
    globalThinkTimer -= dtS;
    if (bStats.status === 'ready' && bStats.queueLength < 2 && !bStats.busy && globalThinkTimer <= 0) {
      globalThinkTimer = 2.4;
      const d = dwarves[nextRoundRobin % dwarves.length];
      nextRoundRobin += 1;
      void requestBrainDecision(d);
    }

    for (const d of dwarves) {
      d.energy = Math.max(15, d.energy - dtS * 0.25);
      d.thirst = Math.max(15, d.thirst - dtS * 0.3);
      d.animPhase += dtS * 5.0;

      if (d.path && d.path.length > 0) {
        const tgt = d.path[0];
        const dx = tgt[0] - d.pos[0];
        const dy = tgt[1] - d.pos[1];
        const dz = tgt[2] - d.pos[2];
        const dist = Math.hypot(dx, dy, dz);
        if (dist < 0.25) {
          d.path.shift();
        } else {
          const speed = d.currentAction === 'FLEE' ? 3.8 : 2.1;
          const step = Math.min(dist, speed * dtS);
          d.pos[0] += (dx / dist) * step;
          d.pos[1] += (dy / dist) * step;
          d.pos[2] += (dz / dist) * step;
          d.facing = Math.atan2(dx, dz);
        }
        continue;
      }

      // Perform physical action on arrival
      d.workTimer += dtS;
      if (d.workTimer < 2.2) continue;
      d.workTimer = 0;

      if (d.currentAction === 'MINE' && d.targetCell) {
        const [tx, ty, tz] = d.targetCell;
        const m = world.getMat(tx, ty, tz);
        if (m !== 0) {
          const key = world.bank.rows[m - 1].key;
          world.setVoxel(tx, ty, tz, 0, 293.15);
          world.setDesig(tx, ty, tz, 0);
          world.addLooseItem(tx + 0.5, 9, tz + 0.5, key, key === 'Fe2O3' || key === 'Cu' || key === 'Au' ? 'ore' : 'stone');
          fortressPhysics.spawnRubble(tx, ty, tz, key, 293.15, 7, 1.2);
          fortressPhysics.syncFullOccupancy();
          const stressRes = world.evaluateCaveInStress({ collapse: true });
          for (const f of stressRes.failed) {
            fortressPhysics.spawnRubble(f.x, f.y, f.z, f.matKey, f.tempK, 10, -2.0);
          }
          if (stressRes.failed.length > 0) {
            alertHazard(`${d.name} excavation triggered a roof collapse (${stressRes.failed.length} blocks)!`);
          }
        }
        d.targetCell = null;
      } else if (d.currentAction === 'BUILD_PILLAR' && d.targetCell) {
        const [tx, ty, tz] = d.targetCell;
        for (let py = 9; py <= 11; py += 1) {
          world.setVoxel(tx, py, tz, world.ids.iron, 293.15);
        }
        world.setDesig(tx, ty, tz, 0);
        fortressPhysics.syncFullOccupancy();
        world.evaluateCaveInStress({ collapse: false });
        onLog?.(`[BUILD] ${d.name} erected a load-bearing Fe pillar at (${tx},${tz}).`);
        d.targetCell = null;
      } else if (d.currentAction === 'SMELT') {
        fortressPhysics.stokeSmelter(Math.random() > 0.4 ? 'Fe' : 'Cu');
      } else if (d.currentAction === 'DRINK') {
        d.thirst = Math.min(100, d.thirst + 35);
      } else if (d.currentAction === 'REST') {
        d.energy = Math.min(100, d.energy + 40);
      } else if (d.currentAction === 'HAUL' && world.looseItems.length > 0) {
        const item = world.looseItems[0];
        item.x = world.stockpilePos[0] + (Math.random() - 0.5) * 1.5;
        item.z = world.stockpilePos[2] + (Math.random() - 0.5) * 1.5;
      }
      assignGoalForAction(d, d.currentAction === 'MINE' ? 'MINE' : 'EXPLORE');
    }
  }

  return {
    dwarves,
    update,
    requestBrainDecision,
    assignGoalForAction,
    alertHazard
  };
}
