// A living town's two small pictures (src/game/townlife.js keeps the hours):
//
// - Stall shutters: a corrugated roller shutter over a stall's window, rolled
//   up as the stall keeper arrives at dawn and pulled half down at night. Only
//   ever half: the stall still works after dark, so its goods stay in view.
// - Night lamps: the townsfolk who keep their post all night (shopkeepers, the
//   banker, tutors and quest givers) hold a little paper lantern with a warm
//   glow, so you can find them in the dark.
//
// Both are a few path calls on top of art already drawn; the glow is one baked
// sprite. Headless runs (no document) draw the shutter and lantern but no glow.
import { shutterAt, isEssential } from '../game/townlife.js';

const INK = '#22304A';
// The window of a stall picture (obj-stall_*, 56x50 standing 16px below the
// tile's centre): between the awning's scalloped edge and the counter.
const WIN = { x: -17, w: 34, top: -16, h: 13 };
const COVER = 0.7;   // the share of the window a night shutter hides

/** Draw a stall's shutter for the hour (nothing in daytime). */
export function drawStallShutter(ctx, obj, cx, cy, hour) {
  if (obj.def?.type !== 'stall') return false;
  const k = shutterAt(hour);
  if (k <= 0.01) return false;
  const h = WIN.h * COVER * k, x = cx + WIN.x, y = cy + WIN.top;
  ctx.save();
  if (obj.depleted) ctx.globalAlpha *= 0.5;   // a spent stall fades back with its picture
  ctx.lineJoin = 'round';
  // The slats: pale steel with a darker line every 2.5px, and a navy edge.
  ctx.fillStyle = '#C3CDD9';
  ctx.fillRect(x, y, WIN.w, h);
  ctx.strokeStyle = 'rgba(34,48,74,.35)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (let sy = y + 2.5; sy < y + h - 0.5; sy += 2.5) { ctx.moveTo(x + 0.5, sy); ctx.lineTo(x + WIN.w - 0.5, sy); }
  ctx.stroke();
  // The bottom bar and its little handle.
  ctx.fillStyle = '#8E9CB0';
  ctx.fillRect(x, y + h - 1.6, WIN.w, 1.6);
  ctx.fillStyle = INK;
  ctx.fillRect(cx - 2, y + h - 0.4, 4, 1.2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, WIN.w, h);
  ctx.restore();
  return true;
}

let glow = null;
function glowSprite() {
  if (glow !== null) return glow;
  glow = false;
  if (typeof document === 'undefined') return glow;
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const g = c.getContext('2d');
  if (!g) return glow;
  const grd = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  grd.addColorStop(0, 'rgba(255,214,140,.75)');
  grd.addColorStop(0.45, 'rgba(255,170,90,.28)');
  grd.addColorStop(1, 'rgba(255,150,70,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 48, 48);
  glow = c;
  return glow;
}

/** How much someone holds a night lamp at darkness `night` (0 noon .. 1 midnight). */
export function lampFor(n, night) {
  if (night < 0.5 || !n.alive || n.isMoving || !isEssential(n)) return 0;
  return Math.min(1, (night - 0.5) / 0.15);
}

/** A little paper lantern held at their side, with a warm glow, after dark. */
export function drawNightLamp(ctx, n, cx, cy, night, time, calm) {
  const a = lampFor(n, night);
  if (a <= 0) return false;
  const side = (n.faceX || n.facing?.dx || 1) < 0 ? -1 : 1;
  const sway = calm ? 0 : Math.sin(time * 0.0024 + n.x * 1.7 + n.y) * 0.12;
  // Held out on a short stick at hand height, a little in front of them.
  const hx = cx + side * 10, hy = cy + 2;
  ctx.save();
  ctx.globalAlpha *= a;
  const g = glowSprite();
  if (g) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= 0.85;
    ctx.drawImage(g, hx - 24, hy - 18, 48, 48);
    ctx.restore();
  }
  ctx.translate(hx, hy - 5);
  ctx.rotate(sway);
  ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-side * 3, -3); ctx.lineTo(0, 0); ctx.lineTo(0, 2); ctx.stroke();   // the stick and its string
  // The lantern: a red paper ball with gold caps.
  ctx.fillStyle = '#E2475A';
  ctx.beginPath(); ctx.ellipse(0, 6, 3.4, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,226,150,.85)';
  ctx.beginPath(); ctx.ellipse(-0.8, 5.4, 1.2, 2.2, 0, 0, Math.PI * 2); ctx.fill();   // lit from inside
  ctx.fillStyle = '#F5B82E';
  ctx.fillRect(-2, 1.6, 4, 1.4); ctx.fillRect(-2, 9.4, 4, 1.4);
  ctx.restore();
  return true;
}
