// World lettering is painted as small paper labels, enamel signs and combat
// badges in the game's ink and parchment palette. A label is painted once
// into a small bitmap, cached by words, style and drawing scale, then copied
// with one drawImage. Headless runs paint the words directly onto the context.
import { TAG_H } from './worldlabels.js';

const FONT = 'Nunito,"Trebuchet MS",sans-serif';
const INK = '#22304A';
const PARCHMENT = '#fffaea', PAPER_EDGE = '#f5e5c3', GOLD = '#a07847';

// Keep the original resource-label footprint and type metrics. Focus changes
// the rim and paper colour so you can spot the label for the node in use.
const nodeStyle = (text, fill, shade, focus = false) => ({
  fill: focus ? '#fff3ce' : fill,
  shade: focus ? '#f5d9a1' : shade,
  text, size: 10, weight: 400, height: 13, padding: 4, baseline: 'alphabetic', offset: 3.5,
  line: focus ? 1 : 0.75, rim: focus ? GOLD : '#536575', radius: 4,
});

// fill, text colour, font size, weight and hairline width for each kind of tag.
// Monsters are coloured by how dangerous they are to you (foeThreat): green,
// gold or red words on a faintly tinted card; champions wear gold, bosses red.
export const PILL_STYLES = {
  town: { fill: PARCHMENT, shade: PAPER_EDGE, text: INK, size: 9.5, weight: 800, line: 0.75, rim: '#536575', radius: 4.5 },
  townFocus: { fill: '#fff4d5', shade: '#f5dca9', text: INK, size: 10, weight: 900, line: 1, rim: '#765733', radius: 4.5 },
  speech: { fill: '#fffdf5', shade: '#f8efda', text: '#354358', size: 9.5, weight: 800, line: 0.75, rim: '#768389' },
  sign: { fill: '#fff5da', shade: '#eed1a1', text: INK, size: 10.5, weight: 800, line: 0.85, rim: '#725538', radius: 3 },
  mrt: { fill: '#2b5660', shade: '#1d3d46', text: '#fff5da', size: 10.5, weight: 900, line: 1.1, rim: '#c39f6a', radius: 3 },
  ferry: { fill: '#805344', shade: '#653b31', text: '#fff5da', size: 10.5, weight: 900, line: 1.1, rim: '#c39f6a', radius: 3 },
  warningSign: { fill: '#fff1e5', shade: '#f6d6c3', text: '#8d2c23', size: 10.5, weight: 900, line: 0.85, rim: '#9f361f', radius: 3 },
  own: { fill: '#fffdf4', shade: '#f3ead4', text: INK, size: 10.5, weight: 800, line: 1, radius: 4.5 },
  easy: { fill: '#f1f8e9', shade: '#dcebd6', text: '#245b37', size: 9.5, weight: 800, line: 1, rim: '#496b58' },
  even: { fill: '#fff6de', shade: '#f3e0b7', text: '#764512', size: 9.5, weight: 800, line: 1, rim: '#846032' },
  danger: { fill: '#fff0e9', shade: '#f8ddd7', text: '#962c30', size: 9.5, weight: 900, line: 1, rim: '#963b40' },
  champion: { fill: '#ffedac', shade: '#eab85e', text: INK, size: 10.5, weight: 900, line: 1.25, rim: '#71502c', radius: 4 },
  boss: { fill: '#a94047', shade: '#852b36', text: '#fff6e6', size: 11, weight: 900, line: 1.5, rim: '#582833', radius: 4 },
  // Your target's tag: a navy pill, its words coloured by the matchup.
  tagStrong: { fill: '#30405b', shade: INK, text: '#ffde82', size: 8.5, weight: 800, height: TAG_H, line: 1, rim: '#f7e5bc' },
  tagWeak: { fill: '#30405b', shade: INK, text: '#e3dfef', size: 8.5, weight: 800, height: TAG_H, line: 1, rim: '#f7e5bc' },
  tagEven: { fill: '#30405b', shade: INK, text: '#baffd9', size: 8.5, weight: 800, height: TAG_H, line: 1, rim: '#f7e5bc' },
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

const cache = new Map();

/** Discard labels painted while the bundled font was still loading. */
export function clearNamePillCache() { cache.clear(); }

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
  if (p) { cache.delete(key); cache.set(key, p); return p; }   // most recent last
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
  if (cache.size > PILL_CAP) cache.delete(cache.keys().next().value);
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
