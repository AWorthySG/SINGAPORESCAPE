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

// The kill line floats under the hero's feet (renderer.js `below`): over the
// head it rose straight into the XP counter that docks under the minimap on
// phones, which hid most of the joke.
function killLine(game, text) { game.addHitsplat?.(game.player, 0, { text, below: true }); }

/** The Trainer's session count: a session every ten kills. Like the Founder's users it comes
 *  from the kill count, so nothing new is saved. */
export const sessionsFor = (kills) => Math.floor(kills / MILESTONE_EVERY);

/** After a kill: a follower bump for the Influencer, a portfolio note for the Advisor,
 *  a sale for the Agent, a closed action item for the Manager, a user (monthly
 *  active) for the Founder and a pep talk from the Trainer. */
export function professionKillQuip(game, npc) {
  const kills = game.totalKills || 0;
  const big = npc?.def?.boss || npc?.champion;
  if (game.jobClass === 'social_influencer') {
    killLine(game, big ? '+1,000 followers!' : '+12 followers');
    if (big || kills % MILESTONE_EVERY === 0) {
      const total = followersFor(kills) + (big ? 1000 : 0);
      game.msg?.(`${total.toLocaleString('en-GB')} followers and counting! Thank you all so much.`, 'combat');
    }
  } else if (game.jobClass === 'financial_advisor') {
    killLine(game, big ? 'Bull market!' : '+0.5% ROI');
    if (big) game.msg?.('Management fee: 1 coin (waived, as a gesture of goodwill).', 'combat');
    else if (kills % MILESTONE_EVERY === 0) game.msg?.('Portfolio update: up this quarter. Probably. Past performance does not guarantee future results.', 'combat');
  } else if (game.jobClass === 'property_agent') {
    killLine(game, big ? 'SOLD above asking!' : 'SOLD! (commission applies)');
    if (big) game.msg?.('SOLD above asking! (Commission applies. Also to that.)', 'combat');
    else if (kills % MILESTONE_EVERY === 0) game.msg?.(`${kills.toLocaleString('en-GB')} units sold. Top producer of the month (self-nominated).`, 'combat');
  } else if (game.jobClass === 'middle_manager') {
    killLine(game, big ? 'Great teamwork, everyone (credit: me)' : 'Action item closed ✔');
    if (big) game.msg?.('Great teamwork, everyone (credit: me).', 'combat');
    else if (kills % MILESTONE_EVERY === 0) game.msg?.(`${kills.toLocaleString('en-GB')} action items closed. Let’s keep the momentum going into next quarter.`, 'combat');
  } else if (game.jobClass === 'startup_founder') {
    killLine(game, big ? 'Unicorn!' : '+1 user (monthly active)');
    if (big) game.msg?.('Valuation: one billion (pre-revenue).', 'combat');
    else if (kills % MILESTONE_EVERY === 0) game.msg?.(`${kills.toLocaleString('en-GB')} monthly active users! Runway: still about 18 months.`, 'combat');
  } else if (game.jobClass === 'personal_trainer') {
    killLine(game, big ? 'New PB!' : 'Great form! Same time tomorrow?');
    if (big) game.msg?.('New personal best! Great form! Same time tomorrow?', 'combat');
    else if (kills % MILESTONE_EVERY === 0) game.msg?.(`Session ${sessionsFor(kills).toLocaleString('en-GB')} complete! Great form! Same time tomorrow?`, 'combat');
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
