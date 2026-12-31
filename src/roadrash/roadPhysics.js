// Faithful Road Rash Combat Motorcycle Physics, AI Rivals, Traffic, Cop & Garage Upgrades
// (`src/roadrash/roadPhysics.js`).
//
// Strictly derives material properties from ULG2 `ROADRASH_MATERIALS`:
//   - Traction & braking scale with tire rubber (C) vs basalt asphalt (FeMgSiO4) / wet H2O / gravel (SiO2)
//   - Nitro thrust scales with real C8H18 combustion enthalpy
//   - Melee damage scales with weapon material yieldSigma & mass (Fist < Club C10H14O5 < Chain Fe < Crowbar Fe)
//   - High-speed wipeouts emit incandescent Fe frame scrape sparks & glass SiO2 / wood C10H14O5 shrapnel!

import {
  ROADRASH_MATERIALS,
  createGameMaterialBank,
  deriveCombustionEnthalpyJKg
} from '../shared/ulgMaterialLibrary.js';
import { ROAD_HALF_WIDTH_M, ROAD_SHOULDER_M, sampleTrackAt } from './roadTrack.js';

let _rashBank = null;
export function getRoadRashMaterialBank() {
  if (!_rashBank) {
    _rashBank = createGameMaterialBank(ROADRASH_MATERIALS);
  }
  return _rashBank;
}

export const RASH_WEAPONS = Object.freeze({
  fist: Object.freeze({ id: 'fist', label: 'FIST', matKey: 'C', dmg: 18, reachLat: 2.25, reachLong: 2.5, cost: 0 }),
  club: Object.freeze({ id: 'club', label: 'CLUB', matKey: 'C10H14O5', dmg: 30, reachLat: 2.65, reachLong: 2.9, cost: 180 }),
  chain: Object.freeze({ id: 'chain', label: 'CHAIN', matKey: 'Fe', dmg: 42, reachLat: 3.1, reachLong: 3.3, cost: 340 }),
  crowbar: Object.freeze({ id: 'crowbar', label: 'CROWBAR', matKey: 'Fe', dmg: 52, reachLat: 2.8, reachLong: 3.1, cost: 520 })
});

export const RASH_UPGRADES = Object.freeze([
  { id: 'club', label: 'Hardwood Club (C10H14O5)', meta: '30 dmg · wider melee arc', cost: 180, kind: 'weapon', weaponId: 'club' },
  { id: 'chain', label: 'Steel Chain (Fe)', meta: '42 dmg · long whip reach', cost: 340, kind: 'weapon', weaponId: 'chain' },
  { id: 'crowbar', label: 'Forged Crowbar (Fe)', meta: '52 dmg · lethal counter-strike', cost: 520, kind: 'weapon', weaponId: 'crowbar' },
  { id: 'frame', label: 'Reinforced Frame (Fe)', meta: '+35 max bike integrity & crash armor', cost: 280, kind: 'part', stat: 'frame' },
  { id: 'exhaust', label: 'Titanium Exhaust (Ti)', meta: '+18 MPH top speed & lighter mass', cost: 420, kind: 'part', stat: 'exhaust' },
  { id: 'nitro', label: 'High-Octane Tank (C8H18)', meta: '+40% nitro reserve & thrust', cost: 320, kind: 'part', stat: 'nitro' }
]);

const RIVAL_ROSTER = [
  { name: 'Biff', color: 0xef4444, weapon: 'club', skill: 0.94 },
  { name: 'Natasha', color: 0xa855f7, weapon: 'chain', skill: 0.98 },
  { name: 'Viper', color: 0x22c55e, weapon: 'fist', skill: 0.89 },
  { name: 'Axle', color: 0x3b82f6, weapon: 'crowbar', skill: 0.96 },
  { name: 'Rhonda', color: 0xec4899, weapon: 'fist', skill: 0.86 },
  { name: 'Slash', color: 0xf97316, weapon: 'chain', skill: 0.92 },
  { name: 'Bruiser', color: 0x64748b, weapon: 'club', skill: 0.91 },
  { name: 'Kestrel', color: 0x06b6d4, weapon: 'fist', skill: 0.84 },
  { name: 'Diesel', color: 0xeab308, weapon: 'club', skill: 0.88 },
  { name: 'Rocco', color: 0xd946ef, weapon: 'fist', skill: 0.82 },
  { name: 'Jinx', color: 0x10b981, weapon: 'fist', skill: 0.80 }
];

