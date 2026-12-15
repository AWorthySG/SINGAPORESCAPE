import { BASE_RECLAIM_SITES } from '../data/freeganism.js';
import { TERRAIN } from '../data/world.js';
import { districtSceneryTiles } from '../render/districtscenery.js';
import { placementStep } from './bakedPlacements.js';

const SIDES = [[0, 1], [1, 0], [-1, 0], [0, -1]];
const distance = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

// Use the same flood fills as the other training sites. These shared racks
// never block a tile, so a placement cannot break access to an earlier site.
export function installReclaimSites({ world, foodCounters, npcs }, approaches) {
  // A prepared island already knows each rack's tile (bakedPlacements.js).
  const step = placementStep(world, 'reclaimSites');
  const placed = [];
  let reserved;
  for (const site of BASE_RECLAIM_SITES) for (const [ax, ay] of site.sites) {
    const best = step.pick(() => findRack(site, ax, ay));
    if (best) placed.push(world.addObject(site.objId, best.x, best.y, { wasWalkable: true }));
  }
  return placed;

  function findRack(site, ax, ay, deck = false) {
    const { safeReach, reach, danger } = approaches;
    reserved ||= new Set([
      world.spawnPoint, world.respawnPoint, ...world.stations, ...districtSceneryTiles(world),
      ...world.ferryLinks.flatMap(({ from, to }) => [from, to]),
      ...npcs.map((n) => ({ x: n.spawnX, y: n.spawnY })),
      // A roomy resident (data/townResidents.js) keeps the tiles round its post clear.
      ...npcs.filter((n) => n.def?.roomy).flatMap((n) => [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => ({ x: n.spawnX + dx, y: n.spawnY + dy })))),
    ].filter(Boolean).map(({ x, y }) => world.idx(x, y)));
    const anchor = world.authoredTile({ x: ax, y: ay });
    const zone = world.zoneAt(anchor.x, anchor.y);
    // Community trays are distinct from shops and follow each branch if it
    // has moved to make room for another facility on the street.
    const counter = site.variant === 'tray' && foodCounters
      .filter((o) => world.zoneAt(o.x, o.y) === zone)
      .sort((a, b) => distance(a, anchor) - distance(b, anchor))[0];
    const centre = counter || anchor;
    let best = null, cost = Infinity;
    const radius = zone?.name === 'Southern Islands' ? 10 : 22;
    for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
      const x = centre.x + dx, y = centre.y + dy, i = world.idx(x, y);
      if (!world.inBounds(x, y) || world.zoneAt(x, y) !== zone || !reach[i] || danger[i] || reserved.has(i)) continue;
      if (world.isBlocked(x, y) || world.objectAt(x, y) || world.boardwalkAt(x, y) || world.gatheringNodeAtOrigin(x, y)) continue;
      const t = world.terrainAt(x, y);
      if (t === TERRAIN.PATH || t === TERRAIN.WATER || (t === TERRAIN.WOOD && !deck)) continue;
      const tile = { x, y };
      if (placed.some((o) => distance(o, tile) < 3) || foodCounters.some((o) => distance(o, tile) < 2)) continue;
      // Prefer open paved tiles close to the anchor and a safe walk from
      // transport. Preserve elbow room among unrelated gathering nodes.
      let score = Math.abs(dx) + Math.abs(dy) + (safeReach[i] ? 0 : 100) + (t === TERRAIN.STONE ? 0 : 2);
      if (score >= cost) continue;
      let sides = 0, neighbours = 0;
      for (const [u, v] of SIDES) {
        const a = x + u, b = y + v;
        if (world.objectAt(a, b) || reserved.has(world.idx(a, b))) { neighbours++; continue; }
        if (!world.isBlocked(a, b) && !danger[world.idx(a, b)] && world.stepOk(a, b, x, y)) sides++;
      }
      if (!sides) continue;
      score += neighbours * 5 + (sides < 2 ? 8 : 0);
      if (score < cost) { best = tile; cost = score; }
    }
    // A salvage wharf with no open ground ashore (Semakau's is all monster
    // ground on the Singapore map) stands on the dock's decking instead.
    if (!best && !deck && site.variant === 'salvage') return findRack(site, ax, ay, true);
    return best;
  }
}
