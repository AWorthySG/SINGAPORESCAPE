// A sense of place for the sound effects: where a sound comes from (pan and
// distance), how much the place you stand in echoes, and what the ground under
// your feet sounds like. Pure functions only, so they can be tested without
// Web Audio; sfx.js turns their answers into node settings.
import { TERRAIN } from '../data/world.js';

// ---- Where a sound comes from ----
// A sound at the screen's edge leans this far to its side (never hard left or
// right: a fully one-sided blip sounds like a broken headphone).
export const PAN_WIDTH = 0.75;
// How quickly a sound falls away with distance: at the screen's edge it is a
// little over half as loud, and it never drops below the floor, so anything
// you can see you can still hear.
const ROLL_OFF = 0.8;
export const GAIN_FLOOR = 0.2;
// Closer than this (in tiles) and a sound is simply "here": centred, full level.
const NEAR = 0.75;

/**
 * Pan (-1 left .. 1 right) and level (0..1) for a sound `dx`, `dy` tiles from
 * the hero, when half the screen is `halfW` tiles wide. Writes into `out` so a
 * busy fight makes no garbage.
 */
export function spatialMix(dx, dy, halfW = 12, out = { pan: 0, gain: 1 }) {
  const half = halfW > 1 ? halfW : 1;
  const d = Math.hypot(dx, dy);
  if (!Number.isFinite(d) || d < NEAR) { out.pan = 0; out.gain = 1; return out; }
  // A square-root curve, so a monster one tile beside you already leans a
  // little that way (most fights are at arm's length), easing toward the edge.
  out.pan = Math.sign(dx) * Math.sqrt(Math.min(1, Math.abs(dx) / half)) * PAN_WIDTH;
  const r = d / half;
  out.gain = Math.max(GAIN_FLOOR, 1 / (1 + ROLL_OFF * r * r));
  return out;
}

// ---- Places that echo ----
// The share of every effect sent to the reverb in each kind of place: the
// sealed arena and the Rift ring, the ruins and the peaks echo back, towns
// have walls to bounce off, and open country is nearly dry.
const ECHO = new Map([
  ['The Endless Gate', 0.55], ['The Shadow Rift', 0.5], ['Temasek Ruins', 0.4],
  ['The Celestial Peaks', 0.3], ['Pulau Hantu', 0.22],
]);
const TOWN = new Set(['Kampong Glam', 'Chinatown', 'Marina Bay', 'Tuas Docklands', 'Singapore']);
export const OPEN_WET = 0.04;
export const TOWN_WET = 0.14;
export const UNDERWATER_WET = 0.35;

/** How much echo (0..1) a place has; underwater everything blooms a little. */
export function reverbWet(zone, underwater = false) {
  if (underwater) return UNDERWATER_WET;
  if (ECHO.has(zone)) return ECHO.get(zone);
  return TOWN.has(zone) ? TOWN_WET : OPEN_WET;
}

// Underwater the world goes dull: everything above this pitch is muffled.
export const MUFFLED_HZ = 650;
export const OPEN_HZ = 20000;
/** The low-pass cutoff for effects and ambience: open air, or muffled underwater. */
export const muffleHz = (underwater) => (underwater ? MUFFLED_HZ : OPEN_HZ);

/** Is the hero under the surface right now (on a dive, not up for air)? */
export function isUnderwater(player) {
  const a = player?.action;
  return a?.type === 'dive' && a.maxBreath > 0 && !(a.surface > 0);
}

// ---- Footsteps that match the ground ----
const STEP = {
  [TERRAIN.STONE]: 'stone', [TERRAIN.GRASS]: 'grass', [TERRAIN.DARKGRASS]: 'grass',
  [TERRAIN.PATH]: 'path', [TERRAIN.WOOD]: 'wood', [TERRAIN.SAND]: 'sand', [TERRAIN.WATER]: 'water',
};
// Rain this heavy leaves the ground wet enough to hear.
export const WET_RAIN = 0.3;

/** The footstep cue for a terrain, with a wet squelch under rain (water is
 *  wet already). Null for ground with no step sound. */
export function footstepCue(terrain, rain = 0) {
  const kind = STEP[terrain];
  if (!kind) return null;
  return rain > WET_RAIN && kind !== 'water' ? `footstep:${kind}:wet` : `footstep:${kind}`;
}
