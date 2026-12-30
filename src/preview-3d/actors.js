import { sunHelmet,neckerchief,streetPlan } from './models/districtGuide.js';
import { slipper } from './models/mascot.js';
import { mitten } from './models/hands.js';
import { actorSurface, finish, tailoring } from './surfaces.js';
import {henWing,fan,ruff,beak,bristles,snout} from './models/farm.js';
import {pinna} from './models/pelage.js';
import {birdHead,breast} from '../world-3d/creatures/birdForms.js';
import {contour} from '../world-3d/creatures/contour.js';
import {haunch,hoof} from '../world-3d/creatures/detail.js';
import {iris,lock} from '../world-3d/creatures/shapes.js';
import { mount } from './models/contact.js';
import { greeting, greetingPose, signal } from './models/greeting.js';
import { evade } from './models/evasion.js';
import { transfer } from './models/footwork.js';
import { fightingStance } from './models/stance.js';
import { sleeveStyle } from './models/sleeves.js';
import { shoe } from './models/shoes.js';
import { vehicle } from './models/vehicles.js';
import { wield, ease } from './classPoses.js';
import { smile, crown, boots, sides, tau, skin, pearl as cream, gold, gleam as glint, ink, brass, leather } from './models/figure.js';
import { costume } from './models/costume.js';
import { work } from './models/work.js';
import { wardrobes } from './models/wardrobe.js';
import { CLASS_BY_ID } from '../data/classRoster.js';
import { abilityForClass } from '../data/abilities.js';
export { releasePoint } from './classPoses.js';

const red=0xcb3044, coral=0xfa4c46, pine=0x224c3d, leaf=0x659d36, lime=0xb7d44a;
const rings=(m,rows,n)=>m.lathe(rows,n,true);

