// Wau Kite-making shows each kite's painted sticker in flight and on the home
// pole. The drawn kite, windsock, bench and pole still appear while art loads.
import { KITE_BY_ID, FLIGHT_TICKS, GUST_AT } from '../data/wau.js';
import { TILE, TICK_MS } from '../config.js';
import { itemIconImage } from './icons.js';
import { kiteHand } from './heroanim.js';

const INK = '#22304A';

/** A wau kite centred at (x, y), `s` px from wing tip to wing tip / 2, tilted `rot`. */
export function drawWau(ctx, kite, x, y, s, rot = 0) {
  const k = KITE_BY_ID[kite];
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  const picture = k && itemIconImage(kite);
  if (picture?.complete && picture.naturalWidth) {
    // The kite fills about 82% of its icon. Centre the canopy at the string's
    // anchor so the painted kite still hangs from the same clip on the pole.
    const w = 2 * s / 0.82, h = w * picture.naturalHeight / picture.naturalWidth;
    ctx.drawImage(picture, -w / 2, -h * 0.42, w, h);
    ctx.restore();
    return;
  }
  const [body, wings, trim] = k?.colours || ['#f2c46a', '#e8763a', '#f8f0d8'];
  ctx.scale(s / 10, s / 10);
  ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.lineJoin = 'round';
  // Wings: two swept curves from the spine.
  ctx.fillStyle = wings;
  ctx.beginPath();
  ctx.moveTo(0, -3); ctx.quadraticCurveTo(-8, -6, -10, -1); ctx.quadraticCurveTo(-6, 1, 0, 1);
  ctx.quadraticCurveTo(6, 1, 10, -1); ctx.quadraticCurveTo(8, -6, 0, -3); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // The crescent tail.
  ctx.fillStyle = wings;
  ctx.beginPath();
  ctx.moveTo(-6, 8); ctx.quadraticCurveTo(0, 12, 6, 8); ctx.quadraticCurveTo(0, 9.6, -6, 8); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Body: head, spine and waist.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -7); ctx.quadraticCurveTo(2.4, -5, 1.4, -2); ctx.quadraticCurveTo(3, 3, 0.9, 8.6);
  ctx.lineTo(-0.9, 8.6); ctx.quadraticCurveTo(-3, 3, -1.4, -2); ctx.quadraticCurveTo(-2.4, -5, 0, -7); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Trim: a band on each wing.
  ctx.strokeStyle = trim; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(-8.4, -2); ctx.quadraticCurveTo(-4.5, -1, -1.6, -1.6); ctx.moveTo(8.4, -2); ctx.quadraticCurveTo(4.5, -1, 1.6, -1.6); ctx.stroke();
  ctx.restore();
}

/** A kite field's windsock at tile centre (cx, cy): a pole and a striped sock in the breeze. */
export function drawWindsock(ctx, cx, cy, time = 0) {
  ctx.save();
  ctx.fillStyle = 'rgba(34,48,74,0.18)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 12, 8, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(cx, cy + 12); ctx.lineTo(cx, cy - 26); ctx.stroke();
  ctx.strokeStyle = '#d8d0c0'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cx, cy + 11); ctx.lineTo(cx, cy - 25); ctx.stroke();
  const flap = Math.sin(time / 260 + cx) * 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i % 2 ? '#f8f0e0' : '#e8603a';
    ctx.strokeStyle = INK; ctx.lineWidth = 0.9;
    const x0 = cx + i * 5, h0 = 5 - i * 1.1, h1 = 4 - i * 1.1;
    ctx.beginPath();
    ctx.moveTo(x0, cy - 25 - h0 + flap * i * 0.3); ctx.lineTo(x0 + 5, cy - 25 - h1 + flap * (i + 1) * 0.3);
    ctx.lineTo(x0 + 5, cy - 25 + h1 + flap * (i + 1) * 0.3); ctx.lineTo(x0, cy - 25 + h0 + flap * i * 0.3); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

/** A kite-maker's bench at (cx, cy): a low table with a half-made kite frame on it. */
export function drawWauBench(ctx, cx, cy) {
  ctx.save();
  ctx.fillStyle = 'rgba(34,48,74,0.18)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 11, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
  ctx.fillStyle = '#9a6a44';
  ctx.beginPath(); ctx.rect(cx - 11, cy + 2, 3, 9); ctx.rect(cx + 8, cy + 2, 3, 9); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d8b07a';
  ctx.beginPath(); ctx.rect(cx - 14, cy - 2, 28, 5); ctx.fill(); ctx.stroke();
  drawWau(ctx, 'wau_bulan', cx, cy - 8, 9, -0.1);
  ctx.restore();
}

/** The kite pole at home, its kite hung at the top. */
export function drawKitePole(ctx, obj, cx, cy, time = 0) {
  ctx.save();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(cx, cy + 12); ctx.lineTo(cx, cy - 30); ctx.stroke();
  ctx.strokeStyle = '#b08a5a'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cx, cy + 11); ctx.lineTo(cx, cy - 29); ctx.stroke();
  if (obj?.kite) drawWau(ctx, obj.kite, cx, cy - 34, 12, Math.sin(time / 1300 + cx) * 0.08);
  ctx.restore();
}

/** While you fly: your kite high above you on its string, climbing through the
 *  flight and a little higher for each gust caught, swaying in the wind. */
export function drawSkyKite(ctx, game, ox, oy, time = 0) {
  const a = game.player?.action;
  if (a?.type !== 'wau' || !(a.t > 0) || !a.kite) return;
  const p = game.player, pc = p.renderCenter ? p.renderCenter() : { x: p.x * TILE + TILE / 2, y: p.y * TILE + TILE / 2 };
  const hand = kiteHand(game, ctx), release = hand?.lift ?? 1;
  if (release <= 0) return;   // the avatar is still holding the kite
  const [hx, hy] = hand?.grip || [pc.x - ox + 6, pc.y - oy - 10];
  const progress = a.t - 1 + Math.min(1, (game.tickAcc || 0) / TICK_MS);
  const up = Math.min(1, progress / (FLIGHT_TICKS * .6));
  const lift = Math.max(0, (a.caught || 0) + (hand?.gust ?? 1) - 1) / GUST_AT.length;
  const sway = Math.sin(time / 700) * 8, bob = Math.sin(time / 430) * 4;
  const kx = hx + (70 * up + 20 * lift + sway) * release;
  const ky = hy - 8 + (-62 - 110 * up - 50 * lift + bob) * release;
  ctx.save();
  ctx.strokeStyle = 'rgba(34,48,74,0.7)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(hx, hy);
  ctx.quadraticCurveTo((hx + kx) / 2 + 18 * release, (hy + ky) / 2 + 26 * release, kx, ky + 8); ctx.stroke();
  drawWau(ctx, a.kite, kx, ky, 9 + 13 * release, Math.sin(time / 900) * .15);
  ctx.restore();
}
