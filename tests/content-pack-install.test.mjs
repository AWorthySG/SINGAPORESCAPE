import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { contentPackStatus, installContentPack } from '../src/contentpack.js';

const scope = 'https://game.invalid/SINGAPORESCAPE/';
const manifestURL = scope + 'content-pack-files.json';
const href = (request) => request.url || String(request);

function release(firstByte = 0, logo = 'assets/logo.svg') {
  const media = [
    ['assets/audio/step.ogg', 'audio/ogg', [firstByte, 255, 13]],
    ['assets/fonts/game.woff2', 'font/woff2', [1, 2]],
    ['assets/icons/a.webp', 'image/webp', [3, 0, 4, 5]],
    [logo, 'image/svg+xml', [6]],
  ].map(([url, type, data]) => ({ url, type, body: Buffer.from(data) }));
  const files = media.map(({ url, body }) => ({ url, bytes: body.length }));
  const bytes = files.reduce((n, file) => n + file.bytes, 0);
  const digest = createHash('sha256');
  for (const { url, body } of media) digest.update(`${url}\0${body.length}\0`).update(body);
  const version = digest.digest('hex');
  const query = '?__awa_content_pack=' + version;
  const downloads = new Map();
  const parts = [media.slice(0, 2), media.slice(2)].map((group) => {
    const body = Buffer.concat(group.map((m) => m.body));
    const hash = createHash('sha256').update(body).digest('hex');
    downloads.set(scope + 'assets/content-pack/' + hash + '.bin' + query, { body, type: 'application/octet-stream' });
    return { hash, count: group.length };
  });
  return { manifest: { version, bytes, files, parts }, media, downloads, query };
}

function browser(t) {
  const site = { pack: release(), requests: [], stores: new Map() };
  const { stores, requests } = site;
  const globals = {
    document: { baseURI: scope + 'index.html' }, navigator: { serviceWorker: {} }, isSecureContext: true,
    caches: {
      has: async (name) => stores.has(name),
      delete: async (name) => stores.delete(name),
      keys: async () => [...stores.keys()],
      match: async (key, { cacheName }) => stores.get(cacheName)?.get(href(key))?.clone(),
      async open(name) {
        if (!stores.has(name)) stores.set(name, new Map());
        const entries = stores.get(name);
        return {
          put: async (key, response) => entries.set(href(key), response.clone()),
          delete: async (key) => entries.delete(href(key)),
          keys: async () => [...entries.keys()].map((url) => ({ url })),
        };
      },
    },
    async fetch(request, { signal } = {}) {
      signal?.throwIfAborted();
      const url = href(request);
      requests.push(url);
      if (url === manifestURL) return Response.json(site.pack.manifest);
      const file = site.pack.downloads.get(url);
      if (!file) throw new Error('Unexpected download ' + url);
      return new Response(file.body, { headers: { 'Content-Type': file.type } });
    },
  };
  for (const [key, value] of Object.entries(globals)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (old) Object.defineProperty(globalThis, key, old);
      else delete globalThis[key];
    });
  }
  return site;
}

async function checkInstalled(site, pack) {
  const { version, bytes } = pack.manifest;
  assert.deepEqual(await contentPackStatus(), { supported: true, installed: true, version, bytes });
  const index = site.stores.get('awa-content-pack-index');
  const record = await index.get(scope + '.a-worthy-content-pack-installed.json').clone().json();
  assert.equal(site.stores.size, 2, 'only the index and the installed pack remain');
  const cache = site.stores.get(record.cacheName);
  assert.equal(cache.size, pack.media.length);
  for (const { url, type, body } of pack.media) {
    const response = cache.get(scope + url);
    assert.ok(response, url + ' cached without the install query');
    assert.equal(response.headers.get('Content-Type').split(';')[0], type);
    assert.deepEqual(Buffer.from(await response.clone().arrayBuffer()), body);
  }
}

