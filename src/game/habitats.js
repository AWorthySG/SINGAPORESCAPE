// Place encounters on the finished terrain. The original seeded scatter also
// determines roads, work sites and pack sizes, so keep its random stream intact.
import { habitatOf } from '../data/habitats.js';
import { spawnDanger, spawnReach } from '../data/gatheringLayout.js';
import { NPCS } from '../data/npcs.js';
import { TERRAIN as T } from '../data/world.js';

const WATER_RANGE = { marine: 1, freshwater: 1, shore: 3, wetland: 5 };
export const waterRange = (id) => WATER_RANGE[habitatOf(id)] || 0;

// Tidal districts including the strait, the high-level southern coast and
// the Rift's sea edge. An inland fishing pond doesn't make a forest a reef.
const COAST = new Set([
  'Sentosa Beach', 'Pulau Ubin', 'Changi Coast', 'Marina Bay', 'Coney Island',
  'Pulau Hantu', 'The Wilderness', 'Tekong Badlands', 'Southern Islands',
  'The Shadow Rift', 'Tuas Docklands', 'Temasek Ruins', 'The Celestial Peaks', 'Punggol Waterway',
]);
const BANKS = new Set([...COAST, 'Sungei Buloh Wetlands']);
const WILDS = new Set(['Pulau Hantu', 'The Wilderness', 'The Shadow Rift', 'Tekong Badlands', 'Temasek Ruins']);
const ROCK = new Set(['The Wilderness', 'Temasek Ruins', 'The Celestial Peaks', 'Tekong Badlands', 'Tuas Docklands']);

// Chebyshev distance to an actual water cell. terrainAt returns WATER outside
// the map, so include only real tiles. Reuse this for path searches and AI.
const distances = new WeakMap();
function waterDistances(world) {
  const { width: w, terrain } = world;
  const old = distances.get(world);
  if (old && old.terrain === terrain) return old.d;
  const d = new Uint8Array(terrain.length).fill(255);
  for (let i = 0; i < d.length; i++) {
    if (terrain[i] === T.WATER) { d[i] = 0; continue; }
    const x = i % w;
    if (x) d[i] = Math.min(d[i], 1 + d[i - 1]);
    if (i >= w) d[i] = Math.min(d[i], 1 + d[i - w], x ? 1 + d[i - w - 1] : 255, x + 1 < w ? 1 + d[i - w + 1] : 255);
  }
  for (let i = d.length - 1; i >= 0; i--) {
    if (!d[i]) continue;
    const x = i % w;
    if (x + 1 < w) d[i] = Math.min(d[i], 1 + d[i + 1]);
    if (i + w < d.length) d[i] = Math.min(d[i], 1 + d[i + w], x ? 1 + d[i + w - 1] : 255, x + 1 < w ? 1 + d[i + w + 1] : 255);
  }
  distances.set(world, { terrain, d });
  return d;
}

export function nearWater(world, x, y, range) {
  if (!world.inBounds(x, y)) return false;
  if (world.terrain) return waterDistances(world)[y * world.width + x] <= range;
  for (let j = y - range; j <= y + range; j++) for (let i = x - range; i <= x + range; i++) {
    if (world.inBounds(i, j) && world.terrainAt(i, j) === T.WATER) return true;
  }
  return false;
}

function districtFits(kind, name) {
  if (kind === 'marine') return COAST.has(name);
  if (kind === 'shore') return BANKS.has(name);
  return true;
}

// Encounters need a walkable anchor so a melee character can reach them.
// Water creatures use the very edge of the water, crabs can climb the beach.
function fits(kind, t, zone, distance, x, y, cover) {
  if (t === T.WATER || t === T.WOOD || t === T.PATH) return false;
  const name = zone?.name;
  // These districts have inland lakes as well as a ragged outer coast
  // (5–14 tiles deep in world.js). Only the coast supports marine life.
  if (kind === 'marine') {
    if (distance !== 1 || !COAST.has(name)) return false;
    if (name === 'Punggol Waterway') return y <= zone.y0 + 15 || x >= zone.x1 - 15;
    if (name === 'Pulau Ubin') return y <= zone.y0 + 15 || x <= zone.x0 + 5;
    if (name === 'Temasek Ruins') return y >= zone.y1 - 15;
    if (name === 'The Celestial Peaks') return y >= zone.y1 - 15 || x >= zone.x1 - 15;
    if (name === 'The Shadow Rift' || name === 'Tekong Badlands' || name === 'Coney Island') {
      return Math.min(y - zone.y0, zone.y1 - y, x - zone.x0, zone.x1 - x) <= 10;
    }
    return true;
  }
  if (WATER_RANGE[kind]) return distance <= WATER_RANGE[kind] && districtFits(kind, name);
  switch (kind) {
    case 'forest': return t === T.GRASS || t === T.DARKGRASS;
    case 'meadow': return t === T.GRASS || t === T.DARKGRASS || t === T.SAND;
    case 'sand': return t === T.SAND;
    case 'stone': return t === T.STONE || ROCK.has(name) || !!(cover & OUTCROP);
    case 'wilds': return t === T.DARKGRASS || WILDS.has(name) || !!(cover & SHADE);
    case 'settlement': return t !== T.DARKGRASS || WILDS.has(name);
    case 'sky': return true;
    default: return false;
  }
}

