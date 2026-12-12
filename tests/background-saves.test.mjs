import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAVE_KEY } from '../src/config.js';
import { Game } from '../src/game/game.js';
import { beginBackgroundSaves, importSaveCode, saveGame, savesAreSuppressed,
  storedSaveCode, suppressSaves, watchForImports } from '../src/game/save.js';

function paused(t) {
  const values = new Map();
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  const game = new Game({ wildTrees: false });
  assert.equal(saveGame(game), true);
  const replaced = t.mock.fn();
  const end = beginBackgroundSaves(replaced);
  t.after(() => { end(); suppressSaves(false); });
  return { game, replaced, end };
}

test('background saves follow our own writes and yield to a different save with the same timestamp', (t) => {
  const { game, replaced, end } = paused(t);
  game.playMs += 600;
  assert.equal(saveGame(game), true);
  assert.equal(end.isCurrent(), true);
  const other = JSON.parse(localStorage.getItem(SAVE_KEY));
  other.playMs++;
  const raw = JSON.stringify(other);
  localStorage.setItem(SAVE_KEY, raw);
  assert.equal(saveGame(game), null);
  assert.equal(end.isCurrent(), false);
  assert.equal(end(), false);
  assert.equal(saveGame(game), null);
  assert.equal(localStorage.getItem(SAVE_KEY), raw);
  assert.equal(replaced.mock.callCount(), 1);
});

test('a deletion while asleep is caught on wake even without an autosave', (t) => {
  const { game, replaced, end } = paused(t);
  localStorage.removeItem(SAVE_KEY);
  assert.equal(end(), false);
  assert.equal(saveGame(game), null);
  assert.equal(localStorage.getItem(SAVE_KEY), null);
  assert.equal(replaced.mock.callCount(), 1);
});

test('a failed write keeps the last successful checkpoint and release restores ordinary saves', (t) => {
  const { game, replaced, end } = paused(t);
  const write = localStorage.setItem;
  localStorage.setItem = () => { throw new Error('full'); };
  game.playMs += 600;
  assert.equal(saveGame(game), false);
  localStorage.setItem = write;
  assert.equal(end.isCurrent(), true);
  assert.equal(saveGame(game), true);
  assert.equal(end(), true);
  localStorage.removeItem(SAVE_KEY);
  assert.equal(saveGame(game), true);
  assert.equal(replaced.mock.callCount(), 0);
});

test('unavailable storage does not masquerade as a replacement', (t) => {
  const { game, replaced, end } = paused(t);
  localStorage.getItem = () => { throw new Error('blocked'); };
  assert.equal(saveGame(game), false);
  assert.equal(end(), true);
  assert.equal(savesAreSuppressed(), false);
  assert.equal(replaced.mock.callCount(), 0);
});

test('a local import keeps saving paused without a second replacement prompt', (t) => {
  const { game, replaced, end } = paused(t);
  assert.ok(importSaveCode(storedSaveCode()).ok);
  assert.equal(end(), false);
  assert.equal(saveGame(game), null);
  assert.equal(replaced.mock.callCount(), 0);
});

test('a delayed import event cannot notify twice after the pre-batch check', (t) => {
  const { replaced, end } = paused(t);
  let notify;
  globalThis.window = { addEventListener: (_, listener) => { notify = listener; } };
  t.after(() => { delete globalThis.window; });
  watchForImports(replaced);
  const raw = JSON.stringify({ importedAt: 123 });
  localStorage.setItem(SAVE_KEY, raw);
  assert.equal(end.isCurrent(), false);
  notify({ key: SAVE_KEY, newValue: raw });
  assert.equal(replaced.mock.callCount(), 1);
});
