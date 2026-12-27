import { surface,finish as F } from '../../../preview-3d/surfaces.js';
import { mix } from '../../../preview-3d/carpentry.js';
import { stone,glint } from './matrix.js';

const interp=(a,b,t,offset=.003)=>[
  a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+offset,a[2]+(b[2]-a[2])*t
];
export function sheen(id){
  return /gold|iron|pyrite|tin_|silver|copper|mithril|runite|orichalcum/.test(id)?F.bronze:
    /crystal|jade|gem_|quartz_|moonstone|obsidian|empyrean|garnet|eternal/.test(id)?F.crystal:F.mineral;
}

// Follow the actual corners of a ledge. Break the outcrop into exposed
// lenses of ore, small cavities and a jagged streak binding them together.
export function veinEdge(m,a,b,c,d,t,k,lod) {
  const {id,turn,pigment:p}=t,patina=id==='copper_rock';
  const v=Math.sin(k*7.719+turn*18.27);
  const mid=interp(a,b,.521+.109*v,.012);
  const e=interp(a,d,.171+.119*v),f=interp(b,c,.331-.225*v);
  surface(m,sheen(id),()=>{
    m.tri(a,mid,e,p[3]);m.tri(mid,b,f,patina&&v<0?0x43b596:p[4]);
    m.tri(mid,f,e,v<0?p[1]:p[2]);
    if(lod)return;
    const root=interp(e,f,.189,.004),tip=interp(d,c,.421+.357*v,.004);
    m.tri(root,interp(e,f,.441,.004),tip,p[1]);
    if(v>-.333){
      m.tri(interp(e,f,.367,.005),interp(e,f,.401,.006),interp(root,tip,.917,.007),p[4]);
      const a=interp(d,c,.713,.009);
      m.tri(interp(d,c,.534,.007),a,interp(a,f,.509,.009),p[3]);
    }
    if(patina&&k%3===1)m.tri(d,e,interp(d,c,.276,.007),0x35947a);
  });
}

// Uneven hexagonal points. The light near the cap appears on a different
// facet at each angle, with a dark refraction at the buried end.
export function jewel(m,p,w,h,seed,lod){
  const n=6;
  const r=(i,t,k)=>{
    const a=i*Math.PI/3+seed;
    return [w*Math.sin(a)*k+.067*w*t,h*t,w*Math.cos(a)*k*.906];
  };
  const tip=[w*.277,h*1.139,w*.081];
  surface(m,F.crystal,()=>{
    for(let i=0;i<n;i++){
      const k=i+1,a=r(i,-.037,.797),b=r(k,-.037,.797);
      const c=r(k,.731+.076*Math.sin(2*k+seed),1),d=r(i,.731+.076*Math.sin(2*i+seed),1);
      const e=interp(a,c,.561,.002);
      m.tri(a,b,e,p[0]);m.tri(b,c,e,p[i%2?1:2]);m.tri(c,d,e,p[i%2?2:3]);m.tri(a,e,d,p[2]);
      m.tri(d,c,tip,p[i%3===0?4:i%2?2:3]);
      if(!lod){
        const edge=interp(d,c,.084,.003);
        m.tri(edge,d,interp(a,d,.119,.003),p[4]);
        m.tri(d,edge,tip,mix(p[4],0xfffdf3,.44));
      }
    }
  });
}

export function orePiece(m,t,p,w,h,seed,lod){
  const gold=t.id==='gold_rock',metal=sheen(t.id);
  const length=w*(gold?1.374:1.118);
  stone(m,length,h,w*.794,p,seed,.11,!lod,metal);
  if(lod)return;
  for(let j=0;j<(gold?6:3);j++){
    const a=j*2.397+seed,r=w*(.221+.081*Math.sin(a*1.78));
    const z=w*.674*Math.cos(a),x=length*.816*Math.sin(a),y=h*(.296+.148*Math.cos(j*3.17+seed));
    m.group(x,y,z,a,()=>stone(m,r*1.28,r*1.693,r,p,seed+j,.1,false,metal));
  }
  if(metal===F.bronze)glint(m,w*.041,h*.987,w*.371,w*.213);
}
