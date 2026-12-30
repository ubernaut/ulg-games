// Destructible Reactive ULG2 Props for ULG-Quake (`src/quake/ulgQuakeProps.js`).
//
// Spawns physically grounded Three.js PBR destructible props right inside any Quake map
// (or the standalone Slipgate fallback arena):
//   - Hydrocarbon Fuel Drums (`C8H18` inside `Fe` drum shell) — real combustion enthalpy
//   - Reactive Sodium Canisters (`Na`) — exothermic H2/steam blasts
//   - Timber Supply Crates (`C10H14O5`) — splintering wood shards under pellets/blasts

import * as THREE from 'three';
import { getQuakeMaterialBank } from './ulgQuakeMaterials.js';

export function createQuakePropsManager({ scene, destructionManager }) {
  const bank = getQuakeMaterialBank();
  const group = new THREE.Group();
  group.name = 'ulg_quake_props';
  scene?.add(group);

  const props = []; // { id, kind, matKey, mesh, posQ, radiusQ, hp, maxHp, detonated, tempK }
  let nextId = 1;
  let detonatedProps = 0;
  let chainReactions = 0;

  function makePropMesh(kind, matKey) {
    const info = bank.getMaterialInfo(matKey);
    const col = new THREE.Color(info.albedoHex);
    if (kind === 'fuel_drum') {
      const g = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0xb8281c),
        metalness: 0.72,
        roughness: 0.36
      });
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 30, 14), bodyMat);
      cyl.rotation.x = Math.PI * 0.5; // Quake Z is up!
      g.add(cyl);

      const stripeMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0xfbbf24),
        emissive: new THREE.Color(0x6b2f04),
        emissiveIntensity: 0.65,
        metalness: 0.2,
        roughness: 0.45
      });
      const band = new THREE.Mesh(new THREE.CylinderGeometry(11.35, 11.35, 6.5, 14), stripeMat);
      band.rotation.x = Math.PI * 0.5;
      g.add(band);
      return g;
    }
    if (kind === 'sodium_can') {
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        metalness: 0.92,
        roughness: 0.22,
        emissive: new THREE.Color(0x2a1804),
        emissiveIntensity: 0.5
      });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 9.5, 24, 12), mat);
      body.rotation.x = Math.PI * 0.5;
      g.add(body);
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(10.2, 10.2, 4, 12),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.7 })
      );
      cap.rotation.x = Math.PI * 0.5;
      cap.position.z = 11;
      g.add(cap);
      return g;
    }
    // Timber supply crate (`C10H14O5`) with dark iron corner framing
    const g = new THREE.Group();
    const crateMat = new THREE.MeshStandardMaterial({
      color: col,
      metalness: 0.04,
      roughness: 0.86
    });
    const box = new THREE.Mesh(new THREE.BoxGeometry(22, 22, 22), crateMat);
    g.add(box);
    const frameMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x3f2e1f),
      metalness: 0.15,
      roughness: 0.78
    });
    const trim = new THREE.Mesh(new THREE.BoxGeometry(23.2, 23.2, 3.2), frameMat);
    trim.position.z = 9.6;
    g.add(trim);
    const trimB = trim.clone();
    trimB.position.z = -9.6;
    g.add(trimB);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(23.4, 3.0, 23.4), frameMat);
    g.add(strap);
    return g;
  }

  function addProp(kind, posQ) {
    const matKey = kind === 'fuel_drum' ? 'C8H18' : (kind === 'sodium_can' ? 'Na' : 'C10H14O5');
    const mesh = makePropMesh(kind, matKey);
    mesh.position.set(posQ[0], posQ[1], posQ[2]);
    group.add(mesh);
    const maxHp = kind === 'crate' ? 28 : 42;
    const rec = {
      id: nextId++,
      kind,
      matKey,
      mesh,
      posQ: [posQ[0], posQ[1], posQ[2]],
      radiusQ: kind === 'crate' ? 22 : 24,
      hp: maxHp,
      maxHp,
      detonated: false,
      tempK: 293.15
    };
    props.push(rec);
    return rec;
  }

  function clearProps() {
    while (group.children.length > 0) {
      const ch = group.children[0];
      group.remove(ch);
    }
    props.length = 0;
  }

  function spawnShowcasePropsAround(originQ, forwardQ = [1, 0, 0]) {
    const fl = Math.hypot(forwardQ[0], forwardQ[1]) || 1;
    const fx = forwardQ[0] / fl;
    const fy = forwardQ[1] / fl;
    const rx = -fy;
    const ry = fx;
    // Exact Quake eye-to-feet offset: view_ofs.z (22) - mins.z (-24) = 46 units (+ slight step down onto corridor floor)
    const floorZ = originQ[2] - 48;

    const specs = [
      { kind: 'fuel_drum', fwd: 195, right: -26 },
      { kind: 'sodium_can', fwd: 205, right: 24 },
      { kind: 'crate', fwd: 145, right: 36 },
      { kind: 'fuel_drum', fwd: 245, right: 14 },
      { kind: 'crate', fwd: 165, right: -36 }
    ];
    for (const s of specs) {
      addProp(s.kind, [
        originQ[0] + fx * s.fwd + rx * s.right,
        originQ[1] + fy * s.fwd + ry * s.right,
        floorZ + (s.kind === 'crate' ? 12 : 15)
      ]);
    }
    return props.length;
  }

  function detonateProp(p, isChain = false) {
    if (p.detonated) return;
    p.detonated = true;
    detonatedProps += 1;
    if (isChain) chainReactions += 1;
    destructionManager?.recordPropExplosion?.();
    group.remove(p.mesh);

    if (p.kind === 'fuel_drum') {
      const hComb = destructionManager?.getCombustionEnthalpyJKg?.('C8H18') || 4.47e7;
      const heatJ = Math.min(1.2e7, Math.max(7.5e6, hComb * 0.2));
      destructionManager?.applyImpact?.({
        posQ: p.posQ,
        radiusQ: 112,
        blastEnergyJ: 7.5e5,
        heatJ,
        peakPressurePa: 2.8e6,
        forceCarve: true,
        weaponKind: 'explosion'
      });
    } else if (p.kind === 'sodium_can') {
      destructionManager?.applyImpact?.({
        posQ: p.posQ,
        radiusQ: 96,
        blastEnergyJ: 6.2e5,
        heatJ: 8.8e6,
        peakPressurePa: 2.4e6,
        forceCarve: true,
        weaponKind: 'explosion'
      });
    } else {
      // Shatter wooden crate into timber shards
      destructionManager?.applyImpact?.({
        posQ: p.posQ,
        radiusQ: 44,
        blastEnergyJ: 1.2e5,
        heatJ: 2.5e5,
        peakPressurePa: 6.5e5,
        forceCarve: false,
        weaponKind: 'bullet'
      });
    }
  }

  function damagePropsAt(posQ, radiusQ = 80, peakPressurePa = 1e6, heatDeltaK = 300, weaponKind = 'explosion') {
    let triggered = 0;
    const toDetonate = [];
    for (const p of props) {
      if (p.detonated) continue;
      const d = Math.hypot(p.posQ[0] - posQ[0], p.posQ[1] - posQ[1], p.posQ[2] - posQ[2]);
      if (d > radiusQ + p.radiusQ) continue;
      const falloff = Math.max(0.15, 1.0 - d / (radiusQ + p.radiusQ + 10));
      p.tempK += heatDeltaK * falloff;
      const dmg = (weaponKind === 'explosion' ? 90 : (weaponKind === 'lightning' ? 75 : 22)) * falloff;
      p.hp -= dmg;
      if (p.hp <= 0 || (p.kind === 'fuel_drum' && p.tempK >= 540) || (p.kind === 'sodium_can' && p.tempK >= 371)) {
        toDetonate.push(p);
      }
    }
    for (const p of toDetonate) {
      if (!p.detonated) {
        detonateProp(p, triggered > 0);
        triggered += 1;
      }
    }
    return triggered;
  }

  function getStats() {
    let activeProps = 0;
    for (const p of props) if (!p.detonated) activeProps += 1;
    return { activeProps, detonatedProps, chainReactions, totalSpawned: props.length };
  }

  function dispose() {
    clearProps();
    scene?.remove(group);
  }

  return {
    group,
    props,
    addProp,
    clearProps,
    spawnShowcasePropsAround,
    damagePropsAt,
    getStats,
    dispose
  };
}
