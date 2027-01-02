import { FIELD_BY_HARVEST, FIELD_FIND_CHANCE, FIELD_MATERIALS, fieldGearId } from '../data/fieldMaterials.js';
import { fieldEffect } from '../data/fieldFittings.js';
import { fieldRecipes } from '../data/fieldRecipes.js';
import { PARADE_LIGHTS } from '../data/parade.js';
import { TRAIL_BY_ITEM } from '../data/hiddenTrails.js';
// Skill guides: for each skill, what it's for, where it's done, and every
// thing you can gather or make with the level it needs; and the Resources
// index, which says for any item where it comes from and what it goes into.
// All of it is built from the game data (objects, recipes, drop tables,
// shops), so a new tree, recipe, crop or monster drop shows up here on its
// own. Kept free of the DOM: src/ui/skillguideui.js draws it, and the tests
// check it headlessly (tests/skillguide.test.mjs).
import { OBJECTS } from '../data/objects.js';
import { PORT_BY_NODE } from '../data/portResources.js';
import { TACKLE, WATER_SITES, fishingPool, selectCatches, siteLevel, tackleForItem, tackleReason, weightedFishXp } from '../data/fishingWaters.js';
import { NPCS, RARE_DROP_TABLE, SIGNATURE_BOSS_IDS, getNpc } from '../data/npcs.js';
import { ITEMS, getItem } from '../data/items.js';
import { combatDropChance, lootTier, rewardLevel } from '../data/combatDrops.js';
import { equipmentPower, gearRetention, minimumDropLevel } from '../data/dropEquipment.js';
import { ARMOUR_FAMILY, CLASSES, CLASS_BY_ID, canWield, classGearOptions, equivalentArmour, equivalentWeapon } from '../data/classes.js';
import { QUESTS } from '../data/quests.js';
import { SMELT, SMITH } from '../data/smithing.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { gearRequirementText } from './gear.js';
import { DISHES } from '../data/cooking.js';
import { CRAFT } from '../data/crafting.js';
import { CROPS, CROP_BY_SEED, POTIONS, FLETCH, HUNT, HIDE_CRAFT, cropFor } from '../data/trades.js';
import { CONSTRUCT } from '../data/construction.js';
import { HOME_UPGRADES } from './home.js';
import { ISLAND_LIFE, LANDINGS, PATTERNS, PHOTO_ASSIGNMENTS, SAILING_FINDS, TUNES, VOYAGES } from '../data/islandlife.js';
import { PARENTING_MILESTONES } from '../data/parenting.js';
import { ISLAND_TRADES, TRADE_RECIPES, TRADE_WORKSHOPS } from '../data/islandTrades.js';
import { MUSIC_PROJECTS, musicTuneChart } from '../data/islandmusic.js';
import { PHOTO_WALKS } from '../data/photowalks.js';
import { PIANO_SCORES } from '../data/piano.js';
import { SAILING_PRACTICE } from '../data/sailing.js';
import { TEXTILE_PROJECTS } from '../data/textiles.js';
import { SIGNATURE, ORDER_BY_ID, STALL_RENT } from '../data/hawkering.js';
import { SHOPS } from '../data/shops.js';
import { CLUE_TIERS } from '../data/clues.js';
import { SPELLS, spellsFor } from '../data/magic.js';
import { PRAYERS } from '../data/prayers.js';
import { PERK_TRACKS, PERK_EVERY } from '../data/perks.js';
import { SLAYER_TASKS, SLAYER_REWARDS } from '../data/slayer.js';
import { LIFE_STAGES, LIFE_STAGES_ADV, LIFE_STAGES_WILD } from '../data/lifeskills.js';
import { BONE_IDS, boneXp, ALTAR_XP_MULT } from '../data/bones.js';
import { COOKING, GEM_TABLE, gemChance, HERB_FORAGE, FISH_TOOL_NAME, TREE_LOGS_MIN, TREE_LOGS_MAX, ROCK_ORES_MIN, ROCK_ORES_MAX, FIRE_XP, makeXp, PERFECT_COOK_CHANCE, ROARING_FIRE_CHANCE, bonusRecipeXp } from './skilling.js';
import { fireSpecialtyRate, specialtyRate } from './lifespecialties.js';
import { XP_RATE } from '../config.js';
import { resourceXpMult } from './skillset.js';
import { CODEX_IDS, bossBonusDrops, championGearDrops, championClassEquipmentDrops, classEquipmentDrops, dropChances } from './codex.js';
export { bestSpotsFor, trainingSpots } from './regionalLevels.js';
import { DIVE_SPOT_BY_ID, PEARL_GRADES } from '../data/diving.js';
import { DIG_SITE_BY_ID, RELIC_CHANCE, restoreRecipes } from '../data/archaeology.js';
import { ORCHIDS, HYBRIDS, ORCHID_BY_ID, ORCHID_BY_ITEM, CROSS_SEEDLINGS, POT_SHARE } from '../data/orchids.js';
import { orchidXpMult } from './orchids.js';
import { gatherCycleTicks } from './skillunlocks.js';
import { ENCHANT_RECIPES, SECOND_SOCKET_LEVEL, SHARD, ESSENCE, glyphDetails, parseGlyph, parseCharm } from '../data/enchanting.js';
import { EMPYREAN_LEVEL } from '../data/tooltiers.js';
import { resourceLevel, workshopLevel } from '../data/resourcelevels.js';
import { APIARIES, FRAME, HONEY_YIELD, HOME_HIVE, PROPOLIS_CHANCE, JELLY_CHANCE } from '../data/beekeeping.js';
import { TINKER_RECIPES, PARTS, REPAIR_KIT, parseGadget, GADGET_KINDS, gadgetFxText } from '../data/tinkering.js';
import { WAU_RECIPES, KITE_BY_ID, KITE_FLIGHTS } from '../data/wau.js';
import { SONGBIRDS, AUTO_ANSWERS, SESSION_BASE, SESSION_ANSWER } from '../data/songbirds.js';
import { songbirdXpMult } from './songbirds.js';
import { CULL_GOODS, isHarmless, TOKEN_SHOP } from './culling.js';
import { roundsForArrow, roundsForClass } from './rounds.js';
import { FARMS, FEED, PRODUCE_YIELD, HOME_PEN } from '../data/kampongkeeping.js';
import { materialKind, materialPoints, materialFeedXp } from './materials.js';
import { goodsKind, goodsPoints } from './offerings.js';
import { isSalvageable } from './salvage.js';

const name = (id) => (ITEMS[id] ? getItem(id).name : id);
const objsOf = (pred) => Object.entries(OBJECTS).filter(([, d]) => pred(d)).map(([id]) => id);
const TICK_S = 0.6;
const cycleMinutes = (ticks) => Math.round(gatherCycleTicks(ticks) * TICK_S / 60 * 10) / 10;

