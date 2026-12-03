import { drawGripHand } from './heroanim.js';
import { drawEmptyArm } from './heroAnimArt.js';
import { censerPose, trackCenserShot } from './censerSwing.js';
import { drawHeldCue, drawHeldItem, equippedOffhand, heldArtPoint, heldMotion, releasedItem, supportPoint } from './heldWeapons.js';
import { weaponTypeOf } from '../data/classes.js';

const WEARS_ON_HAND = new Set(['claws', 'knuckles', 'monk_gloves']);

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
      { off: true, facing: m.facing, finish: opts.finish, anim: opts.anim, motion: m });
    if (shown) drawHeldCue(ctx, off, px, py, m);
    if (!shown || !WEARS_ON_HAND.has(weaponTypeOf(off))) drawGripHand(ctx, sleeveClass, 'fist', bx, by, px, py);
  }
  sleeve(sx, sy, motion);
  const shown = swing ? swingHeldCenser(ctx, main, hx, hy, opts, swing)
    : !releasedItem(main, opts) && drawHeldItem(ctx, main, hx, hy, motion.angle, { finish: opts.finish, anim: opts.anim, motion });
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
