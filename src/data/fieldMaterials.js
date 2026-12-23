// Finds collected alongside the island's regular harvests. Each row names
// the harvest and something a gatherer could bring back from the same site.
import { DIG_SITES, POTTERY_DIG_IDS } from './archaeology.js';
import { ORCHIDS } from './orchids.js';
import { APIARIES } from './beekeeping.js';
import { DURIAN_CULTIVARS } from './trades.js';
import { fieldEffect } from './fieldFittings.js';

const rows = [];
function add(art, data) {
  for (const [source, name] of data) rows.push({ source, name, art });
}

add('bark', [
  ['logs', 'Rain-weathered bark'], ['oak_logs', 'Oak bark curls'], ['simpoh_logs', 'Simpoh leaf sheath'],
  ['mahogany_logs', 'Mahogany bark flakes'], ['nyatoh_logs', 'Nyatoh bark ribbons'], ['meranti_logs', 'Meranti bark chips'],
  ['yew_logs', 'Yew bark flakes'], ['moonwood_logs', 'Kapok bark fibre'], ['eternal_heartwood', 'Keramat bark curls'],
]);
add('driftwood', [
  ['bamboo', 'Split bamboo offcut'], ['willow_logs', 'Basket willow rods'], ['mangrove_logs', 'Mangrove root offcut'],
  ['teak_logs', 'Teak heartwood offcut'], ['rhu_logs', 'Rhu branch tips'], ['chengal_logs', 'Chengal heartwood offcut'],
]);
add('resin', [
  ['gelam_logs', 'Gelam bark gum'], ['jelutong_logs', 'Jelutong latex'], ['keruing_logs', 'Keruing wood oil'],
  ['damar_logs', 'Damar resin tears'], ['magic_logs', 'Camphor resin'], ['empyrean_logs', 'Fig latex'],
  ['damar_resin', 'Damar resin flakes'],
]);
add('seed', [
  ['seraya_logs', 'Winged seraya seeds'], ['angsana_logs', 'Angsana seed discs'], ['maple_logs', 'Rain-tree seed pods'],
  ['sea_apple_logs', 'Sea apple seeds'], ['tembusu_logs', 'Tembusu berries'], ['starwood_logs', 'Banyan figs'],
  ['mulberry_log', 'Mulberry leaves'], ['birds_nest', 'Nest lining'], ['red_rice', 'Red rice husks'],
]);
add('leaf', [
  ['chilli', 'Chilli leaves'], ['pandan_leaves', 'Pandan leaf ribs'], ['lemongrass', 'Lemongrass sheaths'],
  ['wild_mint', 'Mint tips'], ['paper_reed', 'Reed pith'], ['lemon_myrtle_leaf', 'Lemon myrtle tips'],
  ['rattan_fibre', 'Rattan cane strips'], ['cloudleaf', 'Cloudleaf stems'], ['beach_pandan', 'Screw pine fibres'],
  ['sea_purslane', 'Sea purslane tips'], ['saltgrass_fibre', 'Saltgrass seed heads'], ['rush_fibre', 'Rush pith'],
  ['silverleaf', 'Silverleaf tips'], ['silverreed', 'Silverreed culms'], ['star_sedge', 'Sedge nutlets'],
  ['dawnfern_frond', 'Dawnfern fiddleheads'], ['dawn_silk', 'Dawnfern stalk fibre'], ['kangkong', 'Kangkong tips'],
  ['lemon_balm', 'Lemon balm tips'], ['misai_kucing', 'Cat’s whiskers leaves'], ['hempedu_bumi', 'Hempedu bumi stems'],
  ['sireh_leaf', 'Betel vine tips'], ['golden_bark', 'Cassia bark quills'],
]);
add('pod', [
  ['calamansi', 'Calamansi peel'], ['rambutan', 'Rambutan rinds'], ['finger_lime', 'Finger lime zest'],
  ['mangosteen', 'Mangosteen pericarp'], ['durian', 'Durian husk strips'], ['golden_durian', 'Golden durian seeds'],
  ['black_nutmeg', 'Nutmeg mace'], ['sunfruit', 'Sunfruit peel'], ['peach_of_immortality', 'Peach kernels'],
  ['eternal_lotus', 'Dried lotus pods'], ['lingzhi', 'Lingzhi spores'], ['raincap_mushroom', 'Raincap spore print'],
]);
add('root', [
  ['galangal', 'Galangal root tips'], ['turmeric', 'Turmeric fingers'], ['blue_galangal', 'Blue galangal shoots'],
  ['glade_ginger', 'Ginger shoot tips'], ['cloud_ginger_root', 'Ginger root fibres'], ['sweet_potato', 'Sweet potato slips'],
  ['tongkat_ali', 'Tongkat ali root chips'], ['ginseng', 'Ginseng rootlets'],
]);
add('flower', [
  ['roselle_calyx', 'Roselle seeds'], ['torch_lily_petal', 'Torch lily stamens'], ['moon_jasmine', 'Jasmine flower buds'],
  ['butterfly_pea', 'Butterfly pea pods'], ['torch_ginger', 'Torch ginger bracts'], ['snow_lotus', 'Snow lotus stamens'],
  ['starbloom', 'Starbloom stamens'], ['moon_orchid', 'Moon orchid petals'], ['dawn_lily', 'Dawn lily anthers'],
]);