// One line on why each skill matters, and the objects to walk to.
export const SKILL_GUIDES = {
  parenting: { use: 'Care for your baby A-Worthling anywhere. Match requests for extra XP. From Lv 40, choose paid family plans to earn permanent training bonuses.' },
  ...Object.fromEntries(ISLAND_LIFE.map((s) => [s.id, { use: s.desc }])),
  ...Object.fromEntries(ISLAND_TRADES.map((s) => [s.id, { use: s.desc,
    ...(TRADE_WORKSHOPS[s.id] ? { where: [TRADE_WORKSHOPS[s.id].objId] } : {}),
  }])),
  woodcutting: { use: `Logs feed Firemaking, Fletching and Construction. Pair saga logs with rough calcite to carve a spinning top. Find rare endgame trees from level ${resourceLevel(100)} and cut Empyrean figs in the Shadow Rift at level ${resourceLevel(EMPYREAN_LEVEL)}. Each ordinary tree holds 10 to 20 logs. A lucky chop brings the whole tree down at once for ten times the logs left, with XP for every log. The chance starts at 5% and rises with your level and axe.` },
  mining: { use: `Smelt ore into bars for Smithing and use gems and gold in Crafting. Examine a rough stone to see which logs match it for a Singapore souvenir. Rare veins open from level ${resourceLevel(100)}, up to the Empyrean lodes in the Celestial Peaks at level ${resourceLevel(EMPYREAN_LEVEL)}. Each rock holds 10 to 20 ores. A lucky swing breaks the whole seam free at once for ten times the ore left, with XP for every ore. The chance starts at 5% and rises with your level and pickaxe.` },
  fishing: { use: 'Tap a fish for its waters, bait and your best catch. Each species earns its own XP. A passing school lets you catch one species in half the usual time.' },
  hunter: { use: `Check traps for meat and hides, or follow wildlife tracks for shed feathers, fur and shells. Use these finds to craft lures and gear. From level ${resourceLevel(100)}, some hunting grounds also supply rare ingredients for brews. A whole flock or herd can yield 10 to 140 finds at once, each giving XP. The chance starts at 5% and rises with your level.` },
  diving: { use: `Follow the Shell shallows signs from Sentosa MRT and stand on a mask tile by the water. Dive the reefs for shells, sea glass and coral (shops buy them), and pearls from the oyster beds for pearl jewellery. A dive lasts your breath, then you come up for air: your level and dive gear (a snorkel, a mask, fins and on up) let you stay down longer. From level ${resourceLevel(100)}, reefs in the far regions. A whole reef bed gives 10 to 140 catches at once, with XP for each. The chance starts at 5% and rises with your level. You can also find a sunken chest.` },
  tinkering: { use: 'At a tinker\'s bench (the lumber yards in Kampong Glam and Kranji, or Pulau Ubin’s Boatbuilders’ Yard) hammer Smithing\'s bars into cogs, take spare gear apart for scrap, fine and boss parts (Take apart), and build gadgets that help your life skills: an ore sorter, a log winch, a tide clock, a spring trap, a dowsing compass, a bellows pump, a seed drill, fire bellows, a tinker\'s toolkit for the making skills, a pollinator drone for your hives, and for the island skills a camera rig (Photography) and a tide chart (Sailing). Carry one and it gives its skill a small boost; it wears with use, and a repair kit in your pack patches it up.', where: ['tinker_bench'] },
  enchanting: {
    use: 'At an enchanting table, choose Bind glyphs. Offensive glyphs fit weapons, gloves, rings and amulets. Defensive glyphs fit helmets, body and leg armour, shields, boots and capes.',
    where: ['enchanting_table', 'essence_crystal'],
    tips: [
      `Weapons gain a second socket at Enchanting ${SECOND_SOCKET_LEVEL}. Gear upgrades can carry bound glyphs over.`,
      'Use arcane shards from bosses and champions to empower, lift out or transmute a bound glyph.',
      'Mine rune essence near MacRitchie Reservoir. At the table, turn essence into runes for Magic, glyphs or charms. Higher glyph tiers need crystals from Mining. Charms use finds from Archaeology.',
      `At Enchanting ${resourceLevel(EMPYREAN_LEVEL)}, make tier VII glyphs with Empyrean ore, nacre and dawn-silk paper, or Empyrean charms with prism glass and simurgh pinions.`,
    ],
  },
  archaeology: { use: 'Start at the museum teaching trench in Chinatown. Dig the island\'s heritage sites for pottery shards, old coins and other finds, and now and then an encrusted relic. Clean relics at the restoration bench in Chinatown (you need a soft brush), then give the restored pieces to Curator Siti beside it: each site\'s three pieces make a museum set, with coins, XP, a title, and relics a little likelier from then on. You can dig with your hands; a trowel makes you faster. Everyday and ancient things only. A rich layer gives 10 to 140 finds at once. The chance starts at 5% and rises with your level.', where: ['restoration_bench'] },
  orchids: { use: 'Start at the Botanic orchid house in Bukit Timah, west of the MRT. Buy seedlings from a farm shop, pot one in an empty pot (tap it) and it blooms on its own clock; then cut its sprays, for coins, for Textile Arts\' orchid dye and for Photography\'s orchid house picture. Cut blooms now and then leave a keiki (a seedling) to pot again. When two kinds that make a hybrid bloom in the same house, cross them at the house\'s board for hybrid seedlings: a hybrid\'s first bloom registers it in the Orchid Registry (a Collection log page), with coins and XP, and the nursery sells its seedlings from then on. Build a shade-house beside your kampong home with Construction for more pots of your own. Auto gather cuts and repots for you, pot after pot.', where: ['orchid_board'] },
  beekeeping: { use: 'Keep bees at the twelve apiaries round the island (the first is just outside Kampong Glam) and, once built with Construction, at your kampong home. Put a hive frame in an empty hive; the bees fill it on their own clock, then calm them with a bee smoker and lift it out for honey and beeswax, now and then propolis or royal jelly. Farmer Lim (in Kampong Glam and Kranji) sells frames and smokers; a workbench builds frames from planks and wax. Home hives make the honey of the flowers growing in your patches nearby, and a working hive helps nearby crops give an extra one now and then. Honey goes into dishes, beeswax into candles and frames, propolis and royal jelly into brews.',
    where: [...APIARIES.map((a) => a.hive), HOME_HIVE] },
  wau: { use: 'Make Malay wau kites at a kite-maker\'s bench (by the Marina Bay and Punggol kite fields) from logs and feathers, the endgame kites with a bar for the bridle; you need a knife. Then fly them at a kite field: tap the windsock and the kite goes up for a few seconds; tug the string when a gust comes (the window\'s big button) to carry it higher, for more XP. A heavier kite needs more wind, so the later kites fly only at the windier fields (Changi, Punggol, the Celestial Peaks), and a storm grounds them all. A kite lasts ten flights. Every seventh day is kite festival day, when every flight wins prize money too. Hang your best kite on a pole beside your kampong home. Auto gather flies for you, flight after flight.', where: ['wau_bench', 'kite_field'] },
  songbirds: { use: 'Buy a hand-reared fledgling from the keeper at the bird corner in Kampong Glam (its board), never a wild-caught bird. Train its song at the corner\'s cage hooks: a session lasts a few seconds and feeds the bird a handful of its favourite food (a Community Gardening crop: chillies for a zebra dove, mangosteens for a magpie-robin...). Three times it pauses for your answer: whistle back in the pause (the window\'s big button) and it learns more song, for more XP. Each session raises its song towards its kind\'s best. Every Sunday of the island\'s calendar (the day after the kite festival) the singing contest is on: enter each bird once for prize money, ribbons and XP. A bird with its full song teaches you the Merbok\'s Call for the Music stages, and calls the wild birds close when you hunt (more second catches at traps). Higher levels keep more birds and better singers. Auto gather trains for you, session after session.', where: ['bird_corner'] },
  farming: { use: 'Start in Kampong Glam. Each pick from a shared bed gives two ingredients for kopi or kueh, with no seeds needed. Buy seeds at Kranji Farm Supplies to plant your own patches. All eight durians, from D13 to golden durian, can give nearby home hives durian blossom honey. About one seeded harvest in 20 gives 10 to 140 times its yield again, with XP for every crop.', where: ['farm_patch'] },
  kampong_keeping: { use: 'Look after farm animals at the twelve farms round the island (the kampong hens in Kampong Glam to start) and, once built with Construction, in your kampong home\'s yard. Fill an animal pen\'s trough with kampong feed (Farmer Lim sells it); the animals eat and settle in on their own clock, then collect what they give: eggs, milk, wool, koi for a happy new pond, feathers and more. Feed them a treat they love from your farm (each animal\'s is listed below) for one more. Eggs and milk go into dishes, wool into knits, and the hens\' feathers into arrows. The animals are friends, never harmed. About one collection in 20 is a bumper day.',
    where: [...FARMS.map((f) => f.pen), HOME_PEN] },
  cooking: { use: `Food heals you in a fight; better food heals more. From level ${resourceLevel(100)} the endgame fish cook into dishes that heal a share of your life, and some boost you too.`, where: ['range', 'fire'] },
  smithing: { use: `Smelt ore into bars at a furnace, then forge weapons, armour and upgrade stones at an anvil. Obsidian and higher bars each use one granite as flux. Granite rocks in Tekong Deep Mine require Mining level ${OBJECTS.granite_rock.level}. Click the ingredient in a recipe to find deposits. You can smelt Empyrean ore at Smithing ${workshopLevel(EMPYREAN_LEVEL)}. You need Mining ${resourceLevel(EMPYREAN_LEVEL)} to gather the ore yourself.`, where: ['furnace', 'anvil'] },
  crafting: { use: `Make jewellery, pottery, leather armour, refine scrolls and upgrade wards. To carve a Singapore souvenir, bring a chisel, two matching logs and one rough stone to a crafting table. From Crafting ${workshopLevel(100)}, turn endgame ores and bars into jewellery for every fighting style and the Dancer’s war fans and whips.`, where: ['crafting_table'] },
  fletching: { use: `Use a knife to turn local wood into arrow shafts, bows, staves and wands. You can also fletch fishing lures and Hunter decoys. From level ${resourceLevel(100)} the endgame logs make the obsidian to eternal bows, staves, wands and rifles. Empyrean logs and bars make the highest-tier fishing rods, nets and snares.`, where: ['fletching_bench'] },
  herblore: { use: `Potions that boost you in a fight for several minutes. From level ${resourceLevel(100)}, endgame crops, Hunter catches and ashes brew far stronger ones.`, where: ['apothecary_table'] },
  construction: { use: `Saw logs into planks at a sawmill, fire clay into bricks at a kiln, and build furniture from planks, nails (hammered from bars with Smithing) and bricks at a workbench. All three stand at the lumber yards in Kampong Glam and by Kranji Village, where there’s also a public anvil. Pulau Ubin’s Boatbuilders’ Yard has a public sawmill. Then build up your kampong home room by room in its Build window: each build pays a lump of Construction XP and gives your home a perk. From level ${resourceLevel(100)} the endgame logs and bars make the finest furniture.`, where: ['sawmill', 'kiln', 'workbench'] },
  hawkering: { use: `Rent your own stall at the Marina Bay hawker centre (${STALL_RENT.toLocaleString('en-GB')} coins) and serve the townsfolk who queue: each wants a dish you have (from your pack, or your bank), pays about a shop's price plus a tip, and gives Hawkering XP. Serve before their patience runs out; a long streak brings bigger tips and the stall's reputation grows. Turn on auto-serve (the auto gather switch) to keep serving from what you carry. Levels bring more counters, faster service, VIP regulars and signature dishes cooked at the stall's wok; from level ${ORDER_BY_ID.grilled_dorado.level} customers ask for the endgame dishes. Your stall's Menu tab lists every order.`, where: ['hawker_counter'] },
  firemaking: { use: 'Light a fire anywhere to cook on (use logs from your bag; you need a tinderbox). The endgame logs leave ashes, which Herblore and the A-Worthy Monument take.' },
  thieving: { use: `Pick pockets for coins, or steal from stalls for food, gems, spices, dyes, seeds, fish and jewellery. From level ${resourceLevel(100)}, pick rich marks’ pockets and crack locked chests in the far regions.` },
  agility: { use: `Train by running obstacle courses or fighting as a Dancer. Courses can award Marks of grace. From level ${resourceLevel(100)}, six long courses open up across the island.` },
  // Fighting skills: a short reference (perks, gear and where to train).
  attack: { use: 'Melee power: how hard your melee hits are. Every 20 levels unlocks a passive perk, and higher levels let you wield better weapons.', combat: true },
  defence: { use: 'Shrugs off hits and unlocks armour. Every 20 levels unlocks a passive perk that helps in every fighting style.', combat: true },
  ranged: { use: 'Bow, gun and throwing weapon damage. Every 20 levels unlocks a passive perk, and higher levels unlock better bows and hide armour.', combat: true },
  magic: { use: 'Spell power. Every 20 levels unlocks a passive perk, and higher levels unlock better staves and robes.', combat: true },
  hitpoints: { use: 'Your life. It rises as you deal damage in any style. Eat food to heal: the better the food, the more it heals.', combat: true },
  prayer: { use: `Unlocks Blessings (always-on, in slots that grow with your level) and powers the Faith Burst. Bury bones anywhere, or offer them at an A-Worthy Monument for ${ALTAR_XP_MULT}x XP.`, combat: true, where: ['shrine'] },
  slayer: { use: 'Tasks from Slayer Master Rajan. On task you hit harder and sometimes get a second helping of loot; points buy rewards.', combat: true },
};
// Auto Gather can follow the best reachable source or a saved list of picks.
const handPicked = ISLAND_TRADES.filter((s) => s.group === 'gathering').map((s) => s.id);
export const PICK_SKILLS = new Set(['woodcutting', 'mining', 'fishing', 'hunter', 'diving', 'archaeology', ...handPicked, 'farming']);
for (const id of PICK_SKILLS) {
  if (id === 'fishing') continue; // Schools speed up casts. They cannot be gathered all at once.
  const guide = SKILL_GUIDES[id];
  if (id === 'farming') {
    guide.use += ' At higher levels you can pick an entire shared bed more often.';
    continue;
  }
  if (id === 'freeganism') {
    guide.use += ' Start at a surplus snack tray in Kampong Glam. No tools needed. Some searches turn up an extra offer. Open Neighbourhood requests to share it. Take pantry fillings to the kueh steamer, spices to the kopi counter, cogs to Tinkering and timber to Construction. Choose several sites to keep gathering while they restock. A lucky search recovers the whole lot.';
  } else if (handPicked.includes(id)) guide.use += ' A lucky harvest can pick everything left in a patch at once.';
  guide.use += ' The farther your skill level is above the resource’s requirement, the more often you gather it all at once.';
}
export const ACTIVITY_SKILLS = [...ISLAND_LIFE.map((s) => s.id), 'parenting'];
export const GUIDE_SKILLS = Object.keys(SKILL_GUIDES);
export const GATHER_SKILLS = [...PICK_SKILLS, 'beekeeping', 'kampong_keeping', 'thieving', 'agility'];
// (Orchid Breeding grows on its own clock too, but its guide sits with the making skills: orchids and crosses as recipes.)
// Crops, hives and animals grow on their own clock. Community Gardening
// also has shared beds, so it belongs to both check-ins and Auto Gather.
export const CHECKIN_SKILLS = new Set(['farming', 'beekeeping', 'kampong_keeping']);
// (Songbird Keeping trains on a timer, as Farming grows: its guide lists its birds, and what each eats, as recipes.)
export const MAKE_SKILLS = ['smithing', 'cooking', 'crafting', 'fletching', 'herblore', 'firemaking', 'construction', 'hawkering', 'enchanting', 'tinkering', 'orchids', 'wau', 'songbirds', ...Object.keys(TRADE_RECIPES)];
export const COMBAT_SKILLS = ['attack', 'defence', 'ranged', 'magic', 'hitpoints', 'prayer', 'slayer'];

// Tool tags, as the gathering and making code checks them (game.hasTool).
export const TOOL_NAMES = { smoker: 'a bee smoker', axe: 'an axe', pickaxe: 'a pickaxe', hammer: 'a hammer', knife: 'a knife', chisel: 'a chisel', tinderbox: 'a tinderbox', snare: 'a hunting snare', divegear: 'dive gear', trowel: 'a trowel', brush: 'a soft brush', ...Object.fromEntries(Object.entries(FISH_TOOL_NAME).map(([k, v]) => [k, `a ${v}`])) };
// What every hive harvest can give besides its honey (beekeeping.js), and how often.
const HIVE_GIFTS = { beeswax: 1, propolis: PROPOLIS_CHANCE, royal_jelly: JELLY_CHANCE };
// What a bird's nest holds (Game.openNest rolls the same table).
const NEST_TABLE = [{ id: 'coins', weight: 50 }, { id: 'sapphire', weight: 18 }, { id: 'emerald', weight: 12 }, { id: 'ruby', weight: 7 }, { id: 'diamond', weight: 3 }];

const share = (list, e) => (e.weight || 0) / (list.reduce((s, x) => s + (x.weight || 0), 0) || 1);
const respawnText = (ticks) => (ticks ? `respawns in ${Math.round(ticks * TICK_S)}s` : 'never runs dry');

// ---------------- Gathering ----------------

