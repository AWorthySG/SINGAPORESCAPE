import { awardFieldFind } from './fieldwork.js';
import { recipeSpecialtyRate, specialtyRate } from './lifespecialties.js';
import { getItem } from '../data/items.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { EMPYREAN_LEVEL } from '../data/tooltiers.js';
import { clamp, weightedPick, randInt, aOrAn } from '../core/utils.js';
import { TILE } from '../config.js';
import { pastSure } from '../data/xp.js';
import { awardStewardship, yieldBonus, huntExtras } from './culling.js';
import { toolBonus, toolTooHighMsg } from './tools.js';
import { batched, makeCap } from './autoprocess.js';
import { nodeJackpot, rockPick, SEAM_MULT, huntJackpot } from './jackpot.js';
import { rockImpactPoint } from '../render/miningRock.js';
import { canCraftQuality, rollCraftQuality } from './loot.js';
import { burnAll } from './bonfire.js';   // every log at once, onto one bonfire   // now and then the whole tree or seam at once   // an instant batch's news told once (smeltBatch)

const objCenter = (obj) => ({ x: obj.x * TILE + TILE / 2, y: obj.y * TILE + TILE / 2 - 6 });

// Aromatic herbs foraged from the undergrowth while woodcutting — feed the
// local hawker-dish recipes (see DISHES) and are also sold at the Hawker Centre.
export const HERB_FORAGE = ['chilli', 'galangal', 'lemongrass', 'pandan_leaves', 'turmeric'];

// Cooking definitions: raw item -> result, level, xp, and the level at which it
// stops burning. Range cooking is more forgiving than a fire.
export const COOKING = {
  raw_anchovy: { result: 'anchovy', level: 1, xp: 30, burnStop: 34 },
  raw_sardine: { result: 'sardine', level: 1, xp: 40, burnStop: 38 },
  raw_trout: { result: 'trout', level: 15, xp: 70, burnStop: 50 },
  raw_chicken: { result: 'cooked_chicken', level: 1, xp: 30, burnStop: 33 },
  raw_salmon: { result: 'salmon', level: 25, xp: 90, burnStop: 58 },
  raw_tuna: { result: 'tuna', level: 30, xp: 100, burnStop: 63 },
  raw_lobster: { result: 'lobster', level: 40, xp: 120, burnStop: 74 },
  raw_swordfish: { result: 'swordfish', level: 45, xp: 140, burnStop: 86 },
  raw_shark: { result: 'shark', level: 80, xp: 210, burnStop: 94 },
  raw_mackerel: { result: 'mackerel', level: 10, xp: 60, burnStop: 45 },
  raw_pike: { result: 'pike', level: 20, xp: 80, burnStop: 53 },
  raw_eel: { result: 'eel', level: 38, xp: 95, burnStop: 62 },
  raw_grouper: { result: 'grouper', level: 50, xp: 130, burnStop: 80 },
  raw_stingray: { result: 'stingray', level: 60, xp: 160, burnStop: 88 },
  raw_manta_ray: { result: 'manta_ray', level: 80, xp: 224, burnStop: 95 },
  // Singapore freshwater
  raw_tilapia: { result: 'tilapia', level: 8, xp: 55, burnStop: 44 },
  raw_marble_goby: { result: 'marble_goby', level: 22, xp: 78, burnStop: 56 },
  raw_peacock_bass: { result: 'peacock_bass', level: 30, xp: 90, burnStop: 60 },
  raw_speckled_temensis: { result: 'speckled_temensis', level: 42, xp: 115, burnStop: 70 },
  raw_giant_snakehead: { result: 'giant_snakehead', level: 52, xp: 140, burnStop: 80 },
  // Singapore saltwater
  raw_red_snapper: { result: 'red_snapper', level: 25, xp: 82, burnStop: 56 },
  raw_golden_snapper: { result: 'golden_snapper', level: 38, xp: 108, burnStop: 66 },
  raw_mangrove_jack: { result: 'mangrove_jack', level: 32, xp: 94, burnStop: 60 },
  raw_barramundi: { result: 'barramundi', level: 28, xp: 88, burnStop: 58 },
  raw_red_drum: { result: 'red_drum', level: 36, xp: 100, burnStop: 64 },
  raw_tenggiri: { result: 'tenggiri', level: 46, xp: 122, burnStop: 72 },
  raw_longfin_trevally: { result: 'longfin_trevally', level: 48, xp: 126, burnStop: 74 },
  raw_giant_trevally: { result: 'giant_trevally', level: 64, xp: 168, burnStop: 86 },
  raw_diamond_trevally: { result: 'diamond_trevally', level: 56, xp: 150, burnStop: 80 },
  raw_hybrid_grouper: { result: 'hybrid_grouper', level: 60, xp: 160, burnStop: 84 },
  // More freshwater
  raw_climbing_perch: { result: 'climbing_perch', level: 12, xp: 50, burnStop: 46 },
  raw_ikan_keli: { result: 'ikan_keli', level: 16, xp: 56, burnStop: 50 },
  raw_belida: { result: 'belida', level: 30, xp: 92, burnStop: 60 },
  raw_arapaima: { result: 'arapaima', level: 62, xp: 178, burnStop: 88 },
  raw_arowana: { result: 'arowana', level: 70, xp: 230, burnStop: 92 },
  // More saltwater
  raw_milkfish: { result: 'milkfish', level: 26, xp: 86, burnStop: 58 },
  raw_queenfish: { result: 'queenfish', level: 32, xp: 96, burnStop: 62 },
  raw_threadfin: { result: 'threadfin', level: 38, xp: 112, burnStop: 68 },
  raw_white_pomfret: { result: 'white_pomfret', level: 42, xp: 120, burnStop: 72 },
  raw_coral_trout: { result: 'coral_trout', level: 46, xp: 135, burnStop: 76 },
  raw_cobia: { result: 'cobia', level: 54, xp: 155, burnStop: 82 },
  raw_tiger_barb: { result: 'grilled_tiger_barb', level: 19, xp: 76, burnStop: 53 },
  raw_sand_whiting: { result: 'steamed_sand_whiting', level: 40, xp: 125, burnStop: 67 },
  raw_gourami: { result: 'steamed_gourami', level: 6, xp: 45, burnStop: 40 },
  raw_striped_mullet: { result: 'grilled_striped_mullet', level: 23, xp: 83, burnStop: 55 },
  raw_rabbitfish: { result: 'sambal_rabbitfish', level: 52, xp: 148, burnStop: 79 },
  raw_glass_perchlet: { result: 'crispy_perchlets', level: 5, xp: 39, burnStop: 32 },
  raw_flower_crab: { result: 'chilli_flower_crab', level: 59, xp: 185, burnStop: 87 },
  raw_crescent_grunter: { result: 'grilled_crescent_grunter', level: 48, xp: 139, burnStop: 77 },
  raw_longfin_squid: { result: 'grilled_longfin_squid', level: 64, xp: 177, burnStop: 87 },
  // Hunter game
  raw_venison: { result: 'venison', level: 35, xp: 105, burnStop: 66 },
  raw_boar_meat: { result: 'boar_steak', level: 50, xp: 145, burnStop: 78 },
  // Endgame fish (Cooking 100-400). An occasional perfect dish pays half again
  // (about 4% more on average), and each tier's xp is set for ~35% more a cook
  // than the tier before (set when it was one cook a tick), starting from the seafood
  // platter (270), the best below level 100 (tests/fish-cook.test.mjs).
  raw_dorado: { result: 'grilled_dorado', level: 100, xp: 352, burnStop: 100 },
  raw_bluefin_tuna: { result: 'tuna_sashimi', level: 130, xp: 476, burnStop: 130 },
  raw_sailfish: { result: 'sambal_sailfish', level: 160, xp: 643, burnStop: 160 },
  raw_moonfish: { result: 'moonfish_curry', level: 200, xp: 869, burnStop: 200 },
  raw_rift_eel: { result: 'rift_eel_claypot', level: 250, xp: 1174, burnStop: 250 },
  raw_dragon_arowana: { result: 'arowana_feast', level: 300, xp: 1585, burnStop: 300 },
  raw_empyrean_voidfin: { result: 'empyrean_voidfin_fillets', level: EMPYREAN_LEVEL, xp: 2140, burnStop: EMPYREAN_LEVEL },
};

