import { bakeBudget } from './governor.js';
import { ArtCache, memoryLimit } from './artCache.js';
import { lightPaint } from './paintRelief.js';

const GARDEN_PLANTS = {
  forest_tree: 'tree',
  palm: 'palm', leaning_palm: 'palm',
  bush: 'bush',
  flower: 'flower', bougainvillea_pot: 'flower', orchid_planter: 'flower',
  tiled_planter: 'flower', planter_box: 'flower',
};

export function foliageKind(o) {
  const type = o.def?.type;
  if (type === 'tree') return o.depleted ? null : (o.objId === 'bamboo' ? 'bamboo' : 'tree');
  return type === 'scenery' ? GARDEN_PLANTS[o.objId] || null : null;
}

// Beds share the breeze, but keep their own ground footprint, hit area
// and work markers instead of entering the decorative foliage pass.
export function swayKind(o) {
  const t = o.def?.type;
  if (t === 'forage' || t === 'garden' || (t === 'farm' && o.crop)) return o.depleted ? null : 'bush';
  return foliageKind(o);
}

// Light on the crown and cool shade underneath give the painted leaves volume.
// Bake the grade at a few sizes so it bends with the art in one pass without
// enlarging a small copy for a close-up. Smaller pictures keep their native size.
export const FOLIAGE_BASE_PIXELS = 160;
const PIXEL_LIMIT = memoryLimit(4_000_000);   // (half on a phone short of memory)
const lit = new WeakMap();
const recent = new ArtCache(memoryLimit(512), {
  maxWeight: PIXEL_LIMIT,
  release: entry => entry.variants.delete(entry.key),
});

// Shift the height of the lowest branches and the reach of the crown.
// The two slices meet at a whole pixel, and the slight lean ends at the
// same centre on the ground. Leave enough space for every outer leaf.
function paintCrown(g, img, iw, ih, w, h, crown) {
  if (!crown || h < 8) return g.drawImage(img, 0, 0, w, h);
  const branch = Math.round(ih * .62);
  const split = Math.round(h * (crown === 1 ? .70 : .54));
  const lean = w * (crown === 1 ? .045 : -.035);
  if (crown === 1) {
    // A second leafy bough behind the low crown, taken from this species'
    // own treetop. Fade its cut edge away before the visible trunk.
    g.save();
    g.drawImage(img, 0, 0, iw, ih * .48, 0, h * .092, w * .65, h * .34);
    const fade = g.createLinearGradient(0, h * .29, 0, h * .425);
    fade.addColorStop(0, '#000');
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = fade;
    g.fillRect(0, 0, w, h);
    g.restore();
  }
  g.save();
  g.transform(.91, 0, -lean / h, 1, w * .045 + lean, 0);
  g.drawImage(img, 0, 0, iw, branch, 0, 0, w, split);
  g.drawImage(img, 0, branch, iw, ih - branch, 0, split, w, h - split);
  g.restore();
}

export function foliageArt(img, drawnPixels = FOLIAGE_BASE_PIXELS, crown = 0, flip = false) {
  return litPainting(img, drawnPixels, crown, flip);
}

// All the other harvests share the trees' sunlight. Bake it in local
// coordinates, reversing the light on flipped artwork so the sun stays put.
export function resourceArt(img, flip = false, pixels = FOLIAGE_BASE_PIXELS) {
  return litPainting(img, pixels, null, flip);
}

