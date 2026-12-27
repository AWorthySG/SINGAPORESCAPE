import { TILE } from '../config.js';
import { TERRAIN as T } from '../data/world.js';
import { levelAt, rampAt, RAMP, RELIEF_STEP } from '../game/relief.js';
import { paintMeadowDetails, paintMeadowVerge } from './island-meadow.js';
import { meadowStrength } from './meadow-paint.js';
import { paintGateGround } from './gate-ground.js';
import { districtFade, hasTransitDivider, isLaidPath, isTransitRoad, TRANSIT_DIVIDER } from './district-ground.js';
import { regionalGroundProfile, TRANSIT_ASPHALT } from './region-ground.js';
import { portProfile } from './port-ground.js';

export const GROUND_CHUNK = 16;
// Water is unwalkable here. The small drop makes banks read in silhouette and
// keeps the existing foam and pier artwork close to the surface.
export const ISLAND_WATER_DROP = 3;
const TOP = {
  [T.GRASS]: 0x92b96b, [T.DARKGRASS]: 0x639269, [T.PATH]: 0xdbb482,
  [T.WATER]: 0x398e9f, [T.SAND]: 0xf0d095, [T.STONE]: 0xdbc1a0,
  [T.WOOD]: 0xbf8859,
};
const STANDARD_SEAMS = { vertical: .035, horizontal: .032, tone: -.07, split: .56 };
const STREET_SEAMS = { vertical: .052, horizontal: .066, tone: -.14, split: .5 };
const PAVING_SEAMS = {
  clay: { vertical: .028, horizontal: .045, tone: -.09, split: .46, stagger: true },
  quay: { vertical: .024, horizontal: .027, tone: -.056, split: .5 },
  granite: { vertical: .031, horizontal: .031, tone: -.078, split: .4, stagger: true },
  ruin: { vertical: .042, horizontal: .04, tone: -.105, split: .32, stagger: true },
  gate: { vertical: .024, horizontal: .024, tone: -.025, split: .54, stagger: true },
};
const SAND_MARKS = {
  ripple: { half: 5.2, point: -1.35, tint: .061 },
  shingle: { half: 2.15, point: -2.2, tint: -.081 },
  duff: { half: 2.45, point: -1.9, tint: -.092 },
  silt: { half: 4.25, point: -1.15, tint: -.072 },
};
const STANDARD_MARK = { half: 2.4, point: -1.55, tint: -.053 };
const ROCK_MARK = { half: 3.8, point: -2.6, tint: -.088 };
const FROST_MARK = { half: 4.4, point: -1.85, tint: .071 };
// [half length, cross width, tonal change] for one weathered trail scuff.
const TRAIL_MARKS = {
  earth: [8.7, 2.1, -.083], clay: [9, 1.55, -.089], forest: [7.8, 2.5, -.095],
  garden: [7.2, 2, .076], sand: [9.3, 1.5, -.081], scree: [6.7, 2.3, .092], ruin: [8.1, 2.35, -.10],
};

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (n) => Math.max(0, Math.min(1, n));
const grassy = (terrain) => terrain === T.GRASS || terrain === T.DARKGRASS;
const RGB = new Map();
function colour(hex) {
  if (!RGB.has(hex)) RGB.set(hex, [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255]);
  return RGB.get(hex);
}

export const ISLAND_OCEAN_RGB = colour(TOP[T.WATER]);
const FROST_RGB = colour(0xe5ecea);

function tint(rgb, offset) {
  return rgb.map((channel) => Math.max(0, Math.min(1, channel + offset)));
}

function blend(a, b, strength) {
  return a.map((channel, k) => lerp(channel, b[k], strength));
}

