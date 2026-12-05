// Trees across the whole Singapore map (game/wildtrees.js): the old woodland
// look-alikes that couldn't be chopped are real trees now (or plainly scenery
// that says so), and wild trees grow in clumps on open ground everywhere.
import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game } from '../src/game/game.js';
import { TERRAIN } from '../src/data/world.js';
import { gatheringFits } from '../src/data/gatheringLayout.js';
import { wildTreeKind } from '../src/game/wildtrees.js';
import { loadGame, saveGame } from '../src/game/save.js';

const quietUi = () => new Proxy({}, { get: () => () => {} });
const boot = (opts = {}) => {
  const g = new Game({ layout: 'singapore', ...opts });
  g.ui = quietUi();
  return g;
};
// Built once and shared: each Singapore world takes a second or two to make.
const game = boot(), bare = boot({ wildTrees: false });
const wild = game.world.objects.filter((o) => o.wild);
const planted = wild.filter((o) => o.wasWalkable);
const key = (o) => `${o.objId}@${o.x},${o.y}`;

test('wild trees grow across the whole map, in most 50 x 50 stretches of open ground', () => {
  const W = game.world, w = W.width, h = W.mapHeight;
  assert.ok(planted.length > 1500, `${planted.length} wild trees planted`);
  let blocks = 0, wooded = 0;
  for (let by = 0; by < h; by += 50) for (let bx = 0; bx < w; bx += 50) {
    let natural = 0;
    for (let y = by; y < Math.min(h, by + 50); y++) for (let x = bx; x < Math.min(w, bx + 50); x++) {
      const t = W.terrain[y * w + x], z = W.zoneAt(x, y);
      // (Endgame regions keep to their surveyed endgame groves.)
      if ((t === TERRAIN.GRASS || t === TERRAIN.DARKGRASS) && !z?.wilderness && !z?.instance && !(z?.lo >= 290)) natural++;
    }
    if (natural < 500) continue;
    blocks++;
    if (W.objectsIn(bx, by, bx + 49, by + 49).some((o) => o.def.type === 'tree')) wooded++;
  }
  assert.ok(wooded >= blocks * 0.95, `${wooded} of ${blocks} stretches of open ground have trees`);
  // Thicker on the dark forest floor than on open grass (counting the woods' own trees).
  const trees = W.objects.filter((o) => o.def.type === 'tree');
  const share = (t) => trees.filter((o) => W.terrainAt(o.x, o.y) === t).length
    / W.terrain.filter((v, i) => v === t && i < w * h).length;
  assert.ok(share(TERRAIN.DARKGRASS) > share(TERRAIN.GRASS) * 1.5);
});

