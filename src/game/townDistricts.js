import { gatheringSource, spawnDanger } from '../data/gatheringLayout.js';
import { getObject } from '../data/objects.js';
import { TOWN_DISTRICTS } from '../data/townDistricts.js';
import { KAMPONG_WORKSHOPS } from '../data/kampongWorkshops.js';
import { TERRAIN } from '../data/world.js';
import { YARD } from './construction.js';
import { CIRCLE } from './enchanting.js';
import { placementStep } from './bakedPlacements.js';

const KAMPONG = TOWN_DISTRICTS.kampong_glam.region;
const MONUMENT_COURT_RADIUS = 2;
const MIN_OPEN_COURT_TILES = 22;
const STARTER_BENCHES = {
  furnace: [48, 58],
  anvil: [50, 59],
  crafting_table: [52, 59],
  apothecary_table: [60, 66],
  fletching_bench: [62, 66],
};

function moveKampongWorkshops(game, authored, npcTiles) {
  const world = game.world;
  const { stations, lumberYard, enchantCircle, tinkerBench } = KAMPONG_WORKSHOPS;
  const yard = game.lumberYards.find((site) => site.name === KAMPONG);
  const circle = game.enchanting.circles.find((site) => site.name === KAMPONG);
  const bench = game.tinkering.benches.find((site) => site.name === KAMPONG);
  if (!yard || !circle || !bench) return;

  const nextYard = authored(...lumberYard);
  const nextCircle = authored(...enchantCircle);
  const nextBench = authored(...tinkerBench);
  const moves = Object.entries(STARTER_BENCHES).map(([kind, origin]) =>
    [kind, authored(...origin), authored(...stations[kind])]);
  for (const [kind, dx] of YARD) {
    moves.push([kind, { x: yard.x + dx, y: yard.y + 1 }, { x: nextYard.x + dx, y: nextYard.y + 1 }]);
  }
  for (const [kind, dx, dy] of CIRCLE) {
    moves.push([kind, { x: circle.x + dx, y: circle.y + dy }, { x: nextCircle.x + dx, y: nextCircle.y + dy }]);
  }
  moves.push(['tinker_bench', bench, nextBench]);

  // Keep a whole workshop together if another authored feature uses its new pad.
  const destinations = new Set();
  const objects = [];
  for (const [kind, from, to] of moves) {
    const obj = world.objectAt(from.x, from.y);
    const tile = world.idx(to.x, to.y);
    if (obj?.objId !== kind || !world.inBounds(to.x, to.y) || world.isBlocked(to.x, to.y)
      || world.objectAt(to.x, to.y) || npcTiles.has(tile) || destinations.has(tile)) return;
    destinations.add(tile);
    objects.push(obj);
  }
  const essence = [0, 4].map((dx) => world.gatheringNodeAtOrigin(circle.x + dx, circle.y + 1));
  for (let i = 0; i < moves.length; i++) {
    const [, , { x, y }] = moves[i], obj = objects[i];
    world.moveGatheringNode(obj, x, y);
    obj.kampongWorkshop = true;
  }
  Object.assign(yard, nextYard);
  Object.assign(circle, nextCircle);
  Object.assign(bench, nextBench);

  // The ore lives at MacRitchie. Keep the old circle bookmarks pointing
  // there and forward later bookmarks beside the relocated table as well.
  essence.forEach((node, i) => {
    if (!node) return;
    world.rememberGatheringOrigin(node, { x: circle.x + i * 4, y: circle.y + 1 });
    world.rememberGatheringOrigin(node, authored(49 + i * 4, 50));
    if (world.layout === 'singapore') world.rememberGatheringOrigin(node, authored(65 + i * 4, 66));
  });
}

