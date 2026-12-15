// The festival decorations' pictures (festivalfx.js puts them up). Each is a
// painted sticker (assets/world/fest-<name>.webp, the FEST_ART registry below,
// December batch 01) drawn at its world size about its anchor once loaded.
// While one loads, for a colour without a painting, and headless, today's
// code drawing stands in: chunky rounded shapes, flat two-tone cel shading
// with a light top-left highlight, warm pastel colours, the navy ink line
// round the whole silhouette and a small soft contact shadow, like the
// painted world objects (whose ink is about 2% of their size, with no white
// edge in the world).
//
// Each code drawing is baked once into an offscreen canvas (then an ImageBitmap)
// at ART_RES pixels per world pixel, ink line and shadow included, and only
// blitted after that, the way static object sprites are cached. Flames,
// twinkle and glow are drawn on top each frame. Without a DOM (headless
// tests) nothing is baked: the same shapes are drawn straight onto the
// canvas given, so everything still runs.

export const INK = '#22304A';        // the navy ink line (sprites.js ST_INK)
const SHADOW = 'rgba(34,48,74,0.28)';   // shadows are thinned ink, never black
const ART_RES = 4;                   // baked pixels per world pixel (sharp on a 3x phone)

// ---------------- colour ----------------
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function mix(a, b, k) {
  const A = hexRgb(a), B = hexRgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
}
/** The darker cel tone (toward the ink, as the painted art shades) and the light one. */
const shadeOf = (c) => mix(c, INK, 0.3);
const lightOf = (c) => mix(c, '#fff8ea', 0.5);

// ---------------- drawing helpers (local world px) ----------------
/** Fill `path` in two cel tones: the base, with a shaded crescent on the
 *  lower right (the shape less itself nudged up-left), and an optional
 *  highlight drawn by `hi` inside the shape. */
function cel(g, path, base, { shade = shadeOf(base), d = 1.4, hi = null, light = lightOf(base) } = {}) {
  path(g); g.fillStyle = base; g.fill();
  g.save();
  path(g); g.clip();
  g.fillStyle = shade; g.fillRect(-200, -200, 400, 400);
  g.translate(-d, -d * 0.9); path(g); g.fillStyle = base; g.fill();
  g.translate(d, d * 0.9);
  if (hi) { g.fillStyle = light; hi(g); }
  g.restore();
}
const ell = (x, y, rx, ry) => (g) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); };
function rrect(x, y, w, h, r) {
  return (g) => {
    g.beginPath();
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  };
}
function line(g, col, w, pts) {
  g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.stroke();
}

const GOLD = '#f5c542', GOLD_SH = '#c9952e';
const BAMBOO = '#dcbd6a', BAMBOO_SH = '#ae8a43', BAMBOO_RING = '#8d6a30';

// ---------------- the pictures ----------------
// Each: box [x0, y0, w, h] round the anchor (world px, room for the ink
// included), ink (line radius, world px), shadow [cx, cy, rx, ry] or none,
// and draw(g) in world px about the anchor.

/** A round paper lantern on a short cord: ribbed body lit from inside, gold
 *  caps, a tassel. A little smaller than the painted lantern posts' lanterns
 *  nearby, as it hangs further off. */
const LANTERN_S = 0.84;
function lantern(col) {
  return {
    box: [-10, -2, 20, 28], ink: 0.75,
    draw(g) {
      g.save(); g.scale(LANTERN_S, LANTERN_S);
      line(g, INK, 0.9, [0, 0, 0, 4]);
      cel(g, rrect(-3.6, 3.4, 7.2, 3, 1.2), GOLD, { shade: GOLD_SH, d: 0.8 });
      cel(g, ell(0, 12.5, 8, 6.9), col, {
        d: 1.8, hi: (h) => { ell(-3.3, 9.6, 2.1, 2.9)(h); h.fill(); },
      });
      // The candle glowing through the paper: a warm band down the middle.
      g.save(); ell(0, 12.5, 8, 6.9)(g); g.clip();
      g.fillStyle = mix(col, '#ffe7a0', 0.42); ell(0.6, 13, 3.6, 5.6)(g); g.fill();
      g.restore();
      // Ribs: darker paper creases following the round body.
      const rib = shadeOf(col);
      g.strokeStyle = rib; g.lineWidth = 0.75;
      for (const rx of [4.4, 1.4]) { g.beginPath(); g.ellipse(0, 12.5, rx, 6.6, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); g.beginPath(); g.ellipse(0, 12.5, rx, 6.6, 0, Math.PI / 2, Math.PI * 1.5); g.stroke(); }
      cel(g, rrect(-3.6, 18.6, 7.2, 3, 1.2), GOLD, { shade: GOLD_SH, d: 0.8 });
      // The tassel: a gold knot and a soft fringe.
      cel(g, ell(0, 22.8, 1.5, 1.3), GOLD, { shade: GOLD_SH, d: 0.5 });
      cel(g, (h) => { h.beginPath(); h.moveTo(-1.3, 23.6); h.lineTo(1.3, 23.6); h.lineTo(2, 28); h.quadraticCurveTo(0, 28.8, -2, 28); h.closePath(); }, '#e8483f', { d: 0.6 });
      g.restore();
    },
  };
}

