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
import { Game } from '../src/game/game.js';
import { bossBonusDrops, dropChances } from '../src/game/codex.js';
import { BOSS_TOOL_CHANCE, bossToolTier } from '../src/game/bosstools.js';
import { TOOL_KINDS, toolId } from '../src/data/tooltiers.js';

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

test('world boss tool rows and per-pick quantities follow the payout', () => {
  for (const id of ALL_BOSS_IDS) {
    const def = NPCS[id], tier = bossToolTier(def.level);
    const tools = bossBonusDrops(id).filter(d => d.bossTool);
    assert.deepEqual(tools.map(d => d.id), tier < 0 ? [] : TOOL_KINDS.map(k => toolId(k.tag, tier)), id);
    for (const d of tools) assert.equal(d.chance, BOSS_TOOL_CHANCE / TOOL_KINDS.length);
  }
  const coins = { id: 'coins', weight: 1, min: 5, max: 10 };
  for (const [boss, min, max] of [[false, 20, 40], [true, 3000, 6000]]) {
    const [d] = dropChances({ boss, level: 133, siege: 1.5, dropTable: [coins] });
    assert.deepEqual([d.min, d.max], [min, max]);
  }
});

test('the Codex converts ammunition at the same level as the gun class payout', () => {
  const dropTable = [{ id: 'dragon_arrow', min: 20, max: 60, weight: 1 }];
  // Pistolers and Snipers have separate supplies: each sees its own family's rounds.
  for (const [level, metal] of [[240, 'rune'], [320, 'obsidian']]) {
    const def = { level, dropTable };
    const [archer] = dropChances(def, 'archer');
    const [pistoler] = dropChances(def, 'pistoler');
    const [sniper] = dropChances(def, 'sniper');
    assert.equal(archer.id, 'dragon_arrow');
    assert.deepEqual(pistoler, { ...archer, id: `${metal}_pistol_rounds` });
    assert.deepEqual(sniper, { ...archer, id: `${metal}_rounds` });
  }
});

test('forced lucky kills still gate guaranteed, ordinary, bonus and trophy gear', () => {
  const game = new Game();
  game.chooseClass('ranger');
  const over = { id: 'jade_longbow', weight: 1, chance: 1, qty: 1 };
  const previous = Math.random;
  try {
    Math.random = () => 0;
    for (const npcId of ['goblin', 'macaque_alpha']) {
      const def = { ...NPCS[npcId], level: 133, scaledTo: 9999, alwaysDrop: [over], dropTable: [over],
        trophyDrops: [over], victoryDrops: [over] };
      for (const bonusLoot of [false, true]) {
        let loot;
        game._autoLoot = drops => { loot = drops; };
        game.rollDrops({ npcId, def, champion: !def.boss, x: 0, y: 0 }, true, { bonusLoot });
        assert.ok(loot.length > 0);
        for (const [id, , , quality] of loot) {
          assert.ok(minimumDropLevel(id, def.boss) <= 133, npcId + ' -> ' + id);
          if (quality) assert.ok((def.boss ? ['fine', 'superior', 'epic'] : ['fine', 'superior']).includes(quality));
        }
      }
    }
  } finally { Math.random = previous; }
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
