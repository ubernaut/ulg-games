import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  getQuakeMaterialBank,
  getQuakeMaterialDestructionStats,
  quakeToUlgPos,
  resolveQuakeTextureMaterialKey,
  ulgToQuakePos
} from '../../src/quake/ulgQuakeMaterials.js';
import {
  createQuakeDestructionManager
} from '../../src/quake/ulgQuakeDestruction.js';

test('Quake BSP textures map deterministically to real ULG Gate 1-2 materials', () => {
  assert.equal(resolveQuakeTextureMaterialKey('*lava1'), 'FeMgSiO4');
  assert.equal(resolveQuakeTextureMaterialKey('*water2'), 'H2O');
  assert.equal(resolveQuakeTextureMaterialKey('*slime0'), 'Na');
  assert.equal(resolveQuakeTextureMaterialKey('metal1_1'), 'Fe');
  assert.equal(resolveQuakeTextureMaterialKey('cop1_1'), 'Cu');
  assert.equal(resolveQuakeTextureMaterialKey('woodflr1_2'), 'C10H14O5');
  assert.equal(resolveQuakeTextureMaterialKey('wbrick1_4'), 'Al2FeSi4O13');
  assert.equal(resolveQuakeTextureMaterialKey('window1_1'), 'SiO2');
  assert.equal(resolveQuakeTextureMaterialKey('city1_7'), 'Ca3SiO5');
  assert.equal(resolveQuakeTextureMaterialKey('goldkey'), 'Au');

  const bank = getQuakeMaterialBank();
  assert.ok(bank.count >= 16);
});

test('Quake <-> ULG coordinate transform round-trips cleanly', () => {
  const offset = [480, -320, 64];
  const qPt = [612.5, -180.25, 140.0];
  const uPt = quakeToUlgPos(qPt, offset);
  const back = ulgToQuakePos(uPt, offset);
  for (let i = 0; i < 3; i += 1) {
    assert.ok(Math.abs(back[i] - qPt[i]) < 1e-4, `axis ${i}: ${back[i]} vs ${qPt[i]}`);
  }
});

test('ULG material destruction toughness orders metals above brittle stone/glass', () => {
  const glass = getQuakeMaterialDestructionStats('window1_1');
  const wood = getQuakeMaterialDestructionStats('woodflr1_2');
  const brick = getQuakeMaterialDestructionStats('wbrick1_4');
  const granite = getQuakeMaterialDestructionStats('stone1_1');
  const steel = getQuakeMaterialDestructionStats('metal1_1');

  assert.equal(glass.destructible, true);
  assert.equal(getQuakeMaterialDestructionStats('*lava1').isLiquid, true);
  assert.equal(getQuakeMaterialDestructionStats('*water1').destructible, false);
  assert.equal(getQuakeMaterialDestructionStats('sky1').destructible, false);
  assert.ok(steel.toughnessJPerM3 > granite.toughnessJPerM3, `steel=${steel.toughnessJPerM3} granite=${granite.toughnessJPerM3}`);
  assert.ok(steel.toughnessJPerM3 > wood.toughnessJPerM3, `steel=${steel.toughnessJPerM3} wood=${wood.toughnessJPerM3}`);
  assert.ok(brick.toughnessJPerM3 > 0 && glass.toughnessJPerM3 > 0);
});

test('Quake destruction manager carves interior surfaces & opens collision cavities', () => {
  const mgr = createQuakeDestructionManager({ worldOriginOffsetQ: [0, 0, 0] });
  mgr.setWorldBounds([-512, -512, -128], [512, 512, 256]);
  let hidden = false;
  let occPushed = false;
  let spawned = 0;
  let blasted = false;

  mgr.setCallbacks({
    onCarved() { occPushed = true; },
    onSpawnDebris({ positions }) { spawned += positions.length; },
    onBlastFluid() { blasted = true; }
  });

  const tri = new Float32Array([
    100, -16, 0,
    100, 16, 0,
    100, 0, 32
  ]);
  mgr.registerSurfaceInstance({
    mesh: { setVisibleAt(_id, vis) { if (!vis) hidden = true; } },
    instanceId: 0,
    texName: 'wbrick1_4',
    positionsF32: tri
  });

  assert.equal(mgr.isPointCarved([100, 0, 16]), false);
  const res = mgr.applyImpact({
    posQ: [100, 0, 16],
    radiusQ: 84,
    blastEnergyJ: 5e5,
    heatJ: 1.2e6,
    peakPressurePa: 2.5e6,
    weaponKind: 'explosion'
  });

  assert.ok(res.carvedCells >= 1, 'should carve at least 1 brick cell');
  assert.equal(hidden, true, 'should hide carved BSP instance');
  assert.equal(occPushed, true, 'should update GPU solid occupancy');
  assert.ok(spawned >= 4, 'should spawn MPM debris particles');
  assert.equal(blasted, true, 'should trigger FVM blast fluid injection');
  assert.equal(mgr.isPointCarved([100, 0, 16]), true, 'collision cavity should open');
  assert.equal(mgr.isPointCarved([-510, 0, 16]), false, 'outer hull must stay sealed');
});

