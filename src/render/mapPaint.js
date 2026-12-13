// Pure map painter shared between OffscreenCanvas and the Canvas fallback.
// Keep this module independent of the DOM and the game data registries.
import { TERRAIN } from '../data/terrain.js';

// ======================= The sticker map =======================
// The minimap and the world map are drawn as a hand-painted sticker map
// rather than one flat pixel per tile: rounded shapes, a navy ink coastline
// with a pale foam band inside it, cream roads with a darker hairline, a
// little paper grain, ripples on the water, and (on the minimap) tree blobs,
// pebbles and cream building blocks baked on top. The ground never changes,
// so it is painted once per chunk (minimap) or once in all (world map) and
// only copied afterwards: the per-refresh work stays a few drawImage calls.

const T = TERRAIN;
// The sticker map's palette: the painted ground's colours (MINIMAP_RGB) a
// touch lighter and creamier, so it reads as a printed map, not a screenshot.
export const ART_RGB = {
  [T.GRASS]: [150, 201, 104],
  [T.DARKGRASS]: [118, 176, 90],
  [T.PATH]: [246, 225, 182],
  [T.SAND]: [250, 226, 180],
  [T.STONE]: [240, 228, 208],
  [T.WOOD]: [206, 158, 108],
  [T.WATER]: [92, 186, 230],
};
// Each kind's edge where it meets the green (the hairline round a road or plaza).
const ART_EDGE = {
  [T.PATH]: [205, 156, 100],
  [T.SAND]: [222, 186, 132],
  [T.STONE]: [196, 174, 146],
  [T.WOOD]: [150, 104, 64],
};
export const ART_INK = [34, 48, 74];          // the navy ink line round every coast
const FOAM = [222, 244, 252], SHALLOW = [150, 214, 242], RIPPLE = [186, 230, 248];
const GREEN = (t) => t === T.GRASS || t === T.DARKGRASS;

