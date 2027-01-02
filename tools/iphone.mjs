// Public Home Screen entry pages. Only the account-free build supplies a
// downloadable game. The independent desktop bundle never gets this pack.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = join(dirname(fileURLToPath(import.meta.url)), '../mobile/iphone');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const partSize = 1536 * 1024;
const content = /^(?:index\.html|manifest\.webmanifest|(?:assets|js|workers|styles|preview-3d|gallery-3d)\/[\w./-]+\.(?:html|js|css|json|png|jpg|webp|svg|woff2|wasm|mp3|m4a|ogg|wav|glb))$/;

// Keep the offsets of each file and a digest of each part. Grouping by
// directory makes most art reusable on a code-only update. Large scripts
// and prepared maps may span parts. The phone never buffers the whole world.
export function phoneBundle(out, dest) {
  const files = Object.create(null);
  const parts = [];
  const folder = join(dest, 'parts');
  const recovery = readFileSync(join(source, 'recovery.js'), 'utf8');
  mkdirSync(folder, { recursive: true });
  const paths = readdirSync(out, { recursive: true })
    .map(path => path.replaceAll('\\', '/')).filter(path => content.test(path)).sort();
  let current = [], used = 0, bytes = 0, group = '';
  function flush() {
    if (!used) return;
    const data = Buffer.concat(current, used);
    const digest = hash(data);
    writeFileSync(join(folder, digest + '.bin'), data);
    parts.push([digest, used]);
    used = 0;
    current = [];
  }
  for (const path of paths) {
    const key = path.split('/').slice(0, path.startsWith('assets/') ? 2 : 1).join('/');
    if (key !== group) flush();
    group = key;
    let data = readFileSync(join(out, path));
    if (path.endsWith('.html')) {
      data = Buffer.from(data.toString()
        .replace('Your character is saved in this browser.', 'Your solo character is saved on this device.')
        // Keep the launcher identity stable across versioned play URLs.
        .replace('href="manifest.webmanifest"', 'href="../../app.webmanifest"')
        .replace('href="assets/app/apple-touch-icon.png"', 'href="../../apple-touch-icon.png"')
        .replace('</head>', '<meta name="aw-offline-solo" content="iphone">\n<script>' + recovery + '</script>\n</head>')
        .replace('content="A-Worthy"','content="A-Worthy Solo"'));
    }
    if (!data.length) throw new Error('Empty phone asset: ' + path);
    if (used && data.length + used > partSize) flush();
    files[path] = [parts.length, used, data.length];
    bytes += data.length;
    for (let i = 0; i < data.length;) {
      const size = Math.min(partSize - used, data.length - i);
      current.push(data.subarray(i, i + size));
      used += size;
      i += size;
      if (used === partSize) flush();
    }
  }
  flush();
  const index = JSON.stringify({ format: 1, bytes, parts, files });
  const version = hash(index);
  writeFileSync(join(dest, 'files-' + version + '.json'), index);
  writeFileSync(join(dest, 'release.json'), JSON.stringify({ version, bytes }));
  return { version, bytes, count: parts.length };
}

export function buildPhone(out, solo, log = console.log) {
  const dest = join(out, 'iphone');
  mkdirSync(dest, { recursive: true });
  let sizeText = '';
  if (solo) {
    const release = phoneBundle(out, dest);
    sizeText = Math.round(release.bytes / 1e6) + ' MB';
    log('iPhone solo download: ' + release.bytes + ' bytes in ' + release.count + ' parts');
  }
  const name = solo ? 'A-Worthy Solo' : 'A-Worthy';
  const manifest = {
    id: solo ? '/iphone/' : '/', start_url: solo ? './' : '../', scope: solo ? './' : '../',
    name: solo ? name : 'A-Worthy Adventure', short_name: name,
    display: 'standalone', orientation: 'any', background_color: '#101d28', theme_color: '#101d28',
    categories: ['games', 'entertainment'], icons: [
      { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }
    ]
  };
  writeFileSync(join(dest, 'app.webmanifest'), JSON.stringify(manifest));
  for (const asset of ['app/apple-touch-icon.png', 'app/icon-192.png', 'app/icon-512.png',
    'title/kampong-evening.webp', 'title/kampong-guide.webp', 'fonts/nunito-latin-wght-normal.woff2']) {
    const from = solo && asset === 'app/apple-touch-icon.png' ? 'app/icon-192.png' : asset;
    cpSync(join(out, 'assets', from), join(dest, asset.split('/').at(-1)));
  }
  const mode = solo ? 'solo' : 'online';
  cpSync(join(source, mode + '.svg'), join(dest, 'scan.svg'));
  const page = readFileSync(join(source, 'index.html'), 'utf8')
    .replaceAll('@@name@@', name).replaceAll('@@mode@@', mode).replaceAll('@@size@@', sizeText)
    .replace('@@code@@', solo ? '<script defer src="storage.js"></script>\n  <script defer src="download.js"></script>' : '');
  writeFileSync(join(dest, 'index.html'), page);
  for (const file of ['style.css', 'install.js']) cpSync(join(source, file), join(dest, file));
  if (solo) {
    for (const file of ['storage.js', 'download.js']) cpSync(join(source, file), join(dest, file));
    const shell = readdirSync(dest).filter(file => !/^(?:parts|release\.json|files-|worker\.js)/.test(file)).sort();
    const worker = readFileSync(join(source, 'worker.js'), 'utf8');
    const revision = hash(worker + shell.map(path => hash(readFileSync(join(dest, path)))).join(''));
    writeFileSync(join(dest, 'worker.js'), worker.replace('@@revision@@', revision)
      .replace('/* phone shell */[]', JSON.stringify(shell)));
  }
}
