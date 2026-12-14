// The quick-use slot (beside the Attack button on touch screens, F on a
// keyboard): which food or healing potion one tap uses. It picks the one that
// best fills the life you're missing (the smallest heal that covers it, or the
// biggest when none does), so a nibble isn't wasted on a big wound and a feast
// isn't wasted on a scratch. Buff potions are left for you to choose by hand.
import { ITEMS, getItem } from '../data/items.js';
import { POTIONS } from '../data/trades.js';
import * as Culling from './culling.js';

let healingIds;
const canHeal = id => POTIONS[id] ? POTIONS[id].fx.heal : ITEMS[id]?.heal;

/** How much one of `id` would heal you now (0 when it doesn't heal). `max`:
 *  your max life, when the caller already has it (maxHp sums all your gear). */
export function healOf(game, id, max = game.maxHp()) {
  const item = getItem(id);
  const pot = POTIONS[id];
  if (pot) return pot.fx.heal ? Math.round(max * pot.fx.heal) : 0;
  if (!item?.heal) return 0;
  return Math.round((item.healPct ? Math.max(item.heal, Math.round(max * item.healPct)) : item.heal) * Culling.foodMult(game));
}

/** What a tap would use: { index, id, count, heal, drink } or null when you
 *  carry nothing that heals. */
export function quickUseChoice(game) {
  const max = game.maxHp();   // once, not once per kind of item carried
  const missing = Math.max(0, max - game.player.hp);
  // On long saves, look up just the food and healing potions. Slot order
  // still resolves equal heals and includes split stacks of the same item.
  const seen = new Map();   // id -> { index of its first slot, count }
  const bag = game.inventory;
  const tally = (s, i) => {
    const e = seen.get(s.id);
    if (e) e.count += s.qty || 1;
    else seen.set(s.id, { index: i, count: s.qty || 1 });
  };
  if (bag.indicesFor && bag.size > 64) healingIds ||= Object.keys(ITEMS).filter(canHeal);
  if (bag.indicesFor && healingIds && bag.size > healingIds.length) {
    for (const i of bag.indicesFor(healingIds)) tally(bag.slotAt(i), i);
  } else {
    let i = 0;
    for (const s of bag.slots) {
      if (s && canHeal(s.id)) tally(s, i);
      i++;
    }
  }
  let best = null;
  for (const [id, e] of seen) {
    const heal = healOf(game, id, max);
    if (heal <= 0) continue;
    const c = { index: e.index, id, count: e.count, heal, drink: !!POTIONS[id] };
    if (!best) { best = c; continue; }
    const covers = c.heal >= missing, bestCovers = best.heal >= missing;
    // Covering the wound beats falling short; among those that cover it the
    // smallest wins, among those that don't the biggest. Food before potions on a tie.
    const better = covers !== bestCovers ? covers
      : covers ? (c.heal < best.heal || (c.heal === best.heal && best.drink && !c.drink))
        : (c.heal > best.heal || (c.heal === best.heal && best.drink && !c.drink));
    if (better) best = c;
  }
  return best;
}

/** Eat or drink the quick-use choice. Returns what was used, or null. */
export function quickUse(game) {
  const c = quickUseChoice(game);
  if (!c) { game.msg('You have no food to eat.'); return null; }
  if (c.drink) game.drinkPotion(c.index); else game.eatItem(c.index);
  return c;
}

/** Only timed potions with a combat effect can be assigned to Shift+F. */
export function isCombatPotion(id) {
  const potion = POTIONS[id];
  return !!(potion?.ms && potion.group && ['crit', 'dmg', 'reduce', 'haste', 'boss', 'lifesteal', 'maxhp'].some((stat) => potion.fx[stat]));
}

export function useAssignedCombatPotion(game) {
  if (!game.player.alive) return;
  const id = game.combatPotionShortcut;
  if (!isCombatPotion(id)) {
    game.msg('Choose a combat potion in Keyboard controls (?) first.', 'system');
    return;
  }
  const potion = POTIONS[id];
  const index = game.inventory.slots.findIndex((slot) => slot?.id === id);
  if (index < 0) { game.msg(`You have no ${potion.name.toLowerCase()} in your pack.`, 'system'); return; }
  if (Object.entries(game.potions).some(([active, ms]) => ms > 0 && POTIONS[active]?.group === potion.group)) {
    game.msg('A potion of that kind is already active.', 'system');
    return;
  }
  game.drinkPotion(index);
}
