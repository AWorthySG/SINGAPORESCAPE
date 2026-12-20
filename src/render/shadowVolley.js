import { SHADOW_CLONE_X, SHADOW_CLONE_Y } from './actorlight.js';
import { throwArc } from './airdepth.js';
import { fxGlow, fxProgress } from './fxdepth.js';
import { applyRow } from './projection.js';

// Normal throws still show the equipped item. Active throws carry a
// contrasting edge and core even when motion and trails are turned off.
const STARS = { face: '#1062ac', edge: '#66fff4', core: '#fff09b', ink: '#172453', scale: 2, gap: 36 };
const STORM = { face: '#db421c', edge: '#ffce40', core: '#fff9c1', ink: '#591b41', scale: 1.35, gap: 13 };
const NIGHT = { face: '#5739b7', edge: '#dac2ff', core: '#88fffb', ink: '#27194d', scale: 1.7, gap: 21 };
const ECHO = { face: '#8329be', edge: '#ff9fed', core: '#fff2ac', ink: '#36115d' };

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

function blades(ctx, sx, sy, ex, ey, pj, t, count, shadow, calm, detail, style) {
  const dx = ex - sx, dy = ey - sy, distance = Math.hypot(dx, dy) || 1;
  // Fan perpendicular to the throw so even a vertical cast stays readable.
  // Both fans converge on the original hit together.
  const wave = calm ? 0 : Math.sin(t * Math.PI);
  const height = throwArc(distance) + (shadow ? 8 : 0);
  const trail = Math.min(t, (style ? 40 : 18) / distance, style ? .28 : .16);
  const tailWave = detail ? Math.sin((t - trail) * Math.PI) : 0;
  // Pass the wake through the midpoint of each curved throw. The outer
  // blades bend the most, especially when the target is close to the hand.
  const control = detail ? 2 * Math.sin((t - trail * .5) * Math.PI) - .5 * tailWave - 1.5 * wave : 0;
  const paint = style && shadow ? ECHO : style;
  const ink = paint?.ink || '#422072';
  const size = style ? style.scale * (shadow ? .88 : 1) * (calm ? 1 : .82 + .18 * wave) : 1;
  ctx.lineJoin = ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const spread = (i - (count - 1) / 2) * (style?.gap || 16) / distance;
    const bendX = -dy * spread, bendY = dx * spread;
    const x = sx + dx * t + bendX * wave, y = sy + dy * t + bendY * wave;
    if (pj) applyRow(ctx, pj, y);
    ctx.save();
    ctx.translate(x, y - height * wave);
    if (detail && t > 0) {
      ctx.beginPath();
      ctx.moveTo(bendX * (tailWave - wave) - dx * trail, (bendY - height) * (tailWave - wave) - dy * trail);
      ctx.quadraticCurveTo(bendX * control - dx * trail * .5, (bendY - height) * control - dy * trail * .5, 0, 0);
      if (paint) {
        ctx.globalAlpha = .6;
        ctx.strokeStyle = paint.face;
        ctx.lineWidth = count > 3 ? 5 : 8;
        ctx.stroke();
      }
      ctx.globalAlpha = paint ? .94 : .62;
      ctx.strokeStyle = paint?.edge || '#a16af6';
      ctx.lineWidth = count > 3 ? 1.6 : 3;
      ctx.stroke();
      if (paint && !shadow && (count <= 3 || i === (count >> 1))) {
        fxGlow(ctx, 0, 0, 15 * size, 15 * size, paint.edge, .58 * wave);
      }
    }
    if (!calm) ctx.rotate((shadow !== !!(i % 2) ? -1 : 1) * (style ? 20 : 26) * t + i);
    if (style) ctx.scale(size, size);
    if (paint && detail && !shadow) {
      // A pair of reflections swept round the rotating blade tips.
      ctx.beginPath();
      ctx.arc(0, 0, 8.5, 0, .76);
      ctx.moveTo(-8.5, 0);
      ctx.arc(0, 0, 8.5, Math.PI, Math.PI + .76);
      ctx.strokeStyle = paint.core; ctx.lineWidth = 1; ctx.globalAlpha = wave * .88; ctx.stroke();
    }
    // Curved blades with a punched centre and a contrasting bevel.
    ctx.globalAlpha = shadow ? .88 : 1;
    ctx.beginPath();
    ctx.moveTo(0, -8); ctx.quadraticCurveTo(0, -4, 3, -2);
    ctx.lineTo(8, 0); ctx.quadraticCurveTo(4, 0, 2, 3);
    ctx.lineTo(0, 8); ctx.quadraticCurveTo(0, 4, -3, 2);
    ctx.lineTo(-8, 0); ctx.quadraticCurveTo(-4, 0, -2, -3);
    ctx.closePath();
    ctx.strokeStyle = ink;
    ctx.lineWidth = style ? 1.3 : 1.6;
    ctx.fillStyle = paint?.face || '#deb7ff';
    ctx.fill(); ctx.stroke();
    if (paint) {
      // Four swept facets and a gold centre stay readable at phone size.
      ctx.beginPath();
      ctx.moveTo(0, -7); ctx.lineTo(0, -2); ctx.lineTo(2.3, -2);
      ctx.moveTo(7, 0); ctx.lineTo(2, 0); ctx.lineTo(2, 2.3);
      ctx.moveTo(0, 7); ctx.lineTo(0, 2); ctx.lineTo(-2.3, 2);
      ctx.moveTo(-7, 0); ctx.lineTo(-2, 0); ctx.lineTo(-2, -2.3);
      ctx.fillStyle = paint.edge; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, 2 * Math.PI);
      ctx.fillStyle = ink; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, 1.5, 0, 2 * Math.PI);
    ctx.fillStyle = paint?.core || ink; ctx.fill();
    ctx.restore();
  }
}

// Basic throws share the existing shot and its lifetime. Instant skills
// have a single visual cue for the pair, independent of hit resolution.
export function drawShadowVolley(ctx, e, ox, oy, pj, hands, calm, accents, mirror) {
  if (!(e.life > 0)) return;
  if (e._shadowX === undefined) release(e, hands);
  const t = fxProgress(e), detail = accents && !calm;
  const count = detail ? Math.min(7, e.count || 1) : 1;
  const style = e.type !== 'shadowVolley' ? null
    : e.skill === 'shadow_stars' ? STARS : e.skill === 'thousand_blades' ? STORM : NIGHT;
  const ex = e.ex - ox, ey = e.ey - oy;
  ctx.save();
  if (mirror) blades(ctx, e._shadowX - ox, e._shadowY - oy, ex, ey, pj, t, count, true, calm, detail, style);
  if (style) {
    blades(ctx, e._throwX - ox, e._throwY - oy, ex, ey, pj, t, count, false, calm, detail, style);
  }
  ctx.restore();
}
