// A mint square marks the actual nine trigger tiles. Keep it on the road
// layer, underneath both actors and red attack warnings.
import { TILE, TICK_MS } from '../config.js';
import { creatureBarY, worldCreatureScale } from './creatureanim.js';
import { drawPill, namePill } from './namepill.js';

export function drawRaidMarker(ctx, point, ox, oy) {
  if (!point || point.done) return;
  ctx.save();
  ctx.translate((point.x + .5) * TILE - ox, (point.y + .5) * TILE - oy);
  const ink = '#123338', mint = '#7fffc9', gold = '#ffda64';
  const r = 1.5 * TILE - 2;
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.fillStyle = '#0db49342';
  ctx.fillRect(-r, -r, 2*r, 2*r);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  ctx.strokeRect(-r, -r, 2*r, 2*r);
  ctx.strokeStyle = mint;
  ctx.lineWidth = 2;
  ctx.strokeRect(-r, -r, 2*r, 2*r);
  if (point.progress) {
    ctx.fillStyle = '#55ffc96b';
    ctx.fillRect(-r, r - 2*r*point.progress, 2*r, 2*r*point.progress);
  }
  ctx.beginPath();
  ctx.arc(0, 0, 19, 0, 2 * Math.PI);
  ctx.fillStyle = ink;
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = ctx.fillStyle = gold;
  if (point.kind === 'hold') {
    // Hourglass
    ctx.beginPath();
    ctx.moveTo(-8, -10); ctx.lineTo(8, -10);
    ctx.lineTo(-8, 10); ctx.lineTo(8, 10); ctx.closePath(); ctx.stroke();
    ctx.fillRect(-4, point.entered === null ? -8 : 6, 8, 2);
  } else if (point.kind === 'link') {
    ctx.font = '900 18px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(point.progress ? '2/2' : '1/2', 0, 1);
  } else {
    // Release lever
    ctx.fillRect(-10, 6, 20, 4);
    ctx.beginPath(); ctx.moveTo(-4, 6); ctx.lineTo(5, -8); ctx.stroke();
    ctx.beginPath(); ctx.arc(5, -8, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function shout(r, x, top, size) {
  const { ctx } = r;
  // Use the cached lettering from the road signs. Leave space for the tail
  // so it never points through the health bar of the person calling.
  const pill = namePill(ctx, 'Guards!', 'warningSign', Math.max(2, r._pillRes));
  const hw = (pill.w / 2 + 1) * size, hh = (pill.h / 2 + 4) * size;
  const y = r._openLabelY(x, top - hh - 2, hw, hh, -1, 3);
  if (y == null) return;
  r._place(x, y, hw, hh);
  ctx.save();
  ctx.translate(x, y - 2 * size);
  ctx.scale(size, size);
  drawPill(ctx, pill, 0, 0);
  ctx.translate(0, pill.h / 2 - .6);
  ctx.beginPath();
  ctx.moveTo(-4, 0); ctx.lineTo(-1, 5); ctx.lineTo(4, 0);
  ctx.lineJoin = 'round';
  ctx.fillStyle = pill.st.shade; ctx.fill();
  ctx.strokeStyle = pill.st.rim; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
}

// A matching mint shield links a responder and a protected resident. Gold
// chevrons identify a reserve even while they're also answering a call.
function shield(ctx, aiding, reserve, flash) {
  ctx.lineJoin = ctx.lineCap = 'round';
  if (flash > 0) {
    ctx.beginPath();
    ctx.moveTo(-8, -8); ctx.lineTo(-10, -10);
    ctx.moveTo(0, -9); ctx.lineTo(0, -12);
    ctx.moveTo(8, -8); ctx.lineTo(10, -10);
    ctx.strokeStyle = '#14202b'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.strokeStyle = '#ffe496'; ctx.lineWidth = 1.8; ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, -7); ctx.lineTo(7, -5);
  ctx.quadraticCurveTo(7, 5, 0, 8);
  ctx.quadraticCurveTo(-7, 5, -7, -5); ctx.closePath();
  ctx.fillStyle = aiding ? '#8fe9cb' : '#273b60'; ctx.fill();
  ctx.strokeStyle = '#14202b'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = aiding ? '#fffaf0' : '#ffce66'; ctx.lineWidth = 1; ctx.stroke();
  if (reserve) {
    ctx.beginPath();
    ctx.moveTo(-3.5, -1.5); ctx.lineTo(0, -4); ctx.lineTo(3.5, -1.5);
    ctx.moveTo(-3, 2.5); ctx.lineTo(0, .5); ctx.lineTo(3, 2.5);
    if (aiding) { ctx.strokeStyle = '#14202b'; ctx.lineWidth = 3.5; ctx.stroke(); }
    ctx.strokeStyle = '#ffda64'; ctx.lineWidth = 1.8; ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -5); ctx.lineTo(5, -3.5);
    ctx.quadraticCurveTo(5, 3, 0, 6); ctx.closePath();
    ctx.fillStyle = '#1f6363'; ctx.fill();
  }
}

// The combat pass has reserved health, heavy attack warnings and casts.
// Use the same projected row for both collision checks and painting.
export function drawRaidDefence(r, npcs, player, ox, oy, calm) {
  const { ctx, game } = r;
  const tick = game.tickCount;
  const phase = Math.min(1, (game.tickAcc || 0) / TICK_MS);
  r._overhead.at(player.y - oy + 12);
  r._place(player.x - ox, player.y - oy - 13, 15, 20);
  // Adjacent guards can be a tile apart. Keep the badge beside one
  // guard from landing on another's face as they close ranks.
  for (const n of npcs) {
    if (!n.alive || n.hp <= 0 || !(n.raidResident || n.raidWatch)) continue;
    const c = n.renderCenter(r._actorCenter ||= {}), sc = worldCreatureScale(n.def);
    r._overhead.at(c.y - oy + 12);
    r._place(c.x - ox, c.y - oy - 10 * sc, 11 * sc, 11 * sc);
  }
  for (const n of npcs) {
    if (!n.alive || n.hp <= 0 || !(n.raidResident || n.raidWatch)) continue;
    const calling = n.raidResident && n.callUntil > tick;
    const aiding = n.raidResident ? n.protectedBy?.alive : n.respondingTo?.alive;
    if (!calling && !aiding && !n.reinforcement) continue;
    const c = n.renderCenter(r._actorCenter ||= {}), sc = worldCreatureScale(n.def);
    const x = c.x - ox, top = c.y - oy + creatureBarY(n.def, sc);
    r._overheadRow(c.y - oy + 12);
    const zoom = (game.camera.zoom || 1) * r._overhead.row.a;
    const size = Math.min(2, Math.max(.8, 1.2 / zoom));
    if (calling) shout(r, x, top, size);
    if (!aiding && !n.reinforcement) continue;
    const left = n.arrivedUntil - tick - phase;
    const flash = left > 0 && !calm && !game.lowFx && !game.fxTrim ? Math.min(1, left) : 0;
    const hw = (flash ? 14 : 10) * size, hh = (flash ? 16 : 11) * size;
    let side = c.x < player.x ? -1 : 1;
    for (let i = 0; i < 2; i++, side = -side) {
      const px = x + side * (Math.max(17, 15 * sc) + hw);
      const py = r._openLabelY(px, top + 3, hw, hh, -1, 2);
      if (py == null) continue;
      r._place(px, py, hw, hh);
      const scale = size * (1 + .14 * flash);
      ctx.save();
      ctx.translate(px, py); ctx.scale(scale, scale);
      shield(ctx, aiding, n.reinforcement, flash);
      ctx.restore();
      break;
    }
  }
}
