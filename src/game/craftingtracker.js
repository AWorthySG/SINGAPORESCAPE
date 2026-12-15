import { OBJECTS } from '../data/objects.js';
import { SMELT } from '../data/smithing.js';
import { makeCap } from './autoprocess.js';
import { nearestSource } from './encyclopedia.js';
import { allRecipes, itemSources, nearestObject } from './skillguide.js';

// Pins come from recipe cards at these workstations. The guide's recipe
// kinds can be display groups, such as runes, glyphs and charms at one table.
const RECIPE_STATION_TYPES = new Set([
  'range', 'fire', 'furnace', 'anvil', 'craft', 'fletch', 'herblore', 'saw', 'kiln', 'build', 'homebench',
  'hawkstall', 'restore', 'tinker', 'enchant', 'waubench', 'islandworkshop',
]);

// Keep pins stable when new recipes are inserted or ingredient quantities
// change. The inputs distinguish recipes such as shafts from different logs.
export function craftingRecipeKey(skill, result, inputs) {
  return `${skill}:${result}:${[...new Set(inputs.map(({ id }) => id))].sort().join(',')}`;
}

let recipes;
function recipeIndex() {
  if (!recipes) {
    const stationRecipes = allRecipes().filter((r) => r.output && r.stations.some((id) => RECIPE_STATION_TYPES.has(OBJECTS[id]?.type)));
    recipes = new Map(stationRecipes.map((r) => [craftingRecipeKey(r.skill, r.output.id, r.inputs), r]));
  }
  return recipes;
}

export function readCraftingProject(value) {
  if (!value || typeof value.key !== 'string' || !Number.isSafeInteger(value.batches) || value.batches < 1
    || value.batches > makeCap({}) || !recipeIndex().has(value.key)) return null;
  return { key: value.key, batches: value.batches };
}

const OLD_WAU_RECIPE_KEYS = new Map([
  ['wau:wau_kucing:feather,logs,reed_paper', 'wau:wau_kucing:feather,logs'],
  ['wau:wau_daun:feather,mulberry_paper,oak_logs', 'wau:wau_daun:feather,oak_logs'],
  ['wau:wau_bulan:feather,indigo_paper,yew_logs', 'wau:wau_bulan:feather,yew_logs'],
  ['wau:wau_bayan:feather,gilt_paper,rune_bar,seraya_logs', 'wau:wau_bayan:feather,rune_bar,seraya_logs'],
]);

const OLD_SMELTING_INPUTS = {
  obsidian_bar: ['obsidian_shard', 'fine_ash'],
  orichalcum_bar: ['orichalcum_ore', 'fine_ash'],
  jade_bar: ['raw_jade', 'ember_ash'],
  starmetal_bar: ['starmetal_ore', 'star_ash'],
  celestial_bar: ['celestial_crystal', 'ghost_ash'],
  eternal_bar: ['eternal_ore', 'eternal_ash'],
};
const OLD_SMELTING_RECIPE_KEYS = new Map(SMELT.filter(({ result }) => Object.hasOwn(OLD_SMELTING_INPUTS, result))
  .flatMap(({ result, inputs }) => {
    const [ore, ash] = OLD_SMELTING_INPUTS[result];
    const current = craftingRecipeKey('smithing', result, inputs);
    return ['coal', ash, 'limestone'].map((flux) => [
      craftingRecipeKey('smithing', result, [{ id: ore }, { id: flux }]), current,
    ]);
  }));

/** Carry saved projects forward when a recipe's ingredients change. */
export function readSavedCraftingProject(value) {
  const key = OLD_WAU_RECIPE_KEYS.get(value?.key) || OLD_SMELTING_RECIPE_KEYS.get(value?.key);
  return readCraftingProject(key ? { ...value, key } : value);
}

export function setCraftingProject(game, value) {
  const pin = readCraftingProject(value);
  if (!pin && value !== null) return null;
  game.craftingProject = pin;
  game.saveSoon = true;
  return pin;
}

export function craftingPlan(game) {
  const pin = readCraftingProject(game.craftingProject);
  return pin ? { pin, recipe: recipeIndex().get(pin.key) } : null;
}

export function craftingChecklist(game, plan = craftingPlan(game)) {
  if (!plan) return null;
  const { pin, recipe } = plan;
  const amounts = new Map();
  for (const { id, qty } of recipe.inputs) amounts.set(id, (amounts.get(id) || 0) + qty * pin.batches);
  const materials = [...amounts].map(([id, needed]) => {
    const backpack = game.inventory.count(id);
    const bank = game.bank.count(id);
    const toWithdraw = Math.min(bank, Math.max(0, needed - backpack));
    const missing = Math.max(0, needed - backpack - bank);
    return { id, needed, backpack, bank, toWithdraw, missing };
  });
  return {
    pin, recipe, materials,
    covered: materials.filter(({ missing }) => missing === 0).length,
    level: game.skills.level(recipe.skill),
    toolReady: !recipe.tool || game.hasTool(recipe.tool),
  };
}

/** Use the same map sources as the item guide. For manufactured ingredients,
 *  fall back to a station where the player can make them. */
export function craftingIngredientSource(game, id) {
  const nearby = nearestSource(game, id);
  if (nearby) return nearby;
  let best = null;
  for (const source of itemSources(id, game)) {
    if (source.kind !== 'recipe') continue;
    const spot = nearestObject(game, source.recipe.stations);
    if (!spot) continue;
    const ready = game.skills.level(source.recipe.skill) >= source.recipe.level
      && (!source.recipe.tool || game.hasTool(source.recipe.tool));
    if (!best || (ready && !best.ready) || (ready === best.ready && spot.dist < best.dist)) {
      best = { ...spot, ready, kind: 'recipe', label: OBJECTS[spot.objId].name };
    }
  }
  return best || nearestSource(game, id, { includeLocked: true });
}
