import { resourceLevel, workshopLevel } from './resourcelevels.js';

// Skill perks keep their original milestones. Recipe announcements follow
// the level at which the player can actually make each product.
// At levels 10, 25, 50, 75 and 99 most life skills unlock
// something you can feel while you train it (the life perks in lifeperks.js
// make you stronger in a fight instead; these make the skill itself better).
// Each rung's `fx` adds to the rungs below it (see skillunlocks.js):
//   double  extra chance of a double yield (logs, ore, fish, catches, stall loot, crops)
//   quick   chance an action happens twice in the same tick
//   save    chance a make keeps its inputs (a log is kept when lighting a fire)
//   keep    chance a tree, rock or trap you just used doesn't run dry
//   grow    crops grow this share faster
//   burn    fires you light burn this share longer
//   tip     tips at your hawker stall are this share bigger (Hawkering)
//   spray   chance an orchid cut gives an extra spray; keiki: more keikis (Orchid Breeding)
// A rung with `teleport` opens a teleport to the skill's best training area
// (an MRT station, from the skill guide); a rung with `recipe` names the new
// recipe that opens at that level (the recipe's own level gates it).
export const UNLOCK_LEVELS = [10, 25, 50, 75, 99];
// Past the last rung every effect above grows, in a straight line, to this
// many times its level-99 strength at level 9999 (unlockGrowth in
// skillunlocks.js; the owner asked for life-skill bonuses all the way to
// 9999), and on at the same pace to about x2.51 at 30,000, the life skills'
// top level. The rungs' `desc` strings give their level-99 strength.
export const UNLOCK_TOP_MULT = 1.5;
// The tests switch the level-based effects off (tests/seed.mjs), as they do
// golden hours, so the XP-an-hour balance checks measure the base rates;
// tests/skillshome.test.mjs switches them back on for itself.
export const UNLOCKS = { on: true };
// Skill teleports share one cooldown, in game ticks (600ms each): 5 minutes.
export const SKILL_TELEPORT_TICKS = 500;

function islandMilestones(reward, station, place) {
  return [
    { level: 10, name: 'Better ' + reward, desc: '+10% coins from ' + reward, fx: { contractCoins: .10 } },
    { level: 25, name: 'Steady practice', desc: '+10% XP from skill activities', fx: { activityXp: .10 } },
    { level: 50, name: place + ' teleport', desc: 'Teleport to ' + place, teleport: station },
    { level: 75, name: 'Trusted regular', desc: '+15% coins from ' + reward, fx: { contractCoins: .15 } },
    { level: 99, name: 'Island master', desc: '+15% coins and +15% skill activity XP', fx: { contractCoins: .15, activityXp: .15 } },
  ];
}

function workshopMilestones(work) {
  return [
    { level: 10, name: 'Careful measure', desc: '5% chance to keep making materials', fx: { save: .05 } },
    { level: 25, name: work, desc: '5% chance to make an extra batch', fx: { quick: .05 } },
    { level: 50, name: 'Workshop teleport', desc: 'Teleport to Kampong Glam', teleport: 'kampong_glam' },
    { level: 75, name: 'Less waste', desc: '10% more chances to keep materials', fx: { save: .10 } },
    { level: 99, name: 'Master of the workshop', desc: '5% more chances to keep materials and 5% more quick batches', fx: { save: .05, quick: .05 } },
  ];
}

