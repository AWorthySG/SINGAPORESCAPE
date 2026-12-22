// Skill definitions. Order here drives the Skills tab layout (RS-style grid).
import { AGILITY_ATK_MAX } from '../config.js';
import { ISLAND_LIFE } from './islandlife.js';
import { ISLAND_TRADES } from './islandTrades.js';

export const SKILLS = [
  // Melee is one skill, like Ranged: it drives your damage. It keeps
  // the id 'attack' so saves, requirements and perks carry over; 'strength' now
  // just mirrors it (see Skills in skillset.js) and is hidden from the Skills tab.
  { id: 'attack', name: 'Melee', icon: '⚔️', color: '#9c2b1f', combat: true, startLevel: 15,
    group: 'combat', desc: 'Melee power: how hard your melee hits are. Train it with any melee weapon.' },
  { id: 'hitpoints', name: 'Hitpoints', icon: '❤️', color: '#9c2b1f', combat: true, startLevel: 25,
    group: 'combat', desc: 'Your life. Rises as you deal damage; eat food to heal.' },
  { id: 'mining', name: 'Mining', icon: '⛏️', color: '#6f7a8a',
    group: 'gathering', desc: 'Mine rocks for ore and gems. Needs a pickaxe.' },
  { id: 'strength', name: 'Strength', icon: '💪', color: '#1f7a3a', combat: true, startLevel: 15, hidden: true,
    group: 'combat', desc: 'Now part of Melee: always the same level as Melee.' },
  { id: 'defence', name: 'Defence', icon: '🛡️', color: '#2f6fdb', combat: true, startLevel: 12,
    group: 'combat', desc: 'Shrugs off hits and unlocks armour. Trained by Defensive, Longrange or Twirl.' },
  { id: 'ranged', name: 'Ranged', icon: '🏹', color: '#5a8a3a', combat: true,
    group: 'combat', desc: 'Ranged attack damage. Train it with bows, guns, throwing weapons and other ranged class gear.' },
  { id: 'magic', name: 'Magic', icon: '✨', color: '#5b6bd6', combat: true,
    group: 'combat', desc: 'Spell power and new spells. Train it by casting with a staff.' },
  { id: 'smithing', name: 'Smithing', icon: '🔨', color: '#8a6f4a',
    group: 'making', desc: 'Smelt ore into bars at a furnace, then hammer gear at an anvil.' },
  { id: 'crafting', name: 'Crafting', icon: '💍', color: '#a86fd0',
    group: 'making', desc: 'Make pottery and jewellery at the crafting table.' },
  { id: 'fishing', name: 'Fishing', icon: '🎣', color: '#3a8aa0',
    group: 'gathering', desc: 'Match your lure or bait to a local water to catch fish and squid.' },
  { id: 'cooking', name: 'Cooking', icon: '🍳', color: '#9c5b1f',
    group: 'making', desc: 'Cook raw food on a fire or range so it heals you.' },
  { id: 'firemaking', name: 'Firemaking', icon: '🔥', color: '#d4761f',
    group: 'making', desc: 'Light logs with a tinderbox to make fires.' },
  { id: 'woodcutting', name: 'Woodcutting', icon: '🪓', color: '#5a8a3a',
    group: 'gathering', desc: 'Chop trees for logs. Needs an axe.' },
  { id: 'prayer', name: 'Prayer', icon: '🙏', color: '#d9c45a', combat: true,
    group: 'combat', desc: 'Unlocks Blessings and the Faith Burst. Bury bones (2.5x XP at a monument).' },
  { id: 'thieving', name: 'Thieving', icon: '🤏', color: '#7a4a8a',
    group: 'other', desc: 'Pickpocket townsfolk and steal from market stalls.' },
  { id: 'agility', name: 'Agility', icon: '🏃', color: '#3a8a9a',
    group: 'other', desc: `Obstacle courses. Up to +50% movement speed and +${AGILITY_ATK_MAX}% attack and casting speed.` },
  { id: 'slayer', name: 'Slayer', icon: '💀', color: '#5a5a5a',
    group: 'combat', desc: 'Tasks from Slayer Master Rajan. Hit task monsters harder and get extra loot.' },
  // Keep the original save key for planted crops, garden beds and their shared level.
  { id: 'farming', name: 'Community Gardening', icon: '🪴', color: '#438549',
    group: 'gathering', desc: 'Plant seeds in farm patches and pick two crops at a time from shared garden beds. Both harvests train the same skill.' },
  { id: 'kampong_keeping', name: 'Kampong Keeping', icon: '🐔', color: '#c8843a',
    group: 'gathering', desc: 'Raise hens, ducks, goats, koi and more: feed them, then collect eggs, milk and wool.' },
  { id: 'hunter', name: 'Hunter', icon: '🪤', color: '#8a6a3a',
    group: 'gathering', desc: 'Work traps and trails in the wild for feathers, meat and hides. Needs a hunting snare.' },
  { id: 'herblore', name: 'Herblore', icon: '🧪', color: '#3aa07a',
    group: 'making', desc: 'Brew farmed herbs into potions at an apothecary table.' },
  { id: 'fletching', name: 'Fletching', icon: '🏹', color: '#9a7a3a',
    group: 'making', desc: 'Make arrows, bows, staves and wands at a fletching bench. Needs a knife.' },
  { id: 'diving', name: 'Diving', icon: '🤿', color: '#2a8ac0',
    group: 'gathering', desc: 'Dive reefs for shells, coral and pearls. Dive gear lets you stay down longer.' },
  { id: 'construction', name: 'Construction', icon: '🪚', color: '#b0703a',
    group: 'making', desc: 'Saw planks, fire bricks, build furniture and your kampong home. Needs a hammer.' },
  { id: 'hawkering', name: 'Hawkering', icon: '🍜', color: '#d0583a',
    group: 'making', desc: 'Run your own stall at the Marina Bay hawker centre. Serve dishes for coins.' },
  { id: 'archaeology', name: 'Archaeology', icon: '🏺', color: '#b07a4a',
    group: 'gathering', desc: 'Dig heritage sites for old finds, restore them and fill the museum.' },
  { id: 'orchids', name: 'Orchid Breeding', icon: '🌸', color: '#c0569a',
    group: 'gathering', desc: 'Grow orchids at an orchid house, cut their sprays and cross them to breed new hybrids.' },
  { id: 'enchanting', name: 'Enchanting', icon: '✨', color: '#8a6ad8',
    group: 'making', desc: 'Make runes, glyphs and charms; bind glyphs onto your gear to aid you in fights.' },
  { id: 'beekeeping', name: 'Beekeeping', icon: '🐝', color: '#e0a020',
    group: 'gathering', desc: 'Keep bee hives: stock them with frames, then harvest honey and wax. Needs a bee smoker.' },
  { id: 'tinkering', name: 'Tinkering', icon: '⚙️', color: '#6a8aa0',
    group: 'making', desc: 'Make cogs from bars, take spare gear apart and build gadgets that help your life skills.' },
  { id: 'wau', name: 'Wau Kite-making', icon: '🪁', color: '#d0603a',
    group: 'making', desc: 'Make Malay wau kites from logs and feathers, then fly them at the windy kite fields.' },
  { id: 'songbirds', name: 'Songbird Keeping', icon: '🐦', color: '#3a9ab0',
    group: 'other', desc: 'Keep songbirds, train their songs at the bird corner and enter the Sunday contest.' },
  ...ISLAND_LIFE,
  ...ISLAND_TRADES,
  { id: 'parenting', name: 'Parenting', icon: '🍼', color: '#b45378', group: 'other',
    desc: 'Raise a baby A-Worthling. Meet daily requests and choose family plans that shape your combat, gathering and production XP.' },
];

// Skills panel sections, in display order.
export const SKILL_GROUPS = [
  { id: 'combat', name: 'Combat' },
  { id: 'gathering', name: 'Gathering' },
  { id: 'making', name: 'Production' },
  { id: 'other', name: 'Other' },
];

export const SKILL_IDS = SKILLS.map((s) => s.id);

export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

/** Starting level for a skill (Hitpoints starts at 10, like RS). */
export function startLevel(skillId) {
  return SKILL_BY_ID[skillId]?.startLevel ?? 1;
}
