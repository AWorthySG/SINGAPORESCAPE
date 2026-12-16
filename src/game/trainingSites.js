import { DIG_SITES, DIG_SITE_SIZE, POTTERY_DIG_IDS } from '../data/archaeology.js';
import { gatheringFits, keepsLane, reachableFrom, spawnDanger } from '../data/gatheringLayout.js';
import { OBJECTS } from '../data/objects.js';
import { TERRAIN } from '../data/world.js';
import { EDGE } from './relief.js';
import { HOME_W, HOME_H } from './home.js';
import { districtSceneryTiles } from '../render/districtscenery.js';
import { placementStep } from './bakedPlacements.js';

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
  ...DIG_SITES.filter((s) => s.supplemental && !POTTERY_DIG_IDS.has(s.id)),
  { id: 'ubin_grunter_run', region: 'Pulau Ubin', rect: [194, 76, 215, 92], anchor: [204, 84] },
  { id: 'changi_squid_run', region: 'Changi Coast', rect: [232, 4, 296, 96], anchor: [283, 69] },
];
const POTTERY_DIGS = DIG_SITES.filter((s) => POTTERY_DIG_IDS.has(s.id));
/** The training sites' node kinds (wildtrees.js keeps its trees two tiles off them, as these keep off other skills' nodes). */
export const TRAINING_SITE_IDS = new Set([...SITES, ...POTTERY_DIGS].map((site) => site.id));

function forEachTile([x0, y0, x1, y1], fn) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) fn(x, y);
}

function distance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

// The ground reachable from the spawn, stations and ferries, the ground in
// some monster's reach, and what is reachable avoiding it. (`kept`: the walls
// and spawns as this step found them, for lateFloodFills.)
function floodFills(world, kept = null) {
  const { width, mapHeight, cliffEdges } = world;
  const baseBlocked = kept ? kept.baseBlocked : world.baseBlocked, npcSpawns = kept ? kept.npcSpawns : world.npcSpawns;
  const blocked = (x, y) => (kept ? !world.inBounds(x, y) || baseBlocked[world.idx(x, y)] === 1 : world.isBlocked(x, y));
  const walk = (i) => !baseBlocked[i];
  const origins = [world.spawnPoint, world.respawnPoint, ...world.stations,
    ...world.ferryLinks.flatMap(({ from, to }) => [from, to])].filter(Boolean);
  const starts = origins.flatMap(({ x, y }) => blocked(x, y)
    ? SIDES.map(([dx, dy]) => ({ x: x + dx, y: y + dy })).filter((p) => world.inBounds(p.x, p.y))
    : [{ x, y }]);
  const step = cliffEdges && ((from, to) => {
    const delta = to - from;
    const side = delta === 1 ? EDGE.E : delta === -1 ? EDGE.W : delta === width ? EDGE.S : EDGE.N;
    return !(cliffEdges[from] & side);
  });
  const reach = reachableFrom(width, mapHeight, starts, walk, step);
  const danger = spawnDanger(width, mapHeight, npcSpawns);
  // Ground you can walk to from transport without coming into a monster's
  // reach. A new node stands outside that reach with a step of this ground
  // beside it, as every other permanent node does (gatheringLayout.js).
  const safeReach = reachableFrom(width, mapHeight, starts, (i) => walk(i) && !danger[i], step);
  return { origins, walk, reach, danger, safeReach };
}

/** Replayed from a prepared island, installTrainingSites makes no flood fills.
 *  The later spacing steps are replayed too; one that has to search anyway
 *  (bakedPlacements.js) gets them made, once, from the walls and spawns kept
 *  as they were when this step began, so it finds what a full search would. */
function lateFloodFills(world) {
  const kept = { baseBlocked: world.baseBlocked.slice(), npcSpawns: world.npcSpawns.map((s) => ({ ...s })) };
  return finalWorksiteApproaches(world, kept);
}

// New sites on the finished map share one search. A prepared island
// that can replay every placement never has to calculate these routes.
export function finalWorksiteApproaches(world, kept = null) {
  let fills = null;
  const get = () => (fills ||= floodFills(world, kept));
  return {
    get origins() { return get().origins; },
    get walk() { return get().walk; },
    get reach() { return get().reach; },
    get safeReach() { return get().safeReach; },
    get danger() { return get().danger; },
  };
}

export function installTrainingSites(game) {
  return installSites(game, SITES, placementStep(game.world, 'trainingSites'));
}

// Add the pottery digs to free, safely reachable ground after the seeded
// forest and all earlier sites. Never move an existing fish or patrol here.
export function installPotteryDigs(game, approaches = finalWorksiteApproaches(game.world)) {
  installSites(game, POTTERY_DIGS, placementStep(game.world, 'potteryDigs'), approaches);
}