/** A rounded light bulb in its little socket. */
function bulb(col) {
  return {
    box: [-6, -1.5, 12, 14], ink: 0.65,
    draw(g) {
      cel(g, rrect(-1.9, 0, 3.8, 3, 0.8), '#7d86a3', { shade: '#5a6283', d: 0.6 });
      cel(g, (h) => { h.beginPath(); h.moveTo(-1.6, 2.6); h.bezierCurveTo(-4.6, 4.2, -4.4, 10.6, 0, 10.6); h.bezierCurveTo(4.4, 10.6, 4.6, 4.2, 1.6, 2.6); h.closePath(); }, col, {
        d: 1.1, hi: (h) => { ell(-1.4, 6, 0.9, 1.5)(h); h.fill(); },
      });
      g.fillStyle = '#ffffff'; ell(-1.5, 5.3, 0.55, 0.85)(g); g.fill();
    },
  };
}

/** A ketupat light: the woven diamond of Hari Raya, with two ribbon tails. */
function ketupat() {
  return {
    box: [-7, -1.5, 14, 19], ink: 0.7,
    draw(g) {
      line(g, INK, 0.8, [0, 0, 0, 2.2]);
      const dia = (h) => { h.beginPath(); h.moveTo(0, 2); h.lineTo(5, 7.2); h.lineTo(0, 12.4); h.lineTo(-5, 7.2); h.closePath(); };
      cel(g, dia, '#f2c95a', { shade: '#c99a35', d: 1.1 });
      // The weave: two green bands crossing.
      g.save(); dia(g); g.clip();
      g.strokeStyle = '#4fae73'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(-5, 4.6); g.lineTo(2.6, 12.2); g.moveTo(5, 4.6); g.lineTo(-2.6, 12.2); g.stroke();
      g.strokeStyle = '#fff1bd'; g.lineWidth = 0.6;
      g.beginPath(); g.moveTo(-2.4, 4.4); g.lineTo(-0.6, 6.2); g.stroke();
      g.restore();
      cel(g, (h) => { h.beginPath(); h.moveTo(-0.8, 12); h.lineTo(-2.6, 15.6); h.lineTo(-1, 15.2); h.lineTo(0.2, 12.4); h.closePath(); }, '#4fae73', { d: 0.4 });
      cel(g, (h) => { h.beginPath(); h.moveTo(0.8, 12); h.lineTo(2.6, 15.6); h.lineTo(1, 15.2); h.lineTo(-0.2, 12.4); h.closePath(); }, '#4fae73', { d: 0.4 });
    },
  };
}

/** A bunting pennant, `hx` half-wide (narrower where the string runs away from us). */
function flag(col, hx) {
  const base = col === '#ffffff' ? '#fbf6ec' : col;
  return {
    box: [-hx - 2, -1.5, hx * 2 + 4, 13], ink: 0.65,
    draw(g) {
      cel(g, (h) => { h.beginPath(); h.moveTo(-hx, 0); h.lineTo(hx, 0); h.quadraticCurveTo(hx * 0.35, 4, 0, 9.4); h.quadraticCurveTo(-hx * 0.35, 4, -hx, 0); h.closePath(); }, base, {
        shade: base === '#fbf6ec' ? '#d6d3df' : shadeOf(base), d: 1,
        hi: (h) => { h.beginPath(); h.moveTo(-hx + 1.2, 1); h.lineTo(-hx * 0.2, 1); h.lineTo(-hx * 0.35, 3.2); h.closePath(); h.fill(); },
      });
      // The hem folded over the string.
      line(g, base === '#fbf6ec' ? '#c9c6d4' : shadeOf(base), 0.7, [-hx + 0.8, 1.2, hx - 0.8, 1.2]);
    },
  };
}

