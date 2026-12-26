// Kampong Glam street furniture and harvestable trees. All heights are
// relative to the same ground point, including the cut trunk and regrowth.
const TAU = Math.PI * 2;
const iron = 0x213449, jade = 0x146664, enamel = 0x249a92;
const gold = 0xf3b94c, brass = 0xb97734, cream = 0xffe6af;
const bark = 0x85422d, wood = 0xac5834;
const around = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];

function band(m, y, bottom, top, height, colour, n = 8) {
  m.frustum(0, y, 0, bottom, top, height, colour, n);
}

// A shallow, folded flower. The petals rise from a little golden throat.
function blossom(m, r, light, dark) {
  for (let i = 0; i < 5; i++) {
    const a = i * TAU / 5;
    const l = around(a - .63, r * .47, r * .11);
    const h = around(a + .63, r * .47, r * .11);
    const tip = around(a, r, r * .38);
    m.tri(l, h, [0, -r * .68, 0], dark);
    m.tri([0, r * .18, 0], h, l, gold);
    m.tri(l, tip, h, dark);
    m.tri(l, around(a - .38, r * .9, r * .32), tip, light);
    m.tri(tip, around(a + .38, r * .9, r * .32), h, light);
  }
}

function roots(m) {
  band(m, .22, .34, .21, .44, bark, 9);
  for (let i = 0; i < 6; i++) {
    const angle = i * TAU / 6;
    const toe = around(angle + .22, i % 2 ? .54 : .65, .018);
    const ridge = around(angle, .24, .35);
    m.tri(around(angle - .48, .26, 0), toe, ridge, wood);
    m.tri(toe, around(angle + .52, .26, 0), ridge, 0x6b3730);
  }
}

export function stump(m) {
  roots(m);
  band(m, .444, .185, .185, .012, 0xffc274, 9);
  band(m, .452, .121, .121, .006, 0xc07a44);
  band(m, .458, .097, .097, .006, 0xf3af61);
  m.rod(.16, .21, 0, .36, .39, -.08, .068, wood, 6);
}

const canopy = [0x174d43, 0x28794e, 0x6baf3e, 0xa1cf3b, 0xc8df54];
const trumpet = [0x4c334e, 0x994062, 0xde547a, 0xf98794, 0xffabb1];

// Lobes shade from the underside up. Neighbouring rings share the same
// irregular outline so individual boughs are readable from all sides.
function bough(m, pink, seed, top) {
  const colours = pink ? trumpet : canopy;
  const profile = [[0, -.83], [.78, -.51], [1, .01], [.89, .42], [.55, .7], [0, .83]];
  const point = (i, j) => {
    const [radius, y] = profile[j];
    const a = i * TAU / 10;
    const ripple = Math.sin(3 * a + seed) + Math.cos(4 * a - j);
    return around(a, radius * (1 + ripple * .06), y + radius * ripple * .045);
  };
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 5; j++) {
      const a = point(i, j), b = point(i + 1, j);
      const c = point(i + 1, j + 1), d = point(i, j + 1);
      if (j > 0) m.tri(a, b, d, colours[j]);
      if (j < 4) m.tri(b, c, d, colours[j]);
    }
  }
  // The central bough gets flowers all round. Lower boughs face out.
  const count = top ? 6 : 3;
  for (let i = 0; i < count; i++) {
    const angle = top ? i * TAU / count : (i - 1) * .68;
    const high = (seed + i) % 2 === 0;
    const centre = around(angle, high ? .65 : .93, high ? .685 : .35);
    if (pink) {
      m.group(...centre, angle, () => blossom(m, high ? .26 : .22, 0xffdbcc, 0xff86a1), 1, high ? .59 : 1.1);
    } else {
      m.group(...centre, angle, () => {
        const tip = [.18, .1, .16], base = [-.2, -.06, -.12];
        m.tri(base, tip, [-.12, .04, .15], 0xf2db48);
        m.tri(base, [.03, .072, -.1], tip, 0xffed7d);
      }, 1, high ? .45 : 1);
    }
  }
}