export function installTownDistricts(game) {
  const world = game.world;
  const authored = (x, y) => world.authoredTile({ x, y });
  const npcTiles = new Set(game.npcs.map((n) => world.idx(n.spawnX, n.spawnY)));

  for (const [id, district] of Object.entries(TOWN_DISTRICTS)) {
    const kampong = id === 'kampong_glam';
    const lanes = kampong ? [...district.lanes, ...KAMPONG_WORKSHOPS.lanes] : district.lanes;
    const props = kampong ? [...district.props, ...KAMPONG_WORKSHOPS.props] : district.props;
    for (const [left, top, right, bottom, floor] of lanes) {
      for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
        const at = authored(x, y), terrain = world.terrainAt(at.x, at.y);
        if (terrain === TERRAIN.WATER || terrain === TERRAIN.PATH || terrain === TERRAIN.WOOD) continue;
        if (world.objectAt(at.x, at.y)) continue;
        world.terrain[world.idx(at.x, at.y)] = TERRAIN[floor];
      }
    }

    if (kampong) {
      moveKampongWorkshops(game, authored, npcTiles);
      if (world.layout === 'legacy') {
        const south = Math.max(...lanes.map(([, , , bottom]) => bottom));
        world.zones = world.zones.map((zone) => zone.name === KAMPONG ? { ...zone, y1: south } : zone);
      }
    }

    for (const [objId, x, y, details] of props) {
      const at = authored(x, y), def = getObject(objId);
      const room = world.footprint({ ...at, def }).every(([tx, ty]) =>
        !world.isBlocked(tx, ty) && !world.objectAt(tx, ty) && !npcTiles.has(world.idx(tx, ty)));
      const extra = typeof details === 'string' ? { sign: details } : details;
      // A saved position on a new building's footprint resumes beside it.
      if (room) world.addObject(objId, at.x, at.y, { wasWalkable: true, ...extra });
    }

    // The starter towns already have zone-level protection. Keep the other
    // town rectangles used by world bosses and events current with their lanes.
    if (kampong || id === 'chinatown') continue;
    const [x0, y0, x1, y1] = district.square;
    const old = authored(x0, y0);
    const index = world.towns.findIndex(([left, top]) => left === old.x && top === old.y);
    const a = authored(Math.min(x0, ...district.lanes.map(([x]) => x)), Math.min(y0, ...district.lanes.map(([, y]) => y)));
    const b = authored(Math.max(x1, ...district.lanes.map(([, , x]) => x)), Math.max(y1, ...district.lanes.map(([, , , y]) => y)));
    const rect = [a.x, a.y, b.x, b.y];
    if (index === -1) world.towns.push(rect);
    else world.towns[index] = rect;
  }
}

const gap = (x, y, [left, top, right, bottom]) => Math.max(left - x, x - right, top - y, y - bottom);
const country = [TERRAIN.GRASS, TERRAIN.DARKGRASS, TERRAIN.SAND];
const townAnnexes = ({ annex, courtyards = [] }) => [annex, ...courtyards];
const authoredRect = (authored, [left, top, right, bottom]) => {
  const a = authored(left, top), b = authored(right, bottom);
  return [a.x, a.y, b.x, b.y];
};

function moveUbinObject(world, obj, at) {
  const old = { x: obj.x, y: obj.y };
  world.removeObject(obj);
  const moved = world.addObject(obj.objId, at.x, at.y, { ...obj, ...at, wasWalkable: true });
  for (const origin of [old, obj.miningOrigin, obj.gatheringOrigin]) {
    if (origin) world.rememberGatheringOrigin(moved, origin);
  }
}

