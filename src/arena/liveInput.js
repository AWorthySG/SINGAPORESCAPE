import { canLiveCast } from './liveCombat.js';

export const idleInput = () => ({ x: 0, y: 0, ax: 0, ay: 0, key: null });

// Both transports sample one button edge per simulation step. A heartbeat
// or mouse move between press and sample must not redirect that attack.
export function readLiveInput(controls, input, state, seat, now) {
  const { x, y, ax, ay, key } = input;
  if (![x, y, ax, ay].every(n => Number.isFinite(n) && Math.abs(n) <= 1)) return false;
  const length = Math.max(1, Math.hypot(x, y));
  controls.x = x / length;
  controls.y = y / length;
  // Whether the player's Auto combat is on. Shown to rivals; never trusted for hits.
  if (typeof input.auto === 'boolean') controls.auto = input.auto;
  if (controls.key) return true;
  controls.ax = ax;
  controls.ay = ay;
  if (typeof key === 'string' && now >= state.start && now < state.end
      && canLiveCast(state.fighters[seat], key, now)) controls.key = key;
  return true;
}
