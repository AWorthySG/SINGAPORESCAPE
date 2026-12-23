import { BUILDING_LOOT } from '../data/buildingLoot.js';
import { EXPEDITION_TIERS } from '../data/expeditions.js';

// Both the atlas and the collapse use the same tier-scaled quantities.
// Raid objectives multiply the victory shipment only, never a loose drop.
export function buildingLoot(settlementId, role, tier) {
  if (!Number.isInteger(tier) || !EXPEDITION_TIERS[tier] || !Object.hasOwn(BUILDING_LOOT, settlementId)) return null;
  const buildings = BUILDING_LOOT[settlementId];
  if (!Object.hasOwn(buildings, role)) return null;
  const { goods, bonus } = buildings[role];
  const scale = ([id, qty]) => [id, qty * (tier + 1)];
  return { goods: goods.map(scale), bonus: scale(bonus), chance: .2 };
}

export function rollBuildingLoot(settlementId, role, tier, random = Math.random) {
  const loot = buildingLoot(settlementId, role, tier);
  if (!loot) return [];
  const drops = loot.goods.map(([id, qty]) => [id, qty, 'common']);
  if (random() < loot.chance) drops.push([...loot.bonus, 'rare']);
  return drops;
}
