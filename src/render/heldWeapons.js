import { NEIGHBOURHOOD_PROFESSIONS } from '../data/neighbourhoodProfessions.js';
import { weaponTypeOf } from '../data/classes.js';
import { ITEMS, TWO_HANDED_TYPES } from '../data/items.js';
import { itemIconImage } from './icons.js';
import { filteredArt } from './filteredart.js';
import { drawGearFinish } from './gearFinish.js';
import { heroCanvasPoint } from './actorlight.js';
import { fxGlow } from './fxdepth.js';

// Size and grip point of the painted item sticker, then the rotation that
// puts the art in its guard pose. Aiming straight along a crossbow's stock
// uses a different baseline from raising the vertical limb of a bow.
const STANDARD = [32, 0.28, 0.75, 0.19];
const SHORT_HILT = [32, 0.265, 0.689, 0.19];
const GRIP_AXIS = -.64;
// Measure from just behind the guard to the tip in the original painting.
// Align that line with both mittens, even when the painting points down.
// The optional fifth pose entry puts contact just inside the painted tip.
function greatsword(x, y, tipX, tipY) {
  const dx = tipX - x, dy = tipY - y;
  return [38, x, y, GRIP_AXIS - Math.atan2(dy, dx), [x + .86 * dx, y + .86 * dy]];
}

// Some paintings put their handles somewhere other than their weapon family's grip.
// The Molten Golem blade also points the opposite way in its inventory art.
const STICKER_POSE = {
  peranakan_lattice_fan: [24, .5, .65, .1],
  rhu_surf_rod: [34, .175, .8, .02],
  bronze_sword: SHORT_HILT,
  iron_sword: SHORT_HILT,
  steel_sword: SHORT_HILT,
  mithril_sword: SHORT_HILT,
  merlion_blade: [32, 0.202, 0.732, 0.19],
  dragon_sword: [32, 0.194, 0.726, 0.19],
  sig_kopitiam_roach_queen: [32, 0.223, 0.741, 0.19],
  sig_molten_golem: [32, 0.739, 0.213, Math.PI + 0.19],
  bronze_2h_sword: greatsword(.335, .675, .86, .11),
  iron_2h_sword: greatsword(.33, .67, .84, .115),
  steel_2h_sword: greatsword(.33, .68, .87, .10),
  mithril_2h_sword: greatsword(.33, .68, .865, .095),
  adamant_2h_sword: greatsword(.25, .74, .92, .09),
  rune_2h_sword: greatsword(.26, .73, .93, .09),
  dragon_2h_sword: greatsword(.245, .665, .915, .21),
  obsidian_2h_sword: greatsword(.35, .71, .80, .08),
  orichalcum_2h_sword: greatsword(.315, .68, .885, .09),
  jade_2h_sword: greatsword(.365, .68, .80, .085),
  starmetal_2h_sword: greatsword(.365, .695, .775, .08),
  celestial_2h_sword: greatsword(.35, .69, .80, .08),
  eternal_2h_sword: greatsword(.375, .705, .74, .09),
  sunstone_2h_sword: greatsword(.695, .24, .10, .955),
  verdant_2h_sword: greatsword(.735, .23, .06, .955),
  tempest_2h_sword: greatsword(.70, .235, .11, .96),
  eclipse_2h_sword: greatsword(.715, .225, .12, .95),
  aurora_2h_sword: greatsword(.705, .235, .085, .955),
  aworthy_2h_sword: greatsword(.68, .235, .175, .945),
  sig_rune_golem: greatsword(.35, .685, .78, .095),
  sig_bandit_kingpin: greatsword(.675, .275, .205, .905),
  sig_fenghuang_gladiator: greatsword(.29, .635, .875, .08),
  sig_typhoon_mother: greatsword(.33, .70, .83, .05),
  sig_kranji_bullfrog_emperor_gladiator: greatsword(.235, .675, .915, .225),
  sig_gagak_hawker_boss: [24, 0.725, 0.28125, -0.16],
  sig_datin_berang: [34, 0.2125, 0.7875, 0.02],
  sig_kenyalang_ubin: [26, 0.725, 0.2, -0.14],
  sig_sergeant_ketam_ns_regular: [36, .43, .55, .70],
  sig_datin_berang_firefighter: [33, .61, .18, .28],
  sig_gagak_hawker_boss_estate_technician: [30, .35, .67, -.15],
  sig_jago_rooster_king_florist: [25, .47, .14, 0],
  sig_kenyalang_ubin_wildlife_rescuer: [35, .24, .75, -.06],
};
const POSE = {
  dagger: [24, 0.29, 0.70, 0.17],
  kerambit: [22, 0.30, 0.68, 0.05],
  shuriken: [18, 0.50, 0.50, 0],
  chakram: [24, 0.50, 0.73, 0.12],
  claws: [22, 0.28, 0.75, 0.1],
  knuckles: [21, 0.43, 0.56, 0.10],
  monk_gloves: [20, 0.46, 0.55, 0.10],
  spear: [43, 0.36, 0.66, 0.14],
  halberd: [42, 0.37, 0.66, 0.14],
  toya: [39, 0.38, 0.62, 0.07],
  '2h_sword': [38, 0.28, 0.74, 0.14],
  warhammer: [37, 0.30, 0.74, 0.14],
  shortbow: [34, 0.30, 0.54, 0.65],
  longbow: [37, 0.41, 0.52, 0.43],
  crossbow: [34, 0.30, 0.72, 0.76],
  pistol: [27, 0.32, 0.67, 0.48],
  rifle: [42, 0.34, 0.65, 0.65],
  wand: [27, 0.25, 0.77, 0.11],
  orb: [24, 0.50, 0.68, 0],
  censer: [29, 0.78, 0.18, -0.54],
  whip: [29, 0.19, 0.70, 0.23],
  fan: [24, 0.55, 0.68, 0.1],
  wok: [24, .57, .73, -.16], casting_rod: [34, .17, .83, .02], thread_spool: [19, .41, .67, 0],
  delivery_bag: [26, .45, .15, -.14], workbook: [21, .35, .69, -.10], clipboard: [30, .5, .17, 0],
  patrol_baton: [29, .20, .69, -.24], service_carbine: [36, .47, .64, .48], folding_umbrella: [32, .22, .72, -.12],
  rescue_hose: [33, .645, .66, .40], first_aid_kit: [26, .535, .17, 0], service_spanner: [30, .23, .72, -.15],
  steering_wheel: [25, .88, .57, -.16], barber_shears: [27, .24, .74, -.16], flower_basket: [25, .52, .15, 0], rescue_net: [35, .19, .81, -.06],
  selfie_stick: [33, .2, .82, -.06], calculator: [22, .5, .86, 0],
  open_house_sign: [34, .2, .82, -.06], laser_pointer: [24, .24, .78, .1],
  laptop: [24, .5, .86, 0], kettlebell: [24, .64, .18, 0],
  flash_camera: [26, .22, .70, 0], signal_paddle: [28, .49, .85, .07], parking_coupon_book: [24, .19, .75, -.12],
  queue_stanchion: [31, .35, .24, 0], durian_crate: [27, .50, .14, -.08], salvage_sack: [26, .54, .33, -.08],
  emcee_microphone: [24, .40, .70, .09], pearl_shaker: [23, .48, .55, 0], kopi_sock: [26, .29, .72, .12],
  karaoke_remote: [24, .40, .76, .10],
};
for (const { weapon, grip } of NEIGHBOURHOOD_PROFESSIONS) POSE[weapon] ??= POSE[grip];
const LAUNCHERS = new Set(['crossbow', 'rifle', 'pistol', 'service_carbine', 'rescue_hose']);
// Sunstone through Aurora share a layout for each Swordsman blade.
// Swords have their handles at the top right, parangs at the bottom left.
const HIGH_TIER_BLADE_POSE = {
  sword: [32, .71, .245, Math.PI + .19],
  parang: [32, .228, .71, .19],
};
// Grips on the final-tier paintings. Point-down blades turn at their hilts.
const AWORTHY_POSE = {
  dagger: [24, .72, .25, Math.PI + .17],
  sword: [32, .715, .224, Math.PI + .19],
  scimitar: [32, .73, .23, Math.PI + .15],
  longsword: [34, .71, .23, Math.PI + .19],
  katana: [35, .78, .18, Math.PI + .19],
  kerambit: [22, .84, .51, Math.PI - .08],
  claws: [22, .50, .39, Math.PI + .10],
  mace: [32, .27, .77, .19],
  battleaxe: [34, .32, .76, .19],
  halberd: [42, .36, .67, .14],
  knuckles: [21, .51, .52, .10],
  cane: [32, .52, .40, .19],
  shortbow: [34, .30, .53, .65],
  longbow: [37, .39, .52, .43],
  pistol: [27, .23, .65, .32],
  rifle: [42, .402, .529, .74],
  staff: [36, .38, .68, .19],
  wand: [27, .20, .76, .11],
  orb: [24, .51, .78, 0],
  censer: [29, .88, .82, -.79],
  whip: [29, .20, .68, .23],
  parang: [32, .23, .73, .19],
  toya: [39, .36, .64, .07],
  crossbow: [34, .75, .43, Math.PI + .50],
  fan: [24, .51, .74, .10],
};
const BOWS = new Set(['shortbow', 'longbow']);
const CASTERS = new Set(['staff', 'wand', 'orb', 'censer', 'thread_spool', 'workbook', 'first_aid_kit', 'flower_basket', 'rescue_net', 'selfie_stick', 'calculator', 'laser_pointer', 'laptop']);
for (const { weapon, style } of NEIGHBOURHOOD_PROFESSIONS) if (style !== 'melee') CASTERS.add(weapon);
const THROWN = new Set(['shuriken', 'chakram']);
const DUAL_SWINGS = new Set(['dagger', 'scimitar', 'parang', 'kerambit', 'knuckles', 'monk_gloves', 'claws', 'shuriken']);
const SWEEPS = new Set(['katana', '2h_sword', 'scimitar', 'parang', 'kerambit', 'whip', 'fan']);
const HEAVY = new Set(['battleaxe', 'warhammer', '2h_sword', 'halberd', 'mace', 'kettlebell']);
const THRUST = new Set(['spear', 'longsword', 'toya']);
const MOUTH = { pistol: [0.89, 0.31], rifle: [0.94, 0.16], service_carbine: [.95, .23] };
const AWORTHY_MOUTH = { pistol: [.92, .19], rifle: [.94, .07], service_carbine: MOUTH.service_carbine };
const SPELL_TIP = {
  staff: [.72, .27], wand: [.81, .2], orb: [.5, .41],
  kopi_sock: [.66, .17], emcee_microphone: [.5, .22], pearl_shaker: [.5, .10], karaoke_remote: [.54, .30],
};
const SIGNATURE_MOUTH = { sig_sergeant_ketam_ns_regular: [.865, .136], sig_datin_berang_firefighter: [.857, .134] };
// The nocks on the painted silhouette, in sticker coordinates. The stock
// and the foregrip are also sampled in this space so they turn with the art.
const BOW_TIPS = { shortbow: [.83, .22, .24, .87], longbow: [.75, .13, .27, .9] };
const AWORTHY_BOW_TIPS = { shortbow: [.79, .09, .33, .90], longbow: [.71, .06, .34, .94] };
function bowTips(id, type) {
  const base = heldArtId(id);
  if (base === 'supertree_canopy_longbow') return [.91, .14, .22, .89];
  return aworthy(base) ? AWORTHY_BOW_TIPS[type] : BOW_TIPS[type];
}
// Where the finish catches each painting: a blade bevel, inlaid gem, cap or tip.
const AWORTHY_HIGHLIGHT = {
  dagger: [.29, .75], sword: [.31, .72], scimitar: [.35, .86], mace: [.68, .17], longsword: [.33, .70],
  battleaxe: [.29, .21], warhammer: [.55, .07], '2h_sword': [.30, .77], spear: [.73, .16], claws: [.26, .71],
  katana: [.29, .81], halberd: [.66, .25], knuckles: [.48, .77], cane: [.70, .18], shortbow: [.40, .28], longbow: [.46, .31],
  pistol: AWORTHY_MOUTH.pistol, rifle: AWORTHY_MOUTH.rifle, shuriken: [.50, .25], staff: [.72, .23],
  wok: [.36, .44], casting_rod: [.55, .40], thread_spool: [.44, .48],
  delivery_bag: [.53, .60], workbook: [.50, .35], clipboard: [.75, .76],
  patrol_baton: [.23, .66], service_carbine: [.68, .38], folding_umbrella: [.65, .36],
  rescue_hose: [.86, .31], first_aid_kit: [.80, .68], service_spanner: [.67, .37],
  steering_wheel: [.51, .51], barber_shears: [.55, .48], flower_basket: [.62, .42], rescue_net: [.79, .23],
  selfie_stick: [.78, .24], calculator: [.5, .3],
  open_house_sign: [.68, .30], laser_pointer: [.76, .26],
  laptop: [.5, .3], kettlebell: [.42, .6],
  kopi_sock: SPELL_TIP.kopi_sock, signal_paddle: [.56, .31], queue_stanchion: [.34, .23], durian_crate: [.52, .43],
  emcee_microphone: SPELL_TIP.emcee_microphone, parking_coupon_book: [.63, .31], salvage_sack: [.47, .31],
  flash_camera: [.52, .30], pearl_shaker: SPELL_TIP.pearl_shaker, karaoke_remote: SPELL_TIP.karaoke_remote,
  wand: [.88, .10], orb: [.50, .37], censer: [.43, .57], whip: [.72, .18], parang: [.74, .22],
  kerambit: [.32, .48], toya: [.88, .10], crossbow: [.24, .62], chakram: [.50, .85], fan: [.50, .68], monk_gloves: [.48, .17],
};
export const heldArtId = (id) => ITEMS[id]?.fieldBase || id;
const aworthy = (id) => heldArtId(id)?.startsWith('aworthy_');
const paintPose = (id, type) => {
  const base = heldArtId(id);
  return STICKER_POSE[base] || (ITEMS[base]?.highTier && HIGH_TIER_BLADE_POSE[type])
    || (base?.startsWith('aworthy_') && AWORTHY_POSE[type]) || POSE[type] || STANDARD;
};

