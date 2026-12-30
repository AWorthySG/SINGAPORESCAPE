import {offering,procession} from './devotion.js';
import {poseOf} from './workingPoses.js';
import {recoveryGrip} from './tradeGestures.js';
import { markBook } from './workbook.js';
import { produce, pullCoffee } from './market.js';
import { socket } from './contact.js';
import {spellPages} from './offhand.js';
import {carryGuard} from './shields.js';
import { gold, stroke, bead, pearl } from './figure.js';
import { arm, ease } from './joints.js';
import { implementInHand, otherTool } from './tools.js';

// Every row is a choreography: normal, Z, X, C, B and the class technique.
// Move the tool *with* its grip, including the support hand, instead of
// independently rotating a prop in front of a motionless player.
const routines={
  merchant:'point flick rally pay scatter ward',
  priest:'send offer bless pray ascend meditate',
  zealot:'swing brand oath kindle ascend sweep',
  hawker:'fry tap toss lid stir flame',
  fisher:'cast flick reel set haul lower',
  tailor:'push sew pull line rip thread',
  tuition_teacher:'read write quiz rest grade mark',
  civil_servant:'slam file stamp counter decree post',
  policeman:'jab check cuff block sweep lift',
  ns_regular:'carbine sight steady patch burst mark',
  unemployed:'jab poke swing shelter storm mend',
  firefighter:'stream pulse sweepJet brace flood lower',
  staff_nurse:'offer lob pulse patch lift shield',
  estate_technician:'swing tap twist set pound tighten',
  barber:'clip snip slice cape rush trim',
  florist:'send lob bloom cradle scatter thorn',
  wildlife_rescuer:'net cast catch ward sweep pull',
  social_influencer:'frame pose pan read cheer selfie',
  financial_advisor:'send press count shield graph mend',
  property_agent:'swing post wave call slam raise',
  middle_manager:'point flick circle hide scatter send',
  startup_founder:'push click graph turn launch raise',
  personal_trainer:'swing curl press drink squat rack',
  kopitiam_barista:'pour stretch round sip serve steady',
  mrt_controller:'signal flag bar turn dispatch shield',
  queue_marshal:'swing jab post barrier sweep set',
  durian_seller:'push lug roll brace toss crack',
  wedding_emcee:'announce speak toast sing cheer echo',
  carpark_attendant:'toss tear stamp count scatter clamp',
  karung_guni:'swing lug weigh brace spin mend',
  event_photographer:'snap frame focus charge burst wide',
  bubble_tea_barista:'shake spin pour chill scatter stir',
  karaoke_host:'point beat raise mute sing ward',
};
const routinesById=Object.fromEntries(Object.entries(routines).map(([id,s])=>[id,s.split(' ')]));
const indexes={Z:1,X:2,C:3,B:4,T:5};

export function routine(p) {
  return routinesById[p.id]?.[indexes[p.slot]||0];
}

export const outlets={
  merchant:[-.18,1.02,1.12], priest:[-.18,1.14,.708], zealot:[-.19,.92,1.221],
  ninja:[-.247,.864,.749], fisher:[-.21,1.16,1.732], tailor:[-.193,1.012,.695],
  tuition_teacher:[.125,.84,.719], ns_regular:[-.161,.991,1.342],
  firefighter:[-.164,.795,1.147],staff_nurse:[-.242,.871,.624],florist:[-.274,1.093,.724],
  wildlife_rescuer:[-.289,.944,1.512],social_influencer:[-.33,1.298,.721],
  financial_advisor:[-.237,.942,.791],middle_manager:[-.206,.96,1.027],
  startup_founder:[-.169,.937,.757],kopitiam_barista:[.129,1.012,.638],
  mrt_controller:[-.316,1.187,.763],wedding_emcee:[-.101,1.007,.637],
  carpark_attendant:[-.151,.984,.628],event_photographer:[-.155,1.095,.781],
  bubble_tea_barista:[-.273,.937,.747],karaoke_host:[-.252,.968,.697],
};

