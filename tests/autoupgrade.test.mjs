import './seed.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { autoUpgradeBlock, runAutoUpgrades } from '../src/game/autoupgrade.js';
import { EQUIP_SLOTS } from '../src/game/equipment.js';
import { STONE, WARD } from '../src/game/mastery.js';
import { MAX_REFINE, SCROLL } from '../src/game/refine.js';
import { SAFE_REFINE } from '../src/game/smartgear.js';

function freshGame(classId = 'swordsman') {
  const storage = new Map();
  globalThis.localStorage = {
    getItem: (id) => storage.get(id) ?? null,
    setItem: (id, value) => storage.set(id, String(value)),
    removeItem: (id) => storage.delete(id),
  };
  const game = new Game();
  game.start();
  game.chooseClass(classId);
  for (const slot of EQUIP_SLOTS) game.equipment.clearSlot(slot);
  game.inventory.clear();
  return game;
}

test('auto refine waits for scrolls, saves a paid failure and needs a pack ward above ★9', () => {
  const game = freshGame(), sword = 'bronze_sword';
  const { equipment, inventory } = game;
  equipment.set('weapon', sword);
  equipment.refines[sword] = SAFE_REFINE - 1;
  inventory.add(WARD, 5);
  inventory.add(SCROLL, 1);
  const flags = { refine: true };
  const unexpectedRoll = () => assert.fail('an unaffordable or unsafe attempt should not roll');

  assert.equal(runAutoUpgrades(game, flags, { rand: unexpectedRoll }), false);
  inventory.add(SCROLL, 1);
  game.saveSoon = false;
  assert.equal(runAutoUpgrades(game, flags, { rand: () => 0.99 }), true);
  assert.equal(equipment.refineLevel(sword), SAFE_REFINE - 1);
  assert.equal(inventory.count(SCROLL), 0);
  assert.equal(game.saveSoon, true);

  inventory.add(SCROLL, 30);
  assert.equal(runAutoUpgrades(game, flags, { rand: () => 0 }), true);
  assert.equal(equipment.refineLevel(sword), SAFE_REFINE);
  assert.equal(inventory.count(WARD), 5);
  inventory.remove(WARD, 5);
  game.bank.deposit(WARD, 5);
  assert.equal(runAutoUpgrades(game, flags, { rand: unexpectedRoll }), false);
  assert.equal(inventory.count(SCROLL), 28);
  assert.equal(game.bank.count(WARD), 5);
});

test('auto upgrade pause reasons track the affordable next attempt and pack supplies', () => {
  const game = freshGame(), sword = 'bronze_sword';
  const { equipment, inventory } = game;
  equipment.set('weapon', sword);
  equipment.refines[sword] = SAFE_REFINE;
  const offers = game._enchantOffers;
  game.setAutoUpgrade('refine', true);
  game.setAutoUpgrade('enchant', true);
  assert.equal(autoUpgradeBlock(game, 'refine')?.item, SCROLL);
  inventory.add(SCROLL, 3);
  assert.equal(autoUpgradeBlock(game, 'refine')?.item, WARD);
  inventory.add(WARD, 1);
  assert.equal(autoUpgradeBlock(game, 'refine'), null);
  inventory.add('coins', game.enchantCostFor(sword).coins);
  assert.equal(autoUpgradeBlock(game, 'enchant')?.item, STONE);
  inventory.remove('coins', inventory.count('coins'));
  inventory.add(STONE, game.enchantCostFor(sword).stones);
  assert.equal(autoUpgradeBlock(game, 'enchant')?.item, 'coins');
  game.bank.deposit('coins', game.enchantCostFor(sword).coins);
  assert.equal(autoUpgradeBlock(game, 'enchant')?.code, 'banked');
  assert.equal(inventory.count('coins'), 0, 'observing the bank does not withdraw funds');
  assert.equal(game._enchantOffers, offers, 'reading the pause reason does not roll offers');
});

