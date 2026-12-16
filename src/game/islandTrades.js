import { awardFieldFind } from './fieldwork.js';
import { rollSharingOffer } from './sharing.js';
import { ESSENCE_DEPOSITS } from '../data/enchanting.js';
import { ORIGINAL_FORAGE_PATCHES, SUPPLEMENTAL_FORAGE_PATCHES, MULBERRY_GROVE, CLAY_DEPOSITS, GLAZE_MINERALS, HARVEST_PATCHES, TRADE_WORKSHOPS,
  REGIONAL_WORKSITES, REGIONAL_FORAGE_PATCHES, BASE_GARDENS } from '../data/islandTrades.js';
import { LANTERN_PATCHES } from '../data/lanternMarket.js';
import { MONSOON_PATCHES } from '../data/monsoonTrades.js';
import { districtSceneryTiles } from '../render/districtscenery.js';
import { HUNTER_SITES } from '../data/trades.js';
import { getItem } from '../data/items.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { gatheringFits, gatheringSource, keepsLane, reachableFrom, spawnDanger } from '../data/gatheringLayout.js';
import { OBJECTS } from '../data/objects.js';
import { TERRAIN } from '../data/world.js';
import { rollNodeJackpot, tallyWhole } from './jackpot.js';
import { placementStep } from './bakedPlacements.js';

const approaches = [[0, 1], [1, 0], [0, -1], [-1, 0]];

