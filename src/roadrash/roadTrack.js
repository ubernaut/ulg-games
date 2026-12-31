// Deterministic 3D Spline Highway & Biome Generator for ULG-Rash (`src/roadrash/roadTrack.js`).
//
// Builds classic Road Rash sweeping S-curves, rolling hills/jump crests, wet H2O puddles,
// destructible wooden fences (C10H14O5), concrete jersey barriers (Ca3SiO5), and biome props.
// Pure JS (zero DOM/WebGPU deps) so unit tests verify every track contract directly.

export const ROAD_WIDTH_M = 13.5;
export const ROAD_HALF_WIDTH_M = ROAD_WIDTH_M * 0.5;
export const ROAD_SHOULDER_M = 2.8;
export const TRACK_STEP_M = 4.0;
export const PACIFIC_OCEAN_Y = -1.5;
export const PACIFIC_LEFT_SKIRT_M = 42;
export const PACIFIC_RIGHT_BLUFF_M = 74;

export const ROAD_TRACK_ORDER = Object.freeze(['pacific', 'sierra', 'redwood']);

export const ROAD_TRACKS = Object.freeze({
  pacific: Object.freeze({
    id: 'pacific',
    name: 'Pacific Coast Highway',
    lengthM: 4500,
    prizeCash: 600,
    skyTop: 0x1d4ed8,
    skyHorizon: 0xfdba74,
    fogHex: 0xe8cca6,
    groundHex: 0x8b7e5b,
    cliffHex: 0x7c6f5d,
    hasOcean: true,
    baseElevationM: 16.0,
    treeKind: 'palm',
    sunHex: 0xfff0d4,
    curveAmp1: 0.0082,
    curveAmp2: 0.0046,
    hillAmp1: 8.5,
    hillAmp2: 4.8,
    seed: 101
  }),
  sierra: Object.freeze({
    id: 'sierra',
    name: 'Sierra Nevada Pass',
    lengthM: 4500,
    prizeCash: 900,
    skyTop: 0x0f172a,
    skyHorizon: 0xf97316,
    fogHex: 0xd6a67d,
    groundHex: 0xa45b38,
    cliffHex: 0x843b24,
    hasOcean: false,
    treeKind: 'cactus',
    sunHex: 0xffd19b,
    curveAmp1: 0.0108,
    curveAmp2: 0.0062,
    hillAmp1: 11.2,
    hillAmp2: 6.0,
    seed: 207
  }),
  redwood: Object.freeze({
    id: 'redwood',
    name: 'Redwood Highway',
    lengthM: 4500,
    prizeCash: 1200,
    skyTop: 0x064e3b,
    skyHorizon: 0x99d5c9,
    fogHex: 0x749c90,
    groundHex: 0x3b4d2b,
    cliffHex: 0x4b4238,
    hasOcean: false,
    treeKind: 'redwood',
    sunHex: 0xe6f7da,
    curveAmp1: 0.0096,
    curveAmp2: 0.0055,
    hillAmp1: 9.8,
    hillAmp2: 5.4,
    seed: 319
  })
});