// Display names for the fishing tool each spot requires.
export const FISH_TOOL_NAME = {
  net: 'small fishing net', rod: 'fishing rod', lobster_pot: 'lobster pot', harpoon: 'harpoon',
};

/** Interpolate gather success between level 1 (low) and level 99 (high). */
export function gatherChance(low, high, level) {
  const t = clamp((level - 1) / 98, 0, 1);
  return clamp(low + (high - low) * t, 0.05, 0.99);
}

// All resolvers return true to keep the action going next tick, false to stop.

// Weighted gems unearthed while mining (better gems are rarer).
export const GEM_TABLE = [
  { id: 'sapphire', weight: 50 }, { id: 'emerald', weight: 28 },
  { id: 'ruby', weight: 16 }, { id: 'diamond', weight: 6 },
];

// A chance that grows with your level and reaches 100% before level 9999
// (double logs and ore at level 960, a big catch at 634, a gem at 1647, a hot
// crucible or flawless work at 970; sooner with a better tool, bait or
// Stewardship) can't grow any more, so it grows sideways: once it is certain,
// a chance of one more on top, from nothing there to EXTRA_AT_TOP at level 9999
// (pastSure in xp.js; the owner asked for life-skill bonuses all the way to
// 9999), then on at the same pace towards 30,000 until the one more is certain
// too (about level 19,000 for a double log). The one more pays no XP and never
// comes out of a tree's or rock's stock, so XP an hour, the balance between the
// gathering skills and the whole-tree and whole-seam jackpots stay as they
// were. It is rolled only once the first chance is certain, so below that
// every Math.random roll is as it was (the seeded tests replay them).
export const EXTRA_AT_TOP = 0.5;
/** The chance of one more once `p` is certain at `lvl` (0 before), at most 100%. */
export const extraChance = (p, lvl) => Math.min(1, EXTRA_AT_TOP * pastSure(p, lvl));

// The moonlit kapok's Woodcutting XP at night (it can be chopped any time),
// the moonfish spot's Fishing XP, and the tiger trail's Hunter XP.
export const NIGHT_TREE_BONUS = 1.25;

// Each tree holds a random 10-20 logs, like a rock's ores (the owner's call:
// trees fell too fast), rolled when it is first chopped and again after it
// regrows; it falls to a stump when they run out. A tree with no depleteChance
// (the world events' ancient trees) never falls and keeps no count.
export const TREE_LOGS_MIN = 10, TREE_LOGS_MAX = 20;
export const rollTreeLogs = (rand = Math.random) => TREE_LOGS_MIN + Math.floor(rand() * (TREE_LOGS_MAX - TREE_LOGS_MIN + 1));

// The chances the resolvers below roll, shared with the skill guide's XP an
// hour (xprate.js) so the two can't drift apart. `tb` is the tool tier's bonus
// (toolBonus); Stewardship adds to the doubles and big catches (yieldBonus; `sb`
// passes it in when a swing asks more than once, as the certain-extra check does).
/** A swing's chance of a double log or ore (the extra comes out of the tree's or rock's stock). */
export const doubleChance = (game, lvl, tb, sb = yieldBonus(game)) => 0.04 + lvl * 0.001 + sb + tb.yield;
/** A swing's chance of a lucky gem at an ordinary rock, and the XP the gem pays. */
export const gemChance = (lvl, tb) => (0.012 + lvl * 0.0006) * (1 + tb.find);
export const GEM_XP = 40;
/** A cast's chance of a trophy fish (TROPHY_XP_MULT times its XP, and coins)... */
export const trophyChance = (tb) => 0.02 * (1 + tb.find);
export const TROPHY_XP_MULT = 3;
/** ...and otherwise of a big catch: two fish, both paid. */
export const bigCatchChance = (game, lvl, tb, baited = false, sb = yieldBonus(game)) => 0.05 + lvl * 0.0015 + (baited ? 0.05 : 0) + sb + tb.yield;

