import { ITEMS } from '../data/items.js';
import { POTIONS } from '../data/trades.js';
import { DISHES } from '../data/cooking.js';

const RATE = 1.25;
const BONUS = Math.round((RATE - 1) * 100);
const xp = (skill, activity, task) => ({ activity, skill, text: `+${BONUS}% XP for ${task}` });
const faster = (skill, activity, task) => ({ activity, skill, text: `${BONUS}% faster ${task}` });

// The Fisher's and Ranger's gathering specialties use the class gathering rates.
export const LIFE_SPECIALTIES = {
  rogue: xp('Thieving', 'pickpocket', 'picking pockets'),
  swordsman: xp('Smithing', 'forge-sword', 'forging one-handed swords'),
  corsair: xp('Sailing', 'sail', 'completing voyages and sailing practice'),
  paladin: xp('Archaeology', 'excavate', 'excavating heritage sites'),
  knight: xp('Smithing', 'forge-plate', 'forging plate armour'),
  berserker: xp('Firemaking', 'burn-hardwood', 'burning hardwood logs'),
  juggernaut: xp('Construction', 'fire-brick', 'firing bricks'),
  gladiator: xp('Cooking', 'cook-meat', 'cooking meat'),
  lancer: xp('Fishing', 'fish', 'fishing'),
  brawler: xp('Agility', 'finish-lap', 'completing full obstacle courses'),
  samurai: xp('Smithing', 'forge-katana', 'forging katanas'),
  halberdier: xp('Construction', 'saw-plank', 'sawing planks'),
  monk: xp('Tea Blending', 'blend-tea', 'blending tea'),
  hawker: faster('Hawkering', 'serve', 'service at your hawker stall'),
  civil_servant: xp('Archaeology', 'restore-relic', 'restoring relics'),
  policeman: xp('Agility', 'finish-lap', 'completing full obstacle courses'),
  ns_regular: xp('Tinkering', 'make-gadget', 'making cogs and gadgets'),
  unemployed: xp('Archaeology', 'excavate', 'excavating heritage sites'),
  staff_nurse: xp('Herblore', 'brew-healing', 'brewing healing potions'),
  estate_technician: xp('Construction', 'saw-plank', 'sawing planks'),
  bus_captain: xp('Agility', 'finish-lap', 'completing full obstacle courses'),
  grab_driver: xp('Agility', 'finish-lap', 'completing full obstacle courses'),
  barber: xp('Crafting', 'make-woollens', 'making blankets, shawls and quilts'),
  florist: xp('Orchid Breeding', 'tend-orchids', 'potting and cutting orchids'),
  social_influencer: xp('Photography', 'take-photo', 'completing photo assignments and walks (pics or it didn’t happen)'),
  financial_advisor: xp('Papermaking', 'press-paper', 'pressing paper (for the brochures)'),
  property_agent: xp('Construction', 'fire-brick', 'firing bricks (for the next new launch)'),
  middle_manager: xp('Tea Blending', 'blend-tea', 'blending tea (for the pantry, after the three o’clock meeting)'),
  startup_founder: xp('Tinkering', 'make-gadget', 'making cogs and gadgets (the prototype is nearly ready)'),
  personal_trainer: xp('Agility', 'finish-lap', 'completing full obstacle courses (then one more lap)'),
  merchant: xp('Crafting', 'make-jewellery', 'making jewellery'),
  archer: xp('Fletching', 'fletch-arrows', 'making arrows'),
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
const WOOLLENS = new Set(['woollen_blanket', 'angora_shawl', 'cloud_quilt']);
const COOKED_MEAT = new Set(['cooked_chicken', 'venison', 'boar_steak']);
const MEAT_DISHES = new Set(DISHES.filter((dish) => dish.inputs.some(({ id }) => COOKED_MEAT.has(id))).map((dish) => dish.result));
const HARDWOOD = new Set([
  'oak_logs', 'gelam_logs', 'angsana_logs', 'mulberry_log', 'teak_logs', 'mangrove_logs', 'maple_logs', 'mahogany_logs',
  'sea_apple_logs', 'tembusu_logs', 'seraya_logs', 'meranti_logs', 'chengal_logs', 'starwood_logs',
  'moonwood_logs', 'eternal_heartwood',
]);

export function recipeSpecialtyRate(game, skill, result) {
  if (!result || !LIFE_SPECIALTIES[game?.jobClass]) return 1;
  const it = ITEMS[result];
  switch (skill) {
    case 'smithing':
      if (it?.equip?.weaponType === 'sword') return specialtyRate(game, 'forge-sword');
      if (it?.equip?.weaponType === 'katana') return specialtyRate(game, 'forge-katana');
      return it?.equip?.family === 'plate' ? specialtyRate(game, 'forge-plate') : 1;
    case 'construction':
      if (it?.tags?.includes('brick')) return specialtyRate(game, 'fire-brick');
      return it?.tags?.includes('plank') ? specialtyRate(game, 'saw-plank') : 1;
    case 'cooking': return COOKED_MEAT.has(result) || MEAT_DISHES.has(result) ? specialtyRate(game, 'cook-meat') : 1;
    case 'crafting':
      if (WOOLLENS.has(result)) return specialtyRate(game, 'make-woollens');
      return JEWELLERY.has(it?.equip?.slot) ? specialtyRate(game, 'make-jewellery') : 1;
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
  const hardwoodRate = HARDWOOD.has(logId) ? specialtyRate(game, 'burn-hardwood') : 1;
  return tending ? hardwoodRate * specialtyRate(game, 'tend-fire') : hardwoodRate;
}

/** Mean restock time in ticks. A stall can restock at most once in a tick. */
export const stallRestockTicks = (game, def) => Math.max(1, (def.respawn || 5) / specialtyRate(game, 'restock-stall'));

export const agilityMarkChance = (game, base) => Math.min(1, base * specialtyRate(game, 'agility-mark'));

const ISLAND_SPECIALTIES = { sailing: 'sail', photography: 'take-photo', music: 'perform-music' };
export const islandSpecialtyRate = (game, skill) => specialtyRate(game, ISLAND_SPECIALTIES[skill]);
