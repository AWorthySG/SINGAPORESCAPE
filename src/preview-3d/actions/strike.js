import { pearl,steel,brass,gold,gleam,mint,sides,tau,pos,stroke,ripple,ease,unit } from './shapes.js';

// The point leans into the direction of travel, the tail breaks apart
// and the final tick retracts towards the impact. These are 3D ribbons.
export function razor(m,from,to,w,c,l,v=1){
  const delta=from.map((x,i)=>to[i]-x);
  const r=Math.hypot(...delta);
  if(r<.001||w*v<.001)return;
  m.group(...from,Math.atan2(delta[0],delta[2]),()=>{
    for(let j=0;j<2;j++)m.group(0,0,0,0,()=>{
      const a=[0,0,0],b=[0,0,r],t=[w*v,0,.414*r],k=[-.572*w*v,0,.587*r];
      m.tri(a,b,t,c);
      m.tri(b,a,k,l);
    },1,0,j*1.571);
  },1,-Math.atan2(delta[1],Math.hypot(delta[2],delta[0])));
}
export function sparks(m,o,n=7,h=.648,power=1){
  const {t,c,l}=o;
  for(let i=0;i<n;i++){
    const u=unit(1.321*t-.09*(i%4));
    if(u<=0||u>=1)continue;
    const a=i*2.4+.328;
    const pt=b=>pos(a,(.136+.29*(i%2)+.59*b)*power,h+(.89+.13*(i%3))*b-1.236*b*b);
    razor(m,pt(Math.max(.023,u-.334)),pt(u),.047*power,c,l,Math.sin(u*Math.PI));
  }
}
export function flashCut(m,o,a,r=.791,offset=0,shift=0,width=.064,col=o.c){
  const u=unit((o.t-offset)/(1-offset));
  if(u<=0||u>=1)return;
  const at=j=>[Math.cos(a)*j*r,.678+shift+Math.sin(a)*j*r,-.407-.049*shift+j*.197];
  razor(m,at(-1+2*ease(u,.53,1)),at(-1+2*ease(u,.016,.504)),width,col,o.l,Math.sin(u*Math.PI));
}
export function ward(m,c,l=gleam,crest=true){
  const edge=[[0,.37,0],[.27,.287,0],[.253,-.049,0],[.173,-.209,0],
    [0,-.347,0],[-.173,-.209,0],[-.253,-.049,0],[-.27,.287,0],[0,.37,0]];
  for(let i=1;i<edge.length;i++)m.tri(edge[i-1],edge[i],[0,.016,.087],i%3?c:steel);
  stroke(m,edge,.023,gold,6);
  if(crest) {
    m.rod(0,-.229,.093,0,.261,.093,.026,l,7);
    m.rod(-.172,.083,.093,.172,.083,.093,.026,l,7);
  }
}
export function heal(m,o,c=mint,n=5){
  for(let j=0;j<n;j++){
    const k=unit(1.37*o.t-(j%3)*.181);
    if(k<=0||k>=1)continue;
    const a=j*tau/n+.387*k;
    m.group(...pos(a,.627+.057*Math.sin(k*tau),.137+.864*k),a,()=>{
      m.block(0,0,0,.076,.271,.069,c,.011);
      m.block(0,0,0,.236,.083,.074,c,.011);
      m.rod(0,0,-.044,0,0,.044,.034,pearl);
    },Math.sin(k*Math.PI));
  }
}
export function crack(m,o,count=6,r=1.1){
  const {t,v,c,l}=o;
  const k=ease(t,.021,.536);
  for(let j=0;j<count;j++){
    const a=j*tau/count;
    const f=r*(j%2?.856:1);
    const points=[pos(a,.061,.011),pos(a-.259,f*.381*k,.013),
      pos(a+.02,f*.504*k,.013),pos(a-.152,f*k,.01)];
    stroke(m,points,.029*v,j%2?l:c,4);
    m.group(...pos(a,f*k*.814,.034+.091*v),a,()=>{
      m.block(0,0,0,.141,.153,.112,j%2?steel:brass,.033);
    },v,-.525,.894*k);
  }
}
export function surge(m,o){
  const {hit,v,t,c,l}=o;
  if(hit)return sparks(m,o,5);
  for(const d of sides)m.group(d*.514,.144,.008,d*.943,()=>{
    for(let i=0;i<3;i++){
      const y=.139*i+.532*t;
      stroke(m,[[-.145,y,0],[0,y+.098,0],[.145,y,0]],.027*v,i===2?l:c,5);
    }
  },v);
  ripple(m,.449+.412*t,.017,.047*v,c);
}

// The full world merges a flurry into one hit cue. The atelier presents
// every contact separately. Split only the combined cue into short beats.
export function contacts(m,o,count,draw){
  const supplied=o.total||1,index=o.index||0;
  if(supplied>=count)return draw(m,o,index%count);
  const start=Math.floor(index*count/supplied);
  const end=Math.floor((index+1)*count/supplied);
  if(end-start===1)return draw(m,o,start);
  const gap=.6/Math.max(1,end-start-1);
  for(let i=start;i<end;i++){
    const t=(o.t-gap*(i-start))/.4;
    if(t>0&&t<1)draw(m,{...o,t,v:Math.sin(t*Math.PI)},i);
  }
}
