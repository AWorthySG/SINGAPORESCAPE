import { badge,bead,ease,fountain,gleam,gold,ink,mint,pearl,pos,ripple,sides,tau,teal,unit } from './shapes.js';
const surf=0x5ce4ff,deep=0x2194dd,frost=0xd5fefa;
// Follow the front of each wave. The blue back and thin crest fold
// outwards then fall with the spray, leaving just a ripple on the floor.
function breaker(m,t,front,r,h,span) {
  let prev;
  const v=Math.sin(t*Math.PI);
  for(let i=0;i<=16;i++){
    const u=i/16,a=front+(u-.5)*span,k=Math.sin(u*Math.PI);
    const rise=v*h*k*(.84+.12*Math.cos(i*1.75+t*6));
    const base=r*(.96+.038*Math.cos(i*1.21));
    const row=[pos(a,base,.012),pos(a,base-.125*k,.476*rise),
      pos(a,base+.036,rise),pos(a,base+.139*k,.818*rise)];
    if(prev)for(let j=0;j<3;j++)m.quad(prev[j],row[j],row[j+1],prev[j+1],j===2?frost:j?surf:deep);
    if(i%3===1&&rise>.08)bead(m,...pos(a,base+.081,1.19*rise+.039),.052*v,frost);
    prev=row;
  }
}
export function firefighter(m,o) {
  const {t,slot,hit,v}=o;
  const sweep=slot==='X',deluge=slot==='B',ice=slot==='T';
  if(!hit){
    if(slot==='C'){
      for(const d of sides)m.group(.444*d,.446,.504,d*.561,()=>{
        m.block(0,0,0,.46,.639,.09,deep,.04);
        for(const y of [-.099,.089])m.box(0,y,.051,.451,.059,.018,gleam);
        badge(m,0,.002,.068,.091,pearl,5);
      },v);
    }else{
      const reach=deluge?1.201:sweep?.886:.634;
      for(const d of sides){
        breaker(m,t,d*(sweep?.77:1.179),reach*(.58+.476*t),deluge?.518:.281,sweep?1.801:1.425);
        for(let k=0;k<3;k++){
          const f=(t+.32*k)%1;
          m.ellipsoid(d*(.521+.168*f),.051+f*f*(deluge?.873:.49),.237+.54*f,
            .039*v,.062*v,.041*v,ice?pearl:surf,5,3);
        }
      }
    }
    return;
  }
  const r=(deluge?1.883:sweep?1.248:.677)*(.182+Math.sqrt(t)*.818);
  const n=deluge?5:sweep?3:2;
  for(let j=0;j<n;j++)breaker(m,t,j*tau/n+.35,r,deluge?1.157:sweep?.727:.41,tau/n);
  ripple(m,r+.031,.022,.086*v,frost);
  if(deluge||ice)fountain(m,o,ice?7:13,(i,u)=>{
    if(ice)m.frustum(0,0,0,.069,.004,.279,i%2?pearl:surf,5);
    else m.ellipsoid(0,0,0,.047,.081,.056,i%2?surf:deep,6,4);
  },deluge?1.424:.817,r);
}

