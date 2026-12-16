import { NEIGHBOURHOOD_PROFESSIONS } from '../data/neighbourhoodProfessions.js';
// Hero animation clips: small keyframed motions for the painted heroes, one
// per life-skill action and one per weapon type, sampled each frame and
// blended so that switching between them (walk -> chop -> idle) never snaps.
//
// A clip is plain data:
//   { dur, loop, beat, hands, fx, trail, tracks: { channel: [[t, value, ease], ...] } }
// - t runs 0..1 through the clip; `ease` names the curve INTO that key
//   (io smooth, in, out, snap = a fast strike that brakes hard, back = overshoot,
//   lin). A channel left out stays 0.
// - `dur` is milliseconds per loop, or 'tick' for one game tick (0.6s): those
//   clips are timed off the game's own tick clock, so `beat` (the moment the
//   tool lands) falls on the tick that pays out the logs, ore or XP.
// - `hands`: the clip is acted with mitten arms holding a tool (life skills),
//   so the class's weapon arm is put away for it.
// - `fx`: the world reaction spawned on the beat (leaves, chips, splash...).
// - `trail`: the swoosh a weapon leaves on a fast swing (combat clips);
//   `trail2` is the off-hand weapon's, for the dual-wield clips.
//
// Channels. Whole body: bx, by (px; -y is up), lean (rad toward the target),
// squash (+ squashes down), crouch (px the body sinks over planted feet),
// liftF/liftB (px each foot lifts). Mitten arms (life skills): hand and off
// (arm angle from hanging straight down, + swinging forward, ~pi overhead),
// prop (the tool's wrist turn), bend (a fishing rod's bow under a fish's
// pull, 0..1; negative whips it back on the cast). Painted rig arms (combat, added to the class's
// rest pose): sword, back, strike, reach for the melee rigs, and strike2,
// reach2 for the off hand's own lunge (dual wielding, the claws' second paw);
// bowLift raises the bow before draw pulls its string. Release, charge, cast
// and kick2 drive the rest of the bow, gun and staff poses. trail
// and trail2 sweep 0..1; impact pulses 0..1 as a blow lands (the spark).
// arc/arc2 walk the painted attack arms through their pictures, whip/whip2
// turn them past (overshoot, a gun's kick), smear/smear2 are the weapon tip's
// smear, spin turns the whole body round (the Dancer), flash is a muzzle flash.
//
// To add a clip: write its tracks in CLIPS (or with one of the factories for
// a weapon family), then map an action in actionClipId or a weapon type in
// WEAPON_CLIP. tests/hero-anim.test.mjs checks every action and weapon type
// has a clip and that every clip draws.
import { TICK_MS, TILE, COMBAT_BEAT_MS } from '../config.js';
import { heroCanvasPoint } from './actorlight.js';
import { CENSER_RELEASE } from './castTiming.js';
import { ABILITY_BY_ID } from '../data/abilities.js';
import { ITEMS } from '../data/items.js';
import { classAccent } from '../data/classColours.js';
import { agilityClipId } from '../data/objects.js';
import { itemIconImage, METAL_PAL } from './icons.js';
import { bestTool } from '../game/tools.js';
import { TURN_MS } from '../game/character.js';
import { drawEmptyArm, drawHeroStrikeSpark, hasEmptyArm, BRAWLER_SHOULDERS } from './heroAnimArt.js';
import { rockImpactPoint, rockLayout } from './miningRock.js';
import { ORCHID_BY_ID } from '../data/orchids.js';
import { motionOK } from './juice.js';
import { skill, skillMotions, WAU_RELEASE } from './skillMotions.js';
import { swordsmanBladePhase } from './heldWeapons.js';
import { particleFrom } from './particle.js';

const EASE = {
  lin: (x) => x,
  in: (x) => x * x,
  out: (x) => 1 - (1 - x) * (1 - x),
  io: (x) => x * x * (3 - 2 * x),
  snap: (x) => 1 - (1 - x) ** 4,
  back: (x) => { const c = 1.7, y = x - 1; return 1 + (c + 1) * y * y * y + c * y * y; },
  // Hold the last value and jump on the key (the painted arm back at rest).
  step: (x) => (x < 1 ? 0 : 1),
};
const TAU = 2 * Math.PI;
const wrapWrist = (angle) => angle < -Math.PI ? angle + TAU : angle > Math.PI ? angle - TAU : angle;

export const HERO_CHANNELS = ['bx', 'by', 'lean', 'squash', 'crouch', 'liftF', 'liftB', 'hand', 'off', 'prop',
  'sword', 'back', 'strike', 'reach', 'strike2', 'reach2', 'draw', 'release', 'charge', 'cast', 'kick2', 'trail', 'trail2', 'impact', 'bend',
  'arc', 'arc2', 'whip', 'whip2', 'smear', 'smear2', 'spin', 'flash', 'blade', 'cock', 'bowLift',
  'raiseMain', 'raiseOff'];

/** Value of one channel's keys at time u (0..1). */
function sampleTrack(keys, u, smoothContact = false) {
  if (!keys || !keys.length) return 0;
  if (u <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i];
    if (u <= b[0]) {
      const a = keys[i - 1], span = b[0] - a[0];
      const x = span > 0 ? (u - a[0]) / span : 1;
      // A work stroke accelerates out of its wind-up instead of jumping to
      // full speed as soon as it leaves a held pose.
      const ease = smoothContact && b[2] === 'snap' ? EASE.io : EASE[b[2]] || EASE.io;
      return a[1] + (b[1] - a[1]) * ease(x);
    }
  }
  return keys[keys.length - 1][1];
}

// ---------------- Life-skill clips ----------------
// Mitten-arm angles: 0 hangs down, ~1.5 points at the target, ~3 is overhead.
// Looping clips end where they start; the strike is the 'snap' key at `beat`.
// One crossing lasts less than the 600 ms skill tick, including on chained laps.
const obstacle = (tracks, beat = 0.5) => skill(beat, null, tracks, { dur: 520, loop: false });
/** A tool's impact spark: a pulse at each beat (strength 0..1), drawn at the tool's head. */
function sparkAt(...hits) {
  const keys = [[0, 0]];
  for (const [h, v = 1] of hits) keys.push([h - 0.012, 0, 'lin'], [h, v, 'snap'], [h + 0.05, v * 0.8], [h + 0.13, 0]);
  keys.push([1, 0]);
  return keys;
}
const CLIPS = {
  ...skillMotions,
  // An overhead axe chop into the trunk at chest height: a lift onto the
  // toes, a beat held at the top, the snap down, and a jolt back off the wood
  // as it bites (the spark marks the bite; the tree shakes on the tick).
  woodcut: skill(0.72, 'chips', {
    hand: [[0, 1.3], [0.44, 2.75], [0.56, 2.9, 'out'], [0.72, 1.4, 'snap'], [0.78, 1.62, 'out'], [0.88, 1.3], [1, 1.3]],
    prop: [[0, 0.2], [0.46, -0.5], [0.56, -0.6], [0.72, 0.35, 'snap'], [0.8, 0.1], [1, 0.2]],
    off: [[0, 1.0], [0.44, 1.76], [0.56, 2.25], [0.72, 1.16, 'snap'], [0.79, 1.35, 'out'], [1, 1.0]],
    lean: [[0, 0.02], [0.48, -0.13], [0.56, -0.16], [0.72, 0.17, 'snap'], [0.8, 0.065], [1, 0.02]],
    bx: [[0, 0], [0.48, -1.6], [0.56, -1.8], [0.72, 2.1, 'snap'], [0.79, 0.6, 'out'], [1, 0]],
    by: [[0, 0], [0.5, -1], [0.56, -1.4], [0.72, 0, 'in'], [1, 0]],
    squash: [[0, 0], [0.56, -0.06], [0.73, 0.085, 'snap'], [0.81, .016], [1, 0]],
    liftF: [[0, 0], [0.49, 2.5], [0.7, 0, 'in'], [1, 0]],
    liftB: [[0, 0], [0.70, 0], [0.78, 1.1, 'out'], [0.92, 0, 'in'], [1, 0]],
    impact: sparkAt([0.72]),
  }),
  // A pickaxe brought right over the head and down into the rock, the body
  // following it through; the pick rings off the stone with a jolt.
  mine: skill(0.72, 'sparks', {
    hand: [[0, 1.1], [0.45, 3.0], [0.55, 3.15, 'out'], [0.72, 1.05, 'snap'], [0.77, 1.3, 'out'], [0.86, 1.05], [1, 1.1]],
    prop: [[0, 0.3], [0.55, -0.3], [0.72, 0.5, 'snap'], [0.765, 0.32, 'out'], [0.81, 0.4], [1, 0.3]],
    off: [[0, 0.7], [0.55, 2.4], [0.72, 0.8, 'snap'], [1, 0.7]],
    lean: [[0, 0.06], [0.48, -0.15], [0.55, -0.16], [0.72, 0.22, 'snap'], [0.8, 0.12], [1, 0.06]],
    crouch: [[0, 1], [0.48, -1.5], [0.55, -1.8], [0.72, 3.3, 'snap'], [0.78, 2.65, 'out'], [0.89, 1.36], [1, 1]],
    squash: [[0, 0], [0.55, -0.05], [0.74, 0.1, 'snap'], [0.9, 0], [1, 0]],
    bx: [[0, 0], [0.55, -1], [0.72, 1.2, 'snap'], [0.78, 0.4], [1, 0]],
    liftF: [[0, 0], [0.5, 2], [0.7, 0, 'in'], [1, 0]],
    impact: sparkAt([0.72]),
  }),
  // Fishing is acted in three parts (see fishFrame): a cast, a wait at the
  // water, and a haul that brings the catch in when the game lands a fish.
  // Each wait pose is where its cast ends and its haul starts and ends, so the
  // parts join without a jump. The line, bobber, net, pot and harpoon in flight
  // are drawn by drawFishingGear, timed by the same 0..1 through each part.
  // Rod: the rod swung back over the shoulder, flicked forward to cast (the
  // bobber leaves the tip at 0.47 and lands at 0.8)...
  fish_rod_cast: skill(0.47, null, {
    hand: [[0, 1.35], [0.3, 2.65], [0.36, 2.7], [0.47, 1.55, 'snap'], [0.6, 1.45, 'out'], [1, 1.35]],
    prop: [[0, -0.75], [0.3, -1.45], [0.36, -1.5], [0.47, -0.35, 'snap'], [0.6, -0.5], [1, -0.75]],
    off: [[0, 1.1], [0.3, 1.6], [0.47, 1.0, 'snap'], [1, 1.1]],
    bend: [[0, 0], [0.36, -0.25], [0.47, 0.35, 'snap'], [0.6, -0.1], [0.75, 0], [1, 0]],
    lean: [[0, 0], [0.3, -0.12], [0.47, 0.12, 'snap'], [0.6, 0.08], [1, 0]],
    bx: [[0, 0], [0.3, -1.5], [0.47, 1.5, 'snap'], [1, 0]],
    squash: [[0, 0], [0.3, -0.03], [0.5, 0.05, 'snap'], [0.7, 0], [1, 0]],
    liftF: [[0, 0], [0.25, 2.5], [0.45, 0, 'in'], [1, 0]],
  }, { dur: 800, loop: false }),
  // ...the wait, rod held out with the tip twitching now and then...
  fish_rod: skill(0.33, null, {
    hand: [[0, 1.35], [0.3, 1.37], [0.33, 1.31, 'snap'], [0.4, 1.35], [0.7, 1.38], [1, 1.35]],
    prop: [[0, -0.75], [0.3, -0.75], [0.33, -0.68, 'snap'], [0.42, -0.75], [0.72, -0.72], [0.75, -0.78, 'snap'], [0.85, -0.75], [1, -0.75]],
    bend: [[0, 0], [0.3, 0], [0.33, 0.12, 'snap'], [0.45, 0], [1, 0]],
    off: [[0, 1.1], [1, 1.1]],
    squash: [[0, 0], [0.5, 0.015], [1, 0]],
  }, { dur: 1600 }),
  // ...and the bite: the rod is dragged down and bows (0.08), the hero
  // strikes, yanking it up (0.26), reels in, and the fish flips out (0.42-0.82).
  fish_rod_reel: skill(0.26, null, {
    hand: [[0, 1.35], [0.08, 1.15, 'snap'], [0.16, 1.2], [0.26, 2.05, 'snap'], [0.36, 1.85], [0.42, 1.95], [0.5, 1.8], [0.62, 1.9], [1, 1.35]],
    prop: [[0, -0.75], [0.08, -0.55, 'snap'], [0.26, -1.25, 'snap'], [0.62, -1.1], [1, -0.75]],
    bend: [[0, 0], [0.08, 0.8, 'snap'], [0.18, 0.7], [0.26, 1, 'snap'], [0.45, 0.8], [0.55, 0.15, 'out'], [0.7, 0], [1, 0]],
    off: [[0, 1.1], [0.08, 1.0], [0.26, 1.7, 'snap'], [0.36, 1.3], [0.42, 1.6], [0.5, 1.3], [0.62, 1.5], [1, 1.1]],
    lean: [[0, 0], [0.08, 0.14, 'snap'], [0.18, 0.1], [0.26, -0.16, 'snap'], [0.55, -0.1], [1, 0]],
    bx: [[0, 0], [0.08, 1.1, 'snap'], [0.18, .75], [0.26, -1.9, 'snap'], [0.42, -1.55], [0.64, -.5], [1, 0]],
    crouch: [[0, 0], [0.10, 1.45], [0.18, 1.7], [0.26, -.35, 'snap'], [0.42, .45], [0.64, .18], [1, 0]],
    liftF: [[0, 0], [0.22, 0], [0.34, 1.4, 'out'], [0.51, 0], [1, 0]],
  }, { dur: 1000, loop: false }),
  // Net: swung back low and flung out (it leaves the hand at 0.5, opening in
  // the air, and lands spread on the water at 0.8)...
  fish_net_cast: skill(0.5, null, {
    hand: [[0, 1.4], [0.36, -0.5], [0.38, -0.55], [0.5, 2.1, 'snap'], [0.62, 1.9, 'out'], [1, 1.4]],
    off: [[0, 1.1], [0.36, 0.6], [0.5, 1.7, 'snap'], [1, 1.1]],
    lean: [[0, 0], [0.36, -0.14], [0.5, 0.16, 'snap'], [0.65, 0.08], [1, 0.02]],
    bx: [[0, 0], [0.36, -2], [0.5, 2, 'snap'], [1, 0]],
    crouch: [[0, 0], [0.36, 2], [0.5, -0.5, 'snap'], [1, 1]],
    liftB: [[0, 0], [0.45, 0], [0.55, 2.5, 'snap'], [0.7, 0], [1, 0]],
  }, { dur: 900, loop: false }),
  // ...the wait, holding the rope while it sinks...
  fish_net: skill(0.5, null, {
    hand: [[0, 1.4], [0.5, 1.48], [1, 1.4]], off: [[0, 1.1], [0.5, 1.05], [1, 1.1]],
    crouch: [[0, 1], [1, 1]], lean: [[0, 0.02], [1, 0.02]],
  }, { dur: 1400 }),
  // ...and the haul: hand over hand as it closes (to 0.45), then heaved out
  // and back into the hands (0.78), the fish flipping out of it.
  fish_net_haul: skill(0.48, null, {
    hand: [[0, 1.4], [0.12, 1.0, 'snap'], [0.2, 1.6], [0.3, 1.0, 'snap'], [0.38, 1.6], [0.48, 2.4, 'snap'], [0.62, 2.2], [0.8, 1.6], [1, 1.4]],
    off: [[0, 1.1], [0.12, 1.6], [0.2, 0.9, 'snap'], [0.3, 1.6], [0.38, 0.9, 'snap'], [0.48, 2.1, 'snap'], [0.8, 1.3], [1, 1.1]],
    lean: [[0, 0.02], [0.12, -0.1, 'snap'], [0.38, -0.08], [0.48, -0.16, 'snap'], [0.7, -0.05], [1, 0]],
    crouch: [[0, 1], [0.25, 2], [0.40, 3.35], [0.48, .65, 'snap'], [0.58, .4], [0.78, .8], [1, 0]],
    bx: [[0, 0], [0.16, -.4], [0.40, .95], [0.48, -1.8, 'snap'], [0.65, -1.15], [1, 0]],
    by: [[0, 0], [0.43, 0], [0.53, -1.3, 'out'], [0.77, 0], [1, 0]],
  }, { dur: 1000, loop: false }),
  // Lobster pot: swung out on its rope (it leaves the hands at 0.42, hits the
  // water at 0.62) and let down...
  fish_cage_lower: skill(0.42, null, {
    hand: [[0, 1.3], [0.3, 1.4], [0.42, 1.9, 'snap'], [0.6, 1.3], [1, 1.05]],
    off: [[0, 1.2], [0.3, 1.3], [0.42, 1.7, 'snap'], [0.6, 1.0], [1, 0.9]],
    lean: [[0, 0], [0.3, -0.06], [0.42, 0.14, 'snap'], [1, 0.08]],
    bx: [[0, 0], [0.3, -1], [0.42, 1.5, 'snap'], [1, 0]],
    crouch: [[0, 0], [0.3, 1], [0.42, -0.5, 'snap'], [1, 2]],
  }, { dur: 1000, loop: false }),
  // ...the wait, crouched with the rope in hand...
  fish_cage: skill(0.5, null, {
    hand: [[0, 1.05], [0.5, 1.12], [1, 1.05]], off: [[0, 0.9], [0.5, 0.95], [1, 0.9]],
    crouch: [[0, 2], [1, 2]], lean: [[0, 0.08], [1, 0.08]],
  }, { dur: 1600 }),
  // ...and hauled up hand over hand (it breaks the surface by 0.5), heaved
  // out and back into the hands by 0.82.
  fish_cage_raise: skill(0.62, null, {
    hand: [[0, 1.05], [0.1, 1.9, 'snap'], [0.2, 1.0], [0.3, 1.9, 'snap'], [0.4, 1.0], [0.5, 1.9, 'snap'], [0.62, 2.3], [0.78, 1.5], [1, 1.3]],
    off: [[0, 0.9], [0.1, 1.0], [0.2, 1.9, 'snap'], [0.3, 1.0], [0.4, 1.9, 'snap'], [0.5, 1.1], [0.62, 2.1], [0.78, 1.4], [1, 1.2]],
    crouch: [[0, 2], [0.32, 2.8], [0.51, 3.7], [0.62, .45, 'snap'], [0.75, .75], [1, 0]],
    lean: [[0, 0.08], [0.41, .12], [0.51, .14], [0.62, -.17, 'snap'], [0.76, -.12], [1, 0]],
    bx: [[0, 0], [0.51, .85], [0.64, -2.15, 'out'], [0.81, -1.35], [1, 0]],
    by: [[0, 0], [0.57, 0], [0.67, -1.3, 'out'], [0.84, 0], [1, 0]],
  }, { dur: 1000, loop: false }),
  // Harpoon: raised high and aimed down at the water, swaying with the swell...
  fish_harpoon: skill(0.5, null, {
    hand: [[0, 2.5], [0.5, 2.56], [1, 2.5]], prop: [[0, 1.45], [0.5, 1.4], [1, 1.45]],
    off: [[0, 1.6], [0.5, 1.55], [1, 1.6]],
    crouch: [[0, 1], [0.5, 1.4], [1, 1]], lean: [[0, -0.03], [1, -0.03]],
  }, { dur: 1500 }),
  // ...then drawn back and thrown (it leaves the hand at 0.3 and strikes at
  // 0.4), and pulled back in on its line with the catch (0.6-0.86).
  fish_harpoon_throw: skill(0.3, null, {
    hand: [[0, 2.5], [0.22, 2.95], [0.3, 1.5, 'snap'], [0.45, 1.35], [0.55, 1.4], [0.62, 0.8, 'snap'], [0.7, 1.3], [0.76, 0.8, 'snap'], [0.88, 2.3], [1, 2.5]],
    prop: [[0, 1.45], [0.22, 1.25], [0.3, 0.3, 'snap'], [0.85, 0.6], [0.9, 1.4], [1, 1.45]],
    off: [[0, 1.6], [0.22, 1.9], [0.3, 1.0, 'snap'], [0.55, 1.2], [0.62, 1.7, 'snap'], [0.7, 1.0], [0.76, 1.7, 'snap'], [0.88, 1.5], [1, 1.6]],
    lean: [[0, -0.03], [0.22, -0.15], [0.3, 0.2, 'snap'], [0.45, 0.12], [0.62, -0.1, 'snap'], [0.8, -0.08], [1, -0.03]],
    bx: [[0, 0], [0.22, -2], [0.3, 3, 'snap'], [0.45, 2], [0.62, -1], [1, 0]],
    crouch: [[0, 1], [0.22, 1.5], [0.3, -0.5, 'snap'], [0.5, 0.5], [1, 1]],
    liftF: [[0, 0], [0.2, 2.5], [0.3, 0, 'in'], [1, 0]],
    liftB: [[0, 0], [0.28, 0], [0.34, 2, 'snap'], [0.5, 0], [1, 0]],
  }, { dur: 1000, loop: false }),
  // Lower the food to the heat, place it flat, then draw the empty hand back.
  cook: skill(.66, 'puff', {
    hand: [[0, .68], [.24, 1.26], [.44, 1.40], [.66, 1.07, 'out'], [.73, 1.16], [.86, 1.47], [1, .68]],
    prop: [[0, .10], [.44, -.15], [.66, .13, 'out'], [.70, .13], [1, .10]],
    off: [[0, .42], [.34, .82], [.61, .74], [.78, .41], [1, .42]],
    crouch: [[0, .55], [.32, 1.70], [.65, 3.6], [.73, 3.4], [1, .55]],
    bx: [[0, 0], [.36, .62], [.66, 1.6], [.78, .71], [1, 0]],
    lean: [[0, .02], [.35, .096], [.66, .18], [.74, .14], [1, .02]],
  }, { dur: 860, loop: false, upright: true, releaseProp: .69 }),
  // Support the pot near the chest. The other hand makes two strokes, with
  // a slight tilt to fold the ingredients back down before the pot settles.
  stir: skill(0.7, 'puff', {
    hand: [[0, .77], [.25, 1.20], [.41, 1.28], [.56, 1.25], [.70, 1.33], [.81, 1.19], [1, .77]],
    off: [[0, .59], [.23, 1.32], [.34, 1.96], [.43, 1.10], [.58, 1.94], [.70, 1.14], [.82, .94], [1, .59]],
    prop: [[0, 0], [.36, -.13], [.50, .065], [.64, -.12], [.72, .16], [.82, -.035], [1, 0]],
    bx: [[0, 0], [.32, .43], [.51, .1], [.70, .72], [1, 0]],
    crouch: [[0, .45], [.36, 1.4], [.58, 1.36], [.72, 1.83], [1, .45]],
    lean: [[0, .04], [.33, .13], [.48, .11], [.70, .16], [.82, .05], [1, .04]],
  }, { dur: 940, loop: false, upright: true }),
  // The smith's rhythm on the anvil: a light tap to set the piece, then the
  // heavy blow on the tick, each throwing sparks off the hot metal.
  smith: skill(0.72, 'anvil', {
    hand: [[0, 1.0], [0.18, 1.75], [0.3, 1.0, 'snap'], [0.35, 1.2, 'out'], [0.55, 2.6], [0.6, 2.65], [0.72, 0.95, 'snap'], [0.78, 1.2, 'out'], [1, 1.0]],
    prop: [[0, 0.2], [0.18, -0.1], [0.3, 0.3, 'snap'], [0.55, -0.45], [0.72, 0.4, 'snap'], [1, 0.2]],
    off: [[0, 1.2], [0.17, 1.36], [0.30, 1.12, 'snap'], [0.50, 1.27], [0.72, 1.06, 'snap'], [0.80, 1.31, 'out'], [1, 1.2]],
    lean: [[0, 0.05], [0.3, 0.08, 'snap'], [0.55, -0.10], [0.72, 0.16, 'snap'], [0.82, 0.085], [1, 0.05]],
    crouch: [[0, .45], [.30, 1.17, 'snap'], [.55, .05], [.72, 2.18, 'snap'], [.82, 1.2, 'out'], [1, .45]],
    by: [[0, 0], [0.55, -1], [0.72, 0, 'in'], [1, 0]],
    squash: [[0, 0], [0.31, 0.02, 'snap'], [0.4, 0], [0.74, 0.07, 'snap'], [0.88, 0], [1, 0]],
    impact: sparkAt([0.3, 0.5], [0.72]),
  }),
  // Ore pushed into the furnace mouth (smelting is one batch, so one push).
  smelt: skill(0.6, 'puff', {
    hand: [[0, 0.4], [0.4, 1.2], [0.6, 1.75, 'snap'], [1, 0.4]],
    off: [[0, 0.3], [0.4, 1.1], [0.6, 1.6, 'snap'], [1, 0.3]],
    lean: [[0, 0], [0.4, -0.05], [0.6, 0.16, 'snap'], [1, 0]],
    bx: [[0, 0], [0.6, 2, 'snap'], [1, 0]],
  }, { dur: 900, loop: false, upright: true }),
  // Chisel taps at a gem held in the other hand.
  craft: skill(0.7, 'glint', {
    hand: [[0, 1.15], [0.55, 1.45], [0.7, 1.0, 'snap'], [1, 1.15]],
    prop: [[0, 0.1], [0.7, 0.3, 'snap'], [1, 0.1]],
    off: [[0, 1.3], [0.7, 1.25], [0.76, 1.35, 'out'], [1, 1.3]],
    crouch: [[0, 1], [1, 1]],
    lean: [[0, 0.1], [0.55, 0.06], [0.7, 0.14, 'snap'], [1, 0.1]],
    impact: sparkAt([0.7, 0.6]),
  }),
  // A knife drawn along the stave, shavings curling off.
  fletch: skill(0.7, 'shavings', {
    hand: [[0, .73], [.22, 1.37], [.45, 1.83], [.57, 1.78], [.70, .92, 'snap'], [.82, 1.13, 'out'], [1, .73]],
    prop: [[0, .22], [.32, .46], [.56, .04], [.70, .76, 'snap'], [.82, .51], [1, .22]],
    off: [[0, .69], [.26, 1.41], [.56, 1.44], [.70, 1.33], [.85, 1.42], [1, .69]],
    crouch: [[0, .40], [.37, 1.30], [.59, 1.55], [.70, 2.45], [.86, .92], [1, .40]],
    lean: [[0, .04], [.42, .12], [.56, .105], [.70, .17], [.82, .11], [1, .04]],
    bx: [[0, 0], [.57, .8], [.70, -.50, 'out'], [1, 0]],
  }, { dur: 860, loop: false }),
  // Crouched low over the logs, striking the tinderbox twice (a spark each
  // time; the second catches), then leaning in to blow the flame up.
  firemake: skill(0.7, 'embers', {
    hand: [[0, 0.9], [0.18, 1.3], [0.28, 0.6, 'snap'], [0.4, 1.1], [0.58, 1.3], [0.7, 0.55, 'snap'], [0.85, 0.8], [1, 0.9]],
    prop: [[0, 0], [0.28, 0.3, 'snap'], [0.4, 0], [0.7, 0.35, 'snap'], [1, 0]],
    off: [[0, 0.7], [0.28, 0.85], [0.4, 0.7], [0.7, 0.9], [1, 0.7]],
    crouch: [[0, 5], [0.7, 5], [0.82, 6], [1, 5]],
    lean: [[0, 0.15], [0.7, 0.15], [0.82, 0.26], [0.92, 0.22], [1, 0.15]],
    squash: [[0, 0], [0.75, 0], [0.82, -0.05], [0.92, 0.03], [1, 0]],
    impact: sparkAt([0.28, 0.6], [0.7]),
  }, { upright: true }),
  // Grind the herbs and tip the mortar just past level so the mixture pours.
  herb: skill(.74, 'leafbits', {
    hand: [[0, .76], [.24, 1.12], [.36, 1.25], [.49, 1.16], [.61, 1.38], [.74, 1.45], [.86, 1.34], [1, .76]],
    off: [[0, .52], [.25, 1.40], [.36, 1.72], [.49, 1.08], [.60, 1.66], [.74, 1.07], [.83, .77], [1, .52]],
    bx: [[0, 0], [.27, .65], [.42, .19], [.60, .58], [.74, 1.20], [1, 0]],
    prop: [[0, 0], [.28, -.10], [.42, .036], [.58, -.18], [.74, .86, 'out'], [.80, .88], [.93, .05], [1, 0]],
    crouch: [[0, .38], [.30, 2.0], [.58, 2.31], [.75, 2.95], [.85, 1.79], [1, .38]],
    lean: [[0, .03], [.35, .14], [.60, .12], [.74, .187], [1, .03]],
  }, { dur: 970, loop: false, upright: true }),
  // Crouched by a trap, edging in on tiptoe, a hand lifted for quiet, then
  // reaching in to check the snare.
  hunt: skill(0.7, 'grass', {
    hand: [[0, 0.6], [0.5, 1.1], [0.7, 0.4, 'snap'], [1, 0.6]],
    off: [[0, 0.5], [0.3, 1.6], [0.55, 1.5], [0.7, 0.6], [1, 0.5]],
    crouch: [[0, 5], [0.3, 4], [0.55, 4.5], [0.7, 6, 'snap'], [1, 5]],
    lean: [[0, 0.15], [0.3, 0.08], [0.55, 0.1], [0.7, 0.22, 'snap'], [1, 0.15]],
    bx: [[0, 0], [0.3, -0.8], [0.55, -0.6], [0.7, 1.2, 'snap'], [1, 0]],
    liftF: [[0, 0], [0.15, 1.5], [0.3, 0], [1, 0]], liftB: [[0, 0], [0.35, 0], [0.45, 1.5], [0.55, 0], [1, 0]],
  }, { upright: true }),
  // Pull through the water, then reach down to the reef on the gather beat.
  dive: skill(0.7, 'splash', {
    hand: [[0, 1.35], [0.24, 2.05], [0.44, 1.15], [0.7, 0.55, 'snap'], [0.86, 1.05], [1, 1.35]],
    off: [[0, 0.75], [0.28, 0.3], [0.48, 1.7], [0.7, 1.3], [1, 0.75]],
    crouch: [[0, 3.5], [0.42, 6], [0.7, 7.5], [1, 3.5]],
    lean: [[0, 0.18], [0.42, 0.22], [0.7, 0.32], [1, 0.18]],
    bx: [[0, 0], [0.42, 1.5], [0.7, 3], [1, 0]],
  }),
  dive_surface: skill(0.5, null, {
    hand: [[0, 0.75], [0.3, 0.9], [0.6, 0.82], [1, 0.75]],
    off: [[0, 0.6], [0.3, 0.78], [0.6, 0.72], [1, 0.6]],
    crouch: [[0, 2.5], [0.3, 1], [0.6, 2], [1, 2.5]],
    squash: [[0, 0], [0.3, -0.04], [0.62, 0.025], [1, 0]],
    lean: [[0, 0.09], [0.3, -0.02], [0.62, 0.06], [1, 0.09]],
  }, { dur: 1000 }),
  // The off hand steadies the find while the brush makes two small passes.
  restore: skill(0.7, 'clods', {
    hand: [[0, 1.12], [0.18, 1.42], [0.32, 1.0, 'out'], [0.58, 1.48], [0.7, 1.02, 'out'], [1, 1.12]],
    off: [[0, 1.36], [0.5, 1.43], [1, 1.36]],
    prop: [[0, 0.1], [0.18, -0.15], [0.32, 0.42], [0.58, -0.2], [0.7, 0.45], [1, 0.1]],
    crouch: [[0, 2], [0.35, 2.5], [0.72, 3], [1, 2]],
    lean: [[0, 0.12], [0.34, 0.16], [0.72, 0.18], [1, 0.12]],
  }),
  excavate: skill(0.72, 'clods', {
    hand: [[0, 0.65], [0.18, 1.1], [0.32, 0.35, 'out'], [0.54, 1.15], [0.72, 0.32, 'snap'], [0.88, 0.9], [1, 0.65]],
    off: [[0, 0.7], [0.4, 0.75], [0.72, 0.92], [1, 0.7]],
    prop: [[0, 0.08], [0.32, 0.4], [0.54, 0.05], [0.72, 0.52, 'snap'], [1, 0.08]],
    crouch: [[0, 4.5], [0.32, 5.1], [0.72, 5.8, 'snap'], [1, 4.5]],
    lean: [[0, 0.15], [0.32, 0.24], [0.54, 0.16], [0.72, 0.28, 'snap'], [1, 0.15]],
  }),
  // Shift the log onto the saw bed, then lean into the feed on settled feet.
  saw: skill(.67, 'shavings', {
    hand: [[0, .79], [.27, 1.42], [.42, 1.43], [.67, 1.66, 'out'], [.76, 1.60], [.89, 1.04], [1, .79]],
    off: [[0, .61], [.31, 1.36], [.46, 1.40], [.67, 1.53, 'out'], [.77, 1.52], [1, .61]],
    prop: [[0, .19], [.34, .75], [.59, .66], [.72, .66], [1, .19]],
    bx: [[0, 0], [.32, -.76], [.49, .6], [.67, 2.4, 'out'], [.76, 1.8], [1, 0]],
    lean: [[0, .035], [.32, -.065], [.47, .112], [.67, .19], [.78, .12], [1, .035]],
    crouch: [[0, .55], [.29, 1.65], [.46, .87], [.67, 2.2], [.82, 1.35], [1, .55]],
  }, { dur: 925, loop: false, upright: true, releaseProp: .74 }),
  // Set the clay low at the kiln mouth and retreat from the heat.
  kiln: skill(.66, 'puff', {
    hand: [[0, .55], [.31, 1.27], [.47, 1.36], [.66, 1.12, 'out'], [.75, 1.24], [1, .55]],
    off: [[0, .45], [.36, 1.16], [.64, 1.10], [.70, .90], [1, .45]],
    prop: [[0, .03], [.36, -.09], [.65, .10], [.76, .09], [1, .03]],
    crouch: [[0, .25], [.40, 2.7], [.66, 4.15], [.73, 3.9], [1, .25]],
    lean: [[0, .02], [.43, .14], [.66, .21], [.76, .10], [1, .02]],
    bx: [[0, 0], [.42, .7], [.66, 1.55], [.79, -.28], [1, 0]],
  }, { dur: 880, loop: false, upright: true, releaseProp: .70 }),
  build: skill(0.72, 'shavings', {
    hand: [[0, 1.05], [0.26, 1.43], [0.36, 1.05, 'snap'], [0.58, 1.84], [0.72, 0.95, 'snap'], [1, 1.05]],
    off: [[0, 1.28], [0.36, 1.28], [0.72, 1.13], [1, 1.28]],
    prop: [[0, 0.25], [0.26, -0.12], [0.36, 0.52, 'snap'], [0.58, -0.36], [0.72, 0.6, 'snap'], [1, 0.25]],
    crouch: [[0, 1.5], [0.58, 0.8], [0.72, 2.3, 'snap'], [1, 1.5]],
    lean: [[0, 0.06], [0.58, -0.05], [0.72, 0.13], [1, 0.06]],
  }),
  // Set the dish on the counter, leaving it there as the hands draw back.
  serve: skill(0.62, null, {
    hand: [[0, 0.7], [0.25, 1.18], [0.62, 1.75, 'out'], [0.68, 1.75], [1, 0.7]],
    off: [[0, 0.6], [0.25, 1.08], [0.62, 1.6, 'out'], [0.68, 1.6], [1, 0.6]],
    bx: [[0, 0], [0.62, 1.7, 'out'], [0.68, 1.7], [1, 0]],
    lean: [[0, 0], [0.62, 0.15, 'out'], [0.68, 0.15], [1, 0]],
  }, { dur: 780, loop: false, upright: true, releaseProp: 0.68 }),
  // Reach over the counter and pull the score down towards the waist.
  stall: skill(.48, null, {
    hand: [[0, .24], [.19, .75], [.48, 1.85], [.54, 1.8], [.79, .32], [1, .24]],
    off: [[0, .16], [.50, .29], [1, .16]],
    lean: [[0, 0], [.48, .13], [.56, .10], [.83, 0], [1, 0]],
    bx: [[0, 0], [.48, 1.5], [.57, 1.3], [.87, 0], [1, 0]],
    impact: sparkAt([.48, .85]),
  }, { dur: 480, loop: false, theft: true }),
  // Dip to pocket height, take the purse, and tuck it close before straightening.
  pickpocket: skill(.46, null, {
    hand: [[0, .20], [.19, .34], [.46, 1.23], [.53, 1.27], [.78, .28], [1, .20]],
    off: [[0, .16], [.46, .07], [1, .16]],
    crouch: [[0, 0], [.42, 1.5], [.56, 1.5], [.88, 0], [1, 0]],
    lean: [[0, 0], [.46, .11], [.58, .08], [.86, 0], [1, 0]],
    bx: [[0, 0], [.46, 1.4], [.55, 1.2], [.88, 0], [1, 0]],
    impact: sparkAt([.46, .85]),
  }, { dur: 430, loop: false, theft: true }),
  // Farming: dig a hole, plant a seed in it, or pull the crop up.
  // (Digging is two scoops, hands taking turns, the soil flung back.)
  farm_dig: skill(0.6, 'clods', {
    hand: [[0, 0.4], [0.25, 1.3], [0.38, 0.2, 'snap'], [0.48, 1.2], [0.6, 0.1, 'snap'], [0.72, -0.4, 'out'], [1, 0.4]],
    off: [[0, 0.3], [0.25, 0.4], [0.32, 1.3], [0.45, 0.2, 'snap'], [0.6, 1.0], [1, 0.3]],
    crouch: [[0, 0], [0.2, 5], [0.38, 6, 'snap'], [0.48, 5], [0.6, 6, 'snap'], [0.85, 5], [1, 0]],
    lean: [[0, 0], [0.2, 0.15], [0.38, 0.22, 'snap'], [0.48, 0.15], [0.6, 0.22, 'snap'], [0.85, 0.15], [1, 0]],
  }, { dur: 900, loop: false }),
  farm_plant: skill(0.6, 'clods', {
    hand: [[0, 0.5], [0.4, 1.0], [0.6, 0.2, 'snap'], [1, 0.5]],
    off: [[0, 0.3], [1, 0.3]],
    crouch: [[0, 0], [0.25, 6], [0.85, 6], [1, 0]],
    lean: [[0, 0], [0.25, 0.18], [0.85, 0.18], [1, 0]],
  }, { dur: 900, loop: false, upright: true, releaseProp: 0.6 }),
  // (Harvesting: two tugs on the stalk, then it gives and is lifted high.)
  farm_harvest: skill(0.7, 'leafbits', {
    hand: [[0, 0.3], [0.3, 0.2], [0.4, 0.55, 'snap'], [0.48, 0.2], [0.56, 0.6, 'snap'], [0.62, 0.2], [0.7, 2.4, 'snap'], [1, 1.2]],
    off: [[0, 0.3], [0.3, 0.25], [0.4, 0.5, 'snap'], [0.48, 0.25], [0.56, 0.55, 'snap'], [0.62, 0.25], [0.7, 2.0, 'snap'], [1, 1.0]],
    crouch: [[0, 0], [0.3, 5], [0.4, 4, 'snap'], [0.48, 5.5], [0.56, 4, 'snap'], [0.62, 6], [0.7, 1, 'snap'], [1, 0]],
    lean: [[0, 0], [0.3, 0.16], [0.4, 0.05, 'snap'], [0.48, 0.16], [0.56, 0.04, 'snap'], [0.62, 0.18], [0.7, -0.15, 'snap'], [1, 0]],
    by: [[0, 0], [0.66, 0], [0.74, -2, 'out'], [0.86, 0, 'in'], [1, 0]],
  }, { dur: 900, loop: false, upright: true, takeProp: 0.7 }),
  // Agility, by kind of obstacle.
  agility_balance: obstacle({
    // Arms out wide, see-sawing against the wobble.
    hand: [[0, 1.7], [0.25, 1.95], [0.5, 1.5], [0.75, 1.85], [1, 1.7]], off: [[0, -1.5], [0.25, -1.25], [0.5, -1.75], [0.75, -1.35], [1, -1.5]],
    lean: [[0, 0.1], [0.5, -0.1], [1, 0.1]],
    liftF: [[0, 0], [0.25, 2], [0.5, 0], [1, 0]], liftB: [[0, 0], [0.5, 0], [0.75, 2], [1, 0]],
  }),
  agility_climb: obstacle({
    hand: [[0, 2.9], [0.5, 2.3], [1, 2.9]], off: [[0, 2.3], [0.5, 2.9], [1, 2.3]],
    by: [[0, 0], [0.25, -2], [0.5, 0], [0.75, -2], [1, 0]],
    liftF: [[0, 3], [0.5, 0], [1, 3]], liftB: [[0, 0], [0.5, 3], [1, 0]],
  }),
  agility_stairs: obstacle({
    hand: [[0, 0.9], [0.32, 1.4], [0.7, 0.65], [1, 0.9]],
    off: [[0, 0.7], [0.32, 0.45], [0.7, 1.3], [1, 0.7]],
    lean: [[0, 0.08], [0.28, 0.16], [0.72, 0.13], [1, 0]],
    by: [[0, 0], [0.3, -3], [0.48, -1], [0.72, -4], [1, 0]],
    liftF: [[0, 0], [0.3, 4], [0.48, 0], [1, 0]],
    liftB: [[0, 0], [0.48, 0], [0.72, 4], [1, 0]],
  }),
  agility_rope: obstacle({
    hand: [[0, 3.0], [1, 3.0]], off: [[0, 2.8], [1, 2.8]],
    lean: [[0, 0.25], [0.5, -0.25], [1, 0.25]], bx: [[0, 3], [0.5, -3], [1, 3]], by: [[0, -3], [0.5, -4], [1, -3]],
    liftF: [[0, 3], [1, 3]], liftB: [[0, 3], [1, 3]],
  }),
  agility_ledge: obstacle({
    hand: [[0, 1.9], [1, 1.9]], off: [[0, 1.9], [1, 1.9]],
    lean: [[0, -0.05], [1, -0.05]], bx: [[0, 0], [0.5, 1.5], [1, 0]],
    liftF: [[0, 0], [0.25, 2], [0.5, 0], [1, 0]], liftB: [[0, 0], [0.5, 0], [0.75, 2], [1, 0]],
  }),
  agility_zip: obstacle({
    hand: [[0, 3.1], [1, 3.1]], off: [[0, 3.0], [1, 3.0]],
    lean: [[0, 0.12], [1, 0.12]], by: [[0, -3], [0.5, -4], [1, -3]],
    liftF: [[0, 4], [1, 4]], liftB: [[0, 3], [1, 3]],
  }),
  agility_jump: obstacle({
    hand: [[0, 0.5], [0.4, 0.2], [0.6, 2.6, 'snap'], [0.9, 0.6], [1, 0.5]],
    off: [[0, 0.4], [0.4, 0.1], [0.6, 2.4, 'snap'], [0.9, 0.5], [1, 0.4]],
    // A deep crouch, a spring off both feet, feet tucked at the top of the
    // arc, and a squash on landing.
    crouch: [[0, 0], [0.4, 5], [0.55, -2, 'snap'], [0.83, -1], [0.94, 3, 'snap'], [1, 1.1]],
    by: [[0, 0], [0.55, 0], [0.71, -11, 'out'], [0.88, 0, 'in'], [1, 0]],
    squash: [[0, 0], [0.4, 0.08], [0.55, -0.1, 'snap'], [0.7, 0], [0.9, 0.12, 'snap'], [1, 0]],
    lean: [[0, 0], [0.4, 0.12], [0.55, -0.05], [0.72, 0.08], [0.9, 0.12], [1, 0]],
    liftF: [[0, 0], [0.55, 1], [0.68, 5], [0.85, 0], [1, 0]], liftB: [[0, 0], [0.55, 1], [0.68, 5], [0.85, 0], [1, 0]],
  }, 0.55),
  agility_hop: obstacle({
    // Two short hops, using opposite feet on the stones.
    hand: [[0, 0.7], [0.27, 1.8], [0.48, 0.8], [0.7, 1.7], [1, 0.7]],
    off: [[0, 0.6], [0.27, 1.1], [0.48, 0.6], [0.7, 1.4], [1, 0.6]],
    by: [[0, 0], [0.14, 0], [0.3, -6, 'out'], [0.48, 0, 'in'], [0.68, -6, 'out'], [0.88, 0, 'in'], [1, 0]],
    crouch: [[0, 0], [0.13, 2], [0.3, 0], [0.48, 2.8], [0.68, 0], [0.88, 2.2], [1, 0]],
    liftF: [[0, 0], [0.28, 4], [0.48, 0], [1, 0]],
    liftB: [[0, 0], [0.48, 0], [0.68, 4], [1, 0]],
  }),
  agility_slide: obstacle({
    // Sit back with heels out, then plant them to stand at the bottom.
    hand: [[0, 0.65], [0.24, -0.55], [0.72, -0.4], [1, 0.45]],
    off: [[0, 0.6], [0.24, -0.3], [0.72, -0.25], [1, 0.4]],
    crouch: [[0, 0], [0.24, 8], [0.72, 8], [0.88, 3], [1, 0]],
    lean: [[0, 0], [0.24, -0.36], [0.72, -0.28], [1, 0]],
    squash: [[0, 0], [0.24, 0.15], [0.72, 0.11], [1, 0]],
    bx: [[0, 0], [0.24, 0], [0.72, 5, 'in'], [1, 0]],
    liftF: [[0, 0], [0.24, 4], [0.68, 3], [0.88, 0], [1, 0]],
  }),
  agility_portal: obstacle({
    // Lead with both hands and tip forward before landing on the other side.
    hand: [[0, 0.5], [0.22, 0.7], [0.48, 2.4, 'snap'], [0.74, 2.65], [1, 0.65]],
    off: [[0, 0.45], [0.22, 0.6], [0.48, 2.3, 'snap'], [0.74, 2.55], [1, 0.6]],
    lean: [[0, 0], [0.22, -0.08], [0.52, 0.72, 'in'], [0.7, 0.82], [1, 0]],
    by: [[0, 0], [0.27, 0], [0.5, -7, 'out'], [0.74, 4, 'in'], [1, 0]],
    bx: [[0, 0], [0.25, -1.6], [0.58, 6, 'snap'], [0.76, 7], [1, 0]],
    crouch: [[0, 0], [0.23, 4], [0.48, 0, 'snap'], [0.82, 4], [1, 0]],
    liftF: [[0, 0], [0.5, 4], [0.74, 4], [1, 0]],
    liftB: [[0, 0], [0.5, 5], [0.74, 5], [1, 0]],
  }),
  // Kneeling at the monument (or the statue) with hands together.
  pray: skill(0.5, 'holy', {
    hand: [[0, 0.3], [0.25, 1.3], [0.85, 1.3], [1, 0.3]], off: [[0, 0.3], [0.25, 1.25], [0.85, 1.25], [1, 0.3]],
    crouch: [[0, 0], [0.25, 6], [0.85, 6], [1, 0]],
    lean: [[0, 0], [0.25, 0.14], [0.85, 0.14], [1, 0]],
  }, { dur: 1400, loop: false }),
  rest: skill(0.5, null, {
    hand: [[0, 0.35], [0.24, 0.65], [0.74, 0.6], [1, 0.35]],
    off: [[0, 0.24], [0.24, 0.45], [0.74, 0.4], [1, 0.24]],
    crouch: [[0, 0], [0.24, 5.6], [0.76, 5.6], [1, 0]],
    lean: [[0, 0], [0.23, 0.1], [0.5, -0.07], [0.76, -0.04], [1, 0]],
    squash: [[0, 0], [0.4, -0.03], [0.71, 0.015], [1, 0]],
  }, { dur: 1200, loop: false }),
  // Bones laid in the ground, or raised up as an offering.
  bury: skill(0.6, 'clods', {
    hand: [[0, 0.4], [0.35, 1.0], [0.6, 0.3, 'snap'], [1, 0.4]], off: [[0, 0.3], [0.35, 0.8], [1, 0.3]],
    crouch: [[0, 0], [0.35, 5], [0.8, 5], [1, 0]],
    lean: [[0, 0], [0.35, 0.16], [0.8, 0.16], [1, 0]],
  }, { dur: 900, loop: false, upright: true, releaseProp: 0.6 }),
  offer: skill(0.55, 'holy', {
    hand: [[0, 0.4], [0.5, 2.4], [0.65, 2.2], [1, 0.4]], off: [[0, 0.3], [0.5, 2.3], [0.65, 2.1], [1, 0.3]],
    by: [[0, 0], [0.5, -1.5], [1, 0]],
    lean: [[0, 0], [0.5, -0.08], [1, 0]],
  }, { dur: 1100, loop: false, upright: true, releaseProp: 0.55 }),
  // Standing still: a slow, small sway on top of the rig's own breathing.
  idle: { dur: 3200, loop: true, tracks: {
    squash: [[0, 0], [0.5, 0.015], [1, 0]],
    sword: [[0, 0], [0.5, 0.05], [1, 0]], back: [[0, 0], [0.5, -0.06], [1, 0]],
    lean: [[0, 0], [0.5, -0.012], [1, 0]],
  } },
  walk: { dur: 1000, loop: true, tracks: {} },
  // Level up: a hop with the weapon held high.
  cheer: { dur: 1000, loop: false, tracks: {
    crouch: [[0, 0], [0.15, 3], [0.3, -1, 'snap'], [0.7, 0], [1, 0]],
    by: [[0, 0], [0.3, 0], [0.45, -7, 'out'], [0.62, 0, 'in'], [1, 0]],
    squash: [[0, 0], [0.15, 0.06], [0.3, -0.06], [0.6, 0], [0.66, 0.08, 'snap'], [0.8, 0], [1, 0]],
    sword: [[0, 0], [0.3, -1.0, 'snap'], [0.8, -1.0], [1, 0]],
    back: [[0, 0], [0.3, -1.2, 'snap'], [0.8, -1.2], [1, 0]],
    charge: [[0, 0], [0.3, 1, 'snap'], [0.8, 1], [1, 0]],
    lean: [[0, 0], [0.45, -0.08], [1, 0]],
  } },
};

