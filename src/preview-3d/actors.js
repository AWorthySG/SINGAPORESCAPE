import { mount } from './models/contact.js';
import { greeting, greetingPose, signal } from './models/greeting.js';
import { fightingStance } from './models/stance.js';
import { sleeveStyle } from './models/sleeves.js';
import { shoe } from './models/shoes.js';
import { vehicle } from './models/vehicles.js';
import { wield, ease } from './classPoses.js';
import { smile, boots, sides, tau, skin, pearl as cream, gold, gleam as glint, ink, brass, leather } from './models/figure.js';
import { costume } from './models/costume.js';
import { work } from './models/work.js';
import { wardrobes } from './models/wardrobe.js';
import { CLASS_BY_ID } from '../data/classRoster.js';
import { ABILITY_BY_ID } from '../data/abilities.js';
export { releasePoint } from './classPoses.js';

const red=0xcb3044, coral=0xfa4c46, pine=0x224c3d, leaf=0x659d36, lime=0xb7d44a;
const rings=(m,rows,n)=>m.lathe(rows,n,true);

// The sleeve and hand attachments follow every pose, including vehicle
// steering, working with a tool and casting. Keep the outfit on this draw.
export function hero(m, p = {}) {
  const previous=m.attire,sleeve=m.sleeve,stance=m.stance;
  m.stance=null;
  m.sleeve=p.kit?.costume?null:sleeveStyle(p.kit?.outfit||p.classId||p.kit?.grip);
  m.attire=p.kit?.costume?null:p.kit;
  const old=mount(m,p);
  try { dressedHero(m,p); } finally { m.mount=old;m.attire=previous;m.sleeve=sleeve;m.stance=stance; }
}
function dressedHero(m,p) {
  const { time = 0, walk = 0, swing = 0, hurt = 0, dodge = 0, skillId } = p;
  const id = Object.hasOwn(wardrobes,p.classId) ? p.classId : p.tool==='bow' || p.tool==='shortbow' ? 'archer' : 'swordsman';
  const axe = p.tool==='axe'||p.gather==='woodcut', melee = axe || !!p.gather || (CLASS_BY_ID[id]?.style||'melee')==='melee';
  const skill=ABILITY_BY_ID[skillId];
  const pace = p.pace??time * 13, stride = p.obstacle?.step??Math.sin(pace) * walk;
  const tuck = Math.sin(dodge * Math.PI);
  const ready = ease(swing,0,.28)-ease(swing,.28,.53);
  const release = ease(swing,.28,.53)-ease(swing,.58,1);
  const active = ready+release;
  const riding=!p.onFoot&&!axe&&!p.gather&&['bus_captain','grab_driver','delivery_rider'].includes(id);
  const busy=riding||p.gather||p.obstacle||p.diving||skillId||swing||dodge||hurt||p.busy;
  const gesture=!busy&&p.emote?greetingPose(p):null;
  if(p.emote&&busy)signal(m,p.emote,p.reaction,id==='bus_captain'&&riding?2.436:2.018);
  if (riding) {
    return vehicle(m,{id,time,walk,hurt,t:swing,ready,release,slot:skill?.alternate?'T':skill?.key,travel:p.travel,steer:p.steer,braking:p.braking,kit:p.kit});
  }
  const defence = skill && (skill.kind==='heal' || skill.kind==='guard');
  const power = skill?.key==='B' || skillId==='assassinate';
  const side = (p.hand??p.hitIndex) % 2 && p.kit?.dual!==false ? 1 : -1;
  const stance=m.stance=fightingStance(p.kit?.grip||id,p,skill,side,melee,ready,release,tuck,stride);
  const turn=stance?.turn||0;
  const fishing=p.gather?.startsWith('fish_');
  const lunge = stance?.kick||fishing?0:melee && !defence && !p.obstacle ? release * (power ? .16 : .087) : 0;
  // Keep the sight line fixed while the trigger breaks. A crouch translates
  // both the eye and stock, and the boots stay planted through the recoil.
  const dip = skillId==='ghillie' ? .11 : skillId==='dive_roll' ? .1 :
    skillId==='pistoler_technique' || skillId==='vanish' ? .135 :
    skillId==='camouflage' || defence ? .071 : 0;
  const bob = fishing?-.036*(p.channels?.crouch||0)+.39*(p.channels?.squash||0):(.014 * Math.sin(time * 3.1) + .052 * Math.abs(stride)) * (1-active)
    - .44 * lunge - dip * active - (stance?.bend||0);
  const lean = .045 * walk * (1-active) + .72 * lunge - .102 * hurt-.108*(stance?.kick?.drive||0);
  const slip = skillId==='shadow_step' ? .24*side*ready : skillId==='vanish' ? -.16*side*ready : 0;
  // Dive Roll turns once between its two releases. Both revolvers are level
  // at the shot beats, even as the swing clock wraps to the other hand.
  const dive = skillId==='dive_roll' ? ease((p.hitIndex||0)+swing,.53,1.53) : 0;
  const roll = skillId==='disengage' ? -.2*ready : dive*tau;
  // Roll about the middle of the body, keeping the boots on the ground
  // at both ends. The weapon and cape travel with their own hand and collar.
  m.group(slip, .785 + (gesture?.jump||0) + .14 * tuck + .189*Math.sin(dive*Math.PI), lunge - .066 * hurt, 0, () => {
    m.group(0, -.785, 0, 0, () => {
      boots(m, stride, p.obstacle?.foot??Math.cos(pace)*walk,p.kit?.costume===3,
        side=>shoe(m,side,p.kit?.outfit||id,p.kit?.costume));
      m.group(stance?.kick?-.097*stance.lead*stance.kick.balance:0,bob,-(stance?.trail||0),0,()=>{
        smile(m, hurt);
        m.group(0,0,0,turn,()=>costume(m,id,time,walk,p.kit,{turn,stride,release,tuck}));
        if(gesture)return greeting(m,p.emote,p.reaction,p.kit?.trim||wardrobes[p.kit?.outfit||id][2]);
        const hands=p.gather&&!axe?work:wield;
        const kit=p.gather?null:p.kit;
        const grip=kit?.grip||id;
        hands(m, {id:grip, kit, time, skill:skillId, trails:p.trails!==false, t:swing, ready, release, active, stride, tuck,
          work:p.gather,channels:p.channels,fishing:p.fishing,implement:p.implement,prop:p.prop,serve:p.serve,bend:p.bend,reach:p.reach,caught:p.caught,phase:p.phase??swing,kite:p.kite,wind:p.wind,bank:fishing?(p.bank||0)-bob:p.bank,
          side, both:p.both, axe, hit:p.hitIndex || 0, total:p.hitCount || 1, slot:skill?.alternate?'T':skill?.key, trim:kit?.trim||wardrobes[kit?.outfit||id][2]});
      }, 1, lean+(gesture?.nod||0), -(.047 * stride+(p.corner||0)) * (1-active)+(gesture?.tilt||0));
    });
  }, 1, tau * ease(dodge, 0, 1), roll);
}

