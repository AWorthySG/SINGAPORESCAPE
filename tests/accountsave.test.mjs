import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAVE_KEY } from '../src/config.js';
import { ACCOUNT_OWNER_KEY, SYNC_KEY, ownsAccountSave, selectAccountSave } from '../src/game/accountsave.js';

function device(t) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const data = new Map();
  const store = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
  return store;
}

const alice = JSON.stringify({ user: 'alice', rev: 4, savedAt: 1000 });
const bob = JSON.stringify({ user: 'bob', rev: 9, savedAt: 2000 });

test('only the first login claims a guest save, and a repeat login keeps the latest local progress', (t) => {
  const s = device(t);
  s.setItem(SAVE_KEY, 'guest');
  assert.equal(ownsAccountSave('alice'), false);
  selectAccountSave('Alice');
  assert.equal(s.getItem(SAVE_KEY), 'guest');
  assert.equal(ownsAccountSave('alice'), true);
  s.setItem(SAVE_KEY, 'new local progress');
  selectAccountSave('alice');
  assert.equal(s.getItem(SAVE_KEY), 'new local progress');
  selectAccountSave('bob');
  assert.equal(ownsAccountSave('alice'), false);
  assert.equal(ownsAccountSave('bob'), true);
  assert.equal(s.getItem(SAVE_KEY), null);
  selectAccountSave('alice');
  assert.equal(s.getItem(SAVE_KEY), 'new local progress');
});

test('legacy sync identifies the previous owner and each account keeps its own save and revision', (t) => {
  const s = device(t);
  s.setItem(SAVE_KEY, 'old device save');
  s.setItem(SYNC_KEY, alice);
  selectAccountSave('bob');
  assert.equal(s.getItem(SAVE_KEY), null);
  assert.equal(s.getItem(SYNC_KEY), null);
  s.setItem(SAVE_KEY, 'second save');
  s.setItem(SYNC_KEY, bob);
  selectAccountSave('alice');
  assert.equal(s.getItem(SAVE_KEY), 'old device save');
  assert.equal(s.getItem(SYNC_KEY), alice);
  s.removeItem(SAVE_KEY);
  selectAccountSave('bob');
  assert.equal(s.getItem(SAVE_KEY), 'second save');
  assert.equal(s.getItem(SYNC_KEY), bob);
  selectAccountSave('alice');
  assert.equal(s.getItem(SAVE_KEY), null, 'a deleted character stays deleted');
  assert.equal(s.getItem(SYNC_KEY), alice);
});

test('blocked storage or an unknown previous owner cannot silently hand a character to someone else', (t) => {
  const s = device(t);
  s.setItem(SAVE_KEY, 'guest');
  const write = s.setItem;
  s.setItem = () => {};
  assert.throws(() => selectAccountSave('bob'), /storage/);
  assert.equal(ownsAccountSave('bob'), false);
  write(SYNC_KEY, '{bad');
  assert.throws(() => selectAccountSave('bob'), /save/);
  assert.equal(s.getItem(SAVE_KEY), 'guest');
  s.getItem = () => { throw new Error('blocked'); };
  assert.throws(() => selectAccountSave('bob'), /storage/);
  assert.equal(ownsAccountSave('bob'), false);
});

test('quota failures at every step of a switch preserve both saves and sync records', (t) => {
  const s = device(t);
  selectAccountSave('alice');
  s.setItem(SAVE_KEY, 'first');
  s.setItem(SYNC_KEY, alice);
  selectAccountSave('bob');
  s.setItem(SAVE_KEY, 'second');
  s.setItem(SYNC_KEY, bob);
  // Archive, block writes by either tab, restore sync and character, commit.
  const write = s.setItem;
  for (let failAt = 1; failAt <= 5; failAt++) {
    let n = 0;
    s.setItem = (key, value) => {
      if (++n === failAt) throw new Error('quota');
      write(key, value);
    };
    assert.throws(() => selectAccountSave('alice'), /free space/);
    assert.equal(ownsAccountSave('bob'), true);
    assert.equal(s.getItem(SAVE_KEY), 'second');
    assert.equal(s.getItem(SYNC_KEY), bob);
  }
  s.setItem = write;
  selectAccountSave('alice');
  assert.equal(s.getItem(SAVE_KEY), 'first');
  assert.equal(s.getItem(SYNC_KEY), alice);
});

test('a switch interrupted before commit blocks both tabs until a safe recovery', (t) => {
  const s = device(t);
  selectAccountSave('alice');
  s.setItem(SAVE_KEY, 'first');
  selectAccountSave('bob');
  s.setItem(SAVE_KEY, 'second');
  const write = s.setItem;
  let blocked = false;
  s.setItem = (key, value) => {
    if (key === ACCOUNT_OWNER_KEY && value === 'alice') blocked = true;
    if (blocked) throw new Error('storage blocked');
    write(key, value);
  };
  assert.throws(() => selectAccountSave('alice'), /storage/);
  assert.equal(ownsAccountSave('alice'), false);
  assert.equal(ownsAccountSave('bob'), false);
  s.setItem = write;
  selectAccountSave('bob');
  assert.equal(s.getItem(SAVE_KEY), 'second');
  selectAccountSave('alice');
  assert.equal(s.getItem(SAVE_KEY), 'first');
});
