// Pictures and colours as a CSS filter paints them (a borrowed item sticker's
// metal tint, a scarf's colourway, a field form's recolouring), worked out once.
// Setting `filter` on the screen's canvas makes the browser parse the string
// and resolve it through the page's styles, so a filter set for every draw (a
// held weapon, a tinted drop, a field monster) showed up as a forced style
// recalculation every frame of a fight on a slow phone. Baked here on a canvas
// that is never put in the page, each filter is set once and the frame just
// draws the result. The tints are colour filters (hue-rotate, saturate, sepia,
// grayscale, brightness), which work pixel by pixel and never spread past the
// picture's edge, so a copy the picture's own size needs no margin. Headless
// (no DOM) or in a browser without canvas filters there is nothing to bake:
// null (or the colour itself), and callers draw as before.
import { ArtCache, memoryLimit } from './artCache.js';

// A few dozen small stickers at most are in use at once; the oldest give way
// (half as many on a phone short of memory, artCache.js).
const FILTERED_PIXEL_LIMIT = memoryLimit(2 * 1024 * 1024);
const _filtered = new ArtCache(memoryLimit(64), { maxWeight: FILTERED_PIXEL_LIMIT });

/** `img` drawn through `filter`, at its natural size so it draws in the
 *  picture's place with the same rectangles; null when it can't be baked. */
export function filteredArt(img, filter) {
  if (!filter || !img?.naturalWidth) return null;   // nothing to tint, or not loaded yet
  const key = `${img.src}|${filter}`;
  let c = _filtered.get(key);
  if (c !== undefined) return c;
  c = null;
  if (typeof document !== 'undefined' && document.createElement) {
    try {
      const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
      const g = cv.getContext('2d');
      if (g && 'filter' in g) {
        g.filter = filter;
        g.drawImage(img, 0, 0);
        c = cv;
      }
    } catch { c = null; }
  }
  _filtered.set(key, c, c ? c.width * c.height : 0);
  return c;
}

const _colours = new Map();
/** A flat colour as `filter` paints it ('rgb(r,g,b)'), read back once from a
 *  single pixel; the colour itself when there is no filter or no DOM. */
export function filteredColour(col, filter) {
  if (!filter) return col;
  const key = `${col}|${filter}`;
  let out = _colours.get(key);
  if (out) return out;
  out = col;
  if (typeof document !== 'undefined' && document.createElement) {
    try {
      const cv = document.createElement('canvas'); cv.width = cv.height = 1;
      const g = cv.getContext('2d', { willReadFrequently: true });
      if (g && 'filter' in g && g.getImageData) {
        g.filter = filter;
        g.fillStyle = col;
        g.fillRect(0, 0, 1, 1);
        const d = g.getImageData(0, 0, 1, 1).data;   // (not premultiplied: the colour as drawn)
        if (d[3] === 255) out = `rgb(${d[0]},${d[1]},${d[2]})`;
        else if (d[3]) out = `rgba(${d[0]},${d[1]},${d[2]},${+(d[3] / 255).toFixed(3)})`;
      }
    } catch { out = col; }
  }
  if (_colours.size > 64) _colours.clear();   // (a handful of colours and tints in practice)
  _colours.set(key, out);
  return out;
}