// Quarry floors are sand on the original map. Use the actual seams and
// boulders as well as stone terrain, and the shade of the existing canopy.
const OUTCROP = 1, SHADE = 2;
const coverMaps = new WeakMap();
function naturalCover(world) {
  if (coverMaps.has(world)) return coverMaps.get(world);
  const w = world.width, h = world.mapHeight, cover = new Uint8Array(w * h);
  for (const o of world.objects || []) {
    const bit = o.def.type === 'rock' ? OUTCROP : o.def.type === 'tree' || o.objId === 'forest_tree' ? SHADE : 0;
    if (!bit || o.wild) continue;
    const r = bit === OUTCROP ? 5 : 3;
    for (let y = Math.max(0, o.y - r); y <= Math.min(h - 1, o.y + r); y++) {
      for (let x = Math.max(0, o.x - r); x <= Math.min(w - 1, o.x + r); x++) cover[y * w + x] |= bit;
    }
  }
  coverMaps.set(world, cover);
  return cover;
}

export function canInhabit(world, id, x, y) {
  const kind = habitatOf(id);
  if (!kind || !world.inBounds(x, y)) return false;
  const distance = WATER_RANGE[kind] && nearWater(world, x, y, WATER_RANGE[kind]) ? 1 : Infinity;
  return fits(kind, world.terrainAt(x, y), world.zoneAt(x, y), distance, x, y, naturalCover(world)[y * world.width + x]);
}

// Preserve the protected routes chosen by gatheringLayout and trainingSites.
// Use an integral image so checking the whole aggro square costs four reads.
function protectedApproaches(world) {
  const { width: w, mapHeight: h } = world, stride = w + 1;
  const danger = spawnDanger(w, h, world.npcSpawns);
  const sums = new Uint32Array(stride * (h + 1));
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) {
      if (!danger[y * w + x]) row++;
      sums[(y + 1) * stride + x + 1] = sums[y * stride + x + 1] + row;
    }
  }
  return (x, y, r) => {
    const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1);
    const y0 = Math.max(0, y - r) * stride, y1 = Math.min(h, y + r + 1) * stride;
    return sums[y1 + x1] - sums[y0 + x1] - sums[y1 + x0] + sums[y0 + x0] > 0;
  };
}

// Move a spawn and its monster to their new ground (and calm it there when
// the ground is a protected approach), the same whether the tile was just
// searched for or comes from a prepared island.
function moveToHabitat(s, npc, x, y, guarded) {
  if (guarded) {
    // Keep the species' original alignment and bounty eligibility.
    s.opts = { ...s.opts, aggressive: false, tamed: true, habitatOnly: !s.opts };
    npc._spawnOpts = s.opts;
    npc.def = { ...npc.def, aggressive: false, aggroRange: 0 };
    if (npc._normalMonsterBase) npc._normalMonsterBase = { ...npc._normalMonsterBase, aggressive: false, aggroRange: 0 };
  }
  npc.x = npc.tx = npc.spawnX = s.x = x;
  npc.y = npc.ty = npc.spawnY = s.y = y;
}

