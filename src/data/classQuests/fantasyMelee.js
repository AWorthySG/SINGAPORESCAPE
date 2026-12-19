// Class jobs for the fantasy melee classes: rogue, swordsman, corsair, paladin,
// knight, berserker, juggernaut, gladiator, lancer, brawler, samurai,
// halberdier, monk. Format: index.js; writing guide: docs/class-quests.md.
export const CLASS_QUESTS = {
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
};
