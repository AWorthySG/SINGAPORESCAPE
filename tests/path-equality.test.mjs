// The path searches' scratch space was shrunk (a parent index for two
// coordinates, whole-number steps, one mark for "reached" and "closed": 10
// bytes a tile instead of 24). That must never change a path: these checks run
// the current searches beside a frozen copy of the old ones
// (fixtures/pathfinding-before.mjs) on the real Singapore map, start/goal pairs
// near and far, with each option the game uses, and want byte-identical results.
// The searches run interleaved (walks, trips with doubles for costs, walks
// again) and on both sides of a wrap of the 16-bit marks, where reuse bugs show.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { legalMrtDeparture, MAP_ROUTE_SEARCH_LIMIT } from '../src/game/travel.js';
import * as now from '../src/engine/pathfinding.js';
import * as before from './fixtures/pathfinding-before.mjs';

const game = new Game({ layout: 'singapore' });
const world = game.world;
const cfg = game.pathCfg();
const { width: W, height: H, grid } = cfg;
const MARK_WRAP = 0x7ffe;   // searches between the marks' clears (pathfinding.js scratch)

// A seeded generator of its own, so the pairs don't depend on what else ran.
let seed = 0x5eed1032;
const rand = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (n) => Math.floor(rand() * n);
const open = (x, y) => x >= 0 && y >= 0 && x < W && y < H && grid[y * W + x] !== 1;
const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
function tileWhere(ok) {
  for (;;) { const x = pick(W), y = pick(H); if (ok(x, y)) return { x, y }; }
}
const openTile = () => tileWhere(open);
// Every pair is further apart than its range, so every search really runs
// (and takes one generation: the wrap below counts on that).
const openAway = (from, r = 0) => tileWhere((x, y) => open(x, y) && cheb(from, { x, y }) > r);
/** An open tile within `r` of `t`, but more than `min` from it. */
function near(t, r, min = 0) {
  for (let k = 0; k < 60; k++) {
    const x = t.x + pick(2 * r + 1) - r, y = t.y + pick(2 * r + 1) - r;
    if (open(x, y) && cheb(t, { x, y }) > min) return { x, y };
  }
  return openAway(t, min);
}
const wallNear = (t, r) => tileWhere((x, y) => !open(x, y) && cheb(t, { x, y }) > 1 && cheb(t, { x, y }) <= r);

// Cliffs as relief.js stores them (bit 1 east, 2 west, 4 south, 8 north), on
// a scattering of the real map's tiles: the Singapore map has none of its own.
const edges = new Uint8Array(W * H);
for (let i = 0; i < edges.length; i++) if (rand() < 0.08) edges[i] = 1 << pick(4);
const cliffCfg = { ...cfg, edges };
// The same walls asked tile by tile (the search without a grid).
const askCfg = { width: W, height: H, isBlocked: (x, y) => world.isBlocked(x, y) };

// The trip network, as travel.js builds it for a player with the fare.
const stations = world.stations.map((station) => ({ station, arrival: game._nearestFree(station.x, station.y) }))
  .filter(({ arrival }) => arrival);
const ferries = [];
for (const { from, to } of world.ferryLinks || []) for (const side of [from, to]) {
  const landing = world.objectAt(side.x, side.y);
  if (landing?.def.type === 'ferry' && landing.destination) {
    ferries.push({ landing, arrival: game._nearestFree(landing.destination.x, landing.destination.y) });
  }
}
const canBoardMrtAt = (x, y) => legalMrtDeparture(world, x, y);

const mismatches = [];
let compared = 0, found = 0;
function same(label, a, b) {
  compared++;
  const x = JSON.stringify(a), y = JSON.stringify(b);
  if (x !== y) mismatches.push(`${label}\n  before ${x.slice(0, 160)}\n  now    ${y.slice(0, 160)}`);
}
function walk(label, c, start, goal, opts) {
  // The old search first, then the new: each keeps scratch space of its own.
  const was = before.findPath(c, start, goal, opts), is = now.findPath(c, start, goal, opts);
  if (was.length) found++;
  same(`${label} ${JSON.stringify([start, goal, opts])}`, was, is);
}
/** What a trip says, without the world objects it points at. */
const tripOf = (r, goals) => r && {
  goal: goals.indexOf(r.goal), distance: r.distance, st: r.st?.id ?? r.st?.name ?? null,
  ferry: r.ferry ? [r.ferry.x, r.ferry.y] : null, boarding: r.boarding ?? null, path: r.path, legs: r.legs ?? null,
};
function trip(label, c, start, goals, opts) {
  const was = before.findTravelRoute(c, start, goals, opts), is = now.findTravelRoute(c, start, goals, opts);
  if (was) found++;
  same(`${label} ${JSON.stringify([start, goals])}`, tripOf(was, goals), tripOf(is, goals));
}

