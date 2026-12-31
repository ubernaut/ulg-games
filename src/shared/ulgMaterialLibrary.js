// Shared ULG2 Gate 1-2 Material Library Bridge (`src/shared/ulgMaterialLibrary.js`).
//
// Strictly dogfoods ULG2's canonical material derivation & PBR optics layer:
//   - `@ulg/src/runtime/unified/workshopMaterialPhysics.js`
//   - `@ulg/src/runtime/material/materialPbrOpticsBridge.js`
// Zero hardcoded densities, elastic moduli, melting points, or colors live here.

import {
  WORKSHOP_MATERIAL_CATALOG,
  buildWorkshopMaterialGpuBank,
  deriveCombustionEnthalpyJKg,
  packWorkshopMaterialsAsUnifiedMatRows,
  resolveWorkshopMaterial
} from '@ulg/src/runtime/unified/workshopMaterialPhysics.js';
import {
  resolveAtlasCompoundOpticalClosure,
  resolveSolventIor
} from '@ulg/src/runtime/material/materialPbrOpticsBridge.js';
import {
  discoverReactionCandidates
} from '@ulg/src/runtime/chemistry/reactionCandidates.js';

export const QUAKE_MATERIALS = Object.freeze([
  'KAlSi3O8',     // 0: Granite stone walls/arches
  'FeMgSiO4',     // 1: Basalt / molten magma-lava when T > T_melt
  'Al2FeSi4O13',  // 2: Fired clay brick
  'Ca3SiO5',      // 3: Concrete floors/foundations
  'CaCO3',        // 4: Limestone masonry
  'C10H14O5',     // 5: Timber wood crates/doors
  'Fe',           // 6: Iron/steel plates, barrels, lifts
  'Cu',           // 7: Copper pipes/trim
  'Au',           // 8: Gold ornaments/keys
  'SiO2',         // 9: Silica glass / brittle windows
  'H2O',          // 10: Water pools (refractive IOR from ULG)
  'Na',           // 11: Reactive alkali core (slime/explosive barrels)
  'C',            // 12: Carbon / graphite / soot
  'W',            // 13: Tungsten heavy armor / outer hull
  'Pb',           // 14: Lead shielding / ammo casings
  'Al',           // 15: Aluminum tech panels
  'Ti',           // 16: Titanium reinforced frames
  'Ag',           // 17: Silver conductive relays
  'C8H18'         // 18: Hydrocarbon fuel drums
]);

export const VOXELCRAFT_MATERIALS = Object.freeze([
  'KAlSi3O8',     // 1: Granite
  'FeMgSiO4',     // 2: Basalt (and magma at T > T_melt)
  'Al2FeSi4O13',  // 3: Clay / Terracotta soil
  'CaCO3',        // 4: Limestone
  'Ca3SiO5',      // 5: Concrete
  'SiO2',         // 6: Silica sand / glass
  'C10H14O5',     // 7: Timber wood
  'C',            // 8: Coal / graphite
  'H2O',          // 9: Water / ice (phase depends on T vs T_melt)
  'Fe2O3',        // 10: Hematite iron ore
  'Fe',           // 11: Iron metal
  'Cu',           // 12: Copper metal
  'Au',           // 13: Gold metal
  'Sn',           // 14: Tin metal
  'Pb',           // 15: Lead metal
  'Al',           // 16: Aluminum metal
  'W',            // 17: Tungsten bedrock
  'Na',           // 18: Reactive sodium
  'NaCl',         // 19: Halite salt crystal
  'Al2O3',        // 20: Alumina ceramic
  'Ti',           // 21: Titanium alloy ore/metal
  'Ag',           // 22: Silver metal
  'Zn',           // 23: Zinc metal
  'SiC',          // 24: Silicon carbide refractory/tool
  'MgO',          // 25: Magnesia brick
  'C8H18'         // 26: Refined hydrocarbon fuel
]);

