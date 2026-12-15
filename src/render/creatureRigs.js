// Moving parts for monsters, bosses and townsfolk, cut from the A-Worthy
// animation-parts sheets. Each creature's layers share one canvas
// (assets/creatures/{species,bosses}/rig/<id>_<part>.webp, or
// assets/creatures/townsfolk/idle/<id>_<part>.webp), lined up against the
// sheet's assembled picture, so drawing them all unrotated rebuilds it.
// `piv` is each part's joint as a fraction of that canvas. The tables below
// are measured from the sheets; the motions are shared by body plan.
import { TICK_MS } from '../config.js';
import { HOLD_END, STRIKE_AT, WIND_END, seg, smooth, swingBeats, travelPhase } from './motionkit.js';
import { bossBrace, bossRecoil, bossRelease, lionTell } from './creatureanim.js';
import { MONSOON_PIVOTS } from './monsoonRigs.js';
import { PARADE_PIVOTS } from './paradeRigs.js';

const ease = (x) => 1 - (1 - x) * (1 - x);
// Wind-up, strike, hold and recovery of an attack swing (attackK runs 0..1),
// on the shared beat (motionkit.js) so every limb lands with the body's lunge.
const atkPhase = swingBeats;
const walking = (o) => o.move ?? (o.moving ? 1 : 0);
const cast = (o) => (o.castK > 0 ? Math.sin(o.castK * Math.PI) : 0);
const motionWeight = (o) => o.calm ? .48 : 1;
const release = (o) => bossRelease(o.castK) * motionWeight(o);
const recoil = (o) => bossRecoil(o.castK) * motionWeight(o);
const brace = (o) => bossBrace(o.windAge) * motionWeight(o);
// Snarling, roaring or angry faces show while a blow lands or a signature move plays.
const fierce = (o) => { const a = atkPhase(o.attackK ?? -1); return (a && (a.hit > 0.15 || a.wind > 0.6)) || o.castK > 0; };
// Bosses hold the roar through the main release, close on the recoil.
const bossRoars = (o) => (o.castK > 0 ? o.castK >= .045 && o.castK < .54 : fierce(o)) || o.windAge >= 430;
// How far through its stride a walker is, in radians. It follows the ground
// covered (o.walk counts tiles walked, as for the hero), not the clock, so the
// legs never pace on the spot or slide along: `spd` is the swing's speed at an
// ordinary walk (radians per ms), so a tile walked is TICK_MS of it. Standing
// still it holds, and the eased walk weight brings the legs back to rest.
// Without a walk phase (a preview), the clock stands in.
export const gaitPhase = (t, o, spd) => (typeof o.walk === 'number' ? o.walk * spd * TICK_MS : t * spd);
// A limb swinging with the walk (opposite pairs on opposite beats), barely stirring at rest.
export const stride = (pair, amp, spd = 0.022) => (t, o) => {
  const m = walking(o);
  const a = Math.sin(gaitPhase(t, o, spd) + (pair ? Math.PI : 0));
  const plant = a * (.76 + .24 * Math.abs(a));
  return plant * amp * m * (o.calm ? .64 : 1) + (o.calm ? 0 : Math.sin(t * 0.003 + pair) * 0.03 * (1 - m));
};
const sway = (amp, spd, ph = 0, drag = 0) => (t, o) =>
  Math.sin(travelPhase(t, o.walk, spd, spd * 1.8) + ph) * amp + (drag ? followThrough(o, drag) : 0);
// Start the wind-up from the pose on screen. Leave the full wind-up and hit
// angles on their original beats, then give the limb back to its normal motion.
export const strikeFrom = (a, rest, wind, hit) => a ? rest * (1 - a.wind - a.hit) + wind * a.wind + hit * a.hit : rest;
const strike = (back, fwd, idle = 0.04, ph = 0) => (t, o) =>
  strikeFrom(atkPhase(o.attackK ?? -1), Math.sin(t * 0.0032 + ph) * idle, -back, fwd);
const farArmStride = stride(0, 0.16, 0.02);
const nearArmStride = stride(1, 0.14, 0.02);

// Light trailing parts are drawn back by the strike, then rebound once.
// The primary part has already reached the contact pose on STRIKE_AT.
export function followThrough(o, amount) {
  const k = o.attackK;
  if (!(k > STRIKE_AT && k < 1) || o.calm || o.still || o.low || o.trim) return 0;
  const drag = smooth(seg(k, STRIKE_AT, .62)) * (1 - smooth(seg(k, .64, .84)));
  const settle = smooth(seg(k, .76, .88)) * (1 - smooth(seg(k, .88, 1)));
  return amount * (drag - .32 * settle);
}

const wingBeat = (t, o, speed, phase = 0) => {
  const a = atkPhase(o.attackK ?? -1);
  const flap = Math.sin(t * (speed || .02) + phase) * (o.calm ? .55 : 1);
  // Gather the wings on approach and open them through the hit. The wings
  // are still hinged to the original pose, so a dive keeps its silhouette.
  return a ? flap * (1 - a.wind * .64 - a.hit * .40) - a.wind * .32 + a.hit * .48 + followThrough(o, .26) : flap;
};

const BOSS_STRIKE_RECOVERY = 0.9;
const joinedStrike = (attackK) => attackK >= WIND_END && attackK < BOSS_STRIKE_RECOVERY;
function bossStrikeLimb(o, t, strikeJoin = 0) {
  const attackK = o.attackK ?? -1;
  return strikeJoin ? joinedStrike(attackK) : (atkPhase(attackK)?.hit ?? 0) > 0.3;
}

function bossLimbSwing(t, o, strikeJoin = 0) {
  const attackK = o.attackK ?? -1;
  const a = atkPhase(attackK);
  const angle = strikeFrom(a, Math.sin(t * 0.0032) * 0.05, -0.32, 0.3);
  // A few alternate limbs are already drawn well into the strike. Line them
  // up at the swaps, then ease out the correction by the time the blow lands.
  let join = 0;
  if (strikeJoin && joinedStrike(attackK)) {
    const k = attackK < STRIKE_AT
      ? (STRIKE_AT - attackK) / (STRIKE_AT - WIND_END)
      : Math.max(0, (attackK - HOLD_END) / (BOSS_STRIKE_RECOVERY - HOLD_END));
    join = strikeJoin * k * k * (3 - 2 * k);
  }
  return angle + join - release(o) * .31 + recoil(o) * .092 - brace(o) * .085;
}

// Motions by body plan: part name -> { swing, swap (alternate picture), grow }.
const PLANS = {
  // Four-legged walkers: diagonal pairs step together; the head nods, then snaps forward to bite.
  quad: {
    back_far: { swing: stride(1, 0.38) }, front_far: { swing: stride(0, 0.38) },
    back_near: { swing: stride(0, 0.38) }, front_near: { swing: stride(1, 0.38) },
    tail: { swing: sway(.14, .006, 0, .20) },
    head: {
      swing: (t, o) => {
        const m = walking(o);
        const rest = Math.sin(gaitPhase(t, o, 0.022)) * 0.045 * m + Math.sin(t * 0.004) * 0.03 * (1 - m);
        return strikeFrom(atkPhase(o.attackK ?? -1), rest, 0.1, -0.14);
      },
      swap: ['head_open', fierce],
    },
  },
  // Spiders, scorpions and crabs: the leg rows scuttle, the near claw opens on the wind-up and snaps shut.
  crawl: {
    legs_far: { swing: stride(1, 0.1, 0.045) }, legs_near: { swing: stride(0, 0.1, 0.045) },
    claw_far: { swing: strike(0.12, 0.1, 0.05, 2) },
    claw: { swing: strike(0.35, 0.22, 0.05), swap: ['claw_open', (o) => { const a = atkPhase(o.attackK ?? -1); return !!a && a.wind > 0 && a.hit < 0.4; }] },
    tail: { swing: strike(0.22, 0.32, 0.06, 1) },
  },
  // Upright fighters: legs march, arms swing against them, the weapon arm winds back and cuts.
  biped: {
    leg_far: { swing: stride(1, 0.32, 0.02) }, leg_near: { swing: stride(0, 0.32, 0.02) },
    arm_far: { swing: (t, o) => farArmStride(t, o) - cast(o) * 0.3 },
    arm_near: { swing: (t, o) => strikeFrom(atkPhase(o.attackK ?? -1), nearArmStride(t, o) - cast(o) * 0.3, -0.4, 0.35) },
    head: { swing: (t, o) => Math.sin(t * 0.0035) * 0.04 - cast(o) * 0.06, swap: ['head_attack', fierce] },
    cape: { swing: sway(.10, .005, 1, .14) },
    tail: { swing: sway(.14, .006, 2, .20) },
  },
  // Ghosts, jellyfish: trailing parts ripple, arms drift and reach out to strike, the face turns angry.
  float: {
    lower: { swing: sway(.10, .0045, 0, .17) },
    arm_far: { swing: strike(0.15, 0.2, 0.12, 1.5) },
    arm_near: { swing: (t, o) => strike(0.45, 0.5, 0.14)(t, o) - cast(o) * 0.4 },
    face: { swap: ['face_attack', fierce] },
  },
  // Fliers: the wings beat about the shoulder (fast for insects and bats); the
  // dangling feet swing with the distance flown, and drift on the clock while it hovers.
  flier: {
    // The folded far wings keep their shoulder joins. The near-wing drafts
    // either separate from the body or jump too far when the pose changes.
    wing_far: { swing: (t, o, speed) => wingBeat(t, o, speed, 0.4) * .38, swap: ['wing_far_down', (o, t, speed) => wingBeat(t, o, speed, 0.4) < -.8] },
    wing_near: { swing: (t, o, speed) => wingBeat(t, o, speed) * .45 },
    feet: { swing: (t, o) => { const m = walking(o); return Math.sin(gaitPhase(t, o, 0.0072)) * 0.08 * m + Math.sin(t * 0.004) * 0.08 * (1 - m); } },
  },
  // Bosses: idle sway, a lunge with the main limb, and a roar with the crown or gem flaring on a signature move.
  boss: {
    tail: { swing: (t, o) => Math.sin(travelPhase(t, o.walk, .0045, .0081)) * (o.calm ? .06 : .12) + recoil(o) * .085 + followThrough(o, .19) },
    limb2: { swing: (t, o) => Math.sin(t * .003 + 2) * .05 - release(o) * .24 + recoil(o) * .08 - brace(o) * .05 },
    limb: { swing: bossLimbSwing, swap: ['limb_strike', bossStrikeLimb] },
    head: {
      swing: (t, o) => strikeFrom(atkPhase(o.attackK ?? -1), Math.sin(t * .0021) * .035, -.06, .08)
        - release(o) * .105 + recoil(o) * .045 + brace(o) * .064,
      swap: ['head_roar', bossRoars],
    },
    gem: { grow: (t, o) => 1 + (o.calm ? 0 : Math.sin(t * .004) * .04) + release(o) * .26 + brace(o) * .1 },
  },
  // --- Part E plans: snakes, swimmers and the pitcher plant ---
  // Snakes: the head sways, rears back on the wind-up and strikes with its fangs out; the tail tip flicks
  // after the head moves. The coils themselves move with the whole body (BODY below).
  slither: {
    tail: { swing: (t, o) => Math.sin(travelPhase(t, o.walk, .005, .012) + 1.2) * .16 + followThrough(o, .24) },
    head: {
      swing: (t, o) => strikeFrom(atkPhase(o.attackK ?? -1), Math.sin(t * 0.0032) * 0.05 + Math.sin(t * 0.0011) * 0.03, -0.28, 0.3),
      swap: ['head_attack', fierce],
    },
  },
  // Sharks and dolphins: the tail fin sweeps (faster when swimming), the fins paddle, the head nods and opens its jaws to bite.
  swim: {
    tail: { swing: (t, o) => Math.sin(travelPhase(t, o.walk, .006, .016)) * .2 + followThrough(o, .22) },
    arm_far: { swing: (t, o) => Math.sin(travelPhase(t, o.walk, .005, .012) + 2.2) * .16 + followThrough(o, -.09) },
    arm_near: { swing: (t, o) => Math.sin(travelPhase(t, o.walk, .005, .012) + .6) * .20 + followThrough(o, .12) },
    head: { swing: (t, o) => strikeFrom(atkPhase(o.attackK ?? -1), Math.sin(t * 0.003) * 0.035, 0.08, -0.14), swap: ['head_attack', fierce] },
  },
  // The pitcher plant: the leaves wave, the trap head bobs, rears back on the wind-up, then snaps forward wide open.
  plant: {
    arm_far: { swing: (t, o) => sway(0.1, 0.0035, 2)(t, o) - 0.18 * (atkPhase(o.attackK ?? -1)?.wind || 0) },
    arm_near: { swing: (t, o) => sway(0.12, 0.004, 0.5)(t, o) + 0.22 * (atkPhase(o.attackK ?? -1)?.wind || 0) },
    head: {
      swing: (t, o) => strikeFrom(atkPhase(o.attackK ?? -1), Math.sin(t * 0.0028) * 0.06, -0.32, 0.36),
      grow: (t, o) => 1 + 0.12 * (atkPhase(o.attackK ?? -1)?.hit || 0),   // the lunge: the trap swells towards its target
      swap: ['head_attack', fierce],
    },
  },
};
// Whole-body motion for the Part E plans, applied to every layer at once so the joints never open:
// `lean` skews the picture about the ground line (positive tips it forward), `dy` lifts it, `sx`/`sy` squash it.
const BODY = {
  // The coils sway side to side and breathe in and out; on the wind-up the snake draws back and gathers, then throws itself forward.
  slither: (t, o) => {
    const a = atkPhase(o.attackK ?? -1), m = walking(o), w = a ? a.wind : 0, h = a ? a.hit : 0;
    const coil = Math.sin(travelPhase(t, o.walk, 0.0035, 0.009));
    return { lean: coil * (0.035 + 0.03 * m) - 0.08 * w + 0.1 * h, dy: 0, sx: 1 + coil * 0.02 + 0.03 * w, sy: 1 - coil * 0.02 - 0.05 * w + 0.03 * h };
  },
  // Swimmers bob up and down and pitch gently; they pull back before a bite.
  swim: (t, o) => {
    const a = atkPhase(o.attackK ?? -1), w = a ? a.wind : 0, h = a ? a.hit : 0;
    return { lean: Math.sin(t * 0.0035 + 1) * 0.025 - 0.05 * w + 0.06 * h, dy: Math.sin(t * 0.0035) * 1.1, sx: 1, sy: 1 };
  },
  // The plant's stem sways in the breeze and leans back to gather for a snap.
  plant: (t, o) => {
    const a = atkPhase(o.attackK ?? -1), w = a ? a.wind : 0, h = a ? a.hit : 0;
    return { lean: Math.sin(t * 0.0025) * 0.04 + Math.sin(t * 0.0061 + 1) * 0.012 - 0.07 * w + 0.09 * h, dy: 0, sx: 1, sy: 1 - 0.04 * w + 0.03 * h };
  },
};
// How fast each flier's wings beat.
const FLAP = { mosquito: 0.06, fruit_bat: 0.024, forest_drake: 0.013, flying_fox: 0.022, hornbill: 0.014, vampire_bat: 0.026, kingfisher: 0.005, wild_hornet: 0.05, kunang_kunang: 0.04, common_birdwing: 0.016, colugo: 0.01, crimson_sunbird: 0.04, atlas_moth: 0.012, lantern_moth: 0.012, scarlet_darter: 0.04, saltglass_tern: 0.014, needlewing_moth: 0.012, canopy_lantern_beetle: 0.03, bunker_bat: 0.026, storm_drake: 0.013, garuda_fledgling: 0.016 };
// The wildlife variants' own parts (December artwork part 4) beat as fast as their base species'.
Object.assign(FLAP, { emberwing_darter: FLAP.scarlet_darter, galecrest_tern: FLAP.saltglass_tern,
  pineveil_moth: FLAP.needlewing_moth, goldshell_lantern_beetle: FLAP.canopy_lantern_beetle });
// Insects whose two wings stand on the same side of the body beat them the same
// way, and fold the near one back to its delivered down picture too.
const NEAR_WING_DOWN = { ...PLANS.flier.wing_near, swap: ['wing_near_down', (o, t, speed) => wingBeat(t, o, speed) < -.8] };

const rigHistory = new WeakMap();
const RIG_CARRY_MS = 94, RIG_STALE_MS = 220;

/** Remember only recently attacking rigs. When a cast or a second swing cuts
 * through the previous clip, keep the visible joint poses and ease from them.
 * A normal clip stays entirely on its authored curve. */
export function beginCreatureRigCarry(rig, opts, partTime) {
  const entity = opts.entity;
  if (!entity || typeof entity !== 'object') return null;
  if (opts.calm || opts.still || opts.low || opts.trim) { rigHistory.delete(entity); return null; }
  const now = opts.time ?? partTime;
  const action = opts.castK > 0 ? 'cast' : opts.attackK >= 0 ? 'attack' : null;
  const progress = action === 'cast' ? opts.castK : opts.attackK ?? -1;
  let state = rigHistory.get(entity);
  if (!state || state.rig !== rig || now < state.now || now - state.now > RIG_STALE_MS) {
    if (!action) { if (state) rigHistory.delete(entity); return null; }
    const n = rig.order.length * 3;   // rotation, growth and vertical shift per joint
    state = { rig, action: null, progress: -1, now, cutAt: -Infinity, values: new Float64Array(n), offsets: new Float64Array(n) };
    rigHistory.set(entity, state);
  }
  const stillMoving = state.action && state.progress < .94;
  state.cut = !!stillMoving && (state.action !== action || progress < state.progress - .035);
  if (state.cut) state.cutAt = now;
  const timeLeft = 1 - smooth(seg(now - state.cutAt, 0, RIG_CARRY_MS));
  if (!action && !timeLeft) { rigHistory.delete(entity); return null; }
  const beforeBeat = action === 'cast' ? 1 - smooth(seg(progress, .025, .14))
    : action === 'attack' ? 1 - smooth(seg(progress, .14, STRIKE_AT)) : 1;
  state.weight = Math.min(timeLeft, beforeBeat);   // carry can never move the new impact pose
  state.action = action; state.progress = progress; state.now = now;
  return state;
}

