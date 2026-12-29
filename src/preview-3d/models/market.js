// Two-handed actions with props which can leave the palms. Use the same
// artist's model, fittings and weapon tint throughout the throw and catch.
import { arm,ease } from './joints.js';
import { implementInHand,drink } from './tools.js';
import { gold,pearl,sides,bead } from './figure.js';

export function produce(m,p){
  const {t,slot,trim,ready,release,active,stride}=p;
  const toss=slot==='B',roll=slot==='X',guard=slot==='C'||!!p.recovery,crack=slot==='T';
  const follow=ease(t,.53,.736)-ease(t,.736,1);
  const y=.516+.029*stride*(1-active)+ready*(toss?-.133:p.recovery?.07:guard?.158:.156)
    +release*(p.recovery?.116:guard?.173:toss?.367:crack?.042:.174)-.096*follow;
  const x=-.215*ready+(roll?.313:.116)*follow;
  const z=.534-.088*ready+release*(guard?.065:.254);
  const yaw=-ready*(roll?.862:.243)+follow*(roll?.894:.347);
  const tilt=(p.recovery?-.481:guard?-.875:roll?.652:crack?.426:.124)*release;
  const turn=-.087*ready+(toss?-.226:.117)*follow;
  const leave=toss?ease(t,.338,.531):0;
  const free=leave-ease(t,.898,.996);
  for(const d of sides){
    const u=.279*d*Math.cos(turn),v=.279*d*Math.sin(turn)-.027;
    const dx=u*Math.cos(yaw)+v*Math.sin(tilt)*Math.sin(yaw);
    const dz=-u*Math.sin(yaw)+v*Math.sin(tilt)*Math.cos(yaw);
    arm(m,d,[x+dx+free*.139*d,y+v*Math.cos(tilt)+free*(.063-.139*follow),z+dz-.086*free],trim);
  }
  const scale=1-ease(t,.54,.657)+ease(t,.879,.981);
  if(toss&&scale<.005)return;
  const range=Math.min(2.14,Math.max(.958,p.reach||1.585));
  const lift=leave*(1-ease(t,.641,.727));
  m.group(x,y+.418*Math.sin(leave*Math.PI)-.421*lift,z+(range-.825)*lift,yaw,()=>{
    implementInHand(m,'durian_seller',p);
  },toss?scale:1,tilt+1.391*lift,turn-.327*lift);
}

export function pullCoffee(m,p) {
  const {slot,t,trim,stride,active}=p;
  const serve=slot==='C'||!!p.recovery,rush=slot==='B',wide=slot==='X';
  const draw=ease(t,.063,.48)-ease(t,.558,.96);
  const lift=serve?0:draw*(rush?.456:wide?.297:.386);
  const stir=(wide?.177:rush?.121:.045)*Math.sin(t*Math.PI*2)*active;
  // Lift the sock in a shallow arc. Roll the raised elbow out and keep
  // the coffee and cup in front of the body as both hands come together.
  const hand=[-.451-(serve?.106:.046)*draw+stir,.682+.11*draw+lift+.016*stride*(1-active),
    .454+.096*active-.032*draw];
  const x=hand[0]+.341,z=hand[2];
  const fall=draw*(serve?0:1);
  const cup=[.042+stir-(serve?.021:.147)*draw,(p.recovery?.648:serve?.601:.213)*draw+.163*(1-draw),
    .482+.079*active-(serve?.093*draw:0)];
  const tip=serve?(p.recovery?-.637:-.392)*draw:0;
  arm(m,-1,hand,trim);
  arm(m,1,[cup[0]+.142,cup[1]+.111*Math.cos(tip),cup[2]+.111*Math.sin(tip)],gold);
  m.group(...hand,0,()=>implementInHand(m,p.id,p));
  m.group(...cup,0,()=>drink(m),1,tip);
  const h=hand[1]-.215,end=cup[1]+.271;
  if(fall<.018||h-end<.014)return;
  // Accelerate vertically. The liquid narrows as its speed increases.
  const path=[],radius=.021*Math.min(1,fall*4.8);
  for(let i=0;i<=12;i++){
    const u=i/12,d=u*(.321+.679*u),w=.0032*Math.sin(31*t+5*u)*Math.sin(Math.PI*u);
    path.push([x+(cup[0]-x)*u+w,h+(end-h)*d,z+(cup[2]-z)*u,
      radius/(1+.612*u),i<4?0x733522:0x9a4926]);
  }
  m.sweep(path,8);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4+4*t;
    bead(m,cup[0]+.03*Math.cos(a),end+.012*fall*(.5+.5*Math.sin(22*t+3*i)),
      cup[2]+.028*Math.sin(a),.012*fall,i%2?0xe9aa57:0xffce82);
  }
}
