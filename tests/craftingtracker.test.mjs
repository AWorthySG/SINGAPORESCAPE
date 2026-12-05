import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SAVE_KEY } from '../src/config.js';
import { CRAFT } from '../src/data/crafting.js';
import { ENCHANT_RECIPES } from '../src/data/enchanting.js';
import { TRADE_RECIPES } from '../src/data/islandTrades.js';
import { getNpc } from '../src/data/npcs.js';
import { OBJECTS } from '../src/data/objects.js';
import { TINKER_RECIPES } from '../src/data/tinkering.js';
import { Game } from '../src/game/game.js';
import { setCraftingProject, readCraftingProject, readSavedCraftingProject, craftingChecklist, craftingRecipeKey, craftingIngredientSource } from '../src/game/craftingtracker.js';
import { loadGame, saveGame } from '../src/game/save.js';
import { makeInputs } from '../src/ui/makeqty.js';

const keyFor = (skill, result, ids) => craftingRecipeKey(skill, result, ids.map((id) => ({ id })));

test('a pinned batch counts pack and bank separately and plans only what is still missing', () => {
  const bag = new Map([['clay', 2]]);
  const bank = new Map([['clay', 4]]);
  const g = {
    inventory: { count: (id) => bag.get(id) || 0 },
    bank: { count: (id) => bank.get(id) || 0 },
    skills: { level: () => 1 },
  };
  const recipe = CRAFT.find((r) => r.result === 'pot');
  const key = craftingRecipeKey('crafting', recipe.result, recipe.inputs);
  assert.deepEqual(setCraftingProject(g, { key, batches: 7 }), { key, batches: 7 });
  assert.equal(g.saveSoon, true);
  assert.deepEqual(craftingChecklist(g).materials, [{ id: 'clay', needed: 7, backpack: 2, bank: 4, toWithdraw: 4, missing: 1 }]);
  assert.equal(craftingChecklist(g).covered, 0);
  bag.set('clay', 7);
  assert.deepEqual(craftingChecklist(g).materials, [{ id: 'clay', needed: 7, backpack: 7, bank: 4, toWithdraw: 0, missing: 0 }]);
  assert.equal(craftingChecklist(g).covered, 1);
  setCraftingProject(g, null);
  assert.equal(craftingChecklist(g), null);
});

test('the same output from different ingredients keeps the chosen recipe and yield', () => {
  const a = keyFor('fletching', 'arrow_shaft', ['logs']);
  const b = keyFor('fletching', 'arrow_shaft', ['oak_logs']);
  assert.notEqual(a, b);
  const g = { inventory: { count: () => 0 }, bank: { count: () => 0 }, skills: { level: () => 30 }, hasTool: () => true };
  setCraftingProject(g, { key: b, batches: 3 });
  assert.equal(craftingChecklist(g).recipe.output.qty, 30);
  assert.equal(craftingChecklist(g).materials[0].id, 'oak_logs');
  assert.equal(craftingChecklist(g).materials[0].needed, 3);
  assert.equal(readCraftingProject({ key: b, batches: 100001 }), null);
  assert.equal(setCraftingProject(g, { key: 'unknown', batches: 1 }), null);
  assert.equal(g.craftingProject.key, b);
});

test('all recipe cards at the enchanting, tinkering and island workshops can be pinned', () => {
  const g = { inventory: { count: () => 0 }, bank: { count: () => 0 }, skills: { level: () => 1 } };
  const stations = { enchanting: ENCHANT_RECIPES, tinkering: TINKER_RECIPES, ...TRADE_RECIPES };
  for (const [skill, recipes] of Object.entries(stations)) {
    for (const recipe of recipes) {
      const inputs = makeInputs('recipe', recipe);
      const pin = { key: craftingRecipeKey(skill, recipe.result, inputs), batches: 5 };
      assert.deepEqual(setCraftingProject(g, pin), pin, recipe.result);
      const plan = craftingChecklist(g);
      assert.equal(plan.recipe.skill, skill, recipe.result);
      assert.deepEqual(plan.recipe.output, { id: recipe.result, qty: recipe.qty || 1 });
      assert.deepEqual(plan.materials.map(({ id, needed }) => ({ id, needed })), inputs.map(({ id, qty }) => ({ id, needed: 5 * qty })));
    }
  }
  assert.equal(readCraftingProject({ key: keyFor('farming', 'chilli', ['chilli_seed']), batches: 1 }), null);
});

test('materials use their game-world gathering spots, shops and stations', () => {
  const object = (objId, x, y) => ({ objId, def: OBJECTS[objId], x, y });
  const g = {
    player: { x: 1, y: 1 }, skills: { level: () => 1 },
    world: { objects: [object('clay_rock', 7, 2), object('furnace', 2, 5)] },
    npcs: [{ npcId: 'shopkeeper', def: getNpc('shopkeeper'), x: 5, y: 5 }],
  };
  const clay = craftingIngredientSource(g, 'clay');
  assert.deepEqual([clay.kind, clay.x, clay.y], ['node', 7, 2]);
  const bait = craftingIngredientSource(g, 'fishing_bait');
  assert.deepEqual([bait.kind, bait.x, bait.y], ['shop', 5, 5]);
  const bar = craftingIngredientSource(g, 'bronze_bar');
  assert.deepEqual([bar.kind, bar.x, bar.y], ['recipe', 2, 5]);
  assert.equal(craftingIngredientSource(g, 'no_such_ingredient'), null);
});

