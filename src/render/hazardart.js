// The painted boss warnings (art sheets TG-1 and TG-2, assets/fx/): danger
// circles, tiles, lanes, crosses, rings, quakes, meteors and the safe circle on
// the ground; the cast glow under a boss and the interrupt badge over its cast
// bar; the healer's beacon, the healing beam and the pulse on the boss it mends.
//
// Each function draws the painted version and returns true, or returns false
// (drawing nothing) while a picture it needs is still loading, and always in the
// tests (no `Image`), so its caller in bossmechfx.js draws the canvas version.
//
// The ground markings are seen straight from above, so they lie in the flat
// ground layer and tilt with it in the depth view. The badges and the meteor
// stand up off the ground: `up` (1 / the ground's squash) stretches them back
// upright there. Nothing here allocates per frame; the repeating lane and beam
// are baked once into long ribbons (see ribbon()).
import { TILE } from '../config.js';
import { hazardIn, hazardPulse } from './creatureanim.js';
import { fxImage, fxTinted } from './fxart.js';
import { clamp01, smooth } from './motionkit.js';

const hz = (k) => fxImage(`fx-hazard-${k}`);
// Each piece's pictures, so a piece is only drawn painted once all have loaded.
const NEED = { circle: ['circle', 'fill', 'warning'], quake: ['quake', 'fill'], meteors: ['meteor_shadow', 'meteor', 'circle', 'warning'],
  tile: ['tile', 'fill'], lane: ['lane', 'lane_end'], cross: ['cross'], ring: ['ring'] };
function ready(kind) {
  for (const k of NEED[kind]) if (!hz(k)) return false;
  return true;
}

// The repeating strips: where their band lies in the picture (the brief: the
// lane a third of its cell, centred; the beam a fifth), in picture pixels.
const LANE_BAND = [128, 128];       // y, height in the 384 px cell
const BEAM_BAND = [205, 102];       // y, height in the 512 px cell
const LANE_END_TIP = 346 / 384;     // the lane end's arrowhead stops at 90% of its cell

// A strip laid end to end `n` times on one canvas, once, at the picture's own
// size: drawing a window of it is one drawImage a frame, with no seams where
// the copies meet (they meet on whole pixels here). Null headless.
const _ribbons = {};
function ribbon(key, img, band, n) {
  const id = `${key}|${n}`;
  let r = _ribbons[id];
  if (r !== undefined) return r;
  r = null;
  if (typeof document !== 'undefined') {
    const W = img.naturalWidth, c = document.createElement('canvas');
    c.width = W * n; c.height = band[1];
    const g = c.getContext('2d');
    if (g) {
      for (let i = 0; i < n; i++) g.drawImage(img, 0, band[0], W, band[1], i * W, 0, W, band[1]);
      r = { c, piece: W, h: band[1] };
    }
  }
  _ribbons[id] = r;
  return r;
}

/**
 * Draw `len` px of a ribbon (h px thick, centred on y = 0 of the current
 * transform, starting at x = 0), its pattern slid by `slide` (0..1 of a
 * piece). False if the ribbon is too short or not baked (headless).
 */
function drawRibbon(ctx, r, len, h, slide = 0) {
  if (!r || len <= 0) return false;
  const k = h / r.h, srcLen = len / k, sx = (slide % 1) * r.piece;
  if (sx + srcLen > r.c.width) return false;
  ctx.drawImage(r.c, sx, 0, srcLen, r.h, 0, -h / 2, len, h);
  return true;
}

/** The common look of a marked patch: fading in, its glow beating faster as the strike nears. */
function begin(ctx, h, timeMs, calm) {
  const age = timeMs - h.start;
  ctx.globalAlpha = calm ? 1 : hazardIn(age);
  return calm ? 0.5 : hazardPulse(age, h.dur);
}

