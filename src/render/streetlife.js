// Service poses on the painted counter and ticket window. They follow the
// world object's own draw row and never add an actor to the walking grid.
import { drawFx } from './fxart.js';

const crew = new WeakMap();
let portrait;

export function ticketPresence(was, near, dt, still) {
  if (still) return near ? 1 : 0;
  return near ? Math.min(1, was + dt / 470) : Math.max(0, was - dt / 360);
}

export function drawTicketAttendant(ctx, landing, x, y, player, clock, still) {
  if (landing.art !== 'obj-ferry_landing' || typeof Image === 'undefined') return;
  const near = player.alive && Math.max(Math.abs(player.x - landing.x), Math.abs(player.y - landing.y)) <= 3;
  let state = crew.get(landing);
  if (!state) { state = { at: clock, presence: 0 }; crew.set(landing, state); }
  const dt = Math.max(0, clock - state.at);
  state.presence = ticketPresence(state.presence, near, Math.min(60, dt || 16), still);
  state.at = clock;
  if (state.presence <= 0) return;
  if (!portrait) {
    portrait = new Image();
    portrait.src = 'assets/places/ferry-attendant.webp?v=mascot';
  }
  if (!portrait.complete || !portrait.naturalWidth) return;
  const k = 1 - (1 - state.presence) ** 2;
  // The left-hand hatch of the ferry sprite, above the timber sill.
  ctx.save();
  ctx.beginPath(); ctx.rect(x - 17.5, y - 32.5, 11.5, 9.4); ctx.clip();
  const top = y - 32.5 + (1 - k) * 5;
  ctx.globalAlpha *= .96;
  drawFx(ctx, portrait, x - 12 - (1 - k) * 12, top + 6.6, 13.2);
  ctx.restore();
}

const SLIDE_MS = 740;

export function servingPose(age, still) {
  if (age < 0 || age >= SLIDE_MS) return null;
  const k = Math.min(1, age / 410);
  const slide = still ? 1 : 1 - (1 - k) ** 3;
  return { dx: -10 + 23 * slide, dy: slide * 2, alpha: Math.min(1, (SLIDE_MS - age) / 160) };
}

export function drawServedDish(ctx, img, x, y, age, still) {
  const pose = servingPose(age, still);
  if (!pose) return false;
  const cx = x + pose.dx, cy = y - 2 + pose.dy;
  ctx.save();
  ctx.globalAlpha *= pose.alpha;
  ctx.fillStyle = 'rgba(34,48,74,.39)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 1, 7.8, 2.9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fae6ba';
  ctx.beginPath(); ctx.ellipse(cx, cy, 7.2, 2.7, 0, 0, Math.PI * 2); ctx.fill();
  if (img?.complete && img.naturalWidth) drawFx(ctx, img, cx, cy - 3, 14);
  ctx.restore();
  return true;
}
