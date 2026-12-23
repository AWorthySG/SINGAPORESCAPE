// The room still receives a normal, directional button press. No target ID,
// damage or hit confirmation travels from a player's device.
import { canLiveCast, reachFor } from './liveCombat.js';
import { getLiveMap, lineOfSight } from './liveMap.js';
import { lead } from './livePractice.js';
import { MAX_HP } from './rules.js';
import { pickAttackTarget, priorityScore } from '../core/attackTarget.js';

const TAP_RADIUS = 56;
export const LOCK_FRESH_MS = 300;

// A drag and a tap see the same living rivals as automatic acquisition.
// Use confirmed positions for range and cover even during interpolation.
function basicRivals(state, seat, now) {
  const me = state.fighters[seat];
  if (!me || me.hp <= 0 || me.outAt || state.winner != null || now < state.start || now >= state.end) return [];
  const map = getLiveMap(state.map), reach = reachFor(me.cls, 'Z'), rivals = [];
  for (const foe of state.fighters) {
    if (foe.team === me.team || foe.hp <= 0 || foe.outAt) continue;
    const d = Math.hypot(foe.x - me.x, foe.y - me.y);
    if (d <= reach && d > .001 && lineOfSight(map, me, foe)) rivals.push({ foe, d, reach });
  }
  return rivals;
}

// Rank only for acquisition. A deliberate tap or an existing lock comes
// first, even if another rival has just fallen to lower life.
export function basicTarget(state, seat, now, current = null, tap = null, priority = 'nearest') {
  let preferred, held, chosen, best = Infinity, nearest = Infinity, tapDistance = TAP_RADIUS;
  for (const { foe, d } of basicRivals(state, seat, now)) {
    if (foe.seat === current) held = foe;
    const score = priorityScore(priority, { hp: foe.hp, maxHp: foe.maxHp ?? MAX_HP }, d);
    if (score < best || (score === best && d < nearest)) {
      preferred = foe; best = score; nearest = d;
    }
    if (tap) {
      // Rank the bodies seen under the finger. Eligibility and aim still
      // come entirely from the latest confirmed room snapshot.
      const shown = tap.displayed?.[foe.seat] || foe;
      const gap = Math.hypot(tap.x - shown.x, tap.y - shown.y);
      if (gap < tapDistance) { chosen = foe; tapDistance = gap; }
    }
  }
  const foe = chosen || held || preferred;
  return foe ? aimAtRival(state, seat, foe, 'Z') : null;
}

// Only a pointer movement picks a new candidate. While the pointer is
// still, keep following that seat or lose the preview if it becomes invalid.
export function dragBasicTarget(state, seat, now, drag, project, previous = null) {
  const candidates = basicRivals(state, seat, now).map(({ foe, d, reach }) => ({
    id: foe.seat, ...project(foe.seat), range: d / reach,
  }));
  if (!candidates.length) return null;
  const chosen = pickAttackTarget(candidates, { ...drag, origin: project(seat) }, previous);
  return chosen ? aimAtRival(state, seat, state.fighters[chosen.id], 'Z') : null;
}

// A queued tap keeps the selected seat. Only update its direction, even
// if a different rival becomes the nearest during the previous recovery.
export function lockedSkillAim(state, seat, key, targetSeat) {
  const me = state.fighters[seat], foe = state.fighters[targetSeat];
  if (!me || !foe || me.hp <= 0 || me.outAt || foe.hp <= 0 || foe.outAt ||
      me.team === foe.team || state.winner != null) return null;
  const reach = reachFor(me.cls, key);
  if (!reach || Math.hypot(foe.x - me.x, foe.y - me.y) > reach ||
      !lineOfSight(getLiveMap(state.map), me, foe)) return null;
  return aimAtRival(state, seat, foe, key);
}

function aimAtRival(state, seat, foe, key) {
  const me = state.fighters[seat];
  // Lead a walking rival using the same wind-up and flight time as practice.
  // Don't predict a dash through a wall or turn a dodge into a homing shot.
  let point = foe;
  if ((foe.vx || foe.vy) && !foe.dash && Math.hypot(foe.vx, foe.vy) <= 270) {
    const ahead = lead(state, seat, foe, key);
    if (lineOfSight(getLiveMap(state.map), me, ahead)) point = ahead;
  }
  const x = point.x - me.x, y = point.y - me.y, d = Math.hypot(x, y);
  return d > .001 ? { seat: foe.seat, ax: x / d, ay: y / d } : null;
}

// A fresh snapshot, rather than every display frame, updates the lock.
// Give a just-sent manual skill or basic time to reach the room before
// acting on another seemingly ready snapshot. No catch-up bursts on resume.
export function createBasicLock(seat, priority = 'nearest') {
  let target = null, snapshot = null, waitUntil = 0;
  return {
    get target() { return target; },
    clear() { target = snapshot = null; },
    update(state, now, tap = null) {
      if (snapshot !== state || tap) {
        target = basicTarget(state, seat, now, target?.seat, tap, priority);
        snapshot = state;
      }
      return target;
    },
    // Revalidate the exact seat shown on the last frame. Never fall back
    // to another rival, spend an attack or reset recovery on release.
    select(state, now, rival) {
      if (rival == null || now < state.start || now >= state.end) return null;
      const fresh = lockedSkillAim(state, seat, 'Z', rival);
      if (!fresh) return null;
      snapshot = state;
      target = fresh;
      return target;
    },
    sent(now) { waitUntil = now + LOCK_FRESH_MS; },
    ready(state, now) {
      return !!target && snapshot === state && now >= waitUntil && now >= state.start && now < state.end
        && state.winner == null && !state.fighters[seat].outAt && canLiveCast(state.fighters[seat], 'Z', now);
    },
  };
}
