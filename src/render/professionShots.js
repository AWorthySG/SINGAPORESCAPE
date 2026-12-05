// The chosen spell colours a Tailor's thread or the ruling on a Tuition
// Teacher's worksheet. The marking pen keeps its red enamel.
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
  if (shot.kind === 'marking_pen' && shot.target?.alive) {
    const at = shot.target.renderCenter();
    shot.ex = at.x; shot.ey = at.y - 8;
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
  } else if (shot.kind === 'marking_pen') {
    if (contact) drawCross(ctx, calm ? 1 : clamp01(progress * 3.4));
    else {
      ctx.rotate(Math.atan2(dy, dx));
      drawMarkingPen(ctx, shot);
    }
  } else {
    const marked = shot.ability === 'full_marks' || contact;
    const size = (shot.ability === 'full_marks' ? 9 : 7) + (contact && !calm ? progress * 2 : 0);
    if (!contact && !calm) ctx.rotate(Math.sin(t * 8) * 0.35);
    drawWorksheet(ctx, shot, size, marked);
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

function drawMarkingPen(ctx, shot) {
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = INK;
  ctx.fillStyle = shot.crit ? '#ed4c51' : '#ce2638';
  ctx.beginPath();
  ctx.moveTo(-11, -1.85); ctx.lineTo(7, -1.85); ctx.lineTo(10.5, -0.85);
  ctx.lineTo(10.5, 0.85); ctx.lineTo(7, 1.85); ctx.lineTo(-11, 1.85);
  ctx.quadraticCurveTo(-13, 0, -11, -1.85);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d6dce4';
  ctx.beginPath(); ctx.moveTo(10, -0.9); ctx.lineTo(14, 0); ctx.lineTo(10, 0.9);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ffb3ae'; ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-10.5, -1.45); ctx.lineTo(-10.5, -2.7); ctx.lineTo(-4.2, -2.7);
  ctx.moveTo(-3.9, -0.8); ctx.lineTo(6.5, -0.8); ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.moveTo(-7.5, -1.55); ctx.lineTo(-7.5, 1.55); ctx.stroke();
}

function drawCross(ctx, t) {
  const first = Math.max(0.22, clamp01(t * 2));
  const second = clamp01(t * 2 - 1);
  ctx.strokeStyle = PAPER; ctx.lineWidth = 3.8;
  ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(-5 + 10 * first, -5 + 10 * first);
  if (second > 0) { ctx.moveTo(5, -5); ctx.lineTo(5 - 10 * second, -5 + 10 * second); }
  ctx.stroke();
  ctx.strokeStyle = '#cf2439'; ctx.lineWidth = 2.2; ctx.stroke();
}

function drawWorksheet(ctx, shot, size, marked) {
  const halfHeight = size * 0.8;
  const fold = size * 0.42;
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-size, -halfHeight); ctx.lineTo(size - fold, -halfHeight);
  ctx.lineTo(size, -halfHeight + fold); ctx.lineTo(size, halfHeight);
  ctx.lineTo(-size, halfHeight); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(size - fold, -halfHeight); ctx.lineTo(size - fold, -halfHeight + fold);
  ctx.lineTo(size, -halfHeight + fold); ctx.stroke();
  ctx.strokeStyle = shot.color || '#7298b3';
  ctx.beginPath();
  ctx.moveTo(-size * 0.73, -halfHeight * 0.48); ctx.lineTo(size * 0.18, -halfHeight * 0.48);
  ctx.moveTo(-size * 0.73, 0); ctx.lineTo(size * 0.65, 0);
  ctx.moveTo(-size * 0.73, halfHeight * 0.48); ctx.lineTo(size * 0.27, halfHeight * 0.48);
  ctx.stroke();
  if (marked) drawMark(ctx, size * 0.75);
}

function drawMark(ctx, size) {
  ctx.strokeStyle = PAPER; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-size * 0.65, 0); ctx.lineTo(-size * 0.13, size * 0.5);
  ctx.lineTo(size * 0.76, -size * 0.61); ctx.stroke();
  ctx.strokeStyle = MARK; ctx.lineWidth = 1.7; ctx.stroke();
}
