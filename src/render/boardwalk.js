import { TILE } from '../config.js';
import { TERRAIN } from '../data/world.js';
import { drawBoardwalkContact } from './shadows.js';

// The original ramp painting remains part of the shipped art catalogue.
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
    const beam = Math.min(3, h);
    ctx.fillRect(x, y, TILE, beam);
    if (h > beam) for (const dx of POST_X) ctx.fillRect(x + dx - 2, y + beam, 4, h - beam);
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
  // The deck meets the bank at ground level. Only its exposed front edges
  // need a fascia where the WebGL water surface sits just below the bank.
  if (waterDrop > 0) {
    for (const tile of b.tiles) {
      if (world.boardwalkAt(tile.x, tile.y + 1) || world.terrainAt(tile.x, tile.y + 1) !== TERRAIN.WATER) continue;
      const x = tile.x * TILE - ox, y = (tile.y + 1) * TILE - oy;
      for (const dx of POST_X) drawBoardwalkContact(ctx, x + dx, y + waterDrop, 0.65);
      paint(ctx, 'pilings', x, y, waterDrop);
    }
  }
  for (const tile of b.tiles) paint(ctx, 'deck', tile.x * TILE - ox, tile.y * TILE - oy, TILE);
}

/** Back rails are behind feet on the deck. Front rails sort in front of them. */
export function collectBoardwalkRails(drawables, ctxFor, world, x0, y0, x1, y1, ox, oy) {
  const b = world.boardwalk;
  if (!inView(b, x0, y0, x1, y1)) return;
  for (const tile of b.tiles) {
    const { x, y } = tile;
    for (const edge of SIDES) {
      if (world.boardwalkAt(x, y + edge)) continue;
      const sortY = y + (edge > 0 ? 0.98 : 0.01);
      const row = (y + (edge > 0 ? 1 : 0)) * TILE;
      drawables.push({ sortY, z: 1, lift: sortY * TILE + 12 - row, draw: () => {
        paint(ctxFor(), 'rail', x * TILE - ox, row - oy - RAIL_HEIGHT, RAIL_HEIGHT);
      } });
    }
    // Return the railing around the ends of the lookout. From this viewpoint
    // the side rails run into the screen. Leave the bank entrance open.
    const entry = x === b.entry.x && y === b.entry.y;
    for (const edge of SIDES) {
      if (world.boardwalkAt(x + edge, y) || (entry && x + edge === b.approach.x)) continue;
      const sortY = y + 0.98, row = (y + 1) * TILE;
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
