// Real ground height (game/relief.js): fixture terraces, cliffs and stairs.
// The height map must be the same every run, change no tile's
// walls, keep everything you could reach before reachable, and only let you
// climb by the stairs; bodies on it are drawn lifted, and a tap on a raised
// tile picks that tile.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TERRACED_HILL } from './fixtures/terraced-hill.mjs';

import { Game } from '../src/game/game.js';
import { TILE } from '../src/config.js';
import { findPath, findTravelRoute, edgeOpen } from '../src/engine/pathfinding.js';
import {
  buildRelief, canStep, setActiveRelief, surfaceAt, liftPx, tileLift, edgeLift, levelAt, rampAt, refreshEdges,
  RAMP, EDGE, RELIEF_STEP, MAX_LEVEL,
} from '../src/game/relief.js';
import { liftedTile } from '../src/render/projection.js';
import { reliefTouches, RELIEF_SPILL } from '../src/render/relief.js';
import { Camera } from '../src/engine/camera.js';

globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };

let shared = null;
function boot() {
  if (!shared) {
    shared = new Game({ layout: 'singapore', wildTrees: false });
    shared.world.setRelief(buildRelief(shared.world, TERRACED_HILL));
  }
  return shared;
}
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Every tile reachable from `from` by side steps: walkable, and (with `cliffs`) allowed by the relief. */
function flood(world, from, cliffs) {
  const { width: w, height: h } = world;
  const seen = new Uint8Array(w * h), q = new Int32Array(w * h);
  let head = 0, tail = 0;
  seen[from.y * w + from.x] = 1; q[tail++] = from.y * w + from.x;
  while (head < tail) {
    const i = q[head++], x = i % w, y = (i - x) / w;
    for (const [dx, dy] of SIDES) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const j = ny * w + nx;
      if (seen[j] || world.isBlocked(nx, ny)) continue;
      if (cliffs && !world.stepOk(x, y, nx, ny)) continue;
      seen[j] = 1; q[tail++] = j;
    }
  }
  return seen;
}

test('both playable world layouts use level terrain and open elevation edges', () => {
  for (const layout of ['singapore', 'legacy']) {
    const { world } = new Game({ layout });
    assert.equal(world.relief, null);
    assert.equal(world.cliffEdges, null);
    const zone = world.zones.find((z) => z.name === 'Bukit Timah');
    assert.ok(zone);
    for (let y = zone.y0; y <= zone.y1; y++) for (let x = zone.x0; x <= zone.x1; x++) {
      assert.equal(world.heightAt(x, y), 0);
      assert.equal(world.rampAt(x, y), 0);
      assert.equal(world.cliffEdges?.[world.idx(x, y)] ?? 0, 0);
    }
    if (layout === 'singapore') {
      const { x, y } = world.boardwalk.entry;
      assert.equal(world.heightAt(x, y), 0, 'the Buloh boardwalk entry meets the land at ground level');
      assert.equal(world.isBlocked(x, y), false);
    }
  }
});

test('a configured hill fits three terraces inside its region', () => {
  const game = boot(), rel = game.world.relief;
  assert.ok(rel, 'the fixture builds relief');
  assert.deepEqual(rel.regions.map((r) => r.zone), ['Bukit Timah']);
  const zone = game.world.zones.find((z) => z.name === 'Bukit Timah');
  assert.ok(rel.x0 >= zone.x0 && rel.x1 <= zone.x1 && rel.y0 >= zone.y0 && rel.y1 <= zone.y1, 'the hill stays inside its region');
  const counts = [0, 0, 0, 0];
  for (let y = rel.y0; y <= rel.y1; y++) for (let x = rel.x0; x <= rel.x1; x++) counts[levelAt(rel, x, y)]++;
  for (let L = 1; L <= MAX_LEVEL; L++) assert.ok(counts[L] > 20, `terrace ${L} has room (${counts[L]} tiles)`);
  // A region's edges stay level ground (every way in and out untouched).
  for (let x = zone.x0; x <= zone.x1; x++) for (const y of [zone.y0, zone.y1]) assert.equal(levelAt(rel, x, y), 0);
});

