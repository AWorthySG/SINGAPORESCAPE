// Keep the top-down board on the same eleven centres as the accessible
// buttons. Only the height of a standing piece changes its projected row.
import { PRACTICE_SIZE as N, PRACTICE_BOSS as boss, practiceHit } from '../game/bosspractice.js';
import { hero } from '../preview-3d/actors.js';
import { gearFor } from './kit.js';
import { creature, speciesFor } from './wildlife.js';

const navy=0x1d3249,cream=0xffebb9,green=0x54ecab,red=0xbe354a;
const sn=.807,cs=Math.sqrt(1-sn*sn);
const centre=(N-1)*.5;
const at=n=>n-centre;
function diamond(m,x,h,z,size,c) {
  m.quad([x-size,h,z],[x,h,z+size/sn],[x+size,h,z],[x,h,z-size/sn],c);
}
function flag(m,x,z,near,phase,hit) {
  const shade=near?0x852139:0xb45725,cream=0xffefbe;
  const hot=hit||near;
  const y=.028;
  m.box(x,.017,z,.916,.03,.916/sn,hit?0xffc56f:hot?0xf16d5f:0xeaaa54);
  // A filled diamond with an exclamation reads even without colour.
  diamond(m,x,y+.008,z,.311,shade);
  if(near||hit) {
    m.box(x,.043,z-.053/sn,.088,.021,.204/sn,cream);
    m.box(x,.043,z+.117/sn,.093,.017,.079/sn,cream);
  } else diamond(m,x,.044,z,.165,cream);
  if(hit) {
    const tip=Math.sin(Math.PI*phase);
    for(const d of [-1,1]) for(const k of [-1,1]) {
      m.frustum(x+d*.316,.09+.286*tip,z+k*.34,.083+.078*tip,.018,.077+.526*tip,
        d===k?0xff7845:cream,5);
    }
  }
}
export function rehearsal(game,m,s,time,width,height) {
  const n={npcId:s.id,def:s.def,hp:100,maxHp:100,windup:s.left>0&&s.left<.72};
  const model=speciesFor(n);
  if(!model)return null;
  const calm=s.calm,phase=s.phase;
  const u=s.position,b=s.burst;
  // Danger, follow-up and landed attacks only use the actual sampled
  // squares. Following hazards retarget on the original drill's clock.
  m.box(0,-.124,0,N,.178,N/sn,navy);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++) {
    const x=at(i),z=at(j)/sn;
    const spot={x:i,y:j};
    const hit=b.length&&phase<1&&practiceHit(b,spot);
    const danger=hit||practiceHit(s.squares,spot);
    const hard=danger&&(hit||practiceHit(s.next,spot));
    const main=(i+j)%2===0?0x64aba3:0x76bcb0;
    m.box(x,-.036,z,.944,.076,.944/sn,danger?hard?red:0xdb7d3b:main);
    if(danger)flag(m,x,z,hard,phase,hit);
    else diamond(m,x,.013,z,.045,0x91cbc3);
    if(i===u.x&&j===u.y) {
      for(const k of [-1,1]) {
        m.box(x+k*.441,.066,z,.083,.06,.938/sn,navy);
        m.box(x,.066,z+k*.443/sn,.967,.06,.091/sn,navy);
        m.box(x+k*.441,.099,z,.058,.019,.895/sn,danger?cream:green);
        m.box(x,.099,z+k*.443/sn,.922,.019,.066/sn,danger?cream:green);
      }
    }
  }
  const weight=calm?1:Math.min(1,s.stride);
  const x0=at(s.last.x+(u.x-s.last.x)*weight),z0=at(s.last.y+(u.y-s.last.y)*weight)/sn;
  const other=boss.x===u.x&&boss.y===u.y;
  const ax=at(boss.x),az=at(boss.y)/sn;
  if(!other)m.ellipsoid(ax,.085,az,.598,.069,.435,0x253e55,14,4);
  m.ellipsoid(x0,.091,z0,.341,.058,.232,0x194453,14,4);
  s.floor=m.count;
  if(!other) {
    const scale=Math.min(1.33,1.613/Math.max(model.w,model.h*.891));
    const face=Math.atan2(x0-ax,z0-az);
    const swing=calm?0:phase<1?.51+.49*phase:n.windup?.339*(1-s.left/.72):0;
    m.group(ax,.082,az,face,()=>creature(m,model,n,time,0,swing,0),scale);
  }
  const cls=game.jobClass||'novice';
  const ride=cls==='grab_driver'||cls==='bus_captain'||cls==='delivery_rider';
  const moving=!calm&&s.stride<1;
  const pose={classId:cls,kit:gearFor(game,cls),time,walk:moving?1:0,
    hurt:s.caught&&phase<1?1-phase:0,dodge:0};
  const yaw=moving?Math.atan2(u.x-s.last.x,u.y-s.last.y):Math.atan2(ax-x0,az-z0);
  m.group(x0,.088+(moving?.187*Math.sin(weight*Math.PI):0),z0,yaw,()=>hero(m,pose),ride?.556:.791);
  return {width,height,parallelView:true,focal:width/N,eye:[0,sn*18,cs*18],
    right:[1,0,0],up:[0,cs,-sn],forward:[0,-sn,-cs]};
}