export function resolveWoodcut(game, action) {
  const { obj } = action;
  const def = obj.def;
  if (obj.depleted || game.world.objectAt(obj.x, obj.y) !== obj) return false;
  if (game.skills.level('woodcutting') < def.level) {
    game.msg(`You need a Woodcutting level of ${def.level} to chop this.`); return false;
  }
  if (!game.hasTool('axe')) { game.msg(toolTooHighMsg(game, 'axe') || 'You need an axe to chop this tree.'); return false; }
  // The moonlit kapok only gives its wood after dark.
  if (game.inventory.canAdd(def.gives, 1) <= 0) { game.msg('Your inventory is too full to hold any more logs.'); return false; }

  const lvl = game.skills.level('woodcutting');
  const tb = toolBonus(game, 'axe');   // a better axe: more double logs and nests (tooltiers.js)
  // Life skills never fail (the owner's call): every swing at a tree you can
  // chop gives logs. Level still decides which trees you can chop.
  {
    const falls = def.depleteChance > 0;
    if (falls && typeof obj.logsLeft !== 'number') obj.logsLeft = rollTreeLogs();
    game.inventory.add(def.gives, 1);
    awardFieldFind(game, def.gives);
    // A moonlit tree gives more under the moon (a bonus for night chopping, never a lock).
    game.skills.addXp('woodcutting', def.night && game.isNight() ? def.xp * NIGHT_TREE_BONUS : def.xp);
    const wc = objCenter(obj); game.spawnPoof(wc.x, wc.y, '#caa15a');
    game.world.shake(obj, 280); game.bus.emit('sfx', 'gather:woodcutting'); // the tree judders as the log falls
    const logName = getItem(def.gives).name.toLowerCase();
    // Double logs: a sturdy bough sometimes drops an extra.
    // (Stewardship adds to the chance while you are Neutral, see culling.js.)
    // Once a double is certain, a third log can fall too (EXTRA_AT_TOP).
    const sb = yieldBonus(game);   // read once: pastSure asks pDouble twice more
    const pDouble = (l) => doubleChance(game, l, tb, sb);
    if ((!falls || obj.logsLeft > 1) && Math.random() < pDouble(lvl) && game.inventory.canAdd(def.gives, 1) > 0) {
      game.inventory.add(def.gives, 1);
      if (falls) obj.logsLeft--;   // the extra log comes out of the tree's 10-20
      const third = extraChance(pDouble, lvl);   // 0 until the double is certain
      if (third > 0 && Math.random() < third && game.inventory.canAdd(def.gives, 1) > 0) {
        game.inventory.add(def.gives, 1);   // on top of the tree's 10-20
        game.msg(`Two more branches fall — triple ${logName}!`, 'game', { kind: 'gather', name: logName, quantity: 3 });
      } else game.msg(`A second branch falls — double ${logName}!`, 'game', { kind: 'gather', name: logName, quantity: 2 });
    } else {
      game.msg(`You get some ${logName}.`, 'game', { kind: 'gather', name: logName, quantity: 1 });
    }
    // Rare bird's nest tumbles from the canopy.
    if (Math.random() < 0.008 * (1 + tb.find) && game.inventory.canAdd('birds_nest', 1) > 0) {
      game.inventory.add('birds_nest', 1);
      awardFieldFind(game, 'birds_nest', 1);
      game.spawnSparkle(game.player, '#caa15a', 6);
      game.msg("A bird's nest tumbles down! Open it from your pack.", 'level');
    }
    // Foraging: a fragrant herb sometimes grows in the undergrowth nearby.
    else if (Math.random() < 0.03) {
      const herb = HERB_FORAGE[Math.floor(Math.random() * HERB_FORAGE.length)];
      if (game.inventory.canAdd(herb, 1) > 0) {
        game.inventory.add(herb, 1);
        awardFieldFind(game, herb, 1);
        game.msg(`You forage some ${getItem(herb).name.toLowerCase()} from the undergrowth.`);
      }
    }
    // Now and then the whole tree comes down at once, ten times over (jackpot.js).
    if (falls && obj.logsLeft > 1) {
      const logs = nodeJackpot(game, obj, { kind: 'woodcutting', left: obj.logsLeft - 1,
        xpEach: def.night && game.isNight() ? def.xp * NIGHT_TREE_BONUS : def.xp, pick: () => def.gives, find: tb.find, mult: SEAM_MULT });
      obj.logsLeft -= Math.ceil(logs / SEAM_MULT);
    }
    if (!falls || --obj.logsLeft > 0) return true;   // logs left in the tree: keep chopping
    obj.logsLeft = undefined;              // a fresh amount is rolled once it regrows
    obj.depleted = true;
    obj.respawnTimer = def.respawn;
    return false; // tree felled
  }
}

// Each rock holds a random 10-20 ores (the owner's call), rolled when it is
// first struck and again after it regrows; it is mined out when they run dry.
export const ROCK_ORES_MIN = 10, ROCK_ORES_MAX = 20;
export const rollRockOres = (rand = Math.random) => ROCK_ORES_MIN + Math.floor(rand() * (ROCK_ORES_MAX - ROCK_ORES_MIN + 1));

