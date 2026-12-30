import {arm,ease} from './joints.js';
import {toolSpace} from './toolSpace.js';
import {implementInHand} from './tools.js';
import {stroke} from './figure.js';
import {socket} from './contact.js';

const beat=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);
function hold(p,up,down){
  return (p.hit?1:ease(p.t,0,up))-(p.hit+1<p.total?0:ease(p.t,down,1));
}

function carbine(m,p,motion){
  const {t,trim,support,recovery}=p;
  const patient=motion==='steady',burst=motion==='burst';
  const dress=motion==='patch',mark=motion==='mark';
  const close=hold(p,patient?.306:.334,burst?.841:.732);
  const check=dress||recovery;
  const set=check?(p.counter?beat(t,.269,.486,.802):0):close;
  const crouch=check?close-set:0;
  const lift=beat(t,.041,.214,.345)*(p.hit?0:1);
  const seat=hold(p,patient?.401:.373,.725);
  const butt=check?set:seat;
  const markUp=mark?beat(t,.073,.29,.452):0;
  const twitch=burst?.972:patient?.668:mark?.813:1;
  const kick=support?0:twitch*beat(t,.53,.572,.693);
  const restore=support?0:beat(t,.566,.659,.818);
  const drop=support?0:beat(t,.647,.716,.863);
  const yaw=.951*(1-set)-.298*lift-.581*crouch+.126*markUp;
  const pitch=.266*(1-set)-.153*lift-.091*kick-.046*restore+.024*drop
    +.182*crouch-.084*markUp;
  const roll=-.231*lift-.024*kick-(dress?.485:.216)*crouch+.089*markUp;
  // Pivot about the shoulder pad. The hand follows the receiver when
  // it rises, so the stock never orbits through the face during a burst.
  const walk=p.stride*(1-(p.flow?.open??p.active));
  const pivot=[-.66+.413*set+.063*butt-.076*lift+.083*crouch,
    .62+.242*set+.088*butt-.021*kick+.034*walk-(dress?.096:.064)*crouch,
    .211+.034*set+.071*butt-.041*kick-.019*restore+.011*drop+.127*lift+.061*crouch];
  const grip=toolSpace(pivot,yaw,pitch,roll);
  const hand=grip(-.012,-.041,.278);
  arm(m,-1,hand,trim);
  arm(m,1,grip(.034,-.006,.641-.041*set-.109*crouch+.064*lift),trim,
    [.412-.248*butt,.412+.069*set+.093*lift-.043*crouch,.296+.237*set+.057*lift]);
  m.group(...grip(0,0,.296),yaw,()=>{
    implementInHand(m,p.id,p);
    socket(m,p.id,0,.097,.814);
  },1,pitch,roll);
}

function camera(m,p,motion){
  const {t,id,trim,recovery,support}=p;
  const pan=motion==='wide',charge=motion==='charge',focus=motion==='focus';
  const view=charge||recovery;
  const brace=hold(p,focus?.284:.366,.734);
  const seat=view?.236*brace:brace;
  const ready=view?brace:0;
  const lean=(p.hit?0:beat(t,.033,.202,.379));
  // Hold the eyepiece still across the entire burst. There is a tiny
  // downward pressure from the shutter and no firearm-like kick.
  const press=support?0:beat(t,.461,.527,.634);
  const tilt=pan?-.459*beat(t,.118,.347,.541)+.461*beat(t,.523,.739,.948):0;
  const shift=beat(t,.134,.32,.518);
  const thumb=charge?beat(t,.144,.473,.792):0;
  const yaw=.362*(1-seat)-.309*lean+tilt+.316*ready;
  const pitch=.266*(1-seat)-.198*lean+.015*press-.799*ready;
  const roll=-.139*lean+(charge?-.664:.142)*ready;
  const hand=[-.293+.169*seat-.091*lean+.086*ready,.546+.522*seat+.082*lean
    +.032*p.stride*(1-(p.flow?.open??p.active))-.007*press+.114*ready,
    .376+.139*seat+.154*lean+.204*ready-.036*tilt*tilt];
  const touch=toolSpace(hand,yaw,pitch,roll);
  const turn=(focus?.817:.419)*shift-.247*beat(t,.321,.414,.542)+.296*ready;
  const extend=(pan?.18:1)*(p.hit?1:ease(t,.046,.384))-
    (pan?.18:1)*(p.hit+1===p.total?ease(t,.688,.969):0);
  const under=touch(.086*Math.cos(turn)+.083*Math.sin(turn),-.084*Math.cos(turn)+.086*Math.sin(turn),
    .127+.046*extend);
  if(thumb){
    const below=touch(.014,-.23,.103);
    for(let i=0;i<3;i++)under[i]+=(below[i]-under[i])*thumb;
    under[0]+=.092*Math.sin(Math.PI*thumb);
  }
  arm(m,-1,touch(-.176,-.044+.055*seat-.019*press,.012),trim);
  arm(m,1,under,trim);
  m.group(...hand,yaw,()=>{
    implementInHand(m,id,{...p,release:extend,focusRing:turn,shutter:press,swap:thumb});
    socket(m,id,0,0,.299+.046*extend);
  },1,pitch,roll);
}

