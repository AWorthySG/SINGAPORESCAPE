import { CLASS_BY_ID, starterWeapon } from '../data/classes.js';
import { getItem } from '../data/items.js';
import { tryOn } from './gearscore.js';
import { MAX_ENCHANTS, STONE, WARD } from './mastery.js';
import { MAX_REFINE, SCROLL } from './refine.js';
import { bestFillOffer, lineWorth, quiet, refinePrice, refineStop, wornPieces } from './smartgear.js';
import { gainOf, worthState } from './statworth.js';

const AUTO_REFINE_OPTIONS = { target: MAX_REFINE, maxScrolls: Infinity, maxWards: 1, allowDowngrade: false };

export function autoUpgradesPaused(game) {
  const modal = game.ui?.modal;
  return !!(modal?.gearUpgrade || modal?.pauseAutoUpgrades?.());
}

function refineAttemptStop(level, scrolls, wards) {
  return refineStop({ level, packScrolls: scrolls, packWards: wards, used: 0, wardsUsed: 0 }, AUTO_REFINE_OPTIONS);
}

function refineInspection(game, pieces) {
  const eq = game.equipment, inv = game.inventory;
  const scrolls = inv.count(SCROLL), wards = inv.count(WARD);
  let best = null, price = Infinity, needScrolls = false, needWard = false;
  for (const piece of pieces) {
    const level = eq.refineLevel(piece.id, piece.copy);
    const stop = refineAttemptStop(level, scrolls, wards);
    if (stop === 'scrolls') needScrolls = true;
    if (stop === 'break' || stop === 'downgrade') needWard = true;
    if (stop) continue;
    const expected = refinePrice(level + 1);
    if (expected >= price) continue;
    best = piece;
    price = expected;
  }
  return { best, needScrolls, needWard };
}

function openEnchantPieces(game, pieces) {
  return pieces.filter(({ id, copy }) => game.equipment.enchantLines(id, copy).length < MAX_ENCHANTS);
}

/** Read-only explanation of the same supply gates used by the automation. */
export function autoUpgradeBlock(game, kind, { pieces, paused = autoUpgradesPaused(game) } = {}) {
  if (!game.autoUpgrade?.[kind]) return null;
  if (!game.player.alive) return { code: 'respawn', message: 'Waiting for respawn' };
  if (paused) return { code: 'confirm', message: 'Waiting for manual upgrade' };
  pieces ??= wornPieces(game);
  if (!pieces.length) return { code: 'gear', message: 'Wear gear to upgrade' };
  if (kind === 'refine') {
    const { best, needScrolls, needWard } = refineInspection(game, pieces);
    if (best) return null;
    if (needWard) return { code: 'wards', message: 'Waiting for a protection ward', short: 'Need a ward', item: WARD };
    if (needScrolls) return { code: 'scrolls', message: 'Waiting for refine scrolls', short: 'Need refine scrolls', item: SCROLL };
    return { code: 'complete', message: `Worn gear is fully refined at ★${MAX_REFINE}` };
  }
  const open = openEnchantPieces(game, pieces);
  if (!open.length) return { code: 'complete', message: 'All worn enchantment lines filled' };
  if (open.some(({ id, copy }) => game.canAffordEnchant(id, copy))) return null;

  const stones = game.inventory.count(STONE), coins = game.inventory.count('coins');
  const wishes = open.map(({ id, copy }) => game.enchantCostFor(id, copy));
  if (wishes.some((cost) => cost.coins <= coins)) return { code: 'stones', message: 'Need upgrade stones', item: STONE };
  if (wishes.some((cost) => cost.stones <= stones)) {
    const banked = game.bank?.count('coins') || 0;
    if (wishes.some((cost) => cost.stones <= stones && cost.coins <= coins + banked)) {
      return { code: 'banked', message: 'Coins available in your bank', short: 'Coins in bank' };
    }
    return { code: 'coins', message: 'Need more coins', item: 'coins' };
  }
  return { code: 'supplies', message: 'Need upgrade stones and coins', item: STONE };
}

function stillWorn(game, { id, slot, copy, quality }) {
  const eq = game.equipment;
  return eq.get(slot) === id && eq.copyIn(slot) === copy && eq.qualityIn(slot) === quality;
}

function safeRefine(game, rand) {
  const eq = game.equipment, inv = game.inventory;
  // Above ★9, only try if a ward is in the pack to absorb a downgrade or break.
  const { best } = refineInspection(game, wornPieces(game));
  if (!best) return null;
  const worn = { ...best, quality: eq.qualityIn(best.slot) };
  const roll = rand();
  if (!(roll >= 0 && roll < 1) || !game.player.alive || !stillWorn(game, worn)) return null;
  if (refineAttemptStop(eq.refineLevel(best.id, best.copy), inv.count(SCROLL), inv.count(WARD))) return null;
  return game.refineItem(best.id, roll, best.copy);
}

function fillEnchant(game) {
  const eq = game.equipment, inv = game.inventory;
  if (!inv.count(STONE) || !inv.count('coins')) return null;
  // A tool or empty hand reads as melee. Score offers in the character's
  // combat style while skilling, then apply the pick to their real equipment.
  const weapon = eq.get('weapon');
  const classWeapon = (!weapon || getItem(weapon).tool) && Object.hasOwn(CLASS_BY_ID, game.jobClass)
    ? starterWeapon(game.jobClass) : null;
  for (const piece of openEnchantPieces(game, wornPieces(game))) {
    const { id, slot, copy } = piece;
    if (!game.canAffordEnchant(id, copy)) continue;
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
