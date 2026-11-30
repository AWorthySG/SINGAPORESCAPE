import { PRINT_CAP, RIPPLE_CAP, RIPPLE_LIFE_MS, printFade } from '../game/groundmarks.js';
import { easeOut, smooth } from './motionkit.js';

// Draws the footprints and water rings that game/groundmarks.js remembers.
// Called with the ground layer's context, after the puddles and before anyone
// stands on the ground, so the marks sit under feet and tilt with the depth view.

const TAU = Math.PI * 2;
// Per print kind: the hollow's colour and strength, and the lit rim kicked up
// in front of it (sand holds a crisp edge; mud a wet glint; a wet path neither).
const LOOK = [
  null,
  { fill: '#9c7c4c', a: 0.5, rim: '#fff4da', ra: 0.55 },   // sand
  { fill: '#3b2c1c', a: 0.5, rim: '#d8e9ee', ra: 0.28 },    // mud
  { fill: '#36404c', a: 0.26, rim: null, ra: 0 },           // wet path
];

/**
 * marks: GroundMarks; ox, oy: the view's top-left in world px; vw, vh its size;
 * now: game.playMs; low: low graphics (prints stay, rings go); calm: reduced
 * motion (prints stay, rings go).
 */
export function drawGroundMarks(ctx, marks, ox, oy, vw, vh, now, low, calm) {
  if (!marks) return;
  for (let kind = 1; kind <= 3; kind++) {
    const look = LOOK[kind];
    let begun = false;
    for (let i = 0; i < PRINT_CAP; i++) {
      if (marks.pk[i] !== kind) continue;
      const x = marks.px[i] - ox, y = marks.py[i] - oy;
      if (x < -8 || y < -8 || x > vw + 8 || y > vh + 8) continue;
      const f = printFade(now - marks.pt[i], kind);
      if (f <= 0) continue;
      if (!begun) { ctx.save(); begun = true; }
      // A small shoe: a toe and a heel, along the line of travel, flattened
      // into the ground's perspective.
      const a = marks.pa[i], c = Math.cos(a), s = Math.sin(a), rot = Math.atan2(s * 0.62, c);
      ctx.globalAlpha = look.a * f;
      ctx.fillStyle = look.fill;
      ctx.beginPath();
      ctx.ellipse(x + c * 2.2, y + s * 1.4, 3.3, 2.1, rot, 0, TAU);
      ctx.moveTo(x - c * 3.4 + Math.cos(rot) * 2, y - s * 2.1 + Math.sin(rot) * 2);
      ctx.ellipse(x - c * 3.4, y - s * 2.1, 2, 1.6, rot, 0, TAU);
      ctx.fill();
      if (look.rim && !low) {
        // The rim pushed up just ahead of the toe catches the light.
        ctx.globalAlpha = look.ra * f;
        ctx.strokeStyle = look.rim; ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(x + c * 2.9, y + s * 1.8 - 0.5, 3.3, 2, rot, -1.2, 1.2);
        ctx.stroke();
      }
    }
    if (begun) ctx.restore();
  }
  if (low || calm) { marks.clearRipples(); return; }
  let begun = false;
  for (let i = 0; i < RIPPLE_CAP; i++) {
    if (!marks.rLive[i]) continue;
    const age = now - marks.rt[i];
    if (age >= RIPPLE_LIFE_MS || age < 0) { marks.rLive[i] = 0; continue; }
    const x = marks.rx[i] - ox, y = marks.ry[i] - oy, sz = marks.rs[i];
    if (x < -30 || y < -20 || x > vw + 30 || y > vh + 20) continue;
    if (!begun) { ctx.save(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; begun = true; }
    // Three rings, each a beat behind the last, spreading and thinning out.
    for (let r = 0; r < 3; r++) {
      const k = (age - r * 170) / (RIPPLE_LIFE_MS - 340);
      if (k <= 0 || k >= 1) continue;
      const spread = easeOut(k) * (11 - r * 2.5) * sz;
      ctx.globalAlpha = (1 - smooth(k)) * (0.6 - r * 0.14);
      ctx.beginPath(); ctx.ellipse(x, y, 2 + spread, 1 + spread * 0.42, 0, 0, TAU); ctx.stroke();
    }
  }
  if (begun) ctx.restore();
}
