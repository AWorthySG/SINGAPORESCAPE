// The small silhouettes do the work at any zoom. The chosen spell still
// colours a Tailor's thread or the edge of a Tuition Teacher's paper.
import { clamp01, smooth } from './motionkit.js';
import { drawRodHook, fxRing } from './fxdepth.js';

const INK = '#22304a';
const PAPER = '#fff0cf';
const MARK = '#b52836';
const WATER = '#89dce9';

export function drawProfessionShot(ctx, shot, ox, oy, { rodTip, hand, calm = false, accents = true }) {
  const age = shot.maxLife - shot.life;
  const flight = shot.maxLife - (shot.contact || 0);
  const t = clamp01(age / flight);
  if (shot.kind === 'rod_hook') {
    // Keep the line taut through contact, then let it fade with the ripple.
    if (shot.target?.alive && shot.target.hp > 0) {
      const at = shot.target.renderCenter();
      shot.ex = at.x; shot.ey = at.y - 8;
    }
    const hook = shot.contact ? 0.85 * t + 0.15 * clamp01((age - flight) / shot.contact) : t;
    drawRodHook(ctx, shot, t, ox, oy, rodTip, calm, hook);
    if (shot.contact && age >= flight) drawRodSplash(ctx, shot, ox, oy, (age - flight) / shot.contact, calm, accents);
    return;
  }

  if (shot.castX == null) {
    const tip = shot.fromCaster && (hand?.serial === (shot._launchSerial || shot.attackSerial)) ? hand : null;
    const transform = tip && ctx.getTransform?.();
    shot.castX = transform?.a ? (tip.x - transform.e) / transform.a + ox : shot.x;
    shot.castY = transform?.d ? (tip.y - transform.f) / transform.d + oy : shot.y;
  }
  const dx = shot.ex - shot.castX, dy = shot.ey - shot.castY;
  const x = shot.castX + dx * t - ox, y = shot.castY + dy * t - oy;
  const contact = shot.contact && age >= flight;
  const progress = contact ? clamp01((age - flight) / shot.contact) : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (contact) ctx.globalAlpha *= 1 - smooth(progress);
  if (shot.kind === 'sewing_needle') {
    if (contact) drawStitches(ctx, shot, progress, calm);
    else {
      ctx.rotate(Math.atan2(dy, dx));
      drawNeedle(ctx, shot, t, calm, accents);
    }
  } else if (contact) {
    const marks = shot.ability === 'full_marks';
    drawPage(ctx, shot, (marks ? 9 : 6) + (calm ? 0 : progress * 2), true);
  } else {
    ctx.rotate(Math.atan2(dy, dx));
    drawPage(ctx, shot, 6, !calm && (t < 0.16 || t > 0.88), false);
  }
  ctx.restore();
}

function drawRodSplash(ctx, shot, ox, oy, t, calm, accents) {
  const heavy = shot.ability === 'prize_catch';
  const reel = shot.ability === 'reel_in';
  const r = (heavy ? 10 : 4.5) + (calm ? 2 : t * (heavy ? 20 : reel ? 11 : 7));
  const x = shot.ex - ox, y = shot.ey - oy + 5;
  fxRing(ctx, x, y, r, r * 0.48, WATER, 1.5, (1 - t) * 0.78, false);
  if (heavy && accents && !calm) fxRing(ctx, x, y, r * 0.66, r * 0.32, '#e7fbff', 1, (1 - t) * 0.61, false);
}

function drawNeedle(ctx, shot, t, calm, accents) {
  const thread = shot.color || '#b45d9e';
  const tail = shot.ability === 'running_stitch' ? 23 : 17;
  const wave = calm ? 0 : Math.sin(t * 13) * 3;
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-tail, wave); ctx.quadraticCurveTo(-11, 7 - wave, -5, 0); ctx.stroke();
  ctx.strokeStyle = thread; ctx.lineWidth = accents ? 1.5 : 1; ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(7.5, 0); ctx.stroke();
  ctx.strokeStyle = shot.crit ? '#ffd66e' : '#e3edf1'; ctx.lineWidth = 1.45; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-5, 0, 1.5, 1, 0, 0, Math.PI * 2); ctx.stroke();
}

function drawStitches(ctx, shot, progress, calm) {
  const seam = shot.ability === 'unpick_seam' || shot.ability === 'seam_ripper';
  const count = shot.ability === 'running_stitch' || seam ? 2 : 1;
  const gap = seam && !calm ? progress * 5 : 0;
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * (8 + gap);
    ctx.moveTo(x - 3, -3); ctx.lineTo(x + 3, 3); ctx.moveTo(x + 3, -3); ctx.lineTo(x - 3, 3);
  }
  ctx.stroke();
  ctx.strokeStyle = shot.color || '#b45d9e'; ctx.lineWidth = 1.2; ctx.stroke();
}

function drawPage(ctx, shot, size, open, marked = true) {
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = INK; ctx.lineWidth = 1.35;
  ctx.beginPath();
  if (open) {
    ctx.moveTo(-size, -size * 0.65); ctx.lineTo(size * 0.63, -size * 0.65);
    ctx.lineTo(size, -size * 0.29); ctx.lineTo(size, size * 0.65); ctx.lineTo(-size, size * 0.65);
  } else {
    ctx.moveTo(size * 1.45, 0); ctx.lineTo(-size * 1.15, -size * 0.62);
    ctx.lineTo(-size * 0.54, 0); ctx.lineTo(-size * 1.15, size * 0.62);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = shot.color || '#7298b3'; ctx.lineWidth = 0.9;
  ctx.beginPath();
  if (open) {
    ctx.moveTo(-size * 0.71, -size * 0.27); ctx.lineTo(size * 0.42, -size * 0.27);
    ctx.moveTo(-size * 0.71, 0); ctx.lineTo(size * 0.28, 0);
    ctx.moveTo(-size * 0.71, size * 0.27); ctx.lineTo(size * 0.29, size * 0.27);
  } else { ctx.moveTo(-size * 0.53, 0); ctx.lineTo(size * 1.24, 0); }
  ctx.stroke();
  if (marked) {
    ctx.strokeStyle = MARK; ctx.lineWidth = shot.ability === 'full_marks' ? 2.5 : 1.6;
    ctx.beginPath(); ctx.moveTo(-size * 0.32, size * 0.11); ctx.lineTo(0, size * 0.36);
    ctx.lineTo(size * 0.61, -size * 0.39); ctx.stroke();
  }
}
