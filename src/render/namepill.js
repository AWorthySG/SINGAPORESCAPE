// World lettering is painted as small paper labels, enamel signs and combat
// badges in the game's ink and parchment palette. A label is painted once
// into a small bitmap, cached by words, style and drawing scale, then copied
// with one drawImage. Headless runs paint the words directly onto the context.
import { TAG_H } from './worldlabels.js';
import { ArtCache } from './artCache.js';

const FONT = 'Nunito,"Trebuchet MS",sans-serif';
const INK = '#22304A';
const PARCHMENT = '#fffaea', PAPER_EDGE = '#f5e5c3', GOLD = '#a07847';

// Keep the original resource-label footprint and type metrics. Focus changes
// the rim and paper colour so you can spot the label for the node in use.
const nodeStyle = (text, fill, shade, focus = false) => ({
  fill: focus ? '#fff3ce' : fill,
  shade: focus ? '#f5d9a1' : shade,
  text, size: 10, weight: 700, height: 13, padding: 4, baseline: 'alphabetic', offset: 3.5,
  line: focus ? 1 : 0.75, rim: focus ? GOLD : '#536575', radius: 4,
});

// fill, text colour, font size, weight and hairline width for each kind of tag.
export const PILL_STYLES = {
  town: { fill: PARCHMENT, shade: PAPER_EDGE, text: INK, size: 9.5, weight: 800, line: 0.75, rim: '#536575', radius: 4.5 },
  townFocus: { fill: '#fff4d5', shade: '#f5dca9', text: INK, size: 10, weight: 900, line: 1, rim: '#765733', radius: 4.5 },
  speech: { fill: '#fffdf5', shade: '#f8efda', text: '#354358', size: 9.5, weight: 800, line: 0.75, rim: '#768389' },
  sign: { fill: '#fff5da', shade: '#eed1a1', text: INK, size: 10.5, weight: 800, line: 0.85, rim: '#725538', radius: 3 },
  mrt: { fill: '#2b5660', shade: '#1d3d46', text: '#fff5da', size: 10.5, weight: 900, line: 1.1, rim: '#c39f6a', radius: 3 },
  ferry: { fill: '#805344', shade: '#653b31', text: '#fff5da', size: 10.5, weight: 900, line: 1.1, rim: '#c39f6a', radius: 3 },
  warningSign: { fill: '#fff1e5', shade: '#f6d6c3', text: '#8d2c23', size: 10.5, weight: 900, line: 0.85, rim: '#9f361f', radius: 3 },
  own: { fill: '#fffdf4', shade: '#f3ead4', text: INK, size: 10.5, weight: 800, line: 1, radius: 4.5 },
  // Your target's tag: a navy pill, its words coloured by the matchup.
  tagStrong: { fill: '#30405b', shade: INK, text: '#ffde82', size: 9.5, weight: 800, height: TAG_H, line: 1, rim: '#f7e5bc' },
  tagWeak: { fill: '#30405b', shade: INK, text: '#e3dfef', size: 9.5, weight: 800, height: TAG_H, line: 1, rim: '#f7e5bc' },
  tagEven: { fill: '#30405b', shade: INK, text: '#baffd9', size: 9.5, weight: 800, height: TAG_H, line: 1, rim: '#f7e5bc' },
  // The "×N" badge on a damage number that stands for several hits (renderer.js _drawSplats).
  hits: { fill: '#30405b', shade: INK, text: '#fff9ea', size: 8, weight: 900, line: 1, rim: '#f7e5bc' },
  tree: nodeStyle('#245b39', '#f7f9e8', '#e6ecd4'),
  treeFocus: nodeStyle('#245b39', null, null, true),
  rock: nodeStyle('#504a3f', PARCHMENT, PAPER_EDGE),
  rockFocus: nodeStyle('#504a3f', null, null, true),
  fishing: nodeStyle('#245b6b', '#eff8f2', '#d9eee9'),
  fishingFocus: nodeStyle('#245b6b', null, null, true),
};

