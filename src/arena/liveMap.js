// Live Arena maps. Pure data plus the few geometry helpers the simulation,
// the practice bot and the renderer share. Coordinates are field units
// (fighters walk 190-270 units a second); y grows southwards.
//
// 'court' is the original flat 1000×400 green: no cover, no water, no
// pickups. It stays for older Workers (protocol awa-v2) and for tests.
// 'battleground' is the full Singapore map: a 3200×2000 estate with HDB
// blocks and their void decks, a hawker centre objective in the middle,
// two MRT viaduct pillar lines, shophouse lanes, two canals and pickup
// spawners. It is point-symmetric about the hawker centre, so every
// spawn, pickup and piece of cover has a twin at (W - x, H - y).

// Fighters are circles of this radius against cover. The court keeps its
// old behaviour (centres clamped to the edge, nothing to collide with).
export const FIGHTER_RADIUS = 22;
// Moving through canal water multiplies speed by this.
export const WATER_SLOW = 0.55;

const W = 3200, H = 2000;

// Half of the battleground. Each entry is mirrored through the centre.
// kind: what the stage draws. shots: false means the cover blocks feet but
// not shots (low stalls and planters); everything else blocks both.
const HALF = [
  // West estate. Each HDB slab is split by an open void deck you can run through.
  { name: 'Blk 101', kind: 'hdb', x: 380, y: 180, w: 210, h: 120 },
  { name: 'Blk 101', kind: 'hdb', x: 650, y: 180, w: 210, h: 120 },
  { name: 'Blk 102', kind: 'hdb', x: 380, y: 1700, w: 210, h: 120 },
  { name: 'Blk 102', kind: 'hdb', x: 650, y: 1700, w: 210, h: 120 },
  { name: 'Blk 103', kind: 'hdb', x: 560, y: 700, w: 120, h: 260 },
  { name: 'Blk 103', kind: 'hdb', x: 560, y: 1040, w: 120, h: 260 },
  // Shophouse rows with a narrow back lane between them.
  { name: 'Shophouses', kind: 'shophouse', x: 1280, y: 220, w: 440, h: 90 },
  { name: 'Shophouses', kind: 'shophouse', x: 1280, y: 400, w: 440, h: 100 },
  // North MRT viaduct: a line of pillars with gaps to fight through.
  ...[1250, 1490, 1730, 1970, 2210, 2450, 2690, 2930].map(x =>
    ({ name: 'Viaduct pillar', kind: 'pillar', x, y: 550, w: 60, h: 60 })),
  { name: 'MRT station', kind: 'station', x: 2530, y: 520, w: 120, h: 120 },
  // Hawker centre roof pillars and a low drinks stall (shots pass over it).
  { name: 'Hawker pillar', kind: 'pillar', x: 1418, y: 858, w: 44, h: 44 },
  { name: 'Hawker pillar', kind: 'pillar', x: 1738, y: 858, w: 44, h: 44 },
  { name: 'Drinks stall', kind: 'stall', x: 1540, y: 900, w: 120, h: 56, shots: false },
];

// A canal runs the full height of the map with three bridges across it.
const CANAL = [[0, 400], [480, 960], [1040, 1500], [1580, 2000]]
  .map(([top, bottom]) => ({ name: 'Canal', kind: 'canal', x: 1020, y: top, w: 100, h: bottom - top }));

const mirror = r => ({ ...r, x: W - r.x - r.w, y: H - r.y - r.h });
const both = list => [...list, ...list.map(mirror)];

const PICKUPS_HALF = [
  { kind: 'food', name: 'Chicken rice', x: 1250, y: 760 },
  { kind: 'shield', name: 'Umbrella', x: 820, y: 520 },
  { kind: 'sp', name: 'Teh tarik', x: 1600, y: 700 },
];

function rect(r, i) {
  return { id: i, shots: true, ...r };
}

export const LIVE_MAPS = {
  court: {
    id: 'court', name: 'Waterfront green', width: 1000, height: 400, margin: 0,
    solids: [], water: [], pickups: [],
    objective: { name: 'Centre circle', x: 500, y: 200, r: 96 },
    spawns: {
      '1v1': [[300, 200], [700, 200]],
      '2v2': [[260, 140], [740, 260], [260, 260], [740, 140]],
      ffa4: [[150, 80], [850, 320], [850, 80], [150, 320]],
    },
  },
  battleground: {
    id: 'battleground', name: 'Kampong Glam estate', width: W, height: H, margin: FIGHTER_RADIUS,
    solids: both(HALF).map(rect),
    water: both(CANAL).map(rect),
    pickups: [...PICKUPS_HALF, ...PICKUPS_HALF.map(p => ({ ...p, x: W - p.x, y: H - p.y }))]
      .map((p, id) => ({ ...p, id })),
    // Standing alone (or only with your team) in here scores hawker points.
    objective: { name: 'Hawker centre', x: W / 2, y: H / 2, r: 240 },
    spawns: {
      '1v1': [[260, 1000], [2940, 1000]],
      // Seats alternate teams: 0 and 2 are team 0, 1 and 3 are team 1.
      '2v2': [[260, 880], [2940, 1120], [260, 1120], [2940, 880]],
      ffa4: [[240, 240], [2960, 1760], [2960, 240], [240, 1760]],
    },
  },
};

export const LIVE_MAP_IDS = Object.keys(LIVE_MAPS);
export const getLiveMap = id => LIVE_MAPS[id] || LIVE_MAPS.court;

const clamp = (x, min, max) => Math.max(min, Math.min(x, max));