// ---------------- Combat clips, one per weapon family ----------------
// Each runs over one attack and starts and ends at the class's rest pose. A
// blow is timed like a hand-drawn one rather than evenly: the coil comes
// quickly and is then held and crept on (the anticipation, about 35-45% of the
// clip), the strike itself takes a frame or two (w -> h), the blow lands at h
// with a short hold and a little recoil, the arm overshoots past its
// follow-through, and everything eases back to guard. Factories keep families
// consistent; their numbers are the knobs: weight shows as a longer wind-up,
// a later strike, a bigger overshoot and more body in it.
//
// `arc` (and `arc2` for the off hand) walks the painted attack arms
// (heroAnimArt.js) through their pictures: 0 rest, 1 wind-up, 2 mid-swing,
// 3 follow-through, 4 back at guard (it drops straight to 0 after, with a
// 'step' key, so it never plays the swing backwards). Between whole numbers
// the arm is turned about its shoulder toward the next picture, so the weapon
// travels a smooth arc rather than snapping. `whip` (rad) is the overshoot
// and kick on top; `smear` the strength of the weapon tip's smear.
// `hits` lists when each blow lands (0..1), in the order the game deals them
// (main hand, then off hand): the renderer holds the hitsplats, sparks and the
// hit-stop back to these moments (strikeClock). `shot` marks ranged and magic
// clips, whose projectiles carry their own timing: those are not held back.
const T = (keys) => keys;
/** A pulse 0 -> 1 -> 0 landing at `at` (the impact spark, a muzzle flash). */
const pulse = (at, hold = 0.06, fade = 0.1) => [[0, 0], [at - 0.015, 0, 'lin'], [at, 1, 'snap'], [at + hold, 1], [at + hold + fade, 0], [1, 0]];
/** One painted arm's walk through its pictures for a blow: most of the coil
 *  by c, held and crept on to w, a constant-speed strike to h, held through
 *  f, back to guard by r, then (a step) at rest. */
const arcKeys = (c, w, h, f, r) => [[c, 0.85, 'out'], [w, 1, 'io'], [h, 3, 'lin'], [f, 3, 'lin'], [r - 0.004, 4, 'io'], [r, 0, 'step']];
/** A swung blade or axe: coil back to w, cut through by h, hold, follow through. */
function swingClip({ w, h, wind, swing, reach = 3, lunge = 6, hop = 3, arc, back = 0.35, hold = 0.06, over = 0.16, twist = 0, spin = 0 }) {
  const c = w * 0.55, f = h + hold, o = f + 0.1, r = Math.min(0.95, o + 0.22);
  const tracks = {
    arc: T([[0, 0], ...arcKeys(c, w, h, f, r), [1, 0]]),
    whip: T([[0, 0], [f, 0, 'lin'], [o, over, 'out'], [r - 0.02, 0, 'io'], [1, 0]]),
    smear: T([[0, 0], [w, 0, 'lin'], [h, 1, 'in'], [f + 0.03, 0.55], [o + 0.04, 0], [1, 0]]),
    sword: T([[0, 0], [c, -wind * 0.85, 'out'], [w, -wind, 'io'], [h, swing, 'in'], [f, swing * 0.98, 'lin'], [o, swing * (1 + over), 'out'], [1, 0, 'io']]),
    back: T([[0, 0], [w, -0.2], [h, back, 'in'], [o, back * 0.8], [1, 0, 'io']]),
    strike: T([[0, 0], [h - 0.04, 0, 'lin'], [h - 0.015, 1], [o, 1], [Math.min(0.97, o + 0.1), 0], [1, 0]]),
    reach: T([[0, 0], [w, -1.5], [h, reach, 'in'], [f, reach], [o, reach * 0.7], [1, 0, 'io']]),
    // The lunge: back onto the heels, drive in, a little bounce off the target.
    bx: T([[0, 0], [c, -2.5, 'out'], [w, -3, 'io'], [h, lunge, 'in'], [h + 0.035, lunge - 1.3, 'out'], [f + 0.05, lunge - 0.5, 'io'], [1, 0, 'io']]),
    by: T([[0, 0], [w, 0], [h, -hop, 'out'], [Math.min(0.97, h + 0.14), 0, 'in'], [1, 0]]),
    crouch: T([[0, 0], [c, 1.6, 'out'], [w, 2, 'io'], [h, -0.5, 'in'], [o, 0.8], [1, 0, 'io']]),
    lean: T([[0, 0], [c, -0.15, 'out'], [w, -0.19, 'io'], [h, 0.22, 'in'], [f, 0.22], [o, 0.26 + twist], [1, 0, 'io']]),
    // Stretch into the strike, squash as it lands.
    squash: T([[0, 0], [c, 0.06], [w, 0.08], [h - 0.02, -0.1, 'in'], [h + 0.03, 0.08, 'snap'], [h + 0.18, 0], [1, 0]]),
    // The front foot steps in and plants on the blow; the back heel pushes off.
    liftF: T([[0, 0], [w, 0], [h - 0.035, 2.5, 'out'], [h, 0, 'in'], [1, 0]]),
    liftB: T([[0, 0], [h, 0], [h + 0.05, 1.5, 'snap'], [o + 0.08, 0], [1, 0]]),
    impact: T(pulse(h, hold)),
    trail: T([[0, 0], [w, 0, 'lin'], [h + 0.02, 0.8, 'in'], [o + 0.05, 1, 'out'], [1, 1]]),
  };
  // The Dancer turns a full circle on the wind-up, coming round into the crack.
  if (spin) tracks.spin = T([[0, 0], [0.05, 0, 'lin'], [w - 0.02, 1, 'io'], [w - 0.019, 0, 'step'], [1, 0]]);
  return { trail: arc, hits: [h], tracks };
}
/** A heavy overhead blow: a dip, then a slow lift onto the toes, held, a slam
 *  that squashes the body on landing and turns it through, dust kicked up. */
function smashClip({ w, h, wind, swing, reach = 2, hold = 0.08, lift = 4, push = 5, dip = 3.2 }) {
  const c = w * 0.5, f = h + hold, o = f + 0.1, r = Math.min(0.95, o + 0.24);
  return { trail: { kind: 'arc', cx: 10, cy: -14, r: 27, a0: -2.7, a1: 0.9, spark: [44, 4] }, dust: true, hits: [h], tracks: {
    arc: T([[0, 0], ...arcKeys(c, w, h, f, r), [1, 0]]),
    whip: T([[0, 0], [f, 0, 'lin'], [o, 0.22, 'out'], [r - 0.02, 0, 'io'], [1, 0]]),
    smear: T([[0, 0], [w, 0, 'lin'], [h, 1, 'in'], [f + 0.04, 0.6], [o + 0.06, 0], [1, 0]]),
    sword: T([[0, 0], [c, -wind * 0.8, 'out'], [w, -wind - 0.1, 'io'], [h, swing, 'in'], [f, swing * 1.02, 'lin'], [o, swing * 0.92], [1, 0, 'io']]),
    back: T([[0, 0], [w, -0.3], [h, 0.35, 'in'], [1, 0, 'io']]),
    strike: T([[0, 0], [h - 0.04, 0, 'lin'], [h - 0.01, 1], [o + 0.05, 1], [0.92, 0], [1, 0]]),
    reach: T([[0, 0], [h, reach, 'in'], [f, reach], [0.9, 0], [1, 0]]),
    by: T([[0, 0], [c, -lift * 0.625, 'out'], [w, -lift, 'io'], [h, 0, 'in'], [1, 0]]),
    crouch: T([[0, 0], [c * 0.5, 1.2], [w, -lift * 0.375, 'io'], [h, dip, 'in'], [f + 0.1, dip * 0.78], [1, 0, 'io']]),
    squash: T([[0, 0], [c * 0.5, 0.06], [w, -0.07], [h - 0.01, -0.08, 'in'], [h + 0.02, 0.16, 'snap'], [f + 0.1, 0.02], [1, 0]]),
    // The whole body turns through the blow and past it.
    lean: T([[0, 0], [c, -0.2, 'out'], [w, -0.26, 'io'], [h, 0.3, 'in'], [f, 0.3], [o, 0.36, 'out'], [1, 0, 'io']]),
    bx: T([[0, 0], [c, -1.5, 'out'], [w, -2.5, 'io'], [h, push, 'in'], [h + 0.035, push * 0.76, 'out'], [f + 0.05, push * 0.88, 'io'], [1, 0, 'io']]),
    liftF: T([[0, 0], [c, 1], [w, 2.5], [h, 0, 'in'], [1, 0]]),
    liftB: T([[0, 0], [h, 0], [f + .045, push * .24, 'out'], [o + .08, 0, 'io'], [1, 0]]),
    impact: T(pulse(h, hold, 0.14)),
    trail: T([[0, 0], [w, 0, 'lin'], [h, 0.75, 'in'], [h + 0.08, 1, 'out'], [1, 1]]),
  } };
}
/** A straight jab: draw back and hold, then drive the point out along the
 *  ground with a lunge, no arc at all (the arm barely turns: tween 0.25).
 *  The spear is lowered from its upright guard into the aim (guardIn) rather
 *  than flicking from upright to level in a frame. */
