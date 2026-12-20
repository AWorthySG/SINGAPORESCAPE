// The chosen spell colours a Tailor's thread or the ruling on a Tuition
// Teacher's worksheet. The marking pen keeps its red enamel.
import { clamp01, easeOut, easeOutBack, seg, smooth } from './motionkit.js';
import { drawRodHook, fxGlow, fxRing } from './fxdepth.js';
import { shotFlightProgress, shotLift } from './airdepth.js';

const INK = '#22304a';
const PAPER = '#fff0cf';
const MARK = '#b52836';
const WATER = '#89dce9';

/** Track the tether, net and pen before the renderer chooses their projected row. */
export function trackProfessionShotTarget(shot) {
  const target = shot.target;
  if (!target?.alive || (shot.kind !== 'rod_hook' && shot.kind !== 'marking_pen' && shot.kind !== 'rescue_mesh')) return;
  if (shot.kind === 'rod_hook' && !(target.hp > 0)) return;
  const at = target.renderCenter();
  shot.ex = at.x; shot.ey = at.y - 8;
}

export function drawProfessionShot(ctx, shot, ox, oy, { rodTip, hand, calm = false, accents = true, targetTracked = false }) {
  const age = shot.maxLife - shot.life;
  const flight = shot.maxLife - (shot.contact || 0);
  const t = shotFlightProgress(shot);
  if (!targetTracked) trackProfessionShotTarget(shot);
  if (shot.kind === 'rod_hook') {
    // Keep the line taut through contact, then let it fade with the ripple.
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
  if (accents && !calm && !contact && (shot.skillFlight ?? !!shot.ability)) {
    drawToolWake(ctx, shot, t, dx, dy);
  }
  // (A Financial Advisor's pitch fades on its own clock: its landing plays out first.)
  if (contact && !(shot.kind === 'pitch_slip' && PITCHES[shot.el])) ctx.globalAlpha *= 1 - smooth(progress);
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
    drawWaterJet(ctx, shot, t, progress, contact, Math.hypot(dx, dy), calm, accents);
  } else if (shot.kind === 'treatment_pack') {
    if (contact) fxRing(ctx, 0, 0, 3 + progress * 9, 3 + progress * 9, shot.color || '#b6eedf', 2, 1);
    else {
      ctx.translate(0, -shotLift(shot, t));
      if (!calm) ctx.rotate(Math.atan2(dy, dx) + t * Math.PI);
      drawTreatmentPack(ctx, shot);
    }
  } else if (shot.kind === 'flower_petals') {
    ctx.translate(0, -shotLift(shot, t));
    drawFlowerCast(ctx, shot, t, progress, contact, calm, accents);
  } else if (shot.kind === 'rescue_mesh') {
    ctx.translate(0, -shotLift(shot, t));
    ctx.rotate(contact || calm ? 0 : Math.atan2(dy, dx) + t * 0.8);
    drawRescueMesh(ctx, shot, t, progress, contact, calm, accents);
  } else if (shot.kind === 'ring_flash') {
    drawRingFlash(ctx, shot, t, progress, contact, calm);
  } else if (shot.kind === 'camera_flash') {
    drawCameraFlash(ctx, dx, dy, t, progress, contact, calm, accents);
  } else if (shot.kind === 'platform_signal') {
    ctx.rotate(Math.atan2(dy, dx));
    drawPlatformSignal(ctx, shot, progress, contact, calm, accents);
  } else if (shot.kind === 'parking_coupon') {
    if (!contact) {
      ctx.translate(0, -shotLift(shot, t));
      if (!calm) ctx.rotate(Math.atan2(dy, Math.abs(dx)) * 0.3 + Math.sin(t * 6) * 0.42);
    }
    drawParkingCoupon(ctx, shot, progress, contact, calm, accents);
  } else if (shot.kind === 'pitch_slip' && PITCHES[shot.el]) {
    PITCHES[shot.el](ctx, shot, { t, age, progress, contact, dx, dy, bx: shot.castX - ox - x, by: shot.castY - oy - y,
      k: shot.ability === 'past_performance' ? 1.3 : shot.ability ? 1.15 : 1, calm, accents,
      fade: contact ? 1 - smooth(seg(progress, 0.55, 1)) : 1 });
  } else if (shot.kind === 'pitch_slip') {
    if (contact) fxRing(ctx, 0, 0, 3 + progress * 10, 2 + progress * 6, shot.color || '#efbf4a', 1.6, 1);
    else {
      ctx.translate(0, -shotLift(shot, t));
      if (!calm) ctx.rotate(Math.sin(t * 9) * 0.3);
      drawPitchSlip(ctx, shot);
    }
  } else if (shot.kind === 'laser_dot') {
    if (contact) fxRing(ctx, 0, 0, 2 + progress * 8, 2 + progress * 5, shot.ability ? PAPER : '#ff4a4a', 1.6, 1);
    else if (shot.ability) {
      ctx.translate(0, -shotLift(shot, t));
      if (!calm) ctx.rotate(Math.sin(t * 7) * 0.3);
      drawMemo(ctx, shot);
    } else drawLaserDot(ctx, shot.castX - ox - x, shot.castY - oy - y, shot, t, calm);
  } else if (shot.kind === 'pitch_deck') {
    if (contact) fxRing(ctx, 0, 0, 3 + progress * 11, 2 + progress * 7, shot.color || '#9fd3ff', 1.6, 1);
    else {
      ctx.translate(0, -shotLift(shot, t));
      if (!calm) ctx.rotate(Math.atan2(dy, dx) * 0.25 + Math.sin(t * 7) * 0.25);
      drawPitchDeck(ctx, shot);
    }
  } else {
    const marked = shot.ability === 'full_marks' || contact;
    const size = (shot.ability === 'full_marks' ? 9 : 7) + (contact && !calm ? progress * 2 : 0);
    ctx.translate(0, -shotLift(shot, t));
    if (!contact && !calm) ctx.rotate(Math.sin(t * 8) * 0.35);
    drawWorksheet(ctx, shot, size, marked);
  }
  ctx.restore();
}

