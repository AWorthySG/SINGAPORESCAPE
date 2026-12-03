// Posts use authored tiles, so the residents live in the same neighbourhoods
// on either map. Errand contacts keep their posts while neighbours have their
// own daily routes. All wear palette variants of existing painted townsfolk.
export const TOWN_RESIDENTS = {
  // Kampong Glam
  town_kampong_hana: {
    name: 'Nur Hana', at: [71, 65], art: 'life_faridah', tint: 'hue-rotate(32deg) saturate(0.85)', contact: true,
    examine: 'A cloth worker with a measuring tape looped round her wrist.',
    greeting: 'I hang my cloth out here where it catches the breeze without blocking the market lane.',
    question: 'What are you sewing?', answer: 'A new awning for the neighbours. You can see the old one sag when the rain pools in the middle.',
  },
  town_kampong_rahim: {
    name: 'Rahim', at: [44, 53], art: 'rq_kamal', tint: 'hue-rotate(-24deg) saturate(0.82)', contact: true,
    examine: 'Rahim looks after the courtyard and its shared tools.',
    greeting: 'I swept the west walk this morning. The birds have already thrown half the leaves back.',
    question: 'What do you look after?', answer: 'The benches, the planters and whichever loose paving tile everyone has been stepping over.',
  },
  town_kampong_rani: {
    name: 'Rani', at: [60, 51], art: 'rq_priya', tint: 'hue-rotate(28deg) saturate(0.78)', routine: 'rover',
    examine: 'Rani is carrying the little recipes she swaps with her neighbours.',
    remark: 'A bit more pandan next time.',
    greeting: 'The smell of breakfast drifts across the plaza before anyone’s ready to admit they’re hungry.',
    question: 'What’s good for breakfast?', answer: 'Kaya toast, eggs and kopi. I’m trying to make kaya as good as my neighbour’s, but she won’t tell me when to add the pandan.',
  },

  // Chinatown
  town_chinatown_jia_min: {
    name: 'Jia Min', at: [84, 68], art: 'rq_mei_ling', tint: 'hue-rotate(-25deg) saturate(0.86)', contact: true,
    examine: 'A lantern maker with glue on the ends of her fingers.',
    greeting: 'Watch your sleeve! The glue on this lantern is still wet.',
    question: 'Where will it hang?', answer: 'Over the market walk. You should see the whole row at dusk, just after the shop lights come on.',
  },
  town_chinatown_hock: {
    name: 'Uncle Hock', at: [78, 66], art: 'rq_uncle_seng', tint: 'hue-rotate(47deg) saturate(0.74)', contact: true,
    examine: 'An herbalist sorting little paper packets by scent.',
    greeting: 'Ah, another customer who can smell the ginger before reaching the counter.',
    question: 'What are the packets for?', answer: 'Some are for the kitchen and some are for tea. I started tying them with different strings after my brother put the wrong bundle in his soup.',
  },
  town_chinatown_aifong: {
    name: 'Aifong', at: [89, 66], art: 'life_auntie_kim', tint: 'hue-rotate(-30deg) saturate(0.86)', routine: 'villager',
    examine: 'Aifong counts the market takings for her family’s stall.',
    remark: 'Ah, that’s where the last coin went.',
    greeting: 'I can add up a day’s takings in my head, unless someone asks me what’s for lunch halfway through.',
    question: 'When is the market busiest?', answer: 'Around lunch. Go a little earlier and you can still hear the shopkeepers calling across to one another.',
  },

  // Pulau Ubin
  town_ubin_salleh: {
    name: 'Pak Salleh', at: [199, 43], art: 'life_ubin_dad', tint: 'hue-rotate(32deg) saturate(0.86)', contact: true,
    examine: 'A jetty handyman with a pencil tucked behind one ear.',
    greeting: 'Walk any of the old boards long enough and you learn which ones squeak. That’s how I know where to start repairs.',
    question: 'Is the jetty open?', answer: 'Yes, the boats are running. Give people room to come up the gangway before you go down.',
  },
  town_ubin_mariam: {
    name: 'Mariam', at: [199, 47], art: 'life_ubin_mum', tint: 'hue-rotate(-26deg) saturate(0.80)', contact: true,
    examine: 'A basket mender soaking strips of cane to soften them.',
    greeting: 'Put that basket here in the shade. If the cane dries out too soon, it snaps at the bend.',
    question: 'Why mend the old ones?', answer: 'A good basket takes most of an afternoon to weave. It takes me ten minutes to replace a strip.',
  },
  town_ubin_kenny: {
    name: 'Kenny', at: [195, 45], art: 'life_hiker', tint: 'hue-rotate(38deg) saturate(0.72)', routine: 'early',
    examine: 'A bicycle hire hand with oil on his knuckles.',
    remark: 'That back tyre could use a patch.',
    greeting: 'I was up with the first boat, checking tyres. There’s always one soft wheel on the busiest morning.',
    question: 'Which way to the old quarry?', answer: 'Go north out of the kampong. You’ll see the mining ground before you reach the water. I’d walk the rougher bits.',
  },

  // Marina Bay
  town_marina_maya: {
    name: 'Maya Seow', at: [177, 135], art: 'rq_aisha', tint: 'hue-rotate(30deg) saturate(0.90)', contact: true,
    examine: 'Maya organises the gatherings on the promenade.',
    greeting: 'I try to leave the bay walk wide enough for both a pram and someone carrying two bowls of laksa.',
    question: 'What happens on the promenade?', answer: 'Sketchers come down early. By evening the walkers have the whole sunset to themselves.',
  },
  town_marina_jolene: {
    name: 'Jolene Ng', at: [177, 141], art: 'rq_nadia', tint: 'hue-rotate(-38deg) saturate(0.85)', contact: true,
    examine: 'Jolene carries stock between the market tables.',
    greeting: 'If you see a crate of bowls with a blue ribbon, it’s mine. I’ve already been back to the wrong stall twice.',
    question: 'When do the hawkers open?', answer: 'You can still get a bite after dark. The shutters come partway down, but the hawkers keep the lamps on.',
  },
  town_marina_wei: {
    name: 'Wei Shen', at: [202, 145], art: 'rq_wei_jie', tint: 'hue-rotate(40deg) saturate(0.81)', routine: 'night',
    examine: 'A lighting technician with a pouch of lamp fittings.',
    remark: 'That lamp’s been flickering again.',
    greeting: 'I wait for dusk to check these lamps. In daylight you can’t see which ones have gone dim.',
    question: 'What takes the longest to light?', answer: 'The lamps facing the water. I step back after each one to see whether the reflection sits in line.',
  },

  // Punggol Point
  town_punggol_fen: {
    name: 'Auntie Fen', at: [451, 40], art: 'hawker', tint: 'hue-rotate(26deg) saturate(0.78)', contact: true,
    examine: 'A riverside cook with a folded towel over one shoulder.',
    greeting: 'There’s a breeze here even when the kitchen’s roasting. I come out every time the broth needs ten more minutes.',
    question: 'What’s bubbling in the pot?', answer: 'Stock for noodle soup. I start it before the fishermen arrive so it’s ready for their morning break.',
  },
  town_punggol_samir: {
    name: 'Samir', at: [437, 50], art: 'rq_hafiz', tint: 'hue-rotate(-34deg) saturate(0.84)', contact: true,
    examine: 'A boardwalk volunteer checking which rail needs fixing.',
    greeting: 'The boards change after a long rain. Some swell so much I have to reset the screws when they dry.',
    question: 'Where’s a good spot to watch the water?', answer: 'Try the quieter end of the walk. If the anglers are there already, listen for the little splash when they cast.',
  },
  town_punggol_elaine: {
    name: 'Elaine', at: [449, 43], art: 'rq_ranger_siti', tint: 'hue-rotate(43deg) saturate(0.71)', routine: 'villager',
    examine: 'A regular at the waterway who keeps a list of local birds.',
    remark: 'Was that a kingfisher by the rail?',
    greeting: 'I’m on my second lap. There was a kingfisher on the rail earlier and I hope it comes back.',
    question: 'How do you spot a kingfisher?', answer: 'Listen first. By the time you’ve seen the flash of blue, it’s usually on its way under the bridge.',
  },

  // Kranji Village
  town_kranji_muthu: {
    name: 'Muthu', at: [448, 139], art: 'farmer', tint: 'hue-rotate(35deg) saturate(0.81)', contact: true,
    examine: 'The village seed keeper with a tin full of labelled envelopes.',
    greeting: 'There’s room in this tin for next season’s seeds if I stop keeping every pretty bean I find.',
    question: 'What’s growing this season?', answer: 'The leafy greens like the cooler mornings. I keep a little patch for herbs where I can shade them in the afternoon.',
  },
  town_kranji_iman: {
    name: 'Nur Iman', at: [449, 141], art: 'rq_rosnah', tint: 'hue-rotate(-30deg) saturate(0.83)', contact: true,
    examine: 'The nursery grower brushing soil off a stack of pots.',
    greeting: 'Keep to the path round these. The seedlings are just big enough to mistake for weeds.',
    question: 'Why keep them in small pots?', answer: 'They can put their roots out a little at a time. I move them into the bigger beds once they’re strong enough for a hard rain.',
  },
  town_kranji_hoon: {
    name: 'Ah Hoon', at: [454, 137], art: 'life_ah_huat', tint: 'hue-rotate(39deg) saturate(0.75)', routine: 'early',
    examine: 'An orchard hand with a piece of raffia around his thumb.',
    remark: 'The shady branches can wait another day.',
    greeting: 'The fruit on the shady branches takes its time. I make one round before breakfast and another before the market opens.',
    question: 'What’s the raffia for?', answer: 'I tie it to the branches I’ve checked so I can show my nephew where we left off.',
  },

  // Temasek Camp
  town_temasek_farah: {
    name: 'Farah', at: [260, 297], art: 'museum_curator', tint: 'hue-rotate(38deg) saturate(0.77)', contact: true,
    examine: 'The camp archivist with a ledger tucked under her elbow.',
    greeting: 'Excavations are half walking, half writing down where you walked. That’s what the ledger is for.',
    question: 'What do you keep in it?', answer: 'Sketches of the walls, where each tray of finds came from, and which test pits to cover before it rains.',
  },
  town_temasek_prakash: {
    name: 'Prakash', at: [260, 299], art: 'rq_kumar', tint: 'hue-rotate(-24deg) saturate(0.84)', contact: true,
    examine: 'A conservator brushing grit from a finds tray.',
    greeting: 'I’ve cleared this side of the table for the next tray. Please leave the numbered tags where they are.',
    question: 'What’s in the trays?', answer: 'Mostly small sherds. The pieces with a rim tell us how wide a bowl was, even if we never find the rest of it.',
  },
  town_temasek_meiqi: {
    name: 'Mei Qi', at: [259, 312], art: 'rq_madam_tan', tint: 'hue-rotate(38deg) saturate(0.81)', routine: 'rover',
    examine: 'A camp cook airing a bundle of dry firewood.',
    remark: 'The firewood’s dry at last.',
    greeting: 'By late morning everyone in the camp has an opinion about the soup and nobody wants to leave a find long enough to stir it.',
    question: 'When’s the best time for a bowl?', answer: 'Before the afternoon shift carries the last ladleful back to the trenches.',
  },

  // Rift Outpost
  town_rift_halimah: {
    name: 'Halimah', at: [259, 206], art: 'rq_zainab', tint: 'hue-rotate(-33deg) saturate(0.79)', contact: true,
    examine: 'The outpost quartermaster with a tidy stack of tally slips.',
    greeting: 'We count the blankets more often than the blades. People forget how cold it gets out here after the light goes.',
    question: 'What goes in an outpost kit?', answer: 'A dry blanket, a spare lamp and enough food to share with the person who packed neither.',
  },
  town_rift_yusuf: {
    name: 'Yusuf', at: [257, 207], art: 'mercenary_spear_guard', tint: 'hue-rotate(28deg) saturate(0.86)', contact: true,
    examine: 'A ward tender checking the fittings on his lamp.',
    greeting: 'Wind’s coming off the crossing today. I’ve tied the lamps down so they stay lit when a gust comes through.',
    question: 'Which way is safe to walk?', answer: 'Stay by the lamps in the outpost until you’re ready to cross. Out past them you need to watch the ground and the creatures.',
  },
  town_rift_linette: {
    name: 'Linette', at: [255, 216], art: 'mage', tint: 'hue-rotate(37deg) saturate(0.79)', routine: 'night',
    examine: 'A stargazer keeping a weather log for the watch.',
    remark: 'The clouds are thinning over the crossing.',
    greeting: 'I can’t always see the stars from here, but the way the clouds move tells me when the next watch should take a coat.',
    question: 'What have you seen from the watch?', answer: 'A gap in the clouds just over the crossing. I’m hoping it’ll spread and give the watch a better view.',
  },

  // Transit Road, Nee Soon Camp
  town_transit_suhana: {
    name: 'Suhana', at: [456, 154], art: 'transit_mapmaker', tint: 'hue-rotate(27deg) saturate(0.84)', contact: true,
    examine: 'Suhana keeps the neighbours’ notices dry under a clear cover.',
    greeting: 'If you’ve come about the lost umbrella, the owner picked it up. Someone has put up a notice for a lost lunchbox now.',
    question: 'Who uses the notice board?', answer: 'It’s mostly neighbours offering spare cuttings or asking who found their keys. I clear off the old notes before they go soggy.',
  },
  town_transit_leena: {
    name: 'Leena', at: [453, 158], art: 'transit_caretaker', tint: 'hue-rotate(-24deg) saturate(0.87)', contact: true,
    examine: 'A community gardener with a handful of dry seed pods.',
    greeting: 'All the pots by the flats started with three families trading cuttings. Now we swap them with people on the other side of the station.',
    question: 'Can I grow plants in the shade?', answer: 'Look at the small pots tucked beside the benches. Some plants like it there, especially in the afternoon heat.',
  },
  town_transit_arun: {
    name: 'Arun', at: [433, 155], art: 'rq_rajoo', tint: 'hue-rotate(32deg) saturate(0.79)', routine: 'villager',
    examine: 'Arun is on his way home with a breakfast packet.',
    remark: 'Better carry the prata flat this time.',
    greeting: 'I was going straight home until I smelled the prata. Now I’ll be in two journeys’ worth of trouble for taking so long.',
    question: 'What do you order?', answer: 'One plain prata, one egg, and tea for the way back. I always finish the tea before I reach the flats.',
  },

  // Changi Village
  town_changi_dev: {
    name: 'Dev', at: [259, 53], art: 'rq_osman', tint: 'hue-rotate(-30deg) saturate(0.87)', contact: true,
    examine: 'A jetty watch keeper with a list of tide times.',
    greeting: 'Watch your step near the jetty. The boards look dry long before the spray stops making them slippery.',
    question: 'When do the boats go out?', answer: 'Some leave while the hawkers are just lifting their shutters. I mark the busy times so the walkers can leave room for the crews.',
  },
  town_changi_noreen: {
    name: 'Noreen', at: [255, 54], art: 'rq_ranger_boon', tint: 'hue-rotate(31deg) saturate(0.82)', contact: true,
    examine: 'A net mender with cord and a wooden shuttle.',
    greeting: 'Hold that corner if you like. A good net lies flat when all the new knots are pulled to the same size.',
    question: 'Where do you mend the nets?', answer: 'On the dry side of the village lane. There’s enough shade there to work without bringing the nets indoors.',
  },
  town_changi_jasmine: {
    name: 'Jasmine', at: [253, 54], art: 'rq_keeper_hui', tint: 'hue-rotate(-31deg) saturate(0.83)', routine: 'rover',
    examine: 'A village courier with canvas panniers.',
    remark: 'The parcels for the jetty are in this bag.',
    greeting: 'I carry the morning deliveries down from the station. People remember which bag their order is in better than I do.',
    question: 'What’s the hardest thing to deliver?', answer: 'Soup. You learn every bump in the lane very quickly when soup is in the back bag.',
  },
};
