import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AWORTHY_CRAFT_LEVEL, AWORTHY_EQUIPMENT, AWORTHY_WEAR_LEVEL, HIGH_TIERS, highGearId } from '../src/data/aworthyEquipment.js';
import { CRAFT } from '../src/data/crafting.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { ITEMS } from '../src/data/items.js';
import { getNpc } from '../src/data/npcs.js';
import { workshopLevel } from '../src/data/resourcelevels.js';
import { xpForLevel, skillXpForLevel } from '../src/data/xp.js';
import { nextJob } from '../src/game/autoprocess.js';
import { Game } from '../src/game/game.js';
import { itemSources } from '../src/game/skillguide.js';
import { resolveCraft } from '../src/game/skilling.js';

function workshopRecipe(id, level) {
  const recipes = CRAFT.filter((r) => r.result === id);
  assert.equal(recipes.length, 1, id);
  const [r] = recipes;
  assert.deepEqual([r.level, r.tool, r.upgrade], [workshopLevel(level), 'chisel', true], id);
  assert.ok(r.inputs.length && r.inputs.every((i) => ITEMS[i.id] && i.id !== id && Number.isInteger(i.qty) && i.qty > 0), id);
  return r;
}

// Speed is the delay between attacks. Compare the bonuses each design gains.
const totalStats = (equip) => Object.entries(equip.bonuses)
  .reduce((total, [key, value]) => total + (key === 'speed' ? 0 : Math.max(0, value)), 0);

test('each workshop design grows stronger from Sunstone through A-Worthy and keeps its equipment role', () => {
  assert.deepEqual(HIGH_TIERS.map((t) => [t.name, t.level]), [
    ['Sunstone', 500], ['Tempest', 600], ['Verdant', 700], ['Eclipse', 800], ['Aurora', 900],
  ]);
  assert.equal(AWORTHY_WEAR_LEVEL, 1000);
  assert.equal(AWORTHY_CRAFT_LEVEL, 1000);
  const seen = new Set();
  const descending = [...HIGH_TIERS].reverse();
  for (const { id: final } of AWORTHY_EQUIPMENT) {
    const model = ITEMS[final].equip;
    let higher = totalStats(model);
    for (const tier of descending) {
      const id = highGearId(tier, final), item = ITEMS[id], { equip } = item;
      assert.ok(!seen.has(id), id);
      seen.add(id);
      assert.equal(item.highTier, tier.key, id);
      assert.equal(item.artFrom, undefined, id);
      assert.deepEqual([equip.slot, equip.weaponType, equip.family], [model.slot, model.weaponType, model.family], id);
      assert.deepEqual(new Set(Object.values(equip.req)), new Set([tier.level]), id);
      const total = totalStats(equip);
      assert.ok(total > 0 && total < higher, `${id}: ${total} vs ${higher} one tier up`);
      higher = total;
      const fitting = ITEMS[fieldGearId(id)];
      assert.equal(fitting.fieldBase, id);
      assert.equal(fitting.artFrom, undefined, fitting.id);
      assert.deepEqual(fitting.equip.req, item.equip.req, id);
      assert.ok(workshopRecipe(id, tier.level).inputs.some((i) => i.id === tier.material), id);
    }
  }
});

test('workshop materials come from crafting or one guaranteed reward per native victory', () => {
  const g = new Game({ wildTrees: false });
  g.chooseClass('archer');
  let loot;
  g._autoLoot = (drops) => { loot = drops; };
  for (const { key, material, level, inputs, boss } of HIGH_TIERS) {
    assert.equal(ITEMS[material].highTier, key);
    assert.equal(ITEMS[material].artFrom, undefined, material);
    assert.deepEqual(workshopRecipe(material, level).inputs.map((i) => [i.id, i.qty]), inputs);
    const sources = itemSources(material);
    assert.deepEqual(sources.map((s) => s.kind).sort(), ['drop', 'recipe'], material);
    assert.ok(sources.some((s) => s.npcId === boss && s.chance === 1 && s.min === 1 && s.max === 1), material);
    const npc = { def: getNpc(boss), npcId: boss, x: 0, y: 0 };
    const amount = () => loot.filter(([id]) => id === material).map(([, qty]) => qty);
    g.rollDrops(npc, true);
    assert.deepEqual(amount(), [1], boss);
    g.rollDrops(npc, true, { bonusLoot: true });
    assert.deepEqual(amount(), [], boss);
    g.rollDrops({ ...npc, wave: true }, true);
    assert.deepEqual(amount(), [], boss);
  }
});

