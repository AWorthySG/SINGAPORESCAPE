import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conRecipes } from '../src/data/construction.js';
import { CRAFT } from '../src/data/crafting.js';
import { TERRAIN } from '../src/data/world.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { craftingRecipeKey, readCraftingProject } from '../src/game/craftingtracker.js';
import { Game } from '../src/game/game.js';
import { readResumeTask } from '../src/game/resumetask.js';
import { guideEntries, itemSources, resourceCat } from '../src/game/skillguide.js';
import { gatheringTrip } from '../src/game/whatnext.js';

const SOURCES = [
  { id: 'laterite_rock', item: 'laterite', area: 'Bukit Timah', level: 24 },
  { id: 'quartz_rock', item: 'quartz', area: 'Pulau Ubin', level: 36 },
].map((s) => ({ ...s, level: resourceLevel(s.level) }));   // (tiers on the 30,000-level life skill scale)
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const blockedGround = new Set([TERRAIN.WATER, TERRAIN.PATH, TERRAIN.WOOD]);
const boot = () => {
  const game = new Game({ layout: 'singapore' });
  game.start();
  game.chooseClass('ranger');
  return game;
};
const level = (game, skill, wanted) => { game.skills.xp[skill] = xpForLevel(wanted); };
const mine = (game, rock) => {
  game.defaultObjectAction(rock);
  game.resolvePlayerAction();
};
const standBeside = (game, obj) => {
  const p = SIDES.map(([dx, dy]) => [obj.x + dx, obj.y + dy]).find(([x, y]) => !game.world.isBlocked(x, y));
  assert.ok(p, obj.objId);
  game._placePlayer(...p);
};

test('the new minerals can be found in the Mining and item guides and reached by safe transport', () => {
  const game = boot(), { world } = game;
  for (const { id, item, area, level: required } of SOURCES) {
    assert.ok(guideEntries('mining').some((row) => row.level === required && row.objIds.includes(id)));
    assert.equal(resourceCat(item), 'ore');
    assert.ok(itemSources(item).some((row) => row.kind === 'node' && row.source.objIds.includes(id)));
    const rocks = world.objects.filter((o) => o.objId === id);
    assert.equal(rocks.length, 6, area);
    for (const rock of rocks) {
      const { x, y } = rock;
      assert.equal(world.zoneAt(x, y)?.name, area);
      assert.equal(world.objectAt(x, y), rock);
      assert.equal(blockedGround.has(world.terrainAt(x, y)), false);
      assert.ok(SIDES.filter(([dx, dy]) => !world.isBlocked(x + dx, y + dy)).length >= 2);
      const trip = gatheringTrip(game, rock);
      assert.equal(trip?.goal, rock, `safe approach at ${x},${y}`);
      if (id === 'quartz_rock') assert.equal(trip.ferry?.destination.placeId, 'pulau_ubin');
      const task = { kind: 'work', id, x, y };
      assert.deepEqual(readResumeTask(game, task), task);
    }
  }
});

test('Mining unlocks each new resource at its own level and feeds the existing kiln and Crafting recipes', () => {
  const game = boot();
  if (!game.inventory.has('bronze_pickaxe')) game.inventory.add('bronze_pickaxe', 1);
  for (const { id, item, level: required } of SOURCES) {
    const rock = game.world.objects.find((o) => o.objId === id);
    standBeside(game, rock);
    level(game, 'mining', required - 1);
    mine(game, rock);
    assert.equal(game.inventory.count(item), 0, `locked below Mining ${required}`);
    level(game, 'mining', required);
    rock.oresLeft = 1;
    mine(game, rock);
    assert.equal(game.inventory.count(item), 1);
    assert.ok(game.skills.xp.mining > xpForLevel(required));
    assert.equal(rock.depleted, true);
    for (let i = 0; i < rock.def.respawn; i++) game.world.tick();
    assert.equal(rock.depleted, false);
  }

  const kiln = game.world.objects.find((o) => o.def.type === 'kiln');
  const table = game.world.objects.find((o) => o.def.type === 'craft');
  const brick = conRecipes('kiln').find((r) => r.inputs[0][0] === 'laterite');
  const glass = CRAFT.find((r) => r.inputs[0].id === 'quartz');
  assert.ok(brick && glass);
  const variants = [
    ['construction', kiln, 'kiln', brick, 'laterite', 'clay', 'brick', 2],
    ['crafting', table, 'craft', glass, 'quartz', 'sandstone', 'molten_glass', 1],
  ];
  for (const [skill, station, mode, recipe, material, original, output, made] of variants) {
    const inputs = [{ id: material, qty: 1 }], oldInputs = [{ id: original, qty: 1 }];
    const newPin = readCraftingProject({ key: craftingRecipeKey(skill, output, inputs), batches: 1 });
    const oldPin = readCraftingProject({ key: craftingRecipeKey(skill, output, oldInputs), batches: 1 });
    assert.ok(newPin && oldPin);
    assert.notEqual(newPin.key, oldPin.key);
    standBeside(game, station);
    level(game, skill, recipe.level - 1);
    const make = () => {
      if (skill === 'crafting') game.startCraft(recipe, station, 1);
      else game.startRecipe(skill, recipe, station, 1);
      game.resolvePlayerAction();
    };
    make();
    assert.equal(game.inventory.count(material), 1);
    assert.equal(game.inventory.count(output), 0);
    level(game, skill, recipe.level);
    make();
    assert.equal(game.inventory.count(material), 0);
    assert.equal(game.inventory.count(output), made);
    const glassware = () => game.inventory.count('glass_orb') + game.inventory.count('vial');
    const beforeGlassware = glassware();
    game.inventory.add(material, 1);
    game.inventory.add(original, 1);
    game.startAll(mode, station);
    game.resolvePlayerAction();
    assert.equal(game.inventory.count(material), 0);
    assert.equal(game.inventory.count(original), 0);
    // Craft all can use up the glass in the next unlocked glassblowing step.
    const onward = output === 'molten_glass' ? glassware() - beforeGlassware : 0;
    assert.equal(game.inventory.count(output) + onward, 2 * made + 1);
  }
});