/** A cheap, repeatable 0..1 hash of two integers (paper grain, ripples). */
function hash2(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// The painter below runs over every pixel of the world map (a few hundred
// thousand on its first opening) and of each minimap chunk baked as you walk,
// so it works from flat arrays: each tile's ground read once, per-column and
// per-row facts worked out once, no calls per pixel. The rules are the
// original ones (a tile's own kind, a rounded-off corner where both
// neighbours towards it are another kind, the ink, foam and hairlines up to a
// few pixels from an edge, a little grain), and so is the arithmetic, so the
// picture comes out the same to the last bit (tests/minimapdeluxe.test.mjs).

/** Paint the sticker map's ground for tiles [x0, x0+tw) x [y0, y0+th) at `R`
 *  pixels per tile into `d` (RGBA, tw*R by th*R). Pure: no canvas needed. */
export function paintMinimapArt(world, d, x0, y0, tw, th, R) {
  const ink = Math.max(1, Math.round(R / 5)), foam = Math.max(1, Math.round(R * 0.3)), S = foam * 2;
  const M = S, pw = tw * R, ph = th * R, ew = pw + 2 * M, eh = ph + 2 * M;
  const gx0 = x0 * R - M, gy0 = y0 * R - M;
  // The ground of every tile the pixels (with their margin) can look at, and one more all round.
  const tx0 = Math.floor(gx0 / R) - 1, ty0 = Math.floor(gy0 / R) - 1;
  const tcw = Math.floor((gx0 + ew - 1) / R) + 1 - tx0 + 1, tch = Math.floor((gy0 + eh - 1) / R) + 1 - ty0 + 1;
  const TT = new Uint8Array(tcw * tch);
  for (let j = 0; j < tch; j++) for (let i = 0; i < tcw; i++) TT[j * tcw + i] = world.terrainAt(tx0 + i, ty0 + j);
  const tAt = (X, Y) => TT[(Y - ty0) * tcw + X - tx0];
  // A tile whose neighbours are all its own kind is plain inside: its pixels
  // need no corner rounding or edge search (most of the map), only grain.
  const plain = new Uint8Array((tw + 2) * (th + 2));
  for (let ty = -1; ty <= th; ty++) for (let tx = -1; tx <= tw; tx++) {
    const X = x0 + tx, Y = y0 + ty, t = tAt(X, Y);
    let same = 1;
    for (let j = -1; j <= 1 && same; j++) for (let i = -1; i <= 1; i++) if (tAt(X + i, Y + j) !== t) { same = 0; break; }
    plain[(ty + 1) * (tw + 2) + tx + 1] = same;
  }
  // Each pixel's kind, with a margin so edges can look across a chunk's
  // border: its tile's, or in a rounded-off corner its neighbours'.
  const colT = new Int32Array(ew), colQ = new Int32Array(ew), colC = new Float64Array(ew);
  for (let i = 0; i < ew; i++) {
    const gx = gx0 + i, tx = Math.floor(gx / R), fx = (gx - tx * R + 0.5) / R, cx = fx - 0.5;
    colT[i] = tx - tx0; colQ[i] = fx < 0.5 ? -1 : 1; colC[i] = cx * cx;
  }
  const E = new Uint8Array(ew * eh);
  for (let j = 0; j < eh; j++) kindRow(E, j, ew, gy0, R, ty0, tcw, TT, colT, colQ, colC);
  // Per column and per row of the picture: which tile column/row of `plain`.
  const pcol = new Int32Array(pw);
  for (let x = 0; x < pw; x++) pcol[x] = Math.floor((gx0 + M + x) / R) - x0 + 1;
  const ns = Math.max(1, R >> 2);   // paper grain: blocks of this many pixels
  const cw = Math.max(3, Math.round(R * 1.5)), cwOn = Math.max(1, Math.round(cw * 0.45));
  const grainR = R >= 4 ? 1 : 0.4, half = R >> 1;
  const rgb = [], edge = [];   // each kind's colour and hairline, looked up by kind
  for (let t = 0; t < 256; t++) { rgb.push(ART_RGB[t] || ART_RGB[T.GRASS]); edge.push(ART_EDGE[t] || null); }
  const st = { d, E, R, M, ew, pw, gx0, gy0, x0, y0, tw, th, S, ink, foam, plain, pcol, ns, cw, cwOn, grainR, half, rgb, edge };
  // (A row at a time: a small function the engine optimises after a few rows,
  // where one long loop would run slowly until it was swapped mid-way.)
  for (let y = 0; y < ph; y++) artRow(st, y);
}

/** Each pixel's kind along one row `j` of the margin-wide grid. */
function kindRow(E, j, ew, gy0, R, ty0, tcw, TT, colT, colQ, colC) {
  const gy = gy0 + j, ty = Math.floor(gy / R), fy = (gy - ty * R + 0.5) / R, cy = fy - 0.5, cy2 = cy * cy;
  const row = (ty - ty0) * tcw, nrow = (ty + (fy < 0.5 ? -1 : 1) - ty0) * tcw, base = j * ew;
  for (let i = 0; i < ew; i++) {
    const c = colT[i], t = TT[row + c], a = TT[row + c + colQ[i]];
    E[base + i] = a === t || a !== TT[nrow + c] ? t : colC[i] + cy2 > 0.25 ? a : t;
  }
}

/** Paint row `y` of the picture (see paintMinimapArt). */
function artRow(st, y) {
  const { d, E, R, M, ew, pw, gx0, gy0, y0, tw, th, S, ink, foam, plain, pcol, ns, cw, cwOn, grainR, half, rgb, edge } = st;
  const gy = gy0 + M + y, prow = Math.floor(gy / R) - y0 + 1;
  const rowPlain = prow >= 0 && prow < th + 2 ? prow * (tw + 2) : -1;
  const hy = Math.floor(gy / ns), rippleRow = R >= 4 && gy % R === half, rippleY = Math.floor(gy / R);
  const planks = R >= 4 && gy % half === 0, pave = R >= 6 && gy % R === 0;
  for (let x = 0; x < pw; x++) {
    const ei = (y + M) * ew + x + M, t = E[ei], gx = gx0 + M + x;
    // How far (in pixels, up to S) to the nearest other kind, and which kind.
    let dist = 0, n = t;
    const pc = pcol[x];
    if (!(rowPlain >= 0 && pc >= 0 && pc < tw + 2 && plain[rowPlain + pc] === 1)) {
      for (let k = 1; k <= S && !dist; k++) {
        const l = E[ei - k], r = E[ei + k], u = E[ei - k * ew], b = E[ei + k * ew];
        if (l !== t) { dist = k; n = l; } else if (r !== t) { dist = k; n = r; }
        else if (u !== t) { dist = k; n = u; } else if (b !== t) { dist = k; n = b; }
      }
    }
    let c = rgb[t], k = 1;
    const h = hash2(Math.floor(gx / ns), hy);
    if (t === T.WATER) {
      if (dist && n !== T.WATER && dist <= foam) c = FOAM;
      else if (dist && n !== T.WATER) c = SHALLOW;
      else {
        // Little ripple dashes scattered over open water (too small to read on the world map).
        if (rippleRow && hash2(Math.floor(gx / cw), rippleY) < 0.16 && gx % cw < cwOn) c = RIPPLE;
      }
    } else if (dist && n === T.WATER && dist <= ink) c = ART_INK;
    else if (dist <= ink && dist && !GREEN(t) && GREEN(n) && edge[t]) c = edge[t];
    else {
      if (dist && dist <= ink && GREEN(t) && !GREEN(n) && n !== T.WATER) k = 0.9;   // a soft shade where the lawn meets a road
      // (A small map, the world map, keeps the grain faint and leaves out tufts.)
      k *= 1 + (h - 0.5) * (GREEN(t) ? 0.09 : 0.05) * grainR;
      if (GREEN(t) && R >= 4 && h > 0.965) c = t === T.GRASS ? TUFT_LIGHT : TUFT_DARK;   // the odd tuft
      else if (t === T.WOOD && planks) k *= 0.86;           // planks
      else if (t === T.STONE && pave) k *= 0.96;   // paving
      else if (t === T.STONE && R >= 6 && gx % R === 0) k *= 0.96;
    }
    const o = (y * pw + x) * 4;
    d[o] = c[0] * k; d[o + 1] = c[1] * k; d[o + 2] = c[2] * k; d[o + 3] = 255;
  }
}
const TUFT_LIGHT = [184, 222, 136], TUFT_DARK = [92, 150, 72];

// Building roofs: a pastel picked per building, like the painted shophouses.
const ROOFS = ['#F6A7A0', '#9ED9C4', '#C7B5F0', '#FFD98A', '#9CCBF2'];

/** Draw the static things over a painted patch of ground (`c` is its canvas
 *  context, tile (x0, y0) at its top-left, `R` pixels per tile): cream
 *  building blocks with a navy outline, tree blobs, pebbles, fishing ripples. */
export function drawMinimapDecor(c, world, x0, y0, tw, th, R) {
  if (!world.objectsIn) return;
  const objs = world.objectsIn(x0 - 12, y0 - 1, x0 + tw + 1, y0 + th + 12);
  // Buildings first (landmarks, stalls), then trees and rocks over the ground.
  decorBuildings(c, objs, 0, objs.length, x0, y0, R);
  decorNature(c, objs, 0, objs.length, x0, y0, tw, th, R);
}

/** drawMinimapDecor's buildings, for objs[from, to). */
export function decorBuildings(c, objs, from, to, x0, y0, R) {
  const lw = Math.max(0.75, R / 8);
  for (let i = from; i < to; i++) {
    const o = objs[i], def = o.def, fp = def.footprint;
    if (!fp && def.type !== 'stall' && def.type !== 'bank') continue;
    const [fw, fd] = fp || [1, 1];
    const x = (o.x - x0) * R + R * 0.08, y = (o.y - fd + 1 - y0) * R + R * 0.08, w = fw * R - R * 0.16, h = fd * R - R * 0.16;
    if (def.backdrop) {
      c.fillStyle = 'rgba(84,97,77,.28)';
      c.fillRect(x, y, w, h);
      continue;
    }
    c.fillStyle = 'rgba(34,48,74,0.25)';
    c.fillRect(x + lw, y + lw * 1.6, w, h);
    c.fillStyle = '#FFF6E4';
    c.fillRect(x, y, w, h);
    c.fillStyle = ROOFS[(o.x * 7 + o.y * 3) % ROOFS.length];
    c.fillRect(x, y, w, Math.max(1, h * 0.42));
    if (R >= 4) { c.strokeStyle = '#22304A'; c.lineWidth = lw; c.strokeRect(x + lw / 2, y + lw / 2, w - lw, h - lw); }
  }
}

/** drawMinimapDecor's trees, rocks and fishing ripples, for objs[from, to). */
export function decorNature(c, objs, from, to, x0, y0, tw, th, R) {
  const lw = Math.max(0.75, R / 8);
  for (let i = from; i < to; i++) {
    const o = objs[i], type = o.def.type;
    if (type !== 'tree' && type !== 'rock' && type !== 'fishing') continue;
    if (o.x < x0 - 1 || o.y < y0 - 1 || o.x > x0 + tw || o.y > y0 + th) continue;
    const cx = (o.x - x0 + 0.5) * R, cy = (o.y - y0 + 0.5) * R;
    if (type === 'tree') {
      const r = R * 0.68;
      c.fillStyle = 'rgba(34,48,74,0.22)';
      c.beginPath(); c.ellipse(cx + r * 0.15, cy + r * 0.55, r, r * 0.6, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#3E8C47';
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
      if (R >= 4) {
        c.strokeStyle = 'rgba(34,48,74,0.55)'; c.lineWidth = lw * 0.8; c.stroke();
        c.fillStyle = '#7CC46A';
        c.beginPath(); c.arc(cx - r * 0.3, cy - r * 0.3, r * 0.42, 0, Math.PI * 2); c.fill();
      }
    } else if (type === 'rock') {
      const r = R * 0.32;
      c.fillStyle = '#CFC7BC';
      c.beginPath(); c.ellipse(cx, cy, r * 1.15, r, 0, 0, Math.PI * 2); c.fill();
      if (R >= 4) { c.strokeStyle = 'rgba(34,48,74,0.6)'; c.lineWidth = lw * 0.8; c.stroke(); }
    } else if (R >= 4) {
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = lw;
      c.beginPath(); c.arc(cx, cy, R * 0.3, 0, Math.PI * 2); c.stroke();
    }
  }
}
