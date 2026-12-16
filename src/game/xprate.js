// XP per minute: beside each tree, rock, fishing spot, trap, stall, pocket and
// lone obstacle, about how much XP steady play pays the player as they are
// now, with auto gather working it (src/ui/skillguideui.js shows it as a badge
// beside "+N xp each"; src/game/foryou.js picks training spots by it).
// Worked out from the game's own rules rather than by running the game, so it
// is cheap enough for every row of a long list. Its numbers come from where
// each rule lives (the chances in skilling.js, jackpot.js, fishingWaters.js,
// levelhaul.js, gathering.js, Game's thieving), so a change there moves the
// figure too.
//
//  - Most gathering rolls once a tick, plus an extra roll whenever GATHER_SPEED's
//    share and the tool's add up to one (game.js _tickContinuous, tools.js
//    toolSpeed), with the best tool of its kind you carry or wield (none: the
//    plain tool, 0%), and the skill unlocks' quick actions on top. Life skills
//    never fail, so every roll pays, as Skills.addXp adds it (XP_RATE and the
//    life-skill boost at your level).
//  - What a roll pays: its XP, a big catch or trophy fish, a gem, and now and
//    then the whole tree, seam or flock at once (jackpot.js: ten times
//    what is left in the tree or rock, or 10-140 catches), which is
//    most of an hour.
//    Each productive tick adds a chance of your level's bonus haul
//    (levelhaul.js) and of a lucky find, and a gathering streak adds up to 10%
//    to all of it (gathering.js).
//  - Fishing advances a cast over multiple ticks. Its normal rate uses the
//    selected tackle and assumes a steady supply. Temporary schools change
//    the species and double the pace only at one tile, so they are excluded.
//  - Trees, rocks and traps run dry. A visit lasts until the stock runs out (a
//    double uses one more up for no more XP, a whole tree or seam takes the
//    rest, an unlock may keep it standing) and the rolls left in the tick it
//    ran dry in are lost. Then auto gather walks to the nearest ready one of
//    the kind, or waits for one to grow back or reset: followed visit by visit
//    over the kind's densest ground (the most within GROUND_TILES).
//  - Stalls restock after each theft and a failed try stuns you; a pocket can
//    be picked once a tick; a lone obstacle is crossed every tick.
//  - No figure (null) where there's no honest one: an Agility course's lap is
//    mostly walking between its obstacles, which this can't know; seeded
//    crops grow on their own clock; and anything above your level.
//  - Left out, so they come on top: golden hours, rested XP,
//    daily contracts, world events, and the odd pearl or purse while
//    fishing. (So is running out of Focus, which cuts automatic play to 70%:
//    see playbalance.js. A full bar lasts hours, so the badge doesn't say.)
//
// Kept out of game.js; tests/xprate.test.mjs checks it against headless runs.
import { specialtyRate, stallRestockTicks } from './lifespecialties.js';
import { XP_RATE, TICK_MS, GATHER_SPEED, GATHER_RATE_MULT } from '../config.js';
import { resourceXpMult } from './skillset.js';
import { OBJECTS } from '../data/objects.js';
import { TACKLE, fishingCastRate, fishingPool, weightedFishXp } from '../data/fishingWaters.js';
import { fishingBite } from './fishingConditions.js';
import { ITEMS } from '../data/items.js';
import { pickpocketXp, stallChance, STALL_STUN_TICKS } from './game.js';
import { thievingXpMult } from './thieving.js';
import { bestTool, toolBonus, toolBonusSource } from './tools.js';
import { BAIT_XP, hunterXpMult } from './culling.js';
import { unlockFx } from './skillunlocks.js';
import { TREE_LOGS_MIN, TREE_LOGS_MAX, ROCK_ORES_MIN, ROCK_ORES_MAX, doubleChance, gemChance, extraChance, GEM_XP, trophyChance, bigCatchChance, fishCatchXp, usesFishingBait, NIGHT_TREE_BONUS } from './skilling.js';
import { NODE_JACKPOT, jackpotChance, jackpotBase, SEAM_MULT, HUNT_STOCK } from './jackpot.js';
import { LEVEL_HAUL, levelHaulPct } from './levelhaul.js';
import { GATHER_FUN, STREAK_GAP_TICKS, streakXpMult, luckyChance, LUCKY_XP_MULT, nodeXp } from './gathering.js';
import { TOOL_NAMES } from './skillguide.js';
import { diveBreath } from './diving.js';
import { SURFACE_TICKS, diveUptime } from '../data/diving.js';
import { classGatheringRate } from '../data/classes.js';

