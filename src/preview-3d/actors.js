import { slipper } from './models/mascot.js';
import { mitten } from './models/hands.js';
import { finish, surface, tailoring } from './surfaces.js';
import {henWing,fan,ruff,beak,bristles,snout} from './models/farm.js';
import {pinna,pelage} from './models/pelage.js';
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
  try { surface(m,finish.cloth,()=>dressedHero(m,p),tailoring); } finally { m.mount=old;m.attire=previous;m.sleeve=sleeve;m.stance=stance; }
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
  const settle=(1-active)*(1-walk)*(1-tuck);
  const breath=settle*Math.sin(time*2.42);
  const shift=.012*settle*Math.sin(time*1.21)-.026*stride*(1-active);
  const bob = fishing?-.036*(p.channels?.crouch||0)+.39*(p.channels?.squash||0):(.011*breath + .047*stride*stride*(1-active))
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
      m.group(stance?.kick?-.097*stance.lead*stance.kick.balance:shift,bob,-(stance?.trail||0),0,()=>{
        smile(m, hurt);
        m.group(0,0,0,turn,()=>costume(m,id,time,walk,p.kit,{turn,stride,release,tuck}));
        if(gesture)return greeting(m,p.emote,p.reaction,p.kit?.trim||wardrobes[p.kit?.outfit||id][2]);
        const hands=p.gather&&!axe?work:wield;
        const kit=p.gather?null:p.kit;
        const grip=kit?.grip||id;
        hands(m, {id:grip, kit, time, skill:skillId, trails:p.trails!==false, t:swing, ready, release, active, stride, tuck,
          work:p.gather,channels:p.channels,fishing:p.fishing,implement:p.implement,prop:p.prop,serve:p.serve,bend:p.bend,reach:p.reach,caught:p.caught,phase:p.phase??swing,kite:p.kite,wind:p.wind,bank:fishing?(p.bank||0)-bob:p.bank,
          side, both:p.both, axe, hit:p.hitIndex || 0, total:p.hitCount || 1, slot:skill?.alternate?'T':skill?.key, trim:kit?.trim||wardrobes[kit?.outfit||id][2]});
      }, 1, lean+.006*breath+(gesture?.nod||0), -(.037 * stride+(p.corner||0)) * (1-active)+(gesture?.tilt||0));
    });
  }, 1, tau * ease(dodge, 0, 1), roll);
}

