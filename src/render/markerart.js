// The painted ground markers (art sheet UM-1, assets/icons/ui-<id>.webp), beside
// the painted lock-on ring: the hover rings (coral under a foe, teal under a
// friend, gold under something to use), auto battle's next-foe ring, the aimed
// skill's arrow and red ring, and the walk-to cross. Each is painted already
// seen at the game's three-quarter view (an ellipse 0.42 as high as it is
// wide), like the lock-on ring. Every draw returns false while its picture
// loads, and always in the tests (no `Image`): the renderer then draws its
// canvas ring or cross instead.

export const GROUND_MARKER_ART = ['hover-foe', 'hover-friend', 'hover-object', 'next-target', 'aim-ring', 'aim-arrow', 'move-target'];

const _img = {};
/** The loaded picture for marker `id`, or null while it loads (or headless). */
export function markerImage(id) {
  let img = _img[id];
  if (img === undefined) {
    if (typeof Image === 'undefined') { _img[id] = null; return null; }
    img = _img[id] = new Image();
    img.src = `assets/icons/ui-${id}.webp`;
  }
  return img && img.complete && img.naturalWidth ? img : null;
}

/** Marker `id` centred on (cx, cy), `w` px wide (its height to suit). */
export function drawMarker(ctx, id, cx, cy, w) {
  const img = markerImage(id);
  if (!img) return false;
  const h = w * img.naturalHeight / img.naturalWidth;
  ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
  return true;
}

// The aim arrow's picture (160 x 65): a plain band to x 104, then the head.
const ARROW_BAND = 104;
/**
 * The aim arrow lying on the ground from (sx, sy) to its tip at (ex, ey), `h`
 * px thick: the band stretched to fit, the arrowhead kept its own shape.
 */
export function drawAimArrow(ctx, sx, sy, ex, ey, h) {
  const img = markerImage('aim-arrow');
  if (!img) return false;
  const len = Math.hypot(ex - sx, ey - sy), k = h / img.naturalHeight;
  const headW = (img.naturalWidth - ARROW_BAND) * k, band = Math.max(1, len - headW);
  ctx.save();
  ctx.translate(sx, sy); ctx.rotate(Math.atan2(ey - sy, ex - sx));
  ctx.drawImage(img, 2, 0, ARROW_BAND - 2, img.naturalHeight, 0, -h / 2, band + 1, h);
  ctx.drawImage(img, ARROW_BAND, 0, img.naturalWidth - ARROW_BAND, img.naturalHeight, band, -h / 2, headW, h);
  ctx.restore();
  return true;
}
