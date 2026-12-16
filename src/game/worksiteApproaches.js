// Every permanent worksite keeps a protected approach: a way to walk to it
// from the spawn, a station or a ferry without coming into an aggressive
// monster's reach (gatheringLayout.js guards the surveyed worksites, and
// trainingSites.js moves encounters off its own). Some later sites found no
// such ground at all: Coney Island has no station on the Singapore map and
// its packs cover the whole island, so its fishing banks and Monsoon and
// Lantern beds could only be reached through them. Here the monsters on the
// shortest way in to such a site calm down, as town annexes and heritage
// streets calm theirs (townDistricts.js, heritageTowns.js). Nothing moves, so
// saved fights and spawns keep their tiles. Bosses are walked round, never
// calmed. Only the Singapore map, where the other worksites are guarded too.
import { gatheringSource } from '../data/gatheringLayout.js';
import { placementStep } from './bakedPlacements.js';

const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const PACK = 4;   // a step through one more monster's reach costs this many plain steps
const reachOf = (n) => (n.wander || 0) + Math.max(n.def.aggroRange || 4, n.def.boss ? 8 : 0) + 1;

/** Calm a monster for good, keeping its species' alignment and bounty (habitats.js). */
function calm(world, n) {
  const spawn = world.npcSpawns.find((s) => s.npcId === n.npcId && s.x === n.spawnX && s.y === n.spawnY);
  const opts = { ...(spawn?.opts || n._spawnOpts), aggressive: false, tamed: true, habitatOnly: !(spawn?.opts || n._spawnOpts) };
  if (spawn) spawn.opts = opts;
  n._spawnOpts = opts;
  n.def = { ...n.def, aggressive: false, aggroRange: 0 };
  if (n._normalMonsterBase) n._normalMonsterBase = { ...n._normalMonsterBase, aggressive: false, aggroRange: 0 };
}

export function protectWorksiteApproaches(game) {
  const { world } = game;
  if (world.layout !== 'singapore') return;
  // A prepared island already knows which monsters calm (bakedPlacements.js).
  placementStep(world, 'worksiteApproaches').run(() => searchApproaches(game),
    (calmed) => { for (const k of calmed || []) if (game.npcs[k]) calm(world, game.npcs[k]); });
}

function searchApproaches(game) {
  const { world } = game, w = world.width, h = world.mapHeight;
  const N = w * h;
  const hostile = (n) => n.attackable && n.def?.aggressive && n.spawnY < h;
  // How many aggressive monsters reach each tile, and which tiles a boss reaches.
  const count = new Uint16Array(N), lair = new Uint8Array(N);
  const square = (n, fn) => {
    const r = reachOf(n);
    for (let y = Math.max(0, n.spawnY - r); y <= Math.min(h - 1, n.spawnY + r); y++) {
      for (let x = Math.max(0, n.spawnX - r); x <= Math.min(w - 1, n.spawnX + r); x++) fn(y * w + x);
    }
  };
  for (const n of game.npcs) {
    if (!hostile(n)) continue;
    square(n, (i) => { count[i]++; });
    if (n.def.boss) square(n, (i) => { lair[i] = 1; });
  }
  const open = (x, y) => world.inBounds(x, y) && !world.isBlocked(x, y) && !world.zoneAt(x, y)?.wilderness;
  const origins = [world.spawnPoint, ...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])].filter(Boolean);
  // Dry ground walked to from transport outside every reach (as tests/geography-world.test.mjs).
  const safeLand = () => {
    const land = new Uint8Array(N), queue = new Int32Array(N);
    let tail = 0;
    const visit = (x, y) => {
      const i = y * w + x;
      if (!open(x, y) || land[i] || count[i]) return;
      land[i] = 1; queue[tail++] = i;
    };
    for (const p of origins) visit(p.x, p.y);
    for (let head = 0; head < tail; head++) {
      const i = queue[head], x = i % w, y = (i - x) / w;
      for (const [dx, dy] of SIDES) visit(x + dx, y + dy);
    }
    return land;
  };
  let land = safeLand();
  const protectedAt = (o) => !count[world.idx(o.x, o.y)]
    && SIDES.some(([dx, dy]) => world.inBounds(o.x + dx, o.y + dy) && land[world.idx(o.x + dx, o.y + dy)]);
  const roster = new Map(game.npcs.map((n, k) => [n, k]));
  const calmed = [];
  for (const o of world.objects) {
    if (o.wild || !gatheringSource(o.def) || o.y >= h || protectedAt(o)) continue;
    // The way from beside the site to safe ground that passes the fewest
    // packs (each step costs more where more monsters reach), round any
    // boss's lair.
    const cost = new Float64Array(N).fill(Infinity), from = new Int32Array(N).fill(-2);
    const heap = new MinHeap();
    for (const [dx, dy] of SIDES) {
      const x = o.x + dx, y = o.y + dy;
      if (!open(x, y) || lair[world.idx(x, y)]) continue;
      const i = world.idx(x, y);
      cost[i] = 1 + PACK * count[i]; from[i] = -1;
      heap.push(cost[i], i);
    }
    let end = -1;
    while (heap.size) {
      const [c, i] = heap.pop();
      if (c > cost[i]) continue;
      if (land[i]) { end = i; break; }
      const x = i % w, y = (i - x) / w;
      for (const [dx, dy] of SIDES) {
        const a = x + dx, b = y + dy, j = b * w + a;
        if (!open(a, b) || lair[j] || !world.stepOk(x, y, a, b)) continue;
        const next = c + 1 + PACK * count[j];
        if (next >= cost[j]) continue;
        cost[j] = next; from[j] = i;
        heap.push(next, j);
      }
    }
    if (end < 0 || lair[world.idx(o.x, o.y)]) continue;
    const keep = new Set([world.idx(o.x, o.y)]);
    for (let i = end; i >= 0; i = from[i]) keep.add(i);
    for (const n of game.npcs) {
      if (!hostile(n) || n.def.boss) continue;
      let covers = false;
      square(n, (i) => { if (keep.has(i)) covers = true; });
      if (!covers) continue;
      square(n, (i) => { count[i]--; });
      calm(world, n);
      calmed.push(roster.get(n));
    }
    land = safeLand();
  }
  return calmed;
}

// A small binary heap of [cost, tile] pairs for the search above.
class MinHeap {
  constructor() { this.items = []; }
  get size() { return this.items.length; }
  push(cost, tile) {
    const a = this.items;
    a.push([cost, tile]);
    for (let i = a.length - 1; i > 0;) {
      const p = (i - 1) >> 1;
      if (a[p][0] <= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.items, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      for (let i = 0; ;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
}