export function resolveMine(game, action) {
  const { obj } = action;
  const def = obj.def;
  if (obj.depleted || game.world.objectAt(obj.x, obj.y) !== obj) return false;
  if (game.skills.level('mining') < def.level) {
    game.msg(`You need a Mining level of ${def.level} to mine this rock.`); return false;
  }
  if (!game.hasTool('pickaxe')) { game.msg(toolTooHighMsg(game, 'pickaxe') || 'You need a pickaxe to mine this rock.'); return false; }
  // Gem rocks yield a random gem; ordinary rocks yield their fixed ore.
  const yieldId = def.gemRock ? weightedPick(GEM_TABLE).id : def.gives;
  if (game.inventory.canAdd(yieldId, 1) <= 0) { game.msg('Your inventory is too full to hold any more.'); return false; }

  const lvl = game.skills.level('mining');
  const tb = toolBonus(game, 'pickaxe');   // a better pickaxe: more rich seams and gems (tooltiers.js)
  // Every swing at a rock you can mine now succeeds (the owner's call: no
  // more swinging at nothing); level still decides which rocks you can mine.
  {
    if (typeof obj.oresLeft !== 'number') obj.oresLeft = rollRockOres();
    game.inventory.add(yieldId, 1);
    awardFieldFind(game, yieldId);
    game.skills.addXp('mining', def.xp);
    const mc = rockImpactPoint(obj, game.player.renderCenter?.());
    game.spawnPoof(mc.x, mc.y, def.ore || '#cfcfcf');
    game.world.shake(obj, 280); game.bus.emit('sfx', 'gather:mining'); // the rock judders as ore breaks free
    const oreName = getItem(yieldId).name.toLowerCase();
    // Rich seam: a chance at a second yield, and once that is certain a chance
    // at a third (EXTRA_AT_TOP).
    const sb = yieldBonus(game);   // read once: pastSure asks pDouble twice more
    const pDouble = (l) => doubleChance(game, l, tb, sb);
    if (obj.oresLeft > 1 && Math.random() < pDouble(lvl) && game.inventory.canAdd(yieldId, 1) > 0) {
      game.inventory.add(yieldId, 1);
      obj.oresLeft--;   // the bonus ore comes out of the rock's 10-20
      const third = extraChance(pDouble, lvl);   // 0 until the double is certain
      if (third > 0 && Math.random() < third && game.inventory.canAdd(yieldId, 1) > 0) {
        game.inventory.add(yieldId, 1);   // on top of the rock's 10-20
        game.msg(`A rich seam — triple ${oreName}!`, 'game', { kind: 'gather', name: oreName, quantity: 3 });
      } else game.msg(`A rich seam — double ${oreName}!`, 'game', { kind: 'gather', name: oreName, quantity: 2 });
    } else {
      game.msg(def.gemRock ? `You chip out ${aOrAn(oreName)}!` : `You manage to mine some ${oreName}.`, 'game', { kind: 'gather', name: oreName, quantity: 1 });
    }
    // Lucky gem: unearth a precious stone now and then (ordinary rocks only),
    // and once a gem is certain, a chance of a second with it (EXTRA_AT_TOP; no XP of its own).
    const pGem = (l) => gemChance(l, tb);
    if (!def.gemRock && Math.random() < pGem(lvl)) {
      const gem = weightedPick(GEM_TABLE);
      if (game.inventory.canAdd(gem.id, 1) > 0) {
        game.inventory.add(gem.id, 1);
        awardFieldFind(game, gem.id);
        game.skills.addXp('mining', GEM_XP);
        const more = extraChance(pGem, lvl);   // 0 until a gem is certain
        const gem2 = more > 0 && Math.random() < more ? weightedPick(GEM_TABLE) : null;
        const two = !!gem2 && game.inventory.canAdd(gem2.id, 1) > 0;
        if (two) game.inventory.add(gem2.id, 1);
        game.spawnSparkle(game.player, '#9adcff', 8);
        const gemName = (g) => getItem(g.id).name.toLowerCase();
        game.msg(`You unearth ${aOrAn(gemName(gem))}${!two ? '' : gem2.id === gem.id ? ', and another' : ` and ${aOrAn(gemName(gem2))}`}!`, 'level');
      }
    }
    // Now and then the whole seam breaks free at once, ten times over (jackpot.js).
    if (obj.oresLeft > 1) {
      const ores = nodeJackpot(game, obj, { kind: 'mining', left: obj.oresLeft - 1, xpEach: def.xp,
        pick: rockPick(def, GEM_TABLE), find: tb.find, mult: SEAM_MULT });
      obj.oresLeft -= Math.ceil(ores / SEAM_MULT);
    }
    if (--obj.oresLeft > 0) return true;   // ore left in the seam: keep swinging
    if (def.endless) { obj.oresLeft = undefined; return true; }   // an essence crystal (Enchanting) never runs dry: a fresh seam at once
    obj.oresLeft = undefined;              // a fresh amount is rolled once it regrows
    obj.depleted = true;
    obj.respawnTimer = def.respawn;
    game.msg('The rock is mined out.');
    return false; // rock depletes; player must find another
  }
}

export function resolveFish(game, action) {
  const { obj } = action;
  const def = obj.def;
  const tool = def.tool || 'net';
  if (!game.hasTool(tool)) { game.msg(toolTooHighMsg(game, tool) || `You need ${aOrAn(FISH_TOOL_NAME[tool] || tool)} to fish here.`); return false; }
  const lvl = game.skills.level('fishing');
  const eligible = def.catches.filter((c) => lvl >= c.level);
  if (!eligible.length) { game.msg('You need a higher Fishing level to catch anything here.'); return false; }
  if (action.releaseCatch) {
    if (--action.releaseTicks > 0) return true;
    const pick = weightedPick(eligible);
    const fish = getItem(pick.id).name.replace(/^Raw /, '').toLowerCase();
    const at = objCenter(obj), points = awardStewardship(game, 'release');
    game.skills.addXp('fishing', pick.xp);
    game.spawnPoof(at.x, at.y, '#bfe3ff');
    game.bus.emit('sfx', 'gather:fishing');
    game.msg(`You release ${aOrAn(fish)} back into the water.${points ? ` +${points} Stewardship.` : ''}`);
    return false;
  }
  if (!eligible.some((c) => game.inventory.canAdd(c.id, 1) > 0)) {
    game.msg('Your inventory is too full to hold any more fish.'); return false;
  }
  const tb = toolBonus(game, tool);   // a better rod or harpoon: more big and trophy catches (tooltiers.js)
  // Now and then you snag something else as well (never instead of a fish).
  if (Math.random() < 0.03) fishOddity(game, obj);

  const baited = game.inventory.count('fishing_bait') > 0;
  const pick = weightedPick(eligible);
  // Moonfish rise by moonlight: more XP at night (a bonus, never a lock).
  const xpEach = (def.night && game.isNight() ? pick.xp * NIGHT_TREE_BONUS : pick.xp)
    * (tool === 'harpoon' ? specialtyRate(game, 'harpoon') : 1);
  // Purely cosmetic: the hero's haul animation lands this very fish (heroanim.js).
  game.bus.emit('fishcatch', { id: pick.id, objId: obj.objId, action });
  // Every cast catches a fish (life skills never fail).
  {
    if (baited) game.inventory.remove('fishing_bait', 1);
    awardFieldFind(game, pick.id);
    const fc = objCenter(obj);
    const nm = getItem(pick.id).name.replace(/^Raw /, '').toLowerCase();
    // Rare trophy catch: triple XP + a coin bonus.
    if (Math.random() < trophyChance(tb)) {
      game.inventory.add(pick.id, 1);
      game.skills.addXp('fishing', xpEach * TROPHY_XP_MULT);
      game.bus.emit('sfx', 'gather:fishing');
      game.inventory.add('coins', 50 + Math.round(pick.xp));
      game.spawnSparkle(game.player, '#ffd24a', 14); game.spawnPoof(fc.x, fc.y, '#ffe79a');
      game.msg(`A TROPHY catch! A magnificent ${nm}!`, 'level');
      game.fishSchools?.onCatch(obj, pick.xp ? xpEach / pick.xp : 1, pick.id);   // maybe a whole school (fishschool.js)
      return true;
    }
    // A "big catch" reels in two at once — more likely at higher levels / with bait.
    // Once it is certain, a third fish can come too (EXTRA_AT_TOP), with no XP:
    // spots never run dry, so XP for it would lift Fishing's XP an hour past the
    // other gathering skills (tests/fishing-balance.test.mjs).
    const sb = yieldBonus(game);   // read once: pastSure asks pBig twice more
    const pBig = (l) => bigCatchChance(game, l, tb, baited, sb);
    const big = Math.random() < pBig(lvl) && game.inventory.canAdd(pick.id, 2) >= 2;
    const third = big ? extraChance(pBig, lvl) : 0;   // 0 until a big catch is certain
    const three = third > 0 && Math.random() < third && game.inventory.canAdd(pick.id, 3) >= 3;
    const n = big ? 2 : 1;
    game.inventory.add(pick.id, n + (three ? 1 : 0));
    game.skills.addXp('fishing', xpEach * n);
    game.spawnPoof(fc.x, fc.y, '#bfe3ff');
    game.bus.emit('sfx', 'gather:fishing');
    game.msg(three ? `A huge catch! You haul in three ${nm}.` : big ? `A big catch! You haul in two ${nm}.` : `You catch ${aOrAn(nm)}.`,
      'game', { kind: 'gather', name: nm, quantity: n + Number(three) });
    game.fishSchools?.onCatch(obj, pick.xp ? xpEach / pick.xp : 1, pick.id);   // maybe a whole school (fishschool.js)
  }
  return true; // fishing spots never deplete
}

