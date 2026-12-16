import { roundLook } from '../data/roundLooks.js';
import { fxGlow } from './fxdepth.js';
import { easeOut, smooth } from './motionkit.js';

// The outer silhouette and bright inlay fit a 16px square. The wake is
// drawn along the shot, tail (0) to tip (10), with heights in pixels.
// Keep the inlays broad enough to read even on a Pistoler's short streak.
function rays(count, inner, outer = 8) {
  const points = [];
  for (let i = 0; i < count * 2; i++) {
    const r = i % 2 ? inner : outer, a = i * Math.PI / count;
    points.push(r * Math.cos(a), r * Math.sin(a));
  }
  return points;
}

const MARKS = {
  plain: {
    body: rays(10, 5, 5), inlay: [-3,-1, 0,-4, 3,-1, 0,0],
    wake: [0,0, 10,0],
  },
  ring: {
    body: rays(10, 7, 7), inlay: rays(10, 5.4, 5.4), inset: rays(8, 3, 3),
    wake: [0,0, 3,0, 4,-2, 5,0, 4,2, 3,0, 10,0],
  },
  rivet: {
    body: [-7,-5, -5,-7, 5,-7, 7,-5, 7,5, 5,7, -5,7, -7,5],
    inlay: [-5,-5, 5,-5, 3,-2, -2,-2, -2,3, -5,5],
    wake: [0,0, 3,0, 3,-2, 5,-2, 5,2, 7,2, 7,0, 10,0],
  },
  fin: {
    body: [-8,-7, 3,-3, 8,0, 3,3, -8,7, -3,0],
    inlay: [-5,-5, 6,0, 1,0, -3,-1], inset: [-5,0, 4,0, -5,3],
    wake: [0,-2, 8,-1, 10,0, 8,1, 0,2],
  },
  crescent: {
    body: [-6,-7, 0,-7, 5,-5, 7,0, 5,5, 0,7, -6,7, -1,4, 1,0, -1,-4],
    inlay: [-3,-6, 1,-6, 5,-3, 6,0, 4,3, 4,0, 2,-3],
    wake: [0,0, 2,-2, 4,-2, 6,2, 8,2, 10,0],
  },
  chevron: {
    body: [-8,-7, -3,-7, 2,-3, 2,-7, 8,0, 2,7, 2,3, -3,7, -8,7, -2,0],
    inlay: [-6,-6, 2,0, -6,6, -1,0],
    wake: [0,0, 3,0, 2,-2, 5,0, 4,-2, 7,0, 10,0],
  },
  diamond: {
    body: [-8,0, 0,-8, 8,0, 0,8], inlay: [-6,0, 0,-6, 6,0, 0,6], inset: [-3,0, 0,-3, 3,0, 0,3],
    wake: [0,0, 2,0, 4,-3, 6,0, 4,3, 2,0, 6,0, 10,0],
  },
  shard: {
    body: [-8,-4, 0,-7, 8,0, -2,8, -1,2, -7,4, -4,0],
    inlay: [-5,-4, 0,-6, 5,-1, -1,-2], inset: [-1,-2, 5,0, 0,4],
    wake: [0,0, 4,-3, 3,0, 7,3, 6,-1, 10,0],
  },
  spiral: {
    body: [-8,-4, -5,-4, -1,-7, 4,-6, 7,-3, 8,1, 5,6, 0,7, -5,6, -8,2, -5,2],
    inlay: [-7,1, -4,-5, 1,-6, 5,-3, 5,2, 2,5, -3,4, -4,0, 0,-3, 2,0, -1,0, -1,2, 2,2, 3,-2, 0,-4, -3,-3],
    wake: [0,0, 2,2, 5,1, 6,-2, 4,-3, 3,-1, 5,0, 10,0],
  },
  leaf: {
    body: [-8,4, -5,-3, -1,-6, 8,-6, 6,1, 2,5, -4,6],
    inlay: [-6,4, 3,-3, 0,-5, 7,-5, 5,1, 4,-1],
    wake: [0,0, 3,1, 2,-2, 5,0, 7,-1, 5,3, 10,0],
  },
  star: {
    body: rays(4, 4), inlay: rays(4, 1.7, 6.2),
    wake: [0,0, 3,0, 4,-3, 5,0, 4,3, 4,0, 10,0],
  },
  prism: {
    body: [-8,0, -4,-7, 3,-6, 8,0, 3,6, -4,7],
    inlay: [-7,0, -3,-6, 0,0, 6,0, 3,5, 0,0, -3,5], inset: [0,0, 2,-5, 6,0],
    wake: [0,0, 3,-2, 6,2, 9,-2, 10,0, 8,2, 5,-2, 2,2],
  },
  sun: {
    body: rays(10, 5), inlay: rays(8, 4, 4),
    wake: [0,0, 2,0, 3,-2, 4,2, 5,-2, 6,2, 7,0, 10,0],
  },
  wing: {
    body: [-8,-8, 1,-6, 8,0, 1,6, -8,8, -5,4, -8,3, -3,0, -8,-3, -5,-4],
    inlay: [-6,-7, 2,-4, 6,0, 2,4, -6,7, 1,2, 2,0, 1,-2],
    wake: [0,-3, 4,-2, 2,-4, 7,-2, 10,0, 7,2, 2,4, 4,2, 0,3],
  },
  flame: {
    body: [-8,-2, -4,-2, -6,-7, 0,-4, 0,-7, 6,-4, 8,0, 6,4, 1,7, -1,4, -7,6, -4,2],
    inlay: [-4,0, 1,0, 1,-4, 5,-2, 6,1, 3,4, 0,3],
    wake: [0,0, 4,-1, 2,-3, 7,-1, 10,0, 4,3, 5,1, 0,0],
  },
  snow: {
    body: rays(6, 3), inlay: rays(6, 1.2, 7),
    wake: [0,0, 5,0, 4,-3, 6,3, 5,0, 4,3, 6,-3, 5,0, 10,0],
  },
  bolt: {
    body: [-8,2, 1,-8, 0,-2, 8,-2, -2,8, 0,2],
    inlay: [-5,1, 0,-5, -1,-1, 6,-1, 0,4, 2,1],
    wake: [0,0, 4,-3, 3,1, 7,-1, 6,3, 10,0],
  },
};

