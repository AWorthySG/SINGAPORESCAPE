// Beekeeping's drawn hive (until its painted pictures arrive, and headless): a
// little wooden box hive on legs under a pitched roof, its apiary's colour on
// the band, and how it is doing: empty (a dark slot), filling (a few bees
// drifting round it) or full (honey dripping from the slot, a soft glow).
// Sticker style: navy ink #22304A, pastel fills. A few paths a frame.
const INK = '#22304A';

/** A hive at tile centre (cx, cy). `state` is 'empty', 'filling' or 'full' (beekeeping.js). */
export function drawHive(ctx, obj, cx, cy, time = 0, state = 'empty') {
  const col = obj.def.color || '#f0c050';
  const home = !!obj.def.home;
  ctx.save();
  ctx.lineJoin = 'round';
  // Shadow, then the legs.
  ctx.fillStyle = 'rgba(34,48,74,0.18)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 12, 12, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
  ctx.fillStyle = '#8a6040';
  ctx.beginPath(); ctx.rect(cx - 9, cy + 5, 2.6, 7); ctx.rect(cx + 6.4, cy + 5, 2.6, 7); ctx.fill(); ctx.stroke();
  // The box: two stacked supers, the top one in the apiary's colour.
  ctx.fillStyle = home ? '#f4e2b8' : '#e8c890';
  ctx.beginPath(); ctx.rect(cx - 11, cy - 2, 22, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.rect(cx - 11, cy - 9, 22, 7); ctx.fill(); ctx.stroke();
  // The roof.
  ctx.fillStyle = home ? '#c8704a' : '#9a6a44';
  ctx.beginPath(); ctx.moveTo(cx - 14, cy - 9); ctx.lineTo(cx, cy - 17); ctx.lineTo(cx + 14, cy - 9); ctx.closePath(); ctx.fill(); ctx.stroke();
  // The entrance slot.
  ctx.fillStyle = state === 'empty' ? '#5a4a3a' : '#3a2a1a';
  ctx.beginPath(); ctx.rect(cx - 5, cy + 2, 10, 2.4); ctx.fill();
  if (state === 'full') {
    // Honey brimming from the slot, and a soft glow round the box.
    ctx.fillStyle = 'rgba(255,214,90,0.28)';
    ctx.beginPath(); ctx.ellipse(cx, cy - 2, 16, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5b020'; ctx.lineWidth = 0.9;
    const drip = 2.5 + 1.2 * Math.sin(time / 400);
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy + 4.4); ctx.lineTo(cx + 4, cy + 4.4); ctx.lineTo(cx + 3, cy + 5.4);
    ctx.quadraticCurveTo(cx + 1.4, cy + 5.4 + drip, cx, cy + 5.4 + drip); ctx.quadraticCurveTo(cx - 1.4, cy + 5.4 + drip, cx - 3, cy + 5.4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (state !== 'empty') {
    // A few bees drifting round the hive: yellow dots with a dark stripe.
    const n = state === 'full' ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const t = time / 700 + i * 2.1;
      const bx = cx + Math.cos(t) * (9 + 3 * i), by = cy - 6 + Math.sin(t * 1.7) * 5 - i * 2;
      ctx.fillStyle = '#ffe27a'; ctx.strokeStyle = INK; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.ellipse(bx, by, 2, 1.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx, by - 1.4); ctx.lineTo(bx, by + 1.4); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath(); ctx.ellipse(bx - 0.6, by - 2, 1.2, 0.8, -0.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}
