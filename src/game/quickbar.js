// The quick bar: a few one-tap favourites beside the HUD (bank, next quest
// step, auto battle, eat...), chosen by the player. Every action here only
// calls what the game already does from its own buttons (the journal's Go, the
// skill guide's Go, the auto switches, the F key's quick use), so nothing about
// how those work is repeated. src/ui/quickbar.js draws the bar and its edit
// window; this file has no DOM, so the tests can drive it headlessly.
//
// Saved as `game.quickbar`: an array of QB_SLOTS action keys (null for an
// empty slot). Older saves have none and get QB_DEFAULT. `game.quickbarSeen`
// lists the later defaults (QB_LATER) a bar has already been given.
import { POTIONS, CROP_BY_SEED, cropFor } from '../data/trades.js';
import { ISLAND_BY_ID, ISLAND_LIFE } from '../data/islandlife.js';
import { ISLAND_TRADES, TRADE_WORKSHOPS } from '../data/islandTrades.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { SKILL_GUIDES } from './skillguide.js';
import { quickUse, quickUseChoice } from './quickuse.js';
import { nextQuest, bestSource, bestGatherPick, bestWorkable } from './whatnext.js';
import { MRT_FARE } from '../data/transport.js';
import { nearOfferingShrine } from './salvage.js';
import { nextJob } from './autoprocess.js';

export const QB_SLOTS = 6;
export const QB_DEFAULT = ['bank', 'quest', 'battle', 'eat', 'home', 'win:bossfinder'];
// Defaults added after players had saved bars of their own. Each goes once into
// a saved bar's first empty slot (a full bar is left as the player made it),
// and is then remembered in game.quickbarSeen, so taking it off sticks.
// The Boss Finder joined when the owner still couldn't find the bosses: it had
// only been reachable through the Codex, the search or by editing the bar.
export const QB_LATER = ['home', 'win:bossfinder'];

const skillName = (s) => SKILL_BY_ID[s]?.name || s;
// Skills whose spots the bar can walk you to: the gathering ones (their best
// source you can work, as the skill guide and "What next?" pick it) and the
// making ones with a workstation (the guide's "where").
export const GO_SKILLS = [...new Set(['woodcutting', 'mining', 'fishing', 'hunter', 'diving', 'archaeology', 'thieving', 'agility',
  ...Object.keys(SKILL_GUIDES).filter((s) => SKILL_GUIDES[s].where?.length)])];   // (Archaeology has both: its sites and its bench)

/** The buff potion worth drinking now: one you carry whose kind (attack,
 *  strength...) isn't already running, strongest first; or, failing that, a
 *  healing potion when you're hurt. { index, id } or null. */
export function bestPotion(game) {
  const active = new Set(Object.keys(game.potions || {}).map((id) => POTIONS[id]?.group).filter(Boolean));
  let best = null;
  game.inventory.slots.forEach((s, i) => {
    const pot = s && POTIONS[s.id];
    if (!pot?.group || !pot.ms || active.has(pot.group)) return;   // skill brews (no ms) are left for gathering
    if (!best || pot.level > POTIONS[best.id].level) best = { index: i, id: s.id };
  });
  if (best) return best;
  const heal = quickUseChoice(game);
  return heal?.drink && game.player.hp < game.maxHp() ? { index: heal.index, id: heal.id } : null;
}

/** Drink bestPotion(). Returns the potion's id, or null. */
export function drinkBestPotion(game) {
  const p = bestPotion(game);
  if (!p) { game.msg('You have no potion worth drinking right now.', 'system'); return null; }
  game.drinkPotion(p.index);
  return p.id;
}

/** "Go" to a skill's spot, like the skill guide's own Go. */
export function goSkill(game, skill) {
  const where = SKILL_GUIDES[skill]?.where;
  if (skill === 'beekeeping') return startBees(game);   // the hive that needs you, not just the nearest
  if (skill === 'kampong_keeping') return startKeeping(game);   // the pen that needs you, not just the nearest
  if (where?.length && !GATHERING.has(skill)) return game.goToNearest(where);   // (Archaeology's bench is for later: Go digs)
  const src = bestSource(game, skill);
  if (!src) { game.msg(`There's nothing for ${skillName(skill)} I can take you to right now.`, 'system'); return false; }
  return game.goToObject(src.obj);
}

