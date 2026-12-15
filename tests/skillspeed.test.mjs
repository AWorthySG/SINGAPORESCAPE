// Gathering speed is independent of production speed and Firemaking's per-log bonus.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game, GATHER_SPEED } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { FIRE_XP } from '../src/game/skilling.js';
import { OBJECTS } from '../src/data/objects.js';
import { bestWorkable } from '../src/game/whatnext.js';

function newGame() {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  clearSave();
  const g = new Game();
  g.start();
  g.jobClass = null;   // isolate the base rate from class bonuses
  return g;
}

// How many times a skill's resolver runs over `ticks` ticks, standing beside its station.
function callsOver(type, ticks, replaceEvery = Infinity) {
  const g = newGame();
  const p = g.player;
  const obj = { x: p.x + 1, y: p.y, depleted: false, def: {} };
  let calls = 0;
  let a;
  for (let t = 0; t < ticks; t++) {
    if (t % replaceEvery === 0) a = { type, obj: { ...obj } };
    g._tickContinuous(a, a.obj, () => { calls++; return true; });
  }
  return calls;
}

test('all active gathering skills gain 10% speed, even across short picking actions', () => {
  assert.equal(GATHER_SPEED, 1.375);
  // (Fishing goes by whole casts at a water since #1083: fishingCastRate in
  // fishingWaters.js sets its pace, with the rod's speed and the class's rate.)
  for (const type of ['woodcut', 'mine', 'hunt', 'dive', 'excavate']) {
    assert.equal(callsOver(type, 400), 550, type);
  }
  for (const type of ['forage', 'garden']) assert.equal(callsOver(type, 400, 8), 440, type);
});

test('production, Agility and the existing Firemaking bonus keep their original rates', () => {
  for (const type of ['cook', 'cookdish', 'smith', 'craft', 'recipe']) assert.equal(callsOver(type, 400), 500, type);
  assert.equal(callsOver('agility', 400), 400);
  assert.equal(FIRE_XP, 1.25);
});

test('one inventory notice covers a gathering tick while XP and all the items land immediately', () => {
  const g = newGame(), bag = g.inventory;
  const obj = { x: g.player.x + 1, y: g.player.y, objId: 'tree', def: OBJECTS.tree };
  const action = { type: 'woodcut', obj };
  const logs = bag.count('logs'), nests = bag.count('birds_nest');
  const notices = [], awards = [];
  g.bus.on('inventory', () => notices.push([bag.count('logs') - logs, bag.count('birds_nest') - nests]));
  g.bus.on('xp', (e) => { if (e.skill === 'woodcutting') awards.push(e.amount); });
  g.gathering.rollCredit.woodcutting = 0.9;   // two swings this tick
  g._tickContinuous(action, obj, () => {
    bag.add('logs', 1);
    bag.add('birds_nest', 1);
    g.skills.addXp('woodcutting', 1, 'resource');
    return true;
  });
  assert.equal(awards.length, 2);
  assert.deepEqual(notices, [[2, 2]]);

  g._tickContinuous(action, obj, () => false);
  assert.equal(notices.length, 1, 'no bag changes need no refresh');
  assert.ok(bag.hold());
  g._tickContinuous(action, obj, () => { bag.add('logs'); return false; });
  assert.equal(notices.length, 1, 'an outer hold keeps control');
  bag.release();
  assert.deepEqual(notices.at(-1), [3, 2]);
  assert.throws(() => g._tickContinuous(action, obj, () => { bag.add('logs'); throw new Error('interrupted'); }), /interrupted/);
  assert.deepEqual(notices.at(-1), [4, 2]);
  bag.add('logs');
  assert.deepEqual(notices.at(-1), [5, 2], 'a failed swing cannot silence future inventory changes');
});

test('auto gather looks for each tool once per search and notices new tools next time', () => {
  let calls = 0, available = false;
  const game = { skills: { level: () => 30000 }, hasTool: (tool) => { calls++; return available && tool === 'axe'; } };
  assert.equal(bestWorkable(game, 'woodcutting'), null);
  assert.equal(calls, 1);
  available = true;
  assert.equal(bestWorkable(game, 'woodcutting').tool, 'axe');
  assert.equal(calls, 2);
});
