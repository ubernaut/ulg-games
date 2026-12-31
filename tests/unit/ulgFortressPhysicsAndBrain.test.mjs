import test from 'node:test';
import assert from 'node:assert/strict';
import { createFortressWorld, DESIG_MINE, FW_X, FW_Y, FW_Z } from '../../src/fortress/fortressWorld.js';
import { createFortressDwarves } from '../../src/fortress/fortressDwarves.js';
import { createFortressPhysics } from '../../src/fortress/ulgFortressPhysics.js';
import {
  ALLOWED_DWARF_ACTIONS,
  buildDwarfPrompt,
  createPeerComputeDwarfBrain,
  parseDwarfDecision,
  sanitizeSpeechText
} from '../../src/fortress/peercomputeDwarfBrain.js';
import { normalizeWorldGoalPlan } from '@peercompute/agents/WorldGoalPlan.js';
import { RESIDENT_PROFILE_SCHEMA, normalizeResidentProfile } from '@peercompute/agents/ResidentProfile.js';

test('Fortress M4 generates 44x24x44 multi-Z world with workshops, stairwell, floodgate, aquifer & magma', () => {
  const w = createFortressWorld({ seed: 9001 });
  assert.deepEqual(w.worldDims, [44, 24, 44]);
  assert.equal(FW_X, 44);
  assert.equal(FW_Y, 24);
  assert.equal(FW_Z, 44);
  assert.equal(w.workshops.length, 6, 'expected 6 workshops');
  assert.equal(w.isStair(18, 10, 18), true);
  assert.equal(w.isStair(18, 6, 18), true);

  let magma = 0, water = 0, ore = 0, coal = 0, wood = 0;
  for (let i = 0; i < w.matIds.length; i += 1) {
    const m = w.matIds[i];
    if (m === w.ids.basalt && w.tempsK[i] > 1500) magma += 1;
    if (m === w.ids.water) water += 1;
    if (m === w.ids.ironOre || m === w.ids.cu || m === w.ids.au || m === w.ids.ti || m === w.ids.ag) ore += 1;
    if (m === w.ids.coal) coal += 1;
    if (m === w.ids.wood) wood += 1;
  }
  assert.ok(magma > 80, `expected deep magma chamber, got ${magma}`);
  assert.ok(water > 100, `expected aquifer + river, got ${water}`);
  assert.ok(ore > 40, `expected rich ore veins, got ${ore}`);
  assert.ok(coal > 30, `expected coal seams, got ${coal}`);
  assert.ok(wood > 10, `expected timber grove, got ${wood}`);
  assert.ok(w.findDesignations(DESIG_MINE).length >= 4, 'starter mine designations');
  assert.ok(w.stockpiles.oreFe >= 1 && w.stockpiles.aleBarrels >= 1);
  assert.equal(w.addStockpile('oreFe', -999), 0, 'addStockpile clamps at 0');
  assert.equal(w.addStockpile('ingotsFe', 3), 5, 'addStockpile increments cleanly');
});

test('3D A* pathfinder routes dwarves vertically across stairwell between Great Hall and Deep Mine', () => {
  const w = createFortressWorld({ seed: 9001 });
  const hallPath = w.findPath([20.5, 10, 19.5], [29, 10, 18]);
  assert.ok(hallPath.length >= 2, `expected valid hall path, got len=${hallPath.length}`);

  const stairPath = w.findPath([19.5, 10, 18.5], [22.5, 6, 18.5], 900);
  assert.ok(stairPath.length >= 4, `expected multi-Z stair path, got len=${stairPath.length}`);
  assert.ok(stairPath.some((p) => p[1] === 6), 'stair path must reach deep mine y=6');
});

test('Floodgate toggle opens aquifer sluice and stepFortressFluids flows H2O and quenches magma', () => {
  const w = createFortressWorld({ seed: 9001 });
  assert.equal(w.floodgateOpen, false);
  const opened = w.toggleFloodgate();
  assert.equal(opened, true);
  assert.equal(w.getMat(13, 10, 18), 0, 'sluice gate cell should open');

  const events = [];
  const res = w.stepFortressFluids((ev) => events.push(ev), { maxUpdates: 80 });
  assert.ok(res.flowEvents >= 1, `expected aquifer H2O flow after opening sluice, got ${res.flowEvents}`);

  // Direct magma-water contact quench
  w.setVoxel(30, 18, 30, w.ids.water, 290.0);
  w.setVoxel(31, 18, 30, w.ids.basalt, 1740.0);
  const qRes = w.stepFortressFluids((ev) => events.push(ev), { maxUpdates: 80 });
  assert.ok(qRes.quenchEvents >= 1 || events.some((e) => e.type === 'quench'), 'expected magma-water quench');
});