add('ore', [
  ['copper_ore', 'Malachite nodule'], ['tin_ore', 'Cassiterite grains'], ['iron_ore', 'Hematite flakes'],
  ['silver_ore', 'Galena fragment'], ['gold_ore', 'Gold-flecked quartz'], ['coal', 'Coal shale chips'],
  ['mithril_ore', 'Pyrite cubes'], ['adamantite_ore', 'Specular hematite'], ['runite_ore', 'Magnetite pebbles'],
  ['orichalcum_ore', 'Chalcopyrite grains'], ['starmetal_ore', 'Nickel iron grains'], ['eternal_ore', 'Rutile needles'],
  ['empyrean_ore', 'Iridescent bornite'],
]);
add('clay', [
  ['clay', 'Grey alluvial silt'], ['river_clay', 'Riverbank slip clay'], ['ochre_clay', 'Yellow iron ochre'],
  ['kaolin', 'White china clay'], ['brine_clay', 'Salt-pan silt'], ['celadon_clay', 'Celadon glaze stone'],
  ['kiln_clay', 'Fired kiln grog'],
]);
add('slate', [
  ['limestone', 'Calcite chips'], ['shale', 'Shale laminae'], ['sandstone', 'Sandstone grit'],
  ['granite', 'Feldspar chips'], ['quartzite', 'Milky quartzite chips'], ['obsidian_shard', 'Obsidian flakes'],
  ['laterite', 'Ironstone pisoliths'],
]);
add('crystal', [
  ['quartz', 'Smoky quartz point'], ['rune_essence', 'Mica-flecked stone'], ['celestial_crystal', 'Iceland spar'],
  ['sapphire', 'Blue corundum grit'], ['ruby', 'Red corundum grit'], ['emerald', 'Beryl splinters'],
  ['diamond', 'Diamond bort'], ['moonstone', 'Adularia chips'], ['rough_mandai_garnet', 'Almandine grains'],
  ['raw_jade', 'Nephrite chips'],
]);

