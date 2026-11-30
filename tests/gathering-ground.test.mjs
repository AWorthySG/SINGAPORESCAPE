// findGround (gatheringLayout.js) searches the placement cells nearest first
// and stops early, for start-up speed. It must choose exactly the tile the
// original scan of every cell and tile in order chose: these tests keep a copy
// of that scan and compare the two on many seeded layouts.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findGround, gatheringFits } from '../src/data/gatheringLayout.js';

const CELL = 16;
const distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

// The scan as it was before the nearest-first search.
function scanGround(o, def, desired, pools, zones, canUse, fromZone) {
  let dest = null, bestScore = Infinity;
  for (const layer of [desired, desired < 2 ? 1 - desired : 5 - desired]) {
    for (const cell of pools[layer]) {
      if (!cell.tiles.length || !gatheringFits(def, zones[cell.zone])) continue;
      const surcharge = (layer === desired ? 0 : desired >= 2 ? 55 : 18) + (zones[cell.zone] === fromZone ? 0 : 12);
      if (Math.max(0, distance(o, cell) - CELL) + surcharge >= bestScore) continue;
      for (const p of cell.tiles) {
        const score = distance(o, p) + surcharge;
        if (score < bestScore && canUse(p)) { bestScore = score; dest = p; }
      }
    }
  }
  return dest;
}

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pools shaped as placementPools makes them: four layers of cells, each a
// CELL square of one zone (a square can hold cells of two zones), tiles in
// row order, the cells in the order their first tile was met.
function layout(seed) {
  const r = rng(seed);
  const gw = 6 + Math.floor(r() * 10), gh = 6 + Math.floor(r() * 8);
  const zones = [{ name: 'A' }, { name: 'B', lo: 45 }, { name: 'C', lo: 160 }, { name: 'D', lo: 10 }];
  const pools = [[], [], [], []];
  const density = 0.05 + r() * 0.5;
  for (let layer = 0; layer < 4; layer++) {
    const byKey = new Map();
    for (let y = 1; y < gh * CELL - 1; y++) for (let x = 1; x < gw * CELL - 1; x++) {
      if (r() > density * (layer === 0 ? 1 : 0.4)) continue;
      const zone = (Math.floor(x / 40) + Math.floor(y / 56)) % zones.length;
      const k = ((y / CELL | 0) * gw + (x / CELL | 0)) * 64 + zone;
      let c = byKey.get(k);
      if (!c) byKey.set(k, (c = { zone, x: (x / CELL | 0) * CELL + CELL / 2, y: (y / CELL | 0) * CELL + CELL / 2, tiles: [] }));
      c.tiles.push({ x, y });
    }
    pools[layer] = [...byKey.values()];
  }
  // Some cells end up empty (their tiles used up).
  for (const cells of pools) for (const c of cells) if (r() < 0.05) c.tiles.length = 0;
  return { r, zones, pools, w: gw * CELL, h: gh * CELL };
}

test('findGround picks the same tile as a scan of every tile in order', () => {
  let found = 0, none = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const { r, zones, pools, w, h } = layout(seed);
    // A usable tile is fixed for the layout (as canUse is through one search).
    const usable = new Set();
    const roll = r(), share = roll < 0.1 ? 0 : roll < 0.3 ? 0.002 : 0.1 + r() * 0.8;
    for (const cells of pools) for (const c of cells) for (const p of c.tiles) if (r() < share) usable.add(p);
    const canUse = (p) => usable.has(p);
    for (let n = 0; n < 40; n++) {
      const o = { x: Math.floor(r() * w), y: Math.floor(r() * h) };
      const def = { type: r() < 0.5 ? 'tree' : 'rock', level: [1, 25, 45, 80, 110][Math.floor(r() * 5)] };
      const desired = Math.floor(r() * 4);
      const fromZone = zones[Math.floor(r() * zones.length)];
      const want = scanGround(o, def, desired, pools, zones, canUse, fromZone);
      const got = findGround(o, def, desired, pools, zones, canUse, fromZone);
      assert.equal(got, want, `seed ${seed}, node ${n} at ${o.x},${o.y}`);
      if (want) found++; else none++;
    }
  }
  // The layouts cover both outcomes.
  assert.ok(found > 500 && none > 100, `found ${found}, none ${none}`);
});

test('findGround breaks ties by layer, cell and tile order, as the scan does', () => {
  // Two tiles the same distance away in different cells: the scan keeps the
  // first it meets (the earlier cell), wherever the search starts.
  const zones = [{ name: 'A' }];
  const a = { x: 10, y: 20 }, b = { x: 30, y: 20 };
  const pools = [[
    { zone: 0, x: 24, y: 24, tiles: [b] },
    { zone: 0, x: 8, y: 24, tiles: [a] },
  ], [], [], []];
  const o = { x: 20, y: 20 };
  const want = scanGround(o, { type: 'tree' }, 0, pools, zones, () => true, zones[0]);
  assert.equal(want, b);
  assert.equal(findGround(o, { type: 'tree' }, 0, pools, zones, () => true, zones[0]), b);
});
