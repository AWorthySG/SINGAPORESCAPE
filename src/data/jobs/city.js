// Five skills per profession. The conditional payoffs and Auto Battle choices
// live together in game/jobs/city.js. Time in the descriptions uses 0.6s ticks.
export const kits = {
  social_influencer: {
    summary: 'Build Hype with Ring Light Flash. Win viewers with Going Viral or Close-Up, then spend them to block damage or boost your three-shot finale.',
    Z: {
      id: 'ring_light_flash', name: 'Ring Light Flash', icon: '💡', dmgMul: 1.45, professionGain: 1, slowTicks: 2,
      desc: 'Slow your target and weaken its attacks for 1.2 seconds. Gain 1 extra Hype, or 2 if you flash a different foe this time.',
    },
    X: {
      id: 'going_viral', name: 'Going Viral', icon: '📈', dmgMul: 1.56, sunder: 0.05, viral: 0.05, professionSpend: 0.08, professionRadius: 2,
      desc: 'Spend all Hype for 8% more damage per point. Break armour so later hits deal 5% more damage for 6 seconds. At 3 or more Hype, both effects reach foes within 2 tiles. Gain 1 viewer per foe in the shot, up to 3.',
    },
    C: {
      id: 'sponsored_content', name: 'Sponsored Content', icon: '📦', kind: 'buff', cd: 11, ticks: 7,
      buff: { reduce: 0.3 }, overhead: '#ad', strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Take 30% less damage for 4.2 seconds. On hit, gain 1 extra Hype and spend all viewers. Each viewer adds 1.2 seconds of extra protection that halves incoming damage.',
    },
    B: {
      id: 'like_comment_subscribe', name: 'Like, Comment, Subscribe', icon: '🔔', hits: 3, dmgMul: 1.13, guaranteed: true,
      desc: 'Fire three shots and spend all viewers. Each viewer boosts the shots by 10% and gives you 1 Hype.',
    },
    technique: {
      name: 'Close-Up', kind: 'buff', ticks: 5, buff: { crit: 0.18 }, strike: { dmgMul: 1.3 },
      desc: 'Raise your critical hit chance by 18 percentage points for 3 seconds. Gain 1 viewer on hit, or 2 if no other foe is within 2 tiles of your target. You can have up to 3 viewers.',
    },
  },
  financial_advisor: {
    summary: 'Keep hitting one foe to build Interest. Use Compound Interest to turn it into savings, then spend them on damage with Past Performance or healing with Emergency Fund.',
    Z: {
      id: 'dollar_cost_averaging', name: 'Dollar-Cost Averaging', icon: '🧮', dmgMul: 1.45, guaranteed: true, professionGain: 1,
      desc: 'Deal at least half your maximum damage and gain 1 extra Interest. Ignore 2 armour per point of savings. Switching targets resets Interest but keeps your savings.',
    },
    X: {
      id: 'compound_interest', name: 'Compound Interest', icon: '📈', dmgMul: 1.53, compound: true, professionSpend: 0.1,
      desc: 'Spend all Interest for 10% more damage per point. Staying on one target adds 0.5% every 0.6 seconds, up to 15%. On hit, bank each point spent as savings, up to 5.',
    },
    C: {
      id: 'diversify', name: 'Diversify', icon: '🥧', kind: 'guard', cd: 10, guardTicks: 4, strike: { dmgMul: 1.26, aoe: 1 },
      desc: 'Halve incoming damage for 2.4 seconds and hit foes within 1 tile of your target. Your first block adds 2 savings, up to 5.',
    },
    B: {
      id: 'past_performance', name: 'Past Performance', icon: '📊', dmgMul: 3.08, guaranteed: true,
      desc: 'Spend all savings for 9% more damage per point. Keep your Interest.',
    },
    technique: {
      name: 'Emergency Fund', kind: 'heal', cd: 15, healFrac: 0.12, strike: { dmgMul: 1.27, professionGain: 1 },
      desc: 'Restore 12% of your maximum life. If you still need healing, spend up to 3 savings to restore 3% more per point. Gain 1 extra Interest on hit.',
    },
  },
  property_agent: {
    summary: 'Open a viewing with Rare Unit. Stay within 1 tile of the site to build Urgency faster, stun foes with Many Interested Parties or finish a wounded foe with Close the Deal.',
    Z: {
      id: 'rare_unit', name: 'Rare Unit, Won’t Last', icon: '🪧', dmgMul: 1.45, professionGain: 1,
      desc: 'Gain 1 extra Urgency. If no viewing is open, start one where you stand for 6 seconds. Hit again within 1 tile of the site to gain 2 extra Urgency instead.',
    },
    X: {
      id: 'many_interested_parties', name: 'Many Interested Parties', icon: '👥', dmgMul: 1.52, professionSpend: 0.1, professionFull: 2,
      desc: 'Spend all Urgency for 10% more damage per point. At 5, also hit foes within 2 tiles of your target. Stand within 1 tile of your viewing to stun the main target for 1.2 seconds.',
    },
    C: {
      id: 'viewing_by_appointment', name: 'Viewing by Appointment', icon: '📅', kind: 'guard', cd: 10, guardTicks: 4,
      strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Start a new 6-second viewing where you stand, replacing any previous site. Halve incoming damage for 2.4 seconds and gain 1 extra Urgency on hit. The buyer is ten minutes late.',
    },
    B: {
      id: 'close_the_deal', name: 'Close the Deal', icon: '🤝', dmgMul: 3, guaranteed: true, professionSpend: 0.07,
      desc: 'Spend all Urgency for 7% more damage per point. Strike within 1 tile of your viewing to end it and deal another 30% damage if your target is below 35% life.',
    },
    technique: {
      name: 'Exclusive Listing', kind: 'attack', dmgMul: 1.27, guaranteed: true, sunder: 0.07,
      desc: 'Break armour so later hits deal 7% more damage for 6 seconds. Stand within 1 tile of your viewing to raise the bonus to 14% and extend the viewing by 3 seconds.',
    },
  },
  middle_manager: {
    summary: 'Spend at least 3 Agenda on Synergy to start a meeting. Finish all three tasks to use Synergy sooner, or use Out of Office to turn unfinished tasks into healing.',
    Z: {
      id: 'low_hanging_fruit', name: 'Low-Hanging Fruit', icon: '🍒', dmgMul: 1.45, professionGain: 1, execute: 0.5,
      desc: 'Gain 1 extra Agenda and deal 50% more damage to a target below 35% life. During a meeting, complete one task.',
    },
    X: {
      id: 'synergy', name: 'Synergy', icon: '🔄', dmgMul: 1.58, professionSpend: 0.08,
      desc: 'Spend all Agenda for 8% more damage per point. Spend at least 3 to start a 4.2-second meeting. Complete all three tasks in time to cut Synergy’s cooldown by 2.4 seconds.',
    },
    C: {
      id: 'out_of_office', name: 'Out of Office', icon: '🏖️', kind: 'buff', cd: 11, ticks: 7, buff: { reduce: 0.3 },
      overhead: 'Out of office', strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Take 30% less damage for 4.2 seconds and gain 1 extra Agenda on hit. End an active meeting early to restore 4% of your maximum life per unfinished task.',
    },
    B: {
      id: 'reply_all', name: 'Reply All', icon: '📧', dmgMul: 3.18, guaranteed: true,
      desc: 'Deal 12% more damage per unfinished task. Complete all remaining tasks to cut Synergy’s cooldown by 2.4 seconds.',
    },
    technique: {
      name: 'Forward the Agenda', kind: 'buff', ticks: 5, buff: { haste: 28 }, strike: { dmgMul: 1.26, aoe: 1 },
      desc: 'Cast 28% faster for 3 seconds and hit foes within 1 tile of your target. During a meeting, complete two tasks.',
    },
  },
  startup_founder: {
    summary: 'Build 5 Runway and spend it all on Hockey-Stick Growth. Use Series A while investors are watching and your Runway is low for up to 40% more damage.',
    Z: {
      id: 'disrupt', name: 'Disrupt', icon: '💥', dmgMul: 1.45, professionGain: 1,
      desc: 'Gain 1 extra Runway. If you already have 5, slow the target and weaken its attacks for 1.8 seconds. While investors watch, also hit foes within 1 tile of the target.',
    },
    X: {
      id: 'hockey_stick_growth', name: 'Hockey-Stick Growth', icon: '📈', dmgMul: 1.62, hockey: true, professionSpend: 0.02,
      desc: 'Spend all Runway for extra damage. The bonus grows from 2% at 1 point to 8% at 2, 18% at 3, 32% at 4 and 50% at 5. Spend 5 to attract investors for 3.6 seconds.',
    },
    C: {
      id: 'pivot', name: 'Pivot', icon: '🔄', kind: 'buff', cd: 11, ticks: 6, buff: { dodge: 0.35 },
      overhead: 'Totally planned', strike: { dmgMul: 1.25 },
      desc: 'Raise your dodge chance by 35 percentage points for 3.6 seconds. Hit with 0 or 1 Runway to gain 3 extra Runway. You always meant to do this.',
    },
    B: {
      id: 'series_a', name: 'Series A', icon: '🦄', dmgMul: 3.15, guaranteed: true, crit: true,
      desc: 'Land a critical hit and refill Runway. Use the investors’ offer for 20% more damage, or 40% if you have 0 or 1 Runway. This ends the offer.',
    },
    technique: {
      name: 'Launch Window', kind: 'buff', ticks: 5, buff: { pierce: 9 }, strike: { dmgMul: 1.26, guaranteed: true, crit: true },
      desc: 'Land a critical hit and ignore 9 armour for 3 seconds. At 4 or more Runway, fire twice at 65% power per shot.',
    },
  },
  personal_trainer: {
    summary: 'Spend 5 Reps on Feel the Burn to earn a rest. Spend it within 4.8 seconds for a critical lift, extra healing from Protein Shake or a double kick.',
    Z: {
      id: 'one_more_rep', name: 'One More Rep', icon: '🏋️', dmgMul: 1.46, professionGain: 1,
      desc: 'Gain 1 extra Rep. Spend a rest to land a critical hit and gain 2 extra Reps instead. It’s never actually just one more.',
    },
    X: {
      id: 'feel_the_burn', name: 'Feel the Burn', icon: '🔥', dmgMul: 1.52, burn: 0.06, professionSpend: 0.08,
      desc: 'Spend all Reps for 8% more damage per Rep. The burn adds about 24% of the hit in one burst (four lots of 6%, rounded separately). Spending 5 Reps earns a 4.8-second rest.',
    },
    C: {
      id: 'protein_shake', name: 'Protein Shake', icon: '🥤', kind: 'buff', cd: 11, ticks: 6,
      healFrac: 0.04, buff: { mend: 0.03 }, overhead: 'Gains!', strike: { dmgMul: 1.26, professionGain: 1 },
      desc: 'Restore 4% of your maximum life now, then 3% every 0.6 seconds for 3 seconds. Spend a rest to restore another 8% now. Gain 1 extra Rep on hit.',
    },
    B: {
      id: 'never_skip_leg_day', name: 'Never Skip Leg Day', icon: '🦵', dmgMul: 3.38, guaranteed: true, stun: 2,
      desc: 'Kick the target and stun it for 2.4 seconds. Spend a rest for two critical kicks at 65% power each. Keep your Reps.',
    },
    technique: {
      name: 'Brace the Bar', kind: 'guard', cd: 13, guardTicks: 4, counter: 0.18, strike: { dmgMul: 1.27 },
      desc: 'Halve incoming damage for 2.4 seconds and reflect 18% of each hit’s original damage. Gain 2 Reps on your first block.',
    },
  },
  kopitiam_barista: {
    summary: 'Build Tally with Kopi Pull. Serve 3 cups, then 5, with Whole Table Order to hit more foes. Each full table makes Morning Rush last longer.',
    Z: {
      dmgMul: 1.45, guaranteed: true, professionGain: 1,
      desc: 'Pull a cup of kopi to gain 1 extra Tally. Each point counts as one cup towards the current table’s order.',
    },
    X: {
      dmgMul: 1.56, professionSpend: 0.05, aoe: 1, lifesteal: 0.15,
      desc: 'Spend all Tally for 5% more damage per cup. Hit foes within 1 tile and heal for 15% of the main hit. Fill the order to hit 20% harder, reach 2 tiles and move to the next table.',
    },
    C: {
      kind: 'heal', cd: 19, healFrac: 0.12, strike: { dmgMul: 1.27 },
      desc: 'Restore 12% of your maximum life. The eggs count as 1 cup towards your next Whole Table Order.',
    },
    B: {
      dmgMul: 3.3, guaranteed: true,
      desc: 'Attack without spending Tally. Cast 30% faster for 3 seconds per completed table, up to 6 seconds. Reset the completed table count.',
    },
    technique: {
      name: 'Steady Pour', kind: 'buff', ticks: 7, buff: { reduce: 0.3 }, strike: { dmgMul: 1.28, professionGain: 1 },
      desc: 'Take 30% less damage for 4.2 seconds. Gain 1 extra Tally on hit, or 2 extra when serving a table of five.',
    },
  },
  mrt_controller: {
    summary: 'Set a signal with Platform Signal. Use red to stun with Stand Clear or guard with Last Train. Use green to add a shot to either attack.',
    Z: {
      dmgMul: 1.45, guaranteed: true, professionGain: 1,
      desc: 'Gain 1 extra Dispatch. Set a red signal if the foe is within 2 tiles, or green if farther away. Changing the signal’s colour grants 1 more Dispatch.',
    },
    X: {
      dmgMul: 1.56, professionSpend: 0.09, aoe: 1, professionRadius: 2,
      desc: 'Spend all Dispatch for 9% more damage per point. Hit foes within 1 tile of the target, or 2 tiles at 3 or more Dispatch. A red signal stuns for 2.4 seconds. Green fires twice at 60% power per shot. This clears the signal.',
    },
    C: {
      kind: 'buff', ticks: 7, buff: { haste: 30 }, strike: { dmgMul: 1.25, slowTicks: 3 },
      desc: 'Set a green signal at any range. Attack 30% faster for 4.2 seconds. Slow the target and weaken its attacks for 1.8 seconds.',
    },
    B: {
      hits: 4, dmgMul: 0.92, guaranteed: true,
      desc: 'Send four trains without spending Dispatch. Spend a red signal to halve incoming damage for 3 seconds or a green signal to send a fifth train.',
    },
    technique: {
      name: 'Platform Screen', kind: 'guard', guardTicks: 4, counter: 0.25,
      desc: 'Set a red signal at any range. Halve incoming damage for 2.4 seconds and reflect 25% of each hit’s original damage.',
    },
  },
};
