// A-Worthlings face local +Z. The waist, clothing and expressions are built
// around the same oval so that the face reads from above as well as head-on.
const ink = 0x302438, honey = 0xeaa452, skin = 0xffd692, cream = 0xffe5b4;
const gold = 0xffbc3e, glint = 0xffed92, steel = 0x9cb9cf, silver = 0xe8f5ff;
const wine = 0x801e38, red = 0xcb3044, coral = 0xfa4c46;
const pine = 0x224c3d, leaf = 0x659d36, lime = 0xb7d44a;
const leather = 0x7a3b2c, sole = 0x39283a, brass = 0xbb6b2b;
const tau = 2 * Math.PI;
const sides = [-1, 1];

function ease(t, a, b) {
  const v = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return v * v * (3 - 2 * v);
}

function panel(m, a, b, c, d, colour) {
  m.tri(a, b, c, colour);
  m.tri(a, c, d, colour);
}

// A row is height, half-width, half-depth, colour above, Z offset and
// optional dip at the front (a V-neck, a pointed helm or the brim of a hat).
function rings(m, rows, n = 12) {
  let previous;
  for (let j = 0; j < rows.length; j++) {
    const [y, rx, rz, , z = 0, dip = 0] = rows[j];
    const ring = [];
    for (let i = 0; i <= n; i++) {
      const a = tau * i / n, u = Math.cos(a);
      const v = y - dip * Math.max(0, 1 - Math.min(i, n - i) * 5 / n);
      ring.push([rx * Math.sin(a), v, z + rz * u]);
      if (!previous || !i) continue;
      const colour = rows[j - 1][3];
      if (rows[j - 1][1]) m.tri(previous[i - 1], previous[i], ring[i], colour);
      if (rx) m.tri(previous[i - 1], ring[i], ring[i - 1], colour);
    }
    previous = ring;
  }
}

const body = [
  [.135, 0, 0, honey], [.18, .19, .16, honey], [.27, .29, .26, skin],
  [.47, .376, .33, skin], [.73, .407, .369, skin], [.96, .396, .356, cream],
  [1.1, .368, .336, cream], [1.26, .31, .293, cream],
  [1.385, .205, .185, skin], [1.46, 0, 0],
];

// Surface coordinates attach the smile and little cross to the rounded face.
function facePoint(x, y, depth = .007) {
  const row = y <= .96 ? 4 : y <= 1.1 ? 5 : y <= 1.26 ? 6 : 7;
  const [ay, ax, az] = body[row], [by, bx, bz] = body[row + 1];
  const t = (y - ay) / (by - ay), u = x / (ax + (bx - ax) * t);
  return [x, y, (az + (bz - az) * t) * Math.sqrt(1 - u * u) + depth];
}

function smile(m, hurt) {
  const line = (a, b, r) => m.rod(...facePoint(...a), ...facePoint(...b), r, ink, 5);
  rings(m, body, 16);
  line([0, 1.165], [0, 1.295], .018);
  line([-.06, 1.232], [.06, 1.232], .018);
  for (const d of sides) {
    const eye = d * .146;
    for (let i = -2; i < 2; i++) {
      const arc = j => [eye + j * .033, 1.112 - .014 * j * j];
      line(arc(i), arc(i + 1), .016);
    }
    const cheek = [d * .219, .98];
    const edge = a => facePoint(cheek[0] + Math.cos(a) * .063, cheek[1] + Math.sin(a) * .048);
    for (let i = 0; i < 8; i++) m.tri(facePoint(...cheek), edge(tau * i / 8), edge(tau * (i + 1) / 8),
      hurt > .1 ? 0xff6b57 : 0xfd9180);
  }
  // The tongue sits just inside the dark rim of the mouth.
  for (const tongue of [false, true]) {
    const p = (u, low) => facePoint(u * (tongue ? .053 : .083),
      (tongue ? .922 : 1.003) + (tongue ? -.012 : .014) * u * u
      - (low ? (tongue ? .030 : .129) * Math.sqrt(1 - u * u) : 0), tongue ? .019 : .01);
    for (let i = -4; i < 4; i++) {
      const a = i / 4, b = (i + 1) / 4;
      m.tri(p(a, true), p(b, true), p(a, false), tongue ? 0xff7175 : ink);
      m.tri(p(a, false), p(b, true), p(b, false), tongue ? 0xff7175 : ink);
    }
  }
}

