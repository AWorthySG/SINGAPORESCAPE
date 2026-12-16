// The published island carries every placement step's answers
// (src/game/bakedPlacements.js, recorded by tools/prepare-island.mjs). A
// device that replays them must end up with exactly the world it would have
// searched for: the same objects, spawns, monsters, districts and caches.
import { seedRandom } from './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getObject } from '../src/data/objects.js';
import { NPCS } from '../src/data/npcs.js';
import { readIsland } from '../src/data/launchIsland.js';
import { uid } from '../src/core/utils.js';
import { Game } from '../src/game/game.js';
import { canInhabit } from '../src/game/habitats.js';
import { PLACEMENT_VERSION } from '../src/game/bakedPlacements.js';
import { geographyJson, prepareIsland } from '../tools/prepare-island.mjs';

// One prepared file for every test here, as a device fetches it.
const published = await prepareIsland();
const recorded = JSON.parse(published).placements;

// The running uid counter: compare each id's place in the build, not its value.
const counter = (id) => Number(String(id).slice(1));

/** The fields of `value` that differ from `base` (a def and the shared entry it copies). */
function changes(value, base) {
  if (value === base) return '=';
  if (!value || typeof value !== 'object' || !base) return JSON.stringify(value);
  const out = [];
  for (const key of new Set([...Object.keys(value), ...Object.keys(base)])) {
    if (value[key] !== base[key]) out.push(key + ':' + (key in value ? JSON.stringify(value[key]) : '(removed)'));
  }
  return out.join(',');
}

/** Everything placement decides, as strings (one per object and monster). */
function snapshot(game, start) {
  const { world } = game;
  const index = new Map(world.objects.map((o, i) => [o, i]));
  const ref = (o) => (o ? (index.has(o) ? index.get(o) : `detached ${o.objId} ${o.x},${o.y}`) : null);
  const line = (thing, skip, base) => Object.keys(thing).filter((key) => !skip.has(key) && typeof thing[key] !== 'function')
    .map((key) => {
      const v = thing[key];
      if (key === 'def' || key === '_normalMonsterBase') return `${key}=${changes(v, base)}`;
      if (key === 'uid' || key === 'entityId') return `${key}=${counter(v) - start}`;
      return `${key}=${v && typeof v === 'object' ? JSON.stringify(v) : v}`;
    }).join(' ');
  const tiles = (map) => JSON.stringify([...map].map(([tile, o]) => [tile, ref(o)]).sort((a, b) => a[0] - b[0]));
  const area = (list) => list?.map(({ name, x, y, zone }) => ({ name, x, y, zone }));
  // Habitat ground read later (region quests, shore leashes) comes from maps
  // made while placing, so sample them too.
  const habitat = [];
  for (const id of ['mudskipper', 'black_panther', 'stone_golem', 'ghost_crab', 'reef_shark']) {
    let bits = '';
    for (let i = 0; i < world.width * world.mapHeight; i += 89) bits += +canInhabit(world, id, i % world.width, Math.floor(i / world.width));
    habitat.push(bits);
  }
  return {
    objects: world.objects.map((o) => line(o, new Set(), getObject(o.objId))),
    npcs: game.npcs.map((n) => line(n, new Set(), NPCS[n.npcId])),
    world: {
      npcSpawns: JSON.stringify(world.npcSpawns),
      terrain: Buffer.from(world.terrain).toString('base64'),
      blocked: Buffer.from(world.baseBlocked).toString('base64'),
      towns: JSON.stringify(world.towns),
      zones: JSON.stringify(world.zones),
      groves: JSON.stringify(world.groves),
      resourceZones: JSON.stringify(world.resourceZones),
      landmarks: JSON.stringify(world.landmarks.map(ref)),
      objectByTile: tiles(world.objectByTile),
      gatheringOrigins: tiles(world._gatheringOrigins),
      habitat: habitat.join('|'),
      sites: JSON.stringify({
        home: game.home?.origin, lumberYards: area(game.lumberYards), benches: area(game.tinkering.benches),
        circles: area(game.enchanting.circles), foodCounters: game.foodCounters?.map(ref),
        reclaimSites: game.reclaimSites?.map(ref), townMonuments: game.townMonuments?.map(ref),
      }),
    },
  };
}

/** Build Singapore and keep only its snapshot and placement report. Each
 *  build starts from the same random rolls (monsters roll their champions and
 *  timers as they are made), so the two ways must also roll identically. */