add('silverfish', [
  ['raw_anchovy', 'Silver sprat'], ['raw_sardine', 'Goldstripe sardinella'], ['raw_glass_perchlet', 'Indian glassfish'],
  ['raw_mackerel', 'Indian mackerel'], ['raw_trout', 'Freshwater smelt'], ['raw_striped_mullet', 'Flathead grey mullet'],
  ['raw_milkfish', 'Longfin silver-biddy'], ['raw_salmon', 'Arctic char'], ['raw_belida', 'Bronze featherback'],
  ['raw_tuna', 'Kawakawa'], ['raw_queenfish', 'Talang queenfish'], ['raw_white_pomfret', 'Black pomfret'],
  ['raw_tenggiri', 'Cero mackerel'], ['raw_longfin_trevally', 'Bigeye trevally'], ['raw_swordfish', 'Shortbill spearfish'],
  ['raw_diamond_trevally', 'Golden trevally'], ['raw_giant_trevally', 'Bluefin trevally'],
  ['raw_dorado', 'Pompano dolphinfish'], ['raw_bluefin_tuna', 'Albacore'], ['raw_sailfish', 'Striped marlin'],
  ['raw_moonfish', 'Silvery moonfish'],
]);
add('stripedfish', [
  ['raw_gourami', 'Snakeskin gourami'], ['raw_tilapia', 'Mozambique tilapia'], ['raw_tiger_barb', 'Tinfoil barb'],
  ['raw_pike', 'Chain pickerel'], ['raw_red_snapper', 'Malabar snapper'], ['raw_peacock_bass', 'Butterfly peacock bass'],
  ['raw_mangrove_jack', 'Russell’s snapper'], ['raw_red_drum', 'Black drum'], ['raw_golden_snapper', 'John’s snapper'],
  ['raw_speckled_temensis', 'Royal peacock bass'], ['raw_coral_trout', 'Leopard coral grouper'], ['raw_grouper', 'Orange-spotted grouper'],
  ['raw_rabbitfish', 'Golden-lined rabbitfish'], ['raw_hybrid_grouper', 'Brown-marbled grouper'],
  ['raw_arowana', 'Silver arowana scales'], ['raw_dragon_arowana', 'Red arowana scales'],
]);
add('goby', [
  ['raw_climbing_perch', 'Beardless goby'], ['raw_marble_goby', 'Sleeper goby'], ['raw_barramundi', 'Waigieu seaperch'],
  ['raw_threadfin', 'Indian threadfin'], ['raw_sand_whiting', 'Trumpeter whiting'], ['raw_crescent_grunter', 'Javelin grunter'],
  ['raw_cobia', 'Remora'], ['raw_stingray', 'Whipray egg case'], ['raw_manta_ray', 'Spotted eagle ray tooth plate'],
]);
add('eel', [
  ['raw_ikan_keli', 'Walking catfish'], ['raw_eel', 'Longfin swamp eel'], ['raw_giant_snakehead', 'Striped snakehead'],
  ['raw_arapaima', 'Arapaima scales'], ['raw_shark', 'Bamboo shark egg case'],
  ['raw_rift_eel', 'Peppered moray scales'], ['raw_empyrean_voidfin', 'Deepwater cusk-eel'],
]);
add('shrimp', [
  ['raw_lobster', 'Slipper lobster'], ['raw_flower_crab', 'Mud crab moult'], ['raw_longfin_squid', 'Cuttlefish bone'],
]);
add('shell', [
  ['seashell', 'Scallop valve'], ['oyster_shell', 'Oyster spat shell'], ['cowrie_shell', 'Tiger cowrie shell'],
  ['mother_of_pearl', 'Abalone shell chip'], ['abyssal_nacre', 'Deepwater mussel nacre'], ['moon_shell', 'Moon snail shell'],
  ['eternal_conch', 'Spider conch shell'], ['empyrean_nacre', 'Nautilus shell chip'],
]);
add('seaglass', [['sea_glass', 'Bottle-green sea glass'], ['sunken_trinket', 'Water-worn glass bead'], ['star_glass', 'Weathered blue glass shard'],
  ['rift_amber', 'Amber splinters'], ['prism_glass', 'Refracting glass chips']]);
add('sponge', [['coral_fragment', 'Limestone coral rubble'], ['black_coral', 'Black sea fan fragment'], ['dragon_coral', 'Branching coral rubble'],
  ['star_coral', 'Star coral skeleton'], ['rift_coral', 'Sponge skeleton']]);
add('seaweed', [['sea_lettuce', 'Green sea grapes'], ['sea_grapes', 'Sea grape runner'], ['kombu_frond', 'Kelp holdfast']]);
add('shell', [['abalone_shell', 'Loose nacre flakes']]);
add('seaglass', [['sea_sapphire', 'Sea sapphire chips']]);
add('pearl', [['seed_pearl', 'Seed pearl cluster'], ['pearl', 'Rice pearl'], ['lustrous_pearl', 'Baroque pearl'],
  ['golden_pearl', 'Golden button pearl'], ['perfect_pearl', 'Twin blister pearls']]);