export const SKILL_UNLOCKS = {
  parenting: [
    { level: 10, name: 'Bottle time', desc: '+5% XP for feeding', fx: { bottle: .05 } },
    { level: 25, name: 'Warm embrace', desc: '+5% XP for cuddles', fx: { cuddle: .05 } },
    { level: 50, name: 'Peekaboo', desc: '+5% XP for play', fx: { play: .05 } },
    { level: 75, name: 'Storyteller', desc: '+5% XP for stories', fx: { story: .05 } },
    { level: 99, name: 'Sweet dreams', desc: '+5% XP for naps', fx: { nap: .05 } },
  ],
  sailing: islandMilestones('freight', 'changi', 'Changi Coast'),
  photography: islandMilestones('photo commissions', 'sungei_buloh', 'Sungei Buloh'),
  textile_arts: islandMilestones('textile orders', 'chinatown', 'Chinatown'),
  music: islandMilestones('performances', 'marina_bay', 'Marina Bay'),
  pottery: workshopMilestones('Steady wheel'),
  tea_blending: workshopMilestones('Quick pour'),
  papermaking: workshopMilestones('Steady press'),
  kopi_brewing: workshopMilestones('Double brew'),
  kueh_making: workshopMilestones('Second tray'),
  freeganism: [
    { level: 10, name: 'Spot a spare', desc: '+5% chance of a second main find', fx: { double: .05 } },
    { level: 25, name: 'Careful sorting', desc: '10% chance to keep a collection site stocked', fx: { keep: .10 } },
    { level: 50, name: 'Market teleport', desc: 'Teleport to the Chinatown market', teleport: 'chinatown' },
    { level: 75, name: 'Quick sort', desc: '5% chance to search twice', fx: { quick: .05 } },
    { level: 99, name: 'Second chances', desc: '+10% chance of a second main find and +10% chance to keep a site stocked', fx: { double: .10, keep: .10 } },
  ],
  foraging: [
    { level: 10, name: 'Keen eye', desc: '+5% chance of an extra main pick', fx: { double: .05 } },
    { level: 25, name: 'Gentle hands', desc: '10% chance a patch stays ready', fx: { keep: .10 } },
    { level: 50, name: 'Wetland teleport', desc: 'Teleport to Sungei Buloh', teleport: 'sungei_buloh' },
    { level: 75, name: 'Quick picking', desc: '5% chance to pick twice', fx: { quick: .05 } },
    { level: 99, name: 'Island forager', desc: '+10% chance of an extra main pick and +10% chance a patch stays ready', fx: { double: .10, keep: .10 } },
  ],
  woodcutting: [
    { level: 10, name: 'Sturdy swing', desc: '+5% chance of double logs', fx: { double: 0.05 } },
    { level: 25, name: "Feller's rhythm", desc: '5% chance to chop twice in one go', fx: { quick: 0.05 } },
    { level: 50, name: 'Forest teleport', desc: 'Teleport to the Mandai Rainforest groves', teleport: 'mandai' },
    { level: 75, name: 'Evergreen', desc: '15% chance a tree stays standing after it would fall', fx: { keep: 0.15 } },
    { level: 99, name: 'Lumberjack legend', desc: '+10% double logs and 5% more quick chops', fx: { double: 0.10, quick: 0.05 } },
  ],
  mining: [
    { level: 10, name: 'Keen pick', desc: '+5% chance of double ore', fx: { double: 0.05 } },
    { level: 25, name: 'Prospector', desc: '10% chance a mined-out rock holds a fresh seam of ore', fx: { keep: 0.10 } },
    { level: 50, name: 'Quarry teleport', desc: 'Teleport to the Tuas Docklands quarries', teleport: 'tuas' },
    { level: 75, name: 'Deep seams', desc: '+15% chance a rock holds, +5% double ore', fx: { keep: 0.15, double: 0.05 } },
    { level: 99, name: 'Master miner', desc: '+10% double ore and +10% rocks that hold', fx: { double: 0.10, keep: 0.10 } },
  ],
  fishing: [
    { level: 10, name: 'Steady hands', desc: '+5% chance of a double catch', fx: { double: 0.05 } },
    { level: 25, name: 'Quick cast', desc: '5% chance to land two casts in one go', fx: { quick: 0.05 } },
    { level: 50, name: 'Harbour teleport', desc: 'Teleport to the Punggol fishing waters', teleport: 'punggol' },
    { level: 75, name: 'Big haul', desc: '+10% chance of a double catch', fx: { double: 0.10 } },
    { level: 99, name: 'Sea legend', desc: '10% more quick casts', fx: { quick: 0.10 } },
  ],
  hunter: [
    { level: 10, name: 'Tracker', desc: '+5% chance of a second catch', fx: { double: 0.05 } },
    { level: 25, name: 'Patient trapper', desc: '10% chance a trap stays set after it springs', fx: { keep: 0.10 } },
    { level: 50, name: 'Jungle teleport', desc: 'Teleport to the Mandai Rainforest hunting grounds', teleport: 'mandai' },
    { level: 75, name: 'Quick snares', desc: '5% chance to work a trap twice, +5% second catches', fx: { quick: 0.05, double: 0.05 } },
    { level: 99, name: 'Apex hunter', desc: '+15% traps that stay set, +10% second catches', fx: { keep: 0.15, double: 0.10 } },
  ],
  diving: [
    { level: 10, name: 'Deep breath', desc: '+5% chance of a double catch', fx: { double: 0.05 } },
    { level: 25, name: 'Quick fingers', desc: '5% chance to bring up two finds in one dive', fx: { quick: 0.05 } },
    { level: 50, name: 'Jetty teleport', desc: 'Teleport to the Sentosa Beach dive jetty', teleport: 'sentosa' },
    { level: 75, name: 'Reef sense', desc: '+10% chance of a double catch', fx: { double: 0.10 } },
    { level: 99, name: 'Pearl legend', desc: '10% more quick dives', fx: { quick: 0.10 } },
  ],
  // Orchid Breeding (orchids.js reads `spray`, `keiki` and `grow` itself).
  orchids: [
    { level: 10, name: 'Gentle snips', desc: '10% chance a cut gives an extra spray', fx: { spray: 0.10 } },
    { level: 25, name: 'Keiki whisperer', desc: '+10% chance a cut gives a keiki', fx: { keiki: 0.10 } },
    { level: 50, name: 'Orchid house teleport', desc: 'Teleport to Bukit Timah, by the Botanic orchid house', teleport: 'bukit_timah' },
    { level: 75, name: 'Green fingers', desc: 'Orchids bloom 10% faster', fx: { grow: 0.10 } },
    { level: 99, name: 'Master grower', desc: 'Orchids bloom 10% faster again, 10% more extra sprays', fx: { grow: 0.10, spray: 0.10 } },
  ],
  // Wau Kite-making: its benches' kept materials and double makes, a teleport to the first kite field.
  wau: [
    { level: 10, name: 'Neat paper', desc: '5% chance a kite keeps its materials', fx: { save: 0.05 } },
    { level: 25, name: 'Quick frames', desc: '5% chance to make two kites in one go', fx: { quick: 0.05 } },
    { level: 50, name: 'Kite field teleport', desc: 'Teleport to Marina Bay, by the kite field', teleport: 'marina_bay' },
    { level: 75, name: 'Master of the bench', desc: '+5% materials kept and 5% more double makes', fx: { save: 0.05, quick: 0.05 } },
    { level: 99, name: 'Wau master', desc: '+5% materials kept and 5% more double makes', fx: { save: 0.05, quick: 0.05 } },
  ],
  // Songbird Keeping (songbirds.js reads `song` and `feed` itself).
  songbirds: [
    { level: 10, name: 'Patient ear', desc: '10% chance a session teaches an extra note of song', fx: { song: 0.10 } },
    { level: 25, name: 'Light hand', desc: '10% chance a session saves its food', fx: { feed: 0.10 } },
    { level: 50, name: 'Bird corner teleport', desc: 'Teleport to Kampong Glam, by the bird corner', teleport: 'kampong_glam' },
    { level: 75, name: 'Kindred song', desc: '+10% extra notes and +10% food saved', fx: { song: 0.10, feed: 0.10 } },
    { level: 99, name: 'Master of the corner', desc: '+15% extra notes and +15% food saved', fx: { song: 0.15, feed: 0.15 } },
  ],
  archaeology: [
    { level: 10, name: 'Careful digger', desc: '+5% chance of a double find', fx: { double: 0.05 } },
    { level: 25, name: 'Keen eye', desc: '5% chance to dig twice in one go', fx: { quick: 0.05 } },
    { level: 50, name: 'Museum teleport', desc: 'Teleport to Chinatown, by Curator Siti\'s museum', teleport: 'chinatown' },
    { level: 75, name: 'Steady hands', desc: '+10% double finds, and 5% chance a restore keeps its materials', fx: { double: 0.10, save: 0.05 } },
    { level: 99, name: 'Master of the past', desc: '10% more quick digs, +10% materials kept restoring', fx: { quick: 0.10, save: 0.10 } },
  ],
  beekeeping: [
    { level: 10, name: 'Gentle hands', desc: '10% chance of an extra jar of honey each harvest', fx: { double: 0.10 } },
    { level: 25, name: 'Busy bees', desc: 'Hives fill 10% faster', fx: { grow: 0.10 } },
    { level: 50, name: 'Apiary teleport', desc: 'Teleport to Kranji, by the durian orchard apiary and your home', teleport: 'kranji' },
    { level: 75, name: 'Golden harvest', desc: '+15% chance of an extra jar of honey', fx: { double: 0.15 } },
    { level: 99, name: 'Queen of the kampong', desc: 'Hives fill 15% faster still, +10% extra honey', fx: { grow: 0.15, double: 0.10 } },
  ],
  kampong_keeping: [
    { level: 10, name: 'Happy hens', desc: '10% chance of one more egg, jug or bundle each collection', fx: { double: 0.10 } },
    { level: 25, name: 'Well fed', desc: 'Animals are ready 10% sooner', fx: { grow: 0.10 } },
    { level: 50, name: 'Farm teleport', desc: 'Teleport to Kranji, by the buffalo wallow and your home', teleport: 'kranji' },
    { level: 75, name: 'Prize stock', desc: '+15% chance of one more of what they give', fx: { double: 0.15 } },
    { level: 99, name: 'Kampong elder', desc: 'Animals are ready 15% sooner still, +10% more of what they give', fx: { grow: 0.15, double: 0.10 } },
  ],
  // Community Gardening shares one level and teleport. Seeded patches use
  // fx, while a pick from a shared bed uses only bedFx.
  farming: [
    { level: 10, name: 'Green thumb', desc: '10% chance of an extra crop from seeds and 5% chance of an extra main crop from a shared bed',
      fx: { double: 0.10 }, bedFx: { double: 0.05 } },
    { level: 25, name: 'Rich soil', desc: 'Seeded crops grow 10% faster and shared beds have a 10% chance to stay ready',
      fx: { grow: 0.10 }, bedFx: { keep: 0.10 } },
    { level: 50, name: 'Farm teleport', desc: 'Teleport to the Kranji farm patches', teleport: 'kranji' },
    { level: 75, name: 'Bumper crop', desc: '+15% chance of an extra crop from seeds and 5% chance to pick twice from a shared bed',
      fx: { double: 0.15 }, bedFx: { quick: 0.05 } },
    { level: 99, name: 'Kampong legend', desc: 'Seeded crops grow another 15% faster. Both methods gain +10% chance of an extra main crop and shared beds gain +10% chance to stay ready',
      fx: { grow: 0.15, double: 0.10 }, bedFx: { double: 0.10, keep: 0.10 } },
  ],
  cooking: [
    { level: 10, name: 'Practised hands', desc: '5% chance a dish keeps its ingredients', fx: { save: 0.05 } },
    { level: 25, name: 'New recipe: Boar rendang', desc: 'A slow curry: more damage to bosses for a while', recipe: 'boar_rendang' },
    { level: 50, name: 'Kitchen teleport', desc: 'Teleport to the Kranji Village range', teleport: 'kranji' },
    { level: 75, name: 'New recipe: Fish head curry', desc: 'A boss-night feast: boss damage and less damage taken', recipe: 'fish_head_curry' },
    { level: 99, name: 'Master chef', desc: '+10% ingredients kept and 10% chance to cook twice', fx: { save: 0.10, quick: 0.10 } },
  ],
  smithing: [
    { level: 10, name: 'Careful hammer', desc: '5% chance to keep your bars', fx: { save: 0.05 } },
    { level: 25, name: 'New recipe: Barbed hooks', desc: 'Iron hooks for Crafting fishing lures', recipe: 'barbed_hooks' },
    { level: 50, name: 'Forge teleport', desc: 'Teleport to the Pulau Ubin forge', teleport: 'pulau_ubin' },
    { level: 75, name: 'New recipe: Forged refine scrolls', desc: 'Hammer adamant into refine scrolls for refining gear', recipe: 'refine_scroll' },
    { level: 99, name: 'Master smith', desc: '+10% bars kept and 10% chance to forge twice', fx: { save: 0.10, quick: 0.10 } },
  ],
  crafting: [
    { level: 10, name: 'Neat cuts', desc: '5% chance to keep your materials', fx: { save: 0.05 } },
    { level: 25, name: 'New recipe: Feather lure', desc: 'Select a feather lure for +10% chance of a double catch', recipe: 'feather_lure' },
    { level: 50, name: 'Workshop teleport', desc: 'Teleport to the Kampong Glam workshop', teleport: 'kampong_glam' },
    { level: 75, name: 'Nimble fingers', desc: '10% chance to craft twice in one go', fx: { quick: 0.10 } },
    { level: 99, name: 'Master crafter', desc: '+10% materials kept, 5% more double crafts', fx: { save: 0.10, quick: 0.05 } },
  ],
  fletching: [
    { level: 10, name: 'Clean carving', desc: '5% chance to keep your logs', fx: { save: 0.05 } },
    { level: 25, name: 'New recipe: Bamboo decoy', desc: 'Decoys for Hunter: more second catches', recipe: 'bamboo_decoy' },
    { level: 50, name: 'Bench teleport', desc: 'Teleport to the Kranji work benches', teleport: 'kranji' },
    { level: 75, name: 'Swift knife', desc: '10% chance to fletch twice in one go', fx: { quick: 0.10 } },
    { level: 99, name: 'Master fletcher', desc: '+10% logs kept, 5% more double fletches', fx: { save: 0.10, quick: 0.05 } },
  ],
  construction: [
    { level: 10, name: 'Measure twice', desc: '5% chance to keep your materials', fx: { save: 0.05 } },
    { level: 25, name: 'Quick hands', desc: '5% chance to make twice in one go', fx: { quick: 0.05 } },
    { level: 50, name: 'Lumber yard teleport', desc: 'Teleport to Kranji, by the lumber yard', teleport: 'kranji' },
    { level: 75, name: 'Sure hammer', desc: '+5% materials kept and 5% more double makes', fx: { save: 0.05, quick: 0.05 } },
    { level: 99, name: 'Master builder', desc: '+5% materials kept and 5% more double makes', fx: { save: 0.05, quick: 0.05 } },
  ],
  hawkering: [
    { level: 10, name: 'Friendly smile', desc: 'Tips are 10% bigger', fx: { tip: 0.10 } },
    { level: 25, name: 'Quick hands', desc: '5% chance to serve two customers in one go', fx: { quick: 0.05 } },
    { level: 50, name: 'Hawker centre teleport', desc: 'Teleport to Marina Bay, by the hawker centre', teleport: 'marina_bay' },
    { level: 75, name: 'Wok hei', desc: '5% more double serves, tips 10% bigger', fx: { quick: 0.05, tip: 0.10 } },
    { level: 99, name: 'Hawker legend', desc: '5% more double serves, tips 10% bigger', fx: { quick: 0.05, tip: 0.10 } },
  ],
  tinkering: [
    { level: 10, name: 'Spare screws', desc: '5% chance a make keeps its materials', fx: { save: 0.05 } },
    { level: 25, name: 'Quick fingers', desc: '5% chance to make twice in one go', fx: { quick: 0.05 } },
    { level: 50, name: 'Workshop teleport', desc: 'Teleport to Kampong Glam, by the tinker\'s bench', teleport: 'kampong_glam' },
    { level: 75, name: 'Well oiled', desc: '+5% materials kept and 5% more double makes', fx: { save: 0.05, quick: 0.05 } },
    { level: 99, name: 'Master tinker', desc: '+5% materials kept and 5% more double makes', fx: { save: 0.05, quick: 0.05 } },
  ],
  enchanting: [
    { level: 10, name: 'Steady hand', desc: '5% chance an enchant keeps its materials', fx: { save: 0.05 } },
    { level: 25, name: 'Quick sigils', desc: '5% chance to enchant twice in one go', fx: { quick: 0.05 } },
    { level: 50, name: 'Circle teleport', desc: 'Teleport to Kampong Glam, by the enchanting circle', teleport: 'kampong_glam' },
    { level: 75, name: 'Deep focus', desc: '+5% materials kept and 5% more double enchants', fx: { save: 0.05, quick: 0.05 } },
    { level: 99, name: 'Master enchanter', desc: '+5% materials kept and 5% more double enchants', fx: { save: 0.05, quick: 0.05 } },
  ],
  herblore: [
    { level: 10, name: 'Steady pour', desc: '5% chance a brew keeps its herbs', fx: { save: 0.05 } },
    { level: 25, name: "New recipe: Angler's brew", desc: 'A brew for Fishing: more double catches', recipe: 'anglers_brew' },
    { level: 50, name: "New recipe: Tracker's brew", desc: 'A brew for Hunter: more second catches', recipe: 'trackers_brew' },
    { level: 75, name: "New recipe: Prospector's brew", desc: 'A brew for Mining: more double ore', recipe: 'prospectors_brew' },
    { level: 99, name: 'Master herbalist', desc: '+10% herbs kept and 10% chance to brew twice', fx: { save: 0.10, quick: 0.10 } },
  ],
  firemaking: [
    { level: 10, name: 'Warm embers', desc: 'Your fires burn 25% longer', fx: { burn: 0.25 } },
    { level: 25, name: 'Thrifty kindling', desc: '5% chance a log lights without burning away', fx: { save: 0.05 } },
    { level: 50, name: 'Woodland teleport', desc: 'Teleport to the Jurong Forest', teleport: 'jurong' },
    { level: 75, name: 'Long burn', desc: 'Your fires burn 50% longer still', fx: { burn: 0.5 } },
    { level: 99, name: 'Keeper of the flame', desc: '+15% logs kept', fx: { save: 0.15 } },
  ],
  thieving: [
    { level: 10, name: 'Light fingers', desc: '+5% chance of double stall loot', fx: { double: 0.05 } },
    { level: 25, name: 'Quick hands', desc: '10% chance a stall is not emptied by your theft', fx: { keep: 0.10 } },
    { level: 50, name: 'Market teleport', desc: 'Teleport to the Chinatown market', teleport: 'chinatown' },
    { level: 75, name: 'Deep pockets', desc: '+10% chance of double stall loot', fx: { double: 0.10 } },
    { level: 99, name: 'Master thief', desc: '+10% stalls left stocked and +10% double loot', fx: { keep: 0.10, double: 0.10 } },
  ],
};
// The anvil and the crafting table follow the workshop scale (#1067), so a
// rung naming their recipe opens with it, not on the gathering scale.
export const WORKSHOP_UNLOCK_SKILLS = new Set(['smithing', 'crafting']);
for (const [skill, ladder] of Object.entries(SKILL_UNLOCKS)) {
  const level = WORKSHOP_UNLOCK_SKILLS.has(skill) ? workshopLevel : resourceLevel;
  for (const rung of ladder) if (rung.recipe) rung.level = level(rung.level);
  ladder.sort((a, b) => a.level - b.level);
}
export const UNLOCK_SKILLS = Object.keys(SKILL_UNLOCKS);