export const FORTRESS_MATERIALS = Object.freeze([
  'KAlSi3O8',     // 1: Granite mountain rock
  'FeMgSiO4',     // 2: Basalt / magma when T > T_melt
  'Al2FeSi4O13',  // 3: Clay / soil floor
  'CaCO3',        // 4: Limestone strata
  'Fe2O3',        // 5: Hematite iron ore vein
  'Cu',           // 6: Native copper vein
  'Sn',           // 7: Tin ore / metal
  'Au',           // 8: Gold vein
  'C',            // 9: Coal seam (fuel)
  'C10H14O5',     // 10: Timber wood
  'H2O',          // 11: Aquifer / river water / ice
  'Fe',           // 12: Forged iron / support beams
  'SiO2',         // 13: Silica sand / quartz glass / obsidian
  'Al2O3',        // 14: Alumina refractory brick (forge hearth)
  'W',            // 15: Tungsten deep bedrock
  'Na',           // 16: Reactive alkali deposit
  'Ti',           // 17: Titanium deep seam
  'Ag',           // 18: Silver vein
  'Zn',           // 19: Zinc seam (brass alloying)
  'SiC'           // 20: Silicon carbide masterwork masonry
]);

export const ROADRASH_MATERIALS = Object.freeze([
  'FeMgSiO4',     // 0: Basalt asphalt road surface
  'Ca3SiO5',      // 1: Concrete jersey barriers & curbs
  'C',            // 2: Carbon-black vulcanized rubber tires
  'Fe',           // 3: Steel bike frame, chains, crowbars, cars & guardrails
  'Al',           // 4: Aluminum alloy fairings & rims
  'Ti',           // 5: Titanium exhaust & upgraded forks
  'C8H18',        // 6: High-octane gasoline / nitro boost fuel
  'SiO2',         // 7: Shattering automotive windshield glass & sand shoulder
  'C10H14O5',     // 8: Destructible wooden roadside fences & clubs
  'Cu',           // 9: Copper electrical / spark trim
  'H2O',          // 10: Wet road puddles (reduced traction)
  'Au'            // 11: Gold trophy / exhaust heat-shield trim
]);

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function srgbChannelToHexByte(lin) {
  const c = clamp(lin, 0, 1);
  const srgb = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  return Math.round(clamp(srgb, 0, 1) * 255).toString(16).padStart(2, '0');
}

function linearRgbToHex(rgb) {
  if (!Array.isArray(rgb) || rgb.length < 3) return '#888888';
  return `#${srgbChannelToHexByte(rgb[0])}${srgbChannelToHexByte(rgb[1])}${srgbChannelToHexByte(rgb[2])}`;
}

function deriveIorFromF0(f0Rgb, key) {
  const lower = String(key || '').toLowerCase();
  if (lower === 'h2o') return resolveSolventIor('H2O');
  const atlas = resolveAtlasCompoundOpticalClosure(key);
  if (atlas && Number.isFinite(atlas.refractiveIndex550Nm) && atlas.refractiveIndex550Nm >= 1.05) {
    return atlas.refractiveIndex550Nm;
  }
  const f0Avg = clamp(
    ((Number(f0Rgb?.[0]) || 0.04) + (Number(f0Rgb?.[1]) || 0.04) + (Number(f0Rgb?.[2]) || 0.04)) / 3,
    0.005,
    0.35
  );
  const sq = Math.sqrt(f0Avg);
  return clamp((1 + sq) / Math.max(0.05, 1 - sq), 1.05, 2.8);
}

/**
 * Create a GPU-ready ULG2 Gate 1-2 material bank containing both:
 * - `workshopBank` (48-float/192B WorkshopMatRow metadata & packed array)
 * - `unifiedPacked` (32-float/128B UnifiedMatRow array matching `unifiedAbi.js`)
 * - `rows` (rich metadata records derived strictly from ULG2)
 */