// The sleeve and hand attachments follow every pose, including vehicle
// steering, working with a tool and casting. Keep the outfit on this draw.
export function hero(m, p = {}) {
  const previous=m.attire,sleeve=m.sleeve,stance=m.stance;
  m.stance=null;
  m.sleeve=sleeveStyle(p.kit?.outfit||p.classId||p.kit?.grip,p.kit?.costume,!!p.kit?.mail);
  m.attire=p.kit?.costume?null:p.kit;
  const old=mount(m,p);
  try { actorSurface(m,finish.cloth,()=>dressedHero(m,p),tailoring); } finally { m.mount=old;m.attire=previous;m.sleeve=sleeve;m.stance=stance; }
}
function dressedHero(m,p) {
  const { time = 0, walk = 0, swing = 0, hurt = 0, dodge = 0, skillId } = p;
  const id = Object.hasOwn(wardrobes,p.classId) ? p.classId : p.tool==='bow' || p.tool==='shortbow' ? 'archer' : 'swordsman';
  const axe = p.tool==='axe'||p.gather==='woodcut', melee = axe || !!p.gather || (CLASS_BY_ID[id]?.style||'melee')==='melee';
  const skill=abilityForClass(skillId,id);
  // Duel, raid and practice rules can assign a hit to an otherwise
  // preparatory move (e.g. the Ranger's draw). The simulation owns that
  // choice. Never spawn an extra strike or round from the pose.
  const strike=p.strike??(!skill||skill.kind==='attack'||!!skill.strike);
  const support=!!skill&&!strike;
  const counter=!!skill&&strike&&skill.kind!=='attack';
  const pace = p.pace??time * 13, stride = p.obstacle?.step??Math.sin(pace) * walk;
  const tuck = .396*Math.sin(dodge * Math.PI)*(swing>0?.17:1);
  const ready = ease(swing,0,.28)-ease(swing,.28,.53);
  const release = ease(swing,.28,.53)-ease(swing,.58,1);
  const active = ready+release;
  const riding=!p.onFoot&&!axe&&!p.gather&&['bus_captain','grab_driver','delivery_rider'].includes(id);
  const busy=riding||p.gather||p.obstacle||p.diving||skillId||swing||dodge||hurt||p.busy;
  const gesture=!busy&&p.emote?greetingPose(p):null;
  if(p.emote&&busy)signal(m,p.emote,p.reaction,id==='bus_captain'&&riding?2.436:2.018);
  if (riding) {
    return vehicle(m,{id,time,walk,hurt,t:swing,ready,release,slot:skill?.alternate?'T':skill?.key,
      dodge,evasion:p.evasion,travel:p.travel,scale:p.scale,steer:p.steer,braking:p.braking,brakeTime:p.brakeTime,
      kit:p.kit,lightCloth:p.lightCloth});
  }
  const defence = skill && (skill.kind==='heal' || skill.kind==='guard');
  const power = skill?.key==='B' || skillId==='assassinate';
  const side = (p.hand??p.hitIndex) % 2 && p.kit?.dual!==false ? 1 : -1;
  const stance=m.stance=fightingStance(p.kit?.grip||id,p,ready,release,tuck,stride);
  const flow=transfer(p.kit?.grip||id,p,skill,side,stance,tuck);
  const step=evade(p,stance,flow);
  const gait=step?.gait??1;
  const turn=stance?.turn||0,look=flow?.look||0;
  const action=flow?.clock??swing;
  const lift=flow?ease(action,0,.28)-ease(action,.28,.53):ready;
  const extend=flow?ease(action,.28,.53)-ease(action,.58,1):release;
  const nod=(flow?.nod||0)+(step?.head||0),level=-((flow?.bank||0)+(step?.bank||0))*.482;
  const continuous=flow?.open??active;
  const fishing=p.gather?.startsWith('fish_');
  const lunge = flow||stance?.kick||fishing?0:melee && !defence && !p.obstacle ? release * (power ? .16 : .087) : 0;
  // Keep the sight line fixed while the trigger breaks. A crouch translates
  // both the eye and stock, and the boots stay planted through the recoil.
  const dip = skillId==='ghillie' ? .11 : skillId==='dive_roll' ? .1 :
    skillId==='pistoler_technique' || skillId==='vanish' ? .135 :
    skillId==='camouflage' || defence ? .071 : 0;
  const settle=(1-(flow?.open??active))*(1-walk)*(1-tuck);
  const breath=settle*Math.sin(time*2.42);
  const shift=(flow?.x||0)+.012*settle*Math.sin(time*1.21)-.026*stride*(1-continuous);
  const bob = fishing?-.036*(p.channels?.crouch||0)+.39*(p.channels?.squash||0):(.011*breath + .047*stride*stride*(1-continuous))+(flow?.y||0)
    - .44 * lunge - dip * (flow?.open??active)*(flow?.form==='brace'||flow?.form==='cradle'?.431:1) - (stance?.bend||0);
  const lean = .045 * walk * (1-continuous) + .72 * lunge - .102 * hurt+(flow?.lean??(-.108*(stance?.kick?.drive||0)));
  const slip = skillId==='shadow_step' ? .24*side*ready : skillId==='vanish' ? -.16*side*ready : 0;
  // Dive Roll turns once between its two releases. Both revolvers are level
  // at the shot beats, even as the swing clock wraps to the other hand.
  // A single contact (one pistol or simultaneous shots) has no second
  // swing. Finish the roll on this clip, with both feet under the body.
  const dive = skillId!=='dive_roll' ? 0 : support ? ease(swing,.056,.941) :
    p.hitCount>1 ? ease((p.hitIndex||0)+swing,.53,1.53) : ease(swing,.538,.984);
  const roll = skillId==='disengage' ? -.2*ready : dive*tau;
  // Dive Roll turns about the middle of the body, keeping the boots on the ground
  // at both ends. The weapon and cape travel with their own hand and collar.
  m.group(0, .785 + (gesture?.jump||0) + .189*Math.sin(dive*Math.PI), lunge, 0, () => {
    m.group(0, -.785, 0, 0, () => {
      boots(m, stride*gait, p.obstacle?.foot??Math.cos(pace)*walk*gait,p.kit?.costume===3,
        side=>shoe(m,side,p.kit?.outfit||id,p.kit?.costume));
      m.group(shift+slip+(step?.x||0),bob+(step?.y||0),(flow?.z||0)+(step?.z||0)-.066*hurt-(stance?.trail||0),0,()=>{
        crown(m,look,nod,level,0,()=>smile(m,hurt));
        m.group(0,0,0,turn,()=>costume(m,id,time,walk,p.kit,{turn,look,nod,level,stride,release:extend,tuck,drag:(flow?.drag||0)+(step?.hem||0),lightCloth:p.lightCloth}));
        if(gesture)return greeting(m,p.emote,p.reaction,p.kit?.trim||wardrobes[p.kit?.outfit||id][2]);
        const hands=p.gather&&!axe?work:wield;
        const kit=p.gather?null:p.kit;
        const grip=kit?.grip||id;
        hands(m, {id:grip, kit, time, flow, recovery:skill?.motion, support, counter, skill:skillId, trails:p.trails!==false, t:action, ready:lift, release:extend, active:lift+extend, stride:stride*gait, tuck,
          work:p.gather,channels:p.channels,fishing:p.fishing,implement:p.implement,prop:p.prop,serve:p.serve,bend:p.bend,reach:p.reach,caught:p.caught,phase:p.phase??swing,kite:p.kite,wind:p.wind,bank:fishing?(p.bank||0)-bob:p.bank,
          side, nextSide:p.nextHand==null?undefined:p.nextHand&&p.kit?.dual!==false?1:-1,
          both:p.both, axe, hit:p.hitIndex || 0, total:p.hitCount || 1, slot:skill?.alternate?'T':skill?.key, trim:kit?.trim||wardrobes[kit?.outfit||id][2]});
      }, 1, lean+(step?.lean||0)+.006*breath+(gesture?.nod||0), -(.037 * stride+(p.corner||0)) * (1-continuous)+(gesture?.tilt||0)+(flow?.bank||0)+(step?.bank||0));
    });
  }, 1, 0, roll);
}

