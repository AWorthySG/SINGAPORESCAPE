// Creature animation curves: the small pure helpers behind how monsters and
// townsfolk breathe, step, fidget, flash when struck, charge a heavy blow,
// fall and come back. Kept apart from sprites.js so they can be tested on their
// own; every one is cheap math with no allocation (the `out` objects are reused).

import { clamp01, seg, smooth, travelPhase } from './motionkit.js';

// Only the live encounter grows. Keep the authored scale for pet versions,
// portraits and game rules. World spawns already have a 30% bonus in def.scale.
export function worldCreatureScale(def) {
  const base = def?.scale || 1;
  if (!def?.boss && !def?.worldBoss) return base;
  const tier = def.worldBoss ? 1.3 : 1;
  return Math.max(base, 2.8 * tier, 1.4 * tier + .8 * base);
}

// Monster paintings and rigs share a 13.5 px baseline. Grow a boss straight
// up from its tile, keeping the contact shadow and tap target on the same row.
export const creatureRise = (def, scale) => def?.boss || def?.worldBoss ? 13.5 * (scale - 1) : 0;
export const creatureFoot = (def, scale) => def?.boss || def?.worldBoss ? 12 : 12 * scale;
export const creatureBarY = (def, scale) => def?.boss || def?.worldBoss ? 12 - (def?.summit ? 41 : 34) * scale - 10 : -20 * scale - 6;

// ---------------- A rhythm of its own ----------------
// Each creature breathes, bobs and fidgets on its own phase and tempo, so a
// pack never moves in lock-step. The phase belongs to the creature itself
// (from where it lives), not to where it is on screen: tying it to the screen
// position made every idle body flicker while the camera panned, and a walking
// one hop at a different speed going left than going right.
let _made = 0;
/** A creature's own animation seed (0..1000), worked out once and kept on it.
 *  Without an entity (pets, previews), `fallback` stands in. */
export function animSeed(e, fallback = 0) {
  if (!e || typeof e !== 'object') return fallback;
  let s = e._animSeed;
  if (s === undefined) {
    const x = e.spawnX ?? e.x ?? 0, y = e.spawnY ?? e.y ?? 0;
    const h = Math.sin(x * 12.9898 + y * 78.233 + (_made++) * 0.6180339) * 43758.5453;
    s = (h - Math.floor(h)) * 1000;
    e._animSeed = s;
  }
  return s;
}
/** Its breathing tempo: within 15% either side of the usual. */
export const animTempo = (seed) => 0.85 + ((seed * 7.31) % 1) * 0.3;

// ---------------- Walking ----------------
/** How high the body is lifted part-way through a step (0 as a foot plants, 1
 *  mid-stride), from the creature's walk phase (one footstep per tile walked). */
export const stepLift = (walk) => Math.sin(walk * Math.PI) ** 2;
/** The side-to-side rock of a step: one way on one foot, the other way on the next. */
export const stepRock = (walk) => Math.sin(walk * Math.PI);

// Plant and lift describe a step; flex is how far the material compresses.
// Attack reach is visual stretch at the existing combat beat, in game pixels.
const TROT = { cadence: 1, plant: .06, lift: 2.15, flex: .048, bank: .047, draw: 3, reach: 6.5 };
const SKITTER = { cadence: 2, plant: .08, lift: .82, flex: .024, bank: .033, draw: 2.3, reach: 5.8 };
const HEAVY = { cadence: 1, plant: .26, lift: 1.15, flex: .025, bank: .029, draw: 4, reach: 5.8 };
const HOVER = { cadence: 1, plant: 0, lift: 0, flex: .014, bank: .064, draw: 2.4, reach: 7.1 };
const GLIDE = { cadence: 1, plant: 0, lift: .55, flex: .013, bank: .052, draw: 3.4, reach: 7.5 };
const COIL = { cadence: 1, plant: .08, lift: .42, flex: .036, bank: .047, draw: 3.7, reach: 8.15 };
const SPRING = { cadence: 1, plant: .15, lift: 3.15, flex: .088, bank: .046, draw: 2.8, reach: 6.5 };
const ROOTED = { cadence: 1, plant: .2, lift: .3, flex: .033, bank: .032, draw: 2.7, reach: 5.8 };
const BODY_PLANS = { crawl: SKITTER, float: HOVER, flier: HOVER, swim: GLIDE, slither: COIL, plant: ROOTED };
const ARCHETYPES = {
  crab: SKITTER, spider: SKITTER, scorpion: SKITTER, mantis: SKITTER,
  bat: HOVER, insect: HOVER, ghost: HOVER, wisp: HOVER, jellyfish: HOVER,
  golem: HEAVY, turtle: HEAVY, seacreature: GLIDE, serpent: COIL, slime: SPRING, plant: ROOTED,
};

