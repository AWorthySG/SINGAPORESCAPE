// Chat-log asides for the job send-ups (the owner asked for them to poke
// gentle fun at the clichés of the job). They are flavour only: nothing here
// changes a number. Lines aim at the job, never at real people, brands,
// platforms or agencies, and stay kind about money (and about meetings).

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
  property_agent: [
    'Boss, this one very rare, you better decide fast.',
    'Got another party viewing at three, so…',
    'Very near MRT, I promise. Brisk walk only.',
    'Owner very motivated. Price can talk.',
    'Unblocked view, confirm. For now.',
  ],
  middle_manager: [
    'Quick one, have you got five minutes?',
    'Let’s align on this before we take it forward.',
    'Just looping you in.',
    'Can we put a pin in that?',
    'Per my last email…',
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

/** After a kill: a follower bump for the Influencer, a portfolio note for the
 *  Advisor, a sale for the Agent and a closed action item for the Manager. */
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
  } else if (game.jobClass === 'property_agent') {
    game.addHitsplat?.(game.player, 0, { text: big ? 'SOLD above asking!' : 'SOLD! (commission applies)' });
    if (big) game.msg?.('SOLD above asking! (Commission applies. Also to that.)', 'combat');
    else if (kills % MILESTONE_EVERY === 0) game.msg?.(`${kills.toLocaleString('en-GB')} units sold. Top producer of the month (self-nominated).`, 'combat');
  } else if (game.jobClass === 'middle_manager') {
    game.addHitsplat?.(game.player, 0, { text: big ? 'Great teamwork, everyone (credit: me)' : 'Action item closed ✔' });
    if (big) game.msg?.('Great teamwork, everyone (credit: me).', 'combat');
    else if (kills % MILESTONE_EVERY === 0) game.msg?.(`${kills.toLocaleString('en-GB')} action items closed. Let’s keep the momentum going into next quarter.`, 'combat');
  }
}

// One "who did that?" aside at most this often (Delegation can fire a lot).
const DELEGATION_GAP_TICKS = 60;

/** Delegation (the Middle Manager's passive): the extra hit is "someone else's". */
export function delegatedQuip(game, npc) {
  if (game.jobClass !== 'middle_manager') return;
  game.addHitsplat?.(npc, 0, { text: 'Delegated!' });
  if (game.tickCount < (game._delegatedAt || 0)) return;
  game._delegatedAt = game.tickCount + DELEGATION_GAP_TICKS;
  game.msg?.('Someone else landed that one. You take the credit.', 'combat');
}
