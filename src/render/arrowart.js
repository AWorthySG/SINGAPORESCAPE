const INK = '#22304A';

// Each profile starts at its point. The impact and flight curve both use
// that origin, even when the alloy puts a larger head on the same shaft.
const HEADS = {
  default: [[0, 0], [-6, -3.6], [-8.8, -2.6], [-7.5, 0], [-8.8, 2.6], [-6, 3.6]],
  crossbow: [[0, 0], [-5.8, -3.2], [-8, -2], [-8, 2], [-5.8, 3.2]],
  bronze: [[0, 0], [-3.6, -2.8], [-6.8, -3.7], [-9.1, -2.8], [-8.2, 0], [-9.1, 2.8], [-6.8, 3.7], [-3.6, 2.8]],
  iron: [[0, 0], [-6.9, -2.55], [-8.9, -2.45], [-8.9, 2.45], [-6.9, 2.55]],
  steel: [[0, 0], [-5.5, -3.7], [-8.6, -3.15], [-8, -1.15], [-9.2, -1.15], [-9.2, 1.15], [-8, 1.15], [-8.6, 3.15], [-5.5, 3.7]],
  mithril: [[0, 0], [-5.2, -3.9], [-9.7, 0], [-5.2, 3.9]],
  adamant: [[0, 0], [-4.4, -2.9], [-7.2, -3.8], [-9.4, -2.4], [-7.8, 0], [-9.4, 2.4], [-7.2, 3.8], [-4.4, 2.9]],
  rune: [[0, 0], [-4.5, -4.1], [-6.6, -2.7], [-9.8, -1.5], [-9.8, 1.5], [-6.6, 2.7], [-4.5, 4.1]],
  dragon: [[0, 0], [-3.6, -2.55], [-10.4, -4.6], [-7.7, -1.25], [-8.8, 0], [-7.7, 1.25], [-10.4, 4.6], [-3.6, 2.55]],
  jade: [[0, 0], [-5.7, -4.4], [-9.7, -2.1], [-8.6, 0], [-9.4, 2.8], [-5.1, 3.1]],
  starmetal: [[0, 0], [-4.7, -2.3], [-6.1, -4.8], [-7.6, -2], [-10.4, -1], [-9, 0], [-10.4, 1], [-7.6, 2], [-6.1, 4.8], [-4.7, 2.3]],
  eternal: [[0, 0], [-4.6, -2.9], [-6.8, -4.7], [-7.2, -2.2], [-10.6, -3.3], [-8.7, 0], [-10.6, 3.3], [-7.2, 2.2], [-6.8, 4.7], [-4.6, 2.9]],
  empyrean: [[0, 0], [-3.4, -2.1], [-7, -4.8], [-10.4, -4.8], [-8.9, -2.5], [-6.6, -1.35], [-8.4, 0], [-6.6, 1.35], [-8.9, 2.5], [-10.4, 4.8], [-7, 4.8], [-3.4, 2.1]],
};

const ARROW_LOOK = {
  default: { head: '#d9c45a', fletch: '#ffffff', shaft: '#b8874a', trail: '#ffffff', size: 1 },
  crossbow: { head: '#cedbe2', fletch: '#c9e4d0', shaft: '#936143', trail: '#edf7ee', size: 1 },
  bronze: { head: '#c9874a', fletch: '#ffffff', shaft: '#b8874a', trail: '#ffffff', size: 1 },
  iron: { head: '#9aa3ad', fletch: '#e8ecf0', shaft: '#a8794a', trail: '#ffffff', size: 1 },
  steel: { head: '#d6dde4', fletch: '#cfd8e6', shaft: '#a8794a', trail: '#eef3f8', size: 1 },
  mithril: { head: '#6f8fe0', fletch: '#bcd0ff', shaft: '#8a6a4a', trail: '#cfdcff', size: 1.05 },
  adamant: { head: '#4fae74', fletch: '#b8ebc8', shaft: '#7a5a3a', trail: '#c8f0d4', size: 1.05 },
  rune: { head: '#4ec3e0', fletch: '#9fe6f5', shaft: '#6a4a3a', trail: '#9fe6f5', glow: '#4ec3e0', size: 1.1 },
  dragon: { head: '#e0483a', fletch: '#ffb07a', shaft: '#5a3a2a', trail: '#ff9a6a', glow: '#ff6a3a', size: 1.15 },
  jade: { head: '#3fcf8e', fletch: '#c8f5dc', shaft: '#4a6a3a', trail: '#7ae8b0', glow: '#3fcf8e', size: 1.15 },
  starmetal: { head: '#ffd24a', fletch: '#fff2b0', shaft: '#4a4a6a', trail: '#ffe88a', glow: '#ffd24a', size: 1.2 },
  eternal: { head: '#c27bff', fletch: '#ecd6ff', shaft: '#3a2a5a', trail: '#d6a8ff', glow: '#a855ff', size: 1.25 },
  empyrean: { head: '#ab9bf8', fletch: '#f1ebff', shaft: '#4a3f62', trail: '#d6d4ff', glow: '#ac9aef', size: 1.25 },
};
for (const [metal, look] of Object.entries(ARROW_LOOK)) {
  look.profile = HEADS[metal];
  look.headBack = Math.min(...look.profile.map(([x]) => x));
}

/** The metal and feather colours belong to the ammunition. */
export function arrowLook(shot) {
  const metal = shot.ammo?.replace(/_arrow$/, '');
  return Object.hasOwn(ARROW_LOOK, metal) ? ARROW_LOOK[metal] : ARROW_LOOK[shot.crossbow ? 'crossbow' : 'default'];
}

