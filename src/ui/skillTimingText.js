import { MAX_SP } from '../game/skillTiming.js';

export const skillPointLabel = game => Math.floor(game.skillPoints) + ' / ' + MAX_SP;
export const hasteLabel = game => Number(game.skillHaste().toFixed(2)) + '%';
const seconds = ms => Number((ms / 1000).toFixed(3)) + 's';

export function timingSummary(timing) {
  const cast = timing.castMs ? seconds(timing.castMs) + ' cast' : 'Instant';
  return cast + ' · ' + seconds(timing.cdMs) + ' cooldown';
}

// Give the actual split after Haste, so players can see the fixed minimum
// and how much of the current time is still affected by their equipment.
export function timingDetails(timing) {
  const line = (name, total, base, fixed) => {
    const variable = Math.max(0, total - fixed);
    const before = total < base ? ' (base ' + seconds(base) + ')' : '';
    return name + ' · ' + seconds(fixed) + ' fixed + ' + seconds(variable) + ' variable' + before;
  };
  const parts = [];
  if (timing.castMs) parts.push(line('Cast', timing.castMs, timing.baseCastMs, timing.fixedCastMs));
  if (timing.cdMs) parts.push(line('Cooldown', timing.cdMs, timing.baseCdMs, timing.fixedCdMs));
  return parts;
}
