// Tone down the illustrated foam on the water plane while retaining the
// cool paint, dark outlines and warm fish/gear colours of the original art.
export function softenFishingWater(pixels, width, height) {
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
    if (!pixels[i + 3] || g < 137 || b < 150 || r > g + 3 || b < g - 15) continue;
    const y = (Math.floor(i / (width * 4)) + 0.5) / height;
    const crest = Math.min(1, (g + b - 287) / 185);
    const foam = Math.min(1, Math.max(0, (y - 0.34) * 4));
    const mix = crest * (g - r > 32 ? 0.32 : 0.53 * foam);
    pixels[i] += (70 - r) * mix;
    pixels[i + 1] += (140 - g) * mix;
    pixels[i + 2] += (156 - b) * mix;
  }
}

const softened = new WeakMap();
export function fishingWaterArt(img) {
  if (softened.has(img)) return softened.get(img);
  let result = img;
  if (typeof document !== 'undefined') try {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (ctx) {
      ctx.drawImage(img, 0, 0);
      const paint = ctx.getImageData(0, 0, canvas.width, canvas.height);
      softenFishingWater(paint.data, canvas.width, canvas.height);
      ctx.putImageData(paint, 0, 0);
      result = canvas;
    }
  } catch { /* The original art is the fallback for a failed canvas read. */ }
  softened.set(img, result);
  return result;
}