export function guide(m, { time = 0, walk = 0, hurt = 0 } = {}) {
  const stride=Math.sin(time*10)*walk;
  for(const d of sides){
    const step=.081*Math.max(0,d*walk*Math.cos(time*10)),z=d*(.131*stride+.031);
    m.sweep([[d*.091,.235,0,.062,skin],[d*.106,.163+step,z*.41,.054,skin],
      [d*.136,.093+step,z-.022,.041,skin]],9);
    m.group(d*.136,.088+step,z,d*.123,()=>slipper(m),1,-.18*stride*d);
  }
  m.group(0, .018 * Math.sin(time * 2.9), 0, .068 * Math.sin(time * 1.7), () => {
    smile(m,hurt,1);
    m.group(0,1.374,-.031,0,()=>{
      rings(m, [[-.048,.281,.279,leather],[-.039,.549,.44,brass],[-.011,.551,.45,gold],
        [.014,.537,.448,glint],[.047,.353,.341,leaf],[.096,.333,.321,gold],[.174,.288,.266,0xefaa3b],
        [.236,.183,.168,0xffd275],[.265,0,0]],24);
      for(let j=-6;j<=6;j++) {
        const a=j*.285;
        m.group(0,0,0,a,()=>{
          m.rod(-.013,.023,.39,.019,.029,.397,.007,0xffdf9b,5);
          m.rod(-.038,.117,.302,.015,.124,.302,.005,0xffe097,5);
        });
      }
    },1,-.018,.096);
    rings(m, [[.701,.366,.351,leaf,0,.104],[.748,.393,.372,leaf,0,.116],[.788,.399,.371,lime,0,.122],
      [.821,.391,.371,leaf,0,.112],[.824,.345,.32,pine,0,.109]],28);
    for (const d of sides) {
      m.group(.067 * d, .519, .377, 0, () => m.ellipsoid(0, 0, 0, .042, .159, .046, leaf, 6, 4), 1, 0, d * .51);
    }
    m.ellipsoid(0, .64, .408, .083, .083, .086, leaf, 11, 6);
    m.ellipsoid(-.023,.672,.473,.017,.026,.013,lime,7,4);
    const wave = .5 + .5 * Math.sin(time * 2.49);
    const x=-.461-wave*.078,y=.67+.172*wave;
    m.curve([[-.328,.674,.038,.087,leaf],[-.449,.584+.071*wave,.071,.085,leaf],[x,y-.033,.131,.062,skin]],10);
    m.group(x,y,.143,.097,()=>mitten(m,-1,skin,cream,false,true),1.024,.06,2.91-.426*wave);
    m.curve([[.343,.674,.036,.094,leaf],[.466,.559,.136,.084,leaf],
      [.454,.61,.246,.063,skin]],10);
    m.group(.445,.628,.305,-.29,()=>mitten(m,1,skin,cream),1.096,.23,.12);
    for (let i = 0; i < 3; i++) {
      m.group(.308 + .12 * i, .757, .394, i % 2 ? -.47 : .47, () => {
        m.box(0, 0, 0, .137, .301, .018, i % 2 ? 0xf2b75b : 0xffdc92);
        m.box(0, .028 - .044 * (i % 2), .011, .125, .044, .009, 0xe99141);
        m.box(0, .081, .011, .125, .022, .01, 0x9eb34d);
        m.rod(-.067,-.15,.012,-.067,.15,.012,.006,leather,5);
        m.rod(-.05,-.032,.018,.034,-.093,.018,.009,0x5caeae,5);
      });
    }
  });
}


function eye(m, x, y, z, radius) {
  m.ellipsoid(x, y, z, radius, radius * 1.12, radius * .77, ink, 11, 7);
  if(!m.coarse)m.ellipsoid(x,y-radius*.384,z+radius*.524,
    radius*.544,radius*.417,radius*.177,0x823932,7,5);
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
    m.rod(d * .092, .214, -.04, d * .092, y, z, .025, brass, 7);
    for(let j=-1;j<=1;j++)m.curve([[d*.092,y,z-.032,.021,brass],
      [d*.092+j*.032,y+.012,z+.039,.024,gold],[d*.092+j*.061,y-.013,z+.108-j*j*.018,.009,glint]],6);
  }
  m.group(0, .311 + walk * Math.abs(Math.sin(phase)) * .044, peck * .163 - .069 * hurt, 0, () => {
    m.ellipsoid(0, 0, 0, .239, .207, .282, plumage, 15, 9);
    for (const d of sides) {
      m.group(.187 * d, .084, .04, 0, () => {
        henWing(m,d,plumage);
      }, 1, -.22, wing * d);
    }
    fan(m,plumage);
    // Snap forward, then lift the head separately from the legs.
    m.group(0, .101, .139, .12 * Math.sin(time * 3.2), () => {
      m.ellipsoid(0, .109, .034, .143, .174, .141, plumage, 9, 5);
      m.ellipsoid(0, .248, .078, .175, .168, .176, plumage, 14, 8);
      ruff(m,plumage);
      for (const d of sides) {
        m.ellipsoid(d*.104,.268,.201,.054,.056,.029,0xe9a864,9,6);
        eye(m, d * .102, .267, .218, .037);
        m.curve([[d*.041,.299,.226,.004,leather],[d*.093,.324,.202,.013,leather],[d*.138,.339,.139,.002,leather]],6);
        m.ellipsoid(.032 * d, .129, .228, .042, .069, .04, red, 6, 4);
      }
      beak(m);
      for (let i = -1; i <= 1; i++) {
        m.ellipsoid(0, .401 - .024 * i * i, .059 + .084 * i, .043, .094 - .013 * i * i,
          .068, i ? red : coral, 10, 6);
      }
    }, 1, .04 + peck * .984 - stretch * .24 + .076 * Math.sin(phase) * walk);
  }, 1, .133 * peck - .16 * hurt);
}

