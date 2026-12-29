import {sheet,piping} from '../../preview-3d/modelling.js';
import {shade} from '../creatures/shapes.js';
import {features} from './features.js';

// Nose, cheek, temple and chin belong to one surface. The expression
// meshes use the same depth function as the skin. Turning a talking
// character sideways should reveal neither a gap nor a stuck-on nose.
export function tint(a,b,v){
  const q=k=>Math.round(((a>>k)&255)*(1-v)+((b>>k)&255)*v);
  return q(16)<<16|q(8)<<8|q(0);
}
const clamp=a=>a<0?0:a>1?1:a;
const bell=(x,y)=>Math.exp(-(x*x+y*y));
const profiles=new Map();

function section(rings,y){
  let i=0;
  while(i+2<rings.length&&rings[i+1][0]<y)i++;
  const p=rings[i],q=rings[i+1],pre=rings[Math.max(i-1,0)],post=rings[Math.min(rings.length-1,i+2)];
  const h=q[0]-p[0],t=clamp((y-p[0])/h);
  function cubic(k){
    const a=h*(q[k]-pre[k])/(q[0]-pre[0]);
    const b=h*(post[k]-p[k])/(post[0]-p[0]);
    const span=q[k]-p[k];
    return p[k]+t*(a+t*(3*span-2*a-b+t*(a+b-2*span)));
  }
  return [cubic(1),cubic(2),cubic(3)];
}

export function profile(spec){
  if(profiles.has(spec.id))return profiles.get(spec.id);
  const skin=spec.skin,f=features(spec.id),{width:w,jaw,lift,grey,shape,detail}=f;
  const broad=shape==='broad',angular=shape==='square'||broad;
  const soft=shape==='soft'||shape==='round',narrow=shape==='lean'||shape==='heart';
  const chin=shape==='heart'?.864:angular?1.073:1;
  const lower=angular?1.026:soft?1.041:.994;
  const rings=[
    [.748+lift,0,0,.123],
    [.765+lift,.099*jaw*chin,.099,.148],
    [.788+lift,.165*jaw*chin,.166,.119],
    [.828+lift,.238*jaw*lower,.233,.083],
    [.901+lift,.314*jaw*lower,.289,.058],
    [.955+lift,.36*w+.094*(jaw-1),.314,.048],
    [1.009,.394*w,.326,.04],
    [1.062,.407*w,.33,.034],
    [1.12,.412*w,.328,.029],
    [1.185,.408*w,.327,.027],
    [1.236,.399*w,.324,.021],
    [1.309,.376,.302,.016],
    [1.393,.312,.268,.003],
    [1.463,.209,.18,-.004],[1.499,.127,.097,-.007],[1.511,0,0,-.007],
  ];
  const spacing=f.spacing*w;
  const eyeY=1.105-lift*.18-(grey?.005:0);
  const noseY=1.027+lift*.45+(f.gaze==='bright'?.006:0);
  const noseW=broad?.064:grey?.057:narrow?.044:.051;
  const tip=grey||angular?.054:narrow?.043:.047;
  const mouthY=.945+lift*.734-(['beard','goatee','pencil','grey','walrus','salt','silverlip'].includes(detail)?.013:0);
  const mapped=(x,y)=>{
    const a=Math.abs(x),dx=a-spacing,dy=y-eyeY;
    // Cheekbones beside a shallow orbit. The brow projects over the
    // upper lid. A low fold between the lower lip and chin rounds the jaw.
    const cheek=bell((a-.215*w)/.124,(y-1.022)/.101);
    const hollow=bell(dx/.104,dy/.061);
    const brow=bell(dx/.127,(dy-.085)/.043);
    const muzzle=bell(x/.154,(y-mouthY)/.047);
    const chin=bell(x/.116,(y-.831-lift)/.04);
    const pit=bell((a-.103)/.031,(y-mouthY-.009)/.039);
    const under=bell(x/.083,(y-mouthY+.062)/.026);
    let z=(soft?.018:.014)*cheek-.012*hollow+.009*brow+.013*muzzle+.013*chin-.005*pit-.004*under;
    if(a<.173&&y>.89&&y<1.289){
      // A low bridge feeds into the tip and wider wings. The plane
      // under the nose rolls in gently instead of ending in a cone.
      const n=(y-noseY),u=a/noseW;
      const bridge=bell(u*.991,(n-.061)/.091);
      const bulb=bell(u*1.501,(n-.006)/.03);
      const wing=bell((u-.75)*2.01,(n+.003)/.018);
      const nose=bridge*.021+bulb*tip+wing*.022;
      z+=nose-.004*bell(u*.699,(n+.022)/.011)
        +.003*bell((a-.017)/.011,(n+.043)/.021);
    }
    return z;
  };
  const at=(x,y)=>{
    const [r,rz,z]=section(rings,y);
    const u=x/Math.max(.01,r);
    return z+rz*Math.sqrt(Math.max(0,1-u*u))+mapped(x,y);
  };
  const form={...f,rings,at,skin,mapped,noseY,noseW,eyeY,mouthY};
  profiles.set(spec.id,form);
  return form;
}

