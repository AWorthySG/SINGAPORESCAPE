import { moth, mantis, chitin, segmented } from './creatures/insects.js';
import { avian } from './creatures/aviary.js';
import { prowler, pasture, burrower, groveMammal } from './creatures/forest.js';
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

add(prowler,.935,.99,'clouded_leopard tiger_cub black_panther sundrop_leopard void_deck_tabby copperbrush_fox kelong_mouser nebula_sunda_cat ashpit_jackal tail_light_fox onyx_stalker mirror_fox nightjar_lynx');
add(pasture,.91,1.03,'malayan_tapir thunder_tapir water_buffalo coney_island_cow dairy_goat');
add(pasture,.823,1.147,'kancil ginger_mouse_deer peppercorn_fawn rainforest_brocket pine_shadow_hind');
add(pasture,.985,1.423,'sambar_deer ginger_grove_stag aurora_hart celestial_qilin glasshorn_stag');
add(burrower,.89,.833,'pangolin malayan_porcupine starlit_quill drumroot_pangolin');
add(groveMammal,.849,1.082,'plantain_squirrel binturong slow_loris sun_bear nutmeg_treeshrew');
add(groveMammal,.716,1.069,'jade_hare cloud_dome_bunny dawn_mochi_hare fernfoot_hare coastal_cottontail comet_hare');
add(groveMammal,1.19,1.143,'colugo rainveil_colugo lychee_glider');
add(monkey,.946,1.12,'banded_leaf_monkey orangutan');
add(mammal,.749,.811,'river_otter field_rat dock_rat banded_palm_civet orchard_civet');
add(bat,1.1,1.173,'bunker_bat sugar_palm_bat eaves_bat needle_roost_bat brass_belfry_bat');

add(avian,1.13,1.002,'saltglass_tern foampath_plover crimson_sunbird batik_sunbird kingcup_sunbird nightferry_petrel white_bellied_sea_eagle');
add(avian,.89,.987,'house_crow javan_myna red_junglefowl rock_pigeon asian_koel garuda_fledgling phoenix_chick chinaberry_finch sunrise_pitta zenith_firebird');
add(avian,.896,1.216,'milky_stork grey_heron runaway_cassowary');
add(avian,.87,.929,'spotted_wood_owl rainbarrel_owlet watchtower_owl strawcap_owl reedpipe_owl celadon_screech prism_owl');
add(avian,1.46,1.105,'sentosa_peafowl great_argus');

add(moth,1.26,1.061,'wild_hornet atlas_moth common_birdwing lantern_moth scarlet_darter needlewing_moth kaya_moth ribbon_silk_moth domelight_moth emberdust_moth silverscript_moth cloudspinner ore_butterfly');
add(mantis,.863,.964,'praying_mantis orchid_mantis bluecoat_mantis jade_leaf_insect paddy_locust');
add(chitin,.875,.761,'weaver_ant kopitiam_cockroach mosaic_shield_bug canopy_lantern_beetle sugarcane_chafer blueglass_weevil ironwood_borer gong_shell_beetle kilnback_beetle');
add(segmented,.849,.785,'tunnel_centipede lantern_snail');

export function speciesFor(n) {
  const person=townModel(n.artId||n.npcId);
  if (person) return person;
  if (n.def.boss||n.def.worldBoss||n.artId&&n.artId!==n.npcId||n.townRaid||n.raidResident||n.raidWatch) return;
  const key=n.def.family||n.npcId;
  return Object.hasOwn(species,key)?species[key]:null;
}
export function creature(m,model,n,time,walk,swing,hurt,calling=false) {
  const key=n.def.family||n.npcId;
  const tint=pigment(n.def.fieldTint,pigment(n.def.color,0x916748));
  const c=hurt>.4?shade(tint,1.37):shade(tint,1.069);
  const hit=Math.max(0,1-Math.abs(swing-.54)*3.16);
  model.draw(m,{time,t:time,c,k:shade(c,1.492),key,step:Math.sin(time*14)*walk,walk,swing,hurt,hit,windup:!!n.windup,
    calling});
}
