import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';
import { ITEMS } from '../src/data/items.js';
import { OBJECTS } from '../src/data/objects.js';
import { PORT_RESOURCES } from '../src/data/portResources.js';
import { BAIT_XP } from '../src/game/culling.js';
import { LUCKY_XP_MULT } from '../src/game/gathering.js';
import { harvestEntries } from '../src/game/harvestCatalogue.js';
import { Inventory } from '../src/game/inventory.js';
import { resourceCatalogue } from '../src/game/resourceCatalogue.js';
import { GATHER_SKILLS, MAKE_SKILLS, gatherSources, recipeActionXp, recipesFor } from '../src/game/skillguide.js';
import { GEM_XP, NIGHT_TREE_BONUS } from '../src/game/skilling.js';
import { Skills } from '../src/game/skillset.js';
import { actionXp } from '../src/game/xprate.js';
import { resourceGallery, resourcePortrait } from '../src/ui/resourceCatalogue.js';

function player() {
  const bus = new EventBus();
  const skills = new Skills(bus);
  skills.timeMult = () => assert.fail('Opening the catalogue spent rested time');
  return { skills, inventory: new Inventory(bus), jobClass: 'archer', isNight: () => false };
}

function atNode(rows, id, key) {
  const method = rows.find(row => row.id === id)?.methods.find(m => m.node?.key === key);
  assert.ok(method, `${id} at ${key}`);
  return method;
}

test('Wildlife tracks shows each habitat with a painted find and a crafting use', () => {
  const g = player();
  const tracks = gatherSources().filter(s => s.skill === 'hunter' && s.tracking);
  const gallery = resourceGallery(g, 'hunter', { filter: 'tracks' });
  const recipes = recipesFor('crafting');
  assert.equal(tracks.length, 14);
  assert.ok(tracks.some(s => s.key === 'perak_argus'));
  assert.ok(tracks.some(s => s.key === 'siak_roost'));
  for (const spot of tracks) {
    const item = spot.gives[0].id;
    assert.ok(gallery.includes(`obj-${spot.key}.webp`), spot.key);
    assert.ok(gallery.includes(`item-${item}.webp`), item);
    assert.ok(recipes.some(r => r.inputs.some(i => i.id === item)), item);
  }
  assert.ok(!gallery.includes('obj-bird_snare.webp'));
});

test('regional materials have country search, a gather source and a level-one workshop use', () => {
  const g = player();
  const recipes = recipesFor('crafting');
  assert.equal(new Set(PORT_RESOURCES.map(r => r.drop)).size, 20);
  for (const { node, id, drop, country, location, count = 1, result, qty } of PORT_RESOURCES) {
    const row = atNode(resourceCatalogue(g, node.skill), drop, id);
    assert.ok(row.xp > 0 && !row.bonus, drop);
    for (const text of [country, location]) {
      const html = resourceGallery(g, node.skill, { text, filter: 'main' });
      assert.ok(html.includes(`data-item="${drop}"`), text + ' · ' + drop);
      assert.ok(html.includes(`item-${drop}.webp`), drop);
    }
    const recipe = recipes.find(r => r.inputs.some(i => i.id === drop) && r.output.id === result);
    assert.equal(recipe.level, 1, drop);
    assert.equal(recipe.inputs[0].qty, count);
    assert.equal(recipe.output.qty, qty);
  }
});

test('search keeps XP paired with its source and shows full-size locked art', () => {
  const g = player();
  const skill = 'mining';
  const rock = gatherSources().find(node => node.key === 'gold_rock');
  const html = resourceGallery(g, skill, { text: rock.name, filter: 'locked' });
  assert.match(html, /data-item="gold_ore"/);
  assert.match(html, /width="160"/);
  assert.ok(html.includes(Math.round(actionXp(g, rock)).toLocaleString('en-GB') + ' XP per swing'));
  assert.match(html, /XP for the first bonus gem/);
  const detail = resourcePortrait(g, skill, 'gold_ore', 0);
  assert.match(detail, /width="240"/);
  assert.match(detail, /sg-node-art/);
  assert.doesNotMatch(resourceGallery(g, skill, { text: rock.name, filter: 'level' }), /data-item="gold_ore"/);
});

