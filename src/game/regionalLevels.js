import { getNpc, monsterAtLevel } from '../data/npcs.js';
import { trainingBand } from '../data/trainingBands.js';

// Only the finished terrain knows where a pack lives. Keeping its home tile
// preserves water access, protected routes, quest destinations and saved fights.
// Group by species so duplicate spawns and champion rolls never weight the scale.
export function installRegionalLevels(game) {
  const groups = new Map();
  for (const n of game.npcs) {
    if (!n.def.attackable || n.def.boss || n.def.fixed || n.temporary || n.ally || n.wave || n.rqFoe || n.loreGuard) continue;
    const zone = game.world.zoneAt(n.spawnX, n.spawnY);
    if (!trainingBand(zone)) continue;
    if (!groups.has(zone)) groups.set(zone, new Map());
    const kinds = groups.get(zone);
    if (!kinds.has(n.npcId)) kinds.set(n.npcId, []);
    kinds.get(n.npcId).push(n);
  }

  game.regionalMonsters = new Map();
  game.firstHabitat = new Map();
  for (const [zone, kinds] of groups) {
    const { lo, hi } = trainingBand(zone);
    const defs = new Map();
    game.regionalMonsters.set(zone.name, defs);
    // Preserve the local ordering of young, adult and elder ranks. Field
    // forms share a level with their parent while keeping their own stats.
    const levels = [...new Set(Array.from(kinds.keys(), id => getNpc(id).level))].sort((a, b) => a - b);
    const scaled = new Map(levels.map((level, i) => [level, lo + Math.round((hi - lo) * i / Math.max(1, levels.length - 1))]));
    for (const [id, pack] of kinds) {
      const base = getNpc(id);
      // Keep the level-three rats and level-five goblins on the tutorial route.
      const level = zone.name === 'Bukit Timah' ? Math.max(lo, Math.min(hi, base.level)) : scaled.get(base.level);
      const def = monsterAtLevel(id, level, zone.name);
      defs.set(id, def);
      if ((game.firstHabitat.get(id)?.level ?? Infinity) > level) game.firstHabitat.set(id, def);
      for (const n of pack) n.setHomeProfile(def);
    }
  }
}

export function regionalMonster(game, id, regionName) {
  const def = regionName ? game?.regionalMonsters?.get(regionName)?.get(id) : game?.firstHabitat?.get(id);
  return def || getNpc(id);
}

// Home populations don't change on each death or champion roll. Build the
// guide once per world and use the same strength for map and travel choices.
const trainingByWorld = new WeakMap();
export function trainingSpots(game) {
  const profiles = game?.regionalMonsters;
  if (!profiles) return [];
  if (trainingByWorld.has(profiles)) return trainingByWorld.get(profiles);
  const spots = [];
  for (const z of game.world.zones) {
    const defs = profiles.get(z.name);
    if (!defs?.size) continue;
    // Summit packs share a district with the ordinary residents but have
    // their own recommendations. Keep its old level range and quartiles.
    const groups = new Map();
    for (const [id, def] of defs) {
      const key = def.summitGround || '';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(id);
    }
    for (const [ground, ids] of groups) {
      ids.sort((a, b) => defs.get(a).level - defs.get(b).level);
      if (ground) {
        const lo = defs.get(ids[0]).level, hi = defs.get(ids.at(-1)).level;
        spots.push({ region: z.name, ground, ids, lo, hi, label: lo.toLocaleString('en-SG') + '–' + hi.toLocaleString('en-SG'),
          wild: !!z.wilderness, optional: !!z.wilderness, p25: lo, p75: hi });
        continue;
      }
      const quartile = f => defs.get(ids[Math.round((ids.length - 1) * f)]).level;
      spots.push({ region: z.name, ...trainingBand(z), wild: !!z.wilderness, ids,
        // Reaching the Wraith Run course also takes you through Pulau Hantu.
        optional: !!z.wilderness || z.name === 'Wraith Run, Pulau Hantu',
        p25: quartile(.25), p75: quartile(.75) });
    }
  }
  spots.sort((a, b) => a.lo - b.lo);
  trainingByWorld.set(profiles, spots);
  return spots;
}

// Stay in the current district while its packs are still worth fighting.
// Between districts, continue at the top of the previous one. Never send
// players into the Wilderness or beyond auto battle's upper limit.
export function bestSpotsFor(game, level, n = 5) {
  const all = trainingSpots(game);
  const spots = all.filter(s => !s.optional && s.lo <= level);
  if (!spots.length) return [];
  const here = game.world.zoneAt(game.player.x, game.player.y)?.name;
  const lo = Math.min(Math.floor(level * .75), Math.floor(all.at(-1).hi * .85));
  const hi = level + Math.min(20, Math.floor(level / 4));
  const out = [];
  for (const s of spots.reverse()) {
    if (s.hi < lo) continue;
    const defs = game.regionalMonsters.get(s.region);
    const near = s.ids.filter(id => defs.get(id).level >= lo && defs.get(id).level <= hi);
    if (!near.length) continue;
    const spot = { ...s, near };
    if (here === s.region && out[0]?.region !== here) out.unshift(spot);
    else out.push(spot);
  }
  return out.slice(0, n);
}
