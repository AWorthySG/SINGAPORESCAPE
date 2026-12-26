import { ArtCache, LOW_MEMORY, memoryLimit } from './artCache.js';
import { bakeBudget } from './governor.js';

// Treat ink seams as recesses. Sample across each one in two directions so
// tiles, sills, leaves and ore pick up light on their upper lip and shade
// underneath. Only colour changes. The outline, holes and hit mask stay put.
export function lightPaint(g, w, h, shape, flip = false) {
  if (!g.getImageData || !g.putImageData) return false;
  let picture;
  try { picture = g.getImageData(0, 0, w, h); }
  catch { return false; } // Restricted canvas readback. Keep the original paint.
  if (!picture?.data) return false;
  const rgba = picture.data;
  const relief = new Uint8Array(w * h);
  for (let i = 0, p = 0; i < relief.length; i++, p += 4) {
    const value = (rgba[p] + 2 * rgba[p + 1] + rgba[p + 2]) >> 2;
    relief[i] = Math.min(180, value) * rgba[p + 3] / 255;
  }

  const facade = shape === 'facade', leaves = shape === 'canopy';
  const step = Math.max(1, Math.round(Math.min(w, h) * (facade ? .012 : .021)));
  const side = flip ? -1 : 1;
  for (let y = 0; y < h; y++) {
    const v = (y + .5) / h;
    const up = Math.max(0, y - step) * w, down = Math.min(h - 1, y + step) * w;
    // Crowns roll into shade above the trunk. The straighter sides of
    // buildings still catch the moving sun in streetdepth.js.
    const dy = (v - .18) * (leaves ? 1.6 : 1.18);
    const base = facade ? .09 - .22 * v : .19 - .32 * Math.min(1, dy * dy * 1.8);
    for (let x = 0, i = y * w; x < w; x++, i++) {
      const p = i * 4;
      if (!rgba[p + 3]) continue;
      const left = y * w + Math.max(0, x - step);
      const right = y * w + Math.min(w - 1, x + step);
      const lip = (relief[down + x] - relief[up + x]) * .0016
        + (relief[right] - relief[left]) * .00093 * side;
      const dx = ((x + .5) / w - .5) * side + (facade ? .04 : .17);
      const plane = base - dx * dx * (facade ? .20 : .62);
      // Ease off at the dark ink line, keeping it crisp at map scale.
      const light = Math.max(-.39, plane + lip) * Math.min(1, relief[i] / 85);
      if (light > 0) {
        rgba[p] += (300 - rgba[p]) * light;
        rgba[p + 1] += (265 - rgba[p + 1]) * light * .84;
        rgba[p + 2] += (200 - rgba[p + 2]) * light * .57;
      } else {
        rgba[p] += (rgba[p] - 17) * light;
        rgba[p + 1] += (rgba[p + 1] - 35) * light * .90;
        rgba[p + 2] += (rgba[p + 2] - 79) * light * .75;
      }
    }
  }
  g.putImageData(picture, 0, 0);
  return true;
}

// A port can contain many copies of one shop. Bake it once, separately
// from the resource cache so a new district doesn't evict a whole forest.
const buildings = new ArtCache(memoryLimit(96), { maxWeight: memoryLimit(3_000_000) });
const limit = LOW_MEMORY ? 256 : 384;

export function facadeArt(img) {
  if (!img || !globalThis.document?.createElement) return img;
  // URL keys let the source cache retire a large original independently.
  // Tinted and hand-drawn canvases have their own distinct identities.
  const key = img.src || img;
  const hit = buildings.get(key);
  if (hit !== undefined) return hit || img;
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  if (!iw || !ih || !bakeBudget.ok()) return img;
  const art = bakeBudget.run(() => {
    const cv = document.createElement('canvas');
    const scale = Math.min(1, limit / Math.max(iw, ih));
    const w = cv.width = Math.max(1, Math.round(iw * scale));
    const h = cv.height = Math.max(1, Math.round(ih * scale));
    const g = cv.getContext('2d', { willReadFrequently: true });
    if (!g) return null;
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, w, h);
    return lightPaint(g, w, h, 'facade') ? cv : null;
  });
  buildings.set(key, art, art ? art.width * art.height : 1);
  return art || img;
}
