import {arm,ease} from './joints.js';
import {track} from './leverage.js';
import {socket} from './contact.js';
import {archedBow,nockPoint} from './bows.js';
import {collect,followString,sightBow} from './draw.js';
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
  const high=skill==='ranger_technique';
  const wind=!!p.recovery&&!archer;
  const look=wind?[-.506,1.272,.414]:camo?[-.401,.617,.374]:high?[-.221,1.208,.43]:[-.263,.795,.395];
  const set=camo?[.341,.616,.402,-.313,.681,1.176]:
    wind?[.559,.617,.251,-.629,.218,.935]:
    high?[.478,.781,.347,-.921,-.06,.18]:
    [-.069,.614,.729,.176,.097,.771];
  const [x,y,z,yaw,pitch,angle]=track(t,[[0,idle],[.37,set],[.684,set],[1,idle]]);
  const roll=angle+tuck*.69;
  const hold=phase(t,.246,.536,.891);
  const strain=skill==='steady_aim'?.348*hold:0;
  const string=-.207-.293*strain;
  const nock=nockPoint(x,y,z,.045,string,yaw,pitch,roll);
  const reach=archer||skill==='steady_aim';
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
  if(p.support&&long&&(skill==='aimed_shot'||skill==='deadeye'))return sightBow(m,p,idle,resting);
  if(p.support)return prepare(m,p,idle);
  const first=!hit,last=hit+1===total;
  const [bx,by,bz]=firingLine[id];
  const full=long?.648:.534;
  const extent=long?1.009:.913;
  const length=bz-extent+full;
  const pass=rain?[.298,1.076,.708,-.069,-.357,-.353]:
    [.025,low+.093,.713,-.082,.098,.473];
  const reach=[.198,low+.13,.639,-.119,-.042,.615];
  const cant=skill==='disengage'?.491:skill==='quick_volley'?(hit%2?-.16:.271):skill==='archer_technique'?.093:0;
  const anchor=rain?[-.038,1.396,.841,.252,-.817,-.36]:
    [bx-.067,by-.007,extent,.112,0,cant];
  // Thrust the bow outward while the drawing elbow goes back. The front
  // wrist drops slightly only AFTER the string has cleared it.
  const aim=skill==='eagle_eye'||skill==='deadeye'?.394:long?.427:.463;
  const follow=anchor.map((v,i)=>v+[.024,.021,-.031,.016,-.057,-.104][i]);
  const drop=rain?[.153,1.188,.846,-.183,-.164,-.183]:
    [-.106,low+.196,.829,.031,long?.328:.451,-.224];
  const [x,y,z,yaw,pitch,angle]=!t&&first?idle:track(t,[[0,first?idle:pass],
    [.229,first?reach:pass],[aim,anchor],[.544,anchor],[.607,follow],[.754,drop],[1,last?idle:pass]]);
  const roll=angle+.71*tuck;
  const stretch=ease(t,.267,aim)-ease(t,.53,.57);
  const tension=stretch-.089*phase(t,.568,.591,.619)+.036*phase(t,.613,.64,.672)
    -.016*phase(t,.666,.689,.72);
  const string=mix(-.207,-full,tension);
  const nockY=.045;
  const nocked=nockPoint(x,y,z,nockY,string,yaw,pitch,roll);
  const line=t<=.53?nocked:nockPoint(anchor[0],anchor[1],anchor[2],nockY,-full,
    anchor[3],anchor[4],anchor[5]+.71*tuck);
  const hand=t<.267?collect(m,p,first?resting:pocket,nocked,[yaw,pitch,roll],length,long):
    followString(p,line,last?resting:pocket,long);
  const gather=first?phase(t,0,.132,.269):0;
  const loose=phase(t,.53,.632,.906);
  const hold=ease(t,.225,aim)-ease(t,.659,.991);
  // Keep the draw elbow roughly level with the arrow. The guiding
  // forearm extends first and holds up the bow as the wrist rolls.
  const brace=(first?ease(t,.018,aim):.594+.406*ease(t,.229,aim))-
    (last?1:.406)*ease(t,.691,1);
  arm(m,1,[x,y,z],trim,[.497-(rain?.126:.347)*brace,.473+(rain?.586:.357)*brace,.207+.405*brace]);
  arm(m,-1,hand,trim,[-.547-(rain?.047:.076)*hold-.074*loose-.044*gather,
    .489+(rain?.394:.531)*hold+.446*gather+.055*loose,
    .193-(rain?.09:.299)*hold-.239*gather-.109*loose]);
  m.group(x,y,z,yaw,()=>{
    archedBow(m,long,tension,nockY,string,kit?.pattern,t>=.267&&t<.53?length:0);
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
  const recoil=phase(t,.53,.579,.713)-.168*phase(t,.691,.761,.843)+.044*phase(t,.823,.883,.953);
  const elbow=phase(t,.553,.633,.819)-.106*phase(t,.798,.861,.933);
  const reset=!!p.recovery;
  for(const d of [-1,1]){
    if (d>0&&p.kit?.dual===false){freeHand(m,p,d);continue;}
    const firing=!p.support&&(p.both||d===side);
    const off=phase(t,.116,.431,.864)*(firing||p.support?0:1);
    const aim=p.support?0:lift;
    const brace=p.support?(reset?.541:1)*phase(t,.02,.428,.986):0;
    const impulse=firing?(fan?.527:.718)*recoil:0;
    const {hand,yaw,pitch,roll}=triggerPose(d,fan,aim,brace,impulse,stride,false,tuck);
    const give=firing?elbow:0;
    // The leading wrist levels first. The following revolver tracks
    // the same target just below the firing line rather than copying
    // the recoil. Neither hand goes back to idle between rounds.
    const rise=phase(t,.027,.174,.42)*(hit||p.support?0:1);
    const align=(firing?1:.617)*rise;
    const trail=phase(t,.543,.685,.883)*(firing?0:.038);
    const step=phase(t,.08,.28,.493)*(firing?1:0);
    hand[1]+=.122*align+.047*step-trail;
    hand[2]+=.035*align-.066*step-.071*give;
    hand[0]+=d*(.041*step-.051*align);
    const angle=pitch+.226*rise-.066*step+.047*give;
    hand[0]+=d*(.049*off+.033*give+.047*phase(t,.074,.207,.389));
    hand[1]+=.024*give-(fan?.07:.048)*off+.041*lift*(1-aim);
    hand[2]-=.068*off+.044*give+.061*(dive?phase(t,.661,.776,.942):0);
    if(reset){
      hand[0]+=d*.132*brace;
      hand[1]+=.169*brace;
    }
    arm(m,d,hand,trim,[d*(.511-.142*aim+.066*give-.093*brace),
      .434+.231*aim+.066*give+.143*brace+.072*align-.044*off,.136+.14*aim-.08*give+.108*brace]);
    const index=firing?ease(t,quick?.146:.303,.502):0;
    const cock=index*(1-ease(t,.509,.537));
    const pat=d>0?p.kit?.otherPattern:p.kit?.pattern;
    m.group(...hand,yaw+d*(.08*off-.109*rise+.046*give),()=>{
      revolver(m,pat,index,cock);
      socket(m,p.id,0,bore.height,bore.length,d);
    },1,angle+.137*off-.57*(reset?brace:0),
      roll+d*(.105*give-.072*off-.618*(reset?brace:0)));
  }
}

export function rifle(m,p) {
  const {t,skill,trim,tuck,stride,kit}=p;
  const brace=skill==='hold_breath'||skill==='collateral';
  const check=p.support,shoulder=brace?.292:.377;
  const first=!p.hit,last=p.hit+1===p.total;
  const pickup=first?phase(t,.014,.197,shoulder+.021):0;
  const lift=(first?ease(t,.031,shoulder):1)-(last?ease(t,.813,1):0);
  const seat=(first?ease(t,.067,shoulder+.047):1)-(last?ease(t,.839,1):0);
  const cheek=(first?ease(t,.189,shoulder+.058):1)-(last?ease(t,.771,.898):0);
  const kick=check?0:phase(t,.53,.577,.704)*(skill==='collateral'?1.206:skill==='sniper_technique'?.814:1);
  const give=check?0:phase(t,.541,.627,.769);
  const settle=check?0:phase(t,.636,.713,.824);
  const pitch=.214*(1-lift)-.091*kick-.023*give+.024*settle-.392*tuck-.124*pickup;
  const yaw=1.14*(1-lift)-.168*pickup+(check?.252*phase(t,.144,.402,.685):0);
  // The eye relief stays fixed for a moment before discharge. Rotate about
  // the butt, let the stock press back, then cycle the bolt with the firing
  // hand while the support hand remains on the fore-end.
  const x=-.425+.201*seat+.079*cheek-.093*pickup;
  const y=.561+.326*seat+.122*pickup+.014*give-.018*settle+.017*stride*(1-seat);
  const z=.327+.107*lift-.064*cheek-.033*kick-.01*give+.163*pickup;
  const hand=(distance,drop,side=0)=>{
    const forward=distance*Math.cos(pitch)-drop*Math.sin(pitch);
    return [x+Math.sin(yaw)*forward+Math.cos(yaw)*side,
      y-distance*Math.sin(pitch)-drop*Math.cos(pitch),z+Math.cos(yaw)*forward-Math.sin(yaw)*side];
  };
  const pull=check?0:phase(t,.661,.755,.859);
  const latch=check?0:ease(t,.634,.682)-ease(t,.845,.888);
  const grip=hand(.183+.053*latch-.096*pull,.096-.07*latch-.061*pull,-.137*latch);
  arm(m,-1,grip,trim);
  const rest=hand(.518-.051*lift+.045*pickup,.094,.041*lift);
  arm(m,1,rest,trim,[.448-.189*lift,.404+.098*lift+.096*pickup,.271+.243*lift-.055*give]);
  m.group(x,y,z,yaw,()=>{
    scopeRifle(m,kit?.pattern,pull);
    socket(m,'sniper',0,0,bore.rifle);
  },1,pitch);
}
