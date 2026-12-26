import {rigid} from '../../preview-3d/models/figure.js';
import {pearl,brass,gold,glass,slate,teak,badge,loop} from '../field/details.js';
import {orchard,ribbon,hollow,mangrove} from './glades.js';
import {prism,ripples,platform,tide} from './caves.js';
import {guest} from './guests.js';
import {keepsake} from './finds.js';

const places={
  // Ground, far distance, close distance, clue markers in world space.
  orchard:[orchard,0x95c153,0x7892a3,0xffef90,[-1.49,.565,1.353],[1.276,.392,.259]],
  hollow:[hollow,0x754931,0x954b32,0xffb661,[-1.464,.437,.983],[2.259,1.176,-.703]],
  mangrove:[mangrove,0x166878,0x15254b,0x6ed9ca,[-1.346,.557,1.691],[1.153,.239,.997]],
  prism:[prism,0x4f86b9,0x322950,0x739deb,[-1.523,.338,.731],[1.22,.133,1.691]],
  platform:[platform,0x444258,0x234456,0x59948b,[-1.413,.477,1.058],[1.518,.487,.516]],
  tide:[tide,0x43aec4,0x58588e,0xfcc47f,[-1.784,.299,1.351],[1.184,.283,1.392]]
};
function backdrop(m,id,second) {
  const [,soil,high,low]=places[id];
  const night=second&&(id==='orchard'||id==='prism');
  const mid=night?0x343a71:low;
  for(let j=0;j<8;j++) {
    const lerp=k=>Math.round(((mid>>k)&255)*(1-j/7)+(((night?0x171e43:high)>>k)&255)*j/7);
    m.box(0,-.811+j*.503,-5.731,19,.51,.017,(lerp(16)<<16)+(lerp(8)<<8)+lerp(0));
  }
  if(id!=='hollow'&&id!=='platform') {
    m.ellipsoid(.616,1.121,-4.776,.399,.399,.073,night||id==='mangrove'?pearl:0xffed9f,25,14);
    for(let i=-7;i<=7;i++)m.ellipsoid(i*.726,-.299,-4.299,.807,.622+Math.cos(3*i)*.263,.463,high,7,4);
  }
  const shore=second&&(id==='tide'||id==='mangrove');
  m.box(0,shore?-.213:-.109,1.742,18,.19,14.093,night?0x35635a:soil);
  if(shore)for(let i=0;i<8;i++)m.ellipsoid(Math.sin(i*1.22)*3,-.123,1.128+Math.sin(i*2.1),.636,.107,.354,
    id==='tide'?0xd2af84:teak,8,5);
}
function weather(m,id,other,t) {
  if(id==='orchard')ribbon(m,t);
  if(id==='prism')ripples(m,t);
  const rain=other&&(id==='hollow'||id==='platform');
  for(let i=0;i<(rain?39:18);i++){
    const x=3.68*Math.sin(i*46.219)+.133*Math.sin(1.874*i+t),z=1.818*Math.cos(i*23.048);
    const v=i*.842+t*(rain?.911:.14);
    const u=v-Math.floor(v),y=.053+2.467*(rain?1-u:u);
    if(rain){
      if(id==='hollow'&&x<.717)continue;
      m.rod(x,y,z,x+.043,y+.19,z,.009,glass);
    }else if(id==='tide'){
      loop(m,-1.846+.262*x,.127+u*1.266,.656+.329*z,.057,.057,.009,pearl,8);
    }else if(id!=='platform'&&id!=='prism') {
      badge(m,x,y,z,.02+.029*Math.sin(t*3.68+i)**2,i%3?gold:pearl);
    }
  }
}
export function diorama(m,s,t,yaw,tilt,width,height){
  const {place:id,alternate:other,visitor,keepsakes=0}=s;
  const angle=(visitor?.347:.663)*Math.sin(yaw);
  const [draw,,,,...markers]=places[id];
  const c=Math.cos(tilt),v=Math.sin(tilt);
  const foreground=visitor?3.71:0;
  const span=visitor?2.134:3.479;
  const focal=Math.min(width/(span*2.25),height/span);
  const centre=visitor?1.041*c-foreground*v:.938;
  rigid(m,'trail:back:'+id+other,b=>backdrop(b,id,other));
  m.group(0,0,0,angle,()=>{
    rigid(m,'trail:set:'+id+other,b=>draw(b,other));
  });
  s.floor=m.count;
  if(visitor) {
    const height=id==='platform'?.18:.104;
    const rise=keepsakes?.043*Math.sin(t*4):0;
    const radius=keepsakes?1.476:1.056;
    m.frustum(0,height,foreground,radius,radius-.044,.137,brass,24);
    m.frustum(0,height+.076,foreground,radius-.071,radius-.098,.072,
      id==='prism'?slate:id==='mangrove'?teak:0xd6b383,24);
    m.ellipsoid(0,height+.12,foreground,.749,.024,.436,0x79604e,18,4);
    m.group(0,height+.127+rise,foreground,yaw,()=>guest(m,visitor,t,keepsakes>0),1.084);
    for(let i=0;i<keepsakes;i++){
      const x=(i?-1:1)*1.171;
      m.group(x,height+.193+.074*Math.sin(t*3+i),foreground+.242,-.343+.643*Math.sin(t*1.823+i),()=>keepsake(m,id),.86);
    }
  }
  s.actorsEnd=m.count;
  m.group(0,0,0,angle,()=>weather(m,id,other,t));
  if(keepsakes)for(let i=0;i<18;i++) {
    const a=6.283*i/18+t*.61;
    badge(m,Math.sin(a)*1.302,1.086+.545*Math.sin(t*2+i*2.414),foreground+.375*Math.cos(a),
      .063*(.57+.43*Math.cos(t*4+i)),i%2?gold:pearl);
  }
  if(!visitor){
    const ca=Math.cos(angle),sa=Math.sin(angle);
    s.points=markers.map(([x,y,z])=>[
      .5+(ca*x+sa*z)*focal/width,
      .5+(centre-c*y+v*(ca*z-sa*x))*focal/height
    ]);
  }
  return {parallelView:true,width,height,focal,eye:[0,c*centre+v*10,c*10-v*centre],
    right:[1,0,0],up:[0,c,-v],forward:[0,-v,-c]};
}