export function guide(m,p={}) {
  return actorSurface(m,finish.cloth,()=>showMap(m,p),tailoring);
}
function showMap(m, { time = 0, walk = 0, hurt = 0 } = {}) {
  const stride=Math.sin(time*10)*walk;
  for(const d of sides){
    const step=.081*Math.max(0,d*walk*Math.cos(time*10)),z=d*(.131*stride+.031);
    m.sweep([[d*.091,.235,0,.062,skin],[d*.106,.163+step,z*.41,.054,skin],
      [d*.136,.093+step,z-.022,.041,skin]],9);
    m.group(d*.136,.088+step,z,d*.123,()=>slipper(m),1,-.18*stride*d);
  }
  m.group(0, .018 * Math.sin(time * 2.9), 0, .068 * Math.sin(time * 1.7), () => {
    smile(m,hurt,1);
    sunHelmet(m);
    const wave = .5 + .5 * Math.sin(time * 2.49);
    neckerchief(m,wave,stride);
    const x=-.482-wave*.084+.063*Math.sin(time*4.98),y=.69+.184*wave;
    m.curve([[-.328,.674,.038,.087,leaf],[-.449,.584+.071*wave,.071,.085,leaf],[x,y-.033,.131,.062,skin]],10);
    m.group(x,y,.143,.097,()=>mitten(m,-1,skin,cream,false,true),1.024,.103,2.904-.644*Math.sin(time*4.98));
    m.curve([[.343,.674,.036,.094,leaf],[.466,.559,.136,.084,leaf],
      [.454,.61,.246,.063,skin]],10);
    // Place the lower crease between the palm and thumb. Turn the map
    // toward the listener while the other hand waves.
    m.group(.441,.626,.308,-.243-.116*wave,()=>{
      m.group(.064,.177,.073,0,()=>streetPlan(m),.984,-.083,.129+.068*wave);
      m.group(0,0,.046,0,()=>mitten(m,1,skin,cream),1.047,-.341,.186);
    },1,.104*stride);
  });
}


