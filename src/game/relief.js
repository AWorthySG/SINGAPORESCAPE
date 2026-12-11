import { TILE } from '../config.js';
import { TERRAIN } from '../data/world.js';

// Real ground height ("relief"): raised land with cliff faces, and stairs
// between the levels. A few regions get a height map of whole levels (0 is the
// ground everywhere else, up to MAX_LEVEL), made deterministically from the
// world as it was built: nothing in the world moves, and no tile changes from
// walkable to blocked or back. What changes is the steps between tiles: you
// can't walk straight up or down a cliff, only by its stairs (ramps).
//
// Safety first. The map is generated, then checked: every patch of ground you
// could walk between before (inside the hills' box) must still join up once
// the cliffs are in. Where a cliff would cut a patch off, stairs are added
// until it doesn't; if that ever fails the region is left flat. So a quest
// giver, a monster's spawn, a rock or a road can never end up out of reach.
//
// Everything here is pure data on typed arrays (O(1) lookups, nothing made per
// frame): the World holds the result (world.relief), pathfinding reads its
// `edges`, and the renderer (render/relief.js) bakes the cliffs into the ground.

/** Screen px one level of height lifts the ground (and whatever stands on it). */
export const RELIEF_STEP = 14;
export const MAX_LEVEL = 3;
/** Ramp kinds: the way the stairs climb (from the ramp tile toward the tile a level up). */
export const RAMP = { N: 1, S: 2, E: 3, W: 4 };
const RAMP_DX = [0, 0, 0, 1, -1], RAMP_DY = [0, -1, 1, 0, 0];
// Edge bits (a step that way is blocked), in pathfinding's DIRS order: +x, -x, +y, -y.
export const EDGE = { E: 1, W: 2, S: 4, N: 8 };

/**
 * The regions with height, by zone name. Each hill is an ellipse in the
 * zone's own tiles (fractions of its width and height, so the same hill
 * stands in both world layouts), stepping up to `top`. More regions follow
 * by adding an entry here: the generator, the checks and the art are shared.
 */
export const RELIEF_REGIONS = [
  // Bukit Timah Hill: the island's highest natural point, a broad hill of
  // three terraces in the open woods between the old fence and the road.
  { zone: 'Bukit Timah', seed: 4719, hills: [{ x: 0.4, y: 0.34, rx: 0.2, ry: 0.27, top: 3 }] },
];

// Value noise in 0..1 for the hills' wobbly outlines (seeded; no randomness used).
function hash2(ix, iy, s) {
  let h = (Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(s, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y, s) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, s), b = hash2(ix + 1, iy, s), c = hash2(ix, iy + 1, s), d = hash2(ix + 1, iy + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/**
 * Can you step from tile index `a` to its neighbour `b`, the way (dx, dy) (one
 * of the four sides)? Level ground: yes, except off the side of a stair (they
 * have low walls). One level apart: only up or down a stair's own way.
 */
export function canStep(level, ramp, a, b, dx, dy) {
  const la = level[a], lb = level[b], ra = ramp[a], rb = ramp[b];
  if (la === lb) {
    // A stair's sides are walled: off it sideways only onto the next stair of the same flight.
    if (ra && RAMP_DX[ra] * dx + RAMP_DY[ra] * dy === 0 && rb !== ra) return false;
    if (rb && RAMP_DX[rb] * dx + RAMP_DY[rb] * dy === 0 && rb !== ra) return false;
    // ...and a stair whose top is level with its foot is no stair (never made; kept safe).
    return true;
  }
  if (lb === la + 1) return !!ra && RAMP_DX[ra] === dx && RAMP_DY[ra] === dy;
  if (la === lb + 1) return !!rb && RAMP_DX[rb] === -dx && RAMP_DY[rb] === -dy;
  return false;
}

/** The blocked-step bits of every tile in [x0..x1] x [y0..y1] (EDGE), written into `edges`. */
function fillEdges(rel, x0, y0, x1, y1) {
  const { w, h, level, ramp, edges } = rel;
  for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) {
    for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) {
      const i = y * w + x;
      let e = 0;
      if (x + 1 < w && !canStep(level, ramp, i, i + 1, 1, 0)) e |= EDGE.E;
      if (x > 0 && !canStep(level, ramp, i, i - 1, -1, 0)) e |= EDGE.W;
      if (y + 1 < h && !canStep(level, ramp, i, i + w, 0, 1)) e |= EDGE.S;
      if (y > 0 && !canStep(level, ramp, i, i - w, 0, -1)) e |= EDGE.N;
      edges[i] = e;
    }
  }
}

