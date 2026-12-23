// The original guide and both shopkeepers retain their stable service IDs.
// Everyone else has the ordinary villager interaction between raids.
const residents = {
  johor_bahru: {
    guide: ['Auntie Mei', 'Baker', 'Mei turns a tray of banana cakes out of her wood-fired oven just before the morning buses arrive.'],
    shop: ['Kumar', 'Provisioner', 'Kumar ties leaf-wrapped parcels for commuters crossing the Causeway.'],
    hawker: ['Kak Aina', 'Mee rebus cook', 'Aina ladles thick mee rebus gravy over yellow noodles and adds half a lime.'],
    smith: ['Rafiq', 'Blacksmith', 'Rafiq turns a glowing bar in his tongs, ready to forge another latch for a shophouse on Jalan Tan Hiok Nee.'],
    carpenter: ['Jia Wen', 'Joiner', 'Jia Wen pencils a line across a resak board for the new bakery shelves.'],
    porter: ['Muthu', 'Market porter', 'Muthu checks the label on a crate of Josapine fibre bound for the morning market.'],
  },
  melaka: {
    guide: ['Pak Idris', 'Trishaw driver', 'Idris tests his trishaw bell before picking up passengers near Dutch Square.'],
    shop: ['Madam Tan', 'Haberdasher', 'Madam Tan keeps her tiniest buttons in a blue and white porcelain jar.'],
    hawker: ['Devan', 'Teh tarik vendor', 'Devan pours teh tarik between two mugs until a thick cap of foam forms.'],
    smith: ['Raymond', 'Bell founder', 'Raymond sets aside a small bronze ingot for the trishaw bells he casts by the river.'],
    carpenter: ['Suria', 'Cabinetmaker', 'Suria measures a teak drawer for a spice cabinet on Jonker Street.'],
    porter: ['Arun', 'Quay porter', 'Arun wedges paper between the jars in his crate to keep them from knocking together on the quay.'],
  },
  george_town: {
    guide: ['Uncle Boon', 'Mural painter', 'Boon mixes colours for his next mural of the clan jetties.'],
    shop: ['Farah', 'Spice merchant', 'Farah splits a fresh nutmeg to show the red lace of mace inside.'],
    hawker: ['Ah Seng', 'Char koay teow cook', 'Seng waits for the wok to smoke before tossing in the flat rice noodles.'],
    smith: ['Roslan', 'Jetty smith', 'Roslan heats a bar of iron to make mooring rings for the clan jetties.'],
    carpenter: ['Pei Ling', 'Jetty carpenter', 'Pei Ling marks the rotten ends of a board to show how much of the walkway needs replacing.'],
    porter: ['Dinesh', 'Spice porter', 'Dinesh has tied up a crate of fresh nutmeg. Even the twine smells of mace.'],
  },
  batam: {
    guide: ['Sari', 'Signal electrician', 'Sari checks the wiring of the shipyard signal lamps before the next ferry comes in.'],
    shop: ['Pak Hendro', 'Parts dealer', 'Hendro can find the right spare part for any boat in Sekupang.'],
    hawker: ['Bayu', 'Otak-otak cook', 'Bayu grills otak-otak over charcoal until the edges of the leaf wrappers curl.'],
    smith: ['Fajar', 'Shipyard smith', 'Fajar checks a billet for cracks before rolling it into rivets for a ferry hull.'],
    carpenter: ['Dewi', 'Boat carpenter', 'Dewi marks out a replacement bench for a workboat at Tanjung Uncang.'],
    porter: ['Joko', 'Dock porter', 'Joko braces a crate of copper coils against his hip as he waits for the gangway to clear.'],
  },
  tanjung_pinang: {
    guide: ['Ibu Rina', 'Fisher', 'Rina checks her fishing nets for tears as the boats return from Penyengat.'],
    shop: ['Lina', 'Shell merchant', 'Lina arranges shells by the colour of their spirals in the shop window.'],
    hawker: ['Bu Yati', 'Gonggong vendor', 'Yati serves fresh gonggong with a little bowl of chilli dip.'],
    smith: ['Ilham', 'Anchor smith', 'Ilham turns a hot billet with his tongs to draw out the curved arm of a boat anchor.'],
    carpenter: ['Sinta', 'Stilt-house carpenter', 'Sinta checks the fit of a floorboard for a house built above the tideline.'],
    porter: ['Bambang', 'Ferry porter', 'Bambang packs sea glass in strips of pandan for the crossing from Penyengat.'],
  },
  pekanbaru: {
    guide: ['Arif', 'Ferry pilot', 'Arif watches the currents on the Siak before steering his ferry out.'],
    shop: ['Bu Nur', 'Songket merchant', 'Nur unfolds a length of Riau songket to show the gold threads catching the light.'],
    hawker: ['Pak Agus', 'Asam pedas cook', 'Agus dishes up bowls of tangy asam pedas with river fish at the landing.'],
    smith: ['Rizal', 'Mill smith', 'Rizal compares a bar of iron with the worn teeth on a mill gear from the Siak.'],
    carpenter: ['Lestari', 'Loom maker', 'Lestari measures the gap between the two rails of a songket loom.'],
    porter: ['Wawan', 'Coffee porter', 'Wawan reads the estate mark on a crate of Liberica cherries from upriver.'],
  },
  village_johor_bahru: {
    grower: ['Salmah', 'Pineapple grower', 'Salmah turns a Josapine pineapple to check the colour at its base before packing it.'],
    tapper: ['Jamal', 'Rubber tapper', 'Jamal has just collected the last pail of latex from the trees beyond Kampung Damar.'],
    sawyer: ['Choong', 'Sawyer', 'Choong checks the grain on the cut end of a merbau log before sawing the next plank.'],
  },
  village_melaka: {
    potter: ['Siew Lin', 'Blueware potter', 'Siew Lin paints a fine blue vine around the shoulder of a new jar.'],
    clerk: ['Imran', 'Counting-house clerk', 'Imran draws a line in his ledger for every crate of pottery loaded onto the scow.'],
    kilner: ['Krishnan', 'Kiln tender', 'Krishnan taps two new bricks together and listens for a clear ring.'],
  },
  village_george_town: {
    spicer: ['Harun', 'Spice blender', 'Harun opens a jar of fresh mace and adds a pinch to his cinnamon blend.'],
    tea_picker: ['Yee Ching', 'Tea picker', 'Yee Ching fills her basket with the tender tips of the tea bushes above Kampung Pala.'],
    miller: ['Suresh', 'Flour miller', 'Suresh rubs a little flour between his fingers before tying the last sack shut.'],
  },
  village_batam: {
    shipwright: ['Ridwan', 'Shipwright', 'Ridwan tests a newly fitted wheel for play before a cargo boat leaves the yard.'],
    weaver: ['Ratih', 'Cloth weaver', 'Ratih unrolls a length of cotton she wove for the local batik makers.'],
    mechanic: ['Ayu', 'Winch mechanic', 'Ayu uses a short wrench to tighten a loose bolt on the cargo winch.'],
  },
  village_tanjung_pinang: {
    angler: ['Zainal', 'Reef angler', 'Zainal holds up a snapper he caught just beyond the reef at dawn.'],
    netmaker: ['Rosa', 'Net maker', 'Rosa knots a fresh section of mesh into a torn anchovy net at the landing.'],
    salter: ['Yusuf', 'Fish salter', 'Yusuf heaps coarse salt into a basket for the drying racks at Kampung Karang.'],
  },
  village_pekanbaru: {
    roaster: ['Bagus', 'Coffee roaster', 'Bagus shakes a pan of Liberica beans and listens for the first crack.'],
    basketmaker: ['Melati', 'Basket maker', 'Melati tucks the last strip of rattan under the rim of a new coffee basket.'],
    miller: ['Hasan', 'Sago miller', 'Hasan weighs a sack of fine white sago flour for the river traders.'],
  },
};

export const OVERSEAS_RESIDENTS = Object.fromEntries(Object.entries(residents).flatMap(([settlement, group]) =>
  Object.entries(group).map(([job, [name, occupation, examine]]) => [settlement + '_' + job, {
    name, occupation, examine, settlement, level: 0, attackable: false, wander: 0,
    ...(job === 'shop' || job === 'hawker'
      ? { role: 'shop', shop: job === 'shop' ? 'general' : 'hawker' }
      : { role: 'dialogue', dialogue: 'villager' }),
  }])));
