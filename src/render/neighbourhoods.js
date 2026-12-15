import { TERRAIN as T } from '../data/world.js';
import { TILE } from '../config.js';
import { CITY_VIEWS } from './cityViews.js';
import { FOREST_VIEWS } from './forestViews.js';
import { COAST_VIEWS } from './coastViews.js';
import { ESTATE_VIEWS } from './estateViews.js';
import { HOUSING } from './housing.js';
import { stationViews } from './mrtViews.js';

export const DISTRICT_VIEWS = { ...CITY_VIEWS, ...FOREST_VIEWS, ...COAST_VIEWS };

// On either layout these frontages sit on the city side of the stations.
// Keep the housing at the margins of park districts, out of the reserves.
const STREETS = [
  ['Chinatown', 77, 46, 'gold'], ['Chinatown', 92, 67, 'walkway'],
  ['Kampong Glam', 47, 66, 'mint'], ['Kampong Glam', 72, 58, 'busStop'],
  ['Punggol Waterway', 423, 35, 'waterfront'], ['Punggol Waterway', 419, 42, 'sky'],
  ['Punggol Waterway', 426, 45, 'playground'], ['Punggol Waterway', 447, 26, 'waterfront'],
  ['Punggol Waterway', 441, 27, 'walkway'], ['Punggol Waterway', 456, 32, 'court'],
  ['Punggol Waterway', 448, 50, 'busStop'], ['Punggol Waterway', 464, 45, 'glass'],
  ['Transit Road, Nee Soon Camp', 451, 151, 'coral'], ['Transit Road, Nee Soon Camp', 432, 156, 'busStop'],
  ['Transit Road, Nee Soon Camp', 456, 150, 'walkway'],
  ['Marina Bay', 178, 123, 'glass'], ['Marina Bay', 207, 126, 'glass'],
  ['Marina Bay', 213, 130, 'villa'], ['Marina Bay', 204, 150, 'busStop'],
  ['Marina Bay', 176, 149, 'walkway'], ['Marina Bay', 182, 155, 'glass'],
  ['Bukit Timah', 88, 37, 'villa'], ['Bukit Timah', 91, 30, 'glass'],
  ['Jurong Forest', 113, 151, 'busStop'], ['Jurong Forest', 153, 137, 'sky'],
  ['Jurong Forest', 153, 143, 'coral'], ['Jurong Forest', 145, 139, 'court'],
  ['Changi Coast', 252, 49, 'mint'], ['Changi Coast', 247, 53, 'gold'],
  ['Changi Coast', 254, 55, 'walkway'], ['Changi Coast', 263, 48, 'busStop'],
  ['Sentosa Beach', 86, 89, 'villa'],
];

// On the larger Singapore layout the connecting roads pass through additional
// residential neighbourhoods. Coordinates below are already in that layout.
// Three facades frame a communal amenity and a sheltered route or bus stop.
const ESTATES = [
  [290, 232, 'mint', 'sky', 'coral', 'court', 'walkway'],       // Bukit Panjang
  [259, 331, 'coral', 'sky', 'gold', 'playground', 'busStop'],   // Jurong East
  [207, 365, 'gold', 'mint', 'sky', 'court', 'walkway'],         // western estates
  [489, 94, 'coral', 'mint', 'sky', 'playground', 'busStop'],    // Yishun
  [525, 129, 'mint', 'gold', 'coral', 'court', 'walkway'],
  [536, 233, 'sky', 'coral', 'mint', 'playground', 'busStop'],   // Ang Mo Kio
  [486, 303, 'gold', 'mint', 'sky', 'playground', 'walkway'],    // Toa Payoh
  [583, 172, 'waterfront', 'sky', 'mint', 'court', 'busStop'],   // Sengkang
  [601, 222, 'coral', 'glass', 'gold', 'playground', 'walkway'], // Hougang
  [573, 279, 'mint', 'sky', 'glass', 'court', 'busStop'],
  [519, 318, 'glass', 'mint', 'coral', 'playground', 'walkway'], // Kallang
  [522, 369, 'glass', 'gold', 'sky', 'court', 'busStop'],
  [480, 395, 'gold', 'coral', 'mint', 'playground', 'walkway'],
  [697, 279, 'sky', 'mint', 'waterfront', 'court', 'busStop'],   // Tampines
  [738, 325, 'coral', 'glass', 'mint', 'playground', 'walkway'], // Bedok
  [710, 365, 'villa', 'glass', 'gold', 'walkway', 'busStop'],    // East Coast
  [801, 272, 'mint', 'sky', 'waterfront', 'court', 'busStop'],
  [845, 295, 'gold', 'mint', 'coral', 'playground', 'walkway'],
  [542, 343, 'coral', 'glass', 'sky', 'court', 'busStop'],
];