/** A bamboo pole (its foot at the anchor) with a coloured knob on top. */
function pole(finial, hang) {
  const top = -hang, foot = 10;
  return {
    box: [-6, top - 6, 12, foot - top + 10], ink: 0.8, shadow: [0.6, foot, 5.4, 2],
    draw(g) {
      cel(g, rrect(-1.9, top, 3.8, foot - top, 1.4), BAMBOO, { shade: BAMBOO_SH, d: 1, hi: (h) => h.fillRect(-1.2, top + 1, 0.9, foot - top - 2) });
      for (let y = top + 8; y < foot - 3; y += 9) {   // the bamboo's knuckles
        line(g, BAMBOO_RING, 0.8, [-1.9, y, 1.9, y]);
        line(g, '#f1dc9c', 0.5, [-1.3, y + 0.9, 1.3, y + 0.9]);
      }
      cel(g, rrect(-2.6, top - 0.6, 5.2, 2.2, 0.9), GOLD, { shade: GOLD_SH, d: 0.6 });
      cel(g, ell(0, top - 3, 3.1, 3), finial, { d: 1, hi: (h) => { ell(-1.1, top - 4, 1, 0.9)(h); h.fill(); } });
    },
  };
}

/** A clay oil lamp (diya), a small prop: its foot at the anchor, the wick on
 *  the spout at (DIYA_WICK). The flame is drawn on top, animated. */
export const DIYA_WICK = [9.4, -3.6];
function diya() {
  return {
    box: [-12, -7, 25, 15], ink: 0.8, shadow: [0.5, 4.8, 9.6, 2.3],
    draw(g) {
      cel(g, ell(0, 4.3, 3.4, 1.3), '#a9532f', { d: 0.5 });   // the little foot
      const bowl = (h) => {
        h.beginPath(); h.moveTo(-8.4, -2);
        h.bezierCurveTo(-8, 3.6, 6, 5.4, 8, -0.4);
        h.lineTo(10.6, -3.4); h.lineTo(8.2, -2.6);
        h.quadraticCurveTo(0, -5, -8.4, -2); h.closePath();
      };
      cel(g, bowl, '#e07f50', { shade: '#b45838', d: 1.5, hi: (h) => { ell(-4.6, 0.4, 2.4, 1.2)(h); h.fill(); } });
      // The oil inside the rim, and the painted rim: a cream band with dots.
      cel(g, ell(-0.6, -2.4, 7, 1.7), '#8e4a2b', { shade: '#6d3721', d: 0.5 });
      g.save(); bowl(g); g.clip();
      line(g, '#fde3b0', 0.9, [-8, 0.6, -4, 1.9, 0, 2.3, 4, 1.8, 7.6, 0.4]);
      g.fillStyle = '#4fb3a7';
      for (const [x, y] of [[-5.6, 2.6], [-1.6, 3.5], [2.4, 3.4], [6, 2.1]]) { ell(x, y, 0.75, 0.6)(g); g.fill(); }
      g.restore();
    },
  };
}

/** A pelita: a small green tin lamp on a bamboo stake (its foot at the anchor;
 *  the wick at PELITA_WICK). */
