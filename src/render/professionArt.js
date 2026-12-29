import { NEIGHBOURHOOD_PROFESSIONS } from '../data/neighbourhoodProfessions.js';
import { classArtRevision } from '../data/classRoster.js';
import { weaponTypeOf } from '../data/classes.js';
import { heroCanvasPoint } from './actorlight.js';
import { drawPictureTool } from './heroanim.js';
import { heroLit } from './herolight.js';
import { drawHeldCue, drawHeldItem, equippedOffhand, heldMotion, heldReleasePoint, hoseNozzlePoint } from './heldWeapons.js';
import { heroCarry, heroWalk } from './motionkit.js';

// [elbow x, elbow y, grip x, grip y] in the original cutout. The sleeve and
// equipped tool turn through one transform about that painted elbow.
const GRIPS = {
  hawker: [[.9154, .5809, .9185, .6851], [.279, .5831, .3166, .6785]],
  fisher: [[.8701, .5885, .8701, .6802], [.2749, .5928, .3202, .6823]],
  tailor: [[.9104, .5915, .8996, .6851], [.2043, .5872, .2545, .6894]],
  delivery_rider: [[.917, .639, .917, .705], [.198, .641, .236, .722]],
  tuition_teacher: [[.873, .651, .889, .718], [.218, .651, .222, .72]],
  civil_servant: [[.9253, .6407, .9039, .7166], [.1708, .6386, .2349, .7187]],
  policeman: [[.8571, .6064, .9133, .7033], [.2092, .5962, .2041, .7062]],
  ns_regular: [[.8579, .6047, .8992, .7013], [.199, .6091, .1886, .7028]],
  unemployed: [[.8586, .6202, .9116, .7023], [.2121, .6085, .2096, .7023]],
  firefighter: [[.8616, .5831, .9112, .6705], [.1279, .5974, .0914, .6662]],
  staff_nurse: [[.8564, .5635, .9244, .6547], [.2141, .5665, .1209, .6547]],
  estate_technician: [[.8564, .5745, .9060, .6657], [.1749, .5760, .0992, .6657]],
  bus_captain: [[.8713, .6026, .9072, .6854], [.1677, .6076, .1467, .6854]],
  grab_driver: [[.844, .625, .905, .711], [.156, .625, .095, .711]],
  barber: [[.8784, .6003, .9058, .6891], [.1945, .6020, .1733, .6826]],
  florist: [[.8892, .5767, .9119, .6565], [.2557, .5863, .2244, .6597]],
  wildlife_rescuer: [[.8832, .5814, .9251, .6619], [.1826, .5845, .1377, .6603]],
  // The six job send-ups' paintings (the owner's December 2026 delivery): the mittens float
  // beside the body, so each grip is the mitten's middle and the elbow sits just inside it.
  social_influencer: [[.8798, .6503, .9178, .6894], [.1031, .6520, .0652, .6910]],
  financial_advisor: [[.8899, .6549, .9272, .6940], [.1119, .6555, .0746, .6945]],
  property_agent: [[.8865, .6495, .9240, .6886], [.1072, .6502, .0697, .6893]],
  middle_manager: [[.8734, .6518, .9114, .6908], [.1102, .6532, .0722, .6923]],
  startup_founder: [[.8892, .6549, .9274, .6940], [.1028, .6551, .0646, .6942]],
  personal_trainer: [[.8830, .6723, .9199, .7113], [.1076, .6746, .0707, .7136]],
};
// Mascot bodies animate with the equipped arms and feet. On older render
// paths these classes use the shared fallback rig for their combat style.
const FALLBACK = Object.fromEntries(NEIGHBOURHOOD_PROFESSIONS.map(({ id, style }) =>
  [id, { melee: 'property_agent', ranged: 'startup_founder', magic: 'middle_manager' }[style]]));
