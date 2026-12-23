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

// The skills a player may keep Auto from pressing, per class, on this
// device. The basic attack (Z) always stays on so Auto can still fight.
export const AUTO_SKILL_SLOTS = ['X', 'C', 'T', 'B', 'G'];
const SKIP_STORAGE = 'ss_live_auto_skills_v1';
let skipCache = null;

function readAll() {
  if (skipCache) return skipCache;
  let raw = null;
  try { raw = JSON.parse(globalThis.localStorage?.getItem(SKIP_STORAGE) || 'null'); } catch { raw = null; }
  skipCache = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    for (const [cls, keys] of Object.entries(raw)) {
      if (Array.isArray(keys)) skipCache[cls] = keys.filter(k => AUTO_SKILL_SLOTS.includes(k));
    }
  }
  return skipCache;
}

/** The slots Auto leaves to the player for this class (a Set of keys). */
export function autoSkipFor(cls) {
  return new Set(readAll()[cls] || []);
}

export function setAutoSkip(cls, key, skip) {
  if (!AUTO_SKILL_SLOTS.includes(key) || typeof cls !== 'string') return;
  const all = readAll();
  const keys = (all[cls] || []).filter(k => k !== key);
  if (skip) keys.push(key);
  if (keys.length) all[cls] = keys;
  else delete all[cls];
  try { globalThis.localStorage?.setItem(SKIP_STORAGE, JSON.stringify(all)); } catch { /* private mode: this visit only */ }
}

// Tests and a sign-out may swap storage under the cache.
export function forgetAutoSkip() { skipCache = null; }

export function createAutoPilot({ seat = 0, seed, difficulty = AUTO_DIFFICULTY, on = false, cls = null, skip = null } = {}) {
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
      // Switched-off slots: the brain picks something else (read each time,
      // so a change in the lobby applies to the next match at once).
      const skipped = skip || (cls ? autoSkipFor(cls) : null);
      const input = practiceInput(state, seat, now, { pad, difficulty, auto: true, skip: skipped?.size ? skipped : null });
      if (input.key && skipped?.has(input.key)) input.key = null;
      return { ...input, auto: true };
    },
  };
}