let _gather = null;
// Keep every species in the catalogue for map search, even when the
// current tackle cannot attract it.
function waterSource(id, def) {
  const catches = def.catches;
  const byTackle = Object.keys(TACKLE).map((key) => [key, new Set(selectCatches(def, key).map((c) => c.id))]);
  const entry = Object.fromEntries(byTackle.map(([key]) => [key, siteLevel(def, key)]));
  const gives = catches.map((c) => ({
    id: c.id, level: c.level, xp: c.xp, night: c.night ?? def.night,
    chance: share(catches, c), tackles: byTackle.filter(([, ids]) => ids.has(c.id)).map(([key]) => key), entry,
  }));
  return {
    key: id, skill: 'fishing', name: def.name, water: def.water, level: def.level,
    xp: weightedFishXp(catches), tool: def.tool, respawn: 0, objIds: [id], gives,
    note: def.water + ' · ' + catches.map((c) => name(c.id) + ' (level ' + c.level + ')').join(', '),
  };
}

// The tackle and species views share unlock rules and eligible waters.
let _tackleGuide;
export function tackleGuide() {
  if (_tackleGuide) return _tackleGuide;
  _tackleGuide = Object.entries(TACKLE).map(([key, tackle]) => {
    const fish = [];
    for (const species of fishCatalogue()) {
      const sites = [];
      for (const water of species.waters) {
        const rig = water.rigs.find(r => r.id === key);
        if (rig) sites.push({ id: water.key, name: water.name, water: water.water, level: rig.level });
      }
      if (!sites.length) continue;
      sites.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
      fish.push({ id: species.id, name: species.name, catch: species.catch, sites });
    }
    fish.sort((a, b) => a.sites[0].level - b.sites[0].level || a.name.localeCompare(b.name));
    return { key, tackle, fish };
  });
  return _tackleGuide;
}

/** Species gallery across all waters, independent of the player's level and bag.
 * A tackle's entry level can be higher than the fish's own level. */
let _fishCatalogue;
export function fishCatalogue() {
  if (_fishCatalogue) return _fishCatalogue;
  const species = new Map();
  const byUnlock = (a, b) => a.level - b.level || a.name.localeCompare(b.name);
  for (const source of gatherSources()) {
    if (source.skill !== 'fishing') continue;
    for (const give of source.gives) {
      if (give.fromFish || !give.tackles?.length) continue;
      const rigs = give.tackles.map(id => ({ id, level: Math.max(give.level, give.entry[id]) }))
        .filter(rig => Number.isFinite(rig.level))
        .sort((a, b) => a.level - b.level || TACKLE[a.id].name.localeCompare(TACKLE[b.id].name));
      if (!rigs.length) continue;
      const id = give.id, level = rigs[0].level;
      if (!species.has(id)) {
        const label = name(id).replace(/^Raw /, '').replace(/^./, c => c.toUpperCase());
        const original = OBJECTS[source.key].catches.find(c => c.id === id);
        species.set(id, { id, name: label, level, catch: original, waters: [] });
      }
      const fish = species.get(id);
      fish.level = Math.min(fish.level, level);
      fish.waters.push({ key: source.key, name: source.name, water: source.water, level, rigs });
    }
  }
  for (const fish of species.values()) fish.waters.sort(byUnlock);
  _fishCatalogue = [...species.values()].sort(byUnlock);
  return _fishCatalogue;
}

/** Fish-specific requirements for search, map markers and the Codex. A lure
 *  can need a higher level here than the species itself (two bites to cast). */
export function fishRequirement(game, source, give) {
  const selected = game?.fishingTackle || 'grub';
  const level = game?.skills?.level?.('fishing') || 1;
  const options = give.tackles.map((key) => {
    const gear = TACKLE[key], needed = Math.max(give.level, give.entry?.[key] ?? siteLevel(OBJECTS[source.key], key));
    const ready = level >= needed && game?.inventory?.count?.(gear.itemId) > 0;
    return { key, level: needed, name: gear.name, ready, active: ready && key === selected, reusable: !gear.consumable };
  });
  return options.sort((a, b) => Number(b.active) - Number(a.active) || Number(b.ready) - Number(a.ready)
    || a.level - b.level || Number(b.reusable) - Number(a.reusable))[0];
}

/** Recalculate weights and availability without changing the shared catalogue. */
export function fishingSource(game, source) {
  const def = OBJECTS[source.key], tackle = game.fishingTackle || 'grub';
  const pool = fishingPool(game, def), level = siteLevel(def, tackle);
  const chances = new Map(pool.map((c) => [c.id, share(pool, c)]));
  const gives = source.gives.map((g) => {
    const chance = chances.get(g.fromFish || g.id) || 0;
    return { ...g, chance: g.fromFish ? chance * FIELD_FIND_CHANCE : chance };
  });
  return { ...source, tackle, pool, gives, available: !!pool.length, reason: tackleReason(game, def),
    level: Number.isFinite(level) ? level : source.level, xp: pool.length ? weightedFishXp(pool) : 0 };
}

/** Every gathering source, one per node kind: { key, skill, name, level, xp,
 *  gives: [{ id, min, max, chance }], tool, respawn (ticks), lasts (gathers
 *  before it runs dry, on average), objIds, note }. */
export function gatherSources(game) {
  if (game) return gatherSources().map((s) => s.skill === 'fishing' ? fishingSource(game, s) : s);
  if (_gather) return _gather;
  const out = [];
  const add = (s) => {
    const region = PORT_BY_NODE[s.key];
    if (region) s.note = [region.country, s.note].filter(Boolean).join(' · ');
    out.push({ min: 1, ...s, level: s.level || 1 });
  };
  for (const [id, d] of Object.entries(OBJECTS)) {
    if (d.type === 'tree') {
      add({ key: id, skill: 'woodcutting', name: d.name, level: d.level, xp: d.xp, tool: 'axe', respawn: d.respawn, lasts: d.depleteChance ? (TREE_LOGS_MIN + TREE_LOGS_MAX) / 2 : 0, objIds: [id],
        gives: [{ id: d.gives, chance: 1 }, { id: 'birds_nest', chance: 0.008, rare: true }, ...HERB_FORAGE.map((h) => ({ id: h, chance: 0.03 / HERB_FORAGE.length, rare: true }))],
        note: d.night ? '+25% XP at night' : '' });
    } else if (d.type === 'forage' || d.type === 'garden' || d.type === 'reclaim') {
      const note = d.type === 'garden' ? 'Shared bed · Each pick gives both items'
        : d.offers ? 'Guaranteed pair · Up to one extra per search'
        : d.type === 'reclaim' ? 'Each search gives both items' : 'Pick by hand';
      add({ key: id, skill: d.skill, name: d.name, level: d.level, xp: d.xp, respawn: d.respawn, lasts: d.picks, objIds: [id],
        gives: [{ id: d.gives, chance: 1 }, { id: d.fibre, chance: 1 }, ...(d.offers || [])], note });
    } else if (d.type === 'raincap') {
      add({ key: id, skill: 'herblore', name: d.name, level: d.level, xp: d.xp, objIds: [id],
        gives: [{ id: 'raincap_mushroom', min: 3, max: 3, chance: 1 }], note: 'Forage just after rain' });
    } else if (d.type === 'rock') {
      // Cache only level-one odds and the conditional gem weights. Each
      // player sees their actual odds at render time, including field finds.
      const gives = d.gemRock ? GEM_TABLE.map((g) => ({ id: g.id, chance: share(GEM_TABLE, g) }))
        : [{ id: d.gives, chance: 1 }, ...GEM_TABLE.map((g) => {
          const gemShare = share(GEM_TABLE, g);
          return { id: g.id, chance: gemChance(1, { find: 0 }) * gemShare, gemShare, rare: true };
        })];
      add({ key: id, skill: 'mining', name: d.name, level: d.level, xp: d.xp, tool: 'pickaxe', respawn: d.endless ? 0 : d.respawn, lasts: d.endless ? 0 : (ROCK_ORES_MIN + ROCK_ORES_MAX) / 2, objIds: [id], gives,
        note: d.gemRock ? 'Each swing yields a gem' : '' });
    } else if (d.type === 'fishing') {
      if (WATER_SITES[id] && d.catches?.length) add(waterSource(id, d));
    } else if (d.type === 'dive') {
      // A reef holds one catch. Oyster beds give pearls too (diving.js).
      const c = d.catches[0], p = DIVE_SPOT_BY_ID[id]?.pearl;
      const pearls = p ? PEARL_GRADES.map((pid, i) => ({ id: pid, chance: p.chance * (p.w[i] || 0) / p.w.reduce((a, b) => a + b, 0), rare: true })).filter((g) => g.chance > 0) : [];
      add({ key: id, skill: 'diving', name: name(c.id), spot: d.name, level: c.level, xp: c.xp, respawn: 0, objIds: [id],   // (no tool needed: you can free-dive)
        gives: [{ id: c.id, chance: 1 }, ...pearls], note: `${d.name}${d.night ? ' (+25% XP at night)' : ''}` });
    } else if (d.type === 'dig') {
      // A site turns up one material and its relics now and then (archaeology.js).
      const c = d.catches[0], site = DIG_SITE_BY_ID[d.site || id], w = site ? site.relics.reduce((a, r) => a + r.weight, 0) : 1;
      add({ key: id, skill: 'archaeology', name: name(c.id), spot: d.name, level: c.level, xp: c.xp, respawn: 0, objIds: [id],   // (no tool needed: dig with your hands)
        gives: [{ id: c.id, chance: 1 }, ...(site?.relics || []).map((r) => ({ id: r.encrusted, chance: RELIC_CHANCE * r.weight / w, rare: true }))],
        note: `${d.name}: ${site?.setName || ''} set` });
    } else if (d.type === 'stall') {
      add({ key: id, skill: 'thieving', name: d.name, level: d.level, xp: d.xp, respawn: d.respawn, objIds: [id],
        gives: d.loot.map((l) => ({ id: l.id, min: l.min || 1, max: l.max || 1, chance: share(d.loot, l) })), note: d.sure ? `${Math.round(d.sure * 100)}% success at level ${d.level}` : '' });
    } else if (d.type === 'agility' && d.skill === 'agility') {
      add({ key: id, skill: 'agility', name: d.name, level: d.level, xp: d.xp, objIds: [id],
        gives: d.markChance ? [{ id: 'mark_of_grace', chance: d.markChance }] : [], note: d.verb ? `${d.verb}${d.finish ? ' (ends a lap: lap bonus)' : ''}` : '' });
    }
  }
  for (const [id, h] of Object.entries(HUNT)) {
    // (XP as paid: the trap's object, with the gathering XP tuning in objects.js.)
    add({ key: id, skill: 'hunter', name: h.name, tracking: !!h.tracking, level: h.level, xp: OBJECTS[id]?.xp ?? h.xp, tool: 'snare', respawn: h.respawn, lasts: Math.round(1 / h.depleteChance), objIds: [id],
      gives: (h.gives || []).map((g) => ({ id: g.id, min: g.min || 1, max: g.max || 1, chance: g.chance ?? 1 })), note: h.night ? '+25% XP at night' : '' });
  }
  // The endgame marks: townsfolk with pockets worth picking (and anyone else's, for coins).
  add({ key: 'pickpocket', skill: 'thieving', name: 'Pickpocket townsfolk', level: 1, xp: 11, gives: [{ id: 'coins', min: 4, max: 13, chance: 1 }], note: 'Press P beside anyone in town; XP and coins grow with level' });
  for (const [id, n] of Object.entries(NPCS)) {
    if (!n.thieving) continue;
    add({ key: `npc:${id}`, skill: 'thieving', name: n.name, npcId: id, level: n.thieving.level, xp: n.thieving.xp,
      gives: n.thieving.loot.map((l) => ({ id: l.id, min: l.min || 1, max: l.max || 1, chance: share(n.thieving.loot, l) })), note: 'Pickpocket' });
  }
  for (const s of out) {
    if (s.skill === 'thieving' || s.skill === 'agility') continue;
    const survey = s.gives.flatMap((g, i) => {
      const find = FIELD_BY_HARVEST[g.id];
      if (!find) return [];
      const together = (g.rare && ['archaeology', 'diving', 'woodcutting'].includes(s.skill))
        || s.skill === 'herblore' || (s.skill === 'hunter' && i > 0);
      const chance = together ? 1 : FIELD_FIND_CHANCE;
      return [{ id: find.id, chance: (g.chance ?? 1) * chance, rare: true,
        ...(s.skill === 'fishing' ? { fromFish: g.id, level: g.level, tackles: g.tackles, entry: g.entry } : {}),
        ...(g.gemShare ? { gemFindShare: g.gemShare * chance } : {}) }];
    });
    s.gives.push(...survey);
  }
  _gather = out.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
  return _gather;
}