function thrustClip({ draw = 0.38, hit = 0.47, reach = 13, pull = 4, hold = 0.07, lunge = 8,
  trail = { kind: 'line', x0: 24, x1: 58, y: -5 }, drive = 'in' }) {
  const f = hit + hold, r = Math.min(0.95, f + 0.3);
  return { trail, tween: 0.25, guardIn: true, hits: [hit], tracks: {
    arc: T([[0, 0], [0.2, 1, 'io'], [draw, 1], [hit, 3, 'lin'], [f, 3], [r - 0.004, 4, 'io'], [r, 0, 'step'], [1, 0]]),
    strike: T([[0, 0], [0.1, 1], [0.82, 1], [1, 0]]),
    reach: T([[0, 0], [0.12, -1], [draw, -pull, 'io'], [hit, reach, drive], [f, reach], [f + 0.1, reach * 0.8], [1, 0, 'io']]),
    back: T([[0, 0], [draw, -0.15], [hit, 0.3, 'in'], [1, 0, 'io']]),
    bx: T([[0, 0], [draw, -2.5, 'io'], [hit, lunge, drive], [hit + 0.035, lunge - 1.2, 'out'], [f + 0.05, lunge - 0.8], [1, 0, 'io']]),
    lean: T([[0, 0], [draw, -0.1, 'io'], [hit, 0.16, drive], [f, 0.14], [1, 0, 'io']]),
    crouch: T([[0, 0], [draw, 1.8, 'io'], [hit, 1.2, 'in'], [1, 0, 'io']]),
    squash: T([[0, 0], [draw, 0.06], [hit - 0.01, -0.08, 'in'], [hit + 0.03, 0.05, 'snap'], [0.8, 0], [1, 0]]),
    liftF: T([[0, 0], [draw, 0], [hit - 0.03, 2.5, 'out'], [hit, 0, 'in'], [1, 0]]),
    liftB: T([[0, 0], [hit, 0], [hit + 0.05, 1.5, 'snap'], [hit + 0.25, 0], [1, 0]]),
    impact: T(pulse(hit, hold)),
    trail: T([[0, 0], [hit - 0.1, 0, 'lin'], [hit + 0.14, 1, 'out'], [1, 1]]),
  } };
}
/** A bow: the back hand draws to full and holds the aim, looses with a snap
 *  (the bow arm shivers with the string), and the body is kicked back. */
function bowClip({ full, loose, quick = false }) {
  const follow = loose + 0.06;
  const lift = full * (quick ? 0.48 : 0.6);
  const settle = loose + (quick ? 0.13 : 0.19);
  return { shot: true, tween: 0.15, hits: [loose], tracks: {
    arc: T([[0, 0], [0.05, 0.6, 'lin'], [full * 0.5, 1, 'out'], [full, 2, 'io'], [loose, 2], [follow, 3], [loose + 0.2, 3], [0.9, 4, 'io'], [0.902, 0, 'step'], [1, 0]]),
    // On a longbow the front hand plants early, leaving a distinct pull
    // and still hold before release. The quick shot lifts and pulls together.
    bowLift: T([[0, 0], [lift, quick ? 0.88 : 0.97, 'out'], [full, 1, 'io'], [loose, 1], [follow, 0.98], [settle, 0.91], [0.96, 0, 'io'], [1, 0]]),
    draw: T([[0, 0], [full * 0.19, 0.03, 'in'], [lift, quick ? 0.37 : 0.22, 'in'], [full, 1, quick ? 'out' : 'io'], [loose, 1], [follow, 0.86], [settle, 0.72], [0.94, 0], [1, 0]]),
    release: T([[0, 0], [loose, 0, 'lin'], [loose + 0.024, 0.78, 'snap'], [follow, 1, 'out'], [loose + 0.3, 0, 'io'], [1, 0]]),
    // The string snap: a quick decaying shiver of the bow arm.
    whip: T([[0, 0], [loose, 0, 'lin'], [loose + 0.03, -0.12, 'snap'], [loose + 0.07, 0.08], [loose + 0.11, -0.05], [loose + 0.16, 0.02], [loose + 0.22, 0], [1, 0]]),
    // The shortbow rolls into a low step. The longbow rises to a still,
    // upright hold. Let the hands take the snap while the feet stay put.
    lean: T([[0, 0], [lift, 0.08], [full, quick ? 0.05 : -0.035], [loose, quick ? 0.05 : -0.035], [follow, quick ? 0.01 : -0.075], [settle, 0.02], [1, 0]]),
    bx: T([[0, 0], [lift, 1.6], [full, quick ? 2 : 0.6], [loose, quick ? 2 : 0.6], [follow, quick ? 1.2 : -0.25], [settle, 1], [1, 0]]),
    crouch: T([[0, 0], [lift, 1.3], [full, quick ? 1.7 : 0.3], [loose, quick ? 1.7 : 0.3], [settle, 0.8], [1, 0]]),
    liftF: T([[0, 0], [lift * 0.55, quick ? 1.8 : 0.6], [lift, 0, 'in'], [1, 0]]),
  } };
}
/** A thrown star or ring: wind back and hold, whip the arm through, let go, follow through. */
function throwClip({ w = 0.38, h = 0.46, wide = false }) {
  const f = h + 0.05, r = Math.min(0.95, f + 0.3);
  return { shot: true, hits: [h], trail: { kind: 'line', x0: 18, x1: 46, y: -14 }, tracks: {
    arc: T([[0, 0], ...arcKeys(w * 0.55, w, h, f, r), [1, 0]]),
    whip: T([[0, 0], [f, 0, 'lin'], [f + 0.1, 0.2, 'out'], [r - 0.02, 0, 'io'], [1, 0]]),
    smear: T([[0, 0], [w, 0, 'lin'], [h, 1, 'in'], [h + 0.15, 0], [1, 0]]),
    sword: T([[0, 0], [w * 0.55, wide ? -1.0 : -0.85, 'out'], [w, wide ? -1.2 : -1.0, 'io'], [h, 1.2, 'in'], [f, 1.25], [1, 0, 'io']]),
    back: T([[0, 0], [w, 0.5, 'io'], [h, wide ? -0.7 : -0.4, 'in'], [1, 0, 'io']]),
    strike: T([[0, 0], [h - 0.04, 0, 'lin'], [h - 0.015, 1], [h + 0.15, 1], [h + 0.3, 0], [1, 0]]),
    reach: T([[0, 0], [w, -1], [h, 5, 'in'], [f, 5], [h + 0.35, 0], [1, 0]]),
    draw: T([[0, 0], [w, 1, 'io'], [h, 0, 'in'], [1, 0]]),
    release: T([[0, 0], [h - 0.04, 0, 'lin'], [h, 1, 'snap'], [h + 0.4, 0], [1, 0]]),
    // Start the weight transfer before the hand moves. Carry the heavier
    // ring further past release, trailing heel following the shoulders.
    lean: T([[0, 0], [w, wide ? -0.16 : -0.09], [h, 0.1, 'in'], [f, wide ? 0.21 : 0.14, 'out'], [r, 0.02], [1, 0]]),
    bx: T([[0, 0], [w - 0.11, wide ? -2.5 : -1.5], [h, wide ? 3 : 2, 'in'], [f, wide ? 4.4 : 2.8, 'out'], [1, 0]]),
    crouch: T([[0, 0], [w - 0.06, wide ? 2.5 : 1.6], [h, 0.4], [h + 0.12, 1], [1, 0]]),
    liftF: T([[0, 0], [w * 0.55, wide ? 2.2 : 1.2], [w, 0, 'in'], [1, 0]]),
    liftB: T([[0, 0], [w, 0], [f, wide ? 2.4 : 1.6], [r, 0], [1, 0]]),
    trail: T([[0, 0], [h - 0.06, 0, 'lin'], [h + 0.12, 1, 'out'], [1, 1]]),
  } };
}
/** Shared spell markers keep the arm and bolt together. Each focus supplies
 *  its own weight shift, hold and recovery, even on a secondary class. */
function castClip({ gather, fling, hold, settle = 1, drive = 'in' }, body) {
  const end = Math.min(0.98, fling + 0.25 * settle);
  return { shot: true, hits: [fling], tracks: {
    arc: T([[0, 0], [gather * 0.6, 1, 'out'], [gather, 2, 'io'], [fling, 3, drive], [fling + hold, 3], [Math.min(0.95, end + 0.04), 4, 'io'], [Math.min(0.952, end + 0.042), 0, 'step'], [1, 0]]),
    whip: T([[0, 0], [fling, 0, 'lin'], [fling + 0.08, 0.25, 'out'], [Math.min(0.95, fling + 0.3), 0, 'io'], [1, 0]]),
    smear: T([[0, 0], [gather, 0, 'lin'], [fling, 1, 'in'], [Math.min(0.95, fling + 0.2), 0], [1, 0]]),
    charge: T([[0, 0], [gather * 0.6, 0.85, 'out'], [gather, 1, 'io'], [fling + 0.02, 1], [end, 0], [1, 0]]),
    cast: T([[0, 0], [gather, 0, 'lin'], [fling, 1, drive], [fling + hold, 0.94], [end, 0], [1, 0]]),
    sword: T([[0, 0], [gather, -0.35, 'io'], [fling, 0.6, drive], [fling + 0.08, 0.7, 'out'], [1, 0, 'io']]),
    strike: T([[0, 0], [fling - 0.06, 0, 'lin'], [fling, 1], [fling + 0.12, 1], [Math.min(0.98, fling + 0.3), 0], [1, 0]]),
    ...body,
  } };
}
/** A gun: up and level (the aim, held), one shot with a kick of the arm and
 *  the body, a muzzle flash on the shot frame, and back down. */
function gunTracks(up, aim, shot, { kick = 0.3, push = 3.5, lean = 0.14, hold = 0.2 } = {}) {
  const r = Math.min(0.93, shot + hold + 0.2);
  const recoil = shot + 0.065;
  return {
    arc: T([[0, 0], [up, 1, 'out'], [aim, 2, 'io'], [shot, 2], [recoil, 3, 'io'], [shot + hold, 3], [r, 4, 'io'], [r + 0.002, 0, 'step'], [1, 0]]),
    whip: T([[0, 0], [shot, 0, 'lin'], [recoil, -kick, 'io'], [shot + hold, 0, 'io'], [1, 0]]),
    flash: T([[0, 0], [shot - 0.005, 0, 'lin'], [shot, 1, 'snap'], [shot + 0.05, 0.7], [shot + 0.12, 0], [1, 0]]),
    bx: T([[0, 0], [shot, 0], [recoil, -push, 'io'], [shot + hold + 0.1, 0, 'io'], [1, 0]]),
    lean: T([[0, 0], [aim, 0.04, 'io'], [shot, 0.04], [recoil, -lean, 'io'], [shot + hold + 0.1, 0, 'io'], [1, 0]]),
    squash: T([[0, 0], [shot, 0], [recoil, 0.05, 'io'], [shot + hold, 0], [1, 0]]),
  };
}
// The flash and projectile leave on the marker. The hand then absorbs the
// kick before lowering the weapon, giving the stock a continuous path.
const gunKick = (shot, rest) => T([[0, 0], [shot, 0], [shot + .054, 1, 'out'],
  [shot + (rest - shot) * .6, .32, 'io'], [rest, 0, 'out'], [1, 0]]);
// Key the torso in chronological order even when the far hand leads. Keep
// the shoulders still up to each flash, then settle between the two beats.
function pistolPairBody(first, second) {
  // The hand moves first. The shoulders follow a beat later, returning
  // towards the centre while the weight transfers to the other side.
  const recover = first + .235;
  return {
    bx: T([[0, 0], [first - .07, .75], [first, .75], [first + .077, -.86, 'out'],
      [recover, .62], [second, .62], [second + .08, -1.12, 'out'], [.91, .18], [1, 0]]),
    lean: T([[0, 0], [first - .09, .036], [first, .036], [first + .09, -.037],
      [recover, .03], [second, .03], [second + .092, -.046], [.92, .008], [1, 0]]),
    crouch: T([[0, 0], [first - .09, 1.32], [first, 1.3], [first + .11, 1.64],
      [recover, 1.17], [second, 1.17], [second + .11, 1.78], [1, 0]]),
    squash: T([[0, 0], [first, 0], [first + .1, .009], [recover, 0], [second, 0], [second + .11, .011], [.94, 0], [1, 0]]),
  };
}
const SLASH_ARC = { kind: 'arc', cx: 12, cy: -16, r: 27, a0: -2.2, a1: 1.0 };
// Lead the arm with the hips. One foot is always supporting the turn, even
// on the long draw-cut. Heavy blows take more time to straighten after impact.
// Built once with the clips, preserving the grip, contact frame and trail.
function plantedStrike(clip, { step, lean, follow = .025, load = 1.6, sink = 1, weight = 1, pause = 0 }) {
  const h = clip.hits[0], coil = h * .52, drive = h - .10;
  const settle = h + .065 + .045 * weight, heelDown = settle + .095;
  const lift = Math.min(2.8, 1.1 + step * .21);
  Object.assign(clip.tracks, {
    bx: T([[0, 0], [coil, -.32 * step, 'out'], [coil + .045 + pause, -.35 * step],
      [drive, .14 * step, 'in'], [h, step, 'out'], [settle, .94 * step], [1, 0]]),
    by: T([[0, 0], [1, 0]]),
    lean: T([[0, 0], [coil, -.67 * lean, 'out'], [drive, -.48 * lean], [h, lean],
      [settle, lean + follow, 'out'], [1, 0]]),
    crouch: T([[0, 0], [coil, load, 'out'], [drive, load * .7], [h - .035, .12, 'in'],
      [h + .04, sink, 'out'], [settle, .86 * sink], [1, 0]]),
    squash: T([[0, 0], [coil, .022 * load], [drive, .014 * load], [h - .045, -.035 * weight],
      [h + .02, .06 * weight, 'out'], [settle + .06, 0], [1, 0]]),
    liftF: T([[0, 0], [coil + pause, 0], [drive, lift], [h - .01, 0, 'in'],
      [heelDown, 0], [(heelDown + 1) / 2, .45 * lift], [1, 0]]),
    liftB: T([[0, 0], [h - .01, 0], [h + .07, .7 * lift, 'out'], [heelDown, 0], [1, 0]]),
  });
  return clip;
}

// A pivot on the rear toe, then the opposite foot takes the weight as
// the free arm opens. The whip trails a full turn, the fan a short glide.
function danceStep(clip, turn) {
  const h = clip.hits[0], pivot = h - .13;
  Object.assign(clip.tracks, {
    bx: T([[0, 0], [.16, -1.2], [pivot, 1.2], [h, 3.8, 'out'], [h + .12, 4], [1, 0]]),
    by: T([[0, 0], [1, 0]]),
    lean: T([[0, 0], [.16, -.085], [pivot, -.04], [h, .12], [h + .12, .16], [.9, -.015], [1, 0]]),
    back: T([[0, 0], [.16, turn ? .4 : -.16], [pivot, -.38], [h + .045, turn ? .5 : .42], [1, 0]]),
    crouch: T([[0, 0], [.12, .9], [pivot, -.5], [h + .02, 1], [.83, 0], [1, 0]]),
    squash: T([[0, 0], [.12, .035], [pivot, -.04], [h + .04, .035], [.8, 0], [1, 0]]),
    liftF: T([[0, 0], [.07, 0], [pivot - .08, turn ? 2.6 : 1.6], [h - .055, 0], [1, 0]]),
    liftB: T([[0, 0], [h - .055, 0], [h + .065, turn ? 2 : 2.6], [.86, 0], [1, 0]]),
  });
  return clip;
}
Object.assign(CLIPS, {
  // Let the front boot take the weight of the sword and parang cuts at contact.
  slash: plantedStrike(swingClip({ w: 0.37, h: 0.47, wind: 0.65, swing: 1.75, arc: SLASH_ARC }),
    { step: 5, lean: .18, follow: .045 }),
  slash_quick: plantedStrike(swingClip({ w: 0.34, h: 0.43, wind: 0.45, swing: 1.5, hold: 0.05, arc: SLASH_ARC }),
    { step: 4, lean: .15, follow: .055, load: 1.2, weight: .7 }),
  chop: plantedStrike(swingClip({ w: 0.39, h: 0.49, wind: 0.8, swing: 1.6, reach: 2, arc: { kind: 'arc', cx: 12, cy: -16, r: 24, a0: -2.5, a1: 0.8 } }),
    { step: 4.5, lean: .2, sink: 2.1, weight: 1.25 }),
  // The katana's draw-cut: a low, still coil, then one long horizontal cut and a lunge.
  iai: plantedStrike(swingClip({ w: 0.43, h: 0.52, wind: 0.95, swing: 1.5, hold: 0.08, over: 0.2, arc: { kind: 'arc', cx: 10, cy: -14, r: 30, a0: -1.6, a1: 1.3 } }),
    { step: 9, lean: .13, follow: .01, load: 2.7, sink: 2.2, pause: .065 }),
  // The short blade stays level on the draw and drive, then flicks across on the next attack.
  stab: plantedStrike(thrustClip({ draw: 0.35, hit: 0.45, pull: 3.5, reach: 9, hold: 0.04, drive: 'io',
    trail: { kind: 'line', x0: 19, x1: 43, y: -10 } }),
    { step: 5, lean: .12, follow: -.035, load: 2.1, weight: .65 }),
  dagger_slash: plantedStrike(swingClip({ w: 0.31, h: 0.39, wind: 0.88, swing: 1.62, reach: 3, hold: 0.032, over: 0.17,
    arc: { kind: 'arc', cx: 19, cy: -12, r: 19, a0: -1.9, a1: 1.25 } }),
    { step: 3, lean: .13, follow: .055, load: 1.1, weight: .6 }),
  hook: plantedStrike(swingClip({ w: 0.35, h: 0.43, wind: 0.5, swing: 1.35, reach: 3, arc: { kind: 'arc', cx: 24, cy: -10, r: 15, a0: -2.0, a1: 0.8 } }),
    { step: 4, lean: .16, load: 2.2, sink: 1.7, follow: -.07, weight: .8 }),
  // The Paladin keeps the shield side upright as the mace comes down.
  smash_light: plantedStrike(smashClip({ w: 0.4, h: 0.49, wind: 0.75, swing: 1.5, hold: 0.06 }),
    { step: 3.8, lean: .15, sink: 2, weight: 1.25 }),
  // Lift a wok from the hip and turn the wrist up at the end of the toss.
  wok_toss: swingClip({ w: .43, h: .53, wind: .54, swing: 1.33, reach: 4.6, lunge: 4.2, hop: 0, back: .46, over: .12,
    arc: { kind: 'arc', cx: 9, cy: -13, r: 22, a0: .87, a1: -.71 } }),
  // The delivery bag swings from the hip. The crate and sack settle with
  // more weight after the same contact beat.
  bag_swing: smashClip({ w: 0.4, h: 0.49, wind: 0.68, swing: 1.48, lift: 2.1, push: 6.2, dip: 2.1, hold: 0.06 }),
  crate_swing: smashClip({ w: 0.4, h: 0.49, wind: 0.83, swing: 1.32, lift: 2.3, push: 3.5, dip: 3.8, hold: 0.11 }),
  sack_swing: smashClip({ w: 0.4, h: 0.49, wind: 0.95, swing: 1.58, lift: 3.1, push: 4.5, dip: 2.8, hold: 0.09 }),
  // The everyday weapons hold their wind-up and strike in a flash like the rest:
  // about 0.09 of the clip from the end of the wind-up (w) to the blow (h).
  briefcase_swing: smashClip({ w: .46, h: .55, wind: .65, swing: 1.15, lift: 1.4, push: 3.6, dip: 1.65, hold: .06 }),
  baton_swing: swingClip({ w: .36, h: .45, wind: .7, swing: 1.3, lunge: 4.7, hop: 0, over: .09,
    arc: { kind: 'arc', cx: 12, cy: -14, r: 23, a0: -1.85, a1: .77 } }),
  spanner_swing: smashClip({ w: .4, h: .49, wind: .86, swing: 1.48, lift: 2.2, push: 4.4, dip: 2.7, hold: .07 }),
  wheel_turn: swingClip({ w: .43, h: .52, wind: .9, swing: 1.36, lunge: 2.2, hop: 0, twist: -.12, over: .07, hold: .07,
    arc: { kind: 'arc', cx: 17, cy: -14, r: 15, a0: -2.36, a1: .06 } }),
  sign_slam: smashClip({ w: .44, h: .53, wind: .88, swing: 1.42, lift: 2.8, push: 4.8, dip: 3.4, hold: .09 }),
  // Hinge back low, then extend into the swing without jumping.
  kettlebell_swing: swingClip({ w: .42, h: .54, wind: 1, swing: 1.7, hold: .09, lunge: 2.8, hop: 0, over: .08,
    arc: { kind: 'arc', cx: 11, cy: -11, r: 23, a0: 1.67, a1: -.13 } }),
  shears_thrust: thrustClip({ draw: .34, hit: .43, reach: 10, hold: .04, lunge: 5, pull: 2.7, drive: 'io', trail: { kind: 'line', x0: 26, x1: 54, y: -6 } }),
  umbrella_sweep: swingClip({ w: .44, h: .53, wind: .62, swing: 1.45, reach: 5, lunge: 3, hop: 0, over: .22, arc: SLASH_ARC }),
  umbrella_jab: thrustClip({ draw: .44, hit: .53, reach: 9, pull: 3.2, lunge: 5, hold: .05, trail: { kind: 'line', x0: 20, x1: 49, y: -10 } }),
  // Hammer settles deeply onto both feet. The axe carries the shoulder farther.
  smash: plantedStrike(smashClip({ w: 0.44, h: 0.54, wind: 1.1, swing: 2.0, hold: 0.08 }),
    { step: 4, lean: .23, load: 2.4, sink: 3.4, weight: 1.9, pause: .035 }),
  smash_axe: plantedStrike(smashClip({ w: 0.43, h: 0.53, wind: 1.0, swing: 1.8, reach: 3 }),
    { step: 5.5, lean: .23, follow: .06, load: 2.1, sink: 2.7, weight: 1.55 }),
  // The two-handed sword: a big low wind-up, a wide sweep and the body turned right through it.
  sweep: plantedStrike(swingClip({ w: 0.43, h: 0.53, wind: 1.0, swing: 2.1, reach: 4, back: 0.6, hold: 0.08, over: 0.24, arc: { kind: 'arc', cx: 4, cy: -10, r: 33, a0: -1.9, a1: 1.6 } }),
    { step: 5.5, lean: .19, follow: .09, load: 2.4, sink: 1.9, weight: 1.4 }),
  thrust: plantedStrike(thrustClip({}), { step: 7.5, lean: .14, follow: -.035, load: 2, sink: 1.8, weight: .85 }),
  // The halberd: a heavy two-handed chop that reaches out over the foe.
  reach_chop: plantedStrike(swingClip({ w: 0.44, h: 0.54, wind: 0.9, swing: 1.5, reach: 8, back: 0.5, hold: 0.08, over: 0.2, arc: { kind: 'arc', cx: 14, cy: -18, r: 36, a0: -2.3, a1: 0.7 } }),
    { step: 4.5, lean: .21, follow: .055, load: 2.1, sink: 2.8, weight: 1.55, pause: .045 }),
  reach_thrust: plantedStrike({ ...swingClip({ w: 0.38, h: 0.47, wind: 0.45, swing: 0.8, reach: 9, over: 0.05, arc: { kind: 'line', x0: 18, x1: 56, y: -10 } }), tween: 0.4 },
    { step: 6, lean: .12, follow: -.02, sink: 1.6 }),
  staff_spin: plantedStrike(swingClip({ w: 0.38, h: 0.47, wind: 0.85, swing: 2.4, reach: 4, arc: { kind: 'arc', cx: 8, cy: -14, r: 24, a0: -3.0, a1: 1.5 } }),
    { step: 3.5, lean: .12, follow: .075, load: 1.8, weight: .8 }),
  stanchion_sweep: swingClip({ w: 0.38, h: 0.47, wind: 0.62, swing: 1.82, reach: 3.6, lunge: 4, hop: 0, hold: 0.08,
    arc: { kind: 'arc', cx: 12, cy: -10, r: 26, a0: 1.6, a1: -.45 } }),
  // The whip: a spin on the wind-up, then a lash that cracks far out in front.
  lash: danceStep(swingClip({ w: 0.42, h: 0.51, wind: 0.75, swing: 1.8, reach: 8, hold: 0.07, over: 0.28, spin: 1, arc: { kind: 'arc', cx: 14, cy: -12, r: 40, a0: -1.7, a1: 0.9 } }), true),
  // The fan: a light flick of the wrist, quick and wide.
  fan_sweep: danceStep(swingClip({ w: 0.35, h: 0.43, wind: 0.5, swing: 1.6, reach: 4, hold: 0.04, over: 0.24, arc: { kind: 'arc', cx: 8, cy: -14, r: 26, a0: -2.6, a1: 1.2 } }), false),
  throw: throwClip({}),
  throw_wide: throwClip({ w: 0.4, h: 0.48, wide: true }),
  bow_quick: bowClip({ full: 0.36, loose: 0.44, quick: true }),
  bow: bowClip({ full: 0.4, loose: 0.55 }),
  // Wizard: plant the lead foot before the staff comes down.
  cast: castClip({ gather: 0.4, fling: 0.48, hold: 0.1, settle: 1.25 }, {
    liftF: T([[0, 0], [0.24, 2.2], [0.4, 0, 'in'], [1, 0]]),
    crouch: T([[0, 0], [0.16, 1.5], [0.36, 0], [0.51, 2.3], [0.68, 1.2], [1, 0]]),
    bx: T([[0, 0], [0.3, -1.7], [0.48, 3.4, 'in'], [0.54, 4, 'out'], [1, 0]]),
    lean: T([[0, 0], [0.38, -0.09], [0.5, 0.16], [0.64, 0.12], [1, 0]]),
  }),
  // Sorcerer: a short flick, then a little counter-motion as the hand folds back.
  flick: castClip({ gather: 0.34, fling: 0.41, hold: 0.045, settle: 0.9 }, {
    bx: T([[0, 0], [0.25, -1.2], [0.43, 2.6], [0.7, -0.5], [1, 0]]),
    lean: T([[0, 0], [0.3, -0.08], [0.44, 0.12], [0.68, -0.04], [1, 0]]),
    crouch: T([[0, 0], [0.28, 1.4], [0.45, 0], [0.61, 0.5], [1, 0]]),
    liftB: T([[0, 0], [0.31, 0], [0.46, 1.8], [0.64, 0], [1, 0]]),
  }),
  // Priest: the orb lifts the caster, hangs for a beat and eases back down.
  orb: castClip({ gather: 0.4, fling: 0.48, hold: 0.14, settle: 1.5, drive: 'io' }, {
    by: T([[0, 0], [0.12, 0], [0.46, -5.5], [0.55, -5.8], [0.88, 0], [1, 0]]),
    bx: T([[0, 0], [0.35, -0.6], [0.57, 1.8], [1, 0]]),
    lean: T([[0, 0], [0.32, -0.055], [0.56, 0.07], [0.86, 0], [1, 0]]),
    crouch: T([[0, 0], [0.12, 1], [0.33, 0], [0.8, 0], [0.9, 0.8], [1, 0]]),
  }),
  // Zealot: the torso leads the pendulum, then rocks back as the chain retracts.
  censer: castClip({ gather: 0.36, fling: CENSER_RELEASE, hold: 0.1, settle: 1.35, drive: 'io' }, {
    bx: T([[0, 0], [0.3, -2.4], [CENSER_RELEASE, 3], [0.58, 3.6], [0.84, -0.6], [1, 0]]),
    lean: T([[0, 0], [0.34, -0.14], [CENSER_RELEASE, 0.13], [0.56, 0.16], [0.84, -0.035], [1, 0]]),
    crouch: T([[0, 0], [0.34, 2.3], [0.56, 0.6], [0.75, 1.2], [1, 0]]),
    liftB: T([[0, 0], [0.38, 0], [0.55, 1.6], [0.75, 0], [1, 0]]),
  }),
});

// The upper body leads the bell out of the backswing, then catches it low.
Object.assign(CLIPS.kettlebell_swing.tracks, {
  crouch: [[0, 0], [.33, 2.8, 'out'], [.42, 3.5], [.54, -.35, 'io'], [.66, -.22], [.84, 1.1, 'io'], [1, 0, 'io']],
  lean: [[0, 0], [.36, .21, 'io'], [.42, .19], [.54, -.08, 'out'], [.65, -.09], [.84, .06, 'io'], [1, 0, 'io']],
  liftF: [[0, 0], [1, 0]], liftB: [[0, 0], [1, 0]],
});

