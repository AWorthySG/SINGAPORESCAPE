import { arm,ease } from './joints.js';
import { ink,brass,gold,pearl } from './figure.js';

// The axe and pick work on the same 72% contact in the life-skill clips.
// Keep the far palm on the wooden haft when the leading arm winds up.
// It slides towards the grip as momentum takes the head into the cut.
export function swingTool(m,p,model){
  const t=p.phase??p.t,axe=p.work==='woodcut';
  const high=axe?.56:.55;
  const load=ease(t,0,high)-ease(t,high,.72);
  const strike=ease(t,high,.72)-ease(t,.748,1);
  const recoil=ease(t,.72,.779)-ease(t,.779,.88);
  const d=Math.min(1.788,Math.max(.964,p.reach||1.37));
  const short=Math.max(0,1.328-d),far=Math.max(0,d-1.327);
  const rear=[-.266-.281*load+(.136+.084*far)*strike,
    .575+.371*load+(.091+.191*(p.bank||0))*strike+.034*recoil,
    .427-.255*load+(.096+.363*far-.354*short)*strike];
  const yaw=-.249-.036*load+.382*strike;
  const down=.667-(axe?1.008:1.212)*load+(axe?.759:.548)*strike-.172*recoil;
  const slant=.287+.103*load-.246*strike;
  const run=(axe?.269:.221)+.056*load-.074*strike;
  // Rz, Rx and Ry in the same order as Mesh.group.
  const x=-Math.sin(slant)*run,y=Math.cos(slant)*run,z=Math.sin(down)*y;
  const front=[rear[0]+Math.cos(yaw)*x+Math.sin(yaw)*z,rear[1]+Math.cos(down)*y,
    rear[2]+Math.cos(yaw)*z-Math.sin(yaw)*x];
  arm(m,1,rear,p.trim);
  arm(m,-1,front,p.trim);
  m.group(...rear,yaw,()=>{
    model();
    for(const [y,c,r] of [[-.109,brass,.048],[-.074,gold,.043],[.121,ink,.043],[.364,brass,.044],[.388,pearl,.041]]){
      m.frustum(0,y,0,r,r,.026,c,7);
    }
  },1,down,slant);
}
