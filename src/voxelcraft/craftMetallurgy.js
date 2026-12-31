// Pure Zero-DOM Metallurgy, Tool Physics & Crafting Module for ULG-Craft
// (`src/voxelcraft/craftMetallurgy.js`).
//
// Strictly consumes ULG2 Gate 1-2 material properties, symbolic reaction discovery
// (`queryMaterialReactions`), combustion enthalpy (`deriveCombustionEnthalpyJKg`),
// and mechanical hardness/wear efficiency (`computeToolEfficiency`).

import {
  computeToolEfficiency,
  deriveCombustionEnthalpyJKg,
  queryMaterialReactions
} from '../shared/ulgMaterialLibrary.js';

export const PICKAXE_TIERS = Object.freeze(['C10H14O5', 'Cu', 'Fe', 'Ti', 'SiC', 'W']);

export const PICKAXE_COSTS = Object.freeze({
  C10H14O5: [{ key: 'C10H14O5', qty: 3 }],
  Cu: [{ key: 'Cu', qty: 3 }, { key: 'C10H14O5', qty: 1 }],
  Fe: [{ key: 'Fe', qty: 3 }, { key: 'C10H14O5', qty: 1 }],
  Ti: [{ key: 'Ti', qty: 3 }, { key: 'Fe', qty: 1 }],
  SiC: [{ key: 'SiC', qty: 3 }, { key: 'Ti', qty: 1 }],
  W: [{ key: 'W', qty: 3 }, { key: 'SiC', qty: 1 }]
});

export function buildSmeltingRecipes() {
  const thermiteRxn = queryMaterialReactions('Al', 'Fe2O3')[0] || null;
  const naRxn = queryMaterialReactions('Na', 'H2O')[0] || null;
  const fuelEnthalpy = deriveCombustionEnthalpyJKg('C8H18') || 4.47e7;

  return Object.freeze([
    Object.freeze({
      id: 'smelt_iron',
      label: 'Smelt Iron',
      equation: 'Fe2O3 + 3/2 C -> 2 Fe + 3/2 CO2',
      minTempK: 1150,
      inputs: Object.freeze([{ key: 'Fe2O3', qty: 1 }, { key: 'C', qty: 2 }]),
      outputs: Object.freeze([{ key: 'Fe', qty: 2 }]),
      enthalpyJKg: 0,
      isExothermic: false,
      vitrifiedOutput: false,
      spawnThermite: false
    }),
    Object.freeze({
      id: 'smelt_glass',
      label: 'Vitrify Glass',
      equation: '2 SiO2 + heat (C) -> 2 SiO2 (glass) + CO2',
      minTempK: 1650,
      inputs: Object.freeze([{ key: 'SiO2', qty: 2 }, { key: 'C', qty: 1 }]),
      outputs: Object.freeze([{ key: 'SiO2', qty: 2, vitrified: true }]),
      enthalpyJKg: 0,
      isExothermic: false,
      vitrifiedOutput: true,
      spawnThermite: false
    }),
    Object.freeze({
      id: 'smelt_sic',
      label: 'Acheson SiC',
      equation: 'SiO2 + 3 C -> SiC + 2 CO',
      minTempK: 1800,
      inputs: Object.freeze([{ key: 'SiO2', qty: 1 }, { key: 'C', qty: 3 }]),
      outputs: Object.freeze([{ key: 'SiC', qty: 1 }]),
      enthalpyJKg: 0,
      isExothermic: false,
      vitrifiedOutput: false,
      spawnThermite: false
    }),
    Object.freeze({
      id: 'refine_alumina',
      label: 'Refine Al2O3',
      equation: '2 Al2FeSi4O13 + C -> 2 Al2O3 + slag',
      minTempK: 1200,
      inputs: Object.freeze([{ key: 'Al2FeSi4O13', qty: 2 }, { key: 'C', qty: 1 }]),
      outputs: Object.freeze([{ key: 'Al2O3', qty: 2 }]),
      enthalpyJKg: 0,
      isExothermic: false,
      vitrifiedOutput: false,
      spawnThermite: false
    }),
    Object.freeze({
      id: 'thermite_charge',
      label: 'Thermite (Al+Fe2O3)',
      equation: thermiteRxn?.equation || '2 Al + Fe2O3 -> Al2O3 + 2 Fe',
      minTempK: thermiteRxn?.activationK || 1150,
      inputs: Object.freeze([{ key: 'Al', qty: 2 }, { key: 'Fe2O3', qty: 1 }]),
      outputs: Object.freeze([{ key: 'Fe', qty: 2 }, { key: 'Al2O3', qty: 1 }]),
      enthalpyJKg: thermiteRxn?.enthalpyJKg || 1.42e7,
      isExothermic: thermiteRxn ? Boolean(thermiteRxn.isExothermic) : true,
      familyId: thermiteRxn?.familyId || 'metal-oxide-redox-displacement',
      vitrifiedOutput: false,
      spawnThermite: true
    }),
    Object.freeze({
      id: 'refine_fuel',
      label: 'Synth Fuel (C8H18)',
      equation: '8 C + 9 H2O -> C8H18 + 9/2 O2',
      minTempK: 680,
      inputs: Object.freeze([{ key: 'C', qty: 4 }, { key: 'H2O', qty: 4 }]),
      outputs: Object.freeze([{ key: 'C8H18', qty: 1 }]),
      enthalpyJKg: fuelEnthalpy,
      isExothermic: false,
      vitrifiedOutput: false,
      spawnThermite: false
    }),
    Object.freeze({
      id: 'ref_na_h2o',
      label: 'Alkali Note (Na+H2O)',
      equation: naRxn?.equation || '2 Na + 2 H2O -> 2 NaOH + H2',
      minTempK: naRxn?.activationK || 280,
      inputs: Object.freeze([{ key: 'Na', qty: 2 }, { key: 'H2O', qty: 2 }]),
      outputs: Object.freeze([{ key: 'NaOH', qty: 2 }]),
      enthalpyJKg: naRxn?.enthalpyJKg || 4.0e6,
      isExothermic: true,
      familyId: naRxn?.familyId || 'active-metal-water-hydroxide',
      vitrifiedOutput: false,
      spawnThermite: false
    })
  ]);
}

