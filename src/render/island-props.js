// The larger island props start as small solid meshes. Bake one view of each
// model into a transparent sprite and let the existing world renderer place
// it at its usual tile and depth. One WebGL context serves every model, and
// the baked pictures don't need that context or any GPU work to draw again.
import { TILE } from '../config.js';
import { MeshBuilder } from '../preview-25d/webgl.js';
import { bakeBudget } from './governor.js';
import { drawBuildingSun, drawLayeredObject } from './streetdepth.js';

const CREAM = '#fff0d2', STONE = '#ccb39b', WOOD = '#926c56';
const INK = '#465563', GOLD = '#edb550', WATER = '#84b5ae';

const ROWS = {
  shophouse_row_mint: ['#a3bfaa', '#49796d', '#9b6d62', 345],
  shophouse_row_peach: ['#e8af9d', '#a05753', '#935c55', 339],
  shophouse_row_butter: ['#f1d493', '#9e654e', '#a86c51', 350],
  shophouse_row_lilac: ['#c9b8ce', '#776885', '#9f6473', 349],
};

function wall(mesh, x, y, z, w, h, colour) {
  mesh.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], colour);
}

function arch(mesh, x, y, z, radius, height, colour) {
  wall(mesh, x, y, z, 2 * radius, height, colour);
  for (let i = 0; i < 8; i++) {
    const a = Math.PI * i / 8, b = Math.PI * (i + 1) / 8, cy = y + height;
    mesh.tri([x, cy, z], [x + Math.cos(a) * radius, cy + Math.sin(a) * radius, z],
      [x + Math.cos(b) * radius, cy + Math.sin(b) * radius, z], colour);
  }
}

function roof(mesh, x, y, z, w, d, height, colour) {
  const l = x - w / 2, r = x + w / 2, n = z - d / 2, s = z + d / 2;
  mesh.quad([l, y, s], [r, y, s], [r, y + height, z], [l, y + height, z], colour);
  mesh.quad([r, y, n], [l, y, n], [l, y + height, z], [r, y + height, z], colour);
  mesh.tri([r, y, s], [r, y, n], [r, y + height, z], STONE);
  mesh.tri([l, y, n], [l, y, s], [l, y + height, z], STONE);
  mesh.box(x, y + height - .025, z, w + .07, .065, .085, '#8c5d58');
  mesh.box(x, y - .06, s, w + .06, .095, .09, colour);
  // Narrow ridges catch the light on the red roof tiles.
  for (let i = 1, count = Math.ceil(w / .15); i < count; i++) {
    const a = l + w * i / count, b = a + .019;
    mesh.quad([a, y + .01, s], [b, y + .01, s], [b, y + height + .01, z], [a, y + height + .01, z], '#bb8371');
  }
}

function awning(mesh, x, y, z, w, d, colour) {
  const count = 7;
  for (let i = 0; i < count; i++) {
    const a = x - w / 2 + i * w / count, b = a + w / count, tint = i % 2 ? CREAM : colour;
    mesh.quad([a, y - .16, z + d], [b, y - .16, z + d], [b, y, z], [a, y, z], tint);
    wall(mesh, (a + b) / 2, y - .24, z + d, b - a, .08, tint);
  }
}

function shutters(mesh, x, y, z, colour) {
  arch(mesh, x, y - .035, z, .20, .36, CREAM);
  arch(mesh, x, y, z + .009, .153, .33, INK);
  for (const side of [-1, 1]) {
    mesh.box(x + side * .205, y, z + .023, .075, .36, .055, colour);
    for (let i = 1; i < 5; i++) mesh.box(x + side * .205, y + i * .067, z + .061, .066, .017, .016, STONE);
  }
  mesh.box(x, y - .042, z + .025, .53, .055, .115, CREAM);
}

