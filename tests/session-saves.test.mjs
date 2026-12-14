import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { SAVE_KEY } from '../src/config.js';
import { ACCOUNT_OWNER_KEY, SYNC_KEY } from '../src/game/accountsave.js';
import { CloudSync, ACCOUNT_KEY, KEEPALIVE_MAX } from '../src/game/cloud.js';
import { autosave, saveAwayCheckpoint, saveGame, suppressSaves } from '../src/game/save.js';

function session(t) {
  const previous = globalThis.localStorage;
  const data = new Map([
    [ACCOUNT_OWNER_KEY, 'mei'],
    [ACCOUNT_KEY, JSON.stringify({ username: 'mei', token: 'test' })],
    [SYNC_KEY, JSON.stringify({ user: 'mei', rev: 5, savedAt: 1 })],
  ]);
  globalThis.localStorage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, text) => data.set(key, text),
    removeItem: key => data.delete(key),
  };
  t.after(() => { globalThis.localStorage = previous; suppressSaves(false); });
  const game = new Game({ wildTrees: false });
  Object.assign(game, { jobClass: 'rogue', pendingStyleChoice: false, autoBattle: true,
    backgroundEnabled: true, awayEnabled: false, ownsDeviceSave: () => true });
  const requests = [];
  const sync = new CloudSync({ api: { async call(path, args) {
    requests.push(JSON.parse(args.body));
    return { ok: true, data: { rev: 6, parked: 'session' } };
  } } });
  return { game, sync, requests, data };
}

test('foreground catch-up defers timer saves only, allowing immediate pause and finish checkpoints', t => {
  const { game, data } = session(t);
  game.backgroundProgress = true;
  game.replayingOnReturn = true;
  autosave(game, true);
  const initial = data.get(SAVE_KEY);
  assert.ok(initial);
  game.playMs += 30000;
  autosave(game, false);
  assert.equal(data.get(SAVE_KEY), initial);
  assert.equal(saveGame(game), true);
  const finished = data.get(SAVE_KEY);
  assert.notEqual(finished, initial);
  game.replayingOnReturn = false;
  game.playMs += 30000;
  autosave(game, false);
  assert.notEqual(data.get(SAVE_KEY), finished);
});

test('a full handoff sends only the stored checkpoint even after live state changes', async t => {
  const { game, sync, data, requests } = session(t);
  const local = saveAwayCheckpoint(game);
  assert.equal(local.hasWork, true);
  assert.equal(game.awayEnabled, false);
  assert.equal(local.raw, data.get(SAVE_KEY));
  const expected = JSON.parse(local.raw);
  game.player.name = 'Changed';
  game.skills.xp.mining += 400;
  suppressSaves();
  assert.equal(await sync.park(local, true), true);
  assert.deepEqual(requests, [{ action: 'park', baseRev: 5, automatic: true, save: expected }]);
  assert.equal(sync.last.savedAt, expected.savedAt);
});

test('large transfers only send the delta against the matching account revision', async t => {
  const { game, sync, requests } = session(t);
  game.uiMemory = { text: 'x'.repeat(KEEPALIVE_MAX) };
  const local = saveAwayCheckpoint(game);
  const old = JSON.parse(local.raw);
  old.playMs++;
  old.legacy = 1;
  sync._baseline = { account: sync.account, rev: 5, raw: JSON.stringify(old) };
  assert.equal(await sync.park(local, true), true);
  assert.deepEqual(requests[0].delta, { fields: { playMs: Math.floor(game.playMs) }, removed: ['legacy'] });
});

test('a replacement during cloud upload invalidates a pending handoff even with identical savedAt', async t => {
  const { game, sync, requests, data } = session(t);
  const local = saveAwayCheckpoint(game);
  const replacement = JSON.parse(local.raw);
  replacement.playMs++;
  data.set(SAVE_KEY, JSON.stringify(replacement));
  assert.equal(await sync.park(local, true), false);
  assert.equal(requests.length, 0);
  assert.equal(sync.last.rev, 5);
});
