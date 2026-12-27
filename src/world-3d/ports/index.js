import { landscape } from '../../preview-3d/landscape.js';
import { wreckage } from './ruins.js';
import { condition, weather } from './siege.js';
import { counterModels } from './counters.js';
import { quarters } from './quarters.js';
import { portPaint, tradeModels } from './trade.js';
import { riau } from './riau.js';
import { malaya } from './malaya.js';

const ports=['johor_bahru','melaka','george_town','batam','tanjung_pinang','pekanbaru'];
export function portModel(o,lod,field=null) {
  if(!o.art?.startsWith('overseas/')) return;
  const [,town,role]=o.art.split('/');
  if(town==='worksites')return;
  const village=town.startsWith('village_');
  const index=ports.indexOf(town.replace('village_',''));
  const paint=portPaint(town);
  if(index<0||!paint)return;
  const p={town,role,lod,village,index,paint};
  const spec=(malaya[town]||riau[town])?.[role]||tradeModels[role]||counterModels[role]||quarters(role,village,index);
  if(!spec&&!field)return;
  const [draw,w,h,scale=1,motion]=spec||[field[0],field[1],field[2],1,field[4]];
  const stage=condition(o.siege?.hp??100);
  const cache=o.art+'/'+Number(lod)+'/'+stage+'/'+(field?.[3]||0);
  if(stage===4){
    const d=o.def.footprint?.[1]||1;
    const rebuilding=!!o.siege.rebuilding;
    const bake=m=>landscape(m,'town',()=>wreckage(m,p,draw,w,h,d,scale,rebuilding));
    return [bake,w,rebuilding?w>2?1.954:1.26:Math.max(.677,Math.min(1.79,h*.698)),1,cache+'/'+Number(rebuilding)];
  }
  const bake=m=>landscape(m,'town',()=>{
    const start=m.count;
    draw(m,p);
    if(!spec) {
      // Regional workbenches keep their moving tools. Finish the base and
      // side in the local materials without covering the working surface.
      m.box(0,.039,0,w*.832,.078,.689,paint[0]);
      m.box(0,.081,.359,w*.782,.048,.036,paint[1]);
    }
    if(stage)weather(m,start,w/scale,h/scale,stage);
    if(lod&&motion&&!field&&stage<3)motion(m,0);
  });
  return [bake,w,h,scale,cache,lod||stage>=3?null:motion];
}
