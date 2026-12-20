import test from 'node:test';
import assert from 'node:assert/strict';
import { appLaunch, isInstalled } from '../src/pwa.js';
import { duelFragment, duelLink, playerSeats, readInvitation } from '../src/arena/liveInvite.js';

const root = 'https://adventure.a-worthy.com/';
const code = 'ABCD29YZ';

test('share only a room fragment, with no account data or commands', () => {
  assert.equal(duelLink(code), root + '#duel=' + code);
  assert.equal(readInvitation(duelLink(code)), code);
  assert.equal(readInvitation(' abcd-29yz '), code);
  for (const value of ['ABC1DEF2', 'abcdefgh!', 'ABCDEFIJ', 'ABCDO9YZ', 'ABC23456&join', '']) {
    assert.equal(duelLink(value), '');
    assert.equal(duelFragment('#duel=' + value), '');
    assert.equal(readInvitation(value), '');
  }
  for (const prefix of ['https://example.org/', root + 'api/', root + '?login=name', 'javascript:']) {
    assert.equal(readInvitation(prefix + '#duel=' + code), '');
  }
});

test('a launch opens the lobby for review and cleans only the game intent', () => {
  assert.deepEqual(appLaunch(duelLink(code), root), { view: 'arena', code, cleanURL: root });
  assert.deepEqual(appLaunch(root + '?open=arena&x=2', root), { view: 'arena', code: '', cleanURL: root + '?x=2' });
  assert.deepEqual(appLaunch(root + '#arena', root), { view: 'arena', code: '', cleanURL: root });
  assert.equal(appLaunch(root + '#duel=ABCD29YZ&auto=1', root), undefined);
  assert.equal(appLaunch(root + 'api/#duel=' + code, root), undefined);
  assert.equal(appLaunch('https://example.org/#duel=' + code, root), undefined);
  for (const view of ['skills', 'map', 'away']) {
    assert.equal(appLaunch(root + '?open=' + view, root).view, view);
  }
  const sub = root + 'game/';
  assert.equal(appLaunch(sub + 'index.html#duel=' + code, sub).code, code);
  assert.equal(appLaunch(duelLink(code), sub), undefined);
});

test('the lobby reports occupied seats across private teams and older duel rooms', () => {
  assert.deepEqual(playerSeats({ size: 4, joined: 3, seat: 2 }), { size: 4, joined: 3, seat: 2 });
  assert.deepEqual(playerSeats({ format: 'ffa4', joined: 18 }), { size: 4, joined: 4, seat: 0 });
  assert.deepEqual(playerSeats({}), { size: 2, joined: 1, seat: 0 });
});

test('native clients omit browser installation offers', t => {
  const old = ['window', 'navigator'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]);
  t.after(() => {
    for (const [key, descriptor] of old) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  });
  const nav = {};
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: nav });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {} });
  for (const os of ['Android', 'iOS']) {
    nav.userAgent = 'Mobile AWorthyApp/1 ' + os;
    assert.equal(isInstalled(), true);
  }
  nav.userAgent = 'Mobile Safari';
  assert.ok(!isInstalled());
});
