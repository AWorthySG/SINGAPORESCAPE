import { shotLift } from './airdepth.js';
import { arrowLook, drawArrowBody } from './arrowart.js';
import { fxGlow } from './fxdepth.js';

export { arrowLook } from './arrowart.js';

/** A narrow wake starts at the fletching and tapers back along the flight arc. */
function drawTrail(ctx, shot, t, x, y, dx, dy, headingY, lift, look, detail, accent) {
  const bolt = shot.crossbow;
  const speed = Math.hypot(dx, headingY);
  if (speed < 1) return;
  const front = Math.max(0, t - (bolt ? 12 : 19) * look.size / speed);
  if (front === 0) return;
  const back = Math.max(0, front - (bolt ? 22 : 30) * (detail ? 1 : 0.55) / speed);
  const middle = (front + back) / 2;
  const nearX = x + dx * (front - t);
  const nearY = y + dy * (front - t) + lift - shotLift(shot, front);
  const farX = x + dx * (back - t);
  const farY = y + dy * (back - t) + lift - shotLift(shot, back);
  const midY = y + dy * (middle - t) + lift - shotLift(shot, middle);
  const controlX = (nearX + farX) / 2;
  const controlY = 2 * midY - (nearY + farY) / 2;
  const width = (bolt ? 0.85 : 1.25) * look.size * Math.min(1, (front - back) * speed / 10) / speed;
  const nx = -headingY * width, ny = dx * width;
  const alpha = ctx.globalAlpha;

  ctx.beginPath();
  ctx.moveTo(farX, farY);
  ctx.quadraticCurveTo(controlX + nx * .8, controlY + ny * .8, nearX + nx, nearY + ny);
  ctx.lineTo(nearX - nx, nearY - ny);
  ctx.quadraticCurveTo(controlX - nx * .8, controlY - ny * .8, farX, farY);
  ctx.closePath();
  if (accent) {
    ctx.globalAlpha = alpha * .17;
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = accent.colour;
    ctx.stroke();
  }
  ctx.globalAlpha = alpha * (look.glow ? .48 : .39);
  ctx.fillStyle = look.glow || look.head;
  ctx.fill();
  if (detail) {
    ctx.beginPath();
    ctx.moveTo(controlX, midY);
    ctx.quadraticCurveTo((controlX * 3 + nearX) / 4, (controlY + nearY) / 2, nearX, nearY);
    ctx.globalAlpha = alpha * .7;
    ctx.lineWidth = .7;
    ctx.strokeStyle = look.trail;
    ctx.stroke();
  }
  ctx.globalAlpha = alpha;
}

export function drawArrowFlight(ctx, shot, t, ox, oy, detail, calm, accent, lane = 0) {
  const look = arrowLook(shot);
  const dx = shot.ex - shot.x, dy = shot.ey - shot.y;
  const headingY = dy - Math.PI * Math.cos(t * Math.PI) * shotLift(shot, .5);
  const lift = shotLift(shot, t);
  const x = shot.x + dx * t - ox, y = shot.y + dy * t - oy - lift;
  ctx.save();
  ctx.lineJoin = ctx.lineCap = 'round';
  if (!calm) drawTrail(ctx, shot, t, x, y, dx, dy, headingY, lift, look, detail, accent);
  // Anchor the tip to its path so the metal meets the target before the shaft.
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(headingY, dx));
  ctx.scale(look.size, look.size);
  // Only the central shaft in a shortbow fan gets the extra light.
  const active = shot.skillFlight ?? !!shot.ability;
  if (detail && !calm && lane === 0 && (active || shot.crit)) {
    // Split the air around the head. Follow the shaft's actual pitch and
    // stop at the nock so even steep shots and close releases stay aligned.
    const bolt = shot.crossbow;
    const reach = Math.min(bolt ? 15 : 23, Math.hypot(dx, headingY) * t / look.size);
    const strength = Math.min(1, reach / 12, (1 - t) * 8);
    const colour = look.glow || accent?.colour || look.head;
    fxGlow(ctx, -5, 0, 13, 10, colour, .68 * strength);
    if (reach > 6 && active) {
      const edge = (bolt ? 4.3 : 6) * strength;
      ctx.beginPath();
      for (let side = -1; side <= 1; side += 2) {
        ctx.moveTo(-2, side * 1.5);
        ctx.quadraticCurveTo(-reach * .43, side * edge * 1.42, -reach, side * edge);
      }
      const alpha = ctx.globalAlpha;
      ctx.globalAlpha = alpha * .72 * strength;
      ctx.strokeStyle = colour; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = look.trail; ctx.lineWidth = .9; ctx.stroke();
      ctx.globalAlpha = alpha;
    }
  }
  drawArrowBody(ctx, look, shot.crossbow, detail);
  ctx.restore();
}