export function createGameMaterialBank(materialKeys) {
  if (!Array.isArray(materialKeys) || materialKeys.length === 0) {
    throw new TypeError('[ulgMaterialLibrary] Non-empty materialKeys array required');
  }
  const workshopBank = buildWorkshopMaterialGpuBank(materialKeys);
  const unifiedPacked = packWorkshopMaterialsAsUnifiedMatRows(workshopBank);
  const ids = Object.create(null);
  const rows = [];

  for (let i = 0; i < workshopBank.keys.length; i += 1) {
    const key = workshopBank.keys[i];
    ids[key] = i;
    const raw = resolveWorkshopMaterial(key);
    const uo = i * 32;
    const rho0 = unifiedPacked[uo + 0];
    const kVol = unifiedPacked[uo + 1];
    const gShear = unifiedPacked[uo + 2];
    const yieldSigma = unifiedPacked[uo + 3];
    const tMelt = unifiedPacked[uo + 4];
    const tBoil = unifiedPacked[uo + 5];
    const cp = unifiedPacked[uo + 6];
    const kTh = unifiedPacked[uo + 7];
    const dhFus = unifiedPacked[uo + 8];
    const dhVap = unifiedPacked[uo + 9];
    const alphaTh = unifiedPacked[uo + 10];
    const molarMass = unifiedPacked[uo + 11];
    const sigmaE = unifiedPacked[uo + 12];
    const albedoLinear = [
      unifiedPacked[uo + 24],
      unifiedPacked[uo + 25],
      unifiedPacked[uo + 26]
    ];
    const metallic = unifiedPacked[uo + 27];
    const f0Rgb = [
      unifiedPacked[uo + 28],
      unifiedPacked[uo + 29],
      unifiedPacked[uo + 30]
    ];
    const roughness = unifiedPacked[uo + 31];
    const pughRatio = kVol > 0 ? gShear / kVol : 0.5;
    const ior = deriveIorFromF0(f0Rgb, key);
    // NOTE: ULG2's `buildWorkshopMaterialGpuBank` always prepends index 0 = `Fe` (or keeps its own canonical ordering)
    // so ALWAYS read `workshopBank.keys` and resolve indices through `ids`.
    const catalogEntry = WORKSHOP_MATERIAL_CATALOG.find((e) => e.key === key);

    rows.push(Object.freeze({
      index: i,
      key,
      label: catalogEntry?.label || raw?.label || key,
      formula: raw?.formula || key,
      category: catalogEntry?.category || 'structural',
      rho0,
      kVol,
      gShear,
      yieldSigma,
      pughRatio,
      tMelt,
      tBoil,
      cp,
      kTh,
      dhFus,
      dhVap,
      alphaTh,
      molarMass,
      sigmaE,
      albedoLinear: Object.freeze(albedoLinear),
      albedoHex: linearRgbToHex(albedoLinear),
      f0Rgb: Object.freeze(f0Rgb),
      metallic,
      roughness,
      ior,
      transmission: key === 'H2O' ? 0.82 : (key === 'SiO2' ? 0.0 : 0.0)
    }));
  }

  return Object.freeze({
    keys: Object.freeze([...workshopBank.keys]),
    ids: Object.freeze(ids),
    count: rows.length,
    rows: Object.freeze(rows),
    workshopBank,
    unifiedPacked,
    // Compatibility alias expected by ULG2 `packMpmBodies` / `SpatialWorldGpu`
    packed: unifiedPacked,
    getMaterialInfo(keyOrIdx) {
      if (typeof keyOrIdx === 'number') {
        const idx = Math.trunc(keyOrIdx);
        return rows[idx >= 0 && idx < rows.length ? idx : 0];
      }
      const idx = ids[keyOrIdx];
      return Number.isInteger(idx) ? rows[idx] : rows[0];
    }
  });
}