// Sailing, Photography, Textile Arts and Music are menus and taps, not ticks
// of auto gather: their hour is each activity at its paced length, worked out
// beside their pace (islandxp.js), and shown in their panels and For you.
export { islandMethods, bestIslandMethod } from './islandxp.js';

export const TICKS_PER_MINUTE = 60000 / TICK_MS;
export const TICKS_AN_HOUR = TICKS_PER_MINUTE * 60;

// Use the same unrounded pace for the Codex and hourly comparisons.
function rates(xpPerTick) {
  return { perMinute: xpPerTick * TICKS_PER_MINUTE, perHour: xpPerTick * TICKS_AN_HOUR };
}
// A failed theft costs the try and the stun after it (Game.stealFromStall).
const CAUGHT_TICKS = 1 + STALL_STUN_TICKS;
// Nodes of a kind this close together are one ground, worked in turn (the
// Hunter tests time a ground the same way).
const GROUND_TILES = 15;
const AUTO_REACH = 30;   // (how far auto gather looks for the next ready one)
const TINY = 1e-9, LONGEST = 100000;   // (a visit's chance of lasting on, and a bound on how far it's followed)
const KEEP_MOST = 0.9;   // (an unlock that kept a node standing for good would never end a visit: followed this far)
const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

/** The XP one log, ore, fish, catch, theft or crossing pays you now. A water
 *  shows the weighted average ordinary fish with the current day/night state. */
export function actionXp(game, s) {
  const amount = listedXp(game, s);
  return game?.skills?.xpAtLevel ? game.skills.xpAtLevel(s.skill, amount, s.skill === 'agility' ? 'course' : 'resource') : amount * rateOf(game, s.skill);
}
// huntExtras spends bait. A preview must only look in the bag.
const hasHunterBait = (game) => game?.inventory?.count?.('hunter_bait') > 0;
const nightActive = (game, skill, def) => def?.night &&
  (skill === 'woodcutting' || skill === 'diving' || skill === 'hunter') && game?.isNight?.();

/** ...the same before the XP rate and the life-skill boost. */
function listedXp(game, s) {
  const lvl = game?.skills?.level?.(s.skill) || 1;
  let xp = s.xp || 0;
  if (s.key === 'pickpocket') xp = pickpocketXp(lvl);
  if (s.skill === 'agility' && game?.agilityXpScale) xp *= game.agilityXpScale(lvl);   // Game.resolveAgility scales obstacles itself
  // These modifiers also apply to jackpots. Bonus hauls and lucky finds use
  // the node's unmodified XP. Fishing handles night per species below.
  if (nightActive(game, s.skill, OBJECTS[s.objIds?.[0]])) xp *= NIGHT_TREE_BONUS;
  if (s.skill === 'hunter') xp *= hunterXpMult(game) + (hasHunterBait(game) ? BAIT_XP : 0);
  if (s.skill === 'thieving') {
    xp *= thievingXpMult(lvl);
    if (s.npcId || s.key === 'pickpocket') xp *= specialtyRate(game, 'pickpocket');
  }
  if (s.skill === 'fishing' && s.objIds?.length) {
    const def = OBJECTS[s.objIds[0]];
    xp = weightedFishXp(fishingPool(game, def), (c) => fishCatchXp(game, def, c));
  }
  if (s.skill === 'archaeology' && s.objIds?.length) xp *= specialtyRate(game, 'excavate');
  return xp;
}
const rateOf = (game, skill) => game?.skills?.xpAtLevel
  ? game.skills.xpAtLevel(skill, 1, skill === 'agility' ? 'course' : 'resource')
  : XP_RATE * resourceXpMult(skill);