// A small chance while fishing to pull up spare change or treasure (incl. a
// message-in-a-bottle clue scroll) — keeps fishing lively and rewarding.
function fishOddity(game, obj) {
  const fc = objCenter(obj);
  game.spawnPoof(fc.x, fc.y, '#bfe3ff');
  const r = Math.random();
  if (r < 0.4) {
    const coins = Math.random() < 0.5 ? 1 : 2;
    if (game.inventory.add('coins', coins)) game.msg('A little loose change comes up with your catch.');
  } else if (r < 0.85) {
    if (Math.random() < 0.35 && game.inventory.canAdd('pearl', 1) > 0) {
      game.inventory.add('pearl', 1); game.skills.addXp('fishing', 25);
      game.spawnSparkle(game.player, '#ffffff', 8); game.msg('You prise open an oyster and find a pearl!', 'level');
    } else {
      const c = randInt(20, 120); game.inventory.add('coins', c); game.skills.addXp('fishing', 12);
      game.msg(`You haul up a soggy purse of ${c} coins.`);
    }
  } else if (!game.clue && !game._holdsClue()) {
    // Message in a bottle -> a clue scroll, if you aren't already on a trail.
    game.world.addGroundItem('clue_scroll_easy', 1, obj.x, obj.y);
    game.msg('A message in a bottle! A clue scroll washes up beside you.', 'level');
  } else {
    const c = randInt(60, 200); game.inventory.add('coins', c);
    game.msg(`A message in a bottle — empty, but ${c} coins were tucked inside.`);
  }
  return true;
}

// Making XP (the owner's ask): Smithing, Cooking, Crafting and Fletching pay
// a multiple of their recipes' listed XP for every make, so that making what
// an hour of gathering brings in pays about what that hour of gathering did
// (gathering earns many times its listed XP from whole trees, seams and
// schools, and more of it the higher you go, so the multiple climbs with your
// level). Each skill lists [your level, multiple] pairs: between two listed
// levels it eases from one to the next (on a log scale of level, as the gaps
// are), and past the last it holds. Worked out with
// `node tools/balance/productionxp.mjs --fit`, which measures both sides.
// Only a make pays it: quest rewards, lamps and other one-off grants of these
// skills are as listed.
export const PRODUCTION_XP_MULT = {
  smithing: [[1, 8.6], [10, 12], [30, 4.7], [60, 12], [99, 13], [150, 21], [200, 36], [300, 46]],
  cooking: [[1, 2.2], [10, 2.3], [30, 1.6], [60, 2.6], [99, 1.7], [150, 1.4], [200, 1.9], [300, 1.4]],
  crafting: [[1, 13], [10, 8], [30, 8.1], [60, 5.9], [99, 6.1], [150, 3.3], [200, 2.5], [300, 2.6]],
  fletching: [[1, 16], [10, 14], [30, 7.7], [60, 7.3], [99, 7], [150, 4.7], [200, 4.8], [300, 4.9]],
  construction: [[1, 9], [10, 12], [30, 11], [60, 21], [99, 17], [150, 14], [200, 14], [300, 15]],
  // Tinkering (tinkering.js): cogs from bars, fitted the same way (like Smithing, the bars make an hour dear).
  tinkering: [[1, 6.7], [10, 9.4], [30, 4.4], [60, 12], [99, 12], [150, 20], [200, 28], [300, 37]],
  // Enchanting (enchanting.js): runes and glyphs from essence and Mining's crystals, fitted the same way.
  enchanting: [[1, 5.4], [10, 4.1], [30, 7.1], [60, 13], [99, 13], [150, 12], [200, 17], [300, 26]],
  // Island workshops use the ordinary XP of a batch's main materials.
  // At unlock, 1 clay is 67.2 XP vs 26 for the cups. Two mint/reed picks
  // earn 110 vs 32 for the tea or 24 for paper. At the last tier two
  // dawnfern picks earn 19,400 vs 5,100 and 4,600 respectively. A pick
  // yields both materials, so don't add them together or multiply by yield.
  pottery: [[1, 2.6], [25, 4.25], [55, 2.65], [62, 2.55], [95, 1.65]],
  tea_blending: [[1, 3.44], [18, 3.55], [25, 3.16], [55, 3.23], [70, 3.5], [95, 4], [150, 3.92], [275, 3.58], [400, 3.8]],
  papermaking: [[1, 4.58], [18, 4.7], [22, 4.6], [55, 3.4], [65, 3.3], [70, 4], [95, 4.53], [150, 4.54], [240, 4.36], [400, 4.22]],
  wau: [[1, 11], [10, 16], [30, 11], [60, 16], [99, 13], [150, 23], [200, 39], [300, 57], [500, 50]],
};
/** The making multiple for `skill` at level `lvl` (1 for any other skill). */
export function makeXpMult(skill, lvl) {
  const t = PRODUCTION_XP_MULT[skill];
  if (!t) return 1;
  if (lvl <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    const [l1, m1] = t[i];
    if (lvl > l1) continue;
    const [l0, m0] = t[i - 1];
    const f = Math.log(lvl / l0) / Math.log(l1 / l0);
    return m0 * (m1 / m0) ** f;
  }
  return t[t.length - 1][1];
}
/** The XP one make of a recipe listed at `xp` in `skill` pays you now, before
 *  the rates Skills.addXp adds. Every make, and every recipe's shown XP, goes
 *  through this, so what a menu or the skill guide shows is what lands. */
