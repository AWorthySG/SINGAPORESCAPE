import { ease } from './joints.js';
import { bladePoint } from './blades.js';
import { classAttackArt } from '../../data/classAttackArt.js';

// Reconstruct a few milliseconds of the same local grip motion that drives
// the arms. This is deterministic when paused or scrubbed backwards, and
// a dropped frame never draws a streak from a previous foe or pose.
const colours=new Map();
function pigments(id){
  if(!colours.has(id)){
    const art=classAttackArt(id);
    colours.set(id,[parseInt(art.color.slice(1),16),parseInt(art.bright.slice(1),16)]);
  }
  return colours.get(id);
}

function point({hand,yaw,pitch,roll=0,scale=1,shift=0,axial=0},tip,portion){
  const [x,y,z]=tip;
  const h=shift+y*portion,dx=(x*Math.cos(axial)+z*Math.sin(axial))*portion;
  const dz=(z*Math.cos(axial)-x*Math.sin(axial))*portion;
  const a=dx*Math.cos(roll)-h*Math.sin(roll);
  const b=dx*Math.sin(roll)+h*Math.cos(roll);
  const d=b*Math.sin(pitch)+dz*Math.cos(pitch);
  return [
    hand[0]+scale*(a*Math.cos(yaw)+d*Math.sin(yaw)),
    hand[1]+scale*(b*Math.cos(pitch)-dz*Math.sin(pitch)),
    hand[2]+scale*(d*Math.cos(yaw)-a*Math.sin(yaw)),
  ];
}
export function edge(m,p,read,side=-1,pattern=p.kit?.pattern){
  const t=p.t;
  if(!p.trails||p.tuck>.019||p.axe||!(t>.318&&t<.814))return;
  const [base,light]=pigments(p.id);
  const tip=bladePoint(p.id,side,pattern);
  if(p.id==='berserker'&&p.hit%2)tip[2]*=-1;
  // Sample backwards from the moving edge. The time window alone used
  // to turn a fast overhead swing into a second, full-length blade.
  // Cap the distance travelled by the tip as well as the exposure time.
  const finish=p.slot==='B',fade=ease(t,.318,.432)*(1-ease(t,.608,.76));
  if(fade<.01)return;
  const exposure=finish?.117:p.skill?.095:.078;
  const length=Math.hypot(...tip);
  const limit=Math.min(length*.821,finish?.833:p.skill?.674:.533);
  const width=(finish?.103:p.skill?.081:.057)*fade/Math.max(length,.971);
  const segments=finish?7:p.skill?6:4;
  const q={...p};
  let prev,distance=0;
  for(let j=0;j<=segments;j++){
    const f=j/segments;
    q.t=t-f*Math.min(exposure,t-.31);
    q.ready=ease(q.t,0,.28)-ease(q.t,.28,.53);
    q.release=ease(q.t,.28,.53)-ease(q.t,.58,1);
    q.active=q.ready+q.release;
    const pose=read(q,side);
    const at=point(pose,tip,1);
    if(prev)distance+=Math.hypot(at[0]-prev[0][0],at[1]-prev[0][1],at[2]-prev[0][2]);
    const tail=Math.min(1,Math.max(f,distance/limit));
    const w=(.45+.55*ease(tail,0,.19))*(1-ease(tail,.219,1))*width;
    const row=[at,point(pose,tip,1-w*.358),point(pose,tip,1-w)];
    if(prev){
      m.quad(row[0],row[1],prev[1],prev[0],light);
      m.quad(row[1],row[2],prev[2],prev[1],base);
    }
    if(tail===1)break;
    prev=row;
  }
}
