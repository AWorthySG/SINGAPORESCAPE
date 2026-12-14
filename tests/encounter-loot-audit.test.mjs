import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NPCS, ALL_BOSS_IDS, ALL_MONSTER_IDS, FIELD_BOSS_IDS } from '../src/data/npcs.js';
import { CLASSES, classGearOptions } from '../src/data/classes.js';
import { ITEMS, wearLevel } from '../src/data/items.js';
import { championGearFor } from '../src/data/championGear.js';
import { classEquipmentFromChampion, classEquipmentFrom } from '../src/data/classEquipment.js';
import { sigDropsFor, authoredSigDropsFor } from '../src/data/bossWeapons.js';
import { encounterClassEquipment, encounterSignatureDrops } from '../src/data/fieldEncounters.js';
import { lootTier, rewardLevel } from '../src/data/combatDrops.js';
import { minimumDropLevel, waveDropTable } from '../src/data/dropEquipment.js';
import { rollQuality } from '../src/game/loot.js';

test('every encounter and named reward respects the final level ladder', () => {
  const errors = new Set();
  let rows = 0;
  for (const [key, def] of Object.entries(NPCS)) {
    if (!def.attackable) continue;
    const tier = lootTier(def.level, def.boss);
    function check(id) {
      rows++;
      if (!ITEMS[id] || minimumDropLevel(id, def.boss) > def.level ||
          (ITEMS[id]?.equip && !ITEMS[id].tool && wearLevel(id) > tier)) {
        errors.add(key + ' Lv' + def.level + ' -> ' + id + ' needs ' + minimumDropLevel(id, def.boss));
      }
    }
    for (const list of [def.alwaysDrop, def.dropTable, def.trophyDrops, def.victoryDrops]) {
      for (const row of list || []) if (!row.nothing) check(row.id);
    }
    if (def.boss) {
      for (const entry of [...encounterSignatureDrops(key), ...encounterClassEquipment(key)]) check(entry.id);
      if (!def.fieldParent) for (const cls of CLASSES) {
        for (const id of classGearOptions(cls.id, tier)) check(id);
      }
    } else {
      for (const id of championGearFor(def.level)) check(id);
      for (const gear of classEquipmentFromChampion(def.level)) check(gear.id);
    }
  }
  console.log({ monsters: ALL_MONSTER_IDS.length, bosses: ALL_BOSS_IDS.length, legacy: FIELD_BOSS_IDS.length, rows });
  assert.deepEqual([...errors], []);
});

test('boss and item catalogues list only actual sources and every signature has a home', () => {
  const sources = new Set();
  for (const id of ALL_BOSS_IDS) {
    const actual = encounterSignatureDrops(id).map(({ id, classId }) => ({ id, classId }));
    assert.deepEqual(sigDropsFor(id), actual, id);
    assert.deepEqual(classEquipmentFrom(id), encounterClassEquipment(id), id);
    assert.equal(new Set(actual.map(s => s.classId)).size, actual.length, id);
    for (const entry of actual) sources.add(entry.id);
  }
  assert.deepEqual(ALL_BOSS_IDS.flatMap(authoredSigDropsFor).filter(s => !sources.has(s.id)), []);
});

test('rematches, lower Gate waves and the level 133 area cannot shortcut equipment and quality', () => {
  assert.equal(rewardLevel({ level: 133, scaledTo: 9999 }), 133);
  for (const [boss, tier, quality] of [[false, 33, 'superior'], [true, 44, 'epic']]) {
    assert.equal(lootTier(133, boss), tier);
    assert.equal(rollQuality(boss ? 'boss' : 'champion', () => 0, tier), quality);
    assert.equal(minimumDropLevel('jade_longbow', boss), boss ? 390 : 520);
    assert.equal(minimumDropLevel('eternal_sword', boss), boss ? 900 : 1200);
    const ids = boss ? ALL_BOSS_IDS : ALL_MONSTER_IDS;
    for (const id of ids) {
      const def = NPCS[id];
      if (!def.dropTable?.length) continue;
      for (const row of waveDropTable(def, 133)) {
        if (!row.nothing) assert.ok(minimumDropLevel(row.id, boss) <= 133, id + ' -> ' + row.id);
      }
    }
  }
});
