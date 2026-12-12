import { TILE } from '../config.js';
import { liftPx, tileLift } from '../game/relief.js';

const INK = '#22304A';
const TAU = Math.PI * 2;

function edge(ctx, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke();
}

/** World-ground coordinates. The renderer projects this with its other decals. */
export function drawClassField(ctx, field, tick, relief, ox, oy, vw, vh) {
  if (!field || tick >= field.until) return;
  const { kind, x, y, x2, y2 } = field;
  const cx = (x + 0.5) * TILE - ox, cy = (y + 0.5) * TILE - oy;
  const rune = kind === 'rune';
  const r = rune ? (field.radius + 0.5) * TILE - 2 : 0;
  const ex = rune ? cx : (x2 + 0.5) * TILE - ox;
  const ey = rune ? cy : (y2 + 0.5) * TILE - oy;
  const pad = r + 2 * TILE;   // room for relief to raise a cue into view
  if (Math.max(cx, ex) < -pad || Math.min(cx, ex) > vw + pad ||
      Math.max(cy, ey) < -pad || Math.min(cy, ey) > vh + pad) return;
  const sy = cy - tileLift(relief, x, y);

  ctx.save();
  ctx.lineJoin = ctx.lineCap = 'round';
  if (rune) drawRune(ctx, cx, cy, sy, r, tick >= field.readyAt, relief, ox, oy);
  else if (kind === 'queue') drawQueue(ctx, cx, sy, ex, ey - tileLift(relief, x2, y2));
  ctx.restore();
}

function drawRune(ctx, cx, cy, sy, r, ready, relief, ox, oy) {
  const left = cx - r, right = cx + r, top = cy - r, bottom = cy + r;
  const colour = ready ? '#E9CFFF' : '#B8A5D8';
  ctx.beginPath();
  ctx.moveTo(left, top - liftPx(relief, left + ox, top + oy));
  ctx.lineTo(right, top - liftPx(relief, right + ox, top + oy));
  ctx.lineTo(right, bottom - liftPx(relief, right + ox, bottom + oy));
  ctx.lineTo(left, bottom - liftPx(relief, left + ox, bottom + oy));
  ctx.closePath();
  ctx.fillStyle = ready ? 'rgba(133,75,194,0.26)' : 'rgba(90,73,136,0.13)';
  ctx.fill();
  edge(ctx, INK, 3.5);
  edge(ctx, colour, 1.5);

  // An engraved seal in the centre. The mark brightens when the rune arms.
  ctx.beginPath();
  ctx.arc(cx, sy, 11, 0, TAU);
  ctx.moveTo(cx, sy - 7);
  ctx.lineTo(cx + 6, sy);
  ctx.lineTo(cx, sy + 7);
  ctx.lineTo(cx - 6, sy);
  ctx.closePath();
  edge(ctx, INK, 3);
  edge(ctx, colour, 1.5);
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
