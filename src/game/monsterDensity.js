import { placementStep } from './bakedPlacements.js';
import { naturalSpawn } from './npc.js';

const REDUCTION = 0.25;

// Score the final habitats, after towns, work sites and quest givers have
// settled. Never use the random champion roll to decide which home survives.
function chooseSpawns({ world, npcs }) {
  const regions = new Map(), homes = new Map();
  for (const n of npcs) {
    if (!n.def.attackable || n.def.boss || n.temporary || n.ally || n.rqFoe || n.loreGuard) continue;
    homes.set(world.idx(n.spawnX, n.spawnY), n);
  }
  world.npcSpawns.forEach(({ x, y, npcId, opts }, index) => {
    const tile = world.idx(x, y), n = homes.get(tile);
    if (!n || n.npcId !== npcId || y >= world.mapHeight) return;
    const zone = world.zoneAt(x, y);
    if (zone?.instance) return;
    let region = regions.get(zone?.name);
    if (!region) regions.set(zone?.name, region = { count: 0, species: new Map(), candidates: [] });
    region.count++;
    // Keep hand-placed wildlife, the starter pens and scripted fights.
    const settings = n._spawnOpts || opts;
    if (n.def.fixed || n.def.noDice || n.def.fieldParent || settings?.statMul ||
      settings?.chatter || settings?.ignoreLevelGate) return;

    let group = region.species.get(npcId);
    if (!group) region.species.set(npcId, group = { total: 0, natural: 0, cuts: 0 });
    const natural = naturalSpawn(n);
    group.total++;
    if (natural) group.natural++;
    let crowd = 0;
    for (let b = y - 3; b <= y + 3; b++) for (let a = Math.max(0, x - 3); a <= Math.min(world.width - 1, x + 3); a++) {
      if (homes.has(world.idx(a, b))) crowd++;
    }
    region.candidates.push({ index, x, y, tile, group, natural, crowd });
  });

  const removed = [], nearby = new Set();
  for (const { count, candidates } of regions.values()) {
    let remaining = Math.round(count * REDUCTION);
    // Spread cuts across packs before taking another from the same cluster.
    // Break ties by tile, independently of the order NPCs entered the roster.
    candidates.sort((a, b) => b.crowd - a.crowd || a.tile - b.tile);
    for (const spread of [true, false]) {
      for (const c of candidates) {
        if (!remaining) break;
        // An isolated spawn should outlast even the second cut in a pack.
        if (c.removed || (spread && (c.crowd === 1 || nearby.has(c.tile)))) continue;
        const g = c.group;
        // Leave at least two of each local type where possible, at least
        // half of larger groups and a source that can still roll champions.
        if (g.cuts >= Math.min(g.total - 2, Math.floor(g.total / 2)) || (c.natural && g.natural <= 1)) continue;
        g.cuts++;
        if (c.natural) g.natural--;
        c.removed = true;
        removed.push(c.index);
        remaining--;
        if (spread) for (let b = c.y - 2; b <= c.y + 2; b++) {
          for (let a = Math.max(0, c.x - 2); a <= Math.min(world.width - 1, c.x + 2); a++) nearby.add(world.idx(a, b));
        }
      }
    }
  }
  return removed;
}

// Run once, last. Earlier placement recordings refer to original NPC indices.
// The published map only replays the selected spawn indices. The live roster
// also includes extra characters, so match it by home tile and species.
export function reduceMonsterDensity(game) {
  const { world } = game;
  const indices = placementStep(world, 'monsterDensity').pick(() => chooseSpawns(game));
  if (!indices?.length) return;
  const retired = new Map();
  for (const i of indices) {
    const { x, y, npcId } = world.npcSpawns[i];
    retired.set(world.idx(x, y), npcId);
  }
  world.npcSpawns = world.npcSpawns.filter(s => retired.get(world.idx(s.x, s.y)) !== s.npcId);
  game.npcs = game.npcs.filter(n => retired.get(world.idx(n.spawnX, n.spawnY)) !== n.npcId);
}
