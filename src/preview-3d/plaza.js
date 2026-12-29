// Static Kampong Glam paving and skyline. All measurements use the same
// street coordinates as the buildings, with +Z towards the south gate.
const tau = Math.PI * 2;
const biscuit = 0xe1b78d, sand = 0xe9c69c, latte = 0xd3a582;
const terracotta = 0xb56e52, grout = 0xa17962, porcelain = 0xffe5ad;
const deep = 0x32666a, jade = 0x57948a, saffron = 0xe4a447;

function noise(x, z, seed = 0) {
  let a = Math.imul(x, 10619863) ^ Math.imul(z, 689287499) ^ Math.imul(seed, 23879537);
  a = Math.imul(a ^ (a >>> 16), 0x45d9f3b);
  return ((a ^ (a >>> 16)) >>> 0) / 4294967296;
}

function mix(a, b, t) {
  const channel = bit => Math.round(((a >> bit) & 255) * (1 - t) + ((b >> bit) & 255) * t);
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}

function flat(m, x0, z0, x1, z1, y, colour) {
  m.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], colour);
}

function meadow(m) {
  // Share colours at the corners of irregular triangles. Coarser rings
  // carry the meadow out to the blue haze beyond the buildings.
  const steps = [-118, -54, -35, -25];
  for (let i = -14; i <= 14; i++) steps.push(i * 1.5);
  steps.push(25, 35, 54, 118);
  let previous;
  for (const z of steps) {
    const row = steps.map(x => {
      const i = x * 2, j = z * 2;
      const d = Math.max(Math.abs(x), Math.abs(z));
      const dapples = .53 + .16 * Math.sin(x * .65 + z * .37) + .11 * Math.cos(z * 1.2 - x * .31)
        + .38 * (noise(i, j, 87) - .5);
      const grass = mix(0x478b58, 0xbfdc63, dapples);
      const colour = mix(grass, 0xa5c7b4, Math.min(.94, Math.max(0, (d - 17) / 22)));
      return [x + noise(i, j, 12) - .5, -.045 - Math.max(0, d - 21) * .017,
        z + noise(i, j, 71) - .5, colour];
    });
    if (previous) {
      const vertex = ([x, y, z, c]) => m.vertex(x, y, z, 0, 1, 0, c);
      for (let i = 1; i < row.length; i++) {
        vertex(row[i - 1]); vertex(row[i]); vertex(previous[i]);
        vertex(previous[i]); vertex(previous[i - 1]); vertex(row[i - 1]);
      }
    }
    previous = row;
  }

  // Short leaves and tiny ixora flowers stay down in the grass, away
  // from the street and from the interactive trees' ground markers.
  const flowers = [0xffc248, 0xff7463, 0xfff2c6];
  for (let i = 0; i < 720; i++) {
    const x = noise(i, 3) * 37 - 18.5, z = noise(i, 7) * 37 - 18.5;
    if (Math.abs(x) < 2.25 || (Math.abs(x) < 8.4 && z < 6.28)) continue;
    if (z < -10.55 && Math.abs(x) < 13.45) continue;
    if (z <= 3.2 && z >= -9.1 && Math.abs(x) < 11.8) continue;
    const length = .066 + noise(i, 1) * .124;
    const bearing = noise(i, 5) * tau;
    for (let j = 0; j < 3; j++) {
      const angle = bearing + j * 2.09;
      const a = Math.sin(angle), b = Math.cos(angle);
      m.tri([x - b * .037, -.043, z + a * .037], [x + b * .037, -.043, z - a * .037],
        [x + a * length, .005, z + b * length], j === 0 ? 0xc6df6c : 0x539454);
    }
    if (i % 4) continue;
    const paint = flowers[i % 3];
    for (let j = 0; j < 5; j++) {
      const angle = bearing + j * tau / 5;
      const a = Math.sin(angle), b = Math.cos(angle);
      m.tri([x, .008, z], [x + a * .089 + b * .048, -.003, z + b * .089 - a * .048],
        [x + a * .089 - b * .048, -.003, z + b * .089 + a * .048], paint);
    }
  }
}

