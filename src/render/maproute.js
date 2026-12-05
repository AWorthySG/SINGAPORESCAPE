const ROUTE_INK = '#173449';
const ROUTE_COLOUR = '#83f4ff';

/** The player consumes this queue as each walking leg progresses. */
export function walkingRoute(player) {
  return player.alive && !player.stick && player.action?.type !== 'attack' && player.path?.length ? player.path : null;
}

export function drawWalkingRoute(ctx, player, projectX, projectY, lineWidth = 3) {
  const path = walkingRoute(player);
  if (!path) return;

  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(projectX(player.fx ?? player.x), projectY(player.fy ?? player.y));
  for (const point of path) ctx.lineTo(projectX(point.x), projectY(point.y));
  ctx.strokeStyle = ROUTE_INK;
  ctx.lineWidth = lineWidth + 2;
  ctx.stroke();
  ctx.strokeStyle = ROUTE_COLOUR;
  ctx.lineWidth = lineWidth;
  ctx.stroke();

  const end = path.at(-1);
  ctx.beginPath();
  ctx.arc(projectX(end.x), projectY(end.y), lineWidth + 1, 0, Math.PI * 2);
  ctx.fillStyle = ROUTE_COLOUR;
  ctx.fill();
  ctx.strokeStyle = ROUTE_INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}
