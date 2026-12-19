// Class jobs for the fantasy melee classes: rogue, swordsman, corsair, paladin,
// knight, berserker, juggernaut, gladiator, lancer, brawler, samurai,
// halberdier, monk. Format: index.js; writing guide: docs/class-quests.md.
export const CLASS_QUESTS = {
  // Thieves’ tricks put to honest use: catching toyols, a wallet-snatcher and a fence.
  rogue: {
    life: 'thieving',
    quests: [
      {
        id: 'cq_rogue_toyol_tricks', name: 'Toyol Tricks', giver: 'town_kampong_hana',
        desc: 'Toyols are emptying the shophouse tills. It takes a thief to catch one.',
        offer: 'Every morning the tills on Arab Street are a few coins short, and the doors are still locked. The old folk say toyols. You know how a thief thinks: set some snares under Faris’s counter, then catch the little sneaks.',
        thanks: 'Not one coin missing all week. Faris counts his till twice a day now, just to enjoy it.',
        steps: [
          { kind: 'give', to: 'town_kampong_faris', item: 'hunting_snare', qty: 2, via: [{ shop: 'shopkeeper' }], zone: 'Kampong Glam',
            text: 'Buy two snares in Kampong Glam and set them under Faris’s counter', label: 'Two snares, one by each drawer.',
            say: 'Under the till? Clever. A toyol always goes for the drawer with the most coins. Now go and catch the rest of them.' },
          { kind: 'kill', family: 'toyol', qty: 5, text: 'Catch the toyols creeping into the shophouses' },
          { kind: 'talk', text: 'Tell Nur Hana the tills are safe', reply: 'No more toyols in the tills.',
            say: 'You thought like they do and got there first. Remind me never to play cards with you.' },
        ],
      },
      {
        id: 'cq_rogue_long_arms', name: 'Long Arms', giver: 'rq_ranger_siti', effort: 1.2,
        desc: 'A macaque is snatching wallets on the MacRitchie boardwalk. Out-sneak the sneak.',
        offer: 'One macaque has learnt to unzip bags. Tangan Panjang, the joggers call him: Long Arms. He’s quicker than my rangers, but maybe not quicker than a rogue. Ask Pak Salleh which bags he goes for; he lost his wallet last week.',
        thanks: 'Three wallets back with their owners, and Long Arms has gone back to eating fruit like an honest monkey.',
        steps: [
          { kind: 'talk', to: 'town_ubin_salleh', text: 'Ask Pak Salleh how Long Arms took his wallet', reply: 'How did the macaque get your wallet?',
            say: 'Back pocket, while I was tying my shoe. He waits on the railing by the bend and only goes for what’s loose. Leave a pocket half open and he’ll come to you.' },
          { kind: 'foe', npc: 'macaque', name: 'Tangan Panjang', where: 'MacRitchie Reservoir', text: 'Bait and catch Tangan Panjang on the MacRitchie boardwalk' },
          { kind: 'talk', text: 'Bring the wallets back to Ranger Siti', reply: 'Long Arms is caught. Here are the wallets.',
            say: 'You let him pick your pocket and picked his back? I won’t ask. The joggers will be very happy.' },
        ],
      },
      {
        id: 'cq_rogue_back_in_the_box', name: 'Back in the Box', giver: 'town_chinatown_xiu', effort: 1.2,
        desc: 'Buy back a pawned ring and slip it into Madam Tan’s jewellery box before she notices it was ever gone.',
        offer: 'My cousin pawned Madam Tan’s gold ring to pay a debt, and now he’s too ashamed to tell her. Get past the fence’s dogs, buy a ring just like it from the shopkeeper here, and put it back in her box. She must never know. That’s a rogue’s kind of kindness.',
        thanks: 'She wore the ring to dinner and said it had never shone so brightly. My cousin owes you for ever.',
        steps: [
          { kind: 'kill', family: 'stray_dog', qty: 4, text: 'Get past the dogs guarding the fence’s back door' },
          { kind: 'give', to: 'rq_madam_tan', item: 'gold_ring', qty: 1, via: [{ shop: 'shopkeeper' }], zone: 'Chinatown',
            text: 'Buy a gold ring in Chinatown and slip it back into Madam Tan’s jewellery box', label: 'Ask about her remedies while the ring goes back in the box.',
            say: 'Tiger balm for the knees, ginger for the stomach… why are you smiling? Never mind. Off you go.' },
          { kind: 'talk', text: 'Tell Xiu Lan the ring is home', reply: 'The ring is back in the box. She suspects nothing.',
            say: 'Not a thing? Then the debt’s paid and the secret is kept. Thank you, quiet friend.' },
        ],
      },
    ],
  },

  // A blade to keep, a challenge to answer and a road to guard.
  swordsman: {
    life: 'smithing',
    quests: [
      {
        id: 'cq_swordsman_honest_edge', name: 'An Honest Edge', giver: 'town_ubin_salleh',
        desc: 'Smelt bronze for Pak Salleh’s grindstone, then test the new edge on goblins.',
        offer: 'A sword is only as good as the one who keeps it. My grindstone frame has cracked; smelt me two bronze bars from the quarry ore and I’ll set a new one. Then go and see how your edge holds.',
        thanks: 'Clean cuts, no chips. Keep it oiled and it will outlast both of us.',
        steps: [
          { kind: 'give', item: 'bronze_bar', qty: 2, zone: 'Pulau Ubin',
            via: [{ need: 'copper_ore', obj: 'copper_rock' }, { need: 'tin_ore', obj: 'tin_rock' }, { obj: 'furnace', make: true }],
            text: 'Smelt two bronze bars for Pak Salleh’s grindstone', label: 'Two bronze bars for the frame.',
            say: 'There, the stone turns true again. Give your blade a few passes, then go and try it.' },
          { kind: 'kill', family: 'goblin', qty: 4, text: 'Test your freshly honed edge on goblins' },
          { kind: 'talk', text: 'Show Pak Salleh how the edge held', reply: 'Not a single chip on the blade.',
            say: 'That’s a swordsman’s edge. Come back when it needs the stone again.' },
        ],
      },
      {
        id: 'cq_swordsman_courtyard_duel', name: 'The Courtyard Challenge', giver: 'town_kampong_rahim', effort: 1.3,
        desc: 'Warm up in the courtyard, then answer the challenge of the Goblin Swordbreaker on Bukit Timah.',
        offer: 'The young ones say a goblin with a notched blade waits on Bukit Timah and breaks every sword that meets his. Warm up on the rats round the back first. Then show them a sword that doesn’t break.',
        thanks: 'The children have been playing “swordsman and goblin” all afternoon. Guess who wins every time.',
        steps: [
          { kind: 'kill', family: 'rat', qty: 4, text: 'Warm up on the rats behind the courtyard' },
          { kind: 'foe', npc: 'goblin', name: 'Goblin Swordbreaker', where: 'Bukit Timah', text: 'Answer the challenge of the Goblin Swordbreaker on Bukit Timah' },
          { kind: 'talk', text: 'Tell Rahim the challenge is answered', reply: 'The Swordbreaker’s notched blade broke on mine.',
            say: 'Ha! Then sit, have a drink. I’ll tell the story better than you will, mind.' },
        ],
      },
      {
        id: 'cq_swordsman_lantern_road', name: 'Guard the Lantern Road', giver: 'town_chinatown_jia_min', effort: 1.1,
        desc: 'Walk the lantern road with a blade at your side while Jia Min hangs the new lanterns.',
        offer: 'I hang the new lanterns tonight, and the imps keep cutting the strings. Ask Uncle Hock which lane they come from, then stand guard with that sword of yours.',
        thanks: 'Every lantern is still up. The lane has never looked so bright.',
        steps: [
          { kind: 'talk', to: 'town_chinatown_hock', text: 'Ask Uncle Hock where the imps come from', reply: 'Which way do the imps come in?',
            say: 'From the back lane, always after dark. They hate a drawn blade. Walk slowly and let them see it.' },
          { kind: 'kill', family: 'imp', qty: 5, text: 'Drive the imps off the lantern road' },
          { kind: 'talk', text: 'Report back to Jia Min', reply: 'The lantern road is clear.',
            say: 'Then I’ll light them all at once. Stay and watch, it’s your doing.' },
        ],
      },
    ],
  },

  // Spices across the strait, a boat to provision and a crab that cuts the moorings.
  corsair: {
    life: 'sailing',
    quests: [
      {
        id: 'cq_corsair_spice_run', name: 'Spice Run to Ubin', giver: 'rq_zainab', effort: 1.3,
        desc: 'Slip a cargo of turmeric and galangal out of Kampong Glam and across the strait to Mak Aminah.',
        offer: 'The ferry men charge a king’s ransom for spice now, and Mak Aminah on Ubin needs hers for the wedding feast. You have a boat and no love for harbour fees. Buy the turmeric and galangal here and run them across, quiet as the tide.',
        thanks: 'Aminah sent back a tin of her rendang. That’s worth more than any ferry ticket.',
        steps: [
          { kind: 'give', to: 'town_ubin_aminah', item: 'turmeric', qty: 3, via: [{ shop: 'hawker' }], zone: 'Kampong Glam',
            text: 'Buy three turmeric in Kampong Glam and sail them to Mak Aminah on Pulau Ubin', label: 'Three turmeric roots, kept dry under the deck.',
            say: 'Bright as the sunrise and not a drop of seawater on them. Did you bring the galangal too?' },
          { kind: 'give', to: 'town_ubin_aminah', item: 'galangal', qty: 2, via: [{ shop: 'hawker' }], zone: 'Kampong Glam',
            text: 'Bring Mak Aminah two galangal from the Kampong Glam stall', label: 'Two galangal, hidden in a sack of coconuts.',
            say: 'Hidden in the coconuts! Now I can cook. Tell Zainab the feast is saved.' },
          { kind: 'talk', text: 'Sail back and tell Mak Cik Zainab the cargo landed', reply: 'The spices reached Ubin without a single fee.',
            say: 'Ha! The harbour men will never know. You’re a proper corsair, and a kind one.' },
        ],
      },
      {
        id: 'cq_corsair_shark_water', name: 'Shark Water', giver: 'town_changi_noreen', effort: 1.4, level: 25,
        desc: 'See the Changi fishing boats safely past the sharks, then deal with the crab that cuts their moorings.',
        offer: 'The sharks follow our boats in, and a giant crab the size of a sampan has been snipping the mooring ropes at night. The fishers won’t go out without someone who knows the water. Will you sail with them?',
        thanks: 'Every boat came home and every rope is whole. The fishers want you on the next tide too.',
        steps: [
          { kind: 'kill', family: 'reef_shark', qty: 4, text: 'Drive off the sharks trailing the fishing boats' },
          { kind: 'foe', npc: 'giant_crab', name: 'Sepit Tali, the Rope-Cutter', where: 'Changi Coast', text: 'Catch Sepit Tali, the crab cutting the Changi mooring lines' },
          { kind: 'talk', text: 'Tell Noreen the moorings are safe', reply: 'The sharks are gone and the rope-cutter is done for.',
            say: 'Then the boats can sleep easy tonight, and so can I. Come and share the catch.' },
        ],
      },
      {
        id: 'cq_corsair_ship_shape', name: 'Ship Shape', giver: 'town_punggol_han', effort: 1.1,
        desc: 'Patch Old Osman’s boat with fresh timber and stock its hold with rice for a long voyage.',
        offer: 'Old Osman is taking his boat round the island one last time, and it leaks like a basket. Cut some timber for the hull and fill the hold with rice from our hawker. A corsair knows a ship that’s ready to sail.',
        thanks: 'Osman says the boat hasn’t sailed that well since he was young. He’s named a knot after you.',
        steps: [
          { kind: 'give', item: 'logs', qty: 4, via: [{ obj: 'tree' }], zone: 'Punggol Waterway',
            text: 'Cut four logs by the waterway to patch the hull', label: 'Four good logs for the planking.',
            say: 'Straight grain, no knots. Osman will be pleased. Now the hold needs filling.' },
          { kind: 'give', item: 'rice', qty: 3, via: [{ shop: 'hawker' }], zone: 'Punggol Waterway',
            text: 'Fill the hold with three bags of rice from the Punggol hawker', label: 'Three bags of rice, lashed down tight.',
            say: 'Enough rice for a month at sea. Go and tell Osman his boat is ready.' },
          { kind: 'talk', to: 'rq_osman', text: 'Tell Old Fisherman Osman his boat is ship shape', reply: 'Your boat is patched and the hold is full.',
            say: 'Is it really? Then the sea and I have one more trip together. Thank you, captain.' },
        ],
      },
    ],
  },

  // Healing, a vigil over restless bones and a shriek in the night.
  paladin: {
    life: 'herblore',
    quests: [
      {
        id: 'cq_paladin_healing_hands', name: 'Healing Hands', giver: 'rq_madam_tan',
        desc: 'Gather turmeric and wild mint for Madam Tan’s poultice, and carry the comfort to Ah Beng.',
        offer: 'Ah Beng carried my medicine chest up four flights of stairs and has hurt his back. A paladin’s hands heal best with good herbs in them. Bring me turmeric from the hawker and mint from the lane, and I’ll make the poultice.',
        thanks: 'Ah Beng is carrying the chest again, and humming. I told him to thank the paladin.',
        steps: [
          { kind: 'give', item: 'turmeric', qty: 2, via: [{ shop: 'hawker' }], zone: 'Chinatown',
            text: 'Bring Madam Tan two turmeric from the Chinatown hawker', label: 'Two turmeric roots for the poultice.',
            say: 'Good colour. Now the mint, fresh from the verge, not dried.' },
          { kind: 'give', item: 'wild_mint', qty: 3, via: [{ obj: 'mint_verge' }], zone: 'Chinatown',
            text: 'Pick three sprigs of wild mint in Chinatown', label: 'Three sprigs of wild mint, still cool.',
            say: 'There, it’s ready. Take it to Ah Beng and lay your hands on his back while it works.' },
          { kind: 'talk', to: 'town_chinatown_beng', text: 'Bring the poultice to Ah Beng', reply: 'Madam Tan sent this. Hold still.',
            say: 'Ooh, that’s warm. And the ache is going already! You and Madam Tan should open a clinic.' },
        ],
      },
      {
        id: 'cq_paladin_bayfront_shriek', name: 'The Bayfront Shriek', giver: 'rq_wei_jie', effort: 1.4, level: 90,
        desc: 'Guests hear shrieking over Marina Bay at night. Smite the wraiths and face the Pontianak behind them.',
        offer: 'The hotel guests keep ringing down about a woman’s shriek over the water at midnight. The staff won’t do the night rounds any more. I hear a paladin doesn’t flinch at the dark. Please, before the reviews come in.',
        thanks: 'Quiet nights and five-star reviews. One guest wrote a whole poem about the glowing stranger on the promenade.',
        steps: [
          { kind: 'kill', family: 'wraith', qty: 4, text: 'Smite the wraiths drifting along the bayfront' },
          { kind: 'foe', npc: 'pontianak', name: 'The Bayfront Pontianak', where: 'Marina Bay', text: 'Face the Bayfront Pontianak at midnight' },
          { kind: 'talk', text: 'Tell Concierge Wei Jie the nights are quiet again', reply: 'The shrieking is over. Your guests can sleep.',
            say: 'Thank you. I’ll keep a room for you any night you like, on the house.' },
        ],
      },
      {
        id: 'cq_paladin_vigil', name: 'Vigil Among the Ruins', giver: 'town_temasek_suraya', effort: 1.1, level: 20,
        desc: 'Keep a night’s vigil with prayer beads and lay the restless bones to rest.',
        offer: 'The old bones under the ruins get up and walk when the moon is full. The diggers are frightened. Buy a string of prayer beads from the shopkeeper here, keep a vigil with me, and send the bones back to their sleep.',
        thanks: 'The bones lie still and the diggers are singing at their work. Your vigil did that.',
        steps: [
          { kind: 'give', item: 'holy_beads', qty: 1, via: [{ shop: 'shopkeeper' }], zone: 'Temasek Ruins',
            text: 'Buy prayer beads in the Temasek Ruins for the vigil', label: 'A string of prayer beads for the vigil.',
            say: 'Hold them while you walk the trenches. The bones will feel the calm in you.' },
          { kind: 'kill', family: 'skeleton', qty: 4, text: 'Lay the restless skeletons back to rest' },
          { kind: 'talk', text: 'End the vigil with Suraya at dawn', reply: 'The bones are still. The vigil is kept.',
            say: 'Look, the sun is up and nothing walks. Go and sleep, paladin. You’ve earned it.' },
        ],
      },
    ],
  },

  // Escorts, highwaymen and a squire to kit out.
  knight: {
    life: 'kampong_keeping',
    quests: [
      {
        id: 'cq_knight_merchant_escort', name: 'Escort through Bukit Timah', giver: 'rq_rajoo', effort: 1.2,
        desc: 'Pack provisions and see Mr Rajoo’s cart safely over the hill past webs and boars.',
        offer: 'My buffalo cart goes over Bukit Timah to the market tomorrow, and the trail is full of spiders and angry boars. A knight rides beside a merchant; that is the old way. Pack some bread for the road and clear the trail ahead of us.',
        thanks: 'Not a scratch on the cart and the buffalo didn’t even sweat. My cousins want to hire you too.',
        steps: [
          { kind: 'give', item: 'bread', qty: 3, via: [{ shop: 'hawker' }], zone: 'Kampong Glam',
            text: 'Pack three loaves of bread from Kampong Glam for the road', label: 'Three loaves for the journey.',
            say: 'One for me, one for you, one for the buffalo. She likes bread. Now, the trail.' },
          { kind: 'kill', family: 'jungle_spider', qty: 4, text: 'Clear the spider webs across the Bukit Timah trail' },
          { kind: 'kill', family: 'wild_boar', qty: 3, text: 'Drive the boars off the cart track' },
          { kind: 'talk', text: 'See Mr Rajoo safely over the hill', reply: 'The trail is clear. Your cart can pass.',
            say: 'Over the top and down the far side, safe and sound. You ride well, sir knight.' },
        ],
      },
      {
        id: 'cq_knight_highwayman', name: 'The Jurong Highwayman', giver: 'town_kranji_jit', effort: 1.4, level: 50,
        desc: 'A highwayman robs the farm carts on the Jurong road. Hear the witness, then ride him down.',
        offer: 'Three carts robbed this month, all on the forest road to Jurong. A masked man steps out of the trees and takes the takings. Nasreen saw him up close. Talk to her, then bring him to justice. That is what knights are for.',
        thanks: 'The carts go to market with full purses again. The farmers have started calling that road “the Knight’s Way”.',
        steps: [
          { kind: 'talk', to: 'town_kranji_nasreen', text: 'Ask Nasreen what she saw on the Jurong road', reply: 'What did the highwayman look like?',
            say: 'Red scarf, a crooked hat, and a laugh like a crow. He waits where the road bends into Jurong Forest. Be careful.' },
          { kind: 'foe', npc: 'outlaw', name: 'The Jurong Highwayman', where: 'Jurong Forest', text: 'Bring the Jurong Highwayman to justice' },
          { kind: 'talk', text: 'Tell Jit Singh the road is safe', reply: 'The highwayman will rob no more carts.',
            say: 'Then I’ll send the carts tomorrow without a guard. Well, maybe with you, if you’re free.' },
        ],
      },
      {
        id: 'cq_knight_squires_kit', name: 'A Squire’s Kit', giver: 'town_kampong_rahim', effort: 1.1,
        desc: 'Young Faris wants to be a knight. Kit him out with a shield and helm, and show him how it’s done.',
        offer: 'Faris follows you about like a duckling. He wants to be a knight, heaven help us. Buy him a wooden shield and a helm from the shopkeeper, and show him a real knight at work on the goblins. Mind you bring him back in one piece.',
        thanks: 'Faris sleeps with that helm on. His mother is not pleased with either of us.',
        steps: [
          { kind: 'give', to: 'town_kampong_faris', item: 'wooden_shield', qty: 1, via: [{ shop: 'shopkeeper' }], zone: 'Kampong Glam',
            text: 'Buy a wooden shield in Kampong Glam for your squire Faris', label: 'Your first shield, squire.',
            say: 'My own shield! It’s heavier than it looks. What about a helmet?' },
          { kind: 'give', to: 'town_kampong_faris', item: 'bronze_med_helm', qty: 1, via: [{ shop: 'shopkeeper' }], zone: 'Kampong Glam',
            text: 'Buy Faris a bronze helm to go with it', label: 'A helm, so you keep your head.',
            say: 'It wobbles a bit, but I’ll grow into it. Can I watch you fight now? Please?' },
          { kind: 'kill', family: 'goblin', qty: 4, text: 'Show your squire how a knight deals with goblins' },
          { kind: 'talk', to: 'town_kampong_faris', text: 'Ask Faris what he learnt', reply: 'Well, squire, what did you see?',
            say: 'Shield up, feet wide, never turn your back! I’m going to practise on the chickens. Gently.' },
        ],
      },
    ],
  },

  // Storm-felled trees, a crocodile and a bonfire to stack.
  berserker: {
    life: 'woodcutting',
    quests: [
      {
        id: 'cq_berserker_storm_timber', name: 'After the Storm', giver: 'town_ubin_hassan',
        desc: 'Chop up the storm-felled trees on Ubin and chase off the boars rooting through the wreckage.',
        offer: 'Last night’s storm knocked trees across every path on the island, and the boars are rooting through the mess. I need someone who swings an axe without stopping to think. Bring me the timber and scatter those pigs.',
        thanks: 'The paths are open and the boars have learnt to fear the sound of an axe. Good work, wild one.',
        steps: [
          { kind: 'give', item: 'logs', qty: 5, via: [{ obj: 'tree' }], zone: 'Pulau Ubin',
            text: 'Chop five logs from the storm-felled trees on Pulau Ubin', label: 'Five logs off the paths.',
            say: 'That was quick! You chop like you’re angry at the tree. Now the boars, please.' },
          { kind: 'kill', family: 'wild_boar', qty: 5, text: 'Scatter the boars rooting through the storm wreckage' },
          { kind: 'talk', text: 'Tell Pak Hassan the paths are clear', reply: 'Timber stacked, boars gone.',
            say: 'Sit, sit, catch your breath. You’re still growling a little. Have some kopi.' },
        ],
      },
      {
        id: 'cq_berserker_snapjaw', name: 'Old Snapjaw', giver: 'rq_mei_ling', effort: 1.4, level: 140,
        desc: 'A huge crocodile owns the Sungei Buloh mudflats. Fight through the lizards and meet it head on.',
        offer: 'There’s a crocodile at the river mouth so old the birdwatchers call him Snapjaw. He’s taken two nets and very nearly a ranger. The monitor lizards crowd round him for scraps. Only someone fearless, or a little mad, should go. I think that’s you.',
        thanks: 'The herons are back on the mudflats. Snapjaw’s teeth are on the ranger station wall, labelled “Never again”.',
        steps: [
          { kind: 'kill', family: 'monitor_lizard', qty: 4, text: 'Tear through the monitor lizards crowding the mudflats' },
          { kind: 'foe', npc: 'saltwater_crocodile', name: 'Old Snapjaw', where: 'Sungei Buloh Wetlands', text: 'Meet Old Snapjaw head on at the river mouth' },
          { kind: 'talk', text: 'Tell Birdwatcher Mei Ling it’s over', reply: 'Snapjaw won’t take any more nets.',
            say: 'You’re covered in mud and grinning. I’ll write you into my bird log as a rare species.' },
        ],
      },
      {
        id: 'cq_berserker_harvest_bonfire', name: 'The Harvest Bonfire', giver: 'town_kranji_muthu', effort: 1.1,
        desc: 'Drive the wild dogs away from the farm and chop the wood for the harvest bonfire.',
        offer: 'It’s harvest night, and a pack of wild dogs is circling the goat pens. Chase them off, then chop wood for the bonfire. Big wood. A bonfire you can see from Johor.',
        thanks: 'The bonfire burned till dawn and the goats slept through it all. Best harvest night in years.',
        steps: [
          { kind: 'kill', family: 'wild_dog', qty: 4, text: 'Chase the wild dogs away from the goat pens' },
          { kind: 'give', item: 'logs', qty: 4, via: [{ obj: 'tree' }], zone: 'Kranji Farmlands',
            text: 'Chop four logs in Kranji for the harvest bonfire', label: 'Four logs for the bonfire.',
            say: 'Now that’s bonfire wood! Go and tell Nur Iman to bring the matches.' },
          { kind: 'talk', to: 'town_kranji_iman', text: 'Tell Nur Iman the bonfire is stacked', reply: 'The bonfire is stacked. Bring the matches.',
            say: 'Already? Muthu said it would take all day! Stay and dance with us, if berserkers dance.' },
        ],
      },
    ],
  },

  // Quarry walls, a golem on the channel and a line held on the shore.
  juggernaut: {
    life: 'mining',
    quests: [
      {
        id: 'cq_juggernaut_quarry_wall', name: 'The Quarry Wall', giver: 'town_ubin_siew', effort: 1.2, level: 35,
        desc: 'Dig ore to shore up the Ubin quarry, then stand firm against the golems climbing out of it.',
        offer: 'The old quarry wall is crumbling and stone golems keep climbing out of the pit. I need ore to brace it and someone the golems can’t knock over. Nothing knocks over a juggernaut.',
        thanks: 'The wall stands and the golems stay in the pit. Children have started calling you “the other wall”.',
        steps: [
          { kind: 'give', item: 'copper_ore', qty: 4, via: [{ obj: 'copper_rock' }], zone: 'Pulau Ubin',
            text: 'Mine four copper ore on Pulau Ubin to brace the quarry wall', label: 'Four lumps of copper ore for the braces.',
            say: 'Heavy and good. My husband will pour the braces tonight. Now, the golems.' },
          { kind: 'kill', family: 'stone_golem', qty: 3, text: 'Stand firm against the golems climbing out of the quarry' },
          { kind: 'talk', text: 'Tell Auntie Siew the wall is holding', reply: 'The wall holds. So did I.',
            say: 'You didn’t move an inch, did you? I watched from the kopitiam. Unbelievable.' },
        ],
      },
      {
        id: 'cq_juggernaut_boulderback', name: 'Boulderback', giver: 'rq_kumar', effort: 1.5, level: 120,
        desc: 'A golem has sat down in Kranji’s irrigation channel. Clear the rats nesting on it, then move it.',
        offer: 'A great stone golem has sat down in the main irrigation channel, and the paddies are drying out. The field rats have made a nest in the moss on its back. I need it moved. You look like you could move a mountain if it annoyed you.',
        thanks: 'The water is running again and the paddies are green. We’ve left the golem’s footprint in the bank, for the tourists.',
        steps: [
          { kind: 'kill', family: 'field_rat', qty: 5, text: 'Clear the field rats nesting on the golem’s back' },
          { kind: 'foe', npc: 'stone_golem', name: 'Boulderback', where: 'Kranji Farmlands', text: 'Shift Boulderback out of the irrigation channel' },
          { kind: 'talk', text: 'Tell Farmer Kumar the water is flowing', reply: 'Boulderback has moved. The channel is open.',
            say: 'Listen to that! Water in the paddies. You’ve saved the whole season’s rice.' },
        ],
      },
      {
        id: 'cq_juggernaut_hold_the_shore', name: 'Hold the Shore', giver: 'town_changi_suresh', effort: 1.2, level: 15,
        desc: 'Stand like a sea wall while the Changi fishers haul their nets past crabs and scorpions.',
        offer: 'When the fishers haul the big nets in, the crabs and the sand scorpions swarm the beach for the catch. We need someone to stand between them and the nets and not move. Just stand there and hit things. Can you do that?',
        thanks: 'Not one fish lost. Adeline says you stood so still a seagull sat on your head.',
        steps: [
          { kind: 'kill', family: 'giant_crab', qty: 4, text: 'Hold back the crabs swarming the nets' },
          { kind: 'kill', family: 'sand_scorpion', qty: 4, text: 'Stand firm against the sand scorpions' },
          { kind: 'talk', to: 'town_changi_adeline', text: 'Tell Adeline Goh the nets are in', reply: 'The nets are in and the beach is clear.',
            say: 'You were like a wall of stone out there. Here, take the first fish of the catch.' },
        ],
      },
    ],
  },

  // The arena on the sand, a show for the crowd and a fighter’s diet.
  gladiator: {
    life: 'agility',
    quests: [
      {
        id: 'cq_gladiator_sentosa_arena', name: 'The Sentosa Arena', giver: 'rq_darren', effort: 1.5, level: 90,
        desc: 'Warm up on the scorpions, then face the champion of the sands in front of the whole beach.',
        offer: 'The beach crowd want a proper show this weekend. There’s a komodo dragon that has claimed the far end of Siloso; they call it the Champion of the Sands. Warm up on the scorpions so the crowd gets going, then give them a fight to remember.',
        thanks: 'They’re still chanting your name down by the lifeguard tower. I may need earplugs.',
        steps: [
          { kind: 'kill', family: 'sand_scorpion', qty: 4, text: 'Warm up the crowd on the sand scorpions' },
          { kind: 'foe', npc: 'komodo_dragon', name: 'Sang Naga, Champion of the Sands', where: 'Sentosa Beach', text: 'Face Sang Naga, Champion of the Sands' },
          { kind: 'talk', text: 'Take your bow in front of Lifeguard Darren', reply: 'Was that enough of a show?',
            say: 'Enough? Half the beach is on their feet! Same time next week, champion.' },
        ],
      },
      {
        id: 'cq_gladiator_crowd_pleaser', name: 'Crowd Pleaser', giver: 'town_marina_jolene', effort: 1.1,
        desc: 'Fight like a net-fighter of old for the Marina Bay crowd, with a net from the shop as your prop.',
        offer: 'Maya wants something special between the songs: a real gladiator, net and all, fighting the imps that sneak on to the stage. Buy a net from the shopkeeper so you look the part, then give them a show.',
        thanks: 'The crowd threw flowers. Well, mostly flowers. One person threw a curry puff, but kindly.',
        steps: [
          { kind: 'give', item: 'small_net', qty: 1, via: [{ shop: 'shopkeeper' }], zone: 'Marina Bay',
            text: 'Buy a net in Marina Bay to fight like a net-fighter', label: 'One net, for the show.',
            say: 'Swirl it over your head when you come on. The crowd loves a swirl.' },
          { kind: 'kill', family: 'imp', qty: 5, text: 'Put on a show against the imps sneaking on to the stage' },
          { kind: 'talk', to: 'town_marina_maya', text: 'Take your bow for Maya Seow', reply: 'Did the crowd like it?',
            say: 'Like it? They want you in every show! I’ll have to write you a theme song.' },
        ],
      },
      {
        id: 'cq_gladiator_fighters_diet', name: 'A Fighter’s Diet', giver: 'town_punggol_meena',
        desc: 'Eat like a gladiator, then spar with the mud crabs along the waterway.',
        offer: 'You fight on an empty stomach? No wonder you look tired. Gladiators ate eggs and rice, lots of both. Bring me eggs from our hawker and I’ll cook you a proper breakfast. Then go and work it off on the mud crabs.',
        thanks: 'Look at you, glowing. Breakfast and a good spar, that’s the gladiator’s secret.',
        steps: [
          { kind: 'give', item: 'egg', qty: 4, via: [{ shop: 'hawker' }], zone: 'Punggol Waterway',
            text: 'Bring Meena four eggs from the Punggol hawker', label: 'Four eggs for a fighter’s breakfast.',
            say: 'Into the pan. Eat it all, every bite. Now go and spar.' },
          { kind: 'kill', family: 'mud_crab', qty: 4, text: 'Spar with the mud crabs on the waterway banks' },
          { kind: 'talk', text: 'Tell Meena how the spar went', reply: 'Four crabs, no breath lost.',
            say: 'That’s my breakfast in your arms. Come back tomorrow, same time, same eggs.' },
        ],
      },
    ],
  },

  // Boar hunts, a pennant and a long reach at the reservoir.
  lancer: {
    life: 'hunter',
    quests: [
      {
        id: 'cq_lancer_long_tusk', name: 'Long Tusk', giver: 'town_kranji_nasreen', effort: 1.3, level: 15,
        desc: 'Track the great boar trampling the Kranji vegetable beds and meet its charge with your lance.',
        offer: 'A boar with tusks like sickles has trampled my long beans three nights running. The farmers call it Taring Panjang. A lance is the only thing that meets a boar’s charge properly. Ask Muthu where it beds down.',
        thanks: 'The long beans are growing again. Muthu wants a tusk for over his door, for luck.',
        steps: [
          { kind: 'talk', to: 'town_kranji_muthu', text: 'Ask Muthu where the great boar beds down', reply: 'Where does the boar sleep?',
            say: 'In the long grass past the goat pens. It charges anything that moves. Plant your lance and let it come to you.' },
          { kind: 'foe', npc: 'wild_boar', name: 'Taring Panjang', where: 'Kranji Farmlands', text: 'Meet the charge of Taring Panjang in the Kranji fields' },
          { kind: 'talk', text: 'Tell Nasreen her beans are safe', reply: 'Taring Panjang won’t trample anything again.',
            say: 'You met it head on? With that long stick? Brave, or very good with it. Thank you.' },
        ],
      },
      {
        id: 'cq_lancer_pennant', name: 'Pennant and Point', giver: 'town_kampong_rahim',
        desc: 'Fit a new point to your lance and sew a feathered pennant for the Hari Raya parade.',
        offer: 'The Hari Raya parade wants a lancer at the front, and your lance looks like you’ve been digging with it. Buy a new spear point and some feathers from the shopkeeper. I’ll sew you a pennant that flutters properly.',
        thanks: 'You led the parade and the pennant didn’t tangle once. The children ran after you the whole way.',
        steps: [
          { kind: 'give', item: 'bronze_spear', qty: 1, via: [{ shop: 'shopkeeper' }], zone: 'Kampong Glam',
            text: 'Buy a bronze spear in Kampong Glam for a new lance point', label: 'A new point for the lance.',
            say: 'Sharp and shiny. Now the feathers for the pennant.' },
          { kind: 'give', item: 'feather', qty: 10, via: [{ shop: 'shopkeeper' }], zone: 'Kampong Glam',
            text: 'Buy ten feathers for Rahim to sew into a pennant', label: 'Ten feathers for the pennant.',
            say: 'Give me a moment… there! Green and gold, Kampong Glam colours. Hold it high.' },
          { kind: 'talk', to: 'town_kampong_hana', text: 'Show Nur Hana the finished lance', reply: 'Ready for the parade?',
            say: 'Oh, that’s beautiful! You’ll be the tallest thing in the parade, after the lanterns.' },
        ],
      },
      {
        id: 'cq_lancer_long_reach', name: 'At Arm’s Length', giver: 'rq_ranger_siti', effort: 1.1,
        desc: 'Keep the swamp slimes and the macaque gang off the MacRitchie boardwalk at a lance’s length.',
        offer: 'The swamp slimes ooze up on to the boardwalk and the macaques throw them at the joggers. Disgusting. You can reach them from a safe distance with that lance. Please, before somebody slips.',
        thanks: 'The boardwalk is clean and the joggers are back. Not one slipped. A record.',
        steps: [
          { kind: 'kill', family: 'swamp_slime', qty: 5, text: 'Prod the swamp slimes back off the boardwalk' },
          { kind: 'kill', family: 'macaque', qty: 4, text: 'Chase off the macaques throwing slime at joggers' },
          { kind: 'talk', text: 'Tell Ranger Siti the boardwalk is clean', reply: 'No more slime on the boardwalk.',
            say: 'And you didn’t get a drop on you. That’s the trick of a long weapon, I suppose.' },
        ],
      },
    ],
  },

  // Kopitiam trouble, bandits at the stalls and a crew that needs a lesson.
  brawler: {
    life: 'kopi_brewing',
    quests: [
      {
        id: 'cq_brawler_kopitiam_bouncer', name: 'Kopitiam Bouncer', giver: 'town_transit_suhana', effort: 1.3, level: 20,
        desc: 'Serve teh tarik to the regulars, then throw out the boar that keeps tipping the tables.',
        offer: 'Our coffee shop has a problem: a big verge boar that barges in at supper and tips the tables over. The regulars are scared to sit down. Bring Leena’s table two teh tarik so they stay, then throw that boar out. Fists only, it’s a family place.',
        thanks: 'Tables standing, regulars sitting, teh flowing. You can drink here free for a month.',
        steps: [
          { kind: 'give', to: 'town_transit_leena', item: 'teh_tarik', qty: 2, via: [{ shop: 'transit_hawker' }],
            text: 'Bring two teh tarik from Uncle Ravi to Leena’s table', label: 'Two teh tarik, on the house.',
            say: 'Thank you, dear. We’ll stay, but only if you sort out that boar. Here it comes now!' },
          { kind: 'foe', npc: 'transit_verge_boar', name: 'Old Table-Tipper', where: 'Transit Road, Nee Soon Camp', text: 'Throw Old Table-Tipper out of the coffee shop' },
          { kind: 'talk', text: 'Tell Suhana the coffee shop is safe', reply: 'The boar has been shown the door.',
            say: 'Shown the door? You carried it out! Sit, sit. What will you have?' },
        ],
      },
      {
        id: 'cq_brawler_stall_shakedown', name: 'No More Protection Money', giver: 'town_kranji_iman', effort: 1.1, level: 12,
        desc: 'Bandits demand protection money from the farm stalls. Show them who protects whom, then put the kopi on.',
        offer: 'Bandits come every Friday and make the stallholders pay them “protection”. Protection from them, obviously. You look like someone who settles things with their fists. Settle it. Then bring condensed milk for a victory kopi; the whole market will want one.',
        thanks: 'No one paid the bandits this Friday. We all drank your kopi instead. Very sweet, very strong.',
        steps: [
          { kind: 'kill', family: 'bandit', qty: 5, text: 'Show the bandits shaking down the farm stalls the way out' },
          { kind: 'give', item: 'condensed_milk', qty: 2, via: [{ shop: 'hawker' }], zone: 'Kranji Farmlands',
            text: 'Bring Nur Iman two tins of condensed milk for the victory kopi', label: 'Two tins of condensed milk, extra sweet.',
            say: 'Now we can brew properly! Kopi for the whole market, on the brawler.' },
        ],
      },
      {
        id: 'cq_brawler_keep_your_guard', name: 'Keep Your Guard Up', giver: 'town_punggol_samir',
        desc: 'Teach Samir’s crew to keep their guard up on the biawak, then brew them teh to recover.',
        offer: 'My boardwalk crew keep getting bitten by the monitor lizards. They swing wild and drop their hands. Show them how a brawler keeps a tight guard. Then get Auntie Fen some tea leaves; she makes the best recovery teh.',
        thanks: 'Guards up, chins down, nobody bitten all week. The crew have started shadow-boxing at lunch.',
        steps: [
          { kind: 'kill', family: 'monitor_lizard', qty: 4, text: 'Show the crew a tight guard against the monitor lizards' },
          { kind: 'give', to: 'town_punggol_fen', item: 'tea_leaves', qty: 2, via: [{ shop: 'hawker' }], zone: 'Punggol Waterway',
            text: 'Bring Auntie Fen two bags of tea leaves for the crew’s recovery teh', label: 'Two bags of tea leaves, strong ones.',
            say: 'Strong, like the crew should be. I’ll pull a teh for each of them. Go and tell Samir.' },
          { kind: 'talk', text: 'Tell Samir his crew have learnt their lesson', reply: 'Your crew keep their guard up now.',
            say: 'And they’ve stopped complaining! Well, about the lizards. Thank you, coach.' },
        ],
      },
    ],
  },

  // Tea, a ronin’s bones and a clean cut among the petals.
  samurai: {
    life: 'tea_blending',
    quests: [
      {
        id: 'cq_samurai_way_of_tea', name: 'The Way of Tea', giver: 'town_ubin_lina',
        desc: 'Gather tea leaves and pandan for a quiet tea ceremony on Pulau Ubin.',
        offer: 'A blade is only half of the way; the other half is stillness. I’m holding a small tea ceremony for the island elders. Bring tea leaves and pandan from the hawker and sit with us. No swords at the table, please.',
        thanks: 'The elders said it was the calmest afternoon in years. One of them fell asleep, which is the highest praise.',
        steps: [
          { kind: 'give', item: 'tea_leaves', qty: 3, via: [{ shop: 'hawker' }], zone: 'Pulau Ubin',
            text: 'Bring Lina Teo three bags of tea leaves from the Ubin hawker', label: 'Three bags of tea leaves for the ceremony.',
            say: 'These are good leaves. Smell them slowly. Now the pandan, for sweetness.' },
          { kind: 'give', item: 'pandan_leaves', qty: 2, via: [{ shop: 'hawker' }], zone: 'Pulau Ubin',
            text: 'Bring two bundles of pandan leaves for the tea', label: 'Two bundles of pandan, knotted.',
            say: 'Knotted the old way. You have patient hands. Sit, the water is almost ready.' },
          { kind: 'talk', text: 'Sit through the tea ceremony with Lina', reply: 'Thank you for the tea.',
            say: 'You didn’t fidget once. The stillness suits you. Come back when the blade feels heavy.' },
        ],
      },
      {
        id: 'cq_samurai_ronin_of_bones', name: 'The Ronin of Bones', giver: 'town_temasek_prakash', effort: 1.5, level: 80,
        desc: 'A masterless swordsman’s bones walk the Wilderness, still looking for a worthy duel. Give him one.',
        offer: 'The old scrolls from the dig tell of a wandering swordsman who died in the Wilderness without a master. Travellers say his bones still walk there, with his followers, challenging anyone with a blade. A samurai should answer. Let him rest at last.',
        thanks: 'I wrote your duel into the scroll, next to his story. It finally has an ending.',
        steps: [
          { kind: 'kill', family: 'skeleton', qty: 4, text: 'Cut through the ronin’s bony followers in the Wilderness' },
          { kind: 'foe', npc: 'skeleton', name: 'The Ronin of Bones', where: 'The Wilderness', text: 'Duel the Ronin of Bones in the Wilderness' },
          { kind: 'talk', text: 'Tell Prakash the ronin is at rest', reply: 'He bowed before he fell. He’s at rest.',
            say: 'He bowed? Then he found his worthy opponent. That’s the ending the scroll was waiting for.' },
        ],
      },
      {
        id: 'cq_samurai_falling_petals', name: 'Among the Falling Petals', giver: 'town_chinatown_jia_min', effort: 1.1,
        desc: 'Bring Jia Min’s brother a practice katana, then cut down the wisps one clean stroke at a time.',
        offer: 'My little brother wants to learn the katana from you. Buy him a practice blade from the shopkeeper here. Then show him: the wisps float down the lane like falling petals, and a samurai cuts each one with a single stroke.',
        thanks: 'My brother practises his stroke on falling leaves every evening now. He hasn’t hit one yet, but he will.',
        steps: [
          { kind: 'give', item: 'bronze_katana', qty: 1, via: [{ shop: 'shopkeeper' }], zone: 'Chinatown',
            text: 'Buy a bronze katana in Chinatown for Jia Min’s brother', label: 'A practice katana for your brother.',
            say: 'He’s holding it upside down already. Show him how it’s done.' },
          { kind: 'kill', family: 'will_o_wisp', qty: 5, text: 'Cut down the drifting wisps, one clean stroke each' },
          { kind: 'talk', text: 'Tell Jia Min how her brother did', reply: 'He watched every stroke. He’ll learn.',
            say: 'He hasn’t stopped talking about it. One stroke, one wisp! Thank you, sensei.' },
        ],
      },
    ],
  },

  // A gate to barricade, a drake on the waterway and a dig to guard.
  halberdier: {
    life: 'construction',
    quests: [
      {
        id: 'cq_halberdier_hold_the_gate', name: 'Hold the Gate', giver: 'town_transit_daniel', effort: 1.1,
        desc: 'Cut timber for the camp gate barricade and turn back the boars that charge it.',
        offer: 'The boars have been charging the back gate of the camp at night and the hinges are going. I need timber for a barricade and a halberd in front of it. That’s you. Cut the wood here on the road, then hold the gate.',
        thanks: 'The barricade held and so did you. The night sentries have asked if you can stay on.',
        steps: [
          { kind: 'give', item: 'logs', qty: 4, via: [{ obj: 'tree' }], zone: 'Transit Road, Nee Soon Camp',
            text: 'Cut four logs on Transit Road for the gate barricade', label: 'Four logs for the barricade.',
            say: 'Good thick ones. We’ll set them crossways behind the gate. Now stand ready.' },
          { kind: 'kill', family: 'wild_boar', qty: 4, text: 'Turn back the boars charging the camp gate' },
          { kind: 'talk', to: 'town_transit_mala', text: 'Report to Mala that the gate is held', reply: 'The gate is barricaded and held.',
            say: 'I heard the crashing all night and the gate never gave. I’ll put that in the log.' },
        ],
      },
      {
        id: 'cq_halberdier_waterway_drake', name: 'The Waterway Drake', giver: 'rq_osman', effort: 1.5, level: 150,
        desc: 'A drake has made its lair under the Punggol bridges. Clear the sharks it brought and hook it down.',
        offer: 'A forest drake has come down the waterway and nests under the bridges. The sharks follow it in for the scraps. A sword can’t reach a drake on the wing, but a halberd can hook it down. Will you try?',
        thanks: 'The bridges are quiet and the boats go under them again. I tell everyone about the hook and the drake.',
        steps: [
          { kind: 'kill', family: 'reef_shark', qty: 4, text: 'Clear the sharks following the drake up the waterway' },
          { kind: 'foe', npc: 'forest_drake', name: 'Naga Sungai, the Waterway Drake', where: 'Punggol Waterway', text: 'Hook Naga Sungai down from under the Punggol bridges' },
          { kind: 'talk', text: 'Tell Old Fisherman Osman the bridges are clear', reply: 'The drake is down. The bridges are yours again.',
            say: 'Hooked it right out of the air? In sixty years on this water I’ve never seen that. Thank you.' },
        ],
      },
      {
        id: 'cq_halberdier_trench_props', name: 'Props for the Trench', giver: 'rq_nadia', effort: 1.1,
        desc: 'Guard Dr Nadia’s dig from the spiders, then cut timber to prop up the trench walls.',
        offer: 'My trench walls are slipping and spiders keep spinning across the dig. I need someone who can hold a line and also knows which end of a log goes in the ground. A halberdier does both.',
        thanks: 'The trench is propped, the dig goes on, and I found a bronze bell yesterday. You’re in my report.',
        steps: [
          { kind: 'kill', family: 'jungle_spider', qty: 5, text: 'Clear the spiders spinning across the dig' },
          { kind: 'give', item: 'logs', qty: 4, via: [{ obj: 'tree' }],
            text: 'Cut four logs to prop up Dr Nadia’s trench walls', label: 'Four logs for the trench props.',
            say: 'Perfect. Wedge them in at an angle, like this. There, the wall stands.' },
        ],
      },
    ],
  },

  // Offerings across the water, a temple garden and calm in the Wilderness.
  monk: {
    life: 'farming',
    quests: [
      {
        id: 'cq_monk_kusu_offerings', name: 'Offerings for Kusu', giver: 'rq_madam_tan', effort: 1.4,
        desc: 'Carry rice and butterfly pea flowers from Chinatown across the sea to the temple on Kusu.',
        offer: 'Every year I send offerings to the temple on Kusu Island, and every year my knees say no. A monk walks lighter than I do. Buy rice and butterfly pea flowers here in Chinatown and carry them to Temple Keeper Ah Peng.',
        thanks: 'Ah Peng sent back a blessing and a very small tortoise. I’ve named it after you.',
        steps: [
          { kind: 'give', to: 'rq_ah_peng', item: 'rice', qty: 3, via: [{ shop: 'hawker' }], zone: 'Chinatown',
            text: 'Buy three bags of rice in Chinatown and carry them to Ah Peng on Kusu', label: 'Rice from Madam Tan, for the temple.',
            say: 'From Madam Tan again? She never forgets. Set it by the altar. Did she send flowers too?' },
          { kind: 'give', to: 'rq_ah_peng', item: 'butterfly_pea', qty: 3, via: [{ shop: 'hawker' }], zone: 'Chinatown',
            text: 'Bring Ah Peng three butterfly pea flowers for the altar', label: 'Butterfly pea flowers for the altar.',
            say: 'Blue as the sea you crossed. The tortoises will be pleased. Go with peace.' },
          { kind: 'talk', text: 'Tell Madam Tan the offerings arrived', reply: 'The offerings are on the altar at Kusu.',
            say: 'Then my year begins well. Sit, have some tea, and tell me about the crossing.' },
        ],
      },
      {
        id: 'cq_monk_temple_garden', name: 'The Temple Garden', giver: 'rq_priya', effort: 1.1,
        desc: 'Sow lemongrass in the meditation garden and pull out the carnivorous weeds choking it.',
        offer: 'The little meditation garden by the domes has been taken over by carnivorous plants, of all things. A monk’s garden should be calm. Buy lemongrass seed from the farmer at Marina Bay, then help me weed the snapping ones out.',
        thanks: 'The lemongrass is up and the garden smells of calm. Visitors sit there for hours now.',
        steps: [
          { kind: 'give', item: 'lemongrass_seed', qty: 3, via: [{ shop: 'farmer' }], zone: 'Marina Bay',
            text: 'Buy three lemongrass seeds from the Marina Bay farmer for the garden', label: 'Three lemongrass seeds to sow.',
            say: 'I’ll sow them along the path. Now, the weeds. Mind your fingers.' },
          { kind: 'kill', family: 'carnivorous_plant', qty: 4, text: 'Pull the carnivorous weeds out of the meditation garden' },
          { kind: 'talk', text: 'Tell Gardener Priya the garden is weeded', reply: 'The snapping weeds are gone.',
            say: 'You weeded with your eyes half closed, didn’t you? Very monk. Thank you.' },
        ],
      },
      {
        id: 'cq_monk_quiet_glade', name: 'The Quiet Glade', giver: 'rq_monk', effort: 1.2,
        desc: 'Bring prayer beads for Ananda’s novice and lead the imps out of the meditation glade.',
        offer: 'A young novice has joined me, but he has no beads and the imps won’t let him sit still. Buy him a string of prayer beads in the town, and then lead the imps out of the glade. Calmly. Anger only feeds them.',
        thanks: 'The novice sat for a whole hour today. The glade is so quiet you can hear the leaves grow.',
        steps: [
          { kind: 'give', item: 'holy_beads', qty: 1, via: [{ shop: 'shopkeeper' }],
            text: 'Buy a string of prayer beads for Ananda’s novice', label: 'Prayer beads for the novice.',
            say: 'He’s counting them already. One hundred and eight. Now, the imps, gently.' },
          { kind: 'kill', family: 'imp', qty: 5, text: 'Lead the imps out of the meditation glade' },
          { kind: 'talk', text: 'Sit with Wandering Monk Ananda', reply: 'The glade is quiet.',
            say: 'Breathe in, breathe out. Yes. You fight as you meditate: without hurry. Come back soon.' },
        ],
      },
    ],
  },
};
