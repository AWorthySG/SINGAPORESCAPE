// Only short-lived status cues belong beside the player. Item quantities go
// to the Log, and skill levels use the pink ribbon in combatfx.js.
import { TICK_MS } from '../config.js';
import { SURFACE_TICKS } from '../data/diving.js';

const styles = {
  air:    { order: 0, ink: '#135b76', dot: '#6fd6e8' },
  tool:   { order: 1, ink: '#884328', dot: '#ff9f51' },
  streak: { order: 2, ink: '#5c4579', dot: '#c9a0ed' },
  more:   { order: 3, ink: '#384b61', dot: '#91a9b7' },
};

export function gatherText(game, text) {
  const kind = text === 'Up for air' ? 'air' : text === 'Need a hunting snare' ? 'tool'
    : /^Streak \d+!$/.test(text) ? 'streak' : null;
  if (!kind) return false;
  let row = game.effects.find((e) => e.gatherNotice === kind && e.life > 0);
  if (!row) {
    row = { type: 'hitsplat', entity: game.player, dmg: 0, gatherNotice: kind, _showAt: 0 };
    game.effects.push(row);
  }
  if (row.text !== text) row.width = undefined;
  row.text = text;
  row.life = row.maxLife = kind === 'air' ? SURFACE_TICKS * TICK_MS : 2100;
  return true;
}

const ROW = 15, MAX_ROWS = 3, PAD = 4;
const compare = (a, b) => styles[a.gatherNotice].order - styles[b.gatherNotice].order;

// Match the actor's projection row. Each candidate clears both the standing
// sprite and a diving player's snorkel, using the same HUD bounds as labels.
function openSpot(layout, px, py, width, height) {
  const hw = width / 2 + 2, hh = height / 2 + 2;
  for (const y of [py - 17, py - 53 - hh, py + 23 + hh]) {
    for (const x of [px + 35 + hw, px - 35 - hw]) {
      if (!layout.blocked(x, y, hw, hh, true)) return { x, y, hw, hh };
    }
  }
  for (const y of [py - 62 - hh, py + 26 + hh, py - 94 - hh]) {
    if (!layout.blocked(px, y, hw, hh, true)) return { x: px, y, hw, hh };
  }
  return null;
}

function drawCard(ctx, spot, rows, count, width, height, calm) {
  const x = spot.x - width / 2, y = spot.y - height / 2;
  if (!calm) {
    let left = 0;
    for (const row of rows) left = Math.max(left, row.life);
    ctx.globalAlpha *= Math.min(1, left / 200);
  }
  ctx.fillStyle = '#fff1d9';
  ctx.strokeStyle = '#223247';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, width, height, 7);
  else ctx.rect(x, y, width, height);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < count; i++) {
    const more = i === count - 1 && count < rows.length;
    const style = styles[more ? 'more' : rows[i].gatherNotice];
    const text = more ? (rows.length - i) + (i ? ' more · Log' : ' updates · Log') : rows[i].text;
    const cy = y + PAD + (i + .5) * ROW;
    ctx.fillStyle = style.dot;
    ctx.strokeStyle = style.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x + 9, cy, 3.2, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = style.ink;
    ctx.fillText(text, x + 16, cy + .5, width - 22);
  }
}

export function drawGatherNotices(ctx, layout, px, py, rows, calm) {
  if (!rows.length) return;
  ctx.save();
  ctx.font = '900 11px Nunito,"Trebuchet MS",sans-serif';
  rows.sort(compare);
  let natural = 108;
  for (const row of rows) {
    row.width ??= ctx.measureText(row.text).width;
    natural = Math.max(natural, Math.ceil(row.width) + 22);
  }
  // Prefer full information. Only compact the list if both sides and the
  // centre are busy. When the HUD covers every slot, the log stays available.
  let placed = null;
  for (let count = Math.min(MAX_ROWS, rows.length); count > 0 && !placed; count--) {
    const height = count * ROW + 2 * PAD;
    const preferred = Math.min(178, natural);
    for (const width of [preferred, 104]) {
      const spot = openSpot(layout, px, py, width, height);
      if (!spot) continue;
      layout.reserve(spot.x, spot.y, spot.hw, spot.hh);
      drawCard(ctx, spot, rows, count, width, height, calm);
      placed = spot;
      break;
    }
  }
  ctx.restore();
  return placed;
}