export const PROFESSION_RIG_CLASSES = [...Object.keys(GRIPS), ...Object.keys(FALLBACK)];
export const PROFESSION_RIG_PARTS = ['body', 'head', 'near', 'far', 'left', 'right'];
// Version repainted layers alongside the class portrait so the cache loads
// the matching outfit for returning players.
const OUTFIT_REVISIONS = {
  fisher: { query: '?v=shorts-slippers', parts: new Set(['body', 'left', 'right']) },
  tuition_teacher: { query: '?v=study-look' },
  delivery_rider: { query: '?v=green-uniform' },
  civil_servant: { query: '?v=pap-shirt', parts: new Set() },
  startup_founder: { query: '?v=grey-hoodie' },
};
export function professionArtRevision(id, part) {
  if (part === 'head' && (id === 'bus_captain' || id === 'delivery_rider' || id === 'grab_driver')) return '?v=' + classArtRevision(id);
  const outfit = OUTFIT_REVISIONS[id];
  return outfit && (!part || !outfit.parts || outfit.parts.has(part)) ? outfit.query : '';
}

export function professionRigSrc(id, part) {
  id = FALLBACK[id] || id;
  return `assets/creatures/hero/rig/${id}-${part}.webp${professionArtRevision(id, part)}`;
}
// The legacy rig and the mascot have different chest anchors for the same patch.
export const FISHER_VEST_ART = 'assets/icons/fisher-vest-patch.webp';
const FISHER_VEST_PATCH = { x: .29, y: .52, w: .43, h: .102 };
let vestLogo;

export function drawFisherVest(ctx, x, y, w, h, face, patch = FISHER_VEST_PATCH) {
  if (typeof Image === 'undefined') return;
  if (!vestLogo) {
    vestLogo = new Image();
    vestLogo.src = FISHER_VEST_ART;
  }
  if (!vestLogo.complete || !vestLogo.naturalWidth) return;
  const width = w * patch.w, height = h * patch.h;
  ctx.save();
  ctx.translate(x + w * patch.x + width / 2, y + h * patch.y + height / 2);
  // The fabric follows the body's turn. Keep the lettering readable on it.
  ctx.scale(face < 0 ? -1 : 1, 1);
  ctx.drawImage(heroLit(vestLogo), -width / 2, -height / 2, width, height);
  ctx.restore();
}
export const CIVIL_SERVANT_SHIRT_ART = 'assets/icons/civil-servant-pap.webp';
let shirtLetters;

const CIVIL_SERVANT_POCKET = { cx: 113.5 / 148, cy: 156 / 256, w: 17 / 148, h: 8 / 256 };
export function drawCivilServantShirt(ctx, x, y, w, h, face, pocket = CIVIL_SERVANT_POCKET) {
  shirtLetters ||= new Image();
  if (!shirtLetters.src) shirtLetters.src = CIVIL_SERVANT_SHIRT_ART;
  if (!shirtLetters.complete || !shirtLetters.naturalWidth) return;
  const width = w * pocket.w, height = h * pocket.h;
  ctx.save();
  // Paint the pocket embroidery in the direction of the viewer.
  ctx.translate(x + w * pocket.cx, y + h * pocket.cy);
  ctx.scale(face < 0 ? -1 : 1, 1);
  ctx.drawImage(heroLit(shirtLetters), -width / 2, -height / 2, width, height);
  ctx.restore();
}

const cached = new Map();

