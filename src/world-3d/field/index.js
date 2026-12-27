import { illustrate } from '../paint/field.js';
import { course } from './courses.js';
import { workshop } from './workshops.js';
import { reclaim } from './streets.js';
import { plot } from './plots.js';
import { husbandry } from './husbandry.js';
import { hunt } from './trails.js';
import { dive } from './reefs.js';
import { dig } from './excavation.js';

// A field model returns its static geometry, tap bounds, state key, and
// optional live motion. Only animate the nearest detailed instances.
export function fieldModel(o,game,lod) {
  return illustrate(o,site(o,game,lod));
}
function site(o,game,lod) {
  switch (o.def.type) {
    case 'forage': case 'garden': case 'farm': case 'orchid': case 'raincap':
      return plot(o,game,lod);
    case 'hive': case 'pen': case 'birdhook': case 'birdcorner': case 'orchidboard':
    case 'waupole': case 'kitefield': return husbandry(o,lod,game);
    case 'hunt': return hunt(o,lod);
    case 'reclaim': return reclaim(o,lod);
    case 'craft': case 'build': case 'herblore': case 'fletch': case 'waubench': case 'homebench':
    case 'restore': case 'tinker': case 'enchant': case 'saw': case 'fire': case 'range':
    case 'islandsite': case 'islandworkshop': return workshop(o,lod,game.player?.action?.obj===o);
    case 'agility': return course(o,lod);
    case 'dig': return dig(o,lod);
    case 'dive': return dive(o,lod);
  }
}