// Running-bond sandstone, with a narrow bevel catching the light along
// each north edge. Keep the street flat for walking and ground picking.
function flags(m, left, right, start, end, cols, rows, colours) {
  flat(m, left, start, right, end, -.024, grout);
  const width = (right - left) / cols, depth = (end - start) / rows;
  for (let j = 0; j < rows; j++) {
    const z = start + j * depth;
    for (let i = 0; i < cols + (j % 2); i++) {
      const t = (i - .5 * (j % 2)) * width;
      const l = Math.max(0, t) + left + .012, r = Math.min(right, t + left + width) - .012;
      const c = colours[Math.floor(noise(i, j, Math.round(left * 17)) * colours.length)];
      const a = [l, -.009, z + .047], b = [r, -.009, z + .047];
      m.quad([l, -.009, z + depth - .014], [r, -.009, z + depth - .014], b, a, c);
      m.quad(a, b, [r, -.019, z + .01], [l, -.019, z + .01], mix(c, porcelain, .49));
    }
  }
}

function kerb(m, ax, az, bx, bz) {
  // Clockwise around the paved area, positive offset into the grass.
  const dx = bx - ax, dz = bz - az, length = Math.hypot(dx, dz);
  const count = Math.ceil(length / .74);
  const point = (t, out, y) => [ax + dx * t + dz * out / length, y, az + dz * t - dx * out / length];
  for (let i = 0; i < count; i++) {
    const a = (i + .012) / count, b = (i + .988) / count;
    const tint = [latte, biscuit, 0xd89970][i % 3];
    m.quad(point(a, 0, -.007), point(b, 0, -.007), point(b, .157, .001), point(a, .157, .001), tint);
    m.quad(point(a, .157, .001), point(b, .157, .001), point(b, .207, -.012), point(a, .207, -.012), porcelain);
    m.quad(point(a, .207, -.012), point(b, .207, -.012), point(b, .252, -.045), point(a, .252, -.045), grout);
  }
}

const radial = (x, z, t, r, y) => [x + Math.sin(t) * r, y, z + Math.cos(t) * r];

// Eight folded petals around an amber centre. Build the grout and petal
// faces together so the inlay stays crisp at a shallow camera angle.
function rosette(m, x, z, r) {
  const p = (i, radius) => radial(x, z, i * tau / 16, r * radius, .003);
  const centre = [x, .003, z];
  for (let i = 0; i < 16; i++) {
    const a = p(i, i % 2 ? .46 : .85), b = p(i + 1, i % 2 ? .85 : .46);
    m.quad(p(i, .88), p(i, 1), p(i + 1, 1), p(i + 1, .88), terracotta);
    m.quad(a, p(i, .88), p(i + 1, .88), b, porcelain);
    const c = p(i, .23), d = p(i + 1, .23);
    m.quad(c, a, b, d, i % 2 ? deep : jade);
    m.tri(centre, c, d, i % 2 ? saffron : 0xffcf63);
  }
}

function fountainTiles(m) {
  // The rim meets the fountain's own base at radius 1.54.
  const p = (i, radius) => radial(2, -3, i * tau / 32, radius, .008);
  for (let i = 0; i < 32; i++) {
    m.quad(p(i, 1.49), p(i, 1.65), p(i + 1, 1.65), p(i + 1, 1.49), deep);
    m.tri(p(i, 1.65), p(i, 1.95), p(i + 1, 1.65), i % 2 ? porcelain : jade);
    m.tri(p(i, 1.95), p(i + 1, 1.95), p(i + 1, 1.65), i % 2 ? jade : porcelain);
    m.quad(p(i, 1.95), p(i, 2.03), p(i + 1, 2.03), p(i + 1, 1.95), saffron);
  }
}

