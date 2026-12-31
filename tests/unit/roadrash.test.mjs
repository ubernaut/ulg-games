import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PACIFIC_OCEAN_Y,
  PACIFIC_RIGHT_BLUFF_M,
  ROAD_TRACK_ORDER,
  ROAD_TRACKS,
  buildRoadTrack,
  sampleTrackAt
} from '../../src/roadrash/roadTrack.js';
import {
  getRoadRashMaterialBank,
  createRoadRashSimulation
} from '../../src/roadrash/roadPhysics.js';

test('ULG-Rash builds 3 deterministic spline highways with puddles reducing traction', () => {
  for (const id of Object.keys(ROAD_TRACKS)) {
    const tr = buildRoadTrack(id);
    assert.ok(tr.samples.length > 500, `${id} has dense samples`);
    assert.ok(tr.puddles.length >= 5, `${id} has wet H2O puddles`);
    assert.ok(tr.props.length >= 20, `${id} has roadside fences/barriers`);
    const dry = sampleTrackAt(tr, 80, 0);
    assert.equal(dry.surfaceMatKey, 'FeMgSiO4');
    assert.ok(dry.frictionCoeff > 0.85);
    const offRoad = sampleTrackAt(tr, 80, 9.0);
    assert.equal(offRoad.surfaceMatKey, 'SiO2');
    assert.ok(offRoad.frictionCoeff < dry.frictionCoeff);
    const p = tr.puddles[0];
    const wet = sampleTrackAt(tr, (p.sStart + p.sEnd) * 0.5, p.laneOffset);
    assert.equal(wet.surfaceMatKey, 'H2O');
    assert.ok(wet.frictionCoeff < dry.frictionCoeff);
  }
});

test('ULG-Rash Gate 1-2 material bank satisfies steel/rubber/fuel invariants', () => {
  const bank = getRoadRashMaterialBank();
  const fe = bank.getMaterialInfo('Fe');
  const wood = bank.getMaterialInfo('C10H14O5');
  const h2o = bank.getMaterialInfo('H2O');
  assert.ok(fe.rho0 > wood.rho0);
  assert.ok(fe.yieldSigma > wood.yieldSigma);
  assert.ok(fe.metallic > 0.7);
  assert.ok(h2o.ior > 1.25 && h2o.ior < 1.45);
});

test('ULG-Rash simulates acceleration, nitro thrust, combat weapon steal, wipeouts & upgrades', () => {
  const tr = buildRoadTrack('pacific');
  const events = [];
  const sim = createRoadRashSimulation(tr, { onEvent: (e) => events.push(e) });

  for (let i = 0; i < 60; i += 1) {
    sim.step(1 / 60, { throttle: 1, nitro: true });
  }
  assert.ok(sim.player.speedMs > 20, 'Player bike accelerates briskly with nitro');
  assert.ok(sim.player.nitro < 100, 'Nitro consumes C8H18 reserve');

  // Position rival Natasha (holds chain) directly beside player mid-swing -> steal weapon!
  const rival = sim.rivals[1];
  rival.s = sim.player.s;
  rival.lateral = sim.player.lateral + 1.4;
  rival.wipeoutTimer = 0;
  rival.attackTimer = 0.25;
  const hit = sim.triggerAttack();
  assert.equal(hit.hit, true);
  assert.equal(sim.player.weapon, 'chain', 'Counter-striking armed rival steals their weapon');

  // Kick shoves rival laterally
  const prevLatVel = rival.lateralVel;
  const kick = sim.triggerKick();
  assert.equal(kick.hit, true);
  assert.ok(rival.lateralVel > prevLatVel, 'Kick applies strong lateral impulse');

  // High-speed wipeout emits crash event & decrements bike HP
  const hpBefore = sim.player.bikeHp;
  sim.triggerCrashDemo();
  assert.ok(sim.player.wipeoutTimer > 0);
  assert.ok(sim.player.bikeHp < hpBefore);
  assert.ok(events.some((e) => e.kind === 'car_crash'));

  // Garage upgrade spends cash
  sim.player.cash = 600;
  const up = sim.buyUpgrade('exhaust');
  assert.equal(up.ok, true);
  assert.ok(sim.player.topSpeedMs > 80);

  // Track progression order covers all 3 highways
  assert.deepEqual(ROAD_TRACK_ORDER, ['pacific', 'sierra', 'redwood']);

  // Rival lane-splitting steers around an oncoming car dead ahead
  const rSplit = sim.rivals[2];
  const carBlock = sim.traffic[0];
  rSplit.wipeoutTimer = 0;
  rSplit.s = 300;
  rSplit.lateral = 0.0;
  rSplit.lateralVel = 0;
  rSplit.targetLane = 0.0;
  rSplit.laneTimer = 10;
  carBlock.wreckTimer = 0;
  carBlock.s = 320;
  carBlock.lateral = 0.0;
  carBlock.speedMs = 0;
  for (let i = 0; i < 30; i += 1) sim.step(1 / 60, {});
  assert.ok(Math.abs(rSplit.lateral) > 0.35, `Expected rival to lane-split away from car, got lat=${rSplit.lateral}`);

  // Crossing finish line emits finish event & awards cash prize
  sim.player.wipeoutTimer = 0;
  sim.player.busted = false;
  sim.player.finished = false;
  sim.player.s = tr.lengthM - 7;
  sim.player.speedMs = 45;
  const cashBefore = sim.player.cash;
  sim.step(0.1, { throttle: 1 });
  assert.equal(sim.player.finished, true);
  assert.ok(sim.player.lastPrizeCash > 0);
  assert.ok(sim.player.cash > cashBefore);
  assert.ok(events.some((e) => e.kind === 'finish'));
});

