import { FORAGE_PATCHES, MULBERRY_GROVE, TRADE_MINERALS, TRADE_WORKSHOPS } from '../data/islandTrades.js';
import { getItem } from '../data/items.js';

const approaches = [[0, 1], [1, 0], [0, -1], [-1, 0]];

// The same placed objects serve the map, direct interactions and the skill guide.
export function placeIslandTrades(world) {
  const site = (id, sx, sy) => {
    const at = world.authoredTile({ x: sx, y: sy });
    const zone = world.zoneAt(at.x, at.y);
    for (let ring = 0; ring <= 5; ring++) {
      for (let dy = -ring; dy <= ring; dy++) for (let dx = -ring; dx <= ring; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
        const x = at.x + dx, y = at.y + dy;
        if (!world.inBounds(x, y) || world.zoneAt(x, y) !== zone || world.isBlocked(x, y) || world.objectAt(x, y)) continue;
        if (!approaches.some(([ox, oy]) => !world.isBlocked(x + ox, y + oy))) continue;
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