test('auto refine protects against downgrades and breaks and continues to ★15 with wards', () => {
  const game = freshGame(), sword = 'bronze_sword';
  const { equipment, inventory } = game;
  equipment.set('weapon', sword);
  equipment.refines[sword] = SAFE_REFINE;
  inventory.add(SCROLL, 40);
  inventory.add(WARD, 2);
  const flags = { refine: true };
  const attempt = (roll) => runAutoUpgrades(game, flags, { rand: () => roll });
  const unexpectedRoll = () => assert.fail('an unprotected or capped attempt should not roll');

  assert.equal(attempt(0.7), true, 'a plain failure spends scrolls and keeps the ward');
  assert.equal(inventory.count(WARD), 2);
  assert.equal(inventory.count(SCROLL), 37);
  assert.equal(attempt(0.99), true, 'a ward absorbs the downgrade');
  assert.equal(equipment.refineLevel(sword), SAFE_REFINE);
  assert.equal(inventory.count(WARD), 1);
  for (let next = 10; next <= 12; next++) {
    assert.equal(attempt(0), true);
    assert.equal(equipment.refineLevel(sword), next);
  }
  assert.equal(attempt(0.99), true, 'the last ward absorbs a break');
  assert.equal(equipment.get('weapon'), sword);
  assert.equal(equipment.refineLevel(sword), 12);
  assert.equal(inventory.count(WARD), 0);
  assert.equal(runAutoUpgrades(game, flags, { rand: unexpectedRoll }), false);
  assert.equal(inventory.count(SCROLL), 21);

  inventory.add(WARD, 1);
  for (let next = 13; next <= MAX_REFINE; next++) {
    assert.equal(attempt(0), true);
    assert.equal(equipment.refineLevel(sword), next);
  }
  assert.equal(runAutoUpgrades(game, flags, { rand: unexpectedRoll }), false);
  assert.equal(inventory.count(WARD), 1);
  assert.equal(inventory.count(SCROLL), 9);
});

test('auto refine rechecks ward availability before paying for a risky roll', () => {
  const game = freshGame(), sword = 'bronze_sword';
  const { equipment, inventory } = game;
  equipment.set('weapon', sword);
  equipment.refines[sword] = 12;
  inventory.add(SCROLL, 4);
  inventory.add(WARD, 1);

  assert.equal(runAutoUpgrades(game, { refine: true }, { rand: () => {
    inventory.remove(WARD, 1);
    return 0.99;
  } }), false);
  assert.equal(equipment.get('weapon'), sword);
  assert.equal(equipment.refineLevel(sword), 12);
  assert.equal(inventory.count(SCROLL), 4);
});

test('one auto upgrade run refines and fills the correct worn twin copy', () => {
  const game = freshGame('ninja'), weapon = 'bronze_shuriken';
  const { equipment, inventory } = game;
  const mainLines = [{ stat: 'atkPct', value: 2 }, { stat: 'critDmg', value: 3 }, { stat: 'pierce', value: 1 }];
  const bestOffer = { stat: 'atkPct', value: 2 };
  equipment.set('weapon', weapon, 'fine');
  equipment.set('shield', weapon);
  equipment.refines[weapon] = SAFE_REFINE;
  equipment.offRefines[weapon] = 2;
  equipment.enchants[weapon] = mainLines;
  game._enchantOffers = { [`${weapon}#off`]: [{ stat: 'lifesteal', value: 1 }, bestOffer, { stat: 'magPct', value: 6 }] };
  const cost = game.enchantCostFor(weapon, 'off');
  inventory.add(SCROLL, 30);
  inventory.add(STONE, cost.stones * 5);
  inventory.add('coins', cost.coins * 5);

  assert.equal(runAutoUpgrades(game, { refine: true, enchant: true }, { rand: () => 0 }), true);
  assert.equal(equipment.refineLevel(weapon), SAFE_REFINE);
  assert.equal(equipment.refineLevel(weapon, 'off'), 3);
  assert.deepEqual(equipment.enchantLines(weapon), mainLines);
  assert.deepEqual(equipment.enchantLines(weapon, 'off'), [bestOffer]);
  assert.equal(inventory.count(SCROLL), 29);
  assert.equal(inventory.count(STONE), cost.stones * 4);
});

