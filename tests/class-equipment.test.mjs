import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CLASSES, canWear } from '../src/data/classes.js';
import { CRAFT } from '../src/data/crafting.js';
import { getItem } from '../src/data/items.js';
import { getNpc } from '../src/data/npcs.js';
import { CLASS_EQUIPMENT, CLASS_EQUIPMENT_DROP_CHANCE, classEquipmentFrom, classEquipmentFromChampion } from '../src/data/classEquipment.js';
import { xpForLevel, skillXpForLevel } from '../src/data/xp.js';
import { CHAMPION_GEAR_DROP_CHANCE } from '../src/data/championGear.js';
import { PROFESSIONS } from '../src/data/professions.js';
import { STARTER_BOSS_IDS } from '../src/data/npcs.js';
import { sigDropsFor } from '../src/data/bossWeapons.js';
import { Game } from '../src/game/game.js';
import { gearComparison } from '../src/game/gearcomparison.js';
import { resolveCraft } from '../src/game/skilling.js';
import { codexEntry } from '../src/game/codex.js';
import { itemSources } from '../src/game/skillguide.js';
import { bulkPicks } from '../src/game/salvage.js';
import { itemArtSrc } from '../src/render/icons.js';

const level = (g, skill, n) => { g.skills.xp[skill] = skillXpForLevel(g.skills, skill, n); };
function hero(cls) {
  const g = new Game();
  g.chooseClass(cls);
  g.inventory.clear();
  return g;
}

test('every class has an obtainable pair of ranked gear pieces with art', () => {
  assert.equal(CLASS_EQUIPMENT.length, CLASSES.length * 2);
  assert.equal(new Set(CLASS_EQUIPMENT.map((g) => g.id)).size, CLASS_EQUIPMENT.length);
  for (const cls of CLASSES) {
    const pair = CLASS_EQUIPMENT.filter((g) => g.classId === cls.id);
    assert.equal(pair.length, 2, cls.id);
    const [base, gilded] = pair.map(({ id }) => getItem(id));
    assert.equal(base.equip.slot, gilded.equip.slot);
    assert.ok(gilded.equip.bonuses.defence > base.equip.bonuses.defence);
    for (const g of pair) {
      assert.equal(g.style, cls.style);
      for (const other of CLASSES) assert.equal(canWear(other.id, g.id), cls.id === other.id);
      const recipe = CRAFT.find((r) => r.result === g.id);
      assert.ok(recipe?.upgrade, `${g.id} is protected from automatic material processing`);
      for (const i of recipe.inputs) assert.ok(getItem(i.id) && i.qty > 0);
      const src = itemArtSrc(g.id);
      assert.ok(src && existsSync(new URL(`../${src}`, import.meta.url)), g.id);
      const sources = itemSources(g.id);
      assert.ok(sources.some((s) => s.kind === 'recipe' && s.recipe.level === recipe.level));
      const drops = sources.filter((s) => s.kind === 'drop');
      const bosses = drops.filter((s) => s.boss);
      const champions = drops.filter((s) => s.champion);
      assert.deepEqual(bosses.map((s) => s.npcId).sort(), [...g.bosses].sort());
      assert.ok(bosses.every((s) => s.classId === cls.id && s.chance === CLASS_EQUIPMENT_DROP_CHANCE));
      assert.ok(champions.length && champions.every((s) => s.classId === cls.id && s.chance === CHAMPION_GEAR_DROP_CHANCE));
      assert.ok(champions.every((s) => g.wear === 165 ? s.level >= 660 : s.level >= 240 && s.level < 660), g.id);
    }
  }
});

test('class equipment has an early and a later boss source for each rank', () => {
  const bosses = new Set();
  for (const gear of CLASS_EQUIPMENT) {
    assert.equal(gear.bosses.length, 2, gear.id);
    const [earlier, later] = gear.bosses.map(getNpc).sort((a, b) => a.level - b.level);
    assert.ok(earlier?.boss && later?.boss, gear.id);
    assert.notEqual(earlier.zone, later.zone, `${gear.id} has options in different regions`);
    assert.ok(earlier.level >= gear.wear * 3 && later.level > earlier.level, gear.id);
    if (gear.wear === 60) {
      assert.ok(earlier.level <= 425 && later.level <= 600, gear.id);
    } else {
      assert.ok(earlier.tierLevel >= 140 && earlier.tierLevel <= 195, gear.id);
      assert.ok(later.tierLevel >= 195 && later.tierLevel <= 320, gear.id);
    }
    for (const boss of gear.bosses) bosses.add(boss);
  }
  const counts = [...bosses].map((boss) => {
    const items = classEquipmentFrom(boss);
    assert.equal(new Set(items.map(({ classId }) => classId)).size, items.length, `${boss} rolls at most one piece per class`);
    return items.length;
  });
  assert.ok(Math.max(...counts) <= 5 && Math.min(...counts) >= 2);
  assert.ok(Math.max(...counts) - Math.min(...counts) <= 1, 'bosses have comparably sized class pools');
  assert.ok(!bosses.has('bellroot_warden'), 'below the first class gear unlock');
  for (const boss of ['nian_beast', 'porcelain_tide_queen', 'monsoon_weaver']) assert.ok(bosses.has(boss));
});

