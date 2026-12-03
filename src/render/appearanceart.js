import { itemIconImage } from './icons.js';
import { drawGripHand } from './heroanim.js';
import { drawEmptyArm } from './heroAnimArt.js';
import { censerPose, trackCenserShot } from './censerSwing.js';
import { drawHeldCue, drawHeldItem, equippedOffhand, heldArtPoint, heldMotion, releasedItem, supportPoint } from './heldWeapons.js';
import { weaponTypeOf } from '../data/classes.js';
import { drawGearFinish } from './gearFinish.js';

const WEARS_ON_HAND = new Set(['claws', 'knuckles', 'monk_gloves']);
let brandMark;

function drawCrest(ctx, finish) {
  if (typeof Image === 'undefined') return;
  brandMark ||= Object.assign(new Image(), { src: 'assets/logo-mark.svg' });
  if (!brandMark.complete || !brandMark.naturalWidth) return;
  ctx.save();
  ctx.translate(0, -4);
  ctx.beginPath(); ctx.ellipse(0, 0, 3.6, 4.8, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#182944'; ctx.fill();
  ctx.strokeStyle = '#edc878'; ctx.lineWidth = .8; ctx.stroke();
  // The original logo is centered in a generous square. Crop off its side padding.
  ctx.drawImage(brandMark, 50, 5, 61, 150, -1.6, -3.6, 3.2, 7.2);
  if (finish) drawGearFinish(ctx, finish, 2.5, -2.6, 4.8, 2250, true);
  ctx.restore();
}

function picture(ctx, id, x, y, size, angle = 0, finish, phase = 0) {
  if (!id) return;
  const image = itemIconImage(id);
  if (!image?.complete || !image.naturalWidth) return;
  ctx.save();
  ctx.translate(x, y);
  if (angle) ctx.rotate(angle);
  ctx.drawImage(image, -size / 2, -size / 2, size, size);
  if (finish && id.startsWith('aworthy_')) drawGearFinish(ctx, finish, -size * .10, -size * .23, size * .18, phase);
  ctx.restore();
}

export function drawCapeLook(ctx, appearance, moving = 0, phase = 0, finish) {
  picture(ctx, appearance?.cape, -17, -6, 34, -0.13 + Math.sin(phase) * moving * 0.06, finish, 3350);
}

export function drawFrontLook(ctx, appearance, { rear = false, fallback = false, finish } = {}) {
  if (!appearance) return;
  picture(ctx, appearance.head, 0, fallback ? -18 : -27, 24, 0, finish, 1050);
  if (!rear && appearance.dye) {
    const [base, edge] = appearance.dye.colours;
    ctx.save();
    ctx.fillStyle = base; ctx.strokeStyle = '#22304a'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-10, -9); ctx.quadraticCurveTo(0, -4, 10, -9);
    ctx.lineTo(8, -3); ctx.quadraticCurveTo(1, 1, -10, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = edge; ctx.beginPath(); ctx.moveTo(-7, -5); ctx.quadraticCurveTo(1, -2, 7, -5); ctx.stroke();
    ctx.restore();
  }
  if (!rear && appearance.crest) drawCrest(ctx, finish);
}

export function drawWeaponLook(ctx, id, hx, hy, angle) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(angle);
  picture(ctx, id, 6, -7, 29);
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
  const main = opts.weaponId, off = equippedOffhand(opts, main);
  const motion = heldMotion(main, opts), { turn, length } = motion;
  const hx = sx + Math.sin(turn) * length, hy = sy + Math.cos(turn) * length;
  const support = !off && !keepShield && supportPoint(main, hx, hy, motion);
  const swing = opts.anim?.id === 'censer' && weaponTypeOf(main) === 'censer' ? censerPose(opts.anim.u, opts.calm || opts.anim.calm) : null;
  const sleeveClass = puppet && opts.jobClass === 'sniper' ? 'archer' : opts.jobClass;
  const sleeve = (x, y, m) => {
    const painted = !puppet && drawEmptyArm(ctx, sleeveClass, x, y, m.turn, m.length);
    const px = painted?.[0] ?? x + Math.sin(m.turn) * m.length;
    const py = painted?.[1] ?? y + Math.cos(m.turn) * m.length;
    if (!painted) drawGripHand(ctx, sleeveClass, 'arm', x, y, px, py);
    return [px, py];
  };
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (support) drawGripHand(ctx, sleeveClass, 'arm', bx, by, support[0], support[1]);
  else if (!keepShield || off) {
    const m = heldMotion(off, opts, 'off');
    const [px, py] = sleeve(bx, by, m);
    const shown = !releasedItem(off, opts, 'off') && drawHeldItem(ctx, off, px, py, m.angle,
      { off: true, facing: m.facing, finish: opts.finish, anim: opts.anim });
    if (shown) drawHeldCue(ctx, off, px, py, m);
    if (!shown || !WEARS_ON_HAND.has(weaponTypeOf(off))) {
      drawGripHand(ctx, sleeveClass, 'fist', bx, by, px, py);
    }
  }
  sleeve(sx, sy, motion);
  const shown = swing ? swingHeldCenser(ctx, main, hx, hy, opts, swing)
    : !releasedItem(main, opts) && drawHeldItem(ctx, main, hx, hy, motion.angle, { finish: opts.finish, anim: opts.anim });
  if (shown && !swing) drawHeldCue(ctx, main, hx, hy, motion);
  if (!shown || !WEARS_ON_HAND.has(weaponTypeOf(main))) {
    drawGripHand(ctx, sleeveClass, 'fist', sx, sy, hx, hy);
  }
  if (support) drawGripHand(ctx, sleeveClass, 'fist', bx, by, support[0], support[1]);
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
    trackCenserShot(ctx, opts.anim.u, opts.time, fireX, fireY);
  }
  return shown;
}
