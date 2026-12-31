// 7 Autonomous Dwarves with ULG2 Perception, Hauling & Full PeerCompute Agent OS
// (`src/fortress/fortressDwarves.js`).

import {
  DESIG_CHOP,
  DESIG_MINE,
  DESIG_PILLAR
} from './fortressWorld.js';

const ROSTER_SEEDS = [
  { id: 'dwarf-urist',  name: 'Urist Stonebreaker', role: 'Miner',      traits: 'brave, obsessive about iron veins, wary of cave-ins', matKey: 'Fe',          hexColor: '#94a3b8', toolKey: 'Fe',       pos: [20.5, 10, 19.5] },
  { id: 'dwarf-doren',  name: 'Doren Copperbeard',  role: 'Mason',      traits: 'methodical, builds pillars under stressed roofs',      matKey: 'Cu',          hexColor: '#d97706', toolKey: 'Fe',       pos: [22.5, 10, 19.5] },
  { id: 'dwarf-mebz',   name: 'Mebzuth Magmasmith', role: 'Smelter',    traits: 'fiery, loves glowing molten metal and alumina forges', matKey: 'Au',          hexColor: '#eab308', toolKey: 'Ti',       pos: [21.5, 10, 17.5] },
  { id: 'dwarf-kogan',  name: 'Kogan Deepdelver',   role: 'Miner',      traits: 'curious, eager to excavate gold and titanium seams',   matKey: 'KAlSi3O8',    hexColor: '#64748b', toolKey: 'Fe',       pos: [24.5, 10, 20.5] },
  { id: 'dwarf-rith',   name: 'Rith Timberhewer',   role: 'Woodcutter', traits: 'hardy, loves crafting & hauling valley timber fuel',   matKey: 'C10H14O5',    hexColor: '#92400e', toolKey: 'Cu',       pos: [19.5, 10, 23.5] },
  { id: 'dwarf-zulban', name: 'Zulban Brewheart',   role: 'Brewer',     traits: 'cheerful, brews copper-still ale and keeps stockpiles', matKey: 'Al2FeSi4O13', hexColor: '#b45309', toolKey: 'Cu',       pos: [24.5, 10, 23.5] },
  { id: 'dwarf-atis',   name: 'Atis Gemseeker',     role: 'Scout',      traits: 'cautious, monitors floodgates, heat & aquifers',       matKey: 'SiO2',        hexColor: '#38bdf8', toolKey: 'Ti',       pos: [18.5, 10, 20.5] }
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
    activeGoalPlan: null,
    memoriesCount: 0,
    energy: 82 + Math.random() * 16,
    thirst: 76 + Math.random() * 20,
    mood: 80 + Math.random() * 15,
    workTimer: 0,
    animPhase: Math.random() * Math.PI * 2,
    lastLlmDecisionAt: 0
  }));

  let nextRoundRobin = 0;
  let globalThinkTimer = 0.8;
  let banterTimer = 18.0;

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
      stairCount: world.findDesignations(5, 8).length,
      nearestOre: world.findNearestOre(d.pos),
      looseItemsCount: world.looseItems.length,
      smelterReady: world.getTemp(...world.smelterPos) > 600,
      stockpiles: world.stockpiles ? { ...world.stockpiles } : null,
      hazards,
      recentEvent: pStats.recentEvents.at(-1) || ''
    };
  }

  function milestonesForAction(action, targetPos) {
    const dest = targetPos || [21, 10, 20];
    return [
      { label: `Move for ${action}`, type: 'move-to', position: [Number(dest[0]) || 21, Number(dest[1]) || 10, Number(dest[2]) || 20] },
      { label: 'Complete task', type: 'stop' }
    ];
  }

  function releaseTargetItem(d) {
    if (d?.targetItem && d.targetItem.reservedBy === d.id) {
      d.targetItem.reservedBy = null;
    }
    if (d) d.targetItem = null;
  }

  function assignGoalForAction(d, action, { persistPlan = false, objective = null } = {}) {
    releaseTargetItem(d);
    d.currentAction = action;
    let target = null;
    if (action === 'MINE') {
      const mines = world.findDesignations(DESIG_MINE, 6);
      target = mines[0] || [30, 10, 18];
      d.path = world.findPath(d.pos, [target[0] - 1, target[1], target[2]]);
      d.targetCell = target;
      d.statusText = `Mining at (${target[0]},${target[1]},${target[2]})`;
    } else if (action === 'BUILD_PILLAR') {
      const pillars = world.findDesignations(DESIG_PILLAR, 6);
      target = pillars[0] || [21, 10, 20];
      d.path = world.findPath(d.pos, [target[0] - 1, target[1], target[2]]);
      d.targetCell = target;
      d.statusText = `Bracing pillar at (${target[0]},${target[2]})`;
    } else if (action === 'SMELT') {
      target = [...world.smelterPos];
      d.path = world.findPath(d.pos, [target[0], target[1], target[2] + 1]);
      d.targetCell = target;
      d.statusText = 'Stoking alumina smelter';
    } else if (action === 'CRAFT') {
      target = d.role === 'Mason' ? world.masonPos : (d.role === 'Woodcutter' ? world.carpenterPos : world.forgePos);
      d.path = world.findPath(d.pos, [target[0], target[1], target[2] + 1]);
      d.targetCell = [...target];
      d.statusText = `Crafting at workshop`;
    } else if (action === 'BREW') {
      target = [...world.breweryPos];
      d.path = world.findPath(d.pos, [target[0] - 1, target[1], target[2]]);
      d.targetCell = target;
      d.statusText = 'Brewing ale at copper still';
    } else if (action === 'PULL_LEVER') {
      target = [...world.leverPos];
      d.path = world.findPath(d.pos, target);
      d.targetCell = target;
      d.statusText = 'Heading to floodgate lever';
    } else if (action === 'HAUL') {
      // Clear stale reservations whose owner is no longer targeting the item
      for (const it of world.looseItems) {
        if (!it?.reservedBy) continue;
        const owner = dwarves.find((dw) => dw.id === it.reservedBy);
        if (!owner || owner.targetItem !== it) it.reservedBy = null;
      }
      let chosen = null;
      let chosenPath = [];
      if (!d.carrying) {
        for (const it of world.looseItems) {
          if (!it || it.kind === 'stored' || (it.reservedBy && it.reservedBy !== d.id)) continue;
          const p = world.findPath(d.pos, [it.x, it.y, it.z]);
          const dist = Math.hypot(it.x - d.pos[0], it.y - d.pos[1], it.z - d.pos[2]);
          if (p.length > 0 || dist < 1.5) {
            chosen = it;
            chosenPath = p;
            break;
          }
        }
      }
      if (chosen) {
        chosen.reservedBy = d.id;
        target = [chosen.x, chosen.y, chosen.z];
        d.path = chosenPath;
        d.targetItem = chosen;
        d.statusText = `Fetching ${chosen.matKey}`;
      } else {
        target = d.carrying === 'Fe2O3' ? world.smelterPos : world.stockpilePos;
        d.path = world.findPath(d.pos, target);
        d.statusText = d.carrying ? `Hauling ${d.carrying}` : 'Checking stockpile';
      }
    } else if (action === 'CHOP') {
      const chops = world.findDesignations(DESIG_CHOP, 4);
      target = chops[0] || [14, 7, 41];
      d.path = world.findPath(d.pos, [target[0], target[1], target[2] - 1]);
      d.targetCell = target;
      d.statusText = `Chopping timber at (${target[0]},${target[2]})`;
    } else if (action === 'DRINK' || action === 'REST') {
      target = [...world.tavernPos];
      d.path = world.findPath(d.pos, target);
      d.statusText = action === 'DRINK' ? 'Drinking at tavern' : 'Resting in hall';
    } else if (action === 'FLEE') {
      target = [21, 10, 26];
      d.path = world.findPath(d.pos, target);
      d.statusText = 'Fleeing hazard!';
    } else if (action === 'TALK') {
      target = [...dwarves[0].pos];
      d.path = world.findPath(d.pos, target);
      d.statusText = 'Talking in great hall';
    } else {
      const rx = 17 + Math.floor(Math.random() * 9);
      const rz = 16 + Math.floor(Math.random() * 9);
      target = [rx, 10, rz];
      d.path = world.findPath(d.pos, target);
      d.statusText = 'Exploring hall';
    }

    if (persistPlan && brain.assignGoalPlan) {
      return brain.assignGoalPlan(
        d,
        objective || `${action} in ULG-Fortress`,
        milestonesForAction(action, target),
        'overseer'
      ).catch((err) => {
        console.warn('[fortress-dwarves] assignGoalPlan failed:', err?.message || err);
        return null;
      });
    }
    return null;
  }

  async function requestBrainDecision(d, { overseerMessage = null, urgent = false } = {}) {
    const perception = buildPerception(d);
    const res = await brain.enqueueRequest({ dwarf: d, perception, overseerMessage }, urgent);
    if (!res) return null;
    d.thought = res.thought;
    d.speech = res.speech || '';
    d.lastLlmDecisionAt = Date.now();
    const goalPromise = assignGoalForAction(d, res.action, {
      persistPlan: Boolean(overseerMessage),
      objective: overseerMessage || `${res.action} duty`
    });
    if (goalPromise) await goalPromise;
    onLog?.(`[LLM] ${d.name} -> ${res.action}: "${res.speech || res.thought}" (${res.latencyMs}ms)`);
    return res;
  }

  async function triggerDwarfConversation(idxA = 0, idxB = 1, topic = 'roof stress and iron smelting', autonomous = false) {
    const a = dwarves[idxA % dwarves.length];
    const b = dwarves[idxB % dwarves.length];
    if (!a || !b || a === b) return null;
    const conv = await brain.runConversation({ speaker: a, listener: b, topic, autonomous });
    if (!conv || !Array.isArray(conv.turns)) return null;
    a.speech = conv.turns[0]?.speech || a.speech;
    b.speech = conv.turns[1]?.speech || b.speech;
    onLog?.(`[CHAT] ${a.name} -> ${b.name}: "${a.speech}"`);
    onLog?.(`[CHAT] ${b.name} -> ${a.name}: "${b.speech}"`);
    return conv;
  }

  function alertHazard(message) {
    onLog?.(`[ULG2] ${message}`);
    if (brain.getStats().status === 'ready') {
      void requestBrainDecision(dwarves[0], { overseerMessage: `URGENT ALERT: ${message}`, urgent: true });
    }
  }

  function update(dtS) {
    const bStats = brain.getStats();

    globalThinkTimer -= dtS;
    if (bStats.status === 'ready' && bStats.queueLength < 2 && !bStats.busy && globalThinkTimer <= 0) {
      globalThinkTimer = 2.6;
      const d = dwarves[nextRoundRobin % dwarves.length];
      nextRoundRobin += 1;
      void requestBrainDecision(d);
    }

    banterTimer -= dtS;
    if (bStats.status === 'ready' && !bStats.busy && bStats.queueLength === 0 && banterTimer <= 0) {
      banterTimer = 26.0;
      const ia = Math.floor(Math.random() * dwarves.length);
      const ib = (ia + 1 + Math.floor(Math.random() * (dwarves.length - 1))) % dwarves.length;
      if (Math.hypot(dwarves[ia].pos[0] - dwarves[ib].pos[0], dwarves[ia].pos[2] - dwarves[ib].pos[2]) < 6.0) {
        void triggerDwarfConversation(ia, ib, 'smelter heat and mine safety', true);
      }
    }

    for (const d of dwarves) {
      d.energy = Math.max(15, d.energy - dtS * 0.25);
      d.thirst = Math.max(15, d.thirst - dtS * 0.30);
      if (d.thirst < 35 || d.energy < 35) d.mood = Math.max(20, d.mood - dtS * 0.08);
      d.animPhase += dtS * 5.2;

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
          world.addLooseItem(tx + 0.5, ty, tz + 0.5, key, ['Fe2O3', 'Cu', 'Au', 'Ti', 'Ag'].includes(key) ? 'ore' : 'stone');
          fortressPhysics.spawnRubble(tx, ty, tz, key, 293.15, 7, 1.2);
          fortressPhysics.syncCell(tx, ty, tz);
          const stressRes = world.evaluateCaveInStress({ collapse: true });
          for (const f of stressRes.failed) {
            fortressPhysics.spawnRubble(f.x, f.y, f.z, f.matKey, f.tempK, 10, -2.0);
            fortressPhysics.syncCell(f.x, f.y, f.z);
          }
          if (stressRes.failed.length > 0) {
            alertHazard(`${d.name} excavation triggered a roof collapse (${stressRes.failed.length} blocks)!`);
          }
        }
        d.targetCell = null;
      } else if (d.currentAction === 'BUILD_PILLAR' && d.targetCell) {
        const [tx, ty, tz] = d.targetCell;
        for (let py = 10; py <= 12; py += 1) world.setVoxel(tx, py, tz, world.ids.iron, 293.15, { trackFluid: false });
        world.setDesig(tx, ty, tz, 0);
        fortressPhysics.syncFullOccupancy();
        world.evaluateCaveInStress({ collapse: false });
        onLog?.(`[BUILD] ${d.name} erected a load-bearing Fe pillar at (${tx},${tz}).`);
        d.targetCell = null;
      } else if (d.currentAction === 'SMELT') {
        fortressPhysics.stokeSmelter(Math.random() > 0.4 ? 'Fe' : 'Cu');
      } else if (d.currentAction === 'CRAFT') {
        const wsKind = d.role === 'Mason' ? 'mason' : (d.role === 'Woodcutter' ? 'carpenter' : 'forge');
        const forgeMat = (world.stockpiles?.ingotsFe || 0) > 0
          ? 'Fe'
          : ((world.stockpiles?.ingotsCu || 0) > 0
            ? 'Cu'
            : ((world.stockpiles?.ingotsAu || 0) > 0 ? 'Au' : 'Fe'));
        const wsMat = wsKind === 'mason' ? 'CaCO3' : (wsKind === 'carpenter' ? 'C10H14O5' : forgeMat);
        const crafted = fortressPhysics.craftAtWorkshop(wsKind, wsMat);
        if (crafted && wsKind === 'forge') {
          d.mood = Math.min(100, d.mood + 12);
          const armLabel = wsMat === 'Au' ? 'Gold' : (wsMat === 'Cu' ? 'Copper' : 'Steel');
          onLog?.(`[FORGE] ${d.name} forged a Masterwork ${armLabel} arm!`);
        }
      } else if (d.currentAction === 'BREW') {
        fortressPhysics.craftAtWorkshop('brewery', 'Cu');
      } else if (d.currentAction === 'PULL_LEVER') {
        fortressPhysics.toggleFloodgate();
      } else if (d.currentAction === 'DRINK') {
        if (world.stockpiles?.aleBarrels > 0) {
          world.addStockpile('aleBarrels', -1);
          d.thirst = Math.min(100, d.thirst + 35);
          d.mood = Math.min(100, d.mood + 10);
        } else {
          d.thirst = Math.min(100, d.thirst + 18);
        }
      } else if (d.currentAction === 'REST') {
        d.energy = Math.min(100, d.energy + 40);
      } else if (d.currentAction === 'HAUL') {
        if (!d.carrying && d.targetItem) {
          const idx = world.looseItems.indexOf(d.targetItem);
          if (idx >= 0) {
            const picked = d.targetItem;
            picked.reservedBy = null;
            d.carrying = picked.matKey;
            world.looseItems.splice(idx, 1);
          } else {
            releaseTargetItem(d);
          }
          d.targetItem = null;
          assignGoalForAction(d, 'HAUL');
          continue;
        } else if (d.carrying) {
          const spMap = { Fe2O3: 'oreFe', Cu: 'oreCu', Au: 'oreAu', C: 'coal', C10H14O5: 'wood' };
          world.addStockpile?.(spMap[d.carrying] || 'stone', 1);
          world.addLooseItem(world.stockpilePos[0] + (Math.random() - 0.5) * 1.6, 10, world.stockpilePos[2] + (Math.random() - 0.5) * 1.6, d.carrying, 'stored');
          d.carrying = null;
        }
      }
      assignGoalForAction(d, d.currentAction === 'MINE' ? 'MINE' : 'EXPLORE');
    }
  }

  return {
    dwarves,
    update,
    requestBrainDecision,
    triggerDwarfConversation,
    assignGoalForAction,
    alertHazard
  };
}