test('two pack downloads populate four canonical media URLs and report file and byte totals', async (t) => {
  const site = browser(t), { pack, requests } = site, progress = [];
  const status = await installContentPack({ onProgress: (p) => progress.push(p) });
  assert.deepEqual(requests.slice().sort(), [manifestURL, ...pack.downloads.keys()].sort());
  await checkInstalled(site, pack);
  // A release without a core split reports no core bytes, and a first install reuses nothing.
  const totals = { files: pack.media.length, bytes: pack.manifest.bytes, coreDone: 0, coreBytes: 0, reusedBytes: 0 };
  assert.deepEqual(progress[0], { ...totals, filesDone: 0, bytesDone: 0 });
  assert.deepEqual(progress.at(-1), { ...totals, filesDone: totals.files, bytesDone: totals.bytes });
  assert.ok(progress.some((p) => p.filesDone > 0 && p.filesDone < totals.files));
  requests.length = 0;
  assert.deepEqual(await installContentPack(), status);
  assert.deepEqual(requests, [manifestURL], 'a matching install needs no media requests');
});

test('a legacy manifest still downloads individual files', async (t) => {
  const site = browser(t), { pack } = site;
  delete pack.manifest.parts;
  pack.downloads = new Map(pack.media.map((m) => [scope + m.url + pack.query, m]));
  await installContentPack();
  assert.deepEqual(site.requests.sort(), [manifestURL, ...pack.downloads.keys()].sort());
  await checkInstalled(site, pack);
});

test('a new release reuses verified media and asks the browser for its matching worker', async (t) => {
  const site = browser(t);
  const original = site.pack;
  await installContentPack();
  const installed = site.stores.get('awa-content-pack-index');
  const record = installed.get(scope + '.a-worthy-content-pack-installed.json');
  const previous = await record.clone().json();
  const updates = [];
  navigator.serviceWorker.getRegistration = async () => ({ update: () => updates.push('worker') });
  site.pack = release(10);
  site.requests.length = 0;
  const versions = [], expectedVersion = site.pack.manifest.version;
  const result = await installContentPack({ expectedVersion, automatic: true, onProgress: () => {
    versions.push(installed.get(scope + '.a-worthy-content-pack-installed.json') === record && site.stores.has(previous.cacheName));
  } });
  assert.equal(result.version, expectedVersion);
  assert.notEqual(expectedVersion, original.manifest.version);
  assert.ok(versions.length && versions.every(Boolean), 'the old pack remains live throughout staging');
  assert.deepEqual(site.requests, [manifestURL, [...site.pack.downloads.keys()][0]]);
  assert.deepEqual(updates, ['worker']);
  await checkInstalled(site, site.pack);
  site.requests.length = 0;
  await installContentPack({ expectedVersion });
  assert.deepEqual(site.requests, [], 'a tab arriving after installation skips even the manifest');
});

test('renamed or damaged local media falls back to network even at the same byte length', async (t) => {
  const site = browser(t);
  await installContentPack();
  const cache = [...site.stores].find(([key]) => key.startsWith('awa-content-pack-body-'))[1];
  cache.set(scope + 'assets/icons/a.webp', new Response(new Uint8Array([1, 2, 3, 4])));
  site.requests.length = 0;
  site.pack = release(11);
  await installContentPack();
  assert.deepEqual(site.requests, [manifestURL, ...site.pack.downloads.keys()]);
  await checkInstalled(site, site.pack);
  site.requests.length = 0;
  site.pack = release(11, 'assets/replacement.svg');
  await installContentPack();
  assert.deepEqual(site.requests, [manifestURL, [...site.pack.downloads.keys()][1]]);
  await checkInstalled(site, site.pack);
});

test('a changed release between offer and manifest leaves installed media intact', async (t) => {
  const site = browser(t), previous = site.pack;
  await installContentPack();
  site.pack = release(2);
  site.requests.length = 0;
  await assert.rejects(installContentPack({ expectedVersion: release(1).manifest.version }), { name: 'VersionError' });
  assert.deepEqual(site.requests, [manifestURL]);
  await checkInstalled(site, previous);
});

