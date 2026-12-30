import test from 'node:test';
import assert from 'node:assert/strict';
import {
  QUAKE_MATERIALS,
  VOXELCRAFT_MATERIALS,
  FORTRESS_MATERIALS,
  createGameMaterialBank,
  computeMaxCantileverSpanM,
  computeFractureToughnessScale,
  queryMaterialReactions,
  computeToolEfficiency,
  computeElectricalConductivityClass,
  resolveDynamicMaterial
} from '../../src/shared/ulgMaterialLibrary.js';
import { UNIFIED_MAT_ROW_FLOATS } from '@ulg/src/runtime/unified/unifiedAbi.js';
import { createFacetedShardGeometry } from '@ulg/src/visualization/ulgFacetedShardGeometry.js';
import { buildGgxPrefilteredLatlongMips } from '@ulg/src/visualization/nativeEnvironmentPrefilter.js';

test('createGameMaterialBank resolves real ULG Gate 1-2 values for all 3 game sets', () => {
  for (const [name, list] of [
    ['QUAKE', QUAKE_MATERIALS],
    ['VOXELCRAFT', VOXELCRAFT_MATERIALS],
    ['FORTRESS', FORTRESS_MATERIALS]
  ]) {
    const bank = createGameMaterialBank(list);
    assert.equal(bank.count, list.length, `${name} count`);
    assert.equal(bank.unifiedPacked.length, list.length * UNIFIED_MAT_ROW_FLOATS, `${name} stride`);
    for (const row of bank.rows) {
      assert.ok(Number.isFinite(row.rho0) && row.rho0 > 0, `${name}:${row.key} rho0=${row.rho0}`);
      assert.ok(Number.isFinite(row.kVol) && row.kVol > 0, `${name}:${row.key} kVol`);
      assert.ok(Number.isFinite(row.gShear) && row.gShear >= 0, `${name}:${row.key} gShear`);
      assert.ok(Number.isFinite(row.yieldSigma) && row.yieldSigma > 0, `${name}:${row.key} yieldSigma`);
      assert.ok(Number.isFinite(row.tMelt) && row.tMelt > 100, `${name}:${row.key} tMelt=${row.tMelt}`);
      assert.ok(Number.isFinite(row.cp) && row.cp > 50, `${name}:${row.key} cp`);
      assert.ok(row.albedoLinear.every((v) => Number.isFinite(v) && v >= 0 && v <= 1.5), `${name}:${row.key} albedo`);
      assert.ok(row.f0Rgb.every((v) => Number.isFinite(v) && v >= 0 && v <= 1.0), `${name}:${row.key} f0`);
      assert.ok(Number.isFinite(row.ior) && row.ior >= 1.0, `${name}:${row.key} ior`);
    }
  }
});

test('derived material invariants match physical expectations', () => {
  const bank = createGameMaterialBank(VOXELCRAFT_MATERIALS);
  const fe = bank.getMaterialInfo('Fe');
  const h2o = bank.getMaterialInfo('H2O');
  const granite = bank.getMaterialInfo('KAlSi3O8');
  const clay = bank.getMaterialInfo('Al2FeSi4O13');
  const sio2 = bank.getMaterialInfo('SiO2');
  const au = bank.getMaterialInfo('Au');

  assert.ok(fe.rho0 > 7000 && fe.rho0 < 8500, `Fe rho0=${fe.rho0}`);
  assert.ok(fe.tMelt > 1700 && fe.tMelt < 1900, `Fe tMelt=${fe.tMelt}`);
  assert.ok(h2o.tMelt > 265 && h2o.tMelt < 280, `H2O tMelt=${h2o.tMelt}`);
  assert.ok(Math.abs(h2o.ior - 1.333) < 0.05, `H2O ior=${h2o.ior}`);
  assert.ok(au.metallic > 0.8 && fe.metallic > 0.8, 'Au and Fe should be metallic');
  assert.ok(sio2.metallic < 0.2 && granite.metallic < 0.2, 'SiO2 and granite should be dielectric');

  // Cantilever span ordering from real ULG rho0/yieldSigma/Pugh
  assert.ok(
    computeMaxCantileverSpanM(fe) > computeMaxCantileverSpanM(granite),
    `Fe span (${computeMaxCantileverSpanM(fe)}) should exceed granite (${computeMaxCantileverSpanM(granite)})`
  );
  assert.ok(
    computeFractureToughnessScale(fe) > computeFractureToughnessScale(clay),
    `Fe toughness (${computeFractureToughnessScale(fe)}) should exceed clay (${computeFractureToughnessScale(clay)})`
  );
});

test('ULG2 chemistry queries, tool efficiency, electrical conductivity & visualization libs work', () => {
  const naH2o = queryMaterialReactions('Na', 'H2O');
  assert.ok(naH2o.length >= 1, 'Na + H2O should yield real reaction candidates');
  assert.ok(naH2o[0].equation.includes('NaOH'), `unexpected Na+H2O eq: ${naH2o[0].equation}`);
  assert.equal(naH2o[0].isExothermic, true);
  assert.ok(naH2o[0].gasProducts.includes('H2'));

  const thermite = queryMaterialReactions('Fe2O3', 'Al');
  assert.ok(Array.isArray(thermite));
  assert.ok(thermite.length >= 1, 'Fe2O3 + Al thermite candidate expected');

  const bank = createGameMaterialBank(VOXELCRAFT_MATERIALS);
  const wEff = computeToolEfficiency(bank.getMaterialInfo('W'), bank.getMaterialInfo('KAlSi3O8'));
  const feEff = computeToolEfficiency(bank.getMaterialInfo('Fe'), bank.getMaterialInfo('KAlSi3O8'));
  const cuEff = computeToolEfficiency(bank.getMaterialInfo('Cu'), bank.getMaterialInfo('KAlSi3O8'));
  const woodEff = computeToolEfficiency(bank.getMaterialInfo('C10H14O5'), bank.getMaterialInfo('KAlSi3O8'));
  assert.ok(wEff.speedMultiplier > feEff.speedMultiplier && feEff.speedMultiplier > woodEff.speedMultiplier,
    `expected W > Fe > wood tool speed, got W=${wEff.speedMultiplier} Fe=${feEff.speedMultiplier} wood=${woodEff.speedMultiplier}`);
  assert.ok(feEff.speedMultiplier >= cuEff.speedMultiplier, 'Fe >= Cu');

  assert.equal(computeElectricalConductivityClass(bank.getMaterialInfo('Cu')).kind, 'conductor');
  assert.equal(computeElectricalConductivityClass(bank.getMaterialInfo('Fe')).kind, 'conductor');
  assert.equal(computeElectricalConductivityClass(bank.getMaterialInfo('H2O')).kind, 'electrolyte');
  assert.equal(computeElectricalConductivityClass(bank.getMaterialInfo('SiO2')).kind, 'insulator');
  assert.ok(resolveDynamicMaterial('Ti')?.meltTempK > 1800, 'dynamic Ti lookup');

  const shard = createFacetedShardGeometry({ asymmetry: 0.36, seedOffset: 0.7 });
  assert.equal(shard.triangleCount, 20);
  assert.equal(shard.indices.length, 60);
  assert.equal(shard.vertices.length, 60 * 6);

  const px = new Uint8ClampedArray(16 * 8 * 4).fill(128);
  const mips = buildGgxPrefilteredLatlongMips({ pixels: px, width: 16, height: 8, mipLevelCount: 3, sampleCount: 8 });
  assert.equal(mips.length, 3);
  assert.equal(mips[0].width, 16);
  assert.equal(mips[2].width, 4);
});
