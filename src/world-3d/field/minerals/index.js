import {ridges} from './ridges.js';
import {fieldArt,paintSite} from '../../paint/field.js';
import {portRock,clayPlates} from './seams.js';
import {mineral} from './palette.js';
import {toe} from './matrix.js';
import {talus} from './exposures.js';
import {prisms,cubes,facet} from './crystals.js';
import {slices,tablets,meteor} from './lodes.js';
const cuts={prism:prisms,cubes,tablet:tablets,facet,slice:slices,meteor,strata:clayPlates};

export function outcrop(m,o,lod){
  return paintSite(m,o,()=>deposit(m,o,lod));
}
function deposit(m,o,lod){
  const t=mineral(o.worldEvent?'meteorite':o.objId);
  if(!o.depleted&&fieldArt(o).startsWith('port_'))return portRock(m,t,lod);
  toe(m,t,lod,o.depleted);
  if(o.depleted)return;
  talus(m,t,lod);
  if(!ridges(m,t,lod))(cuts[t.form]||tablets)(m,t,lod);
}
export function rockHeight(o){
  return o.depleted?.228:mineral(o.worldEvent?'meteorite':o.objId).h;
}