/**
 * Is a step from tile (ax, ay) to (bx, by) allowed by the cliffs? The same
 * tile, or a side step its edges allow, or a corner step whose four sides
 * all do (no cutting a cliff's corner). Further apart (the free-moving
 * hero's look along a straight line) the two must stand on the same level.
 */
export function reliefStepOk(rel, ax, ay, bx, by) {
  if (!rel) return true;
  const dx = bx - ax, dy = by - ay;
  if (!dx && !dy) return true;
  const { w, edges } = rel;
  if (dx < -1 || dx > 1 || dy < -1 || dy > 1) {
    if (!inBox(rel, ax, ay) && !inBox(rel, bx, by)) return true;
    return levelAt(rel, ax, ay) === levelAt(rel, bx, by);
  }
  const i = ay * w + ax;
  const bxBit = dx > 0 ? EDGE.E : EDGE.W, byBit = dy > 0 ? EDGE.S : EDGE.N;
  if (!dy) return !(edges[i] & bxBit);
  if (!dx) return !(edges[i] & byBit);
  return !(edges[i] & (bxBit | byBit)) && !(edges[i + dx] & byBit) && !(edges[i + dy * w] & bxBit);
}

const inBounds = (box, x, y) => x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1;
const inBox = (rel, x, y) => inBounds(rel, x, y) || (!!rel.boardwalk && inBounds(rel.boardwalk, x, y));

/** The level of tile (x, y) (0 off the hills). */
export function levelAt(rel, x, y) {
  if (!rel || !inBox(rel, x, y)) return 0;
  return rel.level[y * rel.w + x];
}
/** The ramp kind of tile (x, y) (RAMP, 0 for none). */
export function rampAt(rel, x, y) {
  if (!rel || !inBox(rel, x, y)) return 0;
  return rel.ramp[y * rel.w + x];
}

/**
 * The height of the ground (in levels, fractional on stairs) under the world
 * pixel (px, py): a stair climbs smoothly from its foot to its top, so a body
 * walking it rises and dips with no jump. Ground off the hills is 0.
 */
export function surfaceAt(rel, px, py) {
  if (!rel) return 0;
  const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
  if (!inBox(rel, tx, ty)) return 0;
  const i = ty * rel.w + tx, L = rel.level[i], r = rel.ramp[i];
  if (!r) return L;
  const fx = px / TILE - tx, fy = py / TILE - ty;
  return L + (r === RAMP.N ? 1 - fy : r === RAMP.S ? fy : r === RAMP.E ? fx : 1 - fx);
}

/** How many px a thing standing at world pixel (px, py) is drawn lifted. */
export function liftPx(rel, px, py) {
  return rel ? surfaceAt(rel, px, py) * RELIEF_STEP : 0;
}

/** The relief the game's characters stand on (Character.renderCenter lifts them by it). */
let active = null;
export function setActiveRelief(rel) { active = rel || null; }
export function activeRelief() { return active; }

// ---------------- Generation ----------------

/**
 * Build the height map for `world` (after its objects are placed), or null
 * when no region here has height. `regions` defaults to RELIEF_REGIONS.
 */
