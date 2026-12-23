import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { CHRISTMAS_COLLECTIONS, CHRISTMAS_GEAR, CHRISTMAS_GOODS, CHRISTMAS_RECIPES, CHRISTMAS_PAGE, CHRISTMAS_TITLE } from '../src/data/christmas.js';
import { CLASSES, canWear } from '../src/data/classes.js';
import { searchArticles } from '../src/data/compendium.js';
import { compendiumArticleHTML } from '../src/ui/compendiumui.js';
import { CRAFT } from '../src/data/crafting.js';
import { fieldGearId, FIELDWORK_COST } from '../src/data/fieldMaterials.js';
import { materialGearId } from '../src/data/fieldFittings.js';
import { ITEMS } from '../src/data/items.js';
import { xpForLevel, maxXpFor } from '../src/data/xp.js';
import { Game } from '../src/game/game.js';
import { reworkGear } from '../src/game/fieldwork.js';
import { effectiveRating } from '../src/game/gear.js';
import { openWelcomeSack, unwrapChristmasGift, SANTA_SACK } from '../src/game/christmas.js';
import { nextJob } from '../src/game/autoprocess.js';
import { UI } from '../src/ui/ui.js';
import { resolveCraft, resolveRecipe } from '../src/game/skilling.js';
import { itemSources, recipeActionXp, recipesFor } from '../src/game/skillguide.js';
import { itemArtSrc, itemIconSVG } from '../src/render/icons.js';

const gear = Object.keys(CHRISTMAS_GEAR);
const goods = Object.keys(CHRISTMAS_GOODS);
const season = [...goods, ...gear, ...gear.map(fieldGearId)];

test('all five workshops produce each listed batch and grant the advertised XP', () => {
  const game = new Game();
  game.chooseClass('corsair');
  assert.equal(Object.values(CHRISTMAS_RECIPES).flat().length, 96);
  for (const [skill, recipes] of Object.entries(CHRISTMAS_RECIPES)) {
    assert.ok(recipes.length > 0);
    const rows = recipesFor(skill);
    for (const recipe of recipes) {
      const { result, level } = recipe;
      const row = rows.find(r => r.output.id === result);
      assert.equal(row.level, level, result);
      game.inventory.clear();
      game.skills.xp[skill] = xpForLevel(level);
      for (const [id, qty] of recipe.inputs) {
        assert.ok(ITEMS[id] && qty > 0, id);
        game.inventory.add(id, qty);
      }
      const expected = Math.min(maxXpFor(skill, game.skills), game.skills.xp[skill] + recipeActionXp(game, row));
      assert.notEqual(nextJob(game, skill)?.recipe?.result, result);
      resolveRecipe(game, { skill, recipe, tally: {} });
      for (const [id] of recipe.inputs) assert.equal(game.inventory.count(id), 0, id);
      assert.equal(game.inventory.count(result), row.output.qty, result);
      assert.equal(game.skills.xp[skill], expected, result);
    }
  }
});

test('all 72 Christmas designs can be made at their unlock and reworked back and forth', () => {
  const game = new Game();
  game.chooseClass('fisher');
  const bag = game.inventory;
  const rows = recipesFor('crafting');
  for (const id of gear) {
    const recipe = CRAFT.find(r => r.result === id);
    assert.ok(recipe.upgrade && recipe.tool === 'chisel' && recipe.xp > 0, id);
    assert.ok(rows.some(r => r.output.id === id && r.level === recipe.level), id);
    bag.clear();
    for (const input of recipe.inputs) bag.add(input.id, input.qty);
    game.skills.xp.crafting = xpForLevel(recipe.level);
    resolveCraft(game, { recipe, tally: {} });
    assert.equal(bag.count(id), 0, 'A chisel is required for ' + id);
    bag.add('chisel', 1);
    // Level 1 is already the lowest playable level for the Santa costume.
    if (recipe.level > 1) {
      game.skills.xp.crafting = xpForLevel(recipe.level - 1);
      resolveCraft(game, { recipe, tally: {} });
      assert.equal(bag.count(id), 0, id);
    } else {
      assert.equal(ITEMS[id].christmas, 'santa');
    }
    game.skills.xp.crafting = xpForLevel(recipe.level);
    resolveCraft(game, { recipe, tally: {} });
    assert.equal(bag.count(id), 1, id);
    for (const input of recipe.inputs) assert.equal(bag.count(input.id), 0, input.id);
    const kit = fieldGearId(id);
    assert.equal(ITEMS[kit].fieldBase, id);
    assert.deepEqual(ITEMS[id].equip.req, ITEMS[kit].equip.req);
    assert.notDeepEqual(ITEMS[id].equip.bonuses, ITEMS[kit].equip.bonuses);
    bag.clear();
    bag.add(id, 1, 'epic');
    bag.add('field_find_logs', FIELDWORK_COST);
    assert.ok(reworkGear(game, id, 'epic', 'field_find_logs'), id);
    const fitted = materialGearId(id, 'field_find_logs');
    assert.equal(bag.countQ(fitted, 'epic'), 1);
    assert.ok(reworkGear(game, fitted, 'epic'));
    assert.equal(bag.countQ(id, 'epic'), 1);
  }
});

