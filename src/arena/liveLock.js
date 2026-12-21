// The room still receives a normal, directional button press. No target ID,
// damage or hit confirmation travels from a player's device.
import { canLiveCast, reachFor } from './liveCombat.js';
import { getLiveMap, lineOfSight } from './liveMap.js';
import { lead } from './livePractice.js';

const TAP_RADIUS = 56;
export const LOCK_FRESH_MS = 300;

function pick(state, seat, current, tap) {
  const me = state.fighters[seat], map = getLiveMap(state.map);
  const range = reachFor(me.cls, 'Z');
  let nearest, held, chosen, best = Infinity, tapDistance = TAP_RADIUS;
  for (const foe of state.fighters) {
    if (foe.team === me.team || foe.hp <= 0 || foe.outAt) continue;
    const d = Math.hypot(foe.x - me.x, foe.y - me.y);
    if (d > range || !lineOfSight(map, me, foe)) continue;
    if (foe.seat === current) held = foe;
    if (d < best) { nearest = foe; best = d; }
    if (tap) {
      const gap = Math.hypot(tap.x - foe.x, tap.y - foe.y);
      if (gap < tapDistance) { chosen = foe; tapDistance = gap; }
    }
  }
  return chosen || held || nearest;
}

// Team matches can have several rivals in reach. A closer one does not
// steal the lock, but a deliberate tap can redirect the very next swing.
export function basicTarget(state, seat, now, current = null, tap = null) {
  const me = state.fighters[seat];
  if (!me || me.hp <= 0 || me.outAt || state.winner != null || now < state.start || now >= state.end) return null;
  const foe = pick(state, seat, current, tap);
  return foe ? aimAtRival(state, seat, foe, 'Z') : null;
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
export function createBasicLock(seat) {
  let target = null, snapshot = null, waitUntil = 0;
  return {
    get target() { return target; },
    clear() { target = snapshot = null; },
    update(state, now, tap = null) {
      if (snapshot !== state || tap) {
        target = basicTarget(state, seat, now, target?.seat, tap);
        snapshot = state;
      }
      return target;
    },
    sent(now) { waitUntil = now + LOCK_FRESH_MS; },
    ready(state, now) {
      return !!target && snapshot === state && now >= waitUntil && now >= state.start && now < state.end
        && state.winner == null && !state.fighters[seat].outAt && canLiveCast(state.fighters[seat], 'Z', now);
    },
  };
}
