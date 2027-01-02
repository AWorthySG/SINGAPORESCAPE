// Builds the publishable site in _site/: the one place the game is bundled.
//
//   node tools/build-site.mjs              build _site/ (downloads esbuild once via npx)
//   node tools/build-site.mjs --out dir    build somewhere else
//   node tools/build-site.mjs --static-3d --out dir    browser saves, static files only
//   node tools/build-site.mjs --online --out dir       shared account site for static hosting
//   node tools/build-site.mjs --no-assets  leave assets/ out (quick checks, tests)
//
// The source stays plain ES modules: `npm start`, the tests and editing all use
// src/ as it is. Only the published copy is bundled, because the live site
// otherwise asks for ~450 separate modules (and ~30 stylesheets), which costs a
// phone several seconds of requests before the title screen can start. Here:
//  - src/main.js and everything it imports become one minified entry file in
//    js/ (plus a few chunks for the modules main.js loads later with import(),
//    and the shared code between them), named by content hash so they can be
//    cached for good; external source maps sit beside them.
//  - the stylesheets index.html links are joined, in order, into one minified
//    styles/site-<hash>.css (in styles/, so their ../assets/ urls still work).
//  - index.html's module script, modulepreload block and stylesheet links, and
//    the service worker's precache list, are pointed at those files, and its
//    island preload names the prepared island file (prepare-island.mjs).
//
// Every publish path must run this same script (deploy.yml, vercel.json and any
// pages-release branch): see AGENTS.md, "Run, test, deploy".
//
// esbuild is a build-time tool only, pinned below and fetched by npx; nothing
// from it reaches players except the bundle it writes. Set ESBUILD_BIN to use
// an esbuild binary you already have.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPhone } from './iphone.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const ESBUILD_VERSION = '0.28.2';
const PRELOAD_START = '<!-- modulepreload: the whole static import graph (node tools/modulepreload.mjs) -->';
const PRELOAD_END = '<!-- /modulepreload -->';
const ENTRY_TAG = '<script type="module" src="src/main.js"></script>';
const STYLE_LINK = /^[ \t]*<link rel="stylesheet" href="(styles\/[\w.-]+\.css)" \/>\r?\n/gm;
// index.html's island preload (see src/data/launchIsland.js), which asks for nothing until it names a file.
const ISLAND_FILE = "const islandFile = '';";
const PACK_VERSION_MARKER = '__AWA_CONTENT_PACK_VERSION__';
const PACK_DIRS = new Set([
  'audio', 'awakenings', 'creatures', 'cursor', 'fonts', 'fx', 'icons', 'maps', 'music',
  'overseas', 'places', 'postcards', 'sounds', 'story', 'title', 'trails', 'ui', 'world',
]);
const PACK_ROOT_ART = new Set(['education-gold-nib.webp', 'logo.svg', 'logo-mark.svg', 'mascot-login.webp']);
const PACK_MEDIA = /\.(?:webp|png|svg|woff2|ogg|mp3|wav|m4a)$/;
// Keep the first playable set small. Music, long-tail item art and individual
// destinations can arrive while the player is already travelling.
const PACK_CORE = /^assets\/(?:fonts\/|cursor\/|icons\/(?:icon|ui|tab)-|creatures\/hero\/(?:rig\/|mascot\/|[\w-]+\.webp$)|world\/(?:ground-|tree-(?:tree|oak|willow)\.|obj-(?:mrt_station|golden_dome_hall|heritage_lamp)\.)|title\/(?:transit-road-evening|kampong-guide)\.)/;

/** The command (and leading arguments) that runs esbuild. */
function esbuildCommand() {
  if (process.env.ESBUILD_BIN) return [process.env.ESBUILD_BIN];
  return ['npx', '--yes', `esbuild@${ESBUILD_VERSION}`];
}

/** True when esbuild can run without a download (used by the test to skip offline). */
export function esbuildAvailable() {
  const [cmd, ...pre] = process.env.ESBUILD_BIN ? [process.env.ESBUILD_BIN] : ['npx', '--no-install', `esbuild@${ESBUILD_VERSION}`];
  const r = spawnSync(cmd, [...pre, '--version'], { encoding: 'utf8', timeout: 20000 });
  return r.status === 0 && r.stdout.trim() === ESBUILD_VERSION;
}

