// World bosses can drop an upgraded gathering tool once their level reaches
// the tool's actual life skill requirement. Bronze and craft-only tools stay out.
//
// Kept out of game.js: rollDrops calls bossToolDrop once per kill. Rolls use
// their own generator, so they never shift Math.random (the seeded tests
// depend on its sequence).

import { TOOL_TIERS, TOOL_KINDS, toolId } from '../data/tooltiers.js';
import { combatDropChance, rewardLevel } from '../data/combatDrops.js';
import { isWorldBoss } from './mastery.js';
import { mulberry32 } from './pets.js';

// A switch for the test suite (tests/seed.mjs turns it off, so tests that count
// a boss's loot aren't moved by a tool; bosstools.test.mjs turns it on).
export const BOSS_TOOLS = { on: true };
export const BOSS_TOOL_CHANCE = combatDropChance(0.35);
let roll = mulberry32((Date.now() ^ 0x1b873593) >>> 0);
/** Swap the generator (tests). */
export function setBossToolRand(fn) { roll = fn; }

/** The best eligible metal, or -1 if the boss has not reached iron. */
export function bossToolTier(level) {
  return TOOL_TIERS.findLastIndex((tier, i) => i > 0 && !tier.craftOnly && tier.level <= level);
}

// Reuse the same eligible pool for a real kill and its Codex entry.
// Browsing the Codex must never consume a random roll.
const pools = [];
function toolPool(npc) {
  if (!isWorldBoss(npc)) return null;
  const tier = bossToolTier(rewardLevel(npc.def));
  if (tier < 0) return null;
  return pools[tier] ??= TOOL_KINDS.map(kind => toolId(kind.tag, tier));
}

export function bossToolChances(def) {
  const pool = toolPool({ def });
  if (!pool) return [];
  return pool.map(id => ({ id, min: 1, max: 1, chance: BOSS_TOOL_CHANCE / pool.length, bossTool: true }));
}

/** A loot entry [id, qty, rarity] for a world boss's tool drop, or null. */
export function bossToolDrop(npc) {
  if (!BOSS_TOOLS.on) return null;
  const pool = toolPool(npc);
  if (!pool || roll() >= BOSS_TOOL_CHANCE) return null;
  return [pool[Math.floor(roll() * pool.length)], 1, 'epic'];
}
