import {wok} from './wok.js';
import {aim} from './aim.js';
import {angler} from './angler.js';
import {merchant} from './merchant.js';
import {toolSpace} from './toolSpace.js';
import {offering,procession} from './devotion.js';
import {present,presentHand,register,ticket,stitch,thread,mic} from './presenter.js';
import {workingTool,assistTool} from './craftwork.js';
import {teaHand,pourTea} from './inertia.js';
import {handling} from './handling.js';
import {recoveryGrip} from './tradeGestures.js';
import { markBook } from './workbook.js';
import { produce, pullCoffee } from './market.js';
import { socket } from './contact.js';
import {spellPages} from './offhand.js';
import {carryGuard} from './shields.js';
import { gold, bead, pearl } from './figure.js';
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

const high=new Set('raise rally decree lift graph bloom dispatch launch cheer toast'.split(' '));
const shield=new Set('ward shield cover barrier block hide cradle set brace cape mute'.split(' '));
const both=new Set(['startup_founder','personal_trainer','florist']);

function grip(m,p,motion) {
  const {id,t,stride,trim}=p;
  const recovery=recoveryGrip(p);
  const amount=recovery?ease(t,.032,.391)-ease(t,.651,.986):0;
  const r=recovery?0:p.ready,k=recovery?0:p.release,a=r+k;
  const link=p.flow?.bridge||0;
  const tall=high.has(motion),brace=shield.has(motion);
  const count=motion==='count'||motion==='sew';
  const pay=motion==='drink'||motion==='call';
  const arc=(p.hit%2?1:-1)*(r-ease(t,.53,.733)+ease(t,.733,1));
  const recoil=Math.sin(5*t*Math.PI)*a;
  const frame=handling(p,motion,recovery,amount);
  present(p,motion,frame);
  const tool=workingTool(p,motion,frame);
  const wrist=frame.slice(0,3),[,,,yaw,inclin,roll]=frame;
  // Carry the device from the outside corner. The other hand meets
  // its opposite edge in the same rotated local coordinates.
  const laptop=id==='startup_founder';
  const checking=laptop?(recovery?amount:motion==='click'?.944*k:0):0;
  const swivel=Math.PI*checking;
  const touch=toolSpace(wrist,yaw,inclin,roll);
  const florist=id==='florist',weight=id==='personal_trainer';
  const edge=d=>laptop?touch((.241-.097*Math.sin(swivel))*d,-.061,.124):
    florist?touch(.189*d,.021,.018):weight?touch(.099*d,-.01,0):wrist;
  arm(m,-1,edge(-1),trim);
  m.group(...wrist,yaw,()=>{
    // The keyboard swivels above the supporting palm. Only present the
    // screen to the crowd after the founder has finished using the keys.
    if(checking)m.group(0,0,.103,swivel,()=>m.group(0,0,-.103,0,()=>implementInHand(m,id,tool)));
    else implementInHand(m,id,tool);
    if(id==='mrt_controller')socket(m,id,0,.412,Math.cos(yaw)>=0?.071:-.071);
    if(id==='financial_advisor')socket(m,id,0,.193,.096);
    if(id==='carpark_attendant')socket(m,id,.096,.235,.071);
    if(laptop)socket(m,id,.062,.249,.192);
    if(id==='bubble_tea_barista')socket(m,id,.046,.461,0);
    if(id==='wildlife_rescuer')socket(m,id,0,.91,.016);
    if(id==='florist')socket(m,id,0,.317,0);
    if(id==='wedding_emcee')socket(m,id,0,.243,0);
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
  register(p,motion,touch,hand,recovery,amount,swivel);
  if(recovery?.palm)hand=hand.map((q,i)=>q+(recovery.palm[i]-q)*amount);

  if(id==='queue_marshal'&&recovery){
    const grip=touch(0,.512,0);
    hand=hand.map((q,i)=>q+(grip[i]-q)*amount);
  }
  if(link&&!both.has(id)){
    hand[1]+=.128*link;hand[2]+=.073*link;
  }
  const raiseGlass=id==='wedding_emcee'&&(motion==='toast'||motion==='cheer');
  const tickets=id==='carpark_attendant'&&!recovery;
  const needle=id==='tailor'&&!recovery;
  const tea=id==='bubble_tea_barista'&&!recovery;
  const cup=tea&&motion==='pour';
  const accessory=recovery?null:tickets?ticket(p,touch,hand):
    needle?stitch(p,motion,hand):presentHand(p,motion,hand);
  if(tea)hand=teaHand(p,motion,touch,hand);
  if(id==='karung_guni'&&!recovery){
    const swing=motion==='swing'||motion==='spin';
    const base=swing?touch(.097,.047,.03):touch(.142,-.318,.063);
    const support=swing?.831*(p.flow?.open??a):a;
    for(let i=0;i<3;i++)hand[i]+=(base[i]-hand[i])*support;
  }
  const off=recovery?null:accessory||assistTool(p,motion,touch,hand);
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
    const yaw=-.222+(recovery.turn+.222)*amount;
    const pitch=.196+(recovery.tip-.196)*amount;
    const tilt=recovery.roll*amount;
    if(recovery.motion==='stitch')thread(m,p,touch,hand,[yaw,pitch,tilt]);
    if(!both.has(id))m.group(...hand,yaw,()=>otherTool(m,id),1,pitch,tilt);
    return;
  }
  if(id==='staff_nurse')socket(m,id,...hand);
  if(off){
    if(needle)thread(m,p,touch,hand,off);
    if(id==='karaoke_host')mic(m,p,hand,off);
    m.group(...hand,off[0],()=>otherTool(m,id),1,off[1],off[2]);
    return;
  }
  if(raiseGlass&&a>.025)recoveryDetails(m,p,'toast',hand,touch,a);
  if(cup&&a>.025)pourTea(m,p,hand,touch,a);
  const size=pay&&both.has(id)?ease(t,.04,.239)-ease(t,.802,.98):1;
  if((!both.has(id)||pay)&&size>.012)
    m.group(...hand,-.222-.31*arc,()=>otherTool(m,id),size,pay?.196-.929*k:.196+.319*k+.346*recoil,
      .24*k);
}
// Small contacts make a gesture legible even when the right hand is
// holding an accessory. Keep these within reach of the two palms.
function recoveryDetails(m,p,style,hand,touch,a){
  if(a<.025)return;
  if(style==='toast'){
    m.group(...hand,0,()=>{
      m.frustum(0,.103,0,.078,.106,.215,pearl,13);
      m.frustum(0,.207,0,.111,.111,.021,gold,13);
      m.frustum(0,.216,0,.092,.092,.009,0xaf493e,13);
    },a);
  }else if(style==='mist'){
    for(let j=0;j<9;j++){
      const v=(p.t*2.1+j*.37)%1;
      bead(m,...touch(.24*Math.sin(j*2.4),.393+.222*v,.155*Math.cos(j*2.4)),.024*a*(1-v),j%2?0x68c7cd:pearl);
    }
  }
}
export function jobPose(m,p) {
  const motion=routine(p);
  if(p.id==='fisher')return angler(m,p,motion);
  if(p.id==='merchant')return merchant(m,p,motion);
  if(p.id==='priest')return offering(m,p,motion);
  if(p.id==='zealot')return procession(m,p,motion);
  if(p.id==='tuition_teacher')return markBook(m,p);
  if(p.id==='durian_seller')return produce(m,p);
  if(p.id==='kopitiam_barista')return pullCoffee(m,p);
  if (p.id==='hawker') wok(m,p,motion);
  else if (p.id==='ns_regular'||p.id==='firefighter'||p.id==='event_photographer') aim(m,p,motion);
  else grip(m,p,motion);
}
