import { chebyshev } from '../core/utils.js';
import { fieldMonsterId } from '../data/fieldEncounters.js';
import { getNpc } from '../data/npcs.js';
import { reachableFrom } from '../data/gatheringLayout.js';
import { WILDLIFE, WILDLIFE_BOSSES } from '../data/wildlife.js';
import { MONSOON_BOSSES, MONSOON_MONSTERS } from '../data/monsoonHunts.js';
import { PARADE_BOSSES, PARADE_MONSTERS } from '../data/paradeHunts.js';
import { SUMMIT_BOSSES, SUMMIT_MONSTERS } from '../data/summitHunts.js';
import { TERRAIN } from '../data/world.js';
import { placementStep } from './bakedPlacements.js';
import { canInhabit } from './habitats.js';

const HUNT_GROUND = [TERRAIN.GRASS, TERRAIN.DARKGRASS, TERRAIN.SAND, TERRAIN.STONE];
const DIRECTIONS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const WANDER = 2;
const LAIR_CLEARANCE = 3;
const distanceFrom = (x, y, target) => chebyshev(x, y, target.x, target.y);
const isExtraTree = (object) => object?.wild && object.wasWalkable;

// Find ground on the finished layout. Optional wild trees yield to clearings
// around the hunts, keeping their positions and the rest of the woods stable.
export function installRegionalHunts(game, { parade = false, summit = false, expansion = parade || summit } = {}) {
  const { world } = game;
  // A prepared island already knows each hunt's tile (bakedPlacements.js),
  // so the clearances the search reads are kept only when it runs.
  const step = placementStep(world, summit ? 'summitHuntsAndPacks' : parade ? 'paradeHunts' : expansion ? 'regionalHuntsExpansion' : 'regionalHunts');
  const searching = !step.replaying;
  const stations = [...world.stations, ...world.ferryLinks.flatMap(({ from, to }) => [from, to])];
  const workSites = searching && !expansion ? world.objects.filter((o) => o.def.skill && !o.wild) : [];
  // Late additions come after habitat settlement and tree growth. Use the
  // actual finished paths here, without clearing any existing resource tile.
  const { width, mapHeight } = world;
  const reachable = searching && expansion && reachableFrom(width, mapHeight, [world.spawnPoint, ...stations],
    i => !world.baseBlocked[i],
    world.cliffEdges && ((a, b) => world.stepOk(a % width, Math.floor(a / width), b % width, Math.floor(b / width))));
  const residentClearance = searching ? new Uint8Array(world.width * world.height) : null;
  const lairs = [];
  // Mark the same one-tile Chebyshev clearance once, so checking a new
  // hunt site does not scan the whole roster for every candidate tile.
  const reserveResident = (x, y) => {
    if (!searching) return;
    const left = Math.max(0, x - 1), right = Math.min(world.width, x + 2);
    for (let row = Math.max(0, y - 1); row < Math.min(world.height, y + 2); row++) {
      residentClearance.fill(1, world.idx(left, row), world.idx(right, row));
    }
  };
  if (searching) for (const n of game.npcs) {
    reserveResident(n.spawnX, n.spawnY);
    if (n.def.boss) lairs.push({ x: n.spawnX, y: n.spawnY });
  }
  const blocked = (x, y) => world.isBlocked(x, y) && (expansion || !isExtraTree(world.objectAt(x, y)));

  // Melee players need room to reach either side of a boss, and all players
  // need a few clear steps to dodge a telegraph.
  function hasRoom(x, y, steps) {
    return DIRECTIONS.every(([dx, dy]) => {
      for (let i = 1; i <= steps; i++) {
        const nx = x + dx * i, ny = y + dy * i;
        if (blocked(nx, ny) || !world.stepOk(nx - dx, ny - dy, nx, ny)) return false;
      }
      return true;
    });
  }

  function findSite(id, x, y, zone, boss, compact = false) {
    const at = world.authoredTile({ x, y });
    // A crowded district or narrow beach may need a smaller clearing.
    // Extend the search across the same district, never into another habitat.
    const area = expansion && (summit || compact || boss) && world.zones.find(z => z.name === zone);
    // Some authored shore tiles move across a district boundary on the
    // north-up map. Start inside the requested hunting ground in either atlas.
    if (summit && area) {
      at.x = Math.max(area.x0, Math.min(area.x1, at.x));
      at.y = Math.max(area.y0, Math.min(area.y1, at.y));
    }
    const radius = area ? Math.max(at.x - area.x0, area.x1 - at.x, at.y - area.y0, area.y1 - at.y) : 24;
    const gap = compact ? 2 : boss ? 7 : 5;
    let reserve = null, reserveExits = 0;
    for (let r = 0; r <= radius; r++) {
      for (let dy = -r; dy <= r; dy++) {
        // Visit the perimeter in row order, jumping directly between sides.
        const stride = Math.abs(dy) === r ? 1 : 2 * r;
        const y = at.y + dy;
        for (let dx = -r; dx <= r; dx += stride) {
          const x = at.x + dx;
          if (world.zoneAt(x, y)?.name !== zone || !HUNT_GROUND.includes(world.terrainAt(x, y))) continue;
          const object = world.objectAt(x, y);
          if (blocked(x, y) || (object && (expansion || !isExtraTree(object)))) continue;
          if (expansion && (!reachable[world.idx(x, y)] || world.gatheringNodeAtOrigin(x, y)
            || !canInhabit(world, id, x, y))) continue;
          if (world.towns.some(([left, top, right, bottom]) => x >= left - 3 && x <= right + 3 && y >= top - 3 && y <= bottom + 3)
            || stations.some((p) => distanceFrom(x, y, p) <= (compact ? 3 : 9))
            || residentClearance[world.idx(x, y)]
            || lairs.some((p) => distanceFrom(x, y, p) <= (compact ? 5 : boss ? 12 : 9))) continue;
          // Keep a reachable alternative on tight shores. Bosses still need
          // two ways out, just as in the main habitat pass.
          if (compact && (!reserve || (summit && reserveExits < DIRECTIONS.length))) {
            const exits = DIRECTIONS.filter(([dx, dy]) => !blocked(x + dx, y + dy)
              && world.stepOk(x, y, x + dx, y + dy));
            if (exits.length >= (boss ? 2 : 1) && exits.length > reserveExits) {
              reserve = { x, y };
              reserveExits = exits.length;
            }
          }
          if (!hasRoom(x, y, boss && !compact ? LAIR_CLEARANCE : 1)) continue;
          if (expansion ? world.objectsIn(x - gap, y - gap, x + gap, y + gap).some(o => o.def.skill && !o.wild)
            : workSites.some((p) => distanceFrom(x, y, p) <= gap)) continue;
          return { x, y };
        }
      }
    }
    return expansion && !compact ? findSite(id, x, y, zone, boss, true) : reserve;
  }

  function put(npcId, x, y, zone, boss = false) {
    const at = step.pick(() => findSite(npcId, x, y, zone, boss));
    if (!at) return;
    const radius = boss ? LAIR_CLEARANCE : 1;
    if (!expansion) for (const tree of world.objectsIn(at.x - radius, at.y - radius, at.x + radius, at.y + radius)) {
      if (isExtraTree(tree)) world.removeObject(tree);
    }
    const wander = summit ? (boss ? 0 : 1) : WANDER;
    const npc = game.spawnNpc(npcId, at.x, at.y, { wander, overworld: !boss });
    if (summit && !boss) {
      // Ordinary district levels were settled earlier. Register these
      // fixed-level packs without moving a single existing training band.
      const def = getNpc(npcId);
      const kinds = game.regionalMonsters.get(zone) || new Map();
      kinds.set(npcId, def);
      game.regionalMonsters.set(zone, kinds);
      game.firstHabitat.set(npcId, def);
      npc.setHomeProfile(def);
    }
    world.npcSpawns.push({ npcId, ...at, wander });
    reserveResident(at.x, at.y);
    if (boss) lairs.push(at);
  }

  // A separate final step leaves the parade, stations, woodland and all
  // saved resource coordinates intact. Older recordings lack this step, so
  // only these lairs need a fresh search. The published island replays it.
  if (summit) {
    for (const b of SUMMIT_BOSSES) put(b.id, ...b.site, b.zone, true);
    // Give each species a first choice before filling out small groups.
    for (const side of [0, -1, 1]) for (const m of SUMMIT_MONSTERS) {
      put(m.id, m.site[0] + side * 3, m.site[1] + side * 2, m.zone);
    }
    return;
  }
  // Run after the last harvest placements, so even the new lairs cannot
  // displace earlier encounters, thinning choices or saved gathering sites.
  if (parade) {
    for (const b of PARADE_BOSSES) put(b.id, ...b.site, b.zone, true);
    for (const m of PARADE_MONSTERS) put(m.id, ...m.site, m.zone);
    return;
  }
  for (const b of WILDLIFE_BOSSES) if (b.hunt && !!b.expansion === expansion) put(b.id, ...b.site, b.zone, true);
  for (const w of WILDLIFE) {
    if (!w.hunt || !!w.expansion !== expansion) continue;
    for (const [i, [id]] of w.forms.entries()) {
      for (const side of [-1, 1]) put(id, w.site[0] + i * 6, w.site[1] + side * 4, w.zone);
      if (expansion) put(fieldMonsterId(id), w.site[0] + i * 6 + 10, w.site[1], w.zone);
    }
  }
  if (expansion) {
    // Reserve boss clearings first. One home per species keeps the new
    // encounters sparse even on small islands and crowded shorelines.
    for (const b of MONSOON_BOSSES) put(b.id, ...b.site, b.zone, true);
    for (const m of MONSOON_MONSTERS) put(m.id, ...m.site, m.zone);
  }
}
