import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sigIdFor } from '../src/data/bossWeapons.js';
import { getItem } from '../src/data/items.js';
import { Equipment } from '../src/game/equipment.js';
import { Game } from '../src/game/game.js';
import { canCompareGear, gearComparison } from '../src/game/gearcomparison.js';

function player(jobClass = 'rogue', level = 99) {
  return { jobClass, equipment: new Equipment(), skills: { level: () => level },
    goesOffhand: Game.prototype.goesOffhand };
}
const stat = (result, key) => result.stats.find((row) => row.key === key);

test('gear comparison gives the same base stats for every quality of either copy', () => {
  const g = player('rogue', 10);
  g.equipment.set('ring', 'sapphire_ring', 'fine');
  const preview = gearComparison(g, 'kelong_claw_ring');
  const actual = gearComparison(g, 'kelong_claw_ring', 'mythic');
  assert.equal(preview.slot, 'ring');
  assert.equal(preview.worn, 'sapphire_ring');
  assert.equal(preview.wornQuality, 'fine');
  assert.equal(preview.ready, false);
  assert.deepEqual(preview.checks.find((r) => !r.met),
    { label: 'Defence level 45', detail: 'You have 10', met: false });
  assert.equal(stat(preview, 'defence').to, getItem('kelong_claw_ring').equip.bonuses.defence);
  assert.equal(stat(preview, 'defence').from, getItem('sapphire_ring').equip.bonuses.defence);
  assert.deepEqual(actual.stats, preview.stats);
  for (const row of actual.stats) assert.equal(row.delta, Math.round((row.to - row.from) * 100) / 100);
  assert.equal(canCompareGear('fishing_bait'), false);
  assert.equal(canCompareGear('bronze_pickaxe'), false);
});

test('main-hand comparison discloses carry separately from base stats', () => {
  const g = player();
  g.equipment.set('weapon', 'bronze_dagger', 'fine');
  g.equipment.refines.bronze_dagger = 8;
  const before = g.equipment.serialize();
  const result = gearComparison(g, 'iron_dagger', null, 'weapon');
  assert.equal(result.slot, 'weapon');
  assert.equal(result.twoHanded, false);
  assert.equal(result.carry.refine.carried, 8);
  assert.equal(stat(result, 'strength').from, getItem('bronze_dagger').equip.bonuses.strength);
  assert.equal(stat(result, 'strength').to, getItem('iron_dagger').equip.bonuses.strength);
  assert.ok(stat(result, 'swing').lowerIsBetter);
  assert.deepEqual(g.equipment.serialize(), before);
});

test('off-hand comparisons use the twin item’s base stats and disclose slot locks', () => {
  const g = player(null);
  g.equipment.set('weapon', 'bronze_dagger', 'fine');
  g.equipment.set('shield', 'bronze_dagger', 'mythic');
  g.equipment.offRefines.bronze_dagger = 3;
  const off = gearComparison(g, 'iron_dagger', null, 'shield');
  assert.deepEqual(off.slots, ['weapon', 'shield']);
  assert.equal(off.wornQuality, 'mythic');
  assert.equal(stat(off, 'strength').from, getItem('bronze_dagger').equip.bonuses.strength);
  assert.equal(stat(off, 'swing'), undefined);
  const bow = gearComparison(g, 'shortbow');
  assert.equal(bow.stowed, 'bronze_dagger');
  assert.equal(bow.twoHanded, true);
  g.equipment.set('weapon', 'shortbow');
  assert.ok(gearComparison(g, 'wooden_shield').checks.some((check) => !check.met && check.label.includes('both hands')));
});

test('class-exclusive boss weapons and armour families show equip restrictions', () => {
  const g = player();
  const id = sigIdFor('kelong_king_crab');
  assert.ok(getItem(id).signature);
  g.jobClass = 'archer';
  const sig = gearComparison(g, id);
  assert.equal(sig.ready, false);
  assert.ok(sig.checks.some((req) => !req.met && req.label.endsWith('exclusive')));
  const armour = gearComparison(g, 'kelong_carapace');
  assert.equal(armour.ready, false);
  assert.ok(armour.checks.some((req) => !req.met && req.label.endsWith('armour')));
});
