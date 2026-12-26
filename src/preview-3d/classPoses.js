import { freeHand, metal } from './models/finish.js';
import { jobPose, outlets } from './models/professions.js';
import { martial } from './models/arms.js';
import { arm, ease } from './models/joints.js';
export { ease };
// The same local +Z forward axis as the player. Shot effects start at the
// muzzle, nocked arrowhead or crystal when the hands reach the release beat.
export const releasePoint = { ...outlets,
  archer: [.17,.97,1.35], ranger: [.17,1.02,1.49], pistoler: [-.31,.89,1.10],
  sniper: [-.146,.9,1.76], wizard: [-.26,1.04,1.40], sorcerer: [-.22,.96,1.25],
};
const ink = 0x302438, skin = 0xffe2aa, cream = 0xffefce;
const gold = 0xffbc3e, glint = 0xffed92, steel = 0x9cb9cf, silver = 0xe8f5ff;
const leather = 0x7a3b2c, brass = 0xbb6b2b, dark = 0x384363;
const sides = [-1, 1];

function panel(m, a, b, c, d, colour) {
  m.tri(a, b, c, colour);
  m.tri(a, c, d, colour);
}

function blade(m, axe, edge) {
  m.frustum(0, axe ? .38 : .028, 0, .038, .033, axe ? 1.07 : .35, leather, 7);
  m.ellipsoid(0, -.136, 0, .062, .055, .062, gold, 6, 4);
  if (axe) {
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
    return;
  }
  m.box(0, .18, 0, .37, .061, .079, gold);
  m.ellipsoid(0, .18, 0, .07, .078, .061, 0x1cafd4, 7, 4);
  // The ridge runs all the way from the guard up into the point.
  for (const d of sides) for (const s of sides) {
    const colour = d === s ? silver : steel;
    panel(m, [d * .071, .204, 0], [0, .204, s * .03], [0, .886, s * .025], [d * .065, .886, 0], colour);
    m.tri([d * .065, .886, 0], [0, .886, s * .025], [0, 1.067, 0], colour);
  }
}

function sword(m, {t, ready, release, active, stride, tuck, axe, skill, trim, kit, implement}) {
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
  arm(m,-1,hand,trim);
  const yaw = overhead ? -.15+.24*strike : thrust ? -.23+.34*strike : -.38-.84*lift+.49*strike+1.29*arc;
  const pitch = .716-(overhead ? 1.01 : .23)*lift+.796*strike+.52*chop+.52*arc-.513*block;
  m.group(...hand,yaw,()=>blade(m,axe,implement?.colour),1,pitch*(1-tuck),.105*(1-strike)-.516*block);
  const shield = [.482+.086*arc-.362*block, .583+.19*block+.179*high+.093*lift, .267-.111*strike-.078*stride+.36*block];
  arm(m,1,shield,trim);
  if (axe||kit?.shield===false) return;
  m.group(...shield,.57+.33*strike-.57*block,()=>{
    m.ellipsoid(0,0,.102,.235,.264,.08,gold,10,5);
    m.ellipsoid(0,0,.122,.202,.224,.082,kit?.guard||0x315478,10,5);
    m.box(0,0,.202,.041,.276,.023,glint);
    m.box(0,.044,.203,.17,.041,.024,glint);
  },1,-.44*high);
}

function knives(m,p) {
  const {side, skill, t, trim, stride, ready, release}=p;
  const thrust = skill==='backstab' || skill==='shadow_step';
  const cross = p.both||skill==='vanish' || skill==='rogue_technique';
  for (const d of sides) {
    if (d>0&&p.kit?.dual===false) { freeHand(m,p,d); continue; }
    const start=m.count;
    const cut = d===side || cross;
    const wind = cut ? ready : 0, hit = cut ? release : 0;
    const sweep = !cut || thrust ? 0 : ease(t,.53,.683)-ease(t,.683,1);
    const hand = [d*(.464+.134*wind-.326*hit-.161*sweep),
      .537+.292*wind+.162*hit+(cross ? d*.142*hit : 0)-.144*sweep,
      .281+.08*d*stride-.219*wind+(thrust ? .512 : .411)*hit+.172*sweep];
    arm(m,d,hand,trim);
    const yaw = d*(.43+.84*wind-(cross ? .83 : .64)*hit-1.13*sweep);
    m.group(...hand,yaw,()=>{
      m.frustum(0,0,0,.04,.04,.291,dark,6);
      m.box(0,.131,0,.248,.041,.06,gold);
      m.ellipsoid(0,-.14,0,.051,.051,.051,trim,6,3);
      for (const s of sides) for (const f of sides) {
        const shoulder = [s*.084,.154,0], mid = [s*.055,.378,0];
        const bevel = [0,.153,f*.036];
        const colour = f===s ? silver : steel;
        m.tri(shoulder,bevel,mid,colour);
        m.tri(mid,bevel,[.06*d,.556,0],colour);
      }
    },1,.74+.809*hit-.59*wind+.516*sweep,-d*.245);
    metal(m,start,d===1?p.kit?.second:p.kit?.main);
  }
}