add('hide', [
  ['squirrel_pelt', 'Squirrel tail hair'], ['lizard_skin', 'Lizard slough'], ['raw_venison', 'Shed muntjac antler'],
  ['raw_boar_meat', 'Boar bristles'], ['python_skin', 'Python slough'], ['civet_fur', 'Civet guard hairs'],
  ['croc_hide', 'Crocodile scute'], ['pangolin_scales', 'Pangolin scale cast'], ['colugo_fur', 'Colugo underfur'],
  ['tiger_whisker', 'Tiger guard hairs'], ['qilin_mane', 'Shed mane hairs'], ['naga_scale', 'Naga slough'],
]);
add('feather', [
  ['feather', 'Chicken down'], ['raw_chicken', 'Chicken pinfeather'], ['raw_quail', 'Quail flank feathers'],
  ['garuda_plume', 'Garuda covert feather'], ['sunbird_feather', 'Sunbird tail feather'],
  ['phoenix_ember', 'Phoenix quill'], ['simurgh_pinions', 'Simurgh down'], ['peacock_feather', 'Peacock eye feather'],
  ['argus_plume', 'Argus wing feather'], ['phoenix_down', 'Phoenix covert feather'],
]);
add('tooth', [['boar_tusk', 'Boar tusk tip'], ['hornbill_casque', 'Hornbill casque cast']]);
add('egg', [['egg', 'Chicken eggshell'], ['duck_egg', 'Duck eggshell']]);
add('wool', [['wool', 'Raw fleece locks'], ['angora_wool', 'Angora combings'], ['cloud_fleece', 'Cloud fleece locks']]);
add('shell', [['koi', 'Koi scales']]);
add('comb', [['goat_milk', 'Goat milk cream'], ['fresh_milk', 'Cow milk cream'], ['buffalo_milk', 'Buffalo milk cream'],
  ['beeswax', 'Wax cappings'], ['royal_jelly', 'Queen cell wax'], ['propolis', 'Resin scrapings']]);
add('comb', APIARIES.map((apiary) => [apiary.honey, `${apiary.honeyName.replace(/ honey$/i, '')} pollen`]));
add('capsule', ORCHIDS.map((orchid) => [orchid.spray, `${orchid.name} seed capsule`]));

add('ceramic', [['pottery_shard', 'Unglazed earthenware rim'], ['celadon_shard', 'Celadon foot ring'],
  ['glazed_tile_fragment', 'Encaustic tile chip'], ['porcelain_shard', 'Porcelain maker’s mark'], ['jade_bead', 'Jade bead blank']]);
add('clasp', [['old_coin', 'Square-holed cash fragment'], ['weathered_net_cord', 'Tarred net cord'],
  ['bronze_fragment', 'Bronze casting sprue'], ['ship_nail', 'Clinker rivet'], ['gold_leaf', 'Gilt foil scrap']]);