function aim(m,p,motion) {
  const {id,t,active:a,ready:r,release:k,trim,hit,total,stride}=p;
  const camera=id==='event_photographer', hose=id==='firefighter';
  const pulse=motion==='pulse', rapid=motion==='burst', brace=motion==='brace'||motion==='patch';
  const lift=(hit?1:ease(t,0,motion==='focus'||motion==='steady'?.399:.296))-
    (hit===total-1?ease(t,.721,1):0);
  const sweep=motion==='sweepJet'||motion==='flood'||motion==='wide';
  const checking=!!p.recovery,quick=brace||motion==='charge';
  const prepare=ease(t,.011,.318)-ease(t,.701,.998);
  const firm=p.counter?ease(t,.257,.471)-ease(t,.631,.808):0;
  const draw=brace?.539:.298;
  const raised=checking?(camera?.219:hose?.558:.884)*prepare:
    quick?draw*prepare+(1-draw)*firm:lift;
  const sweepAngle=sweep?(motion==='wide'?.59:motion==='flood'?.904:.72):0;
  const pan=ease(t,.53,.77)-ease(t,.77,1);
  const yaw=(camera?.362:.951)*(1-raised)+sweepAngle*(-r+pan)+(checking?(hose?-1.068:camera?.22:.014)*prepare:0);
  const kick=p.support?0:(ease(t,.53,.598)-ease(t,.598,.817))*(camera?.021:hose?.038:rapid?.083:.062);
  const pitch=.266*(1-raised)-kick*(pulse?1.28:1)+.309*(motion==='lower'&&!p.counter?k:0)
    +(checking?(camera?-.546:hose?.434:.071)*prepare:0);
  const roll=checking&&camera?.217*Math.sin(13*t)*prepare:motion==='charge'?-.58*(a-firm):0;
  const x=(camera?-.293:-.422)*(1-raised)-.157*raised;
  const y=.546+(camera?.543:hose?.249:.348)*raised+.032*stride*(1-(p.flow?.open??a))+(camera&&checking?.107*prepare:0);
  const z=.376+.148*raised-kick;
  const grip=(across,up,v)=>{
    const d=across*Math.cos(roll)-up*Math.sin(roll),u=up*Math.cos(roll)+across*Math.sin(roll);
    return [x+Math.cos(yaw)*d+Math.sin(yaw)*(v*Math.cos(pitch)+u*Math.sin(pitch)),
      y+u*Math.cos(pitch)-v*Math.sin(pitch),z-Math.sin(yaw)*d+Math.cos(yaw)*(v*Math.cos(pitch)+u*Math.sin(pitch))];
  };
  if (hose) {
    // The hose follows the coupling on the nozzle. Its other end stays
    // attached to the left cylinder even when the firefighter sweeps the jet.
    const path=[grip(0,0,-.201)];
    const b=grip(0,-.459,-.476);
    const turn=m.stance?.turn||0;
    const c=[-.855,.184,-.211],d=[-.127*Math.cos(turn)-.441*Math.sin(turn),.57,-.441*Math.cos(turn)+.127*Math.sin(turn)],start=path[0];
    for (let i=1;i<=13;i++) {
      const u=i/13,v=1-u;
      path.push(start.map((v0,k)=>v*v*v*v0+3*u*v*v*b[k]+3*u*u*v*c[k]+u*u*u*d[k]));
    }
    stroke(m,path,.048,0x932737,7);
    for (const i of [0,5,10]) m.rod(...path[i],...path[i+1],.054,0xde9561,8);
  }
  arm(m,-1,camera?grip(-.177,-.044,0):grip(0,-.048,.01),trim);
  arm(m,1,camera?grip(.158-(checking?.073*prepare:0),-.063,.046+(checking?.136*prepare:0)):grip(.03,-.016,hose?.377:.431),trim);
  m.group(x,y,z,yaw,()=>{
    implementInHand(m,id,p);
    if(hose)socket(m,id,0,0,.623);
    else if(camera)socket(m,id,0,0,.294+.046*k);
    else socket(m,id,0,.097,.814);
  },1,pitch,roll);
}

