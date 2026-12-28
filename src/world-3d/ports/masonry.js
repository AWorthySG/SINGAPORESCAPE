// Draw the sides and roofs too. The same street can be seen from either end
// and at a steep pitch. World units are tiles, with the front door at +Z.
import { courses, facing, mix, windowLight } from '../../preview-3d/carpentry.js';
import { pitched } from '../../preview-3d/roofing.js';
import { finish as F, surface, illuminated } from '../../preview-3d/surfaces.js';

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
  const r=Math.min(.163,w*.09,d*.125);
  courses(m,0,0,[[-.01,w-.051,d-.039,r,c],[.081,w,d,r,c],
    [.107,w-.021,d-.022,r,mix(c,cream,.58)],[.145,w-.065,d-.077,r*.95,cream],
    [.161,w-.097,d-.107,r*.81,mix(cream,c,.136)]],m.coarse===2?1:3);
  if(m.coarse===2||w<1.35||d<.75)return;
  const seam=mix(c,cream,.47),n=Math.max(3,Math.round(w/.304));
  for(const s of sides){
    const z=s*(d*.5-.184);
    for(let j=1;j<n;j++)m.box(w*(j/n-.5),.163,z,.012,.005,.227,seam);
    m.box(0,.163,z-s*.113,w-.239,.005,.012,seam);
    for(let i=0;i<5;i++)m.box(s*(w*.5-.184),.164,s*(d*.214-.069*i),.147,.006,.033,seam);
  }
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
  pitched(m,y,w,d,h,col,edge,hip,lod);
}
export function templeRoof(m,y,w,d,h,col,trim,lod) {
  pitched(m,y,w,d,h,col,trim,.38,lod,Math.min(h*.281,.114));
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
  if(h<=0)return;
  const cap=Math.min(h*.18,r*1.54,.126);
  if(m.coarse===2&&r<.082) {
    if(round)m.frustum(x,foot+h*.5,z,r,r*.919,h,c,5);
    else m.box(x,foot+h*.5,z,r*2,h,r*2,c);
    return;
  }
  if(round&&m.coarse!==2){
    m.group(x,foot,z,0,()=>{
      m.lathe([[0,0,0,trim],[0,1.26*r,1.26*r,trim],[cap*.52,1.23*r,1.23*r],
        [cap,.941*r,.941*r,c],[h-cap,.818*r,.818*r,trim],[h-cap*.59,1.1*r,1.1*r],
        [h-cap*.19,1.327*r,1.327*r],[h,1.327*r,1.327*r],[h,0,0]],8,true);
    });
  } else {
    if(round)m.frustum(x,foot+h*.5,z,r,r*.856,h,c,7);
    else m.box(x,foot+h*.5,z,r*2,h,r*2,c);
    for(const y of [foot+cap*.5,foot+h-cap*.5])m.box(x,y,z,2.54*r,cap,2.54*r,trim);
  }
}

