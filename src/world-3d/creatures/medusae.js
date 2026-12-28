// A fluted bell with a luminous subumbrella. Its canals, flecks, and
// pendant oral arms follow the contracting rim rather than a rigid cap.
import {shade,pearl,sides} from './shapes.js';
import {vane} from './vanes.js';

const tau=Math.PI*2;
// Raise a clover of four translucent hoops on the moon jelly, following
// its actual changing radius. Avoid a separate plate over the forehead.
export function clover(m,skirt,canopy,peach){
  const c=peach?0xffb028:0xfd598c;
  const count=m.coarse?9:17;
  for(const d of sides)for(const b of sides){
    const path=[];
    for(let j=0;j<=count;j++){
      const a=j*tau/count,u=Math.cos(a),v=Math.sin(a);
      const x=(.058+u*.045+.014*v)*d;
      const y=.694+.115*b+b*(v*.095+.016*u);
      const r=skirt*(y<.598?.914-(y-.091/canopy)*.121/(.598-.091/canopy):
        y<.879?.793-(y-.598)*.29/.281:.503-(y-.879)*.272/.121);
      const z=Math.sqrt(Math.max(.001,r*r-x*x))+.006;
      path.push([x,y*canopy,z,.012-.002*v,u<-.408?peach?0xffdf83:0xffb8ce:c]);
    }
    m.sweep(path,7,true);
  }
}
const profiles={
  // Bell height, canal count, flare, arm breadth, tentacle density, curl and train length.
  young:      [.229,6,.02,.9,5,1.08,.73],
  wild:       [.363,7,.07,.71,6,.53,1.1],
  feral:      [.311,9,.14,.93,9,.84,1.04],
  elder:      [.285,8,.18,1.54,8,.41,.883],
  dire:       [.362,10,.11,1.21,7,.62,1.002],
  ancient:    [.288,11,.1,1.64,6,.91,.837],
  mythic:     [.247,12,.18,1.43,11,.716,1.248],
  primordial: [.379,8,.07,1.24,9,.886,.977],
  eternal:    [.303,7,.04,.87,14,.542,1.177],
  celestial:  [.263,11,.13,1.01,9,1.192,1.054],
  divine:     [.334,12,.151,1.326,13,1.033,1.101]
};
const plain=[.312,8,.097,1,7,.87,1.01],ice=0xc4faff,violet=0x8155d9;
const glow=[0x0c3ca9,0x3fbbe7,0x72f4ff,0x1d77e8,0x5240af,0xa084fb,0x514bd0];
function bell(m,n,at,k){
  const stations=[0,.17,.316,.487,.66,.841,1];
  const per=m.coarse===2?3:m.coarse?4:7;
  const paints=glow.map(c=>m.paint?.(c)?.mid??c),light=m.paint?.(ice)?.mid??ice;
  let last;
  for(let j=0;j<=per*n;j++){
    const a=tau*j/(n*per),x=Math.sin(a),z=Math.cos(a);
    const slice=stations.map((v,i)=>{
      const b=v*Math.PI*.5,r=Math.sin(b),col=j%per===0&&i>0&&i<5?light:paints[i];
      return [...at(v,a),x*r,Math.cos(b),z*r,col];
    });
    if(last)for(let i=1;i<slice.length;i++){
      if(i>1){m.vertex(...last[i-1]);m.vertex(...last[i]);m.vertex(...slice[i-1]);}
      m.vertex(...last[i]);m.vertex(...slice[i]);m.vertex(...slice[i-1]);
    }
    last=slice;
  }
  for(let j=0;j<n;j++){
    const a=j*tau/n;
    const lobe=[];
    const count=m.coarse?4:8;
    for(let l=0;l<=count;l++){
      const f=l/count,az=(j+f)*tau/n;
      const [x,y,z]=at(1,az);
      const u=Math.sin(f*Math.PI);
      lobe.push([[x*.994,y+.014,z*.994],[x*(1.041+.059*u),y-.027-.048*u,z*(1.041+.059*u)]]);
    }
    const skin=vane(m,lobe,0x6396ff,ice,{camber:.013,vein:k,axis:[Math.sin(a+Math.PI/n),0,Math.cos(a+Math.PI/n)]});
    if(m.coarse===2)continue;
    if(!m.coarse){
      m.sweep([0,.21,.47,.71,1].map(t=>[...skin(t,1),.006,ice]),4);
      for(let h=0;h<5;h++){
        const f=.324+.428*((j*3+h*4)%7)/7;
        const p=at(f,a+(.18+.143*h)*tau/n,.004),r=h===2?.013:.006;
        m.ellipsoid(...p,r,r,r,h===2?pearl:ice,6,3);
      }
    }
    // Each canal forks over the coronal groove.
    m.sweep(stations.slice(1).map((v,i)=>[...at(v,a,.004),i===5?.005:.008,i<3?k:ice]),5,true);
  }
}
export function boxMedusa(m,p,skirt,c,k,f){
  const {t,hit}=p;
  const {stage,habitat,fan=1,reach=1}=p.form||{};
  const [height,n,flare,ruffle,whips,curl,train]=profiles[stage]||plain;
  const r=skirt*(1.03+.018*f);
  const canopy=height*(1+.087*f),y0=-.034;
  const at=(v,a,lift=0)=>{
    const b=1.54*v,c=Math.cos(b),u=Math.sin(b),wave=Math.cos(a*n)*u*u;
    const radius=r*u*(1+flare*.334*wave+.087*Math.cos(4*a))+lift*u;
    return [Math.sin(a)*radius,y0+canopy*c+.019*wave+c*lift,Math.cos(a)*radius];
  };
  bell(m,n,at,k);
  m.lathe([[-.121,0,0,ice],[-.117,r*.282,r*.282,0xbe98fe],[-.093,r*.657,r*.657,violet],
    [-.077,r*.837,r*.837,c],[.041,r*.75,r*.75,0x58459f],[.053,0,0]],18,true,true);

  // Ribbons are frilled along opposed edges with a wider, soft base.
  const oral=habitat==='pale'?5:habitat==='russet'?3:4;
  for(let j=0;j<oral;j++){
    const a=tau*j/oral+.341,s=Math.sin(a),u=Math.cos(a);
    const l=(.374+.072*(j%2))*train;
    const rows=[],mid=[];
    const steps=m.coarse?8:19;
    for(let b=0;b<=steps;b++){
      const v=b/steps,phase=4.173*t+a-6.698*v;
      const w=.054*ruffle*Math.pow(1-v,.58)+.003;
      const x=.107*s+v*(.116*Math.cos(phase)-.114),y=-.09-v*l;
      const z=.093*u+v*(.075*Math.sin(phase)+hit*.421);
      const crimp=.018*Math.cos(phase*4.113)*(1-v*.831),theta=a+v*5.7;
      mid.push([x,y,z,w*.561,b===steps?ice:violet]);
      rows.push(sides.map(d=>[x+d*w*Math.cos(theta),y+d*crimp,z+d*w*Math.sin(theta)]));
    }
    vane(m,rows,0xde8eff,0xc6e8ff,{vein:0xffdbf0,axis:[s,0,u]});
    m.sweep(mid,6,true);
  }
  const count=whips+(habitat==='dusky'?3:0);
  for(let j=0;j<count;j++){
    const a=tau*(j+.46)/count,sign=Math.sin(a);
    const z0=.227*Math.cos(a),x0=.221*sign;
    const l=(.405+.192*(j%3)*.5+.046*Math.sin(j*1.166))*train;
    const rows=[],steps=m.coarse?8:21;
    for(let b=0;b<=steps;b++){
      const v=b/steps,q=4.1*t+1.18*a-v*8.364;
      const trail=v*Math.cos(q)*.112;
      const x=x0+v*(x0*fan*.264-.151)+trail+sign*.086*curl*Math.sin(v*3);
      const z=z0+.118*v*Math.sin(q+.59)+.426*hit*v;
      const y=-.063-v*l*(.89+.11*reach)+curl*.08*v*v*Math.sin(q-.61);
      rows.push([x,y,z,.002+(.019+.006*(j%2))*(1-v**1.83),v>.91?ice:v>.74?k:j%2?c:0x634cd3]);
    }
    m.sweep(rows,7,true);
    if(!m.coarse&&j%2===0)m.sweep(rows.map(([x,y,z,r])=>[x-.353*r,y,z+.881*r,r*.182,ice]),4);
  }
}