// ---------------- Recipes ----------------

const STATION = { hive: [...APIARIES.map((a) => a.hive), HOME_HIVE], pen: [...FARMS.map((f) => f.pen), HOME_PEN], restore: ['restoration_bench'], smelt: ['furnace'], smith: ['anvil'], cook: ['range', 'fire'], craft: ['crafting_table'], fletch: ['fletching_bench'], brew: ['apothecary_table'], farm: ['farm_patch'], burn: [], bury: [],
  saw: ['sawmill', 'home_workbench'], kiln: ['kiln'], build: ['workbench', 'home_workbench'],
  wok: ['hawker_counter'], runes: ['enchanting_table'], glyphs: ['enchanting_table'], charms: ['enchanting_table'], cogs: ['tinker_bench'], gadgets: ['tinker_bench'], kits: ['tinker_bench'], orchid: ['orchid_pot'], cross: ['orchid_board'], kite: ['wau_bench'], bird: ['bird_corner'] };
let _recipes = null;
const madeBy = new Map();
/** Every recipe in the game, in one shape: { key, skill, kind, label, output:
 *  { id, qty } | null, outputs (several, for crops), inputs: [{ id, qty }],
 *  level, xp, stations: [objId], tool, note }. `kind` says which list it
 *  came from (smelt, smith, cook, dish, craft, fletch, brew, farm, burn, bury). */
export function allRecipes() {
  if (_recipes) return _recipes;
  const out = [];
  const add = (r) => out.push({ key: `${r.kind}:${out.length}`, stations: STATION[r.station || r.kind] || [], tool: null, note: '', ...r, level: r.level || 1 });
  for (const s of SMELT) add({ skill: 'smithing', kind: 'smelt', output: { id: s.result, qty: 1 }, inputs: s.inputs.map((i) => ({ id: i.id, qty: i.qty })), level: s.level, xp: s.xp });
  for (const s of SMITH) add({ skill: 'smithing', kind: 'smith', output: { id: s.result, qty: s.qty || 1 }, inputs: [{ id: s.bar, qty: s.barCount }], level: s.level, xp: s.xp, tool: 'hammer' });
  for (const [raw, c] of Object.entries(COOKING)) {
    const heal = ITEMS[c.result]?.healPct ? `heals ${Math.round(ITEMS[c.result].healPct * 100)}% of your life` : ITEMS[c.result]?.heal ? `heals ${ITEMS[c.result].heal}` : '';
    add({ skill: 'cooking', kind: 'cook', output: { id: c.result, qty: 1 }, inputs: [{ id: raw, qty: 1 }], level: c.level, xp: c.xp, note: heal });
  }
  for (const d of DISHES) add({ skill: 'cooking', kind: 'dish', station: 'cook', output: { id: d.result, qty: 1 }, inputs: d.inputs.map((i) => ({ id: i.id, qty: i.qty })), level: d.level, xp: d.xp, note: 'never burns' });
  // CRAFT already holds the hide recipes; add any that ever drift out of it.
  for (const r of [...CRAFT, ...HIDE_CRAFT.filter((h) => !CRAFT.includes(h))]) add({ skill: 'crafting', kind: 'craft', output: { id: r.result, qty: r.qty || 1 }, inputs: r.inputs.map((i) => ({ id: i.id, qty: i.qty })), level: r.level, xp: r.xp, tool: r.tool || null });
  for (const r of FLETCH) add({ skill: 'fletching', kind: 'fletch', output: { id: r.result, qty: r.qty || 1 }, inputs: r.inputs.map(([id, qty]) => ({ id, qty })), level: r.level, xp: r.xp, tool: r.tool || null });
  for (const r of CONSTRUCT) add({ skill: 'construction', kind: r.at[0], output: { id: r.result, qty: r.qty || 1 }, inputs: r.inputs.map(([id, qty]) => ({ id, qty })), level: r.level, xp: r.xp, tool: r.tool || null });
  for (const [skill, recipes] of Object.entries(TRADE_RECIPES)) {
    for (const r of recipes) add({ skill, kind: skill, stations: [TRADE_WORKSHOPS[skill].objId], output: { id: r.result, qty: r.qty },
      inputs: r.inputs.map(([id, qty]) => ({ id, qty })), level: r.level, xp: r.xp });
  }
  for (const r of SIGNATURE) add({ skill: 'hawkering', kind: 'wok', output: { id: r.result, qty: r.qty || 1 }, inputs: r.inputs.map(([id, qty]) => ({ id, qty })), level: r.level, xp: r.xp, note: 'a signature dish, cooked at your stall' });
  // Orchid Breeding: each orchid potted and cut (its XP: a whole cycle at its own level), and each hybrid's cross.
  for (const o of ORCHIDS) add({ skill: 'orchids', kind: 'orchid', output: { id: o.spray, qty: o.sprays[0], max: o.sprays[1] }, inputs: [{ id: o.seedling, qty: 1 }], level: o.level,
    xp: o.xp * orchidXpMult(o.level), label: o.name, note: `blooms in ${Math.ceil(gatherCycleTicks(o.grow) * TICK_S)}s, ${o.sprays[0]}-${o.sprays[1]} sprays a cut` });
  for (const h of HYBRIDS) add({ skill: 'orchids', kind: 'cross', output: { id: h.seedling, qty: CROSS_SEEDLINGS }, inputs: [], level: h.level, xp: h.xp * (1 - POT_SHARE) * orchidXpMult(h.level),
    label: `${h.name} (cross)`, note: `cross a blooming ${ORCHID_BY_ID[h.parents[0]].name.toLowerCase()} with a blooming ${ORCHID_BY_ID[h.parents[1]].name.toLowerCase()}` });
  for (const r of TINKER_RECIPES) add({ skill: 'tinkering', kind: r.group, output: { id: r.result, qty: r.qty || 1 }, inputs: r.inputs.map(([id, qty]) => ({ id, qty })), level: r.level, xp: r.xp,
    note: r.group === 'gadgets' ? 'carry it: a small boost to a life skill' : r.group === 'kits' ? 'patches up a worn-out gadget' : '' });
  for (const r of ENCHANT_RECIPES) {
    const glyph = glyphDetails(r.result);
    add({ skill: 'enchanting', kind: r.group, output: { id: r.result, qty: r.qty || 1 }, inputs: r.inputs.map(([id, qty]) => ({ id, qty })), level: r.level, xp: r.xp,
      note: glyph ? `${glyph.side} · ${glyph.effect}` : '' });
  }
  for (const r of WAU_RECIPES) add({ skill: 'wau', kind: 'kite', output: { id: r.result, qty: r.qty }, inputs: r.inputs.map(([id, qty]) => ({ id, qty })), level: r.level, xp: r.xp, tool: r.tool,
    note: [`flies in wind ${Math.round(KITE_BY_ID[r.result].wind * 100)} and up, ${KITE_FLIGHTS} flights`,
      KITE_BY_ID[r.result].perk?.text].filter(Boolean).join(' · ') });
  for (const b of SONGBIRDS) add({ skill: 'songbirds', kind: 'bird', output: null, inputs: [{ id: b.feed, qty: 1 }], level: b.level, xp: b.xp, label: `${b.name} (${b.local})`,
    note: `a fledgling costs ${b.price.toLocaleString('en-GB')} coins · song up to ${b.maxSong} · each reply adds XP (auto training answers ${AUTO_ANSWERS} calls)` });
  for (const r of restoreRecipes()) add({ skill: 'archaeology', kind: 'restore', output: { id: r.result, qty: 1 }, inputs: r.inputs.map(([id, qty]) => ({ id, qty })), level: r.level, xp: r.xp, tool: 'brush' });
  for (const [id, p] of Object.entries(POTIONS)) add({ skill: 'herblore', kind: 'brew', output: { id, qty: 1 }, inputs: p.inputs.map(([i, qty]) => ({ id: i, qty })), level: p.level, xp: p.xp, label: p.name });
  for (const c of CROPS.map((x) => cropFor(x[0]))) add({ skill: 'farming', kind: 'farm', output: { id: c.id, qty: c.yield[0], max: c.yield[1] }, inputs: [{ id: c.seed, qty: 1 }], level: c.level, xp: c.plantXp, harvestXp: c.harvestXp, label: c.name, grow: c.grow,
    note: `grows in ${cycleMinutes(c.grow)} min, ${c.yield[0]}-${c.yield[1]} a harvest` });   // the harvest XP shows as a badge (skillguideui.js)
  // Beekeeping: a frame in a hive at an apiary (or at home, with its flower nearby) for that honey.
  for (const a of APIARIES) add({ skill: 'beekeeping', kind: 'hive', output: { id: a.honey, qty: HONEY_YIELD[0], max: HONEY_YIELD[1] }, inputs: [{ id: FRAME, qty: 1 }], level: a.level, xp: a.stockXp, harvestXp: a.harvestXp, label: a.honeyName,
    stations: [a.hive, ...(a.flower || a.level === 1 ? [HOME_HIVE] : [])], tool: 'smoker',
    note: `${a.name}, ${a.region}; fills in ${cycleMinutes(a.fill)} min${a.flower ? `; home hives make it with ${name(a.flower).toLowerCase()} growing nearby` : ''}` });
  // Kampong Keeping: feed in a farm's pen (or a home pen keeping that animal) for what the animals give.
  for (const f of FARMS) add({ skill: 'kampong_keeping', kind: 'pen', output: { id: f.produce, qty: PRODUCE_YIELD[0], max: PRODUCE_YIELD[1] }, inputs: [{ id: FEED, qty: 1 }], level: f.level, xp: f.feedXp, harvestXp: f.collectXp, label: f.animal,
    stations: [f.pen, HOME_PEN], note: `${f.name}, ${f.region}; ready in ${cycleMinutes(f.cycle)} min; a treat of ${name(f.treat).toLowerCase()} gives one more${f.extra ? `; ${name(f.extra.id).toLowerCase()}s now and then` : ''}` });
  for (const [id, it] of Object.entries(ITEMS)) if (it.tags?.includes('log')) add({ skill: 'firemaking', kind: 'burn', output: it.ash ? { id: it.ash, qty: 1 } : null, inputs: [{ id, qty: 1 }], level: it.firemaking, xp: it.fmXp || 0, tool: 'tinderbox', label: it.name, note: 'light a fire on clear ground or add logs to an existing fire' });
  for (const id of BONE_IDS) add({ skill: 'prayer', kind: 'bury', output: null, inputs: [{ id, qty: 1 }], level: 1, xp: boneXp(id), label: name(id), note: `${ALTAR_XP_MULT}x the XP offered at a monument` });   // (a multiple: the row's badge shows the real XP)
  // Keep the variants out of the tables used by automatic production.
  out.push(...fieldRecipes(out, FIELD_MATERIALS));
  // Discovery asks about every item. Index the outputs once instead of
  // scanning every recipe and find again for each item.
  for (const r of out) if (r.output) {
    if (!madeBy.has(r.output.id)) madeBy.set(r.output.id, []);
    madeBy.get(r.output.id).push(r);
  }
  _recipes = out;
  return _recipes;
}
/** A recipe's display name: what it makes. */
export const recipeLabel = (r) => r.label || `${r.output?.qty > 1 ? `${r.output.qty} ` : ''}${name(r.output?.id)}`;
/** Recipes for one skill, by level. */
export const recipesFor = (skill, includeFinds = false) => allRecipes().filter((r) => r.skill === skill && (includeFinds || !r.fieldFind))
  .sort((a, b) => a.level - b.level || recipeLabel(a).localeCompare(recipeLabel(b)));