// These casts use the free hand for the reel, thread or page. The body sets
// its weight first, releases on the same beat, and eases back to rest.
const rodCast = (h, reel = false, heavy = false) => {
  const coil = h - 0.12;
  return { shot: true, hits: [h], tracks: {
    sword: [[0, 0], [coil, heavy ? -1.05 : -0.75], [h, 0.78, 'io'], [0.77, reel ? -0.26 : 0.52], [1, 0]],
    strike: [[0, 0], [coil, 0], [h, 1, 'snap'], [0.81, 0.6], [1, 0]],
    reach: [[0, 0], [coil, -.65, 'io'], [h, 4, 'io'], [0.76, reel ? 0 : 2], [1, 0]],
    lean: [[0, 0], [coil, heavy ? -0.16 : -0.09], [h, 0.12, 'io'], [0.77, reel ? -0.09 : 0.06], [1, 0]],
    bx: [[0, 0], [coil, heavy ? -2.6 : -1.55, 'out'], [h - .10, heavy ? -2.35 : -1.45, 'io'],
      [h, heavy ? 3.2 : 2.1, 'io'], [h + .065, 2.05, 'out'], [.76, reel ? -1.7 : .65, 'io'], [1, 0, 'io']],
    crouch: [[0, 0], [coil, heavy ? 1.35 : .85, 'out'], [h, .28, 'in'], [.72, reel ? 1.45 : .55, 'io'], [1, 0, 'io']],
    squash: [[0, 0], [coil, .03, 'out'], [h, -.022, 'in'], [h + .075, .025, 'out'], [1, 0, 'io']],
    liftB: [[0, 0], [h, 0], [h + .05, heavy ? .85 : .55, 'out'], [.79, 0, 'io'], [1, 0]],
    bend: [[0, 0], [coil, heavy ? -0.9 : -0.6], [h, 0.34, 'snap'], [0.76, reel ? 0.85 : 0.15], [1, 0]],
    strike2: [[0, 0], [h, 0], [0.58, reel ? 0.85 : 0.28], [0.83, reel ? 1 : 0.2], [1, 0]],
    back: reel ? [[0, 0], [h, 0], [0.59, 0.38], [0.71, -0.27], [0.84, 0.38], [1, 0]] : [[0, 0], [1, 0]],
  } };
};
const handCast = (h, { thread = false, heavy = false, pull = 1.25, push = 2.3, rise = 1.05 } = {}) => {
  const coil = h - .16, hold = h - .12, follow = h + .075;
  const extension = thread ? .75 : .45;
  const weight = heavy ? 1.35 : 1;
  return { shot: true, hits: [h], tracks: {
    charge: [[0, 0], [coil, .81, 'out'], [hold, .91, 'io'], [h, .75, 'in'], [follow, .63], [.78, .4], [1, 0, 'io']],
    cast: [[0, 0], [hold, 0, 'lin'], [h, extension, 'io'], [follow, extension * .92, 'out'], [.76, .35], [1, 0, 'io']],
    strike2: [[0, 0], [coil, .4, 'out'], [hold, .48, 'io'], [h, 1, 'io'], [.74, heavy ? .8 : .55], [1, 0, 'io']],
    back: [[0, 0], [coil, thread ? -.1 : .36, 'out'], [h, thread ? .65 : .35, 'io'], [.8, .25], [1, 0, 'io']],
    bx: [[0, 0], [coil, -pull * weight, 'out'], [hold, -pull * weight, 'io'], [h, push * weight, 'io'],
      [follow, push * .76 * weight, 'out'], [1, 0, 'io']],
    by: [[0, 0], [coil, -rise * .7, 'out'], [hold, -rise, 'io'], [h, -rise * .63, 'in'], [1, 0, 'io']],
    lean: [[0, 0], [coil, -.045 * weight, 'out'], [hold, -.05 * weight], [h, (thread ? .14 : .08) * weight, 'io'], [.8, .03], [1, 0, 'io']],
    squash: [[0, 0], [coil, .027 * weight, 'out'], [hold, .027 * weight], [h, -.015 * weight, 'in'],
      [follow, .022 * weight, 'out'], [1, 0, 'io']],
    liftB: [[0, 0], [h, 0], [h + .045, push * .25, 'out'], [h + .21, 0, 'io'], [1, 0]],
  } };
};
Object.assign(CLIPS, {
  rod_cast: rodCast(0.44),
  rod_flick: rodCast(0.34),
  rod_reel: rodCast(0.40, true),
  rod_prize: rodCast(0.51, true, true),
  spool_cast: handCast(0.40, { thread: true, pull: 1.8, push: 1.6 }),
  spool_stitch: handCast(0.34, { thread: true, pull: 1.55, push: 1.35 }),
  spool_unpick: handCast(0.47, { thread: true, heavy: true, pull: 1.8, push: 1.7 }),
  spool_rip: handCast(.47, { thread: true, heavy: true, pull: 2.35, push: 2.3, rise: .35 }),
  treatment_toss: handCast(0.45, { thread: true, rise: 1.65 }),
  flower_cast: handCast(0.46, { pull: .8, rise: 1.7 }),
  net_throw: handCast(0.50, { thread: true, heavy: true, pull: 2.1, push: 2.55 }),
  selfie_snap: handCast(0.42, { thread: true, pull: .8, push: 1.45, rise: .9 }),
  calculator_tap: handCast(0.44, { pull: .65, push: 1.4, rise: .5 }),
  pointer_flick: handCast(0.40, { pull: .85, push: 1.8, rise: .65 }),
  laptop_pitch: handCast(0.45, { pull: 1.6, push: 2.45, rise: .6 }),
  workbook_cast: handCast(0.46, { push: 1.95 }),
  workbook_example: handCast(0.39, { pull: .7, push: 1.55 }),
  workbook_quiz: handCast(0.49, { heavy: true, push: 2.7 }),
  workbook_marks: handCast(0.53, { heavy: true, pull: 1.7, push: 2.65 }),
  kopi_pour: handCast(0.46, { thread: true, pull: 1.3, push: 1.8, rise: 1.85 }),
  emcee_cast: handCast(0.40, { push: 2.85, rise: 1.65 }),
  shake_cast: handCast(0.44, { thread: true, pull: 1.7, push: 2.35, rise: 1.3 }),
  karaoke_cast: handCast(0.40, { pull: 1.25, push: 1.45, rise: .75 }),
  // Raise and brace the camera, keeping it level until the shutter fires.
  flash_camera: { shot: true, hits: [.42], tracks: {
    charge: [[0, 0], [.32, 1, 'out'], [.53, 1], [.65, .88], [1, 0]],
    cast: [[0, 0], [.34, 0], [.42, 1, 'snap'], [.59, 0], [1, 0]],
    strike2: [[0, 0], [.32, 1, 'out'], [.52, 1], [.74, .52], [1, 0]],
    lean: [[0, 0], [.32, -.05], [.53, -.05], [1, 0]],
    bx: [[0, 0], [.32, -.85, 'out'], [.42, -.85], [.47, -1.23, 'snap'], [.65, -.42, 'io'], [1, 0, 'io']],
    squash: [[0, 0], [.32, .017, 'out'], [.42, .017], [.49, .026], [1, 0, 'io']],
  } },
  // Raise the paddle vertically, signal forward, then ease it back to guard.
  signal_paddle: { shot: true, hits: [.40], tracks: {
    charge: [[0, 0], [.29, 1, 'out'], [.40, .78], [.69, .53], [1, 0]],
    cast: [[0, 0], [.31, 0], [.40, 1, 'snap'], [.58, .88], [1, 0]],
    lean: [[0, 0], [.29, -.07], [.40, .07, 'snap'], [1, 0]],
    bx: [[0, 0], [.29, -1.05, 'out'], [.35, -.98], [.40, 1.9, 'in'], [.56, 1.62, 'out'], [1, 0, 'io']],
    by: [[0, 0], [.29, -1.08, 'out'], [.40, -.7], [1, 0, 'io']],
  } },
  // Hold the book steady in one hand, then tear along its perforation.
  parking_coupon_book: { shot: true, hits: [.46], tracks: {
    charge: [[0, 0], [.30, 1, 'out'], [.50, 1], [.72, .68], [1, 0]],
    cast: [[0, 0], [.39, 0], [.46, 1, 'snap'], [.61, 1], [1, 0]],
    strike2: [[0, 0], [.35, 1, 'out'], [.52, 1], [.78, 0], [1, 0]],
    lean: [[0, 0], [.35, .04], [.48, .07], [1, 0]],
    bx: [[0, 0], [.35, -.62, 'out'], [.42, -.62], [.46, 1.18, 'in'], [.54, .86, 'out'], [1, 0, 'io']],
    squash: [[0, 0], [.35, .028, 'out'], [.46, .008, 'in'], [.54, .03, 'out'], [1, 0, 'io']],
  } },
});
// On the rip the sewing hand pulls free immediately after the thread
// releases. The calculator and shaker need the spare hand sooner.
CLIPS.spool_rip.tracks.back = [[0, 0], [.32, -.18, 'io'], [.47, .65, 'io'], [.66, -.58, 'out'], [1, 0, 'io']];
CLIPS.spool_rip.tracks.strike2 = [[0, 0], [.34, .42, 'io'], [.47, 1, 'io'], [.69, .09, 'out'], [1, 0, 'io']];
CLIPS.calculator_tap.tracks.strike2 = [[0, 0], [.25, .87, 'io'], [.34, .68, 'io'], [.44, 1, 'io'], [.63, .67], [1, 0, 'io']];
CLIPS.shake_cast.tracks.charge = [[0, 0], [.15, .95, 'io'], [.24, .33, 'io'], [.35, 1, 'io'], [.44, .75], [.7, .52], [1, 0, 'io']];
CLIPS.shake_cast.tracks.strike2 = [[0, 0], [.15, 1, 'io'], [.57, 1], [1, 0, 'io']];
CLIPS.selfie_snap.tracks.charge = [[0, 0], [.28, 1, 'io'], [.52, 1], [.76, .7], [1, 0, 'io']];

const PROFESSION_ATTACK_CLIPS = {
  folding_umbrella: { umbrella_jab: 'umbrella_jab' },
  casting_rod: { flick_cast: 'rod_flick', reel_in: 'rod_reel', prize_catch: 'rod_prize' },
  thread_spool: { running_stitch: 'spool_stitch', unpick_seam: 'spool_unpick', seam_ripper: 'spool_rip' },
  workbook: { worked_example: 'workbook_example', pop_quiz: 'workbook_quiz', full_marks: 'workbook_marks' },
};
const NAMED_ATTACK_CLIPS = new Set(Object.values(PROFESSION_ATTACK_CLIPS).flatMap(Object.values));

// Named attacks with the same weapon keep the same contact and release keys.
// These accents act on the preparation and recovery of the existing rig.
const COMBAT_STANCES = {
  brace: { ready: { crouch: 1.7, lean: .08, back: .24 }, finish: { crouch: 1.15, lean: -.06 } },
  feint: { ready: { crouch: 2, bx: -1.4, lean: -.1 }, finish: { bx: -1.9, liftF: 1, back: -.16 } },
  thrust: { ready: { bx: -1.4, crouch: 1.1, reach: -1 }, finish: { bx: 1.7, reach: 1.8, liftB: .7 } },
  sweep: { ready: { bx: -1.1, lean: -.12, sword: -.23 }, finish: { lean: .13, sword: .26, whip: .12, liftB: .8 } },
  slam: { ready: { crouch: 2, squash: .045, back: -.14 }, finish: { bx: 1.2, crouch: 1.35, squash: .035 } },
  recoil: { ready: { bx: -.8, crouch: 1.1 }, finish: { bx: -1.9, lean: -.085, whip: -.07 } },
  cast: { ready: { by: -1.35, lean: -.07, back: .12 }, finish: { by: -1.5, lean: .085, back: .15 } },
  toss: { ready: { bx: -.85, back: .14, liftF: .8 }, finish: { bx: 1.3, lean: .08, back: -.17 } },
  // Fine wrist actions keep the lower body steady. Larger casts change
  // height or take the caster's weight back after a catch.
  tap: { ready: { bx: -.6, lean: .045, back: -.16 }, finish: { bx: -.85, lean: -.06, back: .22 } },
  lift: { ready: { crouch: 1.7, lean: .08 }, finish: { by: -1.65, lean: -.078, back: .19 } },
  pull: { ready: { bx: 1.1, lean: .1 }, finish: { bx: -2.45, crouch: 1.65, lean: -.12, back: -.18 } },
  fanOut: { ready: { bx: -.82, lean: -.09, back: -.21 }, finish: { lean: .12, bx: 1.63, back: .31 } },
  pivot: { ready: { lean: -.1, sword: -.16, liftF: .66 }, finish: { bx: -.68, lean: .12, sword: .13, back: -.17 } },
};

const SIGNATURE_STANCES = {
  backstab: 'thrust', vanish: 'feint', assassinate: 'sweep', riposte: 'brace', heroic_strike: 'sweep',
  cutlass_flurry: 'sweep', broadside: 'slam', smite: 'thrust', divine_hammer: 'slam',
  lance_thrust: 'thrust', dragonbane: 'slam', axe_cleave: 'sweep', rampage: 'slam',
  earthshaker: 'slam', cataclysm: 'sweep', champions_wrath: 'slam', impale: 'thrust', phalanx: 'brace',
  rend: 'thrust', feral_frenzy: 'sweep', thousand_cuts: 'sweep', reaping_arc: 'sweep', iron_tempest: 'slam',
  twin_fists: 'thrust', hundred_fists: 'sweep', golden_cane: 'toss', hostile_takeover: 'slam',
  quick_volley: 'recoil', arrow_rain: 'toss', disengage: 'feint', eagle_eye: 'brace',
  quickdraw: 'feint', bullet_hell: 'recoil', deadshot: 'brace', collateral: 'recoil',
  shadow_stars: 'toss', smoke_bomb: 'feint', thousand_blades: 'sweep',
  elemental_bolt: 'thrust', wizard_meteor: 'cast', hex: 'feint', chaos_storm: 'cast',
  holy_light: 'cast', judgement: 'slam', searing_swing: 'sweep', pillar_of_flame: 'cast',
  shadow_step: 'feint', shield_wall: 'brace', set_spear: 'brace', arena_sweep: 'sweep',
  iaijutsu: 'thrust', umbrella_jab: 'thrust', quick_snip: 'thrust',
  brake_check: 'brace', never_skip_leg_day: 'slam',
  // Give the Dancer's three beats different weight shifts over the turn.
  crack: 'thrust', tempo: 'pivot', grand_finale: 'sweep',
  sea_legs: 'pivot', grog: 'lift', holy_aura: 'brace', lay_on_hands: 'lift',
  berserk_rage: 'pivot', iron_skin: 'brace', crowd_roar: 'lift', victory_rush: 'thrust',
  adrenaline_rush: 'pivot', bushido: 'brace', meditate: 'lift', inner_focus: 'brace',
  hire_bodyguards: 'fanOut', pay_off: 'tap', arcane_power: 'lift', dark_pact: 'brace',
  soul_siphon: 'pull', uplift: 'lift', burning_oath: 'slam', rekindle: 'lift',
};

// Profession skills retain their equipped tool's release marker. Give the
// builder, spender, utility, ultimate and alternate technique distinct
// preparation and follow-through even when using the class's second weapon.
const professionPoses = (Z, X, C, B, alternate) => ({ Z, X, C, B, alternate });
const PROFESSION_STANCES = {
  hawker: professionPoses('tap', 'sweep', 'brace', 'lift', 'toss'),
  fisher: professionPoses('toss', 'pull', 'brace', 'lift', 'fanOut'),
  tailor: professionPoses('tap', 'pull', 'brace', 'fanOut', 'cast'),
  delivery_rider: professionPoses('tap', 'thrust', 'feint', 'sweep', 'toss'),
  tuition_teacher: professionPoses('tap', 'toss', 'cast', 'lift', 'fanOut'),
  civil_servant: professionPoses('tap', 'slam', 'brace', 'sweep', 'thrust'),
  policeman: professionPoses('thrust', 'slam', 'brace', 'sweep', 'pivot'),
  ns_regular: professionPoses('tap', 'brace', 'lift', 'recoil', 'fanOut'),
  unemployed: professionPoses('thrust', 'pivot', 'brace', 'sweep', 'tap'),
  firefighter: professionPoses('recoil', 'fanOut', 'brace', 'pull', 'tap'),
  staff_nurse: professionPoses('toss', 'tap', 'cast', 'fanOut', 'brace'),
  estate_technician: professionPoses('tap', 'pivot', 'brace', 'slam', 'pull'),
  bus_captain: professionPoses('tap', 'pivot', 'brace', 'sweep', 'slam'),
  barber: professionPoses('thrust', 'pull', 'feint', 'fanOut', 'tap'),
  florist: professionPoses('toss', 'lift', 'cast', 'fanOut', 'brace'),
  wildlife_rescuer: professionPoses('toss', 'pull', 'brace', 'fanOut', 'recoil'),
  social_influencer: professionPoses('tap', 'fanOut', 'brace', 'lift', 'cast'),
  financial_advisor: professionPoses('tap', 'cast', 'brace', 'fanOut', 'lift'),
  property_agent: professionPoses('tap', 'sweep', 'brace', 'slam', 'thrust'),
  middle_manager: professionPoses('tap', 'lift', 'brace', 'fanOut', 'toss'),
  startup_founder: professionPoses('tap', 'lift', 'feint', 'fanOut', 'cast'),
  personal_trainer: professionPoses('lift', 'pull', 'tap', 'slam', 'brace'),
  kopitiam_barista: professionPoses('pull', 'fanOut', 'tap', 'lift', 'brace'),
  mrt_controller: professionPoses('tap', 'fanOut', 'feint', 'toss', 'brace'),
  queue_marshal: professionPoses('tap', 'sweep', 'brace', 'thrust', 'pivot'),
  durian_seller: professionPoses('tap', 'thrust', 'brace', 'slam', 'lift'),
  wedding_emcee: professionPoses('tap', 'lift', 'cast', 'fanOut', 'toss'),
  carpark_attendant: professionPoses('tap', 'pull', 'feint', 'fanOut', 'brace'),
  karung_guni: professionPoses('sweep', 'pull', 'brace', 'lift', 'tap'),
  event_photographer: professionPoses('tap', 'brace', 'pull', 'recoil', 'feint'),
  bubble_tea_barista: professionPoses('tap', 'toss', 'cast', 'fanOut', 'pull'),
  karaoke_host: professionPoses('tap', 'lift', 'cast', 'fanOut', 'brace'),
};

function combatStance(ability, clip) {
  const hit = ability.strike || ability;
  const signature = SIGNATURE_STANCES[ability.id]
    || PROFESSION_STANCES[ability.cls]?.[ability.alternate ? 'alternate' : ability.key];
  if (signature) return COMBAT_STANCES[signature];
  if (ability.buff?.dodge >= .25) return COMBAT_STANCES.feint;
  if (ability.kind === 'guard' || ((ability.key === 'C' || ability.alternate) && ability.buff?.reduce)) return COMBAT_STANCES.brace;
  if (clip.shot) {
    if (clip.tracks.flash || (clip.tracks.draw && !clip.trail)) return COMBAT_STANCES.recoil;
    return clip.tracks.charge ? COMBAT_STANCES.cast : COMBAT_STANCES.toss;
  }
  if (hit.cleave || hit.aoe || hit.chain || clip.tracks.spin) return COMBAT_STANCES.sweep;
  if (clip.dust || hit.stun >= 2) return COMBAT_STANCES.slam;
  return COMBAT_STANCES.thrust;
}

function stanceWeight(u, peak) {
  if (u <= 0 || u >= 1) return 0;
  return EASE.io(u <= peak ? u / peak : (1 - u) / (1 - peak));
}

// Signed arm lifts are relative to the equipped item's natural carry.
// The Ranger can use either bow. Only the longbow has a separate lift
// channel, and none of these poses draws a string or releases a shot.
const SUPPORT_POSES = {
  aimed_shot: { bx: -.65, lean: -.045, crouch: .55, main: .92, bow: .76 },
  steady_aim: { bx: .75, lean: .06, crouch: 2.4, main: .58, bow: .54 },
  deadeye: { bx: -1.8, by: -1.25, lean: -.12, main: 1.32, bow: 1 },
  camouflage: { bx: -2.25, lean: .08, crouch: 3.1, main: -.32, off: .74 },
  ranger_technique: { bx: 1.55, lean: .14, crouch: 1.3, main: .35, bow: .32 },
  parry: { bx: -.95, lean: -.075, crouch: 1.8, main: .85, off: .4 },
  hold_fast: { bx: 1.55, lean: .12, crouch: 2.8, main: .22, off: 1.4 },
  unbreakable: { bx: -.55, lean: .055, crouch: 3, main: .64, off: -.45 },
  stand_firm: { bx: 1.9, lean: .04, crouch: 1.75, main: .4, off: .72 },
  deflecting_palms: { bx: 1.1, lean: .08, crouch: 1.4, main: 1.1, off: .9 },
  shadow_clone: { bx: -1.5, by: -1.2, lean: -.08, main: .57, off: -.85 },
  mana_shield: { bx: .88, by: -.85, lean: .05, main: .53, off: 1.48 },
  dancer_technique: { bx: -2.1, by: -1.7, lean: -.115, main: .58, off: 1.38 },
  service_counter: { bx: 1.2, lean: .09, crouch: 1.5, main: .76, off: .36 },
  queue_marshal_c: { bx: 1.4, lean: .06, crouch: 1.05, main: .88, off: 1.16 },
  durian_seller_c: { bx: -.6, lean: -.12, crouch: 2.6, main: .69, off: -.46 },
  karung_guni_c: { bx: .95, lean: .14, crouch: 2.3, main: -.14, off: .81 },
  mrt_controller_technique: { bx: .42, lean: -.045, main: 1.05, off: 1.2 },
  karaoke_host_technique: { bx: -.9, lean: -.075, crouch: 1.38, main: .95, off: -.72 },
  evade: { bx: -2.8, lean: -.13, crouch: 2, main: -.34, off: .9 },
  ward: { bx: 1.25, lean: .115, crouch: 2.6, main: .36, off: 1.18 },
  highGuard: { bx: -.75, lean: -.07, crouch: 1.05, main: .91, off: 1.3 },
  restore: { by: -2.35, lean: -.07, main: .28, off: 1.36 },
  centre: { bx: -.7, lean: .085, crouch: 1.85, main: .56, off: -1.28 },
  rally: { by: -1.55, lean: -.105, main: .97, off: .48 },
};

// A support cast can coincide with a normal swing. Leave both hands to
// the attack and ease out the extra body motion around both contacts,
// including clips whose far hand lands first.
function supportWeight(frame) {
  if (frame.kind !== 'combat') return 1;
  if (!frame.hits?.length) return 0;
  const gap = Math.max(Math.min(...frame.hits) - frame.u, frame.u - Math.max(...frame.hits));
  return .65 * EASE.io(Math.max(0, Math.min(1, (gap - .03) / .18)));
}

function supportGesture(game, frame) {
  const cue = game.supportPose;
  if (!cue || frame.calm || game.player.alive === false || game.playerStun > 0) return;
  const age = game.playMs - cue.at;
  if (!(age >= 0 && age < 490)) return;
  const ab = ABILITY_BY_ID[cue.id];
  if (!ab) return;
  const heal = ab.kind === 'heal' || ab.healFrac > 0;
  const ward = ab.kind === 'guard' || ab.buff?.reduce > 0;
  const evade = ab.buff?.dodge > 0 || ab.id === 'shadow_clone';
  const u = age / (heal ? 490 : evade ? 350 : 410);
  if (u >= 1) return;
  const weight = supportWeight(frame);
  if (!weight) return;
  const pose = SUPPORT_POSES[ab.id] || (evade ? SUPPORT_POSES.evade
    : ward ? (ab.alternate ? SUPPORT_POSES.highGuard : SUPPORT_POSES.ward)
    : heal ? (ab.alternate ? SUPPORT_POSES.centre : SUPPORT_POSES.restore)
    : SUPPORT_POSES.rally);
  const ch = frame.ch;
  const body = weight * stanceWeight(u, heal ? .47 : .34);
  ch.bx += (pose.bx || 0) * body;
  ch.by += (pose.by || 0) * body;
  ch.lean += pose.lean * body;
  ch.crouch += (pose.crouch || 0) * body;
  if (pose === SUPPORT_POSES.restore) ch.crouch += weight * 1.9 * stanceWeight(u * 2.4, .38);
  if (frame.kind === 'combat') return;
  const hand = stanceWeight(u, heal ? .56 : .44);
  if (pose.bow && frame.weapon === 'longbow') ch.bowLift = pose.bow * hand;
  else ch.raiseMain = pose.main * hand;
  ch.raiseOff = (pose.off || 0) * hand;
}

const WEAPON_SPECIAL = { id: 'weapon_special', tier: 'ultimate' };
function addCombatStance(ch, clip, u, id) {
  const ability = id === WEAPON_SPECIAL.id ? WEAPON_SPECIAL : ABILITY_BY_ID[id];
  if (!ability?.id || !clip.hits?.length) return;
  const { ready, finish } = combatStance(ability, clip);
  // A dual weapon can release the off hand first. Use the outer limits of
  // both hands' markers, leaving the pose at either release untouched.
  const first = Math.min(...clip.hits), last = Math.max(...clip.hits);
  const strong = ability.tier === 'ultimate';
  const scale = strong ? 1.45 : ability.tier === 'threshold' ? 1.1 : (ability.key === 'C' || ability.alternate) ? .75 : .6;
  const winding = u <= first;
  const pose = winding ? ready : finish;
  const phase = winding ? u / first : (u - last) / (1 - last);
  const weight = scale * stanceWeight(phase, winding ? .66 : strong ? .45 : .27);
  if (!weight) return;
  for (const name in pose) ch[name] += pose[name] * weight;
}

// ---------------- Dual wielding: both hands strike ----------------
// The main hand acts on sword/strike/reach/arc, the off hand on back (the back
// arm's swing; negative is forward), strike2, reach2 and arc2. The game deals
// a dual-wield attack as a main-hand hit plus an off-hand hit together, so each
// clip lands both blows within the one swing, the off hand's second: one hand
// coils while the other cuts, a real left-right flurry. Every dual weapon
// kind has two clips, played in turn.
/** One hand's blow: coil from c, held to w, land at h, hold, back to guard by r. */
function blow(c, w, h, r, { wind = 0.5, swing = 1.4, reach = 5, hold = 0.05, over = 0.14, drive = 'in' } = {}) {
  const f = h + hold, o = Math.min(r - 0.06, f + 0.08);
  return {
    at: h,
    rot: [[c, -wind * 0.85, 'out'], [w, -wind, 'io'], [h, swing, drive], [f, swing * 0.97, 'lin'], [r, 0, 'io']],
    swap: [[h - 0.04, 0, 'lin'], [h - 0.015, 1], [f + 0.05, 1], [r - 0.03, 0]],
    reach: [[c, -1.5], [w, -2], [h, reach, drive], [f, reach * 0.95], [r, 0, 'io']],
    arc: [[c, 0.85, 'out'], [w, 1, 'io'], [h, 3, 'lin'], [f, 3, 'lin'], [r - 0.004, 4, 'io'], [r, 0, 'step']],
    whip: [[f, 0, 'lin'], [o, over, 'out'], [r - 0.01, 0, 'io']],
    smear: [[w, 0, 'lin'], [h, 1, 'in'], [f + 0.02, 0.5], [o + 0.03, 0]],
  };
}
/** A dual-wield clip from its main-hand and off-hand blows (each one or more)
 *  plus whole-body tracks. Off-hand angles are mirrored (negative is forward). */
