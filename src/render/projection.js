// The depth view's projection (Settings > Depth view): the one place that says
// where a point of the flat world lands on the screen once the camera is
// tilted, and back. The camera (taps, the hover tile, the Codex's monster
// picker), the renderer (ground, sprites, labels, lights) and the depth pass
// (depthview.js) all go through it, so what you see and what you tap agree.
//
// The ground is a plane seen by a camera leaning back: rows further up the
// screen are further away, so they are drawn smaller and closer together, and
// the top of the screen shows more of the world. As a formula, with (u, v) a
// point's offset from the camera's centre in world pixels:
//
//   s = 1 / (1 - k v)          how much bigger than flat that row is drawn
//   X = cx + u s               (cx: the middle of the screen)
//   Y = cy + c v s             (cy: where the camera's centre sits; c squashes the ground)
//
// That is a true perspective (a homography): straight lines stay straight and
// every row stays level. Sprites don't lie on the ground, they stand on it, so
// they are not squashed: each is drawn at its row's scale s about its feet
// (rowTransform), which keeps the sticker art upright and whole.
//
// Tilt 0 is the flat view exactly (k = 0, c = 1), and callers keep their old
// flat code for it. Everything here is pure: no DOM, no game.

/** The Gentle camera angle's tilt (the original look), and how each part of the look grows with it. */
export const DEPTH_TILT = 1;
/**
 * Settings > Camera angle: how far the camera leans back, as a tilt. Each
 * part of the look below grows with the tilt, so a deeper angle is the same
 * perspective leaning further: the far rows smaller, the ground flatter, you
 * a little lower on the screen. Gentle is the original look; Deep is the
 * default (older saves too).
 */
export const CAMERA_ANGLES = { gentle: DEPTH_TILT, deep: 1.6, deeper: 2 };
export const CAMERA_ANGLE_DEFAULT = 'deep';
/** The tilt for a camera angle's name (anything unknown: the default's). */
export function angleTilt(angle) {
  return CAMERA_ANGLES[angle] || CAMERA_ANGLES[CAMERA_ANGLE_DEFAULT];
}
const TILT_MAX = 2.5;   // the deepest angle with a fight's lean-in, with room to spare
const RECEDE = 0.34;    // k at tilt 1, per screen height: the top row is about 0.8x, the bottom about 1.17x
const SQUASH = 0.09;    // the ground is this much flatter than flat at tilt 1
const LOWER = 0.05;     // the camera's centre (you) sits this far below the middle of the screen at tilt 1
const MARGIN = 2;       // world px of ground drawn past the screen's edge, so the warp never samples outside it

/**
 * The projection for a screen of `vw` x `vh` world pixels (the camera's view)
 * at `tilt` (0 flat .. 1 Gentle, more for the deeper angles), written into `out`. It also carries the
 * flat rectangle the tilted screen sees, offset from the flat view's top-left:
 * the renderer draws the world over that rectangle (fx0, fy0, fw, fh), and its
 * flat centre is (fcx, fcy) inside it.
 */
export function makeProjection(tilt, vw, vh, out = {}) {
  const t = Math.max(0, Math.min(TILT_MAX, tilt || 0));
  out.tilt = t;
  out.vw = vw; out.vh = vh;
  out.k = vh > 0 ? (RECEDE * t) / vh : 0;
  out.c = 1 - SQUASH * t;
  out.scx = vw / 2;
  out.scy = vh * (0.5 + LOWER * t);
  // The flat rows at the top and bottom of the screen, and the row widths there.
  const vTop = relV(out, 0), vBot = relV(out, vh);
  const sTop = 1 / (1 - out.k * vTop);
  const hw = out.scx / sTop;   // the top row is the widest (it is the furthest away)
  const m = t > 0 ? MARGIN : 0;
  out.fx0 = vw / 2 - hw - m;
  out.fy0 = vh / 2 + vTop - m;
  out.fw = 2 * hw + 2 * m;
  out.fh = vBot - vTop + 2 * m;
  out.fcx = vw / 2 - out.fx0;
  out.fcy = vh / 2 - out.fy0;
  out.sTop = sTop;
  out.sBot = 1 / (1 - out.k * vBot);
  return out;
}

/** The flat row offset v (from the camera's centre) that lands on screen row Y. */
export function relV(pj, Y) {
  const dy = Y - pj.scy;
  return dy / (pj.c + pj.k * dy);
}

/** How much bigger than flat the flat row `v` (offset from the centre) is drawn. */
export function rowScaleRel(pj, v) {
  return 1 / Math.max(0.2, 1 - pj.k * v);
}

/** Screen point for a flat offset (u, v) from the camera's centre. */
export function projectRel(pj, u, v, out = {}) {
  const s = rowScaleRel(pj, v);
  out.x = pj.scx + u * s;
  out.y = pj.scy + pj.c * v * s;
  out.s = s;
  return out;
}

/** The flat offset (u, v) from the camera's centre under screen point (X, Y). */
export function unprojectRel(pj, X, Y, out = {}) {
  const v = relV(pj, Y), s = rowScaleRel(pj, v);
  out.u = (X - pj.scx) / s;
  out.v = v;
  out.s = s;
  return out;
}

/** Screen point for a world point, with the camera centred on (cx, cy). */
export function worldToScreen(pj, wx, wy, cx, cy, out = {}) {
  return projectRel(pj, wx - cx, wy - cy, out);
}

