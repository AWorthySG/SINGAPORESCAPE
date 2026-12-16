import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { LANTERN_COLLECTIONS, LANTERN_GEAR, LANTERN_GOODS, LANTERN_PATCHES, LANTERN_RECIPES } from '../src/data/lanternMarket.js';
import { CLASSES, canWear } from '../src/data/classes.js';
import { searchArticles } from '../src/data/compendium.js';
import { compendiumArticleHTML } from '../src/ui/compendiumui.js';
import { CRAFT } from '../src/data/crafting.js';
import { fieldGearId, FIELDWORK_COST } from '../src/data/fieldMaterials.js';
import { ITEMS } from '../src/data/items.js';
import { OBJECTS } from '../src/data/objects.js';
import { xpForLevel, maxXpFor } from '../src/data/xp.js';
import { Game } from '../src/game/game.js';
import { reworkGear } from '../src/game/fieldwork.js';
import { resolveForage } from '../src/game/islandTrades.js';
import { resolveCraft, resolveRecipe } from '../src/game/skilling.js';
import { itemSources, recipeActionXp, recipesFor } from '../src/game/skillguide.js';
import { itemArtSrc, itemIconSVG } from '../src/render/icons.js';
import { worldArtBox } from '../src/render/sprites.js';

const gear = Object.keys(LANTERN_GEAR);
const goods = Object.keys(LANTERN_GOODS);
const market = [...goods, ...gear, ...gear.map(fieldGearId)];

test('Lantern Market adds 24 paired harvests, 96 workshop goods and 72 designs with fittings', () => {
  assert.equal(LANTERN_COLLECTIONS.length, 24);
  assert.equal(LANTERN_PATCHES.length, 24);
  assert.equal(goods.length, 144);
  assert.equal(gear.length, 72);
  assert.equal(new Set(market).size, 288);
  const names = new Set(market.map(id => ITEMS[id].name.toLowerCase()));
  assert.equal(names.size, market.length);
  assert.deepEqual(Object.keys(ITEMS).filter(id => !market.includes(id) && names.has(ITEMS[id].name.toLowerCase())), []);
  for (const { patch, pick, fibre, tea, kueh, gear } of LANTERN_COLLECTIONS) {
    assert.equal(new Set(gear.map(id => ITEMS[id].equip.slot)).size, 3);
    for (const id of [pick, fibre]) {
      assert.ok(itemSources(id).some(s => s.kind === 'node' && s.source.objIds.includes(patch.objId)), id);
    }
    assert.ok(ITEMS[tea].drink && ITEMS[tea].heal > 0);
    assert.ok(!ITEMS[kueh].drink && ITEMS[kueh].heal > 0);
  }
});

for (const layout of ['singapore', 'legacy']) test('Lantern Market has two reachable plants per harvest on ' + layout, () => {
  const game = new Game({ layout });
  game.chooseClass('corsair');
  const { world, inventory } = game;
  for (const { objId, gives, fibre, level } of LANTERN_PATCHES) {
    const plants = world.objects.filter(o => o.objId === objId);
    assert.equal(plants.length, 2, objId);
    for (const obj of plants) {
      const { x, y } = obj;
      assert.equal(world.objectAt(x, y), obj);
      assert.ok([[0,1], [0,-1], [1,0], [-1,0]].some(([dx,dy]) =>
        !world.isBlocked(x + dx, y + dy) && world.stepOk(x + dx, y + dy, x, y)), objId);
      inventory.clear();
      game.skills.xp.foraging = xpForLevel(level - 1);
      resolveForage(game, { obj });
      assert.equal(inventory.count(gives), 0);
      game.skills.xp.foraging = xpForLevel(level);
      resolveForage(game, { obj });
      assert.ok(inventory.count(gives) > 0, gives);
      assert.equal(inventory.count(fibre), inventory.count(gives), fibre);
    }
  }
});

test('all four workshops produce each listed batch and grant the advertised XP', () => {
  const game = new Game();
  game.chooseClass('corsair');
  for (const [skill, recipes] of Object.entries(LANTERN_RECIPES)) {
    assert.equal(recipes.length, 24);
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
      resolveRecipe(game, { skill, recipe, tally: {} });
      for (const [id] of recipe.inputs) assert.equal(game.inventory.count(id), 0, id);
      assert.equal(game.inventory.count(result), row.output.qty, result);
      assert.equal(game.skills.xp[skill], expected, result);
    }
  }
});

