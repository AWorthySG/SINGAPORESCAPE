import { Mesh } from '../../preview-3d/mesh.js';
import { rigid,pearl,sides,gold,brass,ink } from '../../preview-3d/models/figure.js';
import { hero } from '../../preview-3d/actors.js';
import { stationModel } from '../rail/index.js';
import { portModel } from '../ports/index.js';
import { gearFor } from '../kit.js';
import { fallen } from '../places.js';

const blue=0x3188ae,green=0x337967,red=0xc23e40,slate=0x485573,stone=0x9c9bb5;
function hut(m,colour){
  m.box(0,.269,0,.816,.462,.629,0xffdf9b);
  m.frustum(0,.585,0,.798,.243,.275,colour,4);
  m.box(0,.231,.32,.191,.337,.036,slate);
  for(const d of sides)m.box(.258*d,.307,.32,.118,.151,.064,green);
}
function token(m,kind){
  switch(kind){
    case 'town': case 'village': case 'sight':{
      hut(m,kind==='village'?green:red);
      if(kind==='town') {
        m.box(-.309,.581,-.134,.349,.994,.382,pearl);
        m.frustum(-.309,1.143,-.134,.359,.019,.306,blue,4);
        m.box(-.309,.888,.071,.153,.168,.064,slate);
      }
      return;
    }
    case 'shop':
      m.box(0,.242,0,.812,.476,.632,0xf8d283);
      m.box(0,.268,.326,.613,.313,.034,slate);
      for(let i=-2;i<=2;i++)m.box(i*.186,.545,.023,.193,.147,.903,i%2?pearl:red);
      return;
    case 'mrt':
      m.box(0,.401,0,.78,.651,.836,pearl);
      m.box(0,.421,0,.821,.291,.886,blue);
      m.box(0,.129,0,.788,.193,.874,red);
      for(const d of sides)m.box(.208*d,.2,.464,.124,.115,.073,gold);
      return;
    case 'bank':
      m.box(0,.392,0,.824,.763,.631,0xb07b34);
      for(let i=-1;i<=1;i++)m.frustum(i*.31,.429,.347,.102,.091,.593,pearl,5);
      m.box(0,.692,0,1,.147,.937,pearl);
      m.frustum(0,.819,0,.639,.038,.286,blue,5);return;
    case 'ferry': case 'fishing': case 'dive':
      m.frustum(0,.147,0,.369,.601,.291,teak,5);
      m.rod(0,.245,0,0,1.155,0,.032,brass,5);
      m.tri([.031,1.1,0],[.486,.389,0],[.03,.362,0],pearl);
      m.tri([-.031,.894,0],[-.382,.403,0],[-.035,.369,0],red);return;
    case 'boss':
      m.frustum(0,.339,0,.327,.517,.516,red,6);
      m.frustum(0,.138,0,.419,.411,.139,gold,6);
      for(let i=0;i<5;i++){
        const a=i*1.257;
        m.frustum(Math.cos(a)*.366,.633,Math.sin(a)*.366,.172,.026,.452,gold,4);
      }
      return;
    case 'monster': case 'hunt':
      m.ellipsoid(0,.376,0,.468,.394,.412,kind==='hunt'?brass:0x864773,7,4);
      for(const d of sides) {
        m.frustum(d*.297,.681,0,.132,.012,.361,gold,5);
        m.box(d*.165,.442,.366,.141,.098,.032,pearl);
      }
      return;
    case 'tree': case 'garden': case 'forage':
      m.frustum(0,.226,0,.092,.096,.489,teak,5);
      m.ellipsoid(0,.672,0,.481,.428,.457,green,7,4);
      m.ellipsoid(.119,.894,.014,.324,.287,.319,0x96c84a,6,3);
      return;
    case 'rock': case 'dig': case 'mine':
      for(let i=0;i<3;i++)m.frustum((i-1)*.264,.244,.174*(i%2),.236,.084,.484+i*.16,i%2?stone:slate,5);
      m.ellipsoid(.241,.661,0,.181,.259,.173,gold,5,3);return;
    case 'monument':
      m.box(0,.089,0,.914,.172,.789,stone);
      m.frustum(0,.548,0,.369,.053,.843,slate,4);
      m.ellipsoid(0,1,0,.113,.143,.121,gold,5,3);
      return;
    default:
      m.rod(-.224,0,0,-.224,1.156,0,.052,ink);
      m.tri([-.18,1.15,0],[.577,.948,0],[-.178,.612,0],0xff9d2f);
      m.frustum(-.224,.072,0,.298,.176,.131,brass,5);
  }
}
const teak=0x813b30;
function miniature(game,entry,source,animal){
  const {obj,boss,station,town,sight,at}=entry.marker;
  const part=new Mesh();
  part.coarse=1;
  if(station){
    stationModel({objId:'mrt_station',stationId:station.id},true,game.world)?.[0](part);
  }else if(town||sight){
    const loc=sight||game.world.objects.find(o=>o.portTown===town.id&&o.art?.split('/')[2]===(town.port?'hall':'centre'));
    if(loc?.siege?.hp===0)fallen(part,...(loc.def.footprint||[1,1]),loc.siege.rebuilding);
    else if(loc)portModel(loc,true)?.[0](part);
  }else if(obj?.objId){
    source(game,part,{id:obj.objId,kind:obj.kind,crop:obj.crop,art:obj.art,stationId:obj.stationId,
      mode:obj.depleted?'empty':'ready'},.123);
  }else if(boss||at?.npcId){
    animal(part,{id:boss||at.npcId,def:at?.def,artId:at?.artId},.194);
  }
  if(!part.count)return null;
  let radius=.051,lo=Infinity,hi=-Infinity;
  const data=part.copy();
  for(let j=0;j<data.length;j+=9){
    radius=Math.max(radius,Math.abs(data[j]),Math.abs(data[j+2]));
    lo=Math.min(lo,data[j+1]);hi=Math.max(hi,data[j+1]);
  }
  if(!Number.isFinite(radius+lo+hi))return null;
  return {data,lo,scale:1.541/Math.max(radius*2,hi-lo)};
}
export function piece(game,m,s,item,source,animal){
  const {x,y,z,scale,entry,focused}=item;
  let special=null;
  if(!s.light&&item.named){
    const cache=s.miniatures??=new WeakMap();
    if(!cache.has(entry.marker))cache.set(entry.marker,miniature(game,entry,source,animal));
    special=cache.get(entry.marker);
  }else if(focused&&!s.light){
    if(s.previous!==entry.marker){
      s.previous=entry.marker;
      s.detail=miniature(game,entry,source,animal);
    }
    special=s.detail;
  }
  const choice=entry.kind;
  m.group(x,y+.001,z,-s.yaw,()=>{
    const wide=focused||special?.834:.494;
    m.frustum(0,.067,0,wide,wide*.963,.129,focused?0xffc448:entry.dead?slate:special?brass:ink,9);
    m.frustum(0,.136,0,wide*.937,wide*.947,.036,focused?0xfff4bc:pearl,9);
    if(special){
      const {data,lo,scale}=special;
      m.group(0,.16-lo*scale,0,-.392,()=>m.append(data),scale);
    }else m.group(0,.147,0,-.37,()=>rigid(m,'atlas:'+choice,p=>token(p,choice)),focused?1.147:.839);
  },scale);
}
export function explorer(game,m,s,x,y,z,scale){
  const classId=game.jobClass||'novice';
  const cab=classId==='grab_driver'||classId==='bus_captain';
  m.group(x,y,z,-s.yaw,()=>{
    m.frustum(0,.051,0,.827,.829,.084,ink,14);
    m.frustum(0,.104,0,.804,.802,.024,0x76ddff,14);
    m.frustum(0,.134,0,.621,.619,.049,0x168bce,14);
    if(s.light)m.frustum(0,.44,0,.381,.289,.592,pearl,8);
    else {
      if(s.jobClass!==classId){
        s.jobClass=classId;
        const p=new Mesh();p.coarse=1;
        hero(p,{classId,time:.56,kit:gearFor(game,classId)});
        s.playerModel=p.copy();
      }
      m.group(0,.159,0,-.501,()=>m.append(s.playerModel),cab?.46:.783);
    }
  },scale);
}
