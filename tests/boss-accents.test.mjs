import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawBossAccents } from '../src/render/bossAccents.js';
import { CREATURE_RIGS } from '../src/render/creatureRigs.js';

test('the bun and the water jet stay visible in front of the face during a strike', () => {
  const { merlion, chilli_crab } = CREATURE_RIGS;
  assert.ok(chilli_crab.order.indexOf('limb2') > chilli_crab.order.indexOf('head'));
  assert.ok(merlion.order.indexOf('limb') > merlion.order.indexOf('head'));
  const { head, limb } = merlion.parts;
  assert.deepEqual(head.piv, limb.piv);
  for (const pose of [{}, { attackK: .4 }, { castK: .14 }, { windAge: 450 }]) {
    assert.equal(head.swing(720, pose), limb.swing(720, pose), 'water starts at the moving mouth');
  }
});

test('steam, water droplets and glints stay out of low graphics, pets and danger signals', () => {
  for (const id of ['chilli_crab', 'merlion', 'eternal_wyrm']) {
    for (const skip of ['low', 'trim', 'calm', 'still', 'pet', 'windup', 'hurt']) {
      // Without an early return, drawing or even looking up a joint would fail.
      drawBossAccents(null, id, { [skip]: 1 }, 550);
    }
  }
});
