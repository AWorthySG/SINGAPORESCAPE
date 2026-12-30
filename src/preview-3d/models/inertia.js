import {ease} from './joints.js';
import {track} from './leverage.js';
import {gold,pearl,bead} from './figure.js';
import {socket} from './contact.js';

const pulse=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);
const front=[-.084,.838,.648,.062,-1.381,.053];
const low=[-.113,.572,.449,.103,.237,.047];
const rack=[-.114,.928,.527,.172,-2.16,.098];
const down=[-.098,.653,.611,.047,-.317,-.081];

// The bell hangs from the handle. Let the hips drive a pendulum or
// rotate it up around the palms for a press. Keep it off the floor even
// in the lowest part of a squat.
export function kettlebell(t,motion,idle,goal){
  if(motion==='swing'){
    return track(t,[[0,idle],[.178,low],[.29,[-.172,.618,.369,.054,.509,.109]],
      [.409,down],[.53,front,1.263],[.618,[-.061,.964,.641,.069,-1.512,.081]],
      [.811,down],[.906,low],[1,idle]]);
  }
  if(motion==='squat'){
    const standing=[-.078,.918,.586,.103,-.347,.047];
    return track(t,[[0,idle],[.169,standing],[.32,down],[.432,goal],
      [.537,[-.109,1.024,.631,.063,-.239,.047]],[.638,standing],[.804,down],[1,idle]]);
  }
  if(motion==='press'){
    return track(t,[[0,idle],[.214,front],[.319,rack],[.444,goal],
      [.559,[-.222,1.236,.621,.16,-2.372,.11]],[.715,rack],[.837,front],[1,idle]]);
  }
  if(motion==='curl'){
    return track(t,[[0,idle],[.198,low],[.351,down],[.437,front],[.53,goal],
      [.606,rack],[.754,front],[.907,down],[1,idle]]);
  }
  const gain=motion==='drink';
  const loaded=gain?[-.315,.643,.461,-.349,.094,.176]:down;
  return track(t,[[0,idle],[.273,loaded],[.433,goal],[.717,goal],[.872,loaded],[1,idle]]);
}

// Wind the sack across the hips, letting the load lag behind its tie.
// Reverse each pass of the three-part sweep without resetting the wrists.
export function bundle(p,motion,idle,goal){
  const {t,hit,total}=p;
  const reverse=hit%2;
  const left=[-.645,.749,.233,-.743,.187,-.484];
  const right=[.286,.816,.613,.665,-.297,.619];
  const heavy=motion==='spin'||motion==='swing';
  if(heavy){
    const first=hit?(reverse?right:left):idle;
    const next=hit+1<total?(reverse?left:right):idle;
    const start=reverse?right:left,finish=reverse?left:right;
    const load=reverse?[.306,.787,.548,.421,.11,.713]:[-.675,.823,.306,-.573,.227,-.741];
    const fire=goal.slice();
    fire[5]=reverse?.384:-.316;
    fire[4]+=.166;
    const chase=reverse?[-.591,.842,.529,-.623,-.696,-.775]:[.144,.913,.623,.629,-.897,.529];
    return track(t,[[0,first],[.153,start],[.321,load],[.53,fire,1.35],[.666,chase],[.801,finish],[1,next]]);
  }
  const rest=[-.43,.695,.469,-.313,.077,.169];
  const weighing=motion==='weigh';
  const frame=track(t,[[0,idle],[.238,rest],[.434,goal],[.677,goal],[.83,rest],[1,idle]]);
  if(weighing){
    frame[1]+=.111*pulse(t,.257,.406,.521)-.086*pulse(t,.422,.544,.668)+.051*pulse(t,.578,.666,.839);
    frame[4]+=.16*pulse(t,.437,.578,.736);
  }
  return frame;
}

export function shakeTea(p,motion,idle,goal){
  const t=p.t;
  const cradle=[-.102,.646,.526,.113,.047,-.169];
  const high=[-.443,1.021,.447,.157,.536,-.475];
  const fast=[-.097,.657,.707,.311,.495,-.391];
  if(motion==='pour'){
    const hold=[-.29,.997,.623,.291,1.74,-.107];
    return track(t,[[0,idle],[.149,cradle],[.286,high],[.411,hold],[.53,goal],
      [.674,hold],[.804,high],[.91,cradle],[1,idle]]);
  }
  if(motion==='chill')return track(t,[[0,idle],[.199,high],[.417,goal],[.721,cradle],[1,idle]]);
  if(motion==='scatter'){
    const launch=[-.172,.978,.712,.412,1.511,-.323];
    return track(t,[[0,idle],[.19,high],[.281,fast],[.411,high],[.53,launch],
      [.631,[.043,.827,.636,.698,1.531,-.286]],[.818,cradle],[1,idle]]);
  }
  const spin=motion==='spin';
  const first=spin?[-.597,.827,.461,-.706,.291,-.676]:high;
  const second=spin?[-.047,.716,.659,.613,.307,-.248]:fast;
  return track(t,[[0,idle],[.119,cradle],[.236,first],[.329,second],
    [.426,high],[.531,fast],[.643,spin?goal:first],[.738,second],[.864,cradle],[1,idle]]);
}

export function teaHand(p,motion,touch,hand){
  const t=p.t,serve=motion==='pour';
  const reach=ease(t,.03,.166)-ease(t,.853,.987);
  const up=touch(.048,.234,.056);
  const end=touch(.046,.46,0);
  const target=serve?[end[0]+.044,.355+.111*pulse(t,.223,.411,.715),end[2]-.01]:up;
  for(let i=0;i<3;i++)hand[i]+=(target[i]-hand[i])*reach;
  return hand;
}
export function pourTea(m,p,hand,touch,visible) {
  const {t}=p;
  // Lower the second hand under the spout and lift the bottle before
  // the last pearls reach the receiver. Keep liquid level in the cup.
  const begin=ease(t,.392,.456),finish=ease(t,.639,.731);
  const full=ease(t,.394,.744);
  const height=.06+.146*full;
  m.group(...hand,0,()=>{
    m.frustum(0,height*.5,0,.087,.095+.018*full,height,0xe59968,14);
    m.frustum(0,height,0,.098+.016*full,.099+.016*full,.021,0xffdeb2,14);
    m.frustum(0,.235,0,.126,.125,.029,pearl,14);
    m.frustum(0,.021,0,.091,.094,.019,gold,14);
    for(let j=0;j<7;j++){
      const a=j*.898;
      m.rod(.087*Math.cos(a),.037,.087*Math.sin(a),.119*Math.cos(a),.223,.119*Math.sin(a),.006,pearl,5);
      bead(m,.084*Math.cos(a),.031+.021*(j%2),.086*Math.sin(a),.023,0x51201c);
    }
  },visible);
  if(begin-finish<=.01)return;
  const [x,y,z]=touch(.046,.461,0);
  const path=[];
  for(let j=0;j<=9;j++){
    const v=j/9;
    const u=finish+(1-finish)*v;
    const end=hand[1]+height;
    path.push([x+u*(hand[0]-x),y+(end-y)*u*u,z+(hand[2]-z)*u,
      .019*(begin-finish)*(1-.333*u),0xe7935e]);
  }
  m.sweep(path,6);
  const d=(t-.406)*14;
  const at=path[Math.min(8,Math.max(0,Math.floor(9*(d%1))))];
  bead(m,at[0],at[1],at[2],.022*(begin-finish),0x5a2833);
  socket(m,p.id,x,y,z);
}
