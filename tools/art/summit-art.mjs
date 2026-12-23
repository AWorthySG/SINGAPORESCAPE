// Run summit-rings.mjs, summit-amulets.mjs or summit-capes.mjs to paint a
// collection with Node, Inkscape and ImageMagick. Only the WebPs ship.
import { SUMMIT_REWARDS } from '../../src/data/summitGear.js';
import { render } from './equipment-stickers.mjs';
export { ink, gold, light, ice, path, line, oval, bead, at, pair, glint, leaf } from './equipment-stickers.mjs';

export function drawTrophies(slot, drawings) {
  for (const [boss, draw] of Object.entries(drawings)) {
    const { id } = SUMMIT_REWARDS[boss].find(item => item.equip.slot === slot);
    render(id, draw, false);
    render(id, draw, true);
  }
}