test('each high-tier bow needs its materials and Crafting level, then its Ranged level, with no free quiver', () => {
  const g = new Game({ wildTrees: false });
  g.chooseClass('archer');
  for (const tier of HIGH_TIERS) {
    const id = highGearId(tier, 'aworthy_bow'), recipe = workshopRecipe(id, tier.level);
    g.inventory.clear();
    g.inventory.add('chisel', 1);
    g.skills.xp.crafting = skillXpForLevel(g.skills, 'crafting', recipe.level);
    resolveCraft(g, { recipe });
    assert.equal(g.inventory.count(id), 0, id);
    for (const i of recipe.inputs) g.inventory.add(i.id, i.qty);
    g.skills.xp.crafting = skillXpForLevel(g.skills, 'crafting', recipe.level - 1);
    resolveCraft(g, { recipe });
    assert.equal(g.inventory.count(id), 0, id);
    for (const i of recipe.inputs) assert.equal(g.inventory.count(i.id), i.qty, id);
    g.skills.xp.crafting = skillXpForLevel(g.skills, 'crafting', recipe.level);
    assert.notEqual(nextJob(g, 'craft')?.recipe.result, id);
    resolveCraft(g, { recipe });
    assert.equal(g.inventory.count(id), 1, id);
    for (const i of recipe.inputs) assert.equal(g.inventory.count(i.id), 0, id);
    g.skills.xp.ranged = skillXpForLevel(g.skills, 'ranged', tier.level - 1);
    assert.ok(!g._canEquipNow(id), id);
    g.skills.xp.ranged = skillXpForLevel(g.skills, 'ranged', tier.level);
    assert.ok(g._canEquipNow(id), id);
    g.equipment.set('weapon', id);
    g.equipment.clearSlot('shield');
    g.bowQuiverGiven = false;
    g._giveBowQuiver();
    assert.equal(g.equipment.get('shield'), null, id);
  }
});

test('workshop claw pairs gain power against two kerambits without losing their grip or bleed', async () => {
  const { Equipment } = await import('../src/game/equipment.js');
  const { WOUND_BY_WEAPON } = await import('../src/game/game.js');
  const eq = new Equipment();
  for (const key of [...HIGH_TIERS.map((tier) => tier.key), 'aworthy']) {
    const claw = key + '_claws', knife = key + '_kerambit';
    eq.set('weapon', claw);
    eq.clearSlot('shield');
    assert.equal(eq.isDualWielding(), false);
    assert.equal(WOUND_BY_WEAPON[eq.weaponType()], 'bleed');
    assert.equal(ITEMS[claw].equip.grip.tier, key);
    const power = eq.bonuses().strength;
    eq.set('weapon', knife);
    eq.set('shield', knife);
    assert.ok(eq.isDualWielding());
    assert.ok(power > eq.bonuses('main').strength * 1.3);
  }
});

test('only a crest set can unlock Resolve, including when wearing a fitted workshop piece', async () => {
  const { Equipment } = await import('../src/game/equipment.js');
  const { HIGH_TIER_SETS } = await import('../src/data/aworthyEquipment.js');
  const eq = new Equipment();
  assert.equal(HIGH_TIER_SETS.length, 25);
  for (const set of HIGH_TIER_SETS) {
    for (const [index, id] of set.pieces.entries()) eq.set(ITEMS[id].equip.slot, index ? id : fieldGearId(id));
    assert.deepEqual(eq.activeSets(), [set.name]);
    for (const [stat, value] of Object.entries(set.bonus)) assert.equal(eq.setBonus()[stat], value);
    assert.ok(!eq.activeAWorthySet());
  }
});