function polygon(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
}

export function drawRoundIcon(ctx, roundId, x, y, size) {
  const look = roundLook(roundId), mark = MARKS[look.shape];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 19.2, size / 19.2); // 16px design plus the 3.2px outline
  ctx.lineJoin = 'round';
  polygon(ctx, mark.body);
  ctx.lineWidth = 3.2; ctx.strokeStyle = look.edge; ctx.stroke();
  ctx.fillStyle = look.colour; ctx.fill();
  polygon(ctx, mark.inlay);
  ctx.fillStyle = look.light; ctx.fill();
  if (mark.inset) {
    polygon(ctx, mark.inset);
    ctx.fillStyle = look.edge; ctx.fill();
  }
  ctx.restore();
}

export function drawRoundFlight(ctx, shot, t, x, y, detail, calm, accent) {
  const look = roundLook(shot.roundId), wake = MARKS[look.shape].wake;
  const rifle = shot.gun === 'rifle', carbine = shot.gun === 'service_carbine';
  const dx = shot.ex - shot.x, dy = shot.ey - shot.y;
  const length = Math.hypot(dx, dy) * Math.min(t, rifle ? .6 : carbine ? .36 : .22);
  const size = rifle ? 15 : carbine ? 12 : 11;
  const width = rifle ? 2.5 : 1.7;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(dy, dx));
  if (length > 1) {
    ctx.lineCap = ctx.lineJoin = 'round';
    const alpha = ctx.globalAlpha;
    // Limit the patterned section to the front of a long tracer. Its
    // straight tail still reaches back along the exact path of the shot.
    const span = Math.min(length, rifle ? 60 : 40);
    const height = Math.min(1, span / 24) * (rifle ? 1.25 : 1);
    ctx.beginPath();
    ctx.moveTo(-length, length > span ? 0 : wake[1] * height);
    if (length > span) ctx.lineTo(-span, wake[1] * height);
    for (let i = 2; i < wake.length; i += 2) ctx.lineTo((wake[i] / 10 - 1) * span, wake[i + 1] * height);
    if (accent) {
      ctx.globalAlpha = alpha * .36; ctx.strokeStyle = accent.colour;
      ctx.lineWidth = width + 4; ctx.stroke();
    }
    ctx.globalAlpha = alpha * .75; ctx.strokeStyle = look.edge; ctx.lineWidth = width + 1.6; ctx.stroke();
    ctx.globalAlpha = alpha; ctx.strokeStyle = look.colour; ctx.lineWidth = width; ctx.stroke();
    if (detail && !calm) {
      ctx.strokeStyle = look.light; ctx.lineWidth = width * .38; ctx.stroke();
      fxGlow(ctx, 0, 0, size, size, look.colour, .4);
    }
  }
  drawRoundIcon(ctx, shot.roundId, 0, 0, size);
  ctx.restore();
}

// The short-lived seal is separate from damage sparks and elemental procs.
// It also reads at point-blank range, where the flight itself is suppressed.
export function drawRoundImpact(ctx, hit, t, x, y, detail, calm) {
  if (hit.landed === false || t >= 1) return;
  const look = roundLook(hit.roundId);
  const size = hit.gun === 'rifle' ? 21 : 16;
  const spread = easeOut(t);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= 1 - smooth((t - .35) / .65);
  if (detail && !calm) {
    fxGlow(ctx, 0, 0, size, size, look.colour, .6 * (1 - t));
    ctx.save();
    ctx.fillStyle = look.light; ctx.strokeStyle = look.edge; ctx.lineWidth = .8;
    const r = size * (.34 + .48 * spread), h = 4 * (1 - t);
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      ctx.moveTo(r, -1.4); ctx.lineTo(r + h, 0); ctx.lineTo(r, 1.4);
      ctx.closePath();
      ctx.rotate(Math.PI / 2);
    }
    ctx.stroke(); ctx.fill();
    ctx.restore();
  }
  drawRoundIcon(ctx, hit.roundId, 0, 0, size * (calm ? 1 : .75 + .35 * spread));
  ctx.restore();
}