// The glints sit behind the actual prop. Follow the captured hand's arc
// so a high toss and a throw straight up the screen both read correctly.
function drawToolWake(ctx, shot, t, dx, dy) {
  const kind = shot.kind;
  if (kind === 'pitch_slip' || kind === 'sewing_needle' || kind === 'marking_pen') return;
  const distance = Math.hypot(dx, dy);
  if (distance < 1) return;
  const intensity = Math.min(1, t * distance / 15, (1 - t) * 7);
  const light = kind === 'camera_flash' || kind === 'ring_flash' || kind === 'platform_signal';
  const colour = shot.color || '#ffefbc';
  fxGlow(ctx, 0, -shotLift(shot, t), 16, 13, colour, intensity * (light ? .84 : .48));
  ctx.save();
  ctx.globalAlpha *= intensity * .86;
  for (let i = 0; i < 2; ++i) {
    const lag = (12 + 10 * i) / distance;
    if (lag > t) break;
    const side = (i ? -7 : 6) / distance;
    const x = -dx * lag - dy * side, y = -dy * lag + dx * side - shotLift(shot, t - lag);
    const r = 2.2 - .8 * i;
    if (kind === 'treatment_pack') {
      ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y);
      ctx.moveTo(x, y - r); ctx.lineTo(x, y + r);
      ctx.strokeStyle = '#cdfff0'; ctx.lineWidth = 1.5; ctx.stroke();
    } else if (kind === 'flower_petals') {
      ctx.beginPath(); petal(ctx, x, y, r * 1.5, i ? -.4 : .3);
      ctx.fillStyle = i ? colour : '#ffe0eb'; ctx.fill();
    } else if (kind === 'water_jet' || kind === 'rescue_mesh') {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = WATER; ctx.fill(); ctx.strokeStyle = '#f1ffff'; ctx.lineWidth = .8; ctx.stroke();
    } else if (light) twinkle(ctx, x, y, 1.4 * r);
    else {
      ctx.fillStyle = i ? colour : PAPER;
      ctx.fillRect(x - r, y - r * .6, 2 * r, r * 1.2);
    }
  }
  ctx.restore();
}