export function buildRelief(world, regions = RELIEF_REGIONS) {
  const w = world.width, h = world.height;
  const rel = {
    w, h, x0: w, y0: h, x1: -1, y1: -1,
    level: new Uint8Array(w * h), ramp: new Uint8Array(w * h), edges: new Uint8Array(w * h),
    regions: [],
  };
  for (const spec of regions) {
    const zone = (world.zones || []).find((z) => z.name === spec.zone);
    if (!zone) continue;
    const box = raiseRegion(world, rel, zone, spec);
    if (box) rel.regions.push({ zone: spec.zone, ...box });
  }
  // Boardwalks have the same walkable height as land, with their own drawn
  // surfaces. Keep the terrain bake bounds around the hills only.
  const boardwalk = world.boardwalk;
  if (boardwalk) {
    rel.boardwalk = boardwalk;
    rel.ramp[world.idx(boardwalk.ramp.x, boardwalk.ramp.y)] = RAMP.E;
    for (const { x, y } of boardwalk.deck) rel.level[world.idx(x, y)] = 1;
    fillEdges(rel, boardwalk.x0 - 1, boardwalk.y0 - 1, boardwalk.x1 + 1, boardwalk.y1 + 1);
  }
  if (!rel.regions.length && !boardwalk) return null;
  for (const b of rel.regions) {
    rel.x0 = Math.min(rel.x0, b.x0); rel.y0 = Math.min(rel.y0, b.y0);
    rel.x1 = Math.max(rel.x1, b.x1); rel.y1 = Math.max(rel.y1, b.y1);
  }
  return rel;
}

/** Raise one region's hills into `rel`; returns the box it changed (tiles and their neighbours), or null. */
function raiseRegion(world, rel, zone, spec) {
  const { w, level, ramp } = rel;
  const zw = zone.x1 - zone.x0 + 1, zh = zone.y1 - zone.y0 + 1;
  const MARGIN = 4;   // the region's edges stay level ground: every way in and out is untouched
  const flat = keepFlat(world, zone);
  let bx0 = Infinity, by0 = Infinity, bx1 = -1, by1 = -1;
  for (const hill of spec.hills) {
    const cx = zone.x0 + hill.x * zw, cy = zone.y0 + hill.y * zh, rx = hill.rx * zw, ry = hill.ry * zh;
    const top = Math.min(MAX_LEVEL, hill.top || MAX_LEVEL);
    for (let y = Math.ceil(cy - ry * 1.3); y <= Math.floor(cy + ry * 1.3); y++) {
      for (let x = Math.ceil(cx - rx * 1.3); x <= Math.floor(cx + rx * 1.3); x++) {
        if (x < zone.x0 + MARGIN || x > zone.x1 - MARGIN || y < zone.y0 + MARGIN || y > zone.y1 - MARGIN) continue;
        const lx = x - zone.x0, ly = y - zone.y0;   // the zone's own tiles: the same hill in either layout
        const wob = (vnoise(lx / 5, ly / 5, spec.seed) - 0.5) * 0.5 + (vnoise(lx / 2.3, ly / 2.3, spec.seed + 1) - 0.5) * 0.16;
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry) + wob;
        const lv = d < 0.34 ? 3 : d < 0.66 ? 2 : d < 1 ? 1 : 0;
        const i = y * w + x;
        if (Math.min(lv, top) > level[i] && !flat.has(i)) level[i] = Math.min(lv, top);
        bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y);
      }
    }
  }
  if (bx1 < 0) return null;
  // The box everything happens in, a tile wider than the hills (their edges' neighbours).
  const box = { x0: bx0 - 1, y0: by0 - 1, x1: bx1 + 1, y1: by1 + 1 };
  smoothLevels(rel, box);
  const walk = (x, y) => world.inBounds(x, y) && !world.isBlocked(x, y);
  const before = patches(rel, box, walk);
  placeStairs(rel, box, walk, before);
  if (!joinUp(rel, box, walk, before)) {
    // Couldn't keep every patch joined: leave the region flat (safe by construction).
    for (let y = box.y0; y <= box.y1; y++) for (let x = box.x0; x <= box.x1; x++) { level[y * w + x] = 0; ramp[y * w + x] = 0; }
    fillEdges(rel, box.x0, box.y0, box.x1, box.y1);
    return null;
  }
  return box;
}

/** Tiles that must stay level ground: water and its banks, roads, buildings
 *  and their doorsteps, stations, piers and farm patches, and the spawn. */
