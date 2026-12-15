// A frozen copy of src/engine/pathfinding.js as it was before its scratch
// space was shrunk (December 2026): five map-sized arrays, 24 bytes a tile.
// tests/path-equality.test.mjs checks the current search finds byte-identical
// paths to this one on the real Singapore map. Change it only together with a
// deliberate change to which path the game picks.

// A* pathfinding on a tile grid. 8-directional movement with no corner-cutting,
// uniform step cost (diagonal == orthogonal), Chebyshev heuristic.

// The open list: a binary min-heap on f, kept in typed arrays reused by every
// search (a new node object for every tile pushed was most of a search's
// garbage, and searches run hundreds of times a tick). It sifts exactly as the
// object heap it replaced did, so tiles with equal f come off in the same
// order and every path is the same.
let HX = new Int32Array(4096), HY = new Int32Array(4096), HF = new Float64Array(4096), HN = 0;
let popX = 0, popY = 0;
// (Each sift carries the moving tile in hand and shifts the others past it,
// writing it once where it stops: the same places a swap at every step ends
// with, for a third of the writes.)
function hpush(x, y, f) {
  if (HN === HX.length) {
    const n = HN * 2, nx = new Int32Array(n), ny = new Int32Array(n), nf = new Float64Array(n);
    nx.set(HX); ny.set(HY); nf.set(HF);
    HX = nx; HY = ny; HF = nf;
  }
  let i = HN++;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (HF[p] <= f) break;
    HX[i] = HX[p]; HY[i] = HY[p]; HF[i] = HF[p];
    i = p;
  }
  HX[i] = x; HY[i] = y; HF[i] = f;
}
/** Take the smallest off the heap into popX / popY. */
function hpop() {
  popX = HX[0]; popY = HY[0];
  HN--;
  if (HN > 0) {
    const x = HX[HN], y = HY[HN], f = HF[HN];
    let i = 0;
    for (;;) {
      const l = i * 2 + 1, r = l + 1;
      let s = i, sf = f;
      if (l < HN && HF[l] < sf) { s = l; sf = HF[l]; }
      if (r < HN && HF[r] < sf) s = r;
      if (s === i) break;
      HX[i] = HX[s]; HY[i] = HY[s]; HF[i] = HF[s];
      i = s;
    }
    HX[i] = x; HY[i] = y; HF[i] = f;
  }
}

const DIRS = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [1, 1], [1, -1], [-1, 1], [-1, -1],
];

// Search scratch space, reused by every call. Allocating (and filling) four
// map-sized arrays per search cost ~0.3ms even for a three-tile walk, and the
// game runs hundreds of searches a tick; instead each search gets a new
// generation number, and a tile's entries only count when its stamp matches.
let BUF = null, GEN = 0;
function scratch(n) {
  if (!BUF || BUF.size !== n) {
    BUF = { size: n, cameX: new Int32Array(n), cameY: new Int32Array(n), g: new Float64Array(n), seen: new Uint32Array(n), closed: new Uint32Array(n) };
    GEN = 0;
  }
  if (++GEN >= 0xfffffff0) { BUF.seen.fill(0); BUF.closed.fill(0); GEN = 1; }
  return BUF;
}

/**
 * @param {object} cfg
 * @param {number} cfg.width
 * @param {number} cfg.height
 * @param {(x:number,y:number)=>boolean} cfg.isBlocked
 * @param {Uint8Array|null} [cfg.grid] the same walls as isBlocked, one byte a
 *   tile (1 = blocked, row by row), when there is such a grid: searched directly
 * @param {Uint8Array|null} [cfg.edges] steps blocked by the ground's height
 *   (cliffs, game/relief.js), one byte a tile: bit 1 east, 2 west, 4 south,
 *   8 north. A corner step needs its four side steps open. Null: no cliffs
 * @param {{x:number,y:number}} start
 * @param {{x:number,y:number}} goal
 * @param {object} [opts]
 * @param {boolean} [opts.reachAdjacent] stop when adjacent to goal (for blocked targets)
 * @param {number} [opts.range] stop within this Chebyshev range of the goal
 * @param {number} [opts.maxNodes]
 * @returns {{x:number,y:number}[]} steps after `start` ending at the reached tile ([] if none / already there)
 */