export function guide(m, { time = 0, walk = 0, hurt = 0 } = {}) {
  boots(m, Math.sin(time * 10) * walk, Math.cos(time * 10) * walk, true);
  m.group(0, .018 * Math.sin(time * 2.9), 0, .068 * Math.sin(time * 1.7), () => {
    smile(m, hurt);
    rings(m, [[1.31, .322, .303, leather, 0, -.03], [1.326, .542, .494, gold, 0, -.03],
      [1.361, .541, .494, glint, 0, -.03], [1.412, .334, .321, pine],
      [1.466, .298, .277, gold], [1.538, .19, .179, glint], [1.562, 0, 0]], 16);
    rings(m, [[.701, .429, .4, leaf, 0, .104], [.8, .425, .401, lime, 0, .122],
      [.825, .405, .387, leaf, 0, .12]], 16);
    for (const d of sides) {
      m.group(.067 * d, .519, .377, 0, () => m.ellipsoid(0, 0, 0, .042, .159, .046, leaf, 6, 4), 1, 0, d * .51);
    }
    m.ellipsoid(0, .64, .408, .083, .083, .086, pine, 7, 4);
    const wave = .5 + .5 * Math.sin(time * 2.49);
    m.ellipsoid(-.461 - wave * .078, .67 + .172 * wave, .143, .11, .128, .114, skin, 8, 5);
    m.ellipsoid(.445, .628, .275, .11, .128, .114, skin, 8, 5);
    for (let i = 0; i < 3; i++) {
      m.group(.308 + .12 * i, .757, .394, i % 2 ? -.47 : .47, () => {
        m.box(0, 0, 0, .137, .301, .018, i % 2 ? gold : cream);
        m.box(0, .028 - .044 * (i % 2), .011, .125, .044, .009, leaf);
        m.box(0, .081, .011, .125, .022, .01, 0x53b4bf);
      });
    }
  });
}


