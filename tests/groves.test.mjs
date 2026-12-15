// Groves: patches thick with one kind of tree (src/data/groves.js), placed
// after the rest of the world. Checks they're there, one kind each and dense,
// that every tree can be reached and nothing was cut off, that nothing placed
// before them moved, and that the Woodcutting guide and the walk-in message
// name them.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { buildWorld, TERRAIN } from '../src/data/world.js';
import { WILDLIFE_BOSS_IDS, WILDLIFE_MONSTER_IDS } from '../src/data/npcs.js';
import { GROVE_PLAN, QUARRY_PLAN } from '../src/data/groves.js';
import { REGIONAL_WORKSITES } from '../src/data/islandTrades.js';
import { ISLAND_GATHERING_SITES } from '../src/game/islandGatheringSites.js';
import { OBJECTS } from '../src/data/objects.js';
import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { findPath } from '../src/engine/pathfinding.js';
import { groveList } from '../src/game/skillguide.js';
import { ESSENCE_DEPOSITS } from '../src/data/enchanting.js';
import { groveAt, groveSummary } from '../src/game/resourcezones.js';
import { resourceLevel } from '../src/data/resourcelevels.js';
import { xpForLevel } from '../src/data/xp.js';

const data = buildWorld();
const bare = buildWorld({ groves: false });
// The tree groves (the world's list also holds the quarries, kind 'quarry').
const treeGroves = data.groves.filter((g) => g.kind !== 'quarry');
const quarries = data.groves.filter((g) => g.kind === 'quarry');
const zoneAt = (x, y) => data.zones.find((z) => x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1)?.name;
const inBox = (g, o, m = 0) => o.x >= g.x0 - m && o.x <= g.x1 + m && o.y >= g.y0 - m && o.y <= g.y1 + m;

function boot() {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  clearSave();
  const g = new Game();
  g.start();
  g.chooseClass('swordsman');
  g.npcs = g.npcs.filter((n) => !n.attackable);   // nothing wanders up and starts a fight
  return g;
}

// Every tile you can walk to from Kampong Glam's plaza (4-way, as the groves were checked).
function reachable(w) {
  const W = w.width, H = w.height, blocked = new Uint8Array(W * H), seen = new Uint8Array(W * H);
  for (const o of w.objects) {
    const def = OBJECTS[o.objId];
    if (!def?.blocking) continue;
    const [fw, fd] = def.footprint || [1, 1];
    for (let dy = 0; dy < fd; dy++) for (let dx = 0; dx < fw; dx++) if (o.x + dx < W && o.y - dy >= 0) blocked[(o.y - dy) * W + o.x + dx] = 1;
  }
  const q = [55 * W + 58];
  seen[q[0]] = 1;
  while (q.length) {
    const k = q.pop(), x = k % W, y = (k - x) / W;
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      const nk = ny * W + nx;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen[nk] || blocked[nk] || w.terrain[nk] === TERRAIN.WATER) continue;
      seen[nk] = 1; q.push(nk);
    }
  }
  return seen;
}

test('groves: every planned grove is placed, one or two a region, with mid, high and endgame trees among them', () => {
  assert.ok(GROVE_PLAN.length >= 12 && GROVE_PLAN.length <= 20, `${GROVE_PLAN.length} planned`);
  assert.deepEqual(treeGroves.map((g) => g.id).sort(), GROVE_PLAN.map((p) => p.id).sort(), 'all of them placed');
  const per = {};
  for (const g of treeGroves) per[g.region] = (per[g.region] || 0) + 1;
  assert.ok(Object.keys(per).length >= 12, `${Object.keys(per).length} regions have one`);
  assert.ok(Object.values(per).every((n) => n <= 2), 'no more than two a region');
  const kinds = new Set(treeGroves.map((g) => g.objId));
  for (const id of ['oak', 'willow', 'teak', 'yew_tree', 'magic_tree', 'tembusu', 'seraya_tree', 'meranti_tree', 'chengal_tree', 'starfall_banyan', 'moonlit_kapok', 'keramat_tree']) {
    assert.ok(kinds.has(id), `a grove of ${id}`);
  }
  assert.equal(new Set(treeGroves.map((g) => g.name)).size, treeGroves.length, 'each has its own name');
  const total = treeGroves.reduce((s, g) => s + g.count, 0);
  assert.ok(total >= 200 && total <= 450, `${total} trees in all: a modest number to draw`);
});

