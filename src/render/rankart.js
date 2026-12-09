// Monster rank badges (December artwork part 4, sheet RK-1): one small round
// badge per name prefix, Young to Divine (MONSTER_RANKS in data/npcs.js). Every
// rank of a species wears the same painting, so a Dire Rat shows its badge before
// its name (the hover line, the battle bar and the Monster Codex) to tell it
// from a Young Rat at a glance.
import { MONSTER_RANKS } from '../data/npcs.js';

/** The badge keys, weakest first, in lock-step with assets/icons/rank-*.webp. */
export const RANK_BADGES = MONSTER_RANKS.map((p) => p.toLowerCase());
export const rankBadgeSrc = (rank) => `assets/icons/rank-${rank}.webp`;
const rankName = (rank) => rank.charAt(0).toUpperCase() + rank.slice(1);

/** A rank's badge as a small inline picture (about 1.1em tall, styles/main.css),
 *  or '' for none. The name beside it already says the rank, so screen readers
 *  skip it; a picture that can't load takes itself away. */
export function rankBadgeHTML(rank, cls = '') {
  if (!RANK_BADGES.includes(rank)) return '';
  return `<img class="rank-badge${cls ? ` ${cls}` : ''}" src="${rankBadgeSrc(rank)}" alt="" title="${rankName(rank)}" draggable="false" onerror="this.remove()" />`;
}
