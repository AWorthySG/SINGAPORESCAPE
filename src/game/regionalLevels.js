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
      // Keep the tutorial's level-one chickens, level-three rats and level-five goblins.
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
