// The published site is bundled by tools/build-site.mjs (the source stays plain
// modules). These check the build's output, and that the source keeps to what
// bundling allows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import { buildSite, esbuildAvailable, writeContentPack } from '../tools/build-site.mjs';

const ROOT = new URL('..', import.meta.url).pathname;

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? sourceFiles(path) : path.endsWith('.js') ? [path] : [];
  });
}

test('the source builds no URLs from its own module path (the bundle moves it)', () => {
  // import.meta.url points at the bundle on the published site, not at src/.
  // Page-relative URLs (document.baseURI, or plain 'assets/...') work in both.
  const uses = sourceFiles(join(ROOT, 'src')).flatMap((file) => readFileSync(file, 'utf8').split('\n')
    .filter((line) => line.includes('import.meta') && !line.trim().startsWith('//'))
    .map((line) => `${file.slice(ROOT.length)}: ${line.trim()}`));
  // The one allowed use: icons.js falls back to it only where there is no page (tests).
  assert.deepEqual(uses.filter((u) => !u.startsWith('src/render/icons.js: : new URL(\'../../assets/icons/\', import.meta.url)')), []);
});

test('content pack parts preserve file order, bytes and version across part boundaries', () => {
  const out = mkdtempSync(join(tmpdir(), 'content-pack-'));
  try {
    mkdirSync(join(out, 'assets/icons'), { recursive: true });
    const fixture = [
      ['a.webp', [0, 255]], ['b.webp', [2, 3]], ['c.png', [4]],
      ['d.png', [5, 6, 7, 8, 9]], ['e.svg', [10, 11]],
    ];
    const legacy = createHash('sha256');
    const files = fixture.map(([name, data]) => {
      const url = `assets/icons/${name}`;
      const body = Buffer.from(data);
      writeFileSync(join(out, url), body);
      legacy.update(`${url}\0${body.length}\0`).update(body);
      return { url, bytes: body.length, hash: createHash('sha256').update(body).digest('hex') };
    });
    const version = legacy.digest('hex');
    // Four bytes exercise an exact fit, an oversized file and a final partial part.
    assert.equal(writeContentPack(out, 4), version);
    const read = (name) => JSON.parse(readFileSync(join(out, name), 'utf8'));
    assert.deepEqual(read('content-pack.json'), { version, bytes: 12, coreBytes: 0, worldBytes: 0, fileCount: 5 });
    const manifest = read('content-pack-files.json');
    assert.deepEqual(manifest.files, files);
    assert.equal(manifest.version, version);
    assert.equal(manifest.bytes, 12);
    assert.deepEqual(manifest.parts.map((p) => p.count), [2, 1, 1, 1]);
    let offset = 0;
    for (const { hash, count } of manifest.parts) {
      assert.match(hash, /^[a-f0-9]{64}$/);
      const body = readFileSync(join(out, 'assets/content-pack', `${hash}.bin`));
      assert.equal(createHash('sha256').update(body).digest('hex'), hash);
      assert.deepEqual(body, Buffer.from(fixture.slice(offset, offset + count).flatMap(([, data]) => data)));
      offset += count;
    }
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('the site build makes one entry bundle and leaves no src/ modules in the page', { skip: !esbuildAvailable() && 'esbuild is not cached (the deploy workflow runs the build)' }, () => {
  const out = mkdtempSync(join(tmpdir(), 'site-'));
  try {
    const built = buildSite({ out, assets: false, log: () => {} });
    assert.equal(existsSync(join(out, 'assets/content-pack')), false);
    assert.equal(existsSync(join(out, 'content-pack-files.json')), false);
    const html = readFileSync(join(out, 'index.html'), 'utf8');
    const modules = [...html.matchAll(/<script type="module" src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(modules, [built.entry]);
    assert.match(built.entry, /^js\/main-[A-Z0-9]+\.js$/);
    assert.ok(existsSync(join(out, built.entry)) && existsSync(join(out, built.entry + '.map')));
    assert.doesNotMatch(html, /src="src\/|'src\/[\w/.-]+\.js'|href="src\//, 'no source modules are loaded or preloaded');
    for (const chunk of built.eager) assert.ok(html.includes(`<link rel="modulepreload" href="${chunk}" />`));
    assert.ok(html.includes("const islandFile = '';"), 'a build without the island file preloads nothing');
    // Lazy modules stay lazy: shared chunks, not one per source module. Each
    // window or system loaded with import() (there are a few dozen now) adds
    // the chunks esbuild splits out for it, so compare with the source count.
    const sources = readdirSync(new URL('../src/', import.meta.url), { recursive: true }).filter((f) => f.endsWith('.js')).length;
    assert.ok(built.scripts.length < sources / 6, `${built.scripts.length} script files for ${sources} source modules`);
    const sheets = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(sheets, [built.css]);
    assert.match(built.css, /^styles\/site-[0-9a-f]{8}\.css$/);
    assert.ok(built.sheets.length > 1 && readFileSync(join(out, built.css), 'utf8').includes('#splash-enter'));
    const sw = readFileSync(join(out, 'sw.js'), 'utf8');
    assert.ok(sw.includes(`'${built.entry}'`) && sw.includes(`'${built.css}'`));
    assert.doesNotMatch(sw.match(/const CORE = \[[\s\S]*?\];/)[0], /src\/|styles\/(?!site-)/);
    assert.ok(existsSync(join(out, 'manifest.webmanifest')));
    const previewDir = join(out, 'preview-25d');
    const preview = readFileSync(join(previewDir, 'index.html'), 'utf8');
    const previewEntry = preview.match(/<script type="module" src="(preview-[a-f0-9]{8}\.js)">/);
    assert.ok(previewEntry && existsSync(join(previewDir, previewEntry[1])));
    assert.ok(existsSync(join(previewDir, 'preview.css')));
    assert.doesNotMatch(html + sw, /preview-25d\//, 'the main game does not load the preview');
    const district = join(out, 'preview-3d');
    const market = readFileSync(join(district, 'index.html'), 'utf8');
    const bundle = market.match(/<script type="module" src="(preview-[a-f0-9]{8}\.js)">/);
    assert.ok(bundle && existsSync(join(district, bundle[1])));
    for (const name of ['markers.css', 'preview.css', 'opening.webp']) assert.ok(existsSync(join(district, name)));
    assert.doesNotMatch(html + sw, /preview-3d\//, 'the 3D scene loads only when requested');
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('the island preload asks for the prepared file just as the game fetches it, so it comes down once', async () => {
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  const block = html.match(/<!-- island preload[^\n]*\n\s*<script>([\s\S]*?)<\/script>/);
  assert.ok(block, 'index.html has the island preload');
  assert.ok(html.indexOf(block[0]) > html.lastIndexOf('<link rel="stylesheet"'), 'after the stylesheets, so the title paints first');
  // Run the page's script as the build fills it in.
  const path = 'assets/island-0123456789abcdef.json';
  const links = (file, { saveData = false, subtle = {} } = {}) => {
    const added = [];
    const document = { createElement: () => ({}), head: { appendChild: (l) => added.push({ ...l }) } };
    const source = block[1].replace("const islandFile = '';", `const islandFile = ${JSON.stringify(file)};`);
    vm.runInNewContext(source, { document, navigator: { connection: { saveData } }, window: { crypto: { subtle } } });
    return added;
  };
  assert.deepEqual(links(''), [], 'from source there is no file to ask for');
  assert.deepEqual(links(path), [{ rel: 'preload', as: 'fetch', crossOrigin: 'anonymous', href: path }]);
  assert.deepEqual(links(path, { saveData: true }), [], 'not under Save-Data, like the fetch');
  assert.deepEqual(links(path, { subtle: null }), [], 'nor where the file could not be checked');
  // The fetch it stands in for: a fetch() (destination '', mode 'cors') with
  // same-origin credentials, which is what crossorigin="anonymous" asks for.
  const calls = [];
  const realFetch = globalThis.fetch;
  globalThis.__AWA_ISLAND__ = { path, digest: '0'.repeat(64) };
  globalThis.fetch = (url, options) => { calls.push([url, options]); return Promise.reject(new Error('offline')); };
  try {
    const { warmIsland } = await import('../src/data/launchIsland.js?preload-match');
    warmIsland();
    assert.equal(calls.length, 1);
    const [url, options] = calls[0];
    assert.equal(url, path);
    assert.equal(options.credentials, 'same-origin');
    assert.equal(options.mode ?? 'cors', 'cors');
  } finally {
    globalThis.fetch = realFetch;
    delete globalThis.__AWA_ISLAND__;
  }
});
