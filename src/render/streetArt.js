// A single high-resolution painting per design shared across its placements.
// All drawings use pavement level, at the centre of the facade, as the origin.
// Station designs stay in the catalogue for the entire session. Bound the
// canvas cache so travelling across Singapore doesn't retain every bitmap.
const paintings = new Map();
const MAX_PAINTINGS = 96;
export function streetPainting(design, width = 128, height = 92) {
  if (!design) return;
  let canvas = paintings.get(design);
  if (canvas) {
    paintings.delete(design);
    paintings.set(design, canvas);
  } else if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = width * 2;
    c.height = height * 2;
    const g = c.getContext('2d');
    if (g) {
      g.setTransform(2, 0, 0, 2, width, height * 2);
      g.lineCap = g.lineJoin = 'round';
      design.draw(g);
      if (paintings.size >= MAX_PAINTINGS) paintings.delete(paintings.keys().next().value);
      paintings.set(design, c);
      canvas = c;
    }
  }
  return canvas;
}

export function drawStreetArt(ctx, design, cx, foot, width = 128, height = 92, scale = 1, sprites = null) {
  const canvas = streetPainting(design, width, height);
  if (!canvas) return;
  const w = width * scale, h = height * scale;
  if (!sprites?.draw(canvas, cx - w / 2, foot - h, w, h)) ctx.drawImage(canvas, cx - w / 2, foot - h, w, h);
}
