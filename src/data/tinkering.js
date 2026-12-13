// Tinkering: the tables (src/game/tinkering.js has the rules, src/ui/tinkerui.js
// the windows). Tinkering helps the life skills, never combat: it is the
// handy kampong uncle's craft of cogs, springs and clever little machines.
//
//   Cogs        hammered from Smithing's bars at a tinker's bench, four to a
//               bar, one kind for each metal (bronze to eternal). The skill's
//               everyday training, as planks are Construction's.
//   Parts       from taking spare gear apart at the bench (Disassemble):
//               scrap parts from anything, fine parts from good gear (level 60
//               and up, or Superior quality and better), boss parts from boss
//               uniques, signature weapons and boss rewards. Another road for
//               the gear you won't wear, beside sacrifice and dismantle (salvage.js).
//   Gadgets     cogs, parts and a little of the skill they serve: each, carried
//               in your pack, gives that life skill a small boost (a better
//               chance of a double, a node that holds, a quicker grow...).
//               Four grades. A gadget wears with use and stops helping when
//               it is worn out, until a repair kit in your pack patches it up
//               (on its own: no window to open).
//   Repair kits cogs and scrap parts.
//
// Every make trains Tinkering through the shared recipe action (Game.startRecipe,
// skilling.js resolveRecipe): { result, qty, inputs: [[id, n]], level, xp, group }.
// XP is as listed times Tinkering's making multiple (PRODUCTION_XP_MULT in
// skilling.js), fitted so an hour of it pays what Smithing, Crafting and
// Fletching do (tools/balance/productionxp.mjs). Kept free of items.js:
// items.js reads tinkerItems() from here.
import { TOOL_TIERS } from './tooltiers.js';
import { alignResourceXp, resourceLevel, resourceTier, spaceResources } from './resourcelevels.js';

const cap = (s) => s[0].toUpperCase() + s.slice(1);

// ---------------- Cogs ----------------
// The cog recipes follow the bronze-to-Eternal metal ladder, at each bar's smelting level.
const COG_XP = [24, 45, 63, 102, 126, 168, 222, 300, 399, 540, 726, 978];
export const COGS = COG_XP.map((xp, i) => {
  const { metal, level } = TOOL_TIERS[i];
  return { id: `${metal}_cogs`, metal, bar: `${metal}_bar`, level, xp };
});
export const COG_BY_METAL = Object.fromEntries(COGS.map((c) => [c.metal, c]));
export const COGS_PER_BAR = 4;

// ---------------- Parts ----------------
export const SCRAP = 'scrap_parts', FINE = 'fine_parts', BOSS = 'boss_parts';
export const PARTS = [SCRAP, FINE, BOSS];
// Taking a piece apart: scrap parts for its worth (salvage.js gearWorth), fine
// parts for good gear, a few boss parts for a boss's own gear. Tinkering XP for
// each point of worth (as listed, times the making multiple).
export const DISASSEMBLE = { scrapPerWorth: 1.5, finePerWorth: 0.5, fineLevel: 60, fineQuality: ['superior', 'epic', 'legendary', 'mythic'], boss: [1, 3], xpPerWorth: 18 };