/** World point under a screen point, with the camera centred on (cx, cy). */
export function screenToWorld(pj, X, Y, cx, cy, out = {}) {
  const r = unprojectRel(pj, X, Y, out);
  out.x = cx + r.u;
  out.y = cy + r.v;
  return out;
}

/**
 * The drawing transform for things standing on flat row `fy` (in the
 * renderer's flat coordinates, whose centre is (fcx, fcy)): drawn at that
 * row's scale about the row, so a sprite's feet land on its spot of the tilted
 * ground and the sprite stays upright. `rise` stretches it up a touch more
 * (trees and buildings standing tall). Written into `out` as a matrix
 * a, d (scales) and e, f (offsets), in world px: x' = a x + e, y' = d y + f.
 */
export function rowTransform(pj, fy, rise = 0, out = {}) {
  const v = fy - pj.fcy, s = rowScaleRel(pj, v);
  const Y = pj.scy + pj.c * v * s, d = s * (1 + rise);
  out.a = s; out.d = d;
  out.e = pj.scx - s * pj.fcx;
  out.f = Y - d * fy;
  out.s = s;
  return out;
}

const _m = {};
/** Set `ctx` to draw at flat row `fy` (rowTransform), on top of the canvas's
 *  base scale `D` (device px per world px). No projection: nothing changes. */
export function applyRow(ctx, pj, fy, rise = 0) {
  if (!pj) return;
  const m = rowTransform(pj, fy, rise, _m), D = pj.D || 1;
  ctx.setTransform(D * m.a, 0, 0, D * m.d, D * m.e, D * m.f);
}

/** The transform applyRow sets for flat row `fy`, written into `out` as a
 *  whole matrix (a, b, c, d, e, f), for drawing that builds on it (setFrame). */
export function rowMatrix(pj, fy, out = {}) {
  const m = rowTransform(pj, fy, 0, _m), D = pj.D || 1;
  out.a = D * m.a; out.b = 0; out.c = 0; out.d = D * m.d; out.e = D * m.e; out.f = D * m.f;
  return out;
}

/** Set ctx's transform to the matrix `m` (a, b, c, d, e, f) moved to (x, y),
 *  scaled by `k` and turned by `rot`: what translate, scale and rotate would
 *  leave, in one call rather than a save, those three and a restore. */
export function setFrame(ctx, m, x, y, k = 1, rot = 0) {
  const cs = rot ? Math.cos(rot) * k : k, sn = rot ? Math.sin(rot) * k : 0;
  ctx.setTransform(m.a * cs + m.c * sn, m.b * cs + m.d * sn, m.c * cs - m.a * sn, m.d * cs - m.b * sn,
    m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f);
}

/** The canvas's own transform as such a matrix (the identity without one). */
export function ctxMatrix(ctx, out = {}) {
  const t = ctx.getTransform?.();
  out.a = t?.a ?? 1; out.b = t?.b ?? 0; out.c = t?.c ?? 0; out.d = t?.d ?? 1; out.e = t?.e ?? 0; out.f = t?.f ?? 0;
  return out;
}

const _mb = {};
/**
 * Whether a box in flat coordinates (x0..x1 across, y0..y1 down) drawn at
 * flat row `fy` (as applyRow draws it) lands wholly off the screen (pj.vw by
 * pj.vh): then nothing of it shows. The flat rectangle the renderer draws is
 * as wide as the furthest row, so nearer rows' ends fall off the sides.
 */
export function rowBoxOff(pj, fy, x0, y0, x1, y1, rise = 0) {
  const m = rowTransform(pj, fy, rise, _mb);
  return m.a * x1 + m.e < 0 || m.a * x0 + m.e > pj.vw || m.d * y1 + m.f < 0 || m.d * y0 + m.f > pj.vh;
}

/** Back to drawing straight onto the screen (world px, no tilt). */
export function applyScreen(ctx, pj) {
  if (!pj) return;
  const D = pj.D || 1;
  ctx.setTransform(D, 0, 0, D, 0, 0);
}

/** A flat point (renderer coordinates) on the screen: { x, y, s }. */
export function projectFlat(pj, fx, fy, out = {}) {
  return projectRel(pj, fx - pj.fcx, fy - pj.fcy, out);
}

const _edge = { n: 0, s: 0 };
/**
 * The tile under a flat point (wx, wy) where the ground may be raised (the
 * hills, game/relief.js): a raised tile is drawn `lift` px up the screen, so
 * the point can lie on a tile further south than flat. `edgeLift(x, y, o)`
 * writes how far up a tile's north and south edges are drawn (o.n, o.s; they
 * differ on a stair) and `maxLift` is the most any can be. The nearest tile
 * drawn over the point wins (rows nearer the camera are drawn over the ones
 * behind); a point on a cliff face picks the ground at its foot. Written into
 * `out` as { x, y }. With no raised ground it is the flat tile exactly.
 */
export function liftedTile(wx, wy, edgeLift, maxLift, out = {}, T = 32) {
  const x = Math.floor(wx / T), flat = Math.floor(wy / T);
  out.x = x; out.y = flat;
  let foot = null;
  for (let y = Math.floor((wy + maxLift) / T); y >= flat; y--) {
    edgeLift(x, y, _edge);
    const top = y * T - _edge.n, bot = (y + 1) * T - _edge.s;
    if (wy >= top && wy < bot) { out.y = y; return out; }
    if (wy < top) foot = y;   // (the nearest tile still below the point: the foot of a face)
  }
  if (foot !== null) out.y = foot;
  return out;
}
