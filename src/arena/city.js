// Friendly duels for the city and neighbourhood jobs. A mark is public:
// the other player can see your signal, read your ticket or count the cups.
const move = (text, play) => ({ text, play });
const distances = ['', 'Close', 'Mid', 'Far'];
const at = (what, range) => distances[range] + ' ' + what;

// Audience, savings, tasks and parts are single-digit public counters.
const count = me => Number(me.mark?.[0]) || 0;
const audience = (me, n) => {
  const size = Math.min(3, count(me) + n);
  return size === 1 ? '1 viewer' : size + ' viewers';
};
const bank = n => n > 0 ? Math.min(5, n) + ' saved' : null;
function file(me, amount) {
  const left = count(me) - amount;
  if (left > 0) return { mark: left === 1 ? '1 task' : left + ' tasks' };
  if (count(me)) return { mark: null, refresh: 'B', label: 'Meeting over!' };
  return {};
}
const signal = range => range === 1 ? 'Red signal' : 'Green signal';
const salvage = me => count(me) ? '2 parts' : '1 part';

// The first two distinct toasts stay visible until a third or a finale.
function toast(key, text, serve) {
  return move(text, ({ me }) => {
    const previous = me.mark ? me.mark.split(' + ') : [];
    const order = previous.includes(key) ? previous : [...previous, key];
    const complete = order.length === 3;
    return {
      ...serve(me, complete),
      mark: complete ? null : order.join(' + '),
      ...(complete && { label: 'Yam seng!' }),
    };
  });
}

// A prepared drink can coexist with the one Lunch Queue will repeat.
const ice = me => me.mark?.split(' · ')[0] || '';
const repeat = me => me.mark?.split(' · ')[1] || '';
const order = (next, last) => last ? (next || 'Plain') + ' · ' + last : next || null;
const recipe = kind => kind === 'Less' ? { heal: 6 } : kind === 'Extra' ? { block: 6 } : {};
const onBeat = ({ round, me }) => round % 2 === 0 || me.last === 'T';