// ---------------- Gadgets ----------------
// Each serves one life skill (`toolkit` serves every making skill). `fx` is the
// unlock key it adds to (skillunlocks.js): double (a second yield), keep (a node
// or trap that holds), quick (a second action), grow (crops grow, hive frames fill faster), burn
// (fires burn longer), save (a make keeps its materials). `mat` is a little of
// the skill's own kind of thing that goes into it.
export const GADGET_KINDS = {
  ore_sorter: { name: 'ore sorter', skills: ['mining'], fx: 'double', mat: ['coal', 5], what: 'shakes a second ore out of the rubble now and then' },
  log_winch: { name: 'log winch', skills: ['woodcutting'], fx: 'double', mat: ['willow_logs', 5], what: 'hauls in a second log now and then' },
  tide_clock: { name: 'tide clock', skills: ['fishing'], fx: 'double', mat: ['seashell', 6], what: 'times your casts to the tide: a second fish now and then' },
  spring_trap: { name: 'spring trap', skills: ['hunter'], fx: 'keep', mat: ['feather', 12], what: 'resets a sprung trap so it stays set' },
  dowsing_compass: { name: 'dowsing compass', skills: ['archaeology'], fx: 'double', mat: ['old_coin', 3], what: 'points to a second find in the same spot' },
  bellows_pump: { name: 'bellows pump', skills: ['diving'], fx: 'quick', mat: ['sea_glass', 4], what: 'a breath of air from the boat: now and then two finds in one dive' },
  seed_drill: { name: 'seed drill', skills: ['farming'], fx: 'grow', mat: ['plank', 4], what: 'sows deep and even: crops grow faster' },
  fire_bellows: { name: 'fire bellows', skills: ['firemaking'], fx: 'burn', mat: ['squirrel_pelt', 2], what: 'keeps a fire roaring longer' },
  toolkit: { name: 'tinker\'s toolkit', skills: ['smithing', 'crafting', 'fletching', 'cooking', 'construction', 'herblore'], fx: 'save', mat: ['bronze_nails', 15],
    what: 'the right tool at hand: now and then a make keeps its materials (Smithing, Crafting, Fletching, Cooking, Construction, Herblore)' },
  // Beekeeping's frames (beekeeping.js fillTicks reads grow from unlockFx); a use is a harvest.
  pollinator_drone: { name: 'pollinator drone', skills: ['beekeeping'], fx: 'grow', mat: ['beeswax', 6], what: 'buzzes from flower to flower with the bees: hive frames fill faster' },
  // The island skills pay coins for their daily orders (islandlife.js islandPayout
  // reads contractCoins from unlockFx). Orders are few, so these never wear.
  camera_rig: { name: 'camera rig', skills: ['photography'], fx: 'contractCoins', mat: ['plank', 4], noWear: true, what: 'a steady tripod and a sun shade: photo commissions pay a little more' },
  tide_chart: { name: 'tide chart', skills: ['sailing'], fx: 'contractCoins', mat: ['seashell', 6], noWear: true, what: 'the currents and tides, inked in: freight pays a little more' },
};
export const GADGET_KIND_IDS = Object.keys(GADGET_KINDS);
// Each grade's level, cogs, parts, how many uses it lasts between repairs, XP, and its bonus by fx key.
// Small and bounded at every grade: the best (Grand) adds about
// what one 75-rung of the skill's own unlocks does.
export const GRADES = spaceResources([
  { id: 'basic', name: 'Basic', level: 10, cogs: ['iron_cogs', 8], parts: [[SCRAP, 4]], uses: 400, xp: 480,
    fx: { double: 0.03, keep: 0.04, quick: 0.03, grow: 0.04, burn: 0.15, save: 0.02, contractCoins: 0.05 } },
  { id: 'fine', name: 'Fine', level: 60, cogs: ['mithril_cogs', 8], parts: [[SCRAP, 4], [FINE, 3]], uses: 800, xp: 2100,
    fx: { double: 0.05, keep: 0.07, quick: 0.05, grow: 0.07, burn: 0.3, save: 0.04, contractCoins: 0.08 } },
  { id: 'master', name: 'Master', level: 150, cogs: ['orichalcum_cogs', 8], parts: [[FINE, 4], [BOSS, 2]], uses: 1500, xp: 7800,
    fx: { double: 0.08, keep: 0.1, quick: 0.08, grow: 0.1, burn: 0.5, save: 0.06, contractCoins: 0.12 } },
  { id: 'grand', name: 'Grand', level: 250, cogs: ['celestial_cogs', 8], parts: [[FINE, 6], [BOSS, 4]], uses: 2500, xp: 16000,
    fx: { double: 0.1, keep: 0.13, quick: 0.1, grow: 0.13, burn: 0.7, save: 0.08, contractCoins: 0.15 } },
]);
export const GRADE_BY_ID = Object.fromEntries(GRADES.map((g) => [g.id, g]));
export const gadgetId = (kind, grade) => `${grade}_${kind}`;
/** { kind, grade } for a gadget item id, or null. */
export function parseGadget(id) {
  const m = /^(basic|fine|master|grand)_([a-z_]+)$/.exec(id || '');
  return m && GADGET_KINDS[m[2]] ? { kind: m[2], grade: GRADE_BY_ID[m[1]] } : null;
}
/** The gadget kinds that serve a skill. */
export const gadgetsFor = (skill) => GADGET_KIND_IDS.filter((k) => GADGET_KINDS[k].skills.includes(skill));

// ---------------- Repair kits ----------------
export const REPAIR_KIT = 'repair_kit';
const REPAIR_LEVEL = resourceLevel(20);

