import { ORDER_BY_ID } from '../../data/hawkering.js';
import { rigid, pearl } from './table.js';
import { hasBrew, drink } from './coffee.js';
import { hasSnack, snack } from './kueh.js';
import { hasRice, riceDish } from './rice.js';
import { isSoup, seafood } from './seafood.js';

export const menuItem=id=>!!ORDER_BY_ID[id];

export function serveDish(m,id) {
  if(!menuItem(id))return;
  rigid(m,'meal:'+id,part=>{
    if(hasBrew(id))drink(part,id);
    else if(hasSnack(id))snack(part,id);
    else if(hasRice(id))riceDish(part,id);
    else seafood(part,id);
  });
}

export function plateModel(m,s,t){
  serveDish(m,s.id);
  const soup=isSoup(s.id)||s.id==='laksa';
  const hot=soup||hasBrew(s.id)&&!s.id.endsWith('_tea');
  if(hot&&!s.still) {
    s.actorsEnd=m.count;
    const h=soup?.64:s.id==='teh_tarik'||['soya_kopi','cloud_kopi','pandan_kopi','vanilla_kopi'].includes(s.id)?1.097:.728;
    for(let i=0;i<3;i++){
      const u=(t*.537+i*.405)%1;
      const r=.009*Math.sin(u*Math.PI);
      const x=.089*(i-1)+.031*Math.sin(i*2.93+u*6);
      if(r>.002)m.ellipsoid(x,h+u*.316,-.027,r,r*3.1,r,pearl,5,3);
    }
  }else s.actorsEnd=m.count;
  s.edge=1.17;
}
