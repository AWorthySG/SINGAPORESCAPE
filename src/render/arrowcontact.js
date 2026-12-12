/** The arrow's arrival uses the same palette and clock as its flight. */
export function drawArrowContact(ctx, shot, x, y, look, calm) {
  const fade = shot.life / shot.contact;
  const travel = calm ? 0 : 1 - fade;
  const tip = 5 + travel * 5;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(shot.ey - shot.y, shot.ex - shot.x));
  ctx.globalAlpha *= fade;
  // A tight diamond reads against a busy sprite even on low graphics.
  ctx.beginPath();
  ctx.moveTo(tip, 0);
  ctx.lineTo(0, -3.5);
  ctx.lineTo(-tip * .65, 0);
  ctx.lineTo(0, 3.5);
  ctx.closePath();
  ctx.fillStyle = look.head;
  ctx.fill();
  ctx.strokeStyle = '#22304a';
  ctx.lineWidth = 1;
  ctx.stroke();

  if (!calm) {
    // Short tapered flecks follow the path of the shot, then fade in place.
    const side = 3 + travel * 7;
    const reach = 7 + travel * (shot.crossbow ? 7 : 12);
    ctx.beginPath();
    ctx.moveTo(1, -2);
    ctx.lineTo(reach, -side);
    ctx.lineTo(5, -2 - side * .45);
    ctx.closePath();
    ctx.moveTo(2, 2);
    ctx.lineTo(reach * .84, side);
    ctx.lineTo(6, 2 + side * .4);
    ctx.closePath();
    ctx.fillStyle = look.trail;
    ctx.fill();
  }
  ctx.restore();
}