function litPainting(img, drawnPixels, crown, flip) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const tier = drawnPixels > 384 ? 512 : drawnPixels > 256 ? 384 : drawnPixels > FOLIAGE_BASE_PIXELS ? 256 : FOLIAGE_BASE_PIXELS;
  const longer = Math.max(iw, ih), size = Math.min(tier, longer);
  let variants = lit.get(img);
  // Three canopy silhouettes plus a resource, each facing either way.
  const key = size * 8 + (crown ?? 3) * 2 + (flip ? 1 : 0);
  const hit = variants?.get(key);
  if (hit) {
    recent.get(hit);
    return hit;
  }
  if (typeof document === 'undefined' || !bakeBudget.ok()) return img;
  const art = bakeBudget.run(() => {
    try {
      const s = size / longer;
      const c = document.createElement('canvas');
      const w = c.width = Math.max(1, Math.round(iw * s)), h = c.height = Math.max(1, Math.round(ih * s));
      const g = c.getContext('2d', { willReadFrequently: true });
      if (!g) return null;
      g.imageSmoothingQuality = 'high';
      paintCrown(g, img, iw, ih, w, h, crown);
      g.globalCompositeOperation = 'source-atop';
      // Deep shade for spreading canopies and sunlit new leaves on the
      // taller growth. Fade before the roots to keep the species' bark.
      if (crown) {
        const leaves = g.createLinearGradient(0, 0, 0, h * .74);
        leaves.addColorStop(0, crown === 1 ? 'rgba(22,108,89,.24)' : 'rgba(255,193,63,.25)');
        leaves.addColorStop(.58, crown === 1 ? 'rgba(22,108,89,.14)' : 'rgba(255,193,63,.09)');
        leaves.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = leaves;
        g.fillRect(0, 0, w, h);
      }
      if (lightPaint(g, w, h, crown == null ? 'resource' : 'canopy', flip)) return c;
      // Retain the simple grade on devices without canvas pixel access.
      const light = g.createLinearGradient(flip ? w : 0, 0, w * (flip ? .54 : .46), h);
      light.addColorStop(0, 'rgba(255,233,155,0.31)');
      light.addColorStop(0.29, 'rgba(253,243,184,0.09)');
      light.addColorStop(0.46, 'rgba(234,236,199,0)');
      light.addColorStop(0.75, 'rgba(31,66,67,0.18)');
      light.addColorStop(1, 'rgba(30,52,71,0.26)');
      g.fillStyle = light;
      g.fillRect(0, 0, w, h);
      return c;
    } catch { return null; }
  });
  if (!art) return img;
  if (!variants) lit.set(img, variants = new Map());
  variants.set(key, art);
  recent.set(art, { variants, key }, art.width * art.height);
  return art;
}

/** Bend rises through the trunk and reaches its full distance at the tips. */
export function foliageOffset(lean, height, fraction) {
  return -lean * height * 1.55 * fraction * fraction;
}

/**
 * Draw continuous bands of the sprite with a bend that increases up the stem.
 * The bottom remains anchored. The upper bands can fade when a player is behind.
 * Below the waterline, the water shows through the submerged part of the roots.
 */
export function drawFoliage(ctx, img, x, y, w, h, lean, upperAlpha, depth = 0, sprites = null, rootFraction = .77) {
  if (!lean && upperAlpha >= 1 && !depth) {
    if (!sprites?.draw(img, x, y, w, h)) ctx.drawImage(img, x, y, w, h);
    return;
  }
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const root = Math.round(ih * rootFraction);
  const waterline = depth ? Math.round(ih * (1 - depth)) : ih;
  const stops = lean ? [Math.round(root * 0.48), root] : upperAlpha < 1 ? [root] : [];
  if (depth) stops.push(waterline);
  stops.push(ih);
  let top = 0, dx = foliageOffset(lean, h, 1);
  for (const end of stops) {
    if (end <= top) continue;
    const yy = y + h * top / ih, dh = h * (end - top) / ih;
    const next = foliageOffset(lean, h, 1 - end / ih), shear = (next - dx) / dh;
    ctx.save();
    if (end <= root) ctx.globalAlpha *= upperAlpha;
    if (top >= waterline) ctx.globalAlpha *= 0.48;
    if (shear) ctx.transform(1, 0, shear, 1, dx - yy * shear, 0);
    if (!sprites?.draw(img, x, yy, w, dh, null, 0, top, end - top)) {
      ctx.drawImage(img, 0, top, iw, end - top, x, yy, w, dh);
    }
    ctx.restore();
    top = end;
    dx = next;
  }
}
