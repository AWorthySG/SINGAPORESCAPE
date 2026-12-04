import { getObject } from '../data/objects.js';
import { TOWN_DISTRICTS } from '../data/townDistricts.js';
import { TERRAIN } from '../data/world.js';

export function installTownDistricts(game) {
  const world = game.world;
  const authored = (x, y) => world.authoredTile({ x, y });
  const npcTiles = new Set(game.npcs.map((n) => world.idx(n.spawnX, n.spawnY)));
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
