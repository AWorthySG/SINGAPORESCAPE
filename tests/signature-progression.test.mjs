import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';
import { equipmentPower } from '../src/data/dropEquipment.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { ITEMS } from '../src/data/items.js';
import { ALL_BOSS_IDS, SIGNATURE_BOSS_IDS } from '../src/data/npcs.js';
import { trophyPool } from '../src/game/bossexchange.js';
import { Equipment } from '../src/game/equipment.js';
import { gearComparison } from '../src/game/gearcomparison.js';
import { baseGearGame, gearLevelsKey } from '../src/game/gearscore.js';
import { Inventory } from '../src/game/inventory.js';
import { gunShotStr } from '../src/game/rounds.js';
import { signatureBonuses, signatureDesign, signatureSteps } from '../src/game/signaturetiers.js';
import { signatureBosses, upgradeSignature } from '../src/game/signatureupgrade.js';

const rod = 'sig_datin_berang';
const fitted = fieldGearId(rod);
const offence = ['attack', 'strength', 'ranged', 'magic', 'magicStr', 'dance'];

test('each early signature has real trophy sources and improves through Aurora in both fittings', () => {
  for (const { id, signature } of Object.values(ITEMS)) {
    if (!signature) continue;
    const kit = fieldGearId(id);
    if (equipmentPower(id) > 80) {
      assert.equal(signatureDesign(id), null, id);
      assert.deepEqual(signatureSteps(kit), [], kit);
      continue;
    }
    assert.equal(signatureDesign(id), id);
    assert.equal(signatureDesign(kit), id);
    const bosses = signatureBosses(id);
    assert.ok(bosses.length, id);
    assert.deepEqual(new Set(bosses), new Set(SIGNATURE_BOSS_IDS.filter(boss => trophyPool(boss).includes(id))), id);
    assert.deepEqual(signatureBosses(kit), bosses);
    for (const copy of [id, kit]) {
      const steps = signatureSteps(copy);
      assert.equal(steps.at(-1)?.level, 900, copy);
      let level = equipmentPower(id), previous = ITEMS[copy].equip.bonuses;
      assert.deepEqual(signatureBonuses(copy, 0), previous);
      for (const step of steps) {
        const label = copy + ' at ' + step.level;
        assert.ok(step.level > level && ITEMS[step.material], label);
        const next = signatureBonuses(copy, step.level);
        assert.ok(offence.some(key => next[key] > (previous[key] || 0)), label);
        assert.equal(next.speed, previous.speed, label);
        for (const [stat, value] of Object.entries(previous)) assert.ok(next[stat] >= value, label + ' ' + stat);
        previous = next;
        level = step.level;
      }
    }
  }
});

function ready(id = rod, worn = false) {
  const bus = new EventBus(), inventory = new Inventory(bus), equipment = new Equipment(bus);
  const [boss] = signatureBosses(id), [next] = signatureSteps(id);
  const game = {
    bus, inventory, equipment, jobClass: 'fisher', saveSoon: false, msg() {},
    skills: { combatLevel: () => next.level, level: () => next.level },
    trophyExchange: { [boss]: { credit: 2, target: rod, huntClears: 4 } },
  };
  if (worn) equipment.set('weapon', id, 'epic');
  else inventory.add(id, 1);
  inventory.add(next.material, 2);
  return { game, boss, next };
}

test('only the next tier is purchasable and a failed request spends nothing', () => {
  const wrong = ALL_BOSS_IDS.find(b => trophyPool(b).length && !signatureBosses(rod).includes(b));
  const [, later] = signatureSteps(rod);
  for (const [reason, change] of [
    ['missing item', ({ game }) => game.inventory.remove(rod, 1)],
    ['wrong class', ({ game }) => { game.jobClass = 'rogue'; }],
    ['low combat', ({ game, next }) => { game.skills.combatLevel = () => next.level - 1; }],
    ['low skill', ({ game, next }) => { game.skills.level = () => next.level - 1; }],
    ['missing credit', ({ game, boss }) => { game.trophyExchange[boss].credit = 0; }],
    ['missing material', ({ game, next }) => game.inventory.remove(next.material, 2)],
    ['wrong boss', ctx => {
      ctx.game.trophyExchange[wrong] = { credit: 2, target: trophyPool(wrong)[0] };
      ctx.boss = wrong;
    }],
    ['skipped tier', ctx => {
      ctx.game.inventory.add(later.material, 1);
      ctx.game.skills = { combatLevel: () => later.level, level: () => later.level };
      ctx.next = later;
    }],
  ]) {
    const ctx = ready();
    change(ctx);
    const { game, boss, next } = ctx;
    const before = structuredClone(game.trophyExchange), bag = game.inventory.serialize();
    assert.equal(upgradeSignature(game, rod, boss, next.level), false, reason);
    assert.deepEqual(game.trophyExchange, before, reason);
    assert.deepEqual(game.inventory.serialize(), bag, reason);
    assert.equal(game.equipment.signatureTier(rod), 0, reason);
    assert.equal(game.saveSoon, false, reason);
  }
});

