import { reachableFrom, spawnDanger, spawnReach } from '../data/gatheringLayout.js';
import { getObject } from '../data/objects.js';
import { TERRAIN as T } from '../data/world.js';
import { placementStep } from './bakedPlacements.js';

// These streets occupy the gaps between parcels on the north-up map. The
// original map has no such gaps, so its anchors use the old island directly.
// [preferred x, preferred y, horizontal and vertical search radii]
const DISTRICTS = [
  {
    id: 'tiong_bahru', name: 'Tiong Bahru', singapore: [474, 415, 14, 3], legacy: [61, 86, 16, 4],
    row: ['tb_flats', 'tb_market', 'tb_bakery'], workshops: ['range', 'kopi_counter'],
    decor: ['heritage_lamp', 'kopitiam_table', 'bicycle', 'hawker_stall_noodle', 'orchid_planter'],
  },
  {
    id: 'joo_chiat', name: 'Joo Chiat', singapore: [648, 326, 25, 18], legacy: [81, 34, 5, 5],
    row: ['jc_terrace', 'jc_corner', 'jc_kim_choo'], workshops: ['pottery_wheel', 'kueh_steamer'],
    decor: ['lantern_post', 'dragon_jar', 'trishaw', 'hawker_stall_drinks', 'bougainvillea_pot'],
  },
  {
    id: 'toa_payoh', name: 'Toa Payoh', singapore: [506, 279, 14, 17], legacy: [53, 24, 15, 15],
    row: ['tp_hub', 'tp_dragon', 'tp_library'], workshops: ['paper_press', 'tea_counter'],
    decor: ['bollard_light', 'letterbox_bank', 'void_deck_bench', 'push_cart', 'planter_box'],
  },
];
const bounds = (x, y) => ({ x, y, x0: x - 8, x1: x + 8, y0: y - 5, y1: y + 4 });
const gap = (a, b) => Math.max(a.x0 - b.x1, b.x0 - a.x1, a.y0 - b.y1, b.y0 - a.y1);
const fronts = [-5, 0, 5];
const sides = [[-1, 0], [1, 0], [0, -1], [0, 1]];

// One short link to the existing road network. Don't cut through a resource,
// a monster's home tile, a river or a cliff just to straighten the street.
function approach(world, town, open) {
  const { x, y } = town, start = world.idx(x, y);
  const queue = [start], from = new Map([[start, -1]]);
  for (const i of queue) {
    const u = i % world.width, v = Math.floor(i / world.width);
    if (world.terrain[i] === T.PATH) {
      const path = [];
      for (let j = i; j !== -1; j = from.get(j)) path.push(j);
      return path;
    }
    if (Math.max(Math.abs(u - x), Math.abs(v - y)) >= 100) continue;
    for (const [dx, dy] of sides) {
      const a = u + dx, b = v + dy, j = world.idx(a, b);
      if (from.has(j) || !open(a, b) || !world.stepOk(u, v, a, b)) continue;
      from.set(j, i);
      queue.push(j);
    }
  }
  return [];
}

function survey(game) {
  const { world } = game, { width, mapHeight, terrain } = world;
  const danger = spawnDanger(width, mapHeight, world.npcSpawns);
  const reachable = reachableFrom(width, mapHeight, [world.spawnPoint], i => !world.baseBlocked[i],
    world.cliffEdges && ((a, b) => world.stepOk(a % width, Math.floor(a / width), b % width, Math.floor(b / width))));
  const occupied = new Set(game.npcs.map(n => world.idx(n.spawnX, n.spawnY)));
  const open = (x, y) => {
    const i = world.idx(x, y);
    return world.inBounds(x, y) && reachable[i] && !occupied.has(i) && !world.objectAt(x, y)
      && !world.gatheringNodeAtOrigin(x, y) && terrain[i] !== T.WATER && terrain[i] !== T.WOOD;
  };
  const reserved = [
    ...world.zones.filter(z => z.name === 'Kampong Glam' || z.name === 'Chinatown' || z.wilderness),
    ...world.towns.map(([x0, y0, x1, y1]) => ({ x0, y0, x1, y1 })),
  ];
  const plans = [];
  for (const district of DISTRICTS) {
    const [cx, cy, rx, ry] = district[world.layout];
    const candidates = [];
    for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      if (!open(x, y) || !sides.every(([dx, dy]) => open(x + dx, y + dy))
        || !fronts.every(dx => open(x + dx, y - 2))) continue;
      const site = bounds(x, y);
      if (reserved.some(box => gap(site, box) <= 0)) continue;
      // Prefer a clear frontage and two continuous lanes. On the compact
      // island, an existing tree can still stand in a planted verge.
      let score = (x - cx) ** 2 + (y - cy) ** 2;
      for (let b = site.y0; b <= site.y1; b++) for (let a = site.x0; a <= site.x1; a++) {
        const i = world.idx(a, b);
        if (danger[i]) score += 500;
        if (!open(a, b)) score += b <= y ? 200 : 75;
        if (occupied.has(i)) score += 2500;
        if (terrain[i] === T.WATER) score += 100000;
      }
      candidates.push({ site, score });
    }
    candidates.sort((a, b) => a.score - b.score);
    for (const { site } of candidates) {
      const lots = planLots(world, district, site, open);
      if (!lots) continue;
      for (const [, x, y] of lots) occupied.add(world.idx(x, y));
      const path = approach(world, site, open);
      plans.push({ ...site, id: district.id, name: district.name, lots, path });
      reserved.push(site);
      break;
    }
  }
  return plans;
}