function keepFlat(world, zone) {
  const w = world.width, out = new Set();
  const mark = (x, y, r) => {
    for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++) if (world.inBounds(xx, yy)) out.add(yy * w + xx);
  };
  for (let y = zone.y0; y <= zone.y1; y++) {
    for (let x = zone.x0; x <= zone.x1; x++) {
      const t = world.terrainAt(x, y);
      if (t === TERRAIN.WATER) mark(x, y, 2);
      else if (t === TERRAIN.PATH || t === TERRAIN.WOOD) mark(x, y, 1);
    }
  }
  const objs = world.objectsIn ? world.objectsIn(zone.x0 - 2, zone.y0 - 2, zone.x1 + 2, zone.y1 + 2) : world.objects;
  for (const o of objs) {
    const t = o.def.type;
    if (o.def.footprint) {
      for (const [fx, fy] of world.footprint(o)) mark(fx, fy, 1);
    } else if (t === 'transport' || t === 'ferry' || t === 'bank' || t === 'farm' || t === 'shrine') mark(o.x, o.y, 3);
    else if (t === 'fishing' || t === 'dive') mark(o.x, o.y, 2);
  }
  for (const p of [world.spawnPoint, world.respawnPoint, ...(world.stations || [])]) if (p) mark(p.x, p.y, 3);
  return out;
}

/** Tidy the levels: neighbours at most a level apart (so a cliff is one step
 *  high and nothing hides behind it), and no one-tile spikes or slivers. */
function smoothLevels(rel, box) {
  const { w, level } = rel;
  for (let pass = 0; pass < 12; pass++) {
    let changed = false;
    for (let y = box.y0; y <= box.y1; y++) {
      for (let x = box.x0; x <= box.x1; x++) {
        const i = y * w + x, L = level[i];
        if (!L) continue;
        const wl = level[i - 1], el = level[i + 1], sl = level[i + w], nl = level[i - w];
        let to = Math.min(L, Math.min(wl, el, sl, nl) + 1);
        // A tile with fewer than two sides at its level is a spike: take it down.
        const same = (wl >= to) + (el >= to) + (sl >= to) + (nl >= to);
        if (same < 2) to -= 1;
        // A sliver one tile thick (lower on both sides across) goes too.
        else if ((wl < to && el < to) || (sl < to && nl < to)) to -= 1;
        if (to < L) { level[i] = Math.max(0, to); changed = true; }
      }
    }
    if (!changed) break;
  }
}

/** Number the patches of walkable ground in the box as they join up with no
 *  cliffs (side steps only: a corner step needs both sides open anyway). */
function patches(rel, box, walk) {
  const bw = box.x1 - box.x0 + 1, bh = box.y1 - box.y0 + 1;
  const id = new Int32Array(bw * bh).fill(-1);
  const list = [];
  const q = new Int32Array(bw * bh);
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
    const k = j * bw + i;
    if (id[k] >= 0 || !walk(box.x0 + i, box.y0 + j)) continue;
    const n = list.length;
    let head = 0, tail = 0, size = 0;
    id[k] = n; q[tail++] = k;
    while (head < tail) {
      const c = q[head++], ci = c % bw, cj = (c - ci) / bw;
      size++;
      for (const [dx, dy] of SIDES) {
        const ni = ci + dx, nj = cj + dy;
        if (ni < 0 || nj < 0 || ni >= bw || nj >= bh) continue;
        const nk = nj * bw + ni;
        if (id[nk] >= 0 || !walk(box.x0 + ni, box.y0 + nj)) continue;
        id[nk] = n; q[tail++] = nk;
      }
    }
    list.push({ seed: k, size });
  }
  return { id, list, bw, bh, q };
}
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Which tiles of the box are reached from each patch's seed with the cliffs
 *  in (writing `got`, one byte a box tile); returns how many patch tiles are. */
