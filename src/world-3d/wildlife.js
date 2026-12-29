import { growth, sculpt } from './forms/growth.js';
import { actorSurface, animalCoat, finish, surface, tailoring } from '../preview-3d/surfaces.js';
import { animalFinish, animalTrim } from './modelFinish.js';
import { painted } from './paint/palette.js';
import { wildPaint } from './paint/wild.js';
import { bossPaint } from './paint/boss.js';
import { islandTides } from './creatures/shores.js';
import { islandGrove } from './creatures/straits.js';
import { parade } from './creatures/parade.js';
import { wildBoar, hog, stagBeetle } from './creatures/rooters.js';
import { quill } from './creatures/quill.js';
import { drake } from './creatures/drakes.js';
import { sentry, golem, morsel } from './creatures/wardens.js';
import { flameSprite, spectre, imp } from './creatures/spirits.js';
import { bloom, jug, dryad, pondFriend } from './creatures/botanical.js';
import { frog, gecko, terrapin, snake } from './creatures/river.js';
import { shoal, ribbon, ray, squid } from './creatures/reef.js';
import { horseshoe, shellback, shrimp, clam } from './creatures/littoral.js';
import { moth, mantis, chitin, segmented } from './creatures/insects.js';
import { avian } from './creatures/aviary.js';
import { prowler, pasture, burrower, groveMammal } from './creatures/forest.js';
import { townModel } from './town/residents.js';
import { anatomyAnchors } from './bosses/joints.js';
import { bossPhase } from '../game/bossPhases.js';
import { bossModel } from './bosses/index.js';
import { chicken, guide } from '../preview-3d/actors.js';
import { pigment } from './groves.js';
import { shade } from './creatures/shapes.js';
import { monkey, mammal, bird, bat } from './creatures/mammals.js';
import { slime, serpent, crab, swimmer, reptile, bug, jelly } from './creatures/wetland.js';
import { ghost, pitcher, brute } from './creatures/fantasy.js';

// A pale patch of fur or feathers takes the same light as the surrounding
// coat. Talons, eyes and exposed teeth have their own explicit surfaces.
const coatTrim=new Map(animalTrim);
coatTrim.delete(0xffebca);
const species={};
function add(draw,w,h,ids) {
  for (const id of ids.split(' ')) species[id]={draw,w,h};
}
add(chicken,.72,.83,'chicken');
add(wildBoar,1.21,.93,'wild_boar');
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
add(drake,1.365,1.138,'forest_drake');
add(brute,.961,1.163,'goblin toyol bandit outlaw skeleton imp stone_golem');
add(pitcher,.814,1.02,'carnivorous_plant');

add(prowler,.935,.99,'clouded_leopard tiger_cub black_panther sundrop_leopard void_deck_tabby copperbrush_fox kelong_mouser nebula_sunda_cat ashpit_jackal tail_light_fox onyx_stalker mirror_fox nightjar_lynx');
add(pasture,.91,1.03,'malayan_tapir thunder_tapir water_buffalo coney_island_cow dairy_goat');
add(pasture,.823,1.147,'kancil ginger_mouse_deer peppercorn_fawn rainforest_brocket pine_shadow_hind');
add(pasture,.985,1.423,'sambar_deer ginger_grove_stag aurora_hart celestial_qilin glasshorn_stag');
add(burrower,.89,.833,'pangolin malayan_porcupine drumroot_pangolin');
add(quill,.941,1.159,'starlit_quill');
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

add(horseshoe,0.98,0.727,'horseshoe_crab copperback_horseshoe');
add(shellback,1.231,0.825,'tilechip_crab sunbutton_crab sampan_fiddler seafoam_box_crab rivet_claw coconut_crab ghost_crab');
add(shellback,1.338,1.1,'excavator_crab hermit_crab');
add(shrimp,0.926,0.88,'mud_lobster mangrove_fiddler_shrimp bronze_pistol_shrimp');
add(clam,1.44,0.975,'giant_clam');