function shophouses(mesh, [paint, sash, tiles]) {
  mesh.box(0, 0, 0, 3.18, .09, 1.74, STONE);
  for (const i of [-1, 0, 1]) {
    const x = 1.01 * i, h = i === 0 ? 1.94 : 1.76;
    mesh.box(x, .09, -.11, 1.02, h, 1.48, paint);
    roof(mesh, x, h + .18, -.11, 1.10, 1.60, .32, tiles);
    mesh.box(x, h + .09, -.11, 1.08, .1, 1.59, CREAM);
    wall(mesh, x, .16, .644, .95, .62, '#79625c');
    for (const j of [-1, 1]) {
      const u = x + j * .237;
      arch(mesh, u, .18, .653, .153, .39, CREAM);
      arch(mesh, u, .18, .663, .124, .36, INK);
    }
    shutters(mesh, x, 1.06, .645, sash);
    if (i) {
      mesh.cylinder(x + .29 * i, .66, .724, .023, .16, WOOD, 6);
      mesh.sphere(x + .29 * i, .68, .724, .057, .076, .057, '#c36959', 8, 5);
    }
    awning(mesh, x, .98, .655, .94, .31, sash);
  }
}

function dome(mesh, x, y, z, r, h) {
  const rings = [[0, .74], [.16, .95], [.40, 1], [.65, .77], [.85, .51], [.97, .23], [1, 0]];
  const colours = ['#a76a31', '#ce8c38', '#e8a946', '#f1bd55', '#f1c96e', '#eab253'];
  const point = ([rise, size], i) => {
    const a = i * Math.PI / 8;
    return [x + Math.cos(a) * r * size, y + h * rise, z + Math.sin(a) * r * size];
  };
  for (let j = 0; j < rings.length - 1; j++) {
    for (let i = 0; i < 16; i++) {
      mesh.quad(point(rings[j], i), point(rings[j + 1], i), point(rings[j + 1], i + 1),
        point(rings[j], i + 1), colours[j]);
    }
  }
  mesh.cylinder(x, y + h - .01, z, r * .038, h * .27, '#976f3f', 6);
  mesh.sphere(x, y + 1.25 * h, z, r * .068, r * .068, r * .068, GOLD, 8, 4);
}

function goldenHall(mesh) {
  mesh.box(0, 0, 0, 3.65, .12, 2.58, STONE);
  mesh.box(0, .12, -.04, 3.35, 1.65, 2.29, CREAM);
  mesh.box(0, 1.73, -.04, 3.52, .12, 2.43, '#d6ae83');
  mesh.box(0, 1.84, -.04, 3.52, .075, 2.42, CREAM);
  mesh.box(0, .08, 1.29, 1.17, .09, .31, '#ddc4a9');
  for (const x of [-1.22, -.76, .76, 1.22]) {
    arch(mesh, x, .55, 1.119, .145, .56, '#ad8e72');
    arch(mesh, x, .59, 1.129, .112, .49, '#63877f');
    mesh.box(x, .58, 1.147, .029, .64, .025, CREAM);
  }
  arch(mesh, 0, .14, 1.125, .44, .82, '#be9268');
  arch(mesh, 0, .15, 1.138, .355, .80, '#406764');
  arch(mesh, 0, .18, 1.151, .267, .72, INK);
  mesh.cylinder(0, 1.90, -.05, .77, .22, '#a97749', 16);
  dome(mesh, 0, 2.12, -.05, .91, 1.01);
  for (const x of [-1.45, 1.45]) {
    mesh.cylinder(x, .13, -.87, .23, 2.10, CREAM, 8);
    mesh.cylinder(x, 2.17, -.87, .28, .09, STONE, 8);
    dome(mesh, x, 2.25, -.87, .26, .40);
  }
}

