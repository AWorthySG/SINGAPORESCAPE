import { fieldArt,paintSite } from './paint/field.js';
import { stump } from '../preview-3d/garden.js';
import { plant } from '../preview-3d/models/groves/index.js';
import { habit,originalSpecies } from '../preview-3d/models/groves/species.js';
// Field silhouettes based on the resource illustrations. Different habits
// (buttress roots, hanging fronds, fans, culms, tiers of horizontal branches)
// make a grove readable from the side, from behind and from overhead.

export function seedOf(key) {
  let a=27;
  for (const c of key) a=(Math.imul(a,31)+c.charCodeAt(0))|0;
  return a>>>0;
}
export function pigment(hex,fallback=0xb9b6bd) {
  return typeof hex==='string'&&/^#[\da-f]{6}$/i.test(hex)?parseInt(hex.slice(1),16):fallback;
}
export const growth=habit;
export const grove=plant;
export function treeModel(m,o,far,key=growthKey(o)) {
  return paintSite(m,o,()=>o.depleted?stump(m,key,fieldArt(o)):plant(m,key,far));
}

export {outcrop} from './field/minerals/index.js';

export {shoal} from './waters.js';

export function growthKey(o) {
  if(o.art==='obj-leaning_palm')return 'leaning_palm';
  if(o.art?.startsWith('overseas/worksites/')){
    const regional='port_'+o.art.slice(19);
    if(originalSpecies(regional))return regional;
  }else if(o.worldEvent&&!o.weatherSite)return 'ancient';
  if(o.art?.includes('palm'))return o.art.includes('nipa')?'nipa_palm':o.art.includes('coconut')?'coconut_palm':'palm';
  if(originalSpecies(o.objId)||o.objId.includes('trumpet'))return o.objId;
  return o.def.borrow||o.objId;
}
