import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIELD_MATERIALS } from '../src/data/fieldMaterials.js';
import { ITEMS } from '../src/data/items.js';
import { ORDER_BY_ID } from '../src/data/hawkering.js';
import { nextJob } from '../src/game/autoprocess.js';
import { craftingRecipeKey, readCraftingProject } from '../src/game/craftingtracker.js';
import { allRecipes, fieldWorkshopRecipes, recipesUsing } from '../src/game/skillguide.js';

test('each field find has an opt-in station recipe with the same inputs and yield as its Codex entry', () => {
  for (const { id } of FIELD_MATERIALS) {
    const [r] = recipesUsing(id);
    assert.equal(r?.fieldFind, id, id);
    const mode = { dish: 'cook', craft: 'craft', smelt: 'smelt', kiln: 'kiln' }[r.kind] || r.skill;
    const card = fieldWorkshopRecipes(r.skill, mode).find((row) => row.fieldFind === id);
    assert.equal(card?.result, r.output.id, id);
    assert.equal(card.qty, r.output.qty);
    assert.equal(card.tool, r.tool);
    assert.ok(card.level === r.level && card.xp === r.xp && card.xp > 0, id);
    assert.deepEqual(card.inputs.map((i) => Array.isArray(i) ? { id: i[0], qty: i[1] } : i), r.inputs);
    const key = craftingRecipeKey(r.skill, card.result, r.inputs);
    assert.ok(readCraftingProject({ key, batches: 1 }), key);
  }
});

test('fieldwork is never selected by Smelt all and uses the original bar tier', () => {
  const id = 'field_find_iron_ore';
  const [recipe] = recipesUsing(id);
  const base = recipesUsing('iron_ore').find((r) => r.output.id === 'iron_bar');
  assert.equal(recipe.level, base.level);
  assert.equal(recipe.xp, base.xp);
  assert.deepEqual(recipe.inputs, [{ id, qty: 3 }]);
  const game = { inventory: { has: (item) => item === id }, skills: { level: () => 30000 } };
  assert.equal(nextJob(game, 'smelt'), null);
});

test('new dishes have stall orders, and new construction and Diving inputs have usable outputs', () => {
  const recipes = allRecipes().filter((r) => !r.fieldFind);
  for (const id of ['sugarcane_snack_set', 'mint_chilli_burger_set', 'pandan_soya_set',
    'rambutan_roselle_tea', 'mangosteen_pea_tea', 'soya_kopi', 'kopi_halia', 'sweet_potato_ang_ku', 'pulut_durian']) {
    const r = recipes.find((entry) => entry.output?.id === id);
    assert.ok(ITEMS[id] && ORDER_BY_ID[id] && r?.inputs.every((i) => ITEMS[i.id]), id);
  }
  for (const [id, output] of [['mother_of_pearl', 'marina_nacre_pendant'], ['sunken_trinket', 'marina_nacre_pendant'],
    ['mulberry_log', 'oak_plank'], ['river_clay', 'brick'], ['kiln_clay', 'brick']]) {
    assert.ok(recipesUsing(id).some((r) => r.output?.id === output && r.xp > 0), id);
  }
});
