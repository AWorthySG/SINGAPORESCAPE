import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../src/core/events.js';
import { CLASSES, weaponsOfType } from '../src/data/classes.js';
import { Equipment } from '../src/game/equipment.js';
import { Inventory } from '../src/game/inventory.js';
import { SETTINGS, growthPlan, noteWeaponKill, setWeaponForm } from '../src/game/weaponGrowth.js';

function fighter(type) {
  const bus = new EventBus();
  const equipment = new Equipment(bus);
  equipment.slots.weapon = weaponsOfType(type)[0];
  return { bus, equipment, inventory: new Inventory(bus), player: { alive: true }, msg() {} };
}

function supply(game, tier) {
  for (const [id, qty] of SETTINGS[tier].cost) game.inventory.add(id, qty);
}

test('every class weapon earns progress, with one defeat per family even for paired pistols', () => {
  for (const { weapon } of CLASSES) {
    const game = fighter(weapon);
    noteWeaponKill(game, { def: {} });
    assert.equal(growthPlan(game, weapon)?.kills, 1, weapon);
  }
  const game = fighter('pistol');
  game.equipment.slots.shield = game.equipment.slots.weapon;
  noteWeaponKill(game, { def: { boss: true } });
  assert.equal(growthPlan(game, 'pistol').kills, 1);
  assert.equal(growthPlan(game, 'pistol').bosses, 1);
  game.arenaDuel = {};
  noteWeaponKill(game, { def: { boss: true } });
  assert.equal(growthPlan(game, 'pistol').kills, 1);
});

test('forging charges once, refreshes worn stats, and changing gem is free', () => {
  const game = fighter('sword'), eq = game.equipment;
  const before = eq.bonuses();
  supply(game, 0);
  for (let i = 0; i < SETTINGS[0].kills - 1; i++) noteWeaponKill(game, { def: {} });
  assert.equal(setWeaponForm(game, growthPlan(game, 'sword'), 'sunbird', true), false);
  noteWeaponKill(game, { def: {} });
  const plan = growthPlan(game, 'sword');
  assert.equal(setWeaponForm(game, plan, 'sunbird', true), true);
  assert.equal(setWeaponForm(game, plan, 'sunbird', true), false);
  assert.equal(game.inventory.count('upgrade_stone'), 0);
  assert.equal(eq.bonuses().bossDmg, before.bossDmg + 5);
  assert.equal(eq.bonuses().critDmg, before.critDmg + 5);
  const save = eq.serialize();
  assert.equal(setWeaponForm(game, growthPlan(game, 'sword'), 'pangolin', false), true);
  assert.equal(eq.bonuses().bossDmg, before.bossDmg);
  assert.equal(eq.bonuses().lifesteal, before.lifesteal + 1);
  eq.load(save);
  assert.equal(eq.bonuses().bossDmg, before.bossDmg + 5);
  eq.slots.weapon = weaponsOfType('rifle')[0];
  assert.equal(growthPlan(game, 'sword'), null);
  assert.equal(growthPlan(game, 'rifle').rank, 0);
});

test('Crown requires three real bosses and all outstanding materials at commit time', () => {
  const game = fighter('staff');
  game.equipment.weaponGrowth.kills.staff = SETTINGS[2].kills;
  for (const tier of [0, 1, 2]) supply(game, tier);
  const plan = () => growthPlan(game, 'staff');
  for (let n = 0; n < 2; n++) assert.equal(setWeaponForm(game, plan(), 'kingfisher', true), true);
  const boss = { def: { boss: true } };
  noteWeaponKill(game, { ...boss, temporary: true });
  noteWeaponKill(game, boss);
  noteWeaponKill(game, boss);
  assert.equal(plan().ready, false);
  noteWeaponKill(game, boss);
  const ready = plan();
  assert.equal(ready.ready, true);
  game.inventory.remove('diamond', 1);
  assert.equal(setWeaponForm(game, ready, 'kingfisher', true), false);
  game.inventory.add('diamond', 1);
  assert.equal(setWeaponForm(game, ready, 'kingfisher', true), true);
  assert.equal(plan().rank, 3);
  assert.equal(plan().ready, false);
});