export const profiles = {
  social_influencer: {
    role: 'Livestream duellist', resource: 'Hype',
    plan: 'Catch a rival using Z on camera. Trade viewers for sponsor cover or a big finale.',
    counter: 'Vary your attacks and save Guard for the three-viewer stream.',
    line: 'Eh, we’re live already!',
    Z: move('Hit 13 and gain 2 Hype. Catch a rival using Z for 1 viewer, up to 3.', ({ me, reply }) => ({
      hit: 13, gain: 2, ...(reply === 'Z' && { mark: audience(me, 1) }),
    })),
    X: move('Hit 16 plus 2 per Hype spent. At 3+ Hype, gain 2 viewers and expose for 3.', ({ me }) => ({
      hit: 16 + 2 * me.charge, spend: me.charge,
      ...(me.charge >= 3 && { mark: audience(me, 2), expose: 3 }),
    })),
    C: move('Hit 6 and block 11. Cash in all viewers for 4 more block each.', ({ me }) => ({
      hit: 6, block: 11 + 4 * count(me), mark: null,
    })),
    T: move('Hit 18 and gain 1 viewer. At close range, gain 2 and pierce 6 block.', ({ me, range }) => ({
      hit: 18, mark: audience(me, range === 1 ? 2 : 1), pierce: range === 1 ? 6 : 0,
    })),
    B: move('End the stream. Hit 24 plus 3 per viewer. Each viewer returns 1 Hype.', ({ me }) => ({
      hit: 24 + 3 * count(me), gain: count(me), mark: null,
    })),
  },

  financial_advisor: {
    role: 'Investment strategist', resource: 'Interest',
    plan: 'Bank Interest for piercing pitches. Save up for a payout or make a medical withdrawal.',
    counter: 'Pressure the advisor into spending savings on healing. Avoid X and B into Diversify.',
    line: 'Got five minutes? I have a chart.',
    Z: move('Hit 14, gain 2 Interest and pierce 2 block per point saved.', ({ me }) => ({
      hit: 14, gain: 2, pierce: 2 * count(me),
    })),
    X: move('Hit 16 plus 2 per Interest. Move it all into savings, up to 5 saved.', ({ me }) => ({
      hit: 16 + 2 * me.charge, spend: me.charge, mark: bank(count(me) + me.charge),
    })),
    C: move('Block 14 and hit 5. Predict X or B to bank 2 savings.', ({ me, reply }) => ({
      block: 14, hit: 5, ...(reply === 'X' || reply === 'B' ? { mark: bank(count(me) + 2) } : {}),
    })),
    T: move('Hit 11 and heal 5. Withdraw up to 3 savings for 2 more healing each.', ({ me }) => ({
      hit: 11, heal: 5 + 2 * Math.min(3, count(me)), mark: bank(count(me) - 3),
    })),
    B: move('Hit 23 plus 2 per point saved. Empty savings and keep your Interest.', ({ me }) => ({
      hit: 23 + 2 * count(me), mark: null,
    })),
  },

  property_agent: {
    role: 'Viewing site defender', resource: 'Urgency',
    plan: 'Plant your sign at the current range. Stay on site to pin the buyer and close the deal.',
    counter: 'Change the range to leave the viewing site. Watch for an appointment at the new distance.',
    line: 'Two minutes from MRT. If you sprint.',
    Z: move('Hit 14. Open your first viewing here. Gain 1 Urgency, or 3 at the marked range.', ({ me, range }) => ({
      hit: 14, gain: me.mark === at('viewing', range) ? 3 : 1, mark: me.mark || at('viewing', range),
    })),
    X: move('Hit 16 plus 2 per Urgency spent. On site, root the buyer for next round.', ({ me, range }) => ({
      hit: 16 + 2 * me.charge, spend: me.charge, root: me.mark === at('viewing', range),
    })),
    C: move('Relocate the viewing to this range. Hit 5, block 14 and gain 1 Urgency.', ({ range }) => ({
      hit: 5, block: 14, gain: 1, mark: at('viewing', range),
    })),
    T: move('Hit 15 and expose for 4. On site, expose for 8 instead.', ({ me, range }) => ({
      hit: 15, expose: me.mark === at('viewing', range) ? 8 : 4,
    })),
    B: move('End the viewing. Hit 24 plus 1 per Urgency spent. Add 6 on site against a rival below 40 HP.', ({ me, foe, range }) => ({
      hit: 24 + me.charge + (me.mark === at('viewing', range) && foe.hp < 40 ? 6 : 0),
      spend: me.charge, mark: null,
    })),
  },

  middle_manager: {
    role: 'Meeting coordinator', resource: 'Agenda',
    plan: 'Start three tasks with Synergy. Finish the list for a faster Reply All, or take leave to heal.',
    counter: 'Guard when three tasks appear. Keep pressing to force Out of Office before the list clears.',
    line: 'Quick sync before lunch, can?',
    Z: move('Hit 14, gain 2 Agenda and file 1 task. Clearing the list shortens B’s cooldown by 1.', ({ me }) => ({
      hit: 14, gain: 2, ...file(me, 1),
    })),
    X: move('Hit 16 plus 2 per Agenda spent. Spend 3 or more to replace the list with 3 tasks.', ({ me }) => ({
      hit: 16 + 2 * me.charge, spend: me.charge, ...(me.charge >= 3 && { mark: '3 tasks' }),
    })),
    C: move('Block 14 and hit 4. Cancel the meeting for 3 healing per unfinished task.', ({ me }) => ({
      block: 14, hit: 4, heal: 3 * count(me), mark: null,
    })),
    T: move('Hit 19 and file 2 tasks. Clearing the list shortens B’s cooldown by 1.', ({ me }) => ({
      hit: 19, ...file(me, 2),
    })),
    B: move('Hit 24 plus 3 per task. File 1 task. Finishing the list cuts this cooldown by 1.', ({ me }) => ({
      hit: 24 + 3 * count(me), ...file(me, 1),
    })),
  },

  startup_founder: {
    role: 'Venture gambler', resource: 'Runway',
    plan: 'Invest HP to grow quickly. Spend 5 Runway in one pitch, then raise funding or take cover.',
    counter: 'Press while Disrupt costs life. Guard after a fully funded pitch.',
    line: 'One more round and we’re profitable.',
    Z: move('Hit 15. Take 2 recoil to gain 3 Runway.', { hit: 15, recoil: 2, gain: 3 }),
    X: move('Spend all Runway. Hit 15 plus 1, 2, 4, 8 or 12 for 1–5. Spending 5 earns an offer.', ({ me }) => ({
      hit: 15 + [0, 1, 2, 4, 8, 12][me.charge], spend: me.charge,
      ...(me.charge === 5 && { mark: 'Offer', label: 'Investors in!' }),
    })),
    C: move('Block 14 and hit 4. At 0 or 1 Runway, gain 3.', ({ me }) => ({
      block: 14, hit: 4, gain: me.charge <= 1 ? 3 : 0,
    })),
    T: move('Hit 18 and pierce 5 block. At 4+ Runway, also drain 1 enemy charge.', ({ me }) => ({
      hit: 18, pierce: 5, drain: me.charge >= 4 ? 1 : 0,
    })),
    B: move('Refill Runway and hit 24. Cash an offer for 5 more, or 10 more at 0 or 1 Runway.', ({ me }) => ({
      hit: 24 + (me.mark ? (me.charge <= 1 ? 10 : 5) : 0), gain: 5, mark: null,
    })),
  },

  personal_trainer: {
    role: 'Interval brawler', resource: 'Reps',
    plan: 'Finish a set of five. Rest powers your next lift, a second kick or extra recovery.',
    counter: 'Guard at five Reps to stop the burn. Watch for a follow-up kick during Rest.',
    line: 'Last rep, I promise. Maybe.',
    Z: move('Hit 14 and gain 2 Reps. Spend Rest to hit 19 and gain 3 instead.', ({ me }) => ({
      hit: me.mark ? 19 : 14, gain: me.mark ? 3 : 2, mark: null,
    })),
    X: move('Hit 14 plus 2 per Rep spent and burn for 4. At 5 Reps, earn Rest.', ({ me }) => ({
      hit: 14 + 2 * me.charge, spend: me.charge, burn: 4, ...(me.charge === 5 && { mark: 'Rest' }),
    })),
    C: move('Block 10, heal 7 and gain 1 Rep. Spend Rest for 5 more healing.', ({ me }) => ({
      block: 10, heal: me.mark ? 12 : 7, gain: 1, mark: null,
    })),
    T: move('Brace for a heavy set. Block 12 and hit 7. Gain 2 Reps if the rival uses X or B.', ({ reply }) => ({
      block: 12, hit: 7, gain: reply === 'X' || reply === 'B' ? 2 : 0,
    })),
    B: move('Kick for 25. Spend Rest for a second kick worth 8 more damage.', ({ me }) => ({
      hit: me.mark ? 33 : 25, mark: null,
    })),
  },

  kopitiam_barista: {
    role: 'Kopi specialist', resource: 'Tally',
    plan: 'Serve tables of three and five in turn. Cash both orders for the biggest Morning Rush.',
    counter: 'Count the cups. Attack while the table is short and Guard when the order is ready.',
    line: 'Three kopi, two kosong. Who’s paying?',
    Z: move('Hit 14 and pull 2 cups of kopi.', { hit: 14, gain: 2 }),
    X: move('Spend 3 then 5 cups in turn. Hit 21 then 25 and heal 4. Short order hits 15 and keeps cups.', ({ me }) => {
      const size = me.mark === 'Table of 5' ? 5 : 3;
      if (me.charge < size) return { hit: 15 };
      return { hit: size === 3 ? 21 : 25, heal: 4, spend: size, mark: size === 3 ? 'Table of 5' : 'Both served' };
    }),
    C: move('Take a breakfast break. Heal 10, block 7 and fill 1 cup.', { heal: 10, block: 7, gain: 1 }),
    T: move('Hit 11 and block 8. Fill 1 cup, or 3 for a table of five.', ({ me }) => ({
      hit: 11, block: 8, gain: me.mark === 'Table of 5' ? 3 : 1,
    })),
    B: move('Hit 24 plus 5 for one table served or 9 for both. Restart with a table of three.', ({ me }) => ({
      hit: me.mark === 'Both served' ? 33 : me.mark ? 29 : 24, mark: null,
    })),
  },

  mrt_controller: {
    role: 'Platform controller', resource: 'Dispatch',
    plan: 'Signal red up close or green at a distance. Red stops movement, green adds damage.',
    counter: 'Close the gap before Platform Signal. Guard the next green express.',
    line: 'Doors closing. Stand clear, please!',
    Z: move('Hit 13. Signal red at close range, green otherwise. Gain 1 Dispatch, or 3 on a switch.', ({ me, range }) => ({
      hit: 13, gain: me.mark && me.mark !== signal(range) ? 3 : 1, mark: signal(range),
    })),
    X: move('Hit 17 plus 1 per Dispatch spent. Clear red to root, or green for 6 more damage.', ({ me }) => ({
      hit: 17 + me.charge + (me.mark === 'Green signal' ? 6 : 0), spend: me.charge,
      root: me.mark === 'Red signal', mark: null,
    })),
    C: move('Call an express at any range. Signal green, block 13 and hit 6.', { mark: 'Green signal', block: 13, hit: 6 }),
    T: move('Close the platform screen. Signal red, push 1 range, hit 10 and block 9.', { mark: 'Red signal', shift: 1, hit: 10, block: 9 }),
    B: move('Hit 25. Clear red for 9 block or green for 8 more damage. Keep Dispatch.', ({ me }) => ({
      hit: me.mark === 'Green signal' ? 33 : 25, block: me.mark === 'Red signal' ? 9 : 0, mark: null,
    })),
  },

  queue_marshal: {
    role: 'Queue enforcer', resource: 'Order',
    plan: 'Set a stanchion line. Push a queue jumper back or wait for a three-sweep finish on the line.',
    counter: 'Keep away from the marked range. A retreat avoids the bonus against a rushing rival.',
    line: 'Queue starts behind the uncle in blue.',
    Z: move('Hit 13 and gain 1 Order. At your line, hit 16 and gain 2 instead.', ({ me, range }) => {
      const aligned = me.mark === at('line', range);
      return { hit: aligned ? 16 : 13, gain: aligned ? 2 : 1 };
    }),
    X: move('Hit 16 plus 2 per Order spent. Push 1 range. An approaching foe is also rooted.', ({ me, theirStep }) => ({
      hit: 16 + 2 * me.charge, spend: me.charge, shift: 1, root: theirStep < 0,
    })),
    C: move('Set the line at this range. Block 14 and hit 5, or hit 10 against an approaching rival.', ({ range, theirStep }) => ({
      block: 14, hit: theirStep < 0 ? 10 : 5, mark: at('line', range),
    })),
    T: move('Set the line at this range. Hit 16 and expose for 5.', ({ range }) => ({
      hit: 16, expose: 5, mark: at('line', range),
    })),
    B: move('Sweep for 24. Add a third sweep worth 9 if you catch the rival on your line.', ({ me, range }) => (
      me.mark === at('line', range) ? { hit: 33, label: 'Queue jumper!' } : { hit: 24 }
    )),
  },

  durian_seller: {
    role: 'Thorn brawler', resource: 'Ripeness',
    plan: 'Split at 3 or 4 Ripeness. At 5, throw the whole crate or prepare a clean split.',
    counter: 'Wait out Shell Guard. Save a block for the split at 3 or 4, or the crate at 5.',
    line: 'I tap once, you hear the difference.',
    Z: move('Tap the husk. Hit 14 and gain 2 Ripeness.', { hit: 14, gain: 2 }),
    X: move('Spend all Ripeness. Hit 16 and burn for 3. At 3–4 or with a prepared split, hit 26 instead.', ({ me }) => {
      const ripe = me.mark === 'Split ready' || me.charge === 3 || me.charge === 4;
      return { hit: ripe ? 26 : 16, burn: 3, spend: me.charge, mark: null, ...(ripe && { label: 'Just ripe!' }) };
    }),
    C: move('Block 13 and hit 6. Catch X or B to prepare a split at any Ripeness.', ({ reply }) => ({
      block: 13, hit: 6, ...(reply === 'X' || reply === 'B' ? { mark: 'Split ready' } : {}),
    })),
    T: move('Hit 14, heal 5 and prepare a split at any Ripeness.', { hit: 14, heal: 5, mark: 'Split ready' }),
    B: move('Hit 24 plus 1 per Ripeness spent. A full crate adds 5 more and roots the rival.', ({ me }) => ({
      hit: 24 + me.charge + (me.charge === 5 ? 5 : 0), spend: me.charge, root: me.charge === 5,
    })),
  },

  wedding_emcee: {
    role: 'Banquet conductor', resource: 'Applause',
    plan: 'Toast with three different skills from Z, X, C and T. The third one earns a special effect.',
    counter: 'Read the toast list. Guard the third toast if X is still missing, or build charge during C.',
    line: 'Table seven, I can’t hear you!',
    Z: toast('Z', 'Hit 14 and gain 2 Applause. As the third toast, hit 18 and pierce 8 block.', (me, third) => ({
      hit: third ? 18 : 14, gain: 2, pierce: third ? 8 : 0,
    })),
    X: toast('X', 'Hit 16 plus 1 per Applause spent. As the third toast, add 7 damage and heal 3.', (me, third) => ({
      hit: 16 + me.charge + (third ? 7 : 0), spend: me.charge, heal: third ? 3 : 0,
    })),
    C: toast('C', 'Block 11 and heal 6, or heal 12 as the third toast.', (me, third) => ({
      block: 11, heal: third ? 12 : 6,
    })),
    T: toast('T', 'Hit 18 and gain 2 Applause. As the third toast, hit 23 instead and expose for 3.', (me, third) => ({
      hit: third ? 23 : 18, gain: 2, expose: third ? 3 : 0,
    })),
    B: move('Finish the toast immediately. Hit 25 plus 4 per different toast on the list.', ({ me }) => ({
      hit: 25 + (me.mark ? 4 * me.mark.split(' + ').length : 0), mark: null, label: 'Yam seng!',
    })),
  },

  carpark_attendant: {
    role: 'Parking inspector', resource: 'Coupons',
    plan: 'Issue a ticket. Collect overtime when the rival holds still, or clamp them first.',
    counter: 'Step on the collection round. Guard after a clamp or when the ticket is overdue.',
    line: 'Hazard lights don’t count as a coupon.',
    Z: move('Punch a ticket for 14 damage and 2 Coupons. Keep any overdue ticket.', ({ me }) => ({
      hit: 14, gain: 2, mark: me.mark || 'Ticket',
    })),
    X: move('Hit 16 plus 1 per Coupon spent. Collect a ticket for 8 more if the rival holds or it’s overdue.', ({ me, theirStep }) => {
      const fine = me.mark === 'Overdue' || (me.mark === 'Ticket' && theirStep === 0);
      return { hit: 16 + me.charge + (fine ? 8 : 0), spend: me.charge, mark: null, ...(fine && { label: 'Overtime!' }) };
    }),
    C: move('Block 12 and hit 6. Mark an existing ticket overdue even if the rival moves.', ({ me }) => ({
      block: 12, hit: 6, ...(me.mark && { mark: 'Overdue' }),
    })),
    T: move('Hit 18, root the rival and issue a ticket. Keep any overdue ticket.', ({ me }) => ({
      hit: 18, root: true, mark: me.mark || 'Ticket',
    })),
    B: move('Hit 25 and issue an overdue ticket. An already overdue ticket adds 6 damage and 6 pierce.', ({ me }) => ({
      hit: me.mark === 'Overdue' ? 31 : 25, pierce: me.mark === 'Overdue' ? 6 : 0, mark: 'Overdue',
    })),
  },

  karung_guni: {
    role: 'Scrap recycler', resource: 'Bundles',
    plan: 'Salvage a broken shield after Guard or hit exposed armour. Repair yourself or throw the whole sack.',
    counter: 'Guard the armour break to deny scrap. When the sack fills, expect a big swing.',
    line: 'Old radio, newspaper, broken shield?',
    Z: move('Swing for 14 and gain 2 Bundles. Exposed armour yields 1 part, up to 2.', ({ me, foe }) => ({
      hit: 14, gain: 2, ...(foe.expose > 0 && { mark: salvage(me) }),
    })),
    X: move('Hit 16 plus 2 per Bundle spent. Expose for 4, setting up Sack Swing.', ({ me }) => ({
      hit: 16 + 2 * me.charge, spend: me.charge, expose: 4,
    })),
    C: move('Hit 5 and block 14. After Guard, salvage a part and gain 2 Bundles.', ({ me }) => ({
      hit: 5, block: 14, ...(me.last === 'G' && { mark: salvage(me), gain: 2 }),
    })),
    T: move('Hit 11, expose for 3 and heal 5. Recycle 1 part to double the healing.', ({ me }) => ({
      hit: 11, expose: 3, heal: count(me) ? 10 : 5, mark: count(me) === 2 ? '1 part' : null,
    })),
    B: move('Hit 24. Empty the sack for an extra swing worth 5 damage per part.', ({ me }) => ({
      hit: 24 + 5 * count(me), mark: null,
    })),
  },

  event_photographer: {
    role: 'Angle hunter', resource: 'Exposure',
    plan: 'Frame at one range and shoot at another. Develop the print, then cash in with Burst Mode.',
    counter: 'Mirror their approach with a retreat to keep the framing distance. Guard a developed burst.',
    line: 'One more, someone blinked.',
    Z: move('Hit 14, gain 2 Exposure and replace any print with a frame at this range.', ({ range }) => ({
      hit: 14, gain: 2, mark: at('frame', range),
    })),
    X: move('Hit 16 plus 1 per Exposure spent. Change range from the frame for +7 damage and a print.', ({ me, range }) => {
      const angle = me.mark?.endsWith('frame') && me.mark !== at('frame', range);
      return { hit: 16 + me.charge + (angle ? 7 : 0), spend: me.charge, ...(angle && { mark: 'Print ready' }) };
    }),
    C: move('Swap batteries. Hit 8, block 10, gain 2 Exposure and push the rival 1 range away.', {
      hit: 8, block: 10, gain: 2, shift: 1,
    }),
    T: move('Hit 14 and block 6. At a new range from the frame, pierce 8 block and develop a print.', ({ me, range }) => ({
      hit: 14, block: 6, ...(me.mark?.endsWith('frame') && me.mark !== at('frame', range) && { pierce: 8, mark: 'Print ready' }),
    })),
    B: move('Hit 24. Spend a developed print for two extra shots worth 10 damage together.', ({ me }) => (
      me.mark === 'Print ready' ? { hit: 34, mark: null, label: 'Six shots!' } : { hit: 24 }
    )),
  },

  bubble_tea_barista: {
    role: 'Drink mixer', resource: 'Pearls',
    plan: 'The first ice choice is for X. The second is the last drink served, ready for B to repeat.',
    counter: 'Guard while Extra ice is ready. Spend your heavy hits after the block wears off.',
    line: 'Less ice or extra? Last order!',
    Z: move('Shake twice for 14 damage and 2 Pearls. Keep both recipes.', { hit: 14, gain: 2 }),
    X: move('Hit 15 plus 2 per Pearl spent. Serve the ice for 6 heal (Less) or 6 block (Extra).', ({ me }) => {
      const serving = ice(me);
      return { hit: 15 + 2 * me.charge, spend: me.charge, ...recipe(serving), mark: order('', serving === 'Plain' ? '' : serving) };
    }),
    C: move('Prepare Less ice. Heal 7, block 9 and gain 1 Pearl.', ({ me }) => ({
      heal: 7, block: 9, gain: 1, mark: order('Less', repeat(me)),
    })),
    T: move('Prepare Extra ice. Hit 16, burn for 3 and gain 1 Pearl.', ({ me }) => ({
      hit: 16, burn: 3, gain: 1, mark: order('Extra', repeat(me)),
    })),
    B: move('Hit 25 and repeat the last serving once. Less heals 6, Extra blocks 6. Keep prepared ice.', ({ me }) => ({
      hit: 25, ...recipe(repeat(me)), mark: ice(me) === 'Plain' ? null : ice(me) || null,
    })),
  },

  karaoke_host: {
    role: 'Rhythm caster', resource: 'Encore',
    plan: 'Hit the high notes on even rounds. Soundproof Booth puts the next round on beat too.',
    counter: 'Guard on even rounds or right after Soundproof Booth. Push on the quiet beats.',
    line: 'One last song. Really, last one!',
    Z: move('Sing for 14 damage and gain 2 Encore. Even rounds are on beat.', { hit: 14, gain: 2 }),
    X: move('Hit 15 plus 2 per Encore spent. On beat, add 4 damage and pierce 6 block.', ctx => ({
      hit: 15 + 2 * ctx.me.charge + (onBeat(ctx) ? 4 : 0), spend: ctx.me.charge, pierce: onBeat(ctx) ? 6 : 0,
    })),
    C: move('Mute the microphone. Heal 8 and hit 9. On beat, drain 1 charge and root the rival.', ctx => ({
      heal: 8, hit: 9, ...(onBeat(ctx) && { drain: 1, root: true }),
    })),
    T: move('Block 14 and hit 5. Put next round on beat, even if it’s an odd round.', { block: 14, hit: 5 }),
    B: move('Hit 25. Finish on beat for 8 more damage and cut the Booth cooldown by 1.', ctx => ({
      hit: onBeat(ctx) ? 33 : 25, ...(onBeat(ctx) && { refresh: 'T' }),
    })),
  },
};