function dualClip(main, off, body, trails) {
  const join = (list, key, sign = 1) => T([[0, 0], ...list.flatMap((b) => b[key].map(([t, v, e]) => [t, v * sign, e])), [1, 0]]);
  return { ...trails, hits: [...main.map((b) => b.at), ...off.map((b) => b.at)], tracks: {
    sword: join(main, 'rot'), strike: join(main, 'swap'), reach: join(main, 'reach'),
    arc: join(main, 'arc'), whip: join(main, 'whip'), smear: join(main, 'smear'),
    back: join(off, 'rot', -1.35), strike2: join(off, 'swap'), reach2: join(off, 'reach'),
    arc2: join(off, 'arc'), whip2: join(off, 'whip'), smear2: join(off, 'smear'),
    trail: trailAt(main[0].at), trail2: trailAt(off[0].at),
    ...body,
  } };
}
// One step for the pair. The front foot plants on the first contact, then
// the rear heel turns into the second without resetting the hips to guard.
// Crossing daggers share one drive because their contacts nearly coincide.
function lunges([first, last = first], { push, lean, hop = 0 }) {
  const coil = first - .17, turn = (first + last) * .5;
  const transfer = (hit, recoil) => first === last ? [] : [[first, hit], [turn, recoil]];
  return {
    bx: T([[0, 0], [coil, -.4 * push], [first - .08, 0, 'in'],
      ...transfer(.74 * push, .48 * push), [last, push], [last + .08, .92 * push], [1, 0]]),
    lean: T([[0, 0], [coil, -.65 * lean], [first - .085, -.28 * lean],
      ...transfer(.83 * lean, -.16 * lean), [last, lean], [last + .075, lean * .9], [1, 0]]),
    crouch: T([[0, 0], [coil, 1.6], ...transfer(.6, 1.45), [last, .3], [last + .065, 1.2], [1, 0]]),
    squash: T([[0, 0], [coil, .04], [first - .055, -.04],
      ...transfer(.04, .015), [last - .045, -.035], [last + .035, .055], [last + .16, 0], [1, 0]]),
    by: T([[0, 0], [first, 0], ...(hop ? [[turn + .025, -.55 * hop], [last, 0, 'in']] : []), [1, 0]]),
    liftF: T([[0, 0], [coil - .025, 0], [first - .085, 2.3], [first, 0, 'in'], [1, 0]]),
    liftB: T([[0, 0], [first, 0], [turn + .045, 1.7 + .3 * hop], [last + .16, 0], [1, 0]]),
  };
}
const trailAt = (h, hold = 0.06) => T([[0, 0], [h - 0.1, 0, 'lin'], [h + hold + 0.06, 1, 'out'], [1, 1]]);
const impacts = (...hits) => T([[0, 0], ...hits.flatMap((h) => [[h - 0.015, 0, 'lin'], [h, 1, 'snap'], [h + 0.05, 1], [h + 0.12, 0]]), [1, 0]]);
Object.assign(CLIPS, {
  // The far hand winds up during the jab and cuts as the front blade retracts.
  stab_dual: dualClip(
    [blow(0.08, 0.28, 0.39, 0.66, { wind: 0.21, swing: 0.6, reach: 9, hold: 0.04, over: 0.035, drive: 'io' })],
    [blow(0.36, 0.55, 0.63, 0.94, { wind: 0.72, swing: 1.4, reach: 4, hold: 0.035 })],
    { ...lunges([0.39, 0.63], { push: 4, lean: 0.12 }), impact: impacts(0.39, 0.63) },
    { trail: { kind: 'line', x0: 18, x1: 43, y: -11 }, trail2: { kind: 'arc', cx: 16, cy: -11, r: 18, a0: 1.24, a1: -1.5 } }),
  // A shallow front cut opens a line for the second dagger to lunge through.
  cross_dual: dualClip(
    [blow(0.08, 0.34, 0.42, 0.72, { wind: 0.83, swing: 1.56, reach: 4, hold: 0.032 })],
    [blow(0.15, 0.31, 0.44, 0.83, { wind: 0.19, swing: 0.92, reach: 9, hold: 0.04, over: 0.035, drive: 'io' })],
    { ...lunges([0.42], { push: 4, lean: 0.15 }), impact: impacts(0.42) },
    { trail: { kind: 'arc', cx: 17, cy: -14, r: 20, a0: -1.7, a1: 1.2 }, trail2: { kind: 'line', x0: 16, x1: 42, y: -7 } }),
  // Scimitars, A: a two-blade flurry, a main-hand slash then an off-hand
  // backslash, the off hand coiling while the main hand cuts.
  scim_dual: dualClip([blow(0.1, 0.33, 0.42, 0.68, { wind: 0.55, swing: 1.6, reach: 3 })], [blow(0.4, 0.61, 0.7, 0.95, { wind: 0.45, swing: 1.6, reach: 5 })],
    { ...lunges([0.42, 0.7], { push: 5, lean: 0.17, hop: 2 }), impact: impacts(0.42, 0.7) },
    { trail: SLASH_ARC, trail2: { kind: 'arc', cx: 8, cy: -12, r: 24, a0: 1.3, a1: -1.4 } }),
  // Scimitars, B: the same left-right rhythm cut lower and harder, a hop into the second blade.
  scim_dual_b: dualClip([blow(0.12, 0.34, 0.43, 0.68, { wind: 0.7, swing: 1.75, reach: 4 })], [blow(0.42, 0.62, 0.71, 0.95, { wind: 0.6, swing: 1.75, reach: 6 })],
    { ...lunges([0.43, 0.71], { push: 6, lean: 0.2, hop: 3 }), crouch: T([[0, 0], [0.34, 1.5, 'io'], [0.43, 0, 'in'], [0.62, 1.8, 'io'], [0.71, -0.5, 'in'], [1, 0, 'io']]), impact: impacts(0.43, 0.71) },
    { trail: { kind: 'arc', cx: 12, cy: -12, r: 26, a0: -1.8, a1: 1.2 }, trail2: { kind: 'arc', cx: 8, cy: -10, r: 24, a0: 1.5, a1: -1.2 } }),
  // Parangs lead with a heavy chop, then the rear blade cuts across it.
  parang_dual: dualClip([blow(0.1, 0.37, 0.45, 0.73, { wind: 0.9, swing: 1.7, reach: 3 })], [blow(0.39, 0.63, 0.71, 0.98, { wind: 0.65, swing: 1.55, reach: 4 })],
    { ...lunges([0.45, 0.71], { push: 4, lean: 0.17 }), impact: impacts(0.45, 0.71) },
    { trail: { kind: 'seg', x0: 14, y0: -31, x1: 34, y1: 0 }, trail2: SLASH_ARC }),
  parang_dual_b: dualClip([blow(0.12, 0.36, 0.44, 0.7, { wind: 0.75, swing: 1.65, reach: 3 })], [blow(0.34, 0.61, 0.7, 0.99, { wind: 0.9, swing: 1.75, reach: 4 })],
    { ...lunges([0.44, 0.7], { push: 5, lean: 0.2 }), impact: impacts(0.44, 0.7) },
    { trail: SLASH_ARC, trail2: { kind: 'seg', x0: 10, y0: -28, x1: 31, y1: 1 } }),
  // Kerambits, A: hooked rips, raised high and torn down, one hand then the other.
  rip_dual: dualClip([blow(0.1, 0.33, 0.41, 0.66, { wind: 0.8, swing: 1.55, reach: 3 })], [blow(0.42, 0.61, 0.69, 0.94, { wind: 0.6, swing: 1.7, reach: 4 })],
    { ...lunges([0.41, 0.69], { push: 4, lean: 0.18 }), crouch: T([[0, 0], [0.1, 2], [0.69, 2], [1, 0]]), impact: impacts(0.41, 0.69) },
    { trail: { kind: 'arc', cx: 26, cy: -10, r: 14, a0: -2.0, a1: 0.9 }, trail2: { kind: 'arc', cx: 22, cy: -8, r: 13, a0: -2.2, a1: 1.1 } }),
  // Kerambits, B: a low crouch and a quick hook, then a hop into the off hand's rip.
  rip_dual_b: dualClip([blow(0.08, 0.32, 0.4, 0.62, { wind: 0.5, swing: 1.5, reach: 3 })], [blow(0.4, 0.62, 0.71, 0.95, { wind: 0.9, swing: 1.7, reach: 5, hold: 0.07 })],
    { ...lunges([0.4, 0.71], { push: 5, lean: 0.18, hop: 2 }), crouch: T([[0, 0], [0.08, 2], [0.6, 2.5], [0.71, -0.5, 'in'], [1, 0, 'io']]), impact: impacts(0.4, 0.71) },
    { trail: { kind: 'arc', cx: 26, cy: -12, r: 16, a0: -2.0, a1: 1.0 }, trail2: { kind: 'arc', cx: 22, cy: -8, r: 13, a0: -2.2, a1: 1.1 } }),
  // Shurikens, A: one step carries both throws. The near arm is already
  // drawing in as the far shoulder comes around for the second release.
  throw_dual: { ...dualClip([blow(0.08, 0.3, 0.38, 0.59, { wind: 0.9, swing: 1.25, reach: 5, hold: 0.035 })], [blow(0.4, 0.6, 0.68, 0.93, { wind: 0.8, swing: 1.3, reach: 4 })],
    {
      bx: T([[0, 0], [0.21, -1.8], [0.4, 2.3], [0.54, 1.1], [0.7, 3.8], [1, 0]]),
      lean: T([[0, 0], [0.27, -0.08], [0.41, 0.13], [0.56, 0], [0.71, 0.16], [1, 0]]),
      crouch: T([[0, 0], [0.23, 2.2], [0.41, 1], [0.55, 1.8], [0.72, 0.5], [1, 0]]),
      liftF: T([[0, 0], [0.18, 1.8], [0.33, 0, 'in'], [1, 0]]),
      liftB: T([[0, 0], [0.56, 0], [0.72, 2.1], [0.91, 0], [1, 0]]),
    },
    { trail: { kind: 'line', x0: 18, x1: 46, y: -14 }, trail2: { kind: 'line', x0: 14, x1: 42, y: -8 } }), shot: true },
  // Shurikens, B: rise from a low coil. Keep the near hand back until
  // the far hand's star is clear, then finish with a quick second flick.
  throw_dual_b: { ...dualClip([blow(0.12, 0.57, 0.66, 0.9, { wind: 1, swing: 1.3, reach: 5 })], [blow(0.12, 0.34, 0.42, 0.65, { wind: 1, swing: 1.3, reach: 4, hold: 0.035 })],
    {
      bx: T([[0, 0], [0.28, -2.2], [0.45, 3.3], [0.55, 1.4], [0.68, 3.1], [1, 0]]),
      lean: T([[0, 0], [0.32, -0.11], [0.44, 0.16], [0.56, 0.02], [0.69, 0.13], [1, 0]]),
      crouch: T([[0, 0], [0.29, 2.8], [0.47, 1.3], [0.67, 0.4], [0.81, 0.9], [1, 0]]),
      liftB: T([[0, 0], [0.32, 0], [0.47, 2.2], [0.65, 0], [1, 0]]),
    },
    { trail: { kind: 'line', x0: 18, x1: 46, y: -14 }, trail2: { kind: 'line', x0: 14, x1: 42, y: -8 } }), shot: true },
});
// Clips that don't fit a family are written out in full.
Object.assign(CLIPS, {
  // Claws: a jab with the front paw, then a cross from the back one, the hips
  // turning into it (the second blow is the bigger one).
  flurry: dualClip([blow(0.1, 0.3, 0.38, 0.62, { wind: 0.3, swing: 0.6, reach: 6, over: 0.08 })], [blow(0.36, 0.58, 0.66, 0.93, { wind: 0.4, swing: 1.3, reach: 7 })],
    { ...lunges([0.38, 0.66], { push: 4, lean: 0.14 }), crouch: T([[0, 0], [0.1, 1.5], [0.58, 2], [0.66, 0, 'in'], [1, 0, 'io']]), impact: impacts(0.38, 0.66) },
    { trail: { kind: 'claw', x: 30, y: -14 }, trail2: { kind: 'claw', x: 26, y: -6 } }),
  // The Merchant's cane: a flick of the cane while the off hand flips a coin at the foe.
  coin_toss: { shot: true, hits: [0.44], tracks: {
    arc: T([[0, 0], ...arcKeys(0.2, 0.36, 0.43, 0.5, 0.82), [1, 0]]),
    whip: T([[0, 0], [0.5, 0, 'lin'], [0.58, 0.2, 'out'], [0.78, 0, 'io'], [1, 0]]),
    smear: T([[0, 0], [0.36, 0, 'lin'], [0.43, 0.8, 'in'], [0.55, 0], [1, 0]]),
    sword: T([[0, 0], [0.2, -0.38, 'out'], [0.36, -0.45, 'io'], [0.43, 0.65, 'in'], [0.5, 0.65], [1, 0, 'io']]),
    back: T([[0, 0], [0.3, 0.4, 'io'], [0.44, -1.9, 'in'], [0.5, -1.85], [0.72, -0.4], [1, 0, 'io']]),
    strike2: T([[0, 0], [0.3, 0], [0.44, 1], [0.5, 1], [0.78, 0], [1, 0]]),
    bx: T([[0, 0], [0.25, -1.1], [0.46, 2.6], [0.63, 2.1], [1, 0]]),
    lean: T([[0, 0], [0.31, -0.09], [0.47, 0.1], [0.74, -0.03], [1, 0]]),
    crouch: T([[0, 0], [0.3, 1.6], [0.45, 0], [0.66, 0.8], [1, 0]]),
    liftB: T([[0, 0], [0.32, 0], [0.48, 2], [0.68, 0], [1, 0]]),
  } },
  // Two pistols, A: the front arm eases down to clear the far hand's turn.
  pistols: { shot: true, tween: 0.2, hits: [0.32, 0.62], tracks: {
    ...gunTracks(0.1, 0.22, 0.32, { hold: 0.18 }),
    draw: T([[0, 0], [0.22, 1, 'out'], [0.4, 1], [0.65, 0.46], [0.78, 0.42], [1, 0]]),
    release: gunKick(0.32, 0.54), kick2: gunKick(0.62, 0.84),
    ...pistolPairBody(0.32, 0.62),
  } },
  // Two pistols, B: the back gun opens up first, then the front gun snaps up for the second shot.
  pistols_b: { shot: true, tween: 0.2, hits: [0.6, 0.3], tracks: {
    ...gunTracks(0.36, 0.5, 0.6, { hold: 0.18 }),
    draw: T([[0, 0], [0.36, 0.2], [0.5, 1, 'out'], [0.84, 1], [1, 0]]),
    kick2: gunKick(0.3, 0.52), release: gunKick(0.6, 0.82),
    ...pistolPairBody(0.3, 0.6),
  } },
  // One pistol: up and level, a held aim, one shot, a bigger kick.
  pistol_one: { shot: true, tween: 0.2, hits: [0.42], tracks: {
    ...gunTracks(0.14, 0.28, 0.42, { push: 1.25, lean: .052 }),
    squash: T([[0, 0], [.42, 0], [.53, .012], [.76, 0], [1, 0]]),
    draw: T([[0, 0], [0.28, 1, 'out'], [0.53, 1], [0.7, 0.8], [1, 0]]),
    crouch: T([[0, 0], [0.28, 0.8], [0.42, 0.8], [0.51, 1.5], [0.88, 0], [1, 0]]),
    release: gunKick(0.42, 0.66),
  } },
  // The rifle: crouch and brace, a long still aim, one heavy kick that rocks the body.
  rifle: { shot: true, tween: 0.2, hits: [0.6], tracks: {
    ...gunTracks(0.25, 0.42, 0.6, { kick: 0.2, push: 3.6, lean: 0.1, hold: 0.18 }),
    draw: T([[0, 0], [.11, .14], [.31, .91, 'io'], [.39, 1], [.74, 1], [.82, .88], [1, 0]]),
    release: gunKick(.6, .86),
    bx: T([[0, 0], [.16, -.45], [.4, 1.24], [.6, 1.24], [.676, -2.48, 'out'], [.85, .37], [1, 0]]),
    lean: T([[0, 0], [.24, .046], [.39, .093], [.6, .093], [.695, -.055], [.815, .057], [1, 0]]),
    crouch: T([[0, 0], [.29, 2.48], [.43, 2.17], [.6, 2.17], [.715, 2.8], [.86, 1.88], [1, 0]]),
    squash: T([[0, 0], [.6, 0], [.7, .016], [.9, 0], [1, 0]]),
  } },
  carbine: { shot: true, tween: 0.23, hits: [0.43], tracks: {
    ...gunTracks(0.12, 0.31, 0.43, { kick: 0.2, push: 3, lean: 0.09, hold: 0.13 }),
    draw: T([[0, 0], [0.29, 1, 'out'], [0.56, 1], [0.78, 0.26], [1, 0]]),
    release: gunKick(0.43, 0.65),
    crouch: T([[0, 0], [0.31, 1.3], [0.57, 1.1], [0.79, 0], [1, 0]]),
  } },
  hose_brace: { shot: true, tween: 0.24, hits: [0.49], tracks: {
    ...gunTracks(0.16, 0.32, 0.49, { kick: 0.1, push: 2, lean: 0.07, hold: 0.20 }),
    draw: T([[0, 0], [0.32, 1, 'out'], [0.70, 1], [1, 0]]),
    release: gunKick(0.49, 0.78),
    crouch: T([[0, 0], [0.32, 1.6], [0.70, 1.2], [1, 0]]),
  } },
  // The crossbow dips for the loading hand, then levels into its held aim.
  crossbow: { shot: true, tween: 0.2, hits: [0.6], tracks: {
    ...gunTracks(0.18, 0.36, 0.6, { kick: 0.12, push: 1.6, lean: 0.05, hold: 0.2 }),
    cock: T([[0, 0], [0.11, 0.46], [0.22, 1], [0.38, 0], [1, 0]]),
    draw: T([[0, 0], [0.12, 0.23], [0.22, 0.36], [0.38, 1], [0.6, 1], [0.7, 0.82], [1, 0]]),
    release: gunKick(0.6, 0.88),
    crouch: T([[0, 0], [0.22, 1.6], [0.38, 0.8], [0.6, 0.8], [0.68, 1.25], [0.92, 0], [1, 0]]),
  } },
  // Monk knuckles and gloves, A: a quick knuckle jab, then the gloved palm driven
  // home from the other hand, the hips turning into it (the palm is the heavier blow).
  fist_dual: dualClip([blow(0.1, 0.3, 0.38, 0.62, { wind: 0.35, swing: 0.8, reach: 6, over: 0.06 })], [blow(0.38, 0.6, 0.68, 0.94, { wind: 0.45, swing: 1.2, reach: 7, hold: 0.07 })],
    { ...lunges([0.38, 0.68], { push: 4, lean: 0.14 }), impact: impacts(0.38, 0.68) },
    { trail: { kind: 'line', x0: 16, x1: 38, y: -12 }, trail2: { kind: 'line', x0: 14, x1: 42, y: -6 } }),
  // Monk knuckles and gloves, B: a low stance, a rising knuckle uppercut, then a hop
  // into a long palm thrust.
  fist_dual_b: dualClip([blow(0.12, 0.34, 0.42, 0.66, { wind: 0.6, swing: 1.2, reach: 4 })], [blow(0.42, 0.62, 0.71, 0.95, { wind: 0.5, swing: 1.1, reach: 8, hold: 0.07 })],
    { ...lunges([0.42, 0.71], { push: 5, lean: 0.16, hop: 2 }), crouch: T([[0, 0], [0.2, 2.2, 'io'], [0.42, 0.5, 'in'], [0.62, 1.6, 'io'], [0.71, -0.5, 'in'], [1, 0, 'io']]), impact: impacts(0.42, 0.71) },
    { trail: { kind: 'arc', cx: 20, cy: -8, r: 14, a0: 1.2, a1: -1.4 }, trail2: { kind: 'line', x0: 14, x1: 46, y: -8 } }),
  // Bare fists: a jab, then a cross from the other hand.
  punch: dualClip([blow(0.1, 0.3, 0.38, 0.6, { wind: 0.3, swing: 0.7, reach: 5, over: 0.06 })], [blow(0.36, 0.58, 0.66, 0.92, { wind: 0.3, swing: 1.0, reach: 6, over: 0.1 })],
    { ...lunges([0.38, 0.66], { push: 3, lean: 0.1 }), impact: impacts(0.38, 0.66) },
    { trail: { kind: 'line', x0: 16, x1: 34, y: -12 }, trail2: { kind: 'line', x0: 12, x1: 36, y: -6 } }),
});
for (const clip of Object.values(CLIPS)) {
  clip.dur ??= 0;
  clip.loop ??= false;
  clip.beat ??= 0;
  if (clip.hits) Object.freeze(clip.hits);
}
export const HERO_CLIPS = CLIPS;
export const SERVE_RELEASE_MS = CLIPS.serve.dur * CLIPS.serve.releaseProp;

// Weapon type -> clip. Every weapon type in items.js (main and secondary) is
// covered; a missing or unknown type throws a punch.
export const WEAPON_CLIP = {
  dagger: 'stab', sword: 'slash', scimitar: 'slash_quick', parang: 'chop', katana: 'iai', kerambit: 'hook',
  mace: 'smash_light', warhammer: 'smash', battleaxe: 'smash_axe', '2h_sword': 'sweep',
  spear: 'thrust', halberd: 'reach_chop', longsword: 'reach_thrust', toya: 'staff_spin',
  claws: 'flurry', whip: 'lash', fan: 'fan_sweep', cane: 'coin_toss', shuriken: 'throw', chakram: 'throw_wide',
  shortbow: 'bow_quick', longbow: 'bow', crossbow: 'crossbow', pistol: 'pistol_one', rifle: 'rifle',
  staff: 'cast', wand: 'flick', orb: 'orb',
  knuckles: 'punch', monk_gloves: 'punch',   // a Monk's fists: one hand at a time unless paired (DUAL_CLIPS)
  wok: 'wok_toss', casting_rod: 'rod_cast', thread_spool: 'spool_cast',
  delivery_bag: 'bag_swing', workbook: 'workbook_cast', clipboard: 'briefcase_swing',
  patrol_baton: 'baton_swing', service_carbine: 'carbine', folding_umbrella: 'umbrella_sweep',
  rescue_hose: 'hose_brace', first_aid_kit: 'treatment_toss', service_spanner: 'spanner_swing',
  steering_wheel: 'wheel_turn', barber_shears: 'shears_thrust', flower_basket: 'flower_cast', rescue_net: 'net_throw',
  selfie_stick: 'selfie_snap', calculator: 'calculator_tap',
  open_house_sign: 'sign_slam', laser_pointer: 'pointer_flick',
  laptop: 'laptop_pitch', kettlebell: 'kettlebell_swing',
  ...Object.fromEntries(NEIGHBOURHOOD_PROFESSIONS.map(({ weapon, clip }) => [weapon, clip])),
  censer: 'censer',   // a censer is swung back and flung out on its chain
};
// Dual-wield kinds (equipment.js dualType) -> their two clips, played in turn.
export const DUAL_CLIPS = {
  dagger: ['stab_dual', 'cross_dual'], scimitar: ['scim_dual', 'scim_dual_b'],
  parang: ['parang_dual', 'parang_dual_b'],
  kerambit: ['rip_dual', 'rip_dual_b'], pistol: ['pistols', 'pistols_b'],
  shuriken: ['throw_dual', 'throw_dual_b'], knuckles: ['fist_dual', 'fist_dual_b'],
};
/** The clip for an attack with this weapon type; `variant` counts attacks, so
 *  dual wielders alternate between their two clips. */
export function weaponClipId(type, dualWield = false, variant = 0) {
  // Gloves can fill either hand in a Monk's pair, including two gloves.
  const pair = dualWield && DUAL_CLIPS[type === 'monk_gloves' ? 'knuckles' : type];
  if (pair) return pair[variant % pair.length];
  if (type === 'dagger' && variant % 2) return 'dagger_slash';
  return WEAPON_CLIP[type] || 'punch';
}

// ---------------- Life-skill actions -> clips ----------------
const FISH_CLIP = { net: 'fish_net', rod: 'fish_rod', lobster_pot: 'fish_cage', harpoon: 'fish_harpoon' };
// Each fishing tool's three parts (see fishFrame): the cast (none for the
// harpoon, which is simply raised and aimed), the wait, and the haul played
// when the game lands a fish; waitMin is the least time the wait is shown.
export const FISHING = {
  rod: { cast: 'fish_rod_cast', wait: 'fish_rod', haul: 'fish_rod_reel', waitMin: 700 },
  net: { cast: 'fish_net_cast', wait: 'fish_net', haul: 'fish_net_haul', waitMin: 600 },
  lobster_pot: { cast: 'fish_cage_lower', wait: 'fish_cage', haul: 'fish_cage_raise', waitMin: 600 },
  harpoon: { cast: null, wait: 'fish_harpoon', haul: 'fish_harpoon_throw', waitMin: 500 },
};
// Player actions with their own life-skill clips. A stall serves when a dish is sold.
export const SKILL_ACTION_TYPES = ['woodcut', 'mine', 'fish', 'forage', 'garden', 'reclaim', 'cook', 'cookdish', 'smelt', 'smith', 'craft', 'hunt', 'dive', 'excavate',
  'recipe', 'firemake', 'farm', 'hive', 'pen', 'orchid', 'wau', 'songbird', 'thieve', 'stall', 'agility', 'pray', 'rest', 'bury', 'offer'];
const RECIPE_CLIPS = {
  herblore: 'herb', hawkering: 'stir', archaeology: 'restore', pottery: 'throw_pot', tea_blending: 'blend_tea',
  kopi_brewing: 'blend_tea', kueh_making: 'stir',
  papermaking: 'press_paper', enchanting: 'weave_glyph', tinkering: 'tune_gear', wau: 'wau_frame',
};
const ORCHID_CLIPS = { pot: 'orchid_pot', cut: 'orchid_cut', cross: 'orchid_cross' };

function constructionClip(a) {
  const station = a.recipe?.at?.[0] || a.obj?.def?.type;
  return station === 'saw' ? 'saw' : station === 'kiln' ? 'kiln' : 'build';
}
/** The clip for a player action, or null for anything that isn't a life skill. */
export function actionClipId(a) {
  if (!a) return null;
  switch (a.type) {
    case 'woodcut': return 'woodcut';
    case 'mine': return 'mine';
    case 'forage': case 'garden': case 'reclaim': return 'forage';
    case 'fish': return FISH_CLIP[a.obj?.def?.tool] || 'fish_net';
    case 'cook': return 'cook';
    case 'cookdish': return 'stir';
    case 'smelt': return 'smelt';
    case 'smith': return 'smith';
    case 'craft': return a.recipe?.inputs?.[0]?.id === 'clay' ? 'throw_pot' : 'craft';
    case 'hunt': return 'hunt';
    case 'dive': return 'dive';
    case 'recipe':
      if (a.skill === 'construction') return constructionClip(a);
      if (a.skill === 'fletching') return a.recipe?.tool === 'knife' ? 'fletch' : 'fletch_bind';
      return RECIPE_CLIPS[a.skill] || (a.recipe?.tool === 'knife' ? 'fletch' : 'craft');
    case 'excavate': return 'excavate';
    case 'firemake': return 'firemake';
    case 'farm': {
      const o = a.obj;
      if (o?.crop) return o.growLeft > 0 ? null : 'farm_harvest';   // just looking at a growing crop
      return a.seed || !o ? 'farm_plant' : 'farm_dig';
    }
    case 'orchid': return ORCHID_CLIPS[a.job] || null;
    case 'hive': return a.mode === 'harvest' ? 'hive_smoke' : a.mode === 'stock' ? 'hive_stock' : null;
    case 'pen': return a.mode === 'collect' ? 'pen_collect' : a.mode === 'feed' ? 'pen_feed' : null;
    case 'wau': return a.t > 0 ? 'wau_fly' : null;
    case 'songbird': return a.t > 0 ? 'bird_listen' : null;
    case 'thieve': return 'pickpocket';
    case 'stall': return 'stall';
    case 'agility': return agilityClipId(a.obj);
    case 'pray': return 'pray';
    case 'rest': return 'rest';
    case 'bury': return 'bury';
    case 'offer': return 'offer';
    default: return null;
  }
}
// Actions that play a clip when they report a result, including each successful steal at a stall.
const ARRIVAL = new Set(['farm', 'hive', 'pen', 'orchid', 'thieve', 'stall', 'pray', 'rest', 'bury', 'offer']);

/** The item drawn in the hero's hand for an action: their own tool where one
 *  is needed (the one wielded, else the one in the pack), else what they work. */
function itemWithTool(game, tag) {
  const best = bestTool(game, tag);   // the tier in use (tools.js), so a rune axe swings a rune axe
  if (best) return best;
  const w = game?.equipment?.get?.('weapon');
  if (w && ITEMS[w]?.tool === tag) return w;
  const slot = game?.inventory?.slots?.find((s) => s && ITEMS[s.id]?.tool === tag);
  if (slot) return slot.id;
  return Object.keys(ITEMS).find((id) => ITEMS[id].tool === tag) || null;
}
export function actionPropId(game, a) {
  if (!a) return null;
  const ingredient = (input) => Array.isArray(input) ? input[0] : input?.id;
  const first = (r) => ingredient(r?.inputs?.[0]) || null;
  switch (a.type) {
    case 'woodcut': return itemWithTool(game, 'axe');
    case 'mine': return itemWithTool(game, 'pickaxe');
    case 'forage': case 'garden': case 'reclaim': return a.obj?.def?.gives || null;
    case 'fish': return itemWithTool(game, a.obj?.def?.tool || 'net');
    case 'cook': return a.rawId || null;
    case 'cookdish': return 'pot';
    case 'smelt': return first(a.recipe);
    case 'smith': return itemWithTool(game, 'hammer');
    case 'craft': return a.recipe?.tool ? itemWithTool(game, a.recipe.tool) : first(a.recipe);
    case 'hunt': return itemWithTool(game, 'snare');
    case 'recipe': {
      if (a.skill === 'hawkering' || a.skill === 'kueh_making') return 'pot';
      if (a.skill === 'kopi_brewing') return a.recipe?.result || 'terracotta_teacup';
      if (a.skill === 'herblore') return 'herb_mortar';
      if (a.skill === 'tea_blending') {
        const vessel = a.recipe?.inputs?.find((input) => /(?:cup|teapot|jar)$/.test(ingredient(input)));
        return ingredient(vessel) || first(a.recipe);
      }
      if (a.skill === 'papermaking') return a.recipe?.result || null;
      const tool = a.recipe?.tool || (a.skill === 'archaeology' ? 'brush' : null);
      return tool ? itemWithTool(game, tool) : first(a.recipe);
    }
    case 'excavate': return itemWithTool(game, 'trowel');
    case 'firemake': return itemWithTool(game, 'tinderbox');
    case 'farm': return a.seed || null;
    case 'orchid': return a.job === 'pot' ? ORCHID_BY_ID[a.kind]?.seedling || null : a.job === 'cut' ? a.obj?.kind || null : a.father?.kind || null;
    case 'hive': return a.mode === 'harvest' ? 'bee_smoker' : a.mode === 'stock' ? 'hive_frame' : null;
    case 'pen': return a.mode === 'feed' ? 'kampong_feed' : a.mode === 'collect' ? (a.obj?.def?.farm === 'hens' ? 'egg' : null) : null;
    case 'bury': case 'offer': return 'bones';
    default: return null;
  }
}

