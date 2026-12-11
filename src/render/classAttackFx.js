// Class techniques are painted in the same upright layer as the actors. Keep
// each mark to two strokes and a few small accents so crowds stay inexpensive.
const INK = '#21314d';
const TAU = Math.PI * 2;

function diamond(ctx, x, y, w, h) {
  ctx.moveTo(x, y - h);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x - w, y);
  ctx.closePath();
}

function oval(ctx, x, y, w, h, from = 0, to = TAU) {
  ctx.moveTo(x + w * Math.cos(from), y + h * Math.sin(from));
  ctx.ellipse(x, y, w, h, 0, from, to);
}

function blade(ctx, spread, extra) {
  ctx.moveTo(-23, 12 * spread);
  ctx.quadraticCurveTo(4, 6, 22, -16 * spread);
  ctx.quadraticCurveTo(19, 0, 2, 10 * spread);
  ctx.closePath();
  if (extra) {
    ctx.moveTo(-16, 17 * spread);
    ctx.quadraticCurveTo(0, 17 * spread, 12, 9);
  }
}

function burst(ctx, spread, extra) {
  ctx.moveTo(-19, -2);
  ctx.lineTo(-8, -7);
  ctx.lineTo(-10, -17 * spread);
  ctx.lineTo(2, -10);
  ctx.lineTo(12, -19 * spread);
  ctx.lineTo(11, -7);
  ctx.lineTo(23, -3);
  ctx.lineTo(12, 3);
  ctx.lineTo(16, 12 * spread);
  ctx.lineTo(2, 8);
  ctx.lineTo(-8, 15 * spread);
  ctx.lineTo(-8, 5);
  ctx.closePath();
  if (extra) diamond(ctx, 1, 0, 4, 5);
}

function bolt(ctx, spread, extra) {
  ctx.moveTo(-24, 7 * spread);
  ctx.lineTo(-9, -6 * spread);
  ctx.lineTo(-3, 2 * spread);
  ctx.lineTo(9, -6 * spread);
  ctx.lineTo(6, 4 * spread);
  ctx.lineTo(24, -3 * spread);
  if (extra) {
    ctx.moveTo(-11, 9 * spread);
    ctx.lineTo(-6, 13 * spread);
    ctx.lineTo(4, 9 * spread);
  }
}

function pulse(ctx, spread, extra) {
  diamond(ctx, 0, 0, 10, 12 * spread);
  ctx.moveTo(-23, 0);
  ctx.lineTo(-17, 0);
  ctx.moveTo(17, 0);
  ctx.lineTo(23, 0);
  if (extra) {
    ctx.moveTo(0, -21 * spread);
    ctx.lineTo(0, -18 * spread);
    ctx.moveTo(0, 18 * spread);
    ctx.lineTo(0, 21 * spread);
  }
}

function petal(ctx, spread, extra) {
  ctx.moveTo(-21, 8);
  ctx.quadraticCurveTo(-13, -10 * spread, -2, -4);
  ctx.quadraticCurveTo(-9, 7, -21, 8);
  ctx.moveTo(-2, 1);
  ctx.quadraticCurveTo(3, -16 * spread, 16, -16 * spread);
  ctx.quadraticCurveTo(16, -4, -2, 1);
  ctx.moveTo(2, 6);
  ctx.quadraticCurveTo(13, -1, 22, 6);
  ctx.quadraticCurveTo(13, 17 * spread, 2, 6);
  if (extra) diamond(ctx, -4, 12 * spread, 2, 3);
}

function ring(ctx, spread, extra) {
  oval(ctx, 0, 0, 22, 15 * spread, -2.7, -0.35);
  oval(ctx, 0, 0, 22, 15 * spread, 0.45, 2.7);
  if (extra) oval(ctx, 0, 0, 15, 10 * spread, 0.2, 2.6);
}

function ribbon(ctx, spread, extra) {
  ctx.moveTo(-24, 8 * spread);
  ctx.bezierCurveTo(-12, 12 * spread, -6, -16 * spread, 6, -9 * spread);
  ctx.bezierCurveTo(22, 0, 5, 15 * spread, 24, 5 * spread);
  if (extra) {
    ctx.moveTo(-18, 16 * spread);
    ctx.quadraticCurveTo(-9, 15 * spread, -5, 6 * spread);
  }
}

function storm(ctx, spread, extra) {
  oval(ctx, 0, 0, 21, 14 * spread, -2.85, -0.25);
  ctx.moveTo(12, 2);
  ctx.bezierCurveTo(8, 13 * spread, -12, 14 * spread, -13, 3);
  ctx.quadraticCurveTo(-13, -6 * spread, -3, -5);
  if (extra) {
    ctx.moveTo(18, 12 * spread);
    ctx.lineTo(22, 7 * spread);
    ctx.lineTo(17, 7 * spread);
    ctx.lineTo(22, 1);
  }
}

