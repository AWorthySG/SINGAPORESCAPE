import { shotLift } from './airdepth.js';

const INK = '#22304a';

/** A brief glimpse of the tip as it strikes, in the arrow's own palette. */
export function drawArrowContact(ctx, shot, x, y, look, calm) {
  const fade = shot.life / shot.contact;
  const travel = calm ? 0 : 1 - fade;
  const bolt = shot.crossbow;
  // At the end of a lob the nose points down its arc. A bolt stays on its line.
  const headingY = shot.ey - shot.y + Math.PI * shotLift(shot, .5);
  const back = bolt ? -4.5 : -6;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(headingY, shot.ex - shot.x));
  ctx.scale(look.size, look.size);
  ctx.globalAlpha *= fade;
  ctx.lineCap = ctx.lineJoin = 'round';

  // Leave a sliver of shaft behind the contact. It shortens as the tip fades.
  ctx.beginPath();
  ctx.moveTo(back - (bolt ? 3 : 5) * (1 - travel * .6), 0);
  ctx.lineTo(back + 1, 0);
  ctx.strokeStyle = INK;
  ctx.lineWidth = bolt ? 2.5 : 2;
  ctx.stroke();
  ctx.strokeStyle = look.shaft;
  ctx.lineWidth = bolt ? 1.3 : 1;
  ctx.stroke();

  // The tip is edge-on at the point of contact, with a single lit bevel.
  const edge = bolt ? 1.2 : 1.7;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(back, -edge);
  ctx.lineTo(back + 1.2, 0);
  ctx.lineTo(back - .35, edge * .64);
  ctx.closePath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = .9;
  ctx.stroke();
  ctx.fillStyle = look.head;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(back + .6, -.85);
  ctx.lineTo(-.5, -.15);
  ctx.lineTo(1.2 + travel, -1.35 - travel * 2);
  ctx.strokeStyle = look.trail;
  ctx.lineWidth = .9;
  ctx.stroke();

  if (!calm) {
    // Flecks kick back along the path, a tighter scatter for the shorter bolt.
    const spread = 2.5 + travel * (bolt ? 4 : 6);
    const drift = 5 + travel * (bolt ? 4 : 6);
    ctx.beginPath();
    ctx.moveTo(-drift - 3, -spread - 1);
    ctx.quadraticCurveTo(-drift - 1, -spread - 1.6, -drift + 1, -spread + 1.1);
    ctx.lineTo(-drift - 1.3, -spread + .6);
    ctx.closePath();
    ctx.moveTo(-drift * .82 - 1, spread * .78 + 1.2);
    ctx.lineTo(-drift * .82 + 2, spread * .78 - .6);
    ctx.lineTo(-drift * .82 + .2, spread * .78 + 1.25);
    ctx.closePath();
    ctx.fillStyle = look.fletch;
    ctx.fill();
  }
  ctx.restore();
}
