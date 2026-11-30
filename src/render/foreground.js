// Foreground depth in the forests: a few soft, out-of-focus leaves and fronds
// hanging into the top corners of the screen (and one low in a bottom corner
// on a wide screen), as if the camera looked through the undergrowth. They
// sway with the wind field (wind.js) and slide a little against the camera as
// it moves (parallax), then settle back.
//
// Kept out of the way: each sits on a pivot just off the screen's edge and
// reaches only a bounded way in, so nothing ever covers the middle of the
// screen where you, your target and the hit numbers are (foregroundLayout;
// tests/depthdetails.test.mjs checks it). Subtle on a phone, off in low
// graphics and while frames run slow, and still with Reduce motion.
//
// Each silhouette is painted once, small (64 px), and drawn scaled up two to
// three times, so it comes out soft (out of focus) without a blur filter: a
// few drawImage calls a frame.

import { localWind } from './wind.js';

/** The regions under a canopy. */
export const FOREGROUND_REGIONS = new Set(['Bukit Timah', 'Jurong Forest', 'Mandai Rainforest', 'MacRitchie Reservoir',
  'Coney Island', 'Sungei Buloh Wetlands']);
export const PARALLAX_MAX = 12;   // px the layer slides against the camera, at most
const SWAY_MAX = 0.09;            // radians a frond swings, at most
const REACH = 1.02;               // the furthest any of a silhouette is from its pivot, as a share of its size

/**
 * Where the silhouettes sit on a screen of `vw` x `vh` px, into `out` (an
 * array reused): each { x, y } its pivot (just off the screen's edge), `size`,
 * `reach` (how far from the pivot any of it can show, sway included), `rot`
 * its resting angle, `flip`, `kind` (which silhouette) and `ph` (its sway's
 * phase). A phone (`small`) gets two smaller ones in the top corners only.
 */
export function foregroundLayout(vw, vh, small, out = []) {
  const m = Math.min(vw, vh);
  const big = m * (small ? 0.3 : 0.4);
  // (The slots are reused frame to frame: nothing is allocated once they exist.)
  let n = setSlot(out, 0, -big * 0.14, -big * 0.12, big, 0.55, false, 0, 0.3);
  n = setSlot(out, n, vw + big * 0.14, -big * 0.1, big * 0.92, -0.5, true, 1, 2.1);
  if (!small) n = setSlot(out, n, -big * 0.1, vh + big * 0.16, big * 0.72, -0.75, false, 2, 4.4);
  out.length = n;
  return out;
}

function setSlot(out, n, x, y, size, rot, flip, kind, ph) {
  const o = out[n] || (out[n] = {});
  o.x = x; o.y = y; o.size = size; o.reach = size * REACH; o.rot = rot; o.flip = flip; o.kind = kind; o.ph = ph;
  return n + 1;
}

/**
 * The middle of the screen that the foreground must never touch: you stand a
 * little below centre, your target and the hit numbers round you. As
 * [x0, y0, x1, y1] in px.
 */
export function clearZone(vw, vh, out = [0, 0, 0, 0]) {
  out[0] = vw * 0.26; out[1] = vh * 0.28; out[2] = vw * 0.74; out[3] = vh * 0.8;
  return out;
}

const INK = '#0d2219', LEAF = '#14352a', VEIN = '#24503b';

// Three silhouettes, each drawn about a pivot at (0, 0) and reaching along +x
// for `s` px: a fern frond, a twig of broad leaves, a hanging vine.
function paintFrond(g, s) {
  g.strokeStyle = INK; g.lineWidth = s * 0.035; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 0.5, s * 0.08, s * 0.95, s * 0.32); g.stroke();
  g.fillStyle = LEAF;
  for (let i = 1; i < 9; i++) {
    const u = i / 9, x = s * (0.95 * u), y = s * (0.08 * 2 * u * (1 - u) + 0.32 * u * u);
    const len = s * 0.3 * (1 - u * 0.55);
    for (const side of [-1, 1]) {
      // A broad, pointed leaflet swept toward the frond's tip.
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + len * 0.75, y + side * len * 0.2, x + len * 0.6, y + side * len);
      g.quadraticCurveTo(x - len * 0.15, y + side * len * 0.55, x, y);
      g.fill();
    }
  }
}
function paintLeaves(g, s) {
  g.strokeStyle = INK; g.lineWidth = s * 0.035; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 0.4, s * 0.18, s * 0.7, s * 0.2); g.stroke();
  const leaf = (x, y, a, l) => {
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = LEAF;
    g.beginPath(); g.moveTo(0, 0);
    g.quadraticCurveTo(l * 0.5, -l * 0.32, l, 0); g.quadraticCurveTo(l * 0.5, l * 0.32, 0, 0); g.fill();
    g.strokeStyle = VEIN; g.lineWidth = l * 0.03;
    g.beginPath(); g.moveTo(l * 0.08, 0); g.lineTo(l * 0.85, 0); g.stroke();
    g.restore();
  };
  leaf(s * 0.18, s * 0.05, 0.9, s * 0.34);
  leaf(s * 0.3, s * 0.11, -0.45, s * 0.38);
  leaf(s * 0.46, s * 0.17, 0.7, s * 0.4);
  leaf(s * 0.58, s * 0.2, -0.2, s * 0.42);
  leaf(s * 0.68, s * 0.2, 0.35, s * 0.3);
}
function paintVine(g, s) {
  g.strokeStyle = INK; g.lineWidth = s * 0.025; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * 0.3, -s * 0.12, s * 0.6, s * 0.12, s * 0.92, -s * 0.05); g.stroke();
  g.fillStyle = LEAF;
  for (let i = 1; i < 8; i++) {
    const u = i / 8, x = s * 0.92 * u, y = s * (-0.12 * 3 * u * (1 - u) * (1 - u) + 0.12 * 3 * u * u * (1 - u) - 0.05 * u * u * u);
    const r = s * (0.08 - u * 0.03), side = i % 2 ? -1 : 1;
    g.beginPath(); g.ellipse(x, y + side * r * 0.9, r * 0.75, r, side * 0.4, 0, Math.PI * 2); g.fill();
  }
}
const PAINT = [paintFrond, paintLeaves, paintVine];