export function carryCreatureJoint(state, i, value) {
  if (state.cut) state.offsets[i] = state.values[i] - value;
  const posed = value + state.offsets[i] * state.weight;
  state.values[i] = posed;
  return posed;
}

// The Monsoon bosses have their own painted joints, with the movement of
// their species for feet and fins. The spread wings face opposite ways.
const monsoonParts = {
  ...PLANS.quad, ...PLANS.biped, ...PLANS.crawl, ...PLANS.swim, ...PLANS.boss,
  wing_far: { swing: (t, o) => -.33 * wingBeat(t, o, .013) },
  wing_near: { swing: (t, o) => .33 * wingBeat(t, o, .013) },
  crest: { swing: sway(.07, .004, 1, .08) },
  collar: { swing: sway(.025, .003, 1, .04) },
};
const monsoonBody = {
  casuarina_coil: 'slither', cable_devourer: 'slither', censer_wyrm: 'slither', zenith_long: 'slither',
  sundial_bloom: 'plant', laksa_leaf_oracle: 'plant', sunken_sapphire: 'swim',
};
const monsoonAmplitude = {
  drydock_colossus: { tail: .3 }, // crane tower
  pearl_pincer: { limb: .75 }, coral_outrigger: { limb: .75 },
  glasshouse_basilisk: { tail: .6 }, iron_dune_jackal: { tail: .7 },
};

// Keep the lion's key and the Queen's long train attached as they turn.
// The dragon's tail follows the curl of its whole body.
const paradeMotion = {
  parade_marzipan: { amp: { limb: .8 } },
  parade_clockwork: { amp: { tail: .55 } },
  parade_aurora: { amp: { cape: .65 } },
  parade_midnight: { body: 'slither', amp: { tail: .7, limb: .65 } },
};