export const exactWeapons = (opts) => opts.weaponId !== undefined || opts.offhandWeaponId !== undefined;

export const equippedOffhand = (opts, main) => opts.offhandWeaponId || (weaponTypeOf(main) === 'claws' ? main : null);
export const supportsGrip = (id) => {
  const type = weaponTypeOf(id);
  return type !== 'claws' && TWO_HANDED_TYPES.has(type);
};
const clamp = (k) => Math.max(0, Math.min(1, k));
const eased = (k) => { const t = clamp(k); return t * t * (3 - 2 * t); };

export function releasedItem(id, opts, hand = 'main') {
  if (!THROWN.has(weaponTypeOf(id)) || opts.anim?.kind !== 'combat') return false;
  const release = opts.anim.hits?.[hand === 'off' ? 1 : 0], u = opts.anim.u;
  return Number.isFinite(release) && u >= release && u < 0.95;
}

/** Where the other hand steadies a two-handed weapon, or draws a bow. */
export function supportPoint(id, hx, hy, motion) {
  const type = weaponTypeOf(id);
  if (!TWO_HANDED_TYPES.has(type) || type === 'claws') return null;
  if (BOWS.has(type)) {
    // The string springs forward on release, while the drawing hand travels
    // back along the cheek, then eases forward to the bow again.
    const [, , [x, y], [dx, dy]] = bowString(id, type, hx, hy, motion.angle, motion.handDraw ?? motion.draw);
    const follow = 1.15 + motion.recoil * (motion.quiet ? 2.6 : 4.8);
    return [x - follow * dx, y - follow * dy + 1.3];
  }
  if (type === 'crossbow') {
    const cock = motion.cock || 0;
    const [fx, fy, lx, ly] = aworthy(id) ? [.46, .57, .67, .49] : [.58, .48, .38, .65];
    return heldArtPoint(id, hx, hy, motion.angle, fx + (lx - fx) * cock, fy + (ly - fy) * cock);
  }
  if (type === 'rifle') return aimPoint(id, hx, hy, motion.angle, aworthy(id) ? [.659, .334] : [.59, .43]);
  if (type === 'service_carbine') {
    const foregrip = heldArtId(id) === 'sig_sergeant_ketam_ns_regular' ? [.76, .31] : [.64, .43];
    return aimPoint(id, hx, hy, motion.angle, foregrip);
  }
  // A pair of mittens spans just over six pixels. Keep the support hand
  // behind the near grip along the painted haft, even during the recovery.
  const spacing = type === 'halberd' ? 9 : type === 'warhammer' ? 7.5 : 6.4;
  const axis = motion.angle + GRIP_AXIS;
  return [hx - spacing * Math.cos(axis), hy - spacing * Math.sin(axis)];
}

// Places to rest a spare hand while using a tool. The other hand may be
// occupied by a shield or tome, so these grips are optional.
const ASSIST_GRIP = {
  flash_camera: [.82, .79], steering_wheel: [.12, .43], kettlebell: [.36, .18],
  laptop: [.29, .83], calculator: [.44, .58], pearl_shaker: [.49, .22],
  rescue_hose: [.45, .68], durian_crate: [.18, .32],
  thread_spool: [.10, .44], workbook: [.09, .50],
};
export function professionSupportPoint(id, hx, hy, motion) {
  const type = weaponTypeOf(id);
  if (type !== 'parking_coupon_book') return heldArtPoint(id, hx, hy, motion.angle, ...(ASSIST_GRIP[type] || ASSIST_GRIP.flash_camera));
  const [x, y] = heldArtPoint(id, hx, hy, motion.angle, .73, .43);
  return [x + motion.pull * 7, y - motion.pull * 2];
}