export function findPath(cfg, start, goal, opts = {}) {
  const { width, height, isBlocked } = cfg;
  const range = opts.range ?? (opts.reachAdjacent ? 1 : 0);
  const maxNodes = opts.maxNodes ?? 20000;
  // The world's own walls: the same search, reading the grid straight off.
  const grid = cfg.grid;
  const edges = cfg.edges && cfg.edges.length === width * height ? cfg.edges : null;
  if (grid && grid.length === width * height && isTile(start, width, height) && Number.isInteger(goal.x) && Number.isInteger(goal.y)) {
    return gridPath(grid, width, height, start, goal, range, maxNodes, edges);
  }

  const inB = (x, y) => x >= 0 && x < width && y >= 0 && y < height;
  const idx = (x, y) => y * width + x;
  const cheb = (x, y) => Math.max(Math.abs(x - goal.x), Math.abs(y - goal.y));
  const isGoal = (x, y) => cheb(x, y) <= range;

  if (isGoal(start.x, start.y)) return [];
  if (!range && (!inB(goal.x, goal.y) || isBlocked(goal.x, goal.y))) return [];

  const { cameX, cameY, g, seen, closed } = scratch(width * height);
  const gen = GEN;
  const gOf = (i) => (seen[i] === gen ? g[i] : Infinity);
  HN = 0;   // (the open list, see hpush; one grown huge by a map-wide search is let go)
  if (HX.length > 65536) { HX = new Int32Array(4096); HY = new Int32Array(4096); HF = new Float64Array(4096); }

  const si = idx(start.x, start.y);
  seen[si] = gen; g[si] = 0; cameX[si] = -1; cameY[si] = -1;
  hpush(start.x, start.y, cheb(start.x, start.y));

  let processed = 0;
  while (HN) {
    if (++processed > maxNodes) break;
    hpop();
    const cx = popX, cy = popY;
    const ci = idx(cx, cy);
    if (closed[ci] === gen) continue;
    closed[ci] = gen;

    if (isGoal(cx, cy)) return reconstruct(cameX, cameY, width, start, { x: cx, y: cy });

    for (const [dx, dy] of DIRS) {
      const nx = cx + dx, ny = cy + dy;
      if (!inB(nx, ny) || isBlocked(nx, ny)) continue;
      if (dx !== 0 && dy !== 0) {
        // No corner cutting through blocked orthogonal neighbours.
        if (isBlocked(cx + dx, cy) || isBlocked(cx, cy + dy)) continue;
      }
      if (edges && !edgeOpen(edges, width, ci, dx, dy)) continue;   // no climbing a cliff
      const ni = idx(nx, ny);
      if (closed[ni] === gen) continue;
      const tentative = g[ci] + 1;
      if (tentative < gOf(ni)) {
        seen[ni] = gen; g[ni] = tentative;
        cameX[ni] = cx; cameY[ni] = cy;
        hpush(nx, ny, tentative + cheb(nx, ny));
      }
    }
  }
  return [];
}

const DXS = Int8Array.from(DIRS, (d) => d[0]), DYS = Int8Array.from(DIRS, (d) => d[1]), OFF = new Int32Array(8);

/** Whether the cliffs (edges, see findPath) let a step (dx, dy) out of tile
 *  index i through: a side step its own bit; a corner step all four sides
 *  round it (both of this tile's, and the far side of each neighbour). */
export function edgeOpen(edges, width, i, dx, dy) {
  const bx = dx > 0 ? 1 : 2, by = dy > 0 ? 4 : 8;
  if (!dy) return !(edges[i] & bx);
  if (!dx) return !(edges[i] & by);
  return !(edges[i] & (bx | by)) && !(edges[i + dx] & by) && !(edges[i + dy * width] & bx);
}

/** gridPath's open ways out of tile index i (its bits: the four sides, then
 *  the corners in DIRS' order) that the cliffs leave open. Called only for a
 *  tile whose neighbours are in the map (an open way already says so). */