export function archWindow(m,x,y,z,w,h,c=navy,rim=cream,door=false,lod=false,pointed=false) {
  const r=w*.5,curve=Math.min(r*(pointed?1.46:.927),h*.47);
  const s=y+h-curve;
  const lit=!door&&Math.sin(x*7.372+z*8.818+y*3.111)>.074;
  // Front half of an inset arch with a separate reveal.
  if(lod)facing(m,x,y+(h-curve)*.5,z+.022,w,h-curve,c);
  else {
    m.box(x,y+(h-curve)*.5,z,w,h-curve,.042,door?c:ink);
    if(!door)windowLight(m,x,y+(h-curve)*.5,z+.024,w,h-curve,c,w>.23,lit);
  }
  const cap=(t,dr,dz)=>{
    const u=Math.cos(t);
    const v=Math.sin(t)*(pointed?1-.456*Math.abs(u):1);
    return [x+u*(r+dr),s+v*(curve+dr),z+dz];
  };
  const n=lod?6:pointed?12:8;
  for(let i=0;i<n;i++){
    const a=i*Math.PI/n,b=(i+1)*Math.PI/n;
    const foot=cap(a,0,.022),top=cap(b,0,.022);
    if(lod||door)m.tri([x,s,z+.022],foot,top,c);
    else surface(m,lit?illuminated.window:F.glazing,()=>m.tri([x,s,z+.022],foot,top,c));
    if(!lod){
      const outer=t=>cap(t,.035,.057);
      const inner=t=>cap(t,0,.057);
      m.quad(foot,top,inner(b),inner(a),mix(rim,ink,.27));
      m.quad(inner(a),inner(b),outer(b),outer(a),i%2?rim:mix(rim,cream,.32));
      if(pointed)m.quad(outer(a),outer(b),cap(b,.053,.029),cap(a,.053,.029),mix(rim,brass,.46));
      if(w>.297){
        const rib=mix(rim,ink,.232);
        m.quad(inner(a),outer(a),outer(a+.018),inner(a+.018),rib);
        m.quad(cap(a,-.006,.042),cap(b,-.006,.042),inner(b),inner(a),rib);
      }
      if(!door&&i%2===0)m.tri([x,s,z+.026],inner(a),inner(a+.035),rim);
    }
  }
  if(lod)return;
  if(w>.297&&!pointed){
    // The wider key at the crown sits proud of the jointed arch ring.
    const a=Math.PI*.5;
    m.quad(cap(a-.086,-.011,.061),cap(a+.086,-.011,.061),
      cap(a+.121,.053,.064),cap(a-.121,.053,.064),mix(rim,cream,.413));
    m.quad(cap(a-.121,.053,.064),cap(a+.121,.053,.064),
      cap(a+.121,.053,.018),cap(a-.121,.053,.018),rim);
  }
  for(const d of sides)m.box(x+d*r,y+(h-curve)*.5,z+.031,.057,h-curve,.071,rim);
  m.box(x,y,z+.036,w+.101,.047,.089,rim);
  if(door){
    facing(m,x,y+(h-curve)*.5,z+.026,.016,h-curve,mix(c,ink,.62));
    if(w>.21)for(const a of sides){
      facing(m,x+a*w*.239,y+h*.348,z+.027,w*.316,h*.459,mix(c,cream,.13));
      m.frustum(x+a*.027,y+h*.391,z+.045,.014,.016,.047,brass,5);
    }
  }else{
    m.box(x,y+h*.463,z+.029,.029,h*.908,.046,rim);
    m.box(x,s,z+.034,w,.033,.048,rim);
  }
}
export function panes(m,x,y,z,w,h,tint,trim,lod=false) {
  const timber=tint===wood||tint===teak||tint===cedar;
  m.box(x,y,z,w,h,.041,ink);
  if(timber)facing(m,x,y,z+.023,w,h,tint);
  else windowLight(m,x,y,z+.023,w,h,tint,!lod&&w>.215&&h>.231);
  if(lod)return;
  const bar=Math.min(w*.104,h*.133,.032);
  if(timber&&h>.204)surface(m,F.timber,()=>{
    // Sloped shutters have a narrow sunlit lip and an inset dark return.
    const left=x-w*.45,right=x+w*.45;
    for(let i=-2;i<=2;i++){
      const u=y+i*h*.162,v=u+h*.109;
      m.quad([left,u,z+.047],[right,u,z+.047],[right,v,z+.027],[left,v,z+.027],
        mix(tint,cream,i%2?.148:.227));
      m.quad([left,u,z+.047],[left,u-.012,z+.038],[right,u-.012,z+.038],[right,u,z+.047],
        mix(tint,ink,.556));
    }
  });
  m.box(x,y,z+.034,bar,h,.032,trim);
  m.box(x,y+.198*h,z+.036,w,bar,.046,trim);
  m.box(x,y-.5*h,z+.046,w+bar*2.4,bar*1.57,.081,trim);
  if(w>.29&&h>.27){
    for(const a of sides)m.box(x+a*w*.5,y,z+.034,bar*.76,h,.052,trim);
    m.box(x,y+h*.5,z+.049,w+bar*1.8,bar*.9,.084,trim);
  }
}