// --- measured from the sheets (tools: cut, fit against the assembled picture, bake) ---
const RIG_DATA = {
  ...Object.fromEntries(Object.entries(PARADE_PIVOTS).map(([id, piv]) => [id, {
    plan: 'boss', fit: 1, ground: 632 / 640, ...paradeMotion[id],
    acting: monsoonParts, order: Object.keys(piv).filter(part => part !== 'head_roar'), piv,
  }])),
  ...Object.fromEntries(Object.entries(MONSOON_PIVOTS).map(([id, piv]) => [id, {
    plan: 'boss', fit: 1, ground: 632 / 640, body: monsoonBody[id], amp: monsoonAmplitude[id],
    acting: monsoonParts, order: Object.keys(piv), piv,
  }])),
  imp: { plan: 'biped', kind: 'species', fit: 0.793,
    order: ['tail', 'cape', 'arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.5334, 0.5476], head: [0.5456, 0.5207], cape: [0.4594, 0.4612], arm_near: [0.541, 0.5501], leg_near: [0.3784, 0.6442], leg_far: [0.5272, 0.6715], arm_far: [0.5072, 0.5161], tail: [0.5615, 0.4552], head_attack: [0.5456, 0.5207] } },
  chicken: { plan: 'biped', kind: 'species', fit: 0.949,
    order: ['cape', 'arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.5698, 0.613], head: [0.6166, 0.557], arm_far: [0.5491, 0.5997], leg_near: [0.4416, 0.7369], leg_far: [0.7512, 0.7326], cape: [0.4489, 0.6064], arm_near: [0.3629, 0.4681], head_attack: [0.6166, 0.557] } },
  wild_boar: { plan: 'quad', kind: 'species', fit: 0.802,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { body: [0.518, 0.5219], head: [0.5447, 0.4975], front_far: [0.7316, 0.632], front_near: [0.2744, 0.6498], back_far: [0.5603, 0.6377], tail: [0.2111, 0.5511], back_near: [0.4117, 0.6995], head_open: [0.5447, 0.4975] } },
  komodo_dragon: { plan: 'quad', kind: 'species', fit: 0.638,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { body: [0.3851, 0.6171], head: [0.4479, 0.626], front_far: [0.7091, 0.6647], front_near: [0.5596, 0.6179], back_near: [0.343, 0.5238], tail: [0.3639, 0.5243], back_far: [0.892, 0.4754], head_open: [0.4479, 0.626] } },
  saltwater_crocodile: { plan: 'quad', kind: 'species', fit: 0.681,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { body: [0.4063, 0.6002], head: [0.427, 0.5869], front_far: [0.7288, 0.7131], front_near: [0.5233, 0.6177], back_far: [0.4579, 0.1825], back_near: [0.2935, 0.7271], tail: [0.4018, 0.5795], head_open: [0.427, 0.5869] } },
  macaque: { plan: 'quad', kind: 'species', fit: 0.818,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { body: [0.5129, 0.7398], head: [0.5831, 0.6643], tail: [0.2683, 0.8505], front_far: [0.7109, 0.5002], back_far: [0.2993, 0.428], back_near: [0.1783, 0.6925], front_near: [0.6384, 0.2745], head_open: [0.5831, 0.6643] } },
  pangolin: { plan: 'quad', kind: 'species', fit: 0.738,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { body: [0.4041, 0.5062], head: [0.5229, 0.5566], front_far: [0.7431, 0.6768], back_far: [0.3052, 0.7248], tail: [0.343, 0.5126], front_near: [0.5714, 0.6768], back_near: [0.8, 0.4303], head_open: [0.5229, 0.5566] } },
  sand_scorpion: { plan: 'crawl', kind: 'species', fit: 0.915,
    order: ['legs_far', 'claw_far', 'tail', 'legs_near', 'body', 'claw'],
    piv: { body: [0.4275, 0.618], tail: [0.32, 0.5662], claw: [0.5621, 0.7833], legs_near: [0.1386, 0.7083], claw_far: [0.6132, 0.5565], legs_far: [0.8181, 0.3897], claw_open: [0.5621, 0.7833] } },
  giant_crab: { plan: 'crawl', kind: 'species', fit: 0.767,
    order: ['legs_far', 'claw_far', 'tail', 'legs_near', 'body', 'claw'],
    piv: { body: [0.4425, 0.4843], tail: [0.6255, 0.6084], legs_near: [0.1269, 0.673], claw: [0.5199, 0.3882], legs_far: [0.4844, 0.7023], claw_far: [0.7324, 0.7427], claw_open: [0.5199, 0.3882] } },
  wraith: { plan: 'float', kind: 'species', fit: 0.809,
    order: ['arm_far', 'lower', 'body', 'face'],
    piv: { body: [0.5547, 0.4092], face: [0.6441, 0.3365], lower: [0.481, 0.5795], arm_far: [0.3855, 0.4728], face_attack: [0.6441, 0.3365] } },
  hantu_raya: { plan: 'float', kind: 'species', fit: 0.982,
    order: ['arm_far', 'lower', 'body', 'arm_near'],
    piv: { body: [0.5906, 0.3262], lower: [0.6475, 0.4888], arm_near: [0.7931, 0.5639], arm_far: [0.7941, 0.5781] } },
  penanggal: { plan: 'float', kind: 'species', fit: 0.929,
    order: ['arm_far', 'lower', 'body', 'face', 'arm_near'],
    piv: { body: [0.6442, 0.3921], face: [0.8362, 0.4884], lower: [0.6844, 0.6295], arm_near: [0.5795, 0.7428], arm_far: [0.6081, 0.5959], face_attack: [0.8362, 0.4884] } },
  box_jellyfish: { plan: 'float', kind: 'species', fit: 0.891,
    order: ['arm_far', 'lower', 'body', 'arm_near'],
    piv: { body: [0.4871, 0.3194], lower: [0.4942, 0.3488], arm_near: [0.101, 0.4984], arm_far: [0.1969, 0.8006] } },
  stone_golem: { plan: 'biped', kind: 'species', fit: 0.700,
    order: ['cape', 'arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.5154, 0.468], head: [0.5505, 0.4156], arm_near: [0.4372, 0.4184], arm_far: [0.6792, 0.4539], leg_far: [0.6059, 0.6858], leg_near: [0.3658, 0.6533], cape: [0.5684, 0.4155], head_attack: [0.5505, 0.4156] } },
  cursed_pirate: { plan: 'biped', kind: 'species', fit: 0.939,
    order: ['cape', 'arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.4314, 0.6421], head: [0.5164, 0.4666], arm_near: [0.4476, 0.6254], leg_far: [0.5533, 0.7624], leg_near: [0.3221, 0.7541], arm_far: [0.3625, 0.5703], cape: [0.1419, 0.4697], head_attack: [0.5164, 0.4666] } },
  // The shield is on the torso. Tuck the other arm under the shoulder
  // and let the front knee pass in front of the shaft as the goblin walks.
  goblin: { plan: 'biped', kind: 'species', fit: 1,
    order: ['arm_near', 'leg_far', 'body', 'leg_near', 'head'],
    piv: { body: [0.5312, 0.668], head: [0.5375, 0.45], arm_near: [0.3719, 0.5094], leg_near: [0.35, 0.75], leg_far: [0.5875, 0.7375], head_attack: [0.5375, 0.45] } },
  bandit: { plan: 'biped', kind: 'species', fit: 0.877,
    order: ['cape', 'arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.5278, 0.6927], head: [0.544, 0.6388], arm_near: [0.5893, 0.6615], cape: [0.46, 0.6135], leg_far: [0.6441, 0.7147], leg_near: [0.4423, 0.7317], arm_far: [0.4942, 0.5349], head_attack: [0.544, 0.6388] } },
  forest_drake: { plan: 'flier', kind: 'species', fit: 0.804,
    order: ['wing_far', 'feet', 'body', 'wing_near'],
    piv: { body: [0.5883, 0.5464], wing_near: [0.4809, 0.4341], feet: [0.561, 0.7266], wing_far: [0.5485, 0.5459], wing_near_down: [0.4809, 0.4341], wing_far_down: [0.5485, 0.5459] } },
  // On these fliers the wings extend to opposite sides of their joints, so
  // matching vertical strokes need opposite directions of rotation.
  fruit_bat: { plan: 'flier', kind: 'species', fit: 0.643, amp: { wing_far: -1 },
    order: ['wing_far', 'body', 'wing_near'],
    piv: { body: [0.5363, 0.5953], wing_near: [0.4649, 0.557], wing_far: [0.6935, 0.3986], wing_near_down: [0.4649, 0.557], wing_far_down: [0.6935, 0.3986] } },
  // Species rigs E1 (RS01–RS10)
  reticulated_python: { plan: 'slither', kind: 'species', fit: 1.016,
    order: ['tail', 'body', 'head'],
    piv: { body: [0.4788, 0.9815], head: [0.5273, 0.6062], tail: [0.4303, 0.6585], head_attack: [0.5273, 0.6062] } },
  reef_shark: { plan: 'swim', kind: 'species', fit: 1.016,
    order: ['arm_far', 'tail', 'body', 'head', 'arm_near'],
    piv: { body: [0.5182, 0.8923], head: [0.6, 0.7169], tail: [0.2333, 0.8123], arm_near: [0.4515, 0.84], arm_far: [0.6364, 0.8769], head_attack: [0.6, 0.7169] } },
  tarantula: { plan: 'crawl', kind: 'species', fit: 1.016,
    order: ['legs_far', 'claw_far', 'legs_near', 'body', 'claw'],
    piv: { body: [0.4636, 0.7846], claw: [0.4182, 0.7169], claw_far: [0.4394, 0.7569], legs_near: [0.4788, 0.7262], legs_far: [0.4303, 0.6031], claw_open: [0.4182, 0.7169] } },
  sea_snake: { plan: 'slither', kind: 'species', fit: 1.016,
    order: ['tail', 'body', 'head'],
    piv: { body: [0.5061, 0.9846], head: [0.3818, 0.3877], tail: [0.2303, 0.88], head_attack: [0.3818, 0.3877] } },
  jungle_spider: { plan: 'crawl', kind: 'species', fit: 1.016,
    order: ['legs_far', 'claw_far', 'legs_near', 'body', 'claw'],
    piv: { body: [0.497, 0.7815], claw: [0.4424, 0.7262], claw_far: [0.7758, 0.5477], legs_near: [0.5091, 0.7292], legs_far: [0.397, 0.5354], claw_open: [0.4424, 0.7262] } },
  rust_golem: { plan: 'biped', kind: 'species', fit: 1.016,
    order: ['cape', 'arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.5364, 0.7754], head: [0.6, 0.4123], arm_near: [0.403, 0.4338], arm_far: [0.6333, 0.5723], leg_near: [0.4091, 0.6954], leg_far: [0.597, 0.7169], cape: [0.5061, 0.52], head_attack: [0.6, 0.4123] } },
  pocong: { plan: 'float', kind: 'species', fit: 1.016,
    order: ['lower', 'body', 'face'],
    piv: { body: [0.497, 0.8554], face: [0.6576, 0.459], lower: [0.4182, 0.8277], face_attack: [0.6576, 0.459] } },
  skeleton: { plan: 'biped', kind: 'species', fit: 1.016,
    order: ['arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.5727, 0.8], head: [0.4879, 0.4892], arm_near: [0.4333, 0.5292], arm_far: [0.6455, 0.6062], leg_near: [0.4879, 0.7262], leg_far: [0.6364, 0.7415], head_attack: [0.4879, 0.4892] } },
  outlaw: { plan: 'biped', kind: 'species', fit: 1.016,
    order: ['cape', 'arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.4212, 0.8123], head: [0.503, 0.4585], arm_near: [0.4939, 0.5169], arm_far: [0.4606, 0.5138], leg_near: [0.4152, 0.7138], leg_far: [0.5727, 0.7077], cape: [0.3545, 0.6185], head_attack: [0.503, 0.4585] } },
  wild_dog: { plan: 'quad', kind: 'species', fit: 1.016,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { body: [0.4545, 0.8862], head: [0.597, 0.6123], front_near: [0.5364, 0.7815], front_far: [0.6455, 0.8062], back_near: [0.2939, 0.7446], back_far: [0.2515, 0.8615], tail: [0.2697, 0.6246], head_open: [0.597, 0.6123] } },
  // Species rigs E2 (RS11–RS20)
  jungle_wraith: { plan: 'float', kind: 'species', fit: 1.016,
    order: ['arm_far', 'lower', 'body', 'face', 'arm_near'],
    piv: { body: [0.6121, 0.8308], face: [0.8213, 0.4617], arm_near: [0.7091, 0.6185], arm_far: [0.5667, 0.76], lower: [0.6, 0.72], face_attack: [0.8213, 0.4617] } },
  smuggler: { plan: 'biped', kind: 'species', fit: 1.016,
    order: ['cape', 'arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.5424, 0.8923], head: [0.6273, 0.4092], arm_near: [0.6364, 0.5662], arm_far: [0.6879, 0.5385], leg_near: [0.6636, 0.7908], leg_far: [0.397, 0.8123], cape: [0.4818, 0.7169], head_attack: [0.6273, 0.4092] } },
  pink_dolphin: { plan: 'swim', kind: 'species', fit: 1.016,
    order: ['arm_far', 'tail', 'body', 'head', 'arm_near'],
    piv: { body: [0.497, 0.6308], head: [0.5576, 0.4554], tail: [0.2636, 0.7446], arm_near: [0.5576, 0.5662], arm_far: [0.4758, 0.28], head_attack: [0.5576, 0.4554] } },
  hornbill: { plan: 'flier', kind: 'species', fit: 1.016, amp: { wing_far: -1 },
    order: ['wing_far', 'feet', 'body', 'wing_near'],
    piv: { body: [0.5182, 0.7877], wing_near: [0.3909, 0.6769], wing_far: [0.5091, 0.7415], feet: [0.5424, 0.7108], wing_near_down: [0.3909, 0.6769], wing_far_down: [0.5091, 0.7415] } },
  dock_rat: { plan: 'quad', kind: 'species', fit: 1.016,
    order: ['back_far', 'front_far', 'back_near', 'front_near', 'body', 'tail', 'head'],
    piv: { body: [0.4818, 0.9723], head: [0.5424, 0.4738], front_near: [0.3879, 0.6092], front_far: [0.4515, 0.5077], back_near: [0.4606, 0.6185], back_far: [0.5667, 0.9046], tail: [0.2939, 0.88], head_open: [0.5424, 0.4738] } },
  horseshoe_crab: { plan: 'crawl', kind: 'species', fit: 1.016,
    order: ['legs_far', 'tail', 'legs_near', 'body'],
    piv: { body: [0.503, 0.9108], legs_near: [0.5455, 0.8708], legs_far: [0.3273, 0.8677], tail: [0.1848, 0.5138] } },
  drowned_sailor: { plan: 'biped', kind: 'species', fit: 1.016,
    order: ['arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.4848, 0.8862], head: [0.4485, 0.4185], arm_near: [0.3667, 0.5754], arm_far: [0.5273, 0.5692], leg_near: [0.3939, 0.7569], leg_far: [0.5, 0.7631], head_attack: [0.4485, 0.4185] } },
  flying_fox: { plan: 'flier', kind: 'species', fit: 1.016, amp: { wing_far: -1 },
    order: ['wing_far', 'feet', 'body', 'wing_near'],
    piv: { body: [0.5576, 0.8123], wing_near: [0.4273, 0.6369], wing_far: [0.6667, 0.6554], feet: [0.4212, 0.8092], wing_near_down: [0.4273, 0.6369], wing_far_down: [0.6667, 0.6554] } },
  king_cobra: { plan: 'slither', kind: 'species', fit: 1.016,
    order: ['body', 'head'],
    piv: { body: [0.4727, 0.9785], head: [0.503, 0.7138], head_attack: [0.503, 0.7138] } },
  boar_king: { plan: 'boss', fit: 0.798,
    order: ['tail', 'limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.4627, 0.6163], head: [0.5063, 0.5555], gem: [0.6067, 0.1696], tail: [0.1836, 0.6144], limb2: [0.665, 0.7578], limb: [0.7695, 0.56], head_roar: [0.5063, 0.5555], limb_strike: [0.7695, 0.56] } },
  ancient_tembusu: { plan: 'boss', fit: 0.816,
    order: ['limb2', 'base', 'limb', 'head'],
    piv: { base: [0.4738, 0.8043], head: [0.4825, 0.6434], limb2: [0.676, 0.8556], limb: [0.3442, 0.3346], head_roar: [0.4825, 0.6434], limb_strike: [0.3442, 0.3346] } },
  bedok_bandit_lord: { plan: 'boss', fit: 0.853,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { base: [0.5627, 0.6818], head: [0.575, 0.4866], limb2: [0.5709, 0.6429], limb: [0.4208, 0.6227], tail: [0.5522, 0.6313], head_roar: [0.575, 0.4866], limb_strike: [0.4208, 0.6227] } },
  buaya_putih: { plan: 'boss', fit: 0.822,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { base: [0.4344, 0.7434], head: [0.5082, 0.6458], tail: [0.3116, 0.6827], limb2: [0.5426, 0.8098], limb: [0.4626, 0.7676], head_roar: [0.5082, 0.6458], limb_strike: [0.4626, 0.7676] } },
  durian_behemoth: { plan: 'boss', fit: 0.829,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { base: [0.6053, 0.6242], head: [0.6637, 0.5065], limb: [0.4948, 0.6566], limb2: [0.8011, 0.6432], tail: [0.5738, 0.538], head_roar: [0.6637, 0.5065], limb_strike: [0.4948, 0.6566] } },
  nian_beast: { plan: 'boss', fit: 0.773,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { base: [0.3695, 0.7383], head: [0.3865, 0.6396], tail: [0.22, 0.6312], limb2: [0.4743, 0.7315], limb: [0.4949, 0.6896], head_roar: [0.3865, 0.6396], limb_strike: [0.4949, 0.6896] } },
  macaque_alpha: { plan: 'boss', fit: 0.823,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { base: [0.4945, 0.6394], head: [0.5552, 0.4041], tail: [0.2473, 0.6791], limb2: [0.223, 0.193], limb: [0.5016, 0.6188], head_roar: [0.5552, 0.4041], limb_strike: [0.5016, 0.6188] } },
  reservoir_serpent: { plan: 'boss', fit: 0.908,
    order: ['tail', 'limb2', 'base', 'head', 'gem'],
    piv: { base: [0.5147, 0.7546], head: [0.5297, 0.7115], gem: [0.2463, 0.6001], limb2: [0.4395, 0.735], tail: [0.457, 0.2675], head_roar: [0.5297, 0.7115] } },
  // The jet is the striking limb. Turn it with the head so it starts at
  // the mouth through the entire roar. The fin turns at the tip of the tail.
  merlion: { plan: 'boss', fit: 0.841,
    order: ['tail', 'limb2', 'base', 'head', 'limb', 'gem'],
    acting: { limb: { ...PLANS.boss.limb, swing: PLANS.boss.head.swing } },
    piv: { base: [0.359, 0.6786], head: [0.3502, 0.6033], limb: [0.3502, 0.6033], tail: [0.126, 0.595], gem: [0.5704, 0.113], limb2: [0.611, 0.703], head_roar: [0.3502, 0.6033], limb_strike: [0.3502, 0.6033] } },
  night_safari_tiger: { plan: 'boss', fit: 0.826,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { base: [0.5677, 0.7304], head: [0.5726, 0.5554], tail: [0.2763, 0.8098], limb2: [0.5102, 0.4989], limb: [0.534, 0.6616], head_roar: [0.5726, 0.5554], limb_strike: [0.534, 0.6616] } },
  // Boss rigs D1 (RB01–RB10), cut from the Part D parts sheets and registered to each sheet's assembled picture.
  goblin_warchief: { plan: 'boss', fit: 0.936, strikeJoin: -0.75,
    order: ['limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.4739, 0.7226], head: [0.5365, 0.5056], limb: [0.4974, 0.6635], limb2: [0.3872, 0.7871], gem: [0.5867, 0.2542], head_roar: [0.5365, 0.5056], limb_strike: [0.4974, 0.6635] } },
  toman_tyrant: { plan: 'boss', fit: 0.791,
    order: ['limb2', 'base', 'tail', 'limb', 'head', 'gem'],
    piv: { base: [0.5171, 0.5556], head: [0.4719, 0.3872], limb: [0.4827, 0.5123], limb2: [0.188, 0.526], tail: [0.724, 0.8482], gem: [0.7374, 0.1295], head_roar: [0.4719, 0.3872], limb_strike: [0.4827, 0.5123] } },
  ubin_quarry_python: { plan: 'boss', fit: 0.781,
    order: ['tail', 'limb2', 'base', 'head'],
    piv: { base: [0.4708, 0.7431], head: [0.3772, 0.5648], limb2: [0.7274, 0.692], tail: [0.2405, 0.4377], head_roar: [0.3772, 0.5648] } },
  ubin_stone_frog: { plan: 'boss', fit: 0.812,
    order: ['limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.51, 0.6873], head: [0.49, 0.62], limb: [0.5323, 0.6589], limb2: [0.3018, 0.6888], gem: [0.4868, 0.1582], head_roar: [0.49, 0.62], limb_strike: [0.5323, 0.6589] } },
  kopitiam_roach_queen: { plan: 'boss', fit: 0.816,
    order: ['tail', 'limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.5475, 0.6787], head: [0.5293, 0.4774], limb: [0.3831, 0.7949], limb2: [0.5018, 0.4498], tail: [0.597, 0.2408], gem: [0.619, 0.2421], head_roar: [0.5293, 0.4774], limb_strike: [0.3831, 0.7949] } },
  bakau_mud_lobster: { plan: 'boss', fit: 0.786,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { base: [0.5001, 0.6584], head: [0.5177, 0.4543], limb: [0.6347, 0.5889], limb2: [0.65, 0.5987], tail: [0.3756, 0.3961], head_roar: [0.5177, 0.4543], limb_strike: [0.6347, 0.5889] } },
  // The far vine is fitted behind the right shoulder, with its joint inside the trunk.
  strangler_fig_mother: { plan: 'boss', fit: 0.802,
    order: ['limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.5071, 0.7322], head: [0.4953, 0.5214], limb: [0.314, 0.587], limb2: [0.6745, 0.5525], gem: [0.5928, 0.5517], head_roar: [0.4953, 0.5214], limb_strike: [0.314, 0.587] } },
  kranji_bullfrog_emperor: { plan: 'boss', fit: 0.758,
    order: ['limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.4694, 0.5943], head: [0.5627, 0.6267], limb: [0.4005, 0.6641], limb2: [0.5227, 0.49], gem: [0.643, 0.1589], head_roar: [0.5627, 0.6267], limb_strike: [0.4005, 0.6641] } },
  sand_scorpion_king: { plan: 'boss', fit: 0.856,
    order: ['tail', 'limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.3978, 0.6382], head: [0.3989, 0.5954], limb: [0.3367, 0.7513], limb2: [0.7048, 0.6036], tail: [0.3212, 0.6772], gem: [0.5793, 0.3967], head_roar: [0.3989, 0.5954], limb_strike: [0.3367, 0.7513] } },
  sea_eagle_sovereign: { plan: 'boss', fit: 0.792,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { base: [0.5061, 0.6866], head: [0.6452, 0.5165], limb: [0.3744, 0.6534], limb2: [0.6413, 0.6213], tail: [0.4762, 0.6672], head_roar: [0.6452, 0.5165], limb_strike: [0.3744, 0.6534] } },
  // Boss rigs D2 (RB11–RB20), cut from the Part D parts sheets and registered to each sheet's assembled picture.
  slag_titan: { plan: 'boss', fit: 0.847,
    order: ['tail', 'limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.467, 0.6668], head: [0.5325, 0.469], limb: [0.7246, 0.4752], limb2: [0.2647, 0.4598], tail: [0.4989, 0.3744], gem: [0.4613, 0.5326], head_roar: [0.5325, 0.469], limb_strike: [0.7246, 0.4752] } },
  // Both pincers sit in front of the shell, including the bun on the right.
  chilli_crab: { plan: 'boss', fit: 0.754,
    order: ['base', 'head', 'limb', 'limb2', 'gem'],
    piv: { base: [0.4545, 0.5705], head: [0.7097, 0.4759], limb: [0.3181, 0.6862], limb2: [0.6998, 0.6633], gem: [0.4887, 0.1793], head_roar: [0.7097, 0.4759], limb_strike: [0.3181, 0.6862] } },
  // The painted guardian's paws stay planted while its head, tail and halo move.
  lion_of_light: { plan: 'boss', fit: 1, amp: { tail: 0.5 },
    order: ['tail', 'base', 'head', 'gem'],
    acting: {
      head: { ...PLANS.boss.head, shift: (t, o) => o.calm ? 0 : 3.4 * lionTell(o.windAge, o.castK).bow },
      gem: { grow: (t, o) => 1 + .15 * lionTell(o.windAge, o.castK).glow },
    },
    piv: { base: [0.5162, 0.8359], head: [0.5576, 0.7711], tail: [0.23, 0.8661], gem: [0.5313, 0.2463], head_roar: [0.5576, 0.7711] } },
  hantu_tinggi: { plan: 'boss', fit: 0.861,
    order: ['tail', 'base', 'head', 'limb2', 'limb'],
    piv: { base: [0.5151, 0.5698], head: [0.5, 0.7], limb: [0.3759, 0.4957], limb2: [0.7925, 0.5272], tail: [0.8448, 0.8745], head_roar: [0.5, 0.7], limb_strike: [0.3759, 0.4957] } },
  kelong_king_crab: { plan: 'boss', fit: 0.693,
    order: ['limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.4782, 0.6489], head: [0.3652, 0.5898], limb: [0.17, 0.5668], limb2: [0.7836, 0.5754], gem: [0.4913, 0.2932], head_roar: [0.3652, 0.5898], limb_strike: [0.17, 0.5668] } },
  spider_queen: { plan: 'boss', fit: 0.678,
    order: ['limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.5354, 0.4497], head: [0.6315, 0.5841], limb: [0.3265, 0.5353], limb2: [0.6251, 0.6011], gem: [0.7655, 0.2702], head_roar: [0.6315, 0.5841], limb_strike: [0.3265, 0.5353] } },
  kranji_buffalo_king: { plan: 'boss', fit: 0.771,
    order: ['tail', 'limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.4331, 0.6589], head: [0.4233, 0.4282], limb: [0.6877, 0.6637], limb2: [0.4991, 0.6227], tail: [0.0991, 0.6049], gem: [0.7048, 0.1895], head_roar: [0.4233, 0.4282], limb_strike: [0.6877, 0.6637] } },
  bandit_kingpin: { plan: 'boss', fit: 0.866,
    order: ['tail', 'limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.4877, 0.6496], head: [0.6468, 0.4142], limb: [0.27, 0.38], limb2: [0.6741, 0.6407], tail: [0.7371, 0.7376], gem: [0.6274, 0.0837], head_roar: [0.6468, 0.4142], limb_strike: [0.27, 0.38] } },
  hungry_ghost_king: { plan: 'boss', fit: 0.910,
    order: ['base', 'head', 'tail', 'limb2', 'limb', 'gem'],
    piv: { base: [0.4844, 0.5985], head: [0.3551, 0.6066], limb: [0.3043, 0.627], limb2: [0.8464, 0.646], tail: [0.7996, 0.5665], gem: [0.4931, 0.1573], head_roar: [0.3551, 0.6066], limb_strike: [0.3043, 0.627] } },
  arowana_emperor: { plan: 'boss', fit: 0.765,
    order: ['tail', 'limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.4786, 0.6281], head: [0.379, 0.5497], limb: [0.4703, 0.6445], limb2: [0.4791, 0.4116], tail: [0.2566, 0.6999], gem: [0.608, 0.2293], head_roar: [0.379, 0.5497], limb_strike: [0.4703, 0.6445] } },
  // Boss rigs D3 (RB21–RB30), cut from the Part D parts sheets and registered to each sheet's assembled picture.
  bone_colossus: { plan: 'boss', fit: 0.897, strikeJoin: 0.375,
    order: ['limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.5458, 0.6481], head: [0.5996, 0.2597], limb: [0.3491, 0.7037], limb2: [0.6998, 0.5132], gem: [0.6676, 0.0939], head_roar: [0.5996, 0.2597], limb_strike: [0.3491, 0.7037] } },
  mangrove_hydra: { plan: 'boss', fit: 0.825,
    order: ['limb2', 'base', 'limb', 'head'],
    piv: { base: [0.4885, 0.7399], head: [0.4676, 0.5685], limb: [0.4279, 0.6575], limb2: [0.5967, 0.6838], head_roar: [0.4676, 0.5685], limb_strike: [0.4279, 0.6575] } },
  toyol_kingpin: { plan: 'boss', fit: 0.800,
    order: ['limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.5441, 0.7592], head: [0.6619, 0.5117], limb: [0.7694, 0.6328], limb2: [0.4536, 0.5732], gem: [0.6115, 0.6024], head_roar: [0.6619, 0.5117], limb_strike: [0.7694, 0.6328] } },
  timah_drake: { plan: 'boss', fit: 0.778,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { base: [0.577, 0.6607], head: [0.6924, 0.4713], limb: [0.6435, 0.6363], limb2: [0.7827, 0.5128], tail: [0.3398, 0.7461], head_roar: [0.6924, 0.4713], limb_strike: [0.6435, 0.6363] } },
  atlas_moth_empress: { plan: 'boss', fit: 0.750,
    order: ['limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.5709, 0.66], head: [0.5582, 0.4725], limb: [0.4169, 0.7748], limb2: [0.7376, 0.6066], gem: [0.617, 0.1779], head_roar: [0.5582, 0.4725], limb_strike: [0.4169, 0.7748] } },
  molten_golem: { plan: 'boss', fit: 0.764,
    order: ['limb2', 'base', 'limb', 'head'],
    piv: { base: [0.5362, 0.7316], head: [0.7953, 0.4908], limb: [0.3583, 0.6598], limb2: [0.7182, 0.6055], head_roar: [0.7953, 0.4908], limb_strike: [0.3583, 0.6598] } },
  tualang_treant: { plan: 'boss', fit: 0.841,
    order: ['limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.4243, 0.725], head: [0.3797, 0.6384], limb: [0.4981, 0.6298], limb2: [0.2645, 0.767], gem: [0.4958, 0.1046], head_roar: [0.3797, 0.6384], limb_strike: [0.4981, 0.6298] } },
  sentosa_kraken: { plan: 'boss', fit: 0.833,
    order: ['limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.48, 0.6052], head: [0.4107, 0.6201], limb: [0.3093, 0.8287], limb2: [0.2656, 0.6708], gem: [0.5177, 0.1627], head_roar: [0.4107, 0.6201], limb_strike: [0.3093, 0.8287] } },
  punggol_lantern_spirit: { plan: 'boss', fit: 0.702,
    order: ['tail', 'limb2', 'base', 'limb', 'head', 'gem'],
    piv: { base: [0.4355, 0.6295], head: [0.3192, 0.509], limb: [0.7562, 0.6931], limb2: [0.3257, 0.4992], tail: [0.2052, 0.698], gem: [0.5559, 0.3102], head_roar: [0.3192, 0.509], limb_strike: [0.7562, 0.6931] } },
  wilderness_warlord: { plan: 'boss', fit: 0.847,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { base: [0.4864, 0.5894], head: [0.6082, 0.3715], limb: [0.4422, 0.5166], limb2: [0.3097, 0.5802], tail: [0.6145, 0.632], head_roar: [0.6082, 0.3715], limb_strike: [0.4422, 0.5166] } },
  // Species rigs E3 (RS21–RS30)
  sea_turtle: { plan: 'quad', kind: 'species', fit: 0.726,
    order: ['front_far', 'back_near', 'body', 'front_near', 'head'],
    piv: { front_far: [0.7243, 0.5011], back_near: [0.2173, 0.5829], front_near: [0.4859, 0.6056], body: [0.4299, 0.4447], head: [0.6443, 0.413], head_open: [0.6443, 0.413] } },
  vampire_bat: { plan: 'flier', kind: 'species', fit: 0.496, amp: { wing_near: -1 },
    order: ['wing_far', 'feet', 'body', 'wing_near'],
    piv: { wing_far: [0.412, 0.6111], feet: [0.4419, 0.7116], body: [0.5342, 0.5364], wing_near: [0.6314, 0.538] } },
  kingfisher: { plan: 'flier', kind: 'species', fit: 0.907,
    order: ['feet', 'body', 'wing_near'],
    piv: { feet: [0.4542, 0.8393], body: [0.5103, 0.4564], wing_near: [0.3955, 0.5657] } },
  carnivorous_plant: { plan: 'plant', kind: 'species', fit: 0.876,
    order: ['arm_far', 'body', 'head', 'arm_near'],
    piv: { arm_far: [0.5312, 0.2332], body: [0.4549, 0.7088], head: [0.5466, 0.3273], arm_near: [0.3701, 0.5745], head_attack: [0.5466, 0.3273] } },
  banded_leaf_monkey: { plan: 'quad', kind: 'species', fit: 0.856,
    order: ['tail', 'front_far', 'body', 'back_near', 'front_near', 'head'],
    piv: { tail: [0.2395, 0.811], front_far: [0.5888, 0.7881], back_near: [0.3607, 0.7582], front_near: [0.5478, 0.7834], body: [0.4857, 0.7281], head: [0.5523, 0.5462], head_open: [0.5523, 0.5462] } },
  bunian: { plan: 'float', kind: 'species', fit: 0.888,
    order: ['arm_far', 'lower', 'body', 'face', 'arm_near'],
    piv: { arm_far: [0.7182, 0.5557], lower: [0.4193, 0.63], body: [0.5508, 0.4306], face: [0.7702, 0.377], arm_near: [0.6062, 0.6287], face_attack: [0.7702, 0.377] } },
  clouded_leopard: { plan: 'quad', kind: 'species', fit: 0.775,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { tail: [0.179, 0.574], back_far: [0.1779, 0.8126], front_far: [0.6376, 0.7626], back_near: [0.2214, 0.705], front_near: [0.5273, 0.7279], body: [0.4206, 0.6598], head: [0.5846, 0.5185], head_open: [0.5846, 0.5185] } },
  sambar_deer: { plan: 'quad', kind: 'species', fit: 0.926,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { tail: [0.1595, 0.6177], back_far: [0.3333, 0.8734], front_far: [0.6358, 0.8439], back_near: [0.2631, 0.6886], front_near: [0.5298, 0.7951], body: [0.4597, 0.6951], head: [0.5907, 0.5639], head_open: [0.5907, 0.5639] } },
  // CRR-1 and CRR-2: parts of the CR-1 mud crab and kelong crab, drawn in place on
  // the sheet, so they stack straight onto the assembled picture (no fitting). The
  // mud crab's small claw is in front of its shell, as the drawing has it. The kelong
  // crab is drawn more compact than its still (narrower for its
  // height), so `fit` matches the still's area rather than its height.
  mud_crab: { plan: 'crawl', kind: 'species', fit: 1,
    order: ['legs_far', 'legs_near', 'body', 'claw_far', 'claw'],
    // Keep the larger open pincer clear of the eyes as it lifts.
    acting: { claw: { ...PLANS.crawl.claw, swing: strike(.22, .29, .05),
      shift: (t, o) => -1.45 * (atkPhase(o.attackK ?? -1)?.wind || 0) } },
    piv: { legs_far: [0.3375, 0.7031], legs_near: [0.6063, 0.7063], claw_far: [0.2813, 0.75], claw: [0.675, 0.6656], claw_open: [0.675, 0.6656], body: [0.3875, 0.5594] } },
  kelong_crab: { plan: 'crawl', kind: 'species', fit: 0.703,
    order: ['legs_far', 'claw_far', 'legs_near', 'body', 'claw'],
    piv: { legs_far: [0.2073, 0.6242], claw_far: [0.7314, 0.5595], legs_near: [0.5943, 0.6513], body: [0.4503, 0.3935], claw: [0.384, 0.6591], claw_open: [0.384, 0.6591] } },
  // Species rigs F1 (December batch 04, RS151–RS160). The parts come on the sheet's
  // own 512px canvas, uncropped, with air under the feet: `ground` is how far down
  // that canvas the creature stands (the still's foot line), and `fit` matches the
  // still's area. Pivots and back-to-front order are the delivered ones.
  civet: { plan: 'quad', kind: 'species', fit: 0.993, ground: 0.9357,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'body', 'front_near', 'head'],
    piv: { body: [0.4913, 0.697], head: [0.6407, 0.658], front_near: [0.5281, 0.7143], front_far: [0.6926, 0.7381], back_near: [0.2901, 0.7186], back_far: [0.3875, 0.7619], tail: [0.2078, 0.7295], head_open: [0.6407, 0.658] } },
  // Both its wings stand up on the same side of the body, so they beat the same way,
  // and both fold back to the delivered down pictures at the bottom of the stroke.
  mosquito: { plan: 'flier', kind: 'species', fit: 1.065, ground: 0.9326,
    order: ['wing_far', 'wing_near', 'feet', 'body'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.5234, 0.6272], wing_near: [0.5055, 0.5265], wing_far: [0.5503, 0.4817], feet: [0.454, 0.7928], wing_near_down: [0.5055, 0.5265], wing_far_down: [0.5503, 0.4817] } },
  stray_dog: { plan: 'quad', kind: 'species', fit: 1.077, ground: 0.9344,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'body', 'front_near', 'head'],
    piv: { body: [0.5106, 0.6149], head: [0.6356, 0.5428], front_near: [0.6335, 0.6445], front_far: [0.7585, 0.7038], back_near: [0.2987, 0.6636], back_far: [0.4386, 0.6911], tail: [0.3009, 0.5407], head_open: [0.6356, 0.5428] } },
  smooth_otter: { plan: 'quad', kind: 'species', fit: 0.992, ground: 0.9863,
    order: ['tail', 'back_far', 'front_far', 'body', 'back_near', 'front_near', 'head'],
    piv: { body: [0.4824, 0.7227], head: [0.6777, 0.5879], front_near: [0.5625, 0.7559], front_far: [0.7246, 0.7305], back_near: [0.3066, 0.7578], back_far: [0.4141, 0.7676], tail: [0.2168, 0.8184], head_open: [0.6777, 0.5879] } },
  swamp_slime: { plan: 'float', kind: 'species', fit: 1, ground: 0.9766,
    order: ['body', 'face'],
    piv: { body: [0.5, 0.8828], face: [0.543, 0.6602], face_attack: [0.543, 0.6602] } },
  praying_mantis: { plan: 'biped', kind: 'species', fit: 1.107, ground: 0.934,
    order: ['leg_far', 'body', 'cape', 'leg_near', 'arm_far', 'arm_near', 'head'],
    piv: { body: [0.5152, 0.661], head: [0.5479, 0.4913], arm_near: [0.5239, 0.5762], arm_far: [0.5696, 0.5783], leg_near: [0.3738, 0.7328], leg_far: [0.4956, 0.7328], cape: [0.4434, 0.5827], head_attack: [0.5479, 0.4913] } },
  pontianak: { plan: 'float', kind: 'species', fit: 1.005, ground: 0.9355,
    order: ['arm_far', 'lower', 'arm_near', 'body', 'face'],
    piv: { body: [0.6954, 0.5853], face: [0.7987, 0.372], arm_near: [0.6639, 0.5561], arm_far: [0.7964, 0.5449], lower: [0.7313, 0.6213], face_attack: [0.7987, 0.372] } },
  monitor_lizard: { plan: 'quad', kind: 'species', fit: 1.125, ground: 0.9338,
    order: ['tail', 'back_far', 'front_far', 'body', 'head', 'back_near', 'front_near'],
    piv: { body: [0.4402, 0.6868], head: [0.5517, 0.7598], front_near: [0.5375, 0.7577], front_far: [0.6977, 0.7557], back_near: [0.2922, 0.7537], back_far: [0.3814, 0.7821], tail: [0.2517, 0.7537], head_open: [0.5517, 0.7598] } },
  toyol: { plan: 'biped', kind: 'species', fit: 1.141, ground: 0.9336,
    order: ['leg_far', 'leg_near', 'arm_near', 'body', 'arm_far', 'head'],
    piv: { body: [0.5516, 0.6579], head: [0.5558, 0.5054], arm_near: [0.5945, 0.572], arm_far: [0.515, 0.5462], leg_near: [0.6138, 0.7696], leg_far: [0.4613, 0.7803], head_attack: [0.5558, 0.5054] } },
  will_o_wisp: { plan: 'float', kind: 'species', fit: 1.153, ground: 0.9315,
    order: ['body', 'lower', 'face'],
    piv: { body: [0.5716, 0.6255], face: [0.7368, 0.64], lower: [0.4766, 0.5718], face_attack: [0.7368, 0.64] } },
  // Species rigs F2 (December batch 05, RS161–RS170): uncropped 512px canvases, as F1.
  water_monitor: { plan: 'quad', kind: 'species', fit: 1.169, ground: 0.9333,
    order: ['tail', 'back_far', 'front_far', 'body', 'head', 'back_near', 'front_near'],
    piv: { body: [0.4141, 0.5785], head: [0.4493, 0.6861], front_near: [0.441, 0.6385], front_far: [0.6293, 0.6675], back_near: [0.2548, 0.5619], back_far: [0.2258, 0.622], tail: [0.2196, 0.4978], head_open: [0.4493, 0.6861] } },
  grey_heron: { plan: 'biped', kind: 'species', fit: 1.163, ground: 0.9334,
    order: ['leg_far', 'leg_near', 'cape', 'arm_far', 'body', 'head', 'arm_near'],
    piv: { body: [0.4801, 0.5332], head: [0.595, 0.5486], arm_near: [0.5221, 0.3784], arm_far: [0.4956, 0.3674], leg_near: [0.4138, 0.6127], leg_far: [0.5155, 0.6061], cape: [0.3983, 0.5729], head_attack: [0.595, 0.5486] } },
  mudskipper: { plan: 'swim', kind: 'species', fit: 1.163, ground: 0.9334,
    order: ['arm_far', 'tail', 'body', 'head', 'arm_near'],
    piv: { body: [0.5369, 0.7262], head: [0.6028, 0.7382], tail: [0.2634, 0.7542], arm_near: [0.519, 0.7442], arm_far: [0.4111, 0.6324], head_attack: [0.6028, 0.7382] } },
  river_otter: { plan: 'swim', kind: 'species', fit: 1.062, ground: 0.9346,
    order: ['tail', 'body', 'arm_far', 'head', 'arm_near'],
    piv: { body: [0.4548, 0.7133], head: [0.3192, 0.5733], tail: [0.4483, 0.8575], arm_near: [0.3665, 0.6401], arm_far: [0.6119, 0.78], head_attack: [0.3192, 0.5733] } },
  field_rat: { plan: 'quad', kind: 'species', fit: 1.065, ground: 0.9346,
    order: ['tail', 'back_far', 'back_near', 'body', 'head', 'front_far', 'front_near'],
    piv: { body: [0.5174, 0.6414], head: [0.5379, 0.5328], front_near: [0.6546, 0.6352], front_far: [0.7755, 0.6414], back_near: [0.4416, 0.8503], back_far: [0.6649, 0.8523], tail: [0.3106, 0.8298], head_open: [0.5379, 0.5328] } },
  sun_bear: { plan: 'biped', kind: 'species', fit: 1.129, ground: 0.9338,
    order: ['leg_far', 'arm_far', 'body', 'leg_near', 'arm_near', 'head'],
    piv: { body: [0.4886, 0.5446], head: [0.4844, 0.3725], arm_near: [0.4222, 0.4368], arm_far: [0.5798, 0.4575], leg_near: [0.387, 0.6732], leg_far: [0.584, 0.6773], head_attack: [0.4844, 0.3725] } },
  water_buffalo: { plan: 'quad', kind: 'species', fit: 1.132, ground: 0.9337,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'body', 'front_near', 'head'],
    piv: { body: [0.489, 0.6189], head: [0.5993, 0.6329], front_near: [0.5833, 0.7012], front_far: [0.7097, 0.7353], back_near: [0.3003, 0.6811], back_far: [0.4308, 0.7453], tail: [0.2642, 0.5386], head_open: [0.5993, 0.6329] } },
  wild_hornet: { plan: 'flier', kind: 'species', fit: 1.145, ground: 0.9336,
    order: ['wing_far', 'wing_near', 'body', 'feet'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.5202, 0.6608], wing_near: [0.4904, 0.5758], wing_far: [0.5435, 0.5206], feet: [0.4968, 0.7712], wing_near_down: [0.4904, 0.5758], wing_far_down: [0.5435, 0.5206] } },
  kancil: { plan: 'quad', kind: 'species', fit: 1.099, ground: 0.9341,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { body: [0.4331, 0.6693], head: [0.5903, 0.6459], front_near: [0.4968, 0.7797], front_far: [0.6179, 0.7776], back_near: [0.261, 0.767], back_far: [0.3694, 0.784], tail: [0.2016, 0.6247], head_open: [0.5903, 0.6459] } },
  house_crow: { plan: 'biped', kind: 'species', fit: 1.110, ground: 0.934,
    order: ['leg_far', 'leg_near', 'cape', 'arm_far', 'body', 'head', 'arm_near'],
    piv: { body: [0.5991, 0.5791], head: [0.7061, 0.5234], arm_near: [0.5902, 0.4343], arm_far: [0.5568, 0.4254], leg_near: [0.4677, 0.7194], leg_far: [0.6192, 0.7061], cape: [0.412, 0.686], head_attack: [0.7061, 0.5234] } },
  // Species rigs F3 (December batch 06, RS171–RS180): uncropped 512px canvases, as F1. The
  // terrapin's and the pit viper's tails came as empty (hidden) layers, so they are left out.
  scarecrow: { plan: 'biped', kind: 'species', fit: 1.083, ground: 0.9344,
    order: ['cape', 'leg_far', 'leg_near', 'arm_far', 'body', 'head', 'arm_near'],
    piv: { body: [0.5045, 0.6758], head: [0.5112, 0.5392], arm_near: [0.5851, 0.6086], arm_far: [0.4104, 0.6176], leg_near: [0.4418, 0.7632], leg_far: [0.5806, 0.7609], cape: [0.5022, 0.6422], head_attack: [0.5112, 0.5392] } },
  malayan_tapir: { plan: 'quad', kind: 'species', fit: 1.150, ground: 0.9335,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'body', 'front_near', 'head'],
    piv: { body: [0.4232, 0.6469], head: [0.5789, 0.7116], front_near: [0.5081, 0.7521], front_far: [0.6416, 0.7662], back_near: [0.2149, 0.7298], back_far: [0.3544, 0.7925], tail: [0.1441, 0.6368], head_open: [0.5789, 0.7116] } },
  // The firefly's wings stand out on either side of it, so the far one turns the
  // opposite way to beat with the near one; both droop to their down pictures together.
  kunang_kunang: { plan: 'flier', kind: 'species', fit: 1.031, ground: 0.9351, amp: { wing_far: -1 },
    order: ['wing_far', 'wing_near', 'body'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.5122, 0.6582], wing_near: [0.4235, 0.6072], wing_far: [0.7407, 0.6737], wing_near_down: [0.4235, 0.6072], wing_far_down: [0.7407, 0.6737] } },
  lumpur_slime: { plan: 'float', kind: 'species', fit: 1.018, ground: 0.9353,
    order: ['body', 'face'],
    piv: { body: [0.5011, 0.7315], face: [0.5482, 0.6552], face_attack: [0.5482, 0.6552] } },
  mangrove_terrapin: { plan: 'quad', kind: 'species', fit: 1.051, ground: 0.9348,
    order: ['back_far', 'front_far', 'body', 'back_near', 'front_near', 'head'],
    piv: { body: [0.4288, 0.5801], head: [0.6136, 0.7755], front_near: [0.4543, 0.7861], front_far: [0.7262, 0.7861], back_near: [0.2228, 0.784], back_far: [0.3503, 0.8286], head_open: [0.6136, 0.7755] } },
  dugong: { plan: 'swim', kind: 'species', fit: 1.066, ground: 0.9346,
    order: ['tail', 'arm_far', 'body', 'head', 'arm_near'],
    piv: { body: [0.5164, 0.6765], head: [0.5735, 0.6656], tail: [0.2423, 0.6042], arm_near: [0.5055, 0.7116], arm_far: [0.7489, 0.7686], head_attack: [0.5735, 0.6656] } },
  javan_myna: { plan: 'biped', kind: 'species', fit: 1.048, ground: 0.9311,
    order: ['cape', 'leg_far', 'leg_near', 'arm_far', 'body', 'head', 'arm_near'],
    piv: { body: [0.5941, 0.6606], head: [0.617, 0.5688], arm_near: [0.4771, 0.5321], arm_far: [0.7822, 0.5987], leg_near: [0.4312, 0.8121], leg_far: [0.6652, 0.8121], cape: [0.3394, 0.7363], head_attack: [0.617, 0.5688] } },
  weaver_ant: { plan: 'crawl', kind: 'species', fit: 1.103, ground: 0.9341,
    order: ['legs_far', 'legs_near', 'body', 'claw'],
    piv: { body: [0.4129, 0.673], claw: [0.6452, 0.673], legs_near: [0.3942, 0.7104], legs_far: [0.4896, 0.7104], claw_open: [0.6452, 0.673] } },
  shore_pit_viper: { plan: 'slither', kind: 'species', fit: 0.988, ground: 0.9357,
    order: ['body', 'head'],
    piv: { body: [0.4922, 0.7036], head: [0.5524, 0.6812], head_attack: [0.5524, 0.6812] } },
  moon_jellyfish: { plan: 'float', kind: 'species', fit: 0.939, ground: 0.9366,
    order: ['lower', 'body', 'face'],
    piv: { body: [0.5, 0.4953], face: [0.5231, 0.4976], lower: [0.4977, 0.5922], face_attack: [0.5231, 0.4976] } },
  // Species rigs F4 (December batch 07, RS181–RS190): uncropped 512px canvases, as F1.
  merlion_whelp: { plan: 'swim', kind: 'species', fit: 1.176, ground: 0.9332,
    order: ['tail', 'arm_far', 'body', 'arm_near', 'head'],
    piv: { body: [0.446, 0.8355], head: [0.5563, 0.7674], tail: [0.3006, 0.8378], arm_near: [0.5047, 0.7862], arm_far: [0.5985, 0.7815], head_attack: [0.5563, 0.7674] } },
  estuarine_stingray: { plan: 'float', kind: 'species', fit: 1.144, ground: 0.9336,
    order: ['lower', 'arm_far', 'arm_near', 'body', 'face'],
    piv: { body: [0.5458, 0.6387], face: [0.6111, 0.5878], arm_near: [0.34, 0.651], arm_far: [0.7496, 0.598], lower: [0.2789, 0.5858], face_attack: [0.6111, 0.5878] } },
  // The butterfly's and the colugo's wings spread to either side of the body, so (as
  // on the kunang-kunang) the far one turns the other way and both fold down together.
  // Their wings are most of the picture, and the down pictures already droop, so they
  // swing through a smaller angle (the glider's least) rather than tumble the creature.
  common_birdwing: { plan: 'flier', kind: 'species', fit: 1.024, ground: 0.9352, amp: { wing_near: 0.5, wing_far: -0.5 },
    order: ['wing_far', 'wing_near', 'body'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.5843, 0.6062], wing_near: [0.5421, 0.6038], wing_far: [0.5843, 0.653], wing_near_down: [0.5421, 0.6038], wing_far_down: [0.5843, 0.653] } },
  colugo: { plan: 'flier', kind: 'species', fit: 1.046, ground: 0.9349, amp: { wing_near: 0.4, wing_far: -0.4 },
    order: ['wing_far', 'wing_near', 'body'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.5255, 0.636], wing_near: [0.4834, 0.6182], wing_far: [0.6187, 0.6471], wing_near_down: [0.4834, 0.6182], wing_far_down: [0.6187, 0.6471] } },
  plantain_squirrel: { plan: 'quad', kind: 'species', fit: 0.999, ground: 0.9356,
    order: ['tail', 'back_far', 'body', 'back_near', 'head', 'front_far', 'front_near'],
    piv: { body: [0.5393, 0.7691], head: [0.5563, 0.6693], front_near: [0.4904, 0.7245], front_far: [0.7283, 0.7649], back_near: [0.4097, 0.699], back_far: [0.671, 0.8116], tail: [0.3396, 0.8052], head_open: [0.5563, 0.6693] } },
  oriental_whip_snake: { plan: 'slither', kind: 'species', fit: 1.229, ground: 0.9326,
    order: ['tail', 'body', 'head'],
    piv: { body: [0.575, 0.5776], head: [0.3722, 0.4149], tail: [0.6236, 0.827], head_attack: [0.3722, 0.4149] } },
  fiddler_crab: { plan: 'crawl', kind: 'species', fit: 1.170, ground: 0.9333,
    order: ['legs_far', 'legs_near', 'claw', 'body', 'claw_far'],
    piv: { body: [0.3902, 0.6903], claw: [0.6016, 0.6679], claw_far: [0.3821, 0.7695], legs_near: [0.5528, 0.7451], legs_far: [0.3049, 0.739], claw_open: [0.6016, 0.6679] } },
  red_junglefowl: { plan: 'biped', kind: 'species', fit: 1.011, ground: 0.9354,
    order: ['cape', 'leg_far', 'leg_near', 'arm_far', 'body', 'arm_near', 'head'],
    piv: { body: [0.6288, 0.6534], head: [0.6937, 0.5347], arm_near: [0.6467, 0.5638], arm_far: [0.8057, 0.5885], leg_near: [0.4608, 0.7676], leg_far: [0.6713, 0.7699], cape: [0.4698, 0.5795], head_attack: [0.6937, 0.5347] } },
  toman_snakehead: { plan: 'swim', kind: 'species', fit: 1.105, ground: 0.9341,
    order: ['arm_far', 'tail', 'body', 'head', 'arm_near'],
    piv: { body: [0.4989, 0.7084], head: [0.5941, 0.7041], tail: [0.2324, 0.7549], arm_near: [0.5074, 0.7782], arm_far: [0.6597, 0.8015], head_attack: [0.5941, 0.7041] } },
  tiger_cub: { plan: 'quad', kind: 'species', fit: 1.005, ground: 0.9863,
    order: ['tail', 'back_far', 'front_far', 'body', 'back_near', 'front_near', 'head'],
    piv: { body: [0.5078, 0.6602], head: [0.6523, 0.5273], front_near: [0.5781, 0.6523], front_far: [0.7109, 0.6777], back_near: [0.2637, 0.666], back_far: [0.4023, 0.6719], tail: [0.2578, 0.5977], head_open: [0.6523, 0.5273] } },
  // Species rigs F5 (December batch 08, RS191–RS200): uncropped 512px canvases, as F1.
  paradise_tree_snake: { plan: 'slither', kind: 'species', fit: 1.171, ground: 0.9333,
    order: ['tail', 'body', 'head'],
    piv: { body: [0.5631, 0.7192], head: [0.6148, 0.6551], tail: [0.4286, 0.7771], head_attack: [0.6148, 0.6551] } },
  changeable_lizard: { plan: 'quad', kind: 'species', fit: 1.129, ground: 0.9338,
    order: ['tail', 'back_far', 'front_far', 'body', 'back_near', 'front_near', 'head'],
    piv: { body: [0.511, 0.7433], head: [0.5993, 0.6711], front_near: [0.5733, 0.7232], front_far: [0.6836, 0.7473], back_near: [0.3425, 0.7734], back_far: [0.4649, 0.8196], tail: [0.3244, 0.7574], head_open: [0.5993, 0.6711] } },
  sentosa_peafowl: { plan: 'biped', kind: 'species', fit: 0.989, ground: 0.9357,
    order: ['cape', 'leg_far', 'leg_near', 'arm_far', 'body', 'head', 'arm_near'],
    piv: { body: [0.6677, 0.6643], head: [0.7088, 0.7168], arm_near: [0.6632, 0.6118], arm_far: [0.7499, 0.6232], leg_near: [0.508, 0.7898], leg_far: [0.6746, 0.7898], cape: [0.5308, 0.6757], head_attack: [0.7088, 0.7168] } },
  forest_scorpion: { plan: 'crawl', kind: 'species', fit: 1.143, ground: 0.9336,
    order: ['tail', 'legs_far', 'claw_far', 'legs_near', 'body', 'claw'],
    piv: { body: [0.5098, 0.6348], claw: [0.4121, 0.7461], claw_far: [0.6641, 0.6562], legs_near: [0.2988, 0.7246], legs_far: [0.6172, 0.6875], tail: [0.2949, 0.6562], claw_open: [0.4121, 0.7461] } },
  strangler_fig: { plan: 'float', kind: 'species', fit: 0.961, ground: 0.9362,
    order: ['lower', 'body', 'arm_far', 'arm_near', 'face'],
    piv: { body: [0.584, 0.6016], face: [0.5488, 0.5859], arm_near: [0.4902, 0.4336], arm_far: [0.6074, 0.4824], lower: [0.502, 0.6797], face_attack: [0.5488, 0.5859] } },
  rock_pigeon: { plan: 'biped', kind: 'species', fit: 1.055, ground: 0.9347,
    order: ['cape', 'arm_far', 'leg_far', 'leg_near', 'head', 'body', 'arm_near'],
    piv: { body: [0.5565, 0.6008], head: [0.5366, 0.4479], arm_near: [0.4147, 0.51], arm_far: [0.6695, 0.5565], leg_near: [0.4125, 0.7825], leg_far: [0.5787, 0.767], cape: [0.3305, 0.7072], head_attack: [0.5366, 0.4479] } },
  hantu_air: { plan: 'float', kind: 'species', fit: 1.133, ground: 0.9337,
    order: ['lower', 'arm_far', 'body', 'arm_near', 'face'],
    piv: { body: [0.5879, 0.5391], face: [0.6406, 0.4434], arm_near: [0.5273, 0.5938], arm_far: [0.6973, 0.5879], lower: [0.5723, 0.5879], face_attack: [0.6406, 0.4434] } },
  archerfish: { plan: 'swim', kind: 'species', fit: 1.204, ground: 0.9329,
    order: ['arm_far', 'tail', 'body', 'head', 'arm_near'],
    piv: { body: [0.4665, 0.6814], head: [0.5729, 0.64], tail: [0.2358, 0.6774], arm_near: [0.4783, 0.7385], arm_far: [0.4763, 0.4645], head_attack: [0.5729, 0.64] } },
  sandcastle_golem: { plan: 'biped', kind: 'species', fit: 1.093, ground: 0.9342,
    order: ['arm_far', 'leg_far', 'leg_near', 'body', 'arm_near', 'head'],
    piv: { body: [0.5208, 0.6764], head: [0.5011, 0.5645], arm_near: [0.4111, 0.5513], arm_far: [0.6766, 0.5689], leg_near: [0.3936, 0.7598], leg_far: [0.6108, 0.7598], head_attack: [0.5011, 0.5645] } },
  laksa_slime: { plan: 'float', kind: 'species', fit: 1.032, ground: 0.9351,
    order: ['body', 'face'],
    piv: { body: [0.6035, 0.6348], face: [0.5566, 0.5918], face_attack: [0.5566, 0.5918] } },
  // Species rigs F6 (December batch 09, RS201–RS210): uncropped 512px canvases, as F1. The
  // seahorse's far fin and the porcupine's tail came as empty (hidden) layers, so they are left out.
  mud_lobster: { plan: 'crawl', kind: 'species', fit: 1.141, ground: 0.9336,
    order: ['tail', 'legs_far', 'claw_far', 'legs_near', 'body', 'claw'],
    piv: { body: [0.4902, 0.6152], claw: [0.3906, 0.7266], claw_far: [0.6016, 0.6992], legs_near: [0.291, 0.7031], legs_far: [0.3965, 0.7129], tail: [0.2598, 0.6445], claw_open: [0.3906, 0.7266] } },
  kopitiam_cockroach: { plan: 'biped', kind: 'species', fit: 1.130, ground: 0.9337,
    order: ['cape', 'arm_far', 'leg_far', 'body', 'leg_near', 'head', 'arm_near'],
    piv: { body: [0.5657, 0.6766], head: [0.5808, 0.5323], arm_near: [0.5334, 0.6012], arm_far: [0.7013, 0.5883], leg_near: [0.4688, 0.7799], leg_far: [0.626, 0.7799], cape: [0.4731, 0.5388], head_attack: [0.5808, 0.5323] } },
  hermit_crab: { plan: 'crawl', kind: 'species', fit: 1.084, ground: 0.9343,
    order: ['legs_far', 'claw_far', 'body', 'legs_near', 'claw'],
    piv: { body: [0.5391, 0.6699], claw: [0.6895, 0.6934], claw_far: [0.6113, 0.7383], legs_near: [0.418, 0.709], legs_far: [0.4082, 0.7656], claw_open: [0.6895, 0.6934] } },
  milky_stork: { plan: 'biped', kind: 'species', fit: 1.145, ground: 0.9336,
    order: ['cape', 'arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.4899, 0.5549], head: [0.5459, 0.5392], arm_near: [0.4586, 0.4518], arm_far: [0.5862, 0.5011], leg_near: [0.4026, 0.6265], leg_far: [0.5034, 0.6243], cape: [0.425, 0.5459], head_attack: [0.5459, 0.5392] } },
  tunnel_centipede: { plan: 'slither', kind: 'species', fit: 1.272, ground: 0.9322,
    order: ['tail', 'body', 'head'],
    piv: { body: [0.4902, 0.7168], head: [0.5918, 0.6582], tail: [0.3086, 0.6113], head_attack: [0.5918, 0.6582] } },
  spotted_seahorse: { plan: 'swim', kind: 'species', fit: 1.185, ground: 0.9331,
    order: ['tail', 'arm_near', 'head', 'body'],
    piv: { body: [0.4414, 0.6074], head: [0.4316, 0.4688], tail: [0.3242, 0.7559], arm_near: [0.3516, 0.5625], head_attack: [0.4316, 0.4688] } },
  dairy_goat: { plan: 'quad', kind: 'species', fit: 1.064, ground: 0.9346,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { body: [0.3805, 0.6943], head: [0.4867, 0.5859], front_near: [0.4292, 0.7651], front_far: [0.5066, 0.7783], back_near: [0.2213, 0.7651], back_far: [0.3142, 0.7894], tail: [0.2102, 0.6124], head_open: [0.4867, 0.5859] } },
  malayan_porcupine: { plan: 'quad', kind: 'species', fit: 1.047, ground: 0.9349,
    order: ['back_far', 'front_far', 'body', 'back_near', 'front_near', 'head'],
    piv: { body: [0.5093, 0.6976], head: [0.5731, 0.7388], front_near: [0.5546, 0.7367], front_far: [0.7192, 0.7799], back_near: [0.3466, 0.747], back_far: [0.4352, 0.8005], head_open: [0.5731, 0.7388] } },
  bullfrog: { plan: 'quad', kind: 'species', fit: 0.999, ground: 0.9356,
    order: ['back_far', 'front_far', 'body', 'back_near', 'front_near', 'head'],
    piv: { body: [0.5042, 0.6509], head: [0.4746, 0.5068], front_near: [0.4407, 0.7314], front_far: [0.7966, 0.7928], back_near: [0.25, 0.7081], back_far: [0.4068, 0.8119], head_open: [0.4746, 0.5068] } },
  white_bellied_sea_eagle: { plan: 'biped', kind: 'species', fit: 1.056, ground: 0.9347,
    order: ['cape', 'arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.5929, 0.5918], head: [0.6044, 0.4862], arm_near: [0.5034, 0.438], arm_far: [0.6595, 0.5092], leg_near: [0.4851, 0.6537], leg_far: [0.5929, 0.6698], cape: [0.3933, 0.6492], head_attack: [0.6044, 0.4862] } },
  // Species rigs F7 (December batch 10, RS211–RS220): uncropped 512px canvases, as F1. The
  // cassowary's near wing came as an empty (hidden) layer, so it is left out. The pitcher
  // plant uses the carnivorous plant's plan: its pitcher (the "head") turns about the stem.
  slag_slime: { plan: 'float', kind: 'species', fit: 1.067, ground: 0.9346,
    order: ['body', 'face'],
    piv: { body: [0.5586, 0.6445], face: [0.6465, 0.6484], face_attack: [0.6465, 0.6484] } },
  paddy_locust: { plan: 'biped', kind: 'species', fit: 1.130, ground: 0.9338,
    order: ['cape', 'leg_far', 'arm_far', 'body', 'leg_near', 'head', 'arm_near'],
    piv: { body: [0.4634, 0.7132], head: [0.5861, 0.6227], arm_near: [0.5581, 0.6206], arm_far: [0.4742, 0.7972], leg_near: [0.3945, 0.7627], leg_far: [0.3794, 0.7821], cape: [0.4677, 0.5926], head_attack: [0.5861, 0.6227] } },
  runaway_cassowary: { plan: 'biped', kind: 'species', fit: 1.123, ground: 0.9338,
    order: ['cape', 'leg_far', 'leg_near', 'body', 'head'],
    piv: { body: [0.4791, 0.5835], head: [0.6286, 0.5462], leg_near: [0.3384, 0.7308], leg_far: [0.589, 0.7286], cape: [0.3868, 0.5638], head_attack: [0.6286, 0.5462] } },
  pelesit: { plan: 'quad', kind: 'species', fit: 1.019, ground: 0.9352,
    order: ['back_far', 'front_far', 'body', 'back_near', 'front_near', 'head'],
    piv: { body: [0.4666, 0.6219], head: [0.649, 0.7086], front_near: [0.5756, 0.7664], front_far: [0.6602, 0.7486], back_near: [0.4044, 0.7553], back_far: [0.411, 0.7553], head_open: [0.649, 0.7086] } },
  temasek_guardian: { plan: 'biped', kind: 'species', fit: 1.085, ground: 0.9343,
    order: ['leg_far', 'leg_near', 'arm_near', 'body', 'arm_far', 'head'],
    piv: { body: [0.5332, 0.6289], head: [0.5039, 0.4688], arm_near: [0.6211, 0.5586], arm_far: [0.3477, 0.5039], leg_near: [0.4004, 0.7539], leg_far: [0.6211, 0.752], head_attack: [0.5039, 0.4688] } },
  pitcher_plant: { plan: 'plant', kind: 'species', fit: 1.141, ground: 0.9336,
    order: ['arm_far', 'arm_near', 'head', 'body'],
    piv: { body: [0.4956, 0.8676], head: [0.4956, 0.8545], arm_near: [0.2927, 0.7955], arm_far: [0.7378, 0.7934], head_attack: [0.4956, 0.8545] } },
  bronze_warrior: { plan: 'biped', kind: 'species', fit: 1.150, ground: 0.9335,
    order: ['cape', 'leg_far', 'leg_near', 'body', 'arm_near', 'arm_far', 'head'],
    piv: { body: [0.5273, 0.5918], head: [0.6113, 0.4902], arm_near: [0.6055, 0.5215], arm_far: [0.4277, 0.4785], leg_near: [0.4043, 0.7598], leg_far: [0.6055, 0.7402], cape: [0.4102, 0.625], head_attack: [0.6113, 0.4902] } },
  asian_koel: { plan: 'biped', kind: 'species', fit: 1.076, ground: 0.9344,
    order: ['cape', 'arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.6192, 0.6325], head: [0.6749, 0.4744], arm_near: [0.5479, 0.5301], arm_far: [0.7217, 0.5657], leg_near: [0.5189, 0.7662], leg_far: [0.6905, 0.7662], cape: [0.4231, 0.6994], head_attack: [0.6749, 0.4744] } },
  orchid_mantis: { plan: 'biped', kind: 'species', fit: 1.154, ground: 0.9335,
    order: ['leg_far', 'arm_far', 'leg_near', 'cape', 'body', 'arm_near', 'head'],
    piv: { body: [0.5625, 0.6152], head: [0.6094, 0.4941], arm_near: [0.5938, 0.6016], arm_far: [0.5742, 0.6465], leg_near: [0.4922, 0.7109], leg_far: [0.543, 0.6836], cape: [0.5059, 0.6348], head_attack: [0.6094, 0.4941] } },
  slow_loris: { plan: 'quad', kind: 'species', fit: 0.979, ground: 0.9359,
    order: ['back_far', 'back_near', 'body', 'front_far', 'front_near', 'head'],
    piv: { body: [0.4358, 0.6611], head: [0.5199, 0.6301], front_near: [0.4491, 0.6722], front_far: [0.6548, 0.6943], back_near: [0.3031, 0.7518], back_far: [0.458, 0.7629], head_open: [0.5199, 0.6301] } },
  // Species rigs F8 (December batch 11, RS221–RS230): uncropped 512px canvases, as F1.
  bajang: { plan: 'quad', kind: 'species', fit: 1.118, ground: 0.9339,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'body', 'front_near', 'head'],
    piv: { body: [0.4338, 0.706], head: [0.6049, 0.6774], front_near: [0.554, 0.7304], front_far: [0.6055, 0.7617], back_near: [0.281, 0.7651], back_far: [0.338, 0.8058], tail: [0.2422, 0.7324], head_open: [0.6049, 0.6774] } },
  ghost_crab: { plan: 'crawl', kind: 'species', fit: 1.195, ground: 0.9330,
    order: ['legs_far', 'legs_near', 'body', 'claw_far', 'claw'],
    piv: { body: [0.4766, 0.6797], claw: [0.6562, 0.6445], claw_far: [0.2461, 0.6777], legs_near: [0.3555, 0.7266], legs_far: [0.625, 0.7383], claw_open: [0.6562, 0.6445] } },
  wild_arowana: { plan: 'swim', kind: 'species', fit: 1.091, ground: 0.9362,
    order: ['arm_far', 'tail', 'body', 'head', 'arm_near'],
    piv: { body: [0.4961, 0.6992], head: [0.7051, 0.7051], tail: [0.2559, 0.6953], arm_near: [0.6875, 0.7832], arm_far: [0.3965, 0.625], head_attack: [0.7051, 0.7051] } },
  ancient_naga: { plan: 'slither', kind: 'species', fit: 1.132, ground: 0.9337,
    order: ['tail', 'body', 'head'],
    piv: { body: [0.6006, 0.8004], head: [0.6321, 0.7019], tail: [0.3477, 0.834], head_attack: [0.6321, 0.7019] } },
  ruin_wraith: { plan: 'float', kind: 'species', fit: 1.172, ground: 0.9333,
    order: ['lower', 'arm_far', 'body', 'arm_near', 'face'],
    piv: { body: [0.6328, 0.5508], face: [0.6738, 0.4062], arm_near: [0.5605, 0.5703], arm_far: [0.6992, 0.5859], lower: [0.6758, 0.5977], face_attack: [0.6738, 0.4062] } },
  hyacinth_tangle: { plan: 'float', kind: 'species', fit: 1.077, ground: 0.9344,
    order: ['lower', 'body', 'face', 'arm_far', 'arm_near'],
    piv: { body: [0.5371, 0.5859], face: [0.5488, 0.5469], arm_near: [0.3027, 0.6309], arm_far: [0.5527, 0.6621], lower: [0.5352, 0.7129], face_attack: [0.5488, 0.5469] } },
  blackwater_ghoul: { plan: 'biped', kind: 'species', fit: 0.956, ground: 0.9363,
    order: ['cape', 'arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.3496, 0.6543], head: [0.4824, 0.4902], arm_near: [0.4707, 0.4629], arm_far: [0.4785, 0.541], leg_near: [0.248, 0.7539], leg_far: [0.4727, 0.7715], cape: [0.3008, 0.5938], head_attack: [0.4824, 0.4902] } },
  polong: { plan: 'biped', kind: 'species', fit: 1.104, ground: 0.9341,
    order: ['cape', 'leg_far', 'leg_near', 'body', 'head', 'arm_far', 'arm_near'],
    piv: { body: [0.5098, 0.7441], head: [0.5117, 0.6133], arm_near: [0.4434, 0.6465], arm_far: [0.6133, 0.6543], leg_near: [0.4258, 0.832], leg_far: [0.584, 0.8262], cape: [0.375, 0.793], head_attack: [0.5117, 0.6133] } },
  hantu_laut: { plan: 'float', kind: 'species', fit: 1.024, ground: 0.9352,
    order: ['arm_far', 'body', 'arm_near', 'lower', 'face'],
    piv: { body: [0.5488, 0.5977], face: [0.6465, 0.4258], arm_near: [0.5469, 0.6367], arm_far: [0.6758, 0.5918], lower: [0.4785, 0.8418], face_attack: [0.6465, 0.4258] } },
  // Both its wings rise behind its back on the same side, so (like the insects') they beat
  // the same way and fold down together; it hovers at a sunbird's quick beat.
  crimson_sunbird: { plan: 'flier', kind: 'species', fit: 1.165, ground: 0.9333,
    order: ['wing_far', 'feet', 'body', 'wing_near'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.5581, 0.5518], wing_near: [0.4656, 0.5454], wing_far: [0.4957, 0.498], feet: [0.4139, 0.6788], wing_near_down: [0.4656, 0.5454], wing_far_down: [0.4957, 0.498] } },
  // Species rigs F9 (December batch 12, RS231–RS240): uncropped 512px canvases, as F1.
  supertree_vine: { plan: 'float', kind: 'species', fit: 1.023, ground: 0.9352,
    order: ['arm_far', 'body', 'face', 'arm_near', 'lower'],
    piv: { body: [0.541, 0.6562], face: [0.5352, 0.5078], arm_near: [0.457, 0.668], arm_far: [0.6445, 0.7051], lower: [0.5254, 0.7578], face_attack: [0.5352, 0.5078] } },
  // A legless ghost: its cloak (the "cape") trails and its arms swing; there is nothing to step with.
  hantu_kum_kum: { plan: 'biped', kind: 'species', fit: 0.958, ground: 0.9362,
    order: ['cape', 'arm_near', 'body', 'head', 'arm_far'],
    piv: { body: [0.543, 0.6758], head: [0.5742, 0.5156], arm_near: [0.6191, 0.5703], arm_far: [0.4883, 0.5527], cape: [0.4941, 0.5117], head_attack: [0.5742, 0.5156] } },
  langsuir: { plan: 'float', kind: 'species', fit: 1.166, ground: 0.9333,
    order: ['arm_far', 'body', 'lower', 'arm_near', 'face'],
    piv: { body: [0.5898, 0.5566], face: [0.623, 0.3281], arm_near: [0.5371, 0.4668], arm_far: [0.666, 0.543], lower: [0.5645, 0.6133], face_attack: [0.623, 0.3281] } },
  // The moth's and the bat's wings spread to either side of the body, so (as on the
  // kunang-kunang) the far one turns the other way and both fold down together. The
  // moth's broad wings are most of its picture, so they beat through a smaller angle.
  atlas_moth: { plan: 'flier', kind: 'species', fit: 1.190, ground: 0.9194, amp: { wing_near: 0.5, wing_far: -0.5 },
    order: ['wing_far', 'wing_near', 'feet', 'body'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.5619, 0.6837], wing_near: [0.4805, 0.6406], wing_far: [0.6562, 0.6406], feet: [0.5496, 0.8181], wing_near_down: [0.4805, 0.6406], wing_far_down: [0.6562, 0.6406] } },
  mambang_kuning: { plan: 'biped', kind: 'species', fit: 1.090, ground: 0.9343,
    order: ['cape', 'leg_far', 'leg_near', 'arm_near', 'body', 'arm_far', 'head'],
    piv: { body: [0.4961, 0.7383], head: [0.5195, 0.6367], arm_near: [0.668, 0.709], arm_far: [0.3633, 0.6621], leg_near: [0.4062, 0.8516], leg_far: [0.6035, 0.8457], cape: [0.6406, 0.6816], head_attack: [0.5195, 0.6367] } },
  black_panther: { plan: 'quad', kind: 'species', fit: 1.017, ground: 0.9353,
    order: ['tail', 'back_far', 'front_far', 'body', 'back_near', 'front_near', 'head'],
    piv: { body: [0.5059, 0.6836], head: [0.6484, 0.5859], front_near: [0.5332, 0.6934], front_far: [0.7109, 0.7012], back_near: [0.3145, 0.6738], back_far: [0.3926, 0.7578], tail: [0.25, 0.6953], head_open: [0.6484, 0.5859] } },
  spitting_cobra: { plan: 'slither', kind: 'species', fit: 1.073, ground: 0.9345,
    order: ['tail', 'body', 'head'],
    piv: { body: [0.5519, 0.8273], head: [0.5412, 0.823], tail: [0.3021, 0.8251], head_attack: [0.5412, 0.823] } },
  mud_golem: { plan: 'biped', kind: 'species', fit: 0.948, ground: 0.9364,
    order: ['arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.5254, 0.5723], head: [0.5742, 0.3926], arm_near: [0.4043, 0.4199], arm_far: [0.6836, 0.457], leg_near: [0.377, 0.6895], leg_far: [0.623, 0.6953], head_attack: [0.5742, 0.3926] } },
  jinn: { plan: 'float', kind: 'species', fit: 1.159, ground: 0.9334,
    order: ['lower', 'arm_far', 'body', 'arm_near', 'face'],
    piv: { body: [0.627, 0.627], face: [0.6406, 0.418], arm_near: [0.498, 0.5664], arm_far: [0.6934, 0.5977], lower: [0.623, 0.7559], face_attack: [0.6406, 0.418] } },
  bunker_bat: { plan: 'flier', kind: 'species', fit: 1.155, ground: 0.9335, amp: { wing_near: 0.8, wing_far: -0.8 },
    order: ['wing_far', 'wing_near', 'feet', 'body'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.5601, 0.7197], wing_near: [0.466, 0.6717], wing_far: [0.6719, 0.6934], feet: [0.458, 0.8338], wing_near_down: [0.466, 0.6717], wing_far_down: [0.6719, 0.6934] } },
  // Species rigs F10 (December batch 13, RS241–RS250): uncropped 512px canvases, as F1.
  // The drake's wings both rise behind its back (as the forest drake's do), so they beat
  // the same way and fold down along its back together; the wings are long, so they swing
  // through a small angle (a full beat dragged the near tip below its feet).
  storm_drake: { plan: 'flier', kind: 'species', fit: 1.162, ground: 0.9119, amp: { wing_near: 0.35, wing_far: 0.35 },
    order: ['wing_far', 'wing_near', 'body'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.6545, 0.7372], wing_near: [0.6348, 0.6777], wing_far: [0.6523, 0.6543], wing_near_down: [0.6348, 0.6777], wing_far_down: [0.6523, 0.6543] } },
  coney_island_cow: { plan: 'quad', kind: 'species', fit: 1.081, ground: 0.9344,
    order: ['tail', 'back_far', 'front_far', 'body', 'back_near', 'front_near', 'head'],
    piv: { body: [0.498, 0.6582], head: [0.6035, 0.5859], front_near: [0.5059, 0.7305], front_far: [0.6504, 0.7285], back_near: [0.2695, 0.6992], back_far: [0.3535, 0.7344], tail: [0.2109, 0.6758], head_open: [0.6035, 0.5859] } },
  celestial_qilin: { plan: 'quad', kind: 'species', fit: 1.167, ground: 0.9333,
    order: ['tail', 'back_far', 'front_far', 'body', 'back_near', 'front_near', 'head'],
    piv: { body: [0.5742, 0.6582], head: [0.7031, 0.6621], front_near: [0.6367, 0.6504], front_far: [0.7266, 0.7012], back_near: [0.3613, 0.6914], back_far: [0.4824, 0.709], tail: [0.3945, 0.6035], head_open: [0.7031, 0.6621] } },
  jembalang: { plan: 'biped', kind: 'species', fit: 0.943, ground: 0.9365,
    order: ['leg_far', 'leg_near', 'body', 'head', 'arm_far', 'arm_near'],
    piv: { body: [0.4531, 0.6777], head: [0.5605, 0.5605], arm_near: [0.6465, 0.6875], arm_far: [0.252, 0.666], leg_near: [0.6191, 0.7363], leg_far: [0.2246, 0.7754], head_attack: [0.5605, 0.5605] } },
  banded_krait: { plan: 'slither', kind: 'species', fit: 1.068, ground: 0.9345,
    order: ['tail', 'body', 'head'],
    piv: { body: [0.4321, 0.8], head: [0.5724, 0.8], tail: [0.2421, 0.6937], head_attack: [0.5724, 0.8] } },
  spotted_wood_owl: { plan: 'biped', kind: 'species', fit: 0.963, ground: 0.9362,
    order: ['cape', 'arm_far', 'leg_far', 'leg_near', 'body', 'head', 'arm_near'],
    piv: { body: [0.5918, 0.6406], head: [0.5898, 0.502], arm_near: [0.4316, 0.5352], arm_far: [0.8066, 0.5645], leg_near: [0.4531, 0.8027], leg_far: [0.6719, 0.791], cape: [0.4336, 0.7734], head_attack: [0.5898, 0.502] } },
  casuarina_dryad: { plan: 'float', kind: 'species', fit: 1.112, ground: 0.9340,
    order: ['arm_near', 'arm_far', 'lower', 'body', 'face'],
    piv: { body: [0.6348, 0.6289], face: [0.6445, 0.4219], arm_near: [0.5879, 0.584], arm_far: [0.6934, 0.5938], lower: [0.6426, 0.6914], face_attack: [0.6445, 0.4219] } },
  coconut_crab: { plan: 'crawl', kind: 'species', fit: 1.134, ground: 0.9337,
    order: ['legs_far', 'legs_near', 'body', 'claw_far', 'claw'],
    piv: { body: [0.5039, 0.6387], claw: [0.4434, 0.6582], claw_far: [0.7246, 0.5742], legs_near: [0.2969, 0.6914], legs_far: [0.6719, 0.7266], claw_open: [0.4434, 0.6582] } },
  // The ordinary oarfish family (oarfish, elder, ancient). The Abyssal Oarfish boss has its
  // own picture and no family, so it is not drawn with these parts and keeps its still.
  oarfish: { plan: 'swim', kind: 'species', fit: 1.150, ground: 0.9335,
    order: ['body', 'tail', 'arm_near', 'head'],
    piv: { body: [0.4258, 0.6855], head: [0.7051, 0.3594], tail: [0.5957, 0.7266], arm_near: [0.7129, 0.4121], head_attack: [0.7051, 0.3594] } },
  // The fledgling's wings spread either side of it: a mirrored pair, as on the bunker bat.
  garuda_fledgling: { plan: 'flier', kind: 'species', fit: 1.094, ground: 0.8737, amp: { wing_near: 0.7, wing_far: -0.7 },
    order: ['wing_far', 'wing_near', 'body'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.6009, 0.623], wing_near: [0.5621, 0.5434], wing_far: [0.7235, 0.5477], wing_near_down: [0.5621, 0.5434], wing_far_down: [0.7235, 0.5477] } },
  // Species rigs F12 (December batch 15, RS261–RS270): uncropped 512px canvases, as F1.
  rebar_golem: { plan: 'biped', kind: 'species', fit: 1.000, ground: 0.9355,
    order: ['leg_far', 'leg_near', 'arm_far', 'body', 'head', 'arm_near'],
    piv: { body: [0.5234, 0.5684], head: [0.5586, 0.459], arm_near: [0.3477, 0.457], arm_far: [0.7129, 0.4648], leg_near: [0.418, 0.6934], leg_far: [0.5879, 0.7031], head_attack: [0.5586, 0.459] } },
  excavator_crab: { plan: 'crawl', kind: 'species', fit: 1.213, ground: 0.9328,
    order: ['legs_far', 'legs_near', 'claw', 'body', 'claw_far'],
    piv: { body: [0.416, 0.6133], claw: [0.502, 0.543], claw_far: [0.2812, 0.7305], legs_near: [0.5762, 0.7441], legs_far: [0.2324, 0.748], claw_open: [0.502, 0.543] } },
  minyak_shade: { plan: 'float', kind: 'species', fit: 1.071, ground: 0.9345,
    order: ['body', 'lower', 'arm_far', 'arm_near', 'face'],
    piv: { body: [0.5034, 0.5367], face: [0.609, 0.3899], arm_near: [0.4713, 0.5987], arm_far: [0.6621, 0.5938], lower: [0.5149, 0.6606], face_attack: [0.609, 0.3899] } },
  concrete_golem: { plan: 'biped', kind: 'species', fit: 0.993, ground: 0.9357,
    order: ['leg_far', 'leg_near', 'arm_far', 'arm_near', 'body', 'head'],
    piv: { body: [0.5312, 0.6055], head: [0.5234, 0.4395], arm_near: [0.2754, 0.5391], arm_far: [0.7773, 0.5801], leg_near: [0.4062, 0.7773], leg_far: [0.6191, 0.7793], head_attack: [0.5234, 0.4395] } },
  typhoon_wisp: { plan: 'float', kind: 'species', fit: 1.088, ground: 0.9343,
    order: ['lower', 'arm_far', 'body', 'arm_near', 'face'],
    piv: { body: [0.5087, 0.4741], face: [0.4957, 0.5433], arm_near: [0.666, 0.6719], arm_far: [0.7749, 0.4286], lower: [0.4978, 0.7186], face_attack: [0.4957, 0.5433] } },
  majapahit_revenant: { plan: 'biped', kind: 'species', fit: 1.028, ground: 0.9351,
    order: ['cape', 'leg_far', 'leg_near', 'arm_far', 'body', 'head', 'arm_near'],
    piv: { body: [0.5332, 0.6816], head: [0.5605, 0.5098], arm_near: [0.4512, 0.5625], arm_far: [0.625, 0.5625], leg_near: [0.4082, 0.7695], leg_far: [0.6426, 0.7695], cape: [0.5137, 0.6934], head_attack: [0.5605, 0.5098] } },
  todak: { plan: 'swim', kind: 'species', fit: 1.093, ground: 0.9342,
    order: ['tail', 'arm_far', 'body', 'head', 'arm_near'],
    piv: { body: [0.3281, 0.6367], head: [0.4199, 0.498], tail: [0.293, 0.7891], arm_near: [0.4688, 0.5215], arm_far: [0.3652, 0.3965], head_attack: [0.4199, 0.498] } },
  keris_spirit: { plan: 'float', kind: 'species', fit: 1.103, ground: 0.9341,
    order: ['lower', 'arm_far', 'body', 'face', 'arm_near'],
    piv: { body: [0.5645, 0.4364], face: [0.6236, 0.4014], arm_near: [0.4967, 0.4255], arm_far: [0.6586, 0.5042], lower: [0.4333, 0.5414], face_attack: [0.6236, 0.4014] } },
  cloud_koi: { plan: 'swim', kind: 'species', fit: 1.000, ground: 0.9355,
    order: ['arm_far', 'tail', 'body', 'arm_near', 'head'],
    piv: { body: [0.4102, 0.5215], head: [0.5957, 0.377], tail: [0.4043, 0.6992], arm_near: [0.4766, 0.5117], arm_far: [0.3809, 0.4062], head_attack: [0.5957, 0.377] } },
  jade_hare: { plan: 'biped', kind: 'species', fit: 1.082, ground: 0.9344,
    order: ['cape', 'leg_far', 'body', 'leg_near', 'head', 'arm_near', 'arm_far'],
    piv: { body: [0.5488, 0.7773], head: [0.5391, 0.6309], arm_near: [0.5176, 0.6699], arm_far: [0.7598, 0.7051], leg_near: [0.459, 0.8633], leg_far: [0.7734, 0.8633], cape: [0.3613, 0.7148], head_attack: [0.5391, 0.6309] } },
  // Species rigs F11 (December batch 14, RS251–RS260), delivered after F12: uncropped 512px canvases, as F1.
  giant_clam: { plan: 'float', kind: 'species', fit: 1.020, ground: 0.9352,
    order: ['arm_near', 'body', 'face'],
    piv: { body: [0.5195, 0.7324], face: [0.4746, 0.5078], arm_near: [0.1758, 0.6094], face_attack: [0.4746, 0.5078] } },
  hawksbill_turtle: { plan: 'quad', kind: 'species', fit: 1.178, ground: 0.9332,
    order: ['back_far', 'front_far', 'body', 'back_near', 'head', 'front_near'],
    piv: { body: [0.4121, 0.5703], head: [0.5684, 0.5879], front_near: [0.5273, 0.582], front_far: [0.625, 0.5879], back_near: [0.2441, 0.6641], back_far: [0.3965, 0.6582], head_open: [0.5684, 0.5879] } },
  duyung: { plan: 'swim', kind: 'species', fit: 0.971, ground: 0.9360,
    order: ['arm_far', 'body', 'tail', 'head', 'arm_near'],
    piv: { body: [0.6387, 0.5938], head: [0.6641, 0.4844], tail: [0.6309, 0.6289], arm_near: [0.6172, 0.5781], arm_far: [0.7402, 0.5605], head_attack: [0.6641, 0.4844] } },
  binturong: { plan: 'quad', kind: 'species', fit: 1.019, ground: 0.9353,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { body: [0.3906, 0.6875], head: [0.4727, 0.6953], front_near: [0.4727, 0.7969], front_far: [0.6016, 0.8008], back_near: [0.2461, 0.793], back_far: [0.3672, 0.8066], tail: [0.2207, 0.5996], head_open: [0.4727, 0.6953] } },
  orangutan: { plan: 'biped', kind: 'species', fit: 0.943, ground: 0.9365,
    order: ['leg_far', 'leg_near', 'arm_far', 'body', 'arm_near', 'head'],
    piv: { body: [0.5078, 0.7129], head: [0.5117, 0.6543], arm_near: [0.6699, 0.6699], arm_far: [0.3477, 0.5879], leg_near: [0.5469, 0.7832], leg_far: [0.3691, 0.8086], head_attack: [0.5117, 0.6543] } },
  great_argus: { plan: 'biped', kind: 'species', fit: 0.925, ground: 0.9368,
    order: ['cape', 'arm_far', 'leg_far', 'leg_near', 'head', 'body', 'arm_near'],
    piv: { body: [0.6465, 0.6641], head: [0.6992, 0.5586], arm_near: [0.6035, 0.6328], arm_far: [0.7109, 0.623], leg_near: [0.5605, 0.7363], leg_far: [0.6992, 0.7422], cape: [0.5898, 0.6445], head_attack: [0.6992, 0.5586] } },
  rift_wyvern: { plan: 'quad', kind: 'species', fit: 1.058, ground: 0.9347,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'body', 'head', 'front_near'],
    piv: { body: [0.5391, 0.6816], head: [0.627, 0.6484], front_near: [0.5684, 0.7168], front_far: [0.6836, 0.7266], back_near: [0.3535, 0.7539], back_far: [0.4395, 0.7852], tail: [0.334, 0.752], head_open: [0.627, 0.6484] } },
  jenglot: { plan: 'biped', kind: 'species', fit: 1.136, ground: 0.9337,
    order: ['cape', 'head', 'leg_far', 'leg_near', 'body', 'arm_far', 'arm_near'],
    piv: { body: [0.5303, 0.6941], head: [0.5512, 0.5896], arm_near: [0.5031, 0.6], arm_far: [0.623, 0.6133], leg_near: [0.4341, 0.8426], leg_far: [0.5898, 0.8438], cape: [0.3828, 0.8145], head_attack: [0.5512, 0.5896] } },
  rift_toyol: { plan: 'biped', kind: 'species', fit: 1.037, ground: 0.9350,
    order: ['leg_far', 'leg_near', 'body', 'arm_far', 'head', 'arm_near'],
    piv: { body: [0.5264, 0.7153], head: [0.5484, 0.5943], arm_near: [0.6298, 0.6339], arm_far: [0.4934, 0.5921], leg_near: [0.3834, 0.8099], leg_far: [0.6364, 0.8099], head_attack: [0.5484, 0.5943] } },
  void_eel: { plan: 'slither', kind: 'species', fit: 1.039, ground: 0.9350,
    order: ['tail', 'body', 'head'],
    piv: { body: [0.4695, 0.3748], head: [0.5645, 0.3431], tail: [0.517, 0.8453], head_attack: [0.5645, 0.3431] } },
  // Species rig F13 (December batch 16, RS271): the last standard monster sheet.
  phoenix_chick: { plan: 'biped', kind: 'species', fit: 1.078, ground: 0.9344,
    order: ['cape', 'leg_far', 'arm_far', 'body', 'leg_near', 'head', 'arm_near'],
    piv: { body: [0.6426, 0.6895], head: [0.6738, 0.5996], arm_near: [0.5859, 0.6484], arm_far: [0.834, 0.6543], leg_near: [0.5195, 0.8301], leg_far: [0.6953, 0.834], cape: [0.4785, 0.5918], head_attack: [0.6738, 0.5996] } },
  // Boss rig BR2 (December batch 16): the Abyssal Oarfish, the last boss to get moving parts.
  // The coiled eel body bobs and pitches as a whole like the swimmers (BODY.swim), its tail
  // fin waves wider than a boss tail, the maned head roars and the pectoral fin strikes.
  // Its parts keep the sheet's 512px canvas, with air under the coil (`ground`).
  abyssal_oarfish: { plan: 'boss', body: 'swim', fit: 1.094, ground: 0.9313, amp: { tail: 1.5 },
    order: ['limb2', 'tail', 'base', 'head', 'limb'],
    piv: { base: [0.5117, 0.6465], head: [0.5898, 0.3711], limb: [0.5996, 0.3926], limb2: [0.6035, 0.6094], tail: [0.6953, 0.7578], head_roar: [0.5898, 0.3711], limb_strike: [0.5996, 0.3926] } },
  // December artwork (RS-272 to RS-274): the last three species without parts, Transit Road's
  // lantern moth, puddle wisp and verge boar. 512px frames with air under the feet (`ground`);
  // the order comes from the delivery's RIG-LAYERS.json, the pivots from its part bounds.
  lantern_moth: { plan: 'flier', kind: 'species', fit: 1.043, ground: 0.8984, amp: { wing_near: 0.5, wing_far: -0.5 },
    order: ['wing_far', 'wing_near', 'feet', 'body'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { feet: [0.4893, 0.8053], wing_far: [0.6058, 0.541], wing_near: [0.5082, 0.5399], body: [0.5459, 0.6564], wing_near_down: [0.5082, 0.5399], wing_far_down: [0.6058, 0.541] } },
  puddle_wisp: { plan: 'float', kind: 'species', fit: 1.16, ground: 0.8984,
    order: ['lower', 'body', 'face'],
    piv: { body: [0.499, 0.5576], lower: [0.5005, 0.7268], face: [0.6445, 0.5479], face_attack: [0.6445, 0.5479] } },
  verge_boar: { plan: 'quad', kind: 'species', fit: 1.261, ground: 0.8984,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { back_near: [0.2812, 0.7396], front_near: [0.4795, 0.7508], head: [0.4608, 0.616], front_far: [0.5586, 0.7434], tail: [0.2986, 0.604], back_far: [0.3711, 0.7486], body: [0.4336, 0.7086], head_open: [0.4608, 0.616] } },
  // December artwork (BS-02): the six starter bosses' parts, so they move like every other boss
  // instead of gliding as their BS-01 paintings. Tall bosses use 384 x 512 frames, the crab and the
  // monitor 512 x 341; all keep air under the feet (`ground`).
  jago_rooster_king: { plan: 'boss', fit: 1.164, ground: 0.9199,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { limb2: [0.6771, 0.5889], head: [0.6472, 0.6269], limb: [0.6703, 0.6102], tail: [0.461, 0.7077], base: [0.6419, 0.8051], head_roar: [0.6472, 0.6269], limb_strike: [0.6703, 0.6102] } },
  datin_berang: { plan: 'boss', fit: 1.157, ground: 0.9199,
    order: ['tail', 'base', 'head', 'limb2', 'limb'],
    piv: { limb: [0.5625, 0.5695], tail: [0.3406, 0.7108], base: [0.5495, 0.7939], limb2: [0.7385, 0.6324], head: [0.5514, 0.5667], head_roar: [0.5514, 0.5667], limb_strike: [0.5625, 0.5695] } },
  sergeant_ketam: { plan: 'boss', fit: 0.864, ground: 0.9208,
    order: ['tail', 'base', 'limb2', 'limb', 'head'],
    // The claws are raised in a salute, so each turns about its lower inner corner, where it meets the shell.
    piv: { limb: [0.371, 0.6012], tail: [0.53, 0.6578], head: [0.5325, 0.6097], base: [0.5303, 0.7537], limb2: [0.6836, 0.6012], head_roar: [0.5325, 0.6097], limb_strike: [0.371, 0.6012] } },
  kenyalang_ubin: { plan: 'boss', fit: 1.14, ground: 0.9199,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { head: [0.5691, 0.6038], limb2: [0.6703, 0.5706], tail: [0.4225, 0.7447], limb: [0.4469, 0.4311], base: [0.5547, 0.8109], head_roar: [0.5691, 0.6038], limb_strike: [0.4469, 0.4311] } },
  biawak_besar: { plan: 'boss', fit: 0.864, ground: 0.9208,
    order: ['tail', 'limb2', 'base', 'head', 'limb'],
    piv: { limb: [0.5578, 0.6948], limb2: [0.6846, 0.6983], head: [0.5542, 0.5832], base: [0.4062, 0.7176], tail: [0.3978, 0.5504], head_roar: [0.5542, 0.5832], limb_strike: [0.5578, 0.6948] } },
  gagak_hawker_boss: { plan: 'boss', fit: 1.276, ground: 0.9199,
    order: ['tail', 'limb2', 'base', 'head', 'limb'],
    piv: { limb2: [0.5589, 0.5727], head: [0.5665, 0.5583], base: [0.5612, 0.798], limb: [0.4203, 0.565], tail: [0.355, 0.7231], head_roar: [0.5665, 0.5583], limb_strike: [0.4203, 0.565] } },
  // December artwork part 2 (RS-275 to RS-289): the bestiary expansion's last unrigged species.
  // Plan, fit, ground and layer order come from the delivery's RIG-LAYERS.json; the pivots from
  // each part's visible bounds (legs at the top, limbs at the shoulder, the rest at the edge
  // nearest the body). Three-row sheets use 512 x 341 frames.
  banded_palm_civet: { plan: 'quad', kind: 'species', fit: 0.869, ground: 0.9003,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { body: [0.4395, 0.6874], head: [0.503, 0.5817], front_near: [0.4785, 0.6496], front_far: [0.6357, 0.6375], back_near: [0.2617, 0.6455], back_far: [0.374, 0.663], tail: [0.4211, 0.5646], head_open: [0.503, 0.5817] } },
  mangrove_fiddler_shrimp: { plan: 'crawl', kind: 'species', fit: 0.962, ground: 0.9003,
    order: ['tail', 'legs_far', 'claw_far', 'legs_near', 'body', 'claw'],
    piv: { body: [0.5176, 0.5287], claw: [0.5382, 0.6086], claw_far: [0.5256, 0.7385], legs_near: [0.4092, 0.6443], legs_far: [0.4824, 0.627], tail: [0.283, 0.5957], claw_open: [0.5382, 0.6086] } },
  mosaic_shield_bug: { plan: 'biped', kind: 'species', fit: 0.796, ground: 0.9003,
    order: ['leg_far', 'arm_far', 'cape', 'body', 'leg_near', 'arm_near', 'head'],
    piv: { body: [0.3936, 0.5437], head: [0.5215, 0.4262], arm_near: [0.5996, 0.6258], arm_far: [0.7275, 0.5974], leg_near: [0.292, 0.6144], leg_far: [0.3906, 0.6091], cape: [0.3947, 0.4198], head_attack: [0.5215, 0.4262] } },
  scarlet_darter: { plan: 'flier', kind: 'species', fit: 1.11, ground: 0.9004,
    order: ['wing_far', 'wing_near', 'feet', 'body'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.4658, 0.7041], feet: [0.4792, 0.6673], wing_near: [0.4458, 0.6022], wing_far: [0.5739, 0.5955], wing_near_down: [0.4458, 0.6022], wing_far_down: [0.5739, 0.5955] } },
  copperback_horseshoe: { plan: 'crawl', kind: 'species', fit: 0.932, ground: 0.9003,
    order: ['tail', 'legs_far', 'claw_far', 'legs_near', 'claw', 'body'],
    piv: { body: [0.5127, 0.6792], claw: [0.6095, 0.7346], claw_far: [0.7257, 0.704], legs_near: [0.4131, 0.705], legs_far: [0.5186, 0.6903], tail: [0.4203, 0.4791], claw_open: [0.6095, 0.7346] } },
  rainwindow_spirit: { plan: 'float', kind: 'species', fit: 1.082, ground: 0.9004,
    order: ['lower', 'body', 'face'],
    piv: { body: [0.5, 0.6072], face: [0.6426, 0.5391], lower: [0.4956, 0.6077], face_attack: [0.6426, 0.5391] } },
  tideline_terrapin: { plan: 'quad', kind: 'species', fit: 1.083, ground: 0.9004,
    order: ['back_near', 'front_far', 'body', 'front_near', 'head'],
    piv: { body: [0.3682, 0.651], head: [0.5486, 0.5479], front_near: [0.458, 0.6982], front_far: [0.6699, 0.682], back_near: [0.166, 0.7076], head_open: [0.5486, 0.5479] } },
  saltglass_tern: { plan: 'flier', kind: 'species', fit: 1.1, ground: 0.9004,
    order: ['wing_far', 'feet', 'wing_near', 'body'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.5352, 0.7539], feet: [0.5416, 0.7124], wing_near: [0.5056, 0.5762], wing_far: [0.5447, 0.5084], wing_near_down: [0.5056, 0.5762], wing_far_down: [0.5447, 0.5084] } },
  needlewing_moth: { plan: 'flier', kind: 'species', fit: 1.268, ground: 0.9004, amp: { wing_near: 0.5, wing_far: -0.5 },
    order: ['wing_far', 'wing_near', 'feet', 'body'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.5, 0.6656], feet: [0.4997, 0.7541], wing_near: [0.4552, 0.5732], wing_far: [0.5521, 0.5732], wing_near_down: [0.4552, 0.5732], wing_far_down: [0.5521, 0.5732] } },
  canopy_lantern_beetle: { plan: 'flier', kind: 'species', fit: 1.214, ground: 0.9004,
    order: ['wing_far', 'feet', 'body', 'wing_near'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.5645, 0.7328], feet: [0.5608, 0.7197], wing_near: [0.5347, 0.6365], wing_far: [0.5439, 0.594], wing_near_down: [0.5347, 0.6365], wing_far_down: [0.5439, 0.594] } },
  drumroot_pangolin: { plan: 'quad', kind: 'species', fit: 0.918, ground: 0.9003,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { body: [0.4658, 0.6607], head: [0.5701, 0.5663], front_near: [0.584, 0.6833], front_far: [0.6992, 0.644], back_near: [0.3486, 0.6865], back_far: [0.4346, 0.7006], tail: [0.3837, 0.5614], head_open: [0.5701, 0.5663] } },
  starlit_quill: { plan: 'float', kind: 'species', fit: 1.454, ground: 0.9004,
    order: ['lower', 'body', 'face'],
    piv: { body: [0.4473, 0.6469], face: [0.5879, 0.6904], lower: [0.5595, 0.7414], face_attack: [0.5879, 0.6904] } },
  bronze_pistol_shrimp: { plan: 'crawl', kind: 'species', fit: 0.929, ground: 0.9003,
    order: ['tail', 'legs_far', 'claw_far', 'legs_near', 'body', 'claw'],
    piv: { body: [0.4922, 0.654], claw: [0.6675, 0.6614], claw_far: [0.5064, 0.6676], legs_near: [0.5029, 0.6628], legs_far: [0.5078, 0.6466], tail: [0.2714, 0.6477], claw_open: [0.6675, 0.6614] } },
  longfin_reef_squid: { plan: 'float', kind: 'species', fit: 1.171, ground: 0.9004,
    order: ['lower', 'arm_far', 'arm_near', 'body'],
    piv: { body: [0.4756, 0.6014], lower: [0.4719, 0.5109], arm_near: [0.5269, 0.6601], arm_far: [0.4845, 0.6343] } },
  malayan_flying_frog: { plan: 'quad', kind: 'species', fit: 0.924, ground: 0.8974,
    order: ['back_far', 'front_far', 'body', 'back_near', 'front_near', 'head'],
    piv: { body: [0.459, 0.7091], head: [0.5266, 0.615], front_near: [0.6416, 0.673], front_far: [0.7539, 0.6176], back_near: [0.3203, 0.6056], back_far: [0.3281, 0.6326], head_open: [0.5266, 0.615] } },
  // December artwork part 4 (RS-290 to RS-304): the fifteen wildlife variants' own parts, keyed by
  // each monster's `artFamily` (npcs.js) so a Dusktail Civet no longer moves as a big Banded Palm
  // Civet. Plan, fit, ground, order and pivots come from the delivery's RIG-LAYERS.json.
  dusktail_civet: { plan: 'quad', kind: 'species', fit: 0.874, ground: 0.9003,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { body: [0.4395, 0.5982], head: [0.5693, 0.585], front_near: [0.4419, 0.6496], front_far: [0.5626, 0.6509], back_near: [0.2607, 0.6561], back_far: [0.3683, 0.6739], tail: [0.1807, 0.645], head_open: [0.5693, 0.585] } },
  violet_snapper_shrimp: { plan: 'crawl', kind: 'species', fit: 0.831, ground: 0.9003,
    order: ['tail', 'legs_far', 'claw_far', 'legs_near', 'body', 'claw'],
    piv: { body: [0.4238, 0.4616], claw: [0.5231, 0.6165], claw_far: [0.5215, 0.6847], legs_near: [0.4336, 0.6496], legs_far: [0.5068, 0.6323], tail: [0.2019, 0.5953], claw_open: [0.5231, 0.6165] } },
  orchard_stinkguard: { plan: 'biped', kind: 'species', fit: 0.853, ground: 0.8974,
    order: ['leg_far', 'arm_far', 'cape', 'body', 'leg_near', 'arm_near', 'head'],
    piv: { body: [0.3945, 0.4443], head: [0.5305, 0.5211], arm_near: [0.5211, 0.6132], arm_far: [0.6416, 0.5887], leg_near: [0.2949, 0.5955], leg_far: [0.3916, 0.5944], cape: [0.4033, 0.383], head_attack: [0.5305, 0.5211] } },
  emberwing_darter: { plan: 'flier', kind: 'species', fit: 1.149, ground: 0.9004,
    order: ['wing_far', 'wing_near', 'feet', 'body'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.5728, 0.6785], feet: [0.5527, 0.6703], wing_near: [0.5751, 0.6106], wing_far: [0.5579, 0.5984], wing_near_down: [0.5751, 0.6106], wing_far_down: [0.5579, 0.5984] } },
  reef_plateback: { plan: 'crawl', kind: 'species', fit: 0.943, ground: 0.9003,
    order: ['tail', 'legs_far', 'claw_far', 'legs_near', 'claw', 'body'],
    piv: { body: [0.5127, 0.5748], claw: [0.6332, 0.7301], claw_far: [0.7525, 0.7], legs_near: [0.4141, 0.6941], legs_far: [0.5185, 0.6808], tail: [0.4094, 0.495], claw_open: [0.6332, 0.7301] } },
  thunderwindow_spirit: { plan: 'float', kind: 'species', fit: 1.172, ground: 0.9004,
    order: ['lower', 'body', 'face'],
    piv: { body: [0.6059, 0.5442], face: [0.6771, 0.6078], lower: [0.6059, 0.6694], face_attack: [0.6771, 0.6078] } },
  breakwater_shellback: { plan: 'quad', kind: 'species', fit: 1.04, ground: 0.9004,
    order: ['front_far', 'back_near', 'body', 'front_near', 'head'],
    piv: { body: [0.4386, 0.5258], head: [0.605, 0.7022], front_near: [0.5317, 0.6943], front_far: [0.7358, 0.6804], back_near: [0.2305, 0.6943], head_open: [0.605, 0.7022] } },
  galecrest_tern: { plan: 'flier', kind: 'species', fit: 1.116, ground: 0.9004,
    order: ['wing_far', 'feet', 'wing_near', 'body'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.7091, 0.7029], feet: [0.7385, 0.7617], wing_near: [0.6754, 0.6714], wing_far: [0.7007, 0.6524], wing_near_down: [0.6754, 0.6714], wing_far_down: [0.7007, 0.6524] } },
  pineveil_moth: { plan: 'flier', kind: 'species', fit: 1.145, ground: 0.9004, amp: { wing_near: 0.5, wing_far: -0.5 },
    order: ['wing_far', 'wing_near', 'feet', 'body'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.4962, 0.6579], feet: [0.4962, 0.7629], wing_near: [0.4561, 0.6292], wing_far: [0.5363, 0.6292], wing_near_down: [0.4561, 0.6292], wing_far_down: [0.5363, 0.6292] } },
  goldshell_lantern_beetle: { plan: 'flier', kind: 'species', fit: 1.058, ground: 0.9004,
    order: ['wing_far', 'feet', 'body', 'wing_near'],
    acting: { wing_near: NEAR_WING_DOWN },
    piv: { body: [0.6794, 0.6125], feet: [0.613, 0.7564], wing_near: [0.6861, 0.5571], wing_far: [0.7038, 0.5128], wing_near_down: [0.6861, 0.5571], wing_far_down: [0.7038, 0.5128] } },
  ironroot_pangolin: { plan: 'quad', kind: 'species', fit: 0.824, ground: 0.9238,
    order: ['tail', 'back_far', 'front_far', 'back_near', 'front_near', 'head', 'body'],
    piv: { body: [0.5039, 0.6452], head: [0.625, 0.6334], front_near: [0.6094, 0.695], front_far: [0.7227, 0.7009], back_near: [0.3867, 0.7038], back_far: [0.5, 0.7067], tail: [0.3574, 0.654], head_open: [0.625, 0.6334] } },
  astral_quill: { plan: 'float', kind: 'species', fit: 1.18, ground: 0.9004,
    order: ['lower', 'body', 'face'],
    piv: { body: [0.5078, 0.4531], face: [0.3496, 0.6777], lower: [0.3223, 0.7031], face_attack: [0.3496, 0.6777] } },
  knobclaw_pistol_shrimp: { plan: 'crawl', kind: 'species', fit: 0.949, ground: 0.9091,
    order: ['tail', 'legs_far', 'claw_far', 'legs_near', 'body', 'claw'],
    piv: { body: [0.5371, 0.6129], claw: [0.6191, 0.7155], claw_far: [0.541, 0.6804], legs_near: [0.5273, 0.6862], legs_far: [0.5469, 0.6657], tail: [0.3652, 0.7185], claw_open: [0.6191, 0.7155] } },
  dusky_reef_squid: { plan: 'float', kind: 'species', fit: 1.232, ground: 0.8887,
    order: ['lower', 'arm_far', 'arm_near', 'body'],
    piv: { body: [0.5215, 0.5], lower: [0.4707, 0.4395], arm_near: [0.6426, 0.6562], arm_far: [0.6426, 0.6562] } },
  amberfoot_glider: { plan: 'quad', kind: 'species', fit: 0.867, ground: 0.9091,
    order: ['back_far', 'front_far', 'back_near', 'front_near', 'body', 'head'],
    piv: { body: [0.5918, 0.6129], head: [0.625, 0.5367], front_near: [0.6816, 0.6188], front_far: [0.7051, 0.6364], back_near: [0.5, 0.5601], back_far: [0.4805, 0.651], head_open: [0.625, 0.5367] } },
  // December artwork part 2 (BS-03): the seven newer bosses' parts, measured the same way.
  bellroot_warden: { plan: 'boss', fit: 1.187, ground: 0.9199,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { base: [0.5521, 0.7002], head: [0.5529, 0.5899], limb: [0.3495, 0.5687], limb2: [0.7307, 0.5393], tail: [0.5474, 0.6426], head_roar: [0.5529, 0.5899], limb_strike: [0.3495, 0.5687] } },
  porcelain_tide_queen: { plan: 'boss', fit: 0.758, ground: 0.9179,
    order: ['tail', 'limb2', 'base', 'head', 'limb'],
    piv: { base: [0.4668, 0.4991], head: [0.4899, 0.3686], limb: [0.4969, 0.5316], limb2: [0.7309, 0.4849], tail: [0.4645, 0.4622], head_roar: [0.4899, 0.3686], limb_strike: [0.4969, 0.5316] } },
  monsoon_weaver: { plan: 'boss', fit: 1.002, ground: 0.9208,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { base: [0.499, 0.446], head: [0.514, 0.3587], limb: [0.4738, 0.2557], limb2: [0.6766, 0.1919], tail: [0.4841, 0.5329], head_roar: [0.514, 0.3587], limb_strike: [0.4738, 0.2557] } },
  breakwater_terrapin: { plan: 'boss', fit: 0.876, ground: 0.9208,
    order: ['tail', 'limb2', 'base', 'limb', 'head'],
    piv: { base: [0.5645, 0.527], head: [0.3942, 0.3935], limb: [0.4289, 0.5481], limb2: [0.2705, 0.5064], tail: [0.5807, 0.5448], head_roar: [0.3942, 0.3935], limb_strike: [0.4289, 0.5481] } },
  needlewing_matriarch: { plan: 'boss', fit: 1.654, ground: 0.9199,
    order: ['limb2', 'limb', 'tail', 'base', 'head'],
    piv: { base: [0.4961, 0.7789], head: [0.4891, 0.6722], limb: [0.5891, 0.5456], limb2: [0.3839, 0.5818], tail: [0.5049, 0.748], head_roar: [0.4891, 0.6722], limb_strike: [0.5891, 0.5456] } },
  canopy_lantern: { plan: 'boss', fit: 0.911, ground: 0.9208,
    order: ['limb2', 'base', 'tail', 'limb', 'head'],
    piv: { base: [0.5371, 0.7704], head: [0.4111, 0.6034], limb: [0.4441, 0.2381], limb2: [0.4531, 0.189], tail: [0.5475, 0.6362], head_roar: [0.4111, 0.6034], limb_strike: [0.4441, 0.2381] } },
  eclipse_archivist: { plan: 'boss', fit: 1.273, ground: 0.9199,
    order: ['tail', 'limb2', 'base', 'head', 'limb'],
    piv: { base: [0.4831, 0.7072], head: [0.4829, 0.5159], limb: [0.4818, 0.5552], limb2: [0.6266, 0.5114], tail: [0.4796, 0.6564], head_roar: [0.4829, 0.5159], limb_strike: [0.4818, 0.5552] } },
};
const TOWN_DATA = {
  farmer: { W: 229, H: 300, ref: [9, 9, 218, 296], piv: { body: [0.4694, 0.506], arm: [0.5775, 0.6075], body_blink: [0.4694, 0.506], arm_wave: [0.6228, 0.552] } },
  fletcher: { W: 234, H: 300, ref: [13, 9, 225, 296], piv: { body: [0.5326, 0.5199], arm: [0.3256, 0.5755], body_blink: [0.5326, 0.5199], arm_wave: [0.3592, 0.5372] } },
  // The repainted starter residents share a 256px canvas and a common foot line.
  guide: { W: 256, H: 256, ref: [42, 12, 214, 249], piv: { body: [0.5, 0.5], arm: [0.6731, 0.6717] } },
  hawker: { W: 256, H: 256, ref: [29, 12, 226, 249], piv: { body: [0.5, 0.5], arm: [0.3259, 0.631], arm_wave: [0.3259, 0.631] } },
  light_priestess: { W: 220, H: 300, ref: [9, 9, 211, 296], piv: { body: [0.4939, 0.5131], body_blink: [0.4939, 0.5131] } },
  mage: { W: 213, H: 300, ref: [9, 9, 205, 296], piv: { body: [0.4674, 0.5329], arm: [0.6373, 0.6696], body_blink: [0.4674, 0.5329], arm_wave: [0.6175, 0.5624] } },
  mercenary_bruiser: { W: 197, H: 300, ref: [13, 9, 188, 296], piv: { body: [0.4724, 0.5113], arm: [0.1756, 0.48], body_blink: [0.4724, 0.5113], arm_wave: [0.1919, 0.4807] } },
  // (The Duellist took up a feathered tricorn in December 2026: its layers grew 38px at the top, so ref and pivots shifted down.)
  mercenary_duellist: { W: 300, H: 337, ref: [9, 47, 291, 334], piv: { body: [0.3705, 0.5905], body_blink: [0.3705, 0.5905] } },
  mercenary_sellsword: { W: 224, H: 300, ref: [9, 9, 215, 296], piv: { body: [0.4059, 0.5115], arm: [0.5433, 0.5477], body_blink: [0.4059, 0.5115], arm_wave: [0.4939, 0.5129] } },
  mercenary_spear_guard: { W: 173, H: 300, ref: [9, 9, 164, 296], piv: { body: [0.4299, 0.5417], body_blink: [0.4299, 0.5417] } },
  shadow_broker: { W: 223, H: 300, ref: [9, 9, 202, 296], piv: { body: [0.4406, 0.5031], arm: [0.6587, 0.5951], body_blink: [0.4406, 0.5031], arm_wave: [0.6013, 0.5143] } },
  pest_officer: { W: 256, H: 256, ref: [22, 12, 233, 249], piv: { body: [0.5, 0.5] } },
  shopkeeper: { W: 256, H: 256, ref: [31, 12, 225, 249], piv: { body: [0.5, 0.5], arm: [0.6722, 0.6133], arm_wave: [0.6722, 0.6133] } },
  skills_tutor: { W: 256, H: 256, ref: [41, 12, 215, 249], piv: { body: [0.5, 0.5], arm: [0.6693, 0.6656], arm_wave: [0.6693, 0.6656] } },
  slayer_master: { W: 234, H: 300, ref: [9, 9, 225, 296], piv: { body: [0.47, 0.5193], body_blink: [0.47, 0.5193] } },
  villager: { W: 244, H: 300, ref: [30, 9, 236, 296], piv: { body: [0.5025, 0.5251], arm: [0.3458, 0.5075], body_blink: [0.5025, 0.5251], arm_wave: [0.39, 0.5022] } },
  banker: { W: 256, H: 256, ref: [30, 12, 226, 249], piv: { body: [0.5, 0.5], arm: [0.6848, 0.6109], arm_wave: [0.6848, 0.6109] } },
};
// --- end of measured data ---

function build(id, d) {
  const plan = PLANS[d.plan];
  const files = Object.keys(d.piv);
  const parts = {};
  const flap = FLAP[id];
  for (const n of d.order) {
    const p = d.acting?.[n] || plan[n] || {};
    const amp = d.amp?.[n] ?? 1;   // adapt a part's swing to its weight or orientation
    const motion = flap || (n === 'limb' ? d.strikeJoin : undefined);
    const sw = p.swing ? (motion ? (t, o) => p.swing(t, o, motion) : p.swing) : null;
    parts[n] = {
      piv: d.piv[n],
      strikeJoin: n === 'limb' ? d.strikeJoin : undefined,
      swing: sw && amp !== 1 ? (t, o) => sw(t, o) * amp : sw,
      grow: p.grow || null,
      shift: p.shift || null,
      // An alternate picture (open mouth, folded wing, striking arm) shown while the test holds.
      alt: p.swap && files.includes(p.swap[0]) ? p.swap[0] : null,
      swap: p.swap ? (motion ? (o, t) => p.swap[1](o, t, motion) : p.swap[1]) : null,
    };
  }
  return { kind: d.kind, plan: d.body || d.plan, fit: d.fit, ground: d.ground || 1, order: d.order, files, parts, body: BODY[d.body || d.plan] || null };
}
// The body plans that move the whole picture as well as its parts (for tests).
export const bodyPlans = () => Object.keys(BODY);
export const buildRig = build;
export const CREATURE_RIGS = Object.fromEntries(Object.entries(RIG_DATA).map(([id, d]) => [id, build(id, d)]));
// A boss rig measured elsewhere (the later parts sheets keep their tables in sprites.js), with the shared boss motions.
export const bossRig = (id, d) => build(id, { plan: 'boss', ...d });

// Townsfolk idle: a body that blinks, a near arm that hangs and now and then waves.
// `ref` is the assembled picture's box on the layer canvas, for sizing it like the still art.
export const TOWN_IDLE = TOWN_DATA;
