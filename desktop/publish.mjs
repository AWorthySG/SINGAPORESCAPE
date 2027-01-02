// Static asset hosting imposes a per-file limit. Store equal parts once, even
// across operating systems. Only the installer selected by the player is read.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const chunk = 1536 * 1024;
const digest = data => createHash('sha256').update(data).digest('hex');

export function writeDownloads(out, dir, products, version, asar) {
  rmSync(dir, { recursive: true, force: true });
  cpSync(join(here, 'downloads'), dir, { recursive: true });
  const media = ['title/kampong-evening.webp', 'title/kampong-guide.webp',
    'fonts/nunito-latin-wght-normal.woff2', 'app/icon-192.png'];
  for (const name of media) {
    cpSync(join(here, '../assets', name), join(dir, name.split('/').at(-1)));
  }
  const archive = readFileSync(asar);
  const parts = join(dir, 'parts');
  mkdirSync(parts);
  const written = new Set();
  const release = { version, products };
  for (const product of Object.values(products)) {
    const data = readFileSync(join(out, product.file));
    product.size = data.length;
    product.parts = [];
    // Preserve byte order, but align both streams on the identical game.
    const at = data.indexOf(archive.subarray(0, 1024));
    const bounds = at >= 0 && data.subarray(at, at + archive.length).equals(archive)
      ? [0, at, at + archive.length, data.length] : [0, data.length];
    for (let n = 1; n < bounds.length; n++) {
      for (let i = bounds[n - 1]; i < bounds[n]; i += chunk) {
        const bytes = data.subarray(i, Math.min(i + chunk, bounds[n]));
        const hash = digest(bytes);
        product.parts.push({ hash, size: bytes.length });
        if (!written.has(hash)) {
          writeFileSync(join(parts, hash + '.part'), bytes);
          written.add(hash);
        }
      }
    }
    cpSync(join(out, product.file + '.sha256'), join(dir, product.file + '.sha256'));
  }
  writeFileSync(join(dir, 'release.json'), JSON.stringify(release));
  console.log('Desktop downloads:', dir, written.size, 'unique parts');
}