export const PELITA_WICK = [0, -33.6];
function pelita() {
  return {
    box: [-8, -37, 16, 42], ink: 0.8, shadow: [0.6, 0.6, 4.6, 1.7],
    draw(g) {
      cel(g, (h) => { h.beginPath(); h.moveTo(-1.7, -26); h.lineTo(1.7, -26); h.lineTo(1.7, -1.4); h.lineTo(0, 1); h.lineTo(-1.7, -1.4); h.closePath(); }, BAMBOO, {
        shade: BAMBOO_SH, d: 0.9, hi: (h) => h.fillRect(-1.1, -25, 0.8, 22),
      });
      for (const y of [-18, -9]) { line(g, BAMBOO_RING, 0.8, [-1.7, y, 1.7, y]); line(g, '#f1dc9c', 0.5, [-1.1, y + 0.9, 1.1, y + 0.9]); }
      // The tin: a rounded cup, a gold band at the lip and a short neck for the wick.
      cel(g, (h) => { h.beginPath(); h.moveTo(-4.6, -31); h.lineTo(4.6, -31); h.quadraticCurveTo(4.8, -25.6, 2.6, -25.4); h.lineTo(-2.6, -25.4); h.quadraticCurveTo(-4.8, -25.6, -4.6, -31); h.closePath(); }, '#55b47a', {
        shade: '#3a8a5c', d: 1.2, hi: (h) => { ell(-2.4, -29.4, 1, 1.4)(h); h.fill(); },
      });
      cel(g, rrect(-5, -32.4, 10, 2, 0.8), GOLD, { shade: GOLD_SH, d: 0.5 });
      cel(g, rrect(-1.1, -34, 2.2, 1.8, 0.5), '#c9a45c', { d: 0.4 });
    },
  };
}

/** A flame (its base at the anchor): a teardrop with a white-hot heart. */
function flame() {
  return {
    box: [-5, -12, 10, 14], ink: 0.55,
    draw(g) {
      const drop = (s) => (h) => { h.beginPath(); h.moveTo(0, -9.6 * s); h.bezierCurveTo(3.6 * s, -5 * s, 3.4 * s, 0.6, 0, 0.6); h.bezierCurveTo(-3.4 * s, 0.6, -3.6 * s, -5 * s, 0, -9.6 * s); h.closePath(); };
      cel(g, drop(1), '#ff9b3d', { shade: '#f0702c', d: 0.8 });
      drop(0.68)(g); g.fillStyle = '#ffd558'; g.fill();
      ell(0, -2.2, 1.2, 1.9)(g); g.fillStyle = '#fff8de'; g.fill();
    },
  };
}

/** A kolam lying flat on the paving: rice-flour white with bright petals. */
function kolam() {
  return {
    box: [-28, -18, 56, 36], ink: 0.6,
    draw(g) {
      g.save(); g.scale(1, 0.62);
      ell(0, 0, 25, 25)(g); g.fillStyle = '#fbf6ec'; g.fill();
      g.strokeStyle = '#f4a24a'; g.lineWidth = 1.6; g.stroke();
      const petal = (r, n, col, len, wid) => {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          g.beginPath(); g.ellipse(Math.cos(a) * r, Math.sin(a) * r, len, wid, a, 0, Math.PI * 2);
          g.fillStyle = col; g.fill();
          g.strokeStyle = shadeOf(col); g.lineWidth = 0.7; g.stroke();
        }
      };
      petal(16.5, 12, '#f2667a', 5.6, 3);
      petal(9.6, 8, '#ffd24f', 4.6, 2.6);
      ell(0, 0, 4.6, 4.6)(g); g.fillStyle = '#8a63d2'; g.fill();
      ell(-1.2, -1.2, 1.4, 1.4)(g); g.fillStyle = '#c3aef0'; g.fill();
      g.fillStyle = '#ffffff';
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; ell(Math.cos(a) * 21.6, Math.sin(a) * 21.6, 1.2, 1.2)(g); g.fill(); }
      g.restore();
    },
  };
}

const MAKERS = { lantern, bulb, ketupat, flag, pole, diya, pelita, flame, kolam };

