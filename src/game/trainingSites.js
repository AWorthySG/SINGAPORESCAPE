import { DIG_SITES, DIG_SITE_SIZE } from '../data/archaeology.js';
import { gatheringFits, keepsLane, reachableFrom, spawnDanger } from '../data/gatheringLayout.js';
import { OBJECTS } from '../data/objects.js';
import { TERRAIN } from '../data/world.js';
import { EDGE } from './relief.js';

const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const SOIL = [TERRAIN.GRASS, TERRAIN.DARKGRASS];
const GROUND = [...SOIL, TERRAIN.STONE, TERRAIN.SAND];
const SITES = [
  { id: 'simpoh_tree', region: 'MacRitchie Reservoir', rect: [5, 47, 43, 79], anchor: [36, 56] },
  { id: 'nyatoh_tree', region: 'Jurong Forest', rect: [85, 127, 145, 190], anchor: [123, 143] },
  { id: 'shale_rock', region: 'Kranji Farmlands', rect: [451, 98, 518, 145], anchor: [475, 122] },
  { id: 'quartzite_rock', region: 'Gardens by the Bay', rect: [318, 40, 390, 92], anchor: [370, 74] },
  { id: 'tiger_barb_spot', region: 'Pulau Ubin', rect: [165, 60, 193, 83], anchor: [178, 72],
    extraBank: { region: 'Kranji Farmlands', rect: [486, 95, 529, 120], anchor: [510, 105] } },
  { id: 'sand_whiting_spot', region: 'Sentosa Beach', rect: [2, 85, 93, 102], anchor: [64, 97] },
  ...DIG_SITES.filter((s) => s.supplemental),
  { id: 'ubin_grunter_run', region: 'Pulau Ubin', rect: [194, 76, 215, 92], anchor: [204, 84] },
  { id: 'changi_squid_run', region: 'Changi Coast', rect: [232, 4, 296, 96], anchor: [283, 69] },
];

function forEachTile([x0, y0, x1, y1], fn) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) fn(x, y);
}

function distance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function installTrainingSites(game) {
  const { world, npcs } = game;
  const { width, mapHeight, cliffEdges, baseBlocked } = world;
  const tile = (x, y) => world.idx(x, y);
  const walk = (i) => !baseBlocked[i];
  const origins = [world.spawnPoint, world.respawnPoint, ...world.stations,
    ...world.ferryLinks.flatMap(({ from, to }) => [from, to])].filter(Boolean);
  const starts = origins.flatMap(({ x, y }) => world.isBlocked(x, y)
    ? SIDES.map(([dx, dy]) => ({ x: x + dx, y: y + dy })).filter((p) => world.inBounds(p.x, p.y))
    : [{ x, y }]);
  const step = cliffEdges && ((from, to) => {
    const delta = to - from;
    const side = delta === 1 ? EDGE.E : delta === -1 ? EDGE.W : delta === width ? EDGE.S : EDGE.N;
    return !(cliffEdges[from] & side);
  });
  const reach = reachableFrom(width, mapHeight, starts, walk, step);
  const danger = spawnDanger(width, mapHeight, world.npcSpawns);
  const reserved = new Set([...origins, ...npcs.map((n) => ({ x: n.spawnX, y: n.spawnY }))]
    .map(({ x, y }) => tile(x, y)));
  const stand = (x, y, safe) => SIDES.filter(([dx, dy]) => {
    if (!world.inBounds(x + dx, y + dy)) return false;
    const i = tile(x + dx, y + dy);
    return reach[i] && walk(i) && (!safe || !danger[i]);
  }).length;
  const town = (x, y) => world.towns.some(([l, t, r, b]) => x >= l - 1 && x <= r + 1 && y >= t - 1 && y <= b + 1);
  // (Off the kampong home's plot too: it is still bare ground until it is bought
  // and built on, and a Kranji shale rock there took two of its farm patches.)
  const empty = (x, y) => x > 0 && x < width - 1 && y > 0 && y < mapHeight - 1 && !reserved.has(tile(x, y))
    && !world.objectAt(x, y) && !world.gatheringNodeAtOrigin(x, y) && !game.home?.isHome(x, y);
  const spaced = (x, y, skill) => {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const other = world.objectAt(x + dx, y + dy);
      if (!other) continue;
      if (Math.max(Math.abs(dx), Math.abs(dy)) <= 1 || (other.def.skill && other.def.skill !== skill)) return false;
    }
    return true;
  };
  const fits = (x, y, def, region) => {
    if (!empty(x, y) || town(x, y) || !spaced(x, y, def.skill)) return false;
    const zone = world.zoneAt(x, y), ground = world.terrainAt(x, y);
    if (zone?.name !== region || !gatheringFits(def, zone)) return false;
    if (def.type === 'fishing') return ground === TERRAIN.WATER && stand(x, y, false) >= 1;
    if (!(def.type === 'tree' ? SOIL : GROUND).includes(ground) || !reach[tile(x, y)] || stand(x, y, false) < 2) return false;
    return !def.blocking || (!cliffEdges?.[tile(x, y)] && keepsLane(x, y, width, walk));
  };

  // Fish that have lost every dry approach go to the nearest usable bank in
  // the same region. Keep their original object and its work bookmark.
  for (const obj of world.objects.filter((o) => o.def.type === 'fishing')) {
    if (world.terrainAt(obj.x, obj.y) === TERRAIN.WATER && stand(obj.x, obj.y, false)) continue;
    const zone = world.zoneAt(obj.x, obj.y);
    if (!zone) continue;
    let target = null, best = Infinity;
    forEachTile([zone.x0, zone.y0, zone.x1, zone.y1], (x, y) => {
      const at = { x, y }, d = distance(obj, at);
      if (d >= best || !empty(x, y) || world.zoneAt(x, y) !== zone || world.terrainAt(x, y) !== TERRAIN.WATER
        || !spaced(x, y, obj.def.skill) || !stand(x, y, false)) return;
      target = at;
      best = d;
    });
    if (target) world.moveGatheringNode(obj, target.x, target.y);
  }

  const placeAt = (id, { rect, region, anchor }, remaining) => {
    const [x0, y0, x1, y1] = rect;
    const a = world.authoredTile({ x: x0, y: y0 }), b = world.authoredTile({ x: x1, y: y1 });
    const [cx, cy] = anchor || [(x0 + x1) >> 1, (y0 + y1) >> 1];
    const centre = world.authoredTile({ x: cx, y: cy });
    const def = OBJECTS[id], places = [];
    forEachTile([a.x, a.y, b.x, b.y], (x, y) => {
      if (!fits(x, y, def, region)) return;
      const exposed = danger[tile(x, y)] || stand(x, y, true) < (def.type === 'fishing' ? 1 : 2);
      places.push({ x, y, score: distance(centre, { x, y }) + (exposed ? 16 : 0) });
    });
    places.sort((p, q) => p.score - q.score);
    for (const { x, y } of places) {
      if (!fits(x, y, def, region)) continue;
      world.addObject(id, x, y, { wasWalkable: def.blocking });
      if (!--remaining) break;
    }
    return remaining;
  };
  for (const site of SITES) {
    const remaining = placeAt(site.id, site, DIG_SITE_SIZE);
    if (remaining && site.extraBank) placeAt(site.id, site.extraBank, remaining);
  }
}
