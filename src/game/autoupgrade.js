import { MAX_ENCHANTS, STONE } from './mastery.js';
import { SCROLL } from './refine.js';
import { SAFE_REFINE, bestFillOffer, lineWorth, quiet, refinePrice, refineStop, wornPieces } from './smartgear.js';
import { gainOf, worthState } from './statworth.js';

const SAFE_OPTIONS = { target: SAFE_REFINE, maxScrolls: Infinity, maxWards: 0, allowDowngrade: false };

function stillWorn(game, { id, slot, copy, quality }) {
  const eq = game.equipment;
  return eq.get(slot) === id && eq.copyIn(slot) === copy && eq.qualityIn(slot) === quality;
}

function safeRefine(game, rand) {
  const eq = game.equipment;
  // Check each try as if no wards were available. Anything that could cost
  // a level, break gear or consume a ward is outside automatic refining.
  const check = (level, packScrolls) => refineStop({ level, packScrolls, packWards: 0, used: 0, wardsUsed: 0 }, SAFE_OPTIONS);
  const scrolls = game.inventory.count(SCROLL);
  if (!scrolls) return null;
  let best = null, price = Infinity;
  for (const piece of wornPieces(game)) {
    const level = eq.refineLevel(piece.id, piece.copy);
    if (check(level, scrolls)) continue;
    const expected = refinePrice(level + 1);
    if (expected >= price) continue;
    best = { ...piece, quality: eq.qualityIn(piece.slot) };
    price = expected;
  }
  if (!best) return null;
  const roll = rand();
  if (!(roll >= 0 && roll < 1) || !game.player.alive || !stillWorn(game, best)) return null;
  if (check(eq.refineLevel(best.id, best.copy), game.inventory.count(SCROLL))) return null;
  return game.refineItem(best.id, roll, best.copy);
}

function fillEnchant(game) {
  const eq = game.equipment, inv = game.inventory;
  const stones = inv.count(STONE), coins = inv.count('coins');
  if (!stones || !coins) return null;
  for (const piece of wornPieces(game)) {
    const { id, slot, copy } = piece;
    if (!eq.styleFits(id) || eq.enchantLines(id, copy).length >= MAX_ENCHANTS) continue;
    const cost = game.enchantCostFor(id, copy);
    if (stones < cost.stones || coins < cost.coins) continue;
    const worn = { ...piece, quality: eq.qualityIn(slot) };
    const worth = lineWorth(game, id), current = worthState(game);
    const pick = bestFillOffer(game.enchantOffers(id, copy), (line) => {
      // Boss damage matters in half of the balanced combat estimate. A
      // lifesteal line is a useful fallback when no damage line helps.
      if (line.stat === 'bossDmg') return gainOf(current, 'bossDmg', line.value) * 50;
      if (line.stat === 'lifesteal') return Math.min(line.value, 1) * 1e-7;
      return worth(line);
    }, { usefulOnly: true });
    if (pick < 0 || !game.player.alive || !stillWorn(game, worn)) continue;
    if (eq.enchantLines(id, copy).length >= MAX_ENCHANTS || !game.canAffordEnchant(id, copy)) continue;
    return game.pickEnchant(id, pick, null, copy);
  }
  return null;
}

/** Perform at most one paid try of each enabled kind. The caller schedules
 *  work, so resource shortages leave it waiting until the next opportunity. */
export function runAutoUpgrades(game, { refine, enchant } = {}, { rand = Math.random } = {}) {
  if (!game.player.alive || (!refine && !enchant)) return false;
  let used = false;
  quiet(game, () => {
    if (refine && safeRefine(game, rand) != null) used = true;
    if (enchant && game.player.alive && fillEnchant(game) != null) used = true;
  });
  if (used) game.saveSoon = true;
  return used;
}