function bankBooth(mesh) {
  mesh.box(0, 0, 0, 1.27, .10, .83, STONE);
  mesh.box(0, .10, -.05, 1.12, .46, .68, WOOD);
  mesh.box(0, .54, .03, 1.28, .10, .81, '#dfb889');
  for (const x of [-.52, .52]) {
    mesh.box(x, .57, -.30, .076, .73, .074, WOOD);
    mesh.box(x, .61, .30, .072, .69, .072, WOOD);
  }
  mesh.box(0, 1.27, -.06, 1.31, .09, .80, '#5c8e7c');
  awning(mesh, 0, 1.31, .22, 1.39, .35, '#608c7d');
  mesh.box(0, .80, -.28, .58, .27, .05, GOLD);
  mesh.box(0, .91, -.247, .39, .038, .015, WOOD);
  mesh.cylinder(-.31, .634, .25, .105, .065, '#c49047', 8);
  mesh.cylinder(-.30, .694, .245, .086, .035, GOLD, 8);
}

function waterFeature(mesh) {
  mesh.cylinder(0, 0, 0, .71, .10, '#a99789', 12);
  mesh.cylinder(0, .09, 0, .66, .19, '#76988f', 12);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    mesh.sphere(.652 * Math.cos(a), .183, .652 * Math.sin(a), .056, .06, .056, i % 2 ? CREAM : '#afc9b2', 7, 4);
  }
  mesh.cylinder(0, .266, 0, .675, .047, '#e9d3b2', 12);
  mesh.cylinder(0, .313, 0, .585, .016, WATER, 12);
  mesh.cylinder(0, .323, 0, .135, .37, STONE, 8);
  mesh.cylinder(0, .661, 0, .23, .09, CREAM, 12);
  mesh.cylinder(0, .752, 0, .177, .018, WATER, 12);
  mesh.sphere(0, .857, 0, .052, .146, .052, '#c9ebdb', 8, 5);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    mesh.sphere(.359 * Math.cos(a), .348, .359 * Math.sin(a), .055, .027, .055, '#b8d9ce', 7, 4);
  }
}

function lighthouse(mesh) {
  mesh.box(0, 0, 0, 1.79, .16, 1.43, '#a39885');
  mesh.cylinder(0, .15, 0, .53, .16, STONE, 12);
  mesh.cylinder(0, .30, 0, .40, 1.50, CREAM, 12);
  mesh.cylinder(0, .86, 0, .409, .23, '#b46759', 12);
  mesh.cylinder(0, 1.79, 0, .53, .11, '#8d574e', 12);
  mesh.cylinder(0, 1.90, 0, .385, .37, '#cfab6d', 12);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    mesh.cylinder(.38 * Math.cos(a), 1.90, .38 * Math.sin(a), .033, .40, INK, 6);
  }
  dome(mesh, 0, 2.30, 0, .48, .29);
  arch(mesh, 0, .34, .402, .125, .32, '#58746d');
}

function stiltHouse(mesh) {
  for (const x of [-1.16, 0, 1.16]) {
    for (const z of [-.68, .62]) mesh.box(x, 0, z, .14, .72, .14, WOOD);
  }
  mesh.box(0, .61, .08, 2.9, .13, 1.83, '#b9906d');
  mesh.box(0, .74, -.19, 2.64, 1.09, 1.29, '#d3a986');
  roof(mesh, 0, 1.87, -.12, 2.89, 1.70, .56, '#a67162');
  mesh.box(0, 1.79, -.19, 2.77, .10, 1.45, CREAM);
  for (let i = 0; i < 4; i++) wall(mesh, 0, .82 + i * .20, .464, 2.57, .029, '#ba8d70');
  shutters(mesh, -.79, 1.12, .48, '#648b7b');
  shutters(mesh, .79, 1.12, .48, '#648b7b');
  arch(mesh, 0, .76, .478, .23, .63, '#6f5b56');
  for (let i = 0; i < 4; i++) mesh.box(0, i * .146, 1.30 - .112 * i, .69, .14, .19, '#b48e6d');
}

