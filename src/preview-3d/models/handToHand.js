import {exchange} from './exchange.js';
import {track} from './leverage.js';
import {ease} from './joints.js';

// Tracks are for the outside hand, reflected into the other wrist. A
// combination travels through guard, even if it changes the leading hand.
// The two hands never occupy the same guard or pass through the face.
const cutlass=[.489,.556,.271,.336,.803,-.133];
const guard=[.377,.778,.459,.353,.441,-.289];
const high=[.494,.909,.325,.684,.153,-.103];
const hold=[.317,.764,.49,.051,.235,.483];
function duelling(p,d,lead){
  const a=p.hit?guard:cutlass,b=p.hit+1===p.total?cutlass:guard;
  const {slot,hit}=p;
  if(p.skill==='grog'&&d===1) {
    // The cup passes the mouth on the backswing. The other hand still
    // delivers the strike which Swig of Grog actually inflicts.
    const drink=[.092,.905,.488,.03,-.948,.236];
    return [[0,a],[.078,[.504,.503,.259,.036,.23,-.064]],
      [.279,drink],[.411,drink],[.563,[.348,.628,.498,.185,-.268,.13]],[.826,a],[1,b]];
  }
  if(p.support) {
    const side=d<0?.075:-.047;
    const parry=[.34,.808+side,.482+side,.051,.37+side,1.021];
    const loose=[.686,.611,.304,.935,.87,-.183];
    const h=p.recovery?loose:parry;
    return [[0,a],[.278,guard],[.448,h],[.536,[h[0]+.05,h[1]-.061,h[2]-.049,h[3],h[4]-.044,h[5]]],
      [.684,h],[1,b]];
  }
  if(!lead)return [[0,a],[.354,hold],[.614,[.507,.712,.245,.641,.37,-.165]],[1,b]];
  const low=slot==='X'||slot==='B'&&hit%3===2, wide=slot==='B';
  const deck=low?[.597,.438,.216,1.12,1.914,-.357]:[.684,wide?1.11:.947,.172,1.186,.666,-.169];
  const thrust=[p.both?.19:.092,low?.691:.802,.705,.057,low?1.547:1.312,-.044];
  const end=[p.both?.156:-.086,low?.94:.585,.591,p.both?-.199:wide?-1.303:-1.02,low?.926:1.756,.042];
  return [[0,a],[.164,low?guard:high],[.291,deck],
    [.437,[.456,low?.512:.913,.594,.892,low?1.93:.997,-.077]],
    [.53,thrust,1.394],[.66,end],[.836,[.302,.628,.484,-.181,.871,.056]],[1,b]];
}

