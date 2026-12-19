// Class jobs for the fantasy ranged, magic and dance classes: merchant, archer,
// ranger, pistoler, sniper, ninja, wizard, sorcerer, priest, zealot, dancer.
// Format: index.js; writing guide: docs/class-quests.md.
export const CLASS_QUESTS = {
  // Wards, runes and spell-lights for the town.
  wizard: {
    life: 'enchanting',
    quests: [
      {
        id: 'cq_wizard_paper_wards', name: 'Paper Wards', giver: 'town_chinatown_xiu',
        desc: 'Press paper for lantern wards in Chinatown and put out the wisps that keep blowing them out.',
        offer: 'A wizard’s ward holds best on fresh reed paper. Press two sheets in Lantern Court and I’ll paint the sigils. The will-o’-wisps keep snuffing the lanterns, so see them off too.',
        thanks: 'The wards glow a soft blue. No wisp will come near the lane tonight.',
        steps: [
          { kind: 'give', item: 'reed_paper', qty: 2, zone: 'Chinatown',
            via: [{ need: 'paper_reed', qty: 2, obj: 'mint_verge' }, { obj: 'paper_press', make: true }],
            text: 'Press two sheets of reed paper for Xiu Lan’s wards', label: 'Two sheets, ready for sigils.',
            say: 'Lovely and even. I’ll paint while you deal with the wisps.' },
          { kind: 'kill', family: 'will_o_wisp', qty: 4, text: 'Put out the will-o’-wisps snuffing the lanterns' },
          { kind: 'talk', text: 'Tell Xiu Lan the wisps are gone', reply: 'The wisps won’t trouble your lanterns.',
            say: 'Then let’s hang the wards. Your spells and my paper, a good pair.' },
        ],
      },
      {
        id: 'cq_wizard_rune_restock', name: 'Rune Restock', giver: 'rq_madam_tan', effort: 1.2,
        desc: 'Restock Ah Beng’s travelling chest with mind runes and test a mosquito-repelling charm.',
        offer: 'Ah Beng carries my remedies to the villages, and he wants a charm against mosquitoes. Buy twenty mind runes at the Chinatown magic shop for his chest, then try the charm on a few of the pests.',
        thanks: 'The charm works and the chest is stocked. You may teach me a cantrip one day.',
        steps: [
          { kind: 'give', to: 'town_chinatown_beng', item: 'mind_rune', qty: 20, via: [{ shop: 'mage' }], zone: 'Chinatown',
            text: 'Buy twenty mind runes and pack them in Ah Beng’s chest', label: 'Twenty mind runes for the chest.',
            say: 'Bottom drawer, under the heavy jars, so the chest won’t tip. Now go and try that charm.' },
          { kind: 'kill', family: 'mosquito', qty: 5, text: 'Test the repelling charm on mosquitoes' },
          { kind: 'talk', text: 'Tell Madam Tan the charm works', reply: 'The mosquitoes fled from the charm.',
            say: 'Good. I’ll write it into my book, with your name in the margin.' },
        ],
      },
      {
        id: 'cq_wizard_bay_lights', name: 'Spell-Lights for the Bay', giver: 'town_marina_imran', effort: 1.3,
        desc: 'Bring air runes for the night show’s spell-lights and shoo the imps off the stage.',
        offer: 'The night show needs spell-lights over the water, and Celia says only a wizard can keep them lit. She needs thirty air runes from the magic shop here. Mind the imps; they love anything that sparkles.',
        thanks: 'The lights danced over the bay all night. The crowd thought it was part of the act.',
        steps: [
          { kind: 'give', to: 'town_marina_celia', item: 'air_rune', qty: 30, via: [{ shop: 'mage' }], zone: 'Marina Bay',
            text: 'Buy thirty air runes for Celia Tan’s spell-lights', label: 'Thirty air runes for the lights.',
            say: 'Perfect. I’ll lay them out along the railing. Can you keep the imps away while I do?' },
          { kind: 'kill', family: 'imp', qty: 4, text: 'Shoo the imps away from the stage' },
          { kind: 'talk', text: 'Tell Imran Low the lights are ready', reply: 'The spell-lights are ready over the water.',
            say: 'Then we play the first song in the light you made. Stay for it.' },
        ],
      },
    ],
  },

  // Buying low in one market, selling high in the next, and keeping the road safe.
  merchant: {
    life: 'hawkering',
    quests: [
      {
        id: 'cq_merchant_spice_run', name: 'The Spice Run', giver: 'town_chinatown_beng', effort: 1.4,
        desc: 'Carry turmeric from Chinatown to Kampong Glam, mind the bandits, and bring pandan back to sell.',
        offer: 'Turmeric is cheap in Chinatown and Cik Salma pays well for it in Kampong Glam. Pandan goes the other way. Buy low, sell high, and watch the road: bandits know a merchant’s cart when they see one.',
        thanks: 'Turmeric sold, pandan bought, cart not robbed. That’s a merchant’s day done properly.',
        steps: [
          { kind: 'give', to: 'town_kampong_salma', item: 'turmeric', qty: 3, via: [{ shop: 'hawker' }], zone: 'Chinatown',
            text: 'Buy three turmeric in Chinatown and sell them to Cik Salma in Kampong Glam', label: 'Three roots of turmeric, best price on the island.',
            say: 'Bright yellow all the way through. Fair price, fair trader. Now mind the road home.' },
          { kind: 'kill', family: 'bandit', qty: 4, text: 'See off the bandits watching the trade road' },
          { kind: 'give', item: 'pandan_leaves', qty: 4, via: [{ shop: 'hawker' }], zone: 'Kampong Glam',
            text: 'Buy four bundles of pandan in Kampong Glam for Ah Beng’s cart', label: 'Four bundles of pandan, still fragrant.',
            say: 'Smell that! These will sell by lunchtime. You have a nose for a bargain.' },
        ],
      },
      {
        id: 'cq_merchant_island_provisions', name: 'Provisions for the Island', giver: 'town_ubin_mariam', effort: 1.2,
        desc: 'Bring bait from the city and eggs from Kranji to the villagers of Pulau Ubin.',
        offer: 'The ferry merchant is late again, and the village is running short. Pak Hassan needs fishing bait from the Marina Bay shop, and Auntie Siew wants fresh eggs from the Kranji farms. Then come and settle the account with me.',
        thanks: 'The village is stocked and the books balance. You can trade with Ubin any time.',
        steps: [
          { kind: 'give', to: 'town_ubin_hassan', item: 'fishing_bait', qty: 10, via: [{ shop: 'shopkeeper' }], zone: 'Marina Bay',
            text: 'Buy ten fishing bait in Marina Bay and ferry them to Pak Hassan', label: 'Ten tins of bait, straight from the city.',
            say: 'Good bait at last! The kelong fish won’t know what hit them.' },
          { kind: 'give', to: 'town_ubin_siew', item: 'egg', qty: 4, via: [{ shop: 'hawker' }], zone: 'Kranji Farmlands',
            text: 'Buy four fresh eggs at Kranji and bring them to Auntie Siew', label: 'Four eggs, not one cracked on the ferry.',
            say: 'Not a crack on them! Kaya for everyone this weekend.' },
          { kind: 'talk', text: 'Settle the account with Mariam', reply: 'Bait and eggs delivered. Here’s the bill.',
            say: 'Paid in full, with a little extra for the ferry fare. Come back when we run low.' },
        ],
      },
      {
        id: 'cq_merchant_ring_for_a_guest', name: 'A Ring for a Guest', giver: 'rq_wei_jie',
        desc: 'Find a gold ring for a hotel guest’s gift and collect the payment.',
        offer: 'A guest wants a gold ring for Celia Tan’s birthday, and he wants it tonight. Buy one from the shop here and deliver it. His son Imran plays in the band; he’ll pay you on his father’s behalf.',
        thanks: 'The guest says it was the best gift he ever gave. He asked for your card.',
        steps: [
          { kind: 'give', to: 'town_marina_celia', item: 'gold_ring', qty: 1, via: [{ shop: 'shopkeeper' }], zone: 'Marina Bay',
            text: 'Buy a gold ring in Marina Bay and deliver it to Celia Tan', label: 'A gold ring, with the guest’s compliments.',
            say: 'For me? Oh, it fits perfectly. Tell him thank you a hundred times.' },
          { kind: 'talk', to: 'town_marina_imran', text: 'Collect the payment from Imran Low', reply: 'Your father’s ring has been delivered.',
            say: 'Then here’s his money, counted twice. He said you’d drive a hard bargain, and he was right.' },
          { kind: 'talk', text: 'Report back to Concierge Wei Jie', reply: 'Ring delivered, payment collected.',
            say: 'Smooth as silk. I’ll send the next fussy guest straight to you.' },
        ],
      },
    ],
  },

  // Culls at the wetlands, a fletcher's order and one very big boar.
  archer: {
    life: 'fletching',
    quests: [
      {
        id: 'cq_archer_buloh_cull', name: 'The Buloh Cull', giver: 'rq_mei_ling', effort: 1.2,
        desc: 'Shoot the monitor lizards and cobras raiding the heron nests at Sungei Buloh.',
        offer: 'The herons are nesting, and the monitor lizards are eating every egg they find. Cobras are coiled under the boardwalk too. I need someone who can shoot from the hide without scaring the birds. An archer, in other words.',
        thanks: 'Three new chicks this morning. The herons have you to thank.',
        steps: [
          { kind: 'kill', family: 'monitor_lizard', qty: 4, text: 'Cull the monitor lizards raiding the heron nests' },
          { kind: 'kill', family: 'king_cobra', qty: 2, text: 'Shoot the cobras coiled under the boardwalk' },
          { kind: 'talk', text: 'Report to Mei Ling at the bird hide', reply: 'The nests are safe from lizards and snakes.',
            say: 'Not a single bird took off in fright. That’s quiet shooting.' },
        ],
      },
      {
        id: 'cq_archer_fletchers_order', name: 'The Fletcher’s Order', giver: 'town_kampong_faris', effort: 1.3,
        desc: 'Gather logs and feathers for a new batch of arrows, then test them on the fruit bats.',
        offer: 'I’m making arrows for the kampong’s archers, but I’m out of everything. Chop six logs and buy ten feathers from the farmer here. Then take a few shots at the fruit bats in the orchard, and tell me how they fly.',
        thanks: 'Straight and true, every one. I’ll put your mark on the next quiver.',
        steps: [
          { kind: 'give', item: 'logs', qty: 6, via: [{ obj: 'tree' }], zone: 'Kampong Glam',
            text: 'Chop six logs in Kampong Glam for the arrow shafts', label: 'Six straight logs for the shafts.',
            say: 'Nice and straight. Now the feathers, and buy the grey ones if they have them.' },
          { kind: 'give', item: 'feather', qty: 10, via: [{ shop: 'farmer' }], zone: 'Kampong Glam',
            text: 'Buy ten feathers from the Kampong Glam farmer for the fletching', label: 'Ten feathers for the fletching.',
            say: 'These will do. Give me a minute to fletch a few, then go and try them.' },
          { kind: 'kill', family: 'fruit_bat', qty: 4, text: 'Try the new arrows on the fruit bats in the orchard' },
          { kind: 'talk', text: 'Tell Faris how the arrows flew', reply: 'They flew straight and hit hard.',
            say: 'That’s what I like to hear. Fletcher and archer, a fine team.' },
        ],
      },
      {
        id: 'cq_archer_field_boar', name: 'The Field Boar', giver: 'town_kranji_iman', effort: 1.4,
        desc: 'Track down Tuan Taring, the boar trampling the Kranji vegetable rows.',
        offer: 'A huge boar comes into the fields every night and flattens the rows. The farmers call him Tuan Taring. Ask Jit Singh where he comes in, then take him from a distance. You don’t want to be close when he charges.',
        thanks: 'The rows are growing back already. Jit Singh says he’ll name a bed of kangkong after you.',
        steps: [
          { kind: 'talk', to: 'town_kranji_jit', text: 'Ask Jit Singh where the boar comes into the fields', reply: 'Where does the boar get in?',
            say: 'Through the gap by the water trough, every night. Find a high spot and wait for him.' },
          { kind: 'foe', npc: 'wild_boar', name: 'Tuan Taring the Field Boar', where: 'Kranji Farmlands', text: 'Bring down Tuan Taring before he tramples another row' },
          { kind: 'talk', text: 'Tell Nur Iman the fields are safe', reply: 'Tuan Taring won’t trouble the rows again.',
            say: 'You did it! The whole farm will sleep easy tonight.' },
        ],
      },
    ],
  },

  // Patrols, tracks and poachers in the island's wild places.
  ranger: {
    life: 'hunter',
    quests: [
      {
        id: 'cq_ranger_snare_line', name: 'The Snare Line', giver: 'rq_ranger_siti', effort: 1.1,
        desc: 'Bring snares for Ranger Siti’s animal tagging line and keep the macaques off it.',
        offer: 'I’m tagging the pangolins round the reservoir, so I need two more snares, the gentle kind. Buy them from a farmer. The macaques keep springing them for fun, so chase them off while I set the line.',
        thanks: 'Three pangolins tagged and not a macaque in sight. Good fieldwork, ranger.',
        steps: [
          { kind: 'give', item: 'hunting_snare', qty: 2, via: [{ shop: 'farmer' }],
            text: 'Buy two hunting snares from a farmer for Ranger Siti', label: 'Two snares for the tagging line.',
            say: 'Perfect. I’ll set them by the old trail. Now, about those macaques.' },
          { kind: 'kill', family: 'macaque', qty: 5, text: 'Chase the macaques away from the snare line' },
          { kind: 'talk', text: 'Tell Ranger Siti the line is safe', reply: 'The macaques have gone back to the trees.',
            say: 'Then the pangolins can wander in peace. Thank you, ranger.' },
        ],
      },
      {
        id: 'cq_ranger_kampong_boars', name: 'Boars in the Kampong', giver: 'rq_uncle_seng', effort: 1.2,
        desc: 'Follow the tracks on Pulau Ubin and drive the wild boars out of the village gardens.',
        offer: 'Something has been digging up the gardens every night. Lina saw the tracks this morning. A ranger can read tracks better than any of us. Find the culprits and send them back into the forest.',
        thanks: 'The gardens are quiet and the tapioca is safe. You read the forest like a book.',
        steps: [
          { kind: 'talk', to: 'town_ubin_lina', text: 'Ask Lina Teo where she saw the tracks', reply: 'Where did you see the tracks?',
            say: 'By the stilt houses, deep and wide. Four toes, a lot of weight. Boars, I’m sure of it.' },
          { kind: 'kill', family: 'wild_boar', qty: 4, text: 'Drive the wild boars out of the kampong gardens' },
          { kind: 'talk', text: 'Tell Uncle Ah Seng the gardens are clear', reply: 'It was boars. They’ve gone back to the forest.',
            say: 'Boars! I knew it. Have some kopi before you go, ranger.' },
        ],
      },
      {
        id: 'cq_ranger_jurong_poacher', name: 'The Jurong Poacher', giver: 'rq_keeper_hui', effort: 1.5, level: 40,
        desc: 'Clear the spider-webbed trail and stop the poacher setting cruel traps in Jurong Forest.',
        offer: 'Someone is setting wire traps in Jurong Forest. The animals call him nothing, but I call him Sani the Snare-Setter. Clear the spiders off the old trail first, or you’ll never get through, then stop him for good.',
        thanks: 'The wire traps are cut and Sani has run off. The forest is safer for every animal in it.',
        steps: [
          { kind: 'kill', family: 'jungle_spider', qty: 4, text: 'Clear the spiders webbing up the old forest trail' },
          { kind: 'foe', npc: 'outlaw', name: 'Sani the Snare-Setter', where: 'Jurong Forest', text: 'Stop Sani the Snare-Setter in Jurong Forest' },
          { kind: 'talk', text: 'Tell Keeper Hui the poacher is gone', reply: 'Sani won’t set any more traps here.',
            say: 'Then I’ll start cutting the wire tomorrow. Thank you, ranger.' },
        ],
      },
    ],
  },

  // A camp range, tin-can targets and a night market to watch.
  pistoler: {
    life: 'tinkering',
    quests: [
      {
        id: 'cq_pistoler_range_day', name: 'Range Day at Nee Soon', giver: 'town_transit_daniel', effort: 1.4, level: 15,
        desc: 'Bring pistol rounds for the camp range and stop Old Bristleback charging through it.',
        offer: 'It’s range day and we’re out of pistol rounds. Bring thirty from a fletcher. Oh, and Old Bristleback, the boar from the verge, keeps charging across the targets. Someone with a quick draw should sort him out.',
        thanks: 'Best range day in years. The recruits are still talking about your shooting.',
        steps: [
          { kind: 'give', item: 'bronze_pistol_rounds', qty: 30, via: [{ shop: 'fletcher' }],
            text: 'Buy thirty bronze pistol rounds from a fletcher for the camp range', label: 'Thirty pistol rounds for range day.',
            say: 'That will keep the recruits busy. Now, if you could do something about that boar.' },
          { kind: 'foe', npc: 'transit_verge_boar', name: 'Old Bristleback', where: 'Transit Road, Nee Soon Camp', text: 'Stop Old Bristleback charging through the range' },
          { kind: 'talk', text: 'Tell Daniel Ong the range is clear', reply: 'Old Bristleback won’t charge the targets again.',
            say: 'Quickest draw I’ve ever seen. The range is yours any time you want it.' },
        ],
      },
      {
        id: 'cq_pistoler_tin_targets', name: 'Tin-Can Targets', giver: 'town_ubin_aminah', effort: 1.2,
        desc: 'Mine tin for Mak Aminah’s practice targets, then guard her rambutan tree from the civets.',
        offer: 'My grandson wants to learn to shoot like you. I’ll tinker him some targets if you bring me four tin ore from the quarry. And while you’re here, the civets are stealing all my rambutans.',
        thanks: 'The targets ring like little bells, and my rambutans are all still on the tree.',
        steps: [
          { kind: 'give', item: 'tin_ore', qty: 4, via: [{ obj: 'tin_rock' }], zone: 'Pulau Ubin',
            text: 'Mine four tin ore on Pulau Ubin for Mak Aminah’s targets', label: 'Four lumps of tin for the targets.',
            say: 'I’ll beat these into little cans. Now go and save my rambutans, please.' },
          { kind: 'kill', family: 'civet', qty: 4, text: 'Keep the civets away from Mak Aminah’s rambutan tree' },
          { kind: 'talk', text: 'Tell Mak Aminah her rambutans are safe', reply: 'The civets won’t be back for your fruit.',
            say: 'Take a bag of rambutans home with you. And come and watch my grandson shoot one day.' },
        ],
      },
      {
        id: 'cq_pistoler_night_market', name: 'Night Market Watch', giver: 'rq_zainab', effort: 1.2,
        desc: 'Keep watch over the Kampong Glam night market and see off the goblin pickpockets.',
        offer: 'Purses keep going missing at the night market. Nur Hana says she saw who did it. A pistoler on watch might make them think twice. Ask her, then deal with them.',
        thanks: 'Not one purse lost tonight. The stallholders want you on watch every week.',
        steps: [
          { kind: 'talk', to: 'town_kampong_hana', text: 'Ask Nur Hana who has been lifting purses', reply: 'Who’s been stealing the purses?',
            say: 'Goblins! Little ones, with sticky fingers. They run off towards the hills when they’re spotted.' },
          { kind: 'kill', family: 'goblin', qty: 4, text: 'Catch the goblin pickpockets working the night market' },
          { kind: 'talk', text: 'Tell Mak Cik Zainab the market is safe', reply: 'The goblin pickpockets are gone.',
            say: 'Bless you. Have a plate of something hot on the house.' },
        ],
      },
    ],
  },

  // Overwatch: covering convoys, jetties and swimmers from far away.
  sniper: {
    life: 'photography',
    quests: [
      {
        id: 'cq_sniper_convoy_cover', name: 'Cover the Convoy', giver: 'town_transit_leena', effort: 1.3,
        desc: 'Get the convoy’s route from Suhana and cover the supply trucks from high ground.',
        offer: 'A supply convoy goes out to the camp today, and wild dogs have been stalking the trucks. Suhana has the route. Find a high spot along it and keep the convoy covered all the way.',
        thanks: 'Every truck arrived and not one driver saw a dog. That’s how good overwatch looks.',
        steps: [
          { kind: 'talk', to: 'town_transit_suhana', text: 'Get the convoy’s route from Suhana', reply: 'Which way does the convoy go?',
            say: 'Along Transit Road, past the rain trees and up to the camp gate. There’s a good ridge by the second bend.' },
          { kind: 'kill', family: 'wild_dog', qty: 4, text: 'Cover the convoy: drop the wild dogs stalking the trucks' },
          { kind: 'talk', text: 'Signal Leena that the convoy got through', reply: 'The convoy made it to the camp gate.',
            say: 'All of them? Wonderful. I didn’t even know you were up there.' },
        ],
      },
      {
        id: 'cq_sniper_jetty_overwatch', name: 'Jetty Overwatch', giver: 'town_changi_dev', effort: 1.1,
        desc: 'Watch over the Changi swimmers from the kelong and pick off the sea snakes.',
        offer: 'The village swim is this morning, and sea snakes have been spotted near the jetty. Noreen is on the lookout and knows where they gather. Take a spot on the kelong and keep the water clear.',
        thanks: 'Everyone swam, everyone came back. Not bad for a morning’s work.',
        steps: [
          { kind: 'talk', to: 'town_changi_noreen', text: 'Ask Noreen where the sea snakes gather', reply: 'Where have the sea snakes been seen?',
            say: 'Round the kelong stilts, mostly. You’ll see them from the top platform if you’re patient.' },
          { kind: 'kill', family: 'sea_snake', qty: 4, text: 'From the kelong, pick off the sea snakes near the swimmers' },
          { kind: 'talk', text: 'Tell Dev the water is clear', reply: 'The swimmers are safe. The snakes are gone.',
            say: 'Then let the swim begin! I’ll save you a seat at the finish line.' },
        ],
      },
      {
        id: 'cq_sniper_one_clean_shot', name: 'One Clean Shot', giver: 'rq_darren', effort: 1.4, level: 20,
        desc: 'Clear a line of sight on Sentosa Beach and stop the giant crab bullying the swimmers.',
        offer: 'There’s a crab the size of a car scaring everyone out of the water. The kids call him Ketam Raja. From the lifeguard tower you’d have a clear view, if the little crabs weren’t in the way. One clean shot, that’s all I ask.',
        thanks: 'The beach is full again. I’ve put a sign on the tower: “Guarded by a sniper.”',
        steps: [
          { kind: 'kill', family: 'mud_crab', qty: 4, text: 'Clear the small crabs off the sand for a clean line of sight' },
          { kind: 'foe', npc: 'giant_crab', name: 'Ketam Raja, the Beach Bully', where: 'Sentosa Beach', text: 'Take one clean shot at Ketam Raja on Sentosa Beach' },
          { kind: 'talk', text: 'Tell Lifeguard Darren the beach is safe', reply: 'Ketam Raja won’t scare anyone again.',
            say: 'From all the way up there? Remind me never to argue with you.' },
        ],
      },
    ],
  },

  // Messages carried unseen, a stolen ledger and a smoky trap.
  ninja: {
    life: 'thieving',
    quests: [
      {
        id: 'cq_ninja_rooftop_message', name: 'The Rooftop Message', giver: 'town_chinatown_xiu',
        desc: 'Carry a secret message over the rooftops to Madam Tan without a single dog barking.',
        offer: 'I have a message for Madam Tan that nobody else must hear. Go by the rooftops. The stray dogs in the lanes bark at every shadow, so quiet them first, or the whole street will know you’re coming.',
        thanks: 'Madam Tan got the message and nobody saw you. I didn’t even hear you come back.',
        steps: [
          { kind: 'kill', family: 'stray_dog', qty: 3, text: 'Quiet the stray dogs that bark at every shadow' },
          { kind: 'talk', to: 'rq_madam_tan', text: 'Slip across the rooftops to Madam Tan with the message', reply: 'A message from Xiu Lan. For your ears only.',
            say: 'Ah. Tell her yes, and tell her the lantern stays lit. Now go before anyone sees you.' },
          { kind: 'talk', text: 'Bring Madam Tan’s answer back to Xiu Lan', reply: 'She says yes, and the lantern stays lit.',
            say: 'Good. That is all I needed. You were never here, of course.' },
        ],
      },
      {
        id: 'cq_ninja_stolen_ledger', name: 'The Stolen Ledger', giver: 'rq_rajoo', effort: 1.3,
        desc: 'Follow the trail of a macaque that stole Mr Rajoo’s ledger and get it back unseen.',
        offer: 'A macaque snatched my ledger right off the table and ran towards the reservoir. Years of accounts! Ranger Siti may have seen which way it went. Get it back quietly, before it tears out the pages.',
        thanks: 'Every page is still there, only a little chewed. I won’t leave it out again.',
        steps: [
          { kind: 'talk', to: 'rq_ranger_siti', text: 'Ask Ranger Siti which way the thief went', reply: 'Have you seen a macaque with a book?',
            say: 'The big one with the torn ear? He took it into the trees by the water. He calls himself boss of the troop.' },
          { kind: 'foe', npc: 'macaque', name: 'Si Panjang the Ledger Thief', where: 'MacRitchie Reservoir', text: 'Sneak up on Si Panjang the Ledger Thief at MacRitchie' },
          { kind: 'talk', text: 'Return the ledger to Mr Rajoo', reply: 'Your ledger, only slightly chewed.',
            say: 'You walked right up to the troop and nobody noticed? That is a rare skill.' },
        ],
      },
      {
        id: 'cq_ninja_smoke_trap', name: 'Smoke and Shadows', giver: 'town_punggol_han', effort: 1.4,
        desc: 'Set a chilli smoke trap at Han Wei’s fish stall and catch the otters stealing his catch.',
        offer: 'Every night some of my fish disappear and I never see who takes them. Chop some logs, buy some chillies, and I’ll help you build a smoke trap. Then wait in the shadows and see who comes.',
        thanks: 'Otters! The cheeky things. My stall is safe, and you didn’t make a sound.',
        steps: [
          { kind: 'give', item: 'logs', qty: 4, via: [{ obj: 'tree' }], zone: 'Punggol Waterway',
            text: 'Chop four logs along the Punggol Waterway for the smoke trap', label: 'Four logs for the smoke trap.',
            say: 'Dry enough to smoke nicely. Now the chillies, the angrier the better.' },
          { kind: 'give', item: 'chilli', qty: 3, via: [{ shop: 'hawker' }], zone: 'Punggol Waterway',
            text: 'Buy three chillies at the Punggol hawker for the smoke', label: 'Three chillies for the smoke.',
            say: 'My eyes are watering already. Light it after dark and wait in the shadows.' },
          { kind: 'kill', family: 'smooth_otter', qty: 4, text: 'Wait in the shadows and catch the otters stealing fish' },
          { kind: 'talk', text: 'Tell Han Wei who the thieves were', reply: 'It was otters. They won’t come back.',
            say: 'Otters, all this time! Here, take a fish. You earned it more than they did.' },
        ],
      },
    ],
  },

  // Dark ink, cursed gardens and a spirit that needs binding.
  sorcerer: {
    life: 'herblore',
    quests: [
      {
        id: 'cq_sorcerer_chaos_ink', name: 'Chaos Ink', giver: 'rq_madam_tan', effort: 1.2,
        desc: 'Bring chaos runes and bat shadows to Madam Tan for a sorcerer’s ink.',
        offer: 'A sorcerer’s ink needs chaos runes ground into it, and a little shadow from a vampire bat’s wing. Buy ten chaos runes from the magic shop here, then hunt the bats on Bukit Timah. Don’t tell the wizards.',
        thanks: 'The ink is black as midnight and it moves when nobody’s looking. Just right.',
        steps: [
          { kind: 'give', item: 'chaos_rune', qty: 10, via: [{ shop: 'mage' }], zone: 'Chinatown',
            text: 'Buy ten chaos runes in Chinatown for Madam Tan’s ink', label: 'Ten chaos runes for the ink.',
            say: 'They hum in the mortar. Now the bat shadows, if you please.' },
          { kind: 'kill', family: 'vampire_bat', qty: 3, text: 'Gather shadows from the vampire bats on Bukit Timah' },
          { kind: 'talk', text: 'Bring the bat shadows to Madam Tan', reply: 'The shadows, still wriggling.',
            say: 'Into the pot they go. Stir it widdershins, and never on a full moon.' },
        ],
      },
      {
        id: 'cq_sorcerer_hungry_garden', name: 'The Hungry Garden', giver: 'rq_priya', effort: 1.2,
        desc: 'Wither the cursed carnivorous plants and bind the curse with nature runes.',
        offer: 'Somebody cursed a seed packet and now the carnivorous plants are eating my visitors’ hats. Wizards are too polite for this. Wither the worst of them, then bring me nature runes and we’ll bind the curse together.',
        thanks: 'The flowers are just flowers again. The hats are a lost cause, mind.',
        steps: [
          { kind: 'kill', family: 'carnivorous_plant', qty: 4, text: 'Wither the carnivorous plants the curse woke up' },
          { kind: 'give', item: 'nature_rune', qty: 10, via: [{ shop: 'mage' }], zone: 'Marina Bay',
            text: 'Buy ten nature runes in Marina Bay to bind the curse', label: 'Ten nature runes for the binding.',
            say: 'Hold them while I say the words. There. Can you feel the garden breathe out?' },
        ],
      },
      {
        id: 'cq_sorcerer_toyol_binding', name: 'Binding the Old Toyol', giver: 'rq_monk', effort: 1.5,
        desc: 'Draw a circle of fire runes in the Wilderness and bind Toyol Tua, the old spirit.',
        offer: 'An old toyol has slipped its master and is stealing from every camp in the Wilderness. Only a sorcerer can bind it again. Bring fifteen fire runes for the circle, then face it. Be careful; it is older than it looks.',
        thanks: 'The old one sleeps in its jar again. The camps can rest, and so can I.',
        steps: [
          { kind: 'give', item: 'fire_rune', qty: 15, via: [{ shop: 'mage' }],
            text: 'Buy fifteen fire runes for the binding circle', label: 'Fifteen fire runes for the circle.',
            say: 'I will draw the circle. You must bring the spirit into it.' },
          { kind: 'foe', npc: 'toyol', name: 'Toyol Tua, the Old Bound One', where: 'The Wilderness', text: 'Bind Toyol Tua in the Wilderness' },
          { kind: 'talk', text: 'Tell Monk Ananda the toyol is bound', reply: 'The old toyol is bound again.',
            say: 'You held the circle well. Sit with me a while; that kind of magic tires the heart.' },
        ],
      },
    ],
  },

  // Shrine offerings, visits to the sick and rest for restless spirits.
  priest: {
    life: 'music',
    quests: [
      {
        id: 'cq_priest_shrine_offering', name: 'Offerings for the Shrine', giver: 'rq_ah_peng', effort: 1.4,
        desc: 'Bring flowers and holy beads to the island temple and lead the evening chant.',
        offer: 'The pilgrims come next week and the altar is bare. Bring me butterfly-pea flowers from Chinatown and a string of holy beads, and then lead the evening chant with me. The temple needs a priest’s voice.',
        thanks: 'The altar is blue with flowers and the chant carried right across the water.',
        steps: [
          { kind: 'give', item: 'butterfly_pea', qty: 3, via: [{ shop: 'hawker' }], zone: 'Chinatown',
            text: 'Buy three butterfly-pea flowers in Chinatown for the altar', label: 'Three butterfly-pea flowers for the altar.',
            say: 'Such a lovely blue. They will look fine beside the turtle shrine.' },
          { kind: 'give', item: 'holy_beads', qty: 1, via: [{ shop: 'shopkeeper' }],
            text: 'Bring a string of holy beads for the shrine', label: 'Holy beads, blessed on the way.',
            say: 'I will hang them by the door, so every pilgrim touches them.' },
          { kind: 'talk', text: 'Lead the evening chant with Temple Keeper Ah Peng', reply: 'Shall we begin the chant?',
            say: 'Yes. Slowly, from the heart. Listen, even the sea has gone quiet.' },
        ],
      },
      {
        id: 'cq_priest_soup_for_the_sick', name: 'Comfort for the Sick', giver: 'town_punggol_fen', effort: 1.1,
        desc: 'Bring a warm meal to Meena while she is unwell, and sit with Samir’s family.',
        offer: 'Meena has been poorly all week and can’t cook. Bring her some chicken rice from the hawker here. And Samir’s father is in hospital; he could do with a priest to sit and sing with him for a while.',
        thanks: 'Meena is eating again and Samir slept for the first time in days. That is what a priest is for.',
        steps: [
          { kind: 'give', to: 'town_punggol_meena', item: 'chicken_rice', qty: 2, via: [{ shop: 'hawker' }], zone: 'Punggol Waterway',
            text: 'Bring two chicken rice from the Punggol hawker to Meena', label: 'Two chicken rice, and get well soon.',
            say: 'Still warm. You are kind. Please tell Auntie Fen I’m feeling a little better.' },
          { kind: 'talk', to: 'town_punggol_samir', text: 'Sit with Samir and sing a hymn for his father', reply: 'May I sing something for your father?',
            say: 'Please. He used to sing that one to me. Thank you; I needed to hear it.' },
          { kind: 'talk', text: 'Tell Auntie Fen how they are', reply: 'Meena is eating, and Samir is resting.',
            say: 'Good. Sometimes a warm meal and a song are the best medicine there is.' },
        ],
      },
      {
        id: 'cq_priest_restless_wisps', name: 'Rest for the Restless', giver: 'town_transit_mala', effort: 1.2,
        desc: 'Bless the restless puddle wisps on the Transit Road verge so they can rest.',
        offer: 'After every storm the puddle wisps rise on the verge and wander about, lost and crying. They aren’t wicked, only restless. Bless them, priest, and help them to sleep. Ask Leena where they gather.',
        thanks: 'The verge is quiet tonight. Even the frogs seem calmer.',
        steps: [
          { kind: 'talk', to: 'town_transit_leena', text: 'Ask Leena where the puddle wisps gather', reply: 'Where do the wisps wander?',
            say: 'Along the rain-tree verge, after the storms. You’ll hear them before you see them.' },
          { kind: 'kill', family: 'puddle_wisp', qty: 4, text: 'Bless the restless puddle wisps so they can rest' },
          { kind: 'talk', text: 'Tell Mala the wisps are at rest', reply: 'The wisps are sleeping now.',
            say: 'Thank you. I’ll leave a candle out for them, just in case.' },
        ],
      },
    ],
  },

  // Vigil torches, purges by fire and a serpent under the shrine.
  zealot: {
    life: 'firemaking',
    quests: [
      {
        id: 'cq_zealot_vigil_torches', name: 'Torches for the Vigil', giver: 'town_changi_suresh', effort: 1.2,
        desc: 'Gather wood for the Changi beach vigil and drive the imps out with burning zeal.',
        offer: 'We hold a vigil on the beach tonight, and every torch must burn till dawn. Chop eight logs along the coast. The imps hate the fire and will try to put it out, so drive them away with all the fervour you have.',
        thanks: 'The torches burned all night and not one went out. Your zeal kept them lit.',
        steps: [
          { kind: 'give', item: 'logs', qty: 8, via: [{ obj: 'tree' }], zone: 'Changi Coast',
            text: 'Chop eight logs along the Changi coast for the vigil torches', label: 'Eight logs for the vigil torches.',
            say: 'That will burn till dawn. Now keep those imps away from the flames.' },
          { kind: 'kill', family: 'imp', qty: 4, text: 'Drive the imps away from the vigil fires' },
          { kind: 'talk', text: 'Stand the vigil with Suresh', reply: 'The torches are lit and the imps are gone.',
            say: 'Then we keep watch together until the sun comes up. Sit, the sand is still warm.' },
        ],
      },
      {
        id: 'cq_zealot_purge_the_swarm', name: 'Purge the Swarm', giver: 'rq_kumar', effort: 1.1,
        desc: 'Burn out the mosquitoes and slimes breeding in the Kranji water troughs.',
        offer: 'The water troughs are crawling with mosquitoes and slime, and half my workers have fever. I need someone who won’t stop until every last one is gone. Somebody like you.',
        thanks: 'Not a whine in the air tonight. The workers are getting better already.',
        steps: [
          { kind: 'kill', family: 'mosquito', qty: 6, text: 'Burn out the mosquito swarms over the water troughs' },
          { kind: 'kill', family: 'swamp_slime', qty: 3, text: 'Purge the slimes breeding in the stagnant water' },
          { kind: 'talk', text: 'Tell Farmer Kumar the troughs are clean', reply: 'Every mosquito and slime is gone.',
            say: 'Every single one? You really don’t do anything by halves, do you.' },
        ],
      },
      {
        id: 'cq_zealot_shrine_serpent', name: 'The Shrine Serpent', giver: 'town_ubin_lina', effort: 1.4,
        desc: 'Cut bamboo for torches and drive the black cobra out from under the village shrine.',
        offer: 'A black cobra has made its nest under our little shrine, and nobody dares go near to pray. Cut some bamboo for torches, then drive it out. A zealot isn’t afraid of a snake, surely.',
        thanks: 'The villagers are praying at the shrine again. They’ve put a flower there for you.',
        steps: [
          { kind: 'give', item: 'bamboo', qty: 4, via: [{ obj: 'bamboo' }],
            text: 'Cut four bamboo canes for torches', label: 'Four bamboo canes for the torches.',
            say: 'Light them and hold them high. Snakes don’t like the fire.' },
          { kind: 'foe', npc: 'king_cobra', name: 'Ular Hitam, the Shrine Serpent', where: 'Pulau Ubin', text: 'Drive Ular Hitam out from under the shrine' },
          { kind: 'talk', text: 'Tell Lina Teo the shrine is safe', reply: 'The cobra is gone. The shrine is yours again.',
            say: 'Thank you. I’ll ring the bell so everyone knows they can come back.' },
        ],
      },
    ],
  },

  // Costumes, a kampong festival and a lion dance in Chinatown.
  dancer: {
    life: 'textile_arts',
    quests: [
      {
        id: 'cq_dancer_costume_fitting', name: 'Costume Fitting', giver: 'town_marina_maya', effort: 1.1,
        desc: 'Fetch silk for the night show’s costumes and dress Jolene for the opening dance.',
        offer: 'Jolene’s costume tore in rehearsal and the show is tonight. Buy a silk sash for her from the shop here, and two silk bangles for me. A dancer knows what will move well on stage.',
        thanks: 'The silk caught the light on every spin. The audience gasped twice.',
        steps: [
          { kind: 'give', to: 'town_marina_jolene', item: 'silk_sash', qty: 1, via: [{ shop: 'shopkeeper' }], zone: 'Marina Bay',
            text: 'Buy a silk sash in Marina Bay for Jolene’s costume', label: 'A silk sash, light enough to fly.',
            say: 'It swirls beautifully! I can spin in this without tripping over myself.' },
          { kind: 'give', item: 'silk_bangles', qty: 2, via: [{ shop: 'shopkeeper' }], zone: 'Marina Bay',
            text: 'Buy two silk bangles in Marina Bay for Maya', label: 'Two silk bangles for the finale.',
            say: 'They jingle just right. Now go and warm up; you’re dancing the opening with Jolene.' },
          { kind: 'talk', text: 'Dance the opening number for Maya', reply: 'Ready for the opening dance.',
            say: 'Bravo! Keep the sash, the stage is yours whenever you want it.' },
        ],
      },
      {
        id: 'cq_dancer_kampong_festival', name: 'Kampong Festival', giver: 'town_kampong_hana',
        desc: 'Clear the dance floor of rowdy chickens and teach the children the joget.',
        offer: 'The festival starts tonight, but the chickens have taken over the dance floor. Shoo them off, then teach Rahim’s children the joget steps. They’ve been practising in the wrong direction all week.',
        thanks: 'The whole kampong danced until the lanterns burned down. The children want lessons every week.',
        steps: [
          { kind: 'kill', family: 'chicken', qty: 4, text: 'Shoo the rowdy chickens off the festival dance floor' },
          { kind: 'talk', to: 'town_kampong_rahim', text: 'Teach Rahim’s children the joget steps', reply: 'Step, step, turn, and clap. Again!',
            say: 'Look at them go! The right way round, even. You’re a born teacher.' },
          { kind: 'talk', text: 'Tell Nur Hana the dance floor is ready', reply: 'Chickens gone, children ready.',
            say: 'Then strike up the music! You lead the first dance, of course.' },
        ],
      },
      {
        id: 'cq_dancer_lion_dance', name: 'The Lion Dance', giver: 'town_chinatown_hock', effort: 1.2,
        desc: 'Find a drummer, clear the rats out of the lion costume and dance the lion through Chinatown.',
        offer: 'Every year I lead the lion dance through Chinatown, but my knees aren’t what they were. You dance the head, and I’ll walk beside you. Ask Ah Beng to play the drum, and check the costume trunk; something has been nesting in it.',
        thanks: 'The lion danced, the drum boomed and every shop got its blessing. My knees thank you too.',
        steps: [
          { kind: 'talk', to: 'town_chinatown_beng', text: 'Ask Ah Beng to play the drum for the lion', reply: 'Will you beat the drum for the lion dance?',
            say: 'Would I! I’ve been practising on the pots all year. Lead the way.' },
          { kind: 'kill', family: 'rat', qty: 4, text: 'Chase the rats out of the lion costume trunk' },
          { kind: 'talk', text: 'Dance the lion through Chinatown with Uncle Hock', reply: 'The lion is ready to dance.',
            say: 'Wah, look at it leap! The lion has never looked so alive. Gong xi, gong xi!' },
        ],
      },
    ],
  },
};
