import {movingPaper} from './folds.js';
import {collection} from './collections.js';
import {removableLid} from './pottery.js';
import {canDisplayItem} from '../replica.js';

const labels={
  fibre:'Fibre',paper:'Paper',pottery:'Ceramic',herb:'Plant',pick:'Harvest',
  filling:'Filling',spice:'Spice',kopi:'Kopi',tea:'Tea',kueh:'Kueh',
  ornament:'Ornament',ceramic:'Ceramic',gift:'Parcel',drink:'Drink',treat:'Treat',
};
export function itemSeries(id) {
  const line=collection(id);
  const piece=(key,role)=>({id:key,label:labels[role],open:removableLid(key),motion:movingPaper(key)});
  if(!line)return removableLid(id)?{pieces:[piece(id,'pottery')]}:null;
  const title=({lantern:'Lantern Market',monsoon:'Monsoon',christmas:'Star of Orchard Road'})[line.series];
  const pieces=[];
  for(const [role,key] of Object.entries(line.def)){
    if(!Object.hasOwn(labels,role)||typeof key!=='string'||!canDisplayItem(key))continue;
    pieces.push(piece(key,role));
  }
  return pieces.some(x=>x.id===id)?{title,pieces}:null;
}
