// "Trades of the Island" — a guided life-skills quest line run by Cikgu Surya.
//
// Each stage teaches one gathering/artisan ("life") skill: the tutor explains
// what it is and how to do it, the player practises it, and turning in the proof
// grants XP in that skill plus a small purse before the next lesson begins.
//
// A stage's requirement is either:
//   need: { item, qty }  — bring N of an item (the product of the skill), or
//   need: { xp }         — raise the stage's skill by N xp (for skills with no
//                          turn-in item, e.g. Firemaking). The baseline is taken
//                          when the stage begins.
import { resourceLevel } from './resourcelevels.js';
import { QUEST_XP_MULT } from './questRewards.js';

function lesson(stage) {
  const { reward } = stage;
  return { ...stage, reward: { ...reward, xp: reward.xp * QUEST_XP_MULT } };
}

export const LIFE_STAGES = [
  {
    skill: 'woodcutting', name: 'Woodcutting',
    teach: 'First, Woodcutting, lah! Trees grow north of town. Walk up to one and press Interact to chop it for logs — bring me 5 logs.',
    need: { item: 'logs', qty: 5 },
    reward: { xp: 320, coins: 150 },
  },
  {
    skill: 'firemaking', name: 'Firemaking',
    teach: 'Now make fire! Left-click the logs in your pack to light them with your tinderbox. Light a couple until the skill catches.',
    need: { xp: 80 },
    reward: { xp: 260, coins: 150 },
  },
  {
    skill: 'mining', name: 'Mining',
    teach: 'To the rocks! Swing your pickaxe at the ore rocks north of town and bring me 5 copper ore.',
    need: { item: 'copper_ore', qty: 5 },
    reward: { xp: 320, coins: 150 },
  },
  {
    skill: 'smithing', name: 'Smithing',
    teach: 'Smithing turns ore into metal. Mine BOTH copper and tin, smelt them together at the furnace into bronze, then bring me 2 bronze bars.',
    need: { item: 'bronze_bar', qty: 2 },
    reward: { xp: 380, coins: 220 },
  },
  {
    skill: 'fishing', name: 'Fishing',
    teach: 'Take your fishing rod to Sentosa beach and bring me 5 raw anchovies. Use the soft plastic grub in Fishing → Bait & lures. Sardines bite there too!',
    need: { item: 'raw_anchovy', qty: 5 },
    reward: { xp: 320, coins: 150 },
  },
  {
    skill: 'cooking', name: 'Cooking',
    teach: 'Last lesson: Cooking! Light a fire or use a range, cook your raw anchovies on it, and bring me 5 grilled anchovies.',
    need: { item: 'anchovy', qty: 5 },
    reward: { xp: 400, coins: 250 },
  },
].map(lesson);

// Graduation bonus paid out when the whole line is finished.
export const LIFE_GRAD = {
  skills: ['woodcutting', 'firemaking', 'mining', 'smithing', 'fishing', 'cooking'],
  xp: 1200,
  coins: 6500,
  items: [['upgrade_stone', 12]],
};

// "Master of Trades" — Cikgu Surya's advanced course, unlocked after the first.
// The same six skills, but higher-tier products that demand real skill levels.
export const LIFE_STAGES_ADV = [
  {
    skill: 'woodcutting', name: 'Woodcutting',
    teach: `At Woodcutting ${resourceLevel(15)}, you can chop oak trees. Bring me 5 oak logs.`,
    need: { item: 'oak_logs', qty: 5 },
    reward: { xp: 900, coins: 400 },
  },
  {
    skill: 'firemaking', name: 'Firemaking',
    teach: `Light logs until you earn 200 Firemaking XP. Ordinary logs will do, or try oak from Firemaking ${resourceLevel(15)}.`,
    need: { xp: 200 },
    reward: { xp: 800, coins: 400 },
  },
  {
    skill: 'mining', name: 'Mining',
    teach: `Iron rocks yield tougher ore. Reach Mining ${resourceLevel(15)} and bring me 5 iron ore.`,
    need: { item: 'iron_ore', qty: 5 },
    reward: { xp: 900, coins: 400 },
  },
  {
    skill: 'smithing', name: 'Smithing',
    teach: `Mine coal at Mining ${resourceLevel(30)}. At Smithing ${resourceLevel(30)}, smelt 1 iron ore and 2 coal per bar at the furnace. Bring me 3 steel bars.`,
    need: { item: 'steel_bar', qty: 3 },
    reward: { xp: 1100, coins: 600 },
  },
  {
    skill: 'fishing', name: 'Fishing',
    teach: `From Fishing ${resourceLevel(20)}, cast a soft plastic grub at the stocked pond south of town. Bring me 5 raw trout.`,
    need: { item: 'raw_trout', qty: 5 },
    reward: { xp: 900, coins: 400 },
  },
  {
    skill: 'cooking', name: 'Cooking',
    teach: `One last lesson! At Cooking ${resourceLevel(15)}, cook trout on a range or fire. Bring me 5 cooked trout.`,
    need: { item: 'trout', qty: 5 },
    reward: { xp: 1100, coins: 700 },
  },
].map(lesson);

export const LIFE_GRAD_ADV = {
  skills: ['woodcutting', 'firemaking', 'mining', 'smithing', 'fishing', 'cooking'],
  xp: 4000,
  coins: 26000,
  items: [['refine_scroll', 4], ['upgrade_stone', 40]],
  item: 'trades_cape',
};

// "Trades of the Wild" — Cikgu Surya's course in the newer life skills.
// It can be taken at any time. Later skills join at the end, so a course
// already under way keeps its place.
export const LIFE_STAGES_WILD = [
  {
    skill: 'farming', name: 'Community Gardening',
    teach: 'First, Community Gardening! The shared beds are ready to pick, but for this lesson we grow our own chillies. Buy chilli seeds from Farmer Lim south of the plaza and plant them in the farm patches nearby. Once they ripen, bring me 5 chillies.',
    need: { item: 'chilli', qty: 5 },
    reward: { xp: 400, coins: 200 },
  },
  {
    skill: 'herblore', name: 'Herblore',
    teach: 'Herblore turns herbs into potions. Take a chilli and a vial (Farmer Lim sells vials) to the apothecary table and brew me an attack potion.',
    need: { item: 'attack_potion', qty: 1 },
    reward: { xp: 400, coins: 200 },
  },
  {
    skill: 'fletching', name: 'Fletching',
    teach: 'Now Fletching. With a knife, carve some logs into arrow shafts at the fletching bench beside the apothecary table. Bring me 15 arrow shafts.',
    need: { item: 'arrow_shaft', qty: 15 },
    reward: { xp: 400, coins: 200 },
  },
  {
    skill: 'hunter', name: 'Hunter',
    teach: 'Now Hunter! Take a hunting snare to the bird snares on the path to Bukit Timah and check them until something springs the trap.',
    need: { xp: 150 },
    reward: { xp: 400, coins: 250 },
  },
  {
    skill: 'construction', name: 'Construction',
    teach: 'Now Construction, so one day you can build your own kampong house! Chop some logs and saw them into planks at the sawmill in the lumber yard just south of the plaza. Bring me 5 planks.',
    need: { item: 'plank', qty: 5 },
    reward: { xp: 400, coins: 250 },
  },
].map(lesson);

export const LIFE_GRAD_WILD = {
  skills: ['farming', 'herblore', 'fletching', 'hunter', 'construction'],
  xp: 2400,
  coins: 14000,
  items: [['refine_scroll', 2], ['upgrade_stone', 25]],
};
