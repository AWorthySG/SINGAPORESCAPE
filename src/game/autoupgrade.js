import { CLASS_BY_ID, starterWeapon } from '../data/classes.js';
import { getItem } from '../data/items.js';
import { tryOn } from './gearscore.js';
import { MAX_ENCHANTS, STONE, WARD } from './mastery.js';
import { MAX_REFINE, SCROLL } from './refine.js';
import { bestFillOffer, lineWorth, quiet, refinePrice, refineStop, wornPieces } from './smartgear.js';
import { gainOf, worthState } from './statworth.js';

const AUTO_REFINE_OPTIONS = { target: MAX_REFINE, maxScrolls: Infinity, maxWards: 1, allowDowngrade: false };

function stillWorn(game, { id, slot, copy, quality }) {
  const eq = game.equipment;
  return eq.get(slot) === id && eq.copyIn(slot) === copy && eq.qualityIn(slot) === quality;
}

function safeRefine(game, rand) {
  const eq = game.equipment, inv = game.inventory;
  // Above ★9, only try if a ward is in the pack to absorb a downgrade or break.
  const check = (level, packScrolls, packWards) =>
    refineStop({ level, packScrolls, packWards, used: 0, wardsUsed: 0 }, AUTO_REFINE_OPTIONS);
  const scrolls = inv.count(SCROLL), wards = inv.count(WARD);
  if (!scrolls) return null;
  let best = null, price = Infinity;
  for (const piece of wornPieces(game)) {
    const level = eq.refineLevel(piece.id, piece.copy);
    if (check(level, scrolls, wards)) continue;
    const expected = refinePrice(level + 1);
    if (expected >= price) continue;
    best = { ...piece, quality: eq.qualityIn(piece.slot) };
    price = expected;
  }
  if (!best) return null;
  const roll = rand();
  if (!(roll >= 0 && roll < 1) || !game.player.alive || !stillWorn(game, best)) return null;
  if (check(eq.refineLevel(best.id, best.copy), inv.count(SCROLL), inv.count(WARD))) return null;
  return game.refineItem(best.id, roll, best.copy);
}

function fillEnchant(game) {
  const eq = game.equipment, inv = game.inventory;
  const stones = inv.count(STONE), coins = inv.count('coins');
  if (!stones || !coins) return null;
  // A tool or empty hand reads as melee. Score offers in the character's
  // combat style while skilling, then apply the pick to their real equipment.
  const weapon = eq.get('weapon');
  const classWeapon = (!weapon || getItem(weapon).tool) && Object.hasOwn(CLASS_BY_ID, game.jobClass)
    ? starterWeapon(game.jobClass) : null;
  for (const piece of wornPieces(game)) {
    const { id, slot, copy } = piece;
    if (eq.enchantLines(id, copy).length >= MAX_ENCHANTS) continue;
    const cost = game.enchantCostFor(id, copy);
    if (stones < cost.stones || coins < cost.coins) continue;
    const worn = { ...piece, quality: eq.qualityIn(slot) };
    const chooseOffer = () => {
      if (!eq.styleFits(id)) return -1;
      const worth = lineWorth(game, id), current = worthState(game);
      return bestFillOffer(game.enchantOffers(id, copy), (line) => {
        // Boss damage matters in half of the balanced combat estimate. A
        // lifesteal line is a useful fallback when no damage line helps.
        if (line.stat === 'bossDmg') return gainOf(current, 'bossDmg', line.value) * 50;
        if (line.stat === 'lifesteal') return Math.min(line.value, 1) * 1e-7;
        return worth(line);
      }, { usefulOnly: true });
    };
    const pick = classWeapon ? tryOn(game, 'weapon', classWeapon, null, chooseOffer) : chooseOffer();
    if (pick < 0 || !game.player.alive || !stillWorn(game, worn)) continue;
    if (eq.enchantLines(id, copy).length >= MAX_ENCHANTS || !game.canAffordEnchant(id, copy)) continue;
    return game.pickEnchant(id, pick, null, copy);
  }
  return null;
}

/** Perform at most one paid try of each enabled kind. The caller schedules
 *  work, so resource shortages leave it waiting until the next opportunity. */
export function runAutoUpgrades(game, { refine, enchant } = {}, { rand = Math.random, report } = {}) {
  if (!game.player.alive || (!refine && !enchant)) return false;
  const results = {};
  quiet(game, () => {
    if (refine) results.refine = safeRefine(game, rand);
    if (enchant && game.player.alive) results.enchant = fillEnchant(game);
  });
  const used = results.refine != null || results.enchant != null;
  if (used) game.saveSoon = true;
  report?.(results);
  return used;
}
