export const AREA = { x0: 47, x1: 69, z0: 46, z1: 64 };

const mosque = { x0: 55, x1: 61, z0: 46, z1: 48 };
const westRow = { x0: 47, x1: 53, z0: 46, z1: 48 };
const eastRow = { x0: 63, x1: 69, z0: 46, z1: 49 };
const canal = { x0: 47, x1: 48, z0: 54, z1: 63 };
const gardens = [
  { x0: 49, x1: 53, z0: 63, z1: 64 },
  { x0: 64, x1: 69, z0: 63, z1: 64 },
  { x0: 68, x1: 69, z0: 54, z1: 60 },
  { x0: 50, x1: 50, z0: 49, z1: 50 },
];
const fountain = { x: 58, z: 51 };
const bank = { x: 52, z: 51 };
const blockedAreas = [mosque, westRow, eastRow, canal, ...gardens];
const contains = (x, z, area) => x >= area.x0 && x <= area.x1 && z >= area.z0 && z <= area.z1;

export function isSceneryBlocked(x, z) {
  return !contains(x, z, AREA)
    || blockedAreas.some((area) => contains(x, z, area))
    || (x === fountain.x && z === fountain.z)
    || (x === bank.x && z === bank.z);
}

const CREAM = '#ffefd0';
const TRIM = '#dfbc92';
const DOOR = '#344a59';
const MINT = '#6d9a86';
const TERRACOTTA = '#a35454';
const GOLD = '#e8ac44';
const PAVERS = ['#cfbea2', '#dbc9aa', '#d8c3a5', '#d4bfa5', '#d9c7aa'];
const PLAZA = ['#decdb3', '#dccaaf', '#e1cdb0', '#dbc8ae'];
const LAWN = ['#91a880', '#94a97d', '#8ea77b', '#9aad83'];
const PLANTS = ['#576f61', '#66866d', '#759773', '#859b66'];
const FLOWERS = ['#e99a8a', '#f1cb78', '#f6e7b0', '#ce8aaa'];
const PINK = { wall: '#e2a894', sash: '#765664', roof: '#a95d55' };
const TEAL = { wall: '#92b4a2', sash: '#426d67', roof: '#98756e' };
const LILAC = { wall: '#beb1c4', sash: '#6b647d', roof: '#9c6f7a' };
const BUTTER = { wall: '#dfc28e', sash: '#658076', roof: '#a96b58' };
function pick(items, x, z, seed = 0) {
  const value = Math.imul(x + 23, 73856093) ^ Math.imul(z + 47, 19349663) ^ Math.imul(seed + 1, 83492791);
  return items[(value >>> 0) % items.length];
}

function ground(mesh, x0, z0, x1, z1, y, color) {
  mesh.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], color);
}

function wall(mesh, x0, x1, y0, y1, z, color) {
  mesh.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], color);
}

function prism(mesh, a, b, r, color) {
  const [x, y, z] = a, [tx, ty, tz] = b;
  const length = Math.hypot(tx - x, ty - y, tz - z);
  const ax = (tx - x) / length, ay = (ty - y) / length, az = (tz - z) / length;
  const side = Math.abs(ay) < .95 ? [-az, 0, ax] : [ay, -ax, 0];
  const sl = Math.hypot(...side), ux = side[0] / sl, uy = side[1] / sl, uz = side[2] / sl;
  const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
  const at = (p, angle) => [
    p[0] + r * (ux * Math.cos(angle) + vx * Math.sin(angle)),
    p[1] + r * (uy * Math.cos(angle) + vy * Math.sin(angle)),
    p[2] + r * (uz * Math.cos(angle) + vz * Math.sin(angle)),
  ];
  for (let i = 0; i < 5; i++) {
    const p = i * Math.PI * .4, q = (i + 1) * Math.PI * .4;
    mesh.quad(at(a, p), at(a, q), at(b, q), at(b, p), color);
  }
}

