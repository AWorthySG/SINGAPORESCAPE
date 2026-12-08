// The free-hand classes (the owner's ask: a Barber should not be holding a
// shield, nor a Firefighter an arrow quiver). Thirteen classes keep their other
// hand free: no shield, buckler, quiver or tome. Their own weapon carries a
// grip that gives what the off-hand gave, so none of them is weaker for it.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { freshGame } from '../tools/balance/common.mjs';
import { xpForLevel } from '../src/data/xp.js';
import { ITEMS, FREE_HAND_TYPES } from '../src/data/items.js';
import { CLASSES, CLASS_BY_ID, NO_SHIELD_CLASSES, canWear, classesForType, noShieldMsg } from '../src/data/classes.js';

const FREE_HAND = ['barber', 'hawker', 'delivery_rider', 'unemployed', 'estate_technician', 'property_agent',
  'personal_trainer', 'bus_captain', 'merchant', 'firefighter', 'wildlife_rescuer', 'social_influencer', 'startup_founder'];
const OFF_HANDS = ['rune_kiteshield', 'rune_sq_shield', 'rune_buckler', 'rune_quiver', 'arcane_tome'];
const classWeapon = (cls, metal) => `${metal}_${CLASS_BY_ID[cls].weapon}`;

test('the thirteen free-hand classes hold no shield, buckler, quiver or tome; the shield classes keep theirs', () => {
  assert.deepEqual(CLASSES.filter((c) => FREE_HAND_TYPES.has(c.weapon)).map((c) => c.id).sort(), [...FREE_HAND].sort());
  for (const cls of FREE_HAND) {
    assert.ok(NO_SHIELD_CLASSES.has(cls), cls);
    for (const id of OFF_HANDS) assert.equal(canWear(cls, id), false, `${cls} ${id}`);
    assert.notEqual(noShieldMsg(cls), noShieldMsg('ninja'), `${cls} says why in its own words`);
    // Each free-hand weapon belongs to its class alone, so no shield class can pair it with a shield.
    assert.deepEqual(classesForType(CLASS_BY_ID[cls].weapon).map((c) => c.id), [cls]);
  }
  for (const cls of ['policeman', 'civil_servant', 'swordsman', 'paladin', 'knight', 'lancer', 'berserker']) {
    assert.ok(canWear(cls, 'rune_buckler') && canWear(cls, 'rune_kiteshield'), `${cls} keeps its shield`);
  }
  // The second weapons stay as they were: a Barber still pairs two kerambits.
  const g = freshGame('barber');
  for (const k of Object.keys(g.skills.xp)) g.skills.xp[k] = xpForLevel(99);
  assert.ok(g._canEquipNow('rune_kerambit'));
});

test('each free-hand weapon carries a kiteshield\'s Defence and life plus a buckler\'s (or quiver\'s) extras', () => {
  for (const cls of FREE_HAND) {
    for (const metal of ['bronze', 'rune', 'eternal']) {
      const id = classWeapon(cls, metal), grip = ITEMS[id].equip.grip;
      const kite = ITEMS[`${metal}_kiteshield`].equip.bonuses;
      const ranged = ITEMS[id].equip.combatType === 'ranged';
      const extras = ITEMS[`${metal}_${ranged ? 'quiver' : 'buckler'}`].equip.bonuses;
      assert.ok(grip, id);
      assert.equal(grip.defence, kite.defence, id);
      assert.equal(grip.hp, kite.hp, id);
      assert.equal(grip.atkPct, extras.atkPct, id);
      assert.equal(grip.haste, extras.haste, id);
      if (ranged) assert.equal(grip.ranged, extras.ranged, id);
      // At least what the buckler or quiver it replaces gave (Equip best's usual off-hand pick).
      assert.ok(grip.defence >= (extras.defence || 0), id);
    }
  }
  // The shield classes' one-handed weapons have no grip: they hold a real shield.
  assert.equal(ITEMS.rune_patrol_baton.equip.grip, undefined);
  assert.equal(ITEMS.rune_sword.equip.grip, undefined);
});

test('a free-hand class\'s old shield or quiver goes to the bank, and no quiver is handed out', () => {
  for (const [cls, off] of [['barber', 'rune_buckler'], ['firefighter', 'rune_quiver'], ['bus_captain', 'rune_kiteshield']]) {
    const g = freshGame(cls);
    for (const k of Object.keys(g.skills.xp)) g.skills.xp[k] = xpForLevel(99);
    const said = [];
    g.msg = (m) => said.push(m);
    g.equipment.set('weapon', classWeapon(cls, 'rune'));
    g.equipment.set('shield', off);
    g._bankNinjaShield();
    assert.equal(g.equipment.get('shield'), null, cls);
    assert.ok(g.bank.count(off) === 1 || g.inventory.has(off), `${cls}: the ${off} is kept`);
    assert.ok(said.some((m) => m.startsWith(noShieldMsg(cls))), cls);
  }
  // A Firefighter with its crossbow is not given a quiver to go with it.
  const g = freshGame('firefighter');
  for (const k of Object.keys(g.skills.xp)) g.skills.xp[k] = xpForLevel(99);
  g.equipment.set('weapon', 'rune_crossbow');
  g.equipment.set('shield', null);
  g.bowQuiverGiven = false;
  g._giveBowQuiver();
  assert.equal(g.equipment.get('shield'), null);
});

test('Equip best keeps a free-hand class\'s own weapon and leaves its off-hand empty', () => {
  for (const cls of FREE_HAND) {
    const g = freshGame(cls);
    for (const k of Object.keys(g.skills.xp)) g.skills.xp[k] = xpForLevel(99);
    g.inventory.slots = g.inventory.slots.map(() => null);
    g.equipment.set('weapon', classWeapon(cls, 'rune'));
    g.equipment.set('shield', null);
    for (const id of OFF_HANDS) g.inventory.add(id, 1);
    g.equipBest();
    assert.equal(g.equipment.get('weapon'), classWeapon(cls, 'rune'), cls);
    assert.equal(g.equipment.get('shield'), null, `${cls}: no shield, buckler, quiver or tome`);
  }
});

test('a new free-hand hero starts with an empty off-hand; a new Policeman still gets the wooden shield', () => {
  for (const cls of FREE_HAND) {
    const g = freshGame(cls);
    assert.ok(g.equipment.get('weapon'), `${cls} starts with its weapon`);
    assert.equal(g.equipment.get('shield'), null, `${cls} starts with no shield or quiver`);
  }
  assert.equal(freshGame('policeman').equipment.get('shield'), 'wooden_shield');
});
