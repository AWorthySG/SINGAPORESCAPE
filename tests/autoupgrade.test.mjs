import './seed.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { runAutoUpgrades } from '../src/game/autoupgrade.js';
import { EQUIP_SLOTS } from '../src/game/equipment.js';
import { STONE, WARD } from '../src/game/mastery.js';
import { SCROLL } from '../src/game/refine.js';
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

test('auto refine waits for scrolls, saves a paid failure and stops at the safe cap', () => {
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
  assert.equal(runAutoUpgrades(game, flags, { rand: unexpectedRoll }), false);
  assert.equal(inventory.count(SCROLL), 28);
  assert.equal(inventory.count(WARD), 5);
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
