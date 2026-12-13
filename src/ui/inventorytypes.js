import { OBJECTS } from '../data/objects.js';
import { tackleForItem } from '../data/fishingWaters.js';
import { itemCategory } from '../game/inventory.js';
import { COOKING, GEM_TABLE } from '../game/skilling.js';

const TYPES = {
  gear: { id: 'gear', label: 'Equipment' },
  tool: { id: 'tool', label: 'Tools and gadgets' },
  food: { id: 'food', label: 'Food and raw ingredients' },
  tackle: { id: 'tackle', label: 'Fishing tackle' },
  potion: { id: 'potion', label: 'Potions' },
  plant: { id: 'plant', label: 'Herbs, crops and seeds' },
  mineral: { id: 'mineral', label: 'Ores, bars and gems' },
  magic: { id: 'magic', label: 'Runes and enchantments' },
  ammo: { id: 'ammo', label: 'Ammunition' },
  currency: { id: 'currency', label: 'Currency' },
  material: { id: 'material', label: 'Other materials' },
  other: { id: 'other', label: 'Other items' },
};

const minerals = new Set(GEM_TABLE.map(({ id }) => id));
const plants = new Set();
for (const node of Object.values(OBJECTS)) {
  if (node.type === 'rock' && node.gives) minerals.add(node.gives);
  if (node.type === 'forage' || node.type === 'garden') {
    plants.add(node.gives);
    plants.add(node.fibre);
  }
}
const materialTags = new Set(['bone', 'plank', 'brick', 'nails', 'parts', 'cogs', 'ash']);

// Bag colours are finer-grained than the existing sort and filter groups.
export function bagItemType(item) {
  const { id, tags = [] } = item;
  if (id === 'coins' || tags.includes('currency')) return TYPES.currency;
  if (tackleForItem(id)) return TYPES.tackle;
  if (item.tool || item.gadget) return TYPES.tool;
  if (tags.includes('ammo') || item.equip?.slot === 'ammo') return TYPES.ammo;
  if (item.equip) return TYPES.gear;
  if (item.potion) return TYPES.potion;
  if (item.glyph || item.charm || tags.includes('rune') || tags.includes('essence')) return TYPES.magic;
  if (item.heal || item.healPct || Object.hasOwn(COOKING, id)) return TYPES.food;
  if (plants.has(id) || tags.includes('herb') || tags.includes('crop') || tags.includes('seed')) return TYPES.plant;
  if (minerals.has(id) || tags.includes('gem') || /_(ore|bar)$/.test(id)) return TYPES.mineral;
  if (tags.some((tag) => materialTags.has(tag)) || itemCategory(id) === 'materials') return TYPES.material;
  return TYPES.other;
}
