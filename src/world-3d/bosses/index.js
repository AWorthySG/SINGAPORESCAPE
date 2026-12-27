import { sanctumBosses } from './sanctum.js';
import { crossingsBosses } from './crossings.js';
import { outpostsBosses } from './outposts.js';
import { folkloreBosses } from './folklore.js';
import { lordsBosses } from './lords.js';
import { foundryBosses } from './foundry.js';
import { woodlandBosses } from './woodland.js';
import { marshBosses } from './marsh.js';
import { pelagicBosses } from './pelagic.js';
import { serpentsBosses } from './serpents.js';
import { armourBosses } from './armour.js';
import { plumageBosses } from './plumage.js';
import { orchardBosses } from './orchard.js';
import { prideBosses } from './pride.js';
// The six named lair bosses use the same family IDs as common animals.
// Always choose the boss's own model by NPC ID before applying a family.
const models={
  ...crossingsBosses,
  ...outpostsBosses,
  ...folkloreBosses,
  ...lordsBosses,
  ...foundryBosses,
  ...woodlandBosses,
  ...marshBosses,
  ...pelagicBosses,
  ...serpentsBosses,
  ...armourBosses,
  ...plumageBosses,
  ...orchardBosses,
  ...prideBosses,
  ...sanctumBosses,
};
// An illustrated lair variant needs an independent draw-cache identity
// while sharing the timing, joint numbers and gait of the resident boss.
for(const family of ['jago_rooster_king','kranji_buffalo_king','mangrove_hydra','todak_king',
  'tuas_crane_colossus','ubin_stone_frog']){
  models['lair_'+family]={...models[family],family};
}
for (const [key,model] of Object.entries(models)) model.key=key;
export function bossModel(id) {
  return id&&Object.hasOwn(models,id)?models[id]:null;
}