function palm(m) {
  // Overlap the growth rings slightly as the trunk leans.
  for (let i = 0; i < 10; i++) {
    const x = .16 * Math.sin(i * .33);
    const r = .202 - i * .008;
    m.frustum(x, .46 + i * .29, 0, r + .025, r, .34, i % 2 ? 0xa4603b : 0xc47c43, 7);
  }
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, low = i < 8;
    const length = low ? 1.42 + .12 * Math.cos(i) : .99;
    const arch = low ? 1.35 : 2.2;
    const spine = t => around(a, t * length, 3.13 + t * (arch - 1.92 * t));
    for (let j = 0; j < 6; j++) {
      const t = j / 6, u = (j + 1) / 6;
      const start = spine(t), end = spine(u);
      // Each leaflet bends away from its vein, leaving little notches.
      for (const side of [-1, 1]) {
        const tip = f => {
          const [x, y, z] = spine(f);
          const width = Math.sin((f + .06) * 2.96) * (low ? .32 : .23);
          return [x + side * width * Math.cos(a), y - width * .56, z - side * width * Math.sin(a)];
        };
        m.quad(start, end, tip(u), tip(t + .052), side < 0
          ? (low ? 0x297c4c : 0x70b842) : (low ? 0x67ad36 : 0xb1d442));
      }
    }
  }
  for (let i = 0; i < 5; i++) {
    m.ellipsoid(...around(i * TAU / 5, .21, 3.02 + .08 * Math.cos(i)), .16, .2, .16,
      i % 2 ? 0xe59729 : 0xa3b438, 6, 4);
  }
}

export function tree(m, variant) {
  roots(m);
  if (variant === 1) return palm(m);
  const pink = variant === 2;
  band(m, 1.32, .235, .16, 1.96, wood, 9);
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6 + .17;
    const y = (pink ? 2.43 : 2.62) + .16 * Math.sin(i * 2.2);
    m.rod(0, 1.15 + .12 * (i % 3), 0, ...around(a, .84, y), .118, i % 2 ? bark : wood, 6);
    m.group(...around(a, .8, y), a, () => bough(m, pink, i, false), .77);
  }
  m.group(0, pink ? 3.04 : 3.25, 0, .5, () => bough(m, pink, 7, true), 1.02);
}

export function lamp(m) {
  band(m, .08, .22, .19, .16, iron);
  band(m, .2, .154, .125, .12, brass);
  band(m, .39, .132, .09, .3, jade);
  band(m, 1.19, .072, .05, 1.36, iron);
  for (const y of [.55, 1.72, 1.84]) band(m, y, .095, .095, .052, gold);
  band(m, 1.92, .09, .235, .17, jade, 6);
  band(m, 2.02, .235, .235, .056, brass, 6);
  band(m, 2.25, .17, .235, .42, 0xffe994, 6);
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6;
    m.rod(...around(a, .179, 2.03), ...around(a, .245, 2.48), .022, iron, 5);
    m.ellipsoid(...around(a, .275, 2.48), .031, .066, .031, gold, 5, 3);
  }
  band(m, 2.49, .323, .323, .06, iron, 6);
  band(m, 2.55, .315, .149, .08, enamel, 6);
  band(m, 2.65, .15, .04, .14, jade, 6);
  m.ellipsoid(0, 2.75, 0, .065, .092, .065, gold, 7, 4);
}

function tile(m, y, z, size) {
  const right = [size, y, z], left = [-size, y, z];
  const centre = [0, y, z + .026];
  for (const sign of [1, -1]) {
    const tip = [0, y + sign * size, z];
    m.tri(left, centre, tip, sign > 0 ? cream : gold);
    m.tri(tip, centre, right, sign > 0 ? gold : brass);
  }
}

