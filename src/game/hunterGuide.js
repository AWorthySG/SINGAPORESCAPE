// One optional personal hunting goal. Its region is a preferred habitat,
// never a gate on earning progress. The award path in culling.js records
// exactly what the player received, including partial XP at the level cap.
import { getNpc } from '../data/npcs.js';
import { maxXpFor } from '../data/xp.js';
import { combatDropChance, rewardLevel } from '../data/combatDrops.js';
import { gearRetention, minimumDropLevel } from '../data/dropEquipment.js';
import { chebyshev } from '../core/utils.js';
import { CODEX_IDS } from './codex.js';
import { cullHunterBase, hunterGoods, hunterXpMult, isHunterTarget } from './culling.js';
import { previewXpRate } from './playbalance.js';

export const HUNT_SIZES = [5, 15, 30];

export function readHunterGoal(raw) {
  if (!raw || !CODEX_IDS.includes(raw.id) || getNpc(raw.id).boss) return null;
  const { id, region, level, target, count, xp, items } = raw;
  if (typeof region !== 'string' || !region.trim() || region.length > 120 ||
      !Number.isSafeInteger(level) || level < 1 || !HUNT_SIZES.includes(target) ||
      !Number.isInteger(count) || count < 0 || count > target ||
      !Number.isFinite(xp) || xp < 0 || !Number.isSafeInteger(items) || items < 0) return null;
  return { id, region, level, target, count, xp, items };
}

// Match Skills.addXp's ordinary (non-resource) source. Calling timeMult
// from a preview would spend rested time just by looking at the guide.
export function hunterKillXp(game, level) {
  const { skills } = game;
  const base = skills.xpAtLevel('hunter', cullHunterBase(level) * hunterXpMult(game));
  const timeMult = skills.timeMult
    ? previewXpRate(game, 'hunter', 1) * (game.gathering?.xpMult('hunter') ?? 1) : 1;
  const before = skills.xp.hunter;
  return Math.max(0, Math.min(maxXpFor('hunter', skills), before + base * timeMult) - before);
}

export function hunterExtras(site) {
  const def = site.spawns[0].def;
  return hunterGoods(def, site.id)
    .filter(g => minimumDropLevel(g.id) <= rewardLevel(def))
    .map(g => ({ ...g, chance: combatDropChance(g.chance * gearRetention(g.id), g.id) }))
    .filter(g => g.chance > 0);
}

// Real spawns can have very different levels from the base species. Group
// by level as well as habitat and use home tiles even when creatures roam.
export function hunterSites(game, species) {
  const groups = new Map();
  if (!game.culling) return [];
  for (const npc of game.npcs || []) {
    if (species && species !== npc.npcId) continue;
    if (!isHunterTarget(npc) || npc.rqFoe || npc.loreGuard || npc.ally || npc.worldBoss) continue;
    const zone = game.world.zoneAt(npc.spawnX ?? npc.x, npc.spawnY ?? npc.y);
    if (!zone?.name || zone.instance) continue;
    const id = npc.npcId, level = npc.def.level || 1;
    const key = id + ':' + level + ':' + zone.name;
    if (!groups.has(key)) groups.set(key, {
      id, level, name: getNpc(id).name, region: zone.name, wilderness: !!zone.wilderness, spawns: [],
    });
    groups.get(key).spawns.push(npc);
  }
  return [...groups.values()];
}

export function hunterSpot(game, site) {
  let live = 0, nearest = null;
  for (const npc of site.spawns) {
    if (!isHunterTarget(npc) || npc.npcId !== site.id || (npc.def.level || 1) !== site.level) continue;
    const up = !!npc.alive;
    if (up) live++;
    if (!up && nearest?.up) continue;
    const x = up ? npc.x : npc.spawnX ?? npc.x;
    const y = up ? npc.y : npc.spawnY ?? npc.y;
    const distance = chebyshev(game.player.x, game.player.y, x, y);
    if (!nearest || (up && !nearest.up) || distance < nearest.distance)
      nearest = { x, y, distance, up, champion: up && !!npc.champion };
  }
  return nearest && { ...nearest, live };
}

export const sameSite = (a, b) =>
  !!a && !!b && a.id === b.id && a.level === b.level && a.region === b.region;

export function setHunterGoal(game, site, target) {
  if (!site) {
    game.hunterGoal = null;
  } else {
    if (!HUNT_SIZES.includes(target) || !hunterSites(game, site.id).some(s => sameSite(site, s))) return false;
    const goal = readHunterGoal({ ...site, target, count: 0, xp: 0, items: 0 });
    if (!goal) return false;
    game.hunterGoal = goal;
  }
  game.saveSoon = true;
  game.bus.emit('huntergoal');
  return true;
}

