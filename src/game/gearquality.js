import { AWORTHY_CREST } from '../data/aworthyEquipment.js';
import { CRAFT } from '../data/crafting.js';
import { RESOURCE_LEVEL_CAP } from '../data/resourcelevels.js';
import { ITEMS } from '../data/items.js';
import { SMITH } from '../data/smithing.js';
import { canCraftQuality, QUALITY, QUALITY_ORDER, qualityRank, validQuality } from './loot.js';

const FINISHES = [
  { levels: 0, materials: 1, stones: 0 },
  { levels: 10, materials: 1, stones: 1 },
  { levels: 25, materials: 2, stones: 3 },
  { levels: 45, materials: 3, stones: 7 },
  { levels: 70, materials: 5, stones: 15 },
];

function finishingRecipes(id, quality) {
  if (quality !== null && !validQuality(quality)) return [];
  if (!FINISHES[qualityRank(quality) + 1]) return [];
  const item = ITEMS[id];
  if (!canCraftQuality(item)) return [];
  const result = item.fieldBase || id;
  return [
    ...CRAFT.filter((r) => r.result === result).map((r) => ({ ...r, skill: 'crafting' })),
    ...SMITH.filter((r) => r.result === result).map((r) => ({ ...r, skill: 'smithing', tool: 'hammer',
      inputs: [{ id: r.bar, qty: r.barCount }] })),
  ];
}

export function canImproveQuality(id, quality = null) {
  return finishingRecipes(id, quality).length > 0;
}

export function qualityUpgradeOptions(game, id, quality = null) {
  const next = qualityRank(quality) + 1;
  const gearInBag = game.inventory.countQ(id, quality) > 0;
  return finishingRecipes(id, quality).map((recipe) => {
    const finish = FINISHES[next];
    const level = Math.min(RESOURCE_LEVEL_CAP, recipe.level + finish.levels);
    const costs = new Map();
    for (const input of recipe.inputs) {
      // Crests and tier materials were spent when the piece was made.
      if (input.id === AWORTHY_CREST || ITEMS[input.id]?.highTier) continue;
      costs.set(input.id, (costs.get(input.id) || 0) + input.qty * finish.materials);
    }
    if (finish.stones) costs.set('upgrade_stone', (costs.get('upgrade_stone') || 0) + finish.stones);
    const inputs = Array.from(costs, ([id, qty]) => ({ id, qty, available: game.inventory.count(id) }));
    const { skill, tool } = recipe;
    const levelReady = game.skills.level(skill) >= level;
    const toolReady = !tool || game.hasTool(tool);
    const ready = gearInBag && levelReady && toolReady && inputs.every(({ qty, available }) => available >= qty);
    return { to: QUALITY_ORDER[next], skill, level, tool, levelReady, toolReady, inputs, ready };
  });
}

export function improveQuality(game, id, quality = null, option = 0) {
  const plan = qualityUpgradeOptions(game, id, quality)[option];
  if (!plan?.ready) return null;
  const bag = game.inventory;
  const held = bag.hold();
  try {
    for (const { id: material, qty } of plan.inputs) bag.remove(material, qty);
    bag.remove(id, 1, quality);
    bag.add(id, 1, plan.to);
  } finally {
    if (held) bag.release();
  }
  game.saveSoon = true;
  game.msg(`You improve your ${ITEMS[id].name.toLowerCase()} to ${QUALITY[plan.to].label} quality.`, 'level');
  return plan.to;
}