// Leave the seeded island and its resources in place outside the town paths.
// Move obstructing trees and rocks to spaced pads at the woodlot and quarry.
function prepareUbinTown(game, authored, npcTiles) {
  const { world, npcs } = game;
  const ubin = TOWN_DISTRICTS.pulau_ubin;
  const room = ({ x, y }) => !world.isBlocked(x, y) && !world.objectAt(x, y) && !npcTiles.has(world.idx(x, y));
  for (const [id, x, y, tx, ty] of ubin.stationMoves) {
    const from = authored(x, y), to = authored(tx, ty), obj = world.objectAt(from.x, from.y);
    if (obj?.objId === id && room(to)) moveUbinObject(world, obj, to);
  }
  for (const [id, x, y, tx, ty] of ubin.residentMoves) {
    const from = authored(x, y), to = authored(tx, ty);
    const npc = npcs.find((n) => n.npcId === id && n.spawnX === from.x && n.spawnY === from.y);
    if (!npc || !room(to)) continue;
    const spawn = world.npcSpawns.find((s) => s.npcId === id && s.x === from.x && s.y === from.y);
    if (spawn) Object.assign(spawn, to);
    npc.x = npc.tx = npc.spawnX = to.x;
    npc.y = npc.ty = npc.spawnY = to.y;
    npcTiles.add(world.idx(to.x, to.y));
  }

  const paths = [ubin.square, ...ubin.lanes].map((rect) => authoredRect(authored, rect));
  // An upright tree immediately south of a bench can hide it while leaving
  // its tile reachable. Keep that foreground clear along the Boatbuilders’ Yard.
  const yard = [...ubin.annex.activities, ...ubin.annex.props.filter(([id]) => id === 'sign')];
  const fronts = yard.map(([, x, y]) => authoredRect(authored, [x - 1, y + 1, x + 1, y + 2]));
  const danger = spawnDanger(world.width, world.mapHeight, world.npcSpawns);
  const pads = Object.fromEntries(Object.entries(ubin.workSites).map(([type, rect]) => {
    const [l, t, r, b] = authoredRect(authored, rect);
    const tiles = [];
    for (let y = t; y <= b; y += 2) for (let x = l; x <= r; x += 2) {
      if (country.includes(world.terrainAt(x, y)) && !danger[world.idx(x, y)]) tiles.push({ x, y });
    }
    return [type, tiles];
  }));
  const sides = ({ x, y }) => [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]];
  const open = (at) => sides(at).filter(([x, y]) => !world.isBlocked(x, y)).length;
  // ...and leave any worked node beside the pad two sides to stand on.
  const spares = (at) => sides(at).every(([x, y]) => {
    const o = world.objectAt(x, y);
    return !o || !gatheringSource(o.def) || open(o) > 2;
  });
  // (Not into a grove or quarry either: each keeps to its one kind.)
  const grove = (at) => world.groves.some((g) => gap(at.x, at.y, [g.x0, g.y0, g.x1, g.y1]) <= 0);
  for (const obj of world.objectsIn(...authoredRect(authored, ubin.grounds))) {
    if (!obj.def.blocking || obj.objId === 'essence_crystal') continue;
    const onPath = paths.some((rect) => gap(obj.x, obj.y, rect) <= 0);
    const inFront = obj.def.type === 'tree' && fronts.some((rect) => gap(obj.x, obj.y, rect) <= 0);
    // A tree only leaves to hide no bench. Trees on the yard's lanes stay
    // where the generated woods (and resourceSpacing.js) put them: the
    // woodlot pads are far off, and spaced trees keep within three tiles of
    // their generated tile for the work bookmarks that point there.
    if (obj.def.type === 'tree' ? !inFront : !onPath) continue;
    const to = pads[obj.def.type]?.find((at) => room(at) && open(at) >= 3 && spares(at) && !grove(at));
    if (to) moveUbinObject(world, obj, to);
  }
}