function installSites(game, sites, plan, finalApproaches = null) {
  const { world, npcs } = game;
  const { width, mapHeight, cliffEdges } = world;
  const tile = (x, y) => world.idx(x, y);
  // A prepared island replays the moves and nodes below (bakedPlacements.js).
  // The steps that read this one's flood fills are replayed with it, so none is made.
  if (plan.replaying) {
    const fills = finalApproaches || lateFloodFills(world);
    if (!finalApproaches) {
      for (const [k, to] of plan.pick() || []) world.moveGatheringNode(world.objects[k], to % width, Math.floor(to / width));
    }
    for (let n = 0; n < sites.length; n++) {
      for (const [id, to] of plan.pick() || []) world.addObject(id, to % width, Math.floor(to / width), { wasWalkable: OBJECTS[id].blocking });
    }
    if (!finalApproaches) moveEncountersOff(game, null, null, plan);
    return fills;
  }
  const { origins, walk, reach, danger, safeReach } = finalApproaches || floodFills(world);
  const safeSide = (x, y) => SIDES.some(([dx, dy]) => world.inBounds(x + dx, y + dy) && safeReach[tile(x + dx, y + dy)]);
  // (The viewpoints' painted accents too: a node on one would hide it.)
  const reserved = new Set([...origins, ...npcs.map((n) => ({ x: n.spawnX, y: n.spawnY })), ...districtSceneryTiles(world)]
    .map(({ x, y }) => tile(x, y)));
  const stand = (x, y, safe) => SIDES.filter(([dx, dy]) => {
    if (!world.inBounds(x + dx, y + dy)) return false;
    const i = tile(x + dx, y + dy);
    return reach[i] && walk(i) && (!safe || !danger[i]);
  }).length;
  const town = (x, y) => world.towns.some(([l, t, r, b]) => x >= l - 1 && x <= r + 1 && y >= t - 1 && y <= b + 1);
  // The kampong home plot (home.js) is chosen before these sites and built on
  // only once bought, so it looks empty now: keep the plot and its yard (the
  // pens to the north, the hives to the south, the kite pole east) clear.
  const home = game.home?.origin;
  const yard = (x, y) => !!home && x >= home.x - 1 && x <= home.x + HOME_W + 1 && y >= home.y - 4 && y <= home.y + HOME_H + 3;
  const empty = (x, y) => x > 0 && x < width - 1 && y > 0 && y < mapHeight - 1 && !reserved.has(tile(x, y))
    && !world.objectAt(x, y) && !world.gatheringNodeAtOrigin(x, y) && !yard(x, y);
  // (Old woodland counts as trees: wildtrees.js turns most of it into real ones.)
  const skillOf = (o) => o.def.skill || (o.objId === 'forest_tree' ? 'woodcutting' : null);
  const spaced = (x, y, skill) => {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const other = world.objectAt(x + dx, y + dy);
      if (!other) continue;
      if (Math.max(Math.abs(dx), Math.abs(dy)) <= 1 || (skillOf(other) && skillOf(other) !== skill)) return false;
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
  if (!finalApproaches) plan.pick(() => {
    const moved = [];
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
      if (!target) continue;
      world.moveGatheringNode(obj, target.x, target.y);
      moved.push([world.objects.indexOf(obj), tile(target.x, target.y)]);
    }
    return moved;
  });

  const placeAt = (id, { rect, region, anchor }, remaining, safeOnly) => {
    const [x0, y0, x1, y1] = rect;
    const a = world.authoredTile({ x: x0, y: y0 }), b = world.authoredTile({ x: x1, y: y1 });
    const [cx, cy] = anchor || [(x0 + x1) >> 1, (y0 + y1) >> 1];
    const centre = world.authoredTile({ x: cx, y: cy });
    const def = OBJECTS[id], places = [];
    forEachTile([a.x, a.y, b.x, b.y], (x, y) => {
      if (!fits(x, y, def, region) || (safeOnly && (danger[tile(x, y)] || !safeSide(x, y)))) return;
      const exposed = danger[tile(x, y)] || stand(x, y, true) < (def.type === 'fishing' ? 1 : 2);
      places.push({ x, y, score: distance(centre, { x, y }) + (exposed ? 16 : 0) });
    });
    places.sort((p, q) => p.score - q.score);
    for (const { x, y } of places) {
      if (!fits(x, y, def, region)) continue;
      const node = world.addObject(id, x, y, { wasWalkable: def.blocking });
      placed.push([id, tile(x, y)]);
      if (!safeOnly) unsafe.push(node);
      if (!--remaining) break;
    }
    return remaining;
  };
  const unsafe = [];
  let placed;
  for (const site of sites) {
    // Safe ground first, in the site's own area and then its extra bank (out
    // of every monster's reach, with a step of safe ground beside it); only
    // then, short of that, the nearest ground a monster can reach.
    plan.pick(() => {
      placed = [];
      let remaining = DIG_SITE_SIZE;
      const areas = [site, site.extraBank].filter(Boolean);
      for (const safeOnly of finalApproaches ? [true] : [true, false]) {
        for (const area of areas) if (remaining) remaining = placeAt(site.id, area, remaining, safeOnly);
      }
      return placed;
    });
  }
  if (!finalApproaches) moveEncountersOff(game, unsafe, safeReach, plan);
  // Reuse the connected land and protected route IDs for the final spacing pass.
  return { reach, safeReach, danger };
}

