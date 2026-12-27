import { badge, bead, gold, gleam, ink, leather, sides, silver, steel, stroke } from '../../preview-3d/models/figure.js';
import { ease } from '../../preview-3d/models/joints.js';

export function shield(m,s) {
  const v=[[-.032,.254],[.22,.177],[.186,-.074],[0,-.266],[-.186,-.074],[-.22,.177]];
  for (const [size,z,c] of [[1,.102,ink],[.939,.115,gold],[.831,.134,s.cloth]]) {
    const pts=v.map(([x,y])=>[x*size,y*size,z]);
    for (let i=0;i<6;i++) m.tri(pts[i],pts[(i+1)%6],[0,0,z+.051],c);
  }
  for (const d of sides) {
    m.rod(.179*d,.147,.151,.147*d,-.059,.15,.016,s.trim,5);
    bead(m,.121*d,.112,.171,.026,gleam);
  }
  // Flower medallions on the straits watch, star on the hires.
  if (s.id.startsWith('watch_')) {
    const count=/george_town|pekanbaru/.test(s.id)?6:/johor|melaka/.test(s.id)?4:5;
    for(let i=0;i<count;i++){
      const a=i*Math.PI*2/count;
      m.group(.09*Math.sin(a),.012+.09*Math.cos(a),.186,0,()=>m.ellipsoid(0,0,0,.031,.065,.019,gold,7,4),1,0,-a);
    }
    bead(m,0,.012,.204,.036,s.trim);
  } else badge(m,0,.012,.191,.137,gold,7);
}
export function guardWeapon(m,kind) {
  if (kind==='blade'||kind==='sword') {
    m.frustum(0,0,0,.038,.037,.269,leather,7);
    m.box(0,.129,0,.251,.041,.067,gold);
    bead(m,0,-.149,0,.05,gold);
    const bend=kind==='blade'?.177:0;
    for (const d of sides) for (let j=1;j<6;j++) {
      const row=(i,k)=>{
        const u=i/5;
        return [bend*u*u+.072*k*(i===5?0:1),.142+.698*u,k?0:d*.031];
      };
      for (const f of sides) m.quad(row(j-1,f),row(j-1,0),row(j,0),row(j,f),f===d?silver:steel);
    }
  } else {
    const spear=kind==='spear';
    m.frustum(0,.166,0,.038,.035,1.353,leather,8);
    for (const y of [-.507,.508,.692,.817]) m.frustum(0,y,0,.056,.057,.056,gold,7);
    if (spear) {
      m.frustum(0,.777,0,.036,.119,.164,steel,4);
      m.frustum(0,.993,0,.119,.002,.274,silver,4);
      m.rod(0,.817,.103,0,1.127,.009,.012,gleam,4);
    } else {
      m.frustum(0,.756,0,.087,.086,.234,ink,7);
      m.frustum(0,.894,0,.08,.026,.069,steel,5);
      for (const y of [.662,.831]) m.frustum(0,y,0,.094,.092,.032,silver,7);
    }
  }
}

// Model space uses +Z for the opponent. Both hands follow the gate staff
// in its downward arc. The point of the spear drives forward at contact.
export function defend(m,s,arm,{swing:u,step,windup}) {
  const raise=ease(u,0,.31)-ease(u,.31,.54);
  const pull=Math.max(raise,windup&&!u?.57:0);
  const hit=ease(u,.31,.54)-ease(u,.58,1);
  const follow=ease(u,.54,.742)-ease(u,.742,1);
  const spear=s.trade==='spear',blade=s.trade==='blade';
  const x=blade?-.553-.199*pull+.31*hit+.45*follow:-.49+.221*hit+.08*pull;
  const y=.62+.038*step+(spear?.112:blade?.346:.442)*pull+.087*hit-.152*follow;
  const z=.3+(spear?.494:.272)*hit-(spear?.354:.11)*pull+.086*follow;
  const yaw=blade?-.191-1.345*pull+.663*hit+1.023*follow:spear?-.049:-.133-.216*pull+.083*hit;
  const pitch=spear?.204+.769*pull+1.326*hit:blade?.64+.054*pull+.871*hit+.508*follow:
    .249-.836*pull+1.132*hit+1.06*follow;
  arm(-1,[x,y,z]);
  m.group(x,y,z,yaw,()=>guardWeapon(m,s.trade),1,pitch,blade?.36-.94*hit:.124-.124*hit);
  if (spear&&s.id!=='mercenary_spear_guard') {
    const left=[.413-.307*pull+.066*hit,.661+.067*pull,.336+.173*pull-.108*hit];
    arm(1,left);
    m.group(...left,.418*(1-pull)+.359*hit,()=>shield(m,s));
  } else if (blade||spear||s.trade==='sword') arm(1,[.416+.146*hit,.553+.156*pull,.203-.232*hit+.136*pull]);
  else {
    const h=-.234;
    arm(1,[x+Math.sin(yaw)*h*Math.sin(pitch),y+h*Math.cos(pitch),z+Math.cos(yaw)*h*Math.sin(pitch)]);
    m.group(.326,.561,.285,.68,()=>{
      for (let j=0;j<3;j++) {
        const ring=[];
        for (let i=0;i<=9;i++) ring.push([.207*Math.cos(i*.698),.219*Math.sin(i*.698),.04*j]);
        stroke(m,ring,.023,j===1?gold:0xc88847,5);
      }
    });
  }
}
