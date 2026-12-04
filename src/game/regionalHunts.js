import { chebyshev } from '../core/utils.js';
import { WILDLIFE, WILDLIFE_BOSSES } from '../data/wildlife.js';
import { TERRAIN } from '../data/world.js';

const HUNT_GROUND = [TERRAIN.GRASS, TERRAIN.DARKGRASS, TERRAIN.SAND, TERRAIN.STONE];
const DIRECTIONS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const WANDER = 2;
const LAIR_CLEARANCE = 3;
const distanceFrom = (x, y, target) => chebyshev(x, y, target.x, target.y);

// Find ground after the permanent work sites. Wild trees fill in around the
// hunts, so the spawns are stable on maps with or without the extra woodland.
export function installRegionalHunts(game) {
  const { world } = game;
  const stations = [...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
  const workSites = world.objects.filter((o) => o.def.skill && !o.wild);
  const residentTiles = game.npcs.map((n) => ({ x: n.spawnX, y: n.spawnY }));
  const lairs = game.npcs.filter((n) => n.def.boss).map((n) => ({ x: n.spawnX, y: n.spawnY }));

  // Melee players need room to reach either side of a boss, and all players
  // need a few clear steps to dodge a telegraph.
  function hasRoom(x, y, steps) {
    return DIRECTIONS.every(([dx, dy]) => {
      for (let i = 1; i <= steps; i++) {
        const nx = x + dx * i, ny = y + dy * i;
        if (world.isBlocked(nx, ny) || !world.stepOk(nx - dx, ny - dy, nx, ny)) return false;
      }
      return true;
    });
  }

  function findSite(x, y, zone, boss) {
    const at = world.authoredTile({ x, y });
    for (let r = 0; r <= 24; r++) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = at.x + dx, y = at.y + dy;
        if (world.zoneAt(x, y)?.name !== zone || !HUNT_GROUND.includes(world.terrainAt(x, y))
          || world.isBlocked(x, y) || world.objectAt(x, y)) continue;
        if (world.towns.some(([left, top, right, bottom]) => x >= left - 3 && x <= right + 3 && y >= top - 3 && y <= bottom + 3)
          || stations.some((p) => distanceFrom(x, y, p) <= 9)
          || residentTiles.some((p) => distanceFrom(x, y, p) <= 1)
          || lairs.some((p) => distanceFrom(x, y, p) <= (boss ? 12 : 9))
          || workSites.some((p) => distanceFrom(x, y, p) <= (boss ? 7 : 5))) continue;
        if (hasRoom(x, y, boss ? LAIR_CLEARANCE : 1)) return { x, y };
      }
    }
    return null;
  }

  function put(npcId, x, y, zone, boss = false) {
    const at = findSite(x, y, zone, boss);
    if (!at) return;
    game.spawnNpc(npcId, at.x, at.y, { wander: WANDER, overworld: !boss });
    world.npcSpawns.push({ npcId, ...at, wander: WANDER });
    residentTiles.push(at);
    if (boss) lairs.push(at);
    return at;
  }

  const clearings = [];
  for (const b of WILDLIFE_BOSSES) {
    if (!b.hunt) continue;
    const at = put(b.id, ...b.site, b.zone, true);
    if (at) clearings.push({ ...at, radius: LAIR_CLEARANCE });
  }
  for (const w of WILDLIFE) {
    if (!w.hunt) continue;
    for (const [i, [id]] of w.forms.entries()) {
      for (const side of [-1, 1]) put(id, w.site[0] + i * 6, w.site[1] + side * 4, w.zone);
    }
  }
  return clearings;
}