function drawWaterJet(ctx, shot, t, progress, contact, distance, calm, accents) {
  const wide = shot.ability === 'deluge' || shot.ability === 'sweep_the_line';
  if (contact) {
    const spread = calm ? 0.55 : easeOut(progress);
    const size = (wide ? 7 : 4) + spread * (wide ? 12 : 6);
    fxRing(ctx, 0, 0, size, size * 0.55, '#9eeaff', 1.8, 1);
    if (accents && !calm) {
      ctx.beginPath();
      ctx.moveTo(0, -1); ctx.quadraticCurveTo(size * 0.38, -size * 0.58, size * 0.8, -size * 0.45);
      ctx.moveTo(0, 1); ctx.quadraticCurveTo(size * 0.45, size * 0.45, size, size * 0.48);
      ctx.strokeStyle = '#e6fbff'; ctx.lineWidth = 1.2 * (1 - progress); ctx.stroke();
    }
    return;
  }
  const tail = Math.max(1, Math.min(t * distance, wide ? 42 : 27));
  const height = wide ? 4.5 : 2.4;
  const ripple = calm ? 0 : Math.sin(t * 16) * height * 0.35;
  ctx.fillStyle = shot.color || '#8bdcff';
  ctx.strokeStyle = '#347994'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-tail, 0);
  ctx.quadraticCurveTo(-tail * 0.35, -height + ripple, 0, -height);
  ctx.quadraticCurveTo(5, -height, 5, 0);
  ctx.quadraticCurveTo(5, height, 0, height);
  ctx.quadraticCurveTo(-tail * 0.45, height + ripple, -tail, 0);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#e6fbff'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-tail * 0.65, 0); ctx.quadraticCurveTo(-tail * 0.2, ripple - height * 0.45, 2, -height * 0.45);
  if (accents && wide) {
    ctx.moveTo(-tail * 0.78, 1); ctx.quadraticCurveTo(-tail * 0.14, ripple + height * 0.6, 1, height * 0.65);
  }
  ctx.stroke();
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

function petal(ctx, x, y, size, bend) {
  ctx.moveTo(x - size, y);
  ctx.quadraticCurveTo(x - size * 0.5, y - size * 1.25, x + size * 0.85, y + bend * size);
  ctx.quadraticCurveTo(x + size * 0.25, y + size * 0.94, x - size, y);
  ctx.closePath();
}

function drawFlowerCast(ctx, shot, t, progress, contact, calm, accents) {
  const burst = shot.ability === 'full_display' || shot.ability === 'bouquet_burst';
  const colour = shot.color || '#eda8c3';
  const size = burst ? 6 : 4.6;
  const open = contact ? 1.4 + (calm ? 0.6 : easeOut(progress)) : 0.78;
  const drift = calm ? 0 : Math.sin(t * Math.PI) * 2;
  if (contact) fxRing(ctx, 0, 2, size * open * 1.45, size * open * 0.85, colour, 1.5, 0.85, false);
  ctx.beginPath();
  petal(ctx, size * open, -size * 0.45, size, -0.45);
  petal(ctx, -size * open, -size * 0.55 - drift, size * 0.82, 0.2);
  petal(ctx, -size * 0.1, size * open * 0.68 + drift, size * 0.84, 0.54);
  ctx.fillStyle = colour; ctx.strokeStyle = INK; ctx.lineWidth = 1.15;
  ctx.fill(); ctx.stroke();
  if (accents && !calm) {
    ctx.beginPath();
    petal(ctx, size * open * 0.68, -size * open * 0.82, size * 0.42, -0.14);
    petal(ctx, -size * open * 1.1, size * open * 0.52, size * 0.38, 0.27);
    ctx.fillStyle = '#fff0f7'; ctx.fill();
  }
}

