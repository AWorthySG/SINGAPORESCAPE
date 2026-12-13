import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TACKLE } from '../src/data/fishingWaters.js';
import { ITEMS } from '../src/data/items.js';
import { COOKING } from '../src/data/cooking.js';
import { SHOPS } from '../src/data/shops.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { TOOL_TIERS } from '../src/data/tooltiers.js';
import { specialtyRate } from '../src/game/lifespecialties.js';
import { bestTool, toolBonus, toolBonusSource, toolLadder } from '../src/game/tools.js';

test('Kampong and Siloso each supply every consumable on the fishing menu', () => {
  const consumables = Object.values(TACKLE).map((t) => t.itemId).filter(Boolean);
  for (const id of ['prawn_bait', 'tamban_bait', 'squid_bait', 'fishing_bait', 'feather_lure']) {
    assert.ok(consumables.includes(id), id);
  }
  for (const shop of [SHOPS.general, SHOPS.rq_siloso_shack]) {
    for (const id of consumables) {
      assert.ok(ITEMS[id].stackable && ITEMS[id].value > 0, id);
      assert.equal(shop.stock.filter((s) => s.id === id && s.qty > 0).length, 1, id);
    }
  }
});

test('the Egi catch has its own meal separate from longfin squid', () => {
  const recipe = COOKING.raw_bigfin_reef_squid;
  assert.ok(ITEMS.raw_bigfin_reef_squid.tags.includes('raw'));
  assert.equal(recipe.level, resourceLevel(35));
  assert.notEqual(recipe.result, COOKING.raw_longfin_squid.result);
  assert.ok(ITEMS[recipe.result].heal > 0 && recipe.xp > 0);
});

test('a rod enables the strongest unlocked fishing tier once, with a rod winning ties', () => {
  const slots = ['steel_net', 'mithril_lobster_pot', 'rune_harpoon'].map((id) => ({ id }));
  const g = { inventory: { slots }, skills: { level: () => resourceLevel(50) }, jobClass: 'lancer' };
  assert.equal(toolBonusSource(g, 'rod'), null);
  assert.equal(toolBonus(g, 'rod').speed, 0);
  slots.push({ id: 'fishing_rod' });
  assert.equal(bestTool(g, 'rod'), 'fishing_rod');
  assert.equal(toolBonusSource(g, 'rod'), 'mithril_lobster_pot');
  assert.equal(toolBonus(g, 'rod'), TOOL_TIERS[ITEMS.mithril_lobster_pot.toolTier]);
  assert.equal(specialtyRate(g, 'fish'), 1.25);
  slots.push({ id: 'mithril_rod' });
  assert.deepEqual(toolLadder(g, 'fishing').filter((row) => row.inUse).map((row) => row.id), ['mithril_rod']);
});