export const makeXp = (game, skill, xp, result) => xp * makeXpMult(skill, game?.skills?.level?.(skill) || 1) * recipeSpecialtyRate(game, skill, result);

export function resolveCook(game, action) {
  const cook = COOKING[action.rawId];
  if (!cook) return false;
  if (!game.inventory.has(action.rawId)) return false; // ran out
  if (game.skills.level('cooking') < cook.level) {
    game.msg(`You need a Cooking level of ${cook.level} to cook that.`); return false;
  }
  game.inventory.remove(action.rawId, 1);
  const lvl = game.skills.level('cooking');
  const onRange = action.obj?.def.type === 'range';
  const effLevel = lvl + (onRange ? 5 : 0);
  // Food never burns any more (life skills never fail); the old burn levels in
  // COOKABLE (burnStop) are kept only as data.
  const burnChance = 0;
  // A batch (makeBatch, autoprocess.js) passes a tally: each roll is counted
  // there and told in one summary line, rather than a line and a sparkle each.
  const t = action.tally;
  if (burnChance > 0 && Math.random() < burnChance) {
    game.inventory.add('burnt_fish', 1);
    if (t) t.burnt++;
    else game.msg(`Oops! You accidentally burn the ${getItem(action.rawId).name.replace(/^Raw /, '').toLowerCase()}.`);
  } else {
    game.inventory.add(cook.result, 1);
    if (!t && action.obj) game.bus.emit('mealready', { id: cook.result, station: action.obj });
    // Perfectly cooked: an occasional flawless dish grants bonus XP.
    if (Math.random() < 0.08) {
      game.skills.addXp('cooking', makeXp(game, 'cooking', Math.round(cook.xp * 1.5), cook.result));
      if (t) t.bonus++;
      else {
        game.spawnSparkle(game.player, '#ffd24a', 6);
        game.msg(`Perfectly cooked! A flawless ${getItem(cook.result).name.toLowerCase()}.`, 'level');
      }
    } else {
      game.skills.addXp('cooking', makeXp(game, 'cooking', cook.xp, cook.result));
      if (!t) game.msg(`You cook the ${getItem(cook.result).name.toLowerCase()}.`);
    }
  }
  return game.inventory.has(action.rawId);
}

// A hot crucible's extra bar and flawless work's extra piece: the same chance
// at a Smithing level, certain from level 970. Kept out here, not made in the
// resolvers, as a batch runs them thousands of times in one tick.
const smithExtraChance = (lvl) => 0.03 + lvl * 0.001;

export function resolveSmelt(game, action) {
  const r = action.recipe;
  for (const inp of r.inputs) {
    if (!game.inventory.has(inp.id, inp.qty)) { game.msg('You have run out of materials.'); return false; }
  }
  if (game.skills.level('smithing') < r.level) {
    game.msg(`You need a Smithing level of ${r.level} to smelt this.`); return false;
  }
  for (const inp of r.inputs) game.inventory.remove(inp.id, inp.qty);
  // Smelting is instant: the furnace runs the whole batch at once (see
  // smeltBatch), so each bar's outcome is tallied and told in one line.
  const tally = action.tally || (action.tally = { made: 0, extra: 0, failed: 0 });
  // Ore is never too impure any more (life skills never fail): recipes' old
  // successChance is ignored, so every lot of ore makes a bar.
  {
    game.inventory.add(r.result, 1);
    game.skills.addXp('smithing', makeXp(game, 'smithing', r.xp));
    tally.made++;
    const lvl = game.skills.level('smithing');
    // A hot crucible occasionally yields an extra bar, and once that is
    // certain (level 970) now and then a second extra (EXTRA_AT_TOP).
    if (Math.random() < smithExtraChance(lvl) && game.inventory.canAdd(r.result, 1) > 0) {
      game.inventory.add(r.result, 1);
      tally.extra++;
      const more = extraChance(smithExtraChance, lvl);   // 0 until it is certain (level 970)
      if (more > 0 && Math.random() < more && game.inventory.canAdd(r.result, 1) > 0) {
        game.inventory.add(r.result, 1);
        tally.extra++;
      }
    }
  }
  return r.inputs.every((inp) => game.inventory.has(inp.id, inp.qty));
}

/** Smelt every bar the materials in your pack allow, all at once, and say
 *  what came out. Returns false (the furnace is done). */
export function smeltBatch(game, action, sound = true) {
  action.tally = null;
  const cap = makeCap(action);   // the amount chosen at the furnace, or all of it
  // A pet roll for every bar, and the bag and XP told once for the lot (autoprocess.js).
  batched(game, () => { for (let n = 0; n < cap && resolveSmelt(game, action); n++) { /* keep smelting */ } });
  const t = action.tally;
  if (!t || (!t.made && !t.failed)) return false;
  const name = getItem(action.recipe.result).name.toLowerCase();
  const bars = t.made + t.extra;
  if (sound && bars > 0) game.bus.emit('sfx', 'make:smelting');
  game.msg(`You smelt ${bars} ${name}${bars === 1 ? '' : 's'}`
    + (t.extra ? ` (${t.extra} extra from a hot crucible)` : '')
    + (t.failed ? `; ${t.failed} lot${t.failed === 1 ? '' : 's'} of ore ${t.failed === 1 ? 'was' : 'were'} too impure` : '') + '.');
  game.bus.emit('skillpose', { action: { type: 'smelt', recipe: action.recipe, obj: action.obj }, target: action.obj });
  return false;
}