function drawRescueMesh(ctx, shot, t, progress, contact, calm, accents) {
  const wide = shot.ability === 'rescue_sweep';
  const opening = calm || contact ? 1 : 0.42 + 0.58 * easeOut(t);
  const radius = (wide ? 17 : 12) * opening;
  const height = radius * (contact ? (calm ? 0.48 : 0.73 - 0.34 * easeOut(progress)) : 0.56);
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, 0, radius, height, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#c7f1d94d'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = wide ? '#e2ffe9' : shot.color || '#a4ded0'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.clip();
  ctx.strokeStyle = '#e5fff1'; ctx.lineWidth = 0.9;
  ctx.beginPath();
  const span = accents && !calm ? 2 : 1;
  for (let i = -span; i <= span; i++) {
    const offset = i * 0.44;
    const x = offset * radius;
    ctx.moveTo(x - height, -height); ctx.quadraticCurveTo(x + height * 0.46, 0, x + height, height);
    ctx.moveTo(x + height, -height); ctx.quadraticCurveTo(x - height * 0.46, 0, x - height, height);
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

// The camera frame stays upright while a short lens flare travels into it.
function drawCameraFlash(ctx, dx, dy, t, progress, contact, calm, accents) {
  const radius = contact ? 8 + (calm ? 2 : 8 * easeOut(progress)) : 6;
  const pale = '#e5faff';
  if (contact) {
    ctx.fillStyle = '#a8d9ff58';
    ctx.beginPath(); ctx.rect(-radius, -radius * 0.7, radius * 2, radius * 1.4); ctx.fill();
  } else if (!calm && accents) {
    const distance = Math.hypot(dx, dy) || 1;
    const tail = Math.min(17, t * distance) / distance;
    ctx.strokeStyle = '#9fd9ff85'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-dx * tail, -dy * tail); ctx.lineTo(0, 0); ctx.stroke();
  }
  const x = radius, y = radius * 0.73, end = radius * 0.5;
  ctx.beginPath();
  ctx.moveTo(-x + end, -y); ctx.lineTo(-x, -y); ctx.lineTo(-x, -y + end);
  ctx.moveTo(x - end, -y); ctx.lineTo(x, -y); ctx.lineTo(x, -y + end);
  ctx.moveTo(-x + end, y); ctx.lineTo(-x, y); ctx.lineTo(-x, y - end);
  ctx.moveTo(x - end, y); ctx.lineTo(x, y); ctx.lineTo(x, y - end);
  ctx.strokeStyle = '#334a76'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = pale; ctx.lineWidth = 1.2; ctx.stroke();
  const gleam = contact ? (calm ? 4 : 7 - 4 * progress) : 3.5;
  twinkle(ctx, 0, 0, gleam);
  if (contact && accents && !calm) twinkle(ctx, radius * 0.77, -radius * 0.72, 2.3 * (1 - progress));
}

// A green paddle makes a directional sweep, then fans open at the hit.
function drawPlatformSignal(ctx, shot, progress, contact, calm, accents) {
  const size = (shot.ability ? 5.5 : 4.5) + (contact ? (calm ? 3 : 10 * easeOut(progress)) : 0);
  const tail = contact ? size * 0.9 : 9;
  ctx.fillStyle = contact ? '#75efb696' : '#75efb6';
  ctx.strokeStyle = '#245a53'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-tail, -size);
  ctx.quadraticCurveTo(size * 1.65, -size * 0.8, size * 1.25, 0);
  ctx.quadraticCurveTo(size * 1.65, size * 0.8, -tail, size);
  ctx.quadraticCurveTo(size * 0.38, 0, -tail, -size);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#d8ffe9'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(size * 0.12, -size * 0.55);
  ctx.quadraticCurveTo(size * 1.2, 0, size * 0.12, size * 0.55); ctx.stroke();
  if (accents && !calm && contact) {
    ctx.beginPath(); ctx.moveTo(-tail, -size * 0.58);
    ctx.quadraticCurveTo(size * 0.14, 0, -tail, size * 0.58); ctx.stroke();
  }
}

