import { drawGripHand, drawPictureTool, drawTheftGlint, sleeveColour } from './heroanim.js';
import { drawEmptyArm, drawSwordsmanBladeArm } from './heroAnimArt.js';
import { censerPose, trackCenserShot } from './censerSwing.js';
import { drawHeldCue, drawHeldItem, equippedOffhand, heldArtId, heldArtPoint, heldMotion, hoseNozzlePoint, professionSupportPoint, releasedItem, supportPoint } from './heldWeapons.js';
import { captureShadowHand, heroCanvasPoint } from './actorlight.js';
import { mascotLimbPaint } from './herolight.js';
import { weaponTypeOf } from '../data/classes.js';
import { ITEMS } from '../data/items.js';
import { itemIconImage } from './icons.js';
import { filteredArt } from './filteredart.js';
import { clamp01 } from './motionkit.js';

const WEARS_ON_HAND = new Set(['claws', 'knuckles', 'monk_gloves']);
const SUPPORT_FOREARM_LENGTH = 12;
const TOOL_RELEASE = {
  flash_camera: [.55, .18], signal_paddle: [.49, .35], laser_pointer: [.85, .13],
  selfie_stick: [.76, .33], laptop: [.54, .4], rescue_net: [.70, .29],
};

function shieldGrip(opts, bx, by) {
  const { anim, gait, mascotRear: rear } = opts;
  const calm = opts.calm || anim?.calm || opts.low;
  const step = Math.sin((gait?.phase || 0) * Math.PI) * (gait?.move || 0);
  const sway = step * (calm ? .35 : gait?.run ? 1.25 : 1);
  const swing = opts.swingK >= 0 ? Math.sin(clamp01(opts.swingK) * Math.PI) : 0;
  const ch = anim?.ch;
  const tuck = anim ? .55 * (ch?.back || 0) + .34 * (ch?.strike || 0)
    + .26 * (ch?.release || 0) + .22 * (ch?.cast || 0) : swing * .45;
  const guard = clamp01(opts.shieldGuard || 0);
  // The shield rides on the far forearm, then lifts and turns toward a hit.
  // The reverse view keeps it outside the back of the body and exposes less of its face.
  return {
    x: bx - (rear ? 7.4 : 4.8) + sway * 1.3 + tuck * 2.3 + guard * (rear ? 1.1 : 3.8),
    y: by + (rear ? 6.9 : 8.1) - sway * .95 - tuck * 1.8 - guard * 8.4,
    angle: (rear ? .24 : -.12) + sway * .14 - tuck * .3 + guard * .16,
    width: rear ? .66 : .94 + guard * .06,
  };
}

function drawShield(ctx, id, { x, y, angle, width }) {
  const image = itemIconImage(id);
  if (!image?.complete || !image.naturalWidth) return;
  const base = ITEMS[id]?.fieldBase || id;
  // Bucklers are compact, while the long kites need more room below the grip.
  const size = base.endsWith('buckler') ? 19 : base.endsWith('kiteshield') ? 26 : base === 'wooden_shield' ? 21 : 23;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(width, 1);
  const tinted = filteredArt(image, image.tint);   // a borrowed sticker's tint, baked once (filteredart.js)
  if (image.tint && !tinted) ctx.filter = image.tint;
  ctx.drawImage(tinted || image, -size * .54, -size * .53, size, size);
  ctx.restore();
}

// The Swordsman's mitten reaches beyond the painted shoulder plate, even
// at rest. Bend the sleeve out from the rim to the moving grip. The same
// local points work in the mirrored and rear views, including mid-swing.
function drawMascotSleeve(ctx, sx, sy, hx, hy, shadow, sleeve = null) {
  const dx = hx - sx, dy = hy - sy, length = Math.hypot(dx, dy);
  if (length < 1) return;
  const ux = dx / length, uy = dy / length;
  const rim = Math.min(3.6, length * .32);
  const bend = Math.min(4.5, length * .3);
  const elbowX = sx + dx * .54 - uy * bend * (sx < 0 ? -1 : 1);
  const elbowY = sy + dy * .54 + (sx < 0 ? Math.abs(ux) : ux) * bend;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx + ux * rim, sy + uy * rim);
  ctx.quadraticCurveTo(elbowX, elbowY, hx, hy);
  ctx.strokeStyle = '#22304a';
  ctx.lineWidth = 6.4;
  ctx.stroke();
  if (!shadow) {
    ctx.strokeStyle = sleeve || '#982337';
    ctx.lineWidth = 4.3;
    ctx.stroke();
    ctx.strokeStyle = sleeve ? 'rgba(255,255,255,.22)' : '#e94638';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // The silver cuff follows the last segment of the arm. Its end sits
    // under the mitten, which is painted over the hilt in closeGrip.
    const t = Math.min(.64, 4.7 / Math.hypot(hx - elbowX, hy - elbowY));
    ctx.beginPath();
    ctx.moveTo(hx + (elbowX - hx) * t, hy + (elbowY - hy) * t);
    ctx.lineTo(hx, hy);
    ctx.strokeStyle = '#22304a';
    ctx.lineWidth = 5.8;
    ctx.stroke();
    ctx.strokeStyle = '#aeb7d2';
    ctx.lineWidth = 3.8;
    ctx.stroke();
  }
  ctx.restore();
}