/** The exact tiles under a round marking stay faintly red, so its corners still read as danger. */
function underlay(ctx, x, y, w, pulse) {
  const a = ctx.globalAlpha;
  ctx.globalAlpha = a * (0.55 + pulse * 0.2);
  ctx.fillStyle = 'rgba(213,35,65,0.22)';
  ctx.fillRect(x, y, w, w);
  ctx.globalAlpha = a;
}

/** The '!' badge standing over a blast's centre (upright in the depth view). */
function badge(ctx, cx, cy, pulse, up) {
  const img = hz('warning'), s = 26 + pulse * 3;
  ctx.drawImage(img, cx - s / 2, cy - s * up * 0.75, s, s * up);
}

/** One square piece: a circle (blast, nova, twin, chase, the big circle), a quake, a meteor drop or a single tile. */
function drawPiece(ctx, h, ox, oy, timeMs, calm, up, detail) {
  const kind = h.r === 0 ? 'tile' : h.kind === 'quake' ? 'quake' : h.kind === 'meteors' ? 'meteors' : 'circle';
  if (!ready(kind)) return false;
  const k = clamp01((timeMs - h.start) / h.dur);
  const x = (h.cx - h.r) * TILE - ox, y = (h.cy - h.r) * TILE - oy, w = (h.r * 2 + 1) * TILE;
  const cx = x + w / 2, cy = y + w / 2, a0 = ctx.globalAlpha;
  const pulse = begin(ctx, h, timeMs, calm), a = ctx.globalAlpha;
  if (kind === 'tile') {
    ctx.globalAlpha = a * (0.8 + 0.2 * k);
    ctx.drawImage(hz('tile'), x, y, w, w);
    const iw = w * 0.9 * k;
    ctx.globalAlpha = a * 0.7;
    if (iw > 1) ctx.drawImage(hz('fill'), cx - iw / 2, cy - iw / 2, iw, iw);
    if (detail && !calm) advancingRim(ctx, cx, cy, iw, k, true, a);
  } else if (kind === 'meteors') {
    // The shadow grows as the rock comes down, landing as it fills the circle.
    underlay(ctx, x, y, w, pulse);
    ctx.globalAlpha = a * 0.5;
    ctx.drawImage(hz('circle'), x, y, w, w);
    const sw = w * (0.35 + 0.65 * k);
    ctx.globalAlpha = a * (0.6 + 0.4 * k);
    ctx.drawImage(hz('meteor_shadow'), cx - sw / 2, cy - sw / 2, sw, sw);
    const t = (k - 0.55) / 0.45;
    if (t > 0) {
      const m = w * 0.8, drop = (1 - t) * (1 - t) * w * 2.2;
      ctx.globalAlpha = a * Math.min(1, t * 2.5);
      ctx.drawImage(hz('meteor'), cx - m / 2 + drop * 0.25, cy - m * up * 0.8 - drop * up, m, m * up);
    } else if (h.sign !== false) { ctx.globalAlpha = a; badge(ctx, cx, cy, pulse, up); }
  } else {
    underlay(ctx, x, y, w, pulse);
    ctx.globalAlpha = a * (0.82 + pulse * 0.18);
    ctx.drawImage(hz(kind === 'quake' ? 'quake' : 'circle'), x, y, w, w);
    // The fill grows from the middle: when it reaches the rim, the attack lands.
    const iw = w * k;
    ctx.globalAlpha = a * (kind === 'quake' ? 0.6 : 0.85);
    if (iw > 1) ctx.drawImage(hz('fill'), cx - iw / 2, cy - iw / 2, iw, iw);
    if (detail && !calm && !h.safe) advancingRim(ctx, cx, cy, iw, k, false, a);
    const centreSafe = h.safe && Math.hypot(h.cx - h.safe.cx, h.cy - h.safe.cy) <= h.safe.r + 0.5;
    if (kind === 'circle' && h.sign !== false && !centreSafe) { ctx.globalAlpha = a; badge(ctx, cx, cy, pulse, up); }
  }
  ctx.globalAlpha = a0;
  return true;
}