test('the height map is the same every time it is made', () => {
  const { world } = boot();
  const again = buildRelief(world, TERRACED_HILL);
  assert.deepEqual([again.x0, again.y0, again.x1, again.y1], [world.relief.x0, world.relief.y0, world.relief.x1, world.relief.y1]);
  assert.ok(Buffer.from(again.level).equals(Buffer.from(world.relief.level)), 'same levels');
  assert.ok(Buffer.from(again.ramp).equals(Buffer.from(world.relief.ramp)), 'same stairs');
  assert.ok(Buffer.from(again.edges).equals(Buffer.from(world.relief.edges)), 'same cliffs');
});

test('cliffs are one level high and every stair joins its foot to the level above', () => {
  const { world } = boot(), rel = world.relief;
  let stairs = 0, northStairs = 0;
  for (let y = rel.y0; y <= rel.y1; y++) for (let x = rel.x0; x <= rel.x1; x++) {
    const L = levelAt(rel, x, y);
    for (const [dx, dy] of SIDES) assert.ok(Math.abs(levelAt(rel, x + dx, y + dy) - L) <= 1, `no two-level drop at ${x},${y}`);
    const r = rampAt(rel, x, y);
    if (!r) continue;
    stairs++;
    if (r === RAMP.N) northStairs++;
    const ux = x + (r === RAMP.E ? 1 : r === RAMP.W ? -1 : 0), uy = y + (r === RAMP.N ? -1 : r === RAMP.S ? 1 : 0);
    assert.equal(levelAt(rel, ux, uy), L + 1, `the stair at ${x},${y} climbs to the level above`);
    assert.ok(world.stepOk(x, y, ux, uy) && world.stepOk(ux, uy, x, y), 'up and down the stair');
    assert.ok(world.stepOk(x, y, 2 * x - ux, 2 * y - uy), 'off its foot onto the ground below');
  }
  assert.ok(stairs >= 6 && northStairs >= 6, `the terraces have flights of stairs (${stairs})`);
  // Somewhere a terrace's edge is a real cliff: no step up it.
  let cliffs = 0;
  for (let y = rel.y0; y <= rel.y1; y++) for (let x = rel.x0; x <= rel.x1; x++) {
    if (levelAt(rel, x, y - 1) === levelAt(rel, x, y) + 1 && !rampAt(rel, x, y)) {
      cliffs++;
      assert.equal(world.stepOk(x, y, x, y - 1), false, `no climbing the cliff at ${x},${y}`);
      assert.ok(rel.edges[y * rel.w + x] & EDGE.N);
    }
  }
  assert.ok(cliffs > 40, `there are cliff faces (${cliffs})`);
});

test('everything reachable before the hills is reachable after (and nothing changes its walls)', () => {
  const { world } = boot(), rel = world.relief;
  // The walls are untouched: a relief only blocks steps, never tiles.
  const flatWalls = new Game({ layout: 'singapore', wildTrees: false }).world;
  flatWalls.setRelief(null);
  assert.ok(Buffer.from(world.baseBlocked).equals(Buffer.from(flatWalls.baseBlocked)), 'the same tiles are walls');
  // From the region's station across the whole map: the same tiles either way.
  const st = world.stations.find((s) => s.id === 'bukit_timah');
  const from = world.isBlocked(st.x, st.y) ? { x: st.x, y: st.y + 1 } : st;
  assert.equal(world.heightAt(from.x, from.y), 0);
  const before = flood(world, from, false), after = flood(world, from, true);
  let lost = 0, onHill = 0;
  for (let i = 0; i < before.length; i++) {
    if (before[i] && !after[i]) lost++;
    if (after[i] && rel.level[i]) onHill++;
  }
  assert.equal(lost, 0, 'no tile was cut off');
  assert.ok(onHill > 300, `the terraces are reachable (${onHill} tiles)`);
  // In particular every monster, townsperson and gatherable thing of the region.
  const zone = world.zones.find((z) => z.name === 'Bukit Timah');
  const game = boot();
  const inZone = (o) => o.x >= zone.x0 && o.x <= zone.x1 && o.y >= zone.y0 && o.y <= zone.y1;
  const reachableBeside = (o) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const i = (o.y + dy) * world.width + o.x + dx;
      if (before[i] && !after[i]) return false;
      if (after[i]) return true;
    }
    return !SIDES.some(([dx, dy]) => before[(o.y + dy) * world.width + o.x + dx]);
  };
  for (const n of game.npcs.filter(inZone)) assert.ok(reachableBeside({ x: n.spawnX, y: n.spawnY }), `${n.npcId} at ${n.spawnX},${n.spawnY}`);
  for (const o of world.objects.filter(inZone)) assert.ok(reachableBeside(o), `${o.objId} at ${o.x},${o.y}`);
});