/** Guard is zero, the fully raised blade is -1, and contact is +1. */
export function swordsmanBladePhase(u, hit) {
  const wind = hit - .21;
  if (u < wind) return -eased(u / wind);
  if (u < hit) return 2 * eased((u - wind) / (hit - wind)) - 1;
  return 1 - eased((u - hit - .065) / (1 - hit - .065));
}

// Fit one curve through the wind-up, guard and contact so the wrist travels
// through guard during the cut without a break in its velocity.
const bladeArc = (phase, guard, wind, contact) => guard
  + phase * (contact - wind + phase * (contact + wind - 2 * guard)) / 2;

function swordsmanBladeMotion(type, ch, carry, swing) {
  const parang = type === 'parang', hit = parang ? .49 : .47;
  const phase = ch?.blade ?? swordsmanBladePhase(swing, hit);
  const follow = ch ? clamp((ch.whip ?? 0) / .16)
    : eased((swing - hit - .06) / .10) * (1 - eased((swing - hit - .16) / .2));
  // Keep the hilt beside the cheek as it lifts, then reach down and out.
  const sway = carry * (1 - Math.max(0, phase));
  const x = bladeArc(phase, 11.8, 11, 17.7) - 4.5 * follow + 3 * sway;
  const y = bladeArc(phase, -8.25, parang ? -13.45 : -11.65, -1.05) + (parang ? 4.5 : 3.4) * follow;
  const angle = bladeArc(phase, -.4, parang ? -.8 : -.73, parang ? .89 : .72)
    + (parang ? .45 : .38) * follow - .4 * sway;
  return { turn: Math.atan2(x, y), length: Math.hypot(x, y), angle, raised: ch?.strike ?? 0, recoil: 0 };
}

// A heavy lift moves the grip itself up beside the helmet. Rotating the
// sticker alone would leave the hand down at the hip throughout the wind-up.
const OVERHEAD = {
  smash_light: { lift: 2.05, extension: 5.4, tilt: .99 },
  smash: { lift: 2.26, extension: 6, tilt: .88 },
  smash_axe: { lift: 2.14, extension: 6.6, tilt: .84 },
  reach_chop: { lift: 1.88, extension: 8, tilt: .79 },
};
function overheadMotion(anim, carry, calm, arc) {
  const hit = anim.hits[0], u = anim.u;
  const peak = hit * .56;
  const drop = eased((u - peak) / (hit - peak));
  const lift = eased(u / peak) * (1 - drop);
  const drive = drop * (1 - eased((u - hit - .14) / (.86 - hit)));
  const weight = calm ? .62 : 1;
  // The torso already dips on landing. Absorb the follow-through at the
  // wrist so the heavy end settles at the feet instead of sinking past them.
  const follow = calm ? 0 : (anim.ch.whip || 0) * .26;
  const sway = carry * (1 - lift - drive);
  return {
    turn: .50 + weight * (arc.lift * lift + 1.13 * drive) - follow + sway,
    length: 9 + weight * (1.8 * lift + arc.extension * drive),
    angle: weight * (-.94 * lift + arc.tilt * drive) + follow - .7 * sway,
    raised: drive, recoil: 0,
  };
}

// Level the leading hand before the torso advances. In particular, thrust
// clips have a reach track but no sword rotation track.
function thrustMotion(anim, carry, calm) {
  const { ch, u, hits } = anim;
  const aim = eased(u / .28) * (1 - eased((u - hits[0] - .16) / .34));
  const x = 4.3 + 3 * aim + ch.reach * (calm ? .5 : .78);
  const y = 7.9 - aim * (calm ? 4 : 6.3);
  const sway = carry * (1 - aim);
  return { turn: Math.atan2(x, y) + sway, length: Math.hypot(x, y),
    angle: .63 * aim - .35 * sway, raised: aim, recoil: 0 };
}

// Draw the Samurai's and Gladiator's grips low and close. Shorter blades
// start high, leaving the lower arc clear for a paired weapon to cross.
function sweepMotion(type, ch, carry, calm) {
  const heavy = type === '2h_sword';
  const low = type === 'katana' || heavy;
  const dance = type === 'fan' || type === 'whip';
  const wind = clamp(-ch.sword * 1.2), drive = clamp(ch.sword * .74);
  const weight = calm ? .56 : 1;
  const follow = calm ? 0 : ch.whip * (heavy ? .25 : 1);
  const x = 4.3 + weight * ((low ? -3 : 2.5) * wind + 7 * drive + .62 * ch.reach);
  const y = 7.9 + weight * ((low ? 1 : -10) * wind - (dance || heavy ? 10 : 7.2) * drive) + 5 * follow;
  const angle = ch.sword * (type === 'katana' ? .38 : heavy ? .41 : dance ? .56 : .68) * weight
    + follow * (dance ? 1.4 : .72) - carry * .35 * (1 - drive);
  return { turn: Math.atan2(x, y) + carry * (1 - drive), length: Math.hypot(x, y),
    angle, raised: drive, recoil: 0 };
}

// Use the hand's own clip channels, so a combo with a leading off hand
// cannot launch both throws on its first beat.
function throwingMotion(type, ch, carry, calm) {
  const wind = clamp(-ch.sword), drive = clamp(ch.sword / 1.2);
  const wide = type === 'chakram';
  const weight = calm ? .6 : 1;
  const x = 4.3 + weight * ((wide ? 4 : 2) * wind + 6 * drive + ch.reach);
  const y = 7.9 - weight * ((wide ? 9 : 13) * wind + 7.4 * drive);
  return { turn: Math.atan2(x, y) + carry * (1 - drive), length: Math.hypot(x, y),
    angle: weight * (ch.sword * .76 + ch.whip), raised: drive, recoil: 0 };
}

// Lift the palm under the orb, flick the wand at the wrist, or tip the
// whole staff forward. Finish in the same carry pose as the idle frame.
function spellMotion(type, ch, carry, calm) {
  const orb = type === 'orb', wand = type === 'wand';
  const weight = calm ? .58 : 1;
  const drive = ch.cast * weight;
  const lift = ch.charge * (1 - ch.cast) * weight;
  const flick = calm ? 0 : ch.whip;
  const turn = .54 + carry * (1 - ch.charge) + lift * (orb ? .84 : wand ? 1.24 : .68)
    + drive * (orb ? 1.12 : .97);
  const angle = orb ? -.12 * lift + .08 * drive
    : (wand ? -.68 : -.4) * lift + .55 * drive + flick * (wand ? 1.25 : .58);
  return { turn, length: 9 + lift * (orb ? 1 : -1) + drive * (wand ? 5.7 : 4.5),
    angle, raised: ch.cast, recoil: 0 };
}

// The far hand can lead or follow. Roll the wrist beside the shoulder
// before crossing the chest, then pull back before turning out again.
const farReach = (t) => eased((t + .22) / .195) * (1 - eased((t - .065) / .17));
function farGrip(x, y, angle, upright, t, raised, recoil = 0, edgeOn = false) {
  const forward = eased((t + .30) / .22) * (1 - eased((t - .10) / .18));
  const side = 2 * forward - 1;
  // Point the long axis straight up as the artwork changes sides. Just
  // mirroring a horizontal item here jumps its tip across the whole hand.
  const width = edgeOn ? .10 + .90 * Math.abs(side) : .45 + .55 * side * side;
  return { turn: Math.atan2(x, y), length: Math.hypot(x, y),
    angle: angle + (upright - angle) * (1 - Math.abs(side)),
    raised, recoil, facing: side < 0 ? -width : width };
}

// Give either lead a readable pause in the forward pose before its own flash.
// Clear the other hand in time for the second pause on the reverse rhythm.
export const pistolReach = (t) => eased((t + .235) / .145) * (1 - eased((t - .065) / .14));

function pairedPistolMotion(id, anim, off, carry, quiet, recoil) {
  const t = anim.u - anim.hits[1], across = pistolReach(t);
  const kick = recoil * (quiet ? .38 : 1);
  const level = aworthy(id) ? .075 : .045;
  const rest = (off ? -.6 : .5) + (off ? -carry : carry);
  const x = Math.sin(rest) * (off ? 9 : 10), y = Math.cos(rest) * (off ? 9 : 10);
  if (off) {
    // The elbow folds in below the collar, then the wrist levels out just
    // before its own marker. Only this arm responds to the second kick.
    const arc = quiet ? 0 : 4 * across * (1 - across);
    const px = x + ((quiet ? 17.5 : 21.5) - x) * across - 2.3 * kick;
    const py = y + ((quiet ? 1 : -.45) - y) * across + 1.5 * arc - .85 * kick;
    const angle = -.28 * (1 - across) + level * across - .20 * kick;
    return farGrip(px, py, angle, aworthy(id) ? -1.30 : -1.49, t, across, recoil, true);
  }
  // Drop the near grip out of the other item's path on BOTH rhythms.
  // The draw track alone leaves it half-raised over the far release.
  const raised = clamp(anim.ch.draw) * (1 - across);
  const px = x + ((quiet ? 13 : 15.75) - x) * raised + (8 - x) * across - 2.25 * kick;
  const py = y + ((quiet ? 2.4 : 1) - y) * raised + (8.8 - y) * across - .9 * kick;
  const angle = -.22 * (1 - raised) + level * raised + .43 * across - .17 * kick;
  return { turn: Math.atan2(px, py), length: Math.hypot(px, py), angle, raised, recoil };
}

