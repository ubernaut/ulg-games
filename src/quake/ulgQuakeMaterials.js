// ULG2 Gate 1-2 Material Mapping & PBR Parameter Bridge for ULG-Quake
// (`src/quake/ulgQuakeMaterials.js`).
//
// Maps every Quake BSP texture name & alias model to a real ULG Gate 1-2 material
// from `QUAKE_MATERIALS` (zero hardcoded densities, moduli, melting points, or colors).

import {
  QUAKE_MATERIALS,
  computeFractureToughnessScale,
  createGameMaterialBank
} from '../shared/ulgMaterialLibrary.js';

export const QUAKE_UNITS_PER_METER = 37.5;
export const METERS_PER_QUAKE_UNIT = 1.0 / QUAKE_UNITS_PER_METER;

let _cachedBank = null;
export function getQuakeMaterialBank() {
  if (!_cachedBank) {
    _cachedBank = createGameMaterialBank(QUAKE_MATERIALS);
  }
  return _cachedBank;
}

// Coordinate conversion:
// Quake world:  X = forward, Y = left, Z = up (units)
// ULG SI world: X = right, Y = up, Z = backward (meters)
// Exact orthonormal right-handed rotation:
//   ulg.x = -quake.y / 37.5
//   ulg.y =  quake.z / 37.5
//   ulg.z = -quake.x / 37.5
export function quakeToUlgPos(qVec, originOffsetQ = [0, 0, 0]) {
  const dx = (Number(qVec?.[0]) || 0) - (originOffsetQ[0] || 0);
  const dy = (Number(qVec?.[1]) || 0) - (originOffsetQ[1] || 0);
  const dz = (Number(qVec?.[2]) || 0) - (originOffsetQ[2] || 0);
  return [
    -dy * METERS_PER_QUAKE_UNIT,
    dz * METERS_PER_QUAKE_UNIT,
    -dx * METERS_PER_QUAKE_UNIT
  ];
}

export function ulgToQuakePos(uVec, originOffsetQ = [0, 0, 0]) {
  const x = Number(uVec?.[0]) || 0;
  const y = Number(uVec?.[1]) || 0;
  const z = Number(uVec?.[2]) || 0;
  return [
    -z * QUAKE_UNITS_PER_METER + (originOffsetQ[0] || 0),
    -x * QUAKE_UNITS_PER_METER + (originOffsetQ[1] || 0),
    y * QUAKE_UNITS_PER_METER + (originOffsetQ[2] || 0)
  ];
}

export function quakeDirToUlgDir(qDir) {
  const x = Number(qDir?.[0]) || 0;
  const y = Number(qDir?.[1]) || 0;
  const z = Number(qDir?.[2]) || 0;
  const l = Math.hypot(x, y, z) || 1;
  return [-y / l, z / l, -x / l];
}

/**
 * Deterministically classify a Quake BSP texture name to a real ULG Gate 1-2 material key.
 */
export function resolveQuakeTextureMaterialKey(textureName = '') {
  const name = String(textureName || '').toLowerCase().trim();
  if (!name) return 'KAlSi3O8';

  if (name.includes('lava')) return 'FeMgSiO4';        // Molten basalt magma
  if (name.includes('slime')) return 'Na';             // Reactive caustic alkali slime
  if (name.includes('water') || name.includes('wat') || name.startsWith('*04')) return 'H2O';
  if (name.includes('sky')) return 'SiO2';
  if (name.includes('tele')) return 'Al';

  if (name.includes('glass') || name.includes('win') || name.includes('window')) return 'SiO2';
  if (name.includes('gold') || name.includes('gkey') || name.includes('rune')) return 'Au';
  if (name.includes('cop') || name.includes('bronze') || name.includes('brass')) return 'Cu';
  if (
    name.includes('wood') || name.includes('crate') || name.includes('box') ||
    name.includes('timber') || name.includes('plank')
  ) return 'C10H14O5';
  if (
    name.includes('metal') || name.includes('mmet') || name.includes('plat') ||
    name.includes('door') || name.includes('lift') || name.includes('grate') ||
    name.includes('tech') || name.includes('comp') || name.includes('switch') ||
    name.includes('button') || name.includes('trigger')
  ) return 'Fe';
  if (name.includes('lead') || name.includes('ammo')) return 'Pb';
  if (name.includes('brick') || name.includes('wbrick')) return 'Al2FeSi4O13';
  if (
    name.includes('conc') || name.includes('floor') || name.includes('tile') ||
    name.includes('ground') || name.includes('city') || name.includes('cwall')
  ) return 'Ca3SiO5';
  if (name.includes('lime') || name.includes('marble') || name.includes('trim')) return 'CaCO3';
  if (name.includes('basalt') || name.includes('dark') || name.includes('rock') || name.includes('cave')) return 'FeMgSiO4';
  if (name.includes('coal') || name.includes('soot')) return 'C';
  return 'KAlSi3O8';
}

export function resolveQuakeEntityMaterialKey(modelName = '') {
  const n = String(modelName || '').toLowerCase();
  if (n.includes('explobox') || n.includes('barrel')) return 'Na';
  if (n.includes('g_rock') || n.includes('rocket') || n.includes('grenade')) return 'Fe';
  if (n.includes('armor') || n.includes('knight') || n.includes('enforcer') || n.includes('soldier')) return 'Fe';
  if (n.includes('gold') || n.includes('key') || n.includes('suit')) return 'Au';
  if (n.includes('health') || n.includes('med') || n.includes('crate') || n.includes('box')) return 'C10H14O5';
  if (n.includes('shell') || n.includes('nail') || n.includes('cell')) return 'Cu';
  if (n.includes('w_') || n.includes('v_')) return 'Fe';
  return 'Fe';
}

/**
 * Compute fracture threshold energy density (J/m^3) for a Quake texture's real ULG material.
 * Brittle glass (SiO2) and timber (C10H14O5) break cleanly under far less blast stress than steel (Fe) or tungsten (W).
 */
export function getQuakeMaterialDestructionStats(textureName = '') {
  const bank = getQuakeMaterialBank();
  const key = resolveQuakeTextureMaterialKey(textureName);
  const info = bank.getMaterialInfo(key);
  const name = String(textureName || '').toLowerCase();
  const isLiquid = name.startsWith('*') && (name.includes('water') || name.includes('lava') || name.includes('slime'));
  const isSky = name.includes('sky');
  const toughness = computeFractureToughnessScale(info);
  // Real base HP proportional to ULG material fracture toughness (metals & granite >> wood >> glass)
  const baseHealth = Math.max(20, Math.min(2400, toughness * 0.0022));
  return {
    key,
    info,
    isLiquid,
    isSky,
    destructible: !isSky && !isLiquid,
    baseTempK: name.includes('lava') ? 1550.0 : 293.15,
    toughnessJPerM3: toughness,
    baseHealth
  };
}
