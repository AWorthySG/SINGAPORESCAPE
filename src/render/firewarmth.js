import { TILE } from '../config.js';
import { warmthRadius } from '../game/bonfire.js';

// The warm glow on the ground round each lit fire: exactly the tiles its
// warmth reaches (game/bonfire.js inWarmth), so you can see where to stand.
// The warmth is a square of tiles (the same tile distance as every other range
// on the map), so the glow is that square, tile-aligned, with softly rounded
// corners; a circle would promise warmth the corners don't give, or hide warmth
// they do. Called with the ground layer's context after the footprints and
// before anyone stands on the ground, so it sits under feet and tilts with the
// depth view. Fires are few (World.emberSources keeps them), so it's cheap.

const CORNER = 10;   // px of rounding on the square's corners

/** The warm area's box in world px: { x, y, w, h } (tiles fire.x ± r, inclusive). */
export function warmthArea(o) {
  const r = warmthRadius(o);
  return { x: (o.x - r) * TILE, y: (o.y - r) * TILE, w: (2 * r + 1) * TILE, h: (2 * r + 1) * TILE };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * world: the World; ox, oy: the view's top-left in world px; vw, vh its size;
 * now: ms for the gentle breathing; low: low graphics (a faint outline only);
 * calm: reduced motion (held still).
 */
export function drawWarmthAreas(ctx, world, ox, oy, vw, vh, now, low, calm) {
  const src = world?.emberSources ? world.emberSources() : null;
  if (!src?.length) return;
  let begun = false;
  for (const o of src) {
    if (o.def?.type !== 'fire') continue;
    const a = warmthArea(o), x = a.x - ox, y = a.y - oy;
    if (x > vw || y > vh || x + a.w < 0 || y + a.h < 0) continue;
    if (!begun) { ctx.save(); begun = true; }
    roundRect(ctx, x + 1, y + 1, a.w - 2, a.h - 2, CORNER);
    if (low) {
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = '#ffb45a'; ctx.lineWidth = 1.5;
      ctx.setLineDash([]);
      ctx.stroke();
      continue;
    }
    // A slow breath, like the fire's own flicker (still under Reduce motion).
    const breath = calm ? 1 : 0.88 + 0.12 * Math.sin(now / 900 + o.x * 1.7 + o.y);
    const cx = (o.x + 0.5) * TILE - ox, cy = (o.y + 0.5) * TILE - oy;
    const g = ctx.createRadialGradient(cx, cy, TILE * 0.5, cx, cy, a.w * 0.72);
    g.addColorStop(0, 'rgba(255, 176, 80, 0.36)');
    g.addColorStop(0.55, 'rgba(255, 162, 70, 0.22)');
    g.addColorStop(1, 'rgba(255, 150, 64, 0.17)');
    ctx.globalAlpha = breath;
    ctx.fillStyle = g;
    ctx.fill();
    // The edge: a soft warm band just inside, and a dashed line on a faint
    // dark one (so it reads on pale sand as on grass) where the warmth stops.
    ctx.setLineDash([]);
    ctx.save();
    ctx.clip();   // (the band stays inside the warm tiles)
    ctx.globalAlpha = 0.3 * breath;
    ctx.strokeStyle = '#ffb060'; ctx.lineWidth = 12;
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = '#7a3a10'; ctx.lineWidth = 3;
    ctx.stroke();
    ctx.globalAlpha = 0.9 * breath;
    ctx.strokeStyle = '#ffd08a'; ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.stroke();
  }
  if (begun) ctx.restore();
}