function stroke(ctx, colour, width, x, y, toX, toY) {
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(toX, toY);
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke();
}

function traceHead(ctx, points, sx, sy) {
  ctx.beginPath(); ctx.moveTo(0, 0);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0] * sx, points[i][1] * sy);
  ctx.closePath();
}

function paintHead(ctx, look, bolt, detail) {
  const { profile } = look;
  const sx = bolt ? .69 : 1, sy = bolt ? .77 : 1;
  traceHead(ctx, profile, sx, sy);
  ctx.fillStyle = look.head; ctx.fill();
  // The lower facet keeps even the palest metal distinct from the feathers.
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(26,34,56,.29)';
  ctx.fillRect(-11, .2, 11, 5.2);
  if (detail) {
    const shoulder = profile[1];
    stroke(ctx, look.trail, .83, shoulder[0] * sx, shoulder[1] * sy + .85, -1.8, -.35);
    stroke(ctx, 'rgba(255,251,221,.44)', .55, -7.1 * sx, -.15, -1.4, -.15);
  }
  ctx.restore();
  traceHead(ctx, profile, sx, sy);
  ctx.strokeStyle = INK; ctx.lineWidth = .92; ctx.stroke();
}

function paintFletching(ctx, look, tail, bolt, detail) {
  const wide = bolt ? 2.6 : 4.2;
  const reach = bolt ? 5.8 : 9.4;
  ctx.beginPath();
  ctx.moveTo(tail + .8, 0);
  ctx.lineTo(tail + 2.05, -wide);
  if (bolt) ctx.lineTo(tail + 4.1, -wide + .4);
  else {
    ctx.quadraticCurveTo(tail + 4.3, -wide - .45, tail + 5.65, -wide + .65);
    ctx.lineTo(tail + 5.1, -wide + 1.48); // the split ends of the feather
    ctx.lineTo(tail + 6.5, -wide + 1.2);
  }
  ctx.lineTo(tail + reach, 0);
  ctx.quadraticCurveTo(tail + reach - 3, wide, tail + 2, wide * .78);
  ctx.closePath();
  ctx.fillStyle = look.fletch; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = .89; ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(26,34,56,.26)';
  ctx.fillRect(tail, 0, reach + 1, wide);
  ctx.restore();
  stroke(ctx, 'rgba(48,49,65,.66)', .8, tail + 1.65, -.25, tail + reach - 1, -.25);
  if (detail) stroke(ctx, 'rgba(255,255,245,.75)', .6, tail + 2.8, -wide + .65, tail + (bolt ? 4.3 : 6.3), -1.15);
}

function paintBody(ctx, look, bolt, detail) {
  const tail = bolt ? -15 : -23;
  ctx.lineCap = ctx.lineJoin = 'round';
  stroke(ctx, INK, bolt ? 3.55 : 2.9, tail, 0, -2.5, 0);
  stroke(ctx, look.shaft, bolt ? 1.95 : 1.55, tail, 0, -2.5, 0);
  if (detail) stroke(ctx, 'rgba(255,220,164,.66)', .55, tail + 3, -.57, -4, -.57);

  paintFletching(ctx, look, tail, bolt, detail);
  // The nock peeks out from the feather. A bolt seats flat at the breech.
  stroke(ctx, bolt ? '#b0ad97' : '#e0c79e', 1.12, tail + .3, -.18, tail + (bolt ? 1.8 : 1.65), -.18);
  const socket = look.headBack * (bolt ? .69 : 1) - .65;
  stroke(ctx, '#be9c6d', bolt ? 1.3 : 1, socket, -1.05, socket, 1.05);
  if (detail && socket - tail > 8) stroke(ctx, '#e2c69d', .62, socket - 1.05, -.95, socket - 1.05, .95);
  paintHead(ctx, look, bolt, detail);
}

// The painted body is static. Four small rasters per ammo cover the bow/bolt
// pair and the two detail settings without rebuilding paths for every shot.
const stamps = new WeakMap();
const ARROW_BOX = { x: -25, y: -6, w: 27, h: 12 };
const BOLT_BOX = { x: -18, y: -5, w: 20, h: 10 };
const DENSITY = 3;

function cachedBody(ctx, look, bolt, detail, box) {
  let variants = stamps.get(look);
  const index = (bolt ? 2 : 0) + (detail ? 1 : 0);
  if (variants?.[index]) return variants[index];
  const doc = ctx.canvas?.ownerDocument || globalThis.document;
  const img = doc?.createElement?.('canvas');
  if (!img) return null;
  img.width = box.w * DENSITY; img.height = box.h * DENSITY;
  const g = img.getContext?.('2d');
  if (!g) return null;
  g.setTransform(DENSITY, 0, 0, DENSITY, -box.x * DENSITY, -box.y * DENSITY);
  paintBody(g, look, bolt, detail);
  if (!variants) stamps.set(look, variants = []);
  return variants[index] = img;
}

/** Draw at the flight transform, with the point aligned to (0, 0). */
export function drawArrowBody(ctx, look, bolt, detail) {
  const box = bolt ? BOLT_BOX : ARROW_BOX;
  const img = typeof ctx.drawImage === 'function' && cachedBody(ctx, look, bolt, detail, box);
  if (img) ctx.drawImage(img, box.x, box.y, box.w, box.h);
  else paintBody(ctx, look, bolt, detail);
}
