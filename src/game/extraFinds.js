import { CHEST_GEMS, CHEST_RATE, DIVE_SPOTS, chestClue } from '../data/diving.js';
import { TRAIL_SETS } from '../data/hiddenTrails.js';
import { LANDINGS } from '../data/islandlife.js';
import { LUCKY_RATE, LUCKY_XP_MULT } from './gathering.js';
import { TRAIL_BOOST, TRAIL_XP } from './hiddenTrails.js';
import { COVE_FIND, COVE_FIND_XP } from './islandlife.js';
import { islandRunXp } from './islandxp.js';
import { gatherSources } from './skillguide.js';
import { GEM_TABLE } from './skilling.js';

// These finds are rolled separately from a site's normal drops. Only the
// lucky cache pays extra XP, once for the entire cache regardless of quantity.
export function extraFinds(game, skill) {
  const rows = [];
  const add = (id, level, source, note, unit, xp = 0) => rows.push({ id, level, source, note, unit, xp, bonus: true });
  let loot;
  switch (skill) {
    case 'diving': loot = [['seed_pearl', '1–3 per find']]; break;
    case 'archaeology': loot = [['old_coin', '3–10 per find']]; break;
    case 'hunter': loot = [['feather', '10–30 per find']]; break;
    case 'woodcutting': loot = [['birds_nest', '1 per find']]; break;
    case 'mining': loot = GEM_TABLE.map(gem => [gem.id, 'One random gem per find']); break;
    default: return rows;
  }

  // The catalogue shows the first available site's payout. A cache at a
  // later site uses that site's base XP, without night or specialty bonuses.
  const first = gatherSources().find(s => s.skill === skill);
  const base = Math.round(first.xp * LUCKY_XP_MULT);
  const xp = game?.skills?.xpAtLevel?.(skill, base, 'resource') ?? base;
  for (const [id, yieldText] of loot) {
    add(id, first.level, 'Lucky find', `${yieldText} · 1 in ${LUCKY_RATE} before streak bonuses · XP shown for ${first.spot || first.name}, varies by site`, 'per cache', xp);
  }

  if (skill === 'diving') {
    const total = CHEST_GEMS.reduce((sum, gem) => sum + gem.weight, 0);
    for (const { id, weight } of CHEST_GEMS) {
      add(id, DIVE_SPOTS[0].level, 'Sunken chest', `${100 * weight / total}% of chests · 1 chest in ${CHEST_RATE} dives before gear and reef bonuses`, 'per chest');
    }
    const clues = new Map();
    for (const reef of DIVE_SPOTS) {
      const id = chestClue(reef.level);
      if (!clues.has(id)) clues.set(id, []);
      clues.get(id).push(reef);
    }
    for (const [id, reefs] of clues) {
      const range = reefs.length > 1 ? `${reefs[0].level}–${reefs.at(-1).level}` : reefs[0].level;
      add(id, reefs[0].level, `Sunken chest · Reef level ${range}`, 'Floats up beside you if you have no clue scroll or active trail', 'per chest');
    }
  }

  for (const trail of TRAIL_SETS[skill] || []) {
    add(trail.item, first.level, `Hidden Trails · ${trail.place}`, `Help a visitor for 1–2 keepsakes · The full set grants +${(TRAIL_XP - 1) * 100}% XP for ${TRAIL_BOOST} gathers`, 'per visit');
  }
  const find = COVE_FIND.find(f => f.skill === skill);
  if (find) add(find.item, 1, LANDINGS.cove.name, `${find.name} after charting the cove in Sailing`,
    'once', islandRunXp(game, skill, COVE_FIND_XP));
  return rows;
}
