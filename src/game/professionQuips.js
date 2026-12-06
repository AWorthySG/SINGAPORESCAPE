// Chat-log asides for the two job send-ups (the owner asked for them to poke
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

/** After a kill: a follower bump for the Influencer, a portfolio note for the Advisor. */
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
  }
}
