// Seconds from the final hit. Only the already damaged upper storey moves.
// All pickup tiles, alarms, rewards and repair timers remain in game/siege.
import { Mesh } from '../../preview-3d/mesh.js';
import { sand, ink, clay, teak, brass, stone } from './masonry.js';
import { portPaint } from './trade.js';
import { roofPiece } from './ruins.js';
import { portModel } from './index.js';
import { fieldModel } from '../field/index.js';

const wrecks=new WeakMap();
const clamp=t=>Math.min(1,Math.max(0,t));
const crest=t=>4*t*(1-t);
export const fallSeconds=1.326;
function makeParts(o,game,low){
  const pack=portPaint(o.art?.split('/')[1])||[clay,brass,teak];
  const spec=portModel({...o,siege:{hp:16}},true,fieldModel(o,game,true));
  if(!spec)return;
  const [bake,w,h,k=1]=spec;
  const parts=[];
  if(!low){
    const mesh=new Mesh();
    mesh.coarse=2;
    bake(mesh);
    const src=mesh.buffer;
    const groups=Array.from({length:5},()=>[]);
    // One connected roof, then the four sides dropping a little later.
    // A fragment rotates round its own centre of mass, not the lot origin.
    for(let i=0;i<src.length;i+=27){
      const y=(src[i+1]+src[i+10]+src[i+19])*k/3;
      if(y<.194||y<h*.124)continue;
      const x=src[i]+src[i+9]+src[i+18],z=src[i+2]+src[i+11]+src[i+20];
      const key=y>h*.587?0:Math.abs(x)>Math.abs(z)?x>0?1:2:z>0?3:4;
      groups[key].push(i);
    }
    for(const [j,list] of groups.entries()){
      if(!list.length)continue;
      let x=0,y=0,z=0;
      const data=new Float32Array(list.length*27);
      for(const [n,i] of list.entries()){
        data.set(src.subarray(i,i+27),n*27);
        for(let a=i;a<i+27;a+=9){x+=src[a];y+=src[a+1];z+=src[a+2];}
      }
      const scale=k/(list.length*3);
      x*=scale;y*=scale;z*=scale;
      for(let u=0;u<data.length;u+=9){
        data[u]=data[u]*k-x;data[u+1]=data[u+1]*k-y;data[u+2]=data[u+2]*k-z;
      }
      parts.push({data,x,y,z,j});
    }
  }
  return {parts,pack,w,h,low,d:o.def.footprint?.[1]||1};
}
function fallingBeams(m,p,t){
  for(const {data,x,y,z,j} of p.parts){
    const u=clamp((t-j*.033)/(j===0?.65:.514));
    if(u>=1)continue;
    const fall=u*u;
    const lean=j===0?1:j%2?1:-1;
    const s=1-clamp((u-.684)/.316)**2;
    const dx=x*(1+.106*fall)-.075*fall;
    const dz=z*(1+.119*fall)+.081*fall;
    m.group(dx,y*(1-fall)+.084*fall,dz,.094*lean*u,()=>m.append(data),
      s,(j===0?.27:j>2?.713:.183)*lean*fall,(j===0?.174:j<3?.54:.114)*lean*fall);
  }
}
function debris(m,p,t){
  const {w,d,h,low,pack:[tile,trim,frame]}=p;
  const r=Math.min(1,w*.737);
  const count=low?5:18;
  for(let i=0;i<count;i++){
    const a=i*2.393,b=i%5;
    const delay=low?.022:i<3?.01:.178+.054*(i%6);
    const u=(t-delay)/(.574+.084*b);
    if(u<0||u>1)continue;
    const sin=Math.sin(a),cos=Math.cos(a);
    const arc=clamp(u/.706),hop=clamp((u-.706)/.294);
    const dx=(w*.218+(.369+.119*b)*r*(arc+.171*hop))*sin;
    const dz=(Math.min(d,w)*.232+.742*r*(arc+.167*hop))*cos;
    const release=h*(i<3?.763:.326+.06*(i%3));
    const height=release*(1-arc*arc)+(.131+.068*b)*r*crest(arc)+.124*r*crest(hop);
    const scale=Math.max(0,1-clamp((u-.707)/.293)**2);
    m.group(dx,.094*r+height,dz,a+arc*2.643,()=>{
      if(i===0&&w>2)roofPiece(m,tile,frame,low);
      else if(i===1||i===2){
        m.box(0,0,0,.119,.096,.696,frame);
        m.box(0,0,.199,.124,.121,.062,brass);
      } else m.box(0,0,0,.169+.05*b,.116,.15,[tile,stone,trim,ink,teak][b]);
    },r*scale*(i===0?.678:1),a+arc*4.328+hop*.814,cos*arc*3.155);
    if(low||i<3)continue;
    const q=clamp((t-.346-.024*b)/.798);
    const size=crest(q)*r*(.193+.048*(i%4));
    if(size>.014)m.ellipsoid(dx,.077+q*.481,dz,size,size*.71,size*.847,i%3?sand:0xd0af88,6,3);
  }
}
export function collapse(m,o,game,seconds,low=false) {
  if(seconds<0||seconds>=fallSeconds)return;
  let p=wrecks.get(o);
  if(!p||p.site!==o.siege){
    p=makeParts(o,game,low);
    if(!p)return;
    p.site=o.siege;wrecks.set(o,p);
  }
  if(!p.low)fallingBeams(m,p,seconds);
  debris(m,p,seconds);
}
export function worldCollapse(scene,o,x,y,z,cut){
  const site=o.siege;
  if(scene.calm||site?.hp!==0||site.fallenAt==null)return;
  const t=(scene.now-site.fallenAt)*.001;
  if(t<0||t>=fallSeconds){
    wrecks.delete(o);return;
  }
  const m=scene.covering(cut,scene.mesh);
  m.group(x,y,z,0,()=>collapse(m,o,scene.game,t,!!scene.game.lowFx));
}
