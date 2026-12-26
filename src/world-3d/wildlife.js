import { townModel } from './town/residents.js';
import { chicken, boar, guide } from '../preview-3d/actors.js';
import { pigment } from './groves.js';
import { shade, wing } from './creatures/shapes.js';
import { monkey, mammal, bird, bat } from './creatures/mammals.js';
import { slime, serpent, crab, swimmer, reptile, bug, jelly } from './creatures/wetland.js';
import { ghost, pitcher, brute } from './creatures/fantasy.js';

function dragon(m,p) {
  reptile(m,p);
  wing(m,.17,.404,-.169,.557,.519+.381*Math.sin(p.t*4),0xefad4b);
}
const species={};
function add(draw,w,h,ids) {
  for (const id of ids.split(' ')) species[id]={draw,w,h};
}
add(chicken,.72,.83,'chicken');
add(boar,1.21,.93,'wild_boar');
add(guide,.96,1.6,'guide');
add(mammal,.69,.78,'rat smooth_otter civet');
add(mammal,.83,1.06,'stray_dog wild_dog');
add(mammal,.86,1.44,'sambar_deer');
add(monkey,.91,1.071,'macaque');
add(slime,.919,.674,'swamp_slime');
add(serpent,.91,1.031,'king_cobra sea_snake reticulated_python');
add(crab,1.347,.781,'giant_crab mud_crab fiddler_crab kelong_crab');
add(bat,1.07,1.148,'fruit_bat vampire_bat flying_fox');
add(reptile,1.04,.756,'monitor_lizard komodo_dragon saltwater_crocodile sea_turtle');
add(bird,1.11,.942,'hornbill kingfisher');
add(swimmer,1,.893,'reef_shark pink_dolphin');
add(jelly,.86,1.11,'box_jellyfish');
add(ghost,.876,.99,'wraith jungle_wraith will_o_wisp');
add(bug,1.01,.547,'jungle_spider tarantula');
add(bug,.94,.86,'mosquito sand_scorpion');
add(dragon,1.314,.85,'forest_drake');
add(brute,.961,1.163,'goblin toyol bandit outlaw skeleton imp stone_golem');
add(pitcher,.814,1.02,'carnivorous_plant');

export function speciesFor(n) {
  const person=townModel(n.artId||n.npcId);
  if (person) return person;
  if (n.def.boss||n.def.worldBoss||n.artId&&n.artId!==n.npcId||n.townRaid||n.raidResident||n.raidWatch) return;
  const key=n.def.family||n.npcId;
  return Object.hasOwn(species,key)?species[key]:null;
}
export function creature(m,model,n,time,walk,swing,hurt) {
  const key=n.def.family||n.npcId;
  const tint=pigment(n.def.fieldTint||n.def.color,0x916748);
  const c=hurt>.4?shade(tint,1.37):shade(tint,1.069);
  const hit=Math.max(0,1-Math.abs(swing-.54)*3.16);
  model.draw(m,{time,t:time,c,k:shade(c,1.492),key,step:Math.sin(time*14)*walk,walk,swing,hurt,hit,windup:!!n.windup,
    calling:n.raidResident&&n.callUntil>(n.game?.tickCount??0)});
}