// Put the spatula tip on the moving food, with the hand above the rim.
// The pan and its contents are drawn in Y-X-Z order. Transform the
// contact point in that same order before bringing the elbow forward.
function scoop(pan,hand,yaw,pitch,roll,amount,stir,chop){
  const x=stir?.093*Math.sin(yaw*4.78):.027;
  const y=chop?.073:.099;
  const z=.414+(stir?.097*Math.cos(yaw*4.78):0);
  const u=x*Math.cos(roll)-y*Math.sin(roll),v=y*Math.cos(roll)+x*Math.sin(roll);
  const w=v*Math.sin(pitch)+z*Math.cos(pitch);
  const aim=[pan[0]+u*Math.cos(yaw)+w*Math.sin(yaw),
    pan[1]+v*Math.cos(pitch)-z*Math.sin(pitch),pan[2]+w*Math.cos(yaw)-u*Math.sin(yaw)];
  // Offset from tip to grip at full extension, along the tool’s local Y axis.
  const offset=[.372,.186,-.252];
  for(let i=0;i<3;i++)hand[i]+=(aim[i]+offset[i]-hand[i])*amount;
}
function wok(m,p,motion) {
  const {trim,release:k,ready:r,t,hit}=p;
  const stir=motion==='stir',serve=motion==='flame'||motion==='toss';
  const block=motion==='lid', chop=motion==='tap';
  const after=ease(t,.53,.722)-ease(t,.722,1);
  const plane=(hit%2?1:-1)*(r-after);
  const cover=block?ease(t,.016,.36)-ease(t,.646,.992):0;
  const bridge=p.flow?.bridge||0;
  const pan=[-.428+.332*k+.076*bridge,.549+(serve?.193:block?.081:.071)*k-.07*r+.124*bridge,.211+.193*k+.115*bridge];
  const turner=[.454-.403*k+.113*plane,.587+.237*r+.16*k,.264+.412*k];
  if(p.recovery){
    const easeIn=ease(t,.023,.403)-ease(t,.74,.994);
    const tilt=.524+.021*Math.sin(12*t);
    const cool=[-.286,.603,.352,.576];
    for(let i=0;i<3;i++){
      pan[i]+=(cool[i]-pan[i])*easeIn;
      turner[i]+=([.321,.753,.503][i]-turner[i])*easeIn;
    }
    arm(m,-1,pan,trim);arm(m,1,turner,gold);
    m.group(...pan,.365+.211*easeIn,()=>implementInHand(m,p.id,{...p,release:0}),1,.038*easeIn);
    m.group(...turner,-.576-.428*easeIn,()=>otherTool(m,p.id),1,.668+(1.166+tilt*.113)*easeIn,0);
    return;
  }
  turner[1]+=.156*bridge;
  turner[2]+=.087*bridge;
  const panYaw=.365+(stir?.947:.452)*plane;
  const panTilt=(block?-.187:serve?-.386:-.192)*k+.185*r;
  const panRoll=-.414*plane;
  const meet=block?0:ease(k,.064,.887);
  if(meet)scoop(pan,turner,panYaw,panTilt,panRoll,meet,stir,chop);
  if(cover){
    pan[0]-=.275*cover;
    pan[1]-=.097*cover;
    turner[0]+=.288*cover;
    turner[2]+=.116*cover;
  }
  arm(m,-1,pan,trim);arm(m,1,turner,gold);
  if(cover>.021)m.group(...turner,.131,()=>{
    m.group(0,0,.04,0,()=>{
      m.lathe([[.009,.283,.283,0x5f4947],[.031,.297,.297,0xc98a4c],[.048,.29,.29,0xffdb9a],
        [.078,.26,.26,0xc68743],[.096,.181,.181,0xf5ae6d],[.115,.086,.086,0xd28348],[.124,0,0]],16,true,true);
      m.frustum(0,.137,0,.052,.071,.054,0x77392a,12);
      m.frustum(0,.17,0,.069,.06,.028,gold,12);
    },1,Math.PI/2);
  },cover);
  m.group(...pan,panYaw,()=>implementInHand(m,p.id,p),1,panTilt,panRoll);
  if(cover<.977){
    const lift=.668+(chop?1.367:.947)*k-.551*r;
    m.group(...turner,-.576-.399*meet,()=>otherTool(m,p.id),1-cover,
      lift+(1.963-lift)*meet,.336*plane*(1-meet));
  }
}