// Draw, anchor, then release. The fingers stay on the string until release.
// Longbows have a longer pull and thicker limbs. The Ranger's self buffs
// ready the bow without nocking a phantom arrow.
function bow(m, {id,kit,skill,t,trim,stride,tuck,ready,active,hit,total}) {
  const long = id==='ranger', buff = long && !!skill;
  const rain = skill==='arrow_rain';
  const aimed = skill==='archer_technique' || skill==='eagle_eye';
  const lift = (hit>0 ? 1 : ease(t,0,aimed ? .21 : .28)) - (hit+1===total ? ease(t,.69,1) : 0);
  const tension = buff ? 0 : ease(t,.125,.49)-ease(t,.51,.559);
  const [bx,by,bz] = releasePoint[id];
  const x = .478+(bx-.478)*lift, y = (long ? .779 : .647)+(by-.045-(long ? .779 : .647))*lift;
  const z = .308+((long ? .931 : .843)-.308)*lift-.046*stride*(1-lift);
  const pitch = rain ? -1.005*lift : 0;
  const tilt = .319*(1-lift)+.74*tuck + (skill==='disengage' ? .51*ready : skill==='quick_volley' ? .31*lift : 0);
  const string = -.207-(long ? .293 : .207)*tension;
  const arrowLength = bz-(long ? .931 : .843)+(long ? .50 : .414);
  const nockY = .045;
  const pull = buff ? 0 : ease(t,0,.183)-ease(t,.532,.954);
  const drawZ = z+string;
  const free = skill==='ranger_technique' ? [-.25,1.209,.388] :
    skill==='steady_aim' ? [.045,.719,.543] :
    skill==='deadeye' ? [-.305,.999,.394] :
    skill==='camouflage' ? [-.332,.638,.395] : [x,.917,z-.207];
  const draw = [x-Math.sin(tilt)*nockY, y+Math.cos(tilt)*Math.cos(pitch)*nockY-Math.sin(pitch)*string,
    pitch ? z+Math.sin(pitch)*nockY+Math.cos(pitch)*string : drawZ];
  const blend = buff ? active : pull;
  const hand = [-.472,.572,.204].map((v,i)=>v+((buff ? free : draw)[i]-v)*blend);
  hand[2] += .21*Math.sin(Math.PI*blend);
  arm(m,1,[x,y,z],trim);
  arm(m,-1,hand,trim);
  m.group(x,y,z,-.71*(1-lift),()=>{
    const length = long ? .723 : .525;
    m.rod(0,-.136,0,0,.136,0,.037,leather,6);
    for (const d of sides) {
      const tip = [0,d*(length-.058*tension),-.201-.088*tension];
      const joint = [0,d*length*.629,-.033-.03*tension];
      m.rod(0,d*.114,0,...joint,long ? .041 : .034,kit?.main||(long ? 0x804423 : brass),6);
      m.rod(...joint,...tip,.025,kit?.enamel||gold,6);
      m.rod(...tip,0,nockY,string,.009,cream,4);
      m.rod(0,d*.082,0,0,d*.143,0,.045,gold,8);
      m.ellipsoid(0,joint[1],joint[2],.049,.067,.046,long?0x54cfc8:glint,8,5);
      if (long) m.rod(...tip,0,tip[1]+.058*d,tip[2]+.027,.017,glint,5);
    }
    if (!buff && t>.177 && t<.53) {
      const head=string+arrowLength;
      m.rod(0,nockY,string,0,nockY,head-.076,.014,leather,5);
      m.group(0,nockY,head-.066,0,()=>m.frustum(0,0,0,.049,0,.132,silver,6),1,Math.PI/2);
    }
  },1,pitch,tilt);
}

function revolver(m) {
  m.rod(0,-.118,-.057,0,.083,.015,.055,leather,6);
  m.box(0,.096,.087,.114,.107,.274,dark);
  m.rod(0,.091,.044,0,.091,.201,.081,brass,8);
  m.rod(0,.113,.171,0,.113,.491,.051,steel,8);
  m.rod(0,.113,.436,0,.113,.51,.061,dark,8);
  m.box(0,.173,.46,.026,.044,.049,gold);
  m.box(0,.036,.259,.058,.046,.165,dark);
}

