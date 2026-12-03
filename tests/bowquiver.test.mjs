// Shortbows, longbows and crossbows take a quiver in the off-hand.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { clearSave, saveGame } from '../src/game/save.js';
import { getItem } from '../src/data/items.js';
import { offhandBlocked, takesQuiver } from '../src/game/equipment.js';
import { gearComparison } from '../src/game/gearcomparison.js';

function fakeStorage() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; }
function game(cls) {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseClass(cls);
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
}

test('shortbows, longbows and crossbows take a quiver in their shield slot', () => {
  for (const id of ['shortbow', 'longbow', 'bronze_crossbow']) {
    assert.ok(takesQuiver(id), id);
    assert.ok(!offhandBlocked(id, 'iron_quiver'), id);
    assert.ok(offhandBlocked(id, 'bronze_kiteshield'), id);
    const { defence, hp, tier, ...offence } = getItem(id).equip.grip;
    assert.ok(defence > 0 && hp > 0 && tier, id);
    assert.deepEqual(offence, {}, `${id} reads offensive bonuses from the actual quiver`);
  }
  assert.ok(offhandBlocked('bronze_halberd', 'iron_quiver'), 'a halberd takes no quiver');
  assert.ok(offhandBlocked('bronze_rifle', 'iron_quiver'), 'a rifle takes no quiver');
});

for (const cls of ['archer', 'ranger']) {
  test(`${cls}: starts with a quiver, can swap quivers, and equip best fills the off-hand`, () => {
    const g = game(cls);
    assert.ok(/_quiver$/.test(g.equipment.get('shield') || ''), 'starts with a quiver in the off-hand');
    g.inventory.add('iron_quiver', 1);
    g.equipItem(g.inventory.slots.findIndex((s) => s?.id === 'iron_quiver'));
    assert.equal(g.equipment.get('shield'), 'iron_quiver', 'a quiver goes on with the bow');
    g.inventory.add('bronze_kiteshield', 1);
    g.equipItem(g.inventory.slots.findIndex((s) => s?.id === 'bronze_kiteshield'));
    assert.equal(g.equipment.get('shield'), 'iron_quiver', 'a shield does not');
    // Equip best: an empty off-hand gets the quiver from the pack.
    const off = g.equipment.clearSlot('shield'); g.inventory.add(off, 1);
    g.equipBest();
    assert.ok(/_quiver$/.test(g.equipment.get('shield') || ''), 'equip best puts a quiver on');
  });
}

test('an Archer from before quivers is handed one of the bow\'s tier, once', () => {
  const g = game('archer');
  g.equipment.clearSlot('shield');
  g.inventory.slots = g.inventory.slots.map((s) => (s && /_quiver$/.test(s.id) ? null : s));
  g.bowQuiverGiven = false;
  saveGame(g);
  const again = new Game(); again.start();
  assert.ok(/_quiver$/.test(again.equipment.get('shield') || ''), 'a quiver is slung on at load');
  assert.equal(again.bowQuiverGiven, true);
});

test('a Sniper can compare and equip quivers with a crossbow and stows them for a rifle', () => {
  const g = game('sniper'), eq = g.equipment, rifle = eq.get('weapon');
  const equip = (id) => g.equipItem(g.inventory.slots.findIndex((s) => s?.id === id));
  const crossbow = 'bronze_crossbow', quiver = 'bronze_quiver';
  g.inventory.add(quiver, 1);
  g.inventory.add(crossbow, 1);
  assert.ok(!gearComparison(g, quiver).ready, 'the rifle blocks the off-hand preview');
  equip(crossbow);
  const before = eq.bonuses();
  assert.equal(eq.get('weapon'), crossbow);
  assert.ok(getItem(crossbow).equip.noAmmo, 'crossbows still fire without ammo');
  assert.ok(gearComparison(g, quiver).ready, 'the crossbow accepts the quiver');
  assert.ok(!gearComparison(g, 'bronze_kiteshield').ready, 'the crossbow still blocks a shield');
  assert.equal(g.equipBest(), 1, 'Equip best fills the compatible slot');
  assert.equal(eq.get('shield'), quiver);
  const after = eq.bonuses();
  for (const [key, value] of Object.entries(getItem(quiver).equip.bonuses)) {
    assert.equal(after[key] - before[key], value, `one quiver adds ${key} once`);
  }
  assert.equal(gearComparison(g, rifle).stowed, quiver, 'the rifle preview shows the stow');
  equip(rifle);
  assert.equal(eq.get('shield'), null);
  assert.equal(g.inventory.count(quiver), 1);
});

test('a returning crossbow wielder gets one same-tier quiver and can keep it equipped across saves', () => {
  const g = game('sniper');
  g.equipment.set('weapon', 'iron_crossbow');
  saveGame(g);
  const again = new Game(); again.start();
  assert.equal(again.equipment.get('shield'), 'iron_quiver');
  assert.equal(again.bowQuiverGiven, true);
  again.equipment.set('shield', 'iron_quiver', 'fine');
  saveGame(again);
  const third = new Game(); third.start();
  assert.equal(third.equipment.get('shield'), 'iron_quiver');
  assert.equal(third.equipment.qualityIn('shield'), 'fine');
  assert.equal(third.inventory.count('iron_quiver'), 0, 'no duplicate quiver in the pack');
});
