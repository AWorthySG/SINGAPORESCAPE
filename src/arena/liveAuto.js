// Auto combat for live matches. When a player switches Auto on, the
// practice brain (livePractice.js) generates that player's sticks and taps
// on their own device. The inputs travel to the room exactly like manual
// ones, so the server stays authoritative and needs no bot of its own.
//
// Manual input always wins: a skill press or a push of the movement stick
// takes over for MANUAL_OVERRIDE_MS after the last such input, then the
// brain resumes. Pointing the mouse alone does not interrupt Auto.
// Switching Auto off hands control straight back.
import { idleInput } from './liveInput.js';
import { createBotPad, practiceInput } from './livePractice.js';

export const MANUAL_OVERRIDE_MS = 1500;
export const AUTO_DIFFICULTY = 'normal';

export function createAutoPilot({ seat = 0, seed, difficulty = AUTO_DIFFICULTY, on = false } = {}) {
  let pad = createBotPad(seat, seed ?? seat * 104729 + 7);
  let manualUntil = 0;
  return {
    get on() { return on; },
    get difficulty() { return difficulty; },
    set(value) {
      on = !!value;
      manualUntil = 0;
      // A fresh pad forgets held sticks from before the pause.
      pad = createBotPad(seat, Math.floor(pad.random() * 2 ** 31));
    },
    // Call with every manual input. Returns true when it takes over.
    touch(input, now) {
      if (!on || !input || !(input.key || input.x || input.y)) return false;
      manualUntil = now + MANUAL_OVERRIDE_MS;
      return true;
    },
    manual(now) { return on && now < manualUntil; },
    // The input for this seat right now: the player's own controls while
    // Auto is off or overridden, otherwise the brain's.
    next(state, now, controls = idleInput()) {
      if (!on || now < manualUntil) return controls;
      return { ...practiceInput(state, seat, now, { pad, difficulty }), auto: true };
    },
  };
}