// ---------------- the painted pictures ----------------
// name -> [w, h, ax, ay]: the picture's world size (it is cut at 5x that) and
// the point in it, in world px from its top left, that sits on the anchor the
// code drawings use, so either can stand in for the other. The pole's foot
// stands 6 px below its tie point's tile middle (so the string ties on at the
// bow under the knob), the pelita's 1 px and the diya's 5 px below theirs.
const FEST_ART = {
  ...Object.fromEntries(['red', 'orange', 'pink', 'yellow', 'teal'].map((c) => [`fest-lantern-${c}`, [17, 24, 8.5, 0]])),
  ...Object.fromEntries(['red', 'green', 'yellow', 'blue', 'orange', 'pink', 'gold', 'cream'].map((c) => [`fest-bulb-${c}`, [10, 12, 5, 0]])),
  ...Object.fromEntries(['red', 'white'].map((c) => [`fest-flag-${c}`, [10, 11, 5, 0]])),
  ...Object.fromEntries(['red', 'gold', 'green', 'orange'].map((c) => [`fest-pole-${c}`, [12, 48, 6, 42]])),
  'fest-ketupat': [12, 17, 6, 0],
  'fest-pelita': [16, 40, 8, 39],
  'fest-diya': [25, 15, 12.5, 10],
  'fest-kolam': [56, 36, 28, 18], 'fest-kolam-2': [56, 36, 28, 18], 'fest-kolam-3': [56, 36, 28, 18],
  'fest-flame': [8, 11, 4, 11],
};
export const festArt = () => new Set(Object.keys(FEST_ART));
// The looks' colours (festivalfx.js LOOKS) by the painting that wears them: a
// look's near-twins share one picture.
const PAINTED_COLOUR = {
  lantern: { '#e8483f': 'red', '#f7a541': 'orange', '#f49ac1': 'pink', '#ffd55a': 'yellow', '#7fd1c7': 'teal' },
  bulb: { '#ff6f73': 'red', '#5fcf95': 'green', '#5fc488': 'green', '#ffd24d': 'yellow', '#ffd45c': 'yellow', '#ffd35c': 'yellow',
    '#ffd23f': 'yellow', '#6cb6ff': 'blue', '#ffa64d': 'orange', '#f7737f': 'pink', '#ffe29a': 'gold', '#fff6dd': 'cream' },
  flag: { '#e0393e': 'red', '#ffffff': 'white' },
  pole: { '#e0393e': 'red', '#f5c542': 'gold', '#ffd55a': 'gold', '#ffd23f': 'gold', '#3fae5a': 'green', '#ff9f1c': 'orange' },
};
/** The painting for decoration `kind` (in colour `a`; a kolam's `a` is its design, 0-2), or null. */
function paintedKey(kind, a) {
  if (PAINTED_COLOUR[kind]) { const c = PAINTED_COLOUR[kind][a]; return c ? `fest-${kind}-${c}` : null; }
  if (kind === 'kolam') return a ? `fest-kolam-${a + 1}` : 'fest-kolam';
  return FEST_ART[`fest-${kind}`] ? `fest-${kind}` : null;
}
const _festImg = new Map();
function festImage(key) {
  let img = _festImg.get(key);
  if (img) return img;
  if (typeof Image === 'undefined') return null;   // headless: the code drawing
  img = new Image(); img.decoding = 'async'; img.src = `assets/world/${key}.webp`;
  _festImg.set(key, img);
  return img;
}
/** The painted picture for `kind` once it has loaded ({ img, box }), or null. */
function painted(kind, a) {
  const key = paintedKey(kind, a), img = key && festImage(key);
  return img?.complete && img.naturalWidth ? { img, box: FEST_ART[key] } : null;
}
/** The painted picture's box for `kind` in colour `a` ([w, h, anchor x,
 *  anchor y], world px at 1x) once it has loaded, else null. A festival string
 *  is baked whole only from pictures that won't change under it (festivalfx.js). */
export function paintedBox(kind, a) {
  return painted(kind, a)?.box || null;
}
// Where the painted lamps' wicks are (world px from the anchor): the flame
// sits there once the painting shows, else on the code lamp's wick.
const PAINTED_WICK = { diya: [7.9, -8.5], pelita: [0.4, -37.5] };
/** Where `kind`'s flame goes (world px from its anchor), painted or drawn. */
export function wickOf(kind) {
  return painted(kind) ? PAINTED_WICK[kind] : kind === 'diya' ? DIYA_WICK : PELITA_WICK;
}

