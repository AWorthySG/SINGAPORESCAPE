// The strike is resolved by the simulation on the next tick. Draw the
// projectile against the same ground row as its flight, even in tilt view.
import { TICK_MS } from '../config.js';
import { gameNow } from '../core/loop-controller.js';
import { applyRow, applyScreen } from './projection.js';

function ram(ctx) {
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#281f27';
  ctx.fillStyle = '#9e5126';
  ctx.beginPath();
  ctx.roundRect(-34, -6, 33, 12, 4);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f1ab52';
  ctx.fillRect(-31, -4, 28, 3);
  ctx.fillStyle = '#773e2c';
  ctx.fillRect(-32, 2, 29, 3);
  for (const x of [-29, -13, -6]) {
    ctx.fillStyle = '#718299';
    ctx.fillRect(x, -7, 5, 14);
    ctx.strokeRect(x, -7, 5, 14);
    ctx.fillStyle = '#def8f7';
    ctx.fillRect(x + 1, -6, 3, 3);
    ctx.fillStyle = '#ffd481';
    ctx.fillRect(x + 1, 0, 3, 2);
  }
  ctx.fillStyle = '#c3ced5';
  ctx.beginPath();
  ctx.moveTo(-1, -6); ctx.lineTo(5, -2); ctx.lineTo(5, 2); ctx.lineTo(-1, 6);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

function torch(ctx) {
  ctx.fillStyle = '#a1562d';
  ctx.strokeStyle = '#412638';
  ctx.lineWidth = 2;
  ctx.fillRect(-16, -2, 17, 4);
  ctx.strokeRect(-16, -2, 17, 4);
  for (const [r, colour] of [[8, '#ca4322'], [6, '#ff8d26'], [3, '#fff69b']]) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(-2 * r, -r * .45);
    ctx.quadraticCurveTo(r, -1.7 * r, r, 0);
    ctx.quadraticCurveTo(.45 * r, 1.7 * r, -1.55 * r, .2 * r);
    ctx.lineTo(-.8 * r, .12 * r);
    ctx.fill();
  }
}

export function drawSiegeStrike(ctx, shot, ox, oy, pj, calm) {
  if (calm) return;
  const fire = shot.method === 'torch';
  const t = Math.min(1, Math.max(0, (gameNow() - shot.at) / TICK_MS));
  const dx = shot.tx - shot.x, dy = shot.ty - shot.y;
  const u = fire ? t : t < .35 ? .5 - t : .15 + .85 * ((t - .35) / .65) ** 2;
  const x = shot.x + dx * u - ox, y = shot.y + dy * u - oy;
  const arc = fire ? 4 * Math.min(54, 12 + Math.hypot(dx, dy) * .25) : 0;
  if (pj) applyRow(ctx, pj, y + 10 + (fire ? 28 * u : -2 * u));
  ctx.save();
  ctx.translate(x, y - arc * u * (1 - u));
  ctx.rotate(Math.atan2(dy - arc * (1 - 2 * u), dx));
  if (fire) torch(ctx);
  else ram(ctx);
  ctx.restore();
  if (pj) applyScreen(ctx, pj);
}
