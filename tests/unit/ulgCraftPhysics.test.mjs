import test from 'node:test';
import assert from 'node:assert/strict';
import { createVoxelCraftWorld } from '../../src/voxelcraft/voxelWorld.js';
import { buildChunkGeometry } from '../../src/voxelcraft/chunkMesher.js';
import { SOLID_VERTEX_FLOATS } from '../../src/shared/ulgPbrGpuRenderer.js';

test('VoxelCraft generates deterministic geological strata, water, trees, and magma', () => {
  const w1 = createVoxelCraftWorld({ seed: 4207 });
  const w2 = createVoxelCraftWorld({ seed: 4207 });
  assert.deepEqual(w1.matIds.subarray(0, 5000), w2.matIds.subarray(0, 5000));

  let waterCount = 0;
  let magmaCount = 0;
  let oreCount = 0;
  let woodCount = 0;
  for (let i = 0; i < w1.matIds.length; i += 1) {
    const m = w1.matIds[i];
    if (m === w1.ids.water) waterCount += 1;
    if (m === w1.ids.basalt && w1.tempsK[i] > 1500) magmaCount += 1;
    if (m === w1.ids.ironOre || m === w1.ids.cu || m === w1.ids.au) oreCount += 1;
    if (m === w1.ids.wood) woodCount += 1;
  }
  assert.ok(waterCount > 50, `expected water basin, got ${waterCount}`);
  assert.ok(magmaCount > 5, `expected molten magma, got ${magmaCount}`);
  assert.ok(oreCount > 50, `expected metal ore veins, got ${oreCount}`);
  assert.ok(woodCount > 50, `expected timber trees, got ${woodCount}`);
});

test('Chunk mesher emits valid opaque & translucent geometry matching SOLID_VERTEX_FLOATS', () => {
  const world = createVoxelCraftWorld({ seed: 4207 });
  const geo = buildChunkGeometry(world, 2, 2);
  assert.ok(geo.opaqueVerts.length > 0);
  assert.equal(geo.opaqueVerts.length % SOLID_VERTEX_FLOATS, 0);
  assert.equal(geo.opaqueIdx.length % 3, 0);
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

  // Place unsupported sand block in open air -> must fail immediately
  world.setVoxel(38, 36, 38, world.ids.sand, 293.15);
  const failed = world.evaluateStructuralCollapse(38, 36, 38, 5);
  assert.ok(failed.some((b) => b.x === 38 && b.y === 36 && b.z === 38 && b.matKey === 'SiO2'));
  assert.equal(world.getMat(38, 36, 38), 0, 'collapsed sand block should detach from static grid');
});