// Keep the same encounters in the region, but leave the new public spaces
// outside their patrol and aggro range. Authored bosses and story spawns stay put.
function clearTownAnnexes(game, annexes, npcTiles) {
  const { world, npcs } = game;
  // A prepared island already knows which encounters move or calm down
  // (bakedPlacements.js): [[monster, spawn, tile or -1 to calm it]].
  const step = placementStep(world, 'townAnnexes');
  if (step.replaying) {
    for (const [roster, k, to] of step.pick() || []) {
      settleAnnexEncounter(world, npcs[roster], world.npcSpawns[k], to < 0 ? null : { x: to % world.width, y: Math.floor(to / world.width) }, npcTiles);
    }
    return;
  }
  const arrivals = [...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
  const originalDanger = world.layout === 'singapore' ? spawnDanger(world.width, world.mapHeight, world.npcSpawns) : null;
  const key = (id, x, y) => `${id}:${x}:${y}`;
  const spawns = new Map(world.npcSpawns.map((s, k) => [key(s.npcId, s.x, s.y), k]));
  const settled = [];
  for (const [roster, npc] of npcs.entries()) {
    const { def, wander, spawnX: x, spawnY: y } = npc;
    const k = spawns.get(key(npc.npcId, x, y)), spawn = world.npcSpawns[k];
    if (!spawn) continue;
    if (!def.attackable || def.boss || def.fixed) continue;
    const reach = wander + (def.aggressive ? (def.aggroRange || 4) + 1 : 0);
    if (!annexes.some((rect) => gap(x, y, rect) <= reach)) continue;
    const zone = world.zoneAt(x, y);
    const threatensWork = ({ x, y }) => originalDanger && def.aggressive
      && world.objectsIn(x - reach - 1, y - reach - 1, x + reach + 1, y + reach + 1)
        .some((o) => !o.wild && gatheringSource(o.def) && !originalDanger[world.idx(o.x, o.y)]);
    const clear = (at) => world.zoneAt(at.x, at.y) === zone
      && country.includes(world.terrainAt(at.x, at.y)) && !world.isBlocked(at.x, at.y)
      && !world.objectAt(at.x, at.y) && !npcTiles.has(world.idx(at.x, at.y))
      && annexes.every((rect) => gap(at.x, at.y, rect) > reach)
      && world.towns.every((rect) => gap(at.x, at.y, rect) > reach)
      && arrivals.every((stop) => Math.max(Math.abs(at.x - stop.x), Math.abs(at.y - stop.y)) > reach + 2)
      && !threatensWork(at);
    let destination;
    for (let r = 1; r <= 24 && !destination; r++) {
      for (let dy = -r; dy <= r && !destination; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const at = { x: x + dx, y: y + dy };
        if (!world.inBounds(at.x, at.y) || !clear(at)) continue;
        destination = at;
        break;
      }
    }
    // Near very dense hunting grounds, with nowhere to go, an aggressive one calms down.
    if (!destination && !def.aggressive) continue;
    settled.push([roster, k, destination ? world.idx(destination.x, destination.y) : -1]);
    settleAnnexEncounter(world, npc, spawn, destination, npcTiles);
  }
  step.pick(() => settled);
}

function settleAnnexEncounter(world, npc, spawn, destination, npcTiles) {
  if (!destination) {
    // The same calm that keeps gathering grounds safe, without sending a
    // pack into another worksite.
    npc.def = { ...npc.def, aggressive: false, aggroRange: 0 };
    spawn.opts = { ...spawn.opts, aggressive: false };
    npc._spawnOpts = spawn.opts;
    return;
  }
  npcTiles.add(world.idx(destination.x, destination.y));
  const { x: tx, y: ty } = destination;
  npc.x = npc.tx = npc.spawnX = tx;
  npc.y = npc.ty = npc.spawnY = ty;
  spawn.x = tx;
  spawn.y = ty;
}

export function installTownAnnexes(game) {
  const world = game.world;
  const authored = (x, y) => world.authoredTile({ x, y });
  const npcTiles = new Set(game.npcs.map((n) => world.idx(n.spawnX, n.spawnY)));
  prepareUbinTown(game, authored, npcTiles);
  const annexes = Object.values(TOWN_DISTRICTS).flatMap((district) =>
    (district.grounds ? [district.grounds] : townAnnexes(district).map(({ ground }) => ground))
      .map((rect) => authoredRect(authored, rect)));
  clearTownAnnexes(game, annexes, npcTiles);
  npcTiles.clear();
  for (const npc of game.npcs) npcTiles.add(world.idx(npc.spawnX, npc.spawnY));
  const place = ([objId, x, y, sign]) => {
    const at = authored(x, y), def = getObject(objId);
    const room = world.footprint({ ...at, def }).every(([tx, ty]) =>
      !world.isBlocked(tx, ty) && !world.objectAt(tx, ty) && !npcTiles.has(world.idx(tx, ty)));
    // A saved position on a new building's footprint resumes beside it.
    if (room) world.addObject(objId, at.x, at.y, { wasWalkable: true, ...(sign && { sign }) });
  };
  const paint = ([left, top, right, bottom, floor]) => {
    for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
      const at = authored(x, y), terrain = world.terrainAt(at.x, at.y);
      if (terrain === TERRAIN.WATER || terrain === TERRAIN.PATH || terrain === TERRAIN.WOOD) continue;
      if (world.objectAt(at.x, at.y)) continue;
      world.terrain[world.idx(at.x, at.y)] = TERRAIN[floor];
    }
  };

  for (const [id, district] of Object.entries(TOWN_DISTRICTS)) {
    const courtyards = townAnnexes(district);
    // Fill the gaps in Ubin's paths now that the old work sites are clear.
    if (id === 'pulau_ubin') district.lanes.forEach(paint);
    for (const annex of courtyards) {
      paint(annex.ground);
      annex.activities.forEach(place);
      annex.props.forEach(place);
    }

    // The starter towns already have zone-level protection. Keep the other
    // town rectangles used by world bosses and events current with their lanes.
    if (id === 'kampong_glam' || id === 'chinatown') continue;
    const [x0, y0] = district.square;
    const old = authored(Math.min(x0, ...district.lanes.map(([x]) => x)), Math.min(y0, ...district.lanes.map(([, y]) => y)));
    const index = world.towns.findIndex(([x, y]) => x === old.x && y === old.y);
    const paved = district.grounds ? [district.grounds] : courtyards.map(({ ground }) => ground);
    const bounds = paved.map((rect) => authoredRect(authored, rect));
    if (index !== -1) bounds.push(world.towns[index]);
    const expanded = [Math.min(...bounds.map(([x]) => x)), Math.min(...bounds.map(([, y]) => y)),
      Math.max(...bounds.map(([, , x]) => x)), Math.max(...bounds.map(([, , , y]) => y))];
    if (index === -1) world.towns.push(expanded);
    else world.towns[index] = expanded;
  }
}