test('PeerCompute prompt builder, nested-JSON speech sanitizer, GoalPlan & ResidentProfile contracts pass', () => {
  const dwarf = {
    name: 'Urist Stonebreaker',
    role: 'Miner',
    traits: 'brave, loves iron',
    pos: [20, 10, 19],
    energy: 85,
    thirst: 78,
    mood: 82,
    carrying: 'Fe2O3'
  };
  const perception = {
    localTempK: 295,
    maxStressNearby: 0.78,
    mineCount: 5,
    pillarCount: 0,
    chopCount: 2,
    stairCount: 0,
    nearestOre: 'Fe2O3@(30,10,18)',
    looseItemsCount: 4,
    smelterReady: true,
    stockpiles: { oreFe: 4, ingotsFe: 2, aleBarrels: 4, forgedArms: 1, coal: 6, wood: 8 },
    hazards: ['roof_stress'],
    recentEvent: 'Roof creaking!'
  };
  const { system, user } = buildDwarfPrompt({
    dwarf,
    perception,
    overseerMessage: 'Check ceiling safety',
    memories: [{ outcome: 'BUILD_PILLAR', text: 'Braced the north hall.' }],
    activeGoalText: 'Brace north roof'
  });
  assert.ok(system.includes('Urist Stonebreaker'));
  assert.ok(user.includes('DANGER_CAVE_IN!'));
  assert.ok(user.includes('ActiveGoal: Brace north roof'));
  assert.ok(user.includes('Stockpiles: oreFe=4'));
  assert.ok(user.includes('Braced the north hall.'));

  const nestedLeak = '{"action":"REST","thought":"tired","speech":"{\\"action\\":\\"REST\\",\\"thought\\":\\"loop\\",\\"speech\\":\\"Taking a breather by the anvil!\\"}"}';
  const cleaned = parseDwarfDecision(nestedLeak);
  assert.equal(cleaned.validJson, true);
  assert.equal(cleaned.action, 'REST');
  assert.ok(!cleaned.speech.includes('{'), `speech leaked JSON: ${cleaned.speech}`);
  assert.ok(cleaned.speech.includes('Taking a breather'), `unexpected speech: ${cleaned.speech}`);
  assert.equal(sanitizeSpeechText('{"action":"MINE","thought":"dig"}').includes('{'), false);
  assert.ok(ALLOWED_DWARF_ACTIONS.includes('TALK'));
  assert.ok(ALLOWED_DWARF_ACTIONS.includes('CRAFT'));

  const plan = normalizeWorldGoalPlan({
    version: 1,
    milestones: [
      { label: 'Go to smelter', type: 'move-to', position: [21, 10, 15] },
      { label: 'Complete task', type: 'stop' }
    ]
  });
  assert.equal(plan.milestones.length, 2);

  const profile = normalizeResidentProfile({
    schema: RESIDENT_PROFILE_SCHEMA,
    sourceAgentId: '00000000-0000-4000-8000-000000000001',
    name: dwarf.name,
    instructions: dwarf.traits,
    goals: ['Mine iron safely'],
    appearancePrompt: 'Miner dwarf wearing iron tunic',
    color: '#94a3b8'
  }, { worldId: 'ulg-fortress-m4' });
  assert.equal(profile.name, 'Urist Stonebreaker');
});