function eye(m, x, y, z, radius) {
  m.ellipsoid(x, y, z, radius, radius * 1.12, radius * .77, ink, 7, 5);
  m.ellipsoid(x - radius * .22, y + radius * .385, z + radius * .59,
    radius * .35, radius * .35, radius * .29, 0xffffff, 5, 3);
}

export function chicken(m, { time = 0, walk = 0, swing = 0, hurt = 0 } = {}) {
  const phase = time * 18;
  const peck = ease(swing, .29, .53) - ease(swing, .57, .87);
  const stretch = ease(swing, 0, .27) - ease(swing, .27, .49);
  const plumage = hurt > .29 ? 0xffd0c2 : 0xfff4d7;
  const wing = Math.sin(time * 6.25) * .08 + peck * .925 + walk * .18;
  for (const d of sides) {
    const z = d * Math.sin(phase) * walk * .115;
    const y = .036 + Math.max(0, d * Math.cos(phase)) * walk * .087;
    m.rod(d * .092, .214, -.04, d * .092, y, z, .028, brass, 6);
    for (const s of sides) m.rod(d * .092, y, z, d * .092 + s * .049, y, z + .101, .024, gold, 5);
  }
  m.group(0, .311 + walk * Math.abs(Math.sin(phase)) * .044, peck * .163 - .069 * hurt, 0, () => {
    m.ellipsoid(0, 0, 0, .239, .207, .282, plumage, 10, 6);
    for (const d of sides) {
      m.group(.187 * d, .084, .04, 0, () => {
        m.ellipsoid(0, -.073, -.061, .089, .129, .202, 0xffd89a, 8, 4);
        m.ellipsoid(d * .041, -.038, -.072, .061, .093, .19, plumage, 7, 4);
      }, 1, -.22, wing * d);
      m.group(.067 * d, .147, -.222, 0, () =>
        m.ellipsoid(0, 0, 0, .065, .168, .066, 0xe9b67c, 7, 4), 1, -.72, -.317 * d);
    }
    m.ellipsoid(0, .194, -.269, .066, .189, .079, plumage, 7, 5);
    // Snap forward, then lift the head separately from the legs.
    m.group(0, .101, .139, .12 * Math.sin(time * 3.2), () => {
      m.ellipsoid(0, .109, .034, .143, .174, .141, plumage, 9, 5);
      m.ellipsoid(0, .248, .078, .175, .168, .176, plumage, 10, 6);
      for (const d of sides) {
        eye(m, d * .102, .267, .207, .039);
        m.ellipsoid(.032 * d, .129, .228, .042, .069, .04, red, 6, 4);
      }
      m.group(0, .21, .278, 0, () => m.frustum(0, 0, 0, .072, 0, .15, gold, 6), 1, 1.749);
      for (let i = -1; i <= 1; i++) {
        m.ellipsoid(0, .401 - .024 * i * i, .059 + .084 * i, .043, .094 - .013 * i * i,
          .063, i ? red : coral, 6, 4);
      }
    }, 1, .04 + peck * .984 - stretch * .24 + .076 * Math.sin(phase) * walk);
  }, 1, .133 * peck - .16 * hurt);
}