function cliffMask(edges, W, i) {
  const e = edges[i];
  if (!e && !(edges[i + 1] & 12) && !(edges[i - 1] & 12) && !(edges[i + W] & 3) && !(edges[i - W] & 3)) return 255;
  let m = 255;
  if (e & 1) m &= ~(1 | 16 | 32);
  if (e & 2) m &= ~(2 | 64 | 128);
  if (e & 4) m &= ~(4 | 16 | 64);
  if (e & 8) m &= ~(8 | 32 | 128);
  // Each corner also needs the far side of both neighbours it passes between.
  if ((edges[i + 1] & 4) || (edges[i + W] & 1)) m &= ~16;        // +x +y
  if ((edges[i + 1] & 8) || (edges[i - W] & 1)) m &= ~32;        // +x -y
  if ((edges[i - 1] & 4) || (edges[i + W] & 2)) m &= ~64;        // -x +y
  if ((edges[i - 1] & 8) || (edges[i - W] & 2)) m &= ~128;       // -x -y
  return m;
}
const isTile = (t, w, h) => Number.isInteger(t.x) && Number.isInteger(t.y) && t.x >= 0 && t.y >= 0 && t.x < w && t.y < h;

/** findPath over a grid of walls (1 = blocked). Searches exactly as findPath
 *  does, tile for tile (the same neighbours in the same order, the same
 *  costs, the same heap), so it finds the very same path; it only reads each
 *  wall from the grid instead of asking isBlocked up to sixteen times a tile.
 *  Off the map counts as a wall, as World.isBlocked has it. Every search a
 *  crowd makes (chases, wandering, auto battle's route checks, quest trips)
 *  comes through here: on a phone the longest took tens of milliseconds. */
function gridPath(grid, width, height, start, goal, range, maxNodes, edges = null) {
  const gx = goal.x, gy = goal.y;
  const sc = Math.max(Math.abs(start.x - gx), Math.abs(start.y - gy));
  if (sc <= range) return [];
  if (!range && (gx < 0 || gy < 0 || gx >= width || gy >= height || grid[gy * width + gx] === 1)) return [];

  const { cameX, cameY, g, seen, closed } = scratch(width * height);
  const gen = GEN;
  HN = 0;
  if (HX.length > 65536) { HX = new Int32Array(4096); HY = new Int32Array(4096); HF = new Float64Array(4096); }
  const W = width, H = height;
  const si = start.y * W + start.x;
  seen[si] = gen; g[si] = 0; cameX[si] = -1; cameY[si] = -1;
  hpush(start.x, start.y, sc);

  let processed = 0;
  // Each side's and corner's step: dx, dy and the index offset, in DIRS' order.
  const off = OFF; off[0] = 1; off[1] = -1; off[2] = W; off[3] = -W; off[4] = W + 1; off[5] = -W + 1; off[6] = W - 1; off[7] = -W - 1;
  while (HN) {
    if (++processed > maxNodes) break;
    hpop();
    const cx = popX, cy = popY;
    const ci = cy * W + cx;
    if (closed[ci] === gen) continue;
    closed[ci] = gen;
    const dx = cx > gx ? cx - gx : gx - cx, dy = cy > gy ? cy - gy : gy - cy;
    if (dx <= range && dy <= range) return reconstruct(cameX, cameY, W, start, { x: cx, y: cy });

    // The open ways out, a bit each: the four sides, then a corner only when
    // both sides beside it are open too (no corner cutting).
    let open = 0;
    if (cx + 1 < W && grid[ci + 1] !== 1) open |= 1;
    if (cx > 0 && grid[ci - 1] !== 1) open |= 2;
    if (cy + 1 < H && grid[ci + W] !== 1) open |= 4;
    if (cy > 0 && grid[ci - W] !== 1) open |= 8;
    if ((open & 5) === 5 && grid[ci + W + 1] !== 1) open |= 16;
    if ((open & 9) === 9 && grid[ci - W + 1] !== 1) open |= 32;
    if ((open & 6) === 6 && grid[ci + W - 1] !== 1) open |= 64;
    if ((open & 10) === 10 && grid[ci - W - 1] !== 1) open |= 128;
    // The cliffs (relief.js): a blocked side shuts that way and both corners beside it.
    if (edges) open &= cliffMask(edges, W, ci);
    const gn = g[ci] + 1;
    for (let k = 0; k < 8; k++) {
      if (!(open & (1 << k))) continue;
      const ni = ci + off[k];
      // (Only a tile already reached can be closed, so most never read `closed`.)
      if (seen[ni] === gen && (closed[ni] === gen || gn >= g[ni])) continue;
      const nx = cx + DXS[k], ny = cy + DYS[k];
      seen[ni] = gen; g[ni] = gn;
      cameX[ni] = cx; cameY[ni] = cy;
      const ex = nx > gx ? nx - gx : gx - nx, ey = ny > gy ? ny - gy : gy - ny;
      hpush(nx, ny, gn + (ex > ey ? ex : ey));
    }
  }
  return [];
}