test('Fortress Loop 5: lateral water spread conserves volume away from aquifer intake', () => {
  const w = createFortressWorld({ seed: 9001 });
  // Clear an isolated flat pocket far from aquifer intake (34, 12, 20)
  for (let x = 2; x <= 6; x += 1) {
    for (let z = 2; z <= 6; z += 1) {
      w.setVoxel(x, 19, z, w.ids.granite, 293.15);
      w.setVoxel(x, 20, z, 0, 293.15);
    }
  }
  w.setVoxel(4, 20, 4, w.ids.water, 288.0);
  const countPocketWater = () => {
    let n = 0;
    for (let x = 2; x <= 6; x += 1) {
      for (let z = 2; z <= 6; z += 1) {
        if (w.getMat(x, 20, z) === w.ids.water) n += 1;
      }
    }
    return n;
  };
  const before = countPocketWater();
  w.stepFortressFluids(null, { maxUpdates: 200 });
  const after = countPocketWater();
  assert.equal(before, 1);
  assert.ok(after <= before, `water duplicated laterally in pocket: before=${before}, after=${after}`);
});

test('Fortress Loop 6: floodgate sustains real aquifer intake (12,10,18) and never duplicates at (34,12,20)', () => {
  const w = createFortressWorld({ seed: 9001 });
  w.toggleFloodgate();
  assert.equal(w.floodgateOpen, true);
  // Clear an isolated flat pocket including bogus old coord (34,12,20)
  for (let x = 32; x <= 36; x += 1) {
    for (let z = 18; z <= 22; z += 1) {
      w.setVoxel(x, 11, z, w.ids.granite, 293.15);
      w.setVoxel(x, 12, z, 0, 293.15);
    }
  }
  w.setVoxel(34, 12, 20, w.ids.water, 288.0);
  const countBogusPocket = () => {
    let n = 0;
    for (let x = 32; x <= 36; x += 1) {
      for (let z = 18; z <= 22; z += 1) {
        if (w.getMat(x, 12, z) === w.ids.water) n += 1;
      }
    }
    return n;
  };
  w.stepFortressFluids(null, { maxUpdates: 250 });
  assert.equal(w.getMat(12, 10, 18), w.ids.water, 'real aquifer intake (12,10,18) must stay replenished when floodgate is open');
  assert.equal(countBogusPocket(), 1, 'bogus (34,12,20) pocket must conserve volume and never fabricate water');
});

test('Fortress Loop 8: downward aquifer guard, stored item cap <= 32 & HAUL reservation', () => {
  const w = createFortressWorld({ seed: 9001 });
  w.toggleFloodgate();
  // Mine cell directly beneath real aquifer intake (12,10,18) -> intake must remain replenished
  w.setVoxel(12, 9, 18, 0, 293.15);
  w.stepFortressFluids(null, { maxUpdates: 120 });
  assert.equal(w.getMat(12, 10, 18), w.ids.water, 'aquifer intake (12,10,18) must stay filled on downward drain');

  // Cap 'stored' loose items at 32
  for (let i = 0; i < 45; i += 1) w.addLooseItem(20, 10, 20, 'Fe2O3', 'stored');
  const storedCount = w.looseItems.filter((it) => it.kind === 'stored').length;
  assert.ok(storedCount <= 32, `stored looseItems exceeded cap: ${storedCount}`);

  // HAUL reservation prevents two dwarves from claiming the same loose item
  w.looseItems.length = 0;
  w.addLooseItem(21, 10, 20, 'Fe2O3', 'ore');
  const noopPhys = { syncCell: () => {}, syncFullOccupancy: () => {}, spawnRubble: () => {}, stokeSmelter: () => false, craftAtWorkshop: () => false, toggleFloodgate: () => false, getStats: () => ({ recentEvents: [] }) };
  const noopBrain = { enqueueRequest: () => Promise.resolve(null), assignGoalPlan: () => {}, recordMemory: () => {}, runConversation: () => Promise.resolve(null) };
  const colony = createFortressDwarves(w, noopPhys, noopBrain);
  colony.assignGoalForAction(colony.dwarves[0], 'HAUL');
  colony.assignGoalForAction(colony.dwarves[1], 'HAUL');
  assert.ok(colony.dwarves[0].targetItem !== null, 'first dwarf reserves ore item');
  assert.equal(colony.dwarves[1].targetItem, null, 'second dwarf must not claim reserved ore item');
});

