import { ESSENCE_DEPOSITS } from '../data/enchanting.js';
import { FORAGE_PATCHES, MULBERRY_GROVE, TRADE_MINERALS, TRADE_WORKSHOPS } from '../data/islandTrades.js';
import { getItem } from '../data/items.js';
import { gatheringFits, gatheringSource, keepsLane, reachableFrom, spawnDanger } from '../data/gatheringLayout.js';
import { OBJECTS } from '../data/objects.js';
import { TERRAIN } from '../data/world.js';

const approaches = [[0, 1], [1, 0], [0, -1], [-1, 0]];

// The same placed objects serve the map, direct interactions and the skill guide.
export function placeIslandTrades(world) {
  const { width, mapHeight } = world;
  const geographic = world.layout === 'singapore';
  const danger = spawnDanger(width, mapHeight, world.npcSpawns);
  const canWalk = (i) => !world.baseBlocked[i] && !danger[i];
  const origins = [world.spawnPoint, ...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
  const reach = reachableFrom(width, mapHeight, origins, canWalk);
  const occupied = new Set(world.npcSpawns.map(({ x, y }) => world.idx(x, y)));
  const site = (id, sx, sy, spaced = false) => {
    const at = world.authoredTile({ x: sx, y: sy });
    const zone = world.zoneAt(at.x, at.y);
    const essence = id === 'essence_crystal', checkReach = geographic || essence;
    const def = OBJECTS[id], room = def.type === 'rock' || spaced ? 2 : 1;
    for (let ring = 0; ring <= 20; ring++) {
      for (let dy = -ring; dy <= ring; dy++) for (let dx = -ring; dx <= ring; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
        const x = at.x + dx, y = at.y + dy;
        if (!world.inBounds(x, y) || world.zoneAt(x, y) !== zone || world.isBlocked(x, y) || world.objectAt(x, y)) continue;
        const i = world.idx(x, y);
        if (occupied.has(i) || (checkReach && danger[i]) || (checkReach && !gatheringFits(def, zone))) continue;
        const terrain = world.terrainAt(x, y);
        if (def.blocking && (terrain === TERRAIN.PATH || terrain === TERRAIN.WOOD || terrain === TERRAIN.WATER
          || (checkReach && !keepsLane(x, y, width, canWalk)))) continue;
        // Leave enough room to see and click neighbouring work sites.
        if (spaced && world.objectsIn(x - 2, y - 2, x + 2, y + 2).some((o) => o.def.skill || gatheringSource(o.def))) continue;
        const standing = approaches.filter(([dx, dy]) => {
          const nx = x + dx, ny = y + dy;
          return !world.isBlocked(nx, ny) && (!checkReach || reach[world.idx(nx, ny)])
            && (!spaced || (!world.objectAt(nx, ny) && world.stepOk(nx, ny, x, y)));
        });
        if (standing.length < room) continue;
        return world.addObject(id, x, y, { wasWalkable: true });
      }
    }
  };
  for (const { objId, sites } of [...FORAGE_PATCHES, ...TRADE_MINERALS, MULBERRY_GROVE]) {
    for (const [x, y] of sites) site(objId, x, y);
  }
  for (const { objId, x, y } of Object.values(TRADE_WORKSHOPS)) site(objId, x, y, true) || site(objId, x, y);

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