// A thin edge traces the countdown fill. The outer danger marker stays
// anchored to the affected tiles throughout the warning.
function advancingRim(ctx, cx, cy, size, k, square, alpha) {
  if (size < 4 || k >= 1) return;
  const r = size / 2 - 1.5;
  ctx.save();
  ctx.globalAlpha = alpha * (.23 + .48 * smooth(k));
  ctx.strokeStyle = '#fff4cb'; ctx.lineWidth = 1.25;
  ctx.beginPath();
  if (square) ctx.rect(cx - r, cy - r, 2 * r, 2 * r);
  else ctx.arc(cx, cy, r * .88, 0, Math.PI * 2);
  ctx.stroke(); ctx.restore();
}

/** A lane of tiles from list[i] to list[j - 1] (straight or diagonal): the strip repeated, its arrowhead at the far end. */
function drawLane(ctx, list, i, j, ox, oy, timeMs, calm, detail) {
  if (!ready('lane')) return false;
  const h0 = list[i], h1 = list[j - 1];
  const sx = Math.sign(h1.cx - h0.cx), sy = Math.sign(h1.cy - h0.cy);
  if (!sx && !sy) return false;
  const step = Math.hypot(sx, sy) * TILE, n = j - i;
  const ang = Math.atan2(sy, sx), band = TILE * (sx && sy ? 1.2 : 1);
  const s = band / LANE_BAND[1], endImg = hz('lane_end');
  const endLen = endImg.naturalWidth * s * LANE_END_TIP;
  const len = n * step, strip = len - endLen;
  const r = ribbon('lane', hz('lane'), LANE_BAND, 1 + Math.ceil(strip / (hz('lane').naturalWidth * s)));
  const k = clamp01((timeMs - h0.start) / h0.dur);
  const a0 = ctx.globalAlpha;
  const pulse = begin(ctx, h0, timeMs, calm), a = ctx.globalAlpha;
  ctx.save();
  // From the near edge of the first tile, along the lane.
  ctx.translate((h0.cx + 0.5 - sx / 2) * TILE - ox, (h0.cy + 0.5 - sy / 2) * TILE - oy);
  ctx.rotate(ang);
  ctx.globalAlpha = a * (0.8 + pulse * 0.2);
  if (!drawRibbon(ctx, r, strip, band)) { ctx.restore(); ctx.globalAlpha = a0; return false; }
  const eh = endImg.naturalHeight * s;
  ctx.drawImage(endImg, strip, -eh / 2, endImg.naturalWidth * s, eh);
  // The strike creeps along the lane: when it reaches the arrowhead, it lands.
  ctx.globalAlpha = a * 0.55;
  drawRibbon(ctx, r, Math.max(0, strip * k), band);
  if (detail && !calm && k > .05 && k < 1) {
    const lead = len * k, back = Math.max(0, lead - Math.min(band * .34, len - lead));
    ctx.beginPath(); ctx.moveTo(back, -band * .26); ctx.lineTo(lead, 0); ctx.lineTo(back, band * .26);
    ctx.strokeStyle = '#fff4cb'; ctx.lineWidth = 1.4; ctx.lineJoin = 'round';
    ctx.globalAlpha = a * (.38 + .46 * smooth(k)); ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = a0;
  return true;
}

/** One picture over a whole attack's tiles (the cross, the ring), with a copy growing from its middle as the strike nears. */
function drawShape(ctx, key, list, i, j, ox, oy, timeMs, calm) {
  if (!ready(key)) return false;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let q = i; q < j; q++) {
    const p = list[q];
    if (p.cx - p.r < x0) x0 = p.cx - p.r;
    if (p.cy - p.r < y0) y0 = p.cy - p.r;
    if (p.cx + p.r > x1) x1 = p.cx + p.r;
    if (p.cy + p.r > y1) y1 = p.cy + p.r;
  }
  if (x1 - x0 !== y1 - y0) return false;
  const h = list[i], img = hz(key), k = clamp01((timeMs - h.start) / h.dur);
  const x = x0 * TILE - ox, y = y0 * TILE - oy, w = (x1 - x0 + 1) * TILE, cx = x + w / 2, cy = y + w / 2;
  const a0 = ctx.globalAlpha;
  const pulse = begin(ctx, h, timeMs, calm), a = ctx.globalAlpha;
  ctx.globalAlpha = a * (0.78 + pulse * 0.22);
  ctx.drawImage(img, x, y, w, w);
  const iw = w * k;
  ctx.globalAlpha = a * 0.45;
  if (iw > 1) ctx.drawImage(img, cx - iw / 2, cy - iw / 2, iw, iw);
  ctx.globalAlpha = a0;
  return true;
}

