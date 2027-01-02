import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { buildPhone, phoneBundle } from '../tools/iphone.mjs';

const base = 'https://adventure-3d.a-worthy.com/iphone/';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const read = name => readFileSync(new URL('../mobile/iphone/' + name, import.meta.url), 'utf8');

function fixture(t) {
  const path = mkdtempSync(join(tmpdir(), 'aw-iphone-'));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  function put(name, data) {
    mkdirSync(dirname(join(path, name)), { recursive: true });
    writeFileSync(join(path, name), data);
  }
  put('index.html', '<html><head></head><body>Island</body></html>');
  put('gallery-3d/index.html', '<head></head>');
  put('preview-3d/index.html', '<head></head>');
  put('workers/map.js', 'self.onmessage = () => {};');
  for (const name of ['app/apple-touch-icon.png', 'app/icon-192.png', 'app/icon-512.png',
    'title/kampong-evening.webp', 'title/kampong-guide.webp', 'fonts/nunito-latin-wght-normal.woff2']) {
    put('assets/' + name, name);
  }
  const dir = join(path, 'iphone');
  return { path, put, dir, json: name => JSON.parse(readFileSync(join(dir, name))) };
}

test('one-tap online launch and a separate, explicitly downloaded Solo game', t => {
  for (const solo of [true, false]) {
    const f = fixture(t);
    buildPhone(f.path, solo, () => {});
    const manifest = f.json('app.webmanifest');
    assert.equal(manifest.display, 'standalone');
    assert.equal(manifest.orientation, 'any');
    assert.equal(manifest.scope, solo ? './' : '../');
    assert.equal(manifest.start_url, manifest.scope);
    assert.equal(manifest.id, new URL(manifest.start_url, base + 'app.webmanifest').pathname);
    for (const icon of manifest.icons) assert.ok(existsSync(join(f.dir, icon.src)));
    assert.equal(existsSync(join(f.dir, 'worker.js')), solo);
    assert.equal(existsSync(join(f.dir, 'parts')), solo);
    const html = readFileSync(join(f.dir, 'index.html'), 'utf8');
    assert.equal(html.includes('download.js'), solo);
    assert.match(html, /apple-mobile-web-app-capable/);
    assert.doesNotMatch(html, /@@\w+@@/);
  }
});

test('phone download indexes large scripts across verified blocks and contains only game resources', t => {
  const f = fixture(t);
  const large = Buffer.alloc(2 * 1024 * 1024, 42);
  f.put('js/huge.js', large);
  f.put('api/account.js', 'private server');
  f.put('assets/.env', 'unrelated');
  f.put('iphone/parts/old.bin', 'old version');
  const release = phoneBundle(f.path, f.dir);
  const path = 'files-' + release.version + '.json';
  assert.equal(digest(readFileSync(join(f.dir, path))), release.version);
  const index = f.json(path);
  assert.ok(index.files['preview-3d/index.html'] && index.files['gallery-3d/index.html']);
  assert.ok(index.files['workers/map.js']);
  assert.ok(!index.files['api/account.js'] && !index.files['assets/.env'] && !index.files['iphone/parts/old.bin']);
  const blocks = index.parts.map(([hash, size]) => {
    const data = readFileSync(join(f.dir, 'parts', hash + '.bin'));
    assert.equal(data.length, size);
    assert.equal(digest(data), hash);
    return data;
  });
  const [part, offset, size] = index.files['js/huge.js'];
  assert.ok(blocks[part].length < size);
  assert.deepEqual(Buffer.concat(blocks.slice(part)).subarray(offset, offset + size), large);
});

function phoneContext(f) {
  const records = new Map(), fetched = [];
  const cache = {
    match: async url => records.get(url)?.clone(),
    put: async (url, value) => { records.set(url, value); },
    delete: async url => records.delete(url),
    keys: async () => Array.from(records.keys(), url => ({ url }))
  };
  const context = {
    self: { location: { href: base } }, navigator: {}, crypto: webcrypto, URL, TextDecoder,
    Response, AbortController, DOMException, setTimeout, clearTimeout,
    fetch: async url => {
      assert.ok(url.startsWith(base));
      fetched.push(url);
      return new Response(readFileSync(join(f.dir, url.slice(base.length))));
    }
  };
  runInNewContext(read('storage.js'), context);
  return { phone: context.self.AWPhone, cache, records, fetched };
}

test('a paused update retains the previous install, resumes and reuses verified art', async t => {
  const f = fixture(t);
  const { phone, cache, records, fetched } = phoneContext(f);
  const first = phoneBundle(f.path, f.dir);
  const old = await phone.install(cache, first, new AbortController(), () => {});
  const art = phone.partURL(old.index.parts[old.index.files['assets/app/icon-192.png'][0]][0]);
  f.put('js/new.js', 'const boss = 42;');
  const next = phoneBundle(f.path, f.dir);
  const stop = new AbortController();
  await assert.rejects(phone.install(cache, next, stop, () => stop.abort()));
  assert.equal((await phone.installed(cache)).version, first.version);
  fetched.length = 0;
  await phone.install(cache, next, new AbortController(), () => {});
  assert.ok(!fetched.includes(art));
  assert.equal((await phone.installed(cache)).version, next.version);
  records.set(art, new Response('damaged'));
  await phone.install(cache, next, new AbortController(), () => {});
  assert.ok(fetched.includes(art));
  records.delete(art);
  assert.equal(await phone.installed(cache), null);
});

test('the scoped worker serves local pages and byte ranges while leaving network and account URLs alone', async t => {
  const f = fixture(t);
  f.put('assets/music/sample.mp3', 'abcdefghij');
  const { phone, cache } = phoneContext(f);
  const data = phoneBundle(f.path, f.dir);
  await phone.install(cache, data, new AbortController(), () => {});
  const handlers = {};
  const self = { AWPhone: phone, addEventListener(type, fn) { handlers[type] = fn; } };
  runInNewContext(read('worker.js'), {
    self, importScripts() {}, Blob, Response, URL,
    caches: { open: async name => { assert.equal(name, phone.storeName); return cache; } }
  });
  function fetchLocal(url, range) {
    let result;
    const headers = range ? { Range: range } : {};
    handlers.fetch({ request: new Request(url, { headers }), respondWith: job => { result = job; } });
    return result;
  }
  const app = base + 'play/' + data.version + '/';
  const html = await fetchLocal(app);
  assert.match(await html.text(), /aw-offline-solo/);
  const music = app + 'assets/music/sample.mp3';
  const chunk = await fetchLocal(music, 'bytes=3-6');
  assert.equal(chunk.status, 206);
  assert.equal(chunk.headers.get('Content-Range'), 'bytes 3-6/10');
  assert.equal(await chunk.text(), 'defg');
  assert.equal((await fetchLocal(music, 'bytes=30-')).status, 416);
  assert.equal((await fetchLocal(app + 'api/account')).status, 404);
  assert.equal(fetchLocal(base + 'release.json'), undefined);
  assert.equal(fetchLocal('https://adventure.a-worthy.com/api/account'), undefined);
});