function plus(m,r,c) {
  m.block(0,0,0,.648*r,2*r,.343*r,c,r*.086);
  m.block(0,0,0,2*r,.648*r,.343*r,c,r*.086);
}
export function dressing(m,t,r,c,high) {
  const length=tau*1.639*ease(t,0,.484),start=t*2.3;
  let lo,hi;
  for(let j=0;j<=27;j++){
    const a=start+j*length/27,h=.212+j*.0242+(high?.227:0);
    const q=pos(a,r,h),p=pos(a,r,h+.122);
    if(j){
      m.quad(lo,hi,p,q,j%6<2?c:pearl);
      m.rod(...lo,...q,.011,0xa4c6dd,4);
    }
    lo=q;hi=p;
  }
}
function heartBeat(m,t,c,l,r) {
  const path=[[-1,0],[-.697,0],[-.596,.09],[-.471,-.076],[-.29,.004],[-.184,0],[-.06,.386],
    [.072,-.234],[.171,.056],[.22,0],[.391,0],[.512,.117],[.661,0],[1,0]];
  const k=ease(t,.028,.58)*2-1;
  const point=(x,y)=>[x*r,.51+y*r,.818-.367*x*x];
  let prev=point(...path[0]);
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i],[u,w]=path[i-1];
    const f=unit((k-u)/(x-u));
    const next=point(u+(x-u)*f,w+(y-w)*f);
    m.rod(...prev,...next,.039,c,6);
    m.rod(prev[0],prev[1],prev[2]+.03,next[0],next[1],next[2]+.03,.017,l,5);
    prev=next;
    if(f<1)break;
  }
  bead(m,...prev,.058,l);
}
export function staff_nurse(m,o){
  const {slot,t,v,c,l,hit}=o,rapid=slot==='B';
  if(slot==='Z'||slot==='C'){
    const r=hit?.436:.568;
    if(hit||slot==='C')m.group(0,0,0,-.52,()=>dressing(m,t,r,l,false),v);
    for(const d of sides){
      m.group(d*(.44+.214*t),.36+.771*t,.247,d*.3,()=>plus(m,.132,d<0?l:mint),v);
    }
    return;
  }
  if(slot==='T'){
    for(const d of sides)m.group(d*(.331+.182*t),.532,.532,d*.516,()=>{
      m.block(0,0,0,.653,.802,.049,teal,.024);
      for(let j=0;j<6;j++)m.box(-.259+j*.103,0,.031,.079,.713,.021,c);
      m.group(0,0,.057,0,()=>plus(m,.173,pearl));
    },v);
    return;
  }
  m.group(0,.048,0,0,()=>heartBeat(m,t,c,l,rapid?1.087:.769),Math.min(1,v*3.16));
  if(rapid||hit)for(let i=0;i<(rapid?6:3);i++){
    const u=(i%3*.108+t*.949),a=i*2.4+t*.271;
    if(u>=1)continue;
    const r=hit?.694+t*.432:.81;
    m.group(...pos(a,r,.094+u*(rapid?1.563:.765)),a,()=>plus(m,.148,i%2?mint:pearl),Math.sin(Math.PI*u),-.24,.086);
  }
  if(rapid)ripple(m,.538+t*.526,.012,.084*v,mint);
}

function meshBell(m,v,r,h,c){
  const p=(a,q)=>pos(a,r*Math.sin(q*1.344),h*Math.cos(q*1.498));
  for(let j=0;j<10;j++){
    const a=tau*j/10;
    for(const d of sides){
      let prev=p(a,0);
      for(let i=1;i<=5;i++){
        const q=i/5,next=p(a+d*q*1.184,q);
        m.rod(...prev,...next,.01*v,d===1?c:pearl,4);
        prev=next;
      }
    }
    bead(m,...p(a,1),.046*v,j%2?gold:ink);
  }
  ripple(m,r,.078*h,.034*v,c);
}
export function wildlife_rescuer(m,o){
  const {t,v,c,l,slot,hit}=o;
  if(hit){
    const drop=ease(t,.01,.476),r=slot==='B'?1.207:slot==='X'?.749:.604;
    m.group(0,1.13*(1-drop),0,t*.21,()=>meshBell(m,v,r*(.621+.392*drop),1.092,c),Math.min(1,v*2.771));
    return;
  }
  if(slot==='C'){
    for(const d of sides)m.group(.497*d,.627,.353,d*.591,()=>{
      m.ellipsoid(0,0,0,.169,.145,.077,c,9,5);
      for(let j=0;j<4;j++)bead(m,(j-1.5)*.101,.211-Math.abs(j-1.5)*.039,0,.063,l);
    },v);
  }else{
    const pull=slot==='T'||slot==='X';
    const r=slot==='B'?1.146:.761;
    for(let i=0;i<3;i++){
      const k=pull?1-t:t;
      ripple(m,r*(.43+k*.644),.027+i*.041,.029*v,i===1?l:c,.49+i*2.09+t*1.43,1.63,9);
    }
    if(slot==='B'||pull){
      const a=(t-.5)*3.31;
      m.group(...pos(a,.941,.186),a,()=>meshBell(m,v,.322,.381,l),v);
    }
  }
}