test('the Holly wreath keeps its boss perk between the Dragonhide and Starhide upgrades', () => {
  const score = id => effectiveRating(id, {}, 'ranged');
  for (const id of ['christmas_holly_head', fieldGearId('christmas_holly_head')]) {
    assert.ok(ITEMS[id].equip.bonuses.bossDmg > 0);
    assert.ok(score(id) > score('dragonhide_coif'));
    assert.ok(score(id) < score('starhide_coif'));
  }
});

test('every Christmas item has a dedicated lossless illustration', () => {
  const read = path => readFileSync(new URL('../' + path, import.meta.url));
  const hash = bytes => createHash('sha256').update(bytes).digest('hex');
  const painted = new Map();
  function illustration(src, path, size) {
    assert.equal(src?.split('?')[0], path);
    const data = read(path);
    assert.equal(data.toString('ascii', 12, 16), 'VP8L', path);
    const wh = data.readUInt32LE(21);
    assert.deepEqual([1 + (wh & 0x3fff), 1 + ((wh >> 14) & 0x3fff)], [size, size], path);
    const key = hash(data);
    assert.ok(!painted.has(key), path + ' duplicates ' + painted.get(key));
    painted.set(key, path);
  }
  for (const id of season) {
    assert.ok(!ITEMS[id].artFrom, id);
    assert.ok(itemIconSVG(id).includes('item-' + id + '.webp'), id);
    illustration(itemArtSrc(id), 'assets/icons/item-' + id + '.webp', 160);
  }
  for (const dir of ['assets/icons/', 'assets/world/']) {
    for (const name of readdirSync(new URL('../' + dir, import.meta.url))) {
      if (!name.endsWith('.webp')) continue;
      const path = dir + name;
      const original = painted.get(hash(read(path)));
      if (original) assert.equal(original, path);
    }
  }
});

test('Christmas on Orchard has 24 complete collections and 288 independently named items', () => {
  assert.equal(CHRISTMAS_COLLECTIONS.length, 24);
  assert.equal(gear.length, 72);
  assert.equal(goods.length, 144);
  const ids = new Set(season);
  assert.equal(ids.size, 288);
  const names = new Set(season.map(id => ITEMS[id].name.toLowerCase()));
  assert.equal(names.size, ids.size);
  assert.deepEqual(Object.values(ITEMS).filter(i => !ids.has(i.id) && names.has(i.name.toLowerCase())).map(i => i.id), []);
  for (const id of gear) assert.ok(CLASSES.some(c => canWear(c.id, id)), id);
  for (const id of CHRISTMAS_COLLECTIONS[0].gear) assert.ok(CLASSES.every(c => canWear(c.id, id)), id);
  for (const { ornament, gift, drink, treat, gear } of CHRISTMAS_COLLECTIONS) {
    assert.equal(new Set(gear.map(id => ITEMS[id].equip.slot)).size, 3);
    assert.ok(ITEMS[drink].drink && ITEMS[drink].heal > 0);
    assert.ok(!ITEMS[treat].drink && ITEMS[treat].heal > 0);
    assert.ok(itemSources(ornament).some(s => s.kind === 'christmasGift' && s.from === gift));
    assert.ok(itemSources(gift).some(s => s.kind === 'recipe'));
  }
});