function street(m) {
  const field = [biscuit, latte, 0xdfb68e, 0xd7ac87, 0xe5ba91, 0xecbe91];
  flags(m, -1.59, 1.59, -14, 16, 3, 39, [sand, 0xeac192, 0xf0cfa4, 0xe8c39f]);
  for (const d of [-1, 1]) {
    flags(m, d < 0 ? -8 : 2, d < 0 ? -2 : 8, -14, 6, 5, 26, field);
    const l = d < 0 ? -2 : 1.59;
    flat(m, l, -14, l + .41, 16, -.013, terracotta);
    flat(m, l + .065, -14, l + .345, 16, -.006, deep);
    for (let j = 0; j < 50; j++) {
      const x = d * 1.795, z = -13.7 + j * .6;
      m.quad([x, 0, z + .216], [x + .115, 0, z], [x, 0, z - .216], [x - .115, 0, z], j % 2 ? porcelain : saffron);
    }
  }
  kerb(m, 8, -14, 8, 6);
  kerb(m, 8, 6, 2, 6);
  kerb(m, 2, 6, 2, 16);
  kerb(m, -2, 16, -2, 6);
  kerb(m, -2, 6, -8, 6);
  kerb(m, -8, 6, -8, -14);
  for (const z of [-8.4, 1.95, 8.98, 14.25]) rosette(m, 0, z, 1.035);
  fountainTiles(m);
}

// The outer streets are silhouettes, coloured in two planes of haze.
// Keep the nearer roofline low enough for the lens to look over it even
// when orbiting at the end of the walkable street.
function terrace(m, width, h, colour, roof) {
  m.box(0, h / 2 - .25, 0, width, h + .5, 2.4, colour);
  const w = width / 2 + .085;
  m.quad([-w, h, 1.29], [w, h, 1.29], [w - .58, h + .69, 0], [.58 - w, h + .69, 0], roof);
  m.quad([w, h, -1.29], [-w, h, -1.29], [.58 - w, h + .69, 0], [w - .58, h + .69, 0], roof);
  for (const d of [-1, 1]) {
    m.tri([w * d, h, -1.29 * d], [(w - .58) * d, h + .69, 0], [w * d, h, 1.29 * d], roof);
  }
  m.box(0, h - .071, 0, width + .18, .143, 2.58, 0xe3c5a5);
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * width * .19;
    m.quad([x - .222, h - 1, 1.208], [x + .222, h - 1, 1.208],
      [x + .222, h - .346, 1.208], [x - .222, h - .346, 1.208], 0x637e88);
  }
}

function highRise(m, w, h, style) {
  const wall = [0x7096a2, 0x7c9cb6, 0x85a5b3, 0x8aa4a4][style];
  m.box(0, h / 2 - .5, 0, w, h + 1, 2.86, wall);
  m.box(0, h + .091, 0, w + .09, .18, 2.95, 0xc9dbd8);
  if (style & 1) m.box(0, h + .45, 0, w * .71, .69, 2.2, 0x8babb5);
  if (style === 3) m.box(.33, h + 1.41, 0, .082, 1.58, .082, 0x63879b);
  if (style < 2) {
    for (let y = h - .65; y > 1; y -= .9) {
      m.quad([-.48 * w, y, 1.45], [.48 * w, y, 1.45], [.48 * w, y + .17, 1.45],
        [-.48 * w, y + .17, 1.45], 0xb5c6c9);
    }
  } else {
    for (let i = -2; i <= 2; i++) {
      const x = i * w * .214;
      m.quad([x - .08, 0, 1.45], [x + .08, 0, 1.45],
        [x + .08, h, 1.45], [x - .08, h, 1.45], 0xaecbd1);
    }
  }
}

// Three splayed glass towers under a raised, boat-shaped sky park.
function bay(m) {
  for (const x of [-4.72, 0, 4.72]) {
    m.box(x, 4.29, 0, 3.31, 9.93, 2.44, 0x6793a4);
    for (const d of [-1, 1]) {
      const edge = x + d * 1.65;
      m.quad([edge + d * .51, -.3, 1.24], [edge - d * .14, -.3, 1.24],
        [edge - d * .14, 9.18, 1.24], [edge + d * .06, 9.18, 1.24], 0xc4d7d8);
    }
    for (let y = 1; y < 9; y += .8) {
      m.quad([x - 1.5, y, 1.24], [x + 1.5, y, 1.24], [x + 1.5, y + .111, 1.24],
        [x - 1.5, y + .111, 1.24], 0x97b6c5);
    }
  }
  m.box(.45, 9.54, 0, 15.42, .73, 3.06, 0xacbfc5);
  m.ellipsoid(7.19, 9.77, 0, 2.27, .52, 1.52, 0xbdd5d7, 10, 5);
  m.ellipsoid(-7.21, 9.61, 0, 1.03, .4, 1.52, 0xbdd5d7, 8, 4);
  m.box(.44, 9.968, 0, 15.18, .164, 2.91, 0x618e85);
}