// ---------------- Sampling ----------------
const SOFTEN_SKILL = ['bx', 'by', 'lean', 'squash', 'liftF', 'liftB'];
const SOFTEN_COMBAT = [...SOFTEN_SKILL, 'crouch'];
/** Sample a clip at u (0..1). Its shared hit times are indexed by hand. */
export function sampleHeroClip(id, u, info = {}) {
  const clip = CLIPS[id] || CLIPS.idle;
  const ch = {};
  for (const name of HERO_CHANNELS) ch[name] = sampleTrack(clip.tracks[name], u, clip.hands && name !== 'impact');
  if (info.ability && !info.calm && !NAMED_ATTACK_CLIPS.has(id)) addCombatStance(ch, clip, u, info.ability);
  if (info.jobClass === 'swordsman' && (id === 'slash' || id === 'chop')) {
    ch.blade = swordsmanBladePhase(u, clip.hits[0]);
  }
  // Retain the work, its tool and the instant of contact, but make the body
  // rock and arm travel smaller when the player asks for less motion.
  if (clip.hands && info.calm) {
    for (const name of SOFTEN_SKILL) ch[name] *= .35;
    const restClip = id === 'photo_snap' ? CLIPS.photo_frame : clip;
    for (const name of ['hand', 'off']) {
      const rest = restClip.tracks[name]?.[0]?.[1] || 0;
      ch[name] = rest + (ch[name] - rest) * .72;
    }
  } else if (clip.hits?.length && info.calm) {
    for (const name of SOFTEN_COMBAT) ch[name] *= .42;
  }
  ch.prop = wrapWrist(ch.prop);
  ch.mix = clip.hands ? 1 : 0;
  // The clip walks the painted attack arms through their pictures (arc).
  ch.paint = clip.tracks.arc || clip.tracks.arc2 ? 1 : 0;
  const tool = u >= (clip.takeProp ?? 0) && u < (clip.releaseProp ?? Infinity) ? info.tool || null : null;
  return { id, u, kind: info.kind || (clip.hands ? 'skill' : 'combat'), ch, tool, hits: clip.hits, theft: !!clip.theft,
    upright: !!clip.upright, trail: clip.trail || null, trail2: clip.trail2 || null, dust: !!clip.dust, tween: clip.tween ?? 1, guardIn: !!clip.guardIn,
    jobClass: info.jobClass, low: !!info.low, calm: !!info.calm, weapon: info.weapon || null, offhand: info.offhand || null };
}

// ---------------- Per-hero state and blending ----------------
// Changing clip eases from the pose last drawn to the new one over
// CLIP_BLEND_MS, so walking -> chopping -> idle never snaps. Attacks last only
// 120-300ms, so they blend in far quicker, or the wind-up would be lost.
export const CLIP_BLEND_MS = 160;
const COMBAT_BLEND_MS = 50;
const WORK_BLEND_MS = 92;
const CONTACT_SETTLE_MS = 42;
const NO_BLEND = new Set(['arc', 'arc2', 'spin', 'trail', 'trail2', 'paint', 'impact']);
const _states = new WeakMap();
const _watched = new WeakSet();
function stateOf(p) {
  let st = _states.get(p);
  if (!st) {
    st = { id: null, u: 0, t0: 0, from: null, out: null, lastTool: null, lastUpright: false, one: null, pending: null,
      prevAction: null, prevRecipe: null, prevRaw: null, prevClip: null, prevAt: false, prop: null, propFor: null, workCue: null, workClock: null, kite: null,
      swings: 0, lastSk: -1, attackSerial: 0, frameSerial: 0, skillSwing: false, fish: null, caught: null, crossing: null, photoStarted: null,
      blowAt: -1, blowId: null, blowMs: 0, blowShot: false, blowFrom: 0, blowSerial: 0, blowAim: null,
      blowWeapon: null, blowOffhand: null, blowAbility: null,
      leftBlow: false, firstHitAt: 0, stopMs: 0, hitTimes: [], lookX: null, turnAt: 0, turnMs: 0 };
    _states.set(p, st);
  }
  return st;
}

/** Blend a sampled frame against the hero's last one (mutates and returns it). */
export function blendHeroFrame(st, frame, now) {
  const restart = frame.id === st.id && !CLIPS[frame.id]?.loop
    && (frame.attackSerial ? frame.attackSerial !== st.frameSerial : frame.u < st.u - 0.05);
  if (frame.id !== st.id || restart) {
    st.from = st.out ? { ...st.out } : null;
    st.fromTheft = st.theft;
    // A first press should already show the start of the new stance on
    // the next paint. Advance only the blend, never a clip or a hit clock.
    const entering = (st.id === 'idle' || st.id === 'walk') && !frame.calm;
    const lead = entering ? frame.kind === 'skill' ? 14 : frame.kind === 'combat' ? 6 : 0 : 0;
    st.t0 = now - lead; st.id = frame.id;
  }
  st.u = frame.u;
  st.frameSerial = frame.attackSerial || 0;
  const ms = frame.entryBlend ?? (frame.kind === 'combat' ? COMBAT_BLEND_MS : CLIP_BLEND_MS);
  const k = st.from ? Math.min(1, Math.max(0, (now - st.t0) / ms)) : 1;
  if (k < 1) {
    const w = EASE.io(k), ch = frame.ch, f = st.from;
    // The painted arms' picture walk, the spin and the swooshes jump rather than blend: an
    // eased arc from follow-through back to rest would replay the swing backwards.
    for (const name in ch) if (!NO_BLEND.has(name)) {
      const delta = ch[name] - f[name];
      ch[name] = name === 'prop' ? wrapWrist(f[name] + wrapWrist(delta) * w) : f[name] + delta * w;
    }
    // The tool fades with the work arm, without disappearing out of its fist.
    if (ch.mix > 0.01 && !frame.tool && st.lastTool) {
      frame.tool = st.lastTool;
      frame.upright = st.lastUpright;
    }
    if (frame.kind === 'pose' && st.fromTheft && ch.mix > 0.01) frame.theft = true;
  } else st.from = null;
  st.out = frame.ch;
  st.theft = frame.theft;
  st.lastTool = frame.tool;
  st.lastUpright = frame.upright;
  return frame;
}

/** Is the hero standing at their work (adjacent to it, or on the fire's tile)? */
function atWork(p, a) {
  if (p.isMoving) return false;
  if (a.type === 'firemake') return a.tile && p.x === a.tile.x && p.y === a.tile.y;
  const o = a.obj;
  return !!o && Math.max(Math.abs(p.x - o.x), Math.abs(p.y - o.y)) <= 1;
}

/** Keep the first stroke on the work beat, but raise the tool from rest on arrival. */
function workFrameClock(game, st, action, id, clip, now) {
  if (st.workClock?.action !== action || st.workClock?.id !== id || st.workClock.recipe !== action.recipe) {
    const left = TICK_MS - (game.tickAcc || 0);
    const first = clip.dur === 'tick' && st.id === 'walk' && left > 0 && left < TICK_MS ? now + left : null;
    st.workClock = { action, id, recipe: action.recipe, start: now, first };
  }
  const { start, first } = st.workClock;
  if (clip.dur === 'tick') {
    const synced = ((game.tickAcc || 0) / TICK_MS + clip.beat) % 1;
    if (first === null) return { u: synced };
    const u = now < first ? clip.beat * ((now - start) / (first - start)) : synced;
    return { u, entryBlend: Math.max(28, Math.min(CLIP_BLEND_MS, first - start)) };
  }
  const phase = Math.max(0, now - start) / dur(clip);
  return { u: clip.loop ? phase % 1 : Math.min(1, phase) };
}

/** Turn the drawing, leaving movement and targeting free to take another direction. */
function heroLook(p, st, frame, now) {
  // A vertical attack has its own facing. Keep it between strikes on
  // the same foe, without turning a walk, work pose or new target.
  const engaged = frame.id === 'idle' && !p.isMoving && p.target && p.target.alive !== false
    && p.target === st.blowAim?.target && !p.action;
  const aim = frame.kind === 'combat' || engaged ? st.blowAim : null;
  const faceX = aim?.faceX ?? p.faceX;
  if (frame.calm) st.turnMs = 0;
  else if (st.lookX != null) {
    const remaining = st.turnMs ? Math.max(0, 1 - (now - st.turnAt) / st.turnMs) : 0;
    const duration = Math.min(TURN_MS, frame.turnMs ?? TURN_MS);
    const reverse = st.lookX !== faceX;
    // A quick attack can start halfway through a walking turn. Finish
    // the same turn by contact without snapping back to its first pose.
    if (reverse || (remaining && duration < st.turnMs)) {
      st.turnMs = duration;
      st.turnAt = now - (reverse ? remaining : 1 - remaining) * duration;
    }
  }
  st.lookX = faceX;
  return { facing: aim?.facing ?? p.facing, faceX, elevation: aim?.elevation ?? 0,
    turn: st.turnMs ? Math.max(0, 1 - (now - st.turnAt) / st.turnMs) : 0 };
}

/** Listen once per game for the beats the clips react to. */
function watch(game) {
  if (_watched.has(game) || !game.bus?.on) return;
  _watched.add(game);
  game.bus.on('levelup', () => { const st = stateOf(game.player); st.pending = { id: 'cheer', at: 0 }; st.propFor = null; });
  // A better tool picked up, wielded or (with that level-up) now usable is
  // the one the game works with from here on, so the hand changes to it too:
  // the tool in hand is looked up again on the next frame.
  const retool = () => { stateOf(game.player).propFor = null; };
  game.bus.on('inventory', retool);
  game.bus.on('equipment', retool);
  // A boss falling earns the same cheer (and the painted victory face).
  game.bus.on('sfx', (e) => { if (e === 'bossdie') stateOf(game.player).pending = { id: 'cheer', at: 0 }; });
  const workingPose = (id, action, prop = null, target = action?.obj) => {
    stateOf(game.player).workCue = { id, action, start: null, prop, target };
  };
  game.bus.on('skillpose', (e) => {
    if (!e) return;
    const id = e.id || actionClipId(e.action);
    if (!CLIPS[id]?.hands) return;
    const st = stateOf(game.player);
    if (e.agility) st.crossing = { id, start: null, target: e.target };
    else if (e.duringWork) workingPose(id, e.action, e.prop ?? actionPropId(game, e.action), e.target);
    else st.pending = { id, at: 0, action: e.action, prop: e.prop ?? actionPropId(game, e.action), target: e.target ?? e.action?.obj };
  });
  game.bus.on('wau', (e) => {
    if (e === 'gust' && game.player.action?.type === 'wau') workingPose('wau_tug', game.player.action);
  });
  game.bus.on('songbirds', (e) => {
    if (e === 'answer' && game.player.action?.type === 'songbird') workingPose('bird_whistle', game.player.action);
  });
  game.bus.on('xp', (e) => {
    const p = game.player, st = stateOf(p);
    // Fishing draws its own splashes, timed to the line (drawFishingGear).
    if (e?.skill !== 'fishing') beatFx(game, e?.skill, p.action || st.prevAction);
  });
  // A fish landed (skilling.js resolveFish): the next haul brings this one in.
  game.bus.on('fishcatch', (e) => { if (e?.id) stateOf(game.player).caught = e; });
}

/** This frame's animation for the player: which clip, how far through, blended. */
export function heroAnimFrame(game, now) {
  const p = game?.player;
  if (!p) return null;
  watch(game);
  const st = stateOf(p);
  const a = p.action;
  const low = !!game.lowFx;
  const jobClass = game.jobClass;
  // Continuous work finishes the motion already on screen. One-shot actions
  // explicitly report a successful pose, including those resolved on click.
  if (st.prevAction && !a && !p.isMoving) {
    const id = st.prevClip;
    if (id && st.prevAction.type !== 'fish' && st.prevAction.type !== 'dive' && st.prevAt) {
      const clip = CLIPS[id];
      const u = st.id === id ? st.u : clip.beat;
      st.one = { id, start: now - u * dur(clip), prop: st.prop };
    }
  }
  if (st.pending) {
    const { id, at, action, prop, target } = st.pending;
    if (!action || action !== a || !atWork(p, a)) {
      const previous = st.prevAction;
      const sameWork = action && previous && (action === previous || (previous.type === action.type && previous.obj === action.obj && st.prop === prop));
      const u = sameWork && id === st.id ? st.u : at;
      st.one = { id, start: now - u * dur(CLIPS[id]), prop: prop || null, target };
    }
    st.pending = null;
  }
  // Remember what the action was (and whether the hero had got to it).
  if (a !== st.prevAction) {
    st.prevAction = a;
    st.prevAt = false;
    st.fish = null;
    if (!catchFor(st.caught, a)) st.caught = null;
  }
  // "Do all" swaps recipes inside the same action object.
  if (a?.recipe !== st.prevRecipe || a?.rawId !== st.prevRaw) {
    st.prevRecipe = a?.recipe;
    st.prevRaw = a?.rawId;
    st.propFor = null;
  }
  // The same action can start flying, or switch from waiting to tending.
  st.prevClip = actionClipId(a);
  if (a && a !== st.propFor) { st.propFor = a; st.prop = actionPropId(game, a); }
  const sk = p.swingProgress ? p.swingProgress() : -1;
  const serial = p.attackSerial || 0;
  // What's in each hand: the rigs draw the off-hand weapon and a second hand
  // on two-handed grips from these, whatever the clip.
  const w = game.equipment?.get?.('weapon');
  const type = w ? ITEMS[w]?.equip?.weaponType || null : null;
  const dual = !!game.equipment?.isDualWielding?.();
  const held = { jobClass, low, calm: !motionOK(game), weapon: type, offhand: dual ? game.equipment.get('shield') : null };
  // Count attacks (a new swing starts over from 0), so dual wielders alternate
  // clips; each attack's clip then runs on its own clock (blowU).
  // Only a targeted swing or an attack already in progress replaces the
  // work pose with a weapon. The life-skill channels act on their own clock.
  const skillSwing = !!st.prevClip && !p.target;
  const newAttack = serial ? serial !== st.attackSerial : st.lastSk < 0 || sk < st.lastSk - 0.05 || (st.skillSwing && p.target);
  if (!skillSwing && sk >= 0 && newAttack) {
    const aim = p.swingAim || { target: p.target, facing: p.facing, faceX: p.faceX };
    // At very high attack speeds a single visible motion can carry several
    // hits. Let its weapon make contact before restarting the wind-up.
    // A quick kill may switch targets before the second hand connects.
    // Finish both contacts when still facing the same way with the same gear.
    const finishPose = dual || type === 'claws' || jobClass === 'paladin';
    const sameStrike = st.blowAt >= 0 && !st.leftBlow && (finishPose || st.blowAim.target === aim.target) && st.blowAim.faceX === aim.faceX
      && st.blowAim.facing?.dy === aim.facing?.dy && (!st.blowAim.mainOnly || aim.mainOnly)
      && st.blowWeapon === type && st.blowOffhand === held.offhand
      && (finishPose || !p.swingAbility || st.blowAbility === p.swingAbility);
    const contact = Math.max(st.firstHitAt, ...st.hitTimes);
    if (!sameStrike || now >= contact + Math.min(CONTACT_SETTLE_MS, st.blowMs * 0.2)) {
      const variant = st.swings++;
      const clip = PROFESSION_ATTACK_CLIPS[type]?.[p.swingAbility] || weaponClipId(type, dual && !aim.mainOnly, variant);
      startBlow(game, st, clip, now, serial, aim);
      st.blowWeapon = type;
      st.blowOffhand = held.offhand;
      st.blowAbility = p.swingAbility;
    } else if (p.swingAbility && !NAMED_ATTACK_CLIPS.has(st.blowId)) {
      // Keep both hand markers when a skill follows a basic attack in
      // quick succession, but let the skill shape the remaining pose.
      st.blowAbility = p.swingAbility;
    }
  }
  st.attackSerial = serial;
  st.lastSk = sk;
  st.skillSwing = skillSwing && sk >= 0;
  const bu = blowU(game, st, now);
  // A committed swing shows its contact even if Auto Battle has already left
  // for another target. Give locomotion the remaining recovery on departure.
  if (bu >= 0 && p.isMoving && !st.leftBlow && (!p.target || st.blowAim.target !== p.target)
    && now >= Math.max(st.firstHitAt, ...st.hitTimes) + CONTACT_SETTLE_MS) st.leftBlow = true;
  const attacking = bu >= 0 && !st.leftBlow;
  // A lap queues its next walk on the same tick that credits the crossing.
  // Keep the clip over that departure so the animation never delays the route.
  const cross = st.crossing;
  const crossClip = cross && CLIPS[cross.id];
  const crossAge = cross?.start == null ? 0 : now - cross.start;
  const crossing = crossClip && !attacking && p.alive !== false && !(game.playerStun > 0)
    && (a?.type === 'agility' || (!a && !p.isMoving)) && crossAge < dur(crossClip);
  if (cross && !crossing) st.crossing = null;
  const workCue = st.workCue, workClip = workCue && CLIPS[workCue.id];
  const workAge = workCue?.start == null ? 0 : now - workCue.start;
  const cuePlaying = workClip && !attacking && p.alive !== false && !p.isMoving && !(game.playerStun > 0)
    && (!a || a === workCue.action) && workAge < dur(workClip);
  if (workCue && !cuePlaying) st.workCue = null;
  const working = !attacking && !crossing && !cuePlaying && a && a.type !== 'agility' && st.prevClip
    && !ARRIVAL.has(a.type) && !(game.playerStun > 0) && atWork(p, a);
  if (!working) st.workClock = null;
  const photo = game.photoCamera;
  const framing = photo?.state === 'framing' && p.alive !== false && !p.isMoving && !p.target && !a && !(game.playerStun > 0);
  if (!framing) st.photoStarted = null;
  let frame;
  if (attacking) {
    frame = sampleHeroClip(st.blowId, bu, { kind: 'combat', ...held, ability: st.blowAbility });
    supportGesture(game, frame);
    // Even a very fast shot shows its own contact pose instead of carrying
    // the preceding swing's recovery across the release.
    frame.entryBlend = Math.min(COMBAT_BLEND_MS, (st.firstHitAt - st.blowAt) * .7);
    frame.turnMs = Math.max(32, (st.firstHitAt - st.blowAt) * .9);
    frame.attackSerial = st.blowSerial;
    st.one = null;
  } else if (crossing) {
    if (cross.start === null) {
      cross.start = now;
      if (!p.isMoving) faceWork(p, cross.target);
    }
    frame = sampleHeroClip(cross.id, crossAge / dur(crossClip), { kind: 'skill', ...held });
    st.one = null;
  } else if (cuePlaying) {
    workCue.start ??= now;
    faceWork(p, workCue.target);
    frame = sampleHeroClip(workCue.id, workAge / dur(workClip), { kind: 'skill', tool: workCue.prop, ...held });
    st.one = null;
  } else if (working) {
    st.prevAt = true;
    faceWork(p, a.obj);
    if (a.type === 'fish' && FISHING[a.obj?.def?.tool || 'net']) frame = fishFrame(p, st, a, now, held);
    else {
      const id = a.type === 'dive' && a.surface > 0 ? 'dive_surface' : st.prevClip;
      const clip = CLIPS[id];
      const { u, entryBlend } = workFrameClock(game, st, a, id, clip, now);
      frame = sampleHeroClip(id, u, { kind: 'skill', tool: st.prop, ...held });
      frame.entryBlend = entryBlend;
    }
    if (!frame.calm) frame.entryBlend = Math.min(WORK_BLEND_MS, frame.entryBlend ?? WORK_BLEND_MS);
    st.one = null;
  } else if (st.one && !p.isMoving && now - st.one.start < dur(CLIPS[st.one.id])) {
    const clip = CLIPS[st.one.id];
    faceWork(p, st.one.target);
    frame = sampleHeroClip(st.one.id, (now - st.one.start) / dur(clip), { kind: clip.hands ? 'skill' : 'pose', tool: st.one.prop, ...held });
  } else if (framing) {
    st.one = null;
    st.photoStarted ??= now;
    faceWork(p, photo.poseTarget);
    const u = Math.min(1, (now - st.photoStarted) / dur(CLIPS.photo_frame));
    frame = sampleHeroClip('photo_frame', u, { kind: 'skill', tool: photo.poseProp, ...held });
  } else {
    st.one = null;
    const still = !p.isMoving && !(p.animMove > 0.05);
    frame = sampleHeroClip(still ? 'idle' : 'walk', still ? (now % CLIPS.idle.dur) / CLIPS.idle.dur : 0, { kind: 'pose', ...held });
    supportGesture(game, frame);
  }
  if (a?.type === 'wau' && a.t > 0 && frame.kind === 'skill') {
    const kite = st.kite ||= { hand: null, launch: null, gust: 1 };
    kite.hand = null;
    kite.launch = frame.id === 'wau_launch' ? frame.u : null;
    kite.gust = frame.id === 'wau_tug' ? EASE.out(Math.max(0, (frame.u - .24) / .76)) : 1;
    frame.kite = kite;
  } else st.kite = null;
  frame.look = heroLook(p, st, frame, now);
  return blendHeroFrame(st, frame, now);
}
const dur = (clip) => (clip.dur === 'tick' ? TICK_MS : clip.dur || 1000);

// ---------------- The attack clock ----------------
// The game deals a blow's damage the moment the swing starts, and its swing
// lasts at most 300ms. A blow drawn that way has no time to wind up, and its
// hitsplat lands before the weapon does. So each attack's clip runs on its own
// clock: a melee blow is given up to the time until the next attack can come
// (up to BLOW_MAX_MS), and the renderer holds the hitsplat, sparks and target's
// flash back to the clip's strike (strikeClock). The game's hit-stop, which
// fires as the damage is dealt, is played at the strike instead: the clip all
// but freezes there for as long. Damage and attack speed are untouched.
// Ranged and magic clips (`shot`) keep the game's swing time. Their shots
// start visually at the release marker for the hand that launched them.
const BLOW_MAX_MS = 520;
/** How long this attack's clip lasts (ms). */
export function blowMs(game, clip) {
  const base = game?.player?.swingDur || 240;
  // Give the longer Sniper pose room to settle when there is time before
  // the next attack. This clock only drives the visible clip.
  if (clip === CLIPS.rifle && typeof game.attackInterval === 'function') {
    const room = game.attackInterval() * COMBAT_BEAT_MS * .86;
    if (room > base) return Math.max(base, Math.min(460, room));
  }
  if (!clip || clip.shot) return base;
  const iv = typeof game.attackInterval === 'function' ? game.attackInterval() : NaN;
  if (!(iv > 0)) return base;
  return Math.max(base, Math.min(BLOW_MAX_MS, iv * COMBAT_BEAT_MS * 0.9));
}
function startBlow(game, st, id, now, serial, aim) {
  const clip = CLIPS[id] || CLIPS.punch;
  st.blowAt = now; st.blowId = id; st.blowShot = !!clip.shot;
  st.blowFrom = st.attackSerial + 1;
  st.blowSerial = serial;
  st.blowAim = aim;
  st.leftBlow = false;
  st.blowMs = blowMs(game, clip);
  st.stopMs = 0;
  st.hitTimes.length = 0;
  for (const h of clip.hits || []) st.hitTimes.push(now + h * st.blowMs);
  st.firstHitAt = st.hitTimes.length ? Math.min(...st.hitTimes) : now + st.blowMs * 0.5;
}
/** How far through its clip the current attack is (0..1), or -1 with none. */
function blowU(game, st, now) {
  if (st.blowAt < 0) return -1;
  const clip = CLIPS[st.blowId];
  const e = now - st.blowAt, s = st.firstHitAt - st.blowAt;
  // A hit-stop that starts during the wind-up is saved for the strike.
  if (!st.blowShot && e < s && game.hitStop > st.stopMs) {
    st.stopMs = Math.min(250, game.hitStop);
    for (let i = 0; i < st.hitTimes.length; i++) {
      const hit = clip.hits[i] * st.blowMs;
      if (hit <= s + 1e-9) continue;
      // Invert the slowed pose clock so near-simultaneous strikes still
      // land within the pause, while later ones get the full extension.
      const wait = Math.min(st.stopMs * 0.88, Math.max(0, hit - s) * (0.88 / 0.12));
      st.hitTimes[i] = st.blowAt + hit + wait;
    }
  }
  const F = st.stopMs;
  const t = e <= s || !F ? e : e < s + F ? s + (e - s) * 0.12 : e - F * 0.88;
  const u = t / st.blowMs;
  if (u >= 1) { st.blowAt = -1; return -1; }
  return u;
}
/** The player's current melee blow, for holding its hit feedback back to the
 *  strike: { blowAt, hitTimes } (absolute ms, in the order the game deals the
 *  hits), or null between blows and for ranged and magic attacks. */
export function strikeClock(game) {
  const st = game?.player && _states.get(game.player);
  return st && st.blowAt >= 0 && !st.blowShot && st.hitTimes.length ? st : null;
}
/** Ms since the current blow's first strike landed, or -1 before it (or with no blow). */
export function strikeGate(game, now) {
  const st = strikeClock(game);
  return st ? (now >= st.firstHitAt ? now - st.firstHitAt : -1) : -1;
}

/** The on-screen release for this player shot. Rapid attacks may share a
 *  visible swing, while retaining their main and off-hand release order. */
export function projectileRelease(game, effect) {
  const st = game?.player && _states.get(game.player);
  const serial = effect.attackSerial;
  if (!st || !st.blowShot || st.blowAt < 0 || !(serial > 0) || serial < st.blowFrom || serial > st.attackSerial) return null;
  const time = st.hitTimes[effect.shotHand === 'off' ? 1 : 0] ?? st.firstHitAt;
  return { time, serial: st.blowSerial };
}

/** Fishing at a spot: cast, wait, then haul in each fish the game lands.
 *  The game lands a fish every tick, far quicker than a cast and a reel can
 *  be shown, so the wait lasts at least waitMin and the first catch after
 *  that starts the haul, with that catch's own fish on the line; the catches
 *  in between still pop up over the hero as usual. */
const catchFor = (catchCue, action) => catchCue && action?.type === 'fish'
  && (catchCue.action ? catchCue.action === action : !catchCue.objId || catchCue.objId === action.obj?.objId);

function fishFrame(p, st, a, now, held) {
  const tool = a.obj?.def?.tool || 'net', P = FISHING[tool];
  let f = st.fish;
  if (!f || f.obj !== a.obj) f = st.fish = { obj: a.obj, phase: P.cast ? 'cast' : 'wait', t0: now, id: null, n: 0 };
  for (let i = 0; i < 4; i++) {
    const el = now - f.t0;
    if (f.phase === 'cast' && el >= dur(CLIPS[P.cast])) { f.phase = 'wait'; f.t0 += dur(CLIPS[P.cast]); }
    else if (f.phase === 'haul' && el >= dur(CLIPS[P.haul])) {
      f.phase = P.cast ? 'cast' : 'wait'; f.t0 += dur(CLIPS[P.haul]); f.n++; f.id = null;
    // Keep one result while the gear goes out or settles. Fast rolls can
    // replace that result, so the next haul never falls behind the game.
    } else if (f.phase === 'wait' && el >= P.waitMin && catchFor(st.caught, a)) {
      f.phase = 'haul'; f.t0 = now; f.id = st.caught.id; st.caught = null;
    }
    else break;
  }
  const id = f.phase === 'cast' ? P.cast : f.phase === 'haul' ? P.haul : P.wait;
  const clip = CLIPS[id], el = Math.max(0, now - f.t0);
  const u = clip.loop ? (el % dur(clip)) / dur(clip) : Math.min(1, el / dur(clip));
  const frame = sampleHeroClip(id, u, { kind: 'skill', tool: st.prop, ...held });
  const o = a.obj, pc = p.renderCenter ? p.renderCenter() : { x: p.x * TILE + TILE / 2, y: p.y * TILE + TILE / 2 };
  if (f.flight?.phase !== f.phase) f.flight = { phase: f.phase };
  return attachFishing(frame, { tool, phase: f.phase, k: u, t: now, n: f.n, id: f.id, face: p.faceX || 1, flight: f.flight,
    tx: o.x * TILE + TILE / 2 - pc.x, ty: o.y * TILE + TILE / 2 - pc.y, oy: o.y, progress: a.castProgress || 0 });
}

/** Give an animation frame its fishing gear: which tool, which part (cast,
 *  wait, haul) and how far through it (k), the water spot (tx, ty, px from
 *  the hero's centre), the fish being landed, and a little scatter so each
 *  cast lands somewhere new. The hand and rod tip are filled in as it draws. */
export function attachFishing(anim, o) {
  const n = o.n || 0;
  anim.fish = { tool: o.tool, phase: o.phase, k: o.k, t: o.t || 0, id: o.id || null, n, progress: o.progress,
    face: o.face || (o.tx < 0 ? -1 : 1), tx: o.tx, ty: o.ty, oy: o.oy ?? null,
    jx: ((n * 37) % 9 - 4) * 0.8, jy: ((n * 53) % 7 - 3) * 0.5, hand: null, tip: null, flight: o.flight || {} };
  return anim;
}

/** Turn to face the thing being worked (left/right only), with the usual turn. */
function faceWork(p, o) {
  if (!o || o.x === p.x || !p.noteFacing) return;
  const dx = Math.sign(o.x - p.x);
  if (dx === p.faceX) return;
  p.facing = { dx, dy: 0 };
  p.noteFacing();
}

