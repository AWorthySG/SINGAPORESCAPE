import {ease} from './joints.js';
const arc=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);

// Place the rear boot, then swing the free leg across. Reverse that
// order on the way back. Width and depth only change while a boot is up.
// During a combination neither foot returns to neutral between strokes.
export function plant(stance,p,step,weight,bias,form,pass,ready,lead,casting){
  const t=p.swing||0,first=!p.hitIndex,last=(p.hitIndex||0)+1>=(p.hitCount||1);
  const window=(a,b,c,d)=>(first?ease(t,a,b):1)-(last?ease(t,c,d):0);
  const pivot=form==='pivot'||form==='ribbon'||form==='sweep';
  const long=form==='lunge'||form==='thrust';
  const back=form==='slip'||form==='pull';
  const heavy=form==='overhead'||form==='crush';
  const deep=long?1.57:back?1.22:pivot?1.13:heavy?1.146:1;
  const land=(casting?.334:long?.464:.383)+.017*weight;
  const leave=heavy?.754:casting?.693:.708;
  const front=window(.166,land,leave,.906);
  const rear=window(.009,.159,.909,.995);
  const enter=first?arc(t,.16,.242,land+.008):0;
  const exit=last?arc(t,leave-.006,.832,.909):0;
  const set=first?arc(t,.003,.088,.164):0;
  const gather=last?arc(t,.904,.948,1):0;
  stance.lead=lead;
  stance.plant=ready;
  stance.wide=bias*(.037+.043*weight)*(long?.64:pivot?1.24:1);
  stance.frontWidth=front;
  stance.backWidth=rear;
  stance.z=step*deep*bias*front*(back?.461:1);
  stance.rearZ=step*bias*rear*(back?1.18:long?.34:.538);
  stance.raise=(.047+.024*weight)*deep*bias*(enter+.808*exit);
  stance.backLift=.037*(set+gather)*bias;
  stance.frontPitch=(-.237*enter+.24*exit)*bias;
  stance.pivot=bias*rear*((casting?.234:.146)+.181*weight+(pivot?.21:0));
  stance.toe=bias*front*(long?-.103:casting?.119:pivot?.251:.074);
  const lift=casting?.023:long?.29:back?.035:.197+.188*weight;
  stance.heel=lift*pass*bias;
  // Only rotate on the ball of the foot while the heel is raised.
  stance.peel=(pivot?.275:long?.046:.121)*pass*bias;
  // Transfer to the foot that is actually supporting the body while
  // its partner travels. The push, follow-through and reset are separate.
  return lead*bias*(.037*(set+gather)-.066*enter-.036*exit-.023*rear+.018*front);
}