// Life skill shortcuts (the owner's ask): the Life skills button on the quick
// bar opens a grid of every life skill, and one tap goes and starts it: the
// best tree, rock, fishing spot or trail you can work (with auto gather on and
// kept to the best you can gather, moving up as you level), the nearest station making everything you
// can there (best first), a fire from your logs, the farm patch that needs
// you, the Slayer master for a task. Thieving and Agility walk to their best
// spot, like their Go.
export const LIFE_SHORTCUTS = ['woodcutting', 'mining', 'fishing', 'hunter', 'diving', 'archaeology', 'farming', 'beekeeping', 'kampong_keeping', 'orchids', 'cooking', 'smithing',
  'crafting', 'fletching', 'herblore', 'construction', 'enchanting', 'tinkering', 'firemaking', 'hawkering', 'wau', 'songbirds', 'thieving', 'agility', 'slayer',
  ...[...ISLAND_LIFE, ...ISLAND_TRADES].map((s) => s.id)];
const GATHERING = new Set(['woodcutting', 'mining', 'fishing', 'hunter', 'diving', 'archaeology', 'foraging']);
// Each making skill's "Do all" (autoprocess.js nextJob) and where it is done,
// first choice first: ore goes to the furnace before bars go to the anvil.
const MAKING = {
  ...Object.fromEntries(Object.entries(TRADE_WORKSHOPS).map(([skill, { objId }]) => [skill, [[skill, [objId]]]])),
  cooking: [['cook', ['range', 'fire']]],
  smithing: [['smelt', ['furnace']], ['smith', ['anvil']]],
  crafting: [['craft', ['crafting_table']]],
  fletching: [['fletching', ['fletching_bench']]],
  herblore: [['herblore', ['apothecary_table']]],
  wau: [['wau', ['wau_bench']]],
  // Furniture first (planks you carry are its input), then planks from logs, then bricks.
  construction: [['build', ['workbench', 'home_workbench']], ['saw', ['sawmill', 'home_workbench']], ['kiln', ['kiln']]],
  // Bars into cogs (gadgets and kits are made by choice, at the bench).
  tinkering: [['tinkering', ['tinker_bench']]],
  // Essence into runes (glyphs and charms are made by choice, at the table).
  enchanting: [['enchanting', ['enchanting_table']]],
};
const NOTHING_TO_MAKE = {
  pottery: 'Bring clay from a mine to the pottery wheel. The recipes show which clay you need.',
  tea_blending: 'Bring herbs and a pottery vessel to the tea counter. The recipes show what each blend needs.',
  papermaking: 'Gather reeds from the mint patches for your first paper at the press.',
  cooking: 'You have nothing you can cook: catch some fish or buy something raw first.',
  smithing: 'You have nothing to smelt or smith: mine some ore first (and carry a hammer for the anvil).',
  crafting: 'You have nothing you can craft yet: gather its materials (gems, bars, hides or clay) first.',
  fletching: 'You have nothing you can fletch: chop some logs first (and carry a knife).',
  herblore: 'You have nothing you can brew: farm or forage some herbs first.',
  wau: 'You have nothing to make a kite from: bring logs and feathers (and a knife) to a kite-maker\'s bench.',
  construction: 'You have nothing to build with: bring logs to the sawmill, clay to the kiln, or planks and nails (and a hammer) to a workbench.',
  tinkering: 'You have no bars to hammer into cogs: smelt some at a furnace (Smithing) first.',
  enchanting: 'You have no rune essence to enchant: mine some from the essence crystals beside an enchanting circle (Kampong Glam) first.',
};

/** The making job a shortcut would start, and where: { kind, where } or null. */
function makingJob(game, skill) {
  for (const [kind, where] of MAKING[skill] || []) if (nextJob(game, kind)) return { kind, where };
  return null;
}

/** The farm patch that needs you: a crop ready to pick first, then an empty
 *  patch when you carry a seed you can plant; the nearest of them. */
