import { getObject } from '../data/objects.js';
import { TOWN_DISTRICTS } from '../data/townDistricts.js';
import { TERRAIN } from '../data/world.js';

const gap = (x, y, [left, top, right, bottom]) => Math.max(left - x, x - right, top - y, y - bottom);
const country = [TERRAIN.GRASS, TERRAIN.DARKGRASS, TERRAIN.SAND];

// Keep the same encounters in the region, but leave the new public spaces
// outside their patrol and aggro range. Authored bosses and story spawns stay put.
function clearTownAnnexes(game, annexes, npcTiles) {
  const { world, npcs } = game;
  const arrivals = [...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
  for (const [i, spawn] of world.npcSpawns.entries()) {
    const npc = npcs[i], { def, wander, spawnX: x, spawnY: y } = npc;
    if (!def.attackable || def.boss || def.fixed) continue;
    const reach = wander + (def.aggressive ? (def.aggroRange || 4) + 1 : 0);
    if (!annexes.some((rect) => gap(x, y, rect) <= reach)) continue;
    const zone = world.zoneAt(x, y);
    const clear = (at) => world.zoneAt(at.x, at.y) === zone
      && country.includes(world.terrainAt(at.x, at.y)) && !world.isBlocked(at.x, at.y)
      && !world.objectAt(at.x, at.y) && !npcTiles.has(world.idx(at.x, at.y))
      && annexes.every((rect) => gap(at.x, at.y, rect) > reach)
      && world.towns.every((rect) => gap(at.x, at.y, rect) > reach)
      && arrivals.every((stop) => Math.max(Math.abs(at.x - stop.x), Math.abs(at.y - stop.y)) > reach + 2);
    let destination;
    for (let r = 1; r <= 24 && !destination; r++) {
      for (let dy = -r; dy <= r && !destination; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const at = { x: x + dx, y: y + dy };
        if (!world.inBounds(at.x, at.y) || !clear(at)) continue;
        destination = at;
        break;
      }
    }
    if (!destination) continue;
    npcTiles.add(world.idx(destination.x, destination.y));
    const { x: tx, y: ty } = destination;
    npc.x = npc.tx = npc.spawnX = tx;
    npc.y = npc.ty = npc.spawnY = ty;
    spawn.x = tx;
    spawn.y = ty;
  }
}

export function installTownDistricts(game) {
  const world = game.world;
  const authored = (x, y) => world.authoredTile({ x, y });
  const npcTiles = new Set(game.npcs.map((n) => world.idx(n.spawnX, n.spawnY)));
  const annexes = Object.values(TOWN_DISTRICTS).map(({ annex: { ground: [l, t, r, b] } }) => {
    const a = authored(l, t), z = authored(r, b);
    return [a.x, a.y, z.x, z.y];
  });
  clearTownAnnexes(game, annexes, npcTiles);
  npcTiles.clear();
  for (const npc of game.npcs) npcTiles.add(world.idx(npc.spawnX, npc.spawnY));
  const place = ([objId, x, y, sign]) => {
    const at = authored(x, y), def = getObject(objId);
    const room = world.footprint({ ...at, def }).every(([tx, ty]) =>
      !world.isBlocked(tx, ty) && !world.objectAt(tx, ty) && !npcTiles.has(world.idx(tx, ty)));
    // A saved position on a new building's footprint resumes beside it.
    if (room) world.addObject(objId, at.x, at.y, { wasWalkable: true, ...(sign && { sign }) });
  };

  for (const [id, district] of Object.entries(TOWN_DISTRICTS)) {
    const { annex } = district;
    const lanes = [...district.lanes, annex.ground];
    for (const [left, top, right, bottom, floor] of lanes) {
      for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
        const at = authored(x, y), terrain = world.terrainAt(at.x, at.y);
        if (terrain === TERRAIN.WATER || terrain === TERRAIN.PATH || terrain === TERRAIN.WOOD) continue;
        if (world.objectAt(at.x, at.y)?.def.skill) continue;
        world.terrain[world.idx(at.x, at.y)] = TERRAIN[floor];
      }
    }

    district.props.forEach(place);
    annex.activities.forEach(place);
    annex.props.forEach(place);

    // The starter towns already have zone-level protection. Keep the other
    // town rectangles used by world bosses and events current with their lanes.
    if (id === 'kampong_glam' || id === 'chinatown') continue;
    const [x0, y0, x1, y1] = district.square;
    const old = authored(x0, y0);
    const index = world.towns.findIndex(([left, top]) => left === old.x && top === old.y);
    const a = authored(Math.min(x0, ...lanes.map(([x]) => x)), Math.min(y0, ...lanes.map(([, y]) => y)));
    const b = authored(Math.max(x1, ...lanes.map(([, , x]) => x)), Math.max(y1, ...lanes.map(([, , , y]) => y)));
    const rect = [a.x, a.y, b.x, b.y];
    if (index === -1) world.towns.push(rect);
    else world.towns[index] = rect;
  }
}
