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
  if ((shot.kind === 'marking_pen' || shot.kind === 'rescue_mesh') && shot.target?.alive) {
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
  } else if (shot.kind === 'water_jet') {
    ctx.rotate(Math.atan2(dy, dx));
    drawWaterJet(ctx, shot, t, progress, contact, Math.hypot(dx, dy), calm);
  } else if (shot.kind === 'treatment_pack') {
    if (contact) fxRing(ctx, 0, 0, 3 + progress * 9, 3 + progress * 9, shot.color || '#b6eedf', 2, 1);
    else {
      ctx.translate(0, -7 * Math.sin(t * Math.PI));
      if (!calm) ctx.rotate(Math.atan2(dy, dx) + t * Math.PI);
      drawTreatmentPack(ctx, shot);
    }
  } else if (shot.kind === 'flower_petals') {
    ctx.rotate(calm ? 0 : t * 0.7);
    drawFlowerCast(ctx, shot, progress, contact);
  } else if (shot.kind === 'rescue_mesh') {
    const lift = 9 * Math.sin(t * Math.PI);
    ctx.translate(0, -lift);
    ctx.rotate(contact || calm ? 0 : Math.atan2(dy, dx) + t * 0.8);
    drawRescueMesh(ctx, shot, t, progress, contact);
  } else if (shot.kind === 'ring_flash') {
    drawRingFlash(ctx, shot, t, progress, contact, calm);
  } else if (shot.kind === 'pitch_slip') {
    if (contact) fxRing(ctx, 0, 0, 3 + progress * 10, 2 + progress * 6, shot.color || '#efbf4a', 1.6, 1);
    else {
      ctx.translate(0, -6 * Math.sin(t * Math.PI));
      if (!calm) ctx.rotate(Math.sin(t * 9) * 0.3);
      drawPitchSlip(ctx, shot);
    }
  } else if (shot.kind === 'laser_dot') {
    if (contact) fxRing(ctx, 0, 0, 2 + progress * 8, 2 + progress * 5, shot.ability ? PAPER : '#ff4a4a', 1.6, 1);
    else if (shot.ability) {
      ctx.translate(0, -6 * Math.sin(t * Math.PI));
      if (!calm) ctx.rotate(Math.sin(t * 7) * 0.3);
      drawMemo(ctx, shot);
    } else drawLaserDot(ctx, shot.castX - ox - x, shot.castY - oy - y, shot, t, calm);
  } else if (shot.kind === 'pitch_deck') {
    if (contact) fxRing(ctx, 0, 0, 3 + progress * 11, 2 + progress * 7, shot.color || '#9fd3ff', 1.6, 1);
    else {
      ctx.translate(0, -5 * Math.sin(t * Math.PI));
      if (!calm) ctx.rotate(Math.atan2(dy, dx) * 0.25 + Math.sin(t * 7) * 0.25);
      drawPitchDeck(ctx, shot);
    }
  } else {
    const marked = shot.ability === 'full_marks' || contact;
    const size = (shot.ability === 'full_marks' ? 9 : 7) + (contact && !calm ? progress * 2 : 0);
    if (!contact && !calm) ctx.rotate(Math.sin(t * 8) * 0.35);
    drawWorksheet(ctx, shot, size, marked);
  }
  ctx.restore();
}

function drawWaterJet(ctx, shot, t, progress, contact, distance, calm) {
  const wide = shot.ability === 'deluge' || shot.ability === 'sweep_the_line';
  if (contact) {
    const size = (wide ? 7 : 4) + progress * (wide ? 12 : 6);
    fxRing(ctx, 0, 0, size, size * 0.55, '#9eeaff', 1.8, 1);
    return;
  }
  const tail = Math.max(1, Math.min(t * distance, wide ? 42 : 27));
  const height = wide ? 4.5 : 2.4;
  const ripple = calm ? 0 : Math.sin(t * 16) * height * 0.35;
  ctx.fillStyle = '#8bdcff';
  ctx.strokeStyle = '#347994'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-tail, 0);
  ctx.quadraticCurveTo(-tail * 0.35, -height + ripple, 0, -height);
  ctx.quadraticCurveTo(5, -height, 5, 0);
  ctx.quadraticCurveTo(5, height, 0, height);
  ctx.quadraticCurveTo(-tail * 0.45, height + ripple, -tail, 0);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#e6fbff'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-tail * 0.65, 0); ctx.quadraticCurveTo(-tail * 0.2, ripple - height * 0.45, 2, -height * 0.45); ctx.stroke();
}