function pairedOffMotion(type, anim, carry, quiet) {
  const t = anim.u - anim.hits[1], ch = anim.ch;
  const sweep = -(ch.back || 0) / 1.35;
  const fist = type === 'knuckles' || type === 'monk_gloves' || type === 'claws';
  const jab = anim.trail2?.kind === 'line' || fist;
  const extend = farReach(t), wind = clamp(-sweep) * (1 - extend);
  const rest = -.5 - carry;
  const reach = (quiet ? 15 : 17) + Math.max(0, ch.reach2 || 0) * (quiet ? .25 : .48);
  const x = 9 * Math.sin(rest) * (1 - extend) + reach * extend - (quiet ? 1.4 : 3.5) * wind;
  // Sweep high over the recovering hand. On the crossing dagger clip
  // the near hand is still out front, leaving room for a lower jab.
  const height = anim.id === 'cross_dual' ? 4.5 : fist ? -1.85 : jab ? 1.1 : -1.2;
  const y = 9 * Math.cos(rest) * (1 - extend) + (height + (quiet ? 1 : 0)) * extend
    - (quiet ? 3 : 7) * wind + (fist ? 3 : 0) * 4 * extend * (1 - extend);
  // Fold a long off-hand prop towards the hip while the wrist crosses
  // the chest. The tip passes below the smile on the way back.
  const cross = (type === 'parang' || type === 'scimitar') ? 4 * extend * (1 - extend) : 0;
  const angle = jab ? .56 * extend : .44 * sweep + (quiet ? 0 : ch.whip2 || 0);
  const upright = type === 'shuriken' ? 0 : fist ? -.8 : -.98;
  return farGrip(x, y + 2.8 * cross, angle + .86 * cross - .35 * carry * (1 - extend), upright, t, extend);
}

// [lift, wrist tilt, extension, release tilt]. The cast keys place the
// hand at release. A quick tap, a high microphone and a wide net cast have
// different paths, while all finish at the same relaxed carrying angle.
const TOOL_CAST = {
  rescue_net: [-.26, -.46, 1.83, 1.43],
  selfie_stick: [1.19, -.11, .28, .18],
  first_aid_kit: [.34, .18, 1.12, -.50],
  flower_basket: [.67, .14, 1.53, -.94],
  calculator: [.86, -.17, .28, .23],
  laser_pointer: [.45, -.19, 1.94, 1.81],
  laptop: [.96, -.12, .56, .20],
  kopi_sock: [1.18, -.56, .74, 1.72],
  emcee_microphone: [1.92, -.72, .13, .69],
  pearl_shaker: [1.23, -.49, .41, .94],
  karaoke_remote: [.77, -.21, 1.59, 1.19],
};

// [swing weight, wrist lift in pixels]. The longest props hang nearly a
// shoulder's height below the handle, even before the body leans forward.
const HANGING_LOAD = {
  delivery_bag: [.69, 9], salvage_sack: [.87, 3], durian_crate: [.29, 10],
  clipboard: [.53, 10], kettlebell: [.92, 4], queue_stanchion: [.82, 10],
};
const CARRY_LIFT = { censer: 13, first_aid_kit: 5.5, flower_basket: 6 };

// The drive passes through zero as a load changes direction. Keep the
// other hand on the handle through that crossing, then ease it away.
function propBrace(anim) {
  const hit = anim?.hits?.[0];
  if (anim?.kind !== 'combat' || !(hit > 0 && hit < 1)) return 0;
  return eased(anim.u / (hit * .54)) * eased((1 - anim.u) / ((1 - hit) * .58));
}

function handleMotion(type, anim, carry, calm, swing) {
  const ch = anim?.ch;
  const [weight, lift] = HANGING_LOAD[type];
  const drive = ch?.sword ?? swing * 1.2, strike = ch?.strike ?? swing, force = calm ? .65 : 1;
  const forward = Math.max(0, drive) * force, wind = Math.max(0, -drive) * force;
  const follow = calm ? 0 : ch?.whip || 0;
  const bell = type === 'kettlebell';
  const braced = bell || type === 'durian_crate';
  // During the swing the wrist leads the hanging load. Loose bags
  // trail behind it farther than a crate held steady with both hands.
  const hit = anim?.hits?.[0];
  const lag = !calm && anim?.kind === 'combat' && anim.u < hit
    ? eased((hit - anim.u) / .14) * (braced ? .16 : .34) : 0;
  const turn = .5 + carry * (1 - strike) - wind * (bell ? .45 : .27) + forward * (bell ? .67 : .76);
  const length = 9 + (ch?.reach || 0) * .55 + forward * 1.66;
  const angle = (wind * .52 - forward * (1 - lag) - follow * (braced ? .32 : .70)) * weight
    - carry * (bell ? .7 : .35) * (1 - strike);
  // Carry the load beside the hip, then lift through the forward lean.
  const x = Math.sin(turn) * length + lift * .45 * (1 - clamp(forward));
  const y = Math.cos(turn) * length - lift - Math.max(0, ch?.lean || 0) * 10;
  // The idle sway reaches .05 without engaging the other hand.
  const support = braced ? Math.max(propBrace(anim), eased((wind + forward - .05) * 1.95)) : 0;
  return { turn: Math.atan2(x, y), length: Math.hypot(x, y), angle, raised: strike, support, recoil: 0 };
}

// Centres of the back lens in the equipped sprites, in local pixels from
// the painted grip after the sticker's rest rotation. The final value is
// the small tilt already present in each painting.
const SCOPE_ART = {
  bronze_rifle: [1.2, -6.45, .075], iron_rifle: [1.6, -6.3, .075],
  steel_rifle: [2.65, -6.25, .07], mithril_rifle: [2.45, -6.2, .065],
  adamant_rifle: [1.55, -6.75, .08], rune_rifle: [1.55, -6.5, .075],
  dragon_rifle: [1.45, -6.85, .08], obsidian_rifle: [1.4, -5.8, .065],
  orichalcum_rifle: [1.25, -6.1, .075], jade_rifle: [1.9, -6.15, .075],
  starmetal_rifle: [1.3, -5.65, .075], celestial_rifle: [1.7, -6, .06],
  eternal_rifle: [1.5, -6.6, .065], eclipse_rifle: [2.4, -7.1, .01],
  sunstone_rifle: [1.1, -6.9, .075], tempest_rifle: [4.6, -6.55, .055],
  verdant_rifle: [2.7, -5.6, -.055], aurora_rifle: [2.8, -6.9, .055],
  sig_jade_dragon_sniper: [3.1, -7.65, .005], sig_toman_tyrant_sniper: [.85, -6.35, .04],
  aworthy_rifle: [1, -5.5, .055],
};

function sniperMotion(id, { scopeEye, anim }, carry, calm) {
  const [lensX, lensY, tilt] = SCOPE_ART[heldArtId(id)] || SCOPE_ART.bronze_rifle;
  const raised = clamp(anim.ch.draw), recoil = anim.ch.release || 0;
  const kick = recoil * (calm ? .32 : 1);
  const elevation = anim.look?.elevation || 0;
  // Keep the back of the painting below the far eye on steep downstrokes.
  const pitch = elevation * (calm ? .38 : elevation > 0 ? .50 : .75) - (anim.ch.lean || 0);
  const angle = -.22 + (pitch - tilt + .22) * raised - .078 * kick;
  // Move the lens to the eye, then work back to the wrist. This keeps
  // both mittens, the flash and the projectile on the same moving sprite.
  const gap = 4 - .88 * kick;
  const c = Math.cos(angle), s = Math.sin(angle);
  const x = scopeEye.x + gap * Math.cos(pitch) - lensX * c + lensY * s;
  const y = scopeEye.y + gap * Math.sin(pitch) - lensX * s - lensY * c - .52 * kick;
  // Lift out in front of the torso, then ease in for the steady hold.
  const arc = 4 * raised * (1 - raised);
  const px = Math.sin(.5 + carry) * 10 * (1 - raised) + x * raised + arc * (calm ? 1.2 : 5.15);
  const py = Math.cos(.5 + carry) * 10 * (1 - raised) + y * raised;
  return { turn: Math.atan2(px, py), length: Math.hypot(px, py), angle, raised, recoil };
}

