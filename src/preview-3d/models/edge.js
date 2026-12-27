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

function point({hand,yaw,pitch,roll=0,scale=1,shift=0},tip,portion){
  const [x,y,z]=tip;
  const h=shift+y*portion,dx=x*portion,dz=z*portion;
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
  const fade=ease(t,.318,.445)*(1-ease(t,.598,.814));
  const start=Math.max(.306,t-(p.slot==='B'?.192:p.skill?.149:.109));
  const width=(p.slot==='B'?.239:p.skill?.176:.119)*fade;
  const segments=p.skill?8:5;
  const q={...p};
  let prev;
  for(let j=0;j<=segments;j++){
    const f=j/segments;
    q.t=t*f+start*(1-f);
    q.ready=ease(q.t,0,.28)-ease(q.t,.28,.53);
    q.release=ease(q.t,.28,.53)-ease(q.t,.58,1);
    q.active=q.ready+q.release;
    const pose=read(q,side);
    const w=(.06+.94*Math.sin(f*1.973))*width;
    const row=[point(pose,tip,1.008),point(pose,tip,1.008-w*.348),point(pose,tip,1.008-w)];
    if(prev){
      m.quad(prev[0],prev[1],row[1],row[0],light);
      m.quad(prev[1],prev[2],row[2],row[1],base);
    }
    prev=row;
  }
}