test('the character save restores a pin and accepts an older save without one', () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (key) => store.get(key) || null,
    setItem: (key, value) => store.set(key, String(value)),
  };
  try {
    const g = new Game();
    g.start();
    g.chooseStartingStyle('melee');
    const glyph = ENCHANT_RECIPES.find((r) => r.group === 'glyphs');
    for (const key of [keyFor('crafting', 'pot', ['clay']), craftingRecipeKey('enchanting', glyph.result, makeInputs('recipe', glyph))]) {
      const pin = { key, batches: 4 };
      assert.deepEqual(setCraftingProject(g, pin), pin);
      assert.equal(saveGame(g), true);
      setCraftingProject(g, null);
      assert.equal(loadGame(g), true);
      assert.deepEqual(g.craftingProject, pin);
    }
    const older = JSON.parse(store.get(SAVE_KEY));
    older.craftingProject = { key: keyFor('wau', 'wau_kucing', ['feather', 'logs', 'reed_paper']), batches: 3 };
    store.set(SAVE_KEY, JSON.stringify(older));
    assert.equal(loadGame(g), true);
    const converted = { key: keyFor('wau', 'wau_kucing', ['feather', 'logs']), batches: 3 };
    assert.deepEqual(g.craftingProject, converted);
    assert.deepEqual(craftingChecklist(g).materials.map(({ id, needed }) => [id, needed]), [['logs', 6], ['feather', 12]]);
    assert.equal(saveGame(g), true);
    assert.deepEqual(JSON.parse(store.get(SAVE_KEY)).craftingProject, converted);
    delete older.craftingProject;
    store.set(SAVE_KEY, JSON.stringify(older));
    assert.equal(loadGame(g), true);
    assert.equal(g.craftingProject, null);
  } finally { delete globalThis.localStorage; }
});

test('saved handmade-paper kite pins resolve to their standard recipes and keep their batch counts', () => {
  const oldRecipes = [
    ['wau_kucing', 'reed_paper', ['feather', 'logs']],
    ['wau_daun', 'mulberry_paper', ['feather', 'oak_logs']],
    ['wau_bulan', 'indigo_paper', ['feather', 'yew_logs']],
    ['wau_bayan', 'gilt_paper', ['feather', 'rune_bar', 'seraya_logs']],
  ];
  for (const [kite, paper, inputs] of oldRecipes) {
    const legacy = { key: keyFor('wau', kite, [...inputs, paper]), batches: 7 };
    const standard = { key: keyFor('wau', kite, inputs), batches: 7 };
    assert.deepEqual(readSavedCraftingProject(legacy), standard);
    assert.deepEqual(readSavedCraftingProject(standard), standard);
    assert.equal(readCraftingProject(legacy), null, 'the retired recipe cannot be pinned at a station');
    assert.equal(readSavedCraftingProject({ ...legacy, batches: 0 }), null, 'migration still validates batch counts');
  }
  assert.equal(readSavedCraftingProject({ key: keyFor('wau', 'wau_kucing', ['feather', 'logs', 'gilt_paper']), batches: 7 }), null);
});

test('saved endgame smelts using older ingredients keep their batch counts and use granite', () => {
  const bars = [
    ['obsidian_bar', 'obsidian_shard', 'fine_ash'],
    ['orichalcum_bar', 'orichalcum_ore', 'fine_ash'],
    ['jade_bar', 'raw_jade', 'ember_ash'],
    ['starmetal_bar', 'starmetal_ore', 'star_ash'],
    ['celestial_bar', 'celestial_crystal', 'ghost_ash'],
    ['eternal_bar', 'eternal_ore', 'eternal_ash'],
  ];
  for (const [bar, ore, ash] of bars) {
    const current = { key: keyFor('smithing', bar, [ore, 'granite']), batches: 7 };
    for (const flux of ['coal', ash, 'limestone']) {
      const legacy = { key: keyFor('smithing', bar, [ore, flux]), batches: 7 };
      assert.deepEqual(readSavedCraftingProject(legacy), current);
      assert.equal(readCraftingProject(legacy), null, 'the obsolete recipe cannot be newly pinned');
      assert.equal(readSavedCraftingProject({ ...legacy, batches: 0 }), null);
    }
    assert.deepEqual(readSavedCraftingProject(current), current);
  }
  const rune = { key: keyFor('smithing', 'rune_bar', ['runite_ore', 'coal']), batches: 7 };
  assert.deepEqual(readSavedCraftingProject(rune), rune);
});
