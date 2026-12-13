import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contentPackSettings } from '../src/ui/settingsui.js';
import { initPwa } from '../src/pwa.js';

function element() {
  const children = new Map();
  return {
    on: {}, classList: { toggle() {} }, contains: () => false, setAttribute() {},
    addEventListener(name, fn) { this.on[name] = fn; },
    querySelector(selector) {
      if (!children.has(selector)) children.set(selector, element());
      return children.get(selector);
    },
    querySelectorAll() { return ['primary', 'cancel', 'remove'].map((key) => this.querySelector(key)); },
  };
}

function browser(t, version = null) {
  const settings = new Map(), downloads = [];
  const globals = {
    window: element(), document: { ...element(), createElement: element, readyState: 'loading' },
    location: { protocol: 'https:' }, navigator: { onLine: true, connection: element(), serviceWorker: {} },
    localStorage: { getItem: (key) => settings.get(key), setItem: (key, value) => settings.set(key, value) },
  };
  for (const [key, value] of Object.entries(globals)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (old) Object.defineProperty(globalThis, key, old);
      else delete globalThis[key];
    });
  }
  const status = () => ({ supported: true, installed: !!version, version, bytes: version ? 42 : 0 });
  const api = {
    contentPackStatus: status,
    contentPackOffer: () => ({ version: 'current', bytes: 42 }),
    installContentPack({ automatic, expectedVersion }) {
      downloads.push(automatic);
      version = expectedVersion;
      return status();
    },
    removeContentPack() { version = null; return status(); },
  };
  const open = () => contentPackSettings(() => api);
  return { api, downloads, open, widget: open() };
}

test('registration waits for page load and a failed registration disables automatic downloads', async (t) => {
  browser(t);
  let calls = 0;
  navigator.serviceWorker.register = async () => { calls++; };
  const ready = initPwa();
  assert.equal(calls, 0);
  await window.on.load();
  assert.equal(await ready, true);
  assert.equal(calls, 1);
  document.readyState = 'complete';
  navigator.serviceWorker.register = async () => { throw new Error('blocked'); };
  assert.equal(await initPwa(), false);
});

test('entry shares the Settings check, updates once and skips a current installation', async (t) => {
  const { widget, open, downloads } = browser(t, 'old');
  const checking = widget.refresh();
  await widget.startAutoDownload();
  await checking;
  await widget.startAutoDownload();
  await open().startAutoDownload();
  assert.deepEqual(downloads, [true]);
  assert.equal(widget.querySelector('remove').hidden, false);
});

test('the first install waits for connectivity and removal opts out until re-enabled', async (t) => {
  const { widget, open, downloads } = browser(t);
  navigator.onLine = false;
  await widget.startAutoDownload();
  assert.deepEqual(downloads, []);
  navigator.onLine = true;
  await window.on.online();
  assert.deepEqual(downloads, [true]);
  await widget.querySelector('remove').on.click();
  const next = open();
  await next.startAutoDownload();
  assert.deepEqual(downloads, [true]);
  const auto = next.querySelector('input');
  assert.equal(auto.checked, false);
  auto.checked = true;
  await auto.on.change();
  assert.deepEqual(downloads, [true, true]);
});

test('Data Saver leaves the manual download available', async (t) => {
  const { widget, downloads } = browser(t);
  navigator.connection.saveData = true;
  await widget.startAutoDownload();
  await widget.refresh();
  assert.deepEqual(downloads, []);
  assert.match(widget.querySelector('.set-pack-status').textContent, /Data Saver/);
  await widget.querySelector('primary').on.click();
  assert.deepEqual(downloads, [false]);
});

test('long sessions coalesce return events and only install when the offer changes', async (t) => {
  const { widget, downloads, api } = browser(t, 'current');
  let now = 1_000_000, version = 'current', checks = 0;
  t.mock.method(Date, 'now', () => now);
  api.contentPackOffer = () => { checks++; return { version, bytes: 42 }; };
  await widget.startAutoDownload();
  await window.on.focus();
  await document.on.visibilitychange();
  assert.equal(checks, 1);
  version = 'next';
  now += 30 * 60_000;
  document.hidden = true;
  await widget.startAutoDownload();
  await window.on.online();
  assert.equal(checks, 1);
  document.hidden = false;
  await Promise.all([document.on.visibilitychange(), window.on.focus(), window.on.online()]);
  assert.equal(checks, 2);
  assert.deepEqual(downloads, [true]);
  now += 30 * 60_000;
  await widget.startAutoDownload();
  assert.equal(checks, 3);
  assert.deepEqual(downloads, [true], 'a current pack needs no install');
});

test('Data Saver and another tab’s opt-out apply to future and pending checks', async (t) => {
  const { widget, downloads, api } = browser(t);
  navigator.connection.saveData = true;
  await widget.startAutoDownload();
  await window.on.focus();
  assert.deepEqual(downloads, []);
  const offer = Promise.withResolvers();
  api.contentPackOffer = () => offer.promise;
  navigator.connection.saveData = false;
  const pending = navigator.connection.on.change();
  window.on.storage({ key: 'singaporescape:content-pack-auto', newValue: '0' });
  offer.resolve({ version: 'next', bytes: 42 });
  await pending;
  await widget.startAutoDownload();
  assert.equal(widget.querySelector('input').checked, false);
  assert.deepEqual(downloads, []);
});

test('a background download can be cancelled in Settings and stays off on re-entry', async (t) => {
  const { widget, api, open } = browser(t);
  const started = Promise.withResolvers();
  api.installContentPack = ({ signal, onProgress }) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason));
    onProgress({ bytesDone: 21, bytes: 42 });
    started.resolve();
  });
  const done = widget.startAutoDownload();
  await started.promise;
  assert.equal(widget.querySelector('progress').value, 21);
  const cancel = widget.querySelector('cancel');
  assert.equal(cancel.hidden, false);
  cancel.on.click();
  await done;
  assert.equal(open().querySelector('input').checked, false);
  assert.match(widget.querySelector('.set-pack-status').textContent, /cancelled/);
});

test('an unavailable offer or unsupported browser never starts a download', async (t) => {
  const { open, api, downloads } = browser(t);
  api.contentPackOffer = () => { throw new Error('unavailable'); };
  await open().startAutoDownload();
  api.contentPackStatus = () => ({ supported: false });
  await open().startAutoDownload();
  assert.deepEqual(downloads, []);
});