/** The arm and pictured item respond to the actual weapon's animation clip. */
export function heldMotion(id, opts, hand = 'main') {
  const grip = baseGrip(id, opts, hand);
  const ch = opts.anim?.ch;
  if (!ch || opts.calm || opts.anim.calm) return grip;
  const off = hand === 'off';
  const lift = off ? ch.raiseOff : ch.raiseMain;
  const extension = off ? ch.extendOff : ch.extendMain;
  const wrist = off ? ch.wristOff : ch.wristMain;
  if (!lift && !extension && !wrist) return grip;

  // The scope is solved against the painted eyelid. Keep it there. The
  // other hand on a two-handed item is solved from this adjusted grip by
  // supportPoint, so neither the support nor the effects float off the prop.
  const type = weaponTypeOf(id);
  if (!off && type === 'rifle' && opts.scopeEye) return grip;
  // Fade residual offsets carried through a blend as the muzzle settles.
  const fixed = type === 'pistol' || type === 'rifle' || type === 'service_carbine';
  const weight = fixed ? 1 - eased(((grip.raised || 0) - .56) / .4) : 1;
  if (lift) {
    // The far arm begins behind the body and can come across the chest.
    // Ease into the shoulder limits instead of flipping an overhead swing.
    const room = Math.sign(lift) * grip.turn;
    grip.turn += lift * weight * clamp((2.82 - room) / 1.3);
  }
  if (extension) {
    const reach = extension > 0 ? clamp(((off ? 22 : 18) - grip.length) / 3) : clamp((grip.length - 5) / 3);
    grip.length += extension * weight * reach;
  }
  if (wrist) grip.angle += wrist * weight;
  return grip;
}

function baseGrip(id, opts, hand) {
  const { anim } = opts, off = hand === 'off';
  // The bare jab and cross follow the same two contacts as a gloved pair.
  const type = !id && anim?.id === 'punch' ? 'knuckles' : weaponTypeOf(id);
  const walk = opts.gait?.move || 0, step = Math.sin((opts.gait?.phase || 0) * Math.PI) * walk;
  const paired = anim?.kind === 'combat' && Number.isFinite(anim.hits?.[1])
    && (type === 'pistol' || DUAL_SWINGS.has(type));
  const calm = opts.calm || anim?.calm || opts.low || (paired && anim.low);
  const carry = calm ? 0 : step * (opts.gait?.run ? 0.23 : 0.13);
  if (paired && off && type !== 'pistol') return pairedOffMotion(type, anim, carry, calm);
  const grip = paired && type === 'pistol'
    ? pairedPistolMotion(id, anim, off, carry, calm, (off ? anim.ch.kick2 : anim.ch.release) || 0)
    : weaponMotion(id, type, opts, off, carry, calm);
  if (!off && CARRY_LIFT[type]) {
    // Hold dangling tools out from the hip. Let the animated cast take
    // over as the wrist rises, keeping its release point intact.
    const lift = CARRY_LIFT[type] * (1 - clamp(grip.raised));
    const x = Math.sin(grip.turn) * grip.length + lift * .38;
    const y = Math.cos(grip.turn) * grip.length - lift;
    grip.turn = Math.atan2(x, y);
    grip.length = Math.hypot(x, y);
  }
  if (type === 'pistol' || type === 'rifle') {
    // Keep light independent of the recoil curve, which lasts much longer.
    // Both hand markers are indexed by hand, even when the far hand leads.
    const age = anim?.kind === 'combat' ? anim.u - anim.hits?.[off ? 1 : 0] : -1;
    grip.flash = age >= 0 && !anim.calm && !opts.calm ? 1 - eased(age / (type === 'rifle' ? .07 : .105)) : 0;
    grip.quiet = calm;
  }
  if (type === 'rifle' && opts.scopeEye && !off) return grip;
  if (MOUTH[type] && anim?.look?.elevation && grip.raised > 0) {
    // Elevate the active arm and wrist together. Keep the opposite hand
    // in guard and the support hand attached to the same painted grip.
    const pitch = anim.look.elevation * grip.raised * (calm ? .38 : .75);
    grip.turn -= pitch * .32;
    grip.angle += pitch;
  }
  if (type === 'pistol') return grip;
  if (paired && anim.hits[1] - anim.hits[0] > .15 && type !== 'shuriken') {
    // Fold a spent blade or fist down beside the hip. Leave simultaneous
    // crossing cuts and off-hand leads on their authored guard paths.
    const dip = farReach(anim.u - anim.hits[1]) * (calm ? .65 : 1);
    const glove = type === 'claws' || type === 'knuckles' || type === 'monk_gloves';
    grip.turn -= (glove ? .33 : .12) * dip;
    grip.length += (glove ? 2.2 : 1.5) * dip;
    grip.angle += (SWEEPS.has(type) || type === 'dagger' ? .66 : .2) * dip;
  }
  return grip;
}

