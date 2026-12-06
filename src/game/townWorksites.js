import { chebyshev } from '../core/utils.js';
import { gatheringSource, keepsLane, spawnDanger } from '../data/gatheringLayout.js';
import { TOWN_DISTRICTS } from '../data/townDistricts.js';
import { TERRAIN } from '../data/world.js';

const SIDES = [[0, 1], [-1, 0], [1, 0], [0, -1]];
const MOVABLE = new Set(['range', 'furnace', 'anvil', 'craft', 'fletch', 'herblore', 'restore', 'islandworkshop', 'farm', 'stall', 'forage']);
const SHORE_FURNITURE = new Set(['kopitiam_stool', 'kopitiam_table', 'hawker_stall_drinks', 'signboard']);
const STARTER_WORKSHOPS = [44, 64, 72, 76];
const STARTER_MOVES = [
  ['kopitiam_stool', 55, 69, 54, 66],
  ['kopitiam_stool', 62, 68, 59, 65],
  ['apothecary_table', 52, 71, 52, 68],
  ['fletching_bench', 55, 71, 55, 68],
];
const isWorksite = (o) => !o.wild && (gatheringSource(o.def) || (o.def.verb && o.def.skill));
const inRect = (x, y, [left, top, right, bottom]) => x >= left && x <= right && y >= top && y <= bottom;
const closeTo = (o, x, y, distance) => chebyshev(o.x, o.y, x, y) <= distance;

// Roofs and foreground scenery are drawn above their tiles and can hide an
// object that is entirely outside their walking footprint.
function behindScenery(o, x, y) {
  const { footprint, prop, type } = o.def;
  const dy = o.y - y;
  if (dy < 0) return false;
  if (footprint) {
    const [width, depth] = footprint;
    return x >= o.x - 1 && x <= o.x + width && dy <= depth + 2;
  }
  return (prop || type === 'tree') && dy <= 1 && Math.abs(o.x - x) <= 1;
}

function nearbyPad(o, fits) {
  for (let distance = 1; distance <= 5; distance++) {
    // Search south first so the station is more likely to stand in front of
    // the buildings, along the side of the street the player can see.
    for (let dy = distance; dy >= -distance; dy--) {
      const dx = distance - Math.abs(dy), y = o.y + dy;
      if (fits(o.x - dx, y)) return { x: o.x - dx, y };
      if (dx && fits(o.x + dx, y)) return { x: o.x + dx, y };
    }
  }
  return null;
}

/** Leave visible working space inside public towns after their scenery, NPC
 *  posts and resources have been placed. Fixed sites and shoreline tiles keep
 *  their addresses. Layouts with no suitable new pad keep their existing site. */
