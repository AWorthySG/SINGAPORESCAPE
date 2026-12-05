import { ITEMS } from '../data/items.js';
import { POTIONS } from '../data/trades.js';

const RATE = 1.25;
const BONUS = Math.round((RATE - 1) * 100);
const xp = (skill, activity, task) => ({ activity, skill, text: `+${BONUS}% XP for ${task}` });
const faster = (skill, activity, task) => ({ activity, skill, text: `${BONUS}% faster ${task}` });

// One specialty per class. The Fisher's Fishing and Diving passive is in professions.js.
export const LIFE_SPECIALTIES = {
  rogue: xp('Thieving', 'pickpocket', 'picking pockets'),
  swordsman: xp('Smithing', 'forge-sword', 'forging one-handed swords'),
  corsair: xp('Sailing', 'sail', 'completing voyages and sailing practice'),
  paladin: xp('Archaeology', 'excavate', 'excavating heritage sites'),
  knight: xp('Smithing', 'forge-plate', 'forging plate armour'),
  berserker: xp('Firemaking', 'burn-hardwood', 'burning hardwood logs'),
  juggernaut: xp('Construction', 'fire-brick', 'firing bricks'),
  gladiator: xp('Cooking', 'cook-meat', 'cooking meat'),
  lancer: xp('Fishing', 'harpoon', 'fishing with a harpoon'),
  brawler: xp('Agility', 'finish-lap', 'completing full obstacle courses'),
  samurai: xp('Smithing', 'forge-katana', 'forging katanas'),
  halberdier: xp('Construction', 'saw-plank', 'sawing planks'),
  monk: xp('Tea Blending', 'blend-tea', 'blending tea'),
  hawker: faster('Hawkering', 'serve', 'service at your hawker stall'),
  civil_servant: xp('Archaeology', 'restore-relic', 'restoring relics'),
  merchant: xp('Crafting', 'make-jewellery', 'making jewellery'),
  archer: xp('Fletching', 'fletch-arrows', 'making arrows'),
  ranger: faster('Hunter', 'trap', 'trapping'),
  pistoler: xp('Tinkering', 'make-gadget', 'making cogs and gadgets'),
  sniper: xp('Photography', 'take-photo', 'completing photo assignments and walks'),
  ninja: faster('Thieving', 'restock-stall', 'stall restocks after your thefts'),
  wizard: xp('Enchanting', 'make-rune', 'making runes'),
  sorcerer: xp('Enchanting', 'make-glyph', 'making glyphs'),
  priest: xp('Herblore', 'brew-healing', 'brewing healing potions'),
  zealot: xp('Firemaking', 'tend-fire', 'adding logs to an existing fire'),
  tailor: faster('Textile Arts', 'print-textile', 'dyeing and printing pace'),
  tuition_teacher: xp('Papermaking', 'press-paper', 'pressing paper'),
  dancer: xp('Music', 'perform-music', 'completing performances and piano pieces'),
  delivery_rider: { activity: 'agility-mark', skill: 'Agility', text: `${BONUS}% higher chance of finding a Mark of grace on course obstacles` },
};

export function specialtyRate(game, activity) {
  const specialty = LIFE_SPECIALTIES[game?.jobClass];
  return specialty && specialty.activity === activity ? RATE : 1;
}

const JEWELLERY = new Set(['ring', 'amulet']);
const MEAT = new Set(['cooked_chicken', 'cooked_venison', 'cooked_boar_meat']);
const HARDWOOD = new Set([
  'oak_logs', 'gelam_logs', 'angsana_logs', 'teak_logs', 'mangrove_logs', 'maple_logs', 'mahogany_logs',
  'sea_apple_logs', 'tembusu_logs', 'seraya_logs', 'meranti_logs', 'chengal_logs', 'starwood_logs',
  'moonwood_logs', 'eternal_heartwood',
]);

export function recipeSpecialtyRate(game, skill, result) {
  const activity = LIFE_SPECIALTIES[game?.jobClass]?.activity;
  if (!activity || !result) return 1;
  const it = ITEMS[result];
  switch (skill) {
    case 'smithing':
      if (it?.weaponType === 'sword' || it?.equip?.weaponType === 'sword') return specialtyRate(game, 'forge-sword');
      if (it?.weaponType === 'katana' || it?.equip?.weaponType === 'katana') return specialtyRate(game, 'forge-katana');
      return it?.equip?.family === 'plate' ? specialtyRate(game, 'forge-plate') : 1;
    case 'construction':
      if (it?.tags?.includes('brick')) return specialtyRate(game, 'fire-brick');
      return it?.tags?.includes('plank') ? specialtyRate(game, 'saw-plank') : 1;
    case 'cooking': return MEAT.has(result) ? specialtyRate(game, 'cook-meat') : 1;
    case 'crafting': return JEWELLERY.has(it?.equip?.slot) ? specialtyRate(game, 'make-jewellery') : 1;
    case 'archaeology': return it?.artefact ? specialtyRate(game, 'restore-relic') : 1;
    case 'fletching': return it?.arrowStr ? specialtyRate(game, 'fletch-arrows') : 1;
    case 'tinkering': return it?.gadget || it?.tags?.includes('cogs') ? specialtyRate(game, 'make-gadget') : 1;
    case 'enchanting':
      if (it?.glyph) return specialtyRate(game, 'make-glyph');
      return it?.tags?.includes('rune') ? specialtyRate(game, 'make-rune') : 1;
    case 'herblore': return POTIONS[result]?.fx?.heal ? specialtyRate(game, 'brew-healing') : 1;
    case 'tea_blending': return specialtyRate(game, 'blend-tea');
    case 'papermaking': return specialtyRate(game, 'press-paper');
    default: return 1;
  }
}

export function fireSpecialtyRate(game, logId, tending) {
  if (tending && game.jobClass === 'zealot') return specialtyRate(game, 'tend-fire');
  return HARDWOOD.has(logId) ? specialtyRate(game, 'burn-hardwood') : 1;
}
