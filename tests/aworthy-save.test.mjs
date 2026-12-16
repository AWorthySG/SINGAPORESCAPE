import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AWORTHY_WEAR_LEVEL } from '../src/data/aworthyEquipment.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { xpForLevel, skillXpForLevel } from '../src/data/xp.js';
import { Game } from '../src/game/game.js';
import { captureLoadout, inspectLoadout } from '../src/game/loadouts.js';
import { loadGame, saveGame } from '../src/game/save.js';

function rogue(level) {
  const store = new Map();
  globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
  const g = new Game({ wildTrees: false });
  g.start();
  g.chooseClass('rogue');
  g.skills.xp.attack = g.skills.xp.strength = skillXpForLevel(g.skills, 'attack', level);
  g.skills.xp.defence = skillXpForLevel(g.skills, 'defence', AWORTHY_WEAR_LEVEL);
  g.equipment.set('cape', 'aworthy_cape', 'epic');
  return g;
}

function reload(old) {
  assert.equal(saveGame(old), true);
  const g = new Game({ wildTrees: false }), notices = [];
  g.bus.on('chat', ({ text }) => { if (text.includes('A-Worthy')) notices.push(text); });
  assert.equal(loadGame(g), true);
  return { g, notices };
}

test('a fitted pair moves to the bank once with both qualities and upgrade records intact', () => {
  const old = rogue(AWORTHY_WEAR_LEVEL - 1), id = fieldGearId('aworthy_dagger');
  const eq = old.equipment;
  eq.set('weapon', id, 'mythic');
  eq.set('shield', id, 'legendary');
  eq.refines[id] = 12;
  eq.offRefines[id] = 7;
  eq.enchants[id] = [{ stat: 'crit', value: 5 }];
  eq.offEnchants[id] = [{ stat: 'haste', value: 3 }];
  eq.setMastery(id, 12345);
  old.enchanting.glyphs[id] = [{ k: 'ember', t: 2, e: 1 }];
  old.loadouts = [captureLoadout(old, 'Twin blades')];
  old.bank.deposit(id, 1, 'mythic');
  old.inventory.add(id, 1, 'fine');
  const { g, notices } = reload(old);
  assert.equal(g.equipment.get('weapon'), null);
  assert.equal(g.equipment.get('shield'), null);
  assert.equal(g.equipment.get('cape'), 'aworthy_cape', 'Defence meets its own requirement');
  assert.equal(g.inventory.countQ(id, 'fine'), 1);
  assert.deepEqual(g.bank.items.filter((p) => p.id === id), [{ id, qty: 2, q: 'mythic' }, { id, qty: 1, q: 'legendary' }]);
  assert.deepEqual(g.loadouts, old.loadouts);
  assert.equal(inspectLoadout(g, g.loadouts[0]).ready, false);
  assert.ok(g.saveSoon);
  assert.match(notices[0], /1000.*bank/);
  assert.equal(saveGame(g), true);
  assert.equal(loadGame(g), true);
  assert.equal(notices.length, 1);
  assert.equal(g.bank.count(id), 3);
  for (const map of ['refines', 'offRefines', 'enchants', 'offEnchants', 'mastery']) {
    assert.deepEqual(g.equipment[map], eq[map], map);
  }
  assert.deepEqual(g.enchanting.on(id), old.enchanting.on(id));
});

test('removing a locked main weapon also banks a normal blade that cannot stand alone', () => {
  const old = rogue(450);
  old.equipment.set('weapon', 'aworthy_dagger');
  old.equipment.set('shield', 'bronze_dagger', 'fine');
  const { g } = reload(old);
  assert.equal(g.equipment.get('shield'), null);
  assert.equal(g.bank.count('aworthy_dagger'), 1);
  assert.ok(g.bank.items.some((p) => p.id === 'bronze_dagger' && p.q === 'fine' && p.qty === 1));
});

test('owners at the exact wear threshold keep their equipped pieces without a notice', () => {
  const old = rogue(AWORTHY_WEAR_LEVEL);
  old.equipment.set('weapon', 'aworthy_dagger', 'epic');
  old.equipment.set('shield', fieldGearId('aworthy_dagger'), 'superior');
  const { g, notices } = reload(old);
  assert.deepEqual(g.equipment.serialize(), old.equipment.serialize());
  assert.deepEqual(g.bank.serialize(), old.bank.serialize());
  assert.deepEqual(notices, []);
});
