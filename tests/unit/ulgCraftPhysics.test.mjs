import test from 'node:test';
import assert from 'node:assert/strict';
import { createVoxelCraftWorld } from '../../src/voxelcraft/voxelWorld.js';
import { buildChunkGeometry } from '../../src/voxelcraft/chunkMesher.js';
import { createCraftInventory, buildSmeltingRecipes } from '../../src/voxelcraft/craftMetallurgy.js';
import { SOLID_VERTEX_FLOATS } from '../../src/shared/ulgPbrGpuRenderer.js';

test('VoxelCraft generates deterministic multi-biome geology, caves, water, glass furnace, ores & magma', () => {
  const w1 = createVoxelCraftWorld({ seed: 4207 });
  const w2 = createVoxelCraftWorld({ seed: 4207 });
  assert.deepEqual(w1.matIds.subarray(0, 6000), w2.matIds.subarray(0, 6000));

  const biomes = new Set();
  for (let z = 4; z < 96; z += 12) {
    for (let x = 4; x < 96; x += 12) {
      biomes.add(w1.getBiomeAt(x, z).id);
    }
  }
  assert.ok(biomes.size >= 3, `expected >= 3 biomes, got ${[...biomes].join(', ')}`);

  let waterCount = 0;
  let magmaCount = 0;
  let oreCount = 0;
  let woodCount = 0;
  let glassCount = 0;
  for (let i = 0; i < w1.matIds.length; i += 1) {
    const m = w1.matIds[i];
    if (m === w1.ids.water) waterCount += 1;
    if (m === w1.ids.basalt && w1.tempsK[i] > 1500) magmaCount += 1;
    if (m === w1.ids.ironOre || m === w1.ids.cu || m === w1.ids.ti || m === w1.ids.zn || m === w1.ids.ag) oreCount += 1;
    if (m === w1.ids.wood) woodCount += 1;
    if ((w1.flags[i] & 1) !== 0) glassCount += 1;
  }
  assert.ok(waterCount > 100, `expected water basin, got ${waterCount}`);
  assert.ok(magmaCount > 10, `expected molten magma, got ${magmaCount}`);
  assert.ok(oreCount > 100, `expected rich metal ore veins, got ${oreCount}`);
  assert.ok(woodCount > 50, `expected timber trees, got ${woodCount}`);
  assert.ok(glassCount >= 2, `expected vitrified furnace window glass, got ${glassCount}`);
});

test('Chunk mesher emits valid opaque & translucent geometry for water and vitrified glass', () => {
  const world = createVoxelCraftWorld({ seed: 4207 });
  const geo = buildChunkGeometry(world, 3, 3); // Contains furnace vitrified glass window + lake
  assert.ok(geo.opaqueVerts.length > 0);
  assert.equal(geo.opaqueVerts.length % SOLID_VERTEX_FLOATS, 0);
  assert.equal(geo.opaqueIdx.length % 3, 0);
  assert.ok(geo.transVerts.length > 0, 'expected translucent glass/water triangles');
  assert.equal(geo.transVerts.length % SOLID_VERTEX_FLOATS, 0);
  assert.equal(geo.transIdx.length % 3, 0);
});

test('Structural cantilever collapse drops unsupported sand immediately and respects ULG Fe > granite > sand', () => {
  const world = createVoxelCraftWorld({ seed: 4207 });
  const sandSpan = world.maxSpanByVoxelId[world.ids.sand];
  const graniteSpan = world.maxSpanByVoxelId[world.ids.granite];
  const ironSpan = world.maxSpanByVoxelId[world.ids.iron];
  assert.ok(ironSpan > graniteSpan, `ironSpan=${ironSpan} should exceed graniteSpan=${graniteSpan}`);
  assert.ok(sandSpan > 0);

  world.setVoxel(46, 44, 46, world.ids.sand, 293.15);
  const failed = world.evaluateStructuralCollapse(46, 44, 46, 5);
  assert.ok(failed.some((b) => b.x === 46 && b.y === 44 && b.z === 46 && b.matKey === 'SiO2'));
  assert.equal(world.getMat(46, 44, 46), 0, 'collapsed sand block should detach from static grid');
});