// The furnace and crafting table take named inputs. Other workshops take
// pairs. Only manual station cards use these recipes, including pinned ones.
const fieldStations = new Map();
export function fieldWorkshopRecipes(skill, mode) {
  if (!fieldStations.has(mode)) {
    const named = mode === 'smelt' || mode === 'craft' || mode === 'cook';
    const kind = mode === 'cook' ? 'dish' : mode;
    const recipes = allRecipes().filter((r) => r.fieldFind && r.skill === skill && (mode === skill || r.kind === kind))
      .sort((a, b) => a.level - b.level || name(a.fieldFind).localeCompare(name(b.fieldFind)));
    fieldStations.set(mode, recipes.map((r) => ({
      fieldFind: r.fieldFind, choice: true, result: r.output.id, qty: r.output.qty,
      label: `${name(r.output.id)} · ${name(r.fieldFind)}`, level: r.level, xp: r.xp, tool: r.tool,
      inputs: named ? r.inputs : r.inputs.map(({ id, qty }) => [id, qty]),
    })));
  }
  return fieldStations.get(mode);
}

// The same activity can appear in For you, a skill list and several item pages.
// Extra drops don't necessarily pay extra XP (e.g. two crops from one pick).
export const gatherXpUnit = {
  foraging: 'per pick', freeganism: 'per search', farming: 'per pick', herblore: 'per patch', hunter: 'per catch',
  thieving: 'per theft', mining: 'per swing', diving: 'per catch', archaeology: 'per dig',
  woodcutting: 'per chop', fishing: 'per fish', agility: 'per crossing',
};
export function recipeXpUnit(r) {
  if (r.kind === 'orchid') return 'per pot cycle';
  if (r.kind === 'cross') return 'per cross';
  if (r.kind === 'bird') return 'per auto session';
  if (r.kind === 'burn') return 'to light';
  return r.output?.qty > 1 ? 'per batch' : 'each';
}

/** Regular XP per action, or the expected reward including lucky rolls for
 *  sustained comparisons. A batch earns XP once regardless of its yield. */
export function recipeActionXp(game, recipe, { tending = false, average = false } = {}) {
  const { skill, kind, output } = recipe;
  let xp = recipe.xp || 0;
  if (kind === 'burn') {
    xp = Math.round((xp || 40) * FIRE_XP);
    if (average) xp += ROARING_FIRE_CHANCE * (bonusRecipeXp(xp) - xp);
    xp *= fireSpecialtyRate(game, recipe.inputs[0].id, tending);
  } else if (kind === 'orchid' || kind === 'cross') {
    // The catalogue keeps each orchid's unlock-level figure. Start from its
    // unscaled cycle instead so the current level's multiple applies once.
    const orchid = ORCHID_BY_ITEM[output.id];
    const share = kind === 'cross' ? 1 - POT_SHARE : 1;
    xp = orchid.xp * share * orchidXpMult(game?.skills?.level?.(skill) || 1) * specialtyRate(game, 'tend-orchids');
  } else if (kind === 'bird') {
    xp = xp * songbirdXpMult(game?.skills?.level?.(skill) || 1) * (SESSION_BASE + SESSION_ANSWER * AUTO_ANSWERS);
  } else {
    if (average && kind === 'cook') xp += PERFECT_COOK_CHANCE * (bonusRecipeXp(xp) - xp);
    xp = makeXp(game, skill, xp, output?.id);
  }
  return game?.skills?.xpAtLevel ? game.skills.xpAtLevel(skill, xp, 'resource') : xp * XP_RATE * resourceXpMult(skill);
}

/** Portable tools checked by this skill's recipes, using actual item IDs. */
export function recipeToolsFor(skill) {
  const tags = new Set(allRecipes().filter((r) => r.skill === skill && r.tool).map((r) => r.tool));
  if (!tags.size) return [];
  return Object.entries(ITEMS).filter(([, item]) => tags.has(item.tool)).map(([id, item]) => ({ id, tag: item.tool }));
}

const KIND_TITLE = { hive: 'Beekeeping', pen: 'Kampong Keeping', restore: 'Restoring', smelt: 'Smelting', smith: 'Smithing', cook: 'Cooking', dish: 'Hawker dishes', craft: 'Crafting', fletch: 'Fletching', brew: 'Herblore', farm: 'Community Gardening', burn: 'Firemaking', bury: 'Prayer',
  saw: 'Sawmill', kiln: 'Kiln', build: 'Workbench',
  wok: 'Stall wok', runes: 'Runes', glyphs: 'Glyphs', charms: 'Charms', cogs: 'Cogs', gadgets: 'Gadgets', kits: 'Repair kits', orchid: 'Orchids', cross: 'Crosses', kite: 'Kite-maker\'s bench', bird: 'Songbirds' };
export const recipeKindTitle = (k) => KIND_TITLE[k] || TRADE_WORKSHOPS[k]?.name || k;

/** Can the player make it? { levelOk, inputs: [{ id, qty, bag, bank }], ok (level and every input in the bag),
 *  okWithBank (with what's in the bank too), times (how many from the bag) }. */
export function canMake(game, r) {
  const level = game?.skills?.level?.(r.skill) || 1;
  const inputs = r.inputs.map((i) => ({ ...i, bag: game?.inventory?.count?.(i.id) || 0, bank: game?.bank?.count?.(i.id) || 0 }));
  const levelOk = level >= r.level;
  const tool = !r.tool || !!game?.hasTool?.(r.tool);
  const times = Math.min(...inputs.map((i) => Math.floor(i.bag / i.qty)));
  return { levelOk, tool, inputs, times: Number.isFinite(times) ? times : 0,
    ok: levelOk && inputs.every((i) => i.bag >= i.qty), okWithBank: levelOk && inputs.every((i) => i.bag + i.bank >= i.qty) };
}

// ---------------- The old flat list (kept: the tests and older callers use it) ----------------

const givesText = (g) => g.filter((x) => !x.rare && x.id !== 'coins').map((x) => name(x.id)).slice(0, 4).join(', ');
/** Every entry for a skill: { level, label, detail, objIds?, xp, source?, recipe? } sorted by level. */
const ISLAND_ENTRIES = {
  parenting: PARENTING_MILESTONES,
  sailing: [
    ...VOYAGES.map((r) => ({ ...r, name: LANDINGS[r.from].name + ' → ' + LANDINGS[r.to].name,
      detail: `Steer through the markers to earn 1 × ${name(r.find)}.` })),
    ...SAILING_PRACTICE.map((p) => ({ ...p, detail: LANDINGS[p.from].name + ' · ' + p.detail })),
  ],
  photography: [...PHOTO_ASSIGNMENTS, ...PHOTO_WALKS.map((walk) => ({ ...walk, detail: `Visit ${walk.stops.length} subjects for repeatable practice XP.` }))],
  textile_arts: [
    ...PATTERNS.map((p) => ({ ...p, detail: `Print a cotton scarf with ${name(p.dye)} and 8 coins.${p.reward ? ` Fill its Chinatown order for a ${name(p.reward).toLowerCase()}.` : ''}` })),
    ...TEXTILE_PROJECTS.map((p) => ({ ...p, detail: p.free ? 'Try wax resist at the Kampong Glam loom.' : 'Make a piece for your Kranji home at the Chinatown workshop.' })),
  ],
  music: [
    ...TUNES.map((t) => ({ ...t, detail: `Play at your own pace at a hawker stage for XP and ${t.tip} coins.` })),
    ...PIANO_SCORES.map((s) => ({ ...s, detail: 'Play the piano score at a Music stage to earn XP.' })),
    ...['variation', 'duet'].map((style) => ({ ...musicTuneChart('kopi', style), detail: 'Play a different version of a tune you have learned.' })),
    ...MUSIC_PROJECTS.map((set) => ({ ...set, detail: 'Perform a set of tunes you have played before.' })),
  ],
};
export function guideEntries(skill) {
  const activities = ISLAND_ENTRIES[skill];
  if (activities) return activities.map(({ name: label, detail, level, xp }) => ({ level, label, detail, xp })).sort((a, b) => a.level - b.level);
  const out = [];
  if (GATHER_SKILLS.includes(skill)) {
    for (const s of gatherSources()) {
      if (s.skill !== skill) continue;
      let detail;
      if (skill === 'fishing' || skill === 'diving' || skill === 'archaeology') detail = s.note;
      else if (skill === 'agility') detail = s.note;
      else if (skill === 'farming') detail = `Shared bed · Pick ${givesText(s.gives)}`;
      else if (skill === 'thieving') detail = s.npcId ? `Pickpocket: ${s.gives.map((g) => name(g.id)).join(', ')}` : `Loot: ${[givesText(s.gives), 'coins'].filter(Boolean).join(', ')}`;
      else detail = `${skill === 'hunter' ? 'Catches' : 'Gives'} ${givesText(s.gives)}${s.note.includes('night') ? ' (+25% XP at night)' : ''}`;
      out.push({ level: s.level, label: s.name, detail, objIds: s.objIds, xp: s.xp, source: s });
    }
    if (!CHECKIN_SKILLS.has(skill)) return out;   // gathering sources are already sorted
  }
  if (skill === 'farming') {
    for (const r of recipesFor('farming')) out.push({ level: r.level, label: r.label, detail: `Plant ${name(r.inputs[0].id)} in a farm patch`, objIds: r.stations, xp: r.xp, recipe: r });
  } else if (skill === 'beekeeping') {
    for (const r of recipesFor('beekeeping')) out.push({ level: r.level, label: r.label, detail: `Stock a hive with a frame: ${r.note}`, objIds: r.stations, xp: r.xp, recipe: r });
  } else if (skill === 'kampong_keeping') {
    for (const r of recipesFor('kampong_keeping')) out.push({ level: r.level, label: r.label, detail: `Feed them: ${r.note}`, objIds: r.stations, xp: r.xp, recipe: r });
  } else {
    // Fighting skills: the perks on their track, and their spells, prayers, tasks or food.
    if (SKILL_GUIDES[skill]?.combat) {
      for (const p of perkLadder(skill)) out.push({ level: p.level, label: p.name, detail: `Perk: ${p.desc}` });
      for (const r of combatExtras(skill)?.rows || []) out.push({ level: r.level || 1, label: r.name, detail: r.text });
    }
    for (const r of recipesFor(skill)) {
      const ins = r.inputs.map((i) => `${i.qty} ${name(i.id)}`).join(' + ');
      let detail;
      if (r.kind === 'cook') detail = `From ${name(r.inputs[0].id)}${r.note.includes('%') ? `, ${r.note.split(',')[0]}` : ''}`;
      else if (r.kind === 'dish') detail = `Dish: ${r.inputs.map((i) => name(i.id)).join(', ')}`;
      else if (r.kind === 'smelt') detail = `Smelt ${ins}`;
      else if (r.kind === 'smith') detail = `Forge from ${ins}`;
      else if (r.kind === 'saw') detail = `Saw ${ins}`;
      else if (r.kind === 'kiln') detail = `Fire ${ins}`;
      else if (r.kind === 'build') detail = `Build from ${ins}`;
      else if (r.kind === 'wok') detail = `Cook at your stall: ${ins}`;
      else if (r.kind === 'orchid') detail = `Pot ${name(r.inputs[0].id)} at an orchid house: ${r.note}`;
      else if (r.kind === 'cross') detail = `At an orchid house, ${r.note}`;
      else if (r.kind === 'kite') detail = `Make at a kite-maker's bench: ${ins}; ${r.note}`;
      else if (r.kind === 'bird') detail = `Train at the bird corner: a session eats ${ins}; ${r.note}`;
      else if (r.kind === 'burn') detail = `Burn for Firemaking XP${r.output ? `, leaves ${name(r.output.id)}` : ''}`;
      else if (r.kind === 'bury') detail = `Bury for Prayer XP · ${r.note}`;
      else if (r.skill === 'enchanting' && r.note) detail = `${r.note} · From ${ins}`;
      else detail = `From ${ins}`;
      out.push({ level: r.level, label: recipeLabel(r), detail, objIds: r.stations.length ? r.stations : undefined, xp: r.xp, recipe: r });
    }
  }
  return out.sort((a, b) => a.level - b.level);
}

