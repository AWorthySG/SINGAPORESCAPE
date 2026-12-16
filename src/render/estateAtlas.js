import { invalidateStreetPainting } from './streetArt.js';

// Source bounds in the transparent 1448 × 1086 sheet, then the width in
// street coordinates. The margins leave room for filtering at the edges.
const frames = {
  busStop:  [22, 38, 675, 460, 122],
  gold:     [31, 573, 655, 476, 118],
  walkway:  [746, 552, 686, 496, 119],
};
const waiting = new Set();
let sheet;

function requestSheet() {
  if (sheet || typeof Image === 'undefined') return;
  sheet = new Image();
  sheet.decoding = 'async';
  sheet.onload = () => {
    // Replace the canvas itself so a texture uploaded during the first
    // frame is never reused for the finished painting.
    for (const design of waiting) invalidateStreetPainting(design);
    waiting.clear();
  };
  sheet.src = 'assets/places/estate-streets.webp';
}

export function estatePainting(id, fallback) {
  const [x, y, w, h, width] = frames[id];
  const height = width * h / w;
  const design = {
    draw(ctx) {
      requestSheet();
      if (!sheet?.complete || !sheet.naturalWidth) {
        waiting.add(design);
        return fallback(ctx);
      }
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(sheet, x, y, w, h, -width / 2, -height - 2, width, height);
      ctx.restore();
    },
  };
  return design;
}
