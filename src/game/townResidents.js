import { TILE } from '../config.js';
import { chebyshev } from '../core/utils.js';
import { TOWN_DISTRICTS } from '../data/townDistricts.js';
import { TOWN_EXPANSION_RESIDENTS, TOWN_RESIDENTS } from '../data/townResidents.js';
import { findPath } from '../engine/pathfinding.js';
import { hidesPoint } from '../render/ambience.js';

const TOWN_REGIONS = new Set(Object.values(TOWN_DISTRICTS).map(({ region }) => region));
const POST_ROOM = 3;  // Three rows also give upright sprites room in the tilted view.
const POST_SEARCH = 8;
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const offsets = [];
for (let y = -POST_SEARCH; y <= POST_SEARCH; y++) {
  for (let x = -POST_SEARCH; x <= POST_SEARCH; x++) offsets.push({ x, y });
}
offsets.sort((a, b) => (a.x ** 2 + a.y ** 2) - (b.x ** 2 + b.y ** 2));

const peaceful = (n) => !n.attackable && !n.temporary && !n.ally;
const postOf = (n) => ({ x: n.spawnX, y: n.spawnY });
const priority = (n) => n.npcId === 'guide' ? 0 : n.def.shop || (!n.wander && n.npcId !== 'villager') ? 1 : 2;

// Add these after the seeded world so existing townsfolk, resources and
// encounters keep their original placement on both maps.
export function installTownResidents(game, expansion = false) {
  for (const [id, { at: [x, y], routine }] of Object.entries(TOWN_RESIDENTS)) {
    if (Object.hasOwn(TOWN_EXPANSION_RESIDENTS, id) !== expansion) continue;
    const tile = game.world.authoredTile({ x, y });
    game.spawnNpc(id, tile.x, tile.y, { wander: routine === 'villager' ? 3 : 0 });
  }
}

function postSearch(game, region, occupied, posts) {
  const { world } = game;
  const town = TOWN_REGIONS.has(region);
  const arrivals = [world.spawnPoint, world.respawnPoint, ...world.stations,
    ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
  const monuments = game.townMonuments || [];
  const open = (x, y) => world.inBounds(x, y) && !world.isBlocked(x, y)
    && !world.objectAt(x, y) && !occupied.has(world.idx(x, y));
  const clear = (x, y, roomy) => {
    if (!open(x, y) || world.zoneAt(x, y)?.name !== region) return false;
    if (!town) return true;
    // A roomy contact (data/townResidents.js) can be walked up to from every side.
    if (roomy && !SIDES.concat([[1, 1], [1, -1], [-1, 1], [-1, -1]]).every(([dx, dy]) => open(x + dx, y + dy))) return false;
    if (posts.some((p) => chebyshev(p.x, p.y, x, y) < POST_ROOM)
      || arrivals.some((p) => p.x === x && p.y === y)
      || monuments.some((o) => chebyshev(o.x, o.y, x, y) <= 2)) return false;
    if (SIDES.filter(([dx, dy]) => open(x + dx, y + dy) && world.stepOk(x, y, x + dx, y + dy)).length < 2) return false;

    const px = (x + .5) * TILE, py = (y + .5) * TILE;
    const covers = (o) => hidesPoint(o, px, py);
    return !world.landmarks.some(covers) && !world.objectsIn(x - 2, y, x + 2, y + 10).some(covers);
  };
  return (origin, roomy = false) => {
    for (const offset of offsets) {
      const site = { x: origin.x + offset.x, y: origin.y + offset.y };
      if (!clear(site.x, site.y, roomy)) continue;
      if (!town || (!offset.x && !offset.y) || world.isBlocked(origin.x, origin.y)) return site;
      const path = findPath(game.pathCfg(), origin, site, { maxNodes: 800 });
      if (path.length && path.length <= POST_SEARCH * 2) return site;
    }
    return null;
  };
}

/** After buildings, worksites and monuments have their positions, keep the
 * main services close to their old addresses and give each person a clear post. */
export function spaceTownResidents(game) {
  const { world, npcs } = game;
  const occupied = new Map();
  const reserve = (tile) => occupied.set(tile, (occupied.get(tile) || 0) + 1);
  const spawns = new Map(world.npcSpawns.map((s) => [`${s.npcId}:${world.idx(s.x, s.y)}`, s]));
  const groups = new Map([...TOWN_REGIONS].map((region) => [region, []]));
  for (const n of npcs) {
    reserve(world.idx(n.spawnX, n.spawnY));
    if (peaceful(n)) groups.get(world.zoneAt(n.spawnX, n.spawnY)?.name)?.push(n);
  }
  for (const [region, locals] of groups) {
    const posts = [];
    const find = postSearch(game, region, occupied, posts);
    for (const n of locals.sort((a, b) => priority(a) - priority(b))) {
      const old = postOf(n), key = world.idx(old.x, old.y);
      const other = occupied.get(key) - 1;
      if (other) occupied.set(key, other); else occupied.delete(key);
      const site = find(old, !!n.def?.roomy) || old;
      reserve(world.idx(site.x, site.y));
      posts.push(site);
      if (site.x === old.x && site.y === old.y) continue;
      const spawn = spawns.get(`${n.npcId}:${key}`);
      if (spawn) Object.assign(spawn, site);
      n.x = n.tx = n.spawnX = site.x;
      n.y = n.ty = n.spawnY = site.y;
    }
  }
}

/** A quest or choice can bring a new resident after the town is already open. */
export function findResidentPost(game, origin, region) {
  const { world } = game, occupied = new Set(), posts = [];
  const nearby = (x, y) => chebyshev(x, y, origin.x, origin.y) < POST_SEARCH + POST_ROOM;
  for (const n of game.npcs) {
    occupied.add(world.idx(n.x, n.y));
    if (n.isMoving) occupied.add(world.idx(n.tx, n.ty));
    if (!peaceful(n)) continue;
    if (nearby(n.spawnX, n.spawnY)) posts.push(postOf(n));
    if (nearby(n.x, n.y)) posts.push(n);
    if (n.isMoving && nearby(n.tx, n.ty)) posts.push({ x: n.tx, y: n.ty });
  }
  return postSearch(game, region, occupied, posts)(origin);
}
