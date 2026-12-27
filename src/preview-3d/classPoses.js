import { swingTool } from './models/swingTool.js';
import { edge } from './models/edge.js';
import { socket } from './models/contact.js';
import {spellPages} from './models/offhand.js';
import {carryGuard} from './models/shields.js';
import {focus} from './models/foci.js';
import {archedBow,nockPoint} from './models/bows.js';
import {ABILITY_BY_ID} from '../data/abilities.js';
import {blade} from './models/blades.js';
import {revolver,scopeRifle,triggerPose,bore,straightBore} from './models/firearms.js';
import { freeHand } from './models/finish.js';
import { jobPose, outlets } from './models/professions.js';
import { martial } from './models/arms.js';
import { arm, ease } from './models/joints.js';
export { ease };
// The same local +Z forward axis as the player. Shot effects start at the
// muzzle, nocked arrowhead or crystal when the hands reach the release beat.
export const releasePoint = { ...outlets,
  archer: [-.147,.958,1.35], ranger: [-.147,.979,1.49], pistoler: straightBore,
  sniper: [-.146,.9,.371+bore.rifle], wizard: [-.26,1.04,1.40], sorcerer: [-.22,.96,1.25],
};
const gold = 0xffbc3e, glint = 0xffed92, steel = 0x9cb9cf, silver = 0xe8f5ff;
const leather = 0x7a3b2c;
const sides = [-1, 1];

function panel(m, a, b, c, d, colour) {
  m.tri(a, b, c, colour);
  m.tri(a, c, d, colour);
}

function woodAxe(m,edge) {
  m.frustum(0, .38, 0, .038, .033, 1.07, leather, 7);
  m.ellipsoid(0, -.136, 0, .062, .055, .062, gold, 6, 4);
  m.box(0, .815, -.03, .15, .19, .2, edge||steel);
  for (const d of sides) {
    const x = .066 * d;
    panel(m, [x, .74, .036], [x, .904, .036], [x * .65, .983, .231], [x * .65, .607, .231], edge||0x527692);
    panel(m, [x * .65, .607, .231], [x * .65, .983, .231], [0, .981, .281], [0, .606, .281], silver);
  }
  for (const [y, t] of [[.74,.607],[.904,.983]]) {
    panel(m, [-.066,y,.036], [.066,y,.036], [.043,t,.231], [-.043,t,.231], steel);
    m.tri([-.043,t,.231], [.043,t,.231], [0,t,.281], silver);
  }
  m.frustum(0, .704, 0, .057, .057, .052, gold, 6);
}

function swordMotion({t, ready, release, active, stride, tuck, axe, skill}) {
  const guard = !axe && (skill==='parry' || skill==='swordsman_technique');
  const block = guard ? active : skill==='riposte' ? ready : 0;
  const high = skill==='swordsman_technique' ? block : 0;
  const overhead = axe || skill==='heroic_strike', thrust = skill==='riposte';
  const strike = guard ? 0 : release;
  const focus = skill==='battle_focus';
  const arc = guard || thrust || overhead ? 0 : (focus ? 1.18 : 1)*(ease(t,.53,.71)-ease(t,.71,1));
  const chop = overhead ? ease(t,.53,.73)-ease(t,.73,1) : 0;
  const lift = (guard ? 0 : ready) * (overhead ? 1.23 : thrust ? .18 : 1);
  const hand = [-.472+.33*strike+.363*arc+.085*block,
    .565+(focus ? .166 : .39)*lift+.123*strike-.143*chop+.14*block,
    .219+(thrust ? .53 : .379)*strike-.12*lift+.066*stride+.252*block+.176*arc];
  const yaw = overhead ? -.15+.24*strike : thrust ? -.23+.34*strike : -.38-.84*lift+.49*strike+1.29*arc;
  const pitch = .716-(overhead ? 1.01 : .23)*lift+.796*strike+.52*chop+.52*arc-.513*block;
  return {hand,yaw,pitch:pitch*(1-tuck),roll:.105*(1-strike)-.516*block,
    arc,lift,block,high,strike,guard};
}
function sword(m,p) {
  const {axe,implement,trim,kit,stride}=p;
  const {hand,yaw,pitch,roll,arc,lift,block,high,strike,guard}=swordMotion(p);
  if(!guard)edge(m,p,swordMotion);
  arm(m,-1,hand,trim);
  m.group(...hand,yaw,()=>axe?woodAxe(m,implement?.colour):blade(m,'swordsman',-1,kit?.pattern),1,pitch,roll);
  const shield = [.482+.086*arc-.362*block, .583+.19*block+.179*high+.093*lift, .267-.111*strike-.078*stride+.36*block];
  arm(m,1,shield,trim);
  if (axe||kit?.shield===false||carryGuard(m,kit,shield,.57+.33*strike-.57*block,-.44*high)) return;
  m.group(...shield,.57+.33*strike-.57*block,()=>{
    m.ellipsoid(0,0,.102,.235,.264,.08,gold,10,5);
    m.ellipsoid(0,0,.122,.202,.224,.082,kit?.guard||0x315478,10,5);
    m.box(0,0,.202,.041,.276,.023,glint);
    m.box(0,.044,.203,.17,.041,.024,glint);
  },1,-.44*high);
}

