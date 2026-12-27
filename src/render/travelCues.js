// One short dotted line for both cameras. Sample the actual smoothed route
// rather than connecting the player directly to a destination beyond a wall.
import { TILE } from '../config.js';
import { tileLift } from '../game/relief.js';

export function travelCues(game, emit) {
  const p = game.player;
  if (!p.alive || p.quickStep || game.photoMode || game.aim || game.story?.scene || game.cine?.held) return;
  let x = p.fx + .5, y = p.fy + .5;
  if (p.stick) {
    const length = Math.hypot(p.stick.x, p.stick.y);
    if (length < .1) return;
    const dx = p.stick.x / length, dy = p.stick.y / length;
    const reach = (p.vehicleRide ? 1.45 : .81) + .28 * Math.min(1, length);
    emit(x + dx * reach, y + dy * reach, dx, dy, true);
    return;
  }
  if (!p.path?.length || p.path !== game._manualWalk) return;
  let distance = 0;
  for (let i = 0; i < Math.min(p.path.length, 22) && distance < 15; i++) {
    const next = p.path[i];
    const dx = next.x + .5 - x, dy = next.y + .5 - y;
    const len = Math.hypot(dx, dy);
    if (!len) continue;
    // Work backwards from the waypoint to keep the dots planted as the
    // player approaches. The final marker already occupies its own tile.
    const skip = Math.max(i === p.path.length - 1 ? 1 : 0, Math.ceil(distance + len - 15));
    for (let d = len - skip; d > .01 && distance + d >= .83; d -= 1) {
      emit(x + dx * d / len, y + dy * d / len, dx / len, dy / len, false);
    }
    distance += len;
    x = next.x + .5;
    y = next.y + .5;
  }
}

export function drawTravelCues(ctx, game, ox, oy) {
  if (!game.player.stick && game.player.path !== game._manualWalk) return;
  ctx.save();
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.strokeStyle = '#143442';
  travelCues(game, (x, y, dx, dy, arrow) => {
    const cx = x * TILE - ox, cy = y * TILE - oy - tileLift(game.world.relief, Math.floor(x), Math.floor(y));
    ctx.beginPath();
    if (arrow) {
      ctx.moveTo(cx - dx * 7 + dy * 7, cy - dy * 7 - dx * 7);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx - dx * 7 - dy * 7, cy - dy * 7 + dx * 7);
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#a2ffe0';
      ctx.stroke();
    } else {
      ctx.ellipse(cx, cy, 3.4, 2.5, 0, 0, Math.PI * 2);
      ctx.lineWidth = 1.6;
      ctx.fillStyle = '#ffe587';
      ctx.fill();
      ctx.stroke();
    }
  });
  ctx.restore();
}
