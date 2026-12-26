import { TILE } from '../config.js';

const rgb = (hex) => [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255];

function meadowStyle(density, blooms, height, root, leaf, flowers) {
  return { density, blooms, height, root: rgb(root), leaf: rgb(leaf), flowers: flowers.map(rgb) };
}

const STYLES = {
  meadow: meadowStyle(.095, .4, 8.5, 0x24583d, 0xeff168, [0xffbd33, 0xfff5bf, 0xff9ca4]),
  park: meadowStyle(.115, .55, 8.4, 0x275c45, 0xe6ed7b, [0xff97aa, 0xfff6c7, 0xffca36]),
  woodland: meadowStyle(.25, 0, 7.6, 0x395748, 0xabc471, [0xad8255, 0xc29a59]),
  duff: meadowStyle(.23, 0, 6.5, 0x535941, 0xb3b478, [0xa17550, 0xc3a777]),
  wetland: meadowStyle(.20, 0, 10.6, 0x456f58, 0xc3c287, [0xa3865d]),
  alpine: meadowStyle(.20, .19, 5.7, 0x778f93, 0xc2cfaa, [0xf5e3bb, 0xc2a7d7, 0xafcddb]),
  bleak: meadowStyle(.16, 0, 5.4, 0x6b6959, 0xc1ac7a, [0x9b8773, 0xa99f81]),
  field: meadowStyle(.22, 0, 4.5, 0x726747, 0xd0b984, []),
};
const ALPINE_SLATE = rgb(0x81999e), ALPINE_EDGE = rgb(0xd5e0df);
const GOLD = rgb(0xffaa28), CREAM = rgb(0xfff8bc);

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

// The shade cast by a raised walkway sits entirely on the grass side.
// Fade into the same two corner colours as the surface underneath it.
export function paintMeadowVerge(out, x, z, floor, shades, edge, theme) {
  const next = (edge + 1) % 4;
  const root = (STYLES[theme] || STYLES.meadow).root;
  const ox = (x + (edge === 1 || edge === 2 ? 1 : 0)) * TILE;
  const oz = (z + (edge > 1 ? 1 : 0)) * TILE;
  const dx = edge === 0 ? 1 : edge === 2 ? -1 : 0;
  const dz = edge === 1 ? 1 : edge === 3 ? -1 : 0;
  const ex = ox + dx * TILE, ez = oz + dz * TILE;
  const depth = [6.5, 3, 2.5, 5][edge], y = floor + .15;
  const shade = edge === 0 || edge === 3 ? .59 : .36;
  const a = mix(shades[edge], root, shade), b = mix(shades[next], root, shade);
  vertex(out, ox, oz, y, a);
  vertex(out, ex, ez, y, b);
  vertex(out, ox - dz * depth, oz + dx * depth, y, shades[edge]);
  vertex(out, ex, ez, y, b);
  vertex(out, ex - dz * depth, ez + dx * depth, y, shades[next]);
  vertex(out, ox - dz * depth, oz + dx * depth, y, shades[edge]);
  const tuft = theme === 'park' || theme === 'meadow' ? .37 : theme === 'field' || theme === 'wetland' ? .26 : 0;
  if (noise(x, z, 90 + edge) >= tuft) return;
  const d = 6 + noise(x, z, 94 + edge) * (TILE - 12);
  const tx = ox + dx * d - dz * 3, tz = oz + dz * d + dx * 3;
  const tip = mix(shades[edge], STYLES[theme].leaf, .74);
  if (theme === 'wetland') {
    blade(out, tx, tz, y + .05, -1.1, -.5, 1, 7.2, root, tip, a);
    blade(out, tx + .7, tz + .5, y + .05, 1.4, .4, .9, 4.8, root, tip, b);
    return;
  }
  blade(out, tx, tz, y + .05, -2.6, -.5, 1.4, 3.8, root, tip, a);
  blade(out, tx + .8, tz + .7, y + .05, 2.2, -.7, 1.3, 5.1, root, tip, b);
}

