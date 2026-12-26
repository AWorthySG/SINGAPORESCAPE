import { steel } from './steel.js';
import { sky } from './sky.js';
import { city } from './city.js';
import { town } from './town.js';
import { classMark } from './insignia.js';
import { sides,tau,gold,gleam,pearl,bead,arc,badge } from './shapes.js';

// One path per save slot. The field, the skills window and Kampong Glam all
// use these same moving sculptures; none of them advances the fight clock.
export const disciplines={...steel,...sky,...city,...town};
const unit=x=>Math.min(1,Math.max(0,x));
const out=x=>1-(1-unit(x))**3;

function travel(m,distance,dy,u,c,enhanced) {
  const point=(d,t)=>[.42*d*Math.sin(t*tau),.476+dy*t+.396*Math.sin(t*Math.PI),distance*t];
  const tail=Math.max(0,u-.291);
  for(const d of sides) {
    const p=point(d,u);
    m.sweep([[...point(d,tail),.009,c],[...point(d,(tail+u)*.5),.032,c],[...p,.049,enhanced?gold:pearl]],6);
    bead(m,...p,.082,c);
    if(enhanced)badge(m,...p,.158,gleam,5);
  }
}

// 'e' may be the real effect or a timed demo. The fighter moves between
// casts. Self-casts track their feet, ranged finishers land at contact.
export function awaken(m,e,source,hit,age,c,view,calm=false,light=false) {
  const draw=disciplines[e.cls]?.[e.path];
  if(!draw||age<0||age>=1)return;
  const local=e.path===2||!hit||hit===source||
    (e.x!=null&&e.ex===e.x&&e.y===e.ey)||Math.hypot(hit.x-source.x,hit.z-source.z)<.109;
  const dst=local?source:hit;
  const dx=dst.x-source.x,dz=dst.z-source.z,d=local?0:Math.hypot(dx,dz);
  const sy=source.y??0,dy=(dst.y??0)-sy;
  const yaw=local?(source.yaw||0):Math.atan2(dx,dz);
  const phase=calm?.62:age,start=local?.18:.37;
  const turn=view.angle||0,tilt=view.pitch??view.tilt??.401;
  const size=e.ultimate?1.168:1;
  if(!calm&&phase<start+.063) {
    const u=unit(phase/start);
    m.group(source.x,sy+.097,source.z,yaw,()=>{
      if(d>.331&&u<1)travel(m,d,dy,u,c,e.ultimate);
      const r=(source.vehicle?1.296:.736)*(.516+.723*out(u));
      for(let j=0;j<3;j++)arc(m,.018,r,2.094*j+.387*u,1.928,u>.771?pearl:c,.04);
    });
  }
  // Keep the relief artwork camera-facing, next to the caster's head.
  const sign=dx*Math.cos(turn)-dz*Math.sin(turn)>0?-1:1;
  const slide=sign*(source.vehicle?1.246:.913);
  const mark=unit(Math.min(phase*7,(1-phase)*4));
  if(mark>.012) {
    m.group(source.x+Math.cos(turn)*slide,sy+1.576+.297*out(phase*2),source.z-Math.sin(turn)*slide,turn,()=>{
      classMark(m,e.cls,phase,c,light);
    },.0176*size*mark,-tilt*.906);
  }
  if(phase<=start)return;
  const t=(phase-start)/(1-start),k=out(t*1.65),f=Math.sin(t*Math.PI);
  const scale=size*(.502+.498*out(t*5))*unit((1-t)*5);
  if(scale<.016)return;
  const span=local&&source.vehicle?1.179:1;
  m.group(dst.x,sy+dy+.051,dst.z,yaw,()=>{
    draw({m,c,t,k,f});
    if(e.ultimate) {
      arc(m,.051,1.431,t*3.742,tau,gold,.038);
      if(!light)for(let j=0;j<6;j++)m.group(0,.056,0,t*2.769+j*tau/6,()=>{
        badge(m,0,.316*f,1.433,.127,gleam,4);
      });
    }
  },scale*span);
}
