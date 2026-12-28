// The face looks along local +Z. The shoulders can turn underneath it.
// Strike timing and the weapon's world transform stay with classPoses.
import { ease } from './joints.js';

const workbench=new Set(['cook','serve','pottery','brew','smelt','fletch','craft','restore']);
const strikeBeat=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);

export function fightingStance(id,p,ready,release,tuck,stride){
  if(p.obstacle||p.diving||p.rack)return null;
  const t=p.swing||0,work=p.gather;
  const active=(ready+release)*(1-tuck);
  const follow=strikeBeat(t,.53,.705,1);
  const moving=Math.min(1,Math.abs(p.walk||0));
  const next=p.hitIndex||0,last=next+1===(p.hitCount||1);
  // A burst or multi-hit flurry keeps its feet set across the contact
  // boundaries. The last contact owns the recovery to the idle pose.
  const plant=((next?1:ease(t,0,.346))-(last?ease(t,.689,1):0))*(1-tuck);
  let lead=1,turn=0,step=0,widen=0,bend=0,trail=0,pivot=0,kick=null;
  if(work){
    const chop=work==='woodcut'||work==='mine'||work==='excavate';
    if(chop){
      turn=(.222*release-.291*ready+.103*follow)*(1-tuck);
      step=.086;widen=.041;bend=.042*ready;
    }else if((work==='fish'||work.startsWith('fish_'))||work==='hunt'){
      turn=-.251*active+.17*follow;step=.052;widen=.029;
    }else if(!workbench.has(work)){
      turn=.08*release-.06*ready;step=.029;
    }
  }else if(id==='personal_trainer'&&p.skillId==='never_skip_leg_day'){
    // Fold, drive the heel at the contact beat, then bring the heel back
    // under the knee before planting. A double kick switches support legs.
    lead=next%2?1:-1;
    const chamber=strikeBeat(t,.081,.309,.539)+strikeBeat(t,.541,.731,.948)*.691;
    const drive=strikeBeat(t,.312,.531,.761);
    const lift=strikeBeat(t,.08,.296,.952);
    const balance=(chamber*.612+drive)*(1-tuck);
    pivot=.291;turn=-lead*(.247*drive+.115*chamber);
    trail=.058*balance;bend=.06*ready-.052*drive;
    kick={drive:drive*(1-tuck),chamber:chamber*(1-tuck),balance,lift};
    step=.061;widen=.022;
  }else{
    // A starter outfit or unarmed visitor can have no combat form yet.
    // Equipped classes supply their own transfer in footwork.
    turn=.19*release-.22*ready;
    step=.081;widen=.033;pivot=.131;
    bend=.022*ready-.032*release;
  }
  const walk=1-active;
  turn+=.092*stride*walk;
  const amount=(1-moving)*plant;
  return {turn,lead,bend,trail,kick,
    pivot:pivot*amount,z:step*amount,wide:widen*amount,
    raise:.046*Math.sin(plant*Math.PI)*(1-moving),heel:.136*follow*(1-moving)};
}