// A quiet outline of the Flyer on the far side of the shophouses. From
// the playable street the wheel is always seen from the front. Two narrow
// bands and the 28 capsules share the static mesh with the outer streets.
function observationWheel(m) {
  const hub = 5.91, radius = 4.18;
  const point = (a, r) => [Math.sin(a) * r, hub + Math.cos(a) * r, 0];
  for (const s of [-1, 1]) {
    m.rod(2.17 * s, 0, .4, 0, hub, .13, .109, 0x597b89, 5);
  }
  for (let i = 0; i < 28; i++) {
    const a = tau * i / 28, b = tau * (i + 1) / 28;
    m.quad(point(a, radius), point(a, radius - .132),
      point(b, radius - .132), point(b, radius), 0x4d7584);
    m.quad(point(a, radius - .26), point(a, radius - .316),
      point(b, radius - .316), point(b, radius - .26), 0x698c9d);
    if (i % 2 === 0) {
      m.tri(point(a, 0), point(a + .009, radius), point(a - .009, radius), 0x6c91a0);
    }
    const [x, y] = point(a, radius + .045);
    m.box(x, y, 0, .339, .228, .236, 0x395e74);
  }
  m.box(0, hub, .08, .39, .39, .44, 0x577486);
}

function skyline(m) {
  for (let i = 0; i < 4; i++) {
    m.group(0, 0, 0, i * tau / 4, () => {
      for (let j = -5; j <= 5; j++) {
        const wall = [0xe1b992, 0x82b5ad, 0xbda3a2, 0xe3caa3][(j + 5 + i) % 4];
        const roof = (i + j) % 2 ? 0x995c54 : 0x657a83;
        m.group(j * 4.99, 0, -28.4 - noise(i, j, 51), 0, () =>
          terrace(m, 4.78, 1.68 + noise(i, j, 60) * 1.32, wall, roof));
      }
      for (let j = -8; j <= 8; j++) {
        if (i === 2 && Math.abs(j) <= 2) continue;
        if (i === 0 && j >= 3 && j <= 5) continue;
        const x = j * 4.31, w = 2.27 + 1.75 * noise(i, j, 11);
        // Keep the dome against open sky. At the starting pitch the
        // highest parapet used to vanish through the top of the viewport.
        if (i === 0 && j >= -6 && j <= -4) {
          m.group(x, 0, -40, 0, () => highRise(m, 2.93, j === -5 ? 9.9 : 9.26, 2));
          continue;
        }
        const variation = i !== 0 ? 10.25 : Math.abs(j) < 3 ? .56 : 3.86;
        const h = 4.4 + noise(i, j, 53) * variation;
        m.group(x, 0, -39.46 - noise(i, j, 6) * 2.45, 0, () =>
          highRise(m, w, h, (i + j + 8) % 4));
      }
      if (i === 0) {
        // Linked roof gardens on the left balance the wheel on the right.
        for (const h of [6.65, 8.98]) {
          m.box(-21.55, h, -40, 11.73, .28, 3.02, 0x5c8183);
          m.box(-21.55, h - .143, -40, 11.81, .091, 3.09, 0xd3dfd8);
        }
        m.group(15.66, 0, -39.75, -.28, () => observationWheel(m));
      }
      if (i === 2) m.group(0, 0, -39.5, 0, () => bay(m));
    });
  }
}

export function plaza(m) {
  meadow(m);
  street(m);
  skyline(m);
}
