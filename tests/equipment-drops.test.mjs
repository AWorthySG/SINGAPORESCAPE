import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { equivalentArmour, equivalentWeapon } from '../src/data/classes.js';
import { gearAtLevel, waveDropTable, withWorkshopDrops } from '../src/data/dropEquipment.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { getItem, wearLevel } from '../src/data/items.js';
import { NPCS } from '../src/data/npcs.js';

test('world and field encounters only list equipment within their combat level', () => {
  for (const [npc, def] of Object.entries(NPCS)) {
    for (const { id } of def.dropTable || []) {
      if (!id || !getItem(id).equip) continue;
      assert.ok(wearLevel(id) <= def.level, `${npc} at ${def.level} drops ${id} requiring ${wearLevel(id)}`);
      assert.ok(!getItem(id).aworthy, `${npc} drops crest-only ${id}`);
    }
  }
});

test('ordinary drops preserve tied metals and advance at the actual wear level', () => {
  assert.equal(gearAtLevel('bronze_sword', 1), 'bronze_sword');
  assert.equal(gearAtLevel('iron_sword', 1), 'iron_sword');
  for (const [level, metal] of [[5, 'steel'], [20, 'mithril'], [40, 'rune'], [300, 'eternal']]) {
    const id = `${metal}_sword`;
    assert.notEqual(gearAtLevel('bronze_sword', level - 1), id);
    assert.equal(gearAtLevel('bronze_sword', level), id);
  }
  assert.equal(gearAtLevel('bronze_sword', 1000), 'eternal_sword');
});

test('each workshop tier takes 1% of the eligible equipment weight and stops at Aurora', () => {
  const ordinary = [{ id: 'eternal_sword', weight: 100 }];
  assert.deepEqual(withWorkshopDrops(ordinary, 499), ordinary);
  for (const [level, tier] of [[500, 'sunstone'], [600, 'tempest'], [700, 'verdant'], [800, 'eclipse'], [900, 'aurora']]) {
    const expected = [
      { id: 'eternal_sword', weight: 99 },
      { id: `${tier}_sword`, weight: 1, collection: false },
    ];
    assert.deepEqual(withWorkshopDrops(ordinary, level), expected);
    assert.deepEqual(withWorkshopDrops(ordinary, level + 99), expected);
  }
  assert.deepEqual(withWorkshopDrops(ordinary, 9999), withWorkshopDrops(ordinary, 999));
});

test('class substitutions preserve the workshop tier and any fieldwork fitting', () => {
  for (const fit of [(id) => id, fieldGearId]) {
    assert.equal(equivalentWeapon(fit('sunstone_sword'), 'dagger'), fit('sunstone_dagger'));
    assert.equal(equivalentArmour(fit('aurora_platebody'), 'hide'), fit('aurora_hide_body'));
  }
});

test('a changed wave level retunes the original equipment weight once', () => {
  const table = [{ id: 'eternal_sword', weight: 100 }, { id: 'coins', weight: 20 }];
  const base = { level: 980, dropTable: withWorkshopDrops(table, 980) };
  assert.deepEqual(waveDropTable(base, 550), withWorkshopDrops(table, 550));
  assert.deepEqual(waveDropTable(base, 40), [{ id: 'rune_sword', weight: 100 }, table[1]]);
  assert.equal(base.dropTable.at(-1).id, 'aurora_sword');
});