// A five-tile pitch gives each four-tile façade its own visible roofline.
// The shops face it from the south, keeping the main walk and arrival open.
function planLots(world, district, { x, y }, open) {
  const lots = fronts.map((dx, i) => [district.row[i], x + dx, y - 2]);
  const [left, right] = district.workshops;
  const services = [
    ['bank_booth', -6, 1], [left, -4, 3], [right, 5, 3],
    ['shopkeeper', -3, 1], ['hawker', 4, 1], ['sign', 1, 3],
  ];
  const decor = [[-8, 1], [-7, 4], [8, -1], [6, 1], [8, 4]];
  function place(id, sx, sy, optional = false) {
    const npc = id === 'shopkeeper' || id === 'hawker';
    const solid = !npc && getObject(id).blocking;
    for (let r = 0; r <= (optional ? 1 : 4); r++) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const a = x + sx + dx, b = y + sy + dy;
        if (Math.abs(a - x) > 8 || b > y + 4 || (b < y + 1 && !(optional && b === y - 1))
          || (Math.abs(a - x) < 2 && b < y + 3) || !open(a, b)) continue;
        if (lots.some(([, u, v]) => Math.max(Math.abs(a - u), Math.abs(b - v)) < 2)) continue;
        if (solid) {
          // Surround a new blocking tile by a complete walkable ring, so
          // older paths, work approaches and saved positions keep an exit.
          if (world.terrainAt(a, b) === T.PATH) continue;
          let clear = true;
          for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) {
            if (world.isBlocked(i, j) || world.heightAt(i, j) !== world.heightAt(a, b) || world.rampAt(i, j)) clear = false;
          }
          if (!clear) continue;
        }
        lots.push([id, a, b]);
        return true;
      }
    }
    return false;
  }
  for (const service of services) if (!place(...service)) return null;
  district.decor.forEach((id, i) => place(id, ...decor[i], true));
  return lots;
}

// The old island can have a roaming pack within reach of a street. Keep its
// spawn and rewards intact, using the same calm behaviour as town annexes.
function protectStreets(game, towns) {
  const posts = new Set();
  for (const s of game.world.npcSpawns) {
    posts.add(game.world.idx(s.x, s.y));
    const r = spawnReach(s);
    if (!r || !towns.some(t => s.x >= t.x0 - r && s.x <= t.x1 + r && s.y >= t.y0 - r && s.y <= t.y1 + r)) continue;
    const n = game.npcs.find(n => n.npcId === s.npcId && n.spawnX === s.x && n.spawnY === s.y);
    if (!n) continue;
    s.opts = { ...s.opts, aggressive: false, tamed: true, habitatOnly: !s.opts };
    n._spawnOpts = s.opts;
    n.def = { ...n.def, aggressive: false, aggroRange: 0 };
    if (n._normalMonsterBase) n._normalMonsterBase = { ...n._normalMonsterBase, aggressive: false, aggroRange: 0 };
  }
  return posts;
}

export function installHeritageTowns(game) {
  const { world } = game;
  const plans = placementStep(world, 'heritageTowns').pick(() => survey(game)) || [];
  world.heritageTowns = [];
  const posts = protectStreets(game, plans);
  for (const { path, lots, ...town } of plans) {
    const { name, x, y, x0, x1, y0, y1 } = town;
    world.heritageTowns.push(town);
    world.towns.push([x0, y0, x1, y1]);
    for (const i of path) world.terrain[i] = T.PATH;
    for (let b = y0; b <= y1; b++) for (let a = x0; a <= x1; a++) {
      const i = world.idx(a, b), floor = world.terrain[i];
      if (floor === T.WATER || floor === T.WOOD || floor === T.PATH || world.objectAt(a, b)) continue;
      if (posts.has(i)) continue;
      if (b === y || b === y - 1 || (a === x && b > y)) world.terrain[i] = T.PATH;
      else if (b >= y - 2 && (Math.abs(a - x) < 8 || b < y1)) world.terrain[i] = T.STONE;
    }
    for (const [id, a, b] of lots) {
      if (id === 'shopkeeper' || id === 'hawker') {
        game.story.quietly(() => game.spawnNpc(id, a, b, { wander: 0 }));
        world.npcSpawns.push({ npcId: id, x: a, y: b, wander: 0 });
      } else {
        world.addObject(id, a, b, { wasWalkable: true, ...(id === 'sign' && { sign: name }) });
      }
    }
  }
}
