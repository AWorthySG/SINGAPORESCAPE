import {orb,hangingLamp} from './foci.js';
import {arm,ease} from './joints.js';
import {track} from './leverage.js';
import {socket} from './contact.js';
import {spellPages} from './offhand.js';
import {carryGuard} from './shields.js';

const wave=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);
function assist(m,p,hand){
  const cover=p.kit?.shield,tome=p.kit?.guardPattern?.tome;
  if(cover||tome){
    hand[0]=Math.max(.329,hand[0]);
    hand[1]=Math.min(.632,hand[1]);
    hand[2]=Math.min(.499,hand[2]);
  }
  arm(m,1,hand,p.trim);
  if(!spellPages(m,p.kit,hand,p.time,p.t,p.active)&&cover)carryGuard(m,p.kit,hand,.553);
}

const offerings={
  send:[-.186,.866,.728,.103,.137],
  offer:[-.171,.917,.812,.14,.051],
  bless:[-.422,1.114,.491,-.131,-.211],
  pray:[-.099,.673,.547,.089,.046],
  ascend:[-.243,1.284,.475,-.214,-.127],
  meditate:[-.131,.582,.551,.024,.069],
};
const idle=[-.482,.57,.243,-.158,-.11],chest=[-.135,.633,.561,.151,.082];
export function offering(m,p,motion){
  const {time,t,active,kit,stride}=p;
  const action=p.recovery?'pray':motion;
  const high=action==='ascend'||action==='bless',low=action==='pray'||action==='meditate';
  const goal=offerings[action]||offerings.send;
  const cradle=low?[-.282,.81,.556,-.29,.192]:chest;
  const settle=goal.slice();
  settle[1]-=high?.076:.049;
  settle[2]+=high?.066:-.058;
  // First bring both hands to the light. The palm opens before the
  // light leaves; a benediction rises while a prayer draws inward.
  const [x,y,z,yaw,tilt]=track(t,[[0,p.hit?chest:idle],[.246,cradle],[.513,goal],
    [.64,settle],[.831,[-.369,.678,.449,-.284,.128]],[1,p.hit+1<p.total?chest:idle]]);
  const walk=stride*(1-(p.flow?.open??active));
  const wrist=[x,y+.029*walk,z+.066*walk];
  arm(m,-1,wrist,p.trim);
  m.group(...wrist,yaw,()=>{
    orb(m,time,active,kit?.pattern);
    socket(m,p.id,0,.204+.069*active,0);
  },1,tilt);
  const fold=wave(t,.007,.282,.536);
  const outward=wave(t,.251,.554,.856);
  const hover=wave(t,.542,.757,.983);
  const hand=[.47-.342*fold+(low?-.346:high?.207:-.214)*outward-.144*hover,
    .572+.073*fold+(low?.122:high?.453:.241)*outward+.124*hover,
    .209+.362*fold+(low?.329:high?.183:.447)*outward+.229*hover-.064*walk];
  assist(m,p,hand);
}

const swingRest=[-.522,.667,.214];
export function procession(m,p,motion){
  const {time,t,active,stride}=p;
  const ritual=p.recovery||motion==='kindle'||motion==='oath';
  const up=motion==='ascend'&&!p.recovery;
  const cross=motion==='sweep';
  const coil=wave(t,.009,.226,.498),turn=wave(t,.207,.463,.818);
  const drag=wave(t,.316,.552,.77),settle=wave(t,.591,.751,.982);
  const reverse=wave(t,.727,.858,1);
  const goal=ritual?[-.146,1.123,.558]:up?[-.329,1.293,.563]:[-.246,.953,.727];
  const hand=track(t,[[0,swingRest],[.244,[-.732,.797,.142]],[.464,goal],
    [.631,[ritual?-.161:cross?.21:-.203,up?1.152:.99,.65]],[.789,[-.474,.837,.482]],[1,swingRest]]);
  hand[2]+=.06*stride*(1-active);
  const pendulum=.046*Math.sin(time*3.52)*(1-active);
  const angle=pendulum+(ritual?.357:up?1.836:cross?1.164:1.524)*drag
    -.503*coil-.418*settle+.163*reverse;
  const side=(ritual?.114:cross?.975:.582)*(settle-coil)+.081*turn;
  arm(m,-1,hand,p.trim);
  m.group(...hand,0,()=>{
    const point=hangingLamp(m,p.kit?.pattern,time,active,side,angle,-.43*angle+.057*turn);
    socket(m,p.id,...point);
  });
  assist(m,p,[.482-.175*coil+(ritual?-.364:.172)*turn-.147*settle,
    .563+.297*coil+(ritual?.317:up?.48:.052)*turn+.192*settle,
    .263+.208*coil+(ritual?.308:-.184)*turn+.162*settle-.061*stride*(1-active)]);
}