// Each target describes the wrist at full extension. Separate pull-through,
// lift and circle parameters drive the wind-up and the follow-through.
const action={
  jab:[-.092,.729,.852,1.54],poke:[-.104,.822,.963,1.485],push:[-.128,.776,.762,.071],
  point:[-.193,.916,.676,1.488],flick:[-.239,.992,.752,1.337,.395,.12],
  send:[-.223,.84,.697,.19],offer:[-.111,.916,.628,-.142],bless:[-.556,1.163,.413,.312],
  oath:[-.218,.825,.493,.135],pray:[-.134,.719,.513,-.098],meditate:[-.397,.561,.449,-.067],
  guard:[-.061,.673,.691,.045,.36],block:[-.18,.749,.683,.19,.812],
  sweep:[-.103,.739,.641,1.34,1.44],swing:[-.196,.683,.573,1.457,1.124],
  slam:[-.225,.653,.809,-1.557,.03,.4],pound:[-.19,.704,.689,1.639,.073,.444],
  swingUp:[-.391,1.083,.64,.445,.26],ascend:[-.452,1.393,.317,-.033,0,.324],
  scatter:[-.261,1.216,.541,.526,.894,.196],rally:[-.542,1.109,.369,-.241,-.243],
  post:[-.322,.703,.749,.166,.251,.34],counter:[-.11,.921,.659,.25],
  cast:[-.199,.721,.631,1.162,.22,.277],reel:[-.452,.86,.349,-.258,.116],
  set:[-.199,.729,.539,.515,-.899],haul:[-.664,.87,.267,-.497,.655,.113],
  lower:[-.357,.563,.758,1.467],barrier:[-.173,.78,.621,.067,.926],
  throw:[-.112,.871,.739,.715,.195,.372],wave:[-.494,1.108,.531,.067,.89],
  shelter:[-.318,1.13,.385,-.418,.233],spin:[-.587,.84,.667,.698,1.441,.119],
  rack:[-.122,.96,.642,-.173],sip:[-.081,.917,.544,-.721],
};
const high=new Set('raise rally decree salute flare ascend graph bloom dispatch grade launch lift cheer toast'.split(' '));
const wind=new Set('stir swing slam spin toss sweep pound rip bar circle slice twist rush roll pan crank wave round spread'.split(' '));
const shield=new Set('ward shield cover barrier block hide cradle set brace cape mute'.split(' '));
const self=new Set('mend pray rest meditate drink call sip read oath patch charge chill weigh'.split(' '));
const toss=new Set('lob toss catch fling flag cast tear lug pull stretch release send press'.split(' '));
const double=new Set('press write mark stamp crack count tear sew quiz file click tighten trim snip stir shake beat'.split(' '));
const twist=new Set('turn pan spin roll circle twist tighten graph frame scoop trim signal'.split(' '));
const both=new Set(['durian_seller','startup_founder','personal_trainer','florist']);
const upright=new Set(['staff_nurse','property_agent','financial_advisor','florist','carpark_attendant','startup_founder',
  'tuition_teacher','durian_seller','social_influencer','wedding_emcee','karaoke_host','bubble_tea_barista','kopitiam_barista']);