test('Quake M2 weapon-material physics: Thunderbolt chain arcs, glass vs steel bullets, crater occluder exclusion', () => {
  const mgr = createQuakeDestructionManager({ worldOriginOffsetQ: [0, 0, 0] });
  mgr.setWorldBounds([-512, -512, -128], [512, 512, 256]);
  const makeMesh = () => ({ hidden: false, setVisibleAt(_id, vis) { if (!vis) this.hidden = true; } });
  const mSteel = makeMesh();
  const mSteel2 = makeMesh();
  const mGlass = makeMesh();
  const mFar = makeMesh();

  mgr.registerSurfaceInstance({
    mesh: mSteel, instanceId: 0, texName: 'metal1_1',
    positionsF32: new Float32Array([120, -16, 0, 120, 16, 0, 120, 0, 32])
  });
  mgr.registerSurfaceInstance({
    mesh: mSteel2, instanceId: 0, texName: 'cop1_1',
    positionsF32: new Float32Array([180, 40, 0, 180, 72, 0, 180, 56, 32])
  });
  mgr.registerSurfaceInstance({
    mesh: mGlass, instanceId: 0, texName: 'window1_1',
    positionsF32: new Float32Array([260, -16, 0, 260, 16, 0, 260, 0, 32])
  });
  mgr.registerSurfaceInstance({
    mesh: mFar, instanceId: 0, texName: 'stone1_1',
    positionsF32: new Float32Array([420, -16, 0, 420, 16, 0, 420, 0, 32])
  });

  // Thunderbolt on conductor emits chain plasma arcs
  mgr.applyImpact({ posQ: [120, 0, 16], radiusQ: 54, blastEnergyJ: 1.5e5, heatJ: 2.2e6, peakPressurePa: 7.5e5, weaponKind: 'lightning' });
  const st = mgr.getStats();
  assert.ok(st.lightningArcCount >= 1, 'lightning should emit chain arc on metal');
  const arcLines = mgr.buildActiveArcLinesUlg(1 / 60);
  assert.ok(arcLines.length >= 14, 'buildActiveArcLinesUlg should emit line-list vertices');

  // Bullet shatters brittle glass far more easily than ductile steel
  mgr.applyImpact({ posQ: [260, 0, 16], radiusQ: 40, blastEnergyJ: 3e4, heatJ: 5e4, peakPressurePa: 3.5e5, weaponKind: 'bullet' });
  mgr.applyImpact({ posQ: [120, 0, 16], radiusQ: 40, blastEnergyJ: 3e4, heatJ: 5e4, peakPressurePa: 3.5e5, weaponKind: 'bullet' });
  assert.ok(mgr.getStats().ricochetCount >= 1, 'bullet on metal should trigger ricochet spark count');

  // Crater excludes nearby triangles from occluder while keeping distant intact wall
  mgr.applyImpact({ posQ: [120, 0, 16], radiusQ: 80, blastEnergyJ: 5e5, heatJ: 4.5e6, peakPressurePa: 2.0e6, weaponKind: 'explosion' });
  const occTris = mgr.buildOccluderTrianglesUlg([120, 0, 16], 900, 5000);
  assert.ok(occTris.length >= 9, 'distant intact wall should remain in occluder triangles');
});

