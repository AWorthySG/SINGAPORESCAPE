import {sampan} from './boat.js';
import {signals} from './signals.js';
import {harbour,waterMotion} from './harbour.js';
import {gearFor} from '../kit.js';
import {ease} from '../../preview-3d/models/joints.js';
import {pearl,sides} from '../../preview-3d/models/figure.js';

function wake(m,t,moving){
  for(const d of sides)for(let i=0;i<6;i++){
    const f=(t*.96+i/6)%1;
    const x=d*(.29+.499*f),z=-.978+2.15*f;
    m.ellipsoid(x,.039,z,.059,.025,.091+.178*moving,i%2?pearl:0x8bedfa,6,3);
  }
}
export function pilot(game,m,s,t,yaw,tilt,width,height) {
  const {passage:p}=s;
  const leg=p.legs[p.values.length];
  const place=s.destination||s.from||'changi';
  const dark=p.id==='harbour_by_night'||!!s.night;
  const storm=p.id==='monsoon_crossing';
  const calm=s.calm,time=calm?0:t;
  harbour(m,place,dark,storm);
  waterMotion(m,time,dark,storm,game.lowFx);
  s.floor=m.count;
  if(leg)signals(m,leg,time,dark);
  const turn=s.last==null?0:s.last?1:-1;
  const moved=(calm?0:ease(time,0,.291)-ease(time,.291,.893));
  const tiltBoat=(storm?.097:.045)*Math.sin(time*3.784);
  const drift=leg&&(leg.kind==='current'||leg.kind==='wind')?(leg.side?.189:-.189):0;
  const x=moved*turn*(s.recover?.613:1.176)+drift;
  const z=leg?1.259-(s.recover?.211:.69)*moved:-.331;
  const y=.093+.032*Math.sin(time*3.44);
  if(!s.pilot)s.pilot=game.jobClass||'merchant';
  if(!s.kit&&game.equipment)s.kit=gearFor(game,s.pilot);
  m.ellipsoid(x,.014,z,.644,.009,1.188,dark?0x143358:storm?0x225567:0x167381,16,4);
  m.group(x,y,z,-turn*moved*.539,()=>{
    sampan(m,s,time,-turn*moved);
    wake(m,time,moved);
  },.879,.036*Math.cos(3.078*time),tiltBoat-turn*.144*moved);
  s.actorsEnd=m.count;
  const c=Math.cos(yaw),a=Math.sin(yaw),v=Math.cos(tilt),u=Math.sin(tilt);
  const right=[c,0,a],up=[u*a,v,-u*c],forward=[a*v,-u,-c*v];
  const vertical=Math.abs(c)*5.9+Math.abs(a)*6.74,across=Math.abs(c)*6.75+Math.abs(a)*5.97;
  const focal=Math.min(width/(across+.201),height/(vertical*Math.abs(u)+1.912*Math.abs(v)+.313));
  const centre=.526;
  return {parallelView:true,width,height,focal,right,up,forward,eye:[-forward[0]*9,centre-forward[1]*9,-forward[2]*9]};
}