/** Where a region had no safe ground left for a site, the monsters whose reach
 *  takes in its nodes, the ground beside them or the shortest walk from there
 *  to safe ground (`safe`, a byte a tile) move off, as gatheringLayout.js moves
 *  encounters off the other worksites. Each goes to the nearest ground in its
 *  region where every tile of its new reach was already within some other
 *  monster's reach, so no safe way anywhere else closes. Bosses stay put. */
function moveEncountersOff(game, nodes, safe, plan) {
  const { world } = game, w = world.width;
  // (Only on the Singapore map, where gatheringLayout.js guards the other worksites too.)
  plan.run(() => nodes.length && world.layout === 'singapore' ? searchEncountersOff(game, nodes, safe) : [],
    (moved) => {
      for (const [k, spawn, to] of moved || []) moveEncounter(world, spawn >= 0 && world.npcSpawns[spawn], game.npcs[k], to % w, Math.floor(to / w));
    });
}

function moveEncounter(world, spawn, n, x, y) {
  if (spawn) Object.assign(spawn, { x, y });
  n.x = n.tx = n.spawnX = x;
  n.y = n.ty = n.spawnY = y;
}

/** moveEncountersOff's search, moving each monster as it goes: [[roster, spawn, tile]]. */
function searchEncountersOff(game, nodes, safe) {
  const { world } = game, w = world.width, h = world.mapHeight;
  const keep = new Set();
  for (const n of nodes) {
    const from = new Map();
    const queue = [];
    for (const [dx, dy] of SIDES) {
      const x = n.x + dx, y = n.y + dy;
      if (world.inBounds(x, y) && !world.isBlocked(x, y)) { from.set(world.idx(x, y), -1); queue.push(world.idx(x, y)); }
    }
    let end = -1;
    for (let head = 0; head < queue.length && end < 0 && head < 20000; head++) {
      const i = queue[head];
      if (safe[i]) { end = i; break; }
      const x = i % w, y = (i - x) / w;
      for (const [dx, dy] of SIDES) {
        const j = world.idx(x + dx, y + dy);
        if (!world.inBounds(x + dx, y + dy) || from.has(j) || world.isBlocked(x + dx, y + dy) || !world.stepOk(x, y, x + dx, y + dy)) continue;
        from.set(j, i);
        queue.push(j);
      }
    }
    keep.add(world.idx(n.x, n.y));
    for (let i = end; i >= 0; i = from.get(i)) keep.add(i);
    if (end < 0) for (const [dx, dy] of SIDES) keep.add(world.idx(n.x + dx, n.y + dy));
  }
  const roster = new Map(game.npcs.map((n, k) => [n, k]));
  const hostile = game.npcs.filter((n) => n.attackable && n.def?.aggressive && n.spawnY < h);
  const reachOf = (n) => (n.wander || 0) + Math.max(n.def.aggroRange || 4, n.def.boss ? 8 : 0) + 1;
  const square = (x, y, r, fn) => {
    for (let ty = Math.max(0, y - r); ty <= Math.min(h - 1, y + r); ty++) {
      for (let tx = Math.max(0, x - r); tx <= Math.min(w - 1, x + r); tx++) if (fn(ty * w + tx) === false) return false;
    }
    return true;
  };
  const count = new Uint16Array(w * h);
  for (const n of hostile) square(n.spawnX, n.spawnY, reachOf(n), (i) => { count[i]++; });
  const taken = new Set(game.npcs.map((n) => world.idx(n.spawnX, n.spawnY)));
  const moves = [];
  for (const n of hostile) {
    const r = reachOf(n);
    if (n.def.boss || n.def.fixed || square(n.spawnX, n.spawnY, r, (i) => !keep.has(i))) continue;
    square(n.spawnX, n.spawnY, r, (i) => { count[i]--; });
    const zone = world.zoneAt(n.spawnX, n.spawnY);
    let to = null;
    for (let d = 1; d <= 40 && !to; d++) {
      for (let dy = -d; dy <= d && !to; dy++) for (let dx = -d; dx <= d && !to; dx++) {
        const x = n.spawnX + dx, y = n.spawnY + dy, i = world.idx(x, y);
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== d || x < 1 || y < 1 || x >= w - 1 || y >= h - 1) continue;
        if (world.zoneAt(x, y) !== zone || world.isBlocked(x, y) || world.terrainAt(x, y) === TERRAIN.WATER
          || world.objectAt(x, y) || taken.has(i)) continue;
        if (square(x, y, r, (j) => count[j] > 0 && !keep.has(j))) to = { x, y };
      }
    }
    if (!to) {
      square(n.spawnX, n.spawnY, r, (i) => { count[i]++; });
      continue;
    }
    const spawn = world.npcSpawns.findIndex((sp) => sp.npcId === n.npcId && sp.x === n.spawnX && sp.y === n.spawnY);
    taken.delete(world.idx(n.spawnX, n.spawnY));
    taken.add(world.idx(to.x, to.y));
    moves.push([roster.get(n), spawn, world.idx(to.x, to.y)]);
    moveEncounter(world, spawn >= 0 && world.npcSpawns[spawn], n, to.x, to.y);
    square(to.x, to.y, r, (i) => { count[i]++; });
  }
  return moves;
}