function placeIslandSites(world, groups, phase = 'islandTrades') {
  const { width, mapHeight } = world;
  const geographic = world.layout === 'singapore';
  const supplemental = phase !== 'islandTrades';
  // A prepared island already knows each site's tile (bakedPlacements.js),
  // so the maps the search reads are made only when it runs.
  const step = placementStep(world, phase);
  let gate, danger, canWalk, reach, occupied;
  const prepare = () => {
    gate = world.objects.find((o) => o.objId === 'wave_gate');
    danger = spawnDanger(width, mapHeight, world.npcSpawns);
    // Some older districts can only be reached by crossing combat ground.
    // Require a physical route there and a protected tile at each end of
    // the final step. Other placements retain their fully protected routes.
    const crossCountry = !geographic && phase === 'harvestExpansion';
    canWalk = (i) => !world.baseBlocked[i] && (crossCountry || !danger[i]);
    const origins = [world.spawnPoint, ...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
    reach = reachableFrom(width, mapHeight, origins, canWalk);
    if (crossCountry) for (let i = 0; i < reach.length; i++) if (danger[i]) reach[i] = 0;
    occupied = new Set(world.npcSpawns.map(({ x, y }) => world.idx(x, y)));
    if (supplemental) for (const o of world.objects) {
      const origin = o.gatheringOrigin || o.miningOrigin;
      if (origin) occupied.add(world.idx(origin.x, origin.y));
    }
  };
  if (!step.replaying) prepare();
  const site = (id, sx, sy, spaced = supplemental) => {
    const at = step.pick(() => findSpot(id, sx, sy, spaced));
    return at === null ? undefined : world.addObject(id, at % width, Math.floor(at / width), { wasWalkable: true });
  };
  const findSpot = (id, sx, sy, spaced, forest = false) => {
    const at = world.authoredTile({ x: sx, y: sy });
    const zone = world.zoneAt(at.x, at.y);
    const def = OBJECTS[id], room = forest ? 1 : def.type === 'rock' || spaced ? 2 : 1;
    const publicSite = def.type === 'islandworkshop' || def.type === 'garden';
    const checkReach = geographic || phase === 'harvestExpansion' || id === 'essence_crystal' || publicSite;
    // The old map has fewer free spots around a town. Follow the edge of
    // each ring out to the district boundary without changing older sites.
    const radius = phase === 'harvestExpansion' && zone && !geographic
      ? Math.max(at.x - zone.x0, zone.x1 - at.x, at.y - zone.y0, zone.y1 - at.y) : 20;
    for (let ring = 0; ring <= radius; ring++) {
      for (let dy = -ring; dy <= ring; dy++) for (let dx = -ring; dx <= ring; dx += Math.abs(dy) === ring ? 1 : 2 * ring) {
        const x = at.x + dx, y = at.y + dy;
        // Use the translated gate and the actual candidate, including nudges.
        if (publicSite && gate && Math.max(Math.abs(x - gate.x), Math.abs(y - gate.y)) < 5) continue;
        if (publicSite && x === world.spawnPoint.x && y === world.spawnPoint.y) continue;
        if (!world.inBounds(x, y) || world.zoneAt(x, y) !== zone || world.isBlocked(x, y) || world.objectAt(x, y)) continue;
        // Retired nodes can still be the destination of a saved auto route.
        if (phase === 'harvestExpansion' && world.gatheringNodeAtOrigin(x, y)) continue;
        const i = world.idx(x, y);
        if (occupied.has(i) || (checkReach && danger[i]) || (checkReach && !gatheringFits(def, zone))) continue;
        const terrain = world.terrainAt(x, y);
        if ((spaced || def.blocking) && (terrain === TERRAIN.PATH || terrain === TERRAIN.WOOD || terrain === TERRAIN.WATER)) continue;
        if (def.blocking && checkReach && !keepsLane(x, y, width, canWalk)) continue;
        // Leave enough room to see and click neighbouring work sites.
        if (spaced && world.objectsIn(x - 2, y - 2, x + 2, y + 2).some((o) =>
          (o.def.skill || gatheringSource(o.def)) && !(forest && o.wild && o.def.type === 'tree'))) continue;
        const standing = approaches.filter(([dx, dy]) => {
          const nx = x + dx, ny = y + dy;
          return !world.isBlocked(nx, ny) && (!checkReach || reach[world.idx(nx, ny)])
            && (!spaced || (!world.objectAt(nx, ny) && world.stepOk(nx, ny, x, y)));
        });
        if (standing.length < room) continue;
        return i;
      }
    }
    // On the old island, Mandai's extra trees can fill every wide clearing.
    // Keep the trees and the protected approach, allowing a forest edge.
    if (!forest && phase === 'harvestExpansion' && !geographic) return findSpot(id, sx, sy, spaced, true);
    return null;
  };
  for (const { objId, sites, id, name } of groups) {
    const nodes = sites.map(([x, y]) => site(objId, x, y)).filter(Boolean);
    if (!id || !nodes.length) continue;
    const [first] = nodes, xs = nodes.map((o) => o.x), ys = nodes.map((o) => o.y);
    world.groves.push({ id, name, objId, kind: OBJECTS[objId].type === 'rock' ? 'quarry' : 'grove', count: nodes.length,
      region: world.zoneAt(first.x, first.y)?.name, cx: first.x, cy: first.y,
      x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) });
  }
  if (supplemental) return;

  for (const { objId, x, y } of Object.values(TRADE_WORKSHOPS)) site(objId, x, y, true);

  const placed = new Map();
  for (const { id, name, stop, sites } of ESSENCE_DEPOSITS) {
    const nodes = sites.map(([x, y]) => site('essence_crystal', x, y, true)).filter(Boolean);
    if (!nodes.length) continue;
    placed.set(stop, nodes);
    const xs = nodes.map((o) => o.x), ys = nodes.map((o) => o.y);
    world.groves.push({ id, name, kind: 'quarry', objId: 'essence_crystal', region: world.zoneAt(xs[0], ys[0])?.name,
      cx: xs[0], cy: ys[0], count: nodes.length,
      x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) });
  }

  // An older save can still finish a mining task started at either circle.
  for (const table of world.objects.filter((o) => o.objId === 'enchanting_table')) {
    const starter = world.zoneAt(table.x, table.y)?.name === 'Kampong Glam';
    const nodes = placed.get(starter ? 'macritchie' : 'kranji');
    if (!nodes) continue;
    world.rememberGatheringOrigin(nodes[0], { x: table.x - 2, y: table.y });
    world.rememberGatheringOrigin(nodes.at(-1), { x: table.x + 2, y: table.y });
  }
}

// The same placed objects serve the map, direct interactions and the skill guide.
export function placeIslandTrades(world) {
  placeIslandSites(world, [...ORIGINAL_FORAGE_PATCHES, ...CLAY_DEPOSITS, MULBERRY_GROVE]);
}

// Install new sites after historical scenery and resource placement.
export function placeSupplementalIslandTrades(world) {
  placeIslandSites(world, [...SUPPLEMENTAL_FORAGE_PATCHES, ...HUNTER_SITES, ...REGIONAL_FORAGE_PATCHES, ...REGIONAL_WORKSITES,
    ...BASE_GARDENS], 'supplementalIslandTrades');
}

export function placeHarvestExpansion(world) {
  placeIslandSites(world, [...HARVEST_PATCHES, ...GLAZE_MINERALS], 'harvestExpansion');
}