function grip(m,p,motion) {
  const {id,t,hit,stride,trim}=p;
  const recovery=recoveryGrip(p);
  const amount=recovery?ease(t,.032,.391)-ease(t,.651,.986):0;
  const r=recovery?0:p.ready,k=recovery?0:p.release,a=r+k;
  const link=p.flow?.bridge||0;
  const raising=high.has(motion), winding=wind.has(motion), brace=shield.has(motion),back=self.has(motion);
  const tall=raising||motion==='flame', throwing=toss.has(motion), rapid=double.has(motion);
  const uprightTool=upright.has(id);
  const follow=ease(t,.53,.733)-ease(t,.733,1);
  const recoil=rapid?Math.sin(t*Math.PI*5)*a:0;
  const arc=(hit%2?1:-1)*(r-follow);
  const part=action[motion]||(tall?action.ascend:brace?action.block:back?action.pray:winding?action.sweep:
    throwing?action.throw:uprightTool?action.send:action.point);
  let [px,py,pz,pitch,spread=0,above=0]=part;
  const pose=poseOf(id,motion);
  const talking=id==='wedding_emcee'||id==='karaoke_host';
  const small=id==='barber'||id==='tailor'||id==='financial_advisor';
  const offset=pose?0:motion==='slice'?-.278:motion==='twist'?.273:0;
  const pay=motion==='pay'||motion==='drink'||motion==='sip'||motion==='call';
  const turn=twist.has(motion);
  const count=motion==='count'||motion==='quiz'||motion==='sew';
  const shake=motion==='shake'||motion==='stir'||motion==='chill';
  // The pointer projects along local +Y. During the delivery keep its
  // optical end below the chin and aimed at the recipient of the message.
  if(id==='unemployed'&&['C','B','T'].includes(p.slot)){
    px=motion==='storm'?-.271:-.361;
    py=motion==='storm'?1.212:1.149;
    pz=motion==='storm'?.273:.308;
    pitch=motion==='storm'?-.444:-.21;
    above=.23;
  }
  const presenter=id==='middle_manager';
  if(presenter){
    px=motion==='circle'?-.257:-.172;
    py=motion==='hide'?.703:motion==='scatter'?.922:.846;
    pz=motion==='hide'?.561:.696;
    pitch=1.562;above=motion==='scatter'?.127:.007;
  }
  if(id==='florist'&&motion==='scatter') {
    px=-.276;py=.678;pz=.703;above=.026;spread=.461;
  }
  if (id==='zealot') pitch+=motion==='oath'?2.83:.279;
  if (motion==='squat') {
    px=hit%2?-.227:.227; py=1.012; pz=.539;
  }
  if (id==='personal_trainer') pitch=motion==='swing'?-1.43:motion==='curl'?-2.52:0;
  if (talking && ['speak','sing','announce','echo'].includes(motion)) {
    px=-.081; py=.806; pz=.543; pitch=-.511;
  }
  const start=both.has(id)?-.092:-.518, depth=both.has(id)?.511:.218;
  if(pose)[px,py,pz,,pitch]=pose;
  const wrist=[
    start+(px-start)*k-.085*r+.186*spread*follow+offset*k+.053*recoil,
    .587+(py-.587)*k+r*(above+(throwing?.329:.143))+.026*stride*(1-a)+recoil*(shake?.139:.053),
    depth+(pz-depth)*k+(back?.167:throwing?-.121:.131)*r+.068*stride*(1-a),
  ];
  if(id==='florist'){
    wrist[0]+=.092*(1-a);
    wrist[1]-=.148*(1-a);
    wrist[2]+=.046*(1-a);
  }
  if (id==='startup_founder') {
    wrist[0]+=.029*(1-k);
    wrist[1]-=.069+.058*(1-a);
    wrist[2]+=.067;
  }
  if(id==='personal_trainer'&&motion==='squat'){
    wrist[0]+=r*(hit%2?-.076:.246);
    wrist[1]+=.219*r;
    wrist[2]+=.084*r;
  }
  if (motion==='reel'||motion==='pull'||motion==='haul') wrist[2]+=.325*r;
  let yaw=(winding||spread?-.923:turn?-.631:-.298)*arc*(spread||.74)+.159*(1-a);
  const base=id==='zealot'?2.78:uprightTool?.006:.267;
  let inclin=base*(1-a)+r*(throwing?-.512:id==='zealot'?2.86:.094)+pitch*k+
    (winding?.411:small?.106:.144)*follow+.145*recoil;
  let roll=presenter?arc*.142:(turn?1.26:brace?.598:.14)*k+(winding?.528:.174)*arc+.193*recoil;
  if(pose){
    yaw+=pose[3]*k;
    roll+=(pose[5]-(turn?1.26:brace?.598:.14))*k;
    if(id==='mrt_controller'&&pose[3]>3){
      // Reverse the paddle once to stop traffic, then reverse it back.
      yaw+=pose[3]*(ease(t,.174,.457)-ease(t,.734,.961)-k);
    }
  }
  if(link){
    // A series of blows passes through the ready position with an open
    // elbow. Keep the implement in view between swings.
    wrist[0]+=.053*link;
    wrist[1]+=.153*link;
    wrist[2]+=.202*link;
    inclin+=.229*link;
    yaw-=.199*link;
  }
  if(recovery){
    const target=recovery.grip;
    for(let i=0;i<3;i++)wrist[i]+=(target[i]-wrist[i])*amount;
    yaw+=(target[3]-yaw)*amount;
    inclin+=(target[4]-inclin)*amount;
    roll+=(target[5]-roll)*amount;
  }
  if(id==='carpark_attendant'&&!recovery){
    const offer=ease(k,.17,.901);
    wrist[0]=Math.max(wrist[0],-.464+.261*offer);
    wrist[2]=Math.max(wrist[2],.282+.258*offer);
  }
  // Carry the device from the outside corner. The other hand meets
  // its opposite edge in the same rotated local coordinates.
  const laptop=id==='startup_founder';
  const checking=laptop?(recovery?amount:motion==='click'?.944*k:0):0;
  const swivel=Math.PI*checking;
  const touch=(x,y,z)=>{
    const a=x*Math.cos(roll)-y*Math.sin(roll), b=x*Math.sin(roll)+y*Math.cos(roll);
    const h=b*Math.cos(inclin)-z*Math.sin(inclin), d=b*Math.sin(inclin)+z*Math.cos(inclin);
    return [wrist[0]+a*Math.cos(yaw)+d*Math.sin(yaw),wrist[1]+h,wrist[2]-a*Math.sin(yaw)+d*Math.cos(yaw)];
  };
  const florist=id==='florist',weight=id==='personal_trainer';
  const edge=d=>laptop?touch((.241-.097*Math.sin(swivel))*d,-.061,.124):
    florist?touch(.189*d,.021,.018):weight?touch(.099*d,-.01,0):wrist;
  arm(m,-1,edge(-1),trim);
  m.group(...wrist,yaw,()=>{
    // The keyboard swivels above the supporting palm. Only present the
    // screen to the crowd after the founder has finished using the keys.
    if(checking)m.group(0,0,.103,swivel,()=>m.group(0,0,-.103,0,()=>implementInHand(m,id,p)));
    else implementInHand(m,id,p);
    if(id==='fisher')socket(m,id,0,1.276,.145-.276*r+.104*k);
    if(id==='middle_manager')socket(m,id,0,.405,0);
    if(id==='social_influencer')socket(m,id,0,.637,.034);
  },1,inclin,roll);
  let hand=[.498-(count?.489:pay?.426:.22)*k+.067*r,
    .536+(pay?.31:tall?.467:brace?.259:.134)*k+.164*r-recoil*.084,
    .263+(count?.489:.319)*k+.14*r-.054*stride*(1-a)];
  if (both.has(id)){
    const base=edge(1);
    const free=pay?ease(t,.014,.272)-ease(t,.814,.992):0;
    hand=base.map((v,i)=>v+(hand[i]-v)*free);
  }
  if (id==='fisher'&&!pay) {
    const angle=t*Math.PI*(p.slot==='X'||p.slot==='B'?4:2);
    hand=touch(.164,.147+.077*Math.sin(angle),.048+.077*Math.cos(angle));
  }
  if (id==='financial_advisor'&&(count||motion==='press'||recovery)){

    const tap=.02*Math.sin(27*t);
    const key=touch(.146-.103*(recovery?amount:k),.12+tap,.099+.066*(1-k));
    hand=hand.map((q,i)=>q+(key[i]-q)*(recovery?amount:a));
  }
  if(checking){
    const typing=touch(.074,.049+.026*Math.sin(31*t),.083);
    const tap=ease(checking,.71,.965);
    hand=hand.map((v,i)=>v+(typing[i]-v)*tap);
  }
  if(recovery?.palm)hand=hand.map((q,i)=>q+(recovery.palm[i]-q)*amount);

  if(id==='queue_marshal'&&(recovery||motion==='barrier')){
    const grip=touch(0,.512,0);
    hand=hand.map((q,i)=>q+(grip[i]-q)*(recovery?amount:k));
  }
  if(link&&!both.has(id)&&id!=='fisher'){
    hand[1]+=.128*link;hand[2]+=.073*link;
  }
  const raiseGlass=id==='wedding_emcee'&&(motion==='toast'||motion==='cheer');
  const showing=id==='civil_servant'&&!recovery;
  const speaking=id==='karaoke_host'&&!recovery;
  const tickets=id==='carpark_attendant'&&!recovery;
  const needle=id==='tailor'&&!recovery;
  const cup=id==='bubble_tea_barista'&&motion==='pour'&&!recovery;
  if(showing)hand=[.435-(motion==='decree'?-.086:.134)*k,.458+(motion==='decree'?.413:.138)*k+.116*r,.241+.368*k];
  if(speaking)hand=[.415-.311*k,.578+.203*k,.298+.177*k];
  if(id==='property_agent'&&motion==='call')hand=[.487-.124*k,.581+.314*k,.283-.029*k];
  let mark;
  const write=tickets?ease(k,.18,.903):0;
  if(tickets) {
    // Keep the nib on the actual rotated form, including when the wrist
    // tilts at the end of the stroke. Lift it between marks.
    mark=touch(.015+.048*Math.sin(23*t),.121+.038*Math.sin(14*t),.059+.039*recoil);
    const rest=touch(.207+.048*Math.sin(23*t),.182+.038*Math.sin(14*t),.202+.039*recoil);
    hand=hand.map((v,i)=>v+(rest[i]-v)*write);
  }
  if(needle) {
    const seam=motion==='pull'||motion==='rip';
    hand=[.487+(seam?.18:-.25)*k,.539+.184*k+.077*recoil,.31+(seam?.135:.294)*k];
  }
  if(raiseGlass)hand=[.513-.107*k,.543+(.647+.056*Math.sin(29*t))*k,.252+.187*k];
  if(cup)hand=[.485-.577*k,.539-.135*k,.286+.588*k];
  // Keep a supporting hand under a book, crate or second tool. On
  // one-handed poses the shield takes the place of the loose accessory.
  if(p.kit?.shield&&!both.has(id)){
    hand=[.532-(brace?.316:.066)*k,.534+.211*r+.168*k,.246+.308*k];
    arm(m,1,hand,trim);
    carryGuard(m,p.kit,hand,.586-.413*k);
    return;
  }
  if(p.kit?.guardPattern?.tome)hand=[Math.max(.316,hand[0]),Math.min(.615,hand[1]),hand[2]];
  arm(m,1,hand,trim);
  if(spellPages(m,p.kit,hand,p.time,t,p.active))return;
  if(recovery){
    recoveryDetails(m,p,recovery.motion,hand,touch,amount);
    if(!both.has(id))m.group(...hand,-.222+(recovery.turn+.222)*amount,()=>otherTool(m,id),1,
      .196+(recovery.tip-.196)*amount,recovery.roll*amount);
    return;
  }
  if(raiseGlass&&a>.025)recoveryDetails(m,p,'toast',hand,touch,a);
  if(cup&&a>.025)m.group(...hand,0,()=>{
    m.frustum(0,.119,0,.087,.121,.286,0xe59968,14);
    m.frustum(0,.255,0,.126,.125,.029,pearl,14);
    for(let j=0;j<5;j++)bead(m,.081*Math.cos(j),.009+.02*(j%2),.086*Math.sin(j),.023,0x51201c);
  },a);
  if(needle){
    const eye=touch(.259,.439,.082);
    // Thread from the spindle to the actual eye of the needle.
    const y=-.222-.141*arc,h=.196-.147*k,z=.616*k;
    const up=.356*Math.cos(z),x=-.356*Math.sin(z),f=up*Math.sin(h);
    const end=[hand[0]+Math.cos(y)*x+Math.sin(y)*f,hand[1]+up*Math.cos(h),hand[2]-Math.sin(y)*x+Math.cos(y)*f];
    const mid=eye.map((v,i)=>(v+end[i])*.5);
    mid[1]-=.179-.078*k;mid[2]+=.129;
    m.curve([[...eye,.007,0xdd5989],[...mid,.007],[...end,.007]],6);
  }
  if(tickets){
    const [x,y,z]=mark.map((v,i)=>(v-hand[i])*write+(1-write)*[-.03,.235,-.063][i]);
    const tip=Math.atan2(z,y),tilt=Math.atan2(-x,Math.hypot(y,z));
    m.group(...hand,0,()=>otherTool(m,id),1,tip,tilt);
    return;
  }
  if(showing||speaking||needle){
    const tip=showing?.196-.427*k:speaking?.196-.721*k:.196-.147*k;
    const rotation=needle?.616*k:speaking?.417*k:.081*k;
    m.group(...hand,-.222-.141*arc,()=>otherTool(m,id),1,tip,rotation);
    return;
  }
  const size=pay&&both.has(id)?ease(t,.04,.239)-ease(t,.802,.98):1;
  if((!both.has(id)||pay)&&size>.012)
    m.group(...hand,-.222-.31*arc,()=>otherTool(m,id),size,pay?.196-.929*k:.196+.319*k+.346*recoil,
      .24*k);
}
// Small contacts make a gesture legible even when the right hand is
// holding an accessory. Keep these within reach of the two palms.
function recoveryDetails(m,p,style,hand,touch,a){
  if(a<.025)return;
  const [x,y,z]=hand;
  if(style==='stitch'){
    const eye=[x-.299*a,y+.181*a,z+.029];
    const [u,v,w]=touch(0,.127,.047);
    m.curve([[u,v,w,.008*a,pearl],[.005,.439,.539,.007*a,pearl],[...eye,.006*a,pearl]],5);
  }else if(style==='toast'){
    m.group(...hand,0,()=>{
      m.frustum(0,.103,0,.078,.106,.215,pearl,13);
      m.frustum(0,.207,0,.111,.111,.021,gold,13);
      m.frustum(0,.216,0,.092,.092,.009,0xaf493e,13);
    },a);
  }else if(style==='count'){
    for(let j=0;j<3;j++){
      const s=Math.sin(p.t*17+j*1.1);
      m.frustum(x+.055*(j-1),y+.138+.054*s,z,.052*a,.052*a,.024*a,gold,10);
    }
  }else if(style==='mist'){
    for(let j=0;j<9;j++){
      const v=(p.t*2.1+j*.37)%1;
      bead(m,...touch(.24*Math.sin(j*2.4),.393+.222*v,.155*Math.cos(j*2.4)),.024*a*(1-v),j%2?0x68c7cd:pearl);
    }
  }
}
export function jobPose(m,p) {
  const motion=routine(p);
  if(p.id==='priest')return offering(m,p,motion);
  if(p.id==='zealot')return procession(m,p,motion);
  if(p.id==='tuition_teacher')return markBook(m,p);
  if(p.id==='durian_seller')return produce(m,p);
  if(p.id==='kopitiam_barista')return pullCoffee(m,p);
  if (p.id==='hawker') wok(m,p,motion);
  else if (p.id==='ns_regular'||p.id==='firefighter'||p.id==='event_photographer') aim(m,p,motion);
  else grip(m,p,motion);
}