/** Vertical room one pill takes: labels stepping aside move by this much. */
export const PILL_ROW = 14;
const PAD_X = 5;          // px either side of the words
const SHADOW_Y = 1.5;     // px the drop shadow sits below the card
export const PILL_CAP = 96;   // pills kept; the least recently drawn goes first

const cache = new ArtCache(PILL_CAP);

/** Discard labels painted while the bundled font was still loading. */
export function clearNamePillCache() { cache.clear(); stamps.clear(); spare.length = 0; probe = null; }

/** The scale a pill is painted at, for the camera's pixel ratio and zoom:
 *  rounded up to a half step, so a fight's slow zoom only repaints a pill
 *  once or twice rather than every frame. */
export function pillRes(cam) {
  const s = (cam?.dpr || 1) * (cam?.zoom || 1);
  return Math.min(4, Math.max(1, Math.ceil(s * 2) / 2));
}

function pillHeight(st) { return st.height ?? Math.round(st.size + 4.5); }

function cardFace(ctx, st, y, h) {
  if (!st.shade) return st.fill;
  const g = ctx.createLinearGradient?.(0, y, 0, y + h);
  if (!g?.addColorStop) return st.fill;
  g.addColorStop(0, st.fill);
  g.addColorStop(0.52, st.fill);
  g.addColorStop(1, st.shade);
  return g;
}

