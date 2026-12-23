// A small, fast slice of the live PvP balance lab (tools/balance/pvpLab.mjs).
// Hard bots on the battleground, a handful of archetypes in both seat orders:
// the summary must stay inside wide bands, so a change that makes one style
// unbeatable, or lets every duel run out the clock, fails here before the
// full lab is rerun. The full table takes minutes; this takes seconds.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ARENA_CLASSES, duelJobs, runMatch, summarise, teamJobs } from '../tools/balance/pvpLab.mjs';
import { LIVE_POWER, livePower } from '../src/arena/liveCombat.js';
import { VALID_CLASSES } from '../src/arena/rules.js';

// A melee duellist, a tank, a fast rider, a healer, a long-range shooter
// and a caster.
const SAMPLE = ['swordsman', 'knight', 'delivery_rider', 'priest', 'sniper', 'wizard'];

test('the lab plays the whole field and repeats a seeded match exactly', () => {
  assert.equal(ARENA_CLASSES.length, 57);
  assert.equal(duelJobs(ARENA_CLASSES, { seeds: 2 }).length, ARENA_CLASSES.length ** 2 * 2);
  assert.equal(teamJobs(ARENA_CLASSES, { games: 10 }).every(j => new Set(j.classes).size === 4), true);
  assert.deepEqual(runMatch(['rogue', 'archer'], { seed: 4 }), runMatch(['rogue', 'archer'], { seed: 4 }));
});

test('the power table stays a gentle per-class nudge', () => {
  for (const [cls, power] of Object.entries(LIVE_POWER)) {
    assert.ok(VALID_CLASSES.has(cls), cls);
    assert.ok(power >= 0.5 && power <= 1.6, cls + ' ' + power);
  }
  assert.equal(livePower('not_a_class'), 1);
});

test('a seeded slice of hard-bot duels stays balanced and mostly ends by knockout', () => {
  const results = duelJobs(SAMPLE, { seeds: 1, seed: 3 })
    .filter(j => j.classes[0] !== j.classes[1])
    .map(j => runMatch(j.classes, { seed: j.seed }));
  const { overall, classes } = summarise(results);
  assert.equal(overall.duels, 30);
  for (const c of classes) assert.ok(c.win >= 0.15 && c.win <= 0.85, c.cls + ' ' + c.win);
  assert.ok(overall.knockout >= 0.5, 'knockout share ' + overall.knockout);
  assert.ok(overall.medianLength <= 260, 'median ' + overall.medianLength);
  assert.ok(overall.seatOneWins >= 0.25 && overall.seatOneWins <= 0.75, 'seat 1 ' + overall.seatOneWins);
});