function patchToTend(game) {
  const lvl = game.skills.level('farming'), p = game.playerTile();
  const seeds = game.inventory.slots.some((sl) => sl && CROP_BY_SEED[sl.id] && cropFor(CROP_BY_SEED[sl.id][0]).level <= lvl);
  let best = null, rank = 2, bd = Infinity;
  for (const o of game.world.objects) {
    if (o.def?.type !== 'farm') continue;
    const r = o.crop ? (o.growLeft > 0 ? 2 : 0) : seeds ? 1 : 2;
    const d = (o.x - p.x) ** 2 + (o.y - p.y) ** 2;
    if (r < rank || (r === rank && r < 2 && d < bd)) { best = o; rank = r; bd = d; }
  }
  return best ? { obj: best, ready: rank === 0 } : { seeds };
}

/** Beekeeping's shortcut and Go: to the hive that needs you (beekeeping.js
 *  hiveToTend), with auto gather on so you carry on round the apiary; or why not. */
function startBees(game) {
  const o = game.bees?.hiveToTend();
  if (!o) {
    const busy = game.bees?.hives.some((h) => h.frame);
    game.msg(!game.inventory.has('hive_frame') && !busy ? 'You have no hive frames: Farmer Lim (in Kampong Glam and Kranji) sells them, and a workbench builds them from planks and beeswax.'
      : !game.hasTool('smoker') && busy ? 'Your hives are filling. Bring a bee smoker to harvest them: Farmer Lim (in Kampong Glam and Kranji) sells them.'
        : 'Your hives are all busy filling: come back when one is full.', 'system');
    return false;
  }
  if (!game.autoGather) game.toggleAutoGather(true);
  return game.goToObject(o);
}

/** Kampong Keeping's shortcut and Go: to the pen that needs you
 *  (kampongkeeping.js penToTend), with auto gather on so you carry on round the
 *  farm; or why not. */
function startKeeping(game) {
  const o = game.keeping?.penToTend();
  if (!o) {
    const busy = game.keeping?.pens.some((p) => p.fed);
    game.msg(!game.inventory.has('kampong_feed') && !busy ? 'You have no kampong feed: Farmer Lim (in Kampong Glam and Kranji) sells it.'
      : 'Your animals are all content for now: come back when one has something for you.', 'system');
    return false;
  }
  if (!game.autoGather) game.toggleAutoGather(true);
  return game.goToObject(o);
}

/** A shortcut's one-line note for the grid: what a tap would do now. */
export function lifeShortcutHint(game, skill) {
  if (ISLAND_BY_ID[skill]) return ISLAND_BY_ID[skill].desc;
  if (GATHERING.has(skill)) {
    const pick = bestGatherPick(game, skill);
    // (Sources your level allows, all of them past monsters' reach from here, aren't "nothing".)
    return pick ? `${pick.src.name} (lvl ${pick.src.level})` : bestWorkable(game, skill) ? 'None safe to reach from here' : 'Nothing at your level yet';
  }
  if (skill === 'thieving' || skill === 'agility') {
    const src = bestSource(game, skill);
    return src ? `${src.src.name} (lvl ${src.src.level})` : 'Nothing at your level yet';
  }
  if (skill === 'wau' && game.wau?.kites().length) return 'Fly your kites, auto fly on';
  if (MAKING[skill]) return makingJob(game, skill) ? 'Make everything you can' : 'Nothing to make yet';
  if (skill === 'firemaking') return game.burnableLogs?.().length ? 'Light a fire from your logs' : 'No logs to burn';
  if (skill === 'farming') { const t = patchToTend(game); return t.obj ? (t.ready ? 'A crop is ready to pick' : 'Plant your seeds') : 'Nothing to plant or pick'; }
  if (skill === 'beekeeping') { const o = game.bees?.hiveToTend(); return o ? (game.bees.state(o) === 'full' ? 'A hive is full of honey' : 'Stock a hive with a frame') : 'No hive needs you yet'; }
  if (skill === 'kampong_keeping') { const o = game.keeping?.penToTend(); return o ? (game.keeping.state(o) === 'ready' ? 'Animals have something for you' : 'Feed a hungry pen') : 'No pen needs you yet'; }
  if (skill === 'slayer') return 'Get a task from Rajan';
  if (skill === 'songbirds') return game.songbirds?.hint() || '';
  if (skill === 'hawkering') return !game.hawker?.rented ? 'Rent your stall at Marina Bay' : game.hawker.menu().length ? 'Open your stall, auto-serve on' : 'Nothing to sell yet';
  if (skill === 'orchids') return game.orchids?.hint() || '';
  return '';
}