/** Paint the pill centred on (cx, cy) in ctx's own units. */
function paint(ctx, text, st, w, cx, cy, badge) {
  const h = pillHeight(st), x = cx - w / 2, y = cy - h / 2, r = st.radius ?? h / 2;
  const round = (yy) => {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, yy, w, h, r); else ctx.rect(x, yy, w, h);
  };
  ctx.fillStyle = 'rgba(27,39,53,0.40)'; round(y + SHADOW_Y); ctx.fill();
  ctx.fillStyle = cardFace(ctx, st, y, h); round(y); ctx.fill();
  ctx.lineWidth = st.line; ctx.strokeStyle = st.rim || INK; ctx.stroke();
  if (badge) {
    const { image, size } = badge;
    const scale = size / Math.max(image.naturalWidth, image.naturalHeight);
    const iw = image.naturalWidth * scale, ih = image.naturalHeight * scale;
    ctx.drawImage(image, x + (st.padding ?? PAD_X) + (size - iw) / 2, cy - ih / 2, iw, ih);
  }
  if (!text) return;
  ctx.font = `${st.weight} ${st.size}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = st.baseline ?? 'middle';
  ctx.fillStyle = st.text; ctx.fillText(text, cx + (badge?.advance ?? 0) / 2, cy + (st.offset ?? 0.5));
  ctx.textBaseline = 'alphabetic';
}

/** The pill for these words and an optional leading picture: { cv, w, h }
 *  (w and h in screen units; cv is null headless). */
export function namePill(ctx, text, style, res = 1, image = null) {
  const key = `${style}|${res}|${image?.src ?? ''}|${text}`;
  let p = cache.get(key);
  if (p) return p;
  const st = PILL_STYLES[style] || PILL_STYLES.town;
  const font = `${st.weight} ${st.size}px ${FONT}`;
  const h = pillHeight(st), pad = st.padding ?? PAD_X;
  const size = h - 3;
  const badge = image ? { image, size, advance: size + (text ? 3 : 0) } : null;
  const inset = pad * 2 + (badge?.advance ?? 0);
  let cv = null, w;
  if (typeof document !== 'undefined' && document.createElement) {
    cv = document.createElement('canvas');
    const g = cv.getContext && cv.getContext('2d');
    if (g) {
      g.font = font;
      w = (st.padding ? g.measureText(text).width : Math.ceil(g.measureText(text).width)) + inset;
      // Room for the hairline and the shadow round the card.
      cv.width = Math.ceil((w + 2) * res); cv.height = Math.ceil((h + SHADOW_Y + 2) * res);
      g.scale(res, res);
      paint(g, text, st, w, (w + 2) / 2, (h + 2) / 2, badge);
    } else cv = null;
  }
  if (!cv) {
    ctx.font = font;
    const width = ctx.measureText(text).width;
    w = (st.padding ? width : Math.ceil(width)) + inset;
  }
  p = { cv, w, h, text, st, res, badge };
  cache.set(key, p);
  return p;
}

/** Draw a pill from namePill centred on (cx, cy). */
export function drawPill(ctx, p, cx, cy) {
  if (p.cv) ctx.drawImage(p.cv, cx - (p.w + 2) / 2, cy - (p.h + 2) / 2, p.cv.width / p.res, p.cv.height / p.res);
  else paint(ctx, p.text, p.st, p.w, cx, cy, p.badge);
}

/** Where to centre a pill `w` wide (flat units) near `x` so that it lies whole
 *  on a canvas `canvasW` device pixels across, `pad` in from each side, under
 *  a transform scaling by `a` and shifting by `e`. It moves at most half its
 *  width, so its edge still reaches the spot it names; a canvas too narrow for
 *  it leaves it be. */
export function pillInView(x, w, a, e, canvasW, pad = 0) {
  const half = (w / 2 + 1) * a;
  const lo = (pad + half - e) / a, hi = (canvasW - pad - half - e) / a;
  if (!(lo < hi)) return x;
  const want = Math.min(hi, Math.max(lo, x));
  return x + Math.max(-w / 2, Math.min(w / 2, want - x));
}

/** How many pills are cached (for the tests). */
export function pillCacheSize() { return cache.size; }

// ---------------- Fight text ----------------
// Damage numbers, "miss", ability names and the "!" over a waiting choice are
// stamped from small bitmaps too. Setting `font` on the game's own canvas has
// the browser resolve it against the page's styles, which forces a style
// recalculation in the middle of the frame whenever the page changed since the
// last one (in a fight it nearly always has); a canvas outside the page never
// does. A stamp is painted once per look, words, varying colour and drawing
// scale, and kept in a bounded cache of its own so a fight's stream of new
// numbers never pushes the names out.
export const STAMP_CAP = 160;   // stamps kept; the least recently drawn goes first
// A fight's every new number is a new stamp (two while it pops in), and once
// the cache is full each one pushes the oldest out. Making a fresh canvas and
// context for each cost several times more than painting the words (on a
// throttled phone profile, about 2 ms against 0.4 ms), so a stamp pushed out
// hands its canvas on to the next one: setting the size clears it and its
// context back to new. Only a handful wait here; none are kept past a font refresh.
const SPARE_CAP = 16;
const spare = [];
const stamps = new ArtCache(STAMP_CAP, { release: (s) => {
  if (!s?.cv) return;
  if (spare.length < SPARE_CAP) spare.push(s.cv);
  s.cv = null;   // (anything still holding it paints its own words rather than another's)
} });

const fightFont = (weight, size) => `${weight} ${size}px ${FONT}`;
const tag = (pad, h, r, line, rim = INK) => ({ kind: 'tag', pad, h, r, line, rim, fill: '#ffffff' });
/** How each kind of fight text looks: its font, text colour, outlines (width
 *  and colour, painted in order under the fill), baseline and drop (`dy`), and
 *  an optional card under the words. A `null` colour is the one the caller
 *  passes (a hit's tint, an ability's colour). Each matches the drawing it
 *  replaced in renderer.js, juice.js, combatfx.js or gateshrine.js exactly. */
export const STAMP_LOOKS = {
  // A hit's disc (a pill for a long number) with a soft highlight; the disc takes the hit's colour.
  splat: { font: fightFont(800, 10), text: '#fff', dy: 1, card: { kind: 'disc', r: 8, fill: null } },
  splatCrit: { font: fightFont(800, 11), text: '#fff', dy: 1, card: { kind: 'disc', r: 10, fill: null } },
  // A critical hit's red number, x4 a touch bigger.
  crit: { font: fightFont(900, 13.5), text: '#e01b1b', outline: [[4, '#ffffff'], [1.5, '#4a0606']] },
  megaCrit: { font: fightFont(900, 16), text: '#ff1a1a', outline: [[4.5, '#ffffff'], [1.5, '#4a0606']] },
  // Damage over time and splash under a hit.
  secondary: { font: fightFont(800, 9), text: '#FFF0C8', outline: [[3, INK]] },
  // A word instead of a number ("Dodged!").
  word: { font: fightFont(900, 11), text: '#1F7A3D', dy: 1, card: tag(12, 16, 8, 2) },
  // Area damage: a white tag rimmed in the effect's colour.
  aoe: { font: fightFont(800, 9.5), text: INK, dy: 0.5, card: tag(9, 13, 4, 2, null) },
  aoeCrit: { font: fightFont(800, 11), text: '#c81e1e', dy: 0.5, card: tag(9, 13, 4, 2, null) },
  weak: { font: fightFont(900, 8), text: '#1F7A3D', outline: [[3, '#ffffff']], baseline: 'alphabetic' },
  miss: { font: fightFont(800, 8.5), text: '#31485e', dy: 0.5 },
  // The "!" over someone waiting on your choice, and the one in a danger triangle (bossmechfx.js).
  bang: { font: fightFont(900, 14), text: '#FFD24A', outline: [[3.5, INK]], baseline: 'alphabetic' },
  danger: { font: fightFont(900, 12), text: INK, dy: 1 },
  // A boss's cast, named over its bar.
  cast: { font: fightFont(900, 10), text: INK, outline: [[3, '#fff']], baseline: 'bottom' },
  // Your status from a boss's signature move ("Poisoned"), on a pill in its colour.
  status: { font: fightFont(900, 10), text: '#fff', baseline: 'alphabetic', dy: 3.5, card: { kind: 'tag', pad: 10, h: 14, r: 7, line: 1.5, rim: INK, fill: null } },
  // combatfx.js: an ability's name or a level-up, on a white sticker or the painted ribbon.
  fxLabel: { font: fightFont(900, 11), text: null, dy: 0.5, card: tag(14, 18, 9, 1.8) },
  fxRibbon: { font: fightFont(900, 11), text: null, dy: -1.5, card: { kind: 'ribbon', h: 30, pad: 8 } },
  // Your alignment title over your name, in its tier's colour, and a Codex title in gold (renderer.js _drawOwnName).
  alignment: { font: fightFont(900, 9), text: null, outline: [[3, INK]], baseline: 'alphabetic' },
  title: { font: fightFont(900, 9.5), text: '#FFD24A', outline: [[3, INK]], baseline: 'alphabetic' },
  // The gate monument's life on its card through a gate defence (gateshrine.js), red when low.
  monument: { font: fightFont(900, 9), text: null, baseline: 'alphabetic' },
};
function finishLook(look) {
  look.line = look.outline ? Math.max(...look.outline.map((o) => o[0])) / 2 : 0;   // the widest outline's reach
  look.size = parseFloat(/(\d+(?:\.\d+)?)px/.exec(look.font)?.[1]) || 10;
  return look;
}
for (const [id, look] of Object.entries(STAMP_LOOKS)) { look.id = id; finishLook(look); }

// A look made on the spot, for lettering sized to the screen (the boss
// entrance banner, renderer.js): `outline` as in STAMP_LOOKS, centred on its
// baseline. Kept by what it is, a few dozen at most.
const madeLooks = new Map();
export function stampLook(weight, size, text, outline = null, baseline = 'middle') {
  const id = `${weight}|${size}|${text}|${outline ? outline.join(';') : ''}|${baseline}`;
  let look = madeLooks.get(id);
  if (!look) {
    if (madeLooks.size >= 48) madeLooks.clear();
    look = finishLook({ id, font: fightFont(weight, size), text, outline, baseline });
    madeLooks.set(id, look);
  }
  return look;
}

/** The scale to paint a stamp at for `scale` device pixels a unit: rounded up
 *  to a quarter step, so a drifting camera only repaints now and then. */
export function stampRes(scale) {
  return Math.min(8, Math.max(0.5, Math.ceil(scale * 4 - 1e-6) / 4));
}

const TAU = Math.PI * 2;
// Paint the look round (x, y) in its own units. `m` has the words' width.
function paintStamp(g, look, text, m, col, img, x = 0, y = 0) {
  const c = look.card;
  if (c?.kind === 'disc') {
    const r = c.r, tw = m.tw;
    g.fillStyle = c.fill ?? col;
    g.beginPath();
    if (tw > r * 1.6) { if (g.roundRect) g.roundRect(x - tw / 2 - 4, y - r, tw + 8, r * 2, r); else g.rect(x - tw / 2 - 4, y - r, tw + 8, r * 2); }   // a long number gets a pill rather than a crowded disc
    else g.arc(x, y, r, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.arc(x, y - 3, r - 1, Math.PI, TAU); g.fill();
  } else if (c?.kind === 'tag') {
    const w = m.tw + c.pad;
    g.fillStyle = c.fill ?? col; g.strokeStyle = c.rim ?? col; g.lineWidth = c.line;
    g.beginPath();
    if (g.roundRect) g.roundRect(x - w / 2, y - c.h / 2, w, c.h, c.r); else g.rect(x - w / 2, y - c.h / 2, w, c.h);
    g.fill(); g.stroke();
  } else if (c?.kind === 'ribbon' && img) {
    // A level-up's painted ribbon, stretched to the words: its folded ends
    // keep their shape and only the middle of the band stretches.
    const h = c.h, k = h / img.naturalHeight, ew = img.naturalWidth * 0.3, ed = ew * k, mw = m.tw + c.pad;
    const x0 = x - (mw / 2) - ed;
    g.drawImage(img, ew, 0, img.naturalWidth - 2 * ew, img.naturalHeight, x0 + ed - 0.5, y - h / 2, mw + 1, h);
    g.drawImage(img, 0, 0, ew, img.naturalHeight, x0, y - h / 2, ed, h);
    g.drawImage(img, img.naturalWidth - ew, 0, ew, img.naturalHeight, x0 + ed + mw, y - h / 2, ed, h);
  }
  g.font = look.font;
  g.textAlign = 'center'; g.textBaseline = look.baseline || 'middle'; g.lineJoin = 'round';
  const ty = y + (look.dy || 0);
  if (look.outline) for (const [w, stroke] of look.outline) { g.lineWidth = w; g.strokeStyle = stroke; g.strokeText(text, x, ty); }
  g.fillStyle = look.text ?? col; g.fillText(text, x, ty);
  g.textBaseline = 'alphabetic';
}

// The box the look covers round (0, 0), with room for its outlines and soft edges.
function stampBox(look, m, img) {
  const c = look.card, dy = look.dy || 0;
  const line = look.line;
  let x0 = -m.tw / 2 - line, x1 = m.tw / 2 + line, y0 = dy - m.up - line, y1 = dy + m.down + line;
  if (c?.kind === 'disc') {
    const half = m.tw > c.r * 1.6 ? m.tw / 2 + 4 : c.r;
    x0 = Math.min(x0, -half); x1 = Math.max(x1, half); y0 = Math.min(y0, -c.r); y1 = Math.max(y1, c.r);
  } else if (c?.kind === 'tag') {
    const half = (m.tw + c.pad) / 2 + c.line / 2;
    x0 = Math.min(x0, -half); x1 = Math.max(x1, half); y0 = Math.min(y0, -c.h / 2 - c.line / 2); y1 = Math.max(y1, c.h / 2 + c.line / 2);
  } else if (c?.kind === 'ribbon' && img) {
    const ed = img.naturalWidth * 0.3 * c.h / img.naturalHeight, half = (m.tw + c.pad) / 2 + ed;
    x0 = Math.min(x0, -half); x1 = Math.max(x1, half); y0 = Math.min(y0, -c.h / 2); y1 = Math.max(y1, c.h / 2);
  }
  return [x0 - 1, y0 - 1, x1 + 1, y1 + 1];
}

let measurer = null;
// Words are measured on one canvas off the page that keeps its font between
// stamps of the same look (a new number in a fight), so the font is parsed
// only when the look changes.
let probe = null, probeFont = '', probeBaseline = '';
function measureWords(look, text) {
  if (!probe) { probe = document.createElement('canvas').getContext('2d'); probeFont = probeBaseline = ''; }
  const baseline = look.baseline || 'middle';
  if (probeFont !== look.font) probe.font = probeFont = look.font;
  if (probeBaseline !== baseline) probe.textBaseline = probeBaseline = baseline;
  const t = probe.measureText(text) || {}, size = look.size;
  // The painted glyphs' own reach above and below the baseline where the
  // browser reports it; else a generous share of the font size.
  const up = Number.isFinite(t.actualBoundingBoxAscent) ? t.actualBoundingBoxAscent : size * (baseline === 'alphabetic' ? 1 : 0.7);
  const down = Number.isFinite(t.actualBoundingBoxDescent) ? t.actualBoundingBoxDescent : size * (baseline === 'alphabetic' ? 0.3 : 0.7);
  return { tw: t.width || 0, up: up + 1, down: down + 1 };
}

/** The stamp of `text` in `look` (a STAMP_LOOKS entry) for drawing at about
 *  `res` device pixels a unit (stampRes), with `col` for the look's varying
 *  colour and `img` for the ribbon's picture: { cv, x, y, w, h, tw } in the
 *  look's units, cv null headless (drawStamp then paints the words directly). */
export function textStamp(look, text, res, col = '', img = null) {
  // (A stamp made without a page paints straight onto the context: never mix the two.)
  const key = `${typeof document === 'undefined' ? 'h' : ''}${look.id}|${res}|${col}|${img ? 1 : 0}|${text}`;
  let s = stamps.get(key);
  if (s) return s;
  let cv = null, m = null, box = null;
  if (typeof document !== 'undefined' && document.createElement) {
    cv = spare.pop() || document.createElement('canvas');   // a pushed-out stamp's canvas, else a new one
    const g = cv.getContext && cv.getContext('2d');
    if (g) {
      m = measureWords(look, text);
      box = stampBox(look, m, img);
      // (Setting the size, even to the one it had, clears a handed-on canvas and resets its context.)
      cv.width = Math.max(1, Math.ceil((box[2] - box[0]) * res)); cv.height = Math.max(1, Math.ceil((box[3] - box[1]) * res));
      g.setTransform(res, 0, 0, res, -box[0] * res, -box[1] * res);
      paintStamp(g, look, text, m, col, img);
    } else cv = null;
  }
  if (!cv) m = null;
  s = { cv, look, text, col, img, res, tw: m?.tw ?? 0, x: box?.[0] ?? 0, y: box?.[1] ?? 0, w: cv ? cv.width / res : 0, h: cv ? cv.height / res : 0 };
  stamps.set(key, s);
  return s;
}

/** The width of a stamp's words in its look's units (measured headless too). */
export function stampWidth(ctx, s) {
  if (s.cv) return s.tw;
  ctx.font = s.look.font;
  return ctx.measureText?.(s.text)?.width || 0;
}

/** Draw a stamp from textStamp with its look's origin at (x, y). */
export function drawStamp(ctx, s, x = 0, y = 0) {
  if (s.cv) { ctx.drawImage(s.cv, x + s.x, y + s.y, s.w, s.h); return; }
  // Headless: paint the words straight onto the context, as before.
  measurer ||= { tw: 0 };
  ctx.save?.();
  ctx.font = s.look.font;
  measurer.tw = ctx.measureText?.(s.text)?.width || 0;
  paintStamp(ctx, s.look, s.text, measurer, s.col, s.img, x, y);
  ctx.restore?.();
}

/** How many fight stamps are cached (for the tests). */
export function stampCacheSize() { return stamps.size; }