function knifeMotion(p,d) {
  const {side,skill,t,stride,ready,release}=p;
  const thrust=skill==='backstab'||skill==='shadow_step';
  const cross=p.both||skill==='vanish'||skill==='rogue_technique';
  const cut=d===side||cross;
  const wind=cut?ready:0,hit=cut?release:0;
  const sweep=!cut||thrust?0:ease(t,.53,.683)-ease(t,.683,1);
  const hand=[d*(.464+.134*wind-.326*hit-.161*sweep),
    .537+.292*wind+.162*hit+(cross?d*.142*hit:0)-.144*sweep,
    .281+.08*d*stride-.219*wind+(thrust?.512:.411)*hit+.172*sweep];
  const yaw=d*(.43+.84*wind-(cross?.83:.64)*hit-1.13*sweep);
  return {hand,yaw,pitch:.74+.809*hit-.59*wind+.516*sweep,roll:-d*.245,cut};
}
function knives(m,p) {
  for(const d of sides){
    if(d>0&&p.kit?.dual===false){freeHand(m,p,d);continue;}
    const {hand,yaw,pitch,roll,cut}=knifeMotion(p,d);
    const pattern=d===1?p.kit?.otherPattern:p.kit?.pattern;
    if(cut)edge(m,p,knifeMotion,d,pattern);
    arm(m,d,hand,p.trim);
    m.group(...hand,yaw,()=>blade(m,'rogue',d,pattern),1,pitch,roll);
  }
}

