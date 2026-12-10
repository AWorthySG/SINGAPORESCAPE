// One-time completion rewards. Combat XP follows the player's class.
export const QUEST_PAYOUTS = {
  bone_collector: { coins: 3200, xp: { prayer: 1500 }, items: [['amulet_of_strength', 1], ['healing_potion', 5]] },
  pest_control: { coins: 2600, xp: { combat: 1200 }, items: [['healing_potion', 8]] },
  pillars: { coins: 6500, xp: { prayer: 2400, defence: 1600 }, items: [['worthy_sigil', 1], ['upgrade_stone', 12]] },
  smith_apprentice: { coins: 8500, xp: { smithing: 4500 }, items: [['kampong_gauntlets', 1], ['upgrade_stone', 20]] },
  island_defender: { coins: 35000, xp: { defence: 9000, combat: 7000 }, items: [['island_aegis', 1], ['refine_scroll', 3], ['upgrade_stone', 45]] },
  big_game_hunter: { coins: 18000, xp: { combat: 9000 }, items: [['upgrade_stone', 25], ['healing_potion', 12]] },
  mystic_trial: { coins: 18000, xp: { combat: 8000, prayer: 3500 }, items: [['refine_scroll', 2], ['upgrade_stone', 25]] },
  island_provisions: { coins: 10000, xp: { cooking: 4200, fishing: 3200 }, items: [['lobster', 12]] },
  redemption: { coins: 22000, xp: { prayer: 8000 }, items: [['blessed_halo', 1], ['refine_scroll', 3]] },
  corruption: { coins: 22000, xp: { combat: 8000 }, items: [['shadow_cloak', 1], ['refine_scroll', 3]] },
  champion: { coins: 85000, xp: { combat: 20000, hitpoints: 14000, defence: 11000 }, items: [['champions_cape', 1], ['refine_scroll', 8], ['upgrade_stone', 100]] },
};

export function regionQuestPayout(line) {
  const level = line.level;
  if (line.townErrand) return { coins: line.coins, items: [['healing_potion', 2]] };
  const coins = line.coins ?? 1800 + Math.round(200 * level + 0.16 * level ** 2);
  const items = level < 15
    ? [['healing_potion', 5], ['upgrade_stone', 8]]
    : [['upgrade_stone', 12 + Math.round(0.055 * level)], ['refine_scroll', Math.min(14, 1 + Math.floor(level / 85))]];
  return { coins, items, xp: { combat: Math.round(700 + 85 * level + 0.08 * level ** 2) } };
}
