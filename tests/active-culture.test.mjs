import test from 'node:test';
import assert from 'node:assert/strict';
import { start } from '../src/ui/active/culture.js';

// Pin the shuffle and the choices instead of relying on the text of a prompt.
function play(skill, choices, data = {}) {
  let model, choose, result;
  start({
    skill, mode: 'assisted', level: 1, data, game: {},
    pick: xs => xs[0], shuffle: xs => [...xs],
    now: () => 0, after() {},
    show(view, handler) { model = view; choose = handler; },
    remember(update) { Object.assign(data, update); },
    finish(score, summary, record) {
      assert.equal(result, undefined);
      result = { score, summary, record, data };
    },
  });
  for (const i of choices) {
    assert.equal(result, undefined);
    assert.ok(model.options[i] && !model.options[i].disabled, model.title);
    choose(i);
  }
  assert.ok(result, model.title);
  return result;
}

test('tail adjustments are free, and wing design persists', () => {
  const { score, data } = play('wau', [2, 3, 1, 5, 0, 3, 1, 4]);
  assert.equal(score, 1);
  assert.deepEqual(data, { wing: 2, trim: 1 });
});

test('songbirds remember the closing pair independently of the score', () => {
  const { score, data } = play('songbirds', [0, 0, 1, 0, 1, 2]);
  assert.equal(score, 1);
  assert.equal(data.flourish, '12');
  assert.equal(play('songbirds', [0, 1, 2, 0, 0, 0], data).score, 1);
});

test('a retake can fix composition, exposure and zoom', () => {
  const { score, data } = play('photography', [5, 1, 1, 1, 1, 2, 4, 5, 0]);
  assert.equal(score, 1);
  assert.equal(data.print, '006002');
});

test('two batik baths can leave uncoloured, single and blended regions', () => {
  const { score, data } = play('textile_arts', [0, 0, 2, 4, 0, 1, 4, 0]);
  assert.equal(score, 1);
  assert.equal(data.cloth, '00123');
});

test('self-paced buskers can earn a full score without sound or a clock', () => {
  assert.equal(play('music', [0, 0, 1, 2, 0, 1]).score, 1);
});

test('a double flag jump can substitute for two single flags', () => {
  assert.equal(play('agility', [0, 3, 1, 1]).score, 1);
});

test('the moon thief can bank the first act or risk an encore', () => {
  assert.equal(play('thieving', [0, 1, 0]).score, .75);
  const { score, data } = play('thieving', [0, 1, 1, 0, 1, 1, 2]);
  assert.equal(score, 1);
  assert.equal(data.applause, 1);
});