// Each heritage site has three relics. The secondary finds are pieces or
// workshop waste from different objects at that same site.
// Key by site so inserting a new dig in the level ladder cannot rename older finds.
const sitePieces = {
  kampong_ruins: ['Tiffin latch', 'Belanga rim sherd', 'Scraper handle pin'],
  coastal_midden: ['Net-sinker blank', 'Pierced shell disc', 'Split rattan binding'],
  river_godowns: ['Balance weight blank', 'Spice tin lid', 'Teacup foot ring'],
  ubin_dig: ['Grinding stone chip', 'Bent chisel tang', 'Carved plinth fragment'],
  ubin_netmakers_dig: ['Net shuttle blank', 'Glazed mesh gauge chip', 'Slate tally fragment'],
  fort_canning_dig: ['Armlet clasp', 'Celadon rim sherd', 'Glass bead blank'],
  changi_village_dig: ['Copper scale hook', 'Enamel handle', 'Stall hook rivet'],
  kelong_dig: ['Lantern vent', 'Cork float fragment', 'Bell clapper pin'],
  porcelain_wharf_dig: ['Moon flask loop', 'Swallow dish rim', 'Lotus box finial'],
  plantation_dig: ['Grater teeth', 'Gambier pot sherd', 'Notched tally offcut'],
  mandai_kiln_dig: ['Kiln peel handle', 'Kiln vent sherd', 'Charcoal basket binding'],
  hermit_camp: ['Mortar rim chip', 'Flute mouthpiece', 'Carved ferrule'],
  old_shipyard: ['Caulking mallet wedge', 'Prow dowel', 'Compass bezel'],
  dragon_kiln_dig: ['Ewer spout', 'Glazed cockerel comb', 'Planter foot'],
  stargazer_terrace: ['Astrolabe pointer', 'Glazed star tile chip', 'Mirror handle fragment'],
  buried_courtyard: ['Jade pin head', 'Lacquer box hinge', 'Wind chime clapper'],
  temasek_palace_dig: ['Clay seal impression', 'Ornament chain link', 'Coin-hoard linen wrapping'],
  empyrean_archive: ['Rain gauge scale', 'Atlas binding clip', 'Survey lens ring'],
};
add('ceramic', [['indigo_shard', 'Cobalt flower shard'], ['kiln_sherd', 'Kiln spacers']]);
for (const site of DIG_SITES) {
  const art = POTTERY_DIG_IDS.has(site.id) ? 'ceramic' : 'clasp';
  add(art, site.relics.map((relic, j) => [relic.encrusted, sitePieces[site.id][j]]));
}

export const FIELD_MATERIALS = rows.map((row) => ({ ...row, id: `field_find_${row.source}` }));
export const FIELD_BY_HARVEST = Object.fromEntries(FIELD_MATERIALS.map((row) => [row.source, row]));
// Cultivars supply the same usable husk strips as the original durian.
for (const [id] of DURIAN_CULTIVARS) FIELD_BY_HARVEST[id] = FIELD_BY_HARVEST.durian;
export const FIELD_FIND_CHANCE = 1 / 8;

export const fieldGearId = (base) => `fieldwork_${base}_kit`;
export const FIELDWORK_COST = 2;

export function addFieldworkItems(items) {
  const equipment = Object.entries(items).filter(([, item]) => item.equip);
  for (const find of FIELD_MATERIALS) {
    const source = items[find.source];
    items[find.id] = {
      name: find.name, icon: source.icon, value: Math.max(4, Math.round(source.value * 0.3)),
      stackable: true, tags: ['field_find'],
      examine: `Gathered alongside ${source.name.toLowerCase()}. Two of these add ${fieldEffect(find.id).label} in Gear → Fieldwork. See Used in for its workshop recipe.`,
    };
  }
  for (const [id, item] of equipment) {
    const { equip } = item;
    const bonuses = { ...equip.bonuses };
    // A lighter fitting exchanges a little power for defence; armour gives
    // up a little protection for more health. Keep ranges, speeds and set roles.
    const stat = (equip.slot === 'weapon' ? ['strength', 'ranged', 'magicStr', 'dance', 'attack', 'magic'] : ['defence', 'hp', 'prayer', 'magic', 'attack', 'ranged', 'strength', 'dance'])
      .find((key) => bonuses[key] > 0);
    const gain = equip.slot === 'weapon' ? 'defence' : stat === 'hp' ? 'defence' : 'hp';
    const loss = stat ? Math.max(1, Math.round(bonuses[stat] * 0.10)) : 0;
    if (stat) bonuses[stat] -= loss;
    bonuses[gain] = (bonuses[gain] || 0) + Math.max(1, Math.round(loss * 1.2));
    const { signature, ...original } = item;
    const artFrom = item.sidegrade ? item.artFrom : undefined;
    items[fieldGearId(id)] = { ...original, name: `${item.name} · fieldwork`, fieldBase: id, artFrom,
      examine: `A fieldwork fitting of ${item.name.toLowerCase()}. ${loss ? `Trades ${stat === 'magicStr' ? 'magic strength' : stat} for ${gain === 'hp' ? 'health' : gain}.` : 'Adds a little protection.'}`,
      equip: { ...equip, ...(signature ? { classId: signature.classId } : {}), bonuses } };
  }
}
