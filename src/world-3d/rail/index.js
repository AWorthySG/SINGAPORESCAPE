import { landscape } from '../../preview-3d/landscape.js';
import { ENTRANCES } from '../../render/rail/entrances.js';
import { RAIL_BY_ID, RAIL_BY_NAME, MRT_LINES, MRT_STATION_SIGNS, STATION_BY_ID } from '../../data/transport.js';
import { seedOf, pigment } from '../groves.js';
import { identity } from './identity.js';
import { pavilion, street } from './concourse.js';
import { annex, platform, train } from './platform.js';

// Island links are fictional destinations with their own appearance. Older
// island saves also have stops identified by district rather than MRT name.
const links={
  kampong_glam:['portal','gable','#21877c','#ffcf7a','arches','ceramic'],
  bukit_timah:['pavilion','green','#65895c','#dbdbc8','columns','skylight'],
  macritchie:['pavilion','sail','#4d8fa5','#ecd7ad','trees','steel'],
  sungei_buloh:['pavilion','gable','#739679','#d8b57b','beams','canopy'],
  jurong:['viaduct','barrel','#4b948c','#ccb393','mall','linkway'],
  changi:['portal','wing','#4998b3','#e1eef1','glass','signs'],
  punggol:['pavilion','wave','#428a84','#e6c692','stair','palms'],
  kranji:['building','gable','#b55938','#e4cc9d','brick','trees'],
  mandai:['pavilion','green','#44825e','#ccad85','garden','stair'],
  tuas:['viaduct','flat','#426487','#d7dccd','steel','louvers'],
  temasek:['building','arch','#88584c','#e2a270','stone','arches'],
  transit_road:['portal','folded','#536d49','#f0dbb7','stair','signs'],
  sentosa:['viaduct','wing','#57acb9','#fff0c4','palms','steel'],
  coney:['pavilion','green','#539051','#d4ba88','garden','beams'],
  pulau_ubin:['pavilion','gable','#ab4d32','#e7b769','palms','brick'],
  southern_islands:['pavilion','sail','#3897ad','#ecf2ef','palms','glass'],
  celestial_peaks:['pavilion','dome','#8589bd','#eee2bc','stars','columns'],
  rift_outpost:['building','arch','#524379','#b6aacd','fins','steel']
};
const rise={arch:.609,barrel:.45,dome:.46,wing:.445,green:.32,wave:.42,
  gable:.462,sail:.67,slope:.53,folded:.32,stepped:.37};
const passBy={'train-north':'NS','train-east':'EW','train-jurong':'JS'};
const models=new Map();

function entrance(key,passing,lod,local) {
  const sign=!local&&MRT_STATION_SIGNS[key];
  const stop=RAIL_BY_ID.get(key)||RAIL_BY_NAME.get(sign?.name);
  const id=stop?.id||key;
  const [kind,roof,finish,body,a,b]=passing?
    ['passing','flat','#437c9b','#a7acb5','columns','track']:
    ENTRANCES[id]||links[id]||['pavilion','flat','#498193','#ffebbc','glass','signs'];
  const preview=!!stop?.preview||kind==='preview';
  const lines=(sign?.badges||[]).map(({colour})=>pigment(colour));
  const line=lines[0]||pigment(MRT_LINES[passing||STATION_BY_ID[key]?.line]?.colour,0x337490);
  const has=tag=>tag===a||tag===b;
  const p={id,sign,kind,roof,top:pigment(finish),wall:pigment(body),lines,line,has,lod,preview,seed:seedOf(id)};
  const up=kind==='viaduct'||kind==='cutting'||!!passing;
  const motion=up&&!lod&&!preview?(m,t)=>train(m,p,t):null;
  const crest=(up?kind==='cutting'?1.65:2.102:kind==='building'?1.59:1.47)+(rise[roof]||.117);
  const h=Math.max(crest,id==='raffles_place'||id==='changi_airport'?2.265:id==='ang_mo_kio'?2.76:id==='mayflower'?2.016:0,has('towers')?2.991:id==='ang_mo_kio'?2.59:
    kind==='integrated'||has('mall')||has('shops')?2.168:has('lift')||id==='stadium'?2:1.33);
  const build=m=>landscape(m,'rail',()=>{
    if(!passing)annex(m,p);
    if(up)platform(m,p);
    else pavilion(m,p);
    if(!passing){ street(m,p); identity(m,p); }
  });
  return [build,passing?2.506:up?3.502:3.228,passing?1.013:h,passing?.699:1,'station/'+key+'/'+Number(lod)+'/'+Number(local),motion];
}

export function stationModel(o,lod,world) {
  const illustration=o.design?.illustration,passing=passBy[illustration];
  if(!passing&&o.objId!=='mrt_station')return null;
  const key=passing?illustration:o.stationId||'local';
  const local=!!(!passing&&world?.station?.(key)?.localLink);
  const cache=key+Number(lod)+Number(local);
  if(!models.has(cache))models.set(cache,entrance(key,passing,lod,local));
  return models.get(cache);
}
