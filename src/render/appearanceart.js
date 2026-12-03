import { itemIconImage } from './icons.js';
import { drawGripHand, drawTheftGlint } from './heroanim.js';
import { drawEmptyArm, drawSwordsmanBladeArm } from './heroAnimArt.js';
import { censerPose, trackCenserShot } from './censerSwing.js';
import { drawHeldCue, drawHeldItem, equippedOffhand, heldArtPoint, heldMotion, releasedItem, supportPoint } from './heldWeapons.js';
import { weaponTypeOf } from '../data/classes.js';
import { drawAvatarHand, drawAvatarSleeve } from './avatarLook.js';
import { drawWornShield } from './wornEquipmentArt.js';

const WEARS_ON_HAND = new Set(['claws', 'knuckles', 'monk_gloves']);

export function drawWeaponLook(ctx, id, hx, hy, angle) {
  const image = itemIconImage(id);
  if (!image?.complete || !image.naturalWidth) return;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(angle);
  ctx.drawImage(image, -8.5, -21.5, 29, 29);
  ctx.restore();
}

export function drawCosmeticArm(ctx, classId, id, sx, sy, turn, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  const length = 11;
  const grip = drawEmptyArm(ctx, classId, sx, sy, turn, length);
  const hx = grip?.[0] ?? sx + Math.sin(turn) * length;
  const hy = grip?.[1] ?? sy + Math.cos(turn) * length;
  if (!grip) drawGripHand(ctx, classId, 'arm', sx, sy, hx, hy);
  drawWeaponLook(ctx, id, hx, hy, 0.28 - turn * 0.72);
  drawGripHand(ctx, classId, 'fist', sx, sy, hx, hy);
  ctx.restore();
}

/** Exact weapons layer onto the body's near and far sleeves. Old class
 *  paintings never appear in either hand while the actual IDs are known. */
