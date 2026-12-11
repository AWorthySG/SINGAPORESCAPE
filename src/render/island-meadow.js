import { TILE } from '../config.js';

const rgb = (hex) => [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255];

function meadowStyle(density, blooms, height, root, leaf, flowers) {
  return { density, blooms, height, root: rgb(root), leaf: rgb(leaf), flowers: flowers.map(rgb) };
}

const STYLES = {
  meadow: meadowStyle(.24, .43, 6.8, 0x547449, 0xafc67a, [0xf9cf68, 0xffecb6, 0xe4a1bc]),
  woodland: meadowStyle(.25, .19, 7.6, 0x456855, 0x98b77e, [0xe8b48c, 0xe2cd9b, 0xcb9ea9]),
  wetland: meadowStyle(.22, .18, 8.9, 0x4a7163, 0xa9b675, [0xd6ca89, 0xc1c9a7, 0xa7bece]),
  alpine: meadowStyle(.20, .40, 5.5, 0x668486, 0xb3c6ab, [0xf4e2ba, 0xccacd9, 0xadcce1]),
  bleak: meadowStyle(.16, .13, 5.8, 0x6b6959, 0xc1ac7a, [0xc59a86, 0xb39ab2, 0xd9bf91]),
};

function noise(x, z, salt) {
  let h = Math.imul(x + 179, 374761393) ^ Math.imul(z + 31, 668265263) ^ Math.imul(salt, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mix(a, b, t) {
  return a.map((channel, i) => channel + (b[i] - channel) * t);
}

function vertex(out, x, z, height, colour) {
  out.push(x, z, height, ...colour);
}

function blade(out, x, z, floor, dx, dz, width, height, root, leaf) {
  vertex(out, x - width, z + .38, floor, root);
  vertex(out, x + width, z - .38, floor, root);
  vertex(out, x + dx, z + dz, floor + height, leaf);
}

function blossom(out, x, z, floor, bend, height, size, stem, petal) {
  const tx = x + bend, tz = z + .9, top = floor + height;
  blade(out, x, z, floor, bend, .9, .62, height, stem, stem);
  // Two faces give the small petals a shaded fold in the middle.
  const shaded = mix(petal, stem, .23);
  vertex(out, tx - size, tz, top + .3, shaded);
  vertex(out, tx + size, tz, top + .3, petal);
  vertex(out, tx + .28, tz - .60, top + size, petal);
  vertex(out, tx - size, tz, top + .3, shaded);
  vertex(out, tx + size, tz, top + .3, petal);
  vertex(out, tx - .28, tz + .60, top - size * .65, shaded);
}

/**
 * Add an occasional tuft or flower to a level grass tile. The larger field
 * pattern gathers them into patches, with at most four triangles per tile.
 */
export function paintMeadowDetails(out, x, z, floor, base, theme, field) {
  const style = STYLES[theme] || STYLES.meadow;
  if (noise(x, z, 1) >= style.density * (.38 + 1.24 * field)) return;

  const rand = (salt) => noise(x, z, salt);
  const px = (x + .29 + .42 * rand(2)) * TILE;
  const pz = (z + .29 + .42 * rand(3)) * TILE;
  const y = floor + .08;
  const lean = rand(4) < .5 ? -1 : 1;
  const size = .76 + .25 * rand(5);
  const height = style.height * size;
  const root = mix(base, style.root, .72);
  const leaf = mix(base, style.leaf, .80);
  blade(out, px - lean * 1.6, pz + .8, y, -lean * 3.7 * size, -1, 1.24 * size, height * .8, root, leaf);
  if (rand(6) < style.blooms * (.55 + .9 * field)) {
    const flower = style.flowers[Math.floor(rand(7) * style.flowers.length)];
    const bloomHeight = 4.2 + style.height * .37 + .9 * rand(8);
    blossom(out, px + lean * 1.7, pz - .6, y, lean * 1.25, bloomHeight, 2.45 * size, root, flower);
  } else {
    blade(out, px + lean * 1.3, pz - .5, y, lean * 3.6 * size, 1.5, 1.10 * size, height, root, leaf);
    if (rand(9) > .60) blade(out, px, pz + 1.6, y, lean * 1.4, 1, .88, height * .63, root, mix(root, leaf, .65));
  }
}
