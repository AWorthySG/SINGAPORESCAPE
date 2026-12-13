import { worldArtBox, worldArtMax } from './sprites.js';
import { TOWN_DISTRICTS } from '../data/townDistricts.js';

const SERVICES = new Set([
  'transport', 'ferry', 'foodcounter', 'bank', 'range', 'furnace', 'anvil', 'craft', 'herblore', 'fletch',
  'tinker', 'enchant', 'restore', 'saw', 'kiln', 'build', 'homebench', 'hawkstall',
  'waubench', 'orchidboard', 'birdcorner', 'islandworkshop', 'garden', 'reclaim',
]);
const BAND = 64;
const CLEAR_ALPHA = 0.28;
const PROCEDURAL = [44, 35, 13];
const DECORATION = { type: 'scenery' };
export const CLEARANCE_TOWNS = new Set(Object.values(TOWN_DISTRICTS).map(({ region }) => region));

export const keepsClear = (obj) => SERVICES.has(obj.def.type);

function project(out, m, dpr, cx, top, w, h) {
  const cy = top + h / 2;
  const x = (cx * m.a + cy * m.c + m.e) / dpr, y = (cx * m.b + cy * m.d + m.f) / dpr;
  const halfW = (w * Math.abs(m.a) + h * Math.abs(m.c)) / (2 * dpr);
  const halfH = (w * Math.abs(m.b) + h * Math.abs(m.d)) / (2 * dpr);
  out.left = x - halfW;
  out.right = x + halfW;
  out.top = y - halfH;
  out.bottom = y + halfH;
}

/** Already-drawn signs and stations, indexed in screen rows for the depth pass. */
export class InteractionClearance {
  constructor() {
    this.bands = [];
    this.targets = [];
    this.count = 0;
    this.art = {};
    this.bounds = {};
    this.decoration = { def: DECORATION };
  }

  begin(dpr, width, height) {
    this.dpr = dpr;
    this.width = width;
    this.height = height;
    this.lastBand = Math.ceil(height / BAND);
    this.count = 0;
    for (const band of this.bands) if (band) band.length = 0;
  }

  protect(m, cx, top, w, h) {
    if (!m) return;
    const b = this.targets[this.count] ||= {};
    project(b, m, this.dpr, cx, top, w, h);
    if (b.right <= 0 || b.left >= this.width || b.bottom <= 0 || b.top >= this.height) return;
    b.minOverlap = (b.right - b.left) * (b.bottom - b.top) * 0.12;
    for (let i = Math.max(0, Math.floor(b.top / BAND)); i <= Math.min(this.lastBand, Math.floor(b.bottom / BAND)); i++) {
      (this.bands[i] ||= []).push(b);
    }
    this.count++;
  }

  protectObject(ctx, obj, cx, cy, time) {
    const art = worldArtBox(obj, time, this.art, true);
    const max = !art && (worldArtMax(obj, time) || PROCEDURAL);
    const w = art?.w ?? max[0], h = art?.h ?? max[1];
    this.protect(ctx.getTransform?.(), cx + (art?.offsetX || 0), cy + (art?.foot ?? max[2]) - h, w, h);
  }

  objectAlpha(ctx, obj, cx, cy, time, scale = 1, foot = null) {
    if (!this.count) return 1;
    // The regional silhouettes are cached world pictures without object definitions.
    if (!obj.def) {
      this.decoration.art = obj.art;
      obj = this.decoration;
    }
    const art = worldArtBox(obj, time, this.art);
    const max = !art && (worldArtMax(obj, time) || PROCEDURAL);
    const w = (art?.w ?? max[0]) * scale;
    // Building art may be width-fit, with no useful height until it loads.
    const h = (art?.h ?? (max[1] === 999 ? Math.min(max[0], 128) : max[1])) * scale;
    return this.alpha(ctx.getTransform?.(), cx + (art?.offsetX || 0) * scale, cy + (foot ?? art?.foot ?? max[2]) * scale - h, w, h);
  }

  alpha(m, cx, top, w, h) {
    if (!m || !this.count) return 1;
    const b = this.bounds;
    project(b, m, this.dpr, cx, top, w, h);
    for (let i = Math.max(0, Math.floor(b.top / BAND)); i <= Math.min(this.lastBand, Math.floor(b.bottom / BAND)); i++) {
      const band = this.bands[i];
      if (!band) continue;
      for (const target of band) {
        const x = Math.min(b.right, target.right) - Math.max(b.left, target.left);
        const y = Math.min(b.bottom, target.bottom) - Math.max(b.top, target.top);
        if (x > 3 && y > 3 && x * y >= target.minOverlap) return CLEAR_ALPHA;
      }
    }
    return 1;
  }
}