export function boar(m, { key = 'wild_boar', time = 0, walk = 0, swing = 0, hurt = 0, furColour = 0xa65c3c, maneColour = 0x633031 } = {}) {
  const phase = time * 13;
  const brace = ease(swing, 0, .29) - ease(swing, .29, .53);
  const rush = ease(swing, .29, .53) - ease(swing, .58, 1);
  const fur = hurt > .31 ? 0xef9c69 : furColour;
  const mane = key==='wild_boar'?0x864129:maneColour;
  for (const d of sides) for (const f of sides) {
    const z = f * .296 + f * d * Math.sin(phase) * walk * .165;
    const y = .06 + Math.max(0, f * d * Math.cos(phase)) * walk * .104;
    const ankle=.201*d,knee=z-.053*f,hip=(f===1?.234:-.319)-.084*brace+.126*rush;
    m.curve([[.19*d,.471,hip,.112,fur],[.218*d,.352,hip,.139,fur],
      [ankle,.208+.42*y,knee,.093,fur],[ankle,y+.057,z,.073,leather],[ankle,y,z,.069,ink]],9);
    m.ellipsoid(ankle,y,z+.016,.082,.068,.093,ink,10,6);
    if(!m.coarse)for(const toe of sides)m.ellipsoid(ankle+.034*toe,y-.011,z+.071,.047,.046,.047,ink,8,4);
  }
  const breath = .019 * Math.sin(time * 3.7);
  m.group(0, .516 + breath - .079 * brace + .029 * rush, .211 * rush - .093 * (brace + hurt), 0, () => {
    m.ellipsoid(0, .012, -.076, .36, .357, .513, fur, 15, 9);
    m.ellipsoid(0, -.121, -.023, .327, .226, .452, 0xdc965a, 9, 5);
    bristles(m,fur,mane,key==='wild_boar');
    if(!m.coarse)surface(m,finish.fur,()=>m.group(0,.012,-.076,0,()=>{
      for(const d of sides)pelage(m,[.36,.357,.513],d*.95,d*2.95,.861,.76,d*.289,fur,mane,9);
    }));
    const swish = Math.sin(7 * time);
    m.rod(0, .074, -.513, swish * .097, .174, -.683, .026, leather, 6);
    m.ellipsoid(swish * .097, .199, -.695, .046, .077, .052, mane, 6, 4);
    m.group(0, .072, .345, .042 * Math.sin(time * 3.7), () => {
      m.ellipsoid(0, 0, .051, .362, .351, .314, fur, 16, 9);
      m.ellipsoid(0, -.12, .204, .304, .224, .196, 0xe69862, 9, 5);
      for (const d of sides) {
        m.group(.262*d,.227,.013,d*.349,()=>{
          if(m.coarse)m.ellipsoid(0,0,0,.106,.194,.07,mane,9,5);
          else pinna(m,d,.111,.169,mane,0xef9064,.743);
        },1,-.213,-.447*d);
        if(!m.coarse)surface(m,finish.fur,()=>m.group(0,0,.051,0,()=>{
          pelage(m,[.362,.351,.314],.727*d,d*2.529,.543,.681,d*.334,fur,mane,8);
          pelage(m,[.362,.351,.314],.792*d,d*2.191,.007,.637,d*.282,fur,0xe29566,7);
        }));
        eye(m, .141 * d, .059, .343, .058);
      }
      snout(m,fur,mane,key==='wild_boar');
    }, 1, .417 * brace - .376 * rush + .063 * walk * Math.sin(phase));
  }, 1, -.125 * hurt, .04 * Math.sin(phase) * walk);
}
