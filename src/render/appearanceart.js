import { drawGripHand, drawPictureTool, drawTheftGlint, heroDevicePoint, sleeveColour } from './heroanim.js';
import { drawEmptyArm, drawSwordsmanBladeArm } from './heroAnimArt.js';
import { censerPose, trackCenserShot } from './censerSwing.js';
import { drawHeldCue, drawHeldItem, equippedOffhand, heldArtId, heldArtPoint, heldImpactPoint, heldMotion, heldReleasePoint, hoseNozzlePoint, professionSupportPoint, releasedItem, supportPoint } from './heldWeapons.js';
import { captureShadowHand, heroCanvasPoint } from './actorlight.js';
import { mascotLimbPaint } from './herolight.js';
import { weaponTypeOf } from '../data/classes.js';
import { drawWeaponInlay } from './weaponGrowth.js';
import { classAccent } from '../data/classColours.js';
import { PROFESSION_BY_ID } from '../data/professions.js';
import { ITEMS } from '../data/items.js';
import { itemIconImage } from './icons.js';
import { filteredArt } from './filteredart.js';
import { clamp01, smooth } from './motionkit.js';

const WEARS_ON_HAND = new Set(['claws', 'knuckles', 'monk_gloves']);
const SUPPORT_FOREARM_LENGTH = 12;
const TOOL_RELEASE = {
  flash_camera: [.55, .18], signal_paddle: [.49, .35], laser_pointer: [.85, .13],
  selfie_stick: [.76, .33], laptop: [.54, .4], rescue_net: [.70, .29],
  calculator: [.50, .26], flower_basket: [.50, .47], first_aid_kit: [.58, .58],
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
  const guard = clamp01(Math.max(opts.shieldGuard || 0, ch?.raiseOff || 0));
  const advance = (ch?.extendOff || 0) * (rear ? .45 : .85);
  const turn = Math.max(-.38, Math.min(.38, ch?.wristOff || 0));
  // The shield rides on the far forearm, then lifts and turns toward a hit.
  // The reverse view keeps it outside the back of the body and exposes less of its face.
  return {
    x: bx - (rear ? 7.4 : 4.8) + sway * 1.3 + tuck * 2.3 + guard * (rear ? 1.1 : 3.8) + advance,
    y: by + (rear ? 6.9 : 8.1) - sway * .95 - tuck * 1.8 - guard * 8.4,
    angle: (rear ? .24 : -.12) + sway * .14 - tuck * .3 + guard * .16 + turn,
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

// Fade the joint in and out with the pose. Walking, work and the quiet
// presentation retain the original soft, single-curve sleeves.
function elbowWeight({ anim, calm, low }) {
  if (!anim?.ch || calm || low || anim.calm || anim.low || anim.ch.mix) return 0;
  if (anim.kind === 'combat') return smooth(Math.min(anim.u, 1 - anim.u) * 7);
  if (anim.kind !== 'pose') return 0;
  const { raiseMain, raiseOff, bowLift } = anim.ch;
  return smooth(2 * Math.max(Math.abs(raiseMain || 0), Math.abs(raiseOff || 0), bowLift || 0));
}

// These bodies have no painted arms. Keep both ends of each sleeve in the
// body's local coordinates, so the grip survives a flip or a turn away.
function drawMascotSleeve(ctx, sx, sy, hx, hy, shadow, sleeve, supporting, quiet, joint) {
  const far = sx < 0;
  if (far && supporting) {
    // On long reaches the torso hides the upper arm. Let the forearm
    // emerge lower down, under the near hand, without stretching across
    // the whole face or moving the contact point on the item.
    const tucked = Math.min(-sx * 1.8, Math.max(0, hx - sx - 15));
    sx += tucked;
    sy += tucked * .24;
  }
  const dx = hx - sx, dy = hy - sy, length = Math.hypot(dx, dy);
  if (length < 1) return;
  const ux = dx / length, uy = dy / length;
  const rim = Math.min(2.7, length * .3);
  const bend = Math.min(far && supporting ? 6 : 4.5, length * .34);
  let elbowX = sx + dx * .54 - uy * bend * (far ? -1 : 1);
  let elbowY = sy + dy * .54 + Math.abs(ux) * bend;
  let startX = sx + ux * rim, startY = sy + uy * rim;
  if (joint) {
    // Two equal segments form a triangle with the fixed shoulder and
    // mitten. Foreshorten tight folds and ease into a straight arm at
    // full extension, where the triangle's height would change abruptly.
    const reach = 18;
    const height = .5 * Math.sqrt(Math.max(0, reach * reach - length * length));
    const fold = Math.min(5.5, length * .7, height * .82) * smooth((reach - length) / 4);
    // Roll the far elbow under the wrist as it crosses the chest.
    const side = far ? 2 * smooth((dx - 1) / 10) - 1 : 1;
    elbowX += joint * (sx + dx * .5 - uy * fold * side - elbowX);
    elbowY += joint * (sy + dy * .5 + Math.abs(ux) * fold - elbowY);
    const inset = Math.min(.45, rim / Math.hypot(elbowX - sx, elbowY - sy));
    startX += joint * (sx + (elbowX - sx) * inset - startX);
    startY += joint * (sy + (elbowY - sy) * inset - startY);
  }
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  if (joint) {
    // Retain a short rounded seam between the upper sleeve and forearm.
    const straight = joint * .84;
    ctx.lineTo(startX + (elbowX - startX) * straight, startY + (elbowY - startY) * straight);
    ctx.quadraticCurveTo(elbowX, elbowY, hx + (elbowX - hx) * straight, hy + (elbowY - hy) * straight);
    ctx.lineTo(hx, hy);
  } else ctx.quadraticCurveTo(elbowX, elbowY, hx, hy);
  ctx.strokeStyle = '#22304a';
  ctx.lineWidth = 6.4;
  ctx.stroke();
  if (!shadow) {
    ctx.strokeStyle = sleeve || '#982337';
    ctx.lineWidth = 4.3;
    ctx.stroke();
  }
  if (!shadow && !quiet && length > 6) {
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
  const contact = opts.contact;
  // Both sleeves stay opaque while the equipment fades at the moving grips.
  const work = opts.anim?.theft || mascot ? Math.min(1, opts.anim?.ch?.mix || 0) : 0;
  const handMotion = (id, hand, channel) => {
    const m = heldMotion(id, opts, hand);
    if (work) m.turn = m.turn * (1 - work) + opts.anim.ch[channel];
    return m;
  };
  const motion = handMotion(main, 'main', 'hand'), { turn, length } = motion;
  const swing = opts.anim?.id === 'censer' && mainType === 'censer' ? censerPose(opts.anim.u, opts.calm || opts.anim.calm) : null;
  // The wrist rises before the chain pays out. Keep the grip, sleeve
  // and flame on the same arc as the bowl passes its lowest point.
  const lift = swing && mascot ? (swing.reach - 1) * 15 : 0;
  const hx = sx + Math.sin(turn) * length, hy = sy + Math.cos(turn) * length - lift;
  const recordCast = (x, y) => {
    if (contact?.magic) contact.main = heroDevicePoint(ctx, x, y);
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
    if (mainType === 'thread_spool' || mainType === 'workbook') recordCast(...support);
  }
  const sleeveClass = opts.outfitClass || (puppet && opts.jobClass === 'sniper' ? 'archer' : opts.jobClass);
  const sleeve = PROFESSION_BY_ID[sleeveClass] ? classAccent(sleeveClass)?.colour : sleeveColour(sleeveClass);
  const joint = mascot && elbowWeight(opts);
  const arm = (part, x, y, px, py, supporting = false) => {
    if (mascot) {
      // The mascot's small mittens are painted over the grips.
      if (part !== 'fist') {
        const crimson = sleeveClass === 'swordsman' && x === sx && (mainType === 'sword' || mainType === 'parang');
        drawMascotSleeve(ctx, x, y, px, py, opts.shadow, crimson ? null : sleeve, supporting, opts.low || opts.anim?.low, joint);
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
    // The Merchant's free hand throws the coin for a main-hand attack.
    // Capture thrown items here, just before they leave the painted hand.
    const coin = !id && hand === 'off' && mainType === 'cane';
    const launch = opts.shotHands?.[coin ? 'main' : hand];
    const releasing = !!launch?.want && launch.want === opts.anim?.attackSerial;
    if (releasing && ctx.getTransform) {
      const point = coin ? [px, py] : heldReleasePoint(id, px, py, m);
      if (point) {
        heroCanvasPoint(ctx, point[0], point[1], launch);
        launch.serial = launch.want;
      }
    }
    if (work >= .999 || releasedItem(id, opts, hand)) return false;
    const prev = ctx.globalAlpha;
    ctx.globalAlpha = prev * (1 - work);
    const offhand = hand === 'off';
    const type = weaponTypeOf(id);
    const facing = mascot && type === 'clipboard' ? (opts.mascotFace < 0 ? -1 : 1) : m.facing;
    const shown = drawHeldItem(ctx, id, px, py, m.angle,
      { off: offhand, facing, finish: opts.finish, anim: opts.anim, motion: m, rodTip: opts.rodTip, weaponTint: opts.weaponTint });
    if (contact && !contact.magic && (!offhand || opts.anim.trail2)) {
      const point = shown ? heldImpactPoint(id, px, py, m.angle, facing ?? (offhand ? -1 : 1)) : [px, py];
      contact[hand] = heroDevicePoint(ctx, ...point);
    }
    if (shown) {
      const form = !opts.shadow && opts.weaponForms?.[type];
      if (form) {
        // Keep the inlay near the guard, never at the moving arrow tip.
        const side = facing ?? (offhand ? -1 : 1);
        const bow = type === 'shortbow' || type === 'longbow';
        const tip = bow ? heldArtPoint(id, px, py, m.angle, .5, .2, side)
          : heldReleasePoint(id, px, py, m) || heldImpactPoint(id, px, py, m.angle, side);
        const dx = tip[0] - px, dy = tip[1] - py;
        const t = Math.min(.58, 8 / (Math.hypot(dx, dy) || 1));
        drawWeaponInlay(ctx, form, px + t * dx, py + t * dy, Math.atan2(dy, dx) + Math.PI / 2, .86);
      }
      if (!opts.shadow || (type !== 'rifle' && type !== 'pistol')) {
        drawHeldCue(ctx, id, px, py, m, releasing && !opts.calm && !opts.anim.calm);
      }
      if (!offhand && contact?.magic) {
        const tip = heldReleasePoint(id, px, py, m);
        if (tip) contact.main = heroDevicePoint(ctx, ...tip);
      }
      if (!offhand && (opts.professionHand || contact?.magic)) {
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
    const painted = arm('arm', bx, by, px, py, !!support || px > bx);
    const shown = heldItem(off, px, py, m, 'off');
    closeGrip(shown, off, painted, bx, by, px, py);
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
  const angle = -pose.chain, shown = drawHeldItem(ctx, id, x, y, angle, { finish: opts.finish, anim: opts.anim, weaponTint: opts.weaponTint });
  const launch = opts.shotHands?.main;
  if (shown && (opts.entity || opts.contact || launch || opts.weaponForms?.censer)) {
    const [u, v] = heldArtId(id) === 'aworthy_censer' ? [.43, .57] : [.48, .67];
    const [fireX, fireY] = heldArtPoint(id, x, y, angle, u, v);
    if (!opts.shadow) drawWeaponInlay(ctx, opts.weaponForms?.censer, fireX, fireY, angle);
    if (opts.contact) opts.contact.main = heroDevicePoint(ctx, fireX, fireY);
    if (launch?.want && launch.want === opts.anim.attackSerial && ctx.getTransform) {
      heroCanvasPoint(ctx, fireX, fireY, launch);
      launch.serial = launch.want;
    }
    // A ghost's swing must never replace the local player's recorded flame.
    if (opts.entity && !opts.entity.arenaGhost) trackCenserShot(ctx, opts.anim.u, opts.time, fireX, fireY, opts.anim.attackSerial);
  }
  return shown;
}
