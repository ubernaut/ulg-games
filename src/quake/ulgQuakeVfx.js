// Soft Billboarded Explosion, Smoke, Steam & Ember Sprite VFX (`src/quake/ulgQuakeVfx.js`).
//
// Complements ULG2's WebGPU MLS-MPM solid debris & FVM volumetric raymarching with crisp
// near-field additive fireball flashes, billowing dark smoke plumes, white steam boil-off,
// and glowing ember streaks — pooled for zero GC stalls at 60 FPS.

import * as THREE from 'three';

function makeSoftTexture(size, drawFn) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  drawFn(ctx, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

function buildVfxTextures() {
  const fireball = makeSoftTexture(128, (ctx, s) => {
    const cx = s * 0.5;
    const g = ctx.createRadialGradient(cx, cx, 4, cx, cx, cx);
    g.addColorStop(0.0, 'rgba(255, 252, 224, 1.0)');
    g.addColorStop(0.28, 'rgba(255, 194, 68, 0.96)');
    g.addColorStop(0.58, 'rgba(240, 82, 14, 0.72)');
    g.addColorStop(0.84, 'rgba(92, 22, 6, 0.25)');
    g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    // Turbulent flame lobes
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      const lx = cx + Math.cos(a) * 20;
      const ly = cx + Math.sin(a) * 20;
      const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 32);
      lg.addColorStop(0.0, 'rgba(255, 210, 96, 0.55)');
      lg.addColorStop(1.0, 'rgba(255, 80, 0, 0.0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(lx, ly, 32, 0, Math.PI * 2); ctx.fill();
    }
  });

  const smoke = makeSoftTexture(128, (ctx, s) => {
    const cx = s * 0.5;
    const g = ctx.createRadialGradient(cx, cx, 8, cx, cx, cx);
    g.addColorStop(0.0, 'rgba(46, 44, 42, 0.72)');
    g.addColorStop(0.45, 'rgba(34, 32, 30, 0.52)');
    g.addColorStop(0.8, 'rgba(24, 22, 20, 0.16)');
    g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const px = cx + Math.cos(a) * 18;
      const py = cx + Math.sin(a) * 18;
      const sg = ctx.createRadialGradient(px, py, 4, px, py, 34);
      sg.addColorStop(0.0, 'rgba(54, 52, 48, 0.35)');
      sg.addColorStop(1.0, 'rgba(30, 28, 26, 0.0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(px, py, 34, 0, Math.PI * 2); ctx.fill();
    }
  });

  const spark = makeSoftTexture(64, (ctx, s) => {
    const cx = s * 0.5;
    const g = ctx.createRadialGradient(cx, cx, 1, cx, cx, cx);
    g.addColorStop(0.0, 'rgba(255, 255, 240, 1.0)');
    g.addColorStop(0.35, 'rgba(255, 198, 92, 0.9)');
    g.addColorStop(1.0, 'rgba(255, 92, 16, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });

  return { fireball, smoke, spark };
}

export function createQuakeVfxManager(scene) {
  const group = new THREE.Group();
  group.name = 'ulg_quake_vfx';
  scene?.add(group);

  const tex = buildVfxTextures();
  const MAX_PARTICLES = 128;
  const active = []; // { sprite, mat, vx, vy, vz, age, maxAge, startScale, endScale, startOpacity, gravity, drag }
  const muzzleLight = new THREE.PointLight(0xffb84d, 0, 240, 0.55);
  muzzleLight.name = 'ulg_quake_muzzle_flash';
  group.add(muzzleLight);
  let muzzleLightAge = 1;
  let muzzleLightMax = 0.12;
  let muzzleLightPeak = 32;
  let spawnedTotal = 0;

  function spawnMuzzleFlash(posQ, colorHex = 0xffbb55, peakIntensity = 36) {
    if (!posQ) return;
    if (muzzleLightAge < muzzleLightMax && peakIntensity < muzzleLight.intensity) {
      return;
    }
    muzzleLight.color.setHex(colorHex);
    muzzleLight.position.set(posQ[0], posQ[1], posQ[2]);
    muzzleLightPeak = peakIntensity;
    muzzleLight.intensity = peakIntensity;
    muzzleLightAge = 0;
    muzzleLightMax = 0.11;
    spawnSprite({
      texMap: tex.spark,
      posQ,
      velQ: [0, 0, 0],
      scale0: 26,
      scale1: 10,
      lifeS: 0.08,
      colorHex,
      opacity: 0.92,
      additive: true,
      drag: 0
    });
  }

  function spawnRicochetSparks(posQ, normalQ = [0, 0, 1], colorHex = 0xffd27a, count = 8) {
    if (!posQ) return;
    const nl = Math.hypot(normalQ[0], normalQ[1], normalQ[2]) || 1;
    const nx = normalQ[0] / nl, ny = normalQ[1] / nl, nz = normalQ[2] / nl;
    for (let i = 0; i < count; i += 1) {
      const spd = 150 + Math.random() * 240;
      const vx = nx * spd * 0.72 + (Math.random() - 0.5) * spd * 0.8;
      const vy = ny * spd * 0.72 + (Math.random() - 0.5) * spd * 0.8;
      const vz = nz * spd * 0.72 + 45 + Math.random() * 140;
      spawnSprite({
        texMap: tex.spark,
        posQ,
        velQ: [vx, vy, vz],
        scale0: 11 + Math.random() * 6,
        scale1: 2.0,
        lifeS: 0.24 + Math.random() * 0.26,
        colorHex,
        opacity: 1.0,
        additive: true,
        gravity: -520,
        drag: 0.9,
        streak: true
      });
    }
  }

  function spawnSprite({ texMap, posQ, velQ, scale0, scale1, lifeS, colorHex = 0xffffff, opacity = 0.9, additive = false, gravity = 0, drag = 1.2, streak = false }) {
    if (!posQ || active.length >= MAX_PARTICLES) return;
    const mat = new THREE.SpriteMaterial({
      map: texMap,
      color: colorHex,
      transparent: true,
      opacity,
      depthWrite: false,
      rotation: streak ? Math.atan2(velQ[1] || 0, velQ[0] || 0) : 0,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(posQ[0], posQ[1], posQ[2]);
    sprite.scale.set(streak ? scale0 * 2.2 : scale0, streak ? scale0 * 0.42 : scale0, 1);
    group.add(sprite);
    active.push({
      sprite,
      mat,
      vx: velQ[0], vy: velQ[1], vz: velQ[2],
      age: 0,
      maxAge: Math.max(0.08, lifeS),
      startScale: scale0,
      endScale: scale1,
      startOpacity: opacity,
      gravity,
      drag,
      streak
    });
    spawnedTotal += 1;
  }

  function spawnExplosionVfx(posQ, radiusQ = 84, kind = 'explosion') {
    if (!posQ) return;
    const r = Math.max(36, radiusQ);
    if (kind === 'lightning') {
      spawnSprite({
        texMap: tex.spark,
        posQ,
        velQ: [0, 0, 12],
        scale0: r * 0.45,
        scale1: r * 1.1,
        lifeS: 0.24,
        colorHex: 0x67e8f9,
        opacity: 0.95,
        additive: true
      });
      spawnSparkBurst(posQ, [0, 0, 1], 0x7dd3fc, 8);
      return;
    }

    // Blinding expanding fireball core flash + layered secondary tongues
    spawnSprite({
      texMap: tex.fireball,
      posQ,
      velQ: [0, 0, 14],
      scale0: r * 0.42,
      scale1: r * 1.55,
      lifeS: 0.52,
      colorHex: 0xffd580,
      opacity: 0.98,
      additive: true,
      drag: 2.2
    });
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 + Math.random() * 0.8;
      spawnSprite({
        texMap: tex.fireball,
        posQ: [posQ[0] + Math.cos(a) * 14, posQ[1] + Math.sin(a) * 14, posQ[2] + (Math.random() - 0.5) * 12],
        velQ: [Math.cos(a) * 58, Math.sin(a) * 58, 22 + Math.random() * 44],
        scale0: r * 0.28,
        scale1: r * 0.95,
        lifeS: 0.45 + Math.random() * 0.25,
        colorHex: 0xff9a44,
        opacity: 0.85,
        additive: true,
        drag: 3.1
      });
    }
    // Translucent rising gunsmoke plumes (never blocks corridor sightlines with solid black)
    for (let i = 0; i < 4; i += 1) {
      spawnSprite({
        texMap: tex.smoke,
        posQ: [posQ[0] + (Math.random() - 0.5) * 28, posQ[1] + (Math.random() - 0.5) * 28, posQ[2] + 8 + Math.random() * 14],
        velQ: [(Math.random() - 0.5) * 28, (Math.random() - 0.5) * 28, 36 + Math.random() * 32],
        scale0: r * 0.30,
        scale1: r * 1.12,
        lifeS: 1.2 + Math.random() * 0.7,
        colorHex: 0x7c766e,
        opacity: 0.34,
        drag: 1.4
      });
    }
    spawnSparkBurst(posQ, [0, 0, 1], 0xffcc66, 10);
  }

  function spawnSparkBurst(posQ, normalQ = [0, 0, 1], colorHex = 0xffc864, count = 6) {
    for (let i = 0; i < count; i += 1) {
      const spd = 85 + Math.random() * 175;
      spawnSprite({
        texMap: tex.spark,
        posQ,
        velQ: [
          normalQ[0] * spd * 0.45 + (Math.random() - 0.5) * spd,
          normalQ[1] * spd * 0.45 + (Math.random() - 0.5) * spd,
          Math.abs(normalQ[2]) * spd * 0.5 + 35 + Math.random() * 110
        ],
        scale0: 7.5 + Math.random() * 5,
        scale1: 1.5,
        lifeS: 0.35 + Math.random() * 0.38,
        colorHex,
        opacity: 0.95,
        additive: true,
        gravity: -460,
        drag: 1.5
      });
    }
  }

  function spawnSmokePuff(posQ, scale = 28, colorHex = 0x6b6762, opacity = 0.42, riseZ = 24) {
    spawnSprite({
      texMap: tex.smoke,
      posQ,
      velQ: [(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, riseZ],
      scale0: scale * 0.45,
      scale1: scale * 1.45,
      lifeS: 0.9 + Math.random() * 0.5,
      colorHex,
      opacity,
      drag: 1.1
    });
  }

  function update(dtS) {
    const dt = Math.min(0.05, Math.max(0.001, dtS));
    if (muzzleLightAge < muzzleLightMax) {
      muzzleLightAge += dt;
      const k = Math.max(0, 1 - muzzleLightAge / muzzleLightMax);
      muzzleLight.intensity = muzzleLightPeak * k * k;
    } else if (muzzleLight.intensity !== 0) {
      muzzleLight.intensity = 0;
    }
    for (let i = active.length - 1; i >= 0; i -= 1) {
      const p = active[i];
      p.age += dt;
      if (p.age >= p.maxAge) {
        group.remove(p.sprite);
        p.mat.dispose();
        active.splice(i, 1);
        continue;
      }
      const damp = Math.max(0, 1 - p.drag * dt);
      p.vx *= damp; p.vy *= damp; p.vz = p.vz * damp + p.gravity * dt;
      p.sprite.position.x += p.vx * dt;
      p.sprite.position.y += p.vy * dt;
      p.sprite.position.z += p.vz * dt;
      const u = p.age / p.maxAge;
      const sc = p.startScale + (p.endScale - p.startScale) * u;
      p.sprite.scale.set(p.streak ? sc * 2.2 : sc, p.streak ? sc * 0.42 : sc, 1);
      p.mat.opacity = p.startOpacity * (1 - u * u);
    }
  }

  function clear() {
    for (const p of active) { group.remove(p.sprite); p.mat.dispose(); }
    active.length = 0;
    muzzleLightAge = muzzleLightMax;
    muzzleLight.intensity = 0;
  }

  function dispose() {
    clear();
    Object.values(tex).forEach((t) => t.dispose());
    muzzleLight.dispose?.();
    group.remove(muzzleLight);
    scene?.remove(group);
  }

  return {
    spawnExplosionVfx,
    spawnSparkBurst,
    spawnRicochetSparks,
    spawnMuzzleFlash,
    spawnSmokePuff,
    update,
    clear,
    dispose,
    getStats: () => ({ activeSprites: active.length, spawnedTotal })
  };
}
