import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { equivalentArmour, equivalentWeapon } from '../src/data/classes.js';
import { gearAtLevel, gearRetention, minimumDropLevel, waveDropTable, withWorkshopDrops } from '../src/data/dropEquipment.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { getItem, wearLevel } from '../src/data/items.js';
import { lootTier } from '../src/data/combatDrops.js';
import { dropChances } from '../src/game/codex.js';
import { NPCS } from '../src/data/npcs.js';

test('world and field encounters only list equipment within their combat level', () => {
  for (const [npc, def] of Object.entries(NPCS)) {
    for (const { id } of def.dropTable || []) {
      if (!id || !getItem(id).equip) continue;
      assert.ok(wearLevel(id) <= def.level, `${npc} at ${def.level} drops ${id} requiring ${wearLevel(id)}`);
      assert.ok(minimumDropLevel(id, def.boss) <= def.level, npc + " · " + id);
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
  assert.deepEqual(waveDropTable(base, 1650), withWorkshopDrops(table, 550));
  assert.deepEqual(waveDropTable(base, 120), [{ id: 'rune_sword', weight: 100 }, table[1]]);
  assert.equal(base.dropTable.at(-1).id, 'aurora_sword');
});

test('early combat drops leave room for progression, including the level 133 longbow case', () => {
  for (const [level, tier] of [[1, 'bronze'], [5, 'steel'], [60, 'mithril'], [90, 'adamant'], [120, 'rune']]) {
    assert.equal(gearAtLevel('bronze_sword', lootTier(level)), tier + '_sword');
  }
  assert.equal(gearAtLevel('longbow', lootTier(133)), 'yew_longbow');
  assert.equal(gearAtLevel('longbow', lootTier(133, true)), 'dragon_longbow');
  for (const [boss, level] of [[false, 390], [true, 260]]) {
    assert.equal(minimumDropLevel('jade_longbow', boss), level);
    assert.equal(minimumDropLevel(fieldGearId('jade_longbow'), boss), level);
    assert.notEqual(gearAtLevel('longbow', lootTier(level - 1, boss)), 'jade_longbow');
    assert.equal(gearAtLevel('longbow', lootTier(level, boss)), 'jade_longbow');
    const dropTable = [{ id: 'jade_longbow', weight: 1 }];
    assert.deepEqual(dropChances({ level: 133, boss, dropTable }), []);
  }
  assert.equal(minimumDropLevel('amulet_of_glory'), 396);
  assert.equal(minimumDropLevel('amulet_of_glory', true), 264);
});

test('Codex applies rarity to each roll before combining fractional ranks', () => {
  const id = 'eternal_sword', level = 1000, dropTable = [{ id, weight: 1 }];
  assert.equal(gearRetention('steel_sword'), 1);
  assert.equal(gearRetention(id), .06);
  assert.equal(gearRetention(fieldGearId(id), true), .12);
  assert.equal(gearRetention('coins'), 1);
  const p = .95 * .4 * .06;
  const [drop] = dropChances({ level, dropTable, lootRank: 'Elder' });
  assert.ok(Math.abs(drop.chance - (1 - (1 - p) ** 2 * (1 - p / 2))) < 1e-10);
  const [boss] = dropChances({ level, dropTable, boss: true });
  assert.ok(Math.abs(boss.chance - (1 - (1 - .95 * .12) ** 10)) < 1e-10);
});
