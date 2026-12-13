import { bakeBudget } from './governor.js';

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

// Light on the crown and cool shade underneath give the painted leaves volume.
// Bake the grade at a few sizes so it bends with the art in one pass without
// enlarging a small copy for a close-up. Smaller pictures keep their native size.
export const FOLIAGE_BASE_PIXELS = 160;
const PIXEL_LIMIT = 4_000_000;
const lit = new WeakMap();
const recent = new Map();
let litPixels = 0;
export function foliageArt(img, drawnPixels = FOLIAGE_BASE_PIXELS) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const tier = drawnPixels > 384 ? 512 : drawnPixels > 256 ? 384 : drawnPixels > FOLIAGE_BASE_PIXELS ? 256 : FOLIAGE_BASE_PIXELS;
  const longer = Math.max(iw, ih), size = Math.min(tier, longer);
  let variants = lit.get(img);
  const hit = variants?.get(size);
  if (hit) {
    recent.delete(hit); recent.set(hit, { variants, size });
    return hit;
  }
  if (typeof document === 'undefined' || !bakeBudget.ok()) return img;
  const art = bakeBudget.run(() => {
    try {
      const s = size / longer;
      const c = document.createElement('canvas');
      const w = c.width = Math.max(1, Math.round(iw * s)), h = c.height = Math.max(1, Math.round(ih * s));
      const g = c.getContext('2d');
      if (!g) return null;
      g.imageSmoothingQuality = 'high';
      g.drawImage(img, 0, 0, w, h);
      g.globalCompositeOperation = 'source-atop';
      const light = g.createLinearGradient(0, 0, w * 0.46, h);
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
  variants.set(size, art);
  recent.set(art, { variants, size });
  litPixels += art.width * art.height;
  while (litPixels > PIXEL_LIMIT) {
    const oldest = recent.keys().next().value;
    const entry = recent.get(oldest);
    entry.variants.delete(entry.size);
    recent.delete(oldest);
    litPixels -= oldest.width * oldest.height;
  }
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
export function drawFoliage(ctx, img, x, y, w, h, lean, upperAlpha, depth = 0, sprites = null) {
  if (!lean && upperAlpha >= 1 && !depth) {
    if (!sprites?.draw(img, x, y, w, h)) ctx.drawImage(img, x, y, w, h);
    return;
  }
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const root = Math.round(ih * 0.77);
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