test('a path to the summit climbs by the stairs and never up a cliff', () => {
  const game = boot(), { world } = game, rel = world.relief;
  // The summit: a walkable level-3 tile; the start: level ground south of the hill.
  let top = null;
  for (let y = rel.y0; y <= rel.y1 && !top; y++) for (let x = rel.x0; x <= rel.x1 && !top; x++) {
    if (levelAt(rel, x, y) === 3 && !world.isBlocked(x, y)) top = { x, y };
  }
  const start = { x: Math.round((rel.x0 + rel.x1) / 2), y: rel.y1 + 3 };
  while (world.isBlocked(start.x, start.y)) start.x++;
  const cfg = game.pathCfg();
  assert.ok(cfg.edges, 'path searches see the cliffs');
  const path = findPath(cfg, start, top, { maxNodes: 40000 });
  assert.ok(path.length, 'the summit can be reached');
  let prev = start, climbed = 0;
  for (const s of path) {
    assert.ok(world.stepOk(prev.x, prev.y, s.x, s.y), `step ${prev.x},${prev.y} -> ${s.x},${s.y} is allowed`);
    if (world.heightAt(s.x, s.y) > world.heightAt(prev.x, prev.y)) { climbed++; assert.ok(world.rampAt(prev.x, prev.y), 'climbs only off a stair'); }
    prev = s;
  }
  assert.equal(climbed, 3, 'three terraces, three flights');
  // The same search through a cfg with no wall grid (the plain search) finds the same way.
  const plain = findPath({ width: cfg.width, height: cfg.height, isBlocked: cfg.isBlocked, edges: cfg.edges }, start, top, { maxNodes: 40000 });
  assert.deepEqual(plain, path);
  // And trip planning (walking to a tile) uses the stairs too.
  const trip = findTravelRoute(cfg, start, [top]);
  assert.ok(trip && trip.path.length);
  prev = start;
  for (const s of trip.path) { assert.ok(world.stepOk(prev.x, prev.y, s.x, s.y)); prev = s; }
});

test('pathfinding: a cliff with one stair (synthetic) is climbed only at the stair', () => {
  // A 7x5 map: rows 0..1 a level up, a cliff along row 1's south edge, a stair at (5, 2).
  const w = 7, h = 5;
  const rel = { w, h, x0: 0, y0: 0, x1: w - 1, y1: h - 1, level: new Uint8Array(w * h), ramp: new Uint8Array(w * h), edges: new Uint8Array(w * h) };
  for (let x = 0; x < w; x++) { rel.level[x] = 1; rel.level[w + x] = 1; }
  rel.ramp[2 * w + 5] = RAMP.N;
  refreshEdges(rel);
  const cfg = { width: w, height: h, isBlocked: () => false, grid: new Uint8Array(w * h), edges: rel.edges };
  const path = findPath(cfg, { x: 1, y: 4 }, { x: 1, y: 0 });
  assert.ok(path.some((s) => s.x === 5 && s.y === 2), 'goes by the stair');
  const plain = findPath({ width: w, height: h, isBlocked: () => false, edges: rel.edges }, { x: 1, y: 4 }, { x: 1, y: 0 });
  assert.deepEqual(plain, path, 'grid and plain searches agree');
  assert.deepEqual(findPath({ ...cfg, edges: null }, { x: 1, y: 4 }, { x: 1, y: 0 }).length, 4, 'without cliffs: straight up');
  // A stair's sides are walled; its foot and top are open.
  assert.equal(canStep(rel.level, rel.ramp, 2 * w + 5, 2 * w + 4, -1, 0), false);
  assert.equal(edgeOpen(rel.edges, w, 3 * w + 5, 0, -1), true);
  assert.equal(edgeOpen(rel.edges, w, 2 * w + 5, 0, -1), true);
  assert.equal(edgeOpen(rel.edges, w, 2 * w + 3, 0, -1), false, 'the cliff beside it');
  assert.equal(edgeOpen(rel.edges, w, 3 * w + 4, 1, -1), false, 'no cutting the stair\'s corner');
});