const stand = { type: 'scenery' };
const designs = { ...HOUSING, ...ESTATE_VIEWS };
const offsets = [[-6, -2], [0, -3], [6, -2], [3, 3], [-4, 3]];

export function placeNeighbourhoods(world, existing) {
  if (!world.inBounds || !world.idx || !world.zoneAt || !world.objectAt || !world.authoredTile) return [];
  const placed = [], reserved = new Set();
  function reserve(x, y, half, back, front) {
    for (let j = -back; j <= front; j++) for (let i = -half; i <= half; i++) {
      if (world.inBounds(x + i, y + j)) reserved.add(world.idx(x + i, y + j));
    }
  }
  for (const p of existing) reserve(p.x, p.y, p.span ?? 0, p.above ?? 0, 0);
  for (const p of world.npcSpawns || []) reserve(p.x, p.y, 0, 0, 0);
  for (const p of world.stations || []) reserve(p.x, p.y, 2, 3, 1);
  if (world.spawnPoint) reserve(world.spawnPoint.x, world.spawnPoint.y, 2, 2, 2);
  const shared = { void_deck_shelf: 'mint', estate_giveaway: 'coral', blue_recycling_bin: 'sky' };
  const decks = [];
  for (const o of world.objects || []) {
    if (o.def.type === 'foodcounter') reserve(o.x, o.y, 1, 2, 0);
    if (o.objId === 'shrine') reserve(o.x, o.y, 2, 5, 1);
    if (Object.hasOwn(shared, o.objId)) decks.push(o);
  }

  // The facades are background art. A frontage never consumes a tile or
  // changes the routes used by actors, resource nodes, ferries or quests.
  function free(x, y, span, above) {
    for (let j = 0; j <= above; j++) for (let i = -span; i <= span; i++) {
      const tx = x + i, ty = y - j;
      if (!world.inBounds(tx, ty) || reserved.has(world.idx(tx, ty)) || world.objectAt(tx, ty)) return false;
      const t = world.terrainAt(tx, ty);
      if (t === T.PATH || t === T.WOOD || t === T.WATER || world.boardwalkAt?.(tx, ty)) return false;
    }
    return true;
  }
  function add(design, district, anchors, radius, scale, landmark = false) {
    const sizes = landmark ? [[2, 2, scale], [1, 2, .78], [1, 1, .64]] : [[2, 2, scale], [1, 2, .76]];
    for (const [span, above, size] of sizes) {
      for (let r = 0; r <= radius; r++) for (const a of anchors) {
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
          if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
          const x = a.x + i, y = a.y + j;
          if (!world.inBounds(x, y)) continue;
          const zone = world.zoneAt(x, y);
          // The old residential courtyards also span newly named rail districts.
          if (district ? zone?.name !== district : zone && !zone.mrt) continue;
          if (!free(x, y, span, above)) continue;
          reserve(x, y, span, above, 1);
          const prop = { x, y, design, district: zone?.name ?? null, def: stand, foot: 14, span, above: above + 1, scale: size };
          placed.push(prop);
          return prop;
        }
      }
    }
  }
  for (const [name, design] of Object.entries(DISTRICT_VIEWS)) {
    const anchors = design.spots.map(([x, y]) => world.authoredTile({ x, y }));
    add(design, name, anchors, 9, 1.07, true);
  }
  for (const o of decks) {
    const style = shared[o.objId];
    if (style) add(HOUSING[style], world.zoneAt(o.x, o.y)?.name ?? null, [{ x: o.x, y: o.y - 1 }], 4, 1.12);
  }
  for (const [name, x, y, key] of STREETS) {
    add(designs[key], name, [world.authoredTile({ x, y })], 5, HOUSING[key] ? 1.16 : .93);
  }
  if (world.layout === 'singapore') for (const [x, y, ...row] of ESTATES) {
    for (let i = 0; i < row.length; i++) {
      const [dx, dy] = offsets[i];
      const home = add(designs[row[i]], null, [{ x: x + dx, y: y + dy }], 4, i < 3 ? 1.2 : .96);
      if (home) home.court = { x, y };
    }
  }
  // Keep the existing streets in place. Look along the arrival path first,
  // then try the far side of the square if trees or an older facade fill it.
  for (const station of world.stations || []) {
    const { x, y, name } = station;
    if (!station.codes || !world.zoneAt(x, y)?.mrt) continue;
    const [landmark, frontage, block, amenity] = stationViews(station);
    const sides = [{ x: x - 5, y }, { x: x + 5, y }];
    const focus = add(landmark, name, sides, 2, 1.06, true)
      || add(landmark, name, [{ x: x - 3, y: y + 5 }, { x: x + 3, y: y + 5 }], 2, .98, true);
    if (!focus) continue;
    focus.stationId = station.id;
    const court = { x, y: y + 1, rail: true };
    focus.court = court;
    const opposite = add(frontage, name, [sides[focus.x < x ? 1 : 0]], 2, 1.14);
    if (opposite) opposite.court = court;
    // Face a second row towards the cross street. The busy interchanges
    // get a small amenity across the square if the verge is still open.
    if (block) {
      const rear = add(block, name, [{ x: x - 4, y: y - 4 }, { x: x + 4, y: y - 4 }], 2, 1.13);
      if (rear) rear.court = court;
    }
    if (amenity && station.codes.length > 1) {
      const far = add(amenity, name, [{ x: x - 5, y: y + 4 }, { x: x + 5, y: y + 4 }], 1, .98);
      if (far) far.court = court;
    }
  }
  return placed;
}

