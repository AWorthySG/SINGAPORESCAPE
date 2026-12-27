import { bead,pearl,sides,tau } from '../models/figure.js';
import { release } from '../models/contact.js';
const blue=0x259bdb,mint=0x5ee4fb,foam=0xdefefb;

// Lines stay tethered, but a spray already in flight keeps its trajectory
// when its wielder swings the nozzle back to rest. Bend the first section
// towards the animated nozzle and continue towards the real contact point.
export function tether(m,shot,actor,point,tip,loft){
  const {classId:id,hitIndex,t,from,skillId}=shot;
  const fish=id==='fisher',jet=id==='firefighter',light=id==='event_photographer'||id==='social_influencer';
  if(!jet&&!fish&&!light&&shot.kind!=='laser_dot')return;
  const port=!shot.direct&&release(actor,id,hitIndex);
  const anchor=port&&(actor.x==null||Math.hypot(actor.x-from.x,actor.z-from.z)<1.6);
  const [x,y,z]=point;
  const yaw=from.yaw??actor?.yaw??0,scale=from.scale??1;
  const source=anchor?[from.x+scale*(port[0]*Math.cos(yaw)+port[2]*Math.sin(yaw)),
    (from.y||0)+port[1]*scale,from.z+scale*(port[2]*Math.cos(yaw)-port[0]*Math.sin(yaw))]:point;
  const terminal=jet&&t>.729?(t-.729)/.271:0;
  const height=tip[1]-y,dx=tip[0]-x,dz=tip[2]-z;
  const path=q=>{
    const u=terminal+(1-terminal)*q,l=(1-u)**2;
    const curve=loft*t*t*u*(1-u);
    return [x+dx*u+l*(source[0]-x),y+height*u+curve+l*(source[1]-y),z+dz*u+l*(source[2]-z)];
  };
  if(!jet){
    if(!fish){
      m.rod(...source,...tip,light?.009:.014,light?pearl:0xff443b,6);
      if(light&&t<.4)bead(m,...source,.118*(1-t/.4),0xffec95);
      return;
    }
    let prev=source;
    for(let i=1;i<=8;i++){
      const b=path(i/8);
      b[1]-=.152*Math.sin(i*Math.PI/8)*t;
      m.rod(...prev,...b,.009,0xfff2cf,4);
      prev=b;
    }
    return;
  }
  const flood=skillId==='deluge',sweep=skillId==='sweep_the_line';
  const size=(flood?.09:sweep?.061:.041)*(1-terminal*.58);
  const pathRows=[];
  for(let i=0;i<=10;i++){
    const u=i/10;
    const b=path(u);
    const w=size*(.69+.439*u+.143*Math.sin(i-t*21));
    pathRows.push([...b,w,i%3===2?0xa5eefd:mint]);
  }
  m.sweep(pathRows,7);
  const yawJet=Math.atan2(dx,dz);
  const span=flood?.29:sweep?.22:.076;
  for(const side of sides){
    const row=[];
    for(let j=0;j<=9;j++){
      const u=j/9,k=side*Math.sin(u*tau+t*7);
      const a=path(u),v=side*span*u*u*t+k*size*u*.91;
      row.push([a[0]+v*Math.cos(yawJet),a[1]+size*Math.cos(u*tau+t*7)*side,
        a[2]-v*Math.sin(yawJet),size*(.239+.196*u),side<0?foam:blue]);
    }
    m.sweep(row,5);
  }
  for(let i=0;i<(flood?15:7);i++){
    const u=(t*1.46+i*.382)%1,a=path(u);
    const r=.025+Math.cos(i*3.132)*.012,w=(.045+span*u)*u;
    m.ellipsoid(a[0]+Math.sin(i*2.4)*w,a[1]+Math.cos(i*2.4)*w,
      a[2]+Math.sin(i*2.1)*w,r,r*1.23,r,i%2?foam:blue,5,3);
  }
}