// ---------------- Where things are ----------------

/** The guide and the life shortcut prefer the nearest ripe crop, then
 *  an empty patch with a usable seed. A growing crop is only a check-in. */
export function patchToTend(game) {
  const lvl = game.skills.level('farming'), p = game.playerTile?.() || game.player;
  let seeds = 0;
  for (const sl of game.inventory?.slots || []) {
    if (sl && CROP_BY_SEED[sl.id] && cropFor(CROP_BY_SEED[sl.id][0]).level <= lvl) seeds += sl.qty;
  }
  const ripe = new Map();
  const nearer = (a, b) => !b || (p && (a.x - p.x) ** 2 + (a.y - p.y) ** 2 < (b.x - p.x) ** 2 + (b.y - p.y) ** 2);
  let harvest = null, empty = null, growing = null;
  for (const o of game._farms || game.world?.objects || []) {
    if (o.def?.type !== 'farm') continue;
    if (!o.crop) {
      if (nearer(o, empty)) empty = o;
    } else if (o.growLeft > 0) {
      if (!growing || o.growLeft < growing.growLeft) growing = o;
    } else {
      if (nearer(o, harvest)) harvest = o;
      if (nearer(o, ripe.get(o.crop))) ripe.set(o.crop, o);
    }
  }
  return { obj: harvest || (seeds ? empty : null), ready: !!harvest, seeds, ripe, empty, growing };
}

/** The regions each kind of world object stands in, read from where the world
 *  actually placed them (as the codex does for creatures). Worked out once per
 *  game: nodes and stations never move. Map objId -> [region names]. */
export function objectRegions(game) {
  if (game?._objRegions) return game._objRegions;
  const m = new Map();
  for (const o of game?.world?.objects || []) {
    const z = game.world.zoneAt?.(o.x, o.y)?.name;
    if (!z) continue;
    if (!m.has(o.objId)) m.set(o.objId, new Set());
    m.get(o.objId).add(z);
  }
  const order = (game?.world?.zones || []).map((z) => z.name);
  const out = new Map([...m].map(([id, zs]) => [id, [...zs].sort((a, b) => order.indexOf(a) - order.indexOf(b))]));
  if (game) game._objRegions = out;
  return out;
}
/** The world's groves (groves.js), lowest tree first, for the Woodcutting
 *  guide (or with kind 'quarry', its quarries for the Mining guide): [{ id, name, objId, tree, level, region, count, x, y, text }]. */
export function groveList(game, kind = 'grove') {
  return (game?.world?.groves || []).filter((g) => (g.kind || 'grove') === kind).map((g) => {
    const d = OBJECTS[g.objId] || {};
    const tree = d.name || g.objId;
    return { id: g.id, name: g.name, objId: g.objId, tree, level: d.level || 1, region: g.region, count: g.count, x: g.cx, y: g.cy,
      text: `${g.name}: ${g.count} ${tree.toLowerCase()}${g.count === 1 ? '' : 's'} (level ${d.level || 1}), ${g.region}` };
  }).sort((a, b) => a.level - b.level);
}
/** One guide card per water, even when it has several shore access points. */
export function fishSpotList(game) {
  const count = new Map();
  for (const o of game?.world?.objects || []) {
    if (o.worldEvent || !WATER_SITES[o.objId]) continue;
    count.set(o.objId, (count.get(o.objId) || 0) + 1);
  }
  return [...count].map(([objId, n]) => {
    const d = OBJECTS[objId], regions = regionsOf(game, [objId]);
    const pool = fishingPool(game, d), min = siteLevel(d, game.fishingTackle || 'grub');
    const level = Number.isFinite(min) ? min : d.level;
    const fish = d.catches.map((c) => name(c.id).replace(/^Raw /, '')).join(', '), tool = FISH_TOOL_NAME[d.tool] || d.tool;
    return { objId, name: d.name, fish, level, tool, regions, count: n, pool, water: d.water, reason: tackleReason(game, d),
      text: `${d.name} · ${d.water} · ${fish} (level ${level}, ${tool}) · ${regions.join(', ')}` };
  }).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
}
/** The world's reefs, one kind to each catch (diving.js), lowest first, for the
 *  Diving guide: [{ objId, name, catch, level, regions, count, text }]. */
export function diveSpotList(game) {
  const count = new Map();
  for (const o of game?.world?.objects || []) {
    if (o.worldEvent || OBJECTS[o.objId]?.type !== 'dive') continue;
    count.set(o.objId, (count.get(o.objId) || 0) + 1);
  }
  return [...count].map(([objId, n]) => {
    const d = OBJECTS[objId], c = d.catches[0], regions = regionsOf(game, [objId]), what = name(c.id);
    return { objId, name: d.name, catch: what, level: c.level, regions, count: n,
      text: `${d.name}: ${what.toLowerCase()} (level ${c.level}), ${regions.join(', ')}` };
  }).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
}
/** The world's dig sites, one kind to each material (archaeology.js), lowest
 *  first, for the Archaeology guide: [{ objId, name, find, set, level, regions, count, text }]. */
export function digSiteList(game) {
  const count = new Map();
  for (const o of game?.world?.objects || []) {
    if (o.worldEvent || OBJECTS[o.objId]?.type !== 'dig') continue;
    count.set(o.objId, (count.get(o.objId) || 0) + 1);
  }
  return [...count].map(([objId, n]) => {
    const d = OBJECTS[objId], c = d.catches[0], regions = regionsOf(game, [objId]), find = name(c.id), set = DIG_SITE_BY_ID[d.site || objId]?.setName || '';
    return { objId, name: d.name, find, set, level: c.level, regions, count: n,
      text: `${d.name}: ${find.toLowerCase()} (level ${c.level}), ${regions.join(', ')}` };
  }).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
}
/** Regions for several object kinds together, without repeats. */
export function regionsOf(game, objIds = []) {
  const map = objectRegions(game), seen = new Set();
  for (const id of objIds) {
    const port = PORT_BY_NODE[id];
    if (port && game?.world?.country !== port.country) seen.add(port.location + ', ' + port.country);
    else for (const z of map.get(id) || []) seen.add(z);
  }
  return [...seen];
}
/** The nearest placed object of these kinds, or null: { x, y, dist, objId }. */
export function nearestObject(game, objIds = []) {
  const p = game?.player;
  if (!p) return null;
  const ids = new Set(objIds);
  let best = null, bd = Infinity;
  for (const o of game.world?.objects || []) {
    if (!ids.has(o.objId)) continue;
    const d = Math.max(Math.abs(o.x - p.x), Math.abs(o.y - p.y));
    if (d < bd) { bd = d; best = { x: o.x, y: o.y, dist: d, objId: o.objId }; }
  }
  return best;
}

// ---------------- Items: where from, what for ----------------

// One table per species and home, regardless of how many copies spawn there.
// Bosses keep the same loot in every lair. Without a map, use the catalogue.
function* encounters(game) {
  for (const npcId of CODEX_IDS) {
    const base = getNpc(npcId);
    if (!game?.regionalMonsters || base.boss || base.fixed) yield [npcId, base];
    else for (const [region, kinds] of game.regionalMonsters) {
      const def = kinds.get(npcId);
      if (def) yield [npcId, def, region];
    }
  }
}

// A fresh placement map (including a change of layout) gets its own index.
const dropIndexes = new WeakMap();
function dropsFor(game) {
  const world = game?.regionalMonsters || CODEX_IDS;
  if (!dropIndexes.has(world)) dropIndexes.set(world, {
    map: new Map(), conversions: new Map(), harmless: new Map(), pending: encounters(game),
  });
  return dropIndexes.get(world);
}

/** One monster's drops into the index being built (`map`: id -> sources). */
function addDrops({ map, harmless }, npcId, def, region) {
  if (isHarmless({ def })) harmless.set(def.family, Math.max(harmless.get(def.family) || 0, def.level));
  for (const d of [...dropChances(def), ...bossBonusDrops(npcId, def), ...championGearDrops(def), ...(def.boss ? classEquipmentDrops(npcId) : championClassEquipmentDrops(def))]) {
    if (!map.has(d.id)) map.set(d.id, []);
    const source = { npcId, name: def.name, level: def.level, chance: d.chance, boss: !!def.boss, min: d.min, max: d.max };
    if (region) source.region = region;
    if (d.style) source.championStyle = d.style;
    if (d.champion) source.champion = true;
    if (d.signature) source.signature = true;
    if (d.bossTool) source.bossTool = true;
    if (d.classId) source.classId = d.classId;
    map.get(d.id).push(source);
    if (d.id.endsWith('_arrow')) {
      // This index is shared across classes, so both stacks need a source.
      const tier = lootTier(rewardLevel(def), def.boss);
      for (const classId of ['pistoler', 'sniper']) {
        const ammo = roundsForArrow(d.id, tier, classId);
        if (!ammo) continue;
        if (!map.has(ammo)) map.set(ammo, []);
        map.get(ammo).push({ ...source, gunClass: true });
      }
    }
  }
}
/** Finish any work left by idle warmup when the player opens the first page. */
function dropIndex(game) {
  const index = dropsFor(game);
  if (index.pending) warmDropIndex(() => true, game);
  return index;
}

/** Build the drop index a few monsters at a time, ahead of the first window
 *  that needs it (discovery.js warms it while the title waits). Working out
 *  every monster's table at once froze a slow phone for about two seconds on
 *  the first Encyclopedia opening. `more()` says whether to do another
 *  monster; at least one is done per call. True once the index is complete. */
export function warmDropIndex(more = () => false, game) {
  const index = dropsFor(game);
  while (index.pending) {
    const { done, value } = index.pending.next();
    if (done) {
      for (const list of index.map.values()) list.sort((a, b) => b.chance - a.chance || a.level - b.level);
      index.pending = null;
    } else {
      addDrops(index, ...value);
      if (!more()) return false;
    }
  }
  return true;
}

let _bossClassGear = null;
/** The regular class gear rolls a boss makes in addition to its named loot table. */
function bossClassGear() {
  if (_bossClassGear) return _bossClassGear;
  _bossClassGear = new Map();
  for (const npcId of CODEX_IDS) {
    const def = getNpc(npcId);
    if (!def.boss) continue;
    const level = lootTier(def.level ?? def.tierLevel ?? 1, true), byItem = new Map();
    for (const cls of CLASSES) {
      for (const base of classGearOptions(cls.id, level)) {
        const id = def.fieldParent ? fieldGearId(base) : base;
        if (minimumDropLevel(id, true) > def.level) continue;
        if (!byItem.has(id)) byItem.set(id, new Set());
        byItem.get(id).add(cls.id);
      }
    }
    for (const [id, classes] of byItem) {
      if (!_bossClassGear.has(id)) _bossClassGear.set(id, []);
      _bossClassGear.get(id).push({ kind: 'matchedGear', npcId, name: def.name, level: def.level, classIds: [...classes] });
    }
  }
  for (const list of _bossClassGear.values()) list.sort((a, b) => a.level - b.level);
  return _bossClassGear;
}

// Some levels have no boss to roll a class's gear. A monster can still drop
// it through the same class substitution that Game.rollDrops applies.
function classConversionSources(id, { family, weaponType }, game) {
  const { map, conversions: conversionSources } = dropIndex(game);
  if (conversionSources.has(id)) return conversionSources.get(id);
  const classes = CLASSES.filter((cls) => weaponType ? cls.weapon === weaponType : ARMOUR_FAMILY[cls.id] === family);
  if (!classes.length) return [];
  const required = equipmentPower(id);
  const matches = new Map();
  for (const [base, drops] of map) {
    const eq = ITEMS[base]?.equip;
    if (!eq || base === id || equipmentPower(base) < required) continue;
    let eligible = classes;
    if (weaponType) {
      if (!eq.weaponType || equivalentWeapon(base, weaponType) !== id) continue;
      eligible = classes.filter((cls) => !canWield(cls.id, eq.weaponType));
      if (!eligible.length) continue;
    } else if (!eq.family || eq.family === family || equivalentArmour(base, family) !== id) continue;
    const classIds = eligible.map((cls) => cls.id);
    for (const { npcId, name, level, region } of drops) {
      // Only ordinary table rolls convert. Named rewards are awarded separately.
      const def = region ? game.regionalMonsters.get(region).get(npcId) : getNpc(npcId);
      if (matches.has(def) || minimumDropLevel(id, def.boss) > level
        || !def.dropTable?.some((d) => d.id === base)) continue;
      matches.set(def, { kind: 'matchedGear', npcId, name, level, classIds, convertedFrom: base, ...(region && { region }) });
    }
  }
  const sources = [...matches.values()].sort((a, b) => a.level - b.level);
  conversionSources.set(id, sources);
  return sources;
}

