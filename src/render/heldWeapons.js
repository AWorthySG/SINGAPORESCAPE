import { NEIGHBOURHOOD_PROFESSIONS } from '../data/neighbourhoodProfessions.js';
import { weaponTypeOf } from '../data/classes.js';
import { ITEMS, TWO_HANDED_TYPES } from '../data/items.js';
import { itemIconImage } from './icons.js';
import { filteredArt } from './filteredart.js';
import { drawGearFinish } from './gearFinish.js';
import { heroCanvasPoint } from './actorlight.js';

// Size and grip point of the painted item sticker, then the rotation that
// puts the art in its guard pose. Aiming straight along a crossbow's stock
// uses a different baseline from raising the vertical limb of a bow.
const STANDARD = [32, 0.28, 0.75, 0.19];
const SHORT_HILT = [32, 0.265, 0.689, 0.19];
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
  steering_wheel: [25, .21, .79, -.16], barber_shears: [27, .24, .74, -.16], flower_basket: [25, .52, .15, 0], rescue_net: [35, .19, .81, -.06],
  selfie_stick: [33, .2, .82, -.06], calculator: [22, .5, .86, 0],
  open_house_sign: [34, .2, .82, -.06], laser_pointer: [24, .24, .78, .1],
  laptop: [24, .5, .86, 0], kettlebell: [24, .5, .2, 0],
  flash_camera: [26, .22, .70, 0], signal_paddle: [28, .49, .85, .07], parking_coupon_book: [24, .19, .75, -.12],
  queue_stanchion: [31, .35, .24, 0], durian_crate: [27, .50, .14, -.08], salvage_sack: [26, .54, .33, -.08],
  emcee_microphone: [24, .40, .70, .09], pearl_shaker: [23, .48, .55, 0], kopi_sock: [26, .29, .72, .12],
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
  '2h_sword': [38, .72, .23, Math.PI + .14],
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
  rifle: [42, .37, .49, .74],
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
const CASTERS = new Set(['staff', 'wand', 'orb', 'censer', 'thread_spool', 'workbook', 'first_aid_kit', 'flower_basket', 'calculator', 'laser_pointer', 'laptop']);
for (const { weapon, style } of NEIGHBOURHOOD_PROFESSIONS) if (style !== 'melee') CASTERS.add(weapon);
const THROWN = new Set(['shuriken', 'chakram']);
const DUAL_SWINGS = new Set(['dagger', 'scimitar', 'parang', 'kerambit', 'knuckles', 'monk_gloves', 'claws', 'shuriken']);
const HEAVY = new Set(['battleaxe', 'warhammer', '2h_sword', 'halberd', 'mace', 'kettlebell']);
const THRUST = new Set(['spear', 'longsword', 'toya']);
const MOUTH = { pistol: [0.89, 0.31], rifle: [0.94, 0.16], service_carbine: [.95, .23] };
const AWORTHY_MOUTH = { pistol: [.92, .19], rifle: [.94, .07], service_carbine: MOUTH.service_carbine };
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
  selfie_stick: [.78, .24], calculator: [.5, .3], laptop: [.5, .3], kettlebell: [.42, .6],
  kopi_sock: [.70, .36], signal_paddle: [.56, .31], queue_stanchion: [.34, .23], durian_crate: [.52, .43],
  emcee_microphone: [.59, .27], parking_coupon_book: [.63, .31], salvage_sack: [.47, .31],
  flash_camera: [.52, .30], pearl_shaker: [.54, .30], karaoke_remote: [.52, .26],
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
  if (type === 'rifle') return aimPoint(id, hx, hy, motion.angle, aworthy(id) ? [.61, .31] : [.59, .43]);
  if (type === 'service_carbine') {
    const foregrip = heldArtId(id) === 'sig_sergeant_ketam_ns_regular' ? [.76, .31] : [.64, .43];
    return aimPoint(id, hx, hy, motion.angle, foregrip);
  }
  return [hx - 4 * Math.cos(motion.angle) - 3 * Math.sin(motion.angle), hy - 4 * Math.sin(motion.angle) + 3 * Math.cos(motion.angle)];
}