// Combination dishes (pies, stews) assembled at a fire/range. Never burn.
export function resolveDish(game, action) {
  const r = action.recipe;
  if (game.skills.level('cooking') < r.level) {
    game.msg(`You need a Cooking level of ${r.level} to make this.`); return false;
  }
  for (const inp of r.inputs) {
    if (!game.inventory.has(inp.id, inp.qty)) { game.msg('You have run out of ingredients.'); return false; }
  }
  if (game.inventory.canAdd(r.result, 1) <= 0) { game.msg('Your inventory is too full.'); return false; }
  for (const inp of r.inputs) game.inventory.remove(inp.id, inp.qty);
  game.inventory.add(r.result, 1);
  game.skills.addXp('cooking', makeXp(game, 'cooking', r.xp, r.result));
  if (action.tally) return r.inputs.every((inp) => game.inventory.has(inp.id, inp.qty));   // a batch says it once (makeBatch)
  if (action.obj) game.bus.emit('mealready', { id: r.result, station: action.obj });
  game.msg(`You prepare ${aOrAn(getItem(r.result).name.toLowerCase())}.`);
  return r.inputs.every((inp) => game.inventory.has(inp.id, inp.qty));
}

/** Each finished piece has its own quality. Stackable supplies and tools are
 *  still added together, and a batch summarises the qualifying pieces once. */
function addMadeEquipment(game, action, id, qty, level) {
  const item = getItem(id);
  if (!canCraftQuality(item)) return game.inventory.add(id, qty);
  for (let i = 0; i < qty; i++) {
    const q = rollCraftQuality(level, action.recipe.level);
    if (!game.inventory.add(id, 1, q) || !q) continue;
    if (action.tally) {
      const counts = action.tally.qualities ||= {};
      counts[q] = (counts[q] || 0) + 1;
    } else game._announceQuality(id, q);
  }
}

export function resolveCraft(game, action) {
  const r = action.recipe;
  if (r.tool && !game.hasTool(r.tool)) { game.msg(`You need ${aOrAn(getItem(r.tool).name.toLowerCase())} to craft this.`); return false; }
  const lvl = game.skills.level('crafting');
  if (lvl < r.level) {
    game.msg(`You need a Crafting level of ${r.level} to make this.`); return false;
  }
  for (const inp of r.inputs) {
    if (!game.inventory.has(inp.id, inp.qty)) { game.msg('You have run out of materials.'); return false; }
  }
  const n = r.qty || 1;   // refine scrolls and wards come several to a craft
  if (game.inventory.canAdd(r.result, n) <= 0) { game.msg('Your inventory is too full.'); return false; }
  for (const inp of r.inputs) game.inventory.remove(inp.id, inp.qty);
  addMadeEquipment(game, action, r.result, n, lvl);
  game.skills.addXp('crafting', makeXp(game, 'crafting', r.xp, r.result));
  if (action.tally) return r.inputs.every((inp) => game.inventory.has(inp.id, inp.qty));   // a batch says it once (makeBatch)
  game.spawnSparkle(game.player, '#caa15a', 6);
  game.msg(n > 1 ? `You craft ${n} ${getItem(r.result).name.toLowerCase()}s.` : `You craft ${aOrAn(getItem(r.result).name.toLowerCase())}.`);
  return r.inputs.every((inp) => game.inventory.has(inp.id, inp.qty));
}

export function resolveSmith(game, action) {
  const r = action.recipe;
  if (!game.hasTool('hammer')) { game.msg('You need a hammer to work the metal.'); return false; }
  if (!game.inventory.has(r.bar, r.barCount)) { game.msg(`You need ${r.barCount} ${getItem(r.bar).name.toLowerCase()}s.`); return false; }
  const makerLevel = game.skills.level('smithing');
  if (makerLevel < r.level) {
    game.msg(`You need a Smithing level of ${r.level} to make this.`); return false;
  }
  game.inventory.remove(r.bar, r.barCount);
  addMadeEquipment(game, action, r.result, r.qty || 1, makerLevel);   // upgrade stones come several to a bar
  game.skills.addXp('smithing', makeXp(game, 'smithing', r.xp, r.result));
  const t = action.tally;   // a batch (makeBatch) counts the extras and says it once
  if (!t) game.bus.emit('sfx', 'make:smithing');
  const lvl = game.skills.level('smithing');
  const itemName = getItem(r.result).name.toLowerCase();
  // Flawless work: a chance to forge an extra piece for free, and once that is
  // certain (level 970) now and then a second one (EXTRA_AT_TOP).
  if (Math.random() < smithExtraChance(lvl) && game.inventory.canAdd(r.result, 1) > 0) {
    addMadeEquipment(game, action, r.result, 1, makerLevel);
    const more = extraChance(smithExtraChance, lvl);   // 0 until it is certain (level 970)
    const two = more > 0 && Math.random() < more && game.inventory.canAdd(r.result, 1) > 0;
    if (two) addMadeEquipment(game, action, r.result, 1, makerLevel);
    if (t) t.bonus += two ? 2 : 1;
    else {
      game.spawnSparkle(game.player, '#ffd24a', 6);
      game.msg(two ? `Flawless work — you forge two extra ${itemName.endsWith('s') ? itemName : `${itemName}s`}!` : `Flawless work — you forge an extra ${itemName}!`);
    }
  } else if (!t) {
    game.msg(r.qty > 1 ? `You hammer the metal into ${r.qty} ${itemName.endsWith('s') ? itemName : `${itemName}s`}.` : `You hammer the metal into ${aOrAn(itemName)}.`);   // "20 bronze rounds", not "roundss"
  }
  return game.inventory.has(r.bar, r.barCount);
}

// Firemaking can't simply go faster (each fire needs its own tile, and you step
// to the next one), so it gets the 25% the other life skills gained in speed
// (GATHER_SPEED in game.js) as XP per log instead.
export const FIRE_XP = 1.25;

export function resolveFiremake(game, action) {
  // Wait until the player is standing on the target tile. If the walk there was
  // cut short, light where they stopped instead of waiting for ever.
  const p = game.player;
  if (p.isMoving) return true;
  if (p.x !== action.tile.x || p.y !== action.tile.y) {
    const there = game.world.objectAt(p.x, p.y);
    if (game.world.isBlocked(p.x, p.y) || (there && there.def.type !== 'fire')) { game.msg("You can't light a fire here."); return false; }
    action.tile = { x: p.x, y: p.y };
  }

  if (!game.hasTool('tinderbox')) { game.msg('You need a tinderbox to light a fire.'); return false; }
  if (!game.inventory.has(action.logId)) return false;
  const logDef = getItem(action.logId);
  if (game.skills.level('firemaking') < (logDef.firemaking || 1)) {
    game.msg(`You need a Firemaking level of ${logDef.firemaking} to burn these logs.`); return false;
  }
  const here = game.world.objectAt(p.x, p.y);
  if (here && here.def.type !== 'fire') {
    game.msg('You can\'t light a fire here.'); return false;
  }
  // Every log of this kind (or every log you can burn, for "burn everything")
  // goes on one fire at once, or onto the fire already here: a bigger, longer
  // bonfire that warms whoever stands near it (bonfire.js).
  const burned = burnAll(game, action.all ? (game.burnableLogs?.() || [action.logId]) : [action.logId], action.count || Infinity);
  if (burned) game.bus.emit('skillpose', { action, target: action.tile });
  return false;
}

