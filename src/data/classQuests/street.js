// Class jobs for the street professions (src/data/jobs/street.js): hawker,
// fisher, tailor, delivery_rider, tuition_teacher, civil_servant, policeman,
// ns_regular. Format: index.js; writing guide: docs/class-quests.md.
export const CLASS_QUESTS = {
  // Orders picked up at one hawker centre and dropped off across the island.
  delivery_rider: {
    life: 'agility',
    quests: [
      {
        id: 'cq_delivery_rider_lunch_rush', name: 'Lunch Rush', giver: 'town_kampong_salma',
        desc: 'Two lunch orders, two districts, one very hungry Chinatown.',
        offer: 'The app just pinged twice. Uncle Hock wants two chicken rice from our hawker, and Xiu Lan wants a laksa from the Chinatown stall. Hot food, cold riders, go!',
        thanks: 'Five stars from both of them. Uncle Hock even tipped in ginger sweets.',
        steps: [
          { kind: 'give', to: 'town_chinatown_hock', item: 'chicken_rice', qty: 2, via: [{ shop: 'hawker' }], zone: 'Kampong Glam',
            text: 'Collect two chicken rice in Kampong Glam and deliver them to Uncle Hock in Chinatown', label: 'Two chicken rice, chilli on the side.',
            say: 'Still warm! You must ride like the wind. Here, a ginger sweet for the road.' },
          { kind: 'give', to: 'town_chinatown_xiu', item: 'laksa', qty: 1, via: [{ shop: 'hawker' }], zone: 'Chinatown',
            text: 'Pick up a laksa from the Chinatown hawker and drop it off with Xiu Lan', label: 'One laksa, no cockles, as ordered.',
            say: 'You remembered no cockles. I’m giving you five stars and a lantern sticker.' },
          { kind: 'talk', text: 'Ride back to Cik Salma to close the orders', reply: 'Both orders delivered, both still hot.',
            say: 'That’s the lunch rush beaten. Rest your legs; the dinner rush won’t be kind.' },
        ],
      },
      {
        id: 'cq_delivery_rider_rain_run', name: 'Rain Run', giver: 'town_punggol_fen', effort: 1.2,
        desc: 'A downpour, a boardwalk crew waiting on supper and a pack of dogs who hate scooters.',
        offer: 'It’s bucketing down and Samir’s crew are stuck on the boardwalk. Take them three nasi lemak from our hawker. Watch the strays by the water; the thunder makes them chase anything with wheels.',
        thanks: 'Soaked to the skin and still on time. That’s a real rider.',
        steps: [
          { kind: 'give', to: 'town_punggol_samir', item: 'nasi_lemak', qty: 3, via: [{ shop: 'hawker' }], zone: 'Punggol Waterway',
            text: 'Collect three nasi lemak in Punggol and deliver them to Samir’s crew in the rain', label: 'Three nasi lemak, sambal kept dry.',
            say: 'Dry rice in this weather? You’re a magician. Mind the dogs on the way back, they’re in a mood.' },
          { kind: 'kill', family: 'stray_dog', qty: 3, text: 'Shake off the stray dogs chasing your scooter' },
          { kind: 'talk', text: 'Tell Auntie Fen the crew have their supper', reply: 'The crew are fed, and the dogs have gone home.',
            say: 'Good. Hang your raincoat by the stove and have some tea before you ride again.' },
        ],
      },
      {
        id: 'cq_delivery_rider_bayfront_banquet', name: 'Bayfront Banquet', giver: 'town_marina_maya', effort: 1.4,
        desc: 'A stage full of hungry performers wants satay from Kampong Glam and teh tarik from Transit Road.',
        offer: 'The performers want a proper supper before the show: satay from the Kampong Glam stall for Jolene’s crew, and Uncle Ravi’s teh tarik from Transit Road for Imran. Yes, both ends of the island. That’s why I called you.',
        thanks: 'Everyone ate, nobody missed a cue. Best delivery of the season.',
        steps: [
          { kind: 'give', to: 'town_marina_jolene', item: 'satay', qty: 4, via: [{ shop: 'hawker' }], zone: 'Kampong Glam',
            text: 'Collect four sticks of satay in Kampong Glam for Jolene’s stage crew', label: 'Four satay, peanut sauce in a separate bag.',
            say: 'The drummer has already claimed two. Imran is still waiting on his teh, poor thing.' },
          { kind: 'give', to: 'town_marina_imran', item: 'teh_tarik', qty: 2, via: [{ shop: 'transit_hawker' }],
            text: 'Fetch two teh tarik from Uncle Ravi on Transit Road and bring them to Imran Low', label: 'Two teh tarik, still frothy.',
            say: 'All the way from Transit Road and still frothy? Uncle Ravi pulls a proper teh. Tell Maya I’m ready to play.' },
          { kind: 'talk', text: 'Report back to Maya Seow before the show starts', reply: 'Everyone has eaten. The show can start.',
            say: 'Curtain up in five. Take a seat on the bay benches, you’ve earned the best view.' },
        ],
      },
    ],
  },

  // Market runs, grill nights and an old auntie's recipe.
  hawker: {
    life: 'cooking',
    quests: [
      {
        id: 'cq_hawker_morning_market', name: 'Morning Market Run', giver: 'town_kampong_salma',
        desc: 'Restock the neighbourhood kitchen before the breakfast crowd, and clear the rats out of the store.',
        offer: 'The kitchen ran dry last night and the rats found the rice sack before I did. Chase them off, then bring me three bags of rice and some chilli from the hawker. Breakfast won’t cook itself.',
        thanks: 'Rice in the pot, chilli on the board, not a whisker in sight. Proper hawker work.',
        steps: [
          { kind: 'kill', family: 'rat', qty: 5, text: 'Chase the rats away from the kitchen’s rice sacks' },
          { kind: 'give', item: 'rice', qty: 3, via: [{ shop: 'hawker' }], zone: 'Kampong Glam',
            text: 'Bring Cik Salma three bags of rice from the Kampong Glam hawker', label: 'Three bags of rice, sealed tight this time.',
            say: 'Into the tin with the heavy lid. Now the chilli, the aunties will riot without sambal.' },
          { kind: 'give', item: 'chilli', qty: 2, via: [{ shop: 'hawker' }], zone: 'Kampong Glam',
            text: 'Bring Cik Salma two chillies for the sambal', label: 'Two chillies, the angry red kind.',
            say: 'Smell that! The breakfast queue is already forming. Go on, wash your hands and grab a plate.' },
        ],
      },
      {
        id: 'cq_hawker_grill_night', name: 'Grill Night by the Bay', giver: 'town_marina_maya', effort: 1.2,
        desc: 'Grill fresh anchovies for the night show’s stage crew.',
        offer: 'The crew want something hot and crispy between sets. Catch a few anchovies, grill them on a range and take four to Jolene. Nobody grills like a hawker.',
        thanks: 'The whole promenade smelled of your grill. Three people asked where your stall is.',
        steps: [
          { kind: 'give', to: 'town_marina_jolene', item: 'anchovy', qty: 4,
            via: [{ need: 'raw_anchovy', obj: 'fishing_spot' }, { obj: 'range', make: true }],
            text: 'Catch and grill four anchovies for Jolene’s stage crew', label: 'Four grilled anchovies, extra crispy.',
            say: 'Crunchy all the way to the tail! Tell Maya the crew are happy and full.' },
          { kind: 'talk', text: 'Tell Maya Seow the crew have been fed', reply: 'The crew have their grilled anchovies.',
            say: 'Then the show goes on. Come back on the next grill night, the crowd will want you.' },
        ],
      },
      {
        id: 'cq_hawker_secret_recipe', name: 'The Secret Rempah', giver: 'town_chinatown_hock', effort: 1.1,
        desc: 'Uncle Hock knows the herbs in an old laksa rempah. Gather them before the imps raid his stall.',
        offer: 'My late friend’s laksa rempah needs galangal and lemongrass, fresh, from the Chinatown hawker. And the imps have been stealing from the lane every night. A hawker guards the pot as well as fills it.',
        thanks: 'Smell that rempah. My friend would have cried. Cook it well, and keep his name on your menu.',
        steps: [
          { kind: 'give', item: 'galangal', qty: 2, via: [{ shop: 'hawker' }], zone: 'Chinatown',
            text: 'Buy two galangal from the Chinatown hawker for Uncle Hock', label: 'Two knobs of galangal, firm and fresh.',
            say: 'Firm and pink inside. Good. Now the lemongrass, and keep it out of the imps’ reach.' },
          { kind: 'kill', family: 'imp', qty: 4, text: 'Drive the imps away from the Chinatown stalls' },
          { kind: 'give', item: 'lemongrass', qty: 2, via: [{ shop: 'hawker' }], zone: 'Chinatown',
            text: 'Bring Uncle Hock two stalks of lemongrass', label: 'Two stalks of lemongrass for the rempah.',
            say: 'Pound the white ends only, slowly. There. That is the secret, and now it is yours too.' },
        ],
      },
    ],
  },

  // A seafood stall to keep stocked, kelong nets to guard and ikan bilis to dry.
  fisher: {
    life: 'fishing',
    quests: [
      {
        id: 'cq_fisher_seafood_stall', name: 'Fresh for the Stall', giver: 'rq_osman', effort: 1.2,
        desc: 'Catch sardines off Changi for Noreen’s seafood stall before the dinner crowd.',
        offer: 'Noreen’s seafood stall at Changi ran out of sardines at noon, and her regulars want them grilled with sambal tonight. Cast off the kelong waters and bring her a proper catch. Fresh, mind. She can smell yesterday’s fish from ten metres.',
        thanks: 'Noreen sold out again, and this time she said the fish were the best all week. That’s your catch on those plates.',
        steps: [
          { kind: 'give', to: 'town_changi_noreen', item: 'raw_sardine', qty: 4, via: [{ fish: 'raw_sardine', obj: 'changi_coast' }],
            text: 'Catch four sardines in the Changi kelong waters for Noreen’s stall', label: 'Four sardines, straight off the line.',
            say: 'Bright eyes, firm bellies. These go on the grill with sambal right now. Tell Osman his student did well.' },
          { kind: 'talk', text: 'Tell Old Fisherman Osman the stall is stocked', reply: 'Noreen has her sardines for the dinner crowd.',
            say: 'Good. A fisher who keeps the stalls fed is worth more than one with a big story. Come back when she runs low again.' },
        ],
      },
      {
        id: 'cq_fisher_kelong_nets', name: 'Crabs in the Kelong Nets', giver: 'rq_rosnah', effort: 1.4, level: 25,
        desc: 'Mud crabs are snipping the kelong nets, and a big old crab is leading them.',
        offer: 'Every morning the kelong nets come up with holes, and every morning there are crab tracks all over the platform. The small ones are bad enough, but there’s an old snapjaw down there the size of a basin. Clear them out so we can mend the nets in peace.',
        thanks: 'Not one new hole this week. The nets are mended and the kelong is earning again.',
        steps: [
          { kind: 'kill', family: 'mud_crab', qty: 5, text: 'Clear the mud crabs snipping holes in the kelong nets' },
          { kind: 'foe', npc: 'giant_crab', name: 'Old Snapjaw', where: 'Changi Coast', text: 'Defeat Old Snapjaw, the crab behind the torn nets at Changi' },
          { kind: 'talk', text: 'Tell Auntie Rosnah the nets are safe', reply: 'Old Snapjaw won’t cut another net.',
            say: 'Then pass me the twine and sit with me. Mending nets goes faster with company and a good story.' },
        ],
      },
      {
        id: 'cq_fisher_ikan_bilis', name: 'Ikan Bilis for Drying', giver: 'town_ubin_aminah',
        desc: 'Catch anchovies for Mak Aminah’s drying racks, then keep the monkeys off them.',
        offer: 'My ikan bilis racks are empty, and half the kampong is waiting on a jar for their nasi lemak. Catch me a good batch from the tidal channel. And watch the monkeys, they think the racks are a buffet.',
        thanks: 'The racks are full and the whole lane smells of drying ikan bilis. The first jar has your name on it.',
        steps: [
          { kind: 'give', item: 'raw_anchovy', qty: 6, via: [{ fish: 'raw_anchovy', obj: 'ubin_coast' }],
            text: 'Catch six anchovies in the Pulau Ubin tidal channel for Mak Aminah', label: 'Six anchovies for the drying racks.',
            say: 'Small and silver, just right. Onto the racks they go. Now, those monkeys are already eyeing them.' },
          { kind: 'kill', family: 'macaque', qty: 4, text: 'Chase the macaques away from the ikan bilis racks' },
          { kind: 'talk', text: 'Tell Mak Aminah the racks are safe', reply: 'The monkeys have gone back to the trees.',
            say: 'Three days in the sun and they’ll be crisp. Come back for your jar, and bring me another catch.' },
        ],
      },
    ],
  },

  // Alterations, festive sampings and costumes for the show.
  tailor: {
    life: 'textile_arts',
    quests: [
      {
        id: 'cq_tailor_wedding_kebaya', name: 'The Wedding Kebaya', giver: 'town_kampong_hana', effort: 1.1,
        desc: 'Alter Nur Hana’s wedding kebaya in time for the big day.',
        offer: 'My wedding is on Saturday and my mother’s kebaya is two sizes too big for me. Can you take it in? You’ll need good thread from the shop, and Xiu Lan in Chinatown knows the old lace patterns better than anyone.',
        thanks: 'It fits like it was sewn on me. My mother cried when she saw it. Thank you, truly.',
        steps: [
          { kind: 'give', item: 'bronze_thread_spool', qty: 2, via: [{ shop: 'shopkeeper' }], zone: 'Kampong Glam',
            text: 'Buy two spools of thread in Kampong Glam for the kebaya’s new seams', label: 'Two spools of thread, the same cream as the lace.',
            say: 'That matches the lace perfectly. Now go and see Xiu Lan about the pattern for the sleeves.' },
          { kind: 'talk', to: 'town_chinatown_xiu', text: 'Ask Xiu Lan in Chinatown for her old lace pattern', reply: 'Nur Hana needs the kebaya sleeves taken in. Do you have the old lace pattern?',
            say: 'For a wedding? Of course. Follow the flowers, not the edge, and nobody will see where you cut. Send her my blessings.' },
          { kind: 'talk', text: 'Do the final fitting with Nur Hana', reply: 'The seams are in. Try it on.',
            say: 'Look at that! Not a pucker anywhere. I’m going to walk down the aisle in my mother’s kebaya after all.' },
        ],
      },
      {
        id: 'cq_tailor_raya_samping', name: 'Sampings for Hari Raya', giver: 'town_kampong_faris',
        desc: 'Sew sampings for Faris and Rahim before Hari Raya, and keep the rats off the cloth.',
        offer: 'Hari Raya is next week, and Rahim and I still have no samping for our baju melayu. Can you make us one each? Silk, please, my mother is very particular. And mind the rats in my storeroom, they love a bolt of cloth.',
        thanks: 'We matched at the mosque and everyone asked who our tailor was. Selamat Hari Raya!',
        steps: [
          { kind: 'give', to: 'town_kampong_rahim', item: 'silk_sash', qty: 1, via: [{ shop: 'shopkeeper' }], zone: 'Kampong Glam',
            text: 'Buy a silk samping in Kampong Glam and take it to Rahim for his baju melayu', label: 'One silk samping, folded and pressed.',
            say: 'Look at the shine on that! I’ll wear it with my green baju. Faris is waiting for his too.' },
          { kind: 'kill', family: 'rat', qty: 4, text: 'Chase the rats out of Faris’s storeroom before they chew the cloth' },
          { kind: 'give', item: 'silk_sash', qty: 1, via: [{ shop: 'shopkeeper' }], zone: 'Kampong Glam',
            text: 'Bring Faris his silk samping', label: 'Your samping, ready for Hari Raya.',
            say: 'Perfect, and not a rat bite on it. Come round on Hari Raya morning, my mother is making rendang.' },
        ],
      },
      {
        id: 'cq_tailor_costume_repair', name: 'Costumes for the Show', giver: 'town_marina_maya', effort: 1.4,
        desc: 'Mend the torn stage costumes and catch the macaque that ran off with the sequins.',
        offer: 'Disaster! A macaque got into the costume van on the way back from MacRitchie and tore through everything. Jolene needs thread to mend her dress, and the thief ran off with a whole bag of sequins. Showtime is tonight.',
        thanks: 'Every costume sparkled under the lights tonight. Nobody in the audience could tell a thing had happened.',
        steps: [
          { kind: 'give', to: 'town_marina_jolene', item: 'bronze_thread_spool', qty: 3, via: [{ shop: 'shopkeeper' }], zone: 'Marina Bay',
            text: 'Buy three spools of thread in Marina Bay and mend Jolene’s stage dress', label: 'Three spools of thread, and a steady needle.',
            say: 'You can’t even see the tear. Now please get those sequins back, my dress looks bald without them.' },
          { kind: 'foe', npc: 'macaque', name: 'The Sequin Snatcher', where: 'MacRitchie Reservoir', text: 'Catch the Sequin Snatcher, the macaque with the bag of sequins, at MacRitchie' },
          { kind: 'talk', text: 'Bring the sequins back to Maya Seow', reply: 'The sequins are back, and the costumes are mended.',
            say: 'You sewed and you fought. Take the front row seat tonight, you’ve earned it.' },
        ],
      },
    ],
  },

  // Worksheets, assessment books and a lesson by the reservoir.
  tuition_teacher: {
    life: 'papermaking',
    quests: [
      {
        id: 'cq_tuition_teacher_revision_class', name: 'Revision Class', giver: 'town_punggol_meena',
        desc: 'Press fresh worksheets and run a revision class for Han Wei before his exam.',
        offer: 'My son Han Wei has his maths exam on Monday and he still mixes up his fractions. Could you run him a revision class? He works better on paper than on a screen, so bring your own worksheets.',
        thanks: 'He came home from the exam smiling. He said the fractions question looked just like your worksheet.',
        steps: [
          { kind: 'give', item: 'reed_paper', qty: 3,
            via: [{ need: 'paper_reed', qty: 2, obj: 'mint_verge' }, { obj: 'paper_press', make: true }],
            text: 'Press three sheets of paper for the revision worksheets', label: 'Three worksheets, questions written out by hand.',
            say: 'Look how neat. Han Wei is waiting at the void deck table, go and work through them with him.' },
          { kind: 'talk', to: 'town_punggol_han', text: 'Run the fractions revision class with Han Wei', reply: 'Let’s go through it again: what do we do with the bottom number?',
            say: 'Oh! You find the same bottom number first. Why didn’t my school teacher say it like that? Can I try the last one again?' },
          { kind: 'talk', text: 'Tell Meena how the class went', reply: 'Han Wei has got his fractions now.',
            say: 'Wah, thank you, teacher. Same time next week? There’s always another exam.' },
        ],
      },
      {
        id: 'cq_tuition_teacher_homework_thieves', name: 'The Homework Thieves', giver: 'town_marina_celia', effort: 1.2,
        desc: 'Bring assessment books for Celia’s daughter and catch the toyols stealing homework.',
        offer: 'The PSLE is coming and my daughter’s assessment books have gone missing again. She says toyols took them. I thought she was making excuses, but the neighbours’ children say the same! Get her new books, and see about those little thieves.',
        thanks: 'Her books stay on her desk now, and her marks are going up. No more excuses in this house.',
        steps: [
          { kind: 'give', item: 'bronze_workbook', qty: 2, via: [{ shop: 'shopkeeper' }], zone: 'Marina Bay',
            text: 'Buy two assessment books in Marina Bay for Celia’s daughter', label: 'Two assessment books, answer pages removed.',
            say: 'With the answers torn out, very good. Now those toyols, please, before they take these too.' },
          { kind: 'kill', family: 'toyol', qty: 3, text: 'Catch the toyols stealing the children’s homework' },
          { kind: 'talk', text: 'Tell Celia Tan the homework is safe', reply: 'No toyol will touch her books again.',
            say: 'Then she has no more excuses. Come every Thursday, she listens to you more than to me.' },
        ],
      },
      {
        id: 'cq_tuition_teacher_nature_walk', name: 'Lesson by the Reservoir', giver: 'rq_ranger_siti', effort: 1.3,
        desc: 'Take your tuition kids on a nature walk at MacRitchie, snacks and monkeys included.',
        offer: 'You want to bring your tuition class for a science lesson on the reservoir? Lovely. Bring them a snack for the break, and keep the macaques away from it. They’ve learnt that children carry food.',
        thanks: 'The children wrote me thank-you cards about the monitor lizards. One wants to be a ranger now.',
        steps: [
          { kind: 'give', item: 'kaya_toast', qty: 4, via: [{ shop: 'hawker' }], zone: 'Kampong Glam',
            text: 'Pack four kaya toast in Kampong Glam for the class’s snack break', label: 'Four kaya toast, wrapped for the walk.',
            say: 'Keep those in your bag, not in your hand. The macaques are watching already, look.' },
          { kind: 'kill', family: 'macaque', qty: 4, text: 'Keep the macaques away from the children’s snacks' },
          { kind: 'talk', text: 'Finish the lesson on the reservoir’s wildlife with Ranger Siti', reply: 'Could you tell the children about the animals here?',
            say: 'Of course. Who can tell me why the monkeys come so close to the path? That’s right: because people feed them. So we never do.' },
        ],
      },
    ],
  },

  // Residents' feedback, forms in triplicate and an estate walkabout.
  civil_servant: {
    life: 'construction',
    quests: [
      {
        id: 'cq_civil_servant_feedback_session', name: 'Residents’ Feedback', giver: 'town_punggol_samir',
        desc: 'Hear the residents out and do a mosquito check before the dengue season.',
        offer: 'The town council wants a proper feedback round before the dengue season. Talk to Auntie Fen, she always has something to say, then do the mosquito breeding checks along the waterway. Take notes, they want a report.',
        thanks: 'The report went up and the council fixed the drains in a week. Auntie Fen even said thank you.',
        steps: [
          { kind: 'talk', to: 'town_punggol_fen', text: 'Take down Auntie Fen’s feedback for the town council', reply: 'I’m here from the town council. Any feedback, Auntie?',
            say: 'Finally someone asks! The drain by block seven is always choked, and the mosquitoes are biting my ankles every night. Write it down, all of it.' },
          { kind: 'kill', family: 'mosquito', qty: 5, text: 'Do the mosquito breeding checks along the waterway' },
          { kind: 'talk', text: 'Hand your report to Samir', reply: 'Here’s the feedback, and the mosquito checks are done.',
            say: 'Neatly written and on time. I’ll send it up today. The council will want you for the next round too.' },
        ],
      },
      {
        id: 'cq_civil_servant_forms', name: 'Forms in Triplicate', giver: 'town_transit_daniel', effort: 1.2, life: 'papermaking',
        desc: 'Set up the Nee Soon service counter: a clipboard, forms in triplicate and one confused resident.',
        offer: 'The service counter opens tomorrow and we have no forms. The form needs three copies, of course. Get the counter a clipboard, press the paper, then help Mala fill hers in. She has been waiting since last month.',
        thanks: 'The counter runs like clockwork now. Three copies of everything, filed in the right tray.',
        steps: [
          { kind: 'give', item: 'bronze_clipboard', qty: 1, via: [{ shop: 'shopkeeper' }],
            text: 'Buy a clipboard for the service counter', label: 'One clipboard, pen tied on with string.',
            say: 'Every counter needs a clipboard with a pen on a string. Now the forms, three copies please.' },
          { kind: 'give', item: 'reed_paper', qty: 3,
            via: [{ need: 'paper_reed', qty: 2, obj: 'mint_verge' }, { obj: 'paper_press', make: true }],
            text: 'Press three sheets of paper for the forms in triplicate', label: 'One form, in triplicate.',
            say: 'One for the resident, one for the office and one for the file. That is how it is done.' },
          { kind: 'talk', to: 'town_transit_mala', text: 'Help Mala fill in her form', reply: 'Let me help you with the form. Name goes here, and sign at the bottom.',
            say: 'That’s all? I’ve been scared of this form for a month! Thank you, you explain it so simply.' },
          { kind: 'talk', text: 'Tell Daniel Ong the counter is ready', reply: 'The counter is set up and Mala’s form is in.',
            say: 'Filed, stamped and done. If only every case were this tidy.' },
        ],
      },
      {
        id: 'cq_civil_servant_boar_walkabout', name: 'Wild Boar Walkabout', giver: 'rq_rajoo', effort: 1.4,
        desc: 'Follow up on residents’ reports of a wild boar on the Bukit Timah park connector.',
        offer: 'Residents keep calling about a big wild boar on the park connector. It knocked over a cyclist and dug up the community garden. Somebody official needs to walk the route and deal with it before somebody gets hurt.',
        thanks: 'The park connector is quiet again, and the community garden is replanted. The residents sent a thank-you card to the office.',
        steps: [
          { kind: 'kill', family: 'stray_dog', qty: 3, text: 'Clear the stray dogs off the start of the park connector' },
          { kind: 'foe', npc: 'wild_boar', name: 'The Park Connector Boar', where: 'Bukit Timah', text: 'Deal with the Park Connector Boar on Bukit Timah' },
          { kind: 'talk', text: 'Close the case with Mr Rajoo', reply: 'The boar is dealt with. You can tell the residents.',
            say: 'Case closed, as you people say. I’ll tell the cycling group they can ride again this weekend.' },
        ],
      },
    ],
  },

  // Neighbourhood patrols, a snatch thief and the neighbourhood watch.
  policeman: {
    life: 'hunter',
    quests: [
      {
        id: 'cq_policeman_night_patrol', name: 'Neighbourhood Patrol', giver: 'town_chinatown_hock',
        desc: 'Walk the Chinatown beat after dark and see off the imps picking pockets.',
        offer: 'Officer, the night market is busy, and things keep going missing from the stalls. Wallets, phones, even my mahjong tiles! People say it’s the imps. Walk the beat tonight, check in with Xiu Lan, and let them see a uniform.',
        thanks: 'Not one stolen wallet all week. The aunties sleep better knowing you walk the lane.',
        steps: [
          { kind: 'talk', to: 'town_chinatown_xiu', text: 'Check in with Xiu Lan at her stall', reply: 'Evening, Xiu Lan. Seen anything unusual tonight?',
            say: 'The imps come out by the lantern lane after nine. They grab anything shiny. Please be careful, officer.' },
          { kind: 'kill', family: 'imp', qty: 5, text: 'See off the imps picking pockets in the night market' },
          { kind: 'talk', text: 'Report back to Uncle Hock', reply: 'The night market is safe again, Uncle.',
            say: 'Then I can play mahjong in peace. Here, have some tea before you finish your round.' },
        ],
      },
      {
        id: 'cq_policeman_snatch_thief', name: 'The Snatch Thief', giver: 'town_marina_celia', effort: 1.3,
        desc: 'Take a witness statement and chase down the goblin who snatched Celia’s handbag.',
        offer: 'Officer! A goblin grabbed my handbag right off my arm and ran. My IC, my keys, my grandmother’s ring, all in there. Jolene saw which way it went. Please hurry!',
        thanks: 'My bag, my ring, even my keys. I’m writing in to your station to say thank you.',
        steps: [
          { kind: 'talk', to: 'town_marina_jolene', text: 'Take a witness statement from Jolene Ng', reply: 'You saw the snatch theft? Which way did it go?',
            say: 'Green, short, very fast. It ran off towards Bukit Timah with the bag over its shoulder. It was laughing, the cheek!' },
          { kind: 'foe', npc: 'goblin', name: 'Goblin Snatch Thief', where: 'Bukit Timah', text: 'Catch the Goblin Snatch Thief on Bukit Timah' },
          { kind: 'talk', text: 'Return the handbag to Celia Tan', reply: 'Here’s your handbag. Please check that everything is inside.',
            say: 'It’s all here, even the ring! You ran all the way to Bukit Timah for me? Thank you, officer.' },
        ],
      },
      {
        id: 'cq_policeman_neighbourhood_watch', name: 'Neighbourhood Watch', giver: 'town_transit_suhana', effort: 1.1,
        desc: 'Buy teh for the volunteers, walk their beat with them and wrap up the meeting.',
        offer: 'Our neighbourhood watch volunteers meet tonight, and they’d love an officer to walk the beat with them. Bring them some teh tarik, they’re mostly retirees and they run on it. The verge boars have been bothering people on the way home too.',
        thanks: 'The volunteers haven’t stopped talking about the officer who walked with them. Attendance has doubled.',
        steps: [
          { kind: 'give', item: 'teh_tarik', qty: 3, via: [{ shop: 'transit_hawker' }],
            text: 'Buy three teh tarik from Uncle Ravi for the volunteers', label: 'Three teh tarik for the neighbourhood watch.',
            say: 'They’ll be awake all night now. Off you go, walk the verge with them.' },
          { kind: 'kill', npc: 'transit_verge_boar', qty: 3, text: 'Walk the beat and move the verge boars off the footpath' },
          { kind: 'talk', to: 'town_transit_leena', text: 'Wrap up the meeting with Leena, the watch leader', reply: 'The beat is walked and the footpath is clear.',
            say: 'Good work, everyone. Same time next week, and the officer is welcome any time.' },
        ],
      },
    ],
  },

  // Field exercises, guard duty and a route march round the island.
  ns_regular: {
    life: 'agility',
    quests: [
      {
        id: 'cq_ns_regular_field_exercise', name: 'Field Exercise', giver: 'town_transit_daniel', effort: 1.2, life: 'hunter',
        desc: 'Get the map grid from Mala, clear the training area and report back to camp.',
        offer: 'The new recruits go out on their first field exercise tomorrow, and the training area is full of wild boars again. Get the map grid from Mala, sweep the area, then report back. Move with purpose, ah.',
        thanks: 'The recruits finished their exercise without a single boar sighting. Good fieldcraft.',
        steps: [
          { kind: 'talk', to: 'town_transit_mala', text: 'Collect the training area’s map grid from Mala', reply: 'I’m here for the map grid for tomorrow’s exercise.',
            say: 'Here, the area is marked in red. The boars like the tall grass near the fence line. Don’t get lost, the recruits will laugh at you.' },
          { kind: 'kill', family: 'wild_boar', qty: 4, text: 'Sweep the training area and clear out the wild boars' },
          { kind: 'talk', text: 'Report back to Daniel Ong at camp', reply: 'Training area cleared. Ready for the recruits.',
            say: 'Good. Go and get your dinner from the cookhouse, it’s your favourite tonight. Probably.' },
        ],
      },
      {
        id: 'cq_ns_regular_guard_duty', name: 'Guard Duty', giver: 'town_transit_leena',
        desc: 'Take over the night guard post, and challenge the strange lights by the fence.',
        offer: 'You’re on guard duty tonight. Take over the post from Suhana, and if you see lights moving outside the fence, challenge them. Everyone has a story about those lights, but somebody has to check.',
        thanks: 'A quiet night at the post, and the lights have stopped. Now the recruits tell stories about you.',
        steps: [
          { kind: 'talk', to: 'town_transit_suhana', text: 'Take over the guard post from Suhana', reply: 'I’m here to take over the post. Anything to report?',
            say: 'Lights by the far fence again, three or four of them, floating. I’m not scared, ah. I just want to go to bed. Good luck.' },
          { kind: 'kill', family: 'will_o_wisp', qty: 4, text: 'Challenge the lights moving outside the perimeter fence' },
          { kind: 'talk', text: 'Hand over the post to Leena at dawn', reply: 'Post handed over. The lights are gone.',
            say: 'Nothing to report, and nothing floating. Go and sleep, you’ve earned it.' },
        ],
      },
      {
        id: 'cq_ns_regular_route_march', name: 'Route March', giver: 'town_transit_suhana', effort: 1.5,
        desc: 'March from Nee Soon to Kranji and on to Changi, signing in at each checkpoint.',
        offer: 'The battalion’s route march is next month and somebody has to walk the route first. Start here, sign in with Jit Singh at the Kranji checkpoint, then push on to Dev at Changi. Clear anything that blocks the path. Water, water, water!',
        thanks: 'The battalion marched your route without a hitch. Not a single blister complaint, almost.',
        steps: [
          { kind: 'talk', to: 'town_kranji_jit', text: 'Sign in at the Kranji checkpoint with Jit Singh', reply: 'Checking in for the route march recce.',
            say: 'Signed in. You’re making good time, but drink some water before the next stretch. Changi is a long way.' },
          { kind: 'kill', family: 'monitor_lizard', qty: 3, text: 'Clear the monitor lizards lying across the march route' },
          { kind: 'talk', to: 'town_changi_dev', text: 'Sign in at the Changi checkpoint with Dev', reply: 'Route march recce, last checkpoint.',
            say: 'All the way from Nee Soon? Respect. Sit down, have some ice water, then report back to camp.' },
          { kind: 'talk', text: 'Report back to Suhana at Nee Soon Camp', reply: 'Route walked, checkpoints signed and the path is clear.',
            say: 'Good. I’ll send the route up to the battalion. Go and soak your feet.' },
        ],
      },
    ],
  },
};