test('the free Santa sack, its hat and the ornament log survive spending and reloading', () => {
  const game = new Game();
  game.chooseClass('rogue');
  const { inventory, collection } = game;
  const { gear, drink, treat, ornament } = CHRISTMAS_COLLECTIONS[0];
  assert.ok(openWelcomeSack(game));
  assert.equal(inventory.count(gear[0]), 1);
  assert.equal(inventory.count(drink), 1);
  assert.equal(inventory.count(treat), 1);
  assert.equal(inventory.count(ornament), 3);
  assert.ok(!openWelcomeSack(game));
  inventory.remove(ornament, 3);
  const log = JSON.parse(JSON.stringify(collection.serialize()));
  collection.load(null);
  collection.load(log);
  assert.ok(!openWelcomeSack(game));
  inventory.add(SANTA_SACK, 2);
  const index = inventory.slots.findIndex(s => s?.id === SANTA_SACK);
  assert.ok(!unwrapChristmasGift(game, undefined, SANTA_SACK));
  assert.ok(!unwrapChristmasGift(game, index, CHRISTMAS_COLLECTIONS[1].gift));
  assert.equal(inventory.count(SANTA_SACK), 2);
  UI.prototype._invDefault.call({ game }, index);
  assert.equal(inventory.count(SANTA_SACK), 1);
  assert.equal(inventory.count(gear[0]), 1);
  assert.equal(inventory.count(ornament), 3);
  assert.equal(collection.progress(CHRISTMAS_PAGE).got, 1);
});

test('all 24 presents can be crafted, opened and used for a full set without losing the title', () => {
  const game = new Game();
  game.chooseClass('wizard');
  const { inventory, collection } = game;
  for (const { gift, ornament, paper, ceramic, gear } of CHRISTMAS_COLLECTIONS) {
    inventory.clear();
    const recipe = CRAFT.find(r => r.result === gift);
    assert.ok(recipe.upgrade && !recipe.tool);
    const sheets = CHRISTMAS_RECIPES.papermaking.find(r => r.result === paper);
    const pottery = CHRISTMAS_RECIPES.pottery.find(r => r.result === ceramic);
    inventory.add(paper, sheets.qty);
    inventory.add(ceramic, pottery.qty);
    inventory.add('sugarcane', 1);
    game.skills.xp.crafting = xpForLevel(recipe.level);
    assert.notEqual(nextJob(game, 'craft')?.recipe?.result, gift);
    resolveCraft(game, { recipe, tally: {} });
    const index = inventory.slots.findIndex(s => s?.id === gift);
    assert.ok(unwrapChristmasGift(game, index, gift), gift);
    assert.ok(!unwrapChristmasGift(game, index, gift));
    assert.equal(inventory.count(ornament), 3);
    inventory.add('chisel', 1);
    for (const id of gear) {
      const pattern = CRAFT.find(r => r.result === id);
      const metal = pattern.inputs.find(i => i.id.endsWith('_bar'));
      inventory.add(metal.id, metal.qty);
      game.skills.xp.crafting = xpForLevel(pattern.level);
      resolveCraft(game, { recipe: pattern, tally: {} });
      assert.ok(inventory.has(id), id);
    }
    assert.equal(inventory.count(ornament), 0);
    assert.ok(collection.has(CHRISTMAS_PAGE, { id: ornament }));
  }
  assert.deepEqual(collection.progress(CHRISTMAS_PAGE), { got: 24, total: 24 });
  assert.ok(collection.titles().some(t => t.title === CHRISTMAS_TITLE));
  assert.ok(!openWelcomeSack(game));
  collection.setTitle(CHRISTMAS_PAGE);
  collection.load(JSON.parse(JSON.stringify(collection.serialize())));
  assert.equal(collection.title, CHRISTMAS_PAGE);
});

test('the Christmas calendar and guide follow live receipts and link all recipe pictures', () => {
  const game = new Game();
  const article = () => compendiumArticleHTML('christmas-on-orchard', null, game);
  const before = article();
  assert.match(before, /data-welcome-sack/);
  assert.equal(before.match(/data-jump-gift=/g).length, 24);
  assert.equal(before.match(/data-present=/g).length, 24);
  for (const id of season) {
    assert.ok(before.includes(`data-ency="item:${id}"`), id);
    assert.ok(before.includes('item-' + id + '.webp'), id);
  }
  openWelcomeSack(game);
  const after = article();
  assert.doesNotMatch(after, /data-welcome-sack/);
  assert.match(after, /1 \/ 24/);
  assert.match(after, /Santa’s Velvet Sack · ornament collected/);
  for (const term of ['santa hat', 'christmas', 'candy canes', 'north pole postbox']) {
    assert.ok(searchArticles(term).some(hit => hit.article.id === 'christmas-on-orchard'), term);
  }
});