// [wind-up peak, contact, cock of the tool arm, drive, off-arm reaction].
const SWINGS = {
  hawker: [.25, .53, .36, -.87, .29],
  fisher: [.32, .44, .72, -.98, .31],
  tailor: [.28, .40, .38, -.64, .35],
  delivery_rider: [.33, .49, .43, -.91, .15],
  tuition_teacher: [.30, .46, .31, -.66, .26],
  civil_servant: [.32, .55, .25, -.78, .42],
  policeman: [.27, .45, .58, -.93, .20],
  ns_regular: [.31, .43, -.65, -.91, -.18],
  unemployed: [.37, .53, .39, -1.02, .34],
  firefighter: [.32, .49, -.44, -.78, -.24],
  staff_nurse: [.29, .45, .31, -.82, .22],
  estate_technician: [.36, .49, .68, -1.05, .26],
  bus_captain: [.33, .52, .57, -.96, .33],
  grab_driver: [.28, .46, .49, -.88, .39],
  barber: [.25, .43, .33, -.88, .16],
  florist: [.32, .46, .36, -.71, .25],
  wildlife_rescuer: [.34, .50, .72, -1.12, .29],
  social_influencer: [.27, .42, -.78, -1.05, .30],
  financial_advisor: [.31, .44, -.28, -.70, .24],
  property_agent: [.33, .53, .48, -.92, .36],
  middle_manager: [.30, .40, .26, -.66, .22],
  startup_founder: [.31, .45, -.30, -.72, .26],
  personal_trainer: [.38, .54, .66, -1.12, .30],
  // The fallback cutouts can share an elbow anchor while keeping their own
  // timing and hand paths. The camera and microphone come up before release.
  kopitiam_barista: [.28, .46, -.43, -.94, .31],
  mrt_controller: [.29, .40, -.49, -1.17, .22],
  queue_marshal: [.32, .47, .60, -.97, .46],
  durian_seller: [.37, .49, .31, -.76, -.17],
  wedding_emcee: [.24, .40, -.96, -.58, .46],
  carpark_attendant: [.30, .46, -.52, -.65, -.56],
  karung_guni: [.35, .49, .70, -.96, .33],
  event_photographer: [.30, .42, -1.08, -1.16, -.48],
  bubble_tea_barista: [.28, .44, .41, -.90, -.23],
  karaoke_host: [.25, .40, -.26, -.85, .35],
};
const smooth = (u) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };

export function professionRigPose(id, gait = {}, time = 0, swing = -1, calm = false, release) {
  const step = heroWalk(gait, calm);
  const [windup, beat, cock, drive, react] = SWINGS[id];
  // A named action can cast earlier or later than the regular attack.
  const contact = release ?? beat, ready = windup * contact / beat;
  const active = swing >= 0 && swing <= 1;
  const wind = active ? smooth(swing / ready) * (1 - smooth((swing - ready) / (contact - ready))) : 0;
  const hit = active ? smooth((swing - ready) / (contact - ready)) * (1 - smooth((swing - contact) / (1 - contact))) : 0;
  const motion = calm ? .45 : 1;
  return { ...step,
    breath: (calm ? 0 : .3 * Math.sin(time * .0032) * (1 - (gait.move || 0))) - step.rise,
    nearAngle: (cock * wind + drive * hit + step.step * .13) * motion,
    farAngle: (react * hit - step.step * .16) * motion,
  };
}

function layersFor(id) {
  if (cached.has(id)) return cached.get(id);
  const layers = Object.fromEntries(PROFESSION_RIG_PARTS.map((part) => {
    const image = new Image();
    image.src = professionRigSrc(id, part);
    return [part, image];
  }));
  cached.set(id, layers);
  return layers;
}