// Paved paths lead from the foyers to a common courtyard. Only the flat
// mainland infill gets these paths, so the island trails keep their own ground.
export function estatePaths(world, places) {
  const courts = new Map();
  for (const p of places) {
    if (!p.court) continue;
    const { x, y } = p.court, id = world.idx(x, y);
    if (!courts.has(id)) courts.set(id, { x, y, tiles: new Map() });
    const { tiles } = courts.get(id);
    function tile(tx, ty, mask) {
      const t = world.terrainAt(tx, ty);
      if (t !== T.GRASS && t !== T.DARKGRASS) return;
      const zone = world.zoneAt(tx, ty);
      if ((zone && !zone.mrt) || world.objectAt(tx, ty)) return;
      const k = world.idx(tx, ty);
      const old = tiles.get(k);
      if (old) old.mask |= mask;
      else tiles.set(k, { tx, ty, mask });
    }
    // The station already has a paved cross. Give the back row a side
    // lane and keep the doorstep of the front row on the plaza side.
    if (p.court.rail) {
      const door = p.y + 1;
      if (door === y) continue;
      if (door > y || door < y - 2) {
        const from = Math.min(p.x, x), to = Math.max(p.x, x);
        let clear = true;
        for (let tx = from; tx <= to; tx++) {
          if (world.objectAt(tx, door) || world.terrainAt(tx, door) === T.WATER) { clear = false; break; }
        }
        if (clear) for (let tx = from; tx <= to; tx++) tile(tx, door, 2);
      } else {
        for (let ty = door; ty < y; ty++) tile(p.x, ty, 1);
      }
      continue;
    }
    for (let ty = Math.min(p.y, y); ty <= Math.max(p.y, y); ty++) tile(p.x, ty, 1);
    for (let tx = Math.min(p.x, x); tx <= Math.max(p.x, x); tx++) tile(tx, y, 2);
  }
  return [...courts.values()];
}

export function drawEstatePaths(ctx, courts, ox, oy, vw, vh) {
  for (const { x, y, tiles } of courts) {
    const left = x * TILE - ox, top = y * TILE - oy;
    if (left < -12 * TILE || top < -9 * TILE || left > vw + 12 * TILE || top > vh + 9 * TILE) continue;
    for (const [padding, shade] of [[0, '#736958a0'], [1, '#eadbc1'], [3, '#cda98c']]) {
      ctx.fillStyle = shade;
      const half = 10 - padding;
      for (const { tx, ty, mask } of tiles.values()) {
        const sx = (tx + .5) * TILE - ox, sy = (ty + .5) * TILE - oy;
        if (mask & 1) ctx.fillRect(sx - half, sy - TILE / 2, 2 * half, TILE + .25);
        if (mask & 2) ctx.fillRect(sx - TILE / 2, sy - half, TILE + .25, 2 * half);
      }
    }
    ctx.fillStyle = '#f7e2c0';
    for (const { tx, ty, mask } of tiles.values()) {
      const sx = (tx + .5) * TILE - ox, sy = (ty + .5) * TILE - oy;
      if (mask === 3) ctx.fillRect(sx - 4, sy - 4, 8, 8);
      else if (mask === 1) ctx.fillRect(sx - 7, sy, 14, 1);
      else ctx.fillRect(sx, sy - 7, 1, 14);
    }
  }
}
