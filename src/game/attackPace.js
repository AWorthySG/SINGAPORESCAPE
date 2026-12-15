// At base speed, recovery takes one swing or 240 ms, whichever is longer.
// Haste shortens both parts of the cycle. At the shortest visible swing
// (120 ms) hold recovery steady and keep shortening the swing itself.
const BASE_RECOVERY_BEATS = .8;
export const AUTO_RECOVERY_BEATS = .4;
export function pacedAttackBeats(rawBeats, baseBeats = rawBeats) {
  const scaled = BASE_RECOVERY_BEATS * (rawBeats / Math.max(1e-9, baseBeats));
  return rawBeats + Math.max(AUTO_RECOVERY_BEATS, rawBeats, scaled);
}

// Trade frequency for damage. Haste still improves damage per second even
// when most of the interval is now spent recovering from the last attack.
export function autoAttackPower(rawBeats, baseBeats = rawBeats) {
  return pacedAttackBeats(rawBeats, baseBeats) / Math.max(1e-9, rawBeats);
}