add(shoal,0.87,0.849,'mudskipper');
add(shoal,1.033,0.903,'dugong toman_snakehead archerfish wild_arowana todak sunstripe_halfbeak harbour_scat pandan_gourami shipwake_trevally shard_lancer');
add(shoal,1.09,1.014,'cloud_koi solstice_koi coral_bannerfish');
add(ribbon,0.889,1.202,'oarfish spotted_seahorse void_eel');
add(ray,1.484,0.839,'estuarine_stingray stormglass_ray');
add(squid,0.867,1.11,'longfin_reef_squid tideweaver');
add(jelly,0.86,1.11,'moon_jellyfish');

add(frog,1.013,0.822,'bullfrog malayan_flying_frog lemon_tree_frog drainpipe_croaker pinepool_toad moss_cape_frog cauldron_toad');
add(gecko,1.049,0.713,'changeable_lizard plankwalk_skink shelter_gecko sunstone_agama fern_sail_lizard tessera_gecko');
add(terrapin,1.023,0.888,'mangrove_terrapin hawksbill_turtle tideline_terrapin watercress_terrapin blacktea_terrapin rose_reef_turtle cloudstep_tortoise anchorback');
add(terrapin,1.056,1.127,'sailcloth_turtle');
add(snake,0.957,1.047,'ancient_naga shore_pit_viper paradise_tree_snake oriental_whip_snake spitting_cobra banded_krait pepper_vine_snake cinnamon_kukri sunlit_bronzeback cloudscale_viper porcelain_krait ember_thread');
add(reptile,1.04,0.74,'water_monitor');

add(bloom,0.927,1.006,'strangler_fig supertree_vine hyacinth_tangle wild_torch_ginger dancing_ixora ghost_gardenia sky_lotus');
add(jug,0.959,1.123,'pitcher_plant perfume_pitcher');
add(dryad,0.796,1.062,'casuarina_dryad nectar_shade');
add(pondFriend,0.857,0.874,'dewdrop_paddler');
add(pondFriend,0.811,1.139,'radish_raider');

add(flameSprite,0.849,1.104,'penanggal hantu_raya puddle_wisp typhoon_wisp mist_nozzle_sprite signal_box_ghost star_syrup_wisp paper_lantern_wisp rainwindow_spirit keris_spirit minyak_shade kunang_kunang hantu_air hantu_laut');
add(spectre,0.858,1.136,'pontianak pocong bunian ruin_wraith jinn langsuir mambang_kuning blackwater_ghoul hantu_kum_kum duyung violet_whisper');
add(imp,0.939,1.219,'jenglot polong bajang pelesit jembalang rift_toyol');

add(sentry,1.008,1.304,'cursed_pirate scarecrow smuggler drowned_sailor temasek_guardian bronze_warrior majapahit_revenant mortar_scribe bronze_oath');
add(golem,1.092,1.025,'rust_golem sandcastle_golem mud_golem rebar_golem concrete_golem gravel_greeter brickclay_golem saltbolt_golem summit_cairn kiln_sentinel');
add(morsel,0.916,0.768,'lumpur_slime slag_slime laksa_slime');
add(bug,0.941,0.821,'forest_scorpion');
add(prowler,0.935,0.99,'riverbend_fox');
add(avian,1.175,1.066,'copper_kite');
add(shellback,1.336,1.137,'brassclaw');
add(bat,1.17,1.16,'smogwing');
add(burrower,0.932,0.891,'mossback');
add(bird,1.176,0.979,'dawncarver');

add(drake,1.42,1.179,'storm_drake rift_wyvern squall_drake comet_mane_drake moonwake_drake');
add(drake,0.98,1.378,'inkpool_dragon');
add(drake,1.003,1.057,'merlion_whelp kiln_dragonet chimney_wyrm');

add(hog,1.13,1.076,'verge_boar coconut_rooter mudbath_boar sweetroot_hog granite_rusher gilded_trotter');
add(stagBeetle,0.929,0.895,'kopi_grinder');

add(parade,0.973,1.032,'parade_crumb parade_puff parade_mint parade_cocoa parade_parcel parade_pandan parade_post parade_truffle parade_holly parade_drum parade_dancer parade_tinsel parade_wreath parade_globe');
add(parade,1.124,1.287,'parade_waffle parade_bauble parade_jelly parade_lantern parade_choir parade_train parade_kite parade_rocker');
add(parade,1.346,1.253,'parade_sleigh parade_comet');