function seal(ctx, spread, extra) {
  oval(ctx, 0, 0, 19, 17 * spread);
  diamond(ctx, 0, 0, 10, 10 * spread);
  if (extra) {
    ctx.moveTo(-23, 0);
    ctx.lineTo(-19, 0);
    ctx.moveTo(19, 0);
    ctx.lineTo(23, 0);
    ctx.moveTo(0, -21 * spread);
    ctx.lineTo(0, -17 * spread);
  }
}

function wave(ctx, spread, extra) {
  ctx.moveTo(-21, 7 * spread);
  ctx.bezierCurveTo(-10, 7 * spread, -13, -13 * spread, 5, -12 * spread);
  ctx.quadraticCurveTo(18, -11 * spread, 19, -1);
  ctx.quadraticCurveTo(9, -8 * spread, 7, 1);
  ctx.quadraticCurveTo(7, 9 * spread, 22, 7 * spread);
  if (extra) {
    ctx.moveTo(-15, 13 * spread);
    ctx.quadraticCurveTo(-9, 12 * spread, -3, 7 * spread);
  }
}

const MOTIFS = { blade, burst, bolt, pulse, petal, ring, ribbon, storm, seal, wave };

function drawAccents(ctx, stage, phase, t, bright, detail, alternate) {
  const expand = 4 + 11 * t;
  const count = detail ? 3 : 1;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const angle = phase + i * 2.15;
    const radius = (i === 1 ? 16 : 22) + expand;
    const x = Math.cos(angle) * radius, y = Math.sin(angle) * radius * 0.76;
    const size = (i === 1 ? 1.6 : 2.4) * (1 - t * 0.5);
    diamond(ctx, x, y, size, size * 1.4);
  }
  if (detail && stage === 'support') oval(ctx, 0, 0, 2.8, 2.8);
  if (detail && stage === 'hit' && alternate) diamond(ctx, -3, -1, 1.8, 2.6);
  ctx.fillStyle = bright;
  ctx.fill();
}

/** Draw a class effect of normalized age around an upright world anchor. */
export function drawClassAttack(ctx, effect, x, y, age, trim = false, calm = false) {
  if (age >= 1) return;
  const t = Math.max(0, age || 0);
  const detail = !trim && !calm;
  const stage = effect.stage;
  const cast = stage === 'cast', support = stage === 'support';
  const alternate = effect.variant === 'alternate', utility = effect.variant === 'utility';
  const size = Math.min(1.6, Math.max(0.55, effect.size || 1));
  const color = effect.color || '#9ecde8';
  const bright = effect.bright || '#fff3dc';
  const hue = Number.isFinite(effect.hue) ? effect.hue : 0;
  const phase = hue * Math.PI / 180 + (alternate ? 0.65 : utility ? -0.7 : -0.25);
  const aimed = !support && Number.isFinite(effect.angle) ? effect.angle : 0;
  const ease = 1 - (1 - t) * (1 - t);
  const zoom = size * (cast ? 0.76 : support ? 0.88 : 1);
  const scale = zoom * (detail ? (cast ? 1.1 - t * 0.26 : 0.8 + ease * 0.36) : 0.94);
  const spread = (cast ? 0.77 : 1) * (utility ? 1.12 : 1) + 0.10 * Math.sin(phase);
  const fade = 1 - Math.max(0, (t - 0.28) / 0.72);
  const motif = Object.hasOwn(MOTIFS, effect.motif) ? MOTIFS[effect.motif] : pulse;

  ctx.save();
  ctx.globalAlpha *= fade * (cast ? 0.84 : 0.97);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.translate(x, y);
  // The direction remains legible for the entire cast. A hit opens away from
  // the blow while a support effect lifts a little around its own caster.
  ctx.rotate(aimed + (detail && !support ? (alternate ? -1 : 1) * (0.19 - t * 0.34) : 0));
  if (detail) ctx.translate(cast ? 4 + ease * 9 : support ? 0 : ease * 5, support ? -ease * 9 : 0);
  ctx.scale(scale, (alternate && !support ? -1 : 1) * scale);

  ctx.beginPath();
  if (stage === 'hit' && effect.area) oval(ctx, 0, 10, 26 + ease * (detail ? 8 : 0), 9);
  if (stage === 'hit' && effect.ultimate) {
    diamond(ctx, -27, -10, 2.2, 4.3);
    diamond(ctx, 27, -12, 2.2, 4.3);
  }
  motif(ctx, spread, detail);
  ctx.strokeStyle = INK;
  ctx.lineWidth = detail ? 5.4 : 4.7;
  ctx.stroke();
  ctx.strokeStyle = cast ? bright : color;
  ctx.lineWidth = detail ? 2.7 : 2.4;
  ctx.stroke();
  drawAccents(ctx, stage, phase, detail ? ease : 0, cast ? color : bright, detail, alternate);
  ctx.restore();
}