/**
 * Evaluate physical flexural cantilever limit (max unsupported horizontal blocks of side L=1m)
 * derived strictly from ULG Gate 1-2 density `rho0` and yield stress `yieldSigma`.
 * Rectangular beam section modulus S = b*h^2/6 = 1/6 m^3; cantilever bending moment M = rho0*g*L^2/2.
 * With a safety-brittleness factor from Pugh ratio G/K (ductile metals tolerate more bending than brittle ceramics).
 */
export function computeMaxCantileverSpanM(matRow, { gravityMs2 = 9.81, voxelSizeM = 1.0 } = {}) {
  const rho = Math.max(100, Number(matRow?.rho0) || 2500);
  const sigY = Math.max(1e4, Number(matRow?.yieldSigma) || 1e6);
  const pugh = clamp(Number(matRow?.pughRatio) || 0.5, 0.05, 1.5);
  const g = Math.max(0.1, Number(gravityMs2) || 9.81);
  const h = Math.max(0.1, Number(voxelSizeM) || 1.0);
  // Ductile materials (low Pugh G/K) reach higher effective flexural utilization; brittle stone/glass crack much earlier
  const ductilityFactor = clamp(0.65 / Math.pow(pugh, 0.9), 0.12, 1.35);
  // Effective rock-mass jointing knockdown (real macroscopic masonry/rock is weaker than lab single crystal)
  const isMetal = (matRow?.metallic || 0) > 0.5;
  const rockJointFactor = isMetal ? 0.35 : 0.008;
  const sigmaAllow = sigY * rockJointFactor * ductilityFactor;
  // Cantilever beam: sigma = (rho * g * A * L^2 / 2) / (b * h^2 / 6) = 3 * rho * g * L^2 / h
  // => L_max = sqrt(sigmaAllow * h / (3 * rho * g))
  const rawSpan = Math.sqrt(Math.max(0.0, (sigmaAllow * h) / (3.0 * rho * g)));
  // Clamp to sensible gameplay voxel scale while strictly preserving physical material ordering
  return clamp(rawSpan, 0.5, 24.0);
}

/**
 * Evaluate required impact fracture energy density (J/m^3) from ULG Gate 1-2 `yieldSigma`, `kVol`, `gShear`.
 * Accounts for Pugh (1954) G/K ductile plastic energy dissipation vs brittle ceramic/mineral cleavage:
 * metals (`metallic > 0.5`) undergo substantial plastic work before fracture; rocks/ceramics fracture
 * near elastic limit across pre-existing flaws/grain boundaries.
 */
export function computeFractureToughnessScale(matRow) {
  const sigY = Math.max(1e4, Number(matRow?.yieldSigma) || 1e6);
  const kVol = Math.max(1e6, Number(matRow?.kVol) || 1e10);
  const pugh = clamp(Number(matRow?.pughRatio) || 0.5, 0.05, 1.5);
  const gShear = Math.max(1e6, Number(matRow?.gShear) || 5e9);
  const eYoungs = (9 * kVol * gShear) / Math.max(1, 3 * kVol + gShear);
  const uYield = (sigY * sigY) / Math.max(1e5, 2 * eYoungs);
  const isMetal = (matRow?.metallic || 0) > 0.5;
  const plasticWorkFactor = isMetal
    ? clamp(4.5 / Math.max(0.2, pugh), 4.0, 18.0)
    : clamp(0.22 / Math.max(0.2, pugh), 0.15, 0.75);
  return Math.max(100, uYield * plasticWorkFactor);
}

/**
 * Query real ULG2 symbolic reaction candidates between two material formulas/keys.
 * Returns normalized reaction descriptors without throwing on non-reactive pairs.
 */
