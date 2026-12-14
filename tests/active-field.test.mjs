import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start } from '../src/ui/active/field.js';

// The game can be played through the numbered controls alone. With this
// deck order we can trace the same route without a canvas, timers or input.
function play(skill, mode = 'active') {
  let screen, select, result;
  start({
    skill, mode, rand: () => .5, pick: a => a[0], shuffle: a => a.slice(), icon: id => id,
    show(view, choose) {
      assert.match(view.scene, /<svg/);
      assert.ok(view.options.length >= 1 && view.options.length <= 9);
      screen = view;
      select = choose;
    },
    finish(score, summary, record) {
      assert.equal(result, undefined);
      assert.ok(score >= 0 && score <= 1);
      assert.ok(summary && record);
      result = { score, summary, record };
    },
  });
  return {
    press(...choices) {
      for (const choice of choices) {
        assert.equal(result, undefined, 'no controls after finishing');
        assert.ok(screen.options[choice] && !screen.options[choice].disabled);
        select(choice);
      }
      return result;
    },
    get screen() { return screen; },
  };
}

test('quarry paths cannot skip a lane and a reachable best vein always scores full marks', () => {
  const game = play('mining');
  game.press(2);
  assert.equal(game.screen.options[0].disabled, true);
  assert.equal(game.press(2, 2, 2, 2, 2).score, 1);
  assert.ok(play('mining', 'assisted').press(0, 0, 0, 0).score < 1);
});

test('woodcutting protects a nest, removes one ring at a time and rewards reaching heartwood', () => {
  const game = play('woodcutting');
  assert.equal(game.screen.options[0].disabled, true);
  game.press(1, 2, 2, 2);
  assert.equal(game.screen.options[2].disabled, true);
  assert.equal(game.press(3, 3).score, 1);
});

test('botanical lookalikes and false trails cost points without ending the round', () => {
  assert.equal(play('foraging').press(0, 3, 6).score, 1);
  const leaves = play('foraging', 'assisted');
  leaves.press(1);
  assert.equal(leaves.screen.options[1].disabled, true);
  assert.ok(leaves.press(0, 3).score < 1);
  assert.equal(play('hunter').press(0, 0, 0, 0, 0).score, 1);
  assert.ok(play('hunter').press(0, 2, 0, 0, 0, 0).score < 1);
});

test('excavation scores careful digging and the shortest restoration separately', () => {
  assert.equal(play('archaeology').press(0, 1, 0, 1, 0, 1, 1, 2, 2, 2, 0).score, 1);
  assert.ok(play('archaeology').press(0, 1, 1, 1, 0, 1, 1, 2, 2, 2, 0).score < 1);
});

test('the salvage tray can be repacked before donating', () => {
  const game = play('freeganism');
  assert.equal(game.screen.options.at(-1).disabled, true);
  game.press(0, 2, 4);
  assert.ok(game.screen.options[1].disabled);
  game.press(4);
  assert.equal(game.screen.options[1].disabled, false);
  assert.equal(game.press(1, 6).score, 1);
  assert.ok(play('freeganism').press(0, 2, 4, 6).score < 1);
});