export function chicken(m, { form, time = 0, walk = 0, swing = 0, hurt = 0 } = {}) {
  const phase = time * 18;
  const peck = ease(swing, .29, .53) - ease(swing, .57, .87);
  const stretch = ease(swing, 0, .27) - ease(swing, .27, .49);
  const {stage,habitat,rays=3,mane=1,fan:spread=1}=form||{};
  const young=stage==='young',spurred=stage==='feral'||stage==='dire';
  const plumage = hurt > .29 ? 0xffd0c2 : young?0xffdb79:0xfff4d7;
  const idle=(1-walk)*(1-peck);
  const tilt=young?-.21:stage==='wild'?.18:stage==='dire'?-.157:stage==='feral'?.26:habitat?.133:0;
  const step=(young?.051:stage==='feral'?.098:stage==='wild'?.074:habitat?.047:0)*idle;
  const rest=habitat?stage==='feral'?.222:stage==='elder'?.92:stage==='wild'?.208:stage==='dire'?1.079:.698:spurred?.369:young?.108:0;
  const wing = Math.sin(time * 6.25) * .08 + peck * .925 + walk * .18+rest*idle;
  for (const d of sides) {
    const lift=d===(habitat?-1:1)?step:0;
    const z = d * Math.sin(phase) * walk * .115+lift*.933;
    const y = .036 + Math.max(0, d * Math.cos(phase)) * walk * .087+lift;
    if(spurred)m.curve([[d*.092,y+.064,z-.013,.021,brass],
      [d*.117,y+.038,z-.071,.014,gold],[d*.121,y+.067,z-.122,.002,glint]],6);
    m.rod(d * .092, .214, -.04, d * .092, y, z, .025, brass, 7);
    for(let j=-1;j<=1;j++)m.curve([[d*.092,y,z-.032,.021,brass],
      [d*.092+j*.032,y+.012,z+.039,.024,gold],[d*.092+j*.061,y-.013,z+.108-j*j*.018,.009,glint]],6);
  }
  m.group(0, .311 + walk * Math.abs(Math.sin(phase)) * .044, peck * .163 - .069 * hurt, 0, () => {
    breast(m,plumage,cream,.218,.19,.31);
    for (const d of sides) {
      m.group(.187 * d, .084, .04, -d*rest*idle, () => {
        henWing(m,d,plumage);
      }, 1, -.22, wing * d);
    }
    m.group(0,0,0,habitat?-.267:0,()=>fan(m,plumage,form),1,
      (young?-.426:stage==='feral'?.334:stage==='elder'&&habitat?.426:habitat?-.293:0)*idle);
    // Snap forward, then lift the head separately from the legs.
    m.group(0, .101, .139, .12 * Math.sin(time * 3.2)+(habitat&&stage==='elder'?.329:habitat?-.369:stage==='elder'?.267:0)*idle, () => {
      m.lathe([[-.131,0,0,plumage],[.018,.164,.171,plumage,.047],
        [.106,.129,.112,plumage,.046],[.177,.116,.112,plumage,.055],
        [.23,.121,.109,plumage,.063],[.277,0,0,plumage,.076]],13,true,true);
      m.group(0,.248,.078,0,()=>{
        const crown=birdHead(m,plumage,cream,.167,.184,.153);
        for(const d of sides){
          const [x,y,z]=crown(.139,d*1.273,.003);
          m.group(x,y,z,d*.643,()=>{
            m.ellipsoid(0,0,-.011,.052,.051,.02,0xd7944d,10,5);
            iris(m,0,0,.003,.036,0x984321,cream,.912);
            m.curve([[-.046*d,.016,.009,.004,leather],[-.019*d,.04,.01,.01,leather],
              [.013*d,.046,.007,.008,leather],[.051*d,.04,-.016,.002,0xc08a58]],6);
          },1,-.163);
        }
      });
      ruff(m,plumage,form);
      for (const d of sides) {
        if(!young){
          m.sweep([[d*.023,.219,.226,.014,red],[d*.034,.151,.24,.034,red],
            [d*.038,.105,.235,.047,coral],[d*.037,.082,.228,.028,red],
            [d*.036,.074,.227,0,red]],8,true);
        }
      }
      beak(m);
      const n=young?3:spurred?rays+2:Math.min(7,rays+2);
      for(let i=0;i<n;i++){
        const q=2*i/(n-1)-1,z=.051+.098*q;
        const h=(young?.067:spurred?.219:.135)*mane*(1-.483*q*q);
        const a=spurred?.143:stage==='elder'?.018:.061;
        const x=habitat?.038*(i%2?1:-1):0;
        m.sweep([[0,.366-.029*q*q,z,.032,red],[x*.31,.38+h*.29,z-a*.112,.038,coral],
          [x*.63,.381+h*.686,z-a*.539,.039,red],
          [x*spread,.374+h,z-a,.025,coral],[x*spread,.387+h,z-a-.006,0,red]],7,true);
      }
    }, young?.917:1, .04 + tilt*idle + peck * .984 - stretch * .24 + .076 * Math.sin(phase) * walk);
  }, 1, .133 * peck - .16 * hurt);
}