// ---------------- World reactions on the beat ----------------
// A few cheap particles from the game's own particle list (which already
// thins them out in low graphics); in low graphics these extras are skipped.
const FX = {
  woodcutting: 'chips', mining: 'sparks', fishing: 'splash', cooking: 'puff', smithing: 'anvil', crafting: 'glint',
  fletching: 'shavings', construction: 'shavings', enchanting: 'glint', tinkering: 'anvil', hawkering: 'puff', firemaking: 'embers',
  farming: 'clods', foraging: 'leafbits', freeganism: 'glint', orchids: 'leafbits', herblore: 'leafbits', hunter: 'grass', prayer: 'holy',
};
function beatFx(game, skillId, a) {
  if (game.lowFx || !game._pushParticle) return;
  const useClip = (a?.type === 'recipe' && a.skill === skillId) || (a?.type === 'garden' && skillId === 'farming');
  const kind = (useClip && CLIPS[actionClipId(a)]?.fx) || FX[skillId];
  if (!kind) return;
  const o = a?.obj, p = game.player;
  const pc = p.renderCenter ? p.renderCenter() : { x: p.x * TILE + TILE / 2, y: p.y * TILE + TILE / 2 };
  if (skillId === 'mining' && o?.def?.type === 'rock') {
    const state = stateOf(p);
    if (state.oreTick === game.tickCount && state.oreNode === o) return;
    state.oreTick = game.tickCount;
    state.oreNode = o;
    const strike = rockImpactPoint(o, pc);
    spawnBeatFx(game, 'ore', strike.x, strike.y, rockLayout(o).stone);
    return;
  }
  if (game.fxTrim || !motionOK(game)) return;
  // The spot struck: between the hero and the object, a little up off the ground.
  const x = o ? (o.x * TILE + TILE / 2) * 0.6 + pc.x * 0.4 : pc.x + (p.faceX || 1) * 10;
  const y = o ? (o.y * TILE + TILE / 2) * 0.6 + pc.y * 0.4 - 4 : pc.y + 8;
  spawnBeatFx(game, kind, x, y);
}
const R = Math.random;
export function spawnBeatFx(game, kind, x, y, stone) {
  // These particles are already born on a work beat. An attack elsewhere on
  // the same frame should not hold them for another weapon's strike.
  // (Each becomes the game's one particle record shape, render/particle.js.)
  const push = (n, f) => { for (let i = 0; i < n; i++) { const p = particleFrom(game._impacts, f(i)); p._showAt = 0; game._pushParticle(p); } };
  const spray = (n, cols, { up = 0.1, spread = 0.07, g = 0.0005, life = 420, size = 1.6, add = false, dy = 0 } = {}) =>
    push(n, (i) => ({ x: x + (R() - 0.5) * 6, y: y + dy + (R() - 0.5) * 4, vx: (R() - 0.5) * spread * 2, vy: -up * (0.5 + R() * 0.7),
      g, life: life * (0.7 + R() * 0.5), maxLife: life, size: size * (0.7 + R() * 0.6), color: cols[i % cols.length], add }));
  switch (kind) {
    case 'chips':   // wood chips fly, a leaf or two drifts down from the canopy
      spray(4, ['#caa15a', '#8a5a2b', '#e8c98a'], { up: 0.12, spread: 0.08 });
      push(2, () => ({ x: x + (R() - 0.5) * 20, y: y - 26 - R() * 8, vx: 0, vy: 0.02, g: 0, sway: R() * 6, life: 1200, maxLife: 1200,
        size: 2.2, color: R() < 0.5 ? '#5fae4a' : '#8fcf5a', shape: 'leaf', rot: R() * 6, spin: (R() - 0.5) * 0.006 }));
      break;
    case 'sparks': spray(3, ['#ffe9a8', '#ffb347'], { up: 0.13, spread: 0.1, add: true, life: 300, size: 1.3 }); spray(3, ['#9a9a9a', '#6f6f6f'], { up: 0.1 }); break;
    case 'ore': {
      const still = !motionOK(game), few = game.lowFx || game.fxTrim || still;
      const count = few ? 2 : 5;
      push(count, (i) => ({
        x: x + (still ? (i ? 3 : -3) : 0), y: y - (still ? 3 : 0),
        vx: still ? 0 : ((i + 0.5) / count - 0.5) * .20,
        vy: still ? 0 : -(.055 + R() * .07), g: still ? 0 : .00048,
        life: 310 + R() * 90, maxLife: 400, size: 1.7 + R() * 1.3,
        color: stone, shape: 'ore-chip', rot: R() * 6, spin: still ? 0 : (R() - .5) * .015,
      }));
      if (!few) spray(2, ['#ffe9a8', '#ffb347'], { up: .12, spread: .07, add: true, life: 230, size: 1.1 });
      break;
    }
    case 'anvil': spray(6, ['#fff1b0', '#ffb347', '#ff7a3a'], { up: 0.14, spread: 0.11, add: true, life: 320, size: 1.2 }); break;
    case 'splash': spray(6, ['#bfe3ff', '#ffffff', '#7fc8ff'], { up: 0.12, spread: 0.06, g: 0.0006, life: 450, size: 1.7 }); break;
    case 'puff': spray(3, ['rgba(230,230,230,0.8)', 'rgba(200,200,200,0.7)'], { up: 0.04, spread: 0.02, g: -0.00002, life: 700, size: 3, dy: -6 }); spray(2, ['#ffb347'], { up: 0.08, add: true, life: 300, size: 1.2 }); break;
    case 'steam': spray(3, ['#f6f3dfb8', '#d4e4d1a8'], { up: .032, spread: .014, g: -.00002, life: 510, size: 2.2, dy: -5 }); break;
    case 'embers': spray(5, ['#ffd27a', '#ff8a3a'], { up: 0.08, spread: 0.04, g: -0.00004, add: true, life: 600, size: 1.3 }); break;
    case 'clods': spray(5, ['#8a5a2b', '#6b4423', '#a87a4a'], { up: 0.1, spread: 0.06, dy: 6 }); break;
    case 'leafbits': spray(4, ['#7ad08a', '#4f9a4a', '#b8e07a'], { up: 0.08, spread: 0.05, life: 500, size: 1.4 }); break;
    case 'shavings': spray(4, ['#e8c98a', '#caa15a'], { up: 0.07, spread: 0.05, life: 450, size: 1.3 }); break;
    case 'glint': spray(3, ['#ffffff', '#9adcff'], { up: 0.05, spread: 0.04, add: true, life: 400, size: 1.5 }); break;
    case 'grass': spray(4, ['#6fbf4a', '#4f9a3a'], { up: 0.07, spread: 0.05, dy: 6, life: 400 }); break;
    case 'holy': spray(4, ['#cfeaff', '#ffffff'], { up: 0.05, spread: 0.03, g: -0.00002, add: true, life: 700, size: 1.6, dy: -8 }); break;
    default: break;
  }
}

// ---------------- Drawing the mitten arms and the held tool ----------------
const INK = '#22304A', MITTEN = '#FFF1DC';
// Each class's sleeve colour, so the life-skill arms match the painted body.
const SLEEVE = {
  swordsman: '#b8c4d0', rogue: '#2f4a4a', samurai: '#c0392b', corsair: '#3a3340', paladin: '#e8dfc8', knight: '#aab6c2',
  berserker: '#e9d6b0', juggernaut: '#6f7884', gladiator: '#c08a3a', lancer: '#2f5fb3', brawler: '#f2efe6', halberdier: '#c7cfd8',
  dancer: '#f4a7c4', merchant: '#7a2f4a', ninja: '#2b3a5a', archer: '#4f7a3a', ranger: '#4f7a3a', wizard: '#4b2a7a',
  sorcerer: '#5b3a8c', pistoler: '#2f5a5a', sniper: '#2f5a5a', monk: '#98b892',
  priest: '#fbf6ea', zealot: '#d9482b',
};
export const sleeveColour = (jobClass) => SLEEVE[jobClass] || '#C0392B';
// Where the hand grips each tool's sticker (0..1 across the picture), which
// way its head points from there, and how big it is drawn. `edge: -1` mirrors
// the sticker across its handle: the axe sticker's blade sits on the trailing
// side of the swing, so unmirrored it chopped with the back of the head.
const PROPS = {
  bronze_axe: { grip: [0.76, 0.76], tip: [0.4, 0.3], size: 24, edge: -1 },
  bronze_pickaxe: { grip: [0.8, 0.76], tip: [0.46, 0.28], size: 25 },
  small_net: { grip: [0.85, 0.85], tip: [0.3, 0.25], size: 24 },
  fishing_rod: { grip: [0.14, 0.85], tip: [0.9, 0.12], size: 30 },
  harpoon: { grip: [0.18, 0.85], tip: [0.85, 0.12], size: 28 },
  hammer: { grip: [0.78, 0.86], tip: [0.3, 0.25], size: 18 },
  chisel: { grip: [0.8, 0.15], tip: [0.15, 0.85], size: 14 },
  knife: { grip: [0.78, 0.78], tip: [0.2, 0.22], size: 14 },
};
const HELD = { grip: [0.5, 0.62], tip: [0.5, 0.1], size: 16 };   // anything else: held up in the fist
// A tiered tool (an iron axe...) is held like its tier-1 tool: its sticker copies that one's shape and angle.
const propOf = (id) => PROPS[id] || PROPS[ITEMS[id]?.toolBase] || null;
const propReach = (p) => Math.hypot(p.tip[0] - p.grip[0], p.tip[1] - p.grip[1]) * p.size;
// A borrowed sticker drawn with its metal tint, baked once into a canvas (a
// filter on every frame would cost too much). The plain image without a DOM.
const _tintedProps = new Map();
function propImage(img) {
  if (!img.tint || typeof document === 'undefined') return img;
  let c = _tintedProps.get(img);
  if (c) return c;
  c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d');
  if (!g || !('filter' in g)) return img;
  g.filter = img.tint; g.drawImage(img, 0, 0);
  _tintedProps.set(img, c);
  return c;
}

/** Where a point (fx, fy across the tool's sticker) lands with the hand at
 *  the origin and the handle turned to angle `want`: the grip on the hand, the
 *  head along `want`, and a mirrored sticker (edge -1) flipped across the
 *  handle. drawProp draws with this same mapping (keep the two in step). */
export function propPoint(id, fx, fy, want) {
  const P = propOf(id) || HELD;
  const iconAng = Math.atan2(P.tip[1] - P.grip[1], P.tip[0] - P.grip[0]);
  const x0 = (fx - P.grip[0]) * P.size, y0 = (fy - P.grip[1]) * P.size;
  const c1 = Math.cos(-iconAng), s1 = Math.sin(-iconAng);
  const x1 = x0 * c1 - y0 * s1, y1 = (x0 * s1 + y0 * c1) * (P.edge === -1 ? -1 : 1);
  const c2 = Math.cos(want), s2 = Math.sin(want);
  return [x1 * c2 - y1 * s2, x1 * s2 + y1 * c2];
}

// Use the painted lens and camera body without the tripod underneath them.
// The lens in the sticker looks left; the hand prop points along the hero's face.
function drawHandCamera(c, id, wrist) {
  const img = itemIconImage(id);
  c.save(); c.rotate(wrist);
  if (img?.complete && img.naturalWidth && img.naturalHeight) {
    const w = img.naturalWidth, h = img.naturalHeight;
    c.scale(-1, 1);
    c.drawImage(img, w * .16, h * .075, w * .68, h * .475, -8.2, -8.3, 15.4, 11.1);
  } else {
    c.lineWidth = 1;
    c.strokeStyle = INK; c.fillStyle = '#7390a7';
    c.beginPath(); c.rect(-6, -7, 12, 8); c.fill(); c.stroke();
    c.fillStyle = '#99dcff';
    c.beginPath(); c.arc(4, -3.4, 3.2, 0, TAU); c.fill(); c.stroke();
  }
  c.restore();
}

function drawBatikProp(c, id, wrist) {
  c.save(); c.rotate(wrist);
  c.strokeStyle = INK; c.lineWidth = 1;
  if (id === 'batik_stamp') {
    c.fillStyle = '#c9965f';
    c.beginPath(); c.rect(-2.2, -4, 4.4, 7); c.fill(); c.stroke();
    c.fillStyle = '#a56c50';
    c.beginPath(); c.moveTo(-7, 2); c.lineTo(6, 2); c.lineTo(7.5, 5); c.lineTo(-5.5, 5); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#d99c67';
    c.beginPath(); c.rect(-5.5, 5, 13, 2.6); c.fill(); c.stroke();
  } else if (id === 'batik_cloth') {
    c.fillStyle = '#4c9094';
    c.beginPath(); c.moveTo(-5, -1); c.lineTo(4, -1); c.quadraticCurveTo(1, 5, 7, 11);
    c.quadraticCurveTo(2, 10, -2, 12); c.quadraticCurveTo(-7, 6, -5, -1); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#efd3a0';
    c.beginPath(); c.moveTo(-4, 3.2); c.quadraticCurveTo(-1, 2, 3, 3.1);
    c.moveTo(-2, 8.9); c.quadraticCurveTo(1.5, 7.5, 5, 8.8); c.stroke();
  } else {
    // A canting is a little copper wax cup with a curved, narrow spout.
    c.lineCap = 'round'; c.lineWidth = 2.9;
    c.beginPath(); c.moveTo(-5.6, 2.5); c.lineTo(3, -1.5); c.stroke();
    c.strokeStyle = '#a97147'; c.lineWidth = 1.6; c.stroke();
    c.strokeStyle = INK; c.fillStyle = '#da9664'; c.lineWidth = .85;
    c.beginPath(); c.ellipse(4, -2.2, 3.2, 2.1, -.35, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(6.7, -2.2); c.quadraticCurveTo(9.9, -2.1, 9.6, .8); c.stroke();
  }
  c.restore();
}

/** Draw the tool in hand. The hand is at the origin; `dir` is the arm's direction. */
function drawProp(c, id, dir, wrist, upright) {
  if (id?.endsWith('_camera_rig')) { drawHandCamera(c, id, wrist); return; }
  if (id === 'batik_stamp' || id === 'batik_cloth' || id === 'batik_canting') { drawBatikProp(c, id, wrist); return; }
  const img = id ? itemIconImage(id) : null;
  if (!img || !img.complete || !img.naturalWidth) return;
  const P = propOf(id) || HELD;
  const iconAng = Math.atan2(P.tip[1] - P.grip[1], P.tip[0] - P.grip[0]);
  const want = (upright || !propOf(id) ? -Math.PI / 2 : dir) + wrist;
  c.save();
  // Turned so the handle runs along `want`; a mirrored sticker flips across it.
  c.rotate(want);
  if (P.edge === -1) c.scale(1, -1);
  c.rotate(-iconAng);
  // (A rod is held without its painted float and hook, as it is while fishing.)
  const pic = ITEMS[id]?.tool === 'rod' ? rodPicture(id) || propImage(img) : propImage(img);
  c.drawImage(pic, -P.grip[0] * P.size, -P.grip[1] * P.size, P.size, P.size);
  c.restore();
}

/** One stubby mitten arm from a shoulder, at angle phi (0 down, + forward).
 *  With `anim` (the front arm), fishing gear replaces the tool, and a tool's
 *  impact spark is drawn at its head. */
function mittenArm(c, sx, sy, phi, sleeve, tool, wrist, upright, anim, jobClass) {
  const painted = jobClass && hasEmptyArm(jobClass);
  const len = painted ? (anim ? 10 : 9) : 8.5;
  const hx = sx + Math.sin(phi) * len, hy = sy + Math.cos(phi) * len;
  // The class's painted empty-hand arm when it has one, the tool in its fist.
  // The tool goes first, so the fist closes over its handle as the mitten does.
  if (painted) {
    toolInHand(c, anim, tool, hx, hy, phi, wrist, upright);
    drawEmptyArm(c, jobClass, sx, sy, phi, len);
    return;
  }
  c.lineCap = 'round';
  c.strokeStyle = INK; c.lineWidth = 7.4;
  c.beginPath(); c.moveTo(sx, sy); c.lineTo(hx, hy); c.stroke();
  c.strokeStyle = sleeve; c.lineWidth = 5;
  c.beginPath(); c.moveTo(sx, sy); c.lineTo(hx, hy); c.stroke();
  toolInHand(c, anim, tool, hx, hy, phi, wrist, upright);
  c.fillStyle = MITTEN; c.strokeStyle = INK; c.lineWidth = 1.1;
  c.beginPath(); c.arc(hx, hy, 3.1, 0, Math.PI * 2); c.fill(); c.stroke();
}

/** The tool in the front hand at (hx, hy): fishing gear while fishing, else
 *  the tool's sticker, with its impact spark on a struck beat. */
function toolInHand(c, anim, tool, hx, hy, phi, wrist, upright) {
  const dir = Math.atan2(Math.cos(phi), Math.sin(phi));
  if (anim?.fish) { heldGear(c, anim, hx, hy, dir + wrist); return; }
  if (anim?.kite) anim.kite.hand = devicePoint(c, hx, hy);
  if (!tool) drawTheftGlint(c, anim, hx, hy);
  if (!tool) return;
  c.save(); c.translate(hx, hy);
  drawProp(c, tool, dir, wrist, upright);
  c.restore();
  const k = anim?.ch?.impact;
  if (k > 0.05 && !anim.low && !anim.calm) {
    if (anim.id === 'photo_snap') { star(c, hx + 4.6, hy - 3.4, 1.4 + k * 2.4, k); return; }
    // The head is where the sticker's tip lies from the grip, along the turn drawProp gave it.
    const P = propOf(tool) || HELD;
    const want = (upright || !propOf(tool) ? -Math.PI / 2 : dir) + wrist;
    const reach = propReach(P);
    star(c, hx + Math.cos(want) * reach, hy + Math.sin(want) * reach, 1.5 + k * 4, k);
  }
}

const theftGlint = (anim) => anim?.theft && !anim.low && !anim.calm ? anim.ch.impact : 0;
export function drawTheftGlint(c, anim, hx, hy) {
  const k = theftGlint(anim);
  if (k > .05) star(c, hx + 3.4, hy - 3.4, 1.4 + k * 1.6, k);
}

/** A little four-point spark (an impact), ink-edged so it reads on any ground. */
function star(c, x, y, r, k) {
  c.fillStyle = `rgba(255,240,180,${Math.min(1, k).toFixed(3)})`; c.strokeStyle = `rgba(34,48,74,${(0.8 * Math.min(1, k)).toFixed(3)})`; c.lineWidth = 0.9;
  c.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.35 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fill(); c.stroke();
}

// Tool arms follow the shoulder openings of these fighting rigs.
const SKILL_SHOULDER = { swordsman: [2.1, -10.7, 1], monk: [10.5, -6, 1.7] };
const SKILL_ARM_Y = -11;
/** Whether a class's back life-skill arm is drawn over its body, not behind it. */
export const armInFront = (jobClass) => jobClass === 'brawler' || !!SKILL_SHOULDER[jobClass];
/** The life-skill arms for a painted rig: the back one before the body (after
 *  it where armInFront says so), the front one (with the tool) after it. `y`
 *  is the shoulder height. A work-only body passes its fitted [x, y, sleeve]
 *  and keeps its arms visible as the pose blends. */
export function drawHeroArm(c, anim, side, y = SKILL_ARM_Y, joint = null) {
  const ch = anim.ch, a = joint ? 1 : ch.mix;
  if (!(a > 0.01)) return;
  const sleeve = joint ? joint[2] : sleeveColour(anim.jobClass);
  const [fx, bx, dy] = SKILL_SHOULDER[anim.jobClass] || [8, -7, 0];
  const front = side === 'front';
  const fitted = anim.jobClass === 'brawler' ? BRAWLER_SHOULDERS[side] : null;
  const sx = joint?.[0] ?? fitted?.[0] ?? (front ? fx : bx);
  const sy = joint?.[1] ?? (y + (fitted ? fitted[1] - SKILL_ARM_Y : dy));
  const jobClass = joint ? null : anim.jobClass;
  const prev = c.globalAlpha;
  c.globalAlpha = prev * Math.min(1, a);
  if (front) mittenArm(c, sx, sy, ch.hand, sleeve, anim.tool, ch.prop, anim.upright, anim, jobClass);
  else mittenArm(c, sx, sy, ch.off, sleeve, null, 0, false, null, jobClass);
  c.globalAlpha = prev;
}

/** The back arm reaching across the chest to a two-handed grip (a katana's
 *  hilt, a hammer's haft, a gun's stock): the sleeve from shoulder (sx, sy) to
 *  the hand at (hx, hy), drawn before the weapon arm, then the fist, drawn
 *  after it so it sits on the handle. `part` is 'arm' or 'fist'. */
export function drawGripHand(c, jobClass, part, sx, sy, hx, hy, alpha = 1) {
  if (!(alpha > 0.01)) return;
  const prev = c.globalAlpha;
  c.globalAlpha = prev * alpha;
  c.lineCap = 'round';
  if (part === 'arm') {
    c.strokeStyle = INK; c.lineWidth = 6.4;
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(hx, hy); c.stroke();
    c.strokeStyle = sleeveColour(jobClass); c.lineWidth = 4.2;
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(hx, hy); c.stroke();
  } else {
    c.fillStyle = MITTEN; c.strokeStyle = INK; c.lineWidth = 0.8;
    c.beginPath(); c.arc(hx, hy, 2.5, 0, Math.PI * 2); c.fill(); c.stroke();
  }
  c.globalAlpha = prev;
}

/** Single-picture heroes have their arms painted on, so only a fist and the
 *  tool are added, at the picture's front side. */
export function drawPictureTool(c, anim, grip = null) {
  const ch = anim.ch;
  const glint = theftGlint(anim) > .05;
  if (!(ch.mix > 0.01) || (!anim.tool && !anim.fish && !anim.kite && !glint)) return;
  const prev = c.globalAlpha;
  c.globalAlpha = prev * Math.min(1, ch.mix);
  const phi = ch.hand, hx = grip?.x ?? 10 + Math.sin(phi) * 6, hy = grip?.y ?? -6 + Math.cos(phi) * 6;
  toolInHand(c, anim, anim.tool, hx, hy, phi, ch.prop, anim.upright);
  if (!grip) {
    c.fillStyle = MITTEN; c.strokeStyle = INK; c.lineWidth = 1.1;
    c.beginPath(); c.arc(hx, hy, 3.1, 0, Math.PI * 2); c.fill(); c.stroke();
  }
  c.globalAlpha = prev;
}

/** A weapon's swoosh on a fast swing: an ink-edged white crescent (or streak)
 *  that sweeps with the blow and fades, the off hand's too when dual wielding,
 *  and a small spark where the blow lands. A few strokes at most; none in low graphics. */
export function drawWeaponTrail(c, anim, accent = classAccent(anim?.jobClass), nearPoint = null, farPoint = null) {
  if (!anim || anim.low || anim.calm) return;
  trail(c, anim, false, accent, nearPoint);
  if (anim.trail2) trail(c, anim, true, accent, farPoint);
  // Painted arms already put a spark at the weapon tip. The mascot shares
  // one impact channel, with the two hit times indexed by hand.
  const k = anim.ch?.impact;
  if (!(k > .05) || anim.sparked) return;
  const main = anim.hits?.[0], off = anim.hits?.[1];
  const paired = anim.trail2 && off != null;
  const crossing = paired && Math.abs(main - off) < .05;
  const r = 2 + k * 5;
  // Crossing daggers share a pulse. Keep both tips visible when only a
  // few milliseconds separate their contacts, even at a slow frame rate.
  if (crossing && anim.u >= Math.max(main, off) && !anim.calm) {
    trailSpark(c, anim.trail, r * .6, k, accent, nearPoint);
    trailSpark(c, anim.trail2, r * .6, k, accent, farPoint);
  } else {
    // Each pulse starts to rise just before contact. Never attribute the
    // start of the next pulse to the hand that has already struck.
    const far = paired && (crossing ? anim.u >= off : Math.abs(anim.u - off) < Math.abs(anim.u - main));
    if (anim.u < (far ? off : main)) return;
    trailSpark(c, far ? anim.trail2 : anim.trail, r, k, accent, far ? farPoint : nearPoint);
  }
}
// Cuts have a short follow-through. Thrusts stop at full extension.
const CUT_CONTACT = .75;
function trailHead(tr, progress) {
  if (tr.kind === 'arc') {
    const a = tr.a0 + (tr.a1 - tr.a0) * progress;
    return [tr.cx + Math.cos(a) * tr.r, tr.cy + Math.sin(a) * tr.r];
  }
  if (tr.kind === 'claw') {
    return [tr.x + 16 * (progress - CUT_CONTACT), tr.y + 18 * (progress - CUT_CONTACT)];
  }
  return [tr.x0 + (tr.x1 - tr.x0) * progress,
    tr.kind === 'line' ? tr.y : tr.y0 + (tr.y1 - tr.y0) * progress];
}
function trailSpark(c, tr, r, k, accent, point) {
  if (!tr) return;
  const [x, y] = point || tr.spark || trailHead(tr, tr.kind === 'line' ? 1 : CUT_CONTACT);
  drawHeroStrikeSpark(c, x, y, r, k, false, accent);
}
function trail(c, anim, off, accent, point) {
  const channel = off ? 'trail2' : 'trail', tr = anim[channel], t = anim.ch?.[channel];
  const smeared = off ? anim.smeared2 : anim.smeared, dust = !off && anim.dust;
  if (!tr || !(t > .02 && t < .98) || (smeared && !dust)) return;
  // The track controls fade and speed. Map its value on this hand's hit
  // frame to the contact point, so the ribbon reaches the spark on time.
  const hit = anim.hits?.[off ? 1 : 0], keys = CLIPS[anim.id]?.tracks[channel];
  const at = hit != null && keys ? sampleTrack(keys, hit) : CUT_CONTACT;
  const headAt = tr.kind === 'line' ? 1 : CUT_CONTACT;
  const progress = t < at ? headAt * t / at : headAt + (1 - headAt) * (t - at) / (1 - at);
  const fade = Math.sin(t * Math.PI);
  c.save(); c.lineCap = 'round';
  // Move the head with the painted edge, preserving each clip's curvature
  // and timing. Mask the tail as the hand comes across the body.
  if (point) {
    const [x, y] = trailHead(tr, progress);
    if (c.rect && c.clip) {
      const cheek = tr.kind === 'claw' ? 15 : 10;
      c.beginPath(); c.rect(cheek + (anim.ch.bx || 0), -96, 120, 160); c.clip();
    }
    c.translate(point[0] - x, point[1] - y);
  }
  const stroke = (col, w) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  const ink = `rgba(34,48,74,${(0.8 * fade).toFixed(3)})`, white = `rgba(255,255,255,${fade.toFixed(3)})`;
  const edge = accent && `rgba(${accent.rgb},${(fade * 0.94).toFixed(3)})`;
  const ribbon = (width, core) => {
    stroke(ink, width);
    if (edge) stroke(edge, width - 0.7);
    stroke(white, edge ? core * 0.68 : core);
  };
  if (tr.kind === 'arc') {
    // Either way round: the head runs from a0 to a1 and the tail follows it.
    const dir = tr.a1 >= tr.a0 ? 1 : -1;
    const head = tr.a0 + (tr.a1 - tr.a0) * progress, tail = head - dir * Math.min(1.3, Math.abs(head - tr.a0));
    const lo = Math.min(head, tail), hi = Math.max(head, tail);
    if (!smeared) { c.beginPath(); c.arc(tr.cx, tr.cy, tr.r, lo, hi); ribbon(7, 4.5); }
    // (Only once the swoosh is long enough: a reversed arc would draw the whole circle.)
    if (!smeared && hi - lo > 0.35) {
      c.beginPath(); c.arc(tr.cx, tr.cy, tr.r + 4, dir > 0 ? lo + 0.3 : lo, dir > 0 ? hi : hi - 0.3);
      stroke(edge || `rgba(245,184,46,${fade.toFixed(3)})`, 2);
    }
  } else if (tr.kind === 'line') {
    const x1 = tr.x0 + (tr.x1 - tr.x0) * progress, x0 = Math.max(tr.x0, x1 - 22);
    c.beginPath(); c.moveTo(x0, tr.y); c.lineTo(x1, tr.y);
    ribbon(5, 2.6);
  } else if (tr.kind === 'seg') {
    // A straight diagonal cut (two of them cross in an X).
    const k1 = progress, k0 = Math.max(0, progress - 0.6);
    c.beginPath();
    c.moveTo(tr.x0 + (tr.x1 - tr.x0) * k0, tr.y0 + (tr.y1 - tr.y0) * k0);
    c.lineTo(tr.x0 + (tr.x1 - tr.x0) * k1, tr.y0 + (tr.y1 - tr.y0) * k1);
    ribbon(6, 3.4);
  } else if (tr.kind === 'claw') {
    c.beginPath();
    for (let i = -1; i <= 1; i++) {
      const x = tr.x + i * 5, y = tr.y + i * 1.5;
      c.moveTo(x - 16 * CUT_CONTACT, y - 18 * CUT_CONTACT);
      c.lineTo(x + 16 * (progress - CUT_CONTACT), y + 18 * (progress - CUT_CONTACT));
    }
    ribbon(3.6, 1.8);
  }
  c.restore();
  if (dust && t >= at) {   // Keep ground dust level as the item lifts.
    const d = (t - at) / (1 - at);
    c.save();
    c.fillStyle = `rgba(214,196,160,${(0.6 * (1 - d)).toFixed(3)})`;
    c.beginPath(); c.ellipse(point?.[0] ?? tr.spark?.[0] ?? 34, 10, 6 + d * 10, 2 + d * 3, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
}

export { devicePoint as heroDevicePoint, toLocal as heroLocalPoint };

// ---------------- Fishing gear ----------------
// The rod, net, pot and harpoon in the hand are drawn with the arm (heldGear);
// everything out at the water (line, bobber, the net in flight, the pot on its
// rope, the thrown harpoon, the fish flipping in) by drawFishingGear, which the
// renderer calls after the hero so it sits over the spot. The two meet at the
// hand and rod tip: heldGear notes where they landed on the canvas, and
// drawFishingGear maps them back. A dozen strokes a frame at most; low
// graphics drops the ripples, splashes, bubbles and sparkles.
const ROPE = '#a8743a', LINE = 'rgba(250,248,235,0.95)', LINE_INK = 'rgba(34,48,74,0.5)';

/** Where (x, y) in the current drawing space lands on the canvas, or null
 *  where the context can't say (the headless tests' stand-in). */
function devicePoint(c, x, y) {
  if (!c.getTransform) return null;
  const at = heroCanvasPoint(c, x, y, {});
  return [at.x, at.y];
}
/** The reverse: a canvas point in the current drawing space. */
function toLocal(c, p) {
  if (!p || !c.getTransform) return null;
  const m = c.getTransform(), det = m.a * m.d - m.b * m.c;
  if (!det) return null;
  const x = p[0] - m.e, y = p[1] - m.f;
  return [(m.d * x - m.c * y) / det, (-m.b * x + m.a * y) / det];
}

/** Kite line starts at the drawn mitten, even through the tilted light layer. */
export function kiteHand(game, c) {
  const kite = _states.get(game.player)?.kite;
  if (!kite) return null;
  const p = toLocal(c, kite.hand);
  const lift = kite.launch == null ? 1 : Math.max(0, (kite.launch - WAU_RELEASE) / (1 - WAU_RELEASE));
  return { grip: p, lift: EASE.out(lift), gust: kite.gust };
}
const lerp2 = (a, b, s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
/** A point thrown from a to b, s of the way, rising h px at the middle. */
const arc2 = (a, b, s, h) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s - 4 * h * s * (1 - s)];

/** Record the launch relative to the water target. The tether can follow the
 *  hand and the camera can pan while the released gear continues in flight. */
function fishingLaunch(f, water, tip, aim, release) {
  const flight = f.flight;
  if (!flight.origin) {
    const offset = [tip[0] - water[0], tip[1] - water[1]];
    if (f.k < release) {
      flight.last = { k: f.k, offset, aim };
      return { tip, aim };
    }
    const last = flight.last;
    const s = last ? (release - last.k) / (f.k - last.k) : 1;
    flight.origin = last ? lerp2(last.offset, offset, s) : offset;
    flight.aim = last ? last.aim + wrapWrist(aim - last.aim) * s : aim;
  }
  return { tip: [water[0] + flight.origin[0], water[1] + flight.origin[1]], aim: flight.aim };
}

// Is the gear in the hand (rather than out on the water) at this point?
const netInHand = (f) => (f.phase === 'cast' && f.k < 0.5) || (f.phase === 'haul' && f.k >= 0.78);
const potInHand = (f) => (f.phase === 'cast' && f.k < 0.42) || (f.phase === 'haul' && f.k >= 0.82);
const harpoonInHand = (f) => !(f.phase === 'haul' && f.k >= 0.3 && f.k < 0.86);

/** The gear in the front hand (at hx, hy, pointing along ang). */
function heldGear(c, anim, hx, hy, ang) {
  const f = anim.fish;
  f.hand = devicePoint(c, hx, hy);
  f.tip = f.hand;
  if (f.tool === 'rod') {
    // The rod in use (an eternal rod's own sticker...), else the plain cane without its picture.
    const tip = drawRodArt(c, anim.tool, hx, hy, ang, anim.ch.bend, anim.low) || drawRod(c, hx, hy, ang, anim.ch.bend);
    f.tip = devicePoint(c, tip[0], tip[1]);
  } else if (f.tool === 'net') {
    f.tip = devicePoint(c, hx, hy + 3);
    if (netInHand(f)) drawNetBundle(c, hx, hy + 3);
  } else if (f.tool === 'lobster_pot') {
    f.tip = devicePoint(c, hx + 1, hy + 6);
    if (potInHand(f)) drawIcon(c, anim.tool || 'lobster_pot', hx + 1, hy + 6, 15);
  } else {
    const id = anim.tool || 'harpoon', reach = propReach(propOf(id) || PROPS.harpoon);
    f.tip = devicePoint(c, hx + Math.cos(ang) * reach, hy + Math.sin(ang) * reach);
    if (harpoonInHand(f)) {
      c.save(); c.translate(hx, hy);
      drawProp(c, id, ang, 0, false);
      c.restore();
    }
  }
}

/** A fishing rod drawn as a springy cane, so it can bow under a fish: cork
 *  grip, reel and a tapering pole. Returns its tip. */
function drawRod(c, hx, hy, ang, bend = 0) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const bx = hx - ca * 6, by = hy - sa * 6, L = 32;
  const b = Math.max(-0.4, Math.min(1.2, bend)) * 0.45, reach = L - Math.abs(b) * 3;
  const tx = bx + Math.cos(ang + b) * reach, ty = by + Math.sin(ang + b) * reach;
  const qx = bx + ca * L * 0.55, qy = by + sa * L * 0.55;
  c.lineCap = 'round';
  c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(qx, qy, tx, ty);
  c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke();
  c.strokeStyle = '#d39a4c'; c.lineWidth = 1.2; c.stroke();
  c.beginPath(); c.moveTo(bx, by); c.lineTo(hx + ca * 2, hy + sa * 2);
  c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  c.strokeStyle = '#7a4a22'; c.lineWidth = 2.4; c.stroke();
  // The reel hangs under the rod just ahead of the hand.
  c.fillStyle = '#cdd3dc'; c.strokeStyle = INK; c.lineWidth = 0.9;
  c.beginPath(); c.arc(hx + ca * 3 - sa * 3, hy + sa * 3 + ca * 3, 2, 0, Math.PI * 2); c.fill(); c.stroke();
  return [tx, ty];
}

// A rod's sticker has a float and hook painted beside it, on a line hanging
// from its tip, but the fishing draws its own out on the water, so the rod in
// hand is cut free of them: these boxes (0..1 across the sticker) are cleared
// from it, once, into a small canvas kept for the rod.
const ROD_CUTS = { fishing_rod: [[0.62, 0.36, 1, 1], [0.78, 0.2, 1, 0.36]] };
// Iron to eternal are painted on the tier-1 rod's shape (the TL-4 sheet), float and hook in the same place.
const TIER_ROD_CUTS = ROD_CUTS.fishing_rod;
const ROD_PX = 64;   // about twice the size it is drawn, so it shrinks cleanly
const _rodPics = new Map();
/** The rod's sticker cut free of its float and hook, or null (no DOM, not loaded yet). */
export function rodPicture(id) {
  if (_rodPics.has(id)) return _rodPics.get(id);
  const img = id ? itemIconImage(id) : null;
  if (!img || !img.complete || !img.naturalWidth || typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = ROD_PX;
  const g = c.getContext('2d');
  if (!g) { _rodPics.set(id, null); return null; }
  g.drawImage(propImage(img), 0, 0, ROD_PX, ROD_PX);
  for (const [x0, y0, x1, y1] of ROD_CUTS[id] || TIER_ROD_CUTS) g.clearRect(x0 * ROD_PX, y0 * ROD_PX, (x1 - x0) * ROD_PX, (y1 - y0) * ROD_PX);
  _rodPics.set(id, c);
  return c;
}

/** The rod in use drawn from its sticker, gripped at the hand (hx, hy) and
 *  pointing along ang. It bows under a fish as drawRod's cane does: the outer
 *  half is turned down at the middle (in low graphics the whole rod dips a
 *  little instead). Returns its tip, or null to fall back on drawRod. */
function drawRodArt(c, id, hx, hy, ang, bend = 0, low = false) {
  const pic = rodPicture(id);
  if (!pic) return null;
  const P = propOf(id) || PROPS.fishing_rod, S = P.size;
  const iconAng = Math.atan2(P.tip[1] - P.grip[1], P.tip[0] - P.grip[0]);
  const len = Math.hypot(P.tip[0] - P.grip[0], P.tip[1] - P.grip[1]) * S;
  const b = Math.max(-0.4, Math.min(1.2, bend)) * 0.45, j = len * 0.5;
  // Drawn turned so the hand-to-tip line runs along +x, between x0 and x1 only.
  const piece = (x0, x1) => {
    c.save();
    c.beginPath(); c.rect(x0, -S, x1 - x0, S * 2); c.clip();
    c.rotate(-iconAng);
    c.drawImage(pic, -P.grip[0] * S, -P.grip[1] * S, S, S);
    c.restore();
  };
  c.save(); c.translate(hx, hy); c.rotate(ang);
  let tx, ty;
  if (low) {
    c.rotate(b * 0.5); piece(-S, S * 2);
    tx = Math.cos(b * 0.5) * len; ty = Math.sin(b * 0.5) * len;
  } else {
    piece(-S, j + 0.6);   // the butt half, a hair over the joint so no seam shows
    c.translate(j, 0); c.rotate(b); c.translate(-j, 0);
    piece(j, S * 2);
    tx = j + Math.cos(b) * (len - j); ty = Math.sin(b) * (len - j);
  }
  c.restore();
  const ca = Math.cos(ang), sa = Math.sin(ang);
  return [hx + ca * tx - sa * ty, hy + sa * tx + ca * ty];
}

/** The cast net gathered up in the hand, weights dangling. */
function drawNetBundle(c, x, y) {
  c.fillStyle = 'rgba(240,240,228,0.9)'; c.strokeStyle = INK; c.lineWidth = 1;
  c.beginPath(); c.moveTo(x - 2, y - 3); c.quadraticCurveTo(x - 6, y + 5, x, y + 8); c.quadraticCurveTo(x + 6, y + 5, x + 2, y - 3); c.closePath();
  c.fill(); c.stroke();
  c.strokeStyle = 'rgba(34,48,74,0.45)'; c.lineWidth = 0.6;
  c.beginPath(); c.moveTo(x - 3, y + 1); c.lineTo(x + 3, y + 5); c.moveTo(x + 3, y + 1); c.lineTo(x - 3, y + 5); c.stroke();
  c.fillStyle = INK;
  for (const dx of [-3, 0, 3]) { c.beginPath(); c.arc(x + dx, y + 8.5, 0.9, 0, Math.PI * 2); c.fill(); }
}

/** An item's sticker centred at (x, y), size px, turned by rot. */
function drawIcon(c, id, x, y, size, rot = 0) {
  const img = id ? itemIconImage(id) : null;
  if (!img || !img.complete || !img.naturalWidth) return false;
  const pic = propImage(img);
  if (rot) { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(pic, -size / 2, -size / 2, size, size); c.restore(); }
  else c.drawImage(pic, x - size / 2, y - size / 2, size, size);
  return true;
}

/** Fishing line (or rope) from a to b, sagging by sag px at the middle. */
function line(c, a, b, sag, rope = false) {
  c.beginPath(); c.moveTo(a[0], a[1]);
  c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag, b[0], b[1]);
  c.strokeStyle = rope ? INK : LINE_INK; c.lineWidth = rope ? 2.2 : 1.7; c.stroke();
  c.strokeStyle = rope ? ROPE : LINE; c.lineWidth = rope ? 1.1 : 0.8; c.stroke();
}
/** A ring spreading on the water, s 0..1 through it. */
function ripple(c, x, y, s, size = 1) {
  if (!(s > 0 && s < 1)) return;
  const rx = (3 + s * 11) * size;
  c.strokeStyle = `rgba(255,255,255,${(0.85 * (1 - s)).toFixed(3)})`; c.lineWidth = 1.1;
  c.beginPath(); c.ellipse(x, y, rx, rx * 0.38, 0, 0, Math.PI * 2); c.stroke();
}
/** Drops thrown up from the water and falling back, s 0..1. */
function splash(c, x, y, s, n = 5) {
  if (!(s > 0 && s < 1)) return;
  c.fillStyle = `rgba(228,245,255,${(1 - s * 0.8).toFixed(3)})`; c.strokeStyle = `rgba(34,48,74,${(0.5 * (1 - s)).toFixed(3)})`; c.lineWidth = 0.6;
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.5, d = 3 + s * 9, r = 1.3 * (1 - s * 0.5);
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 1.3 + s * s * 16;
    c.moveTo(px + r, py); c.arc(px, py, r, 0, Math.PI * 2);
  }
  c.fill(); c.stroke();
}
/** A few bubbles rising and popping over something under the water. */
function bubbles(c, x, y, t) {
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 0.7;
  c.beginPath();
  for (let i = 0; i < 3; i++) {
    const s = (t * 0.0011 + i * 0.37) % 1, bx = x + (i - 1) * 5 + Math.sin(t * 0.005 + i) * 1, by = y - s * 6, r = 0.7 + s * 0.7;
    c.moveTo(bx + r, by); c.arc(bx, by, r, 0, Math.PI * 2);
  }
  c.stroke();
}
/** Water dripping off something just lifted out. */
function drips(c, x, y, t) {
  c.fillStyle = 'rgba(200,232,255,0.9)';
  c.beginPath();
  for (let i = 0; i < 3; i++) { const s = (t * 0.003 + i * 0.33) % 1; c.moveTo(x + (i - 1) * 4 + 0.8, y + s * 7); c.arc(x + (i - 1) * 4, y + s * 7, 0.8, 0, Math.PI * 2); }
  c.fill();
}
/** The red-and-white float, dip 0..1 pulling it under. */
function bobber(c, x, y, dip = 0) {
  const r = 2.3;
  y += dip * 2.5;
  c.strokeStyle = INK; c.lineWidth = 0.8;
  c.beginPath(); c.moveTo(x, y - r); c.lineTo(x, y - r - 1.8); c.stroke();
  c.fillStyle = '#e8473b';
  c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.fill();
  if (dip < 0.5) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, r, 0, Math.PI); c.fill(); }
  c.beginPath(); c.arc(x, y, r, dip < 0.5 ? 0 : Math.PI, Math.PI * 2); c.stroke();
}
/** A spread (or flying, opening) cast net seen from above at an angle. */
function drawNet(c, x, y, rx, ry, alpha, low, thread) {
  c.save(); c.globalAlpha *= alpha;
  c.fillStyle = 'rgba(235,242,236,0.25)'; c.strokeStyle = INK; c.lineWidth = 1.1;
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.strokeStyle = thread; c.lineWidth = 0.7;
  c.beginPath();
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * rx, y + Math.sin(a) * ry); }
  c.moveTo(x + rx * 0.55, y); c.ellipse(x, y, rx * 0.55, ry * 0.55, 0, 0, Math.PI * 2);
  c.stroke();
  if (!low) {
    c.fillStyle = INK; c.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry; c.moveTo(px + 0.9, py); c.arc(px, py, 0.9, 0, Math.PI * 2); }
    c.fill();
  }
  c.restore();
}
/** The net drawn shut round the catch, hauled out like a sack. */
function drawBag(c, x, y) {
  c.fillStyle = 'rgba(235,242,236,0.55)'; c.strokeStyle = INK; c.lineWidth = 1;
  c.beginPath(); c.moveTo(x, y - 6); c.quadraticCurveTo(x - 8, y + 2, x, y + 6); c.quadraticCurveTo(x + 8, y + 2, x, y - 6); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(34,48,74,0.4)'; c.lineWidth = 0.6;
  c.beginPath(); c.moveTo(x - 4, y - 1); c.lineTo(x + 3, y + 4); c.moveTo(x + 4, y - 1); c.lineTo(x - 3, y + 4); c.stroke();
}
/** The pot let down d px under the surface at (x, y): only what's above the water shows. */
function sunkPot(c, id, x, y, d) {
  c.save();
  c.beginPath(); c.rect(x - 14, y - 30, 28, 33); c.clip();
  drawIcon(c, id, x, y - 3 + d, 15);
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1;
  c.beginPath(); c.ellipse(x, y + 3, 8, 2, 0, 0, Math.PI * 2); c.stroke();
}
/** The harpoon in flight (or stuck in the water), its point at (x, y), aimed along ang. */
function flyingHarpoon(c, id, x, y, ang) {
  const img = itemIconImage(id);
  const P = propOf(id) || PROPS.harpoon, size = P.size;
  if (img && img.complete && img.naturalWidth) {
    c.save(); c.translate(x, y);
    c.rotate(ang - Math.atan2(P.tip[1] - P.grip[1], P.tip[0] - P.grip[0]));
    c.drawImage(propImage(img), -P.tip[0] * size, -P.tip[1] * size, size, size);
    c.restore();
    return;
  }
  c.strokeStyle = INK; c.lineWidth = 2;
  const reach = propReach(P);
  c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(ang) * reach, y - Math.sin(ang) * reach); c.stroke();
}
/** The caught fish (its own sticker, else a little silver fish) flipping
 *  from the water at a into the hero at b, s 0..1. Returns where it is. */
