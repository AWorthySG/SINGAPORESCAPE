// Five skills per profession. The conditional payoffs and Auto Battle choices
// live together in game/jobs/city.js. Time in the descriptions uses 0.6s ticks.
export const kits = {
  social_influencer: {
    summary: 'Go viral in a crowd, then use your audience for a sponsored shield or a three-shot finale. Close-Up brings viewers to a solo stream.',
    Z: {
      id: 'ring_light_flash', name: 'Ring Light Flash', icon: '💡', dmgMul: 1.45, professionGain: 1, slowTicks: 2,
      desc: 'Slow the target for 1.2s. Gain 1 extra Hype, plus 1 more if you switch subjects between flashes.',
    },
    X: {
      id: 'going_viral', name: 'Going Viral', icon: '📈', dmgMul: 1.56, sunder: 0.05, viral: 0.05, professionSpend: 0.08, professionRadius: 2,
      desc: 'Spend Hype for +8% damage each and break armour by 5% for 6s. At 3+ Hype both effects spread within 2 tiles. Gain 1 viewer for the target and each nearby foe in frame, up to 3.',
    },
    C: {
      id: 'sponsored_content', name: 'Sponsored Content', icon: '📦', kind: 'buff', cd: 11, ticks: 7,
      buff: { reduce: 0.3 }, overhead: '#ad', strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Take 30% less damage for 4.2s. On hit, trade your viewers for 1.2s of half damage per viewer. Strike for 1 extra Hype.',
    },
    B: {
      id: 'like_comment_subscribe', name: 'Like, Comment, Subscribe', icon: '🔔', hits: 3, dmgMul: 1.13, guaranteed: true,
      desc: 'Fire three shots. Each viewer adds 10% damage and returns 1 Hype. The stream then ends.',
    },
    technique: {
      name: 'Close-Up', kind: 'buff', ticks: 5, buff: { crit: 0.18 }, strike: { dmgMul: 1.3 },
      desc: 'Gain 18 percentage points of critical chance for 3s. Add 1 viewer on hit, or 2 if no other foe is within 2 tiles of the target. Up to 3 viewers.',
    },
  },
  financial_advisor: {
    summary: 'Keep pitching to one foe to grow Compound Interest. Bank the proceeds for Past Performance or draw on your Emergency Fund to stay alive.',
    Z: {
      id: 'dollar_cost_averaging', name: 'Dollar-Cost Averaging', icon: '🧮', dmgMul: 1.45, guaranteed: true, professionGain: 1,
      desc: 'Roll in the upper half of your damage range and gain 1 extra Interest. Pierce 2 armour per point saved. Switching foes resets Interest and keeps savings.',
    },
    X: {
      id: 'compound_interest', name: 'Compound Interest', icon: '📈', dmgMul: 1.53, compound: true, professionSpend: 0.1,
      desc: 'Spend Interest for +10% damage each. Staying on one foe adds 0.5% every 0.6s, up to 15%. Bank the Interest spent as savings on hit, up to 5.',
    },
    C: {
      id: 'diversify', name: 'Diversify', icon: '🥧', kind: 'guard', cd: 10, guardTicks: 4, strike: { dmgMul: 1.26, aoe: 1 },
      desc: 'Halve incoming blows for 2.4s and hit foes within 1 tile of the target. The first block deposits 2 savings, up to 5.',
    },
    B: {
      id: 'past_performance', name: 'Past Performance', icon: '📊', dmgMul: 3.08, guaranteed: true,
      desc: 'Withdraw all savings for 9% extra damage each. Keep your current Interest invested.',
    },
    technique: {
      name: 'Emergency Fund', kind: 'heal', cd: 15, healFrac: 0.12, strike: { dmgMul: 1.27, professionGain: 1 },
      desc: 'Restore 12% of maximum life. Withdraw up to 3 savings to restore another 3% each when injured. The next cast builds 1 extra Interest.',
    },
  },
  property_agent: {
    summary: 'Plant a sign with Rare Unit and defend the viewing site. Draw a crowd with Many Interested Parties or wait for a wounded buyer to Close the Deal.',
    Z: {
      id: 'rare_unit', name: 'Rare Unit, Won’t Last', icon: '🪧', dmgMul: 1.45, professionGain: 1,
      desc: 'Build 1 extra Urgency. Open a viewing at your feet for 6s. Later hits with Rare Unit earn 1 more Urgency while you stay within 1 tile.',
    },
    X: {
      id: 'many_interested_parties', name: 'Many Interested Parties', icon: '👥', dmgMul: 1.52, professionSpend: 0.1, professionFull: 2,
      desc: 'Spend Urgency for +10% damage each. At 5, hit foes within 2 tiles of the target. On site, also stun your buyer for 1.2s.',
    },
    C: {
      id: 'viewing_by_appointment', name: 'Viewing by Appointment', icon: '📅', kind: 'guard', cd: 10, guardTicks: 4,
      strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Arrive ten minutes late and relocate the viewing to your feet for 6s. Halve incoming damage for 2.4s and strike for 1 extra Urgency.',
    },
    B: {
      id: 'close_the_deal', name: 'Close the Deal', icon: '🤝', dmgMul: 3, guaranteed: true, professionSpend: 0.07,
      desc: 'Spend Urgency for +7% damage each. Closing on site ends the viewing and deals another 30% damage to a buyer below 35% life.',
    },
    technique: {
      name: 'Exclusive Listing', kind: 'attack', dmgMul: 1.27, guaranteed: true, sunder: 0.07,
      desc: 'Break armour by 7% for 6s. On site, extend the viewing by 3s and double the armour break.',
    },
  },
  middle_manager: {
    summary: 'Book a meeting with Synergy. Clear three action items before time runs out for a faster next meeting, or leave early for a health break.',
    Z: {
      id: 'low_hanging_fruit', name: 'Low-Hanging Fruit', icon: '🍒', dmgMul: 1.45, professionGain: 1, execute: 0.5,
      desc: 'Gain 1 extra Agenda and deal 50% more damage below 35% enemy life. Clear one action item during a meeting.',
    },
    X: {
      id: 'synergy', name: 'Synergy', icon: '🔄', dmgMul: 1.58, professionSpend: 0.08,
      desc: 'Spend Agenda for +8% damage each. At 3+, start a 4.2s meeting. Clear three action items to trim 2.4s off the cooldown.',
    },
    C: {
      id: 'out_of_office', name: 'Out of Office', icon: '🏖️', kind: 'buff', cd: 11, ticks: 7, buff: { reduce: 0.3 },
      overhead: 'Out of office', strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Take 30% less damage for 4.2s. End a meeting early to restore 4% of maximum life per remaining item. Gain 1 extra Agenda on hit.',
    },
    B: {
      id: 'reply_all', name: 'Reply All', icon: '📧', dmgMul: 3.18, guaranteed: true,
      desc: 'Deal 12% more damage per remaining action item. Clear them all at once and collect the cooldown reduction.',
    },
    technique: {
      name: 'Forward the Agenda', kind: 'buff', ticks: 5, buff: { haste: 28 }, strike: { dmgMul: 1.26, aoe: 1 },
      desc: 'Cast 28% faster for 3s. Hit foes within 1 tile of the target and clear two action items during a meeting.',
    },
  },
  startup_founder: {
    summary: 'Spend a full Runway on Hockey-Stick Growth, then raise a Series A while the books are empty. Pivot can rescue an underfunded launch.',
    Z: {
      id: 'disrupt', name: 'Disrupt', icon: '💥', dmgMul: 1.45, professionGain: 1,
      desc: 'Gain 1 extra Runway. At 5 Runway, slow the target for 1.8s. While investors watch, hit foes within 1 tile as well.',
    },
    X: {
      id: 'hockey_stick_growth', name: 'Hockey-Stick Growth', icon: '📈', dmgMul: 1.62, hockey: true, professionSpend: 0.02,
      desc: 'Spend 1 to 5 Runway for +2%, 8%, 18%, 32% or 50% damage. Spend all 5 to attract investors for 3.6s.',
    },
    C: {
      id: 'pivot', name: 'Pivot', icon: '🔄', kind: 'buff', cd: 11, ticks: 6, buff: { dodge: 0.35 },
      overhead: 'Totally planned', strike: { dmgMul: 1.25 },
      desc: 'Gain 35 percentage points of dodge chance for 3.6s. Hit with 0 or 1 Runway to gain 3 extra. You always meant to do this.',
    },
    B: {
      id: 'series_a', name: 'Series A', icon: '🦄', dmgMul: 3.15, guaranteed: true,
      desc: 'Refill Runway on hit. Investors add 20% damage, plus another 20% if you have 0 or 1 Runway. Raising a round ends their offer.',
    },
    technique: {
      name: 'Launch Window', kind: 'buff', ticks: 5, buff: { pierce: 9 }, strike: { dmgMul: 1.26, guaranteed: true, crit: true },
      desc: 'Gain 9 armour pierce for 3s and score a critical hit. At 4 or more Runway, fire two shots at 65% power each.',
    },
  },
  personal_trainer: {
    summary: 'Finish sets of five Reps with Feel the Burn. Use the rest between sets to recover with a Protein Shake or power up your next lift.',
    Z: {
      id: 'one_more_rep', name: 'One More Rep', icon: '🏋️', dmgMul: 1.46, professionGain: 1,
      desc: 'Gain 1 extra Rep. Use your rest for a critical hit and 1 more Rep. It’s never actually just one more.',
    },
    X: {
      id: 'feel_the_burn', name: 'Feel the Burn', icon: '🔥', dmgMul: 1.52, burn: 0.06, professionSpend: 0.08,
      desc: 'Spend Reps for +8% damage each. Add four 6% shares of the hit in one burst. A full set of 5 earns a 4.8s rest.',
    },
    C: {
      id: 'protein_shake', name: 'Protein Shake', icon: '🥤', kind: 'buff', cd: 11, ticks: 6,
      healFrac: 0.04, buff: { mend: 0.03 }, overhead: 'Gains!', strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Restore 4% of maximum life, plus 3% every 0.6s for 3s. Spend your rest to heal another 8% immediately. Strike for 1 extra Rep.',
    },
    B: {
      id: 'never_skip_leg_day', name: 'Never Skip Leg Day', icon: '🦵', dmgMul: 3.38, guaranteed: true, stun: 2,
      desc: 'Stun the target for 2.4s and keep your Reps. Spend your rest for two kicks at 65% power each.',
    },
    technique: {
      name: 'Brace the Bar', kind: 'guard', cd: 13, guardTicks: 4, counter: 0.18, strike: { dmgMul: 1.27 },
      desc: 'Halve incoming blows for 2.4s and return 18% of their original damage. Earn 2 Reps on your first block.',
    },
  },
  kopitiam_barista: {
    summary: 'Serve tables of three and five in turn. Whole Table Order rewards a complete round. Half-Boiled Break covers one missing cup.',
    Z: {
      dmgMul: 1.45, guaranteed: true, professionGain: 1,
      desc: 'Pull kopi for 1 extra Tally on hit. Each point is a cup towards the next order.',
    },
    X: {
      dmgMul: 1.56, professionSpend: 0.05, aoe: 1, lifesteal: 0.15,
      desc: 'Spend Tally for +5% damage per cup and heal for 15% of the main hit. A complete order doubles the radius to 2 tiles, adds 20% damage and moves to the next table.',
    },
    C: {
      kind: 'heal', cd: 19, healFrac: 0.12, strike: { dmgMul: 1.27 },
      desc: 'Restore 12% of maximum life. A pair of half-boiled eggs covers 1 missing cup on your next Whole Table Order.',
    },
    B: {
      dmgMul: 3.3, guaranteed: true,
      desc: 'Keep your cups. Gain 30% cast speed for 3s per complete table served, up to two tables. Morning Rush resets that count.',
    },
    technique: {
      name: 'Steady Pour', kind: 'buff', ticks: 7, buff: { reduce: 0.3 }, strike: { dmgMul: 1.28, professionGain: 1 },
      desc: 'Take 30% less damage for 4.2s. Gain 1 extra Tally, or 2 extra for a table of five.',
    },
  },
  mrt_controller: {
    summary: 'Signal red when a foe crowds the platform or green when there’s space. Stand Clear stops a close foe or dispatches an express double shot.',
    Z: {
      dmgMul: 1.45, guaranteed: true, professionGain: 1,
      desc: 'Gain 1 extra Dispatch. Signal red within 2 tiles and green further away. Flipping the colour with this shot adds 1 more Dispatch.',
    },
    X: {
      dmgMul: 1.56, professionSpend: 0.09, aoe: 1, professionRadius: 2,
      desc: 'Spend Dispatch for +9% damage each. At 3+, the radius grows from 1 to 2 tiles. Spend red to stun for 2.4s or green for two shots at 60% each.',
    },
    C: {
      kind: 'buff', ticks: 7, buff: { haste: 30 }, strike: { dmgMul: 1.25, slowTicks: 3 },
      desc: 'Signal green at any distance. Gain 30% attack speed for 4.2s and slow the target for 1.8s.',
    },
    B: {
      hits: 4, dmgMul: 0.92, guaranteed: true,
      desc: 'Send four trains and keep Dispatch. Clear red to guard for 3s or green for a fifth train.',
    },
    technique: {
      name: 'Platform Screen', kind: 'guard', guardTicks: 4, counter: 0.25,
      desc: 'Signal red at any distance. Halve incoming hits for 2.4s and counter for 25% of the original damage.',
    },
  },
};
