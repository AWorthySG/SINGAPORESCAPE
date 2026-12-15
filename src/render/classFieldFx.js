import { TILE } from '../config.js';
import { tileLift } from '../game/relief.js';

const INK = '#22304A';
const TAU = Math.PI * 2;

function edge(ctx, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke();
}

/** World-ground coordinates. The renderer projects this with its other decals. */
export function drawClassField(ctx, field, tick, relief, ox, oy, vw, vh) {
  if (field?.kind !== 'queue' || tick >= field.until) return;
  const { x, y, x2, y2 } = field;
  const cx = (x + 0.5) * TILE - ox, cy = (y + 0.5) * TILE - oy;
  const ex = (x2 + 0.5) * TILE - ox, ey = (y2 + 0.5) * TILE - oy;
  const pad = 2 * TILE;   // room for relief to raise a cue into view
  if (Math.max(cx, ex) < -pad || Math.min(cx, ex) > vw + pad ||
      Math.max(cy, ey) < -pad || Math.min(cy, ey) > vh + pad) return;
  const sy = cy - tileLift(relief, x, y);

  ctx.save();
  ctx.lineJoin = ctx.lineCap = 'round';
  drawQueue(ctx, cx, sy, ex, ey - tileLift(relief, x2, y2));
  ctx.restore();
}

function drawQueue(ctx, x, y, x2, y2) {
  // The bright strip stays on the crossing line. The brass caps identify its ends.
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x2, y2);
  edge(ctx, INK, 6);
  edge(ctx, '#FFC879', 3);
  drawPost(ctx, x, y);
  drawPost(ctx, x2, y2);
}

function drawPost(ctx, x, y) {
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(x, y, 5.5, 4, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 10);
  edge(ctx, INK, 5);
  edge(ctx, '#72E4D4', 2.5);
  ctx.fillStyle = '#FFE6A9';
  ctx.beginPath();
  ctx.arc(x, y - 10, 2.7, 0, TAU);
  ctx.fill();
}
