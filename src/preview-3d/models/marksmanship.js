import {arm,ease} from './joints.js';
import {track} from './leverage.js';
import {socket} from './contact.js';
import {archedBow,nockPoint,arrow} from './bows.js';
import {revolver,scopeRifle,triggerPose,bore,straightBore} from './firearms.js';
import {freeHand} from './finish.js';

export const firingLine={
  archer:[-.147,.958,1.35],ranger:[-.147,.979,1.49],pistoler:straightBore,
  sniper:[-.146,.9,.371+bore.rifle],
};
const phase=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);
const mix=(x,y,t)=>x+(y-x)*t;
const resting=[-.472,.572,.204];
const pocket=[-.481,.615,.324];

// A buff can include a real attack. For the Ranger's preparation skills
// fit the bow, check the shot or feel for the wind without firing.
function prepare(m,p,idle) {
  const {skill,t,trim,kit,stride,tuck,active}=p;
  const archer=p.id==='archer',camo=skill==='camouflage';
  const focus=skill==='aimed_shot'||skill==='deadeye';
  const high=skill==='ranger_technique'||skill==='deadeye';
  const wind=!!p.recovery&&!archer;
  const look=wind?[-.506,1.272,.414]:camo?[-.401,.617,.374]:high?[-.221,1.208,.43]:[-.263,.795,.395];
  const set=focus?[-.121,.906,.776,.11,-.09,.071]:
    camo?[.341,.616,.402,-.313,.681,1.176]:
    wind?[.559,.617,.251,-.629,.218,.935]:
    high?[.478,.781,.347,-.921,-.06,.18]:
    [-.069,.614,.729,.176,.097,.771];
  const [x,y,z,yaw,pitch,angle]=track(t,[[0,idle],[.37,set],[.684,set],[1,idle]]);
  const roll=angle+tuck*.69;
  const hold=phase(t,.246,.536,.891);
  const strain=focus?.626*hold:0;
  const string=-.207-.293*strain;
  const nock=nockPoint(x,y,z,.045,string,yaw,pitch,roll);
  const reach=archer||focus||skill==='steady_aim';
  const blend=ease(t,0,reach?.237:.319)-ease(t,.705,.984);
  const draw=resting.map((u,i)=>mix(u,(reach?nock:look)[i],blend));
  draw[2]+=.199*Math.sin(blend*Math.PI)-.047*stride*(1-active);
  arm(m,1,[x,y,z],trim);
  arm(m,-1,draw,trim);
  m.group(x,y,z,yaw,()=>archedBow(m,!archer,strain,.045,string,kit?.pattern,
    archer&&t>.25&&t<.737?.921:0),1,pitch,roll);
}

export function bow(m,p) {
  const {id,kit,skill,t,trim,stride,tuck,hit,total}=p;
  const long=id==='ranger',rain=skill==='arrow_rain';
  const low=long?.783:.657;
  const idle=[.478,low,.307-.046*stride,-.71,0,.364];
  if(p.support)return prepare(m,p,idle);
  const first=!hit,last=hit+1===total;
  const [bx,by,bz]=firingLine[id];
  const full=long?.5:.414;
  const extent=long?.978:.888;
  const length=bz-extent+full;
  const pass=rain?[.298,1.076,.708,-.069,-.357,-.353]:
    [.025,low+.093,.713,-.082,.098,.473];
  const reach=[.149,low+.047,.645,-.13,.01,.556];
  const cant=skill==='disengage'?.491:skill==='quick_volley'?(hit%2?-.16:.271):skill==='archer_technique'?.093:0;
  const anchor=rain?[-.011,1.407,.842,.287,-.814,-.361]:[bx-.075,by-.045,extent,.144,0,cant];
  // Thrust the bow outward while the drawing elbow goes back. The front
  // wrist drops slightly only AFTER the string has cleared it.
  const aim=skill==='eagle_eye'?.399:long?.472:.449;
  const follow=anchor.map((v,i)=>v+[.005,.019,-.027,.021,-.052,-.067][i]);
  const [x,y,z,yaw,pitch,angle]=!t&&first?idle:track(t,[[0,first?idle:pass],
    [.216,first?reach:pass],[aim,anchor],[.543,anchor],[.631,follow],[.777,pass],[1,last?idle:pass]]);
  const roll=angle+.71*tuck;
  const stretch=ease(t,.214,aim)-ease(t,.53,.589);
  const tension=stretch-.083*phase(t,.585,.61,.644)+.033*phase(t,.619,.646,.674);
  const string=mix(-.207,-full,tension);
  const nockY=.045;
  const nocked=nockPoint(x,y,z,nockY,string,yaw,pitch,roll);
  const collect=first?resting:pocket;
  const acquire=ease(t,.079,.219);
  const away=ease(t,.642,.934);
  const loose=ease(t,.53,.63);
  const line=t<.53?nocked:nockPoint(x,y,z,nockY,-full,yaw,pitch,roll);
  const hand=line.map((q,i)=>mix(mix(collect[i],q+[-.171,-.043,-.115][i]*loose,acquire),
    (last?resting:pocket)[i],away));
  hand[0]-=.072*phase(t,0,.089,.217);
  hand[1]+=(first?.248:.108)*phase(t,.016,.137,.208);
  hand[2]+=.101*Math.sin(Math.PI*acquire)+.062*Math.sin(Math.PI*away);
  const steady=ease(t,.093,aim)-ease(t,.654,.94);
  const hold=steady+.049*loose*(1-away);
  // At anchor the draw elbow is behind the nock, with the other forearm
  // nearly extended. During a volley both hands pass the same pickup pose.
  const brace=(first?ease(t,.018,aim):.54+.46*ease(t,.23,aim))-
    (last?1:.46)*ease(t,.66,1);
  arm(m,1,[x,y,z],trim,[.497-(rain?.128:.314)*brace,.491+(rain?.509:.247)*brace,.207+.341*brace]);
  arm(m,-1,hand,trim,[-.547-(rain?.006:.124)*hold,.489+(rain?.435:.448)*hold,.193+(rain?.137:.034)*hold]);
  const carry=t>=.097&&t<.219;
  if(carry)m.group(...hand,yaw-.507*(1-acquire),()=>arrow(m,0,0,kit?.pattern,length,long),
    ease(t,.097,.163),pitch-.369*(1-acquire),roll);
  m.group(x,y,z,yaw,()=>{
    archedBow(m,long,tension,nockY,string,kit?.pattern,t>=.219&&t<.53?length:0);
    socket(m,id,0,nockY,length-full);
  },1,pitch,roll);
}