/**
 * Draw one attack's pieces (list[i] .. list[j - 1]: they share their boss,
 * kind and start) painted. False if a picture is still loading: then nothing
 * has been drawn and the caller draws them on the canvas.
 */
export function drawHazardArt(ctx, list, i, j, ox, oy, timeMs, calm, up = 1, detail = true) {
  const h = list[i];
  if (h.kind === 'line' && j - i > 1) return drawLane(ctx, list, i, j, ox, oy, timeMs, calm, detail);
  if (h.kind === 'cross' && j - i > 1) return drawShape(ctx, 'cross', list, i, j, ox, oy, timeMs, calm);
  if (h.kind === 'ring' && j - i > 1) return drawShape(ctx, 'ring', list, i, j, ox, oy, timeMs, calm);
  // Scattered pieces: all ready, or all on the canvas (never half and half).
  for (let q = i; q < j; q++) {
    const p = list[q];
    if (!ready(p.r === 0 ? 'tile' : p.kind === 'quake' ? 'quake' : p.kind === 'meteors' ? 'meteors' : 'circle')) return false;
  }
  for (let q = i; q < j; q++) drawPiece(ctx, list[q], ox, oy, timeMs, calm, up, detail);
  return true;
}

/** The green safe circle (the circle mechanic's hole) stays on its exact radius. */
export function drawSafeArt(ctx, h, ox, oy, tile) {
  const img = hz('safe');
  if (!img) return false;
  const s = h.safe, d = (s.r * 2 + 1) * tile;
  const cx = (s.cx + 0.5) * tile - ox, cy = (s.cy + 0.5) * tile - oy;
  ctx.drawImage(img, cx - d / 2, cy - d / 2, d, d);
  return true;
}

// ---------------- Casts and healers ----------------

function castFrame(ctx, key, col, x, y, w, alpha) {
  if (alpha <= 0) return;
  const img = fxTinted(key, col);
  const h = w * (img.height || img.naturalHeight) / (img.width || img.naturalWidth);
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, x - w / 2, y - h * .55, w, h);
}

/**
 * The glow on the ground under a boss charging a move (its cast mechanic, or
 * the flourish before a signature move): `k` 0..1 through the charge, tinted
 * `col` (baked once per colour), blooming into the full glow. Feet at
 * (x, y), `sc` the boss's scale.
 */
export function drawCastGlow(ctx, x, y, sc, k, col, timeMs, calm) {
  const base = 'fx-cast-glow', full = 'fx-cast-glow_full';
  const baseReady = fxImage(base), fullReady = fxImage(full);
  if (!baseReady && !fullReady) return false;
  const blend = !fullReady ? 0 : !baseReady ? 1 : smooth((k - .62) / .26);
  const w = 76 * sc * (calm ? 1 : .9 + .1 * smooth(k) + Math.sin(timeMs * .006) * .014);
  const a0 = ctx.globalAlpha;
  const a = a0 * Math.min(1, 0.45 + k);
  const tint = col || '#b48aff';
  castFrame(ctx, base, tint, x, y, w, a * (1 - blend));
  castFrame(ctx, full, tint, x, y, w, a * blend);
  ctx.globalAlpha = a0;
  return true;
}