const ready=[.453,.683,.29,.119,.13,.126];
const pair=[.315,.802,.406,-.117,-.243,.181];
const rear=[.498,.723,.315,.247,-.346,.154];
const fist=[.285,.87,.456,-.231,-.079,.123];
const load=[.465,.625,.268,.036,-.133,.067];
function fists(p,d,lead){
  const a=p.hit?pair:ready,b=p.hit+1===p.total?ready:pair;
  const claw=p.id==='brawler',slot=p.slot;
  const guard=p.support;
  if(p.recovery){
    const one=d<0;
    const wrap=one?[.097,.694,.51,-1.238,-.164,.832]:[.192,.583,.546,.552,.337,.341];
    const prayer=[.14,.743,.474,-.134,-.672,.271];
    const check=one?[.065,.69,.489,-1.312,-.068,1.276]:[.151,.563,.55,.335,.466,.079];
    const open=[.611,.57,.426,.424,-.124,.248];
    return [[0,a],[.246,pair],[.427,claw?wrap:prayer],[.594,claw?check:prayer],[.765,claw?pair:open],[1,b]];
  }
  if(guard) {
    const catchHand=d<0?1:0;
    const stop=slot==='C'?[.216,.729+catchHand*.167,.689-catchHand*.067,.137,-.324,.591]:
      claw?[.614,.722,.385,.931,-.262,-.116]:[.134,.779,.448,.035,-.762,.307];
    const give=[stop[0]+.062,stop[1]-.05,stop[2]-.087,stop[3]-.137,stop[4]+.08,stop[5]];
    return [[0,a],[.205,fist],[.423,stop],[.585,give],[.713,stop],[1,b]];
  }
  if(!lead)return [[0,a],[.343,fist],[.531,[.368,.86,.372,-.216,-.442,.316]],[.766,rear],[1,b]];
  const hook=claw&&(slot==='Z'||slot==='B'&&p.hit%3!==2||slot==='C');
  const rising=hook&&(p.hit%2||slot==='C');
  const over=!claw&&(slot==='X'||p.hit%3===2);
  if(hook){
    return [[0,a],[.235,[.627,rising?.486:1.004,.231,.921,rising?.436:-.661,-.589]],
      [.418,[.537,rising?.513:.988,.527,.352,rising?.247:.112,-.882]],
      [.53,[.159,.746,.72,-.232,rising?-.331:.233,-1.16],1.481],
      [.641,[p.both?.139:-.038,rising?1.022:.527,.591,-1.075,rising?-.778:.594,-.858]],
      [.813,pair],[1,b]];
  }
  const shot=[p.both?.165:.095,over?.861:.741,.798,-.065,over?-.103:.036,claw?-.617:.93];
  return [[0,a],[.176,fist],[.344,over?[.52,.945,.326,.207,-.261,.093]:load],
    [.482,[.184,over?.936:.743,.669,-.163,over?.1:.023,.613]],
    [.533,shot],[.593,[.108,shot[1]-.018,.763,-.097,.067,shot[5]]],
    [.793,rear],[1,b]];
}
const star=[.464,.625,.242,.03,.662,.71];
const pass=[.355,.706,.381,.495,.51,.944];
function throwing(p,d,lead){
  const a=p.hit?pass:star,b=p.hit+1===p.total?star:pass;
  if(p.support) {
    const cross=[-.092,.673-d*.127,.461,.144,.09,1.03];
    const out=p.slot==='X'?[.674,1.042,.353,1.213,.497,1.109]:
      p.recovery?[.391,.523,.263,.109,.469,.609]:[.613,.863,.33,.413,.402,.421];
    return [[0,a],[.223,pass],[.385,cross],[.623,out],[.81,pass],[1,b]];
  }
  if(!lead)return [[0,a],[.316,pass],[.632,[.477,.624,.146,.652,.49,.889]],[1,b]];
  const under=p.slot==='C'||p.hit%3===2;
  const start=[.545,under?.463:1.068,.113,1.156,under?.42:-.329,.86];
  // The star leaves the fingertips at .53. The empty hand continues
  // through the throw and collects another at the belt on the way back.
  return [[0,a],[.269,start],[.411,[.543,under?.58:1.031,.494,.809,.113,.5]],
    [.53,[.156,under?.69:.85,.717,.048,.062,.225],1.465],
    [.648,[.082,under?.805:.534,.594,-.821,.236,.053]],
    [.813,[.39,.454,.189,-.217,.542,.476]],[1,b]];
}

export function pairedMotion(p,d) {
  const corsair=p.id==='corsair',ninja=p.id==='ninja';
  const finish=p.hit+1===p.total&&(p.skill==='feral_frenzy'||p.skill==='hundred_fists'||p.skill==='broadside');
  // Two claws finish side by side. Guard and strike still use the
  // authored hand for every earlier beat.
  if(finish&&p.total>2&&!p.both&&p.kit?.dual!==false)p={...p,both:true};
  const lead=p.skill==='grog'&&corsair?d<0:p.both||d===p.side;
  const row=corsair?duelling:ninja?throwing:fists;
  const throws=ninja&&lead&&!p.support;
  const [x,y,z,yaw,pitch,roll]=!p.t&&!p.hit?(corsair?cutlass:ninja?star:ready):track(p.t,row(p,d,lead));
  const idle=(1-(p.flow?.open??p.active));
  const scale=throws&&p.t>=.53?ease(p.t,.791,.859):1;
  return exchange(p,{hand:[x*d,y+.034*d*p.stride*idle,z+.062*d*p.stride*idle],
    yaw:d*yaw,pitch,roll:d*roll,scale:corsair?.924:scale,
    cut:corsair&&lead&&!p.support},d);
}