function line(m,start,second,pressure,t){
  const turn=m.stance?.turn||0;
  const lower=[-.855-.09*pressure,.184+.075*pressure,-.211+.039*Math.sin(8*t)*pressure];
  const end=[-.127*Math.cos(turn)-.441*Math.sin(turn),.57,-.441*Math.cos(turn)+.127*Math.sin(turn)];
  const path=[start];
  for(let i=1;i<=13;i++){
    const u=i/13,v=1-u;
    path.push(start.map((v0,k)=>v*v*v*v0+3*u*v*v*second[k]+3*u*u*v*lower[k]+u*u*u*end[k]));
  }
  stroke(m,path,.048,0x932737,7);
  for(const i of [0,5,10])m.rod(...path[i],...path[i+1],.054,0xde9561,8);
}
function hose(m,p,motion){
  const {t,id,trim}=p;
  const tap=motion==='pulse',wide=motion==='sweepJet',heavy=motion==='flood';
  const low=motion==='lower',protect=motion==='brace'||p.recovery;
  const aim=hold(p,wide?.318:.39,.738);
  const rise=beat(t,.032,.178,.391);
  const load=beat(t,.242,.468,.536);
  const pressure=p.support?0:beat(t,.51,tap?.562:.604,tap?.709:.834)*(heavy?1.21:.954);
  const after=beat(t,.601,.735,.908);
  const easeOff=beat(t,.702,.821,.965);
  const side=-(wide?.683:heavy?.501:.112)*beat(t,.024,.297,.53)
    +(wide?.643:heavy?.39:.044)*beat(t,.53,.737,.943);
  const yaw=.951*(1-aim)+side-(protect?(p.recovery?.789:.479)*aim:0);
  const pitch=.266*(1-aim)+.096*rise-.11*pressure-.046*after+.041*easeOff+.069*load
    +(low?.337:protect?.642:0)*aim;
  const roll=.159*rise+.184*side-(protect?.343:.043)*aim;
  const hand=[-.422+.249*aim-.066*rise+.147*side,.546+.234*aim-.041*rise-.028*pressure
    +.041*after+.032*p.stride*(1-aim),.376+.131*aim+.094*load-.053*pressure-.022*after+.116*rise];
  const touch=toolSpace(hand,yaw,pitch,roll);
  // As the front hand slides to the coupling the other braces the
  // back of the nozzle. Pressure takes up the slack in the hose.
  line(m,touch(0,0,-.201),touch(.014,-.436+.214*pressure,-.48-.093*pressure),pressure,t);
  arm(m,-1,touch(-.015,-.056,-.007),trim);
  arm(m,1,touch(.037,-.041,.301+.106*aim-.031*after),trim);
  m.group(...hand,yaw,()=>{
    implementInHand(m,id,p);
    socket(m,id,0,0,.623);
  },1,pitch,roll);
}
export function aim(m,p,motion) {
  if(p.id==='ns_regular')carbine(m,p,motion);
  else if(p.id==='firefighter')hose(m,p,motion);
  else camera(m,p,motion);
}