test('wild trees stand on grass, clear of water, roads, plazas, towns and buildings, and suit their region', () => {
  const W = game.world;
  for (const o of wild) {
    const label = `${key(o)} in ${W.zoneAt(o.x, o.y)?.name || 'Singapore'}`;
    const zone = W.zoneAt(o.x, o.y);
    assert.equal(o.def.type, 'tree', label);
    assert.ok([TERRAIN.GRASS, TERRAIN.DARKGRASS].includes(W.terrainAt(o.x, o.y)), `${label} is on grass`);
    assert.equal(W.objectAt(o.x, o.y), o, `${label} has its tile to itself`);
    assert.ok(!zone?.wilderness && !zone?.instance && !['Kampong Glam', 'Chinatown'].includes(zone?.name), `${label} is out of town`);
    assert.ok(gatheringFits(o.def, zone) && o.def.level <= 99, `${label} suits the region's level`);
    assert.ok(!(o.def.level > 25 && Math.abs(o.x - W.spawnPoint.x) + Math.abs(o.y - W.spawnPoint.y) < 30), `${label}: low trees by the start`);
    assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !W.isBlocked(o.x + a, o.y + b)), `${label} can be walked up to`);
  }
  for (const o of planted) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const t = W.terrainAt(o.x + dx, o.y + dy);
      assert.ok(![TERRAIN.WATER, TERRAIN.PATH, TERRAIN.WOOD, TERRAIN.STONE].includes(t), `${key(o)} keeps a tile clear of roads and water`);
      assert.ok(!W.isBlocked(o.x + dx, o.y + dy), `${key(o)} keeps a tile clear all round`);
    }
    for (const [x0, y0, x1, y1] of W.towns) assert.ok(o.x < x0 || o.x > x1 || o.y < y0 || o.y > y1, `${key(o)} is outside the towns`);
  }
  // A new player's first walk out of town passes plain trees only.
  const start = W.spawnPoint, nearStart = planted.filter((o) => Math.abs(o.x - start.x) + Math.abs(o.y - start.y) < 45);
  assert.ok(nearStart.length >= 10, `${nearStart.length} wild trees by the start`);
  assert.ok(nearStart.every((o) => o.objId === 'tree'));
  // The level bands: plain trees near the start, the better kinds further out.
  assert.equal(wildTreeKind({ name: 'Bukit Timah' }, 0.9), 'tree');
  assert.equal(wildTreeKind({ name: 'Mandai Rainforest', lo: 150 }, 0.5), 'magic_tree');
  assert.equal(wildTreeKind({ name: 'The Celestial Peaks', lo: 360 }, 0.5), null);
  assert.equal(wildTreeKind({ name: 'The Wilderness', wilderness: true }, 0.5), null);
});

test('the trees preserve stations, ferries, residents and established worksite locations', () => {
  // For seeded nodes, check the original work bookmark when spacing nudges them.
  const bookmark = (o) => key({ objId: o.objId, ...(o.gatheringOrigin || o) });
  const now = new Set(game.world.objects.flatMap((o) => [key(o), bookmark(o)]));
  const gone = bare.world.objects.filter((o) => o.objId !== 'forest_tree' && !now.has(key(o)) && !now.has(bookmark(o))).map(key);
  assert.deepEqual(gone, []);
  assert.deepEqual(game.npcs.map((n) => `${n.npcId}@${n.x},${n.y}`), bare.npcs.map((n) => `${n.npcId}@${n.x},${n.y}`));
  assert.deepEqual(game.home.origin, bare.home.origin);
  // No wild tree crowds a station, a ferry, the spawn or a person's spot.
  const W = game.world;
  const spots = [W.spawnPoint, W.respawnPoint, ...W.stations, ...W.ferryLinks.flatMap(({ from, to }) => [from, to])];
  for (const o of planted) {
    for (const p of spots) assert.ok(Math.max(Math.abs(o.x - p.x), Math.abs(o.y - p.y)) > 4, `${key(o)} is clear of ${p.x},${p.y}`);
    // Townsfolk keep the ground they stroll; a monster the tiles round its spawn.
    for (const n of game.npcs) {
      const clear = n.def?.attackable ? 1 : 2 + (n.wander || 0);
      assert.ok(Math.max(Math.abs(o.x - n.spawnX), Math.abs(o.y - n.spawnY)) > clear, `${key(o)} is clear of ${n.npcId}`);
    }
  }
  // Every station and ferry is reached from the same ground as before.
  const before = new Map(), after = new Map();
  for (const p of spots) {
    const k = `${p.x},${p.y}`;
    before.set(k, bare.world._walkComponent(p)); after.set(k, W._walkComponent(p));
  }
  const groups = (m) => [...m.keys()].map((k) => [...m.keys()].filter((j) => m.get(j) === m.get(k)).join(' ')).join('|');
  assert.equal(groups(after), groups(before));
});

test('the map is the same on every load', () => {
  const again = boot();
  assert.deepEqual(again.world.objects.filter((o) => o.wild).map(key), wild.map(key));
});