test('each grove is one kind of tree, packed thick, inside its region on open grass', () => {
  for (const g of treeGroves) {
    const plan = GROVE_PLAN.find((p) => p.id === g.id);
    assert.equal(g.objId, plan.tree);
    // Nothing you use stands in or just round the patch but its own trees.
    const near = data.objects.filter((o) => OBJECTS[o.objId]?.verb && inBox(g, o, 1));
    assert.ok(near.every((o) => o.objId === g.objId), `${g.name}: only ${g.objId} (found ${[...new Set(near.map((o) => o.objId))]})`);
    const trees = near.filter((o) => o.objId === g.objId);
    assert.equal(trees.length, g.count);
    assert.ok(g.count >= 16 && g.count <= 36, `${g.name}: ${g.count} trees`);
    // At least one tree every four tiles of its patch: far thicker than the woods round it.
    const area = (g.x1 - g.x0 + 1) * (g.y1 - g.y0 + 1);
    assert.ok(g.count * 4 >= area, `${g.name} is dense (${g.count} in ${area} tiles)`);
    const around = data.objects.filter((o) => o.objId === g.objId && !inBox(g, o, 1) && Math.abs(o.x - g.cx) <= 15 && Math.abs(o.y - g.cy) <= 15).length;
    // ...and many times thicker with its kind than the 31 x 31 tiles round it.
    const ring = 31 * 31 - (g.x1 - g.x0 + 3) * (g.y1 - g.y0 + 3);
    assert.ok(g.count / area >= 10 * (around / ring), `${g.name}: ${g.count} trees, ${around} more of its kind scattered round it`);
    for (const t of trees) {
      assert.equal(zoneAt(t.x, t.y), g.region, `${g.name}'s tree at ${t.x},${t.y} is in ${g.region}`);
      assert.ok([TERRAIN.GRASS, TERRAIN.DARKGRASS].includes(data.terrain[t.y * data.width + t.x]), 'on grass');
    }
    // Off the roads: no path or boardwalk in the patch or its ring.
    for (let y = g.y0 - 1; y <= g.y1 + 1; y++) for (let x = g.x0 - 1; x <= g.x1 + 1; x++) {
      assert.ok(![TERRAIN.PATH, TERRAIN.WOOD].includes(data.terrain[y * data.width + x]), `${g.name} keeps off the road at ${x},${y}`);
    }
    assert.ok(!data.npcSpawns.some((s) => trees.some((t) => t.x === s.x && t.y === s.y)), `${g.name}: no tree on a spawn`);
    assert.ok(!data.resourceZones.some((z) => g.x1 >= z.x0 - 2 && g.x0 <= z.x1 + 2 && g.y1 >= z.y0 - 2 && g.y0 <= z.y1 + 2), `${g.name} is clear of the resource zones`);
  }
});

test('the groves cut nothing off: every tile you could walk to still can be, and every tree has open ground beside it', () => {
  const before = reachable(bare), after = reachable(data);
  const treeAt = new Set(data.groves.flatMap((g) => data.objects.filter((o) => o.objId === g.objId && inBox(g, o)).map((o) => o.y * data.width + o.x)));
  let lost = 0;
  // (Archaeology's restoration bench stands after the groves on a tile of its own, beside the curator: digsites.js.)
  for (const o of data.objects) if (o.objId === 'restoration_bench') treeAt.add(o.y * data.width + o.x);
  for (let k = 0; k < before.length; k++) if (before[k] && !after[k] && !treeAt.has(k)) lost++;
  assert.equal(lost, 0, 'no tile cut off');
  for (const k of treeAt) {
    assert.ok(before[k], 'each tree stands where you could walk before');
    assert.ok([1, -1, data.width, -data.width].some((d) => after[k + d]), `the tree at ${k % data.width},${Math.floor(k / data.width)} can be reached`);
  }
});