test('Quake M14: findFloorZAt grounding, dielectric Thunderbolt arcing & progressive fracture cracks', () => {
  const mgr = createQuakeDestructionManager({ worldOriginOffsetQ: [0, 0, 0] });
  mgr.setWorldBounds([-512, -512, -64], [512, 512, 256]);
  const decals = [];
  mgr.setCallbacks({ onDecal: (d) => decals.push(d) });

  const stub = { setVisibleAt() {} };
  // Flat floor at z=0 spanning x=[0..200], y=[-100..100]
  mgr.registerSurfaceInstance({
    mesh: stub, instanceId: 0, texName: 'city1_7',
    positionsF32: new Float32Array([0, -100, 0, 200, -100, 0, 200, 100, 0, 0, -100, 0, 200, 100, 0, 0, 100, 0])
  });
  // Raised ledge at z=32 (outside +10 floor band)
  mgr.registerSurfaceInstance({
    mesh: stub, instanceId: 0, texName: 'stone1_1',
    positionsF32: new Float32Array([80, 10, 32, 120, 10, 32, 120, 40, 32])
  });
  assert.equal(mgr.findFloorZAt(100, 20, 0), 0, 'findFloorZAt ignores raised ledges outside +10 band');

  // Insulating glass pane at x=160
  mgr.registerSurfaceInstance({
    mesh: stub, instanceId: 0, texName: 'window1_1',
    positionsF32: new Float32Array([160, -24, 0, 160, 24, 0, 160, 0, 64])
  });
  // Metal conductor nearby for dielectric arc target
  mgr.registerSurfaceInstance({
    mesh: stub, instanceId: 0, texName: 'metal1_1',
    positionsF32: new Float32Array([200, -24, 0, 200, 24, 0, 200, 0, 64])
  });

  // Thunderbolt hitting insulator still emits dielectric breakdown arc
  mgr.applyImpact({ posQ: [160, 0, 32], radiusQ: 48, blastEnergyJ: 1.5e5, heatJ: 1.2e6, peakPressurePa: 6.5e5, weaponKind: 'lightning' });
  assert.ok(mgr.getStats().lightningArcCount >= 1, 'dielectric breakdown arc emitted on insulator hit');

  // Light bullet hits on steel trigger progressive fracture crack decal before breach
  mgr.applyImpact({ posQ: [200, 0, 32], radiusQ: 44, blastEnergyJ: 2e4, heatJ: 2e4, peakPressurePa: 1.8e6, weaponKind: 'bullet' });
  assert.ok(decals.some((d) => d.weaponKind === 'fracture'), 'progressive fracture decal emitted on partial damage');
});

test('Quake Loop 3: unified XR_SCALE=37.5, AABB findNearestSurface & viewerPosQ decal orientation', () => {
  const webxrSrc = readFileSync(new URL('../../src/quake/engine/webxr.js', import.meta.url), 'utf8');
  assert.match(webxrSrc, /export const XR_SCALE\s*=\s*37\.5;/, 'XR_SCALE must match QUAKE_UNITS_PER_METER=37.5');

  const mgr = createQuakeDestructionManager({ worldOriginOffsetQ: [0, 0, 0] });
  mgr.setWorldBounds([-512, -512, -64], [512, 512, 256]);
  const decals = [];
  mgr.setCallbacks({ onDecal: (d) => decals.push(d) });
  const stub = { setVisibleAt() {} };

  // Wide wall spanning y=[-300..300] at x=100 (centroid at [100,0,64]), plus small box near y=240
  mgr.registerSurfaceInstance({
    mesh: stub, instanceId: 0, texName: 'stone1_1',
    positionsF32: new Float32Array([100, -300, 0, 100, 300, 0, 100, 300, 128, 100, -300, 0, 100, 300, 128, 100, -300, 128])
  });
  mgr.registerSurfaceInstance({
    mesh: stub, instanceId: 0, texName: 'metal1_1',
    positionsF32: new Float32Array([180, 230, 50, 180, 250, 50, 180, 240, 70])
  });

  // Point [105, 240, 64] lies 5 units from the wide stone wall AABB, vs 75 units from the metal box
  const nearest = mgr.findNearestSurface([105, 240, 64], 200);
  assert.equal(nearest?.texName, 'stone1_1', 'AABB-clamped nearest surface picks wide wall over closer centroid');

  // Viewer standing on +X side gets +X normal; viewer standing on -X side gets -X normal
  mgr.applyImpact({ posQ: [100, 0, 64], radiusQ: 32, weaponKind: 'bullet', viewerPosQ: [200, 0, 64] });
  mgr.applyImpact({ posQ: [100, 0, 64], radiusQ: 32, weaponKind: 'bullet', viewerPosQ: [-50, 0, 64] });
  assert.ok(decals.length >= 2);
  assert.ok(decals[0].normalQ[0] > 0.5, `expected +X normal toward +X viewer, got ${decals[0].normalQ}`);
  assert.ok(decals[1].normalQ[0] < -0.5, `expected -X normal toward -X viewer, got ${decals[1].normalQ}`);
});
