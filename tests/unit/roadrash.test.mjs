import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRoadTrack, sampleTrackAt, ROAD_TRACKS } from '../../src/roadrash/roadTrack.js';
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
});