function weaponMotion(id, type, opts, off, carry, calm) {
  const ch = opts.anim?.ch, side = off ? -1 : 1;
  if (!off && opts.jobClass === 'swordsman' && (type === 'sword' || type === 'parang')) {
    return swordsmanBladeMotion(type, ch, carry, opts.swingK ?? -1);
  }
  const swing = opts.swingK >= 0 ? Math.sin(Math.PI * Math.min(opts.swingK, 1)) : 0;
  if (!off && HANGING_LOAD[type]) return handleMotion(type, opts.anim, carry, calm, swing);
  let raised = ch?.draw ?? swing;
  const recoil = (off ? ch?.kick2 : ch?.release) || 0;
  const since = opts.anim?.u - opts.anim?.hits?.[off ? 1 : 0];
  // Draw can linger in the blend back to idle or walking, after the shot
  // marker has gone. Only a pending release or a static preview can load ammo.
  const loading = !opts.anim || (opts.anim.kind === 'combat' && since < 0);
  if (off && type === 'pistol') return { turn: -.6 - carry, length: 9, angle: -.28, raised: 0, recoil: 0, facing: -1 };
  if (type === 'rifle' && opts.scopeEye && !off) return sniperMotion(id, opts, carry, calm);
  if (type === 'rifle' || type === 'pistol') {
    const rifle = type === 'rifle';
    const kick = recoil * (calm ? .38 : 1);
    // The wrist rises in a shallow arc. The whole paired grip follows
    // the same translation and tilt, easing home before the arm lowers.
    const arc = raised * (1 - raised) * (calm ? 0 : 1);
    const px = Math.sin(.5 + carry) * 10 * (1 - raised) + (rifle ? 11.35 : 14.25) * raised
      - (rifle ? 2.7 : 2.25) * kick - arc * 2;
    const py = Math.cos(.5 + carry) * 10 * (1 - raised) + (rifle ? .65 : 1.2) * raised
      - (rifle ? .45 : .95) * kick - arc * 3;
    const angle = -.22 * (1 - raised) + (rifle ? -.04 : .055) * raised - (rifle ? .095 : .18) * kick;
    return { turn: Math.atan2(px, py), length: Math.hypot(px, py), angle, raised, recoil };
  }
  if (LAUNCHERS.has(type)) {
    // The trigger hand extends the stock, holds its aim, then kicks back.
    // No drawn bowstring on a crossbow, even on an Archer's rig.
    const kick = type === 'crossbow' ? 2.8 : 2.1;
    const cock = type === 'crossbow' ? ch?.cock || 0 : 0;
    const load = type === 'crossbow' ? eased((raised - .36) / .36) : eased((raised - .18) / .32);
    return { turn: side * (0.5 + raised * 0.78 - recoil * 0.1 + carry * (1 - raised)),
      length: 10 + raised * 3.2 - recoil * kick, angle: -0.22 * (1 - raised) - recoil * (.18 + kick * .04) + cock * .4,
      raised, recoil, cock, support: type === 'rescue_hose' ? raised : 0, loaded: loading && recoil < .08 ? load : 0 };
  }
  if (BOWS.has(type)) {
    const draw = loading ? raised : 0;
    const handDraw = since >= 0 ? 1 - eased((since - .07) / .25) : draw;
    const quiet = calm || opts.anim?.low;
    const twang = !quiet && since > 0 ? Math.sin(since * 46) * 2.7 * clamp(1 - since / .23) : 0;
    raised = Math.max(raised, ch?.bowLift || 0);
    const bump = recoil * (quiet ? .42 : 1);
    const long = type === 'longbow';
    const x = 4.55 + raised * (long ? 11.25 : 9.75) + bump * (long ? 1.25 : -1.35);
    const y = 8.9 - raised * (long ? 9.35 : 7.1) - bump * .65;
    let angle = .3 * (1 - raised) - .12 * bump;
    if (long) {
      // Different silhouettes have different resting tilts. Bring the tips
      // into line, then roll the wrist through the string's first oscillation.
      const [u, v, u2, v2] = bowTips(id, type);
      const square = Math.atan2(u - u2, v2 - v) - paintPose(id, type)[3];
      const whip = quiet ? 0 : (ch?.whip || 0) * .46;
      angle = .3 * (1 - raised) + (square - .075) * raised + .085 * bump + whip;
    }
    return { turn: side * Math.atan2(x, y) + side * carry * (1 - raised), length: Math.hypot(x, y),
      angle, raised, recoil, draw, handDraw, twang, quiet,
      string: draw > .065 || (since >= 0 && since < .23),
      loaded: long ? eased((draw - .075) / .14) : eased((draw - .18) / .32) };
  }
  const casting = opts.anim?.weapon;
  if (opts.anim?.kind === 'combat') {
    const arc = OVERHEAD[opts.anim.id];
    if (!off && arc && HEAVY.has(type)) return overheadMotion(opts.anim, carry, calm, arc);
    if (!off && (type === 'spear' || type === 'longsword') && (opts.anim.id === 'thrust' || opts.anim.id === 'reach_thrust')) {
      return thrustMotion(opts.anim, carry, calm);
    }
    if (!off && SWEEPS.has(type)) return sweepMotion(type, ch, carry, calm);
    if (!off && THROWN.has(type)) return throwingMotion(type, ch, carry, calm);
    if (!off && (type === 'staff' || type === 'wand' || type === 'orb')) return spellMotion(type, ch, carry, calm);
    if (off && !id && opts.anim.id === 'coin_toss') {
      // The coin leaves from the far palm as the near hand flicks the cane.
      const toss = ch.strike2;
      return { turn: -.5 - carry * (1 - toss) + 2.42 * toss,
        length: 9 + (calm ? 5 : 9) * toss, angle: 0, raised: toss, recoil: 0 };
    }
    if (!off && (type === 'knuckles' || type === 'monk_gloves' || type === 'claws')) {
      // Bring the fist up into guard before the extension. The gauntlet
      // travels with the wrist instead of rotating like a slashing blade.
      const reach = ch.reach * (calm ? .55 : .82);
      const lift = clamp(-ch.sword * 2 + ch.strike);
      const x = 4.3 + 5.6 * ch.strike + reach;
      const y = 7.9 - (calm ? 4 : 7.8) * lift;
      return { turn: Math.atan2(x, y) + carry * (1 - lift), length: Math.hypot(x, y),
        angle: .52 * ch.strike + (calm ? 0 : ch.whip), raised: ch.strike, recoil: 0 };
    }
    if (type === 'dagger') {
      const aim = (off ? ch.strike2 : ch.strike) || 0;
      const reach = (off ? ch.reach2 : ch.reach) || 0;
      const trail = off ? opts.anim.trail2 : opts.anim.trail;
      const jab = trail?.kind === 'line';
      // Guard, extend and return at wrist height. The far hand crosses the
      // body's centre before its point reaches the target.
      const sweep = off ? -(ch.back || 0) : ch.sword || 0;
      const x = side * 4.3 + aim * (off ? 13.5 : 2.7) + reach * (calm ? 0.58 : 0.8);
      const y = 7.9 - aim * (jab ? 6.7 : 5.5) + (jab ? 0 : 2.9 * sweep);
      const angle = jab ? aim * 0.63 : aim * 0.24 + 0.74 * sweep;
      return { turn: Math.atan2(x, y), length: Math.hypot(x, y), angle, raised: aim, recoil: 0 };
    }
    if (!off && type === 'steering_wheel') {
      // Rotate the hands around the painted wheel hub, keeping the hub still.
      const angle = (ch.sword || 0) * (calm ? .31 : .58);
      const [x0, y0] = heldArtPoint(id, 0, 0, 0, .5, .5);
      const [dx, dy] = heldArtPoint(id, 0, 0, angle, .5, .5);
      const grip = Math.max(propBrace(opts.anim), eased(Math.abs(ch.sword || 0) * 1.45 + (ch.strike || 0)));
      const rest = .5 + carry * (1 - grip);
      const x = 9 * Math.sin(rest) + x0 - dx + grip * 6, y = 9 * Math.cos(rest) + y0 - dy - grip * 2;
      return { turn: Math.atan2(x, y), length: Math.hypot(x, y), angle, raised: grip, support: grip, recoil: 0 };
    }
    if (!off && type === 'wok') {
      const flip = (ch.sword || 0) * (calm ? .64 : 1);
      return { turn: .5 + flip * .98 + carry * (1 - ch.strike), length: 9 + ch.reach * .72,
        angle: -.45 * flip - .4 * ch.whip - carry * .35 * (1 - ch.strike), raised: ch.strike, recoil: 0 };
    }
    if (!off && type === 'folding_umbrella' && opts.anim.id === 'umbrella_jab') {
      const aim = ch.strike;
      const x = 4.3 + 2.9 * aim + ch.reach * (calm ? .5 : .78), y = 7.9 - 6.8 * aim;
      return { turn: Math.atan2(x, y), length: Math.hypot(x, y), angle: .91 * aim, raised: aim, recoil: 0 };
    }
    if (!off && type === 'barber_shears') {
      // Level the diagonal sticker before contact, then move the grip along
      // the thrust at one height until the shears start to lower again.
      const aim = ch.strike || 0;
      const x = 4.3 + 2.6 * aim + (ch.reach || 0) * (calm ? 0.54 : 0.72);
      const y = 7.9 - 6.8 * aim;
      return { turn: Math.atan2(x, y), length: Math.hypot(x, y), angle: .95 * aim, raised: aim, recoil: 0 };
    }
    const charge = ch.charge || 0, forward = ch.cast || 0;
    if (off && !id && (casting === 'wand' || casting === 'orb' || casting === 'staff')) {
      // Carry the cupping hand out of the charge as the spell leaves the main hand.
      const release = opts.anim.u - opts.anim.hits?.[0];
      const linger = Number.isFinite(release) ? 1 - eased((release + .04) / .135) : 1;
      const cup = charge * (1 - forward) * linger;
      return { turn: -.5 - carry + cup * (casting === 'staff' ? 1.15 : 1.85) - forward * .36,
        length: 9 + cup * 2 + forward * 1.1, angle: 0, raised: cup, recoil: 0 };
    }
    if (!off && TOOL_CAST[type]) {
      const [lift, tilt, extend, flick] = TOOL_CAST[type];
      const sway = calm ? .67 : 1;
      const raised = clamp(charge + forward);
      const support = ASSIST_GRIP[type] ? ch.strike2 : 0;
      return { turn: .54 + (lift * charge + extend * forward) * sway + carry * (1 - raised),
        length: 9 + (charge * .55 + forward * 5.1) * sway, angle: (tilt * charge + flick * forward) * sway,
        raised, support, recoil: 0 };
    }
    if (!off && type === 'flash_camera') {
      return { turn: .54 + charge * 2.18 + forward * .08 + carry * (1 - charge),
        length: 9 + charge * 2.2, angle: charge * .10 - forward * .15, raised: charge, support: ch.strike2, recoil: 0 };
    }
    if (!off && type === 'signal_paddle') {
      return { turn: .54 + charge * .50 + forward * .83 + carry * (1 - charge),
        length: 9 + charge * 1.5 + forward * 2.1, angle: charge * -.17 + forward * .57, raised: forward, recoil: 0 };
    }
    if (!off && type === 'parking_coupon_book') {
      return { turn: .54 - charge * .88 - forward * .08 + carry * (1 - charge),
        length: 9 + charge * 2.2, angle: charge * .12 - forward * .27, raised: charge, support: ch.strike2, pull: forward, recoil: 0 };
    }
    if (!off && (type === 'thread_spool' || type === 'workbook')) {
      return { turn: .54 + carry * (1 - charge) + charge * .48 + forward * .16, length: 9 + charge * 1.3,
        angle: charge * -.26 + forward * .18, raised: forward, support: ch.strike2, recoil: 0 };
    }
    if (off && !id && (casting === 'thread_spool' || casting === 'workbook')) {
      // The other wrist travels from here to the moving spool or page.
      return { turn: -.5 - carry, length: 9, angle: 0, raised: 0, recoil: 0 };
    }
    if (off && !id && casting === 'casting_rod') {
      const reach = ch.strike2 || 0;
      return { turn: -.50 + reach * 2.12 + (calm ? 0 : ch.back || 0),
        length: 9 + reach * 2.8, angle: 0, raised: reach, recoil: 0 };
    }
  }
  if (CASTERS.has(type)) {
    const cast = ch?.cast ?? swing, charge = ch?.charge || 0;
    return { turn: side * (0.54 - charge * 0.25 + cast * 0.98 + carry * (1 - cast)),
      length: 9 - charge * 1.3 + cast * 4.5, angle: cast * 0.65 - charge * 0.42, raised: cast, recoil: 0 };
  }
  const strike = (off ? ch?.strike2 : ch?.strike) ?? swing;
  const sweep = off ? -(ch?.back || 0) : (ch?.sword ?? swing * 1.2);
  const reach = (off ? ch?.reach2 : ch?.reach) || 0;
  const heavy = HEAVY.has(type), weight = heavy ? .78 : THRUST.has(type) ? .14 : .49;
  const over = calm ? 0 : (off ? ch?.whip2 : ch?.whip) || 0;
  const coil = Math.max(0, -sweep);
  const board = type === 'open_house_sign';
  if (!off && (board || type === 'service_spanner')) {
    // Raise the elbow out beside the face and keep it there as the wrist
    // starts forward. Returning to the hip here breaks the swing in two.
    const lift = Math.max(propBrace(opts.anim), eased(coil * 1.9), strike);
    const drive = clamp(sweep / (board ? 1.42 : 1.48));
    const sway = carry * (1 - lift), force = calm ? .7 : 1;
    const angle = (-.16 * lift + (board ? 1.06 : 1.25) * drive + .18 * over) * force - .35 * sway;
    return { turn: .5 + (.55 * lift + drive * (board ? .92 : .76)) * force + sway,
      length: 9 + (2 * lift * (1 - drive) + reach * .63 * drive) * force,
      angle: board ? Math.min(angle, .95 - Math.max(0, ch?.lean || 0)) : angle, raised: strike, recoil: 0 };
  }
  const angle = sweep * (type === 'toya' && sweep > 0 ? .49 : .76)
    + over * weight - carry * (heavy ? .7 : .35) * (1 - strike);
  return { turn: side * (0.50 + Math.max(-0.65, Math.min(1.35, sweep * 0.68)) + strike * .30 + carry * (1 - strike)),
    length: 9 + Math.max(-2.2, Math.min(7, reach * 0.63 - coil * (heavy ? 1.2 : .5))),
    angle, raised: strike, recoil: 0 };
}