/** Keep a creature's locomotion readable even with the one-picture fallback. */
export function creatureKinetics(sprite, family, bodyPlan, boss) {
  if (family === 'colugo') return GLIDE;
  if (family === 'giant_clam') return ROOTED;
  if (family === 'weaver_ant' || family === 'paddy_locust' || family === 'kopitiam_cockroach') return SKITTER;
  const plan = BODY_PLANS[bodyPlan] || ARCHETYPES[sprite] || TROT;
  return boss && (plan === TROT || plan === SKITTER) ? HEAVY : plan;
}

/** Grounded steps plant, lift and settle; swimmers and fliers bank continuously.
 *  The travel phase comes from distance covered, so a turn or camera pan can't
 *  restart it. `out` is the renderer's shared pose, used immediately. */
export function creatureGait(opts, time, seed, motion, floats, out) {
  const move = clamp01(opts.move ?? (opts.moving ? 1 : 0));
  const quiet = !!(opts.calm || opts.still);
  const step = typeof opts.walk === 'number' ? opts.walk : time * .004 + seed;
  const cadence = step * motion.cadence;
  const stride = cadence - Math.floor(cadence);
  const lift = Math.sin(Math.PI * seg(stride, motion.plant, .92)) ** 2;
  const plant = Math.cos(stride * Math.PI * 2);
  const breath = quiet ? 0 : Math.sin(time * .0028 * animTempo(seed) + seed * .37) * (1 - move);
  const bank = motion === GLIDE || motion === HOVER ? Math.sin(travelPhase(time, opts.walk, .0032, .006) + seed) : stepRock(step);
  const flex = move * (quiet ? .28 : 1) * motion.flex * -plant;
  out.dx = 0;
  out.dy = -lift * move * motion.lift * (quiet ? .34 : 1);
  if (floats) out.dy -= 2 + (quiet ? 0 : Math.sin(time * .0032 + seed * .37) * (2 - move));
  out.rot = quiet ? 0 : bank * motion.bank * move;
  out.sx = 1 - flex * .76 - breath * .014;
  out.sy = 1 + flex + breath * .026;
  return out;
}

/** Signature moves are already active at the beginning of castK. The body
 *  opens quickly, holds the silhouette, recoils, then eases back to rest. */
export const bossRelease = (k) => smooth(seg(k || 0, 0, .14)) * (1 - smooth(seg(k || 0, .24, .62)));
export const bossRecoil = (k) => Math.sin(Math.PI * seg(k || 0, .32, .91)) ** 2;
export const bossBrace = (age) => smooth(seg(age || 0, 0, 530));

// ---------------- Idle fidget ----------------
/** Now and then (every five to eight seconds, its own interval) a creature
 *  standing about gives a little hop: 0 most of the time, rising to 1 and
 *  back over FIDGET_MS. */
export const FIDGET_MS = 380;
export function fidget(t, seed) {
  const every = 5200 + (seed % 37) * 80;
  const u = ((t + seed * 53) % every) / FIDGET_MS;
  return u < 1 ? Math.sin(u * Math.PI) : 0;
}
/** ...and it lands from that hop with a little squash (0..1 over the
 *  LAND_MS after the hop), rather than stopping dead on the ground. */
export const LAND_MS = 130;
export function fidgetLand(t, seed) {
  const every = 5200 + (seed % 37) * 80;
  const u = ((t + seed * 53) % every - FIDGET_MS) / LAND_MS;
  return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0;
}

