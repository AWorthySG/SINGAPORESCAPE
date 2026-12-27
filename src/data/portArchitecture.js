import { districtSights } from './raidDistricts.js';

// Town roles have stable interaction points while their architecture, portraits
// and field notes belong to the individual town. Never resolve a missing port
// picture through a Singapore building with the same gameplay action.
export const PORT_SIGHTS = {
  johor_bahru: {
    centre: ['Sultan Abu Bakar State Mosque', 'The four minarets recall Victorian clock towers. The mosque stands above the Strait of Johor.'],
    hall: ['Bangunan Sultan Ibrahim', 'The stepped tower on Bukit Timbalan rises above the long arcades of Johor’s former government offices.'],
    street: ['Old town bakeries', 'Shuttered rooms sit over the bakeries and coffee shops around Jalan Tan Hiok Nee.'],
    rest: ['Laman Mahkota', 'The giant crown at Istana Bukit Serene rests on arches shaped like elephant tusks.'],
    feature: ['Jalan Tan Hiok Nee gateway', 'A tiled gateway marks the heritage street named after the merchant who traded in pepper and gambier.'],
    hawker_counter: ['Mee rebus cart', 'Thick gravy, yellow noodles and a squeeze of lime are a favourite combination in Johor.'],
  },
  melaka: {
    centre: ['Christ Church Melaka', 'White shutters and a curved gable stand out against the red walls of this Dutch Square landmark.'],
    hall: ['A Famosa · Porta de Santiago', 'This weathered gateway is one of the surviving parts of the Portuguese fortress. Look above the arch for the Dutch crest.'],
    street: ['Jonker Street', 'Painted plaster reliefs, timber shutters and red lanterns line this old trading street across the Melaka River.'],
    rest: ['Tan Beng Swee Clock Tower', 'A square red tower with a tiled roof keeps time in Dutch Square.'],
    feature: ['Flower trishaw', 'Drivers decorate their passenger seats and parasols with bright flowers for rides around the historic centre.'],
    hawker_counter: ['Teh tarik and kuih stall', 'Tea is poured between metal mugs to build a layer of froth. Try it with a piece of Nyonya kuih.'],
  },
  george_town: {
    centre: ['Cheong Fatt Tze Mansion', 'The Blue Mansion takes its nickname from the deep indigo walls. Carved details and colourful ceramics decorate its roof.'],
    hall: ['Penang City Hall', 'Arched windows and a projecting balcony look out across the Esplanade from this white Edwardian building.'],
    street: ['Armenian Street', 'Shuttered shophouses, bicycles and street art share this stretch of the old town.'],
    rest: ['Jubilee Clock Tower', 'A golden dome crowns the white clock tower near Fort Cornwallis. Its height marks the sixty years of Queen Victoria’s Diamond Jubilee.'],
    feature: ['Chew Jetty', 'Timber walkways connect the stilt houses of one of George Town’s clan jetties.'],
    hawker_counter: ['Char koay teow stall', 'Flat rice noodles meet prawns and eggs in a smoking hot wok.'],
  },
  batam: {
    centre: ['Barelang Bridge I', 'Two pylons fan cables over the water between Batam and Tonton. Tengku Fisabilillah Bridge is the first of six links.'],
    hall: ['Masjid Agung Batam Centre', 'A broad pyramid roof and a separate tall minaret mark the mosque by Dataran Engku Putri.'],
    street: ['Nagoya shopfronts', 'These ruko combine ground-floor shops with rooms above. Deep canopies shade the busy storefronts.'],
    rest: ['Harbour sail sculpture', 'A model sailing ship celebrates the seafaring traditions of the islands.'],
    feature: ['Tanjung Uncang shipyard', 'Gantry cranes straddle hulls on the industrial waterfront in western Batam.'],
    hawker_counter: ['Otak-otak grill', 'Fish paste wrapped in leaves cooks over charcoal at the water’s edge.'],
  },
  tanjung_pinang: {
    centre: ['Gedung Gonggong', 'This waterfront pavilion at Laman Boenda takes its curved shape from the shell of a local sea snail.'],
    hall: ['Masjid Raya Sultan Riau', 'Yellow walls, green trim and a cluster of domes mark the mosque on Penyengat Island.'],
    street: ['Jalan Merdeka', 'Rows of painted shutters look down on the shops of the old port.'],
    rest: ['Tugu Sirih', 'The golden betel leaf motif on the waterfront recalls the Malay custom of welcoming guests with sirih.'],
    feature: ['Waterfront stilt houses', 'Timber houses stand above the shallows with small motorboats tied to their landings.'],
    hawker_counter: ['Gonggong cart', 'The same shellfish that inspired the pavilion is served here with chilli sauce.'],
  },
  pekanbaru: {
    centre: ['Soeman HS Library', 'The two sweeping halves of the roof suggest an open book on a traditional wooden reading stand.'],
    hall: ['An-Nur Grand Mosque', 'Four tall minarets frame a green dome patterned in gold above the wide entrance steps.'],
    street: ['Kampung Bandar', 'Raised Malay timber houses with carved eaves line the old river settlement by the Siak.'],
    rest: ['Tugu Zapin', 'The bronze dancers hold a step from the Malay zapin dance.'],
    feature: ['Balai Adat Melayu Riau', 'A broad staircase leads up to a traditional meeting hall with carved timber trim and crossed roof finials.'],
    hawker_counter: ['Asam pedas warung', 'Riverside cooks serve fish in a sour, spicy broth alongside rice.'],
  },
};

