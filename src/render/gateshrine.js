import { MONUMENT_ART_BOX, TILE } from '../config.js';
import { applyRow } from './projection.js';
import { worldArtBox } from './sprites.js';
import { worldCreatureScale, creatureFoot } from './creatureanim.js';
import { textStamp, drawStamp, stampRes, STAMP_LOOKS } from './namepill.js';

const FLASH_MS = 200;
const CARD_W = 76, CARD_H = 25;
const [WIDTH, HEIGHT, FOOT] = MONUMENT_ART_BOX;
const box = {};

/** Keep the painted object and the combat target on the arena's same tile. */
export function gateShrineObject(game) {
  const { active, shrine } = game.waves || {};
  if (!active || !shrine) return null;
  const obj = game.world.objectAt(shrine.x, shrine.y);
  return obj?.objId === 'gate_shrine' ? obj : null;
}

/** Sprite, shrine feedback and hit numbers use the same upright world row. */
export const gateShrineRow = (y, oy) => (y + .4) * TILE + 12 - oy;

function overlapsMonument(unit, shrine) {
  if (!unit.alive || unit.y > shrine.y || shrine.y - unit.y > 7 || Math.abs(unit.x - shrine.x) > 3) return false;
  const c = unit.renderCenter();
  const cx = (shrine.x + .5) * TILE, cy = (shrine.y + .5) * TILE;
  const size = worldCreatureScale(unit.def);
  return c.y + (c.lift || 0) < cy - 3.2 && c.y + creatureFoot(unit.def, size) + 2 * size > cy + FOOT - HEIGHT
    && Math.abs(c.x - cx) < WIDTH / 2 + 12 * size;
}

/** The tower stays visible while making defenders and invaders behind it readable. */
export function gateShrineAlpha(game, shrine) {
  if (overlapsMonument(game.player, shrine)) return .45;
  return game.waves.mobs.some(unit => overlapsMonument(unit, shrine)) ? .45 : 1;
}

/** An impact lights the stone at the height where a monster's swing lands. */
export function drawGateShrineHit(ctx, game, cx, cy, calm) {
  const age = game.playMs - game.waves.shrine.hitAtMs;
  if (!(age >= 0 && age < FLASH_MS)) return;
  ctx.save();
  ctx.globalAlpha *= (calm ? .24 : .46 * (1 - age / FLASH_MS));
  ctx.fillStyle = '#ff6c61';
  ctx.beginPath(); ctx.ellipse(cx, cy - 14, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/** Seat the life card over the crown, or beside the statue when it is cropped. */
export function drawGateShrine(ctx, game, monument, ox, oy, layout, calm) {
  const { waves } = game, shrine = waves.shrine;
  const art = worldArtBox(monument, 0, box);
  const cx = (monument.x + .5) * TILE - ox, cy = (monument.y + .5) * TILE - oy;
  const half = (art?.w ?? WIDTH) / 2;
  const bottom = cy + (art?.foot ?? FOOT), top = bottom - (art?.h ?? HEIGHT);
  const yRow = gateShrineRow(monument.y, oy);
  const { a, d, e, f } = layout.at(yRow);
  const screenX = a * cx + e;
  if (screenX + a * half < 0 || screenX - a * half > layout.width || d * bottom + f < 0 || d * top + f > layout.height) return;
  const side = screenX < layout.width / 2 ? 1 : -1;
  const hw = CARD_W / 2, hh = CARD_H / 2, reach = half + hw + 6;
  const positions = [[cx, top - hh - 4], [cx + side * reach, cy - 44], [cx - side * reach, cy - 44], [cx, bottom + hh + 4]];
  const spot = positions.find(([x, y]) => !layout.blocked(x, y, hw, hh, true));
  if (!spot) return;
  const [x, y] = spot;
  layout.reserve(x, y, hw, hh);
  ctx.save();
  applyRow(ctx, layout.projection, yRow);

  const frac = Math.max(0, Math.min(1, shrine.hp / shrine.maxHp));
  const low = frac <= .25;
  const left = x - 32, barY = y + 2;
  ctx.fillStyle = '#fff8ea'; ctx.strokeStyle = '#22304A'; ctx.lineWidth = 2;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x - hw, y - hh, CARD_W, CARD_H, 6); else ctx.rect(x - hw, y - hh, CARD_W, CARD_H);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5a1212'; ctx.fillRect(left, barY, 64, 7);
  const urgent = !calm && Math.floor(game.playMs / 250) % 2;
  ctx.fillStyle = low ? (urgent ? '#ff3b3b' : '#c81e1e') : `hsl(${Math.round(20 + 25 * frac)},90%,${48 + 6 * frac}%)`;
  ctx.fillRect(left, barY, 64 * frac, 7);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(left, barY, 64 * frac, 2);
  // The words are stamped from a cached picture (namepill.js): a font set on
  // the game's canvas has the page's styles worked out mid-frame, every frame
  // of the defence.
  const m = ctx.getTransform?.();
  drawStamp(ctx, textStamp(STAMP_LOOKS.monument, `Monument ${waves.shrinePct()}%`, stampRes(m ? Math.hypot(m.a, m.b) : 2),
    low ? '#a71e31' : '#22304A'), x, y - 1);
  ctx.restore();
}