test('crafted class gear has real requirements and equips through the normal path', () => {
  const g = hero('rogue'), id = 'class_gear_rogue';
  const recipe = CRAFT.find((r) => r.result === id);
  g.inventory.add('chisel', 1);
  for (const i of recipe.inputs) g.inventory.add(i.id, i.qty);
  level(g, 'crafting', recipe.level - 1);
  resolveCraft(g, { recipe });
  assert.equal(g.inventory.count(id), 0);
  assert.ok(recipe.inputs.every((i) => g.inventory.count(i.id) === i.qty));
  level(g, 'crafting', recipe.level);
  resolveCraft(g, { recipe });
  assert.equal(g.inventory.count(id), 1);
  assert.ok(recipe.inputs.every((i) => g.inventory.count(i.id) === 0));
  assert.equal(gearComparison(g, id).ready, false, 'still needs the fighting level');
  level(g, 'attack', getItem(id).equip.req.attack);
  assert.equal(gearComparison(g, id).ready, true);
  g.equipItem(g.inventory.slots.findIndex((s) => s?.id === id));
  assert.equal(g.equipment.get('hands'), id);
  assert.ok(g.equipment.bonuses().crit >= getItem(id).equip.bonuses.crit);
});

test('off-class gear is visible in Compare and skipped by automatic gear actions', () => {
  const g = hero('brawler'), mine = 'class_gear_brawler', other = 'gilded_class_gear_rogue';
  level(g, 'attack', 200);
  g.equipment.clearSlot('hands');
  g.inventory.add(other, 1, 'mythic');
  g.inventory.add(mine, 1);
  const cmp = gearComparison(g, other);
  assert.ok(cmp.checks.some((c) => c.label === 'Rogue exclusive' && !c.met));
  g.equipItem(g.inventory.slots.findIndex((s) => s?.id === other));
  assert.equal(g.equipment.get('hands'), null);
  assert.equal(g.equipBest(), 1);
  assert.equal(g.equipment.get('hands'), mine);
  assert.ok(g.inventory.has(other));
  assert.ok(!bulkPicks(g, { offClass: true, below: 'any' }).some((p) => p.id === other));
});

test('Dance class equipment requires Agility in equipment checks and comparisons', () => {
  // The Delivery Rider fights in melee now (#858), so its piece asks for Attack instead.
  for (const [classId, skill] of [['dancer', 'agility'], ['delivery_rider', 'attack']]) {
    const g = hero(classId), id = `class_gear_${classId}`;
    level(g, skill, 59);
    level(g, 'ranged', 80);
    assert.ok(!g._canEquipNow(id));
    assert.ok(!gearComparison(g, id).ready);
    level(g, skill, 60);
    assert.ok(g._canEquipNow(id));
    assert.ok(gearComparison(g, id).ready);
  }
  assert.ok(getItem('class_gear_dancer').equip.bonuses.dance > 0);
  assert.ok(!getItem('class_gear_delivery_rider').equip.bonuses.dance, 'no Dance bonus for a melee class');
});

test('bosses roll one own-class piece, and the Codex and Collection Log agree', () => {
  const g = hero('priest');
  const prevRandom = Math.random;
  let got;
  g._autoLoot = (loot) => { got = loot; };
  try {
    Math.random = () => 0;
    const sources = CLASS_EQUIPMENT.filter(({ classId }) => classId === g.jobClass).flatMap(({ bosses }) => bosses);
    for (const id of sources) {
      const [gear] = classEquipmentFrom(id, g.jobClass);
      const p = `boss:${id}`;
      const npc = { npcId: id, def: getNpc(id), x: 0, y: 0 };
      g.rollDrops(npc, true);
      const actual = got.filter(([id]) => getItem(id).classEquipment);
      assert.deepEqual(actual.map(([id, qty]) => [id, qty]), [[gear.id, 1]]);
      assert.deepEqual(g.collection.entries(p).filter((e) => e.classId).map((e) => e.id), [gear.id]);
      assert.equal(g.collection.log[p][gear.id], 1);
      g.kills[id] = 1;
      assert.deepEqual(codexEntry(g, id).classDrops.map((e) => [e.id, e.chance]), [[gear.id, CLASS_EQUIPMENT_DROP_CHANCE]]);
      g.rollDrops(npc, true, { bonusLoot: true });
      assert.ok(!got.some(([id]) => getItem(id).classEquipment));
      g.rollDrops({ ...npc, wave: true }, true);
      assert.ok(!got.some(([id]) => getItem(id).classEquipment));
      Math.random = () => .99;
      g.rollDrops(npc, true);
      assert.ok(!got.some(([id]) => getItem(id).classEquipment));
      Math.random = () => 0;
    }
  } finally { Math.random = prevRandom; }
});