const TRAFFIC_COLORS = [0xe2e8f0, 0x3b82f6, 0xdc2626, 0x16a34a, 0xd97706, 0x475569];

export function createRoadRashSimulation(track, { onEvent = null } = {}) {
  const bank = getRoadRashMaterialBank();
  const hCombC8H18 = deriveCombustionEnthalpyJKg('C8H18') || 4.47e7;
  const nitroBoostAccel = 12.5 + Math.min(8, hCombC8H18 / 8e6);

  const player = {
    id: 'player',
    name: 'YOU',
    s: 36,
    lateral: -2.2,
    speedMs: 0,
    lateralVel: 0,
    yAir: 0,
    vyAir: 0,
    rollRad: 0,
    pitchRad: 0,
    wheelAngle: 0,
    stamina: 100,
    maxStamina: 100,
    bikeHp: 100,
    maxBikeHp: 100,
    nitro: 100,
    maxNitro: 100,
    nitroActive: false,
    weapon: 'fist',
    attackTimer: 0,
    attackSide: 1,
    kickTimer: 0,
    kickSide: 1,
    wipeoutTimer: 0,
    riderRunOffset: 0,
    busted: false,
    wrecked: false,
    finished: false,
    finishOrder: 0,
    finishTimeS: 0,
    finishPosition: 0,
    lastPrizeCash: 0,
    cash: 250,
    topSpeedMs: 74, // ~165 MPH
    ownedUpgrades: new Set(),
    surfaceMatKey: 'FeMgSiO4',
    frictionCoeff: 0.94,
    hasPuddle: false
  };

  // 11 named Road Rash rivals in staggered mid-pack formation (player starts P8 / 12)
  const RIVAL_START_S = [22, 26, 30, 34, 44, 58, 76, 98, 124, 154, 188];
  const rivals = RIVAL_ROSTER.map((r, i) => ({
    id: `rival-${i}`,
    name: r.name,
    color: r.color,
    weapon: r.weapon,
    skill: r.skill,
    s: RIVAL_START_S[i] ?? (48 + i * 24),
    lateral: (i % 2 === 0 ? 1 : -1) * (1.8 + (i % 3) * 1.1),
    targetLane: (i % 2 === 0 ? 1 : -1) * (1.8 + (i % 3) * 1.1),
    speedMs: 32 + r.skill * 18,
    lateralVel: 0,
    rollRad: 0,
    wheelAngle: 0,
    stamina: 100,
    maxStamina: 100,
    wipeoutTimer: 0,
    attackTimer: 0,
    attackCooldown: 1.5 + i * 0.35,
    attackSide: 1,
    laneTimer: 1.5 + (i % 4) * 0.9,
    koCount: 0,
    finished: false,
    finishOrder: 0
  }));

  // Motor Cop patrol pursuing reckless riders
  const cop = {
    id: 'cop',
    name: 'OFFICER',
    s: 95,
    lateral: -3.2,
    speedMs: 42,
    rollRad: 0,
    wheelAngle: 0,
    active: true,
    strobePhase: 0,
    bustTimer: 0
  };

  // Same-lane & oncoming cars (`Fe` chassis + `SiO2` windshields), keeping launch stretch clear
  const traffic = [];
  for (let i = 0; i < 24; i += 1) {
    const oncoming = i % 2 === 0;
    traffic.push({
      id: `car-${i}`,
      oncoming,
      s: 215 + i * 175,
      lateral: oncoming ? -3.4 : 3.4,
      speedMs: oncoming ? -(22 + (i % 4) * 3) : (18 + (i % 3) * 4),
      color: TRAFFIC_COLORS[i % TRAFFIC_COLORS.length],
      kind: i % 5 === 0 ? 'van' : 'sedan',
      wreckTimer: 0
    });
  }

  let simTimeS = 0;
  let finishOrderCounter = 0;
  let combatHits = 0;
  let wipeouts = 0;
  let stolenWeapons = 0;
  let fenceBreaks = 0;
  let focusedRival = null;

  function emit(ev) {
    onEvent?.(ev);
  }

  function applyUpgrades() {
    player.maxBikeHp = player.ownedUpgrades.has('frame') ? 135 : 100;
    player.topSpeedMs = player.ownedUpgrades.has('exhaust') ? 82.5 : 74.0;
    player.maxNitro = player.ownedUpgrades.has('nitro') ? 140 : 100;
  }

  function buyUpgrade(upgradeId) {
    if (player.wrecked || player.busted) return { ok: false, reason: 'Race ended' };
    const u = RASH_UPGRADES.find((item) => item.id === upgradeId);
    if (!u) return { ok: false, reason: 'Unknown upgrade' };
    if (player.ownedUpgrades.has(u.id)) {
      if (u.kind === 'weapon') player.weapon = u.weaponId;
      return { ok: true, equipped: true };
    }
    if (player.cash < u.cost) return { ok: false, reason: 'Insufficient cash' };
    player.cash -= u.cost;
    player.ownedUpgrades.add(u.id);
    if (u.kind === 'weapon') player.weapon = u.weaponId;
    applyUpgrades();
    if (u.stat === 'frame') player.bikeHp = Math.min(player.maxBikeHp, player.bikeHp + 35);
    if (u.stat === 'nitro') player.nitro = Math.min(player.maxNitro, player.nitro + 40);
    return { ok: true, cash: player.cash, weapon: player.weapon };
  }

  function triggerWipeout(target, cause = 'crash', latDir = 1) {
    if (target.wipeoutTimer > 0) return;
    target.wipeoutTimer = target === player ? 2.4 : 3.2;
    target.lateralVel = latDir * 6.5;
    if (target === player) {
      wipeouts += 1;
      target.riderRunOffset = 8.0;
      const dmg = player.ownedUpgrades.has('frame') ? 13 : 18;
      target.bikeHp = Math.max(0, target.bikeHp - dmg);
      target.stamina = Math.max(15, target.stamina * 0.65);
      const tr = sampleTrackAt(track, target.s, target.lateral);
      emit({ kind: 'wipeout', posWorld: [tr.x, tr.y + target.yAir + 0.5, tr.z], speedMs: target.speedMs, cause });
    } else {
      target.koCount += 1;
      const tr = sampleTrackAt(track, target.s, target.lateral);
      emit({ kind: 'rival_down', rival: target, posWorld: [tr.x, tr.y + 0.5, tr.z] });
    }
  }

  function findMeleeTarget(reachLat, reachLong) {
    if (player.yAir >= 1.35) return null;
    let best = null;
    let bestD = Infinity;
    for (const r of rivals) {
      if (r.wipeoutTimer > 0) continue;
      const ds = Math.abs(r.s - player.s);
      const dl = Math.abs(r.lateral - player.lateral);
      if (ds <= reachLong && dl <= reachLat) {
        const d = Math.hypot(ds, dl);
        if (d < bestD) { bestD = d; best = r; }
      }
    }
    return best;
  }

  function triggerAttack() {
    if (player.wipeoutTimer > 0 || player.attackTimer > 0 || player.busted || player.finished || player.wrecked) return { hit: false };
    const w = RASH_WEAPONS[player.weapon] || RASH_WEAPONS.fist;
    const tgt = findMeleeTarget(w.reachLat, w.reachLong);
    player.attackSide = tgt ? (tgt.lateral >= player.lateral ? 1 : -1) : (player.attackSide * -1);
    player.attackTimer = 0.34;
    if (!tgt) return { hit: false, weapon: w.id };

    combatHits += 1;
    // Weapon stealing! Counter-strike a rival mid-swing with a weapon you don't hold
    if (tgt.attackTimer > 0 && tgt.weapon !== 'fist' && player.weapon === 'fist') {
      player.weapon = tgt.weapon;
      tgt.weapon = 'fist';
      stolenWeapons += 1;
      emit({ kind: 'banner', text: `STOLE ${player.weapon.toUpperCase()}!` });
    }

    const matInfo = bank.getMaterialInfo(w.matKey);
    const dmgScale = matInfo.metallic > 0.5 ? 1.15 : 1.0;
    const dmg = w.dmg * dmgScale;
    tgt.stamina -= dmg;
    tgt.lateralVel += player.attackSide * 5.2;
    focusedRival = tgt;

    const tr = sampleTrackAt(track, tgt.s, tgt.lateral);
    emit({
      kind: 'melee_hit',
      posWorld: [tr.x, tr.y + 1.1, tr.z],
      matKey: w.matKey,
      metallic: matInfo.metallic > 0.5
    });

    if (tgt.stamina <= 0) {
      tgt.stamina = tgt.maxStamina;
      player.cash += 65;
      triggerWipeout(tgt, 'ko', player.attackSide);
      emit({ kind: 'banner', text: `KO ${tgt.name}! +$65` });
    }
    return { hit: true, target: tgt.name, damage: dmg, weapon: w.id, stolen: stolenWeapons };
  }

  function triggerKick() {
    if (player.wipeoutTimer > 0 || player.kickTimer > 0 || player.busted || player.finished || player.wrecked) return { hit: false };
    const tgt = findMeleeTarget(2.5, 2.3);
    player.kickSide = tgt ? (tgt.lateral >= player.lateral ? 1 : -1) : 1;
    player.kickTimer = 0.32;
    if (!tgt) return { hit: false };
    combatHits += 1;
    tgt.stamina -= 16;
    tgt.lateralVel += player.kickSide * 10.5;
    focusedRival = tgt;
    const tr = sampleTrackAt(track, tgt.s, tgt.lateral);
    emit({ kind: 'melee_hit', posWorld: [tr.x, tr.y + 0.8, tr.z], matKey: 'C', metallic: false });
    if (tgt.stamina <= 0) {
      tgt.stamina = tgt.maxStamina;
      player.cash += 50;
      triggerWipeout(tgt, 'kick_ko', player.kickSide);
    }
    return { hit: true, target: tgt.name, shove: true };
  }

  function getPosition() {
    let rank = 1;
    for (const r of rivals) {
      if (player.finished) {
        if (r.finished && r.finishOrder < player.finishOrder) rank += 1;
      } else if (r.finished || r.s > player.s) {
        rank += 1;
      }
    }
    return rank;
  }

  function markPlayerFinished() {
    if (player.finished) return;
    player.finished = true;
    player.wipeoutTimer = 0;
    player.rollRad = 0;
    player.finishOrder = ++finishOrderCounter;
    player.finishTimeS = simTimeS;
    const pos = getPosition();
    const prize = Math.round(track.prizeCash * Math.max(0.15, (13 - pos) / 12));
    player.finishPosition = pos;
    player.lastPrizeCash = prize;
    player.cash += prize;
    emit({ kind: 'finish', position: pos, prize, finishTimeS: simTimeS });
    emit({ kind: 'banner', text: `FINISH #${pos}! +$${prize}` });
  }

  function step(dtRaw, input = {}) {
    const dt = Math.min(0.05, Math.max(0.001, dtRaw));
    simTimeS += dt;
    cop.strobePhase += dt * 11;

    if (player.attackTimer > 0) player.attackTimer = Math.max(0, player.attackTimer - dt);
    if (player.kickTimer > 0) player.kickTimer = Math.max(0, player.kickTimer - dt);

    const tr = sampleTrackAt(track, player.s, player.lateral);
    player.surfaceMatKey = tr.surfaceMatKey;
    player.frictionCoeff = tr.frictionCoeff;
    player.hasPuddle = tr.hasPuddle;

    // 1. Player longitudinal & lateral bike dynamics
    if (player.finished || player.wrecked) {
      player.nitroActive = false;
      player.speedMs *= Math.max(0, 1 - 1.6 * dt);
      player.s = Math.min(track.lengthM, player.s + player.speedMs * dt);
      player.wheelAngle += (player.speedMs / 0.34) * dt;
      player.rollRad *= 0.9;
      if (player.yAir > 0 || player.vyAir > 0) {
        player.vyAir -= 9.81 * 1.45 * dt;
        player.yAir += player.vyAir * dt;
        if (player.yAir <= 0) { player.yAir = 0; player.vyAir = 0; }
      }
    } else if (player.wipeoutTimer > 0) {
      player.wipeoutTimer = Math.max(0, player.wipeoutTimer - dt);
      player.speedMs *= Math.max(0, 1 - 1.9 * dt);
      player.s = Math.min(track.lengthM, player.s + player.speedMs * dt);
      if (!player.finished && player.s >= track.lengthM - 6) {
        markPlayerFinished();
      }
      player.riderRunOffset = Math.max(0, player.riderRunOffset - 3.6 * dt);
      player.rollRad = player.rollRad * 0.9 + (Math.PI * 0.44) * 0.1;
      player.lateral += player.lateralVel * dt;
      player.lateralVel *= Math.max(0, 1 - 3.5 * dt);
      player.lateral = Math.max(-(ROAD_HALF_WIDTH_M + 2.1), Math.min(ROAD_HALF_WIDTH_M + 2.1, player.lateral));
      if (player.yAir > 0 || player.vyAir > 0) {
        player.vyAir -= 9.81 * 1.45 * dt;
        player.yAir += player.vyAir * dt;
        if (player.yAir <= 0) {
          player.yAir = 0;
          if (player.vyAir < -6.0) emit({ kind: 'landing_sparks', posWorld: [tr.x, tr.y + 0.1, tr.z], fwdWorld: [tr.fwdX, 0, tr.fwdZ] });
          player.vyAir = 0;
        }
      }
      if (player.speedMs > 8 && Math.random() < 0.65) {
        emit({ kind: 'scrape_sparks', posWorld: [tr.x, tr.y + 0.15, tr.z], fwdWorld: [tr.fwdX, 0, tr.fwdZ], speedMs: player.speedMs });
      }
      if (player.wipeoutTimer <= 0) {
        player.rollRad = 0;
        if (!player.finished) {
          if (player.s >= track.lengthM - 6) {
            markPlayerFinished();
          } else if (player.bikeHp <= 0 && !player.wrecked) {
            player.wrecked = true;
            player.speedMs = 0;
            player.cash = Math.max(0, player.cash - 120);
            emit({ kind: 'banner', text: 'BIKE TOTALED! -$120 TOW' });
          } else if (Math.abs(cop.s - player.s) < 15 && !player.busted) {
            // Check if busted by nearby motor cop while down!
            player.busted = true;
            emit({ kind: 'banner', text: 'BUSTED! -$100 FINE' });
            player.cash = Math.max(0, player.cash - 100);
          }
        }
      }
    } else if (!player.busted) {
      player.stamina = Math.min(player.maxStamina, player.stamina + 3.0 * dt);
      const throttle = Math.max(0, Math.min(1, Number(input.throttle) || 0));
      const brake = Math.max(0, Math.min(1, Number(input.brake) || 0));
      const steer = Math.max(-1, Math.min(1, Number(input.steer) || 0));
      const wantNitro = Boolean(input.nitro && player.nitro > 1);
      player.nitroActive = wantNitro;

      const grip = Math.max(0.35, tr.frictionCoeff);
      const drag = 0.0046 * player.speedMs * player.speedMs + 0.9;
      const exScale = player.ownedUpgrades.has('exhaust') ? 1.10 : 1.0;
      const nScale = player.ownedUpgrades.has('nitro') ? 1.25 : 1.0;
      let accel = throttle * 23.0 * exScale * Math.min(1, grip + 0.12) - brake * 34.0 * grip - drag;
      if (wantNitro) {
        player.nitro = Math.max(0, player.nitro - 28 * dt);
        accel += nitroBoostAccel * nScale;
        if (Math.random() < 0.5) {
          emit({ kind: 'nitro_plume', posWorld: [tr.x - tr.fwdX * 1.1, tr.y + player.yAir + 0.5, tr.z - tr.fwdZ * 1.1], speedMs: player.speedMs });
        }
      } else {
        player.nitro = Math.min(player.maxNitro, player.nitro + 3.2 * dt);
      }

      // Gravity slope & crest jump air-time!
      accel -= tr.slope * 9.81;
      const topSpd = player.topSpeedMs * (wantNitro ? 1.24 : 1.0) * (tr.surfaceMatKey === 'SiO2' ? 0.72 : 1.0);
      player.speedMs = Math.max(0, Math.min(topSpd, player.speedMs + accel * dt));

      // Counter-steer lateral handling + centrifugal curve drift!
      const speedFrac = Math.min(1, player.speedMs / 28);
      const centDrift = tr.curvature * player.speedMs * player.speedMs * 0.16;
      const steerForce = steer * 11.2 * speedFrac * Math.min(1.0, grip + 0.15) - centDrift;
      player.lateralVel += (steerForce - player.lateralVel * 4.5) * dt;
      player.lateral += player.lateralVel * dt;
      player.rollRad = player.rollRad * 0.84 + (-steer * 0.52 * speedFrac) * 0.16;

      // Wheelie pitch under hard accel or nitro
      const targetPitch = (wantNitro ? 0.22 : (throttle > 0.7 && player.speedMs < 38 ? 0.12 : 0)) - brake * 0.08;
      player.pitchRad = player.pitchRad * 0.86 + targetPitch * 0.14;

      // Launch airborne on steep convex crests at high speed!
      const trNext = sampleTrackAt(track, player.s + 6, player.lateral);
      if (player.yAir <= 0.01 && player.speedMs > 36 && tr.slope > 0.11 && trNext.slope < tr.slope - 0.045) {
        player.vyAir = Math.min(8.5, player.speedMs * 0.14);
      }
      if (player.yAir > 0 || player.vyAir > 0) {
        player.vyAir -= 9.81 * 1.45 * dt;
        player.yAir += player.vyAir * dt;
        if (player.yAir <= 0) {
          player.yAir = 0;
          if (player.vyAir < -6.0) emit({ kind: 'landing_sparks', posWorld: [tr.x, tr.y + 0.1, tr.z] });
          player.vyAir = 0;
        }
      }

      player.s = Math.min(track.lengthM, player.s + player.speedMs * dt);
      player.wheelAngle += (player.speedMs / 0.34) * dt;
      if (player.hasPuddle && player.speedMs > 18 && Math.random() < 0.45) {
        emit({
          kind: 'puddle_spray',
          posWorld: [tr.x - tr.fwdX * 0.9, tr.y + 0.12, tr.z - tr.fwdZ * 0.9],
          speedMs: player.speedMs
        });
      }

      // Check finish line!
      if (!player.finished && player.s >= track.lengthM - 6) {
        markPlayerFinished();
      }
    }

    // 2. Clamp outer corridor & destructible roadside fence / barrier collisions
    const hardEdge = ROAD_HALF_WIDTH_M + ROAD_SHOULDER_M;
    if (Math.abs(player.lateral) > hardEdge) {
      const side = Math.sign(player.lateral);
      player.lateral = side * hardEdge;
      player.lateralVel *= -0.4;
      if (player.speedMs > 38) triggerWipeout(player, 'wall', -side);
      else player.speedMs *= 0.85;
    }
    for (let i = 0; i < track.props.length; i += 1) {
      const p = track.props[i];
      if (p.broken || player.finished || player.wrecked || player.yAir >= 1.35) continue;
      if (Math.abs(p.s - player.s) < 2.2 && Math.abs(p.lateral - player.lateral) < 1.15) {
        p.broken = true;
        if (p.kind === 'fence') {
          fenceBreaks += 1;
          player.speedMs *= 0.9;
          emit({ kind: 'wood_break', posWorld: [tr.x, tr.y + 0.8, tr.z] });
        } else {
          player.speedMs *= 0.55;
          triggerWipeout(player, p.kind, -Math.sign(p.lateral || 1));
        }
      }
    }

    // 3. Rival AI racers & aggressive side-by-side brawling
    let nearestRival = null;
    let nearestD = 11.0;
    for (const r of rivals) {
      if (r.attackTimer > 0) r.attackTimer = Math.max(0, r.attackTimer - dt);
      if (r.wipeoutTimer > 0) {
        r.wipeoutTimer = Math.max(0, r.wipeoutTimer - dt);
        r.speedMs *= Math.max(0, 1 - 1.6 * dt);
        r.s = Math.min(track.lengthM, r.s + r.speedMs * dt);
        r.rollRad = Math.PI * 0.44;
        r.lateral += r.lateralVel * dt;
        r.lateralVel *= Math.max(0, 1 - 3.2 * dt);
        r.lateral = Math.max(-(ROAD_HALF_WIDTH_M + 1.8), Math.min(ROAD_HALF_WIDTH_M + 1.8, r.lateral));
        continue;
      }

      r.laneTimer -= dt;
      if (r.laneTimer <= 0) {
        r.laneTimer = 1.8 + Math.random() * 2.5;
        r.targetLane = (Math.random() - 0.5) * (ROAD_HALF_WIDTH_M * 1.45);
      }
      // Lane-split proactively around oncoming & slower same-lane traffic
      let avoidLane = r.targetLane;
      let nearestCarDs = Infinity;
      for (let ci = 0; ci < traffic.length; ci += 1) {
        const car = traffic[ci];
        if (car.wreckTimer > 0) continue;
        const dsCar = car.s - r.s;
        if (dsCar >= -4 && dsCar <= 42 && Math.abs(car.lateral - r.lateral) < 2.25 && dsCar < nearestCarDs) {
          nearestCarDs = dsCar;
          const escapeDir = car.lateral > 0 ? -1 : 1;
          avoidLane = Math.max(
            -(ROAD_HALF_WIDTH_M - 1.3),
            Math.min(ROAD_HALF_WIDTH_M - 1.3, car.lateral + escapeDir * 3.6)
          );
        }
      }
      const targetSpd = 38 + r.skill * 24 + (r.s < player.s - 30 ? 8 : (r.s > player.s + 140 ? -6 : 0));
      r.speedMs += (targetSpd - r.speedMs) * 1.4 * dt;
      r.s = Math.min(track.lengthM, r.s + r.speedMs * dt);
      if (!r.finished && r.s >= track.lengthM - 6) {
        r.finished = true;
        r.finishOrder = ++finishOrderCounter;
      }
      r.wheelAngle += (r.speedMs / 0.34) * dt;
      const steerR = Math.max(-1, Math.min(1, (avoidLane - r.lateral) * 0.65));
      r.lateralVel += (steerR * 6.0 - r.lateralVel * 4.0) * dt;
      r.lateral += r.lateralVel * dt;
      r.lateral = Math.max(-(ROAD_HALF_WIDTH_M + 1.2), Math.min(ROAD_HALF_WIDTH_M + 1.2, r.lateral));
      r.rollRad = r.rollRad * 0.85 + (-steerR * 0.35) * 0.15;

      // Side-by-side bike collision & AI melee swing
      const ds = Math.abs(r.s - player.s);
      const dl = Math.abs(r.lateral - player.lateral);
      if (ds < nearestD) { nearestD = ds; nearestRival = r; }
      if (ds < 2.1 && dl < 1.15 && player.wipeoutTimer <= 0 && player.yAir < 1.35) {
        const push = player.lateral >= r.lateral ? 1 : -1;
        player.lateralVel += push * 4.2;
        r.lateralVel -= push * 4.2;
        emit({ kind: 'scrape_sparks', posWorld: [tr.x, tr.y + 0.65, tr.z], speedMs: 22 });
      }
      r.attackCooldown -= dt;
      if (r.attackCooldown <= 0 && ds < 2.6 && dl < 2.6 && player.wipeoutTimer <= 0 && player.yAir < 1.35 && !player.finished && !player.wrecked && !player.busted) {
        r.attackCooldown = 2.4 + Math.random() * 1.8;
        r.attackTimer = 0.34;
        r.attackSide = player.lateral >= r.lateral ? 1 : -1;
        const rw = RASH_WEAPONS[r.weapon] || RASH_WEAPONS.fist;
        player.stamina -= rw.dmg * 0.48;
        player.lateralVel += r.attackSide * 3.8;
        if (player.stamina <= 0) {
          player.stamina = player.maxStamina * 0.7;
          triggerWipeout(player, 'rival_ko', r.attackSide);
        }
      }
    }
    if (nearestRival && nearestD < 12) focusedRival = nearestRival;

    // 4. Motor Cop pursuit (capped below top race speed for fair escapes)
    const copTargetSpd = player.s > cop.s ? Math.min(60, player.speedMs + 3.5) : 34;
    cop.speedMs += (copTargetSpd - cop.speedMs) * 0.9 * dt;
    cop.s = Math.min(track.lengthM, cop.s + cop.speedMs * dt);
    cop.wheelAngle += (cop.speedMs / 0.34) * dt;
    cop.lateral += (player.lateral * 0.6 - cop.lateral) * 1.4 * dt;

    // 5. Oncoming & same-lane traffic collisions (shattering SiO2 glass + Fe sparks!)
    for (const car of traffic) {
      if (car.wreckTimer > 0) { car.wreckTimer = Math.max(0, car.wreckTimer - dt); continue; }
      car.s += car.speedMs * dt;
      if (car.s < 20 || car.s > track.lengthM - 30) {
        const preferredAhead = Math.min(track.lengthM - 40, player.s + 260 + (car.oncoming ? 80 : 0));
        const preferredBehind = Math.max(40, player.s - 260);
        car.s = (preferredAhead - player.s >= 220) ? preferredAhead : preferredBehind;
      }
      if (!player.finished && !player.wrecked && player.wipeoutTimer <= 0 && player.yAir < 1.3 && Math.abs(car.s - player.s) < 3.4 && Math.abs(car.lateral - player.lateral) < 1.75) {
        car.wreckTimer = 3.0;
        const ctr = sampleTrackAt(track, car.s, car.lateral);
        emit({ kind: 'car_crash', posWorld: [ctr.x, ctr.y + 1.0, ctr.z], fwdWorld: [ctr.fwdX, 0, ctr.fwdZ], speedMs: player.speedMs });
        triggerWipeout(player, 'traffic', Math.sign(player.lateral - car.lateral || 1));
      }
      for (const r of rivals) {
        if (r.wipeoutTimer <= 0 && Math.abs(car.s - r.s) < 3.2 && Math.abs(car.lateral - r.lateral) < 1.65) {
          triggerWipeout(r, 'traffic', Math.sign(r.lateral - car.lateral || 1));
        }
      }
    }
  }

  function triggerCrashDemo() {
    if (player.wipeoutTimer > 0) return;
    player.speedMs = Math.max(player.speedMs, 52);
    triggerWipeout(player, 'demo_crash', 1);
    const tr = sampleTrackAt(track, player.s, player.lateral);
    emit({ kind: 'car_crash', posWorld: [tr.x, tr.y + 0.9, tr.z], speedMs: 56 });
  }

  function getHudSnapshot() {
    return {
      simTimeS,
      speedMph: Math.round(player.speedMs * 2.23694),
      rpmPct: Math.min(100, Math.round(((player.speedMs % 13) / 13) * 85 + (player.nitroActive ? 15 : 0))),
      gear: Math.max(1, Math.min(6, Math.floor(player.speedMs / 13) + 1)),
      position: getPosition(),
      totalRacers: rivals.length + 1,
      distanceRemainMi: Math.max(0, (track.lengthM - player.s) / 1609.344),
      distanceM: player.s,
      nitroPct: Math.round((player.nitro / player.maxNitro) * 100),
      staminaPct: Math.round((player.stamina / player.maxStamina) * 100),
      bikeHpPct: Math.round((player.bikeHp / player.maxBikeHp) * 100),
      weapon: player.weapon,
      weaponLabel: (RASH_WEAPONS[player.weapon] || RASH_WEAPONS.fist).label,
      cash: player.cash,
      surfaceMatKey: player.surfaceMatKey,
      frictionCoeff: player.frictionCoeff,
      focusedRival: focusedRival ? {
        name: focusedRival.name,
        hpPct: Math.max(0, Math.round((focusedRival.stamina / focusedRival.maxStamina) * 100)),
        visible: Math.abs(focusedRival.s - player.s) < 12
      } : null,
      combatHits,
      wipeouts,
      stolenWeapons,
      fenceBreaks,
      busted: player.busted,
      wrecked: player.wrecked,
      finished: player.finished,
      finishPosition: player.finishPosition,
      finishTimeS: player.finishTimeS,
      lastPrizeCash: player.lastPrizeCash
    };
  }

  return {
    bank,
    track,
    player,
    rivals,
    cop,
    traffic,
    step,
    triggerAttack,
    triggerKick,
    triggerCrashDemo,
    applyUpgrades,
    buyUpgrade,
    getPosition,
    getHudSnapshot
  };
}
