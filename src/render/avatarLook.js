import { drawGearFinish } from './gearFinish.js';
import { itemIconImage } from './icons.js';
import {
  drawWornCape, drawWornFaceGear, drawWornGlove, drawWornLegs, drawWornNeck,
  drawWornQuiver, drawWornRing, drawWornTorso,
} from './wornEquipmentArt.js';

let brandMark;

function drawCrest(ctx, x, y, finish) {
  if (typeof Image === 'undefined') return;
  brandMark ||= Object.assign(new Image(), { src: 'assets/logo-mark.svg' });
  if (!brandMark.complete || !brandMark.naturalWidth) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath(); ctx.ellipse(0, 0, 2.45, 3.3, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#182944'; ctx.fill();
  ctx.strokeStyle = '#edc878'; ctx.lineWidth = .65; ctx.stroke();
  // The original logo in a small enamel badge, cropped to its inked bounds.
  ctx.drawImage(brandMark, 50, 5, 61, 150, -1.1, -2.45, 2.2, 4.9);
  if (finish) drawGearFinish(ctx, finish, 1.9, -2.1, 3.8, 2250, true);
  ctx.restore();
}

export function drawAvatarBackGear(ctx, look, rear, move = 0, phase = 0, finish, x = 0, y = 0) {
  if (!look) return;
  const sway = Math.sin(phase) * move * .06;
  if (!rear) drawWornQuiver(ctx, look.quiver, x - 9, y - 11, -.3 + sway, finish);
  drawWornCape(ctx, look.cape, x + (rear ? 0 : -13), y - 5, -.11 + sway, rear, finish);
  if (rear) drawWornQuiver(ctx, look.quiver, x + 6, y - 9, -.36 + sway, finish);
}

/** Clothing is painted over the rig just before its hands and held objects. */
export function drawAvatarClothing(ctx, look, x, y, rear, finish) {
  if (!look) return;
  drawWornLegs(ctx, look.legs, x, y + 7, rear);
  drawWornTorso(ctx, look.body, x, y - 4, rear);
  if (rear) return;
  if (look.dye) {
    const [base, edge] = look.dye.colours;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = base; ctx.strokeStyle = '#22304a'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-10, -9); ctx.quadraticCurveTo(0, -4, 10, -9);
    ctx.lineTo(8, -3); ctx.quadraticCurveTo(1, 1, -10, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = edge; ctx.beginPath(); ctx.moveTo(-7, -5); ctx.quadraticCurveTo(1, -2, 7, -5); ctx.stroke();
    ctx.restore();
  }
  if (look.crest) drawCrest(ctx, x + (look.amulet ? 4.5 : 0), y - 3, finish);
  drawWornNeck(ctx, look.amulet, x, y - 7);
}

export function drawAvatarHead(ctx, look, rear, finish, y = -23, x = 0) {
  if (look?.head) drawWornFaceGear(ctx, look.head, x, y, rear, finish);
}

export function drawAvatarHand(ctx, look, x, y, side, angle, glove = true) {
  if (!look) return;
  if (glove) drawWornGlove(ctx, look.hands, x, y, side, angle);
  if (side > 0) drawWornRing(ctx, look.ring, x + 1.4, y + .1);
}

// Carry the equipped fabric or metal out along a bent arm. A narrow crop
// uses the torso art's colour and texture without stamping another emblem.
export function drawAvatarSleeve(ctx, look, sx, sy, hx, hy) {
  const image = look?.body && itemIconImage(look.body);
  if (!image?.complete || !image.naturalWidth) return false;
  const dx = hx - sx, dy = hy - sy, length = Math.hypot(dx, dy);
  const w = image.naturalWidth, h = image.naturalHeight || w;
  ctx.save();
  ctx.translate(sx, sy); ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2);
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-3.35, -2.4, 6.7, length + 3.4, 3);
  else ctx.rect(-3.35, -2.4, 6.7, length + 3.4);
  ctx.fillStyle = '#283449'; ctx.fill();
  ctx.clip();
  ctx.drawImage(image, w * .22, h * .40, w * .34, h * .38, -2.6, -1.6, 5.2, length + 2.2);
  ctx.restore();
  return true;
}