/** The tool a source is worked with: the best one of its kind you carry or
 *  wield, its extra share of a roll a tick and its tier's bonuses. */
function toolFor(game, tag) {
  const id = bestTool(game, tag);
  const tb = toolBonus(game, tag);
  const name = id ? `your ${ITEMS[id].name.toLowerCase()}` : `${TOOL_NAMES[tag] || tag} (you don't carry one)`;
  const source = tag === 'rod' && toolBonusSource(game, tag);
  const boost = source && source !== id ? ' boosted by your ' + ITEMS[source].name.toLowerCase() : '';
  return { id, speed: tb.speed, yield: tb.yield, find: tb.find, extra: (GATHER_SPEED - 1) + GATHER_SPEED * tb.speed / 100,
    text: `with ${name}${boost}${tb.speed ? ` (+${tb.speed}% speed)` : ''}` };
}

/** Odds on an eligible swing. Only the first bonus gem earns XP or a
 *  field find. A second gem can still give the item the player is after. */
export function miningOdds(game, def, pick = toolBonus(game, 'pickaxe')) {
  const level = game.skills.level('mining');
  const chance = (lv) => gemChance(lv, pick);
  const gem = def.gemRock ? 0 : Math.min(1, chance(level));
  const seam = NODE_JACKPOT.on ? jackpotChance(pick.find, level, def.level) : 0;
  return {
    gem, seam,
    dropChance(give) {
      if (give.gemFindShare) return gem * give.gemFindShare;
      if (!give.gemShare) return give.chance;
      const first = gem * give.gemShare;
      const second = gem === 1 ? extraChance(chance, level) * give.gemShare : 0;
      return first + (1 - first) * second;
    },
  };
}

/** Average ticks per visit given the chance S(n) of lasting past n actions.
 *  Tool and class speed carry fractions across nodes. A quick second swing
 *  happens within an action, so it affects S rather than that credit. */
function visitTicks(S, extra) {
  let ticks = 0;
  for (let k = 0; k < LONGEST; k++) {
    const count = k * (1 + extra), full = Math.floor(count), fraction = count - full;
    const p = (1 - fraction) * S(full) + fraction * S(full + 1);
    if (p < TINY) break;
    ticks += p;
  }
  return ticks;
}

const PACE = new Map();
/** How many paces are remembered (the tests check a second pass adds none). */
export const xpRatePaces = () => PACE.size;
function cached(key, fn) {
  if (PACE.has(key)) return PACE.get(key);
  if (PACE.size > 500) PACE.clear();   // levels and tools change now and then: keep it small
  const v = fn();
  PACE.set(key, v);
  return v;
}

/** A visit to a tree, rock, wild patch or garden bed, from fresh stock until it runs
 *  dry. Each swing takes one; a double (chance
 *  `dbl`, while more than one is left) one more for no more XP; then, with
 *  more than one still left, the whole tree or seam (chance `jp`, jackpot.js)
 *  takes the rest after this swing's, `mult` times over with XP for each,
 *  and uses it up. An unlock keeps it standing with a fresh lo..hi when it
 *  runs dry (chance `keep`). As in runSkillAction, only a surviving action
 *  can roll a second swing, and that swing cannot trigger keep again. */
function nodeVisit(lo, hi, dbl, jp, keep, quick, extra, mult = SEAM_MULT) {
  const fresh = 1 / (hi - lo + 1);
  let left = new Float64Array(hi + 1);
  for (let n = lo; n <= hi; n++) left[n] = fresh;
  const S = [1];
  let rolls = 0, whole = 0;
  function swing(stock, chance, refresh) {
    const next = new Float64Array(hi + 1);
    let dry = 0;
    for (let l = 1; l <= hi; l++) {
      const m = stock[l] * chance;
      if (!m) continue;
      rolls += m;
      if (l === 1) { dry += m; continue; }
      const one = m * (1 - dbl), two = m * dbl;   // no double: l left before the whole one; a double: l - 1
      whole += one * jp * mult * (l - 1); dry += one * jp; next[l - 1] += one * (1 - jp);
      if (l > 2) { whole += two * jp * mult * (l - 2); dry += two * jp; next[l - 2] += two * (1 - jp); } else dry += two;
    }
    if (refresh) for (let n = lo; n <= hi; n++) next[n] += dry * refresh * fresh;
    return next;
  }
  while (S[S.length - 1] >= TINY && S.length < LONGEST) {
    left = swing(left, 1, keep);
    if (quick) {
      const second = swing(left, quick, 0);
      for (let n = 1; n <= hi; n++) left[n] = (1 - quick) * left[n] + second[n];
    }
    let alive = 0;
    for (let l = 1; l <= hi; l++) alive += left[l];
    S.push(alive);
  }
  return { ticks: visitTicks((n) => S[n] || 0, extra), rolls, whole };
}

