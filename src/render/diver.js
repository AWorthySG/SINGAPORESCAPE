// One journey from shore, then a cycle at the reef driven by the game's
// breath meter. The player entity stays on the pathfinding tile throughout.
import { TILE } from '../config.js';
import { tileLift } from '../game/relief.js';
import { breathShown } from './diveart.js';

const TURN = Math.PI * 2;
const ease = (t) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);

export function divePose(game, anim, now, previous) {
  const p = game.player, a = p.action;
  // A dive action is also carried while walking to the shore. The hero work
  // animation starts only after reaching an adjacent tile and stopping.
  if (a?.type !== 'dive' || !a.obj || p.isMoving || (anim?.id !== 'dive' && anim?.id !== 'dive_surface')) return null;
  const reef = a.obj;
  const same = previous?.reef === reef && previous.action === a;
  const up = a.surface > 0 && a.breath === 0;
  // An auto-gather route can bring a surface pause to the *next* shore.
  // Finish catching breath there before jumping into the new reef.
  if (!same && up) return null;
  const pose = same ? previous : {
    action: a, reef, start: now, bank: p.renderCenter(),
    face: Math.sign(reef.x - p.x) || p.faceX || 1,
    waterX: (reef.x + .5) * TILE, waterY: (reef.y + .5) * TILE,
    waterLift: tileLift(game.world?.relief, reef.x, reef.y),
  };
  const calm = !!anim.calm;
  if (pose.up && !up) pose.plunge = now;
  pose.up = up;
  pose.calm = calm;
  // Catches and bonus rolls can restart a work clip. They never restart
  // the dive, or put the character back onto the bank between catches.
  const t = calm || pose.arrived ? 1 : Math.min(1, Math.max(0, (now - pose.start) / 510));
  pose.arrived = t === 1;
  const travel = ease(t / .83);
  const bank = pose.bank;
  pose.x = bank.x + (pose.waterX - bank.x) * travel;
  pose.lift = (bank.lift || 0) * (1 - travel) + pose.waterLift * travel;
  pose.y = bank.y + (pose.waterY - pose.waterLift - bank.y) * travel;
  pose.hop = Math.sin(t * Math.PI) * 17;
  pose.turn = pose.face * ease((t - .07) / .85) * 2.28;
  pose.depth = ease((t - .54) / .46);
  if (up) {
    pose.depth = calm ? 0 : 1 - ease((breathShown(game)?.frac ?? 1) / .24);
    pose.turn = 0;
  } else if (pose.plunge != null) {
    pose.depth = calm ? 1 : ease((now - pose.plunge) / 320);
    pose.turn = pose.face * pose.depth * 1.18;
  }
  pose.fromWater = up || pose.plunge != null;
  return pose;
}

function oval(ctx, x, y, w, h, colour, tilt = 0) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, tilt, 0, TURN);
  ctx.fill();
}

function snorkel(ctx, time, calm, low) {
  const sway = calm ? 0 : Math.sin(time / 390);
  // The fins paddle below the same patch of water as the breathing tube.
  oval(ctx, -2, 2, 17, 8, '#10638291');
  oval(ctx, -5, 2, 8, 5, '#123b6194', .16);
  for (const side of [-1, 1]) {
    oval(ctx, 5, 2 + side * 2.8, 5, 1.9, '#123b61aa', side * .38 + sway * .32);
  }
  ctx.translate(-5 + sway * .65, 1);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(3, 0);
  ctx.quadraticCurveTo(-4, 2, -4, -5);
  ctx.lineTo(-4, -13);
  ctx.quadraticCurveTo(-4, -16, -1, -16);
  ctx.lineTo(1, -16);
  ctx.strokeStyle = '#18354c'; ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = '#ffae32'; ctx.lineWidth = 3.3; ctx.stroke();
  ctx.fillStyle = '#22304a'; ctx.fillRect(0, -19.5, 4.6, 7);
  ctx.fillStyle = '#ef6440'; ctx.fillRect(.8, -18.6, 3, 5.2);
  ctx.fillStyle = '#ffe574'; ctx.fillRect(.8, -18.6, 3, 1.3);
  ctx.fillStyle = '#44c6cc'; ctx.fillRect(-6, -11, 4, 3);
  // A shallow wash across the bend keeps its mouthpiece underwater.
  oval(ctx, -2, .5, 9, 2.6, '#68ccdae0');
  oval(ctx, -5, -.8, 5, .85, '#c3f4e9');
  const count = low || calm ? 3 : 5;
  for (let i = 0; i < count; i++) {
    const k = ((calm ? .12 : time / 1190) + i / count) % 1;
    const x = 6 + k * 3 + Math.sin(k * 6 + i * 2) * 2.4;
    const y = -16 - k * 13;
    const r = (i % 2 ? 1.2 : 1.8) + k * 1.05;
    ctx.save();
    ctx.globalAlpha *= calm ? 1 : Math.min(1, k * 14, (1 - k) * 6);
    oval(ctx, x, y, r, r, '#80deebb8');
    ctx.strokeStyle = '#1a617f'; ctx.lineWidth = .85; ctx.stroke();
    oval(ctx, x - .3*r, y - .32*r, r * .42, r * .36, '#ecfff5');
    ctx.restore();
  }
}

/** Draw the player's own class art for the leap and refill. Once submerged,
 * only the snorkel, shadow and bubbles are visible, even on the catch beat. */
export function drawDiver(ctx, x, y, pose, time, low, playerArt) {
  const { depth, fromWater, turn, hop, calm } = pose;
  ctx.save();
  ctx.translate(x, y);
  if (depth < 1) {
    ctx.save();
    if (fromWater || hop > 11 || depth > 0) {
      ctx.beginPath(); ctx.rect(-70, -100, 140, 104); ctx.clip();
    }
    const drop = fromWater ? 22 + depth * 32 : depth * 45 - hop;
    ctx.translate(0, drop - 12);
    ctx.rotate(turn);
    ctx.translate(0, 12);
    playerArt();
    ctx.restore();
  }
  if (depth > 0) {
    ctx.save();
    ctx.globalAlpha *= depth;
    snorkel(ctx, time, calm, low);
    ctx.restore();
  }
  if (fromWater || depth > 0) {
    const splash = calm ? 0 : 4 * depth * (1 - depth);
    ctx.beginPath();
    ctx.ellipse(-2, 3, 15 + 5 * splash, 4 + 2 * splash, 0, 0, Math.PI * 1.05);
    ctx.strokeStyle = '#8ee1e7'; ctx.lineWidth = 1.6; ctx.stroke();
    if (splash > 0 && !low) {
      for (const side of [-1, 1]) {
        oval(ctx, side * (12 + 5 * splash), 2 - 8 * splash, 1.4, 3 * splash, '#b1f0ef', side * .68);
        oval(ctx, side * (9 + 3 * splash), -10 * splash, 1.25, 1.6 * splash, '#68cde6');
      }
    }
  }
  ctx.restore();
}