// The little numbered coupon has holes cut out of its paper silhouette.
function drawParkingCoupon(ctx, shot, progress, contact, calm, accents) {
  const size = shot.ability ? 9 : 8;
  if (contact) {
    if (!calm && accents) fxRing(ctx, 0, 2, 8 + progress * 9, 5 + progress * 6, '#ffc49d', 1.5, 0.8, false);
    if (!calm) ctx.translate(0, -3 * easeOut(progress));
  }
  ctx.fillStyle = '#ffd4aa'; ctx.strokeStyle = '#6f4444'; ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-size + 1, -5); ctx.lineTo(size - 1, -5); ctx.lineTo(size, -4);
  ctx.lineTo(size, -1.5); ctx.quadraticCurveTo(size - 3.5, 0, size, 1.5);
  ctx.lineTo(size, 4); ctx.lineTo(size - 1, 5); ctx.lineTo(-size + 1, 5); ctx.lineTo(-size, 4);
  ctx.lineTo(-size, 1.5); ctx.quadraticCurveTo(-size + 3.5, 0, -size, -1.5);
  ctx.lineTo(-size, -4); ctx.closePath();
  ctx.moveTo(-3.1, -1.8); ctx.arc(-4, -1.8, 0.9, 0, TAU);
  ctx.moveTo(0.9, -1.8); ctx.arc(0, -1.8, 0.9, 0, TAU);
  ctx.moveTo(4.9, -1.8); ctx.arc(4, -1.8, 0.9, 0, TAU);
  ctx.fill('evenodd'); ctx.stroke();
  ctx.fillStyle = contact ? '#a84746' : '#cf7561';
  ctx.fillRect(-4, 1, 8, 1.3); ctx.fillRect(-2.5, 3, 5, 0.85);
  if (shot.crit && accents && !calm && contact) twinkle(ctx, size * 0.75, -4, 2.8 * (1 - progress));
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

// Each of the Financial Advisor's four pitches has a look of its own, so a
// glance says which one is out and what it does to the foe:
// - Cold Call: a phone handset flies out on a curly cord and rings at the foe.
// - Quick Chart: a chart board lands in front of the foe, its bars grow, and
//   the foe nods off ("zzz": the pitch's extra chance to miss).
// - Fine Print: a contract unrolls from the hand, wraps the foe in its terms
//   and leaves an asterisk (the pitch's armour pierce).
// - Dividend: a tossed coin sprouts two leaves and pays a little coin back to
//   the hero (the pitch's heal).
// `k` scales a pitch up for the Advisor's skills (most for Past Performance).
// `fade` dims the landing over its last part. Calm play keeps the shapes and
// drops the spins and shakes; low graphics drops the extra twinkles.
const TAU = Math.PI * 2;
const FINE_PRINT = '#8d97a3';   // the contract's tiny grey text, whatever the pitch's colour
const PITCHES = { coldcall: drawColdCall, chart: drawQuickChart, fineprint: drawFinePrint, dividend: drawDividend };

function drawColdCall(ctx, shot, { t, age, progress, contact, dx, dy, bx, by, k, calm, accents, fade }) {
  const colour = shot.color || '#6fa3d8';
  const loops = Math.max(4, Math.min(11, Math.round(Math.hypot(dx, dy) / 8)));
  const alpha = ctx.globalAlpha;
  if (!contact) {
    const lift = shotLift(shot, t);
    drawCord(ctx, bx, by, 0, -lift, loops, colour);
    ctx.translate(0, -lift);
    if (!calm) ctx.rotate(Math.sin(age * 0.05) * 0.3);   // it rings all the way there
    drawHandset(ctx, k, colour);
    if (accents && !calm && Math.floor(age / 70) % 2) ringMarks(ctx, 9 * k, 1);
    return;
  }
  // It connects: the cord drops away and the handset rings hard at the foe.
  ctx.globalAlpha = alpha * (1 - smooth(seg(progress, 0, 0.4)));
  drawCord(ctx, bx, by, 0, -1, loops, colour);
  ctx.globalAlpha = alpha * fade;
  ringMarks(ctx, (8 + progress * 8) * k, 1 - progress * 0.5);
  if (!calm) ctx.rotate(Math.sin(progress * 48) * 0.45 * (1 - progress));
  drawHandset(ctx, k * (1 + 0.15 * easeOut(seg(progress, 0, 0.2))), colour);
  if (shot.crit && accents) twinkle(ctx, 8 * k, -7 * k, 3 * (1 - progress));
}