function hawkerCentre(mesh) {
  mesh.box(0, 0, 0, 3.77, .12, 2.43, STONE);
  mesh.box(0, .12, -.23, 3.55, 1.12, 1.94, '#e6c29b');
  roof(mesh, 0, 1.62, -.05, 3.89, 2.31, .53, '#aa6b54');
  for (const x of [-1.69, -.57, .57, 1.69]) {
    mesh.box(x, .13, 1.02, .14, 1.50, .15, '#a97e61');
  }
  for (const [i, x] of [-1.13, 0, 1.13].entries()) {
    const colour = ['#678e74', '#be765d', '#bd9b56'][i];
    wall(mesh, x, .43, .75, .97, .78, INK);
    mesh.box(x, .15, .77, .93, .34, .32, colour);
    mesh.box(x, .48, .77, .98, .066, .42, CREAM);
    awning(mesh, x, 1.21, .775, .98, .31, colour);
  }
  mesh.box(0, 1.30, 1.06, 3.54, .29, .12, '#7d7567');
  mesh.box(0, 1.36, 1.134, 1.70, .17, .039, '#edce92');
}

// Four faces of a narrow timber or steel span, so even diagonal supports
// have a light side and a dark side.
function beam(mesh, a, b, width, colour) {
  const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2];
  const length = Math.hypot(x, y, z), flat = Math.hypot(x, z);
  const r = width / 2;
  const u = flat ? [z / flat, 0, -x / flat] : [1, 0, 0];
  const v = [(y * u[2] - z * u[1]) / length, (z * u[0] - x * u[2]) / length, (x * u[1] - y * u[0]) / length];
  const around = (p) => [[-1, -1], [1, -1], [1, 1], [-1, 1]]
    .map(([s, t]) => p.map((value, i) => value + r * (s * u[i] + t * v[i])));
  const p = around(a), q = around(b);
  for (let i = 0; i < 4; i++) mesh.quad(p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i], colour);
}

function clanTemple(mesh) {
  mesh.box(0, 0, 0, 2.75, .15, 2.32, STONE);
  mesh.box(0, .15, -.09, 2.43, 1.18, 1.89, '#d5b38f');
  for (const x of [-1.02, -.40, .40, 1.02]) {
    mesh.cylinder(x, .18, .92, .092, 1.26, '#b65d55', 10);
    mesh.cylinder(x, .17, .92, .122, .105, CREAM, 10);
    mesh.cylinder(x, 1.35, .92, .119, .095, GOLD, 10);
  }
  mesh.box(0, .17, .86, .66, .91, .055, '#874744');
  wall(mesh, -.16, .24, .891, .268, .76, '#ac6357');
  wall(mesh, .16, .24, .891, .268, .76, '#9b534b');
  mesh.box(0, 1.39, -.10, 2.70, .11, 2.12, '#9e5450');
  for (let i = 0; i < 16; i++) {
    const x = i * .18 - 1.44, right = x + .18;
    const eave = (u) => 1.50 + .30 * Math.pow(Math.abs(u) / 1.44, 5);
    const ridge = (u) => 2.07 + .24 * Math.pow(Math.abs(u) / 1.44, 5);
    mesh.quad([x, eave(x), 1.06], [right, eave(right), 1.06], [right, ridge(right), -.10], [x, ridge(x), -.10], i % 2 ? '#699681' : '#527e6d');
    mesh.quad([right, eave(right), -1.24], [x, eave(x), -1.24], [x, ridge(x), -.10], [right, ridge(right), -.10], '#557c69');
    beam(mesh, [x, eave(x) + .025, 1.07], [x, ridge(x) + .025, -.10], .046, '#89aa91');
    beam(mesh, [x, ridge(x), -.10], [right, ridge(right), -.10], .072, '#cc9c62');
  }
  mesh.sphere(0, 2.19, -.10, .123, .15, .104, '#bf645d', 9, 5);
  for (const s of [-1, 1]) {
    mesh.tri([s * 1.44, 1.80, -1.24], [s * 1.44, 1.80, 1.06], [s * 1.44, 2.31, -.10], '#bd8961');
    mesh.sphere(s * 1.16, .37, 1.12, .18, .222, .16, '#d5c1a8', 8, 4);
    mesh.sphere(s * .79, 1.04, .98, .091, .115, .087, '#cf6553', 8, 4);
    beam(mesh, [s * 1.18, 2.14, -.1], [s * 1.44, 2.35, -.1], .079, GOLD);
  }
}