export class ForegroundLeaves {
  constructor() {
    this.k = 0;               // 0 .. 1: eased in as you enter a forest, out as you leave
    this._art = null;         // the soft silhouettes, once painted
    this._layout = [];
    this._lastT = -1;
    this._lastCx = null; this._lastCy = 0;
    this._px = 0; this._py = 0;   // the parallax offset, springing back to 0
    this.drawn = 0;
  }

  _paint() {
    if (this._art !== null) return this._art;
    this._art = false;
    if (typeof document === 'undefined' || !document.createElement) return false;
    const S = 64, art = [];
    for (const paint of PAINT) {
      const c = document.createElement('canvas');
      c.width = S; c.height = S;
      const g = c.getContext && c.getContext('2d');
      if (!g) return false;
      // Pivot on the left, half way down: a silhouette reaches right and a little either way.
      g.translate(2, S / 2);
      paint(g, S - 4);
      art.push(c);
    }
    this._art = art;
    return art;
  }

  /**
   * Per frame, in screen space (`vw` x `vh` px): ease in or out with the
   * region, follow the camera's motion for the parallax, then draw. `trim`
   * (low graphics, slow frames) turns it off; `calm` (Reduce motion) keeps
   * it still.
   */
  draw(ctx, game, vw, vh, camX, camY, t, wind, night, trim, calm) {
    this.drawn = 0;
    const dt = this._lastT < 0 ? 16 : Math.max(0, Math.min(100, t - this._lastT));
    this._lastT = t;
    const want = !trim && FOREGROUND_REGIONS.has(game.currentZoneName) ? 1 : 0;
    this.k += (want - this.k) * Math.min(1, dt / 900);
    // Parallax: the near leaves slide further than the ground as the camera
    // moves, then drift back, so a walk reads as depth and a stop is calm.
    if (this._lastCx !== null && !calm) {
      const dx = camX - this._lastCx, dy = camY - this._lastCy;
      if (Math.abs(dx) < 64 && Math.abs(dy) < 64) { this._px -= dx * 0.22; this._py -= dy * 0.12; }   // (a teleport is no motion)
      const back = Math.exp(-dt / 500);
      this._px = Math.max(-PARALLAX_MAX, Math.min(PARALLAX_MAX, this._px * back));
      this._py = Math.max(-PARALLAX_MAX, Math.min(PARALLAX_MAX, this._py * back));
    } else { this._px = 0; this._py = 0; }
    this._lastCx = camX; this._lastCy = camY;
    if (this.k < 0.01) return;
    const art = this._paint();
    if (!art) return;
    const small = Math.min(vw, vh) < 360;
    const layout = foregroundLayout(vw, vh, small, this._layout);
    ctx.save();
    ctx.imageSmoothingEnabled = true;   // the small painting drawn big: soft, as if out of focus
    const alpha = this.k * (small ? 0.42 : 0.6) * (1 - 0.4 * night);
    for (const s of layout) {
      // The wind at this corner of the view: gust fronts reach one side before the other.
      const w = calm ? 0 : localWind(camX + (s.x - vw / 2), camY + (s.y - vh / 2), t, wind);
      const sway = calm ? 0 : SWAY_MAX * (0.35 * Math.sin(t * 0.0011 + s.ph) + 0.25 * Math.sin(t * 0.0027 + s.ph * 1.7)) * (0.4 + w)
        + 0.04 * w * (s.flip ? -1 : 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(s.x + this._px * (s.flip ? 0.8 : 1), s.y + this._py);
      ctx.rotate(s.rot + sway);
      if (s.flip) ctx.scale(-1, 1);
      // A slight vertical squash stops two corners looking stamped from one picture.
      ctx.drawImage(art[s.kind], 0, -s.size / 2, s.size, s.size * (s.flip ? 0.9 : 1));
      ctx.restore();
      this.drawn++;
    }
    ctx.restore();
  }
}