test('ULG-Rash Loop 6: staggered pack start, upgrade persistence, wrecked lock, air gravity & traffic wrap', () => {
  const tr = buildRoadTrack('pacific');
  const sim = createRoadRashSimulation(tr);
  assert.equal(sim.getPosition(), 8, 'Player should start mid-pack (P8/12)');

  // Upgrade persistence via applyUpgrades()
  sim.player.ownedUpgrades.add('frame');
  sim.player.ownedUpgrades.add('exhaust');
  sim.player.ownedUpgrades.add('nitro');
  sim.applyUpgrades();
  assert.equal(sim.player.maxBikeHp, 135);
  assert.equal(sim.player.topSpeedMs, 82.5);
  assert.equal(sim.player.maxNitro, 140);
  sim.player.bikeHp = 135;
  sim.triggerCrashDemo();
  assert.equal(sim.player.bikeHp, 122, 'Reinforced frame reduces wipeout damage from 18 to 13');

  // Mid-air wipeout falls back to road via gravity
  sim.player.yAir = 4.0;
  sim.player.vyAir = 1.0;
  for (let i = 0; i < 40; i += 1) sim.step(0.05, {});
  assert.equal(sim.player.yAir, 0, 'Airborne wipeout must descend to yAir=0');

  // Totaled bike triggers wrecked state (no silent 50% auto-repair) and locks combat
  sim.player.cash = 300;
  sim.player.bikeHp = 10;
  sim.player.wipeoutTimer = 0;
  sim.triggerCrashDemo();
  sim.player.wipeoutTimer = 0.02;
  sim.step(0.05, {});
  assert.equal(sim.player.wrecked, true);
  assert.equal(sim.player.bikeHp, 0, 'Wrecked bike must not silently refill to 50%');
  assert.equal(sim.player.cash, 180, 'Tow fee of $120 deducted once');
  assert.equal(sim.triggerAttack().hit, false, 'Wrecked rider cannot punch');
  assert.equal(sim.triggerKick().hit, false, 'Wrecked rider cannot kick');

  // Finished race locks combat
  const simFin = createRoadRashSimulation(tr);
  simFin.player.finished = true;
  assert.equal(simFin.triggerAttack().hit, false);
  assert.equal(simFin.triggerKick().hit, false);

  // Traffic wrap stays >= 120m away from player
  const simWrap = createRoadRashSimulation(tr);
  simWrap.player.s = 95;
  simWrap.traffic[0].s = tr.lengthM - 25;
  simWrap.traffic[0].speedMs = 20;
  simWrap.step(0.05, {});
  assert.ok(Math.abs(simWrap.traffic[0].s - simWrap.player.s) >= 120, `wrapped car spawned too close: ${simWrap.traffic[0].s}`);
});