test('all 72 market designs can be made at their unlock and reworked back and forth', () => {
  const game = new Game();
  game.chooseClass('fisher');
  const bag = game.inventory;
  const rows = recipesFor('crafting');
  for (const id of gear) {
    const recipe = CRAFT.find(r => r.result === id);
    assert.ok(recipe.upgrade && recipe.tool === 'chisel' && recipe.xp > 0, id);
    assert.ok(rows.some(r => r.output.id === id && r.level === recipe.level), id);
    bag.clear();
    bag.add('chisel', 1);
    for (const input of recipe.inputs) bag.add(input.id, input.qty);
    game.skills.xp.crafting = xpForLevel(recipe.level - 1);
    resolveCraft(game, { recipe, tally: {} });
    assert.equal(bag.count(id), 0, id);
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
    assert.equal(bag.countQ(kit, 'epic'), 1);
    assert.ok(reworkGear(game, kit, 'epic'));
    assert.equal(bag.countQ(id, 'epic'), 1);
  }
});

test('all classes can make the starter mantle and each piece has a class that can wear it', () => {
  const [first] = LANTERN_COLLECTIONS;
  const mantle = first.gear[1];
  assert.ok(CLASSES.every(c => canWear(c.id, mantle)));
  assert.equal(ITEMS[mantle].equip.combatLevel, 15);
  assert.deepEqual(ITEMS[mantle].equip.req, { defence: 15 });
  const recipe = CRAFT.find(r => r.result === mantle);
  assert.equal(recipe.level, 60);
  assert.deepEqual(recipe.inputs, [
    { id: 'iron_bar', qty: 1 }, { id: first.fibre, qty: 3 }, { id: first.paper, qty: 2 },
  ]);
  for (const id of gear) {
    assert.ok(CLASSES.some(c => canWear(c.id, id)), id);
    for (const c of CLASSES) assert.equal(canWear(c.id, id), canWear(c.id, fieldGearId(id)), id);
  }
});

test('the Compendium lists all 288 illustrations as item links and indexes their names', () => {
  const html = compendiumArticleHTML('lantern-market');
  assert.equal(html.match(/class="cp-collection"/g).length, 24);
  for (const id of market) {
    assert.ok(html.includes(`data-ency="item:${id}"`), id);
    assert.ok(html.includes('item-' + id + '.webp'), id);
  }
  for (const term of ['moon rabbit slippers', 'otter puppet', 'eclipse fig tree', 'pineapple mitts · fieldwork']) {
    assert.ok(searchArticles(term).some(hit => hit.article.id === 'lantern-market'), term);
  }
});

test('every market item and plant has a dedicated illustration', () => {
  const read = path => readFileSync(new URL('../' + path, import.meta.url));
  const hash = bytes => createHash('sha256').update(bytes).digest('hex');
  const painted = new Map();
  function illustration(src, path, size) {
    assert.equal(src?.split('?')[0], path);
    const data = read(path);
    // Lossless, or (the unified harvest art of #1190) lossy WebP with an alpha channel.
    const kind = data.toString('ascii', 12, 16);
    assert.ok(kind === 'VP8L' || (kind === 'VP8X' && data[20] & 0x10), path);
    const wh = data.readUInt32LE(21);
    assert.deepEqual(kind === 'VP8X' ? [1 + data.readUIntLE(24, 3), 1 + data.readUIntLE(27, 3)]
      : [1 + (wh & 0x3fff), 1 + ((wh >> 14) & 0x3fff)], [size, size], path);
    const key = hash(data);
    assert.ok(!painted.has(key), path + ' duplicates ' + painted.get(key));
    painted.set(key, path);
  }
  for (const id of market) {
    assert.ok(!ITEMS[id].artFrom, id);
    assert.ok(itemIconSVG(id).includes('item-' + id + '.webp'), id);
    illustration(itemArtSrc(id), 'assets/icons/item-' + id + '.webp', 160);
  }
  const previous = globalThis.Image;
  globalThis.Image = class { complete = true; naturalWidth = 360; naturalHeight = 360; };
  try {
    for (const { objId } of LANTERN_PATCHES) {
      const box = worldArtBox({ objId, def: OBJECTS[objId], x: 12, y: 20 });
      illustration(box?.img.src, 'assets/world/obj-' + objId + '.webp', 360);
    }
  } finally {
    if (previous === undefined) delete globalThis.Image;
    else globalThis.Image = previous;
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
