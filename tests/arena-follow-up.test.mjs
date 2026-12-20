import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FOLLOW_UPS, FOLLOW_WINDOW, canFollow, followState } from '../src/ui/liveFollowUp.js';
import { VALID_CLASSES, moveKeysFor } from '../src/arena/rules.js';
import { canLiveCast, createLiveMatch } from '../src/arena/liveCombat.js';

test('each Arena combo gives two distinct playable choices, including mounted classes', () => {
  for (const cls of VALID_CLASSES) {
    const [first, options] = FOLLOW_UPS[cls];
    const keys = [first, ...Object.keys(options)];
    assert.equal(keys.length, 3, cls);
    assert.equal(new Set(keys).size, 3, cls);
    for (const key of keys) assert.ok(moveKeysFor(cls).includes(key), cls + ' ' + key);
  }
});

function recovering(cls = 'sniper') {
  const state = createLiveMatch([cls, 'rogue'], 10000);
  const f = state.fighters[0], start = state.start + 10000;
  f.cast = { start, end: start + 1000, key: 'X' };
  const next = { key: 'T', from: 'X', start, at: f.cast.end };
  return { f, next, at: f.cast.end };
}

test('a manual follow-up can be selected near recovery but never sent early', () => {
  const { f, next, at } = recovering();
  assert.equal(canFollow(f, 'T', at - FOLLOW_WINDOW - 1), false);
  assert.equal(canFollow(f, 'T', at - FOLLOW_WINDOW), true);
  assert.equal(canFollow(f, 'T', at), false);
  assert.equal(canFollow(f, 'G', at - 1), false);
  assert.equal(canLiveCast(f, 'G', at - 1), true);
  assert.equal(canLiveCast(f, 'T', at - 1), false);
  assert.equal(followState(f, next, at - 1), 'wait');
  assert.equal(followState(f, next, at), 'send');
  f.last = 'X';
  f.cast = null;
  assert.equal(followState(f, next, at + 50), 'send');
  assert.equal(followState(f, next, at + 400), 'drop');
});

test('passives, cooldowns, low SP, interruption and knockout stop a follow-up', () => {
  const { f, next, at } = recovering('delivery_rider');
  assert.equal(canFollow(f, 'B', at - 100), false);
  assert.equal(canFollow(f, 'X', at - 100), false);
  f.cd.T = at + 1;
  assert.equal(canFollow(f, 'T', at - 100), false);
  assert.equal(followState(f, next, at), 'drop');
  f.cd.T = 0;
  f.sp = 0;
  assert.equal(canFollow(f, 'T', at - 100), false);
  assert.equal(followState(f, next, at), 'drop');
  f.sp = 100;
  f.cast.key = 'G';
  assert.equal(followState(f, next, at - 20), 'drop');
  f.cast.key = 'X';
  f.hp = 0;
  assert.equal(followState(f, next, at), 'drop');
});