function reconstruct(cameX, cameY, width, start, end) {
  const path = [];
  let x = end.x, y = end.y;
  while (!(x === start.x && y === start.y)) {
    path.push({ x, y });
    const i = y * width + x;
    const px = cameX[i], py = cameY[i];
    if (px < 0) break;
    x = px; y = py;
  }
  path.reverse();
  return path;
}

/** Shortest trip to any goal, using the distance a player actually moves.
 *  Boarding costs one tile's worth of travel and MRT travel is instant.
 *  Equal lengths favour saving the fare, then taking fewer ferries.
 *  Return the first walking leg after any MRT ride. */
// (#1160 added this estimate to findTravelRoute in pathfinding.js. It is copied
// here unchanged so the frozen search runs the same algorithm on its old scratch.)
function travelEstimate(goal, range, ferries, step, diagonal) {
  const walk = (x, y, target, reach) => {
    const dx = Math.max(0, Math.abs(x - target.x) - reach);
    const dy = Math.max(0, Math.abs(y - target.y) - reach);
    return Math.max(dx, dy) * step + Math.min(dx, dy) * (diagonal - step);
  };
  const pending = ferries.filter(f => f.arrival).map(({ landing, arrival }) => ({
    landing, arrival, cost: step + walk(arrival.x, arrival.y, goal, range),
  }));
  const via = [];
  while (pending.length) {
    let next = 0;
    for (let i = 1; i < pending.length; i++) if (pending[i].cost < pending[next].cost) next = i;
    const [pier] = pending.splice(next, 1);
    via.push(pier);
    for (const f of pending) {
      if (f.cost > pier.cost + step) f.cost = Math.min(f.cost, pier.cost + step + walk(f.arrival.x, f.arrival.y, pier.landing, 1));
    }
  }
  return (x, y) => {
    let best = walk(x, y, goal, range);
    for (const pier of via) {
      if (pier.cost >= best) break;
      best = Math.min(best, pier.cost + walk(x, y, pier.landing, 1));
    }
    return best;
  };
}

