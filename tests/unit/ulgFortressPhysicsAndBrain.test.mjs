import test from 'node:test';
import assert from 'node:assert/strict';
import { createFortressWorld, DESIG_MINE } from '../../src/fortress/fortressWorld.js';
import { buildDwarfPrompt, parseDwarfDecision, ALLOWED_DWARF_ACTIONS } from '../../src/fortress/peercomputeDwarfBrain.js';

test('Fortress generates mountainside cutaway, hall, ore veins, aquifer, magma & timber', () => {
  const w = createFortressWorld({ seed: 9001 });
  let magma = 0, water = 0, ore = 0, coal = 0, wood = 0;
  for (let i = 0; i < w.matIds.length; i += 1) {
    const m = w.matIds[i];
    if (m === w.ids.basalt && w.tempsK[i] > 1500) magma += 1;
    if (m === w.ids.water) water += 1;
    if (m === w.ids.ironOre || m === w.ids.cu || m === w.ids.au) ore += 1;
    if (m === w.ids.coal) coal += 1;
    if (m === w.ids.wood) wood += 1;
  }
  assert.ok(magma > 50, `expected magma chamber, got ${magma}`);
  assert.ok(water > 50, `expected aquifer + river, got ${water}`);
  assert.ok(ore > 20, `expected ore veins, got ${ore}`);
  assert.ok(coal > 20, `expected coal seams, got ${coal}`);
  assert.ok(wood > 10, `expected timber trees, got ${wood}`);
  assert.ok(w.findDesignations(DESIG_MINE).length >= 3, 'starter mine designations');
});

test('3D A* pathfinder routes dwarves across starter fortress hall', () => {
  const w = createFortressWorld({ seed: 9001 });
  const path = w.findPath([15.5, 9, 15.5], [21, 9, 15]);
  assert.ok(path.length >= 2, `expected valid path, got len=${path.length}`);
});

test('PeerCompute dwarf prompt builder & strict JSON action parser handle model output', () => {
  const dwarf = {
    name: 'Urist Stonebreaker',
    role: 'Miner',
    traits: 'brave, loves iron',
    pos: [15, 9, 15],
    energy: 85,
    thirst: 78,
    mood: 82,
    carrying: null
  };
  const perception = {
    localTempK: 295,
    maxStressNearby: 0.78,
    mineCount: 5,
    pillarCount: 0,
    chopCount: 2,
    nearestOre: 'Fe2O3@(22,9,15)',
    looseItemsCount: 3,
    smelterReady: true,
    hazards: ['roof_stress'],
    recentEvent: 'Roof creaking!'
  };
  const { system, user } = buildDwarfPrompt({ dwarf, perception, overseerMessage: 'Check ceiling safety' });
  assert.ok(system.includes('Urist Stonebreaker'));
  assert.ok(user.includes('DANGER_CAVE_IN!'));
  assert.ok(user.includes('Check ceiling safety'));

  const ok = parseDwarfDecision('{"action":"BUILD_PILLAR","thought":"Ceiling looks risky!","speech":"Grab iron beams!"}');
  assert.equal(ok.validJson, true);
  assert.equal(ok.action, 'BUILD_PILLAR');
  assert.equal(ok.speech, 'Grab iron beams!');

  const noisy = parseDwarfDecision('Hmm I think we should SMELT the iron ore now.');
  assert.equal(noisy.action, 'SMELT');
  assert.ok(ALLOWED_DWARF_ACTIONS.includes(noisy.action));
});
