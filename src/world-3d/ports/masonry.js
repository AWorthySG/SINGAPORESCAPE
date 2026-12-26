// Draw the sides and roofs too. The same street can be seen from either end
// and at a steep pitch. World units are tiles, with the front door at +Z.
export { plank, crate, blossom, leaf, rosette, bead, loop, badge, shade, bench, plantPot } from '../field/details.js';
export const cream=0xffedcc,white=0xfff8e7,plaster=0xffce8e,sand=0xca925b,clay=0xd04a2f,
  brick=0x9d3631,ochre=0xdd7b2f,red=0xe33531,teak=0x57302b,wood=0x954527,cedar=0xba7134,
  gold=0xffbf3b,brass=0xb06222,sea=0x187e80,jade=0x258359,steel=0x68738c,slate=0x404561,
  glass=0x669bbc,indigo=0x284492,navy=0x213958,stone=0x948681,paver=0xc29276,ink=0x241f37;
export const sides=[-1,1],tau=2*Math.PI;
export function corners(w,d,fn) {
  for(const i of sides)for(const j of sides)fn(w*i*.5,d*j*.5,i,j);
}
export function base(m,w,d,c=paver) {
  m.box(0,.051,0,w,.12,d,c);
  m.box(0,.131,0,w-.086,.06,d-.091,cream);
}
export function stairs(m,x,z,w,h,c=stone,n=4,step=.135) {
  for(let i=n;i>0;i--){
    const y=h*i/n;
    m.box(x,y*.5,z+(n-i)*step,w+.051*(n-i),y,step+.018,c);
    m.box(x,y+.006,z+(n-i)*step+.013,w+.061*(n-i),.021,step+.041,cream);
  }
}

// One watertight pitched roof with a shortened ridge. Raised ribs catch
// the sunset. Tile courses can be skipped on distant market rows.
export function roof(m,y,w,d,h,col=clay,edge=brick,hip=.22,lod=false) {
  const r=w*(1-hip)*.5,a=w*.5,b=d*.5;
  const peak=y+h;
  m.box(0,y-.026,0,w+.021,.093,d+.013,edge);
  for(const s of sides) {
    const l=[-a*s,y,b*s],f=[a*s,y,b*s],u=[r*s,peak,0],v=[-r*s,peak,0];
    m.quad(l,f,u,v,col);
    m.tri(f,[a*s,y,-b*s],u,col);
    if(hip>.01)for(const q of sides)m.rod(a*q,y+.031,b*s,r*q,peak+.026,0,.044,edge,6);
    if(!lod){
      const n=Math.max(3,Math.round(w/.279));
      for(let j=1;j<n;j++){
        const t=(j/n-.5)*2;
        m.rod(a*t,y+.008,b*s,r*t,peak+.009,0,.018,edge,5);
      }
      for(let j=1;j<4;j++){
        const t=j*.251,span=a+(r-a)*t;
        m.box(0,y+t*h+.003,b*s*(1-t),span*1.998,.026,.029,edge);
      }
    }
  }
  if(r>.08) m.rod(-r-.064,peak+.016,0,r+.064,peak+.016,0,.061,edge,8);
  else m.frustum(0,peak+.045,0,.071,.011,.142,edge,8);
}
export function templeRoof(m,y,w,d,h,col,trim,lod) {
  roof(m,y,w,d,h,col,trim,.38,lod);
  for(const s of sides) {
    m.rod(-.47*w,y+.093,s*d*.5,.47*w,y+.093,s*d*.5,.024,trim,5);
    for(const b of sides){
      m.curve([[b*.32*w,y+.071,s*d*.489,.061,trim],[b*.483*w,y+.094,s*d*.487,.047,trim],
        [b*.529*w,y+.207,s*d*.509,.037,trim],[b*.56*w,y+.226,s*d*.531,.009,trim]],6);
    }
    m.rod(.31*s*w,y+h,0,.362*s*w,y+h+.117,0,.059,trim,7);
  }
}

export function pillar(m,x,z,foot,h,r,c,trim=cream,round=true) {
  if(round)m.frustum(x,foot+h*.5,z,r,r*.856,h,c,8);
  else m.box(x,foot+h*.5,z,r*2,h,r*2,c);
  for(const y of [foot+.058,foot+h-.057])m.box(x,y,z,2.608*r,.112,2.608*r,trim);
}

export function archWindow(m,x,y,z,w,h,c=navy,rim=cream,door=false,lod=false) {
  const r=w*.5,curve=Math.min(r*.927,h*.409);
  const s=y+h-curve;
  // Front half of an inset arch with a separate reveal.
  m.box(x,y+(h-curve)*.5,z,w,h-curve,.042,c);
  for(let i=0;i<8;i++){
    const a=i*Math.PI*.125,b=(i+1)*Math.PI*.125;
    const foot=[x+Math.cos(a)*r,s+Math.sin(a)*curve,z+.022];
    const top=[x+Math.cos(b)*r,s+Math.sin(b)*curve,z+.022];
    m.tri([x,s,z+.022],foot,top,c);
    if(!lod)m.rod(...foot,...top,.031,rim,5);
  }
  if(lod)return;
  for(const d of sides)m.box(x+d*r,y+(h-curve)*.5,z+.031,.057,h-curve,.071,rim);
  m.box(x,y,z+.036,w+.101,.047,.089,rim);
  if(!door) {
    m.box(x,y+h*.463,z+.029,.029,h*.908,.046,rim);
    m.box(x,s,z+.034,w,.033,.048,rim);
  }
}
export function panes(m,x,y,z,w,h,tint,trim,lod=false) {
  m.box(x,y,z,w,h,.041,tint);
  if(lod)return;
  m.box(x,y,z+.034,.031,h,.032,trim);
  m.box(x,y+.198*h,z+.036,w,.032,.046,trim);
  m.box(x,y-.5*h,z+.046,w+.082,.064,.088,trim);
}

export function dome(m,x,y,z,r,c,finial=gold) {
  m.group(x,y,z,0,()=>{
    m.lathe([[0,.886,.886,brass],[.076,.926,.926,finial],[.164,.875,.875,c],
      [.374,1,1,c],[.666,.897,.897,c],[.971,.602,.602,c],[1.183,.197,.197,finial],
      [1.292,.076,.076,finial],[1.574,0,0]],14,true);
    m.ellipsoid(0,1.431,0,.105,.112,.106,finial,8,5);
  },r);
}
export function dial(m,x,y,z,r,bg=cream,frame=brass) {
  m.group(x,y,z,0,()=>{
    m.frustum(0,0,0,r+.031,r+.034,.113,frame,12);
    m.frustum(0,.063,0,r,r,.049,bg,16);
  },1,1.571);
  m.rod(x,y,z+.103,x-.013,y+.76*r,z+.103,.018,ink,6);
  m.rod(x,y,z+.104,x+.563*r,y-.173*r,z+.104,.019,ink,6);
}
export function lantern(m,x,y,z,r=.121,c=red) {
  m.ellipsoid(x,y,z,r,r*1.258,r,c,8,6);
  for(const d of sides)m.frustum(x,y+r*1.185*d,z,.594*r,.619*r,r*.289,gold,7);
  m.rod(x,y-1.321*r,z,x,y-2.24*r,z,.144*r,gold,6);
}