// Bend the two painted limbs toward the drawing hand around a fixed grip.
// Their halves meet at y = 0. bowString projects the same shear onto each tip.
const LONG_BOW_FLEX = .105;
function paintFlexedBow(ctx, id, image, size, gripX, gripY, rotation, draw) {
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-size, side < 0 ? -size : -.25, size * 2, size + .25);
    ctx.clip();
    ctx.transform(1, 0, -side * LONG_BOW_FLEX * draw, 1, 0, 0);
    ctx.rotate(rotation);
    ctx.scale(-1, 1);
    clipPaintedString(ctx, id, 'longbow', size, gripX, gripY);
    ctx.drawImage(image, -gripX * size, -gripY * size, size, size);
    ctx.restore();
  }
}

/** Paint with the sticker's grip on the actual mitten. An unloaded image
 *  leaves the mitten empty until it decodes. */
export function drawHeldItem(ctx, id, hx, hy, angle = 0, { off = false, facing = off ? -1 : 1, finish, anim, motion, rodTip, weaponTint } = {}) {
  if (!id) return false;
  const image = itemIconImage(id);
  if (!image?.complete || !image.naturalWidth) return false;
  const type = weaponTypeOf(id), [size, gripX, gripY, rest] = paintPose(id, type);
  ctx.save();
  ctx.translate(hx, hy);
  if (facing !== 1) ctx.scale(facing, 1);
  // Keep the case lettering readable on both sides without reversing its swing.
  if (type === 'clipboard' && facing < 0) angle = -angle;
  const flex = type === 'longbow' && motion?.string && motion.draw > 0 && ctx.transform && ctx.clip && ctx.rect;
  // A borrowed sticker's metal tint is baked once (filteredart.js).
  const tint = weaponTint || image.tint;
  const tinted = filteredArt(image, tint), filter = tint && !tinted;
  const previousFilter = filter && ctx.filter;
  if (filter) ctx.filter = tint;
  if (flex) paintFlexedBow(ctx, id, tinted || image, size, gripX, gripY, rest + angle, motion.draw);
  ctx.rotate(rest + angle);
  // The inventory bows' string is on the right. In hand, the stave is
  // towards the foe and the string is drawn back on the player's side.
  if (BOWS.has(type)) {
    ctx.scale(-1, 1);
    if (!flex && motion?.string && ctx.rect && ctx.clip) clipPaintedString(ctx, id, type, size, gripX, gripY);
  }
  if (type === 'casting_rod' && !off && (rodTip || anim?.kind === 'combat')) {
    const base = heldArtId(id);
    const art = base === 'sig_datin_berang' ? DATIN_ROD_ART : base === 'rhu_surf_rod' ? RHU_ROD_ART : ROD_ART;
    drawCombatRod(ctx, tinted || image, art, size, gripX, gripY, (anim?.ch?.bend || 0) * (anim?.calm ? 0.12 : 0.32), rodTip);
  } else if (!flex) ctx.drawImage(tinted || image, -gripX * size, -gripY * size, size, size);
  if (filter) ctx.filter = previousFilter;
  if (type === 'rifle' && aworthy(id)) drawFarwatchLens(ctx, rest);
  const highlight = finish && aworthy(id) && AWORTHY_HIGHLIGHT[type];
  if (highlight) {
    const beat = anim?.hits?.[off ? 1 : 0];
    const strike = anim?.kind === 'combat' && Number.isFinite(beat) ? Math.max(0, 1 - Math.abs(anim.u - beat) * 9) : 0;
    drawGearFinish(ctx, finish, (highlight[0] - gripX) * size, (highlight[1] - gripY) * size,
      size * 0.20, off ? 1400 : 0, CASTERS.has(type) || BOWS.has(type) || type === 'crossbow', strike);
  }
  ctx.restore();
  return true;
}

// Farwatch's inventory painting has no lens. Keep this little navy and
// gold detail on the held sprite from idle through the entire motion.
function drawFarwatchLens(ctx, rest) {
  const [x, y, angle] = SCOPE_ART.aworthy_rifle;
  ctx.save();
  ctx.rotate(-rest);
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineCap = 'round';
  const stroke = (x1, y1, x2, y2, width, colour) => {
    ctx.strokeStyle = colour; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  };
  stroke(5, 1, 5, 4.3, 3.5, '#251a2b');
  stroke(5, 1, 5, 4, 1.9, '#bd6b29');
  stroke(.5, 0, 10.3, 0, 4.55, '#21172a');
  stroke(.5, -.35, 10.3, -.35, 2.65, '#564564');
  stroke(.5, -.88, 10.3, -.88, .83, '#eee1ff');
  for (const u of [0, 4.8, 10.5]) {
    stroke(u, -.95, u, .95, 3.4, '#241728');
    stroke(u, -.95, u, .95, 2.2, '#bc652a');
    stroke(u, -1.25, u, .43, 1.85, '#ffbe49');
    stroke(u, -1.4, u, -.65, 1.4, '#fff4b3');
  }
  stroke(-.6, -.44, -.6, .6, 1.62, '#372442');
  stroke(-.74, -.65, -.74, -.34, .84, '#9ae4ff');
  ctx.restore();
}