function hash(x, z, salt = 0) {
  let h = Math.imul(x + 7, 374761393) ^ Math.imul(z + 37, 668265263) ^ Math.imul(salt + 1, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function groundColour(zone, profile, x, z, terrain) {
  const base = colour(TOP[terrain] ?? TOP[T.GRASS]);
  if (!zone) return base;
  const transit = isTransitRoad(zone, terrain, z);
  const local = transit ? TRANSIT_ASPHALT : profile?.colour[terrain];
  if (local === undefined) return base;
  if (profile?.paving === 'gate' && terrain === T.STONE) return colour(local);
  const edge = zone.x0 === undefined ? 4 : Math.min(x - zone.x0, zone.x1 - x, z - zone.y0, zone.y1 - z);
  const strength = clamp01(edge / 4);
  if (!strength) return base;
  return strength === 1 ? colour(local) : blend(base, colour(local), strength);
}

function fieldNoise(x, z, span, seed) {
  const gx = Math.floor(x / span), gz = Math.floor(z / span);
  const dx = x / span - gx, dz = z / span - gz;
  const u = dx * dx * (3 - 2 * dx), v = dz * dz * (3 - 2 * dz);
  const north = lerp(hash(gx, gz, seed), hash(gx + 1, gz, seed), u);
  const south = lerp(hash(gx, gz + 1, seed), hash(gx + 1, gz + 1, seed), u);
  return lerp(north, south, v);
}

/** Grass, sand and exposed rock meet in the same world-space colour sample.
 *  Matching corner colours let open ground blend across tile and chunk edges. */
function naturalCorner(x, z, neighbours) {
  let r = 0, g = 0, b = 0, count = 0, grass = 0, lawn = 0, rock = 0, sand = 0, water = 0;
  for (const tile of neighbours) {
    if (!tile.natural) { if (tile.water) water++; continue; }
    r += tile.base[0]; g += tile.base[1]; b += tile.base[2]; count++;
    if (grassy(tile.terrain)) {
      grass++;
      if (tile.terrain === T.GRASS) lawn += meadowStrength(tile.profile?.grass, false);
    }
    else if (tile.terrain === T.STONE) rock++;
    else if (tile.terrain === T.SAND) sand++;
  }
  if (!count) return null;
  // Long, irregular bands of sunlight and smaller cool pockets use the
  // same two samples for every shared corner, regardless of its chunk.
  const swathe = fieldNoise(x * .74 + z * .24, z * 1.24 - x * .24, 11, 51);
  const grain = fieldNoise(x, z, 3.5, 79);
  const field = .68 * swathe + .32 * grain;
  const growth = grass / count, warmth = lawn / count;
  // Warm pools of light and jade undergrowth use the district palette as
  // their midtone. Keep the stone and sand independent of the canopy.
  const sun = (field - .5) * lerp(.2, .42, growth);
  const shade = (swathe - .5) * .13 * growth;
  // Damp sand cools and darkens at the tide line, sharing the same corner
  // sample on both sides of a chunk boundary.
  const wet = water * sand / count / 3;
  let rgb = [clamp01(r / count + sun + shade - growth * .044 + warmth * .032 - wet * .15),
    clamp01(g / count + sun * .74 + growth * .019 - wet * .082),
    clamp01(b / count + sun * lerp(1, .20, growth) - shade - growth * .038 - warmth * .075 - wet * .028)];
  if (rock) {
    const drift = fieldNoise(x * .76 + z * .38, z * 1.25, 6, 91);
    const frost = clamp01((drift - .37) / .39);
    rgb = blend(rgb, FROST_RGB, frost * frost * (3 - 2 * frost) * .61 * rock / count);
  }
  return { field, rgb, wet };
}

/** The water surface shares a colour at each corner, including across chunks.
 *  Merge into the open sea at the map edge and lighten next to each shore. */
function waterCorner(x, z, neighbours, width, height) {
  const edge = Math.min(x, z, width - x, height - z);
  if (edge === 0) return ISLAND_OCEAN_RGB;
  let wet = 0, r = 0, g = 0, b = 0, sr = 0, sg = 0, sb = 0;
  for (const tile of neighbours) {
    if (tile.water) {
      r += tile.water[0]; g += tile.water[1]; b += tile.water[2]; wet++;
    } else {
      const shore = colour(tile.profile?.shore?.shallows ?? 0xb4c7ad);
      sr += shore[0]; sg += shore[1]; sb += shore[2];
    }
  }
  if (!wet) return null;
  const shore = neighbours.length - wet;
  // Broad, diagonal bands suggest deeper channels and sunlit water. Sampling
  // them at the existing mesh corners keeps them still and joins the chunks.
  const current = fieldNoise(x + z * .65, z * .8, 14, 113);
  const depth = (current - .5) * .145;
  // Short strokes across the current pick up more light on the crests.
  const ripple = fieldNoise(x - z * .45, z * 3 + x * .65, 5, 23);
  const grain = ripple * ripple * .058 - .016;
  let rgb = [clamp01(r / wet - .084 + depth * .45 + grain), clamp01(g / wet + depth + grain),
    clamp01(b / wet + .025 + depth * .57 + grain)];
  if (shore) {
    // The shore palette gives wetland silt, reefs and pale sand different
    // colours. Soft irregular bands let them taper into open water.
    const shelf = .21 + .135 * shore + .14 * current;
    rgb = blend(rgb, [sr / shore, sg / shore, sb / shore], shelf);
  }
  return edge < 3 ? blend(ISLAND_OCEAN_RGB, rgb, edge / 3) : rgb;
}

function surface(world, x, z) {
  const terrain = world.terrainAt(x, z);
  const isWater = terrain === T.WATER;
  const ramp = isWater ? 0 : rampAt(world.relief, x, z);
  const floor = isWater ? -ISLAND_WATER_DROP : levelAt(world.relief, x, z) * RELIEF_STEP;
  // NW, NE, SE, SW. These are the exact four limits of the game's continuous
  // ramp surface, including east/west ramps whose Canvas art is flattened.
  const rise = [ramp === RAMP.N || ramp === RAMP.W, ramp === RAMP.N || ramp === RAMP.E,
    ramp === RAMP.S || ramp === RAMP.E, ramp === RAMP.S || ramp === RAMP.W];
  const zone = world.zoneAt?.(x, z);
  const port = portProfile(world);
  const profile = port || (zone ? regionalGroundProfile(world, zone, x, z) : undefined);
  const base = port ? colour(port.colour[terrain] ?? TOP[T.GRASS]) : groundColour(zone, profile, x, z, terrain);
  const natural = grassy(terrain) || terrain === T.SAND || (terrain === T.STONE && profile?.paving === 'natural');
  return { terrain, ramp, floor, base, natural, water: isWater ? base : null,
    zone, profile, heights: rise.map((edge) => floor + (edge ? RELIEF_STEP : 0)) };
}

function vertex(out, x, z, lift, rgb) {
  out.push(x, z, lift, ...rgb);
}

function quad(out, a, b, c, d, colours, alternate = false) {
  const [i, j, k, l] = colours;
  if (alternate) {
    vertex(out, ...a, i); vertex(out, ...b, j); vertex(out, ...d, l);
    vertex(out, ...b, j); vertex(out, ...c, k); vertex(out, ...d, l);
  } else {
    vertex(out, ...a, i); vertex(out, ...b, j); vertex(out, ...c, k);
    vertex(out, ...a, i); vertex(out, ...c, k); vertex(out, ...d, l);
  }
}

function rect(out, x, z, heights, left, top, right, bottom, colours, raise = 0, alternate = false) {
  const point = (u, v) => {
    const h = lerp(lerp(heights[0], heights[1], u), lerp(heights[3], heights[2], u), v);
    return [(x + u) * TILE, (z + v) * TILE, h + raise];
  };
  quad(out, point(left, top), point(right, top), point(right, bottom), point(left, bottom), colours, alternate);
}

function solidRect(out, x, z, heights, left, top, right, bottom, rgb) {
  rect(out, x, z, heights, left, top, right, bottom, [rgb, rgb, rgb, rgb], .24);
}

// A continuous shoulder where material changes. The dark contact and
// sunlit lip live in the static mesh, leaving the walk surface alone.
const SIDES = [[0, 0, 1, 0], [1, 0, 0, 1], [1, 1, -1, 0], [0, 1, 0, -1]];
function paintShoulders(out, x, z, tile, shades, neighbours, laid) {
  const wet = !!tile.water;
  const exposed = n => wet ? !n.water : n.natural && !n.ramp && n.floor === tile.floor;
  for (let i = 0; i < 4; i++) {
    const across = neighbours[i];
    if (!exposed(across)) continue;
    const next = (i + 1) % 4, prev = (i + 3) % 4;
    const [sx, sz, dx, dz] = SIDES[i];
    const ox = (x + sx) * TILE, oz = (z + sz) * TILE;
    const sand = wet && across.terrain === T.SAND;
    const hard = wet ? !across.natural : laid;
    const light = wet ? colour(sand ? 0xffefc6 : 0xc4eee1) : colour(0xfff3cb);
    const ink = wet ? colour(0x173958) : colour(0x493843);
    const front = i === (wet ? 0 : 2);
    const width = hard ? 5 : sand ? 11 : 8;
    const steps = hard ? 1 : 2;
    let last;
    for (let j = 0; j <= steps; j++) {
      // Neighbours share the same width at each world-space endpoint.
      // Mitre the two edges of an inside corner so they never overlap.
      const t = j / steps, u = t * TILE;
      const ax = ox + dx * u, az = oz + dz * u;
      const mitre = !j && exposed(neighbours[prev]) ? 1 : j === steps && exposed(neighbours[next]) ? -1 : 0;
      const depth = width * (hard ? 1 : .64 + hash(ax, az, 203) * .72);
      const point = (d, lift) => [ax + (dx * mitre - dz) * d, az + (dz * mitre + dx) * d, tile.floor + lift];
      const surface = blend(shades[i], shades[next], t);
      const inner = blend(shades[prev], shades[(next + 1) % 4], t);
      const base = wet || hard ? surface : blend(surface, across.base, .5);
      const contact = blend(base, ink, sand ? .19 : front ? .44 : .27);
      const lip = blend(surface, light, hard && !wet ? .52 : sand ? .29 : .15);
      const row = {
        edge: point(0, .32), crest: point(depth * .38, wet ? .24 : hard ? 1.05 : .52),
        end: point(depth, .3), contact, lip, fade: blend(surface, inner, depth / TILE),
      };
      if (last) {
        quad(out, last.edge, row.edge, row.crest, last.crest, [last.contact, contact, lip, last.lip]);
        quad(out, last.crest, row.crest, row.end, last.end, [last.lip, lip, row.fade, last.fade]);
      }
      last = row;
    }
  }
}

function paintTrailWear(out, x, z, floor, shades, profile, north, east, south, west, random) {
  const eastPath = east.terrain === T.PATH, westPath = west.terrain === T.PATH;
  const northPath = north.terrain === T.PATH, southPath = south.terrain === T.PATH;
  const horizontal = Number(eastPath) + Number(westPath), vertical = Number(northPath) + Number(southPath);
  let dx = 1, dz = 0;
  if (horizontal === 1 && vertical === 1) {
    // At a bend, follow the line between the two connecting trail edges.
    dx = .707;
    dz = (eastPath === southPath ? -1 : 1) * .707;
  } else if (vertical > horizontal || (vertical === horizontal && hash(x, z, 15) > .5)) {
    dx = 0;
    dz = 1;
  }
  const [half, width, tone] = TRAIL_MARKS[profile?.path] || TRAIL_MARKS.earth;
  const along = (hash(x, z, 4) - .5) * 5, across = (hash(x, z, 5) - .5) * 11;
  const cx = (x + .5) * TILE + dx * along - dz * across;
  const cz = (z + .5) * TILE + dz * along + dx * across;
  const span = half * (.77 + (random - .74) * 1.55), y = floor + .24;
  const surface = shades[across < 0 ? 0 : 2];
  vertex(out, cx - dx * span, cz - dz * span, y, surface);
  vertex(out, cx + dx * span, cz + dz * span, y, tint(surface, tone * .38));
  vertex(out, cx + dx * span * .25 - dz * width, cz + dz * span * .25 + dx * width, y, tint(surface, tone));
}

function paintTop(out, world, x, z, tile, natural, water, north, east, south, west) {
  const { terrain, heights, floor, ramp, zone, profile, base } = tile;
  const random = hash(x, z);
  if (water) {
    rect(out, x, z, heights, 0, 0, 1, 1, water, 0, random > .5);
    if (!north.water || !east.water || !south.water || !west.water) {
      paintShoulders(out, x, z, tile, water, [north, east, south, west], false);
    }
    return;
  }
  const paved = terrain === T.STONE || terrain === T.WOOD;
  const asphalt = isTransitRoad(zone, terrain, z);
  const path = terrain === T.PATH && !asphalt ? [north, east, south, west] : null;
  const street = path && isLaidPath(zone, profile);
  const light = Math.max(0, floor) * .0007;
  const shades = natural ? natural.map(({ rgb }) => light ? tint(rgb, light) : rgb) : [0, 1, 2, 3].map((i) => {
    const corner = hash(x + (i === 1 || i === 2 ? 1 : 0), z + (i >= 2 ? 1 : 0), 23);
    const variation = profile?.paving === 'gate' ? .027 : street ? .098 : paved ? .056 : path ? .018 : .033;
    const sun = street ? (i < 2 ? .045 : -.015) : 0;
    const surface = tint(base, (random - .5) * variation + (corner - .5) * .027 + light + sun);
    if (!path) return surface;
    // Dust picks up a little of the verge colour at the roadside corners.
    const before = path[(i + 3) % 4], after = path[i];
    const verge = after.natural ? after : before.natural ? before : null;
    return verge ? blend(surface, verge.base, street ? .06 : .20) : surface;
  });
  rect(out, x, z, heights, 0, 0, 1, 1, shades, 0, random > .5);

  if (ramp) {
    const seam = blend(base, colour(0x887761), .31);
    for (const a of [.24, .49, .74]) {
      if (ramp === RAMP.E || ramp === RAMP.W) solidRect(out, x, z, heights, a, 0, a + .038, 1, seam);
      else solidRect(out, x, z, heights, 0, a, 1, a + .038, seam);
    }
  } else if (street || terrain === T.STONE && !natural) {
    const seams = street ? STREET_SEAMS : PAVING_SEAMS[profile?.paving] || STANDARD_SEAMS;
    const gate = profile?.paving === 'gate';
    const joint = tint(base, seams.tone * (gate ? .94 : 1.55));
    const lip = tint(base, -seams.tone * (gate ? .22 : 1.12));
    // Two graded joints give each slab a bevel. The downhill face of a
    // street has a darker edge where it steps down to the grass.
    rect(out, x, z, heights, 0, 0, seams.vertical, 1, [joint, lip, lip, joint], .24);
    rect(out, x, z, heights, 0, 0, 1, seams.horizontal, [joint, joint, lip, lip], .24);
    if (!street && random < .32) {
      const split = seams.stagger && z % 2 ? 1 - seams.split : seams.split;
      rect(out, x, z, heights, split, .06, split + .025, .99, [joint, lip, lip, joint], .24);
    }
    if (!gate && hash(x, z, 47) < .36) {
      const px = (x + .12 + .66 * random) * TILE, pz = z * TILE + .6;
      vertex(out, px, pz, floor + .28, joint);
      vertex(out, px + 4, pz, floor + .28, joint);
      vertex(out, px + 2.6, pz + 3, floor + .28, shades[2]);
    }
  } else if (asphalt) {
    // A few flecks of exposed aggregate, away from the lane markings.
    for (let k = 0; k < 3; k++) {
      const px = x * TILE + 2 + 25 * hash(x, z, 80 + k);
      const pz = z * TILE + 4 + 22 * hash(x, z, 86 + k);
      const fleck = tint(base, k ? -.092 : .132);
      vertex(out, px, pz, floor + .24, fleck);
      vertex(out, px + 3, pz, floor + .24, base);
      vertex(out, px + 1, pz + 1.5, floor + .24, fleck);
    }
  } else if (terrain === T.WOOD) {
    const joint = tint(base, -.145), bevel = tint(base, .066);
    for (const a of [0, .33, .67]) {
      rect(out, x, z, heights, 0, a, 1, a + .053, [joint, joint, bevel, bevel], .24);
    }
  } else if (grassy(terrain)) {
    const field = (natural[0].field + natural[1].field + natural[2].field + natural[3].field) / 4;
    const theme = profile?.grass || (terrain === T.DARKGRASS ? 'woodland' : 'meadow');
    const neighbours = [north, east, south, west];
    for (let i = 0; i < 4; i++) {
      const n = neighbours[i];
      if (n.floor === floor && !n.ramp && (n.terrain === T.PATH || (n.terrain === T.STONE && !n.natural))) {
        paintMeadowVerge(out, x, z, floor, shades, i, theme);
      }
    }
    paintMeadowDetails(out, x, z, floor, shades[Math.floor(random * 4)], theme, field);
  } else if (path && random > .74) {
    paintTrailWear(out, x, z, floor, shades, profile, north, east, south, west, random);
  } else if (random > (terrain === T.STONE ? .87 : .74)) {
    // Ripples follow the shore rather than repeating a single orientation.
    // Scatter uses the same one triangle per mark as the other ground.
    const u = .22 + .53 * hash(x, z, 4), v = .25 + .47 * hash(x, z, 5);
    const px = (x + u) * TILE, pz = (z + v) * TILE;
    const sand = terrain === T.SAND;
    const mark = terrain === T.STONE ? (random > .95 ? FROST_MARK : ROCK_MARK)
      : (sand && SAND_MARKS[profile?.sand]) || STANDARD_MARK;
    const y = floor + .24;
    const surface = natural ? blend(blend(shades[0], shades[1], u), blend(shades[3], shades[2], u), v) : base;
    const fleck = tint(surface, mark.tint), lightEdge = tint(fleck, .029);
    const turn = sand && Math.abs(natural[0].wet + natural[3].wet - natural[1].wet - natural[2].wet)
      > Math.abs(natural[0].wet + natural[1].wet - natural[3].wet - natural[2].wet);
    const spread = mark.half * (.83 + u * .42), bend = (u - .4) * 5;
    vertex(out, turn ? px + 1 : px - spread, turn ? pz - spread : pz + 1, y, surface);
    vertex(out, turn ? px + 1 : px + spread, turn ? pz + spread : pz + 1, y, lightEdge);
    vertex(out, turn ? px + mark.point : px + bend, turn ? pz + bend : pz + mark.point, y, fleck);
  }
  // Port streets have their own full-width painted paving on top of the mesh.
  if (!ramp && !world.country && (terrain === T.PATH || (terrain === T.STONE && !natural))
      && (north.natural || east.natural || south.natural || west.natural)) {
    paintShoulders(out, x, z, tile, shades, path || [north, east, south, west], !path || street);
  }
  if (!ramp && !floor && asphalt && hasTransitDivider(world, x, z)) {
    const strength = districtFade(zone, x, z, 3);
    if (strength) {
      const { dx, dy, width, height, ink, opacity } = TRANSIT_DIVIDER;
      solidRect(out, x, z, heights, dx / TILE, dy / TILE, (dx + width) / TILE, (dy + height) / TILE,
        blend(base, colour(ink), opacity * strength));
    }
  }
}

function cliffTint(type) {
  if (type === T.STONE) return colour(0xab9d8d);
  if (type === T.SAND) return colour(0xc6a77e);
  if (type === T.DARKGRASS) return colour(0xa18b70);
  return colour(0xb19a7c);
}

function cliffSegment(out, p, q, topA, topB, footA, footB, type, side, lip) {
  const base = tint(cliffTint(type), side === 1 ? -.055 : -.01);
  const foot = blend(base, colour(0x342e45), .44);
  const bandA = lerp(topA, footA, .15), bandB = lerp(topB, footB, .15);
  const pt = [p[0], p[1], topA], qt = [q[0], q[1], topB];
  const pb = [p[0], p[1], bandA], qb = [q[0], q[1], bandB];
  const a = [p[0], p[1], footA], b = [q[0], q[1], footB];
  quad(out, pt, qt, qb, pb, [lip, lip, base, base]);
  quad(out, pb, qb, b, a, [base, base, foot, foot]);
}

function cliff(out, p, q, a, b, typeA, typeB, side, lipA, lipB) {
  const da = a[0] - b[0], db = a[1] - b[1];
  if (!da && !db) return;
  if (da * db < 0) {
    // Opposing ramps can cross halfway along their shared edge.
    const t = da / (da - db);
    const middle = [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
    const h = lerp(a[0], a[1], t);
    cliff(out, p, middle, [a[0], h], [b[0], h], typeA, typeB, side, lipA, lipB);
    cliff(out, middle, q, [h, a[1]], [h, b[1]], typeA, typeB, side, lipA, lipB);
  } else if (da + db > 0) {
    cliffSegment(out, p, q, a[0], a[1], b[0], b[1], typeA, side, lipA);
  } else {
    cliffSegment(out, p, q, b[0], b[1], a[0], a[1], typeB, side, lipB);
  }
}

/** Static world-pixel x, z, lift and RGB vertices. Bake adjacent heights with
 * each chunk to close cliffs and ramps along chunk borders without seams. */
export function buildGroundChunk(world, cx, cy, grassQuads = null) {
  const x0 = Math.max(0, cx * GROUND_CHUNK), z0 = Math.max(0, cy * GROUND_CHUNK);
  const x1 = Math.min(world.width, (cx + 1) * GROUND_CHUNK), z1 = Math.min(world.height, (cy + 1) * GROUND_CHUNK);
  const out = [];
  if (x0 >= x1 || z0 >= z1) return new Float32Array();
  const rows = [];
  let hasNatural = false, hasWater = false;
  for (let z = z0 - 1; z <= z1; z++) {
    const row = [];
    for (let x = x0 - 1; x <= x1; x++) {
      const tile = surface(world, x, z);
      hasNatural ||= tile.natural;
      hasWater ||= !!tile.water;
      row.push(tile);
    }
    rows.push(row);
  }
  const tileAt = (x, z) => rows[z - z0 + 1][x - x0 + 1];
  const natural = [], water = [];
  for (let z = z0; (hasNatural || hasWater) && z <= z1; z++) {
    const naturalRow = [], waterRow = [];
    for (let x = x0; x <= x1; x++) {
      const neighbours = [tileAt(x - 1, z - 1), tileAt(x, z - 1), tileAt(x - 1, z), tileAt(x, z)];
      if (hasNatural) naturalRow.push(naturalCorner(x, z, neighbours));
      if (hasWater) waterRow.push(waterCorner(x, z, neighbours, world.width, world.height));
    }
    natural.push(naturalRow);
    water.push(waterRow);
  }
  const lip = (tile) => tint(colour(TOP[tile.terrain] ?? TOP[T.GRASS]), -.1);
  for (let z = z0; z < z1; z++) {
    for (let x = x0; x < x1; x++) {
      const tile = tileAt(x, z), north = tileAt(x, z - 1), east = tileAt(x + 1, z);
      const south = tileAt(x, z + 1), west = tileAt(x - 1, z);
      const i = x - x0, j = z - z0;
      const naturalCorners = tile.natural ? [natural[j][i], natural[j][i + 1], natural[j + 1][i + 1], natural[j + 1][i]] : null;
      const waterCorners = tile.water ? [water[j][i], water[j][i + 1], water[j + 1][i + 1], water[j + 1][i]] : null;
      // Only the two triangles of the grass surface take the repeating
      // meadow glaze. Leave raised leaves, cliff faces and paving clean.
      if (grassQuads && !world.country && grassy(tile.terrain) && !tile.ramp) {
        const amount = meadowStrength(tile.profile?.grass, tile.terrain === T.DARKGRASS);
        if (amount) grassQuads.push(out.length / 6, amount);
      }
      paintTop(out, world, x, z, tile, naturalCorners, waterCorners, north, east, south, west);
      const [a, b, c, d] = tile.heights;
      const left = x * TILE, right = left + TILE, top = z * TILE, bottom = top + TILE;
      // Each boundary belongs to its northwest tile, even at chunk seams.
      if (b !== east.heights[0] || c !== east.heights[3]) {
        cliff(out, [right, top], [right, bottom], [b, c], [east.heights[0], east.heights[3]],
          tile.terrain, east.terrain, 1, lip(tile), lip(east));
      }
      if (d !== south.heights[0] || c !== south.heights[1]) {
        cliff(out, [left, bottom], [right, bottom], [d, c], [south.heights[0], south.heights[1]],
          tile.terrain, south.terrain, 0, lip(tile), lip(south));
      }
      // At the map's outer edge there is no northwest tile to own the face.
      if (!x && (a !== west.heights[1] || d !== west.heights[2])) {
        cliff(out, [left, top], [left, bottom], [a, d], [west.heights[1], west.heights[2]],
          tile.terrain, west.terrain, 1, lip(tile), lip(west));
      }
      if (!z && (a !== north.heights[3] || b !== north.heights[2])) {
        cliff(out, [left, top], [right, top], [a, b], [north.heights[3], north.heights[2]],
          tile.terrain, north.terrain, 0, lip(tile), lip(north));
      }
    }
  }
  paintGateGround(world, x0, z0, x1, z1, (points, fill, layer) => {
    const rgb = colour(fill), height = .4 + layer * .06;
    const [x, z] = points[0];
    for (let i = 1; i < points.length - 1; i++) {
      const a = points[i], b = points[i + 1];
      vertex(out, x * TILE, z * TILE, height, rgb);
      vertex(out, a[0] * TILE, a[1] * TILE, height, rgb);
      vertex(out, b[0] * TILE, b[1] * TILE, height, rgb);
    }
  });
  return new Float32Array(out);
}
