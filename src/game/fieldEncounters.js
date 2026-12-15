import { FIELD_MONSTER_IDS, getNpc } from '../data/npcs.js';
import { WILDLIFE } from '../data/wildlife.js';
import { mulberry32, TERRAIN } from '../data/world.js';
import { reachableFrom } from '../data/gatheringLayout.js';
import { settleHabitats } from './habitats.js';
import { HUNTER_SITES } from './landResourceSites.js';
import { placementStep } from './bakedPlacements.js';

const GROUND = new Set([TERRAIN.GRASS, TERRAIN.DARKGRASS, TERRAIN.STONE, TERRAIN.SAND]);
// The new field variants belong to the final regional-hunt pass. Giving
// them a tile here could displace older habitats, trees or saved work sites.
const lateHunts = new Set(WILDLIFE.filter(w => w.hunt && w.expansion).flatMap(w => w.forms.map(([id]) => id)));
const fieldIds = FIELD_MONSTER_IDS.filter(id => !lateHunts.has(getNpc(id).fieldParent));

// One spawn per field monster. Build the habitat pools once, after
// towns, gathering grounds and training arenas have chosen their tiles.
export function installFieldEncounters(game) {
  const { world } = game;
  const { width, height } = world;
  // A prepared island already knows each monster's tile (bakedPlacements.js).
  const step = placementStep(world, 'fieldEncounters');
  if (step.replaying) {
    for (const id of fieldIds) {
      const i = step.pick();
      if (i !== null) spawnFieldMonster(game, id, i % width, Math.floor(i / width));
    }
    settleHabitats(game, null, step);
    return;
  }
  const tiles = width * height;
  const taken = new Uint8Array(tiles);
  const protectedGround = new Uint8Array(tiles);
  const beginnerGround = new Uint8Array(tiles);
  const rail = [...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];

  const mark = (mask, x, y, radius) => {
    const left = Math.max(0, x - radius), right = Math.min(width, x + radius + 1);
    for (let row = Math.max(0, y - radius); row < Math.min(height, y + radius + 1); row++) {
      mask.fill(1, row * width + left, row * width + right);
    }
  };
  for (const o of world.objects) {
    taken[world.idx(o.x, o.y)] = 1;
  }
  for (const n of world.npcSpawns) taken[world.idx(n.x, n.y)] = 1;
  for (const pos of rail) mark(protectedGround, pos.x, pos.y, 9);
  const origin = world.spawnPoint;
  mark(protectedGround, origin.x, origin.y, 11);
  const beginnerTrees = world.objects.filter(({ objId }) => objId === 'tree').sort(
    (a, b) => Math.hypot(a.x - origin.x, a.y - origin.y) - Math.hypot(b.x - origin.x, b.y - origin.y),
  ).slice(0, 10);
  for (const tree of beginnerTrees) mark(beginnerGround, tree.x, tree.y, 11);
  for (const [x0, y0, x1, y1] of world.towns) {
    for (let y = y0; y <= y1; y++) protectedGround.fill(1, y * width + x0, y * width + x1 + 1);
  }

  const reachable = reachableFrom(width, height, [world.spawnPoint, ...rail],
    (i) => !world.isBlocked(i % width, Math.floor(i / width)),
    (from, to) => world.stepOk(from % width, Math.floor(from / width), to % width, Math.floor(to / width)));
  const pools = new Map();
  for (let i = 0; i < tiles; i++) {
    if (!reachable[i] || taken[i] || !GROUND.has(world.terrain[i])) continue;
    const zone = world.zoneAt(i % width, Math.floor(i / width))?.name;
    if (!zone) continue;
    if (!pools.has(zone)) pools.set(zone, []);
    pools.get(zone).push(i);
  }

  const roll = mulberry32(934925);
  function findGround(id) {
    const def = getNpc(id);
    const pool = pools.get(def.zone) || [];
    const start = Math.floor(roll() * pool.length);
    // Prefer room away from towns and arrivals, with a closer option when
    // small districts run out of connected ground.
    for (const compact of [false, true]) {
      for (let n = 0; n < pool.length; n++) {
        const i = pool[(start + n) % pool.length];
        if (taken[i] || (!compact && protectedGround[i])) continue;
        if (beginnerGround[i] && def.level > 10) continue;
        const x = i % width, y = Math.floor(i / width);
        if (def.level > 40 && Math.max(Math.abs(x - origin.x), Math.abs(y - origin.y)) <= 30) continue;
        if (compact && rail.some((p) => Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) < 3)) continue;
        return i;
      }
    }
    return null;
  }

  for (const id of fieldIds) {
    const i = step.pick(() => findGround(id));
    if (i === null) continue;
    spawnFieldMonster(game, id, i % width, Math.floor(i / width));
    taken[i] = 1;
  }
  // Hunter traps are installed later. Leave their banks and approaches open.
  for (const site of HUNTER_SITES) {
    for (const [x, y] of site[world.layout] || []) mark(protectedGround, x, y, 1);
  }
  settleHabitats(game, { pools, reachable, taken, protectedGround, beginnerGround }, step);
}

function spawnFieldMonster(game, id, x, y) {
  const wander = 2;
  game.spawnNpc(id, x, y, { wander, overworld: true });
  game.world.npcSpawns.push({ npcId: id, x, y, wander });
}