/** Every Tinkering recipe in the shared shape: cogs, then gadgets, then the repair kit.
 *  Gadgets and kits are made by choice (`choice`): "Tinker all here" only turns
 *  bars into cogs, and never spends your parts on a gadget you didn't pick. */
export function tinkerRecipes() {
  const out = COGS.map((c) => ({ result: c.id, qty: COGS_PER_BAR, inputs: [[c.bar, 1]], level: c.level, xp: c.xp, group: 'cogs' }));
  for (const G of GRADES) for (const [kind, K] of Object.entries(GADGET_KINDS)) {
    out.push({ result: gadgetId(kind, G.id), qty: 1, inputs: [G.cogs, ...G.parts, K.mat], level: G.level, xp: G.xp, group: 'gadgets', choice: true });
  }
  out.push({ result: REPAIR_KIT, qty: 1, inputs: [['steel_cogs', 2], [SCRAP, 2]], level: REPAIR_LEVEL, xp: 120, group: 'kits', choice: true });
  return alignResourceXp(out);
}
export const TINKER_RECIPES = tinkerRecipes();

/** Every item Tinkering adds (each has its sticker: assets/icons/item-<id>.webp). */
export const TINKER_ITEM_IDS = [...COGS.map((c) => c.id), ...PARTS,
  ...GRADES.flatMap((G) => GADGET_KIND_IDS.map((k) => gadgetId(k, G.id))), REPAIR_KIT];

/** "+5% chance of a double" for a gadget's bonus (`skill`: whose grow it is: crops or hive frames). */
export function gadgetFxText(fx, v, skill = 'farming') {
  const p = `${Math.round(v * 100)}%`;
  return { double: `+${p} chance of a double`, keep: `+${p} chance a node or trap holds`, quick: `+${p} chance of a second go`, grow: skill === 'beekeeping' ? `hive frames fill ${p} faster` : `crops grow ${p} faster`,
    burn: `fires burn ${p} longer`, save: `+${p} chance a make keeps its materials`, contractCoins: `+${p} coins from daily orders` }[fx] || '';
}

/** The items Tinkering adds, as items.js wants them. `value(id)` gives an existing
 *  item's value (bars). Until their stickers arrive they draw as vectors (icons.js). */
export function tinkerItems(value) {
  const out = {};
  for (const c of COGS) {
    out[c.id] = { name: `${cap(c.metal)} cogs`, icon: '⚙️', value: Math.max(1, Math.round(value(c.bar) * 1.1 / COGS_PER_BAR)), stackable: true, tags: ['cogs'],
      examine: `${cap(c.metal)} cogs and springs for Tinkering, ${COGS_PER_BAR} from a bar. (Tinkering ${c.level})` };
  }
  out[SCRAP] = { name: 'Scrap parts', icon: '🔩', value: 12, stackable: true, tags: ['parts'], examine: 'Rivets, buckles and bits from gear taken apart at a tinker\'s bench.' };
  out[FINE] = { name: 'Fine parts', icon: '🔩', value: 120, stackable: true, tags: ['parts'], examine: 'Well-made fittings from good gear (level 60 and up, or Superior quality).' };
  out[BOSS] = { name: 'Boss parts', icon: '🔩', value: 1500, stackable: true, tags: ['parts'], examine: 'A boss\'s own fittings, taken from its gear. Strange and very sturdy.' };
  for (const G of GRADES) for (const [kind, K] of Object.entries(GADGET_KINDS)) {
    const v = G.fx[K.fx];
    out[gadgetId(kind, G.id)] = { name: `${G.name} ${K.name}`, icon: '⚙️', value: 60 * resourceTier(G.level), gadget: { kind, grade: G.id }, tags: ['gadget'],
      examine: `Carry it while you ${K.skills.length > 1 ? 'make things' : K.skills[0] === 'firemaking' ? 'light fires' : `train ${cap(K.skills[0])}`}: it ${K.what}, ${gadgetFxText(K.fx, v, K.skills[0])}. ${K.noWear ? 'It never wears out.' : `Lasts ${G.uses} uses between repairs.`} (Tinkering ${G.level})` };
  }
  out[REPAIR_KIT] = { name: 'Repair kit', icon: '🧰', value: 90, stackable: true, tags: ['kit'],
    examine: `Carry one and a worn-out gadget patches itself up with it, good as new. (Tinkering ${REPAIR_LEVEL})` };
  return out;
}
