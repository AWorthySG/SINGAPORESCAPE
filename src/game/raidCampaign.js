import { EXPEDITION_TIERS, PILLAGE_REWARD_PERCENT } from '../data/expeditions.js';
import { SETTLEMENT_RAIDS } from '../data/townRaids.js';
import { RAID_COIN_BONUS, PILLAGE_COIN_BONUS } from './raidSupplies.js';

const maximum = SETTLEMENT_RAIDS.length * EXPEDITION_TIERS.length * 2;
const ranks = [
  { name: 'Deckhand', marks: 0, bonus: 0 },
  { name: 'Raider', marks: 1, bonus: 5 },
  { name: 'Boatswain', marks: 6, bonus: 10 },
  { name: 'Lieutenant', marks: 16, bonus: 15 },
  { name: 'Captain', marks: 36, bonus: 20 },
  { name: 'Commodore', marks: 64, bonus: 25 },
  { name: 'Admiral', marks: maximum, bonus: 30 },
];

// Each settlement and difficulty can earn two marks, even in a single win.
// A village has always required pillage, so its old records prove both.
export function campaignMarks(place, row) {
  if (!row?.wins) return 0;
  return place.port || row.pillaged === true ? 2 : 1;
}

export function raidCampaign(g) {
  let clears = 0, pillages = 0;
  for (const place of SETTLEMENT_RAIDS) {
    for (const tier of EXPEDITION_TIERS.keys()) {
      const earned = campaignMarks(place, g.expeditions?.[place.id]?.[tier]);
      if (earned) clears++;
      if (earned === 2) pillages++;
    }
  }
  const marks = clears + pillages;
  const index = ranks.findIndex(rank => rank.marks > marks);
  const rank = index < 0 ? ranks.at(-1) : ranks[index - 1];
  return { rank, next: ranks[index], marks, maximum, clears, pillages };
}

export const difficultyBonus = tier => tier * 25;

// The map, suggested routes and actual payout all use the pre-victory rank.
// The percentages add against base coins, so securing a mark has a fixed value.
export function raidCoins(g, tier, secured = 0, pillage = false) {
  const bonus = raidCampaign(g).rank.bonus + difficultyBonus(tier)
    + secured * RAID_COIN_BONUS + (pillage ? PILLAGE_COIN_BONUS : 0);
  const coins = Math.round(EXPEDITION_TIERS[tier].coins * (100 + bonus) / 100);
  return pillage ? Math.round(coins * (100 + PILLAGE_REWARD_PERCENT) / 100) : coins;
}
