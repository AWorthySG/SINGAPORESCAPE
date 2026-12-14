import test from 'node:test';
import assert from 'node:assert/strict';
import { start } from '../src/ui/active/food.js';

function play(skill, path, data = {}, mode = 'active') {
  let step, click, result;
  start({
    skill, mode, data,
    pick: choices => choices[0],
    shuffle: choices => choices.slice(),
    rand: () => .1,
    icon: () => '',
    remember: patch => Object.assign(data, patch),
    show(screen, onPick) {
      assert.equal(result, undefined);
      step = screen;
      click = onPick;
    },
    finish(score, summary, record) {
      assert.equal(result, undefined);
      assert.ok(score >= 0 && score <= 1 && summary && record);
      result = { score, summary, record, data };
    },
  });
  for (const index of path) {
    assert.equal(result, undefined);
    const option = step.options[index];
    assert.ok(option && !option.disabled, step.title + ' · invalid action ' + index);
    click(index);
  }
  assert.ok(result, skill + ' should have ended');
  return result;
}

test('both woks must hit target without scorching', () => {
  assert.equal(play('cooking', [0, 1, 2, 2, 2, 0]).score, 1);
  assert.ok(play('cooking', [0, 0, 2, 2, 2, 0]).score < 1);
});

test('repeat customers unlock helpers and additional hawker stalls', () => {
  const data = {};
  assert.equal(play('hawkering', [0, 0, 4, 1, 5, 2], data).score, 1);
  assert.equal(data.regulars, 3);
  assert.equal(play('hawkering', [0, 0, 0, 1, 5, 2], data).score, 1);
  assert.equal(data.regulars, 6);
  assert.equal(play('hawkering', [1, 1, 0, 4, 1, 5, 2], data).record, 'Marina Bay rush');
});

test('kopi counter only counts complete correct orders', () => {
  const data = {};
  assert.equal(play('kopi_brewing', [0, 0, 0, 0, 0], data).score, 1);
  assert.equal(play('kopi_brewing', [0, 0, 0, 1, 1], data).score, .6);
  assert.equal(data.kopiOrders, 1);
});

test('lapis needs a matching mould, layers and steam level', () => {
  assert.equal(play('kueh_making', [0, 0, 1, 0, 1, 0, 1, 1, 1, 0, 2]).score, 1);
  assert.equal(play('kueh_making', [0, 0, 1, 0, 1, 1, 0, 0, 2], {}, 'assisted').score, 1);
});

test('tea blends can be corrected with undo and discoveries persist', () => {
  const brew = play('tea_blending', [0, 5, 1, 2, 2, 4, 0]);
  assert.equal(brew.data.teaBook, 1);
  assert.equal(brew.score, 1);
  const second = play('tea_blending', [0, 1, 3, 3, 0], brew.data);
  assert.equal(second.data.teaBook, 3);
  assert.equal(second.score, 1);
});

test('infusion chains can recover from one mistake or fail at three', () => {
  const good = play('herblore', [0, 3, 0, 1, 2, 0]);
  assert.equal(good.data.elixirs, 1);
  assert.equal(good.score, 1);
  const trial = play('herblore', [1, 0, 1, 2, 0]);
  assert.equal(trial.data.elixirs, 1);
  assert.ok(trial.score < 1);
  const failed = play('herblore', [1, 1, 2]);
  assert.equal(failed.data.elixirs, undefined);
  assert.equal(failed.score, 0);
});

test('a successful camp shift earns one campsite mark', () => {
  const data = {};
  assert.equal(play('firemaking', [1, 2, 2, 2, 2, 2, 2], data).score, 1);
  assert.equal(data.hearths, 2);
  assert.equal(play('firemaking', [0, 0, 0, 0, 0], data, 'assisted').score, 0);
  assert.equal(data.hearths, 2);
});
