import {lock,shade,sides} from '../creatures/shapes.js';
import {surface,finish,illuminated} from '../../preview-3d/surfaces.js';
import {undyed} from '../paint/palette.js';

// Each row follows the centre of the brush. The keys are lateral
// excursion, height over the hip, depth, radius and coat band.
const copper=[
  [0,0,-.386,.048,0],[.04,-.056,-.516,.067,0],[.167,-.031,-.652,.094,1],
  [.306,.065,-.722,.166,1],[.418,.184,-.743,.211,1],[.456,.324,-.733,.217,2],
  [.467,.473,-.714,.173,3],[.456,.59,-.674,.103,3],[.389,.694,-.634,.057,3],
  [.375,.782,-.61,.003,3],
];
const mirror=[
  [0,.014,-.381,.041,0],[.077,-.037,-.515,.066,0],[.196,-.017,-.624,.101,1],
  [.321,.039,-.669,.143,1],[.483,.108,-.635,.158,2],[.581,.238,-.566,.163,2],
  [.589,.393,-.505,.134,2],[.518,.521,-.463,.107,3],[.386,.589,-.459,.066,3],
  [.311,.654,-.464,.028,3],[.338,.737,-.454,.001,3],
];
const lantern=[
  [0,0,-.398,.051,0],[.039,.031,-.541,.084,0],[.124,.187,-.658,.115,1],
  [.242,.317,-.745,.153,1],[.304,.422,-.746,.183,2],[.363,.548,-.701,.172,2],
  [.354,.688,-.576,.153,1],[.299,.789,-.466,.112,3],[.231,.816,-.392,.061,2],
  [.217,.797,-.318,.003,3],
];

// The glass and ruby facets reflect the sky independently of the fur.
function frame(path,i){
  const a=path[i-1],b=path[i+1],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  const w=Math.hypot(dx,dy)||1,s=Math.hypot(w,dz);
  return angle=>{
    const x=Math.sin(angle),z=Math.cos(angle);
    return [(x*dy-z*dx*dz/s)/w,(-x*dx-z*dy*dz/s)/w,z*w/s];
  };
}
function gem(m,x,y,z,d,size,glass,[nx,ny,nz]){
  const light=glass?0xebffff:0xffed94;
  const hue=glass?0x79dbff:0xff5131;
  const dark=glass?0x664bb4:0x8e1229;
  m.group(x,y,z,Math.atan2(nx,nz),()=>undyed(m,()=>surface(m,glass?finish.crystal:illuminated.lamp,()=>{
    const rim=[[0,.94,0],[.568,0,0],[0,-.94,0],[-.568,0,0]];
    for(let i=0;i<4;i++){
      const a=rim[i],b=rim[(i+1)%4];
      m.tri(a,b,[d*.105,.083,.389],[light,hue,dark,glass?0xc6b5ff:0xffaf44][i]);
      m.tri(b,a,[0,0,-.647],dark);
    }
  })),size,-Math.asin(ny),-.507*d);
}

export function woodlandBrush(m,p,h,c,trim,ink){
  const glass=p.key==='mirror_fox',ruby=p.key==='tail_light_fox';
  if(!glass&&!ruby&&p.key!=='copperbrush_fox')return false;
  const rails=glass?mirror:ruby?lantern:copper;
  const tones=glass?[ink,c,0xad83e4,0xede0ff]:ruby?[ink,0x851337,c,0xffb051]:[ink,c,0xff9840,trim];
  for(const d of glass?sides:[1]){
    const motion=.088*Math.sin(p.t*2.964+d*.981)+.081*p.step;
    const spine=rails.map(([x,y,z,r,band],i)=>{
      const u=i/(rails.length-1);
      return [d*x+motion*u,h+y+(p.hit*.094+.037*Math.sin(p.t*2.76+d))*u*u,
        z-.163*p.hit*u+.06*p.step*d*u,r,tones[band]];
    });
    m.curve(spine,m.coarse?9:16);
    if(glass||ruby)for(let j=3;j<8;j+=2){
      const [x,y,z,r]=spine[j],at=frame(spine,j);
      for(const a of m.coarse?[.59]:[.548,2.651,-1.473]){
        const normal=at(d*a);
        const l=r*1.041;
        gem(m,x+l*normal[0],y+l*normal[1],z+l*normal[2],d,j===5?.088:.065,glass,normal);
      }
    }
    if(!m.coarse)for(let i=3;i<spine.length-2;i++){
      const [x,y,z,r,tone]=spine[i],[u,v,w,s,end]=spine[i+1],at=frame(spine,i);
      for(let k=0;k<5;k++){
        const [nx,ny,nz]=at((k+.372*i)*1.25664);
        const l=.727*r,sweep=(.498*r+.543*s)-l;
        lock(m,x+nx*l,y+ny*l,z+nz*l,(u-x)*1.392+sweep*nx,(v-y)*1.392+sweep*ny,
          (w-z)*1.392+sweep*nz,r*.237,tone,shade(end,k%2?1.133:.962));
      }
    }
  }
  return true;
}
