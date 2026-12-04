// The relative drop rate for random combat items. Guaranteed rewards and coin
// results keep their original rates, including coins from weighted tables.
export const COMBAT_DROP_MULT = 0.95;
export const combatDropChance = (chance, id) => id === 'coins' ? chance : chance * COMBAT_DROP_MULT;

export const CHAMPION_ACCESSORY_DROP_CHANCE = combatDropChance(0.5);
export const CHAMPION_WARD_CHANCE = combatDropChance(0.2);

/** Check an item selected from a weighted combat table after its rerolls. */
export function keepCombatDrop(id, rand = Math.random) {
  return id === 'coins' || rand() < COMBAT_DROP_MULT;
}