// ---------------- Struck ----------------
/** The white flash over a struck body, from its hurt timer (200ms counting
 *  down): a crisp bright frame as the blow lands, then a quick fade, rather
 *  than a dim flash fading evenly. */
export const HURT_MS = 200;
export function hitFlash(hurt) {
  if (!(hurt > 0)) return 0;
  const age = HURT_MS - Math.min(HURT_MS, hurt);
  if (age < 45) return 0.82;
  const k = 1 - (age - 45) / (HURT_MS - 45);
  return 0.82 * k * k;
}
/** How hard a struck body still shudders (0..1): eases out rather than stopping dead. */
export function flinch(hurt) {
  if (!(hurt > 0)) return 0;
  const k = Math.min(1, hurt / HURT_MS);
  return k * k;
}

// ---------------- Charging a heavy blow ----------------
/** How long (ms) the creature has been charging its telegraphed blow, noted on
 *  it the first frame it is seen charging; -1 when it isn't. */
export function windupAge(n, now) {
  if (!(n.windup > 0)) { if (n._windAt !== -1) n._windAt = -1; return -1; }
  if (!(n._windAt >= 0)) n._windAt = now;
  return Math.max(0, now - n._windAt);
}
/** The red glow of a charging blow: it builds over the first half second and
 *  pulses slowly (a heartbeat, not a strobe). 0..about 0.34. */
export function telegraphGlow(age) {
  if (!(age >= 0)) return 0;
  const build = Math.min(1, age / 450);
  const e = 1 - (1 - build) * (1 - build);
  return (0.12 + 0.2 * e) * (0.72 + 0.28 * Math.sin(age * 0.014 - 1.2));
}
/** How much it trembles while charging (0..1): it starts still and shakes harder as the blow nears. */
export const telegraphShake = (age) => (age >= 0 ? Math.min(1, age / 700) : 0);

/** The guardian bows first. Its mane lights as the head comes back up. */
export function lionTell(windAge = -1, castK = 0) {
  const charging = windAge >= 0;
  const phase = charging ? Math.min(1, windAge / 530) : Math.min(1, Math.max(0, castK));
  return {
    bow: Math.sin(Math.min(1, phase / .76) * Math.PI),
    glow: Math.min(1, Math.max(0, (phase - .38) / .40)) * (charging ? 1 : Math.min(1, (1 - phase) * 4)),
  };
}

// The arm already carries each resident's painted work prop. Give each job
// its own stroke and stride, with the idle strokes spaced apart by resident.
const TOWN_GESTURES = {
  hawker: { period: 5100, workMs: 1020, strokes: 2, arm: .29, nod: .045, rock: .052, lift: .9 },
  fletcher: { period: 6700, workMs: 830, strokes: 2, arm: -.34, nod: .066, rock: .068, lift: .45 },
  banker: { period: 7200, workMs: 660, strokes: 3, arm: .16, nod: .028, rock: .021, lift: .32 },
  farmer: { period: 6300, workMs: 1180, strokes: 1, arm: -.3, nod: .07, rock: .084, lift: 1.15 },
  shopkeeper: { period: 7700, workMs: 930, strokes: 1, arm: .21, nod: .038, rock: .033, lift: .62 },
};

export function townGesture(id, t, offset, walk, move) {
  const g = TOWN_GESTURES[id];
  if (!g) return null;
  const time = ((t + offset) % g.period) / g.workMs;
  const weight = 1 - smooth(seg(move, .03, .64));
  const work = weight > 0 && time < 1;
  const sweep = work ? Math.sin(time * Math.PI * g.strokes) ** 2 * weight : 0;
  return { work, arm: g.arm * sweep, rock: g.rock * stepRock(walk) * move + g.nod * sweep,
    lift: g.lift * stepLift(walk) * move };
}
/** How far a charging creature has gathered itself (0..1): it sinks back
 *  into a crouch over the first 600ms of the charge, and when the blow is
 *  let go the crouch eases out over about 70ms (into the swing's own
 *  wind-up) instead of vanishing in one frame. Kept on the creature
 *  (`now` is the draw time); without one, the charge's own curve. */