export function boar(m, { time = 0, walk = 0, swing = 0, hurt = 0, furColour = 0xa65c3c, maneColour = 0x633031 } = {}) {
  const phase = time * 13;
  const brace = ease(swing, 0, .29) - ease(swing, .29, .53);
  const rush = ease(swing, .29, .53) - ease(swing, .58, 1);
  const fur = hurt > .31 ? 0xef9c69 : furColour;
  const mane = maneColour;
  for (const d of sides) for (const f of sides) {
    const z = f * .296 + f * d * Math.sin(phase) * walk * .165;
    const y = .06 + Math.max(0, f * d * Math.cos(phase)) * walk * .104;
    m.frustum(d * .204, y + .208, z, .077, .109, .341, leather, 7);
    m.frustum(d * .204, y, z, .081, .075, .116, ink, 7);
  }
  const breath = .019 * Math.sin(time * 3.7);
  m.group(0, .516 + breath - .079 * brace + .029 * rush, .211 * rush - .093 * (brace + hurt), 0, () => {
    m.ellipsoid(0, .012, -.076, .36, .357, .513, fur, 11, 7);
    m.ellipsoid(0, -.121, -.023, .327, .226, .452, 0xdc965a, 9, 5);
    for (let i = -2; i <= 1; i++) {
      m.group(0, .312 - i * i * .016, i * .156, 0, () =>
        m.frustum(0, 0, 0, .146, 0, .334, mane, 6), 1, -.837);
    }
    const swish = Math.sin(7 * time);
    m.rod(0, .074, -.513, swish * .097, .174, -.683, .026, leather, 6);
    m.ellipsoid(swish * .097, .199, -.695, .046, .077, .052, mane, 6, 4);
    m.group(0, .072, .345, .042 * Math.sin(time * 3.7), () => {
      m.ellipsoid(0, 0, .051, .362, .351, .314, fur, 12, 7);
      m.ellipsoid(0, -.12, .204, .304, .224, .196, 0xe69862, 9, 5);
      for (const d of sides) {
        m.group(.262 * d, .227, .013, 0, () => {
          m.ellipsoid(0, 0, 0, .106, .194, .07, mane, 7, 4);
          m.ellipsoid(0, .018, .05, .071, .124, .038, 0xf49a79, 7, 4);
        }, 1, 0, -.734 * d);
        eye(m, .144 * d, .061, .334, .053);
        m.rod(d * .092, .126, .355, d * .222, .199, .253, .024, ink, 5);
        m.ellipsoid(.24 * d, -.018, .287, .056, .044, .034, 0xff907b, 6, 3);
        // Ivory tusks sweep outward from the jaw and narrow to points.
        m.rod(.16 * d, -.174, .329, d * .245, -.139, .398, .046, skin, 6);
        m.group(d * .25, -.064, .403, 0, () =>
          m.frustum(0, 0, 0, .048, 0, .192, cream, 7), 1, -.066, -.168 * d);
      }
      m.ellipsoid(0, -.078, .399, .178, .131, .089, 0xf88576, 10, 5);
      for (const d of sides) m.ellipsoid(.068 * d, -.076, .481, .031, .053, .016, 0x702932, 6, 4);
    }, 1, .417 * brace - .376 * rush + .063 * walk * Math.sin(phase));
  }, 1, -.125 * hurt, .04 * Math.sin(phase) * walk);
}

