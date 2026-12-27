import {finish,surface} from '../../preview-3d/surfaces.js';
import {claw as talon} from '../creatures/detail.js';
import { eye, gold, dark, shade, sides, pearl, cheek } from '../creatures/shapes.js';
import { bead, badge, loop, gleam } from '../../preview-3d/models/figure.js';
import { joint, broken } from './joints.js';
export { eye, gold, dark, shade, sides, pearl, cheek, bead, badge, loop, gleam, joint, broken };
export { anchor, anatomyAnchors } from './joints.js';
export { rosette, leaf, blossom } from '../field/details.js';
export const red=0xd33135,brass=0xae5d24,slate=0x42415b,azure=0x509ff7,ice=0x87ecff,
  cream=0xfff9de,wood=0x904629,pink=0xf982b1,moss=0x57882b,teal=0x1daa98,amethyst=0x8f59cf;

// The same cues are available on both a calm and a fully animated rig.
// A broken component remains missing after the recoil settles.
export function rig(draw,w,h,c,k,accent=gold) {
  return {w,h,draw(m,p) {
    const arm=broken(p,0),maim=broken(p,1),spent=broken(p,2),rage=p.phase>1;
    const age=p.parts?.sinceBreak;
    const recoil=age>=0&&age<315?Math.sin(age*.009973):0;
    const u=p.swing||0;
    const prep=p.windup?.896:Math.sin(Math.min(1,u/.435)*Math.PI);
    const beat=Math.sin(p.t*(rage?5.9:3.5)),tint=p.hurt>.32?1.256:1;
    const drive=(maim?.49:1)*p.hit;
    const q={...p,arm,maim,spent,rage,prep,beat,drive,c:shade(c,tint),k:shade(k,tint),accent,
      light:rage&&!spent?gleam:accent};
    if(p.art==='lair_tuas_crane_colossus'){q.c=0x20a49d;q.k=cream;}
    if(p.art==='lair_kranji_buffalo_king'){q.c=0x5f4964;q.k=0xf5c63d;}
    if(p.art==='lair_jago_rooster_king'){q.c=0xffeeb3;q.k=0x177768;}
    if(p.art==='lair_mangrove_hydra'){q.c=0xb7d543;q.k=0xd65d22;}
    if(p.art==='lair_todak_king'){q.c=0x364576;q.k=cream;q.accent=red;}
    const listStart=m.count;
    // Pivot over the planted feet. Long-bodied beasts sway further than
    // heavy, squat ones. The pose also carries all breakable-part anchors.
    const sway=p.t&&!m.coarse?Math.sin(p.t*(rage?3.17:1.91))*(1-.68*u)*h/(w+h):0;
    const brace=(p.windup?1:prep)*.041;
    const pitch=-.164*recoil-.019*sway-brace+.027*drive;
    const roll=(arm?.034:0)+(maim?-.08:0)+.083*recoil+.021*sway;
    m.group(0,.032*recoil,-.09*recoil,.054*sway,()=>draw(m,q),1,pitch,roll);
    if(p.phase>=2&&!spent) {
      // Warm the active armour edges when the real phase threshold is crossed.
      // Never rescale the hit box, change range or fake a second attack.
      const glow=(.037+.013*Math.min(4,p.phase))*(.75+.24*beat);
      for(let i=listStart*9+6;i<m.count*9;i+=9) {
        m.data[i]+=(1-m.data[i])*glow;
        m.data[i+1]*=1-glow*.72;
        m.data[i+2]*=1-glow*.81;
      }
    }
  }};
}
export function gem(m,x,y,z,r,c) {
  m.group(x,y,z,0,()=>{
    surface(m,finish.metal,()=>m.lathe([[-r*.21,0,0,brass],[-r*.20,.75*r,.75*r,gold],
      [0,.921*r,.921*r,gleam],[r*.144,.895*r,.895*r,gold],[r*.24,.69*r,.69*r,brass]],12,true));
    surface(m,finish.crystal,()=>{
      m.frustum(0,r*.318,0,r*.736,r*.419,r*.407,c,8);
      m.frustum(0,r*.535,0,r*.433,0,r*.062,shade(c,1.314),8);
      if(!m.coarse)m.ellipsoid(-r*.211,r*.557,-r*.131,.165*r,r*.056,r*.113,cream,6,4);
    });
  },1,1.571);
}
export function crown(m,x,y,z,r,c=gold,jewel=red,n=5) {
  m.group(x,y,z,0,()=>{
    m.frustum(0,0,0,.174,.197,.071,c,12);
    m.frustum(0,-.037,0,.172,.181,.023,brass,12);
    for(let j=0;j<n;j++) {
      const a=6.283*j/n;
      m.group(0,0,0,a,()=>{
        m.frustum(0,.072,.16,.104,.019,.148,c,5);
        bead(m,0,.153,.16,.027,gleam);
      },1,.162);
    }
    gem(m,0,.044,.187,.067,jewel);
  },r/.191);
}
export function eyes(m,x,y,z,r=.046,angry=true,lit=null) {
  for (const d of sides) {
    if (lit) {
      m.ellipsoid(d*x,y,z,r*1.171,r*.827,r*.423,lit,7,4);
      bead(m,d*x-r*.114,y+r*.071,z+r*.298,r*.369,cream);
      if (angry) m.rod((x-r)*d,y+r*.338,z+r*.501,(x+r)*d,y+r*1.135,z+r*.113,r*.241,dark,5);
    } else eye(m,x*d,y,z,r,angry);
    if(!angry) cheek(m,x*1.39*d,y-r,z-r*.632,r*.721);
  }
}
export function spike(m,x,y,z,r,h,c,pitch=0,roll=0) {
  m.group(x,y,z,0,()=>{
    m.frustum(0,h*.334,0,r,r*.46,h*.669,c,6);
    m.frustum(0,h*.831,0,r*.46,0,h*.34,shade(c,1.26),6);
  },1,pitch,roll);
}
export function arc(m,x,y,z,r,c,segments=11) { loop(m,x,y,z,r,r,r*.114,c,segments); }
export function toe(m,x,y,z,r,c,claw=pearl) {
  m.ellipsoid(x,y,z,r,r*.717,r*1.253,c,8,5);
  for(let j=-1;j<=1;j++){
    const u=x+j*r*.527,v=z+r*(.827-.116*j*j);
    m.ellipsoid(u,y-r*.135,v,r*.412,r*.509,r*.597,c,8,5);
    talon(m,u,y-r*.23,v+.30*r,r*.19,r*.55,claw,r*j*.069);
  }
}
export function bell(m,x,y,z,r,c=gold) {
  m.group(x,y,z,0,()=>{
    m.frustum(0,.016,0,.142,.129,.041,brass,10);
    m.frustum(0,.089,0,.12,.084,.141,c,10);
    m.ellipsoid(0,.159,0,.089,.081,.089,c,8,5);
    bead(m,0,-.011,0,.046,dark);
    m.rod(-.047,.042,.112,.047,.042,.112,.009,brass,5);
  },r/.142);
}
export function flame(m,x,y,z,h,c,t) {
  const a=Math.sin(t*7)*h*.17;
  m.sweep([[x,y,z,.186*h,c],[x-a,y+.281*h,z-.031,h*.232,c],
    [x+a*.51,y+.606*h,z-.041,h*.144,shade(c,1.25)],[x-a*.52,y+h,z+.041,.003,gleam]],7);
  m.ellipsoid(x,y+h*.265,z+h*.158,h*.11,h*.223,h*.101,gleam,7,4);
}
