import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import local from '../desktop/standalone/local.cjs';
import { writeDownloads } from '../desktop/publish.mjs';

const { SOLO, START, ONLINE, pageMode, soloAsset, serveSolo, serveStart } = local;
const root = fileURLToPath(new URL('../desktop/standalone/', import.meta.url));

test('only the packaged world and known game pages participate in navigation', () => {
  assert.equal(pageMode(ONLINE + '/?view=3d'), 'online');
  assert.equal(pageMode(SOLO + '/gallery-3d/?open=local'), 'solo');
  assert.equal(pageMode(SOLO + '/preview-3d/index.html'), 'solo');
  assert.equal(pageMode('https://adventure-3d.a-worthy.com/'), 'solo');
  for (const url of [ONLINE + '.example.org/', ONLINE + '/api/player', START + '/home.html',
    'file:///game.html', 'javascript:noop', 'https://other@adventure.a-worthy.com/']) {
    assert.equal(pageMode(url), null);
  }
});

test('offline requests are confined to the local world, including encoded Windows paths', async () => {
  assert.equal(soloAsset(SOLO + '/?view=2d'), join(root, 'solo', 'index.html'));
  assert.equal(soloAsset(SOLO + '/gallery-3d/'), join(root, 'solo', 'gallery-3d', 'index.html'));
  assert.equal(soloAsset(SOLO + '/assets/icons/my%20icon.webp'), join(root, 'solo', 'assets/icons/my icon.webp'));
  for (const url of [SOLO + '/%2e%2e%2fmain.cjs', SOLO + '/assets/..%5c..%5cpackage.json',
    SOLO + '/C%3A/test', SOLO + '/.env', SOLO + '/hello%00', SOLO + '/%FF', ONLINE + '/', START + '/home.js']) {
    assert.equal(soloAsset(url), null);
  }
  assert.equal((await serveSolo(new Request(ONLINE + '/'))).status, 403);
  assert.equal((await serveSolo(new Request(SOLO + '/', { method: 'POST' }))).status, 405);
  const redirect = await serveSolo(new Request(SOLO + '/gallery-3d?open=local'));
  assert.equal(redirect.headers.get('location'), SOLO + '/gallery-3d/?open=local');
});

test('the start screen cannot read privileged modules or other origins', async () => {
  for (const url of [START + '/main.cjs', START + '/preload.cjs', START + '/package.json', ONLINE + '/home.js']) {
    assert.equal((await serveStart(new Request(url))).status, 403);
  }
  const page = await serveStart(new Request(START + '/home.html'));
  const html = await page.text();
  assert.match(html, /data-mode="online"/);
  assert.match(html, /data-mode="solo"/);
  const range = await serveStart(new Request(START + '/home.js', { headers: { range: 'bytes=0-3' } }));
  assert.equal(range.status, 206);
  assert.equal(await range.text(), readFileSync(join(root, 'home.js'), 'utf8').slice(0, 4));
});

test('desktop download parts rebuild both products exactly and reuse game bytes', t => {
  const work = mkdtempSync(join(tmpdir(), 'aw-desktop-'));
  t.after(() => rmSync(work, { force: true, recursive: true }));
  const site = join(work, 'downloads');
  const archive = join(work, 'app.asar');
  const common = Buffer.alloc(2 * 1024 * 1024, 19);
  const sha = bytes => createHash('sha256').update(bytes).digest('hex');
  writeFileSync(archive, common);
  const products = {};
  for (const [key, file] of [['mac', 'mac.zip'], ['windows', 'setup.exe']]) {
    const bytes = Buffer.concat([Buffer.from(file), common, Buffer.from(key)]);
    products[key] = { file, sha256: sha(bytes) };
    writeFileSync(join(work, file), bytes);
    writeFileSync(join(work, file + '.sha256'), sha(bytes));
  }
  writeDownloads(work, site, products, '1.0.0', archive);
  const manifest = JSON.parse(readFileSync(join(site, 'release.json')));
  for (const product of Object.values(manifest.products)) {
    const parts = product.parts.map(({ hash, size }) => {
      const bytes = readFileSync(join(site, 'parts', hash + '.part'));
      assert.equal(bytes.length, size);
      assert.equal(sha(bytes), hash);
      return bytes;
    });
    assert.equal(sha(Buffer.concat(parts)), product.sha256);
  }
  assert.deepEqual(products.mac.parts.slice(1, -1), products.windows.parts.slice(1, -1));
});