function boots(m, stride, walking, bare = false) {
  for (const d of sides) {
    const z = d * stride * .159, step = Math.max(0, d * walking) * .112;
    const x = d * .151;
    if (!bare) {
      m.frustum(x, .151 + step, z, .102, .084, .15, leather, 8);
      m.ellipsoid(x, .055 + step, z + .038, .12, .055, .166, sole, 8, 4);
    }
    m.ellipsoid(x, .088 + step, z + .04, .12, bare ? .088 : .077, .158, bare ? skin : 0xad5932, 8, 4);
    if (!bare) m.frustum(x, .186 + step, z, .108, .111, .03, brass, 8);
  }
}

function costume(m, archer, time, walk) {
  const dark = archer ? pine : wine, main = archer ? leaf : red;
  rings(m, [
    [.28, .327, .297, ink, 0, .044], [.318, .359, .32, dark, 0, .05],
    [.423, .389, .36, main, 0, .035], [.746, .424, .389, dark, 0, .094],
    [.784, .433, .398, gold, 0, .095], [.799, .423, .389, ink, 0, .095],
    [.805, .39, .349, ink, 0, .095],
  ], 16);
  // A scalloped cape with a little gold cross on its back.
  const trail = -.43 - .07 * walk + .024 * Math.sin(5 * time);
  const cloth = (x, low) => [x * (low ? .43 : .315), low ? .225 + .067 * x * x : .74,
    (low ? trail : -.422) + x * x * .132 + .019 * Math.cos(4 * Math.PI * x)];
  for (let i = -4; i < 4; i++) {
    const a = i / 4, b = (i + 1) / 4;
    panel(m, cloth(a, true), cloth(a, false), cloth(b, false), cloth(b, true), i % 2 ? main : dark);
    m.rod(...cloth(a, true), ...cloth(b, true), .011, gold, 4);
  }
  const back = y => trail + (-.422 - trail) * (y - .225) / .515 - .047;
  m.rod(0, .37, back(.37), 0, .66, back(.66), .026, gold, 5);
  m.rod(-.095, .565, back(.565), .095, .565, back(.565), .026, glint, 5);
  if (archer) {
    rings(m, [[.43, .404, .385, leather], [.538, .425, .396]], 16);
    m.box(0, .485, .395, .183, .138, .05, gold);
    m.box(0, .485, .423, .103, .075, .012, leather);
    // The hood tucks under the chin. Its front opening leaves the smile clear.
    rings(m, [[.70, .43, .405, pine, 0, .079], [.785, .45, .405, leaf, 0, .073],
      [.849, .437, .399, lime, 0, .057], [.87, .409, .38, leaf, 0, .057]], 16);
    rings(m, [[1.28, .349, .334, pine, 0, -.059], [1.318, .36, .347, lime, 0, -.05],
      [1.357, .351, .336, leaf, 0, -.044], [1.49, .2, .207, leaf, -.04],
      [1.58, 0, 0, leaf, -.125]]);
    for (const d of sides) {
      m.group(d * .366, 1.039, -.055, 0, () => {
        m.ellipsoid(0, 0, 0, .098, .31, .25, leaf, 7, 5);
      }, 1, 0, d * .23);
    }
    m.ellipsoid(0, 1.048, -.175, .405, .408, .264, pine, 10, 6);
  } else {
    for (const y of [.445, .583]) m.ellipsoid(0, y, .383, .042, .046, .032, gold, 7, 4);
    // Red headband around the steel cap, with two trailing ends at the knot.
    rings(m, [[1.263, .321, .31, ink, 0, -.06], [1.276, .341, .336, red, 0, -.061],
      [1.354, .341, .332, coral, 0, -.055], [1.377, .334, .324, steel, 0, -.051],
      [1.472, .236, .238, silver], [1.545, 0, 0]], 16);
    m.ellipsoid(-.315, 1.311, -.126, .097, .097, .107, red, 7, 4);
    for (const d of sides) {
      const z = -.325 - .09 * walk, y = 1.25 + d * .129 + Math.sin(time * 6) * .023;
      panel(m, [-.29, 1.26, -.14], [-.346, 1.366, -.09], [-.55, y, z], [-.466, y - .1, z], d === 1 ? coral : red);
    }
  }
}


function arm(m, side, hand, archer) {
  m.rod(.396 * side, .669, .021, ...hand, .077, leather, 6);
  m.ellipsoid(side * .397, .715, .027, .145, .126, .166, archer ? pine : steel, 8, 5);
  m.ellipsoid(side * .399, .72, .191, .038, .038, .022, gold, 6, 3);
  m.ellipsoid(...hand, .103, .11, .099, skin, 8, 4);
}

