// Draw on the same projected ground as class fields, below hazard telegraphs.
import { TILE } from '../config.js';
import { tileLift } from '../game/relief.js';
import { jobPosition } from '../game/jobs/index.js';

function stroke(g, ink, width = 2) {
  g.strokeStyle = '#203b4d';
  g.lineWidth = width + 2.1;
  g.stroke();
  g.strokeStyle = ink;
  g.lineWidth = width;
  g.stroke();
}

// Ranges are Chebyshev tile counts. Trace the edges of the last included
// tiles, not a circle through their centres. Lift the dashes individually
// where a slope or stair meets the boundary. No tile gets a solid fill.
function boundary(g, at, relief, ox, oy, radius, point, colour) {
  g.beginPath();
  for (let side = 0; side < 4; side++) {
    const dx = side === 0 ? 1 : side === 2 ? -1 : 0;
    const dy = side === 1 ? 1 : side === 3 ? -1 : 0;
    const arrow = point ? (at.inward ? -1 : 1) : 0;
    for (let n = -radius; n <= radius; n++) {
      const x = at.x + dx * radius - dy * n;
      const y = at.y + dy * radius + dx * n;
      const px = (x + .5 + dx * .5) * TILE - ox;
      const py = (y + .5 + dy * .5) * TILE - oy - tileLift(relief, x, y);
      const half = n === 0 && arrow ? 7 : radius === 6 ? 4 : 8;
      g.moveTo(px + dy * half, py - dx * half);
      if (n === 0 && arrow) g.lineTo(px + dx * 6 * arrow, py + dy * 6 * arrow);
      g.lineTo(px - dy * half, py + dx * half);
    }
  }
  stroke(g, colour, radius === 6 ? 1.4 : 1.9);
}

function tripod(g, colour) {
  // A viewfinder centred on the original Test Flash tile.
  g.beginPath();
  for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
    g.moveTo(dx * 6, dy * 15);
    g.lineTo(dx * 15, dy * 15);
    g.lineTo(dx * 15, dy * 6);
  }
  g.moveTo(5, 0);
  g.arc(0, 0, 5, 0, Math.PI * 2);
  stroke(g, colour, 2.5);
}

function pickup(g, colour) {
  g.beginPath();
  g.moveTo(0, 3);
  g.bezierCurveTo(-20, -14, -5, -26, 4, -20);
  g.bezierCurveTo(14, -14, 6, -3, 0, 3);
  g.closePath();
  g.moveTo(3, -12);
  g.arc(0, -12, 3, 0, Math.PI * 2);
  g.moveTo(-7, 7);
  g.lineTo(7, 7);
  stroke(g, colour, 2.4);
}

export function drawJobPositions(ctx, game, ox, oy) {
  if (game.aim || game.photoMode || game.pvpScene || game.arenaDuel || game.cine?.intro
      || game.backgroundProgress || game.skipPresentation) return;
  const at = jobPosition(game);
  if (!at) return;
  const relief = game.world?.relief;
  const colour = at.ready ? '#8dffd6' : at.kind === 'tripod' ? '#fff3b4' : '#b1eeff';
  ctx.save();
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.globalAlpha *= game.hazards?.length ? .44 : .78;
  if (at.kind === 'signal') {
    boundary(ctx, at, relief, ox, oy, 2, !at.ready, colour);
  } else {
    if (at.kind === 'pickup') {
      // Outside the 3 × 3 centre, inside the 13 × 13 outer edge.
      boundary(ctx, at, relief, ox, oy, 1, !at.ready && !at.inward, colour);
      boundary(ctx, at, relief, ox, oy, 6, at.inward, colour);
    }
    ctx.translate((at.x + .5) * TILE - ox, (at.y + .5) * TILE - oy - tileLift(relief, at.x, at.y));
    if (at.kind === 'tripod') tripod(ctx, colour);
    else pickup(ctx, colour);
  }
  ctx.restore();
}