// A curly phone cord from the hand to the handset. The coil count is set by
// the whole throw, so the cord starts bunched in the hand and stretches out.
function drawCord(ctx, ax, ay, ex, ey, loops, colour) {
  const len = Math.hypot(ex - ax, ey - ay);
  if (len < 2) return;
  const ux = (ex - ax) / len, uy = (ey - ay) / len, amp = 2.1;
  const n = loops * 8;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const f = i / n, w = f * loops * TAU;
    const taper = Math.min(1, f * 6, (1 - f) * 6);   // the coil eases into the hand and the handset
    const along = len * f + Math.cos(w) * amp * 0.7 * taper, side = Math.sin(w) * amp * taper;
    const x = ax + ux * along - uy * side, y = ay + uy * along + ux * side;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 2.1; ctx.stroke();
  ctx.strokeStyle = colour; ctx.lineWidth = 1; ctx.stroke();
}

// An old-fashioned handset: an arched handle between an earpiece and a mouthpiece.
function drawHandset(ctx, k, colour) {
  ctx.save();
  ctx.scale(k, k);
  ctx.beginPath(); ctx.moveTo(-6, 1); ctx.quadraticCurveTo(0, -4.5, 6, 1);
  ctx.strokeStyle = INK; ctx.lineWidth = 5.4; ctx.stroke();
  ctx.strokeStyle = colour; ctx.lineWidth = 3.2; ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(side * 6.4, 2.3, 3.5, 2.4, side * 0.35, 0, TAU);
    ctx.fillStyle = colour; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-3.4, -1.3); ctx.quadraticCurveTo(0, -3.3, 3.4, -1.3);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.restore();
}

// The little "ring ring" brackets either side of something ringing.
function ringMarks(ctx, r, alpha) {
  const a = ctx.globalAlpha;
  ctx.globalAlpha = a * alpha;
  ctx.beginPath();
  for (const side of [0, Math.PI]) {
    for (const rr of [r, r + 3.4]) { ctx.moveTo(Math.cos(side - 0.5) * rr, Math.sin(side - 0.5) * rr); ctx.arc(0, 0, rr, side - 0.5, side + 0.5); }
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 2.3; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.globalAlpha = a;
}

function drawQuickChart(ctx, shot, { t, age, progress, contact, k, calm, accents, fade }) {
  const colour = shot.color || '#efbf4a';
  if (!contact) {
    // A blank chart board on its way (the bars come with the pitch).
    ctx.translate(0, -shotLift(shot, t));
    if (!calm) ctx.rotate(Math.sin(age * 0.03) * 0.3);
    drawChartBoard(ctx, 13 * k, 10 * k, colour, 0, 0);
    return;
  }
  ctx.globalAlpha *= fade;
  // The board pops up in front of the foe, the bars grow one by one, the line
  // goes up and to the right, and the foe drifts off.
  ctx.save();
  ctx.translate(-9 * k, 5);   // held up beside the foe, so its face shows as it nods off
  const pop = calm ? 1 : easeOutBack(seg(progress, 0, 0.22));
  ctx.scale(pop, pop);
  drawChartBoard(ctx, 16 * k, 12 * k, colour, calm ? 1 : progress, calm ? 1 : seg(progress, 0.45, 0.72));
  ctx.restore();
  for (let i = 0; i < 3; i++) {
    const p = seg(progress, 0.3 + i * 0.13, 1);
    if (p <= 0) continue;
    const drift = calm ? 0 : p;
    drawZ(ctx, 5 + i * 4 + drift * 3, -12 - i * 4.5 - drift * 5, (1.5 + i * 0.55) * k);
  }
  if (shot.crit && accents) twinkle(ctx, -11 * k, -8 * k, 3 * (1 - progress));
}

// The chart board on its little easel: a header in the pitch's colour, three
// bars (`grow` 0..1 brings them up in turn) and a rising line (`line` 0..1 draws it).
function drawChartBoard(ctx, w, h, colour, grow, line) {
  ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-w * 0.28, h * 0.45); ctx.lineTo(-w * 0.4, h * 0.95);
  ctx.moveTo(w * 0.28, h * 0.45); ctx.lineTo(w * 0.4, h * 0.95);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.fill(); ctx.stroke();
  ctx.fillStyle = colour; ctx.fillRect(-w / 2 + 0.8, -h / 2 + 0.8, w - 1.6, h * 0.2);
  const base = h / 2 - 1.6, top = -h / 2 + h * 0.3, bw = w * 0.2;
  ctx.strokeStyle = '#9aa3b2'; ctx.lineWidth = 0.7;
  ctx.beginPath(); ctx.moveTo(-w / 2 + 1.6, base); ctx.lineTo(w / 2 - 1.6, base); ctx.stroke();
  const tops = [];
  for (let i = 0; i < 3; i++) {
    const g = smooth(seg(grow, 0.08 + i * 0.12, 0.3 + i * 0.12));
    const bh = (base - top) * [0.4, 0.66, 1][i] * g, x = -w * 0.35 + i * w * 0.26;
    tops.push([x + bw / 2, base - bh]);
    if (bh < 0.3) continue;
    ctx.fillStyle = i === 2 ? colour : '#c3cfdc';
    ctx.fillRect(x, base - bh, bw, bh);
  }
  if (line <= 0) return;
  // Up and to the right: it always is, on a quick chart.
  const pts = [[-w / 2 + 1.6, base - 1], ...tops.map(([x, y]) => [x, y - 1.4]), [w / 2 - 1.4, top - 1]];
  const upto = line * (pts.length - 1);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && i - 1 < upto; i++) {
    const f = Math.min(1, upto - (i - 1));
    ctx.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f);
  }
  ctx.strokeStyle = '#2a9d5c'; ctx.lineWidth = 1.4; ctx.stroke();
}