test('a locked tab resumes completed parts and refetches a half-written part', async (t) => {
  const site = browser(t), { pack } = site;
  navigator.locks = { request: (_name, _options, install) => install() };
  const stage = `awa-content-pack-body-${encodeURIComponent(new URL(scope).pathname)}-${pack.manifest.version}-stage`;
  const cache = await caches.open(stage);
  for (const { url, body, type } of pack.media.slice(0, 3)) {
    await cache.put(scope + url, new Response(body, { headers: { 'Content-Type': type } }));
  }
  const progress = [];
  await installContentPack({ automatic: true, onProgress: (p) => progress.push(p) });
  assert.deepEqual(site.requests, [manifestURL, [...pack.downloads.keys()][1]]);
  assert.equal(progress.at(-1).bytesDone, pack.manifest.bytes);
  await checkInstalled(site, pack);
});

test('automatic downloads stop before fetching media if storage is too low', async (t) => {
  const site = browser(t);
  navigator.storage = { estimate: async () => ({ quota: 1000, usage: 999 }) };
  await assert.rejects(installContentPack({ automatic: true }), { name: 'QuotaExceededError' });
  assert.deepEqual(site.requests, [manifestURL]);
  assert.equal(site.stores.size, 0);
});

test('bad part lists and same-size corruption leave the installed pack intact', async (t) => {
  const site = browser(t), original = site.pack;
  await installContentPack();
  for (const invalid of [{ count: 0 }, { count: 1 }, { count: 3 }, { hash: '../invalid' }]) {
    site.pack = release(1);
    Object.assign(site.pack.manifest.parts[0], invalid);
    site.requests.length = 0;
    await assert.rejects(installContentPack());
    assert.deepEqual(site.requests, [manifestURL], 'validate all parts before fetching any');
    await checkInstalled(site, original);
  }
  site.pack = release(2);
  const [url, part] = site.pack.downloads.entries().next().value;
  part.body[0] ^= 1;
  await assert.rejects(installContentPack());
  assert.ok(site.requests.includes(url));
  await checkInstalled(site, original);
});

test('cancelling an update after caching starts preserves the previous version', async (t) => {
  const site = browser(t), original = site.pack;
  await installContentPack();
  site.pack = release(3);
  const controller = new AbortController();
  await assert.rejects(installContentPack({
    signal: controller.signal,
    onProgress: ({ filesDone }) => { if (filesDone > 0) controller.abort(); },
  }), { name: 'AbortError' });
  await checkInstalled(site, original);
});

test('a light device holds its automatic install while the player fights, then finishes', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const site = browser(t);
  let fighting = true, checks = 0;
  const quiet = () => { checks++; return !fighting; };
  let done = false;
  const install = installContentPack({ automatic: true, game: {}, quiet }).then((status) => { done = true; return status; });
  for (let i = 0; i < 10; i++) {
    await new Promise(setImmediate);
    t.mock.timers.tick(1000);
  }
  assert.deepEqual(site.requests, [], 'nothing is fetched during the fight');
  assert.ok(checks >= 5 && !done);
  fighting = false;
  // The install's own reads and writes are real promises, so a loaded runner
  // can need many more turns than a laptop. Waiting on an unfinished install
  // with the clock mocked would leave nothing to wake it.
  for (let i = 0; i < 5000 && !done; i++) {
    await new Promise(setImmediate);
    t.mock.timers.tick(1000);
  }
  assert.ok(done, 'the install finishes once the fight is over');
  await install;
  await checkInstalled(site, site.pack);
  // Without a quiet test (a computer), an automatic install never waits on a fight.
  checks = 0;
  fighting = true;
  site.pack = release(9);
  done = false;
  const desktop = installContentPack({ automatic: true, game: {} }).then(() => { done = true; });
  for (let i = 0; i < 5000 && !done; i++) {
    await new Promise(setImmediate);
    t.mock.timers.tick(100);
  }
  assert.ok(done, 'the desktop install finishes');
  await desktop;
  assert.equal(checks, 0);
});
