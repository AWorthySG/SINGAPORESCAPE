import { TILE } from '../config.js';
import { homecomingProps } from '../game/homecoming.js';
import { tileLift } from '../game/relief.js';
import { drawFx } from './fxart.js';
import { itemIconImage } from './icons.js';
import { drawWorldPicture } from './sprites.js';

function wovenMat(ctx, x, y) {
  ctx.fillStyle = '#593d38';
  ctx.fillRect(x - 13, y - 10, 26, 21);
  ctx.fillStyle = '#b65343';
  ctx.fillRect(x - 12, y - 9, 24, 18);
  ctx.fillStyle = '#edcb83';
  ctx.fillRect(x - 12, y - 8, 24, 1);
  ctx.fillRect(x - 12, y + 7, 24, 1);
  for (let n = -10; n <= 10; n += 4) {
    ctx.fillRect(x + n, y - 11, 1, 3);
    ctx.fillRect(x + n, y + 9, 1, 3);
  }
  for (const dx of [-6, 0, 6]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 4);
    ctx.lineTo(x + dx + 3, y);
    ctx.lineTo(x + dx, y + 4);
    ctx.lineTo(x + dx - 3, y);
    ctx.fill();
  }
}

/** A ground-level welcome mat, plus upright painted table and lanterns. */
export function collectHomecomingArt(game, ctx, drawables, x0, y0, x1, y1, ox, oy) {
  for (const { x, y, kind } of homecomingProps(game)) {
    if (x < x0 - 1 || x > x1 + 1 || y < y0 || y > y1 + 3) continue;
    const cx = (x + .5) * TILE - ox, lift = tileLift(game.world.relief, x, y);
    const cy = (y + .5) * TILE - oy - lift;
    if (kind === 'mat') { wovenMat(ctx, cx, cy); continue; }
    const art = kind === 'food' ? 'obj-kopitiam_table' : 'obj-lantern_post';
    const foot = 15;
    drawables.push({ sortY: y + (TILE / 2 + foot - 12) / TILE, z: 1, lift, draw: () => {
      ctx.save();
      if (game.player.x === x && game.player.y === y) ctx.globalAlpha *= .48;
      const shown = drawWorldPicture(ctx, art, cx, cy + foot);
      if (shown && kind === 'food') {
        const stew = itemIconImage('seafood_stew');
        if (stew?.complete && stew.naturalWidth) drawFx(ctx, stew, cx, cy - 12, 14);
      }
      ctx.restore();
    } });
  }
}