export function boar(m, { key = 'wild_boar', form, time = 0, walk = 0, swing = 0, hurt = 0, furColour = 0xa65c3c, maneColour = 0x633031, backDetail, held, build } = {}) {
  const phase = time * 13;
  const brace = ease(swing, 0, .29) - ease(swing, .29, .53);
  const rush = ease(swing, .29, .53) - ease(swing, .58, 1);
  const fur = hurt > .31 ? 0xef9c69 : furColour;
  const mane = key==='wild_boar'?0x572638:maneColour;
  const breath=.018*Math.sin(time*3.7);
  const {height=.486,stance=.164,headSize=1,tilt=0,ear=1,fold=0,turn=0,lean=0,plant=0}=build||{};
  const h=height+breath-.067*brace+.024*rush;
  const charge=.201*rush-.093*(brace+hurt);
  for(const d of sides)for(const f of sides){
    const front=f>0,z=front?.174:-.376;
    const foot=z+charge*.42+f*d*Math.sin(phase)*walk*.159+plant*d*f*(1-walk)*(1-rush);
    const lift=Math.max(0,f*d*Math.cos(phase))*walk*.106;
    const ankle=d*stance;
    haunch(m,ankle,h,z+charge,ankle,lift+.062,foot,.079,fur,front,d,true);
    hoof(m,ankle,lift,foot,.086,ink);
  }
  m.group(0,h,charge,0,()=>{
    const flank=contour(m,[[-.624,0,-.019,-.019],[-.583,.14,-.103,.127],[-.478,.21,-.181,.223],
      [-.334,.247,-.207,.257,.169],[-.146,.258,-.227,.268,.133],[.032,.281,-.239,.299,.069],
      [.166,.268,-.232,.307,.122],[.277,.244,-.21,.253,.122],
      [.374,.185,-.173,.169],[.498,0,0,0]],fur,{back:mane,belly:0xd28e59,n:18});
    if(!build?.armour)bristles(m,fur,mane,flank,form);
    backDetail?.(flank);
    const swish=.082*Math.sin(7*time);
    m.curve([[0,.107,-.526,.021,mane],[swish*.4,.035,-.633,.019,fur],
      [swish,-.086,-.67,.013,mane],[swish,-.169,-.635,.009,mane]],6);
    lock(m,swish,-.143,-.649,.011,-.114,.045,.023,mane,ink);
    m.group(0,.024,.326,.042*Math.sin(time*3.7)+turn*(1-rush),()=>{
      contour(m,[[-.221,0,.041,.041],[-.126,.216,-.11,.181],[-.037,.252,-.16,.219],
        [.061,.228,-.204,.186,-.148],[.159,.178,-.213,.136,-.12],
        [.249,.134,-.207,.034],[.339,.114,-.181,-.024],
        [.398,.106,-.173,-.041],[.422,0,-.088,-.088]],fur,
        {n:18,back:mane,belly:0xdd995d,bib:-.69});
      for(const d of sides){
        m.group(.159*d,.16,.008,d*.617,()=>pinna(m,d,.082,.114,mane,0xdb866f,1.089),
          ear,-.187-.116*fold,-(.612+fold*(.811+.189*d))*d);
        m.group(.164*d,.039,.156,d*.687,()=>{
          m.ellipsoid(0,0,-.003,.055,.043,.019,mane,11,7);
          iris(m,0,0,.004,.042,0xb96a24,cream,.803);
          m.curve([[-.046*d,.009,.023,.006,mane],[-.016*d,.039,.02,.017,ink],
            [.042*d,.057,.002,.016,mane],[.081*d,.066,-.021,.002,mane]],6);
        });
      }
      snout(m,fur,mane,form);
      held?.();
    },headSize*1.067,tilt-.113+(build?.bracePitch??.383)*brace-.348*rush+.046*walk*Math.sin(phase),lean*(1-rush));
  },1,-.125*hurt,.039*Math.sin(phase)*walk);
}