test('auto enchant waits for coins and usable offers, then leaves filled lines and wards alone', () => {
  const game = freshGame(), sword = 'bronze_sword';
  const { equipment, inventory } = game;
  equipment.set('weapon', sword);
  const lines = [{ stat: 'critDmg', value: 3 }, { stat: 'pierce', value: 1 }];
  equipment.enchants[sword] = lines;
  const cost = game.enchantCostFor(sword);
  inventory.add(STONE, cost.stones * 2);
  inventory.add(WARD, 3);
  const flags = { enchant: true };
  const ineffective = [{ stat: 'magPct', value: 60 }];
  game._enchantOffers = { [sword]: ineffective };

  assert.equal(runAutoUpgrades(game, flags), false);
  inventory.add('coins', cost.coins * 2);
  assert.equal(runAutoUpgrades(game, flags), false);
  assert.equal(game._enchantOffers[sword], ineffective);
  const line = { stat: 'atkPct', value: 2 };
  game._enchantOffers[sword] = [line];
  assert.equal(runAutoUpgrades(game, flags), true);
  assert.deepEqual(equipment.enchantLines(sword), [...lines, line]);
  const later = [{ stat: 'atkPct', value: 20 }];
  game._enchantOffers[sword] = later;
  assert.equal(runAutoUpgrades(game, flags), false);
  assert.equal(game._enchantOffers[sword], later);
  assert.equal(inventory.count(STONE), cost.stones);
  assert.equal(inventory.count('coins'), cost.coins);
  assert.equal(inventory.count(WARD), 3);
});

test('auto enchant fills an Archer’s quiver while a pickaxe is equipped', () => {
  const game = freshGame('archer'), quiver = 'bronze_quiver', tool = 'bronze_pickaxe';
  const { equipment, inventory } = game;
  equipment.set('weapon', 'shortbow');
  equipment.set('shield', quiver);
  inventory.add(tool, 1, 'fine');
  game.equipItem(inventory.slots.findIndex((s) => s?.id === tool));
  assert.equal(game.combatMode(), 'melee', 'the equipped tool takes the combat weapon slot');

  const line = { stat: 'atkPct', value: 2 };
  game._enchantOffers = { [quiver]: [line, { stat: 'critDmg', value: 3 }, { stat: 'lifesteal', value: 1 }] };
  const cost = game.enchantCostFor(quiver);
  inventory.add(STONE, cost.stones);
  inventory.add('coins', cost.coins);
  assert.equal(game.setAutoUpgrade('enchant', true), true);
  game.doTick();

  assert.deepEqual(equipment.enchantLines(quiver), [line]);
  assert.deepEqual(equipment.enchantLines(tool), []);
  assert.equal(equipment.get('weapon'), tool);
  assert.equal(equipment.qualityIn('weapon'), 'fine');
  assert.equal(inventory.count(STONE), 0);
  assert.equal(inventory.count('coins'), 0);
});

test('auto enchant values magic damage for an unarmed Wizard’s robes', () => {
  const game = freshGame('wizard'), robe = 'wizard_robe_top';
  const { equipment, inventory } = game;
  const line = { stat: 'magPct', value: 2 };
  equipment.set('body', robe);
  game._enchantOffers = { [robe]: [line, { stat: 'critDmg', value: 3 }, { stat: 'lifesteal', value: 1 }] };
  const cost = game.enchantCostFor(robe);
  inventory.add(STONE, cost.stones);
  inventory.add('coins', cost.coins);

  assert.equal(runAutoUpgrades(game, { enchant: true }), true);
  assert.deepEqual(equipment.enchantLines(robe), [line]);
  assert.equal(equipment.get('weapon'), null);
});
