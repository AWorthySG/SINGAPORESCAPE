// Two-handed actions with props which can leave the palms. Use the same
// artist's model, fittings and weapon tint throughout the throw and catch.
import {arm,ease} from './joints.js';
import {implementInHand,drink} from './tools.js';
import {gold,pearl,sides,bead} from './figure.js';
import {toolSpace} from './toolSpace.js';
import {track} from './leverage.js';
import {socket} from './contact.js';

const carry=[0,.516,.534,0,0,0];
const brace=[-.193,.459,.484,-.314,.039,-.129];
const lift=[-.086,.71,.604,.113,-.231,.075];
const strike=[-.018,.693,.797,.082,.118,.019];
const throwFrom=[-.119,.682,.683,-.106,-.177,-.092];
const scoop=[-.247,.298,.477,-.436,.162,-.165];
const pulse=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);
function basket(p){
  const {t,slot}=p;
  if(!t)return carry;
  if(slot==='B')return track(t,[[0,carry],[.187,scoop],[.297,brace],[.359,throwFrom,1.39],
    [.439,[-.042,.913,.804,.041,-.124,.026]],[.562,strike],[.718,scoop],[.852,brace],[1,carry]]);
  if(slot==='X')return track(t,[[0,carry],[.166,brace],[.318,[-.378,.573,.41,-.894,.153,-.22]],
    [.53,[-.046,.64,.744,.045,.371,.147],1.317],[.647,[.297,.539,.541,.781,.16,.164]],[.814,lift],[1,carry]]);
  if(slot==='C'||p.recovery){
    const wall=p.recovery?[-.039,.674,.537,.124,-.347,.088]:[.018,.826,.576,.128,-.783,.041];
    return track(t,[[0,carry],[.23,lift],[.409,wall],[.683,wall],[.825,brace],[1,carry]]);
  }
  const check=slot==='Z',crack=slot==='T';
  const peak=check?[-.229,.904,.548,-.402,-.191,.361]:crack?[-.137,1.006,.544,-.16,.086,-.12]:lift;
  const stop=crack?[-.026,.492,.766,.068,.514,.081]:strike;
  return track(t,[[0,carry],[.157,brace],[.314,peak],[.53,stop],
    [.581,[0,crack?.534:.688,.756,.136,crack?.326:.184,.061]],[.763,brace],[1,carry]]);
}
export function produce(m,p){
  const {t,slot,trim,active,stride}=p;
  const toss=slot==='B';
  const frame=basket(p);
  frame[1]+=.029*stride*(1-active);
  const grip=toolSpace(frame,frame[3],frame[4],frame[5]);
  const free=toss?ease(t,.336,.461)-ease(t,.644,.825):0;
  const tap=slot==='Z'?pulse(t,.142,.292,.402):0;
  for(const d of sides){
    const palm=grip(.279*d,-.027,0);
    palm[0]+=free*.126*d;
    palm[1]+=free*(.017-.118*ease(t,.447,.629));
    palm[2]-=.109*free;
    if(d===1){
      palm[0]-=.119*tap;
      palm[1]+=.306*tap;
      palm[2]+=.042*tap;
    }
    arm(m,d,palm,trim);
  }
  if(toss&&t>.359){
    // Follow one constant-sized crate all the way to the existing
    // burst of wood and fruit. Retrieve the next at the bottom of the dip.
    if(t<=.533){
      const distance=Math.min(2.14,Math.max(1.061,p.reach||1.585));
      const u=(t-.359)/.174;
      frame[0]=throwFrom[0]*(1-u);
      frame[1]=throwFrom[1]-.241*u+1.079*u*(1-u);
      frame[2]=throwFrom[2]+(distance-throwFrom[2])*u;
      frame[3]=throwFrom[3]+.196*u;
      frame[4]=throwFrom[4]+1.219*u;
      frame[5]=throwFrom[5]-.316*u;
    }else if(t<.707)return;
    else{
      const pickup=1-ease(t,.707,.817);
      frame[1]=Math.max(.238,frame[1]-.108*pickup);
      frame[0]-=.127*pickup;
      frame[2]+=.087*pickup;
    }
  }
  m.group(frame[0],frame[1],frame[2],frame[3],()=>{
    implementInHand(m,p.id,p);
  },1,frame[4],frame[5]);
}

export function pullCoffee(m,p){
  const {slot,t,trim,stride,active}=p;
  const sip=slot==='C'||p.recovery,rush=slot==='B',wide=slot==='X',steady=slot==='T';
  // Raise the sock first. Wait until the cup sits underneath it to
  // start pouring. Let the receiving hand anticipate the change of side.
  const open=ease(t,.049,.427)-ease(t,.622,.963);
  const pass=ease(t,.104,.314)-ease(t,.365,.572);
  const trade=pulse(t,.389,.603,.871);
  const lower=pulse(t,.552,.794,.981);
  const across=wide?-.163*pass+.264*trade:rush?-.122*pass+.078*trade-.153*lower:0;
  const drip=sip?0:ease(t,.162,.388)-ease(t,.679,.838);
  const pull=sip?.141*open:open*(rush?.59:wide?.449:steady?.357:.523)-.139*pass-.138*lower;
  const hand=[-.451-(sip?.147:.039)*open+across,.682+pull+.016*stride*(1-active),
    .454+.099*active-.048*open];
  const turn=-.017-.137*pass+.079*trade;
  const tilt=-.053*pass+.085*lower;
  const spout=toolSpace(hand,turn,0,tilt)(.341,-.225,0);
  const base=[.042-(sip?.037:.173)*open,.163+(sip?(p.recovery?.498:.449):.065)*open,.482+.074*active];
  const cup=[base[0]+(spout[0]-base[0])*.883*drip+.023*trade,
    base[1]+(rush?.123:.049)*lower,
    base[2]+(spout[2]-base[2])*.711*drip-(sip?.086*open:0)];
  const tip=sip?(p.recovery?-.679:-.437)*open:.093*lower-.041*trade;
  const around=toolSpace(cup,0,tip);
  arm(m,-1,hand,trim);
  arm(m,1,around(.149,.109,0),gold);
  m.group(...hand,turn,()=>implementInHand(m,p.id,p),1,0,tilt);
  m.group(...cup,0,()=>{
    drink(m);
    socket(m,p.id,0,.264,.106);
  },1,tip);
  const [x,h,z]=spout,[tx,end,tz]=around(0,.274,0);
  if(drip<.016||h-end<.012)return;
  const path=[],radius=.022*Math.min(1,drip*4.8);
  const slosh=wide?.043*(trade-pass):rush?.032*(pass-lower):.007*trade;
  for(let i=0;i<=12;i++){
    const u=i/12,d=u*(.263+.737*u);
    const w=(slosh+.0028*Math.sin(31*t+5*u))*Math.sin(Math.PI*u);
    path.push([x+(tx-x)*u+w,h+(end-h)*d,z+(tz-z)*u,
      radius/(1+.671*u),i<4?0x733522:0x9a4926]);
  }
  m.sweep(path,8);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4+4*t;
    bead(m,tx+.031*Math.cos(a),end+.013*drip*(.5+.5*Math.sin(22*t+3*i)),
      tz+.028*Math.sin(a),.012*drip,i%2?0xe9aa57:pearl);
  }
}