export function drawProfessionRig(ctx, opts, feet = 15, face = 1) {
  const id = FALLBACK[opts.jobClass] || opts.jobClass;
  if (!GRIPS[id] || typeof Image === 'undefined') return false;
  const art = layersFor(id);
  if (Object.values(art).some((img) => !img.complete || !img.naturalWidth)) return false;
  const { naturalWidth, naturalHeight } = art.body;
  const k = Math.min(56 / naturalHeight, 60 / naturalWidth);
  const w = naturalWidth * k, h = naturalHeight * k;
  const x = (u) => (u - .5) * w, y = (v) => feet - (1 - v) * h;
  const anim = opts.anim, calm = opts.calm || anim?.calm;
  const work = anim?.kind === 'skill' || anim?.theft ? Math.min(1, anim.ch.mix || 0) : 0;
  const swing = anim?.kind === 'combat' ? anim.u : opts.swingK ?? -1;
  const pose = professionRigPose(opts.jobClass, opts.gait, opts.time || 0, swing, calm, anim?.hits?.[0]);
  const paint = (part, dx = 0, dy = 0) => ctx.drawImage(heroLit(art[part]), -w / 2 + dx, feet - h + dy, w, h);
  const offhand = equippedOffhand(opts, opts.weaponId);
  const drawArm = (off) => {
    const part = off ? 'far' : 'near';
    const [ax, ay, gx, gy] = GRIPS[id][Number(off)];
    const px = x(ax), py = y(ay), hx = x(gx) - px, hy = y(gy) - py;
    const idle = off ? pose.farAngle : pose.nearAngle;
    const workAngle = Math.max(-.8, Math.min(.5, (1 - (anim?.ch?.[off ? 'off' : 'hand'] || 0)) * .45));
    const armAngle = idle * (1 - work) + work * workAngle;
    ctx.save(); ctx.translate(px, py); ctx.rotate(armAngle);
    paint(part, -px, -py);
    const item = off ? offhand : opts.weaponId;
    if (item && work < .99) {
      ctx.save(); ctx.globalAlpha *= 1 - work;
      const motion = heldMotion(item, opts, off ? 'off' : 'main');
      // Counter the world-space flip so the briefcase lettering stays readable.
      const type = weaponTypeOf(item);
      const facing = type === 'clipboard' ? (face < 0 ? -1 : 1) : motion.facing;
      const carbine = type === 'service_carbine';
      const hose = type === 'rescue_hose';
      // The arm's rotation already moved the grip. Cancel it for the item
      // itself so the wrist follows the same trajectory as the mascot rig.
      const angle = motion.angle - armAngle + (carbine || hose ? (1 - motion.raised) * .54 : 0);
      if (drawHeldItem(ctx, item, hx, hy, angle, { off, facing, finish: opts.finish, anim, motion, rodTip: opts.rodTip })) {
        if (carbine) drawHeldCue(ctx, item, hx, hy, { ...motion, angle });
        if (!off && opts.professionHand && anim?.attackSerial && ctx.getTransform) {
          const release = hose ? hoseNozzlePoint(item, hx, hy, angle) : [hx, hy];
          heroCanvasPoint(ctx, ...release, opts.professionHand);
          opts.professionHand.serial = anim.attackSerial;
        }
        // The painted profession rig can also carry a wand, orb or one
        // of the newer spell tools. Release at its tip after rotating the arm.
        const launch = opts.shotHands?.main;
        if (!off && opts.weaponType === 'magic' && launch?.want && launch.want === anim?.attackSerial && ctx.getTransform) {
          const tip = heldReleasePoint(item, hx, hy, { ...motion, angle });
          if (tip) {
            heroCanvasPoint(ctx, ...tip, launch);
            launch.serial = launch.want;
          }
        }
        // Close the painted thumb around the held item. The hand is part of
        // this same moving layer, including when the character faces left.
        ctx.beginPath(); ctx.arc(hx, hy, h * .039, 0, Math.PI * 2); ctx.clip();
        paint(part, -px, -py);
      }
      ctx.restore();
    }
    if (!off && work > .01) drawPictureTool(ctx, anim, { x: hx, y: hy });
    ctx.restore();
  };
  paint('left', pose.backX, -pose.liftB);
  paint('right', pose.frontX, -pose.liftF);
  ctx.save(); heroCarry(ctx, pose); ctx.translate(0, pose.breath);
  drawArm(true);
  paint('body');
  if (id === 'fisher') drawFisherVest(ctx, -w / 2, feet - h, w, h, face);
  if (id === 'civil_servant') drawCivilServantShirt(ctx, -w / 2, feet - h, w, h, face);
  paint('head');
  drawArm(false);
  ctx.restore();
  return true;
}