function fishFlip(c, id, a, b, s, face, low) {
  if (id && !low && s > 0 && s < .84) {
    const k = s / .84;
    // A hooked catch breaks out over a pair of teal-edged rings. Casts only
    // disturb the float, so landing a fish reads differently at a glance.
    c.save();
    c.globalAlpha *= 1 - k;
    const radius = 5 + k * 12;
    c.strokeStyle = '#337893'; c.lineWidth = 1.8;
    c.beginPath(); c.ellipse(a[0], a[1] + 1, radius, radius * .3, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
    ripple(c, a[0], a[1], k, 1.7);
    ripple(c, a[0], a[1] + 1, (k - .16) / .84, 1.1);
    splash(c, a[0], a[1], k, 9);
  }
  const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 40, u = 1 - s;
  const x = u * u * a[0] + 2 * u * s * mx + s * s * b[0], y = u * u * a[1] + 2 * u * s * my + s * s * b[1];
  const sc = s > 0.8 ? 1 - (s - 0.8) * 3 : 1;
  c.save(); c.translate(x, y);
  c.rotate(low ? 0 : -face * s * Math.PI * 2.5);
  c.scale(sc, sc);
  if (!drawIcon(c, id, 0, 0, 16)) {
    c.fillStyle = '#bcd6e8'; c.strokeStyle = INK; c.lineWidth = 0.9;
    c.beginPath(); c.ellipse(0, 0, 5, 2.6, 0, 0, Math.PI * 2); c.moveTo(-4, 0); c.lineTo(-8, -3); c.lineTo(-8, 3); c.closePath(); c.fill(); c.stroke();
  }
  c.restore();
  return [x, y];
}

/** Everything out at the water for a fishing hero: call after the hero (so
 *  heldGear has marked the hand and rod tip), with the hero's centre (hx, hy)
 *  in the same drawing space. Driven by anim.fish (see fishFrame). */
export function drawFishingGear(c, anim, hx, hy, waterX = hx, waterY = hy) {
  const f = anim?.fish;
  if (!f) return;
  const low = !!(anim.low || anim.calm), k = f.k, t = f.t, face = f.face;
  const hand = toLocal(c, f.hand) || [hx + face * 10, hy - 6];
  const tip = toLocal(c, f.tip) || (f.tool === 'rod' ? [hx + face * 20, hy - 26] : hand);
  // The line lands a little beyond the middle of the spot (so it reads clear of
  // the spot's own painted ripples); the net and pot nearer the bank.
  const W = [waterX + f.tx + f.jx + face * (f.tool === 'rod' ? 7 : 2), waterY + f.ty + f.jy + 2];
  const chest = [hx, hy - 6];
  const fx = !low;   // the water's extras: ripples, splashes, bubbles, sparkles
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const sparkle = (s) => { if (fx && s > 0 && s < 1) star(c, chest[0], chest[1] - 8, 1.5 + 4 * (1 - s), 1 - s); };
  if (f.tool === 'rod') {
    if (f.phase === 'cast') {
      const origin = fishingLaunch(f, W, [tip[0], tip[1] + 6], 0, 0.47).tip;
      if (k < 0.47) { line(c, tip, origin, 0); bobber(c, origin[0], origin[1]); }
      else if (k < 0.8) {
        const s = (k - 0.47) / 0.33, B = arc2(origin, W, s, 18);
        line(c, tip, B, 3 * Math.sin(Math.PI * s)); bobber(c, B[0], B[1]);
      }
      else {
        const s = (k - 0.8) / 0.2;
        if (fx) { ripple(c, W[0], W[1], s); splash(c, W[0], W[1], s); }
        line(c, tip, W, 7 * s); bobber(c, W[0], W[1] + Math.sin(s * Math.PI) * 1.5);
      }
    } else if (f.phase === 'wait') {
      const B = [W[0], W[1] + Math.sin(t * 0.006) * 0.8];
      if (fx) { ripple(c, W[0], W[1], (t % 1500) / 1500, 0.8); ripple(c, W[0], W[1], ((t + 750) % 1500) / 1500, 0.8); }
      line(c, tip, B, 7 + Math.sin(t * 0.0021) * 2);
      // A ring around the float follows actual cast progress, including
      // changes of tide or a passing school halfway through the cast.
      if (f.progress > 0) {
        const start = -Math.PI / 2;
        c.strokeStyle = '#173345'; c.lineWidth = 3.5;
        c.beginPath(); c.arc(B[0], B[1], 7.5, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = f.progress >= .75 ? '#ffdf74' : '#94ffec'; c.lineWidth = 2;
        c.beginPath(); c.arc(B[0], B[1], 7.5, start, start + Math.PI * 2 * f.progress); c.stroke();
      }
      bobber(c, B[0], B[1]);
    } else {
      const out = lerp2(W, hand, 0.2);
      if (fx && k < 0.3) { splash(c, W[0], W[1], k / 0.3); ripple(c, W[0], W[1], k / 0.3, 1.3); }
      if (k < 0.08) { const s = k / 0.08; line(c, tip, [W[0], W[1] + s * 2], 7 * (1 - s)); bobber(c, W[0], W[1], s); }
      else if (k < 0.42) {
        // Hooked: the fish fights under the surface, the line taut and dragged in.
        const s = (k - 0.08) / 0.34, P = lerp2(W, out, s);
        P[0] += Math.sin(t * 0.05) * 1.5;
        c.fillStyle = 'rgba(20,40,60,0.35)'; c.beginPath(); c.ellipse(P[0], P[1] + 1, 5, 2, Math.sin(t * 0.05) * 0.3, 0, Math.PI * 2); c.fill();
        if (fx) ripple(c, P[0], P[1], (t % 400) / 400, 0.7);
        line(c, tip, P, 0);
      } else if (k < 0.82) {
        const s = (k - 0.42) / 0.4;
        line(c, tip, fishFlip(c, f.id, out, chest, s, face, low), 0);
      } else {
        const s = (k - 0.82) / 0.18, B = lerp2(chest, [tip[0], tip[1] + 6], EASE.out(s));
        line(c, tip, B, 0); bobber(c, B[0], B[1]); sparkle(s);
      }
    }
  } else if (f.tool === 'net') {
    const rim = (p, radius) => [p[0] - face * radius * (11 / 13), p[1]], out = lerp2(W, tip, 0.25);
    const tool = ITEMS[anim.tool], thread = tool?.toolTier ? METAL_PAL[tool.toolMetal]?.[1] || '#c8dcea' : '#e9f1ee';
    if (f.phase === 'cast') {
      const origin = fishingLaunch(f, W, tip, 0, 0.5).tip;
      if (k >= 0.5 && k < 0.8) {
        // Flung out, the net spins open in the air and flattens as it lands.
        const s = (k - 0.5) / 0.3, C = arc2(origin, W, s, 16), r = 3 + 10 * EASE.out(s);
        line(c, hand, rim(C, r), 2 * Math.sin(Math.PI * s), true); drawNet(c, C[0], C[1], r, r * (0.85 - 0.45 * s), 1, low, thread);
      } else if (k >= 0.8) {
        const s = (k - 0.8) / 0.2;
        if (fx) { ripple(c, W[0], W[1], s, 1.4); splash(c, W[0], W[1], s, 7); }
        line(c, hand, rim(W, 13), 5 * s, true); drawNet(c, W[0], W[1], 13, 5, 1 - 0.35 * s, low, thread);
      }
    } else if (f.phase === 'wait') {
      const r = 13 + Math.sin(t * 0.004) * 0.6;
      drawNet(c, W[0], W[1], r, 5, 0.65, low, thread);
      if (fx) bubbles(c, W[0], W[1], t);
      line(c, hand, rim(W, r), 5 + Math.sin(t * 0.002) * 1.5, true);
    } else {
      if (k < 0.45) {
        // Drawn in hand over hand, the net closing round the catch.
        const s = k / 0.45, C = lerp2(W, out, s);
        if (fx) splash(c, W[0], W[1], s * 2);
        const r = 13 - 8 * s;
        const knot = lerp2(rim(C, r), [C[0], C[1] - 6], s * s);
        drawNet(c, C[0], C[1], r, 5 - s, 0.65 + 0.35 * s, low, thread); line(c, hand, knot, 5 * (1 - s), true);
      } else if (k < 0.78) {
        const s = (k - 0.45) / 0.33, C = arc2(out, tip, s, 14);
        line(c, hand, [C[0], C[1] - 6], 0, true); drawBag(c, C[0], C[1]);
        if (fx) drips(c, C[0], C[1] + 5, t);
      }
      if (k >= 0.5 && k < 0.85) fishFlip(c, f.id, out, chest, (k - 0.5) / 0.35, face, low);
      sparkle((k - 0.85) / 0.15);
    }
  } else if (f.tool === 'lobster_pot') {
    const pot = anim.tool || 'lobster_pot', out = lerp2(W, hand, 0.2);
    const surface = [W[0], W[1] - 3];
    const sunkKnot = (depth) => [W[0], Math.min(W[1] + 2, surface[1] - 6 + depth)];
    if (f.phase === 'cast') {
      const origin = fishingLaunch(f, W, tip, 0, 0.42).tip;
      if (k >= 0.42 && k < 0.62) {
        const s = (k - 0.42) / 0.2, C = arc2(origin, surface, s, 12);
        line(c, hand, [C[0], C[1] - 6], 2 * Math.sin(Math.PI * s), true); drawIcon(c, pot, C[0], C[1], 15);
      }
      else if (k >= 0.62) {
        // Let down on its rope, sinking out of sight.
        const s = (k - 0.62) / 0.38, d = s * 14;
        if (fx) { ripple(c, W[0], W[1] + 3, s, 1.2); splash(c, W[0], W[1], s * 1.4); }
        line(c, hand, sunkKnot(d), 5 * s, true); sunkPot(c, pot, W[0], W[1], d);
      }
    } else if (f.phase === 'wait') {
      if (fx) { ripple(c, W[0], W[1] + 3, (t % 1600) / 1600); bubbles(c, W[0], W[1] + 2, t); }
      line(c, hand, [W[0], W[1] + 2], 5 + Math.sin(t * 0.002) * 1.5, true);
      // A cork float marks where the pot lies.
      c.fillStyle = '#f08a3a'; c.strokeStyle = INK; c.lineWidth = 0.8;
      c.beginPath(); c.ellipse(W[0], W[1] + 1 + Math.sin(t * 0.005) * 0.7, 2.2, 1.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    } else {
      if (k < 0.5) {
        const s = k / 0.5, d = 14 * (1 - s);
        if (fx) ripple(c, W[0], W[1] + 3, (t % 500) / 500);
        line(c, hand, sunkKnot(d), 5 * (1 - s), true); sunkPot(c, pot, W[0], W[1], d);
        if (fx && s > 0.6) drips(c, W[0], W[1] - 2, t);
      } else if (k < 0.82) {
        const s = (k - 0.5) / 0.32, C = arc2(surface, tip, s, 10);
        line(c, hand, [C[0], C[1] - 6], 0, true); drawIcon(c, pot, C[0], C[1], 15);
        if (fx) drips(c, C[0], C[1] + 6, t);
      }
      if (k >= 0.6 && k < 0.9) fishFlip(c, f.id, out, chest, (k - 0.6) / 0.3, face, low);
      sparkle((k - 0.9) / 0.1);
    }
  } else {
    // The harpoon: a fish's shadow circles below while the hero takes aim.
    const id = anim.tool || 'harpoon';
    if (f.phase !== 'haul' || k < 0.4) {
      const a = t * 0.003, sx = W[0] + Math.cos(a) * 5, sy = W[1] + Math.sin(a) * 2;
      c.fillStyle = 'rgba(20,40,60,0.3)'; c.beginPath(); c.ellipse(sx, sy, 5, 1.8, Math.cos(a) * 0.3, 0, Math.PI * 2); c.fill();
    }
    if (f.phase === 'haul') {
      const reach = propReach(propOf(id) || PROPS.harpoon);
      const sunk = [W[0], W[1] + 4];
      const heldAim = f.tip ? Math.atan2(tip[1] - hand[1], tip[0] - hand[0]) : Math.atan2(sunk[1] - tip[1], sunk[0] - tip[0]);
      const origin = fishingLaunch(f, W, tip, heldAim, 0.3);
      const aim = Math.atan2(sunk[1] - origin.tip[1], sunk[0] - origin.tip[0]);
      const knot = (p, angle) => [p[0] - Math.cos(angle) * reach, p[1] - Math.sin(angle) * reach];
      if (k >= 0.3 && k < 0.4) {
        const s = (k - 0.3) / 0.1, P = arc2(origin.tip, sunk, s, 6), angle = origin.aim + wrapWrist(aim - origin.aim) * s;
        line(c, hand, knot(P, angle), 2 * Math.sin(Math.PI * s), true); flyingHarpoon(c, id, P[0], P[1], angle);
      } else if (k >= 0.4 && k < 0.62) {
        // Struck home: it stands quivering in the water.
        const s = (k - 0.4) / 0.22;
        if (fx) { ripple(c, W[0], W[1], s, 1.2); splash(c, W[0], W[1], s * 1.4, 6); }
        const angle = aim + Math.sin(t * 0.08) * 0.08 * Math.sin(Math.PI * s);
        line(c, hand, knot(sunk, angle), Math.sin(Math.PI * s), true);
        c.save(); c.beginPath(); c.rect(W[0] - 30, W[1] - 40, 60, 41); c.clip();
        flyingHarpoon(c, id, sunk[0], sunk[1], angle);
        c.restore();
      } else if (k >= 0.62 && k < 0.86) {
        const s = (k - 0.62) / 0.24, P = arc2(sunk, tip, s, 8), angle = aim + wrapWrist(heldAim - aim) * s;
        line(c, hand, knot(P, angle), 3 * Math.sin(Math.PI * s), true); flyingHarpoon(c, id, P[0], P[1], angle);
      }
      if (k >= 0.62 && k < 0.9) fishFlip(c, f.id, W, chest, (k - 0.62) / 0.28, face, low);
      sparkle((k - 0.9) / 0.1);
    }
  }
  c.restore();
}