export function pistols(m,p) {
  const {t,trim,side,skill,hit,total,stride,tuck}=p;
  const fan=skill==='fan_the_hammer'||skill==='bullet_hell';
  const quick=skill==='quickdraw',dive=skill==='dive_roll';
  // Start to re-centre the barrel as the elbow takes up the impulse.
  // On alternating shots the opposite gun is already covering the target.
  const lift=(hit?1:ease(t,0,quick?.311:fan?.337:.435))-(hit+1===total?ease(t,.732,1):0);
  const recoil=phase(t,.532,.597,.778)-.096*phase(t,.753,.811,.919);
  const elbow=phase(t,.549,.659,.88);
  const reset=!!p.recovery;
  for(const d of [-1,1]){
    if (d>0&&p.kit?.dual===false){freeHand(m,p,d);continue;}
    const firing=!p.support&&(p.both||d===side);
    const off=phase(t,.116,.431,.864)*(firing||p.support?0:1);
    const aim=p.support?0:lift;
    const brace=p.support?(reset?.541:1)*phase(t,.02,.428,.986):0;
    const impulse=firing?(fan?.713:1)*recoil:0;
    const {hand,yaw,pitch,roll}=triggerPose(d,fan,aim,brace,impulse,stride,false,tuck);
    const give=firing?elbow:0;
    hand[0]+=d*(.049*off+.033*give+.047*phase(t,.074,.207,.389));
    hand[1]+=.024*give-(fan?.07:.048)*off+.041*lift*(1-aim);
    hand[2]-=.068*off+.044*give+.061*(dive?phase(t,.661,.776,.942):0);
    if(reset){
      hand[0]+=d*.132*brace;
      hand[1]+=.169*brace;
    }
    arm(m,d,hand,trim,[d*(.511-.142*aim+.066*give-.093*brace),
      .434+.143*aim+.082*give+.143*brace,.136+.175*aim-.055*give+.108*brace]);
    const index=firing?ease(t,quick?.146:.303,.502):0;
    const cock=index*(1-ease(t,.509,.537));
    const pat=d>0?p.kit?.otherPattern:p.kit?.pattern;
    m.group(...hand,yaw+d*.08*off,()=>{
      revolver(m,pat,index,cock);
      socket(m,p.id,0,bore.height,bore.length,d);
    },1,pitch+.089*off-.57*(reset?brace:0),
      roll+d*(.105*give-.072*off-.618*(reset?brace:0)));
  }
}

export function rifle(m,p) {
  const {t,skill,trim,tuck,stride,kit}=p;
  const brace=skill==='hold_breath'||skill==='collateral';
  const check=p.support,shoulder=brace?.298:.393;
  const lift=ease(t,0,shoulder)-ease(t,.765,1);
  const seat=ease(t,.073,shoulder+.03)-ease(t,.783,1);
  const kick=check?0:phase(t,.531,.583,.767)*(skill==='collateral'?1.206:skill==='sniper_technique'?.814:1);
  const give=check?0:phase(t,.54,.629,.804);
  const pitch=.214*(1-lift)-.069*kick-.038*give-.392*tuck+.047*phase(t,.094,.191,.338);
  const yaw=1.14*(1-lift)+(check?.252*phase(t,.144,.402,.685):0);
  // The eye relief stays fixed for a moment before discharge. Rotate about
  // the butt, let the stock press back, then cycle the bolt with the firing
  // hand while the support hand remains on the fore-end.
  const x=-.425+.279*seat;
  const y=.561+.339*seat+.013*give+.017*stride*(1-seat);
  const z=.327+.044*lift-.042*kick-.014*give+.083*phase(t,0,.206,.389);
  const hand=(distance,drop,side=0)=>{
    const forward=distance*Math.cos(pitch)-drop*Math.sin(pitch);
    return [x+Math.sin(yaw)*forward+Math.cos(yaw)*side,
      y-distance*Math.sin(pitch)-drop*Math.cos(pitch),z+Math.cos(yaw)*forward-Math.sin(yaw)*side];
  };
  const pull=check?0:phase(t,.661,.755,.859);
  const latch=check?0:ease(t,.634,.682)-ease(t,.845,.888);
  const grip=hand(.183+.053*latch-.096*pull,.096-.07*latch-.061*pull,-.137*latch);
  arm(m,-1,grip,trim);
  const rest=hand(.562-.114*lift,.108,.055*lift);
  arm(m,1,rest,trim,[.448-.126*lift,.404+.074*lift,.271+.171*lift]);
  m.group(x,y,z,yaw,()=>{
    scopeRifle(m,kit?.pattern,pull);
    socket(m,'sniper',0,0,bore.rifle);
  },1,pitch);
}