// Final, non-blocking placements keep saved gathering routes and monster
// homes intact. The published island records the search once for all players.
export function installMonsoonTrades({ world, npcs, reclaimSites }) {
  const step = placementStep(world, 'monsoonTrades');
  const { width, mapHeight } = world;
  let danger, reserved, safe, reachable;
  if (!step.replaying) {
    danger = spawnDanger(width, mapHeight, world.npcSpawns);
    const origins = [world.spawnPoint, ...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
    const canStep = world.cliffEdges && ((i, j) =>
      world.stepOk(i % width, Math.floor(i / width), j % width, Math.floor(j / width)));
    safe = reachableFrom(width, mapHeight, origins, i => !world.baseBlocked[i] && !danger[i], canStep);
    reachable = reachableFrom(width, mapHeight, origins, i => !world.baseBlocked[i], canStep);
    reserved = new Set([...origins, ...districtSceneryTiles(world)].map(({ x, y }) => world.idx(x, y)));
    for (const npc of npcs) {
      reserved.add(world.idx(npc.spawnX, npc.spawnY));
      // A roomy resident (data/townResidents.js) keeps the tiles round its
      // post free to walk up to.
      if (!npc.def?.roomy) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) reserved.add(world.idx(npc.spawnX + dx, npc.spawnY + dy));
    }
    for (const t of world.heritageTowns || []) {
      for (let y = t.y0; y <= t.y1; y++) for (let x = t.x0; x <= t.x1; x++) reserved.add(world.idx(x, y));
    }
    // A town's A-Worthy Monument keeps a clear approach on each side
    // (townDistricts.js installTownMonuments), so no bed goes beside a shrine.
    for (const o of world.objects) {
      if (o.objId !== 'shrine') continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (world.inBounds(o.x + dx, o.y + dy)) reserved.add(world.idx(o.x + dx, o.y + dy));
      }
    }
  }
  function findSite(def, sx, sy) {
    const anchor = world.authoredTile({ x: sx, y: sy });
    const zone = world.zoneAt(anchor.x, anchor.y);
    let edge = null;
    // Prefer a protected walk in the authored district. On crowded older
    // maps, a forest edge or the adjacent district can be the nearest option.
    for (let r = 0; r <= 96; r++) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx += Math.abs(dy) === r ? 1 : 2 * r) {
        const x = anchor.x + dx, y = anchor.y + dy, i = world.idx(x, y);
        if (!world.inBounds(x, y) || !reachable[i] || danger[i] || reserved.has(i)) continue;
        if (world.isBlocked(x, y) || world.objectAt(x, y) || world.boardwalkAt(x, y) || world.gatheringNodeAtOrigin(x, y)) continue;
        const t = world.terrainAt(x, y), here = world.zoneAt(x, y);
        if (!here || !gatheringFits(def, here) || t === TERRAIN.PATH || t === TERRAIN.WOOD || t === TERRAIN.WATER) continue;
        const neighbours = world.objectsIn(x - 2, y - 2, x + 2, y + 2);
        if (neighbours.some(o => !o.wild && (o.def.skill || gatheringSource(o.def)))) continue;
        const sides = approaches.filter(([a, b]) => {
          const j = world.idx(x + a, y + b);
          return reachable[j] && !danger[j] && !reserved.has(j) && !world.objectAt(x + a, y + b)
            && world.stepOk(x, y, x + a, y + b);
        });
        if (sides.length < 2) continue;
        const score = r + (here === zone ? 0 : 30) + (safe[i] ? 0 : 24) + (neighbours.some(o => o.wild) ? 12 : 0);
        if (!edge || score < edge.score) edge = { score, i };
      }
      if (edge && r >= edge.score) break;
    }
    return edge?.i ?? null;
  }
  // The first garden search stays within 20 tiles and can miss a whole
  // crop on crowded maps. Fill only the missing beds with the wider search
  // here, keeping every existing gathering address and recorded route.
  const beds = step.pick(() => {
    const counts = {};
    for (const o of world.objects) if (o.def.type === 'garden') counts[o.objId] = (counts[o.objId] || 0) + 1;
    return counts;
  });
  for (const { objId, skill, sites } of [...BASE_GARDENS, ...MONSOON_PATCHES, ...LANTERN_PATCHES]) for (const [x, y] of sites.slice(beds?.[objId] || 0)) {
    const i = step.pick(() => findSite(OBJECTS[objId], x, y));
    if (i === null) continue;
    const obj = world.addObject(objId, i % width, Math.floor(i / width), { wasWalkable: true });
    if (skill === 'freeganism') reclaimSites.push(obj);
  }
}