/** The densest ground of a kind of node: the most of them within GROUND_TILES
 *  of one, and that one (where a round starts). World events' nodes come and
 *  go, so they're left out. */
const GROUNDS = new WeakMap();
function groundOf(game, objId) {
  let m = GROUNDS.get(game);
  if (!m) { m = new Map(); GROUNDS.set(game, m); }
  if (!m.has(objId)) {
    const all = (game.world?.objects || []).filter((o) => o.objId === objId && !o.worldEvent).sort((a, b) => a.x - b.x);
    let best = all.slice(0, 1), start = all[0];
    for (let i = 0, lo = 0; i < all.length; i++) {   // (sorted by x: only a strip either side can be near)
      const o = all[i], near = [];
      while (all[lo].x < o.x - GROUND_TILES) lo++;
      for (let j = lo; j < all.length && all[j].x <= o.x + GROUND_TILES; j++) if (cheb(all[j], o) <= GROUND_TILES) near.push(all[j]);
      if (near.length > best.length) { best = near; start = o; }
    }
    // Auto gather walks on to any ready one within 30 tiles (Game._nextGatherNode)
    // rather than wait for the ground to grow back: the round also counts the
    // ones beyond the ground but within that reach (after the ground's own).
    const reach = best.concat(all.filter((o) => !best.includes(o) && cheb(o, start) <= AUTO_REACH));
    // (A kind only a world event places: worked as a lone one.)
    m.set(objId, best.length ? { n: best.length, nodes: reach.map((o) => ({ x: o.x, y: o.y })), start: best.indexOf(start) } : { n: 1, nodes: [{ x: 0, y: 0 }], start: 0 });
  }
  return m.get(objId);
}

/** Auto gather's round of a ground (Game._nextGatherNode): work a node for
 *  `visit` ticks, after which it takes `regrow` ticks to come back; walk on to
 *  the nearest one that's ready from where you stand, or wait for the first to
 *  come back. Followed for a few hundred visits with a visit's average length,
 *  which is cheap for a ground of a few dozen. You stand beside each node on
 *  the side you came from and run to the next (Agility quickens it; a diagonal
 *  step takes √2 as long), and auto gather works it from the first tick after
 *  you arrive, so a walk shorter than a tick costs nothing. Returns visits a
 *  tick, ticks walked and waited a visit, and the run of gathering ticks
 *  between gaps long enough to end a streak (Infinity: none are). */
