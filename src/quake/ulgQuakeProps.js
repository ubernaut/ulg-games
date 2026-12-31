// Destructible Reactive ULG2 Props for ULG-Quake (`src/quake/ulgQuakeProps.js`).
//
// Spawns physically grounded Three.js PBR destructible props right inside any Quake map
// (or the standalone Slipgate fallback arena):
//   - Hydrocarbon Fuel Drums (`C8H18` inside `Fe` drum shell) — real combustion enthalpy
//   - Reactive Sodium Canisters (`Na`) — exothermic H2/steam blasts
//   - Timber Supply Crates (`C10H14O5`) — splintering wood shards under pellets/blasts

import * as THREE from 'three';
import { getQuakeMaterialBank } from './ulgQuakeMaterials.js';

function buildPropCanvasPbr(size, drawFn, normalStrength = 2.0) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  drawFn(ctx, size);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;

  const img = ctx.getImageData(0, 0, size, size).data;
  const lum = new Float32Array(size * size);
  for (let i = 0; i < size * size; i += 1) {
    const o = i * 4;
    lum[i] = (img[o] * 0.299 + img[o + 1] * 0.587 + img[o + 2] * 0.114) / 255;
  }
  const nd = new Uint8Array(size * size * 4);
  const smp = (x, y) => lum[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const gx = (smp(x + 1, y - 1) + 2 * smp(x + 1, y) + smp(x + 1, y + 1)) - (smp(x - 1, y - 1) + 2 * smp(x - 1, y) + smp(x - 1, y + 1));
      const gy = (smp(x - 1, y + 1) + 2 * smp(x, y + 1) + smp(x + 1, y + 1)) - (smp(x - 1, y - 1) + 2 * smp(x, y - 1) + smp(x + 1, y - 1));
      let nx = -gx * normalStrength, ny = gy * normalStrength, nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const o = (y * size + x) * 4;
      nd[o] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      nd[o + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      nd[o + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      nd[o + 3] = 255;
    }
  }
  const normalMap = new THREE.DataTexture(nd, size, size, THREE.RGBAFormat);
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.needsUpdate = true;
  return { map, normalMap };
}