function esbuild(args, input) {
  const [cmd, ...pre] = esbuildCommand();
  const r = spawnSync(cmd, [...pre, ...args], { cwd: ROOT, input, encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`esbuild failed (${[cmd, ...pre].join(' ')}):\n${r.stderr || r.error}`);
  return r.stdout;
}

const hash8 = (text) => createHash('sha256').update(text).digest('hex').slice(0, 8);

/** Index the published media and group whole files into fewer downloads. */
export function writeContentPack(out, maxPartBytes = 4 * 1024 * 1024) {
  const paths = [];
  function collect(dir) {
    for (const file of readdirSync(join(out, dir), { withFileTypes: true })) {
      if (file.name.startsWith('.')) continue;
      const path = `${dir}/${file.name}`;
      if (file.isDirectory() && (dir !== 'assets' || PACK_DIRS.has(file.name))) collect(path);
      else if (file.isFile() && (dir === 'assets' ? PACK_ROOT_ART.has(file.name) : PACK_MEDIA.test(file.name))) paths.push(path);
    }
  }
  collect('assets');

  // Each part is a run of files in manifest order. Their existing byte counts
  // give the offsets, so there are no headers or separators in the download.
  const dir = join(out, 'assets', 'content-pack');
  mkdirSync(dir, { recursive: true });
  const parts = [], pending = [];
  let partBytes = 0;
  function flushPart() {
    if (!pending.length) return;
    const body = pending.length === 1 ? pending[0] : Buffer.concat(pending, partBytes);
    const digest = createHash('sha256').update(body).digest('hex');
    writeFileSync(join(dir, `${digest}.bin`), body);
    parts.push({ hash: digest, count: pending.length });
    pending.length = 0;
    partBytes = 0;
  }

  const hash = createHash('sha256');
  let bytes = 0, coreBytes = 0;
  const isCore = (url) => PACK_CORE.test(url) || PACK_ROOT_ART.has(url.slice('assets/'.length));
  paths.sort();
  const core = paths.filter(isCore);
  // Each pack is an exact prefix ending at a verified part boundary.
  // Standard carries the world and creatures. The full pack adds the
  // individual rig parts, catalogue artwork, story scenes and sound.
  const worldArt = path => /^assets\/(?:creatures\/(?:species|bosses|overseas|townsfolk|pets)\/(?!rig\/)|world\/|maps\/|overseas\/|places\/|trails\/|awakenings\/|fx\/)/.test(path);
  const rest = paths.filter(path => !isCore(path));
  const standard = [...core, ...rest.filter(worldArt)];
  let worldBytes = 0;
  const files = [...standard, ...rest.filter(path => !worldArt(path))].map((url, index) => {
    const body = readFileSync(join(out, url));
    if (index === core.length || index === standard.length || partBytes + body.length > maxPartBytes) flushPart();
    pending.push(body);
    partBytes += body.length;
    bytes += body.length;
    if (index < standard.length) worldBytes += body.length;
    if (index < core.length) coreBytes += body.length;
    hash.update(url).update('\0').update(String(body.length)).update('\0').update(body);
    return { url, bytes: body.length, hash: createHash('sha256').update(body).digest('hex') };
  });
  flushPart();
  const version = hash.digest('hex');
  writeFileSync(join(out, 'content-pack.json'), JSON.stringify({ version, bytes, coreBytes, worldBytes, fileCount: files.length }));
  writeFileSync(join(out, 'content-pack-files.json'), JSON.stringify({ version, bytes, coreBytes, worldBytes, files, parts }));
  return version;
}

// The stand-alone site has its own origin, no API and no prefetch of the
// hosted game. Prevent accidental remote requests even from optional views.
const browserPolicy = '<meta http-equiv="Content-Security-Policy" content="default-src \'self\' data: blob:; connect-src \'self\' data: blob:; script-src \'self\' \'unsafe-inline\' blob:; style-src \'self\' \'unsafe-inline\'; worker-src \'self\' blob:; form-action \'none\'; object-src \'none\'; base-uri \'none\'">';
function browserPage(html) {
  return html.replace(/<!-- old-address forward:[\s\S]*?<!-- \/old-address forward -->/, '')
    .replace(/<meta charset="[^"]+"\s*\/?>/i, tag => tag + '\n  ' + browserPolicy)
    .replaceAll('https://adventure.a-worthy.com/', 'https://adventure-3d.a-worthy.com/')
    .replaceAll('A-Worthy Adventure – your cosy kampong adventure', 'A-Worthy Adventure 3D')
    .replace('Explore the A-Worthy World, any way you like.', 'Your character is saved in this browser. Switch views at any time.');
}

function buildPreview(out, dir, sharedEntry = '', browser3D = false) {
  const tag = `<script type="module" src="../src/${dir}/main.js"></script>`;
  let html = readFileSync(join(ROOT, dir, 'index.html'), 'utf8');
  if (!html.includes(tag)) throw new Error(`${dir}/index.html has no ${tag}`);
  const script = sharedEntry ? null : esbuild([`src/${dir}/main.js`, '--bundle', '--format=esm', '--minify',
    '--legal-comments=none', '--log-level=warning']);
  const file = sharedEntry ? '../' + sharedEntry : `preview-${hash8(script)}.js`;
  mkdirSync(join(out, dir));
  const css = join(ROOT, dir, 'preview.css');
  if (dir === 'gallery-3d') {
    const shared = 'styles/training3d.css';
    writeFileSync(join(out, dir, 'preview.css'),
      readFileSync(css, 'utf8') + '\n' + readFileSync(join(ROOT, shared), 'utf8'));
    html = html.replace(`<link rel="stylesheet" href="../${shared}">`, '');
  } else cpSync(css, join(out, dir, 'preview.css'));
  if (dir === 'preview-3d') {
    for (const file of ['markers.css', 'opening.webp']) cpSync(join(ROOT, dir, file), join(out, dir, file));
  }
  if (dir === 'gallery-3d') cpSync(join(ROOT, dir, 'opening.webp'), join(out, dir, 'opening.webp'));
  if (browser3D) html = browserPage(html);
  if (!sharedEntry) writeFileSync(join(out, dir, file), script);
  writeFileSync(join(out, dir, 'index.html'), html.replace(tag, `<script type="module" src="${file}"></script>`));
}

// WebKit can retain a rejected module record for the life of the tab.
// Give the world a second, independently loadable entry point. Pack only
// lazy dependencies: the character, data tables and other modules already
// evaluated by the main page must be the same JS objects in both paths.
// There is no request for this file until someone chooses a 3D view.
function worldPack(out, outputs, entryKey, rel) {
  const world = Object.keys(outputs).find(k => outputs[k].entryPoint === 'src/world-3d/scene.js');
  if (!world) return '';
  const shared = new Set();
  function visit(k) {
    if (shared.has(k) || !outputs[k]) return;
    shared.add(k);
    for (const dep of outputs[k].imports) if (dep.kind === 'import-statement') visit(dep.path);
  }
  visit(entryKey);
  // Every bundle is a sibling in js/. Leave imports of the eager graph
  // relative so the recovery entry also works under a subdirectory.
  const externals = [...shared].map(k => '--external:*/' + rel(k).split('/').pop());
  const packed = esbuild([world, '--bundle', '--format=esm', '--minify', '--target=safari15.4',
    '--legal-comments=none', '--log-level=warning', ...externals]);
  const path = 'js/chunk-' + hash8(packed).toUpperCase() + '.js';
  writeFileSync(join(out, path), packed);
  return path;
}

/** Builds the site into `out` and returns what it wrote (paths relative to `out`). */
export function buildSite({ out = join(ROOT, '_site'), assets = true, browser3D = false, online = false, iphone = online, log = console.log } = {}) {
  if (online && browser3D) throw new Error('Choose either --online or --static-3d');
  out = resolve(out);
  if (out === resolve(ROOT)) throw new Error('refusing to build into the repository root');
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });

  // Workers need their own module graphs. Keep all their dependencies in
  // each file so pre-caching one URL always installs a matching version.
  const workers = {};
  const names = readdirSync(join(ROOT, 'workers')).filter(f => f.endsWith('.js')).sort();
  const workerDir = join(out, 'workers');
  esbuild([...names.map(f => 'workers/' + f), '--bundle', '--format=esm', '--minify',
    '--legal-comments=none', '--log-level=warning', '--entry-names=[name]-[hash]', '--outdir=' + workerDir]);
  for (const file of readdirSync(workerDir).sort()) {
    workers[file.slice(0, file.lastIndexOf('-'))] = 'workers/' + file;
  }

  let island = null;
  if (assets) {
    // The arranged island and its seeded placements (prepare-island.mjs), made
    // from this code: a device replays them instead of searching the map.
    const run = spawnSync(process.execPath, ['tools/prepare-island.mjs', out], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
    if (run.status === 0) {
      island = JSON.parse(run.stdout);
      if (run.stderr.trim()) log(run.stderr.trim());
    } else log('Keeping the built-in island generator: ' + (run.stderr || run.error));
  }
  // 1. JavaScript: one entry, split only where the source already loads lazily.
  const meta = join(out, '.esbuild-meta.json');
  const sharedPages = browser3D || online;
  const extras = sharedPages ? ['preview-3d', 'gallery-3d'] : [];
  esbuild(['src/main.js', ...extras.map(dir => 'src/' + dir + '/main.js'),
    '--bundle', '--format=esm', '--splitting', '--minify', ...(sharedPages ? [] : ['--sourcemap']),
    '--define:__AWA_BROWSER_3D__=' + browser3D,
    '--define:__AWA_WORKERS__=' + JSON.stringify(workers),
    '--define:__AWA_ISLAND__=' + JSON.stringify(island),
    '--legal-comments=none', '--log-level=warning', `--outdir=${join(out, 'js')}`,
    '--entry-names=[name]-[hash]', '--chunk-names=chunk-[hash]', `--metafile=${meta}`]);
  const outputs = JSON.parse(readFileSync(meta, 'utf8')).outputs;
  rmSync(meta);
  const rel = (p) => relative(out, resolve(ROOT, p)).split('\\').join('/');
  const entryKey = Object.keys(outputs).find((k) => outputs[k].entryPoint === 'src/main.js');
  if (!entryKey) throw new Error('esbuild wrote no entry for src/main.js');
  const entry = rel(entryKey);
  // Chunks the entry imports statically are needed at once: preload them beside it.
  const eager = outputs[entryKey].imports.filter((i) => i.kind === 'import-statement').map((i) => rel(i.path));
  const scripts = Object.keys(outputs).filter((k) => k.endsWith('.js')).map(rel);
  const directWorld = sharedPages ? worldPack(out, outputs, entryKey, rel) : '';
  if (directWorld && !scripts.includes(directWorld)) scripts.push(directWorld);

  // 2. Stylesheets, joined in the page's order and minified.
  let html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  if (directWorld) html = html.replace('</head>', `  <meta name="aw-world-pack" content="${directWorld}">\n</head>`);
  const sheets = [...html.matchAll(STYLE_LINK)].map((m) => m[1]);
  if (!sheets.length) throw new Error('index.html links no stylesheets in styles/');
  const joined = sheets.map((s) => `/* ${s} */\n${readFileSync(join(ROOT, s), 'utf8')}`).join('\n');
  const css = esbuild(['--loader=css', '--minify', '--legal-comments=none', '--log-level=warning'], joined);
  const cssFile = `styles/site-${hash8(css)}.css`;
  mkdirSync(join(out, 'styles'), { recursive: true });
  writeFileSync(join(out, cssFile), css);

  // 3. index.html: the first stylesheet link becomes the joined sheet, the rest go;
  // the modulepreload block lists the bundle's eager chunks; the entry script moves.
  let first = true;
  html = html.replace(STYLE_LINK, (line) => {
    if (!first) return '';
    first = false;
    return line.replace(/href="[^"]+"/, `href="${cssFile}"`);
  });
  const a = html.indexOf(PRELOAD_START), b = html.indexOf(PRELOAD_END);
  if (a < 0 || b < a) throw new Error('index.html has no modulepreload block');
  const indent = html.slice(html.lastIndexOf('\n', a) + 1, a);
  const preload = ['<!-- modulepreload: the bundle\'s eager chunks (tools/build-site.mjs) -->',
    ...eager.map((c) => `<link rel="modulepreload" href="${c}" />`)].join('\n' + indent);
  html = html.slice(0, a) + preload + html.slice(b + PRELOAD_END.length);
  if (!html.includes(ENTRY_TAG)) throw new Error(`index.html has no ${ENTRY_TAG}`);
  html = html.replace(ENTRY_TAG, `<script type="module" src="${entry}"></script>`);
  if (/<script[^>]+src="src\//.test(html) || html.includes('modulepreload\'; l.href')) {
    throw new Error('index.html still points at src/ modules after bundling');
  }
  // The island preload starts the prepared file's download while the bundle
  // loads; its name has this build's hash in it. Without one it stays empty.
  if (!html.includes(ISLAND_FILE)) throw new Error(`index.html has no island preload (${ISLAND_FILE})`);
  if (island) html = html.replace(ISLAND_FILE, `const islandFile = ${JSON.stringify(island.path)};`);
  writeFileSync(join(out, 'index.html'), browser3D ? browserPage(html) : html);

  // 4. Publish the media and build the optional pack index from those files.
  cpSync(join(ROOT, 'manifest.webmanifest'), join(out, 'manifest.webmanifest'));
  let packVersion = '';
  if (assets) {
    // Keep retired weapon stickers in the art archive only. Both the site
    // and its offline pack use this same selection, including fitted kits.
    const retiredIcon = /[/\\]item-(?:fieldwork_)?[a-z]+_(?:kerambit|parang|toya|chakram|crossbow)(?:_kit)?\.webp$/;
    cpSync(join(ROOT, 'assets'), join(out, 'assets'), { recursive: true, filter: file => !retiredIcon.test(file) });
    // Keep optional offline downloads resumable in small parts on the asset host.
    if (!browser3D) packVersion = writeContentPack(out, online ? 665 * 1024 : undefined);
  }

  // All three pages reuse the same hashed game data and 3D meshes. Only the
  // separate offline edition disables account access and multiplayer.
  for (const dir of extras) {
    const page = Object.keys(outputs).find(k => outputs[k].entryPoint === 'src/' + dir + '/main.js');
    if (!page) throw new Error('Missing entry for ' + dir);
    buildPreview(out, dir, rel(page), browser3D);
  }

  if (browser3D) {
    // No account service or root service worker. A published phone edition
    // manages its own optional download strictly within /iphone/.
    const manifest = JSON.parse(readFileSync(join(ROOT, 'manifest.webmanifest'), 'utf8'));
    manifest.name = 'A-Worthy Adventure 3D';
    manifest.short_name = 'A-Worthy 3D';
    manifest.shortcuts = manifest.shortcuts.filter(s => /open=(map|skills)$/.test(s.url));
    writeFileSync(join(out, 'manifest.webmanifest'), JSON.stringify(manifest));
    if (iphone && assets) buildPhone(out, true, log);
    log(`Static 3D site: ${entry}, ${scripts.length} scripts, ${cssFile}, browser saves`);
    return { entry, eager, scripts, css: cssFile, sheets };
  }

  if (iphone && assets) buildPhone(out, false, log);

  // 5. The service worker's precache list names the bundle and joined sheet
  // instead of src/main.js and the separate sheets (which are not published).
  let sw = readFileSync(join(ROOT, 'sw.js'), 'utf8');
  const core = sw.match(/const CORE = \[[\s\S]*?\];/);
  if (!core) throw new Error('sw.js has no CORE precache list');
  const list = core[0]
    .replace(/'styles\/[\w.-]+\.css',\s*/g, '')
    .replace("'src/main.js'", [entry, ...eager, ...Object.values(workers), cssFile].map((f) => `'${f}'`).join(', '));
  if (list.includes('src/')) throw new Error('sw.js CORE list still names src/ files');
  sw = sw.replace(core[0], list).replace(PACK_VERSION_MARKER, packVersion);
  const published = [entry, ...(island ? [island.path] : []), ...scripts.filter(file => file !== entry), ...Object.values(workers), cssFile];
  sw = sw.replace('const RELEASE_FILES = [];', 'const RELEASE_FILES = ' + JSON.stringify(published) + ';');
  writeFileSync(join(out, 'sw.js'), sw);

  buildPreview(out, 'preview-25d');
  if (!sharedPages) {
    buildPreview(out, 'preview-3d');
    buildPreview(out, 'gallery-3d');
  }

  const size = (f) => readFileSync(join(out, f)).length;
  const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
  log(`_site: ${entry} (${kb(size(entry))}), ${scripts.length - 1} more chunk(s) (${kb(scripts.reduce((n, f) => n + size(f), 0) - size(entry))}), `
    + `${cssFile} (${kb(size(cssFile))}) from ${sheets.length} sheets`);
  return { entry, eager, scripts, css: cssFile, sheets };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const at = process.argv.indexOf('--out');
  try {
    buildSite({ out: at > 0 ? process.argv[at + 1] : undefined, assets: !process.argv.includes('--no-assets'),
      browser3D: process.argv.includes('--static-3d'), online: process.argv.includes('--online') });
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