export function planter(m, variant = 0) {
  m.box(0, .095, 0, 1.28, .19, .55, iron);
  m.box(0, .255, 0, 1.34, .31, .61, variant % 2 ? jade : 0x40638b);
  m.box(0, .41, 0, 1.4, .074, .68, cream);
  m.box(0, .448, 0, 1.29, .028, .56, 0x463237);
  for (const yaw of [0, Math.PI]) m.group(0, 0, 0, yaw, () => {
    for (let i = -2; i <= 2; i++) m.group(i * .235, 0, 0, 0, () => tile(m, .25, .31, .08));
  });
  for (let i = -1; i <= 1; i++) {
    const y = i ? .566 : .62;
    m.ellipsoid(.42 * i, y, 0, .335, .246, .34, i ? 0x358858 : 0x69ad45, 8, 4);
    for (let j = 0; j < 5; j++) {
      const a = j * TAU / 5 + .41 * i;
      const [x, dy, z] = around(a, j % 2 ? .235 : .16, j % 2 ? .18 : .223);
      const warm = (i + j + variant) % 2;
      m.group(i * .42 + x, y + dy, z, a, () =>
        blossom(m, .113, warm ? 0xffa0bf : 0xfff6c3, warm ? 0xec3977 : 0xffb72b), 1, .76);
    }
  }
}

export function bench(m) {
  for (const x of [-.65, .65]) {
    for (const z of [-.19, .19]) {
      m.rod(x, .04, z * 1.25, x, .42, z, .046, iron, 6);
      m.box(x, .03, z * 1.25, .127, .06, .1, brass);
    }
    m.box(x, .388, 0, .082, .086, .55, jade);
    m.rod(x, .36, -.17, x, .976, -.261, .045, iron, 6);
    m.rod(x, .43, .21, x, .66, .175, .031, iron, 6);
    m.box(x, .666, 0, .09, .057, .45, brass);
  }
  for (let i = 0; i < 4; i++) {
    m.box(0, .462, -.185 + i * .131, 1.52, .062, .112, i % 2 ? wood : 0xc67a42);
  }
  for (let i = 0; i < 3; i++) {
    const y = .603 + .157 * i, z = -.155 - .023 * i;
    m.box(0, y, z, 1.58, .132, .071, i === 1 ? wood : 0xc67a42);
    for (const x of [-.65, .65]) m.box(x, y, z + .036, .036, .036, .019, gold);
  }
}

// Polygonal rims around the water are open in the centre, including when
// the player looks directly down into either basin.
function basin(m, y, radius, colour) {
  const inset = radius * .86;
  band(m, y - .062, radius * .95, radius * .95, .12, colour);
  band(m, y, inset, inset, .008, 0x53d9d1);
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8, b = a + TAU / 8;
    const profile = [[radius * .9, -.144], [radius, -.086], [radius, .035],
      [radius * .974, .068], [inset, .068], [inset * .964, 0]];
    const shades = [brass, colour, gold, cream, 0x229794];
    for (let j = 0; j < shades.length; j++) {
      const [r, v] = profile[j], [r2, v2] = profile[j + 1];
      m.quad(around(a, r, y + v), around(b, r, y + v),
        around(b, r2, y + v2), around(a, r2, y + v2), shades[j]);
    }
  }
}

export function fountain(m) {
  band(m, .065, 1.54, 1.48, .13, 0xb68b6c);
  band(m, .145, 1.48, 1.41, .052, cream);
  band(m, .266, 1.382, 1.414, .214, jade);
  basin(m, .48, 1.55, enamel);
  band(m, .564, .46, .314, .175, cream);
  band(m, .775, .235, .17, .28, enamel);
  band(m, .93, .216, .55, .132, gold);
  basin(m, 1.12, .686, jade);
  band(m, 1.24, .174, .087, .24, cream);
  m.ellipsoid(0, 1.355, 0, .135, .091, .135, gold, 8, 4);
  band(m, 1.523, .061, .043, .212, 0x92fdf9);
  m.ellipsoid(0, 1.635, 0, .085, .068, .085, 0xc0fffa, 7, 4);
  // Centre each ornament on a face, halfway between two corners.
  for (let i = 0; i < 8; i++) m.group(0, 0, 0, (i + .5) * TAU / 8, () => {
    tile(m, .258, 1.298, .079);
    for (let j = 0; j < 5; j++) {
      const stream = t => [0, 1.131 + .76 * t - 1.405 * t * t, .48 + .593 * t];
      m.rod(...stream(j / 5), ...stream((j + 1) / 5), .026, 0xabf8f3, 5);
    }
    m.ellipsoid(0, .486, 1.07, .105, .033, .092, 0xdbfff8, 6, 3);
  });
}