function build(island, options = {}) {
  seedRandom();
  const start = counter(uid());
  const game = new Game({ layout: 'singapore', island, ...options });
  return { report: game.worldPlacements, snap: snapshot(game, start) };
}

function assertSameWorld(actual, expected) {
  for (const key of Object.keys(expected.world)) assert.equal(actual.world[key], expected.world[key], key);
  assert.equal(actual.objects.length, expected.objects.length, 'object count');
  for (let i = 0; i < expected.objects.length; i++) assert.equal(actual.objects[i], expected.objects[i], `object ${i}`);
  assert.equal(actual.npcs.length, expected.npcs.length, 'monster and townsfolk count');
  for (let i = 0; i < expected.npcs.length; i++) assert.equal(actual.npcs[i], expected.npcs[i], `npc ${i}`);
}

test('a replayed island is the same world as one searched for, step by step', () => {
  // As published: placements recorded while searching...
  const searched = build(readIsland(published), { recordPlacements: true });
  assert.deepEqual(searched.report, recorded, 'the recording is the same on every build');
  // ...and as a device replays them.
  const replayed = build(readIsland(published));
  const { report } = replayed;
  assert.ok(report, 'the prepared island was replayed');
  assert.deepEqual(report.searched, [], 'every step found its starting world as recorded');
  assert.deepEqual(report.short, [], 'every step used exactly its recorded answers');
  assert.deepEqual(report.replayed.sort(), Object.keys(recorded.steps).sort());
  assertSameWorld(replayed.snap, searched.snap);
});

test('the prepared island builds the same world as the bare geography', () => {
  const replayed = build(readIsland(published));
  // The geography alone, arranged and searched on the device (as the site
  // published it before, and as tests and `npm start` generate it).
  const fresh = build(readIsland(geographyJson()));
  assert.equal(fresh.report, null);
  assertSameWorld(fresh.snap, replayed.snap);
});

test('a recording from another version, or for another starting world, is searched afresh', () => {
  const reference = build(readIsland(published)).snap;

  const old = readIsland(published);
  old.placements = { ...old.placements, version: PLACEMENT_VERSION - 1 };
  const stale = build(old);
  assert.equal(stale.report, null, 'an older recording is ignored');
  assertSameWorld(stale.snap, reference);

  const moved = readIsland(published);
  moved.terrain[moved.width * 300 + 500] ^= 1;
  assert.equal(build(moved).report, null, 'a recording made on other terrain is ignored');

  // A step whose world differs (here: a fingerprint that no longer matches)
  // searches for itself, and the steps after it still line up.
  const changed = readIsland(published);
  const [first] = Object.keys(changed.placements.steps);
  changed.placements.steps[first].fp ^= 1;
  const mixed = build(changed);
  assert.deepEqual(mixed.report.searched, [first]);
  assert.deepEqual(mixed.report.short, []);
  assertSameWorld(mixed.snap, reference);

  // The spacing steps after the training sites read their flood fills: when
  // the training sites are replayed but these search, they still find the
  // same ground (trainingSites.js keeps the walls and spawns it started from).
  const late = readIsland(published);
  const consumers = ['fishingWaters', 'compactGathering', 'reclaimSites'];
  for (const name of consumers) late.placements.steps[name].fp ^= 1;
  const after = build(late);
  assert.deepEqual(after.report.searched, consumers);
  assert.ok(after.report.replayed.includes('trainingSites'));
  assertSameWorld(after.snap, reference);
});

test('the world built in slices at boot is the one built in one go', async () => {
  const whole = build(readIsland(published));
  seedRandom();
  const start = counter(uid());
  let pauses = 0;
  const game = await Game.create({ layout: 'singapore', island: readIsland(published) }, async () => { pauses++; });
  assert.ok(game.world.objects.some(o => o.woodland === 'palm' && o.def.skill === 'woodcutting'));
  assert.ok(!game.world.objects.some(o => ['forest_tree', 'palm', 'leaning_palm'].includes(o.objId)));
  assert.ok(pauses >= 8, `the build pauses between its steps (${pauses} times)`);
  assert.deepEqual(game.worldPlacements, whole.report);
  assertSameWorld(snapshot(game, start), whole.snap);
});

test('the placements add little to the published island', () => {
  const { placements, ...geography } = JSON.parse(published);
  assert.ok(Object.keys(placements.steps).length >= 1);
  const extra = published.length - JSON.stringify(geography).length;
  assert.ok(extra < 400_000, `placements add ${extra} bytes before compression`);
});
