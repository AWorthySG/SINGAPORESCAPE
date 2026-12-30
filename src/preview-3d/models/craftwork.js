import {ease} from './joints.js';
import {poseOf} from './workingPoses.js';
import {toolSpace} from './toolSpace.js';

const pulse=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);
const stay=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);
function meet(palm,point,u){
  for(let i=0;i<3;i++)palm[i]+=(point[i]-palm[i])*u;
}

// Align the gripping hand with the moving part of the implement, before
// deriving the location of the other hand, tool tip or launch socket.
export function workingTool(p,motion,pose){
  const {id,t,active}=p;
  if(!t)return p;
  if(id==='barber'){
    const clip=pulse(t,.312,.512,.721);
    const trim=motion==='trim'||motion==='snip';
    const close=trim?Math.max(pulse(t,.176,.282,.384),clip,pulse(t,.667,.766,.869)):clip;
    const moving=p.recovery?0:motion==='cape'?.489*active:close;
    return {...p,release:moving,ready:0};
  }
  if(id==='florist'){
    const down=pulse(t,.266,.483,.603),up=pulse(t,.485,.638,.761);
    const recover=pulse(t,.687,.793,.959);
    return {...p,flowers:[-.304*down+.248*up-.087*recover,
      (.254*down-.227*up+.093*recover)*(motion==='scatter'?1.62:.713)]};
  }
  if(id==='wildlife_rescuer'){
    const pull=pulse(t,.271,.558,.69),release=pulse(t,.58,.723,.932);
    const flow=motion==='sweep'?.799:motion==='pull'?-.526:.316;
    return {...p,netPull:[flow*(pull-.39*release),
      -.31-.36*pull+.147*release+.179*pulse(t,.052,.247,.439)]};
  }
  if(id==='estate_technician'&&!p.recovery&&(motion==='twist'||motion==='tighten')){
    // Seat the spanner and swing the handle around the fixed bolt.
    const goal=poseOf(id,motion);
    const press=stay(t,.249,.393,.621,.763);
    const about=toolSpace(goal,goal[3],goal[4],goal[5])(0,.614,0);
    const f=pulse(t,.261,.409,.562)-.54*pulse(t,.468,.622,.759);
    const angle=(motion==='twist'?.496:-.351)*f;
    pose[3]+=(goal[3]+angle-pose[3])*press;
    pose[4]+=(goal[4]-.13*f-pose[4])*press;
    pose[5]+=(goal[5]+.117*f-pose[5])*press;
    const end=toolSpace(pose,pose[3],pose[4],pose[5])(0,.614,0);
    for(let i=0;i<3;i++)pose[i]+=(about[i]-end[i])*press;
  }
  if(id==='unemployed'&&['C','B','T','V'].includes(p.slot)){
    const raise=stay(t,.246,.398,.641,.829);
    const high=stay(t,.084,.28,.787,.945);
    // Raise the shaft before the catch opens, then close before lowering.
    pose[0]-=.124*pulse(t,.063,.291,.475);
    pose[1]=Math.max(pose[1],.544+.746*high);
    pose[4]+=(-.136-pose[4])*raise;
    pose[5]+=(-.234-pose[5])*raise;
    pose[5]+=.092*pulse(t,.284,.364,.419)-.064*pulse(t,.338,.43,.543);
    return {...p,active:raise};
  }
  if(id==='queue_marshal'){
    const long=motion==='barrier'||p.recovery;
    return {...p,release:stay(t,long?.247:.331,.491,.686,long?.843:.811)};
  }
  return p;
}

export function assistTool(p,motion,touch,hand){
  const {id,t}=p;
  const a=p.flow?.open??p.active;
  const load=pulse(t,0,.247,.463);
  const meetTool=stay(t,.059,.361,.654,.967);
  const lift=pulse(t,.272,.474,.717),release=pulse(t,.548,.712,.966);
  if(id==='barber'){
    const shear=motion==='slice'||motion==='rush';
    const side=p.hit%2?-1:1;
    const trip=pulse(t,.166,.358,.531);
    hand[0]=.478-.191*load+(shear?.067:-.107)*lift-.076*release;
    hand[1]=.57+.259*load+.118*lift+.099*release+.097*(p.flow?.bridge||0);
    hand[2]=.248+.367*meetTool+.114*trip-.127*side*release;
    return [-.222-.439*trip,.196+.542*meetTool,.321*load+.576*lift-.337*release];
  }
  if(id==='policeman'){
    const guard=motion==='block'||motion==='cuff';
    const free=guard?touch(.087,.308,-.141):[.472-.137*load,
      .739+.113*load-.187*release,.358+.175*load-.247*lift];
    meet(hand,free,guard?meetTool:a);
  }
  if(id==='staff_nurse'){
    const toss=motion==='lob'||motion==='offer'||motion==='lift';
    const take=toss?pulse(t,.033,.245,.426):meetTool;
    const reach=toss?pulse(t,.243,.531,.799):0;
    meet(hand,touch(.166,-.176,.131),take);
    meet(hand,[.18,.847,.783],reach);
    return [-.222-.413*take,.196-.357*take+.891*reach,-.237*take+.151*lift];
  }
  if(id==='estate_technician'){
    const torque=motion==='tighten'||motion==='twist';
    hand[0]+=.104*lift-.067*release;
    hand[1]+=.115*load-.156*lift;
    hand[2]-=.173*lift;
    return [-.222+.314*lift,.196-.369*load+.228*release,torque?-.283*lift:.166*lift];
  }
  if(id==='wildlife_rescuer'){
    const drag=motion==='pull'||motion==='catch'||motion==='sweep';
    const support=touch(.026,drag?.371:.286,-.018);
    meet(hand,support,(drag?.939:.82)*meetTool);
    hand[0]+=.096*load-.037*release;
  }
  if(id==='queue_marshal'){
    const set=motion==='post'||motion==='set';
    const grab=motion==='barrier'||motion==='sweep';
    if(set)meet(hand,touch(.296,.673,.177),meetTool);
    if(grab)meet(hand,touch(0,.576,.009),a);
  }
  if(id==='mrt_controller'){
    const stop=motion==='bar'||motion==='turn'||motion==='shield';
    const flag=motion==='dispatch';
    const across=flag?(p.hit%2?1:-1)*lift:0;
    const handoff=p.flow?.bridge||0;
    hand[0]=.498-.203*load+.094*across-(stop?.122:.046)*lift;
    hand[1]=.536+.187*load+(stop?.426:.169)*lift+.221*handoff;
    hand[2]=.263+.226*load+(stop?.506:.279)*lift+.144*release+.171*handoff;
  }
  return null;
}
