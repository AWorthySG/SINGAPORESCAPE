// One transparent painting per design, anchored to the centre of the kerb.
// Share decoded images across all placements and the two directories. Only
// request artwork as it comes into view, including when browsing Places.
import { SourceArtCache, ArtCache, memoryLimit } from './artCache.js';
import { facadeArt } from './paintRelief.js';
import { drawContactShade } from './contactShade.js';

const pictures = new SourceArtCache({ limit: memoryLimit(96) });
const drawings = new ArtCache(memoryLimit(48));

function picture(design) {
  if (!design.illustration || typeof Image === 'undefined') return;
  let img = pictures.get(design);
  if (img) return img;
  img = new Image();
  img.decoding = 'async';
  img.onload = () => drawings.delete(design);
  img.src = `assets/places/street-${design.illustration}.webp`;
  return pictures.store(design, img);
}

function ready(img) {
  return img?.complete && img.naturalWidth > 0;
}

// Original linework is also the offline fallback. Keep the walkable street
// free of decorative trees even during a cold load of the painted version.
function drawLinework(ctx, design, width, height, scale) {
  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, width * scale / 2, height * scale);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.worldGardens = true;
  design.draw(ctx);
  ctx.restore();
}

export function streetPainting(design, width = 128, height = 92) {
  if (!design) return;
  const img = picture(design);
  if (ready(img)) return img;
  const hit = drawings.get(design);
  if (hit || typeof document === 'undefined') return hit;
  const canvas = document.createElement('canvas');
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  drawLinework(ctx, design, width, height, 2);
  return drawings.set(design, canvas);
}

// Static thumbnails aren't drawn on every frame. Replace their linework
// when the shared picture arrives, even if another view requested it first.
export function drawStreetPreview(canvas, design, width = 128, height = 92) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !design) return;
  const img = picture(design);
  const paint = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(facadeArt(img), 0, 0, canvas.width, canvas.height);
  };
  if (ready(img)) return paint();
  drawLinework(ctx, design, width, height, canvas.width / width);
  if (img && !img.complete) img.addEventListener('load', paint, { once: true });
}

export function drawStreetArt(ctx, design, cx, foot, width = 128, height = 92, scale = 1, sprites = null) {
  const art = facadeArt(streetPainting(design, width, height));
  if (!art) return;
  const w = width * scale, h = height * scale;
  drawContactShade(ctx, cx, foot - h * .045, w * .49, h * .085, sprites);
  if (!sprites?.draw(art, cx - w / 2, foot - h, w, h)) ctx.drawImage(art, cx - w / 2, foot - h, w, h);
}
