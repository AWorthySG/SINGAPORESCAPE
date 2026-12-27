// Thumbnails on the atlas, solid neighbourhoods in the playable view.
// The district generator owns their placement and approach road names.
import { landscape } from '../../preview-3d/landscape.js';
import { estates,streetName } from './estates.js';
import { attractions } from './attractions.js';
import { districtModels } from './districts.js';

import { highStreet } from '../precincts/hawkers.js';
import { residential } from '../precincts/residential.js';
import { retail } from '../precincts/malls.js';
import { parkLandmarks } from '../precincts/reserves.js';
import { waterways } from '../precincts/waterways.js';
import { works,ports } from '../precincts/industry.js';
import { arenas } from '../precincts/arenas.js';
import { history } from '../precincts/history.js';
import { civic,towers,campuses } from '../precincts/skyline.js';

const landmarks={...campuses,...civic,...towers,...history,...arenas,...works,...ports,...waterways,...parkLandmarks,...retail,...residential,...highStreet};
const designs={...estates,...attractions,...districtModels};
const ready=new Map();

export function neighbourhood(o,lod) {
  const street=o.streetName,key=street?'street/'+street:o.design?.illustration;
  if(!key)return null;
  const cache='neighbourhood/'+key+'/'+Number(lod);
  if(ready.has(cache))return ready.get(cache);
  const design=street?[(m,l)=>streetName(m,street,l),2.175,1.575]:key.startsWith('landmark-')?landmarks[key.slice(9)]:designs[key];
  if(!design)return null;
  const [draw,w,h,s=1,motion]=design;
  const model=[m=>landscape(m,'town',()=>{
    draw(m,lod);
    if(lod&&motion)motion(m,0);
  }),w,h,s,cache,lod?null:motion];
  ready.set(cache,model);
  return model;
}
