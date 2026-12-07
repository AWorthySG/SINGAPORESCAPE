// Chat-log asides for the job send-ups (the owner asked for them to poke
// gentle fun at the clichés of the job). They are flavour only: nothing here
// changes a number. Lines aim at the job, never at real people, brands or
// platforms, and stay kind about money.

const OPENERS = {
  social_influencer: [
    'Hi guys, welcome back to the channel!',
    'Don’t forget to smash that like button!',
    'This fight is brought to you by… nobody yet. Sponsors, my inbox is open.',
    'Hold on, let me get my good side.',
    'Story time: so this monster just walked up to me…',
  ],
  financial_advisor: [
    'Do you have five minutes? It won’t take long.',
    'Let me show you a quick chart.',
    'Have you thought about your retirement plans?',
    'This is not financial advice. (Hit it with the calculator.)',
    'I’ll just leave my card here. It’s laminated.',
  ],
  startup_founder: [
    'So it’s like a marketplace, but for monsters.',
    'We’re pre-revenue, but the vision is huge.',
    'Quick question: would you pay for this?',
    'Our runway? About 18 months. It’s always about 18 months.',
    'We’re hiring! The pay is mostly equity.',
  ],
  personal_trainer: [
    'Okay, let’s warm up. Give me twenty.',
    'Engage that core!',
    'Three more! Okay, five more.',
    'You’re not tired, you’re just getting started.',
    'Hydrate! Then hit it again.',
  ],
};
// One aside per new foe at most, and none for a while after it.
const OPENER_GAP_TICKS = 40;
const MILESTONE_EVERY = 10;

/** Say a line as the hero squares up to a new foe (now and then). */
export function professionOpener(game, target) {
  const lines = OPENERS[game.jobClass];
  if (!lines || !target || game._quipTarget === target || game.tickCount < (game._quipAt || 0)) return;
  game._quipTarget = target;
  game._quipAt = game.tickCount + OPENER_GAP_TICKS;
  game._quipN = ((game._quipN ?? -1) + 1) % lines.length;
  game.msg?.(`You: “${lines[game._quipN]}”`, 'combat');
}

/** The Influencer's follower count: a made-up number that only goes up. */
export const followersFor = (kills) => 12 * kills + 7;

/** The Trainer's session count: a session every ten kills. Like the Founder's users it comes
 *  from the kill count, so nothing new is saved. */
export const sessionsFor = (kills) => Math.floor(kills / MILESTONE_EVERY);

/** After a kill: a follower bump for the Influencer, a portfolio note for the Advisor,
 *  a user (monthly active) for the Founder and a pep talk from the Trainer. */
export function professionKillQuip(game, npc) {
  const kills = game.totalKills || 0;
  const big = npc?.def?.boss || npc?.champion;
  if (game.jobClass === 'social_influencer') {
    game.addHitsplat?.(game.player, 0, { text: big ? '+1,000 followers!' : '+12 followers' });
    if (big || kills % MILESTONE_EVERY === 0) {
      const total = followersFor(kills) + (big ? 1000 : 0);
      game.msg?.(`${total.toLocaleString('en-GB')} followers and counting! Thank you all so much.`, 'combat');
    }
  } else if (game.jobClass === 'financial_advisor') {
    game.addHitsplat?.(game.player, 0, { text: big ? 'Bull market!' : '+0.5% ROI' });
    if (big) game.msg?.('Management fee: 1 coin (waived, as a gesture of goodwill).', 'combat');
    else if (kills % MILESTONE_EVERY === 0) game.msg?.('Portfolio update: up this quarter. Probably. Past performance does not guarantee future results.', 'combat');
  } else if (game.jobClass === 'startup_founder') {
    game.addHitsplat?.(game.player, 0, { text: big ? 'Unicorn!' : '+1 user (monthly active)' });
    if (big) game.msg?.('Valuation: one billion (pre-revenue).', 'combat');
    else if (kills % MILESTONE_EVERY === 0) game.msg?.(`${kills.toLocaleString('en-GB')} monthly active users! Runway: still about 18 months.`, 'combat');
  } else if (game.jobClass === 'personal_trainer') {
    game.addHitsplat?.(game.player, 0, { text: big ? 'New PB!' : 'Great form! Same time tomorrow?' });
    if (big) game.msg?.('New personal best! Great form! Same time tomorrow?', 'combat');
    else if (kills % MILESTONE_EVERY === 0) game.msg?.(`Session ${sessionsFor(kills).toLocaleString('en-GB')} complete! Great form! Same time tomorrow?`, 'combat');
  }
}
