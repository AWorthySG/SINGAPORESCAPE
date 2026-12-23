// A mint square marks the actual nine trigger tiles. Keep it on the road
// layer, underneath both actors and red attack warnings.
import { TILE } from '../config.js';

export function drawRaidMarker(ctx, point, ox, oy) {
  if (!point || point.done) return;
  ctx.save();
  ctx.translate((point.x + .5) * TILE - ox, (point.y + .5) * TILE - oy);
  const ink = '#123338', mint = '#7fffc9', gold = '#ffda64';
  const r = 1.5 * TILE - 2;
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.fillStyle = '#0db49342';
  ctx.fillRect(-r, -r, 2*r, 2*r);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  ctx.strokeRect(-r, -r, 2*r, 2*r);
  ctx.strokeStyle = mint;
  ctx.lineWidth = 2;
  ctx.strokeRect(-r, -r, 2*r, 2*r);
  if (point.progress) {
    ctx.fillStyle = '#55ffc96b';
    ctx.fillRect(-r, r - 2*r*point.progress, 2*r, 2*r*point.progress);
  }
  ctx.beginPath();
  ctx.arc(0, 0, 19, 0, 2 * Math.PI);
  ctx.fillStyle = ink;
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = ctx.fillStyle = gold;
  if (point.kind === 'hold') {
    // Hourglass
    ctx.beginPath();
    ctx.moveTo(-8, -10); ctx.lineTo(8, -10);
    ctx.lineTo(-8, 10); ctx.lineTo(8, 10); ctx.closePath(); ctx.stroke();
    ctx.fillRect(-4, point.entered === null ? -8 : 6, 8, 2);
  } else if (point.kind === 'link') {
    ctx.font = '900 18px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(point.progress ? '2/2' : '1/2', 0, 1);
  } else {
    // Release lever
    ctx.fillRect(-10, 6, 20, 4);
    ctx.beginPath(); ctx.moveTo(-4, 6); ctx.lineTo(5, -8); ctx.stroke();
    ctx.beginPath(); ctx.arc(5, -8, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