function blade(m, axe) {
  m.frustum(0, axe ? .38 : .028, 0, .038, .033, axe ? 1.07 : .35, leather, 7);
  m.ellipsoid(0, -.136, 0, .062, .055, .062, gold, 6, 4);
  if (axe) {
    m.box(0, .815, -.03, .15, .19, .2, steel);
    for (const d of sides) {
      const x = .066 * d;
      panel(m, [x, .74, .036], [x, .904, .036], [x * .65, .983, .231], [x * .65, .607, .231], 0x527692);
      panel(m, [x * .65, .607, .231], [x * .65, .983, .231], [0, .981, .281], [0, .606, .281], silver);
    }
    for (const [y, t] of [[.74,.607],[.904,.983]]) {
      panel(m, [-.066,y,.036], [.066,y,.036], [.043,t,.231], [-.043,t,.231], steel);
      m.tri([-.043,t,.231], [.043,t,.231], [0,t,.281], silver);
    }
    m.frustum(0, .704, 0, .057, .057, .052, gold, 6);
    return;
  }
  m.box(0, .18, 0, .37, .061, .079, gold);
  m.ellipsoid(0, .18, 0, .07, .078, .061, 0x1cafd4, 7, 4);
  // The ridge runs all the way from the guard up into the point.
  for (const d of sides) for (const s of sides) {
    const colour = d === s ? silver : steel;
    panel(m, [d * .071, .204, 0], [0, .204, s * .03], [0, .886, s * .025], [d * .065, .886, 0], colour);
    m.tri([d * .065, .886, 0], [0, .886, s * .025], [0, 1.067, 0], colour);
  }
}

function melee(m, t, stride, axe, tuck) {
  const ready = ease(t, 0, .29) - ease(t, .29, .53);
  const strike = ease(t, .29, .53) - ease(t, .7, 1);
  const follow = ease(t, .53, .71) - ease(t, .71, 1);
  const hand = [-.472 + .298 * strike + (axe ? 0 : .351) * follow,
    .565 + .404 * ready + .121 * strike - .156 * follow,
    .219 + .408 * strike - .198 * ready + .066 * stride];
  arm(m, -1, hand, false);
  const yaw = axe ? -.14 + .221 * strike : -.38 - .84 * ready + .479 * strike + .785 * follow;
  const pitch = .716 - (axe ? 1.24 : .23) * ready + .854 * strike + (axe ? .65 : .38) * follow;
  m.group(...hand, yaw, () => blade(m, axe), 1, pitch * (1 - tuck), .105 * (1 - strike));
  const guard = [.482 + .103 * follow, .583 + ready * .107, .267 - .124 * strike - .078 * stride];
  arm(m, 1, guard, false);
  if (axe) return;
  m.group(...guard, .57 + .33 * strike, () => {
    m.ellipsoid(0, 0, .102, .235, .264, .08, gold, 10, 5);
    m.ellipsoid(0, 0, .122, .202, .224, .082, 0x315478, 10, 5);
    m.box(0, 0, .202, .041, .276, .023, glint);
    m.box(0, .044, .203, .17, .041, .024, glint);
  });
}

function bow(m, t, stride) {
  const lift = ease(t, 0, .28) - ease(t, .69, 1);
  const tension = ease(t, .13, .49) - ease(t, .50, .54);
  const x = .478 - .31 * lift, y = .6 + .28 * lift, z = .308 + .51 * lift - .046 * stride;
  const string = z - .179 - .248 * tension;
  arm(m, 1, [x, y, z], true);
  arm(m, -1, [-.472 + lift * (x + .46), y + .036 * lift, .204 + lift * (string - .204)], true);
  for (const d of sides) {
    const tip = [x, y + d * (.5 - tension * .065), z - .18 - .084 * tension];
    m.rod(x, y, z, x, y + d * .229, z + .021, .036, brass, 6);
    m.rod(x, y + d * .229, z + .021, ...tip, .024, gold, 6);
    m.rod(...tip, x, y + .04, string, .006, cream, 4);
  }
  if (t > .18 && t < .53) {
    m.rod(x, y + .045, string, x, y + .045, string + .779, .013, leather, 5);
    m.group(x, y + .045, string + .812, 0, () => m.frustum(0, 0, 0, .051, 0, .138, silver, 6), 1, Math.PI / 2);
  }
}