// Free-hand contact on the front of the camera or the perforated page.
// These poses use the free hand only during their action, without making the items two-handed.
export function professionSupportPoint(id, hx, hy, motion) {
  if (weaponTypeOf(id) !== 'parking_coupon_book') return heldArtPoint(id, hx, hy, motion.angle, .82, .79);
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

// Lift beside the helmet, drive the head down past the shield, then settle
// back into the same grip as the idle pose. Only the wrist follows this arc.
function paladinMaceMotion(anim, carry, calm) {
  const hit = anim.hits[0], u = anim.u;
  const drop = eased((u - hit + .09) / .10);
  const lift = eased(u / (hit - .09)) * (1 - drop);
  const drive = drop * (1 - eased((u - hit - .14) / (.86 - hit)));
  const weight = calm ? .62 : 1;
  const follow = calm ? 0 : anim.ch.whip || 0;
  const sway = carry * (1 - lift - drive);
  return {
    turn: .50 + weight * (2.05 * lift + .92 * drive) - follow + sway,
    length: 9 + weight * (1.8 * lift + 5.4 * drive),
    angle: weight * (-.94 * lift + 1.12 * drive) + follow - .7 * sway,
    raised: drive, recoil: 0,
  };
}

// Turn the far painting through a narrow profile without ever scaling it
// to zero. Otherwise a sampled frame can make the whole weapon disappear.
function offhandFacing(amount) {
  const face = 2 * eased(amount) - 1;
  return face < 0 ? Math.min(-.45, face) : Math.max(.45, face);
}

// Follow the second contact of the clip, including combos where the far
// hand leads. The mascot's far shoulder is about 12 units behind centre.
function pairedOffMotion(type, anim, carry, calm) {
  const hit = anim.hits[1], u = anim.u, ch = anim.ch;
  const sweep = -(ch.back || 0) / 1.35;
  const wind = clamp(-sweep);
  const jab = anim.trail2?.kind === 'line' || type === 'knuckles' || type === 'monk_gloves';
  const extend = eased((u - hit + .17) / .16) * (1 - eased((u - hit - .05) / Math.min(.25, .95 - hit)));
  const drive = extend * (calm ? .78 : 1);
  const x = -4.3 - carry * 5 * (1 - extend) - 4 * wind
    + drive * (21 + Math.max(0, ch.reach2 || 0) * .55);
  // Keep the crossing hand below the main weapon during simultaneous cuts.
  const y = 7.9 - wind * (calm ? 4 : 9) - drive * (jab ? 5 : 3.3)
    - (calm ? 0 : 4 * Math.sin(extend * Math.PI));
  const angle = jab ? .56 * drive : .58 * sweep + (calm ? 0 : ch.whip2 || 0);
  return { turn: Math.atan2(x, y), length: Math.hypot(x, y), angle,
    raised: extend, recoil: 0, facing: offhandFacing(extend * 1.6) };
}

/** The arm and pictured item respond to the actual weapon's animation clip. */
export function heldMotion(id, opts, hand = 'main') {
  const type = weaponTypeOf(id), ch = opts.anim?.ch;
  const off = hand === 'off', side = off ? -1 : 1;
  const walk = opts.gait?.move || 0, step = Math.sin((opts.gait?.phase || 0) * Math.PI) * walk;
  const calm = opts.calm || opts.anim?.calm || opts.low;
  const carry = calm ? 0 : step * (opts.gait?.run ? 0.23 : 0.13);
  if (!off && opts.jobClass === 'swordsman' && (type === 'sword' || type === 'parang')) {
    return swordsmanBladeMotion(type, ch, carry, opts.swingK ?? -1);
  }
  const swing = opts.swingK >= 0 ? Math.sin(Math.PI * Math.min(opts.swingK, 1)) : 0;
  let raised = ch?.draw ?? swing;
  const recoil = (off ? ch?.kick2 : ch?.release) || 0;
  const since = opts.anim?.u - opts.anim?.hits?.[off ? 1 : 0];
  if (off && type === 'pistol') {
    // The far pistol turns independently, starting to aim before its own
    // shot. The sticker passes through edge-on as it turns towards the foe.
    raised = Number.isFinite(since) ? eased((since + 0.2) / 0.2) * (1 - eased((since - 0.08) / 0.2)) : recoil;
    return { turn: -0.6 + raised * 2.2 - recoil * 0.18, length: 9 + raised * (calm ? 5 : 9) - recoil * 2.5,
      angle: -0.28 * (1 - raised) - recoil * 0.3, raised, recoil, facing: offhandFacing(raised) };
  }
  if (LAUNCHERS.has(type)) {
    // The trigger hand extends the stock, holds its aim, then kicks back.
    // No drawn bowstring on a crossbow, even on an Archer's rig.
    const kick = type === 'rifle' ? 3.7 : type === 'crossbow' ? 2.8 : 2.1;
    const cock = type === 'crossbow' ? ch?.cock || 0 : 0;
    const load = type === 'crossbow' ? eased((raised - .36) / .36) : eased((raised - .18) / .32);
    return { turn: side * (0.5 + raised * 0.78 - recoil * 0.1 + carry * (1 - raised)),
      length: 10 + raised * 3.2 - recoil * kick, angle: -0.22 * (1 - raised) - recoil * (.18 + kick * .04) + cock * .4,
      raised, recoil, cock, loaded: !(since >= 0) && recoil < .08 ? load : 0 };
  }
  if (BOWS.has(type)) {
    const draw = since >= 0 ? 0 : raised;
    const handDraw = since >= 0 ? 1 - eased((since - .07) / .25) : draw;
    const quiet = calm || opts.anim?.low;
    const twang = !quiet && since > 0 ? Math.sin(since * 46) * 2.7 * clamp(1 - since / .23) : 0;
    raised = Math.max(raised, ch?.bowLift || 0);
    const bump = recoil * (quiet ? .42 : 1);
    const x = 4.55 + raised * 9.75 - bump * 1.35;
    const y = 8.9 - raised * 7.1 - bump * .65;
    return { turn: side * Math.atan2(x, y) + side * carry * (1 - raised), length: Math.hypot(x, y),
      angle: .3 * (1 - raised) - .12 * bump, raised, recoil, draw, handDraw, twang, quiet,
      string: draw > .065 || (since >= 0 && since < .23), loaded: eased((draw - .18) / .32) };
  }
  const casting = opts.anim?.weapon;
  if (opts.anim?.kind === 'combat') {
    if (!off && type === 'mace' && opts.jobClass === 'paladin' && opts.anim.id === 'smash_light') {
      return paladinMaceMotion(opts.anim, carry, calm);
    }
    if (off && DUAL_SWINGS.has(type) && Number.isFinite(opts.anim.hits?.[1])) {
      return pairedOffMotion(type, opts.anim, carry, calm);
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
      const linger = Number.isFinite(release) ? 1 - eased((release + .04) / .16) : 1;
      const cup = charge * (1 - forward) * linger;
      return { turn: -.5 - carry + cup * (casting === 'staff' ? 1.15 : 1.85) - forward * .36,
        length: 9 + cup * 2 + forward * 1.1, angle: 0, raised: cup, recoil: 0 };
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
      return { turn: .54 - charge * 1.58 - forward * .08 + carry * (1 - charge),
        length: 9 + charge * 2.2, angle: charge * .12 - forward * .27, raised: charge, support: ch.strike2, pull: forward, recoil: 0 };
    }
    if (!off && (type === 'thread_spool' || type === 'workbook')) {
      return { turn: 0.48 + charge * 0.48 + forward * 0.16, length: 9 + charge * 1.3,
        angle: charge * -0.26 + forward * 0.18, raised: forward, recoil: 0 };
    }
    if (off && !id && (casting === 'thread_spool' || casting === 'workbook' || casting === 'casting_rod')) {
      const reach = ch.strike2 || 0;
      const reel = casting === 'casting_rod';
      return { turn: -0.50 + reach * (reel ? 2.12 : 2.60) + (calm ? 0 : ch.back || 0),
        length: 9 + reach * (reel ? 2.8 : 5.3), angle: 0, raised: reach, recoil: 0 };
    }
  }
  if (CASTERS.has(type)) {
    const cast = ch?.cast ?? swing, charge = ch?.charge || 0;
    return { turn: side * (0.54 - charge * 0.25 + cast * 0.98 + carry * (1 - cast)),
      length: 9 - charge * 1.3 + cast * 4.5, angle: cast * 0.65 - charge * 0.42, raised: cast, recoil: 0 };
  }
  const strike = (off ? ch?.strike2 : ch?.strike) ?? swing;
  const sweep = off ? -(ch?.back || 0) : (ch?.sword || swing * 1.2);
  const reach = (off ? ch?.reach2 : ch?.reach) || 0;
  const heavy = HEAVY.has(type), weight = heavy ? .78 : THRUST.has(type) ? .14 : .49;
  const over = calm ? 0 : (off ? ch?.whip2 : ch?.whip) || 0;
  const coil = Math.max(0, -sweep);
  return { turn: side * (0.50 + Math.max(-0.65, Math.min(1.35, sweep * 0.68)) + strike * 0.30 + carry * (1 - strike)),
    length: 9 + Math.max(-2.2, Math.min(7, reach * 0.63 - coil * (heavy ? 1.2 : .5))),
    angle: sweep * 0.76 + over * weight - carry * (heavy ? .7 : .35) * (1 - strike), raised: strike, recoil: 0 };
}

/** Paint with the sticker's grip on the actual mitten. An unloaded image
 *  leaves the mitten empty until it decodes. */
export function drawHeldItem(ctx, id, hx, hy, angle = 0, { off = false, facing = off ? -1 : 1, finish, anim, motion, rodTip } = {}) {
  if (!id) return false;
  const image = itemIconImage(id);
  if (!image?.complete || !image.naturalWidth) return false;
  const type = weaponTypeOf(id), [size, gripX, gripY, rest] = paintPose(id, type);
  ctx.save();
  ctx.translate(hx, hy);
  if (facing !== 1) ctx.scale(facing, 1);
  ctx.rotate(rest + angle);
  // The inventory bows' string is on the right. In hand, the stave is
  // towards the foe and the string is drawn back on the player's side.
  if (BOWS.has(type)) {
    ctx.scale(-1, 1);
    if (motion?.string && ctx.rect && ctx.clip) clipPaintedString(ctx, id, type, size, gripX, gripY);
  }
  // A borrowed sticker's metal tint is baked once (filteredart.js): a filter
  // set on the screen's canvas for every frame's swing restyled the page.
  const tinted = filteredArt(image, image.tint), filter = image.tint && !tinted;
  if (filter) { ctx.save(); ctx.filter = image.tint; }
  if (type === 'casting_rod' && !off && (rodTip || anim?.kind === 'combat')) {
    const base = heldArtId(id);
    const art = base === 'sig_datin_berang' ? DATIN_ROD_ART : base === 'rhu_surf_rod' ? RHU_ROD_ART : ROD_ART;
    drawCombatRod(ctx, tinted || image, art, size, gripX, gripY, (anim?.ch?.bend || 0) * (anim?.calm ? 0.12 : 0.32), rodTip);
  } else ctx.drawImage(tinted || image, -gripX * size, -gripY * size, size, size);
  if (filter) ctx.restore();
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
  const dx = (u - gripX) * size * (BOWS.has(type) ? -1 : 1), dy = (v - gripY) * size;
  const c = Math.cos(rest + angle), s = Math.sin(rest + angle);
  return [hx + facing * (dx * c - dy * s), hy + dx * s + dy * c];
}

const aimPoint = (id, hx, hy, angle, [u, v]) => heldArtPoint(id, hx, hy, angle, u, v);

export function hoseNozzlePoint(id, hx, hy, angle) {
  return aimPoint(id, hx, hy, SIGNATURE_MOUTH[heldArtId(id)] ?? [.91, .31]);
}

function bowString(id, type, hx, hy, angle, draw = 0, twang = 0) {
  const [u, v, u2, v2] = bowTips(id, type);
  const top = heldArtPoint(id, hx, hy, angle, u, v);
  const bottom = heldArtPoint(id, hx, hy, angle, u2, v2);
  const shaft = angle * .35 - .13;
  const dx = Math.cos(shaft), dy = Math.sin(shaft);
  const pull = draw * (type === 'longbow' ? 10 : 8) - twang;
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

function paintAmmo(ctx, from, tip, alpha) {
  if (!(alpha > .02)) return;
  const dx = tip[0] - from[0], dy = tip[1] - from[1];
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(from[0], from[1]); ctx.rotate(Math.atan2(dy, dx));
  const length = Math.hypot(dx, dy);
  ctx.strokeStyle = '#a06e40'; ctx.fillStyle = '#ffedbb'; ctx.lineWidth = 0.95;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(length, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(length + 2.7, 0); ctx.lineTo(length - 1.5, -1.6);
  ctx.lineTo(length - 1.5, 1.6); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** Loaded ammunition and muzzle light follow the actual weapon's hand. */
export function drawHeldCue(ctx, id, hx, hy, motion) {
  const type = weaponTypeOf(id), { recoil, angle, facing = 1, loaded } = motion;
  if (BOWS.has(type) && motion.string) {
    const [top, bottom, nock, [dx, dy]] = bowString(id, type, hx, hy, angle, motion.draw, motion.twang);
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(...top); ctx.lineTo(...nock); ctx.lineTo(...bottom);
    if (!motion.quiet) { ctx.strokeStyle = '#352b23'; ctx.lineWidth = 1.6; ctx.stroke(); }
    ctx.strokeStyle = '#f6e8c5'; ctx.lineWidth = .8; ctx.stroke();
    ctx.restore();
    const length = type === 'longbow' ? 23 : 20;
    paintAmmo(ctx, nock, [nock[0] + dx * length, nock[1] + dy * length], loaded);
  } else if (type === 'crossbow' && loaded > .02) {
    const branded = aworthy(id);
    const start = aimPoint(id, hx, hy, angle, branded ? [.66, .48] : [.41, .64]);
    const tip = aimPoint(id, hx, hy, angle, branded ? [.2, .65] : [.77, .32]);
    paintAmmo(ctx, start, tip, loaded);
  } else if (MOUTH[type] && recoil > 0.05 && facing > 0.1) {
    const [u, v] = SIGNATURE_MOUTH[heldArtId(id)] ?? (aworthy(id) ? AWORTHY_MOUTH[type] : MOUTH[type]);
    const [x, y] = heldArtPoint(id, hx, hy, angle, u, v, facing);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(y - hy, x - hx));
    ctx.globalAlpha *= recoil;
    ctx.fillStyle = '#f7bd60';
    ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(6, -3.5); ctx.lineTo(10, -0.5);
    ctx.lineTo(6, 2.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff4d0';
    ctx.beginPath(); ctx.ellipse(2.8, 0, 3.6, 1.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}