/** The interrupt badge floating over a cast bar at (cx, y): hit it now with a skill. */
export function drawInterruptBadge(ctx, cx, y, timeMs, calm) {
  const img = fxImage('fx-cast-interrupt');
  if (!img) return false;
  const s = 24, bob = calm ? 0 : Math.sin(timeMs * 0.009) * 1.5;
  ctx.drawImage(img, cx - s / 2, y - s + bob, s, s);
  return true;
}

/** The healer's beacon (a mint badge) at (x, y); a touch bigger while it is your target. */
export function drawHealerBeacon(ctx, x, y, selected) {
  const img = fxImage('fx-heal-beacon');
  if (!img) return false;
  const s = selected ? 24 : 20;
  ctx.drawImage(img, x - s / 2, y - s / 2, s, s);
  return true;
}

/**
 * The healing beam from (x, y) to (bx, by): the painted ribbon laid end to
 * end along it and flowing toward the boss, thinner on low graphics.
 */
export function drawHealBeamArt(ctx, x, y, bx, by, timeMs, detail, calm) {
  const img = fxImage('fx-heal-tether');
  if (!img) return false;
  const dx = bx - x, dy = by - y, len = Math.hypot(dx, dy);
  if (len < 1) return true;
  const hgt = detail ? 13 : 10, piece = img.naturalWidth * hgt / BEAM_BAND[1];
  const r = ribbon('beam', img, BEAM_BAND, 2 + Math.ceil(len / piece));
  if (!r) return false;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx));
  // (Sliding the window back makes the pattern run from the healer to the boss.)
  const ok = drawRibbon(ctx, r, len, hgt, calm ? 0 : 1 - (timeMs * 0.0006) % 1);
  ctx.restore();
  return ok;
}

/** A green ring breathing out from under a boss its healers are mending (a beat every ~1.6s). */
export function drawHealPulse(ctx, x, y, sc, timeMs, calm) {
  const img = fxImage('fx-heal-pulse');
  if (!img) return false;
  const t = calm ? 0.5 : (timeMs % 1600) / 1600;
  const w = 60 * sc * (0.8 + 0.4 * t), hgt = w * img.naturalHeight / img.naturalWidth;
  const a0 = ctx.globalAlpha;
  ctx.globalAlpha = a0 * (calm ? 0.7 : Math.sin(t * Math.PI) * 0.9);
  ctx.drawImage(img, x - w / 2, y - hgt * 0.55, w, hgt);
  ctx.globalAlpha = a0;
  return true;
}

/**
 * Under a boss, on the ground (feet at (x, y)): the cast glow while it charges
 * its cast mechanic or the flourish before a signature move (`castT`, tinted
 * to the move), and the heal pulse while its healers mend it.
 */
export function drawBossGlow(ctx, n, x, y, sc, timeMs, calm) {
  const m = n.mech;
  if (m?.type === 'cast' && m.dur) drawCastGlow(ctx, x, y, sc, clamp01((timeMs - m.start) / m.dur), '#b48aff', timeMs, calm);
  else if (n.castT > 0) drawCastGlow(ctx, x, y, sc, 1 - n.castT / 700, n.castCol, timeMs, calm);
  if (beingHealed(n)) drawHealPulse(ctx, x, y, sc, timeMs, calm);
}

/** Does boss `n` have a healer still mending it? (No allocation: this runs per boss per frame.) */
export function beingHealed(n) {
  const adds = n.mech?.type === 'adds' ? n.mech.adds : null;
  if (!adds) return false;
  for (let i = 0; i < adds.length; i++) if (adds[i].alive && adds[i].hp > 0) return true;
  return false;
}