// ---------------- Hunter ----------------
export function resolveHunt(game, action) {
  const { obj } = action;
  const def = obj.def;
  if (obj.depleted || game.world.objectAt(obj.x, obj.y) !== obj) return false;
  if (game.skills.level('hunter') < def.level) { game.msg(`You need a Hunter level of ${def.level} to use this.`); return false; }
  if (!game.hasTool('snare') && toolTooHighMsg(game, 'snare')) { game.msg(toolTooHighMsg(game, 'snare')); return false; }
  if (!game.hasTool('snare')) {
    // Said over your head too: a chat line alone was easy to miss, so the trap looked broken.
    game.msg('You need a hunting snare to work traps: buy one at the Kampong General Store, or ask the Kampong Guide for starter tools.');
    game.addHitsplat?.(game.player, 0, { text: 'Need a hunting snare' });
    return false;
  }
  if (def.gives.some((g) => game.inventory.canAdd(g.id, g.max || 1) <= 0)) { game.msg('Your inventory is too full.'); return false; }
  const lvl = game.skills.level('hunter');
  // The trap always springs (life skills never fail), and its main catch is certain;
  // anything after the first is a bonus with its own chance.
  const got = [];
  const tb = toolBonus(game, 'snare');   // a better snare: more bonus catches (tooltiers.js)
  for (const [gi, g] of def.gives.entries()) {
    if (gi > 0 && Math.random() >= Math.min(1, (g.chance ?? 1) * (1 + tb.find))) continue;
    const n = g.max ? randInt(g.min, g.max) : 1;
    game.inventory.add(g.id, n);
    awardFieldFind(game, g.id, gi > 0 ? 1 : undefined);
    got.push(n > 1 ? `${n} ${getItem(g.id).name.toLowerCase()}s` : getItem(g.id).name.toLowerCase());
  }
  // Hunter bait, Stewardship and the mosquito-net cape (culling.js): more XP, and
  // bait now and then lands a second main catch.
  const hx = huntExtras(game), main = def.gives[0];
  if ((hx.double || (tb.yield > 0 && Math.random() < tb.yield)) && game.inventory.canAdd(main.id, 1) > 0) { game.inventory.add(main.id, 1); got.push(`a second ${getItem(main.id).name.toLowerCase()}`); }
  // The Night Safari's tiger trail pays more after dark (a bonus, never a lock), as the moonlit kapok does.
  const xpEach = (def.night && game.isNight() ? def.xp * NIGHT_TREE_BONUS : def.xp) * hx.xpMult;
  game.skills.addXp('hunter', xpEach);
  const c = objCenter(obj); game.spawnPoof(c.x, c.y, def.color || '#caa15a');
  game.world.shake(obj, 280); game.bus.emit('sfx', 'gather:hunter');
  game.msg(`The trap springs! You catch ${got.join(' and ')}.`);
  huntJackpot(game, obj, { xpEach });   // now and then the whole flock at once (jackpot.js)
  if (Math.random() < def.depleteChance) {
    obj.depleted = true;
    obj.respawnTimer = def.respawn;
    game.msg('The trap needs resetting. Try another, or wait a moment.');
    return false;
  }
  return true;
}

// ---------------- Fletching, Herblore and Construction ----------------
// A recipe worked at a station: `action.recipe` is { result, qty, inputs: [[id, n]...], level, xp, tool? }.
export function resolveRecipe(game, action) {
  const { recipe: r, skill } = action;
  const sname = SKILL_BY_ID[skill]?.name || skill;
  if (r.tool && !game.hasTool(r.tool)) { game.msg(`You need ${aOrAn(getItem({ knife: 'knife', brush: 'soft_brush' }[r.tool] || r.tool).name.toLowerCase())} for this.`); return false; }
  if (game.skills.level(skill) < r.level) { game.msg(`You need ${aOrAn(sname)} level of ${r.level} to make this.`); return false; }
  if (!r.inputs.every(([id, n]) => game.inventory.has(id, n))) { game.msg('You have run out of materials.'); return false; }
  if (game.inventory.canAdd(r.result, r.qty || 1) <= 0) { game.msg('Your inventory is too full.'); return false; }
  for (const [id, n] of r.inputs) game.inventory.remove(id, n);
  addMadeEquipment(game, action, r.result, r.qty || 1, r.level);
  game.skills.addXp(skill, makeXp(game, skill, r.xp, r.result));
  if (action.tally) return r.inputs.every(([id, n]) => game.inventory.has(id, n));   // a batch says it once (makeBatch)
  if (skill === 'hawkering' && action.obj) game.bus.emit('mealready', { id: r.result, station: action.obj });
  game.spawnSparkle(game.player, skill === 'herblore' ? '#7ad08a' : '#caa15a', 6);
  const name = getItem(r.result).name.toLowerCase();
  game.msg(skill === 'herblore' ? `You brew ${aOrAn(name)}.` : skill === 'hawkering' ? `You cook ${(r.qty || 1) > 1 ? `${r.qty} ${name}` : name} at your stall.` : skill === 'construction' ? `You make ${aOrAn(name)}.` : skill === 'archaeology' ? `You clean and restore ${aOrAn(name)}.`
    : skill === 'tinkering' ? `You make ${(r.qty || 1) > 1 ? `${r.qty} ${name}` : aOrAn(name)}.`
    : skill === 'enchanting' ? `You enchant ${(r.qty || 1) > 1 ? `${r.qty} ${name}s` : aOrAn(name)}.`
    : skill !== 'fletching' ? `You make ${aOrAn(name)}.`
    : `You fletch ${(r.qty || 1) > 1 ? `${r.qty} ${name}s` : `${aOrAn(name)}`}.`);
  return r.inputs.every(([id, n]) => game.inventory.has(id, n));
}
