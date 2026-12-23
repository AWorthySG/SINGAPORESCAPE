// Scale the rounded base award once, before the Journal and hand-in apply
// the player's rates. Combat follows the player's class.
export const QUEST_XP_MULT = 3;

export function questPayout(base) {
  const xp = Object.fromEntries(Object.entries(base.xp).map(([skill, amount]) => [skill, amount * QUEST_XP_MULT]));
  return { ...base, xp };
}

// Each quest also trains a trade involved in the work.
const basePayouts = {
  bone_collector: { coins: 3200, xp: { combat: 1200, archaeology: 600, prayer: 1500 }, items: [['amulet_of_strength', 1], ['healing_potion', 5]] },
  pest_control: { coins: 2600, xp: { combat: 1200, hunter: 600 }, items: [['healing_potion', 8]] },
  pillars: { coins: 6500, xp: { combat: 2000, archaeology: 1000, prayer: 2400, defence: 1600 }, items: [['worthy_sigil', 1], ['upgrade_stone', 12]] },
  smith_apprentice: { coins: 8500, xp: { combat: 3000, smithing: 4500 }, items: [['kampong_gauntlets', 1], ['upgrade_stone', 20]] },
  island_defender: { coins: 35000, xp: { combat: 7000, construction: 3500, defence: 9000 }, items: [['island_aegis', 1], ['refine_scroll', 3], ['upgrade_stone', 45]] },
  big_game_hunter: { coins: 18000, xp: { combat: 9000, hunter: 4500 }, items: [['upgrade_stone', 25], ['healing_potion', 12]] },
  mystic_trial: { coins: 18000, xp: { combat: 8000, enchanting: 4000, prayer: 3500 }, items: [['refine_scroll', 2], ['upgrade_stone', 25]] },
  island_provisions: { coins: 10000, xp: { combat: 4000, cooking: 4200, fishing: 3200 }, items: [['lobster', 12]] },
  redemption: { coins: 22000, xp: { combat: 8000, herblore: 4000, prayer: 8000 }, items: [['blessed_halo', 1], ['refine_scroll', 3]] },
  corruption: { coins: 22000, xp: { combat: 8000, thieving: 4000 }, items: [['shadow_cloak', 1], ['refine_scroll', 3]] },
  champion: { coins: 85000, xp: { combat: 20000, hunter: 10000, hitpoints: 14000, defence: 11000 }, items: [['champions_cape', 1], ['refine_scroll', 8], ['upgrade_stone', 100]] },
};

export const QUEST_PAYOUTS = Object.fromEntries(Object.entries(basePayouts).map(([id, base]) => [id, questPayout(base)]));

/** Graduation is separate from the individual lessons. Use the same bundle
 * for the Journal and the final hand-in, including the advanced cape. */
export function courseQuestPayout(course) {
  const xp = { combat: Math.round(course.xp * 1.5) };
  for (const skill of course.skills) xp[skill] = course.xp;
  const items = course.item ? [...course.items, [course.item, 1]] : course.items;
  return questPayout({ ...course, xp, items });
}

export function regionQuestPayout(line) {
  const level = line.level;
  if (line.townErrand) {
    // All errands unlock at level 1. Their purses reflect the work involved.
    const combat = Math.round(line.coins / 3);
    return questPayout({ coins: line.coins, items: [['healing_potion', 2]], xp: { combat, [line.life]: Math.round(combat / 2) } });
  }
  const coins = line.coins ?? 1800 + Math.round(200 * level + 0.16 * level ** 2);
  const items = level < 15
    ? [['healing_potion', 5], ['upgrade_stone', 8]]
    : [['upgrade_stone', 12 + Math.round(0.055 * level)], ['refine_scroll', Math.min(14, 1 + Math.floor(level / 85))]];
  const combat = Math.round(700 + 85 * level + 0.08 * level ** 2);
  // Life skills already grow with the player's level past 99. Keep their
  // listed award linear even at the highest regional fight requirements.
  return questPayout({ coins, items, xp: { combat, [line.life]: 350 + 14 * level } });
}
