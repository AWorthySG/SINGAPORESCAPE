import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { getItem, ITEMS } from '../src/data/items.js';
import { xpForLevel, skillXpForLevel } from '../src/data/xp.js';
import { Game } from '../src/game/game.js';
import { meetsReq } from '../src/game/gear.js';
import { gearComparison } from '../src/game/gearcomparison.js';
import { applyLoadout, captureLoadout, inspectLoadout } from '../src/game/loadouts.js';
import { loadGame, saveGame } from '../src/game/save.js';
import { Skills } from '../src/game/skillset.js';

// Melee 300 contributes 195 to Combat. With Defence 300 and Prayer 1,
// changing Hitpoints from 116 to 120 moves Combat from 299 to 300.
function nearThreshold(skills) {
  skills.xp.attack = skills.xp.strength = skills.xp.defence = skillXpForLevel(skills, 'attack', 300);
  skills.xp.prayer = skillXpForLevel(skills, 'prayer', 1);
  skills.xp.hitpoints = skillXpForLevel(skills, 'hitpoints', 116);
  assert.equal(skills.combatLevel(), 299);
}

test('every Eternal combat piece and fieldwork fitting requires Combat 300 and its own skill at 300', () => {
  for (const item of Object.values(ITEMS)) {
    if (!item.equip || item.tool || !/^eternal(?:hide)?_/.test(item.fieldBase || item.id)) continue;
    assert.equal(item.equip.combatLevel, 300, item.id);
    const levels = Object.values(item.equip.req);
    assert.ok(levels.length && levels.every((level) => level === 300), item.id);
  }
  for (const [base, skill] of [
    ['eternal_sword', 'attack'], ['eternal_platebody', 'defence'],
    ['eternal_robe_top', 'magic'], ['eternalhide_body', 'ranged'], ['eternal_whip', 'agility'],
  ]) {
    for (const id of [base, fieldGearId(base)]) {
      const skills = new Skills(null);
      assert.equal(getItem(id).equip.req[skill], 300, id);
      nearThreshold(skills);
      skills.xp[skill] = skillXpForLevel(skills, skill, 300);
      assert.equal(skills.combatLevel(), 299);
      assert.equal(meetsReq(id, skills).ok, false, id);
      skills.xp.hitpoints = skillXpForLevel(skills, 'hitpoints', 120);
      assert.equal(skills.combatLevel(), 300);
      assert.equal(meetsReq(id, skills).ok, true, id);
      skills.xp.hitpoints = skillXpForLevel(skills, 'hitpoints', 124);
      skills.xp[skill] = skillXpForLevel(skills, skill, 299);
      assert.ok(skills.combatLevel() >= 300);
      assert.equal(meetsReq(id, skills).ok, false, id);
    }
  }
});

test('manual equip, comparisons, loadouts and Equip Best respect the Combat threshold', () => {
  const g = new Game({ wildTrees: false });
  g.chooseClass('swordsman');
  nearThreshold(g.skills);
  g.inventory.clear();
  const id = 'eternal_sword', starter = g.equipment.get('weapon');
  g.inventory.add(id, 1);
  const outfit = captureLoadout(g, 'Eternal');
  outfit.gear.weapon = { id, q: null };
  assert.equal(gearComparison(g, id).ready, false);
  assert.equal(inspectLoadout(g, outfit).ready, false);
  assert.equal(applyLoadout(g, outfit), false);
  g.equipItem(g.inventory.slots.findIndex((s) => s?.id === id));
  assert.equal(g.equipment.get('weapon'), starter);
  g.equipBest();
  assert.equal(g.equipment.get('weapon'), starter);
  assert.equal(g.inventory.count(id), 1);

  g.skills.xp.hitpoints = skillXpForLevel(g.skills, 'hitpoints', 120);
  assert.equal(g.skills.combatLevel(), 300);
  assert.equal(gearComparison(g, id).ready, true);
  assert.equal(inspectLoadout(g, outfit).ready, true);
  g.equipBest();
  assert.equal(g.equipment.get('weapon'), id);
});

test('loading a below-threshold character banks the fitted Eternal pair once with both qualities intact', (t) => {
  const store = new Map(), previous = globalThis.localStorage;
  globalThis.localStorage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    removeItem: (key) => store.delete(key),
  };
  t.after(() => {
    if (previous === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previous;
  });
  const old = new Game({ wildTrees: false });
  old.start();
  old.chooseClass('rogue');
  nearThreshold(old.skills);
  const id = fieldGearId('eternal_dagger');
  old.equipment.set('weapon', id, 'mythic');
  old.equipment.set('shield', id, 'legendary');
  old.equipment.refines[id] = 12;
  old.equipment.offRefines[id] = 7;
  assert.equal(saveGame(old), true);

  const g = new Game({ wildTrees: false });
  assert.equal(loadGame(g), true);
  assert.equal(g.equipment.get('weapon'), null);
  assert.equal(g.equipment.get('shield'), null);
  assert.equal(g.equipment.refines[id], 12);
  assert.equal(g.equipment.offRefines[id], 7);
  assert.deepEqual(g.bank.items.filter((item) => item.id === id), [
    { id, qty: 1, q: 'mythic' }, { id, qty: 1, q: 'legendary' },
  ]);
  assert.equal(saveGame(g), true);
  assert.equal(loadGame(g), true);
  assert.equal(g.bank.count(id), 2);
});
