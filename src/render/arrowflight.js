import { shotLift } from './airdepth.js';

const INK = '#22304A';
const ARROW_LOOK = {
  default: { head: '#d9c45a', fletch: '#ffffff', shaft: '#b8874a', trail: '#ffffff', size: 1 },
  crossbow: { head: '#cedbe2', fletch: '#c9e4d0', shaft: '#936143', trail: '#edf7ee', size: 1 },
  bronze: { head: '#c9874a', fletch: '#ffffff', shaft: '#b8874a', trail: '#ffffff', size: 1 },
  iron: { head: '#9aa3ad', fletch: '#e8ecf0', shaft: '#a8794a', trail: '#ffffff', size: 1 },
  steel: { head: '#d6dde4', fletch: '#cfd8e6', shaft: '#a8794a', trail: '#eef3f8', size: 1 },
  mithril: { head: '#6f8fe0', fletch: '#bcd0ff', shaft: '#8a6a4a', trail: '#cfdcff', size: 1.05 },
  adamant: { head: '#4fae74', fletch: '#b8ebc8', shaft: '#7a5a3a', trail: '#c8f0d4', size: 1.05 },
  rune: { head: '#4ec3e0', fletch: '#9fe6f5', shaft: '#6a4a3a', trail: '#9fe6f5', glow: '#4ec3e0', size: 1.1 },
  dragon: { head: '#e0483a', fletch: '#ffb07a', shaft: '#5a3a2a', trail: '#ff9a6a', glow: '#ff6a3a', size: 1.15, barbed: true },
  jade: { head: '#3fcf8e', fletch: '#c8f5dc', shaft: '#4a6a3a', trail: '#7ae8b0', glow: '#3fcf8e', size: 1.15, barbed: true },
  starmetal: { head: '#ffd24a', fletch: '#fff2b0', shaft: '#4a4a6a', trail: '#ffe88a', glow: '#ffd24a', size: 1.2, barbed: true },
  eternal: { head: '#c27bff', fletch: '#ecd6ff', shaft: '#3a2a5a', trail: '#d6a8ff', glow: '#a855ff', size: 1.25, barbed: true },
  empyrean: { head: '#ab9bf8', fletch: '#f1ebff', shaft: '#4a3f62', trail: '#d6d4ff', glow: '#ac9aef', size: 1.25, barbed: true },
};

/** The metal and feather colours belong to the ammunition. */
export function arrowLook(shot) {
  return ARROW_LOOK[shot.ammo?.replace(/_arrow$/, '')] ?? (shot.crossbow ? ARROW_LOOK.crossbow : ARROW_LOOK.default);
}

/** Paint one tapered ribbon along the same curve as the arrow. */
function drawTrail(ctx, shot, t, x, y, dx, dy, headingY, look, detail, accent) {
  const tail = Math.min(t, 0.28, (shot.crossbow ? 32 : 40) * (detail ? 1 : 0.65) / (Math.hypot(dx, dy) || 1));
  const lift = shotLift(shot, t);
  const tailX = x - dx * tail, tailY = y - dy * tail + lift - shotLift(shot, t - tail);
  const midY = y - dy * tail / 2 + lift - shotLift(shot, t - tail / 2);
  const controlX = (x + tailX) / 2, controlY = 2 * midY - (y + tailY) / 2;
  const width = (shot.crossbow ? 1.45 : 2.2) * look.size / (Math.hypot(dx, headingY) || 1);
  const nx = -headingY * width, ny = dx * width;
  const alpha = ctx.globalAlpha;
  ctx.beginPath();
  ctx.moveTo(tailX, tailY);
  ctx.quadraticCurveTo(controlX + nx * 0.65, controlY + ny * 0.65, x + nx, y + ny);
  ctx.lineTo(x - nx, y - ny);
  ctx.quadraticCurveTo(controlX - nx * 0.65, controlY - ny * 0.65, tailX, tailY);
  ctx.closePath();
  if (accent) {
    ctx.globalAlpha = alpha * 0.28;
    ctx.lineWidth = 2;
    ctx.strokeStyle = accent.colour;
    ctx.stroke();
  }
  ctx.globalAlpha = alpha * 0.52;
  ctx.fillStyle = look.glow || look.head;
  ctx.fill();
  if (detail) {
    // The highlight follows the last half of the same quadratic curve.
    const shineX = (controlX + x) / 2, shineY = (controlY + y) / 2;
    ctx.beginPath();
    ctx.moveTo(controlX, midY);
    ctx.quadraticCurveTo(shineX, shineY, x, y);
    ctx.globalAlpha = alpha * 0.65;
    ctx.strokeStyle = look.trail;
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }
  ctx.globalAlpha = alpha;
}

export function drawArrowFlight(ctx, shot, t, ox, oy, detail, calm, accent) {
  const look = arrowLook(shot), bolt = shot.crossbow;
  const dx = shot.ex - shot.x, dy = shot.ey - shot.y;
  const headingY = dy - Math.PI * Math.cos(t * Math.PI) * shotLift(shot, 0.5);
  const x = shot.x + dx * t - ox, y = shot.y + dy * t - oy - shotLift(shot, t);
  ctx.save();
  ctx.lineJoin = ctx.lineCap = 'round';
  if (!calm && t > 0.02) drawTrail(ctx, shot, t, x, y, dx, dy, headingY, look, detail, accent);
  // Anchor the tip to the flight line so it reaches the impact point first.
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(headingY, dx));
  ctx.scale(look.size, look.size);
  drawArrowBody(ctx, look, bolt, detail);
  ctx.restore();
}

function drawArrowBody(ctx, look, bolt, detail) {
  const tail = bolt ? -15 : -23;
  // A dark edge keeps the slender shaft legible against sun and shadows.
  ctx.beginPath();
  ctx.moveTo(tail, 0);
  ctx.lineTo(-3, 0);
  ctx.strokeStyle = INK;
  ctx.lineWidth = bolt ? 3.6 : 2.8;
  ctx.stroke();
  ctx.strokeStyle = look.shaft;
  ctx.lineWidth = bolt ? 1.9 : 1.45;
  ctx.stroke();

  const vane = bolt ? 2.6 : 3.9;
  ctx.beginPath();
  ctx.moveTo(tail, 0);
  ctx.lineTo(tail + (bolt ? 0.8 : 2.5), -vane);
  ctx.quadraticCurveTo(tail + 5, -vane, tail + 8, 0);
  ctx.quadraticCurveTo(tail + 5, vane * 0.8, tail + 1, vane * 0.8);
  ctx.closePath();
  ctx.fillStyle = look.fletch;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  ctx.stroke();

  const root = bolt ? -5 : -7.5;
  const edge = look.barbed ? root + 1.9 : root;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(root, bolt ? -2.6 : -3.5);
  ctx.lineTo(edge, 0);
  ctx.lineTo(root, bolt ? 2.6 : 3.5);
  ctx.closePath();
  ctx.fillStyle = look.head;
  ctx.fill();
  ctx.stroke();
  if (detail) {
    ctx.beginPath();
    ctx.moveTo(root + 1.2, -1.7);
    ctx.lineTo(-1.45, -0.35);
    ctx.strokeStyle = look.trail;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
}