function overlaps(r, x, y, radius) {
  const nx = clamp(x, r.x, r.x + r.w), ny = clamp(y, r.y, r.y + r.h);
  return (x - nx) ** 2 + (y - ny) ** 2 < radius * radius;
}

export function inWater(map, x, y) {
  for (const r of map.water) if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return true;
  return false;
}

export function blockedAt(map, x, y, radius = FIGHTER_RADIUS) {
  for (const r of map.solids) if (overlaps(r, x, y, radius)) return r;
  return null;
}

// Keep a fighter's circle inside the map and outside all cover. Pushing
// out along the shortest axis lets a fighter slide along a wall.
export function placeCircle(map, x, y, radius = FIGHTER_RADIUS) {
  const m = map.margin;
  x = clamp(x, m, map.width - m);
  y = clamp(y, m, map.height - m);
  if (!map.solids.length) return { x, y };
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    for (const r of map.solids) {
      const nx = clamp(x, r.x, r.x + r.w), ny = clamp(y, r.y, r.y + r.h);
      const dx = x - nx, dy = y - ny, d2 = dx * dx + dy * dy;
      if (d2 >= radius * radius) continue;
      moved = true;
      if (d2 > 1e-9) {
        const d = Math.sqrt(d2);
        x = nx + dx / d * radius;
        y = ny + dy / d * radius;
      } else {
        // The centre is inside the rectangle: leave by the nearest side.
        const out = [[r.x - radius - x, 0], [r.x + r.w + radius - x, 0], [0, r.y - radius - y], [0, r.y + r.h + radius - y]];
        out.sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]));
        x += out[0][0];
        y += out[0][1];
      }
    }
    x = clamp(x, m, map.width - m);
    y = clamp(y, m, map.height - m);
    if (!moved) break;
  }
  return { x, y };
}

// Fraction (0..1) along the segment where it first enters a rectangle, or
// Infinity. Inflate grows every rectangle, for paths of a wide body.
function enter(r, x0, y0, x1, y1, inflate) {
  const dx = x1 - x0, dy = y1 - y0;
  let lo = 0, hi = 1;
  for (const [p, d, min, max] of [[x0, dx, r.x - inflate, r.x + r.w + inflate], [y0, dy, r.y - inflate, r.y + r.h + inflate]]) {
    if (Math.abs(d) < 1e-9) {
      if (p < min || p > max) return Infinity;
      continue;
    }
    let a = (min - p) / d, b = (max - p) / d;
    if (a > b) [a, b] = [b, a];
    lo = Math.max(lo, a);
    hi = Math.min(hi, b);
    if (lo > hi) return Infinity;
  }
  return lo;
}

// Where a shot travelling from one point to another first meets cover that
// stops shots: { t, rect } with t in 0..1, or null when the way is clear.
export function shotBlock(map, x0, y0, x1, y1) {
  let best = null;
  for (const r of map.solids) {
    if (!r.shots) continue;
    const t = enter(r, x0, y0, x1, y1, 0);
    if (t !== Infinity && (!best || t < best.t)) best = { t, rect: r };
  }
  return best;
}

// Melee, targeting and the bots see through low stalls but not walls.
export function lineOfSight(map, a, b) {
  return !shotBlock(map, a.x, a.y, b.x, b.y);
}

// A walking direction from one point toward another for the bots. Walk
// straight when the corridor is clear; otherwise head for the corner of
// the first blocking cover that keeps the trip shortest.
export function navigate(map, from, to, radius = FIGHTER_RADIUS) {
  const dx = to.x - from.x, dy = to.y - from.y, length = Math.hypot(dx, dy);
  if (length < 1) return { x: 0, y: 0 };
  let first = null, at = Infinity;
  for (const r of map.solids) {
    const t = enter(r, from.x, from.y, to.x, to.y, radius - 2);
    if (t < at && t > 0) { at = t; first = r; }
  }
  if (!first) return { x: dx / length, y: dy / length };
  const pad = radius + 14;
  let best = null, cost = Infinity;
  for (const [cx, cy] of [[first.x - pad, first.y - pad], [first.x + first.w + pad, first.y - pad],
    [first.x - pad, first.y + first.h + pad], [first.x + first.w + pad, first.y + first.h + pad]]) {
    const d = Math.hypot(cx - from.x, cy - from.y);
    if (d < 6) continue;
    const c = d + Math.hypot(to.x - cx, to.y - cy);
    if (c < cost) { cost = c; best = { x: cx, y: cy }; }
  }
  if (!best) return { x: dx / length, y: dy / length };
  const ex = best.x - from.x, ey = best.y - from.y, e = Math.hypot(ex, ey) || 1;
  return { x: ex / e, y: ey / e };
}

// The spot behind the nearest wall that hides `me` from `threat`, for the
// hard bot to break line of sight. Null when there is no cover nearby.
export function coverSpot(map, me, threat, range = 520) {
  let best = null, cost = Infinity;
  for (const r of map.solids) {
    if (!r.shots) continue;
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    const d = Math.hypot(cx - me.x, cy - me.y);
    if (d > range) continue;
    const away = Math.hypot(cx - threat.x, cy - threat.y) || 1;
    const reach = Math.hypot(r.w, r.h) / 2 + FIGHTER_RADIUS + 24;
    const spot = placeCircle(map, cx + (cx - threat.x) / away * reach, cy + (cy - threat.y) / away * reach);
    if (lineOfSight(map, spot, threat)) continue;
    const c = Math.hypot(spot.x - me.x, spot.y - me.y);
    if (c < cost) { cost = c; best = spot; }
  }
  return best;
}