function terrain(mesh) {
  mesh.box(58.5, -1.24, 55.5, 24.6, 1.23, 20.6, '#897b70');
  mesh.box(58.5, -.20, 55.5, 24.85, .13, 20.85, '#c0a78b');
  ground(mesh, 22, 22, 95, 93, -.76, '#76a7a3');
  ground(mesh, 43.5, 43.5, 74, 69, -.64, '#87b7ae');
  const margin = ['#849f79', '#8aa97b', '#8ba87e'];
  for (let z = AREA.z0; z <= AREA.z1; z++) {
    for (let x = AREA.x0; x <= AREA.x1; x++) {
      const plaza = x >= 54 && x <= 63 && z <= 61 && z >= 50;
      const garden = gardens.some((area) => contains(x, z, area));
      const path = (z >= 51 && z <= 52) || (x >= 54 && x <= 55);
      const border = x === AREA.x0 || x === AREA.x1 || z === AREA.z1;
      if (contains(x, z, canal)) continue;
      const paints = garden || (border && !path) ? LAWN : plaza ? PLAZA : PAVERS;
      ground(mesh, x, z, x + 1, z + 1, 0, pick(paints, x, z));
      if (!garden && (plaza || path || (x + z) % 3 === 0)) {
        const join = plaza ? '#c9b59c' : '#c3af96';
        ground(mesh, x, z, x + .025, z + 1, .003, join);
        ground(mesh, x, z, x + 1, z + .023, .004, join);
      }
      if ((x * 11 + z * 7) % 6 === 0 && !garden) {
        ground(mesh, x + .16, z + .60, x + .30, z + .64, .006, '#c9b697');
        ground(mesh, x + .71, z + .16, x + .81, z + .20, .006, '#e8d8bd');
      }
    }
  }
  const ring = [
    [46.2, 45.2, 70.8, 46], [46.2, 65, 70.8, 65.8],
    [46.2, 46, 47, 65], [70, 46, 70.8, 65],
  ];
  ring.forEach(([x0, z0, x1, z1], i) => ground(mesh, x0, z0, x1, z1, -.013, margin[i % margin.length]));
  // Edge stones catch the light and visually separate the playable terrace from the water.
  for (let x = 46; x < 71; x++) {
    mesh.box(x + .49, -.17, 65.84, .99, .16, .24, pick(PAVERS, x, 66));
    mesh.box(x + .49, -.17, 45.16, .99, .16, .24, pick(PAVERS, x, 45));
  }
  for (let z = 46; z < 66; z++) {
    mesh.box(46.14, -.17, z + .49, .23, .16, .99, pick(PAVERS, 46, z));
    mesh.box(70.85, -.17, z + .49, .23, .16, .99, pick(PAVERS, 70, z));
  }
  ground(mesh, 47, 54, 49, 64, -.006, '#628f8a');
  mesh.box(47.98, .006, 54.08, 2.02, .16, .2, '#a39e80');
  mesh.box(47.98, .006, 63.92, 2.02, .16, .2, '#a39e80');
  for (let z = 54; z < 64; z++) {
    mesh.box(48.92, .006, z + .5, .19, .14, .99, pick(PAVERS, 48, z));
    mesh.box(47.11, .006, z + .5, .18, .12, .99, pick(PAVERS, 47, z));
    ground(mesh, 47.28, z + .41, 47.89, z + .45, .001, '#83aaa0');
    ground(mesh, 48.10, z + .72, 48.55, z + .754, .001, '#97b8a8');
  }
  // A tiled rosette in the main square, sized to read underneath the sticker art.
  const rx = 58.5, rz = 55.5;
  const points = Array.from({ length: 16 }, (_, i) => {
    const angle = i * Math.PI / 8, r = i % 2 ? .62 : 1.12;
    return [rx + Math.cos(angle) * r, .009, rz + Math.sin(angle) * r];
  });
  for (let i = 0; i < points.length; i++) {
    mesh.tri([rx, .009, rz], points[(i + 1) % points.length], points[i], i % 2 ? '#a4a392' : '#e9d5b6');
  }
}