test('nothing placed before the groves moved: the world without them is the same, bar the trees', () => {
  assert.deepEqual(data.terrain, bare.terrain);
  // The museum curator and the wildlife lairs are placed after the groves.
  const afterGroves = new Set(['museum_curator', ...WILDLIFE_BOSS_IDS, ...WILDLIFE_MONSTER_IDS]);
  const early = (w) => w.npcSpawns.filter((s) => !afterGroves.has(s.npcId));
  assert.deepEqual(early(data), early(bare));
  assert.deepEqual(data.landmarks, bare.landmarks);
  assert.deepEqual(data.resourceZones, bare.resourceZones);
  // Transit Road is hand-built after the seeded passes in both versions.
  const townStart = (w) => w.objects.findIndex((o) => o.displayName === 'Transit Road Flats');
  const beforeTown = townStart(data), bareBeforeTown = townStart(bare);
  assert.ok(beforeTown > 0 && bareBeforeTown > 0);
  assert.deepEqual(data.objects.slice(beforeTown), bare.objects.slice(bareBeforeTown), 'the same Transit Road scenery');
  assert.deepEqual(data.objects.slice(0, bareBeforeTown), bare.objects.slice(0, bareBeforeTown), 'every earlier object where it was, in the same order');
  // (Diving's reefs, then Archaeology's dig sites and bench, come after the groves
  // and quarries: divereefs.js, digsites.js.)
  const LATE = new Set(['dive', 'dig', 'restore']);
  const added = data.objects.slice(bareBeforeTown, beforeTown).filter((o) => !LATE.has(OBJECTS[o.objId]?.type));
  assert.equal(added.length, data.groves.reduce((s, g) => s + g.count, 0), 'only the groves\' trees were added');
  assert.ok(data.objects.slice(bareBeforeTown + added.length, beforeTown).every((o) => LATE.has(OBJECTS[o.objId]?.type)), 'and the reefs and dig sites after them');
  assert.deepEqual(bare.groves, []);
});

test('the Woodcutting guide lists the groves; walking into one says what grows there; a grove tree can be walked to from town', () => {
  const g = boot();
  const list = groveList(g);
  assert.deepEqual(list.map((row) => row.name).sort(),
    [...treeGroves.map((grove) => grove.name), 'Kampong Gelam Grove', 'Buloh Sea Apple Grove',
      'Buloh Jelutong Stand', 'Kranji Keruing Woods', 'Rift Empyrean Fig Grove',
      ...ISLAND_GATHERING_SITES.filter(s => s.kind === 'grove').map(s => s.name),
      ...REGIONAL_WORKSITES.filter((s) => s.name && OBJECTS[s.objId].type === 'tree').map((s) => s.name)].sort());
  for (let i = 1; i < list.length; i++) assert.ok(list[i].level >= list[i - 1].level, 'lowest tree first');
  const yew = list.find((r) => r.objId === 'yew_tree');
  assert.match(yew.text, new RegExp(`^Tekong Yew Grove: \\d+ yew trees \\(level ${resourceLevel(60)}\\), Tekong Badlands$`));
  for (const r of list) assert.ok(r.text.includes(r.name) && r.text.includes(r.region) && r.text.includes(r.tree.toLowerCase()), r.text);

  const gr = g.world.groves.find((x) => x.objId === 'oak');
  assert.equal(groveAt(g.world, gr.cx, gr.cy), gr);
  assert.match(groveSummary(gr), new RegExp(`^Ubin Oak Grove: \\d+ oak trees, Woodcutting ${resourceLevel(15)}$`));
  const said = [];
  g.bus.on('chat', (m) => said.push(m.text));
  g.player.x = g.player.tx = gr.x0 - 1; g.player.y = g.player.ty = gr.y0 - 1;
  for (let i = 0; i < 2; i++) g.update(600);
  assert.ok(said.some((t) => t.startsWith('You enter Ubin Oak Grove:')), said.join(' | '));

  // A sample tree of each grove, by the game's own pathfinding.
  const cfg = g.pathCfg();
  for (const x of g.world.groves) {
    const node = g.world.objects.find(o => o.objId === x.objId && inBox(x, o));
    assert.ok(node && findPath(cfg, { x: 58, y: 55 }, node, { reachAdjacent: true, maxNodes: 300000 }).length > 0, `${x.name} can be walked to`);
  }
});

test('auto gather in a grove moves from tree to tree of the grove', () => {
  const g = boot();
  const gr = g.world.groves.find((x) => x.objId === 'oak');
  g.skills.xp.woodcutting = xpForLevel(resourceLevel(25));   // well past the oak's level (tier 15)
  if (!g.inventory.has('bronze_axe')) g.inventory.add('bronze_axe', 1);
  const start = g.world.objectAt(gr.x0, gr.y0);
  g.player.x = g.player.tx = gr.x0 - 1; g.player.y = g.player.ty = gr.y0;
  g.toggleAutoGather(true);
  g.defaultObjectAction(start);
  // (A tree holds 10-20 logs now, skilling.js TREE_LOGS: felling one takes a
  // dozen ticks or so, and an oak regrows in 14, so auto gather can work round
  // the same three oaks of the grove for ever. Three is enough to show it moves.)
  const felled = new Set();
  for (let i = 0; i < 1500 && felled.size < 3; i++) {
    g.update(600);
    for (const o of g.world.objects) if (o.objId === 'oak' && o.depleted) felled.add(o);
    for (const sl of g.inventory.slots) if (sl && sl.id === 'oak_logs') g.inventory.remove('oak_logs', sl.qty);
  }
  assert.ok(felled.size >= 3, `felled ${felled.size} oaks`);
  for (const o of felled) assert.ok(inBox(gr, o), `the oak at ${o.x},${o.y} is one of the grove's`);
});

