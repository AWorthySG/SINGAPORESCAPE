import { test } from 'node:test';
import assert from 'node:assert/strict';

import { PreviewArea } from '../src/preview-25d/area.js';

test('the Kampong Glam preview can complete its journal and store and return loot', () => {
  const dialogs = [];
  const game = new PreviewArea((type, data) => { if (type === 'dialog') dialogs.push(data); });
  let time = 0;

  function play(kind) {
    game.approach(kind);
    // More than enough frames to cross the plaza and finish one interaction.
    for (let i = 0; i < 500 && (game.target || game.step || game.path.length || game.action); i++) {
      game.update(16, time += 16);
    }
  }

  play('guide');
  play('fight');
  play('gather');
  play('bank');

  assert.deepEqual(dialogs, ['guide', 'bank']);
  assert.deepEqual([...game.done], ['guide', 'fight', 'gather']);
  const loot = { coins: 3, logs: 1, feathers: 2 };
  assert.deepEqual(game.inventory, loot);
  game.transfer(true);
  assert.equal(game.done.size, 4);
  assert.deepEqual(game.bank, loot);
  assert.deepEqual(game.inventory, { coins: 0, logs: 0, feathers: 0 });
  game.transfer(false);
  assert.deepEqual(game.inventory, loot);
});