// A "z" of the bored foe's nap.
function drawZ(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.lineTo(x + s, y + s);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.1; ctx.stroke();
}

function drawFinePrint(ctx, shot, { t, age, progress, contact, dx, dy, bx, by, k, calm, accents, fade }) {
  const alpha = ctx.globalAlpha;
  if (!contact) {
    // The contract unrolls behind its roll all the way from the hand.
    drawContract(ctx, bx, by, 0, 0, 6 * k, calm ? 0 : age * 0.02);
    ctx.rotate(Math.atan2(dy, dx));
    const d = (5.6 - 2.2 * t) * k;   // the roll thins as it unrolls
    ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(0, 0, d / 2, 4.6 * k, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, d / 4, 1.4 * k, 0, 0, TAU); ctx.stroke();
    return;
  }
  // The contract snaps away from the hand and wraps round the foe in its
  // terms, then the asterisk pops up: there's always an asterisk.
  ctx.globalAlpha = alpha * (1 - smooth(seg(progress, 0, 0.3)));
  if (ctx.globalAlpha > 0.02) drawContract(ctx, bx, by, 0, 0, 6 * k, 0);
  ctx.globalAlpha = alpha * fade;
  const wrap = calm ? 1 : smooth(seg(progress, 0, 0.4));
  const rx = 12 * k, ry = 4.4 * k;
  ctx.beginPath(); ctx.ellipse(0, 7, rx, ry, 0, Math.PI * 0.5, Math.PI * 0.5 + TAU * wrap);
  ctx.strokeStyle = INK; ctx.lineWidth = 5.2; ctx.stroke();
  ctx.strokeStyle = PAPER; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.setLineDash?.([1.6, 1.2]);
  ctx.strokeStyle = FINE_PRINT; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.setLineDash?.([]);
  const pop = calm ? 1 : easeOutBack(seg(progress, 0.25, 0.5));
  if (pop > 0) drawAsterisk(ctx, 10 * k, -13 * k, 4.2 * k * pop);
  if (shot.crit && accents) twinkle(ctx, -10 * k, -9 * k, 3 * (1 - progress));
}