test('the hero cannot walk up a cliff face with the stick, and climbs a stair', () => {
  const game = boot(), { world } = game, rel = world.relief, p = game.player;
  // A cliff foot: level 0, walkable, with walkable level 1 straight north and no stair.
  let foot = null;
  for (let y = rel.y0 + 1; y <= rel.y1 && !foot; y++) for (let x = rel.x0 + 1; x < rel.x1 && !foot; x++) {
    const ok = (xx) => levelAt(rel, xx, y) === 0 && levelAt(rel, xx, y - 1) === 1 && !rampAt(rel, xx, y) && !world.isBlocked(xx, y) && !world.isBlocked(xx, y - 1);
    if (ok(x - 1) && ok(x) && ok(x + 1)) foot = { x, y };
  }
  assert.ok(foot, 'found a cliff foot');
  const place = (t) => { p.x = p.tx = p.fx = t.x; p.y = p.ty = p.fy = t.y; p._lx = t.x; p._ly = t.y; p.path = []; };
  place(foot);
  p.stick = { x: 0, y: -1 };
  for (let i = 0; i < 60; i++) p.update(33);
  p.stick = null;
  assert.equal(world.heightAt(p.x, p.y), 0, 'still at the foot');
  assert.ok(p.fy > foot.y - 0.5, 'pressed against the face, not over it');
  // A stair (two wide) from its foot climbs fine.
  let stair = null;
  for (let i = 0; i < rel.ramp.length && !stair; i++) if (rel.ramp[i] === RAMP.N && rel.ramp[i + 1] === RAMP.N) stair = { x: i % rel.w, y: Math.floor(i / rel.w) };
  place({ x: stair.x, y: stair.y + 1 });
  const L = world.heightAt(stair.x, stair.y);
  p.stick = { x: 0, y: -1 };
  for (let i = 0; i < 20; i++) p.update(33);
  p.stick = null;
  assert.equal(world.heightAt(p.x, p.y), L + 1, 'up the stair onto the terrace');
});

test('bodies are drawn lifted, rising smoothly up a stair', () => {
  const game = boot(), { world } = game, rel = world.relief;
  setActiveRelief(rel);   // (each new Game sets the relief bodies stand on: other tests made more)
  let stair = null;
  for (let i = 0; i < rel.ramp.length && !stair; i++) if (rel.ramp[i] === RAMP.N) stair = { x: i % rel.w, y: Math.floor(i / rel.w) };
  const L = world.heightAt(stair.x, stair.y), px = stair.x * TILE + TILE / 2;
  // Up the stair from its foot's middle to its top's middle: the height climbs from L to L + 1 without a jump.
  let last = surfaceAt(rel, px, (stair.y + 1) * TILE + TILE / 2);
  assert.equal(last, L);
  for (let k = 1; k <= 96; k++) {
    const h = surfaceAt(rel, px, (stair.y + 1) * TILE + TILE / 2 - k);
    assert.ok(h >= last && h - last < 0.05, 'climbs smoothly');
    last = h;
  }
  assert.equal(last, L + 1);
  assert.equal(liftPx(rel, px, stair.y * TILE + TILE / 2), (L + 0.5) * RELIEF_STEP, 'half way up mid-stair');
  assert.equal(tileLift(rel, stair.x, stair.y - 1), (L + 1) * RELIEF_STEP);
  // A walking body's render centre carries it: lifted (y up the screen) with `lift` saying how far.
  const n = game.npcs[0];
  const keep = { x: n.x, y: n.y, tx: n.tx, ty: n.ty, moving: n.moving, progress: n.progress };
  Object.assign(n, { x: stair.x, y: stair.y + 1, tx: stair.x, ty: stair.y, moving: true, progress: 0.5 });
  const c = n.renderCenter();
  assert.ok(Math.abs((c.lift || 0) - L * RELIEF_STEP) < 0.01, 'at the stair\'s foot edge, still at the foot\'s height');
  assert.ok(Math.abs(c.y + (c.lift || 0) - (stair.y + 1) * TILE) < 0.01, 'y is lifted by exactly that');
  n.progress = 0.75;
  const c2 = n.renderCenter();
  assert.ok((c2.lift || 0) > (c.lift || 0), 'rises as it climbs');
  Object.assign(n, keep);
  // Off the hills nothing is lifted.
  const pl = game.player, sp = world.spawnPoint;
  pl.x = pl.tx = pl.fx = sp.x; pl.y = pl.ty = pl.fy = sp.y; pl._lx = sp.x; pl._ly = sp.y;
  const p = pl.renderCenter();
  assert.equal(levelAt(rel, pl.x, pl.y), 0);
  assert.equal(p.lift || 0, 0);
});