function reach(rel, box, walk, pt, got) {
  const { w, level, ramp } = rel;
  const { id, list, bw, bh, q } = pt;
  got.fill(0);
  let total = 0;
  for (let n = 0; n < list.length; n++) {
    const s = list[n].seed;
    if (got[s]) continue;
    let head = 0, tail = 0;
    got[s] = 1; q[tail++] = s;
    while (head < tail) {
      const c = q[head++], ci = c % bw, cj = (c - ci) / bw;
      total++;
      const a = (box.y0 + cj) * w + box.x0 + ci;
      for (const [dx, dy] of SIDES) {
        const ni = ci + dx, nj = cj + dy;
        if (ni < 0 || nj < 0 || ni >= bw || nj >= bh) continue;
        const nk = nj * bw + ni;
        if (got[nk] || id[nk] < 0) continue;
        if (!canStep(level, ramp, a, a + dy * w + dx, dx, dy)) continue;
        got[nk] = 1; q[tail++] = nk;
      }
    }
  }
  return total;
}

/** A stair could go on `low` (a level below its neighbour the (dx, dy) way)
 *  without leaving the ground it stands on any less reachable? Tried, and kept only if so. */
function tryRamp(rel, box, walk, pt, got, best, low, kind) {
  const { ramp } = rel;
  if (ramp[low]) return false;
  ramp[low] = kind;
  const scratch = pt.scratch || (pt.scratch = new Uint8Array(got.length));
  const n = reach(rel, box, walk, pt, scratch);
  // Kept only if nothing reached before is lost (a stair's walled sides can't
  // cut a path that used to run past it) and it reaches more, or as much when `best` is false.
  let ok = n >= (best ? got.count + 1 : got.count);
  if (ok) for (let k = 0; k < got.length; k++) if (got[k] && !scratch[k]) { ok = false; break; }
  if (!ok) { ramp[low] = 0; return false; }
  got.set(scratch); got.count = n;
  return true;
}

/** The designed flights: two tiles wide, climbing north up the middle of
 *  each terrace's south face (the side the camera sees), where there's
 *  walkable ground at the foot and on top. */
function placeStairs(rel, box, walk, pt) {
  const { w, level, ramp } = rel;
  const got = new Uint8Array(pt.bw * pt.bh);
  got.count = reach(rel, box, walk, pt, got);
  for (let L = 0; L < MAX_LEVEL; L++) {
    // Each terrace's foot tiles: level L, the tile north a level up, walkable both, and level ground south.
    const feet = [];
    for (let y = box.y0 + 1; y < box.y1; y++) for (let x = box.x0 + 1; x < box.x1 - 1; x++) {
      const ok = (xx) => {
        const i = y * w + xx;
        return level[i] === L && level[i - w] === L + 1 && level[i + w] === L && !ramp[i]
          && walk(xx, y) && walk(xx, y - 1) && walk(xx, y + 1);
      };
      if (ok(x) && ok(x + 1)) feet.push({ x, y });
    }
    if (!feet.length) continue;
    // One flight near the middle of the south face, and one more toward each end when the face is long.
    const mid = feet.reduce((a, f) => a + f.x, 0) / feet.length;
    const lo = Math.min(...feet.map((f) => f.x)), hi = Math.max(...feet.map((f) => f.x));
    const targets = hi - lo > 14 ? [mid, lo + (hi - lo) * 0.15, lo + (hi - lo) * 0.85] : [mid];
    for (const tx of targets) {
      // The southernmost foot (the face the camera sees) nearest the target.
      const pick = feet.slice().sort((a, b) => (b.y - a.y) * 4 + Math.abs(a.x - tx) - Math.abs(b.x - tx))[0];
      const i = pick.y * w + pick.x;
      if (ramp[i] || ramp[i + 1]) continue;
      ramp[i] = RAMP.N; ramp[i + 1] = RAMP.N;
      const scratch = new Uint8Array(got.length);
      const n = reach(rel, box, walk, pt, scratch);
      let ok = true;
      for (let k = 0; k < got.length; k++) if (got[k] && !scratch[k]) { ok = false; break; }
      if (!ok) { ramp[i] = 0; ramp[i + 1] = 0; continue; }
      got.set(scratch); got.count = n;
    }
  }
}

