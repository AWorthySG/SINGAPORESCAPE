import { drawGripHand, drawPictureTool, drawTheftGlint } from './heroanim.js';
import { drawEmptyArm, drawSwordsmanBladeArm } from './heroAnimArt.js';
import { censerPose, trackCenserShot } from './censerSwing.js';
import { drawHeldCue, drawHeldItem, equippedOffhand, heldArtPoint, heldMotion, hoseNozzlePoint, releasedItem, supportPoint } from './heldWeapons.js';
import { heroCanvasPoint } from './actorlight.js';
import { weaponTypeOf } from '../data/classes.js';

const WEARS_ON_HAND = new Set(['claws', 'knuckles', 'monk_gloves']);
const SUPPORT_FOREARM_LENGTH = 12;

/** Exact weapons layer onto the body's near and far sleeves. Old class
 *  paintings never appear in either hand while the actual IDs are known. */
export function drawEquippedArms(ctx, opts, sx, sy, bx, by, alpha = 1, keepShield = false, puppet = false) {
  if (alpha <= 0.001) return;
  const main = opts.weaponId, off = equippedOffhand(opts, main);
  const mascot = opts.mascot;
  // Both sleeves stay opaque while the equipment fades at the moving grips.
  const combatCast = opts.anim?.kind === 'combat' && weaponTypeOf(main) === 'casting_rod';
  const work = !combatCast && (opts.anim?.theft || mascot) ? Math.min(1, opts.anim?.ch?.mix || 0) : 0;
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
  const support = !off && !keepShield && supportPoint(main, hx, hy, motion);
  const swing = opts.anim?.id === 'censer' && weaponTypeOf(main) === 'censer' ? censerPose(opts.anim.u, opts.calm || opts.anim.calm) : null;
  const sleeveClass = puppet && opts.jobClass === 'sniper' ? 'archer' : opts.jobClass;
  const arm = (part, x, y, px, py, supporting = false) => {
    if (mascot) {
      // The Baby A-Worthling has mittens at the grips, with no elongated human sleeves.
      if (part !== 'fist') return false;
      ctx.fillStyle = '#fff5df'; ctx.strokeStyle = '#131d2d'; ctx.lineWidth = 1.1;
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
    const painted = !puppet && drawEmptyArm(ctx, sleeveClass, x + dx * hidden, y + dy * hidden,
      Math.atan2(dx, dy), visible, part === 'fist');
    if (!painted) drawGripHand(ctx, sleeveClass, part, x, y, px, py);
    return painted;
  };
  const closeGrip = (shown, id, painted, x, y, px, py) => {
    if (shown ? !WEARS_ON_HAND.has(weaponTypeOf(id)) : !painted) arm('fist', x, y, px, py);
  };
  const heldItem = (id, px, py, m, hand) => {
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
      if (mascot && opts.professionHand && type === 'rescue_hose') {
        recordCast(...hoseNozzlePoint(id, px, py, m.angle));
      }
    }
    ctx.globalAlpha = prev;
    return shown;
  };
  ctx.save();
  ctx.globalAlpha *= alpha;
  const bracing = support && !work;
  const paintedSupport = bracing && arm('arm', bx, by, support[0], support[1], true);
  if (!bracing && (!keepShield || off)) {
    const m = handMotion(off, 'off', 'off');
    let px = bx + Math.sin(m.turn) * m.length, py = by + Math.cos(m.turn) * m.length;
    if (support) {
      px = support[0] * (1 - work) + px * work;
      py = support[1] * (1 - work) + py * work;
    }
    if (!off && !mascot) recordCast(px, py);
    const painted = arm('arm', bx, by, px, py, !!support);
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
  const angle = -pose.chain, shown = drawHeldItem(ctx, id, x, y, angle, { finish: opts.finish, anim: opts.anim });
  if (shown && opts.entity) {
    const [u, v] = id === 'aworthy_censer' ? [.43, .57] : [.48, .67];
    const [fireX, fireY] = heldArtPoint(id, x, y, angle, u, v);
    trackCenserShot(ctx, opts.anim.u, opts.time, fireX, fireY, opts.anim.attackSerial);
  }
  return shown;
}
