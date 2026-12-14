import { getItem } from '../data/items.js';
import { DROP_QUALITY_TIERS } from '../data/combatDrops.js';

// Drop rarity, MapleStory style: rarer drops glow in their colour, shoot a
// light beam, linger a moment before flying to the pack, and get their own sound.
export const RARITY = {
  common:    { rank: 0, color: '#FFE79A', label: 'Common' },
  rare:      { rank: 1, color: '#5FAEE3', label: 'Rare' },
  epic:      { rank: 2, color: '#A66CFF', label: 'Epic' },
  legendary: { rank: 3, color: '#F5B82E', label: 'Legendary' },
};

/** Rarity of a drop. `source`: 'always' | 'table' | 'rare' (rare drop table) | 'clue'. */
export function dropRarity(id, source = 'table', { boss = false } = {}) {
  const it = getItem(id);
  const value = it.value || 0;
  if (source === 'rare') return value >= 5000 ? 'legendary' : 'epic';
  if (source === 'clue') return 'epic';
  if (source === 'always') return 'common';
  if (value >= 20000) return 'legendary';
  if (value >= 5000 || (boss && it.equip)) return 'epic';
  if (it.equip || value >= 1000) return 'rare';
  return 'common';
}

/** Ticks a drop sits on the ground before flying into the pack: rarer = longer, so you see it. */
export function lootDelay(rarity) { return [1, 2, 3, 4][RARITY[rarity]?.rank ?? 0]; }

// Gear quality: a new piece of gear can come out Fine, Superior, Epic,
// Legendary or Mythic. Quality belongs to that one copy (it is kept on the
// pack, bank and worn slot that holds it, see Inventory and Equipment) and
// multiplies the copy's stats: Fine +8%, Superior +16%, Epic +25%, Legendary
// +40%, Mythic +60%, on top of its gear type's mastery (see mastery.js). It
// has nothing to do with mastery itself.
// Each tier is much less likely than the one before, and the odds depend on
// who dropped it. The roll climbs a ladder of 15 steps, each next step less
// likely; the step reached picks the tier:
//   normal monster  28% climb at all, then each next step 1 in 2
//   champion        60% climb at all, then each next step 13 in 20
//   boss            always 2 steps or more, then each next step 7 in 10
// (The champion step was 3 in 5: 13 in 20 about doubles its Mythic odds, to
// roughly 1 in 80 a piece, while Fine..Epic barely move. Bosses are unchanged:
// with a dozen gear pieces a kill, half of all boss kills already bring a Mythic.)
export const QUALITY_RULES = {
  normal: { start: 0.278, from: 1, step: 0.5 },
  champion: { start: 0.6, from: 1, step: 0.65 },
  boss: { start: 1, from: 2, step: 0.7 },
  crafted: { start: 0.4, from: 1, step: 0.6 },
};
// Each tier: its label, drop rarity, the ladder step it starts at, the share
// it adds to the copy's stats (gain) and its colour in names and the chat.
export const QUALITY = {
  fine: { label: 'Fine', rarity: 'rare', step: 1, gain: 0.08, color: '#2e9e4f' },
  superior: { label: 'Superior', rarity: 'epic', step: 2, gain: 0.16, color: '#3a7bd5' },
  epic: { label: 'Epic', rarity: 'epic', step: 3, gain: 0.25, color: '#8b4fe0' },
  legendary: { label: 'Legendary', rarity: 'legendary', step: 5, gain: 0.40, color: '#d08a00' },
  mythic: { label: 'Mythic', rarity: 'legendary', step: 10, gain: 0.60, color: '#d6336c' },
};
/** The quality keys from the plainest up. */
export const QUALITY_ORDER = ['fine', 'superior', 'epic', 'legendary', 'mythic'];
/** A quality's place: -1 plain, 0 Fine .. 4 Mythic (for sorting copies, plainest first). */
export const qualityRank = (q) => QUALITY_ORDER.indexOf(q);
/** A saved quality, checked: a QUALITY key or null. */
export const validQuality = (q) => (typeof q === 'string' && QUALITY[q] ? q : null);
/** "Legendary Iron sword" (just the name for a plain copy). */
export function qualityName(id, q) {
  const name = getItem(id).name;
  return QUALITY[q] ? `${QUALITY[q].label} ${name}` : name;
}
/** The same, with the quality word in its colour (for tooltips; `esc` escapes the name). */
export function qualityNameHTML(id, q, esc = (s) => s) {
  const name = esc(getItem(id).name);
  return QUALITY[q] ? `<span class="q-word q-${q}" style="color:${QUALITY[q].color}">${QUALITY[q].label}</span> ${name}` : name;
}

/** How far up the quality ladder a drop climbs (0 = plain, up to 15). */
function qualityStep(start, lvl, step, rand) {
  if (rand() >= start) return 0;
  while (lvl < 15 && rand() < step) lvl++;
  return lvl;
}

export function rollQualityStep(source = 'normal', rand = Math.random) {
  const { start, from, step } = QUALITY_RULES[source] || QUALITY_RULES.normal;
  return qualityStep(start, from, step, rand);
}
/** The quality tier key for a ladder step ('fine' .. 'mythic'), or null. */
export function qualityKey(step) {
  if (!step) return null;
  return step >= 10 ? 'mythic' : step >= 5 ? 'legendary' : step >= 3 ? 'epic' : step >= 2 ? 'superior' : 'fine';
}
/** Roll the quality of a new copy: a QUALITY key, or null for a plain copy. */
export function rollQuality(source = 'normal', rand = Math.random, tier = Infinity) {
  const rolled = rollQualityStep(source, rand);
  // Preserve the roll, capping its result without a second chance. A lucky
  // first fight cannot grant a Mythic copy even of an entry-level item.
  for (let i = QUALITY_ORDER.length - 1; i >= 0; i--) {
    const key = QUALITY_ORDER[i];
    if (rolled >= QUALITY[key].step && tier >= DROP_QUALITY_TIERS[key]) return key;
  }
  return null;
}

export const canCraftQuality = (item) => !!item?.equip && !item.stackable && !item.tool;

/** Older recipes become easier to make well, up to 100 levels above their requirement. */
export function rollCraftQuality(level, recipeLevel, rand = Math.random) {
  const { start, from, step } = QUALITY_RULES.crafted;
  const mastery = Math.min(1, Math.max(0, (level - recipeLevel) / 100));
  return qualityKey(qualityStep(start + 0.45 * mastery, from, step + 0.06 * mastery, rand));
}

// Normal monsters drop gear much less often than before (bosses and champions
// are the place to farm it): this share of their gear rolls become something else.
export const NORMAL_GEAR_SKIP = 0.6;
