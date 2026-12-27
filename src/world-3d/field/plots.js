import { farmProgress } from '../../data/trades.js';
import { orchid } from '../life/orchids.js';
import { orchidStage } from '../../render/orchidart.js';
import { fieldForecast } from '../../game/fieldweather.js';
import { sides, pearl, wood, jade, lime, red, bed, rosette, seedOf } from './details.js';
import {fieldArt} from '../paint/field.js';
import {cultivar} from './cultivars.js';
import {sprays,blades} from './sprays.js';
import {orchard} from './orchards.js';
import {keepsake} from './lanternGarden.js';

function crops(m,id,seed,lod,ripe){
  const [form,c,detail]=cultivar(id);
  const plant={id,form,c,detail,seed};
  if(/^(pod|round|hair|thorn|bunch|berry|palm|melon|bell)$/.test(form))orchard(m,plant,lod,ripe);
  else sprays(m,plant,lod,ripe);
  if(ripe&&id.startsWith('lantern_'))keepsake(m,id,lod);
}

function herbBed(m,o,id,stage,lod) {
  const box=o.def.type==='farm'||o.def.type==='garden';
  const key=fieldArt(o),art=key.startsWith('port_')?key:id;
  const seed=seedOf(art);
  if (box) {
    bed(m,1.064,1.009);
    if (stage>=2) for (let i=-1;i<=1;i++) {
      m.ellipsoid(.249*i,.137,0,.119,.058,.386,i?0x864830:0x96583a,8,4);
    }
  }else{
    m.ellipsoid(0,.049,0,.508,.096,.444,key.startsWith('port_')?0x29634f:0x574124,10,4);
    if(stage>=2)blades(m,0,.093,0,.489,-.087,0x36741b,11,lod,.273);
    for(let i=0;i<(lod?4:9);i++){
      const a=i*2.399;
      m.ellipsoid(.42*Math.sin(a),.081,.38*Math.cos(a),.062,.043,.059,i%2?0xb78e5d:0x876849,6,3);
    }
  }
  const weathered=o.depleted||o.def.type==='raincap';
  if (stage<2) {
    for (let k=-1;k<=1;k++) {
      m.ellipsoid(k*.256,.143,0,.091,.042,.321,weathered?0x758446:0x96583a,7,4);
      if (stage>0) rosette(m,k*.256,.189,k%2*.152,.156,jade,4,.79);
    }
    return;
  }
  const scale=stage===2?.522:stage===3?.813:1;
  if (o.def.type==='raincap'||id==='lingzhi') {
    const shelf=id==='lingzhi';
    if(shelf)m.rod(-.36,.22,.127,.373,.205,-.075,.099,wood,8);
    for (let i=0;i<5;i++) {
      const a=i*2.4,h=(i===0?.374:.129+i%3*.054)*scale,x=i?.277*Math.sin(a):0,z=i?.262*Math.cos(a):0;
      const r=(i===0?.219:.143)*scale;
      m.frustum(x,h*.5+.108,z,.071,.039,h,pearl,7);
      if(shelf) {
        for(let j=0;j<3;j++)m.ellipsoid(x,h+.111+.024*j,z,r*(1-j*.119),.035,r*(.917-j*.159),[0xffbe63,0xcf4721,0x702727][j],10,4);
      }else{
        m.ellipsoid(x,h+.072,z,r,.066,r*.928,0xe6b877,9,4);
        m.ellipsoid(x,h+.091,z,r,r*.676,r*.913,red,9,6);
        for(const d of sides)m.ellipsoid(x+r*.47*d,h+.091+r*.51,z+r*.32,.026,.022,.027,pearl,6,3);
      }
    }
    return;
  }
  m.group(0,.144,0,(seed%5-2)*.056,()=>crops(m,art,seed,lod,stage===4),scale);
  if (!lod)for (const d of sides)rosette(m,d*.323,.159,.299,.132,d===1?lime:jade,4,.382);
}

// Explicit state keys keep a new crop, hybrid, or change in readiness from
// inheriting the previous occupant's GPU buffer.
export function plot(o,game,lod) {
  const t=o.def.type;
  if (t==='orchid') {
    const stage=orchidStage(o);
    return [m=>orchid(m,o,stage,lod),1.231,[.48,.908,1.353,1.574][stage],o.kind+'/'+stage];
  }
  const farm=t==='farm';
  const id=farm?o.crop||'soil':o.objId;
  let stage=o.depleted?0:4;
  if (farm) {
    const k=farmProgress(o);
    stage=!o.crop?0:k>=1?4:k>=.5?3:k>=.15?2:1;
  } else if (t==='raincap') {
    const forecast=fieldForecast(game.playMs);
    stage=forecast.damp&&game.lastRaincapSlot!==forecast.slot?4:0;
  }
  const h=t==='raincap'&&stage===4?.563:stage===4&&id.startsWith('lantern_')?1.049:[.188,.316,.538,.778,.991][stage];
  return [m=>herbBed(m,o,id,stage,lod),1.069,h,id+'/'+stage];
}