/** Go and start a life skill (a tap in the Life skills grid). Returns true when
 *  something started: a walk, a fire, a batch made on the spot. */
export function startLifeSkill(game, skill, ui = game.ui) {
  if (ISLAND_BY_ID[skill]) { ui?.openSkillGuide(skill); return !!ui; }
  if (!game.player.alive) return false;
  // Skilling, not fighting: auto battle would only pull you away again. So would
  // auto quest, off to its next step (it rode you straight back from the MRT ride
  // a shortcut had just taken).
  if (game.autoBattle) game.toggleAutoBattle(false);
  if (game.autoQuest) game.toggleAutoQuest(false, `you went to train ${skillName(skill)}.`);
  if (GATHERING.has(skill)) {
    // The best source you can get to without crossing a region too strong for
    // you or coming within reach of a monster that would set on you, riding the
    // MRT where that helps or is the only safe way (whatnext.js).
    const pick = bestGatherPick(game, skill);
    if (!pick && bestWorkable(game, skill)) {
      // There's plenty at your level, but monsters about you (or on every way from
      // here) bar the way: say what would help, not that there's nothing. (The MRT
      // takes no one out of the Wilderness, fare or not.)
      const fare = game.inventory.count('coins') < MRT_FARE && !game.inWilderness?.() ? `, or carry ${MRT_FARE} coins for the MRT` : '';
      game.msg(`There's no safe way from here to anywhere you can train ${skillName(skill)}: move away from the monsters about you${fare}.`, 'system');
      return false;
    }
    if (!pick) { game.msg(`There's nothing for ${skillName(skill)} I can take you to right now.`, 'system'); return false; }
    // Auto gather keeps you at it, always on the best the skill offers you (the
    // owner's ask): the highest-level source your level and tools allow, waiting
    // for its nodes to grow back rather than dropping to a lesser one, and moving
    // up when a level opens a better one close by (game.js autoGatherBest).
    if (!game.autoGather) game.toggleAutoGather(true);
    if (!game.goToObject(pick.obj, null, pick.trip)) return false;
    game.autoGatherBest = skill;
    if (game.player.action?.obj === pick.obj) game.player.action.best = true;   // the mode's own pick: one you choose yourself ends it...
    game._autoLife = { kind: 'gather', objId: pick.obj.objId };   // ...unless it's of this kind (game.js _tickContinuous)
    // Better ones your level allows stand where monsters that would set on you
    // roam, or past them: say so, or Mining 99 heading for a clay rock looks broken.
    const top = bestWorkable(game, skill);
    if (top && top.level > pick.src.level) game.msg(`That's the best you can get to safely: ${top.name} (${skillName(skill)} ${top.level}) lies among or past monsters that would set on you.`, 'system');
    return true;
  }
  if (skill === 'hawkering') {
    // To your stall at Marina Bay: open up there with auto-serve on (or, not
    // rented yet, its window, to rent it).
    const h = game.hawker;
    if (!h?.obj) return false;
    if (h.rented && !h.menu().length) { game.msg('You have nothing to sell: cook some dishes first (your stall\'s Menu says what customers order).', 'system'); return false; }
    if (h.rented && !game.autoGather) game.toggleAutoGather(true);
    return game.goToObject(h.obj);
  }
  if (skill === 'orchids') return !!game.orchids?.goTend();   // the pot that needs you, auto gather on (orchids.js)
  if (skill === 'wau' && game.wau?.kites().length) return !!game.wau.goFly();   // kites in hand: off to the best field you can fly at (wau.js)
  if (skill === 'songbirds') return !!game.songbirds?.goTrain();   // to a cage hook with your best bird, auto train on (songbirds.js)
  if (MAKING[skill]) {
    const job = makingJob(game, skill);
    if (!job) { game.msg(NOTHING_TO_MAKE[skill], 'system'); return false; }
    return game.goToNearest(job.where, (obj) => game.startAll(job.kind, obj));
  }
  if (skill === 'firemaking') {
    // How many logs go on the fire is yours to choose (or all of them).
    if (ui?.askFireLogs && game.burnableLogs?.().length) { ui.askFireLogs(null); return true; }
    return !!game.startFiremaking();
  }
  if (skill === 'farming') {
    const t = patchToTend(game);
    if (!t.obj) {
      game.msg(t.seeds ? 'Every farm patch is busy growing: come back when a crop is ready.'
        : 'Nothing is ready to pick and you have no seeds to plant. The farmer at Kranji or in Kampong Glam sells them.', 'system');
      return false;
    }
    return game.goToObject(t.obj);
  }
  if (skill === 'beekeeping') return startBees(game);
  if (skill === 'kampong_keeping') return startKeeping(game);
  if (skill === 'slayer') {
    const npc = game.npcs.find((n) => n.npcId === 'slayer_master' && n.alive);
    if (!npc) { game.msg("I can't find the Slayer master anywhere.", 'system'); return false; }
    return game.goToNpc(npc);
  }
  return goSkill(game, skill);   // Thieving, Agility
}