test('a bag upgrade uses one material and one matching credit, and rejects a repeat tap', () => {
  const { game, boss, next } = ready(fitted);
  const changed = [];
  for (const name of ['equipment', 'trophyExchange']) game.bus.on(name, () => changed.push(name));
  const before = gearLevelsKey(game);
  assert.equal(upgradeSignature(game, fitted, boss, next.level), true);
  assert.equal(game.saveSoon, true);
  assert.ok(changed.includes('equipment') && changed.includes('trophyExchange'));
  assert.notEqual(gearLevelsKey(game), before);
  assert.equal(game.equipment.signatureTier(fitted), next.level);
  assert.equal(game.equipment.signatureTier(rod), next.level);
  assert.equal(game.inventory.count(next.material), 1);
  // A stale confirmation must not buy the following tier even if affordable.
  const [, later] = signatureSteps(rod);
  game.skills = { combatLevel: () => later.level, level: () => later.level };
  game.inventory.add(later.material, 1);
  const bag = game.inventory.serialize();
  assert.equal(upgradeSignature(game, fitted, boss, next.level), false);
  assert.deepEqual(game.inventory.serialize(), bag);
  assert.equal(game.inventory.count(fitted), 1);
  assert.deepEqual(game.trophyExchange[boss], { credit: 1, target: rod, huntClears: 4 });
});

test('an off-hand pistol uses its own upgraded power and leaves the other hand unchanged', () => {
  const id = 'sig_ubin_quarry_python_pistoler';
  const eq = new Equipment();
  const main = ITEMS[id].signature.base;
  eq.set('weapon', main);
  eq.set('shield', id);
  const before = eq.bonuses('main'), previous = eq.bonuses('off').ranged;
  eq.signatureTiers[id] = 900;
  const { ranged } = signatureBonuses(id, 900);
  assert.ok(ranged > previous);
  assert.equal(eq.bonuses('off').ranged, ranged);
  assert.deepEqual(eq.bonuses('main'), before);
  assert.equal(gunShotStr(eq, ITEMS[id].equip), Math.floor(ranged / 3));
  assert.equal(gunShotStr(eq, ITEMS[main].equip), Math.floor(ITEMS[main].equip.bonuses.ranged / 3));
});

test('upgrading a worn design refreshes combat and comparison stats without replacing its other upgrades', () => {
  const { game, boss, next } = ready(rod, true);
  const eq = game.equipment;
  eq.refines[rod] = 4;
  eq.enchants[rod] = [{ stat: 'crit', value: 2 }];
  const previous = eq.bonuses().ranged;
  assert.equal(upgradeSignature(game, rod, boss, next.level), true);
  assert.ok(eq.bonuses().ranged > previous);
  assert.equal(eq.bonuses().ranged, eq.itemBonuses(rod, 'main', 'epic').ranged);
  const base = signatureBonuses(rod, next.level);
  assert.equal(gunShotStr(eq, ITEMS[rod].equip), Math.floor(base.ranged / 3));
  assert.equal(baseGearGame(game).equipment.itemBonuses(rod).ranged, base.ranged);
  const row = gearComparison(game, fitted).stats.find(s => s.key === 'ranged');
  assert.equal(row.from, base.ranged);
  assert.equal(row.to, signatureBonuses(fitted, next.level).ranged);

  const restored = new Equipment();
  restored.load(JSON.parse(JSON.stringify(eq.serialize())));
  assert.equal(restored.get('weapon'), rod);
  assert.equal(restored.qualityIn('weapon'), 'epic');
  assert.equal(restored.refineLevel(rod), 4);
  assert.deepEqual(restored.enchantLines(rod), [{ stat: 'crit', value: 2 }]);
  assert.equal(restored.signatureTier(fitted), next.level);
  assert.deepEqual(restored.bonuses(), eq.bonuses());
});

test('legacy saves and unknown designs or invalid milestones cannot grant upgraded stats', () => {
  const eq = new Equipment();
  eq.load({ weapon: rod, _signatureTiers: { [rod]: 900 } });
  assert.equal(eq.signatureTier(rod), 900);
  eq.load({ weapon: rod });
  assert.equal(eq.signatureTier(rod), 0);
  for (const invalid of [901, -4, '900', 1.5, null]) {
    eq.load({ weapon: rod, _signatureTiers: { [rod]: invalid, [fitted]: 900, unknown: 900, iron_sword: 900 } });
    assert.deepEqual(eq.signatureTiers, {});
    assert.deepEqual(eq.baseBonuses(rod), ITEMS[rod].equip.bonuses);
  }
});