test('woodland that looked choppable is a real tree now, or plainly scenery that says why', () => {
  const W = game.world;
  const before = bare.world.objects.filter((o) => o.objId === 'forest_tree');
  const left = W.objects.filter((o) => o.objId === 'forest_tree');
  assert.ok(before.length > 2000);
  assert.ok(left.length < before.length * 0.4, `${left.length} of ${before.length} left as woodland`);
  const converted = wild.filter((o) => !o.wasWalkable);
  assert.equal(converted.length + left.length, before.length);
  for (const o of converted) assert.equal(bare.world.objectAt(o.x, o.y)?.objId, 'forest_tree', `${key(o)} was woodland`);
  // What stays is darker than a choppable tree, and says what it is.
  for (const o of left) {
    assert.ok(o.def.tint && o.def.examine, 'woodland is tinted and examinable');
    const z = W.zoneAt(o.x, o.y);
    const reachable = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !W.isBlocked(o.x + a, o.y + b));
    // (A grove's or resource zone's count of trees is left as it was.)
    const worksite = [...W.groves, ...W.resourceZones].some((a) => o.x >= a.x0 - 1 && o.x <= a.x1 + 1 && o.y >= a.y0 - 1 && o.y <= a.y1 + 1);
    // (Where only magic trees fit, some woodland stays, so the woods keep their mix.)
    assert.ok(!reachable || worksite || z?.wilderness || z?.lo >= 150, `woodland at ${o.x},${o.y} in ${z?.name} could have been a tree`);
  }
  // The Interact button beside a palm or old woodland examines it.
  for (const id of ['palm', 'forest_tree']) {
    const g = boot();
    const said = [];
    g.msg = (t) => said.push(t);
    const o = g.world.objects.find((p) => p.objId === id && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !g.world.isBlocked(p.x + a, p.y + b))
      && g.world.objectsIn(p.x - 3, p.y - 3, p.x + 3, p.y + 3).every((q) => q === p || !q.def.verb) && !g.npcs.some((n) => Math.abs(n.x - p.x) <= 3 && Math.abs(n.y - p.y) <= 3));
    assert.ok(o, `a ${id} on its own`);
    const [a, b] = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => !g.world.isBlocked(o.x + dx, o.y + dy));
    g._placePlayer(o.x + a, o.y + b);
    assert.deepEqual(g._interactLabel(g._findInteract()), ['Examine', o.def.name]);
    g.interact();
    assert.ok(said.includes(o.def.examine), `examining a ${id} says what it is`);
    assert.match(o.def.examine, /Not for (chopping|felling)/);
  }
});

test('a converted woodland tree can be chopped', () => {
  const g = boot();
  g.start(); g.chooseClass('rogue');
  g.inventory.add('bronze_axe', 1);
  g.npcs = g.npcs.filter((n) => !n.def?.attackable);   // no monster to interrupt the chopping
  const o = g.world.objects.find((t) => t.wild && !t.wasWalkable && t.objId === 'tree');
  assert.ok(o, 'a plain tree that was woodland');
  const [a, b] = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => !g.world.isBlocked(o.x + dx, o.y + dy));
  g._placePlayer(o.x + a, o.y + b);
  assert.equal(g._interactLabel(g._findInteract())[0], o.def.verb);
  const logs = () => g.inventory.count('logs');
  g.defaultObjectAction(o);
  for (let i = 0; i < 200 && !logs(); i++) g.update(600);
  assert.ok(logs() > 0, 'chopping it gives logs');
});

test('a save standing where a wild tree now grows loads beside it', () => {
  const data = new Map();
  globalThis.localStorage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) };
  const old = boot({ wildTrees: false });
  old.start(); old.chooseClass('rogue');
  const spot = planted.find((o) => !old.world.isBlocked(o.x, o.y));
  old._placePlayer(spot.x, spot.y);
  assert.equal(saveGame(old), true);
  const g = boot();
  assert.equal(loadGame(g), true);
  assert.ok(!g.world.isBlocked(g.player.x, g.player.y), 'not stuck in a trunk');
  assert.ok(Math.max(Math.abs(g.player.x - spot.x), Math.abs(g.player.y - spot.y)) <= 2, 'right beside it');
});