const ROUNDS = new WeakMap();
const ROUND_VISITS = 400, ROUND_SETTLE = 100;   // (visits followed, and the first ones left out while it settles)
function groundPace(game, objId, gr, visit, regrow) {
  const step = TICK_MS * (game.playerStepMul?.() ?? 0.7) * ((game.canRun?.() ?? true) ? (game.player?.runMul ?? 0.5) : 1);
  let m = ROUNDS.get(game);
  if (!m) { m = new Map(); ROUNDS.set(game, m); }
  const key = `${objId}:${visit.toFixed(2)}:${regrow}:${step.toFixed(1)}`;
  if (m.has(key)) return m.get(key);
  if (m.size > 500) m.clear();
  const ready = gr.nodes.map(() => 0), nodes = gr.nodes;
  let at = Math.max(0, gr.start), me = { x: nodes[at].x + 1, y: nodes[at].y };
  let t = 0, t0 = 0, walked = 0, waited = 0, gaps = 0, lastWork = 0;
  const nearestOf = (now, upTo) => {
    let nb = -1;
    for (let i = 0; i < upTo; i++) if (i !== at && ready[i] <= now && (nb < 0 || cheb(nodes[i], me) < cheb(nodes[nb], me))) nb = i;
    return nb;
  };
  // The ground's own first; the ones beyond it (groundOf) only once it's all spent.
  const nearest = (now) => { const nb = nearestOf(now, gr.n); return nb >= 0 ? nb : nearestOf(now, nodes.length); };
  for (let k = 0; k < ROUND_VISITS; k++) {
    if (k === ROUND_SETTLE) { t0 = t; walked = 0; waited = 0; gaps = 0; }
    ready[at] = t + visit + regrow; t += visit; lastWork = t;
    let nb = nearest(t);
    if (nb < 0) {   // none ready: wait for the first back (this one, on a ground of one)
      const back = Math.min(...ready);
      waited += back - t; t = back;
      nb = ready.indexOf(back);
      const near = nearest(t);
      if (near >= 0) nb = near;
    }
    if (nb !== at) {
      const to = { x: nodes[nb].x + Math.sign(me.x - nodes[nb].x), y: nodes[nb].y + Math.sign(me.y - nodes[nb].y) };
      const dx = Math.abs(to.x - me.x), dy = Math.abs(to.y - me.y), diag = Math.min(dx, dy);
      const w = Math.max(1, Math.ceil(((Math.max(dx, dy) - diag) + diag * Math.SQRT2) * step / TICK_MS)) - 1;
      walked += w; t += w; me = to;
    }
    at = nb;
    if (t - lastWork > STREAK_GAP_TICKS) gaps++;
  }
  const visits = ROUND_VISITS - ROUND_SETTLE, span = t - t0;
  const r = { perTick: visits / span, walk: walked / visits, wait: waited / visits, run: gaps ? visits * visit / gaps : Infinity };
  m.set(key, r);
  return r;
}

/** A gathering streak's XP multiplier on average over the gathering ticks, and
 *  a lucky find's chance a tick, when the streak starts again every `run` of
 *  them (gathering.js: a tick's XP counts the streak so far, then it grows). */
function streakOf(run) {
  if (!GATHER_FUN.on) return { mult: 1, lucky: 0 };
  if (!Number.isFinite(run)) return { mult: streakXpMult(Infinity), lucky: luckyChance(Infinity) };
  const k = Math.max(1, Math.round(run));
  let mult = 0, lucky = 0;
  for (let c = 0; c < k; c++) { mult += streakXpMult(c); lucky += luckyChance(c + 1); }
  return { mult: mult / k, lucky: lucky / k };
}

/** XP rates at a skill-guide source (skillguide.js gatherSources) for the
 *  player as they are now, or null where there's no honest figure:
 *  { perMinute, perHour, why (what it counts, plain text), parts ({ name: share of the hour }) }. */