test('Fortress Loop 9: magma intake never duplicates, item cap <=96, smelter/workshop gates, unreachable HAUL & post-dispose brain', async () => {
  const w = createFortressWorld({ seed: 9001 });
  w.toggleFloodgate();
  // Clear water neighbors around (12,10,18) so magma isn't quenched before hitting the intake drain guard
  for (const [dx, dy, dz] of [[-1, 0, 0], [1, 0, 0], [0, 0, -1], [0, 0, 1], [0, 1, 0], [0, -1, 0]]) {
    w.setVoxel(12 + dx, 10 + dy, 18 + dz, 0, 293.15);
  }
  w.setVoxel(12, 10, 18, w.ids.basalt, 1740.0);
  w.stepFortressFluids(null, { maxUpdates: 80 });
  assert.notEqual(w.getMat(12, 10, 18), w.ids.basalt, 'molten magma at aquifer intake must drain instead of duplicating');
  assert.equal(w.getMat(12, 9, 18), w.ids.basalt, 'molten magma should move down into (12,9,18)');

  // Non-stored looseItems cap at <= 96
  w.looseItems.length = 0;
  for (let i = 0; i < 120; i += 1) w.addLooseItem(20, 10, 20, 'Fe2O3', 'ore');
  assert.ok(w.looseItems.length <= 96, `looseItems exceeded cap 96: ${w.looseItems.length}`);

  // Smelter & workshop gates
  const noopShared = {
    uploadSolidOccupancy: () => {},
    updateSolidCell: () => {},
    spawnMpmCluster: () => {},
    injectBlastAndThermal: () => {},
    step: () => {},
    getTelemetry: () => ({}),
    dispose: () => {}
  };
  const fp = createFortressPhysics(null, w, { physicsOverride: noopShared });
  const coalBefore = w.stockpiles.coal;
  assert.equal(fp.stokeSmelter('Ti'), false, 'unknown ore key must be rejected without burning coal');
  assert.equal(w.stockpiles.coal, coalBefore);
  assert.equal(fp.stokeSmelter('Au'), true, 'gold ore smelts cleanly');
  assert.equal(w.stockpiles.ingotsAu, 1, 'smelting Au increments ingotsAu stockpile');
  assert.equal(fp.craftAtWorkshop('forge', 'Au'), true, 'forge consumes ingotsAu for gold masterwork');
  assert.equal(w.stockpiles.ingotsAu, 0, 'forging Au decrements ingotsAu');
  assert.equal(fp.craftAtWorkshop('forge', 'Au'), false, 'forge rejects Au craft when ingotsAu is empty');
  assert.equal(fp.craftAtWorkshop('nonexistent', 'Fe'), false, 'unknown workshop kind must return false');

  const promptCheck = buildDwarfPrompt({
    dwarf: { name: 'Urist', role: 'Miner', traits: 'brave', pos: [20, 10, 20], energy: 90, thirst: 90, mood: 90 },
    perception: { localTempK: 295, maxStressNearby: 0.1, mineCount: 0, pillarCount: 0, chopCount: 0, hazards: [], stockpiles: { oreFe: 2, ingotsFe: 1, ingotsCu: 3, ingotsAu: 2, aleBarrels: 1, forgedArms: 1, coal: 4, wood: 5 } }
  });
  assert.ok(promptCheck.user.includes('ingotsCu=3') && promptCheck.user.includes('ingotsAu=2'), 'prompt includes Cu and Au ingot stockpiles');

  // Unreachable HAUL item must not be permanently reserved
  w.looseItems.length = 0;
  w.addLooseItem(1, 22, 1, 'Fe2O3', 'ore');
  w.setVoxel(1, 22, 1, w.ids.granite, 293.15);
  const colony = createFortressDwarves(w, fp, { enqueueRequest: () => Promise.resolve(null), assignGoalPlan: () => {}, runConversation: () => Promise.resolve(null) });
  const origFindPath = w.findPath;
  w.findPath = () => [];
  colony.assignGoalForAction(colony.dwarves[0], 'HAUL');
  w.findPath = origFindPath;
  assert.equal(w.looseItems[0].reservedBy || null, null, 'unreachable item must not stay reserved');

  // Brain post-dispose calls resolve null immediately instead of hanging
  const brain = createPeerComputeDwarfBrain();
  await brain.dispose();
  assert.equal(await brain.enqueueRequest({ dwarf: colony.dwarves[0], perception: {} }), null);
  assert.equal(await brain.runConversation({ speaker: colony.dwarves[0], listener: colony.dwarves[1], topic: 'test' }), null);
});
