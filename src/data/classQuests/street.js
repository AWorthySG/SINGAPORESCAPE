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
};
