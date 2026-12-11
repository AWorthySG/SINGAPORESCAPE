// The published site is bundled by tools/build-site.mjs (the source stays plain
// modules). These check the build's output, and that the source keeps to what
// bundling allows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildSite, esbuildAvailable } from '../tools/build-site.mjs';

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

test('the site build makes one entry bundle and leaves no src/ modules in the page', { skip: !esbuildAvailable() && 'esbuild is not cached (the deploy workflow runs the build)' }, () => {
  const out = mkdtempSync(join(tmpdir(), 'site-'));
  try {
    const built = buildSite({ out, assets: false, log: () => {} });
    const html = readFileSync(join(out, 'index.html'), 'utf8');
    const modules = [...html.matchAll(/<script type="module" src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(modules, [built.entry]);
    assert.match(built.entry, /^js\/main-[A-Z0-9]+\.js$/);
    assert.ok(existsSync(join(out, built.entry)) && existsSync(join(out, built.entry + '.map')));
    assert.doesNotMatch(html, /src="src\/|'src\/[\w/.-]+\.js'|href="src\//, 'no source modules are loaded or preloaded');
    for (const chunk of built.eager) assert.ok(html.includes(`<link rel="modulepreload" href="${chunk}" />`));
    // Lazy modules stay lazy: a handful of files, not one per source module.
    assert.ok(built.scripts.length < 20, `${built.scripts.length} script files`);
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
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