export function hero(m, { time = 0, walk = 0, swing = 0, hurt = 0, tool, dodge = 0 } = {}) {
  const pace = time * 13, stride = Math.sin(pace) * walk;
  const tuck = Math.sin(dodge * Math.PI);
  const lunge = ease(swing, .28, .53) - ease(swing, .58, 1);
  const bob = .014 * Math.sin(time * 3.1) + .052 * Math.abs(stride) - .045 * lunge;
  const archer = tool === 'bow';
  // Roll about the middle of the body, keeping the boots on the ground
  // at both ends. The weapon and cape travel with their own hand and collar.
  m.group(0, .785 + .14 * tuck, .082 * lunge - .066 * hurt, 0, () => {
    m.group(0, -.785, 0, 0, () => {
      boots(m, stride, Math.cos(pace) * walk);
      m.group(0, bob, 0, 0, () => {
        smile(m, hurt);
        costume(m, archer, time, walk);
        if (archer) bow(m, swing, stride);
        else melee(m, swing, stride, tool === 'axe', tuck);
      }, 1, .045 * walk + .076 * lunge - .102 * hurt, -.047 * stride);
    });
  }, 1, tau * ease(dodge, 0, 1));
}

export function guide(m, { time = 0, walk = 0, hurt = 0 } = {}) {
  boots(m, Math.sin(time * 10) * walk, Math.cos(time * 10) * walk, true);
  m.group(0, .018 * Math.sin(time * 2.9), 0, .068 * Math.sin(time * 1.7), () => {
    smile(m, hurt);
    rings(m, [[1.31, .322, .303, leather, 0, -.03], [1.326, .542, .494, gold, 0, -.03],
      [1.361, .541, .494, glint, 0, -.03], [1.412, .334, .321, pine],
      [1.466, .298, .277, gold], [1.538, .19, .179, glint], [1.562, 0, 0]], 16);
    rings(m, [[.701, .429, .4, leaf, 0, .104], [.8, .425, .401, lime, 0, .122],
      [.825, .405, .387, leaf, 0, .12]], 16);
    for (const d of sides) {
      m.group(.067 * d, .519, .377, 0, () => m.ellipsoid(0, 0, 0, .042, .159, .046, leaf, 6, 4), 1, 0, d * .51);
    }
    m.ellipsoid(0, .64, .408, .083, .083, .086, pine, 7, 4);
    const wave = .5 + .5 * Math.sin(time * 2.49);
    m.ellipsoid(-.461 - wave * .078, .67 + .172 * wave, .143, .11, .128, .114, skin, 8, 5);
    m.ellipsoid(.445, .628, .275, .11, .128, .114, skin, 8, 5);
    for (let i = 0; i < 3; i++) {
      m.group(.308 + .12 * i, .757, .394, i % 2 ? -.47 : .47, () => {
        m.box(0, 0, 0, .137, .301, .018, i % 2 ? gold : cream);
        m.box(0, .028 - .044 * (i % 2), .011, .125, .044, .009, leaf);
        m.box(0, .081, .011, .125, .022, .01, 0x53b4bf);
      });
    }
  });
}


function eye(m, x, y, z, radius) {
  m.ellipsoid(x, y, z, radius, radius * 1.12, radius * .77, ink, 7, 5);
  m.ellipsoid(x - radius * .22, y + radius * .385, z + radius * .59,
    radius * .35, radius * .35, radius * .29, 0xffffff, 5, 3);
}

export function chicken(m, { time = 0, walk = 0, swing = 0, hurt = 0 } = {}) {
  const phase = time * 18;
  const peck = ease(swing, .29, .53) - ease(swing, .57, .87);
  const stretch = ease(swing, 0, .27) - ease(swing, .27, .49);
  const plumage = hurt > .29 ? 0xffd0c2 : 0xfff4d7;
  const wing = Math.sin(time * 6.25) * .08 + peck * .925 + walk * .18;
  for (const d of sides) {
    const z = d * Math.sin(phase) * walk * .115;
    const y = .036 + Math.max(0, d * Math.cos(phase)) * walk * .087;
    m.rod(d * .092, .214, -.04, d * .092, y, z, .028, brass, 6);
    for (const s of sides) m.rod(d * .092, y, z, d * .092 + s * .049, y, z + .101, .024, gold, 5);
  }
  m.group(0, .311 + walk * Math.abs(Math.sin(phase)) * .044, peck * .163 - .069 * hurt, 0, () => {
    m.ellipsoid(0, 0, 0, .239, .207, .282, plumage, 10, 6);
    for (const d of sides) {
      m.group(.187 * d, .084, .04, 0, () => {
        m.ellipsoid(0, -.073, -.061, .089, .129, .202, 0xffd89a, 8, 4);
        m.ellipsoid(d * .041, -.038, -.072, .061, .093, .19, plumage, 7, 4);
      }, 1, -.22, wing * d);
      m.group(.067 * d, .147, -.222, 0, () =>
        m.ellipsoid(0, 0, 0, .065, .168, .066, 0xe9b67c, 7, 4), 1, -.72, -.317 * d);
    }
    m.ellipsoid(0, .194, -.269, .066, .189, .079, plumage, 7, 5);
    // Snap forward, then lift the head separately from the legs.
    m.group(0, .101, .139, .12 * Math.sin(time * 3.2), () => {
      m.ellipsoid(0, .109, .034, .143, .174, .141, plumage, 9, 5);
      m.ellipsoid(0, .248, .078, .175, .168, .176, plumage, 10, 6);
      for (const d of sides) {
        eye(m, d * .102, .267, .207, .039);
        m.ellipsoid(.032 * d, .129, .228, .042, .069, .04, red, 6, 4);
      }
      m.group(0, .21, .278, 0, () => m.frustum(0, 0, 0, .072, 0, .15, gold, 6), 1, 1.749);
      for (let i = -1; i <= 1; i++) {
        m.ellipsoid(0, .401 - .024 * i * i, .059 + .084 * i, .043, .094 - .013 * i * i,
          .063, i ? red : coral, 6, 4);
      }
    }, 1, .04 + peck * .984 - stretch * .24 + .076 * Math.sin(phase) * walk);
  }, 1, .133 * peck - .16 * hurt);
}

