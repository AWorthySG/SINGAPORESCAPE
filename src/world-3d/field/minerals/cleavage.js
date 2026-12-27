import { stone,glint } from './matrix.js';
import { mix } from '../../../preview-3d/carpentry.js';
import { surface,finish as F } from '../../../preview-3d/surfaces.js';
import { polar,tau } from '../../../preview-3d/models/groves/foliage.js';

// Fluorite, pyrite and calcite all cleave along planes. Keep the diagnostic
// edges, but grow the inclusions into one another and vary the mineral
// clouds, striations and reflections across each face.
const mint=[0x153a42,0x249d87,0x8ff4ac,0x2a6778,0x654395,0x9b68d7,0x583780];
const calcite=[0x905b4e,0xc78b64,0xeec28b,0xf9e1ac,0xf8dfbb,0xffecc5,0xfff1d3];
const pyrite=[0x553d24,0x98622b,0xde982b,0xffda4a,0xd09f47,0xffdb6a,0xfbea93];
function band(m,t,turn,side,w,lod){
  const fluor=t.finish==='fluorite',gold=t.finish==='striated';
  const palette=fluor?mint:gold?pyrite:calcite;
  const top=side===4;
  const n=lod?2:w>.259?7:4;
  const grid=[];
  for(let j=0;j<=n;j++){
    const row=[];
    grid.push(row);
    for(let i=0;i<=n;i++){
      const u=i/n,v=j/n,x=.915*(u-.5),y=.916*(v-.5);
      const s=Math.sin(21.7*u+v*12.6+turn*5+side);
      const cloud=.411*s+.37*Math.cos(v*11.7+turn+.8*s+u*7.43)+.211*Math.sin(i*6.973+j*17.121);
      const st=top?.691+.317*cloud+.161*u:.1+v*.782+.169*cloud+.077*Math.sin(u*5.941+side);
      const level=Math.max(0,Math.min(5.999,st*6)),k=Math.floor(level);
      const colour=mix(palette[k],palette[k+1],level-k);
      const c=mix(colour,cloud>0?0xfffbdc:fluor?0x17223b:0x583521,.319*Math.abs(cloud));
      row.push([w*x,w*y,w*.502,0,0,1,m.paint?.(c)?.mid??c]);
    }
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i+1],d=grid[j+1][i];
    m.vertex(...a);m.vertex(...b);m.vertex(...c);
    m.vertex(...a);m.vertex(...c);m.vertex(...d);
  }
  if(lod)return;
  const point=(u,v)=>[u*w,v*w,w*.504];
  const flash=fluor?0xffdbef:0xfff6ba;
  if(!fluor)for(let j=-7;j<=7;j++){
    const v=.054*j,k=.043*Math.sin(2*j+turn);
    m.tri(point(-.443,v),point(.442,v+k),point(.443,v+.009+k),j%3?flash:gold?0x996029:0xd6a577);
  }
  for(let j=0;j<9;j++){
    const x=.35*Math.sin(j*3.4+turn),y=.378*Math.cos(j*6.99+side);
    m.tri(point(x,y),point(x+.016,y+.049),point(x+.057,y+.031),j%2?flash:palette[2]);
  }
  if(w>.279&&side===0)glint(m,-.253*w,.256*w,w*.512,w*.109);
}

export function cubes(m,t,lod){
  const {h,pigment:p,turn,base,finish}=t;
  stone(m,.499,.369,.42,base,turn,.12,true);
  const purple=finish==='fluorite',calc=finish==='rhomb';
  function crystal(w,rotation,tilt) {
    m.group(0,0,0,rotation,()=>surface(m,finish==='striated'?F.bronze:F.crystal,()=>{
      const col=purple?0xb892df:calc?0xffebda:0xf5cf65;
      m.block(0,0,0,w,w,w,col,w*.047);
      for(let side=0;side<5;side++)m.group(0,0,0,side*Math.PI*.5,()=>{
        band(m,t,rotation+turn,side,w,lod);
      },1,side===4?-Math.PI*.5:0);
    }),1,tilt,calc?.394-rotation*.233:-rotation*.29);
  }
  m.group(.042,h*.653,-.072,turn+.641,()=>crystal(calc?.429:.406,purple?-.793:-.471,purple?.221:-.233));
  for(let i=0;i<5;i++){
    const a=i*tau/5+turn;
    const size=.231+.042*Math.sin(a*4);
    m.group(...polar(a,.331,.309+.081*Math.cos(a*2.43)),a,()=>crystal(size,i*1.13-.674,-.419+i*.189));
    const b=a+.663;
    m.group(...polar(b,.364,.078),b,()=>{
      stone(m,.171,.231+.051*Math.sin(a*6),.158,base,turn+i,.113);
      if(!lod&&i%2===0)m.group(0,.174,.019,.43,()=>crystal(.101,i*.263,.147));
    });
  }
}