export function dome(m,x,y,z,r,c,finial=gold) {
  m.group(x,y,z,0,()=>{
    const near=m.coarse!==2&&r>.227;
    surface(m,c===gold||c===0xe5bd4c?F.bronze:F.glaze,()=>{
      if(!near) {
        m.lathe([[0,.87,.87,brass],[.143,.906,.906,c],[.441,1,1],
          [.821,.792,.792],[1.152,.249,.249,finial],[1.45,0,0]],m.coarse===2?7:10,true);
        return;
      }
      m.lathe([[0,0,0,brass],[0,.886,.886],[.076,.926,.926,finial],[.136,.887,.887,c],
        [.283,.974,.974],[.408,1,1],[.561,.975,.975],[.747,.882,.882],[.921,.68,.68],
        [1.064,.394,.394],[1.183,.197,.197],[1.286,.08,.08,finial],[1.312,0,0]],near?22:11,true);
    });
    if(near)surface(m,F.bronze,()=>{
      // Raised seams follow the onion profile all the way to the finial.
      // A sliver of shade on one side holds their shape under a high sun.
      const seams=r>.44?16:10;
      const profile=[[.134,.89],[.283,.978],[.408,1.003],[.561,.978],
        [.747,.885],[.921,.683],[1.064,.397],[1.183,.2],[1.258,.133]];
      const lit=mix(c,finial,.383),dark=mix(c,ink,.334);
      for(let j=0;j<seams;j++){
        const a=tau*j/seams;
        let last;
        for(const [v,outer] of profile){
          const line=(angle,q)=>[Math.sin(angle)*q,v,Math.cos(angle)*q];
          const row=[line(a-.027,outer),line(a,outer+.022),line(a+.027,outer)];
          if(last){
            m.quad(last[0],last[1],row[1],row[0],dark);
            m.quad(last[1],last[2],row[2],row[1],lit);
          }
          last=row;
        }
      }
      m.lathe([[1.201,.19,.19,brass],[1.27,.162,.162,finial],[1.32,.049,.049],
        [1.474,.043,.043],[1.58,0,0]],8,true);
      m.ellipsoid(0,1.402,0,.097,.099,.097,finial,9,6);
    });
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
  if(m.coarse===2){
    m.ellipsoid(x,y,z,r,r*1.258,r,c,8,6);
    for(const d of sides)m.frustum(x,y+r*1.185*d,z,.594*r,.619*r,r*.289,gold,7);
    m.rod(x,y-1.321*r,z,x,y-2.24*r,z,.144*r,gold,6);
    return;
  }
  m.group(x,y,z,0,()=>{
    surface(m,illuminated.sign,()=>{
      const rows=[];
      for(let i=-6;i<=6;i++){
        const radius=Math.sqrt(1-(i/7)**2)*(i%2?.949:1);
        rows.push([i*.187,radius,radius,i%2?mix(c,ink,.117):mix(c,0xffae42,.284)]);
      }
      m.lathe(rows,12,true,true);
    });
    surface(m,F.bronze,()=>{
      for(const d of sides)m.frustum(0,d*1.151,0,.582,.633,.236,gold,10);
      m.rod(0,1.25,0,0,1.594,0,.042,brass,5);
      m.ellipsoid(0,-1.382,0,.224,.203,.224,gold,9,5);
    });
    surface(m,F.cloth,()=>{
      for(let i=-1;i<=1;i++)m.sweep([[i*.067,-1.515,0,.081,brass],
        [.119*i,-1.702,0,.082,gold],[.148*i,-2.217+i*.048,.047,.023,cream]],5);
    });
  },r);
}
