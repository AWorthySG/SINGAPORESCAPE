// Soft light is painted once per colour. Each equipped highlight is one stamp
// and a small specular point, even on phones and in busy fights.
const PEARL = ['#fff8dc', 'rgba(255, 194, 99, 0.66)'];
const JADE = ['#e5fff9', 'rgba(93, 231, 215, 0.65)'];
const halos = new Map();

function halo(colours) {
  if (halos.has(colours)) return halos.get(colours);
  const canvas = typeof document === 'undefined' ? null : document.createElement('canvas');
  const ctx = canvas?.getContext?.('2d');
  if (!ctx) return null;
  canvas.width = canvas.height = 48;
  const g = ctx.createRadialGradient(24, 24, 0, 24, 24, 24);
  g.addColorStop(0, colours[0]);
  g.addColorStop(0.28, colours[1]);
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 48, 48);
  halos.set(colours, canvas);
  return canvas;
}

/** Highlight a gem or edge in the item's own transformed coordinates. */
export function drawGearFinish(ctx, finish, x, y, radius, phase, cool = false, strike = 0) {
  const colours = cool ? JADE : PEARL;
  const elapsed = (finish.time + phase) % 4400;
  const gleam = finish.still ? 0 : Math.max(strike, Math.sin(Math.PI * Math.min(1, elapsed / 850)) ** 2);
  const r = radius * (0.24 + 0.32 * gleam);
  ctx.save();
  const alpha = ctx.globalAlpha;
  if (!finish.still) {
    const light = halo(colours);
    if (light) {
      ctx.globalAlpha = alpha * (0.40 + 0.45 * gleam);
      ctx.drawImage(light, x - radius, y - radius, 2 * radius, 2 * radius);
    }
  }
  ctx.fillStyle = colours[0];
  ctx.globalAlpha = alpha * (0.62 + 0.35 * gleam);
  const pin = r * 0.19;
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.lineTo(x + pin, y - pin);
  ctx.lineTo(x + r * 0.78, y); ctx.lineTo(x + pin, y + pin);
  ctx.lineTo(x, y + r); ctx.lineTo(x - pin, y + pin);
  ctx.lineTo(x - r * 0.78, y); ctx.lineTo(x - pin, y - pin);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