function complexion(p,x,y,front){
  const {skin,spacing,width,eyeY,grey,noseY,noseW,mouthY}=p;
  const ax=Math.abs(x),dx=ax-spacing*width;
  const cheek=bell((ax-.229*width)/.093,(y-1.009)/.052);
  const blush=bell((ax-.248*width)/.146,(y-1.014)/.096);
  const orb=bell(dx/.091,(y-eyeY-.019)/.067);
  const nostril=bell((ax-noseW*.63)/.036,(y-noseY+.016)/.013);
  const nose=bell(x/.046,(y-noseY)/.035);
  const lip=bell(x/.061,(y-mouthY+.062)/.023);
  const eyelid=bell(dx/.11,(y-eyeY+.027)/.023);
  const hairline=clamp((y-1.201)*6.19);
  const side=clamp((ax-.297)*8);
  const shadow=.16*hairline+.081*side+.19*clamp((.878-y)*9);
  const warmth=front*((grey?.102:.224)*cheek+.133*blush+.109*nose);
  const depth=front*(.139*orb+.041*eyelid+.219*nostril+.118*lip);
  const stubble=p.detail==='shadow'?.277*front*bell((y-.836-1.3*ax*ax)/.041,ax/.311):0;
  const tone=tint(tint(skin,0xf65452,warmth),0x492735,stubble);
  return shade(tint(tone,0x651f30,depth),1-shadow+front*.034*nose-.046*(1-front));
}

function faceGrid(p,lod){
  const l=p.lift,n=p.noseY,t=p.mouthY;
  const levels=[.748+l,.753+l,.766+l,.784+l,.805+l,.826+l,.848+l,.871+l,
    t-.041,t-.022,t-.006,t+.011,t+.024,n-.032,n-.021,n-.014,n-.008,n,
    n+.009,n+.019,n+.032,n+.051,1.103,1.126,1.149,1.172,1.198,1.233,
    1.263,1.309,1.355,1.397,1.437,1.472,1.494,1.506,1.511];
  // Always preserve the landmark rows, even when very close to the
  // mouth of a grinning resident. The upper skull has coarser spacing.
  return levels.sort((a,b)=>a-b).filter((y,i,rows)=>
    i===0||i===rows.length-1||(y-rows[i-1]>.001&&(!lod||i%2===0||i===17||i===15)));
}
export function sculpt(m,p){
  const y=faceGrid(p,m.coarse),n=y.length-1;
  const across=m.coarse===2?28:m.coarse?40:76;
  const angle=u=>{
    const t=u*2-1;
    return Math.PI*t*(.473+.527*t*t);
  };
  const forms=y.map(h=>[h,...section(p.rings,h)]);
  const polar=Array.from({length:across+1},(_,i)=>{
    const a=angle(i/across),c=Math.cos(a);
    return [Math.sin(a),c,clamp(2.83*c)];
  });
  const row=v=>forms[Math.round(v*n)];
  const axis=u=>polar[Math.round(u*across)];
  sheet(m,(u,v)=>{
    const [h,r,d,z]=row(v),[s,c,front]=axis(u);
    const x=s*r;
    return [x,h,z+d*c+front*p.mapped(x,h)];
  },across,n,(u,v)=>{
    const [h,r]=row(v),[s,,front]=axis(u);
    return complexion(p,r*s,h,front);
  });
}

export function featuresAtRest(m,p){
  const {skin,noseY:y,noseW,at,width:w,grey,eyeY}=p;
  const nostril=tint(skin,0x461423,.589);
  // Subtle occlusion along the two crescents underneath the tip.
  for(const d of [-1,1]){
    const line=(t,h=0)=>{
      const u=d*noseW*(.27+t*.568);
      const v=y-.016+.005*Math.sin(t*Math.PI)+.002*t;
      return [u,v,at(u,v)+.002+h];
    };
    piping(m,t=>line(t),6,t=>.0005+.004*Math.sin(Math.PI*t),nostril,5);
    if(m.coarse)continue;
    if(grey){
      for(const k of [0,1])piping(m,t=>{
        const x=(.239+.041*t)*d*w,y=eyeY-.033+.013*k-.021*t;
        return [x,y,at(x,y)+.005];
      },5,t=>.0028*Math.sin(t*Math.PI)+.0004,tint(skin,0x7f3425,.301),5);
    }else if(p.detail==='rose'||p.gaze==='bright'){
      for(const [x,h] of [[.227,1.016],[.252,1.026],[.243,1.004]]){
        const u=d*w*x,v=h+.003*d;
        m.ellipsoid(u,v,at(u,v)+.003,.0045,.004,.0025,tint(skin,0x823027,.412),6,4);
      }
    }
  }
}
