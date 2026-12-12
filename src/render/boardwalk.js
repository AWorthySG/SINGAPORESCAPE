import { TILE } from '../config.js';
import { RELIEF_STEP } from '../game/relief.js';
import { drawBoardwalkContact } from './shadows.js';

const ART = ['deck', 'pilings', 'rail', 'ramp'];
const artKey = (part) => `buloh-boardwalk-${part}`;
const RAIL_HEIGHT = 12;
const POST_X = [4, TILE - 4];
const SIDES = [-1, 1];
const images = new Map();

export const boardwalkArt = () => new Set(ART.map(artKey));

function picture(part) {
  if (typeof Image === 'undefined') return null;
  let img = images.get(part);
  if (!img) {
    img = new Image();
    img.src = `assets/world/${artKey(part)}.webp`;
    images.set(part, img);
  }
  return img.complete && img.naturalWidth ? img : null;
}

function paint(ctx, part, x, y, h) {
  const img = picture(part);
  if (img) {
    ctx.drawImage(img, x, y, TILE, h);
    return;
  }
  // Simple timber still marks the walkable surface during the first load.
  ctx.fillStyle = '#996536';
  if (part === 'rail' || part === 'pilings') {
    ctx.fillRect(x, y, TILE, 3);
    for (const dx of POST_X) ctx.fillRect(x + dx - 2, y + 3, 4, h - 3);
  } else {
    ctx.fillRect(x, y, TILE, h);
    ctx.fillStyle = '#c6955b';
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 0.5, y + i * h / 4 + 0.5, TILE - 1, h / 4 - 1);
  }
}

function inView(b, x0, y0, x1, y1) {
  return b && b.x0 <= x1 && b.x1 >= x0 && b.y0 <= y1 && b.y1 >= y0;
}

/** Waterline contacts, supports and deck belong to the existing ground warp. */
export function drawBoardwalkSurface(ctx, world, x0, y0, x1, y1, ox, oy, waterDrop = 0) {
  const b = world.boardwalk;
  if (!inView(b, x0, y0, x1, y1)) return;
  // Leave the interior join of the lookout flat. Its supports are underneath
  // the nearest deck and only the ones along the water's edge show.
  for (const tile of b.tiles) {
    if (world.boardwalkAt(tile.x, tile.y + 1)) continue;
    const x = tile.x * TILE - ox, y = (tile.y + 1) * TILE - oy;
    for (const dx of POST_X) drawBoardwalkContact(ctx, x + dx, y + waterDrop);
    if (tile === b.ramp) {
      ctx.save();
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + TILE, y - RELIEF_STEP);
      ctx.lineTo(x + TILE, y + waterDrop); ctx.lineTo(x, y + waterDrop); ctx.closePath(); ctx.clip();
    }
    paint(ctx, 'pilings', x, y - RELIEF_STEP, RELIEF_STEP + waterDrop);
    if (tile === b.ramp) ctx.restore();
  }
  for (const tile of b.deck) paint(ctx, 'deck', tile.x * TILE - ox, tile.y * TILE - oy - RELIEF_STEP, TILE);
  ctx.save();
  ctx.transform(1, -RELIEF_STEP / TILE, 0, 1, b.ramp.x * TILE - ox, b.ramp.y * TILE - oy);
  paint(ctx, 'ramp', 0, 0, TILE);
  ctx.restore();
}

/** Back rails are behind feet on the deck. Front rails sort in front of them. */
export function collectBoardwalkRails(drawables, ctxFor, world, x0, y0, x1, y1, ox, oy) {
  const b = world.boardwalk;
  if (!inView(b, x0, y0, x1, y1)) return;
  for (const tile of b.tiles) {
    const { x, y } = tile, ramp = tile === b.ramp;
    for (const edge of SIDES) {
      if (world.boardwalkAt(x, y + edge)) continue;
      const sortY = y + (edge > 0 ? 0.98 : 0.01);
      const row = (y + (edge > 0 ? 1 : 0)) * TILE;
      const height = ramp ? RELIEF_STEP / 2 : RELIEF_STEP;
      drawables.push({ sortY, z: 1, lift: sortY * TILE + 12 - row + height, draw: () => {
        const ctx = ctxFor();
        const left = x * TILE - ox, base = row - oy;
        if (ramp) {
          ctx.save(); ctx.transform(1, -RELIEF_STEP / TILE, 0, 1, left, base);
          paint(ctx, 'rail', 0, -RAIL_HEIGHT, RAIL_HEIGHT);
          ctx.restore();
        } else paint(ctx, 'rail', left, base - RELIEF_STEP - RAIL_HEIGHT, RAIL_HEIGHT);
      } });
    }
    // Return the railing around the ends of the lookout. From this viewpoint
    // the side rails run into the screen, so only a thin edge shows.
    if (ramp) continue;
    for (const edge of SIDES) {
      if (world.boardwalkAt(x + edge, y)) continue;
      const sortY = y + 0.98, row = (y + 1) * TILE - RELIEF_STEP;
      drawables.push({ sortY, z: 1, lift: sortY * TILE + 12 - row, draw: () => {
        const ctx = ctxFor();
        const side = (x + (edge > 0 ? 1 : 0)) * TILE - ox;
        ctx.save(); ctx.transform(0.16, 1, 0, 1, side - 2.5, row - TILE - oy);
        paint(ctx, 'rail', 0, -RAIL_HEIGHT, RAIL_HEIGHT);
        ctx.restore();
      } });
    }
  }
}
