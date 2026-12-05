// A temporary combat resource for each profession. The same hit pipeline
// handles all four styles, and a multi-hit skill or volley counts once.
import { findPath } from '../engine/pathfinding.js';

export const PROFESSION_MAX = 5;
const FADE_TICKS = 12;
export const PROFESSION_RESOURCE = {
  hawker: 'Heat', fisher: 'Tension', tailor: 'Stitches', delivery_rider: 'Momentum',
  tuition_teacher: 'Revision', civil_servant: 'Resolve',
  policeman: 'Composure', ns_regular: 'Focus', unemployed: 'Ingenuity',
  firefighter: 'Pressure', staff_nurse: 'Readiness', estate_technician: 'Torque',
  bus_captain: 'Control', barber: 'Precision', florist: 'Arrangements', wildlife_rescuer: 'Patience',
};
const TARGET_BOUND = new Set(['fisher', 'tailor', 'ns_regular', 'wildlife_rescuer']);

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
  const s = stateFor(game);
  if (TARGET_BOUND.has(id) && s.target !== target) {
    s.target = target;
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
  s.strike = { target, gain: ability?.professionGain || 0, pull: ability?.professionPull && spent >= 2 };
  if (!spent) return ability;
  return { ...ability,
    dmgMul: (ability.dmgMul || 1) * (1 + spent * ability.professionSpend),
    ...(ability.professionSunder && { sunder: (ability.sunder || 0) + spent * ability.professionSunder }),
    ...(ability.professionRadius && spent >= 3 && { aoe: Math.max(ability.aoe || 0, ability.professionRadius) }),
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

export function professionHit(game, target) {
  const s = game.professionCombat;
  const strike = s?.strike;
  if (strike?.target !== target) return false;
  s.strike = null;
  const basic = s.hitTick === game.tickCount || game.jobClass === 'civil_servant' ? 0 : 1;
  s.hitTick = game.tickCount;
  if (basic || strike.gain) add(game, s, basic + strike.gain);
  return !!strike.pull;
}

export function professionBlock(game, heavy) {
  if (game.jobClass !== 'civil_servant' && game.jobClass !== 'policeman') return;
  tickProfession(game);
  const s = stateFor(game);
  if (s.blockTick === game.tickCount) return;
  s.blockTick = game.tickCount;
  add(game, s, heavy ? 2 : 1);
}
