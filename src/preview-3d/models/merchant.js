import {arm,ease} from './joints.js';
import {gold,gleam} from './figure.js';
import {track} from './leverage.js';
import {implementInHand,otherTool} from './tools.js';
import {socket} from './contact.js';
import {carryGuard} from './shields.js';
import {spellPages} from './offhand.js';

const idle=[-.524,.574,.22,.131,.276,.013];
const balance=[-.494,.77,.428,-.413,.738,.171];
const wind=[-.639,.909,.199,-.634,.261,.441];
const count=[-.568,.639,.368,-.361,.234,.205];
const call=[-.592,1.116,.471,-.228,-.132,.234];
const sweep=[-.204,.895,.681,.147,1.49,.131];
const point=[-.19,.938,.636,.214,1.391,.159];
const guard=[-.293,.719,.531,.102,.319,-.82];
const pulse=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);

function signal(p,motion){
  const {t,hit,total}=p;
  if(!t)return idle;
  if(motion==='pay'||p.recovery)
    return track(t,[[0,idle],[.213,balance],[.447,count],[.713,[-.618,.535,.291,-.363,.491,.146]],[1,idle]]);
  if(motion==='ward')return track(t,[[0,idle],[.186,count],[.392,guard],[.702,guard],[.867,balance],[1,idle]]);
  if(motion==='rally')return track(t,[[0,idle],[.196,count],[.376,balance],[.488,call],[.649,wind],[.82,point],[1,idle]]);
  if(motion==='scatter')return track(t,[[0,idle],[.189,[-.612,.399,.426,-.52,1.06,.19]],
    [.359,sweep],[.539,[-.241,1.192,.591,.217,.191,-.092]],[.673,call],[.891,balance],[1,idle]]);
  // Gold Rush reverses the flick from a raised guard. Lead with the
  // elbow and let the tip continue after the hand changes direction.
  const reverse=hit%2;
  const braced=reverse?[-.145,.963,.59,.684,1.053,-.21]:wind;
  const finish=reverse?[-.49,.771,.601,-.68,1.626,.105]:[.09,.867,.547,.626,1.61,-.097];
  return track(t,[[0,hit?balance:idle],[.178,hit?braced:count],[.297,braced],
    [.434,reverse?[-.187,1.074,.533,.21,1.331,-.228]:[-.415,1.073,.447,-.377,.882,.271]],
    [.53,motion==='point'?point:sweep,1.44],[.639,finish],[.79,balance],[1,hit+1<total?balance:idle]]);
}
export function merchant(m,p,motion){
  const {t,trim,flow,active,stride,kit}=p;
  const [x,y,z,yaw,pitch,roll]=signal(p,motion);
  const walk=stride*(1-(flow?.open??active));
  const hand=[x,y+.025*walk,z+.069*walk];
  arm(m,-1,hand,trim);
  m.group(...hand,yaw,()=>{
    implementInHand(m,p.id,p);
    socket(m,p.id,0,.659,0);
  },1,pitch,roll);
  const pay=motion==='pay'||p.recovery;
  const toss=motion==='scatter',ward=motion==='ward';
  const wind=pulse(t,.011,.231,.431);
  const up=pulse(t,.223,.504,.839);
  const drag=pulse(t,.471,.648,.901);
  const down=pulse(t,.66,.808,.999);
  const count=pay?ease(t,.123,.331)-ease(t,.71,.917):0;
  const link=flow?.bridge||0;
  const palm=[.486-.184*wind+(pay?-.326:ward?-.275:toss?-.174:.095)*up+.062*down-.094*link,
    .55+.147*wind+(pay?.284:toss?.491:ward?.179:.096)*up-.068*down+.116*link,
    .245+.263*wind+(pay?.443:toss?.387:ward?.366:-.131)*up+.226*drag+.116*link-.069*walk];
  if(kit?.shield||kit?.guardPattern?.tome){
    palm[0]=Math.max(.282,palm[0]);
    palm[1]=Math.min(.682,palm[1]);
    palm[2]=Math.max(.261,palm[2]);
  }
  arm(m,1,palm,trim);
  if(spellPages(m,kit,palm,p.time,t,active))return;
  if(kit?.shield)return carryGuard(m,kit,palm,.614-.473*up);
  // A heavy purse is suspended by the gathered neck. The pouch lags
  // behind a change of hand direction and swings back under gravity.
  const pendulum=.136*walk+.326*wind+(toss?.708:pay?.294:-.337)*up
    -(toss?.826:pay?.409:-.438)*drag+.247*down;
  m.group(...palm,-.222-.318*wind,()=>otherTool(m,p.id),1,pendulum,
    .412*wind-.533*drag+.164*down);
  if(count||toss){
    for(let i=0;i<3;i++){
      const f=(t-.244-i*.058)/(toss?.445:.322);
      if(f<=0||f>=1)continue;
      const h=4*f*(1-f);
      const scale=ease(f,0,.118)-ease(f,.871,1);
      m.group(palm[0]+.081*(i-1),palm[1]+.097+(toss?.478:.246)*h,
        palm[2]+.041*Math.sin(f*6.28),i,()=>{
          m.frustum(0,0,0,.065,.065,.019,gold,12);
          m.frustum(0,.01,0,.05,.05,.004,gleam,12);
        },scale,f*Math.PI*(toss?3:2));
    }
  }
}
