import {arm,ease} from './joints.js';
import {track} from './leverage.js';
import {arrow,nockPoint,archedBow} from './bows.js';

const arc=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);

// Convert the moving nock from the quiver into the arm's parent frame.
// This keeps collection on the same shoulder at every camera angle,
// with a player wearing a cape or a dyed case, or on a rotated display stand.
function feathers(m){
  const marker=m.stance?.nock;
  if(!marker)return [-.563,1.156,-.427,1.43,.791];
  const a=m.mat;
  const scale=a[0]*a[0]+a[1]*a[1]+a[2]*a[2];
  if(scale<1e-8)return [-.563,1.156,-.427,1.43,.791];
  const local=(j,x,y,z)=>(x*a[j]+y*a[j+1]+z*a[j+2])/scale;
  const x=marker[0]-a[9],y=marker[1]-a[10],z=marker[2]-a[11];
  const dir=j=>local(j,marker[3],marker[4],marker[5]);
  const f=dir(0),g=dir(3),h=dir(6);
  return [local(0,x,y,z),local(3,x,y,z),local(6,x,y,z),Math.atan2(f,h),Math.atan2(-g,Math.hypot(f,h))];
}

// First arrow comes over the shoulder. Between short, linked releases
// the next arrow is passed up from a lower pocket. Keep a full-length
// shaft in the fingers and join it to the bow without a scale pop.
export function collect(m,p,rest,nock,angles,length,long){
  const first=!p.hit;
  const {t,kit}=p;
  const [yaw,pitch,roll]=angles;
  const [x,y,z,u,v]=first?feathers(m):[...rest,-.366,.261];
  const a=[...rest,first?1.09:u,.723,0];
  const b=[x,y,z,u,v,0];
  const c=first?[x-.174,y+.189,z+.061,.486,.857,.216]:
    [-.589,.681,.341,-.354,.408,.431];
  const d=first?[-.766,1.28,.174,-.126,.459,.254]:
    [-.48,.749,.41,-.279,.144,.616];
  const end=[...nock,yaw,pitch,roll];
  const pass=track(t,[[0,a],[.107,b],[.147,c],[.201,d],[.267,end]]);
  if(t>=.107)m.group(pass[0],pass[1],pass[2],pass[3],()=>arrow(m,0,0,kit?.pattern,length,long),1,pass[4],pass[5]);
  return pass.slice(0,3);
}

// Aimed Shot and Deadeye prime the next shot. Draw and let down under
// tension without releasing a second arrow while the buff is applied.
export function sightBow(m,p,idle,rest){
  const {t,trim,kit}=p;
  const prime=p.skill==='deadeye';
  const nock=.045,length=1.127;
  const line=prime?[-.228,1.068,1.005,.124,-.036,-.378]:[-.214,.955,.954,.104,.026,.109];
  const low=prime?[.075,.698,.591,-.089,.124,.824]:[.133,.923,.704,-.18,.024,.541];
  const [x,y,z,yaw,pitch,roll]=track(t,[[0,idle],[.233,low],[.446,line],[.671,line],[.843,low],[1,idle]]);
  const force=(prime?.988:.77)*(ease(t,.267,.453)-ease(t,.626,.733));
  const string=-.207-.441*force;
  const grip=nockPoint(x,y,z,nock,string,yaw,pitch,roll);
  // Do not fire a phantom arrow on a preparation skill. Return the
  // shaft to the actual quiver by reversing the pick on the let-down.
  const pick=Math.min(t,1-t),ready=pick>=.267;
  const draw=ready?grip:collect(m,{...p,t:pick},rest,grip,[yaw,pitch,roll],length,true);
  const around=arc(pick,0,.132,.267);
  arm(m,1,[x,y,z],trim);
  arm(m,-1,draw,trim,[-.555-.106*force-.056*around,.479+.578*force+.483*around,
    .171-.287*force-.311*around]);
  m.group(x,y,z,yaw,()=>archedBow(m,true,force,nock,string,kit?.pattern,ready?length:0),1,pitch,roll);
}

// The string accelerates away from the fingers. The hand travels back
// along the cheek before dropping. A bow rolls in a relaxed bow hand
// only after arrow clearance; never use the wobbling string as a wrist.
export function followString(p,line,finish,long){
  const {t}=p,loose=ease(t,.53,long?.641:.613);
  const relax=ease(t,.699,.991);
  const hand=line.map((v,i)=>{
    const q=v+[-.194,.036,long?-.283:-.24][i]*loose;
    return q+(finish[i]-q)*relax;
  });
  hand[0]-=.123*arc(t,.602,.817,.977);
  hand[2]+=.103*arc(t,.713,.879,1);
  return hand;
}