test('each resource appears once per skill and keeps all gathering, harvest and workshop sources', () => {
  const game = player();
  for (const skill of new Set([...GATHER_SKILLS, ...MAKE_SKILLS])) {
    if (skill === 'fishing') continue;
    const rows = resourceCatalogue(game, skill);
    const items = new Map(rows.map(row => [row.id, row]));
    assert.equal(items.size, rows.length, `Duplicate ${skill} resource`);
    for (const row of rows) {
      assert.equal(row.name, ITEMS[row.id].name);
      assert.ok(row.methods.length, row.id);
      assert.equal(row.level, Math.min(...row.methods.map(m => m.level)), row.id);
    }
    for (const node of gatherSources().filter(s => s.skill === skill)) {
      for (const { id } of node.gives) atNode(rows, id, node.key);
    }
    for (const entry of harvestEntries(game, skill)) {
      const methods = items.get(entry.id)?.methods;
      assert.ok(methods?.some(m => m.recipe?.key === entry.recipe.key && m.xp === entry.xp && m.unit === entry.unit),
        `${skill} harvest of ${entry.id} from ${entry.source}`);
    }
    for (const recipe of recipesFor(skill)) {
      if (!recipe.output) continue;
      const methods = items.get(recipe.output.id)?.methods;
      assert.ok(methods?.some(m => m.recipe?.key === recipe.key), `${skill} recipe ${recipe.key} for ${recipe.output.id}`);
    }
  }
});

test('a gem has distinct XP from a gem rock, a bonus while mining ore and a lucky cache', () => {
  const game = player();
  game.skills.activityBonus = () => 20;
  const rows = resourceCatalogue(game, 'mining');
  const ore = atNode(rows, 'gold_ore', 'gold_rock');
  const gem = atNode(rows, 'sapphire', 'gem_rock');
  const bonus = atNode(rows, 'sapphire', 'gold_rock');
  assert.equal(ore.xp, actionXp(game, ore.node));
  assert.equal(gem.xp, actionXp(game, gem.node));
  assert.equal(gem.unit, 'per swing');
  assert.ok(!gem.extra);
  assert.equal(bonus.extra, true);
  assert.equal(bonus.xp, game.skills.xpAtLevel('mining', GEM_XP, 'resource'));
  const cache = rows.find(row => row.id === 'sapphire').methods.find(m => m.unit === 'per cache');
  const first = gatherSources().find(node => node.skill === 'mining');
  assert.equal(cache.xp, game.skills.xpAtLevel('mining', Math.round(first.xp * LUCKY_XP_MULT), 'resource'));
});

test('moonlit kapok shows the current chop XP beside its logs and incidental finds', () => {
  const game = player();
  const day = atNode(resourceCatalogue(game, 'woodcutting'), 'moonwood_logs', 'moonlit_kapok');
  assert.equal(day.xp, game.skills.xpAtLevel('woodcutting', OBJECTS.moonlit_kapok.xp, 'resource'));
  game.isNight = () => true;
  const night = resourceCatalogue(game, 'woodcutting');
  const expected = game.skills.xpAtLevel('woodcutting', OBJECTS.moonlit_kapok.xp * NIGHT_TREE_BONUS, 'resource');
  for (const id of ['moonwood_logs', 'birds_nest', 'field_find_moonwood_logs']) {
    const method = atNode(night, id, 'moonlit_kapok');
    assert.equal(method.xp, expected);
    assert.equal(method.unit, 'per chop');
    assert.ok(!method.extra);
  }
});

test('Hunter quotes one baited catch for a feather bundle and its bonus meat without consuming bait', () => {
  const game = player();
  game.inventory.add('hunter_bait', 1);
  const rows = resourceCatalogue(game, 'hunter');
  const feathers = atNode(rows, 'feather', 'bird_snare');
  const meat = atNode(rows, 'raw_chicken', 'bird_snare');
  assert.equal(feathers.xp, game.skills.xpAtLevel('hunter', OBJECTS.bird_snare.xp * (1 + BAIT_XP), 'resource'));
  assert.equal(feathers.unit, 'per catch');
  assert.equal(meat.xp, feathers.xp);
  assert.equal(meat.bonus, true);
  assert.ok(!meat.extra);
  assert.equal(game.inventory.count('hunter_bait'), 1);
});

test('making a batch of arrows gives the recipe XP once for the entire batch', () => {
  const game = player();
  const arrows = resourceCatalogue(game, 'fletching').find(row => row.id === 'bronze_arrow');
  const batch = arrows.methods.find(m => m.recipe?.kind === 'fletch');
  assert.ok(batch.recipe.output.qty > 1);
  assert.equal(batch.unit, `per batch of ${batch.recipe.output.qty}`);
  assert.equal(batch.xp, recipeActionXp(game, batch.recipe));
});
