import { FIELD_BOSS_IDS, FIELD_MONSTER_IDS, getNpc } from '../data/npcs.js';
import { mulberry32, TERRAIN } from '../data/world.js';
import { gatheringSource, reachableFrom } from '../data/gatheringLayout.js';

const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const GROUND = new Set([TERRAIN.GRASS, TERRAIN.DARKGRASS, TERRAIN.STONE, TERRAIN.SAND]);

// One new spawn per bestiary entry. Build the habitat pools once, after
// towns, gathering grounds and training arenas have chosen their tiles.
export function installFieldEncounters(game) {
  const { world } = game;
  const { width, height } = world;
  const tiles = width * height;
  const taken = new Uint8Array(tiles);
  const protectedGround = new Uint8Array(tiles);
  const bossGround = new Uint8Array(tiles);
  const beginnerGround = new Uint8Array(tiles);
  const lairs = [];
  const rail = [...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];

  const mark = (mask, x, y, radius) => {
    const left = Math.max(0, x - radius), right = Math.min(width, x + radius + 1);
    for (let row = Math.max(0, y - radius); row < Math.min(height, y + radius + 1); row++) {
      mask.fill(1, row * width + left, row * width + right);
    }
  };
  for (const o of world.objects) {
    taken[world.idx(o.x, o.y)] = 1;
    if (gatheringSource(o.def)) mark(bossGround, o.x, o.y, 7);
  }
  for (const n of world.npcSpawns) {
    taken[world.idx(n.x, n.y)] = 1;
    if (getNpc(n.npcId).boss) {
      mark(bossGround, n.x, n.y, 9);
      lairs.push(n);
    }
  }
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
  const room = (x, y) => SIDES.every(([dx, dy]) => {
    for (let step = 1; step <= 3; step++) {
      const px = x + dx * step, py = y + dy * step;
      if (world.isBlocked(px, py) || !world.stepOk(px - dx, py - dy, px, py)) return false;
    }
    return true;
  });

  function place(id, boss) {
    const def = getNpc(id);
    const pool = pools.get(def.zone) || [];
    const start = Math.floor(roll() * pool.length);
    // Prefer ground away from worksites and other lairs. Small starter
    // districts can use a closer site as long as its arena stays clear.
    for (const compact of [false, true]) {
      for (let n = 0; n < pool.length; n++) {
        const i = pool[(start + n) % pool.length];
        if (taken[i] || (!compact && protectedGround[i]) || (boss && !compact && bossGround[i])) continue;
        if (beginnerGround[i] && (boss || def.level > 10)) continue;
        const x = i % width, y = Math.floor(i / width);
        if (!boss && def.level > 40 && Math.max(Math.abs(x - world.spawnPoint.x), Math.abs(y - world.spawnPoint.y)) <= 30) continue;
        if (boss && !room(x, y)) continue;
        if (compact && rail.some((p) => Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) < (boss ? 5 : 3))) continue;
        if (boss && compact && lairs.some((p) => Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) < 5)) continue;
        const wander = boss ? 0 : 2;
        game.spawnNpc(id, x, y, { wander, overworld: !boss });
        world.npcSpawns.push({ npcId: id, x, y, wander });
        taken[i] = 1;
        if (boss) {
          mark(bossGround, x, y, 9);
          lairs.push({ x, y });
        }
        return;
      }
    }
  }

  for (const id of FIELD_BOSS_IDS) place(id, true);
  for (const id of FIELD_MONSTER_IDS) place(id, false);
}
