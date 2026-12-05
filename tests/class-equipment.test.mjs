import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CLASSES, canWear } from '../src/data/classes.js';
import { CRAFT } from '../src/data/crafting.js';
import { getItem } from '../src/data/items.js';
import { getNpc } from '../src/data/npcs.js';
import { CLASS_EQUIPMENT, CLASS_EQUIPMENT_DROP_CHANCE, classEquipmentFrom } from '../src/data/classEquipment.js';
import { xpForLevel } from '../src/data/xp.js';
import { Game } from '../src/game/game.js';
import { gearComparison } from '../src/game/gearcomparison.js';
import { resolveCraft } from '../src/game/skilling.js';
import { codexEntry } from '../src/game/codex.js';
import { itemSources } from '../src/game/skillguide.js';
import { bulkPicks } from '../src/game/salvage.js';
import { itemArtSrc } from '../src/render/icons.js';

const level = (g, skill, n) => { g.skills.xp[skill] = xpForLevel(n); };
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
      assert.deepEqual(sources.filter((s) => s.kind === 'drop').map((s) => s.npcId).sort(), [...g.bosses].sort());
      assert.ok(sources.filter((s) => s.kind === 'drop').every((s) => s.classId === cls.id && s.chance === CLASS_EQUIPMENT_DROP_CHANCE));
    }
  }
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
  for (const classId of ['dancer', 'delivery_rider']) {
    const g = hero(classId), id = `class_gear_${classId}`;
    level(g, 'agility', 59);
    level(g, 'ranged', 80);
    assert.ok(!g._canEquipNow(id));
    assert.ok(!gearComparison(g, id).ready);
    level(g, 'agility', 60);
    assert.ok(g._canEquipNow(id));
    assert.ok(gearComparison(g, id).ready);
    assert.ok(getItem(id).equip.bonuses.dance > 0);
  }
});

test('bosses roll one own-class piece, and the Codex and Collection Log agree', () => {
  const g = hero('priest');
  const prevRandom = Math.random;
  let got;
  g._autoLoot = (loot) => { got = loot; };
  try {
    Math.random = () => 0;
    for (const id of ['bellroot_warden', 'porcelain_tide_queen', 'monsoon_weaver']) {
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
