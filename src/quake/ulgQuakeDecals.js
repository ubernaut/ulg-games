// Persistent Surface Impact Decals, Charred Cavity Backing & Dynamic Blast Lights
// (`src/quake/ulgQuakeDecals.js`).
//
// Gives ULG-Quake immediate tactile visual feedback on every bullet, lightning arc, and rocket:
//   - Cached procedural canvas PBR decal textures (bullet_hole, glass_crack, blast_crater, plasma_burn)
//   - Ring pool of up to 96 surface-aligned scorch/hole decals whose emissive heat cools smoothly
//   - Dark charred structural backing plates tucked behind carved blast craters (replaces raw void)
//   - Pool of 6 dynamic THREE.PointLight flashes for blasts, plasma arcs & metallic ricochets

import * as THREE from 'three';

function makeCanvasTexture(size, drawFn) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildDecalTextures() {
  const blastColor = makeCanvasTexture(128, (ctx, s) => {
    const cx = s * 0.5;
    const g = ctx.createRadialGradient(cx, cx, 4, cx, cx, cx);
    g.addColorStop(0.0, 'rgba(10, 8, 7, 0.96)');
    g.addColorStop(0.45, 'rgba(22, 16, 13, 0.85)');
    g.addColorStop(0.75, 'rgba(30, 22, 18, 0.42)');
    g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = 'rgba(8, 6, 6, 0.72)';
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2 + (i % 3) * 0.14;
      ctx.lineWidth = 1.5 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 14, cx + Math.sin(a) * 14);
      ctx.lineTo(cx + Math.cos(a) * (42 + (i % 4) * 5), cx + Math.sin(a) * (42 + (i % 4) * 5));
      ctx.stroke();
    }
  });

  const blastEmissive = makeCanvasTexture(128, (ctx, s) => {
    const cx = s * 0.5;
    const g = ctx.createRadialGradient(cx, cx, 2, cx, cx, cx * 0.75);
    g.addColorStop(0.0, 'rgba(255, 196, 80, 1.0)');
    g.addColorStop(0.32, 'rgba(255, 92, 16, 0.85)');
    g.addColorStop(0.7, 'rgba(140, 24, 4, 0.25)');
    g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });

  const bulletColor = makeCanvasTexture(64, (ctx, s) => {
    const cx = s * 0.5;
    const g = ctx.createRadialGradient(cx, cx, 2, cx, cx, 26);
    g.addColorStop(0.0, 'rgba(6, 6, 8, 0.96)');
    g.addColorStop(0.32, 'rgba(32, 26, 22, 0.85)');
    g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });

  const glassCrack = makeCanvasTexture(128, (ctx, s) => {
    const cx = s * 0.5;
    ctx.clearRect(0, 0, s, s);
    ctx.strokeStyle = 'rgba(220, 245, 255, 0.92)';
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2 + 0.1;
      ctx.lineWidth = i % 2 === 0 ? 1.8 : 1.0;
      ctx.beginPath();
      ctx.moveTo(cx, cx);
      ctx.lineTo(cx + Math.cos(a) * 28, cx + Math.sin(a) * 28);
      ctx.lineTo(cx + Math.cos(a + 0.14) * 56, cx + Math.sin(a + 0.14) * 56);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cx, 18, 0, Math.PI * 2);
    ctx.stroke();
  });

  const plasmaBurn = makeCanvasTexture(96, (ctx, s) => {
    const cx = s * 0.5;
    const g = ctx.createRadialGradient(cx, cx, 2, cx, cx, cx * 0.9);
    g.addColorStop(0.0, 'rgba(180, 245, 255, 0.95)');
    g.addColorStop(0.35, 'rgba(38, 165, 255, 0.65)');
    g.addColorStop(0.65, 'rgba(18, 28, 42, 0.55)');
    g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });

  const fractureCrack = makeCanvasTexture(128, (ctx, s) => {
    const cx = s * 0.5;
    ctx.clearRect(0, 0, s, s);
    for (let i = 0; i < 6; i += 1) {
      let x = cx, y = cx;
      let a = (i / 6) * Math.PI * 2 + (i % 2) * 0.35;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let step = 0; step < 4; step += 1) {
        a += ((i * 7 + step * 13) % 5 - 2) * 0.24;
        x += Math.cos(a) * 14;
        y += Math.sin(a) * 14;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(12, 10, 8, 0.86)';
      ctx.lineWidth = 3.2;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(148, 138, 126, 0.35)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  });

  return { blastColor, blastEmissive, bulletColor, glassCrack, plasmaBurn, fractureCrack };
}