/** Every way to get an item: [{ kind, ... }]. Kinds: node (a gathering source),
 *  recipe, drop (a monster), raredrop, shop, nest, casket, cull, token, textileOrder. */
const FIELD_BY_ITEM = Object.fromEntries(FIELD_MATERIALS.map((find) => [find.id, find]));
// The fixed tables an item can come from, indexed by item id the first time
// any item's sources are asked for. The Encyclopedia asks for every item
// (discovery.js obtainableItems), and searching each table once per item, for
// thousands of items, froze a slow phone for seconds. Each list keeps its
// table's order and holds only the first entry a table has for an item (as
// the searches did), so the sources come out exactly as before.
let _sourceIndex = null;
function sourceIndex() {
  if (_sourceIndex) return _sourceIndex;
  const listed = (map, id, entry) => { const list = map.get(id); if (list) list.push(entry); else map.set(id, [entry]); };
  // [key, table, entries]: each key is listed once under every item its entries give.
  const byItem = (pairs, entry = (key, table, e) => [key, table, e]) => {
    const map = new Map();
    for (const [key, table, entries] of pairs) {
      const seen = new Set();
      for (const e of entries || []) if (!seen.has(e.id)) { seen.add(e.id); listed(map, e.id, entry(key, table, e)); }
    }
    return map;
  };
  const first = (table) => { const map = new Map(); for (const e of table) if (!map.has(e.id)) map.set(e.id, e); return map; };
  const patterns = new Map();
  for (const p of PATTERNS) listed(patterns, p.reward, p);
  // The Singapore region index does not include foreign maps. Attach only
  // their named drops here, without creating regional monsters or loading a map.
  const overseasSignatures = new Map();
  for (const npcId of SIGNATURE_BOSS_IDS) {
    const def = getNpc(npcId);
    if (!def.country) continue;
    for (const drop of bossBonusDrops(npcId, def)) {
      if (drop.signature) listed(overseasSignatures, drop.id, {
        ...drop, kind: 'drop', boss: true, npcId, name: def.name, level: def.level,
        country: def.country, region: def.zone,
      });
    }
  }
  return (_sourceIndex = {
    nodes: byItem(gatherSources().map((s) => [s, null, s.gives]), (s, _t, g) => [s, g]),
    patterns, overseasSignatures,
    shops: byItem(Object.entries(SHOPS).map(([shopId, sh]) => [shopId, sh, sh.stock]), (shopId, sh) => [shopId, sh]),
    caskets: byItem(Object.entries(CLUE_TIERS).map(([tier, t]) => [tier, t, t.reward])),
    cull: byItem([...Object.entries(CULL_GOODS.family), ...Object.entries(CULL_GOODS.race)].map(([k, list]) => [k, null, list]), (k) => k),
    rare: first(RARE_DROP_TABLE), nest: first(NEST_TABLE), token: first(TOKEN_SHOP), slayer: first(SLAYER_REWARDS),
  });
}

export function itemSources(id, game) {
  const out = [], index = sourceIndex(), drops = dropIndex(game);
  for (const [s, g] of index.nodes.get(id) || []) {
    out.push({ kind: 'node', source: s, chance: g.chance, min: g.min || 1, max: g.max || 1, rare: !!g.rare,
      ...(s.water ? { fish: g } : {}) });
  }
  if (ITEMS[id]?.fromGift) out.push({ kind: 'christmasGift', from: ITEMS[id].fromGift });
  if (ITEMS[id]?.expedition && !ITEMS[id].fieldBase) out.push({ kind: 'expedition', place: ITEMS[id].expedition });
  if (ITEMS[id]?.raidTreasure && !ITEMS[id].fieldBase) out.push({ kind: 'raidTreasure', port: ITEMS[id].raidTreasure });
  if (TRAIL_BY_ITEM.has(id)) out.push({ kind: 'trail', trail: TRAIL_BY_ITEM.get(id) });
  if (ITEMS[id]?.christmasGift) {
    for (const [from, { parade }] of Object.entries(PARADE_LIGHTS)) {
      if (parade.gifts.includes(id)) out.push({ kind: 'paradeTrade', from, qty: parade.cost });
    }
  }
  if (FIELD_BY_ITEM[id]) out.push({ kind: 'fieldFind', from: FIELD_BY_ITEM[id].source });
  const crossing = SAILING_FINDS.find(f => f.id === id);
  if (crossing) out.push({ kind: 'voyage', crossing });
  if (ITEMS[id]?.fieldBase) out.push({ kind: 'fieldwork', from: ITEMS[id].fieldBase });
  if (!_recipes) allRecipes();
  for (const r of madeBy.get(id) || []) out.push({ kind: 'recipe', recipe: r });
  for (const p of index.patterns.get(id) || []) out.push({ kind: 'textileOrder', name: p.name, level: p.level });
  for (const d of drops.map.get(id) || []) out.push({ kind: 'drop', ...d });
  for (const d of index.overseasSignatures.get(id) || []) out.push({ ...d });
  // The discovery index covers Singapore. A trophy from another country
  // still needs its actual boss, travel destination and independent roll.
  const npcId = ITEMS[id]?.bossReward;
  const owner = npcId && NPCS[npcId];
  const overseas = owner?.country && owner.trophyDrops?.find(d => d.id === id);
  if (overseas) out.push({ kind: 'drop', npcId, name: owner.name, level: owner.level, boss: true,
    region: owner.zone, country: owner.country, chance: overseas.chance, min: 1, max: 1 });
  const rare = index.rare.get(id);
  if (rare) {
    const chance = combatDropChance(share(RARE_DROP_TABLE, rare), id);
    out.push({ kind: 'raredrop', minLevel: minimumDropLevel(id), chance: chance * gearRetention(id),
      bossMinLevel: minimumDropLevel(id, true), bossChance: chance * gearRetention(id, true) });
  }
  for (const [shopId, sh] of index.shops.get(id) || []) {
    out.push({ kind: 'shop', shopId, name: sh.name, price: Math.max(1, Math.round((getItem(id).value || 0) * (sh.buyMul ?? 1))) });
  }
  if (HIVE_GIFTS[id]) out.push({ kind: 'hive', chance: HIVE_GIFTS[id] });   // Beekeeping: any hive's harvest
  const nest = index.nest.get(id);
  if (nest && id !== 'coins') out.push({ kind: 'nest', chance: share(NEST_TABLE, nest) });
  // Caskets roll once before selecting the class variant. Both items use
  // the same loot table key and chance, even when viewed by another class.
  for (const [tier, t, e] of index.caskets.get(roundsForClass(id)) || []) out.push({ kind: 'casket', tier, chance: share(t.reward, e) });
  const cull = index.cull.get(id) || [];
  if (cull.length) {
    const minLevel = minimumDropLevel(id);
    const from = cull.filter(key => minLevel <= 1 || drops.harmless.get(key) >= minLevel);
    if (from.length) out.push({ kind: 'cull', from, minLevel });
  }
  const tok = index.token.get(id);
  if (tok) out.push({ kind: 'token', cost: tok.cost, qty: tok.qty });
  const sl = index.slayer.get(id);
  if (sl) out.push({ kind: 'slayer', cost: sl.cost, qty: sl.qty });
  return out;
}

let _usedIn = null;
/** Recipes that take an item as an input: Map id -> [recipe]. */
function useIndex() {
  if (_usedIn) return _usedIn;
  _usedIn = new Map();
  for (const r of allRecipes()) for (const i of r.inputs) {
    if (!_usedIn.has(i.id)) _usedIn.set(i.id, []);
    if (!_usedIn.get(i.id).includes(r)) _usedIn.get(i.id).push(r);
  }
  return _usedIn;
}
/** The recipes an item goes into, by skill then level. */
export const recipesUsing = (id) => (useIndex().get(id) || []).slice().sort((a, b) => a.skill.localeCompare(b.skill) || a.level - b.level);

// Quest hand-ins that aren't a life-skill lesson (offerings.js keeps the same list).
const QUEST_ITEMS = { steel_bar: 'The Smith\'s Apprentice', death_rune: 'The Mystic Trial', salmon: 'Island Provisions' };
const TOOL_PURPOSE = { trowel: 'excavating', brush: 'restoring relics', smoker: 'harvesting honey', divegear: 'extra breath' };

/** What an item is good for besides recipes: [{ kind, text }]. Kinds: eat,
 *  drink, wear, tool, spell, prayer, enchant, mastery, quest, open, shrine. */