// Two planes meet at the fold of each leaf. Highlights break up the
// silhouette without a moving sprite or an additional draw pass.
function frond(out, x, z, y, reach, height, root, mid, tip) {
  const side = reach < 0 ? -1 : 1, w = height * .18;
  const knee = x + reach * .4, bend = y + height * .72;
  vertex(out, x - side * .65, z, y, root);
  vertex(out, knee - side * w, z, bend, mid);
  vertex(out, knee + side * w, z, bend - w, root);
  vertex(out, knee - side * w, z, bend, mid);
  vertex(out, knee + side * w, z, bend - w, mid);
  vertex(out, x + reach, z - .4, y + height, tip);
}

function wildflower(out, x, z, y, height, lean, petal, root) {
  const tx = x + lean, top = y + height;
  blade(out, x, z, y, lean, .3, .72, height, root, root);
  const shade = mix(petal, root, .32), lit = mix(petal, CREAM, .54);
  // Four petals and a little golden centre. A small step towards the
  // camera keeps their faces in front of the stem in the depth buffer.
  for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
    vertex(out, tx, z + 1, top, shade);
    vertex(out, tx + 2.85 * dx, z + 1, top + .9 * dy, petal);
    vertex(out, tx + .9 * dx, z + 1, top + 2.7 * dy, dy > 0 ? lit : petal);
  }
  vertex(out, tx - 1.6, z + 1.5, top + .7, GOLD);
  vertex(out, tx + 1.6, z + 1.5, top + .7, CREAM);
  vertex(out, tx, z + 1.5, top - 1.5, GOLD);
}

/** Bake isolated bunches into the same mesh as the level grass. */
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

  if (theme === 'meadow' || theme === 'park') {
    const s = .8 + .32 * rand(5);
    const high = style.height * s;
    const mid = mix(base, leaf, .43);
    const shade = mix(base, root, .52);
    chip(out, px + .8, pz + .7, y, 7.6 * s, 2.1, .1, side, shade, shade, base);
    frond(out, px - 1, pz, y, -6.3 * s, high * .67, root, base, leaf);
    frond(out, px + 1, pz + .7, y, 6.1 * s, high * .79, root, mid, leaf);
    if (shape < style.blooms) {
      const petal = style.flowers[Math.floor(rand(7) * style.flowers.length)];
      wildflower(out, px, pz + 1, y, high + 1.9, lean * 2.5, petal, root);
      if (rand(8) > .55) blossom(out, px - side * 3, pz, y, -side * 1.2, high * .8, 1.7, root, petal);
    } else {
      frond(out, px, pz + 1, y, lean * 3.8, high + 1.2, root, mid, leaf);
      blade(out, px, pz + 1.6, y, -side * 3, -.5, 1.5, high * .56, root, mid);
    }
    return;
  }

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
    const shade = mix(base, root, .58);
    chip(out, px + 1, pz + 1, y, 4.5 * size, 1.8, .1, side, shade, shade, base);
    blade(out, px - 1.8, pz + 1, y, -2.45 * size, -.8, 1.05 * size, height * .68, root, leaf, base);
    blade(out, px + .5, pz - .8, y, lean * 1.7, -1, 1.07 * size, height, root, reed, base);
    blade(out, px + 2.6, pz + .8, y, 2.75 * size, .4, 1.34 * size, height * .77, root, leaf, base);
    return;
  }
  if ((theme === 'alpine' && shape < .62) || theme === 'bleak' || theme === 'field') {
    const light = theme === 'alpine' ? mix(base, ALPINE_EDGE, .65) : leaf;
    const shade = theme === 'alpine' ? mix(base, ALPINE_SLATE, .68) : root;
    const shallow = theme === 'field';
    if (shallow) {
      const underside = mix(base, root, .5);
      chip(out, px + 1, pz + 1, y, 6.3 * size, 1.9, .1, side, underside, underside, base);
    }
    chip(out, px, pz, y, (shallow ? 6.3 : 4.25) * size, 2.3 * size, shallow ? 1.4 * size : 2.25 * size, side, shade, light, base);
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