// Draw, anchor, then release. The fingers stay on the string until release.
// Longbows have a longer pull and thicker limbs. The Ranger's self buffs
// ready the bow without nocking a phantom arrow.
function bow(m, {id,kit,skill,t,trim,stride,tuck,ready,active,hit,total}) {
  const long = id==='ranger', buff = ABILITY_BY_ID[skill]?.kind==='buff';
  const rain = skill==='arrow_rain';
  const aimed = skill==='archer_technique' || skill==='eagle_eye';
  const lift = (hit>0 ? 1 : ease(t,0,aimed ? .21 : .28)) - (hit+1===total ? ease(t,.69,1) : 0);
  const tension = buff ? 0 : ease(t,.168,.48)-ease(t,.53,.579);
  const [bx,by,bz] = releasePoint[id];
  const x = .478+((rain?.307:bx)-.478)*lift;
  const y = (long ? .779 : .647)+((rain?1.335:by-.045)-(long ? .779 : .647))*lift;
  const z = .308+((rain?.781:long ? .931 : .843)-.308)*lift-.046*stride*(1-lift);
  const pitch = rain ? -.814*lift : 0;
  const tilt = .319*(1-lift)+.74*tuck + (rain?-.743*lift:skill==='disengage' ? .51*ready : skill==='quick_volley' ? .31*lift : 0);
  const string = -.207-(long ? .293 : .207)*tension;
  const arrowLength = bz-(long ? .931 : .843)+(long ? .50 : .414);
  const nockY = .045;
  const pull = buff ? 0 : ease(t,0,.183)-ease(t,.532,.954);
  const yaw=-.71*(1-lift);
  const free = skill==='eagle_eye' ? [-.185,1.237,.433] :
    skill==='disengage' ? [-.717,.817,.128] :
    skill==='ranger_technique' ? [-.25,1.209,.388] :
    skill==='steady_aim' ? [.045,.719,.543] :
    skill==='deadeye' ? [-.305,.999,.394] :
    skill==='camouflage' ? [-.332,.638,.395] : [x,.917,z-.207];
  const draw=nockPoint(x,y,z,nockY,string,yaw,pitch,tilt);
  // Fingers relax past the cheek after release instead of following the
  // string back to the riser as the limbs straighten.
  if(t>=.53&&!buff){
    const relax=ease(t,.53,.614);
    const release=nockPoint(x,y,z,nockY,-(long?.5:.414),yaw,pitch,tilt);
    draw[0]=release[0]-.177*relax;
    draw[1]=release[1]-.037*relax;
    draw[2]=release[2]-.085*relax;
  }
  const blend = buff ? active : pull;
  const hand = [-.472,.572,.204].map((v,i)=>v+((buff ? free : draw)[i]-v)*blend);
  hand[2] += .21*Math.sin(Math.PI*blend);
  const raising=buff?0:pull;
  arm(m,1,[x,y,z],trim,[.511-(rain?.086:.32)*lift,.505+(rain?.535:.212)*lift,.219+.337*lift]);
  arm(m,-1,hand,trim,[-.521-.036*raising,.457+(rain?.469:.434)*raising,.184-(rain?-.152:.067)*raising]);
  m.group(x,y,z,yaw,()=>archedBow(m,long,tension,nockY,string,kit?.pattern,
    !buff&&t>.177&&t<.53?arrowLength:0),1,pitch,tilt);
}

function pistols(m,p) {
  const {t,trim,side,skill,hit,total,stride,tuck,active}=p;
  const cover = skill==='pistoler_technique';
  const fan = skill==='fan_the_hammer' || skill==='bullet_hell';
  // Keep both barrels facing downrange through a burst. Only the firing
  // wrist lifts in recoil, then it settles before its next shot.
  const lift = (hit ? 1 : ease(t,0,skill==='quickdraw' ? .264 : .433)) -
    (hit+1===total ? ease(t,.728,1) : 0);
  const recoil = ease(t,.56,.681)-ease(t,.681,.891);
  for (const d of sides) {
    if (d>0&&p.kit?.dual===false) { freeHand(m,p,d); continue; }
    const kick = (p.both||d===side) && !cover ? recoil : 0;
    const aim = cover ? 0 : lift;
    const brace = cover ? active : 0;
    const {hand,yaw,pitch,roll}=triggerPose(d,fan,aim,brace,kick,stride,d!==side&&!p.both,tuck);
    arm(m,d,hand,trim);
    const index=p.both||d===side?ease(t,.336,.51):0;
    const cock=index*(1-ease(t,.504,.542));
    const pattern=d===1?p.kit?.otherPattern:p.kit?.pattern;
    m.group(...hand,yaw,()=>{revolver(m,pattern,index,cock);socket(m,p.id,0,bore.height,bore.length,d);},1,pitch,roll);
  }
}

function rifle(m, {t,skill,trim,tuck,stride,kit}) {
  const brace = skill==='hold_breath' || skill==='collateral';
  const lift = ease(t,0,brace ? .279 : .407)-ease(t,.756,1);
  const kick = (ease(t,.553,.64)-ease(t,.64,.893))*(skill==='collateral' ? 1.31 : skill==='sniper_technique' ? .78 : 1);
  const pitch = .214*(1-lift)-.147*kick-.392*tuck;
  const yaw = 1.14*(1-lift);
  // Pivot the rifle at the shoulder. The scope's eyepiece centres on the
  // left arc of the smile at full lift. The face itself stays unchanged.
  const x = -.425+.279*lift;
  const y = .561+.339*lift+.03*kick+.017*stride*(1-lift);
  const z = .327+.044*lift-.073*kick;
  const hand = (distance,drop) => {
    const forward = distance*Math.cos(pitch)-drop*Math.sin(pitch);
    return [x+Math.sin(yaw)*forward,y-distance*Math.sin(pitch)-drop*Math.cos(pitch),z+Math.cos(yaw)*forward];
  };
  // Pull the bolt back during recovery, then chamber before lowering.
  const cycle = ease(t,.654,.743)-ease(t,.743,.877);
  const grip = hand(.183-.043*cycle,.096-.096*cycle);
  grip[0]-=.096*cycle;
  arm(m,-1,grip,trim);
  // Cradle the fore-end under the stock with the elbow tucked in. Move
  // the palm back along the rail as the rifle comes across the body.
  const rest=hand(.564-.116*lift,.108);
  rest[0]+=.053*lift;
  arm(m,1,rest,trim,[.448-.126*lift,.404+.057*lift,.271+.171*lift]);
  m.group(x,y,z,yaw,()=>{scopeRifle(m,kit?.pattern,cycle);socket(m,'sniper',0,0,bore.rifle);},1,pitch);
}

