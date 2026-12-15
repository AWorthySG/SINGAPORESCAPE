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
  if (!field || tick >= field.until) return;
  if (field.kind === 'smoke') {
    const radius = field.radius * TILE;
    const cx = (field.x + .5) * TILE - ox;
    const cy = (field.y + .5) * TILE - oy - tileLift(relief, field.x, field.y);
    if (cx + radius < 0 || cx - radius > vw || cy + radius < 0 || cy - radius > vh) return;
    drawSmoke(ctx, cx, cy, radius);
    return;
  }
  if (field.kind !== 'queue') return;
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

// The cloud stays on the cast tile. Bake its billows and the exact circular
// boundary once, independent of camera zoom and the Ninja's position.
let smoke;
const SMOKE_RADIUS = 96, SMOKE_PAD = 4;
function drawSmoke(ctx, cx, cy, radius) {
  const half = SMOKE_RADIUS + SMOKE_PAD;
  if (!smoke && typeof document !== 'undefined') {
    const cv = document.createElement('canvas');
    cv.width = cv.height = half * 2;
    const g = cv.getContext('2d');
    if (g) {
      g.translate(half, half);
      paintSmoke(g);
      smoke = cv;
    }
  }
  if (smoke) {
    const size = half * radius / SMOKE_RADIUS;
    ctx.drawImage(smoke, cx - size, cy - size, size * 2, size * 2);
  } else {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(radius / SMOKE_RADIUS, radius / SMOKE_RADIUS);
    paintSmoke(ctx);
    ctx.restore();
  }
}

function paintSmoke(ctx) {
  const r = SMOKE_RADIUS;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = 'rgba(31,19,63,.34)';
  ctx.fill();
  edge(ctx, 'rgba(43,24,78,.8)', 3);
  ctx.setLineDash([10, 5]);
  edge(ctx, '#D3B4FF', 1.4);
  ctx.setLineDash([]);
  // Keep the centre translucent so threats remain visible beneath the haze.
  for (let i = 0; i < 16; i++) {
    const a = i * TAU / 16;
    const w = 27 + 7 * Math.sin(i * 2.4);
    const x = Math.cos(a) * (r - w), y = Math.sin(a) * (r - w);
    const fog = ctx.createRadialGradient(x, y - w * .28, 0, x, y, w);
    fog.addColorStop(0, 'rgba(177,148,224,.46)');
    fog.addColorStop(.6, 'rgba(57,36,102,.45)');
    fog.addColorStop(1, 'rgba(46,25,86,0)');
    ctx.fillStyle = fog;
    ctx.fillRect(x - w, y - w, w * 2, w * 2);
  }
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.rotate(TAU / 3);
    ctx.beginPath();
    ctx.moveTo(-39, -32);
    ctx.bezierCurveTo(-17, -56, 10, -29, 23, -50);
    ctx.bezierCurveTo(31, -65, 9, -68, 12, -54);
    edge(ctx, 'rgba(204,178,255,.46)', 2);
  }
}

/** A single mint locator under the real Ninja, even while the double is up. */
export function drawConcealedFeet(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 4.5, 0, 0, TAU);
  ctx.fillStyle = 'rgba(44,25,87,.46)';
  ctx.fill();
  edge(ctx, INK, 3);
  edge(ctx, '#8DF4DE', 1.4);
  ctx.beginPath();
  ctx.moveTo(0, 1); ctx.lineTo(3.5, 5); ctx.lineTo(0, 9); ctx.lineTo(-3.5, 5);
  ctx.closePath();
  ctx.fillStyle = '#ADFFEA';
  ctx.fill();
  edge(ctx, INK, 1.2);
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