export function queryMaterialReactions(keyA, keyB, options = {}) {
  if (!keyA || !keyB || keyA === keyB) return [];
  try {
    const fA = resolveWorkshopMaterial(keyA)?.formula || String(keyA);
    const fB = resolveWorkshopMaterial(keyB)?.formula || String(keyB);
    const res = discoverReactionCandidates(fA, fB, options);
    const list = Array.isArray(res?.candidates) ? res.candidates : [];
    return list.map((c) => {
      const hEq = Number(c?.energetics?.reactionEnthalpyJPerBalancedEquation);
      const hKg = Number(c?.energetics?.specificEnthalpyJPerKgProduct);
      const gasProducts = (Array.isArray(c?.products) ? c.products : [])
        .filter((p) => ['H2', 'CO2', 'CO', 'H2O', 'SO2', 'NH3', 'O2'].includes(p.formula))
        .map((p) => p.formula);
      const solidProducts = (Array.isArray(c?.products) ? c.products : [])
        .filter((p) => !gasProducts.includes(p.formula))
        .map((p) => p.formula);
      return {
        equation: c.equation || `${fA} + ${fB}`,
        familyId: c.familyId || 'unknown',
        enthalpyJKg: Number.isFinite(hKg) ? Math.abs(hKg) : 0,
        isExothermic: Number.isFinite(hEq) ? hEq < 0 : (Number.isFinite(hKg) ? hKg < 0 : false),
        productFormula: c.productFormula || solidProducts[0] || gasProducts[0] || null,
        gasProducts,
        solidProducts,
        activationK: c.familyId === 'active-metal-water-hydroxide' ? 280 : (c.familyId === 'metal-oxide-redox-displacement' ? 1150 : 620)
      };
    });
  } catch {
    return [];
  }
}

/**
 * Derive physical mining/cutting efficiency multiplier and wear rate strictly from
 * ULG Gate 1-2 `yieldSigma`, `kVol`, `gShear`, and `tMelt`.
 */
export function computeToolEfficiency(toolMatInfo, targetMatInfo) {
  const toolSig = Math.max(1e5, Number(toolMatInfo?.yieldSigma) || 1e7);
  const tgtSig = Math.max(1e5, Number(targetMatInfo?.yieldSigma) || 5e6);
  const toolHard = toolSig * Math.pow(Math.max(1e8, Number(toolMatInfo?.kVol) || 1e10) / 1e10, 0.35);
  const tgtHard = tgtSig * Math.pow(Math.max(1e8, Number(targetMatInfo?.kVol) || 1e10) / 1e10, 0.35);
  const ratio = toolHard / Math.max(1e4, tgtHard);
  const speedMultiplier = clamp(Math.pow(ratio, 0.42), 0.2, 6.0);
  const wearPerStrike = clamp(0.015 / Math.pow(ratio, 0.65), 0.001, 0.25);
  const canHarvest = ratio >= 0.14 || (toolMatInfo?.metallic || 0) > 0.5 || tgtSig < 4e7;
  return {
    speedMultiplier,
    wearPerStrike,
    canHarvest,
    hardnessRatio: ratio
  };
}

/**
 * Derive electrical conduction class from ULG2 `sigmaE` (S/m) and aqueous H2O electrolyte state.
 */
export function computeElectricalConductivityClass(matInfo) {
  const sigma = Math.max(0, Number(matInfo?.sigmaE) || 0);
  const key = String(matInfo?.key || '');
  if (sigma >= 1e5 || (matInfo?.metallic || 0) > 0.55) {
    return { kind: 'conductor', sigmaE: Math.max(sigma, 1e6), arcMultiplier: 2.2 };
  }
  if (key === 'H2O' || key === 'NaCl' || sigma >= 0.05) {
    return { kind: 'electrolyte', sigmaE: Math.max(sigma, 0.5), arcMultiplier: 1.6 };
  }
  return { kind: 'insulator', sigmaE: sigma, arcMultiplier: 0.25 };
}

export function resolveDynamicMaterial(formulaOrKey) {
  try {
    return resolveWorkshopMaterial(formulaOrKey);
  } catch {
    return null;
  }
}

export { resolveWorkshopMaterial, deriveCombustionEnthalpyJKg };