export function drawEquippedArms(ctx, opts, sx, sy, bx, by, alpha = 1, keepShield = false, puppet = false) {
  if (alpha <= 0.001) return;
  const look = opts.appearance;
  const main = opts.weaponId, off = equippedOffhand(opts, main);
  const body = look?.body && itemIconImage(look.body);
  if (body?.complete && body.naturalWidth) {
    // Equipped robes and armour are narrower than some painted class outfits.
    const robe = /(?:robe|mystic_top)/.test(look.body);
    const left = robe ? -6.5 : -7.7, right = robe ? 6.8 : 8.2;
    sx = Math.max(left, Math.min(right, sx));
    bx = Math.max(left, Math.min(right, bx));
  }
  // Both sleeves stay opaque while the equipment fades at the moving grips.
  const work = opts.anim?.theft ? Math.min(1, opts.anim.ch.mix) : 0;
  const handMotion = (id, hand, channel) => {
    const m = heldMotion(id, opts, hand);
    if (work) m.turn = m.turn * (1 - work) + opts.anim.ch[channel];
    return m;
  };
  const motion = handMotion(main, 'main', 'hand'), { turn, length } = motion;
  const hx = sx + Math.sin(turn) * length, hy = sy + Math.cos(turn) * length;
  const support = !off && !keepShield && !look?.shield && supportPoint(main, hx, hy, motion);
  const swing = opts.anim?.id === 'censer' && weaponTypeOf(main) === 'censer' ? censerPose(opts.anim.u, opts.calm || opts.anim.calm) : null;
  const sleeveClass = puppet && opts.jobClass === 'sniper' ? 'archer' : opts.jobClass;
  const sleeve = (x, y, m, support) => {
    let px = x + Math.sin(m.turn) * m.length, py = y + Math.cos(m.turn) * m.length;
    if (support) {
      // The far hand slides off a two-handed grip before following the reach.
      px = support[0] * (1 - work) + px * work;
      py = support[1] * (1 - work) + py * work;
      m.turn = Math.atan2(px - x, py - y);
      m.length = Math.hypot(px - x, py - y);
    }
    if (!drawAvatarSleeve(ctx, look, x, y, px, py) && (puppet || !drawEmptyArm(ctx, sleeveClass, x, y, m.turn, m.length))) {
      drawGripHand(ctx, sleeveClass, 'arm', x, y, px, py);
    }
    return [px, py];
  };
  const heldItem = (id, px, py, m, hand) => {
    if (work >= .999 || releasedItem(id, opts, hand)) return false;
    const prev = ctx.globalAlpha;
    ctx.globalAlpha = prev * (1 - work);
    const offhand = hand === 'off';
    const shown = drawHeldItem(ctx, id, px, py, m.angle,
      { off: offhand, facing: m.facing, finish: opts.finish, anim: opts.anim, motion: m });
    if (shown) drawHeldCue(ctx, id, px, py, m);
    ctx.globalAlpha = prev;
    return shown;
  };
  const workFist = (px, py, side, turn, opacity) => {
    const prev = ctx.globalAlpha;
    ctx.globalAlpha = prev * opacity;
    drawGripHand(ctx, sleeveClass, 'fist', 0, 0, px, py);
    drawAvatarHand(ctx, look, px, py, side, -turn);
    ctx.globalAlpha = prev;
  };
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (support && !work) {
    if (!drawAvatarSleeve(ctx, look, bx, by, support[0], support[1])) drawGripHand(ctx, sleeveClass, 'arm', bx, by, support[0], support[1]);
  }
  else if (!keepShield || off) {
    const m = handMotion(off, 'off', 'off');
    const [px, py] = sleeve(bx, by, m, support);
    const shown = heldItem(off, px, py, m, 'off');
    if (work) workFist(px, py, -1, m.turn, shown && WEARS_ON_HAND.has(weaponTypeOf(off)) ? work : 1);
    else if (!shown || !WEARS_ON_HAND.has(weaponTypeOf(off))) {
      drawGripHand(ctx, sleeveClass, 'fist', bx, by, px, py);
      drawAvatarHand(ctx, look, px, py, -1, -m.turn);
    }
    if (!off && look?.shield && work < .999) {
      const prev = ctx.globalAlpha;
      ctx.globalAlpha = prev * (1 - work);
      drawWornShield(ctx, look.shield, px, py, .22 - m.turn * .3, opts.finish);
      ctx.globalAlpha = prev;
    }
  }
  const swordsmanArm = sleeveClass === 'swordsman' && !look?.body
    && drawSwordsmanBladeArm(ctx, main, sx, sy, turn, length, motion.raised);
  if (!swordsmanArm) sleeve(sx, sy, motion);
  const shown = swing ? swingHeldCenser(ctx, main, hx, hy, opts, swing) : heldItem(main, hx, hy, motion, 'main');
  const visibleFist = !shown || !WEARS_ON_HAND.has(weaponTypeOf(main));
  if (swordsmanArm && shown) drawSwordsmanBladeArm(ctx, main, sx, sy, turn, length, motion.raised, false, true);
  else if (!work && visibleFist && !swordsmanArm) {
    drawGripHand(ctx, sleeveClass, 'fist', sx, sy, hx, hy);
  }
  if (work) {
    if (swordsmanArm) drawAvatarHand(ctx, look, hx, hy, 1, -turn);
    else workFist(hx, hy, 1, turn, visibleFist ? 1 : work);
    drawTheftGlint(ctx, opts.anim, hx, hy);
  } else drawAvatarHand(ctx, look, hx, hy, 1, -turn, visibleFist);
  if (support && !work) {
    drawGripHand(ctx, sleeveClass, 'fist', bx, by, support[0], support[1]);
    drawAvatarHand(ctx, look, support[0], support[1], -1, -.85);
  }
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
    const [u, v] = id === 'aworthy_censer' ? [.43, .57] : [.48, .67];
    const [fireX, fireY] = heldArtPoint(id, x, y, angle, u, v);
    trackCenserShot(ctx, opts.anim.u, opts.time, fireX, fireY, opts.anim.attackSerial);
  }
  return shown;
}