export function spaceTownWorksites(game) {
  const { world, npcs } = game;
  const authored = (x, y) => world.authoredTile({ x, y });
  const arrivals = [...world.stations, world.spawnPoint, world.respawnPoint,
    ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
  const reserved = new Set([...arrivals, ...npcs.map((n) => ({ x: n.spawnX, y: n.spawnY }))]
    .map(({ x, y }) => world.idx(x, y)));
  const danger = spawnDanger(world.width, world.mapHeight, world.npcSpawns);
  const walk = (i) => !world.baseBlocked[i] && !danger[i];
  const open = (x, y) => world.inBounds(x, y) && walk(world.idx(x, y))
    && !reserved.has(world.idx(x, y)) && !world.objectAt(x, y);
  const approaches = (x, y) => SIDES.filter(([dx, dy]) =>
    open(x + dx, y + dy) && world.stepOk(x, y, x + dx, y + dy)).length;
  const sameGround = (o, x, y) => world.zoneAt(o.x, o.y) === world.zoneAt(x, y)
    && world.terrainAt(x, y) !== TERRAIN.PATH && !world.cliffEdges?.[world.idx(x, y)];
  const move = (o, { x, y }) => {
    world.moveGatheringNode(o, x, y);
    o.wasWalkable = true;
  };

  // The mint shophouse faces the south street. Give both benches their own
  // open row on the allotment side and pull seats off the bank and workshop.
  for (const [id, x, y, toX, toY] of STARTER_MOVES) {
    const from = authored(x, y), to = authored(toX, toY);
    const o = world.objectAt(from.x, from.y);
    if (o?.objId === id && open(to.x, to.y) && sameGround(o, to.x, to.y)
      && keepsLane(to.x, to.y, world.width, walk)) move(o, to);
  }

  for (const [id, district] of Object.entries(TOWN_DISTRICTS)) {
    const { square, lanes, annex, courtyards = [], grounds } = district;
    const gardenBounds = [annex, ...courtyards].map(({ ground: [left, top, right, bottom] }) => {
      const a = authored(left, top), b = authored(right, bottom);
      return [a.x, a.y, b.x, b.y];
    });
    const areas = [square, ...lanes];
    if (grounds) areas.push(grounds);
    if (id === 'kampong_glam') areas.push(STARTER_WORKSHOPS);
    const bounds = [...gardenBounds, ...areas.map(([left, top, right, bottom]) => {
      const a = authored(left, top), b = authored(right, bottom);
      return [a.x, a.y, b.x, b.y];
    })];
    const inTown = (x, y) => bounds.some((rect) => inRect(x, y, rect));
    const nearby = world.objectsIn(
      Math.min(...bounds.map(([x]) => x)) - 5, Math.min(...bounds.map(([, y]) => y)) - 5,
      Math.max(...bounds.map(([, , x]) => x)) + 5, Math.max(...bounds.map(([, , , y]) => y)) + 5);
    const worksites = nearby.filter(isWorksite);
    const scenery = nearby.filter((o) => o.def.footprint || o.def.prop || o.def.type === 'tree');
    const emptyPad = (o, x, y) => inTown(x, y) && open(x, y) && sameGround(o, x, y)
      && !world.gatheringNodeAtOrigin(x, y) && keepsLane(x, y, world.width, walk);

    const pond = id === 'kampong_glam' ? [authored(62, 70), authored(65, 69)] : [];
    const nearPond = (x, y) => pond.some((at) => closeTo(at, x, y, 2));
    // The pond already has fishable banks. Pull the furniture off their
    // approaches so the shoals can still be targeted from the same tiles.
    for (const o of scenery) {
      if (!SHORE_FURNITURE.has(o.objId) || !nearPond(o.x, o.y)) continue;
      const pad = nearbyPad(o, (x, y) => emptyPad(o, x, y) && !nearPond(x, y)
        && !worksites.some((site) => closeTo(site, x, y, 2))
        && !scenery.some((other) => other !== o && (closeTo(other, x, y, 1) || behindScenery(other, x, y))));
      if (pad) move(o, pad);
    }

    for (const o of worksites) {
      if (!MOVABLE.has(o.def.type) || !inTown(o.x, o.y) || o.def.footprint
        || o.home || o.kampongWorkshop || world.zoneAt(o.x, o.y)?.name !== district.region) continue;
      const isFarm = o.def.type === 'farm';
      const garden = isFarm && gardenBounds.find((rect) => inRect(o.x, o.y, rect));
      if (isFarm && !garden) continue;
      // This counter is also the marker for a photography assignment.
      const teaPhoto = id === 'kampong_glam' && o.objId === 'tea_counter';
      const crowded = (x, y) => worksites.some((other) => other !== o
        && closeTo(other, x, y, other.def.type === 'tree' || (isFarm && other.def.type === 'farm') ? 1 : 2));
      const obscured = (x, y) => scenery.some((other) => other !== o && behindScenery(other, x, y));
      if (teaPhoto || (!crowded(o.x, o.y) && !obscured(o.x, o.y) && approaches(o.x, o.y) >= 2)) continue;
      const pad = nearbyPad(o, (x, y) => emptyPad(o, x, y) && !nearPond(x, y) && (!garden || inRect(x, y, garden))
        && approaches(x, y) >= 2 && !crowded(x, y) && !obscured(x, y));
      if (pad) move(o, pad);
    }
  }
}
