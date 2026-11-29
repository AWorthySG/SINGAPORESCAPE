import { TILE } from '../config.js';
import { hasFieldRecord, RECORDS } from '../game/fieldrecords.js';
import { itemIconImage } from './icons.js';

export function drawTidalFlats(ctx, route, ox, oy, width, height) {
  if (!route?.open) return;
  const horizontal = route.start.y === route.end.y;
  ctx.save();
  for (const { x, y } of route.tiles) {
    const px = x * TILE - ox, py = y * TILE - oy;
    if (px < -TILE || py < -TILE || px > width || py > height) continue;
    ctx.fillStyle = '#806f54';
    if (horizontal) ctx.fillRect(px, py + 5, TILE, TILE - 10);
    else ctx.fillRect(px + 5, py, TILE - 10, TILE);
    ctx.fillStyle = '#a7946e';
    if (horizontal) ctx.fillRect(px, py + 9, TILE, TILE - 18);
    else ctx.fillRect(px + 9, py, TILE - 18, TILE);
    ctx.fillStyle = '#d7c39b';
    for (let i = 0; i < 4; i++) {
      const along = i * 7 + 2, across = 12 + ((i + x + y) % 3) * 3;
      ctx.fillRect(px + (horizontal ? along : across), py + (horizontal ? across : along), 2, 1);
    }
  }
  ctx.restore();
}

export function drawRaincapPatch(ctx, x, y, available) {
  ctx.save();
  ctx.fillStyle = '#65583b50';
  ctx.beginPath(); ctx.ellipse(x, y + 8, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
  if (available) for (const [dx, dy, r] of [[-7, 1, 4], [1, -3, 5], [8, 2, 3.5]]) {
    const a = x + dx, b = y + dy;
    ctx.fillStyle = '#f6e2b6'; ctx.strokeStyle = '#22304a'; ctx.lineWidth = 1;
    ctx.fillRect(a - 1, b, 2, 6);
    ctx.fillStyle = '#b45c4b';
    ctx.beginPath(); ctx.moveTo(a - r, b); ctx.quadraticCurveTo(a - r, b - r * 1.5, a, b - r);
    ctx.quadraticCurveTo(a + r, b - r * 1.5, a + r, b); ctx.quadraticCurveTo(a, b + 2, a - r, b); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe2a2'; ctx.fillRect(a - 2, b - 3, 1.5, 1);
  }
  ctx.restore();
}

export function drawRecordTrophies(ctx, game, x, y) {
  const shown = RECORDS.filter(({ id }) => game.fieldRecords?.display.includes(id) && hasFieldRecord(game, id));
  if (!shown.length) return;
  ctx.save();
  shown.forEach(({ icon }, i) => {
    const cx = x + (i - (shown.length - 1) / 2) * 13, cy = y - 10;
    ctx.fillStyle = '#f5dd9d'; ctx.strokeStyle = '#22304a'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const img = itemIconImage(icon);
    if (img?.complete && img.naturalWidth) ctx.drawImage(img, cx - 4.5, cy - 4.5, 9, 9);
  });
  ctx.restore();
}