export const CROUCH_MS = 600, UNCROUCH_MS = 70;
export function telegraphCrouch(n, charging, age, now) {
  const want = charging && age >= 0 ? 1 - (1 - Math.min(1, age / CROUCH_MS)) ** 2 : charging ? 1 : 0;
  if (!n || typeof n !== 'object') return want;
  const v = n._crV || 0;
  if (!(want > 0) && !(v > 0)) return 0;   // never charged: nothing kept on it
  const dt = n._crT >= 0 && now >= n._crT ? now - n._crT : 0;
  const out = want >= v ? want : want + (v - want) * Math.exp(-dt / UNCROUCH_MS);
  n._crV = out < 1e-3 ? 0 : out; n._crT = now;
  return n._crV;
}

// ---------------- Danger on the ground ----------------
/** The pulse (0..1) of a boss's marked ground `age` ms into its `dur` ms
 *  warning: a slow, smooth throb that quickens as the blow nears (1.4 beats
 *  a second rising to 4.2), rather than one fast flicker throughout. */
export function hazardPulse(age, dur) {
  if (!(age >= 0)) return 0;
  const d = Math.max(1, dur || 1), a = Math.min(age, d);
  const f0 = 1.4 / 1000, f1 = 4.2 / 1000;
  return 0.5 - 0.5 * Math.cos(2 * Math.PI * (f0 * a + (f1 - f0) * a * a / (2 * d)));
}
/** A marked patch fades in over its first moments rather than appearing at once. */
export const hazardIn = (age) => (age > 0 ? Math.min(1, age / 160) : 0);

// ---------------- Coming back ----------------
/** A fresh respawn `k` (0..1) of the way in: it pops up out of the ground,
 *  overshooting a little and settling, as it fades in. Scale about the feet. */
export function spawnPose(k, out = {}) {
  k = Math.max(0, Math.min(1, k));
  const a = Math.min(1, k / 0.3);
  out.a = a * (2 - a);
  // An ease-out-back from 0.45 to full size.
  const c1 = 2.2, c3 = c1 + 1, u = k - 1;
  const s = 0.45 + 0.55 * (1 + c3 * u * u * u + c1 * u * u);
  // Tall and thin as it springs up, back to its own shape as it lands.
  const st = Math.sin(k * Math.PI) * 0.12;
  out.sx = s * (1 - st); out.sy = s * (1 + st);
  return out;
}

// ---------------- Falling ----------------
/** A felled creature `k` (0..1) of the way through its fall (420ms): a quick
 *  jolt upright as the blow lands, then it tips over faster and faster, bumps
 *  as it hits the ground and fades. `rot` is the share of a quarter turn,
 *  `sx`/`sy` a squash about the feet, `a` its opacity, and `slide` (0..1)
 *  how far it has been knocked back along the ground, easing to a stop as it
 *  lands (the renderer tips it and slides it away from the killing blow). */
export function deathPose(k, out = {}) {
  k = Math.max(0, Math.min(1, k));
  out.sx = 1; out.sy = 1;
  const s = Math.min(1, k / 0.62);
  out.slide = 1 - (1 - s) * (1 - s) * (1 - s);
  if (k < 0.14) {
    const j = Math.sin((k / 0.14) * Math.PI) ** 2;
    out.rot = -0.05 * j; out.sx = 1 - 0.08 * j; out.sy = 1 + 0.1 * j;
  } else if (k < 0.6) {
    const f = (k - 0.14) / 0.46;
    out.rot = f * f * f * (4 - 3 * f);
  } else if (k < 0.8) {
    const b = Math.sin(((k - 0.6) / 0.2) * Math.PI) ** 2;
    out.rot = 1 - 0.09 * b;
    out.sx = 1 + 0.06 * b; out.sy = 1 - 0.08 * b;   // flattened a touch as it thumps down
  } else out.rot = 1;
  const fade = Math.max(0, (k - 0.5) / 0.5);
  out.a = 1 - fade * fade;
  return out;
}
