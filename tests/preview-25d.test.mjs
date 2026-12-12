import { test } from 'node:test';
import assert from 'node:assert/strict';

import { PreviewArea } from '../src/preview-25d/area.js';
import { PreviewSession } from '../src/preview-25d/session.js';

test('the preview checks the stored identity with the account API on entry and resume', async () => {
  let account = { username: 'maya', token: 'example' };
  const calls = [];
  let redirects = 0;
  const session = new PreviewSession({
    read: () => JSON.stringify(account),
    request: async (path, options) => {
      calls.push({ path, options });
      return { ok: true, json: async () => ({ username: 'maya' }) };
    },
    leave: () => redirects++,
  });
  assert.equal(session.ready, false);
  assert.equal(await session.verify(), true);
  const { path, options } = calls[0];
  assert.equal(path, '../api/auth');
  assert.equal(options.method, 'POST');
  assert.equal(options.cache, 'no-store');
  assert.equal(options.headers.Authorization, 'Bearer example');
  assert.deepEqual(JSON.parse(options.body), { action: 'me' });
  session.pause();
  assert.equal(session.ready, false);
  assert.equal(await session.verify(), true);
  assert.equal(calls.length, 2);
  account = null;
  assert.equal(await session.verify(), false);
  assert.equal(redirects, 1);
  assert.equal(calls.length, 2);
});

test('the preview cannot start offline or with a rejected or mismatched login', async () => {
  for (const request of [
    async () => { throw new Error('offline'); },
    async () => ({ ok: false, status: 401 }),
    async () => ({ ok: true, json: async () => ({ username: 'someone_else' }) }),
  ]) {
    let redirects = 0;
    const session = new PreviewSession({
      read: () => JSON.stringify({ username: 'maya', token: 'example' }),
      request, leave: () => redirects++,
    });
    assert.equal(await session.verify(), false);
    assert.equal(session.ready, false);
    assert.equal(redirects, 1);
  }
});

test('a late login response cannot resume a paused preview', async () => {
  let respond;
  const session = new PreviewSession({
    read: () => JSON.stringify({ username: 'maya', token: 'example' }),
    request: () => new Promise((resolve) => { respond = resolve; }),
    leave: () => assert.fail('a pause should cancel the request without navigating'),
  });
  const pending = session.verify();
  session.pause();
  respond({ ok: true, json: async () => ({ username: 'maya' }) });
  assert.equal(await pending, false);
  assert.equal(session.ready, false);
});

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
