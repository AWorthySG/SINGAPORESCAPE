// How a Wind spell flies: not a ball but a gust. Two or three curved streaks
// of mint and white air, thin at the tail and swelling towards the front,
// ripple and curl along the line of the throw; the leading one curls over into
// a little hook of wind (the gust's soft leading wisp), and on high graphics a
// leaf and a couple of dust motes tumble along behind. Its hit, a gust that
// spirals out and unwinds, is the pool's 'gust' piece (combatfx.js), named by
// Wind's entry in elementfx.js.
//
// The streaks follow the spell's own path (fxdepth.js spellPose, so the lob,
// its shadow and its light still line up) and wave across it. Everything is a
// few filled ribbons and arcs a frame, built in fixed buffers made once, so a
// fast caster's dozen gusts allocate nothing. Low graphics keeps two plain
// streaks and the wisp; Reduce motion keeps the curl still and gentler.
import { fxGlow, spellPose } from './fxdepth.js';

const INK = '#22304A';
const EDGE = '#7fd6ac';      // the deeper mint along a streak's edge
const WHITE = '#ffffff';
const LEAF = '#8fd18a';
const N = 9;                 // points along each streak
const _p = {};
const _cx = new Float32Array(N), _cy = new Float32Array(N), _w = new Float32Array(N);

/** One streak's tapering ribbon from the centre line in _cx/_cy and the widths
 *  in _w, across the normal (nx, ny). */
function ribbon(ctx, nx, ny) {
  ctx.beginPath();
  for (let j = 0; j < N; j++) {
    const h = _w[j] / 2, x = _cx[j] + nx * h, y = _cy[j] + ny * h;
    if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  for (let j = N - 1; j >= 0; j--) { const h = _w[j] / 2; ctx.lineTo(_cx[j] - nx * h, _cy[j] - ny * h); }
  ctx.closePath();
}

/** Stroke the centre line from point `a` to point `b`. */
function spine(ctx, a, b) {
  ctx.beginPath(); ctx.moveTo(_cx[a], _cy[a]);
  for (let j = a + 1; j <= b; j++) ctx.lineTo(_cx[j], _cy[j]);
  ctx.stroke();
}

/**
 * Draw a Wind spell `t` (0..1) of the way through its flight. `detail`: high
 * graphics (ink edges, highlights, the third streak, motes and a soft glow);
 * `calm`: Reduce motion; `accent`: the caster's class accent ({ colour }) or
 * null, worn as a faint wash under the leading streak.
 */
export function drawWindShot(ctx, shot, t, ox, oy, detail, calm, accent = null) {
  const k = shot.crit ? 1.4 : 1;
  const ddx = shot.ex - shot.x, ddy = shot.ey - shot.y, dist = Math.hypot(ddx, ddy) || 1;
  const dx = ddx / dist, dy = ddy / dist, nx = -dy, ny = dx;
  const span = Math.min(0.55, (36 * k) / dist);    // a streak's length, as a share of the flight
  const fade = t > 0.82 ? Math.max(0, (1 - t) / 0.18) : 1;   // the gust thins as it reaches the foe
  const swirl = calm ? 0 : t * 10;                 // the ripple running down each streak
  const amp = (calm ? 2 : 4.2) * k;                // how far it waves across the line
  const streaks = detail ? 3 : 2;
  const col = shot.color || '#bfe8d0';
  const alpha = ctx.globalAlpha;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  let hx = 0, hy = 0;
  for (let i = 0; i < streaks; i++) {
    const head = t - i * 0.07;
    if (head <= 0) continue;
    const tail = Math.max(0, head - span * (1 - i * 0.18));
    const lane = (i === 0 ? 0 : i === 1 ? -3.6 : 3.4) * k;   // side by side across the line
    const wmax = (i === 0 ? 4.4 : 3) * k;
    for (let j = 0; j < N; j++) {
      const s = j / (N - 1);                       // 0 at the tail, 1 at the head
      spellPose(shot, tail + (head - tail) * s, _p);
      const wave = Math.sin(s * 5.2 + i * 2.1 - swirl) * amp * Math.sin(s * Math.PI * 0.9 + 0.15);
      _cx[j] = _p.x - ox + nx * (lane + wave);
      _cy[j] = _p.y - oy + ny * (lane + wave);
      // Thin at the tail, fullest two-thirds along, to a point at the head.
      _w[j] = wmax * Math.sin(Math.PI * s ** 1.6) * fade;
    }
    if (i === 0) { hx = _cx[N - 1]; hy = _cy[N - 1]; }
    if (accent && i === 0) {
      ctx.globalAlpha = alpha * 0.22 * fade; ctx.strokeStyle = accent.colour; ctx.lineWidth = wmax + 2.5;
      spine(ctx, 1, N - 2);
    }
    ribbon(ctx, nx, ny);
    ctx.globalAlpha = alpha * (i === 0 ? 0.95 : 0.8) * fade;
    ctx.fillStyle = i === 0 ? col : i === 1 ? EDGE : '#e6fff3';
    ctx.fill();
    if (detail) {
      ctx.globalAlpha = alpha * 0.55 * fade; ctx.strokeStyle = INK; ctx.lineWidth = 0.7; ctx.stroke();
      ctx.globalAlpha = alpha * 0.85 * fade; ctx.strokeStyle = WHITE; ctx.lineWidth = 0.8 * k;
      spine(ctx, 3, N - 2);
    }
  }
  if (t > 0) {
    // The leading wisp: the front streak curls over into an open hook of air.
    const r = 3.8 * k, turn = calm ? 0 : t * 7;
    const cx = hx - dx * r * 0.4 + nx * r, cy = hy - dy * r * 0.4 + ny * r;
    const a0 = Math.atan2(-ny, -nx) + turn;
    ctx.globalAlpha = alpha * fade;
    if (detail) {
      fxGlow(ctx, cx, cy, 12 * k, 9 * k, col, 0.55 * fade);
      ctx.globalAlpha = alpha * 0.6 * fade; ctx.strokeStyle = INK; ctx.lineWidth = 2.8 * k;
      ctx.beginPath(); ctx.arc(cx, cy, r, a0, a0 + 4.2); ctx.stroke();
      ctx.globalAlpha = alpha * fade;
    }
    ctx.strokeStyle = col; ctx.lineWidth = 1.8 * k;
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, a0 + 4.2); ctx.stroke();
    ctx.strokeStyle = WHITE; ctx.lineWidth = 0.9 * k;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.55, a0 + 1, a0 + 4.6); ctx.stroke();
  }
  if (detail) {
    // A leaf and two dust motes tumbling along in the gust's wake.
    for (let m = 0; m < 3; m++) {
      const u = t - span * (0.35 + m * 0.22);
      if (u <= 0) continue;
      spellPose(shot, u, _p);
      const bob = Math.sin(t * 14 + m * 2.3) * amp * 1.5;
      const x = _p.x - ox + nx * bob, y = _p.y - oy + ny * bob;
      ctx.globalAlpha = alpha * 0.9 * fade;
      ctx.fillStyle = m ? '#f2fff8' : LEAF; ctx.strokeStyle = INK; ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.ellipse(x, y, m ? 1.2 : 2.2, m ? 1.2 : 1, calm ? 0.6 : t * 12 + m, 0, Math.PI * 2);
      ctx.fill(); if (!m) ctx.stroke();
    }
  }
  ctx.restore();
}