function theatreDome(mesh, x, z, r, height) {
  const base = .82, step = Math.PI / 10;
  mesh.cylinder(x, .13, z, r, base - .13, '#597e88', 16);
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8, px = x + r * Math.cos(a), pz = z + r * Math.sin(a);
    mesh.box(px, .16, pz, .045, .66, .045, '#c5c4af');
    const b = a + Math.PI / 14;
    beam(mesh, [px, .36, pz], [x + r * Math.cos(b), .77, z + r * Math.sin(b)], .075, CREAM);
  }
  mesh.cylinder(x, base - .04, z, r * 1.04, .085, CREAM, 20);
  const point = (a, h, swell = 1) => [x + r * swell * Math.cos(a) * Math.cos(h), base + height * swell * Math.sin(h), z + r * swell * Math.sin(a) * Math.cos(h)];
  const palettes = ['#798899', '#aab2b1', '#d6c5a1', '#e2d0aa', '#9ba5a8'];
  for (let band = 0; band < 5; band++) {
    for (let i = 0; i < 20; i++) {
      const a = i * step, b = a + step, h = band * step, next = h + step;
      const corners = [point(a, h), point(a, next), point(b, next), point(b, h)];
      const tip = point(a + step / 2, h + step / 2, band === 4 ? 1.057 : 1.13);
      for (let n = 0; n < 4; n++) mesh.tri(corners[n], corners[(n + 1) % 4], tip, palettes[(n + i + band) % 5]);
    }
  }
}

function theatres(mesh) {
  mesh.box(0, 0, 0, 3.89, .14, 2.54, STONE);
  theatreDome(mesh, -.72, .12, 1.10, 1.14);
  theatreDome(mesh, .99, -.54, .85, .83);
  for (const x of [-1.47, 1.48]) {
    mesh.cylinder(x, .09, 1.00, .29, .16, '#e9d1b0', 12);
    mesh.sphere(x, .34, 1.00, .24, .22, .24, '#7b9b73', 8, 5);
  }
  for (let n = 0; n < 3; n++) mesh.box(.06, .047 * n, 1.24 - .095 * n, .80, .05, .20, CREAM);
}

function supertree(mesh, tall) {
  const paint = tall ? '#96648b' : '#497f71', tip = 2.08 + (tall ? .34 : 0);
  mesh.cylinder(0, 0, 0, .64, .12, STONE, 14);
  mesh.cylinder(0, .12, 0, .56, .08, '#678868', 14);
  mesh.cylinder(0, .17, 0, .23, tip * .70, '#708d65', 10);
  const rings = [[.42, .12], [.25, tip * .62], [.46, tip * .82], [.78, tip * .93], [1, tip]];
  const point = ([r, y], index) => [r * Math.cos(index * Math.PI / 5), y, r * Math.sin(index * Math.PI / 5)];
  for (let i = 0; i < 10; i++) {
    for (let j = 1; j < rings.length; j++) beam(mesh, point(rings[j - 1], i), point(rings[j], i), .046, paint);
    beam(mesh, point(rings[0], i), point(rings[1], i + 1), .027, paint);
    for (let j = 2; j < rings.length; j++) {
      beam(mesh, point(rings[j], i), point(rings[j], i + 1), .04, paint);
      if (j === 3) beam(mesh, point(rings[j], i), point(rings[j + 1], i + 1), .032, paint);
    }
    const [x, y, z] = point(rings[3], i);
    mesh.sphere(x, y - .07, z, .043, .043, .043, '#f5cb76', 7, 4);
    const h = .23 + i % 5 * .23, r = h < .6 ? .41 : .29, a = i * Math.PI / 5;
    mesh.sphere(r * Math.cos(a), h, r * Math.sin(a), .15, .15, .13, i % 2 ? '#7fa265' : '#88a66b', 8, 4);
    mesh.sphere((r + .07) * Math.cos(a), h + .09, (r + .07) * Math.sin(a), .054, .052, .051, i % 2 ? '#db91aa' : '#d9ae78', 7, 4);
  }
}