const islandSpecies={...islandGrove,...islandTides};
for (const [key,model] of Object.entries(islandSpecies)) model.key=key;

// A field form can have an illustration of its own but share a gait with
// its parent. Keep both identities so resting flocks, the journal and the
// moving actor all use the same markings, including on low graphics.
const paintedForms=new Map();
function paintedSpecies(def,id) {
  const family=def.family||id, art=def.artFamily;
  if (!Object.hasOwn(species,family)) return null;
  if (!art||art===family||def.fieldTint) return species[family];
  if (Object.hasOwn(species,art)) return species[art];
  if (!paintedForms.has(art)) paintedForms.set(art,{...species[family],key:art,family});
  return paintedForms.get(art);
}
function sharedRig(n) {
  // Event people often borrow a 2D portrait. Resolve the actual actor
  // first, except for spawns implemented as a generic villager carrying
  // a specific service portrait (the travelling shop and the messenger).
  const person=n.npcId==='villager'&&n.artId
    ?townModel(n.artId)||townModel('villager')
    :townModel(n.npcId)||(n.artId&&townModel(n.artId));
  if (person) return person;
  const visitor=n.artId||n.def.family||n.npcId;
  if(Object.hasOwn(islandSpecies,visitor)) return islandSpecies[visitor];
  if (n.def.boss||n.def.worldBoss) return bossModel(n.npcId)||bossModel(n.def.fieldParent);
  if (n.artId&&n.artId!==n.npcId||n.townRaid||n.raidResident||n.raidWatch) return;
  return paintedSpecies(n.def,n.npcId);
}
// Keep the illustrated palette and skeleton separate from the encounter's
// own mesh. Two ranks may be on screen together, including during a cache
// miss for their first walk cycle. Only immutable recipes are retained here.
const specimens=new Map();
function individual(n,rig){
  if(!rig||rig.name||rig.form||!n.npcId||n.npcId==='guide')return rig;
  const id=n.npcId;
  const saved=specimens.get(id);
  if(saved?.rig===rig)return saved;
  const family=rig.family||rig.key||n.def.family||id;
  const pigmentKey=rig.key||n.def.artFamily||n.def.family||id;
  const form=growth(id,n.def,rig);
  const item={...rig,key:id,rig,family,pigmentKey,form,
    draw(m,p){sculpt(m,p,rig,form);}};
  specimens.set(id,item);
  return item;
}

export function speciesFor(n) {
  return individual(n,sharedRig(n));
}
export const creaturePhase=n=>n.def.summit?bossPhase(n)?.number||1:n.enraged?2:1;

export function creature(m,model,n,time,walk,swing,hurt,calling=false,parts=null,gesture=null) {
  model=individual(n,model);
  const art=Object.hasOwn(bossPaint,n.npcId)?n.npcId:model.pigmentKey||model.key||model.name||n.def.artFamily||n.def.family||n.npcId;
  const key=model.family||model.key||n.def.family||n.npcId;
  const tint=pigment(n.def.fieldTint,pigment(n.def.color,0x916748));
  const c=hurt>.4?shade(tint,1.37):shade(tint,1.069);
  const hit=Math.max(0,1-Math.abs(swing-.54)*3.16);
  const p={time,t:time,c,k:shade(c,1.492),key,art,step:Math.sin(time*14)*walk,walk,swing,hurt,hit,
    windup:!!(n.windup||n.castT>0||n.mech?.type==='cast'),calling,parts,gesture,phase:creaturePhase(n)};
  const base=animalFinish(model,key);
  const material=model.name||key==='guide'?base:animalCoat(base);
  const paintBody=(model.name||key==='guide')&&base===finish.cloth?actorSurface:surface;
  paintBody(m,material,()=>painted(m,bossPaint[art]||wildPaint[art],()=>model.draw(m,p),n.def.fieldTint),
    material===finish.cloth?tailoring:material>=96?coatTrim:animalTrim);
  if (parts&&!model.form?.sections) anatomyAnchors(m,p,model.w,model.h);
}
