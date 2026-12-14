// Only seeded geography is shared. Character state, timers, events, animals
// and interactive objects are assembled separately for each game as usual.
import { buildWorld } from '../src/data/world.js';
import { geographicWorld } from '../src/data/worldlayout.js';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const { terrain, ...world } = geographicWorld(buildWorld());
const runs = [];
for (let i = 0; i < terrain.length;) {
  const start = i, value = terrain[i++];
  while (terrain[i] === value) i++;
  runs.push(i - start, value);
}
const data = JSON.stringify({ ...world, runs });
const digest = createHash('sha256').update(data).digest('hex');
const path = 'assets/island-' + digest.slice(0, 16) + '.json';
mkdirSync(join(process.argv[2], 'assets'), { recursive: true });
writeFileSync(join(process.argv[2], path), data);
process.stdout.write(JSON.stringify({ path, digest }));
