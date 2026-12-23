// One 512 × 384 page per country. Row 0: three squares and an inland track.
// Row 1: their streets and the inter-island decking. Row 2: the natural
// surfaces used by the Canvas renderer. See tools/art/port-ground.mjs.
import { TERRAIN as T } from '../data/world.js';

const PORTS = {
  Malaysia: {
    file: 'malaysia-ground', towns: ['Johor Bahru', 'Melaka', 'George Town'],
    grass: 'field', sand: 'ripple', shore: { shallows: 0x96d3c2 },
    colour: { [T.GRASS]: 0x9bbe72, [T.DARKGRASS]: 0x649564, [T.SAND]: 0xf1d5a4, [T.WATER]: 0x49acae,
      [T.PATH]: 0xdbba93, [T.STONE]: 0xe4c3a5, [T.WOOD]: 0xbf916d },
  },
  Indonesia: {
    file: 'indonesia-ground', towns: ['Batam', 'Tanjung Pinang', 'Pekanbaru'],
    grass: 'wetland', sand: 'shingle', shore: { shallows: 0xaed2b3 },
    colour: { [T.GRASS]: 0x80b583, [T.DARKGRASS]: 0x508376, [T.SAND]: 0xeab983, [T.WATER]: 0x418fb0,
      [T.PATH]: 0xd9a579, [T.STONE]: 0xc8b6a7, [T.WOOD]: 0xba8264 },
  },
};

export const portProfile = world => world.country && PORTS[world.country];
export const PORT_CELL = 128;
const natural = { [T.GRASS]: 8, [T.DARKGRASS]: 9, [T.SAND]: 10, [T.WATER]: 11 };

// A town's larger hinterland has the same name. Only its inner, marked
// streets carry the local paving. A wood plaza uses its own pier design.
export function portCell(world, t, x, y) {
  if (t !== T.STONE && t !== T.PATH && t !== T.WOOD) return natural[t];
  const zone = x == null ? null : world.zoneAt?.(x, y);
  const i = zone?.town ? PORTS[world.country].towns.indexOf(zone.name) : -1;
  if (i >= 0) return t === T.PATH ? i + 4 : i;
  return t === T.WOOD ? 7 : 3;
}

// Keep the two pages independent. A late decode only updates its own page.
// WebGL observes the ready flag at a batch boundary. Canvas invalidates
// only the current world's baked chunks when the page arrives.
const pages = new Map();
export function portPage(world) {
  const profile = portProfile(world);
  if (!profile || typeof Image === 'undefined') return null;
  let page = pages.get(profile);
  if (!page) {
    const image = new Image();
    page = { image, ready: false };
    pages.set(profile, page);
    image.onload = () => { page.ready = true; };
    image.src = 'assets/overseas/' + profile.file + '.webp';
  }
  return page;
}

// A pattern needs a separate source, so crop lazily when a Canvas chunk
// asks for a material. WebGL uses the whole image directly.
export function portSwatch(page, cell) {
  const swatches = page.swatches ||= [];
  if (swatches[cell]) return swatches[cell];
  const cv = document.createElement('canvas');
  cv.width = cv.height = PORT_CELL;
  cv.getContext('2d').drawImage(page.image, cell % 4 * PORT_CELL, Math.floor(cell / 4) * PORT_CELL,
    PORT_CELL, PORT_CELL, 0, 0, PORT_CELL, PORT_CELL);
  return swatches[cell] = cv;
}