test('craftMetallurgy enforces ULG2 tool ordering, smelting recipes & live reaction discovery', () => {
  const world = createVoxelCraftWorld({ seed: 4207 });
  const recipes = buildSmeltingRecipes();
  const thermite = recipes.find((r) => r.id === 'thermite_charge');
  assert.ok(thermite, 'thermite recipe missing');
  assert.match(thermite.equation, /Al.*Fe2O3/i);
  assert.ok(thermite.enthalpyJKg > 1e6, `expected real thermite enthalpy, got ${thermite.enthalpyJKg}`);
  assert.equal(thermite.isExothermic, true);

  const inv = createCraftInventory(world.bank);
  const woodMine = inv.evaluateMining('KAlSi3O8');
  const ironCraft = inv.craftPickaxe('Fe');
  assert.equal(ironCraft.ok, true);
  const ironMine = inv.evaluateMining('KAlSi3O8');
  assert.ok(ironMine.speedMultiplier >= woodMine.speedMultiplier, 'Fe pickaxe should be at least as fast as Cu');

  const feBefore = inv.getCount('Fe');
  const smeltRes = inv.smelt('smelt_iron');
  assert.equal(smeltRes.ok, true);
  assert.equal(inv.getCount('Fe'), feBefore + 2);

  const glassBefore = inv.getCount('SiO2_glass');
  assert.equal(inv.smelt('smelt_glass').ok, true);
  assert.equal(inv.getCount('SiO2_glass'), glassBefore + 2);
});

test('Cellular fluid flow moves H2O downward and quenches molten magma on contact', () => {
  const world = createVoxelCraftWorld({ seed: 4207 });
  // Empty column in sky with water suspended above
  for (let y = 38; y <= 42; y += 1) world.setVoxel(20, y, 20, 0, 293.15);
  world.setVoxel(20, 41, 20, world.ids.water, 290.0);
  const events = [];
  const res1 = world.stepCellularFluidsAndHeat((ev) => events.push(ev), { maxUpdates: 120 });
  assert.ok(res1.flowEvents >= 1, `expected H2O downflow, got ${res1.flowEvents}`);
  assert.equal(world.getMat(20, 40, 20), world.ids.water);

  // Place molten basalt right next to water -> must quench to solid basalt < T_melt
  world.setVoxel(21, 40, 20, world.ids.basalt, 1720.0);
  const res2 = world.stepCellularFluidsAndHeat((ev) => events.push(ev), { maxUpdates: 120 });
  assert.ok(res2.quenchEvents >= 1 || events.some((e) => e.type === 'quench'), 'expected magma-water quench event');
  assert.ok(world.getTemp(21, 40, 20) < 1000, `expected quenched basalt temp < 1000 K, got ${world.getTemp(21, 40, 20)}`);
});

test('Granular sand falls under gravity while vitrified SiO2 glass stays suspended', () => {
  const world = createVoxelCraftWorld({ seed: 4207 });
  for (let y = 30; y <= 38; y += 1) {
    world.setVoxel(30, y, 30, 0, 293.15);
    world.setVoxel(32, y, 30, 0, 293.15);
  }
  world.setVoxel(30, 29, 30, world.ids.granite, 293.15);
  world.setVoxel(32, 29, 30, world.ids.granite, 293.15);
  world.setVoxel(30, 35, 30, world.ids.sand, 293.15, { vitrified: false });
  world.setVoxel(32, 35, 30, world.ids.sand, 293.15, { vitrified: true });

  const moved = world.stepGranularGravity(31, 35, 30, 3);
  assert.equal(moved, 1, 'only unvitrified sand should fall');
  assert.equal(world.getMat(30, 35, 30), 0);
  assert.equal(world.getMat(30, 30, 30), world.ids.sand, 'sand should land cleanly on granite floor');
  assert.equal(world.getMat(32, 35, 30), world.ids.sand, 'vitrified glass must remain suspended');
});