// A long strip of cream paper with rows of tiny grey "text", from the hand
// (ax, ay) to the roll (ex, ey). `phase` sets it rippling as it flies.
function drawContract(ctx, ax, ay, ex, ey, width, phase) {
  const len = Math.hypot(ex - ax, ey - ay);
  if (len < 3) return;
  const ux = (ex - ax) / len, uy = (ey - ay) / len, n = Math.max(4, Math.round(len / 6));
  const at = (f, off) => {
    const wave = phase ? Math.sin(f * 7 - phase) * 1.4 * Math.min(1, f * 4) : 0;
    const side = off + wave;
    return [ax + ux * len * f - uy * side, ay + uy * len * f + ux * side];
  };
  ctx.beginPath();
  for (let i = 0; i <= n; i++) { const [x, y] = at(i / n, -width / 2); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  for (let i = n; i >= 0; i--) { const [x, y] = at(i / n, width / 2); ctx.lineTo(x, y); }
  ctx.closePath();
  ctx.fillStyle = PAPER; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.stroke();
  // The fine print itself: two rows of short dashes.
  const dashes = Math.floor(len / 3.4);
  ctx.beginPath();
  for (const off of [-width * 0.2, width * 0.2]) {
    for (let i = 1; i < dashes; i++) {
      const [x0, y0] = at(i / dashes, off), [x1, y1] = at((i + 0.55) / dashes, off);
      ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
    }
  }
  ctx.strokeStyle = FINE_PRINT; ctx.lineWidth = 0.8; ctx.stroke();
}

function drawAsterisk(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI / 3 + Math.PI / 2;
    ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.lineTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
  }
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.8; ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
}

function drawDividend(ctx, shot, { t, age, progress, contact, bx, by, k, calm, accents, fade }) {
  const r = 5.4 * k;
  if (!contact) {
    // Tossed: a high arc, flipping as it goes.
    ctx.translate(0, -shotLift(shot, t));
    drawCoin(ctx, r, calm ? 1 : Math.cos(age * 0.035));
    if (accents && !calm) twinkle(ctx, -7, -4 + Math.sin(age * 0.04) * 2, 1.8);
    return;
  }
  const alpha = ctx.globalAlpha;
  // The payout: a little coin flies back to the hero.
  const home = smooth(seg(progress, 0.28, 1));
  if (home > 0 && home < 1) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - seg(home, 0.8, 1));
    ctx.translate(bx * home, by * home - 14 * Math.sin(home * Math.PI));
    drawCoin(ctx, 3.2, calm ? 1 : Math.cos(progress * 22));
    ctx.restore();
  }
  // The coin pops up, faces front and sprouts two leaves.
  ctx.globalAlpha = alpha * fade;
  ctx.translate(0, -4 * easeOut(seg(progress, 0, 0.3)));
  drawCoin(ctx, r * 1.12, 1);
  const g = calm ? 1 : easeOutBack(seg(progress, 0.08, 0.42));
  if (g > 0) drawSprout(ctx, -r * 1.12, g * k);
  if (shot.crit && accents) twinkle(ctx, 8 * k, -6 * k, 3 * (1 - progress));
}

// A plain gold coin seen at a turn of `face` (1 front on, 0 edge on).
function drawCoin(ctx, r, face) {
  const w = Math.max(1, r * Math.abs(face));
  ctx.fillStyle = '#f5c542'; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.ellipse(0, 0, w, r, 0, 0, TAU); ctx.fill(); ctx.stroke();
  if (Math.abs(face) < 0.35) return;
  ctx.strokeStyle = '#c98f1b'; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.ellipse(0, 0, w * 0.66, r * 0.66, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(0, 0, w * 0.82, r * 0.82, 0, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
}

// Two green leaves on a short stem, growing from the top of the coin.
function drawSprout(ctx, y, s) {
  ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(0, y - 4.5 * s); ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(side * 2.6 * s, y - 4.6 * s, 2.7 * s, 1.5 * s, side * -0.55, 0, TAU);
    ctx.fillStyle = '#4cb86f'; ctx.fill(); ctx.stroke();
  }
}

// A small four-point twinkle (a crit, or a coin's glint).
function twinkle(ctx, x, y, s) {
  if (!(s > 0.2)) return;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.3, y - s * 0.3); ctx.lineTo(x + s, y); ctx.lineTo(x + s * 0.3, y + s * 0.3);
  ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.3, y + s * 0.3); ctx.lineTo(x - s, y); ctx.lineTo(x - s * 0.3, y - s * 0.3);
  ctx.closePath(); ctx.fill();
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
