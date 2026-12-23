import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLASSES } from '../src/data/classes.js';
import { practiceChoice } from '../src/arena/practice.js';
import { createMatch, legal, MAX_ROUNDS, moveKeysFor, PROFILES, resolveRound, VALID_CLASSES } from '../src/arena/rules.js';

const ids = CLASSES.map(c => c.id);
const use = (move, step = 0) => ({ move, step });
const pair = (a, b) => [use(a), use(b)];

test('every playable class has PvP instructions and an effect for each available move', () => {
  assert.deepEqual([...VALID_CLASSES].sort(), [...ids].sort());
  for (const id of ids) {
    const profile = PROFILES[id];
    for (const field of ['role', 'plan', 'counter', 'line', 'resource']) assert.ok(profile[field], id + ' ' + field);
    const mounted = ['bus_captain', 'delivery_rider', 'grab_driver'].includes(id);
    assert.equal(moveKeysFor(id).length, mounted ? 5 : 6);
    assert.equal(!!profile.B.passive, mounted);
    assert.ok(profile.B.text);
    for (const move of moveKeysFor(id)) {
      assert.ok(profile[move].text, id + ' ' + move);
      assert.ok(profile[move].play, id + ' ' + move);
    }
  }
  assert.throws(() => createMatch('constructor', 'monk'), RangeError);
});

test('seat order cannot affect damage, movement, marks, defensive reactions or victory', () => {
  for (const [i, id] of ids.entries()) {
    const rival = ids[(i + 17) % ids.length];
    const replies = moveKeysFor(rival);
    for (const [k, move] of moveKeysFor(id).entries()) {
      const state = createMatch(id, rival);
      state.round = 3;
      for (const f of state.fighters) {
        f.charge = 4;
        f.cd = {};
        if (move === 'B') f.hp = 12;
      }
      const before = JSON.stringify(state);
      const choices = [use(move, k % 3 - 1), use(replies[(k + 2) % replies.length], i % 3 - 1)];
      const a = resolveRound(state, choices);
      const b = resolveRound({ ...state, fighters: [...state.fighters].reverse() }, [...choices].reverse());
      assert.equal(JSON.stringify(state), before, id);
      assert.deepEqual(a.fighters, b.fighters.reverse(), id);
      assert.deepEqual(a.log[0].sides, b.log[0].sides.reverse(), id);
      assert.equal(a.range, b.range, id);
      assert.equal(a.winner, b.winner === null || b.winner === -1 ? b.winner : 1 - b.winner, id);
    }
  }
});

test('mounted fighters always ride and cannot spend a turn activating B', () => {
  let state = createMatch('bus_captain', 'delivery_rider');
  for (const move of ['Z', 'C', 'T']) state = resolveRound(state, pair(move, 'Z'));
  for (const seat of [0, 1]) {
    assert.ok(!legal(state, seat, use('B')));
    assert.equal(state.fighters[seat].cd.B, undefined);
  }
  assert.throws(() => resolveRound(state, pair('B', 'Z')), RangeError);
  assert.throws(() => resolveRound(state, pair('Z', 'B')), RangeError);
  const ram = resolveRound(state, [use('Z', -1), use('Z', -1)]);
  assert.equal(ram.log.at(-1).sides[0].damage, 18);
  assert.equal(ram.log.at(-1).sides[0].blocked, 10);
  assert.equal(ram.fighters[0].mark, null);
  const swing = hp => {
    const fresh = createMatch('delivery_rider', 'bus_captain');
    fresh.fighters[1].hp = hp;
    return resolveRound(fresh, [use('Z'), use('Z', -1)]).log[0].sides[0].damage;
  };
  assert.equal(swing(35), 14);
  assert.equal(swing(34), 18);
});

test('class setups come from actual range and carry to a later exchange', () => {
  const state = createMatch('mrt_controller', 'hawker');
  const red = resolveRound(state, [use('Z', -1), use('Z')]);
  const green = resolveRound(state, [use('Z', -1), use('Z', 1)]);
  assert.equal(red.fighters[0].mark, 'Red signal');
  assert.equal(green.fighters[0].mark, 'Green signal');
  const close = resolveRound(red, pair('X', 'Z'));
  const express = resolveRound(green, pair('X', 'Z'));
  assert.ok(close.fighters[1].root);
  assert.ok(!express.fighters[1].root);
  assert.ok(express.fighters[1].hp < close.fighters[1].hp);
  assert.ok(!legal(close, 1, use('Z', 1)));
  assert.ok(legal(close, 1, use('Z')));
  assert.ok(!legal(close, 0, use('X')));
  const next = resolveRound(close, pair('Z', 'Z'));
  assert.ok(legal(next, 1, use('Z', 1)));
  assert.ok(legal(next, 0, use('X')));
});

test('Guard stops new control even if piercing damage still lands', () => {
  const first = createMatch('sniper', 'rogue');
  assert.ok(!legal(first, 0, use('B')));
  const sighted = resolveRound(first, pair('X', 'Z'));
  const guarded = resolveRound(sighted, pair('T', 'G'));
  const open = resolveRound(sighted, pair('T', 'Z'));
  assert.ok(guarded.fighters[1].hp < sighted.fighters[1].hp);
  assert.ok(guarded.fighters[1].hp > open.fighters[1].hp);
  assert.equal(guarded.fighters[1].root, false);
  assert.equal(open.fighters[1].root, true);
  assert.ok(!legal(guarded, 1, use('G')));
  assert.ok(legal(guarded, 0, use('B')));
});

test('simultaneous knockouts draw, the last round compares remaining life and games stop', () => {
  const state = createMatch('hawker', 'hawker');
  for (const fighter of state.fighters) fighter.hp = 1;
  const draw = resolveRound(state, pair('Z', 'Z'));
  assert.equal(draw.winner, -1);
  assert.equal(practiceChoice(draw), null);
  assert.throws(() => resolveRound(draw, pair('Z', 'Z')), RangeError);
  const final = createMatch('rogue', 'archer');
  final.round = MAX_ROUNDS;
  final.fighters[1].hp--;
  assert.equal(resolveRound(final, pair('G', 'G')).winner, 0);
});

test('practice can commit every class using only the resolved board and respecting roots and cooldowns', () => {
  for (const id of ids) {
    let state = createMatch('sniper', id);
    state.fighters[1].root = true;
    for (let turn = 0; turn < 3 && state.winner === null; turn++) {
      const before = JSON.stringify(state);
      const committed = practiceChoice(state, () => 0.5);
      assert.equal(JSON.stringify(state), before);
      assert.ok(legal(state, 1, committed), id);
      if (turn === 0) assert.equal(committed.step, 0);
      state = resolveRound(state, [use(turn === 1 ? 'T' : 'Z'), committed]);
    }
  }
});
