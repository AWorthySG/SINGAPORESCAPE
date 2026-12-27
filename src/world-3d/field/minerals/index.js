import {mineral} from './palette.js';
import {toe,trough,oreBand} from './matrix.js';
import {prisms,cubes,facet} from './crystals.js';
import {slices,tablets,meteor} from './lodes.js';
const cuts={vein:oreBand,prism:prisms,cubes,tablet:tablets,facet,slice:slices,
  meteor,fissure:meteor,strata:trough,bank:trough};

export function outcrop(m,o,lod){
  const t=mineral(o.objId);
  toe(m,t,lod,o.depleted);
  if(!o.depleted)cuts[t.form](m,t,lod);
}
export function rockHeight(o){
  return o.depleted?.228:mineral(o.objId).h;
}