/** The journal's Go on the next quest step (the same quest "What next?" picks). */
export function nextQuestStep(game) {
  const q = nextQuest(game);
  if (!q) { game.msg('No quest needs you right now.', 'system'); return false; }
  return game.questTravel(q.id);
}

// Windows a slot can open: [key, label, icon, open(ui)]. Panel views go
// through ui.showPanelView, so they light their tab like a tap on it would.
const view = (v) => (ui) => ui.showPanelView(v);
const WINDOWS = [
  ['bag', 'Bag', { tab: 'inventory' }, view('inventory')],
  ['gear', 'Gear', { tab: 'equipment' }, view('equipment')],
  ['skills', 'Skills', { tab: 'skills' }, view('skills')],
  ['combat', 'Combat', { tab: 'combat' }, view('combat')],
  ['prayer', 'Prayer & blessings', { tab: 'prayer' }, view('prayer')],
  ['journal', 'Quest journal', { tab: 'quests' }, view('quests')],
  ['awards', 'Awards', { tab: 'achievements' }, view('achievements')],
  ['settings', 'Settings', { tab: 'settings' }, view('settings')],
  ['keyboard', 'Keyboard shortcuts', { play: 'ui-report' }, (ui) => ui.openKeyboardGuide?.()],
  ['map', 'World map', { play: 'ui-places' }, (ui) => ui.openWorldMap()],
  ['codex', 'Monster Codex', { skill: 'slayer' }, (ui) => ui.openBestiary()],
  ['bossfinder', 'Boss Finder', { play: 'ui-target' }, (ui) => ui.openBossFinder?.()],   // every boss, where and how it suits you (src/ui/bossfinderui.js)
  ['compendium', 'Compendium', { play: 'ui-report' }, (ui) => ui.openCompendium?.()],   // (added by src/ui/quickbar.js)
  ['mastery', 'Gear Mastery', { play: 'ui-mastery' }, (ui) => ui.openMastery()],
  ['improve', 'Improve worn gear', { play: 'ui-mastery' }, (ui) => ui.openImproveGear?.()],   // every safe upgrade at once (src/ui/smartgearui.js)
  // The shrine window works only beside an Offering Shrine: away from one, walk there.
  ['shrine', 'Offering Shrine', { ui: 'blessing-slot' }, (ui, g) => (nearOfferingShrine(g) ? ui.openOfferingShrine() : g.goToNearest(['offering_shrine']))],
  ['life', 'Life skills', { tab: 'skills' }, (ui) => ui.openLifeSkills?.()],   // (added by src/ui/quickbar.js)
  ['purse', 'Coin purse', { item: 'coins' }, (ui) => ui.openCoinPurse?.()],   // what coins are for (added by src/ui/economyui.js)
];

/** Every action a slot can hold: key -> { label, group, icon, run(game, ui), on?(game) }.
 *  icon: { tab | play | ui | skill | item: id } (src/ui/quickbar.js draws it). */
