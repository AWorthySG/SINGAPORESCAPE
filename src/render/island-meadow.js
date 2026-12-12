import { TILE } from '../config.js';

const rgb = (hex) => [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255];

function meadowStyle(density, blooms, height, root, leaf, flowers) {
  return { density, blooms, height, root: rgb(root), leaf: rgb(leaf), flowers: flowers.map(rgb) };
}

const STYLES = {
  meadow: meadowStyle(.24, .43, 6.8, 0x4a754f, 0xb1ca78, [0xf9cf68, 0xffecb6, 0xe4a1bc]),
  park: meadowStyle(.20, .56, 6.4, 0x5a804b, 0xbcd17d, [0xf2c2d4, 0xffecc4, 0xd0c4e5]),
  woodland: meadowStyle(.25, 0, 7.6, 0x395748, 0xabc471, [0xad8255, 0xc29a59]),
  duff: meadowStyle(.23, 0, 6.5, 0x535941, 0xb3b478, [0xa17550, 0xc3a777]),
  wetland: meadowStyle(.20, 0, 10.6, 0x456f58, 0xc3c287, [0xa3865d]),
  alpine: meadowStyle(.20, .19, 5.7, 0x778f93, 0xc2cfaa, [0xf5e3bb, 0xc2a7d7, 0xafcddb]),
  bleak: meadowStyle(.16, 0, 5.4, 0x6b6959, 0xc1ac7a, [0x9b8773, 0xa99f81]),
  field: meadowStyle(.22, 0, 4.5, 0x726747, 0xd0b984, []),
};
const ALPINE_SLATE = rgb(0x81999e), ALPINE_EDGE = rgb(0xd5e0df);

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

function blade(out, x, z, floor, dx, dz, width, height, root, leaf, edge = root) {
  vertex(out, x - width, z + .38, floor, root);
  vertex(out, x + width, z - .38, floor, edge);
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

function chip(out, x, z, y, width, depth, rise, side, shade, light, base) {
  // The raised ridge gives a leaf or piece of scree a light side and a shadow.
  vertex(out, x - width, z + depth * .15, y, base);
  vertex(out, x + side * width * .2, z - depth, y + rise, light);
  vertex(out, x + width, z - depth * .3, y, shade);
  vertex(out, x - width, z + depth * .15, y, base);
  vertex(out, x + width, z - depth * .3, y, shade);
  vertex(out, x - side * width * .25, z + depth, y, light);
}

/**
 * Bake the local plants and litter into a level grass tile. Open ground has
 * room between swathes, and each selected tile uses at most four triangles.
 */
export function paintMeadowDetails(out, x, z, floor, base, theme, field) {
  const style = STYLES[theme] || STYLES.meadow;
  if (noise(x, z, 1) >= style.density * (1 + (field - .5) * 2.25)) return;

  const rand = (salt) => noise(x, z, salt);
  const px = (x + .31 + .38 * rand(2)) * TILE;
  const pz = (z + .31 + .38 * rand(3)) * TILE;
  const y = floor + .08;
  const lean = rand(4) * 2 - 1, side = lean < 0 ? -1 : 1;
  const size = .66 + .63 * rand(5);
  const height = style.height * size;
  const root = mix(base, style.root, .72);
  const leaf = mix(base, style.leaf, .64 + field * .23);
  const shape = rand(6);

  if (theme === 'woodland' || theme === 'duff') {
    if (shape < (theme === 'duff' ? .63 : .34)) {
      const litter = mix(base, style.flowers[shape < .17 ? 0 : 1], .72);
      chip(out, px, pz, y, 4.9 * size, 2.8 * size, 1.15, side, root, litter, base);
      blade(out, px + side * 3.7, pz - 2.4, y, side * 2.4, -.8, 1.2 * size, 2.6, root, litter, base);
    } else {
      // Flatten the side fronds so the fern spreads low and wide.
      blade(out, px - 1.3, pz + .8, y, -5.5 * size, -.9, 2.55 * size, height * .47, root, leaf, base);
      blade(out, px + 1.3, pz + .1, y, 6.1 * size, -1.7, 2.3 * size, height * .62, root, leaf, base);
      blade(out, px, pz - .8, y, lean * 3.6, -2.7, 2.1 * size, height, root, leaf, base);
    }
    return;
  }
  if (theme === 'wetland') {
    const reed = shape > .74 ? style.flowers[0] : leaf;
    blade(out, px - 1.8, pz + 1, y, -2.45 * size, -.8, 1.05 * size, height * .68, root, leaf, base);
    blade(out, px + .5, pz - .8, y, lean * 1.7, -1, 1.07 * size, height, root, reed, base);
    blade(out, px + 2.6, pz + .8, y, 2.75 * size, .4, 1.34 * size, height * .77, root, leaf, base);
    return;
  }
  if ((theme === 'alpine' && shape < .62) || theme === 'bleak' || theme === 'field') {
    const light = theme === 'alpine' ? mix(base, ALPINE_EDGE, .65) : leaf;
    const shade = theme === 'alpine' ? mix(base, ALPINE_SLATE, .68) : root;
    const shallow = theme === 'field';
    chip(out, px, pz, y, (shallow ? 6.3 : 4.25) * size, 2.3 * size, shallow ? .45 : 2.25 * size, side, shade, light, base);
    if (shape > .35) blade(out, px + side * 3.1, pz + 2, y, side * 1.9, .5, 1.45 * size, height * .65, root, leaf, base);
    return;
  }

  blade(out, px - side * 1.7, pz + .8, y, (-side * 2.55 + lean * .9) * size, -1, 1.46 * size, height * .72, root, leaf, base);
  if (shape < style.blooms * (.55 + .9 * field) || (theme === 'alpine' && shape > .87)) {
    const flower = style.flowers[Math.floor(rand(7) * style.flowers.length)];
    const bloomHeight = 4.2 + style.height * .37 + .9 * rand(8);
    blossom(out, px + side * 1.7, pz - .6, y, lean * 2.65, bloomHeight, 2.65 * size, root, flower);
  } else {
    blade(out, px + side * 1.3, pz - .5, y, (side * 2 + lean * 3) * size, 1.5, 1.24 * size, height, root, leaf, base);
    if (rand(9) > .60) blade(out, px, pz + 1.6, y, lean * 2.9, 1.3, 1.14, height * .53, root, mix(root, leaf, .65), base);
  }
}
