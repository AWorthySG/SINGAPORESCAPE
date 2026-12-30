import {surface,finish as F} from '../../preview-3d/surfaces.js';
import {piping} from '../../preview-3d/modelling.js';
import {riffles,reel,bobber,liftNet} from './ripples.js';
import {banks} from './banks.js';
import {fieldArt,paintSite} from '../paint/field.js';
import {wood,cedar,jute,red,slate,gold,silver,pearl,pink,ink,blossom,badge,rosette,sides} from './details.js';

// Only the school orbits. Keep the peg, net and line planted at the bank.
function waterline(m,o,lod){
  const art=fieldArt(o),type=o.def?.art;
  riffles(m,o,art,lod);
  if(art?.startsWith('port_'))return;
  banks(m,art,lod);
  if(art==='event_fishing'){
    for(let i=0;i<4;i++){
      const a=i*1.571;
      m.group(.413*Math.sin(a),.219+.14*(i%2),.416*Math.cos(a),a,()=>badge(m,0,0,0,.084,i%2?pearl:gold,4));
    }
  }else if(type==='obj-arowana_pool'){
    for(let i=0;i<13;i++){
      m.ellipsoid(.486*Math.sin(i*.483),.039,.486*Math.cos(i*.483),.126,.091,.113,i%3?slate:0x938485,7,4);
    }
    m.ellipsoid(.094,.134,-.414,.184,.047,.171,0x6da033,8,4);
    for(const d of sides)rosette(m,.372*d,.116,-.287,.187,0x98b531,5);
    blossom(m,.094,.22,-.392,.152,pink);
    for(const d of sides)badge(m,d*.242,.114,.434,.081,gold,5);
  }else if(type==='obj-fishing_spot'){
    liftNet(m,lod);
  }else if(type==='obj-harpoon_spot'){
    m.rod(.445,.569,-.211,-.147,.158,.038,.033,wood,8);
    m.sweep([[-.111,.187,.026,.034,slate],[-.163,.158,.057,.063,silver],[-.279,.06,.118,.001,slate]],6);
    m.sweep([[.422,.548,-.211,.008,jute],[.545,.432,-.116,.009],[.365,.076,.217,.011]],5);
    m.ellipsoid(.365,.086,.217,.073,.074,.072,0xfd792b,8,5);
  }else{
    const sea=type==='obj-sea_rod_spot';
    const y=sea?.724:.541;
    if(sea){
      m.frustum(-.409,.195,-.152,.087,.074,.397,wood,9);
      for(const k of [.108,.165,.334])m.frustum(-.409,k,-.152,.102,.102,.037,jute,9);
    }
    const quay=art==='marina_reservoir'||art==='punggol_waterway';
    const base=sea?.303:quay?.098:.041;
    const rod=u=>[-.449+.801*u,base+(y-base)*(2.87*u-1.96*u*u),-.136+.178*u];
    surface(m,sea?F.zinc:F.cane,()=>{
      const row=Array.from({length:lod?7:16},(_,i)=>{
        const u=i/(lod?6:15);
        return [...rod(u),.036-.028*u,i<2?wood:sea?ink:cedar];
      });
      m.sweep(row,8,true);
      if(!lod)for(const t of [.128,.179,.399,.618,.801,.921]){
        m.rod(...rod(t),...rod(t+.023),.041-.028*t,sea?gold:jute,7);
      }
    });
    if(sea){
      const [x,y,z]=rod(.232);
      reel(m,x,y-.129,z,lod);
    }
    if(!lod&&m.coarse!==2)surface(m,F.zinc,()=>{
      // The line is threaded through lifted guides. Keep its last point
      // exactly on the tip used by the separate float and hanging line.
      const line=[];
      for(const t of [.179,.399,.618,.801,.921]){
        const [x,y,z]=rod(t),r=.018-.008*t;
        const q=y+.074-.037*t;
        m.rod(x-.012,y,z,x,q-r,z,.0047,slate,5);
        piping(m,u=>[x+r*.27*Math.sin(u*6.283),q+Math.cos(u*6.283)*r,z-Math.sin(u*6.283)*r],
          9,.0027,silver,4);
        line.push([x,q,z]);
      }
      line.push(rod(1));
      for(let i=1;i<line.length;i++)m.rod(...line[i-1],...line[i],.0022,0xe0e4d4,4);
      const start=rod(.123);
      if(sea){
        const [x,y,z]=rod(.232);
        m.rod(x,y-.076,z,...line[0],.0022,pearl,4);
      }
      else m.rod(...start,...line[0],.0022,pearl,4);
    });
    const tip=rod(1);
    bobber(m,tip[0],tip[2],tip[1],lod);
    if(!sea&&!lod)m.rod(...rod(.018),...rod(.081),.039,wood,8);
  }
}
export function bankHeight(o){
  const key=fieldArt(o);
  if(key?.startsWith('port_'))return .303;
  if(key==='event_fishing')return .467;
  return {'obj-fishing_spot':.427,'obj-sea_rod_spot':.748,'obj-arowana_pool':.381}[o.def.art]||.592;
}
export function fishBank(m,o,lod){
  if(!o.objId)return;
  paintSite(m,o,()=>waterline(m,o,lod));
}
