import { BASE_RECLAIM_SITES, COMMUNITY_RECLAIM_SITES, ESTATE_RECLAIM_SITES } from '../data/freeganism.js';
import { gatheringFits } from '../data/gatheringLayout.js';
import { OBJECTS } from '../data/objects.js';
import { TERRAIN } from '../data/world.js';
import { districtSceneryTiles } from '../render/districtscenery.js';
import { placementStep } from './bakedPlacements.js';
import { HOME_H, HOME_W } from './home.js';

const SIDES = [[0, 1], [1, 0], [-1, 0], [0, -1]];
const distance = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

// Use the same flood fills as the other training sites. These shared racks
// never block a tile, so a placement cannot break access to an earlier site.
export function installReclaimSites(game, approaches) {
  return placeRacks(game, approaches, BASE_RECLAIM_SITES, [], 'reclaimSites');
}

export function installAdditionalReclaimSites(game, approaches) {
  return placeRacks(game, approaches, COMMUNITY_RECLAIM_SITES, game.reclaimSites, 'additionalReclaimSites');
}

// A separate final pass preserves the original rack, dig and reef tiles.
export function installEstateReclaimSites(game, approaches) {
  return placeRacks(game, approaches, ESTATE_RECLAIM_SITES, game.reclaimSites, 'estateReclaimSites');
}

function placeRacks({ world, foodCounters, npcs, home }, approaches, sites, placed, stepName) {
  // A prepared island already knows each rack's tile (bakedPlacements.js).
  const additional = sites !== BASE_RECLAIM_SITES;
  const step = placementStep(world, stepName);
  let reserved;
  for (const site of sites) {
    const existing = additional ? placed.filter(o => o.objId === site.objId).length : 0;
    for (const [ax, ay, stationId] of site.sites.slice(existing)) {
      const best = step.pick(() => {
        const station = stationId && world.station(stationId);
        return findRack(site, station || world.authoredTile({ x: ax, y: ay }));
      });
      if (best) placed.push(world.addObject(site.objId, best.x, best.y, { wasWalkable: true }));
    }
  }
  return placed;

  function findRack(site, anchor, deck = false, wider = false) {
    const { safeReach, reach, danger } = approaches;
    reserved ||= new Set([
      world.spawnPoint, world.respawnPoint, ...world.stations, ...districtSceneryTiles(world),
      ...world.ferryLinks.flatMap(({ from, to }) => [from, to]),
      ...npcs.map((n) => ({ x: n.spawnX, y: n.spawnY })),
      // A roomy resident (data/townResidents.js) keeps the tiles round its post clear.
      ...npcs.filter((n) => n.def?.roomy).flatMap((n) => [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => ({ x: n.spawnX + dx, y: n.spawnY + dy })))),
    ].filter(Boolean).map(({ x, y }) => world.idx(x, y)));
    const zone = world.zoneAt(anchor.x, anchor.y);
    const estate = sites === ESTATE_RECLAIM_SITES && zone?.mrt;
    // Community trays are distinct from shops and follow each branch if it
    // has moved to make room for another facility on the street.
    const counter = site.variant === 'tray' && foodCounters
      .filter((o) => world.zoneAt(o.x, o.y) === zone)
      .sort((a, b) => distance(a, anchor) - distance(b, anchor))[0];
    const centre = counter || anchor;
    let best = null, cost = Infinity;
    const radius = wider ? 48 : zone?.name === 'Southern Islands' ? 10 : 22;
    for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
      const x = centre.x + dx, y = centre.y + dy, i = world.idx(x, y);
      if (!world.inBounds(x, y) || !reach[i] || danger[i] || reserved.has(i)) continue;
      const here = world.zoneAt(x, y);
      if (!wider && here !== zone) continue;
      if (world.isBlocked(x, y) || world.objectAt(x, y) || world.boardwalkAt(x, y) || world.gatheringNodeAtOrigin(x, y)) continue;
      const t = world.terrainAt(x, y);
      if (t === TERRAIN.PATH || t === TERRAIN.WATER || (t === TERRAIN.WOOD && !deck)) continue;
      if (additional) {
        if (!here || !safeReach[i] || !gatheringFits(OBJECTS[site.objId], here)) continue;
        const plot = home?.origin;
        if (plot && x >= plot.x - 8 && x <= plot.x + HOME_W + 8 && y >= plot.y - 8 && y <= plot.y + HOME_H + 8) continue;
        if (world.heritageTowns?.some(a => x >= a.x0 && x <= a.x1 && y >= a.y0 && y <= a.y1)) continue;
        // The estate pass runs last, so it keeps the two tiles of room that
        // workshops and training sites placed before it are promised.
        const room = sites === ESTATE_RECLAIM_SITES ? 2 : 1;
        if (world.objectsIn(x - room, y - room, x + room, y + room).some(o => o.objId === 'shrine' || o.def.skill)) continue;
        // Keep the A-Worthy Monument's two-tile court open for visitors.
        if (world.objectsIn(x - 2, y - 2, x + 2, y + 2).some(o => o.objId === 'shrine')) continue;
      }
      const tile = { x, y };
      // Keep the entrance, crossing and the tall station roof clear.
      if (estate && Math.abs(x - anchor.x) <= 2 && y >= anchor.y - 3 && y <= anchor.y + 2) continue;
      if (placed.some((o) => distance(o, tile) < 3) || foodCounters.some((o) => distance(o, tile) < 2)) continue;
      // Prefer open paved tiles close to the anchor and a safe walk from
      // transport. Preserve elbow room among unrelated gathering nodes.
      let score = Math.abs(dx) + Math.abs(dy) + (safeReach[i] ? 0 : 100) + (t === TERRAIN.STONE ? 0 : 2);
      // Keep the landmark frontages on both sides of each station free
      // when there's an equally accessible tile beside the approach.
      if (estate && y >= anchor.y - 3 && y <= anchor.y) score += 8;
      if (score >= cost) continue;
      let sides = 0, neighbours = 0;
      for (const [u, v] of SIDES) {
        const a = x + u, b = y + v;
        if (world.objectAt(a, b) || reserved.has(world.idx(a, b))) { neighbours++; continue; }
        if (!world.isBlocked(a, b) && !danger[world.idx(a, b)] && world.stepOk(a, b, x, y)
          && (!additional || safeReach[world.idx(a, b)])) sides++;
      }
      if (!sides) continue;
      score += neighbours * 5 + (sides < 2 ? 8 : 0);
      if (score < cost) { best = tile; cost = score; }
    }
    // A salvage wharf with no open ground ashore (Semakau's is all monster
    // ground on the Singapore map) stands on the dock's decking instead.
    if (!best && !deck && site.variant === 'salvage') return findRack(site, anchor, true, wider);
    // A newly added sharing point may need to use the next street when
    // the original plaza is full. Keep earlier stalls and all saves intact.
    if (!best && additional && !wider) return findRack(site, anchor, false, true);
    return best;
  }
}