// ---------------- baking ----------------
const _defs = new Map();
const _baked = new Map();
function defFor(kind, a, b) {
  const key = `${kind}|${a ?? ''}|${b ?? ''}`;
  let d = _defs.get(key);
  if (!d) { d = MAKERS[kind](a, b); d.key = key; _defs.set(key, d); }
  return d;
}
function canvas(w, h) {
  if (typeof document !== 'undefined' && document.createElement) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }
  if (typeof OffscreenCanvas === 'function') return new OffscreenCanvas(w, h);
  return null;
}
function bake(d) {
  if (_baked.has(d.key)) return _baked.get(d.key).img;
  const [x0, y0, w, h] = d.box, W = Math.ceil(w * ART_RES), H = Math.ceil(h * ART_RES);
  const art = canvas(W, H), ink = canvas(W, H), out = canvas(W, H);
  const a = art?.getContext?.('2d'), k = ink?.getContext?.('2d'), o = out?.getContext?.('2d');
  if (!a || !k || !o) { _baked.set(d.key, { img: null }); return null; }
  a.setTransform(ART_RES, 0, 0, ART_RES, -x0 * ART_RES, -y0 * ART_RES);
  d.draw(a);
  // The ink line: the silhouette in navy, stamped round in a ring.
  k.drawImage(art, 0, 0);
  k.globalCompositeOperation = 'source-in'; k.fillStyle = INK; k.fillRect(0, 0, W, H);
  if (d.shadow) {
    const [cx, cy, rx, ry] = d.shadow;
    o.setTransform(ART_RES, 0, 0, ART_RES, -x0 * ART_RES, -y0 * ART_RES);
    o.fillStyle = SHADOW; ell(cx, cy, rx, ry)(o); o.fill();
    o.setTransform(1, 0, 0, 1, 0, 0);
  }
  const r = d.ink * ART_RES;
  for (let i = 0; i < 16; i++) { const t = (i / 16) * Math.PI * 2; o.drawImage(ink, Math.cos(t) * r, Math.sin(t) * r); }
  o.drawImage(art, 0, 0);
  const entry = { img: out };
  _baked.set(d.key, entry);
  // A bitmap blits more cheaply on phones than a canvas; use the canvas until it is ready.
  if (typeof createImageBitmap === 'function') createImageBitmap(out).then((bm) => { entry.img = bm; }).catch(() => {});
  return out;
}

/**
 * Draw decoration `kind` (with its colour or size args) anchored at (x, y),
 * stretched by (sx, sy) about the anchor. Baked once, then blitted; with no
 * canvas to bake on, drawn straight onto `ctx`.
 */
export function drawArt(ctx, kind, x, y, a, b, sx = 1, sy = 1) {
  const p = painted(kind, a);
  if (p) {
    const [w, h, ax, ay] = p.box;
    // A pennant is painted full width; it narrows (`b`, half-wide) where its string runs away from us.
    if (kind === 'flag' && b) sx *= b / 5;
    ctx.drawImage(p.img, x - ax * sx, y - ay * sy, w * sx, h * sy);
    return;
  }
  if (kind === 'kolam') a = null;   // the drawn kolam has one design
  const d = defFor(kind, a, b), img = bake(d);
  const [x0, y0, w, h] = d.box;
  if (img) { ctx.drawImage(img, x + x0 * sx, y + y0 * sy, w * sx, h * sy); return; }
  ctx.save?.(); ctx.translate?.(x, y); ctx.scale?.(sx, sy); d.draw(ctx); ctx.restore?.();
}

// ---------------- glow, on top ----------------
const _glows = new Map();
const GLOW_R = 16;
function glowSprite(col) {
  if (_glows.has(col)) return _glows.get(col);
  const S = GLOW_R * 2 * 2, c = canvas(S, S), g = c?.getContext?.('2d');
  let img = null;
  if (g?.createRadialGradient) {
    const [r, gg, b] = hexRgb(col);
    const grad = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    grad.addColorStop(0, `rgba(${r},${gg},${b},0.85)`);
    grad.addColorStop(0.35, `rgba(${r},${gg},${b},0.35)`);
    grad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = grad; g.fillRect(0, 0, S, S);
    img = c;
  }
  _glows.set(col, img);
  return img;
}
/** A soft additive halo of radius `r` round (x, y), strength k (0..1). Drawn
 *  after the sticker it belongs to, so the shapes underneath stay crisp. */
export function drawGlow(ctx, x, y, r, col, k) {
  const img = glowSprite(col);
  ctx.save?.();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = Math.max(0, Math.min(1, k));
  if (img) ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
  else { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); }
  ctx.restore?.();
}