function pistols(m,p) {
  const {t,trim,side,skill,hit,total,stride,tuck,active}=p;
  const cover = skill==='pistoler_technique';
  const fan = skill==='fan_the_hammer' || skill==='bullet_hell';
  // Keep both barrels facing downrange through a burst. Only the firing
  // wrist lifts in recoil, then it settles before its next shot.
  const lift = (hit ? 1 : ease(t,0,skill==='quickdraw' ? .264 : .433)) -
    (hit+1===total ? ease(t,.728,1) : 0);
  const recoil = ease(t,.53,.654)-ease(t,.654,.889);
  for (const d of sides) {
    if (d>0&&p.kit?.dual===false) { freeHand(m,p,d); continue; }
    const start=m.count;
    const kick = (p.both||d===side) && !cover ? recoil : 0;
    const aim = cover ? 0 : lift;
    const brace = cover ? active : 0;
    const hand = [d*(.479-.138*aim-.245*brace),
      .526+.251*aim+.065*kick+.27*brace-(d!==side && fan ? .049*aim : 0),
      .254+.336*aim-.089*kick+.076*stride*(1-aim)+.23*brace];
    arm(m,d,hand,trim);
    m.group(...hand,d*(.139-.201*aim+.78*brace),()=>revolver(m),
      1,.687*(1-aim)-.376*kick-1.64*brace-.98*tuck,d*(fan ? .206 : .066)*aim);
    metal(m,start,d===1?p.kit?.second:p.kit?.main);
  }
}

function rifle(m, {t,skill,trim,tuck,stride}) {
  const brace = skill==='hold_breath' || skill==='collateral';
  const lift = ease(t,0,brace ? .279 : .407)-ease(t,.756,1);
  const kick = (ease(t,.53,.621)-ease(t,.621,.893))*(skill==='collateral' ? 1.31 : skill==='sniper_technique' ? .78 : 1);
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
  arm(m,1,hand(.604,.121),trim);
  m.group(x,y,z,yaw,()=>{
    m.box(0,-.056,.126,.12,.151,.279,leather);
    m.box(0,-.052,.014,.14,.182,.044,ink);
    m.box(0,-.017,.447,.127,.127,.53,dark);
    m.box(0,-.065,.611,.125,.077,.295,leather);
    m.rod(0,0,.672,0,0,1.32,.042,steel,8);
    m.rod(0,0,1.246,0,0,1.389,.063,ink,8);
    m.rod(0,0,1.273,0,0,1.302,.066,gold,8);
    for (const d of [.185,.401]) m.box(0,.088,d,.061,.164,.049,brass);
    m.rod(0,.205,.061,0,.205,.498,.064,ink,10);
    for (const d of [.03,.506]) m.rod(0,.205,d,0,.205,d+.083,.091,dark,10);
    m.rod(0,.205,.58,0,.205,.59,.072,0x41cde1,10);
    m.rod(0,.205,.034,0,.205,.022,.071,0x287990,10);
    m.box(0,.276,.314,.067,.052,.072,gold);
    const bolt = .236-.096*cycle;
    m.rod(-.045,.019,bolt,-.137,-.023,bolt,.019,steel,6);
    m.ellipsoid(-.14,-.026,bolt,.03,.03,.03,ink,6,4);
  },1,pitch);
}

function focus(m, wizard, trim, time) {
  const wood = wizard ? leather : ink;
  const tail = wizard ? -.483 : -.137, tip = wizard ? .748 : .604;
  m.frustum(0,(tail+tip)*.5,0,.035,.029,tip-tail,wood,7);
  m.frustum(0,tail,0,.048,.046,.079,gold,7);
  m.frustum(0,tip-.113,0,.052,.063,.048,gold,7);
  // The prongs cradle a slowly turning crystal. The wizard's staff has a
  // larger crown, the sorcerer's wand carries a diamond between two horns.
  for (const d of sides) {
    m.rod(0,tip-.108,0,d*.141,tip+.024,0,.029,gold,6);
    m.rod(d*.141,tip+.024,0,d*.113,tip+.142,0,.023,glint,6);
  }
  m.group(0,tip+.058,0,time*2.6,()=>{
    m.frustum(0,-.066,0,0,.092,.132,trim,5);
    m.frustum(0,.066,0,.092,0,.132,wizard ? 0xbeeeff : 0xff99ed,5);
  });
}

function cast(m, {id,skill,t,time,ready,release,active,stride,tuck,trim}) {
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
  m.group(...grip,0,()=>focus(m,wizard,trim,time),1,pitch,.129*(1-thrust));
  // Conjuring gathers above the head. A siphon curls back into the palm,
  // while a ward fans out from the chest and closes in front of the face.
  const wide = skill==='arcane_power' || skill==='hex' ? .183 :
    skill==='elemental_bolt' || skill==='sorcerer_technique' ? -.267 : 0;
  const high = skill==='wizard_technique' ? .047 : skill==='dark_pact' ? .513 : .169;
  const hand = [.448-.367*ready+wide*release-.246*pull,
    .529+high*ready+.32*thrust+(sky ? .624 : defend ? .374 : 0)*release,
    .256+.226*ready+.24*release+.175*thrust-.213*pull];
  arm(m,1,hand,trim);
}

export function wield(m,p) {
  if (p.axe) return sword(m,p);
  if (p.id==='novice'||p.kit?.armed===false) {
    for (const d of sides) freeHand(m,p,d);
    return;
  }
  if (p.skill==='second_wind') {
    // Bring both palms to the chest to recover, then return to ready.
    for (const d of sides) arm(m,d,[d*(.459-.356*p.active),.566+.06*p.active,.292+.19*p.active],p.trim);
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
