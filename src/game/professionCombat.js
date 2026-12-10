import { NEIGHBOURHOOD_PROFESSIONS } from '../data/neighbourhoodProfessions.js';
// A temporary combat resource for each profession. The same hit pipeline
// handles all four styles, and a multi-hit skill or volley counts once.
import { findPath } from '../engine/pathfinding.js';
import { professionOpener } from './professionQuips.js';

export const PROFESSION_MAX = 5;
const FADE_TICKS = 12;
export const PROFESSION_RESOURCE = {
  hawker: 'Heat', fisher: 'Tension', tailor: 'Stitches', delivery_rider: 'Momentum',
  tuition_teacher: 'Revision', civil_servant: 'Resolve',
  policeman: 'Composure', ns_regular: 'Focus', unemployed: 'Ingenuity',
  firefighter: 'Pressure', staff_nurse: 'Readiness', estate_technician: 'Torque',
  bus_captain: 'Control', barber: 'Precision', florist: 'Arrangements', wildlife_rescuer: 'Patience',
  social_influencer: 'Hype', financial_advisor: 'Interest',
  property_agent: 'Urgency', middle_manager: 'Agenda',
  startup_founder: 'Runway', personal_trainer: 'Reps',
  ...Object.fromEntries(NEIGHBOURHOOD_PROFESSIONS.map(({ id, resource }) => [id, resource])),
};
// Interest stays with the foe you're invested in: switching targets cashes out.
// Compound Interest grows by half a percent a tick on the same foe, up to 15%.
export const COMPOUND = { perTick: 0.005, max: 0.15 };
// Going Viral spreads its armour break to foes this close to the target.
export const VIRAL_RADIUS = 2;
const TARGET_BOUND = new Set(['fisher', 'tailor', 'ns_regular', 'wildlife_rescuer', 'financial_advisor']);
// Feel the Burn: the target takes its share of the blow again on each of the
// next few ticks. Protein Shake's `mend` buff heals that share of your life a tick.
export const BURN = { ticks: 4, tint: '#ff8a3d' };

export function professionPoints(game, target = null) {
  const s = game.professionCombat;
  return s && game.tickCount < s.until && (!TARGET_BOUND.has(game.jobClass) || s.target?.alive && s.target.hp > 0 && (!target || s.target === target))
    ? s.points : 0;
}

export function clearProfession(game) {
  if (!game.professionCombat) return;
  game.professionCombat = null;
  game.bus.emit('profession');
}

export function tickProfession(game) {
  const s = game.professionCombat;
  if (s && (game.tickCount >= s.until || (s.points && !professionPoints(game)))) clearProfession(game);
  // The once-a-tick effects (this also runs as each strike begins).
  if (game._professionTick === game.tickCount) return;
  game._professionTick = game.tickCount;
  if (game._burning?.size) tickBurns(game);
  mend(game);
}

/** Feel the Burn's ticks: the share of the blow again, then a kill if it was the last of the foe. */
function tickBurns(game) {
  for (const n of game._burning) {
    const b = n.feelTheBurn;
    if (!b || !n.alive || n.hp <= 0 || game.tickCount > b.until) { game._burning.delete(n); n.feelTheBurn = null; continue; }
    const dealt = game._applyAttackDot?.(n, b.per, BURN.tint) || 0;
    if (dealt && game._styleXp) for (const x of game._styleXp(dealt)) game.skills.addXp(x.skill, x.xp * game.combatXpMult());
    if (!n.target) n.target = game.player;
    if (n.hp <= 0) { game._burning.delete(n); n.feelTheBurn = null; game.killNpc?.(n); }
  }
}

/** Protein Shake: a share of your life back every tick while the shake lasts. */
function mend(game) {
  const share = game.buffMod?.('mend') || 0, p = game.player;
  if (!(share > 0) || !p?.alive || p.hp >= game.maxHp()) return;
  p.hp = Math.min(game.maxHp(), p.hp + Math.max(1, Math.round(game.maxHp() * share)));
  game.spawnSparkle?.(p, '#7fff8f', 4);
  game.bus.emit('hp');
}

function add(game, state, n) {
  const points = Math.min(PROFESSION_MAX, professionPoints(game) + n);
  state.until = game.tickCount + FADE_TICKS;
  if (points === state.points) return;
  state.points = points;
  game.bus.emit('profession');
}

function stateFor(game) {
  return game.professionCombat ??= { points: 0, until: game.tickCount + FADE_TICKS };
}

