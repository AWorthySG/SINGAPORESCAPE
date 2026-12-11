import { TILE } from '../config.js';
import { TERRAIN } from '../data/world.js';
import { edgeLift, RAMP, RELIEF_STEP } from '../game/relief.js';

// Raised ground (game/relief.js), baked into the terrain chunks once.
//
// A tile `L` levels up is drawn L x RELIEF_STEP px higher up the screen than
// flat: its painted ground is copied up from where the flat bake put it, so
// the textures, soft edges and contact shadows all come along. Where it stands
// over lower ground to the south, the gap that leaves is its cliff face: a band
// of clay (or rock) with a grassy lip, ink outlines in the sticker style and a
// soft shadow at its foot. Its north edge overlaps the ground behind it, with
// a thin shade cast back onto that. Stairs are painted as steps with low walls.
//
// Raised ground near a chunk's bottom reaches up into it from the rows below,
// so the renderer bakes RELIEF_SPILL more rows of flat ground (a strip of its
// own) for the copy to come from. Low graphics paints plainer faces.

/** Rows below a chunk whose raised ground can reach up into it (MAX_LEVEL x step < 2 tiles). */
export const RELIEF_SPILL = 2;
const S = RELIEF_STEP;
const INK = '#22304A';
const INK_LINE = 'rgba(34,48,74,0.82)';
const RIM = 'rgba(255,253,236,0.55)';

/** Does the relief touch tiles [tx0, tx1) x [ty0, ty1)? */
export function reliefTouches(rel, tx0, ty0, tx1, ty1) {
  return !!rel && rel.x1 >= tx0 && rel.x0 < tx1 && rel.y1 >= ty0 && rel.y0 < ty1;
}

const leftEdge = {}, rightEdge = {}, frontEdge = {};

/** Append a tile's lifted surface to the ground path. Warnings can stop at
 * a nearer terrace that already hides part of the tile in the ground pass. */
export function traceGroundTile(ctx, rel, x, y, ox, oy, pad, slopes, clipFront = false) {
  const near = pad / TILE, far = 1 - near;
  const left = edgeLift(rel, x, y, leftEdge, near, slopes);
  const right = edgeLift(rel, x, y, rightEdge, far, slopes);
  const lx = x * TILE - ox + pad, rx = lx + TILE - 2 * pad;
  const north = y * TILE - oy + pad, south = north + TILE - 2 * pad;
  const nw = north - (left.n * far + left.s * near), ne = north - (right.n * far + right.s * near);
  let sw = south - (left.n * near + left.s * far), se = south - (right.n * near + right.s * far);
  if (rel && clipFront) {
    for (let row = y + 1; row <= y + RELIEF_SPILL && row < rel.h; row++) {
      const py = row * TILE - oy;
      sw = Math.min(sw, py - edgeLift(rel, x, row, frontEdge, near, slopes).n);
      se = Math.min(se, py - edgeLift(rel, x, row, frontEdge, far, slopes).n);
    }
  }
  const west = sw - nw, east = se - ne;
  if (west <= 0 && east <= 0) return;
  if (west < 0 || east < 0) {
    const f = west / (west - east);
    const cx = lx + (rx - lx) * f, cy = nw + (ne - nw) * f;
    ctx.moveTo(west < 0 ? cx : lx, west < 0 ? cy : nw);
    ctx.lineTo(west < 0 ? rx : cx, west < 0 ? ne : cy);
    ctx.lineTo(west < 0 ? rx : lx, west < 0 ? se : sw);
  } else {
    ctx.moveTo(lx, nw);
    ctx.lineTo(rx, ne);
    ctx.lineTo(rx, se);
    ctx.lineTo(lx, sw);
  }
  ctx.closePath();
}

// Face colours by the ground on top: [face, darker foot, strata, lip].
const FACES = {
  clay: ['#C48F5E', '#9A6C47', '#DDB58A', '#6FA057'],
  dark: ['#B5845A', '#8C6343', '#D0A97F', '#5F9150'],
  stone: ['#BDB5A6', '#9C9385', '#D6CFC2', '#A9A193'],
  sand: ['#D8B47C', '#B99662', '#E8CB98', '#C8A56C'],
};
function faceSet(t) {
  if (t === TERRAIN.STONE) return FACES.stone;
  if (t === TERRAIN.SAND) return FACES.sand;
  if (t === TERRAIN.DARKGRASS) return FACES.dark;
  return FACES.clay;
}