test('ULG-Rash Loop 7: finish-order tie-break, wipeout finish win, s=249 wrap, wrecked buy guard & cop cap', () => {
  const tr = buildRoadTrack('pacific');

  // 11 rivals reach finish ahead of player -> player finishes P12, NOT P1!
  const simTie = createRoadRashSimulation(tr);
  for (const r of simTie.rivals) {
    r.s = tr.lengthM - 5;
    r.speedMs = 40;
    r.wipeoutTimer = 0;
  }
  simTie.player.s = tr.lengthM - 120;
  simTie.player.speedMs = 40;
  simTie.step(0.05, { throttle: 1 });
  simTie.player.s = tr.lengthM - 5;
  simTie.step(0.05, { throttle: 1 });
  assert.equal(simTie.player.finished, true);
  assert.equal(simTie.player.finishPosition, 12, 'All 11 rivals finished first so player must be P12');

  // Wipeout across finish line awards win instead of cop bust
  const simSlide = createRoadRashSimulation(tr);
  simSlide.player.s = tr.lengthM - 3;
  simSlide.player.wipeoutTimer = 0.01;
  simSlide.cop.s = simSlide.player.s;
  simSlide.step(0.05, {});
  assert.equal(simSlide.player.finished, true);
  assert.equal(simSlide.player.busted, false);

  // s=249 traffic wrap keeps >= 220 m clearance
  const simW = createRoadRashSimulation(tr);
  simW.player.s = 249;
  simW.traffic[0].s = tr.lengthM - 10;
  simW.traffic[0].speedMs = 20;
  simW.step(0.05, {});
  assert.ok(Math.abs(simW.traffic[0].s - simW.player.s) >= 220, `s=249 wrap spawned too close: ${simW.traffic[0].s}`);

  // buyUpgrade rejected when wrecked
  const simBuy = createRoadRashSimulation(tr);
  simBuy.player.cash = 1000;
  simBuy.player.wrecked = true;
  assert.equal(simBuy.buyUpgrade('frame').ok, false);

  // Cop pursuit capped at <= 60 m/s
  const simCop = createRoadRashSimulation(tr);
  simCop.player.s = 500;
  simCop.player.speedMs = 80;
  simCop.cop.s = 100;
  for (let i = 0; i < 60; i += 1) simCop.step(0.05, { throttle: 1 });
  assert.ok(simCop.cop.speedMs <= 60.5, `cop exceeded fair cap: ${simCop.cop.speedMs}`);
});

test('ULG-Rash Loop 9: immediate wipeout finish priority & airborne rival attack immunity', () => {
  const tr = buildRoadTrack('pacific');
  const sim = createRoadRashSimulation(tr);
  sim.player.s = tr.lengthM - 5;
  sim.player.speedMs = 30;
  sim.player.wipeoutTimer = 1.8; // still mid-wipeout!
  sim.step(0.05, {});
  assert.equal(sim.player.finished, true, 'crossing finish line while wiping out must award finish immediately');

  // Airborne rider ignores rival melee attacks
  const simAir = createRoadRashSimulation(tr);
  const r = simAir.rivals[0];
  r.s = simAir.player.s;
  r.lateral = simAir.player.lateral + 1.0;
  r.attackCooldown = 0;
  r.wipeoutTimer = 0;
  simAir.player.yAir = 2.2;
  const stamBefore = simAir.player.stamina;
  simAir.step(0.05, {});
  assert.equal(simAir.player.stamina, stamBefore, 'airborne player must be immune to ground rival melee swings');
});

test('ULG-Rash Loop 10: Pacific elevation clears ocean plane with zero curve self-intersection & finish clears wipeoutTimer', () => {
  const tr = buildRoadTrack('pacific');
  let minY = Infinity;
  let maxAbsK = 0;
  for (const s of tr.samples) {
    if (s.y < minY) minY = s.y;
    if (Math.abs(s.curvature) > maxAbsK) maxAbsK = Math.abs(s.curvature);
  }
  assert.ok(minY >= 2.0, `Pacific minY=${minY} should remain comfortably elevated`);
  assert.ok(minY - PACIFIC_OCEAN_Y >= 3.5, `Pacific clearance above ocean too small: ${minY - PACIFIC_OCEAN_Y}`);
  const minTurnRadius = 1 / maxAbsK;
  assert.ok(minTurnRadius > PACIFIC_RIGHT_BLUFF_M, `minTurnRadius=${minTurnRadius} must exceed bluff skirt ${PACIFIC_RIGHT_BLUFF_M}`);

  const sim = createRoadRashSimulation(tr);
  sim.player.s = tr.lengthM - 5;
  sim.player.speedMs = 30;
  sim.player.wipeoutTimer = 1.8;
  sim.player.rollRad = 0.9;
  sim.step(0.05, {});
  assert.equal(sim.player.finished, true);
  assert.equal(sim.player.wipeoutTimer, 0, 'finishing mid-wipeout must clear wipeoutTimer for cockpit camera & audio');
  assert.equal(sim.player.rollRad, 0, 'finishing mid-wipeout must level bike rollRad');
});
