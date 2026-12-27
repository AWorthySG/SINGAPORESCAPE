import {fieldArt,paintSite} from '../../paint/field.js';
import {portRock} from './seams.js';
import {mineral} from './palette.js';
import {toe,trough,oreBand} from './matrix.js';
import {prisms,cubes,facet} from './crystals.js';
import {slices,tablets,meteor} from './lodes.js';
const cuts={vein:oreBand,prism:prisms,cubes,tablet:tablets,facet,slice:slices,
  meteor,fissure:meteor,strata:trough,bank:trough};

export function outcrop(m,o,lod){
  return paintSite(m,o,()=>deposit(m,o,lod));
}
function deposit(m,o,lod){
  const t=mineral(o.worldEvent?'meteorite':o.objId);
  if(!o.depleted&&fieldArt(o).startsWith('port_'))return portRock(m,t,lod);
  toe(m,t,lod,o.depleted);
  if(!o.depleted)cuts[t.form](m,t,lod);
}
export function rockHeight(o){
  return o.depleted?.228:mineral(o.worldEvent?'meteorite':o.objId).h;
}