// Which skill each continuous player action trains ('recipe' says itself).
export const ACTION_SKILL = {
  woodcut: 'woodcutting', mine: 'mining', fish: 'fishing', hunt: 'hunter', dive: 'diving', excavate: 'archaeology', stall: 'thieving', forage: 'foraging', reclaim: 'freeganism', garden: 'farming',
  cook: 'cooking', cookdish: 'cooking', smith: 'smithing', smelt: 'smithing', craft: 'crafting', hawk: 'hawkering',
};
// Actions that gather (a double yield applies) and actions that make (inputs can be kept).
export const GATHER_KINDS = new Set(['woodcut', 'mine', 'fish', 'hunt', 'dive', 'excavate', 'stall', 'forage', 'reclaim', 'garden']);
export const MAKE_KINDS = new Set(['cook', 'cookdish', 'smith', 'craft', 'recipe']);

// Consumables carried in the pack that boost a gathering skill: each use of the
// skill spends one and adds `double` to the double-yield chance. Made by other
// skills, so the life skills feed one another (see the recipes they name).
export const GATHER_CONSUMABLES = {
  hunter: { id: 'bamboo_decoy', double: 0.10 },
};
// Fishing spends only the selected tackle, once in resolveFish.
export const FEATHER_LURE_DOUBLE = 0.10;
// Herblore brews (trades.js POTIONS) whose fx key adds to a skill's double-yield chance.
export const GATHER_BREW_KEYS = { fishing: 'fishYield', hunter: 'huntYield', mining: 'mineYield', foraging: 'forageYield' };