// The field encounter pass has already flood-filled from the player, MRT and
// ferry landings, accounting for cliffs, towns, objects and the training sites.
// `step` (bakedPlacements.js, the field encounters' step) records or replays
// which spawns move and where; replaying needs none of the search's set-up.
export function settleHabitats(game, setup, step) {
  const { world } = game, { width: w, mapHeight: h, terrain, spawnPoint: start } = world;
  if (step?.replaying) {
    // canInhabit and nearWater keep reading these maps afterwards: make them
    // from the world as it stands now, as the search would have.
    waterDistances(world);
    naturalCover(world);
    const order = step.pick() || [];
    for (let k = 0; k < order.length; k += 2) {
      const to = step.pick();
      if (to === null) continue;
      const tile = to >> 1;
      moveToHabitat(world.npcSpawns[order[k]], game.npcs[order[k + 1]], tile % w, Math.floor(tile / w), !!(to & 1));
    }
    return;
  }
  const { pools, reachable, taken, protectedGround, beginnerGround } = setup;
  const distance = waterDistances(world), cover = naturalCover(world);
  const protectedAt = protectedApproaches(world);
  const homes = new Map();
  const lairs = new Uint8Array(w * h);
  function reserveLair(x, y) {
    for (let j = Math.max(0, y - 7); j <= Math.min(h - 1, y + 7); j++) {
      lairs.fill(1, j * w + Math.max(0, x - 7), j * w + Math.min(w, x + 8));
    }
  }
  game.npcs.forEach((n, k) => {
    const i = world.idx(n.spawnX, n.spawnY);
    taken[i] = 1;
    if (n.def.boss) reserveLair(n.spawnX, n.spawnY);
    if (n.def.attackable) homes.set(i, k);
  });

  // Index only the combinations a misplaced animal actually needs.
  const candidates = new Map();
  function sites(zone, kind) {
    const key = zone.name + ':' + kind;
    if (!candidates.has(key)) {
      const allowed = (pools.get(zone.name) || []).filter((i) => !taken[i] && !protectedGround[i]
        && i < w * h && fits(kind, terrain[i], zone, distance[i], i % w, Math.floor(i / w), cover[i]));
      candidates.set(key, allowed);
    }
    return candidates.get(key);
  }

  const moves = [];
  world.npcSpawns.forEach((s, spawn) => {
    const i = world.idx(s.x, s.y), roster = homes.get(i), npc = game.npcs[roster];
    if (!npc || npc.npcId !== s.npcId || npc.def.fixed) return;
    const kind = habitatOf(s.npcId), zone = world.zoneAt(s.x, s.y);
    if (!kind || !zone || (reachable[i] && fits(kind, terrain[i], zone, distance[i], s.x, s.y, cover[i]))) return;
    // Preserve the scripted training pens and town encounters.
    if (!WATER_RANGE[kind] && (s.opts?.statMul || zone.name === 'Kampong Glam' || zone.name === 'Chinatown')) return;
    const priority = npc.def.boss ? 0 : npc.def.fieldParent ? 1 : npc.def.zone === zone.name ? 2 : 3;
    moves.push({ s, npc, kind, zone, priority, spawn, roster });
  });
  // Give lairs and the one-per-district field forms first choice of shoreline.
  moves.sort((a, b) => a.priority - b.priority || (WATER_RANGE[a.kind] || 10) - (WATER_RANGE[b.kind] || 10));
  step?.pick(() => moves.flatMap(({ spawn, roster }) => [spawn, roster]));
  for (const { s, npc, kind, zone } of moves) {
    const def = NPCS[s.npcId], r = spawnReach(s);
    let best = null, score = Infinity;
    function search(z) {
      if (!districtFits(kind, z.name)) return;
      // Preserve the shape of a visiting pack when it moves to another coast.
      const dx = z.x0 - zone.x0, dy = z.y0 - zone.y0;
      for (const i of sites(z, kind)) {
        if (taken[i] || (beginnerGround[i] && def.level > 10)) continue;
        const x = i % w, y = (i - x) / w;
        const d = (x - s.x - dx) ** 2 + (y - s.y - dy) ** 2;
        if (d >= score || (def.level > 40 && Math.max(Math.abs(x - start.x), Math.abs(y - start.y)) <= 30)) continue;
        if (z.name === 'The Wilderness' && r && x < z.x0 + 8) continue;
        if (def.boss) {
          let exits = 0;
          for (const j of [i - w, i - 1, i + 1, i + w]) {
            const tx = j % w, ty = (j - tx) / w;
            if (!world.isBlocked(tx, ty) && world.stepOk(x, y, tx, ty)) exits++;
          }
          if (exits < 2) continue;
        }
        const guarded = r > 0 && protectedAt(x, y, r);
        // Prefer existing hunting grounds. On a protected fishing shore a
        // relocated creature waits to be challenged, like other work sites.
        const cost = d + (guarded ? 100000 : 0) + (lairs[i] ? (def.boss ? 50000 : 25) : 0);
        if (cost < score) { best = { x, y, guarded }; score = cost; }
      }
    }
    search(zone);
    // Unrestricted level-band visitors used to put sharks in Jurong and
    // Mandai. Move these packs to coasts of the same difficulty, never into
    // the starter district or across the Wilderness boundary by level alone.
    if (!best && !def.boss && !def.fieldParent && (WATER_RANGE[kind] || kind === 'sand' || kind === 'stone')) {
      const tier = def.tierLevel ?? def.level;
      for (const z of world.zones) {
        if (z !== zone && z.lo && tier >= z.lo && tier <= z.hi) search(z);
      }
      if (!best) {
        const home = world.zones.find((z) => z.name === def.zone);
        if (home && home !== zone) search(home);
      }
      // A low-tier visitor can run out of shoreline on a small island.
      // Move it up to the nearest safe coast, never a stronger monster down.
      if (!best && WATER_RANGE[kind]) {
        const higher = world.zones.filter((z) => z.lo > tier && !z.instance && !z.wilderness)
          .sort((a, b) => a.lo - b.lo);
        for (const z of higher) {
          search(z);
          if (best) break;
        }
      }
    }
    step?.pick(() => best ? (world.idx(best.x, best.y) << 1) + (best.guarded ? 1 : 0) : null);
    if (!best) continue;
    const { x, y, guarded } = best;
    if (def.boss) reserveLair(x, y);
    taken[world.idx(x, y)] = 1;
    moveToHabitat(s, npc, x, y, guarded);
  }
}