function arch(mesh, x, z, base, radius, height, fill, border) {
  wall(mesh, x - radius, x + radius, base, base + height, z, fill);
  const point = (r, i, dz) => {
    const a = i * Math.PI / 10;
    return [x + Math.cos(a) * r, base + height + Math.sin(a) * r, z + dz];
  };
  for (let i = 0; i < 10; i++) {
    mesh.tri([x, base + height, z], point(radius, i, 0), point(radius, i + 1, 0), fill);
    mesh.quad(point(radius + .075, i, .012), point(radius + .075, i + 1, .012),
      point(radius, i + 1, .012), point(radius, i, .012), border);
  }
  mesh.box(x - radius - .04, base, z, .09, height, .095, border);
  mesh.box(x + radius + .04, base, z, .09, height, .095, border);
}

function dome(mesh, x, z, y, radius, height) {
  const rings = [[0, .76], [.14, .95], [.40, 1], [.64, .82], [.84, .52], [.96, .22], [1, 0]];
  const tints = ['#9d642d', '#cc8d3c', '#e7a743', '#efbd58', '#f3cc73', '#e6af57'];
  const at = ([rise, scale], k) => {
    const a = k * Math.PI / 8;
    return [x + Math.cos(a) * radius * scale, y + rise * height, z + Math.sin(a) * radius * scale];
  };
  for (let j = 0; j < rings.length - 1; j++) {
    for (let i = 0; i < 16; i++) {
      mesh.quad(at(rings[j], i), at(rings[j + 1], i), at(rings[j + 1], i + 1), at(rings[j], i + 1),
        i % 4 === 1 && j > 1 ? '#f0bf63' : tints[j]);
    }
  }
  mesh.cylinder(x, y + height - .01, z, .047, .31, '#8f603b', 6);
  mesh.sphere(x, y + height + .28, z, .10, .10, .10, '#f5cf6f');
}

function hall(mesh) {
  mesh.box(58.5, 0, 47.5, 6.85, .26, 2.90, '#bba38c');
  mesh.box(58.5, .26, 47.4, 5.80, 2.05, 2.57, CREAM);
  mesh.box(58.5, .27, 47.47, 5.94, .23, 2.64, '#ba9e85');
  mesh.box(58.5, 2.19, 47.4, 6.08, .13, 2.73, TRIM);
  mesh.box(58.5, 2.32, 47.4, 6.21, .16, 2.79, '#fff2d4');
  mesh.box(58.5, 2.48, 47.4, 5.79, .29, 2.58, '#b89576');
  mesh.box(58.5, 2.77, 47.4, 5.94, .09, 2.70, CREAM);
  mesh.box(58.5, .02, 49.06, 2.35, .11, .44, '#d2b799');
  mesh.box(58.5, .12, 48.94, 2.35, .13, .44, '#e0c9aa');
  for (const dx of [-2.26, -1.42, 1.42, 2.26]) {
    arch(mesh, 58.5 + dx, 48.708, .72, .25, .62, '#72908a', '#bc9579');
    wall(mesh, 58.5 + dx - .025, 58.5 + dx + .025, .72, 1.56, 48.726, '#f0dabb');
  }
  arch(mesh, 58.5, 48.73, .26, .72, 1.23, DOOR, '#bb8c64');
  arch(mesh, 58.5, 48.755, .37, .48, 1.03, '#50736c', '#92a08d');
  wall(mesh, 58.47, 58.53, .37, 1.78, 48.77, '#b9976f');
  for (const dx of [-2.73, -.93, .93, 2.73]) {
    mesh.box(58.5 + dx, .27, 48.81, .15, 1.92, .28, '#e4c4a3');
    mesh.box(58.5 + dx, .29, 48.84, .23, .16, .33, CREAM);
    mesh.box(58.5 + dx, 2.04, 48.82, .24, .12, .30, '#ebbfa0');
  }
  mesh.cylinder(58.5, 2.84, 47.32, 1.19, .27, '#a46e42', 16);
  mesh.cylinder(58.5, 2.98, 47.32, 1.25, .11, GOLD, 16);
  dome(mesh, 58.5, 47.32, 3.09, 1.37, 1.37);
  for (const dx of [-2.78, 2.78]) {
    const x = 58.5 + dx, z = 46.68;
    mesh.box(x, .24, z, .82, .31, .80, TRIM);
    mesh.cylinder(x, .52, z, .37, 2.76, '#eed3ab', 8);
    mesh.cylinder(x, 1.95, z, .42, .10, '#c9946e', 8);
    mesh.cylinder(x, 3.14, z, .47, .27, '#cb9b76', 8);
    mesh.cylinder(x, 3.34, z, .39, .18, CREAM, 8);
    dome(mesh, x, z, 3.52, .43, .60);
  }
}