function walks(n, c = cfg, tag = 'walk') {
  for (let i = 0; i < n; i++) {
    const start = openTile();
    const kind = i % 6;
    if (kind === 0) walk(tag, c, start, near(start, 12), {});                                   // a step or two across town
    else if (kind === 1) walk(tag, c, start, near(start, 60), { maxNodes: 6000 });              // a chase or an errand
    else if (kind === 2) walk(tag, c, start, openAway(start), {});                              // across the map (often gives up)
    else if (kind === 3) walk(tag, c, start, near(start, 8), { maxNodes: 60 });                 // a wander, capped small
    else if (kind === 4) walk(tag, c, start, wallNear(start, 40), { reachAdjacent: true, maxNodes: 2000 });   // up to a tree or a rock
    else walk(tag, c, start, near(start, 30, 3), { range: 3, maxNodes: 4000 });                // within attack range
  }
  return n;
}
function trips(n, c = cfg) {
  for (let i = 0; i < n; i++) {
    const start = openTile();
    const kind = i % 4;
    if (kind === 0) trip('trip', c, start, [near(start, 40)], { range: 0 });
    else if (kind === 1) trip('trip', c, start, [openAway(start)], { range: 0, stations, ferries, canBoardMrtAt, details: true, maxNodes: MAP_ROUTE_SEARCH_LIMIT });
    else if (kind === 2) trip('trip', c, start, [openAway(start, 1), openAway(start, 1), near(start, 80, 1)], { range: 1, stations, ferries, canBoardMrtAt, maxNodes: MAP_ROUTE_SEARCH_LIMIT });
    else trip('trip', c, start, [openAway(start, 1)], { range: 1, stations, ferries, details: true });   // a whole-map search
  }
  return n;
}

test('the smaller search scratch finds the very same paths on the Singapore map', () => {
  assert.ok(grid && grid.length === W * H, 'the Singapore map searches its wall grid');
  assert.ok(stations.length > 3, 'MRT stations to ride');
  // A search on another map size starts the scratch afresh, so the next one on
  // this map is generation 1 and each search after it one more.
  now.findPath({ width: 2, height: 1, isBlocked: () => false }, { x: 0, y: 0 }, { x: 1, y: 0 });
  let searches = 0;
  searches += walks(150);                    // before any trip has made the doubles
  searches += walks(18, askCfg, 'ask');      // isBlocked tile by tile
  searches += trips(16);                     // costs in doubles, sharing the steps' bytes
  searches += walks(120);
  searches += walks(60, cliffCfg, 'cliff');
  searches += walks(12, { ...askCfg, edges }, 'ask+cliff');
  searches += trips(8, cliffCfg);
  // Small searches up to the marks' wrap. What comes after runs in the
  // generations the searches above marked the map with, so a mark that
  // survived the wrap would read as reached or closed.
  const a = tileWhere((x, y) => open(x, y) && open(x + 2, y));
  for (let i = searches; i <= MARK_WRAP; i++) now.findPath(cfg, a, { x: a.x + 2, y: a.y }, { maxNodes: 2 });
  walks(120);
  trips(8);
  walks(12, askCfg, 'ask');
  walks(60, cliffCfg, 'cliff');
  if (process.env.PATHEQ_DEBUG) console.log({ compared, found, stations: stations.length, ferries: ferries.length });
  assert.ok(found > 200, `most searches find a way (${found} of ${compared})`);
  assert.deepEqual(mismatches.slice(0, 5), [], `${mismatches.length} of ${compared} searches differ`);
});
