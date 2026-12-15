import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIG_SITE_BY_ID, MUSEUM_SET_BY_ID, restoreRecipes } from '../src/data/archaeology.js';
import { DISHES } from '../src/data/cooking.js';
import { CRAFT } from '../src/data/crafting.js';
import { TRADE_RECIPES } from '../src/data/islandTrades.js';
import { ITEMS } from '../src/data/items.js';
import { NPCS } from '../src/data/npcs.js';
import { SLAYER_TASKS } from '../src/data/slayer.js';
import { FLETCH, POTIONS } from '../src/data/trades.js';
import { WILDLIFE } from '../src/data/wildlife.js';
import { Game } from '../src/game/game.js';
import { minimumDropLevel } from '../src/data/dropEquipment.js';
import { COOKING } from '../src/game/skilling.js';

test('regional gathering and hunts provide the materials for their production recipes', () => {
  const g = new Game({ layout: 'singapore', wildTrees: false });
  g.newGame();
  const sites = {
    'Pulau Ubin': ['rhu_tree', 'ubin_grunter_run', 'ubin_netmakers_dig'],
    'Changi Coast': ['brine_clay_seam', 'changi_squid_run', 'changi_purslane_bank', 'pottery_wheel', 'paper_press'],
    'Mandai Rainforest': ['damar_tree', 'mandai_garnet_seam', 'damar_understory', 'tea_counter'],
  };
  // The fish runs became the region's mixed waters when fishing went by
  // location (#1083, #1084): a water there holds the run's catch.
  const RUNS = { ubin_grunter_run: 'raw_crescent_grunter', changi_squid_run: 'raw_longfin_squid' };
  for (const [region, ids] of Object.entries(sites)) {
    for (const id of ids) {
      const here = (o) => g.world.zoneAt(o.x, o.y)?.name === region;
      const found = RUNS[id] ? g.world.objects.some((o) => here(o) && o.def.catches?.some((c) => c.id === RUNS[id]))
        : g.world.objects.some((o) => o.objId === id && here(o));
      assert.ok(found, `${region}: ${id}`);
    }
  }

  for (const family of WILDLIFE.filter((w) => w.task)) {
    assert.ok(ITEMS[family.material]);
    assert.ok(SLAYER_TASKS.some((task) => task.family === family.family && task.req === family.task.req));
    for (const [id] of family.forms) {
      assert.ok(g.npcs.some((npc) => npc.npcId === id && g.world.zoneAt(npc.spawnX, npc.spawnY)?.name === family.zone), id);
      assert.ok(NPCS[id].alwaysDrop.some((drop) => drop.id === family.material));
      // Equipment drops follow the gear's level since #1072: a form too young
      // for its family's piece leaves it to the recipe checked below.
      if (minimumDropLevel(family.gear) <= NPCS[id].level) assert.ok(NPCS[id].dropTable.some((drop) => drop.id === family.gear), `${id} drops ${family.gear}`);
    }
  }

  assert.equal(COOKING.raw_crescent_grunter.result, 'grilled_crescent_grunter');
  assert.equal(COOKING.raw_longfin_squid.result, 'grilled_longfin_squid');
  const recipes = [...FLETCH, ...CRAFT, ...DISHES, ...Object.values(TRADE_RECIPES).flat(),
    { result: 'mandai_prospectors_infusion', ...POTIONS.mandai_prospectors_infusion }];
  for (const [result, material] of [
    ['rhu_surf_rod', 'weathered_net_cord'],
    ['rhu_shortbow', 'rhu_logs'],
    ['damar_resin_wand', 'flying_frog_membrane'],
    ['mandai_canopy_ring', 'polished_mandai_garnet'],
    ['ubin_grunter_rice', 'grilled_crescent_grunter'],
    ['changi_purslane_squid', 'grilled_longfin_squid'],
    ['changi_salt_jar', 'brine_clay'],
    ['changi_ink_paper', 'reef_squid_ink'],
    ['damar_glade_tea', 'changi_ink_paper'],
    ['mandai_prospectors_infusion', 'polished_mandai_garnet'],
  ]) {
    assert.ok(ITEMS[result] && ITEMS[material], result);
    assert.ok(recipes.some((r) => r.result === result && r.inputs.some((input) => (input.id ?? input[0]) === material)), result);
  }

  const yard = DIG_SITE_BY_ID.ubin_netmakers_dig;
  const set = MUSEUM_SET_BY_ID.ubin_netmakers;
  assert.equal(set.site, yard.id);
  for (const relic of yard.relics) {
    const recipe = restoreRecipes().find((r) => r.result === relic.id);
    assert.ok(recipe.inputs.some(([id]) => id === yard.gives), relic.id);
    assert.ok(ITEMS[relic.id] && ITEMS[relic.encrusted], relic.id);
  }
});