function lifeguardTower(mesh) {
  for (const x of [-.56, .56]) {
    for (const z of [-.58, .27]) mesh.box(x, 0, z, .11, .87, .11, '#bb6e5d');
    beam(mesh, [x, .05, -.58], [x, .83, .27], .058, CREAM);
    beam(mesh, [x, .05, .27], [x, .83, -.58], .058, CREAM);
  }
  mesh.box(0, .85, -.13, 1.36, .12, 1.21, '#c89572');
  mesh.box(0, .97, -.33, 1.02, .66, .78, '#bc7560');
  roof(mesh, 0, 1.62, -.33, 1.56, 1.19, .36, '#c07762');
  wall(mesh, 0, 1.11, .066, .82, .37, '#698b93');
  for (const x of [-.41, 0, .41]) mesh.box(x, 1.07, .077, .048, .46, .045, CREAM);
  for (let i = 0; i < 6; i++) mesh.box(.60, i * .139, 1.01 - i * .116, .36, .13, .15, STONE);
  beam(mesh, [.40, .05, 1.06], [.40, .96, .35], .048, '#a96357');
  beam(mesh, [.80, .05, 1.06], [.80, .96, .35], .048, '#a96357');
  mesh.cylinder(.82, .95, -.47, .031, 1.02, CREAM, 7);
  wall(mesh, 1.045, 1.72, -.466, .42, .105, GOLD);
  wall(mesh, 1.045, 1.825, -.466, .42, .105, '#c65f54');
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    mesh.sphere(-.40 + .125 * Math.cos(a), .97 + .125 * Math.sin(a), .487, .038, .042, .028, i % 3 ? '#bf6857' : CREAM, 6, 4);
  }
}

const PROPS = {
  golden_dome_hall: { build: goldenHall, aspect: 510 / 512 },
  lighthouse: { build: lighthouse, aspect: 269 / 256 },
  stilt_house: { build: stiltHouse, aspect: 297 / 384 },
  hawker_centre: { build: hawkerCentre, aspect: 390 / 512 },
  chinese_temple: { build: clanTemple, aspect: 385 / 384 },
  spiky_dome_theatre: { build: theatres, aspect: 384 / 512 },
  supertree_tall: { build: (mesh) => supertree(mesh, true), aspect: 320 / 256 },
  supertree_short: { build: (mesh) => supertree(mesh, false), aspect: 277 / 256 },
  lifeguard_tower: { build: lifeguardTower, aspect: 253 / 256 },
  bank_booth: { build: bankBooth, aspect: 163 / 176, width: 56, maxHeight: 54, foot: 16 },
  peranakan_fountain: { build: waterFeature, aspect: 195 / 200, width: 64, maxHeight: 56, foot: 15 },
};
for (const [id, palette] of Object.entries(ROWS)) {
  PROPS[id] = { build: (mesh) => shophouses(mesh, palette), aspect: palette[3] / 384 };
}

const stamps = new Map();
let painter;
const VERT = `
  attribute vec3 a_point, a_ink;
  uniform vec4 u_crop;
  varying mediump vec3 v_ink;
  void main() {
    float x = a_point.x - .23 * a_point.z;
    float y = .85 * a_point.y - .50 * a_point.z - .06 * a_point.x;
    float z = dot(a_point, vec3(.1955, .5138, .85));
    gl_Position = vec4((vec2(x, y) - u_crop.xy) * u_crop.zw - 1.0, -z / 32.0, 1.0);
    v_ink = a_ink;
  }
`;
const FRAG = `
  precision mediump float;
  varying mediump vec3 v_ink;
  void main() { gl_FragColor = vec4(v_ink, 1.0); }
`;

