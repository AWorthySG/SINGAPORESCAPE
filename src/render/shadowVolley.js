import { SHADOW_CLONE_X, SHADOW_CLONE_Y } from './actorlight.js';
import { throwArc } from './airdepth.js';
import { fxProgress } from './fxdepth.js';
import { applyRow } from './projection.js';

// A thrown star stays on its original trajectory when the Ninja moves or
// turns. Pin the posed hand once, on the same frame as the weapon release.
function release(e, hands) {
  const grip = e.shotHand === 'off' ? hands?.off : hands?.main;
  const posed = grip?.serial && grip.serial === (e._launchSerial || e.attackSerial);
  const face = posed ? hands.face : e.ex < e.x ? -1 : 1;
  e._throwX = posed ? hands.x + face * grip.x : e.x;
  e._throwY = posed ? hands.y + (hands.bob || 0) + grip.y : e.y;
  e._shadowX = e._throwX + face * SHADOW_CLONE_X;
  e._shadowY = e._throwY + SHADOW_CLONE_Y;
}

function blades(ctx, sx, sy, ex, ey, pj, t, count, shadow, calm, detail) {
  const dx = ex - sx, dy = ey - sy, distance = Math.hypot(dx, dy) || 1;
  // Fan perpendicular to the throw so even a vertical cast stays readable.
  // Both fans converge on the original hit together.
  const wave = calm ? 0 : Math.sin(t * Math.PI);
  const height = throwArc(distance) + (shadow ? 8 : 0);
  const trail = Math.min(t, 18 / distance, .16);
  const tailWave = detail ? Math.sin((t - trail) * Math.PI) : 0;
  const ink = shadow ? '#422072' : '#203352';
  ctx.lineJoin = ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const spread = (i - (count - 1) / 2) * (count > 3 ? 10 : 16) / distance;
    const bendX = -dy * spread, bendY = dx * spread;
    const x = sx + dx * t + bendX * wave, y = sy + dy * t + bendY * wave;
    if (pj) applyRow(ctx, pj, y);
    ctx.save();
    ctx.translate(x, y - height * wave);
    if (detail && t > 0) {
      ctx.beginPath();
      ctx.moveTo(bendX * (tailWave - wave) - dx * trail, (bendY - height) * (tailWave - wave) - dy * trail);
      ctx.lineTo(0, 0);
      ctx.globalAlpha = .62;
      ctx.strokeStyle = shadow ? '#a16af6' : '#a6e6ff';
      ctx.lineWidth = count > 3 ? 2 : 3;
      ctx.stroke();
    }
    if (!calm) ctx.rotate((shadow ? -1 : 1) * 26 * t + i);
    if (count > 3) ctx.scale(.72, .72);
    // Curved blades with a punched centre and a contrasting bevel.
    ctx.globalAlpha = shadow ? .88 : 1;
    ctx.beginPath();
    ctx.moveTo(0, -8); ctx.quadraticCurveTo(0, -4, 3, -2);
    ctx.lineTo(8, 0); ctx.quadraticCurveTo(4, 0, 2, 3);
    ctx.lineTo(0, 8); ctx.quadraticCurveTo(0, 4, -3, 2);
    ctx.lineTo(-8, 0); ctx.quadraticCurveTo(-4, 0, -2, -3);
    ctx.closePath();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.fillStyle = shadow ? '#deb7ff' : '#d7f3ff';
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 1.5, 0, 2 * Math.PI);
    ctx.fillStyle = ink; ctx.fill();
    ctx.restore();
  }
}

// Basic throws share the existing shot and its lifetime. Instant skills
// have a single visual cue for the pair, independent of hit resolution.
export function drawShadowVolley(ctx, e, ox, oy, pj, hands, calm, accents) {
  if (!(e.life > 0)) return;
  if (e._shadowX === undefined) release(e, hands);
  const t = fxProgress(e), detail = accents && !calm;
  const count = detail ? Math.min(7, e.count || 1) : 1;
  const ex = e.ex - ox, ey = e.ey - oy;
  ctx.save();
  blades(ctx, e._shadowX - ox, e._shadowY - oy, ex, ey, pj, t, count, true, calm, detail);
  if (e.type === 'shadowVolley') {
    blades(ctx, e._throwX - ox, e._throwY - oy, ex, ey, pj, t, count, false, calm, detail);
  }
  ctx.restore();
}