export function resolveForage(game, { obj }) {
  const { def } = obj;
  const garden = def.type === 'garden';
  const reclaim = def.type === 'reclaim';
  if (game.world.objectAt(obj.x, obj.y) !== obj) return false;
  if (obj.depleted) {
    game.msg(reclaim ? 'There’s nothing left here yet. More items will arrive soon.' : garden ? 'The crops are growing back.' : 'This patch is growing back.');
    return false;
  }
  const level = game.skills.level(def.skill);
  if (level < def.level) {
    game.msg(`You need ${SKILL_BY_ID[def.skill].name} level ${def.level} to ${reclaim ? 'reclaim' : garden ? 'harvest' : 'pick'} here.`);
    return false;
  }
  const left = obj.picksLeft ?? def.picks;
  const want = left > 1 && rollNodeJackpot(0, level, def.level) ? left : 1;
  const n = Math.min(want, game.inventory.canAdd(def.gives, want), game.inventory.canAdd(def.fibre, want));
  if (n <= 0) return false;
  const offer = reclaim && def.offers && rollSharingOffer(def.offers);
  const held = game.inventory.hold();
  try {
    game.inventory.add(def.gives, n);
    game.inventory.add(def.fibre, n);
    awardFieldFind(game, def.gives);
    awardFieldFind(game, def.fibre);
    if (offer) {
      game.inventory.add(offer);
      tallyWhole(offer, 1); // A neighbour’s one-off donation cannot be doubled.
    }
  } finally { if (held) game.inventory.release(); }
  game.skills.addXp(def.skill, def.xp * n, 'resource');
  const verb = reclaim ? 'reclaim' : garden ? 'harvest' : 'gather';
  const main = getItem(def.gives).name.toLowerCase(), fibre = getItem(def.fibre).name.toLowerCase();
  const haul = { kind: 'gather', gains: [[main, n], [fibre, n]] };
  const name = offer && getItem(offer).name;
  const extra = name ? ` A neighbour also shared 1 × ${name}.` : '';
  if (name) haul.gains.push([name.toLowerCase(), 1]);
  if (n > 1) {
    tallyWhole(def.gives, n - 1);
    tallyWhole(def.fibre, n - 1);
    const bonus = reclaim ? 'Whole lot! ' : 'Whole patch! ';
    game.msg(`${n === left ? bonus : ''}You ${verb} ${n} × ${main} and ${n} × ${fibre}.${extra}`, 'level', haul);
  } else game.msg(`You ${verb} ${main} and ${fibre}.${extra}`, 'game', haul);
  game.bus.emit('sfx', garden ? 'gather:farming' : 'gather:forage');
  obj.picksLeft = left - n;
  if (obj.picksLeft > 0) return true;
  delete obj.picksLeft;
  obj.depleted = true;
  obj.respawnTimer = def.respawn;
  return false;
}

// Surveyed tiles on MacRitchie's east bank, clear of the fishing approaches.
const RIVER_CLAY_BANKS = [[35, 60], [35, 47], [35, 45]];
const LEGACY_CLAY_ORIGINS = [[62, 65], [64, 66], [65, 63]];
// Where the Singapore layout first put them, which saves from then still name
// (the search's first tile has drifted since: the second now starts at 505,337).
const SINGAPORE_CLAY_ORIGINS = [[503, 336], [506, 336], [507, 334]];

/** Move the town deposits once the wild trees and town boundaries are set. */
export function moveRiverClayToBank(world) {
  const deposits = world.objects.filter((o) => o.objId === 'river_clay_bank');
  const occupied = new Set(world.npcSpawns.map(({ x, y }) => world.idx(x, y)));
  const dry = (i) => !world.baseBlocked[i] && world.terrain[i] !== TERRAIN.WATER;
  deposits.forEach((deposit, i) => {
    const authored = RIVER_CLAY_BANKS[i];
    if (!authored) return;
    const { x, y } = world.authoredTile({ x: authored[0], y: authored[1] });
    const tile = world.idx(x, y), terrain = world.terrainAt(x, y);
    if (!dry(tile) || terrain === TERRAIN.PATH || terrain === TERRAIN.WOOD || occupied.has(tile)
      || world.objectAt(x, y) || world.zoneAt(x, y)?.name !== 'MacRitchie Reservoir') return;
    if (world.towns.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1)) return;
    const shore = approaches.map(([dx, dy]) => ({ x: x + dx, y: y + dy }));
    const water = shore.some((p) => world.terrainAt(p.x, p.y) === TERRAIN.WATER);
    const standing = shore.filter((p) => dry(world.idx(p.x, p.y)) && world.stepOk(x, y, p.x, p.y));
    if (!water || standing.length < 2 || !keepsLane(x, y, world.width, dry)) return;

    world.moveGatheringNode(deposit, x, y);
    // A legacy save maps the actual former tile, which can differ from the
    // Singapore layout's former placement of the same deposit.
    if (world.layout === 'singapore') {
      const [oldX, oldY] = LEGACY_CLAY_ORIGINS[i];
      world.rememberGatheringOrigin(deposit, world.authoredTile({ x: oldX, y: oldY }));
      const [sx, sy] = SINGAPORE_CLAY_ORIGINS[i];
      if (!world.objectAt(sx, sy)) world.rememberGatheringOrigin(deposit, { x: sx, y: sy });
    }
  });
}
