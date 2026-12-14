// Prepares the Singapore island for publishing, so a phone doesn't have to
// generate it at boot. tools/build-site.mjs runs this on every build:
//
//   node tools/prepare-island.mjs <out dir>   writes <out>/assets/island-<hash>.json
//                                             and prints { path, digest } for the bundle
//
// The file holds the seeded geography (terrain as runs, the authored objects
// and spawns, zones, towns, groves) arranged as the game builds its world
// from it (Game.arrangeWorldData: the Endless Gate's arena and the surveyed
// groves, minerals and fishing sites, so `arranged` is set), and the seeded
// placements that follow (src/game/bakedPlacements.js): each placement step's
// answers, recorded by building the world here once from exactly what a
// device will read. The game replays those answers instead of searching the
// map again, and any step whose starting world differs on the device
// searches for itself.
//
// Only seeded geography and placement are shared. Character state, timers,
// events, animals and interactive objects are assembled separately for each
// game as usual. The file is made fresh by every build from the code being
// published (its name is its content hash, pinned in the bundle), so it can't
// fall out of step with the game; there is nothing to regenerate by hand.
// tests/baked-placements.test.mjs builds the world both ways and compares them.
import { buildWorld } from '../src/data/world.js';
import { geographicWorld } from '../src/data/worldlayout.js';
import { readIsland } from '../src/data/launchIsland.js';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** An island's data as JSON, its terrain as runs (readIsland reads it back). */
function islandJson({ terrain, ...data }, extra = {}) {
  const runs = [];
  for (let i = 0; i < terrain.length;) {
    const start = i, value = terrain[i++];
    while (terrain[i] === value) i++;
    runs.push(i - start, value);
  }
  return JSON.stringify({ ...data, ...extra, runs });
}

/** The seeded geography alone, as the game generates it (what the site
 *  published before its placements were prepared too). */
export function geographyJson() {
  return islandJson(geographicWorld(buildWorld()));
}

/** The island file's text: the arranged geography, then the placements
 *  recorded from it (`placements: false` leaves them out). */
export async function prepareIsland({ placements = true } = {}) {
  // (Imported here: the game is only needed for this.)
  const { Game, arrangeWorldData } = await import('../src/game/game.js');
  const arranged = islandJson(arrangeWorldData('singapore', readIsland(geographyJson())), { arranged: true });
  if (!placements) return arranged;
  // Build the world from the file as a device reads it, recording each placement step's answers.
  const game = new Game({ layout: 'singapore', island: readIsland(arranged), recordPlacements: true });
  const { runs, ...data } = JSON.parse(arranged);
  return JSON.stringify({ ...data, placements: game.worldPlacements, runs });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  // stdout carries only the result (build-site.mjs parses it); anything the
  // game says while it builds goes to stderr.
  const write = process.stdout.write.bind(process.stdout);
  console.log = console.info = console.debug = (...args) => console.error(...args);
  let data;
  try {
    data = await prepareIsland();
  } catch (err) {
    // Keep the geography: a device still saves generating the terrain.
    console.error('Publishing the island without its placements: ' + (err?.stack || err));
    data = geographyJson();
  }
  const digest = createHash('sha256').update(data).digest('hex');
  const path = 'assets/island-' + digest.slice(0, 16) + '.json';
  mkdirSync(join(process.argv[2], 'assets'), { recursive: true });
  writeFileSync(join(process.argv[2], path), data);
  write(JSON.stringify({ path, digest }));
}