export function beginProfessionStrike(game, target, ability) {
  const id = game.jobClass;
  if (!PROFESSION_RESOURCE[id]) return ability;
  tickProfession(game);
  professionOpener(game, target);   // the Influencer's and the Advisor's asides
  const s = stateFor(game);
  if (TARGET_BOUND.has(id) && s.target !== target) {
    s.target = target;
    s.since = game.tickCount;   // when the Financial Advisor first invested in this foe
    if (s.points) { s.points = 0; game.bus.emit('profession'); }
  }
  // Count a short reposition in the same fight. Travel, warps and walking up
  // to a fresh monster don't charge a Delivery Rider's bag.
  if (id === 'delivery_rider') {
    const { x, y } = game.player;
    const distance = Math.max(Math.abs(x - s.x), Math.abs(y - s.y));
    if (s.target === target && distance >= 1 && distance <= 4 && s.moveTick !== game.tickCount) {
      s.moveTick = game.tickCount;
      add(game, s, 1);
    }
    s.x = x; s.y = y; s.target = target;
  }
  const spent = ability?.professionSpend ? professionPoints(game) : 0;
  if (spent > 0) { s.points = 0; game.bus.emit('profession'); }
  // Many Interested Parties: only a full meter brings the other buyers in.
  const full = !!ability?.professionFull && spent >= PROFESSION_MAX;
  s.strike = { target, gain: ability?.professionGain || 0, pull: ability?.professionPull && spent >= 2,
    slow: ability?.slowTicks || 0, viral: ability?.viral && spent >= 3 ? ability.viral : 0, full, burn: ability?.burn || 0 };
  // Compound Interest: a little more for every tick spent invested in this foe.
  const compound = ability?.compound ? Math.min(COMPOUND.max, (game.tickCount - (s.since ?? game.tickCount)) * COMPOUND.perTick) : 0;
  if (!spent && !compound) return ability;
  if (!spent) return { ...ability, dmgMul: (ability.dmgMul || 1) * (1 + compound) };
  // Hockey-Stick Growth: the bonus grows with the square of the Runway spent.
  const growth = ability.hockey ? spent * spent * ability.professionSpend : spent * ability.professionSpend;
  return { ...ability,
    dmgMul: (ability.dmgMul || 1) * (1 + growth) * (1 + compound),
    ...(ability.professionSunder && { sunder: (ability.sunder || 0) + spent * ability.professionSunder }),
    ...(ability.professionRadius && spent >= 3 && { aoe: Math.max(ability.aoe || 0, ability.professionRadius) }),
    ...(full && { aoe: Math.max(ability.aoe || 0, ability.professionFull) }),
  };
}

/** Reel a living, mobile foe one step closer, using the normal terrain and cliff rules. */
export function reelIn(game, target) {
  if (!target.alive || target.hp <= 0 || target.def.boss || target.def.fixed || target.champion || target.wave || target.temporary) return false;
  const from = target.stepTile(), p = game.player;
  const [step] = findPath(game.pathCfg(), from, p, { reachAdjacent: true, maxNodes: 40 });
  const d = (at) => Math.max(Math.abs(at.x - p.x), Math.abs(at.y - p.y));
  if (!step || d(step) >= d(from)) return false;
  target.setPath([step]);
  return true;
}

export function professionHit(game, target, dmg = 0) {
  const s = game.professionCombat;
  const strike = s?.strike;
  if (strike?.target !== target) return false;
  s.strike = null;
  const basic = s.hitTick === game.tickCount || game.jobClass === 'civil_servant' ? 0 : 1;
  s.hitTick = game.tickCount;
  if (basic || strike.gain) add(game, s, basic + strike.gain);
  // A ring-light flash leaves the foe dazzled (slowed) for a moment.
  if (strike.slow) game._slowFoe?.(target, strike.slow);
  // Going Viral: the armour break spreads to everyone nearby, briefly.
  if (strike.viral) spreadTrend(game, target, strike.viral);
  if (strike.full) game.addHitsplat?.(target, 0, { text: 'Other buyers interested!' });
  // Feel the Burn: the blow keeps working for a few more ticks.
  if (strike.burn && dmg > 0) {
    target.feelTheBurn = { per: Math.max(1, Math.round(dmg * strike.burn)), until: game.tickCount + BURN.ticks };
    (game._burning ||= new Set()).add(target);
    game.addHitsplat?.(target, 0, { text: 'Feel the burn!' });
  }
  return !!strike.pull;
}

function spreadTrend(game, target, sunder) {
  const near = game.nearbyNpcs?.() || [];
  let shared = 0;
  for (const n of near) {
    if (n === target || !n.alive || !n.attackable || n.temporary || n.hp <= 0 || game._aoeSpares?.(n)) continue;
    if (Math.max(Math.abs(n.x - target.x), Math.abs(n.y - target.y)) > VIRAL_RADIUS) continue;
    game._applyRider(n, 0, { sunder });
    shared++;
  }
  if (shared) game.addHitsplat?.(target, 0, { text: 'Trending!' });
}

export function professionBlock(game, heavy) {
  if (game.jobClass !== 'civil_servant' && game.jobClass !== 'policeman') return;
  tickProfession(game);
  const s = stateFor(game);
  if (s.blockTick === game.tickCount) return;
  s.blockTick = game.tickCount;
  add(game, s, heavy ? 2 : 1);
}
