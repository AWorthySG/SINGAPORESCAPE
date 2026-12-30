import {track} from './leverage.js';
import {fan} from './handwear.js';
import {arm,ease} from './joints.js';
import {carryGuard} from './shields.js';
import {bead,gold,leather,tau} from './figure.js';

const ready=[-.493,.602,.239,-.214,.412,.174];
const linking=[-.552,.706,.437,-.28,.536,.278];
const wind=[-.678,.892,.1,-1.3,.087,.549];
const close=[-.344,.71,.513,.269,.369,-.818];
const lift=[-.51,1.174,.468,-.567,-.296,.508];
const rest=[-.603,.551,.32,-.947,1.042,.125];

function wrist(p,defend,sway,back){
  const start=p.hit?linking:ready,end=p.hit+1===p.total?ready:linking;
  if(!p.t&&!p.hit)return ready;
  if(defend)return track(p.t,[[0,ready],[.28,wind],[.441,close],[.608,[-.406,.725,.435,.434,.072,-.652]],[.793,lift],[1,ready]]);
  if(sway)return track(p.t,[[0,ready],[.253,p.recovery?close:lift],[.631,p.recovery?rest:wind],[.811,linking],[1,ready]]);
  const high=p.slot==='X'||p.hit%3===2;
  const draw=back?[-.226,.927,.49,.876,.721,-.55]:high?lift:wind;
  const snap=[back?-.37:-.164,high?.987:back?.761:.808,.68,back?-.215:.187,high?1.476:1.33,back?.552:-.496];
  return track(p.t,[[0,start],[.257,draw],[.412,[back?-.296:-.493,high?1.09:.898,.529,back?.54:-.416,.75,.031]],
    [.489,snap,1.32],[.627,back?[-.656,.55,.472,-1.049,1.657,.612]:[-.059,.497,.55,.967,1.735,-.167]],
    [.807,back?rest:close],[1,end]]);
}