const hash = (x, y) => {
  let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** The ground's height (levels) along a tile's north and south edges: a stair's top and foot. */
function northEdge(L, r) { return r === RAMP.N ? L + 1 : r === RAMP.E || r === RAMP.W ? L + 0.5 : L; }
function southEdge(L, r) { return r === RAMP.S ? L + 1 : r === RAMP.E || r === RAMP.W ? L + 0.5 : L; }

/**
 * Bake the raised ground into a chunk (tiles tx0..tx1 x ty0..ty1, drawn at the
 * canvas's origin) whose flat ground is already painted and polished. `spill`
 * holds the next RELIEF_SPILL rows of flat ground below it (or null at the
 * map's bottom).
 */
export function bakeRelief(g, spill, rel, world, tx0, ty0, tx1, ty1, low = false) {
  if (!reliefTouches(rel, tx0, ty0 - 1, tx1, ty1 + RELIEF_SPILL)) return;
  const { w, level, ramp } = rel;
  const src = g.canvas;
  const xa = Math.max(tx0, rel.x0), xb = Math.min(tx1 - 1, rel.x1);
  const yEnd = Math.min(ty1 + (spill ? RELIEF_SPILL : 0) - 1, rel.y1);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  // 1. Lift each raised run of a row up by its height, north to south (a row
  //    nearer the camera covers the bottom of the one behind it).
  for (let y = Math.max(ty0, rel.y0); y <= yEnd; y++) {
    const fromSpill = y >= ty1;
    const img = fromSpill ? spill : src;
    const sy = fromSpill ? (y - ty1) * TILE : (y - ty0) * TILE, dy = (y - ty0) * TILE;
    let x = xa;
    while (x <= xb) {
      const i = y * w + x, L = level[i];
      if (!L) { x++; continue; }
      if (ramp[i]) {
        // A stair: stretched from its foot to its top (then painted as steps below).
        const r = ramp[i], X = (x - tx0) * TILE;
        const top = dy - northEdge(L, r) * S, bot = dy + TILE - southEdge(L, r) * S;
        g.drawImage(img, X, sy, TILE, TILE, X, top, TILE, bot - top);
        x++;
        continue;
      }
      let e = x + 1;
      while (e <= xb && level[y * w + e] === L && !ramp[y * w + e]) e++;
      const X = (x - tx0) * TILE, rw = (e - x) * TILE;
      g.drawImage(img, X, sy, rw, TILE, X, dy - L * S, rw, TILE);
      // Higher ground catches a little more light: each level reads a touch brighter.
      g.fillStyle = `rgba(255,250,228,${0.06 * L})`;
      g.fillRect(X, dy - L * S, rw, TILE);
      x = e;
    }
  }
  // 2. Faces, outlines, shadows and stairs over the lifted ground.
  for (let y = Math.max(ty0 - 1, rel.y0); y <= yEnd; y++) {
    const dy = (y - ty0) * TILE;
    for (let x = Math.max(tx0, rel.x0); x <= xb; x++) {
      const i = y * w + x, L = level[i], r = ramp[i];
      const X = (x - tx0) * TILE;
      const sL = level[i + w], sR = ramp[i + w];
      const foot = southEdge(L, r), below = northEdge(sL, sR);
      // The cliff face under this tile's south edge, down to the ground in front of it.
      if (foot > below) {
        const top = dy + TILE - foot * S, bot = dy + TILE - below * S;
        if (r === RAMP.E || r === RAMP.W) stairSideFace(g, X, dy, L, r, below);
        else {
          // An end shows unless the face carries on along the next tile at the same height.
          const along = (j) => level[j] === L && !ramp[j] && northEdge(level[j + w], ramp[j + w]) === below;
          face(g, X, top, bot - top, world.terrainAt(x, y), x, y, low, !along(i - 1), !along(i + 1));
        }
      }
      if (!L) continue;
      if (r) { stairs(g, X, dy, L, r, ramp[i - 1] === r && level[i - 1] === L, ramp[i + 1] === r && level[i + 1] === L, low); continue; }
      // The top's back edge over lower ground behind it, and its sides: a soft
      // shade cast onto the lower ground, the ink outline, and just inside it
      // a pale rim (the sticker style's white border) so the terrace reads raised.
      const nL = level[i - w], nR = ramp[i - w];
      const top = dy - L * S;
      const bottom = dy + TILE - Math.min(L, below) * S;
      const back = southEdge(nL, nR) < L && nR !== RAMP.S;
      const west = level[i - 1] < L && !ramp[i - 1], east = level[i + 1] < L && !ramp[i + 1];
      if (!low) {
        g.fillStyle = 'rgba(34,48,74,0.16)';
        if (back) g.fillRect(X, top - 5, TILE, 5);
        if (west) g.fillRect(X - 4, top, 4, bottom - top);
        if (east) g.fillRect(X + TILE, top, 4, bottom - top);
        g.strokeStyle = RIM; g.lineWidth = 1.6;
        g.beginPath();
        if (back) { g.moveTo(X, top + 2.2); g.lineTo(X + TILE, top + 2.2); }
        if (west) { g.moveTo(X + 2.2, top); g.lineTo(X + 2.2, dy + TILE - L * S); }
        if (east) { g.moveTo(X + TILE - 2.2, top); g.lineTo(X + TILE - 2.2, dy + TILE - L * S); }
        g.stroke();
      }
      if (back) line(g, X, top + 0.6, X + TILE, top + 0.6, 1.6);
      if (west) line(g, X + 0.6, top, X + 0.6, bottom, 1.5);
      if (east) line(g, X + TILE - 0.6, top, X + TILE - 0.6, bottom, 1.5);
    }
  }
  g.restore();
}

function line(g, x0, y0, x1, y1, wdt) {
  g.strokeStyle = INK_LINE; g.lineWidth = wdt;
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
}

/** A cliff face TILE wide, `hgt` tall, from `top` down: clay or rock with a
 *  grassy lip, a darker foot, a few strata and pebbles, inked top and bottom,
 *  and a soft shadow on the ground at its foot. `openL`/`openR`: its ends show. */
function face(g, X, top, hgt, t, x, y, low, openL, openR) {
  const [base, deep, strata, lip] = faceSet(t);
  g.fillStyle = base; g.fillRect(X, top, TILE, hgt);
  g.fillStyle = deep; g.fillRect(X, top + hgt * 0.58, TILE, hgt * 0.42);
  if (!low) {
    // Cracks and strata, placed by the tile so neighbours don't repeat.
    g.fillStyle = deep;
    for (let k = 0; k < 3; k++) {
      const h = hash(x * 5 + k, y * 3), cx = X + 3 + k * 10 + h * 6;
      g.fillRect(cx, top + hgt * (0.25 + 0.2 * h), 1.4, hgt * 0.45);
    }
    g.fillStyle = strata;
    for (let k = 0; k < 2; k++) {
      const h = hash(x * 3 + k, y), sx = X + 2 + h * 18;
      g.fillRect(sx, top + hgt * (0.32 + 0.22 * k), 6 + hash(y, x + k) * 6, 1.5);
    }
    // The grassy lip hanging over the edge: a band with a scalloped hem.
    g.fillStyle = lip;
    g.fillRect(X, top, TILE, 2.6);
    for (let k = 0; k < 4; k++) {
      const cx = X + 4 + k * 8 + (hash(x + k, y * 3) - 0.5) * 2;
      g.beginPath(); g.ellipse(cx, top + 2.6, 3.4, 2 + hash(x, y + k) * 1.4, 0, 0, Math.PI); g.fill();
    }
    // The ground in front sits in the cliff's shade for a few px.
    const grd = g.createLinearGradient ? g.createLinearGradient(0, top + hgt, 0, top + hgt + 14) : null;
    if (grd) {
      grd.addColorStop(0, 'rgba(34,48,74,0.38)'); grd.addColorStop(0.35, 'rgba(34,48,74,0.16)'); grd.addColorStop(1, 'rgba(34,48,74,0)');
      g.fillStyle = grd; g.fillRect(X, top + hgt, TILE, 14);
    }
  } else {
    g.fillStyle = 'rgba(34,48,74,0.22)'; g.fillRect(X, top + hgt, TILE, 3);
  }
  line(g, X, top + 0.6, X + TILE, top + 0.6, 2);
  line(g, X, top + hgt - 0.6, X + TILE, top + hgt - 0.6, 1.5);
  if (openL) line(g, X + 0.7, top, X + 0.7, top + hgt, 1.6);
  if (openR) line(g, X + TILE - 0.7, top, X + TILE - 0.7, top + hgt, 1.6);
}

const TREAD = '#EFE4CF', RISER = '#C5AF8F', WALL = '#A8957A';

/**
 * A stair on its tile (top-left X, dy before lifting) at level L climbing the
 * `r` way: steps from foot to top, with low walls on any side not joined to
 * the next stair of its flight (`joinL`, `joinR`).
 */
function stairs(g, X, dy, L, r, joinL, joinR, low) {
  const top = dy - northEdge(L, r) * S, bot = dy + TILE - southEdge(L, r) * S, hgt = bot - top;
  const N = 4;
  g.lineWidth = 1.2;
  if (r === RAMP.N || r === RAMP.S) {
    // Climbing toward the camera's far side (N) shows treads and risers; away (S), treads only.
    const step = hgt / N, riser = r === RAMP.N ? S / N : 0;
    for (let k = 0; k < N; k++) {
      const sy = top + k * step;
      g.fillStyle = TREAD; g.fillRect(X, sy, TILE, step - riser);
      if (riser) { g.fillStyle = RISER; g.fillRect(X, sy + step - riser, TILE, riser); }
      if (!low || k === 0) line(g, X, sy + step - riser, X + TILE, sy + step - riser, 1.1);
    }
  } else {
    // Climbing east or west: a sloping flight seen from the side.
    const hw = r === RAMP.E ? L : L + 1, he = r === RAMP.E ? L + 1 : L;
    g.fillStyle = TREAD;
    g.beginPath();
    g.moveTo(X, dy - hw * S); g.lineTo(X + TILE, dy - he * S);
    g.lineTo(X + TILE, dy + TILE - he * S); g.lineTo(X, dy + TILE - hw * S);
    g.closePath(); g.fill();
    for (let k = 1; k < N; k++) {
      const sx = X + (k * TILE) / N, h = hw + ((he - hw) * k) / N;
      line(g, sx, dy - h * S, sx, dy + TILE - h * S, 1.1);
    }
  }
  // Low walls either side (stairs are walled: you can't step off them sideways).
  const wallW = 3;
  if (!joinL) { g.fillStyle = WALL; g.fillRect(X, top, wallW, hgt); line(g, X + wallW, top, X + wallW, bot, 1); }
  if (!joinR) { g.fillStyle = WALL; g.fillRect(X + TILE - wallW, top, wallW, hgt); line(g, X + TILE - wallW, top, X + TILE - wallW, bot, 1); }
  line(g, X, top + 0.5, X + TILE, top + 0.5, 1.3);
  line(g, X, bot - 0.5, X + TILE, bot - 0.5, 1.3);
  if (!joinL) line(g, X + 0.6, top, X + 0.6, bot, 1.5);
  if (!joinR) line(g, X + TILE - 0.6, top, X + TILE - 0.6, bot, 1.5);
}

/** The side of an east/west flight showing under its sloped foot, down to the ground in front. */
function stairSideFace(g, X, dy, L, r, below) {
  const hw = r === RAMP.E ? L : L + 1, he = r === RAMP.E ? L + 1 : L;
  g.fillStyle = WALL;
  g.beginPath();
  g.moveTo(X, dy + TILE - hw * S); g.lineTo(X + TILE, dy + TILE - he * S);
  g.lineTo(X + TILE, dy + TILE - below * S); g.lineTo(X, dy + TILE - below * S);
  g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
}

/**
 * Where raised tile (x, y) is drawn over the ground just behind it (the tile
 * to its north, lower): its front lip, [out.top, out.bot) in flat px. A body
 * standing behind it has its feet in that strip, so the renderer draws the
 * strip again over them (a terrace hides what's behind its edge). False when
 * the tile isn't raised above the ground behind it.
 */
export function rimOver(rel, x, y, out) {
  if (!rel || x < rel.x0 || x > rel.x1 || y <= rel.y0 || y > rel.y1) return false;
  const i = y * rel.w + x, L = rel.level[i];
  if (!L || rel.ramp[i]) return false;
  const back = southEdge(rel.level[i - rel.w], rel.ramp[i - rel.w]);
  if (back >= L) return false;
  out.top = y * TILE - L * S; out.bot = y * TILE - back * S;
  return true;
}
