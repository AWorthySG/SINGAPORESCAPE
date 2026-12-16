import { FOCUS_MAX_MS, focusDraining, unattendedMs } from '../game/playbalance.js';

const two = n => String(n).padStart(2, '0');

// Keep the final partial second visible. Tiny fractional errors can arise
// when converting an in-game hour back to seconds near a day boundary.
export function countdown(ms) {
  const seconds = ms > 0 ? Math.max(1, Math.ceil(ms / 1000 - 1e-9)) : 0;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds / 60) % 60;
  return (h ? `${h}:${two(m)}` : String(m)) + ':' + two(seconds % 60);
}

/** One reading shared by the dock, its tap explanation and the Skills tab. */
export function focusTimer(game) {
  const focus = game.play.focus;
  const time = countdown(unattendedMs(focus));
  const draining = focusDraining(game);
  const refilling = !draining && focus < FOCUS_MAX_MS;
  const label = refilling ? 'Refilling · Auto time' : draining && !focus ? 'Empty' : draining ? 'Auto time left' : 'Auto time available';
  return { time, label, refilling };
}
