// Posts use authored tiles, so the residents live in the same neighbourhoods
// on either map. Errand contacts keep their posts while neighbours have their
// own daily routes. All wear palette variants of existing painted townsfolk.
// A `roomy` resident's post keeps every tile round it clear (townResidents.js).
const ORIGINAL_RESIDENTS = {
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
    name: 'Rani', at: [61, 54], roomy: true, art: 'rq_priya', tint: 'hue-rotate(28deg) saturate(0.78)', routine: 'rover',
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
    name: 'Uncle Hock', at: [81, 65], roomy: true, art: 'rq_uncle_seng', tint: 'hue-rotate(47deg) saturate(0.74)', contact: true,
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

export const TOWN_EXPANSION_RESIDENTS = {
  // Kampong Glam’s Neighbourhood Kitchen
  town_kampong_salma: {
    name: 'Cik Salma', at: [49, 45], art: 'life_faridah', tint: 'hue-rotate(-42deg) saturate(0.82)', contact: true,
    examine: 'Salma keeps a pair of tongs tucked into her apron.',
    greeting: 'If you brought something to cook, the range is hot. I keep the low end of the table clear for the children.',
    question: 'Who uses the kitchen?', answer: 'People with one burner at home, people feeding ten cousins and people who just like having company while they cook.',
  },
  town_kampong_faris: {
    name: 'Faris', at: [45, 47], art: 'rq_kamal', tint: 'hue-rotate(68deg) saturate(0.84)', contact: true,
    examine: 'Faris carries a little tin of plant labels.',
    greeting: 'Take a pinch of soil between your fingers. If it holds together, leave the watering can where it is.',
    question: 'What can I grow here?', answer: 'The sunny beds suit chilli. If you want to try, ask the farmer for seeds and leave a gap between plants.',
  },

  // Chinatown’s Lantern Court
  town_chinatown_xiu: {
    name: 'Xiu Lan', at: [93, 56], roomy: true, art: 'rq_mei_ling', tint: 'hue-rotate(58deg) saturate(0.79)', contact: true,
    examine: 'Xiu Lan trims the edges of a red paper lantern.',
    greeting: 'Pick up a sheet by two corners. The paper from this press is stronger along the reed fibres.',
    question: 'What are you making today?', answer: 'Lanterns with cut-out windows. When you light them, the flowers fall across the wall.',
  },
  town_chinatown_beng: {
    name: 'Ah Beng', at: [92, 60], roomy: true, art: 'rq_uncle_seng', tint: 'hue-rotate(-49deg) saturate(0.84)', contact: true,
    examine: 'Ah Beng repairs the drawers of a travelling medicine chest.',
    greeting: 'I put the tray of clean vials to the left of the mortar. Help yourself to a corner of the table if you’re brewing.',
    question: 'Why is the chest so small?', answer: 'My grandfather carried it on foot. He packed the heaviest jars on the bottom so it wouldn’t tip when he set it down.',
  },

  // Pulau Ubin’s Boatbuilders’ Yard
  town_ubin_hassan: {
    name: 'Pak Hassan', at: [186, 34], roomy: true, art: 'life_ubin_dad', tint: 'hue-rotate(-42deg) saturate(0.86)', contact: true,
    examine: 'Hassan tests a length of wood against a straightedge.',
    greeting: 'The workbench is for everyone. Hang the tools on their hooks when you’re done, or we’ll be looking in the shavings all afternoon.',
    question: 'Do you still build boats here?', answer: 'Mostly we keep the old ones afloat. A good repair lets a boat keep the parts that were sound to begin with.',
  },
  town_ubin_lina: {
    name: 'Lina Teo', at: [197, 36], art: 'life_hiker', tint: 'hue-rotate(-57deg) saturate(0.74)', contact: true,
    examine: 'Lina holds a length of fishing cord and a wooden float.',
    greeting: 'A stiff stick makes a poor float. I use the light offcuts and sand down the corners.',
    question: 'What do you make on the benches?', answer: 'Anything small enough to hold in your lap. I’ve seen fishing floats, jewellery and a little wooden bird that actually flapped.',
  },
  town_ubin_aminah: {
    name: 'Mak Aminah', at: [175, 40], art: 'life_ubin_mum', tint: 'hue-rotate(34deg) saturate(0.82)', contact: true,
    examine: 'Aminah checks the seedlings in the kampong’s shared garden.',
    greeting: 'There’s room to plant by the tea counter. If you’ve just watered a bed, turn the little marker so the next person knows.',
    question: 'Who uses these beds?', answer: 'Anyone who needs a few leaves for dinner. We put the tables well back from the path so people can sit without holding up the bicycles.',
  },
  town_ubin_siew: {
    name: 'Auntie Siew', at: [200, 53], art: 'life_auntie_kim', tint: 'hue-rotate(-42deg) saturate(0.85)', contact: true,
    examine: 'Siew wipes down the tables before the next boat arrives.',
    greeting: 'The cooking range is just behind me. You can eat here and still see when your boat pulls in.',
    question: 'What’s good to eat on the island?', answer: 'Whatever came in on the first boat. Put it on the grill, then ask Aminah if she has any pandan to spare.',
  },

  // Marina Bay’s Evening Gardens
  town_marina_imran: {
    name: 'Imran Low', at: [173, 136], roomy: true, art: 'rq_wei_jie', tint: 'hue-rotate(-52deg) saturate(0.86)', contact: true,
    examine: 'Imran has a hand-written programme tucked behind his music stand.',
    greeting: 'You can practise here even if you’ve only just learnt your first tune. I’ll hold the page down if the breeze picks up.',
    question: 'What’s on tonight?', answer: 'A short set by the fountain. I leave the last slot open for someone who puts their hand up on the day.',
  },
  town_marina_celia: {
    name: 'Celia Tan', at: [172, 140], art: 'rq_nadia', tint: 'hue-rotate(51deg) saturate(0.79)', contact: true,
    examine: 'Celia writes the garden programme in chalk.',
    greeting: 'The garden smells of orchids until someone lights the grill. Then we all stop pretending we aren’t hungry.',
    question: 'Where should I sit for the music?', answer: 'Near the planter if you want shade. By the fountain if you want to catch the first note.',
  },

  // Changi Village’s Fishers’ Court
  town_changi_suresh: {
    name: 'Suresh', at: [257, 60], roomy: true, art: 'rq_osman', tint: 'hue-rotate(43deg) saturate(0.79)', contact: true,
    examine: 'Suresh fans the grill with a plaited palm leaf.',
    greeting: 'Come over to the dry side of the court. The fishers share this grill once the morning catch has been sorted.',
    question: 'How do you know the grill is ready?', answer: 'Wait until the roar dies down and the coals go white. That’s when you can cook without charring everything.',
  },
  town_changi_adeline: {
    name: 'Adeline Goh', at: [259, 59], roomy: true, art: 'rq_keeper_hui', tint: 'hue-rotate(47deg) saturate(0.76)', contact: true,
    examine: 'Adeline keeps a row of finished wooden floats beside the bench.',
    greeting: 'The long bench is for shaping wood. Leave the other end clear so people can carry their baskets past.',
    question: 'Why are the floats painted?', answer: 'A bright stripe is easy to pick out in the chop. Mine are orange, like the lamps along the court.',
  },

  // Punggol Point’s Picnic Green
  town_punggol_meena: {
    name: 'Meena', at: [442, 53], art: 'rq_priya', tint: 'hue-rotate(-38deg) saturate(0.86)', contact: true,
    examine: 'Meena is setting out a stack of enamel plates.',
    greeting: 'You can bring a picnic or cook one here. Set your basket down before you decide which bench has the best view.',
    question: 'Who looks after the green?', answer: 'We take turns. I look after the cooking area and Han leaves the plants a bucket of water every morning.',
  },
  town_punggol_han: {
    name: 'Han Wei', at: [448, 54], art: 'rq_hafiz', tint: 'hue-rotate(51deg) saturate(0.73)', contact: true,
    examine: 'Han has one trouser knee dusty from planting.',
    greeting: 'You’re welcome to use the garden beds. There’s room to walk all the way round, even with a picnic basket.',
    question: 'What do you plant by the water?', answer: 'I try the plants that mind wet feet least. On hot afternoons they get thirsty just like everything else.',
  },

  // Kranji Village’s Growing Yard
  town_kranji_nasreen: {
    name: 'Nasreen', at: [456, 142], art: 'rq_rosnah', tint: 'hue-rotate(47deg) saturate(0.78)', contact: true,
    examine: 'Nasreen carries a seed tray balanced on one arm.',
    greeting: 'The village beds are still open for planting. Here in the yard, you can gather herbs or take them straight to the tea counter.',
    question: 'Why do you grow chilli here?', answer: 'So we can pick it fresh for the kitchen and keep a few pods for brewing. It also makes the bench smell wonderful.',
  },
  town_kranji_jit: {
    name: 'Jit Singh', at: [458, 141], art: 'life_ah_huat', tint: 'hue-rotate(-50deg) saturate(0.82)', contact: true,
    examine: 'Jit is setting a clean vial into a wooden rack.',
    greeting: 'Bring a clean vial if you’re brewing. I keep the table clean, but I can’t do much about what was in the bottle before.',
    question: 'Where do you get your herbs?', answer: 'A few paces that way. Growing our own means I know what’s in every jar.',
  },

  // Temasek Camp’s Conservation Yard
  town_temasek_suraya: {
    name: 'Suraya', at: [259, 292], art: 'rq_madam_tan', tint: 'hue-rotate(-48deg) saturate(0.83)', contact: true,
    examine: 'Suraya’s brush is no thicker than a matchstick.',
    greeting: 'We do the patient work up here. A find comes in covered in soil and leaves on a cushion with its own label.',
    question: 'Can I work at the restoration bench?', answer: 'Yes, if you’ve brought a find to restore. Use the empty tray so your pieces don’t get mixed up with ours.',
  },
  town_temasek_ming: {
    name: 'Ming An', at: [257, 291], art: 'rq_kumar', tint: 'hue-rotate(58deg) saturate(0.74)', contact: true,
    examine: 'Ming An turns a new clay cup between his palms.',
    greeting: 'I make copies on the wheel so visitors can handle the shapes. The excavated pieces are safe in the trays.',
    question: 'How do you copy a broken bowl?', answer: 'Start with what’s still there. One piece of a curved rim tells you a surprising amount about the size.',
  },

  // The Rift Outpost’s Quartermaster’s Yard
  town_rift_idris: {
    name: 'Idris', at: [263, 206], art: 'mercenary_spear_guard', tint: 'hue-rotate(-46deg) saturate(0.73)', contact: true,
    examine: 'Idris inspects a hammer handle for cracks.',
    greeting: 'Bring your ore to the furnace or take your bars straight to the anvil. If you mean to cross the Rift, check your kit first.',
    question: 'What breaks most often?', answer: 'Fastenings. Everyone checks the edge of a blade and forgets to look at the buckle that holds it at their side.',
  },
  town_rift_esme: {
    name: 'Esme', at: [265, 207], art: 'mage', tint: 'hue-rotate(-64deg) saturate(0.86)', contact: true,
    examine: 'Esme has replaced the glass in a weather-beaten lantern.',
    greeting: 'I keep a spare lamp ready for returning patrols. The forge gives us light to do repairs when the wind takes the lamps out.',
    question: 'Which lamps mark the safe path?', answer: 'The ones with unbroken glass. If you see an open flame farther off, check who’s holding it before you follow.',
  },

  // Transit Road’s Community Garden
  town_transit_mala: {
    name: 'Mala', at: [437, 160], art: 'transit_caretaker', tint: 'hue-rotate(47deg) saturate(0.79)', contact: true,
    examine: 'Mala is writing plant names on the backs of old envelopes.',
    greeting: 'The beds by the flats are for everyone. Take some mint with you, or use the range if you have time for lunch.',
    question: 'Who built the beds?', answer: 'Neighbours who kept leaving pots on the stairs. We set the beds here so everyone could get to their front doors again.',
  },
  town_transit_daniel: {
    name: 'Daniel Ong', at: [440, 160], art: 'transit_mapmaker', tint: 'hue-rotate(-48deg) saturate(0.81)', contact: true,
    examine: 'Daniel carries a wooden stool with a leg that needs sanding.',
    greeting: 'You can craft at the table. If you need somewhere to set a wet pot, use the bench with the newspaper on it.',
    question: 'Where did the furniture come from?', answer: 'People brought down what they had. The first bench was two dining chairs with a plank between them.',
  },
};

export const TOWN_RESIDENTS = { ...ORIGINAL_RESIDENTS, ...TOWN_EXPANSION_RESIDENTS };
