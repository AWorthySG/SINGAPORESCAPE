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
  const a=slot==='C'||!!p.recovery,rush=slot==='B',wide=slot==='X';
  const draw=ease(t,.063,.48)-ease(t,.558,.96);
  const lift=a?0:draw*(rush?.721:wide?.453:.588);
  const stir=(wide?.237:rush?.144:.046)*Math.sin(t*Math.PI*2)*active;
  const hand=[-.518-.193*draw+stir,.639+.186*draw+lift+.016*stride*(1-active),.486+.244*active];
  const cup=[(a?.156:.097)+stir-(p.recovery?.175:a?.074:.272)*draw,(p.recovery?.688:a?.657:.286)*draw+.183*(1-draw),.521+.172*active];
  arm(m,-1,hand,trim);
  arm(m,1,[cup[0]+.139,cup[1]+.097,cup[2]],gold);
  m.group(...hand,0,()=>implementInHand(m,p.id,p));
  m.group(...cup,0,()=>drink(m),1,a?(p.recovery?-.755:-.448)*draw:0);
  if(draw<.018||a)return;
  const x=hand[0]+.341,h=hand[1]-.217,z=hand[2],end=cup[1]+.271;
  const path=[];
  for(let i=0;i<=11;i++){
    const u=i/11;
    path.push([x+(cup[0]-x)*u,h+(end-h)*u*u,z+(cup[2]-z)*u,.022*draw*(1-.296*u),i%4?0x924718:0xf4ba6e]);
  }
  m.sweep(path,6);
  for(let i=0;i<4;i++)bead(m,cup[0]-.061+i*.034,end+.018*Math.sin(31*t+i),cup[2],.017*draw,i%2?gold:pearl);
}