export function boar(m, { time = 0, walk = 0, swing = 0, hurt = 0 } = {}) {
  const phase = time * 13;
  const brace = ease(swing, 0, .29) - ease(swing, .29, .53);
  const rush = ease(swing, .29, .53) - ease(swing, .58, 1);
  const fur = hurt > .31 ? 0xef9c69 : 0xa65c3c;
  const mane = 0x633031;
  for (const d of sides) for (const f of sides) {
    const z = f * .296 + f * d * Math.sin(phase) * walk * .165;
    const y = .06 + Math.max(0, f * d * Math.cos(phase)) * walk * .104;
    m.frustum(d * .204, y + .208, z, .077, .109, .341, leather, 7);
    m.frustum(d * .204, y, z, .081, .075, .116, ink, 7);
  }
  const breath = .019 * Math.sin(time * 3.7);
  m.group(0, .516 + breath - .079 * brace + .029 * rush, .211 * rush - .093 * (brace + hurt), 0, () => {
    m.ellipsoid(0, .012, -.076, .36, .357, .513, fur, 11, 7);
    m.ellipsoid(0, -.121, -.023, .327, .226, .452, 0xdc965a, 9, 5);
    for (let i = -2; i <= 1; i++) {
      m.group(0, .312 - i * i * .016, i * .156, 0, () =>
        m.frustum(0, 0, 0, .146, 0, .334, mane, 6), 1, -.837);
    }
    const swish = Math.sin(7 * time);
    m.rod(0, .074, -.513, swish * .097, .174, -.683, .026, leather, 6);
    m.ellipsoid(swish * .097, .199, -.695, .046, .077, .052, mane, 6, 4);
    m.group(0, .072, .345, .042 * Math.sin(time * 3.7), () => {
      m.ellipsoid(0, 0, .051, .362, .351, .314, fur, 12, 7);
      m.ellipsoid(0, -.12, .204, .304, .224, .196, 0xe69862, 9, 5);
      for (const d of sides) {
        m.group(.262 * d, .227, .013, 0, () => {
          m.ellipsoid(0, 0, 0, .106, .194, .07, mane, 7, 4);
          m.ellipsoid(0, .018, .05, .071, .124, .038, 0xf49a79, 7, 4);
        }, 1, 0, -.734 * d);
        eye(m, .144 * d, .061, .334, .053);
        m.rod(d * .092, .126, .355, d * .222, .199, .253, .024, ink, 5);
        m.ellipsoid(.24 * d, -.018, .287, .056, .044, .034, 0xff907b, 6, 3);
        // Ivory tusks sweep outward from the jaw and narrow to points.
        m.rod(.16 * d, -.174, .329, d * .245, -.139, .398, .046, skin, 6);
        m.group(d * .25, -.064, .403, 0, () =>
          m.frustum(0, 0, 0, .048, 0, .192, cream, 7), 1, -.066, -.168 * d);
      }
      m.ellipsoid(0, -.078, .399, .178, .131, .089, 0xf88576, 10, 5);
      for (const d of sides) m.ellipsoid(.068 * d, -.076, .481, .031, .053, .016, 0x702932, 6, 4);
    }, 1, .417 * brace - .376 * rush + .063 * walk * Math.sin(phase));
  }, 1, -.125 * hurt, .04 * Math.sin(phase) * walk);
}

