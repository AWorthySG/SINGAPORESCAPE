// One combat beat is 300 ms. Give each basic strike its own recovery,
// at least 240 ms even on a very fast build. Apply it *after* haste and
// elemental cast speed so two fast weapons never collapse to the same rate.
export const AUTO_RECOVERY_BEATS = .8;
export function pacedAttackBeats(rawBeats) {
  return rawBeats + Math.max(AUTO_RECOVERY_BEATS, rawBeats);
}

// Trade frequency for damage. Haste still improves damage per second even
// when most of the interval is now spent recovering from the last attack.
export function autoAttackPower(rawBeats) {
  return pacedAttackBeats(rawBeats) / Math.max(1e-9, rawBeats);
}