const spellProps = new Map();
function drawSpellProp(ctx, element, size) {
  if (typeof Image === 'undefined' || !element) return false;
  if (!spellProps.has(element)) {
    const art = new Image();
    art.src = `assets/icons/spell-${element}_strike.webp`;
    spellProps.set(element, art);
  }
  const art = spellProps.get(element);
  if (!art.complete || !art.naturalWidth) return false;
  ctx.drawImage(art, -size / 2, -size / 2, size, size);
  return true;
}

function drawFlowerCast(ctx, shot, progress, contact) {
  const burst = shot.ability === 'full_display' || shot.ability === 'bouquet_burst';
  const size = (burst ? 24 : 18) + (contact ? progress * 9 : 0);
  if (contact) fxRing(ctx, 0, 2, size * 0.62, size * 0.42, shot.color || '#eda8c3', 1.3, 0.85);
  if (drawSpellProp(ctx, shot.el, size)) return;
  for (let i = 0; i < 5; i++) {
    ctx.rotate(Math.PI * 0.4);
    ctx.fillStyle = shot.color || '#eda8c3';
    ctx.beginPath();
    ctx.ellipse(0, size * 0.18, size * 0.11, size * 0.19, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRescueMesh(ctx, shot, t, progress, contact) {
  const wide = shot.ability === 'rescue_sweep';
  const radius = (wide ? 16 : 11) * (0.52 + 0.48 * t);
  const height = radius * (contact ? 0.62 - 0.18 * progress : 0.55);
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, 0, radius, height, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#c7f1d937'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = wide ? '#eac784' : '#a4ded0'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.clip();
  ctx.strokeStyle = '#e5fff1'; ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (const offset of [-0.9, -0.45, 0, 0.45, 0.9]) {
    const x = offset * radius;
    ctx.moveTo(x - height, -height); ctx.lineTo(x + height, height);
    ctx.moveTo(x + height, -height); ctx.lineTo(x - height, height);
  }
  ctx.stroke();
  ctx.restore();
}

// The Social Influencer's ring-light flash: a bright ring with a star at its
// heart, bigger when it goes viral, and a soft white pop on contact.
function drawRingFlash(ctx, shot, t, progress, contact, calm) {
  const big = shot.ability === 'going_viral' || shot.ability === 'like_comment_subscribe';
  const r = (big ? 7 : 5) + (contact ? progress * (big ? 14 : 9) : 0);
  if (contact) {
    fxRing(ctx, 0, 0, r, r * 0.8, '#fff6c4', 2, 1);
    if (!calm) fxRing(ctx, 0, 0, r * 0.55, r * 0.45, '#ffd2ea', 1.2, 1);
    return;
  }
  ctx.fillStyle = '#fffbe6aa';
  ctx.beginPath(); ctx.arc(0, 0, r + 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 1.4; ctx.stroke();
  // A four-point sparkle that twinkles as it flies.
  const s = (big ? 4.5 : 3.4) * (calm ? 1 : 0.8 + 0.2 * Math.sin(t * 20));
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, -s); ctx.lineTo(s * 0.3, -s * 0.3); ctx.lineTo(s, 0); ctx.lineTo(s * 0.3, s * 0.3);
  ctx.lineTo(0, s); ctx.lineTo(-s * 0.3, s * 0.3); ctx.lineTo(-s, 0); ctx.lineTo(-s * 0.3, -s * 0.3);
  ctx.closePath(); ctx.fill();
}

// The Financial Advisor's pitch: the spell's painted medallion when it has
// loaded, else a little brochure with a rising chart on it.
function drawPitchSlip(ctx, shot) {
  if (drawSpellProp(ctx, shot.el, shot.ability === 'past_performance' ? 22 : 17)) return;
  const w = shot.ability === 'past_performance' ? 15 : 12, h = w * 0.75;
  ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = shot.color || '#3faa68'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-w / 2 + 2, h / 2 - 2); ctx.lineTo(-1, 0); ctx.lineTo(1, 1.5); ctx.lineTo(w / 2 - 2, -h / 2 + 2); ctx.stroke();
}

// The Middle Manager's pointer: a faint red beam back to the hand and a bright
// dot at its end that wobbles a little (nobody holds one still).
function drawLaserDot(ctx, bx, by, shot, t, calm) {
  const w = calm ? 0 : Math.sin(t * 23) * 1.2, wy = -w * 0.5;
  ctx.strokeStyle = 'rgba(255,70,70,0.45)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(w, wy); ctx.stroke();
  const alpha = ctx.globalAlpha;
  ctx.fillStyle = shot.color || '#ff5a5a';
  ctx.globalAlpha = alpha * 0.4;
  ctx.beginPath(); ctx.arc(w, wy, 5.2, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ff2b2b';
  ctx.beginPath(); ctx.arc(w, wy, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe0e0';
  ctx.beginPath(); ctx.arc(w - 0.7, wy - 0.7, 0.9, 0, Math.PI * 2); ctx.fill();
}

// The action-item skills throw a memo instead: a note with a few lines on it
// (in the action item's colour) and a red tick in the corner.
function drawMemo(ctx, shot) {
  const w = shot.ability === 'reply_all' || shot.ability === 'synergy' ? 15 : 12, h = w * 0.78;
  ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = shot.color || '#5b8fd6'; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const ly = -h / 2 + 2.6 + i * (h - 4) / 3;
    ctx.beginPath(); ctx.moveTo(-w / 2 + 4.6, ly); ctx.lineTo(w / 2 - 2, ly); ctx.stroke();
  }
  ctx.strokeStyle = MARK; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-w / 2 + 1.4, -h / 2 + 2.6); ctx.lineTo(-w / 2 + 2.4, -h / 2 + 3.7); ctx.lineTo(-w / 2 + 3.9, -h / 2 + 1.3); ctx.stroke();
}

// The Startup Founder's pitch-deck slide: a little white slide with a title
// bar and a line that goes up and to the right (it always does), bigger for
// Hockey-Stick Growth and Series A.
function drawPitchDeck(ctx, shot) {
  const big = shot.ability === 'hockey_stick_growth' || shot.ability === 'series_a';
  const w = big ? 17 : 13, h = w * 0.66;
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.fill(); ctx.stroke();
  ctx.fillStyle = shot.color || '#9fd3ff';
  ctx.fillRect(-w / 2 + 1, -h / 2 + 1, w - 2, h * 0.24);
  ctx.strokeStyle = '#2a9d5c'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  if (shot.ability === 'hockey_stick_growth') {
    // Flat for ages, then straight up.
    ctx.moveTo(-w / 2 + 2, h / 2 - 2); ctx.lineTo(w * 0.18, h / 2 - 2.5); ctx.lineTo(w / 2 - 2, -h / 2 + h * 0.32);
  } else {
    ctx.moveTo(-w / 2 + 2, h / 2 - 2); ctx.lineTo(-1, 1); ctx.lineTo(1, 2); ctx.lineTo(w / 2 - 2, -h / 2 + h * 0.34);
  }
  ctx.stroke();
}

function drawTreatmentPack(ctx, shot) {
  if (drawSpellProp(ctx, shot.el, shot.ability === 'rapid_response' ? 22 : 17)) return;
  const folded = shot.el === 'coldpack' || shot.el === 'compress';
  const width = shot.ability === 'rapid_response' ? 17 : 13;
  ctx.fillStyle = folded ? (shot.el === 'coldpack' ? '#81c7f8' : '#fff2d2') : '#f6f5dd';
  ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-width / 2 + 3, -4);
  ctx.lineTo(width / 2 - 3, -4);
  ctx.quadraticCurveTo(width / 2, -4, width / 2, 0);
  ctx.quadraticCurveTo(width / 2, 4, width / 2 - 3, 4);
  ctx.lineTo(-width / 2 + 3, 4);
  ctx.quadraticCurveTo(-width / 2, 4, -width / 2, 0);
  ctx.quadraticCurveTo(-width / 2, -4, -width / 2 + 3, -4);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = folded ? '#edfaff' : shot.color || '#91d6c3';
  ctx.fillRect(-1.7, -3.1, 3.4, 6.2);
  ctx.strokeStyle = folded ? '#f7fff8' : '#a49983'; ctx.lineWidth = 0.7;
  ctx.beginPath(); ctx.ellipse(-width / 2 + 2.6, 0, 1.5, 2.8, 0, 0, Math.PI * 2); ctx.stroke();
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