function hash1(n, seed) {
  const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Generate a complete sampled 3D spline track with curvature, elevation, puddles,
 * destructible wooden fence posts, jersey barriers, and roadside signs.
 */
export function buildRoadTrack(trackId = 'pacific') {
  const spec = ROAD_TRACKS[trackId] || ROAD_TRACKS.pacific;
  const count = Math.floor(spec.lengthM / TRACK_STEP_M) + 1;
  const samples = new Array(count);

  let x = 0;
  let z = 0;
  let yaw = 0;

  for (let i = 0; i < count; i += 1) {
    const s = i * TRACK_STEP_M;
    // Keep launch straight smooth for first 120 m and finish straight clear for last 120 m
    const env = Math.min(1, s / 120, Math.max(0.2, (spec.lengthM - s) / 140));
    const curvature = env * (
      Math.sin(s * 0.0041 + spec.seed * 0.1) * spec.curveAmp1 +
      Math.sin(s * 0.0112 + spec.seed * 0.37) * spec.curveAmp2
    );
    const y = (spec.baseElevationM || 0) + env * (
      Math.sin(s * 0.0085 + spec.seed * 0.2) * spec.hillAmp1 +
      Math.sin(s * 0.0235 + spec.seed * 0.45) * spec.hillAmp2
    );
    const dyDs = env * (
      Math.cos(s * 0.0085 + spec.seed * 0.2) * spec.hillAmp1 * 0.0085 +
      Math.cos(s * 0.0235 + spec.seed * 0.45) * spec.hillAmp2 * 0.0235
    );
    const pitch = Math.atan(dyDs);

    samples[i] = {
      s,
      x,
      y,
      z,
      yaw,
      pitch,
      curvature,
      slope: dyDs
    };

    yaw += curvature * TRACK_STEP_M;
    x += Math.sin(yaw) * TRACK_STEP_M;
    z -= Math.cos(yaw) * TRACK_STEP_M;
  }

  // Deterministic wet H2O puddles (lower friction!) & gravel/oil patches
  const puddles = [];
  for (let s = 210; s < spec.lengthM - 160; s += 260) {
    const r = hash1(s, spec.seed);
    if (r < 0.72) {
      puddles.push({
        sStart: s,
        sEnd: s + 22 + r * 18,
        laneOffset: (hash1(s + 9, spec.seed) - 0.5) * 7.2,
        halfWidth: 2.3 + hash1(s + 17, spec.seed) * 1.1
      });
    }
  }

  // Destructible roadside props: wooden fence rails (C10H14O5), concrete barriers (Ca3SiO5), signs
  const props = [];
  let propId = 1;
  for (let s = 48; s < spec.lengthM - 40; s += 22) {
    const smp = samples[Math.min(count - 1, Math.floor(s / TRACK_STEP_M))];
    const r = hash1(s, spec.seed + 5);
    const side = r < 0.5 ? -1 : 1;
    // Left side ocean guardrail on Pacific Coast; alternating fences/barriers elsewhere
    const isBarrier = spec.hasOcean && side === -1 ? true : (Math.abs(smp.curvature) > 0.0052);
    if (isBarrier) {
      props.push({
        id: propId++,
        kind: 'barrier',
        matKey: 'Ca3SiO5',
        s,
        lateral: side * (ROAD_HALF_WIDTH_M + 1.15),
        broken: false
      });
    } else if (r > 0.36) {
      props.push({
        id: propId++,
        kind: 'fence',
        matKey: 'C10H14O5',
        s,
        lateral: side * (ROAD_HALF_WIDTH_M + 1.5),
        broken: false
      });
    }
    if (Math.abs(smp.curvature) > 0.0065 && (s % 44 === 4 || s % 44 === 26)) {
      props.push({
        id: propId++,
        kind: 'sign',
        matKey: 'Fe',
        s,
        lateral: (smp.curvature > 0 ? -1 : 1) * (ROAD_HALF_WIDTH_M + 2.2),
        broken: false
      });
    }
  }

  return {
    ...spec,
    samples,
    puddles,
    props
  };
}

/**
 * Sample track frame, slope, curvature & real surface material friction at distance `s` & `lateral`.
 */
export function sampleTrackAt(track, sRaw, lateral = 0) {
  const s = Math.max(0, Math.min(track.lengthM, Number(sRaw) || 0));
  const f = s / TRACK_STEP_M;
  const i0 = Math.min(track.samples.length - 2, Math.floor(f));
  const i1 = i0 + 1;
  const t = Math.max(0, Math.min(1, f - i0));
  const a = track.samples[i0];
  const b = track.samples[i1];

  const x = a.x + (b.x - a.x) * t;
  const y = a.y + (b.y - a.y) * t;
  const z = a.z + (b.z - a.z) * t;
  const yaw = a.yaw + (b.yaw - a.yaw) * t;
  const pitch = a.pitch + (b.pitch - a.pitch) * t;
  const curvature = a.curvature + (b.curvature - a.curvature) * t;
  const slope = a.slope + (b.slope - a.slope) * t;

  // Off-road gravel/sand shoulder vs basalt asphalt vs wet H2O puddle
  const absLat = Math.abs(lateral);
  let surfaceMatKey = 'FeMgSiO4';
  let frictionCoeff = 0.94;
  let hasPuddle = false;

  if (absLat > ROAD_HALF_WIDTH_M) {
    surfaceMatKey = 'SiO2';
    frictionCoeff = 0.56;
  } else {
    for (let i = 0; i < track.puddles.length; i += 1) {
      const p = track.puddles[i];
      if (s >= p.sStart && s <= p.sEnd && Math.abs(lateral - p.laneOffset) <= p.halfWidth) {
        surfaceMatKey = 'H2O';
        frictionCoeff = 0.42;
        hasPuddle = true;
        break;
      }
    }
  }

  // Right-hand basis vector perpendicular to forward `(sin(yaw), 0, -cos(yaw))`
  const rightX = Math.cos(yaw);
  const rightZ = Math.sin(yaw);

  return {
    s,
    x: x + rightX * lateral,
    centerX: x,
    y,
    z: z + rightZ * lateral,
    centerZ: z,
    yaw,
    pitch,
    curvature,
    slope,
    rightX,
    rightZ,
    fwdX: Math.sin(yaw),
    fwdZ: -Math.cos(yaw),
    surfaceMatKey,
    frictionCoeff,
    hasPuddle
  };
}
