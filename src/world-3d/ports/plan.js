import { Mesh } from '../../preview-3d/mesh.js';
import { TERRAIN as T } from '../../data/terrain.js';
import { fallen } from '../places.js';
import { fieldModel } from '../field/index.js';
import { portModel } from './index.js';
import { condition } from './siege.js';

const palette={
  [T.GRASS]:[0x86bd71,0x83b76c], [T.DARKGRASS]:[0x5e995e,0x649e5f],
  [T.STONE]:[0xcfb596,0xd3ba9f], [T.WOOD]:[0xba8254,0xc08e60],
  [T.SAND]:[0xf1cd8f,0xffdb9c], [T.WATER]:[0x429cb1,0x47a4ad], [T.PATH]:[0xf0d29f,0xf5dbac],
};
const metal=0xf4bb57;
function district(s){
  const mesh=new Mesh();
  const {world,centre,place}=s;
  const w=45,d=place.port?35:25;
  const bottom=place.port?17:12;
  const {x:ox,y:oy}=centre;
  mesh.block(0,-.613,0,w+.82,.396,d+.82,0x103f50,.141);
  mesh.block(0,-.398,0,w+.92,.091,d+.92,metal,.04);
  mesh.block(0,-.216,0,w+.733,.311,d+.733,0x24626b,.094);
  mesh.box(0,-.076,0,w+.24,.053,d+.24,metal);
  const face=(x,z,rx,rz,h,c)=>mesh.quad([x-rx,h,z-rz],[x-rx,h,z+rz],[x+rx,h,z+rz],[x+rx,h,z-rz],c);
  for(let j=-bottom;j<=bottom;j++)for(let i=-22;i<=22;i++){
    const tile=world.terrainAt(ox+i,oy+j);
    const cols=palette[tile]||palette[T.GRASS];
    const alt=(i+j)&1;
    face(i,j,.502,.502,0,cols[alt]);
    if(tile===T.WOOD)face(i,j+.44,.499,.034,.011,0x925f46);
    else if(tile===T.STONE)face(i+.457,j,.029,.499,.011,0xbba789);
    else if(tile===T.PATH&&!(i%3)&&j===0)face(i,j,.43,.057,.017,0xfff6d6);
    else if(tile===T.WATER&&(i*97+j*37)%5===0)face(i,j,.356,.036,.013,0xa8e2da);
  }
  for(const side of [-1,1]){
    for(let j=-bottom;j<=bottom;j+=2)face(side*22.69,j,.091,.039,.011,metal);
    for(let i=-22;i<=22;i+=2)face(i,side*(bottom+.696),.041,.094,.013,metal);
  }
  return {data:mesh.buffer.slice(),w,d};
}
function lot(game,row){
  const o=row.site;
  const stage=condition(o.siege?.hp??100);
  const rebuilding=!!o.siege?.rebuilding;
  if(row.piece?.stage===stage&&row.piece.rebuilding===rebuilding)return row.piece;
  const m=new Mesh();m.coarse=2;
  const plan=portModel(o,true,fieldModel(o,game,true));
  const [w,d]=o.def.footprint||[1,1];
  if(plan)m.group(0,0,0,0,()=>plan[0](m),plan[3]||1);
  else if(stage===4)fallen(m,w,d,rebuilding);
  else m.block(0,.274,0,w*.91,.548,d*.918,0xf2b079);
  // The atlas is opened across short intervals. Only cache the current
  // damage band of a lot and let it go with the window.
  let h=0;
  for(let i=1;i<m.count*9;i+=9)h=Math.max(h,m.data[i]);
  return row.piece={stage,rebuilding,h,w,d,data:m.buffer.slice()};
}
function frameLot(m,x,z,w,d,c){
  for(const i of [-1,1])for(const j of [-1,1]){
    const a=x+i*(w*.5+.173),b=z+j*(d*.5+.173);
    const length=Math.min(.837,.368*w);
    for(const [height,thickness,paint] of [[.082,.102,0x343145],[.189,.071,c]]){
      m.rod(a,height,b,a-i*length,height,b,thickness,paint,5);
      m.rod(a,height,b,a,height,b-j*length,thickness,paint,5);
    }
  }
}
function post(m,x,z,y,paint,chosen){
  m.frustum(x,.139,z,.59,.531,.218,0x233646,8);
  m.frustum(x,.287,z,.521,.49,.105,paint,8);
  m.rod(x,.33,z,x,y,z,.084,0x203748,6);
  m.ellipsoid(x,y,z,.326,.376,.326,paint,8,4);
  if(chosen)m.frustum(x,y+.541,z,.037,.381,.475,metal,6);
}
const selectColour=0xffda59;
const colours={player:0x22dec1,foe:0xff5642,guard:0xe16b3e,reserve:0xe24942,resident:0xa384fa,
  post:0xffaa45,objective:0x94ee69};
function operator(m,n,x,z,chosen){
  const p=colours[n.kind]||0x9ce1ce;
  if(n.kind==='player'||n.kind==='objective'){
    m.frustum(x,.112,z,.754,.702,.201,0x236e70,8);
    m.frustum(x,.266,z,.682,.54,.176,p,8);
    m.frustum(x,.692,z,.338,.271,.689,0xfff9df,7);
    m.ellipsoid(x,1.206,z,.476,.476,.476,p,9,5);
  }else post(m,x,z,1.186,p,chosen);
}
export function plan(game,m,s,time,yaw,tilt,width,height){
  const {w,d,data}=s.district??=district(s);
  const topdown=Math.max(.663,Math.min(1.449,tilt));
  const a=Math.cos(yaw),b=Math.sin(yaw),v=Math.sin(topdown),c=Math.cos(topdown);
  const right=[a,0,b],up=[v*b,c,-v*a],forward=[b*c,-v,-a*c];
  const xSpan=Math.abs(a)*w+Math.abs(b)*d+2;
  const ySpan=v*(Math.abs(a)*d+Math.abs(b)*w)+c*4+2.91;
  const selected=s.selected,near=selected&&s.close;
  const focal=Math.min(width/xSpan,height/ySpan)*(near?2.37:1);
  const ox=near?selected.x-s.centre.x:0,oz=near?selected.z-s.centre.y:0;
  const eye=[ox-forward[0]*26,1.342-forward[1]*26,oz-forward[2]*26];
  const pins=s.pins??=[];
  pins.length=0;
  const pin=(row,x,y,z)=>{
    const rx=x-ox,rz=z-oz;
    const u=.5+(a*rx+b*rz)*focal/width;
    const t=.5-(up[0]*rx+c*(y-1.342)+up[2]*rz)*focal/height;
    pins.push({u,t,row,height:y});
  };
  m.append(data);
  s.floor=m.count;
  for(const row of s.rows){
    if(row.hidden)continue;
    const x=row.x-s.centre.x,z=row.z-s.centre.y;
    const chosen=s.selected===row;
    if(row.site){
      const o=lot(game,row);
      m.group(x,.049,z,0,()=>m.append(o.data));
      if(chosen)frameLot(m,x,z,o.w,o.d,selectColour);
      pin(row,x,o.h*.58,z);
    }else{
      operator(m,row,x,z,chosen);
      pin(row,x,1.65,z);
    }
  }
  s.actorsEnd=m.count;
  s.edge=Math.min(1.61,height*.0029);
  s.factor=focal/width;
  return {parallelView:true,width,height,focal,right,up,forward,eye};
}