function cast(m, {id,kit,skill,t,time,ready,release,active,stride,tuck,trim}) {
  const wizard = id==='wizard';
  const sky = skill==='wizard_meteor' || skill==='chaos_storm';
  const defend = skill==='mana_shield' || skill==='wizard_technique';
  const pull = skill==='soul_siphon' ? ease(t,.53,.778)-ease(t,.778,1) : 0;
  const thrust = sky || defend ? 0 : release;
  const [x,y,z]=releasePoint[id], reach = wizard ? .806 : .662;
  const grip = [
    -.501+(x+.501)*thrust-.166*ready,
    .612+(y-.612)*thrust+.242*ready+(sky ? .527 : defend ? .219 : 0)*release,
    .222+(z-reach-.222)*thrust+.262*ready+.069*stride*(1-active),
  ];
  arm(m,-1,grip,trim);
  const pitch = .283*(1-active)+Math.PI*.5*thrust-.272*ready+.611*tuck;
  m.group(...grip,0,()=>focus(m,wizard,time,kit?.pattern,release),1,pitch,.129*(1-thrust));
  // Conjuring gathers above the head. A siphon curls back into the palm,
  // while a ward fans out from the chest and closes in front of the face.
  const wide = skill==='arcane_power' || skill==='hex' ? .183 :
    skill==='elemental_bolt' || skill==='sorcerer_technique' ? -.267 : 0;
  const high = skill==='wizard_technique' ? .047 : skill==='dark_pact' ? .513 : .169;
  const hand = [.448-.367*ready+wide*release-.246*pull,
    .529+high*ready+.32*thrust+(sky ? .624 : defend ? .374 : 0)*release,
    .256+.226*ready+.24*release+.175*thrust-.213*pull];
  if(kit?.guardPattern?.tome){
    hand[0]=Math.max(.296,hand[0]);
    hand[1]=Math.min(.614,hand[1]);
  }
  arm(m,1,hand,trim);
  spellPages(m,kit,hand,time,t,active);
}

export function wield(m,p) {
  if (p.work==='woodcut') return swingTool(m,p,()=>woodAxe(m,p.implement?.colour));
  if (p.axe) return sword(m,p);
  if (p.id==='novice'||p.kit?.armed===false) {
    for (const d of sides) freeHand(m,p,d);
    return;
  }
  if (p.skill==='second_wind') {
    // Bring both palms to the chest to recover, then return to ready.
    for (const d of sides) {
      const hand=[d*(.459-.356*p.active),.566+.06*p.active,.292+.19*p.active];
      arm(m,d,hand,p.trim);
      if(d>0)carryGuard(m,p.kit,hand,.42-.36*p.active);
    }
    return;
  }
  switch(p.id) {
    case 'rogue': return knives(m,p);
    case 'ranger':
    case 'archer': return bow(m,p);
    case 'pistoler': return pistols(m,p);
    case 'sniper': return rifle(m,p);
    case 'sorcerer':
    case 'wizard': return cast(m,p);
    case 'lancer': case 'halberdier': case 'samurai': case 'juggernaut':
    case 'knight': case 'berserker': case 'gladiator': case 'paladin':
    case 'dancer': case 'brawler': case 'ninja': case 'monk': case 'corsair': return martial(m,p);
    case 'swordsman': return sword(m,p);
    default: return jobPose(m,p);
  }
}
