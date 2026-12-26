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
  ...prideBosses,};
for (const [key,model] of Object.entries(models)) model.key=key;
export function bossModel(id) {
  return id&&Object.hasOwn(models,id)?models[id]:null;
}