test('a tap on a raised tile picks that tile (projection.js liftedTile)', () => {
  // Synthetic: one column, rows 0..5; row 3 is two levels up, row 4 a stair climbing north from level 1.
  const lv = [0, 0, 0, 2, 1, 0], rp = [0, 0, 0, 0, RAMP.N, 0];
  const S = RELIEF_STEP;
  const edge = (x, y, o) => {
    const L = lv[y] ?? 0, r = rp[y] ?? 0;
    o.n = (r === RAMP.N ? L + 1 : L) * S; o.s = L * S;
  };
  const at = (wy) => liftedTile(10, wy, edge, 3 * S + S, {}, TILE).y;
  assert.equal(at(3 * TILE + 16 - 2 * S), 3, 'the middle of the raised tile, as drawn');
  assert.equal(at(3 * TILE - 2), 3, 'its top reaches over the flat tile behind it');
  assert.equal(at(3 * TILE - 2 * S - 2), 2, 'the tile behind still shows above it');
  assert.equal(at(4 * TILE + 16 - 1.5 * S), 4, 'the stair, half way up');
  assert.equal(at(5 * TILE + 10), 5, 'flat ground in front');
  assert.equal(liftedTile(10, 70, () => ({ n: 0, s: 0 }), 0, {}, TILE).y, 2, 'no relief: the flat tile');
  // The camera, with the world's relief (flat view): a raised tile's drawn middle picks it.
  const { world } = boot(), rel = world.relief;
  let raised = null;
  for (let y = rel.y0; y <= rel.y1 && !raised; y++) for (let x = rel.x0; x <= rel.x1 && !raised; x++) {
    if (levelAt(rel, x, y) === 3 && !rampAt(rel, x, y + 1)) raised = { x, y };
  }
  const cam = new Camera();
  cam.resize(800, 600, 1);
  cam.cx = raised.x * TILE + TILE / 2; cam.cy = raised.y * TILE + TILE / 2;
  const sx = 400, sy = 300 - 3 * S;   // the screen point the tile's middle is drawn at
  assert.deepEqual(cam.screenToTile(sx, sy, rel), raised);
  assert.notDeepEqual(cam.screenToTile(sx, sy), raised, 'without the relief it would miss');
  assert.deepEqual(edgeLift(rel, raised.x, raised.y, {}), { n: 3 * S, s: 3 * S });
});

test('saved places stay put: spawn, respawn, stations and farm patches are level ground', () => {
  const { world } = boot();
  const flat = (p, what) => {
    assert.equal(world.heightAt(p.x, p.y), 0, what);
    for (const [dx, dy] of SIDES) assert.ok(world.stepOk(p.x, p.y, p.x + dx, p.y + dy), `${what}: no cliff beside it`);
  };
  flat(world.spawnPoint, 'spawn'); flat(world.respawnPoint, 'respawn');
  for (const st of world.stations) flat(st, st.id);
  for (const o of world.objects) if (o.def.type === 'farm' || o.def.type === 'bank' || o.def.footprint) flat(o, o.objId);
  // A save's tiles mean the same: no object moved (the relief never touches them).
  const rel = world.relief;
  world.setRelief(null);
  const snapshot = world.objects.map((o) => `${o.objId}@${o.x},${o.y}`).join('|');
  world.setRelief(buildRelief(world, TERRACED_HILL));
  assert.equal(world.objects.map((o) => `${o.objId}@${o.x},${o.y}`).join('|'), snapshot);
  world.setRelief(rel);
});

test('render: the chunks that bake raised ground (relief.js) are found by their box', () => {
  const { world } = boot(), rel = world.relief;
  assert.ok(reliefTouches(rel, rel.x0, rel.y0, rel.x0 + 1, rel.y0 + 1));
  assert.equal(reliefTouches(rel, 0, 0, 32, 32), false);
  assert.equal(reliefTouches(null, 0, 0, 1000, 1000), false);
  assert.ok(RELIEF_SPILL * TILE > MAX_LEVEL * RELIEF_STEP, 'the spill rows cover the highest lift');
  assert.ok(RELIEF_STEP * 1 < TILE / 2, 'a cliff never hides a body standing behind it');
});