const STARTER_STOCK = Object.freeze({
  Fe2O3: 8,
  C: 10,
  Al: 6,
  SiO2: 12,
  Cu: 8,
  Fe: 6,
  Ti: 4,
  Al2O3: 8,
  Na: 6,
  C8H18: 4,
  KAlSi3O8: 24,
  C10H14O5: 16,
  H2O: 12,
  FeMgSiO4: 6,
  Al2FeSi4O13: 8
});

export function createCraftInventory(bank) {
  const stock = new Map();
  let glassBlocks = 4;
  for (const [key, qty] of Object.entries(STARTER_STOCK)) {
    stock.set(key, qty);
  }

  const pickaxe = {
    matKey: 'Cu',
    durability: 1.0
  };
  const recipes = buildSmeltingRecipes();
  const recipeMap = new Map(recipes.map((r) => [r.id, r]));

  function getCount(key) {
    if (key === 'SiO2_glass') return glassBlocks;
    return stock.get(key) || 0;
  }

  function addItem(key, count = 1, { vitrified = false } = {}) {
    if (!key || count <= 0) return;
    if (vitrified && key === 'SiO2') {
      glassBlocks += count;
    }
    stock.set(key, (stock.get(key) || 0) + count);
  }

  function consumeItem(key, count = 1) {
    if (!key || count <= 0) return true;
    const cur = stock.get(key) || 0;
    if (cur < count) return false;
    stock.set(key, cur - count);
    return true;
  }

  function getPickaxeOptions() {
    return PICKAXE_TIERS.map((key) => {
      const info = bank.getMaterialInfo(key);
      const cost = PICKAXE_COSTS[key] || [];
      const refTarget = bank.getMaterialInfo('KAlSi3O8');
      const eff = computeToolEfficiency(info, refTarget);
      return {
        matKey: key,
        yieldSigma: info.yieldSigma,
        tMelt: info.tMelt,
        albedoHex: info.albedoHex,
        cost,
        speedVsGranite: eff.speedMultiplier,
        equipped: pickaxe.matKey === key,
        canCraft: canCraftPickaxe(key)
      };
    });
  }

  function canCraftPickaxe(matKey) {
    const cost = PICKAXE_COSTS[matKey];
    if (!cost) return false;
    return cost.every((c) => getCount(c.key) >= c.qty);
  }

  function craftPickaxe(matKey) {
    const cost = PICKAXE_COSTS[matKey];
    if (!cost || !canCraftPickaxe(matKey)) {
      return { ok: false, reason: 'insufficient_materials', matKey: pickaxe.matKey };
    }
    for (const c of cost) consumeItem(c.key, c.qty);
    pickaxe.matKey = matKey;
    pickaxe.durability = 1.0;
    return { ok: true, matKey, durability: pickaxe.durability };
  }

  function canSmelt(recipeId) {
    const r = recipeMap.get(recipeId);
    if (!r) return false;
    return r.inputs.every((inp) => getCount(inp.key) >= inp.qty);
  }

  function smelt(recipeId) {
    const r = recipeMap.get(recipeId);
    if (!r) return { ok: false, reason: 'unknown_recipe' };
    if (!canSmelt(recipeId)) return { ok: false, reason: 'insufficient_materials', recipeId };
    for (const inp of r.inputs) consumeItem(inp.key, inp.qty);
    for (const out of r.outputs) {
      addItem(out.key, out.qty, { vitrified: Boolean(out.vitrified) });
    }
    return { ok: true, recipe: r };
  }

  function evaluateMining(targetMatKey) {
    const toolInfo = bank.getMaterialInfo(pickaxe.matKey);
    const targetInfo = bank.getMaterialInfo(targetMatKey);
    const eff = computeToolEfficiency(toolInfo, targetInfo);
    const durScale = pickaxe.durability < 0.25 ? (0.5 + 2.0 * pickaxe.durability) : 1.0;
    const speedMultiplier = eff.speedMultiplier * durScale;
    const hitsRequired = Math.max(1, Math.min(8, Math.ceil(1.35 / Math.max(0.2, speedMultiplier))));
    return {
      ...eff,
      speedMultiplier,
      hitsRequired,
      toolKey: pickaxe.matKey,
      toolYieldSigma: toolInfo.yieldSigma,
      targetKey: targetMatKey,
      durability: pickaxe.durability
    };
  }

  function applyToolWear(targetMatKey) {
    const eff = evaluateMining(targetMatKey);
    pickaxe.durability = Math.max(0.05, pickaxe.durability - eff.wearPerStrike);
    return eff;
  }

  function getSummary() {
    const items = {};
    for (const [k, v] of stock.entries()) items[k] = v;
    items.SiO2_glass = glassBlocks;
    return {
      pickaxe: { ...pickaxe },
      stock: items,
      recipes: recipes.map((r) => ({ ...r, canSmelt: canSmelt(r.id) })),
      pickaxeOptions: getPickaxeOptions()
    };
  }

  return {
    recipes,
    pickaxe,
    getCount,
    addItem,
    consumeItem,
    canCraftPickaxe,
    craftPickaxe,
    canSmelt,
    smelt,
    evaluateMining,
    applyToolWear,
    getSummary
  };
}
