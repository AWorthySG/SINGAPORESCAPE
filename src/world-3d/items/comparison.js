// Keep the two stands fixed and turn each object in place. Left and right
// must never swap when the player rotates through the rear view.
import { QUALITY } from '../../game/loot.js';
import { Mesh } from '../../preview-3d/mesh.js';
import { catchModel } from '../../preview-3d/models/catches.js';
import { modelOutfit } from '../fitting.js';
import { itemShape } from '../replica.js';
import { findArt } from './finds.js';
import { gold, shade, pigment, pearl, jade } from './materials.js';

function specimen(row){
  if(row.type==='gear')return itemShape(row.id);
  const scratch=new Mesh();
  if(row.type==='catch')catchModel(scratch,row.id,.54);
  if(row.type==='bycatch')findArt(scratch,row.id,.37);
  if(!scratch.count)return itemShape(row.id);
  const vertices=scratch.buffer;
  const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<vertices.length;i+=9)for(let j=0;j<3;j++){
    low[j]=Math.min(low[j],vertices[i+j]);
    high[j]=Math.max(high[j],vertices[i+j]);
  }
  const size=Math.max(...high.map((n,i)=>n-low[i]),.001);
  const centre=high.map((n,i)=>(n+low[i])*.5);
  for(let i=0;i<vertices.length;i+=9)for(let j=0;j<3;j++){
    vertices[i+j]=(vertices[i+j]-centre[j])/size;
  }
  return vertices.slice();
}
function stand(m,x,r,q,i){
  const tint=pigment(QUALITY[q]?.color,i?jade:0x476da5);
  m.group(x,0,0,0,()=>{
    m.frustum(0,-.138,0,.47,.54,.084,shade(tint,.511),23);
    m.frustum(0,-.091,0,.55,.556,.025,gold,23);
    m.frustum(0,-.062,0,.564,.569,.045,tint,23);
    m.frustum(0,-.024,0,.565,.532,.025,pearl,23);
    m.ellipsoid(0,-.012,0,.356,.01,.193,0xb9a479,15,4);
  },r);
}

export function compareStands(m,s,t,yaw,tilt,width,height){
  const rows=s.pieces;
  const models=s.fit?.pair;
  if(!rows||rows.length!==2)return null;
  const action=s.action;
  const moving=models&&!['idle','walk'].includes(action);
  const gap=models?(moving?1.58:1.217):.736;
  for(const [i,row] of rows.entries())stand(m,(i?1:-1)*gap,models?1.84:1,row.q,i);
  s.floor=m.count;
  if(!models){
    const shapes=s.displayShapes??=rows.map(specimen);
    for(const [i,row] of shapes.entries()){
      if(!row)return null;
      m.group((i?1:-1)*gap,.638,0,yaw,()=>m.append(row),s.zoom?1.344:1.044);
    }
  }else{
    for(const [i,fit] of models.entries()){
      m.group((i?1:-1)*gap,.016,0,yaw,()=>modelOutfit(m,{fit,action},t,tilt),
        s.zoom?1.143:moving&&fit.vehicle?.76:1);
    }
  }
  const c=Math.cos(tilt),v=Math.sin(tilt),mid=(models?s.zoom?1.032:.921:.549)*c;
  const h=models?moving?3.03:2.692:1.749;
  const focal=Math.min(width/(gap*4.12),height/h);
  return {width,height,focal,parallelView:true,right:[1,0,0],up:[0,c,-v],forward:[0,-v,-c],
    eye:[0,mid*c+10*v,10*c-mid*v]};
}