// Keep the rod, reel and guides, cutting the hanging line and hook during a cast.
// The cut and the anchor are measured on each 160px painting.
const ROD_ART = {
  tip: [144, 26],
  keep: [[0, 0], [160, 0], [160, 26], [134, 26], [119, 47], [94, 77], [98, 96], [110, 110], [110, 160], [0, 160]],
};
const RHU_ROD_ART = {
  tip: [139, 22],
  keep: [[0, 0], [160, 0], [160, 25], [131, 25], [110, 49], [91, 77], [103, 118], [103, 160], [0, 160]],
};
const DATIN_ROD_ART = {
  tip: [138, 27],
  keep: [[0, 0], [160, 0], [160, 25], [144, 25], [137, 29], [137, 41], [130, 52], [122, 64],
    [111, 76], [103, 88], [100, 96], [102, 103], [104, 111], [110, 116], [110, 160], [0, 160]],
};
function clipSlackLine(ctx, keep, size, gripX, gripY) {
  ctx.beginPath();
  for (const [i, [x, y]] of keep.entries()) {
    const px = (x / 160 - gripX) * size, py = (y / 160 - gripY) * size;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.clip();
}

// Keep the painted handle and bend only the upper shaft. The tip is sampled
// in the bent transform so the line stays on the last guide during the cast.
function drawCombatRod(ctx, image, art, size, gripX, gripY, bend, tip) {
  ctx.save();
  const dx = (art.tip[0] / 160 - gripX) * size, dy = (art.tip[1] / 160 - gripY) * size;
  const angle = Math.atan2(dy, dx), length = Math.hypot(dx, dy), joint = length * 0.56;
  const piece = (left, right) => {
    ctx.save();
    ctx.beginPath(); ctx.rect(left, -size, right - left, size * 2); ctx.clip();
    ctx.rotate(-angle);
    clipSlackLine(ctx, art.keep, size, gripX, gripY);
    ctx.drawImage(image, -gripX * size, -gripY * size, size, size);
    ctx.restore();
  };
  ctx.rotate(angle);
  if (Math.abs(bend) > 0.01 && ctx.transform) {
    piece(-size, joint + 0.35);
    // Shear the outer shaft around the split so every point on the seam stays put.
    ctx.transform(1, bend, 0, 1, 0, -bend * joint);
    piece(joint, size * 2);
  } else piece(-size, size * 2);
  if (tip && ctx.getTransform) heroCanvasPoint(ctx, length, 0, tip);
  ctx.restore();
}

/** A point on the item sticker in the same coordinates as its grip. */
export function heldArtPoint(id, hx, hy, angle, u, v, facing = 1) {
  const type = weaponTypeOf(id), [size, gripX, gripY, rest] = paintPose(id, type);
  if (type === 'clipboard' && facing < 0) angle = -angle;
  const dx = (u - gripX) * size * (BOWS.has(type) ? -1 : 1), dy = (v - gripY) * size;
  const c = Math.cos(rest + angle), s = Math.sin(rest + angle);
  return [hx + facing * (dx * c - dy * s), hy + dx * s + dy * c];
}

// The striking edge in sticker coordinates. Most blades run diagonally
// from the lower left grip. Some tier paintings reverse that diagonal.
const IMPACT_EDGE = {
  knuckles: [.77, .39], monk_gloves: [.74, .34], claws: [.81, .21],
  fan: [.50, .16], whip: [.74, .27], mace: [.72, .23], warhammer: [.72, .23],
  battleaxe: [.73, .22], halberd: [.78, .20], spear: [.88, .12], toya: [.88, .12],
  wok: [.66, .42], steering_wheel: [.85, .48], open_house_sign: [.72, .28], service_spanner: [.69, .26],
  queue_stanchion: [.35, .87], clipboard: [.50, .81], delivery_bag: [.51, .74],
  durian_crate: [.50, .76], salvage_sack: [.50, .77], kettlebell: [.50, .74],
};
const BLADE_EDGE = [.82, .18];
export function heldImpactPoint(id, hx, hy, angle, facing) {
  const type = weaponTypeOf(id);
  const [, , , rest, edge] = paintPose(id, type);
  if (edge) return heldArtPoint(id, hx, hy, angle, ...edge, facing);
  const [u, v] = IMPACT_EDGE[type] || BLADE_EDGE;
  const reversed = rest > Math.PI / 2;
  return heldArtPoint(id, hx, hy, angle, reversed ? 1 - u : u, reversed ? 1 - v : v, facing);
}

const aimPoint = (id, hx, hy, angle, [u, v]) => heldArtPoint(id, hx, hy, angle, u, v);

export function hoseNozzlePoint(id, hx, hy, angle) {
  return aimPoint(id, hx, hy, angle, SIGNATURE_MOUTH[heldArtId(id)] ?? [.91, .31]);
}

function bowString(id, type, hx, hy, angle, draw = 0, twang = 0) {
  const [u, v, u2, v2] = bowTips(id, type);
  const top = heldArtPoint(id, hx, hy, angle, u, v);
  const bottom = heldArtPoint(id, hx, hy, angle, u2, v2);
  const long = type === 'longbow';
  const shaft = long ? Math.atan2(top[0] - bottom[0], bottom[1] - top[1]) : angle * .35 - .13;
  if (long) {
    top[0] -= Math.abs(top[1] - hy) * LONG_BOW_FLEX * draw;
    bottom[0] -= Math.abs(bottom[1] - hy) * LONG_BOW_FLEX * draw;
  }
  const dx = Math.cos(shaft), dy = Math.sin(shaft);
  const pull = draw * (long ? 13.5 : 8) - twang;
  return [top, bottom, [(top[0] + bottom[0]) / 2 - pull * dx, (top[1] + bottom[1]) / 2 - pull * dy], [dx, dy]];
}

// Leave both limb tips intact. The thin cut removes the sticker's painted
// resting string as the animated one bows back and springs into place.
function clipPaintedString(ctx, id, type, size, gripX, gripY) {
  const [u, v, u2, v2] = bowTips(id, type);
  const dx = (u2 - u) * size, dy = (v2 - v) * size;
  const x = (u - gripX) * size + dx * .06, y = (v - gripY) * size + dy * .06;
  const bx = x + dx * .88, by = y + dy * .88;
  const width = .85 / Math.hypot(dx, dy), nx = -dy * width, ny = dx * width;
  ctx.beginPath();
  ctx.rect(-gripX * size, -gripY * size, size, size);
  ctx.moveTo(x + nx, y + ny); ctx.lineTo(bx + nx, by + ny);
  ctx.lineTo(bx - nx, by - ny); ctx.lineTo(x - nx, y - ny); ctx.closePath();
  ctx.clip('evenodd');
}

function paintAmmo(ctx, from, tip, alpha, long = false) {
  if (!(alpha > .02)) return;
  const dx = tip[0] - from[0], dy = tip[1] - from[1];
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(from[0], from[1]); ctx.rotate(Math.atan2(dy, dx));
  const length = Math.hypot(dx, dy);
  if (long) {
    // Keep a fine light shaft readable against both foliage and the sleeves.
    ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(length - 2, 0);
    ctx.strokeStyle = '#2d2a4a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#ffdb92'; ctx.lineWidth = .9; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(length, 0); ctx.lineTo(length - 4.6, -2);
    ctx.lineTo(length - 3.6, 0); ctx.lineTo(length - 4.6, 2); ctx.closePath();
    ctx.strokeStyle = '#2b2847'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#fff6d8'; ctx.fill();
    ctx.fillStyle = '#f06b43';
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(0, 2 * side);
      ctx.lineTo(4.5, 2 * side); ctx.lineTo(7, 0); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    return;
  }
  ctx.strokeStyle = '#a06e40'; ctx.fillStyle = '#ffedbb'; ctx.lineWidth = 0.95;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(length, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(length + 2.7, 0); ctx.lineTo(length - 1.5, -1.6);
  ctx.lineTo(length - 1.5, 1.6); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function bowTip(type, nock, [dx, dy]) {
  const length = type === 'longbow' ? 30 : 20;
  return [nock[0] + dx * length, nock[1] + dy * length];
}

/** The flight starts at the same point as the painted light or arrowhead.
 *  The string has already sprung forward on the first frame without ammo,
 *  so use its full draw for the departing arrow. */
export function heldReleasePoint(id, hx, hy, motion) {
  const type = weaponTypeOf(id), { angle, facing = 1 } = motion;
  if (MOUTH[type]) {
    const [u, v] = SIGNATURE_MOUTH[heldArtId(id)] ?? (aworthy(id) ? AWORTHY_MOUTH[type] : MOUTH[type]);
    return heldArtPoint(id, hx, hy, angle, u, v, facing);
  }
  if (BOWS.has(type)) {
    const [, , nock, direction] = bowString(id, type, hx, hy, angle, 1);
    return bowTip(type, nock, direction);
  }
  if (type === 'crossbow') return aimPoint(id, hx, hy, angle, aworthy(id) ? [.2, .65] : [.77, .32]);
  if (SPELL_TIP[type]) return aimPoint(id, hx, hy, angle, aworthy(id) ? AWORTHY_HIGHLIGHT[type] : SPELL_TIP[type]);
  if (type === 'chakram') return aimPoint(id, hx, hy, angle, [.5, .5]);
  return THROWN.has(type) ? [hx, hy] : null;
}

/** Loaded ammunition and muzzle light follow the actual weapon's hand. */
export function drawHeldCue(ctx, id, hx, hy, motion, releasing = false) {
  const type = weaponTypeOf(id), { recoil, angle, facing = 1, loaded } = motion;
  if (BOWS.has(type) && motion.string) {
    const [top, bottom, nock, [dx, dy]] = bowString(id, type, hx, hy, angle, motion.draw, motion.twang);
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(...top); ctx.lineTo(...nock); ctx.lineTo(...bottom);
    if (!motion.quiet) { ctx.strokeStyle = '#22304A'; ctx.lineWidth = 1.6; ctx.stroke(); }
    ctx.strokeStyle = '#f6e8c5'; ctx.lineWidth = .8; ctx.stroke();
    ctx.restore();
    paintAmmo(ctx, nock, bowTip(type, nock, [dx, dy]), loaded, type === 'longbow');
  } else if (type === 'crossbow' && loaded > .02) {
    const branded = aworthy(id);
    const start = aimPoint(id, hx, hy, angle, branded ? [.66, .48] : [.41, .64]);
    paintAmmo(ctx, start, heldReleasePoint(id, hx, hy, motion), loaded);
  } else if (MOUTH[type] && (releasing || (motion.flash ?? recoil) > .05) && facing > .1) {
    const [x, y] = heldReleasePoint(id, hx, hy, motion);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(y - hy, x - hx));
    ctx.globalAlpha *= releasing ? 1 : (motion.flash ?? recoil);
    if (type === 'pistol' || type === 'rifle') {
      const size = type === 'rifle' ? 1.12 : .68;
      ctx.scale(size, size);
      if (!motion.quiet) fxGlow(ctx, 2, 0, 13, 7, '#ffb755', .62);
      ctx.fillStyle = '#ffad4f';
      ctx.beginPath();
      ctx.moveTo(-.5, -1); ctx.lineTo(5, -2.8); ctx.lineTo(4, -1);
      ctx.lineTo(12, -.25); ctx.lineTo(4.5, .9); ctx.lineTo(6, 2.4);
      ctx.lineTo(-.5, 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fffbe0';
      ctx.beginPath(); ctx.ellipse(3, 0, 4.7, 1.08, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }
    ctx.fillStyle = '#f7bd60';
    ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(6, -3.5); ctx.lineTo(10, -0.5);
    ctx.lineTo(6, 2.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff4d0';
    ctx.beginPath(); ctx.ellipse(2.8, 0, 3.6, 1.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}