export function xpRate(game, s) {
  if (!s || !game?.skills) return null;
  const lvl = game.skills.level(s.skill);
  if (lvl < (s.level || 1)) return null;   // not yet: there's no "at your level" for it
  const id = s.objIds?.[0], def = id ? OBJECTS[id] : null;
  // Shared garden beds and seeded crops train one skill but use different unlocks.
  const fx = unlockFx(game, s.skill, def?.type);
  const rate = rateOf(game, s.skill), x = listedXp(game, s);
  const classRate = classGatheringRate(game.jobClass, s.skill);
  const quick = Math.min(1, fx.quick || 0);
  const extraActions = (t) => (1 + t.extra) * classRate - 1;
  const rollsPerTick = (t) => (1 + extraActions(t)) * (1 + quick);
  // Picking by hand pays once for both items together and has no level haul.
  const handPicked = def?.type === 'forage' || def?.type === 'garden' || def?.type === 'reclaim';
  const haul = LEVEL_HAUL.on && !handPicked ? levelHaulPct(lvl) / 100 : 0;
  const findXp = Math.round(nodeXp(def || {}, lvl, game.fishingTackle) * LUCKY_XP_MULT);

  // A gathering hour from its pieces, each in XP a tick before the rates: what
  // the rolls pay, whole trees, seams or flocks, then each productive
  // gathering tick's bonus haul and lucky find (and Mining's gems), all lifted
  // by the streak. `run`: gathering ticks before a gap ends the streak.
  const gathered = ({ rolls, whole = 0, gems = 0, gatherTicks, haulXp = s.xp, run = Infinity, also = [] }, text) => {
    const st = streakOf(run);
    const p = { rolls, whole, haul: gatherTicks * haul * haulXp, finds: gatherTicks * st.lucky * findXp + gems };
    const raw = Object.values(p).reduce((a, b) => a + b, 0);
    const parts = Object.fromEntries(Object.entries(p).map(([k, v]) => [k, raw ? v / raw : 0]));
    const counted = [classRate > 1 && `your class's +${Math.round((classRate - 1) * 100)}% gathering speed`,
      whole && `whole ${WHOLE_RESOURCES[s.skill]} at once (${pct(parts.whole)} of it)`,
      nightActive(game, s.skill, def) && 'the current night bonus',
      s.skill === 'hunter' && hasHunterBait(game) && 'a steady supply of Hunter bait',
      ...also, haul && 'your level\'s bonus haul', gems && 'gems', st.lucky && 'lucky finds',
      st.mult > 1 && `a gathering streak (+${Math.round((st.mult - 1) * 100)}%)`].filter(Boolean);
    return { ...rates(raw * st.mult * rate), parts,
      why: `${cap(text)}.${counted.length ? ` Counted: ${list(counted)}.` : ''} ${onTop(s)}` };
  };
  // Trees, rocks and traps: a visit's rolls and ticks, then auto gather's round of the ground.
  const worked = (t, v, regrow, gems, what) => {
    const gr = groundOf(game, id);
    const g = groundPace(game, id, gr, v.ticks, regrow);
    const r = gathered({ rolls: g.perTick * v.rolls * x, whole: g.perTick * (v.whole || 0) * x, gems: g.perTick * v.rolls * gems, gatherTicks: g.perTick * v.ticks, run: g.run,
      also: gr.n > 1 ? [`the walk between the ${gr.n} that lie closest together`, `waiting for them to ${what}`] : [`waiting for it to ${what}`] },
    `${t.text}, at your level, with auto gather working only this kind`);
    return { ...r, pace: { n: gr.n, visit: v.ticks, walk: g.walk, wait: g.wait, regrow, perTick: g.perTick } };   // (the tests time these)
  };

  if (s.skill === 'fishing' && def) {
    const pool = fishingPool(game, def);
    if (!pool.length) return null;
    const t = toolFor(game, def.tool || 'rod');
    const tackle = TACKLE[game.fishingTackle || 'grub'];
    const baited = usesFishingBait(game);
    const bigChance = level => bigCatchChance(game, level, t, baited);
    const trophy = Math.min(1, trophyChance(t)), big = Math.min(1, bigChance(lvl));
    const third = big === 1 ? extraChance(bigChance, lvl) : 0;
    // Quick cast can pay for a second fish on the same tick. The streak,
    // lucky-find and level-haul rolls still happen only once that tick.
    const bite = fishingBite(game, def);
    const pace = fishingCastRate(t.speed, classRate, false, bite.mult);
    const casts = pace * (1 + quick);
    const trophyXp = weightedFishXp(pool, (c) => fishCatchXp(game, def, c, true));
    const expected = trophy * trophyXp + (1 - trophy) * x * (1 + big + third);
    const conditions = [bite.period, bite.weather, bite.tide].filter(Boolean).join(' · ');
    const bait = tackle.consumable ? ' with enough bait' : ' at current lure condition with spares';
    const bonuses = list(['trophies', 'big catches', third && 'triple catches', quick && 'Quick cast'].filter(Boolean));
    return gathered({ rolls: casts * expected, gatherTicks: Math.min(1, pace), haulXp: x },
      `${t.text} and ${tackle.name} (${conditions}), about ${fmtS(1 / pace)} per cast and ${fmt(casts * TICKS_PER_MINUTE)} casts/min${bait}. Weighted across ${pool.length} species at your level, including ${bonuses}. This estimate excludes passing schools, which halve the cast time and limit your catch to their species`);
  }
  if (s.skill === 'diving' && def) {
    // resolveDive: a find a roll while you're under (a better piece of gear's
    // second one pays no XP), none while you're up for air; now and then the
    // whole reef bed at once (as Hunter's whole flock: 10-140 finds, each paid).
    const t = toolFor(game, 'divegear');
    const breath = diveBreath(game), up = diveUptime(breath);
    const per = rollsPerTick(t) * up;
    const reef = NODE_JACKPOT.on ? jackpotBase(lvl, s.level) * SEAM_MULT * (HUNT_STOCK[0] + HUNT_STOCK[1]) / 2 : 0;
    return gathered({ rolls: per * x, whole: per * x * reef, gatherTicks: up },
      `${t.id ? t.text : 'free-diving (no dive gear)'}, at your level: dives of ${breath} ticks with ${SURFACE_TICKS} up for air between, about ${fmt(per * TICKS_PER_MINUTE)} finds/min`);
  }
  if (s.skill === 'archaeology' && def) {
    // resolveExcavate: a find every roll (a better trowel's second one pays no
    // XP), and now and then a whole rich layer at once (10-140 finds, each paid).
    // The relics are XP later, at the bench: not counted here.
    const t = toolFor(game, 'trowel');
    const per = rollsPerTick(t);
    const layer = NODE_JACKPOT.on ? jackpotBase(lvl, s.level) * SEAM_MULT * (HUNT_STOCK[0] + HUNT_STOCK[1]) / 2 : 0;
    return gathered({ rolls: per * x, whole: per * x * layer, gatherTicks: 1 },
      `${t.id ? t.text : 'digging with your hands (no trowel)'}, at your level: about ${fmt(per * TICKS_PER_MINUTE)} digs/min`);
  }
  if ((s.skill === 'woodcutting' || s.skill === 'mining') && def) {
    const t = toolFor(game, s.tool);
    const mine = s.skill === 'mining';
    const dbl = Math.min(1, doubleChance(game, lvl, t));
    const odds = mine ? miningOdds(game, def, t) : null;
    const jp = odds ? odds.seam : NODE_JACKPOT.on ? jackpotChance(t.find, lvl, def.level) : 0;
    const extra = extraActions(t), keep = def.endless ? 0 : Math.min(fx.keep || 0, KEEP_MOST);
    if (!mine && !(def.depleteChance > 0)) {   // a world event's ancient tree never falls (and never comes down whole)
      const per = rollsPerTick(t);
      return gathered({ rolls: per * x, gatherTicks: 1 }, `${t.text}, at your level, at a tree that never falls`);
    }
    const [lo, hi] = mine ? [ROCK_ORES_MIN, ROCK_ORES_MAX] : [TREE_LOGS_MIN, TREE_LOGS_MAX];
    const v = cached(`node:${lo}:${hi}:${dbl}:${jp}:${keep}:${quick}:${extra}`, () => nodeVisit(lo, hi, dbl, jp, keep, quick, extra));
    const gem = (odds?.gem || 0) * GEM_XP;
    if (mine && def.endless) {
      // An essence crystal rolls a fresh seam immediately. No lost swings,
      // walking or respawn ticks, but a whole seam still pays for its stock.
      const per = rollsPerTick(t);
      return gathered({ rolls: per * x, whole: per * x * v.whole / v.rolls, gems: per * gem, gatherTicks: 1 },
        `${t.text}, at your level, at a crystal that never runs dry`);
    }
    return worked(t, v, def.respawn || s.respawn || 0, gem, mine ? 'grow back' : 'regrow');
  }
  if (handPicked && def.picks > 0) {
    const extra = GATHER_RATE_MULT * classRate - 1, keep = Math.min(fx.keep || 0, KEEP_MOST);
    const jp = NODE_JACKPOT.on ? jackpotBase(lvl, def.level) : 0;
    // A full patch pays the remaining picks once; Gentle hands can refresh it.
    const v = cached(`patch:${def.picks}:${jp}:${keep}:${quick}:${extra}`, () => nodeVisit(def.picks, def.picks, 0, jp, keep, quick, extra, 1));
    const reclaim = def.type === 'reclaim';
    return worked({ text: reclaim ? 'reclaiming by hand' : 'picking by hand' }, v, def.respawn || 0, 0, reclaim ? 'restock' : 'regrow');
  }
  if (s.skill === 'hunter' && def) {
    const t = toolFor(game, 'snare');
    const extra = extraActions(t);
    // A catch's whole flock (jackpot.js huntJackpot): about 1 in 20, 10-140
    // catches at its XP each, and the trap stays set (so the visits are as before).
    const flock = NODE_JACKPOT.on ? jackpotBase(lvl, def.level) * SEAM_MULT * (HUNT_STOCK[0] + HUNT_STOCK[1]) / 2 : 0;
    // resolveHunt: each catch may run the trap dry (unless an unlock keeps it
    // set), and a dry trap takes `respawn` ticks to reset. Kept set for good,
    // it would never run dry: no visits and no resets.
    const dry = def.depleteChance || 0;
    const first = 1 - dry * (1 - Math.min(fx.keep || 0, 1));
    const survive = first * (1 - quick * dry); // the second catch gets no keep roll
    if (survive >= 1) { const per = rollsPerTick(t); return gathered({ rolls: per * x, whole: per * x * flock, gatherTicks: 1 }, `${t.text}, at your level, at a trap that stays set`); }
    const v = cached(`trap:${survive}:${first * quick}:${extra}`, () => ({
      rolls: (1 + first * quick) / (1 - survive), ticks: visitTicks((n) => survive ** n, extra),
    }));
    return worked(t, { ...v, whole: v.rolls * flock }, def.respawn || s.respawn || 0, 0, 'reset');
  }
  const done = (perTick, why) => ({ ...rates(perTick * x * rate), why, parts: { rolls: 1 } });
  if (s.skill === 'thieving' && def?.type === 'stall') {
    // Game.stealFromStall: a theft empties the stall for `respawn` ticks (an
    // unlock may leave it stocked); a failed try stuns you, then you try again.
    const sure = stallChance(def, lvl);
    const keep = fx.keep || 0, restock = stallRestockTicks(game, def);
    const ticks = (1 - keep) * restock + keep + (1 - sure) / sure * CAUGHT_TICKS;
    return done(1 / ticks, `At your level: you get away with ${Math.round(sure * 100)}% of tries, the stall restocks ${fmtS(restock)} after each theft, and a failed try stuns you. ${onTop(s)}`);
  }
  if (s.skill === 'thieving' && (s.npcId || s.key === 'pickpocket')) {
    return done(1, `At your level: one pick a tick, with auto gather on and your mark standing still (one that wanders off slows you). ${onTop(s)}`);
  }
  if (s.skill === 'agility' && def && def.markChance === undefined) {
    // Game.resolveAgility: a lone obstacle (not part of a course) is crossed again every tick.
    return done(1, `At your level: crossed once a tick. ${onTop(s)}`);
  }
  return null;
}

// What the figure leaves out, for its hover text.
const onTop = (s) => `Rates use current bonuses and Focus${GATHERING.has(s.skill) ? ' and exclude daily contracts' : ''}.`;
const GATHERING = new Set(['woodcutting', 'mining', 'fishing', 'hunter', 'diving', 'archaeology']);
const WHOLE_RESOURCES = { woodcutting: 'trees', mining: 'seams', hunter: 'flocks', diving: 'reef beds', archaeology: 'rich layers', foraging: 'patches', farming: 'garden beds', freeganism: 'lots' };

const cap = (t) => t[0].toUpperCase() + t.slice(1);
const list = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}` : xs[0] || '');
const pct = (f) => (f >= 0.995 ? 'nearly all' : f < 0.01 ? 'under 1%' : `about ${Math.round(f * 100)}%`);
const fmt = (n) => Math.round(n).toLocaleString('en-GB');
const fmtS = (ticks) => `${Math.round(ticks * TICK_MS / 100) / 10}s`;