function roof(mesh, x, z, w, d, y, rise, color) {
  const a = x - w / 2, b = x + w / 2, front = z + d / 2, back = z - d / 2;
  mesh.quad([a, y, front], [b, y, front], [b, y + rise, z], [a, y + rise, z], color);
  mesh.quad([b, y, back], [a, y, back], [a, y + rise, z], [b, y + rise, z], color);
  mesh.tri([b, y, front], [b, y, back], [b, y + rise, z], '#bd937b');
  mesh.tri([a, y, back], [a, y, front], [a, y + rise, z], '#bc9381');
  mesh.box(x, y + rise - .014, z, w + .12, .095, .095, '#955f5a');
  for (let i = 1; i < w * 5; i++) {
    const ribX = a + i * .20;
    prism(mesh, [ribX, y + .022, front], [ribX, y + rise + .017, z], .018, '#ac7166');
  }
}

function awning(mesh, x, z, width, high, cloth, alternate) {
  const steps = Math.max(3, Math.round(width * 5));
  for (let i = 0; i < steps; i++) {
    const a = x - width / 2 + i * width / steps, b = a + width / steps;
    const tint = i % 2 ? alternate : cloth;
    mesh.quad([a, high - .25, z + .64], [b, high - .25, z + .64], [b, high, z], [a, high, z], tint);
    wall(mesh, a, b, high - .35, high - .25, z + .642, tint);
  }
}

function windowPair(mesh, x, z, y, sash) {
  arch(mesh, x, z, y, .24, .38, DOOR, '#ebd0aa');
  for (const s of [-1, 1]) {
    mesh.box(x + s * .145, y + .012, z + .024, .188, .477, .045, sash);
    for (let k = 1; k < 5; k++) {
      mesh.box(x + s * .145, y + k * .088, z + .052, .157, .018, .025, '#a1a087');
    }
  }
  mesh.box(x, y - .05, z + .018, .67, .062, .14, '#f9debb');
}

function shophouse(mesh, x, z, palette, setback) {
  const w = 2.22, d = 2.47, front = z + d / 2, h = 2.27 + setback;
  mesh.box(x, 0, z + .22, w + .11, .13, d + .55, '#a7967d');
  mesh.box(x, .12, z, w, h, d, palette.wall);
  mesh.box(x, .14, z, w + .05, .17, d + .05, '#c69d87');
  mesh.box(x, h + .12, z, w + .1, .12, d + .12, CREAM);
  roof(mesh, x, z, w + .13, d + .16, h + .23, .53, palette.roof);
  wall(mesh, x - 1.025, x + 1.025, .28, 1.29, front + .012, '#775b58');
  for (const s of [-1, 1]) {
    arch(mesh, x + s * .46, front + .03, .29, .34, .63, DOOR, TRIM);
    mesh.box(x + s * 1.014, .18, front + .24, .13, 1.14, .16, '#eac8a3');
    windowPair(mesh, x + s * .47, front + .02, 1.55 + setback, palette.sash);
  }
  awning(mesh, x, front + .03, w - .1, 1.42, palette.sash, '#f3dbb7');
  mesh.box(x, h + .01, front + .04, w + .04, .10, .14, '#f3dbb7');
}

