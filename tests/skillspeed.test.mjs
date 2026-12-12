// Gathering speed is independent of production speed and Firemaking's per-log bonus.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game, GATHER_SPEED } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { FIRE_XP } from '../src/game/skilling.js';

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
  for (const type of ['woodcut', 'mine', 'fish', 'hunt', 'dive', 'excavate']) {
    assert.equal(callsOver(type, 400), 550, type);
  }
  for (const type of ['forage', 'garden']) assert.equal(callsOver(type, 400, 8), 440, type);
});

test('production, Agility and the existing Firemaking bonus keep their original rates', () => {
  for (const type of ['cook', 'cookdish', 'smith', 'craft', 'recipe']) assert.equal(callsOver(type, 400), 500, type);
  assert.equal(callsOver('agility', 400), 400);
  assert.equal(FIRE_XP, 1.25);
});
