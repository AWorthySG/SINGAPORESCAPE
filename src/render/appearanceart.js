import { itemIconImage } from './icons.js';
import { drawGripHand } from './heroanim.js';
import { drawEmptyArm } from './heroAnimArt.js';

function picture(ctx, id, x, y, size, angle = 0) {
  if (!id) return;
  const image = itemIconImage(id);
  if (!image?.complete || !image.naturalWidth) return;
  ctx.save();
  ctx.translate(x, y);
  if (angle) ctx.rotate(angle);
  ctx.drawImage(image, -size / 2, -size / 2, size, size);
  ctx.restore();
}

export function drawCapeLook(ctx, appearance, moving = 0, phase = 0) {
  picture(ctx, appearance?.cape, -17, -6, 34, -0.13 + Math.sin(phase) * moving * 0.06);
}

export function drawFrontLook(ctx, appearance, { rear = false, fallback = false } = {}) {
  if (!appearance) return;
  picture(ctx, appearance.head, 0, fallback ? -18 : -27, 24);
  if (!rear && appearance.dye) {
    const [base, edge] = appearance.dye.colours;
    ctx.save();
    ctx.fillStyle = base; ctx.strokeStyle = '#22304a'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-10, -9); ctx.quadraticCurveTo(0, -4, 10, -9);
    ctx.lineTo(8, -3); ctx.quadraticCurveTo(1, 1, -10, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = edge; ctx.beginPath(); ctx.moveTo(-7, -5); ctx.quadraticCurveTo(1, -2, 7, -5); ctx.stroke();
    ctx.restore();
  }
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