/** Add stairs (or, failing that, level a tile) until every patch is whole
 *  again with the cliffs in. False if it can't be done. */
function joinUp(rel, box, walk, pt) {
  const { w, level, ramp } = rel;
  const { id, list, bw, bh } = pt;
  const got = new Uint8Array(bw * bh);
  const want = list.reduce((a, p) => a + p.size, 0);
  // Stairs climbing north (facing the camera) first, then the other ways.
  const KINDS = [[RAMP.N, 0, -1], [RAMP.S, 0, 1], [RAMP.E, 1, 0], [RAMP.W, -1, 0]];
  for (let guard = 0; guard < 2000; guard++) {
    got.count = reach(rel, box, walk, pt, got);
    if (got.count >= want) { fillEdges(rel, box.x0, box.y0, box.x1, box.y1); return true; }
    let fixed = false;
    for (const [kind, dx, dy] of KINDS) {
      for (let k = 0; k < got.length && !fixed; k++) {
        if (id[k] < 0) continue;
        const ci = k % bw, cj = (k - ci) / bw;
        const ni = ci + dx, nj = cj + dy;
        if (ni < 0 || nj < 0 || ni >= bw || nj >= bh) continue;
        const nk = nj * bw + ni;
        if (id[nk] < 0 || got[k] === got[nk]) continue;   // both reached or both not: nothing to join here
        const a = (box.y0 + cj) * w + box.x0 + ci, b = a + dy * w + dx;
        if (level[b] !== level[a] + 1) continue;   // `a` is the foot, `b` a level up the stair's way
        fixed = tryRamp(rel, box, walk, pt, got, true, a, kind);
      }
      if (fixed) break;
    }
    if (fixed) continue;
    // No stair helps: bring one cut-off tile beside reached ground down (or up) to its level.
    for (let k = 0; k < got.length && !fixed; k++) {
      if (id[k] < 0 || got[k]) continue;
      const ci = k % bw, cj = (k - ci) / bw;
      for (const [dx, dy] of SIDES) {
        const ni = ci + dx, nj = cj + dy;
        if (ni < 0 || nj < 0 || ni >= bw || nj >= bh) continue;
        const nk = nj * bw + ni;
        if (id[nk] < 0 || !got[nk]) continue;
        const a = (box.y0 + cj) * w + box.x0 + ci, b = (box.y0 + nj) * w + box.x0 + ni;
        level[a] = level[b]; ramp[a] = 0;
        fixed = true;
        break;
      }
    }
    if (!fixed) return false;
  }
  return false;
}

/** Fill a relief's edges again after hand edits (tests). */
export function refreshEdges(rel) {
  if (!rel) return;
  fillEdges(rel, rel.x0, rel.y0, rel.x1, rel.y1);
  const b = rel.boardwalk;
  if (b) fillEdges(rel, b.x0 - 1, b.y0 - 1, b.x1 + 1, b.y1 + 1);
}

/** How many px a thing standing on tile (x, y) (at its middle) is drawn lifted. */
export function tileLift(rel, x, y) {
  return rel ? surfaceAt(rel, x * TILE + TILE / 2, y * TILE + TILE / 2) * RELIEF_STEP : 0;
}

/** How far up a tile's north and south edges are drawn, in px (o.n, o.s): projection.js liftedTile's `edgeLift`. */
export function edgeLift(rel, x, y, o, fractionX = 0.5, slopeSides = false) {
  const L = levelAt(rel, x, y), r = rampAt(rel, x, y);
  const boardwalkRamp = rel?.boardwalk?.ramp;
  const deck = r === RAMP.E && boardwalkRamp?.x === x && boardwalkRamp.y === y;
  const side = r === RAMP.E ? (slopeSides || deck ? fractionX : 0.5)
    : r === RAMP.W ? (slopeSides ? 1 - fractionX : 0.5) : 0;
  o.n = (L + (r === RAMP.N ? 1 : side)) * RELIEF_STEP;
  o.s = (L + (r === RAMP.S ? 1 : side)) * RELIEF_STEP;
  return o;
}