test('the Eclipse Archivist drops its staff and all professions have starter signature bosses', () => {
  const g = hero('wizard');
  let loot = [];
  g._autoLoot = (drops) => { loot = drops; };
  const previous = Math.random;
  try {
    Math.random = () => 0;
    const eclipse = 'eclipse_archivist', staff = 'sig_eclipse_archivist';
    g.kills[eclipse] = 1;
    g.rollDrops({ npcId: eclipse, def: getNpc(eclipse), x: 0, y: 0 }, true);
    assert.ok(loot.some(([id]) => id === staff));
    assert.equal(codexEntry(g, eclipse).signature.item, staff);
    assert.equal(getItem(staff).equip.weaponType, 'staff');
    assert.ok(g.collection.entries(`boss:${eclipse}`).some((e) => e.id === staff));
    assert.ok(itemSources(staff).some((s) => s.signature && s.npcId === eclipse));

    const early = STARTER_BOSS_IDS.flatMap((boss) => sigDropsFor(boss).map((s) => ({ ...s, boss })));
    assert.ok(early.length >= STARTER_BOSS_IDS.length * 4, 'starter bosses share multiple class signatures');
    for (const { id, classId, boss } of early) {
      const npc = { npcId: boss, def: getNpc(boss), x: 0, y: 0 };
      g.jobClass = 'wizard';
      g.rollDrops(npc, true);
      assert.ok(loot.some(([item]) => item === id));
      const page = `boss:${boss}`;
      const entry = g.collection.entries(page).find((item) => item.id === id);
      assert.ok(entry && g.collection.has(page, entry), 'off-class signatures count in the Collection log');
      g.kills[boss] = 1;
      // A starter boss drops several professions' weapons now: the Codex shows
      // its first as the signature and the rest beside it.
      const codex = codexEntry(g, boss);
      assert.ok([codex.signature, ...(codex.ascended || [])].some((s) => s.item === id && s.classId === classId), `${boss}: ${id}`);
      assert.ok(itemSources(id).some((s) => s.signature && s.npcId === boss && s.classId === classId));
    }
  } finally { Math.random = previous; }
});

test('world champions roll level-matched equipment for the player’s profession', () => {
  const g = hero('hawker');
  let loot = [];
  g._autoLoot = (drops) => { loot = drops; };
  const previous = Math.random;
  try {
    Math.random = () => 0;
    for (const { id } of PROFESSIONS) {
      g.jobClass = id;
      for (const [min, max, wear] of [[240, 659, 60], [660, Infinity, 165]]) {
        const home = g.npcs.find(n => n._homeProfile && !n._spawnOpts &&
          n.def.level >= min && n.def.level <= max);
        const { npcId, def } = home;
        const [gear] = classEquipmentFromChampion(def.level, id);
        assert.equal(gear.wear, wear);
        const npc = { npcId, def, x: 0, y: 0, champion: true };
        g.rollDrops(npc, true);
        assert.deepEqual(loot.filter(([item]) => getItem(item).classEquipment).map(([item]) => item), [gear.id]);
        assert.ok(g.collection.log.champions[gear.id]);
        g.kills[npcId] = 1;
        assert.equal(codexEntry(g, npcId, def.zone).classDrops[0].id, gear.id);
        assert.ok(itemSources(gear.id, g).some((s) => s.champion && s.npcId === npcId && s.region === def.zone));

        g.rollDrops(npc, true, { bonusLoot: true });
        assert.ok(loot.every(([item]) => item !== gear.id));
        g.rollDrops({ ...npc, temporary: true }, true);
        assert.ok(loot.every(([item]) => item !== gear.id));
        g.rollDrops({ ...npc, champion: false }, true);
        assert.ok(loot.every(([item]) => item !== gear.id));
      }
    }
  } finally { Math.random = previous; }
});
