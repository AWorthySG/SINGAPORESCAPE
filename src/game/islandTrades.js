import { FORAGE_PATCHES, MULBERRY_GROVE, TRADE_MINERALS, TRADE_WORKSHOPS } from '../data/islandTrades.js';
import { getItem } from '../data/items.js';
import { gatheringFits, keepsLane, reachableFrom, spawnDanger } from '../data/gatheringLayout.js';
import { OBJECTS } from '../data/objects.js';
import { TERRAIN } from '../data/world.js';

const approaches = [[0, 1], [1, 0], [0, -1], [-1, 0]];

// The same placed objects serve the map, direct interactions and the skill guide.
export function placeIslandTrades(world) {
  const { width, mapHeight } = world;
  const geographic = world.layout === 'singapore';
  const danger = geographic ? spawnDanger(width, mapHeight, world.npcSpawns) : null;
  const canWalk = (i) => !world.baseBlocked[i] && !danger?.[i];
  const origins = [world.spawnPoint, ...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
  const reach = geographic ? reachableFrom(width, mapHeight, origins, canWalk) : null;
  const occupied = new Set(world.npcSpawns.map(({ x, y }) => world.idx(x, y)));
  const site = (id, sx, sy) => {
    const at = world.authoredTile({ x: sx, y: sy });
    const zone = world.zoneAt(at.x, at.y);
    const def = OBJECTS[id], room = def.type === 'rock' ? 2 : 1;
    for (let ring = 0; ring <= 20; ring++) {
      for (let dy = -ring; dy <= ring; dy++) for (let dx = -ring; dx <= ring; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
        const x = at.x + dx, y = at.y + dy;
        if (!world.inBounds(x, y) || world.zoneAt(x, y) !== zone || world.isBlocked(x, y) || world.objectAt(x, y)) continue;
        const i = world.idx(x, y);
        if (occupied.has(i) || danger?.[i] || (geographic && !gatheringFits(def, zone))) continue;
        const terrain = world.terrainAt(x, y);
        if (def.blocking && (terrain === TERRAIN.PATH || terrain === TERRAIN.WOOD || (reach && !keepsLane(x, y, width, canWalk)))) continue;
        const standing = approaches.filter(([dx, dy]) => {
          const nx = x + dx, ny = y + dy;
          return !world.isBlocked(nx, ny) && (!reach || reach[world.idx(nx, ny)]);
        });
        if (standing.length < room) continue;
        return world.addObject(id, x, y);
      }
    }
  };
  for (const { objId, x, y } of Object.values(TRADE_WORKSHOPS)) site(objId, x, y);
  for (const { objId, sites } of [...FORAGE_PATCHES, ...TRADE_MINERALS, MULBERRY_GROVE]) {
    for (const [x, y] of sites) site(objId, x, y);
  }
}

export function resolveForage(game, { obj }) {
  const { def } = obj;
  if (game.world.objectAt(obj.x, obj.y) !== obj) return false;
  if (obj.depleted) {
    game.msg('This patch is growing back.');
    return false;
  }
  if (game.skills.level('foraging') < def.level) {
    game.msg(`You need Foraging level ${def.level} to pick here.`);
    return false;
  }
  if (!game.inventory.canAdd(def.gives, 1) || !game.inventory.canAdd(def.fibre, 1)) return false;
  game.inventory.add(def.gives, 1);
  game.inventory.add(def.fibre, 1);
  game.skills.addXp('foraging', def.xp);
  game.msg(`You gather ${getItem(def.gives).name.toLowerCase()} and ${getItem(def.fibre).name.toLowerCase()}.`);
  game.bus.emit('sfx', 'gather:forage');
  obj.picksLeft = (obj.picksLeft ?? def.picks) - 1;
  if (obj.picksLeft > 0) return true;
  delete obj.picksLeft;
  obj.depleted = true;
  obj.respawnTimer = def.respawn;
  return false;
}