for (const [id, sights] of Object.entries(PORT_SIGHTS)) Object.assign(sights, districtSights(id));

export const PORT_BOXES = {
  warehouse: [132, 115, 16], watchtower: [96, 131, 16], inn: [132, 124, 16],
  smithy: [98, 91, 16], market: [100, 90, 16], boathouse: [100, 90, 16],
  centre: [164, 136, 16], hall: [129, 121, 16], street: [125, 111, 16], feature: [96, 90, 16],
  rest: [60, 76, 15], hawker_counter: [64, 58, 15], bank_booth: [60, 64, 15],
  sign: [48, 43, 15], heritage_lamp: [31, 58, 15], bougainvillea_pot: [38, 39, 15],
  furnace: [57, 61, 15], anvil: [45, 40, 15], crafting_table: [54, 46, 15],
  fletching_bench: [54, 46, 15], range: [52, 52, 15], surplus_tray: [44, 38, 15],
  kopitiam_table: [46, 43, 15], pottery_wheel: [45, 46, 15], tea_counter: [54, 47, 15],
  paper_press: [50, 52, 15],
};

export const portArtKey = (town, role) => 'overseas/' + town + '/' + role;
// Refresh just the redrawn street and district paintings on existing installs.
const raisedArt = /\/(?:warehouse|watchtower|inn|smithy|market|boathouse|bank_booth|sign|heritage_lamp|bougainvillea_pot)$/;
export const portArtSrc = key => 'assets/' + key + (raisedArt.test(key) ? '.webp?v=2' : '.webp');
export const worksiteKey = id => 'overseas/worksites/' + id;

// Shared activities keep their real node IDs and tool/loot rules. The
// regional specialities have their own artwork in the resource catalogue.
export const PORT_TREES = ['rain_tree', 'teak', 'mahogany', 'sea_apple_tree', 'mangrove', 'meranti_tree', 'tree'];
export const PORT_ORES = ['tin_rock', 'copper_rock', 'iron_rock', 'limestone_rock', 'silver_rock', 'granite_rock', 'coal_rock', 'laterite_rock', 'gold_rock', 'clay_rock'];
export const PORT_REEFS = ['shell_shallows', 'oyster_bed', 'sea_glass_cove', 'coral_garden', 'pearl_oyster_reef', 'dragon_coral_reef'];
export const PORT_CROPS = ['palm_garden', 'nutmeg_garden', 'cacao_garden'];
export const COUNTRY_PLANTS = ['bamboo', 'coconut_garden', 'coffee_garden', 'mint_verge'];
const sharedSites = new Set([...PORT_TREES, ...PORT_ORES, ...PORT_REEFS, ...PORT_CROPS, 'kelong_dig', 'bird_snare']);

export function worksiteArt(country, id) {
  if (COUNTRY_PLANTS.includes(id)) return worksiteKey(country + '_' + id);
  if (sharedSites.has(id)) return worksiteKey(id);
  return null;
}