function bankBooth(mesh) {
  const x = bank.x + .5, z = bank.z + .44;
  mesh.box(x, .008, z, .92, .11, .86, '#ad9476');
  mesh.box(x, .14, z - .07, .85, .43, .58, '#a3715b');
  mesh.box(x, .55, z, 1.02, .11, .79, '#dbb48b');
  for (const s of [-1, 1]) {
    mesh.box(x + s * .40, .59, z - .23, .065, .73, .065, '#8f6357');
    mesh.box(x + s * .40, .15, z + .27, .07, 1.13, .065, '#8f6357');
  }
  mesh.box(x, 1.32, z, 1.09, .10, .84, MINT);
  awning(mesh, x, z + .23, 1.08, 1.45, '#668d7d', CREAM);
  mesh.box(x, .74, z - .24, .52, .26, .09, '#d7bb83');
  mesh.cylinder(x - .27, .665, z + .14, .12, .09, GOLD, 8);
  mesh.cylinder(x - .23, .73, z + .13, .08, .05, '#e8bc60', 8);
}

function waterFeature(mesh) {
  const x = fountain.x + .5, z = fountain.z + .5;
  mesh.cylinder(x, .005, z, .64, .10, '#a2917e', 12);
  mesh.cylinder(x, .10, z, .59, .16, '#d8c6ad', 12);
  mesh.cylinder(x, .255, z, .54, .04, '#9eaa94', 12);
  mesh.cylinder(x, .294, z, .46, .012, '#79b1aa', 12);
  mesh.cylinder(x, .30, z, .14, .43, '#c0a58e', 8);
  mesh.cylinder(x, .71, z, .25, .09, '#e6d0b4', 10);
  mesh.cylinder(x, .799, z, .17, .022, '#86bcb2', 10);
  mesh.sphere(x, .85, z, .042, .11, .042, '#d6e7d2');
  for (let i = 0; i < 4; i++) {
    const t = i * Math.PI / 2 + .6, dx = Math.cos(t), dz = Math.sin(t);
    let a = [x + .07 * dx, .85, z + .07 * dz];
    for (let j = 1; j <= 5; j++) {
      const f = j / 5;
      const b = [x + dx * (.07 + f * .30), .85 + .17 * Math.sin(f * Math.PI) - .53 * f, z + dz * (.07 + f * .30)];
      prism(mesh, a, b, .012, '#c2daca');
      a = b;
    }
  }
}

function shrub(mesh, x, z, y, size, seed) {
  const color = pick(PLANTS, Math.round(x * 3), Math.round(z * 3), seed);
  mesh.sphere(x, y + size * .40, z, size * .58, size * .51, size * .52, color, 8, 4);
  mesh.sphere(x - size * .31, y + size * .21, z + size * .15, size * .33, size * .33, size * .36, '#788e65', 7, 4);
  mesh.sphere(x + size * .25, y + size * .31, z + size * .19, size * .33, size * .35, size * .31, '#91a877', 7, 4);
}

function flowers(mesh, x, z, y, seed) {
  for (let i = 0; i < 3; i++) {
    const dx = (i - 1) * .12, dz = (i % 2 - .5) * .16, h = .12 + (i % 2) * .11;
    prism(mesh, [x, y, z], [x + dx, y + h, z + dz], .018, '#67826b');
    mesh.sphere(x + dx, y + h + .025, z + dz, .052, .040, .051, pick(FLOWERS, seed, i), 6, 3);
  }
}

function palm(mesh, x, z, y, size, lean) {
  const joint = [x + lean * .23 * size, y + .92 * size, z + .05 * size];
  const top = [x + lean * .48 * size, y + 1.83 * size, z + .16 * size];
  prism(mesh, [x, y, z], joint, .11 * size, '#9c8468');
  prism(mesh, joint, top, .081 * size, '#bc9b70');
  for (let i = 0; i < 7; i++) {
    const a = i * Math.PI * 2 / 7, dx = Math.cos(a), dz = Math.sin(a), s = size * (i % 2 ? .85 : 1.04);
    const p = [top[0] + .51 * dx * s, top[1] + .31 * s, top[2] + .51 * dz * s];
    const tip = [top[0] + 1.09 * dx * s, top[1] - .26 * s, top[2] + 1.09 * dz * s];
    const left = [p[0] - dz * .21 * s, p[1] - .14 * s, p[2] + dx * .21 * s];
    const right = [p[0] + dz * .21 * s, p[1] - .16 * s, p[2] - dx * .21 * s];
    mesh.quad(top, left, tip, p, '#8fa369');
    mesh.quad(top, p, tip, right, '#678566');
  }
  mesh.sphere(...top, .15 * size, .11 * size, .16 * size, '#b59464');
}

