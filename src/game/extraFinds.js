import { CHEST_GEMS, CHEST_RATE, chestClue } from '../data/diving.js';
import { TRAIL_SETS } from '../data/hiddenTrails.js';
import { LANDINGS } from '../data/islandlife.js';
import { LUCKY_RATE, LUCKY_XP_MULT } from './gathering.js';
import { TRAIL_BOOST, TRAIL_XP } from './hiddenTrails.js';
import { COVE_FIND, COVE_FIND_XP } from './islandlife.js';
import { islandRunXp } from './islandxp.js';
import { gatherSources } from './skillguide.js';
import { GEM_TABLE } from './skilling.js';

function cachePreview(game, site, yieldText) {
  const base = Math.round(site.xp * LUCKY_XP_MULT);
  const xp = game?.skills?.xpAtLevel?.(site.skill, base, 'resource') ?? base;
  const note = `${yieldText} · 1 in ${LUCKY_RATE} before streak bonuses · XP shown for ${site.spot || site.name}, varies by site`;
  return { xp, note };
}

// Cached site lists are ordered by unlock level. A different map may
// have a later first eligible site, even for the same incidental find.
export function extraFindAt(game, method, site) {
  if (!site || site === method.sites[0]) return method;
  const preview = method.cacheYield ? cachePreview(game, site, method.cacheYield) : {};
  return { ...method, level: site.level, ...preview };
}

// These finds are rolled separately from a site's normal drops. Only the
// lucky cache pays extra XP, once for the entire cache regardless of quantity.
export function extraFinds(game, skill) {
  const rows = [];
  const add = (id, level, source, note, unit, xp = 0, sites = []) =>
    rows.push({ id, level, source, note, unit, xp, bonus: true, sites });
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
  const sites = gatherSources().filter(s => s.skill === skill);
  const first = sites[0];
  for (const [id, cacheYield] of loot) {
    rows.push({ id, level: first.level, source: 'Lucky find', unit: 'per cache', bonus: true, sites, cacheYield,
      ...cachePreview(game, first, cacheYield) });
  }

  if (skill === 'diving') {
    const total = CHEST_GEMS.reduce((sum, gem) => sum + gem.weight, 0);
    for (const { id, weight } of CHEST_GEMS) {
      add(id, first.level, 'Sunken chest', `${100 * weight / total}% of chests · 1 chest in ${CHEST_RATE} dives before gear and reef bonuses`, 'per chest', 0, sites);
    }
    const clues = new Map();
    for (const reef of sites) {
      const id = chestClue(reef.level);
      if (!clues.has(id)) clues.set(id, []);
      clues.get(id).push(reef);
    }
    for (const [id, reefs] of clues) {
      const range = reefs.length > 1 ? `${reefs[0].level}–${reefs.at(-1).level}` : reefs[0].level;
      add(id, reefs[0].level, `Sunken chest · Reef level ${range}`, 'Floats up beside you if you have no clue scroll or active trail', 'per chest', 0, reefs);
    }
  }

  for (const trail of TRAIL_SETS[skill] || []) {
    add(trail.item, first.level, `Hidden Trails · ${trail.place}`, `Help a visitor for 1–2 keepsakes · The full set grants +${(TRAIL_XP - 1) * 100}% XP for ${TRAIL_BOOST} gathers`, 'per visit', 0, sites);
  }
  const find = COVE_FIND.find(f => f.skill === skill);
  if (find) add(find.item, 1, LANDINGS.cove.name, `${find.name} after charting the cove in Sailing`,
    'once', islandRunXp(game, skill, COVE_FIND_XP));
  return rows;
}