export function itemOtherUses(id) {
  const it = ITEMS[id];
  if (!it) return [];
  const out = [];
  const add = (kind, text) => out.push({ kind, text });
  if (TRAIL_BY_ITEM.has(id)) add('trail', it.examine);
  const rig = TACKLE[tackleForItem(id)];
  if (rig) add('fishing', `Fishing · ${rig.consumable ? 'Uses one per cast' : 'Wears with use. Carry spares for automatic replacement'}. ${rig.description}`);
  if (it.tags?.includes('field_find')) add('fieldwork', `Use two in Gear → Fieldwork for ${fieldEffect(id).label}. Preview the changes before spending them.`);
  if (it.tags?.includes('rescued')) add('share', 'Open Neighbourhood requests in Freeganism to share this find for local reputation.');
  if (it.roundKind) add('ammo', `+${it.roundStr} shot power for ${it.roundKind === 'pistol' ? 'Pistolers' : 'Snipers and NS Regulars'}. Tap the stack in your bag to load it.`);
  if (it.healPct) add('eat', `Eat: heals ${Math.round(it.healPct * 100)}% of your life`);
  else if (it.heal) add('eat', `Eat: heals ${it.heal} life`);
  if (POTIONS[id]) add('drink', 'Drink: a boost in a fight for a few minutes');
  if (it.equip) {
    const req = gearRequirementText(it.equip);
    const slot = it.equip.tackleBox ? 'tackle box · Fisher' : it.equip.slot;
    add('wear', `Wear (${slot}${req ? `, needs ${req}` : ''})`);
  }
  if (it.tool) {
    const skillIds = it.toolSkill ? [it.toolSkill] : [...new Set(allRecipes().filter((r) => r.tool === it.tool).map((r) => r.skill))];
    const skills = skillIds.map((skill) => SKILL_BY_ID[skill].name);
    const detail = [TOOL_PURPOSE[it.tool], it.toolLevel > 1 && `level ${it.toolLevel} to use`].filter(Boolean).join(', ');
    if (skills.length) add('tool', `Tool for ${skills.join(' and ')}${detail ? ` (${detail})` : ''}`);
  }
  const spells = SPELLS.filter((s) => s.runes?.[id]);
  if (spells.length) add('spell', `Cast ${spells.map((s) => `${s.name} (Magic ${s.level}, ${s.runes[id]} each)`).join(', ')}`);
  if (id === 'upgrade_stone') add('enchant', 'Pays for enchanting gear (weave bonus powers into it)');
  if (id === 'upgrade_ward') add('enchant', 'Rerolls the three enchantments on offer');
  if (id === 'refine_scroll') add('enchant', 'Pays for one refine attempt (gear from ★1 to ★15)');
  if (PARTS.includes(id)) add('tinker', 'Goes into gadgets and repair kits at a tinker\'s bench (Tinkering)');
  if (id === REPAIR_KIT) add('tinker', 'Carried, it patches up a worn-out gadget by itself');
  { const gd = parseGadget(id); if (gd) { const K = GADGET_KINDS[gd.kind]; add('tinker', `Carry it: ${gadgetFxText(K.fx, gd.grade.fx[K.fx], K.skills[0])} (${K.skills.join(', ')})`); } }
  if (id === SHARD) add('enchant', 'Empowers, lifts out or transmutes a glyph bound onto gear (Enchanting, at an enchanting table)');
  if (parseGlyph(id)) add('enchant', 'Bind onto gear at an enchanting table (Bind glyphs)');
  if (parseCharm(id)) add('drink', 'Snap it from your pack: a glyph\'s power for ten minutes');
  if (id === ESSENCE) add('enchant', 'Worked into runes, glyphs and charms at an enchanting table');
  if (id === 'mark_of_grace') add('token', 'Trade for Agility XP');
  if (ITEMS[id]?.christmasGift) add('open', 'Unwrap in your backpack for three ornaments, a drink and a treat');
  const trade = ITEMS[id]?.parade;
  if (trade) add('open', `Trade ${trade.cost} in your backpack for ${trade.rewards}`);
  if (id === 'birds_nest' || /^reward_casket_/.test(id)) add('open', 'Open it from your pack for loot');
  const mk = materialKind(id);
  // Gear mastery: which gear each kind of material feeds (materials.js feedKind).
  const FEEDS = { bar: 'metal weapons, plate and shields', gem: 'rings, amulets and orbs', log: 'bows, staves, wands and fans', hide: 'leather and hide armour, and whips', herb: 'capes, robes and dancewear' };
  if (FEEDS[mk]) add('mastery', `Feeds the mastery of ${FEEDS[mk]} (${materialFeedXp(id).toLocaleString('en-GB')} mastery XP each)`);
  for (const [stages, qname] of [[LIFE_STAGES, 'Trades of the Island'], [LIFE_STAGES_ADV, 'Master of Trades'], [LIFE_STAGES_WILD, 'Trades of the Wild']]) {
    const st = stages.find((s) => s.need?.item === id);
    if (st) add('quest', `Quest: ${qname} asks for ${st.need.qty}`);
  }
  if (QUEST_ITEMS[id]) add('quest', `Quest: ${QUEST_ITEMS[id]}`);
  // Construction's home builds (home.js): the first few that take it.
  const builds = Object.values(HOME_UPGRADES).flatMap((u) => u.tiers.filter((t) => t.cost?.items?.[id] && t.level).map((t) => `${t.name} (Construction ${t.level})`));
  if (builds.length) add('build', `Home build: ${builds.slice(0, 3).join(', ')}${builds.length > 3 ? ` and ${builds.length - 3} more` : ''}`);
  if (ORDER_BY_ID[id]) add('serve', `Serve at your hawker stall (Hawkering ${ORDER_BY_ID[id].level})`);
  if (ORCHID_BY_ITEM[id]?.seedling === id) add('pot', `Pot it at an orchid house (Orchid Breeding ${ORCHID_BY_ITEM[id].level})`);
  if (KITE_BY_ID[id]) add('fly', `Fly it at a kite field (Wau Kite-making ${KITE_BY_ID[id].level}, wind ${Math.round(KITE_BY_ID[id].wind * 100)} and up), or hang it at home`);
  // No number: boneXp is before the XP rate, and the bury row on the same page shows the real one.
  if (BONE_IDS.includes(id)) add('prayer', `Bury for Prayer XP, or offer at a monument for ${ALTAR_XP_MULT}x as much`);
  // The A-Worthy Monument: materials and goods for blessing points, gear by salvage.
  if (mk) add('shrine', `Offer at a monument for ${materialPoints(id)} shrine points each`);
  else if (goodsKind(id)) add('shrine', `Offer at a monument for ${Math.round(goodsPoints(id) * 100) / 100} shrine points each`);
  else if (isSalvageable(id)) add('shrine', 'Dismantle for upgrade stones, sacrifice to gear of its kind, or offer at the A-Worthy Monument');
  return out;
}

/** The whole entry for one item: { id, name, cat, sources, recipes (it goes
 *  into), then (what those products go on to make, one step further), other,
 *  noUse (true when nothing but selling or the shrine wants it). */
export function itemEntry(id, game) {
  // Shared ingredients already list the standard recipe. Show the variant
  // on the find itself, so e.g. a vial doesn't list every pollen type.
  const recipes = recipesUsing(id).filter((r) => !r.fieldFind || r.fieldFind === id);
  const then = [];
  for (const r of recipes) {
    if (!r.output) continue;
    const next = recipesUsing(r.output.id).filter((x) => x.output).map((x) => x.output.id);
    then.push({ via: r.output.id, makes: [...new Set(next)] });
  }
  const other = itemOtherUses(id);
  const sources = itemSources(id, game);
  // Add ways to get gear to the entry without changing the Discovery checklist.
  for (const q of QUESTS) {
    if (q.classGearId === id || q.payout?.items?.some(([item]) => item === id)) {
      sources.push({ kind: 'quest', questId: q.id, name: q.name, detail: q.desc });
    }
  }
  const equip = ITEMS[id]?.equip;
  if (equip && !ITEMS[id].tool) {
    const boss = bossClassGear().get(id) || [];
    if (!sources.length && (equip.family || equip.weaponType)) {
      const direct = new Set(boss.map((s) => s.npcId));
      sources.push(...boss, ...classConversionSources(id, equip, game).filter((s) => !direct.has(s.npcId)));
    } else sources.push(...boss);
  }
  return { id, name: name(id), cat: resourceCat(id), sources, recipes, then, other,
    noUse: !recipes.length && !other.some((o) => o.kind !== 'shrine') };
}

// ---------------- The Resources index ----------------

export const RESOURCE_CATS = [
  { id: 'fieldwork', name: 'Field finds' },
  { id: 'tackle', name: 'Bait & lures' },
  { id: 'ore', name: 'Ores and stone' }, { id: 'bar', name: 'Bars' }, { id: 'gem', name: 'Gems' },
  { id: 'log', name: 'Logs' }, { id: 'raw', name: 'Raw fish and meat' }, { id: 'food', name: 'Food' },
  { id: 'herb', name: 'Herbs and crops' }, { id: 'seed', name: 'Seeds' }, { id: 'hide', name: 'Hides and trophies' },
  { id: 'potion', name: 'Potions' }, { id: 'gear', name: 'Gear' }, { id: 'ammo', name: 'Runes and ammo' },
  { id: 'bone', name: 'Bones and ashes' }, { id: 'building', name: 'Building' }, { id: 'other', name: 'Other' },
];
/** Which shelf of the index an item sits on. */
export function resourceCat(id) {
  const it = ITEMS[id];
  if (!it) return 'other';
  if (tackleForItem(id)) return 'tackle';
  if (it.tags?.includes('field_find')) return 'fieldwork';
  const mk = materialKind(id);
  if (mk === 'feather') return 'hide';
  if (mk === 'ash') return 'bone';
  if (mk) return mk;
  if (it.equip) return 'gear';
  if (it.heal || it.healPct) return 'food';
  if (POTIONS[id]) return 'potion';
  if (/_seed$/.test(id)) return 'seed';
  if (BONE_IDS.includes(id)) return 'bone';
  const tags = it.tags || [];
  if (tags.includes('rune') || tags.includes('ammo') || /_rune$|_arrow$|arrow_shaft/.test(id)) return 'ammo';
  if (tags.includes('plank') || tags.includes('nails') || tags.includes('brick') || tags.includes('furniture')) return 'building';   // Construction
  return 'other';
}

let _index = null;
/** Every obtainable and craftable resource: anything a node gives, any recipe
 *  input or output, and every material, seed and bone. [{ id, name, cat }] by name. */
export function resourceIndex() {
  if (_index) return _index;
  const ids = new Set();
  for (const s of gatherSources()) for (const g of s.gives) ids.add(g.id);
  for (const r of allRecipes()) { for (const i of r.inputs) ids.add(i.id); if (r.output) ids.add(r.output.id); }
  for (const [id, it] of Object.entries(ITEMS)) {
    if (TRAIL_BY_ITEM.has(id) || it.expedition || it.raidTreasure || it.fieldBase || it.tags?.includes('field_find') || it.signature || it.championGear || materialKind(id) || /_seed$/.test(id) || BONE_IDS.includes(id)) ids.add(id);
  }
  ids.delete('coins');
  _index = [...ids].filter((id) => ITEMS[id]).map((id) => ({ id, name: name(id), cat: resourceCat(id) })).sort((a, b) => a.name.localeCompare(b.name));
  return _index;
}
/** The index filtered by a search term and a shelf ('all' for every one). */
export function searchResources(term = '', cat = 'all') {
  const t = term.trim().toLowerCase();
  return resourceIndex().filter((e) => (cat === 'all' || e.cat === cat) && (!t || e.name.toLowerCase().includes(t)));
}

// ---------------- Fighting skills ----------------

/** The perk track for a fighting skill: [{ level, name, desc }] (one every 20 levels to 200). */
export function perkLadder(skill) {
  const track = PERK_TRACKS[skill === 'hitpoints' ? '' : skill];
  return track ? track.map((p, i) => ({ level: (i + 1) * PERK_EVERY, name: p.name, desc: p.desc })) : [];
}
/** Gear unlocked by a skill's level: [{ level, ids }] by level. */
export function gearTiers(skill) {
  const by = new Map();
  for (const [id, it] of Object.entries(ITEMS)) {
    const l = it.equip?.req?.[skill];
    if (!l) continue;
    if (!by.has(l)) by.set(l, []);
    by.get(l).push(id);
  }
  return [...by].sort((a, b) => a[0] - b[0]).map(([level, ids]) => ({ level, ids: ids.sort((a, b) => name(a).localeCompare(name(b))) }));
}
/** The extra lists a fighting skill's guide shows: spells, prayers, Slayer tasks and rewards, food. */
export function combatExtras(skill, cls = undefined) {
  // With a class: the spells it casts (a Priest or a Zealot only its own); without, every spell, the classes' own named.
  if (skill === 'magic') return { title: 'Spells', rows: (cls !== undefined ? spellsFor(cls) : SPELLS).map((s) => ({ level: s.level, name: cls === undefined && s.cls ? `${s.name} (${CLASS_BY_ID[s.cls].name})` : s.name, text: `Runes: ${Object.entries(s.runes).map(([r, q]) => `${q} ${name(r)}`).join(', ')}`, items: Object.keys(s.runes) })) };
  if (skill === 'prayer') return { title: 'Blessings', rows: PRAYERS.map((p) => ({ level: p.level, name: p.name, text: [p.def && `+${Math.round(p.def * 100)}% Defence`, p.str && `+${Math.round(p.str * 100)}% Strength`, p.ranged && `+${Math.round(p.ranged * 100)}% Ranged`, p.magic && `+${Math.round(p.magic * 100)}% Magic`, p.crit && `+${Math.round(p.crit * 100)}% crit chance`, p.protect && `Blocks ${Math.round(p.protect * 100)}% of damage taken`, p.slots > 1 && `takes ${p.slots} slots`].filter(Boolean).join(', ') || 'A blessing' })) };
  if (skill === 'slayer') return { title: 'Tasks', rows: SLAYER_TASKS.slice().sort((a, b) => a.req - b.req || a.name.localeCompare(b.name)).map((t) => ({ level: t.req, name: t.name, text: `${t.min}-${t.max} kills` })),
    rewards: SLAYER_REWARDS.map((r) => ({ id: r.id, qty: r.qty, cost: r.cost })) };
  if (skill === 'hitpoints') {
    const foods = Object.entries(ITEMS).filter(([, it]) => (it.heal || it.healPct) && !it.equip).map(([id, it]) => ({ id, heal: it.heal || 0, pct: it.healPct || 0 }))
      .sort((a, b) => a.pct - b.pct || a.heal - b.heal);
    return { title: 'Food', rows: foods.map((f) => ({ level: 0, name: name(f.id), text: f.pct ? `heals ${Math.round(f.pct * 100)}% of your life` : `heals ${f.heal}`, items: [f.id] })) };
  }
  return null;
}
