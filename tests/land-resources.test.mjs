import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conRecipes } from '../src/data/construction.js';
import { CRAFT } from '../src/data/crafting.js';
import { ITEMS } from '../src/data/items.js';
import { SMELT, SMITH } from '../src/data/smithing.js';
import { EMPYREAN_LEVEL } from '../src/data/tooltiers.js';
import { FLETCH } from '../src/data/trades.js';
import { xpForLevel } from '../src/data/xp.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { Game } from '../src/game/game.js';
import { guideEntries, itemSources, resourceCat } from '../src/game/skillguide.js';
import { bestTool } from '../src/game/tools.js';
import { gatheringTrip } from '../src/game/whatnext.js';

// Levels as tiers, on the 30,000-level life skill scale (resourcelevels.js).
const SOURCES = [
  ['ochre_clay_bank', 'ochre_clay', 'mining', 12, 'MacRitchie Reservoir', 'ore'],
  ['moonstone_vein', 'moonstone', 'mining', 62, 'Changi Coast', 'gem'],
  ['jelutong_tree', 'jelutong_logs', 'woodcutting', 28, 'Sungei Buloh Wetlands', 'log'],
  ['keruing_tree', 'keruing_logs', 'woodcutting', 82, 'Kranji Farmlands', 'log'],
  ['empyrean_lode', 'empyrean_ore', 'mining', EMPYREAN_LEVEL, 'The Celestial Peaks', 'ore'],
  ['empyrean_fig', 'empyrean_logs', 'woodcutting', EMPYREAN_LEVEL, 'The Shadow Rift', 'log'],
].map(([id, item, skill, tier, ...rest]) => [id, item, skill, resourceLevel(tier), ...rest]);
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const room = (world, o) => SIDES.map(([dx, dy]) => [o.x + dx, o.y + dy])
  .filter(([x, y]) => !world.isBlocked(x, y) && world.stepOk(o.x, o.y, x, y));
const start = layout => {
  const g = new Game({ layout });
  g.start();
  g.chooseClass('ranger');
  return g;
};

test('new land resources have marked regional worksites with room to gather in both layouts', () => {
  for (const layout of ['legacy', 'singapore']) {
    const g = start(layout), { world } = g;
    for (const [id, item, skill, level, region, cat] of SOURCES) {
      const area = world.groves.find(a => a.objId === id);
      const spots = world.objects.filter(o => o.objId === id);
      assert.ok(spots.length >= 5, `${layout} ${id} has a full worksite`);
      assert.equal(area?.count, spots.length);
      assert.equal(area?.region, region);
      for (const o of spots) {
        assert.equal(world.zoneAt(o.x, o.y)?.name, region);
        assert.equal(world.objectAt(o.x, o.y), o);
        assert.ok(o.wasWalkable, `${id} preserves saves on its tile`);
        assert.ok(room(world, o).length >= 2, `${id} has two usable sides`);
        assert.ok(spots.every(p => p === o || Math.max(Math.abs(p.x - o.x), Math.abs(p.y - o.y)) >= 2), `${id} has a walkway between nodes`);
      }
      if (layout === 'singapore') assert.equal(gatheringTrip(g, spots[0])?.goal, spots[0], `${id} has a safe route`);
      assert.equal(resourceCat(item), cat);
      assert.ok(guideEntries(skill).some(r => r.level === level && r.objIds.includes(id)));
      assert.ok(itemSources(item).some(r => r.kind === 'node' && r.source.objIds.includes(id)));
    }
  }
});

test('land resources respect unlock levels and feed the usual stations, including Empyrean tools', () => {
  const g = start('legacy');
  g.npcs = [];
  const stand = o => g._placePlayer(...room(g.world, o)[0]);
  const level = (skill, n) => { g.skills.xp[skill] = xpForLevel(n); };
  const find = id => g.world.objects.find(o => o.objId === id);
  for (const id of ['bronze_axe', 'bronze_pickaxe', 'hammer', 'tinderbox', 'chisel', 'knife']) {
    if (!g.inventory.has(id)) g.inventory.add(id, 1);
  }
  for (const [id, item, skill, required] of SOURCES) {
    const o = find(id);
    stand(o);
    level(skill, required - 1);
    g.defaultObjectAction(o);
    g.resolvePlayerAction();
    assert.equal(g.inventory.count(item), 0, `${id} stays locked below ${required}`);
    level(skill, required);
    g.defaultObjectAction(o);
    g.resolvePlayerAction();
    assert.ok(g.inventory.count(item) > 0, `${id} produces ${item}`);
  }

  const furnace = find('furnace'), anvil = find('anvil'), kiln = find('kiln'), craft = find('crafting_table');
  const smelt = SMELT.find(r => r.result === 'empyrean_bar');
  const pick = SMITH.find(r => r.result === 'empyrean_pickaxe');
  stand(furnace);
  g.inventory.add('empyrean_ore', 1);
  g.inventory.add('granite', 2);
  level('smithing', smelt.level);
  g.startSmelt(smelt, furnace, 2);
  g.resolvePlayerAction();
  assert.ok(g.inventory.count('empyrean_bar') >= 2);
  stand(anvil);
  level('smithing', pick.level);
  g.startSmith(pick, anvil, 1);
  g.resolvePlayerAction();
  assert.equal(bestTool(g, 'pickaxe'), 'empyrean_pickaxe');

  const brick = conRecipes('kiln').find(r => r.inputs[0][0] === 'ochre_clay');
  stand(kiln);
  level('construction', brick.level);
  g.startRecipe('construction', brick, kiln, 1);
  g.resolvePlayerAction();
  assert.ok(g.inventory.count('brick') >= 2);
  const ring = CRAFT.find(r => r.result === 'moonstone_ring');
  stand(craft);
  g.inventory.add('gold_bar', 1);
  level('crafting', ring.level);
  g.startCraft(ring, craft, 1);
  g.resolvePlayerAction();
  assert.equal(g.inventory.count('moonstone_ring'), 1);

  level('firemaking', resourceLevel(EMPYREAN_LEVEL));
  assert.notEqual(g.startFiremaking('empyrean_logs', 1), false);
  for (let i = 0; i < 4; i++) g.update(600);
  assert.ok(g.inventory.has('empyrean_ash'));
  assert.ok(FLETCH.some(r => r.result === 'empyrean_arrow' && r.inputs.some(([id]) => id === 'empyrean_bar')));
  assert.ok(ITEMS.empyrean_arrow.arrowStr > ITEMS.eternal_arrow.arrowStr);
  assert.ok(ITEMS.empyrean_rounds.roundStr > ITEMS.eternal_rounds.roundStr);
});
