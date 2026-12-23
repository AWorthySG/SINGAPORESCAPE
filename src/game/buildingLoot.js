import { BUILDING_LOOT } from '../data/buildingLoot.js';
import { RESIDENT_LOOT } from '../data/residentLoot.js';
import { EXPEDITION_TIERS } from '../data/expeditions.js';

// Both the atlas and drops use the same tier-scaled quantities. Optional
// objectives multiply the victory shipment only, never a loose drop.
function scaledStock(stock, tier) {
  if (!stock || !Number.isInteger(tier) || !EXPEDITION_TIERS[tier]) return null;
  const scale = ([id, qty]) => [id, qty * (tier + 1)];
  return { goods: stock.goods.map(scale), bonus: scale(stock.bonus), chance: .2 };
}

export function buildingLoot(settlementId, role, tier) {
  if (!Object.hasOwn(BUILDING_LOOT, settlementId)) return null;
  const buildings = BUILDING_LOOT[settlementId];
  return Object.hasOwn(buildings, role) ? scaledStock(buildings[role], tier) : null;
}

export function residentLoot(npcId, tier) {
  return Object.hasOwn(RESIDENT_LOOT, npcId) ? scaledStock(RESIDENT_LOOT[npcId], tier) : null;
}

function rollStock(loot, random) {
  if (!loot) return [];
  const drops = loot.goods.map(([id, qty]) => [id, qty, 'common']);
  if (random() < loot.chance) drops.push([...loot.bonus, 'rare']);
  return drops;
}

export function rollBuildingLoot(settlementId, role, tier, random = Math.random) {
  return rollStock(buildingLoot(settlementId, role, tier), random);
}

export function rollResidentLoot(npcId, tier, random = Math.random) {
  return rollStock(residentLoot(npcId, tier), random);
}
