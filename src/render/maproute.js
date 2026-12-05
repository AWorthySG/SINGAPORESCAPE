const ROUTE_INK = '#173449';
const ROUTE_COLOUR = '#83f4ff';

/** The player consumes this queue as each walking leg progresses. */
export function walkingRoute(player, destination = null) {
  const travelling = destination || player.action?.type !== 'attack';
  return player.alive && !player.stick && travelling && player.path?.length ? player.path : null;
}

export function drawWalkingRoute(ctx, player, projectX, projectY, lineWidth = 3, destination = null) {
  const path = walkingRoute(player, destination);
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

/** Gold flag for the final destination, distinct from the cyan end of a leg. */
export function drawTravelDestination(ctx, x, y, angle = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ROUTE_INK;
  ctx.fillStyle = '#ffce64';
  ctx.beginPath();
  if (angle !== null) {
    ctx.rotate(angle);
    ctx.moveTo(6, 0);
    ctx.lineTo(-5, -5);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-5, 5);
  } else {
    ctx.moveTo(-3, 6);
    ctx.lineTo(-3, -8);
    ctx.lineTo(7, -8);
    ctx.lineTo(4, -4.5);
    ctx.lineTo(7, -1);
    ctx.lineTo(-3, -1);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