// Start the wave at the wrist. The end of the braid follows later, and
// the slack goes into the travelling loop instead of stretching the tip.
// Evaluate from animation time, so scrubbing and remote replays agree.
function braid(m,p,hand,root,guard,sway,back) {
  const {pattern}=p.kit||{},main=pattern?.c||0xe72f71,edge=pattern?.edge||gold;
  const span=Math.min(3.29,Math.max(1.25,p.reach??2.276));
  const t=p.t,cast=!guard&&!sway;
  const ex=p.flow?.drag||0;
  const strike=cast?ease(t,.413,.53)-ease(t,.53,.613):0;
  const beats=p.hit+t,air=Math.sin((p.time||0)*4.9);
  const lean=p.flow?.lean||0,bank=p.flow?.bank||0;
  const site=p.flow?.y||0;
  const slack=Math.max(.076,2.739-span)*.421;
  const chain=[[...root,.043,main]];
  const cross=back?-1:1,over=p.slot==='X';
  const open=p.flow?.open??p.active;
  for(let j=1;j<=30;j++){
    const f=j/30;
    const lag=t-.197*f;
    const circle=f*1.877*tau+.129*air*f,arch=Math.sin(f*Math.PI);
    const wave=ease(lag,.044,.368)-ease(lag,.523,.871);
    const a=(ease(lag,.204,.568)-.626)*(p.slot==='B'?5.9:4.23);
    const beat=cast?ease(lag,.164,.333)-ease(lag,.342,.678):0;
    const w=cast?(over?.858:1.632):guard?.598:1.02;
    const localX=-.093*(1-Math.cos(circle))-.144*f;
    const localY=.19*Math.sin(circle)-.392*f;
    const localZ=.142*(1-Math.cos(circle))+.056*f+.086*open*arch;
    const x=localX*(1-wave)+(w*cross*Math.sin(a)*f-.25*arch)*wave;
    const y=localY*(1-wave)+wave*(over?.97*arch:.451*arch-.231*f);
    const z=localZ*(1-wave)+(.53*f+.578*arch+Math.cos(a)*.91*f)*wave;
    const line=(i,v,q)=>root[i]+v*(1-beat)+(q-root[i])*f*beat;
    const knot=j%6===0;
    const q=[line(0,x,-hand[0])+.175*slack*beat*Math.sin(2*Math.PI*f)*cross,
      line(1,y,.835-hand[1])+beat*arch*slack,
      line(2,z,span-hand[2]),.041-.031*f,knot?edge:main];
    // Waves travel past the hand and decay through two smaller turns.
    // The tip reaches the opponent at .53, after the wrist's .489 snap.
    const ripple=arch*(1-strike)*(.168*open+.026);
    q[0]+=ripple*(Math.sin(beats*tau-f*8.96)+ex*.641);
    q[1]+=ripple*Math.cos(beats*tau-f*8.96)-.093*f*f*(1-beat);
    q[1]=Math.max(q[1],.055-hand[1]-site+(q[2]+hand[2])*lean-(hand[0]+q[0])*bank);
    chain.push(q);
  }
  // Distribute slack over adjacent links. Relax from the tip towards
  // the grip and back, pinning the hand. The terminal knot is free
  // except during contact. This is independent of the frame interval.
  const step=Math.min(3.21,Math.max(2.23,span+.133))/30;
  for(let pass=0;pass<4;pass++){
    for(let j=1;j<=30;j++){
      const k=pass%2?j:31-j,a=chain[k-1],b=chain[k];
      const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
      const length=Math.sqrt(x*x+y*y+z*z+.000001);
      const excess=Math.max(0,length-step)/length;
      const take=k===1?0:k===30?.5+.5*strike:.5;
      const left=take*excess,right=excess-left;
      a[0]+=x*left;a[1]+=y*left;a[2]+=z*left;
      b[0]-=x*right;b[1]-=y*right;b[2]-=z*right;
    }
  }
  if(pattern?.rank>=2)for(let j=6;j<=30;j+=6){
    const q=chain[j];
    bead(m,q[0],q[1],q[2],.047-.028*j/30,pattern.gem);
  }
  m.sweep(chain,7);
  const [x,y,z]=chain.at(-1);
  bead(m,x,y,z,.035,edge);
}
export function ribbon(m,p) {
  const {slot,t,trim,stride}=p;
  const guard=p.support&&slot==='C',sway=p.support&&(slot==='T'||!!p.recovery),back=slot==='B'&&p.hit%2;
  const [x,y,z,yaw,pitch,roll]=wrist(p,guard,sway,back);
  const open=p.flow?.open??p.active;
  const active=ease(t,.065,.42)-ease(t,.53,.965);
  const hand=[x,y,z+.074*stride*(1-open)];
  arm(m,-1,hand,trim);
  const balance=guard||sway?0:ease(t,.21,.536)-ease(t,.536,.963);
  const recover=(ease(t,.513,.75)-ease(t,.75,1))*(back?-1:1);
  const spare=[.487+(guard?-.299:.171)*active-.091*recover,.554+.272*active+.113*open+.135*recover,
    .237+(guard?.324:.067)*active+.053*open-.071*stride*(1-open)-.32*balance];
  arm(m,1,spare,trim);
  carryGuard(m,p.kit,spare,.597-.393*active);
  if(p.kit?.weaponType==='fan'){
    const spread=1.031-.698*p.ready+(guard?-.637:.451)*p.release;
    m.group(...hand,yaw,()=>fan(m,Math.max(.142,spread),p.kit.pattern),1,pitch,roll);
    return;
  }
  m.group(...hand,0,()=>{
    const h=.248,d=Math.sin(pitch)*h*Math.cos(roll),u=-Math.sin(roll)*h;
    const root=[Math.cos(yaw)*u+Math.sin(yaw)*d,Math.cos(pitch)*Math.cos(roll)*h,Math.cos(yaw)*d-Math.sin(yaw)*u];
    m.rod(0,0,0,...root,.042,leather,9);
    bead(m,...root,.057,p.kit?.pattern?.edge||gold);
    braid(m,p,hand,root,guard,sway,back);
  });
}
