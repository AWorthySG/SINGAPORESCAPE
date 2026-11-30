// Orchid Breeding's drawn pictures (no painted ones yet): an orchid pot (a clay
// pot of charcoal chunks, its orchid growing in stages: leaves, then a flower
// spike, then sprays of flowers in the orchid's own colours, swaying a little)
// and the board stand-in. Sticker style: navy ink #22304A, pastel fills. A
// dozen paths a pot at most, so a full orchid house stays cheap.
import { ORCHID_BY_ID } from '../data/orchids.js';

const INK = '#22304A';
export const ORCHID_POT_BOX = [30, 40, 12];

/** A potted orchid's stage: 0 empty, 1 leaves, 2 a flower spike, 3 in bloom. */
export function orchidStage(obj) {
  if (!obj?.kind) return 0;
  if (!(obj.growLeft > 0)) return 3;
  const k = obj.growTotal ? 1 - obj.growLeft / obj.growTotal : 0;
  return k >= 0.55 ? 2 : 1;
}

// An ellipse as its own sub-path (ellipse() on its own would join it to the last with a line).
function ell(ctx, x, y, rx, ry, rot) {
  ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot));
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}

function flower(ctx, x, y, r, petal, lip) {
  ctx.fillStyle = petal; ctx.strokeStyle = INK; ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
    ell(ctx, x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * 0.62, r * 0.42, a);
  }
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = lip;
  ctx.beginPath(); ctx.ellipse(x, y + r * 0.35, r * 0.45, r * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

const SCALE = 1.45;   // drawn small and scaled up round its foot: a pot reads at a glance beside the hero
/** An orchid pot with its front at (cx, cy + foot), at `time` ms (the bloom sways). */
export function drawOrchidPot(ctx, obj, cx0, cy0, time = 0) {
  const foot = ORCHID_POT_BOX[2];
  ctx.save();
  ctx.translate(cx0, cy0 + foot);
  ctx.scale(SCALE, SCALE);
  const cx = 0, cy = -foot;
  ctx.fillStyle = 'rgba(34,48,74,0.18)';
  ctx.beginPath(); ctx.ellipse(cx, cy + foot, 11, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  const stage = orchidStage(obj), o = ORCHID_BY_ID[obj?.kind];
  // Leaves first, behind the pot's rim: broad straps, more and longer as it grows.
  if (stage) {
    ctx.fillStyle = '#6ab04a'; ctx.strokeStyle = INK; ctx.lineWidth = 0.9;
    const L = stage === 1 ? 7 : 10;
    ctx.beginPath();
    ell(ctx, cx - 5, cy - 1, L, 2.6, -0.45);
    ell(ctx, cx + 5, cy - 1, L, 2.6, 0.45);
    if (stage > 1) ell(ctx, cx, cy - 3, 2.6, L * 0.8, 0);
    ctx.fill(); ctx.stroke();
  }
  // The flower spike, arching, and in bloom its flowers along it.
  if (stage >= 2 && o) {
    const sway = stage === 3 ? Math.sin(time / 900 + (obj.x || 0) * 1.7) * 1.4 : 0;   // (time 0 in low graphics: still)
    const tip = { x: cx + 7 + sway, y: cy - 20 };
    ctx.strokeStyle = '#4a8a3a'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx, cy - 2); ctx.quadraticCurveTo(cx - 1, cy - 18, tip.x, tip.y); ctx.stroke();
    if (stage === 3) {
      for (const [t, r] of [[0.45, 3.6], [0.72, 3.9], [1, 3.4]]) {
        // A point on the spike's curve at t.
        const u = 1 - t, x = u * u * cx + 2 * u * t * (cx - 1) + t * t * tip.x, y = u * u * (cy - 2) + 2 * u * t * (cy - 18) + t * t * tip.y;
        flower(ctx, x, y, r, o.petal, o.lip);
      }
    } else {
      ctx.fillStyle = '#b8d88a'; ctx.strokeStyle = INK; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.ellipse(tip.x, tip.y, 1.8, 2.4, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
  // The clay pot, its rim, and the charcoal chunks it holds.
  ctx.fillStyle = '#d8845a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(cx - 8, cy + 1); ctx.lineTo(cx + 8, cy + 1); ctx.lineTo(cx + 6, cy + foot - 1); ctx.lineTo(cx - 6, cy + foot - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8a070';
  ctx.beginPath(); ctx.rect(cx - 9, cy - 1, 18, 3.4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a3f4a';
  for (const [dx, dy] of [[-5, -1.4], [-1.5, -2], [2.5, -1.6], [5.5, -1.2]]) { ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, 1.6, 1, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