/** Exact weapons layer onto the body's near and far sleeves. Old class
 *  paintings never appear in either hand while the actual IDs are known. */
export function drawEquippedArms(ctx, opts, sx, sy, bx, by, alpha = 1, keepShield = false, puppet = false) {
  if (alpha <= 0.001) return;
  const main = opts.weaponId, off = equippedOffhand(opts, main);
  const mainType = weaponTypeOf(main);
  const mascot = opts.mascot;
  // Both sleeves stay opaque while the equipment fades at the moving grips.
  const work = opts.anim?.theft || mascot ? Math.min(1, opts.anim?.ch?.mix || 0) : 0;
  const handMotion = (id, hand, channel) => {
    const m = heldMotion(id, opts, hand);
    if (work) m.turn = m.turn * (1 - work) + opts.anim.ch[channel];
    return m;
  };
  const motion = handMotion(main, 'main', 'hand'), { turn, length } = motion;
  const hx = sx + Math.sin(turn) * length, hy = sy + Math.cos(turn) * length;
  const recordCast = (x, y) => {
    if (!opts.professionHand || !opts.anim?.attackSerial || !ctx.getTransform) return;
    heroCanvasPoint(ctx, x, y, opts.professionHand);
    opts.professionHand.serial = opts.anim.attackSerial;
  };
  recordCast(hx, hy);
  let support = !off && !keepShield && supportPoint(main, hx, hy, motion);
  const shield = !off && !support && !keepShield ? opts.shieldId : null;
  if (!off && !shield && !keepShield && !work && motion.support > 0) {
    const free = handMotion(null, 'off', 'off');
    const restX = bx + Math.sin(free.turn) * free.length, restY = by + Math.cos(free.turn) * free.length;
    const [gripX, gripY] = professionSupportPoint(main, hx, hy, motion);
    support = [restX + (gripX - restX) * motion.support, restY + (gripY - restY) * motion.support];
  }
  const swing = opts.anim?.id === 'censer' && mainType === 'censer' ? censerPose(opts.anim.u, opts.calm || opts.anim.calm) : null;
  const sleeveClass = puppet && opts.jobClass === 'sniper' ? 'archer' : opts.jobClass;
  const arm = (part, x, y, px, py, supporting = false) => {
    if (mascot) {
      // The mascot's small mittens are painted over the grips.
      if (part !== 'fist') {
        // Keep the hand attached to the shoulder through the overhead lift
        // and the far hand's cross. Work poses have their own hand tracks.
        if (!work && (off || sleeveClass === 'paladin')) {
          drawMascotSleeve(ctx, x, y, px, py, opts.shadow, sleeveColour(sleeveClass));
        }
        return false;
      }
      ctx.fillStyle = mascotLimbPaint(ctx, px, py, 2.85, opts.shadow);
      ctx.strokeStyle = '#22304a'; ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(px, py, 3.25, 2.85, Math.atan2(py - y, px - x) - Math.PI / 2, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      return true;
    }
    const dx = px - x, dy = py - y, length = Math.hypot(dx, dy);
    // The torso hides the far upper arm when it reaches across the chest.
    // Keep the painted forearm at its usual size and put it next to the grip.
    const visible = supporting ? Math.min(length, SUPPORT_FOREARM_LENGTH) : length;
    const hidden = 1 - visible / (length || 1);
    const startX = x + dx * hidden, startY = y + dy * hidden;
    const painted = !puppet && drawEmptyArm(ctx, sleeveClass, startX, startY, Math.atan2(dx, dy), visible, part === 'fist');
    if (!painted) drawGripHand(ctx, sleeveClass, part, startX, startY, px, py);
    return painted;
  };
  const closeGrip = (shown, id, painted, x, y, px, py) => {
    if (shown ? !WEARS_ON_HAND.has(weaponTypeOf(id)) : !painted) arm('fist', x, y, px, py);
  };
  const heldItem = (id, px, py, m, hand) => {
    // Keep the grip through the release frame, when the held star disappears.
    const grip = opts.shadowHands?.[hand];
    if (grip && opts.anim?.attackSerial && captureShadowHand(ctx, px, py, grip)) grip.serial = opts.anim.attackSerial;
    if (work >= .999 || releasedItem(id, opts, hand)) return false;
    const prev = ctx.globalAlpha;
    ctx.globalAlpha = prev * (1 - work);
    const offhand = hand === 'off';
    const type = weaponTypeOf(id);
    const facing = mascot && type === 'clipboard' ? (opts.mascotFace < 0 ? -1 : 1) : m.facing;
    const shown = drawHeldItem(ctx, id, px, py, m.angle,
      { off: offhand, facing, finish: opts.finish, anim: opts.anim, motion: m, rodTip: opts.rodTip });
    if (shown) {
      drawHeldCue(ctx, id, px, py, m);
      if (!offhand && opts.professionHand) {
        const anchor = TOOL_RELEASE[type];
        if (anchor) recordCast(...heldArtPoint(id, px, py, m.angle, ...anchor));
        else if (type === 'parking_coupon_book') recordCast(...professionSupportPoint(id, px, py, m));
        else if (type === 'rescue_hose') recordCast(...hoseNozzlePoint(id, px, py, m.angle));
      }
    }
    ctx.globalAlpha = prev;
    return shown;
  };
  ctx.save();
  ctx.globalAlpha *= alpha;
  const bracing = support && !work;
  const paintedSupport = bracing && arm('arm', bx, by, support[0], support[1], true);
  if (shield) {
    const grip = shieldGrip(opts, bx, by);
    let px = grip.x, py = grip.y;
    if (work) {
      // Work clips still need the off hand free. Tuck the shield against
      // the hip while the hand follows the tool, then reverse on recovery.
      const m = handMotion(null, 'off', 'off');
      px = px * (1 - work) + (bx + Math.sin(m.turn) * m.length) * work;
      py = py * (1 - work) + (by + Math.cos(m.turn) * m.length) * work;
      grip.x += (bx - 3 - grip.x) * work;
      grip.y += (by + 13 - grip.y) * work;
      grip.width += (.62 - grip.width) * work;
      grip.angle += .22 * work;
    }
    const painted = arm('arm', bx, by, px, py);
    closeGrip(false, null, painted, bx, by, px, py);
    drawShield(ctx, shield, grip);
  } else if (!bracing && (!keepShield || off)) {
    const m = handMotion(off, 'off', 'off');
    let px = bx + Math.sin(m.turn) * m.length, py = by + Math.cos(m.turn) * m.length;
    if (support) {
      px = support[0] * (1 - work) + px * work;
      py = support[1] * (1 - work) + py * work;
    }
    // The Tailor and Teacher hold the spool or book steady in the main hand
    // while the other hand flicks the needle or marking pen out.
    if (!off && (!mascot || mainType === 'thread_spool' || mainType === 'workbook')) recordCast(px, py);
    const painted = arm('arm', bx, by, px, py, !!support || !!off && px > bx);
    const shown = heldItem(off, px, py, m, 'off');
    closeGrip(shown, off, painted, bx, by, px, py);
  }
  if (mascot && sleeveClass === 'swordsman' && (mainType === 'sword' || mainType === 'parang')) {
    drawMascotSleeve(ctx, sx, sy, hx, hy, opts.shadow);
  }
  const swordArm = !mascot && sleeveClass === 'swordsman' && drawSwordsmanBladeArm(ctx, main, sx, sy, turn, length, motion.raised);
  const paintedMain = swordArm || arm('arm', sx, sy, hx, hy);
  const shown = swing ? swingHeldCenser(ctx, main, hx, hy, opts, swing)
    : heldItem(main, hx, hy, motion, 'main');
  if (work && mascot) drawPictureTool(ctx, opts.anim, { x: hx, y: hy });
  if (swordArm && shown) drawSwordsmanBladeArm(ctx, main, sx, sy, turn, length, motion.raised, false, true);
  else closeGrip(shown, main, paintedMain, sx, sy, hx, hy);
  if (bracing && (shown || !paintedSupport)) arm('fist', bx, by, support[0], support[1], true);
  if (work && !mascot) drawTheftGlint(ctx, opts.anim, hx, hy);
  ctx.restore();
}

function swingHeldCenser(ctx, id, hx, hy, opts, pose) {
  const extension = (pose.reach - 1) * 6;
  const x = hx + Math.sin(pose.chain) * extension, y = hy + Math.cos(pose.chain) * extension;
  if (extension > 0.15) {
    // The particular censer has its own short chain in the sticker. A few
    // extra links pay out past the hand as that chain swings forward.
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(x, y);
    ctx.strokeStyle = '#22304a'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = '#e8bd76'; ctx.lineWidth = 1.15; ctx.setLineDash([1.7, 0.65]); ctx.stroke();
    ctx.restore();
  }
  const angle = -pose.chain, shown = drawHeldItem(ctx, id, x, y, angle, { finish: opts.finish, anim: opts.anim });
  if (shown && opts.entity) {
    const [u, v] = heldArtId(id) === 'aworthy_censer' ? [.43, .57] : [.48, .67];
    const [fireX, fireY] = heldArtPoint(id, x, y, angle, u, v);
    trackCenserShot(ctx, opts.anim.u, opts.time, fireX, fireY, opts.anim.attackSerial);
  }
  return shown;
}
