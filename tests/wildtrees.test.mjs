// The seeded wild planting pass keeps its clearance rules. Once placement
// finishes, every visible woodland marker or palm must be a working tree.
import './seed.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveWoodcut } from '../src/game/skilling.js';
import { worldArtMax } from '../src/render/sprites.js';
import { districtGardens } from '../src/render/districtscenery.js';
import { parkLane } from '../src/render/rail/streetscape.js';
import { Game } from '../src/game/game.js';
import { TERRAIN } from '../src/data/world.js';
import { gatheringFits } from '../src/data/gatheringLayout.js';
import { wildTreeKind } from '../src/game/wildtrees.js';
import { loadGame, saveGame } from '../src/game/save.js';
import { ADDITIONAL_RECLAIM_SITES } from '../src/data/freeganism.js';
import { POTTERY_DIG_IDS } from '../src/data/archaeology.js';
import { DIVE_SPOTS } from '../src/data/diving.js';

const quietUi = () => new Proxy({}, { get: () => () => {} });
const boot = (opts = {}) => {
  const g = new Game({ layout: 'singapore', ...opts });
  g.ui = quietUi();
  return g;
};
// Built once and shared: each Singapore world takes a second or two to make.
const game = boot(), bare = boot({ wildTrees: false });
const wild = game.world.objects.filter((o) => o.wild);
const seeded = wild.filter((o) => !o.woodland && !o.streetTree);
const planted = seeded.filter((o) => o.wasWalkable);
const markers = new Set(['forest_tree', 'palm', 'leaning_palm']);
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
  for (const o of seeded) {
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
  // The sharing shelves, pottery digs and coastal reefs of #1186 are placed last,
  // on the finished map's open ground (game.js finalWorksiteApproaches), so where
  // they stand depends on the trees: they are counted, not pinned to the bare map.
  const lastPlaced = new Set([...ADDITIONAL_RECLAIM_SITES.map((s) => s.objId), ...POTTERY_DIG_IDS,
    ...DIVE_SPOTS.filter((s) => s.bank).map((s) => s.id)]);
  const count = (world, id) => world.objects.filter((o) => o.objId === id).length;
  for (const id of lastPlaced) assert.equal(count(game.world, id), count(bare.world, id), `${id} is placed with the trees too`);
  const gone = bare.world.objects.filter((o) => !markers.has(o.objId) && !lastPlaced.has(o.objId)
    && !now.has(key(o)) && !now.has(bookmark(o))).map(key);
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

test('street trees use the painted districts and keep the cycling and walking surfaces open', () => {
  const w = game.world, view = districtGardens(w, game.npcs);
  const trees = w.objects.filter(o => o.streetTree);
  assert.equal(bare.world.objects.some(o => o.streetTree), false);
  assert.ok(trees.some(o => w.zoneAt(o.x, o.y)?.mrt));
  assert.ok(trees.some(o => !w.zoneAt(o.x, o.y)?.mrt));
  const lanes = view.places.filter(p => p.design === parkLane);
  assert.ok(lanes.some(p => trees.filter(o => Math.abs(o.x-p.x) <= 3 &&
    o.y < p.y && o.y >= p.y-4).length >= 3), 'a cycle path has a stand of three live trees');
  const paved = new Set();
  for (const { tiles, plaza } of view.courts) {
    for (const i of tiles.keys()) paved.add(i);
    if (plaza) for (const { tx, ty } of plaza.tiles) paved.add(w.idx(tx, ty));
  }
  for (const p of view.places) assert.ok(!w.objectAt(p.x,p.y)?.streetTree);
  for (const o of trees) {
    const { x, y } = o;
    assert.ok(o.wild && o.wasWalkable && !o.def.blocking && !w.isBlocked(x,y), key(o));
    assert.equal(w.objectAt(x,y), o);
    assert.equal(o.def.skill, 'woodcutting');
    assert.ok(gatheringFits(o.def, w.zoneAt(x,y)), key(o));
    assert.ok([TERRAIN.GRASS, TERRAIN.DARKGRASS, TERRAIN.SAND].includes(w.terrainAt(x,y)), key(o));
    assert.ok(!paved.has(w.idx(x,y)) && !w.boardwalkAt(x,y) && !w.gatheringNodeAtOrigin(x,y), key(o));
  }
});

test('all visible woodland and palms have reachable Woodcutting actions in both layouts', () => {
  const before = bare.world.objects.filter(o => markers.has(o.objId));
  assert.ok(before.length > 2000);
  for (const marker of before) {
    const o = game.world.objectAt(marker.x, marker.y);
    assert.ok(o && (o.def.type === 'tree' || o.objId === 'bush'), key(marker));
    assert.ok(o.def.blocking, `${key(marker)} keeps the original collision`);
  }
  for (const w of [game.world, boot({ layout: 'legacy' }).world]) {
    assert.ok(w.objects.some(o => o.woodland === 'palm'), `${w.layout} has palms`);
    for (const o of w.objects) {
      assert.ok(!markers.has(o.objId), `unconverted marker ${key(o)}`);
      if (o.def.type === 'scenery') assert.ok(!o.art?.startsWith('tree-'), key(o));
      if (!o.wild) continue;
      assert.equal(w.objectAt(o.x, o.y), o, key(o));
      assert.equal(o.def.type, 'tree');
      assert.equal(o.def.skill, 'woodcutting');
      assert.equal(o.def.tool, 'axe');
      assert.equal(o.def.verb, 'Chop down');
      assert.ok(o.def.gives && o.def.xp > 0 && o.def.respawn > 0);
      assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) =>
        !w.isBlocked(o.x + dx, o.y + dy) && w.stepOk(o.x + dx, o.y + dy, o.x, o.y)), key(o));
    }
  }
});

test('palms grant logs and XP, leave a stump, then regrow their original crown', () => {
  const g = boot();
  g.start(); g.chooseClass('rogue');
  g.inventory.add('bronze_axe', 1);
  for (const id of ['palm', 'leaning_palm']) {
    const o = g.world.objects.find(t => t.woodland === id);
    assert.ok(o, `a reachable ${id}`);
    assert.equal(o.art, `obj-${id}`);
    const mature = worldArtMax(o);
    const xp = g.skills.xp.woodcutting, logs = g.inventory.count('logs');
    o.logsLeft = 1;
    resolveWoodcut(g, { obj: o });
    assert.ok(g.skills.xp.woodcutting > xp);
    assert.equal(g.inventory.count('logs'), logs + 1);
    assert.equal(o.depleted, true);
    assert.ok(worldArtMax(o)[1] < mature[1]);
    for (let i = 0; i < o.def.respawn; i++) g.world.tick();
    assert.equal(o.depleted, false);
    assert.deepEqual(worldArtMax(o), mature);
  }
});

test('a converted woodland tree can be chopped', () => {
  const g = boot();
  g.start(); g.chooseClass('rogue');
  g.inventory.add('bronze_axe', 1);
  g.npcs = g.npcs.filter((n) => !n.def?.attackable);   // no monster to interrupt the chopping
  const o = g.world.objects.find((t) => t.wild && !t.wasWalkable && !t.woodland && t.objId === 'tree');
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
