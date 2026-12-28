import {Mesh} from '../../preview-3d/mesh.js';
import {kite} from '../../preview-3d/models/kite.js';
import {orchidStock} from '../life/orchids.js';
import {exhibit} from '../museum/gallery.js';
import {furnishing,furniturePiece} from '../city/decor.js';
import {menuItem,serveDish} from '../kitchen/menu.js';
import {seedOf,shade,teak} from './materials.js';

export function collectible(id,item) {
  if(item.artefact||id.startsWith('encrusted_'))return 'relic';
  if(item.kite)return 'kite';
  if(item.orchid)return 'orchid';
  if(furnishing(id))return 'furniture';
  if(menuItem(id))return 'dish';
  return null;
}

// Work on an isolated copy of the geometry, so soil on an uncleaned find
// can't tint the museum, a restored copy, or a nearby copy on the ground.
function encrusted(m,id) {
  const clean=new Mesh();
  if(!exhibit(clean,id.slice(10)))return;
  const s=seedOf(id),a=clean.modelView;
  const earth=[.463,.311,.222];
  let points=0;
  for(let j=0;j<a.length;j+=27){
    const x=a[j],y=a[j+1],z=a[j+2];
    const wet=Math.sin(16*x+9*y+s%10)+.738*Math.cos(11*z+7*y);
    if(wet<-.651)continue;
    const mix=wet>.452?.882:.571;
    for(let v=0;v<3;v++)for(let i=0;i<3;i++){
      const at=j+9*v+6+i;
      a[at]=a[at]*(1-mix)+earth[i]*(1+wet*.078)*mix;
    }
    if(wet>.131&&((s+j/27)%13===0)&&points++<29){
      const r=.019+.014*((s+j)%4);
      m.ellipsoid(x,y,z,r,r*.851,r*.796,shade(teak,1.093+wet*.166),6,3);
    }
  }
  m.append(a);
}
export function collected(m,id,item,kind){
  switch(kind) {
    case 'dish':return serveDish(m,id);
    case 'kite':return kite(m,id,0,.353,.39);
    case 'orchid':return orchidStock(m,item.orchid,id.endsWith('_seedling'));
    case 'furniture':return furniturePiece(m,id,1.103);
    case 'relic':return id.startsWith('encrusted_')?encrusted(m,id):exhibit(m,id);
  }
}