export function installTownMonuments({ world, npcs }) {
  const authored = (x, y) => world.authoredTile({ x, y });
  const arrivals = [world.spawnPoint, world.respawnPoint, ...world.stations,
    ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
  const stationary = new Set([...arrivals.map(({ x, y }) => world.idx(x, y)),
    ...npcs.filter((npc) => !npc.wander).map(({ spawnX, spawnY }) => world.idx(spawnX, spawnY))]);
  const npcSpawns = new Set(npcs.map(({ spawnX, spawnY }) => world.idx(spawnX, spawnY)));
  const existing = new Map(world.objects.filter(({ objId }) => objId === 'shrine')
    .map((obj) => [world.zoneAt(obj.x, obj.y)?.name, obj]));
  const radius = MONUMENT_COURT_RADIUS;

  for (const district of Object.values(TOWN_DISTRICTS)) {
    const origin = authored(...district.monument);
    const previous = existing.get(district.region);
    const empty = (x, y) => {
      if (!world.inBounds(x, y) || stationary.has(world.idx(x, y))) return false;
      const obj = world.objectAt(x, y);
      if (previous && obj === previous) return true;
      return !obj && !world.isBlocked(x, y);
    };
    const clearance = ({ x, y }) => {
      if (!empty(x, y) || npcSpawns.has(world.idx(x, y)) || world.terrainAt(x, y) === TERRAIN.PATH) return -1;
      const height = world.heightAt(x, y);
      let space = 0;
      for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
        if (!dx && !dy) continue;
        if (empty(x + dx, y + dy) && world.heightAt(x + dx, y + dy) === height) space++;
        else if (Math.max(Math.abs(dx), Math.abs(dy)) === 1) return -1;
      }
      return space;
    };
    const preferred = clearance(origin);
    let site = preferred >= MIN_OPEN_COURT_TILES ? origin : null;
    if (!site) {
      // Keep the shrine in its district. If the preferred court is obstructed,
      // use the most open nearby tile after protecting all eight close approaches.
      let bestSpace = preferred;
      let nearest = preferred < 0 ? Infinity : 0;
      if (preferred >= 0) site = origin;
      for (const rect of [district.square, district.annex.ground]) {
        const [left, top, right, bottom] = authoredRect(authored, rect);
        for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
          const space = clearance({ x, y });
          const distance = Math.abs(x - origin.x) + Math.abs(y - origin.y);
          if (space < 0 || space < bestSpace || (space === bestSpace && distance >= nearest)) continue;
          site = { x, y };
          bestSpace = space;
          nearest = distance;
        }
      }
    }
    if (!site || (previous && previous.x === site.x && previous.y === site.y)) continue;
    if (previous) world.removeObject(previous);
    world.addObject('shrine', site.x, site.y, { wasWalkable: true });
  }
}