function pot(mesh, x, z, seed, y = 0) {
  mesh.cylinder(x, y, z, .17, .22, seed % 2 ? TERRACOTTA : '#728b84', 6);
  mesh.cylinder(x, y + .18, z, .20, .058, '#c79d82', 8);
  shrub(mesh, x, z, y + .22, .30, seed);
  flowers(mesh, x, z, y + .34, seed);
}

function lamp(mesh, x, z) {
  mesh.cylinder(x, .008, z, .12, .12, '#8d8a73', 6);
  mesh.cylinder(x, .12, z, .045, 1.23, '#645955', 6);
  mesh.box(x, 1.28, z, .24, .06, .24, TERRACOTTA);
  mesh.box(x, 1.34, z, .18, .23, .18, '#f1ca79');
  mesh.box(x, 1.54, z, .28, .09, .28, '#794f55');
  mesh.sphere(x, 1.64, z, .047, .052, .047, '#c89556');
}

function gardenBeds(mesh) {
  for (const g of gardens) {
    const w = g.x1 - g.x0 + 1, d = g.z1 - g.z0 + 1;
    mesh.box(g.x0 + w / 2, .005, g.z0 + d / 2, w - .06, .20, d - .06, '#baa98b');
    mesh.box(g.x0 + w / 2, .202, g.z0 + d / 2, w - .24, .057, d - .25, '#778b6c');
    for (let z = g.z0; z <= g.z1; z++) {
      for (let x = g.x0; x <= g.x1; x++) {
        if ((x + z) % 5 === 0) palm(mesh, x + .5, z + .5, .26, .75, (x % 2 ? 1 : -1));
        else if ((x + z) % 3 !== 2) shrub(mesh, x + .48, z + .51, .26, .52, x + z);
        else flowers(mesh, x + .45, z + .56, .26, x + z);
      }
    }
  }
  for (const [x, z] of [[47.4, 50.7], [49.2, 53.4], [56.2, 49.18], [60.8, 49.15], [64.6, 50.25], [67.38, 50.25]]) {
    pot(mesh, x, z, Math.floor(x));
  }
  for (const [x, z] of [[47.32, 54.21], [47.31, 61.58], [50.38, 50.71], [55.94, 48.82], [61.04, 48.82], [68.31, 52.23]]) {
    lamp(mesh, x, z);
  }
}

function bunting(mesh) {
  const start = [64.2, 2.99, 49.48], end = [68.67, 2.91, 49.47];
  const row = ['#c76c69', '#ecd087', '#77a29a', '#cf96a0'];
  const at = (i) => {
    const f = i / 12;
    return [start[0] + (end[0] - start[0]) * f, start[1] + (end[1] - start[1]) * f - .41 * Math.sin(f * Math.PI), start[2]];
  };
  for (let i = 0; i < 12; i++) {
    const a = at(i), b = at(i + 1);
    prism(mesh, a, b, .019, '#8d6e61');
    if (i % 2 === 0) mesh.tri(a, b, [a[0] + .11, a[1] - .28, a[2] + .035], row[(i / 2) % row.length]);
  }
}

export function buildScene(mesh) {
  terrain(mesh);
  hall(mesh);
  shophouse(mesh, 48.15, 47.59, TEAL, .04);
  shophouse(mesh, 50.45, 47.59, PINK, .11);
  shophouse(mesh, 52.75, 47.59, BUTTER, 0);
  shophouse(mesh, 64.2, 48.22, LILAC, .08);
  shophouse(mesh, 66.5, 48.22, TEAL, .22);
  shophouse(mesh, 68.8, 48.22, PINK, .06);
  bankBooth(mesh);
  waterFeature(mesh);
  gardenBeds(mesh);
  bunting(mesh);
}