export function createQuakeDecalManager(scene) {
  const group = new THREE.Group();
  group.name = 'ulg_quake_decals';
  scene?.add(group);

  const tex = buildDecalTextures();
  const quadGeo = new THREE.PlaneGeometry(1, 1);
  const rubbleGeo = new THREE.DodecahedronGeometry(1, 0);

  const decals = []; // { mesh, mat, ageS, coolDurationS, baseEmissive }
  const MAX_DECALS = 96;
  const rubblePool = [];
  const MAX_RUBBLE = 48;

  // Dynamic light pool for rocket explosions, plasma bolts & metallic sparks
  const lightPool = [];
  for (let i = 0; i < 6; i += 1) {
    const lgt = new THREE.PointLight(0xff7722, 0, 420, 0.65);
    lgt.visible = false;
    group.add(lgt);
    lightPool.push({ light: lgt, ttlS: 0, maxTtlS: 0.5, peakIntensity: 0 });
  }
  let lightCursor = 0;

  function flashLight(posQ, colorHex, peakIntensity, distance, durationS) {
    const slot = lightPool[lightCursor % lightPool.length];
    lightCursor += 1;
    slot.light.position.set(posQ[0], posQ[1], posQ[2]);
    slot.light.color.setHex(colorHex);
    slot.light.distance = distance;
    slot.peakIntensity = peakIntensity;
    slot.maxTtlS = Math.max(0.1, durationS);
    slot.ttlS = slot.maxTtlS;
    slot.light.intensity = peakIntensity;
    slot.light.visible = true;
  }

  function addDecal({ posQ, normalQ = [0, 0, 1], matKey = 'KAlSi3O8', weaponKind = 'explosion', radiusQ = 48, carved = false }) {
    if (!posQ) return;
    const nl = Math.hypot(normalQ[0], normalQ[1], normalQ[2]) || 1;
    const nVec = new THREE.Vector3(normalQ[0] / nl, normalQ[1] / nl, normalQ[2] / nl);

    let map = tex.blastColor;
    let emissiveMap = tex.blastEmissive;
    let emissiveColor = 0xff6a14;
    let baseEmissive = 1.45;
    let coolDurationS = 2.2;
    let size = Math.max(46, Math.min(130, radiusQ * 1.15));

    if (weaponKind === 'fracture') {
      map = tex.fractureCrack;
      emissiveMap = null;
      baseEmissive = 0;
      size = Math.max(36, Math.min(72, radiusQ * 0.85));
    } else if (weaponKind === 'bullet') {
      if (matKey === 'SiO2') {
        map = tex.glassCrack;
        emissiveMap = null;
        baseEmissive = 0;
        size = 34;
      } else {
        map = tex.bulletColor;
        emissiveMap = tex.blastEmissive;
        baseEmissive = 1.4;
        coolDurationS = 1.8;
        size = 18;
      }
      flashLight(posQ, 0xffaa44, matKey === 'Fe' || matKey === 'Cu' ? 28 : 10, 160, 0.16);
    } else if (weaponKind === 'lightning') {
      map = tex.plasmaBurn;
      emissiveMap = tex.plasmaBurn;
      emissiveColor = 0x38d8ff;
      baseEmissive = 3.2;
      coolDurationS = 4.2;
      size = Math.max(36, radiusQ * 0.8);
      flashLight(posQ, 0x44ccff, 85, 340, 0.36);
    } else {
      flashLight(posQ, 0xff7722, 160, 520, 0.72);
    }

    const mat = new THREE.MeshStandardMaterial({
      map,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      roughness: 0.92,
      metalness: 0.05,
      emissive: new THREE.Color(emissiveColor),
      emissiveMap,
      emissiveIntensity: baseEmissive,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(quadGeo, mat);
    mesh.position.set(posQ[0] + nVec.x * 1.8, posQ[1] + nVec.y * 1.8, posQ[2] + nVec.z * 1.8);
    mesh.lookAt(mesh.position.x + nVec.x, mesh.position.y + nVec.y, mesh.position.z + nVec.z);
    mesh.rotateZ(Math.random() * Math.PI * 2);
    mesh.scale.set(size, size, 1);
    group.add(mesh);

    decals.push({ mesh, mat, ageS: 0, coolDurationS, baseEmissive });
    if (decals.length > MAX_DECALS) {
      const old = decals.shift();
      group.remove(old.mesh);
      old.mat.dispose();
    }

    // Spawn 4-6 grounded 3D angular rubble rim rocks around blast crater perimeter
    if (weaponKind === 'explosion') {
      const tangentA = Math.abs(nVec.z) < 0.9
        ? new THREE.Vector3(-nVec.y, nVec.x, 0).normalize()
        : new THREE.Vector3(1, 0, 0);
      const tangentB = new THREE.Vector3().crossVectors(nVec, tangentA).normalize();
      const rockColor = matKey === 'Fe' ? 0x4b5563 : (matKey === 'Al2FeSi4O13' ? 0x6b3a2e : 0x3b352f);
      const rCount = 5;
      for (let i = 0; i < rCount; i += 1) {
        const ang = (i / rCount) * Math.PI * 2 + Math.random() * 0.5;
        const rad = size * (0.28 + Math.random() * 0.22);
        const rMat = new THREE.MeshStandardMaterial({ color: rockColor, roughness: 0.92, metalness: matKey === 'Fe' ? 0.65 : 0.08 });
        const rock = new THREE.Mesh(rubbleGeo, rMat);
        rock.position.set(
          posQ[0] + (tangentA.x * Math.cos(ang) + tangentB.x * Math.sin(ang)) * rad + nVec.x * 2.2,
          posQ[1] + (tangentA.y * Math.cos(ang) + tangentB.y * Math.sin(ang)) * rad + nVec.y * 2.2,
          posQ[2] + (tangentA.z * Math.cos(ang) + tangentB.z * Math.sin(ang)) * rad + nVec.z * 2.2
        );
        const rs = 2.6 + Math.random() * 3.4;
        rock.scale.set(rs, rs * (0.7 + Math.random() * 0.5), rs * 0.65);
        rock.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
        group.add(rock);
        rubblePool.push({ mesh: rock, mat: rMat });
        if (rubblePool.length > MAX_RUBBLE) {
          const old = rubblePool.shift();
          group.remove(old.mesh);
          old.mat.dispose();
        }
      }
    }
  }

  function update(dtS) {
    for (const d of decals) {
      if (d.baseEmissive > 0 && d.ageS < d.coolDurationS) {
        d.ageS += dtS;
        const u = Math.min(1, d.ageS / d.coolDurationS);
        const cool = Math.pow(Math.max(0, 1 - u), 2.4);
        d.mat.emissiveIntensity = u >= 0.99 ? 0 : d.baseEmissive * cool;
      }
    }
    for (const slot of lightPool) {
      if (slot.ttlS <= 0) continue;
      slot.ttlS -= dtS;
      if (slot.ttlS <= 0) {
        slot.light.visible = false;
        slot.light.intensity = 0;
      } else {
        const u = slot.ttlS / slot.maxTtlS;
        slot.light.intensity = slot.peakIntensity * u * u;
      }
    }
  }

  function clear() {
    for (const d of decals) { group.remove(d.mesh); d.mat.dispose(); }
    decals.length = 0;
    for (const r of rubblePool) { group.remove(r.mesh); r.mat.dispose(); }
    rubblePool.length = 0;
  }

  function dispose() {
    clear();
    quadGeo.dispose();
    rubbleGeo.dispose();
    Object.values(tex).forEach((t) => t.dispose());
    scene?.remove(group);
  }

  return { addDecal, flashLight, update, clear, dispose, group };
}
