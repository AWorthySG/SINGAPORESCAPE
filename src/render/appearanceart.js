import { itemIconImage } from './icons.js';
import { drawGripHand } from './heroanim.js';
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
  const motion = heldMotion(main, opts), { turn, length } = motion;
  const hx = sx + Math.sin(turn) * length, hy = sy + Math.cos(turn) * length;
  const support = !off && !keepShield && !look?.shield && supportPoint(main, hx, hy, motion);
  const swing = opts.anim?.id === 'censer' && weaponTypeOf(main) === 'censer' ? censerPose(opts.anim.u, opts.calm || opts.anim.calm) : null;
  const sleeveClass = puppet && opts.jobClass === 'sniper' ? 'archer' : opts.jobClass;
  const sleeve = (x, y, m) => {
    const px = x + Math.sin(m.turn) * m.length, py = y + Math.cos(m.turn) * m.length;
    if (!drawAvatarSleeve(ctx, look, x, y, px, py) && (puppet || !drawEmptyArm(ctx, sleeveClass, x, y, m.turn, m.length))) {
      drawGripHand(ctx, sleeveClass, 'arm', x, y, px, py);
    }
    return [px, py];
  };
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (support) {
    if (!drawAvatarSleeve(ctx, look, bx, by, support[0], support[1])) drawGripHand(ctx, sleeveClass, 'arm', bx, by, support[0], support[1]);
  }
  else if (!keepShield || off) {
    const m = heldMotion(off, opts, 'off');
    const [px, py] = sleeve(bx, by, m);
    const shown = !releasedItem(off, opts, 'off') && drawHeldItem(ctx, off, px, py, m.angle,
      { off: true, facing: m.facing, finish: opts.finish, anim: opts.anim, motion: m });
    if (shown) drawHeldCue(ctx, off, px, py, m);
    if (!shown || !WEARS_ON_HAND.has(weaponTypeOf(off))) {
      drawGripHand(ctx, sleeveClass, 'fist', bx, by, px, py);
      drawAvatarHand(ctx, look, px, py, -1, -m.turn);
    }
    if (!off) drawWornShield(ctx, look?.shield, px, py, .22 - m.turn * .3, opts.finish);
  }
  const swordsmanArm = sleeveClass === 'swordsman' && !look?.body
    && drawSwordsmanBladeArm(ctx, main, sx, sy, turn, length, motion.raised);
  if (!swordsmanArm) sleeve(sx, sy, motion);
  const shown = swing ? swingHeldCenser(ctx, main, hx, hy, opts, swing)
    : !releasedItem(main, opts) && drawHeldItem(ctx, main, hx, hy, motion.angle, { finish: opts.finish, anim: opts.anim, motion });
  if (shown && !swing) drawHeldCue(ctx, main, hx, hy, motion);
  const visibleFist = !shown || !WEARS_ON_HAND.has(weaponTypeOf(main));
  if (swordsmanArm && shown) drawSwordsmanBladeArm(ctx, main, sx, sy, turn, length, motion.raised, false, true);
  else if (visibleFist && !swordsmanArm) {
    drawGripHand(ctx, sleeveClass, 'fist', sx, sy, hx, hy);
  }
  drawAvatarHand(ctx, look, hx, hy, 1, -turn, visibleFist);
  if (support) {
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
