import { flats, hall, lighthouse, pavilion, stilt } from './city/districtCore.js';
import { anvil,smithy } from './field/smithy.js';
import { illustrate } from './paint/field.js';
import { mosque, shophouse, arch } from '../preview-3d/architecture.js';
import { lamp, planter, fountain, fountainSpray } from '../preview-3d/garden.js';
import { archway, mascot } from './city/gates.js';
import { marketplace } from './city/market.js';
import { street, streetFit } from './city/street.js';
import { plaza } from './city/plaza.js';
import { heritage } from './city/heritage.js';
import { parkModels } from './city/parks.js';
import { bayModels } from './city/bay.js';
import { shoreModel } from './city/shore.js';
import { shopModel } from './city/shops.js';
import { furniture } from './city/home.js';

import { shrine, table, vault } from './city/fixtures.js';

const teak=0x582f2b,red=0x9e3b39,stone=0xb3aba4,plaster=0xffcf89,brass=0xd8892c;
const sides=[-1,1];
const structures={
  golden_dome_hall:[mosque,4.32,3.45,.424],
  shophouse_row_mint:[m=>shophouse(m,0),2.98,3.44,.681],
  shophouse_row_peach:[m=>shophouse(m,1),2.98,3.44,.681],
  shophouse_row_butter:[m=>shophouse(m,2),2.98,3.44,.681],
  shophouse_row_lilac:[m=>shophouse(m,3),2.98,3.44,.681],
  hdb_block:[flats,3.96,4.72], lighthouse:[lighthouse,1.36,3.7],
  hawker_centre:[m=>hall(m,false),4,2.55],wet_market:[m=>hall(m,true),4,2.55],
  celestial_pavilion:[pavilion,2.85,3.4],stilt_house:[stilt,2.89,2.9],
  temasek_gate:[arch,3.96,3.4,.8],
  heritage_lamp:[lamp,.41,2.17,.801],
  bougainvillea_pot:[planter,1.167,.7,.655],kopitiam_table:[table,1,.862],
  bank_booth:[vault,1.126,1.54],shrine:[shrine,1.22,1.77],fountain:[fountain,3,1.66],
};
export function place(o,lod=false,game=null) {
  return illustrate(o,building(o,lod,game),true);
}
function building(o,lod,game) {
  const id=o.objId,t=o.def.type;
  const market=shoreModel(o,lod)||marketplace(o,lod,game);
  if(market)return market;
  if(t==='foodcounter')return shopModel(o,lod);
  if(id.startsWith('home_'))return furniture(o,game,lod);
  if(t==='gate'||t==='gate_shrine')return archway(id,game,lod);
  if(id==='mascot_statue')return [m=>mascot(m,lod),1.46,1.894,1,id+'/'+Number(lod)];
  const civic=bayModels[id]||parkModels[id]||heritage[id]||street[id]||plaza[id];
  if (civic){
    const [draw,w,h,s=1,move]=civic;
    const fit=street[id]&&streetFit(o,game?.world);
    const selected=fit?.[1]||draw,variant=id+'/'+Number(lod)+(fit?'/'+(fit[2]||'ns'):'');
    return [m=>{
      if(fit?.[0])m.group(0,0,0,fit[0],()=>selected(m,lod));
      else selected(m,lod);
      if(lod&&move)move(m,0);
    },w,h,s,variant,lod?null:move];
  }
  if(id==='fountain'&&!lod)return [fountain,3,1.66,1,id,fountainSpray];
  if (structures[id]) return structures[id];
  if (t==='anvil') return [anvil,1.36,.98];
  if (t==='furnace'||t==='kiln') return smithy(o,lod);
  return null;
}
export function fallen(m,w,d,rebuild) {
  m.box(0,.067,0,w-.111,.152,d-.13,0x85736e);
  for (let i=0;i<16;i++) {
    const x=.2*((i*7)%5-2)*w,z=.17*((i*3)%5-2)*d;
    m.group(x,.19+.056*(i%5),z,i,()=>m.block(0,0,0,.4+.138*(i%3),.24,.338,
      [teak,red,stone,wood,0x514347][i%5],.036),1,i*.32);
  }
  if (rebuild) for (const s of sides) {
    for (const u of sides) m.box(s*.409*w,1,u*.465*d,.093,2,.093,wood);
    for (const h of [.77,1.6]) m.box(0,h,s*.465*d,w*.922,.097,.138,plaster);
    m.rod(s*.409*w,0,s*.46*d,-s*.409*w,1.67,s*.46*d,.068,brass);
  }
}