let _propTexCache = null;
function getPropTextures() {
  if (_propTexCache) return _propTexCache;
  const fuel = buildPropCanvasPbr(128, (ctx, s) => {
    ctx.fillStyle = '#9e1f16';
    ctx.fillRect(0, 0, s, s);
    // Rust grime streaks & rolled steel drum ribs
    for (let i = 0; i < 60; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(48,22,12,0.22)' : 'rgba(135,55,28,0.16)';
      ctx.fillRect((i * 23) % s, (i * 19) % s, 6, 18);
    }
    for (const ry of [24, 96]) {
      ctx.fillStyle = '#c83a2b';
      ctx.fillRect(0, ry - 4, s, 4);
      ctx.fillStyle = '#4f0f0a';
      ctx.fillRect(0, ry, s, 4);
    }
    // Crisp black & amber hazard stripe band
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 48, s, 26);
    ctx.fillStyle = '#181412';
    for (let x = -32; x < s + 32; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 48); ctx.lineTo(x + 12, 48); ctx.lineTo(x - 2, 74); ctx.lineTo(x - 14, 74);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,245,220,0.85)';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('C8H18 FUEL', 28, 118);
  }, 2.4);

  const sodium = buildPropCanvasPbr(128, (ctx, s) => {
    ctx.fillStyle = '#b4bcc8';
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(30,38,48,0.08)';
      ctx.fillRect(0, y, s, 1);
    }
    // Bolted steel lid rings
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 10, s, 10);
    ctx.fillRect(0, 106, s, 10);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(0, 56, s, 12);
    // Warning diamond stencil
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.moveTo(64, 28); ctx.lineTo(80, 44); ctx.lineTo(64, 60); ctx.lineTo(48, 44); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('Na', 56, 48);
  }, 1.8);

  const crate = buildPropCanvasPbr(128, (ctx, s) => {
    ctx.fillStyle = '#8b643b';
    ctx.fillRect(0, 0, s, s);
    for (let p = 0; p < 4; p += 1) {
      const y = p * 32;
      ctx.fillStyle = p % 2 === 0 ? '#936b41' : '#805a33';
      ctx.fillRect(0, y + 2, s, 28);
      for (let g = 0; g < 8; g += 1) {
        ctx.fillStyle = 'rgba(42,26,12,0.16)';
        ctx.fillRect(0, y + 4 + g * 3, s, 1);
      }
      ctx.fillStyle = '#3b2410';
      ctx.fillRect(0, y, s, 2);
    }
    // Dark diagonal brace + corner iron frame + rivets
    ctx.strokeStyle = '#4d3219';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, s - 10, s - 10);
    ctx.beginPath(); ctx.moveTo(10, 10); ctx.lineTo(s - 10, s - 10); ctx.stroke();
    ctx.fillStyle = '#1e1b18';
    for (const [rx, ry] of [[8, 8], [s - 8, 8], [8, s - 8], [s - 8, s - 8]]) {
      ctx.beginPath(); ctx.arc(rx, ry, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(245,230,195,0.65)';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('C10H14O5', 34, 68);
  }, 2.6);

  _propTexCache = { fuel, sodium, crate };
  return _propTexCache;
}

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
    const pTex = getPropTextures();
    if (kind === 'fuel_drum') {
      const g = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        color: pTex?.fuel ? 0xffffff : 0xb8281c,
        map: pTex?.fuel?.map || null,
        normalMap: pTex?.fuel?.normalMap || null,
        normalScale: new THREE.Vector2(0.8, 0.8),
        metalness: 0.62,
        roughness: 0.42
      });
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 30, 16), bodyMat);
      cyl.rotation.x = Math.PI * 0.5; // Quake Z is up!
      g.add(cyl);

      const rimMat = new THREE.MeshStandardMaterial({ color: 0x3b2d26, metalness: 0.78, roughness: 0.45 });
      for (const rz of [-14.2, -5.5, 5.5, 14.2]) {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(11.15, 0.65, 6, 16), rimMat);
        hoop.position.z = rz;
        g.add(hoop);
      }
      return g;
    }
    if (kind === 'sodium_can') {
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({
        color: pTex?.sodium ? 0xffffff : col,
        map: pTex?.sodium?.map || null,
        normalMap: pTex?.sodium?.normalMap || null,
        normalScale: new THREE.Vector2(0.6, 0.6),
        metalness: 0.84,
        roughness: 0.28
      });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 9.5, 24, 14), mat);
      body.rotation.x = Math.PI * 0.5;
      g.add(body);
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(10.3, 10.3, 3.6, 14),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.85, roughness: 0.25, metalness: 0.3 })
      );
      cap.rotation.x = Math.PI * 0.5;
      cap.position.z = 11;
      g.add(cap);
      return g;
    }
    // Timber supply crate (`C10H14O5`) with procedural plank wood grain + iron corner framing
    const g = new THREE.Group();
    const crateMat = new THREE.MeshStandardMaterial({
      color: pTex?.crate ? 0xffffff : col,
      map: pTex?.crate?.map || null,
      normalMap: pTex?.crate?.normalMap || null,
      normalScale: new THREE.Vector2(0.85, 0.85),
      metalness: 0.06,
      roughness: 0.86
    });
    const box = new THREE.Mesh(new THREE.BoxGeometry(22, 22, 22), crateMat);
    g.add(box);
    const frameMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x2d241c),
      metalness: 0.55,
      roughness: 0.58
    });
    const trim = new THREE.Mesh(new THREE.BoxGeometry(23.1, 23.1, 2.8), frameMat);
    trim.position.z = 9.8;
    g.add(trim);
    const trimB = trim.clone();
    trimB.position.z = -9.8;
    g.add(trimB);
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

  function disposeObject3D(obj) {
    if (!obj) return;
    const geos = new Set();
    const mats = new Set();
    obj.traverse?.((node) => {
      if (node.geometry) geos.add(node.geometry);
      if (Array.isArray(node.material)) node.material.forEach((m) => m && mats.add(m));
      else if (node.material) mats.add(node.material);
    });
    for (const g of geos) g.dispose?.();
    for (const m of mats) m.dispose?.();
  }

  function clearProps({ resetStats = false } = {}) {
    while (group.children.length > 0) {
      const ch = group.children[0];
      group.remove(ch);
      disposeObject3D(ch);
    }
    props.length = 0;
    if (resetStats) {
      detonatedProps = 0;
      chainReactions = 0;
    }
  }

  function spawnShowcasePropsAround(originQ, forwardQ = [1, 0, 0]) {
    const fl = Math.hypot(forwardQ[0], forwardQ[1]) || 1;
    const fx = forwardQ[0] / fl;
    const fy = forwardQ[1] / fl;
    const rx = -fy;
    const ry = fx;
    // Exact Quake eye-to-feet offset: view_ofs.z (22) - mins.z (-24) = 46 units (+ slight step down onto corridor floor)
    const floorZ = originQ[2] - 48;

    // Flank corridor edges so spawn sightline stays navigable while keeping a fuel drum in blast reach
    const specs = [
      { kind: 'fuel_drum', fwd: 190, right: -16 },
      { kind: 'sodium_can', fwd: 208, right: 44 },
      { kind: 'crate', fwd: 155, right: 46 },
      { kind: 'fuel_drum', fwd: 245, right: -42 },
      { kind: 'crate', fwd: 170, right: -46 }
    ];
    for (const s of specs) {
      const px = originQ[0] + fx * s.fwd + rx * s.right;
      const py = originQ[1] + fy * s.fwd + ry * s.right;
      const snapZ = destructionManager?.findFloorZAt?.(px, py, floorZ) ?? floorZ;
      const halfH = s.kind === 'crate' ? 11 : (s.kind === 'sodium_can' ? 12 : 15);
      addProp(s.kind, [px, py, snapZ + halfH]);
    }
    return props.length;
  }

  function inspectPropsRay(originQ, dirQ, maxDistQ = 1024) {
    const dl = Math.hypot(dirQ[0], dirQ[1], dirQ[2]) || 1;
    const dx = dirQ[0] / dl, dy = dirQ[1] / dl, dz = dirQ[2] / dl;
    let bestProp = null;
    let bestT = maxDistQ;
    for (const p of props) {
      if (p.detonated) continue;
      const vx = p.posQ[0] - originQ[0];
      const vy = p.posQ[1] - originQ[1];
      const vz = p.posQ[2] - originQ[2];
      const proj = vx * dx + vy * dy + vz * dz;
      if (proj < 8 || proj > bestT) continue;
      const perp2 = (vx * vx + vy * vy + vz * vz) - proj * proj;
      const rr = p.radiusQ;
      if (perp2 <= rr * rr) {
        const t = Math.max(8, proj - Math.sqrt(Math.max(0, rr * rr - perp2)));
        if (t < bestT) {
          bestT = t;
          bestProp = p;
        }
      }
    }
    if (!bestProp) return null;
    const info = bank.getMaterialInfo(bestProp.matKey);
    return {
      prop: bestProp,
      texName: bestProp.kind,
      matKey: bestProp.matKey,
      formula: info.formula,
      label: info.label,
      rho0: info.rho0,
      yieldSigma: info.yieldSigma,
      tMelt: info.tMelt,
      pughRatio: info.pughRatio,
      integrityPct: Math.max(0, Math.round((bestProp.hp / Math.max(1, bestProp.maxHp)) * 100)),
      tempK: bestProp.tempK,
      distM: bestT / 37.5,
      hitPosQ: [originQ[0] + dx * bestT, originQ[1] + dy * bestT, originQ[2] + dz * bestT]
    };
  }

  function detonateProp(p, isChain = false) {
    if (p.detonated) return;
    p.detonated = true;
    detonatedProps += 1;
    if (isChain) chainReactions += 1;
    destructionManager?.recordPropExplosion?.();
    group.remove(p.mesh);
    disposeObject3D(p.mesh);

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
    inspectPropsRay,
    damagePropsAt,
    getStats,
    dispose
  };
}
