import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const scope = 'https://game.invalid/island/';
const source = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const shell = source.match(/const CACHE = '([^']+)'/)[1];
const entry = 'js/main-X5LSJXLN.js', css = 'styles/site-12345678.css';
const release = [entry, css, 'workers/routes-X5LSJXLN.js'];
const version = 'a'.repeat(64);
const address = file => new URL(file.url || file, scope).href;
function worker(connection = {}) {
  const hooks = {}, storage = new Map(), batches = [], media = [], requests = [];
  const get = name => {
    if (!storage.has(name)) storage.set(name, new Map());
    return storage.get(name);
  };
  const registration = { scope, navigationPreload: { enable: () => { registration.preloading = true; } } };
  const api = {
    batches, media, requests, registration,
    seed: (file, value, name = shell) => get(name).set(address(file), value),
    read: (file, name = shell) => get(name).get(address(file)),
    network: () => { throw new Error('offline'); },
    lifecycle: event => new Promise(resolve => hooks[event]({ waitUntil: resolve })),
    serve(file, options = {}, preloadResponse) {
      let reply;
      const pending = [];
      const request = { url: address(file), method: 'GET', ...options };
      hooks.fetch({ request, preloadResponse, respondWith(p) { reply = p; }, waitUntil(p) { pending.push(p); } });
      return reply?.then(async r => { await Promise.all(pending); return r; });
    },
  };
  runInNewContext(source.replace(/const CORE = \[[\s\S]*?\];/, 'const CORE = ' +
    JSON.stringify(['index.html', 'manifest.webmanifest', ...release, 'assets/logo.svg', 'assets/maps/sample.webp']) + ';')
    .replace('const RELEASE_FILES = [];', 'const RELEASE_FILES = ' + JSON.stringify(release) + ';')
    .replace('__AWA_CONTENT_PACK_VERSION__', version), {
    URL, Response, Request: class extends Request { constructor(file, opts) { super(address(file), opts); } },
    self: {
      registration, navigator: { connection }, location: new URL(scope),
      addEventListener(type, fn) { hooks[type] = fn; },
      skipWaiting() { api.ready = true; }, clients: { claim() {} },
    },
    caches: {
      keys: async () => [...storage.keys()],
      match: async (file, { cacheName }) => api.read(file, cacheName),
      open: async name => ({
        match: async file => api.read(file, name),
        addAll: async files => {
          if (api.interrupted) throw new Error('Missing script');
          batches.push(Array.from(files, file => address(file).slice(scope.length)));
        },
        add: async file => media.push(address(file)),
        put: async (file, value) => api.seed(file, value, name),
        keys: async () => Array.from(get(name).keys(), url => ({ url })),
        delete: async file => get(name).delete(address(file)),
      }),
    },
    fetch: async req => { requests.push(req.url); return api.network(req); },
  });
  return api;
}

const response = (policy = '') => ({
  status: 200, type: 'basic', headers: new Headers({ 'Cache-Control': policy }), clone() { return this; },
});

test('updates retain exact immutable files and keep the previous CSS across a style-only release', async () => {
  const app = worker({ saveData: true });
  const oldCss = 'styles/site-00000000.css';
  app.seed('.awa-bundles', Response.json({ current: [entry, oldCss], previous: [] }));
  app.seed(oldCss, response());
  app.seed(entry, response());
  await app.lifecycle('install');
  assert.deepEqual(app.batches, [['index.html', 'manifest.webmanifest', css, release[2]]]);
  assert.equal(app.ready, true);
  assert.deepEqual(app.media, []);
  await app.lifecycle('activate');
  assert.equal(app.registration.preloading, true);
  assert.ok(app.read(oldCss));
});

test('shortcuts reuse navigation preload and fall back only to the installed login after an interrupted update', async () => {
  const app = worker(), nav = { mode: 'navigate' }, old = response(), latest = response();
  app.seed('index.html', old);
  app.interrupted = true;
  await assert.rejects(app.lifecycle('install'), /Missing script/);
  assert.ok(!app.ready);
  for (const page of ['', 'index.html', '?open=map', '?open=arena&invite=example']) {
    assert.equal(await app.serve(page, nav, Promise.resolve(latest)), latest);
    if (page !== 'index.html') assert.equal(app.read(page), undefined);
  }
  assert.deepEqual(app.requests, []);
  assert.equal(await app.serve('?open=skills', nav), old);
  assert.equal(await app.serve('', nav, Promise.resolve({ status: 503 })), old);
});

test('media installation reuses verified pack files and suppresses speculative transfers over 2G', async () => {
  const app = worker(), cacheName = 'awa-content-pack-body-%2Fisland%2F-' + version + '-stage';
  app.seed('.a-worthy-content-pack-installed.json', Response.json({ cacheName, version }), 'awa-content-pack-index');
  app.seed('assets/logo.svg', response(), cacheName);
  await app.lifecycle('install');
  assert.deepEqual(app.media, [address('assets/maps/sample.webp')]);
  const slow = worker({ effectiveType: '2g' });
  await slow.lifecycle('install');
  slow.seed('assets/logo.svg', response());
  await slow.serve('assets/logo.svg');
  assert.deepEqual(slow.media, []);
  assert.deepEqual(slow.requests, []);
});

test('concurrent downloads share one cache write and a fresh sprite needs no immediate revalidation', async () => {
  const app = worker(), file = 'assets/icons/item-test.webp?v=2';
  app.network = async () => response();
  const [a, b] = await Promise.all([app.serve(file), app.serve(file)]);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  await app.serve(file);
  assert.deepEqual(app.requests, [address(file)]);
});

test('private, ranged and account requests never populate the public caches', async () => {
  const app = worker();
  for (const file of ['api/auth', 'api/save?meta=1', 'assets/foo.png?token=example']) {
    assert.equal(app.serve(file), undefined);
  }
  assert.equal(app.serve(entry, { headers: new Headers({ Range: 'bytes=0-12' }) }), undefined);
  assert.equal(app.serve(entry, { headers: new Headers({ Authorization: 'test' }) }), undefined);
  assert.equal(app.serve(entry, { cache: 'no-store' }), undefined);
  for (const policy of ['private', 'no-store']) {
    app.network = () => response(policy);
    assert.equal((await app.serve(entry)).status, 200);
    assert.equal(app.read(entry), undefined);
  }
});
