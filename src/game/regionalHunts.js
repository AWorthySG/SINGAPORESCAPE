import { chebyshev } from '../core/utils.js';
import { WILDLIFE, WILDLIFE_BOSSES } from '../data/wildlife.js';
import { TERRAIN } from '../data/world.js';
import { placementStep } from './bakedPlacements.js';

const HUNT_GROUND = [TERRAIN.GRASS, TERRAIN.DARKGRASS, TERRAIN.SAND, TERRAIN.STONE];
const DIRECTIONS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const WANDER = 2;
const LAIR_CLEARANCE = 3;
const distanceFrom = (x, y, target) => chebyshev(x, y, target.x, target.y);
const isExtraTree = (object) => object?.wild && object.wasWalkable;

// Find ground on the finished layout. Optional wild trees yield to clearings
// around the hunts, keeping their positions and the rest of the woods stable.
export function installRegionalHunts(game) {
  const { world } = game;
  // A prepared island already knows each hunt's tile (bakedPlacements.js),
  // so the clearances the search reads are kept only when it runs.
  const step = placementStep(world, 'regionalHunts');
  const searching = !step.replaying;
  const stations = [...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
  const workSites = searching ? world.objects.filter((o) => o.def.skill && !o.wild) : [];
  const residentClearance = searching ? new Uint8Array(world.width * world.height) : null;
  const lairs = [];
  // Mark the same one-tile Chebyshev clearance once, so checking a new
  // hunt site does not scan the whole roster for every candidate tile.
  const reserveResident = (x, y) => {
    if (!searching) return;
    const left = Math.max(0, x - 1), right = Math.min(world.width, x + 2);
    for (let row = Math.max(0, y - 1); row < Math.min(world.height, y + 2); row++) {
      residentClearance.fill(1, world.idx(left, row), world.idx(right, row));
    }
  };
  if (searching) for (const n of game.npcs) {
    reserveResident(n.spawnX, n.spawnY);
    if (n.def.boss) lairs.push({ x: n.spawnX, y: n.spawnY });
  }
  const blocked = (x, y) => world.isBlocked(x, y) && !isExtraTree(world.objectAt(x, y));

  // Melee players need room to reach either side of a boss, and all players
  // need a few clear steps to dodge a telegraph.
  function hasRoom(x, y, steps) {
    return DIRECTIONS.every(([dx, dy]) => {
      for (let i = 1; i <= steps; i++) {
        const nx = x + dx * i, ny = y + dy * i;
        if (blocked(nx, ny) || !world.stepOk(nx - dx, ny - dy, nx, ny)) return false;
      }
      return true;
    });
  }

  function findSite(x, y, zone, boss) {
    const at = world.authoredTile({ x, y });
    for (let r = 0; r <= 24; r++) {
      for (let dy = -r; dy <= r; dy++) {
        // Visit the perimeter in row order, jumping directly between sides.
        const stride = Math.abs(dy) === r ? 1 : 2 * r;
        const y = at.y + dy;
        for (let dx = -r; dx <= r; dx += stride) {
          const x = at.x + dx;
          if (world.zoneAt(x, y)?.name !== zone || !HUNT_GROUND.includes(world.terrainAt(x, y))) continue;
          const object = world.objectAt(x, y);
          if (blocked(x, y) || (object && !isExtraTree(object))) continue;
          if (world.towns.some(([left, top, right, bottom]) => x >= left - 3 && x <= right + 3 && y >= top - 3 && y <= bottom + 3)
            || stations.some((p) => distanceFrom(x, y, p) <= 9)
            || residentClearance[world.idx(x, y)]
            || lairs.some((p) => distanceFrom(x, y, p) <= (boss ? 12 : 9))
            || workSites.some((p) => distanceFrom(x, y, p) <= (boss ? 7 : 5))) continue;
          if (hasRoom(x, y, boss ? LAIR_CLEARANCE : 1)) return { x, y };
        }
      }
    }
    return null;
  }

  function put(npcId, x, y, zone, boss = false) {
    const at = step.pick(() => findSite(x, y, zone, boss));
    if (!at) return;
    const radius = boss ? LAIR_CLEARANCE : 1;
    for (const tree of world.objectsIn(at.x - radius, at.y - radius, at.x + radius, at.y + radius)) {
      if (isExtraTree(tree)) world.removeObject(tree);
    }
    game.spawnNpc(npcId, at.x, at.y, { wander: WANDER, overworld: !boss });
    world.npcSpawns.push({ npcId, ...at, wander: WANDER });
    reserveResident(at.x, at.y);
    if (boss) lairs.push(at);
  }

  for (const b of WILDLIFE_BOSSES) if (b.hunt) put(b.id, ...b.site, b.zone, true);
  for (const w of WILDLIFE) {
    if (!w.hunt) continue;
    for (const [i, [id]] of w.forms.entries()) {
      for (const side of [-1, 1]) put(id, w.site[0] + i * 6, w.site[1] + side * 4, w.zone);
    }
  }
}