export function findTravelRoute(cfg, start, goals, { range = 0, stations = [], ferries = [], canBoardMrtAt, details = false, maxNodes = Infinity } = {}) {
  const { width: w, height: h, grid } = cfg;
  if (!isTile(start, w, h) || !goals.length) return null;
  const edges = cfg.edges && cfg.edges.length === w * h ? cfg.edges : null;   // the cliffs (see findPath)
  const blocked = grid?.length === w * h ? (x, y, i) => grid[i] === 1 : cfg.isBlocked;
  const index = (x, y) => y * w + x;
  const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
  const source = index(start.x, start.y), ends = new Map();
  for (const goal of goals) {
    if (!isTile(goal, w, h)) continue;
    for (let y = goal.y - range; y <= goal.y + range; y++) for (let x = goal.x - range; x <= goal.x + range; x++) {
      if (!inside(x, y)) continue;
      const i = index(x, y);
      if (i === source) return { goal, distance: 0, path: [], ...(details ? { legs: [] } : {}) };
      if (!ends.has(i) && !blocked(x, y, i)) ends.set(i, goal);
    }
  }
  if (!ends.size) return null;

  // Boarding uses the same one-tile reach as the in-world interaction.
  const exits = new Map();
  for (const ferry of ferries) {
    const { landing, arrival } = ferry;
    if (!arrival || !isTile(arrival, w, h) || blocked(arrival.x, arrival.y, index(arrival.x, arrival.y))) continue;
    for (let y = landing.y - 1; y <= landing.y + 1; y++) for (let x = landing.x - 1; x <= landing.x + 1; x++) {
      if (!inside(x, y)) continue;
      const i = index(x, y);
      if (i !== source && blocked(x, y, i)) continue;
      if (!exits.has(i)) exits.set(i, []);
      exits.get(i).push(ferry);
    }
  }

  const { cameX: parent, g, seen, closed } = scratch(w * h);
  const gen = GEN, transit = new Map();
  // No shortest route can use a directed crossing twice. Keep all the
  // tie-breakers together worth less than a single walking step.
  const fare = ferries.length + 1, tieScale = fare * 2;
  const unit = 1000000, step = unit * tieScale, diagonal = Math.round(Math.SQRT2 * unit) * tieScale;
  const estimate = stations.length > 32 && goals.length === 1 && (!canBoardMrtAt || canBoardMrtAt(start.x, start.y))
    ? travelEstimate(goals[0], range, ferries, step, diagonal) : null;
  HN = 0;
  const offer = (x, y, i, cost, prev, link) => {
    if (seen[i] === gen && (closed[i] === gen || g[i] <= cost)) return;
    seen[i] = gen; g[i] = cost; parent[i] = prev;
    if (link) transit.set(i, link);
    else transit.delete(i);
    hpush(x, y, estimate ? cost + estimate(x, y) : cost);
  };
  offer(start.x, start.y, source, 0, -1);
  let offerMrt = stations.length > 0, visited = 0;

  while (HN && visited < maxNodes) {
    hpop();
    const x = popX, y = popY, i = index(x, y);
    if (closed[i] === gen) continue;
    closed[i] = gen;
    visited++;
    const goal = ends.get(i);
    if (goal) {
      const distance = Math.floor(g[i] / tieScale) / unit;
      let st, ferry, boarding, path = [];
      const legs = details ? [] : null;
      for (let at = i; at >= 0; at = parent[at]) {
        const link = transit.get(at);
        if (legs) {
          if (link?.landing) legs.push({ kind: 'ferry', name: link.landing.destination.name });
          else if (link?.st) legs.push({ kind: 'mrt', name: link.st.name });
          else if (parent[at] >= 0) {
            if (legs.at(-1)?.kind === 'walk') legs.at(-1).tiles++;
            else legs.push({ kind: 'walk', tiles: 1 });
          }
        }
        if (link?.landing) {
          ferry = link.landing; boarding = undefined; st = undefined; path = [];
        } else if (link?.st) {
          st = link.st;
          if (parent[at] >= 0) {
            const from = parent[at];
            boarding = { x: from % w, y: Math.floor(from / w) };
            ferry = undefined; path = [];
          }
        } else if (parent[at] >= 0) path.push({ x: at % w, y: Math.floor(at / w) });
      }
      return { goal, distance, st, ferry, boarding, path: path.reverse(), ...(legs ? { legs: legs.reverse() } : {}) };
    }
    // Any stop is available from the first legal boarding tile. A later
    // departure cannot offer the same destinations with less travel.
    if (offerMrt && (!canBoardMrtAt || canBoardMrtAt(x, y))) {
      offerMrt = false;
      for (const { station, arrival } of stations) {
        if (!arrival || !isTile(arrival, w, h)) continue;
        const to = index(arrival.x, arrival.y);
        if (!blocked(arrival.x, arrival.y, to)) offer(arrival.x, arrival.y, to, g[i] + fare, i === source ? -1 : i, { st: station });
      }
    }
    for (const link of exits.get(i) || []) {
      const { x: tx, y: ty } = link.arrival;
      offer(tx, ty, index(tx, ty), g[i] + step + 1, i, link);
    }
    for (let k = 0; k < DIRS.length; k++) {
      const dx = DXS[k], dy = DYS[k], nx = x + dx, ny = y + dy, next = index(nx, ny);
      if (!inside(nx, ny) || blocked(nx, ny, next)) continue;
      if (dx && dy && (blocked(nx, y, i + dx) || blocked(x, ny, i + dy * w))) continue;
      if (edges && !edgeOpen(edges, w, i, dx, dy)) continue;
      offer(nx, ny, next, g[i] + (dx && dy ? diagonal : step), i);
    }
  }
  return null;
}