export const QB_ACTIONS = (() => {
  const A = {
    bank: { label: 'Nearest bank', group: 'Travel', icon: { item: 'coins' }, run: (g) => g.goToNearest(['bank_booth']) },
    home: { label: 'Teleport home', group: 'Travel', icon: { ui: 'teleport-town' }, run: (g) => g.teleports?.start('town') },
    grave: { label: 'Teleport to grave', group: 'Travel', icon: { ui: 'teleport-grave' }, run: (g) => g.teleports?.start('grave') },
    quest: { label: 'Next quest step', group: 'Play', icon: { tab: 'quests' }, run: (g) => nextQuestStep(g) },
    battle: { label: 'Auto battle', group: 'Play', icon: { skill: 'attack' }, run: (g) => g.toggleAutoBattle(), on: (g) => !!g.autoBattle },
    gather: { label: 'Auto gather', group: 'Play', icon: { skill: 'woodcutting' }, run: (g) => g.toggleAutoGather(), on: (g) => !!g.autoGather },
    autoquest: { label: 'Auto quest', group: 'Play', icon: { tab: 'achievements' }, run: (g) => g.toggleAutoQuest(), on: (g) => !!g.autoQuest },
    eat: { label: 'Eat best food', group: 'Play', icon: { item: 'cooked_chicken' }, run: (g) => quickUse(g) },
    potion: { label: 'Drink best potion', group: 'Play', icon: { item: 'attack_potion' }, run: (g) => drinkBestPotion(g) },
    equip: { label: 'Equip best gear', group: 'Play', icon: { tab: 'equipment' },
      run: (g) => { const n = g.equipBest(); if (!n) g.msg('Nothing in your pack beats what you wear right now.', 'system'); return n; } },
  };
  for (const [key, label, icon, open] of WINDOWS) A[`win:${key}`] = { label, group: 'Windows', icon, run: (g, ui) => ui && open(ui, g) };
  for (const s of GO_SKILLS) A[`go:${s}`] = { label: `Go: ${skillName(s)}`, group: 'Skilling spots', icon: { skill: s }, run: (g) => goSkill(g, s) };
  for (const s of LIFE_SHORTCUTS) A[`life:${s}`] = { label: `Start: ${skillName(s)}`, group: 'Life skills', icon: { skill: s }, run: (g, ui) => startLifeSkill(g, s, ui) };
  return A;
})();

/** A saved bar, cleaned: always QB_SLOTS long, unknown actions dropped.
 *  Anything that isn't an array (an older save) gives the defaults. */
export function loadQuickbar(raw) {
  if (!Array.isArray(raw)) return QB_DEFAULT.slice();
  return Array.from({ length: QB_SLOTS }, (_, i) => (typeof raw[i] === 'string' && QB_ACTIONS[raw[i]] ? raw[i] : null));
}

/** The bar on this game: a loaded one is cleaned the first time it is asked
 *  for (save.js only copies the strings), and a new game gets the defaults. */
export function quickbarOf(game) {
  if (!game.quickbar || game._qbClean !== game.quickbar) {
    const saved = Array.isArray(game.quickbar), bar = loadQuickbar(game.quickbar);
    const seen = new Set(Array.isArray(game.quickbarSeen) ? game.quickbarSeen : []);
    for (const k of QB_LATER) {
      if (seen.has(k)) continue;
      const free = bar.indexOf(null);
      if (saved && !bar.includes(k) && free >= 0) bar[free] = k;
      seen.add(k);
    }
    game.quickbarSeen = [...seen];
    game._qbClean = game.quickbar = bar;
  }
  return game.quickbar;
}

/** Put an action (or null) in a slot. */
export function setQuickSlot(game, i, key) {
  const bar = quickbarOf(game);
  if (i < 0 || i >= QB_SLOTS) return;
  bar[i] = key && QB_ACTIONS[key] ? key : null;
  game.bus?.emit('quickbar');
}

/** Run an action by key (a slot's tap, its hotkey, or a command search result). */
export function runQuickAction(game, key, ui = game.ui) {
  const a = QB_ACTIONS[key];
  if (!a) return false;
  const r = a.run(game, ui);
  game.bus?.emit('quickbar');
  return r;
}