function shader(gl, type, source) {
  const handle = gl.createShader(type);
  gl.shaderSource(handle, source);
  gl.compileShader(handle);
  if (!gl.getShaderParameter(handle, gl.COMPILE_STATUS)) throw new Error('Could not compile scenery colours.');
  return handle;
}

function createPainter() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const vert = shader(gl, gl.VERTEX_SHADER, VERT);
  const frag = shader(gl, gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const point = gl.getAttribLocation(program, 'a_point'), ink = gl.getAttribLocation(program, 'a_ink');
  const crop = gl.getUniformLocation(program, 'u_crop');
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(point);
  gl.enableVertexAttribArray(ink);
  gl.vertexAttribPointer(point, 3, gl.FLOAT, false, 24, 0);
  gl.vertexAttribPointer(ink, 3, gl.FLOAT, false, 24, 12);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { painter = undefined; });
  return { canvas, gl, crop };
}

function makeStamp(model, width, height) {
  if (painter === undefined) painter = createPainter();
  if (!painter) return null;
  const { canvas, gl, crop } = painter;
  if (gl.isContextLost()) return null;
  const builder = new MeshBuilder();
  model.build(builder);
  const points = builder.vertices;
  let left = Infinity, bottom = Infinity, right = -Infinity, top = -Infinity;
  for (let i = 0; i < points.length; i += 6) {
    const x = points[i] - .23 * points[i + 2], y = .85 * points[i + 1] - .50 * points[i + 2] - .06 * points[i];
    left = Math.min(left, x); right = Math.max(right, x);
    bottom = Math.min(bottom, y); top = Math.max(top, y);
  }
  const margin = .025;
  const w = Math.ceil(width * 2), h = Math.ceil(height * 2);
  canvas.width = w;
  canvas.height = h;
  gl.viewport(0, 0, w, h);
  gl.uniform4f(crop, left - margin, bottom - margin, 2 / (right - left + 2 * margin), 2 / (top - bottom + 2 * margin));
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  gl.drawArrays(gl.TRIANGLES, 0, points.length / 6);
  if (gl.isContextLost()) return null;
  const stamp = document.createElement('canvas');
  stamp.width = w; stamp.height = h;
  const context = stamp.getContext('2d');
  if (!context) return null;
  context.drawImage(canvas, 0, 0);
  return stamp;
}

function stampFor(id, model, w, h) {
  if (painter !== null && !stamps.has(id) && typeof document !== 'undefined' && bakeBudget.ok()) {
    try {
      const stamp = bakeBudget.run(() => makeStamp(model, w, h));
      if (stamp) stamps.set(id, stamp);
    } catch {
      painter = null;
    }
  }
  return stamps.get(id);
}

/** Draw the model at the painted art's usual centre, dimensions and foot. */
export function drawIslandProp(ctx, obj, cx, cy, upperAlpha = 1, light = null) {
  const model = PROPS[obj.objId];
  if (!model || !ctx?.drawImage) return false;
  const maxWidth = model.width ?? obj.def.footprint[0] * TILE * (obj.def.artScale || 1.1);
  const w = Math.min(maxWidth, (model.maxHeight ?? Infinity) / model.aspect), h = w * model.aspect;
  const stamp = stampFor(obj.objId, model, w, h);
  if (!stamp) return false;
  const foot = cy + (model.foot ?? 16), x = cx - w / 2, y = foot - h;
  if (!obj.def.footprint) {
    ctx.save();
    ctx.fillStyle = 'rgba(34,48,74,0.16)';
    ctx.beginPath();
    ctx.ellipse(cx, foot - 1, Math.min(w * .42, 22), Math.min(h * .12, 5), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (upperAlpha < 1) drawLayeredObject(ctx, stamp, x, y, w, h, upperAlpha, .34);
  else ctx.drawImage(stamp, x, y, w, h);
  if (light && (obj.def.footprint || obj.def.type === 'bank')) drawBuildingSun(ctx, stamp, x, y, w, h, light, upperAlpha);
  return true;
}