test('quarries: every planned quarry is placed, each thick with one kind of rock in its own region, off the roads, and reachable', () => {
  assert.deepEqual(quarries.map((q) => q.id).sort(), QUARRY_PLAN.map((p) => p.id).sort(), 'all of them placed');
  for (const id of ['copper_rock', 'tin_rock', 'iron_rock', 'coal_rock', 'gold_rock', 'mithril_rock', 'adamantite_rock', 'runite_rock']) {
    assert.ok(quarries.some((q) => q.objId === id), `a quarry of ${id}`);
  }
  for (const q of quarries) {
    const plan = QUARRY_PLAN.find((p) => p.id === q.id);
    assert.equal(q.objId, plan.rock);
    assert.equal(OBJECTS[q.objId].type, 'rock');
    const near = data.objects.filter((o) => OBJECTS[o.objId]?.verb && inBox(q, o, 1));
    assert.ok(near.every((o) => o.objId === q.objId), `${q.name}: only ${q.objId}`);
    assert.equal(near.length, q.count);
    assert.ok(q.count >= 9 && q.count <= 36, `${q.name}: ${q.count} rocks`);
    const area = (q.x1 - q.x0 + 1) * (q.y1 - q.y0 + 1);
    assert.ok(q.count * 4 >= area, `${q.name} is dense`);
    for (const t of near) assert.equal(zoneAt(t.x, t.y), q.region, `${q.name}'s rock at ${t.x},${t.y} is in ${q.region}`);
    for (let y = q.y0 - 1; y <= q.y1 + 1; y++) for (let x = q.x0 - 1; x <= q.x1 + 1; x++) {
      assert.ok(![TERRAIN.PATH, TERRAIN.WOOD].includes(data.terrain[y * data.width + x]), `${q.name} keeps off the road at ${x},${y}`);
    }
    assert.ok(!data.npcSpawns.some((s) => near.some((t) => t.x === s.x && t.y === s.y)), `${q.name}: no rock on a spawn`);
    assert.ok(!data.resourceZones.some((z) => q.x1 >= z.x0 - 2 && q.x0 <= z.x1 + 2 && q.y1 >= z.y0 - 2 && q.y0 <= z.y1 + 2), `${q.name} is clear of the resource zones`);
  }
  // Placed after the groves, so the groves are just where they were without quarries.
  assert.equal(treeGroves.length, GROVE_PLAN.length);
});

test('the Mining guide lists the quarries, walking into one says so, and the Woodcutting guide keeps to the groves', () => {
  const g = boot();
  const qs = groveList(g, 'quarry');
  const regionalMines = REGIONAL_WORKSITES.filter((s) => s.name && OBJECTS[s.objId].type === 'rock');
  const islandMines = ISLAND_GATHERING_SITES.filter(s => s.kind === 'quarry');
  assert.equal(qs.length, quarries.length + ESSENCE_DEPOSITS.length + 3 + regionalMines.length + islandMines.length);
  assert.ok(qs.every((r) => OBJECTS[r.objId].type === 'rock'), 'the Mining list is rocks');
  assert.ok(groveList(g).every((r) => OBJECTS[r.objId].type === 'tree'), 'the Woodcutting list is trees');
  const q = g.world.groves.find((x) => x.kind === 'quarry' && x.objId === 'adamantite_rock');
  assert.match(groveSummary(q), new RegExp(`^Tuas Adamant Quarry: \\d+ adamantite rocks, Mining ${resourceLevel(70)}$`));
  const cfg = g.pathCfg();
  for (const x of g.world.groves.filter((x) => x.kind === 'quarry')) {
    const node = g.world.objects.find(o => o.objId === x.objId && inBox(x, o));
    assert.ok(node && findPath(cfg, { x: 58, y: 55 }, node, { reachAdjacent: true, maxNodes: 300000 }).length > 0, `${x.name} can be walked to`);
  }
});
