// Combat levels stretch well beyond the gear ladder. Keep the original
// bronze, iron and steel unlocks, then let bosses lead regular encounters.
const levelScale = (boss) => boss ? 3 : 4;
export function lootTier(level, boss = false) {
  return level <= 5 ? level : Math.max(5, Math.floor(level / levelScale(boss)));
}

export const lootUnlock = (tier, boss = false) => tier <= 5 ? tier : tier * levelScale(boss);

// A high-level player challenging a starter boss is still in a starter
// encounter. The Gate explicitly rebuilds its enemies at their wave level.
export const rewardLevel = def => Math.max(1, def.level ?? def.tierLevel ?? 1);

// Only rolled copies from combat use these caps. Crafting and upgrading
// existing items remain independent of the enemy the player last fought.
export const DROP_QUALITY_TIERS = { fine: 1, superior: 20, epic: 40, legendary: 100, mythic: 170 };

// The relative drop rate for random combat items. Guaranteed rewards and coin
// results keep their original rates, including coins from weighted tables.
export const COMBAT_DROP_MULT = 0.95;
export const combatDropChance = (chance, id) => id === 'coins' ? chance : chance * COMBAT_DROP_MULT;

export const CHAMPION_ACCESSORY_DROP_CHANCE = combatDropChance(0.5);
export const CHAMPION_WARD_CHANCE = combatDropChance(0.2);
export const BOSS_LOOT_ROLLS = 10;
export const CHAMPION_LOOT_KILLS = 30;
// More coins per successful pick and more XP for the whole fight. Keep
// equipment odds and the number of rolls per enemy independent of this.
export const ENCOUNTER_REWARD_MULT = 1.10;
export const COIN_LOOT_MULT = 4 * ENCOUNTER_REWARD_MULT;
const BOSS_STACK_MULT = 100;

// One successful pick, before combining repeats. Upgrade supplies already
// include siege in their own rolls. Fixed victory rewards arrive afterwards.
export function combatDropQuantity(def, id, qty, stackable) {
  if (def.boss && stackable && id !== 'upgrade_stone' && id !== 'upgrade_ward' && id !== 'refine_scroll') {
    const mult = BOSS_STACK_MULT * (def.siege || 1);
    if (mult > 1) qty = Math.round(qty * mult);
  }
  return id === 'coins' ? Math.round(qty * COIN_LOOT_MULT) : qty;
}

/** Check an item selected from a weighted combat table after its rerolls. */
export function keepCombatDrop(id, rand = Math.random, retention = 1) {
  return id === 'coins' || rand() < combatDropChance(retention, id);
}
