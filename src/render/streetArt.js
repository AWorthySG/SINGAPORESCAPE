// A single high-resolution painting per design shared across its placements.
// All drawings use pavement level, at the centre of the facade, as the origin.
const paintings = new WeakMap();
export function drawStreetArt(ctx, design, cx, foot, width = 128, height = 92, scale = 1, sprites = null) {
  if (!design) return;
  let canvas = paintings.get(design);
  if (!canvas && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = width * 2;
    c.height = height * 2;
    const g = c.getContext('2d');
    if (g) {
      g.setTransform(2, 0, 0, 2, width, height * 2);
      g.lineCap = g.lineJoin = 'round';
      design.draw(g);
      paintings.set(design, c);
      canvas = c;
    }
  }
  if (!canvas) return;
  const w = width * scale, h = height * scale;
  if (!sprites?.draw(canvas, cx - w / 2, foot - h, w, h)) ctx.drawImage(canvas, cx - w / 2, foot - h, w, h);
}
