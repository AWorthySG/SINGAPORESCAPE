import { arm, athlete, away, foot, home } from './athlete.js';
import { ink, pearl, gold, gleam, rigid, loop, sides, tau } from '../../preview-3d/models/figure.js';

function court(m) {
  for(const x of [-243,243]){
    m.frustum(x,6,0,11,9,12,0x1e4564,9);
    m.frustum(x,34,0,4.7,4.1,52,gold,9);
    m.frustum(x,60,0,5.3,5.3,6,pearl,9);
    m.frustum(x,16,0,5,5,5,ink,9);
  }
  const h=x=>48+7*(x/243)**2;
  const mesh=0x245063;
  for(let i=-26;i<=26;i++){
    const x=i*9;
    m.rod(x,6,0,x,h(x),0,.45,mesh,3);
  }
  for(let i=0;i<12;i++){
    const x=(i-6)*40.5;
    for(let j=0;j<=5;j++){
      const y=q=>6+j*(h(q)-6)/5;
      m.rod(x,y(x),0,x+40.5,y(x+40.5),0,j===5?2.411:.44,j===5?pearl:mesh,5);
    }
  }
}
function racket(m,tint) {
  // The grip is at the origin and the sweet spot lies exactly one
  // shaft-length above it. The loop, neck and grid roll together.
  m.frustum(0,2,0,2.721,2,17,ink,7);
  m.frustum(0,9,0,2.322,2.31,2,tint,7);
  m.frustum(0,18,0,1.241,1.059,18,0x9cb7c6,7);
  for(const d of sides)m.rod(0,25,0,4*d,31,0,1.242,ink,6);
  loop(m,0,43,0,10.8,14.2,2.226,ink,20);
  loop(m,0,43,1.44,10.8,14.2,.911,tint,20);
  for(let i=-2;i<=2;i++){
    const e=Math.sqrt(1-i*i/9);
    m.rod(i*3.6,43-14*e,0,i*3.6,43+14*e,0,.481,pearl,4);
    m.rod(-10.7*e,43+i*4.7,0,10.7*e,43+i*4.7,0,.481,pearl,4);
  }
}
function runner(m,s,v,p,local){
  const dir=local?1:-1,colours=local?home:away;
  const {x,y,k,running,swing}=p;
  const step=running&&!s.calm?Math.sin(s.time*18.7):0;
  const reach=Math.max(0,1-swing.age/.32);
  const lift=s.calm?0:Math.abs(step)*4+reach*5+Math.sin(s.time*5)*1.2;
  const lean=s.calm?0:-running*.093;
  const by=lift+7;
  const size=53;
  m.group(x,0,y/v.sn,0,()=>{
    // Face the opponent. Coordinates for the feet and both hands are in
    // the athlete's own left/right, independent of the camera direction.
    m.group(0,by,0,local?Math.PI:0,()=>{
      m.group(0,0,0,0,()=>athlete(m,colours,local?v.classId:null,'shuttle'),1,.05,lean);
      for(const d of sides) {
        const iz=d*step;
        foot(m,d,[d*.214,.154+iz*.064,.113],[d*(.28+step*.084),-by/size+.085+Math.max(0,iz)*.181,iz*.193],colours);
      }
      arm(m,1,[.493,.488+.376*reach-.053*step,.213],colours);
    },size);
    const angle=.36+(swing.angle-.36)*reach+Math.sin((1-reach)*Math.PI)*1.296;
    const length=42+(swing.length-42)*reach;
    const tx=dir*(26+3*reach+Math.sin(angle)*length);
    const top=32+4*reach+Math.cos(angle)*length+lift*(1-reach);
    const tz=-dir*(11+4*reach),ty=(top+tz*v.sn)/v.cs;
    // Back-solve the wrist from the shuttle contact. Keep the shaft
    // rigid, moving the elbow rather than stretching the head of the bat.
    const gripX=tx-dir*43*Math.sin(angle);
    const gripY=ty-43*Math.cos(angle);
    m.group(0,by,0,local?Math.PI:0,()=>{
      arm(m,-1,[-dir*gripX/size,(gripY-by)/size,-dir*tz/size],colours);
    },size);
    m.group(gripX,gripY,tz,0,()=>{
      m.group(0,0,0,.21*dir+.51*Math.sin(reach*Math.PI),()=>{
        rigid(m,'sport/racket/'+dir,b=>racket(b,colours[1]));
      });
    },1,0,-dir*angle);
  },k);
}
function cork(m) {
  m.ellipsoid(1.4,0,0,6.171,5.245,5.245,gold,10,6);
  m.rod(-4,0,0,-1.5,0,0,5.299,ink,9);
  for(let i=0;i<8;i++) {
    const a=tau*i/8,x=Math.cos(a),y=Math.sin(a);
    m.rod(-2,3*x,3*y,-17,8.5*x,8.5*y,1.18,pearl,5);
    m.tri([-5,4*x,4*y],[-18,9*x-3.5*y,9*y+3.5*x],[-18,9*x+3.5*y,9*y-3.5*x],i%2?gleam:pearl);
  }
}
export function match(m,s,v) {
  const {cpu,me,shuttle:b}=s;
  for(const r of [cpu,me])v.shadow(r.x,r.y,31*r.k,6*r.k,0x1f6164);
  for(const x of [77,563])v.shadow(x,232,14,4,0x244967);
  if(b)v.shadow(b.x,b.ground,11*b.size,3*b.size,0x1c5d5f);
  m.group(320,0,232/v.sn,0,()=>rigid(m,'sport/shuttle/net',court));
  s.floor=m.count;
  runner(m,s,v,cpu,false);
  runner(m,s,v,me,true);
  if(b) {
    m.group(b.x,(b.ground-b.y)/v.cs,b.ground/v.sn,0,()=>{
      m.group(0,0,0,s.calm?0:.19*Math.sin(6*s.time),()=>rigid(m,'sport/cork',cork));
    },b.size,-v.pitch,-b.angle);
  }
}
